import QtQuick
import org.kde.plasma.plasmoid
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

PlasmoidItem {
    id: root

    width: Kirigami.Units.gridUnit * 42
    height: Kirigami.Units.gridUnit * 28

    // Bind to configuration to ensure reactivity (normalize legacy identifiers)
    readonly property string configLang: I18n.normalizeLang(plasmoid.configuration.lang)
    readonly property double configLatitude: plasmoid.configuration.latitude
    readonly property double configLongitude: plasmoid.configuration.longitude
    readonly property double configAltitude: plasmoid.configuration.altitude
    readonly property double configTimezone: plasmoid.configuration.timezone
    readonly property string configCalendarSystem: plasmoid.configuration.calendarSystem
    readonly property string configMonthSystem: plasmoid.configuration.monthSystem
    readonly property string configFestivalRule: plasmoid.configuration.festivalRule
    readonly property string configTithiMode: plasmoid.configuration.tithiMode
    readonly property string configAyanamsa: plasmoid.configuration.ayanamsa

    onConfigLangChanged: if (!_syncingFromBackend) reloadAll()
    onConfigLatitudeChanged: if (!_syncingFromBackend) reloadAll()
    onConfigLongitudeChanged: if (!_syncingFromBackend) reloadAll()
    onConfigAltitudeChanged: if (!_syncingFromBackend) reloadAll()
    onConfigTimezoneChanged: if (!_syncingFromBackend) reloadAll()
    onConfigCalendarSystemChanged: if (!_syncingFromBackend) reloadAll()
    onConfigMonthSystemChanged: if (!_syncingFromBackend) reloadAll()
    onConfigFestivalRuleChanged: if (!_syncingFromBackend) reloadAll()
    onConfigTithiModeChanged: if (!_syncingFromBackend) reloadAll()
    onConfigAyanamsaChanged: if (!_syncingFromBackend) reloadAll()

    toolTipMainText: currentPanchanga ? (currentPanchanga.paksha ? `${currentPanchanga.masa} • ${currentPanchanga.paksha} ${I18n.tr("panchanga.paksha", configLang)} • ${tithiDisplay(currentPanchanga)}` : `${currentPanchanga.masa} • ${tithiDisplay(currentPanchanga)}`) : I18n.tr("common.appName", configLang)
    toolTipSubText: currentPanchanga ? (
        `${currentPanchanga.vaara}, ${formatGregorianDateStr(currentPanchanga.date)} (${currentPanchanga.era_name} ${currentPanchanga.era_year})\n\n` +
        `${I18n.tr("panchanga.sunrise", configLang)}: ${currentPanchanga.sunrise}  •  ${I18n.tr("panchanga.sunset", configLang)}: ${currentPanchanga.sunset}\n` +
        `${I18n.tr("panchanga.moonrise", configLang)}: ${currentPanchanga.moonrise}  •  ${I18n.tr("panchanga.moonset", configLang)}: ${currentPanchanga.moonset}\n\n` +
        (currentPanchanga.paksha ? `${I18n.tr("panchanga.tithi", configLang)}: ` : "") + `${tithiDisplay(currentPanchanga)}\n` +
        `${I18n.tr("panchanga.nakshatra", configLang)}: ${currentPanchanga.nakshatra}\n` +
        `${I18n.tr("panchanga.yoga", configLang)}: ${currentPanchanga.yoga}\n` +
        `${I18n.tr("panchanga.karana", configLang)}: ${currentPanchanga.karana}\n` +
        `${I18n.tr("panchanga.vedicTime", configLang)}: ${liveGhadiTime.split(':')[0]} ${I18n.tr("common.ghadi", configLang)}, ${liveGhadiTime.split(':')[1] || "00"} ${I18n.tr("common.vipal", configLang)}\n\n` +
        `${I18n.tr("panchanga.festival", configLang)}: ${currentPanchanga.festivals && currentPanchanga.festivals.length > 0 ? (currentPanchanga.festivals[0].name + (currentPanchanga.festivals[0].anniversary_display ? " (" + currentPanchanga.festivals[0].anniversary_display + ")" : "")) : I18n.tr("common.none", configLang)}`
    ) : ""

    // Calendar state properties
    property int currentYear: new Date().getFullYear()
    property int currentMonth: new Date().getMonth() + 1 // 1-indexed

    property string todayDateString: getTodayString()
    property string currentlyViewedDateString: getTodayString()

    property var threeMonthsData: []
    property var currentPanchanga: null
    property string liveGhadiTime: "00:00"

    // Component configurations
    compactRepresentation: CompactRepresentation {}
    fullRepresentation: Kaladarshana {
        id: kaladarshanaView
        showTools: false
    }

    // Format helper to get DD-MM-YYYY
    function getTodayString() {
        var d = new Date();
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return `${day}-${m}-${y}`;
    }

    // Day tithi label including the kshaya (lapsed) tithi, e.g. "Saptami-Ashtami"
    function tithiDisplay(d) {
        if (!d) return "";
        var base = d.tithi || d.tithi_1 || "";
        return d.tithi_kshaya ? `${base}-${d.tithi_kshaya}` : base;
    }

    // Build query parameters string from plasmoid settings
    function buildQueryString(extraParams) {
        var params = [
            `lat=${configLatitude}`,
            `lon=${configLongitude}`,
            `alt=${configAltitude}`,
            `tz=${configTimezone}`,
            `lang=${configLang}`,
            `calendar_system=${configCalendarSystem}`,
            `month_system=${configMonthSystem}`,
            `festival_rule=${configFestivalRule}`,
            `tithi_mode=${configTithiMode}`,
            `ayanamsa=${configAyanamsa}`
        ];
        if (extraParams) {
            params.push(extraParams);
        }
        return params.join('&');
    }

    function fetchDay(dateStr) {
        var xhr = new XMLHttpRequest();
        var buster = "_t=" + Date.now();
        var query = buildQueryString(`date=${dateStr}&${buster}`);
        xhr.open("GET", `http://127.0.0.1:8642/day?${query}`, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    if (dateStr === getTodayString()) {
                        currentPanchanga = data;
                        liveGhadiTime = data.ghadi;

                        if (threeMonthsData) {
                            var tmp = threeMonthsData.slice();
                            var changed = false;
                            for (var i = 0; i < tmp.length; i++) {
                                if (tmp[i] && tmp[i].date === dateStr) {
                                    tmp[i] = data;
                                    changed = true;
                                    break;
                                }
                            }
                            if (changed) {
                                threeMonthsData = tmp;
                            }
                        }

                        if (typeof kaladarshanaView !== 'undefined' && kaladarshanaView && kaladarshanaView.selectedDayData && kaladarshanaView.selectedDayData.date === dateStr) {
                            kaladarshanaView.selectedDayData = data;
                        }
                    }
                } catch(e) {
                    console.error("Failed to parse day response: ", e);
                }
            }
        };
        xhr.send();
    }

    // Asynchronous network fetch for 3 consecutive months to cover full Hindu lunar month range
    function fetchThreeMonths(year, month) {
        var prevY = year;
        var prevM = month - 1;
        if (prevM === 0) { prevM = 12; prevY -= 1; }
        
        var nextY = year;
        var nextM = month + 1;
        if (nextM === 13) { nextM = 1; nextY += 1; }
        
        var results = { "prev": [], "curr": [], "next": [] };
        var completed = 0;
        
        function handleCompleted() {
            completed++;
            if (completed === 3) {
                var combined = [];
                combined = combined.concat(results.prev);
                combined = combined.concat(results.curr);
                combined = combined.concat(results.next);
                threeMonthsData = combined;
            }
        }
        
        function fetchSingle(y, m, key) {
            var xhr = new XMLHttpRequest();
            var buster = "_t=" + Date.now();
            var query = buildQueryString("year=" + y + "&month=" + m + "&" + buster);
            xhr.open("GET", "http://127.0.0.1:8642/month?" + query, true);
            xhr.onreadystatechange = function() {
                if (xhr.readyState === XMLHttpRequest.DONE) {
                    if (xhr.status === 200) {
                        try {
                            results[key] = JSON.parse(xhr.responseText);
                        } catch(e) {
                            console.error("Failed to parse month data for", y, m, e);
                            results[key] = [];
                        }
                    } else {
                        results[key] = [];
                    }
                    handleCompleted();
                }
            };
            xhr.send();
        }
        
        fetchSingle(prevY, prevM, "prev");
        fetchSingle(year, month, "curr");
        fetchSingle(nextY, nextM, "next");
    }

    // Reload all data on configuration changes
    function reloadAll() {
        fetchDay(getTodayString());
        fetchThreeMonths(currentYear, currentMonth);
    }

    function getGregorianMonthName(m) {
        var byLang = {
            "en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
            "iast": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
            "sa": ["जनवरी", "फेब्रुवरी", "मार्च", "एप्रिल्", "मे", "जून्", "जुलै", "अगस्त्", "सितम्बर्", "अक्तूबर्", "नवम्बर्", "दिसम्बर्"],
            "kn": ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"]
        };
        var names = byLang[I18n.normalizeLang(configLang)];
        return names[m - 1];
    }

    function formatGregorianDateStr(dateStr) {
        if (!dateStr) return "";
        var parts = dateStr.split('-');
        if (parts.length < 3) return dateStr;
        var day = parseInt(parts[0]);
        var monthIdx = parseInt(parts[1]);
        var year = parts[2];
        return `${day} ${getGregorianMonthName(monthIdx)} ${year}`;
    }



    property bool _syncingFromBackend: false

    function syncConfigFromBackend(onDone) {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/config?_t=" + Date.now(), true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    try {
                        var cfg = JSON.parse(xhr.responseText);
                        _syncingFromBackend = true;
                        var changed = false;
                        if (cfg.ayanamsa && cfg.ayanamsa !== plasmoid.configuration.ayanamsa) {
                            plasmoid.configuration.ayanamsa = cfg.ayanamsa;
                            changed = true;
                        }
                        if (cfg.calendar_system && cfg.calendar_system !== plasmoid.configuration.calendarSystem) {
                            plasmoid.configuration.calendarSystem = cfg.calendar_system;
                            changed = true;
                        }
                        if (cfg.month_system && cfg.month_system !== plasmoid.configuration.monthSystem) {
                            plasmoid.configuration.monthSystem = cfg.month_system;
                            changed = true;
                        }
                        if (cfg.lang && cfg.lang !== plasmoid.configuration.lang) {
                            plasmoid.configuration.lang = cfg.lang;
                            changed = true;
                        }
                        if (typeof cfg.lat === "number" && Math.abs(cfg.lat - plasmoid.configuration.latitude) > 0.0001) {
                            plasmoid.configuration.latitude = cfg.lat;
                            changed = true;
                        }
                        if (typeof cfg.lon === "number" && Math.abs(cfg.lon - plasmoid.configuration.longitude) > 0.0001) {
                            plasmoid.configuration.longitude = cfg.lon;
                            changed = true;
                        }
                        if (cfg.city && cfg.city !== plasmoid.configuration.locationName) {
                            plasmoid.configuration.locationName = cfg.city;
                            changed = true;
                        }
                        _syncingFromBackend = false;
                        if (changed && !onDone) {
                            reloadAll();
                        }
                    } catch(e) {
                        _syncingFromBackend = false;
                    }
                }
                if (onDone) onDone();
            }
        };
        xhr.send();
    }

    // Periodic timer to sync current day data and update Ghadi-Pal time
    Timer {
        interval: 5000
        running: true
        repeat: true
        onTriggered: {
            todayDateString = getTodayString();
            syncConfigFromBackend(function() {
                fetchDay(getTodayString());
            });
        }
    }

    // Initial load
    Component.onCompleted: {
        syncConfigFromBackend(function() {
            reloadAll();
        });
    }
}
