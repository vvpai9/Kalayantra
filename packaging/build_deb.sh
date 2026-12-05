#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-2.0.0}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$ROOT/dist-packages"
PKG_ROOT="$(mktemp -d)"
trap 'rm -rf "$PKG_ROOT"' EXIT

mkdir -p "$OUT_DIR"
mkdir -p "$PKG_ROOT/DEBIAN"
mkdir -p "$PKG_ROOT/usr/bin"
mkdir -p "$PKG_ROOT/usr/share/kalayantra/contents/scripts"
mkdir -p "$PKG_ROOT/usr/share/kalayantra/web/dist"
mkdir -p "$PKG_ROOT/usr/share/kalayantra/standalone"
mkdir -p "$PKG_ROOT/usr/share/applications"
mkdir -p "$PKG_ROOT/usr/share/icons/hicolor/scalable/apps"

cp "$ROOT"/contents/scripts/*.py "$PKG_ROOT/usr/share/kalayantra/contents/scripts/"
cp -r "$ROOT/web/dist/"* "$PKG_ROOT/usr/share/kalayantra/web/dist/"
cp "$ROOT/standalone/kalayantra_launcher.py" "$PKG_ROOT/usr/share/kalayantra/standalone/"
cp "$ROOT/web/public/kalayantra-icon.svg" "$PKG_ROOT/usr/share/icons/hicolor/scalable/apps/kalayantra.svg"

cat > "$PKG_ROOT/usr/bin/kalayantra" <<'EOF'
#!/usr/bin/env bash
exec python3 /usr/share/kalayantra/standalone/kalayantra_launcher.py "$@"
EOF
chmod 0755 "$PKG_ROOT/usr/bin/kalayantra"

cat > "$PKG_ROOT/usr/bin/kalayantra-cli" <<'EOF'
#!/usr/bin/env bash
exec python3 /usr/share/kalayantra/contents/scripts/kalayantra-cli.py "$@"
EOF
chmod 0755 "$PKG_ROOT/usr/bin/kalayantra-cli"

cat > "$PKG_ROOT/usr/share/applications/kalayantra.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Kalayantra
Comment=Vedic Panchanga, Dharmashastra Festivals & Jyotisha Engine
Exec=/usr/bin/kalayantra
Icon=kalayantra
Terminal=false
Categories=Utility;Education;Science;
EOF

cat > "$PKG_ROOT/DEBIAN/control" <<EOF
Package: kalayantra
Version: $VERSION
Section: utils
Priority: optional
Architecture: all
Depends: python3 (>= 3.9), python3-pip
Recommends: libnotify-bin
Maintainer: Varun Pai <vvpai9@users.noreply.github.com>
Description: Vedic Panchanga, Dharmashastra Festivals, Agnikarya & Jyotisha Suite
 Offline-first Swiss Ephemeris Panchanga, Kaladarshana calendar, Agnikarya
 Muhurta selector (Tarabala, Chandrabala, Agnivasa), and Kundali engine.
EOF

cat > "$PKG_ROOT/DEBIAN/postinst" <<'EOF'
#!/bin/sh
set -e
python3 -c "import swisseph" 2>/dev/null || pip3 install --break-system-packages pyswisseph pytz 2>/dev/null || true
EOF
chmod 0755 "$PKG_ROOT/DEBIAN/postinst"

DEB_PATH="$OUT_DIR/kalayantra_${VERSION}_all.deb"
dpkg-deb --build --root-owner-group "$PKG_ROOT" "$DEB_PATH"
echo "Built: $DEB_PATH"

