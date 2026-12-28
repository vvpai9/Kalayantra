# Kalayantra (कालयन्त्र)

**Offline-first, Swiss Ephemeris–powered Vedic Panchanga, Dharmashastra Festival Engine, Jyotisha Kundali & Agnikarya Muhurta Suite** for **Linux, Windows, macOS, Android, Android TV, and Wear OS Watch Face** (plus native **KDE Plasma 6** widget).

---

## Key Features

### 1. Core Panchanga & Live Vedic Timekeeping
- **Five Limbs (Panchanga)**: Tithi (with 3-limb **Kshaya** & **Vriddhi** detection and exact transition times), Nakshatra & live **Pada (1–4)**, Yoga, Karana, and Vaara (standardized Sunday = 0 .. Saturday = 6).
- **Auto-Advancing Live Elements & Proportional Progress Bars**: Each element fills strictly proportional to its elapsed life (`0–100%`) and automatically advances to the next limb once completed while displaying the exact transition (`From → To`).
- **Live Vedic Clock**: Real-time ticking **Ghadi : Vipal : Tatpara** and Prahara anchored to local sunrise and sunset.
- **Default Settings**: **B.V. Raman Ayanamsa**, **Shalivahana Shaka (Amavasyanta)**, and **Ujjain** (`23.1765°N, 75.7885°E`, IST `+05:30`).
- **Four Calendar Systems**: Shalivahana Shaka, Vikram Samvat (Chaitradi), Vikram Kartak (Kartikadi), and **Saura (Solar)** calendar.
- **Eight Ayanamshas**: B.V. Raman (default), Lahiri (Chitra Paksha), KP Old (Krishnamurti), KP New (VP291), True Chitra, True Revati, Fagan-Bradley, and Tropical (Sayana) — synced between backend Swiss Ephemeris and UI.
- **Full 4-Language Localisation**: Complete support for **English (`en`)**, **IAST (`iast`)**, **Sanskrit Devanagari (`sa`)**, and **Kannada (`kn`)** across Panchanga, Kaladarshana, Kundali, Ashtakoota, Muhurta Selector, Festivals, KalaVidya, Settings, Plasma widget, and PDF/Excel exports, with strict lookup and automated completeness validation.
- **Single Settings Source**: All settings (location, Ayanamsa, calendar system, language, and visible festival lists) are managed centrally in the Kalayantra app and automatically synced to the KDE Plasma widget.

### 2. Kaladarshana (Interactive Calendar) & Separate Festival Lists
- **42+ Festivals Included** with Shukla Paksha (warm gold) and Krishna Paksha (cool slate-blue) visual styling, and Kshaya/Vriddhi indicators on Tithi.
- **Modular Lists**:
  - **Festivals** (`common_festivals`) and **Events** (`common_events`) — separated into distinct lists, both enabled by default — alongside **Vratas** (`common_vratas`), **Sankrantis** (`common_sankrantis`), and **Yogas & Anadhyayana** (`common_yogas` — Amritasiddhi Yoga & Anadhyayana).
  - User lists stored locally in the OS config directory (never committed to Git): **My Custom Tithis** (`custom`), **Family Functions** (`family`), and user-created lists (with dynamic local sub-list metadata via `_meta.json`).
  - Automatic cross-list deduplication in Calendar View (common list takes precedence), while per-list views and PDF/Excel exports include every event in the selected list.
  - **18-Ghadi Shraddha Rule**, Adhika Masa guard, Vriddhi/Kshaya single-row conflict resolution, and custom observance rules (Monday-to-Tuesday shifts, Saura-Lunar, and Masa-Nakshatra matching).
- **Android-Optimized Month Grid, Monthly Summary & `.ics` Export**: Clean, uncluttered mobile calendar grid, chronological **Monthly Festivals & Vrats Summary**, and one-click **`.ics` Calendar Export** per observance.
- **Chronological Directory & Samvatsara Export**: Browse upcoming Festivals, Events, Vratas & Sankrantis starting **From Today** or **Samvatsara (Ugadi)** (selectable by Samvatsara name such as *Parabhava*, *Plavanga*, etc.) with multi-select list filtering and one-click **Samvatsara PDF** & **Excel / CSV** export (with conditional conflict `*` markers & legend).
- **Desktop & Phone Push Notifications**: Native desktop alerts (`notify-send` / D-Bus on Linux, `osascript` on macOS, PowerShell Toast on Windows) plus KDE Connect / `ntfy` phone push.

### 3. Muhurta Selector (General, Vivaha, Upanayana & Griha Pravesha)
- **General (Agnikarya / Homa)**: **Tarabala Chakra** (9×3 Paryaya matrix), **Chandrabala** (with Chandrashtama detection), **Agnivasa**, and Rikta/Ekadashi/Amavasya/Bhadra cautions.
- **Vivaha, Upanayana & Griha Pravesha**: Event-specific Masa/Vaara/Tithi/Nakshatra rules, **Gurubala** (Jupiter transit house evaluation), Chaturmasya & Uttarayana/Dakshinayana checks, **Vara & Vadhu** dual-chart compatibility for Vivaha, and **Exact Muhurta Lagna Windows** (Rashi & time).
- Rashi-filtered Janma Nakshatra selection (prevents invalid Rashi–Nakshatra pairs).

