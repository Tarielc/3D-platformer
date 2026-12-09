"""Write the site's backdrop JPEGs (public/art/) from the PNG masters in renders/.

High quality, 4:4:4 chroma, progressive. next/image re-encodes them to WebP per screen size,
so these are the quality ceiling, not what visitors download.

next/image caches its resized copies by URL, width and quality (not file contents) for hours,
so this also empties the local Next image cache; otherwise the old pictures keep being served.

Usage, from the repo root:  python assets-src/ui-art/export_art.py
"""
import os
import shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "renders")
DST = os.path.join(HERE, "..", "..", "public", "art")
NAMES = ["title", "select-robot", "select-knight", "select-wizard",
         "thumb-level-1", "thumb-level-2", "thumb-level-3"]

for name in NAMES:
    src = os.path.join(SRC, name + ".png")
    if not os.path.exists(src):
        print("missing", src)
        continue
    im = Image.open(src).convert("RGB")
    out = os.path.join(DST, name + ".jpg")
    im.save(out, "JPEG", quality=92, subsampling=0, progressive=True, optimize=True)
    print(f"{name}.jpg {im.size[0]}x{im.size[1]} {os.path.getsize(out) // 1024} KB")

# Drop next/image's cached resizes so the new files are picked up straight away.
NEXT = os.path.join(HERE, "..", "..", ".next")
for cache in (os.path.join(NEXT, "dev", "cache", "images"), os.path.join(NEXT, "cache", "images")):
    if os.path.isdir(cache):
        shutil.rmtree(cache)
        print("cleared", os.path.relpath(cache, os.path.join(HERE, "..", "..")))
