import { ALL_INDIA_LOCATIONS, searchAllIndiaLocations } from './allIndiaLocationsData';
import { POPULAR_INDIA_LOCATIONS } from './indiaLocations';

const COMMON_CITY_ALIASES: Record<string, { name: string; lat: number; lng: number; state: string }> = {
  bangalore: { name: 'Bengaluru Urban', lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  bengaluru: { name: 'Bengaluru Urban', lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  bombay: { name: 'Mumbai City', lat: 18.9220, lng: 72.8347, state: 'Maharashtra' },
  mumbai: { name: 'Mumbai City', lat: 18.9220, lng: 72.8347, state: 'Maharashtra' },
  madras: { name: 'Chennai', lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  chennai: { name: 'Chennai', lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  calcutta: { name: 'Kolkata', lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  kolkata: { name: 'Kolkata', lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  kashi: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  benares: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  banaras: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  varanasi: { name: 'Varanasi (Kashi)', lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  poona: { name: 'Pune', lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  pune: { name: 'Pune', lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  baroda: { name: 'Vadodara', lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  vadodara: { name: 'Vadodara', lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  cochin: { name: 'Kochi (Ernakulam)', lat: 9.9816, lng: 76.2999, state: 'Kerala' },
  kochi: { name: 'Kochi (Ernakulam)', lat: 9.9816, lng: 76.2999, state: 'Kerala' },
  trivandrum: { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  thiruvananthapuram: { name: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  calicut: { name: 'Kozhikode', lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  kozhikode: { name: 'Kozhikode', lat: 11.2588, lng: 75.7804, state: 'Kerala' },
  trichy: { name: 'Tiruchirappalli (Trichy)', lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  tiruchirappalli: { name: 'Tiruchirappalli (Trichy)', lat: 10.7905, lng: 78.7047, state: 'Tamil Nadu' },
  tanjore: { name: 'Thanjavur', lat: 10.7870, lng: 79.1378, state: 'Tamil Nadu' },
  thanjavur: { name: 'Thanjavur', lat: 10.7870, lng: 79.1378, state: 'Tamil Nadu' },
  ooty: { name: 'Udhagamandalam (Ooty)', lat: 11.4100, lng: 76.6950, state: 'Tamil Nadu' },
  shimoga: { name: 'Shivamogga (Shimoga)', lat: 13.9299, lng: 75.5681, state: 'Karnataka' },
  shivamogga: { name: 'Shivamogga (Shimoga)', lat: 13.9299, lng: 75.5681, state: 'Karnataka' },
  mysore: { name: 'Mysuru (Mysore)', lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  mysuru: { name: 'Mysuru (Mysore)', lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  belgaum: { name: 'Belagavi (Belgaum)', lat: 15.8497, lng: 74.4977, state: 'Karnataka' },
  belagavi: { name: 'Belagavi (Belgaum)', lat: 15.8497, lng: 74.4977, state: 'Karnataka' },
  gulbarga: { name: 'Kalaburagi (Gulbarga)', lat: 17.3297, lng: 76.8343, state: 'Karnataka' },
  kalaburagi: { name: 'Kalaburagi (Gulbarga)', lat: 17.3297, lng: 76.8343, state: 'Karnataka' },
  hubli: { name: 'Dharwad / Hubballi', lat: 15.3647, lng: 75.1240, state: 'Karnataka' },
  hubballi: { name: 'Dharwad / Hubballi', lat: 15.3647, lng: 75.1240, state: 'Karnataka' },
  bellary: { name: 'Ballari (Bellary)', lat: 15.1394, lng: 76.9214, state: 'Karnataka' },
  ballari: { name: 'Ballari (Bellary)', lat: 15.1394, lng: 76.9214, state: 'Karnataka' },
  bijapur: { name: 'Vijayapura (Bijapur)', lat: 16.8302, lng: 75.7100, state: 'Karnataka' },
  vijayapura: { name: 'Vijayapura (Bijapur)', lat: 16.8302, lng: 75.7100, state: 'Karnataka' },
  tumkur: { name: 'Tumakuru (Tumkur)', lat: 13.3379, lng: 77.1173, state: 'Karnataka' },
  tumakuru: { name: 'Tumakuru (Tumkur)', lat: 13.3379, lng: 77.1173, state: 'Karnataka' },
  chikmagalur: { name: 'Chikkamagaluru', lat: 13.3161, lng: 75.7720, state: 'Karnataka' },
  chikkamagaluru: { name: 'Chikkamagaluru', lat: 13.3161, lng: 75.7720, state: 'Karnataka' },
  coorg: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  madikeri: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  kodagu: { name: 'Kodagu (Madikeri)', lat: 12.4244, lng: 75.7382, state: 'Karnataka' },
  vizag: { name: 'Visakhapatnam (Vizag)', lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  visakhapatnam: { name: 'Visakhapatnam (Vizag)', lat: 17.6868, lng: 83.2185, state: 'Andhra Pradesh' },
  tirupati: { name: 'Tirupati (Sri Venkateshwara Balaji)', lat: 13.6288, lng: 79.4192, state: 'Andhra Pradesh' },
  hyderabad: { name: 'Hyderabad', lat: 17.3850, lng: 78.4867, state: 'Telangana' },
  delhi: { name: 'New Delhi', lat: 28.6139, lng: 77.2090, state: 'Delhi NCR' },
  gurgaon: { name: 'Gurugram', lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  gurugram: { name: 'Gurugram', lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  allahabad: { name: 'Prayagraj (Allahabad)', lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  prayagraj: { name: 'Prayagraj (Allahabad)', lat: 25.4358, lng: 81.8463, state: 'Uttar Pradesh' },
  ayodhya: { name: 'Ayodhya', lat: 26.7922, lng: 82.1998, state: 'Uttar Pradesh' },
  mathura: { name: 'Mathura (Krishna Janmabhoomi)', lat: 27.4924, lng: 77.6737, state: 'Uttar Pradesh' },
  vrindavan: { name: 'Vrindavan', lat: 27.5806, lng: 77.7006, state: 'Uttar Pradesh' },
  haridwar: { name: 'Haridwar (Ganga Ghat)', lat: 29.9457, lng: 78.1642, state: 'Uttarakhand' },
  rishikesh: { name: 'Rishikesh', lat: 30.0869, lng: 78.2676, state: 'Uttarakhand' },
  puri: { name: 'Puri (Jagannath Dham)', lat: 19.8135, lng: 85.8312, state: 'Odisha' },
  ujjain: { name: 'Ujjain (Mahakaleshwar Jyotirlinga)', lat: 23.1765, lng: 75.7885, state: 'Madhya Pradesh' },
  jaipur: { name: 'Jaipur (Pink City)', lat: 26.9124, lng: 75.7873, state: 'Rajasthan' },
  ahmedabad: { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  patna: { name: 'Patna (Pataliputra)', lat: 25.6127, lng: 85.1432, state: 'Bihar' },
  lucknow: { name: 'Lucknow', lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh' },
  rameswaram: { name: 'Rameswaram (Jyotirlinga)', lat: 9.2876, lng: 79.3129, state: 'Tamil Nadu' },
  kanyakumari: { name: 'Kanyakumari', lat: 8.0883, lng: 77.5385, state: 'Tamil Nadu' },
  somnath: { name: 'Somnath (First Jyotirlinga)', lat: 20.8880, lng: 70.4012, state: 'Gujarat' },
  dwarka: { name: 'Dwarka (Dwarkadhish Temple)', lat: 22.2442, lng: 68.9685, state: 'Gujarat' },
  badrinath: { name: 'Badrinath (Char Dham)', lat: 30.7433, lng: 79.4938, state: 'Uttarakhand' },
  kedarnath: { name: 'Kedarnath (Jyotirlinga)', lat: 30.7352, lng: 79.0669, state: 'Uttarakhand' },
  sringeri: { name: 'Sringeri (Sharada Peetham)', lat: 13.4194, lng: 75.2575, state: 'Karnataka' },
  dharmasthala: { name: 'Dharmasthala (Manjunatha Swamy)', lat: 12.9568, lng: 75.3807, state: 'Karnataka' },
  subrahmanya: { name: 'Kukke Subrahmanya', lat: 12.6644, lng: 75.6178, state: 'Karnataka' },
  horanadu: { name: 'Horanadu (Annapoorneshwari)', lat: 13.2731, lng: 75.3403, state: 'Karnataka' },
  gokarna: { name: 'Gokarna (Mahabaleshwara)', lat: 14.5426, lng: 74.3188, state: 'Karnataka' },
  kollur: { name: 'Kollur (Mookambika Temple)', lat: 13.8654, lng: 74.8142, state: 'Karnataka' },
  udupi: { name: 'Udupi (Sri Krishna Matha)', lat: 13.3409, lng: 74.7421, state: 'Karnataka' },
  mangaluru: { name: 'Mangaluru (Dakshina Kannada)', lat: 12.9141, lng: 74.8560, state: 'Karnataka' },
  mangalore: { name: 'Mangaluru (Dakshina Kannada)', lat: 12.9141, lng: 74.8560, state: 'Karnataka' },
};

export const lookupLocationCoordinates = (placeStr: string): {
  lat: number;
  lng: number;
  locationName: string;
  tzOffsetHours: number;
} => {
  if (!placeStr || !placeStr.trim()) {
    return {
      lat: 12.9716,
      lng: 77.5946,
      locationName: 'Bengaluru Urban, Karnataka',
      tzOffsetHours: 5.5,
    };
  }

  const raw = placeStr.trim();
  const lower = raw.toLowerCase();

  const coordMatch = raw.match(/^(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)$/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lng = parseFloat(coordMatch[3]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return {
        lat,
        lng,
        locationName: raw,
        tzOffsetHours: 5.5,
      };
    }
  }

  const primaryToken = lower.split(',')[0].replace(/\(.*?\)/g, '').trim();

  if (COMMON_CITY_ALIASES[primaryToken]) {
    const a = COMMON_CITY_ALIASES[primaryToken];
    return {
      lat: a.lat,
      lng: a.lng,
      locationName: `${a.name}, ${a.state}`,
      tzOffsetHours: 5.5,
    };
  }

  for (const loc of ALL_INDIA_LOCATIONS) {
    const locNameLower = loc.name.toLowerCase();
    const fullLocLower = `${loc.name}, ${loc.state || ''}`.toLowerCase();
    const distLocLower = `${loc.name}, ${loc.district || ''}, ${loc.state || ''}`.toLowerCase();
    if (locNameLower === lower || fullLocLower === lower || distLocLower === lower) {
      return {
        lat: loc.lat,
        lng: loc.lng,
        locationName: `${loc.name}${loc.state && !loc.name.includes(loc.state) ? `, ${loc.state}` : ''}`,
        tzOffsetHours: loc.tzOffsetHours || 5.5,
      };
    }
  }

  for (const loc of POPULAR_INDIA_LOCATIONS) {
    const locNameLower = loc.name.toLowerCase();
    if (locNameLower === lower || lower.includes(locNameLower)) {
      return {
        lat: loc.lat,
        lng: loc.lng,
        locationName: loc.name,
        tzOffsetHours: loc.tzOffsetHours || 5.5,
      };
    }
  }

  if (primaryToken.length >= 2) {
    for (const loc of ALL_INDIA_LOCATIONS) {
      const cleanLocName = loc.name.toLowerCase().replace(/\(.*?\)/g, '').trim();
      const distLower = (loc.district || '').toLowerCase();
      if (
        cleanLocName === primaryToken ||
        distLower === primaryToken ||
        cleanLocName.startsWith(primaryToken) ||
        loc.name.toLowerCase().includes(primaryToken)
      ) {
        return {
          lat: loc.lat,
          lng: loc.lng,
          locationName: `${loc.name}${loc.state && !loc.name.includes(loc.state) ? `, ${loc.state}` : ''}`,
          tzOffsetHours: loc.tzOffsetHours || 5.5,
        };
      }
    }
  }

  const candidates = searchAllIndiaLocations(primaryToken || lower, 5);
  if (candidates.length > 0) {
    const best = candidates[0];
    return {
      lat: best.lat,
      lng: best.lng,
      locationName: `${best.name}${best.state && !best.name.includes(best.state) ? `, ${best.state}` : ''}`,
      tzOffsetHours: best.tzOffsetHours || 5.5,
    };
  }

  return {
    lat: 12.9716,
    lng: 77.5946,
    locationName: raw || 'Bengaluru Urban, Karnataka',
    tzOffsetHours: 5.5,
  };
};
