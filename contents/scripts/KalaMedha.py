# -*- coding: utf-8 -*-
"""
KalaMedha — the offline AI reading layer over KalaBodha's evidence graph.

KalaMedha turns the structured, evidence-backed conclusions produced by
KalaBodha (conclusion → factors → rule → source) into:

    1. A deterministic rule-based **narrative** (a natural-language chart
       reading), a per-graha **strength/weakness ranking** with reasons, and
       an **intent-driven Q&A** ("Where is Shani?", "Why is Guru strong?",
       "Which yogas are present?", "What does Mangala aspect?", …).
    2. An **optional LLM hook**: a pluggable provider (a bundled Ollama HTTP
       provider is included) that can re-write the same evidence into a fluent
       reading.  The hook is always optional — if no provider is reachable the
       deterministic engine serves the reply, so KalaMedha stays fully offline
       and dependency-free by default.

Like KalaBodha, KalaMedha never invents astronomical facts: every sentence is
derived from the chart + evidence that KalaBodha computed from it.

Public API surface (used by KalaSetu, CLI, and tests):

    medha_analysis(kundali, lang='en')          → narrative + strengths +
                                                    weaknesses + answers
    answer_question(question, kundali, lang='en')
    strengths_weaknesses(kundali, lang='en')
    generate_narrative(bodha, lang='en')        → narrative dict
    generate_prediction(birth_dt..., lang='en') → this-chart read via rule engine
    # optional LLM hook
    register_provider(name, factory)
    llm_available(provider='ollama', timeout=0.5) -> bool
    query_llm(system, prompt, provider='ollama', timeout=120) -> str  (raises on failure)
"""

from __future__ import annotations

import json
import re
import urllib.request

import KalaKosha
import KalaBodha
import KalaI18n


# ---------------------------------------------------------------------------
#  LLM hook: pluggable, always optional
# ---------------------------------------------------------------------------

_LLM_PROVIDERS = {}


class LLMUnavailableError(RuntimeError):
    """Raised when an LLM provider is not configured or not reachable."""


def register_provider(name: str, factory):
    """Register a provider factory: ``callable() -> callable(system, prompt) -> str``."""
    _LLM_PROVIDERS[name.lower()] = factory


def llm_available(provider: str = "ollama", timeout: float = 0.5) -> bool:
    """True if the named provider is registered AND currently reachable.

    Lightweight: pings the provider endpoint (only outcomes matter, so this is
    cheap for a local Ollama instance on 127.0.0.1)."""
    factory = _LLM_PROVIDERS.get(provider.lower())
    if factory is None:
        return False
    try:
        _LLM_PROVIDERS[provider.lower()] = factory
        test = factory()
        return _provider_ok(test, timeout)
    except Exception:
        return False


def _provider_ok(provider, timeout: float) -> bool:
    try:
        req = urllib.request.Request(
            provider.ping_url,
            method="HEAD",
        )
        with urllib.request.urlopen(req, timeout=timeout) as _r:
            return True
    except Exception:
        try:
            with urllib.request.urlopen(provider.ping_url, timeout=timeout) as _r:
                return True
        except Exception:
            return False


def query_llm(system: str, prompt: str, provider: str = "ollama",
              timeout: int = 120) -> str:
    """Send *system* + *prompt* to the provider and return generated text.

    Raises :class:`LLMUnavailableError` if the provider is missing/offline, or
    the provider raises on failure.  Callers should fall back to the rule
    engine on this exception."""
    factory = _LLM_PROVIDERS.get(provider.lower())
    if factory is None:
        raise LLMUnavailableError(f"no LLM provider '{provider}' registered")
    try:
        p = factory()
    except Exception as e:
        raise LLMUnavailableError(f"could not start provider '{provider}': {e}")
    try:
        return p.generate(system, prompt, timeout=timeout)
    except Exception as e:
        raise LLMUnavailableError(f"provider '{provider}' failed: {e}")


