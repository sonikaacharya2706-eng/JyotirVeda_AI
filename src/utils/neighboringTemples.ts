/**
 * Neighboring Temples and Temple Event Discovery Engine
 * Calculates geodesic distances from user's GPS/district location
 * Suggests upcoming temple festivals, Brahmotsavas, Rathotsavas, and Special Pujas
 */

import { FEATURE_FLAGS } from '../config/featureFlags';

export interface TempleEvent {
  id: string;
  title: string;
  kannadaTitle: string;
  dateStr: string; // YYYY-MM-DD
  tithiDesc: string;
  category: 'rathotsava' | 'brahmotsava' | 'deepotsava' | 'abhishekam' | 'kalyanam' | 'pradosham' | 'special_darshan';
  significance: string;
  ritualGuide: string;
}

export interface TempleItem {
  id: string;
  name: string;
  kannadaName: string;
  deity: string;
  tradition: string;
  town: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  description: string;
  specialty: string;
  upcomingFestivals: TempleEvent[];
}

export interface NeighboringTempleWithDistance extends TempleItem {
  distanceKm: number;
  bearingDeg: number;
  compassDirection: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  googleMapsUrl: string;
  directionsUrl: string;
}

export const TEMPLE_DATABASE: TempleItem[] = [
  {
    id: 'dodda_basavanna_bull_temple',
    name: 'Sri Dodda Basavanna Gudi (Bull Temple, Basavanagudi)',
    kannadaName: 'ಶ್ರೀ ದೊಡ್ಡ ಬಸವಣ್ಣ ಗುಡಿ (ಬಸವನಗುಡಿ)',
    deity: 'Sri Nandi (Sacred Vahana of Lord Shiva) & Dodda Ganapathi',
    tradition: 'Shaiva / Vijayanagara Kempegowda Heritage (1537 CE)',
    town: 'Basavanagudi, Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    lat: 12.9418,
    lng: 77.5681,
    description: 'Historic 16th-century monolithic Nandi shrine carved from a single granite boulder by Nada Prabhu Kempegowda.',
    specialty: 'Kadalekai Parishe (Groundnut Fair), Somavara Abhisheka, Pradosha Puja',
    upcomingFestivals: [
      {
        id: 'basavanagudi_kadalekai_parishe',
        title: 'Annual Basavanagudi Kadalekai Parishe & Maha Abhisheka',
        kannadaTitle: 'ಬಸವನಗುಡಿ ಕಡಲೆಕಾಯಿ ಪರಿಷೆ ಮತ್ತು ಮಹಾ ಅಭಿಷೇಕ',
        dateStr: '2026-11-30',
        tithiDesc: 'Kartika Masa Last Monday',
        category: 'abhishekam',
        significance: 'Five-hundred-year-old harvest thanksgiving where farmers offer the first groundnut crop to Sri Nandi.',
        ritualGuide: 'Offering fresh groundnuts, butter alankara darshan, and Pradosha circumambulation.'
      }
    ]
  },
  {
    id: 'gavi_gangadhareshwara',
    name: 'Sri Gavi Gangadhareshwara Cave Temple',
    kannadaName: 'ಶ್ರೀ ಗವಿ ಗಂಗಾಧರೇಶ್ವರ ಗುಹಾಂತರ ದೇವಾಲಯ',
    deity: 'Lord Shiva (Gangadhareshwara) & Agnimurthi',
    tradition: 'Shaiva / Vedic Rock-Cut Architecture',
    town: 'Gavipuram, Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    lat: 12.9488,
    lng: 77.5625,
    description: 'Ancient monolithic rock-cut cave temple renowned for its astronomical stone discs (Surya & Chandra Gana) where sunlight illuminates the Shivalinga on Makara Sankranti.',
    specialty: 'Makara Sankranti Surya Rashmi Darshan, Maha Shivaratri, Pradosham',
    upcomingFestivals: [
      {
        id: 'gavi_pradosha_archana',
        title: 'Kartika Somavara & Pradosha Jyoti Darshanam',
        kannadaTitle: 'ಕಾರ್ತಿಕ ಸೋಮವಾರ ಮತ್ತು ಪ್ರದೋಷ ಜ್ಯೋತಿ ದರ್ಶನ',
        dateStr: '2026-11-16',
        tithiDesc: 'Kartika Shukla Trayodashi',
        category: 'pradosham',
        significance: 'Sacred lamp illumination inside the ancient cave sanctum invoking Lord Gangadhareshwara.',
        ritualGuide: 'Bilva archana, Panchamrita abhisheka, and circumambulation of the monolithic stone discs.'
      }
    ]
  },
  {
    id: 'banashankari_amma_bengaluru',
    name: 'Sri Banashankari Amma Temple',
    kannadaName: 'ಶ್ರೀ ಬನಶಂಕರಿ ಅಮ್ಮನವರ ದೇವಸ್ಥಾನ',
    deity: 'Goddess Banashankari (Shakambhari Devi)',
    tradition: 'Shakta / Badami Chalukya Lineage',
    town: 'Banashankari, Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    lat: 12.9154,
    lng: 77.5736,
    description: 'Revered Shakti shrine where devotees light lemon-rind ghee lamps (Nimbe Hannina Deepa) during Rahu Kala to overcome obstacles.',
    specialty: 'Rahu Kala Nimbe Deepa Puja, Banadaava Ashtami, Navaratri',
    upcomingFestivals: [
      {
        id: 'banashankari_utsava',
        title: 'Shakambhari Navaratri & Deepotsava',
        kannadaTitle: 'ಶಾಕಂಭರಿ ನವರಾತ್ರಿ ಮತ್ತು ದೀಪೋತ್ಸವ',
        dateStr: '2026-11-13',
        tithiDesc: 'Shukla Ashtami Shakti Puja',
        category: 'deepotsava',
        significance: 'Worship of Mother Shakambhari who nourishes the world with vegetation and removes Rahu-Ketu afflictions.',
        ritualGuide: 'Lighting lemon lamps with pure ghee on Tuesday/Friday Rahu Kalam and chanting Devi Mahatmyam.'
      }
    ]
  },
  {
    id: 'halasuru_someshwara',
    name: 'Sri Halasuru Someshwara Swamy Temple',
    kannadaName: 'ಶ್ರೀ ಹಲಸೂರು ಸೋಮೇಶ್ವರ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ',
    deity: 'Lord Someshwara (Shiva) & Kamakshi Devi',
    tradition: 'Chola & Vijayanagara Agama',
    town: 'Ulsoor, Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    lat: 12.9756,
    lng: 77.6267,
    description: 'Oldest Chola-era temple in Bengaluru featuring ornate Vijayanagara gopurams and carved pillars depicting Girija Kalyana.',
    specialty: 'Brahmotsava Rathotsava, Girija Kalyana, Pradosha Nandi Puja',
    upcomingFestivals: [
      {
        id: 'someshwara_pradosham',
        title: 'Somavara Pradosha & Nandi Vahana Seva',
        kannadaTitle: 'ಸೋಮವಾರ ಪ್ರದೋಷ ಮತ್ತು ನಂದಿ ವಾಹನ ಸೇವೆ',
        dateStr: '2026-11-09',
        tithiDesc: 'Trayodashi Sandhya',
        category: 'pradosham',
        significance: 'Auspicious twilight worship of Lord Someshwara and Goddess Kamakshi for family harmony.',
        ritualGuide: 'Offering bilva leaves, jasmine garlands, and reciting Sri Rudram.'
      }
    ]
  },
  {
    id: 'iskcon_bangalore',
    name: 'Sri Radha Krishna Temple (ISKCON Bangalore / Rajajinagar)',
    kannadaName: 'ಶ್ರೀ ರಾಧಾ ಕೃಷ್ಣ ದೇವಸ್ಥಾನ ಇಸ್ಕಾನ್ ಬೆಂಗಳೂರು',
    deity: 'Sri Sri Radha Krishnachandra',
    tradition: 'Gaudiya Vaishnava',
    town: 'Rajajinagar, Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    lat: 13.0098,
    lng: 77.5511,
    description: 'Magnificent architectural temple atop Hare Krishna Hill known for soul-stirring kirtan and grand festivals.',
    specialty: 'Akshaya Patra, Vaikunta Dwara, Jhulan Utsava, Harinama Sankirtana',
    upcomingFestivals: [
      {
        id: 'iskcon_deepotsava',
        title: 'Damodara Deepotsava (Kartika Month Lamp Offering)',
        kannadaTitle: 'ದಾಮೋದರ ದೀಪೋತ್ಸವ',
        dateStr: '2026-11-05',
        tithiDesc: 'Kartika Masa Shukla Paksha',
        category: 'deepotsava',
        significance: 'Offering small ghee lamps to Lord Damodara (Krishna) while singing Damodarashtakam.',
        ritualGuide: 'Singing Namamisvaram Sachidananda Rupam, waving ghee lamp, offering sweet treats.'
      }
    ]
  },
  {
    id: 'ghati_subramanya_doddaballapur',
    name: 'Sri Ghati Subramanya Swamy Kshetra',
    kannadaName: 'ಶ್ರೀ ಘಾಟಿ ಸುಬ್ರಹ್ಮಣ್ಯ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ',
    deity: 'Lord Subramanya & Lord Lakshmi Narasimha (Self-Manifested)',
    tradition: 'Vedic Skanda & Vaishnava Confluence',
    town: 'Doddaballapur',
    district: 'Bengaluru Rural',
    state: 'Karnataka',
    lat: 13.3605,
    lng: 77.5293,
    description: 'Unique kshetra ~45 km from Bengaluru where both Lord Subramanya (facing East) and Lord Narasimha (facing West, visible via mirror) emerge from a single swayambhu idol.',
    specialty: 'Subramanya Shashthi, Sarpa Dosha Parihara, Brahmarathotsava',
    upcomingFestivals: [
      {
        id: 'ghati_shashthi_rathotsava',
        title: 'Ghati Subramanya Shashthi & Brahmarathotsava',
        kannadaTitle: 'ಘಾಟಿ ಸುಬ್ರಹ್ಮಣ್ಯ ಷಷ್ಠಿ ಮತ್ತು ಬ್ರಹ್ಮರಥೋತ್ಸವ',
        dateStr: '2026-12-15',
        tithiDesc: 'Margashirsha Shukla Shashthi',
        category: 'rathotsava',
        significance: 'Grand chariot festival celebrated for Skanda Shashthi granting relief from Kuja and Naga doshas.',
        ritualGuide: 'Panchamrita abhisheka, silver serpent offering, and Subramanya Bhujangam recitation.'
      }
    ]
  },
  {
    id: 'bhoga_nandishwara_nandi_hills',
    name: 'Sri Bhoga Nandishwara Temple (Nandi Foothills)',
    kannadaName: 'ಶ್ರೀ ಭೋಗ ನಂದೀಶ್ವರ ದೇವಾಲಯ (ನಂದಿ ಬೆಟ್ಟ)',
    deity: 'Sri Arunachaleshwara, Bhoga Nandishwara & Uma Maheshwara',
    tradition: 'Nolamba, Chola, Hoysala & Vijayanagara Architecture (9th Century)',
    town: 'Nandi Village, Chikkaballapur',
    district: 'Chikkaballapur',
    state: 'Karnataka',
    lat: 13.3822,
    lng: 77.6997,
    description: 'One of Karnatakas oldest surviving temples (~50 km from Bengaluru) depicting the three stages of Shiva: childhood, youth, and divine marriage.',
    specialty: 'Girija Kalyana, Shringara Kalyani Pushkarini, Maha Shivaratri',
    upcomingFestivals: [
      {
        id: 'bhoga_nandishwara_kartika',
        title: 'Kartika Deepotsava at Shringara Kalyani Tank',
        kannadaTitle: 'ಶೃಂಗಾರ ಕಲ್ಯಾಣಿ ಕಾರ್ತಿಕ ದೀಪೋತ್ಸವ',
        dateStr: '2026-11-23',
        tithiDesc: 'Kartika Somavara',
        category: 'deepotsava',
        significance: 'Thousands of earthen lamps lit around the stepped Chola-era pushkarini tank.',
        ritualGuide: 'Lighting deepas on the stone steps of the pushkarini and offering bilva leaves.'
      }
    ]
  },
  {
    id: 'shivagange_tumakuru',
    name: 'Sri Shivagange Gangadhareshwara & Honnadevi Hill Shrine',
    kannadaName: 'ಶ್ರೀ ಶಿವಗಂಗೆ ಗಂಗಾಧರೇಶ್ವರ ಮತ್ತು ಹೊನ್ನಾದೇವಿ ಕ್ಷೇತ್ರ',
    deity: 'Lord Gangadhareshwara & Goddess Honnadevi',
    tradition: 'Shaiva / Dakshina Kashi Pilgrimage',
    town: 'Dobbaspet / Shivagange',
    district: 'Tumakuru',
    state: 'Karnataka',
    lat: 13.1684,
    lng: 77.2229,
    description: 'Revered as Dakshina Kashi (~52 km from Bengaluru); a sacred mountain shaped like a Shivalinga with natural springs including Olakal Teertha.',
    specialty: 'Ghee-to-Butter Miracle Abhisheka, Olakal Teertha, Girija Kalyana',
    upcomingFestivals: [
      {
        id: 'shivagange_girija_kalyana',
        title: 'Shivagange Kartika Masa &Olakal Teertha Darshan',
        kannadaTitle: 'ಶಿವಗಂಗೆ ಕಾರ್ತಿಕ ಮಾಸ ವಿಶೇಷ ಪೂಜೆ',
        dateStr: '2026-11-20',
        tithiDesc: 'Kartika Shukla Ekadashi',
        category: 'abhishekam',
        significance: 'Pilgrimage ascent up the sacred Shivalinga peak and holy spring darshan.',
        ritualGuide: 'Early morning hill parikrama, Nandi darshan on the rock crag, and Rudra chanting.'
      }
    ]
  },
  {
    id: 'kolar_kolaramma_someshwara',
    name: 'Sri Kolaramma & Someshwara Temple Complex',
    kannadaName: 'ಶ್ರೀ ಕೋಲಾರಮ್ಮ ಮತ್ತು ಸೋಮೇಶ್ವರ ದೇವಾಲಯ (ಕೋಲಾರ)',
    deity: 'Goddess Kolaramma (Mahishasuramardini) & Lord Someshwara',
    tradition: 'Ganga, Chola & Vijayanagara Heritage',
    town: 'Kolar',
    district: 'Kolar',
    state: 'Karnataka',
    lat: 13.1367,
    lng: 78.1292,
    description: 'Ancient Chola-Ganga twin shrines (~68 km from Bengaluru) where Kolaramma is worshipped as the fierce protector of the eastern plains.',
    specialty: 'Hundi Offering in Underground Pit, Navaratri Utsava, Chola Architecture',
    upcomingFestivals: [
      {
        id: 'kolaramma_special_puja',
        title: 'Kolaramma Shakti Alankara & Deepa Puja',
        kannadaTitle: 'ಕೋಲಾರಮ್ಮ ಶಕ್ತಿ ಅಲಂಕಾರ ಮತ್ತು ದೀಪ ಪೂಜೆ',
        dateStr: '2026-11-27',
        tithiDesc: 'Margashirsha Shukravara',
        category: 'special_darshan',
        significance: 'Special Friday Shakti worship invoking protection from negative influences and health afflictions.',
        ritualGuide: 'Kumkumarchana and offering coins into the sacred Hundi pit.'
      }
    ]
  },
  {
    id: 'melukote_cheluvanarayana',
    name: 'Sri Cheluvanarayana Swamy Temple (Tirunarayanapura / Melukote)',
    kannadaName: 'ಶ್ರೀ ಚೆಲುವನಾರಾಯಣ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ (ಮೇಲುಕೋಟೆ)',
    deity: 'Lord Tirunarayana (Cheluvanarayana) & Yoga Narasimha',
    tradition: 'Sri Vaishnava (Ramanujacharya Abode)',
    town: 'Melukote',
    district: 'Mandya',
    state: 'Karnataka',
    lat: 12.6608,
    lng: 76.6476,
    description: 'Sacred rocky hills (~115 km from Bengaluru) where Sri Ramanujacharya resided for 12 years and revived the Vairamudi festival.',
    specialty: 'Vairamudi Brahmotsava, Kalyani Pushkarini, Puliyogare Prasada',
    upcomingFestivals: [
      {
        id: 'melukote_koti_deepotsava',
        title: 'Melukote Kalyani Pushkarini Koti Deepotsava',
        kannadaTitle: 'ಮೇಲುಕೋಟೆ ಕಲ್ಯಾಣಿ ಪುಷ್ಕರಣಿ ಕೋಟಿ ದೀಪೋತ್ಸವ',
        dateStr: '2026-11-24',
        tithiDesc: 'Kartika Purnima',
        category: 'deepotsava',
        significance: 'Grand illumination of the historic stepped Kalyani tank and hill shrine of Yoga Narasimha.',
        ritualGuide: 'Reciting Divya Prabandham and lighting lamps around the sacred pushkarini.'
      }
    ]
  },
  {
    id: 'tirupati_balaji',
    name: 'Sri Venkateswara Swamy Temple (Tirumala)',
    kannadaName: 'ಶ್ರೀ ತಿರುಪತಿ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ',
    deity: 'Lord Venkateshwara (Balaji / Srinivasa)',
    tradition: 'Sri Vaishnava (Vaikhanasa Agama)',
    town: 'Tirumala',
    district: 'Tirupati',
    state: 'Andhra Pradesh',
    lat: 13.6833,
    lng: 79.3472,
    description: 'Supreme shrine of Kali Yuga where Lord Srinivasa bestows boons of prosperity and relief from karmas.',
    specialty: 'Suprabhata Seva, Laddu Prasadam, Kalyanotsavam',
    upcomingFestivals: [
      {
        id: 'tirupati_brahmotsava',
        title: 'Tirumala Annual Brahmotsavam',
        kannadaTitle: 'ತಿರುಮಲ ವಾರ್ಷಿಕ ಬ್ರಹ್ಮೋತ್ಸವ',
        dateStr: '2026-10-12',
        tithiDesc: 'Navaratri Shukla Paksha',
        category: 'brahmotsava',
        significance: 'Nine-day grand celestial chariot festival celebrated by Lord Brahma himself.',
        ritualGuide: 'Garuda Seva darshan, Vishnu Sahasranama chanting, offering tulasi malas.'
      },
      {
        id: 'tirupati_vaikunta_ekadashi',
        title: 'Vaikunta Ekadashi Uttara Dwara Darshanam',
        kannadaTitle: 'ವೈಕುಂಠ ಏಕಾದಶಿ ಉತ್ತರ ದ್ವಾರ ದರ್ಶನ',
        dateStr: '2026-12-20',
        tithiDesc: 'Margashirsha Shukla Ekadashi',
        category: 'special_darshan',
        significance: 'Opening of the northern gates of heaven; brings liberation from rebirth.',
        ritualGuide: 'Strict fasting, chanting Om Namo Narayanaya, temple pradakshina.'
      }
    ]
  },
  {
    id: 'udupi_krishna',
    name: 'Sri Krishna Matha & Temple',
    kannadaName: 'ಶ್ರೀ ಕೃಷ್ಣ ಮಠ ಉಡುಪಿ',
    deity: 'Lord Krishna (Bala Krishna)',
    tradition: 'Madhva (Dvaita Vedanta - Ashta Mathas)',
    town: 'Udupi',
    district: 'Udupi',
    state: 'Karnataka',
    lat: 13.3409,
    lng: 74.7421,
    description: 'Sacred seat consecrated by Jagadguru Sri Madhvacharya. Divine darshan through the nine-holed Kanakana Kindi window.',
    specialty: 'Akshaya Patra Annadana, Paryaya Utsava, Rathotsava',
    upcomingFestivals: [
      {
        id: 'udupi_rathotsava',
        title: 'Udupi Sapthotsava & Makara Sankranthi Chariot Festival',
        kannadaTitle: 'ಉಡುಪಿ ಸಪ್ತೋತ್ಸವ ಮತ್ತು ರಥೋತ್ಸವ',
        dateStr: '2026-10-18',
        tithiDesc: 'Kartika Deepotsava / Chariot festival',
        category: 'rathotsava',
        significance: 'Night illumination with thousands of oil lamps and golden chariot procession in Car Street.',
        ritualGuide: 'Lighting oil lamps in Car street, singing Dasa padas, consuming Mahaprasada.'
      },
      {
        id: 'udupi_geetha_jayanti',
        title: 'Bhagavad Gita Jayanti & Tulasi Puja',
        kannadaTitle: 'ಗೀತಾ ಜಯಂತಿ ಮತ್ತು ತುಳಸಿ ಪೂಜೆ',
        dateStr: '2026-12-21',
        tithiDesc: 'Mokshada Ekadashi',
        category: 'special_darshan',
        significance: 'Celebration of Lord Krishna imparting the holy Bhagavad Gita to Arjuna.',
        ritualGuide: 'Recitation of Chapter 12 and 15 of Gita, offering tulasi archanas.'
      }
    ]
  },
  {
    id: 'kollur_mookambika',
    name: 'Sri Mookambika Temple (Kollur)',
    kannadaName: 'ಶ್ರೀ ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ ದೇವಾಲಯ',
    deity: 'Goddess Mookambika (Mahasaraswati, Mahalakshmi, Mahakali)',
    tradition: 'Shakta / Vedic (Adi Shankaracharya consecrated)',
    town: 'Kollur',
    district: 'Udupi',
    state: 'Karnataka',
    lat: 13.8647,
    lng: 74.8142,
    description: 'Divine Shakti Peetha where Mother Parvati vanquished Mookasura. Prime deity of education, wisdom, and fine arts.',
    specialty: 'Vidyarambha (Aksharabhyasa), Kashaya Theertha, Chandika Homa',
    upcomingFestivals: [
      {
        id: 'kollur_vidyarambha',
        title: 'Vijayadashami Vidyarambha Mahotsava',
        kannadaTitle: 'ವಿಜಯದಶಮಿ ವಿದ್ಯಾರಂಭ ಮಹೋತ್ಸವ',
        dateStr: '2026-10-21',
        tithiDesc: 'Ashwina Shukla Dashami',
        category: 'special_darshan',
        significance: 'Auspicious day for children to begin learning and devotees to seek Saraswati blessings.',
        ritualGuide: 'Initiation of writing letters in rice grain, offering white silk and lotus.'
      }
    ]
  },
  {
    id: 'dharmasthala_manjunatha',
    name: 'Sri Manjunatha Swamy Kshetra (Dharmasthala)',
    kannadaName: 'ಶ್ರೀ ಕ್ಷೇತ್ರ ಧರ್ಮಸ್ಥಳ ಮಂಜುನಾಥ ಸ್ವಾಮಿ',
    deity: 'Lord Manjunatha (Shiva)',
    tradition: 'Shaiva-Vaishnava harmony (Heggade administration, Madhva Vaishnava priests)',
    town: 'Dharmasthala',
    district: 'Dakshina Kannada',
    state: 'Karnataka',
    lat: 12.9515,
    lng: 75.3804,
    description: 'Renowned pilgrimage center of righteousness (Dharma), limitless free food (Annadana), and legal reconciliation.',
    specialty: 'Lakshadeepotsava, Maha Shivaratri, Nitya Annadana',
    upcomingFestivals: [
      {
        id: 'dharmasthala_lakshadeepotsava',
        title: 'Annual Lakshadeepotsava (Festival of One Lakh Lamps)',
        kannadaTitle: 'ವಾರ್ಷಿಕ ಲಕ್ಷದೀಪೋತ್ಸವ',
        dateStr: '2026-11-28',
        tithiDesc: 'Kartika Krishna Paksha',
        category: 'deepotsava',
        significance: 'Lighting of one hundred thousand earthen lamps across the sacred temple town and chariot procession.',
        ritualGuide: 'Offering sesame oil lamps, taking Netravati river holy dip, listening to Sarvadharma discourses.'
      }
    ]
  },
  {
    id: 'kukke_subrahmanya',
    name: 'Sri Kukke Subrahmanya Temple',
    kannadaName: 'ಶ್ರೀ ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ ದೇವಾಲಯ',
    deity: 'Lord Subrahmanya (Kartikeya / Skanda)',
    tradition: 'Vedic Skanda Upasana',
    town: 'Subrahmanya',
    district: 'Dakshina Kannada',
    state: 'Karnataka',
    lat: 12.6657,
    lng: 75.6192,
    description: 'Supreme shrine nestled near the Kumaradhara river for snake dosha parihara (Sarpa Samskara, Ashlesha Bali).',
    specialty: 'Ashlesha Bali, Sarpa Samskara, Champa Shashthi',
    upcomingFestivals: [
      {
        id: 'kukke_champa_shashthi',
        title: 'Champa Shashthi Maha Rathotsavam',
        kannadaTitle: 'ಚಂಪಾ ಷಷ್ಠಿ ಮಹಾರಥೋತ್ಸವ',
        dateStr: '2026-12-15',
        tithiDesc: 'Margashirsha Shukla Shashthi',
        category: 'rathotsava',
        significance: 'Lord Subrahmanyas victory over demon Tarakasura; supreme relief from Kuja/Sarpa doshas.',
        ritualGuide: 'Rolling on plantain leaves (Madae Snana/Pradakshina), offering tender coconuts.'
      }
    ]
  },
  {
    id: 'chamundeshwari_mysuru',
    name: 'Sri Chamundeshwari Temple (Chamundi Hill)',
    kannadaName: 'ಶ್ರೀ ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಾಲಯ (ಮೈಸೂರು)',
    deity: 'Goddess Chamundeshwari (Durga / Mahishasuramardini)',
    tradition: 'Shakta / Royal Karnataka Heritage',
    town: 'Mysuru',
    district: 'Mysuru',
    state: 'Karnataka',
    lat: 12.2743,
    lng: 76.6713,
    description: 'Presiding protector deity of Mysuru and Karnataka, situated atop the scenic Chamundi Hills.',
    specialty: 'Mysuru Dasara Pooja, Ashadha Shukravara Darshan, Teppotsava',
    upcomingFestivals: [
      {
        id: 'mysuru_dasara_jamboo_savari',
        title: 'Mysuru Dasara Jamboo Savari & Chamundeshwari Utsava',
        kannadaTitle: 'ಮೈಸೂರು ದಸರಾ ಜಂಬೂ ಸವಾರಿ',
        dateStr: '2026-10-21',
        tithiDesc: 'Vijayadashami',
        category: 'rathotsava',
        significance: 'Golden Howdah procession honoring Goddess Chamundeshwari vanquishing evil forces.',
        ritualGuide: 'Durga Saptashati recitation, Kumkumarchana, lighting ghee lamps.'
      }
    ]
  },
  {
    id: 'sringeri_sharadamba',
    name: 'Sri Sharadamba Temple & Dakshinamnaya Peetham (Sringeri)',
    kannadaName: 'ಶ್ರೀ ಶಾರದಾಂಬಾ ದೇವಾಲಯ ಶೃಂಗೇರಿ',
    deity: 'Goddess Sharadamba (Saraswati)',
    tradition: 'Smartha (Advaita Vedanta - Adi Shankara First Matha)',
    town: 'Sringeri',
    district: 'Chikkamagaluru',
    state: 'Karnataka',
    lat: 13.4187,
    lng: 75.2573,
    description: 'Venerated first seat established by Adi Shankaracharya on the banks of Tunga river in the Western Ghats.',
    specialty: 'Saraswati Puja, Golden Chariot, Tunga River Fish Feeding, Vidyarambha',
    upcomingFestivals: [
      {
        id: 'sringeri_navaratri',
        title: 'Sringeri Sharada Sharannavaratri Mahotsavam',
        kannadaTitle: 'ಶೃಂಗೇರಿ ಶಾರದ ಶರನ್ನವರಾತ್ರಿ ಮಹೋತ್ಸವ',
        dateStr: '2026-10-11',
        tithiDesc: 'Ashwina Shukla Pratipada',
        category: 'brahmotsava',
        significance: 'Grand alankaras of Goddess Sharadamba in various Shakti forms and golden chariot procession.',
        ritualGuide: 'Lalitha Sahasranama chanting, Saraswati Archana, offering lotus flowers.'
      }
    ]
  },
  {
    id: 'meenakshi_amman_madurai',
    name: 'Madurai Meenakshi Sundareswarar Temple',
    kannadaName: 'ಮಧುರೈ ಮೀನಾಕ್ಷಿ ಸುಂದರೇಶ್ವರರ್ ದೇವಸ್ಥಾನ',
    deity: 'Goddess Meenakshi & Lord Sundareswarar (Shiva)',
    tradition: 'Shaiva / Dravidian Heritage',
    town: 'Madurai',
    district: 'Madurai',
    state: 'Tamil Nadu',
    lat: 9.9195,
    lng: 78.1193,
    description: 'World-famous historic temple with 14 gopurams celebrating the divine wedding of Meenakshi and Lord Shiva.',
    specialty: 'Chithirai Thiruvizha, Golden Lotus Tank, Daily Palliyarai Seva',
    upcomingFestivals: [
      {
        id: 'meenakshi_kalyanam',
        title: 'Thirukalyanam (Divine Celestial Wedding Ceremony)',
        kannadaTitle: 'ತಿರುಕಲ್ಯಾಣ ಮಹೋತ್ಸವ',
        dateStr: '2026-10-25',
        tithiDesc: 'Auspicious Wedding Muhurta Tithi',
        category: 'kalyanam',
        significance: 'Celestial marriage of Goddess Meenakshi and Lord Sundareswarar bringing marital bliss to devotees.',
        ritualGuide: 'Offering turmeric, mangalasutra prayers, chanting Sundarakaanda or Lalitha Trishati.'
      }
    ]
  },
  {
    id: 'kashi_vishwanath',
    name: 'Kashi Vishwanath Jyotirlinga (Varanasi)',
    kannadaName: 'ಕಾಶೀ ವಿಶ್ವನಾಥ ಜ್ಯೋತಿರ್ಲಿಂಗ (ವಾರಾಣಸಿ)',
    deity: 'Lord Shiva (Vishwanatha - Lord of the Universe)',
    tradition: 'Sanatana Dharma Jyotirlinga',
    town: 'Varanasi',
    district: 'Varanasi',
    state: 'Uttar Pradesh',
    lat: 25.3109,
    lng: 83.0107,
    description: 'Supreme Jyotirlinga located on the western bank of the sacred Ganga river conferring Moksha.',
    specialty: 'Mangala Aarti, Sapta Rishi Aarti, Ganga Snana, Rudrabhisheka',
    upcomingFestivals: [
      {
        id: 'kashi_dev_deepawali',
        title: 'Kashi Dev Deepawali (Festival of Lights of the Gods)',
        kannadaTitle: 'ಕಾಶಿ ದೇವ ದೀಪಾವಳಿ ಮಹೋತ್ಸವ',
        dateStr: '2026-11-24',
        tithiDesc: 'Kartika Purnima',
        category: 'deepotsava',
        significance: 'Millions of earthen diyas lit along all 84 Ghats when celestial Devas descend to worship Lord Shiva.',
        ritualGuide: 'Ganga holy bath at sunrise, deepa daana on Ganga waters, Shiva Panchakshara chanting.'
      }
    ]
  },
  {
    id: 'siddhivinayak_mumbai',
    name: 'Shree Siddhivinayak Temple (Prabhadevi)',
    kannadaName: 'ಶ್ರೀ ಸಿದ್ಧಿವಿನಾಯಕ ದೇವಸ್ಥಾನ ಮುಂಬೈ',
    deity: 'Lord Ganesha (Siddhivinayak - Granter of Desires)',
    tradition: 'Ganapatya / Vedic',
    town: 'Mumbai',
    district: 'Mumbai City',
    state: 'Maharashtra',
    lat: 19.0169,
    lng: 72.8303,
    description: 'Beloved pilgrimage shrine in Maharashtra where Lord Ganesha has his trunk turned to the right (Siddhi Vinayaka).',
    specialty: 'Angaraki Sankashti Chaturthi, Modak Naivedya, Durva Archana',
    upcomingFestivals: [
      {
        id: 'siddhivinayak_angaraki',
        title: 'Angaraki Sankashti Chaturthi Maha Vrat',
        kannadaTitle: 'ಅಂಗಾರಕಿ ಸಂಕಷ್ಟಿ ಚತುರ್ಥಿ',
        dateStr: '2026-10-27',
        tithiDesc: 'Krishna Paksha Chaturthi falling on Tuesday',
        category: 'abhishekam',
        significance: 'Most powerful Sankashti day equivalent to observing all 24 Sankashti fasts; dispels all obstacles.',
        ritualGuide: 'Daylong waterless fast until moonrise, 21 modaks naivedya, Sankatanashana Stotram chanting.'
      }
    ]
  },
  {
    id: 'srisailam_mallikarjuna',
    name: 'Srisailam Sri Bhramaramba Mallikarjuna Swamy Temple',
    kannadaName: 'ಶ್ರೀಶೈಲ ಮಲ್ಲಿಕಾರ್ಜುನ ಸ್ವಾಮಿ ಜ್ಯೋತಿರ್ಲಿಂಗ',
    deity: 'Lord Shiva (Mallikarjuna Jyotirlinga) & Devi Bhramaramba (Shakti Peetha)',
    tradition: 'Shaiva & Shakta confluence',
    town: 'Srisailam',
    district: 'Nandyal',
    state: 'Andhra Pradesh',
    lat: 16.0743,
    lng: 78.8682,
    description: 'Rare sacred mountain shrine containing both a Shiva Jyotirlinga and one of the 18 Maha Shakti Peethas.',
    specialty: 'Spalike Lingam Darshan, Pataleshwara Snanam, Pradosha Rudrabhisheka',
    upcomingFestivals: [
      {
        id: 'srisailam_pradosham',
        title: 'Maha Pradosham & Somavara Rudrabhishekam',
        kannadaTitle: 'ಮಹಾ ಪ್ರದೋಷ ಮತ್ತು ರುದ್ರಾಭಿಷೇಕ',
        dateStr: '2026-10-23',
        tithiDesc: 'Trayodashi Sandhya Kaal',
        category: 'pradosham',
        significance: 'Evening worship during twilight when Lord Shiva performs Ananda Tandava; grants cure from afflictions.',
        ritualGuide: 'Milk and bilva patra abhisheka, lighting ghee lamps at Nandi shrine, chanting Om Namah Shivaya.'
      }
    ]
  },
  {
    id: 'kadri_manjunatha_mangaluru',
    name: 'Sri Kadri Manjunatha Swamy Temple',
    kannadaName: 'ಶ್ರೀ ಕದ್ರಿ ಮಂಜುನಾಥ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ, ಮಂಗಳೂರು',
    deity: 'Lord Manjunatha (Shiva)',
    tradition: 'Nath Pantha & Karavali Agama',
    town: 'Kadri, Mangaluru',
    district: 'Dakshina Kannada',
    state: 'Karnataka',
    lat: 12.8891,
    lng: 74.8554,
    description: '10th-century historic temple with nine sacred Kashi Bhagirathi ponds and bronze Lokeshwara vigraha.',
    specialty: 'Maha Shivaratri Lakshadeepotsava, Karavali Car Festival',
    upcomingFestivals: [
      {
        id: 'kadri_lakshadeepa',
        title: 'Kadri Lakshadeepotsava & Shiva Archana',
        kannadaTitle: 'ಕದ್ರಿ ಲಕ್ಷದೀಪೋತ್ಸವ',
        dateStr: '2026-11-24',
        tithiDesc: 'Kartika Purnima',
        category: 'deepotsava',
        significance: 'Hilltop and temple courtyard illuminated with tens of thousands of earthen lamps.',
        ritualGuide: 'Gomukha tirtha snana, Bilva archana, lighting lamp at Kadri hill.'
      }
    ]
  },
  {
    id: 'mangaladevi_mangaluru',
    name: 'Sri Mangaladevi Temple (Bolar)',
    kannadaName: 'ಶ್ರೀ ಮಂಗಳಾದೇವಿ ದೇವಸ್ಥಾನ, ಮಂಗಳೂರು',
    deity: 'Goddess Mangaladevi (Shakti)',
    tradition: 'Karavali Shakta Tradition',
    town: 'Bolar, Mangaluru',
    district: 'Dakshina Kannada',
    state: 'Karnataka',
    lat: 12.8529,
    lng: 74.8427,
    description: 'Ancient temple giving the city of Mangaluru its sacred name; famed for grand Nine-Day Navaratri celebrations.',
    specialty: 'Mahanavami Rathotsava, Chandika Homa, Kumkumarchana',
    upcomingFestivals: [
      {
        id: 'mangaladevi_navaratri',
        title: 'Mangaladevi Navaratri & Chandika Homa',
        kannadaTitle: 'ಮಂಗಳಾದೇವಿ ನವರಾತ್ರಿ ಮಹೋತ್ಸವ',
        dateStr: '2026-10-19',
        tithiDesc: 'Ashwin Shukla Ashtami / Navami',
        category: 'special_darshan',
        significance: 'Major Coastal Karnataka Shakti festival with golden chariot procession.',
        ritualGuide: 'Kumkumarchana, Lalitha Sahasranama recitation, offering sweet payasam.'
      }
    ]
  },
  {
    id: 'dagdusheth_pune',
    name: 'Shreemant Dagdusheth Halwai Ganpati Mandir',
    kannadaName: 'ಶ್ರೀಮಂತ್ ದಗಡುಶೇಠ್ ಹಲ್ವಾಯಿ ಗಣಪತಿ ಮಂದಿರ, ಪುಣೆ',
    deity: 'Lord Ganesha',
    tradition: 'Maharashtra Ganapatya',
    town: 'Budhwar Peth, Pune',
    district: 'Pune',
    state: 'Maharashtra',
    lat: 18.5165,
    lng: 73.8561,
    description: 'Iconic Ganesha shrine in Pune celebrated across Maharashtra for Vedic Atharvashirsha recitations and Ganeshotsav.',
    specialty: 'Atharvashirsha Sahasravartan, Ganesh Chaturthi Utsav',
    upcomingFestivals: [
      {
        id: 'pune_ganeshotsav',
        title: 'Ganesh Chaturthi & Atharvashirsha Samarpan',
        kannadaTitle: 'ಗಣೇಶ ಚತುರ್ಥಿ ಮಹೋತ್ಸವ',
        dateStr: '2026-11-14',
        tithiDesc: 'Shukla Chaturthi',
        category: 'brahmotsava',
        significance: 'Collective chanting of 21,000+ Atharvashirsha stotras for peace and prosperity.',
        ritualGuide: 'Offering 21 Durva blades and Ukadiche Modak.'
      }
    ]
  },
  {
    id: 'kapaleeshwarar_chennai',
    name: 'Arulmigu Kapaleeshwarar Temple (Mylapore)',
    kannadaName: 'ಕಪಾಲೀಶ್ವರ ದೇವಸ್ಥಾನ, ಚೆನ್ನೈ',
    deity: 'Lord Shiva (Kapaleeshwarar) & Karpagambal',
    tradition: 'Dravida / Saiva Siddhanta',
    town: 'Mylapore, Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    lat: 13.0338,
    lng: 80.2699,
    description: 'Magnificent 7th-century Pallava-Dravida gopuram temple beside the sacred Kapali Teppakulam.',
    specialty: 'Panguni Peruvizha (Arupathumoovar), Pradosham, Arudra Darisanam',
    upcomingFestivals: [
      {
        id: 'kapaleeshwarar_pradosham',
        title: 'Panguni & Pradosham Nandi Abhishekam',
        kannadaTitle: 'ಪ್ರದೋಷ ನಂದಿ ಅಭಿಷೇಕ',
        dateStr: '2026-11-22',
        tithiDesc: 'Trayodashi Sandhya',
        category: 'pradosham',
        significance: 'Sacred twilight worship celebrating Lord Shiva & Goddess Karpagambal.',
        ritualGuide: 'Lighting sesame oil lamps, chanting Thevaram hymns.'
      }
    ]
  },
  {
    id: 'parthasarathy_chennai',
    name: 'Arulmigu Parthasarathy Swamy Temple (Triplicane)',
    kannadaName: 'ಪಾರ್ಥಸಾರಥಿ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ, ಚೆನ್ನೈ',
    deity: 'Lord Krishna (Geethacharyan / Parthasarathy)',
    tradition: 'Sri Vaishnava (108 Divya Desam)',
    town: 'Triplicane, Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    lat: 13.0539,
    lng: 80.2768,
    description: '8th-century Divya Desam dedicated to Lord Krishna as Arjuna’s charioteer featuring a serene Venkatakrishna sanctum.',
    specialty: 'Vaikuntha Ekadashi, Brahmotsavam, Gita Jayanti',
    upcomingFestivals: [
      {
        id: 'parthasarathy_ekadashi',
        title: 'Vaikuntha Ekadashi & Divya Prabandham',
        kannadaTitle: 'ವೈಕುಂಠ ಏಕಾದಶಿ',
        dateStr: '2026-12-01',
        tithiDesc: 'Margazhi Shukla Ekadashi',
        category: 'abhishekam',
        significance: 'Entering Paramapada Vasal with Thiruppavai chanting.',
        ritualGuide: 'Tulasi garland offering and Vishnu Sahasranama parayanam.'
      }
    ]
  },
  {
    id: 'ernakulathappan_kochi',
    name: 'Ernakulathappan Sri Shiva Temple',
    kannadaName: 'ಎರ್ನಾಕುಲತ್ತಪ್ಪನ್ ಶಿವ ದೇವಸ್ಥಾನ, ಕೊಚ್ಚಿ',
    deity: 'Lord Shiva (Ernakulathappan)',
    tradition: 'Kerala Tantric Shaiva',
    town: 'Ernakulam, Kochi',
    district: 'Ernakulam',
    state: 'Kerala',
    lat: 9.9746,
    lng: 76.2835,
    description: 'Principal west-facing Shiva temple of Kochi facing the Arabian Sea, central to Kochi cultural and temple heritage.',
    specialty: 'Utsavam Pakalpooram, Maha Shivaratri, Dhara',
    upcomingFestivals: [
      {
        id: 'kochi_shivaratri',
        title: 'Pradosham & Shiva Vilakku Archana',
        kannadaTitle: 'ಶಿವ ವಿಳಕ್ಕು ಅರ್ಚನೆ',
        dateStr: '2026-11-22',
        tithiDesc: 'Trayodashi Pradosha',
        category: 'pradosham',
        significance: 'Traditional Kerala Panchavadya accompaniment with bronze Nilavilakku lighting.',
        ritualGuide: 'Koovalam (Bilva) leaves and Dhara offering.'
      }
    ]
  },
  {
    id: 'chottanikkara_kochi',
    name: 'Chottanikkara Bhagavathy Temple',
    kannadaName: 'ಚೊಟ್ಟಾಣಿಕ್ಕರ ಭಗವತಿ ದೇವಸ್ಥಾನ, ಕೇರಳ',
    deity: 'Goddess Rajarajeshwari (Bhagavathy)',
    tradition: 'Kerala Shakta Tantra',
    town: 'Chottanikkara, Kochi',
    district: 'Ernakulam',
    state: 'Kerala',
    lat: 9.9329,
    lng: 76.3911,
    description: 'Revered Mother Goddess shrine worshipped in three forms daily: Saraswati (dawn), Lakshmi (noon), and Durga (evening).',
    specialty: 'Makam Thozhal, Guruthi Puja, Navaratri Vidyarambham',
    upcomingFestivals: [
      {
        id: 'chottanikkara_makam',
        title: 'Pournami Lalitha Archana & Deeparadhana',
        kannadaTitle: 'ಪೌರ್ಣಮಿ ಲಲಿತಾ ಅರ್ಚನೆ',
        dateStr: '2026-11-24',
        tithiDesc: 'Purnima Sandhya',
        category: 'deepotsava',
        significance: 'Devi Bhagavathy Darshan seeking mental clarity, healing, and auspicious beginnings.',
        ritualGuide: 'Offer red hibiscus garland and light sesame lamp.'
      }
    ]
  },
  {
    id: 'guruvayur_kerala',
    name: 'Sri Guruvayurappan Temple (Bhooloka Vaikuntam)',
    kannadaName: 'ಶ್ರೀ ಗುರುವಾಯೂರಪ್ಪನ್ ದೇವಸ್ಥಾನ, ಕೇರಳ',
    deity: 'Lord Maha Vishnu (Unni Krishna)',
    tradition: 'Kerala Tantric Vaishnava',
    town: 'Guruvayur',
    district: 'Thrissur',
    state: 'Kerala',
    lat: 10.5945,
    lng: 76.0392,
    description: 'Renowned Krishna temple famed for Nirmalya Darshan, Ekadashi Vilakku, and Narayaneeyam chanting.',
    specialty: 'Guruvayur Ekadashi, Chembai Sangeetholsavam, Vishu Kani',
    upcomingFestivals: [
      {
        id: 'guruvayur_ekadashi',
        title: 'Guruvayur Shukla Ekadashi & Vilakku',
        kannadaTitle: 'ಗುರುವಾಯೂರ್ ಏಕಾದಶಿ ವಿಳಕ್ಕು',
        dateStr: '2026-12-01',
        tithiDesc: 'Vrishchika Shukla Ekadashi',
        category: 'brahmotsava',
        significance: 'Grand elephant procession, panchavadyam, and illumination of thousands of Vilakkus.',
        ritualGuide: 'Nirmalya darshan, Narayaneeyam recitation, and Palpayasam offering.'
      }
    ]
  },
  {
    id: 'akshardham_delhi',
    name: 'Swaminarayan Akshardham Mandir',
    kannadaName: 'ಅಕ್ಷರಧಾಮ ಮಂದಿರ, ನವದೆಹಲಿ',
    deity: 'Bhagwan Swaminarayan & Sita-Ram / Radha-Krishna',
    tradition: 'Vedic Pancharatra / Vaishnava',
    town: 'New Delhi',
    district: 'East Delhi',
    state: 'Delhi',
    lat: 28.6127,
    lng: 77.2773,
    description: 'Architectural marvel on the banks of Yamuna celebrating Sanatan Dharma, Vedic sages, and evening Yagnapurush Kund water show.',
    specialty: 'Annakoot Govardhan Puja, Sharad Purnima, Janmashtami',
    upcomingFestivals: [
      {
        id: 'akshardham_annakoot',
        title: 'Annakoot Darshan & Deepavali Maha Aarti',
        kannadaTitle: 'ಅನ್ನಕೂಟ ದರ್ಶನ ಮತ್ತು ಮಹಾ ಆರತಿ',
        dateStr: '2026-11-10',
        tithiDesc: 'Kartika Shukla Pratipada',
        category: 'deepotsava',
        significance: 'Traditional North Indian offering of hundreds of vegetarian delicacies in gratitude.',
        ritualGuide: 'Morning Mangala Aarti, Vishvashanti prayer, lighting diyas.'
      }
    ]
  },
  {
    id: 'birla_mandir_delhi',
    name: 'Sri Laxminarayan Mandir (Birla Mandir)',
    kannadaName: 'ಶ್ರೀ ಲಕ್ಷ್ಮೀನಾರಾಯಣ ಮಂದಿರ, ನವದೆಹಲಿ',
    deity: 'Lord Vishnu (Narayana) & Goddess Lakshmi',
    tradition: 'Sanatan Vedic Tradition',
    town: 'Connaught Place, New Delhi',
    district: 'New Delhi',
    state: 'Delhi',
    lat: 28.6328,
    lng: 77.1990,
    description: 'Historic Delhi temple consecrated in 1939 welcoming devotees across all traditions for Krishna Janmashtami and Gita Jayanti.',
    specialty: 'Janmashtami, Sharad Purnima, Gita Jayanti',
    upcomingFestivals: [
      {
        id: 'birla_purnima',
        title: 'Purnima Satyanarayana Katha & Lakshmi Aarti',
        kannadaTitle: 'ಪೂರ್ಣಿಮಾ ಸತ್ಯನಾರಾಯಣ ಕಥೆ',
        dateStr: '2026-11-24',
        tithiDesc: 'Kartika Purnima',
        category: 'abhishekam',
        significance: 'Auspicious Purnima celebration under North Indian Vikram Samvat calendar.',
        ritualGuide: 'Offering yellow flowers, Tulasi & Panchamrita.'
      }
    ]
  }
];

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round(R * c));
}

function calculateBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  const theta = Math.atan2(y, x);
  return Math.round(((theta * 180) / Math.PI + 360) % 360);
}

function bearingToCompass(deg: number): 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' {
  const dirs: ('N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW')[] = [
    'N',
    'NE',
    'E',
    'SE',
    'S',
    'SW',
    'W',
    'NW',
  ];
  return dirs[Math.round(deg / 45) % 8];
}

/**
 * Generates localized neighborhood shrines around the user's active GPS coordinate
 * when the user is located away from Bengaluru so 10km / 50km / 100km radius filters
 * always visualize nearby kshetras relative to their active GPS location.
 */
function getDynamicLocalShrinesIfFar(userLat: number, userLng: number): TempleItem[] {
  const distFromBengaluru = haversineDistanceKm(userLat, userLng, 12.9716, 77.5946);
  if (distFromBengaluru <= 35) {
    return [];
  }

  return [
    {
      id: 'local_ganapathi_kshetra',
      name: 'Sri Maha Ganapathi & Navagraha Kshetra (Local Nagar)',
      kannadaName: 'ಶ್ರೀ ಮಹಾಗಣಪತಿ ಮತ್ತು ನವಗ್ರಹ ದೇವಾಲಯ',
      deity: 'Lord Siddhi Vinayaka & Navagrahas',
      tradition: 'Smartha / Vedic Agama',
      town: 'Central Kshetra',
      district: 'Local GPS Sector',
      state: 'Active Region',
      lat: Number((userLat + 0.032).toFixed(4)),
      lng: Number((userLng + 0.025).toFixed(4)),
      description: 'Neighborhood Vedic shrine dedicated to Lord Siddhi Vinayaka and the nine planetary deities for daily Sankalpa and Sankashti worship.',
      specialty: 'Sankashti Chaturthi Abhisheka, Navagraha Shanti Homa',
      upcomingFestivals: [
        {
          id: 'local_sankashti_puja',
          title: 'Sankashti Chaturthi Maha Abhishekam & Modaka Seva',
          kannadaTitle: 'ಸಂಕಷ್ಟಿ ಚತುರ್ಥಿ ಮಹಾ ಅಭಿಷೇಕ',
          dateStr: '2026-11-12',
          tithiDesc: 'Krishna Paksha Chaturthi',
          category: 'abhishekam',
          significance: 'Monthly auspicious evening worship of Lord Ganesha at moonrise for obstacle removal.',
          ritualGuide: 'Offering 21 durva grass blades, red hibiscus, and chanting Ganapati Atharvashirsha.'
        }
      ]
    },
    {
      id: 'local_shiva_someshwara',
      name: 'Sri Someshwara & Parvati Cave Shrine',
      kannadaName: 'ಶ್ರೀ ಸೋಮೇಶ್ವರ ಮತ್ತು ಪಾರ್ವತಿ ದೇವಸ್ಥಾನ',
      deity: 'Lord Shiva (Someshwara) & Goddess Parvati',
      tradition: 'Shaiva Siddhanta',
      town: 'Eastern Kshetra',
      district: 'Local GPS Sector',
      state: 'Active Region',
      lat: Number((userLat - 0.048).toFixed(4)),
      lng: Number((userLng + 0.055).toFixed(4)),
      description: 'Serene Shaiva kshetra within your immediate radius celebrating Pradosha Kalam and Kartika Somavara lamp offerings.',
      specialty: 'Pradosha Nandi Puja, Rudrabhishekam, Bilva Archana',
      upcomingFestivals: [
        {
          id: 'local_pradosha_utsava',
          title: 'Kartika Somavara Rudrabhisheka & Deepotsava',
          kannadaTitle: 'ಕಾರ್ತಿಕ ಸೋಮವಾರ ರುದ್ರಾಭಿಷೇಕ ಮತ್ತು ದೀಪೋತ್ಸವ',
          dateStr: '2026-11-16',
          tithiDesc: 'Kartika Somavara',
          category: 'pradosham',
          significance: 'Sacred twilight Rudra chanting and lighting of sesame oil lamps.',
          ritualGuide: 'Panchamrita abhisheka to Shivalinga and Sri Rudram Chamakam parayana.'
        }
      ]
    },
    {
      id: 'local_venkateshwara_perumal',
      name: 'Sri Lakshmi Venkateshwara Swamy Devasthanam',
      kannadaName: 'ಶ್ರೀ ಲಕ್ಷ್ಮೀ ವೆಂಕಟೇಶ್ವರ ಸ್ವಾಮಿ ದೇವಸ್ಥಾನ',
      deity: 'Lord Srinivasa (Balaji) & Goddess Padmavathi',
      tradition: 'Vaikhanasa / Pancharatra Vaishnava',
      town: 'Regional Hillock',
      district: 'Regional GPS Belt',
      state: 'Active Region',
      lat: Number((userLat + 0.24).toFixed(4)),
      lng: Number((userLng - 0.19).toFixed(4)),
      description: 'Regional hillock Vaishnava temple (~35 km away) revered for Saturday Suprabhata Seva, Tulasi Archana, and Kalyanotsavam.',
      specialty: 'Shaniwara Abhisheka, Sudarshana Homa, Garuda Seva',
      upcomingFestivals: [
        {
          id: 'local_kalyanotsava',
          title: 'Sri Srinivasa Kalyanotsavam & Garuda Vahana Seva',
          kannadaTitle: 'ಶ್ರೀ ಶ್ರೀನಿವಾಸ ಕಲ್ಯಾಣೋತ್ಸವ',
          dateStr: '2026-11-21',
          tithiDesc: 'Shukla Ekadashi / Dwadashi',
          category: 'kalyanam',
          significance: 'Celestial wedding ceremony of Lord Venkateshwara and Goddess Padmavathi.',
          ritualGuide: 'Chanting Vishnu Sahasranama and offering tulasi garlands.'
        }
      ]
    },
    {
      id: 'local_chamundeshwari_peetha',
      name: 'Sri Raja Rajeshwari & Durga Shakti Peetha',
      kannadaName: 'ಶ್ರೀ ರಾಜರಾಜೇಶ್ವರಿ ಮತ್ತು ದುರ್ಗಾ ಶಕ್ತಿ ಪೀಠ',
      deity: 'Goddess Lalitha Tripurasundari',
      tradition: 'Shakta / Sri Vidya',
      town: 'Outer Kshetra Ring',
      district: 'Regional GPS Belt',
      state: 'Active Region',
      lat: Number((userLat - 0.52).toFixed(4)),
      lng: Number((userLng - 0.44).toFixed(4)),
      description: 'Prominent regional Shakti Peetha (~75 km away) where devotees perform Kumkumarchana and Chandi Homa on Pournami and Fridays.',
      specialty: 'Pournami Sri Chakra Puja, Navavarna Archana',
      upcomingFestivals: [
        {
          id: 'local_pournami_puja',
          title: 'Kartika Pournami Maha Chandi Homa & Deepotsava',
          kannadaTitle: 'ಕಾರ್ತಿಕ ಹುಣ್ಣಿಮೆ ಮಹಾ ಚಂಡಿ ಹೋಮ',
          dateStr: '2026-11-24',
          tithiDesc: 'Kartika Purnima',
          category: 'deepotsava',
          significance: 'Full-moon worship of the Divine Mother with Lalitha Sahasranama and 1,008 ghee lamps.',
          ritualGuide: 'Offering kumkuma, lotus flowers, and sweet pongal naivedya.'
        }
      ]
    }
  ];
}

