import { Coordinates } from '@/types';

/**
 * Calculates distance in kilometers between two GPS coordinates using the Haversine formula
 */
export function calculateHaversineDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // Round to 1 decimal place (e.g. 2.4 km)
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Estimates travel time in minutes based on distance and transportation mode in Indian city traffic
 */
export function estimateTravelTimes(distanceKm: number): {
  twoWheelerMinutes: number;
  drivingMinutes: number;
  walkingMinutes: number;
} {
  // Average urban city speeds in India:
  // Two-wheeler: ~25 km/h
  // Car / Cab: ~20 km/h (traffic & parking)
  // Walking: ~4.5 km/h
  const twoWheelerMinutes = Math.max(3, Math.round((distanceKm / 25) * 60));
  const drivingMinutes = Math.max(5, Math.round((distanceKm / 20) * 60));
  const walkingMinutes = Math.round((distanceKm / 4.5) * 60);

  return {
    twoWheelerMinutes,
    drivingMinutes,
    walkingMinutes,
  };
}

/**
 * Generates an official Google Maps turn-by-turn navigation URL
 */
export function getGoogleMapsNavigationUrl(
  destinationName: string,
  destinationCoordinates?: Coordinates,
  destinationAddress?: string
): string {
  const query = destinationCoordinates
    ? `${destinationCoordinates.lat},${destinationCoordinates.lng}`
    : encodeURIComponent(`${destinationName}, ${destinationAddress || 'Bhopal'}`);

  return `https://www.google.com/maps/dir/?api=1&destination=${query}&travelmode=driving`;
}

/**
 * Reference city center coordinates (DB City Mall, MP Nagar, Bhopal)
 */
export const BHOPAL_CENTER: Coordinates = {
  lat: 23.2335,
  lng: 77.4322,
};