class OllamaProvider:
    """Minimal OpenAI-compatible /api/chat client for a local Ollama server."""

    DEFAULT_MODEL = "llama3.1"

    def __init__(self, base_url="http://127.0.0.1:11434", model=None):
        self.base_url = base_url.rstrip("/")
        self.model = model or self.DEFAULT_MODEL

    @property
    def ping_url(self):
        return f"{self.base_url}/api/tags"

    def generate(self, system: str, prompt: str, timeout: int = 120) -> str:
        payload = json.dumps({
            "model": self.model,
            "stream": False,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        }).encode("utf-8")
        req = urllib.request.Request(
            f"{self.base_url}/api/chat",
            data=payload,
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = json.loads(r.read().decode("utf-8"))
        return (body.get("message") or {}).get("content", "").strip()


register_provider("ollama", lambda: OllamaProvider())


# ---------------------------------------------------------------------------
#  Deterministic rule engine
# ---------------------------------------------------------------------------

_INTENT_RE = {
    "where": re.compile(r"\b(where|position|located|place(d)?|situated)\b", re.I),
    "rashi": re.compile(r"\b(rashi|rasi|sign|zodiac)\b", re.I),
    "bhava": re.compile(r"\b(bhava|house|bhav|ascendant)\b", re.I),
    "strong": re.compile(r"\b(strong|powerful|prominent|benefic|boon|good)\b", re.I),
    "weak": re.compile(r"\b(weak|debilitated|neecha|afflicted|malefic|bad|problem)\b", re.I),
    "aspect": re.compile(r"\b(aspect|drishti|dristi|see(ing)?|view)\b", re.I),
    "yoga": re.compile(r"\b(yoga|yog|combination|rajayoga|result)\b", re.I),
    "dasha": re.compile(r"\b(dasha|dasa|period|mahadasha|timing|lifespan)\b", re.I),
    "motion": re.compile(r"\b(retrograde|vakri|direct|maargi|combust|asta)\b", re.I),
    "varga": re.compile(r"\b(varga|navamsa|divisional|d9|d-?1)\b", re.I),
    "nakshatra": re.compile(r"\b(nakshatra|nakshastra|naksatra|nakshatram|star)\b", re.I),
    "lagna": re.compile(r"\b(lagna|ascendant|lagan|rising)\b", re.I),
    "describe": re.compile(r"\b(tell me about|describe|explain|about|read(ing)?|character|personality)\b", re.I),
    "karaka": re.compile(r"\b(karaka|karak|significator|natural signific)\b", re.I),
    "ashtakavarga": re.compile(r"\b(ashtakavarga|sarvashtakavarga|bhinnashtakavarga|bindu|bindus|sav|bav)\b", re.I),
    "overview": re.compile(r"\b(overview|summary|general|chart as a whole)\b", re.I),
}

_GRAPHAS_KEYWORDS = [
    "surya", "sun",                  # 0
    "chandra", "moon",               # 1
    "mangala", "mars", "kuja",        # 2
    "budha", "mercury",               # 3
    "guru", "jupiter", "brihaspati",  # 4
    "shukra", "venus",                # 5
    "shani", "saturn",                # 6
    "rahu", "north node", "ketu",     # 7, 8 special-cased below
]
_GRAPHAS_LOOKUP = {
    "surya": 0, "sun": 0, "aditya": 0,
    "chandra": 1, "moon": 1, "soma": 1, "candra": 1,
    "mangala": 2, "mars": 2, "kuja": 2, "mangal": 2,
    "budha": 3, "mercury": 3, "bodha": 3,
    "guru": 4, "jupiter": 4, "brihaspati": 4, "brhaspati": 4, "upiter": 4,
    "shukra": 5, "venus": 5, "sukra": 5,
    "shani": 6, "saturn": 6, "sani": 6,
    "rahu": 7, "north node": 7,
    "ketu": 8, "south node": 8,
}
_GRAHAS_LOOKUP = _GRAPHAS_LOOKUP


def _planet_match(question: str) -> int | None:
    ql = re.sub(r"[^a-z ]", " ", question.lower())
    ql = re.sub(r"\s+", " ", ql)
    for token, idx in _GRAPHAS_LOOKUP.items():
        if re.search(rf"\b{re.escape(token)}\b", ql):
            return idx
    return None


def _dignity_score(dignity_code: str | None) -> float:
    table = {
        "exalted": 5.0,
        "moolatrikona": 4.0,
        "own sign": 4.0,
        "friendly sign": 2.0,
        "neutral sign": 0.0,
        "enemy sign": -2.0,
        "debilitated": -4.0,
        None: 0.0,
        "none": 0.0,
    }
    return table.get(str(dignity_code).lower() if dignity_code else None, 0.0)


_HOUSE_VALUE = {
    1: 4, 4: 4, 5: 4, 7: 4, 9: 3, 10: 4,   # kendra (1,4,7,10) + trikona (1,5,9) + 10th
    2: 1, 3: -1,                              # 2nd dhana mildly good, 3rd parakrama minor
    6: -2, 8: -3, 12: -2,                     # dusthana
    11: 2,                                    # labha
}


def _house_score(house: int | None) -> float:
    if house is None:
        return 0.0
    return float(_HOUSE_VALUE.get(int(house), 0))


_KARAKA = {
    0: "Aatma", 1: "Manas (mind)", 2: "Bhrātr (courage)", 3: "Vidyā (speech/wisdom)",
    4: "Dharma (fortune)", 5: "Kāma (pleasures)", 6: "Karma (discipline)",
    7: "Upāya/tantra", 8: "Moksha",
}


def _status_names(statuses: list) -> list:
    return [s.get("name", "") for s in statuses]


def strengths_weaknesses(kundali: dict, lang: str = "en") -> dict:
    """Rank the nine grahas on an explainable, rule-based strength score.

    Score = dignity + house value + kendra/trikona from Chandra + Vargottama +
    retrogression (slightly polarizing) + participation in KalaBodha yogas."""
    lang = KalaI18n.normalize_lang(lang)
    bodha = KalaBodha.analyze_chart(kundali, lang)
    ctx_build = _bodha_context(bodha, kundali)
    planets = {}
    for p in (kundali.get("planets", {}) or {}).values():
        idx = p.get("idx")
        if idx is not None:
            planets[int(idx)] = p

    yogas = bodha.get("yogas", [])
    moon_house_map = {}
    moon_rashi = planets.get(1, {}).get("rashi")

    scores = {}
    reasons = {}
    for idx in range(9):
        p = planets.get(idx, {})
        rashi = p.get("rashi")
        name = KalaKosha.GRAHAS[lang][idx]
        if rashi is None:
            continue
        house = p.get("house")
        score = _dignity_score(p.get("dignity_code"))
        why = []

        if p.get("is_vargottam"):
            score += 1.5
            why.append(KalaI18n.pick({
                "en": "Vargottama (same rashi in D1 and D9)",
                "iast": "Vargottamaḥ (D1-D9 samāna-rāśiḥ)",
                "sa": "वर्गोत्तमः (D1-D9 समानराशिः)",
                "kn": "ವರ್ಗೋತ್ತಮ (D1 ಮತ್ತು D9 ರಲ್ಲಿ ಒಂದೇ ರಾಶಿ)",
            }, lang, "sw.vargottama"))

        if p.get("retrograde"):
            score += 0.5
            why.append(KalaI18n.pick({
                "en": "Vakri — retrograde (often intensifies the graha)",
                "iast": "Vakrī (tīvra-phala-pradaḥ)",
                "sa": "वक्री (तीव्रफलप्रदः)",
                "kn": "ವಕ್ರೀ — ಹಿಮ್ಮುಖ ಗತಿ (ಪ್ರಭಾವ ತೀವ್ರ)",
            }, lang, "sw.vakri"))

        if p.get("combust"):
            score -= 1.0
            why.append(KalaI18n.pick({
                "en": "Asta — combust near the Sun",
                "iast": "Astangataḥ (Sūrya-samīpe)",
                "sa": "अस्तङ्गतः (सूर्यसमीपे)",
                "kn": "ಅಸ್ತ — ಸೂರ್ಯನ ಸಮೀಪದಲ್ಲಿ ಅಸ್ತಂಗತ",
            }, lang, "sw.combust"))
        elif p.get("asta"):
            score -= 1.0
            why.append(KalaI18n.pick({
                "en": "Asta",
                "iast": "Astaḥ",
                "sa": "अस्तः",
                "kn": "ಅಸ್ತ",
            }, lang, "sw.asta"))

        hs = _house_score(house)
        if hs:
            score += hs
            if hs > 0:
                why.append(KalaI18n.pick({
                    "en": f"{house}th house from Lagna",
                    "iast": f"Lagnāt {house}-bhāve",
                    "sa": f"लग्नात् {house}-भावे",
                    "kn": f"ಲಗ್ನದಿಂದ {house}ನೇ ಭಾವದಲ್ಲಿ",
                }, lang, "sw.house_pos"))
            else:
                why.append(KalaI18n.pick({
                    "en": f"{house}th house from Lagna (dusthana)",
                    "iast": f"Lagnāt {house}-bhāve (dusthānam)",
                    "sa": f"लग्नात् {house}-भावे (दुःस्थानम्)",
                    "kn": f"ಲಗ್ನದಿಂದ {house}ನೇ ಭಾವದಲ್ಲಿ (ದುಸ್ಥಾನ)",
                }, lang, "sw.house_neg"))

        if moon_rashi is not None:
            from_moon = (int(rashi) - int(moon_rashi)) % 12 + 1
            if from_moon in (1, 4, 5, 7, 9, 10):
                score += 2.0
                why.append(KalaI18n.pick({
                    "en": f"{from_moon}th from Chandra (kendra/trikona)",
                    "iast": f"Candrāt {from_moon}-bhāve (kendra/trikoṇam)",
                    "sa": f"चन्द्रात् {from_moon}-भावे (केन्द्र/त्रिकोणम्)",
                    "kn": f"ಚಂದ್ರನಿಂದ {from_moon}ನೇ ಭಾವದಲ್ಲಿ (ಕೇಂದ್ರ/ತ್ರಿಕೋಣ)",
                }, lang, "sw.moon_kt"))

        # Yogas (KalaBodha already verified them with evidence)
        for y in yogas:
            if idx in y.get("participants", []):
                w = y.get("strength", 1)
                score += min(w, 3) * 0.75
                why.append(y.get("name", ""))

        scores[idx] = round(score, 2)
        reasons[idx] = why

    ranked = sorted((i for i in scores), key=lambda i: scores[i], reverse=True)
    return {
        "rankings": [{
            "idx": i,
            "name": KalaKosha.GRAHAS[lang][i],
            "score": scores[i],
            "reasons": reasons.get(i, []),
            "house": planets.get(i, {}).get("house"),
            "rashi_name": KalaKosha.RASIS[lang][planets.get(i, {}).get("rashi")]
                          if planets.get(i, {}).get("rashi") is not None else None,
        } for i in ranked],
        "strongest": ranked[0] if ranked else None,
        "strongest_name": KalaKosha.GRAHAS[lang][ranked[0]] if ranked else None,
        "weakest": ranked[-1] if ranked else None,
        "weakest_name": KalaKosha.GRAHAS[lang][ranked[-1]] if ranked else None,
        "yoga_count": len(yogas),
        "yogas": [y.get("name") for y in yogas],
    }


def _bodha_context(bodha: dict, kundali: dict) -> dict:
    """Small context object exposing the pieces the narrative needs."""
    return {
        "bodha": bodha,
        "answers": bodha.get("answers", {}),
        "evidence": bodha.get("evidence", []),
        "yogas": bodha.get("yogas", []),
        "lagna": bodha.get("lagna", {}),
        "current_dasha": bodha.get("current_dasha", {}),
        "houses": bodha.get("houses", {}),
        "grahas": bodha.get("grahas", []),
    }


def generate_narrative(bodha: dict, kundali: dict | None = None, lang: str = "en") -> dict:
    """Build a deterministic, evidence-cited narrative from a KalaBodha dict."""
    ctx = _bodha_context(bodha, kundali)
    lang = _normalize_lang(bodha, lang)
    answers = ctx["answers"]
    yogas = ctx["yogas"]
    lagna = ctx["lagna"]
    dasha = ctx["current_dasha"]

    sections = {}

    if lagna.get("rashi_name"):
        lagna_line = KalaI18n.pick({
            "en": f"Lagna is {lagna['rashi_name']} (lord {lagna.get('lagnesh')}).",
            "iast": f"Lagnaṁ {lagna['rashi_name']} (lagneśaḥ {lagna.get('lagnesh')}).",
            "sa": f"लग्नं {lagna['rashi_name']} (लग्नेशः {lagna.get('lagnesh')})।",
            "kn": f"ಲಗ್ನ {lagna['rashi_name']} (ಲಗ್ನಾಧಿಪತಿ {lagna.get('lagnesh')}).",
        }, lang, "compose.lagna")
    else:
        lagna_line = KalaI18n.pick({
            "en": "Lagna could not be determined.",
            "iast": "Lagnaṁ na nirṇītam.",
            "sa": "लग्नं न निर्णीतम्।",
            "kn": "ಲಗ್ನವನ್ನು ನಿರ್ಧರಿಸಲಾಗಲಿಲ್ಲ.",
        }, lang, "compose.no_lagna")
    sections["lagna"] = lagna_line

    graha_lines = []
    for fs in ctx["grahas"]:
        name = fs.get("name", "--")
        r = fs.get("rashi", {}).get("name")
        h = fs.get("bhava", {}).get("house")
        if h is None and r is None:
            continue
        parts = [name]
        if r:
            parts.append(KalaI18n.pick({
                "en": f"in {r}",
                "iast": f"{r}-rāśau",
                "sa": f"{r}-राशौ",
                "kn": f"{r} ರಾಶಿಯಲ್ಲಿ",
            }, lang, "compose.in_rashi"))
        if h:
            parts.append(KalaI18n.pick({
                "en": f"({h}th house)",
                "iast": f"({h}-bhāve)",
                "sa": f"({h}-भावे)",
                "kn": f"({h}ನೇ ಭಾವ)",
            }, lang, "compose.in_house"))
        dignity = fs.get("dignity", {}).get("label")
        if dignity:
            parts.append(f"· {dignity}")
        st = fs.get("status", [])
        if st and not all(s in ("Maargi",) for s in st):
            notable = [s for s in st if s != "Maargi"]
            if notable:
                parts.append(f"· {'/'.join(notable)}")
        graha_lines.append(" ".join(parts))
    sections["grahas"] = graha_lines

    yoga_lines = []
    for y in yogas:
        line = f"{y['name']}: {y.get('interpretation', y.get('condition', ''))}"
        if y.get("source"):
            line += f" ({y['source']})"
        yoga_lines.append(line)
    sections["yogas"] = yoga_lines

    if dasha.get("mahadasha"):
        md = f"{dasha['mahadasha']}"
        ad = dasha.get("antardasha") or "—"
        pd = dasha.get("pratyantardasha") or "—"
        dasha_line = KalaI18n.pick({
            "en": f"Currently running {md} Mahadasha with {ad} Antardasha and {pd} Pratyantardasha.",
            "iast": f"Vartamānā daśā: {md} Mahādaśā, {ad} Antardaśā, {pd} Pratyantardaśā.",
            "sa": f"वर्तमाना दशा: {md} महादशा, {ad} अन्तर्दशा, {pd} प्रत्यन्तर्दशा।",
            "kn": f"ಪ್ರಸ್ತುತ ದಶಾ: {md} ಮಹಾದಶಾ, {ad} ಅಂತರ್ದಶಾ, {pd} ಪ್ರತ್ಯಂತರ್ದಶಾ.",
        }, lang, "compose.dasha")
    else:
        dasha_line = KalaI18n.pick({
            "en": "Dasha periods could not be derived.",
            "iast": "Daśā-kālāḥ na prāptāḥ.",
            "sa": "दशाकालाः न प्राप्ताः।",
            "kn": "ದಶಾ ಅವಧಿಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲಾಗಲಿಲ್ಲ.",
        }, lang, "compose.no_dasha")
    sections["dasha"] = dasha_line

    # Pull a few strong pieces of evidence into a short "notable" list
    notable = []
    seen = set()
    for e in ctx["evidence"]:
        stmt = e.get("statement", "")
        if not stmt or stmt in seen:
            continue
        seen.add(stmt)
        notable.append(stmt)
        if len(notable) >= 10:
            break
    sections["notable_evidence"] = notable

    return sections


def _normalize_lang(bodha: dict, lang: str) -> str:
    meta_lang = (bodha.get("meta", {}) or {}).get("lang")
    raw = lang or meta_lang or "en"
    return KalaI18n.normalize_lang(raw)


def _answer_key_for(idx: int) -> str:
    return KalaKosha.GRAHAS["en"][idx]


def answer_question(question: str, kundali: dict, lang: str = "en") -> dict:
    """Route a natural-language question to a deterministic, evidence-based answer."""
    lang = KalaI18n.normalize_lang(lang)
    bodha = KalaBodha.analyze_chart(kundali, lang)
    answers = bodha.get("answers", {})
    planets = {}
    for p in (kundali.get("planets", {}) or {}).values():
        if p.get("idx") is not None:
            planets[int(p["idx"])] = p

    idx = _planet_match(question)
    key = _answer_key_for(idx) if idx is not None else None
    graha_name = KalaKosha.GRAHAS[lang][idx] if idx is not None else None

    intents = [k for k, rx in _INTENT_RE.items() if rx.search(question)]

    if not intents:
        intents = ["overview"]

    if "lagna" in intents and idx is None:
        return _answer_overview(bodha, answers, intents, lang, "Lagna")
    if "overview" in intents and idx is None:
        return _answer_overview(bodha, answers, intents, lang, None)

    if idx is None and "ashtakavarga" in intents:
        av = kundali.get("ashtakavarga") or {}
        sav = av.get("sav") or []
        if len(sav) == 12:
            best_r = max(range(12), key=lambda r: sav[r])
            worst_r = min(range(12), key=lambda r: sav[r])
            best_name = KalaKosha.RASIS[lang][best_r]
            worst_name = KalaKosha.RASIS[lang][worst_r]
            return {
                "question": question,
                "intent": "ashtakavarga",
                "graha": None,
                "answer": KalaI18n.pick({
                    "en": f"Sarvashtakavarga total is {sum(sav)} bindus. Strongest rashi: {best_name} ({sav[best_r]} bindus); lowest: {worst_name} ({sav[worst_r]} bindus).",
                    "iast": f"Sarvāṣṭakavarga-yogaḥ {sum(sav)} bindavaḥ. Baliṣṭha-rāśiḥ: {best_name} ({sav[best_r]}); nyūnaḥ: {worst_name} ({sav[worst_r]}).",
                    "sa": f"सर्वाष्टकवर्गयोगः {sum(sav)} बिन्दवः। बलिष्ठराशिः: {best_name} ({sav[best_r]}); न्यूनः: {worst_name} ({sav[worst_r]})।",
                    "kn": f"ಸರ್ವಾಷ್ಟಕವರ್ಗ ಒಟ್ಟು {sum(sav)} ಬಿಂದುಗಳು. ಬಲಿಷ್ಠ ರಾಶಿ: {best_name} ({sav[best_r]}); ಕನಿಷ್ಠ: {worst_name} ({sav[worst_r]}).",
                }, lang, "medha.ashtakavarga"),
                "evidence": [{"statement": f"SAV={sav}", "rule": "Sarvashtakavarga (337 bindus)", "source": "KalaChakra"}],
            }
        return {
            "question": question,
            "intent": "ashtakavarga",
            "graha": None,
            "answer": KalaI18n.pick({
                "en": "Sarvashtakavarga totals 337 bindus across 12 rashis (signs with 28+ bindus support strong transits). Open the Ashtakavarga section in Kundali to view the full Bhinnashtakavarga & SAV grid.",
                "iast": "Sarvāṣṭakavarge dvādaśa-rāśiṣu 337 bindavaḥ bhavanti (28+ bindavaḥ śubhāḥ).",
                "sa": "सर्वाष्टकवर्गे द्वादशराशिषु ३३७ बिन्दवः भवन्ति (२८+ बिन्दवः शुभाः)।",
                "kn": "ಸರ್ವಾಷ್ಟಕವರ್ಗದಲ್ಲಿ 12 ರಾಶಿಗಳಲ್ಲಿ ಒಟ್ಟು 337 ಬಿಂದುಗಳಿರುತ್ತವೆ (28+ ಬಿಂದುಗಳು ಶುಭ).",
            }, lang, "medha.ashtakavarga_info"),
            "evidence": [{"statement": "337 SAV bindus", "rule": "Bṛhat Parāśara Horā Śāstra", "source": "KalaVidya"}],
        }

    if idx is None and "dasha" in intents:
        ans = answers.get("current dasha", {})
        md, ad, pd = ans.get("mahadasha", "—"), ans.get("antardasha", "—"), ans.get("pratyantardasha", "—")
        return {
            "question": question,
            "intent": "dasha",
            "graha": None,
            "answer": KalaI18n.pick({
                "en": f"Current dasha: {md} Mahadasha / {ad} Antardasha / {pd} Pratyantardasha.",
                "iast": f"Vartamānā daśā: {md} Mahādaśā / {ad} Antardaśā / {pd} Pratyantardaśā.",
                "sa": f"वर्तमाना दशा: {md} महादशा / {ad} अन्तर्दशा / {pd} प्रत्यन्तर्दशा।",
                "kn": f"ಪ್ರಸ್ತುತ ದಶಾ: {md} ಮಹಾದಶಾ / {ad} ಅಂತರ್ದಶಾ / {pd} ಪ್ರತ್ಯಂತರ್ದಶಾ.",
            }, lang, "medha.dasha"),
            "evidence": [{"statement": "from Vimshottari mahadasha timeline",
                          "rule": "Vimśottarī", "source": "KalaChakra"}],
        }

    if idx is None:
        return {
            "question": question,
            "intent": "unknown",
            "graha": None,
            "answer": KalaI18n.pick({
                "en": "I can answer about the nine grahas, lagna, yogas and the current dasha. Try 'Where is Shani?', 'Is Guru strong?' 'Which yogas are present?' or 'Tell me about Mangala'.",
                "iast": "Nava-graha-lagna-yoga-daśā-viṣaye praṣṭuṁ śakyate.",
                "sa": "नवग्रह-लग्न-योग-दशाविषये प्रष्टुं शक्यते।",
                "kn": "ನವಗ್ರಹಗಳು, ಲಗ್ನ, ಯೋಗಗಳು ಮತ್ತು ಪ್ರಸ್ತುತ ದಶೆಯ ಕುರಿತು ಕೇಳಬಹುದು.",
            }, lang, "medha.unknown"),
            "evidence": [],
        }

    fs = next((g for g in bodha.get("grahas", []) if g.get("index") == idx), None)
    p = planets.get(idx, {})
    rashi = p.get("rashi")
    house = p.get("house")

    answer_parts = []
    evidence = []

    if any(i in intents for i in ("where", "rashi", "bhava", "position")):
        if rashi is not None:
            rn = KalaKosha.RASIS[lang][rashi]
            answer_parts.append(KalaI18n.pick({
                "en": f"{graha_name} is in {rn}, the {house}th house.",
                "iast": f"{graha_name} {rn}-rāśau, {house}-bhāve sthitaḥ.",
                "sa": f"{graha_name} {rn}-राशौ, {house}-भावे स्थितः।",
                "kn": f"{graha_name} {rn} ರಾಶಿಯಲ್ಲಿ, {house}ನೇ ಭಾವದಲ್ಲಿದೆ.",
            }, lang, "medha.where"))
            evidence.append({
                "statement": KalaI18n.pick({
                    "en": f"{graha_name} in {rn} ({house}th house)",
                    "iast": f"{graha_name} {rn}-rāśau ({house}-bhāve)",
                    "sa": f"{graha_name} {rn}-राशौ ({house}-भावे)",
                    "kn": f"{graha_name} {rn} ರಾಶಿ ({house}ನೇ ಭಾವ)",
                }, lang, "medha.where_ev"),
                "rule": "D1 placement",
                "source": "KalaChakra",
            })
        else:
            answer_parts.append(KalaI18n.pick({
                "en": f"{graha_name} could not be placed in the chart.",
                "iast": f"{graha_name} kuṇḍalyāṁ na sthāpitaḥ.",
                "sa": f"{graha_name} कुण्डल्यां न स्थापितः।",
                "kn": f"{graha_name} ಕುಂಡಲಿಯಲ್ಲಿ ಸ್ಥಾನಪಡೆದಿಲ್ಲ.",
            }, lang, "medha.unplaced"))
    elif "motion" in intents:
        st = _status_names(fs.get("statuses", [])) if fs else []
        motions = [s for s in st if s in ("Asta", "Vakri", "Maargi")]
        m_en = " and ".join(motions) if motions else "in normal direct motion"
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} is {m_en}.",
            "iast": f"{graha_name}: {m_en}.",
            "sa": f"{graha_name}: {', '.join(motions) if motions else 'मार्गी'}।",
            "kn": f"{graha_name}: {', '.join(motions) if motions else 'ಮಾರ್ಗೀ ಗತಿ'}.",
        }, lang, "medha.motion"))
        if fs and fs.get("statuses"):
            evidence.extend(fs["statuses"])
    elif "aspect" in intents:
        out = fs.get("aspects_outgoing", []) if fs else []
        targets = [o.get("rashi_name") for o in out]
        t_str = ", ".join(targets)
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} aspects " + (t_str if t_str else "no placed graha from this definition") + ".",
            "iast": f"{graha_name} dṛṣṭiḥ: " + (t_str if t_str else "nāsti") + ".",
            "sa": f"{graha_name} दृष्टिः: " + (t_str if t_str else "नास्ति") + "।",
            "kn": f"{graha_name} ದೃಷ್ಟಿ: " + (t_str if t_str else "ಇಲ್ಲ") + ".",
        }, lang, "medha.aspect"))
        evidence.append({
            "statement": f"{graha_name}: {t_str or '—'}",
            "rule": "Parāśarī / Jaimini aspect conventions",
            "source": "KalaBodha",
        })
    elif "yoga" in intents:
        yg = fs.get("yogas", []) if fs else []
        y_str = ", ".join(yg)
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} takes part in: " + (y_str if y_str else "no yogas from the built-in set") + ".",
            "iast": f"{graha_name} yogāḥ: " + (y_str if y_str else "na ke'pi") + ".",
            "sa": f"{graha_name} योगाः: " + (y_str if y_str else "न केऽपि") + "।",
            "kn": f"{graha_name} ಯೋಗಗಳು: " + (y_str if y_str else "ಯಾವುದೂ ಇಲ್ಲ") + ".",
        }, lang, "medha.yoga"))
        evidence.extend([{"statement": yname, "rule": "KalaBodha yoga engine", "source": "KalaBodha"}
                         for yname in yg])
    elif "varga" in intents:
        vp = fs.get("varga_placements", {}) if fs else {}
        line = ", ".join(f"{k}: {v}" for k, v in vp.items()) if vp else "—"
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} in the minor charts — {line}.",
            "iast": f"{graha_name} varga-kuṇḍalīṣu — {line}.",
            "sa": f"{graha_name} वर्गकुण्डलीषु — {line}।",
            "kn": f"{graha_name} ವರ್ಗ ಕುಂಡಲಿಗಳಲ್ಲಿ — {line}.",
        }, lang, "medha.varga"))
    elif "nakshatra" in intents:
        ns = fs.get("nakshatra", {}) if fs else {}
        if ns.get("name"):
            answer_parts.append(KalaI18n.pick({
                "en": f"{graha_name} occupies {ns['name']} pada {ns.get('pada', 0)}.",
                "iast": f"{graha_name} {ns['name']}-nakṣatre pāde {ns.get('pada', 0)} sthitaḥ.",
                "sa": f"{graha_name} {ns['name']}-नक्षत्रे पादे {ns.get('pada', 0)} स्थितः।",
                "kn": f"{graha_name} {ns['name']} ನಕ್ಷತ್ರದ {ns.get('pada', 0)}ನೇ ಪಾದದಲ್ಲಿದೆ.",
            }, lang, "medha.nakshatra"))
        else:
            answer_parts.append(f"{graha_name}: —")
    elif any(i in intents for i in ("strong", "weak")):
        sw = strengths_weaknesses(kundali, lang)
        target = next((r for r in sw["rankings"] if r["idx"] == idx), None)
        if target:
            score = target["score"]
            is_pos = score >= 0
            answer_parts.append(KalaI18n.pick({
                "en": f"{graha_name} is relatively {'strong' if is_pos else 'coloured by challenges'} (strength score {score:+.2f}) in this chart.",
                "iast": f"{graha_name} asyāṁ kuṇḍalyāṁ {'balavān' if is_pos else 'durbalaḥ'} ({score:+.2f}).",
                "sa": f"{graha_name} अस्यां कुण्डल्यां {'बलवान्' if is_pos else 'दुर्बलः'} ({score:+.2f})।",
                "kn": f"{graha_name} ಈ ಕುಂಡಲಿಯಲ್ಲಿ {'ಬಲಿಷ್ಠವಾಗಿದೆ' if is_pos else 'ದುರ್ಬಲವಾಗಿದೆ'} (ಬಲ {score:+.2f}).",
            }, lang, "medha.strength"))
            why = target.get("reasons", [])
            if why:
                answer_parts.append("; ".join(f"- {w}" for w in why))
                evidence.extend([{"statement": f"- {w}", "rule": "rule-based strength score",
                                  "source": "KalaMedha"} for w in why])
        else:
            answer_parts.append(f"{graha_name}: —")
    elif "karaka" in intents:
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} is the kārakā (significator) of {_KARAKA.get(idx, '—')}.",
            "iast": f"{graha_name} kārakaḥ: {_KARAKA.get(idx, '—')}.",
            "sa": f"{graha_name} कारकः: {_KARAKA.get(idx, '—')}।",
            "kn": f"{graha_name} ಕಾರಕ: {_KARAKA.get(idx, '—')}.",
        }, lang, "medha.karaka"))
    elif "describe" in intents:
        sw = strengths_weaknesses(kundali, lang)
        target = next((r for r in sw["rankings"] if r["idx"] == idx), None)
        st = _status_names(fs.get("statuses", [])) if fs else []
        rn = KalaKosha.RASIS[lang][rashi]
        quality = "strong and helpful" if target and target["score"] >= 1 else ("average" if target else "variable")
        if target and target["score"] < -1:
            quality = "challenging, needs careful handling"
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name} in {rn}, {house}th house, appears {quality} ({(' / '.join(st)) if st else 'unremarkable status'}).",
            "iast": f"{graha_name} {rn}-rāśau {house}-bhāve sthitaḥ ({(' / '.join(st)) if st else 'sāmānyaḥ'}).",
            "sa": f"{graha_name} {rn}-राशौ {house}-भावे स्थितः ({(' / '.join(st)) if st else 'सामान्यः'})।",
            "kn": f"{graha_name} {rn} ರಾಶಿಯ {house}ನೇ ಭಾವದಲ್ಲಿದೆ ({(' / '.join(st)) if st else 'ಸಾಮಾನ್ಯ ಸ್ಥಿತಿ'}).",
        }, lang, "medha.describe"))
        evidence = [{"statement": f"{graha_name}: {rn}",
                     "rule": "D1 placement", "source": "KalaChakra"}]
        if target and target.get("reasons"):
            evidence.extend({"statement": w, "rule": "rule-based strength score", "source": "KalaMedha"}
                            for w in target["reasons"])
    elif "dasha" in intents:
        ans = answers.get("current dasha", {})
        md, ad, pd = ans.get("mahadasha", "—"), ans.get("antardasha", "—"), ans.get("pratyantardasha", "—")
        answer_parts.append(KalaI18n.pick({
            "en": f"Current dasha: {md} Mahadasha / {ad} Antardasha / {pd} Pratyantardasha.",
            "iast": f"Vartamānā daśā: {md} Mahādaśā / {ad} Antardaśā / {pd} Pratyantardaśā.",
            "sa": f"वर्तमाना दशा: {md} महादशा / {ad} अन्तर्दशा / {pd} प्रत्यन्तर्दशा।",
            "kn": f"ಪ್ರಸ್ತುತ ದಶಾ: {md} ಮಹಾದಶಾ / {ad} ಅಂತರ್ದಶಾ / {pd} ಪ್ರತ್ಯಂತರ್ದಶಾ.",
        }, lang, "medha.dasha2"))
        evidence.append({"statement": "from Vimshottari mahadasha timeline", "rule": "Vimśottarī",
                         "source": "KalaChakra"})
    else:
        rn = KalaKosha.RASIS[lang][rashi]
        dig = p.get("dignity", "—")
        answer_parts.append(KalaI18n.pick({
            "en": f"{graha_name}: {rn}, {house}th house, dignity {dig}.",
            "iast": f"{graha_name}: {rn}, {house}-bhāvaḥ, {dig}.",
            "sa": f"{graha_name}: {rn}, {house}-भावः, {dig}।",
            "kn": f"{graha_name}: {rn}, {house}ನೇ ಭಾವ, {dig}.",
        }, lang, "medha.fallback"))
        ans_key = f"{KalaKosha.GRAHAS['en'][idx]} rashi"
        if ans_key in answers:
            answer_parts.append(f"(KalaBodha: {answers[ans_key]})")

    dedup = {}
    for e in evidence:
        if e.get("statement") not in dedup:
            dedup[e.get("statement")] = e
    evidence = list(dedup.values())

    return {
        "question": question,
        "intent": intents[0],
        "graha": KalaKosha.GRAHAS["en"][idx],
        "answer": " ".join(answer_parts).strip(),
        "evidence": evidence,
    }


