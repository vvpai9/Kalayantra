import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import org.kde.kirigami as Kirigami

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
        { "id": "partagali_math", "label": "Partagali Math" },
        { "id": "custom", "label": "My Custom Tithis" },
        { "id": "family", "label": "Family Functions" }
    ]
    property bool showNotifPanel: false
    property var notifSettings: null
    property var kdeDevices: []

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

    function load() {
        statusMessage.type = Kirigami.MessageType.Information;
        statusMessage.text = langKey() === "devanagari"
            ? "वार्षिक उत्सव एवं व्रत सूची लोड हो रही है…"
            : "Loading Festival & Vrata directory…";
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
                text: langKey() === "devanagari"
                    ? "उत्सव एवं व्रत निर्देशिका (पृथक् सूचियाँ)"
                    : "Festival & Vrata Directory (Separate Lists)"
            }
            Button {
                text: "Push Alerts"
                icon.name: "notifications"
                onClicked: {
                    view.showNotifPanel = !view.showNotifPanel;
                    if (view.showNotifPanel) view.loadNotifSettings();
                }
            }
            Button {
                text: view.showAddForm ? "Close Form" : "+ Add to List"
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
                    text: `Daily Festival Push Notifications (Laptop + Phone) · KDE Connect paired: ${view.kdeDevices.length}`
                    font.bold: true
                    color: "#3daee9"
                    wrapMode: Text.WordWrap
                    Layout.fillWidth: true
                }

                RowLayout {
                    Layout.fillWidth: true
                    CheckBox { id: dailyPushCheck; text: "Daily Festival Digest"; checked: true }
                    CheckBox { id: desktopPushCheck; text: "Laptop Desktop"; checked: true }
                    CheckBox { id: kdePushCheck; text: "Phone (KDE Connect)"; checked: true }
                }

                RowLayout {
                    Layout.fillWidth: true
                    Label { text: "Phone ntfy URL (optional):" }
                    TextField {
                        id: ntfyUrlField
                        Layout.fillWidth: true
                        placeholderText: "https://ntfy.sh/your-kalayantra-topic"
                    }
                    Button { text: "Save"; icon.name: "document-save"; onClicked: view.saveNotifSettings() }
                    Button { text: "Test Push"; icon.name: "notifications"; onClicked: view.sendTestPush() }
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
                    { "id": "partagali_math", "label": "Partagali Math", "color": "#f59e0b" },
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

        // Inline "Add to List" Form (Math Tradition / My Custom Tithis / Family Functions)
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
                    text: "Add Recurring Lunar Event to a Separate List"
                    font.bold: true
                    color: "#fbbf24"
                }

                GridLayout {
                    Layout.fillWidth: true
                    columns: 4
                    columnSpacing: 6
                    rowSpacing: 6

                    Label { text: "List:"; font.bold: true }
                    ComboBox {
                        id: targetListCombo
                        Layout.fillWidth: true
                        model: ["Partagali Math", "My Custom Tithis", "Family Functions", "Private (Calendar Only)"]
                    }
                    Label { text: "Event Name:"; font.bold: true }
                    TextField {
                        id: newNameField
                        Layout.fillWidth: true
                        placeholderText: "e.g. Peethadhipati Aradhana / Janmadin / Kuladevata Puja"
                    }

                    Label { text: "Masa:"; font.bold: true }
                    ComboBox { id: masaCombo; Layout.fillWidth: true; model: view.masaOptions }
                    Label { text: "Paksha / Tithi:"; font.bold: true }
                    RowLayout {
                        Layout.fillWidth: true
                        ComboBox { id: pakshaCombo; model: view.pakshaOptions; Layout.preferredWidth: 95 }
                        ComboBox { id: tithiCombo; model: view.tithiOptions; Layout.fillWidth: true }
                    }

                    Label { text: "System:"; font.bold: true }
                    ComboBox { id: systemCombo; Layout.fillWidth: true; model: ["Amavasyanta", "Purnimanta"] }
                    Label { text: "Year (optional):"; font.bold: true }
                    TextField { id: yearOptField; Layout.fillWidth: true; placeholderText: "e.g. 1995 (for anniversary count)" }
                }

                RowLayout {
                    Layout.fillWidth: true
                    TextField {
                        id: notesField
                        Layout.fillWidth: true
                        placeholderText: "Optional notes / sankalpa / tradition details…"
                    }
                    Button {
                        text: "Save Event"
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

            Label { text: langKey() === "devanagari" ? "वर्ष:" : "Year:"; font.bold: true }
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
                placeholderText: langKey() === "devanagari" ? "उत्सव, तिथि या मास खोजें…" : "Search festival, tithi, masa, or date…"
                onAccepted: view.load()
            }

            ComboBox {
                id: typeCombo
                model: view.typeList
                onActivated: view.load()
            }

            Button {
                text: langKey() === "devanagari" ? "खोजें" : "Load"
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
            text: view.result ? `${view.result.count} observances found in ${view.result.year}` : ""
        }

        ScrollView {
            Layout.fillWidth: true
            Layout.fillHeight: true
            clip: true
            ScrollBar.horizontal.policy: ScrollBar.AlwaysOff

            ColumnLayout {
                width: parent.width - 12
                spacing: 6

                // Saved definitions for editable lists (math / custom / family) with Delete button
                ColumnLayout {
                    Layout.fillWidth: true
                    visible: view.activeListId !== "all" && view.activeListId !== "common" && view.listItems.length > 0
                    spacing: 4

                    Label {
                        text: "Saved Entries in this List:"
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
                                ToolTip.text: "Delete entry"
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
                                        text: modelData.list_name || "Common"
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
                                    ToolTip.text: "Open in Panchanga"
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
