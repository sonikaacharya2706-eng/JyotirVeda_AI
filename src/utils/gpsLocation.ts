/**
 * GPS Location Service for Automated Geo-detection
 * Finds user latitude & longitude using HTML5 Geolocation
 * Reverse-matches closest town/district in India & World
 */

import { POPULAR_INDIA_LOCATIONS, WORLDWIDE_LOCATIONS, LocationItem } from './indiaLocations';

export const LIVING_LOCATION_STORAGE_KEY = 'jyotirveda_living_location';

export interface LivingLocation {
  location: string;
  state?: string;
  district?: string;
  country: string;
  latitude: number;
  longitude: number;
  tzOffsetHours: number;
  source?: 'gps' | 'manual' | 'default';
}

export function readStoredLivingLocation(): LivingLocation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LIVING_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LivingLocation>;
    if (
      !parsed ||
      typeof parsed.location !== 'string' ||
      !parsed.location.trim() ||
      typeof parsed.latitude !== 'number' ||
      typeof parsed.longitude !== 'number'
    ) {
      return null;
    }
    return {
      location: parsed.location.trim(),
      state: parsed.state,
      district: parsed.district,
      country: parsed.country || 'India',
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      tzOffsetHours: typeof parsed.tzOffsetHours === 'number' ? parsed.tzOffsetHours : 5.5,
      source: parsed.source || 'manual',
    };
  } catch {
    return null;
  }
}

export function saveStoredLivingLocation(loc: LivingLocation): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LIVING_LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {
    /* ignore storage quota errors */
  }
}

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
      async (position) => {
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

        let locationName = `${nearest.name}${nearest.state ? `, ${nearest.state}` : ''}`;
        let district = nearest.district;
        let state = nearest.state;
        let country = nearest.country;

        // Best-effort online reverse geocoding to refine town/city name when online
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          try {
            const ctrl = new AbortController();
            const timer = window.setTimeout(() => ctrl.abort(), 2200);
            const revRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
                String(lat)
              )}&lon=${encodeURIComponent(String(lng))}&zoom=10`,
              {
                signal: ctrl.signal,
                headers: { Accept: 'application/json' },
              }
            );
            window.clearTimeout(timer);
            if (revRes.ok) {
              const rev = (await revRes.json()) as {
                address?: {
                  city?: string;
                  town?: string;
                  village?: string;
                  county?: string;
                  state_district?: string;
                  state?: string;
                  country?: string;
                };
              };
              const addr = rev?.address;
              if (addr) {
                const cityOrTown = addr.city || addr.town || addr.village || addr.state_district;
                if (cityOrTown) {
                  state = addr.state || state;
                  district = addr.state_district || addr.county || district;
                  country = addr.country || country;
                  locationName = state ? `${cityOrTown}, ${state}` : cityOrTown;
                }
              }
            }
          } catch {
            // Silently keep nearest matched city on offline / timeout
          }
        }

        resolve({
          latitude: lat,
          longitude: lng,
          location: locationName,
          district,
          state,
          country,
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
