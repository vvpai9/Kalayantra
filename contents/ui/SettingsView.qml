import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

Item {
    id: view
    implicitWidth: 520
    implicitHeight: 640

    property var cityChoices: []
    property var configData: null
    property string cityName: ""

    readonly property var uiTxt: ({
        "en": {
            "title": "Settings & Location",
            "location": "Location",
            "searchPlaceholder": "Search city…",
            "searchBtn": "Find",
            "saveCity": "Save City",
            "city": "City",
            "lat": "Lat",
            "lon": "Lon",
            "alt": "Alt (m)",
            "tzh": "TZ (h)",
            "latTitle": "Latitude",
            "lonTitle": "Longitude",
            "altTitle": "Altitude (m)",
            "tzTitle": "Time Zone (h)",
            "preferences": "Calendar Preferences",
            "lang": "Language",
            "ayanamsa": "Ayanamsa",
            "calendar": "Calendar",
            "month": "Month",
            "festival": "Festival Rule",
            "tithiMode": "Tithi Mode",
            "apply": "Apply",
            "refresh": "Reload",
            "loading": "Loading…",
            "appliedMsg": "Settings applied.",
            "savedMsg": "City saved.",
            "engineErr": "Engine error (%1). Is the daemon running?",
            "saveErr": "Could not save city (%1).",
            "langNames": "English,IAST,Devanagari",
            "calendarOptions": "Shalivahana Shaka,Vikram Samvat,Saura,Vikram Kartak",
            "monthOptions": "Amavasyanta (new-moon month),Purnimanta (full-moon month)",
            "festivalOptions": "Vaishnava (Haridasa),Smarta (Sankranti-gate)",
            "tithiOptions": "Traditional (sunrise anchor),Mean (midpoint anchor)",
            "applyHint": "Apply updates the widget and refreshes all panels."
        },
        "iast": {
            "title": "Vinyāsāḥ Sthānaṃ ca",
            "location": "Sthānam",
            "searchPlaceholder": "Nagaram anveṣayatu…",
            "searchBtn": "Anveṣayatu",
            "saveCity": "Nagaraṃ saṃgṛhṇātu",
            "city": "Nagaram",
            "lat": "Akṣāṃśaḥ",
            "lon": "Reṣāṃśaḥ",
            "alt": "Unnatiḥ (m)",
            "tzh": "Samayavibhāgaḥ (h)",
            "latTitle": "Akṣāṃśaḥ",
            "lonTitle": "Reṣāṃśaḥ",
            "altTitle": "Unnatiḥ (m)",
            "tzTitle": "Samayakṣetram (h)",
            "preferences": "Pañcāṅga-varīyatāḥ",
            "lang": "Bhāṣā",
            "ayanamsa": "Ayanāṃśaḥ",
            "calendar": "Pañcāṅgam",
            "month": "Māsaḥ",
            "festival": "Utsava-niyamaḥ",
            "tithiMode": "Tithi-paddhatiḥ",
            "apply": "Prayojayatu",
            "refresh": "Punarnavīkarotu",
            "loading": "Āropyate…",
            "appliedMsg": "Vinyāsāḥ prayojitāḥ.",
            "savedMsg": "Nagaraṃ saṃgṛhītam.",
            "engineErr": "Yantra-doṣaḥ (%1).",
            "saveErr": "Nagaraṃ na saṃgṛhītam (%1).",
            "langNames": "English,IAST (Lipyanuvādaḥ),Saṃskṛtam (Devanāgarī),Kannaḍa",
            "calendarOptions": "Śālivāhana Śakaḥ,Vikrama Saṃvat,Sauram,Vikrama Kārtikaḥ",
            "monthOptions": "Amāvāsyāntaḥ,Pūrṇimāntaḥ",
            "festivalOptions": "Vaiṣṇavaḥ,Smārtaḥ",
            "tithiOptions": "Udaya-vyāpinī,Madhya-mūlā",
            "applyHint": "Prayojanena sarvāṇi paṭalāni nūtanībhavanti."
        },
        "sa": {
            "title": "विन्यासाः स्थानं च",
            "location": "स्थानम्",
            "searchPlaceholder": "नगरम् अन्वेषयतु…",
            "searchBtn": "अन्वेषयतु",
            "saveCity": "नगरं संगृह्णातु",
            "city": "नगरम्",
            "lat": "अक्षांशः",
            "lon": "रेखांशः",
            "alt": "उन्नतिः (मी)",
            "tzh": "समयविभागः (घं)",
            "latTitle": "अक्षांशः",
            "lonTitle": "रेखांशः",
            "altTitle": "उन्नतिः (मी)",
            "tzTitle": "समयकक्षेत्रम् (घं)",
            "preferences": "पञ्चाङ्गवरीयताः",
            "lang": "भाषा",
            "ayanamsa": "अयनांशः",
            "calendar": "पञ्चाङ्गम्",
            "month": "मासः",
            "festival": "उत्सवनियमः",
            "tithiMode": "तिथिपद्धतिः",
            "apply": "प्रयोजयतु",
            "refresh": "पुनर्नवीकरोतु",
            "loading": "आरोप्यते…",
            "appliedMsg": "विन्यासाः प्रयोजिताः।",
            "savedMsg": "नगरं संगृहीतम्।",
            "engineErr": "यन्त्रदोषः (%1)।",
            "saveErr": "नगरं न संगृहीतम् (%1)।",
            "langNames": "आङ्ग्लभाषा,अन्तर्राष्ट्रीय-लिप्यन्तरणम् (IAST),संस्कृतम् (देवनागरी),कन्नडभाषा",
            "calendarOptions": "शालिवाहनशकः,विक्रमसंवत्,सौरम्,विक्रमकार्तिकः",
            "monthOptions": "अमावास्यान्तः,पूर्णिमान्तः",
            "festivalOptions": "वैष्णवः,स्मार्तः",
            "tithiOptions": "उदयव्यापिनी,मध्यमूला",
            "applyHint": "प्रयोजनेन सर्वाणि पटलानि नूतनीभवन्ति।"
        },
        "kn": {
            "title": "ಸಿದ್ಧತೆಗಳು ಮತ್ತು ಸ್ಥಳ",
            "location": "ಸ್ಥಳ",
            "searchPlaceholder": "ನಗರ ಹುಡುಕಿ…",
            "searchBtn": "ಹುಡುಕಿ",
            "saveCity": "ನಗರ ಉಳಿಸಿ",
            "city": "ನಗರ",
            "lat": "ಅಕ್ಷಾಂಶ",
            "lon": "ರೇಖಾಂಶ",
            "alt": "ಎತ್ತರ (ಮೀ)",
            "tzh": "ಸಮಯ ವಲಯ (ಗಂ)",
            "latTitle": "ಅಕ್ಷಾಂಶ",
            "lonTitle": "ರೇಖಾಂಶ",
            "altTitle": "ಎತ್ತರ (ಮೀ)",
            "tzTitle": "ಸಮಯ ವಲಯ (ಗಂ)",
            "preferences": "ಪಂಚಾಂಗ ಆದ್ಯತೆಗಳು",
            "lang": "ಭಾಷೆ",
            "ayanamsa": "ಅಯನಾಂಶ",
            "calendar": "ಕ್ಯಾಲೆಂಡರ್",
            "month": "ಮಾಸ",
            "festival": "ಹಬ್ಬದ ನಿಯಮ",
            "tithiMode": "ತಿಥಿ ಪದ್ಧತಿ",
            "apply": "ಅನ್ವಯಿಸಿ",
            "refresh": "ನವೀಕರಿಸಿ",
            "loading": "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
            "appliedMsg": "ಸಿದ್ಧತೆಗಳನ್ನು ಅನ್ವಯಿಸಲಾಗಿದೆ.",
            "savedMsg": "ನಗರವನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
            "engineErr": "ಯಂತ್ರ ದೋಷ (%1).",
            "saveErr": "ನಗರ ಉಳಿಸಲಾಗಲಿಲ್ಲ (%1).",
            "langNames": "ಇಂಗ್ಲಿಷ್,IAST (ಲಿಪ್ಯಂತರಣ),ಸಂಸ್ಕೃತ (ದೇವನಾಗರಿ),ಕನ್ನಡ",
            "calendarOptions": "ಶಾಲಿವಾಹನ ಶಕ,ವಿಕ್ರಮ ಸಂವತ್,ಸೌರ,ವಿಕ್ರಮ ಕಾರ್ತಿಕ",
            "monthOptions": "ಅಮಾವಾಸ್ಯಾಂತ,ಪೂರ್ಣಿಮಾಂತ",
            "festivalOptions": "ವೈಷ್ಣವ,ಸ್ಮಾರ್ತ",
            "tithiOptions": "ಉದಯವ್ಯಾಪಿನಿ (ಸೂರ್ಯೋದಯ),ಮಧ್ಯಮೂಲ",
            "applyHint": "ಅನ್ವಯಿಸುವುದರಿಂದ ವಿಜೆಟ್ ಮತ್ತು ಎಲ್ಲಾ ಫಲಕಗಳು ನವೀಕರಣಗೊಳ್ಳುತ್ತವೆ."
        }
    })

    function langKey() {
        var raw = (typeof plasmoid !== "undefined" && plasmoid.configuration) ? plasmoid.configuration.lang : "en";
        return I18n.normalizeLang(raw);
    }

    function txt(key) {
        var lk = langKey();
        var t = uiTxt[lk];
        if (!t || t[key] === undefined) return "[MISSING:" + lk + ":" + key + "]";
        return t[key];
    }

    function cfg(key, dflt) {
        if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
            var v = plasmoid.configuration[key];
            return (v === undefined || v === "") ? dflt : v;
        }
        return dflt;
    }

    function fetchUrl(url, onOk, onErr) {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642" + url, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState !== XMLHttpRequest.DONE) return;
            if (xhr.status === 200) {
                try {
                    onOk(JSON.parse(xhr.responseText));
                    return;
                } catch (e) {}
            }
            if (onErr) onErr(xhr.status);
        };
        xhr.send();
    }

    function loadConfig() {
        fetchUrl("/config", function(d) {
            view.configData = d;
            if (d.city) cityName = d.city;
            else if (!cityField.text.trim() && typeof plasmoid !== "undefined" && plasmoid.configuration)
                cityName = (plasmoid.configuration.locationName && plasmoid.configuration.locationName !== "") ? plasmoid.configuration.locationName : (plasmoid.configuration.cityName || "");
            if (d.lat !== undefined) latField.text = String(Number(d.lat).toFixed(4));
            if (d.lon !== undefined) lonField.text = String(Number(d.lon).toFixed(4));
            if (d.alt !== undefined) altField.text = String(Number(d.alt).toFixed(1));
            if (d.tz !== undefined) tzField.text = String(Number(d.tz).toFixed(1));
            if (cityName) cityField.text = cityName;
            setCombo(langCombo, d.lang || "en");
            setCombo(calCombo, d.calendar_system || "shaka");
            setCombo(monthCombo, d.month_system || "amavasyanta");
            setCombo(festCombo, d.festival_rule || "vaishnava");
            setCombo(tithiCombo, d.tithi_mode || "traditional");
            setCombo(ayanCombo, d.ayanamsa || "raman");
        }, function(code) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = txt("engineErr").arg(code);
            statusMessage.visible = true;
        });
    }

    function setCombo(combo, value) {
        var i = combo.indexOfValue(value);
        combo.currentIndex = i >= 0 ? i : 0;
    }

    function comboValue(combo, dflt) {
        return combo.currentIndex >= 0 ? combo.model[combo.currentIndex].value : dflt;
    }

    function searchCities() {
        var q = cityField.text.trim();
        if (!q) return;
        fetchUrl("/search_city?q=" + encodeURIComponent(q), function(list) {
            view.cityChoices = list || [];
            cityCombo.model = view.cityChoices.map(function(c) { return c.name; });
            if (view.cityChoices.length > 0) { cityCombo.currentIndex = 0; applyCityChoice(0); }
        }, function(code) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = txt("engineErr").arg(code);
            statusMessage.visible = true;
        });
    }

    function applyCityChoice(i) {
        var c = view.cityChoices[i];
        if (!c) return;
        cityName = c.name;
        cityField.text = c.name;
        latField.text = String(Number(c.lat).toFixed(4));
        lonField.text = String(Number(c.lon).toFixed(4));
        altField.text = String(Number(c.alt || 0).toFixed(1));
        tzField.text = String(Number(c.tz || 0).toFixed(1));
    }

    function saveCity() {
        var name = cityField.text.trim() || cityName.trim();
        if (!name) return;
        var q = "name=" + encodeURIComponent(name) +
                "&lat=" + encodeURIComponent(parseFloat(latField.text) || 0) +
                "&lon=" + encodeURIComponent(parseFloat(lonField.text) || 0) +
                "&tz=" + encodeURIComponent(parseFloat(tzField.text) || 0) +
                "&alt=" + encodeURIComponent(parseFloat(altField.text) || 0);
        fetchUrl("/save_custom_city?" + q, function() {
            cityName = name;
            cityField.text = name;
            if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
                if (plasmoid.configuration.locationName !== undefined)
                    plasmoid.configuration.locationName = name;
                if (plasmoid.configuration.cityName !== undefined)
                    plasmoid.configuration.cityName = name;
            }
            statusMessage.type = Kirigami.MessageType.Positive;
            statusMessage.text = txt("savedMsg");
            statusMessage.visible = true;
        }, function(code) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = txt("saveErr").arg(code);
            statusMessage.visible = true;
        });
    }

    function apply() {
        if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
            try {
                plasmaVarConfig(true);
            } catch (e) {}
        }
        statusMessage.type = Kirigami.MessageType.Positive;
        statusMessage.text = txt("appliedMsg");
        statusMessage.visible = true;
        if (typeof reloadAll === "function") Qt.callLater(reloadAll);
    }

    function plasmaVarConfig(write) {
        var cfg = plasmoid.configuration;
        if (!cityName.trim() && cityField.text.trim()) cityName = cityField.text.trim();
        if (cfg.locationName !== undefined) cfg.locationName = cityName.trim();
        if (cfg.cityName !== undefined) cfg.cityName = cityName.trim();
        cfg.latitude = parseFloat(latField.text) || 0;
        cfg.longitude = parseFloat(lonField.text) || 0;
        cfg.altitude = parseFloat(altField.text) || 0;
        cfg.timezone = parseFloat(tzField.text) || 0;
        cfg.lang = comboValue(langCombo, "en");
        cfg.ayanamsa = comboValue(ayanCombo, "lahiri");
        if (cfg.calendarSystem !== undefined) cfg.calendarSystem = comboValue(calCombo, "shaka");
        if (cfg.monthSystem !== undefined) cfg.monthSystem = comboValue(monthCombo, "amavasyanta");
        if (cfg.festivalRule !== undefined) cfg.festivalRule = comboValue(festCombo, "vaishnava");
        if (cfg.tithiMode !== undefined) cfg.tithiMode = comboValue(tithiCombo, "traditional");
    }

    // ---- Combo model helpers ----
    function comboModelFrom(values, titles) {
        var out = [];
        for (var i = 0; i < values.length; i++) out.push({ value: values[i], text: titles[i] });
        return out;
    }

    ScrollView {
        anchors.fill: parent
        clip: true
        ScrollBar.vertical.policy: ScrollBar.AsNeeded

        ColumnLayout {
            width: parent.width
            spacing: Kirigami.Units.smallSpacing

            Kirigami.Heading { text: view.txt("title"); level: 4 }

            Kirigami.Separator { Layout.fillWidth: true }
            Kirigami.Heading { text: view.txt("location"); level: 5 }

            RowLayout {
                Layout.fillWidth: true; spacing: Kirigami.Units.smallSpacing
                TextField {
                    id: cityField
                    Layout.fillWidth: true
                    placeholderText: view.cfg("locationName", "") || (view.configData && view.configData.city) || view.txt("searchPlaceholder")
                    onAccepted: view.searchCities()
                }
                Button { text: view.txt("searchBtn"); icon.name: "edit-find"; onClicked: view.searchCities() }
                ComboBox { id: cityCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 8; onActivated: view.applyCityChoice(currentIndex) }
                Button { text: view.txt("saveCity"); icon.name: "document-save"; onClicked: view.saveCity() }
            }

            GridLayout {
                Layout.fillWidth: true
                columns: 4
                columnSpacing: Kirigami.Units.largeSpacing
                rowSpacing: 2

                Label { text: view.txt("latTitle"); font.bold: true; font.pixelSize: Kirigami.Units.gridUnit * 0.65; opacity: 0.8 }
                Label { text: view.txt("lonTitle"); font.bold: true; font.pixelSize: Kirigami.Units.gridUnit * 0.65; opacity: 0.8 }
                Label { text: view.txt("altTitle"); font.bold: true; font.pixelSize: Kirigami.Units.gridUnit * 0.65; opacity: 0.8 }
                Label { text: view.txt("tzTitle"); font.bold: true; font.pixelSize: Kirigami.Units.gridUnit * 0.65; opacity: 0.8 }

                TextField { id: latField; placeholderText: view.txt("lat"); text: String(Number(view.cfg("latitude", 23.1765)).toFixed(4)); Layout.preferredWidth: Kirigami.Units.gridUnit * 4; validator: DoubleValidator { bottom: -90; top: 90; decimals: 4 } }
                TextField { id: lonField; placeholderText: view.txt("lon"); text: String(Number(view.cfg("longitude", 75.7885)).toFixed(4)); Layout.preferredWidth: Kirigami.Units.gridUnit * 4; validator: DoubleValidator { bottom: -180; top: 180; decimals: 4 } }
                TextField { id: altField; placeholderText: view.txt("alt"); text: String(Number(view.cfg("altitude", 0)).toFixed(1)); Layout.preferredWidth: Kirigami.Units.gridUnit * 3; validator: DoubleValidator { bottom: -500; top: 9000; decimals: 1 } }
                TextField { id: tzField; placeholderText: view.txt("tzh"); text: String(Number(view.cfg("timezone", 5.5)).toFixed(1)); Layout.preferredWidth: Kirigami.Units.gridUnit * 3; validator: DoubleValidator { bottom: -12; top: 14; decimals: 2 } }
            }

            Kirigami.Separator { Layout.fillWidth: true }
            Kirigami.Heading { text: view.txt("preferences"); level: 5 }

            GridLayout {
                Layout.fillWidth: true
                columns: 2
                columnSpacing: Kirigami.Units.largeSpacing
                rowSpacing: Kirigami.Units.smallSpacing

                Label { text: view.txt("lang") }
                ComboBox {
                    id: langCombo
                    Layout.preferredWidth: Kirigami.Units.gridUnit * 12
                    model: view.comboModelFrom(["en", "iast", "sa", "kn"], view.txt("langNames").split(","))
                    currentIndex: {
                        var want = view.langKey();
                        var m = model;
                        for (var i = 0; i < m.length; i++) if (m[i].value === want) return i;
                        return 0;
                    }
                    textRole: "text"; valueRole: "value"
                }

                Label { text: view.txt("ayanamsa") }
                ComboBox { id: ayanCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 12; model: view.comboModelFrom(["lahiri", "raman", "krishnamurti", "true_citra", "fagan_bradley", "deluce"], ["Lahiri", "Raman", "Krishnamurti", "True Citra", "Fagan-Bradley", "DeLuce"]); currentIndex: 0; textRole: "text"; valueRole: "value" }

                Label { text: view.txt("calendar") }
                ComboBox { id: calCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 12; model: view.comboModelFrom(["shaka", "vikram", "saura", "kartak"], view.txt("calendarOptions").split(",")); currentIndex: 0; textRole: "text"; valueRole: "value" }

                Label { text: view.txt("month") }
                ComboBox { id: monthCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 14; model: view.comboModelFrom(["amavasyanta", "purnimanta"], view.txt("monthOptions").split(",")); currentIndex: 0; textRole: "text"; valueRole: "value" }

                Label { text: view.txt("festival") }
                ComboBox { id: festCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 14; model: view.comboModelFrom(["vaishnava", "smarta"], view.txt("festivalOptions").split(",")); currentIndex: 0; textRole: "text"; valueRole: "value" }

                Label { text: view.txt("tithiMode") }
                ComboBox { id: tithiCombo; Layout.preferredWidth: Kirigami.Units.gridUnit * 14; model: view.comboModelFrom(["traditional", "mean"], view.txt("tithiOptions").split(",")); currentIndex: 0; textRole: "text"; valueRole: "value" }
            }

            Kirigami.InlineMessage { id: statusMessage; Layout.fillWidth: true; type: Kirigami.MessageType.Warning; visible: false }

            Label { text: view.txt("applyHint"); Layout.fillWidth: true; wrapMode: Text.WordWrap; opacity: 0.6; font.pixelSize: Kirigami.Units.gridUnit * 0.75 }

            RowLayout {
                Layout.fillWidth: true; spacing: Kirigami.Units.smallSpacing
                Button { text: view.txt("apply"); icon.name: "dialog-ok"; onClicked: view.apply() }
                Button { text: view.txt("refresh"); icon.name: "view-refresh"; flat: true; onClicked: view.loadConfig() }
            }

            Item { Layout.fillHeight: true }
        }
    }

    Component.onCompleted: view.loadConfig()
}