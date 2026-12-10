"""Align the three photographic views and unwrap Wang's on-duty model.

The two-view reference predates this pass. profile.webp is an ImageGen
right-facing orthographic view derived from that same front/back reference.
Build from any directory with Python, Pillow and NumPy.
"""

import json
from pathlib import Path
import re

import numpy as np
from PIL import Image


here = Path(__file__).resolve().parent
prototype = here.parents[1]
mesh = (prototype / "src/art/NightGuard.js").read_text(encoding="utf-8")


def read_layout(name):
    value = re.search(rf"const {name} = (\[.*?^\]);", mesh, re.M | re.S)[1]
    return json.loads(re.sub(r"//[^\n]*", "", value))


parts = read_layout("sections")
rectangles = read_layout("atlasRects")
front_back = np.asarray(Image.open(here / "front-back.webp").convert("RGBA"), dtype=float)
profile = np.asarray(Image.open(here / "profile.webp").convert("RGBA"), dtype=float)
atlas = np.zeros((864, 1024, 4), dtype=np.uint8)

# Align the same visible landmarks in the original front, straight-on back
# and side. These measurements are in each reference's own coordinates.
back_landmarks = np.array([[15,14,43],[215,204,29],[300,288,14],[650,630,6],
                           [870,867,0],[1440,1437,0],[1526,1525,0]])
side_landmarks = np.array([[15,7],[68,31],[100,46],[122,58],[144,74],[163,87],
                           [182,98],[217,115],[232,127],[302,152],[501,238],
                           [550,253],[650,299],[683,318],[745,351],[820,395],
                           [1130,533],[1431,686],[1526,733]])
depth_text = re.search(r"const noseDepth = \{([^}]+)\}", mesh)[1]
nose_depth = {int(y): int(depth) for y, depth in re.findall(r"(\d+):(\d+)", depth_text)}


def depth_at(y):
    edges = []
    for i, section in enumerate(parts):
        ys, _, _, depths, offsets = np.array(sorted(section)).T
        if ys[0] <= y <= ys[-1]:
            depth, offset = np.interp(y, ys, depths), np.interp(y, ys, offsets)
            nose = np.interp(y, ys, [nose_depth.get(v,0) for v in ys]) if i == 0 else 0
            edges.extend((offset - depth, offset + depth + nose))
    return min(edges), max(edges)


def bilinear(image, x, y):
    height, width = image.shape[:2]
    x, y = np.clip(x, 0, width - 1.001), np.clip(y, 0, height - 1.001)
    left, top = x.astype(int), int(y)
    fx, fy = (x-left)[:, None], y-top
    return ((1-fx)*image[top,left] + fx*image[top,left+1])*(1-fy) + (
        (1-fx)*image[top+1,left] + fx*image[top+1,left+1])*fy


def profile_row(y, z):
    near, far = depth_at(y)
    row = np.interp(y, *side_landmarks.T) * (profile.shape[0] / 741)
    mask = np.flatnonzero(profile[round(row), :, 3] > 180)
    if len(mask) < 2:
        raise ValueError(f"No side silhouette at reference height {y}")
    x = mask[0] + np.clip((z-near)/(far-near), 0, 1)*(mask[-1]-mask[0])
    # Subpixel silhouette edges can contain background colors. Sample a
    # covered texel there; the mesh supplies the physical outline itself.
    idx = np.clip(np.searchsorted(mask, x), 1, len(mask)-1)
    x = np.where(np.abs(x-mask[idx-1]) < np.abs(x-mask[idx]), mask[idx-1], mask[idx])
    sample = bilinear(profile, x, row)
    sample[:, :3] *= [1.045, 1.005, .94]
    sample[:, 3] = 255
    return sample


for i, (section, rect) in enumerate(zip(parts, rectangles)):
    u, v, width, height = rect
    ys, lefts, rights, depths, offsets = np.array(sorted(section)).T
    theta = np.linspace(0, 2*np.pi, width)
    sine, cosine = np.sin(theta), np.cos(theta)
    rear = sine < 0
    blend = np.clip((np.abs(sine)-.39)/.55, 0, 1)
    side_weight = (1 - blend*blend*(3-2*blend))[:, None]
    for row, y in enumerate(np.linspace(ys[0], ys[-1], height)):
        l, r, d, o = (np.interp(y, ys, values) for values in (lefts, rights, depths, offsets))
        x = (l+r)/2 - (r-l)*cosine/2
        z = o + sine*d
        if i == 0:
            z += np.interp(y, ys, [nose_depth.get(t,0) for t in ys])*np.maximum(sine,0)**8
        yb = np.interp(y, back_landmarks[:,0], back_landmarks[:,1])
        dx = np.interp(y, back_landmarks[:,0], back_landmarks[:,2])
        front = bilinear(front_back, (x-160)/2-.5, y/2-.5)
        back = bilinear(front_back, 352+(1024-x-dx-160)/2-.5, yb/2-.5)
        original = np.where(rear[:, None], back, front)
        side = profile_row(y, z)
        # A partially covered front/back cutout must not darken the face or
        # expose the wall halfway round a solid neck.
        original_weight = (1-side_weight)*original[:, 3:4]/255
        total = side_weight+original_weight
        rgb = (side_weight*side[:,:3]+original_weight*original[:,:3])/np.maximum(total, .001)
        if i in (0,1,2,3,4) and y < 552:
            # The old cutout included negative space between collar and sleeve.
            # Those texels now lie on the connected shoulder, viewed from the
            # other side. Fill their uncovered fraction with side-view fabric.
            rgb = rgb*total + side[:,:3]*(1-total)
            total = np.ones_like(total)
        atlas[v+row,u:u+width] = np.clip(np.column_stack((rgb,total*255)),0,255).round()
    # Border for mipmapping, especially at the waist and shirt collar.
    strip = atlas[v:v+height,u:u+width].copy()
    atlas[v-2:v+height+2,u-2:u+width+2] = np.pad(strip, ((2,2),(2,2),(0,0)), mode="edge")

target = prototype / "public/assets/characters/security/night-guard.webp"
Image.fromarray(atlas).save(target, quality=89, method=6)
print(f"{target.name}: {target.stat().st_size:,} bytes")
