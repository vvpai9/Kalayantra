# Kalayantra — Cross-Platform Installation, Packaging & Architecture Guide

Kalayantra runs natively on **Linux** (Debian/Ubuntu, RHEL/Fedora, Arch/Manjaro, and other distros), **Windows**, **macOS**, and **Android (APK & Google Play AAB)**.

---

## 1. Platform Configuration Directories

User data (custom tithis, family lists, reminders, saved coordinates) is stored strictly outside the repository in the standard OS config directory:

| Platform | Config Directory |
|---|---|
| **Linux** | `~/.config/kalayantra/` (or `$XDG_CONFIG_HOME/kalayantra/`) |
| **Windows** | `%APPDATA%\kalayantra\` |
| **macOS** | `~/Library/Application Support/kalayantra/` |
| **Android** | App internal storage (offline TypeScript engine) |

> **Privacy & GitHub Hygiene**: Only the built-in common festival definitions (in code) and empty `custom`/`family` defaults exist in Git. Personal, family, and math JSON files live strictly in the OS config directory above.

---

## 2. Installing on Linux

### Debian / Ubuntu / Mint / Pop!_OS (`.deb`)
```bash
sudo apt update && sudo apt install -y python3 python3-pip libnotify-bin
# Build local .deb package:
./packaging/build_deb.sh
sudo dpkg -i dist-packages/kalayantra_*_all.deb
kalayantra
```

### RHEL / Fedora / Rocky / CentOS (`.rpm`)
```bash
sudo dnf install -y python3 python3-pip libnotify gcc python3-devel
pip3 install -r requirements.txt
# Or build RPM using packaging/kalayantra.spec.rpm
rpmbuild -bb packaging/kalayantra.spec.rpm
```

### Arch Linux / Manjaro / EndeavourOS (`PKGBUILD`)
```bash
cd packaging && makepkg -si
```

### Universal Linux AppImage (`.AppImage`)
```bash
./packaging/build_appimage.sh
chmod +x dist-packages/Kalayantra-x86_64.AppImage
./dist-packages/Kalayantra-x86_64.AppImage
```

### KDE Plasma 6 Widget
```bash
./install.sh
```

---

## 3. Installing & Building on Windows (`.exe`)

### Quick Install via PowerShell
```powershell
.\packaging\install.ps1
```

### Building a Standalone `Kalayantra.exe` (PyInstaller)
```powershell
pip install -r requirements.txt pyinstaller
cd web && npm install --legacy-peer-deps && npm run build && cd ..
pyinstaller packaging/kalayantra.spec --clean --noconfirm
# Output: dist\Kalayantra.exe
```

---

## 4. Installing & Building on macOS (`.app` / `.dmg`)

```bash
brew install python node
pip3 install -r requirements.txt pyinstaller
cd web && npm install --legacy-peer-deps && npm run build && cd ..
pyinstaller packaging/kalayantra.spec --clean --noconfirm
hdiutil create -volname "Kalayantra" -srcfolder dist/Kalayantra.app -ov -format UDZO dist/Kalayantra-macOS.dmg
```

---

## 5. Building for Android (`.apk`) & Google Play Store (`.aab`)

The React web UI (`web/`) ships with a complete offline TypeScript astronomical engine (`astronomy-engine`), allowing it to run natively on Android via **Capacitor** with zero server dependency.

```bash
cd web
npm install --legacy-peer-deps
npm install @capacitor/core @capacitor/cli @capacitor/android --legacy-peer-deps
npm run build
npx cap add android
npx cap sync android

# Debug / Sideload APK:
cd android && ./gradlew assembleRelease

# Google Play Store App Bundle (.aab):
./gradlew bundleRelease
```

Outputs:
- APK: `web/android/app/build/outputs/apk/release/app-release-unsigned.apk`
- Play Store AAB: `web/android/app/build/outputs/bundle/release/app-release.aab`

---

## 6. Automated Multi-Platform Builds (GitHub Actions)

Every tag push matching `v*` (e.g. `git tag v2.0.0 && git push origin v2.0.0`) or manual workflow dispatch triggers `.github/workflows/release.yml`, which automatically builds and publishes:
- `Kalayantra-Windows-x64.exe` (`windows-latest`)
- `Kalayantra-macOS.dmg` (`macos-latest`)
- `Kalayantra-Linux-x86_64.AppImage` + `kalayantra_all.deb` (`ubuntu-latest`)
- `Kalayantra-Android.apk` + `Kalayantra-PlayStore.aab` (`ubuntu-latest` + Android SDK + JDK 21)

---

## 7. Backend REST API Quick Reference (`http://127.0.0.1:8642`)

| Endpoint | Method | Description |
|---|---|---|
| `/day` | GET | Swiss Ephemeris Panchanga, transitions, and filtered festivals for a single date |
| `/month`, `/range` | GET | Multi-day Panchanga & festival calendar data |
| `/config`, `/save_config` | GET/POST | Shared location, calendar system, month system, ayanamsa, and language |
| `/festival_list_prefs`, `/save_festival_list_prefs` | GET/POST | Calendar visibility toggles (`common_festivals`, `common_events`, `common_vratas`, `common_sankrantis`, `common_yogas`, `partagali_math`, `custom`, `family`, plus local `_meta.json` sub-lists) |
| `/festival_list_items`, `/save_festival_list_item`, `/delete_festival_list_item` | GET/POST | Manage editable user lists |
| `/festivals` | GET | Annual searchable Festival & Vrata directory |
| `/agnikarya`, `/tarabala`, `/agnivasa` | GET | Yagna/Homa Muhurta selector, 9×3 Tarabala Chakra, and 30×7 Agnivasa table |
| `/kundali`, `/gochara`, `/ashtakoota`, `/bodha`, `/medha`, `/vidya` | GET | Jyotisha chart, transits, compatibility, reasoning, and knowledge endpoints |

