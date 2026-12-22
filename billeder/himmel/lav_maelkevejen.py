"""Laver Mælkevejen på himlen (maelkevejen-4k.webp og -2k.webp) af NASA's stjernekort.

Original (137 MB, 8192 × 4096, lineært lys i halv præcision), "Deep Star Maps 2020", NASA SVS 4851:
https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/milkyway_2020_8k.exr

Kør: python3 -I lav_maelkevejen.py <milkyway_2020_8k.exr> <mappen til billederne>
Kræver numpy, scipy, Pillow og OpenEXR.

Kortet: rektascension 0h i midten, voksende mod VENSTRE, deklination +90° øverst (ICRF/J2000).
js/data/himmelkugle.js regner med det samme.
"""
import sys
import numpy as np
import OpenEXR
from PIL import Image
from scipy.ndimage import gaussian_filter1d

ind, ud = sys.argv[1], sys.argv[2]
with OpenEXR.File(ind) as f:
    a = f.channels()['RGB'].pixels.astype(np.float32)

# 8k → 4k (gennemsnit af lyset)
a = a.reshape(2048, 2, 4096, 2, 3).mean((1, 3))
H, W = a.shape[:2]
dec = 90 - (np.arange(H) + 0.5) * 180 / H
ra = ((0.5 - (np.arange(W) + 0.5) / W) % 1) * 360
PX = W / 360  # pixel pr. grad


def slør(b, grader):
    """Blødt slør med samme bredde på himlen overalt (bredere på tværs nær polerne, hvor kortet er strakt)."""
    b = gaussian_filter1d(b, grader * PX, axis=0, mode='nearest')
    ud = np.empty_like(b)
    for y in range(H):
        s = min(grader * PX / max(np.cos(np.radians(dec[y])), 1e-3), W / 6)
        ud[y] = gaussian_filter1d(b[y], s, axis=0, mode='wrap')
    return ud


# 1. Enkelte stjerner skæres ned til højst 2,5 gange deres omegn, så de ikke bliver til slørede pletter.
#    (De klare stjerner tegnes som punkter i programmet, ikke i billedet.)
omegn = slør(a, 0.35)
a = np.minimum(a, 2.5 * omegn)

# 2. To huller i Gaia DR2 er i NASA's kort fyldt med stjerner fra UCAC3. Dem bruger vi ikke: Hullerne fyldes i stedet med
#    lyset fra himlen lige udenom.
D, R = np.radians(dec)[:, None], np.radians(ra)[None, :]
for hr, hd, r in ((97.9, 57.5, 5.0), (34.2, 22.1, 4.0)):
    hr, hd = np.radians(hr), np.radians(hd)
    v = np.degrees(np.arccos(np.clip(np.sin(D) * np.sin(hd) + np.cos(D) * np.cos(hd) * np.cos(R - hr), -1, 1)))
    ude = (v > r).astype(np.float32)
    ys = np.where((v < r + 20).any(1))[0]
    vægt = slør(ude[..., None] * (v < r + 12)[..., None], 2.5)
    fyld = slør(a * (ude * (v < r + 12))[..., None], 2.5) / np.maximum(vægt, 1e-6)
    m = np.clip((r + 1.5 - v) / 1.5, 0, 1)[..., None]
    a = a * (1 - m) + fyld * m

# 3. Et let slør, så kornet fra millioner af enkelte stjerner bliver til et jævnt skær. Støvbåndene bliver stående.
#    Hvor himlen er svag, er der få stjerner pr. pixel, og der sløres mere, så det ikke bliver til grynet støj.
fin, grov = 0.85 * slør(a, 0.11) + 0.15 * slør(a, 0.05), slør(a, 0.6)
m = np.clip((grov.mean(-1) - 0.004) / 0.014, 0, 1)[..., None]
a = grov + (fin - grov) * m * m * (3 - 2 * m)

# 4. Himlen langt fra Mælkevejen trækkes fra, så den er sort.
lys = a.mean(-1)
bund = np.percentile(lys[::4, ::4], 30)
a = np.maximum(a - bund * a / np.maximum(lys, 1e-6)[..., None], 0)

# 5. Farverne dæmpes (45 % mod gråt). Tonekurven i programmet gør mørke farver kraftigere, så støvet ellers bliver brunt.
a = a + 0.45 * (a.mean(-1, keepdims=True) - a)

# 6. Lyset gemmes som sRGB, hvor 1 = TOP. js/stjernehimmel.js ganger med styrken.
TOP = 0.16
a = np.clip(a / TOP, 0, 1)
print('bund', bund, 'største', a.max((0, 1)), 'andel i top', (a >= 1).any(-1).mean())


def gem(b, navn, kvalitet):
    s = np.where(b <= 0.0031308, 12.92 * b, 1.055 * b ** (1 / 2.4) - 0.055)
    Image.fromarray((s * 255 + 0.5).astype('uint8')).save(f'{ud}/{navn}', quality=kvalitet, method=6)


gem(a, 'maelkevejen-4k.webp', 93)
gem(a.reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3)), 'maelkevejen-2k.webp', 93)
