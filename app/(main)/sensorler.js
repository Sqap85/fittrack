import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Accelerometer, Gyroscope, Pedometer } from 'expo-sensors';
import { Button, Card, Header, Notice, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';

const EMPTY = { x: 0, y: 0, z: 0 };

export default function SensorsScreen() {
  const [accelerometer, setAccelerometer] = useState(EMPTY);
  const [gyroscope, setGyroscope] = useState(EMPTY);
  const [accelerometerSamples, setAccelerometerSamples] = useState([]);
  const [gyroscopeSamples, setGyroscopeSamples] = useState([]);
  const [available, setAvailable] = useState({ accelerometer: false, gyroscope: false, pedometer: false });
  const [active, setActive] = useState(false);

  const stop = useCallback(() => {
    setActive(false);
  }, []);

  useFocusEffect(useCallback(() => () => stop(), [stop]));

  useEffect(() => {
    if (!active) return undefined;
    let accelerometerSubscription;
    let gyroscopeSubscription;
    let mounted = true;
    Promise.all([
      Accelerometer.isAvailableAsync(),
      Gyroscope.isAvailableAsync(),
      Pedometer.isAvailableAsync(),
    ]).then(([hasAccelerometer, hasGyroscope, hasPedometer]) => {
      if (!mounted) return;
      setAvailable({ accelerometer: hasAccelerometer, gyroscope: hasGyroscope, pedometer: hasPedometer });
      if (hasAccelerometer) {
        Accelerometer.setUpdateInterval(500);
        accelerometerSubscription = Accelerometer.addListener((sample) => {
          setAccelerometer(sample);
          setAccelerometerSamples((samples) => [...samples, sample].slice(-40));
        });
      }
      if (hasGyroscope) {
        Gyroscope.setUpdateInterval(500);
        gyroscopeSubscription = Gyroscope.addListener((sample) => {
          setGyroscope(sample);
          setGyroscopeSamples((samples) => [...samples, sample].slice(-40));
        });
      }
    }).catch((error) => Alert.alert('Sensörler açılamadı', error.message));

    return () => {
      mounted = false;
      accelerometerSubscription?.remove();
      gyroscopeSubscription?.remove();
    };
  }, [active]);

  return (
    <Page>
      <Header title="Hareket sensörleri" subtitle="Cihazındaki sensör verilerini canlı olarak incele." />
      <Notice>Android Expo Go üzerinde adım sayacı kullanılamayabilir. Aktivite ekranında manuel adım girişi de bulunur.</Notice>
      <SensorCard title="İvmeölçer (Accelerometer)" values={accelerometer} sampleCount={accelerometerSamples.length} available={available.accelerometer} />
      <SensorCard title="Jiroskop (Gyroscope)" values={gyroscope} sampleCount={gyroscopeSamples.length} available={available.gyroscope} />
      <Card>
        <Text style={styles.title}>Adım sayar (Pedometer)</Text>
        <Text style={styles.text}>
          {available.pedometer ? 'Bu cihazda adım sayacı kullanılabilir.' : 'Sensör testi henüz başlatılmadı veya cihaz adım sayacını desteklemiyor.'}
        </Text>
      </Card>
      <Button title={active ? 'Sensörleri Durdur' : 'Sensörleri Başlat'} variant={active ? 'secondary' : 'primary'} onPress={() => setActive((value) => !value)} />
      <Button title="Manuel adım girişi" variant="secondary" onPress={() => router.push('/aktivite')} />
    </Page>
  );
}

function SensorCard({ title, values, sampleCount, available }) {
  return (
    <Card>
      <View style={styles.sensorHeader}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.state}>{available ? 'CANLI' : 'BEKLEMEDE'}</Text>
      </View>
      <View style={styles.axes}>
        {['x', 'y', 'z'].map((axis) => (
          <View key={axis} style={styles.axis}>
            <Text style={styles.axisLabel}>{axis.toUpperCase()}</Text>
            <Text style={styles.axisValue}>{Number(values[axis] || 0).toFixed(2)}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.text}>Ölçümler cihaz donanımına göre değişebilir.</Text>
      <Text style={styles.text}>Bellekte {sampleCount} / 40 örnek tutuluyor.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  sensorHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  state: { color: COLORS.success, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  axes: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 8 },
  axis: { width: '30%', alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: COLORS.blue },
  axisLabel: { color: COLORS.secondary, fontSize: 11, fontWeight: '800' },
  axisValue: { color: COLORS.text, fontSize: 20, fontWeight: '900', marginTop: 4 },
  text: { color: COLORS.muted, fontSize: 12, lineHeight: 18 },
});
