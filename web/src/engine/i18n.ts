import { Language } from '../types/kalayantra';
import {
  MASAS,
  NAKSHATRAS,
  RASHIS,
  TITHI_NAMES,
  VAARAS,
  YOGAS,
  KARANAS,
  GRAHAS,
} from './kosha';

export interface UiStrings {
  appName: string;
  tagline: string;
  motto: string;
  offlineBadge: string;
  settings: string;
  alerts: string;
  refresh: string;
  done: string;
  close: string;
  search: string;
  allLists: string;
  tabs: {
    panchanga: string;
    kaladarshana: string;
    muhurta: string;
    agnikarya: string;
    kundali: string;
    dasha: string;
    gochara: string;
    ashtakoota: string;
    bodha: string;
    vidya: string;
    festivals: string;
    mytithis: string;
    saved: string;
  };
  controls: {
    today: string;
    udaya: string;
    live: string;
    current: string;
    masa: string;
    amavasyanta: string;
    purnimanta: string;
    era: string;
    vikramSamvat: string;
    vikramKartak: string;
    shakaSamvat: string;
    saura: string;
    selectCity: string;
  };
  panchanga: {
    fiveLimbs: string;
    festivalsHeader: string;
    tithi: string;
    nakshatra: string;
    yoga: string;
    karana: string;
    vaara: string;
    suryaNakshatra: string;
    lagna: string;
    suryaHorizon: string;
    chandraHorizon: string;
    keyCoordinates: string;
    sunrise: string;
    noon: string;
    sunset: string;
    arunodaya: string;
    moonrise: string;
    moonset: string;
    midnight: string;
    moonPhase: string;
    shakaYear: string;
    vikramYear: string;
    kaliYear: string;
    ends: string;
    started: string;
    next: string;
    activeNow: string;
    completed: string;
    kshaya: string;
    vriddhi: string;
    daylightProgress: string;
    auspicious: string;
    inauspicious: string;
    deity: string;
    lord: string;
    nature: string;
    pada: string;
    shukla: string;
    krishna: string;
    paksha: string;
    day: string;
    vedicTime: string;
    openInPanchanga: string;
    dayInspector: string;
    noMajorFast: string;
  };
  settingsModal: {
    title: string;
    subtitle: string;
    visibleLists: string;
    defaultBadge: string;
    noListsSelected: string;
    listsActive: string;
  };
  festivalsDir: {
    badge: string;
    subtitle: string;
    fromToday: string;
    samvatsaraUgadi: string;
    samvatsaraPdf: string;
    excelCsv: string;
    exportLang: string;
    searchPlaceholder: string;
    loading: string;
    noMatches: string;
    showing: string;
    observances: string;
    colDate: string;
    colTithi: string;
    colDay: string;
    colEvent: string;
    colNotes: string;
  };
}

const DEVA_TO_KANNADA: Record<string, string> = {
  '\u0901': '\u0C82', '\u0902': '\u0C82', '\u0903': '\u0C83',
  '\u0905': '\u0C85', '\u0906': '\u0C86', '\u0907': '\u0C87', '\u0908': '\u0C88',
  '\u0909': '\u0C89', '\u090A': '\u0C8A', '\u090B': '\u0C8B', '\u090F': '\u0C8F',
  '\u0910': '\u0C90', '\u0913': '\u0C93', '\u0914': '\u0C94',
  '\u0915': '\u0C95', '\u0916': '\u0C96', '\u0917': '\u0C97', '\u0918': '\u0C98', '\u0919': '\u0C99',
  '\u091A': '\u0C9A', '\u091B': '\u0C9B', '\u091C': '\u0C9C', '\u091D': '\u0C9D', '\u091E': '\u0C9E',
  '\u091F': '\u0C9F', '\u0920': '\u0CA0', '\u0921': '\u0CA1', '\u0922': '\u0CA2', '\u0923': '\u0CA3',
  '\u0924': '\u0CA4', '\u0925': '\u0CA5', '\u0926': '\u0CA6', '\u0927': '\u0CA7', '\u0928': '\u0CA8',
  '\u092A': '\u0CAA', '\u092B': '\u0CAB', '\u092C': '\u0CAC', '\u092D': '\u0CAD', '\u092E': '\u0CAE',
  '\u092F': '\u0CAF', '\u0930': '\u0CB0', '\u0932': '\u0CB2', '\u0933': '\u0CB3', '\u0935': '\u0CB5',
  '\u0936': '\u0CB6', '\u0937': '\u0CB7', '\u0938': '\u0CB8', '\u0939': '\u0CB9',
  '\u093C': '', '\u093D': '\u0CBD',
  '\u093E': '\u0CBE', '\u093F': '\u0CBF', '\u0940': '\u0CC0', '\u0941': '\u0CC1',
  '\u0942': '\u0CC2', '\u0943': '\u0CC3', '\u0947': '\u0CC7', '\u0948': '\u0CC8',
  '\u094B': '\u0CCB', '\u094C': '\u0CCC', '\u094D': '\u0CCD', '\u0950': '\u0C93\u0C82',
  '\u0966': '\u0CE6', '\u0967': '\u0CE7', '\u0968': '\u0CE8', '\u0969': '\u0CE9', '\u096A': '\u0CEA',
  '\u096B': '\u0CEB', '\u096C': '\u0CEC', '\u096D': '\u0CED', '\u096E': '\u0CEE', '\u096F': '\u0CEF',
};

export function devaToKannada(text: string): string {
  if (!text) return '';
  const normalized = text
    .replace(/\u0919\u094D(?=[\u0915-\u0918])/g, '\u0902')
    .replace(/\u091E\u094D(?=[\u091A-\u091D])/g, '\u0902')
    .replace(/\u0923\u094D(?=[\u091F-\u0922])/g, '\u0902')
    .replace(/\u0928\u094D(?=[\u0924-\u0927])/g, '\u0902')
    .replace(/\u092E\u094D(?=[\u092A-\u092D])/g, '\u0902');
  let out = '';
  for (const ch of normalized) {
    out += ch in DEVA_TO_KANNADA ? DEVA_TO_KANNADA[ch] : ch;
  }
  return out;
}

const EN: UiStrings = {
  appName: 'Kalayantra',
  tagline: 'Precise Panchanga, Dharmashastra Rules, Jyotisha Reasoning Graph & High-Precision Astronomy',
  motto: 'The Wheel of Time Turns',
  offlineBadge: 'Vedic Engine',
  settings: 'Settings',
  alerts: 'Alerts',
  refresh: 'Refresh',
  done: 'Done',
  close: 'Close',
  search: 'Search',
  allLists: 'All Lists',
  tabs: {
    panchanga: 'Panchanga',
    kaladarshana: 'Kaladarshana',
    muhurta: 'Hora & Muhurta',
    agnikarya: 'Muhurta Selector',
    kundali: 'Kundali & Vargas',
    dasha: 'Vimshottari Dasha',
    gochara: 'Gochara (Transits)',
    ashtakoota: 'Ashtakoota (Gun Milan)',
    bodha: 'KalaBodha & Medha',
    vidya: 'KalaVidya (Concepts)',
    festivals: 'Festivals & Vratas',
    mytithis: 'My Tithis',
    saved: 'Saved',
  },
  controls: {
    today: 'Today',
    udaya: 'Udaya (Sunrise)',
    live: 'Live',
    current: 'Current',
    masa: 'Masa:',
    amavasyanta: 'Amavasyanta',
    purnimanta: 'Purnimanta',
    era: 'Era:',
    vikramSamvat: 'Vikram Samvat (Chaitradi)',
    vikramKartak: 'Vikram Kartak (Kartikadi)',
    shakaSamvat: 'Shalivahana Shaka',
    saura: 'Saura (Solar)',
    selectCity: 'Select City',
  },
  panchanga: {
    fiveLimbs: 'Five Limbs of the Day (Panchanga)',
    festivalsHeader: 'Festivals & Dharmashastra Observances',
    tithi: '1. Tithi (Lunar Day)',
    nakshatra: '2. Nakshatra (Star)',
    yoga: '3. Yoga (Lunisolar)',
    karana: '4. Karana (Half Tithi)',
    vaara: '5. Vaara (Weekday)',
    suryaNakshatra: 'Surya Nakshatra (Solar Constellation)',
    lagna: 'Lagna (Ascendant)',
    suryaHorizon: 'Surya (Solar Horizon)',
    chandraHorizon: 'Chandra (Lunar Horizon)',
    keyCoordinates: 'Key Astrological Coordinates (Surya Nakshatra & Lagna)',
    sunrise: 'Sunrise (Udaya)',
    noon: 'Madhyahna (Noon)',
    sunset: 'Sunset (Asta)',
    arunodaya: 'Arunodaya',
    moonrise: 'Moonrise',
    moonset: 'Moonset',
    midnight: 'Nishitha (Midnight)',
    moonPhase: 'Moon Phase',
    shakaYear: 'Shaka Year',
    vikramYear: 'Vikrama Samvat',
    kaliYear: 'Kali Yuga',
    ends: 'Ends',
    started: 'Started',
    next: 'Next',
    activeNow: 'Active now',
    completed: 'Completed',
    kshaya: 'Kshaya',
    vriddhi: 'Vriddhi',
    daylightProgress: 'Daylight Progress (Sunrise → Sunset)',
    auspicious: 'Shubha',
    inauspicious: 'Ashubha',
    deity: 'Deity',
    lord: 'Lord',
    nature: 'Nature',
    pada: 'Pada',
    shukla: 'Shukla',
    krishna: 'Krishna',
    paksha: 'Paksha',
    day: 'Day',
    vedicTime: 'Vedic Time',
    openInPanchanga: 'Open in Core Panchanga',
    dayInspector: 'Day Inspector',
    noMajorFast: 'No major scriptural fast or observance on this date.',
  },
  settingsModal: {
    title: 'Calendar & Festival Settings',
    subtitle: 'Choose which festival lists appear in Kaladarshana, Panchanga & Widget',
    visibleLists: 'Visible Festival Lists',
    defaultBadge: 'Default',
    noListsSelected: 'No lists selected',
    listsActive: 'lists active',
  },
  festivalsDir: {
    badge: 'Festivals, Events & Vratas',
    subtitle: 'Filter by one or multiple lists, or generate a printable Samvatsara PDF / Excel sheet.',
    fromToday: 'From Today',
    samvatsaraUgadi: 'Samvatsara (Ugadi)',
    samvatsaraPdf: 'Samvatsara PDF',
    excelCsv: 'Excel / CSV',
    exportLang: 'Export Language',
    searchPlaceholder: "Search by festival name, Ekadashi, Sankranti, month, or date...",
    loading: 'Loading chronological festival calendar...',
    noMatches: 'No festivals or observances match your selected list(s) and search.',
    showing: 'Showing',
    observances: 'observances',
    colDate: 'Date',
    colTithi: 'Tithi',
    colDay: 'Day',
    colEvent: 'Event / Vishesha',
    colNotes: 'Notes',
  },
};

