/**
 * Rigorous BPHS Ch. 27 Shadbala (6-fold planetary strength), Bhavabala (12-house strength),
 * Jaimini Chara Karakas (7 & 8 schemes), and Brihat Jataka Graha Yuddha (Planetary War).
 */

import * as Astronomy from 'astronomy-engine';
import { AyanamshaMode, CityInfo, DivisionalChartId, GrahaPosition, KundaliChartData } from '../types/kalayantra';
import { NATURAL_FRIENDS, RASHIS } from './kosha';
import { calculateSunMoonTiming, normalize360 } from './astronomy';
import { getVargaSign } from './kundali';

export interface ShadbalaEntry {
  grahaId: number;
  name: string;
  sthana: number;
  sthanaBreakdown: {
    uchcha: number;
    saptavargaja: number;
    ojayugma: number;
    kendradi: number;
    drekkana: number;
  };
  dig: number;
  kala: number;
  kalaBreakdown: {
    nathonnata: number;
    paksha: number;
    tribhaga: number;
    abda: number;
    masa: number;
    vara: number;
    hora: number;
    ayana: number;
  };
  cheshta: number;
  naisargika: number;
  drik: number;
  totalVirupas: number;
  rupas: number;
  requiredRupas: number;
  ratio: number;
  ishta: number;
  kashta: number;
  isStrong: boolean;
}

export interface BhavabalaEntry {
  bhava: number; // 1..12
  rashiIdx: number;
  rashiName: string;
  lordName: string;
  bhavadhipati: number;
  dig: number;
  drishti: number;
  totalVirupas: number;
  rupas: number;
  rank: number; // 1 (strongest) .. 12 (weakest)
}

const NAISARGIKA_BALA: Record<number, number> = {
  0: 60.0,  // Sun
  1: 51.43, // Moon
  2: 17.14, // Mars
  3: 25.71, // Mercury
  4: 34.29, // Jupiter
  5: 42.86, // Venus
  6: 8.57,  // Saturn
};

const REQUIRED_RUPAS: Record<number, number> = {
  0: 5.0,
  1: 6.0,
  2: 5.0,
  3: 7.0,
  4: 6.5,
  5: 5.5,
  6: 5.0,
};

// Deep exaltation points in sidereal degrees (0..360)
const EXALTATION_DEG: Record<number, number> = {
  0: 10,  // Sun: Mesha 10°
  1: 33,  // Moon: Vrishabha 3°
  2: 298, // Mars: Makara 28°
  3: 165, // Mercury: Kanya 15°
  4: 95,  // Jupiter: Karka 5°
  5: 357, // Venus: Meena 27°
  6: 200, // Saturn: Tula 20°
};

// Moolatrikona sign index (0..11) for D1 Saptavargaja (45 Virupas)
const MOOLATRIKONA_SIGN: Record<number, number> = {
  0: 4,  // Sun: Simha
  1: 1,  // Moon: Vrishabha
  2: 0,  // Mars: Mesha
  3: 5,  // Mercury: Kanya
  4: 8,  // Jupiter: Dhanu
  5: 6,  // Venus: Tula
  6: 10, // Saturn: Kumbha
};

// Rashi lord planet ID (0=Sun..6=Saturn)
const RASHI_LORD_IDS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];

// Powerless cusp offset (0=1st/Lagna, 3=4th/IC, 6=7th/DSC, 9=10th/MC)
const DIG_POWERLESS_OFFSET: Record<number, number> = {
  0: 3, // Sun strongest at 10th -> powerless at 4th
  1: 9, // Moon strongest at 4th -> powerless at 10th
  2: 3, // Mars strongest at 10th -> powerless at 4th
  3: 6, // Mercury strongest at 1st -> powerless at 7th
  4: 6, // Jupiter strongest at 1st -> powerless at 7th
  5: 9, // Venus strongest at 4th -> powerless at 10th
  6: 0, // Saturn strongest at 7th -> powerless at 1st
};

const SAPTAVARGA_CHARTS: DivisionalChartId[] = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'];

