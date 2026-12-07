# Kundali, Shadbala, Ashtakavarga & Compatibility

## 1. Natal & Divisional Charts (`kundali.ts`, `KundaliView.tsx`)
- Computes sidereal positions for all **9 Navagrahas** (Surya through Ketu) plus **Uranus, Neptune, Pluto**, and **Maandi/Gulika**.
- Supports **14 Divisional Charts (Vargas)**: `D1` (Rashi), `D2` (Hora), `D3` (Drekkana), `D4` (Chaturthamsa), `D7` (Saptamsa), `D9` (Navamsha), `D10` (Dashamsha), `D12` (Dwadashamsha), `D16`, `D20`, `D24`, `D27`, `D30`, `D60`.
- Supports **North Indian** (diamond) and **South Indian** (grid) chart styles, plus reference Lagna switching (`Lagna`, `Chandra`, `Shukra`, `Surya`).
- **Kundali PDF Export** (`pdfExport.ts`): Exports birth metadata, Lagna/Rashi/Nakshatra summary, vector North/South Indian chart, and full planetary positions table.

## 2. Shadbala & Bhavabala (`shadbala.ts`)
- Computes the 6-fold planetary strength (*Sthana, Dig, Kala, Cheshta, Naisargika, Drik Bala*) in Virupas and Rupas (`1 Rupa = 60 Virupas`) against classical minimum thresholds, plus **Bhavabala** for all 12 houses.

## 3. Ashtakavarga (`ashtakavarga.ts`)
- Implements classical **Brihat Parashara Hora Shastra (BPHS Ch. 66–72)** benefic bindu tables across all 7 physical Grahas (`Surya` 48, `Chandra` 49, `Mangala` 39, `Budha` 54, `Guru` 56, `Shukra` 52, `Shani` 39) relative to the 7 planets + Lagna.
- **Bhinnashtakavarga (BAV)**: 7×12 matrix of bindus per planet per Rashi.
- **Sarvashtakavarga (SAV)**: 12-Rashi house totals summing to **337 bindus**, categorized as **Strong** ($\ge 30$), **Average** ($25\text{–}29$), or **Weak** ($< 25$).

## 4. Vimshottari Dasha, Ashtakoota & Gochara
- **Vimshottari Dasha** (`dasha.ts`): Full 120-year Mahadasha → Antardasha → Pratyantardasha tree from Moon's exact Nakshatra degree at birth.
- **Ashtakoota** (`ashtakoota.ts`): 36-point Gun Milan (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi) with classical Dosha & cancellation rules.
- **Gochara** (`gochara.ts`): Real-time planetary transits from Janma Rashi with Vedha checks.