const IAST: UiStrings = {
  appName: 'Kālayantra',
  tagline: 'Śuddha Pañcāṅga, Dharmaśāstra Nirṇaya, Jyotiṣa & Khagola Gaṇita',
  motto: 'Kālacakraṃ Pravarttate',
  offlineBadge: 'Vaidika Yantra',
  settings: 'Vinyāsa',
  alerts: 'Sūcanā',
  refresh: 'Navīkaraṇa',
  done: 'Samāpta',
  close: 'Bandha',
  search: 'Anveṣaṇa',
  allLists: 'Sarva Sūcī',
  tabs: {
    panchanga: 'Pañcāṅga',
    kaladarshana: 'Kāladarśana',
    muhurta: 'Horā & Muhūrta',
    agnikarya: 'Muhūrta Cayanakartā',
    kundali: 'Kuṇḍalī & Vargas',
    dasha: 'Viṃśottarī Daśā',
    gochara: 'Gocara',
    ashtakoota: 'Aṣṭakūṭa Milāna',
    bodha: 'Kālabodha & Medhā',
    vidya: 'Kālavidyā',
    festivals: 'Utsava & Vrata',
    mytithis: 'Mama Tithi',
    saved: 'Saṅgraha',
  },
  controls: {
    today: 'Adya',
    udaya: 'Udaya (Sūryodaya)',
    live: 'Pratyakṣa',
    current: 'Vartamāna',
    masa: 'Māsa:',
    amavasyanta: 'Amāvāsyānta',
    purnimanta: 'Pūrṇimānta',
    era: 'Saṃvat:',
    vikramSamvat: 'Vikrama Saṃvat (Caitrādi)',
    vikramKartak: 'Vikrama Kārtaka (Kārtikādi)',
    shakaSamvat: 'Śālivāhana Śaka',
    saura: 'Saura (Sūrya)',
    selectCity: 'Nagara',
  },
  panchanga: {
    fiveLimbs: 'Pañcāṅga (Pañca Aṅgāni)',
    festivalsHeader: 'Utsava & Dharmaśāstra Vratāni',
    tithi: '1. Tithi',
    nakshatra: '2. Nakṣatra',
    yoga: '3. Yoga',
    karana: '4. Karaṇa',
    vaara: '5. Vāra',
    suryaNakshatra: 'Sūrya Nakṣatra',
    lagna: 'Lagna',
    suryaHorizon: 'Sūrya Kṣitija',
    chandraHorizon: 'Candra Kṣitija',
    keyCoordinates: 'Jyotiṣa Sthiti (Sūrya Nakṣatra & Lagna)',
    sunrise: 'Sūryodaya',
    noon: 'Madhyāhna',
    sunset: 'Sūryāsta',
    arunodaya: 'Aruṇodaya',
    moonrise: 'Candrodaya',
    moonset: 'Candrāsta',
    midnight: 'Niśītha',
    moonPhase: 'Candra Kalā',
    shakaYear: 'Śaka Varṣa',
    vikramYear: 'Vikrama Saṃvat',
    kaliYear: 'Kali Yuga',
    ends: 'Samāpti',
    started: 'Ārambha',
    next: 'Agre',
    activeNow: 'Vartamāna',
    completed: 'Pūrṇa',
    kshaya: 'Kṣaya',
    vriddhi: 'Vṛddhi',
    daylightProgress: 'Dinamāna (Sūryodaya → Sūryāsta)',
    auspicious: 'Śubha',
    inauspicious: 'Aśubha',
    deity: 'Devatā',
    lord: 'Adhipati',
    nature: 'Svabhāva',
    pada: 'Pāda',
    shukla: 'Śukla',
    krishna: 'Kṛṣṇa',
    paksha: 'Pakṣa',
    day: 'Dina',
    vedicTime: 'Vaidika Samaya',
    openInPanchanga: 'Pañcāṅge Darśaya',
    dayInspector: 'Dina Vivaraṇa',
    noMajorFast: 'Asmin dine ko’pi viśeṣa utsavaḥ nāsti.',
  },
  settingsModal: {
    title: 'Kāladarśana & Utsava Vinyāsa',
    subtitle: 'Utsava sūcīḥ cinuta (Kāladarśana, Pañcāṅga & Widget)',
    visibleLists: 'Dṛśya Utsava Sūcīḥ',
    defaultBadge: 'Mūla',
    noListsSelected: 'Na kācit sūcī citā',
    listsActive: 'sūcīḥ sakriyāḥ',
  },
  festivalsDir: {
    badge: 'Utsava, Kāryakrama & Vratāni',
    subtitle: 'Sūcīḥ cinuta athavā Saṃvatsara PDF / Excel patrikāṃ nirmāta.',
    fromToday: 'Adya Prabhṛti',
    samvatsaraUgadi: 'Saṃvatsara (Yugādi)',
    samvatsaraPdf: 'Saṃvatsara PDF',
    excelCsv: 'Excel / CSV',
    exportLang: 'Bhāṣā',
    searchPlaceholder: 'Utsava, Ekādaśī, Saṅkrānti, Māsa anveṣaṇa...',
    loading: 'Utsava sūcī gaṇanā...',
    noMatches: 'Ko’pi utsavaḥ na labdhaḥ.',
    showing: 'Darśitam',
    observances: 'utsavāḥ',
    colDate: 'Dināṅka',
    colTithi: 'Tithi',
    colDay: 'Vāra',
    colEvent: 'Viśeṣa / Utsava',
    colNotes: 'Ṭippaṇī',
  },
};

