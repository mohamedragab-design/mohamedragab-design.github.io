#!/usr/bin/env python3
"""Move The Illuminator (Behance 259176929) into the featured projects list,
renumber the chapters, and update the featured-count line in app.js.
Idempotent: running it twice changes nothing."""
import json, os, shutil, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DATA = os.path.join(ROOT, "data.json")
APP = os.path.join(ROOT, "app.js")

CDN = "https://mir-s3-cdn-cf.behance.net/project_modules/hd_webp/"
# three clean designs from the project (the project also holds a phone screenshot, skipped)
IMGS = [CDN + i + ".jpg" for i in [
    "eabc90259176929.6b0b30824e1c2",
    "792ba7259176929.6b0b30824f2e0",
    "0652b0259176929.6b0b30824eca1",
]]

ENTRY = {
    "id": "illuminator",
    "en": "The Illuminator",
    "ar": "\u0645\u0624\u0633\u0633\u0629 \u0627\u0644\u0645\u0646\u064a\u0631 \u0644\u0644\u0645\u062d\u0627\u0645\u0627\u0629",
    "sector": {
        "en": "Law firm branding & social design",
        "ar": "\u0647\u0648\u064a\u0629 \u0644\u0645\u0643\u062a\u0628 \u0645\u062d\u0627\u0645\u0627\u0629 \u0648\u062a\u0635\u0645\u064a\u0645\u0627\u062a \u0633\u0648\u0634\u064a\u0627\u0644",
    },
    "desc": {
        "en": "A social media set for Al Mounir law firm: logo-led covers for Facebook and Instagram built around trust and detail. Arabic typography, deep green and gold, cinematic office photography, with a clear call to consult.",
        "ar": "\u0633\u0650\u062a \u062a\u0635\u0645\u064a\u0645\u0627\u062a \u0633\u0648\u0634\u064a\u0627\u0644 \u0644\u0645\u0624\u0633\u0633\u0629 \u0627\u0644\u0645\u0646\u064a\u0631 \u0644\u0644\u0645\u062d\u0627\u0645\u0627\u0629 \u0648\u0627\u0644\u0627\u0633\u062a\u0634\u0627\u0631\u0627\u062a \u0627\u0644\u0642\u0627\u0646\u0648\u0646\u064a\u0629: \u0623\u063a\u0644\u0641\u0629 \u0644\u0644\u0641\u064a\u0633\u0628\u0648\u0643 \u0648\u0627\u0644\u0625\u0646\u0633\u062a\u062c\u0631\u0627\u0645 \u0645\u0628\u0646\u064a\u0629 \u0639\u0644\u0649 \u0627\u0644\u062b\u0642\u0629 \u0648\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644. \u062e\u0637 \u0639\u0631\u0628\u064a \u0648\u0627\u0636\u062d\u060c \u0623\u062e\u0636\u0631 \u063a\u0627\u0645\u0642 \u0648\u0630\u0647\u0628\u064a\u060c \u0648\u0635\u0648\u0631 \u0645\u0643\u062a\u0628\u064a\u0629 \u0633\u064a\u0646\u0645\u0627\u0626\u064a\u0629\u060c \u0645\u0639 \u062f\u0639\u0648\u0629 \u0635\u0631\u064a\u062d\u0629 \u0644\u0644\u0627\u0633\u062a\u0634\u0627\u0631\u0629.",
    },
    "tags": ["Social Media", "Branding"],
    "accent": "#c8a44d",
    "bg": "#0b1411",
    "ink": "#f4ecdc",
    "behance": "https://www.behance.net/gallery/259176929/The-Illuminator",
    "images": IMGS,
    "num": "01",
}

def import_images():
    """Download the four project images into assets/images and return their paths."""
    dest = os.path.join(ROOT, "assets", "images")
    os.makedirs(dest, exist_ok=True)
    for old in os.listdir(dest):
        if old.startswith("illuminator-"):
            os.remove(os.path.join(dest, old))
    local = []
    for i, url in enumerate(IMGS, start=1):
        name = "illuminator-%d.jpg" % i
        path = os.path.join(dest, name)
        if not os.path.exists(path):
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (portfolio-import)"})
            with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
                shutil.copyfileobj(r, f)
            if shutil.which("convert"):
                subprocess.run(["convert", path, "-resize", "900x900", "-quality", "82", path], check=False)
            print("saved", name, os.path.getsize(path), "bytes")
        local.append("assets/images/" + name)
    return local


def main():
    d = json.load(open(DATA, encoding="utf-8"))
    projs = d["projects"]
    changed = False
    if not any(p.get("id") == "illuminator" for p in projs):
        projs.insert(0, dict(ENTRY))
        d["archive"] = [a for a in d.get("archive", []) if "259176929" not in (a.get("u") or "")]
        for i, p in enumerate(projs, start=1):
            p["num"] = "%02d" % i
        with open(DATA, "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
            f.write("\n")
        changed = True
        print("data.json: added The Illuminator as chapter 01, %d featured, %d archive" % (len(projs), len(d["archive"])))
    else:
        print("data.json: entry already present")

    local = import_images()
    entry = next(p for p in projs if p.get("id") == "illuminator")
    if entry.get("images") != local:
        entry["images"] = local
        with open(DATA, "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
            f.write("\n")
        changed = True
        print("data.json: images now local (%d)" % len(local))

    s = open(APP, encoding="utf-8").read()
    pairs = [
        ("'Sixteen featured brands, each in its own colors.'", "'Seventeen featured brands, each in its own colors.'"),
        ("'\u0633\u062a\u0627\u0634\u0631 \u0639\u0644\u0627\u0645\u0629 \u0645\u0645\u064a\u0632\u0629\u060c \u0643\u0644 \u0648\u0627\u062d\u062f\u0629 \u0628\u0623\u0644\u0648\u0627\u0646\u0647\u0627.'", "'\u0661\u0667 \u0639\u0644\u0627\u0645\u0629 \u0645\u0645\u064a\u0632\u0629\u060c \u0643\u0644 \u0648\u0627\u062d\u062f\u0629 \u0628\u0623\u0644\u0648\u0627\u0646\u0647\u0627.'"),
    ]
    for a, b in pairs:
        if a in s:
            s = s.replace(a, b)
            changed = True
            print("app.js: updated featured-count line")
    open(APP, "w", encoding="utf-8").write(s)
    print("changed" if changed else "no change")
    return 0

if __name__ == "__main__":
    sys.exit(main())
