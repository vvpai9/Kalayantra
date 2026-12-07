import assert from 'node:assert/strict';
import {
  buildAgnivasaTable,
  buildTarabalaChakra,
  calculateAgnikaryaMuhurtas,
  calculateGurubala,
  calculateAgnivasa,
  calculateChandrabala,
  calculateTarabala,
} from './agnikarya';
import { calculateCharaKarakas, calculateGrahaYuddha, calculateShadbala } from './shadbala';
import { calculateKundali } from './kundali';
import { DEFAULT_CITY } from './kosha';

// 1. Tarabala Chakra
const tSadhaka = calculateTarabala(0, 5);
assert.equal(tSadhaka.taraNum, 6);
assert.equal(tSadhaka.taraCode, 'sadhaka');
assert.equal(tSadhaka.auspicious, true);

const tVadha = calculateTarabala(0, 6);
assert.equal(tVadha.taraNum, 7);
assert.equal(tVadha.auspicious, false);

const chakra = buildTarabalaChakra(0);
assert.equal(chakra.length, 9);
assert.equal(new Set(chakra.flatMap((r) => r.nakshatras.map((n) => n.idx))).size, 27);

// 2. Chandrabala
assert.equal(calculateChandrabala(0, 5).status, 'auspicious');
assert.equal(calculateChandrabala(0, 7).status, 'chandrashtama');
assert.equal(calculateChandrabala(0, 4).status, 'neutral');

// 3. Agnivasa formula & 30x7 table
assert.equal(calculateAgnivasa(0, 0).locationCode, 'prithivi'); // (1+1+1)%4=3
assert.equal(calculateAgnivasa(1, 0).locationCode, 'prithivi'); // (2+1+1)%4=0
assert.equal(calculateAgnivasa(2, 0).locationCode, 'akasha');   // (3+1+1)%4=1
assert.equal(calculateAgnivasa(3, 0).locationCode, 'patala');   // (4+1+1)%4=2
const tbl = buildAgnivasaTable();
assert.equal(tbl.length, 30);
assert.ok(tbl.every((r) => r.cells.length === 7));

// 4. Agnikarya Muhurta selector (general + specific events + Gurubala)
const scan = calculateAgnikaryaMuhurtas(new Date(2026, 11, 3, 12, 0, 0), DEFAULT_CITY, 'lahiri', 0, 0, 15);
assert.equal(scan.days.length, 15);
assert.ok(scan.suitableDays.every((d) => d.agnivasa.auspicious && d.tarabala.auspicious && d.chandrabala.auspicious));

const guruEval = calculateGurubala(new Date(2026, 11, 3, 12, 0, 0), 'raman', 0);
assert.ok(guruEval.house >= 1 && guruEval.house <= 12);
assert.ok(['auspicious', 'remedy', 'inauspicious'].includes(guruEval.status));

for (const ev of ['vivaha', 'upanayana', 'griha_pravesha'] as const) {
  const evScan = calculateAgnikaryaMuhurtas(new Date(2027, 1, 1, 12, 0, 0), DEFAULT_CITY, 'raman', 0, 0, 10, ev);
  assert.equal(evScan.days.length, 10);
  assert.ok(evScan.days.every((d) => d.eventType === ev && d.gurubala !== undefined));
}

// 5. Shadbala, Chara Karakas, Graha Yuddha
const kd = calculateKundali(new Date(1990, 5, 15, 10, 30, 0), DEFAULT_CITY, 'D1', 'lahiri');
const sb = calculateShadbala(kd);
assert.equal(sb.length, 7);
const ck7 = calculateCharaKarakas(kd, 'seven');
assert.equal(ck7.length, 7);
const ck8 = calculateCharaKarakas(kd, 'eight');
assert.equal(ck8.length, 8);
assert.ok(Array.isArray(calculateGrahaYuddha(kd)));

console.log('All agnikarya + shadbala + karaka + yuddha tests passed!');