const DEVANAGARI: UiStrings = {
  appName: 'कालयन्त्र',
  tagline: 'शुद्ध पञ्चाङ्ग, धर्मशास्त्र निर्णय, ज्योतिष तर्क एवं खगोल गणित',
  motto: '॥ कालचक्रं प्रवर्त्तते ॥',
  offlineBadge: 'वैदिक यन्त्र',
  settings: 'विन्यास',
  alerts: 'सूचना',
  refresh: 'पुनश्च',
  done: 'पूर्ण',
  close: 'बन्द करें',
  search: 'खोजें',
  allLists: 'सभी सूचियाँ',
  tabs: {
    panchanga: 'पञ्चाङ्ग',
    kaladarshana: 'कालदर्शन',
    muhurta: 'होरा एवं मुहूर्त',
    agnikarya: 'मुहूर्त चयनकर्ता',
    kundali: 'कुण्डली एवं वर्ग',
    dasha: 'विंशोत्तरी दशा',
    gochara: 'गोचर',
    ashtakoota: 'अष्टकूट मिलान',
    bodha: 'कालबोध एवं मेधा',
    vidya: 'कालविद्या',
    festivals: 'उत्सव एवं व्रत',
    mytithis: 'मेरी तिथियाँ',
    saved: 'सङ्ग्रह',
  },
  controls: {
    today: 'आज',
    udaya: 'उदय (सूर्योदय)',
    live: 'प्रत्यक्ष',
    current: 'वर्तमान',
    masa: 'मास:',
    amavasyanta: 'अमावस्यान्त',
    purnimanta: 'पूर्णिमान्त',
    era: 'संवत्:',
    vikramSamvat: 'विक्रम संवत् (चैत्रादि)',
    vikramKartak: 'विक्रम कार्तक (कार्तिकादि)',
    shakaSamvat: 'शालिवाहन शक',
    saura: 'सौर पञ्चाङ्ग',
    selectCity: 'नगर चुनें',
  },
  panchanga: {
    fiveLimbs: 'दिन के पञ्चाङ्ग (पञ्च अङ्ग)',
    festivalsHeader: 'उत्सव, व्रत एवं धर्मशास्त्र पर्व',
    tithi: '१. तिथि',
    nakshatra: '२. नक्षत्र',
    yoga: '३. योग',
    karana: '४. करण',
    vaara: '५. वार',
    suryaNakshatra: 'सूर्य नक्षत्र',
    lagna: 'लग्न',
    suryaHorizon: 'सूर्य क्षितिज',
    chandraHorizon: 'चन्द्र क्षितिज',
    keyCoordinates: 'प्रमुख ज्योतिषीय स्थिति (सूर्य नक्षत्र एवं लग्न)',
    sunrise: 'सूर्योदय',
    noon: 'मध्याह्न',
    sunset: 'सूर्यास्त',
    arunodaya: 'अरुणोदय',
    moonrise: 'चन्द्रोदय',
    moonset: 'चन्द्रास्त',
    midnight: 'निशीथ (मध्यरात्रि)',
    moonPhase: 'चन्द्र कला',
    shakaYear: 'शक वर्ष',
    vikramYear: 'विक्रम संवत्',
    kaliYear: 'कलियुग वर्ष',
    ends: 'समाप्ति',
    started: 'आरम्भ',
    next: 'अगला',
    activeNow: 'वर्तमान',
    completed: 'पूर्ण',
    kshaya: 'क्षय',
    vriddhi: 'वृद्धि',
    daylightProgress: 'दिनमान (सूर्योदय → सूर्यास्त)',
    auspicious: 'शुभ',
    inauspicious: 'अशुभ',
    deity: 'देवता',
    lord: 'अधिपति',
    nature: 'स्वभाव',
    pada: 'पाद',
    shukla: 'शुक्ल',
    krishna: 'कृष्ण',
    paksha: 'पक्ष',
    day: 'दिन',
    vedicTime: 'वैदिक समय',
    openInPanchanga: 'पञ्चाङ्ग में खोलें',
    dayInspector: 'दिन विवरण',
    noMajorFast: 'इस दिन कोई प्रमुख व्रत या उत्सव नहीं है।',
  },
  settingsModal: {
    title: 'कालदर्शन एवं उत्सव विन्यास',
    subtitle: 'पञ्चाङ्ग, कालदर्शन और विजेट में दिखने वाली सूचियाँ चुनें',
    visibleLists: 'उपलब्ध उत्सव सूचियाँ',
    defaultBadge: 'प्रमुख',
    noListsSelected: 'कोई सूची चयनित नहीं',
    listsActive: 'सूचियाँ सक्रिय',
  },
  festivalsDir: {
    badge: 'उत्सव, आयोजन एवं व्रत',
    subtitle: 'एक या अधिक सूचियाँ चुनें, या संवत्सर PDF / Excel पत्रिका डाउनलोड करें।',
    fromToday: 'आज से',
    samvatsaraUgadi: 'संवत्सर (युगादि से)',
    samvatsaraPdf: 'संवत्सर PDF',
    excelCsv: 'Excel / CSV',
    exportLang: 'भाषा',
    searchPlaceholder: 'उत्सव, एकादशी, संक्रांति, मास या दिनांक खोजें...',
    loading: 'उत्सव सूची की गणना हो रही है...',
    noMatches: 'चयनित सूची में कोई उत्सव नहीं मिला।',
    showing: 'प्रदर्शित',
    observances: 'उत्सव',
    colDate: 'दिनांक',
    colTithi: 'तिथि',
    colDay: 'वार',
    colEvent: 'विशेष / उत्सव',
    colNotes: 'टिप्पणी',
  },
};

