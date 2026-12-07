# Stå på månerne (spor Måner, L2 i docs/drejebog-maaner-landing.md): Galileos billede til puslespillet i trin 2.
#
# Kilden er den samme som lagene (lav_isverden.py): USGS, Bland 2021 (doi 10.5066/P9VKKK7C), mosaikken
# E6ESBRTPLN01 (20. februar 1997, 53 m pr. punkt), NASA/JPL/USGS og Galileo SSI-holdet. Udsnittet er 640 × 420 punkter
# (ca. 33,5 × 22 km) lige nord for stedet i Conamara, i mosaikkens egne punkter (ikke skaleret), så det er Galileos
# billede, som det blev taget, kun med kontrasten strakt. Solen stod lavt i øst (lyse kanter mod øst, skygger mod vest).
#
# Brug: python3 lav_pusle.py <kilde-mappe> [ud-mappe]   (kilde-mappen får mosaikken, hvis den mangler)
# Kræver numpy, Pillow og rasterio. Skriver europa-pusle.jpg og skriver udsnittets kanter (m øst og nord for stedet,
# som lagene) ud, så de kan stå i js/data/maaner/staamaaner.js (PUSLE.øst og PUSLE.nord).

import io, math, os, shutil, sys, urllib.request, zipfile
import numpy as np
from PIL import Image

ZIP = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Europa/Europa_mosaics/Europa_Mosaics_Equirectangular.zip'
E6 = 'E6ESBRTPLN01_GalileoSSI_Equi-cog.tif'
R = 1560800.0  # m: den kugle, mosaikkerne er lavet til (USGS)
STED = (8.9157, 86.1342)  # bredde, længde (som lav_isverden.py)
UDSNIT = (1270, 320, 640, 420)  # søjle, række, bredde og højde i mosaikken

kilde = sys.argv[1]
ud = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maaner-landskab')
os.makedirs(kilde, exist_ok=True)


class Fjern(io.RawIOBase):
    # zip-filen læses over nettet med Range (centralkataloget og så kun den ene fil)
    def __init__(s, url):
        s.url, s.pos = url, 0
        s.n = int(urllib.request.urlopen(urllib.request.Request(url, method='HEAD')).headers['Content-Length'])
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.pos
    def seek(s, o, w=0):
        s.pos = o if w == 0 else s.pos + o if w == 1 else s.n + o
        return s.pos
    def readinto(s, b):
        if s.pos >= s.n:
            return 0
        slut = min(s.n, s.pos + len(b)) - 1
        d = urllib.request.urlopen(urllib.request.Request(s.url, headers={'Range': f'bytes={s.pos}-{slut}'})).read()
        b[:len(d)] = d
        s.pos += len(d)
        return len(d)


if not os.path.exists(os.path.join(kilde, E6)):
    z = zipfile.ZipFile(io.BufferedReader(Fjern(ZIP), 1 << 22))
    print('henter', E6, flush=True)
    with z.open(E6) as f, open(os.path.join(kilde, E6), 'wb') as u:
        shutil.copyfileobj(f, u, 1 << 22)

import rasterio  # noqa: E402 (først her, så hentningen virker uden)

with rasterio.open(os.path.join(kilde, E6)) as d:
    a = d.read(1).astype(np.float64)
    T = d.transform
c0, r0, B, H = UDSNIT
u = a[r0:r0 + H, c0:c0 + B]
gyldig = u > -1e30
assert gyldig.all(), 'udsnittet har huller'
lo, hi = np.percentile(u, [0.5, 99.6])
g = np.clip((u - lo) / (hi - lo), 0, 1) ** 0.9 * 255
Image.fromarray(np.round(g).astype(np.uint8), 'L').save(os.path.join(ud, 'europa-pusle.jpg'), quality=90)
print('europa-pusle.jpg', f'{os.path.getsize(os.path.join(ud, "europa-pusle.jpg")) / 1e3:.0f} kB')

# Kanterne i m øst og nord for stedet (som til_lokal i lav_isverden.py: x = R·(λ − π), y = R·φ)
φ0, λ0 = map(math.radians, STED)
øst = lambda x: (x / R + math.pi - λ0) * R * math.cos(φ0)
nord = lambda y: y - R * φ0
x0, y0 = T * (c0, r0)
x1, y1 = T * (c0 + B, r0 + H)
print(f'øst: [{øst(x0):.0f}, {øst(x1):.0f}], nord: [{nord(y1):.0f}, {nord(y0):.0f}]')
