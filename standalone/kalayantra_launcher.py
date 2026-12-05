#!/usr/bin/env python3
"""
Cross-platform launcher for Kalayantra (Linux, Windows, macOS).
Starts the local KalaSetu Swiss Ephemeris HTTP daemon on http://127.0.0.1:8642
and opens the Kalayantra UI in an app window (or default browser).
"""
import os
import sys
import time
import shutil
import socket
import threading
import subprocess
import webbrowser

PORT = int(os.environ.get("KALAYANTRA_PORT", "8642"))
URL = f"http://127.0.0.1:{PORT}/"


def _add_engine_paths():
    candidates = []
    meipass = getattr(sys, "_MEIPASS", None)
    if meipass:
        candidates.append(os.path.join(meipass, "contents", "scripts"))
    here = os.path.dirname(os.path.abspath(__file__))
    candidates.extend([
        os.path.normpath(os.path.join(here, "..", "contents", "scripts")),
        os.path.expanduser(os.path.join("~", ".local", "share", "kalayantra", "contents", "scripts")),
        "/usr/share/kalayantra/contents/scripts",
    ])
    for c in candidates:
        if os.path.isfile(os.path.join(c, "KalaSetu.py")) and c not in sys.path:
            sys.path.insert(0, c)
            return c
    return None


def _port_open(port: int) -> bool:
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.4):
            return True
    except OSError:
        return False


def _open_app_window(url: str):
    """Open URL in a frameless Chromium/Brave/Edge app window when available."""
    browsers = []
    if sys.platform == "win32":
        browsers = [
            shutil.which("msedge"),
            shutil.which("chrome"),
            shutil.which("brave"),
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe",
        ]
    elif sys.platform == "darwin":
        browsers = [
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        ]
    else:
        for name in ("brave-browser", "brave", "google-chrome", "chromium", "chromium-browser", "microsoft-edge"):
            p = shutil.which(name)
            if p:
                browsers.append(p)

    for b in browsers:
        if b and os.path.exists(b):
            try:
                subprocess.Popen(
                    [b, f"--app={url}", "--window-size=1280,860"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                return
            except Exception:
                continue
    webbrowser.open(url)


def main():
    _add_engine_paths()
    if _port_open(PORT):
        _open_app_window(URL)
        return

    import KalaSetu
    from http.server import ThreadingHTTPServer

    server = ThreadingHTTPServer(("127.0.0.1", PORT), KalaSetu.KalaSetuRequestHandler)
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    # Wait briefly until ready, then open UI
    for _ in range(30):
        if _port_open(PORT):
            break
        time.sleep(0.1)

    _open_app_window(URL)

    # Keep daemon alive until Ctrl+C / process termination
    try:
        while True:
            time.sleep(1.0)
    except KeyboardInterrupt:
        server.shutdown()


if __name__ == "__main__":
    main()