const KANNADA: UiStrings = {
  appName: 'ಕಾಲಯಂತ್ರ',
  tagline: 'ಶುದ್ಧ ಪಂಚಾಂಗ, ಧರ್ಮಶಾಸ್ತ್ರ ನಿರ್ಣಯ, ಜ್ಯೋತಿಷ್ಯ ಮತ್ತು ಖಗೋಳ ಗಣಿತ',
  motto: '॥ ಕಾಲಚಕ್ರಂ ಪ್ರವರ್ತತೇ ॥',
  offlineBadge: 'ವೈದಿಕ ಯಂತ್ರ',
  settings: 'ಸಿದ್ಧತೆಗಳು',
  alerts: 'ಸೂಚನೆಗಳು',
  refresh: 'ನವೀಕರಿಸಿ',
  done: 'ಮುಗಿಯಿತು',
  close: 'ಮುಚ್ಚಿ',
  search: 'ಹುಡುಕಿ',
  allLists: 'ಎಲ್ಲಾ ಪಟ್ಟಿಗಳು',
  tabs: {
    panchanga: 'ಪಂಚಾಂಗ',
    kaladarshana: 'ಕಾಲದರ್ಶನ',
    muhurta: 'ಹೋರಾ ಮತ್ತು ಮುಹೂರ್ತ',
    agnikarya: 'ಮುಹೂರ್ತ ಆಯ್ಕೆಗಾರ',
    kundali: 'ಕುಂಡಲಿ ಮತ್ತು ವರ್ಗಗಳು',
    dasha: 'ವಿಂಶೋತ್ತರಿ ದಶಾ',
    gochara: 'ಗೋಚಾರ',
    ashtakoota: 'ಅಷ್ಟಕೂಟ ಮಿಲನ',
    bodha: 'ಕಾಲಬೋಧ ಮತ್ತು ಮೇಧಾ',
    vidya: 'ಕಾಲವಿದ್ಯಾ',
    festivals: 'ಹಬ್ಬಗಳು ಮತ್ತು ವ್ರತಗಳು',
    mytithis: 'ನನ್ನ ತಿಥಿಗಳು',
    saved: 'ಸಂಗ್ರಹ',
  },
  controls: {
    today: 'ಇಂದು',
    udaya: 'ಉದಯ (ಸೂರ್ಯೋದಯ)',
    live: 'ನೇರ',
    current: 'ಪ್ರಸ್ತುತ',
    masa: 'ಮಾಸ:',
    amavasyanta: 'ಅಮಾವಾಸ್ಯಾಂತ',
    purnimanta: 'ಪೂರ್ಣಿಮಾಂತ',
    era: 'ಶಕ:',
    vikramSamvat: 'ವಿಕ್ರಮ ಸಂವತ್ (ಚೈತ್ರಾದಿ)',
    vikramKartak: 'ವಿಕ್ರಮ ಕಾರ್ತಕ (ಕಾರ್ತಿಕಾದಿ)',
    shakaSamvat: 'ಶಾಲಿವಾಹನ ಶಕ',
    saura: 'ಸೌರ ಪಂಚಾಂಗ',
    selectCity: 'ನಗರ ಆಯ್ಕೆ',
  },
  panchanga: {
    fiveLimbs: 'ದಿನದ ಪಂಚಾಂಗ (ಪಂಚ ಅಂಗಗಳು)',
    festivalsHeader: 'ಹಬ್ಬಗಳು, ವ್ರತಗಳು ಮತ್ತು ವಿಶೇಷ ದಿನಗಳು',
    tithi: '೧. ತಿಥಿ',
    nakshatra: '೨. ನಕ್ಷತ್ರ',
    yoga: '೩. ಯೋಗ',
    karana: '೪. ಕರಣ',
    vaara: '೫. ವಾರ',
    suryaNakshatra: 'ಸೂರ್ಯ ನಕ್ಷತ್ರ',
    lagna: 'ಲಗ್ನ',
    suryaHorizon: 'ಸೂರ್ಯ ಕ್ಷಿತಿಜ',
    chandraHorizon: 'ಚಂದ್ರ ಕ್ಷಿತಿಜ',
    keyCoordinates: 'ಪ್ರಮುಖ ಜ್ಯೋತಿಷ್ಯ ಸ್ಥಿತಿ (ಸೂರ್ಯ ನಕ್ಷತ್ರ ಮತ್ತು ಲಗ್ನ)',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    noon: 'ಮಧ್ಯಾಹ್ನ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    arunodaya: 'ಅರುಣೋದಯ',
    moonrise: 'ಚಂದ್ರೋದಯ',
    moonset: 'ಚಂದ್ರಾಸ್ತ',
    midnight: 'ನಿಶೀಥ (ಮಧ್ಯರಾತ್ರಿ)',
    moonPhase: 'ಚಂದ್ರ ಕಲೆ',
    shakaYear: 'ಶಕ ವರ್ಷ',
    vikramYear: 'ವಿಕ್ರಮ ಸಂವತ್',
    kaliYear: 'ಕಲಿಯುಗ ವರ್ಷ',
    ends: 'ಅಂತ್ಯ',
    started: 'ಪ್ರಾರಂಭ',
    next: 'ಮುಂದಿನದು',
    activeNow: 'ಪ್ರಸ್ತುತ',
    completed: 'ಮುಗಿದಿದೆ',
    kshaya: 'ಕ್ಷಯ',
    vriddhi: 'ವೃದ್ಧಿ',
    daylightProgress: 'ದಿನಮಾನ (ಸೂರ್ಯೋದಯ → ಸೂರ್ಯಾಸ್ತ)',
    auspicious: 'ಶುಭ',
    inauspicious: 'ಅಶುಭ',
    deity: 'ದೇವತೆ',
    lord: 'ಅಧಿಪತಿ',
    nature: 'ಸ್ವಭಾವ',
    pada: 'ಪಾದ',
    shukla: 'ಶುಕ್ಲ',
    krishna: 'ಕೃಷ್ಣ',
    paksha: 'ಪಕ್ಷ',
    day: 'ದಿನ',
    vedicTime: 'ವೈದಿಕ ಸಮಯ',
    openInPanchanga: 'ಪಂಚಾಂಗದಲ್ಲಿ ತೆರೆಯಿರಿ',
    dayInspector: 'ದಿನದ ವಿವರ',
    noMajorFast: 'ಈ ದಿನ ಯಾವುದೇ ಪ್ರಮುಖ ವ್ರತ ಅಥವಾ ಹಬ್ಬವಿಲ್ಲ.',
  },
  settingsModal: {
    title: 'ಕಾಲದರ್ಶನ ಮತ್ತು ಹಬ್ಬಗಳ ಸಿದ್ಧತೆಗಳು',
    subtitle: 'ಪಂಚಾಂಗ, ಕಾಲದರ್ಶನ ಮತ್ತು ವಿಜೆಟ್‌ನಲ್ಲಿ ಕಾಣುವ ಪಟ್ಟಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    visibleLists: 'ಲಭ್ಯವಿರುವ ಹಬ್ಬದ ಪಟ್ಟಿಗಳು',
    defaultBadge: 'ಮುಖ್ಯ',
    noListsSelected: 'ಯಾವುದೇ ಪಟ್ಟಿ ಆಯ್ಕೆಯಾಗಿಲ್ಲ',
    listsActive: 'ಪಟ್ಟಿಗಳು ಸಕ್ರಿಯ',
  },
  festivalsDir: {
    badge: 'ಹಬ್ಬಗಳು, ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ವ್ರತಗಳು',
    subtitle: 'ಒಂದು ಅಥವಾ ಹೆಚ್ಚು ಪಟ್ಟಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಅಥವಾ ಸಂವತ್ಸರ PDF / Excel ಪತ್ರಿಕೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
    fromToday: 'ಇಂದಿನಿಂದ',
    samvatsaraUgadi: 'ಸಂವತ್ಸರ (ಯುಗಾದಿಯಿಂದ)',
    samvatsaraPdf: 'ಸಂವತ್ಸರ PDF',
    excelCsv: 'Excel / CSV',
    exportLang: 'ಭಾಷೆ',
    searchPlaceholder: 'ಹಬ್ಬ, ಏಕಾದಶಿ, ಸಂಕ್ರಾಂತಿ, ಮಾಸ ಅಥವಾ ದಿನಾಂಕ ಹುಡುಕಿ...',
    loading: 'ಹಬ್ಬಗಳ ಪಟ್ಟಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    noMatches: 'ಆಯ್ಕೆಮಾಡಿದ ಪಟ್ಟಿಯಲ್ಲಿ ಯಾವುದೇ ಹಬ್ಬಗಳು ಸಿಗಲಿಲ್ಲ.',
    showing: 'ತೋರಿಸುತ್ತಿದೆ',
    observances: 'ವಿಶೇಷ ದಿನಗಳು',
    colDate: 'ದಿನಾಂಕ',
    colTithi: 'ತಿಥಿ',
    colDay: 'ದಿನ',
    colEvent: 'ವಿಶೇಷ',
    colNotes: 'ಟಿಪ್ಪಣಿ',
  },
};

export function normalizeLanguage(lang: string | undefined | null): Language {
  const s = (lang || 'en').trim().toLowerCase();
  if (s === 'sa' || s === 'devanagari' || s === 'sanskrit') return 'sa';
  if (s === 'kn' || s === 'kannada') return 'kn';
  if (s === 'iast') return 'iast';
  return 'en';
}

export function getUiStrings(lang: Language): UiStrings {
  const l = normalizeLanguage(lang);
  if (l === 'sa') return DEVANAGARI;
  if (l === 'iast') return IAST;
  if (l === 'kn') return KANNADA;
  return EN;
}

// Build fast lookup maps for astronomical/Panchanga terms across all 4 languages
const _TERM_MAP: Record<string, { en: string; iast: string; devanagari: string; kannada: string }> = {};

function _reg(en: string, iast: string, devanagari: string, kannada?: string) {
  const k = en.trim().toLowerCase();
  _TERM_MAP[k] = { en, iast, devanagari, kannada: kannada || devaToKannada(devanagari) };
}

for (const m of MASAS) _reg(m.en, m.iast, m.devanagari);
for (const n of NAKSHATRAS) _reg(n.en, n.iast, n.devanagari);
for (const r of RASHIS) _reg(r.en, r.iast, r.devanagari);
for (const t of TITHI_NAMES) _reg(t.en, t.iast, t.devanagari);
for (const y of YOGAS) _reg(y.en, y.iast, y.devanagari);
for (const k of KARANAS) _reg(k.en, k.iast, k.devanagari);
for (const g of GRAHAS) _reg(g.en, g.iast, g.devanagari);
const KN_VAARAS = ['ಭಾನುವಾರ', 'ಸೋಮವಾರ', 'ಮಂಗಳವಾರ', 'ಬುಧವಾರ', 'ಗುರುವಾರ', 'ಶುಕ್ರವಾರ', 'ಶನಿವಾರ'];
VAARAS.forEach((v, idx) => _reg(v.en, v.iast, v.devanagari, KN_VAARAS[idx]));

// Common English weekday & paksha & aliases
_reg('Sunday', 'Ravivāra', 'रविवार', 'ಭಾನುವಾರ');
_reg('Monday', 'Somavāra', 'सोमवार', 'ಸೋಮವಾರ');
_reg('Tuesday', 'Maṅgalavāra', 'मंगलवार', 'ಮಂಗಳವಾರ');
_reg('Wednesday', 'Budhavāra', 'बुधवार', 'ಬುಧವಾರ');
_reg('Thursday', 'Guruvāra', 'गुरुवार', 'ಗುರುವಾರ');
_reg('Friday', 'Śukravāra', 'शुक्रवार', 'ಶುಕ್ರವಾರ');
_reg('Saturday', 'Śanivāra', 'शनिवार', 'ಶನಿವಾರ');
_reg('Shukla', 'Śukla', 'शुक्ल', 'ಶುಕ್ಲ');
_reg('Krishna', 'Kṛṣṇa', 'कृष्ण', 'ಕೃಷ್ಣ');
_reg('Paksha', 'Pakṣa', 'पक्ष', 'ಪಕ್ಷ');
_reg('Pausha', 'Puṣya', 'पुष्य', 'ಪುಷ್ಯ');
_reg('Pushya', 'Puṣya', 'पुष्य', 'ಪುಷ್ಯ');
_reg('Ashvina', 'Āśvina', 'आश्विन', 'ಆಶ್ವಿನ');
_reg('Ashwina', 'Āśvina', 'आश्विन', 'ಆಶ್ವಿನ');

