export function calculateHaversineDistance(coord1, coord2) {
  const R = 6371;
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function estimateTravelTimes(distanceKm) {
  return {
    twoWheelerMinutes: Math.max(3, Math.round((distanceKm / 25) * 60)),
    drivingMinutes: Math.max(5, Math.round((distanceKm / 20) * 60)),
    walkingMinutes: Math.round((distanceKm / 4.5) * 60),
  };
}

export const BHOPAL_CENTER = { lat: 23.2335, lng: 77.4322 };