// Drekkana strength groups: 1st decanate (male: Sun, Mars, Jup), 2nd (neutral: Merc, Sat), 3rd (female: Moon, Ven)
const DREKKANA_GROUPS: number[][] = [
  [0, 2, 4],
  [3, 6],
  [1, 5],
];

// Weekday lord (0=Sun..6=Sat -> Graha ID)
const WEEKDAY_LORD_ID = [0, 1, 2, 3, 4, 5, 6];
// Chaldean Hora sequence: Sun(0), Ven(5), Merc(3), Moon(1), Sat(6), Jup(4), Mars(2)
const CHALDEAN_ORDER = [0, 5, 3, 1, 6, 4, 2];

const ASTRO_BODIES: Record<number, Astronomy.Body> = {
  0: Astronomy.Body.Sun,
  1: Astronomy.Body.Moon,
  2: Astronomy.Body.Mars,
  3: Astronomy.Body.Mercury,
  4: Astronomy.Body.Jupiter,
  5: Astronomy.Body.Venus,
  6: Astronomy.Body.Saturn,
};

function angularDist(a: number, b: number): number {
  let d = Math.abs(normalize360(a) - normalize360(b));
  if (d > 180) d = 360 - d;
  return d;
}

/**
 * Compound (Panchadha) friendship between planet p and sign lord owner in D1.
 * Returns Saptavargaja Bala Virupas:
 *   Adhi Mitra = 20, Mitra = 15, Sama = 10, Shatru = 4, Adhi Shatru = 2
 */
function saptavargajaRelationshipVirupas(
  p: number,
  owner: number,
  d1Rashis: Record<number, number>
): number {
  const nat = NATURAL_FRIENDS[p];
  let natScore = 0; // neutral
  if (nat?.friends.includes(owner)) natScore = 1;
  else if (nat?.enemies.includes(owner)) natScore = -1;

  const pRashi = d1Rashis[p] ?? 0;
  const oRashi = d1Rashis[owner] ?? 0;
  const rel = ((oRashi - pRashi + 12) % 12) + 1;
  const tempFriend = [2, 3, 4, 10, 11, 12].includes(rel);
  const comp = natScore + (tempFriend ? 1 : -1);

  if (comp >= 2) return 20.0;      // Adhi Mitra
  if (comp === 1) return 15.0;     // Mitra
  if (comp === 0) return 10.0;     // Sama
  if (comp === -1) return 4.0;     // Shatru
  return 2.0;                      // Adhi Shatru
}

/**
 * BPHS Ch. 27 exact continuous Parashari Drishti (aspect) value (0..60 Virupas)
 * cast by aspecting planet (0..6) at angular separation `angle` (0..360°).
 */
function parashariDrishti(angle: number, aspectingId: number): number {
  const a = normalize360(angle);
  let v = 0;
  if (a >= 30 && a < 60) {
    v = 0.5 * (a - 30);
  } else if (a >= 60 && a < 90) {
    v = (a - 60) + 15;
    if (aspectingId === 6) v += 45; // Saturn special 3rd house aspect (60°-90°)
  } else if (a >= 90 && a < 120) {
    v = 0.5 * (120 - a) + 30;
    if (aspectingId === 2) v += 15; // Mars special 4th house aspect (90°-120°)
  } else if (a >= 120 && a < 150) {
    v = 150 - a;
    if (aspectingId === 4) v += 30; // Jupiter special 5th house aspect (120°-150°)
  } else if (a >= 150 && a < 180) {
    v = 2 * (a - 150);
  } else if (a >= 180 && a < 300) {
    v = 0.5 * (300 - a);
    if (aspectingId === 2 && a >= 210 && a < 240) v += 15;      // Mars special 8th aspect
    else if (aspectingId === 4 && a >= 240 && a < 270) v += 30; // Jupiter special 9th aspect
    else if (aspectingId === 6 && a >= 270 && a < 300) v += 45; // Saturn special 10th aspect
  }
  return Math.min(60, Math.max(0, v));
}

