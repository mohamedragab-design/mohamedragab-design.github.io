#!/usr/bin/env python3
"""Fetch public rental units from Ajar (ajar-eg.com) public API.
Terms: https://www.ajar-eg.com/terms — usage allowed with source attribution + unit link.
No keys, no scraping: documented public JSON endpoint, 120 req/min limit respected (19 requests).
"""
import json, os, sys, time, urllib.request

API = "https://www.ajar-eg.com/api/public/units?limit=50"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "units.json")
UA = "AqaryWorldBot/1.0 (+https://mohamedragab-design.github.io/aqary/)"

def get(url, tries=2):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            if i == tries - 1:
                print("FAIL", url, e, file=sys.stderr)
                return None
            time.sleep(2)

def main():
    units, url, pages, meta = [], API, 0, {}
    while url and pages < 25:
        d = get(url)
        if not d or "data" not in d:
            break
        meta = d.get("meta", {})
        for u in d["data"]:
            a = u.get("address") or {}
            units.append({
                "id": u.get("id"), "t": u.get("title"), "ty": u.get("type"), "ar": u.get("area"),
                "gv": a.get("governorate"), "ct": a.get("city"), "p": u.get("price"),
                "cu": u.get("currency"), "pp": u.get("pricePeriod"), "sp": u.get("space"),
                "rm": u.get("rooms"), "ba": u.get("bathrooms"), "fu": u.get("furnished"),
                "im": u.get("image"), "u": u.get("url"), "up": u.get("updatedAt"),
            })
        pages += 1
        url = meta.get("next") if meta.get("hasMore") else None
    if not units:
        print("no units fetched; leaving existing file untouched", file=sys.stderr)
        sys.exit(1)
    out = {
        "source": "أجّر", "sourceUrl": "https://www.ajar-eg.com",
        "license": "استخدام مسموح مع ذكر المصدر ورابط الوحدة",
        "api": "https://www.ajar-eg.com/api/public/units",
        "generatedAt": meta.get("generatedAt"), "count": len(units), "units": units,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {len(units)} units from {pages} pages -> {OUT}")

if __name__ == "__main__":
    main()
