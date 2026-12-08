import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

const icons = {
  dashboard: 'home-outline',
  aktivite: 'walk-outline',
  gecmis: 'time-outline',
  rozetler: 'trophy-outline',
  profil: 'person-outline',
  istatistik: 'stats-chart-outline',
  sensorler: 'pulse-outline',
};

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { height: 62, paddingTop: 6, paddingBottom: 8, borderTopColor: COLORS.border },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />,
      })}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'Ana Sayfa' }} />
      <Tabs.Screen name="aktivite" options={{ title: 'Aktivite' }} />
      <Tabs.Screen name="gecmis" options={{ title: 'Geçmiş' }} />
      <Tabs.Screen name="rozetler" options={{ title: 'Rozetler' }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil' }} />
      <Tabs.Screen name="istatistik" options={{ title: 'İstatistikler', href: null }} />
      <Tabs.Screen name="sensorler" options={{ title: 'Sensörler', href: null }} />
    </Tabs>
  );
}
