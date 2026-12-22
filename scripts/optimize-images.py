#!/usr/bin/env python3
"""Copy the five CC0 Tokyo photos from the approved v4 concept and write
optimized WebP + progressive JPEG variants at the widths the layout uses.

Writes assets/images/manifest.json, which src/build.mjs reads to emit
<picture> srcsets with explicit width/height (no layout shift).
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
    "/workspace/lemmy-outbound/website-visual-concepts/dribbble-lemmy-v4/assets"
)
OUT = ROOT / "assets" / "images"

# slot -> widths actually needed (largest ~= 2x of the biggest rendered box)
WIDTHS = {
    "hero-golden-hour": [800, 1400, 2200],
    "card-palace-dusk": [480, 800],
    "about-alley": [800, 1600],
    "band-sunset-rooftops": [1000, 1800, 2800],
    "cta-skytree-sunset": [1000, 1800, 2800],
}


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, dict] = {}
    for name, widths in WIDTHS.items():
        src = SRC / f"{name}.jpg"
        if not src.is_file():
            print(f"missing source image: {src}", file=sys.stderr)
            return 1
        shutil.copy2(src, OUT / src.name)  # untouched original, for the license record
        with Image.open(src) as im:
            im = im.convert("RGB")
            w0, h0 = im.size
            variants = []
            for w in widths:
                w = min(w, w0)
                h = round(h0 * w / w0)
                resized = im if w == w0 else im.resize((w, h), Image.Resampling.LANCZOS)
                resized.save(OUT / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
                resized.save(OUT / f"{name}-{w}.jpg", "JPEG", quality=80, optimize=True, progressive=True)
                variants.append({"w": w, "h": h})
            manifest[name] = {"width": w0, "height": h0, "variants": variants}
        print(f"{name}: {w0}x{h0} -> {[v['w'] for v in variants]}")
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
