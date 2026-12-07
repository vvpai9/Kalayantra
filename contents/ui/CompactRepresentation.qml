import QtQuick
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import "I18n.js" as I18n

Item {
    id: compactRoot
    implicitWidth: layout.implicitWidth
    implicitHeight: Kirigami.Units.gridUnit * 2

    Layout.minimumWidth: Kirigami.Units.gridUnit * 6
    Layout.minimumHeight: Kirigami.Units.gridUnit * 1.5
    Layout.preferredWidth: implicitWidth
    Layout.preferredHeight: implicitHeight

    RowLayout {
        id: layout
        anchors.left: parent.left
        anchors.verticalCenter: parent.verticalCenter
        spacing: Kirigami.Units.smallSpacing

        // Moon phase indicator
        Rectangle {
            id: moonIndicator
            implicitWidth: Kirigami.Units.iconSizes.small
            implicitHeight: implicitWidth
            width: implicitWidth
            height: implicitHeight
            radius: width / 2
            Layout.alignment: Qt.AlignVCenter
            Layout.preferredWidth: implicitWidth
            Layout.preferredHeight: implicitHeight
            
            // Gold for Shukla (waxing), Slate-blue for Krishna (waning)
            color: {
                if (!root.currentPanchanga) return "grey";
                return root.currentPanchanga.is_krishna_paksha ? "#7094b3" : "#ffd700";
            }
            
            // Border to make it pop
            border.color: Kirigami.Theme.textColor
            border.width: 1

            // Simple inner crescent effect for Krishna Paksha
            Rectangle {
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.bottom: parent.bottom
                width: parent.width / 2
                radius: parent.radius
                color: root.currentPanchanga && root.currentPanchanga.is_krishna_paksha ? Kirigami.Theme.backgroundColor : "transparent"
                visible: root.currentPanchanga ? root.currentPanchanga.is_krishna_paksha : false
            }
        }

        ColumnLayout {
            spacing: 0
            Layout.alignment: Qt.AlignVCenter
            
            Kirigami.Heading {
                id: firstLine
                level: 5
                text: {
                    if (!root.currentPanchanga) return I18n.tr("common.loading", root.configLang);
                    if (root.configCalendarSystem === "saura") {
                        return `${root.currentPanchanga.masa} ${root.currentPanchanga.solar_day} • ${root.currentPanchanga.vaara} • ${I18n.tr("common.ghadiShort", root.configLang)}: ${root.liveGhadiTime}`;
                    }
                    var displayTithi = root.tithiDisplay(root.currentPanchanga);
                    return `${displayTithi} • ${root.currentPanchanga.vaara} • ${I18n.tr("common.ghadiShort", root.configLang)}: ${root.liveGhadiTime}`;
                }
                font.bold: true
                elide: Text.ElideRight
            }

            Kirigami.Heading {
                id: secondLine
                level: 6
                text: {
                    if (!root.currentPanchanga) return "";
                    if (root.configCalendarSystem === "saura") {
                        return `${root.currentPanchanga.masa} ${I18n.tr("panchanga.solarDay", root.configLang)} ${root.currentPanchanga.solar_day} • ${root.currentPanchanga.samvatsara} ${root.currentPanchanga.era_year}`;
                    }
                    return `${root.currentPanchanga.masa} ${root.currentPanchanga.paksha} • ${root.currentPanchanga.samvatsara} ${root.currentPanchanga.era_year}`;
                }
                font.pixelSize: Kirigami.Units.gridUnit * 0.6
                opacity: 0.7
                elide: Text.ElideRight
            }
        }
    }

    MouseArea {
        anchors.fill: parent
        onClicked: {
            root.expanded = !root.expanded;
        }
    }
}
