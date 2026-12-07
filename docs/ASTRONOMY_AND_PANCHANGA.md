# Astronomy & Panchanga Engine

## 1. Ephemeris & Ayanamsa
- **Backend (`KalaChakra.py`)**: Uses Swiss Ephemeris (`pyswisseph` with Moshier/ephemeris tables) for topocentric/geocentric planetary longitudes, sunrise/sunset (`calc_ut` with atmospheric refraction), moonrise/moonset, and ascendant (Lagna).
- **Web (`web/src/engine/astronomy.ts`)**: Uses `astronomy-engine` (`SunPosition`, `GeoVector`, `Ecliptic`) with sidereal conversion:
  $$\text{Sidereal Longitude} = (\text{Tropical Longitude} - \text{Ayanamsa}) \bmod 360^\circ$$
- **Supported Ayanamsa Modes**:
  - `raman`: B.V. Raman
  - `lahiri`: Lahiri / Chitrapaksha
  - `krishnamurti` / `kp_old`: Krishnamurti Paddhati (KP)
  - `yukteshwar`: Sri Yukteshwar
  - `fagan_bradley`: Fagan-Bradley
  - `sayana` / `tropical`: Tropical (0° offset)

## 2. The Five Limbs (Pancha-Anga)
Computed at **local sunrise** (*Udaya-vyapini* traditional mode) or midday:
1. **Tithi** ($0\text{–}29$): $\lfloor ((\lambda_{\text{Moon}} - \lambda_{\text{Sun}}) \bmod 360^\circ) / 12^\circ \rfloor$.
   - **Vriddhi Tithi**: When the same Tithi prevails at two consecutive sunrises.
   - **Kshaya Tithi**: When a Tithi begins after today's sunrise and ends before tomorrow's sunrise (skipped at sunrise).
2. **Nakshatra** ($0\text{–}26$): $\lfloor \lambda_{\text{Moon}} / 13^\circ 20' \rfloor$, with 4 Padas of $3^\circ 20'$ each.
3. **Yoga** ($0\text{–}26$): $\lfloor ((\lambda_{\text{Sun}} + \lambda_{\text{Moon}}) \bmod 360^\circ) / 13^\circ 20' \rfloor$.
4. **Karana** ($0\text{–}10$): Half-Tithi ($6^\circ$ lunar-solar elongation steps).
5. **Vaara** ($0\text{–}6$): Standardized across both frontend and backend as **Sunday = 0** (`Bhanu`) through **Saturday = 6** (`Sthira`).

## 3. Calendar Systems, Samvatsara & Kaladarshana
- **Lunar Month Systems**:
  - **Amavasyanta** (South Indian): Month runs Shukla Pratipada to Krishna Amavasya, named for the Rashi the Sun occupies at the preceding Amavasya.
  - **Purnimanta** (North Indian): Krishna Paksha is advanced by 1 month relative to Amavasyanta.
  - **Saura** (Solar): Partitioned by solar ingress (Sankranti) into each $30^\circ$ sidereal Rashi.
- **Samvatsara & Era Years** (`panchanga.ts`):
  - **Shalivahana Shaka**: Transitions on **Chaitra Shukla Pratipada (Ugadi)** (`gregYear - 78` after Ugadi; `gregYear - 79` before Ugadi, including Jan–Mar Pushya/Magha/Phalguna).
  - **Vikram Samvat**: Chaitradi (`gregYear + 57` / `+56`) and Kartikadi (`Vikram Kartak`).
  - **Uttarayana vs. Dakshinayana**: `Uttarayana` when sidereal Sun is in Makara–Mithuna ($270^\circ\text{–}90^\circ$); `Dakshinayana` in Karkataka–Dhanu ($90^\circ\text{–}270^\circ$).
- **Kaladarshana** (`KaladarshanaView.tsx`): Renders full Hindu month grids partitioned strictly by Hindu month boundaries, with live Day Inspector showing Tithi transitions, full-Nakshatra end times, Yoga, Karana, and Rahu/Yamaganda/Gulika timings.

