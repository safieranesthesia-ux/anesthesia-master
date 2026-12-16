#!/usr/bin/env python3
"""Generate the PNG PWA icons for Anesthesia Master Pro from scratch.

Run once before serving locally (or let .github/workflows/deploy.yml do it
automatically on GitHub Pages deploys):
    pip install pillow && python scripts/make_icons.py

Produces icons/: icon-192.png, icon-512.png, favicon-32.png,
maskable-512.png, apple-touch-icon.png  (the SVG vector icons ship in git).
"""
import os
from PIL import Image, ImageDraw, ImageFilter

GOLD = (212, 175, 55, 255)
GOLD_LIGHT = (232, 201, 106, 255)
GOLD_FILL = (212, 175, 55, 70)
GOLD_FLUID = (212, 175, 55, 130)
BLUE_TOP = (31, 58, 147)    # #1F3A93 royal blue
BLUE_BOT = (11, 30, 75)     # #0B1E4B deep navy
SIZE = 1024

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'icons'))
os.makedirs(OUT, exist_ok=True)


def gradient_bg(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    g = Image.new('RGBA', (1, size))
    for y in range(size):
        t = y / (size - 1)
        c = tuple(int(BLUE_TOP[i] + (BLUE_BOT[i] - BLUE_TOP[i]) * t) for i in range(3))
        g.putpixel((0, y), c + (255,))
    img.alpha_composite(g.resize((size, size)))
    glow = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(glow)
    d.ellipse([size * 0.16, size * 0.06, size * 0.84, size * 0.70], fill=36)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.14))
    overlay = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    overlay.putalpha(glow)
    img.alpha_composite(overlay)
    return img


def syringe_layer(size):
    """Vertical syringe, needle up, drawn at any scale on a transparent layer."""
    L = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    s = size / 1024.0
    w = lambda v: max(1, int(v * s))
    cx = size / 2.0
    d.rounded_rectangle([cx - w(8), w(88), cx + w(8), w(250)], radius=w(6), fill=GOLD_LIGHT)
    d.ellipse([cx - w(11), w(62), cx + w(11), w(84)], fill=GOLD_LIGHT)
    d.rounded_rectangle([cx - w(16), w(248), cx + w(16), w(292)], radius=w(6), fill=GOLD)
    d.rounded_rectangle([cx - w(60), w(292), cx + w(60), w(560)], radius=w(20),
                        outline=GOLD, width=w(16), fill=GOLD_FILL)
    d.rounded_rectangle([cx - w(46), w(312), cx + w(46), w(470)], radius=w(10), fill=GOLD_FLUID)
    for gy in (340, 395, 450):
        d.rounded_rectangle([cx - w(52), w(gy), cx - w(18), w(gy) + w(9)], radius=w(4), fill=GOLD_LIGHT)
    d.rounded_rectangle([cx - w(14), w(560), cx + w(14), w(678)], radius=w(6), fill=GOLD)
    d.rounded_rectangle([cx - w(60), w(678), cx + w(60), w(706)], radius=w(10), fill=GOLD)
    return L


def rounded(img, radius_frac=0.22):
    size = img.size[0]
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size, size], radius=int(size * radius_frac), fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def save(img, name):
    path = os.path.join(OUT, name)
    img.save(path, 'PNG', optimize=True)
    print(f'  {name:24s} {img.size[0]}x{img.size[1]}  {os.path.getsize(path) / 1024:6.1f} KB')


base = gradient_bg(SIZE)
base.alpha_composite(syringe_layer(SIZE))

icon = rounded(base)
save(icon.resize((512, 512), Image.LANCZOS), 'icon-512.png')
save(icon.resize((192, 192), Image.LANCZOS), 'icon-192.png')
save(icon.resize((32, 32), Image.LANCZOS), 'favicon-32.png')

m = gradient_bg(SIZE)
syr = syringe_layer(SIZE).resize((int(SIZE * 0.62), int(SIZE * 0.62)), Image.LANCZOS)
off = (SIZE - syr.size[0]) // 2
m.alpha_composite(syr, (off, off))
save(m.resize((512, 512), Image.LANCZOS), 'maskable-512.png')

apple = gradient_bg(180)
apple.alpha_composite(syringe_layer(180))
save(apple.convert('RGB'), 'apple-touch-icon.png')

print('ICONS DONE ->', OUT)
