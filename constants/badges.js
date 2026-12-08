export const BADGES = [
  { id: 'first_activity', name: 'İlk Adım', description: 'İlk aktiviteni kaydet.', icon: 'footsteps-outline' },
  { id: 'daily_goal', name: 'Hedef Avcısı', description: 'Günlük adım hedefine ulaş.', icon: 'flag-outline' },
  { id: 'distance_5km', name: 'Kaşif', description: 'Toplam 5 km mesafeye ulaş.', icon: 'map-outline' },
  { id: 'streak_3', name: 'İstikrar', description: '3 gün üst üste aktivite yap.', icon: 'flame-outline' },
  { id: 'ten_activities', name: 'Rutin Kurucu', description: '10 aktivite kaydet.', icon: 'trophy-outline' },
];

export function eligibleBadges(activities) {
  const totalDistance = activities.reduce((sum, item) => sum + Number(item.distance || 0), 0);
  const days = new Set(activities.map((item) => item.date));
  const sortedDays = [...days].sort();
  let longestStreak = 0;
  let streak = 0;
  let previousDate = null;

  for (const date of sortedDays) {
    const [year, month, day] = date.split('-').map(Number);
    const current = Date.UTC(year, month - 1, day);
    const [previousYear, previousMonth, previousDay] = (previousDate || '').split('-').map(Number);
    const previous = previousDate
      ? Date.UTC(previousYear, previousMonth - 1, previousDay)
      : null;
    const consecutive = previous !== null && current - previous === 86400000;
    streak = consecutive ? streak + 1 : 1;
    longestStreak = Math.max(longestStreak, streak);
    previousDate = date;
  }

  const byDay = activities.reduce((result, item) => {
    result[item.date] = (result[item.date] || 0) + Number(item.steps || 0);
    return result;
  }, {});
  const goalReached = activities.some((item) => (byDay[item.date] || 0) >= Number(item.goalAtSave || 8000));

  return BADGES.filter((badge) => {
    if (badge.id === 'first_activity') return activities.length >= 1;
    if (badge.id === 'daily_goal') return goalReached;
    if (badge.id === 'distance_5km') return totalDistance >= 5;
    if (badge.id === 'streak_3') return longestStreak >= 3;
    if (badge.id === 'ten_activities') return activities.length >= 10;
    return false;
  });
}
