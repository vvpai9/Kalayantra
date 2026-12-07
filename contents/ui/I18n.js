.pragma library

var _cache = null;

function _load() {
    if (_cache !== null) return _cache;
    try {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", Qt.resolvedUrl("../i18n/translations.json"), false);
        xhr.send();
        if (xhr.status === 200 || xhr.status === 0) {
            _cache = JSON.parse(xhr.responseText);
            return _cache;
        }
    } catch (e) {
        console.error("[I18n] Failed to load translations.json:", e);
    }
    _cache = {};
    return _cache;
}

function normalizeLang(lang) {
    if (!lang) return "en";
    var s = String(lang).trim().toLowerCase();
    if (s === "devanagari" || s === "sanskrit" || s === "sa") return "sa";
    if (s === "kannada" || s === "kn") return "kn";
    if (s === "iast") return "iast";
    if (s === "en" || s === "english") return "en";
    console.warn("[I18n] Unknown language identifier:", lang);
    return s;
}

function tr(key, lang) {
    var norm = normalizeLang(lang);
    var data = _load();
    var parts = String(key).split(".");
    var node = data;
    for (var i = 0; i < parts.length; i++) {
        if (!node || typeof node !== "object" || !(parts[i] in node)) {
            console.warn("[I18n] Missing translation key:", key);
            return "[MISSING_KEY:" + norm + ":" + key + "]";
        }
        node = node[parts[i]];
    }
    if (!node || typeof node !== "object" || !(norm in node) || !String(node[norm]).trim()) {
        console.warn("[I18n] Missing translation for", norm, "at", key);
        return "[MISSING:" + norm + ":" + key + "]";
    }
    return String(node[norm]);
}

