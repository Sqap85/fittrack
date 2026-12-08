import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, Header, Notice, Page } from '../../components/UI';
import RotaHaritasi from '../../components/RotaHaritasi';
import { COLORS } from '../../constants/theme';
import { useFitTrack } from '../../hooks/useFitTrack';
import { useWorkout } from '../../hooks/useWorkout';
import { averageSpeed, caloriesFor, formatDistance, formatDuration, localDate } from '../../utils/calculations';
import { sendLocalNotification } from '../../services/notificationService';

const TYPES = [
  { name: 'Yürüyüş', icon: 'walk-outline' },
  { name: 'Koşu', icon: 'fitness-outline' },
  { name: 'Bisiklet', icon: 'bicycle-outline' },
];

export default function ActivityScreen() {
  const [type, setType] = useState('Yürüyüş');
  const [manualMode, setManualMode] = useState(false);
  const [manualSteps, setManualSteps] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [saving, setSaving] = useState(false);
  const workout = useWorkout();
  const { profile, activities, persistActivity } = useFitTrack();

  async function saveWorkout(manual = false) {
    const enteredSteps = manualSteps.trim() !== '';
    const enteredDistance = manualDistance.trim() !== '';
    const enteredDuration = manualMinutes.trim() !== '';
    const duration = manual && enteredDuration ? Number(manualMinutes.replace(',', '.')) * 60 : workout.seconds;
    const steps = manual && enteredSteps ? Number(manualSteps) : workout.steps;
    const distance = manual && enteredDistance
      ? Number(manualDistance.replace(',', '.'))
      : workout.distance;
    if (
      manual &&
      (!Number.isInteger(steps) || steps < 0 ||
        !Number.isFinite(duration) || duration < 0 ||
        !Number.isFinite(distance) || distance < 0)
    ) {
      Alert.alert('Geçersiz aktivite bilgisi', 'Adım, süre ve mesafe sıfır veya daha büyük geçerli sayılar olmalıdır.');
      return;
    }
    if (manual && !duration && !steps && !distance) {
      Alert.alert('Aktivite bilgisi gerekli', 'Süre, adım veya mesafeden en az birini girin.');
      return;
    }
    if (!manual && !duration && !steps && !distance) {
      Alert.alert('Aktivite boş', 'Kaydetmeden önce aktivitenizi başlatın veya manuel veri girin.');
      return;
    }
    setSaving(true);
    try {
      const { newBadges, achievementErrors } = await persistActivity({
        type,
        steps,
        stepSource: enteredSteps || !workout.hasStepSensor ? 'manual' : 'pedometer',
        duration,
        distance: Number(distance.toFixed(3)),
        distanceSource: enteredDistance || !workout.hasGPS ? 'manual' : 'gps',
        calories: caloriesFor(type, duration, distance),
        speed: averageSpeed(distance, duration),
        date: workout.date,
        goalAtSave: Number(profile?.dailyGoal || 8000),
        route: workout.route,
      });
      const previousSteps = activities
        .filter((item) => item.date === localDate())
        .reduce((sum, item) => sum + Number(item.steps || 0), 0);
      const dailyGoal = Number(profile?.dailyGoal || 8000);
      const goalCompleted = previousSteps < dailyGoal && previousSteps + steps >= dailyGoal;
      if (goalCompleted) {
        try {
          await sendLocalNotification('Hedef tamamlandı!', 'Günlük adım hedefine ulaştın. Harika iş çıkardın!');
        } catch (notificationError) {
          console.error('Hedef bildirimi gönderilemedi:', notificationError);
        }
      }
      for (const badge of newBadges) {
        try {
          await sendLocalNotification('Yeni bir rozet kazandın!', `${badge.name} başarılarına eklendi.`);
        } catch (notificationError) {
          console.error('Rozet bildirimi gönderilemedi:', notificationError);
        }
      }
      if (achievementErrors.length) {
        Alert.alert(
          'Aktivite kaydedildi',
          `Aktiviten kaydedildi ancak rozetlerden bazıları eşitlenemedi. ${achievementErrors[0].message}`,
        );
      } else if (newBadges.length) {
        Alert.alert('Yeni rozet! 🏅', newBadges.map((badge) => badge.name).join(', '));
      } else if (goalCompleted) {
        Alert.alert('Hedef tamamlandı!', 'Günlük adım hedefine ulaştın. Harika iş çıkardın!');
      } else {
        Alert.alert('Kaydedildi', 'Aktiviteniz başarıyla kaydedildi.');
      }
      setManualMode(false);
      setManualSteps('');
      setManualDistance('');
      setManualMinutes('');
      await workout.reset();
    } catch (error) {
      Alert.alert('Kayıt başarısız', error.message || 'Aktivite kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Header title="Aktivite" subtitle="Hareketini kaydet ve ilerlemeni izle." />
      <View style={styles.types}>
        {TYPES.map((item) => (
          <Pressable key={item.name} onPress={() => setType(item.name)} disabled={workout.status !== 'ready'} style={[styles.type, type === item.name && styles.selectedType, workout.status !== 'ready' && styles.disabledType]}>
            <Ionicons name={item.icon} size={22} color={type === item.name ? COLORS.white : COLORS.primary} />
            <Text style={[styles.typeText, type === item.name && styles.selectedTypeText]}>{item.name}</Text>
          </Pressable>
        ))}
      </View>

      {!manualMode ? (
        <>
          <Card style={styles.timerCard}>
            <Text style={styles.timerLabel}>{workout.status === 'running' ? 'AKTİVİTE SÜRÜYOR' : workout.status === 'paused' ? 'DURAKLATILDI' : workout.status === 'finished' ? 'TAMAMLANDI' : 'HAZIR MISIN?'}</Text>
            <Text style={styles.timer}>{formatDuration(workout.seconds)}</Text>
            <View style={styles.trackerStats}>
              <ValueStat label="Adım" value={workout.steps.toLocaleString('tr-TR')} />
              <ValueStat label="Mesafe" value={formatDistance(workout.distance)} />
              <ValueStat label="Kalori" value={`${caloriesFor(type, workout.seconds, workout.distance)} kcal`} />
            </View>
          </Card>
          {workout.error ? <Notice tone="error">{workout.error}</Notice> : null}
          <View style={styles.controls}>
            {workout.status === 'ready' || workout.status === 'paused' ? (
              <Button title={workout.starting ? 'Başlatılıyor...' : workout.status === 'paused' ? 'Devam Et' : 'Başlat'} onPress={() => workout.start(type)} disabled={workout.starting} />
            ) : null}
            {workout.status === 'running' ? <Button title="Duraklat" variant="secondary" onPress={workout.pause} /> : null}
            {workout.status === 'running' || workout.status === 'paused' ? <Button title="Bitir" variant="danger" onPress={workout.finish} /> : null}
            {workout.status === 'finished' ? (
              <>
                <Button title={saving ? 'Kaydediliyor...' : 'Aktiviteyi Kaydet'} onPress={() => saveWorkout(false)} disabled={saving} />
                <Button title="Sıfırla" variant="secondary" onPress={workout.reset} />
              </>
            ) : null}
          </View>
          <Card>
            <Text style={styles.sectionTitle}>Canlı rota</Text>
            <Text style={styles.sensorState}>GPS {workout.gpsReady ? 'bağlandı' : workout.hasGPS ? 'konum aranıyor' : 'bekleniyor'} · Adım sensörü {workout.stepSensor ? 'açık' : 'manuel giriş kullanılabilir'}</Text>
            <RotaHaritasi route={workout.route} hasGPS={workout.hasGPS} />
          </Card>
          {workout.status === 'ready' || workout.status === 'paused' || workout.status === 'finished' ? (
            <Button title={workout.status === 'ready' ? 'Manuel aktivite gir' : 'Eksik verileri elle tamamla'} variant="secondary" onPress={() => setManualMode(true)} />
          ) : null}
        </>
      ) : (
        <Card>
          <Text style={styles.sectionTitle}>Manuel aktivite kaydı</Text>
          <Text style={styles.sensorState}>Elle doldurulan alanlar kullanılır; boş alanlarda ölçülen değer korunur.</Text>
          <Field label="Adım sayısı" value={manualSteps} onChangeText={setManualSteps} keyboardType="number-pad" placeholder={workout.steps ? `Ölçülen: ${workout.steps}` : 'Örn. 3500'} />
          <Field label="Mesafe (km)" value={manualDistance} onChangeText={setManualDistance} keyboardType="decimal-pad" placeholder={workout.distance ? `GPS: ${workout.distance.toFixed(2)} km` : 'Örn. 2.5'} />
          <Field label="Süre (dakika)" value={manualMinutes} onChangeText={setManualMinutes} keyboardType="decimal-pad" placeholder={workout.seconds ? `Ölçülen: ${Math.floor(workout.seconds / 60)} dk` : 'Örn. 30'} />
          <Button title={saving ? 'Kaydediliyor...' : 'Manuel Kaydı Kaydet'} onPress={() => saveWorkout(true)} disabled={saving} />
          <Button title="Vazgeç" variant="secondary" onPress={() => setManualMode(false)} />
        </Card>
      )}
    </Page>
  );
}

function ValueStat({ label, value }) {
  return <View style={styles.valueStat}><Text style={styles.value}>{value}</Text><Text style={styles.valueLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  types: { flexDirection: 'row', gap: 9 },
  type: { flex: 1, minHeight: 74, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', gap: 6 },
  selectedType: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  disabledType: { opacity: 0.75 },
  typeText: { color: COLORS.text, fontWeight: '700', fontSize: 12 },
  selectedTypeText: { color: COLORS.white },
  timerCard: { alignItems: 'center', paddingVertical: 24 },
  timerLabel: { color: COLORS.accent, letterSpacing: 1.4, fontSize: 11, fontWeight: '900' },
  timer: { color: COLORS.text, fontSize: 52, fontWeight: '900', fontVariant: ['tabular-nums'], marginVertical: 7 },
  trackerStats: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', marginTop: 12 },
  valueStat: { alignItems: 'center', gap: 4 },
  value: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  valueLabel: { color: COLORS.muted, fontSize: 11 },
  controls: { gap: 9 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  sensorState: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
});
