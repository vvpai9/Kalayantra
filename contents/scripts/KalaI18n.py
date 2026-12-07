#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KalaI18n — Authoritative Central Localisation Module for Kalayantra.

Standard internal language identifiers:
  - "en"   : English
  - "iast" : IAST (International Alphabet of Sanskrit Transliteration)
  - "sa"   : Sanskrit (Devanagari script)
  - "kn"   : Kannada

Legacy identifiers ("devanagari", "kannada") are migrated at configuration/input
boundaries via normalize_lang(), never used internally, and silent cross-language
fallbacks are prohibited.
"""

import json
import logging
import os

logger = logging.getLogger("KalaI18n")

SUPPORTED_LANGS = ("en", "iast", "sa", "kn")
_LEGACY_MAP = {
    "en": "en",
    "english": "en",
    "iast": "iast",
    "sa": "sa",
    "sanskrit": "sa",
    "devanagari": "sa",
    "kn": "kn",
    "kannada": "kn",
}

_TRANSLATIONS_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "i18n", "translations.json")
)

_CACHE = None


def load_translations(force_reload: bool = False) -> dict:
    global _CACHE
    if _CACHE is None or force_reload:
        with open(_TRANSLATIONS_PATH, "r", encoding="utf-8") as f:
            _CACHE = json.load(f)
    return _CACHE


def normalize_lang(lang: str | None, strict: bool = False) -> str:
    """Normalize and migrate legacy language identifiers to (en, iast, sa, kn)."""
    if lang is None:
        if strict:
            raise ValueError("Language identifier cannot be None")
        return "en"
    raw = str(lang).strip().lower()
    if raw in _LEGACY_MAP:
        mapped = _LEGACY_MAP[raw]
        if raw != mapped:
            logger.debug("Migrated legacy language identifier %r -> %r", raw, mapped)
        return mapped
    if strict:
        raise ValueError(f"Unsupported language identifier: {lang!r}. Expected one of {SUPPORTED_LANGS}.")
    raise ValueError(f"Unsupported language identifier: {lang!r}. Expected one of {SUPPORTED_LANGS}.")


def tr(key: str, lang: str = "en", strict: bool = False) -> str:
    """Strict dotted-key lookup in contents/i18n/translations.json.

    Never silently falls back to English or IAST if a translation is missing.
    """
    norm = normalize_lang(lang, strict=True)
    data = load_translations()
    node = data
    for part in key.split("."):
        if not isinstance(node, dict) or part not in node:
            msg = f"Missing translation key: {key!r}"
            if strict:
                raise KeyError(msg)
            logger.error(msg)
            return f"[MISSING_KEY:{norm}:{key}]"
        node = node[part]
    if not isinstance(node, dict) or norm not in node or not str(node[norm]).strip():
        msg = f"Missing translation for lang={norm!r} at key={key!r}"
        if strict:
            raise KeyError(msg)
        logger.error(msg)
        return f"[MISSING:{norm}:{key}]"
    return str(node[norm])


def pick(mapping: dict, lang: str, context: str = "", strict: bool = False) -> str:
    """Strict lookup on a dict keyed by (en, iast, sa, kn).

    Accepts legacy 'devanagari'/'kannada' keys on external dicts only if 'sa'/'kn'
    is absent during migration, otherwise reports missing translation instead of
    silently returning English.
    """
    norm = normalize_lang(lang, strict=True)
    if not isinstance(mapping, dict):
        raise TypeError(f"Expected dict for translation lookup ({context}), got {type(mapping).__name__}")
    val = mapping.get(norm)
    if val is None and norm == "sa":
        val = mapping.get("devanagari")
    elif val is None and norm == "kn":
        val = mapping.get("kannada")
    if val is None or (isinstance(val, str) and not val.strip()):
        msg = f"Missing {norm!r} translation in {context or 'mapping'}"
        if strict:
            raise KeyError(msg)
        logger.error(msg)
        return f"[MISSING:{norm}:{context or 'item'}]"
    return val


def validate_translations() -> list[str]:
    """Validate completeness and script hygiene of translations.json across all 4 languages."""
    data = load_translations(force_reload=True)
    errors: list[str] = []

    def _walk(node: dict, prefix: str):
        if any(isinstance(node.get(k), str) for k in SUPPORTED_LANGS):
            for lang in SUPPORTED_LANGS:
                val = node.get(lang)
                if not isinstance(val, str) or not val.strip():
                    errors.append(f"{prefix}.{lang}: missing or empty")
                    continue
                if lang in ("en", "iast"):
                    if any("\u0900" <= ch <= "\u097f" or "\u0c80" <= ch <= "\u0cff" for ch in val):
                        errors.append(f"{prefix}.{lang}: contains non-Latin script ({val!r})")
                elif lang == "sa":
                    if any("\u0c80" <= ch <= "\u0cff" for ch in val):
                        errors.append(f"{prefix}.sa: contains Kannada script ({val!r})")
                elif lang == "kn":
                    if any("\u0900" <= ch <= "\u097f" for ch in val):
                        errors.append(f"{prefix}.kn: contains Devanagari script ({val!r})")
            return
        for k, v in node.items():
            if isinstance(v, dict):
                _walk(v, f"{prefix}.{k}" if prefix else k)

    _walk(data, "")
    return errors