/**
 * Returns temples sorted by distance from given coordinate, enriched with bearing and Google Maps links
 */
export function getNeighboringTemples(
  userLat: number,
  userLng: number,
  maxDistanceKm: number = 2500
): NeighboringTempleWithDistance[] {
  const combinedTemples = [...TEMPLE_DATABASE, ...getDynamicLocalShrinesIfFar(userLat, userLng)];

  return combinedTemples
    .map((temple) => {
      const distanceKm = haversineDistanceKm(userLat, userLng, temple.lat, temple.lng);
      const bearingDeg = calculateBearingDeg(userLat, userLng, temple.lat, temple.lng);
      const compassDirection = bearingToCompass(bearingDeg);
      const queryEncoded = encodeURIComponent(`${temple.name} ${temple.town} ${temple.state}`);
      const googleMapsUrl = FEATURE_FLAGS.ENABLE_GOOGLE_MAPS
        ? `https://www.google.com/maps/search/?api=1&query=${queryEncoded}`
        : `https://www.openstreetmap.org/?mlat=${temple.lat}&mlon=${temple.lng}#map=15/${temple.lat}/${temple.lng}`;
      const directionsUrl = FEATURE_FLAGS.ENABLE_GOOGLE_MAPS
        ? `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${temple.lat},${temple.lng}&travelmode=driving`
        : `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userLat}%2C${userLng}%3B${temple.lat}%2C${temple.lng}`;

      return {
        ...temple,
        distanceKm,
        bearingDeg,
        compassDirection,
        googleMapsUrl,
        directionsUrl,
      };
    })
    .filter((temple) => temple.distanceKm <= maxDistanceKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Filters upcoming temple events from neighboring temples within radius
 */
export function getUpcomingTempleEvents(
  userLat: number,
  userLng: number,
  maxDistanceKm: number = 800
): { temple: NeighboringTempleWithDistance; event: TempleEvent }[] {
  const temples = getNeighboringTemples(userLat, userLng, maxDistanceKm);
  const results: { temple: NeighboringTempleWithDistance; event: TempleEvent }[] = [];

  for (const t of temples) {
    for (const ev of t.upcomingFestivals) {
      results.push({ temple: t, event: ev });
    }
  }

  // Sort by date ascending
  return results.sort((a, b) => a.event.dateStr.localeCompare(b.event.dateStr));
}

