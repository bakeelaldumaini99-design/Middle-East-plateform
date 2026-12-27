#!/usr/bin/env python3
"""Real photos for the platform's inner pages, watermarked with the MEEP mark.

Reads tools/photos/photos.json, a list of
  {"id": "t-campus" | "c-cn" | "y-beijing" | "u-tsinghua", "file": "File:<Wikimedia Commons file name>",
   "focus": [x, y] (optional, 0..1, the point the 16:9 crop keeps in view), "city": "CN:Beijing" (only for y-*)}
For each entry it downloads the original from Wikimedia Commons (licence and author from the file page's metadata),
crops it to 16:9 around the focus, resizes to 1200x675, adds the watermark (tools/photos/wm.py) and writes
assets/ph/<id>.webp. Then it writes assets/ph/CREDITS.md, the public credits page (credits/index.html, ar/en)
and the photo map block (/*ph:start*/ ... /*ph:end*/) in opportunities/theme.js.

Only freely licensed files are accepted: public domain, CC0, CC BY and CC BY-SA (no NC/ND).
Network: commons.wikimedia.org and upload.wikimedia.org. Downloads are cached in $PH_CACHE (default /tmp/meep-ph-cache).
Run: python3 tools/photos/build.py            (all)      python3 tools/photos/build.py u-tsinghua c-cn   (some)
"""
import hashlib
import html, io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image, ImageOps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wm import watermark, ROOT

CACHE = os.environ.get("PH_CACHE", "/tmp/meep-ph-cache")
OUT = os.path.join(ROOT, "assets/ph")
UA = "static-site-photo-builder/1.0 (Python urllib; freely licensed images with attribution)"
API = "https://commons.wikimedia.org/w/api.php"
W, H = 1200, 675
OK_LIC = re.compile(r"^(public domain|pd\b|pd-|cc0|cc by(-sa)? ?\d|cc-by(-sa)?-\d|attribution|copyrighted free use)", re.I)
BAD_LIC = re.compile(r"\b(nc|nd)\b|non-?commercial|no ?deriv", re.I)


