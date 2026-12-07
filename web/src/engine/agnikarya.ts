/**
 * Tarabala Chakra, Chandrabala, Agnivasa, and Yagna/Homa/Agnikarya Muhurta Selector
 * Ported from Kalayantra's classical Muhurta Cintamani / Nirnayasindhu engine.
 */

import * as Astronomy from 'astronomy-engine';
import { AyanamshaMode, CityInfo } from '../types/kalayantra';
import { NAKSHATRAS, RASHIS, TITHI_NAMES, VAARAS } from './kosha';
import { calculatePanchanga } from './panchanga';
import { calculateChoghadiyas, calculateMuhurtas } from './muhurta';
import { calculateLagna, formatCityTime, getAyanamsha, getJulianDay, getTropicalLongitude, normalize360 } from './astronomy';

export type MuhurtaEventType = 'general' | 'vivaha' | 'upanayana' | 'griha_pravesha';

export interface GurubalaEvaluation {
  janmaRashiIdx: number;
  janmaRashi: string;
  guruRashiIdx: number;
  guruRashi: string;
  house: number; // 1..12
  status: 'auspicious' | 'remedy' | 'inauspicious';
  auspicious: boolean;
  effect: string;
}

export function calculateGurubala(
  date: Date,
  ayanamsha: AyanamshaMode,
  janmaRashiIdx: number
): GurubalaEvaluation {
  const j = ((janmaRashiIdx % 12) + 12) % 12;
  const time = Astronomy.MakeTime(date);
  const jd = getJulianDay(date);
  const ayan = getAyanamsha(jd, ayanamsha);
  const guruTrop = getTropicalLongitude(Astronomy.Body.Jupiter, time);
  const guruSid = normalize360(guruTrop.lon - ayan);
  const guruRashiIdx = Math.floor(guruSid / 30) % 12;
  const house = ((guruRashiIdx - j + 12) % 12) + 1;

  let status: 'auspicious' | 'remedy' | 'inauspicious';
  let auspicious: boolean;
  let effect: string;

  if ([2, 5, 7, 9, 11].includes(house)) {
    status = 'auspicious';
    auspicious = true;
    effect = `Transit Guru in House ${house} from Janma Rashi — Strong Gurubala (Śubha).`;
  } else if ([1, 3, 6, 10].includes(house)) {
    status = 'remedy';
    auspicious = false;
    effect = `Transit Guru in House ${house} from Janma Rashi — Madhyama Gurubala (Guru Priti / Shanti recommended).`;
  } else {
    status = 'inauspicious';
    auspicious = false;
    effect = `Transit Guru in House ${house} from Janma Rashi — Weak Gurubala (avoid for Vivāha/Upanayana without Guru Śānti).`;
  }

  return {
    janmaRashiIdx: j,
    janmaRashi: RASHIS[j].en,
    guruRashiIdx,
    guruRashi: RASHIS[guruRashiIdx].en,
    house,
    status,
    auspicious,
    effect,
  };
}

export type TaraStatus = 'excellent' | 'auspicious' | 'caution' | 'inauspicious';

export interface TaraMeta {
  num: number; // 1..9
  code: string;
  en: string;
  iast: string;
  devanagari: string;
  status: TaraStatus;
  auspicious: boolean;
  score: number;
  effect: string;
}

export const TARABALA_TABLE: TaraMeta[] = [
  { num: 1, code: 'janma', en: 'Janma', iast: 'Janma', devanagari: 'जन्म', status: 'caution', auspicious: false, score: 1,
    effect: 'Mixed / caution for major kamya homas and physical strain (1st paryaya avoided; 2nd/3rd milder).' },
  { num: 2, code: 'sampat', en: 'Sampat', iast: 'Sampat', devanagari: 'सम्पत्', status: 'auspicious', auspicious: true, score: 2,
    effect: 'Wealth, prosperity, and material well-being; auspicious for yagnas and homas.' },
  { num: 3, code: 'vipat', en: 'Vipat', iast: 'Vipat', devanagari: 'विपत्', status: 'inauspicious', auspicious: false, score: 0,
    effect: 'Danger, obstacles, and setbacks; avoid initiating rituals or agnikaryas.' },
  { num: 4, code: 'kshema', en: 'Kshema', iast: 'Kṣema', devanagari: 'क्षेम', status: 'auspicious', auspicious: true, score: 2,
    effect: 'Safety, peace, and steady fruition; auspicious for shanti homas and yagnas.' },
  { num: 5, code: 'pratyak', en: 'Pratyak', iast: 'Pratyak', devanagari: 'प्रत्यक्', status: 'inauspicious', auspicious: false, score: 0,
    effect: 'Opposition and hindrances; avoid for agnikarya and auspicious starts.' },
  { num: 6, code: 'sadhaka', en: 'Sadhaka', iast: 'Sādhaka', devanagari: 'साधक', status: 'excellent', auspicious: true, score: 3,
    effect: 'Achievement and spiritual siddhi; supremely auspicious for yagnas, homas, and mantra anushthana.' },
  { num: 7, code: 'vadha', en: 'Vadha', iast: 'Vadha', devanagari: 'वध', status: 'inauspicious', auspicious: false, score: 0,
    effect: 'Naidhana / destruction; strictly avoid for all auspicious rites and homas.' },
  { num: 8, code: 'mitra', en: 'Mitra', iast: 'Mitra', devanagari: 'मित्र', status: 'auspicious', auspicious: true, score: 2,
    effect: 'Friendly and harmonious support; auspicious for yagnas, homas, and partnerships.' },
  { num: 9, code: 'parama_mitra', en: 'Parama Mitra', iast: 'Parama Mitra', devanagari: 'परम मित्र', status: 'excellent', auspicious: true, score: 3,
    effect: 'Supreme friend; highly auspicious for all vedic rituals, yagnas, and homas.' },
];

