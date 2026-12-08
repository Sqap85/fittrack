import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rota haritası mobil uygulamada kullanılabilir</Text>
      <Text style={styles.description}>
        Web sürümünde manuel aktivite kaydedebilirsin. GPS rotasını FitTrack mobil uygulamasında görüntüleyebilirsin.
      </Text>
      {route.length ? <Text style={styles.count}>{route.length} konum noktası</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 190,
    borderRadius: 18,
    backgroundColor: COLORS.blue,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: { color: COLORS.text, fontWeight: '800', fontSize: 15, textAlign: 'center' },
  description: { color: COLORS.muted, textAlign: 'center', lineHeight: 20 },
  count: { color: COLORS.secondary, fontSize: 12, fontWeight: '700' },
});