def answer_with_llm(question: str, kundali: dict, lang: str = "en",
                    provider: str = "ollama", timeout: int = 120) -> dict:
    """Answer a natural-language question with the connected LLM.

    The deterministic answer (from :func:`answer_question`) is used as the
    fallback and its evidence is kept; the LLM text is stamped over the plain
    ``answer`` so the reply is fluent yet can be traced back to the evidence.
    If no provider is reachable the deterministic answer is returned as-is."""
    base = medha_analysis(kundali, lang)
    fallback = answer_question(question, kundali, lang)
    if not llm_available(provider, timeout=0.5):
        return fallback
    if lang == "sa":
        lang_hint = "Sanskrit in Devanagari script"
    elif lang == "kn":
        lang_hint = "Kannada"
    elif lang == "iast":
        lang_hint = "IAST (transliterated Sanskrit)"
    else:
        lang_hint = "English"
    system = (
        "You are KalaMedha, an expert Jyotiṣa assistant inside an offline "
        "Panchanga tool. Answer the user's question strictly from the chart "
        "evidence provided (planetary positions, houses, yogas, strengths and "
        "the current dasha). Never invent positions or facts that are not in "
        "the evidence; if the evidence is silent, say so briefly. Be concise, "
        "warm and practical. Reply in " + lang_hint + "."
    )
    try:
        text = query_llm(system, _llm_prompt(base, lang, question),
                         provider=provider, timeout=timeout)
    except LLMUnavailableError:
        return fallback
    out = dict(fallback)
    out["answer"] = text.strip() or fallback["answer"]
    out["llm"] = True
    out["llm_provider"] = provider
    return out


