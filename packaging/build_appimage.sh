#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$ROOT/dist-packages"
APPDIR="$(mktemp -d)/Kalayantra.AppDir"
mkdir -p "$OUT_DIR" "$APPDIR/usr/bin" "$APPDIR/usr/share/icons/hicolor/scalable/apps"

if [ ! -f "$ROOT/dist/Kalayantra" ]; then
  echo "Building PyInstaller binary first..."
  (cd "$ROOT" && pyinstaller packaging/kalayantra.spec --clean --noconfirm)
fi

cp "$ROOT/dist/Kalayantra" "$APPDIR/usr/bin/kalayantra"
cp "$ROOT/web/public/kalayantra-icon.svg" "$APPDIR/kalayantra.svg"
cp "$ROOT/web/public/kalayantra-icon.svg" "$APPDIR/usr/share/icons/hicolor/scalable/apps/kalayantra.svg"

cat > "$APPDIR/AppRun" <<'EOF'
#!/usr/bin/env bash
HERE="$(dirname "$(readlink -f "${0}")")"
exec "$HERE/usr/bin/kalayantra" "$@"
EOF
chmod 0755 "$APPDIR/AppRun"

cat > "$APPDIR/kalayantra.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Kalayantra
Comment=Vedic Panchanga & Jyotisha Engine
Exec=kalayantra
Icon=kalayantra
Categories=Utility;Science;
EOF

ARCH=x86_64 appimagetool "$APPDIR" "$OUT_DIR/Kalayantra-Linux-x86_64.AppImage"
echo "Built: $OUT_DIR/Kalayantra-Linux-x86_64.AppImage"