def get(url, binary=False, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                b = r.read()
            return b if binary else json.loads(b.decode("utf8"))
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            time.sleep(2 * (i + 1))


def info(fname, width=1920):
    q = {"action": "query", "titles": fname, "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": str(width), "format": "json", "formatversion": "2"}
    d = get(API + "?" + urllib.parse.urlencode(q))
    p = d["query"]["pages"][0]
    if "imageinfo" not in p:
        raise SystemExit("missing on Commons: " + fname)
    ii = p["imageinfo"][0]
    md = ii.get("extmetadata", {})
    def v(k):
        return html.unescape(re.sub(r"<[^>]+>", "", (md.get(k) or {}).get("value", "") or "")).strip()
    return {"title": p["title"], "thumb": ii.get("thumburl") or ii["url"], "w": ii["width"], "h": ii["height"], "page": ii.get("descriptionurl"),
            "author": re.sub(r"\s+", " ", v("Artist"))[:140] or "Unknown", "license": v("LicenseShortName"), "license_url": v("LicenseUrl"),
            "desc": re.sub(r"\s+", " ", v("ImageDescription"))[:200]}


def cached(fname, width=1920):
    os.makedirs(CACHE, exist_ok=True)
    key = re.sub(r"[^A-Za-z0-9._-]+", "_", fname)[:150]
    meta_p = os.path.join(CACHE, key + "." + str(width) + ".json"); img_p = os.path.join(CACHE, key + "." + str(width) + ".img")
    if os.path.exists(meta_p) and os.path.exists(img_p):
        return json.load(open(meta_p)), open(img_p, "rb").read()
    m = info(fname, width)
    b = get(m["thumb"], binary=True)
    json.dump(m, open(meta_p, "w")); open(img_p, "wb").write(b)
    return m, b


def crop169(im, focus):
    global W, H
    W = min(1200, im.size[0], int(im.size[1] * 16 / 9)) // 16 * 16; H = W * 9 // 16   # never upscale
    fx, fy = focus or (.5, .5)
    iw, ih = im.size
    if iw / ih > W / H:
        nw = int(ih * W / H); x = int(min(max(fx * iw - nw / 2, 0), iw - nw)); box = (x, 0, x + nw, ih)
    else:
        nh = int(iw * H / W); y = int(min(max(fy * ih - nh / 2, 0), ih - nh)); box = (0, y, iw, y + nh)
    return im.crop(box).resize((W, H), Image.LANCZOS)


def lic_ok(m):
    l = m["license"] or ""
    return bool(OK_LIC.search(l)) and not BAD_LIC.search(l)


def main(only):
    man = json.load(open(os.path.join(ROOT, "tools/photos/photos.json"), encoding="utf8"))
    os.makedirs(OUT, exist_ok=True)
    credits = []
    for e in man:
        if e.get("local"):                       # a file in the repo: the platform's own image, or a free photo with its credit given here
            m = {"title": e.get("label", e["id"]), "page": e.get("page", ""), "author": e.get("author", "MEEP"), "license": e.get("license", "MEEP"), "license_url": e.get("license_url", "")}
            b = open(os.path.join(ROOT, e["local"]), "rb").read()
        elif e.get("url"):                       # a direct image URL (e.g. a Commons thumbnail) with its credit given here
            m = {"title": e.get("label", e["id"]), "page": e["page"], "author": e["author"], "license": e["license"], "license_url": e.get("license_url", "")}
            p = os.path.join(CACHE, "url-" + hashlib.md5(e["url"].encode()).hexdigest()[:12] + ".jpg")
            if not os.path.exists(p):
                os.makedirs(CACHE, exist_ok=True)
                open(p, "wb").write(get(e["url"], binary=True))
            b = open(p, "rb").read()
        elif e.get("oi"):                        # Open Images (Flickr, CC BY 2.0), 1024px copy on the dataset's S3 bucket
            m = {"title": e.get("label", e["oi"]), "page": e["landing"], "author": e["author"], "license": "CC BY 2.0", "license_url": "https://creativecommons.org/licenses/by/2.0/"}
            p = os.path.join(CACHE, "oi-" + e["oi"] + ".jpg")
            if not os.path.exists(p):
                os.makedirs(CACHE, exist_ok=True)
                open(p, "wb").write(get("https://open-images-dataset.s3.amazonaws.com/%s/%s.jpg" % (e.get("subset", "train"), e["oi"]), binary=True))
            b = open(p, "rb").read()
        else:
            m, b = cached(e["file"])
        if m["license"] != "MEEP" and not lic_ok(m):
            raise SystemExit("licence not accepted for %s: %r" % (e["id"], m["license"]))
        credits.append((e, m))
        if only and e["id"] not in only:
            continue
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGB")
        im = crop169(im, e.get("focus"))
        if e.get("enhance", True):
            from PIL import ImageEnhance
            im = ImageEnhance.Contrast(im).enhance(1.05); im = ImageEnhance.Color(im).enhance(1.06)
        im = watermark(im)
        im.save(os.path.join(OUT, e["id"] + ".webp"), "WEBP", quality=int(e.get("q", 60)), method=6)
        print("ok", e["id"], m["license"], os.path.getsize(os.path.join(OUT, e["id"] + ".webp")) // 1024, "KB")
    write_credits(credits)
    write_map(man)


GROUP = {"t": ("صور الأقسام", "Section photos"), "c": ("الدول", "Countries"), "y": ("المدن", "Cities"), "u": ("الجامعات", "Universities")}


def write_credits(credits):
    md = ["# assets/ph — real photos with the MEEP watermark", "",
          "Built by `tools/photos/build.py` from `tools/photos/photos.json`. The photos come from Wikimedia Commons and from the Open Images dataset (Flickr photos under CC BY 2.0); a few are the platform's own images.",
          "Changes made to every photo: cropped to 16:9, resized to at most 1200×675, light contrast/colour adjustment, and the MEEP watermark added (bottom-left).",
          "The watermark marks where the image is used; it does not change who owns the photo. Each file keeps its original licence; files under CC BY-SA are shared under the same licence.", ""]
    for e, m in credits:
        if m["license"] == "MEEP":
            md += ["- `%s.webp` — %s (the platform's own image)" % (e["id"], m["title"])]
            continue
        md += ["- `%s.webp` — %s" % (e["id"], m["title"].replace("File:", "")), "  - Source: %s" % m["page"], "  - Author: %s" % m["author"], "  - Licence: %s%s" % (m["license"], (" (" + m["license_url"] + ")") if m["license_url"] else "")]
    open(os.path.join(OUT, "CREDITS.md"), "w", encoding="utf8").write("\n".join(md) + "\n")
    rows = []
    for g in "tcyu":
        items = [(e, m) for e, m in credits if e["id"].startswith(g + "-") and m["license"] != "MEEP"]
        if not items:
            continue
        rows.append('<section class="pg-card"><h2>%s <span class="en" lang="en">%s</span></h2><ul class="crd">' % GROUP[g])
        for e, m in items:
            lic = html.escape(m["license"]); lu = html.escape(m["license_url"] or "")
            rows.append('<li><img src="/assets/ph/%s.webp" alt="" width="120" height="68" loading="lazy" decoding="async"><div><b>%s</b><span>%s · %s</span></div></li>' % (
                e["id"], html.escape(e.get("label") or m["title"].replace("File:", "").rsplit(".", 1)[0]),
                '<a href="%s" rel="noopener">%s</a>' % (html.escape(m["page"]), html.escape(m["author"])),
                ('<a href="%s" rel="noopener license">%s</a>' % (lu, lic)) if lu else lic))
        rows.append("</ul></section>")
    tpl = open(os.path.join(ROOT, "tools/photos/credits.tpl.html"), encoding="utf8").read()
    os.makedirs(os.path.join(ROOT, "credits"), exist_ok=True)
    open(os.path.join(ROOT, "credits/index.html"), "w", encoding="utf8").write(tpl.replace("<!--ROWS-->", "\n".join(rows)).replace("<!--N-->", str(sum(1 for _e, m in credits if m["license"] != "MEEP"))))


def write_map(man):
    t = [e["id"][2:] for e in man if e["id"].startswith("t-")]
    c = [e["id"][2:].upper() for e in man if e["id"].startswith("c-")]
    s_ = [e["id"][2:] for e in man if e["id"].startswith("s-")]
    y = {e["city"]: e["id"][2:] for e in man if e["id"].startswith("y-") and e.get("city")}
    for e in man:
        for extra in e.get("cities", []):
            y[extra] = e["id"][2:]
    u = [e["id"][2:] for e in man if e["id"].startswith("u-")]
    v = time.strftime("%Y%m%d") + "a"
    blk = "/*ph:start*/var PHM = " + json.dumps({"v": v, "t": t, "c": c, "y": y, "u": u, "s": s_}, ensure_ascii=False, separators=(", ", ": ")) + ";/*ph:end*/"
    p = os.path.join(ROOT, "opportunities/theme.js")
    s = open(p, encoding="utf8").read()
    s2 = re.sub(r"/\*ph:start\*/.*?/\*ph:end\*/", lambda _m: blk, s, flags=re.S)
    if s2 != s:
        open(p, "w", encoding="utf8").write(s2)
    print("map:", len(t), "topics,", len(c), "countries,", len(y), "cities,", len(u), "universities")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
