import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Button, Card, Header, Loading, Notice, Page } from '../../components/UI';
import HedefGostergesi from '../../components/HedefGostergesi';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useFitTrack } from '../../hooks/useFitTrack';
import { formatDistance, localDate } from '../../utils/calculations';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { profile, activities, loading, error, refresh } = useFitTrack();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const todayActivities = activities.filter((item) => item.date === localDate());
  const todaySteps = todayActivities.reduce((sum, item) => sum + Number(item.steps || 0), 0);
  const todayDistance = todayActivities.reduce((sum, item) => sum + Number(item.distance || 0), 0);
  const todayDuration = todayActivities.reduce((sum, item) => sum + Number(item.duration || 0), 0);
  const dailyGoal = Number(profile?.dailyGoal || 8000);

  if (loading && !profile) return <Loading />;
  return (
    <Page>
      <Header
        title={`Merhaba, ${profile?.name || user?.displayName || 'sporcu'} 👋`}
        subtitle="Bugün kendin için bir adım at."
        right={<View style={styles.logo}><Ionicons name="fitness" size={23} color={COLORS.white} /></View>}
      />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <HedefGostergesi steps={todaySteps} goal={dailyGoal} />
      <View style={styles.stats}>
        <Metric icon="map-outline" label="Mesafe" value={formatDistance(todayDistance)} color={COLORS.secondary} />
        <Metric icon="time-outline" label="Süre" value={`${Math.floor(todayDuration / 60)} dk`} color={COLORS.accent} />
        <Metric icon="flame-outline" label="Kalori" value={`${todayActivities.reduce((sum, item) => sum + Number(item.calories || 0), 0)} kcal`} color={COLORS.success} />
      </View>
      <Button title="Aktiviteye Başla" onPress={() => router.push('/aktivite')} />
      <View style={styles.quickGrid}>
        <QuickLink icon="stats-chart-outline" title="İstatistikler" onPress={() => router.push('/istatistik')} />
        <QuickLink icon="pulse-outline" title="Sensörler" onPress={() => router.push('/sensorler')} />
        <QuickLink icon="trophy-outline" title="Rozetler" onPress={() => router.push('/rozetler')} />
        <QuickLink icon="time-outline" title="Aktivite geçmişi" onPress={() => router.push('/gecmis')} />
      </View>
      <Card style={styles.tip}>
        <Text style={styles.tipTitle}>Bugünün hatırlatması</Text>
        <Text style={styles.tipText}>Düzenli hareket, daha iyi hissetmenin en güzel yollarından biri.</Text>
      </Card>
    </Page>
  );
}

function Metric({ icon, label, value, color }) {
  return (
    <Card style={styles.metric}>
      <Ionicons name={icon} size={19} color={color} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </Card>
  );
}

function QuickLink({ icon, title, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.quickLink}>
      <Ionicons name={icon} size={21} color={COLORS.primary} />
      <Text style={styles.quickText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  logo: { width: 44, height: 44, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, alignItems: 'center', paddingHorizontal: 5, paddingVertical: 13, gap: 5 },
  metricValue: { color: COLORS.text, fontSize: 14, fontWeight: '900' },
  metricLabel: { color: COLORS.muted, fontSize: 11 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickLink: { width: '48%', minHeight: 75, borderRadius: 16, backgroundColor: COLORS.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', gap: 7 },
  quickText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  tip: { backgroundColor: COLORS.peach, borderWidth: 0 },
  tipTitle: { color: COLORS.accent, fontWeight: '800' },
  tipText: { color: COLORS.text, lineHeight: 19, fontSize: 13 },
});
