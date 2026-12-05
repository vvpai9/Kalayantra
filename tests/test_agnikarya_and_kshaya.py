#!/usr/bin/env python3
"""Regression tests for:
  1. Kshaya tithi exact completion times and 3-limb transitions
  2. Tarabala Chakra (9 Taras x 3 Paryayas)
  3. Chandrabala (12 houses incl. Chandrashtama)
  4. Agnivasa formula & 30x7 lookup table
  5. Yagna / Homa / Agnikarya Muhurta selector
  6. Features integrated from vedic-kalayantra (Vijaya/Godhuli/Nishita muhurtas,
     Gochara house_from_moon / Kantaka Shani, /festivals directory)
  7. HTTP endpoints (/agnikarya, /tarabala, /agnivasa, /festivals) & CLI
"""
import json
import os
import subprocess
import sys
import threading
import time
import urllib.request
from http.server import HTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "contents", "scripts"))

import KalaChakra as KC
import KalaSetu as KS
import KalaVartika as KV

PASS = 0
FAIL = 0


def check(name, cond, detail=""):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"  ok   {name}")
    else:
        FAIL += 1
        print(f"  FAIL {name}  {detail}")


def test_kshaya_tithi():
    print("\n1. Kshaya tithi completion times & 3-limb transitions")
    p = KC.calculate_panchanga(2026, 1, 6, 5.5, 23.1765, 75.7885, 0)
    check("kshaya detected on 2026-01-06", p.get("tithi_kshaya") == "Chaturthi", p.get("tithi_kshaya"))
    check("tithi_1_end present", bool(p.get("tithi_1_end")), p.get("tithi_1_end"))
    check("tithi_2 is Chaturthi with end time", p.get("tithi_2") == "Chaturthi" and bool(p.get("tithi_2_end")))
    check("tithi_3 is Panchami with end time", p.get("tithi_3") == "Panchami" and bool(p.get("tithi_3_end")),
          f"{p.get('tithi_3')} {p.get('tithi_3_end')}")
    check("vijaya/godhuli/nishita muhurtas present",
          all(bool(p.get(k)) for k in ("vijaya_muhurta", "godhuli_muhurta", "nishita_muhurta")))
    check("agnivasa included on panchanga", isinstance(p.get("agnivasa"), dict) and "location_code" in p["agnivasa"])


def test_tarabala_and_chandrabala():
    print("\n2. Tarabala Chakra & Chandrabala")
    t = KC.calculate_tarabala(0, 5, "en")  # Ashwini -> Ardra = 6th = Sadhaka
    check("Ashwini->Ardra is Sadhaka (6)", t["tara_num"] == 6 and t["tara_code"] == "sadhaka" and t["auspicious"])
    t_bad = KC.calculate_tarabala(0, 6, "en")  # Ashwini -> Punarvasu = 7th = Vadha
    check("Ashwini->Punarvasu is Vadha (7, avoid)", t_bad["tara_num"] == 7 and not t_bad["auspicious"])

    chakra = KC.build_tarabala_chakra(0, "en")
    check("chakra has 9 rows", len(chakra["rows"]) == 9)
    check("every row has 3 paryayas", all(len(r["nakshatras"]) == 3 for r in chakra["rows"]))
    all_naks = {n["nakshatra_idx"] for r in chakra["rows"] for n in r["nakshatras"]}
    check("chakra covers all 27 nakshatras uniquely", len(all_naks) == 27)

    c_good = KC.calculate_chandrabala(0, 5, "en")  # 6th house
    check("Chandrabala 6th house auspicious", c_good["house"] == 6 and c_good["status"] == "auspicious")
    c_8 = KC.calculate_chandrabala(0, 7, "en")  # 8th house
    check("Chandrabala 8th house is Chandrashtama", c_8["house"] == 8 and c_8["status"] == "chandrashtama" and not c_8["auspicious"])
    c_neu = KC.calculate_chandrabala(0, 4, "en")  # 5th house
    check("Chandrabala 5th house is neutral", c_neu["house"] == 5 and c_neu["status"] == "neutral")