function getHelioEclipticLon(date: Date, grahaId: number): number | null {
  try {
    const body = ASTRO_BODIES[grahaId];
    if (!body || grahaId === 0 || grahaId === 1) return null;
    const t = Astronomy.MakeTime(date);
    const vec = Astronomy.HelioVector(body, t);
    const ecl = Astronomy.Ecliptic(vec);
    return normalize360(ecl.elon);
  } catch {
    return null;
  }
}

function getPlanetDeclination(date: Date, city: CityInfo, grahaId: number): number {
  try {
    const body = ASTRO_BODIES[grahaId];
    if (!body) return 0;
    const t = Astronomy.MakeTime(date);
    const obs = new Astronomy.Observer(city.lat, city.lon, city.alt || 0);
    const eq = Astronomy.Equator(body, t, obs, true, true);
    return eq.dec;
  } catch {
    return 0;
  }
}

/**
 * Full BPHS Ch. 27 Six-Fold Planetary Strength (Shadbala).
 */
export function calculateShadbala(
  kundali: KundaliChartData,
  birthDate?: Date,
  city?: CityInfo,
  _ayanamsha?: AyanamshaMode
): ShadbalaEntry[] {
  const classical = kundali.grahas.filter((g) => g.id >= 0 && g.id <= 6);
  const byId = new Map<number, GrahaPosition>();
  const d1Rashis: Record<number, number> = {};
  for (const g of classical) {
    byId.set(g.id, g);
    d1Rashis[g.id] = Math.floor(g.longitude / 30);
  }

  const sunLon = byId.get(0)?.longitude ?? 0;
  const moonLon = byId.get(1)?.longitude ?? 0;
  const lagnaLon = kundali.lagnaLongitude;
  const d1LagnaRashi = Math.floor(lagnaLon / 30);

  // Determine local birth clock, sunrise, sunset, day/night length, and weekday/hora
  const refDate = birthDate || new Date();
  const refCity: CityInfo = city || { name: 'Ujjain', stateCountry: 'India', lat: 23.1765, lon: 75.7885, tz: 5.5, alt: 0 };
  const timing = calculateSunMoonTiming(refDate, refCity);

  const cityMs = refDate.getTime() + refCity.tz * 3600000;
  const cityDate = new Date(cityMs);
  const localHour = cityDate.getUTCHours() + cityDate.getUTCMinutes() / 60 + cityDate.getUTCSeconds() / 3600;

  const sunriseMs = timing.sunrise.getTime();
  const sunsetMs = timing.sunset.getTime();
  const refMs = refDate.getTime();
  const isDay = refMs >= sunriseMs && refMs < sunsetMs;
  const dayLenHours = Math.max(1, (sunsetMs - sunriseMs) / 3600000);
  const nightLenHours = Math.max(1, 24 - dayLenHours);

  // Vedic weekday starts at sunrise
  let wd = cityDate.getUTCDay(); // 0=Sun..6=Sat
  let hoursSinceSunrise = (refMs - sunriseMs) / 3600000;
  if (hoursSinceSunrise < 0) {
    wd = (wd + 6) % 7;
    hoursSinceSunrise += 24;
  }

  // Natural benefics (Moon is benefic if waxing, i.e., within 180° ahead of Sun)
  const moonSunDiff = normalize360(moonLon - sunLon);
  const moonWaxing = moonSunDiff > 0 && moonSunDiff < 180;
  const isNaturalBenefic = (id: number) =>
    id === 4 || id === 5 || id === 3 || (id === 1 && moonWaxing);

  // Precompute Ahargana-based Varsha (Abda), Masa, Vara, Hora lords
  const epochDays = Math.floor((cityMs / 86400000) + 719163);
  const abdaLord = WEEKDAY_LORD_ID[(Math.floor(epochDays / 360) * 3 + 1) % 7];
  const masaLord = WEEKDAY_LORD_ID[(Math.floor(epochDays / 30) * 2 + 1) % 7];
  const varaLord = WEEKDAY_LORD_ID[wd];
  const dayLordChaldeanIdx = CHALDEAN_ORDER.indexOf(varaLord);
  const horaNum = Math.floor(hoursSinceSunrise) % 24;
  const horaLord = CHALDEAN_ORDER[(dayLordChaldeanIdx + horaNum) % 7];

  // Tribhaga Bala (BPHS Ch. 27.12): Jupiter always gets 60; one planet per 1/3 of day or night gets 60
  const tribhagaMap: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 60, 5: 0, 6: 0 };
  if (isDay) {
    const frac = (refMs - sunriseMs) / Math.max(1, sunsetMs - sunriseMs);
    if (frac < 1 / 3) tribhagaMap[3] = 60;      // 1st third of day: Mercury
    else if (frac < 2 / 3) tribhagaMap[0] = 60; // 2nd third of day: Sun
    else tribhagaMap[6] = 60;                   // 3rd third of day: Saturn
  } else {
    const nightElapsed = hoursSinceSunrise - dayLenHours;
    const frac = Math.max(0, nightElapsed) / nightLenHours;
    if (frac < 1 / 3) tribhagaMap[1] = 60;      // 1st third of night: Moon
    else if (frac < 2 / 3) tribhagaMap[5] = 60; // 2nd third of night: Venus
    else tribhagaMap[2] = 60;                   // 3rd third of night: Mars
  }

  // Exact Parashari Drik Bala across all 7 classical planets
  const drikTotals: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const aspected of classical) {
    let ben = 0;
    let mal = 0;
    for (const aspecting of classical) {
      if (aspecting.id === aspected.id) continue;
      const angle = normalize360(aspected.longitude - aspecting.longitude);
      const val = parashariDrishti(angle, aspecting.id);
      if (isNaturalBenefic(aspecting.id)) ben += val;
      else mal += val;
    }
    drikTotals[aspected.id] = +((ben - mal) / 4).toFixed(2);
  }

  // Max apparent daily speeds for Cheshta Bala scaling (Mars..Saturn)
  const MAX_DAILY_SPEED: Record<number, number> = {
    2: 0.79, // Mars
    3: 2.20, // Mercury
    4: 0.24, // Jupiter
    5: 1.26, // Venus
    6: 0.13, // Saturn
  };

  const ayanamshaVal = (() => {
    try {
      const t = Astronomy.MakeTime(refDate);
      const sunTrop = Astronomy.SunPosition(t).elon;
      return normalize360(sunTrop - sunLon);
    } catch {
      return 24.0;
    }
  })();

  const entries: ShadbalaEntry[] = classical.map((g) => {
    const p = g.id;
    const plon = g.longitude;
    const pRashi = Math.floor(plon / 30);

    // 1. STHANA BALA = Uchcha + Saptavargaja + Ojayugma + Kendradi + Drekkana
    const debil = normalize360((EXALTATION_DEG[p] ?? 0) + 180);
    const uchcha = +(Math.min(60, angularDist(plon, debil) / 3)).toFixed(2);

    let saptavargaja = 0;
    for (const varga of SAPTAVARGA_CHARTS) {
      const vs = getVargaSign(plon, varga);
      const owner = RASHI_LORD_IDS[vs];
      if (varga === 'D1' && vs === MOOLATRIKONA_SIGN[p]) {
        saptavargaja += 45.0;
      } else if (owner === p) {
        saptavargaja += 30.0;
      } else {
        saptavargaja += saptavargajaRelationshipVirupas(p, owner, d1Rashis);
      }
    }
    saptavargaja = +saptavargaja.toFixed(2);

    // Ojayugma Bala (15 each for Rashi & Navamsha: Moon/Venus in even signs [1,3,5,7,9,11], others in odd signs [0,2,4,6,8,10])
    const navSign = getVargaSign(plon, 'D9');
    let ojayugma = 0;
    if (p === 1 || p === 5) {
      if (pRashi % 2 === 1) ojayugma += 15;
      if (navSign % 2 === 1) ojayugma += 15;
    } else {
      if (pRashi % 2 === 0) ojayugma += 15;
      if (navSign % 2 === 0) ojayugma += 15;
    }

    // Kendradi Bala (Kendra 1/4/7/10 = 60, Panaphara 2/5/8/11 = 30, Apoklima 3/6/9/12 = 15)
    const d1House = ((pRashi - d1LagnaRashi + 12) % 12) + 1;
    const kendradi = [1, 4, 7, 10].includes(d1House) ? 60 : [2, 5, 8, 11].includes(d1House) ? 30 : 15;

    // Drekkana Bala (15 if in matching decanate)
    const decIdx = Math.min(2, Math.floor((plon % 30) / 10));
    const drekkana = DREKKANA_GROUPS[decIdx].includes(p) ? 15 : 0;

    const sthana = +(uchcha + saptavargaja + ojayugma + kendradi + drekkana).toFixed(1);

    // 2. DIG BALA (exact arc distance from powerless cusp divided by 3)
    const powerlessCusp = normalize360(lagnaLon + (DIG_POWERLESS_OFFSET[p] ?? 0) * 30);
    const dig = +(angularDist(plon, powerlessCusp) / 3).toFixed(1);

    // 3. KALA BALA = Nathonnata + Paksha + Tribhaga + Abda + Masa + Vara + Hora + Ayana
    // Nathonnata: 60 at Noon for Sun/Jup/Ven, 60 at Midnight for Moon/Mars/Sat, Mercury always 60
    const distFromNoon = Math.abs(localHour - 12); // 0 at noon, 12 at midnight
    const nathonnata = +(
      p === 3 ? 60 :
      (p === 0 || p === 4 || p === 5) ? (60 - distFromNoon * 5) :
      (distFromNoon * 5)
    ).toFixed(2);

    // Paksha Bala: Benefics = dist(Sun,Moon)/3 (Moon doubled); Malefics = 60 - dist/3
    const pb = angularDist(sunLon, moonLon) / 3;
    const paksha = +(
      p === 1 ? pb * 2 :
      isNaturalBenefic(p) ? pb : (60 - pb)
    ).toFixed(2);

    const tribhaga = tribhagaMap[p] ?? 0;
    const abda = p === abdaLord ? 15 : 0;
    const masa = p === masaLord ? 30 : 0;
    const vara = p === varaLord ? 45 : 0;
    const hora = p === horaLord ? 60 : 0;

    // Ayana Bala from exact planetary declination (Sun doubled per BPHS)
    const dec = getPlanetDeclination(refDate, refCity, p);
    let ayanaRaw = 0;
    if (p === 0 || p === 2 || p === 4 || p === 5) {
      ayanaRaw = ((24 + dec) / 48) * 60;
    } else if (p === 1 || p === 6) {
      ayanaRaw = ((24 - dec) / 48) * 60;
    } else {
      ayanaRaw = ((24 + Math.abs(dec)) / 48) * 60;
    }
    ayanaRaw = Math.min(60, Math.max(0, ayanaRaw));
    const ayana = +(p === 0 ? ayanaRaw * 2 : ayanaRaw).toFixed(2);

    const kala = +(nathonnata + paksha + tribhaga + abda + masa + vara + hora + ayana).toFixed(1);

    // 4. CHESHTA BALA (B.V. Raman / BPHS Cheshta Kendra)
    // Sun & Moon have Cheshta = 0 (already accounted for in doubled Ayana / Paksha)
    let cheshta = 0.0;
    if (p >= 2 && p <= 6) {
      const helioTrop = getHelioEclipticLon(refDate, p);
      if (helioTrop !== null) {
        const helioSid = normalize360(helioTrop - ayanamshaVal);
        if (p === 3 || p === 5) {
          // Inferior planets (Mercury, Venus): angular distance of heliocentric pos from Sun
          cheshta = +(angularDist(helioSid, sunLon) / 3).toFixed(1);
        } else {
          // Superior planets (Mars, Jupiter, Saturn): midpoint of mean(helio) & true geocentric vs Sun
          let diff = plon - helioSid;
          if (diff > 180) diff -= 360;
          if (diff < -180) diff += 360;
          const midLon = normalize360(helioSid + diff / 2);
          cheshta = +(angularDist(midLon, sunLon) / 3).toFixed(1);
        }
      } else {
        const ratio = Math.min(1, Math.abs(g.speed) / (MAX_DAILY_SPEED[p] || 1));
        cheshta = g.isRetrograde ? 60.0 : +(15 + (1 - ratio) * 30).toFixed(1);
      }
    }

    // 5. NAISARGIKA BALA
    const naisargika = NAISARGIKA_BALA[p] ?? 0;

    // 6. DRIK BALA
    const drik = +(drikTotals[p] ?? 0).toFixed(1);

    const totalVirupas = +(sthana + dig + kala + cheshta + naisargika + drik).toFixed(1);
    const rupas = +(totalVirupas / 60).toFixed(2);
    const requiredRupas = REQUIRED_RUPAS[p] ?? 5.0;
    const ratio = +(rupas / requiredRupas).toFixed(2);

    // Ishta Phala & Kashta Phala (0..60): geometric mean of Uchcha & Cheshta (Ayana/2 for Sun, Paksha/2 for Moon)
    const cheshtaForPhala = p === 0 ? ayanaRaw : p === 1 ? pb : cheshta;
    const ishta = Math.round(Math.sqrt(Math.max(0, uchcha) * Math.max(0, cheshtaForPhala)));
    const kashta = Math.round(Math.sqrt(Math.max(0, 60 - uchcha) * Math.max(0, 60 - cheshtaForPhala)));

    return {
      grahaId: p,
      name: g.name,
      sthana,
      sthanaBreakdown: { uchcha, saptavargaja, ojayugma, kendradi, drekkana },
      dig,
      kala,
      kalaBreakdown: { nathonnata, paksha, tribhaga, abda, masa, vara, hora, ayana },
      cheshta,
      naisargika,
      drik,
      totalVirupas,
      rupas,
      requiredRupas,
      ratio,
      ishta,
      kashta,
      isStrong: rupas >= requiredRupas,
    };
  });

  // Rank by Ratio descending (highest relative strength first)
  entries.sort((a, b) => b.ratio - a.ratio);
  return entries;
}

