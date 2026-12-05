#!/usr/bin/env python3
"""
Patch a Capacitor-generated Android project to support Android TV / Google TV
(Leanback launcher, optional touchscreen, and 320x180 TV banner drawable).
"""
import pathlib
import sys
import xml.etree.ElementTree as ET

ANDROID_NS = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID_NS)


def patch_android_tv(android_dir: pathlib.Path) -> None:
    manifest_path = android_dir / "app" / "src" / "main" / "AndroidManifest.xml"
    if not manifest_path.is_file():
        raise FileNotFoundError(f"AndroidManifest.xml not found at {manifest_path}")

    # 1. Create a crisp 320x180 Android TV Leanback banner drawable
    drawable_dir = android_dir / "app" / "src" / "main" / "res" / "drawable"
    drawable_dir.mkdir(parents=True, exist_ok=True)
    banner_xml = drawable_dir / "tv_banner.xml"
    banner_xml.write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item>
        <shape android:shape="rectangle">
            <gradient
                android:angle="135"
                android:startColor="#090d16"
                android:centerColor="#1e1b0f"
                android:endColor="#090d16" />
            <stroke android:width="3dp" android:color="#d97706" />
            <corners android:radius="12dp" />
        </shape>
    </item>
    <item android:gravity="center">
        <shape android:shape="oval">
            <size android:width="84dp" android:height="84dp" />
            <solid android:color="#26f59e0b" />
            <stroke android:width="2dp" android:color="#fbbf24" />
        </shape>
    </item>
</layer-list>
""",
        encoding="utf-8",
    )

    # 2. Patch AndroidManifest.xml with Leanback features, banner, and LEANBACK_LAUNCHER
    tree = ET.parse(manifest_path)
    root = tree.getroot()

    def attr(name: str) -> str:
        return f"{{{ANDROID_NS}}}{name}"

    existing_features = {
        el.attrib.get(attr("name"))
        for el in root.findall("uses-feature")
    }
    for feat in ("android.software.leanback", "android.hardware.touchscreen"):
        if feat not in existing_features:
            el = ET.Element("uses-feature")
            el.set(attr("name"), feat)
            el.set(attr("required"), "false")
            root.insert(0, el)

    app_el = root.find("application")
    if app_el is not None:
        app_el.set(attr("banner"), "@drawable/tv_banner")
        for act in app_el.findall("activity"):
            for ifilter in act.findall("intent-filter"):
                actions = [a.attrib.get(attr("name")) for a in ifilter.findall("action")]
                if "android.intent.action.MAIN" in actions:
                    cats = [c.attrib.get(attr("name")) for c in ifilter.findall("category")]
                    if "android.intent.category.LEANBACK_LAUNCHER" not in cats:
                        cat = ET.SubElement(ifilter, "category")
                        cat.set(attr("name"), "android.intent.category.LEANBACK_LAUNCHER")

    tree.write(manifest_path, encoding="utf-8", xml_declaration=True)
    print(f"Patched {manifest_path} and wrote {banner_xml} for Android TV Leanback support.")


if __name__ == "__main__":
    target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path("web/android")
    patch_android_tv(target)