export const PARYAYA_NAMES = ['1st Paryāya (Janma)', '2nd Paryāya (Karma)', '3rd Paryāya (Ādhāna)'];

export interface TarabalaEvaluation {
  janmaNakshatraIdx: number;
  janmaNakshatra: string;
  transitNakshatraIdx: number;
  transitNakshatra: string;
  distance: number; // 1..27
  taraNum: number; // 1..9
  taraCode: string;
  taraName: string;
  taraDevanagari: string;
  paryaya: number; // 1..3
  paryayaName: string;
  status: TaraStatus;
  auspicious: boolean;
  score: number;
  effect: string;
}

export interface TarabalaChakraRow {
  tara: TaraMeta;
  nakshatras: { paryaya: number; idx: number; name: string }[];
}

export function calculateTarabala(janmaNakIdx: number, transitNakIdx: number): TarabalaEvaluation {
  const j = ((janmaNakIdx % 27) + 27) % 27;
  const t = ((transitNakIdx % 27) + 27) % 27;
  const distance = ((t - j + 27) % 27) + 1;
  const taraIdx = (distance - 1) % 9;
  const paryaya = Math.floor((distance - 1) / 9) + 1;
  const meta = TARABALA_TABLE[taraIdx];
  return {
    janmaNakshatraIdx: j,
    janmaNakshatra: NAKSHATRAS[j].en,
    transitNakshatraIdx: t,
    transitNakshatra: NAKSHATRAS[t].en,
    distance,
    taraNum: meta.num,
    taraCode: meta.code,
    taraName: meta.en,
    taraDevanagari: meta.devanagari,
    paryaya,
    paryayaName: PARYAYA_NAMES[paryaya - 1],
    status: meta.status,
    auspicious: meta.auspicious,
    score: meta.score,
    effect: meta.effect,
  };
}

export function buildTarabalaChakra(janmaNakIdx: number): TarabalaChakraRow[] {
  const j = ((janmaNakIdx % 27) + 27) % 27;
  return TARABALA_TABLE.map((tara, taraIdx) => ({
    tara,
    nakshatras: [0, 1, 2].map((p) => {
      const idx = (j + p * 9 + taraIdx) % 27;
      return { paryaya: p + 1, idx, name: NAKSHATRAS[idx].en };
    }),
  }));
}

export type ChandrabalaStatus = 'auspicious' | 'neutral' | 'inauspicious' | 'chandrashtama';

export interface ChandrabalaEvaluation {
  janmaRashiIdx: number;
  janmaRashi: string;
  transitRashiIdx: number;
  transitRashi: string;
  house: number; // 1..12
  status: ChandrabalaStatus;
  auspicious: boolean;
  score: number;
  effect: string;
}

const CHANDRABALA_GOOD = new Set([1, 3, 6, 7, 10, 11]);
const CHANDRABALA_NEUTRAL = new Set([2, 5, 9]);

