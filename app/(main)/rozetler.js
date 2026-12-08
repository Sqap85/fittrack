import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { Card, Header, Notice, Page } from '../../components/UI';
import { BADGES, eligibleBadges } from '../../constants/badges';
import { COLORS } from '../../constants/theme';
import { useFitTrack } from '../../hooks/useFitTrack';

export default function AchievementsScreen() {
  const { activities, achievements, error, refresh } = useFitTrack();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const earned = new Set(achievements.map((item) => item.id));
  const available = new Set(eligibleBadges(activities).map((item) => item.id));

  return (
    <Page>
      <Header title="Rozetler" subtitle={`${earned.size} / ${BADGES.length} başarı kazanıldı`} />
      {error ? <Notice tone="error">{error}</Notice> : null}
      {BADGES.map((badge) => {
        const isEarned = earned.has(badge.id);
        const isAvailable = available.has(badge.id);
        return (
          <Card key={badge.id} style={[styles.badge, isEarned && styles.earned]}>
            <View style={[styles.icon, isEarned && styles.earnedIcon]}>
              <Ionicons name={badge.icon} size={24} color={isEarned ? COLORS.white : COLORS.primary} />
            </View>
            <View style={styles.copy}>
              <Text style={styles.name}>{badge.name}</Text>
              <Text style={styles.description}>{badge.description}</Text>
              <Text style={[styles.status, isEarned && styles.earnedStatus]}>
                {isEarned ? 'Kazanıldı' : isAvailable ? 'Yeni aktiviten kaydedilince verilecek' : 'Kazanmak için hareket etmeye devam et'}
              </Text>
            </View>
            {isEarned ? <Ionicons name="checkmark-circle" size={22} color={COLORS.success} /> : null}
          </Card>
        );
      })}
      <Text style={styles.footnote}>Kazanılan rozetler, aktivite kaydı silinse bile başarı geçmişinde korunur.</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center' },
  earned: { borderColor: COLORS.mediumRose },
  icon: { width: 52, height: 52, borderRadius: 17, backgroundColor: COLORS.lavender, alignItems: 'center', justifyContent: 'center' },
  earnedIcon: { backgroundColor: COLORS.accent },
  copy: { flex: 1, marginHorizontal: 12 },
  name: { color: COLORS.text, fontSize: 15, fontWeight: '800' },
  description: { color: COLORS.muted, fontSize: 12, marginTop: 3 },
  status: { color: COLORS.secondary, fontSize: 10, fontWeight: '700', marginTop: 6 },
  earnedStatus: { color: COLORS.success },
  footnote: { color: COLORS.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingHorizontal: 10 },
});