def _answer_overview(bodha: dict, answers: dict, intents: list, lang: str,
                     topic: str | None) -> dict:
    sect = generate_narrative(bodha, lang=lang)
    if topic == "Lagna":
        ans = sect.get("lagna", "")
    else:
        lines = [
            sect.get("lagna", ""),
            "Yogas: " + ("; ".join(sect.get("yogas", [])) or "none detected"),
            sect.get("dasha", ""),
        ]
        ans = " ".join(lines).strip()
    return {
        "question": "overview",
        "intent": "overview" if topic is None else "lagna",
        "graha": None,
        "answer": ans,
        "evidence": bodha.get("evidence", [])[:8],
    }


# ---------------------------------------------------------------------------
#  Personalised per-house reading
# ---------------------------------------------------------------------------
# Deterministic, chart-derived sentences for each of the twelve bhavas:
# significations of the house + the specific grahas placed in it (dignity,
# retrograde/combust status, yogas), conjunctions, aspections and — for empty
# houses — the placement of the lord.  All facts come from the chart.

_HOUSE_MEANING = {
    # (en, iast, sa, kn)
    1: ("self, body, vitality and the direction one takes through life",
        "tanu-bhāvaḥ — śarīraṁ, prāṇaśaktiḥ, jīvana-gatiś ca",
        "तनुभावः — शरीरं, प्राणशक्तिः, जीवनगतिश्च",
        "ತನು ಭಾವ — ದೇಹ, ಪ್ರಾಣಶಕ್ತಿ ಮತ್ತು ಜೀವನದ ದಿಕ್ಕು"),
    2: ("wealth, resources, speech and accumulated possessions",
        "dhana-bhāvaḥ — vittaṁ, vāk, sañcita-sampattiś ca",
        "धनभावः — वित्तं, वाक्, सञ्चितसम्पत्तिश्च",
        "ಧನ ಭಾವ — ಸಂಪತ್ತು, ಮಾತು, ಕುಟುಂಬ ಮತ್ತು ಸಂಚಿತ ಧನ"),
    3: ("effort, courage, siblings, short journeys and communication",
        "sahaja-bhāvaḥ — parākramaḥ, bhrātaraḥ, laghu-yātrāḥ saṁvādaś ca",
        "सहजभावः — पराक्रमः, भ्रातरः, लघुयात्राः संवादश्च",
        "ಸಹಜ ಭಾವ — ಪರಾಕ್ರಮ, ಸಹೋದರರು, ಸಣ್ಣ ಪ್ರಯಾಣ ಮತ್ತು ಸಂವಹನ"),
    4: ("home, mother, emotional foundation, vehicles and inner peace",
        "sukha-bhāvaḥ — gṛhaṁ, mātā, vāhanāni, manaḥśāntiś ca",
        "सुखभावः — गृहं, माता, वाहनानि, मनःशान्तिश्च",
        "ಸುಖ ಭಾವ — ಮನೆ, ತಾಯಿ, ವಾಹನಗಳು ಮತ್ತು ಮನಃಶಾಂತಿ"),
    5: ("creativity, children, romance, intelligence and prior merit",
        "putra-bhāvaḥ — santānaḥ, buddhiḥ, vidyā, pūrva-puṇyaṁ ca",
        "पुत्रभावः — सन्तानः, बुद्धिः, विद्या, पूर्वपुण्यं च",
        "ಪುತ್ರ ಭಾವ — ಸಂತಾನ, ಬುದ್ಧಿಶಕ್ತಿ, ಸೃಜನಶೀಲತೆ ಮತ್ತು ಪೂರ್ವ ಪುಣ್ಯ"),
    6: ("daily work, health, rivals, service and debts",
        "ari-bhāvaḥ — rogaḥ, śatravaḥ, sevā, ṛṇāni ca",
        "अरिभावः — रोगः, शत्रवः, सेवा, ऋणानि च",
        "ಅರಿ ಭಾವ — ಆರೋಗ್ಯ, ಶತ್ರುಗಳು, ಸೇವೆ ಮತ್ತು ಋಣಗಳು"),
    7: ("marriage, partnerships, open dealings and public contact",
        "kalatra-bhāvaḥ — vivāhaḥ, sahakāritā, vyavahāraś ca",
        "कलत्रभावः — विवाहः, सहकारिता, व्यवहारश्च",
        "ಕಳತ್ರ ಭಾವ — ವಿವಾಹ, ಪಾಲುದಾರಿಕೆ ಮತ್ತು ಸಾರ್ವಜನಿಕ ವ್ಯವಹಾರ"),
    8: ("longevity, transformation, occult knowledge, inheritance and the beyond",
        "āyur-bhāvaḥ — āyuḥ, parivartanaṁ, gūḍha-vidyā, dāyaś ca",
        "आयुर्भावः — आयुः, परिवर्तनं, गूढविद्या, दायश्च",
        "ಆಯುರ್ಭಾವ — ಆಯುಷ್ಯ, ಪರಿವರ್ತನೆ, ಗೂಢ ವಿದ್ಯೆ ಮತ್ತು ಉತ್ತರಾಧಿಕಾರ"),
    9: ("higher learning, faith, fortune, dharma, teachers and long journeys",
        "dharma-bhāvaḥ — bhāgyaṁ, dharmaḥ, guruḥ, dūra-yātrāḥ ca",
        "धर्मभावः — भाग्यं, धर्मः, गुरुः, दूरयात्राश्च",
        "ಧರ್ಮ ಭಾವ — ಭಾಗ್ಯ, ಧರ್ಮ, ಗುರು, ಉನ್ನತ ಶಿಕ್ಷಣ ಮತ್ತು ದೂರ ಪ್ರಯಾಣ"),
    10: ("career, public standing, authority, fame and karma",
         "karma-bhāvaḥ — vṛttiḥ, pratiṣṭhā, adhikāraḥ, yaśaś ca",
         "कर्मभावः — वृत्तिः, प्रतिष्ठा, अधिकारः, यशश्च",
         "ಕರ್ಮ ಭಾವ — ವೃತ್ತಿ, ಸಾಮಾಜಿಕ ಪ್ರತಿಷ್ಠೆ, ಅಧಿಕಾರ ಮತ್ತು ಯಶಸ್ಸು"),
    11: ("gains, ambitions, elder sibling, networking and fulfilment of desires",
         "lābha-bhāvaḥ — lābhaḥ, āśāḥ, jyeṣṭha-bhrātā, kāma-pūrtiś ca",
         "लाभभावः — लाभः, आशाः, ज्येष्ठभ्राता, कामपूर्तिश्च",
         "ಲಾಭ ಭಾವ — ಲಾಭ, ಆಕಾಂಕ್ಷೆಗಳು, ಹಿರಿಯ ಸಹೋದರ ಮತ್ತು ಇಷ್ಟಾರ್ಥ ಸಿದ್ಧಿ"),
    12: ("expenses, liberation, sleep, foreign lands, loss and withdrawal",
         "vyaya-bhāvaḥ — vyayaḥ, mokṣaḥ, nidrā, videśa-vāsaś ca",
         "व्ययभावः — व्ययः, मोक्षः, निद्रा, विदेशवासश्च",
         "ವ್ಯಯ ಭಾವ — ವೆಚ್ಚ, ಮೋಕ್ಷ, ನಿದ್ರೆ, ವಿದೇಶ ವಾಸ ಮತ್ತು ಏಕಾಂತ"),
}