export function calculateChandrabala(janmaRashiIdx: number, transitRashiIdx: number): ChandrabalaEvaluation {
  const j = ((janmaRashiIdx % 12) + 12) % 12;
  const t = ((transitRashiIdx % 12) + 12) % 12;
  const house = ((t - j + 12) % 12) + 1;

  let status: ChandrabalaStatus;
  let auspicious: boolean;
  let score: number;
  let effect: string;

  if (CHANDRABALA_GOOD.has(house)) {
    status = 'auspicious';
    auspicious = true;
    score = (house === 1 || house === 7 || house === 11) ? 3 : 2;
    effect = `Transit Moon in House ${house} from Janma Rashi — Strong Chandrabala (auspicious for Yagna/Homa).`;
  } else if (CHANDRABALA_NEUTRAL.has(house)) {
    status = 'neutral';
    auspicious = true;
    score = 1;
    effect = `Transit Moon in House ${house} from Janma Rashi — Moderate Chandrabala (acceptable with strong Tarabala & Agnivasa).`;
  } else if (house === 8) {
    status = 'chandrashtama';
    auspicious = false;
    score = 0;
    effect = 'Transit Moon in 8th house from Janma Rashi — Chandrashtama (strictly avoid for Yagna, Homa, and major auspicious rites).';
  } else {
    status = 'inauspicious';
    auspicious = false;
    score = 0;
    effect = `Transit Moon in House ${house} from Janma Rashi — Weak Chandrabala (avoid for kamya homas).`;
  }

  return {
    janmaRashiIdx: j,
    janmaRashi: RASHIS[j].en,
    transitRashiIdx: t,
    transitRashi: RASHIS[t].en,
    house,
    status,
    auspicious,
    score,
    effect,
  };
}

export type AgnivasaLocation = 'prithivi' | 'akasha' | 'patala';

export interface AgnivasaEvaluation {
  tithiIdx: number; // 0..29
  tithiNum30: number; // 1..30
  tithiName: string;
  paksha: 'Shukla' | 'Krishna';
  vaaraIdx: number; // 0..6 (Sun=0)
  vaaraNum7: number; // 1..7 (Sun=1)
  vaaraName: string;
  sum: number;
  remainder: number;
  formula: string;
  locationCode: AgnivasaLocation;
  locationLabel: string;
  auspicious: boolean;
  fruit: string;
}

export const AGNIVASA_SHLOKA =
  'तिथिं च वारं चैकं च संयोज्य चतुरो हरेत्। शून्यं वा यदि वा त्रिः स्याद् भूतलेऽग्निः शुभप्रदः॥';

export const AGNIVASA_FORMULA_DESC =
  '(Tithi [Shukla 1..15, Krishna 16..30] + Vaara [Sun=1..Sat=7] + 1) mod 4 → 0, 3: Pṛthivī (Auspicious) | 1: Ākāśa (Inauspicious) | 2: Pātāla (Inauspicious)';

export function calculateAgnivasa(tithiIdx0to29: number, vaaraIdx0to6: number): AgnivasaEvaluation {
  const tIdx = ((tithiIdx0to29 % 30) + 30) % 30;
  const vIdx = ((vaaraIdx0to6 % 7) + 7) % 7;
  const tithiNum30 = tIdx + 1;
  const vaaraNum7 = vIdx + 1;
  const sum = tithiNum30 + vaaraNum7 + 1;
  const remainder = sum % 4;
  const paksha: 'Shukla' | 'Krishna' = tIdx < 15 ? 'Shukla' : 'Krishna';

  let locationCode: AgnivasaLocation;
  let locationLabel: string;
  let auspicious: boolean;
  let fruit: string;

  if (remainder === 0 || remainder === 3) {
    locationCode = 'prithivi';
    locationLabel = 'Pṛthivī (Earth)';
    auspicious = true;
    fruit = 'Śubhaprada — Auspicious for Yagna, Homa, and all Agnikāryas (bestows prosperity and fruition).';
  } else if (remainder === 1) {
    locationCode = 'akasha';
    locationLabel = 'Ākāśa (Sky)';
    auspicious = false;
    fruit = 'Prāṇa-nāśa — Inauspicious; Agni resides in Ākāśa. Avoid kāmya homas.';
  } else {
    locationCode = 'patala';
    locationLabel = 'Pātāla (Netherworld)';
    auspicious = false;
    fruit = 'Dhana-nāśa — Inauspicious; Agni resides in Pātāla. Avoid kāmya homas.';
  }

  return {
    tithiIdx: tIdx,
    tithiNum30,
    tithiName: TITHI_NAMES[tIdx].en,
    paksha,
    vaaraIdx: vIdx,
    vaaraNum7,
    vaaraName: VAARAS[vIdx].en,
    sum,
    remainder,
    formula: `(${tithiNum30} + ${vaaraNum7} + 1) mod 4 = ${sum} mod 4 = ${remainder}`,
    locationCode,
    locationLabel,
    auspicious,
    fruit,
  };
}

export interface AgnivasaTableRow {
  tithiIdx: number;
  tithiNum30: number;
  paksha: 'Shukla' | 'Krishna';
  tithiName: string;
  cells: { vaaraIdx: number; remainder: number; locationCode: AgnivasaLocation; auspicious: boolean }[];
}