/**
 * Classical Bhavabala (12-House Strength, BPHS Ch. 27):
 * Bhavadhipati Bala (Lord Shadbala) + Bhava Digbala + Bhava Drishti Bala (Parashari angular).
 */
export function calculateBhavabala(
  kundali: KundaliChartData,
  shadbalaInput?: ShadbalaEntry[]
): BhavabalaEntry[] {
  const shadbala = shadbalaInput || calculateShadbala(kundali);
  const shadMap = new Map<number, ShadbalaEntry>();
  for (const s of shadbala) shadMap.set(s.grahaId, s);

  const classical = kundali.grahas.filter((g) => g.id >= 0 && g.id <= 6);
  const sunLon = classical.find((g) => g.id === 0)?.longitude ?? 0;
  const moonLon = classical.find((g) => g.id === 1)?.longitude ?? 0;
  const moonWaxing = normalize360(moonLon - sunLon) < 180;
  const isNaturalBenefic = (id: number) => id === 4 || id === 5 || id === 3 || (id === 1 && moonWaxing);

  const lagnaLon = kundali.lagnaLongitude;

  const entries: BhavabalaEntry[] = [];
  for (let b = 1; b <= 12; b++) {
    const bhavaMadhya = normalize360(lagnaLon + (b - 1) * 30);
    const rashiIdx = Math.floor(bhavaMadhya / 30);
    const degInSign = bhavaMadhya % 30;
    const lordId = RASHI_LORD_IDS[rashiIdx];
    const lordShad = shadMap.get(lordId);
    const bhavadhipati = +(lordShad ? lordShad.totalVirupas : 300).toFixed(1);

    // Bhava Digbala (BPHS Ch. 27): exact arc distance from powerless house
    let strongBhava = 1;
    if (rashiIdx === 2 || rashiIdx === 5 || rashiIdx === 6 || rashiIdx === 10 || (rashiIdx === 8 && degInSign < 15)) {
      strongBhava = 1; // Nara (Human) signs -> strongest in 1st
    } else if (rashiIdx === 3 || rashiIdx === 11 || (rashiIdx === 9 && degInSign >= 15)) {
      strongBhava = 4; // Jalachara (Watery) -> strongest in 4th
    } else if (rashiIdx === 0 || rashiIdx === 1 || rashiIdx === 4 || (rashiIdx === 8 && degInSign >= 15) || (rashiIdx === 9 && degInSign < 15)) {
      strongBhava = 10; // Chatushpada (Quadruped) -> strongest in 10th
    } else {
      strongBhava = 7; // Keeta (Scorpio) -> strongest in 7th
    }

    const powerlessBhava = ((strongBhava + 5) % 12) + 1;
    const powerlessLon = normalize360(lagnaLon + (powerlessBhava - 1) * 30);
    const dig = +(angularDist(bhavaMadhya, powerlessLon) / 3).toFixed(1);

    // Bhava Drishti Bala (BPHS Ch. 27.27-29): Parashari angular aspects onto Bhava Madhya
    // Jupiter & Mercury add full positive aspect; Venus/waxing Moon add +1/4; malefics subtract 1/4
    let drishti = 0;
    for (const p of classical) {
      const angle = normalize360(bhavaMadhya - p.longitude);
      const val = parashariDrishti(angle, p.id);
      if (p.id === 4 || p.id === 3) {
        drishti += val;
      } else if (isNaturalBenefic(p.id)) {
        drishti += val / 4;
      } else {
        drishti -= val / 4;
      }
    }
    drishti = +drishti.toFixed(1);

    const totalVirupas = +(bhavadhipati + dig + drishti).toFixed(1);
    const rupas = +(totalVirupas / 60).toFixed(2);
    entries.push({
      bhava: b,
      rashiIdx,
      rashiName: RASHIS[rashiIdx].en,
      lordName: RASHIS[rashiIdx].lord,
      bhavadhipati,
      dig,
      drishti,
      totalVirupas,
      rupas,
      rank: 1,
    });
  }

  const sorted = [...entries].sort((a, b) => b.totalVirupas - a.totalVirupas);
  sorted.forEach((item, idx) => {
    item.rank = idx + 1;
  });
  return entries;
}