/**
 * Translate an astronomical term (Tithi, Nakshatra, Masa, Paksha, Vaara, Rashi, Yoga, Karana, Graha)
 * into the active UI language (`en`, `iast`, `devanagari`, `kannada`).
 */
export function localizeAstroName(term: string | undefined, lang: Language): string {
  if (!term) return '';
  const l = normalizeLanguage(lang);
  if (l === 'en') return term;
  const trimmed = term.trim();
  const direct = _TERM_MAP[trimmed.toLowerCase()];
  if (direct) {
    if (l === 'sa') return direct.devanagari;
    if (l === 'kn') return direct.kannada;
    return direct.iast;
  }
  // Handle compound strings like "Chaturthi-Panchami" or "Shukla Chaturthi"
  if (trimmed.includes('-')) {
    return trimmed
      .split('-')
      .map((part) => localizeAstroName(part.trim(), l))
      .join('-');
  }
  if (trimmed.includes(' ')) {
    const parts = trimmed.split(/\s+/);
    const mapped = parts.map((p) => {
      const hit = _TERM_MAP[p.toLowerCase()];
      if (!hit) return p;
      if (l === 'sa') return hit.devanagari;
      if (l === 'kn') return hit.kannada;
      return hit.iast;
    });
    return mapped.join(' ');
  }
  return term;
}

/**
 * Pick the localized text for a term object that has `{ en, iast?, sa?, kn?, devanagari?, kannada? }`.
 */
export function pickLang(
  item: { en: string; iast?: string; sa?: string; kn?: string; devanagari?: string; kannada?: string },
  lang: Language
): string {
  const l = normalizeLanguage(lang);
  if (l === 'sa') return item.sa || item.devanagari || item.en;
  if (l === 'kn') return item.kn || item.kannada || (item.devanagari ? devaToKannada(item.devanagari) : item.en);
  if (l === 'iast') return item.iast || item.en;
  return item.en;
}

