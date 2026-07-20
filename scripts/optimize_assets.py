from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "public" / "images"

ASSETS = {
    "hero_background_image.png": ("hero-background.webp", 2400, 88),
    "Hero_main_person_image.png": ("hero-main.webp", 1500, 92),
    "Buissness managment_graduation_image_.png": ("graduation.webp", 1800, 88),
    "(Arba Minch)Place_visit_1.1.jpg": ("arba-minch-1.webp", 2200, 86),
    "(Arba Minch)Place_visit_1.2.jpg": ("arba-minch-2.webp", 1600, 86),
    "(Arba Minch)Place_visit_1.3.jpg": ("arba-minch-3.webp", 1600, 86),
    "(Arba Minch)Place_visit_1.4.jpg": ("arba-minch-4.webp", 1600, 86),
    "(Entoto church)Place_visit_2.1.jpg": ("entoto-1.webp", 2200, 86),
    "(Entoto church)Place_visit_2.2.jpg": ("entoto-2.webp", 1600, 86),
    "(Entoto church)Place_visit_2.3.jpg": ("entoto-3.webp", 1600, 86),
    "(Wenchi)Place_visit_3.1.jpg": ("wenchi-1.webp", 2400, 86),
    "(Wenchi)Place_visit_3.2.jpg": ("wenchi-2.webp", 1600, 86),
    "(Wenchi)Place_visit_3.3.jpg": ("wenchi-3.webp", 1600, 86),
}


for source_name, (output_name, max_width, quality) in ASSETS.items():
    source = IMAGES / source_name
    output = IMAGES / output_name
    with Image.open(source) as image:
        image.load()
        if image.width > max_width:
            height = round(image.height * max_width / image.width)
            image = image.resize((max_width, height), Image.Resampling.LANCZOS)
        image.save(output, "WEBP", quality=quality, method=6)
        print(f"{source_name} -> {output_name} ({image.width}x{image.height})")

favicon = Image.new("RGB", (96, 96), "#372820")
draw = ImageDraw.Draw(favicon)
try:
    font = ImageFont.truetype("C:/Windows/Fonts/georgia.ttf", 61)
except OSError:
    font = ImageFont.load_default()
box = draw.textbbox((0, 0), "E", font=font)
draw.text(((96 - (box[2] - box[0])) / 2, (96 - (box[3] - box[1])) / 2 - 6), "E", font=font, fill="#f6f1e9")
favicon.save(ROOT / "public" / "favicon.png", "PNG")
