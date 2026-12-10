"""Create lossless WebP transport copies, or audit their RGBA pixels with --check."""

import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def main():
    options = argparse.ArgumentParser()
    options.add_argument("--check", action="store_true")
    args = options.parse_args()
    scripts = Path(__file__).resolve().parent
    sources = scripts.parent / "public/assets/characters/annie"
    output = scripts / "trainer-textures"
    output.mkdir(exist_ok=True)
    entries = {}
    for name in ("vinyl-normal", "wig-base"):
        source = sources / (name + ".png")
        target = output / (name + ".webp")
        with Image.open(source) as original:
            if not args.check:
                original.save(target, lossless=True, exact=True, quality=100, method=6)
            rgba = original.convert("RGBA").tobytes()
            with Image.open(target) as packed:
                if original.size != packed.size or rgba != packed.convert("RGBA").tobytes():
                    raise ValueError(f"Pixel mismatch in {target.name}")
        entries[sha256(source.read_bytes())] = {"file": target.name, "webpSHA256": sha256(target.read_bytes()), "rgbaSHA256": sha256(rgba)}
    manifest = output / "manifest.json"
    if args.check:
        if entries != json.loads(manifest.read_text()):
            raise ValueError("Trainer image manifest mismatch")
    else:
        manifest.write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")
    print(f"Compared all RGBA channels in {len(entries)} images, including transparent texels.")


if __name__ == "__main__":
    main()