_GRAHA_NATURE = {
    # (en, iast, sa, kn)
    0: ("Surya's authoritative, vitalizing energy",
        "Sūryasya tejasvī prāṇa-prabhāvaḥ",
        "सूर्यस्य तेजस्वी प्राणप्रभावः",
        "ಸೂರ್ಯನ ತೇಜಸ್ವಿ ಹಾಗೂ ಚೈತನ್ಯದಾಯಕ ಪ್ರಭಾವ"),
    1: ("Chandra's adaptive, emotional, nurturing energy",
        "Candrasya saumya-bhāva-poṣaka-prabhāvaḥ",
        "चन्द्रस्य सौम्यभावपोषकप्रभावः",
        "ಚಂದ್ರನ ಸೌಮ್ಯ, ಭಾವನಾತ್ಮಕ ಹಾಗೂ ಪೋಷಕ ಪ್ರಭಾವ"),
    2: ("Mangala's forceful, enterprising, combative energy",
        "Maṅgalasya prabala-parākrama-prabhāvaḥ",
        "मङ्गलस्य प्रबलपराक्रमप्रभावः",
        "ಮಂಗಳನ ಪ್ರಬಲ, ಉದ್ಯಮಶೀಲ ಹಾಗೂ ಪರಾಕ್ರಮಿ ಪ್ರಭಾವ"),
    3: ("Budha's analytical, witty, communicative energy",
        "Budhasya viveka-vāk-cāturya-prabhāvaḥ",
        "बुधस्य विवेकवाक्चातुर्यप्रभावः",
        "ಬುಧನ ವಿಶ್ಲೇಷಣಾತ್ಮಕ, ಬುದ್ಧಿವಂತ ಹಾಗೂ ಸಂವಾದಶೀಲ ಪ್ರಭಾವ"),
    4: ("Guru's expansive, benevolent, guiding energy",
        "Guroḥ kalyāṇakārī vistāraka-prabhāvaḥ",
        "गुरोः कल्याणकारी विस्तारकप्रभावः",
        "ಗುರುವಿನ ಕಲ್ಯಾಣಕಾರಿ, ವಿಸ್ತಾರಕ ಹಾಗೂ ಮಾರ್ಗದರ್ಶಕ ಪ್ರಭಾವ"),
    5: ("Shukra's harmonious, aesthetic, relational energy",
        "Śukrasya kalātmaka-sāmañjasya-prabhāvaḥ",
        "शुक्रस्य कलात्मकसामञ्जस्यप्रभावः",
        "ಶುಕ್ರನ ಸಾಮರಸ್ಯದ, ಕಲಾತ್ಮಕ ಹಾಗೂ ಸ್ನೇಹಪರ ಪ್ರಭಾವ"),
    6: ("Shani's disciplined, patient, consolidating energy",
        "Śaneḥ dhairya-niyama-prabhāvaḥ",
        "शनेः धैर्यनियमप्रभावः",
        "ಶನಿಯ ಶಿಸ್ತುಬದ್ಧ, ತಾಳ್ಮೆಯ ಹಾಗೂ ಸ್ಥಿರಗೊಳಿಸುವ ಪ್ರಭಾವ"),
    7: ("Rahu's unconventional, amplifying, obsessive energy",
        "Rāhoḥ vilakṣaṇa-tīvra-prabhāvaḥ",
        "राहोः विलक्षणतीव्रप्रभावः",
        "ರಾಹುವಿನ ಅಸಾಂಪ್ರದಾಯಿಕ, ತೀವ್ರ ಹಾಗೂ ವಿಸ್ತರಿಸುವ ಪ್ರಭಾವ"),
    8: ("Ketu's detached, sharp, dissolving energy",
        "Ketoḥ virakta-tīkṣṇa-prabhāvaḥ",
        "केतोः विरक्ततीक्ष्णप्रभावः",
        "ಕೇತುವಿನ ವಿರಕ್ತ, ತೀಕ್ಷ್ಣ ಹಾಗೂ ಮೋಕ್ಷಕಾರಕ ಪ್ರಭಾವ"),
}

