import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import QtQuick.Window
import org.kde.kirigami as Kirigami
import "../contents/ui"
import "../contents/ui/I18n.js" as I18n

Window {
    id: root
    readonly property string configLang: I18n.normalizeLang(plasmoid.configuration.lang)
    title: I18n.tr("common.appTitle", configLang) + (plasmoid.configuration.cityName ? " – " + plasmoid.configuration.cityName : "")
    width: 1240
    height: 790
    minimumWidth: 960
    minimumHeight: 620
    visible: false
    color: "#0c0e14"

    property QtObject plasmoid: QtObject {
        property QtObject configuration: QtObject {
            property string lang: "en"
            property double latitude: 23.1765
            property double longitude: 75.7885
            property double altitude: 511.0
            property double timezone: 5.5
            property string calendarSystem: "shaka"
            property string monthSystem: "amavasyanta"
            property string festivalRule: "vaishnava"
            property string tithiMode: "traditional"
            property string ayanamsa: "lahiri"
            property string cityName: ""
            property string locationName: ""
        }
    }

    function i18n(text) { return text; }
    function i18nc(context, text) { return text; }
    function i18nd(context, text) { return text; }
    function i18nct(context, comment, text) { return text; }

    readonly property double configLatitude: plasmoid.configuration.latitude
    readonly property double configLongitude: plasmoid.configuration.longitude
    readonly property double configAltitude: plasmoid.configuration.altitude
    readonly property double configTimezone: plasmoid.configuration.timezone
    readonly property string configCalendarSystem: plasmoid.configuration.calendarSystem
    readonly property string configMonthSystem: plasmoid.configuration.monthSystem
    readonly property string configFestivalRule: plasmoid.configuration.festivalRule
    readonly property string configTithiMode: plasmoid.configuration.tithiMode
    readonly property string configAyanamsa: plasmoid.configuration.ayanamsa

    onConfigLangChanged: reloadAll()
    onConfigLatitudeChanged: reloadAll()
    onConfigLongitudeChanged: reloadAll()
    onConfigAltitudeChanged: reloadAll()
    onConfigTimezoneChanged: reloadAll()
    onConfigCalendarSystemChanged: reloadAll()
    onConfigMonthSystemChanged: reloadAll()
    onConfigFestivalRuleChanged: reloadAll()
    onConfigTithiModeChanged: reloadAll()
    onConfigAyanamsaChanged: reloadAll()

    property bool expanded: true

    property int currentYear: new Date().getFullYear()
    property int currentMonth: new Date().getMonth() + 1

    property string todayDateString: getTodayString()
    property string currentlyViewedDateString: getTodayString()

    property var threeMonthsData: []
    property var currentPanchanga: null
    property string liveGhadiTime: "00:00"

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
                    }
                } catch(e) {
                    console.error("Failed to parse day response: ", e);
                }
            }
        };
        xhr.send();
    }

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

    function applyConfig(data) {
        if (!data) return;
        plasmoid.configuration.lang = I18n.normalizeLang(data.lang || plasmoid.configuration.lang);
        plasmoid.configuration.latitude = (data.lat !== undefined) ? data.lat : plasmoid.configuration.latitude;
        plasmoid.configuration.longitude = (data.lon !== undefined) ? data.lon : plasmoid.configuration.longitude;
        plasmoid.configuration.altitude = (data.alt !== undefined) ? data.alt : plasmoid.configuration.altitude;
        plasmoid.configuration.timezone = (data.tz !== undefined) ? data.tz : plasmoid.configuration.timezone;
        plasmoid.configuration.calendarSystem = data.calendar_system || plasmoid.configuration.calendarSystem;
        plasmoid.configuration.monthSystem = data.month_system || plasmoid.configuration.monthSystem;
        plasmoid.configuration.festivalRule = data.festival_rule || plasmoid.configuration.festivalRule;
        plasmoid.configuration.tithiMode = data.tithi_mode || plasmoid.configuration.tithiMode;
        plasmoid.configuration.ayanamsa = data.ayanamsa || plasmoid.configuration.ayanamsa;
        if (data.city) plasmoid.configuration.cityName = data.city;
        if (data.city) plasmoid.configuration.locationName = data.city;
        if (data.city) {
            root.title = I18n.tr("common.appTitle", root.configLang) + " – " + data.city;
        }
        reloadAll();
    }

    function fetchConfig() {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/config", true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    try {
                        applyConfig(JSON.parse(xhr.responseText));
                    } catch(e) {
                        console.error("Failed to parse config response: ", e);
                        reloadAll();
                    }
                } else {
                    reloadAll();
                }
            }
        };
        xhr.send();
    }

    function reloadAll() {
        fetchDay(getTodayString());
        fetchThreeMonths(currentYear, currentMonth);
    }

    function getGregorianMonthName(m) {
        var names = [
            i18n("January"), i18n("February"), i18n("March"), i18n("April"),
            i18n("May"), i18n("June"), i18n("July"), i18n("August"),
            i18n("September"), i18n("October"), i18n("November"), i18n("December")
        ];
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

    Timer {
        interval: 5000
        running: true
        repeat: true
        onTriggered: {
            todayDateString = getTodayString();
            fetchDay(getTodayString());
        }
    }

    Component.onCompleted: {
        // Set the window icon before the window is shown: a static `icon:`
        // binding on a qml6 Window can abort loading, so we assign it here.
        // Prefer a direct file URL (theme-independent, always resolves to the
        // installed PNG) and keep the themed "kalayantra" name as fallback.
        try { root.icon.source = Qt.resolvedUrl("../contents/images/kalayantra.png") } catch (e) { }
        try { root.icon.name = "kalayantra" } catch (e) { }
        // Align the app identifier with the desktop file (org.kalayantra.app)
        // so Plasma can match the window to the icon on the taskbar/titlebar.
        try { Qt.application.name = "kalayantra" } catch (e) { }
        fetchConfig();
        // The window must become visible only after the icon is in place, or
        // the window manager may commit an icon-less titlebar at map time.
        try { root.visible = true } catch (e) { }
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: 0

        // Vedic-Kalayantra inspired Cosmic Amber Header Banner
        Rectangle {
            Layout.fillWidth: true
            implicitHeight: 58
            gradient: Gradient {
                orientation: Gradient.Horizontal
                GradientStop { position: 0.0; color: "#1c1208" }
                GradientStop { position: 0.5; color: "#0f172a" }
                GradientStop { position: 1.0; color: "#1c1208" }
            }

            Rectangle {
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.bottom: parent.bottom
                height: 1
                color: Qt.rgba(0.96, 0.62, 0.04, 0.35)
            }

            RowLayout {
                anchors.fill: parent
                anchors.leftMargin: 16
                anchors.rightMargin: 16
                spacing: 12

                // Golden य emblem
                Rectangle {
                    implicitWidth: 36
                    implicitHeight: 36
                    radius: 10
                    border.color: "#fcd34d"
                    border.width: 1
                    gradient: Gradient {
                        GradientStop { position: 0.0; color: "#f59e0b" }
                        GradientStop { position: 1.0; color: "#b45309" }
                    }
                    Label {
                        anchors.centerIn: parent
                        text: "य"
                        color: "#090d16"
                        font.bold: true
                        font.pixelSize: 18
                    }
                }

                ColumnLayout {
                    spacing: 1
                    RowLayout {
                        spacing: 8
                        Label {
                            text: I18n.tr("common.appTitle", root.configLang)
                            font.bold: true
                            font.pixelSize: 17
                            color: "#fef3c7"
                        }
                        Rectangle {
                            radius: 99
                            color: Qt.rgba(0.96, 0.62, 0.04, 0.18)
                            border.color: Qt.rgba(0.96, 0.62, 0.04, 0.4)
                            border.width: 1
                            implicitWidth: badgeLbl.implicitWidth + 14
                            implicitHeight: badgeLbl.implicitHeight + 4
                            Label {
                                id: badgeLbl
                                anchors.centerIn: parent
                                text: ({
                                    "en": "OFFLINE VEDIC ENGINE",
                                    "iast": "OFFLINE VEDIKA-YANTRA",
                                    "sa": "अन्तर्जालरहितं वैदिकयन्त्रम्",
                                    "kn": "ಆಫ್‌ಲೈನ್ ವೇದ ಪಂಚಾಂಗ ಯಂತ್ರ"
                                })[root.configLang]
                                color: "#fcd34d"
                                font.bold: true
                                font.pixelSize: 9
                            }
                        }
                    }
                    Label {
                        text: ({
                            "en": "Swiss Ephemeris Panchanga, Dharmashastra Rules, Jyotisha Reasoning & Muhurta",
                            "iast": "Swiss Ephemeris Pañcāṅga, Dharmaśāstra-niyama, Jyotiṣa-vivecana & Muhūrta",
                            "sa": "स्विस्-पञ्चाङ्गम्, धर्मशास्त्रनियमाः, ज्योतिषविवेचनं मुहूर्ताश्च",
                            "kn": "ಸ್ವಿಸ್ ಎಫೆಮೆರಿಸ್ ಪಂಚಾಂಗ, ಧರ್ಮಶಾಸ್ತ್ರ ನಿಯಮಗಳು, ಜ್ಯೋತಿಷ್ಯ ಮತ್ತು ಮುಹೂರ್ತ"
                        })[root.configLang]
                        color: "#94a3b8"
                        font.pixelSize: 11
                    }
                }

                Item { Layout.fillWidth: true }

                // Live Ghadi pill
                Rectangle {
                    radius: 10
                    color: Qt.rgba(0.96, 0.62, 0.04, 0.12)
                    border.color: Qt.rgba(0.96, 0.62, 0.04, 0.35)
                    border.width: 1
                    implicitWidth: ghadiPill.implicitWidth + 18
                    implicitHeight: ghadiPill.implicitHeight + 10
                    Label {
                        id: ghadiPill
                        anchors.centerIn: parent
                        text: I18n.tr("panchanga.ghadi", root.configLang) + ": " + root.liveGhadiTime
                        color: "#fbbf24"
                        font.bold: true
                        font.pixelSize: 12
                    }
                }
            }
        }

        Kaladarshana {
            Layout.fillWidth: true
            Layout.fillHeight: true
            showTools: true
        }

        // Cosmic Footer Bar
        Rectangle {
            Layout.fillWidth: true
            implicitHeight: 28
            color: "#090d16"
            Rectangle {
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                height: 1
                color: Qt.rgba(0.58, 0.64, 0.72, 0.18)
            }
            RowLayout {
                anchors.fill: parent
                anchors.leftMargin: 16
                anchors.rightMargin: 16
                Label {
                    text: I18n.tr("common.appTitle", root.configLang) + " · " + ({
                        "en": "Swiss Ephemeris & Dharmashastra",
                        "iast": "Swiss Ephemeris & Dharmaśāstra",
                        "sa": "स्विस्-पञ्चाङ्गं धर्मशास्त्रं च",
                        "kn": "ಸ್ವಿಸ್ ಎಫೆಮೆರಿಸ್ ಮತ್ತು ಧರ್ಮಶಾಸ್ತ್ರ"
                    })[root.configLang]
                    color: "#64748b"
                    font.pixelSize: 10
                }
                Item { Layout.fillWidth: true }
                Label {
                    text: "॥ यतो धर्मस्ततो जयः ॥"
                    color: "#d97706"
                    font.pixelSize: 11
                }
                Item { Layout.fillWidth: true }
                Label {
                    text: `Ayanāṁśa: ${root.configAyanamsa}`
                    color: "#64748b"
                    font.pixelSize: 10
                }
            }
        }
    }
}