import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, Card, Field, Header, Loading, Notice, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useFitTrack } from '../../hooks/useFitTrack';
import { cancelDailyReminder, scheduleDailyReminder } from '../../services/notificationService';

export default function ProfileScreen() {
  const { user, logOut } = useAuth();
  const { profile, loading, error, refresh, persistProfile } = useFitTrack();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('8000');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [hour, setHour] = useState('18');
  const [minute, setMinute] = useState('00');
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  useEffect(() => {
    if (!profile) return;
    setName(profile.name || user?.displayName || '');
    setGoal(String(profile.dailyGoal || 8000));
    setReminderEnabled(Boolean(profile.reminderEnabled));
    setHour(String(profile.reminderHour ?? 18).padStart(2, '0'));
    setMinute(String(profile.reminderMinute ?? 0).padStart(2, '0'));
  }, [profile, user?.displayName]);

  async function save() {
    const dailyGoal = Number(goal);
    const reminderHour = Number(hour);
    const reminderMinute = Number(minute);
    if (!name.trim() || !Number.isInteger(dailyGoal) || dailyGoal < 500 || dailyGoal > 50000) {
      Alert.alert('Bilgileri kontrol edin', 'Adınızı girin ve günlük hedefi 500–50.000 arasında belirleyin.');
      return;
    }
    if (
      !Number.isInteger(reminderHour) || reminderHour < 0 || reminderHour > 23 ||
      !Number.isInteger(reminderMinute) || reminderMinute < 0 || reminderMinute > 59
    ) {
      Alert.alert('Saat geçersiz', 'Hatırlatma saatini 00:00–23:59 aralığında girin.');
      return;
    }
    setSaving(true);
    try {
      if (reminderEnabled) {
        const scheduled = await scheduleDailyReminder(reminderHour, reminderMinute);
        if (!scheduled) {
          Alert.alert('İzin gerekli', 'Hatırlatma kurmak için bildirim izni vermeniz gerekir.');
          return;
        }
      } else {
        await cancelDailyReminder();
      }
      await persistProfile({
        ...profile,
        name: name.trim(),
        email: user?.email || profile?.email || '',
        dailyGoal,
        reminderEnabled,
        reminderHour,
        reminderMinute,
      });
      Alert.alert('Kaydedildi', 'Profil ayarlarınız güncellendi.');
    } catch (saveError) {
      Alert.alert('Kaydedilemedi', saveError.message || 'Profil bilgileri güncellenemedi.');
    } finally {
      setSaving(false);
    }
  }

  function signOut() {
    Alert.alert('Oturumu kapat?', 'FitTrack hesabınızdan çıkış yapılacak.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          try {
            await logOut();
            router.replace('/giris');
          } catch (logoutError) {
            Alert.alert('Çıkış yapılamadı', logoutError.message);
          }
        },
      },
    ]);
  }

  if (loading && !profile) return <Loading />;
  return (
    <Page>
      <Header title="Profil ve hedefler" subtitle="Bilgilerini ve günlük hatırlatmalarını yönet." />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Card>
        <Text style={styles.section}>Hesap bilgileri</Text>
        <Field label="Ad Soyad" value={name} onChangeText={setName} />
        <Field label="E-posta" value={user?.email || ''} editable={false} />
        <Field label="Günlük adım hedefi" value={goal} onChangeText={setGoal} keyboardType="number-pad" />
      </Card>
      <Card>
        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={styles.section}>Günlük hatırlatma</Text>
            <Text style={styles.helper}>Her gün seçtiğin saatte hareket bildirimi al.</Text>
          </View>
          <Switch value={reminderEnabled} onValueChange={setReminderEnabled} trackColor={{ true: COLORS.mediumRose }} />
        </View>
        {reminderEnabled ? (
          <View style={styles.timeRow}>
            <Field label="Saat (0–23)" value={hour} onChangeText={setHour} keyboardType="number-pad" style={styles.timeField} />
            <Text style={styles.colon}>:</Text>
            <Field label="Dakika (0–59)" value={minute} onChangeText={setMinute} keyboardType="number-pad" style={styles.timeField} />
          </View>
        ) : null}
      </Card>
      <Button title={saving ? 'Kaydediliyor...' : 'Ayarları Kaydet'} onPress={save} disabled={saving} />
      <Button title="İstatistikler" variant="secondary" onPress={() => router.push('/istatistik')} />
      <Button title="Sensörleri İncele" variant="secondary" onPress={() => router.push('/sensorler')} />
      <Button title="Çıkış Yap" variant="danger" onPress={signOut} />
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  helper: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  switchCopy: { flex: 1 },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  timeField: { flex: 1 },
  colon: { color: COLORS.text, fontSize: 20, fontWeight: '800', paddingBottom: 10 },
});
