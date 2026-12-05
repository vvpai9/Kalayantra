/**
 * Tarabala Chakra, Chandrabala, Agnivasa, and Yagna/Homa/Agnikarya Muhurta Selector
 * Ported from Kalayantra's classical Muhurta Cintamani / Nirnayasindhu engine.
 */

import { AyanamshaMode, CityInfo } from '../types/kalayantra';
import { NAKSHATRAS, RASHIS, TITHI_NAMES, VAARAS } from './kosha';
import { calculatePanchanga } from './panchanga';
import { calculateChoghadiyas, calculateMuhurtas } from './muhurta';
import { formatCityTime } from './astronomy';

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

export interface AgnikaryaDayResult {
  dateStr: string;
  vaara: string;
  masa: string;
  paksha: 'Shukla' | 'Krishna';
  tithi: string;
  nakshatra: string;
  moonRashi: string;
  agnivasa: AgnivasaEvaluation;
  tarabala: TarabalaEvaluation;
  chandrabala: ChandrabalaEvaluation;
  cautions: string[];
  blockingReasons: string[];
  score: number;
  verdict: 'uttama' | 'madhyama' | 'varjya';
  verdictLabel: string;
  suitable: boolean;
  recommendedWindows: { name: string; time: string }[];
}

export function calculateAgnikaryaMuhurtas(
  startDate: Date,
  city: CityInfo,
  ayanamsha: AyanamshaMode,
  janmaRashiIdx: number,
  janmaNakshatraIdx: number,
  days = 15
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

    const cautions: string[] = [];
    if ([4, 9, 14].includes(p.tithi.tithiInPaksha)) {
      cautions.push(`Rikta Tithi (${p.tithi.name}) — generally avoided for kāmya homas.`);
    }
    if (p.tithi.idx === 29) {
      cautions.push('Amāvāsyā — avoid kāmya homas (suitable for Pitṛ kārya).');
    }
    if (p.karana.isBhadra) {
      cautions.push('Bhadra (Viṣṭi Karaṇa) active — avoid initiating homa during Bhadra.');
    }

    let score = 0;
    if (agnivasa.auspicious) score += 40;
    if (tarabala.status === 'excellent') score += 30;
    else if (tarabala.status === 'auspicious') score += 25;
    else if (tarabala.status === 'caution') score += 10;
    if (chandrabala.status === 'auspicious') score += 30;
    else if (chandrabala.status === 'neutral') score += 18;
    if (cautions.length) score = Math.max(0, score - 10 * cautions.length);

    const blockingReasons: string[] = [];
    if (!agnivasa.auspicious) blockingReasons.push(`Agnivāsa in ${agnivasa.locationLabel}`);
    if (!tarabala.auspicious) blockingReasons.push(`Tārābala is ${tarabala.taraName} (${tarabala.status})`);
    if (!chandrabala.auspicious) blockingReasons.push(`Chandrabala weak (House ${chandrabala.house} — ${chandrabala.status})`);

    let verdict: 'uttama' | 'madhyama' | 'varjya';
    let verdictLabel: string;
    let suitable: boolean;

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
      agnivasa,
      tarabala,
      chandrabala,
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
