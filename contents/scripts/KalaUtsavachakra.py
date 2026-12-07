#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KalaUtsavachakra — Festival & Ritual Calculation Engine.

Computes all festivals, Vratas, monthly observances, Sankrantis,
Sankashti Chaturthis, Ekadashis (Smarta vs Vaishnava), and custom
user observances.

Contains no astronomical solvers; it queries KalaChakra for raw
sidereal parameters (sun/moon longitudes, sunrise/sunset, tithi,
masa) and resolves named observances from KalaKosha metadata.
"""

import datetime
import re

import KalaChakra
import KalaKosha
import KalaI18n


_CUSTOM_TERM_KN = {
    "shraddha": "ಶ್ರಾದ್ಧ",
    "vardhanti": "ವರ್ಧಂತಿ",
    "punyatithi": "ಪುಣ್ಯತಿಥಿ",
    "utsava": "ಉತ್ಸವ",
    "rathotsava": "ರಥೋತ್ಸವ",
    "deepotsava": "ದೀಪೋತ್ಸವ",
    "jatre": "ಜಾತ್ರೆ",
    "pooja": "ಪೂಜೆ",
    "puja": "ಪೂಜೆ",
    "gopooja": "ಗೋಪೂಜೆ",
    "vanabhojana": "ವನಭೋಜನ",
    "arambha": "ಆರಂಭ",
    "ugadi": "ಯುಗಾದಿ",
    "yugadi": "ಯುಗಾದಿ",
    "navami": "ನವಮಿ",
    "panchami": "ಪಂಚಮಿ",
    "chaturthi": "ಚತುರ್ಥಿ",
    "chaturdashi": "ಚತುರ್ದಶಿ",
    "dashami": "ದಶಮಿ",
    "saptami": "ಸಪ್ತಮಿ",
    "ashtami": "ಅಷ್ಟಮಿ",
    "ekadashi": "ಏಕಾದಶಿ",
    "tritiya": "ತೃತೀಯಾ",
    "dwitiya": "ದ್ವಿತೀಯಾ",
    "hunnime": "ಹುಣ್ಣಿಮೆ",
    "amavasya": "ಅಮಾವಾಸ್ಯೆ",
    "mahalaya": "ಮಹಾಲಯ",
    "navaratri": "ನವರಾತ್ರಿ",
    "deepavali": "ದೀಪಾವಳಿ",
    "janmashtami": "ಜನ್ಮಾಷ್ಟಮಿ",
    "shivaratri": "ಶಿವರಾತ್ರಿ",
    "shikhara": "ಶಿಖರ",
    "kalasha": "ಕಲಶ",
    "temple": "ದೇವಸ್ಥಾನ",
    "devara": "ದೇವರ",
    "swamiji": "ಸ್ವಾಮೀಜಿ",
    "swamiji's": "ಸ್ವಾಮೀಜಿಯವರ",
    "shreemad": "ಶ್ರೀಮದ್",
    "teerth": "ತೀರ್ಥ",
    "sri": "ಶ್ರೀ",
    "shri": "ಶ್ರೀ",
    "evening": "ಸಂಜೆ",
    "night": "ರಾತ್ರಿ",
    "masa": "ಮಾಸ",
    "saturday": "ಶನಿವಾರ",
    "marcel": "ಮಾಶೇಲ್",
    "mashel": "ಮಾಶೇಲ್",
    "padukuli": "ಪಡುಕುಳಿ",
    "hosad": "ಹೊಸಾಡ",
    "karikurve": "ಕರಿಕುರ್ವೆ",
    "mavinkurve": "ಮಾವಿನಕುರ್ವೆ",
    "dibbanagallu": "ದಿಬ್ಬಣಗಲ್ಲು",
    "kolagadde": "ಕೋಳಗದ್ದೆ",
    "tirupati": "ತಿರುಪತಿ",
    "ganapati": "ಗಣಪತಿ",
    "ganesh": "ಗಣೇಶ",
    "krishna": "ಕೃಷ್ಣ",
    "rama": "ರಾಮ",
    "gauri": "ಗೌರಿ",
    "sharada": "ಶಾರದಾ",
    "vijaya": "ವಿಜಯ",
    "naraka": "ನರಕ",
    "tulasi": "ತುಳಸಿ",
    "tulsi": "ತುಳಸಿ",
    "vivaha": "ವಿವಾಹ",
    "vaikuntha": "ವೈಕುಂಠ",
    "ratha": "ರಥ",
    "ananta": "ಅನಂತ",
    "vrata": "ವ್ರತ",
    "akshaya": "ಅಕ್ಷಯ",
    "nagara": "ನಾಗರ",
    "chamundi": "ಚಾಮುಂಡಿ",
    "mahasati": "ಮಹಾಸತಿ",
    "ashwattha": "ಅಶ್ವತ್ಥ",
    "katte": "ಕಟ್ಟೆ",
    "panaka": "ಪಾನಕ",
    "devata": "ದೇವತಾ",
    "karya": "ಕಾರ್ಯ",
    "bhumika": "ಭೂಮಿಕಾ",
    "mallinatha": "ಮಲ್ಲಿನಾಥ",
    "gopalakrishna": "ಗೋಪಾಲಕೃಷ್ಣ",
    "hasiru": "ಹಸಿರು",
    "hoovina": "ಹೂವಿನ",
    "kartika": "ಕಾರ್ತಿಕ",
    "vaishakha": "ವೈಶಾಖ",
    "shravana": "ಶ್ರಾವಣ",
    "adhika": "ಅಧಿಕ",
    "nool": "ನೂಲ್",
    "rig": "ಋಗ್",
    "upakarma": "ಉಪಾಕರ್ಮ",
    "patni": "ಪತ್ನಿ",
    "near": "ಹತ್ತಿರ",
    "and": "ಮತ್ತು",
}


def _latin_word_to_kannada(word: str) -> str:
    """Simple phonetic transliteration of an ASCII proper noun into Kannada script."""
    w = word.lower()
    if w in _CUSTOM_TERM_KN:
        return _CUSTOM_TERM_KN[w]
    cons = [
        ("ksh", "ಕ್ಷ"), ("sh", "ಶ"), ("chh", "ಛ"), ("ch", "ಚ"),
        ("th", "ಥ"), ("dh", "ಧ"), ("bh", "ಭ"), ("ph", "ಫ"),
        ("kh", "ಖ"), ("gh", "ಘ"), ("jh", "ಝ"), ("ng", "ಙ"),
        ("ny", "ಞ"), ("gn", "ಜ್ಞ"),
        ("k", "ಕ"), ("g", "ಗ"), ("c", "ಕ"), ("j", "ಜ"),
        ("t", "ತ"), ("d", "ದ"), ("n", "ನ"), ("p", "ಪ"),
        ("b", "ಬ"), ("m", "ಮ"), ("y", "ಯ"), ("r", "ರ"),
        ("l", "ಲ"), ("v", "ವ"), ("w", "ವ"), ("s", "ಸ"), ("h", "ಹ"),
        ("f", "ಫ"), ("z", "ಜ"),
    ]
    vowels_init = [
        ("aa", "ಆ"), ("ee", "ಈ"), ("oo", "ಊ"), ("ai", "ಐ"), ("au", "ಔ"),
        ("a", "ಅ"), ("i", "ಇ"), ("u", "ಉ"), ("e", "ಎ"), ("o", "ಒ"),
    ]
    matras = [
        ("aa", "ಾ"), ("ee", "ೀ"), ("oo", "ೂ"), ("ai", "ೈ"), ("au", "ೌ"),
        ("a", ""), ("i", "ಿ"), ("u", "ು"), ("e", "ೆ"), ("o", "ೊ"),
    ]
    out = []
    i = 0
    n = len(w)
    while i < n:
        ch = w[i]
        if not ("a" <= ch <= "z"):
            out.append(word[i])
            i += 1
            continue
        matched_c = None
        for k, v in cons:
            if w.startswith(k, i):
                matched_c = (k, v)
                break
        if matched_c:
            ck, cv = matched_c
            i += len(ck)
            matched_v = None
            for vk, vv in matras:
                if w.startswith(vk, i):
                    matched_v = (vk, vv)
                    break
            if matched_v:
                vk, vv = matched_v
                i += len(vk)
                out.append(cv + vv)
            else:
                out.append(cv + ("್" if i < n and "a" <= w[i] <= "z" else ""))
        else:
            matched_vi = None
            for vk, vv in vowels_init:
                if w.startswith(vk, i):
                    matched_vi = (vk, vv)
                    break
            if matched_vi:
                vk, vv = matched_vi
                i += len(vk)
                out.append(vv)
            else:
                i += 1
    return "".join(out)


def _localize_custom_obs_name(name: str, lang: str) -> str:
    """Localize custom observance name for en (Mashel->Marcel) and kn."""
    if not name:
        return name
    if lang == "en":
        return re.sub(r"\bMashel\b", "Marcel", name)
    if lang == "kn":
        # If already contains Kannada characters, return as-is
        if any("\u0c80" <= ch <= "\u0cff" for ch in name):
            return name
        parts = re.split(r"([A-Za-z']+)", name)
        return "".join(_latin_word_to_kannada(p) if re.fullmatch(r"[A-Za-z']+", p) else p for p in parts)
    return name


def get_tithi_at_jd(jd: float) -> int:
    """Tithi index (0..29) prevailing at a given Julian Day."""
    sun_l, moon_l = KalaChakra.get_sidereal_longitudes(jd)
    return int(((moon_l - sun_l) % 360.0) / 12.0)


def get_masa_at_jd(jd: float, month_system: str = "amavasyanta") -> int:
    """Lunar month index (0..11) prevailing at a given Julian Day."""
    masa_idx, _, _, _, _ = KalaChakra.get_lunar_month_details(jd, month_system)
    return masa_idx


def classify_common_list_id(festival_type: str) -> str:
    """Partition common observances: Festivals, Events, Vratas, Sankrantis, and Yogas/Anadhyayana."""
    t = str(festival_type or "").strip().lower()
    if t == "sankranti":
        return "common_sankrantis"
    if t in ("vrata", "ekadashi", "chaturmasya"):
        return "common_vratas"
    if t in ("yoga", "anadhyayana"):
        return "common_yogas"
    if t in ("ritual", "event"):
        return "common_events"
    return "common_festivals"


def resolve_festival_details(key: str, metadata_key: str, lang: str, list_id: str = "common") -> dict:
    """Build a festival dict from KalaKosha.FESTIVAL_METADATA."""
    lang = KalaI18n.normalize_lang(lang)
    meta = KalaKosha.FESTIVAL_METADATA.get(metadata_key, {})
    name = KalaI18n.pick(meta, lang, f"FESTIVAL_METADATA.{metadata_key}") if meta else metadata_key
    fest_type = meta.get("type", "Vrata")
    if not list_id or list_id == "common":
        list_id = classify_common_list_id(fest_type)
    list_meta = KalaKosha.FESTIVAL_LIST_META.get(list_id, KalaKosha.FESTIVAL_LIST_META["common_festivals"])
    return {
        "name": name,
        "type": fest_type,
        "color": meta.get("color", "#2ecc71"),
        "priority": meta.get("priority", 5),
        "description": meta.get("description", ""),
        "rule": meta.get("rule", "Tithi prevailing at Sunrise"),
        "notify": meta.get("notify", "normal"),
        "list_id": list_id,
        "list_name": KalaI18n.pick(list_meta, lang, f"FESTIVAL_LIST_META.{list_id}"),
    }


def get_nakshatra_at_jd(jd: float) -> int:
    """Nakshatra index (0..26) prevailing at a given Julian Day."""
    _, moon_l = KalaChakra.get_sidereal_longitudes(jd)
    return int(moon_l / (360.0 / 27.0)) % 27


def datetime_to_vaara_idx(date_str: str) -> int:
    """Weekday index (Monday=0) for a 'DD-MM-YYYY' date string."""
    parts = date_str.split('-')
    dt = datetime.date(int(parts[2]), int(parts[1]), int(parts[0]))
    return (dt.weekday() + 1) % 7


# ---------------------------------------------------------------------------
# Core festival solver
# ---------------------------------------------------------------------------

def _calculate_festivals_internal(astro_data: dict, tz: float,
                                  custom_observances=None,
                                  festival_rule: str = "vaishnava",
                                  lang: str = "en") -> list:
    lang = KalaI18n.normalize_lang(lang)
    festivals = []

    sunrise_jd = astro_data["sunrise_jd"]
    sunset_jd = astro_data["sunset_jd"]
    tomorrow_sunrise_jd = astro_data["tomorrow_sunrise_jd"]
    jd_ut_start = astro_data["jd_ut_start"]
    jd_calc = astro_data["jd_calc"]

    lat = astro_data.get("lat", 23.1765)
    lon = astro_data.get("lon", 75.7885)
    alt = astro_data.get("alt", 0.0)

    is_saura = (astro_data.get("paksha") == "")
    if is_saura:
        _, _, is_krishna_lunar, tithi_idx_lunar, _ = \
            KalaChakra.get_lunar_month_details(jd_calc, "amavasyanta")
        t_sunrise = tithi_idx_lunar
        is_krishna = is_krishna_lunar
    else:
        t_sunrise = astro_data["tithi_idx"]
        is_krishna = astro_data["is_krishna_paksha"]

    masa_idx = get_masa_at_jd(jd_calc, "amavasyanta")
    vaara_idx = datetime_to_vaara_idx(astro_data["date"])

    # Traditional time points (in JD)
    jd_noon = (sunrise_jd + sunset_jd) / 2.0
    jd_nishitha = (sunset_jd + tomorrow_sunrise_jd) / 2.0
    jd_pradosha = sunset_jd + 36.0 / 1440.0  # mid-point of Pradosha (72 min)
    jd_arunodaya = sunrise_jd - 48.0 / 1440.0  # 96 minutes before sunrise

    moonrise_jd = astro_data["moonrise_jd"]
    jd_moonrise = moonrise_jd if moonrise_jd and moonrise_jd > 0.0 else sunset_jd

    t_noon = get_tithi_at_jd(jd_noon)
    t_pradosha = get_tithi_at_jd(jd_pradosha)
    t_nishitha = get_tithi_at_jd(jd_nishitha)
    t_arunodaya = get_tithi_at_jd(jd_arunodaya)
    t_moonrise = get_tithi_at_jd(jd_moonrise)

    masa_noon = get_masa_at_jd(jd_noon)
    masa_pradosha = get_masa_at_jd(jd_pradosha)
    masa_nishitha = get_masa_at_jd(jd_nishitha)
    nak_sunrise = get_nakshatra_at_jd(sunrise_jd)
    nak_noon = get_nakshatra_at_jd(jd_noon)

    # --- 1. Authentic Dharmaśāstra festival solvers ---

    # Ugadi / Gudi Padwa / Chandramana Yugadi / Kali Yugadi: Chaitra Shukla Pratipada (Udaya-vyapini)
    if masa_idx == 0 and not is_krishna and t_sunrise == 0:
        festivals.append(resolve_festival_details("gudi_padwa", "gudi_padwa", lang))
        festivals.append(resolve_festival_details("chandramana_yugadi", "chandramana_yugadi", lang))

    # Rama Navami: Chaitra Shukla Navami at Madhyahna (Noon)
    if masa_noon == 0 and t_noon == 8:
        festivals.append(resolve_festival_details("rama_navami", "rama_navami", lang))

    # Hanuman Janmotsav: Chaitra Purnima (Udaya-vyapini)
    if masa_idx == 0 and not is_krishna and t_sunrise == 14:
        festivals.append(resolve_festival_details("hanuman_janmotsav", "hanuman_janmotsav", lang))

    # Parashurama Jayanti: Vaishakha Shukla Tritiya at Pradosha
    if masa_pradosha == 1 and t_pradosha == 2:
        festivals.append(resolve_festival_details("parashurama_jayanti", "parashurama_jayanti", lang))

    # Akshaya Tritiya: Vaishakha Shukla Tritiya (Udaya-vyapini)
    if masa_idx == 1 and not is_krishna and t_sunrise == 2:
        festivals.append(resolve_festival_details("akshaya_tritiya", "akshaya_tritiya", lang))

    # Narasimha Jayanti: Vaishakha Shukla Chaturdashi at Pradosha
    if masa_pradosha == 1 and t_pradosha == 13:
        festivals.append(resolve_festival_details("narasimha_jayanti", "narasimha_jayanti", lang))

    # Vat Savitri Vrata (Amavasya): Jyeshtha Amavasya (Udaya-vyapini)
    if masa_idx == 2 and is_krishna and t_sunrise == 29:
        festivals.append(resolve_festival_details("vat_savitri_amavasya", "vat_savitri_amavasya", lang))

    # Vat Savitri Vrata (Purnima): Jyeshtha Purnima (Udaya-vyapini)
    if masa_idx == 2 and not is_krishna and t_sunrise == 14:
        festivals.append(resolve_festival_details("vat_savitri_purnima", "vat_savitri_purnima", lang))

    # Guru Purnima: Ashadha Purnima (Udaya-vyapini)
    if masa_idx == 3 and not is_krishna and t_sunrise == 14:
        festivals.append(resolve_festival_details("guru_purnima", "guru_purnima", lang))

    # Nag Panchami: Shravana Shukla Panchami (Udaya-vyapini)
    if masa_idx == 4 and not is_krishna and t_sunrise == 4:
        festivals.append(resolve_festival_details("nag_panchami", "nag_panchami", lang))

    # Raksha Bandhan & Yajurveda / Atharvaveda Upakarma: Shravana Purnima at Aparahna (Noon)
    if masa_noon == 4 and t_noon == 14:
        festivals.append(resolve_festival_details("raksha_bandhan", "raksha_bandhan", lang))
        festivals.append(resolve_festival_details("yajurveda_upakarma", "yajurveda_upakarma", lang))
        festivals.append(resolve_festival_details("atharvaveda_upakarma", "atharvaveda_upakarma", lang))

    # Rigveda Upakarma: Shravana Nakshatra (21) in Shravana Shukla Paksha
    if masa_idx == 4 and not is_krishna and (nak_sunrise == 21 or nak_noon == 21):
        festivals.append(resolve_festival_details("rigveda_upakarma", "rigveda_upakarma", lang))

    # Samaveda Upakarma: Hasta Nakshatra (12) in Bhadrapada Shukla Paksha
    if masa_idx == 5 and not is_krishna and (nak_sunrise == 12 or nak_noon == 12):
        festivals.append(resolve_festival_details("samaveda_upakarma", "samaveda_upakarma", lang))

    # Varamahalakshmi Vrata: Friday (5 in Sun=0) preceding Shravana Purnima
    if vaara_idx == 5 and masa_idx == 4 and not is_krishna:
        for d_ahead in range(1, 8):
            jd_fut = jd_calc + d_ahead
            if get_tithi_at_jd(jd_fut) == 14 and get_masa_at_jd(jd_fut) == 4:
                festivals.append(
                    resolve_festival_details("varamahalakshmi_vrata", "varamahalakshmi_vrata", lang))
                break

    # Krishna Janmashtami: Shravana Krishna Ashtami at Nishitha (Midnight)
    if masa_nishitha == 4 and t_nishitha == 22:
        festivals.append(resolve_festival_details("krishna_janmashtami", "krishna_janmashtami", lang))

    # Swarna Gauri: Bhadrapada Shukla Tritiya (Udaya-vyapini)
    if masa_idx == 5 and not is_krishna and t_sunrise == 2:
        festivals.append(resolve_festival_details("swarna_gauri", "swarna_gauri", lang))

    # Ganesh Chaturthi: Bhadrapada Shukla Chaturthi at Madhyahna (Noon)
    if masa_noon == 5 and t_noon == 3:
        festivals.append(resolve_festival_details("ganesh_chaturthi", "ganesh_chaturthi", lang))

    # Rishi Panchami: Bhadrapada Shukla Panchami at Madhyahna (Noon)
    if masa_noon == 5 and t_noon == 4:
        festivals.append(resolve_festival_details("rishi_panchami", "rishi_panchami", lang))

    # Ananta Chaturdashi: Bhadrapada Shukla Chaturdashi (Udaya-vyapini)
    if masa_idx == 5 and not is_krishna and t_sunrise == 13:
        festivals.append(resolve_festival_details("ananta_chaturdashi", "ananta_chaturdashi", lang))

    # Mahalaya Amavasya: Bhadrapada Amavasya (Pradosha-vyapini)
    if masa_pradosha == 5 and t_pradosha == 29:
        festivals.append(resolve_festival_details("mahalaya_amavasya", "mahalaya_amavasya", lang))

    # Navaratri Ghatasthapana: Ashvina Shukla Pratipada (Udaya-vyapini)
    if masa_idx == 6 and not is_krishna and t_sunrise == 0:
        festivals.append(resolve_festival_details("navaratri_ghatasthapana", "navaratri_ghatasthapana", lang))

    # Saraswati Avahana (Navaratri): Mula Nakshatra (18) in Ashvina Shukla Paksha
    if masa_idx == 6 and not is_krishna and (nak_sunrise == 18 or nak_noon == 18):
        festivals.append(resolve_festival_details("saraswati_avahana", "saraswati_avahana", lang))

    # Mahanavami & Ayudha Pooja: Ashvina Shukla Navami at Madhyahna/Pradosha
    if masa_noon == 6 and t_noon == 8:
        festivals.append(resolve_festival_details("mahanavami", "mahanavami", lang))
        festivals.append(resolve_festival_details("ayudha_pooja", "ayudha_pooja", lang))

    # Saraswati Visarjana: Shravana Nakshatra (21) in Ashvina Shukla Paksha
    if masa_idx == 6 and not is_krishna and (nak_sunrise == 21 or nak_noon == 21):
        festivals.append(resolve_festival_details("saraswati_visarjana", "saraswati_visarjana", lang))

    # Vijayadashami, Shami Pooja & Madhwacharya Jayanti: Ashvina Shukla Dashami at Aparahna (Noon)
    if masa_noon == 6 and t_noon == 9:
        festivals.append(resolve_festival_details("vijayadashami", "vijayadashami", lang))
        festivals.append(resolve_festival_details("shami_pooja", "shami_pooja", lang))
        festivals.append(resolve_festival_details("madhwacharya_jayanti", "madhwacharya_jayanti", lang))

    # Kojagari Purnima: Ashvina Purnima at Nishitha (Midnight)
    if masa_nishitha == 6 and t_nishitha == 14:
        festivals.append(resolve_festival_details("kojagari_purnima", "kojagari_purnima", lang))

    # Dhanatrayodashi & Evening Jalapoorana: Ashvina Krishna Trayodashi at Pradosha
    if masa_pradosha == 6 and t_pradosha == 27:
        festivals.append(resolve_festival_details("dhanatrayodashi", "dhanatrayodashi", lang))
        festivals.append(resolve_festival_details("jalapoorana", "jalapoorana", lang))

    # Naraka Chaturdashi & Tailabhyanga Snana: Ashvina Krishna Chaturdashi at Arunodaya (Pre-dawn)
    if masa_idx == 6 and is_krishna and t_arunodaya == 28:
        festivals.append(resolve_festival_details("naraka_chaturdashi", "naraka_chaturdashi", lang))
        festivals.append(resolve_festival_details("tailabhyanga_snana", "tailabhyanga_snana", lang))

    # Deepavali & Dhanalakshmi Pooja: Ashvina Amavasya at Pradosha (Evening)
    if masa_pradosha == 6 and t_pradosha == 29:
        festivals.append(resolve_festival_details("deepavali", "deepavali", lang))
        festivals.append(resolve_festival_details("dhanalakshmi_pooja", "dhanalakshmi_pooja", lang))

    # Gowpooja: Ashvina Amavasya (Udaya-vyapini)
    if masa_idx == 6 and is_krishna and t_sunrise == 29:
        festivals.append(resolve_festival_details("gowpooja", "gowpooja", lang))

    # Bali Pratipada: Kartika Shukla Pratipada (Udaya-vyapini)
    if masa_idx == 7 and not is_krishna and t_sunrise == 0:
        festivals.append(resolve_festival_details("bali_pratipada", "bali_pratipada", lang))

    # Utthana Dwadashi & Tulsi Vivah: Kartika Shukla Dwadashi at Pradosha
    if masa_pradosha == 7 and t_pradosha == 11:
        festivals.append(resolve_festival_details("tulsi_vivah", "tulsi_vivah", lang))
        festivals.append(resolve_festival_details("utthana_dwadashi", "utthana_dwadashi", lang))

    # Vaikuntha Chaturdashi: Kartika Shukla Chaturdashi at Nishitha (or Pradosha if Chaturdashi ends before Nishitha)
    if (masa_nishitha == 7 and t_nishitha == 13) or (masa_idx == 7 and not is_krishna and t_sunrise == 13 and t_nishitha != 13):
        festivals.append(resolve_festival_details("vaikuntha_chaturdashi", "vaikuntha_chaturdashi", lang))

    # Kartika Purnima / Vanabhojana: Kartika Shukla Purnima (Udaya-vyapini)
    if masa_idx == 7 and not is_krishna and t_sunrise == 14:
        festivals.append(resolve_festival_details("kartika_purnima", "kartika_purnima", lang))

    # Champa Shashthi: Margashirsha Shukla Shashti (Udaya-vyapini)
    if masa_idx == 8 and not is_krishna and t_sunrise == 5:
        festivals.append(resolve_festival_details("champa_shashthi", "champa_shashthi", lang))

    # Chandramukkoti: Margashirsha Shukla Dwadashi
    if masa_idx == 8 and not is_krishna and t_sunrise == 11:
        festivals.append(resolve_festival_details("chandramukkoti", "chandramukkoti", lang))

    # Datta Jayanti: Margashirsha Purnima at Pradosha
    if masa_pradosha == 8 and t_pradosha == 14:
        festivals.append(resolve_festival_details("datta_jayanti", "datta_jayanti", lang))

    # Ayodhya Shree Ramalalla Pratishtha Vardhanti: Pausha Shukla Dwadashi (Pratishtha Dwadashi)
    if masa_idx == 9 and not is_krishna and t_sunrise == 11:
        festivals.append(resolve_festival_details("ayodhya_ramlalla_vardhanti", "ayodhya_ramlalla_vardhanti", lang))

    # Ratha Saptami: Magha Shukla Saptami at Arunodaya (Pre-dawn)
    if masa_idx == 10 and not is_krishna and t_arunodaya == 6:
        festivals.append(resolve_festival_details("ratha_saptami", "ratha_saptami", lang))

    # Bhishma Ashtami: Magha Shukla Ashtami at Madhyahna (Noon)
    if masa_noon == 10 and t_noon == 7:
        festivals.append(resolve_festival_details("bhishma_ashtami", "bhishma_ashtami", lang))

    # Madhwa Navami: Magha Shukla Navami (Udaya-vyapini)
    if masa_idx == 10 and not is_krishna and t_sunrise == 8:
        festivals.append(resolve_festival_details("madhwa_navami", "madhwa_navami", lang))

    # Mahashivaratri: Magha Krishna Chaturdashi at Nishitha (Midnight)
    if masa_nishitha == 10 and t_nishitha == 28:
        festivals.append(resolve_festival_details("mahashivaratri", "mahashivaratri", lang))

    # Holi / Holika Dahan: Phalguna Purnima at Pradosha (Evening)
    if masa_pradosha == 11 and t_pradosha == 14:
        festivals.append(resolve_festival_details("holi", "holi", lang))

    # Ranga Panchami: Phalguna Krishna Panchami (Amavasyanta) / Chaitra Krishna Panchami (Purnimanta)
    if masa_idx == 11 and is_krishna and t_sunrise == 19:
        festivals.append(resolve_festival_details("ranga_panchami", "ranga_panchami", lang))

    # --- Chaturmasya Vrata (Four Phases: Dashami to Dwadashi) ---
    # 1. Shakavrata:  Ashadha Shukla Dashami -> Shravana Shukla Dwadashi
    # 2. Dadhivrata:  Shravana Shukla Dashami -> Bhadrapada Shukla Dwadashi
    # 3. Kshiravrata: Bhadrapada Shukla Dashami -> Ashvina Shukla Dwadashi
    # 4. Dwidalavrata: Ashvina Shukla Dashami -> Kartika Shukla Dwadashi
    if not is_krishna:
        if masa_idx == 3 and t_sunrise == 9:
            festivals.append(resolve_festival_details("chaturmasya_shaka_begin", "chaturmasya_shaka_begin", lang))
        elif masa_idx == 4 and t_sunrise == 11:
            festivals.append(resolve_festival_details("chaturmasya_shaka_end", "chaturmasya_shaka_end", lang))
        elif masa_idx == 4 and t_sunrise == 9:
            festivals.append(resolve_festival_details("chaturmasya_dadhi_begin", "chaturmasya_dadhi_begin", lang))
        elif masa_idx == 5 and t_sunrise == 11:
            festivals.append(resolve_festival_details("chaturmasya_dadhi_end", "chaturmasya_dadhi_end", lang))
        elif masa_idx == 5 and t_sunrise == 9:
            festivals.append(resolve_festival_details("chaturmasya_kshira_begin", "chaturmasya_kshira_begin", lang))
        elif masa_idx == 6 and t_sunrise == 11:
            festivals.append(resolve_festival_details("chaturmasya_kshira_end", "chaturmasya_kshira_end", lang))
        elif masa_idx == 6 and t_sunrise == 9:
            festivals.append(resolve_festival_details("chaturmasya_dvidala_begin", "chaturmasya_dvidala_begin", lang))
    if (masa_idx == 7 and not is_krishna and t_sunrise == 11) or (masa_pradosha == 7 and t_pradosha == 11):
        festivals.append(resolve_festival_details("chaturmasya_dvidala_end", "chaturmasya_dvidala_end", lang))

    # Taptamudradharana (Ashadha Shukla Ekadashi) & Shree Vishnu Pavitraropana (Shravana Shukla Dwadashi)
    if not is_krishna and masa_idx == 3 and t_sunrise == 10:
        festivals.append(resolve_festival_details("taptamudradharana", "taptamudradharana", lang))
    if not is_krishna and masa_idx == 4 and t_sunrise == 11:
        festivals.append(resolve_festival_details("vishnu_pavitraropana", "vishnu_pavitraropana", lang))

    # --- Amritasiddhi Yoga (Vaara + Nakshatra Siddha Yoga) ---
    vaara_sun0 = vaara_idx  # Sun=0..Sat=6
    amrita_nak = KalaKosha.AMRITASIDDHI_PAIRS.get(vaara_sun0)
    if amrita_nak is not None and (nak_sunrise == amrita_nak or nak_noon == amrita_nak):
        festivals.append(resolve_festival_details("amritasiddhi_yoga", "amritasiddhi_yoga", lang))

    # --- Anadhyayana Days (Pratipada, Ashtami, Chaturdashi, Purnima, Amavasya) ---
    tithi_in_paksha = (t_sunrise % 15) + 1
    if tithi_in_paksha in KalaKosha.ANADHYAYANA_TITHIS:
        festivals.append(resolve_festival_details("anadhyayana", "anadhyayana", lang))

    # --- 2. Monthly observance solvers ---

    # Sankashti Chaturthi: Krishna Chaturthi prevailing at Moonrise
    if is_krishna and t_moonrise == 18:
        festivals.append({
            "name": KalaKosha.FESTIVAL_METADATA["sankashti_chaturthi"][lang],
            "type": "Vrata",
            "color": "#9b59b6",
            "priority": 7,
            "description": "Monthly fast for Lord Ganesha, broken after observing the Moon.",
            "rule": "Krishna Chaturthi prevailing at Moonrise",
            "notify": "normal",
        })

    # Sankrantis: Sun transfers between Rashis
    sun_long_today, _ = KalaChakra.get_sidereal_longitudes(sunrise_jd)
    sun_long_next, _ = KalaChakra.get_sidereal_longitudes(sunrise_jd + 1.0)

    rashi_today = int(sun_long_today / 30.0)
    rashi_tomorrow = int(sun_long_next / 30.0)
    if rashi_today != rashi_tomorrow:
        rashi_now = rashi_tomorrow % 12
        s_name = KalaKosha.SANKRANTIS[lang][rashi_now]
        festivals.append({
            "name": s_name,
            "type": "Sankranti",
            "color": "#e67e22",
            "priority": 8,
            "description": f"Sun entering the zodiac sign of {KalaKosha.SANKRANTIS['en'][rashi_now].split(' ')[0]}.",
            "rule": "Solar Rashi Transition",
            "notify": "normal",
        })

    # Ekadashis: Shukla (t_sunrise == 10) and Krishna (t_sunrise == 25)
    shukla_ekadashi = (t_sunrise == 10)
    krishna_ekadashi = (t_sunrise == 25)

    if shukla_ekadashi or krishna_ekadashi:
        is_adhika = astro_data.get("is_adhika", False)
        masa_key = "adhika" if is_adhika else masa_idx
        ekadashi_key = (masa_key, not shukla_ekadashi)
        ekadashi_meta = KalaKosha.EKADASHI_NAMES.get(
            ekadashi_key,
            {"en": "Ekadashi", "iast": "Ekādaśī", "sa": "एकादशी", "kn": "ಏಕಾದಶಿ"},
        )
        ekadashi_name = KalaI18n.pick(ekadashi_meta, lang, "EKADASHI_NAMES")

        if festival_rule == "smarta":
            festivals.append({
                "name": ekadashi_name,
                "type": "Ekadashi",
                "color": "#3498db",
                "priority": 9,
                "description": f"{ekadashi_name} fast observed by Smartas.",
                "rule": "Tithi prevailing at Sunrise (Udaya-vyapini)",
                "notify": "high",
            })
        else:
            # Vaishnava rule: viddha (mixed with Dashami) if Dashami was
            # prevailing at Arunodaya (48 min before sunrise).
            is_viddha = (t_arunodaya in (9, 24))
            if not is_viddha:
                festivals.append({
                    "name": ekadashi_name,
                    "type": "Ekadashi",
                    "color": "#3498db",
                    "priority": 9,
                    "description": f"{ekadashi_name} fast observed by Vaishnavas.",
                    "rule": "Vaishnava Arunodaya Vyapini (Unmixed with Dashami)",
                    "notify": "high",
                })

    # Dwadashi day: Vaishnava Ekadashi may have been pushed here
    if t_sunrise in (11, 26):
        shukla_dwadashi = (t_sunrise == 11)
        t_yest = get_tithi_at_jd(sunrise_jd - 1.0)

        yesterday_had_ekadashi = False
        yesterday_was_viddha = False

        if t_yest in (10, 25):
            yesterday_had_ekadashi = True
            yest_sunrise, _, _, _ = \
                KalaChakra.get_sun_moon_rise_set(jd_ut_start - 1.0, lat, lon, alt)
            yest_arunodaya_jd = yest_sunrise - 96.0 / 1440.0
            t_yest_aru = get_tithi_at_jd(yest_arunodaya_jd)
            yesterday_was_viddha = (t_yest_aru in (9, 24))
        else:
            yest_sunrise, _, _, _ = \
                KalaChakra.get_sun_moon_rise_set(jd_ut_start - 1.0, lat, lon, alt)
            yest_tithi_end_jd = KalaChakra.find_transition(yest_sunrise, get_tithi_at_jd)
            if yest_tithi_end_jd is not None:
                t_yest_2 = get_tithi_at_jd(yest_tithi_end_jd + 0.02)
                if t_yest_2 in (10, 25):
                    yesterday_had_ekadashi = True
                    yesterday_was_viddha = True

        if yesterday_had_ekadashi and yesterday_was_viddha and festival_rule == "vaishnava":
            is_adhika = astro_data.get("is_adhika", False)
            masa_key = "adhika" if is_adhika else masa_idx
            ekadashi_key = (masa_key, not shukla_dwadashi)
            ekadashi_meta = KalaKosha.EKADASHI_NAMES.get(
                ekadashi_key,
                {"en": "Ekadashi", "iast": "Ekādaśī", "sa": "एकादशी", "kn": "ಏಕಾದಶಿ"},
            )
            ekadashi_name = KalaI18n.pick(ekadashi_meta, lang, "EKADASHI_NAMES")
            festivals.append({
                "name": f"{ekadashi_name} (Vaishnava)",
                "type": "Ekadashi",
                "color": "#3498db",
                "priority": 9,
                "description": f"{ekadashi_name} Vaishnava fast observed on Dwadashi due to "
                               "Dashami-Ekadashi mixture or Kshaya yesterday.",
                "rule": "Vaishnava Dwadashi (Mahadvadashi)",
                "notify": "high",
            })

    # --- 3. Custom lunar observance solver ---
    if custom_observances:
        masa_en_ama = KalaKosha.MASAS["en"][masa_idx]
        masa_idx_purn = get_masa_at_jd(jd_calc, "purnimanta")
        masa_en_purn = KalaKosha.MASAS["en"][masa_idx_purn]
        paksha_en = KalaKosha.PAKSHAS["en"][1 if is_krishna else 0]
        tithi_en = KalaKosha.TITHIS["en"][t_sunrise]

        _MASA_ALIAS = {"ashvina": "ashwina", "ashwin": "ashwina", "vaishakh": "vaishakha", "bhadrapad": "bhadrapada", "margashirsh": "margashirsha", "margashirsha": "margashirsha", "pausha": "pushya", "pousha": "pushya", "pushya": "pushya"}
        _TITHI_ALIAS = {"shashti": "shashthi", "shasti": "shashthi", "poornima": "purnima", "amavasya": "amavasya"}
        _SHRADDHA_KEYWORDS = ("shraddha", "sraddha", "śrāddha", "श्राद्ध", "ಶ್ರಾದ್ಧ")

        # Lazy 18-ghadi (7h 12m = 0.30 days) Shraddha evaluation helpers (computed only if any Shraddha exists)
        _shraddha_ctx = None

        def _get_shraddha_ctx():
            nonlocal _shraddha_ctx
            if _shraddha_ctx is None:
                ghadis_18 = 18.0 / 60.0
                t_today_18g = get_tithi_at_jd(sunrise_jd + ghadis_18)
                t_tmrw_sr = get_tithi_at_jd(tomorrow_sunrise_jd)
                t_tmrw_18g = get_tithi_at_jd(tomorrow_sunrise_jd + ghadis_18)
                m_tmrw_ama = KalaKosha.MASAS["en"][get_masa_at_jd(tomorrow_sunrise_jd, "amavasyanta")].lower()
                m_tmrw_purn = KalaKosha.MASAS["en"][get_masa_at_jd(tomorrow_sunrise_jd, "purnimanta")].lower()
                p_tmrw = KalaKosha.PAKSHAS["en"][1 if t_tmrw_sr >= 15 else 0].lower()
                t_tmrw_en = KalaKosha.TITHIS["en"][t_tmrw_sr].lower()
                # Midpoint between today's sunrise and tomorrow's sunrise (for Kshaya tithi detection)
                jd_mid = (sunrise_jd + tomorrow_sunrise_jd) * 0.5
                t_mid = get_tithi_at_jd(jd_mid)
                m_mid_ama = KalaKosha.MASAS["en"][get_masa_at_jd(jd_mid, "amavasyanta")].lower()
                m_mid_purn = KalaKosha.MASAS["en"][get_masa_at_jd(jd_mid, "purnimanta")].lower()
                p_mid = KalaKosha.PAKSHAS["en"][1 if t_mid >= 15 else 0].lower()
                t_mid_en = KalaKosha.TITHIS["en"][t_mid].lower()
                _shraddha_ctx = {
                    "t_today_18g": t_today_18g,
                    "t_tmrw_sr": t_tmrw_sr,
                    "t_tmrw_18g": t_tmrw_18g,
                    "m_tmrw_ama": m_tmrw_ama,
                    "m_tmrw_purn": m_tmrw_purn,
                    "p_tmrw": p_tmrw,
                    "t_tmrw_en": t_tmrw_en,
                    "t_mid": t_mid,
                    "m_mid_ama": m_mid_ama,
                    "m_mid_purn": m_mid_purn,
                    "p_mid": p_mid,
                    "t_mid_en": t_mid_en,
                }
            return _shraddha_ctx

        day_is_adhika = (
            bool(astro_data.get("is_adhika", False))
            or bool(astro_data.get("is_adhika_masa", False))
            or ("adhika" in str(astro_data.get("masa", "")).lower())
        )
        date_parts = astro_data["date"].split("-")
        greg_day, greg_month, greg_year = int(date_parts[0]), int(date_parts[1]), int(date_parts[2])
        yest_dt = datetime.date(greg_year, greg_month, greg_day) - datetime.timedelta(days=1)
        _rashi_yest = None

        def _get_rashi_yesterday():
            nonlocal _rashi_yest
            if _rashi_yest is None:
                sl_y, _ = KalaChakra.get_sidereal_longitudes(sunrise_jd - 1.0)
                _rashi_yest = int(sl_y / 30.0)
            return _rashi_yest

        for obs in custom_observances:
            match_type = str(obs.get("match_type", "lunar")).strip().lower()
            obs_masa_raw = str(obs.get("month", "")).strip().lower()
            obs_is_adhika = ("adhika" in obs_masa_raw) or ("adhika" in str(obs.get("name", "")).lower())
            if match_type == "lunar" and day_is_adhika and not obs_is_adhika:
                continue
            if match_type == "lunar" and obs_is_adhika and not day_is_adhika:
                continue
            obs_masa_clean = obs_masa_raw.replace("adhika", "").strip()
            obs_masa = _MASA_ALIAS.get(obs_masa_clean, obs_masa_clean)
            obs_paksha = str(obs.get("paksha", "")).strip().lower()
            obs_tithi_raw = str(obs.get("tithi", "")).strip().lower()
            obs_tithi = _TITHI_ALIAS.get(obs_tithi_raw, obs_tithi_raw)
            obs_system = str(obs.get("system", "amavasyanta")).strip().lower()

            target_masa = (masa_en_purn if obs_system == "purnimanta" else masa_en_ama).lower()
            obs_name_lower = str(obs.get("name", "")).lower()
            is_shraddha = any(kw in obs_name_lower for kw in _SHRADDHA_KEYWORDS)

            matched = False
            shraddha_shift_note = ""

            if match_type == "sankranti_no_monday":
                target_r = int(obs.get("sankranti_rashi", -1))
                today_is_sank = (rashi_today != rashi_tomorrow) and ((rashi_tomorrow % 12) == target_r)
                yest_r = _get_rashi_yesterday()
                yest_was_sank = (yest_r != rashi_today) and ((rashi_today % 12) == target_r)
                if today_is_sank and vaara_idx != 1:  # Not Monday
                    matched = True
                elif yest_was_sank and vaara_idx == 2:  # Today is Tuesday -> yesterday was Monday
                    matched = True
                    shraddha_shift_note = "Sankranti fell on Monday — shifted to Tuesday."
            elif match_type == "fixed_gregorian_no_monday":
                fm = int(obs.get("fixed_month", 0))
                fd = int(obs.get("fixed_day", 0))
                if (greg_month, greg_day) == (fm, fd) and vaara_idx != 1:
                    matched = True
                elif (yest_dt.month, yest_dt.day) == (fm, fd) and vaara_idx == 2:
                    matched = True
                    shraddha_shift_note = f"{fd:02d}-{fm:02d} fell on Monday — shifted to Tuesday ({greg_day:02d}-{greg_month:02d})."
            elif match_type == "saura_lunar":
                target_r = int(obs.get("saura_rashi", -1))
                if rashi_today == target_r and obs_paksha == paksha_en.lower() and obs_tithi == tithi_en.lower():
                    matched = True
            elif match_type == "adhika_masa":
                target_tithi = obs_tithi or "dwitiya"
                if day_is_adhika and paksha_en.lower() == "shukla" and tithi_en.lower() == target_tithi:
                    matched = True
            elif match_type == "masa_nakshatra":
                target_nak = int(obs.get("nakshatra_idx", 21))
                if obs_masa == target_masa and obs_paksha == paksha_en.lower() and (nak_sunrise == target_nak or nak_noon == target_nak):
                    matched = True
            else:
                today_exact = (obs_masa == target_masa and obs_paksha == paksha_en.lower() and obs_tithi == tithi_en.lower())
                if not is_shraddha:
                    matched = today_exact
                else:
                    ctx = _get_shraddha_ctx()
                    if today_exact:
                        # For Shraddha, tithi must preside for at least 18 ghadis (7h 12m) after sunrise
                        if ctx["t_today_18g"] == t_sunrise:
                            matched = True
                        else:
                            # Fails 18-ghadi condition today -> shifted to previous day
                            matched = False
                    else:
                        # Check if tomorrow's sunrise matches this Shraddha tithi AND fails 18-ghadi condition -> mark on today (previous day)
                        tmrw_masa = ctx["m_tmrw_purn"] if obs_system == "purnimanta" else ctx["m_tmrw_ama"]
                        tmrw_exact = (obs_masa == tmrw_masa and obs_paksha == ctx["p_tmrw"] and obs_tithi == ctx["t_tmrw_en"])
                        if tmrw_exact and ctx["t_tmrw_18g"] != ctx["t_tmrw_sr"]:
                            matched = True
                            shraddha_shift_note = "Tithi presides for < 18 ghadis on next day — shifted to previous day; consult Purohit for final date."
                        else:
                            # Also handle Kshaya Shraddha tithi (starts after today's sunrise and ends before tomorrow's sunrise)
                            mid_masa = ctx["m_mid_purn"] if obs_system == "purnimanta" else ctx["m_mid_ama"]
                            if (
                                ctx["t_mid"] != t_sunrise
                                and ctx["t_mid"] != ctx["t_tmrw_sr"]
                                and obs_masa == mid_masa
                                and obs_paksha == ctx["p_mid"]
                                and obs_tithi == ctx["t_mid_en"]
                            ):
                                matched = True
                                shraddha_shift_note = "Shraddha tithi is Kshaya (< 18 ghadis on next day) — shifted to previous day; consult Purohit for final date."

            if matched:
                anniversary_display = ""
                g_year = obs.get("gregorian_year", None)
                if g_year is not None and str(g_year).strip() != "":
                    calc_year = int(astro_data["date"].split("-")[2])
                    anniversary = calc_year - int(g_year)
                    if anniversary > 0:
                        if lang == "sa":
                            ordinal = f"{anniversary}-तमः"
                        elif lang == "kn":
                            ordinal = f"{anniversary}ನೇ"
                        else:
                            if 11 <= (anniversary % 100) <= 13:
                                suffix = "th"
                            else:
                                suffix = {1: "st", 2: "nd", 3: "rd"}.get(anniversary % 10, "th")
                            ordinal = f"{anniversary}{suffix}"

                        name_lower = obs.get("name", "").lower()
                        has_special = any(x in name_lower for x in
                                         ["birthday", "janmadin", "jayanti"])
                        if has_special:
                            anniversary_display = f"{ordinal} {obs.get('name', '')}"
                        else:
                            ann_word = "वार्षिकम्" if lang == "sa" else (
                                "ವಾರ್ಷಿಕೋತ್ಸವ" if lang == "kn" else (
                                    "Varṣagāṇṭhaḥ" if lang == "iast" else "Anniversary"))
                            anniversary_display = f"{ordinal} {ann_word}"

                obs_list_id = (obs.get("list_id") or "custom").strip().lower()
                list_meta = KalaKosha.FESTIVAL_LIST_META.get(obs_list_id)
                legacy_k = {"sa": "devanagari", "kn": "kannada"}.get(lang, lang)
                if list_meta:
                    list_label = obs.get(f"list_name_{lang}") or obs.get(f"list_name_{legacy_k}") or KalaI18n.pick(list_meta, lang, f"FESTIVAL_LIST_META.{obs_list_id}")
                else:
                    list_label = obs.get(f"list_name_{lang}") or obs.get(f"list_name_{legacy_k}") or obs.get("list_name") or obs_list_id.replace("_", " ").title()
                list_color = obs.get("color") or (list_meta.get("color", "#e91e63") if list_meta else "#e91e63")
                notes = obs.get(f"notes_{lang}") or obs.get(f"notes_{legacy_k}") or obs.get("notes") or ""
                if shraddha_shift_note:
                    if lang == "kn":
                        if "Sankranti fell on Monday" in shraddha_shift_note:
                            shraddha_shift_note = "ಸಂಕ್ರಾಂತಿ ಸೋಮವಾರ ಬಂದಿರುವುದರಿಂದ ಮಂಗಳವಾರಕ್ಕೆ ಮುಂದೂಡಲಾಗಿದೆ."
                        elif "fell on Monday" in shraddha_shift_note:
                            shraddha_shift_note = f"{fd:02d}-{fm:02d} ಸೋಮವಾರ ಬಂದಿರುವುದರಿಂದ ಮಂಗಳವಾರಕ್ಕೆ ({greg_day:02d}-{greg_month:02d}) ಮುಂದೂಡಲಾಗಿದೆ."
                        else:
                            shraddha_shift_note = "ಮರುದಿನ ತಿಥಿ 18 ಘಳಿಗೆಗಿಂತ ಕಡಿಮೆ ಇರುವುದರಿಂದ ಹಿಂದಿನ ದಿನ ಆಚರಿಸಬೇಕು; ಅಂತಿಮ ದಿನಾಂಕಕ್ಕೆ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ."
                    elif lang == "sa":
                        if "Sankranti fell on Monday" in shraddha_shift_note:
                            shraddha_shift_note = "सङ्क्रान्तिः सोमवासरे पतित्वात् मङ्गलवासरे स्थानान्तरिता।"
                        elif "fell on Monday" in shraddha_shift_note:
                            shraddha_shift_note = f"{fd:02d}-{fm:02d} सोमवासरे पतित्वात् मङ्गलवासरे ({greg_day:02d}-{greg_month:02d}) स्थानान्तरितम्।"
                        else:
                            shraddha_shift_note = "अग्रिमे दिने तिथिः १८ घटीभ्यः न्यूना अतः पूर्वस्मिन् दिने स्थानान्तरिता; अन्तिमतिथये पुरोहितं पृच्छतु।"
                    desc = f"{shraddha_shift_note} ({notes})" if notes else shraddha_shift_note
                else:
                    desc = notes if notes else f"{list_label}: Recurring lunar observance ({obs_system.capitalize()} system)."

                tithi_label_val = obs.get(f"tithi_label_{lang}") or obs.get(f"tithi_label_{legacy_k}") or obs.get("tithi_label") or ""
                if match_type == "adhika_masa" and not tithi_label_val:
                    masa_suffix = "ಮಾಸ" if lang == "kn" else ("मासः" if lang == "sa" else ("Māsaḥ" if lang == "iast" else "Masa"))
                    tithi_label_val = f"{astro_data.get('masa', '')} {masa_suffix}".strip()
                obs_name = obs.get(f"name_{lang}") or obs.get(f"name_{legacy_k}") or _localize_custom_obs_name(obs.get("name", "My Tithi"), lang)
                festivals.append({
                    "name": obs_name,
                    "type": list_label,
                    "color": list_color,
                    "priority": 7 if obs_list_id == else 6,
                    "description": desc,
                    "rule": "Shraddha 18-Ghadi Rule (Shifted)" if shraddha_shift_note else ("Shraddha 18-Ghadi Rule" if is_shraddha else "Custom Lunar Match"),
                    "notify": "normal",
                    "list_id": obs_list_id,
                    "list_name": list_label,
                    "private": obs_list_id == "private" or bool(obs.get("private", False)),
                    "anniversary_display": anniversary_display,
                    "undated": bool(obs.get("undated", False)),
                    "tithi_label": tithi_label_val,
                })

    for f in festivals:
        lid = f.get("list_id")
        if not lid or lid == "common":
            lid = classify_common_list_id(f.get("type", ""))
            f["list_id"] = lid
        lm = KalaKosha.FESTIVAL_LIST_META.get(lid, KalaKosha.FESTIVAL_LIST_META["common_festivals"])
        if "list_name" not in f or f.get("list_name") == KalaKosha.FESTIVAL_LIST_META["common"].get(lang):
            f["list_name"] = KalaI18n.pick(lm, lang, f"FESTIVAL_LIST_META.{lid}")

    festivals.sort(key=lambda x: x["priority"], reverse=True)
    return festivals


def calculate_festivals(astro_data: dict, tz: float,
                        custom_observances=None,
                        festival_rule: str = "vaishnava",
                        lang: str = "en") -> list:
    lang = KalaI18n.normalize_lang(lang)
    """Top-level festival list for a panchanga record.

    When the day contains a kshaya (skipped) tithi, the solver runs a
    second time with the skipped tithi as the active one and merges any
    additional festivals that surface.
    """
    t_kshaya = astro_data.get("tithi_kshaya_idx")
    has_kshaya = (t_kshaya is not None) or astro_data.get("is_tithi_2_kshaya", False)
    if t_kshaya is None:
        t_kshaya = astro_data.get("tithi_2_idx")

    astro_data_copy = dict(astro_data)
    astro_data_copy["is_tithi_2_kshaya"] = False

    festivals = _calculate_festivals_internal(
        astro_data_copy, tz, custom_observances, festival_rule, lang)

    if has_kshaya and t_kshaya is not None:
        astro_data_kshaya = dict(astro_data_copy)
        astro_data_kshaya["tithi_idx"] = t_kshaya
        astro_data_kshaya["is_krishna_paksha"] = (t_kshaya >= 15)
        # Advance jd_calc to midday so a Kshaya Shukla Pratipada resolves to the new lunar month
        astro_data_kshaya["jd_calc"] = (astro_data["sunrise_jd"] + astro_data["sunset_jd"]) / 2.0
        kshaya_fests = _calculate_festivals_internal(
            astro_data_kshaya, tz, custom_observances, festival_rule, lang)

        existing_names = {f["name"] for f in festivals}
        kshaya_msg = (
            "ಕ್ಷಯ ತಿಥಿ — ಸೂರ್ಯೋದಯಕ್ಕೆ ಇಲ್ಲ. *ಅಂತಿಮ ದಿನಾಂಕಕ್ಕೆ ಪುರೋಹಿತರನ್ನು ಸಂಪರ್ಕಿಸಿ."
            if lang == "kn"
            else (
                "क्षयतिथिः — सूर्योदये लुप्ता। *अन्तिमतिथये पुरोहितं पृच्छतु।"
                if lang == "sa"
                else "Kshaya tithi — omitted at sunrise. *Consult Purohit for final date."
            )
        )
        for f in kshaya_fests:
            if f["name"] not in existing_names:
                f_copy = dict(f)
                prev_desc = f_copy.get("description", "")
                if prev_desc and "Recurring lunar observance" not in prev_desc:
                    f_copy["description"] = f"{kshaya_msg} ({prev_desc})"
                else:
                    f_copy["description"] = kshaya_msg
                festivals.append(f_copy)

    for f in festivals:
        lid = f.get("list_id")
        if not lid or lid == "common":
            lid = classify_common_list_id(f.get("type", ""))
            f["list_id"] = lid
        lm = KalaKosha.FESTIVAL_LIST_META.get(lid, KalaKosha.FESTIVAL_LIST_META["common_festivals"])
        if "list_name" not in f or f.get("list_name") == KalaKosha.FESTIVAL_LIST_META["common"].get(lang):
            f["list_name"] = KalaI18n.pick(lm, lang, f"FESTIVAL_LIST_META.{lid}")

    festivals.sort(key=lambda x: x["priority"], reverse=True)
    return festivals


# ---------------------------------------------------------------------------
# Reminder evaluation
# ---------------------------------------------------------------------------

def evaluate_reminders(astro_data: dict, festivals: list, reminders: list,
                       lang: str = "en") -> list:
    """Evaluate user reminders against today's panchanga + festivals."""
    matched = []
    if not reminders:
        return matched

    tithi_1 = astro_data.get("tithi_1", "")
    tithi_2 = astro_data.get("tithi_2", "")
    tithi_active = astro_data.get("tithi", "")

    paksha = astro_data.get("paksha", "")
    masa = astro_data.get("masa", "")

    nakshatra_1 = astro_data.get("nakshatra_1", "")
    nakshatra_2 = astro_data.get("nakshatra_2", "")
    nakshatra_active = astro_data.get("nakshatra", "")

    vaara = astro_data.get("vaara", "")

    today_tithis = {t for t in [tithi_1, tithi_2, tithi_active] if t and t != "--"}
    today_nakshatras = {n for n in [nakshatra_1, nakshatra_2, nakshatra_active] if n and n != "--"}

    has_sankranti = any(
        f.get("type") == "Sankranti" or "sankranti" in f.get("name", "").lower()
        for f in festivals)

    for r in reminders:
        if not r.get("enabled", True):
            continue

        r_type = r.get("type", "")
        params = r.get("params", {})
        is_match = False

        if r_type == "tithi":
            r_tithi = params.get("tithi", "")
            if r_tithi in today_tithis:
                is_match = True

        elif r_type == "paksha_tithi":
            r_paksha = params.get("paksha", "")
            r_tithi = params.get("tithi", "")
            if r_paksha == paksha and r_tithi in today_tithis:
                is_match = True

        elif r_type == "masa_paksha_tithi":
            r_masa = params.get("masa", "")
            r_paksha = params.get("paksha", "")
            r_tithi = params.get("tithi", "")
            if r_masa == masa and r_paksha == paksha and r_tithi in today_tithis:
                is_match = True

        elif r_type == "nakshatra":
            r_nakshatra = params.get("nakshatra", "")
            if r_nakshatra in today_nakshatras:
                is_match = True

        elif r_type == "vara_tithi":
            r_vara = params.get("vara", "")
            r_tithi = params.get("tithi", "")
            if r_vara == vaara and r_tithi in today_tithis:
                is_match = True

        elif r_type == "sankranti":
            if has_sankranti:
                is_match = True

        elif r_type == "festival":
            r_fest = params.get("festival_name", "").lower().strip()
            for f in festivals:
                if r_fest == f.get("name", "").lower().strip():
                    is_match = True
                    break

        if is_match:
            matched.append(r)

    return matched