export interface CharaKarakaEntry {
  rank: number;
  code: string;
  karaka: string;
  sanskrit: string;
  title: string;
  grahaId: number;
  grahaName: string;
  degreeInRashi: number;
  rashiName: string;
}

const KARAKA_7 = [
  { code: 'AK', karaka: 'Atmakaraka', sanskrit: 'आत्मकारक', title: 'Atmakaraka (Self / Soul)' },
  { code: 'AmK', karaka: 'Amatyakaraka', sanskrit: 'अमात्यकारक', title: 'Amatyakaraka (Career / Advisor)' },
  { code: 'BK', karaka: 'Bhratrukaraka', sanskrit: 'भ्रातृकारक', title: 'Bhratrukaraka (Siblings / Courage)' },
  { code: 'MK', karaka: 'Matrukaraka', sanskrit: 'मातृकारक', title: 'Matrukaraka (Mother / Comfort)' },
  { code: 'PK', karaka: 'Putrakaraka', sanskrit: 'पुत्रकारक', title: 'Putrakaraka (Progeny / Intellect)' },
  { code: 'GK', karaka: 'Gnatikaraka', sanskrit: 'ज्ञातिकारक', title: 'Gnatikaraka (Obstacles / Competition)' },
  { code: 'DK', karaka: 'Darakaraka', sanskrit: 'दारकारक', title: 'Darakaraka (Spouse / Partnerships)' },
];

