"""Four portraits made from the cast sheet (scripts/portraits/night-shift.webp). The sheet itself is not part
of the game: a picture with nine people on it must never be able to turn up in a conversation.


outpatient.webp  the balding doctor in coat and tie (row 3, column 1), brought to the light of the other
                 portraits. The landmarks for his face are in src/art/WitnessFace.js.
masked.webp      whoever is behind the knife, as far as anybody can tell: the dark figure in a white coat
                 (row 3, column 2) with a surgical mask over it. No eyes, no face.
self.webp        the night-shift doctor whose shift it is: against the light, no face (row 3, column 2).
turned.webp      somebody in a coat with her back turned (row 3, column 3).
Run from prototype/: python3 scripts/portraits/build.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

here = Path('public/assets/characters')
sheet = Image.open(Path(__file__).with_name('night-shift.webp')).convert('RGB')
tile = sheet.width // 3
cut = lambda col, row: sheet.crop((col * tile, row * tile, (col + 1) * tile, (row + 1) * tile))

# ---- two that are used as they are, without the seam to their neighbours
for name, col in (('self', 1), ('turned', 2)):
    cut(col, 2).crop((3, 3, tile - 3, tile - 3)).resize((414, 414), Image.LANCZOS).save(here / f'{name}.webp', quality=90, method=6)

# ---- the doctor of the evening clinic
a = np.asarray(cut(0, 2).resize((414, 414), Image.LANCZOS), dtype=float) / 255
a = np.clip(a * 1.42, 0, 1) ** .93
Image.fromarray((a * 255).round().astype('uint8')).save(here / 'witnesses/outpatient.webp', quality=88, method=6)

# ---- the one with the mask
N = 1656
base = cut(1, 2).resize((N, N), Image.LANCZOS)
k = N / 836
rng = np.random.default_rng(217)
def layer(draw, blur=0):
    im = Image.new('L', (N, N), 0)
    draw(ImageDraw.Draw(im))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur * k)) if blur else im, dtype=float) / 255
def curve(points, n=60):
    p = np.array(points, float)
    t = np.linspace(0, len(p) - 1, n)
    i = np.minimum(t.astype(int), len(p) - 2)
    f = (t - i)[:, None]
    g = lambda j: p[np.clip(j, 0, len(p) - 1)]
    m0, m1 = (g(i + 1) - g(i - 1)) / 2, (g(i + 2) - g(i)) / 2
    q = (2*f**3 - 3*f**2 + 1) * g(i) + (f**3 - 2*f**2 + f) * m0 + (-2*f**3 + 3*f**2) * g(i + 1) + (f**3 - f**2) * m1
    return [tuple(v * k) for v in q]
top = curve([(303, 322), (350, 306), (396, 292), (418, 286), (440, 292), (488, 306), (537, 322)])
right = curve([(537, 322), (532, 372), (512, 420), (476, 452)])
bottom = curve([(476, 452), (446, 466), (418, 470), (390, 466), (360, 452)])
left = curve([(360, 452), (326, 420), (307, 372), (303, 322)])
outline = top + right + bottom + left
cloth = layer(lambda d: d.polygon(outline, fill=255), .9)
yy, xx = np.mgrid[0:N, 0:N] / k
u = (xx - 418) / 118
# Light only grazes it from behind: a little on both cheeks, less in the middle, the nose lifts it.
light = .20 + .30 * np.abs(u) ** 2.4 + .10 * np.exp(-((xx - 418) / 26) ** 2) * np.clip((400 - yy) / 110, 0, 1)
light *= 1 - .45 * np.clip((yy - 380) / 95, 0, 1)
for y, bend in ((342, 10), (372, 15), (402, 19), (430, 22)):   # pleats
    line = y + bend * (1 - np.minimum(1, np.abs(u)) ** 2) - bend
    light *= 1 - .34 * np.exp(-((yy - line) / 2.6) ** 2)
    light += .055 * np.exp(-((yy - line + 4.5) / 2.2) ** 2)
hem = layer(lambda d: d.line(top, fill=255, width=int(3 * k)), .8)
light += .10 * hem
light += (np.asarray(Image.fromarray((rng.random((N // 4, N // 4)) * 255).astype('uint8')).resize((N, N), Image.BICUBIC), float) / 255 - .5) * .035
colour = np.stack([light * .80, light * .98, light * .97], -1)
out = np.asarray(base, dtype=float) / 255
loops = layer(lambda d: [d.line(curve(p), fill=255, width=int(2.6 * k)) for p in (
    [(304, 325), (276, 300), (252, 288)], [(352, 446), (300, 404), (268, 352), (256, 322)],
    [(536, 325), (564, 300), (588, 288)], [(484, 446), (538, 404), (570, 352), (582, 322)])], .7)
out = out * (1 - .85 * loops[..., None]) + np.array([.30, .37, .36]) * .85 * loops[..., None]
out = out * (1 - cloth[..., None]) + colour * cloth[..., None]
im = Image.fromarray((np.clip(out, 0, 1) * 255).round().astype('uint8')).resize((414, 414), Image.LANCZOS)
im.save(here / 'masked.webp', quality=88, method=6)
print('outpatient.webp', (here / 'witnesses/outpatient.webp').stat().st_size, 'masked.webp', (here / 'masked.webp').stat().st_size)
