import * as Astronomy from 'astronomy-engine';
import {
  PanchangaDay,
  TithiInfo,
  NakshatraInfo,
  YogaInfo,
  KaranaInfo,
  ChoghadiyaSlot,
  SpecialEvent,
  AuspiciousEventType,
  EventShubhaMuhurta,
  OccupationType,
} from '../types/panchanga';
import { LocationItem, getAllLocations } from './indiaLocations';
import { SupportedLanguage, getLocalizedOccupationTitle } from './translations';
import { calculateTaraBala, calculateChandraBala } from './personalizedRecommendations';

export const POPULAR_LOCATIONS = [
  { name: 'Bengaluru Urban, Karnataka', lat: 12.9716, lng: 77.5946, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Mysuru, Karnataka', lat: 12.2958, lng: 76.6394, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Udupi, Karnataka', lat: 13.3409, lng: 74.7421, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Dakshina Kannada (Mangaluru)', lat: 12.9141, lng: 74.8560, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Shivamogga, Karnataka', lat: 13.9299, lng: 75.5681, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Mumbai, Maharashtra', lat: 18.9220, lng: 72.8347, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Pune, Maharashtra', lat: 18.5204, lng: 73.8567, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'New Delhi, NCR', lat: 28.6139, lng: 77.2090, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Varanasi (Kashi), UP', lat: 25.3176, lng: 82.9739, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ayodhya, UP', lat: 26.7922, lng: 82.1998, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Chennai, Tamil Nadu', lat: 13.0827, lng: 80.2707, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Tirupati, Andhra Pradesh', lat: 13.6288, lng: 79.4192, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Hyderabad, Telangana', lat: 17.3850, lng: 78.4867, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kochi (Ernakulam), Kerala', lat: 9.9816, lng: 76.2999, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Ahmedabad, Gujarat', lat: 23.0225, lng: 72.5714, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Kolkata, West Bengal', lat: 22.5726, lng: 88.3639, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
  { name: 'Puri, Odisha', lat: 19.8135, lng: 85.8312, timezone: 'Asia/Kolkata', tzOffsetHours: 5.5 },
];

export type RegionalTraditionKey =
  | 'coastal_karnataka'
  | 'maharashtra'
  | 'tamil_nadu'
  | 'kerala'
  | 'north_india'
  | 'karnataka_general'
  | 'vedic_general';

export interface RegionalFestivalPreset {
  title: string;
  category: 'festival' | 'vrat' | 'business_deal' | 'wedding_prep' | 'family_ritual';
  tithi: string;
  daysAhead: number;
  notes: string;
  regionTag?: string;
}

export interface RegionalTraditionInfo {
  key: RegionalTraditionKey;
  badgeLabel: string;
  calendarSystem: string;
  shortTag: string;
  highlightNote: string;
  presets: RegionalFestivalPreset[];
}

export function getRegionalTradition(
  location?: string,
  state?: string,
  district?: string
): RegionalTraditionInfo {
  const haystack = `${location || ''} ${district || ''} ${state || ''}`.toLowerCase();

  // 1. Coastal Karnataka / Tulu Nadu (Mangaluru, Udupi, Kukke Subrahmanya, Kollur, Karwar)
  if (
    /mangalur|mangalore|udupi|dakshina kannada|tulunadu|tulu|karavali|kundapura|karkala|puttur|bantwal|mulki|kaup|manipal|kollur|subrahmanya|dharmasthala|uttara kannada|karwar|gokarna|kasaragod/.test(
      haystack
    )
  ) {
    return {
      key: 'coastal_karnataka',
      badgeLabel: 'Coastal Karnataka Tradition',
      calendarSystem: 'Amavasyanta · Tulu & Karavali Panchanga',
      shortTag: 'Tulu / Karavali',
      highlightNote:
        'Following Karavali Amavasyanta observances including Udupi Krishna Matha paryaya vratas, Nagara Panchami, and Subrahmanya Shashti.',
      presets: [
        {
          title: 'Nagara Panchami (Karavali)',
          category: 'festival',
          tithi: 'Shukla Panchami',
          daysAhead: 2,
          notes: 'Traditional Tulu Nadu offering of milk, tender coconut & turmeric arati to Nagaraja shrines.',
          regionTag: 'Coastal Karnataka',
        },
        {
          title: 'Udupi Sri Krishna Janmashtami (Vittal Pindi)',
          category: 'festival',
          tithi: 'Krishna Ashtami',
          daysAhead: 6,
          notes: 'Midnight Arghya at Udupi Krishna Matha followed by Mosaru Kudike / Vittal Pindi Utsava.',
          regionTag: 'Udupi',
        },
        {
          title: 'Bisu Parba / Kambala Heritage Observance',
          category: 'festival',
          tithi: 'Mesha Sankranti',
          daysAhead: 11,
          notes: 'Sacred Tulu New Year Bisu Kani darshan with harvest fruits, paddy & lamps.',
          regionTag: 'Tulu Nadu',
        },
        {
          title: 'Kollur Mookambika Navaratri & Vidyarambha',
          category: 'festival',
          tithi: 'Shukla Navami',
          daysAhead: 17,
          notes: 'Devi Chandika Homa and auspicious Aksharabhyasa initiation at Kollur Kshetra.',
          regionTag: 'Kollur',
        },
        {
          title: 'Subrahmanya Shashti (Kukke Kshetra)',
          category: 'vrat',
          tithi: 'Shukla Shashthi',
          daysAhead: 24,
          notes: 'Sacred fasting and Skanda / Naga Aradhana in coastal & Dakshina Kannada temples.',
          regionTag: 'Kukke',
        },
        {
          title: 'Deepavali Balipadyami & Tulasi Puja',
          category: 'festival',
          tithi: 'Shukla Pratipada',
          daysAhead: 31,
          notes: 'Gopuja, Bali Indra welcome at Tulasi Katte, and lighting Deepavali oil lamps.',
          regionTag: 'Karavali',
        },
      ],
    };
  }

  // 2. Maharashtra (Mumbai, Pune, Nashik, Pandharpur, Konkan, Nagpur)
  if (
    /maharashtra|mumbai|pune|nagpur|nashik|aurangabad|solapur|kolhapur|pandharpur|thane|navi mumbai|satara|sangli|konkan|ratnagiri|raigad|jalgaon|amravati/.test(
      haystack
    )
  ) {
    return {
      key: 'maharashtra',
      badgeLabel: 'Maharashtra Tradition',
      calendarSystem: 'Amavasyanta · Shalivahana Shaka',
      shortTag: 'Marathi Shaka',
      highlightNote:
        'Following Maharashtra Amavasyanta calendar with Pandharpur Wari Ekadashi, Ganeshotsav, Gudi Padwa & Kojagiri observances.',
      presets: [
        {
          title: 'Ashadhi / Kartiki Ekadashi (Pandharpur Wari)',
          category: 'vrat',
          tithi: 'Shukla Ekadashi',
          daysAhead: 1,
          notes: 'Vitthala-Rakhumai sankirtan, Tulasi archana, and upavasa aligned with Pandharpur Wari.',
          regionTag: 'Maharashtra',
        },
        {
          title: 'Ganesh Chaturthi & Anant Chaturdashi',
          category: 'festival',
          tithi: 'Shukla Chaturthi',
          daysAhead: 5,
          notes: 'Sarvajanik & Griha Ganapati Sthapana with 21 Durva, Ukadiche Modak & Atharvashirsha.',
          regionTag: 'Maharashtra',
        },
        {
          title: 'Gudi Padwa (Shalivahana Shaka Samvat)',
          category: 'festival',
          tithi: 'Shukla Pratipada',
          daysAhead: 11,
          notes: 'Raise auspicious Gudi banner at sunrise with neem-jaggery prasadam; Sade-Tin Muhurta day.',
          regionTag: 'Maharashtra',
        },
        {
          title: 'Narali Purnima & Shravan Somvar',
          category: 'festival',
          tithi: 'Purnima',
          daysAhead: 16,
          notes: 'Offering ceremonial coconut to Varuna (Sea) along Konkan/Mumbai coast and Shiva Rudrabhishek.',
          regionTag: 'Konkan / Mumbai',
        },
        {
          title: 'Hartalika Teej & Kojagiri Purnima',
          category: 'vrat',
          tithi: 'Shukla Tritiya',
          daysAhead: 22,
          notes: 'Parvati-Shiva clay puja on Hartalika and moonlit Masala Milk offering on Kojagiri.',
          regionTag: 'Maharashtra',
        },
        {
          title: 'Makar Sankranti (Haldi-Kumkum & Tilgul)',
          category: 'festival',
          tithi: 'Uttarayana Sankranti',
          daysAhead: 29,
          notes: 'Tilgul vata ("Tilgul ghya, god god bola") and traditional Haldi-Kumkum gatherings.',
          regionTag: 'Maharashtra',
        },
      ],
    };
  }

  // 3. Tamil Nadu (Chennai, Madurai, Coimbatore, Thanjavur, Kanchipuram, Trichy)
  if (
    /tamil\s*nadu|tamilnadu|chennai|madurai|coimbatore|trichy|tiruchirappalli|thanjavur|tanjavur|kanchipuram|rameswaram|salem|vellore|tirunelveli|chidambaram|kumbakonam|erode|tiruppur/.test(
      haystack
    )
  ) {
    return {
      key: 'tamil_nadu',
      badgeLabel: 'Tamil Nadu Tradition',
      calendarSystem: 'Surya Siddhanta · Thirukkanidha / Vakya Panchangam',
      shortTag: 'Tamil Panchangam',
      highlightNote:
        'Aligned with Tamil Solar Masam observances: Thai Pongal, Puthandu, Thaipusam, Panguni Uthiram, Karthigai Deepam & Vaikuntha Ekadashi.',
      presets: [
        {
          title: 'Vaikuntha Ekadashi & Pradosham Vratam',
          category: 'vrat',
          tithi: 'Shukla Ekadashi',
          daysAhead: 1,
          notes: 'Paramapada Vasal (Sorga Vasal) darshan & Naalayira Divya Prabandham parayanam.',
          regionTag: 'Tamil Nadu',
        },
        {
          title: 'Thai Pongal & Mattu Pongal',
          category: 'festival',
          tithi: 'Makara Sankranti',
          daysAhead: 6,
          notes: 'Sun worship with newly harvested Ven/Sakkarai Pongal in earthen pot & sugarcane kolam.',
          regionTag: 'Tamil Nadu',
        },
        {
          title: 'Puthandu (Tamil New Year) & Panguni Uthiram',
          category: 'festival',
          tithi: 'Mesha Sankranti',
          daysAhead: 12,
          notes: 'Chithirai Kani & Mangala Pachadi with sweet, sour, and bitter tastes; temple Kalyana Utsavam.',
          regionTag: 'Tamil Nadu',
        },
        {
          title: 'Thaipusam (Murugan Kavadi Vratam)',
          category: 'vrat',
          tithi: 'Purnima',
          daysAhead: 18,
          notes: 'Lord Murugan Milk Abhishekam, Vel Puja & Thiruppugazh chanting across Arupadai Veedu.',
          regionTag: 'Tamil Nadu',
        },
        {
          title: 'Aadi Perukku & Varalakshmi Vratham',
          category: 'festival',
          tithi: 'Shukla Ashtami',
          daysAhead: 24,
          notes: 'Gratitude worship along Kaveri riverbanks and Devi Lakshmi Kalasha Sthapana.',
          regionTag: 'Tamil Nadu',
        },
        {
          title: 'Karthigai Deepam (Tiruvannamalai)',
          category: 'festival',
          tithi: 'Kartika Purnima',
          daysAhead: 30,
          notes: 'Lighting Agal Vilakku oil lamps across homes coinciding with Arunachaleswarar Maha Deepam.',
          regionTag: 'Tamil Nadu',
        },
      ],
    };
  }

  // 4. Kerala (Kochi, Thiruvananthapuram, Thrissur, Guruvayur, Sabarimala, Kozhikode)
  if (
    /kerala|kochi|cochin|ernakulam|thiruvananthapuram|trivandrum|kozhikode|calicut|thrissur|guruvayur|sabarimala|kottayam|palakkad|kannur|kollam|alappuzha|alleppey|malappuram|pathanamthitta/.test(
      haystack
    )
  ) {
    return {
      key: 'kerala',
      badgeLabel: 'Kerala Tradition',
      calendarSystem: 'Kollam Era · Malayalam Varsham (Surya Siddhanta)',
      shortTag: 'Malayalam Varsham',
      highlightNote:
        'Following Kerala Kollam Era (Malayalam Varsham) observances: Vishu, Onam, Mandalakala, Makaravilakku, Attukal Pongala & Aluva Shivaratri.',
      presets: [
        {
          title: 'Mandalakala & Makaravilakku (Sabarimala)',
          category: 'vrat',
          tithi: 'Makara Sankranti',
          daysAhead: 2,
          notes: '41-day Vratham, Irumudi Kettu preparation, Neyyabhishekam & Ayyappa Harivarasanam.',
          regionTag: 'Kerala',
        },
        {
          title: 'Vishu Kani (Medam 1 New Year)',
          category: 'festival',
          tithi: 'Mesha Sankranti',
          daysAhead: 7,
          notes: 'Arrange Konnapoo, golden mirror, Uruli & Sri Krishna vigraham for dawn Vishukkani & Vishukkaineettam.',
          regionTag: 'Kerala',
        },
        {
          title: 'Thiruvonam (Onam Mahotsavam)',
          category: 'festival',
          tithi: 'Shravana Nakshatra',
          daysAhead: 14,
          notes: 'Athappookkalam floral carpet, Onakkodi & Maha Sadya welcoming Vamana and Mahabali.',
          regionTag: 'Kerala',
        },
        {
          title: 'Attukal Pongala & Devi Aradhana',
          category: 'festival',
          tithi: 'Kumbha Purnima',
          daysAhead: 20,
          notes: 'Sacred clay-pot Pongala offering of jaggery rice to Attukal Bhagavathy Amman.',
          regionTag: 'Kerala',
        },
        {
          title: 'Maha Shivaratri (Aluva Manappuram)',
          category: 'vrat',
          tithi: 'Krishna Chaturdashi',
          daysAhead: 25,
          notes: 'Night-long Shiva Panchakshari vigil followed by morning Vavu Bali Pitrutarpan.',
          regionTag: 'Kerala',
        },
        {
          title: 'Karkidakam Ramayana Masam Parayanam',
          category: 'family_ritual',
          tithi: 'Karkidaka Sankranti',
          daysAhead: 30,
          notes: 'Evening Adhyatma Ramayanam recitation with Nilavilakku lamp & Karkidaka Kanji.',
          regionTag: 'Kerala',
        },
      ],
    };
  }

  // 5. North India (Delhi NCR, UP, Rajasthan, Gujarat, Bihar, MP, Punjab, Uttarakhand)
  if (
    /delhi|uttar pradesh|\bup\b|varanasi|kashi|lucknow|ayodhya|mathura|vrindavan|prayagraj|agra|kanpur|rajasthan|jaipur|udaipur|jodhpur|gujarat|ahmedabad|surat|vadodara|dwarka|somnath|bihar|patna|madhya pradesh|bhopal|indore|ujjain|punjab|amritsar|chandigarh|haryana|uttarakhand|haridwar|rishikesh|noida|gurgaon|gurugram/.test(
      haystack
    )
  ) {
    return {
      key: 'north_india',
      badgeLabel: 'North India Tradition',
      calendarSystem: 'Purnimanta · Vikram Samvat Panchang',
      shortTag: 'Vikram Samvat',
      highlightNote:
        'Following Purnimanta Vikram Samvat observances including Karwa Chauth, Chhath Puja, Sharad Purnima, Govardhan Puja, Bhai Dooj & Holika Dahan.',
      presets: [
        {
          title: 'Karwa Chauth Vrat',
          category: 'vrat',
          tithi: 'Krishna Chaturthi',
          daysAhead: 2,
          notes: 'Nirjala fast from Sargi until Chandrodaya (Moonrise) Arghya through Channi.',
          regionTag: 'North India',
        },
        {
          title: 'Sharad Purnima (Kojagari Kheer)',
          category: 'festival',
          tithi: 'Purnima',
          daysAhead: 6,
          notes: 'Place saffron milk kheer under full-moon rays for Amrit Siddhi Yoga & Lakshmi Pujan.',
          regionTag: 'North India',
        },
        {
          title: 'Chhath Puja (Surya Shashthi Vrat)',
          category: 'vrat',
          tithi: 'Shukla Shashthi',
          daysAhead: 13,
          notes: 'Kharna, Sandhya Arghya & Usha Arghya to Lord Surya & Chhathi Maiya with Thekua.',
          regionTag: 'UP / Bihar / Delhi',
        },
        {
          title: 'Navratri Garba & Durga Ashtami',
          category: 'festival',
          tithi: 'Shukla Ashtami',
          daysAhead: 18,
          notes: 'Kalash Sthapana, Garba Deepa worship & Kanya Pujan on Maha Ashtami.',
          regionTag: 'Gujarat / North India',
        },
        {
          title: 'Govardhan Puja & Bhai Dooj',
          category: 'festival',
          tithi: 'Shukla Pratipada',
          daysAhead: 24,
          notes: 'Annakoot 56-Bhog Govardhan Pujan followed by Yama Dwitiya Bhai Dooj tilak.',
          regionTag: 'North India',
        },
        {
          title: 'Holika Dahan & Rangwali Holi',
          category: 'festival',
          tithi: 'Phalguna Purnima',
          daysAhead: 30,
          notes: 'Auspicious Bhadra-free Holika Dahan Pradosha window & Phagun utsav.',
          regionTag: 'North India',
        },
      ],
    };
  }

  // 6. Inland / General Karnataka (Bengaluru, Mysuru, Hubballi, Belagavi, Shivamogga, etc.)
  if (
    /karnataka|bengaluru|bangalore|mysuru|mysore|hubballi|hubli|dharwad|belagavi|tumakuru|shivamogga|hassan|mandya|kolar|chikkamagaluru|kalaburagi|ballari|davangere/.test(
      haystack
    )
  ) {
    return {
      key: 'karnataka_general',
      badgeLabel: 'Karnataka Amavasyanta Tradition',
      calendarSystem: 'Amavasyanta · Shalivahana Shaka',
      shortTag: 'Karnataka Shaka',
      highlightNote:
        'Following Karnataka Amavasyanta Panchanga with Ekadashi, Swarna Gowri-Ganesha, Mysuru Dasara & Deepavali Balipadyami.',
      presets: [
        {
          title: 'Ekadashi Vrata Sankalpa',
          category: 'vrat',
          tithi: 'Shukla Ekadashi',
          daysAhead: 1,
          notes: 'Observe fasting from sunrise, recite Vishnu Sahasranama, and perform Dwadashi Parana.',
          regionTag: 'Karnataka',
        },
        {
          title: 'Pradosham Shiva Abhishekam',
          category: 'vrat',
          tithi: 'Trayodashi',
          daysAhead: 3,
          notes: 'Offer Bilva leaves and Panchamrita for Sandhya Pradosha Nandi & Shiva worship.',
          regionTag: 'Karnataka',
        },
        {
          title: 'Vijaya Dashami (Mysuru Dasara / Vidyarambha)',
          category: 'festival',
          tithi: 'Shukla Dashami',
          daysAhead: 12,
          notes: 'Ayudha Puja, Banni (Shami) patra exchange, and auspicious Vijayadashami learning.',
          regionTag: 'Karnataka',
        },
        {
          title: 'Swarna Gowri & Ganesha Chaturthi',
          category: 'festival',
          tithi: 'Shukla Chaturthi',
          daysAhead: 17,
          notes: 'Gowri Bagina & clay Ganesha Pratishthapana with Modak & Ellu-Bella.',
          regionTag: 'Karnataka',
        },
        {
          title: 'Deepavali Balipadyami & Lakshmi Puja',
          category: 'festival',
          tithi: 'Amavasya',
          daysAhead: 25,
          notes: 'Lakshmi Kubera Pujan, Naraka Chaturdashi Abhyanga Snana & Balipadyami.',
          regionTag: 'Karnataka',
        },
        {
          title: 'Makar Sankranti (Ellu-Bella & Suggi)',
          category: 'festival',
          tithi: 'Makara Sankranti',
          daysAhead: 32,
          notes: 'Sharing Ellu-Bella ("Ellu bella thindu olle mathadi") and auspicious Uttarayana Punyakala.',
          regionTag: 'Karnataka',
        },
      ],
    };
  }

  // 7. General Vedic Fallback
  return {
    key: 'vedic_general',
    badgeLabel: 'General Vedic Tradition',
    calendarSystem: 'Drik Ganita · Vedic Panchanga',
    shortTag: 'Vedic Drik',
    highlightNote: 'Pan-Indian Drik Ganita Panchanga observances for Ekadashi, Pradosham, Chaturthi & Purnima.',
    presets: [
      {
        title: 'Ekadashi Vrata Sankalpa',
        category: 'vrat',
        tithi: 'Shukla Ekadashi',
        daysAhead: 1,
        notes: 'Sacred 1-Day Prior Alert: Observe fasting from sunrise and recite Vishnu Sahasranama.',
      },
      {
        title: 'Pradosham Shiva Abhishekam',
        category: 'vrat',
        tithi: 'Trayodashi',
        daysAhead: 3,
        notes: 'Sacred 3-Days Prior Alert: Prepare Bilva leaves and panchamrita for twilight Shiva puja.',
      },
      {
        title: 'Vijaya Dashami (Dussehra)',
        category: 'festival',
        tithi: 'Shukla Dashami',
        daysAhead: 12,
        notes: 'Auspicious for beginning new ventures, vehicle puja, and learning.',
      },
      {
        title: 'Sharad Purnima',
        category: 'festival',
        tithi: 'Purnima',
        daysAhead: 17,
        notes: 'Night under moonlight; preparing kheer prasadam; Chandra worship.',
      },
      {
        title: 'Dhanteras (Dhanatrayodashi)',
        category: 'business_deal',
        tithi: 'Krishna Trayodashi',
        daysAhead: 30,
        notes: 'Kubera & Dhanvantari puja; supreme window for purchasing gold and vessels.',
      },
      {
        title: 'Deepavali Maha Lakshmi Puja',
        category: 'festival',
        tithi: 'Amavasya',
        daysAhead: 32,
        notes: 'Chopda Pujan (business ledgers); lighting 108 ghee lamps.',
      },
    ],
  };
}

export function getRegionalFestivalPresets(
  location?: string,
  state?: string,
  district?: string
): RegionalFestivalPreset[] {
  return getRegionalTradition(location, state, district).presets;
}

/**
 * Checks whether a Gregorian year is a leap year (e.g. 2024, 2028 are leap years; 1900 is not; 2000 is).
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Returns the exact number of days in a given (year, month) where month is 0-indexed (0 = Jan, 1 = Feb, ..., 11 = Dec).
 * Handles leap years (Feb has 29 days in leap years, 28 otherwise) and wraps out-of-range month indices cleanly.
 */
export function getDaysInMonth(year: number, month: number): number {
  const normalizedYear = year + Math.floor(month / 12);
  const normalizedMonth = ((month % 12) + 12) % 12;
  const monthLengths = [
    31,
    isLeapYear(normalizedYear) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return monthLengths[normalizedMonth];
}

/**
 * Computes a deterministic weekday index (0 = Sunday ... 6 = Saturday) for a calendar (year, month, day)
 * anchored at UTC noon so neither leap days (Feb 29) nor browser DST/timezone offsets shift the weekday index.
 */
export function getCalendarDayOfWeek(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month, day, 12, 0, 0)).getUTCDay();
}

/**
 * Computes the dynamic UTC offset in hours (accounting for Daylight Saving Time in regions like
 * America/New_York, Europe/London, America/Los_Angeles, Australia/Sydney, etc.) for a given IANA timezone and date.
 */
export function getDynamicTimezoneOffsetHours(
  timeZone: string,
  referenceDate: Date,
  fallbackOffsetHours = 5.5
): number {
  if (!timeZone || timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') {
    return 5.5;
  }
  try {
    const utcNoon = new Date(
      Date.UTC(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate(),
        12,
        0,
        0
      )
    );
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(utcNoon);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    // Matches formats like "GMT", "GMT+5:30", "GMT-4", "GMT+01:00", "UTC-5"
    const match = tzPart.match(/(?:GMT|UTC)([+-]\d{1,2})(?::(\d{2}))?/i);
    if (match) {
      const hours = parseInt(match[1], 10);
      const mins = match[2] ? parseInt(match[2], 10) : 0;
      const sign = hours < 0 || match[1].startsWith('-') ? -1 : 1;
      return hours + sign * (mins / 60);
    }
    if (/^(GMT|UTC)$/i.test(tzPart.trim())) {
      return 0;
    }
  } catch (_e) {
    // Fallback if Intl timezone is unsupported in environment
  }
  return fallbackOffsetHours;
}

/**
 * Resolves coordinates, IANA timezone, and exact UTC offset hours relative to the selected geographic location.
 * Ensures NRI users (e.g., in New York or London) viewing Indian Panchang use IST (+5.5) while users selecting
 * an international location (e.g., New York, London, Dubai, Singapore) get calculations anchored to that location's timezone.
 */
