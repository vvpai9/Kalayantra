# Muhurta Selector & Festival Directory

## 1. Muhurta Selector (`web/src/engine/agnikarya.ts`, `AgnikaryaView.tsx`)
Provides a unified electional astrology scanner with an **Event Type** selector:
- **General (Agnikarya / Homa)** (default):
  - Evaluates **Agnivāsa** `(Tithi_1_30 + Vaara_1_7 + 1) mod 4` (`0` or `3` = *Prithivi* auspicious; `1` = *Akasha*; `2` = *Patala*), **Tārābala** (9×3 Chakra from Janma Nakshatra), and **Chandrabala** (Moon transit house from Janma Rashi: `1,3,6,7,10,11` auspicious; `8` Chandrashtama).
  - Flags **Rikta Tithis** (4, 9, 14), **Ekadashi** (11), **Amavasya** (30), and **Bhadra (Vishti Karana)** as cautions.
- **Vivaha (Marriage)**:
  - Evaluates **both Vara (Groom) and Vadhu (Bride)** for Tārābala, Chandrabala, and **Gurubala** (Jupiter transit house from Janma Rashi: `2,5,7,9,11` auspicious; `1,3,6,10` Madhyama/Guru Shanti; `4,8,12` weak/blocking).
  - **Chaturmasya** (`Ashadha Shukla 11` to `Kartika Shukla 12` / Tulsi Vivaha) is hard-blocked.
  - **Post-Chaturmasya Dakshinayana** (after Tulsi Vivaha) is permitted with a caution noting Uttarayana preference.
  - Checks prescribed Masas, Vaaras (Tuesday blocked), Shubha Nakshatras, and Tithis (Ekadashi cautioned).
- **Upanayana (Sacred Thread)**:
  - Strictly requires **Uttarayana** (Makara to Karkataka Sankranti); entire **Dakshinayana** is blocked.
  - Requires Shukla Paksha auspicious Tithis (`2, 3, 5, 7, 10, 12, 13`; Ekadashi excluded), Uttarayana Masas (`Magha–Ashadha`), prescribed Vaaras & Nakshatras, Tārābala, Chandrabala, and Gurubala.
- **Griha Pravesha (Housewarming)**:
  - Checks prescribed Masas, Vaaras (Sun/Tue avoided), Tithis, Sthira/Shubha Nakshatras, Tārābala, Chandrabala, and Gurubala (advisory).
- **Exact Muhurta Lagna Windows**:
  - For suitable Vivaha, Upanayana, and Griha Pravesha days, `calculateMuhurtaLagnas` scans sunrise-to-sunset in 2-minute steps, excludes any Lagna in the 8th Rashi from the native's (or Vara/Vadhu's) Janma Rashi, and outputs exact **Lagna Rashi + start/end times** (e.g., Sthira Lagnas `Vrishabha, Simha, Vrishchika, Kumbha` as *Uttama* for Griha Pravesha).

## 2. Festival Directory & PDF Export (`KalaUtsavachakra.py`, `KalaSetu.py`, `FestivalDirectoryView.tsx`)
- **Single-Row Conflict Resolution**:
  - **Vriddhi Tithis**: When an observance matches on two consecutive sunrises, `KalaSetu.py` selects the single Gregorian date where the tithi presides for the **maximum duration**, appends `"Vriddhi tithi — prevails two days. *Consult Purohit for final date."`, and marks it with `*`.
  - **Kshaya Tithis**: Skipped-at-sunrise tithis are evaluated at midday and tagged `"Kshaya tithi — omitted at sunrise. *Consult Purohit for final date."` with `*`.
  - **Shraddha 18-Ghadi Rule**: Shraddhas require the tithi to preside for $\ge 18$ ghadis (7h 12m) after sunrise; otherwise shifted to the previous day with `*`.
  - **Nakshatra-based events**: Supports `match_type: "masa_nakshatra"` (e.g., *Nool Hunnime / Rig Upakarma* on Shravana Nakshatra in Shravana Shukla Paksha).
- **PDF Formatting**:
  - Conflicting events and undated events place `*` in the left gutter **outside** the Date column.
  - Every page includes a bold, highlighted **symbol legend** at the bottom whenever `*` is used in the report.
  - Supports **English**, **IAST**, **Devanagari**, and **Kannada** (including localized city and ayanamsa names).

