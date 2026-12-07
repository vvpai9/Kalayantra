# Backend API, CLI, Configuration & Localization

## 1. KalaSetu HTTP API (`contents/scripts/KalaSetu.py`)
Runs on `http://127.0.0.1:8642` (or `localhost:8642`) and serves both the REST API and the built React UI (`web/dist`).

Key endpoints:
- `GET /panchanga?date=DD-MM-YYYY&lat=...&lon=...&tz=...&ayanamsa=raman&lang=en`
- `GET /festivals?year=2027&lat=...&lon=...&tz=...&ayanamsa=raman&lang=kannada&list_id=all`
- `GET /festival_lists?lang=kannada` & `GET /festival_list_prefs?lang=kannada`
- `GET /agnikarya?date=DD-MM-YYYY&days=15&janma_rashi=0&janma_nakshatra=0`
- `GET /tarabala?janma_nakshatra=0&transit_nakshatra=5`
- `GET /agnivasa?tithi_idx=0&vaara_idx=0`
- `GET /kundali?...`, `GET /ashtakoota?...`, `GET /openapi.json`

## 2. User Configuration Directory (`~/.config/kalayantra/`)
- `last_coordinates.json`: Active city, coordinates, ayanamsa, language, and calendar preferences.
- `custom_cities.json`: User-added locations.
- `festival_lists/`:
  - `_meta.json`: Display names (including `kannada` and `devanagari` translations), colors, and hidden lists.
  - `<list_id>.json`: Custom observance lists (e.g., `custom.json`, `family.json`, `custom.json`). Each item supports `name`, `name_kannada`, `notes`, `notes_kannada`, `match_type`, `undated`, and `system`.
- `cache/`: Disk cache (`fest_*.json`) automatically invalidated when any file in `festival_lists/` changes.

## 3. CLI (`contents/scripts/kalayantra-cli.py`)
Supports subcommands for `panchanga`, `kundali`, `agnikarya`, `festivals`, and `private` list management.

## 4. Localization (`en`, `iast`, `devanagari`, `kannada`)
- **English (`en`)**: Plain ASCII/English transliteration without IAST diacritics.
- **IAST (`iast`)**: Academic Sanskrit transliteration with diacritics.
- **Devanagari (`devanagari`)**: Sanskrit/Hindi script.
- **Kannada (`kannada`)**: Native Kannada script across Panchanga, Kaladarshana, Festival Directory, and PDF exports (including city and ayanamsa localization).

