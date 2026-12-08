import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Button, Card, Field, Header, Loading, Notice, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';
import { useFitTrack } from '../../hooks/useFitTrack';
import { formatDistance, formatDuration } from '../../utils/calculations';

const FILTERS = ['Tümü', 'Yürüyüş', 'Koşu', 'Bisiklet'];

export default function HistoryScreen() {
  const [filter, setFilter] = useState('Tümü');
  const [editing, setEditing] = useState(null);
  const [steps, setSteps] = useState('');
  const [saving, setSaving] = useState(false);
  const { activities, loading, error, refresh, removeActivity, editActivity } = useFitTrack();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const filtered = useMemo(
    () => filter === 'Tümü' ? activities : activities.filter((item) => item.type === filter),
    [activities, filter],
  );

  function confirmDelete(activity) {
    Alert.alert('Aktiviteyi sil?', 'Bu kayıt kalıcı olarak silinecek.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeActivity(activity.id);
          } catch (deleteError) {
            Alert.alert('Silinemedi', deleteError.message);
          }
        },
      },
    ]);
  }

  function beginEdit(activity) {
    setEditing(activity);
    setSteps(String(activity.steps || 0));
  }

  async function saveEdit() {
    const nextSteps = Number(steps);
    if (!Number.isFinite(nextSteps) || nextSteps < 0) {
      Alert.alert('Geçersiz adım', 'Adım sayısı sıfır veya daha büyük olmalıdır.');
      return;
    }
    setSaving(true);
    try {
      await editActivity(editing.id, { steps: Math.round(nextSteps), stepSource: 'manual' });
      setEditing(null);
    } catch (editError) {
      Alert.alert('Güncellenemedi', editError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <Header title="Aktivite geçmişi" subtitle="Kayıtlarını görüntüle, düzenle veya sil." />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.activeFilter]}>
            <Text style={[styles.filterText, filter === item && styles.activeFilterText]}>{item}</Text>
          </Pressable>
        ))}
      </View>
      {loading && !activities.length ? <Loading /> : filtered.length ? filtered.map((item) => (
        <Card key={item.id}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Text style={styles.activityTitle}>{item.type || 'Aktivite'}</Text>
              <Text style={styles.meta}>{item.date || 'Tarih yok'} · {formatDuration(item.duration)}</Text>
            </View>
            <Text style={styles.distance}>{formatDistance(item.distance)}</Text>
          </View>
          <View style={styles.details}>
            <Text style={styles.detail}>{Number(item.steps || 0).toLocaleString('tr-TR')} adım</Text>
            <Text style={styles.detail}>{item.calories || 0} kcal</Text>
            <Text style={styles.detail}>{item.speed || 0} km/sa</Text>
          </View>
          <View style={styles.actions}>
            <Button title="Düzenle" variant="secondary" onPress={() => beginEdit(item)} style={styles.actionButton} />
            <Button title="Sil" variant="danger" onPress={() => confirmDelete(item)} style={styles.actionButton} />
          </View>
        </Card>
      )) : (
        <Card><Text style={styles.emptyTitle}>Henüz aktivite yok</Text><Text style={styles.meta}>Aktivite kaydettikten sonra geçmişin burada görünür.</Text></Card>
      )}
      <Modal visible={Boolean(editing)} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modal}>
            <Text style={styles.activityTitle}>Aktiviteyi düzenle</Text>
            <Text style={styles.meta}>{editing?.type} · Adım sayısını güncelle</Text>
            <Field label="Adım sayısı" value={steps} onChangeText={setSteps} keyboardType="number-pad" />
            <Button title={saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'} onPress={saveEdit} disabled={saving} />
            <Button title="Vazgeç" variant="secondary" onPress={() => setEditing(null)} disabled={saving} />
          </Card>
        </View>
      </Modal>
    </Page>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 7 },
  filter: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 18, backgroundColor: COLORS.lavender },
  activeFilter: { backgroundColor: COLORS.primary },
  filterText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  activeFilterText: { color: COLORS.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  grow: { flex: 1 },
  activityTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  meta: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
  distance: { color: COLORS.accent, fontSize: 16, fontWeight: '900' },
  details: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderTopColor: COLORS.lavender, borderTopWidth: 1, marginTop: 12 },
  detail: { color: COLORS.secondary, fontSize: 12, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 9 },
  actionButton: { flex: 1 },
  emptyTitle: { color: COLORS.text, fontWeight: '800', fontSize: 16 },
  modalBackdrop: { flex: 1, backgroundColor: '#171A2680', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { width: '100%' },
});