### 4. Complete Jyotisha Kundali Suite
- **Four Chart Styles**: **North Indian**, **South Indian**, **East Indian**, and **Rashi Chakra**, plus one-click **Kundali PDF Export**.
- **Four D1 Lagna Modes**: Lagna (Ascendant), Chandra Lagna, Shukra Lagna, and Surya Lagna, plus 14 Divisional Vargas (`D1–D60`).
- **Planets & Points**: 9 Navagrahas, outer planets, and 5 Upagrahas.
- **BPHS Ch. 27 Shadbala & Bhavabala**: Full 6-fold planetary strength (with horizontal bar chart, minimum threshold markers, Ratio, Ishta & Kashta Phala) and 12-house Bhavabala (with vertical column chart & rankings).
- **Ashtakavarga**: Complete **Bhinnashtakavarga (BAV)** 7×12 matrix and **Sarvashtakavarga (SAV)** house totals (337 bindus).
- **Embedded Vimshottari Dasha & Gochara**: Complete Mahadasha/Antardasha/Pratyantardasha tree, planetary transits, **Sade Sati period timeline**, and **Today's Tarabala & Chandrabala**.
- **Avakahada Chakra & Ashtakoota (Guna Milan)**: Full **Avakahada Chakra** (Varna, Vashya, Yoni, Gana, Nadi, Tatva, Paya, Name Akshara) in Kundali, **Saved Kundali Matching** in Ashtakoota (36-point Guna Milan), and **KalaVidya** (Vedic astronomy & Jyotisha knowledge base).

---

## Quick Start

### Linux (Debian/Ubuntu, Fedora/RHEL, Arch, and others)
```bash
git clone https://github.com/vvpai9/Kalayantra.git
cd Kalayantra
pip install -r requirements.txt
cd web && npm install --legacy-peer-deps && npm run build && cd ..
python3 standalone/kalayantra_launcher.py
```
For KDE Plasma 6 widget installation on Linux, run `./install.sh`.

### Windows
```powershell
git clone https://github.com/vvpai9/Kalayantra.git
cd Kalayantra
.\packaging\install.ps1
```
Or download `Kalayantra-Windows-x64.exe` from [GitHub Releases](https://github.com/vvpai9/Kalayantra/releases).

### macOS
```bash
git clone https://github.com/vvpai9/Kalayantra.git
cd Kalayantra
pip3 install -r requirements.txt
cd web && npm install --legacy-peer-deps && npm run build && cd ..
python3 standalone/kalayantra_launcher.py
```
Or download `Kalayantra-macOS.dmg` from [GitHub Releases](https://github.com/vvpai9/Kalayantra/releases).

### Android, Android TV & Wear OS Watch Face
- **Android (Phone)**: Dedicated phone APK (`Kalayantra-Android-installable.apk`) & Play Store bundle (`Kalayantra-PlayStore.aab`) with mobile-optimized Kaladarshana layout.
- **Android TV**: Dedicated Leanback TV APK (`Kalayantra-Android-TV-installable.apk`) patched via `packaging/android/patch_android_tv.py` with TV banner and D-pad remote focus rings.
- **Wear OS Watch Face**: Declarative Google Watch Face Format module (`wear-watchface/`) displaying **Samvatsara & Shaka year**, **Masa**, **Paksha** (with Shukla gold / Krishna slate-blue ring & text), **Tithi**, **Vaara**, Gregorian date, digital time, live Vedic **Ghadi : Vipal** clock, battery %, and a customizable Sunrise/Sunset complication slot.
- Download ready-to-install `.apk` and Google Play `.aab` bundles from [GitHub Releases](https://github.com/vvpai9/Kalayantra/releases), or see [docs/INSTALLATION.md](docs/INSTALLATION.md) for local build instructions.

---

## CLI Usage

```bash
# Daily Panchanga
python3 contents/scripts/kalayantra-cli.py day --date 04-12-2026 --lang en

# Yagna / Homa / Agnikarya Muhurta scan
python3 contents/scripts/kalayantra-cli.py agnikarya --janma-rashi 0 --janma-nakshatra 0 --days 15
```

---

## Documentation
- [Cross-Platform Installation & Packaging Guide](docs/INSTALLATION.md) — Linux (`.deb`, `.rpm`, `.AppImage`, Arch `PKGBUILD`), Windows (`.exe`), macOS (`.dmg`), and Android (`.apk` / `.aab`).
- Live OpenAPI specification: `http://127.0.0.1:8642/openapi.json` and `http://127.0.0.1:8642/docs` when `KalaSetu.py` is running.

---

## License
Apache-2.0 / GPL-3.0 (see repository license headers).
