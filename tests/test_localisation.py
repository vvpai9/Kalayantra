#!/usr/bin/env python3
"""Automated localisation & script-hygiene test suite for Kalayantra."""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "contents", "scripts"))

import KalaI18n
import KalaKosha
import KalaChakra
import KalaMedha
import KalaVidya
import KalaUtsavachakra

passed = 0
failed = 0


def check(name: str, cond: bool, detail: str = "") -> None:
    global passed, failed
    if cond:
        passed += 1
        print(f"  ok   {name}")
    else:
        failed += 1
        print(f"  FAIL {name}" + (f" — {detail}" if detail else ""))


def has_devanagari(s: str) -> bool:
    return bool(re.search(r"[\u0900-\u097F]", s or ""))


def has_kannada(s: str) -> bool:
    return bool(re.search(r"[\u0C80-\u0CFF]", s or ""))


def test_i18n_core() -> None:
    print("\n1. KalaI18n core & translations.json")
    errs = KalaI18n.validate_translations()
    check("translations.json has 0 validation errors", len(errs) == 0, str(errs[:5]))
    check("SUPPORTED_LANGS == ('en', 'iast', 'sa', 'kn')",
          KalaI18n.SUPPORTED_LANGS == ("en", "iast", "sa", "kn"))
    check("normalize_lang('devanagari') == 'sa'", KalaI18n.normalize_lang("devanagari") == "sa")
    check("normalize_lang('kannada') == 'kn'", KalaI18n.normalize_lang("kannada") == "kn")
    check("normalize_lang('sanskrit') == 'sa'", KalaI18n.normalize_lang("sanskrit") == "sa")
    check("normalize_lang('iast') == 'iast'", KalaI18n.normalize_lang("iast") == "iast")

    strict_err = False
    try:
        KalaI18n.normalize_lang("fr", strict=True)
    except ValueError:
        strict_err = True
    check("normalize_lang('fr', strict=True) raises ValueError", strict_err)

    missing_diag = KalaI18n.tr("nonexistent.key", "kn")
    check("missing tr() returns explicit [MISSING_KEY:...] diagnostic (no silent English fallback)",
          missing_diag.startswith("[MISSING_KEY:kn:"), missing_diag)

    strict_pick_err = False
    try:
        KalaI18n.pick({"en": "Hello"}, "sa", context="test", strict=True)
    except KeyError:
        strict_pick_err = True
    check("strict pick() raises KeyError on missing language", strict_pick_err)


def test_kosha_tables() -> None:
    print("\n2. KalaKosha 4-language tables")
    expected = {"en", "iast", "sa", "kn"}
    for name in ("TITHIS", "NAKSHATRAS", "YOGAS", "KARANAS", "MASAS", "RASIS", "VAARAS", "GRAHAS"):
        tbl = getattr(KalaKosha, name)
        check(f"KalaKosha.{name} keys == {{en, iast, sa, kn}}", set(tbl.keys()) == expected, str(set(tbl.keys())))
    check("AGNIVASA_META['prithivi']['fruit'] keys == {en, iast, sa, kn}",
          set(KalaKosha.AGNIVASA_META["prithivi"]["fruit"].keys()) == expected)


def test_backend_engines() -> None:
    print("\n3. Backend engines across all 4 languages (en, iast, sa, kn)")
    for lang in ("en", "iast", "sa", "kn"):
        p = KalaChakra.calculate_panchanga(2026, 4, 14, 5.5, 13.0, 74.8, 0.0, lang=lang)
        t1 = p.get("tithi_1", "")
        n1 = p.get("nakshatra_1", "")
        check(f"Panchanga ({lang}) non-empty tithi & nakshatra", bool(t1 and n1), f"{t1}, {n1}")
        if lang == "sa":
            check("Panchanga (sa) uses Devanagari & no Kannada", has_devanagari(t1) and not has_kannada(t1), t1)
        elif lang == "kn":
            check("Panchanga (kn) uses Kannada & no Devanagari", has_kannada(t1) and not has_devanagari(t1), t1)
        else:
            check(f"Panchanga ({lang}) has no Devanagari/Kannada", not has_devanagari(t1) and not has_kannada(t1), t1)

        k = KalaChakra.calculate_kundali(2026, 4, 14, 9, 30, 5.5, 13.0, 74.8, 0.0, lang=lang)
        hr = KalaMedha.house_reading(k, lang)
        check(f"KalaMedha.house_reading ({lang}) returns 12 houses", len(hr) == 12 and bool(hr[0]["meaning"]))

        ag = KalaChakra.calculate_agnikarya_muhurta(2026, 4, 14, 5.5, 13.0, 74.8, 0.0, 0, 0, days=3, lang=lang)
        check(f"Agnikarya ({lang}) returns days", len(ag.get("days", [])) >= 1)

        cats = KalaVidya.categories(lang)
        check(f"KalaVidya.categories ({lang}) returns 13", len(cats) == 13 and bool(cats[0]["title"]))

        fests = KalaUtsavachakra.calculate_festivals(p, 5.5, lang=lang)
        check(f"Festivals ({lang}) returns list", isinstance(fests, list))


def test_static_qml_and_web_audit() -> None:
    print("\n4. Static QML & Web identifier audit")
    qml_dir = os.path.join(ROOT, "contents", "ui")
    qml_files = [os.path.join(qml_dir, f) for f in sorted(os.listdir(qml_dir)) if f.endswith(".qml")]
    qml_files.append(os.path.join(ROOT, "standalone", "KalaYantraApp.qml"))

    for path in qml_files:
        rel = os.path.relpath(path, ROOT)
        with open(path, "r", encoding="utf-8") as fh:
            src = fh.read()
        has_legacy = bool(re.search(r'"devanagari"|"kannada"', src))
        check(f"{rel}: no legacy 'devanagari'/'kannada' identifiers", not has_legacy)
        has_silent_fb = bool(re.search(r'uiTxt\[[^\]]+\]\s*\|\|\s*uiTxt\["en"\]|glyphs\[[^\]]+\]\s*\|\|\s*glyphs\["en"\]', src))
        check(f"{rel}: no silent fallback to 'en'", not has_silent_fb)
        if "readonly property var uiTxt:" in src:
            langs_present = all(f'"{lk}":' in src for lk in ("en", "iast", "sa", "kn"))
            check(f"{rel}: uiTxt defines all 4 languages (en, iast, sa, kn)", langs_present)

    web_files = [
        os.path.join(ROOT, "web", "src", "types", "kalayantra.ts"),
        os.path.join(ROOT, "web", "src", "components", "HeaderControls.tsx"),
        os.path.join(ROOT, "web", "src", "components", "KaladarshanaView.tsx"),
        os.path.join(ROOT, "web", "src", "components", "FestivalDirectoryView.tsx"),
    ]
    for path in web_files:
        rel = os.path.relpath(path, ROOT)
        with open(path, "r", encoding="utf-8") as fh:
            src = fh.read()
        has_legacy = bool(re.search(r"'devanagari'|'kannada'", src))
        check(f"{rel}: no legacy 'devanagari'/'kannada' Language values", not has_legacy)


def main() -> int:
    test_i18n_core()
    test_kosha_tables()
    test_backend_engines()
    test_static_qml_and_web_audit()
    print(f"\nLocalisation Suite: {passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
