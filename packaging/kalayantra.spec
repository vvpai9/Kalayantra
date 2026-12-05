# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller specification for Kalayantra (Windows .exe, macOS .app, Linux binary).
Run from repository root:
    pyinstaller packaging/kalayantra.spec --clean --noconfirm
"""
import os
import sys

ROOT = os.path.abspath(os.path.join(SPECPATH, ".."))

datas = [
    (os.path.join(ROOT, "contents", "scripts"), os.path.join("contents", "scripts")),
    (os.path.join(ROOT, "web", "dist"), os.path.join("web", "dist")),
]

hiddenimports = [
    "swisseph",
    "pytz",
    "KalaSetu",
    "KalaChakra",
    "KalaUtsavachakra",
    "KalaKosha",
    "KalaBodha",
    "KalaMedha",
    "KalaVartika",
    "KalaVidya",
]

a = Analysis(
    [os.path.join(ROOT, "standalone", "kalayantra_launcher.py")],
    pathex=[os.path.join(ROOT, "contents", "scripts"), ROOT],
    binaries=[],
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="Kalayantra",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False if sys.platform in ("win32", "darwin") else True,
)

if sys.platform == "darwin":
    app = BUNDLE(
        exe,
        name="Kalayantra.app",
        bundle_identifier="com.kalayantra.app",
    )

