/**
 * GPS Location Service for Automated Geo-detection
 * Finds user latitude & longitude using HTML5 Geolocation
 * Reverse-matches closest town/district in India & World
 */

import { POPULAR_INDIA_LOCATIONS, WORLDWIDE_LOCATIONS, LocationItem } from './indiaLocations';

export interface GPSLocationResult {
  latitude: number;
  longitude: number;
  location: string;
  district?: string;
  state?: string;
  country: string;
  tzOffsetHours: number;
  distanceKm?: number;
  isAccurateGPS: boolean;
}

/**
 * Calculates Haversine distance between two coordinates in km
 */
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Finds the nearest known location item from our database
 */
export function findNearestLocation(lat: number, lng: number): { item: LocationItem; distanceKm: number } {
  const allLocations = [...POPULAR_INDIA_LOCATIONS, ...WORLDWIDE_LOCATIONS];
  let minDistance = Infinity;
  let nearestItem = POPULAR_INDIA_LOCATIONS[0];

  for (const loc of allLocations) {
    const dist = haversineDistance(lat, lng, loc.lat, loc.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearestItem = loc;
    }
  }

  return { item: nearestItem, distanceKm: Math.round(minDistance) };
}

/**
 * Detects the user's current GPS coordinates and matches nearest city
 */
export function detectUserGPSLocation(): Promise<GPSLocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser or device.'));
      return;
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));
        const { item: nearest, distanceKm } = findNearestLocation(lat, lng);

        // Approximate timezone offset: India is UTC+5.5
        let tzOffset = nearest.tzOffsetHours;
        if (nearest.country === 'India') {
          tzOffset = 5.5;
        } else {
          // Fallback to device's actual timezone offset in hours
          tzOffset = -(new Date().getTimezoneOffset() / 60);
        }

        const locationName = `${nearest.name}${nearest.state ? `, ${nearest.state}` : ''}`;

        resolve({
          latitude: lat,
          longitude: lng,
          location: locationName,
          district: nearest.district,
          state: nearest.state,
          country: nearest.country,
          tzOffsetHours: tzOffset,
          distanceKm,
          isAccurateGPS: true,
        });
      },
      (error) => {
        let msg = 'Failed to retrieve GPS location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = 'Location permission denied. Please allow location access or choose manually.';
            break;
          case error.POSITION_UNAVAILABLE:
            msg = 'GPS position unavailable. Please choose from the location list.';
            break;
          case error.TIMEOUT:
            msg = 'Location request timed out. Please try again or select manually.';
            break;
        }
        reject(new Error(msg));
      },
      options
    );
  });
}
