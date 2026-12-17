#!/usr/bin/env python3
"""Render the four judge screenshots from the real game.

Serves the repo over a loopback HTTP server, opens
game/index.html?shot=N in headless Chromium at 1024x640,
trims the page background, and writes screenshots/*.jpg.
The shots are live game states (near-miss cover, mail-sack
recovery, tricks almanac, UNSEEN grade), never a menu.
"""

import functools
import http.server
import pathlib
import subprocess
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE_BG = (16, 24, 38)
SHOTS = [
    ("1-the-kestrel-postal.jpg", "1"),
    ("2-mail-sack-recovery.jpg", "2"),
    ("3-sorting-tricks-almanac.jpg", "3"),
    ("4-unseen-grade-s.jpg", "4"),
]


def find_chromium():
    cache = pathlib.Path.home() / ".cache" / "ms-playwright"
    candidates = sorted(cache.glob("chromium_headless_shell-*/chrome-linux/headless_shell"))
    candidates += sorted(cache.glob("chromium-*/chrome-linux/chrome"))
    if not candidates:
        sys.exit("no playwright chromium found under ~/.cache/ms-playwright")
    return str(candidates[-1])


def serve_repo():
    handler = functools.partial(
        http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


def shoot(chromium, port, filename, shot_number):
    from PIL import Image, ImageChops

    url = f"http://127.0.0.1:{port}/game/index.html?shot={shot_number}"
    target = ROOT / "screenshots" / filename
    subprocess.run(
        [chromium, "--headless", "--disable-gpu", "--no-sandbox",
         "--window-size=1024,640", "--hide-scrollbars",
         f"--screenshot={target}", url],
        check=True, capture_output=True)
    image = Image.open(target).convert("RGB")
    backdrop = Image.new("RGB", image.size, PAGE_BG)
    diff = ImageChops.difference(image, backdrop).convert("L")
    bbox = diff.point(lambda v: 255 if v > 12 else 0).getbbox()
    if bbox:
        image = image.crop(bbox)
    if image.size != (1024, 640):
        image = image.resize((1024, 640), Image.LANCZOS)
    image.save(target, quality=88)
    print(filename, target.stat().st_size)


def main():
    chromium = find_chromium()
    port = serve_repo()
    for filename, shot_number in SHOTS:
        shoot(chromium, port, filename, shot_number)


if __name__ == "__main__":
    main()
