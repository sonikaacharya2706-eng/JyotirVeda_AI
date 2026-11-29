export interface LocationItem {
  name: string;
  district?: string;
  state?: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  tzOffsetHours: number;
}

export const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Andhra Pradesh',
  'Telangana',
  'Kerala',
  'Uttar Pradesh',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Punjab',
  'Bihar',
  'Madhya Pradesh',
  'Delhi NCR',
  'Odisha',
  'Goa',
  'Haryana',
  'Himachal Pradesh',
  'Uttarakhand',
  'Assam',
  'Jammu and Kashmir',
  'Jharkhand',
  'Chhattisgarh',
] as const;

export const POPULAR_INDIA_LOCATIONS: LocationItem[] = [
  // Karnataka (Comprehensive)
  { name: 'Bengaluru Urban, Karnataka', district: 'Bengaluru Urban', state: 'Karnataka', country: 'India', lat: 12.9716, lng: 77.5946, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Bengaluru Rural, Karnataka', district: 'Bengaluru Rural', state: 'Karnataka', country: 'India', lat: 13.2385, lng: 77.7121, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Mysuru, Karnataka', district: 'Mysuru', state: 'Karnataka', country: 'India', lat: 12.2958, lng: 76.6394, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Udupi, Karnataka', district: 'Udupi', state: 'Karnataka', country: 'India', lat: 13.3409, lng: 74.7421, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Dakshina Kannada (Mangaluru), Karnataka', district: 'Dakshina Kannada', state: 'Karnataka', country: 'India', lat: 12.9141, lng: 74.8560, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Shivamogga (Shimoga), Karnataka', district: 'Shivamogga', state: 'Karnataka', country: 'India', lat: 13.9299, lng: 75.5681, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Dharwad / Hubballi, Karnataka', district: 'Dharwad', state: 'Karnataka', country: 'India', lat: 15.3647, lng: 75.1240, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Belagavi (Belgaum), Karnataka', district: 'Belagavi', state: 'Karnataka', country: 'India', lat: 15.8497, lng: 74.4977, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Hassan, Karnataka', district: 'Hassan', state: 'Karnataka', country: 'India', lat: 13.0033, lng: 76.1004, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Mandya, Karnataka', district: 'Mandya', state: 'Karnataka', country: 'India', lat: 12.5218, lng: 76.8951, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Tumakuru (Tumkur), Karnataka', district: 'Tumakuru', state: 'Karnataka', country: 'India', lat: 13.3379, lng: 77.1173, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ballari (Bellary), Karnataka', district: 'Ballari', state: 'Karnataka', country: 'India', lat: 15.1394, lng: 76.9214, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kalaburagi (Gulbarga), Karnataka', district: 'Kalaburagi', state: 'Karnataka', country: 'India', lat: 17.3297, lng: 76.8343, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Uttara Kannada (Karwar/Gokarna), Karnataka', district: 'Uttara Kannada', state: 'Karnataka', country: 'India', lat: 14.8135, lng: 74.1292, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chikkamagaluru (Sringeri/Horanadu), Karnataka', district: 'Chikkamagaluru', state: 'Karnataka', country: 'India', lat: 13.3161, lng: 75.7720, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kodagu (Madikeri), Karnataka', district: 'Kodagu', state: 'Karnataka', country: 'India', lat: 12.4244, lng: 75.7382, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Vijayapura (Bijapur), Karnataka', district: 'Vijayapura', state: 'Karnataka', country: 'India', lat: 16.8302, lng: 75.7100, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Davanagere, Karnataka', district: 'Davanagere', state: 'Karnataka', country: 'India', lat: 14.4644, lng: 75.9218, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kolar, Karnataka', district: 'Kolar', state: 'Karnataka', country: 'India', lat: 13.1358, lng: 78.1340, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chikkaballapura, Karnataka', district: 'Chikkaballapura', state: 'Karnataka', country: 'India', lat: 13.4325, lng: 77.7275, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Bagalkote, Karnataka', district: 'Bagalkote', state: 'Karnataka', country: 'India', lat: 16.1875, lng: 75.6980, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Raichur, Karnataka', district: 'Raichur', state: 'Karnataka', country: 'India', lat: 16.2076, lng: 77.3463, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Bidar, Karnataka', district: 'Bidar', state: 'Karnataka', country: 'India', lat: 17.9104, lng: 77.5199, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Koppal, Karnataka', district: 'Koppal', state: 'Karnataka', country: 'India', lat: 15.3486, lng: 76.1557, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Gadag, Karnataka', district: 'Gadag', state: 'Karnataka', country: 'India', lat: 15.4167, lng: 75.6333, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Haveri, Karnataka', district: 'Haveri', state: 'Karnataka', country: 'India', lat: 14.7958, lng: 75.3994, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chitradurga, Karnataka', district: 'Chitradurga', state: 'Karnataka', country: 'India', lat: 14.2251, lng: 76.3980, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chamarajanagar, Karnataka', district: 'Chamarajanagar', state: 'Karnataka', country: 'India', lat: 11.9261, lng: 76.9437, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ramanagara, Karnataka', district: 'Ramanagara', state: 'Karnataka', country: 'India', lat: 12.7150, lng: 77.2810, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Yadgir, Karnataka', district: 'Yadgir', state: 'Karnataka', country: 'India', lat: 16.7644, lng: 77.1378, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Vijayanagara (Hampi/Hospet), Karnataka', district: 'Vijayanagara', state: 'Karnataka', country: 'India', lat: 15.2689, lng: 76.3909, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },

  // Maharashtra
  { name: 'Mumbai, Maharashtra', district: 'Mumbai City', state: 'Maharashtra', country: 'India', lat: 18.9220, lng: 72.8347, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Pune, Maharashtra', district: 'Pune', state: 'Maharashtra', country: 'India', lat: 18.5204, lng: 73.8567, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Nagpur, Maharashtra', district: 'Nagpur', state: 'Maharashtra', country: 'India', lat: 21.1458, lng: 79.0882, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Nashik (Trimbakeshwar), Maharashtra', district: 'Nashik', state: 'Maharashtra', country: 'India', lat: 19.9975, lng: 73.7898, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kolhapur (Mahalakshmi), Maharashtra', district: 'Kolhapur', state: 'Maharashtra', country: 'India', lat: 16.7050, lng: 74.2433, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Thane, Maharashtra', district: 'Thane', state: 'Maharashtra', country: 'India', lat: 19.2183, lng: 72.9781, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chhatrapati Sambhajinagar (Aurangabad), Maharashtra', district: 'Aurangabad', state: 'Maharashtra', country: 'India', lat: 19.8762, lng: 75.3433, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Solapur (Pandharpur), Maharashtra', district: 'Solapur', state: 'Maharashtra', country: 'India', lat: 17.6599, lng: 75.9064, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },

  // Tamil Nadu
  { name: 'Chennai, Tamil Nadu', district: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lng: 80.2707, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Madurai (Meenakshi Temple), Tamil Nadu', district: 'Madurai', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lng: 78.1198, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Coimbatore, Tamil Nadu', district: 'Coimbatore', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lng: 76.9558, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Tiruchirappalli (Srirangam), Tamil Nadu', district: 'Tiruchirappalli', state: 'Tamil Nadu', country: 'India', lat: 10.7905, lng: 78.7047, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Thanjavur (Brihadisvara), Tamil Nadu', district: 'Thanjavur', state: 'Tamil Nadu', country: 'India', lat: 10.7870, lng: 79.1378, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kanchipuram, Tamil Nadu', district: 'Kanchipuram', state: 'Tamil Nadu', country: 'India', lat: 12.8342, lng: 79.7036, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Rameswaram, Tamil Nadu', district: 'Ramanathapuram', state: 'Tamil Nadu', country: 'India', lat: 9.2876, lng: 79.3129, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },

  // Andhra Pradesh & Telangana
  { name: 'Tirupati (Sri Venkateshwara), Andhra Pradesh', district: 'Tirupati', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lng: 79.4192, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Visakhapatnam, Andhra Pradesh', district: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lng: 83.2185, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Vijayawada, Andhra Pradesh', district: 'Krishna', state: 'Andhra Pradesh', country: 'India', lat: 16.5062, lng: 80.6480, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Hyderabad, Telangana', district: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.3850, lng: 78.4867, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Warangal, Telangana', district: 'Warangal', state: 'Telangana', country: 'India', lat: 17.9689, lng: 79.5941, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },

  // Kerala
  { name: 'Thiruvananthapuram (Padmanabhaswamy), Kerala', district: 'Thiruvananthapuram', state: 'Kerala', country: 'India', lat: 8.5241, lng: 76.9366, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kochi (Ernakulam), Kerala', district: 'Ernakulam', state: 'Kerala', country: 'India', lat: 9.9312, lng: 76.2673, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Thrissur (Vadakkunnathan), Kerala', district: 'Thrissur', state: 'Kerala', country: 'India', lat: 10.5276, lng: 76.2144, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kozhikode, Kerala', district: 'Kozhikode', state: 'Kerala', country: 'India', lat: 11.2588, lng: 75.7804, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },

  // North, West & East India
  { name: 'New Delhi, NCR', district: 'Central Delhi', state: 'Delhi NCR', country: 'India', lat: 28.6139, lng: 77.2090, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Varanasi (Kashi), Uttar Pradesh', district: 'Varanasi', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lng: 82.9739, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ayodhya (Ram Mandir), Uttar Pradesh', district: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lng: 82.1998, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Mathura / Vrindavan, Uttar Pradesh', district: 'Mathura', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lng: 77.6737, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Prayagraj (Triveni Sangam), Uttar Pradesh', district: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lng: 81.8463, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Lucknow, Uttar Pradesh', district: 'Lucknow', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lng: 80.9462, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ahmedabad, Gujarat', district: 'Ahmedabad', state: 'Gujarat', country: 'India', lat: 23.0225, lng: 72.5714, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Dwarka, Gujarat', district: 'Devbhoomi Dwarka', state: 'Gujarat', country: 'India', lat: 22.2442, lng: 68.9685, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Somnath, Gujarat', district: 'Gir Somnath', state: 'Gujarat', country: 'India', lat: 20.8880, lng: 70.4012, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Surat, Gujarat', district: 'Surat', state: 'Gujarat', country: 'India', lat: 21.1702, lng: 72.8311, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kolkata (Kalighat), West Bengal', district: 'Kolkata', state: 'West Bengal', country: 'India', lat: 22.5726, lng: 88.3639, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Puri (Jagannath Temple), Odisha', district: 'Puri', state: 'Odisha', country: 'India', lat: 19.8135, lng: 85.8312, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Bhubaneswar, Odisha', district: 'Khordha', state: 'Odisha', country: 'India', lat: 20.2961, lng: 85.8245, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Jaipur, Rajasthan', district: 'Jaipur', state: 'Rajasthan', country: 'India', lat: 26.9124, lng: 75.7873, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Amritsar (Golden Temple), Punjab', district: 'Amritsar', state: 'Punjab', country: 'India', lat: 31.6340, lng: 74.8723, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Haridwar / Rishikesh, Uttarakhand', district: 'Haridwar', state: 'Uttarakhand', country: 'India', lat: 29.9457, lng: 78.1642, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Badrinath / Kedarnath, Uttarakhand', district: 'Chamoli', state: 'Uttarakhand', country: 'India', lat: 30.7433, lng: 79.4938, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Guwahati (Kamakhya), Assam', district: 'Kamrup Metropolitan', state: 'Assam', country: 'India', lat: 26.1445, lng: 91.7362, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Patna, Bihar', district: 'Patna', state: 'Bihar', country: 'India', lat: 25.5941, lng: 85.1376, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Gaya (Vishnupad), Bihar', district: 'Gaya', state: 'Bihar', country: 'India', lat: 24.7914, lng: 85.0002, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Panaji, Goa', district: 'North Goa', state: 'Goa', country: 'India', lat: 15.4909, lng: 73.8278, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
];

export const WORLDWIDE_LOCATIONS: LocationItem[] = [
  { name: 'New York, USA', state: 'New York', country: 'United States', lat: 40.7128, lng: -74.0060, timezone: 'America/New_York', tzOffsetHours: -4 },
  { name: 'San Francisco / Bay Area, USA', state: 'California', country: 'United States', lat: 37.7749, lng: -122.4194, timezone: 'America/Los_Angeles', tzOffsetHours: -7 },
  { name: 'Dallas / Fort Worth, USA', state: 'Texas', country: 'United States', lat: 32.7767, lng: -96.7970, timezone: 'America/Chicago', tzOffsetHours: -5 },
  { name: 'Chicago, USA', state: 'Illinois', country: 'United States', lat: 41.8781, lng: -87.6298, timezone: 'America/Chicago', tzOffsetHours: -5 },
  { name: 'London, UK', state: 'England', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, timezone: 'Europe/London', tzOffsetHours: 1 },
  { name: 'Toronto, Canada', state: 'Ontario', country: 'Canada', lat: 43.6532, lng: -79.3832, timezone: 'America/Toronto', tzOffsetHours: -4 },
  { name: 'Vancouver, Canada', state: 'British Columbia', country: 'Canada', lat: 49.2827, lng: -123.1207, timezone: 'America/Vancouver', tzOffsetHours: -7 },
  { name: 'Sydney, Australia', state: 'New South Wales', country: 'Australia', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney', tzOffsetHours: 10 },
  { name: 'Melbourne, Australia', state: 'Victoria', country: 'Australia', lat: -37.8136, lng: 144.9631, timezone: 'Australia/Melbourne', tzOffsetHours: 10 },
  { name: 'Dubai, UAE', state: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai', tzOffsetHours: 4 },
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore', tzOffsetHours: 8 },
  { name: 'Kuala Lumpur, Malaysia', country: 'Malaysia', lat: 3.1390, lng: 101.6869, timezone: 'Asia/Kuala_Lumpur', tzOffsetHours: 8 },
  { name: 'Frankfurt, Germany', state: 'Hesse', country: 'Germany', lat: 50.1109, lng: 8.6821, timezone: 'Europe/Berlin', tzOffsetHours: 2 },
  { name: 'Kathmandu, Nepal', country: 'Nepal', lat: 27.7172, lng: 85.3240, timezone: 'Asia/Kathmandu', tzOffsetHours: 5.75 },
];

import { ALL_INDIA_LOCATIONS } from './allIndiaLocationsData';

export function getAllLocations(): LocationItem[] {
  const seen = new Set<string>();
  const combined: LocationItem[] = [];

  for (const item of [...ALL_INDIA_LOCATIONS, ...POPULAR_INDIA_LOCATIONS, ...WORLDWIDE_LOCATIONS]) {
    const key = `${item.name.toLowerCase()}_${item.state?.toLowerCase() || ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }

  return combined;
}

export function searchLocations(query: string, countryFilter?: string, stateFilter?: string): LocationItem[] {
  const cleanQ = query.trim().toLowerCase();
  const all = getAllLocations();

  if (!cleanQ && !countryFilter && !stateFilter) {
    return all.slice(0, 50);
  }

  const startsWith: LocationItem[] = [];
  const includes: LocationItem[] = [];

  for (const item of all) {
    if (countryFilter && countryFilter !== 'All') {
      if (item.country.toLowerCase() !== countryFilter.toLowerCase()) continue;
    }
    if (stateFilter && stateFilter !== 'All') {
      if (item.state && item.state.toLowerCase() !== stateFilter.toLowerCase()) continue;
    }
    if (!cleanQ) {
      startsWith.push(item);
      continue;
    }

    const n = item.name.toLowerCase();
    const d = item.district ? item.district.toLowerCase() : '';
    const s = item.state ? item.state.toLowerCase() : '';

    if (n.startsWith(cleanQ) || d.startsWith(cleanQ)) {
      startsWith.push(item);
    } else if (n.includes(` ${cleanQ}`) || n.includes(`(${cleanQ}`) || n.includes(cleanQ) || d.includes(cleanQ) || s.includes(cleanQ)) {
      includes.push(item);
    }

    if (startsWith.length + includes.length >= 60) {
      break;
    }
  }

  return [...startsWith, ...includes];
}