_DIGNITY_CLAUSE = {  # en, iast, sa, kn — ends with a comma
    "exalted": ("in exalted dignity — its results here are outstanding,",
                "uccasthaḥ — atra tasya phalāni uttamāni,",
                "उच्चस्थः — अत्र तस्य फलानि उत्तमानि,",
                "ಉಚ್ಚ ಸ್ಥಿತಿಯಲ್ಲಿ — ಇಲ್ಲಿ ಇದರ ಫಲಗಳು ಅತ್ಯುತ್ತಮವಾಗಿವೆ,"),
    "debilitated": ("in debilitated dignity — its results here face strain,",
                    "nīcasthaḥ — atra tasya phalāni saṅkucitāni,",
                    "नीचस्थः — अत्र तस्य फलानि सङ्कुचितानि,",
                    "ನೀಚ ಸ್ಥಿತಿಯಲ್ಲಿ — ಇಲ್ಲಿ ಇದರ ಫಲಗಳು ಕಷ್ಟಕರವಾಗಿವೆ,"),
    "moolatrikona": ("in its moolatrikona — strong and purposeful,",
                     "mūlatrikoṇasthaḥ — balavān phaladaś ca,",
                     "मूलत्रिकोणस्थः — बलवान् फलदश्च,",
                     "ಮೂಲತ್ರಿಕೋಣದಲ್ಲಿ — ಬಲಿಷ್ಠ ಹಾಗೂ ಸಾರ್ಥಕ,"),
    "own": ("in its own sign — confident and freely expressive,",
            "svakṣetrasthaḥ — prabalaḥ svatantraś ca,",
            "स्वक्षेत्रस्थः — प्रबलः स्वतन्त्रश्च,",
            "ಸ್ವಕ್ಷೇತ್ರದಲ್ಲಿ — ಆತ್ಮವಿಶ್ವಾಸಪೂರ್ಣ ಹಾಗೂ ಸ್ವತಂತ್ರ,"),
    "friend": ("in a friend's sign — supported and harmonious,",
               "mitra-kṣetrasthaḥ — anukūlaḥ sahāyayuktaś ca,",
               "मित्रक्षेत्रस्थः — अनुकूलः सहाययुक्तश्च,",
               "ಮಿತ್ರ ರಾಶಿಯಲ್ಲಿ — ಅನುಕೂಲಕರ ಹಾಗೂ ಸಹಾಯಕ,"),
    "neutral": ("with neutral dignity — mixed but workable results,",
                "sama-kṣetrasthaḥ — miśrita-phaladaḥ,",
                "समक्षेत्रस्थः — मिश्रितफलदः,",
                "ಸಮ ಸ್ಥಿತಿಯಲ್ಲಿ — ಮಿಶ್ರ ಆದರೆ ಕಾರ್ಯಸಾಧಕ ಫಲಗಳು,"),
    "enemy": ("in an enemy's sign — constrained and effortful,",
              "śatru-kṣetrasthaḥ — saṅkucitaḥ śrama-sādhyaś ca,",
              "शत्रुक्षेत्रस्थः — सङ्कुचितः श्रमसाध्यश्च,",
              "ಶತ್ರು ರಾಶಿಯಲ್ಲಿ — ಸಂಕುಚಿತ ಹಾಗೂ ಶ್ರಮಸಾಧ್ಯ,"),
}

