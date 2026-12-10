"""Regenerate the twelve first-frame AVIF maps from the shipped JPEG sources."""
from pathlib import Path
from PIL import Image

textures = Path(__file__).resolve().parents[1] / "public/assets/textures"
opening = textures / "opening"
for prefix in ("PaintedPlaster017_1K", "Plastic010_768", "Terrazzo001_768", "Wood051_768"):
    source = textures if prefix.endswith("_1K") else opening
    for channel, quality in (("Color", 64), ("NormalGL", 52), ("Roughness", 54)):
        stem = f"{prefix}-JPG_{channel}"
        with Image.open(source / f"{stem}.jpg") as image:
            # Do not subsample tangent-space X and Y. Albedo and the
            # single-channel roughness map tolerate chroma subsampling.
            image.convert("RGB").save(opening / f"{stem}.avif", quality=quality,
                                      subsampling="4:4:4" if channel == "NormalGL" else "4:2:0",
                                      speed=5, max_threads=2)
