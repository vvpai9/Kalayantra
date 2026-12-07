/**
 * Ashtakavarga Engine — Bhinnashtakavarga (BAV) & Sarvashtakavarga (SAV)
 * Classical Parashara Hora Shastra (BPHS Ch. 66–72) bindu tables.
 * Total SAV bindus across 12 signs = 337 (48+49+39+54+56+52+39).
 */

import { KundaliChartData } from '../types/kalayantra';
import { RASHIS } from './kosha';

// Benefic 1-indexed house positions from each reference point [Sun(0)..Saturn(6), Lagna(7)]
const ASHTAKAVARGA_RULES: Record<number, number[][]> = {
  // 0: Surya (48)
  0: [
    [1, 2, 4, 7, 8, 9, 10, 11], // Sun
    [3, 6, 10, 11],             // Moon
    [1, 2, 4, 7, 8, 9, 10, 11], // Mars
    [3, 5, 6, 9, 10, 11, 12],   // Mercury
    [5, 6, 9, 11],              // Jupiter
    [6, 7, 12],                 // Venus
    [1, 2, 4, 7, 8, 9, 10, 11], // Saturn
    [3, 4, 6, 10, 11, 12],      // Lagna
  ],
  // 1: Chandra (49)
  1: [
    [3, 6, 7, 8, 10, 11],       // Sun
    [1, 3, 6, 7, 10, 11],       // Moon
    [2, 3, 5, 6, 9, 10, 11],    // Mars
    [1, 3, 4, 5, 7, 8, 10, 11], // Mercury
    [1, 4, 7, 8, 10, 11, 12],   // Jupiter
    [3, 4, 5, 7, 9, 10, 11],    // Venus
    [3, 5, 6, 11],              // Saturn
    [3, 6, 10, 11],             // Lagna
  ],
  // 2: Mangala (39)
  2: [
    [3, 5, 6, 10, 11],          // Sun
    [3, 6, 11],                 // Moon
    [1, 2, 4, 7, 8, 10, 11],    // Mars
    [3, 5, 6, 11],              // Mercury
    [6, 10, 11, 12],            // Jupiter
    [6, 8, 11, 12],             // Venus
    [1, 4, 7, 8, 9, 10, 11],    // Saturn
    [1, 3, 6, 10, 11],          // Lagna
  ],
  // 3: Budha (54)
  3: [
    [5, 6, 9, 11, 12],          // Sun
    [2, 4, 6, 8, 10, 11],       // Moon
    [1, 2, 4, 7, 8, 9, 10, 11], // Mars
    [1, 3, 5, 6, 9, 10, 11, 12],// Mercury
    [6, 8, 11, 12],             // Jupiter
    [1, 2, 3, 4, 5, 8, 9, 11],  // Venus
    [1, 2, 4, 7, 8, 9, 10, 11], // Saturn
    [1, 2, 4, 6, 8, 10, 11],    // Lagna
  ],
  // 4: Guru (56)
  4: [
    [1, 2, 3, 4, 7, 8, 9, 10, 11], // Sun
    [2, 5, 7, 9, 11],              // Moon
    [1, 2, 4, 7, 8, 10, 11],       // Mars
    [1, 2, 4, 5, 6, 9, 10, 11],    // Mercury
    [1, 2, 3, 4, 7, 8, 10, 11],    // Jupiter
    [2, 5, 6, 9, 10, 11],          // Venus
    [3, 5, 6, 12],                 // Saturn
    [1, 2, 4, 5, 6, 7, 9, 10, 11], // Lagna
  ],
  // 5: Shukra (52)
  5: [
    [8, 11, 12],                   // Sun
    [1, 2, 3, 4, 5, 8, 9, 11, 12], // Moon
    [3, 5, 6, 9, 11, 12],          // Mars
    [3, 5, 6, 9, 11],              // Mercury
    [5, 8, 9, 10, 11],             // Jupiter
    [1, 2, 3, 4, 5, 8, 9, 10, 11], // Venus
    [3, 4, 5, 8, 9, 10, 11],       // Saturn
    [1, 2, 3, 4, 5, 8, 9, 11],     // Lagna
  ],
  // 6: Shani (39)
  6: [
    [1, 2, 4, 7, 8, 10, 11],    // Sun
    [3, 6, 11],                 // Moon
    [3, 5, 6, 10, 11, 12],      // Mars
    [6, 8, 9, 10, 11, 12],      // Mercury
    [5, 6, 11, 12],             // Jupiter
    [6, 11, 12],                // Venus
    [3, 5, 6, 11],              // Saturn
    [1, 3, 4, 6, 10, 11],       // Lagna
  ],
};

const PLANET_NAMES = ['Surya', 'Chandra', 'Mangala', 'Budha', 'Guru', 'Shukra', 'Shani'];

export interface BhinnashtakavargaRow {
  grahaId: number;
  name: string;
  bindusByRashi: number[]; // length 12, index 0 = Mesha .. 11 = Meena
  total: number;
}

export interface AshtakavargaResult {
  bav: BhinnashtakavargaRow[];
  savByRashi: number[]; // length 12, index 0 = Mesha .. 11 = Meena
  savTotal: number;     // 337
  lagnaRashiIdx: number;
  rashiSummaries: {
    rashiIdx: number;
    rashiName: string;
    bhava: number;
    sav: number;
    strength: 'Strong' | 'Average' | 'Weak';
  }[];
}

export function calculateAshtakavarga(chartData: KundaliChartData): AshtakavargaResult {
  // Reference Rashi indices for [Sun(0)..Saturn(6), Lagna(7)]
  const refRashis: number[] = [];
  for (let id = 0; id <= 6; id++) {
    const g = chartData.grahas.find((x) => x.id === id);
    refRashis.push(g ? g.rashiIdx : 0);
  }
  refRashis.push(chartData.lagnaRashiIdx);

  const bav: BhinnashtakavargaRow[] = [];
  const savByRashi: number[] = new Array(12).fill(0);

  for (let planetId = 0; planetId <= 6; planetId++) {
    const rules = ASHTAKAVARGA_RULES[planetId];
    const bindus = new Array(12).fill(0);

    for (let refIdx = 0; refIdx < 8; refIdx++) {
      const baseRashi = refRashis[refIdx];
      for (const offset of rules[refIdx]) {
        const targetRashi = (baseRashi + offset - 1) % 12;
        bindus[targetRashi] += 1;
      }
    }

    let total = 0;
    for (let r = 0; r < 12; r++) {
      total += bindus[r];
      savByRashi[r] += bindus[r];
    }

    bav.push({
      grahaId: planetId,
      name: PLANET_NAMES[planetId],
      bindusByRashi: bindus,
      total,
    });
  }

  const savTotal = savByRashi.reduce((a, b) => a + b, 0);
  const rashiSummaries = savByRashi.map((sav, rashiIdx) => {
    const strength: 'Strong' | 'Average' | 'Weak' = sav >= 30 ? 'Strong' : sav >= 25 ? 'Average' : 'Weak';
    return {
      rashiIdx,
      rashiName: RASHIS[rashiIdx].en,
      bhava: ((rashiIdx - chartData.lagnaRashiIdx + 12) % 12) + 1,
      sav,
      strength,
    };
  });

  return {
    bav,
    savByRashi,
    savTotal,
    lagnaRashiIdx: chartData.lagnaRashiIdx,
    rashiSummaries,
  };
}