_STATUS_CLAUSE = {  # appended based on status list (en, iast, sa, kn)
    "retro": ("being retrograde, its results mature slowly and inwards.",
              "vakratvāt phalāni śanaiḥ antarmukhaṁ ca paripacyante.",
              "वक्रत्वात् फलानि शनैः अन्तर्मुखं च परिपच्यन्ते।",
              "ವಕ್ರವಾಗಿರುವುದರಿಂದ ಫಲಗಳು ನಿಧಾನವಾಗಿ ಮತ್ತು ಅಂತರ್ಮುಖವಾಗಿ ಪರಿಪಕ್ವವಾಗುತ್ತವೆ."),
    "combust": ("being eclipsed by the Sun, its results are subdued.",
                "astangatatvāt phalāni manda-balāni bhavanti.",
                "अस्तङ्गतत्वात् फलानि मन्दबलानि भवन्ति।",
                "ಅಸ್ತಂಗತವಾಗಿರುವುದರಿಂದ ಇದರ ಫಲಗಳು ಮಂದವಾಗಿರುತ್ತವೆ."),
}

_CONJ_TEMPLATE = {
    "en": "{names} combine in this house, so {topics} carry both natures together.",
    "iast": "{names} asmin bhāve yuktāḥ, ataḥ {topics} ubhaya-svabhāvau vahataḥ.",
    "sa": "{names} अस्मिन् भावे युक्ताः, अतः {topics} उभयस्वभावौ वहतः।",
    "kn": "{names} ಈ ಭಾವದಲ್ಲಿ ಯುತರಾಗಿದ್ದಾರೆ, ಆದ್ದರಿಂದ {topics} ಎರಡೂ ಸ್ವಭಾವಗಳನ್ನು ಹೊಂದಿರುತ್ತವೆ.",
}

_ASPECT_TEMPLATE = {
    "en": "This house is also aspected by {names}; their influence blends into {topics}.",
    "iast": "Asmin bhāve {names} dṛṣṭiḥ api asti; teṣāṃ prabhāvaḥ {topics} madhye milati.",
    "sa": "अस्मिन् भावे {names} दृष्टिः अपि अस्ति; तेषां प्रभावः {topics} मध्ये मिलति।",
    "kn": "ಈ ಭಾವದ ಮೇಲೆ {names} ದೃಷ್ಟಿಯೂ ಇದೆ; ಅವರ ಪ್ರಭಾವವು {topics} ವಿಷಯಗಳಲ್ಲಿ ಸೇರುತ್ತದೆ.",
}

_EMPTY_TEMPLATE = {
    "en": "Bhava {num} is unoccupied — its lord {lord} sits in the {lord_house}th house ({lord_dignity}), through whom its matters of {topics} are handled.",
    "iast": "Bhāvaḥ {num} riktaḥ — tasya svāmī {lord} {lord_house}-bhāve ({lord_dignity}) sthitaḥ, yena {topics} viṣayāḥ sādhyante.",
    "sa": "भावः {num} रिक्तः — तस्य स्वामी {lord} {lord_house}-भावे ({lord_dignity}) स्थितः, येन {topics} विषयाः साध्यन्ते।",
    "kn": "ಭಾವ {num} ಖಾಲಿಯಾಗಿದೆ — ಇದರ ಅಧಿಪತಿ {lord} {lord_house}ನೇ ಭಾವದಲ್ಲಿ ({lord_dignity}) ಸ್ಥಿತನಾಗಿದ್ದು, {topics} ವಿಷಯಗಳನ್ನು ನಿರ್ವಹಿಸುತ್ತಾನೆ.",
}

_OCCUPANT_TEMPLATE = {
    "en": "{nature} lands here; {dignity} it colours {topics} most directly. {status}",
    "iast": "{nature} atra sthitaḥ; {dignity} idaṃ {topics} sākṣāt prabhāvayati. {status}",
    "sa": "{nature} अत्र स्थितः; {dignity} इदं {topics} साक्षात् प्रभावयति। {status}",
    "kn": "{nature} ಇಲ್ಲಿ ಸ್ಥಿತವಾಗಿದೆ; {dignity} ಇದು {topics} ವಿಷಯಗಳನ್ನು ನೇರವಾಗಿ ಪ್ರಭಾವಿಸುತ್ತದೆ. {status}",
}


