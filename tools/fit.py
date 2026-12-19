"""Fit a master render into the bounty's gate: 1024x1024, at most 1 MiB.

Usage: python tools/fit.py <master image> [--out art/entry.jpg]

The master can be any size or format Pillow reads (PNG, JPEG, WebP). It is
centre-cropped to a square, scaled to 1024x1024 with Lanczos, and saved as a
baseline JPEG with full-resolution colour (4:4:4) at the highest quality whose
file still fits the byte budget. Run it on your own machine; main.ts only ships
the result.
"""

import argparse
import hashlib
import io
import math
import sys

from PIL import Image

SIDE = 1024
BUDGET = 1_040_000  # a little under the 1,048,576-byte gate


def load_square(path: str) -> Image.Image:
    img = Image.open(path)
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        flat = Image.new("RGB", img.size, (255, 255, 255))
        flat.paste(img, mask=img.split()[-1])
        img = flat
    else:
        img = img.convert("RGB")
    w, h = img.size
    s = min(w, h)
    left, top = (w - s) // 2, (h - s) // 2
    img = img.crop((left, top, left + s, top + s))
    if s != SIDE:
        img = img.resize((SIDE, SIDE), Image.Resampling.LANCZOS)
    return img


def encode(img: Image.Image, quality: int) -> bytes:
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=quality, subsampling=0, optimize=True, progressive=False)
    return buf.getvalue()


def psnr(a: Image.Image, b: Image.Image) -> float:
    pa, pb = a.tobytes(), b.tobytes()
    se = sum((x - y) * (x - y) for x, y in zip(pa, pb))
    mse = se / len(pa)
    return float("inf") if mse == 0 else 10 * math.log10(255 * 255 / mse)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("master")
    ap.add_argument("--out", default="art/entry.jpg")
    args = ap.parse_args()

    img = load_square(args.master)
    lo, hi, best = 50, 100, None
    while lo <= hi:  # highest quality that fits the budget
        q = (lo + hi) // 2
        data = encode(img, q)
        if len(data) <= BUDGET:
            best = (q, data)
            lo = q + 1
        else:
            hi = q - 1
    if best is None:
        print("fit: nothing at quality >= 50 fits the budget", file=sys.stderr)
        return 1
    q, data = best
    with open(args.out, "wb") as f:
        f.write(data)
    back = Image.open(io.BytesIO(data)).convert("RGB")
    print(f"fit: {args.out} quality {q}, {len(data):,} bytes, "
          f"PSNR {psnr(img, back):.1f} dB, sha256 {hashlib.sha256(data).hexdigest()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
