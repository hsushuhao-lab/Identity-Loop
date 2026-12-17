#!/usr/bin/env python3
"""Compress oversized runtime GLB embedded textures, 2K JPEGs, and identity PNGs in place.

Preserves all filenames/extensions, GLB2 header & 4-byte alignment, untouched mesh
geometry, and all verified SHA-locked files (annie-trainer.glb, remaster/*.glb,
textures/opening/*, vegetation *_alpha_2k.png).
"""

import glob
import io
import json
import os
import struct
from PIL import Image


def resize_max(im: Image.Image, max_dim: int) -> Image.Image:
    w, h = im.size
    if max(w, h) <= max_dim:
        return im
    scale = max_dim / float(max(w, h))
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    return im.resize((nw, nh), Image.Resampling.LANCZOS)


def reencode_jpeg_bytes(raw: bytes, max_dim: int, quality: int, progressive: bool = True) -> bytes:
    im = Image.open(io.BytesIO(raw))
    if im.mode not in ("RGB", "L"):
        im = im.convert("RGB")
    im = resize_max(im, max_dim)
    out = io.BytesIO()
    im.save(out, format="JPEG", quality=quality, optimize=True, progressive=progressive)
    return out.getvalue()


def reencode_png_rgba_bytes(raw: bytes, max_dim: int) -> bytes:
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    im = resize_max(im, max_dim)
    # Quantize with FASTOCTREE to keep crisp alpha cutouts while cutting size ~65-80%.
    q = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    out = io.BytesIO()
    q.save(out, format="PNG", optimize=True, compress_level=9)
    return out.getvalue()


def optimize_campus_tree(path: str) -> None:
    before = os.path.getsize(path)
    with open(path, "rb") as f:
        data = f.read()

    magic, version, total_len = struct.unpack("<III", data[:12])
    if magic != 0x46546C67 or version != 2 or total_len != len(data):
        raise ValueError(f"Invalid GLB header in {path}")

    json_len, json_type = struct.unpack("<II", data[12:20])
    if json_type != 0x4E4F534A:
        raise ValueError("Missing JSON chunk")
    gltf = json.loads(data[20 : 20 + json_len].decode("utf-8"))

    # Meshopt streams use extension offsets into the original binary chunk.
    # Repacking individual views would corrupt an already optimized release.
    if "EXT_meshopt_compression" in gltf.get("extensionsUsed", []):
        print("campusTree.glb already uses Meshopt, keeping encoded geometry and textures")
        return

    bin_hdr = 20 + json_len
    bin_len, bin_type = struct.unpack("<II", data[bin_hdr : bin_hdr + 8])
    if bin_type != 0x004E4942:
        raise ValueError("Missing BIN chunk")
    bin_data = data[bin_hdr + 8 : bin_hdr + 8 + bin_len]

    img_by_bv = {img["bufferView"]: img for img in gltf.get("images", []) if "bufferView" in img}

    new_bin = bytearray()
    for idx, bv in enumerate(gltf["bufferViews"]):
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        slice_bytes = bin_data[off : off + length]

        # Align every bufferView on a 4-byte boundary.
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        bv["byteOffset"] = len(new_bin)

        if idx in img_by_bv:
            img = img_by_bv[idx]
            name = (img.get("name") or "").lower()
            mime = img.get("mimeType") or ""
            if mime == "image/jpeg":
                max_dim = 1024 if "diff" in name else 512
                compressed = reencode_jpeg_bytes(slice_bytes, max_dim=max_dim, quality=76, progressive=False)
                if compressed[:2] != b"\xff\xd8":
                    raise ValueError(f"Bad JPEG encode for {name}")
                chosen = compressed if len(compressed) < len(slice_bytes) else slice_bytes
            elif mime == "image/png":
                compressed = reencode_png_rgba_bytes(slice_bytes, max_dim=1024)
                if compressed[:4] != b"\x89PNG":
                    raise ValueError(f"Bad PNG encode for {name}")
                chosen = compressed if len(compressed) < len(slice_bytes) else slice_bytes
            else:
                chosen = slice_bytes
            bv["byteLength"] = len(chosen)
            new_bin.extend(chosen)
            print(f"  tree img bv[{idx}] {name}: {len(slice_bytes):,} -> {len(chosen):,}")
        else:
            new_bin.extend(slice_bytes)

    while len(new_bin) % 4 != 0:
        new_bin.append(0)

    gltf["buffers"][0]["byteLength"] = len(new_bin)
    json_bytes = json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    while len(json_bytes) % 4 != 0:
        json_bytes += b" "

    total_out = 12 + 8 + len(json_bytes) + 8 + len(new_bin)
    out_buf = (
        struct.pack("<III", 0x46546C67, 2, total_out)
        + struct.pack("<II", len(json_bytes), 0x4E4F534A)
        + json_bytes
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + bytes(new_bin)
    )
    with open(path, "wb") as f:
        f.write(out_buf)
    after = os.path.getsize(path)
    print(f"campusTree.glb: {before:,} -> {after:,} bytes (-{(before - after) / 1024 / 1024:.2f} MB)")


def optimize_jpeg_file(path: str, max_dim: int, quality: int) -> None:
    before = os.path.getsize(path)
    with open(path, "rb") as f:
        raw = f.read()
    compressed = reencode_jpeg_bytes(raw, max_dim=max_dim, quality=quality, progressive=True)
    if compressed[:2] != b"\xff\xd8":
        raise ValueError(f"Invalid JPEG generated for {path}")
    if len(compressed) < before:
        with open(path, "wb") as f:
            f.write(compressed)
        print(f"  {path}: {before:,} -> {len(compressed):,}")


def optimize_identity_png(path: str) -> None:
    before = os.path.getsize(path)
    im = Image.open(path)
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGB")
    im = resize_max(im, 1280)
    if im.mode == "RGBA":
        q = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    else:
        q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    out = io.BytesIO()
    q.save(out, format="PNG", optimize=True, compress_level=9)
    raw = out.getvalue()
    if raw[:4] != b"\x89PNG":
        raise ValueError(f"Invalid PNG generated for {path}")
    if len(raw) < before:
        with open(path, "wb") as f:
            f.write(raw)
        print(f"  {path}: {before:,} -> {len(raw):,}")


def main() -> None:
    print("[1/3] Optimizing campusTree.glb embedded textures...")
    optimize_campus_tree("public/assets/models/campusTree.glb")

    print("[2/3] Optimizing oversized runtime .jpg maps...")
    for p in sorted(glob.glob("public/assets/textures/Ground037_2K-JPG_*.jpg") + glob.glob("public/assets/textures/Asphalt033_2K-JPG_*.jpg")):
        optimize_jpeg_file(p, max_dim=1024, quality=80)

    for p in sorted(glob.glob("public/assets/models/fern_02/textures/*_2k.jpg") + glob.glob("public/assets/models/shrub_02/textures/*_2k.jpg")):
        optimize_jpeg_file(p, max_dim=1024, quality=80)

    for p in sorted(
        glob.glob("public/assets/textures/Terrazzo001_2K-JPG_*.jpg")
        + glob.glob("public/assets/textures/Wood051_2K-JPG_*.jpg")
        + ["public/assets/textures/Plastic010_2K-JPG_Roughness.jpg"]
    ):
        max_dim = 1536 if "_Color.jpg" in p else 1024
        optimize_jpeg_file(p, max_dim=max_dim, quality=82)

    print("[3/3] Optimizing identity-v03 PNG plates...")
    for p in sorted(glob.glob("public/assets/identity-v03/*.png")):
        optimize_identity_png(p)


if __name__ == "__main__":
    main()