def test_agnivasa():
    print("\n3. Agnivasa formula & 30x7 lookup table")
    # Sunday in KalaKosha.VAARAS is vaara_idx=6 -> vaara_num_7=1; Monday is vaara_idx=0 -> vaara_num_7=2
    # Shukla Pratipada (0 -> 1), Sunday (6 -> 1): (1+1+1)%4 = 3 -> Prithivi
    a0 = KC.calculate_agnivasa(0, 6, "en")
    check("Sun=1: (1+1+1)%4 == 3 -> Prithivi", a0["vaara_num_7"] == 1 and a0["remainder"] == 3 and a0["location_code"] == "prithivi" and a0["auspicious"])
    # Shukla Pratipada (0 -> 1), Monday (0 -> 2): (1+2+1)%4 = 0 -> Prithivi
    a_mon = KC.calculate_agnivasa(0, 0, "en")
    check("Mon=2: (1+2+1)%4 == 0 -> Prithivi", a_mon["vaara_num_7"] == 2 and a_mon["remainder"] == 0 and a_mon["location_code"] == "prithivi" and a_mon["auspicious"])
    # Shukla Tritiya (2 -> 3), Sunday (6 -> 1): (3+1+1)%4 = 1 -> Akasha
    a2 = KC.calculate_agnivasa(2, 6, "en")
    check("Sun=1: (3+1+1)%4 == 1 -> Akasha", a2["remainder"] == 1 and a2["location_code"] == "akasha" and not a2["auspicious"])
    # Shukla Chaturthi (3 -> 4), Sunday (6 -> 1): (4+1+1)%4 = 2 -> Patala
    a3 = KC.calculate_agnivasa(3, 6, "en")
    check("Sun=1: (4+1+1)%4 == 2 -> Patala", a3["remainder"] == 2 and a3["location_code"] == "patala" and not a3["auspicious"])

    tbl = KC.build_agnivasa_table("en")
    check("Agnivasa table starts with Sunday (vaara_num=1)", tbl["vaaras"][0]["vaara_num"] == 1 and tbl["vaaras"][0]["name"] == "Bhanu")
    check("Agnivasa table has 30 tithi rows", len(tbl["rows"]) == 30)
    check("Agnivasa table has 7 vaara columns", len(tbl["vaaras"]) == 7 and all(len(r["cells"]) == 7 for r in tbl["rows"]))


def test_agnikarya_selector():
    print("\n4. Yagna / Homa / Agnikarya Muhurta selector")
    res = KC.calculate_agnikarya_muhurta(
        2026, 12, 3, 5.5, 23.1765, 75.7885, 0,
        janma_rashi=0, janma_nakshatra=0, days=15, lang="en",
    )
    check("15 days evaluated", len(res["days"]) == 15)
    check("suitable_days matches summary", len(res["suitable_days"]) == res["summary"]["suitable_count"])
    check("suitable days have Agnivasa Prithivi & auspicious Tarabala & Chandrabala",
          all(d["agnivasa"]["auspicious"] and d["tarabala"]["auspicious"] and d["chandrabala"]["auspicious"]
              for d in res["suitable_days"]))
    check("suitable days include recommended_windows",
          all(len(d["recommended_windows"]) > 0 for d in res["suitable_days"]))
    check("tables included", "tarabala_chakra" in res and "agnivasa_table" in res)


def test_http_and_cli():
    print("\n5. HTTP endpoints (/agnikarya, /tarabala, /agnivasa, /festivals) & CLI")
    port = 18769
    httpd = HTTPServer(("127.0.0.1", port), KS.KalaSetuRequestHandler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    time.sleep(0.15)
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        def get(path):
            with opener.open(f"http://127.0.0.1:{port}{path}", timeout=90) as r:
                return r.status, json.loads(r.read().decode("utf-8"))

        st, ag = get("/agnikarya?date=03-12-2026&days=5&janma_rashi=0&janma_nakshatra=0")
        check("GET /agnikarya 200", st == 200 and len(ag["days"]) == 5)

        st, tb = get("/tarabala?janma_nakshatra=0&transit_nakshatra=5")
        check("GET /tarabala 200", st == 200 and tb["evaluation"]["tara_code"] == "sadhaka")

        st, av = get("/agnivasa?tithi_idx=0&vaara_idx=0")
        check("GET /agnivasa 200", st == 200 and av["evaluation"]["location_code"] == "prithivi")

        st, fe = get("/festivals?year=2026&q=Deepavali")
        check("GET /festivals 200", st == 200 and fe["count"] >= 1, fe.get("count"))

        st, spec = get("/openapi.json")
        for ep in ("/agnikarya", "/tarabala", "/agnivasa", "/festivals"):
            check(f"openapi documents {ep}", ep in spec["paths"])
    finally:
        httpd.shutdown()

    cli = os.path.join(ROOT, "contents", "scripts", "kalayantra-cli.py")
    proc = subprocess.run(
        [sys.executable, cli, "agnikarya", "03-12-2026", "--days", "3",
         "--janma-rashi", "0", "--janma-nakshatra", "0", "--direct", "--format", "json"],
        capture_output=True, text=True, timeout=30,
    )
    check("CLI agnikarya exits 0", proc.returncode == 0, proc.stderr)
    if proc.returncode == 0:
        parsed = json.loads(proc.stdout)
        check("CLI agnikarya returns 3 days", len(parsed.get("days", [])) == 3)


def main():
    test_kshaya_tithi()
    test_tarabala_and_chandrabala()
    test_agnivasa()
    test_agnikarya_selector()
    test_http_and_cli()
    print(f"\n= {PASS} passed, {FAIL} failed")
    return 1 if FAIL else 0


if __name__ == "__main__":
    sys.exit(main())