// Comprehensive 4-language phrase & Vedic terminology dictionary for ALL tabs
const PHRASE_DICT: Record<string, { iast: string; devanagari: string; kannada?: string }> = {
  // Hora & Muhurta
  'Hora & Muhurta': { iast: 'Horā & Muhūrta', devanagari: 'होरा एवं मुहूर्त', kannada: 'ಹೋರಾ ಮತ್ತು ಮುಹೂರ್ತ' },
  'Planetary Horas': { iast: 'Graha Horā', devanagari: 'ग्रह होरा', kannada: 'ಗ್ರಹ ಹೋರಾ' },
  'Day Horas': { iast: 'Dina Horā', devanagari: 'दिन होरा', kannada: 'ದಿನ ಹೋರಾ' },
  'Night Horas': { iast: 'Rātri Horā', devanagari: 'रात्रि होरा', kannada: 'ರಾತ್ರಿ ಹೋರಾ' },
  'Choghadiya': { iast: 'Caughaḍiyā', devanagari: 'चौघड़िया', kannada: 'ಚೌಘಡಿಯಾ' },
  'Day Choghadiya': { iast: 'Dina Caughaḍiyā', devanagari: 'दिन चौघड़िया', kannada: 'ದಿನ ಚೌಘಡಿಯಾ' },
  'Night Choghadiya': { iast: 'Rātri Caughaḍiyā', devanagari: 'रात्रि चौघड़िया', kannada: 'ರಾತ್ರಿ ಚೌಘಡಿಯಾ' },
  'Auspicious Muhurtas': { iast: 'Śubha Muhūrta', devanagari: 'शुभ मुहूर्त', kannada: 'ಶುಭ ಮುಹೂರ್ತಗಳು' },
  'Inauspicious Periods': { iast: 'Aśubha Kāla', devanagari: 'अशुभ काल', kannada: 'ಅಶುಭ ಕಾಲಗಳು' },
  'Inauspicious Kalam': { iast: 'Aśubha Kāla', devanagari: 'अशुभ काल', kannada: 'ಅಶುಭ ಕಾಲ' },
  'Brahma Muhurta': { iast: 'Brāhma Muhūrta', devanagari: 'ब्राह्म मुहूर्त', kannada: 'ಬ್ರಾಹ್ಮ ಮುಹೂರ್ತ' },
  'Abhijit Muhurta': { iast: 'Abhijit Muhūrta', devanagari: 'अभिजित् मुहूर्त', kannada: 'ಅಭಿಜಿತ್ ಮುಹೂರ್ತ' },
  'Amrit Kalam': { iast: 'Amṛta Kāla', devanagari: 'अमृत काल', kannada: 'ಅಮೃತ ಕಾಲ' },
  'Godhuli Muhurta': { iast: 'Godhūli Muhūrta', devanagari: 'गोधूलि मुहूर्त', kannada: 'ಗೋಧೂಳಿ ಮುಹೂರ್ತ' },
  'Vijaya Muhurta': { iast: 'Vijaya Muhūrta', devanagari: 'विजय मुहूर्त', kannada: 'ವಿಜಯ ಮುಹೂರ್ತ' },
  'Nishitha Muhurta': { iast: 'Niśītha Muhūrta', devanagari: 'निशीथ मुहूर्त', kannada: 'ನಿಶೀಥ ಮುಹೂರ್ತ' },
  'Rahu Kalam': { iast: 'Rāhu Kāla', devanagari: 'राहु काल', kannada: 'ರಾಹು ಕಾಲ' },
  'Yamaganda': { iast: 'Yamagaṇḍa', devanagari: 'यमगण्ड', kannada: 'ಯಮಗಂಡ' },
  'Gulika Kalam': { iast: 'Gulika Kāla', devanagari: 'गुलिक काल', kannada: 'ಗುಳಿಕ ಕಾಲ' },
  'Durmuhurta': { iast: 'Durmuhūrta', devanagari: 'दुर्मुहूर्त', kannada: 'ದುರ್ಮುಹೂರ್ತ' },
  'Varjyam': { iast: 'Varjya', devanagari: 'वर्ज्य', kannada: 'ವರ್ಜ್ಯ' },
  'Amrit': { iast: 'Amṛta', devanagari: 'अमृत', kannada: 'ಅಮೃತ' },
  'Shubha': { iast: 'Śubha', devanagari: 'शुभ', kannada: 'ಶುಭ' },
  'Labha': { iast: 'Lābha', devanagari: 'लाभ', kannada: 'ಲಾಭ' },
  'Chara': { iast: 'Cara', devanagari: 'चर', kannada: 'ಚರ' },
  'Roga': { iast: 'Roga', devanagari: 'रोग', kannada: 'ರೋಗ' },
  'Kaala': { iast: 'Kāla', devanagari: 'काल', kannada: 'ಕಾಲ' },
  'Udvega': { iast: 'Udvega', devanagari: 'उद्वेग', kannada: 'ಉದ್ವೇಗ' },
  'Active': { iast: 'Sakriya', devanagari: 'सक्रिय', kannada: 'ಸಕ್ರಿಯ' },
  'Auspicious': { iast: 'Śubha', devanagari: 'शुभ', kannada: 'ಶುಭ' },
  'Inauspicious': { iast: 'Aśubha', devanagari: 'अशुभ', kannada: 'ಅಶುಭ' },
  'Neutral': { iast: 'Madhyama', devanagari: 'मध्यम', kannada: 'ಮಧ್ಯಮ' },
  'Avoid': { iast: 'Varjya', devanagari: 'वर्ज्य', kannada: 'ವರ್ಜ್ಯ' },
  'Suitable': { iast: 'Upayukta', devanagari: 'उपयुक्त', kannada: 'ಸೂಕ್ತ' },
  'Unsuitable': { iast: 'Anupayukta', devanagari: 'अनुपयुक्त', kannada: 'ಅಸೂಕ್ತ' },

  // Muhurta Selector
  'Muhurta Selector': { iast: 'Muhūrta Cayanakartā', devanagari: 'मुहूर्त चयनकर्ता', kannada: 'ಮುಹೂರ್ತ ಆಯ್ಕೆಗಾರ' },
  'Event Type': { iast: 'Kāryakrama Prakāra', devanagari: 'कार्यक्रम प्रकार', kannada: 'ಕಾರ್ಯಕ್ರಮದ ಪ್ರಕಾರ' },
  'Gurubala': { iast: 'Gurubala', devanagari: 'गुरुबल', kannada: 'ಗುರುಬಲ' },
  'Agnikarya / Homa Muhurta': { iast: 'Agnikārya / Homa Muhūrta', devanagari: 'अग्निकार्य / होम मुहूर्त', kannada: 'ಅಗ್ನಿಕಾರ್ಯ / ಹೋಮ ಮುಹೂರ್ತ' },
  'Yagna / Homa / Agnikarya Muhurta Selector': { iast: 'Yajña / Homa / Agnikārya Muhūrta', devanagari: 'यज्ञ / होम / अग्निकार्य मुहूर्त चयनकर्ता', kannada: 'ಯಜ್ಞ / ಹೋಮ / ಅಗ್ನಿಕಾರ್ಯ ಮುಹೂರ್ತ' },
  'Janma Rashi': { iast: 'Janma Rāśi', devanagari: 'जन्म राशि', kannada: 'ಜನ್ಮ ರಾಶಿ' },
  'Janma Nakshatra': { iast: 'Janma Nakṣatra', devanagari: 'जन्म नक्षत्र', kannada: 'ಜನ್ಮ ನಕ್ಷತ್ರ' },
  'Tarabala': { iast: 'Tārābala', devanagari: 'ताराबल', kannada: 'ತಾರಾಬಲ' },
  'Tarabala Chakra': { iast: 'Tārābala Cakra', devanagari: 'ताराबल चक्र', kannada: 'ತಾರಾಬಲ ಚಕ್ರ' },
  'Chandrabala': { iast: 'Candrabala', devanagari: 'चन्द्रबल', kannada: 'ಚಂದ್ರಬಲ' },
  'Agnivasa': { iast: 'Agnivāsa', devanagari: 'अग्निवास', kannada: 'ಅಗ್ನಿವಾಸ' },
  'Prithivi': { iast: 'Pṛthivī', devanagari: 'पृथिवी', kannada: 'ಪೃಥಿವೀ' },
  'Akasha': { iast: 'Ākāśa', devanagari: 'आकाश', kannada: 'ಆಕಾಶ' },
  'Patala': { iast: 'Pātāla', devanagari: 'पाताल', kannada: 'ಪಾತಾಳ' },
  'Chandrashtama': { iast: 'Candrāṣṭama', devanagari: 'चन्द्राष्टम', kannada: 'ಚಂದ್ರಾಷ್ಟಮ' },
  'Scan Window': { iast: 'Avadhi', devanagari: 'अवधि', kannada: 'ಅವಧಿ' },
  'Suitable Days': { iast: 'Śubha Dināni', devanagari: 'शुभ दिन', kannada: 'ಶುಭ ದಿನಗಳು' },
  'Recommended Windows': { iast: 'Śubha Kāla', devanagari: 'शुभ समय', kannada: 'ಶುಭ ಸಮಯ' },

  // Kundali, Vargas, Shadbala, Bhavabala, Dasha, Gochara
  'Kundali & Vargas': { iast: 'Kuṇḍalī & Vargas', devanagari: 'कुण्डली एवं वर्ग', kannada: 'ಕುಂಡಲಿ ಮತ್ತು ವರ್ಗಗಳು' },
  'Birth Details': { iast: 'Janma Vivaraṇa', devanagari: 'जन्म विवरण', kannada: 'ಜನ್ಮ ವಿವರಗಳು' },
  'Date of Birth': { iast: 'Janma Dināṅka', devanagari: 'जन्म दिनांक', kannada: 'ಜನ್ಮ ದಿನಾಂಕ' },
  'Time of Birth': { iast: 'Janma Samaya', devanagari: 'जन्म समय', kannada: 'ಜನ್ಮ ಸಮಯ' },
  'Place of Birth': { iast: 'Janma Sthāna', devanagari: 'जन्म स्थान', kannada: 'ಜನ್ಮ ಸ್ಥಳ' },
  'North Indian': { iast: 'Uttara Bhāratīya', devanagari: 'उत्तर भारतीय', kannada: 'ಉತ್ತರ ಭಾರತೀಯ' },
  'South Indian': { iast: 'Dakṣiṇa Bhāratīya', devanagari: 'दक्षिण भारतीय', kannada: 'ದಕ್ಷಿಣ ಭಾರತೀಯ' },
  'East Indian': { iast: 'Pūrva Bhāratīya', devanagari: 'पूर्व भारतीय', kannada: 'ಪೂರ್ವ ಭಾರತೀಯ' },
  'Rashi Chakra': { iast: 'Rāśi Cakra', devanagari: 'राशि चक्र', kannada: 'ರಾಶಿ ಚಕ್ರ' },
  'Lagna': { iast: 'Lagna', devanagari: 'लग्न', kannada: 'ಲಗ್ನ' },
  'Chandra Lagna': { iast: 'Candra Lagna', devanagari: 'चन्द्र लग्न', kannada: 'ಚಂದ್ರ ಲಗ್ನ' },
  'Shukra Lagna': { iast: 'Śukra Lagna', devanagari: 'शुक्र लग्न', kannada: 'ಶುಕ್ರ ಲಗ್ನ' },
  'Surya Lagna': { iast: 'Sūrya Lagna', devanagari: 'सूर्य लग्न', kannada: 'ಸೂರ್ಯ ಲಗ್ನ' },
  'Planetary Positions': { iast: 'Graha Sthiti', devanagari: 'ग्रह स्थिति', kannada: 'ಗ್ರಹ ಸ್ಥಿತಿ' },
  'Planet': { iast: 'Graha', devanagari: 'ग्रह', kannada: 'ಗ್ರಹ' },
  'Rashi': { iast: 'Rāśi', devanagari: 'राशि', kannada: 'ರಾಶಿ' },
  'Degree': { iast: 'Aṃśa', devanagari: 'अंश', kannada: 'ಅಂಶ' },
  'House': { iast: 'Bhāva', devanagari: 'भाव', kannada: 'ಭಾವ' },
  'Nakshatra & Pada': { iast: 'Nakṣatra & Pāda', devanagari: 'नक्षत्र एवं पाद', kannada: 'ನಕ್ಷತ್ರ ಮತ್ತು ಪಾದ' },
  'Dignity': { iast: 'Avasthā', devanagari: 'अवस्था', kannada: 'ಸ್ಥಿತಿ' },
  'Status': { iast: 'Sthiti', devanagari: 'स्थिति', kannada: 'ಸ್ಥಿತಿ' },
  'Outer Planets': { iast: 'Bāhya Graha', devanagari: 'बाह्य ग्रह', kannada: 'ಬಾಹ್ಯ ಗ್ರಹಗಳು' },
  'Upagrahas': { iast: 'Upagraha', devanagari: 'उपग्रह (छायाग्रह)', kannada: 'ಉಪಗ್ರಹಗಳು' },
  'Upapada Lagna': { iast: 'Upapada Lagna', devanagari: 'उपपद लग्न', kannada: 'ಉಪಪದ ಲಗ್ನ' },
  'Ghataka Chakra': { iast: 'Ghātaka Cakra', devanagari: 'घातक चक्र', kannada: 'ಘಾತಕ ಚಕ್ರ' },
  'Shadbala': { iast: 'Ṣaḍbala', devanagari: 'षड्बल', kannada: 'ಷಡ್ಬಲ' },
  'Bhava Bala': { iast: 'Bhāva Bala', devanagari: 'भाव बल', kannada: 'ಭಾವ ಬಲ' },
  'Bhavabala': { iast: 'Bhāva Bala', devanagari: 'भाव बल', kannada: 'ಭಾವ ಬಲ' },
  'Vimshottari Dasha': { iast: 'Viṃśottarī Daśā', devanagari: 'विंशोत्तरी दशा', kannada: 'ವಿಂಶೋತ್ತರಿ ದಶಾ' },
  'Gochara': { iast: 'Gocara', devanagari: 'गोचर', kannada: 'ಗೋಚಾರ' },
  'Gochara (Transits)': { iast: 'Gocara (Transits)', devanagari: 'गोचर (ग्रह संचार)', kannada: 'ಗೋಚಾರ (ಗ್ರಹ ಸಂಚಾರ)' },
  'Sade Sati': { iast: 'Sāḍhe Sātī', devanagari: 'साढ़े साती', kannada: 'ಸಾಡೆ ಸಾತಿ' },
  'Mahadasha': { iast: 'Mahādaśā', devanagari: 'महादशा', kannada: 'ಮಹಾದಶಾ' },
  'Antardasha': { iast: 'Antardaśā', devanagari: 'अन्तर्दशा', kannada: 'ಅಂತರ್ದಶಾ' },
  'Pratyantardasha': { iast: 'Pratyantardaśā', devanagari: 'प्रत्यन्तर्दशा', kannada: 'ಪ್ರತ್ಯಂತರ್ದಶಾ' },
  'Chart': { iast: 'Cakra', devanagari: 'चक्र', kannada: 'ಚಕ್ರ' },
  'Uranus': { iast: 'Aruṇa (Uranus)', devanagari: 'अरुण (यूरेनस)', kannada: 'ಅರುಣ (ಯುರೇನಸ್)' },
  'Neptune': { iast: 'Varuṇa (Neptune)', devanagari: 'वरुण (नेप्च्यून)', kannada: 'ವರುಣ (ನೆಪ್ಚೂನ್)' },
  'Pluto': { iast: 'Yama (Pluto)', devanagari: 'यम (प्लूटो)', kannada: 'ಯಮ (ಪ್ಲೂಟೋ)' },

  // Ashtakoota
  'Ashtakoota': { iast: 'Aṣṭakūṭa', devanagari: 'अष्टकूट', kannada: 'ಅಷ್ಟಕೂಟ' },
  'Ashtakoota (Gun Milan)': { iast: 'Aṣṭakūṭa Guṇa Milāna', devanagari: 'अष्टकूट गुण मिलान', kannada: 'ಅಷ್ಟಕೂಟ ಗುಣ ಮಿಲನ' },
  'Bride': { iast: 'Vadhū', devanagari: 'वधू', kannada: 'ವಧು' },
  'Groom': { iast: 'Vara', devanagari: 'वर', kannada: 'ವರ' },
  'Total Score': { iast: 'Kula Guṇa', devanagari: 'कुल गुण', kannada: 'ಒಟ್ಟು ಅಂಕಗಳು' },
  'Varna': { iast: 'Varṇa', devanagari: 'वर्ण', kannada: 'ವರ್ಣ' },
  'Vashya': { iast: 'Vaśya', devanagari: 'वश्य', kannada: 'ವಶ್ಯ' },
  'Tara': { iast: 'Tārā', devanagari: 'तारा', kannada: 'ತಾರಾ' },
  'Yoni': { iast: 'Yoni', devanagari: 'योनि', kannada: 'ಯೋನಿ' },
  'Graha Maitri': { iast: 'Graha Maitrī', devanagari: 'ग्रह मैत्री', kannada: 'ಗ್ರಹ ಮೈತ್ರಿ' },
  'Gana': { iast: 'Gaṇa', devanagari: 'गण', kannada: 'ಗಣ' },
  'Bhakoot': { iast: 'Bhakūṭa', devanagari: 'भकूट', kannada: 'ಭಕೂಟ' },
  'Nadi': { iast: 'Nāḍī', devanagari: 'नाड़ी', kannada: 'ನಾಡೀ' },

  // My Tithis
  'My Tithis': { iast: 'Mama Tithi', devanagari: 'मेरी तिथियाँ', kannada: 'ನನ್ನ ತಿಥಿಗಳು' },
  'Add Tithi': { iast: 'Tithi Yoja', devanagari: 'तिथि जोड़ें', kannada: 'ತಿಥಿ ಸೇರಿಸಿ' },
  'Event Name': { iast: 'Utsava Nāma', devanagari: 'उत्सव / पर्व नाम', kannada: 'ಕಾರ್ಯಕ್ರಮದ ಹೆಸರು' },
  'Month': { iast: 'Māsa', devanagari: 'मास', kannada: 'ಮಾಸ' },
  'Paksha': { iast: 'Pakṣa', devanagari: 'पक्ष', kannada: 'ಪಕ್ಷ' },
  'Tithi': { iast: 'Tithi', devanagari: 'तिथि', kannada: 'ತಿಥಿ' },
  'System': { iast: 'Paddhati', devanagari: 'पद्धति', kannada: 'ಪದ್ಧತಿ' },
  'Year': { iast: 'Varṣa', devanagari: 'वर्ष', kannada: 'ವರ್ಷ' },
  'Notes': { iast: 'Ṭippaṇī', devanagari: 'टिप्पणी', kannada: 'ಟಿಪ್ಪಣಿ' },
  'Save': { iast: 'Saṅgraha', devanagari: 'सहेजें', kannada: 'ಉಳಿಸಿ' },
  'Cancel': { iast: 'Nirasta', devanagari: 'रद्द करें', kannada: 'ರದ್ದುಮಾಡಿ' },
  'Delete': { iast: 'Apanaya', devanagari: 'हटाएँ', kannada: 'ಅಳಿಸಿ' },
  'Export JSON': { iast: 'JSON Niryāta', devanagari: 'JSON निर्यात', kannada: 'JSON ರಫ್ತು' },
  'Refresh': { iast: 'Navīkaraṇa', devanagari: 'पुनश्च', kannada: 'ನವೀಕರಿಸಿ' },

  // KalaBodha & KalaVidya
  'KalaBodha & Medha': { iast: 'Kālabodha & Medhā', devanagari: 'कालबोध एवं मेधा', kannada: 'ಕಾಲಬೋಧ ಮತ್ತು ಮೇಧಾ' },
  'KalaVidya': { iast: 'Kālavidyā', devanagari: 'कालविद्या', kannada: 'ಕಾಲವಿದ್ಯಾ' },
  'Brief': { iast: 'Saṅkṣipta', devanagari: 'संक्षिप्त', kannada: 'ಸಂಕ್ಷಿಪ್ತ' },
  'Detailed': { iast: 'Vistṛta', devanagari: 'विस्तृत', kannada: 'ವಿಸ್ತೃತ' },
  'What It Is': { iast: 'Kim Etat', devanagari: 'यह क्या है', kannada: 'ಇದು ಏನು' },
  'Why It Matters': { iast: 'Mahattvam', devanagari: 'यह क्यों महत्वपूर्ण है', kannada: 'ಇದು ಏಕೆ ಮುಖ್ಯ' },
  'How to Calculate': { iast: 'Gaṇana Vidhi', devanagari: 'गणना विधि', kannada: 'ಲೆಕ್ಕಾಚಾರ ಹೇಗೆ' },
  'Swiss Ephemeris & Vedic Panchanga Engine': {
    iast: 'Swiss Ephemeris & Vaidika Pañcāṅga Yantra',
    devanagari: 'स्विस एफेमेरिस एवं वैदिक पञ्चाङ्ग यन्त्र',
    kannada: 'ಸ್ವಿಸ್ ಎಫೆಮೆರಿಸ್ ಮತ್ತು ವೈದಿಕ ಪಂಚಾಂಗ ಯಂತ್ರ',
  },
  'Powered by Swiss Ephemeris & Classical Siddhanta Rules': {
    iast: 'Swiss Ephemeris & Śāstrīya Siddhānta Niyama',
    devanagari: 'स्विस एफेमेरिस एवं शास्त्रीय सिद्धान्त आधारित',
    kannada: 'ಸ್ವಿಸ್ ಎಫೆಮೆರಿಸ್ ಮತ್ತು ಶಾಸ್ತ್ರೀಯ ಸಿದ್ಧಾಂತ ಆಧಾರಿತ',
  },
};

