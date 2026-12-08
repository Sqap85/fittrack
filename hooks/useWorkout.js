import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import { haversine, localDate } from '../utils/calculations';

const MAX_SPEED_METERS_PER_SECOND = { Yürüyüş: 4, Koşu: 12, Bisiklet: 22 };

export function useWorkout() {
  const [status, setStatus] = useState('ready');
  const [seconds, setSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [route, setRoute] = useState([]);
  const [gpsReady, setGpsReady] = useState(false);
  const [hasGPS, setHasGPS] = useState(false);
  const [stepSensor, setStepSensor] = useState(false);
  const [hasStepSensor, setHasStepSensor] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const tracking = useRef({
    active: false,
    lastPoint: null,
    segment: 0,
    distance: 0,
    steps: 0,
    pedometerSteps: 0,
    type: 'Yürüyüş',
  });
  const resources = useRef({ location: null, pedometer: null });

  const stopResources = useCallback(async () => {
    resources.current.location?.remove();
    resources.current.pedometer?.remove();
    resources.current = { location: null, pedometer: null };
    setGpsReady(false);
    setStepSensor(false);
  }, []);

  const pause = useCallback(async () => {
    tracking.current.active = false;
    tracking.current.lastPoint = null;
    await stopResources();
    setStatus((current) => (current === 'running' ? 'paused' : current));
  }, [stopResources]);

  const start = useCallback(
    async (type = 'Yürüyüş') => {
      if (starting || tracking.current.active) return;
      setStarting(true);
      setError('');
      tracking.current.type = type;
      if (status === 'ready') {
        tracking.current.distance = 0;
        tracking.current.steps = 0;
        tracking.current.pedometerSteps = 0;
        tracking.current.lastPoint = null;
        tracking.current.segment = 0;
      }
      tracking.current.segment += 1;
      tracking.current.active = true;
      setStatus('running');

      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.granted) {
          setHasGPS(true);
          const subscription = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              timeInterval: 3000,
              distanceInterval: 3,
            },
            (position) => {
              if (!tracking.current.active) return;
              const { latitude, longitude, accuracy, speed } = position.coords;
              if (accuracy != null && accuracy > 25) return;
              if (
                speed != null &&
                speed > MAX_SPEED_METERS_PER_SECOND[tracking.current.type]
              ) return;

              const point = {
                latitude,
                longitude,
                segment: tracking.current.segment,
                timestamp: position.timestamp,
              };
              const previous = tracking.current.lastPoint;
              if (previous) {
                const deltaKm = haversine(previous, point);
                if (deltaKm < 0.003) return;
                const elapsedSeconds = Math.max(
                  1,
                  (position.timestamp - previous.timestamp) / 1000,
                );
                if (deltaKm * 1000 / elapsedSeconds > MAX_SPEED_METERS_PER_SECOND[tracking.current.type]) return;
                tracking.current.distance += deltaKm;
                setDistance(tracking.current.distance);
              }
              tracking.current.lastPoint = point;
              setRoute((current) => [...current, point]);
            },
          );
          if (tracking.current.active) {
            resources.current.location = subscription;
            setGpsReady(true);
          } else {
            subscription.remove();
          }
        } else {
          setHasGPS(false);
          setError('Konum izni verilmedi. Süre ve adım takibi devam eder; mesafeyi elle girebilirsiniz.');
        }
      } catch (locationError) {
        setHasGPS(false);
        setError(`GPS başlatılamadı: ${locationError.message}`);
      }

      try {
        const available = await Pedometer.isAvailableAsync();
        const permission = available && tracking.current.active
          ? await Pedometer.requestPermissionsAsync()
          : null;
        if (available && permission?.granted && tracking.current.active) {
          setHasStepSensor(true);
          tracking.current.pedometerSteps = 0;
          resources.current.pedometer = Pedometer.watchStepCount(({ steps: newSteps }) => {
            if (!tracking.current.active) return;
            const increment = Math.max(0, newSteps - tracking.current.pedometerSteps);
            tracking.current.pedometerSteps = newSteps;
            tracking.current.steps += increment;
            setSteps(tracking.current.steps);
          });
          setStepSensor(true);
        } else {
          setHasStepSensor(false);
          if (available && permission && !permission.granted) {
            setError('Adım sayacı izni verilmedi. Aktiviteyi manuel adım girişiyle kaydedebilirsiniz.');
          }
        }
      } catch (sensorError) {
        setHasStepSensor(false);
        setError((current) => current || `Adım sensörü kullanılamıyor: ${sensorError.message}`);
      }
      setStarting(false);
    },
    [starting, status],
  );

  const finish = useCallback(async () => {
    tracking.current.active = false;
    await stopResources();
    setStatus('finished');
  }, [stopResources]);

  const reset = useCallback(async () => {
    tracking.current.active = false;
    await stopResources();
    tracking.current = {
      active: false,
      lastPoint: null,
      segment: 0,
      distance: 0,
      steps: 0,
      pedometerSteps: 0,
      type: 'Yürüyüş',
    };
    setStatus('ready');
    setSeconds(0);
    setSteps(0);
    setDistance(0);
    setRoute([]);
    setHasGPS(false);
    setHasStepSensor(false);
    setError('');
  }, [stopResources]);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && tracking.current.active) pause();
    });
    return () => listener.remove();
  }, [pause]);

  useEffect(() => () => {
    tracking.current.active = false;
    resources.current.location?.remove();
    resources.current.pedometer?.remove();
  }, []);

  return {
    status,
    seconds,
    steps,
    distance,
    route,
    gpsReady,
    hasGPS,
    stepSensor,
    hasStepSensor,
    starting,
    date: localDate(),
    error,
    start,
    pause,
    finish,
    reset,
    manual: () => setStatus('manual'),
  };
}