export function buildAgnivasaTable(): AgnivasaTableRow[] {
  const rows: AgnivasaTableRow[] = [];
  for (let t = 0; t < 30; t++) {
    const cells = [];
    for (let v = 0; v < 7; v++) {
      const ev = calculateAgnivasa(t, v);
      cells.push({
        vaaraIdx: v,
        remainder: ev.remainder,
        locationCode: ev.locationCode,
        auspicious: ev.auspicious,
      });
    }
    rows.push({
      tithiIdx: t,
      tithiNum30: t + 1,
      paksha: t < 15 ? 'Shukla' : 'Krishna',
      tithiName: TITHI_NAMES[t].en,
      cells,
    });
  }
  return rows;
}

export interface MuhurtaLagnaWindow {
  rashiIdx: number;
  rashiName: string;
  rashiWestern: string;
  startTime: string;
  endTime: string;
  quality: 'uttama' | 'madhyama';
  note: string;
}

const VIVAHA_UTTAMA_LAGNAS = new Set([1, 2, 3, 5, 6, 8, 11]); // Vrishabha, Mithuna, Karka, Kanya, Tula, Dhanu, Meena
const UPANAYANA_UTTAMA_LAGNAS = new Set([1, 2, 3, 4, 5, 6, 8, 11]); // + Simha
const GRIHA_STHIRA_LAGNAS = new Set([1, 4, 7, 10]); // Vrishabha, Simha, Vrishchika, Kumbha
const GRIHA_DWISWABHAVA_LAGNAS = new Set([2, 5, 8, 11]); // Mithuna, Kanya, Dhanu, Meena

export function calculateMuhurtaLagnas(
  sunrise: Date,
  sunset: Date,
  city: CityInfo,
  ayanamsha: AyanamshaMode,
  eventType: MuhurtaEventType,
  janmaRashiIdx: number,
  partnerRashiIdx?: number
): MuhurtaLagnaWindow[] {
  if (eventType === 'general') return [];
  const jd = getJulianDay(sunrise);
  const ayan = getAyanamsha(jd, ayanamsha);
  const stepMs = 2 * 60 * 1000;
  const spans: { rashiIdx: number; start: Date; end: Date }[] = [];

  for (let ms = sunrise.getTime(); ms <= sunset.getTime(); ms += stepMs) {
    const t = new Date(ms);
    const { rashiIdx } = calculateLagna(t, city, ayan);
    if (spans.length === 0 || spans[spans.length - 1].rashiIdx !== rashiIdx) {
      spans.push({ rashiIdx, start: t, end: t });
    } else {
      spans[spans.length - 1].end = t;
    }
  }

  const eighth1 = (janmaRashiIdx + 7) % 12;
  const eighth2 = partnerRashiIdx !== undefined ? (partnerRashiIdx + 7) % 12 : -1;
  const windows: MuhurtaLagnaWindow[] = [];

  for (const sp of spans) {
    if (sp.end.getTime() - sp.start.getTime() < 10 * 60 * 1000) continue;
    if (sp.rashiIdx === eighth1 || sp.rashiIdx === eighth2) continue;

    let quality: 'uttama' | 'madhyama' | null = null;
    let note = '';

    if (eventType === 'vivaha') {
      if (VIVAHA_UTTAMA_LAGNAS.has(sp.rashiIdx)) {
        quality = 'uttama';
        note = 'Śubha Vivāha Lagna (Lagna Śuddhi verified)';
      } else if (sp.rashiIdx === 0 || sp.rashiIdx === 4) {
        quality = 'madhyama';
        note = 'Madhyama Vivāha Lagna';
      }
    } else if (eventType === 'upanayana') {
      if (UPANAYANA_UTTAMA_LAGNAS.has(sp.rashiIdx)) {
        quality = 'uttama';
        note = 'Śubha Upanayana Lagna (Lagna Śuddhi verified)';
      }
    } else if (eventType === 'griha_pravesha') {
      if (GRIHA_STHIRA_LAGNAS.has(sp.rashiIdx)) {
        quality = 'uttama';
        note = 'Sthira Lagna (Best for permanent residence)';
      } else if (GRIHA_DWISWABHAVA_LAGNAS.has(sp.rashiIdx)) {
        quality = 'madhyama';
        note = 'Dvisvabhāva Lagna (Acceptable for Gṛha Praveśa)';
      }
    }

    if (quality) {
      windows.push({
        rashiIdx: sp.rashiIdx,
        rashiName: RASHIS[sp.rashiIdx].en,
        rashiWestern: RASHIS[sp.rashiIdx].western,
        startTime: formatCityTime(sp.start, city.tz, false),
        endTime: formatCityTime(sp.end, city.tz, false),
        quality,
        note,
      });
    }
  }

  return windows;
}

