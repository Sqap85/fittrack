const EARTH_RADIUS_KM = 6371;

export function haversine(a, b) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(b.latitude - a.latitude);
  const longitudeDelta = toRadians(b.longitude - a.longitude);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) *
      Math.cos(toRadians(b.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDuration(seconds = 0) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remaining = safeSeconds % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export function caloriesFor(type, durationSeconds, distanceKm) {
  const caloriesPerKm = { Yürüyüş: 45, Koşu: 70, Bisiklet: 35 };
  const distanceCalories = (caloriesPerKm[type] || caloriesPerKm.Yürüyüş) * Number(distanceKm || 0);
  const durationCalories = (Number(durationSeconds || 0) / 60) * 3;
  return Math.max(0, Math.round(Math.max(distanceCalories, durationCalories)));
}

export function averageSpeed(distanceKm, durationSeconds) {
  return durationSeconds > 0 ? Number((distanceKm / (durationSeconds / 3600)).toFixed(1)) : 0;
}

export function formatDistance(distanceKm) {
  return Number(distanceKm || 0) < 1
    ? `${Math.round(Number(distanceKm || 0) * 1000)} m`
    : `${Number(distanceKm).toFixed(2)} km`;
}
