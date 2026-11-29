#!/usr/bin/env python3
"""
Insta Unfollow — Brand Icon & Local Font Asset Generator
Copyright (c) 2026 Diego Oris (https://diegooris.ch)
Licensed under the GNU General Public License v3.0 (GPL-3.0)
"""

from pathlib import Path
import shutil
import math
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_ICONS = ROOT / "src" / "public" / "icons"
PUBLIC_FONTS = ROOT / "src" / "public" / "fonts"
BRAND_DIR = ROOT / "assets" / "brand"


def render_master_icon(size: int = 1024) -> Image.Image:
    """Renders the Swiss Geometric Detachment Mark at high resolution with RGBA transparency."""
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    s = size / 128.0

    # Squircle-like rounded container (#0A0A0A fill, #242424 subtle 2px inner stroke)
    pad = round(4 * s)
    radius = round(28 * s)
    stroke_w = max(1, round(2 * s))
    draw.rounded_rectangle(
        [pad, pad, size - pad - 1, size - pad - 1],
        radius=radius,
        fill=(10, 10, 10, 255),
        outline=(38, 38, 38, 255),
        width=stroke_w,
    )

    ring_w = round(10.5 * s)
    lcx, lcy, r = 47.5 * s, 66.0 * s, 21.5 * s
    rcx, rcy = 77.5 * s, 66.0 * s

    # 1. Detached right orbit arc (#8E8E8E)
    ro = r + ring_w / 2.0
    draw.arc(
        [rcx - ro, rcy - ro, rcx + ro, rcy + ro],
        start=-32,
        end=150,
        fill=(142, 142, 142, 255),
        width=ring_w,
    )

    # 2. Solid concentric knock-out disk (#0A0A0A) around left circle:
    # Erases inner overlap completely and creates a uniform 5.5px Swiss grid separation gap
    knockout_r = ro + 5.5 * s
    draw.ellipse(
        [lcx - knockout_r, lcy - knockout_r, lcx + knockout_r, lcy + knockout_r],
        fill=(10, 10, 10, 255),
    )

    # 3. Primary intact left circle (#F5F5F5)
    draw.ellipse(
        [lcx - ro, lcy - ro, lcx + ro, lcy + ro],
        outline=(245, 245, 245, 255),
        width=ring_w,
    )

    # 4. Swiss Carmine Signal Dot (#ED4956) placed directly on the detached upper orbit
    dot_angle = math.radians(-68)
    dot_cx = rcx + r * math.cos(dot_angle)
    dot_cy = rcy + r * math.sin(dot_angle) - 3.0 * s
    dot_r = 7.2 * s
    draw.ellipse(
        [dot_cx - dot_r, dot_cy - dot_r, dot_cx + dot_r, dot_cy + dot_r],
        fill=(237, 73, 86, 255),
    )

    return canvas


def copy_fonts() -> None:
    PUBLIC_FONTS.mkdir(parents=True, exist_ok=True)
    nm = ROOT / "node_modules" / "@fontsource"

    fonts_to_copy = [
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-400-normal.woff2", "instrument-sans-latin-400.woff2"),
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-ext-400-normal.woff2", "instrument-sans-latin-ext-400.woff2"),
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-500-normal.woff2", "instrument-sans-latin-500.woff2"),
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-ext-500-normal.woff2", "instrument-sans-latin-ext-500.woff2"),
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-600-normal.woff2", "instrument-sans-latin-600.woff2"),
        (nm / "instrument-sans" / "files" / "instrument-sans-latin-ext-600-normal.woff2", "instrument-sans-latin-ext-600.woff2"),
    ]

    for src, dest_name in fonts_to_copy:
        shutil.copy2(src, PUBLIC_FONTS / dest_name)


def main() -> None:
    PUBLIC_ICONS.mkdir(parents=True, exist_ok=True)
    BRAND_DIR.mkdir(parents=True, exist_ok=True)

    master = render_master_icon(1024)

    for px in (16, 32, 48, 96, 128):
        resized = master.resize((px, px), Image.Resampling.LANCZOS)
        resized.save(PUBLIC_ICONS / f"icon-{px}.png", format="PNG", optimize=True)

    master.resize((512, 512), Image.Resampling.LANCZOS).save(
        BRAND_DIR / "logo-512.png", format="PNG", optimize=True
    )

    copy_fonts()
    print("Generated refined Swiss geometric icons and bundled local WOFF2 fonts.")


if __name__ == "__main__":
    main()