export interface AgnikaryaDayResult {
  dateStr: string;
  vaara: string;
  masa: string;
  paksha: 'Shukla' | 'Krishna';
  tithi: string;
  nakshatra: string;
  moonRashi: string;
  eventType: MuhurtaEventType;
  agnivasa: AgnivasaEvaluation;
  tarabala: TarabalaEvaluation;
  chandrabala: ChandrabalaEvaluation;
  gurubala?: GurubalaEvaluation;
  partnerTarabala?: TarabalaEvaluation;
  partnerChandrabala?: ChandrabalaEvaluation;
  partnerGurubala?: GurubalaEvaluation;
  muhurtaLagnas?: MuhurtaLagnaWindow[];
  specificRulesSummary?: string;
  cautions: string[];
  blockingReasons: string[];
  score: number;
  verdict: 'uttama' | 'madhyama' | 'varjya';
  verdictLabel: string;
  suitable: boolean;
  recommendedWindows: { name: string; time: string }[];
}

const VIVAHA_MASAS = new Set(['Magha', 'Phalguna', 'Vaishakha', 'Jyeshtha', 'Margashirsha', 'Ashadha', 'Kartika']);
const VIVAHA_NAKS = new Set([3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26]);
const UPANAYANA_MASAS = new Set(['Magha', 'Phalguna', 'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha']);
const UPANAYANA_NAKS = new Set([0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 21, 22, 23, 25, 26]);
const GRIHA_MASAS = new Set(['Magha', 'Phalguna', 'Vaishakha', 'Jyeshtha', 'Kartika', 'Margashirsha']);
const GRIHA_NAKS = new Set([3, 4, 11, 13, 16, 20, 22, 23, 25, 26]);