const KARAKA_8 = [
  { code: 'AK', karaka: 'Atmakaraka', sanskrit: 'आत्मकारक', title: 'Atmakaraka (Self / Soul)' },
  { code: 'AmK', karaka: 'Amatyakaraka', sanskrit: 'अमात्यकारक', title: 'Amatyakaraka (Career / Advisor)' },
  { code: 'BK', karaka: 'Bhratrukaraka', sanskrit: 'भ्रातृकारक', title: 'Bhratrukaraka (Siblings / Courage)' },
  { code: 'MK', karaka: 'Matrukaraka', sanskrit: 'मातृकारक', title: 'Matrukaraka (Mother / Comfort)' },
  { code: 'PiK', karaka: 'Pitrukaraka', sanskrit: 'पितृकारक', title: 'Pitrukaraka (Father / Lineage)' },
  { code: 'PK', karaka: 'Putrakaraka', sanskrit: 'पुत्रकारक', title: 'Putrakaraka (Progeny / Intellect)' },
  { code: 'GK', karaka: 'Gnatikaraka', sanskrit: 'ज्ञातिकारक', title: 'Gnatikaraka (Obstacles / Competition)' },
  { code: 'DK', karaka: 'Darakaraka', sanskrit: 'दारकारक', title: 'Darakaraka (Spouse / Partnerships)' },
];