const _PHRASE_LOWER: Record<string, { iast: string; devanagari: string; kannada: string }> = {};
for (const [k, v] of Object.entries(PHRASE_DICT)) {
  _PHRASE_LOWER[k.toLowerCase()] = {
    iast: v.iast,
    devanagari: v.devanagari,
    kannada: v.kannada || devaToKannada(v.devanagari),
  };
}

/**
 * Universal UI & Vedic phrase translator across English, IAST, Devanagari, and Kannada.
 */
export function tr(text: string | undefined, lang: Language): string {
  if (!text) return '';
  const l = normalizeLanguage(lang);
  if (l === 'en') return text;
  const trimmed = text.trim();
  const hit = _PHRASE_LOWER[trimmed.toLowerCase()];
  if (hit) {
    if (l === 'sa') return hit.devanagari;
    if (l === 'kn') return hit.kannada;
    return hit.iast;
  }
  const astro = localizeAstroName(trimmed, l);
  if (astro !== trimmed) return astro;
  return text;
}

const CITY_DICT: Record<string, { devanagari: string; kannada: string }> = {
  'hubballi': { devanagari: 'हुब्बल्ली', kannada: 'ಹುಬ್ಬಳ್ಳಿ' },
  'hubli': { devanagari: 'हुबली', kannada: 'ಹುಬ್ಬಳ್ಳಿ' },
  'bengaluru': { devanagari: 'बेंगलुरु', kannada: 'ಬೆಂಗಳೂರು' },
  'bangalore': { devanagari: 'बेंगलुरु', kannada: 'ಬೆಂಗಳೂರು' },
  'mumbai': { devanagari: 'मुंबई', kannada: 'ಮುಂಬೈ' },
  'ujjain': { devanagari: 'उज्जैन', kannada: 'ಉಜ್ಜಯಿನಿ' },
  'new delhi': { devanagari: 'नई दिल्ली', kannada: 'ನವದೆಹಲಿ' },
  'delhi': { devanagari: 'दिल्ली', kannada: 'ದೆಹಲಿ' },
  'chennai': { devanagari: 'चेन्नई', kannada: 'ಚೆನ್ನೈ' },
  'kolkata': { devanagari: 'कोलकाता', kannada: 'ಕೋಲ್ಕತ್ತಾ' },
  'hyderabad': { devanagari: 'हैदराबाद', kannada: 'ಹೈದರಾಬಾದ್' },
  'pune': { devanagari: 'पुणे', kannada: 'ಪುಣೆ' },
  'padukuli': { devanagari: 'पडुकुली', kannada: 'ಪಡುಕುಳಿ' },
  'marcel': { devanagari: 'माशेल', kannada: 'ಮಾಶೇಲ್' },
  'mashel': { devanagari: 'माशेल', kannada: 'ಮಾಶೇಲ್' },
  'gokarna': { devanagari: 'गोकर्ण', kannada: 'ಗೋಕರ್ಣ' },
  'udupi': { devanagari: 'उडुपी', kannada: 'ಉಡುಪಿ' },
  'mangaluru': { devanagari: 'मंगलुरु', kannada: 'ಮಂಗಳೂರು' },
  'mysuru': { devanagari: 'मैसूरु', kannada: 'ಮೈಸೂರು' },
  'dharwad': { devanagari: 'धारवाड़', kannada: 'ಧಾರವಾಡ' },
  'belagavi': { devanagari: 'बेलगावी', kannada: 'ಬೆಳಗಾವಿ' },
  'karwar': { devanagari: 'कारवार', kannada: 'ಕಾರವಾರ' },
  'honnavar': { devanagari: 'होन्नावर', kannada: 'ಹೊನ್ನಾವರ' },
  'bhatkal': { devanagari: 'भटकल', kannada: 'ಭಟ್ಕಳ' },
  'kumta': { devanagari: 'कुमटा', kannada: 'ಕುಮಟಾ' },
  'sirsi': { devanagari: 'सिरसी', kannada: 'ಶಿರಸಿ' },
  'panaji': { devanagari: 'पणजी', kannada: 'ಪಣಜಿ' },
  'panjim': { devanagari: 'पणजी', kannada: 'ಪಣಜಿ' },
  'margao': { devanagari: 'मडगाँव', kannada: 'ಮಡಗಾಂವ್' },
  'partagali': { devanagari: 'पर्तगाळी', kannada: 'ಪರ್ತಗಾಳಿ' },
  'varanasi': { devanagari: 'वाराणसी', kannada: 'ವಾರಣಾಸಿ' },
  'jaipur': { devanagari: 'जयपुर', kannada: 'ಜೈಪುರ' },
  'ahmedabad': { devanagari: 'अहमदाबाद', kannada: 'ಅಹಮದಾಬಾದ್' },
};

