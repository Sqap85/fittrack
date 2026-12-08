import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';
import { Card } from './UI';
import { StyleSheet, Text, View } from 'react-native';

export default function HedefGostergesi({ steps = 0, goal = 8000 }) {
  const size = 154;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = goal > 0 ? Math.min(steps / goal, 1) : 0;
  return (
    <Card style={styles.card}>
      <View style={styles.ring}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={COLORS.lavender} strokeWidth={strokeWidth} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={COLORS.accent}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference * progress} ${circumference}`}
            rotation={-90}
            originX={size / 2}
            originY={size / 2}
            fill="none"
          />
        </Svg>
        <View style={styles.center}>
          <Text style={styles.steps}>{Math.round(steps).toLocaleString('tr-TR')}</Text>
          <Text style={styles.caption}>adım</Text>
        </View>
      </View>
      <Text style={styles.goal}>{Math.round(progress * 100)}% · {goal.toLocaleString('tr-TR')} adım hedefi</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: 22 },
  ring: { width: 154, height: 154, alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
  steps: { color: COLORS.text, fontWeight: '900', fontSize: 24 },
  caption: { color: COLORS.muted, fontSize: 13 },
  goal: { color: COLORS.secondary, fontSize: 13, fontWeight: '700', marginTop: 12 },
});
