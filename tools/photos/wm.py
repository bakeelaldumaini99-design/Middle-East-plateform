"""Watermark for the platform's photos: the MEEP mark + "MEEP" + "middleeast.stream", bottom-left, on a soft navy pill.
Used by tools/photos/build.py. Fonts: the site's own Montserrat 800 and IBM Plex Sans Arabic 700 (converted from fonts/*.woff2)."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARK = os.path.join(ROOT, "assets/brand/meep-mark.png")
_FONTS = {}


def _ttf(name):
    """Convert a site woff2 font to a TTF once (fontTools + brotli) and cache it next to this script."""
    if name in _FONTS:
        return _FONTS[name]
    out = os.path.join(os.environ.get("PH_CACHE", "/tmp/meep-ph-cache"), name + ".ttf")
    if not os.path.exists(out):
        from fontTools.ttLib import TTFont
        os.makedirs(os.path.dirname(out), exist_ok=True)
        f = TTFont(os.path.join(ROOT, "fonts", name + ".woff2"))
        f.flavor = None
        f.save(out)
    _FONTS[name] = out
    return out


def watermark(im, scale=1.0):
    im = im.convert("RGBA")
    W, H = im.size
    mh = max(18, int(min(W, H * 16 / 9) * 0.046 * scale))         # mark height relative to a 16:9 frame
    mark = Image.open(MARK).convert("RGBA")
    mark = mark.resize((int(mark.width * mh / mark.height), mh), Image.LANCZOS)
    f1 = ImageFont.truetype(_ttf("montserrat-latin-800-normal"), int(mh * .5))
    f2 = ImageFont.truetype(_ttf("ibm-plex-sans-arabic-latin-700-normal"), int(mh * .34))
    t1, t2 = "MEEP", "middleeast.stream"
    d0 = ImageDraw.Draw(im)
    w1 = d0.textlength(t1, font=f1); w2 = d0.textlength(t2, font=f2)
    gap = int(mh * .22); px = int(mh * .34); py = int(mh * .2)
    tw = max(w1, w2)
    bw = int(px + mark.width + gap + tw + px); bh = int(mh + 2 * py)
    m = int(H * .035)
    x0, y0 = m, H - m - bh
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=bh // 2, fill=(6, 17, 39, 105), outline=(226, 190, 116, 120), width=max(1, mh // 28))
    layer.alpha_composite(mark, (x0 + px, y0 + py))
    tx = x0 + px + mark.width + gap
    a1 = f1.getbbox(t1); a2 = f2.getbbox(t2)
    h1 = a1[3] - a1[1]; h2 = a2[3] - a2[1]; lg = int(mh * .1)
    ty = y0 + (bh - (h1 + lg + h2)) // 2
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    ds.text((tx, ty - a1[1] + 1), t1, font=f1, fill=(0, 0, 0, 150)); ds.text((tx, ty + h1 + lg - a2[1] + 1), t2, font=f2, fill=(0, 0, 0, 150))
    layer.alpha_composite(sh.filter(ImageFilter.GaussianBlur(max(1, mh // 18))))
    d = ImageDraw.Draw(layer)
    d.text((tx, ty - a1[1]), t1, font=f1, fill=(240, 205, 130, 235))
    d.text((tx, ty + h1 + lg - a2[1]), t2, font=f2, fill=(255, 255, 255, 215))
    im.alpha_composite(layer)
    return im.convert("RGB")
