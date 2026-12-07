# Kalayantra — Complete System Documentation

**Kalayantra** is a high-precision Vedic Chronometry, Panchanga, Muhurta, Festival Directory, and Jyotish (Horoscope) suite available as:
1. A **React + TypeScript Web Application** (`web/`) served locally or via Vite.
2. A **Python Backend & HTTP API Daemon** (`contents/scripts/KalaSetu.py`) powered by Swiss Ephemeris (`pyswisseph`).
3. A **KDE Plasma Plasmoid & Standalone QML Desktop App** (`contents/ui/`, `standalone/`).
4. A **Command-Line Interface** (`contents/scripts/kalayantra-cli.py`).

---

## Documentation Index

| Document | Covers |
| :--- | :--- |
| [INSTALLATION.md](./INSTALLATION.md) | System requirements, Python/Node setup, KDE Plasma & standalone installation |
| [ASTRONOMY_AND_PANCHANGA.md](./ASTRONOMY_AND_PANCHANGA.md) | Ephemeris math, Ayanamsa modes, Panchanga limbs, Vriddhi/Kshaya, Samvatsaras, Kaladarshana |
| [MUHURTA_AND_FESTIVALS.md](./MUHURTA_AND_FESTIVALS.md) | Muhurta Selector (General, Vivaha, Upanayana, Griha Pravesha, Gurubala, Lagna), Festival Directory, PDF Export |
| [KUNDALI_AND_ASHTAKAVARGA.md](./KUNDALI_AND_ASHTAKAVARGA.md) | Kundali (D1–D60), Shadbala, Ashtakavarga (BAV & SAV), Vimshottari Dasha, Ashtakoota, Gochara |
| [API_AND_CLI.md](./API_AND_CLI.md) | `KalaSetu.py` REST endpoints, `kalayantra-cli.py`, `~/.config/kalayantra` data layout, i18n |

---

## Repository Map ("Where Everything Lives")

```text
Kalayantra/
├── contents/
│   ├── scripts/
│   │   ├── KalaChakra.py        # Core Swiss Ephemeris astronomy, Panchanga, Kundali, Shadbala, Dasha, Agnivasa
│   │   ├── KalaKosha.py         # Classical lookup tables (Rashis, Nakshatras, Vaaras Sun=0..Sat=6, Festivals, Cities)
│   │   ├── KalaUtsavachakra.py  # Festival & Shraddha 18-ghadi / Kshaya / Nakshatra rule engine
│   │   ├── KalaVartika.py       # Pure mathematical helpers (Tarabala, Chandrabala, Agnivasa)
│   │   ├── KalaMedha.py         # House-by-house planetary interpretation & Yoga synthesis
│   │   ├── KalaBodha.py         # Astrological reasoning engine
│   │   ├── KalaVidya.py         # Vedic astronomy & Jyotish encyclopedia
│   │   ├── KalaSetu.py          # HTTP API server (port 8642), disk/memory cache, serves web/dist
│   │   └── kalayantra-cli.py    # CLI tool for Panchanga, Kundali, Muhurta, and private lists
│   └── ui/                      # KDE Plasma / QML views
├── web/
│   └── src/
│       ├── engine/
│       │   ├── astronomy.ts     # Sidereal astronomy (astronomy-engine), Ayanamsa, Lagna, Sunrise/Sunset
│       │   ├── panchanga.ts     # 5-limb Panchanga, Vriddhi/Kshaya detection, Samvatsara & Year calculations
│       │   ├── agnikarya.ts     # Muhurta Selector (General, Vivaha, Upanayana, Griha Pravesha, Gurubala, Lagna)
│       │   ├── kundali.ts       # D1–D60 divisional charts, dignities, Chara Karakas
│       │   ├── shadbala.ts      # 6-fold planetary strength & Bhavabala
│       │   ├── ashtakavarga.ts  # Parashara Bhinnashtakavarga (BAV) & Sarvashtakavarga (SAV = 337)
│       │   ├── dasha.ts         # Vimshottari Mahadasha / Antardasha / Pratyantardasha
│       │   ├── ashtakoota.ts    # 36-point Gun Milan & Dosha cancellation
│       │   ├── gochara.ts       # Planetary transit analysis
│       │   ├── pdfExport.ts     # Vector jsPDF generators for Panchanga & Kundali
│       │   └── i18n.ts          # 4-script localization (English, IAST, Devanagari, Kannada)
│       └── components/          # React UI views (PanchangaView, KaladarshanaView, KundaliView, AgnikaryaView, FestivalDirectoryView, etc.)
├── tests/                       # Python test suites (test_calibrated.py, test_agnikarya_and_kshaya.py, test_apisetu.py)
└── docs/                        # System documentation
```

