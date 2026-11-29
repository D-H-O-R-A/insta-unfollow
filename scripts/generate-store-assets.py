#!/usr/bin/env python3
"""
Insta Unfollow — Official Extension Store Promotional Assets Generator
Copyright (c) 2026 Diego Oris (https://diegooris.ch)
Licensed under the GNU General Public License v3.0 (GPL-3.0)

Generates strict 24-bit RGB PNG assets (no alpha channel where forbidden by Chrome Web Store / Edge):
- screenshot-1-studio-1280x800.png (RGB 24-bit)
- promo-small-440x280.png (RGB 24-bit)
- promo-marquee-1400x560.png (RGB 24-bit)
- edge-logo-300x300.png
- opera-icon-64x64.png
- store-icon-128x128.png
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys

ROOT = Path(__file__).resolve().parent.parent
STORE_IMG_DIR = ROOT / "store-submission" / "images"


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def make_promo_tile(width: int, height: int, title_size: int, sub_size: int) -> Image.Image:
    """Renders a 24-bit RGB (no alpha!) Swiss editorial promo banner."""
    img = Image.new("RGB", (width, height), (8, 8, 8))
    draw = ImageDraw.Draw(img)

    # Subtle Swiss grid rules
    gx = round(width * 0.07)
    gy = round(height * 0.14)
    draw.line([(gx, 0), (gx, height)], fill=(24, 24, 24), width=1)
    draw.line([(width - gx, 0), (width - gx, height)], fill=(24, 24, 24), width=1)
    draw.line([(0, height - gy), (width, height - gy)], fill=(24, 24, 24), width=1)

    # Paste master logo on dark ground
    logo = Image.open(ROOT / "assets" / "brand" / "logo-512.png").convert("RGBA")
    icon_px = round(height * 0.34)
    logo_resized = logo.resize((icon_px, icon_px), Image.Resampling.LANCZOS)
    icon_x = gx + round(width * 0.03)
    icon_y = round((height - icon_px) * 0.42)
    img.paste(logo_resized, (icon_x, icon_y), logo_resized)

    tx = icon_x + icon_px + round(width * 0.035)
    ty = icon_y + round(icon_px * 0.08)

    f_title = load_font(title_size, bold=True)
    f_sub = load_font(sub_size, bold=False)
    f_foot = load_font(max(11, round(sub_size * 0.78)), bold=False)

    draw.text((tx, ty), "Insta Unfollow", fill=(245, 245, 245), font=f_title)
    draw.text(
        (tx, ty + round(title_size * 1.28)),
        "Safe Follower & Non-Follower Manager",
        fill=(168, 168, 168),
        font=f_sub,
    )

    # Proportional Relationship Strip motif
    bar_y = ty + round(title_size * 1.28) + round(sub_size * 1.75)
    avail_w = width - tx - gx - round(width * 0.04)
    w1 = round(avail_w * 0.56)
    w2 = round(avail_w * 0.26)
    w3 = round(avail_w * 0.14)
    bar_h = max(5, round(height * 0.022))

    draw.rounded_rectangle([tx, bar_y, tx + w1, bar_y + bar_h], radius=bar_h // 2, fill=(240, 240, 240))
    draw.rounded_rectangle(
        [tx + w1 + 6, bar_y, tx + w1 + 6 + w2, bar_y + bar_h], radius=bar_h // 2, fill=(237, 73, 86)
    )
    draw.rounded_rectangle(
        [tx + w1 + w2 + 12, bar_y, tx + w1 + w2 + 12 + w3, bar_y + bar_h],
        radius=bar_h // 2,
        fill=(52, 199, 89),
    )

    draw.text(
        (gx + 10, height - gy + round(gy * 0.32)),
        "100% Local · Open Source · EN · PT · ES · ZH · RU — diegooris.ch",
        fill=(130, 130, 130),
        font=f_foot,
    )
    return img


def main() -> None:
    STORE_IMG_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Convert studio-preview.png to strict 24-bit RGB (1280x800, NO alpha channel!)
    preview = Image.open(ROOT / "assets" / "brand" / "studio-preview.png")
    rgb_preview = Image.new("RGB", (1280, 800), (7, 7, 7))
    if preview.size != (1280, 800):
        preview = preview.resize((1280, 800), Image.Resampling.LANCZOS)
    if preview.mode == "RGBA":
        rgb_preview.paste(preview, (0, 0), preview)
    else:
        rgb_preview = preview.convert("RGB")
    rgb_preview.save(STORE_IMG_DIR / "screenshot-1-studio-1280x800.png", format="PNG", optimize=True)

    # 2. Small Promo Tile (440x280, 24-bit RGB — Chrome Web Store & Edge)
    small_promo = make_promo_tile(440, 280, title_size=26, sub_size=13)
    small_promo.save(STORE_IMG_DIR / "promo-small-440x280.png", format="PNG", optimize=True)

    # 3. Marquee Promo Tile (1400x560, 24-bit RGB — Chrome Web Store & Edge)
    marquee_promo = make_promo_tile(1400, 560, title_size=62, sub_size=26)
    marquee_promo.save(STORE_IMG_DIR / "promo-marquee-1400x560.png", format="PNG", optimize=True)

    # 4. Store Icons (128x128 CWS, 64x64 Opera, 300x300 Edge Partner Center)
    master_logo = Image.open(ROOT / "assets" / "brand" / "logo-512.png").convert("RGBA")
    master_logo.resize((128, 128), Image.Resampling.LANCZOS).save(
        STORE_IMG_DIR / "store-icon-128x128.png", format="PNG", optimize=True
    )
    master_logo.resize((64, 64), Image.Resampling.LANCZOS).save(
        STORE_IMG_DIR / "opera-icon-64x64.png", format="PNG", optimize=True
    )
    master_logo.resize((300, 300), Image.Resampling.LANCZOS).save(
        STORE_IMG_DIR / "edge-logo-300x300.png", format="PNG", optimize=True
    )

    print("Generated all official store images (strict 24-bit RGB screenshots & promo tiles).")


if __name__ == "__main__":
    main()
