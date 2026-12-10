"""Reproject two fictional ImageGen ID portraits onto the supine head UVs.

faces.webp is the 750px-wide crop of exec-0cf19aa3-f234-42c2-911b-a31db03ddd43.png.
Run with Python, Pillow and NumPy from any directory.
"""
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).resolve().parent
source = np.asarray(Image.open(here/'faces.webp').convert('RGB'), dtype=float)
out = here.parents[1]/'public/assets/characters/patients'
out.mkdir(parents=True, exist_ok=True)
profiles = {
    'bay-01': [(8,184,207),(17,139,241),(31,117,263),(53,94,281),(80,83,296),
                  (110,80,302),(140,84,300),(164,88,294),(181,86,300),(203,88,298),
                  (220,95,293),(232,110,280),(245,117,269),(269,121,264),
                  (286,138,250),(298,162,232),(304,181,212)],
    'ward-504b': [(37,552,581),(44,529,599),(57,510,622),(76,485,644),
                  (105,470,657),(136,460,669),(161,459,672),(179,463,671),
                  (192,465,671),(215,469,667),(231,478,659),(245,492,646),
                  (263,499,636),(281,509,626),(299,526,611),(310,547,592)],
}


def sample(x, y):
    x, y = np.broadcast_arrays(x, y)
    l, t = x.astype(int), y.astype(int)
    fx, fy = (x-l)[:,None], (y-t)[:,None]
    return ((1-fx)*source[t,l]+fx*source[t,l+1])*(1-fy)+((1-fx)*source[t+1,l]+fx*source[t+1,l+1])*fy


theta = (np.linspace(0, 1, 512)-.25)*np.pi*2
sine, cosine = np.sin(theta), np.cos(theta)
mix = np.clip((cosine+.58)/.70, 0, 1)
mix = (mix*mix*(3-2*mix))[:,None]
for name, profile in profiles.items():
    yl, xl, xr = np.array(profile).T
    pixels = []
    for y in np.linspace(yl[0], yl[-1], 320):
        left, right = np.interp(y, yl, xl), np.interp(y, yl, xr)
        mid = (left+right)/2
        front = sample(mid+sine*(right-left)/2, y)
        scalp_y = yl[0]+(yl[-1]-yl[0])*(.15+.08*np.cos(theta*2))
        hair = sample(mid+sine*20, scalp_y)
        nape = sample(mid+sine*9, yl[-1]-8)
        skin = np.clip((y-yl[0])/(yl[-1]-yl[0])*4.8-2.9, 0, 1)
        back = hair*(1-skin)+nape*skin*.88
        pixels.append(np.clip(front*mix+back*(1-mix),0,255).astype(np.uint8))
    dest = out/(name+'.webp')
    Image.fromarray(np.array(pixels)).save(dest,quality=85,method=6)
    print(dest.name, dest.stat().st_size)