def house_reading(kundali: dict, lang: str = "en",
                  conjunctions: list | None = None,
                  aspects_out: dict | None = None) -> list:
    """Twelve personalised bhava readings derived from the natal chart.

    Each entry: num, sign, lord, meaning, occupants (with dignity / status /
    effect sentence), conjunctions, aspected_by, empty and a lord_reading.
    Combines KalaKosha significations with the Lord-of-the-house placement
    (empty-house rule) and KalaBodha conjunction/aspect facts."""
    lang = KalaI18n.normalize_lang(lang)
    idx = {"en": 0, "iast": 1, "sa": 2, "kn": 3}[lang]
    houses = kundali.get("houses") or {}
    planets = kundali.get("planets") or {}
    lagna_rashi = (kundali.get("lagna") or {}).get("rashi")

    # Aspects per graha name → rashi indices it aspects.
    aspects_out = aspects_out or {}
    if not aspects_out:
        aspects_out = {}
        for p in planets.values():
            n = p.get("name")
            aspects_out[n] = p.get("aspects_outgoing") or []
            if aspects_out[n] and isinstance(aspects_out[n][0], dict):
                aspects_out[n] = [a["rashi"] for a in aspects_out[n]]
    name_by_idx = {p.get("idx"): p.get("name") for p in planets.values()}
    aspects_out = {name_by_idx.get(int(k), k) if str(k).lstrip("-").isdigit() else k: v
                   for k, v in aspects_out.items()}

    conj_by_house = {}
    for group in (conjunctions if conjunctions is not None
                  else kundali.get("conjunctions") or []):
        gsign = group.get("rashi")
        if gsign is None:
            continue
        names = [KalaKosha.GRAHAS[lang][g] for g in group.get("grahas", [])]
        if not names:
            continue
        h = ((gsign - lagna_rashi) % 12) + 1 if lagna_rashi is not None else None
        if h is not None:
            conj_by_house.setdefault(h, []).append(names)

    out = []
    for h in range(1, 13):
        house = houses.get(h) or {}
        sign_l = house.get("rashi_name", "--")
        lord = house.get("lord", "--")
        topics = _HOUSE_MEANING[h][idx]

        occupants = []
        for p in planets.values():
            if p.get("house") != h:
                continue
            dignity_code = p.get("dignity_code", "neutral")
            nature = _GRAHA_NATURE.get(p.get("idx"),
                                       (f"{p.get('name')}'s influence",
                                        f"{p.get('name')}-prabhāvaḥ",
                                        f"{p.get('name')} प्रभावः",
                                        f"{p.get('name')} ಪ್ರಭಾವ"))
            dignity = _DIGNITY_CLAUSE.get(dignity_code,
                                          _DIGNITY_CLAUSE["neutral"])[idx]
            statuses = []
            if p.get("retrograde"):
                statuses.append(_STATUS_CLAUSE["retro"][idx])
            if p.get("combust"):
                statuses.append(_STATUS_CLAUSE["combust"][idx])
            status_text = " ".join(statuses) if statuses else ""

            effect = _OCCUPANT_TEMPLATE[lang].format(
                nature=nature[idx], dignity=dignity, topics=topics,
                status=status_text).strip()
            occupant = {
                "name": p.get("name"),
                "dignity": p.get("dignity", "Neutral"),
                "dignity_code": dignity_code,
                "retrograde": p.get("retrograde", False),
                "combust": p.get("combust", False),
                "effect": effect,
            }
            yogs = p.get("yogas")
            if yogs:
                occupant["yogas"] = yogs
            occupants.append(occupant)

        aspected = []
        for pname, rashi_list in aspects_out.items():
            if ((rashi_list and any(r == (lagna_rashi + h - 1) % 12
                                    for r in rashi_list))
                    and not any(o["name"] == pname for o in occupants)):
                aspected.append(pname)
        aspection = _ASPECT_TEMPLATE[lang].format(
            names=", ".join(aspected), topics=topics) if aspected else ""

        conjunctions = conj_by_house.get(h, [])
        conj_texts = [_CONJ_TEMPLATE[lang].format(names=" & ".join(cn),
                                                  topics=topics)
                      for cn in conjunctions]

        # Empty-house lord reading.
        lord_reading = ""
        if not occupants:
            lord_p = next((p for p in planets.values()
                           if p.get("name") == lord), None)
            if lord_p is not None:
                lord_house = lord_p.get("house")
                if lord_house:
                    lord_dig = lord_p.get("dignity", "Neutral").lower()
                    lord_reading = _EMPTY_TEMPLATE[lang].format(
                        num=h, lord=lord, lord_house=lord_house,
                        lord_dignity=lord_dig, topics=topics)

        out.append({
            "num": h,
            "sign": sign_l,
            "lord": lord,
            "empty": len(occupants) == 0,
            "meaning": topics,
            "occupants": occupants,
            "conjunctions": conj_texts,
            "aspected_by": aspected,
            "aspection": aspection,
            "lord_reading": lord_reading,
        })
    return out


# ---------------------------------------------------------------------------
#  Main entry point
# ---------------------------------------------------------------------------

def medha_analysis(kundali: dict, lang: str = "en") -> dict:
    """Full offline analysis: narrative + strengths/weaknesses + Q&A + source
    evidence.  Deterministic, no LLM required."""
    bodha = KalaBodha.analyze_chart(kundali, lang)
    narrative = generate_narrative(bodha, kundali, lang)
    sw = strengths_weaknesses(kundali, lang)

    return {
        "meta": {
            "engine": "KalaMedha",
            "llm": False,
            "chart": (kundali.get("meta", {}) or {}),
        },
        "narrative": narrative,
        "strengths_weaknesses": sw,
        "houses": house_reading(kundali, lang, bodha.get("conjunctions", []),
                                (bodha.get("aspects") or {}).get("outgoing", {})),
        "answers": bodha.get("answers", {}),
        "evidence": bodha.get("evidence", []),
        "current_dasha": bodha.get("current_dasha", {}),
    }


def medha_with_llm(kundali: dict, lang: str = "en", provider: str = "ollama",
                   timeout: int = 120, question: str | None = None) -> dict:
    """Hybrid entry point: try the LLM provider for a fluent reading; on any
    failure fall back to the deterministic engine and report ``llm: false``."""
    base = medha_analysis(kundali, lang)
    ok = llm_available(provider, timeout=0.5)
    if not ok:
        return base

    system = (
        "You are KalaMedha, an expert Jyotiṣa assistant inside an offline "
        "Panchanga tool. Base every statement strictly on the structured "
        "evidence provided. Do not invent planetary positions. Be concise."
    )
    prompt = _llm_prompt(base, lang, question)

    try:
        text = query_llm(system, prompt, provider=provider, timeout=timeout)
    except LLMUnavailableError:
        return base

    out = dict(base)
    out["meta"] = dict(base.get("meta", {}))
    out["meta"]["llm"] = True
    out["meta"]["llm_provider"] = provider
    out["llm_reading"] = text.strip()
    return out


def _llm_prompt(base: dict, lang: str, question: str | None) -> str:
    narrative = base.get("narrative", {})
    sw = base.get("strengths_weaknesses", {})

    ctx_lines = []
    for label, value in (narrative or {}).items():
        if isinstance(value, list):
            ctx_lines.append(f"## {label}\n" + "\n".join(f"- {v}" for v in value))
        elif value:
            ctx_lines.append(f"## {label}\n{value}")

    rank_lines = []
    for r in sw.get("rankings", []):
        why = "; ".join(r.get("reasons", [])) or "—"
        rank_lines.append(f"- {r['name']} (score {r['score']:+.2f}): {why}")
    if rank_lines:
        ctx_lines.append("## strength rankings\n" + "\n".join(rank_lines))

    ctx_text = "\n\n".join(ctx_lines)

    if question:
        return f"Chart evidence:\n\n{ctx_text}\n\nQuestion: {question}\n\nAnswer:"
    return (
        f"Below is the evidence-backed structure of a Jyotiṣa chart.\n\n"
        f"{ctx_text}\n\n"
        "Write a short, clear reading (3-5 short paragraphs): 1) Lagna and "
        "general temperament, 2) yoga highlights, 3) strongest and 4) weakest "
        "graha with reasons, 5) current dasha with a practical pointer. "
        "Cite no sources not present in the evidence."
    )


# ---------------------------------------------------------------------------
#  Convenience: compute a kundali then analyze
# ---------------------------------------------------------------------------

def generate_prediction(year, month, day, hour, minute, tz, lat, lon, alt,
                        ayanamsa: str = "raman", lang: str = "en",
                        use_llm: bool = False, provider: str = "ollama") -> dict:
    """One-call: compute the Kundali from a birth instant and run KalaMedha.

    ``use_llm=True`` attempts the hybrid path; it always degrades gracefully to
    the deterministic engine when a provider is unavailable."""
    import KalaChakra

    kd = KalaChakra.calculate_kundali(year, month, day, hour, minute, tz, lat, lon,
                                      alt, ayanamsa=ayanamsa, lang=lang)
    if use_llm:
        return medha_with_llm(kd, lang=lang, provider=provider)
    return medha_analysis(kd, lang=lang)