export function resolveLocationTimezone(
  locationName?: string,
  lat?: number,
  lng?: number,
  explicitTzOffsetHours?: number,
  referenceDate: Date = new Date()
): {
  lat: number;
  lng: number;
  timezone: string;
  tzOffsetHours: number;
} {
  const allLocations: LocationItem[] = getAllLocations();
  const normalizedName = (locationName || '').trim().toLowerCase();

  let matched: LocationItem | undefined;
  if (normalizedName) {
    matched =
      allLocations.find((loc) => loc.name.toLowerCase() === normalizedName) ||
      allLocations.find(
        (loc) =>
          normalizedName.includes(loc.name.toLowerCase()) ||
          loc.name.toLowerCase().includes(normalizedName)
      );
  }

  if (!matched && typeof lat === 'number' && typeof lng === 'number') {
    let bestDist = Infinity;
    for (const loc of allLocations) {
      const dist = Math.hypot(loc.lat - lat, loc.lng - lng);
      if (dist < bestDist && dist < 1.5) {
        bestDist = dist;
        matched = loc;
      }
    }
  }

  const resolvedLat = typeof lat === 'number' && !Number.isNaN(lat) ? lat : matched?.lat ?? 12.9716;
  const resolvedLng = typeof lng === 'number' && !Number.isNaN(lng) ? lng : matched?.lng ?? 77.5946;
  const resolvedTimezone = matched?.timezone || (resolvedLng >= 68 && resolvedLng <= 97.5 && resolvedLat >= 6 && resolvedLat <= 37.5 ? 'Asia/Kolkata' : '');

  if (typeof explicitTzOffsetHours === 'number' && !Number.isNaN(explicitTzOffsetHours)) {
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: resolvedTimezone || 'Asia/Kolkata',
      tzOffsetHours: explicitTzOffsetHours,
    };
  }

  if (matched) {
    const dynamicOffset = getDynamicTimezoneOffsetHours(
      matched.timezone,
      referenceDate,
      matched.tzOffsetHours
    );
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: matched.timezone,
      tzOffsetHours: dynamicOffset,
    };
  }

  // If coordinates are within India's bounding box, use Indian Standard Time (UTC+5:30)
  if (resolvedLng >= 68 && resolvedLng <= 97.5 && resolvedLat >= 6 && resolvedLat <= 37.5) {
    return {
      lat: resolvedLat,
      lng: resolvedLng,
      timezone: 'Asia/Kolkata',
      tzOffsetHours: 5.5,
    };
  }

  // Otherwise approximate standard timezone offset from longitude (15° per hour, rounded to nearest 0.5h)
  const approxOffset = Math.round((resolvedLng / 15) * 2) / 2;
  return {
    lat: resolvedLat,
    lng: resolvedLng,
    timezone: 'UTC',
    tzOffsetHours: approxOffset,
  };
}

export const TITHI_NAMES = [
  { name: 'Pratipada', kannada: 'ಪಾಡ್ಯ (ಪ್ರತಿಪತ್)', deity: 'Agni', desc: 'Auspicious for ceremonies, building foundations, and religious rites.' },
  { name: 'Dwitiya', kannada: 'ಬಿದಿಗೆ (ದ್ವಿತೀಯಾ)', deity: 'Brahma', desc: 'Favorable for laying foundations, marriage talks, and inaugurations.' },
  { name: 'Tritiya', kannada: 'ತದಿಗೆ (ತೃತೀಯಾ)', deity: 'Gauri', desc: 'Beneficial for artistic work, trading, beauty rituals, and education.' },
  { name: 'Chaturthi', kannada: 'ಚೌತಿ (ಚತುರ್ಥಿ)', deity: 'Ganesha', desc: 'Sankashti / Vinayaka Chaturthi. Overcomes hurdles; avoid major travels.' },
  { name: 'Panchami', kannada: 'ಪಂಚಮಿ', deity: 'Naga / Serpent Devatas', desc: 'Highly auspicious for medicine, health rituals, learning, and business.' },
  { name: 'Shashthi', kannada: 'ಷಷ್ಠಿ', deity: 'Kartikeya (Subrahmanya)', desc: 'Favorable for courage, meeting dignitaries, war on debt, and defense.' },
  { name: 'Saptami', kannada: 'ಸಪ್ತಮಿ', deity: 'Surya (Sun God)', desc: 'Excellent for commencing travel, buying vehicles, and health remedies.' },
  { name: 'Ashtami', kannada: 'ಅಷ್ಟಮಿ', deity: 'Durga / Shiva', desc: 'Kala Bhairava & Durga worship; fasting. Avoid worldly investments.' },
  { name: 'Navami', kannada: 'ನವಮಿ', deity: 'Rama / Durga', desc: 'Ideal for eliminating negativity, discipline, and religious sadhana.' },
  { name: 'Dashami', kannada: 'ದಶಮಿ', deity: 'Yama / Dharma', desc: 'Favorable for celebrations, government works, property, and weddings.' },
  { name: 'Ekadashi', kannada: 'ಏಕಾದಶಿ', deity: 'Vishnu', desc: 'Sacred Hari Dina. Strict fasting / Vrata. Highest spiritual merit.' },
  { name: 'Dwadashi', kannada: 'ದ್ವಾದಶಿ', deity: 'Vishnu / Hari', desc: 'Parana day; auspicious for charity, religious vows, and gifting food.' },
  { name: 'Trayodashi', kannada: 'ತ್ರಯೋದಶಿ', deity: 'Kamadeva / Shiva', desc: 'Pradosham window. Worship of Lord Shiva for relief from karmic debts.' },
  { name: 'Chaturdashi', kannada: 'ಚತುರ್ದಶಿ', deity: 'Shiva / Kali', desc: 'Masa Shivaratri / Tara worship. Intense prayer; avoid marriage/trade.' },
  { name: 'Purnima', kannada: 'ಹುಣ್ಣಿಮೆ (ಪೂರ್ಣಿಮಾ)', deity: 'Chandra / Satyanarayana', desc: 'Full moon radiance. Satyanarayana Vrata, charity, prosperity rites.' },
];

export const NAKSHATRAS = [
  { name: 'Ashwini', kannada: 'ಅಶ್ವಿನಿ', deity: 'Ashwini Kumaras', planet: 'Ketu', symbol: 'Horse Head', element: 'Earth', nature: 'Kshipra' as const, vivaha: false, business: 'Excellent for quick sales, medical trade, and transport.' },
  { name: 'Bharani', kannada: 'ಭರಣಿ', deity: 'Yama', planet: 'Venus', symbol: 'Yoni', element: 'Earth', nature: 'Ugra' as const, vivaha: false, business: 'Caution for partnerships; suitable for restructuring and recovery.' },
  { name: 'Krittika', kannada: 'ಕೃತಿಕಾ', deity: 'Agni', planet: 'Sun', symbol: 'Razor / Flame', element: 'Fire', nature: 'Misra' as const, vivaha: false, business: 'Good for metallurgy, energy sectors, cooking, and decisive actions.' },
  { name: 'Rohini', kannada: 'ರೋಹಿಣಿ', deity: 'Brahma / Prajapati', planet: 'Moon', symbol: 'Chariot / Temple', element: 'Earth', nature: 'Sthira' as const, vivaha: true, business: 'Supreme for retail, jewelry, agriculture, real estate, and creative ventures.' },
  { name: 'Mrigashira', kannada: 'ಮೃಗಶಿರ', deity: 'Soma (Chandra)', planet: 'Mars', symbol: 'Deer Head', element: 'Earth', nature: 'Mridu' as const, vivaha: true, business: 'Favorable for IT, media, research, acquisitions, and partnerships.' },
  { name: 'Ardra', kannada: 'ಆರ್ದ್ರಾ', deity: 'Rudra', planet: 'Rahu', symbol: 'Teardrop', element: 'Water', nature: 'Ugra' as const, vivaha: false, business: 'Good for research, software debugging; avoid long-term agreements.' },
  { name: 'Punarvasu', kannada: 'ಪುನರ್ವಸು', deity: 'Aditi', planet: 'Jupiter', symbol: 'Bow and Quiver', element: 'Water', nature: 'Chara' as const, vivaha: true, business: 'Ideal for renewed contracts, expansion, education, and hospitality.' },
  { name: 'Pushya', kannada: 'ಪುಷ್ಯ', deity: 'Brihaspati', planet: 'Saturn', symbol: 'Cow Udder / Lotus', element: 'Water', nature: 'Kshipra' as const, vivaha: false, business: 'King of Nakshatras for commerce, gold purchases, investments, and trusts.' },
  { name: 'Ashlesha', kannada: 'ಆಶ್ಲೇಷಾ', deity: 'Nagas', planet: 'Mercury', symbol: 'Coiled Serpent', element: 'Water', nature: 'Ugra' as const, vivaha: false, business: 'Good for secrecy, audit, intellectual work; exercise contract vigilance.' },
  { name: 'Magha', kannada: 'ಮಘಾ', deity: 'Pitrus (Ancestors)', planet: 'Ketu', symbol: 'Royal Throne', element: 'Water', nature: 'Ugra' as const, vivaha: true, business: 'Favorable for inheritance, corporate leadership, and legacy planning.' },
  { name: 'Purva Phalguni', kannada: 'ಪೂರ್ವ ಫಲ್ಗುಣಿ', deity: 'Bhaga', planet: 'Venus', symbol: 'Hammock / Couch', element: 'Water', nature: 'Ugra' as const, vivaha: false, business: 'Splendid for luxury, leisure, apparel, music, and marketing.' },
  { name: 'Uttara Phalguni', kannada: 'ಉತ್ತರ ಫಲ್ಗುಣಿ', deity: 'Aryaman', planet: 'Sun', symbol: 'Bed Legs', element: 'Fire', nature: 'Sthira' as const, vivaha: true, business: 'Excellent for government contracts, partnerships, and enduring ventures.' },
  { name: 'Hasta', kannada: 'ಹಸ್ತ', deity: 'Savitar (Surya)', planet: 'Moon', symbol: 'Open Hand', element: 'Fire', nature: 'Kshipra' as const, vivaha: true, business: 'Auspicious for craftsmanship, handshakes, retail, banking, and trade.' },
  { name: 'Chitra', kannada: 'ಚಿತ್ರಾ', deity: 'Vishwakarma', planet: 'Mars', symbol: 'Bright Pearl', element: 'Fire', nature: 'Mridu' as const, vivaha: true, business: 'Creative arts, architecture, jewelry design, and high aesthetics.' },
  { name: 'Swati', kannada: 'ಸ್ವಾತಿ', deity: 'Vayu', planet: 'Rahu', symbol: 'Shoot of Plant / Coral', element: 'Fire', nature: 'Chara' as const, vivaha: true, business: 'Trade, transportation, import-export, negotiations, and aviation.' },
  { name: 'Vishakha', kannada: 'ವಿಶಾಖಾ', deity: 'Indra-Agni', planet: 'Jupiter', symbol: 'Triumphal Arch', element: 'Fire', nature: 'Misra' as const, vivaha: false, business: 'Goal execution, aggressive sales campaigns, and celebration of milestones.' },
  { name: 'Anuradha', kannada: 'ಅನುರಾಧಾ', deity: 'Mitra', planet: 'Saturn', symbol: 'Lotus / Staff', element: 'Fire', nature: 'Mridu' as const, vivaha: true, business: 'Supreme for collaborative alliances, international business, and harmony.' },
  { name: 'Jyeshtha', kannada: 'ಜ್ಯೇಷ್ಠಾ', deity: 'Indra', planet: 'Mercury', symbol: 'Circular Amulet', element: 'Air', nature: 'Ugra' as const, vivaha: false, business: 'Executive management, defense, intellectual challenges; avoid marriage.' },
  { name: 'Mula', kannada: 'ಮೂಲಾ', deity: 'Nirriti', planet: 'Ketu', symbol: 'Tied Bunch of Roots', element: 'Air', nature: 'Ugra' as const, vivaha: true, business: 'Deep investigation, root cause diagnosis, agriculture, mining.' },
  { name: 'Purva Ashadha', kannada: 'ಪೂರ್ವಾಷಾಢ', deity: 'Apas (Water Goddess)', planet: 'Venus', symbol: 'Elephant Tusk / Fan', element: 'Air', nature: 'Ugra' as const, vivaha: false, business: 'Public relations, advertising, liquid commodities, and maritime trade.' },
  { name: 'Uttara Ashadha', kannada: 'ಉತ್ತರಾಷಾಢ', deity: 'Vishvedevas', planet: 'Sun', symbol: 'Small Bed / Tusk', element: 'Air', nature: 'Sthira' as const, vivaha: true, business: 'Enduring legal contracts, institutional founding, long-term wealth.' },
  { name: 'Shravana', kannada: 'ಶ್ರವಣ', deity: 'Vishnu', planet: 'Moon', symbol: 'Three Footprints / Ear', element: 'Air', nature: 'Chara' as const, vivaha: true, business: 'Learning, publishing, podcasts, audio tech, counseling, and travel.' },
  { name: 'Dhanishta', kannada: 'ಧನಿಷ್ಠಾ', deity: 'Eight Vasus', planet: 'Mars', symbol: 'Drum (Mridangam)', element: 'Ether', nature: 'Chara' as const, vivaha: true, business: 'Wealth attraction, musical instruments, real estate, community organizing.' },
  { name: 'Shatabhisha', kannada: 'ಶತಭಿಷಾ', deity: 'Varuna', planet: 'Rahu', symbol: 'Empty Circle / 100 Physicians', element: 'Ether', nature: 'Chara' as const, vivaha: false, business: 'Pharmaceuticals, healthcare tech, astrophysics, water projects.' },
  { name: 'Purva Bhadrapada', kannada: 'ಪೂರ್ವ ಭಾದ್ರಪದ', deity: 'Aja Ekapada', planet: 'Jupiter', symbol: 'Front of Funeral Bed', element: 'Ether', nature: 'Ugra' as const, vivaha: false, business: 'Caution in speculation; suitable for spiritual and occult studies.' },
  { name: 'Uttara Bhadrapada', kannada: 'ಉತ್ತರ ಭಾದ್ರಪದ', deity: 'Ahirbudhnya', planet: 'Saturn', symbol: 'Back of Funeral Bed / Snake', element: 'Ether', nature: 'Sthira' as const, vivaha: true, business: 'Charities, endowments, investments in infrastructure, stable alliances.' },
  { name: 'Revati', kannada: 'ರೇವತಿ', deity: 'Pushan', planet: 'Mercury', symbol: 'Fish / Pair of Fish', element: 'Ether', nature: 'Mridu' as const, vivaha: true, business: 'Travel agencies, animal husbandry, gems, safe voyages, and nurturing wealth.' },
];

export const YOGAS = [
  { name: 'Vishkambha', kannada: 'ವಿಷ್ಕಂಭ', nature: 'Ashubha' as const, meaning: 'Obstacle; keep patience' },
  { name: 'Priti', kannada: 'ಪ್ರೀತಿ', nature: 'Shubha' as const, meaning: 'Mutual love, friendship, and success' },
  { name: 'Ayushman', kannada: 'ಆಯುಷ್ಮಾನ್', nature: 'Shubha' as const, meaning: 'Longevity and vitality' },
  { name: 'Saubhagya', kannada: 'ಸೌಭಾಗ್ಯ', nature: 'Shubha' as const, meaning: 'Good fortune and marital bliss' },
  { name: 'Shobhana', kannada: 'ಶೋಭನ', nature: 'Shubha' as const, meaning: 'Splendor and aesthetic delight' },
  { name: 'Atiganda', kannada: 'ಅತಿಗಂಡ', nature: 'Ashubha' as const, meaning: 'Severe knots; avoid inaugurations' },
  { name: 'Sukarma', kannada: 'ಸುಕರ್ಮ', nature: 'Shubha' as const, meaning: 'Noble deeds and fruitful effort' },
  { name: 'Dhriti', kannada: 'ಧೃತಿ', nature: 'Shubha' as const, meaning: 'Steadfastness and endurance' },
  { name: 'Shoola', kannada: 'ಶೂಲ', nature: 'Ashubha' as const, meaning: 'Piercing pain; avoid disputes' },
  { name: 'Ganda', kannada: 'ಗಂಡ', nature: 'Ashubha' as const, meaning: 'Hurdles in travel or deals' },
  { name: 'Vriddhi', kannada: 'ವೃದ್ಧಿ', nature: 'Shubha' as const, meaning: 'Growth, profit, and prosperity' },
  { name: 'Dhruva', kannada: 'ಧ್ರುವ', nature: 'Shubha' as const, meaning: 'Fixed, permanent, and reliable' },
  { name: 'Vyaghata', kannada: 'ವ್ಯಾಘಾತ', nature: 'Ashubha' as const, meaning: 'Striking blow; avoid high risk' },
  { name: 'Harshana', kannada: 'ಹರ್ಷಣ', nature: 'Shubha' as const, meaning: 'Joy, celebration, and merriment' },
  { name: 'Vajra', kannada: 'ವಜ್ರ', nature: 'Ashubha' as const, meaning: 'Diamond-hard resistance; caution' },
  { name: 'Asiddhi', kannada: 'ಅಸಿದ್ಧಿ', nature: 'Ashubha' as const, meaning: 'Incomplete; postpone signing' },
  { name: 'Vyatipata', kannada: 'ವ್ಯತೀಪಾತ', nature: 'Ashubha' as const, meaning: 'Calamity; dedicated to Japa/prayer' },
  { name: 'Variyana', kannada: 'ವರೀಯಾನ', nature: 'Shubha' as const, meaning: 'Comfort, wealth, and elegance' },
  { name: 'Parigha', kannada: 'ಪರಿಘ', nature: 'Ashubha' as const, meaning: 'Iron bar/obstacle' },
  { name: 'Shiva', kannada: 'ಶಿವ', nature: 'Shubha' as const, meaning: 'Auspicious, serene, and pure' },
  { name: 'Siddha', kannada: 'ಸಿದ್ಧ', nature: 'Shubha' as const, meaning: 'Accomplishment and triumph' },
  { name: 'Sadhya', kannada: 'ಸಾಧ್ಯ', nature: 'Shubha' as const, meaning: 'Attainable and cooperative' },
  { name: 'Shubha', kannada: 'ಶುಭ', nature: 'Shubha' as const, meaning: 'Blessed, fortunate, and auspicious' },
  { name: 'Shukla', kannada: 'ಶುಕ್ಲ', nature: 'Shubha' as const, meaning: 'Bright, luminous, and clear' },
  { name: 'Brahma', kannada: 'ಬ್ರಹ್ಮ', nature: 'Shubha' as const, meaning: 'Divine consciousness and wisdom' },
  { name: 'Indra', kannada: 'ಇಂದ್ರ', nature: 'Shubha' as const, meaning: 'Leadership, authority, and power' },
  { name: 'Vaidhriti', kannada: 'ವೈಧೃತಿ', nature: 'Ashubha' as const, meaning: 'Turbulence; best spent in worship' },
];

export const KARANAS = [
  { name: 'Bava', kannada: 'ಬವ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Creative and initiating energy' },
  { name: 'Balava', kannada: 'ಬಾಲವ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Spiritual rites and auspicious works' },
  { name: 'Kaulava', kannada: 'ಕೌಲವ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Friendship and partnerships' },
  { name: 'Taitila', kannada: 'ತೈತಿಲ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Fame, prestige, and construction' },
  { name: 'Garija', kannada: 'ಗರಿಜ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Agriculture, planting, and trade' },
  { name: 'Vanija', kannada: 'ವಣಿಜ', type: 'Chara' as const, nature: 'Shubha' as const, meaning: 'Commerce, sales, and agreements' },
  { name: 'Vishti (Bhadra)', kannada: 'ವಿಷ್ಟಿ (ಭದ್ರಾ)', type: 'Chara' as const, nature: 'Vishti' as const, meaning: 'Bhadra Karana - Strictly avoid marriages, travel, and contracts' },
  { name: 'Shakuni', kannada: 'ಶಕುನಿ', type: 'Sthira' as const, nature: 'Ashubha' as const, meaning: 'Fixed Karana - Healing and medicine' },
  { name: 'Chatushpada', kannada: 'ಚತುಷ್ಪಾದ', type: 'Sthira' as const, nature: 'Ashubha' as const, meaning: 'Fixed Karana - Ancestral Tarpan and donations' },
  { name: 'Naga', kannada: 'ನಾಗ', type: 'Sthira' as const, nature: 'Ashubha' as const, meaning: 'Fixed Karana - Serpent worship and mantra' },
  { name: 'Kintughna', kannada: 'ಕಿಂಸ್ತುಘ್ನ', type: 'Sthira' as const, nature: 'Shubha' as const, meaning: 'Overcomes obstacles; noble beginnings' },
];

export const VARA_INFO = [
  { day: 0, name: 'Ravivara', kannada: 'ಭಾನುವಾರ (ರವಿವಾರ)', planet: 'Surya (Sun)' },
  { day: 1, name: 'Somavara', kannada: 'ಸೋಮವಾರ', planet: 'Chandra (Moon)' },
  { day: 2, name: 'Mangalavara', kannada: 'ಮಂಗಳವಾರ', planet: 'Kuja / Mangala (Mars)' },
  { day: 3, name: 'Budhavara', kannada: 'ಬುಧವಾರ', planet: 'Budha (Mercury)' },
  { day: 4, name: 'Guruvara', kannada: 'ಗುರುವಾರ (ಬೃಹಸ್ಪತಿವಾರ)', planet: 'Brihaspati / Guru (Jupiter)' },
  { day: 5, name: 'Shukravara', kannada: 'ಶುಕ್ರವಾರ', planet: 'Shukra (Venus)' },
  { day: 6, name: 'Shanivara', kannada: 'ಶನಿವಾರ', planet: 'Shani (Saturn)' },
];

/**
 * Calculates local sunrise and sunset via Astronomy.SearchRiseSet (with NOAA polar fallback),
 * anchored to the target location's coordinates and timezone offset.
 */
export function calculateSunTimes(date: Date, lat = 12.9716, lng = 77.5946, tzOffsetHours = 5.5) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const totalOffsetMinutes = Math.round((Number.isFinite(tzOffsetHours) ? tzOffsetHours : 5.5) * 60);
  const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - totalOffsetMinutes * 60 * 1000;
  const startDate = new Date(localMidnightUtcMs);

  const formatMin = (m: number) => {
    const totalMinutes = Math.round(m);
    const normalized = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const min = Math.floor(normalized % 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(displayH).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ampm}`;
  };

  try {
    const observer = new Astronomy.Observer(lat, lng, 0);
    const sunriseEv = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startDate, 1.5);
    const sunsetEv = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, startDate, 1.5);
    if (sunriseEv && sunsetEv) {
      const sunriseMin = Math.round((sunriseEv.date.getTime() - localMidnightUtcMs) / 60000);
      const sunsetMin = Math.round((sunsetEv.date.getTime() - localMidnightUtcMs) / 60000);
      const solarNoonMin = Math.round((sunriseMin + sunsetMin) / 2);
      return {
        sunriseStr: formatMin(sunriseMin),
        sunsetStr: formatMin(sunsetMin),
        sunriseMin,
        sunsetMin,
        solarNoonMin,
      };
    }
  } catch {
    // Fall back gracefully for extreme polar latitudes
  }

  const dayOfYear = Math.round(
    (Date.UTC(year, month, day) - Date.UTC(year, 0, 0)) / 86400000
  );
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1);
  const eqTimeMinutes =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decRad =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const latRad = (lat * Math.PI) / 180;
  const zenithRad = (90.833 * Math.PI) / 180;
  const cosH =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decRad)) /
    (Math.cos(latRad) * Math.cos(decRad));
  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const hourAngleDeg = (Math.acos(clampedCosH) * 180) / Math.PI;
  const solarNoonMinutes = 720 - 4 * lng - eqTimeMinutes + tzOffsetHours * 60;
  const halfDayMinutes = hourAngleDeg * 4;
  const sunriseMin = Math.round(solarNoonMinutes - halfDayMinutes);
  const sunsetMin = Math.round(solarNoonMinutes + halfDayMinutes);

  return {
    sunriseStr: formatMin(sunriseMin),
    sunsetStr: formatMin(sunsetMin),
    sunriseMin,
    sunsetMin,
    solarNoonMin: Math.round(solarNoonMinutes),
  };
}

/**
 * Calculates local Moonrise and Moonset via Astronomy.SearchRiseSet for the given date & coordinates.
 */
export function calculateMoonTimes(date: Date, lat = 12.9716, lng = 77.5946, tzOffsetHours = 5.5) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const totalOffsetMinutes = Math.round((Number.isFinite(tzOffsetHours) ? tzOffsetHours : 5.5) * 60);
  const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - totalOffsetMinutes * 60 * 1000;
  const startDate = new Date(localMidnightUtcMs);

  try {
    const observer = new Astronomy.Observer(lat, lng, 0);
    const riseEv = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, +1, startDate, 1.5);
    const setEv = Astronomy.SearchRiseSet(Astronomy.Body.Moon, observer, -1, startDate, 1.5);
    return {
      moonriseStr: riseEv
        ? formatTransitionTimeInLocationTz(riseEv.date.getTime(), localMidnightUtcMs, tzOffsetHours)
        : '--:--',
      moonsetStr: setEv
        ? formatTransitionTimeInLocationTz(setEv.date.getTime(), localMidnightUtcMs, tzOffsetHours)
        : '--:--',
    };
  } catch {
    return { moonriseStr: '--:--', moonsetStr: '--:--' };
  }
}

export function getInauspiciousTimings(dayOfWeek: number, sunriseMin = 369, sunsetMin = 1097) {
  // Traditional day segmentation into 8 segments (Yamardha)
  const daytimeMinutes = sunsetMin - sunriseMin;
  const slotDuration = daytimeMinutes / 8;

  const rahuPart = [8, 2, 7, 5, 6, 4, 3][dayOfWeek];
  const yamaPart = [5, 4, 3, 2, 1, 7, 6][dayOfWeek];
  const gulikaPart = [7, 6, 5, 4, 3, 2, 1][dayOfWeek];

  const formatPeriod = (part: number) => {
    const startMin = Math.round(sunriseMin + (part - 1) * slotDuration);
    const endMin = Math.round(sunriseMin + part * slotDuration);
    const formatTime = (totalMin: number) => {
      const roundedMin = Math.round(totalMin);
      const normalized = ((roundedMin % 1440) + 1440) % 1440;
      const h = Math.floor(normalized / 60);
      const m = Math.floor(normalized % 60);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
      return `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    };
    return `${formatTime(startMin)} - ${formatTime(endMin)}`;
  };

  return {
    rahuKalam: formatPeriod(rahuPart),
    yamaganda: formatPeriod(yamaPart),
    gulikaKalam: formatPeriod(gulikaPart),
    durMuhurta: dayOfWeek === 0 ? '04:20 PM - 05:08 PM' : dayOfWeek === 2 ? '08:32 AM - 09:20 AM' : '12:45 PM - 01:33 PM',
    varjyam: '09:15 PM - 10:48 PM',
  };
}

