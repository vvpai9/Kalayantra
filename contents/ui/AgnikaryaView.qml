import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami

Item {
    id: view
    implicitWidth: 640
    implicitHeight: 560

    property var result: null

    readonly property var rashiNames: [
        "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)",
        "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)",
        "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)"
    ]

    readonly property var nakshatraNames: [
        "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
        "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
        "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
        "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
        "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
    ]

    readonly property var rashiNakshatras: [
        [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 8],
        [9, 10, 11], [11, 12, 13], [13, 14, 15], [15, 16, 17],
        [18, 19, 20], [20, 21, 22], [22, 23, 24], [24, 25, 26]
    ]

    function langKey() {
        if (typeof root !== "undefined" && root.configLang) return root.configLang;
        return (typeof plasmoid !== "undefined" && plasmoid.configuration) ? plasmoid.configuration.lang : "en";
    }

    function cfg(key, dflt) {
        if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
            var v = plasmoid.configuration[key];
            return (v === undefined || v === "") ? dflt : v;
        }
        return dflt;
    }

    function todayStr() {
        var d = new Date();
        return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    }

    function verdictColor(v) {
        if (v === "uttama") return "#2ecc71";
        if (v === "madhyama") return "#f39c12";
        return "#e74c3c";
    }

    function taraColor(status) {
        if (status === "excellent") return "#2ecc71";
        if (status === "auspicious") return "#27ae60";
        if (status === "caution") return "#f39c12";
        return "#e74c3c";
    }

    function chandraColor(status) {
        if (status === "auspicious") return "#2ecc71";
        if (status === "neutral") return "#f39c12";
        return "#e74c3c";
    }

    function agniColor(locCode) {
        if (locCode === "prithivi") return "#2ecc71";
        if (locCode === "akasha") return "#e67e22";
        return "#e74c3c";
    }

    function compute() {
        var dateText = dateField.text.trim();
        if (!/^\d{2}-\d{2}-\d{4}$/.test(dateText)) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = "Enter a valid start date as DD-MM-YYYY.";
            statusMessage.visible = true;
            return;
        }
        statusMessage.type = Kirigami.MessageType.Information;
        statusMessage.text = "Computing Tarabala, Chandrabala & Agnivasa muhurtas…";
        statusMessage.visible = true;

        var allowedNaks = view.rashiNakshatras[rashiCombo.currentIndex] || [0, 1, 2];
        var actualNakIdx = allowedNaks[nakCombo.currentIndex] !== undefined ? allowedNaks[nakCombo.currentIndex] : allowedNaks[0];
        var q = `date=${encodeURIComponent(dateText)}` +
                `&days=${daysSpin.value}` +
                `&janma_rashi=${rashiCombo.currentIndex}` +
                `&janma_nakshatra=${actualNakIdx}` +
                `&lat=${view.cfg("latitude", 23.1765)}` +
                `&lon=${view.cfg("longitude", 75.7885)}` +
                `&alt=${view.cfg("altitude", 0)}` +
                `&tz=${view.cfg("timezone", 5.5)}` +
                `&ayanamsa=${encodeURIComponent(view.cfg("ayanamsa", "lahiri"))}` +
                `&lang=${encodeURIComponent(langKey())}` +
                `&include_tables=true`;

        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/agnikarya?" + q, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    try {
                        view.result = JSON.parse(xhr.responseText);
                        statusMessage.visible = false;
                    } catch (e) {
                        statusMessage.type = Kirigami.MessageType.Error;
                        statusMessage.text = "Failed to parse Agnikarya response.";
                    }
                } else {
                    statusMessage.type = Kirigami.MessageType.Error;
                    statusMessage.text = `Engine error (${xhr.status}). Is the KalaSetu daemon running?`;
                }
            }
        };
        xhr.send();
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: Kirigami.Units.smallSpacing

        Kirigami.Heading {
            level: 4
            text: langKey() === "devanagari"
                ? "यज्ञ / होम / अग्निकार्य मुहूर्त (ताराबल · चन्द्रबल · अग्निवास)"
                : "Yagna / Homa / Agnikarya Muhurta (Tarabala · Chandrabala · Agnivasa)"
        }

        // Input controls bar
        GridLayout {
            Layout.fillWidth: true
            columns: 4
            columnSpacing: Kirigami.Units.smallSpacing
            rowSpacing: Kirigami.Units.smallSpacing

            Label { text: langKey() === "devanagari" ? "जन्म राशि:" : "Janma Rashi:"; font.bold: true }
            ComboBox {
                id: rashiCombo
                Layout.fillWidth: true
                model: view.rashiNames
                currentIndex: 0
                onCurrentIndexChanged: {
                    nakCombo.currentIndex = 0;
                }
            }

            Label { text: langKey() === "devanagari" ? "जन्म नक्षत्र:" : "Janma Nakshatra:"; font.bold: true }
            ComboBox {
                id: nakCombo
                Layout.fillWidth: true
                model: {
                    var indices = view.rashiNakshatras[rashiCombo.currentIndex] || [0, 1, 2];
                    var out = [];
                    for (var i = 0; i < indices.length; i++) {
                        out.push(view.nakshatraNames[indices[i]]);
                    }
                    return out;
                }
                currentIndex: 0
            }

            Label { text: langKey() === "devanagari" ? "आरम्भ दिनांक:" : "Start Date:"; font.bold: true }
            TextField {
                id: dateField
                Layout.fillWidth: true
                text: view.todayStr()
                placeholderText: "DD-MM-YYYY"
            }

            Label { text: langKey() === "devanagari" ? "अवधि (दिन):" : "Scan Days:"; font.bold: true }
            RowLayout {
                Layout.fillWidth: true
                SpinBox {
                    id: daysSpin
                    from: 1
                    to: 60
                    value: 15
                    editable: true
                }
                Button {
                    text: langKey() === "devanagari" ? "मुहूर्त खोजें" : "Find Muhurtas"
                    icon.name: "search"
                    onClicked: view.compute()
                }
            }
        }

        Kirigami.InlineMessage {
            id: statusMessage
            Layout.fillWidth: true
            visible: false
        }

        // Sub-tabs: Muhurta Selector | Tarabala Chakra | Agnivasa Table
        TabBar {
            id: subTabs
            Layout.fillWidth: true
            TabButton { text: langKey() === "devanagari" ? "अग्निकार्य मुहूर्त" : "Agnikarya Muhurtas" }
            TabButton { text: langKey() === "devanagari" ? "ताराबल चक्र" : "Tarabala Chakra" }
            TabButton { text: langKey() === "devanagari" ? "अग्निवास सारणी" : "Agnivasa Formula & Table" }
        }

        StackLayout {
            Layout.fillWidth: true
            Layout.fillHeight: true
            currentIndex: subTabs.currentIndex

            // Tab 0: Yagna / Homa / Agnikarya Muhurta Results
            ColumnLayout {
                Layout.fillWidth: true
                Layout.fillHeight: true
                spacing: Kirigami.Units.smallSpacing

                RowLayout {
                    Layout.fillWidth: true
                    visible: view.result !== null

                    Label {
                        text: view.result
                            ? `Suitable: ${view.result.summary.suitable_count} / ${view.result.summary.total_days} days  (Uttama: ${view.result.summary.uttama_count}, Madhyama: ${view.result.summary.madhyama_count})`
                            : ""
                        font.bold: true
                        color: "#2ecc71"
                        Layout.fillWidth: true
                    }

                    CheckBox {
                        id: suitableOnlyCheck
                        text: langKey() === "devanagari" ? "केवल शुभ दिन दिखाएँ" : "Suitable days only"
                        checked: false
                    }
                }

                ScrollView {
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    clip: true
                    ScrollBar.horizontal.policy: ScrollBar.AlwaysOff

                    ColumnLayout {
                        width: parent.width - 12
                        spacing: Kirigami.Units.smallSpacing

                        Repeater {
                            model: {
                                if (!view.result) return [];
                                return suitableOnlyCheck.checked ? view.result.suitable_days : view.result.days;
                            }

                            Rectangle {
                                Layout.fillWidth: true
                                implicitHeight: cardCol.implicitHeight + 16
                                radius: 6
                                color: Qt.rgba(Kirigami.Theme.textColor.r, Kirigami.Theme.textColor.g, Kirigami.Theme.textColor.b, 0.05)
                                border.color: view.verdictColor(modelData.verdict)
                                border.width: modelData.suitable ? 1.5 : 1

                                ColumnLayout {
                                    id: cardCol
                                    anchors.fill: parent
                                    anchors.margins: 8
                                    spacing: 4

                                    RowLayout {
                                        Layout.fillWidth: true
                                        Label {
                                            text: `${modelData.date} (${modelData.vaara}) · ${modelData.masa} ${modelData.paksha} ${modelData.tithi}`
                                            font.bold: true
                                            Layout.fillWidth: true
                                            wrapMode: Text.WordWrap
                                        }
                                        Rectangle {
                                            radius: 4
                                            color: view.verdictColor(modelData.verdict)
                                            implicitWidth: verdictLbl.implicitWidth + 12
                                            implicitHeight: verdictLbl.implicitHeight + 4
                                            Label {
                                                id: verdictLbl
                                                anchors.centerIn: parent
                                                text: `${modelData.verdict_label} (${modelData.score}/100)`
                                                color: "#ffffff"
                                                font.bold: true
                                                font.pixelSize: Kirigami.Units.gridUnit * 0.72
                                            }
                                        }
                                    }

                                    // 3 pillars: Agnivasa, Tarabala, Chandrabala
                                    GridLayout {
                                        Layout.fillWidth: true
                                        columns: 3
                                        columnSpacing: 8

                                        Label {
                                            Layout.fillWidth: true
                                            wrapMode: Text.WordWrap
                                            textFormat: Text.RichText
                                            text: `<b>Agnivasa:</b> <font color='${view.agniColor(modelData.agnivasa.location_code)}'>${modelData.agnivasa.location}</font><br/><font color='#888888' size='2'>${modelData.agnivasa.formula}</font>`
                                        }
                                        Label {
                                            Layout.fillWidth: true
                                            wrapMode: Text.WordWrap
                                            textFormat: Text.RichText
                                            text: `<b>Tarabala:</b> <font color='${view.taraColor(modelData.tarabala.status)}'>${modelData.tarabala.tara_name}</font><br/><font color='#888888' size='2'>${modelData.nakshatra} (${modelData.tarabala.paryaya_name})</font>`
                                        }
                                        Label {
                                            Layout.fillWidth: true
                                            wrapMode: Text.WordWrap
                                            textFormat: Text.RichText
                                            text: `<b>Chandrabala:</b> <font color='${view.chandraColor(modelData.chandrabala.status)}'>House ${modelData.chandrabala.house} (${modelData.chandrabala.status})</font><br/><font color='#888888' size='2'>Moon in ${modelData.moon_rashi}</font>`
                                        }
                                    }

                                    // Transition Agnivasa note
                                    Label {
                                        visible: modelData.agnivasa_after_transition !== null && modelData.agnivasa_after_transition !== undefined
                                        Layout.fillWidth: true
                                        wrapMode: Text.WordWrap
                                        opacity: 0.85
                                        font.pixelSize: Kirigami.Units.gridUnit * 0.75
                                        text: modelData.agnivasa_after_transition
                                            ? `After ${modelData.agnivasa_after_transition.starts_at} (${modelData.agnivasa_after_transition.tithi_name}): Agnivasa -> ${modelData.agnivasa_after_transition.location}`
                                            : ""
                                    }

                                    // Cautions / Blocking reasons
                                    Label {
                                        visible: (modelData.blocking_reasons && modelData.blocking_reasons.length > 0) || (modelData.cautions && modelData.cautions.length > 0)
                                        Layout.fillWidth: true
                                        wrapMode: Text.WordWrap
                                        color: "#e67e22"
                                        font.pixelSize: Kirigami.Units.gridUnit * 0.75
                                        text: {
                                            var msgs = [];
                                            if (modelData.blocking_reasons) msgs = msgs.concat(modelData.blocking_reasons);
                                            if (modelData.cautions) msgs = msgs.concat(modelData.cautions);
                                            return "Note: " + msgs.join(" · ");
                                        }
                                    }

                                    // Recommended Muhurta windows on suitable days
                                    Label {
                                        visible: modelData.suitable && modelData.recommended_windows && modelData.recommended_windows.length > 0
                                        Layout.fillWidth: true
                                        wrapMode: Text.WordWrap
                                        color: "#2ecc71"
                                        font.pixelSize: Kirigami.Units.gridUnit * 0.78
                                        text: {
                                            if (!modelData.recommended_windows) return "";
                                            var parts = [];
                                            for (var i = 0; i < modelData.recommended_windows.length; i++) {
                                                var w = modelData.recommended_windows[i];
                                                parts.push(`${w.name}: ${w.time}`);
                                            }
                                            return "Recommended Windows: " + parts.join("  |  ") + `  (Avoid Rahu: ${modelData.rahu_kala}, Yama: ${modelData.yamaghanta})`;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Tab 1: Tarabala Chakra (9 Taras x 3 Paryayas)
            ScrollView {
                Layout.fillWidth: true
                Layout.fillHeight: true
                clip: true
                ScrollBar.horizontal.policy: ScrollBar.AlwaysOff

                ColumnLayout {
                    width: parent.width - 12
                    spacing: Kirigami.Units.smallSpacing

                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        font.bold: true
                        text: view.result && view.result.tarabala_chakra
                            ? `Tarabala Chakra for Janma Nakshatra: ${view.result.tarabala_chakra.janma_nakshatra}`
                            : "Press Find Muhurtas to generate the Tarabala Chakra."
                    }

                    RowLayout {
                        Layout.fillWidth: true
                        spacing: 8
                        visible: view.result && view.result.tarabala_chakra

                        Label { text: "Tara"; font.bold: true; Layout.preferredWidth: 120 }
                        Label { text: "1st Paryaya"; font.bold: true; Layout.fillWidth: true }
                        Label { text: "2nd Paryaya"; font.bold: true; Layout.fillWidth: true }
                        Label { text: "3rd Paryaya"; font.bold: true; Layout.fillWidth: true }
                        Label { text: "Verdict"; font.bold: true; Layout.preferredWidth: 80 }
                    }

                    Repeater {
                        model: view.result && view.result.tarabala_chakra ? view.result.tarabala_chakra.rows : []

                        Rectangle {
                            Layout.fillWidth: true
                            implicitHeight: taraRow.implicitHeight + 10
                            radius: 4
                            color: Qt.rgba(Kirigami.Theme.textColor.r, Kirigami.Theme.textColor.g, Kirigami.Theme.textColor.b, 0.04)
                            border.color: view.taraColor(modelData.status)
                            border.width: 1

                            ColumnLayout {
                                id: taraRow
                                anchors.fill: parent
                                anchors.margins: 6
                                spacing: 2

                                RowLayout {
                                    Layout.fillWidth: true
                                    spacing: 8
                                    Label {
                                        text: `${modelData.tara_num}. ${modelData.tara_name}`
                                        font.bold: true
                                        color: view.taraColor(modelData.status)
                                        Layout.preferredWidth: 120
                                    }
                                    Label {
                                        text: modelData.nakshatras[0].nakshatra
                                        Layout.fillWidth: true
                                    }
                                    Label {
                                        text: modelData.nakshatras[1].nakshatra
                                        Layout.fillWidth: true
                                    }
                                    Label {
                                        text: modelData.nakshatras[2].nakshatra
                                        Layout.fillWidth: true
                                    }
                                    Label {
                                        text: modelData.auspicious ? "✓ Shubha" : "✗ Avoid"
                                        font.bold: true
                                        color: view.taraColor(modelData.status)
                                        Layout.preferredWidth: 80
                                    }
                                }
                                Label {
                                    text: modelData.effect
                                    opacity: 0.75
                                    font.pixelSize: Kirigami.Units.gridUnit * 0.72
                                    Layout.fillWidth: true
                                    wrapMode: Text.WordWrap
                                }
                            }
                        }
                    }
                }
            }

            // Tab 2: Agnivasa Formula & 30x7 Lookup Table
            ScrollView {
                Layout.fillWidth: true
                Layout.fillHeight: true
                clip: true

                ColumnLayout {
                    width: parent.width - 12
                    spacing: Kirigami.Units.smallSpacing

                    Rectangle {
                        Layout.fillWidth: true
                        implicitHeight: formulaCol.implicitHeight + 14
                        radius: 6
                        color: Qt.rgba(0.95, 0.61, 0.07, 0.12)
                        border.color: "#f39c12"
                        border.width: 1

                        ColumnLayout {
                            id: formulaCol
                            anchors.fill: parent
                            anchors.margins: 8
                            spacing: 4

                            Label {
                                text: view.result && view.result.agnivasa_table ? view.result.agnivasa_table.shloka : ""
                                font.bold: true
                                color: "#f39c12"
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                            }
                            Label {
                                text: view.result && view.result.agnivasa_table ? view.result.agnivasa_table.formula : ""
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                            }
                        }
                    }

                    // Header row for 30x7 table
                    RowLayout {
                        Layout.fillWidth: true
                        spacing: 4
                        visible: view.result && view.result.agnivasa_table
                        Label { text: "Tithi (1-30)"; font.bold: true; Layout.preferredWidth: 150 }
                        Repeater {
                            model: view.result && view.result.agnivasa_table ? view.result.agnivasa_table.vaaras : []
                            Label {
                                text: modelData.name.slice(0, 3) + " (" + modelData.vaara_num + ")"
                                font.bold: true
                                horizontalAlignment: Text.AlignHCenter
                                Layout.fillWidth: true
                            }
                        }
                    }

                    // 30 rows
                    Repeater {
                        model: view.result && view.result.agnivasa_table ? view.result.agnivasa_table.rows : []

                        RowLayout {
                            Layout.fillWidth: true
                            spacing: 4

                            Label {
                                text: `${modelData.tithi_num_30}. ${modelData.paksha.slice(0, 1)}-${modelData.tithi_name}`
                                font.pixelSize: Kirigami.Units.gridUnit * 0.72
                                elide: Text.ElideRight
                                Layout.preferredWidth: 150
                            }

                            Repeater {
                                model: modelData.cells
                                Rectangle {
                                    Layout.fillWidth: true
                                    implicitHeight: 22
                                    radius: 3
                                    color: modelData.location_code === "prithivi"
                                        ? Qt.rgba(0.18, 0.80, 0.44, 0.22)
                                        : (modelData.location_code === "akasha"
                                           ? Qt.rgba(0.90, 0.49, 0.13, 0.18)
                                           : Qt.rgba(0.91, 0.30, 0.24, 0.18))
                                    Label {
                                        anchors.centerIn: parent
                                        text: modelData.location_code === "prithivi" ? "Prithivi ✓"
                                            : (modelData.location_code === "akasha" ? "Akasha" : "Patala")
                                        color: view.agniColor(modelData.location_code)
                                        font.bold: modelData.auspicious
                                        font.pixelSize: Kirigami.Units.gridUnit * 0.68
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    onVisibleChanged: {
        if (visible && !view.result) view.compute();
    }
    Component.onCompleted: {
        if (visible) view.compute();
    }
}