export function calculateCharaKarakas(
  kundali: KundaliChartData,
  scheme: 'seven' | 'eight' | 7 | 8 = 'seven'
): CharaKarakaEntry[] {
  const isEight = scheme === 'eight' || scheme === 8;
  const candidates = kundali.grahas
    .filter((g) => (isEight ? g.id >= 0 && g.id <= 7 : g.id >= 0 && g.id <= 6))
    .map((g) => ({
      graha: g,
      effectiveDeg: g.id === 7 ? 30 - g.degreeInRashi : g.degreeInRashi,
    }))
    .sort((a, b) => b.effectiveDeg - a.effectiveDeg);

  const labels = isEight ? KARAKA_8 : KARAKA_7;
  return candidates.slice(0, labels.length).map((c, idx) => ({
    rank: idx + 1,
    code: labels[idx].code,
    karaka: labels[idx].karaka,
    sanskrit: labels[idx].sanskrit,
    title: labels[idx].title,
    grahaId: c.graha.id,
    grahaName: c.graha.name,
    degreeInRashi: +c.effectiveDeg.toFixed(2),
    rashiName: RASHIS[c.graha.rashiIdx].en,
  }));
}

export interface GrahaYuddhaEntry {
  grahaA: string;
  grahaB: string;
  rashiName: string;
  separationDeg: number;
  winner: string;
  loser: string;
  rule: string;
}

