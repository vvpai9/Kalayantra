import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

Item {
    id: view
    implicitWidth: 440
    implicitHeight: 540

    property var horaResult: null
    property var muhurtaResult: null

    readonly property var uiTxt: ({
        "en": {
            "title": "Hora & Muhurta",
            "load": "Load",
            "invalidDate": "Enter a valid date as DD-MM-YYYY.",
            "loading": "Loading…",
            "horaTab": "Hora",
            "muhurtaTab": "Muhurta",
            "vaara": "Vaara:",
            "sunrise": "Sunrise",
            "sunset": "Sunset",
            "minDay": "min day",
            "minNight": "min night",
            "pressHora": "Press Load to compute the hourly lords.",
            "dayHoras": "Day Horas",
            "nightHoras": "Night Horas",
            "abhijit": "Abhijit Muhurta:",
            "rahuKala": "Rahu Kala:",
            "yama": "Yama:",
            "gulika": "Gulika:",
            "pressMuhurta": "Press Load to compute the 30 muhurtas.",
            "dayMuhurtas": "Day Muhurtas",
            "nightMuhurtas": "Night Muhurtas",
            "abhijitStar": "★ Abhijit"
        },
        "iast": {
            "title": "Horā & Muhūrtaḥ",
            "load": "Āropaya",
            "invalidDate": "Dināṅkaṁ DD-MM-YYYY rūpeṇa likhatu.",
            "loading": "Āropayate…",
            "horaTab": "Horā",
            "muhurtaTab": "Muhūrtaḥ",
            "vaara": "Vāraḥ:",
            "sunrise": "Sūryodayaḥ",
            "sunset": "Sūryāstaḥ",
            "minDay": "nimeṣāḥ (divasaḥ)",
            "minNight": "nimeṣāḥ (rātriḥ)",
            "pressHora": "Horā-svāminaḥ jñātuṁ Āropaya iti nudatu.",
            "dayHoras": "Divasa-horāḥ",
            "nightHoras": "Rātri-horāḥ",
            "abhijit": "Abhijin-muhūrtaḥ:",
            "rahuKala": "Rāhu-kālaḥ:",
            "yama": "Yamaghaṇṭā:",
            "gulika": "Gulikaḥ:",
            "pressMuhurta": "30 muhūrtān jñātuṁ Āropaya iti nudatu.",
            "dayMuhurtas": "Divasa-muhūrtāḥ",
            "nightMuhurtas": "Rātri-muhūrtāḥ",
            "abhijitStar": "★ Abhijit"
        },
        "sa": {
            "title": "होरा मुहूर्ताश्च",
            "load": "आरोपयतु",
            "invalidDate": "दिनाङ्कं DD-MM-YYYY रूपेण लिखतु।",
            "loading": "आरोप्यते…",
            "horaTab": "होरा",
            "muhurtaTab": "मुहूर्तः",
            "vaara": "वारः:",
            "sunrise": "सूर्योदयः",
            "sunset": "सूर्यास्तः",
            "minDay": "निमेषाः (दिवसः)",
            "minNight": "निमेषाः (रात्रिः)",
            "pressHora": "होरास्वामिनः ज्ञातुम् आरोपयतु इति नुदतु।",
            "dayHoras": "दिवसहोराः",
            "nightHoras": "रात्रिहोराः",
            "abhijit": "अभिजिन्मुहूर्तः:",
            "rahuKala": "राहुकालः:",
            "yama": "यमघण्टा:",
            "gulika": "गुलिकः:",
            "pressMuhurta": "३० मुहूर्तान् ज्ञातुम् आरोपयतु इति नुदतु।",
            "dayMuhurtas": "दिवसमुहूर्ताः",
            "nightMuhurtas": "रात्रिमुहूर्ताः",
            "abhijitStar": "★ अभिजित्"
        },
        "kn": {
            "title": "ಹೋರಾ ಮತ್ತು ಮುಹೂರ್ತ",
            "load": "ಲೋಡ್ ಮಾಡಿ",
            "invalidDate": "ದಿನಾಂಕವನ್ನು DD-MM-YYYY ರೂಪದಲ್ಲಿ ನಮೂದಿಸಿ.",
            "loading": "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
            "horaTab": "ಹೋರಾ",
            "muhurtaTab": "ಮುಹೂರ್ತ",
            "vaara": "ವಾರ:",
            "sunrise": "ಸೂರ್ಯೋದಯ",
            "sunset": "ಸೂರ್ಯಾಸ್ತ",
            "minDay": "ನಿಮಿಷ (ಹಗಲು)",
            "minNight": "ನಿಮಿಷ (ರಾತ್ರಿ)",
            "pressHora": "ಗಂಟೆಗಳ ಹೋರಾಧಿಪತಿಗಳನ್ನು ತಿಳಿಯಲು ಲೋಡ್ ಒತ್ತಿರಿ.",
            "dayHoras": "ಹಗಲಿನ ಹೋರೆಗಳು",
            "nightHoras": "ರಾತ್ರಿಯ ಹೋರೆಗಳು",
            "abhijit": "ಅಭಿಜಿತ್ ಮುಹೂರ್ತ:",
            "rahuKala": "ರಾಹುಕಾಲ:",
            "yama": "ಯಮಗಂಡ:",
            "gulika": "ಗುಳಿಕ:",
            "pressMuhurta": "30 ಮುಹೂರ್ತಗಳನ್ನು ಲೆಕ್ಕಹಾಕಲು ಲೋಡ್ ಒತ್ತಿರಿ.",
            "dayMuhurtas": "ಹಗಲಿನ ಮುಹೂರ್ತಗಳು",
            "nightMuhurtas": "ರಾತ್ರಿಯ ಮುಹೂರ್ತಗಳು",
            "abhijitStar": "★ ಅಭಿಜಿತ್"
        }
    })

    function langKey() {
        var raw = (typeof root !== "undefined" && root.configLang)
            ? root.configLang
            : ((typeof plasmoid !== "undefined" && plasmoid.configuration) ? plasmoid.configuration.lang : "en");
        return I18n.normalizeLang(raw);
    }

    function txt(key) {
        var lk = langKey();
        var table = uiTxt[lk];
        if (!table || table[key] === undefined) return "[MISSING:" + lk + ":" + key + "]";
        return table[key];
    }

    function todayStr() {
        var d = new Date();
        return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    }

    function parseDateStr(s) {
        var m = s.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (!m) return null;
        var d = parseInt(m[1]), mo = parseInt(m[2]), y = parseInt(m[3]);
        var dt = new Date(y, mo - 1, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
        return [y, mo, d];
    }

    function natureColor(c) {
        if (c === "Auspicious" || c === "Abhijit") return "#2ecc71";
        if (c === "Inauspicious") return "#e74c3c";
        return "#f1c40f";
    }

    function natureDot(c) {
        if (c === "Auspicious" || c === "Abhijit") return "🟢";
        if (c === "Inauspicious") return "🔴";
        return "🟡";
    }

    function cfg(key, dflt) {
        if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
            var v = plasmoid.configuration[key];
            return (v === undefined || v === "") ? dflt : v;
        }
        return dflt;
    }

    function load() {
        var parts = parseDateStr(dateField.text);
        if (!parts) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = txt("invalidDate");
            statusMessage.visible = true;
            return;
        }
        var q = `date=${String(parts[2]).padStart(2, '0')}-${String(parts[1]).padStart(2, '0')}-${parts[0]}` +
                `&tz=${view.cfg("timezone", 5.5)}` +
                `&lat=${view.cfg("latitude", 23.1765)}` +
                `&lon=${view.cfg("longitude", 75.7885)}` +
                `&alt=${view.cfg("altitude", 0)}` +
                `&lang=${encodeURIComponent(langKey())}`;
        statusMessage.type = Kirigami.MessageType.Information;
        statusMessage.text = txt("loading");
        statusMessage.visible = true;

        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/hora?" + q, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                try {
                    view.horaResult = JSON.parse(xhr.responseText);
                } catch (e) {}
                maybeDone();
            }
        };
        xhr.send();

        var xhr2 = new XMLHttpRequest();
        xhr2.open("GET", "http://127.0.0.1:8642/muhurta?" + q, true);
        xhr2.onreadystatechange = function() {
            if (xhr2.readyState === XMLHttpRequest.DONE && xhr2.status === 200) {
                try {
                    view.muhurtaResult = JSON.parse(xhr2.responseText);
                } catch (e) {}
                maybeDone();
            }
        };
        xhr2.send();
    }

    function maybeDone() {
        if (view.horaResult !== null && view.muhurtaResult !== null) {
            statusMessage.visible = false;
        }
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: Kirigami.Units.smallSpacing

        Kirigami.Heading {
            text: view.txt("title")
            level: 4
        }

        RowLayout {
            Layout.fillWidth: true
            spacing: Kirigami.Units.smallSpacing

            TextField {
                id: dateField
                placeholderText: "DD-MM-YYYY"
                text: view.todayStr()
                Layout.fillWidth: true
                validator: RegularExpressionValidator { regularExpression: /^\d{2}-\d{2}-\d{4}$/ }
            }

            Button {
                text: view.txt("load")
                icon.name: "view-refresh"
                onClicked: view.load()
            }
        }

        Kirigami.InlineMessage {
            id: statusMessage
            Layout.fillWidth: true
            type: Kirigami.MessageType.Warning
            text: ""
            visible: false
        }

        TabBar {
            id: horaTabBar
            Layout.fillWidth: true

            TabButton { text: view.txt("horaTab") }
            TabButton { text: view.txt("muhurtaTab") }
        }

        ScrollView {
            Layout.fillWidth: true
            Layout.fillHeight: true
            clip: true
            ScrollBar.vertical.policy: ScrollBar.AsNeeded

            ColumnLayout {
                width: parent.width
                spacing: Kirigami.Units.smallSpacing

                // --- HORA PAGE ---
                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 4
                    visible: horaTabBar.currentIndex === 0

                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: view.horaResult ? `${view.txt("vaara")} <b>${view.horaResult.vaara}</b> • ${view.txt("sunrise")} ${view.horaResult.sunrise} • ${view.txt("sunset")} ${view.horaResult.sunset} • ${view.horaResult.day_length_min}${view.txt("minDay")} / ${view.horaResult.night_length_min}${view.txt("minNight")}` : view.txt("pressHora")
                        textFormat: Text.RichText
                        font.pixelSize: Kirigami.Units.gridUnit * 0.85
                    }

                    Repeater {
                        model: view.horaResult ? [
                            { "title": view.txt("dayHoras"), "list": view.horaResult.day_horas || [] },
                            { "title": view.txt("nightHoras"), "list": view.horaResult.night_horas || [] }
                        ] : []

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 2
                            Layout.topMargin: Kirigami.Units.smallSpacing

                            Label { text: modelData.title; font.bold: true }

                            Repeater {
                                model: modelData.list || []

                                RowLayout {
                                    Layout.fillWidth: true
                                    spacing: 6

                                    Label { text: view.natureDot(modelData.code || modelData.nature) }

                                    Label {
                                        text: modelData.lord
                                        font.bold: true
                                        Layout.preferredWidth: Kirigami.Units.gridUnit * 4
                                    }

                                    Label {
                                        text: `${modelData.start} – ${modelData.end}`
                                        opacity: 0.9
                                        fontSizeMode: Text.HorizontalFit
                                        Layout.fillWidth: true
                                    }
                                }
                            }
                        }
                    }
                }

                Kirigami.Separator { Layout.fillWidth: true; visible: horaTabBar.currentIndex === 0 }

                // --- MUHURTA PAGE ---
                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 4
                    visible: horaTabBar.currentIndex === 1

                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: view.muhurtaResult ? `${view.txt("abhijit")} <b style="color:#2ecc71;">${view.muhurtaResult.abhijit.start} – ${view.muhurtaResult.abhijit.end}</b>\n${view.txt("rahuKala")} ${view.muhurtaResult.rahu_kala}  •  ${view.txt("yama")} ${view.muhurtaResult.yamaghanta}  •  ${view.txt("gulika")} ${view.muhurtaResult.gulika}` : view.txt("pressMuhurta")
                        textFormat: Text.RichText
                        font.pixelSize: Kirigami.Units.gridUnit * 0.85
                    }

                    Repeater {
                        model: view.muhurtaResult ? [
                            { "title": view.txt("dayMuhurtas"), "list": view.muhurtaResult.day_muhurtas || [] },
                            { "title": view.txt("nightMuhurtas"), "list": view.muhurtaResult.night_muhurtas || [] }
                        ] : []

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 2
                            Layout.topMargin: Kirigami.Units.smallSpacing

                            Label { text: modelData.title; font.bold: true }

                            Repeater {
                                model: modelData.list || []

                                RowLayout {
                                    Layout.fillWidth: true
                                    spacing: 6
                                    Layout.topMargin: 1

                                    Label { text: view.natureDot(modelData.code || modelData.status) }

                                    Label {
                                        text: modelData.name
                                        font.bold: true
                                        Layout.preferredWidth: Kirigami.Units.gridUnit * 4
                                    }

                                    Label {
                                        text: `${modelData.start} – ${modelData.end}`
                                        opacity: 0.9
                                        fontSizeMode: Text.HorizontalFit
                                        Layout.fillWidth: true
                                    }

                                    Label {
                                        text: modelData.abhijit ? view.txt("abhijitStar") : modelData.status
                                        color: view.natureColor(modelData.code || modelData.status)
                                        font.bold: true
                                        fontSizeMode: Text.HorizontalFit
                                        Layout.preferredWidth: Kirigami.Units.gridUnit * 6
                                        horizontalAlignment: Text.AlignRight
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}