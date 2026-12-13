"""Regenerate the Legion Windows icon from the same geometric mark as the tray.

Run from any directory: python scripts/generate_legion_icon.py
Requires Pillow (already in requirements.txt).
"""
from pathlib import Path

from PIL import Image, ImageDraw


def main():
    scale = 8
    image = Image.new("RGBA", (64 * scale, 64 * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle([v * scale for v in (3, 3, 61, 61)], radius=15 * scale, fill="#0c1020")
    draw.polygon([(x * scale, y * scale) for x, y in
                  ((19, 16), (28, 16), (28, 40), (47, 40), (42, 49), (19, 49))], fill="#79e8cc")
    draw.polygon([(x * scale, y * scale) for x, y in
                  ((38, 16), (48, 16), (43, 25), (33, 25))], fill="#b1a5ff")
    output = Path(__file__).resolve().parents[1] / "legion_logo.ico"
    image.save(output, sizes=[(n, n) for n in (16, 24, 32, 48, 64, 128, 256)])
    print(output.name)


if __name__ == "__main__":
    main()