const YUDDHA_IDS = new Set([2, 3, 4, 5, 6]); // Mars, Mercury, Jupiter, Venus, Saturn

export function calculateGrahaYuddha(kundali: KundaliChartData): GrahaYuddhaEntry[] {
  const participants: GrahaPosition[] = kundali.grahas.filter((g) => YUDDHA_IDS.has(g.id));
  const wars: GrahaYuddhaEntry[] = [];

  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      const a = participants[i];
      const b = participants[j];
      let sep = Math.abs(a.longitude - b.longitude);
      if (sep > 180) sep = 360 - sep;
      if (sep <= 1.0) {
        let winner = a.longitude < b.longitude ? a : b;
        let loser = winner === a ? b : a;
        if (winner.isRetrograde && !loser.isRetrograde) {
          const tmp = winner;
          winner = loser;
          loser = tmp;
        }
        wars.push({
          grahaA: a.name,
          grahaB: b.name,
          rashiName: RASHIS[a.rashiIdx].en,
          separationDeg: +sep.toFixed(3),
          winner: winner.name,
          loser: loser.name,
          rule: 'Brihat Jataka: Graha Yuddha occurs within 1° orb among Mars–Saturn; direct motion / lower longitude prevails.',
        });
      }
    }
  }
  return wars;
}