export function calculateAgnikaryaMuhurtas(
  startDate: Date,
  city: CityInfo,
  ayanamsha: AyanamshaMode,
  janmaRashiIdx: number,
  janmaNakshatraIdx: number,
  days = 15,
  eventType: MuhurtaEventType = 'general',
  partnerRashiIdx?: number,
  partnerNakshatraIdx?: number
): {
  days: AgnikaryaDayResult[];
  suitableDays: AgnikaryaDayResult[];
  uttamaCount: number;
  madhyamaCount: number;
} {
  const count = Math.max(1, Math.min(60, Math.floor(days)));
  const results: AgnikaryaDayResult[] = [];

  for (let i = 0; i < count; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i, 12, 0, 0);
    const p = calculatePanchanga(d, city, 'udaya', ayanamsha);
    const agnivasa = calculateAgnivasa(p.tithi.idx, p.vaara.idx);
    const tarabala = calculateTarabala(janmaNakshatraIdx, p.nakshatra.idx);
    const moonRashiIdx = Math.floor((p.nakshatra.idx * (360 / 27)) / 30) % 12;
    const chandrabala = calculateChandrabala(janmaRashiIdx, moonRashiIdx);
    const gurubala = eventType === 'general' ? undefined : calculateGurubala(d, ayanamsha, janmaRashiIdx);
    const hasPartner = eventType === 'vivaha' && partnerRashiIdx !== undefined && partnerNakshatraIdx !== undefined;
    const partnerTarabala = hasPartner ? calculateTarabala(partnerNakshatraIdx!, p.nakshatra.idx) : undefined;
    const partnerChandrabala = hasPartner ? calculateChandrabala(partnerRashiIdx!, moonRashiIdx) : undefined;
    const partnerGurubala = hasPartner ? calculateGurubala(d, ayanamsha, partnerRashiIdx!) : undefined;

    const cautions: string[] = [];
    const blockingReasons: string[] = [];
    let score = 0;
    let verdict: 'uttama' | 'madhyama' | 'varjya';
    let verdictLabel: string;
    let suitable: boolean;
    let specificRulesSummary: string | undefined;

    if (eventType === 'general') {
      if ([4, 9, 14].includes(p.tithi.tithiInPaksha)) {
        cautions.push(`Rikta Tithi (${p.tithi.name}) — generally avoided for kāmya homas.`);
      }
      if (p.tithi.tithiInPaksha === 11) {
        cautions.push(`Ekādaśī (${p.tithi.name}) — generally avoided for all agnikāryas.`);
      }
      if (p.tithi.idx === 29) {
        cautions.push('Amāvāsyā — avoid kāmya homas (suitable for Pitṛ kārya).');
      }
      if (p.karana.isBhadra) {
        cautions.push('Bhadra (Viṣṭi Karaṇa) active — avoid initiating homa during Bhadra.');
      }

      if (agnivasa.auspicious) score += 40;
      if (tarabala.status === 'excellent') score += 30;
      else if (tarabala.status === 'auspicious') score += 25;
      else if (tarabala.status === 'caution') score += 10;
      if (chandrabala.status === 'auspicious') score += 30;
      else if (chandrabala.status === 'neutral') score += 18;
      if (cautions.length) score = Math.max(0, score - 10 * cautions.length);

      if (!agnivasa.auspicious) blockingReasons.push(`Agnivāsa in ${agnivasa.locationLabel}`);
      if (!tarabala.auspicious) blockingReasons.push(`Tārābala is ${tarabala.taraName} (${tarabala.status})`);
      if (!chandrabala.auspicious) blockingReasons.push(`Chandrabala weak (House ${chandrabala.house} — ${chandrabala.status})`);

      if (agnivasa.auspicious && tarabala.auspicious && chandrabala.status === 'auspicious' && cautions.length === 0) {
        verdict = 'uttama';
        verdictLabel = 'Uttama (Highly Suitable)';
        suitable = true;
      } else if (agnivasa.auspicious && tarabala.auspicious && chandrabala.auspicious) {
        verdict = 'madhyama';
        verdictLabel = cautions.length ? 'Madhyama (Suitable with Caution)' : 'Madhyama (Suitable)';
        suitable = true;
      } else {
        verdict = 'varjya';
        verdictLabel = 'Varjya (Avoid for Agnikārya)';
        suitable = false;
      }
    } else {
      // Specific Muhurta Rules: Vivaha, Upanayana, Griha Pravesha
      const tInPaksha = p.tithi.tithiInPaksha; // 1..15
      const isRikta = [4, 9, 14].includes(tInPaksha);
      const isAshtamiOrChaturdashi = tInPaksha === 8 || tInPaksha === 14;
      const isAmavasya = p.tithi.idx === 29;
      const isShukla = p.paksha === 'Shukla';
      const masaClean = p.lunarMonth.replace(/^Adhika\s+/i, '').trim();
      const isAdhika = /^Adhika\s+/i.test(p.lunarMonth);
      const timeSun = Astronomy.MakeTime(d);
      const ayanSun = getAyanamsha(getJulianDay(d), ayanamsha);
      const sunSid = normalize360(getTropicalLongitude(Astronomy.Body.Sun, timeSun).lon - ayanSun);
      const isUttarayana = sunSid >= 270 || sunSid < 90;
      const isChaturmasya =
        (masaClean === 'Ashadha' && isShukla && tInPaksha >= 11) ||
        masaClean === 'Shravana' ||
        masaClean === 'Bhadrapada' ||
        masaClean === 'Ashwina' ||
        (masaClean === 'Kartika' && isShukla && tInPaksha <= 12);

      let masaOk = false;
      let vaaraOk = false;
      let naksOk = false;
      let tithiOk = false;

      if (eventType === 'vivaha') {
        masaOk = !isAdhika && !isChaturmasya && VIVAHA_MASAS.has(masaClean);
        vaaraOk = [1, 3, 4, 5].includes(p.vaara.idx);
        naksOk = VIVAHA_NAKS.has(p.nakshatra.idx);
        tithiOk = !isRikta && !isAshtamiOrChaturdashi && !isAmavasya && (isShukla || tInPaksha <= 5);
        if (isChaturmasya) {
          blockingReasons.push('Chāturmāsya (Āṣāḍha Śukla Ekādaśī to Tulsi Vivāha) — Vivāha is prohibited');
        } else if (!masaOk) {
          blockingReasons.push(`Māsa (${p.lunarMonth}) is not prescribed for Vivāha`);
        }
        if (!isChaturmasya && !isUttarayana && masaOk) {
          cautions.push('Dakṣiṇāyana (after Tulsi Vivāha) — permitted once Chāturmāsya ends, though Uttarāyaṇa is preferred.');
        }
        if (tInPaksha === 11) {
          cautions.push(`Ekādaśī (${p.tithi.name}) — generally avoided for agnikārya-based rites.`);
        }
        if (p.vaara.idx === 2) blockingReasons.push('Maṅgalavāra (Tuesday) avoided for Vivāha');
        else if (!vaaraOk) cautions.push(`${p.vaara.name} is secondary/Madhyama for Vivāha (Mon/Wed/Thu/Fri preferred).`);
        if (!naksOk) blockingReasons.push(`Nakṣatra (${p.nakshatra.name}) is not in Vivāha Śubha Nakṣatras`);
        if (!tithiOk) blockingReasons.push(`Tithi (${p.paksha} ${p.tithi.name}) is avoided for Vivāha`);
        specificRulesSummary = 'Vivāha Muhūrta: Śubha Māsa · Tithi · Nakṣatra · Tārābala · Chandrabala · Gurubala';
      } else if (eventType === 'upanayana') {
        masaOk = !isAdhika && isUttarayana && UPANAYANA_MASAS.has(masaClean);
        vaaraOk = [0, 1, 3, 4, 5].includes(p.vaara.idx);
        naksOk = UPANAYANA_NAKS.has(p.nakshatra.idx);
        tithiOk = isShukla && [2, 3, 5, 7, 10, 12, 13].includes(tInPaksha);
        if (!isUttarayana) {
          blockingReasons.push('Dakṣiṇāyana — Upanayana strictly requires Uttarāyaṇa (Makara to Karkataka Saṅkrānti)');
        } else if (!masaOk) {
          blockingReasons.push(`Māsa (${p.lunarMonth}) — Uttarāyaṇa Māgh–Jyeṣṭha required for Upanayana`);
        }
        if ([2, 6].includes(p.vaara.idx)) blockingReasons.push(`${p.vaara.name} avoided for Upanayana`);
        if (!naksOk) blockingReasons.push(`Nakṣatra (${p.nakshatra.name}) is not in Upanayana Śubha Nakṣatras`);
        if (!tithiOk) blockingReasons.push(`Tithi (${p.paksha} ${p.tithi.name}) — Śukla Pakṣa Śubha Tithi required (Ekādaśī avoided)`);
        specificRulesSummary = 'Upanayana Muhūrta: Strictly Uttarāyaṇa · Śukla Tithi · Nakṣatra · Tārābala · Chandrabala · Gurubala';
      } else {
        // griha_pravesha
        masaOk = !isAdhika && GRIHA_MASAS.has(masaClean);
        vaaraOk = [1, 3, 4, 5, 6].includes(p.vaara.idx);
        naksOk = GRIHA_NAKS.has(p.nakshatra.idx);
        tithiOk = !isRikta && !isAshtamiOrChaturdashi && !isAmavasya && (isShukla || tInPaksha <= 5);
        if (!masaOk) blockingReasons.push(`Māsa (${p.lunarMonth}) is not prescribed for Gṛha Praveśa`);
        if ([0, 2].includes(p.vaara.idx)) blockingReasons.push(`${p.vaara.name} avoided for Gṛha Pravesha`);
        if (!naksOk) blockingReasons.push(`Nakṣatra (${p.nakshatra.name}) is not in Gṛha Praveśa Śubha Nakṣatras`);
        if (!tithiOk) blockingReasons.push(`Tithi (${p.paksha} ${p.tithi.name}) is avoided for Gṛha Praveśa`);
        if (tInPaksha === 11) {
          cautions.push(`Ekādaśī (${p.tithi.name}) — generally avoided for agnikārya-based rites.`);
        }
        specificRulesSummary = 'Gṛha Praveśa Muhūrta: Śubha Māsa · Tithi · Sthira/Śubha Nakṣatra · Tārābala · Chandrabala · Gurubala';
      }

      if (p.karana.isBhadra) {
        cautions.push('Bhadra (Viṣṭi Karaṇa) active — avoid auspicious commencement during Bhadra.');
      }
      const pPrefix = hasPartner ? 'Vara ' : '';
      if (!tarabala.auspicious) blockingReasons.push(`${pPrefix}Tārābala is ${tarabala.taraName} (${tarabala.status})`);
      if (!chandrabala.auspicious) blockingReasons.push(`${pPrefix}Chandrabala weak (House ${chandrabala.house} — ${chandrabala.status})`);

      if (gurubala) {
        if (gurubala.status === 'inauspicious') {
          if (eventType === 'vivaha' || eventType === 'upanayana') {
            blockingReasons.push(`${pPrefix}Gurubala weak (Guru in House ${gurubala.house} — Guru Śānti needed)`);
          } else {
            cautions.push(`Gurubala weak (Guru in House ${gurubala.house}) — perform Guru Prīti if proceeding.`);
          }
        } else if (gurubala.status === 'remedy') {
          cautions.push(`${pPrefix}Gurubala Madhyama (Guru in House ${gurubala.house} — Guru Śānti recommended).`);
        }
      }

      if (hasPartner && partnerTarabala && partnerChandrabala && partnerGurubala) {
        if (!partnerTarabala.auspicious) blockingReasons.push(`Vadhu Tārābala is ${partnerTarabala.taraName} (${partnerTarabala.status})`);
        if (!partnerChandrabala.auspicious) blockingReasons.push(`Vadhu Chandrabala weak (House ${partnerChandrabala.house} — ${partnerChandrabala.status})`);
        if (partnerGurubala.status === 'inauspicious') {
          blockingReasons.push(`Vadhu Gurubala weak (Guru in House ${partnerGurubala.house} — Guru Śānti needed)`);
        } else if (partnerGurubala.status === 'remedy') {
          cautions.push(`Vadhu Gurubala Madhyama (Guru in House ${partnerGurubala.house} — Guru Śānti recommended).`);
        }
      }

      if (masaOk) score += 20;
      if (vaaraOk) score += 10;
      if (tithiOk) score += 15;
      if (naksOk) score += 20;
      if (tarabala.auspicious) score += 15;
      else if (tarabala.status === 'caution') score += 5;
      if (chandrabala.status === 'auspicious') score += 10;
      else if (chandrabala.status === 'neutral') score += 5;
      if (gurubala?.status === 'auspicious') score += 10;
      else if (gurubala?.status === 'remedy') score += 5;
      if (hasPartner && (!partnerTarabala?.auspicious || !partnerChandrabala?.auspicious || partnerGurubala?.status === 'inauspicious')) {
        score = Math.max(0, score - 20);
      }
      if (cautions.length) score = Math.max(0, score - 5 * cautions.length);

      const partnerCoreOk = !hasPartner || (partnerTarabala!.auspicious && partnerChandrabala!.auspicious);
      const partnerGuruOk = !hasPartner || partnerGurubala!.status === 'auspicious';
      const partnerNotInausp = !hasPartner || partnerGurubala!.status !== 'inauspicious';

      const coreOk = masaOk && naksOk && tithiOk && tarabala.auspicious && chandrabala.auspicious && partnerCoreOk && (eventType === 'vivaha' ? p.vaara.idx !== 2 : vaaraOk);
      const guruOk = (!gurubala || gurubala.status === 'auspicious') && partnerGuruOk;
      if (coreOk && guruOk && vaaraOk && cautions.length === 0) {
        verdict = 'uttama';
        verdictLabel = 'Uttama (Highly Suitable)';
        suitable = true;
      } else if (coreOk && (eventType === 'griha_pravesha' || (gurubala?.status !== 'inauspicious' && partnerNotInausp))) {
        verdict = 'madhyama';
        verdictLabel = cautions.length ? 'Madhyama (Suitable with Caution)' : 'Madhyama (Suitable)';
        suitable = true;
      } else {
        verdict = 'varjya';
        verdictLabel = 'Varjya (Avoid)';
        suitable = false;
      }
    }

    const muhurtaLagnas = suitable && eventType !== 'general'
      ? calculateMuhurtaLagnas(p.sunMoon.sunrise, p.sunMoon.sunset, city, ayanamsha, eventType, janmaRashiIdx, hasPartner ? partnerRashiIdx : undefined)
      : undefined;

    const recommendedWindows: { name: string; time: string }[] = [];
    if (suitable) {
      const muhs = calculateMuhurtas(d, p.sunMoon, p.vaara.idx);
      for (const m of muhs) {
        if (m.type === 'auspicious') {
          recommendedWindows.push({
            name: m.name,
            time: `${formatCityTime(m.startTime, city.tz)} – ${formatCityTime(m.endTime, city.tz)}`,
          });
        }
      }
      const chog = calculateChoghadiyas(d, p.sunMoon, p.vaara.idx);
      for (const c of chog.day) {
        if (c.isAuspicious) {
          recommendedWindows.push({
            name: `${c.name} Choghadiya`,
            time: `${formatCityTime(c.startTime, city.tz)} – ${formatCityTime(c.endTime, city.tz)}`,
          });
        }
      }
    }

    results.push({
      dateStr: p.dateStr,
      vaara: p.vaara.name,
      masa: p.lunarMonth,
      paksha: p.paksha,
      tithi: p.tithi.name,
      nakshatra: p.nakshatra.name,
      moonRashi: RASHIS[moonRashiIdx].en,
      eventType,
      agnivasa,
      tarabala,
      chandrabala,
      gurubala,
      partnerTarabala,
      partnerChandrabala,
      partnerGurubala,
      muhurtaLagnas,
      specificRulesSummary,
      cautions,
      blockingReasons,
      score,
      verdict,
      verdictLabel,
      suitable,
      recommendedWindows,
    });
  }

  const suitableDays = results.filter((r) => r.suitable);
  return {
    days: results,
    suitableDays,
    uttamaCount: results.filter((r) => r.verdict === 'uttama').length,
    madhyamaCount: results.filter((r) => r.verdict === 'madhyama').length,
  };
}
