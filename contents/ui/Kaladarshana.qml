import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

Item {
    id: kaladarshana
    implicitWidth: 1024
    implicitHeight: 640

    Layout.preferredWidth: implicitWidth
    Layout.preferredHeight: implicitHeight
    Layout.minimumWidth: 900
    Layout.minimumHeight: 580

    readonly property string langCode: I18n.normalizeLang(root.configLang)
    readonly property var uiTxt: ({
        "en": {
            "saura": "Saura", "paksha": "Paksha", "goToToday": "Go to Today",
            "openApp": "Open App", "openAppTip": "Open the full application",
            "selectDay": "Select a day", "kshaya": "Kshaya", "sunrise": "Sunrise",
            "suryaNakshatra": "Surya Nakshatra:", "lagna": "Lagna:", "agnivasa": "Agnivasa:",
            "sunMoonTimes": "Daily Sun & Moon Times:", "rise": "Rise:", "set": "Set:", "brahma": "Brahma:",
            "periods": "Auspicious / Inauspicious Periods:",
            "abhijit": "Abhijit Muhurta:", "vijaya": "Vijaya Muhurta:", "godhuli": "Godhuli Muhurta:",
            "nishita": "Nishita Kaal:", "rahuKala": "Rahu Kala:", "yamaghanta": "Yamaghanta:", "gulika": "Gulika:",
            "choghadiya": "Choghadiya Muhurtas:", "daytime": "Daytime", "nighttime": "Nighttime",
            "currentGhadi": "Current Ghadi:Vipal time:",
            "shaka": "Shaka", "vikram": "Vikram", "kali": "Kali",
            "weekdays": ["Bhanu", "Indu", "Bhauma", "Saumya", "Guru", "Bhargava", "Sthira"],
            "shortMonths": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
            "months": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
        },
        "iast": {
            "saura": "Saura", "paksha": "Pakṣa", "goToToday": "Adya gaccha",
            "openApp": "App udghāṭaya", "openAppTip": "Pūrṇa-yantraṁ udghāṭaya",
            "selectDay": "Dinaṁ cinotu", "kshaya": "Kṣaya", "sunrise": "Sūryodayaḥ",
            "suryaNakshatra": "Sūrya-nakṣatram:", "lagna": "Lagna:", "agnivasa": "Agnivāsaḥ:",
            "sunMoonTimes": "Dainika-sūrya-candra-kālāḥ:", "rise": "Udayaḥ:", "set": "Astaḥ:", "brahma": "Brāhma:",
            "periods": "Śubhāśubha-kālāḥ:",
            "abhijit": "Abhijin-muhūrtaḥ:", "vijaya": "Vijaya-muhūrtaḥ:", "godhuli": "Godhūli-muhūrtaḥ:",
            "nishita": "Niśītha-kālaḥ:", "rahuKala": "Rāhu-kālaḥ:", "yamaghanta": "Yamaghaṇṭā:", "gulika": "Gulikaḥ:",
            "choghadiya": "Caughaḍiyā-muhūrtāḥ:", "daytime": "Divasaḥ", "nighttime": "Rātriḥ",
            "currentGhadi": "Vartamāna-ghaṭī-vipala-kālaḥ:",
            "shaka": "Śaka", "vikram": "Vikrama", "kali": "Kali",
            "weekdays": ["Bhānu", "Indu", "Bhauma", "Saumya", "Guru", "Bhārgava", "Sthira"],
            "shortMonths": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
            "months": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
        },
        "sa": {
            "saura": "सौरः", "paksha": "पक्षः", "goToToday": "अद्य गच्छतु",
            "openApp": "अनुप्रयोगं उद्घाटयतु", "openAppTip": "पूर्णानुप्रयोगं उद्घाटयतु",
            "selectDay": "दिनं चिनोतु", "kshaya": "क्षयः", "sunrise": "सूर्योदयः",
            "suryaNakshatra": "सूर्यनक्षत्रम्:", "lagna": "लग्नम्:", "agnivasa": "अग्निवासः:",
            "sunMoonTimes": "दैनिकसूर्यचन्द्रकालाः:", "rise": "उदयः:", "set": "अस्तः:", "brahma": "ब्राह्मः:",
            "periods": "शुभाशुभकालाः:",
            "abhijit": "अभिजिन्मुहूर्तः:", "vijaya": "विजयमुहूर्तः:", "godhuli": "गोधूलिमुहूर्तः:",
            "nishita": "निशीथकालः:", "rahuKala": "राहुकालः:", "yamaghanta": "यमघण्टा:", "gulika": "गुलिकः:",
            "choghadiya": "चौघडियामुहूर्ताः:", "daytime": "दिवसः", "nighttime": "रात्रिः",
            "currentGhadi": "वर्तमानघटीविपलकालः:",
            "shaka": "शकः", "vikram": "विक्रमः", "kali": "कलिः",
            "weekdays": ["भानुः", "इन्दुः", "भौमः", "सौम्यः", "गुरुः", "भार्गवः", "स्थिरः"],
            "shortMonths": ["जन", "फेब", "मार्च", "एप्रि", "मे", "जून", "जुलै", "अग", "सित", "अक्तू", "नव", "दिस"],
            "months": ["जनवरी", "फेब्रुवरी", "मार्च", "एप्रिल्", "मे", "जून्", "जुलै", "अगस्त्", "सितम्बर्", "अक्तूबर्", "नवम्बर्", "दिसम्बर्"]
        },
        "kn": {
            "saura": "ಸೌರ", "paksha": "ಪಕ್ಷ", "goToToday": "ಇಂದಿನ ದಿನಕ್ಕೆ ಹೋಗಿ",
            "openApp": "ಆ್ಯಪ್ ತೆರೆಯಿರಿ", "openAppTip": "ಪೂರ್ಣ ಅಪ್ಲಿಕೇಶನ್ ತೆರೆಯಿರಿ",
            "selectDay": "ದಿನವನ್ನು ಆಯ್ಕೆಮಾಡಿ", "kshaya": "ಕ್ಷಯ", "sunrise": "ಸೂರ್ಯೋದಯ",
            "suryaNakshatra": "ಸೂರ್ಯ ನಕ್ಷತ್ರ:", "lagna": "ಲಗ್ನ:", "agnivasa": "ಅಗ್ನಿವಾಸ:",
            "sunMoonTimes": "ದೈನಂದಿನ ಸೂರ್ಯ-ಚಂದ್ರ ಸಮಯ:", "rise": "ಉದಯ:", "set": "ಅಸ್ತ:", "brahma": "ಬ್ರಾಹ್ಮೀ:",
            "periods": "ಶುಭ / ಅಶುಭ ಕಾಲಗಳು:",
            "abhijit": "ಅಭಿಜಿತ್ ಮುಹೂರ್ತ:", "vijaya": "ವಿಜಯ ಮುಹೂರ್ತ:", "godhuli": "ಗೋಧೂಳಿ ಮುಹೂರ್ತ:",
            "nishita": "ನಿಶೀಥ ಕಾಲ:", "rahuKala": "ರಾಹುಕಾಲ:", "yamaghanta": "ಯಮಗಂಡಕಾಲ:", "gulika": "ಗುಳಿಕಕಾಲ:",
            "choghadiya": "ಚೌಘಡಿಯಾ ಮುಹೂರ್ತಗಳು:", "daytime": "ಹಗಲು", "nighttime": "ರಾತ್ರಿ",
            "currentGhadi": "ಪ್ರಸ್ತುತ ಘಟಿ:ವಿಪಲ ಸಮಯ:",
            "shaka": "ಶಕ", "vikram": "ವಿಕ್ರಮ", "kali": "ಕಲಿ",
            "weekdays": ["ಭಾನು", "ಇಂದು", "ಭೌಮ", "ಸೌಮ್ಯ", "ಗುರು", "ಭಾರ್ಗವ", "ಸ್ಥಿರ"],
            "shortMonths": ["ಜನ", "ಫೆಬ್ರ", "ಮಾರ್ಚ್", "ಏಪ್ರಿ", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗ", "ಸೆಪ್ಟೆ", "ಅಕ್ಟೋ", "ನವೆಂ", "ಡಿಸೆಂ"],
            "months": ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"]
        }
    })
    function txt(key) {
        var t = uiTxt[langCode];
        if (!t || t[key] === undefined) return "[MISSING:" + langCode + ":" + key + "]";
        return t[key];
    }

    property var selectedDayData: null
    property bool userSelectedDate: false
    property bool editingDate: false
    // Widget-mode renders Panchanga only; the standalone app enables all tools.
    property bool showTools: false
    property var tabKeys: ["nav.panchanga", "nav.kundali", "nav.hora", "nav.muhurtaSelector", "nav.ashtakoota", "nav.gochara", "nav.festivals", "nav.kalavidya", "nav.settings"]
    
    function navigateToDate(y, m, d) {
        var dateStr = `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
        root.currentYear = y;
        root.currentMonth = m;
        userSelectedDate = true;
        pendingSelectDate = dateStr;
        root.currentlyViewedDateString = dateStr;
        root.fetchThreeMonths(y, m);
    }
    
    // Helper to format astronomical element with active highlights (supports 2 or 3 limbs, e.g. Kshaya tithi)
    function formatAstroElement(el1, el1_end, el2, el2_end, activeIdx, isKrishna, survives, mode, el3, el3_end, kshayaTag) {
        if (!el1) return "--";
        var color = isKrishna ? "#3daee9" : "#ffb300";

        function fmtPart(name, endStr, tag) {
            if (!name || name === "--") return "";
            var label = tag ? `${name} <font color='#e67e22'>(${tag})</font>` : name;
            return (endStr && endStr !== "--") ? `${label} <font color='${color}'>${endStr}</font>` : label;
        }

        var parts = [];
        parts.push({ idx: 1, html: fmtPart(el1, el1_end, "") });
        var p2 = fmtPart(el2, el2_end, kshayaTag || "");
        if (p2) parts.push({ idx: 2, html: p2 });
        var p3 = fmtPart(el3, el3_end, "");
        if (p3) parts.push({ idx: 3, html: p3 });

        // The active index (1, 2, or 3) is resolved by the engine: for "today" it
        // follows the clock (the limb actually running now), for other dates it
        // is the day-anchored limb for the configured tithi mode.
        var primary = activeIdx;

        var rendered = [];
        for (var i = 0; i < parts.length; i++) {
            var item = parts[i];
            if (primary === item.idx) {
                rendered.push(`<b>👉 ${item.html}</b>`);
            } else if (primary === 1 || primary === 2 || primary === 3) {
                rendered.push(`<font color='#888888'>${item.html}</font>`);
            } else {
                rendered.push(item.html);
            }
        }
        return rendered.join(" &nbsp;&nbsp;•&nbsp;&nbsp; ");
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

    function getSortedFestivalDots(festivals) {
        if (!festivals || festivals.length === 0) return [];
        
        var getPriority = function(color) {
            if (color === "#2ecc71") return 1; // Major Festival (Green)
            if (color === "#3daee9" || color === "#3498db") return 2; // Ekadashi (Blue)
            if (color === "#e67e22" || color === "#ff6b00") return 3; // Sankranti (Orange)
            if (color === "#f1c40f") return 4; // Amritasiddhi Yoga (Gold)
            if (color === "#9b59b6") return 5; // Sankashti Chaturthi (Purple)
            if (color === "#f59e0b" || color === "#14b8a6") return 6; // Math / Family
            if (color === "#e91e63" || color === "#ff4081" || color === "#8e44ad") return 7; // Custom / Private
            if (color === "#7f8c8d") return 9; // Anadhyayana (Subtle)
            return 8; // Other
        };
        
        var list = [];
        for (var i = 0; i < festivals.length; i++) {
            list.push(festivals[i]);
        }
        list.sort(function(a, b) {
            return getPriority(a.color) - getPriority(b.color);
        });
        return list.slice(0, 3);
    }
    property var gridItems: []

    // Hindu month navigation state
    property string selectedMasaName: ""
    property int selectedShakaYear: 0
    property string pendingSelectDate: ""
    property var selectedMonthDays: []

    onSelectedMasaNameChanged: updateGrid()
    onSelectedShakaYearChanged: updateGrid()

    Connections {
        target: root
        function onThreeMonthsDataChanged() {
            updateGrid();
        }
    }

    Connections {
        target: kundaliView
        function onRequestAnalysis() {
            if (kaladarshana.showTools) {
                var idx = kaladarshana.tabKeys.indexOf("nav.analyse");
                if (idx < 0) {
                    kaladarshana.tabKeys = kaladarshana.tabKeys.concat(["nav.analyse"]);
                    idx = kaladarshana.tabKeys.length - 1;
                }
                detailTabBar.currentIndex = idx;
                analysisView.runWithParams(kundaliView.currentParamsObject());
            } else {
                kundaliView.analyze();
            }
        }
    }

    // Helper to format Gregorian Month name
    function getGregorianMonthName(m) {
        return kaladarshana.txt("months")[m - 1];
    }

    // Filter and update the active grid list
    function updateGrid() {
        var days = [];
        if (root.threeMonthsData) {
            for (var i = 0; i < root.threeMonthsData.length; i++) {
                var day = root.threeMonthsData[i];
                if (day && day.masa === selectedMasaName && day.shaka_year === selectedShakaYear) {
                    days.push(day);
                }
            }
        }
        selectedMonthDays = days;
        gridItems = generateHinduGridItems(days);
    }

    function generateHinduGridItems(days) {
        if (!days || days.length === 0) return [];
        
        var grid = [];
        
        // Find the weekday of the first day
        var parts = days[0].date.split('-');
        var firstDayDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        var firstWeekday = firstDayDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        
        // Front padding
        for (var i = 0; i < firstWeekday; i++) {
            grid.push({ "type": "empty" });
        }
        
        // Days
        for (var d = 0; d < days.length; d++) {
            var dayData = days[d];
            dayData.type = "day";
            grid.push(dayData);
        }
        
        // End padding to fill up to 42 cells
        while (grid.length < 42) {
            grid.push({ "type": "empty" });
        }
        
        return grid;
    }

    // Slide animation properties
    property string slideDirection: "none"
    property string tempMasaName: ""
    property int tempShakaYear: 0
    property string tempTargetDate: ""

    function commitGridData() {
        selectedMasaName = tempMasaName;
        selectedShakaYear = tempShakaYear;
        updateGrid();
        
        if (tempTargetDate) {
            var foundTargetInMonth = null;
            for (var j = 0; j < selectedMonthDays.length; j++) {
                if (selectedMonthDays[j].date === tempTargetDate) {
                    foundTargetInMonth = selectedMonthDays[j];
                    break;
                }
            }
            if (foundTargetInMonth) {
                selectedDayData = foundTargetInMonth;
            } else if (selectedMonthDays.length > 0) {
                if (!userSelectedDate) {
                    selectedDayData = selectedMonthDays[0];
                }
            }
        }
    }

    SequentialAnimation {
        id: slideAnimation
        
        ParallelAnimation {
            NumberAnimation {
                target: calendarGrid
                property: "x"
                to: slideDirection === "next" ? -150 : (slideDirection === "prev" ? 150 : 0)
                duration: 120
                easing.type: Easing.OutQuad
            }
            NumberAnimation {
                target: calendarGrid
                property: "opacity"
                to: slideDirection === "none" ? 1.0 : 0.0
                duration: 120
            }
        }
        
        ScriptAction {
            script: {
                commitGridData();
                calendarGrid.x = slideDirection === "next" ? 150 : (slideDirection === "prev" ? -150 : 0);
            }
        }
        
        ParallelAnimation {
            NumberAnimation {
                target: calendarGrid
                property: "x"
                to: 0
                duration: 150
                easing.type: Easing.OutQuad
            }
            NumberAnimation {
                target: calendarGrid
                property: "opacity"
                to: 1.0
                duration: 150
            }
        }
        
        onFinished: {
            slideDirection = "none";
        }
    }

    function prevHinduMonth() {
        slideDirection = "prev";
        var days = selectedMonthDays;
        if (days.length === 0) return;
        
        var parts = days[0].date.split('-');
        var date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        date.setDate(date.getDate() - 15);
        
        var targetY = date.getFullYear();
        var targetM = date.getMonth() + 1;
        var targetD = date.getDate();
        
        root.currentYear = targetY;
        root.currentMonth = targetM;
        
        userSelectedDate = false;
        pendingSelectDate = `${String(targetD).padStart(2, '0')}-${String(targetM).padStart(2, '0')}-${targetY}`;
        root.currentlyViewedDateString = pendingSelectDate;
        root.fetchThreeMonths(targetY, targetM);
    }

    function nextHinduMonth() {
        slideDirection = "next";
        var days = selectedMonthDays;
        if (days.length === 0) return;
        
        var parts = days[days.length - 1].date.split('-');
        var date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        date.setDate(date.getDate() + 15);
        
        var targetY = date.getFullYear();
        var targetM = date.getMonth() + 1;
        var targetD = date.getDate();
        
        root.currentYear = targetY;
        root.currentMonth = targetM;
        
        userSelectedDate = false;
        pendingSelectDate = `${String(targetD).padStart(2, '0')}-${String(targetM).padStart(2, '0')}-${targetY}`;
        root.currentlyViewedDateString = pendingSelectDate;
        root.fetchThreeMonths(targetY, targetM);
    }

    function initializeData() {
        if (root.threeMonthsData && root.threeMonthsData.length > 0) {
            var targetDate = pendingSelectDate;
            if (!targetDate) {
                if (userSelectedDate && selectedDayData) {
                    targetDate = selectedDayData.date;
                } else {
                    targetDate = root.currentlyViewedDateString || root.todayDateString;
                }
            }
            
            var foundDay = null;
            for (var i = 0; i < root.threeMonthsData.length; i++) {
                if (root.threeMonthsData[i] && root.threeMonthsData[i].date === targetDate) {
                    foundDay = root.threeMonthsData[i];
                    break;
                }
            }
            
            if (!foundDay && root.threeMonthsData.length > 0) {
                foundDay = root.threeMonthsData[0];
            }
            
            if (foundDay) {
                tempMasaName = foundDay.masa;
                tempShakaYear = foundDay.shaka_year;
                tempTargetDate = targetDate;
                
                if (slideDirection === "none") {
                    commitGridData();
                } else {
                    slideAnimation.start();
                }
            }
            
            pendingSelectDate = "";
        }
    }

    Component.onCompleted: {
        initializeData();
    }

    // Refresh grid items when three-month window data changes
    Connections {
        target: root
 
        function onThreeMonthsDataChanged() {
            initializeData();
        }

        function onExpandedChanged() {
            if (root.expanded) {
                userSelectedDate = false;
                selectedDayData = null;
                root.currentlyViewedDateString = root.todayDateString;
                pendingSelectDate = root.todayDateString;
                root.currentYear = new Date().getFullYear();
                root.currentMonth = new Date().getMonth() + 1;
                root.fetchThreeMonths(root.currentYear, root.currentMonth);
                initializeData();
            } else {
                userSelectedDate = false;
                selectedDayData = null;
                pendingSelectDate = "";
                root.currentlyViewedDateString = "";
                initializeData();
            }
        }
    }

    GridLayout {
        id: mainGridLayout
        anchors.fill: parent
        anchors.margins: Kirigami.Units.largeSpacing
        // Tools other than Panchanga own the whole panel; the calendar grid is
        // only kept beside the details card on the Panchanga tab.
        columns: kaladarshana.showTools && detailTabBar.currentIndex !== 0
                 ? 1
                 : (width > Kirigami.Units.gridUnit * 28 ? 2 : 1)
        rows: width > Kirigami.Units.gridUnit * 28 ? 1 : 2
        columnSpacing: Kirigami.Units.largeSpacing
        rowSpacing: Kirigami.Units.largeSpacing

        // Left/Top Panel: Calendar Control & Grid
        ColumnLayout {
            Layout.fillWidth: true
            Layout.fillHeight: true
            spacing: Kirigami.Units.largeSpacing
            visible: !kaladarshana.showTools || detailTabBar.currentIndex === 0

            // Month Navigation Header
            RowLayout {
                Layout.fillWidth: true
                
                Button {
                    icon.name: "go-previous"
                    flat: true
                    onClicked: prevHinduMonth()
                }

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 2
                    
                    Kirigami.Heading {
                        level: 3
                        text: {
                            if (root.configCalendarSystem === "saura") {
                                return selectedMasaName + " · " + kaladarshana.txt("saura");
                            }
                            return selectedDayData ? (selectedDayData.paksha ? `${selectedMasaName} ${selectedDayData.paksha} ${kaladarshana.txt("paksha")}` : selectedMasaName) : selectedMasaName;
                        }
                        font.bold: true
                        Layout.fillWidth: true
                        horizontalAlignment: Text.AlignHCenter
                        color: Kirigami.Theme.highlightColor
                    }

                    Label {
                        text: (selectedMonthDays && selectedMonthDays.length > 0) ? `${selectedMonthDays[0].era_name} ${selectedMonthDays[0].era_year}` : `Śaka ${selectedShakaYear}`
                        font.bold: true
                        font.pixelSize: Kirigami.Units.gridUnit * 0.8
                        Layout.fillWidth: true
                        horizontalAlignment: Text.AlignHCenter
                    }

                    Label {
                        text: {
                            var days = selectedMonthDays;
                            if (days.length === 0) return "";
                            var startDay = days[0];
                            var endDay = days[days.length - 1];
                            
                            var startParts = startDay.date.split('-');
                            var endParts = endDay.date.split('-');
                            
                            var getShortMonthName = function(m) {
                                return kaladarshana.txt("shortMonths")[m - 1];
                            };
                            
                            var startMonth = getShortMonthName(parseInt(startParts[1]));
                            var endMonth = getShortMonthName(parseInt(endParts[1]));
                            
                            var startD = parseInt(startParts[0]);
                            var endD = parseInt(endParts[0]);
                            
                            var startY = startParts[2];
                            var endY = endParts[2];
                            
                            if (startY === endY) {
                                return `${startD} ${startMonth} – ${endD} ${endMonth} ${startY}`;
                            } else {
                                return `${startD} ${startMonth} ${startY} – ${endD} ${endMonth} ${endY}`;
                            }
                        }
                        opacity: 0.7
                        font.pixelSize: Kirigami.Units.gridUnit * 0.75
                        Layout.fillWidth: true
                        horizontalAlignment: Text.AlignHCenter
                    }
                }

                Button {
                    icon.name: "go-jump-today"
                    flat: true
                    display: AbstractButton.IconOnly
                    ToolTip.text: kaladarshana.txt("goToToday")
                    ToolTip.visible: hovered
                    onClicked: {
                        var today = new Date();
                        kaladarshana.navigateToDate(today.getFullYear(), today.getMonth() + 1, today.getDate());
                    }
                }

                Button {
                    icon.name: "go-next"
                    flat: true
                    onClicked: nextHinduMonth()
                }

                Button {
                    text: kaladarshana.txt("openApp")
                    icon.name: "kalayantra"
                    visible: !kaladarshana.showTools
                    ToolTip.text: kaladarshana.txt("openAppTip")
                    ToolTip.visible: hovered
                    onClicked: {
                        var req = new XMLHttpRequest();
                        req.open("GET", "http://127.0.0.1:8642/launch_app", true);
                        req.send();
                    }
                }
            }

            // Viewport container to enable slide/swipe animations
            Item {
                id: gridViewport
                Layout.fillWidth: true
                Layout.fillHeight: true
                clip: true

                // Calendar Grid containing both Week Header and Days
                GridLayout {
                    id: calendarGrid
                    width: parent.width
                    height: parent.height
                    columns: 7
                    columnSpacing: Kirigami.Units.smallSpacing
                    rowSpacing: Kirigami.Units.smallSpacing

                // Weekday Header Labels (Row 1)
                Repeater {
                    model: kaladarshana.txt("weekdays")
                    
                    Label {
                        text: modelData
                        font.bold: true
                        horizontalAlignment: Text.AlignHCenter
                        font.pixelSize: Kirigami.Units.gridUnit * 0.7
                        opacity: 0.8
                        Layout.fillWidth: true
                        Layout.preferredWidth: 0
                    }
                }

                // Calendar Days (Rows 2-7)
                Repeater {
                    model: kaladarshana.gridItems

                    Item {
                        id: cell
                        Layout.fillWidth: true
                        Layout.fillHeight: true
                        Layout.preferredWidth: 0

                        Rectangle {
                            anchors.fill: parent
                            radius: 4
                            visible: modelData && modelData.type === "day"
                            
                            // Visual theme logic based on Shukla/Krishna Pakshas and Today's highlight
                            color: {
                                if (!modelData || modelData.type !== "day") return "transparent";
                                var isToday = (modelData.date === root.getTodayString());
                                if (modelData.is_krishna_paksha) {
                                    if (cellMouse.containsMouse) return "#1c252c";
                                    return isToday ? "#162836" : "#121b22";
                                } else {
                                    if (cellMouse.containsMouse) return "#2f270a";
                                    return isToday ? "#332c11" : "#201a05";
                                }
                            }

                            Behavior on color {
                                ColorAnimation { duration: 150 }
                            }
                            
                            border.width: {
                                if (!modelData || modelData.type !== "day") return 0;
                                if (kaladarshana.selectedDayData && kaladarshana.selectedDayData.date === modelData.date) {
                                    return 2.5;
                                }
                                if (modelData.date === root.getTodayString()) {
                                    return 2.5;
                                }
                                return 1;
                            }

                            border.color: {
                                if (!modelData || modelData.type !== "day") return "transparent";
                                if (kaladarshana.selectedDayData && kaladarshana.selectedDayData.date === modelData.date) {
                                    return Kirigami.Theme.highlightColor;
                                }
                                if (modelData.date === root.getTodayString()) {
                                    return "#3daee9"; // Cyan outline for actual today's date
                                }
                                return modelData.is_krishna_paksha ? "#2e3b46" : "#c69b12";
                            }

                            // Dynamic cell text content
                            ColumnLayout {
                                anchors.centerIn: parent
                                spacing: 2
                                
                                Label {
                                    text: modelData && modelData.type === "day"
                                          ? (root.configCalendarSystem === "saura"
                                             ? (modelData.solar_day ? modelData.solar_day : "–")
                                             : (modelData.tithi_kshaya_num ? `${modelData.tithi_num}-${modelData.tithi_kshaya_num}` : modelData.tithi_num))
                                          : ""
                                    font.bold: true
                                    font.pixelSize: Kirigami.Units.gridUnit * 0.85
                                    color: modelData && modelData.is_krishna_paksha ? "#9eb1c2" : "#ffe473"
                                    Layout.alignment: Qt.AlignHCenter
                                }

                                Label {
                                    text: modelData && modelData.type === "day" ? `(${parseInt(modelData.date.split('-')[0])})` : ""
                                    font.pixelSize: Kirigami.Units.gridUnit * 0.55
                                    opacity: 0.7
                                    color: modelData && modelData.is_krishna_paksha ? "#9eb1c2" : "#ffe473"
                                    Layout.alignment: Qt.AlignHCenter
                                }
                            }

                            // Horizontal row of up to 3 priority-sorted indicators at top right
                            RowLayout {
                                id: indicatorDots
                                anchors.top: parent.top
                                anchors.right: parent.right
                                anchors.topMargin: 4
                                anchors.rightMargin: 4
                                spacing: 2
                                visible: !!(modelData && modelData.festivals && modelData.festivals.length > 0)
                                
                                Repeater {
                                    model: kaladarshana.getSortedFestivalDots(modelData ? modelData.festivals : [])
                                    Rectangle {
                                        width: 7
                                        height: 7
                                        radius: 3.5
                                        color: modelData.color || "#2ecc71"
                                    }
                                }
                            }
                        }

                        MouseArea {
                            id: cellMouse
                            anchors.fill: parent
                            hoverEnabled: modelData ? modelData.type === "day" : false
                            enabled: modelData ? modelData.type === "day" : false
                            onClicked: {
                                kaladarshana.selectedDayData = modelData;
                                kaladarshana.userSelectedDate = true;
                                root.currentlyViewedDateString = modelData.date;
                            }
                        }
                    }
                }
            }
        }
        }

        // Right/Bottom Panel: Panchanga Details Card
        Kirigami.Card {
            id: detailsCard
            Layout.fillWidth: mainGridLayout.columns === 1
            Layout.fillHeight: true
            Layout.minimumWidth: mainGridLayout.columns === 1 ? 250 : 340
            Layout.preferredWidth: mainGridLayout.columns === 1 ? -1 : 380
            
            // Slate/Warm tinted card background depending on Paksha
            background: Rectangle {
                radius: 8
                color: {
                    if (!kaladarshana.selectedDayData) return Kirigami.Theme.backgroundColor;
                    return kaladarshana.selectedDayData.is_krishna_paksha ? "#141c22" : "#1a1608";
                }
                border.color: kaladarshana.selectedDayData && kaladarshana.selectedDayData.is_krishna_paksha ? "#2e3b46" : "#d4af37"
                border.width: 1.5
            }

            contentItem: ColumnLayout {
                spacing: 4

                TabBar {
                    id: detailTabBar
                    Layout.fillWidth: true
                    visible: kaladarshana.showTools
                    background: Rectangle {
                        color: "#0f172a"
                        radius: 8
                        border.color: Qt.rgba(0.96, 0.62, 0.04, 0.25)
                        border.width: 1
                    }

                    Repeater {
                        model: kaladarshana.tabKeys
                        TabButton {
                            text: I18n.tr(modelData, kaladarshana.langCode)
                            contentItem: Label {
                                text: parent.text
                                font.bold: parent.checked
                                font.pixelSize: Kirigami.Units.gridUnit * 0.78
                                color: parent.checked ? "#fde68a" : "#94a3b8"
                                horizontalAlignment: Text.AlignHCenter
                                verticalAlignment: Text.AlignVCenter
                                elide: Text.ElideRight
                            }
                            background: Rectangle {
                                radius: 7
                                color: parent.checked
                                    ? Qt.rgba(0.96, 0.62, 0.04, 0.22)
                                    : (parent.hovered ? Qt.rgba(1, 1, 1, 0.05) : "transparent")
                                border.color: parent.checked ? "#f59e0b" : "transparent"
                                border.width: parent.checked ? 1 : 0
                            }
                        }
                    }
                }

                StackLayout {
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    currentIndex: kaladarshana.showTools ? detailTabBar.currentIndex : 0

                    Flickable {
                        clip: true
                        contentHeight: detailsLayout.implicitHeight
                        Layout.fillWidth: true
                        Layout.fillHeight: true
                
                ColumnLayout {
                    id: detailsLayout
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.leftMargin: 16
                    anchors.rightMargin: 16
                    spacing: Kirigami.Units.largeSpacing * 1.5



                    // Detail Card Header
                    ColumnLayout {
                        Layout.fillWidth: true
                        // Editable Gregorian Date Row
                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 2
                            
                            // Normal state: clickable label
                            MouseArea {
                                id: gregDateClickArea
                                Layout.fillWidth: true
                                implicitHeight: labelGregDate.implicitHeight
                                cursorShape: Qt.PointingHandCursor
                                visible: !kaladarshana.editingDate
                                hoverEnabled: true
                                
                                Label {
                                    id: labelGregDate
                                    anchors.left: parent.left
                                    anchors.right: parent.right
                                    text: kaladarshana.selectedDayData ? kaladarshana.formatGregorianDateStr(kaladarshana.selectedDayData.date) : ""
                                    font.pixelSize: Kirigami.Units.gridUnit * 0.75
                                    opacity: 0.8
                                    font.underline: gregDateClickArea.containsMouse
                                }
                                
                                onClicked: {
                                    if (kaladarshana.selectedDayData) {
                                        var parts = kaladarshana.selectedDayData.date.split('-');
                                        editDateInput.text = `${parts[0]}-${parts[1]}-${parts[2]}`;
                                        kaladarshana.editingDate = true;
                                        editDateInput.forceActiveFocus();
                                    }
                                }
                            }

                            // Editing state: editable text input
                            TextField {
                                id: editDateInput
                                Layout.fillWidth: true
                                placeholderText: "DD-MM-YYYY"
                                visible: kaladarshana.editingDate
                                
                                function commitEdit() {
                                    var txt = text.trim();
                                    var regex = /^(\d{2})-(\d{2})-(\d{4})$/;
                                    var match = txt.match(regex);
                                    if (!match) {
                                        showError("Invalid format. Use DD-MM-YYYY.");
                                        return;
                                    }
                                    var d = parseInt(match[1]);
                                    var m = parseInt(match[2]);
                                    var y = parseInt(match[3]);
                                    
                                    if (m < 1 || m > 12) {
                                        showError("Invalid month (1-12).");
                                        return;
                                    }
                                    if (d < 1 || d > 31) {
                                        showError("Invalid day (1-31).");
                                        return;
                                    }
                                    
                                    var parsedDate = new Date(y, m - 1, d);
                                    if (parsedDate.getFullYear() !== y || parsedDate.getMonth() !== (m - 1) || parsedDate.getDate() !== d) {
                                        showError("Invalid calendar date.");
                                        return;
                                    }
                                    
                                    inlineErrorMsg.visible = false;
                                    kaladarshana.navigateToDate(y, m, d);
                                    kaladarshana.editingDate = false;
                                }
                                
                                function cancelEdit() {
                                    inlineErrorMsg.visible = false;
                                    kaladarshana.editingDate = false;
                                }
                                
                                function showError(msg) {
                                    inlineErrorMsg.text = msg;
                                    inlineErrorMsg.visible = true;
                                }

                                Keys.onReturnPressed: commitEdit()
                                Keys.onEnterPressed: commitEdit()
                                Keys.onEscapePressed: cancelEdit()
                                
                                onActiveFocusChanged: {
                                    if (!activeFocus && kaladarshana.editingDate) {
                                        var txt = text.trim();
                                        var regex = /^(\d{2})-(\d{2})-(\d{4})$/;
                                        var match = txt.match(regex);
                                        if (match) {
                                            var d = parseInt(match[1]);
                                            var m = parseInt(match[2]);
                                            var y = parseInt(match[3]);
                                            var parsedDate = new Date(y, m - 1, d);
                                            if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && parsedDate.getFullYear() === y && parsedDate.getMonth() === (m - 1) && parsedDate.getDate() === d) {
                                                commitEdit();
                                                return;
                                            }
                                        }
                                        cancelEdit();
                                    }
                                }
                            }

                            Kirigami.InlineMessage {
                                id: inlineErrorMsg
                                Layout.fillWidth: true
                                type: Kirigami.MessageType.Error
                                showCloseButton: true
                                visible: false
                            }
                        }


                         Kirigami.Heading {
                             level: 2
                             text: {
                                 if (!kaladarshana.selectedDayData) return kaladarshana.txt("selectDay");
                                 var d = kaladarshana.selectedDayData;
                                 if (root.configCalendarSystem === "saura") {
                                     return `${d.masa} · ${d.solar_day}`;
                                 }
                                 return root.tithiDisplay(d);
                             }
                             color: kaladarshana.selectedDayData && kaladarshana.selectedDayData.is_krishna_paksha ? "#7094b3" : "#ffcc00"
                             font.bold: true
                         }

                        Label {
                            text: kaladarshana.selectedDayData ? (root.configCalendarSystem === "saura"
                                ? `${kaladarshana.selectedDayData.vaara} • ${kaladarshana.selectedDayData.ayana} • ${kaladarshana.selectedDayData.ritu}`
                                : (kaladarshana.selectedDayData.paksha ? `${kaladarshana.selectedDayData.paksha} Paksha • ${kaladarshana.selectedDayData.vaara}` : kaladarshana.selectedDayData.vaara)) : ""
                            font.bold: true
                            font.pixelSize: Kirigami.Units.gridUnit * 0.85
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 4
                            visible: kaladarshana.selectedDayData && kaladarshana.selectedDayData.festivals && kaladarshana.selectedDayData.festivals.length > 0
                            Layout.topMargin: 4
                            Layout.bottomMargin: 4

                            Repeater {
                                model: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.festivals : []
                                Label {
                                    text: modelData.anniversary_display ? `${modelData.name}<br/><font size="-1" color="#888888">${modelData.anniversary_display}</font>` : modelData.name
                                    textFormat: Text.RichText
                                    font.bold: true
                                    font.pixelSize: Kirigami.Units.gridUnit * 0.95
                                    color: modelData.color || "#2ecc71"
                                    Layout.fillWidth: true
                                    wrapMode: Text.WordWrap

                                    ToolTip.visible: festivalMouse.containsMouse
                                    ToolTip.text: (modelData.description ? modelData.description + "\n" : "") + (modelData.rule ? (({ "en": "Rule:", "iast": "Niyamaḥ:", "sa": "नियमः:", "kn": "ನಿಯಮ:" })[kaladarshana.langCode] + " " + modelData.rule) : "")

                                    MouseArea {
                                        id: festivalMouse
                                        anchors.fill: parent
                                        hoverEnabled: true
                                    }
                                }
                            }
                        }
                    }

                    Kirigami.Separator { Layout.fillWidth: true }

                    // Detailed Astronomical Grid
                    GridLayout {
                        columns: 2
                        rowSpacing: Kirigami.Units.smallSpacing * 1.5
                        columnSpacing: Kirigami.Units.largeSpacing * 1.5
                        Layout.fillWidth: true

                        // Row: Masa
                        Label { text: I18n.tr("panchanga.masa", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label { text: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.masa : "--"; Layout.fillWidth: true; wrapMode: Text.WordWrap }

                        // Row: Tithi
                        Label { text: I18n.tr("panchanga.tithi", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label {
                            text: {
                                if (!kaladarshana.selectedDayData) return "--";
                                var d = kaladarshana.selectedDayData;
                                var kshayaTag = d.tithi_kshaya ? kaladarshana.txt("kshaya") : "";
                                return kaladarshana.formatAstroElement(
                                    d.tithi_1,
                                    d.tithi_1_end,
                                    d.tithi_2,
                                    d.tithi_2_end,
                                    d.tithi_active_idx,
                                    d.is_krishna_paksha,
                                    d.tithi_survives,
                                    root.configTithiMode,
                                    d.tithi_3,
                                    d.tithi_3_end,
                                    kshayaTag
                                );
                            }
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Nakshatra
                        Label { text: I18n.tr("panchanga.nakshatra", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label {
                            text: {
                                if (!kaladarshana.selectedDayData) return "--";
                                return kaladarshana.formatAstroElement(
                                    kaladarshana.selectedDayData.nakshatra_1,
                                    kaladarshana.selectedDayData.nakshatra_1_end,
                                    kaladarshana.selectedDayData.nakshatra_2,
                                    kaladarshana.selectedDayData.nakshatra_2_end,
                                    kaladarshana.selectedDayData.nakshatra_active_idx,
                                    kaladarshana.selectedDayData.is_krishna_paksha,
                                    kaladarshana.selectedDayData.nakshatra_survives,
                                    root.configTithiMode
                                );
                            }
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Sūrya Nakṣatra
                        Label {
                            text: kaladarshana.txt("suryaNakshatra")
                            font.bold: true
                            opacity: 0.8
                        }
                        Label {
                            text: {
                                if (!kaladarshana.selectedDayData) return "--";
                                if (kaladarshana.selectedDayData.surya_nakshatra_survives) {
                                    return kaladarshana.selectedDayData.surya_nakshatra_1;
                                }
                                return kaladarshana.formatAstroElement(
                                    kaladarshana.selectedDayData.surya_nakshatra_1,
                                    kaladarshana.selectedDayData.surya_nakshatra_1_end,
                                    kaladarshana.selectedDayData.surya_nakshatra_2,
                                    kaladarshana.selectedDayData.surya_nakshatra_2_end,
                                    kaladarshana.selectedDayData.surya_nakshatra_active_idx,
                                    false,
                                    false,
                                    root.configTithiMode
                                );
                            }
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Yoga
                        Label { text: I18n.tr("panchanga.yoga", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8; visible: root.configCalendarSystem !== "saura" }
                        Label {
                            visible: root.configCalendarSystem !== "saura"
                            text: {
                                if (!kaladarshana.selectedDayData) return "--";
                                return kaladarshana.formatAstroElement(
                                    kaladarshana.selectedDayData.yoga_1,
                                    kaladarshana.selectedDayData.yoga_1_end,
                                    kaladarshana.selectedDayData.yoga_2,
                                    kaladarshana.selectedDayData.yoga_2_end,
                                    kaladarshana.selectedDayData.yoga_active_idx,
                                    kaladarshana.selectedDayData.is_krishna_paksha,
                                    kaladarshana.selectedDayData.yoga_survives,
                                    root.configTithiMode
                                );
                            }
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Karana
                        Label { text: I18n.tr("panchanga.karana", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8; visible: root.configCalendarSystem !== "saura" }
                        Label {
                            visible: root.configCalendarSystem !== "saura"
                            text: {
                                if (!kaladarshana.selectedDayData) return "--";
                                return kaladarshana.formatAstroElement(
                                    kaladarshana.selectedDayData.karana_1,
                                    kaladarshana.selectedDayData.karana_1_end,
                                    kaladarshana.selectedDayData.karana_2,
                                    kaladarshana.selectedDayData.karana_2_end,
                                    kaladarshana.selectedDayData.karana_active_idx,
                                    kaladarshana.selectedDayData.is_krishna_paksha,
                                    kaladarshana.selectedDayData.karana_survives,
                                    root.configTithiMode
                                );
                            }
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Ritu & Ayana
                        Label { text: I18n.tr("panchanga.ritu", kaladarshana.langCode) + " & " + I18n.tr("panchanga.ayana", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label { text: kaladarshana.selectedDayData ? `${kaladarshana.selectedDayData.ritu} • ${kaladarshana.selectedDayData.ayana}` : "--"; Layout.fillWidth: true; wrapMode: Text.WordWrap }

                        // Row: Jovian Samvatsara & Years
                        Label { text: I18n.tr("panchanga.samvatsara", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label { 
                            text: kaladarshana.selectedDayData ? `${kaladarshana.selectedDayData.samvatsara}` : "--"
                            font.bold: true
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        Label { text: I18n.tr("panchanga.eraYears", kaladarshana.langCode) + ":"; font.bold: true; opacity: 0.8 }
                        Label { 
                            text: kaladarshana.selectedDayData ? `${kaladarshana.txt("shaka")} ${kaladarshana.selectedDayData.shaka_year} • ${kaladarshana.txt("vikram")} ${kaladarshana.selectedDayData.vikram_year} • ${kaladarshana.txt("kali")} ${kaladarshana.selectedDayData.kali_year}` : "--"
                            font.pixelSize: Kirigami.Units.gridUnit * 0.7
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }

                        // Row: Lagna (at sunrise) & its adhipati
                        Label {
                            text: kaladarshana.txt("lagna")
                            font.bold: true
                            opacity: 0.8
                        }
                        Label {
                            text: kaladarshana.selectedDayData
                                  ? (kaladarshana.selectedDayData.lagna_live
                                     ? `${kaladarshana.selectedDayData.lagna_live} (${kaladarshana.selectedDayData.lagna_live_adhipati}) · ${kaladarshana.txt("sunrise")}: ${kaladarshana.selectedDayData.lagna}`
                                     : `${kaladarshana.selectedDayData.lagna} (${kaladarshana.selectedDayData.lagna_adhipati})`)
                                  : "--"
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                        }
                    }

                    Kirigami.Separator { Layout.fillWidth: true }

                    // Sunrise, Sunset, Moonrise, Moonset Timings
                    ColumnLayout {
                        Layout.fillWidth: true
                        spacing: Kirigami.Units.smallSpacing * 1.5

                        Label { text: kaladarshana.txt("sunMoonTimes"); font.bold: true }
                        
                        GridLayout {
                            columns: 3
                            rowSpacing: 6
                            columnSpacing: Kirigami.Units.largeSpacing * 1.5
                            Layout.fillWidth: true
                            
                            ColumnLayout {
                                spacing: 4
                                Label { text: `☀️ ${kaladarshana.txt("rise")} ${kaladarshana.selectedDayData ? kaladarshana.selectedDayData.sunrise : "--"}` }
                                Label { text: `☀️ ${kaladarshana.txt("set")}  ${kaladarshana.selectedDayData ? kaladarshana.selectedDayData.sunset : "--"}` }
                            }

                            ColumnLayout {
                                spacing: 4
                                Label { text: `🌙 ${kaladarshana.txt("rise")} ${kaladarshana.selectedDayData ? kaladarshana.selectedDayData.moonrise : "--"}` }
                                Label { text: `🌙 ${kaladarshana.txt("set")}  ${kaladarshana.selectedDayData ? kaladarshana.selectedDayData.moonset : "--"}` }
                            }

                            ColumnLayout {
                                spacing: 4
                                Label { text: `✨ ${kaladarshana.txt("brahma")}` }
                                Label { text: `${kaladarshana.selectedDayData ? kaladarshana.selectedDayData.brahma_muhurta : "--"}` }
                            }
                        }
                    }

                    // Auspicious/Inauspicious segments
                    ColumnLayout {
                        Layout.fillWidth: true
                        spacing: Kirigami.Units.smallSpacing * 1.5

                        Label { text: kaladarshana.txt("periods"); font.bold: true }
                        
                        GridLayout {
                            columns: 2
                            rowSpacing: Kirigami.Units.smallSpacing * 1.2
                            columnSpacing: Kirigami.Units.largeSpacing * 1.5

                            Label { text: kaladarshana.txt("abhijit") }
                            Label { text: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.abhijit_muhurta : "--"; font.bold: true; color: "#2ecc71" }

                            Label { text: kaladarshana.txt("vijaya") }
                            Label { text: kaladarshana.selectedDayData && kaladarshana.selectedDayData.vijaya_muhurta ? kaladarshana.selectedDayData.vijaya_muhurta : "--"; font.bold: true; color: "#2ecc71" }

                            Label { text: kaladarshana.txt("godhuli") }
                            Label { text: kaladarshana.selectedDayData && kaladarshana.selectedDayData.godhuli_muhurta ? kaladarshana.selectedDayData.godhuli_muhurta : "--"; font.bold: true; color: "#2ecc71" }

                            Label { text: kaladarshana.txt("nishita") }
                            Label { text: kaladarshana.selectedDayData && kaladarshana.selectedDayData.nishita_muhurta ? kaladarshana.selectedDayData.nishita_muhurta : "--"; font.bold: true; color: "#9b59b6" }

                            Label { text: kaladarshana.txt("agnivasa") }
                            Label {
                                text: kaladarshana.selectedDayData && kaladarshana.selectedDayData.agnivasa
                                    ? kaladarshana.selectedDayData.agnivasa.location
                                    : "--"
                                font.bold: true
                                color: kaladarshana.selectedDayData && kaladarshana.selectedDayData.agnivasa && kaladarshana.selectedDayData.agnivasa.auspicious
                                    ? "#2ecc71"
                                    : "#e74c3c"
                            }

                            Label { text: kaladarshana.txt("rahuKala") }
                            Label { text: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.rahu_kala : "--"; font.bold: true; color: "#e74c3c" }

                            Label { text: kaladarshana.txt("yamaghanta") }
                            Label { text: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.yamaghanta : "--"; font.bold: true; color: "#e74c3c" }

                            Label { text: kaladarshana.txt("gulika") }
                            Label { text: kaladarshana.selectedDayData ? kaladarshana.selectedDayData.gulika : "--"; font.bold: true; color: "#f1c40f" }
                        }
                    }



                    // Choghadiya Muhurtas Section
                    ColumnLayout {
                        Layout.fillWidth: true
                        spacing: Kirigami.Units.smallSpacing * 1.5

                        Label { text: kaladarshana.txt("choghadiya"); font.bold: true }

                        TabBar {
                            id: choghadiyaTabBar
                            Layout.fillWidth: true
                            TabButton { text: kaladarshana.txt("daytime") }
                            TabButton { text: kaladarshana.txt("nighttime") }
                        }

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 6

                            Repeater {
                                model: choghadiyaTabBar.currentIndex === 0 
                                       ? (kaladarshana.selectedDayData ? kaladarshana.selectedDayData.day_choghadiya : [])
                                       : (kaladarshana.selectedDayData ? kaladarshana.selectedDayData.night_choghadiya : [])
                                
                                RowLayout {
                                    Layout.fillWidth: true
                                    spacing: Kirigami.Units.smallSpacing
                                    
                                    Label {
                                        text: {
                                            if (modelData.nature === "Auspicious" || modelData.nature === "शुभ") return "🟢";
                                            if (modelData.nature === "Neutral" || modelData.nature === "सामान्य") return "🟡";
                                            return "🔴";
                                        }
                                    }
                                    
                                    Label {
                                        text: `${modelData.name}`
                                        font.bold: true
                                        Layout.preferredWidth: Kirigami.Units.gridUnit * 5
                                    }
                                    
                                    Label {
                                        text: `${modelData.end}`
                                        opacity: 0.9
                                        color: {
                                            if (modelData.nature === "Auspicious" || modelData.nature === "शुभ") return "#2ecc71";
                                            if (modelData.nature === "Neutral" || modelData.nature === "सामान्य") return "#f1c40f";
                                            return "#e74c3c";
                                        }
                                        font.bold: true
                                        horizontalAlignment: Text.AlignRight
                                        Layout.fillWidth: true
                                    }
                                }
                            }
                        }
                    }

                    // Live Ghadi-Vipal Display (Only visible for today's selected day)
                    RowLayout {
                        Layout.fillWidth: true
                        Layout.topMargin: Kirigami.Units.largeSpacing
                        visible: kaladarshana.selectedDayData && kaladarshana.selectedDayData.date === root.getTodayString()
                        
                        Label {
                            text: kaladarshana.txt("currentGhadi")
                            font.bold: true
                        }
                        
                        Label {
                            text: root.liveGhadiTime
                            font.bold: true
                            font.pixelSize: Kirigami.Units.gridUnit * 1.1
                            color: "#e67e22"
                        }
                    }
                }
                }

                        KundaliView {
                            id: kundaliView
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        HoraMuhurtaView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        AgnikaryaView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        AshtakootaView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        GocharaView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        FestivalDirectoryView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                            onJumpToDate: function(y, m, d) {
                                detailTabBar.currentIndex = 0;
                                kaladarshana.navigateToDate(y, m, d);
                            }
                        }

                        KalaVidyaView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        SettingsView {
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }

                        AnalysisView {
                            id: analysisView
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                        }
                    }
                }
            }
        }
}
