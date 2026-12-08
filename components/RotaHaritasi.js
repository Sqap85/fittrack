import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [], hasGPS = false }) {
  const points = route.filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude));
  const map = useRef(null);
  const segments = [...points.reduce((groups, point) => {
    const segmentPoints = groups.get(point.segment) || [];
    segmentPoints.push(point);
    groups.set(point.segment, segmentPoints);
    return groups;
  }, new Map())].map(([id, segmentPoints]) => ({ id, points: segmentPoints }));
  useEffect(() => {
    if (points.length > 1) {
      map.current?.fitToCoordinates(points, {
        edgePadding: { top: 35, bottom: 35, left: 35, right: 35 },
        animated: false,
      });
    }
  }, [route]);
  if (!points.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>GPS rotası bekleniyor</Text>
        <Text style={styles.emptyText}>Konum izni verildiğinde aktivite rotanız burada görünür.</Text>
      </View>
    );
  }

  const first = points[0];
  return (
    <MapView
      ref={map}
      style={styles.map}
      initialRegion={{
        latitude: first.latitude,
        longitude: first.longitude,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }}
      showsUserLocation={hasGPS}
    >
      {segments.map((segment) => segment.points.length > 1 ? (
        <Polyline
          key={`route-${segment.id}`}
          coordinates={segment.points}
          strokeColor={COLORS.accent}
          strokeWidth={4}
        />
      ) : null)}
      <Marker coordinate={first} title="Başlangıç" pinColor={COLORS.success} />
      {points.length > 1 ? <Marker coordinate={points[points.length - 1]} title="Son konum" /> : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { height: 270, borderRadius: 18, overflow: 'hidden' },
  empty: { height: 190, borderRadius: 18, backgroundColor: COLORS.blue, padding: 20, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: COLORS.text, fontWeight: '800', fontSize: 16 },
  emptyText: { color: COLORS.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