function latinToKannadaFallback(word: string): string {
  const w = word.toLowerCase();
  const cons: [string, string][] = [
    ['ksh', 'ಕ್ಷ'], ['sh', 'ಶ'], ['chh', 'ಛ'], ['ch', 'ಚ'],
    ['th', 'ಥ'], ['dh', 'ಧ'], ['bh', 'ಭ'], ['ph', 'ಫ'],
    ['kh', 'ಖ'], ['gh', 'ಘ'], ['jh', 'ಝ'], ['ng', 'ಙ'],
    ['k', 'ಕ'], ['g', 'ಗ'], ['c', 'ಕ'], ['j', 'ಜ'],
    ['t', 'ತ'], ['d', 'ದ'], ['n', 'ನ'], ['p', 'ಪ'],
    ['b', 'ಬ'], ['m', 'ಮ'], ['y', 'ಯ'], ['r', 'ರ'],
    ['l', 'ಲ'], ['v', 'ವ'], ['w', 'ವ'], ['s', 'ಸ'], ['h', 'ಹ'],
  ];
  const vowelsInit: [string, string][] = [
    ['aa', 'ಆ'], ['ee', 'ಈ'], ['oo', 'ಊ'], ['ai', 'ಐ'], ['au', 'ಔ'],
    ['a', 'ಅ'], ['i', 'ಇ'], ['u', 'ಉ'], ['e', 'ಎ'], ['o', 'ಒ'],
  ];
  const matras: [string, string][] = [
    ['aa', 'ಾ'], ['ee', 'ೀ'], ['oo', 'ೂ'], ['ai', 'ೈ'], ['au', 'ೌ'],
    ['a', ''], ['i', 'ಿ'], ['u', 'ು'], ['e', 'ೆ'], ['o', 'ೊ'],
  ];
  let out = '';
  let i = 0;
  while (i < w.length) {
    const ch = w[i];
    if (ch < 'a' || ch > 'z') { out += word[i++]; continue; }
    const mc = cons.find(([k]) => w.startsWith(k, i));
    if (mc) {
      i += mc[0].length;
      const mv = matras.find(([k]) => w.startsWith(k, i));
      if (mv) {
        i += mv[0].length;
        out += mc[1] + mv[1];
      } else {
        out += mc[1] + (i < w.length && w[i] >= 'a' && w[i] <= 'z' ? '್' : '');
      }
    } else {
      const mvi = vowelsInit.find(([k]) => w.startsWith(k, i));
      if (mvi) { i += mvi[0].length; out += mvi[1]; }
      else { i++; }
    }
  }
  return out;
}

export function localizeCityName(name: string | undefined, lang: Language): string {
  if (!name) return '';
  const l = normalizeLanguage(lang);
  if (l === 'en' || l === 'iast') {
    return name.replace(/\bMashel\b/g, 'Marcel');
  }
  const hit = CITY_DICT[name.trim().toLowerCase()];
  if (hit) return l === 'kn' ? hit.kannada : hit.devanagari;
  if (l === 'kn') {
    if (/[\u0c80-\u0cff]/.test(name)) return name;
    return name.split(/([A-Za-z]+)/).map((p) => (/^[A-Za-z]+$/.test(p) ? latinToKannadaFallback(p) : p)).join('');
  }
  return name;
}

const AYANAMSHA_DICT: Record<string, { en: string; iast: string; devanagari: string; kannada: string }> = {
  raman: { en: 'B.V. Raman', iast: 'B.V. Raman', devanagari: 'बी.वी. रामन अयनांश', kannada: 'ಬಿ.ವಿ. ರಾಮನ್ ಅಯನಾಂಶ' },
  lahiri: { en: 'Lahiri (Chitra Paksha)', iast: 'Lahiri (Citra Pakṣa)', devanagari: 'लहिरी (चित्रपक्ष) अयनांश', kannada: 'ಲಹಿರಿ (ಚಿತ್ರಪಕ್ಷ) ಅಯನಾಂಶ' },
  krishnamurti: { en: 'Krishnamurti (KP)', iast: 'Kṛṣṇamūrti (KP)', devanagari: 'कृष्णमूर्ति (के.पी.) अयनांश', kannada: 'ಕೃಷ್ಣಮೂರ್ತಿ (ಕೆ.ಪಿ.) ಅಯನಾಂಶ' },
  kp_old: { en: 'Krishnamurti (KP)', iast: 'Kṛṣṇamūrti (KP)', devanagari: 'कृष्णमूर्ति (के.पी.) अयनांश', kannada: 'ಕೃಷ್ಣಮೂರ್ತಿ (ಕೆ.ಪಿ.) ಅಯನಾಂಶ' },
  fagan_bradley: { en: 'Fagan-Bradley', iast: 'Fagan-Bradley', devanagari: 'फ़ैगन-ब्रैडली अयनांश', kannada: 'ಫೇಗನ್-ಬ್ರಾಡ್ಲಿ ಅಯನಾಂಶ' },
  yukteshwar: { en: 'Sri Yukteshwar', iast: 'Śrī Yukteśvara', devanagari: 'श्री युक्तेश्वर अयनांश', kannada: 'ಶ್ರೀ ಯುಕ್ತೇಶ್ವರ ಅಯನಾಂಶ' },
  sayana: { en: 'Sayana (Tropical)', iast: 'Sāyana (Tropical)', devanagari: 'सायन (उष्णकटिबंधीय)', kannada: 'ಸಾಯನ (ಟ್ರಾಪಿಕಲ್)' },
  tropical: { en: 'Sayana (Tropical)', iast: 'Sāyana (Tropical)', devanagari: 'सायन (उष्णकटिबंधीय)', kannada: 'ಸಾಯನ (ಟ್ರಾಪಿಕಲ್)' },
};

export function localizeAyanamshaName(mode: string | undefined, lang: Language): string {
  const key = String(mode || 'raman').trim().toLowerCase();
  const l = normalizeLanguage(lang);
  const hit = AYANAMSHA_DICT[key];
  if (hit) {
    if (l === 'sa') return hit.devanagari;
    if (l === 'kn') return hit.kannada;
    return hit[l];
  }
  return String(mode || '').toUpperCase();
}