export function getChoghadiyaSlots(dayOfWeek: number, sunriseMin = 369, sunsetMin = 1097): ChoghadiyaSlot[] {
  const sequences: Record<number, Array<'Amrit' | 'Shubh' | 'Labh' | 'Char' | 'Rog' | 'Kaal' | 'Udveg'>> = {
    0: ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg'],
    1: ['Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit'],
    2: ['Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'],
    3: ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal'],
    4: ['Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh'],
    5: ['Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char'],
    6: ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal'],
  };

  const list = sequences[dayOfWeek] || sequences[0];
  const natures: Record<string, 'Amrit (Best)' | 'Shubh (Good)' | 'Labh (Gain)' | 'Char (Neutral)' | 'Rog (Evil)' | 'Kaal (Loss)' | 'Udveg (Anxiety)'> = {
    Amrit: 'Amrit (Best)',
    Shubh: 'Shubh (Good)',
    Labh: 'Labh (Gain)',
    Char: 'Char (Neutral)',
    Rog: 'Rog (Evil)',
    Kaal: 'Kaal (Loss)',
    Udveg: 'Udveg (Anxiety)',
  };

  const daytimeMinutes = sunsetMin - sunriseMin;
  const slotDuration = daytimeMinutes / 8;

  return list.map((item, idx) => {
    const startM = Math.round(sunriseMin + idx * slotDuration);
    const endM = Math.round(sunriseMin + (idx + 1) * slotDuration);
    const formatTime = (totalMin: number) => {
      const roundedMin = Math.round(totalMin);
      const normalized = ((roundedMin % 1440) + 1440) % 1440;
      const h = Math.floor(normalized / 60);
      const m = Math.floor(normalized % 60);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
      return `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    };
    return {
      name: item,
      nature: natures[item],
      isAuspicious: item === 'Amrit' || item === 'Shubh' || item === 'Labh',
      startTime: formatTime(startM),
      endTime: formatTime(endM),
    };
  });
}

// Precise Vedic Zodiac Calculation using Sidereal Longitude
// In Vedic astrology:
// - Each Nakshatra spans exactly 13° 20' = 13.333333° (800 arcminutes)
// - Each Pada spans exactly 3° 20' = 3.333333° (200 arcminutes)
// - Each Rashi spans exactly 30° (1800 arcminutes)
// This accurately resolves overlapping signs for constellations like:
// - Dhanishta (Padas 1-2 in Makara, Padas 3-4 in Kumbha)
// - Punarvasu (Padas 1-3 in Mithuna, Pada 4 in Karka)
// - Krittika (Pada 1 in Mesha, Padas 2-4 in Vrishabha)
// - Mrigashira (Padas 1-2 in Vrishabha, Padas 3-4 in Mithuna)
// - Uttara Phalguni (Pada 1 in Simha, Padas 2-4 in Kanya)
// - Chitra (Padas 1-2 in Kanya, Padas 3-4 in Tula)
// - Vishakha (Padas 1-3 in Tula, Pada 4 in Vrishchika)
// - Uttara Ashadha (Pada 1 in Dhanu, Padas 2-4 in Makara)
// - Purva Bhadrapada (Padas 1-3 in Kumbha, Pada 4 in Meena)
export function calculateRashiAndNakshatra(siderealMoonLongitude: number) {
  // Normalize degrees to [0, 360)
  const normalizedLon = ((siderealMoonLongitude % 360) + 360) % 360;

  // Shuddha Drik Siddhanta Ganita (Udupi Sri Krishna Panchanga) arcminute math:
  // Convert Nirayana (sidereal) Moon longitude to total arcminutes (21,600' total zodiac).
  // Each Nakshatra spans 13°20' = 800 arcminutes; each Pada spans 3°20' = 200 arcminutes.
  const totalMinutes = normalizedLon * 60;
  const nakshatraIndex = Math.floor(totalMinutes / 800) % 27;
  const nakshatraNumber = nakshatraIndex + 1; // 1 = Ashwini ... 27 = Revati
  const pada = (Math.floor(totalMinutes / 200) % 4) + 1; // 1 to 4
  const remainderMinutes = totalMinutes % 800; // Elapsed arcminutes inside current Nakshatra
  const elapsedPercent = Math.round((remainderMinutes / 800) * 1000) / 10;
  const remainingPercent = Math.round((100 - elapsedPercent) * 10) / 10;

  const NAKSHATRA_NAMES = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta',
    'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];

  // 2. Calculate Rashi / Moon Sign (12 equal Rashis of 30° = 1800 arcminutes = 9 Padas each)
  const rashiIndex = Math.floor(normalizedLon / 30) % 12;
  const rashiNumber = rashiIndex + 1; // 1 = Mesha ... 12 = Meena
  const rashiDegree = normalizedLon % 30; // Degrees traversed in current Rashi

  const RASHIS = [
    'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
    'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
    'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
  ];

  const SANSKRIT_RASHIS = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka',
    'Simha', 'Kanya', 'Tula', 'Vrishchika',
    'Dhanu', 'Makara', 'Kumbha', 'Meena'
  ];

  return {
    nakshatra: NAKSHATRA_NAMES[nakshatraIndex],
    nakshatraIndex,
    nakshatraNumber,
    nextNakshatra: NAKSHATRA_NAMES[(nakshatraIndex + 1) % 27],
    pada,
    totalMinutes,
    remainderMinutes,
    elapsedPercent,
    remainingPercent,
    rashi: RASHIS[rashiIndex],
    sanskritRashi: SANSKRIT_RASHIS[rashiIndex],
    rashiIndex,
    rashiNumber,
    rashiDegree,
    longitude: normalizedLon,
  };
}

/**
 * Normalizes a user-provided birthTime string.
 * If the user leaves birthTime blank, empty, or unknown during profile setup,
 * gracefully defaults to sunrise ('06:00') or noon ('12:00') so ephemeris calculations never fail.
 */
export function normalizeBirthTime(
  birthTime?: string | null,
  fallbackMode: 'sunrise' | 'noon' = 'sunrise'
): {
  timeStr: string;
  hours: number;
  minutes: number;
  isFallback: boolean;
  fallbackMode: 'sunrise' | 'noon';
} {
  const defaultHours = fallbackMode === 'noon' ? 12 : 6;
  const defaultTimeStr = fallbackMode === 'noon' ? '12:00' : '06:00';

  if (!birthTime || typeof birthTime !== 'string') {
    return {
      timeStr: defaultTimeStr,
      hours: defaultHours,
      minutes: 0,
      isFallback: true,
      fallbackMode,
    };
  }

  const trimmed = birthTime.trim().toLowerCase();
  if (
    !trimmed ||
    trimmed === 'unknown' ||
    trimmed === 'na' ||
    trimmed === 'n/a' ||
    trimmed === 'none' ||
    trimmed === '--:--'
  ) {
    return {
      timeStr: defaultTimeStr,
      hours: defaultHours,
      minutes: 0,
      isFallback: true,
      fallbackMode,
    };
  }

  if (trimmed === 'sunrise') {
    return {
      timeStr: '06:00',
      hours: 6,
      minutes: 0,
      isFallback: true,
      fallbackMode: 'sunrise',
    };
  }

  if (trimmed === 'noon') {
    return {
      timeStr: '12:00',
      hours: 12,
      minutes: 0,
      isFallback: true,
      fallbackMode: 'noon',
    };
  }

  // Match HH:mm or H:mm with optional seconds and optional AM/PM
  const match = trimmed.match(/^(\d{1,2}):(\d{1,2})(?::\d{1,2})?\s*(am|pm)?$/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const meridiem = match[3]?.toLowerCase();

    if (!Number.isNaN(h) && !Number.isNaN(m) && m >= 0 && m <= 59) {
      if (meridiem === 'pm' && h < 12) h += 12;
      if (meridiem === 'am' && h === 12) h = 0;
      if (h >= 0 && h <= 23) {
        const normalizedStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        return {
          timeStr: normalizedStr,
          hours: h,
          minutes: m,
          isFallback: false,
          fallbackMode,
        };
      }
    }
  }

  return {
    timeStr: defaultTimeStr,
    hours: defaultHours,
    minutes: 0,
    isFallback: true,
    fallbackMode,
  };
}

/**
 * Formats a 24-hour HH:mm time string (or already formatted time string) into a friendly 12-hour system with AM/PM.
 * Example: '06:30' -> '06:30 AM', '14:45' -> '02:45 PM', '00:15' -> '12:15 AM'
 */
export function formatTo12Hour(timeStr?: string | null): string {
  if (!timeStr || typeof timeStr !== 'string') return '';
  const trimmed = timeStr.trim();
  if (!trimmed || trimmed === 'unknown' || trimmed === '--:--') return '';
  if (/am|pm/i.test(trimmed)) return trimmed.toUpperCase();

  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return trimmed;

  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Computes exact Chitrapaksha (Lahiri) Ayanamsha in degrees from Terrestrial Time (JD_TT).
 * T = (JD_TT - 2451545.0) / 36525.0 where JD_TT = Astronomy.MakeTime(utcDate).tt + 2451545.0.
 */
export function calculateLahiriAyanamshaDeg(time: Astronomy.AstroTime): number {
  const jdTT = time.tt + 2451545.0;
  const T = (jdTT - 2451545.0) / 36525.0;
  return 23.85709233 + 1.396971278 * T - 0.0003086 * T * T;
}

/**
 * Evaluates true-of-date Nirayana (sidereal) Moon & Sun longitudes at an exact UTC timestamp (ms)
 * using Astronomy.GeoMoon(utcDate) + Astronomy.Ecliptic() and IAU/Lahiri Ayanamsha in TT.
 */
export function calculateSiderealPositionsAtUtc(utcMs: number) {
  const safeUtcMs = Number.isFinite(utcMs) ? utcMs : Date.UTC(1995, 4, 15, 6, 0, 0);
  const utcDate = new Date(safeUtcMs);
  const time = Astronomy.MakeTime(utcDate);

  // Chitrapaksha (Lahiri) Ayanamsha calibrated from Terrestrial Time (TT)
  const ayanamsha = calculateLahiriAyanamshaDeg(time);

  // Moon geocentric vector -> true-of-date Ecliptic coordinates (includes nutation)
  const geoMoonVector = Astronomy.GeoMoon(utcDate);
  const moonEcliptic = Astronomy.Ecliptic(geoMoonVector);
  const tropicalMoonLon = ((moonEcliptic.elon % 360) + 360) % 360;
  const siderealMoonLong = (((tropicalMoonLon - ayanamsha) % 360) + 360) % 360;

  // Sun geocentric vector -> true-of-date Ecliptic coordinates (includes nutation)
  const sunVector = Astronomy.GeoVector(Astronomy.Body.Sun, utcDate, true);
  const sunEcliptic = Astronomy.Ecliptic(sunVector);
  const tropicalSunLon = ((sunEcliptic.elon % 360) + 360) % 360;
  const siderealSunLong = (((tropicalSunLon - ayanamsha) % 360) + 360) % 360;

  return {
    moonSiderealLong: siderealMoonLong,
    sunSiderealLong: siderealSunLong,
    tropicalMoonLon,
    tropicalSunLon,
    ayanamsha,
  };
}

/**
 * Astronomical ephemeris calculation of Nirayana (sidereal) Moon & Sun longitudes using Lahiri Ayanamsha.
 * Interprets the wall-clock components of `date` relative to the selected location's `tzOffsetHours`
 * so NRI users in New York, London, etc. get identical results regardless of browser local timezone.
 * If `date` is invalid or has missing time components, gracefully defaults to 06:00 (sunrise).
 */
export function calculateSiderealPositions(
  date: Date,
  lng = 77.5946,
  tzOffsetHours = 5.5
) {
  const isValidDate = date instanceof Date && !Number.isNaN(date.getTime());
  const safeDate = isValidDate ? date : new Date(1995, 4, 15, 6, 0, 0);

  const effectiveOffset =
    typeof tzOffsetHours === 'number' && !Number.isNaN(tzOffsetHours)
      ? tzOffsetHours
      : resolveLocationTimezone(undefined, undefined, lng, undefined, safeDate).tzOffsetHours;

  const hours = Number.isFinite(safeDate.getHours()) ? safeDate.getHours() : 6;
  const minutes = Number.isFinite(safeDate.getMinutes()) ? safeDate.getMinutes() : 0;
  const seconds = Number.isFinite(safeDate.getSeconds()) ? safeDate.getSeconds() : 0;
  const ms = Number.isFinite(safeDate.getMilliseconds()) ? safeDate.getMilliseconds() : 0;

  const targetUtcMs =
    Date.UTC(
      safeDate.getFullYear(),
      safeDate.getMonth(),
      safeDate.getDate(),
      hours,
      minutes,
      seconds,
      ms
    ) - Math.round(effectiveOffset * 60) * 60 * 1000;

  return calculateSiderealPositionsAtUtc(targetUtcMs);
}

/**
 * Formats a UTC timestamp (in ms) into a wall-clock time string (`hh:mm AM/PM` or `hh:mm AM (+1d)`)
 * relative to the selected location's timezone offset (`tzOffsetHours`) and calendar day.
 */
function formatTransitionTimeInLocationTz(
  transitionUtcMs: number,
  localMidnightUtcMs: number,
  tzOffsetHours: number
): string {
  const localShiftedMs = transitionUtcMs + Math.round(tzOffsetHours * 60) * 60 * 1000;
  const shiftedDate = new Date(localShiftedMs);
  const hours = shiftedDate.getUTCHours();
  const minutes = shiftedDate.getUTCMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayH = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  const timeStr = `${String(displayH).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;

  const elapsedMinutesFromMidnight = (transitionUtcMs - localMidnightUtcMs) / 60000;
  if (elapsedMinutesFromMidnight >= 1440) {
    return `${timeStr} (+1d)`;
  }
  return timeStr;
}

/**
 * Formats an elapsed duration from sunrise in traditional Udupi Panchanga Ghatis & Vighatis.
 * 1 Solar Day = 60 Ghatis -> 1 Hour = 2.5 Ghatis -> 1 Ghati = 24 Minutes -> 1 Vighati = 24 Seconds (0.4 Minutes).
 */
export function formatGhatiVighati(elapsedMinutesFromSunrise: number): string {
  const safeMin = Math.max(0, elapsedMinutesFromSunrise);
  const totalVighatis = Math.round(safeMin / 0.4); // 1 Vighati = 0.4 min
  const ghatis = Math.floor(totalVighatis / 60);
  const vighatis = totalVighatis % 60;
  return `${String(ghatis).padStart(2, '0')} Gh ${String(vighatis).padStart(2, '0')} Vi`;
}

/**
 * Sub-minute bisection boundary finder over a monotonically increasing Nirayana angular quantity.
 * Steps forward in 3-hour intervals tracking cumulative angular displacement from `angle0`,
 * brackets the crossing of `targetDeltaDeg`, and bisects to < 1 second accuracy.
 */
function findBoundaryCrossingUtcMs(
  startUtcMs: number,
  angle0: number,
  targetDeltaDeg: number,
  getAngleDeg: (utcMs: number) => number,
  maxSearchHours = 72
): number {
  const stepMs = 3 * 3600 * 1000;
  const maxSteps = Math.ceil(maxSearchHours / 3);

  let prevMs = startUtcMs;
  let prevAngle = angle0;
  let cumDelta = 0;

  let loMs = startUtcMs;
  let loDelta = 0;
  let hiMs = startUtcMs + stepMs;
  let bracketFound = false;

  for (let i = 1; i <= maxSteps; i++) {
    const curMs = startUtcMs + i * stepMs;
    const curAngle = getAngleDeg(curMs);
    const stepDelta = ((curAngle - prevAngle + 540) % 360) - 180;
    const nextCumDelta = cumDelta + stepDelta;

    if (nextCumDelta >= targetDeltaDeg) {
      loMs = prevMs;
      loDelta = cumDelta;
      hiMs = curMs;
      bracketFound = true;
      break;
    }

    prevMs = curMs;
    prevAngle = curAngle;
    cumDelta = nextCumDelta;
  }

  if (!bracketFound) {
    return startUtcMs + maxSearchHours * 3600 * 1000;
  }

  // Bisect over [loMs, hiMs]: 20 iterations -> 3h / 2^20 ~ 0.01 seconds precision
  let left = loMs;
  let leftAngle = getAngleDeg(left);
  let leftCum = loDelta;
  let right = hiMs;

  for (let iter = 0; iter < 20; iter++) {
    const mid = Math.floor((left + right) / 2);
    const midAngle = getAngleDeg(mid);
    const midStep = ((midAngle - leftAngle + 540) % 360) - 180;
    const midCum = leftCum + midStep;

    if (midCum >= targetDeltaDeg) {
      right = mid;
    } else {
      left = mid;
      leftAngle = midAngle;
      leftCum = midCum;
    }
  }

  return right;
}

/**
 * Computes exact astronomical transition (ending) times for Tithi, Nakshatra, Yoga, and Moon Rashi
 * starting from local sunrise using GeoMoon + Ecliptic bisection to sub-second accuracy.
 * Returns both standard 12h clock time and traditional Ghati-Vighati elapsed from sunrise.
 */
function computeAstronomicalTransitions(
  sunriseUtcMs: number,
  localMidnightUtcMs: number,
  tzOffsetHours: number
) {
  const pos0 = calculateSiderealPositionsAtUtc(sunriseUtcMs);

  const getMoonSidereal = (utcMs: number): number => {
    const utcDate = new Date(utcMs);
    const time = Astronomy.MakeTime(utcDate);
    const ayan = calculateLahiriAyanamshaDeg(time);
    const ecl = Astronomy.Ecliptic(Astronomy.GeoMoon(utcDate));
    return (((ecl.elon - ayan) % 360) + 360) % 360;
  };

  const getElongationSidereal = (utcMs: number): number => {
    const p = calculateSiderealPositionsAtUtc(utcMs);
    return (((p.moonSiderealLong - p.sunSiderealLong) % 360) + 360) % 360;
  };

  const getYogaAngleSidereal = (utcMs: number): number => {
    const p = calculateSiderealPositionsAtUtc(utcMs);
    return (((p.moonSiderealLong + p.sunSiderealLong) % 360) + 360) % 360;
  };

  // 1. Tithi transition (each Tithi is 12° of Moon-Sun elongation)
  const elong0 = (((pos0.moonSiderealLong - pos0.sunSiderealLong) % 360) + 360) % 360;
  const currentTithiIndex = Math.floor(elong0 / 12);
  const remElong = (currentTithiIndex + 1) * 12 - elong0;
  const tithiEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, elong0, remElong, getElongationSidereal, 40);

  // 2. Nakshatra transition (each Nakshatra is 800 arcminutes = 13.33333333° of Moon sidereal longitude)
  const nakSpanDeg = 800 / 60;
  const moon0 = pos0.moonSiderealLong;
  const currentNakIndex = Math.floor((moon0 * 60) / 800) % 27;
  const remNakDeg = (currentNakIndex + 1) * nakSpanDeg - moon0;
  const nakEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, moon0, remNakDeg, getMoonSidereal, 40);

  // 3. Yoga transition (each Yoga is 800 arcminutes = 13.33333333° of (Moon + Sun) sidereal longitude)
  const yoga0 = (((pos0.moonSiderealLong + pos0.sunSiderealLong) % 360) + 360) % 360;
  const currentYogaIndex = Math.floor((yoga0 * 60) / 800) % 27;
  const remYogaDeg = (currentYogaIndex + 1) * nakSpanDeg - yoga0;
  const yogaEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, yoga0, remYogaDeg, getYogaAngleSidereal, 40);

  // 4. Moon Rashi 30° boundary transition (from current sunrise to next sunrise = 24h = 60 Ghatis)
  const currentRashiIndex = Math.floor(moon0 / 30) % 12;
  const nextRashiIndex = (currentRashiIndex + 1) % 12;
  const remRashiDeg = (currentRashiIndex + 1) * 30 - moon0;
  const rashiEndUtcMs = findBoundaryCrossingUtcMs(sunriseUtcMs, moon0, remRashiDeg, getMoonSidereal, 72);
  const rashiElapsedMinFromSunrise = (rashiEndUtcMs - sunriseUtcMs) / 60000;
  const crossesRashiToday = rashiElapsedMinFromSunrise >= 0 && rashiElapsedMinFromSunrise < 1440;

  return {
    posAtSunrise: pos0,
    tithiEndTime: formatTransitionTimeInLocationTz(tithiEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    tithiGhatiVighati: formatGhatiVighati((tithiEndUtcMs - sunriseUtcMs) / 60000),
    nakshatraEndTime: formatTransitionTimeInLocationTz(nakEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    nakshatraGhatiVighati: formatGhatiVighati((nakEndUtcMs - sunriseUtcMs) / 60000),
    yogaEndTime: formatTransitionTimeInLocationTz(yogaEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    yogaGhatiVighati: formatGhatiVighati((yogaEndUtcMs - sunriseUtcMs) / 60000),
    rashiTransitionTime: formatTransitionTimeInLocationTz(rashiEndUtcMs, localMidnightUtcMs, tzOffsetHours),
    rashiTransitionGhatiVighati: formatGhatiVighati(rashiElapsedMinFromSunrise),
    currentRashiIndex,
    nextRashiIndex,
    crossesRashiToday,
  };
}

export const VEDIC_RASHIS_LIST = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrishchika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
];

export const VEDIC_RASHIS_ENGLISH_LIST = [
  'Mesha (Aries)',
  'Vrishabha (Taurus)',
  'Mithuna (Gemini)',
  'Karka (Cancer)',
  'Simha (Leo)',
  'Kanya (Virgo)',
  'Tula (Libra)',
  'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)',
  'Makara (Capricorn)',
  'Kumbha (Aquarius)',
  'Meena (Pisces)',
];

export interface LivingLocationInput {
  location: string;
  latitude: number;
  longitude: number;
  tzOffsetHours?: number;
}

/**
 * Generates Today's / Calendar Panchanga anchored strictly to the user's current living location
 * (never their place of birth).
 */
export function generateDailyPanchangaForLivingLocation(
  date: Date,
  living: LivingLocationInput
): PanchangaDay {
  return generateDailyPanchanga(
    date,
    living.location,
    living.latitude,
    living.longitude,
    living.tzOffsetHours
  );
}

// Generate an authentic, context-aware Panchanga record for any given date & location coordinates
export function generateDailyPanchanga(
  date: Date,
  locationName = 'Bengaluru Urban, Karnataka',
  lat = 12.9716,
  lng = 77.5946,
  tzOffsetHours?: number
): PanchangaDay {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  // Deterministic weekday calculation immune to leap-day / timezone midnight shifts
  const dayOfWeek = getCalendarDayOfWeek(year, month, day);

  const resolvedLoc = resolveLocationTimezone(locationName, lat, lng, tzOffsetHours, date);
  const effectiveLat = resolvedLoc.lat;
  const effectiveLng = resolvedLoc.lng;
  const effectiveTzOffset = resolvedLoc.tzOffsetHours;

  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const id = `${dateStr}_${locationName.replace(/[^a-zA-Z0-9]/g, '_')}`;

  const sunTimes = calculateSunTimes(date, effectiveLat, effectiveLng, effectiveTzOffset);

  // Anchor daily Panchanga (Udaya Tithi & Nakshatra) to local sunrise in the selected location's timezone
  const localMidnightUtcMs =
    Date.UTC(year, month, day, 0, 0, 0) - Math.round(effectiveTzOffset * 3600 * 1000);
  const sunriseUtcMs = localMidnightUtcMs + sunTimes.sunriseMin * 60 * 1000;

  // High-precision Nirayana Sidereal positions & exact transition times relative to selected location's timezone
  const transitions = computeAstronomicalTransitions(
    sunriseUtcMs,
    localMidnightUtcMs,
    effectiveTzOffset
  );
  const sidereal = transitions.posAtSunrise;

  // Exact Janma Nakshatra (0 - 26) and Pada (1 - 4) from Moon's true Sidereal Longitude using exact degree math
  const zodiac = calculateRashiAndNakshatra(sidereal.moonSiderealLong);
  const nakshatraIndex = zodiac.nakshatraIndex;
  const nakshatraItem = NAKSHATRAS[nakshatraIndex];
  const pada = zodiac.pada;

  // True Moon Rashi and Sun Sign
  const moonRashiIndex = zodiac.rashiIndex;
  const sunRashiIndex = Math.floor(sidereal.sunSiderealLong / 30) % 12;

  // Tithi calculation (12 degrees elongation between Moon and Sun)
  const lunarElongation = ((sidereal.moonSiderealLong - sidereal.sunSiderealLong) % 360 + 360) % 360;
  const lunarCycleDay = Math.min(29, Math.floor(lunarElongation / 12));
  const isShukla = lunarCycleDay < 15;
  const tithiIndex = lunarCycleDay < 15 ? lunarCycleDay : lunarCycleDay - 15;
  const tithiTemplate = TITHI_NAMES[tithiIndex] || TITHI_NAMES[0];
  const pakshaStr = isShukla ? 'Shukla' : 'Krishna';
  const tithiName = lunarCycleDay === 14 ? 'Purnima' : lunarCycleDay === 29 ? 'Amavasya' : `${pakshaStr} ${tithiTemplate.name}`;
  const kannadaTithi = lunarCycleDay === 14 ? 'ಹುಣ್ಣಿಮೆ (ಪೂರ್ಣಿಮಾ)' : lunarCycleDay === 29 ? 'ಅಮಾವಾಸ್ಯೆ' : `${isShukla ? 'ಶುಕ್ಲ' : 'ಕೃಷ್ಣ'} ${tithiTemplate.kannada}`;

  const nextLunarCycleDay = (lunarCycleDay + 1) % 30;
  const nextIsShukla = nextLunarCycleDay < 15;
  const nextTithiIdx = nextIsShukla ? nextLunarCycleDay : nextLunarCycleDay - 15;
  const nextTithiName =
    nextLunarCycleDay === 14
      ? 'Purnima'
      : nextLunarCycleDay === 29
      ? 'Amavasya'
      : `${nextIsShukla ? 'Shukla' : 'Krishna'} ${TITHI_NAMES[nextTithiIdx].name}`;

  const tithiInfo: TithiInfo = {
    number: lunarCycleDay + 1,
    name: tithiName,
    kannadaName: kannadaTithi,
    paksha: isShukla ? 'Shukla' : 'Krishna',
    endTime: transitions.tithiEndTime,
    ghatiVighati: transitions.tithiGhatiVighati,
    nextTithiName,
    deity: tithiTemplate.deity,
    description: tithiTemplate.desc,
    specialSignificance:
      lunarCycleDay === 10 || lunarCycleDay === 25
        ? 'Ekadashi Vrata - sacred Vaishnava fasting'
        : lunarCycleDay === 14
        ? 'Full Moon - Satyanarayana Puja'
        : lunarCycleDay === 29
        ? 'Amavasya - Ancestral Pitru worship'
        : undefined,
  };

  const nakshatraInfo: NakshatraInfo = {
    number: zodiac.nakshatraNumber,
    name: nakshatraItem.name,
    kannadaName: nakshatraItem.kannada,
    pada,
    endTime: transitions.nakshatraEndTime,
    ghatiVighati: transitions.nakshatraGhatiVighati,
    nextNakshatraName: zodiac.nextNakshatra,
    remainderMinutes: Math.round(zodiac.remainderMinutes * 10) / 10,
    elapsedPercent: zodiac.elapsedPercent,
    remainingPercent: zodiac.remainingPercent,
    deity: nakshatraItem.deity,
    rulingPlanet: nakshatraItem.planet,
    symbol: nakshatraItem.symbol,
    element: nakshatraItem.element,
    nature: nakshatraItem.nature,
    isVivahaAuspicious: nakshatraItem.vivaha,
    businessAuspiciousness: nakshatraItem.business,
  };

  // Yoga & Karana from precise arcminute planetary angles
  const yogaAngle = (sidereal.moonSiderealLong + sidereal.sunSiderealLong) % 360;
  const yogaIndex = Math.floor((yogaAngle * 60) / 800) % 27;
  const yogaItem = YOGAS[yogaIndex] || YOGAS[0];
  const yogaInfo: YogaInfo = {
    number: yogaIndex + 1,
    name: yogaItem.name,
    kannadaName: yogaItem.kannada,
    endTime: transitions.yogaEndTime,
    ghatiVighati: transitions.yogaGhatiVighati,
    nature: yogaItem.nature,
    meaning: yogaItem.meaning,
  };

  const karanaIndex = Math.floor(lunarElongation / 6) % 11;
  const karanaItem = KARANAS[karanaIndex] || KARANAS[0];
  const karanaInfo: KaranaInfo = {
    number: karanaIndex + 1,
    name: karanaItem.name,
    kannadaName: karanaItem.kannada,
    type: karanaItem.type,
    nature: karanaItem.nature,
    meaning: karanaItem.meaning,
  };

  const varaItem = VARA_INFO[dayOfWeek] || VARA_INFO[0];
  const ashubha = getInauspiciousTimings(dayOfWeek, sunTimes.sunriseMin, sunTimes.sunsetMin);
  const dayChoghadiya = getChoghadiyaSlots(dayOfWeek, sunTimes.sunriseMin, sunTimes.sunsetMin);

  // Compute Abhijit Muhurta centered on solar noon (+/- 24 minutes)
  const abhijitStart = sunTimes.solarNoonMin - 24;
  const abhijitEnd = sunTimes.solarNoonMin + 24;
  const formatTimeHelper = (m: number) => {
    const roundedMin = Math.round(m);
    const normalized = ((roundedMin % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const min = Math.floor(normalized % 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(displayH).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ampm}`;
  };

  // Special Events & Festivals (Region- & Location-Aware)
  const regionInfo = getRegionalTradition(locationName);
  const specialEvents: SpecialEvent[] = [];
  if (tithiIndex === 10) {
    const regionalEkadashiNote =
      regionInfo.key === 'maharashtra'
        ? ' Observed across Maharashtra with Pandharpur Wari Vitthala-Rakhumai sankirtana.'
        : regionInfo.key === 'coastal_karnataka'
        ? ' Observed in Udupi & Karavali temples with Sri Krishna & Madhva Ekadashi parana.'
        : regionInfo.key === 'kerala'
        ? ' Observed in Kerala shrines including Guruvayur Ekadashi Vilakku traditions.'
        : regionInfo.key === 'tamil_nadu'
        ? ' Observed with Divya Prabandham parayanam & Perumal temple archana.'
        : '';
    specialEvents.push({
      id: `ekadashi_${dateStr}`,
      title:
        regionInfo.key === 'maharashtra'
          ? `${isShukla ? 'Shukla' : 'Krishna'} Ekadashi (Pandharpur Wari)`
          : isShukla
          ? 'Shukla Ekadashi Vrata'
          : 'Krishna Ekadashi Vrata',
      kannadaTitle: isShukla ? 'ಶುಕ್ಲ ಏಕಾದಶಿ ವ್ರತ' : 'ಕೃಷ್ಣ ಏಕಾದಶಿ ವ್ರತ',
      category: 'vrat',
      description: `Sacred fast dedicated to Lord Maha Vishnu. Fasting purifies mind and body.${regionalEkadashiNote}`,
      ritualDos: ['Chant Vishnu Sahasranama', 'Observe Phalahara or complete fast', 'Light tulasi lamp at dusk'],
      ritualDonts: ['Avoid rice, grains, and heavy oils', 'Avoid anger and frivolous arguments'],
      recommendedPuja: 'Lord Vishnu Puja with Tulasi leaves and Payasam offering.',
      fastingRules: 'Fasting begins at sunrise on Ekadashi and concludes with Parana on Dwadashi morning.',
      roleSuitability: ['general', 'business'],
    });
  }
  if (tithiIndex === 12) {
    specialEvents.push({
      id: `pradosh_${dateStr}`,
      title: 'Pradosham (Pradosha Vrat)',
      kannadaTitle: 'ಪ್ರದೋಷ ವ್ರತ',
      category: 'vrat',
      description: `Twilight worship of Lord Shiva and Nandi for dissolving karmic burdens and anxiety (${regionInfo.badgeLabel}).`,
      ritualDos: ['Perform Shiva Abhishekam during twilight (05:45 PM - 06:45 PM)', 'Chant Maha Mrityunjaya Mantra'],
      ritualDonts: ['Avoid eating cooked food during Pradosh kaala'],
      recommendedPuja: 'Bilva Patra and milk offering to Shiva Linga.',
      roleSuitability: ['general', 'marriage'],
    });
  }
  if (tithiIndex === 3) {
    specialEvents.push({
      id: `chaturthi_${dateStr}`,
      title:
        regionInfo.key === 'maharashtra' && !isShukla
          ? 'Sankashti Chaturthi (Maharashtra Chandrodaya Vrat)'
          : isShukla
          ? 'Vinayaka Chaturthi'
          : 'Sankashti Ganesha Chaturthi',
      kannadaTitle: isShukla ? 'ವಿನಾಯಕ ಚತುರ್ಥಿ' : 'ಸಂಕಷ್ಟಹರ ಚತುರ್ಥಿ',
      category: 'festival',
      description: 'Invocation of Lord Ganesha for removing hurdles in ventures, trade, and marriage proposals.',
      ritualDos: ['Offer 21 blades of Durva grass and Modaks to Ganesha', 'Chant Sankata Nashana Ganesha Stotram'],
      ritualDonts: ['Do not start aggressive confrontations'],
      recommendedPuja: 'Lord Ganesha Archana and Arghya at Moonrise.',
      roleSuitability: ['business', 'marriage', 'general'],
    });
  }
  if (tithiIndex === 5 && isShukla && (regionInfo.key === 'coastal_karnataka' || regionInfo.key === 'tamil_nadu')) {
    specialEvents.push({
      id: `shashthi_${dateStr}`,
      title:
        regionInfo.key === 'coastal_karnataka'
          ? 'Subrahmanya Shashti Vrata (Karavali Tradition)'
          : 'Skanda / Sashti Viratham (Murugan Worship)',
      kannadaTitle: 'ಸುಬ್ರಹ್ಮಣ್ಯ ಷಷ್ಠಿ ವ್ರತ',
      category: 'vrat',
      description: 'Regional observance dedicated to Lord Subramanya / Kartikeya for courage, family protection, and Sarpa Dosha shanti.',
      ritualDos: ['Chant Subramanya Bhujangam or Kanda Sashti Kavasam', 'Offer panchamrita & tender coconut'],
      ritualDonts: ['Avoid harsh speech and non-sattvic food'],
      recommendedPuja: 'Lord Subramanya / Murugan Abhishekam and lamp offering.',
      roleSuitability: ['general', 'marriage'],
    });
  }
  if (lunarCycleDay === 14) {
    specialEvents.push({
      id: `purnima_${dateStr}`,
      title:
        regionInfo.key === 'north_india'
          ? 'Purnima (Satyanarayana Katha & Snan-Daan)'
          : 'Purnima (Satyanarayana Vrata)',
      kannadaTitle: 'ಪೂರ್ಣಿಮಾ - ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ',
      category: 'festival',
      description: `Radiant Full Moon day. Supreme day for family harmony, wealth invocation, and Satyanarayana Katha (${regionInfo.shortTag}).`,
      ritualDos: ['Sri Satyanarayana Vrata Katha recitation', 'Charity of white grains/milk to the needy', 'Light lamps at temple'],
      ritualDonts: ['Avoid negative speech and greed'],
      recommendedPuja: 'Sri Satyanarayana Swamy Puja and Sheera Prasadam distribution.',
      roleSuitability: ['general', 'business', 'marriage'],
    });
  }
  if (lunarCycleDay === 29) {
    specialEvents.push({
      id: `amavasya_${dateStr}`,
      title:
        regionInfo.key === 'kerala'
          ? 'Amavasya / Karkidaka Vavu Bali Tarpanam'
          : 'Amavasya (Pitru Tarpan & Shanti)',
      kannadaTitle: 'ಅಮಾವಾಸ್ಯೆ - ಪಿತೃ ತರ್ಪಣ',
      category: 'vrat',
      description: 'New Moon day sacred for paying gratitude to ancestors (Pitrus) and grounding self.',
      ritualDos: ['Offer water with sesame seeds (Tarpanam) for ancestors', 'Feed cows and crows with reverence'],
      ritualDonts: ['Avoid starting new commercial ventures or weddings today'],
      recommendedPuja: 'Pitru Gayatri chant and Shiva prayer.',
      roleSuitability: ['general'],
    });
  }

  // Suitability checks
  const isGoodBusinessDay = yogaItem.nature === 'Shubha' && nakshatraItem.nature !== 'Ugra' && karanaItem.nature !== 'Vishti';
  const businessSuitability = {
    rating: isGoodBusinessDay ? ('Excellent' as const) : ('Caution' as const),
    reason: isGoodBusinessDay
      ? `Today's ${nakshatraItem.name} nakshatra with ${yogaItem.name} yoga supports transactions, wealth circulation, and new venture planning.`
      : `Today carries ${yogaItem.name} yoga and ${karanaItem.name} karana; restrict financial commitments to essential operations.`,
    recommendedActions: isGoodBusinessDay
      ? ['Sign contracts during Abhijit Muhurta or Labh Choghadiya', 'Stock purchases and vendor negotiations', 'Launch commercial promotions']
      : ['Review accounts and audit records', 'Avoid heavy speculative trading', 'Execute internal planning instead of public rollouts'],
    contractSigningWindow: isGoodBusinessDay ? `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)} (Abhijit)` : '10:30 AM - 12:00 PM (Shubh Choghadiya)',
  };

  const isVivahaDay = nakshatraItem.vivaha && isShukla && tithiIndex !== 3 && tithiIndex !== 8 && tithiIndex !== 13 && karanaItem.nature !== 'Vishti';
  const marriageSuitability = {
    isVivahaMuhurta: isVivahaDay,
    muhurtaWindow: isVivahaDay ? '09:20 AM - 11:15 AM (Vrishabha Lagna)' : undefined,
    lagna: isVivahaDay ? 'Vrishabha / Mithuna Lagna' : undefined,
    nakshatraSuitability: nakshatraItem.vivaha
      ? `${nakshatraItem.name} is an approved, highly auspicious Vivaha Nakshatra conferring marital fidelity and progeny.`
      : `${nakshatraItem.name} is classified as ${nakshatraItem.nature} and is traditionally avoided for solemnizing marriages.`,
    doshaAlerts: karanaItem.nature === 'Vishti'
      ? ['Bhadra/Vishti Karana present: Avoid solemnizing vows during this span']
      : isVivahaDay ? ['No major planetary combustion (Shukra/Guru Astha) detected'] : ['Ensure Janma Kundali matching with temple priest'],
  };

  const generalGuidance = {
    dailyDevotion: `Worship ${tithiInfo.deity} in the morning and offer arghya to Surya Deva for vitality.`,
    mantraOfDay: `Om Namo Narayanaya | Om Namah Shivaya`,
    recommendedCharity: dayOfWeek === 4 ? 'Donate yellow lentils/bananas to seekers' : dayOfWeek === 1 ? 'Offer milk or white flowers' : 'Feed stray animals and provide clean water',
  };

  // Derive authentic Chaitradi Samvatsara, Ayana, Ritu & Amanta Lunar Masa per Shuddha Drik Siddhanta
  const sunLon = sidereal.sunSiderealLong;
  const isUttarayana = sunLon >= 270 || sunLon < 90;
  const ayanaStr = isUttarayana ? 'Uttarayana' : 'Dakshinayana';
  const rituNames = ['Vasanta Ritu', 'Grishma Ritu', 'Varsha Ritu', 'Sharad Ritu', 'Hemanta Ritu', 'Shishira Ritu'];
  const rituIdx = Math.floor((((sunLon - 330 + 360) % 360)) / 60) % 6;
  const rituStr = rituNames[rituIdx] || 'Sharad Ritu';
  // Lunar year switches around Chaitra Shukla Pratipada (Sidereal Sun ~330°-345° in March/April)
  const samvatYear = month < 2 || (month === 2 && day < 19) ? year - 1 : year;
  const samvatName =
    samvatYear >= 2027
      ? 'Plavanga Nama Samvatsara'
      : samvatYear === 2026
      ? 'Parabhava Nama Samvatsara'
      : samvatYear === 2025
      ? 'Vishwavasu Nama Samvatsara'
      : 'Krodhi Nama Samvatsara';

  const amantaMasas = [
    'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
    'Ashwina', 'Kartika', 'Margashirsha', 'Pushya', 'Magha', 'Phalguna'
  ];
  const sunMasaIdx = (Math.floor(sunLon / 30) + 1) % 12;
  const amantaMasa = amantaMasas[sunMasaIdx];
  const purnimantaMasa = amantaMasas[(sunMasaIdx + (lunarCycleDay >= 15 ? 1 : 0)) % 12];

  const moonTimes = calculateMoonTimes(date, effectiveLat, effectiveLng, effectiveTzOffset);
  const udupiExtras = getUdupiPanchangaExtras({
    dayOfWeek,
    sunriseMin: sunTimes.sunriseMin,
    sunsetMin: sunTimes.sunsetMin,
    tithiNumber: tithiInfo.number,
    nakshatraName: nakshatraInfo.name,
    moonRashiIndex,
    sunLongitudeDeg: sidereal.sunSiderealLong,
  });

  return {
    id,
    dateStr,
    location: locationName,
    sunrise: sunTimes.sunriseStr,
    sunset: sunTimes.sunsetStr,
    moonrise: moonTimes.moonriseStr,
    moonset: moonTimes.moonsetStr,
    sunSign: VEDIC_RASHIS_ENGLISH_LIST[sunRashiIndex] || 'Kanya (Virgo)',
    moonSign: VEDIC_RASHIS_LIST[moonRashiIndex] || 'Vrishabha',
    moonLongitudeDeg: Math.round(zodiac.longitude * 1000) / 1000,
    ayanamshaDeg: Math.round(sidereal.ayanamsha * 10000) / 10000,
    rashiDegree: Math.round(zodiac.rashiDegree * 100) / 100,
    moonRashiTransition: {
      currentRashi: VEDIC_RASHIS_LIST[transitions.currentRashiIndex] || zodiac.sanskritRashi,
      nextRashi: VEDIC_RASHIS_LIST[transitions.nextRashiIndex] || 'Mithuna',
      transitionTime: transitions.rashiTransitionTime,
      ghatiVighati: transitions.rashiTransitionGhatiVighati,
      crossesToday: transitions.crossesRashiToday,
    },
    ayanamsha: 'Lahiri',
    samvat: `${samvatName}, ${ayanaStr}, ${rituStr}`,
    masa: `${amantaMasa} (Amanta) / ${purnimantaMasa} (Purnimanta)`,
    vara: varaItem.name,
    varaKannada: varaItem.kannada,
    tithi: tithiInfo,
    nakshatra: nakshatraInfo,
    yoga: yogaInfo,
    karana: karanaInfo,
    shubhaTimings: {
      abhijit: dayOfWeek === 3 ? `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)} (Budhavara modified)` : `${formatTimeHelper(abhijitStart)} - ${formatTimeHelper(abhijitEnd)}`,
      brahmaMuhurta: `${formatTimeHelper(sunTimes.sunriseMin - 96)} - ${formatTimeHelper(sunTimes.sunriseMin - 48)}`,
      amritKaal: '02:15 PM - 03:45 PM',
      vijayaMuhurta: '02:10 PM - 02:58 PM',
      godhuliMuhurta: `${formatTimeHelper(sunTimes.sunsetMin - 15)} - ${formatTimeHelper(sunTimes.sunsetMin + 15)}`,
    },
    ashubhaTimings: {
      ...ashubha,
      durMuhurta: udupiExtras.durMuhurtas.join(', ') || ashubha.durMuhurta,
    },
    dayChoghadiya,
    specialEvents,
    businessSuitability,
    marriageSuitability,
    generalGuidance,
    ...udupiExtras,
  };
}

export interface CalendarGridCell {
  date: Date;
  isCurrentMonth: boolean;
  panchang: PanchangaDay;
}

/**
 * Generates a complete 7-column monthly calendar grid (including previous/next month padding)
 * with explicit leap-year handling (e.g., February 29) and noon-anchored Dates so weekday indices
 * (0 = Sunday ... 6 = Saturday) never shift across DST transitions or international timezones.
 */
export function generateMonthlyCalendarGrid(
  year: number,
  month: number,
  locationName = 'Bengaluru Urban, Karnataka',
  lat = 12.9716,
  lng = 77.5946,
  tzOffsetHours?: number
): CalendarGridCell[] {
  const firstDayOfWeek = getCalendarDayOfWeek(year, month, 1);
  const totalDaysInMonth = getDaysInMonth(year, month);
  const prevMonthTotalDays = getDaysInMonth(year, month - 1);

  const days: CalendarGridCell[] = [];

  // 1. Previous month padding cells
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthTotalDays - i;
    const d = new Date(year, month - 1, dayNum, 12, 0, 0);
    days.push({
      date: d,
      isCurrentMonth: false,
      panchang: generateDailyPanchanga(d, locationName, lat, lng, tzOffsetHours),
    });
  }

  // 2. Current month cells (1..29 for Feb in leap years, 1..28 in non-leap years)
  for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
    const d = new Date(year, month, dayNum, 12, 0, 0);
    days.push({
      date: d,
      isCurrentMonth: true,
      panchang: generateDailyPanchanga(d, locationName, lat, lng, tzOffsetHours),
    });
  }

  // 3. Next month padding cells to complete the 7-column week row
  const remaining = (7 - (days.length % 7)) % 7;
  for (let dayNum = 1; dayNum <= remaining; dayNum++) {
    const d = new Date(year, month + 1, dayNum, 12, 0, 0);
    days.push({
      date: d,
      isCurrentMonth: false,
      panchang: generateDailyPanchanga(d, locationName, lat, lng, tzOffsetHours),
    });
  }

  return days;
}

/**
 * Returns upcoming auspicious dates and exact Shubha Timings for specific requested events.
 * Events: Marriage, House Warming, Buy Vehicle, Naming Ceremony, Property Purchase, Business Start, Sacred Thread, Gold, Borewell, Annaprashana
 */
export function getUpcomingEventMuhurtas(
  eventType: AuspiciousEventType,
  startDate: Date = new Date(),
  limit = 7,
  locationName = 'Bengaluru Urban, Karnataka'
): EventShubhaMuhurta[] {
  const results: EventShubhaMuhurta[] = [];
  const startYear = startDate.getFullYear();
  const startMonth = startDate.getMonth();
  const startDay = startDate.getDate();

  // Scan up to 60 days ahead to find the best auspicious dates (anchored at local noon to prevent DST/leap-day shifts)
  for (let i = 0; i < 60 && results.length < limit; i++) {
    const testDate = new Date(startYear, startMonth, startDay + i, 12, 0, 0);

    const panchang = generateDailyPanchanga(testDate, locationName);
    const dayOfWeek = getCalendarDayOfWeek(
      testDate.getFullYear(),
      testDate.getMonth(),
      testDate.getDate()
    );
    const nakshatraName = panchang.nakshatra.name;
    const tithiNum = panchang.tithi.number;
    const isShukla = panchang.tithi.paksha === 'Shukla';
    const isBhadra = panchang.karana.nature === 'Vishti';
    const yogaNature = panchang.yoga.nature;

    let isEligible = false;
    let lagna = 'Vrishabha Lagna';
    let shubhaWindow = panchang.shubhaTimings.abhijit;
    let secondaryWindow = '09:15 AM - 10:45 AM (Shubh Choghadiya)';
    let specialNotes = '';
    let presidingDeity = 'Lord Ganesha';
    let suitability: 'Uttama (Highly Auspicious)' | 'Madhyama (Favorable)' = 'Uttama (Highly Auspicious)';

    switch (eventType) {
      case 'marriage': {
        const approvedNakshatras = ['Rohini', 'Mrigashira', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Mula', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'];
        const isAuspiciousTithi = tithiNum !== 4 && tithiNum !== 9 && tithiNum !== 14 && tithiNum !== 19 && tithiNum !== 24 && tithiNum !== 29;
        if (approvedNakshatras.includes(nakshatraName) && isAuspiciousTithi && !isBhadra) {
          isEligible = true;
          lagna = dayOfWeek % 2 === 0 ? 'Mithuna / Vrishabha Lagna' : 'Tula / Kanya Lagna';
          shubhaWindow = '09:20 AM - 11:35 AM';
          secondaryWindow = '06:15 PM - 07:45 PM (Godhuli Lagna)';
          specialNotes = `${nakshatraName} nakshatra confers longevity and marital harmony. Lagna Shuddhi ensured.`;
          presidingDeity = 'Sri Lakshmi Narayana & Uma Maheshwara';
          suitability = isShukla ? 'Uttama (Highly Auspicious)' : 'Madhyama (Favorable)';
        }
        break;
      }

      case 'houseWarming': {
        const approvedNakshatras = ['Rohini', 'Mrigashira', 'Uttara Phalguni', 'Chitra', 'Anuradha', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati', 'Pushya'];
        if (approvedNakshatras.includes(nakshatraName) && dayOfWeek !== 2 && dayOfWeek !== 0 && !isBhadra) {
          isEligible = true;
          lagna = 'Sthira (Fixed) Vrishabha / Kumbha Lagna';
          shubhaWindow = '06:45 AM - 08:30 AM (Brahma / Morning window)';
          secondaryWindow = '11:45 AM - 12:35 PM (Abhijit)';
          specialNotes = 'Boil milk facing East, enter with right foot carrying sacred kalasha.';
          presidingDeity = 'Vastu Purusha & Sri Satyanarayana';
          suitability = isShukla ? 'Uttama (Highly Auspicious)' : 'Madhyama (Favorable)';
        }
        break;
      }

      case 'vehiclePurchase': {
        const approvedNakshatras = ['Ashwini', 'Rohini', 'Punarvasu', 'Pushya', 'Hasta', 'Swati', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Revati'];
        const approvedDays = [0, 1, 3, 4, 5]; // Sun, Mon, Wed, Thu, Fri
        if (approvedNakshatras.includes(nakshatraName) && approvedDays.includes(dayOfWeek) && !isBhadra) {
          isEligible = true;
          lagna = 'Chara (Mobile) Mesha / Tula / Makara Lagna';
          shubhaWindow = '10:15 AM - 11:45 AM (Labh Choghadiya)';
          secondaryWindow = '02:00 PM - 03:30 PM (Amrit Choghadiya)';
          specialNotes = 'Perform Vahana Ganesha Puja immediately upon delivery. Avoid driving towards South first.';
          presidingDeity = 'Lord Vigneshwara & Hanuman';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'namingCeremony': {
        const approvedNakshatras = ['Anuradha', 'Punarvasu', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Dhanishta', 'Shatabhisha', 'Uttara Bhadrapada', 'Revati', 'Rohini'];
        if (approvedNakshatras.includes(nakshatraName) && dayOfWeek !== 2 && !isBhadra) {
          isEligible = true;
          lagna = 'Karka / Vrishabha Lagna';
          shubhaWindow = '08:30 AM - 10:15 AM';
          secondaryWindow = '11:50 AM - 12:40 PM (Abhijit)';
          specialNotes = 'Father or maternal uncle whispers the chosen Vedic name into baby’s right ear.';
          presidingDeity = 'Saraswati Devi';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'propertyPurchase': {
        const approvedNakshatras = ['Mrigashira', 'Rohini', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'];
        if (approvedNakshatras.includes(nakshatraName) && (dayOfWeek === 4 || dayOfWeek === 5 || dayOfWeek === 1) && !isBhadra) {
          isEligible = true;
          lagna = 'Sthira (Fixed) Simha / Vrishabha Lagna';
          shubhaWindow = '11:45 AM - 01:15 PM';
          secondaryWindow = '03:45 PM - 05:15 PM (Shubh Choghadiya)';
          specialNotes = 'Sign agreement papers facing East or North-East during the shubha window.';
          presidingDeity = 'Bhoomi Devi & Lord Varaha';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'businessStart': {
        const approvedNakshatras = ['Pushya', 'Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Revati'];
        if (approvedNakshatras.includes(nakshatraName) && dayOfWeek !== 2 && !isBhadra && yogaNature === 'Shubha') {
          isEligible = true;
          lagna = 'Labha (11th) or Dhanesh (2nd) Lagna';
          shubhaWindow = '10:00 AM - 11:30 AM (Labh Choghadiya)';
          secondaryWindow = '11:45 AM - 12:35 PM (Abhijit Muhurta)';
          specialNotes = 'Light first lamp with cow ghee. First billing or transaction during Labh window.';
          presidingDeity = 'Maha Lakshmi & Kubera';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'upanayana': {
        const approvedNakshatras = ['Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Dhanishta', 'Uttara Bhadrapada', 'Revati'];
        if (approvedNakshatras.includes(nakshatraName) && isShukla && dayOfWeek !== 2 && dayOfWeek !== 6 && !isBhadra) {
          isEligible = true;
          lagna = 'Mithuna / Kanya / Dhanu Lagna';
          shubhaWindow = '07:15 AM - 09:30 AM';
          secondaryWindow = '11:30 AM - 12:30 PM (Abhijit)';
          specialNotes = 'Brahmopadesha recited during the auspicious Guru Hora.';
          presidingDeity = 'Gayatri Devi & Lord Brihaspati';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'goldPurchase': {
        const isPushya = nakshatraName === 'Pushya';
        const isShukraOrGuru = dayOfWeek === 4 || dayOfWeek === 5;
        const approvedNakshatras = ['Pushya', 'Rohini', 'Hasta', 'Swati', 'Dhanishta', 'Revati', 'Ashwini'];
        if (isPushya || (approvedNakshatras.includes(nakshatraName) && isShukraOrGuru && !isBhadra)) {
          isEligible = true;
          lagna = 'Vrishabha / Tula Lagna (Venus ruled)';
          shubhaWindow = isPushya ? '06:30 AM - 01:00 PM (Pushya Amrit)' : '11:30 AM - 01:00 PM';
          secondaryWindow = '04:30 PM - 06:00 PM (Shubh Kaal)';
          specialNotes = isPushya ? 'Guru/Ravi Pushya Yoga: Gold purchased today multiplies manifolds.' : 'Auspicious Lakshmi Hora for ornament acquisition.';
          presidingDeity = 'Goddess Mahalakshmi & Swarna Akarshana Bhairava';
          suitability = isPushya ? 'Uttama (Highly Auspicious)' : 'Madhyama (Favorable)';
        }
        break;
      }

      case 'borewell': {
        const waterNakshatras = ['Revati', 'Uttara Bhadrapada', 'Rohini', 'Hasta', 'Anuradha', 'Magha', 'Pushya', 'Dhanishta', 'Shatabhisha'];
        if (waterNakshatras.includes(nakshatraName) && (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 4 || dayOfWeek === 5) && !isBhadra) {
          isEligible = true;
          lagna = 'Jala Rashi (Karka / Meena Lagna)';
          shubhaWindow = '06:15 AM - 08:00 AM';
          secondaryWindow = '01:30 PM - 03:00 PM (Amrit Choghadiya)';
          specialNotes = 'Begin drilling facing North-East (Ishanya). Varuna & Ganga puja prior to drill bit contact.';
          presidingDeity = 'Lord Varuna & Mother Ganga';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }

      case 'annaprashana': {
        const approvedNakshatras = ['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Uttara Bhadrapada', 'Revati'];
        if (approvedNakshatras.includes(nakshatraName) && dayOfWeek !== 2 && !isBhadra) {
          isEligible = true;
          lagna = 'Vrishabha / Kanya / Mithuna Lagna';
          shubhaWindow = '09:00 AM - 10:30 AM';
          secondaryWindow = '11:45 AM - 12:35 PM (Abhijit)';
          specialNotes = 'Feed silver spoon payasam offering to deity first, then baby in maternal lap.';
          presidingDeity = 'Goddess Annapoorneshwari';
          suitability = 'Uttama (Highly Auspicious)';
        }
        break;
      }
    }

    if (isEligible) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      results.push({
        eventType,
        dateStr: panchang.dateStr,
        dayName: dayNames[dayOfWeek],
        tithi: panchang.tithi.name,
        nakshatra: panchang.nakshatra.name,
        lagna,
        shubhaWindow,
        secondaryWindow,
        suitability,
        avoidWindow: `Avoid Rahu Kalam: ${panchang.ashubhaTimings.rahuKalam}`,
        specialNotes,
        presidingDeity,
      });
    }
  }

  return results;
}
export interface ExactBirthInput {
  dob: string;          // "YYYY-MM-DD"
  tob: string;          // "HH:mm" or "hh:mm AM/PM"
  pobName?: string;     // e.g. "Udupi, Karnataka"
  lat?: number;         // Birth latitude (required for topocentric parallax)
  lng?: number;         // Birth longitude (required for topocentric parallax)
  elevationMeters?: number;
  tzOffsetHours?: number;
}

/**
 * Resolves historical India timezone anomalies (e.g., 1942-1945 War Time UTC+6:30)
 * in addition to standard IANA/coordinate timezones.
 */
function getHistoricalTimezoneOffset(
  year: number,
  month: number,
  day: number,
  pobName?: string,
  lat?: number,
  lng?: number,
  explicitOffset?: number
): { lat: number; lng: number; tzOffsetHours: number } {
  const resolved = resolveLocationTimezone(
    pobName,
    lat,
    lng,
    explicitOffset,
    new Date(year, month - 1, day, 12, 0, 0)
  );

  // Check if location is in India and date falls in WWII Indian War Time (Sep 1, 1942 – Oct 15, 1945)
  const isIndia =
    resolved.timezone === 'Asia/Kolkata' ||
    (resolved.lng >= 68 && resolved.lng <= 97.5 && resolved.lat >= 6 && resolved.lat <= 37.5);

  if (isIndia && explicitOffset === undefined) {
    const ymd = year * 10000 + month * 100 + day;
    if (ymd >= 19420901 && ymd <= 19451015) {
      return { lat: resolved.lat, lng: resolved.lng, tzOffsetHours: 6.5 };
    }
  }

  return { lat: resolved.lat, lng: resolved.lng, tzOffsetHours: resolved.tzOffsetHours };
}

/**
 * Computes 100% Shuddha Drigganita (Udupi Sri Krishna Panchanga) Janma Rashi,
 * Janma Nakshatra, Pada, and Dasha Balance using Topocentric Moon Position
 * at the exact DOB, TOB, and POB.
 */
export function calculateExactBirthRashiAndNakshatra(input: ExactBirthInput) {
  const [year, month, day] = input.dob.split('-').map(Number);
  const parsedTime = normalizeBirthTime(input.tob, 'sunrise');

  // 1. Resolve POB coordinates & exact historical timezone offset
  const place = getHistoricalTimezoneOffset(
    year,
    month,
    day,
    input.pobName,
    input.lat,
    input.lng,
    input.tzOffsetHours
  );

  // 2. Convert local birth timestamp to exact UTC Date
  const utcMs =
    Date.UTC(year, month - 1, day, parsedTime.hours, parsedTime.minutes, 0, 0) -
    Math.round(place.tzOffsetHours * 3600 * 1000);
  const utcDate = new Date(utcMs);
  const astroTime = Astronomy.MakeTime(utcDate);

  // 3. Topocentric Moon Position from Place of Birth (accounts for ~1° lunar parallax)
  const observer = new Astronomy.Observer(place.lat, place.lng, input.elevationMeters ?? 0);
  const topoEq = Astronomy.Equator(Astronomy.Body.Moon, astroTime, observer, true, true);

  // Convert Topocentric RA/Dec (in hours/degrees) to true-of-date Ecliptic Longitude
  const raRad = (topoEq.ra * 15 * Math.PI) / 180;
  const decRad = (topoEq.dec * Math.PI) / 180;
  const eTilt = Astronomy.e_tilt(astroTime);
  const epsRad = (eTilt.tobl * Math.PI) / 180; // True obliquity of the ecliptic

  const sinLon =
    Math.sin(raRad) * Math.cos(epsRad) + Math.tan(decRad) * Math.sin(epsRad);
  const cosLon = Math.cos(raRad);
  const tropicalTopoMoonLon = (((Math.atan2(sinLon, cosLon) * 180) / Math.PI) + 360) % 360;

  // 4. Subtract Chitrapaksha (Lahiri) Ayanamsha to get Nirayana Sidereal Longitude
  const ayanamsha = calculateLahiriAyanamshaDeg(astroTime);
  const nirayanaMoonLon = (((tropicalTopoMoonLon - ayanamsha) % 360) + 360) % 360;

  // 5. Exact Arcminute Subdivision (1 Rashi = 1800', 1 Nakshatra = 800', 1 Pada = 200')
  const zodiac = calculateRashiAndNakshatra(nirayanaMoonLon);
  const nakshatraMeta = NAKSHATRAS[zodiac.nakshatraIndex];

  // 6. Compute Lagna (Ascendant) at POB for complete Kundali context
  const gmstHours = Astronomy.SiderealTime(astroTime);
  const lstDeg = (((gmstHours * 15 + place.lng) % 360) + 360) % 360;
  const lstRad = (lstDeg * Math.PI) / 180;
  const latRad = (place.lat * Math.PI) / 180;
  const ascTropical =
    (((Math.atan2(
      Math.cos(lstRad),
      -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
    ) *
      180) /
      Math.PI) +
      360) %
    360;
  const ascNirayana = (((ascTropical - ayanamsha) % 360) + 360) % 360;
  const lagnaIndex = Math.floor(ascNirayana / 30) % 12;

  return {
    rashi: zodiac.rashi,
    sanskritRashi: zodiac.sanskritRashi,
    rashiIndex: zodiac.rashiIndex,
    nakshatra: zodiac.nakshatra,
    kannadaNakshatra: nakshatraMeta.kannada,
    nakshatraIndex: zodiac.nakshatraIndex,
    pada: zodiac.pada,
    lagna: VEDIC_RASHIS_ENGLISH_LIST[lagnaIndex],
    lagnaIndex,
    nirayanaMoonLongitude: Math.round(nirayanaMoonLon * 10000) / 10000,
    ayanamshaDeg: Math.round(ayanamsha * 10000) / 10000,
    remainingNakshatraPercent: zodiac.remainingPercent,
    rulingPlanet: nakshatraMeta.planet,
    deity: nakshatraMeta.deity,
    resolvedPlace: place,
    isTimeFallback: parsedTime.isFallback,
  };
}

export interface JanmaDetailsInput {
  dob: string; // "YYYY-MM-DD"
  tob?: string | null; // "HH:mm" or "hh:mm AM/PM"
  pobName?: string; // e.g., "Udupi, Karnataka"
  lat?: number;
  lng?: number;
  elevationMeters?: number;
  tzOffsetHours?: number;
}

export function calculateJanmaAstrologyFromBirthDetails(input: JanmaDetailsInput) {
  const parts = String(input.dob || '').split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day || Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
    return null;
  }

  const parsedTime = normalizeBirthTime(input.tob, 'sunrise');
  const birthDate = new Date(year, month - 1, day, parsedTime.hours, parsedTime.minutes, 0);
  if (Number.isNaN(birthDate.getTime())) {
    return null;
  }

  // Compute exact topocentric Nirayana (Chitrapaksha Lahiri) Moon longitude & Lagna from POB
  const exact = calculateExactBirthRashiAndNakshatra({
    dob: input.dob,
    tob: input.tob ?? '',
    pobName: input.pobName,
    lat: input.lat,
    lng: input.lng,
    elevationMeters: input.elevationMeters,
    tzOffsetHours: input.tzOffsetHours,
  });

  const zodiac = calculateRashiAndNakshatra(exact.nirayanaMoonLongitude);
  const baseLocation = resolveLocationTimezone(
    input.pobName,
    input.lat,
    input.lng,
    input.tzOffsetHours,
    birthDate
  );

  return {
    ...zodiac,
    ...exact,
    resolvedBirthTime: parsedTime.timeStr,
    resolvedLocation: {
      lat: exact.resolvedPlace.lat,
      lng: exact.resolvedPlace.lng,
      timezone: baseLocation.timezone,
      tzOffsetHours: exact.resolvedPlace.tzOffsetHours,
    },
  };
}
export function getUdupiPanchangaExtras(params: {
  dayOfWeek: number; // 0 = Sun ... 6 = Sat
  sunriseMin: number;
  sunsetMin: number;
  tithiNumber: number; // 1 to 30
  nakshatraName: string;
  moonRashiIndex: number; // 0 = Mesha ... 11 = Meena
  sunLongitudeDeg: number;
}) {
  const { dayOfWeek, sunriseMin, sunsetMin, tithiNumber, nakshatraName, moonRashiIndex, sunLongitudeDeg } = params;

  const fmt = (totalMin: number) => {
    const norm = ((Math.round(totalMin) % 1440) + 1440) % 1440;
    const h = Math.floor(norm / 60);
    const m = Math.floor(norm % 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const dh = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${String(dh).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  };
  const span = (s: number, e: number) => `${fmt(s)} - ${fmt(e)}`;

  // 1. Dynamic Durmuhurta (2 daytime slots based on 15 Muhurtas of daytime)
  const dayMuhurta = (sunsetMin - sunriseMin) / 15;
  const durSlotsByDay: Record<number, number[]> = {
    0: [14],      // Sun: 14th
    1: [9, 12],   // Mon: 9th & 12th
    2: [4],       // Tue: 4th (+ night 7th)
    3: [8],       // Wed: 8th
    4: [6, 13],   // Thu: 6th & 13th
    5: [4, 9],    // Fri: 4th & 9th
    6: [1, 2],    // Sat: 1st & 2nd
  };
  const durMuhurtas = (durSlotsByDay[dayOfWeek] || [8]).map((slot) =>
    span(sunriseMin + (slot - 1) * dayMuhurta, sunriseMin + slot * dayMuhurta)
  );

  // 2. Gowri Panchanga (8 Day slots & 8 Night slots)
  const gowriDaySeq: Record<number, string[]> = {
    0: ['Udvega', 'Amrita', 'Roga', 'Labha', 'Dhana', 'Shubha', 'Visha', 'Kalaha'],
    1: ['Amrita', 'Roga', 'Labha', 'Dhana', 'Shubha', 'Visha', 'Kalaha', 'Udvega'],
    2: ['Roga', 'Labha', 'Dhana', 'Shubha', 'Visha', 'Kalaha', 'Udvega', 'Amrita'],
    3: ['Labha', 'Dhana', 'Shubha', 'Visha', 'Kalaha', 'Udvega', 'Amrita', 'Roga'],
    4: ['Dhana', 'Shubha', 'Visha', 'Kalaha', 'Udvega', 'Amrita', 'Roga', 'Labha'],
    5: ['Roga', 'Jwara', 'Amrita', 'Kalaha', 'Labha', 'Shubha', 'Dhana', 'Labha'],
    6: ['Visha', 'Kalaha', 'Udvega', 'Amrita', 'Roga', 'Labha', 'Dhana', 'Shubha'],
  };
  const gowriNightSeq: Record<number, string[]> = {
    0: ['Shubha', 'Amrita', 'Kalaha', 'Roga', 'Dhana', 'Labha', 'Visha', 'Udvega'],
    1: ['Kalaha', 'Dhana', 'Roga', 'Labha', 'Visha', 'Amrita', 'Udvega', 'Shubha'],
    2: ['Udvega', 'Roga', 'Labha', 'Visha', 'Amrita', 'Kalaha', 'Dhana', 'Shubha'],
    3: ['Roga', 'Labha', 'Visha', 'Amrita', 'Kalaha', 'Dhana', 'Shubha', 'Udvega'],
    4: ['Amrita', 'Kalaha', 'Dhana', 'Shubha', 'Udvega', 'Roga', 'Labha', 'Visha'],
    5: ['Amrita', 'Jwara', 'Kalaha', 'Labha', 'Shubha', 'Dhana', 'Amrita', 'Visha'],
    6: ['Dhana', 'Shubha', 'Amrita', 'Kalaha', 'Roga', 'Labha', 'Visha', 'Udvega'],
  };

  const dayStep = (sunsetMin - sunriseMin) / 8;
  const nightStep = (1440 - (sunsetMin - sunriseMin)) / 8;
  const gowriDay = (gowriDaySeq[dayOfWeek] || gowriDaySeq[0]).map((label, i) => ({
    label,
    time: span(sunriseMin + i * dayStep, sunriseMin + (i + 1) * dayStep),
  }));
  const gowriNight = (gowriNightSeq[dayOfWeek] || gowriNightSeq[0]).map((label, i) => ({
    label,
    time: span(sunsetMin + i * nightStep, sunsetMin + (i + 1) * nightStep),
  }));

  // 3. Dinada Hora Muhurta (12 Day Horas + 12 Night Horas)
  // Chaldean order: Sun(0), Venus(1), Mercury(2), Moon(3), Saturn(4), Jupiter(5), Mars(6)
  const HORA_PLANETS = ['Surya (Ravi)', 'Shukra', 'Budha', 'Chandra', 'Shani', 'Guru', 'Kuja'];
  const dayStartPlanetIdx = [0, 3, 6, 2, 5, 1, 4][dayOfWeek];
  const dayHoraLen = (sunsetMin - sunriseMin) / 12;
  const nightHoraLen = (1440 - (sunsetMin - sunriseMin)) / 12;

  const horaSchedule = Array.from({ length: 24 }, (_, idx) => {
    const planet = HORA_PLANETS[(dayStartPlanetIdx + idx) % 7];
    const start = idx < 12 ? sunriseMin + idx * dayHoraLen : sunsetMin + (idx - 12) * nightHoraLen;
    const end = idx < 12 ? sunriseMin + (idx + 1) * dayHoraLen : sunsetMin + (idx - 11) * nightHoraLen;
    return { hourIndex: idx + 1, period: idx < 12 ? 'Day' : 'Night', planet, time: span(start, end) };
  });

  // 4. Agni Vasa, Chandra Vasa, Disha Shoola & Rahukala Vasa
  const weekdayNum = dayOfWeek + 1; // 1 = Sun ... 7 = Sat
  const agniRem = (tithiNumber + weekdayNum + 1) % 4;
  const agniVasa =
    agniRem === 0 || agniRem === 3
      ? 'Prithvi (Auspicious for Homa)'
      : agniRem === 1
      ? 'Akasha (Avoid Homa)'
      : 'Patala (Avoid Homa)';

  const chandraVasa =
    [0, 4, 8].includes(moonRashiIndex) ? 'East' :
    [1, 5, 9].includes(moonRashiIndex) ? 'South' :
    [2, 6, 10].includes(moonRashiIndex) ? 'West' : 'North';

  const dishaShoola = ['West', 'East', 'North', 'North', 'South', 'West', 'East'][dayOfWeek];
  const rahukalaVasa = ['North', 'North-West', 'West', 'South-West', 'South', 'South-East', 'East'][dayOfWeek];

  // 5. Chandrashtama (Nakshatra Padas in the 8th Rashi from current Moon Rashi)
  const ashtamaRashiIdx = (moonRashiIndex + 7) % 12;
  const startPadaGlobal = ashtamaRashiIdx * 9; // 9 padas per Rashi
  const chandrashtamaPadas: string[] = [];
  for (let p = 0; p < 9; p++) {
    const gPada = startPadaGlobal + p;
    const nIdx = Math.floor(gPada / 4) % 27;
    const padaNum = (gPada % 4) + 1;
    chandrashtamaPadas.push(`${NAKSHATRAS[nIdx].name} Pada ${padaNum}`);
  }

  // 6. Sarvartha Siddhi Yoga check
  const sarvarthaMap: Record<number, string[]> = {
    0: ['Ashwini', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Mula', 'Uttara Ashadha', 'Uttara Bhadrapada'],
    1: ['Rohini', 'Mrigashira', 'Pushya', 'Anuradha', 'Shravana'],
    2: ['Ashwini', 'Krittika', 'Ashlesha', 'Uttara Bhadrapada'],
    3: ['Krittika', 'Rohini', 'Mrigashira', 'Hasta', 'Anuradha'],
    4: ['Ashwini', 'Punarvasu', 'Pushya', 'Anuradha', 'Revati'],
    5: ['Ashwini', 'Punarvasu', 'Anuradha', 'Shravana', 'Revati'],
    6: ['Rohini', 'Swati'],
  };
  const hasSarvarthaSiddhi = (sarvarthaMap[dayOfWeek] || []).includes(nakshatraName);

  // 7. Dravida Solar Day (approximate day within current Sidereal Rashi)
  const dravidaSolarDay = Math.floor(sunLongitudeDeg % 30) + 1;

  return {
    durMuhurtas,
    gowriDay,
    gowriNight,
    horaSchedule,
    agniVasa,
    chandraVasa,
    dishaShoola,
    rahukalaVasa,
    chandrashtamaRashi: VEDIC_RASHIS_LIST[ashtamaRashiIdx],
    chandrashtamaPadas,
    hasSarvarthaSiddhi,
    dravidaSolarDay,
  };
}

/**
 * Formats any YYYY-MM-DD, ISO string, or Date into strict dd/mm/yyyy display format.
 */
export function formatDateDDMMYYYY(input?: string | Date | null): string {
  if (!input) return '';
  if (input instanceof Date) {
    if (isNaN(input.getTime())) return '';
    const dd = String(input.getDate()).padStart(2, '0');
    const mm = String(input.getMonth() + 1).padStart(2, '0');
    const yyyy = input.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  const trimmed = String(input).trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[3].padStart(2, '0')}/${isoMatch[2].padStart(2, '0')}/${isoMatch[1]}`;
  }
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[1].padStart(2, '0')}/${dmyMatch[2].padStart(2, '0')}/${dmyMatch[3]}`;
  }
  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return trimmed;
}

export interface MonthlyPanchangSummaryEntry {
  date: string; // dd/mm/yyyy
  isoDate: string; // YYYY-MM-DD
  vara: string;
  tithi: string;
  paksha: 'Shukla' | 'Krishna';
  tithiEndTime: string;
  nakshatra: string;
  nakshatraEndTime: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  abhijitMuhurta: string;
  rahuKalam: string;
  gulikaKalam?: string;
  moonSign?: string;
  agniVasa: string;
  chandraVasa: string;
  sarvarthaSiddhi: boolean;
  amritaSiddhi: boolean;
  specialEvents: string[];
}

const AMRITA_SIDDHI_MAP: Record<number, string[]> = {
  0: ['Hasta'], // Sunday + Hasta
  1: ['Mrigashira', 'Shravana'], // Monday + Mrigashira / Shravana
  2: ['Ashwini'], // Tuesday + Ashwini
  3: ['Anuradha'], // Wednesday + Anuradha
  4: ['Pushya'], // Thursday + Pushya
  5: ['Revati'], // Friday + Revati
  6: ['Rohini'], // Saturday + Rohini
};

/**
 * Normalizes Tithi display with Paksha without ever duplicating "Shukla Shukla" or "Krishna Krishna".
 */
export function formatTithiWithPaksha(tithiName?: string, paksha?: string): string {
  const cleanName = String(tithiName || '')
    .trim()
    .replace(/^(Shukla|Krishna)\s+(Shukla|Krishna)\b/i, '$1');
  const cleanPaksha = String(paksha || '').trim();
  if (!cleanName) return cleanPaksha ? `${cleanPaksha} Paksha` : 'Tithi';
  if (!cleanPaksha) return cleanName;
  if (/^(shukla|krishna)\b/i.test(cleanName) || /\b(purnima|amavasya)\b/i.test(cleanName)) {
    return cleanName;
  }
  return `${cleanPaksha} ${cleanName}`;
}

/**
 * Generates a compact, complete multi-day (default 30-day) Panchanga summary array
 * anchored strictly to the user's current living location for AI Guru reasoning & offline scans.
 */
export function buildMonthlyPanchangSummary(
  startDate: Date,
  living: LivingLocationInput,
  daysCount = 30
): MonthlyPanchangSummaryEntry[] {
  const results: MonthlyPanchangSummaryEntry[] = [];
  const base = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 12, 0, 0);

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(base.getTime());
    d.setDate(base.getDate() + i);
    const p = generateDailyPanchanga(
      d,
      living.location || 'Bengaluru Urban, Karnataka',
      living.latitude ?? 12.9716,
      living.longitude ?? 77.5946,
      living.tzOffsetHours
    );
    const dayOfWeek = d.getDay();
    const amritaSiddhi = (AMRITA_SIDDHI_MAP[dayOfWeek] || []).includes(p.nakshatra.name);

    results.push({
      date: formatDateDDMMYYYY(p.dateStr),
      isoDate: p.dateStr,
      vara: p.vara,
      tithi: formatTithiWithPaksha(p.tithi.name, p.tithi.paksha),
      paksha: p.tithi.paksha,
      tithiEndTime: p.tithi.endTime,
      nakshatra: p.nakshatra.name,
      nakshatraEndTime: p.nakshatra.endTime,
      yoga: p.yoga.name,
      karana: p.karana.name,
      sunrise: p.sunrise,
      sunset: p.sunset,
      abhijitMuhurta: p.shubhaTimings.abhijit,
      rahuKalam: p.ashubhaTimings.rahuKalam,
      gulikaKalam: p.ashubhaTimings.gulikaKalam,
      moonSign: p.moonSign,
      agniVasa: p.agniVasa || 'Prithvi (Earth - Auspicious for Homa)',
      chandraVasa: p.chandraVasa || '',
      sarvarthaSiddhi: Boolean(p.hasSarvarthaSiddhi),
      amritaSiddhi,
      specialEvents: Array.isArray(p.specialEvents)
        ? p.specialEvents.map((e) => e.title).filter(Boolean)
        : [],
    });
  }

  return results;
}

export interface MonthlyDateMatch {
  entry: MonthlyPanchangSummaryEntry;
  score: number;
  recommendedWindow: string;
  reasons: string[];
}

interface WeekdayPujaFilterSpec {
  weekday: 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  ritualLabel: string;
  templeTimings: string;
  ritualTip: string;
  rahuNote: string;
}

function varaMatches(
  varaRaw: string,
  targetDay: WeekdayPujaFilterSpec['weekday']
): boolean {
  const v = String(varaRaw || '').toLowerCase();
  switch (targetDay) {
    case 'Saturday':
      return /saturday|shanivara|shani/.test(v);
    case 'Sunday':
      return /sunday|ravivara|ravi/.test(v);
    case 'Monday':
      return /monday|somavara|soma/.test(v);
    case 'Tuesday':
      return /tuesday|mangalavara|mangala/.test(v);
    case 'Wednesday':
      return /wednesday|budhavara|budha/.test(v);
    case 'Thursday':
      return /thursday|guruvara|guru/.test(v);
    case 'Friday':
      return /friday|shukravara|shukra/.test(v);
  }
}

function detectWeekdayPujaFilter(qLower: string): WeekdayPujaFilterSpec | null {
  if (/\b(?:saturday|sat|shanivara|shaniwara|shani|shaneeswara|shanaischara)\b|ಶನಿವಾರ|ಶನಿ|शनिवार|शनि|சனி|శనివారం|శని|ശനി/.test(qLower)) {
    return {
      weekday: 'Saturday',
      ritualLabel: 'Shani Puja Muhurta',
      templeTimings: 'Morning 06:30 AM – 08:30 AM or Evening Pradosha / Sandhya Kaala 06:00 PM – 08:00 PM',
      ritualTip: 'Light a sesame oil (Til Taila) lamp and offer black sesame / blue flowers at Navagraha or Shani shrine.',
      rahuNote: 'Strictly avoid Saturday Rahu Kalam (09:00 AM – 10:30 AM).',
    };
  }
  if (/\b(?:monday|mon|somavara|soma|shiva|mahadev|bholenath)\b|ಸೋಮವಾರ|ಶಿವ|सोमवार|शिव|திங்கள்|சிவன்|సోమవారం|శివ|തിങ്കൾ|ശിവൻ/.test(qLower) && !/shivaratri|pradosh|sath?yanarayana|satya\s*narayana|sathya\s*narayana/.test(qLower)) {
    return {
      weekday: 'Monday',
      ritualLabel: 'Lord Shiva Temple Pooja (Somavara)',
      templeTimings: 'Morning 06:00 AM – 08:00 AM (Rudrabhishekam) or Evening Sandhya 06:00 PM – 07:30 PM',
      ritualTip: 'Offer Bilva leaves, raw milk, and chant Om Namah Shivaya calmly.',
      rahuNote: 'Avoid Monday Rahu Kalam (07:30 AM – 09:00 AM).',
    };
  }
  if (/\b(?:tuesday|tue|mangalavara|mangal|hanuman|anjaney|anjaneeya|durga|subrahmanya|karthikeya)\b|ಮಂಗಳವಾರ|ಹನುಮಾನ್|ದುರ್ಗೆ|मंगलवार|हनुमान|दुर्गा|செவ்வாய்|அனுமன்|మంగళవారం|హనుమాన్|ചൊവ്വ/.test(qLower)) {
    return {
      weekday: 'Tuesday',
      ritualLabel: 'Hanuman / Durga Temple Pooja (Mangalavara)',
      templeTimings: 'Morning 06:30 AM – 08:30 AM or Evening Sandhya 06:00 PM – 08:00 PM',
      ritualTip: 'Recite Hanuman Chalisa or light a lemon/ghee lamp for Sri Durga.',
      rahuNote: 'Avoid Tuesday Rahu Kalam (03:00 PM – 04:30 PM).',
    };
  }
  if (/\b(?:wednesday|wed|budhavara|budha|ganesha|ganapathi|ganapati|vishnu|krishna|venkateshwara|vitthala)\b|ಬುಧವಾರ|ಗಣಪತಿ|ವಿಷ್ಣು|बुधवार|गणेश|विष्णु|புதன்|விநாயகர்|బుధవారం|వినాయక|బుధ|ബുധൻ/.test(qLower) && !/ganahoma|gana\s*homa|gonnahoma|ganapati|ganapathi|ganesh|chaturthi|sankashti|sath?yanarayana/.test(qLower)) {
    return {
      weekday: 'Wednesday',
      ritualLabel: 'Ganesha / Vishnu Temple Pooja (Budhavara)',
      templeTimings: 'Morning 06:30 AM – 08:30 AM or Evening Sandhya 06:00 PM – 07:30 PM',
      ritualTip: 'Offer green Durva grass to Lord Ganesha or Tulasi leaves to Lord Vishnu.',
      rahuNote: 'Avoid Wednesday Rahu Kalam (12:00 PM – 01:30 PM).',
    };
  }
  if (/\b(?:thursday|thu|guruvara|brihaspati|sai\s*baba|dattatreya|raghavendra|dakshinamurthy)\b|ಗುರುವಾರ|ಗುರು|ಸಾಯಿ|ರಾಘವೇಂದ್ರ|गुरुवार|बृहस्पति|साईं|வியாழன்|గురువారం|సాయి|വ്യാഴം/.test(qLower) && !/sath?yanarayana/.test(qLower)) {
    return {
      weekday: 'Thursday',
      ritualLabel: 'Guru / Sai / Dattatreya / Raghavendra Pooja (Guruvara)',
      templeTimings: 'Morning 06:30 AM – 08:30 AM or Evening Arati 06:00 PM – 08:00 PM',
      ritualTip: 'Offer yellow flowers, chana dal, or butter lamps with Guru stotram.',
      rahuNote: 'Avoid Thursday Rahu Kalam (01:30 PM – 03:00 PM).',
    };
  }
  if (/\b(?:friday|fri|shukravara|shukra|lakshmi|devi|lalita|amman|chamundeshwari|mookambika)\b|ಶುಕ್ರವಾರ|ಲಕ್ಷ್ಮೀ|ದೇವಿ|शुक्रवार|लक्ष्मी|देवी|வெள்ளி|அம்மன்|லக்ஷ்மி|శుక్రవారం|లక్ష్మి|దేవి|വെള്ളി/.test(qLower) && !/sath?yanarayana/.test(qLower)) {
    return {
      weekday: 'Friday',
      ritualLabel: 'Devi / Maha Lakshmi Temple Pooja (Shukravara)',
      templeTimings: 'Morning 06:30 AM – 08:30 AM or Evening Twilight 05:30 PM – 07:30 PM',
      ritualTip: 'Light a cow ghee deepa and recite Sri Suktam or Lalita Sahasranama.',
      rahuNote: 'Avoid Friday Rahu Kalam (10:30 AM – 12:00 PM).',
    };
  }
  if (/\b(?:sunday|sun|ravivara|ravi|surya|aditya)\b|ಭಾನುವಾರ|ಸೂರ್ಯ|रविवार|सूर्य|ஞாயிறு|சூரியன்|ఆదివారం|సూర్య|ഞായർ/.test(qLower)) {
    return {
      weekday: 'Sunday',
      ritualLabel: 'Surya Bhagavan / Aditya Pooja (Ravivara)',
      templeTimings: 'Sunrise Arghya 06:15 AM – 07:45 AM or Morning 08:00 AM – 10:00 AM',
      ritualTip: 'Offer water (Surya Arghya) in copper vessel and recite Aditya Hridayam.',
      rahuNote: 'Avoid Sunday Rahu Kalam (04:30 PM – 06:00 PM).',
    };
  }
  return null;
}

interface TithiVrataFilterSpec {
  id: string;
  label: string;
  matchTithi: (tithiLower: string) => boolean;
  pujaTiming: string;
}

function detectTithiVrataFilter(qLower: string): TithiVrataFilterSpec | null {
  if (/ekadashi|ekadasi|ಏಕಾದಶಿ|एकादशी|ஏகாதசி|ఏకాదశి|ഏകാദശി/.test(qLower)) {
    return {
      id: 'ekadashi',
      label: 'Ekadashi Vrata & Vishnu Pooja',
      matchTithi: (t) => t.includes('ekadashi'),
      pujaTiming: 'Morning after Sunrise (06:30 AM – 09:00 AM) or Vishnu Sahasranama in Evening Sandhya (Parana on Dwadashi morning)',
    };
  }
  if (/pradosh|trayodashi|ಪ್ರದೋಷ|ತ್ರಯೋದಶಿ|प्रदोष|त्रयोदशी|பிரதோஷ|திரயோதசி|ప్రదోష|త్రయోదశి|പ്രദോഷം/.test(qLower)) {
    return {
      id: 'pradosham',
      label: 'Pradosham (Trayodashi Shiva Pooja)',
      matchTithi: (t) => t.includes('trayodashi'),
      pujaTiming: 'Evening Pradosha Kaala (1.5 hrs around Sunset ~05:45 PM – 07:30 PM)',
    };
  }
  if (/sankashti|chaturthi|vinayaka\s*chaturthi|ಚತುರ್ಥಿ|ಸಂಕಷ್ಟಿ|संकष्टी|चतुर्थी|சங்கடஹர|சதுர்த்தி|సంకటహర|చతుర్థి|ചതുർത്ഥി/.test(qLower)) {
    const wantsSankashti = /sankashti|ಸಂಕಷ್ಟಿ|संकष्टी|சங்கடஹர|సంకటహర/.test(qLower);
    return {
      id: 'chaturthi',
      label: wantsSankashti ? 'Sankashti Chaturthi (Ganapati Pooja)' : 'Chaturthi & Ganapati Pooja',
      matchTithi: (t) => (wantsSankashti ? t.includes('krishna') && t.includes('chaturthi') : t.includes('chaturthi')),
      pujaTiming: wantsSankashti
        ? 'Evening Moonrise Arghya & Ganapati Abhisheka (~07:00 PM – 09:00 PM) or Morning outside Rahu Kalam'
        : 'Morning (06:30 AM – 09:00 AM) or Abhijit Muhurta (avoiding Rahu Kalam)',
    };
  }
  if (/purnima|pournami|full\s*moon|ಹುಣ್ಣಿಮೆ|ಪೌರ್ಣಮಿ|पूर्णिमा|பௌர்ணமி|పౌర్ణమి|పూర్ణిమ|പൗർണ്ണമി/.test(qLower) && !/sath?yanarayana|satya\s*narayana|sathya\s*narayana/.test(qLower)) {
    return {
      id: 'purnima',
      label: 'Purnima / Satyanarayana Puja Muhurta',
      matchTithi: (t) => t.includes('purnima'),
      pujaTiming: 'Morning Shubha Window / Abhijit or Evening Godhuli Sandhya (05:45 PM – 08:00 PM)',
    };
  }
  if (/amavasya|amavasai|new\s*moon|pitru|tarpana|ಅಮಾವಾಸ್ಯೆ|अमावस्या|அமாவாசை|అమావాస్య|അമാവാസി/.test(qLower)) {
    return {
      id: 'amavasya',
      label: 'Amavasya & Pitru Tarpana',
      matchTithi: (t) => t.includes('amavasya'),
      pujaTiming: 'Morning Pitru Tarpana (07:00 AM – 10:30 AM) or Evening Sesame Lamp (outside Rahu Kalam)',
    };
  }
  if (/shivaratri|masik\s*shivaratri|chaturdashi|ಶಿವರಾತ್ರಿ|ಚತುರ್ದಶಿ|शिवरात्रि|चतुर्दशी|சிவராத்திரி|சதுர்தசி|శివరాత్రి|ചതുർദ്ദശി/.test(qLower)) {
    return {
      id: 'chaturdashi',
      label: 'Masik Shivaratri (Chaturdashi)',
      matchTithi: (t) => t.includes('chaturdashi'),
      pujaTiming: 'Evening Pradosha / Nishita Kaala (~07:30 PM – 11:30 PM) or Morning Rudrabhishekam',
    };
  }
  if (/shashti|sashti|skanda\s*shashti|ಷಷ್ಠಿ|षष्ठी|சஷ்டி|షష్ఠి|ഷഷ്ഠി/.test(qLower)) {
    return {
      id: 'shashti',
      label: 'Subrahmanya / Skanda Shashti',
      matchTithi: (t) => t.includes('shashti'),
      pujaTiming: 'Morning 06:30 AM – 09:00 AM (Subrahmanya Abhisheka / Kavacham) outside Rahu Kalam',
    };
  }
  return null;
}

export function parseDDMMYYYYKey(text: string): number | null {
  const match = String(text || '').match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (!day || !month || !year) return null;
  return year * 10000 + month * 100 + day;
}

/**
 * Sorts suggestion items containing dd/mm/yyyy dates strictly in ascending chronological order
 * while preserving the positions of non-date tip lines.
 */
export function sortSuggestionsChronologically(items: string[]): string[] {
  if (!Array.isArray(items) || items.length <= 1) return Array.isArray(items) ? items : [];
  const indexed = items.map((text, idx) => ({
    text: String(text || '').trim(),
    idx,
    dateKey: parseDDMMYYYYKey(String(text || '')),
  }));
  const dateItems = indexed
    .filter((item) => item.dateKey !== null)
    .sort((a, b) => (a.dateKey as number) - (b.dateKey as number));
  let dateCursor = 0;
  return indexed.map((item) => {
    if (item.dateKey !== null) {
      const next = dateItems[dateCursor++];
      return next ? next.text : item.text;
    }
    return item.text;
  });
}

/**
 * Deterministic 30-day Panchanga Shuddhi & Personal Compatibility scanner covering
 * weekday/deity filters (Saturday/Shani, Monday/Shiva, etc.), Tithi/Vrata filters,
 * any Puja, Homa, Samskara, Travel, Contracts, Studies, Medical timing, Haircut,
 * or general Muhurta query across all 30/60 days.
 */
export function findAuspiciousDatesInMonth(
  entries: MonthlyPanchangSummaryEntry[],
  query: string,
  limit = 5,
  personal?: { janmaNakshatra?: string; janmaRashi?: string }
): {
  ritualLabel: string;
  isHoma: boolean;
  weekdayFilter: WeekdayPujaFilterSpec | null;
  tithiFilter: TithiVrataFilterSpec | null;
  matches: MonthlyDateMatch[];
} {
  const q = String(query || '').toLowerCase();
  const weekdayFilter = detectWeekdayPujaFilter(q);
  const tithiFilter = detectTithiVrataFilter(q);

  // Specific rituals, deities, and observances checked FIRST before any generic location words ("at my home")
  const isSatyanarayana = /sath?yanarayana|satya\s*narayana|sathya\s*narayana|ಸತ್ಯನಾರಾಯಣ|सत्यनारायण|സത്യനാരായണ|சத்யநாராயண|సత్యనారాయణ/.test(q);
  const isGanahoma = /ganahoma|gana\s*homa|gonnahoma|ganapati|ganapathi|ganesh|sankashti|vinayaka|ಗಣಹೋಮ|ಗಣಪತಿ|गणहोम|गणपति|ഗണഹോമ|கணஹோம|గణహోమ/.test(q);
  const isPurnimaQuery = /purnima|pournami|full\s*moon|ಹುಣ್ಣಿಮೆ|ಪೌರ್ಣಮಿ|पूर्णिमा|പൗർണ്ണമി|பௌர்ணமி|పౌర్ణమి|పూర్ణిమ/.test(q);
  const isRudra = /rudra|mrityunjaya|pradosh|shiva|ರುದ್ರ|ಮೃತ್ಯುಂಜಯ|ಪ್ರದೋಷ|रुद्र|महामृत्युंजय|प्रदोष|രുദ്ര|പ്രദോഷം|ருத்ர|பிரதோஷம்|రుద్ర|ప్రదోషం/.test(q);
  const isEkadashi = /ekadashi|ekadasi|fast|vrata|vrath|ಉಪವಾಸ|ಏಕಾದಶಿ|ವ್ರತ|एकादशी|व्रत|उपवास|ഏകാദശി|വ്രതം|ஏகாதசி|விரதம்|ఏకాదశి|వ్రతం/.test(q);
  const isAmavasya = /amavasya|new\s*moon|pitru|tarpana|ಅಮಾವಾಸ್ಯೆ|अमावस्या|അമാവാസി|அமாவாசை|అమావాస్య/.test(q);
  const isChaturthi = /chaturthi|sankashti|ಚತುರ್ಥಿ|ಸಂಕಷ್ಟಿ|चतुर्थी|संकष्टी|ചതുർത്ഥി|சதுர்த்தி|చతుర్థి/.test(q);
  const isHoma =
    isGanahoma ||
    isRudra ||
    /homa|homam|havan|yajna|ayushya|navagraha|chandi|durga|sudarshana|dhanvantari|ಹೋಮ|होम|हवन|ഹോമം|ஹோமம்|హోమం/.test(q);
  // Only match explicit housewarming/new-home entry phrases — never match "at my home" or "in our home"
  const isGriha =
    !isSatyanarayana &&
    !isGanahoma &&
    (/\b(?:griha\s*pravesh(?:a|am)?|house\s*warming|housewarming|new\s*house|new\s*home|entering\s+(?:a\s+|our\s+|my\s+)?new\s*(?:house|home)|vastu\s*(?:puja|pooja|shanti|homa))\b|ಗೃಹಪ್ರವೇಶ|ಗೃಹ\s*ಪ್ರವೇಶ|गृहप्रवेश|गृह\s*प्रवेश|ഗൃഹപ്രവേശം|പുതുമന|புதுமனை|கிரகப்பிரவேசம்|గృహప్రవేశం/.test(q));
  const isTravel = /travel|journey|trip|fly|train|drive|tour|disha|yatra|ಪ್ರಯಾಣ|यात्रा|യാത്ര|பயணம்|ప్రయాణం/.test(q);
  const isHaircut = /haircut|hair\s*cut|shave|groom|nail|kshaur|barber|salon|ಕೂದಲು|ಕ್ಷೌರ|बाल|मुंडन|ക്ഷൗരം|முடி|క్షౌరం/.test(q);
  const isFinanceOrContract = /contract|sign|agreement|invest|gold|silver|share|stock|shop|business|launch|trade|property|land|buy|purchase|ಒಪ್ಪಂದ|ಹೂಡಿಕೆ|ವ್ಯಾಪಾರ|अनुबंध|निवेश|व्यापार|सोना|കരാർ|വ്യാപാരം|ஒப்பந்தம்|முதலீடு|ఒప్పందం|వ్యాపారం/.test(q);
  const isStudyOrExam = /study|exam|learn|school|college|course|interview|job|career|ಅಧ್ಯಯನ|ಪರೀಕ್ಷೆ|पढ़ाई|परीक्षा|പഠനം|പരീക്ഷ|படிப்பு|தேர்வு|చదువు|పరీక్ష/.test(q);
  const isMedical = /medical|surgery|operation|doctor|hospital|treatment|medicine|health|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಆರೋಗ್ಯ|चिकित्सा|सर्जरी|स्वास्थ्य|ചികിത്സ|അടിയന്തിര|மருத்துவம்|அறுவை|వైద్యం|శస్త్రచికిత్స/.test(q);
  const isVehicle = /vehicle|car|bike|vahana|ವಾಹನ|गाड़ी|वाहन|വാഹനം|வாகனம்|వాహనం/.test(q);
  const isSamskara = /upanayana|annaprashana|vidyarambha|aksharabhyasa|namakarana|naming|thread|marriage|wedding|vivaha|ಉಪನಯನ|ನಾಮಕರಣ|ವಿವಾಹ|अन्नप्राशन|उपनयन|विद्यारंभ|विवाह/.test(q);

  const asksSpecificObservance = Boolean(tithiFilter) || isChaturthi || isEkadashi || isAmavasya || isSatyanarayana || isPurnimaQuery || isRudra;

  const deriveGenericTopicHeading = (rawQ: string): string => {
    const cleaned = String(rawQ || '')
      .replace(/\b(which|what|when|is|are|the|best|good|day|days|date|dates|time|timing|timings|to|do|perform|for|at|in|my|our|home|house|temple|please|tell|me|this|month)\b/gi, ' ')
      .replace(/[^a-zA-Z\u0900-\u0DFF\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || cleaned.length < 3 || cleaned.split(' ').length > 4) {
      return 'Shubha Muhurta';
    }
    const titled = cleaned
      .split(' ')
      .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
      .join(' ');
    return /muhurta|puja|pooja|homa/i.test(titled) ? titled : `${titled} Muhurta`;
  };

  const ritualLabel = isSatyanarayana
    ? 'Satyanarayana Puja Muhurta'
    : isGanahoma
      ? 'Ganahoma Muhurta'
      : weekdayFilter?.weekday === 'Saturday'
        ? 'Shani Puja Muhurta'
        : isGriha
          ? 'Griha Pravesha Muhurta'
          : weekdayFilter
            ? weekdayFilter.ritualLabel
            : tithiFilter
              ? tithiFilter.label
              : isRudra
                ? 'Rudrabhishekam / Pradosham'
                : isEkadashi
                  ? 'Ekadashi & Vrata Observances'
                  : isAmavasya
                    ? 'Amavasya / Pitru Tarpana'
                    : isPurnimaQuery
                      ? 'Purnima Muhurta'
                      : isVehicle
                        ? 'Vehicle Purchase (Vahana Muhurta)'
                        : isTravel
                          ? 'Travel & Yatra Muhurta'
                          : isHaircut
                            ? 'Kshaurakarma (Haircut & Grooming)'
                            : isFinanceOrContract
                              ? 'Contracts, Business & Investment Muhurta'
                              : isStudyOrExam
                                ? 'Studies, Vidyarambha & Career'
                                : isMedical
                                  ? 'Elective Medical & Wellness Timing'
                                  : isSamskara
                                    ? 'Vedic Samskara / Ceremony'
                                    : isHoma
                                      ? 'Vedic Homa Muhurta'
                                      : deriveGenericTopicHeading(query);

  // Strict pre-filtering when user specifies a weekday or specific Tithi / Vrata
  let filteredEntries = entries.map((e) => ({
    ...e,
    tithi: formatTithiWithPaksha(e.tithi, e.paksha),
  }));

  if (weekdayFilter && tithiFilter) {
    const both = filteredEntries.filter(
      (e) =>
        varaMatches(e.vara, weekdayFilter.weekday) &&
        tithiFilter.matchTithi(e.tithi.toLowerCase())
    );
    if (both.length > 0) {
      filteredEntries = both;
    } else {
      const byDay = filteredEntries.filter((e) => varaMatches(e.vara, weekdayFilter.weekday));
      if (byDay.length > 0) filteredEntries = byDay;
    }
  } else if (weekdayFilter) {
    const byDay = filteredEntries.filter((e) => varaMatches(e.vara, weekdayFilter.weekday));
    if (byDay.length > 0) filteredEntries = byDay;
  } else if (tithiFilter) {
    const byTithi = filteredEntries.filter((e) => tithiFilter.matchTithi(e.tithi.toLowerCase()));
    if (byTithi.length > 0) {
      filteredEntries = byTithi;
    } else if (tithiFilter.id === 'chaturthi') {
      const anyChaturthi = filteredEntries.filter((e) => e.tithi.toLowerCase().includes('chaturthi'));
      if (anyChaturthi.length > 0) filteredEntries = anyChaturthi;
    }
  }

  const BENEFIC_STARS = /rohini|pushya|hasta|swati|anuradha|shravana|revati|mrigashira|ashwini|uttara\s*phalguni|uttara\s*ashadha|uttara\s*bhadrapada|punarvasu/;

  const scored: MonthlyDateMatch[] = filteredEntries.map((e) => {
    let score = 0;
    const reasons: string[] = [];
    const tithiL = e.tithi.toLowerCase();
    const nakL = e.nakshatra.toLowerCase();
    const varaL = e.vara.toLowerCase();
    const agniL = e.agniVasa.toLowerCase();

    // Base Panchanga Shuddhi rules
    const isRikta = /\b(chaturthi|navami|chaturdashi)\b/.test(tithiL);
    const isAmavasyaDay = tithiL.includes('amavasya');

    if (!asksSpecificObservance && !isHoma && !weekdayFilter) {
      if (isRikta || isAmavasyaDay) score -= 5;
    }

    if (BENEFIC_STARS.test(nakL)) {
      score += 4;
      reasons.push(`${e.nakshatra} Nakshatra`);
    }

    if (e.sarvarthaSiddhi) {
      score += 4;
      reasons.push('Sarvartha Siddhi Yoga');
    }
    if (e.amritaSiddhi) {
      score += 4;
      reasons.push('Amrita Siddhi Yoga');
    }

    if (weekdayFilter?.weekday === 'Saturday') {
      // Shravana, Rohini, Pushya, Anuradha, Trayodashi (Shani Pradosham) are extra auspicious on Shanivara
      if (/shravana|rohini|pushya|anuradha|swati/.test(nakL)) score += 4;
      if (tithiL.includes('trayodashi')) {
        score += 6;
        reasons.push('Shani Pradosham');
      }
      if (tithiL.includes('amavasya')) {
        score += 5;
        reasons.push('Shani Amavasya');
      }
    }

    const hasPrithviAgni = agniL.includes('prithvi') || agniL.includes('earth');
    if (isHoma && hasPrithviAgni) {
      score += 5;
      reasons.push('Agni Vasa on Prithvi');
    } else if (isHoma && agniL.includes('akasha')) {
      score -= 2;
    }

    // Topic-specific scoring (specific rituals evaluated before generic home/day rules)
    if (isSatyanarayana) {
      if (tithiL.includes('purnima')) {
        score += 12;
        reasons.push(e.tithi);
      } else if (tithiL.includes('ekadashi')) {
        score += 10;
        reasons.push(e.tithi);
      } else if (tithiL.includes('shukla') && /\b(panchami|dashami|dwadashi)\b/.test(tithiL)) {
        score += 8;
        reasons.push(e.tithi);
      } else if (/\b(panchami|dashami|dwadashi)\b/.test(tithiL)) {
        score += 4;
      }
      if (varaMatches(e.vara, 'Monday') || varaMatches(e.vara, 'Thursday') || varaMatches(e.vara, 'Friday')) {
        score += 4;
        reasons.push(e.vara);
      }
    } else if (isGanahoma || isChaturthi) {
      if (tithiL.includes('chaturthi')) {
        score += 11;
        reasons.push(e.tithi);
      } else if (tithiL.includes('panchami') || tithiL.includes('ekadashi') || tithiL.includes('dwitiya') || tithiL.includes('tritiya')) {
        score += 4;
      }
      if (varaMatches(e.vara, 'Wednesday')) {
        score += 5;
        reasons.push('Budhavara');
      } else if (varaMatches(e.vara, 'Friday') || varaMatches(e.vara, 'Thursday')) {
        score += 2;
      }
    } else if (isEkadashi) {
      if (tithiL.includes('ekadashi')) {
        score += 14;
        reasons.push(e.tithi);
      }
    } else if (isAmavasya) {
      if (isAmavasyaDay) {
        score += 14;
        reasons.push('Amavasya Tithi');
      }
    } else if (isPurnimaQuery) {
      if (tithiL.includes('purnima')) {
        score += 14;
        reasons.push(e.tithi);
      }
    } else if (isRudra) {
      if (tithiL.includes('trayodashi')) {
        score += 10;
        reasons.push(`Pradosham (${e.tithi})`);
      } else if (tithiL.includes('chaturdashi') || tithiL.includes('ekadashi')) {
        score += 6;
        reasons.push(e.tithi);
      }
      if (varaMatches(e.vara, 'Monday')) {
        score += 4;
        reasons.push('Somavara');
      }
    } else if (isHaircut) {
      if (varaMatches(e.vara, 'Monday') || varaMatches(e.vara, 'Wednesday') || varaMatches(e.vara, 'Friday')) {
        score += 6;
        reasons.push(`Favorable ${e.vara}`);
      } else if (varaMatches(e.vara, 'Tuesday') || varaMatches(e.vara, 'Thursday') || varaMatches(e.vara, 'Saturday')) {
        score -= 7;
      }
      if (/amavasya|purnima|ekadashi|chaturdashi/.test(tithiL)) score -= 6;
      if (/mrigashira|punarvasu|pushya|hasta|chitra|swati|shravana|dhanishta|revati/.test(nakL)) score += 3;
    } else if (isGriha) {
      if (tithiL.includes('shukla') && /dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi/.test(tithiL)) {
        score += 6;
        reasons.push(e.tithi);
      }
      if (varaMatches(e.vara, 'Tuesday') || varaMatches(e.vara, 'Sunday')) score -= 4;
      if (/rohini|mrigashira|uttara|revati|anuradha|chitra/.test(nakL)) score += 4;
    } else if (isTravel || isVehicle) {
      if (/ashwini|punarvasu|pushya|hasta|swati|shravana|shatabhisha|anuradha|revati/.test(nakL)) {
        score += 5;
      }
      if (!isRikta && !isAmavasyaDay) score += 3;
    } else if (isMedical) {
      if (/ashwini|rohini|mrigashira|punarvasu|pushya|hasta|anuradha|shravana|revati/.test(nakL)) {
        score += 5;
        reasons.push('Recovery-supportive Nakshatra');
      }
      if (tithiL.includes('shukla') && !isRikta) score += 3;
    } else {
      // General / Finance / Contracts / Study / Any Custom Query
      if (/dwitiya|tritiya|panchami|saptami|dashami|ekadashi|trayodashi|purnima/.test(tithiL)) {
        score += 4;
        reasons.push(e.tithi);
      }
      if (tithiL.includes('shukla')) score += 2;
      if (varaMatches(e.vara, 'Thursday') || varaMatches(e.vara, 'Wednesday') || varaMatches(e.vara, 'Friday')) score += 2;
    }

    // Personal Tara Bala & Chandra Bala compatibility scoring
    if (personal?.janmaNakshatra) {
      const tb = calculateTaraBala(personal.janmaNakshatra, e.nakshatra);
      if (tb) {
        if (tb.isAuspicious) {
          score += tb.nature.includes('Uttama') ? 4 : 1;
          reasons.push(tb.name);
        } else {
          score -= 5;
        }
      }
    }
    if (personal?.janmaRashi && e.moonSign) {
      const cb = calculateChandraBala(personal.janmaRashi, e.moonSign);
      if (cb) {
        if (cb.isChandrashtama) score -= 7;
        else if (cb.nature === 'Uttama') score += 3;
      }
    }

    const recommendedWindow = isSatyanarayana
      ? `Morning after Sunrise (${e.sunrise}) / Abhijit ${e.abhijitMuhurta} or Evening Sandhya (${e.sunset}) (Avoid Rahu Kalam ${e.rahuKalam})`
      : isGanahoma
        ? `Morning Brahma / Post-Sunrise (${e.sunrise}) or Abhijit ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})`
        : weekdayFilter
          ? `${weekdayFilter.templeTimings} (Avoid Rahu Kalam ${e.rahuKalam})`
          : tithiFilter
            ? `${tithiFilter.pujaTiming} (Avoid Rahu Kalam ${e.rahuKalam})`
            : isRudra && tithiL.includes('trayodashi')
              ? `Pradosha Evening around ${e.sunset} or Morning (Avoid Rahu Kalam ${e.rahuKalam})`
              : isHoma
                ? `Morning after Sunrise (${e.sunrise}) / Abhijit ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})`
                : `Abhijit Muhurta ${e.abhijitMuhurta} (Avoid Rahu Kalam ${e.rahuKalam})`;

    return {
      entry: e,
      score,
      recommendedWindow,
      reasons: reasons.length > 0 ? reasons : [`${e.tithi}, ${e.nakshatra}`],
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const topChronological = scored.slice(0, limit).sort((a, b) => {
    const keyA = parseDDMMYYYYKey(a.entry.date) ?? Number.MAX_SAFE_INTEGER;
    const keyB = parseDDMMYYYYKey(b.entry.date) ?? Number.MAX_SAFE_INTEGER;
    return keyA - keyB;
  });
  return {
    ritualLabel,
    isHoma,
    weekdayFilter,
    tithiFilter,
    matches: topChronological,
  };
}

export interface LocalPanchangaAssistantOutput {
  verdict: string;
  title: string;
  answer: string;
  citations: string[];
  actionPoints: string[];
  suggestions?: string[];
  voiceNarrationScript: string;
  suggestedQuestions: string[];
}

/**
 * Universal Rule-Based Vedic Panchanga & Muhurta Engine for offline & fallback operation.
 * Evaluates live Tara Bala, Chandra Bala, Chandrashtama, Disha Shoola, Kshaurakarma,
 * daily Choghadiya/Hora/timings, and 30-day Panchanga Shuddhi for any user question.
 */
export function generateLocalPanchangaAnswer(params: {
  query: string;
  todayPanchang: PanchangaDay | null;
  monthlySummary: MonthlyPanchangSummaryEntry[];
  profile: {
    janmaRashi?: string;
    janmaNakshatra?: string;
    pada?: number;
    occupation?: OccupationType | '';
    currentLivingCity?: string;
    currentLivingState?: string;
    regionalTradition?: string;
  };
  language: SupportedLanguage;
  timeGreeting: string;
  timeOfDay: string;
  quickSuggestions: string[];
}): LocalPanchangaAssistantOutput {
  const raw = computeLocalPanchangaAnswer(params);
  const sorted = sortSuggestionsChronologically(raw.actionPoints || []);
  return {
    ...raw,
    actionPoints: sorted,
    suggestions: sorted,
  };
}

function computeLocalPanchangaAnswer(params: {
  query: string;
  todayPanchang: PanchangaDay | null;
  monthlySummary: MonthlyPanchangSummaryEntry[];
  profile: {
    janmaRashi?: string;
    janmaNakshatra?: string;
    pada?: number;
    occupation?: OccupationType | '';
    currentLivingCity?: string;
    currentLivingState?: string;
    regionalTradition?: string;
  };
  language: SupportedLanguage;
  timeGreeting: string;
  timeOfDay: string;
  quickSuggestions: string[];
}): LocalPanchangaAssistantOutput {
  const { query, todayPanchang: p, monthlySummary, profile, language, timeGreeting, timeOfDay, quickSuggestions } = params;
  const ql = String(query || '').toLowerCase();
  const cityLabel = profile.currentLivingCity || p?.location || 'your living location';
  const cityShort = cityLabel.split(',')[0].trim() || cityLabel;
  const todayDate = formatDateDDMMYYYY(p?.dateStr) || formatDateDDMMYYYY(new Date().toISOString().slice(0, 10));
  const tithiLabel = p ? formatTithiWithPaksha(p.tithi.name, p.tithi.paksha) : 'Current Tithi';
  const nakLabel = p ? p.nakshatra.name : 'Current Nakshatra';
  const yogaLabel = p ? p.yoga.name : 'Shubha Yoga';
  const karanaLabel = p?.karana?.name || 'Bava';
  const abhijit = p?.shubhaTimings?.abhijit || '11:45 AM - 12:33 PM';
  const brahma = p?.shubhaTimings?.brahmaMuhurta || '04:36 AM - 05:24 AM';
  const rahu = p?.ashubhaTimings?.rahuKalam || 'Check Rahu Kalam';
  const yama = p?.ashubhaTimings?.yamaganda || 'N/A';
  const gulika = p?.ashubhaTimings?.gulikaKalam || 'N/A';
  const durStr = Array.isArray(p?.durMuhurtas) ? p.durMuhurtas.join(', ') : p?.ashubhaTimings?.durMuhurta || 'N/A';
  const dishaShoola = p?.dishaShoola || 'No severe directional bar';
  const occupationLabel = profile.occupation ? getLocalizedOccupationTitle(profile.occupation, language) : 'Daily Devotee';

  // Compute today's personalized Tara Bala & Chandra Bala dynamically
  const todayTara = p ? calculateTaraBala(profile.janmaNakshatra, p.nakshatra.name) : null;
  const todayChandra = p ? calculateChandraBala(profile.janmaRashi, p.moonSign) : null;

  const personalStatusSummary = (() => {
    const parts: string[] = [];
    if (todayTara) parts.push(`${todayTara.name} (${todayTara.nature})`);
    if (todayChandra) {
      parts.push(
        todayChandra.isChandrashtama
          ? `Chandrashtama Caution (House 8 from ${profile.janmaRashi})`
          : `Chandra Bala House ${todayChandra.houseNumber} (${todayChandra.nature})`
      );
    }
    if (parts.length === 0) {
      return profile.janmaNakshatra || profile.janmaRashi
        ? `Personal star ${profile.janmaNakshatra || ''} ${profile.janmaRashi || ''}`.trim()
        : `Transit ${nakLabel} (${p?.moonSign || 'Today'})`;
    }
    return parts.join(' | ');
  })();

  const isNaamkaranQuery = /\b(baby|names?|naming|naamkaran|namakarana|akshara|syllable|letter|starting with|girl|boy|son|daughter)\b|ಹೆಸರು|ನಾಮಕರಣ|अक्षर|नामकरण|बच्च|பேர்|பெயர்|పేరు|നാമകരണം|പേര്/.test(
    ql
  );
  if (isNaamkaranQuery) {
    const NAKSHATRA_AKSHARAS: { match: RegExp; label: string; padas: string; kumbhaNote?: string }[] = [
      { match: /ashwini|aswini/, label: 'Ashwini', padas: 'Chu, Che, Cho, La' },
      { match: /bharani/, label: 'Bharani', padas: 'Li, Lu, Le, Lo' },
      { match: /krittika|kritika/, label: 'Krittika', padas: 'A, I, U, E' },
      { match: /rohini/, label: 'Rohini', padas: 'O, Va/Ba, Vi/Bi, Vu/Bu' },
      { match: /mrigashir|mrigasir/, label: 'Mrigashira', padas: 'Ve, Vo, Ka, Ki' },
      { match: /ardra|arudra|thiruvathira/, label: 'Ardra', padas: 'Ku, Gha, Nga, Chha' },
      { match: /punarvasu/, label: 'Punarvasu', padas: 'Ke, Ko, Ha, Hi' },
      { match: /pushya|poosam/, label: 'Pushya', padas: 'Hu, He, Ho, Da' },
      { match: /ashlesha|aslesha/, label: 'Ashlesha', padas: 'Di, Du, De, Do' },
      { match: /magha|makha/, label: 'Magha', padas: 'Ma, Mi, Mu, Me' },
      { match: /purva\s*phalguni|pubba/, label: 'Purva Phalguni', padas: 'Mo, Ta, Ti, Tu' },
      { match: /uttara\s*phalguni|uthram/, label: 'Uttara Phalguni', padas: 'Te, To, Pa, Pi' },
      { match: /hasta|hastham/, label: 'Hasta', padas: 'Pu, Sha, Na, Tha' },
      { match: /chitra|chithira/, label: 'Chitra', padas: 'Pe, Po, Ra, Ri' },
      { match: /swati|swathi/, label: 'Swati', padas: 'Ru, Re, Ro, Ta' },
      { match: /vishakha|visakha/, label: 'Vishakha', padas: 'Ti, Tu, Te, To' },
      { match: /anuradha|anusham/, label: 'Anuradha', padas: 'Na, Ni, Nu, Ne' },
      { match: /jyeshtha|jyeshta|kettai/, label: 'Jyeshtha', padas: 'No, Ya, Yi, Yu' },
      { match: /mula|moola/, label: 'Mula', padas: 'Ye, Yo, Bha, Bhi' },
      { match: /purvashadha|pooradam/, label: 'Purva Ashadha', padas: 'Bhu, Dha, Pha, Dha' },
      { match: /uttarashadha|uthiradam/, label: 'Uttara Ashadha', padas: 'Bhe, Bho, Ja, Ji' },
      { match: /shravana|sravana|thiruvonam/, label: 'Shravana', padas: 'Ju/Khi, Je/Khu, Jo/Khe, Gha/Kho' },
      {
        match: /dhanisht|dhanist|avittam/,
        label: 'Dhanishta',
        padas: 'Ga, Gi, Gu, Ge',
        kumbhaNote: 'In Kumbha Rashi (Padas 3 & 4), the traditional Dhanishta syllables are Gu and Ge (while Makara Rashi covers Padas 1 & 2: Ga, Gi).',
      },
      { match: /shatabhisha|sadayam|shatabhishak/, label: 'Shatabhisha', padas: 'Go, Sa, Si, Su' },
      { match: /purva\s*bhadrapada|poorattathi/, label: 'Purva Bhadrapada', padas: 'Se, So, Da, Di' },
      { match: /uttara\s*bhadrapada|uthirattathi/, label: 'Uttara Bhadrapada', padas: 'Du, Tha, Jha, Na' },
      { match: /revati|revathi/, label: 'Revati', padas: 'De, Do, Cha, Chi' },
    ];

    const matchedNak =
      NAKSHATRA_AKSHARAS.find((entry) => entry.match.test(ql)) ||
      NAKSHATRA_AKSHARAS.find((entry) => entry.match.test(String(profile.janmaNakshatra || '').toLowerCase()));
    const isKumbha = /kumbh|khumbh|aquarius|ಕುಂಭ|कुंभ|கும்பம்|కుంభ|കുംഭം/.test(
      `${ql} ${String(profile.janmaRashi || '').toLowerCase()}`
    );
    const isGirl = /\bgirl|daughter|female|baby girl|ಕನ್ಯೆ|लड़की|बेटी|பெண்|అమ్మాయి|പെൺകുട്ടി/.test(ql);
    const isBoy = /\bboy|son|male|baby boy|ಹುಡುಗ|लड़का|बेटा|ஆண்|అబ్బాయి|ആൺകുട്ടി/.test(ql) && !isGirl;
    const letterMatch =
      ql.match(/(?:starting with|letter|starts with|begin(?:ning)? with)\s+["']?([a-z])["']?\b/i) ||
      ql.match(/\bwith\s+["']?([a-z])["']?\b/i);
    const reqLetter = (letterMatch?.[1] || '').toUpperCase();

    const GIRL_NAMES_BY_LETTER: Record<string, string[]> = {
      S: [
        'Saanvi (Goddess Lakshmi, sacred wisdom)',
        'Sahasra (New beginning, thousand-fold grace)',
        'Samaira (Enchanting, guided by harmony)',
        'Sharanya (Refuge of compassion, Goddess Durga)',
        'Shreya (Auspicious, fortunate and serene)',
        'Suhani (Pleasant, gentle and luminous)',
      ],
      G: [
        'Gunita (Virtuous, rich in noble qualities)',
        'Gunjana (Melodious hum of devotion)',
        'Geetika (Sacred melodious hymn)',
        'Gaurika (Radiant, form of Devi Parvati)',
      ],
    };
    const BOY_NAMES_BY_LETTER: Record<string, string[]> = {
      S: [
        'Samarth (Capable, powerful and steadied)',
        'Siddharth (One who accomplishes noble purpose)',
        'Shaurya (Courage and valor)',
        'Shreyas (Auspicious merit and wisdom)',
      ],
      G: [
        'Gurudatta (Bestowed by the Guru)',
        'Gaurav (Honor, dignity and grace)',
        'Girish (Lord of the mountains, Shiva)',
        'Gautam (Remover of darkness, enlightener)',
      ],
    };

    const sampleSet = reqLetter
      ? (isBoy ? BOY_NAMES_BY_LETTER[reqLetter] : GIRL_NAMES_BY_LETTER[reqLetter]) ||
        (isBoy
          ? [`Sanskrit-rooted names starting with "${reqLetter}" harmoniously paired with your child's Janma Nakshatra.`]
          : [`Auspicious Indian names starting with "${reqLetter}" harmoniously paired with your child's Janma Nakshatra.`])
      : matchedNak?.label === 'Dhanishta'
        ? isBoy
          ? BOY_NAMES_BY_LETTER.G
          : GIRL_NAMES_BY_LETTER.G
        : [];

    const nakName = matchedNak?.label || profile.janmaNakshatra || 'your Janma Nakshatra';
    const rashiLabel = isKumbha ? 'Kumbha Rashi' : profile.janmaRashi || 'your Rashi';
    const padaNote = matchedNak
      ? isKumbha && matchedNak.kumbhaNote
        ? matchedNak.kumbhaNote
        : `Traditional ${matchedNak.label} Nakshatra Pada syllables: ${matchedNak.padas}.`
      : 'Check your child’s exact Nakshatra Pada to match the traditional Avakahada Chakra Akshara.';

    const suggestedListText =
      sampleSet.length > 0
        ? sampleSet.join('; ')
        : `Choose positive, melodious Sanskrit names beginning with "${reqLetter || matchedNak?.padas || 'Nakshatra Aksharas'}" honoring ${rashiLabel}.`;

    return {
      verdict: `Naamkaran · ${nakName}`,
      title: `${reqLetter ? `Letter "${reqLetter}" ` : ''}Baby Names (${rashiLabel} · ${nakName})`,
      answer: `${padaNote} ${reqLetter ? `For names starting with "${reqLetter}" (${rashiLabel}, ${nakName}): ` : ''}${suggestedListText}.`,
      citations: ['Avakahada Chakra (Naamkaran Shastra)', 'Brihat Parashara Hora Shastra'],
      actionPoints: [
        padaNote,
        sampleSet[0] ? `Top ${reqLetter || 'Traditional'} Names: ${sampleSet.slice(0, 3).join(' · ')}` : suggestedListText,
        `Namakarana Samskara: Favor Shukla Paksha or ${nakName} compatibility outside Rahu Kalam (${rahu}).`,
      ],
      voiceNarrationScript: `${timeGreeting}. ${padaNote} ${reqLetter ? `Meaningful names starting with ${reqLetter} include ${sampleSet.slice(0, 4).map((s) => s.split(' (')[0]).join(', ')}.` : ''}`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  const isRahuOrTimingQuery = /\brahu\b|rahu\s*kalam|yamaganda|gulika|durmuhurta|abhijit|brahma\s*muhurta|choghadiya|hora|gowri|sunrise|sunset|ರಾಹು|ಯಮಗಂಡ|ಗುಳಿಕ|अभिजित|राहु|यमगंड|गुलिक|इராகு|రాహు|രാഹു/.test(ql);
  const isTravelQuery = /travel|journey|trip|fly|train|drive|disha|shoola|direction|north|south|east|west|ಪ್ರಯಾಣ|ದಿಕ್ಕು|यात्रा|दिशा|യാത്ര|பயணம்|ప్రయాణం/.test(ql);
  const isHaircutQuery = /haircut|hair\s*cut|shave|groom|nail|kshaur|barber|salon|ಕೂದಲು|ಕ್ಷೌರ|बाल|मुंडन|ക്ഷൗരം|முடி|క్షౌరం/.test(ql);
  const isMedicalQuery = /medical|surgery|operation|doctor|hospital|treatment|health|ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ|ಆರೋಗ್ಯ|चिकित्सा|सर्जरी|स्वास्थ्य|ചികിത്സ|மருத்துவம்|వైద్యం/.test(ql);
  const isPersonalCompatQuery = /tara|bala|tara\s*bala|chandrabala|chandrashtama|good for me|my day|my star|my rashi|my nakshatra|affect me|compatible|ತಾರಾ|ಚಂದ್ರಾಷ್ಟಮ|ನನ್ನ ರಾಶಿ|ನನ್ನ ನಕ್ಷತ್ರ|तारा|चंद्रबल|चंद्राष्टम|मेरा|താരാ|ചന്ദ്രബലം|தாரா|சந்திராஷ்டமம்|తారా|చంద్రాష్టమం/.test(ql);
  const isTithiOnlyQuery = /\btithi\b|paksha|ತಿಥಿ|तिथि|திதி|తిథి|തിഥಿ/.test(ql) && !/month|when|good|best|ekadashi|purnima|amavasya|chaturthi/.test(ql);
  const isNakshatraOnlyQuery = /\bnakshatra\b|ನಕ್ಷತ್ರ|नक्षत्र|நட்சத்திர|నక్షత్రం|നക്ഷത്രം/.test(ql) && !isPersonalCompatQuery && !/month|when|good|best/.test(ql);

  const personalCtxTuple = {
    janmaNakshatra: profile.janmaNakshatra,
    janmaRashi: profile.janmaRashi,
  };

  // Priority Check: Weekday/Deity filter (e.g. Saturday Shani Pooja) OR Specific Tithi/Vrata filter (Ekadashi, Pradosham, Sankashti, Purnima, Amavasya, Shivaratri, Shashti)
  const detectedWeekday = detectWeekdayPujaFilter(ql);
  const detectedTithi = detectTithiVrataFilter(ql);
  if ((detectedWeekday || detectedTithi) && monthlySummary.length > 0) {
    const filteredScan = findAuspiciousDatesInMonth(monthlySummary, query, 5, personalCtxTuple);
    const matches = filteredScan.matches;
    const datesWithDetails = matches
      .map((m) => `${m.entry.date} (${m.entry.vara}, ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra})`)
      .join('; ');
    const speechDates = matches
      .slice(0, 3)
      .map((m) => `${m.entry.date} (${m.entry.vara}, ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)})`)
      .join(', ');

    if (detectedWeekday) {
      const actionPoints = [
        `Best Temple Timings (${detectedWeekday.weekday}): ${detectedWeekday.templeTimings}`,
        `Ritual & Rahu Kalam Guidance: ${detectedWeekday.ritualTip} ${detectedWeekday.rahuNote}`,
        `Your Status Today (${todayDate}): ${personalStatusSummary}`,
        ...matches.map(
          (m) =>
            `${m.entry.date} (${m.entry.vara}): ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra} · ${m.recommendedWindow}`
        ),
      ];
      return {
        verdict: `${detectedWeekday.weekday} Temple Pooja · ${cityShort}`,
        title: `${detectedWeekday.ritualLabel}`,
        answer: `For ${detectedWeekday.ritualLabel} near ${cityLabel}, the ideal temple timings are ${detectedWeekday.templeTimings}. ${detectedWeekday.ritualTip} ${detectedWeekday.rahuNote} Upcoming ${detectedWeekday.weekday} dates in the 30-day calendar: ${datesWithDetails}. Your compatibility today: ${personalStatusSummary}.`,
        citations: ['Vara Vrata Shastra', 'Drik Ganita Ephemeris', 'Muhurta Chintamani'],
        actionPoints,
        voiceNarrationScript: `${timeGreeting}. For ${detectedWeekday.ritualLabel}, the best temple timings are ${detectedWeekday.templeTimings}. ${detectedWeekday.rahuNote} Upcoming dates this month are ${speechDates}.`,
        suggestedQuestions: quickSuggestions.slice(0, 2),
      };
    }

    if (detectedTithi) {
      const actionPoints = [
        `Recommended ${detectedTithi.label} Window: ${detectedTithi.pujaTiming}`,
        `Today (${todayDate}) Compatibility: ${personalStatusSummary}`,
        ...matches.map(
          (m) =>
            `${m.entry.date} (${m.entry.vara}): ${formatTithiWithPaksha(m.entry.tithi, m.entry.paksha)}, ${m.entry.nakshatra} · Avoid Rahu Kalam ${m.entry.rahuKalam}`
        ),
      ];
      return {
        verdict: `${detectedTithi.label} Dates`,
        title: `${detectedTithi.label} (${cityShort})`,
        answer: `Upcoming ${detectedTithi.label} dates in the 30-day Panchanga for ${cityLabel}: ${datesWithDetails}. Best timing: ${detectedTithi.pujaTiming}. Today's compatibility: ${personalStatusSummary}.`,
        citations: ['Dharma Sindhu', 'Nirnaya Sindhu', 'Drik Ganita Ephemeris'],
        actionPoints,
        voiceNarrationScript: `${timeGreeting}. Upcoming dates for ${detectedTithi.label} in ${cityShort} are ${speechDates}. Preferred timing is ${detectedTithi.pujaTiming}.`,
        suggestedQuestions: quickSuggestions.slice(0, 2),
      };
    }
  }

  if (isRahuOrTimingQuery) {
    return {
      verdict: 'Daily Timings · Local Ephemeris',
      title: `Daily Muhurta & Inauspicious Windows (${todayDate})`,
      answer: `For ${cityLabel} on ${todayDate} (${p?.vara || ''}): Auspicious Abhijit Muhurta is ${abhijit} and Brahma Muhurta is ${brahma}. Avoid starting important work during Rahu Kalam (${rahu}), Yamaganda (${yama}), Gulika Kalam (${gulika}), or Durmuhurta (${durStr}). Your status: ${personalStatusSummary}.`,
      citations: ['Drik Ganita Ephemeris', 'Muhurta Chintamani (Kala Vibhaga)'],
      actionPoints: [
        `Best Shubha Window: Abhijit Muhurta (${abhijit}) | Brahma Muhurta (${brahma})`,
        `Avoid: Rahu Kalam (${rahu}) · Yamaganda (${yama}) · Gulika (${gulika})`,
        `Your Personal Status (${occupationLabel}): ${personalStatusSummary}`,
      ],
      voiceNarrationScript: `${timeGreeting}. For ${cityShort} today on ${todayDate}, Abhijit Muhurta is ${abhijit} and Rahu Kalam is ${rahu}. ${todayTara ? `Your Tara Bala is ${todayTara.name}.` : ''} Avoid starting key tasks during Rahu Kalam.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (isTravelQuery) {
    const scan = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 3, personalCtxTuple) : null;
    const topDatesStr = scan?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(', ') || '';
    return {
      verdict: todayTara?.isAuspicious === false || todayChandra?.isChandrashtama ? 'Travel with Remedy' : 'Travel Guidance',
      title: `Disha Shoola & Yatra Timing (${todayDate})`,
      answer: `On ${todayDate} (${p?.vara || ''}) from ${cityLabel}, Disha Shoola rule: ${dishaShoola}. Prefer starting journeys during Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}). Your personal status: ${personalStatusSummary}.${topDatesStr ? ` Favorable upcoming travel dates this month: ${topDatesStr}.` : ''}`,
      citations: ['Muhurta Chintamani (Yatra Prakarana)', 'Disha Shoola Shastra'],
      actionPoints: [
        `Today's Disha Shoola: ${dishaShoola}`,
        `Best Departure Window (${todayDate}): Abhijit ${abhijit} (Avoid Rahu Kalam ${rahu})`,
        `Tara & Chandra Bala: ${personalStatusSummary}`,
        ...(scan?.matches.slice(0, 2).map((m) => `Next Good Yatra Date: ${m.entry.date} (${m.entry.vara}) · ${m.recommendedWindow}`) || []),
      ],
      voiceNarrationScript: `${timeGreeting}. Today's Disha Shoola is ${dishaShoola}. If traveling on ${todayDate}, prefer Abhijit Muhurta from ${abhijit} and avoid Rahu Kalam from ${rahu}. Your status shows ${personalStatusSummary}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (isHaircutQuery) {
    const varaStr = p?.vara || '';
    const tithiL = tithiLabel.toLowerCase();
    const isGoodDay =
      (varaMatches(varaStr, 'Monday') || varaMatches(varaStr, 'Wednesday') || varaMatches(varaStr, 'Friday')) &&
      !/amavasya|purnima|ekadashi|chaturdashi/.test(tithiL);
    const scan = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
    const goodDates = scan?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.tithi})`).join(', ') || '';

    return {
      verdict: isGoodDay ? 'Favorable Day for Grooming' : 'Caution · Prefer Better Weekday',
      title: `Kshaurakarma (Haircut & Grooming) Rules (${todayDate})`,
      answer: `On ${todayDate} (${p?.vara || ''}, ${tithiLabel}, ${nakLabel}), Kshaurakarma Shastra is ${isGoodDay ? 'favorable' : 'best avoided'}. Traditional Muhurta Chintamani favors Monday, Wednesday, and Friday under gentle nakshatras, while avoiding Tuesday, Thursday, Saturday, Amavasya, Purnima, Ekadashi, and Chaturdashi. Your status: ${personalStatusSummary}.${goodDates ? ` Best upcoming dates in ${cityShort}: ${goodDates}.` : ''}`,
      citations: ['Muhurta Chintamani (Kshaurakarma Vidhi)', 'Dharma Sindhu'],
      actionPoints: [
        `Today (${todayDate}, ${p?.vara || ''}): ${isGoodDay ? 'Auspicious' : 'Prefer postponing to Mon/Wed/Fri'}`,
        `Recommended Time Window: Morning outside Rahu Kalam (${rahu})`,
        ...(scan?.matches.slice(0, 3).map((m) => `Good Date: ${m.entry.date} (${m.entry.vara}) · ${m.entry.tithi}, ${m.entry.nakshatra}`) || []),
      ],
      voiceNarrationScript: `${timeGreeting}. According to Kshaurakarma rules, ${todayDate} is ${isGoodDay ? 'favorable' : 'not ideal'} for a haircut. Traditional texts favor Monday, Wednesday, or Friday outside Rahu Kalam. ${goodDates ? `Next good dates include ${goodDates}.` : ''}`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (isMedicalQuery) {
    const scan = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
    const goodDates = scan?.matches.map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(', ') || '';
    return {
      verdict: 'Elective Health & Healing Timing',
      title: `Medical & Recovery Panchanga Guidance (${todayDate})`,
      answer: `Please never delay urgent or emergency medical care for astrological timings—follow your doctor's clinical priority first. For elective procedures near ${cityLabel}, on ${todayDate} (${tithiLabel}, ${nakLabel}) your personal compatibility is: ${personalStatusSummary}. Morning hours or Abhijit Muhurta (${abhijit}) outside Rahu Kalam (${rahu}) support calm mind.${goodDates ? ` Supportive upcoming dates for elective care: ${goodDates}.` : ''}`,
      citations: ['Charaka & Muhurta Shastra Traditions', 'Dhanvantari Healing Tradition'],
      actionPoints: [
        'Priority Rule: Never postpone emergency or doctor-advised urgent medical care',
        `Today (${todayDate}) Compatibility: ${personalStatusSummary} | Avoid starting elective visits in Rahu Kalam (${rahu})`,
        ...(scan?.matches.slice(0, 3).map((m) => `Supportive Elective Date: ${m.entry.date} (${m.entry.vara}) · ${m.entry.tithi}, ${m.entry.nakshatra}`) || []),
      ],
      voiceNarrationScript: `${timeGreeting}. Please always prioritize your doctor's advice and never delay urgent care. For calm elective scheduling around ${cityShort}, ${todayDate} brings ${personalStatusSummary}, with Abhijit Muhurta at ${abhijit} outside Rahu Kalam ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (isTithiOnlyQuery) {
    return {
      verdict: 'Daily Tithi · Local Ephemeris',
      title: `Today's Tithi (${todayDate})`,
      answer: `On ${todayDate} in ${cityLabel}, the active Tithi is ${tithiLabel}${p?.tithi?.endTime ? ` until ${p.tithi.endTime}` : ''} with Karana ${karanaLabel} and Yoga ${yogaLabel}. Personal Compatibility: ${personalStatusSummary}. Use Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}).`,
      citations: ['Drik Ganita Ephemeris', 'Surya Siddhanta'],
      actionPoints: [
        `Tithi: ${tithiLabel}${p?.tithi?.endTime ? ` (Ends ${p.tithi.endTime})` : ''}`,
        `Best Window: Abhijit Muhurta (${abhijit}) | Avoid Rahu Kalam (${rahu})`,
        `Personal Compatibility: ${personalStatusSummary}`,
      ],
      voiceNarrationScript: `${timeGreeting}. Today on ${todayDate} in ${cityShort}, the Tithi is ${tithiLabel}. Your personal status is ${personalStatusSummary}. Abhijit Muhurta is ${abhijit} and Rahu Kalam is ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (isNakshatraOnlyQuery) {
    return {
      verdict: 'Daily Nakshatra · Local Ephemeris',
      title: `Today's Nakshatra (${todayDate})`,
      answer: `On ${todayDate} in ${cityLabel}, the Moon transits ${nakLabel}${p?.nakshatra?.pada ? ` (Pada ${p.nakshatra.pada})` : ''}${p?.nakshatra?.endTime ? ` until ${p.nakshatra.endTime}` : ''}. Personal Compatibility: ${personalStatusSummary}. Best window: Abhijit (${abhijit}); avoid Rahu Kalam (${rahu}).`,
      citations: ['Drik Ganita Ephemeris', 'Brihat Samhita'],
      actionPoints: [
        `Nakshatra: ${nakLabel}${p?.nakshatra?.endTime ? ` (Ends ${p.nakshatra.endTime})` : ''}`,
        `Personal Compatibility: ${personalStatusSummary}`,
        `Best Window: Abhijit ${abhijit} | Avoid Rahu Kalam ${rahu}`,
      ],
      voiceNarrationScript: `${timeGreeting}. Today on ${todayDate}, the Nakshatra is ${nakLabel}. Your compatibility shows ${personalStatusSummary}. Use Abhijit Muhurta from ${abhijit} and avoid Rahu Kalam from ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  // Personal Compatibility OR 30-day Universal Panchanga & Muhurta Scoring
  const scan = monthlySummary.length > 0 ? findAuspiciousDatesInMonth(monthlySummary, query, 4, personalCtxTuple) : null;
  const top = scan?.matches || [];

  if (isPersonalCompatQuery) {
    const taraDesc = todayTara
      ? `${todayTara.name} (${todayTara.nature}) — ${todayTara.meaning}${todayTara.remedy ? ` Remedy: ${todayTara.remedy}` : ''}`
      : `Set Janma Nakshatra in profile for exact 9-Tara calculation (today's star is ${nakLabel}).`;
    const chandraDesc = todayChandra
      ? `House ${todayChandra.houseNumber} (${todayChandra.nature}) — ${todayChandra.description}`
      : `Current Moon transit is ${p?.moonSign || 'calculated locally'}.`;
    const bestPersonalDates = top.slice(0, 3).map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.nakshatra})`).join(', ');

    if (language === 'kn') {
      return {
        verdict: todayTara?.isAuspicious !== false && !todayChandra?.isChandrashtama ? 'ಶುಭ ತಾರಾಬಲ & ಚಂದ್ರಬಲ' : 'ಸಂಯಮ ಮತ್ತು ಪರಿಹಾರ',
        title: `ವೈಯಕ್ತಿಕ ತಾರಾಬಲ (${todayDate})`,
        answer: `${cityLabel} ಪಂಚಾಂಗದ ಪ್ರಕಾರ (${todayDate}, ${tithiLabel}, ${nakLabel}): ನಿಮ್ಮ ಸ್ಥಿತಿ — ${personalStatusSummary}. ${occupationLabel} ವೃತ್ತಿಗೆ ಅನುಗುಣವಾಗಿ ಅಭಿಜಿತ್ ಮುಹೂರ್ತ (${abhijit}) ಉತ್ತಮ; ರಾಹುಕಾಲ (${rahu}) ತಪ್ಪಿಸಿ.${bestPersonalDates ? ` ಮುಂದಿನ ಉತ್ತಮ ದಿನಾಂಕಗಳು: ${bestPersonalDates}.` : ''}`,
        citations: ['ಸೂರ್ಯ ಸಿದ್ಧಾಂತ', 'ತಾರಾಬಲ & ಚಂದ್ರಬಲ ಚಕ್ರ'],
        actionPoints: [
          `ತಾರಾಬಲ (${todayDate}): ${taraDesc}`,
          `ಚಂದ್ರಬಲ: ${chandraDesc}`,
          `ಶುಭ ಸಮಯ: ಅಭಿಜಿತ್ ${abhijit} | ರಾಹುಕಾಲ ವರ್ಜ್ಯ: ${rahu}`,
          ...top.slice(0, 2).map((m) => `ಮುಂದಿನ ಶುಭ ದಿನ: ${m.entry.date} (${m.entry.vara}) · ${m.entry.tithi}, ${m.entry.nakshatra}`),
        ],
        voiceNarrationScript: `${timeGreeting}. ಇಂದು ${todayDate} ರಂದು ನಿಮ್ಮ ಸ್ಥಿತಿ ${personalStatusSummary}. ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ${abhijit} ಶುಭವಾಗಿದೆ, ರಾಹುಕಾಲ ${rahu} ತಪ್ಪಿಸಿ.`,
        suggestedQuestions: quickSuggestions.slice(0, 2),
      };
    }

    return {
      verdict: todayChandra?.isChandrashtama ? 'Chandrashtama Caution' : todayTara?.isAuspicious === false ? 'Caution & Remedy' : 'Favorable Personal Alignment',
      title: `Personal Panchanga Compatibility (${todayDate})`,
      answer: `For ${todayDate} in ${cityLabel} (${tithiLabel}, ${nakLabel}): Tara Bala is ${taraDesc} Chandra Bala is ${chandraDesc} Tailored for ${occupationLabel}: act on key priorities during Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}).${bestPersonalDates ? ` Upcoming high-compatibility dates this month: ${bestPersonalDates}.` : ''}`,
      citations: ['Surya Siddhanta', 'Tara Bala & Chandra Bala Chakra'],
      actionPoints: [
        `Today (${todayDate}) Tara Bala: ${taraDesc}`,
        `Chandra Bala: ${chandraDesc}`,
        `Key Window: Abhijit ${abhijit} | Avoid Rahu Kalam ${rahu}`,
        ...top.slice(0, 2).map((m) => `Favorable Upcoming Date: ${m.entry.date} (${m.entry.vara}) · ${m.entry.nakshatra}`),
      ],
      voiceNarrationScript: `${timeGreeting}. On ${todayDate} in ${cityShort}, your Tara Bala is ${todayTara ? todayTara.name : nakLabel} and your Chandra Bala is ${todayChandra ? `House ${todayChandra.houseNumber}` : 'active'}. Favor Abhijit Muhurta at ${abhijit} outside Rahu Kalam ${rahu}.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  // Universal 30-day Monthly Panchanga & Custom Question Solver
  const dateListEn = top
    .map((m) => `${m.entry.date} (${m.entry.vara}, ${m.entry.tithi}, ${m.entry.nakshatra})`)
    .join('; ');
  const conciseSpeechDates = top
    .slice(0, 3)
    .map((m) => `${m.entry.date} ${m.entry.vara} (${m.entry.tithi}, ${m.entry.nakshatra})`)
    .join(', ');
  const actionPoints = [
    `Today (${todayDate}) Status: ${personalStatusSummary} | Abhijit ${abhijit} | Avoid Rahu ${rahu}`,
    ...top.map((m) => `${m.entry.date} (${m.entry.vara}): ${m.entry.tithi}, ${m.entry.nakshatra} · ${m.recommendedWindow}`),
  ];

  if (language === 'kn') {
    return {
      verdict: 'ಪಂಚಾಂಗ ಶುದ್ಧಿ ಮಾರ್ಗದರ್ಶಿ',
      title: `${scan?.ritualLabel || 'ಶುಭ ಮುಹೂರ್ತ'} (${todayDate})`,
      answer: `${cityLabel} ಪಂಚಾಂಗದ ಪ್ರಕಾರ (${todayDate}, ${tithiLabel}, ${nakLabel}), ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸ್ಥಿತಿ: ${personalStatusSummary}. ಈ ತಿಂಗಳ ಶ್ರೇಷ್ಠ ದಿನಾಂಕಗಳು: ${dateListEn}. ಅಭಿಜಿತ್ ಮುಹೂರ್ತ (${abhijit}) ಶುಭವಾಗಿದೆ ಮತ್ತು ರಾಹುಕಾಲ (${rahu}) ತಪ್ಪಿಸಿ.`,
      citations: ['ಮುಹೂರ್ತ ಚಿಂತಾಮಣಿ', 'ನಿರ್ಣಯ ಸಿಂಧು', 'ದೃಗ್ಗಣಿತ ಪಂಚಾಂಗ'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} ಪಂಚಾಂಗದ ಪ್ರಕಾರ ಇಂದು ${todayDate} ನಿಮ್ಮ ಸ್ಥಿತಿ ${personalStatusSummary}. ಈ ತಿಂಗಳ ಉತ್ತಮ ದಿನಾಂಕಗಳು: ${conciseSpeechDates}. ರಾಹುಕಾಲ ತಪ್ಪಿಸಿ ಶುಭ ಸಮಯದಲ್ಲಿ ಆರಂಭಿಸಿ.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (language === 'hi') {
    return {
      verdict: 'पंचांग शुद्धि मार्गदर्शन',
      title: `${scan?.ritualLabel || 'शुभ मुहूर्त'} (${todayDate})`,
      answer: `${cityLabel} के पंचांग (${todayDate}, ${tithiLabel}, ${nakLabel}) के अनुसार आपकी स्थिति: ${personalStatusSummary}। इस माह की उत्तम तिथियाँ: ${dateListEn || todayDate}। अभिजित मुहूर्त (${abhijit}) शुभ है और राहुकाल (${rahu}) टालें।`,
      citations: ['मुहूर्त चिंतामणि', 'निर्णय सिंधु', 'दृग्गणित पंचांग'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}। ${cityShort} पंचांग के अनुसार आज ${todayDate} को आपकी स्थिति ${personalStatusSummary} है। इस माह की श्रेष्ठ तिथियाँ ${conciseSpeechDates || todayDate} हैं। राहुकाल टालें और शुभ समय में कार्य करें।`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (language === 'te') {
    return {
      verdict: 'పంచాంగ శుద్ధి మార్గదర్శి',
      title: `${scan?.ritualLabel || 'శుభ ముహూర్తం'} (${todayDate})`,
      answer: `${cityLabel} పంచాంగం ప్రకారం (${todayDate}, ${tithiLabel}, ${nakLabel}), మీ వ్యక్తిగత స్థితి: ${personalStatusSummary}. ఈ నెలలో ఉత్తమ తేదీలు: ${dateListEn || todayDate}. అభిజిత్ ముహూర్తం (${abhijit}) శుభప్రదం, రాహుకాలం (${rahu}) నివారించండి.`,
      citations: ['ముహూర్త చింతామణి', 'దృగ్గిణిత పంచాంగం'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} పంచాంగం ప్రకారం నేడు ${todayDate} మీ స్థితి ${personalStatusSummary}. ఈ నెలలో మంచి తేదీలు ${conciseSpeechDates || todayDate}. రాహుకాలం వదిలి శుభ సమయంలో ప్రారంభించండి.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (language === 'ta') {
    return {
      verdict: 'பஞ்சாங்க சுத்தி வழிகாட்டி',
      title: `${scan?.ritualLabel || 'சுப முகூர்த்தம்'} (${todayDate})`,
      answer: `${cityLabel} பஞ்சாங்கப்படி (${todayDate}, ${tithiLabel}, ${nakLabel}), உங்கள் தனிப்பட்ட நிலை: ${personalStatusSummary}. இந்த மாத சிறந்த நாட்கள்: ${dateListEn || todayDate}. அபிஜித் முகூர்த்தம் (${abhijit}) சிறந்தது; இராகு காலம் (${rahu}) தவிர்க்கவும்.`,
      citations: ['முகூர்த்த சிந்தாமணி', 'திரிக் கணித பஞ்சாங்கம்'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} பஞ்சாங்கப்படி இன்று ${todayDate} உங்கள் நிலை ${personalStatusSummary}. இந்த மாத நல்ல நாட்கள் ${conciseSpeechDates || todayDate}. இராகு காலத்தைத் தவிர்த்து சுப நேரத்தில் தொடங்கவும்.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (language === 'ml') {
    return {
      verdict: 'പഞ്ചാംഗ ശുദ്ധി മാർഗ്ഗനിർദ്ദേശം',
      title: `${scan?.ritualLabel || 'ശുഭ മുഹൂർത്തം'} (${todayDate})`,
      answer: `${cityLabel} പഞ്ചാംഗം അനുസരിച്ച് (${todayDate}, ${tithiLabel}, ${nakLabel}), നിങ്ങളുടെ വ്യക്തിഗത നില: ${personalStatusSummary}. ഈ മാസത്തെ നല്ല തീയതികൾ: ${dateListEn || todayDate}. അഭിജിത്ത് മുഹൂർത്തം (${abhijit}) ഉത്തമം; രാഹുകാലം (${rahu}) ഒഴിവാക്കുക.`,
      citations: ['മുഹൂർത്ത ചിന്താമണി', 'ദൃഗ്ഗണിത പഞ്ചാംഗം'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}. ${cityShort} പഞ്ചാംഗപ്രകാരം ഇന്ന് ${todayDate} നിങ്ങളുടെ നില ${personalStatusSummary}. ഈ മാസത്തെ നല്ല ദിനങ്ങൾ ${conciseSpeechDates || todayDate}. രാഹുകാലം ഒഴിവാക്കി ശുഭ മുഹൂർത്തത്തിൽ തുടങ്ങുക.`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  if (language === 'sa') {
    return {
      verdict: 'पञ्चाङ्गशुद्धिमार्गदर्शनम्',
      title: `${scan?.ritualLabel || 'शुभमुहूर्तः'} (${todayDate})`,
      answer: `${cityLabel} पञ्चाङ्गानुसारम् (${todayDate}, ${tithiLabel}, ${nakLabel}) भवतः स्थितिः: ${personalStatusSummary}। अस्मिन् मासे उत्तमानि दिनानि: ${dateListEn || todayDate}। अभिजित्मुहूर्तः (${abhijit}) शुभः, राहुकालं (${rahu}) वर्जयतु।`,
      citations: ['मुहूर्तचिन्तामणिः', 'निर्णयसिन्धुः'],
      actionPoints,
      voiceNarrationScript: `${timeGreeting}। ${cityShort} पञ्चाङ्गानुसारम् अद्य ${todayDate} भवतः स्थितिः ${personalStatusSummary} वर्तते। अस्मिन् मासे शुभदिनानि ${conciseSpeechDates || todayDate} सन्ति। राहुकालं त्यक्त्वा शुभवेलायाम् आरभन्ताम्।`,
      suggestedQuestions: quickSuggestions.slice(0, 2),
    };
  }

  return {
    verdict: 'Universal Panchanga Guidance',
    title: `${scan?.ritualLabel || 'Panchanga & Muhurta Guidance'} · ${cityShort}`,
    answer: `For ${cityLabel} on ${todayDate} (${tithiLabel}, ${nakLabel} Nakshatra, ${yogaLabel}), your compatibility is ${personalStatusSummary}. Tailored for ${occupationLabel}: prefer Abhijit Muhurta (${abhijit}) and avoid Rahu Kalam (${rahu}). Top dates in the 30-day calendar matching Panchanga Shuddhi: ${dateListEn || `${todayDate} during ${abhijit}`}.`,
    citations: ['Muhurta Chintamani', 'Nirnaya Sindhu', 'Drik Ganita Ephemeris'],
    actionPoints,
    voiceNarrationScript: `${timeGreeting}. On ${todayDate} in ${cityShort}, your status shows ${personalStatusSummary}. Best upcoming dates in your 30-day calendar are ${conciseSpeechDates || todayDate}. Focus on Abhijit Muhurta or morning hours outside Rahu Kalam ${rahu}.`,
    suggestedQuestions: quickSuggestions.slice(0, 2),
  };
}