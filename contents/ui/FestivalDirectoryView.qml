import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

Item {
    id: view
    implicitWidth: 640
    implicitHeight: 540

    property var result: null
    property var typeList: ["All"]
    property string activeListId: "all"
    property var listItems: []
    property bool showAddForm: false

    signal jumpToDate(int year, int month, int day)

    readonly property var uiTxt: ({
        "en": {
            "loading": "Loading Festival & Vrata directory…",
            "header": "Festival & Vrata Directory (Separate Lists)",
            "pushAlerts": "Push Alerts",
            "closeForm": "Close Form",
            "addToList": "+ Add to List",
            "notifHeader": "Daily Festival Push Notifications (Laptop + Phone) · KDE Connect paired:",
            "dailyDigest": "Daily Festival Digest",
            "laptopDesktop": "Laptop Desktop",
            "phoneKde": "Phone (KDE Connect)",
            "ntfyUrl": "Phone ntfy URL (optional):",
            "save": "Save",
            "testPush": "Test Push",
            "addHeader": "Add Recurring Lunar Event to a Separate List",
            "list": "List:",
            "eventName": "Event Name:",
            "eventPlaceholder": "e.g. Janmadin / Anniversary / Kuladevata Puja",
            "masa": "Masa:",
            "pakshaTithi": "Paksha / Tithi:",
            "system": "System:",
            "yearOpt": "Year (optional):",
            "yearPlaceholder": "e.g. 1995 (for anniversary count)",
            "notesPlaceholder": "Optional notes / sankalpa / tradition details…",
            "saveEvent": "Save Event",
            "year": "Year:",
            "searchPlaceholder": "Search festival, tithi, masa, or date…",
            "load": "Load",
            "foundCount": "{count} observances found in {year}",
            "savedEntries": "Saved Entries in this List:",
            "deleteEntry": "Delete entry",
            "common": "Common",
            "openPanchanga": "Open in Panchanga"
        },
        "iast": {
            "loading": "Vārṣika-utsava-vrata-sūcī āropayate…",
            "header": "Utsava-Vrata-Nirdiśikā (Pṛthak Sūcayaḥ)",
            "pushAlerts": "Sūcanāḥ",
            "closeForm": "Pidhānam",
            "addToList": "+ Sūcyāṁ yojaya",
            "notifHeader": "Dainika-utsava-sūcanāḥ · KDE Connect:",
            "dailyDigest": "Dainika-utsava-sāraḥ",
            "laptopDesktop": "Saṅgaṇaka-paṭalam",
            "phoneKde": "Dūravāṇī (KDE Connect)",
            "ntfyUrl": "ntfy URL (vaikalpikam):",
            "save": "Rakṣa",
            "testPush": "Parīkṣā-sūcanā",
            "addHeader": "Pṛthak Sūcyāṁ Punaḥ-āvartamānaṁ Cāndra-kāryaṁ Yojayatu",
            "list": "Sūcī:",
            "eventName": "Kārya-nāma:",
            "eventPlaceholder": "yathā — Janmadinam / Vārṣikotsavaḥ / Kuladevatā-pūjā",
            "masa": "Māsaḥ:",
            "pakshaTithi": "Pakṣaḥ / Tithiḥ:",
            "system": "Paddhatiḥ:",
            "yearOpt": "Varṣam (vaikalpikam):",
            "yearPlaceholder": "yathā — 1995",
            "notesPlaceholder": "Saṅkalpaḥ / sampradāya-vivaraṇam (vaikalpikam)…",
            "saveEvent": "Rakṣatu",
            "year": "Varṣam:",
            "searchPlaceholder": "Utsavaṁ, tithiṁ, māsaṁ vā anveṣaya…",
            "load": "Anveṣaya",
            "foundCount": "{year} varṣe {count} utsavāḥ prāptāḥ",
            "savedEntries": "Asyāṁ sūcyāṁ rakṣitāni kāryāṇi:",
            "deleteEntry": "Apanaya",
            "common": "Sāmānya",
            "openPanchanga": "Pañcāṅge darśaya"
        },
        "sa": {
            "loading": "वार्षिक-उत्सव-व्रत-सूची आरोप्यते…",
            "header": "उत्सव-व्रत-निर्देशिका (पृथक् सूचयः)",
            "pushAlerts": "सूचनाः",
            "closeForm": "पिधानम्",
            "addToList": "+ सूच्यां योजयतु",
            "notifHeader": "दैनिक-उत्सव-सूचनाः · KDE Connect:",
            "dailyDigest": "दैनिक-उत्सव-सारः",
            "laptopDesktop": "सङ्गणकपटलम्",
            "phoneKde": "दूरवाणी (KDE Connect)",
            "ntfyUrl": "ntfy URL (वैकल्पिकम्):",
            "save": "रक्षतु",
            "testPush": "परीक्षासूचना",
            "addHeader": "पृथक् सूच्यां पुनरावर्तमानं चान्द्रकार्यं योजयतु",
            "list": "सूची:",
            "eventName": "कार्यनाम:",
            "eventPlaceholder": "यथा — जन्मदिनम् / वार्षिकोत्सवः / कुलदेवतापूजा",
            "masa": "मासः:",
            "pakshaTithi": "पक्षः / तिथिः:",
            "system": "पद्धतिः:",
            "yearOpt": "वर्षम् (वैकल्पिकम्):",
            "yearPlaceholder": "यथा — 1995",
            "notesPlaceholder": "सङ्कल्पः / सम्प्रदायविवरणम् (वैकल्पिकम्)…",
            "saveEvent": "रक्षतु",
            "year": "वर्षम्:",
            "searchPlaceholder": "उत्सवं, तिथिं, मासं वा अन्वेषयतु…",
            "load": "अन्वेषयतु",
            "foundCount": "{year} वर्षे {count} उत्सवाः प्राप्ताः",
            "savedEntries": "अस्यां सूच्यां रक्षितानि कार्याणि:",
            "deleteEntry": "अपनयतु",
            "common": "सामान्य",
            "openPanchanga": "पञ्चाङ्गे दर्शयतु"
        },
        "kn": {
            "loading": "ವಾರ್ಷಿಕ ಉತ್ಸವ ಮತ್ತು ವ್ರತ ಪಟ್ಟಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
            "header": "ಉತ್ಸವ ಮತ್ತು ವ್ರತ ನಿರ್ದೇಶಿಕಾ (ಪ್ರತ್ಯೇಕ ಪಟ್ಟಿಗಳು)",
            "pushAlerts": "ಸೂಚನೆಗಳು",
            "closeForm": "ಫಾರ್ಮ್ ಮುಚ್ಚಿ",
            "addToList": "+ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ",
            "notifHeader": "ದೈನಂದಿನ ಉತ್ಸವ ಸೂಚನೆಗಳು (ಲ್ಯಾಪ್‌ಟಾಪ್ + ಫೋನ್) · KDE Connect:",
            "dailyDigest": "ದೈನಂದಿನ ಉತ್ಸವ ಸಾರಾಂಶ",
            "laptopDesktop": "ಲ್ಯಾಪ್‌ಟಾಪ್ ಡೆಸ್ಕ್‌ಟಾಪ್",
            "phoneKde": "ಫೋನ್ (KDE Connect)",
            "ntfyUrl": "ಫೋನ್ ntfy URL (ಐಚ್ಛಿಕ):",
            "save": "ಉಳಿಸಿ",
            "testPush": "ಪರೀಕ್ಷಾ ಸೂಚನೆ",
            "addHeader": "ಪ್ರತ್ಯೇಕ ಪಟ್ಟಿಗೆ ಪುನರಾವರ್ತಿತ ಚಾಂದ್ರ ಕಾರ್ಯಕ್ರಮ ಸೇರಿಸಿ",
            "list": "ಪಟ್ಟಿ:",
            "eventName": "ಕಾರ್ಯಕ್ರಮದ ಹೆಸರು:",
            "eventPlaceholder": "ಉದಾ. ಜನ್ಮದಿನ / ವಾರ್ಷಿಕೋತ್ಸವ / ಕುಲದೇವತಾ ಪೂಜೆ",
            "masa": "ಮಾಸ:",
            "pakshaTithi": "ಪಕ್ಷ / ತಿಥಿ:",
            "system": "ಪದ್ಧತಿ:",
            "yearOpt": "ವರ್ಷ (ಐಚ್ಛಿಕ):",
            "yearPlaceholder": "ಉದಾ. 1995 (ವಾರ್ಷಿಕೋತ್ಸವ ಎಣಿಕೆಗೆ)",
            "notesPlaceholder": "ಐಚ್ಛಿಕ ಟಿಪ್ಪಣಿ / ಸಂಕಲ್ಪ / ಸಂಪ್ರದಾಯ ವಿವರ…",
            "saveEvent": "ಉಳಿಸಿ",
            "year": "ವರ್ಷ:",
            "searchPlaceholder": "ಉತ್ಸವ, ತಿಥಿ, ಮಾಸ ಅಥವಾ ದಿನಾಂಕ ಹುಡುಕಿ…",
            "load": "ಹುಡುಕಿ",
            "foundCount": "{year} ರಲ್ಲಿ {count} ಉತ್ಸವಗಳು ಕಂಡುಬಂದಿವೆ",
            "savedEntries": "ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಉಳಿಸಿದ ನಮೂದುಗಳು:",
            "deleteEntry": "ಅಳಿಸಿ",
            "common": "ಸಾಮಾನ್ಯ",
            "openPanchanga": "ಪಂಚಾಂಗದಲ್ಲಿ ತೆರೆಯಿರಿ"
        }
    })
    function txt(key) {
        var lk = langKey();
        var t = uiTxt[lk];
        if (!t || t[key] === undefined) return "[MISSING:" + lk + ":" + key + "]";
        return t[key];
    }

    readonly property var masaOptions: [
        "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
        "Ashwina", "Kartika", "Margashirsha", "Pushya", "Magha", "Phalguna"
    ]
    readonly property var pakshaOptions: ["Shukla", "Krishna"]
    readonly property var tithiOptions: [
        "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
        "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
        "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", "Amavasya"
    ]
    readonly property var editableLists: [
        { "id": "custom", "label": "My Custom Tithis" },
        { "id": "family", "label": "Family Functions" },
        { "id": "private", "label": "Private (Calendar Only)" }
    ]
    property bool showNotifPanel: false
    property var notifSettings: null
    property var kdeDevices: []

    function langKey() {
        var raw = (typeof root !== "undefined" && root.configLang)
            ? root.configLang
            : ((typeof plasmoid !== "undefined" && plasmoid.configuration) ? plasmoid.configuration.lang : "en");
        return I18n.normalizeLang(raw);
    }

    function cfg(key, dflt) {
        if (typeof plasmoid !== "undefined" && plasmoid.configuration) {
            var v = plasmoid.configuration[key];
            return (v === undefined || v === "") ? dflt : v;
        }
        return dflt;
    }

    function load() {
        statusMessage.type = Kirigami.MessageType.Information;
        statusMessage.text = view.txt("loading");
        statusMessage.visible = true;

        var selectedType = (typeCombo.currentIndex > 0 && typeList[typeCombo.currentIndex]) ? typeList[typeCombo.currentIndex] : "";
        var q = `year=${yearSpin.value}` +
                `&list_id=${encodeURIComponent(view.activeListId)}` +
                `&lat=${view.cfg("latitude", 23.1765)}` +
                `&lon=${view.cfg("longitude", 75.7885)}` +
                `&alt=${view.cfg("altitude", 0)}` +
                `&tz=${view.cfg("timezone", 5.5)}` +
                `&month_system=${encodeURIComponent(view.cfg("monthSystem", "amavasyanta"))}` +
                `&festival_rule=${encodeURIComponent(view.cfg("festivalRule", "vaishnava"))}` +
                `&lang=${encodeURIComponent(langKey())}` +
                (searchField.text.trim() ? `&q=${encodeURIComponent(searchField.text.trim())}` : "") +
                (selectedType ? `&type=${encodeURIComponent(selectedType)}` : "");

        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/festivals?" + q, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    try {
                        var parsed = JSON.parse(xhr.responseText);
                        view.result = parsed;
                        if (parsed.types && parsed.types.length > 0 && view.typeList.length <= 1) {
                            view.typeList = ["All"].concat(parsed.types);
                        }
                        statusMessage.visible = false;
                    } catch (e) {
                        statusMessage.type = Kirigami.MessageType.Error;
                        statusMessage.text = "Failed to parse festival directory.";
                    }
                } else {
                    statusMessage.type = Kirigami.MessageType.Error;
                    statusMessage.text = `Engine error (${xhr.status}).`;
                }
            }
        };
        xhr.send();
        if (view.activeListId !== "all" && view.activeListId !== "common") {
            loadListItems(view.activeListId);
        }
    }

    function loadListItems(lid) {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", `http://127.0.0.1:8642/festival_list_items?list_id=${encodeURIComponent(lid)}`, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                try {
                    view.listItems = JSON.parse(xhr.responseText).items || [];
                } catch (e) { }
            }
        };
        xhr.send();
    }

    function saveNewItem() {
        var nm = newNameField.text.trim();
        if (!nm) {
            statusMessage.type = Kirigami.MessageType.Error;
            statusMessage.text = "Enter an event name first.";
            statusMessage.visible = true;
            return;
        }
        var targetList = view.editableLists[targetListCombo.currentIndex].id;
        var body = JSON.stringify({
            list_id: targetList,
            name: nm,
            month: view.masaOptions[masaCombo.currentIndex],
            paksha: view.pakshaOptions[pakshaCombo.currentIndex],
            tithi: view.tithiOptions[tithiCombo.currentIndex],
            system: systemCombo.currentIndex === 1 ? "purnimanta" : "amavasyanta",
            gregorian_year: yearOptField.text.trim(),
            notes: notesField.text.trim()
        });
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "http://127.0.0.1:8642/save_festival_list_item", true);
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    newNameField.text = "";
                    yearOptField.text = "";
                    notesField.text = "";
                    view.showAddForm = false;
                    view.load();
                    if (typeof root !== "undefined" && root.reloadAll) root.reloadAll();
                } else {
                    statusMessage.type = Kirigami.MessageType.Error;
                    statusMessage.text = `Save failed (${xhr.status}).`;
                    statusMessage.visible = true;
                }
            }
        };
        xhr.send(body);
    }

    function deleteListItem(lid, itemId) {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "http://127.0.0.1:8642/delete_festival_list_item", true);
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                view.load();
                if (typeof root !== "undefined" && root.reloadAll) root.reloadAll();
            }
        };
        xhr.send(JSON.stringify({ list_id: lid, id: itemId }));
    }

    function loadNotifSettings() {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://127.0.0.1:8642/notification_settings", true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                try {
                    var parsed = JSON.parse(xhr.responseText);
                    view.notifSettings = parsed.settings;
                    view.kdeDevices = parsed.kdeconnect_devices || [];
                    ntfyUrlField.text = (parsed.settings && parsed.settings.ntfy_url) ? parsed.settings.ntfy_url : "";
                    desktopPushCheck.checked = parsed.settings ? parsed.settings.desktop_enabled : true;
                    kdePushCheck.checked = parsed.settings ? parsed.settings.kdeconnect_enabled : true;
                    dailyPushCheck.checked = parsed.settings ? parsed.settings.daily_festival_push : true;
                } catch (e) { }
            }
        };
        xhr.send();
    }

    function saveNotifSettings() {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "http://127.0.0.1:8642/save_notification_settings", true);
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                statusMessage.type = Kirigami.MessageType.Positive;
                statusMessage.text = "Laptop & Phone push notification settings saved.";
                statusMessage.visible = true;
            }
        };
        xhr.send(JSON.stringify({
            enabled: true,
            daily_festival_push: dailyPushCheck.checked,
            desktop_enabled: desktopPushCheck.checked,
            kdeconnect_enabled: kdePushCheck.checked,
            ntfy_url: ntfyUrlField.text.trim()
        }));
    }

    function sendTestPush() {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "http://127.0.0.1:8642/test_notification", true);
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function() {
            if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 200) {
                statusMessage.type = Kirigami.MessageType.Positive;
                statusMessage.text = "Test push sent to Laptop & paired Phone(s)!";
                statusMessage.visible = true;
            }
        };
        xhr.send(JSON.stringify({}));
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: Kirigami.Units.smallSpacing

        RowLayout {
            Layout.fillWidth: true
            Kirigami.Heading {
                level: 4
                Layout.fillWidth: true
                text: view.txt("header")
            }
            Button {
                text: view.txt("pushAlerts")
                icon.name: "notifications"
                onClicked: {
                    view.showNotifPanel = !view.showNotifPanel;
                    if (view.showNotifPanel) view.loadNotifSettings();
                }
            }
            Button {
                text: view.showAddForm ? view.txt("closeForm") : view.txt("addToList")
                icon.name: view.showAddForm ? "dialog-close" : "list-add"
                onClicked: view.showAddForm = !view.showAddForm
            }
        }

        // Laptop + Phone Push Notification Settings Panel
        Rectangle {
            Layout.fillWidth: true
            visible: view.showNotifPanel
            implicitHeight: notifCol.implicitHeight + 16
            radius: 6
            color: Qt.rgba(0.20, 0.60, 0.86, 0.10)
            border.color: "#3498db"
            border.width: 1

            ColumnLayout {
                id: notifCol
                anchors.fill: parent
                anchors.margins: 8
                spacing: 6

                Label {
                    text: `${view.txt("notifHeader")} ${view.kdeDevices.length}`
                    font.bold: true
                    color: "#3daee9"
                    wrapMode: Text.WordWrap
                    Layout.fillWidth: true
                }

                RowLayout {
                    Layout.fillWidth: true
                    CheckBox { id: dailyPushCheck; text: view.txt("dailyDigest"); checked: true }
                    CheckBox { id: desktopPushCheck; text: view.txt("laptopDesktop"); checked: true }
                    CheckBox { id: kdePushCheck; text: view.txt("phoneKde"); checked: true }
                }

                RowLayout {
                    Layout.fillWidth: true
                    Label { text: view.txt("ntfyUrl") }
                    TextField {
                        id: ntfyUrlField
                        Layout.fillWidth: true
                        placeholderText: "https://ntfy.sh/your-kalayantra-topic"
                    }
                    Button { text: view.txt("save"); icon.name: "document-save"; onClicked: view.saveNotifSettings() }
                    Button { text: view.txt("testPush"); icon.name: "notifications"; onClicked: view.sendTestPush() }
                }
            }
        }

        // Separate Festival List Filter Pills
        RowLayout {
            Layout.fillWidth: true
            spacing: 6

            Repeater {
                model: [
                    { "id": "all", "label": "All Printable", "color": "#fbbf24" },
                    { "id": "common_festivals", "label": "Festivals", "color": "#2ecc71" },
                    { "id": "common_vratas", "label": "Vratas", "color": "#3498db" },
                    { "id": "common_sankrantis", "label": "Sankrantis", "color": "#e67e22" },
                    { "id": "custom", "label": "My Custom Tithis", "color": "#e91e63" },
                    { "id": "family", "label": "Family Functions", "color": "#14b8a6" }
                ]

                Button {
                    text: modelData.label
                    checkable: true
                    checked: view.activeListId === modelData.id
                    onClicked: {
                        view.activeListId = modelData.id;
                        view.load();
                    }
                }
            }
        }

        // Inline "Add to List" Form (My Custom Tithis / Family Functions)
        Rectangle {
            Layout.fillWidth: true
            visible: view.showAddForm
            implicitHeight: addFormCol.implicitHeight + 16
            radius: 6
            color: Qt.rgba(0.96, 0.62, 0.04, 0.08)
            border.color: "#f59e0b"
            border.width: 1

            ColumnLayout {
                id: addFormCol
                anchors.fill: parent
                anchors.margins: 8
                spacing: 6

                Label {
                    text: view.txt("addHeader")
                    font.bold: true
                    color: "#fbbf24"
                }

                GridLayout {
                    Layout.fillWidth: true
                    columns: 4
                    columnSpacing: 6
                    rowSpacing: 6

                    Label { text: view.txt("list"); font.bold: true }
                    ComboBox {
                        id: targetListCombo
                        Layout.fillWidth: true
                        model: ["My Custom Tithis", "Family Functions", "Private (Calendar Only)"]
                    }
                    Label { text: view.txt("eventName"); font.bold: true }
                    TextField {
                        id: newNameField
                        Layout.fillWidth: true
                        placeholderText: view.txt("eventPlaceholder")
                    }

                    Label { text: view.txt("masa"); font.bold: true }
                    ComboBox { id: masaCombo; Layout.fillWidth: true; model: view.masaOptions }
                    Label { text: view.txt("pakshaTithi"); font.bold: true }
                    RowLayout {
                        Layout.fillWidth: true
                        ComboBox { id: pakshaCombo; model: view.pakshaOptions; Layout.preferredWidth: 95 }
                        ComboBox { id: tithiCombo; model: view.tithiOptions; Layout.fillWidth: true }
                    }

                    Label { text: view.txt("system"); font.bold: true }
                    ComboBox { id: systemCombo; Layout.fillWidth: true; model: ["Amavasyanta", "Purnimanta"] }
                    Label { text: view.txt("yearOpt"); font.bold: true }
                    TextField { id: yearOptField; Layout.fillWidth: true; placeholderText: view.txt("yearPlaceholder") }
                }

                RowLayout {
                    Layout.fillWidth: true
                    TextField {
                        id: notesField
                        Layout.fillWidth: true
                        placeholderText: view.txt("notesPlaceholder")
                    }
                    Button {
                        text: view.txt("saveEvent")
                        icon.name: "document-save"
                        onClicked: view.saveNewItem()
                    }
                }
            }
        }

        // Search & Filter bar
        RowLayout {
            Layout.fillWidth: true
            spacing: Kirigami.Units.smallSpacing

            Label { text: view.txt("year"); font.bold: true }
            SpinBox {
                id: yearSpin
                from: 1900
                to: 2100
                value: (new Date()).getFullYear()
                editable: true
            }

            TextField {
                id: searchField
                Layout.fillWidth: true
                placeholderText: view.txt("searchPlaceholder")
                onAccepted: view.load()
            }

            ComboBox {
                id: typeCombo
                model: view.typeList
                onActivated: view.load()
            }

            Button {
                text: view.txt("load")
                icon.name: "search"
                onClicked: view.load()
            }
        }

        Kirigami.InlineMessage {
            id: statusMessage
            Layout.fillWidth: true
            visible: false
        }

        Label {
            visible: view.result !== null
            opacity: 0.75
            text: view.result ? view.txt("foundCount").replace("{count}", view.result.count).replace("{year}", view.result.year) : ""
        }

        ScrollView {
            Layout.fillWidth: true
            Layout.fillHeight: true
            clip: true
            ScrollBar.horizontal.policy: ScrollBar.AlwaysOff

            ColumnLayout {
                width: parent.width - 12
                spacing: 6

                // Saved definitions for editable lists (custom / family) with Delete button
                ColumnLayout {
                    Layout.fillWidth: true
                    visible: view.activeListId !== "all" && view.activeListId !== "common" && view.listItems.length > 0
                    spacing: 4

                    Label {
                        text: view.txt("savedEntries")
                        font.bold: true
                        color: "#fbbf24"
                    }

                    Repeater {
                        model: view.listItems
                        RowLayout {
                            Layout.fillWidth: true
                            Label {
                                text: `• ${modelData.name} (${modelData.month} ${modelData.paksha} ${modelData.tithi}, ${modelData.system})`
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                            }
                            Button {
                                flat: true
                                icon.name: "edit-delete"
                                ToolTip.text: view.txt("deleteEntry")
                                ToolTip.visible: hovered
                                onClicked: view.deleteListItem(view.activeListId, modelData.id)
                            }
                        }
                    }

                    Kirigami.Separator { Layout.fillWidth: true }
                }

                Repeater {
                    model: view.result ? view.result.festivals : []

                    Rectangle {
                        Layout.fillWidth: true
                        implicitHeight: fCol.implicitHeight + 12
                        radius: 6
                        color: Qt.rgba(Kirigami.Theme.textColor.r, Kirigami.Theme.textColor.g, Kirigami.Theme.textColor.b, 0.04)
                        border.color: modelData.color || "#2ecc71"
                        border.width: 1

                        ColumnLayout {
                            id: fCol
                            anchors.fill: parent
                            anchors.margins: 6
                            spacing: 2

                            RowLayout {
                                Layout.fillWidth: true
                                Label {
                                    text: modelData.name
                                    font.bold: true
                                    color: modelData.color || "#2ecc71"
                                    Layout.fillWidth: true
                                    wrapMode: Text.WordWrap
                                }
                                Rectangle {
                                    radius: 4
                                    color: Qt.rgba(1, 1, 1, 0.08)
                                    implicitWidth: listBadge.implicitWidth + 10
                                    implicitHeight: listBadge.implicitHeight + 4
                                    Label {
                                        id: listBadge
                                        anchors.centerIn: parent
                                        text: modelData.list_name || view.txt("common")
                                        font.pixelSize: Kirigami.Units.gridUnit * 0.65
                                        color: modelData.color || "#2ecc71"
                                    }
                                }
                                Label {
                                    text: `${modelData.date} (${modelData.vaara})`
                                    font.bold: true
                                }
                                Button {
                                    flat: true
                                    icon.name: "go-jump"
                                    ToolTip.text: view.txt("openPanchanga")
                                    ToolTip.visible: hovered
                                    onClicked: {
                                        var parts = modelData.date.split("-");
                                        if (parts.length === 3) {
                                            view.jumpToDate(parseInt(parts[2]), parseInt(parts[1]), parseInt(parts[0]));
                                        }
                                    }
                                }
                            }

                            Label {
                                text: `${modelData.masa} · ${modelData.paksha} · ${modelData.tithi}  [${modelData.type}]`
                                opacity: 0.8
                                font.pixelSize: Kirigami.Units.gridUnit * 0.76
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                            }

                            Label {
                                visible: modelData.description && modelData.description.length > 0
                                text: modelData.description
                                opacity: 0.7
                                font.pixelSize: Kirigami.Units.gridUnit * 0.74
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                            }
                        }
                    }
                }
            }
        }
    }

    onVisibleChanged: {
        if (visible && !view.result) view.load();
    }
    Component.onCompleted: {
        if (visible) view.load();
    }
}
