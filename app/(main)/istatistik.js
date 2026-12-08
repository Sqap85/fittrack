import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Card, Header, Notice, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';
import { useFitTrack } from '../../hooks/useFitTrack';
import { localDate } from '../../utils/calculations';

const PERIODS = [
  { key: 'day', title: 'Günlük', count: 1 },
  { key: 'week', title: 'Haftalık', count: 7 },
  { key: 'month', title: 'Aylık', count: 30 },
];

export default function StatisticsScreen() {
  const [period, setPeriod] = useState(PERIODS[1]);
  const { activities, error, refresh } = useFitTrack();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const data = useMemo(() => {
    const days = Array.from({ length: period.count }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (period.count - index - 1));
      const key = localDate(date);
      const values = activities.filter((item) => item.date === key);
      return {
        date: key,
        label: period.count === 30 ? `${date.getDate()}` : ['Nd', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][date.getDay()],
        steps: values.reduce((sum, item) => sum + Number(item.steps || 0), 0),
        distance: values.reduce((sum, item) => sum + Number(item.distance || 0), 0),
        calories: values.reduce((sum, item) => sum + Number(item.calories || 0), 0),
      };
    });
    const divisor = period.count === 30 ? 5 : 1;
    return {
      days: days.filter((_, index) => index % divisor === 0 || index === days.length - 1),
      totals: days.reduce((sum, item) => ({
        steps: sum.steps + item.steps,
        distance: sum.distance + item.distance,
        calories: sum.calories + item.calories,
      }), { steps: 0, distance: 0, calories: 0 }),
    };
  }, [activities, period]);
  const maximum = Math.max(1, ...data.days.map((item) => item.steps));

  return (
    <Page>
      <Header title="İstatistikler" subtitle="Aktivite ilerlemeni dönemlere göre incele." />
      {error ? <Notice tone="error">{error}</Notice> : null}
      <View style={styles.periods}>
        {PERIODS.map((item) => (
          <Text key={item.key} onPress={() => setPeriod(item)} style={[styles.period, period.key === item.key && styles.periodActive]}>
            {item.title}
          </Text>
        ))}
      </View>
      <View style={styles.summary}>
        <Summary title="Adım" value={data.totals.steps.toLocaleString('tr-TR')} />
        <Summary title="Mesafe" value={`${data.totals.distance.toFixed(1)} km`} />
        <Summary title="Kalori" value={`${data.totals.calories} kcal`} />
      </View>
      <Card>
        <Text style={styles.chartTitle}>Adım grafiği</Text>
        <View style={styles.chart}>
          {data.days.map((item) => (
            <View key={item.date} style={styles.barColumn}>
              <Text style={styles.barValue}>{item.steps ? `${Math.round(item.steps / 100) / 10}k` : ''}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.bar, { height: `${Math.max(3, (item.steps / maximum) * 100)}%` }]} />
              </View>
              <Text style={styles.barLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card style={styles.note}>
        <Text style={styles.noteTitle}>Dönem özeti</Text>
        <Text style={styles.noteText}>{period.title} toplamında {data.totals.steps.toLocaleString('tr-TR')} adım ve {data.totals.distance.toFixed(2)} km mesafe kaydettin.</Text>
      </Card>
    </Page>
  );
}

function Summary({ title, value }) {
  return <Card style={styles.summaryCard}><Text style={styles.summaryValue}>{value}</Text><Text style={styles.summaryTitle}>{title}</Text></Card>;
}

const styles = StyleSheet.create({
  periods: { flexDirection: 'row', gap: 8, backgroundColor: COLORS.lavender, borderRadius: 14, padding: 5 },
  period: { flex: 1, textAlign: 'center', overflow: 'hidden', paddingVertical: 10, borderRadius: 10, color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  periodActive: { backgroundColor: COLORS.surface, color: COLORS.primary },
  summary: { flexDirection: 'row', gap: 8 },
  summaryCard: { flex: 1, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 5 },
  summaryValue: { color: COLORS.text, fontSize: 15, fontWeight: '900' },
  summaryTitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  chartTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  chart: { height: 210, flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-between', gap: 3, marginTop: 16 },
  barColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barValue: { height: 16, color: COLORS.muted, fontSize: 8 },
  barTrack: { width: '75%', flex: 1, justifyContent: 'flex-end', backgroundColor: COLORS.blue, borderRadius: 7, overflow: 'hidden' },
  bar: { backgroundColor: COLORS.mediumBlue, width: '100%', minHeight: 3, borderRadius: 7 },
  barLabel: { color: COLORS.muted, fontSize: 9, marginTop: 6 },
  note: { backgroundColor: COLORS.peach, borderWidth: 0 },
  noteTitle: { color: COLORS.accent, fontWeight: '800' },
  noteText: { color: COLORS.text, lineHeight: 19, fontSize: 13 },
});
