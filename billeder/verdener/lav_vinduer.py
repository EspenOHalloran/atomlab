# Laver de runde vinduer til forsidens verdener ud fra rå skærmbilleder af programmets egne scener:
#   python3 lav_vinduer.py <mappe med rå png> [<kontaktark.jpg>]
# Alle får det samme: motivets midte og radius (målt i det rå billede) lægges, så motivet fylder FYLD af vinduet, baggrunden trækkes
# ned til den samme mørke farve, og kanten tones ens ud. Skriver <verden>.webp (512×512) og måler, om de er ens.
import sys, os
import numpy as np
from PIL import Image
HER = os.path.dirname(os.path.abspath(__file__))
STR = 512
BUND = np.array([4, 6, 15]) / 255  # sidens egen baggrund, #04060f
# x, y, r: motivets midte og radius i det rå billede (andel af bredden). fyld: motivets andel af vinduets radius. drej: grader mod uret
# væk: små måner, der ligner snavs (x, y og radius i vinduet), males over
# sort: så lyst (0-1) er baggrunden i det rå billede, og det bliver til BUND. styrke: ganges på til sidst. mæt: farvemætning
V = {
    'kerner': dict(x=.497, y=.515, r=.365, fyld=.76, sort=.10, styrke=1.12, mæt=1.05),
    'atomer': dict(x=.5, y=.5, r=.42, fyld=.86, sort=.04, styrke=.92, mæt=.88),
    'kemi': dict(x=.5, y=.455, r=.33, fyld=.82, sort=.06, styrke=.95, mæt=1.05),
    'liv': dict(x=.5, y=.5, r=.27, fyld=1.5, drej=-32, sort=.02, styrke=1.08, mæt=1.1),
    'elektricitet': dict(x=.5, y=.455, r=.37, fyld=.80, sort=.03, styrke=1.1, mæt=1.0),
    'rummet': dict(x=.622, y=.447, r=.355, fyld=1.08, sort=.01, styrke=1.0, mæt=1.2, væk=[(.86, .1, .05)]),
    'biblioteket': dict(x=.443, y=.249, r=.145, fyld=.86, sort=.01, styrke=1.0, mæt=1.0),
}

def lav(navn, v, ind):
    b = v.get('billede') or Image.open(os.path.join(ind, f'{navn}.png')).convert('RGB')
    W = b.width
    halv = v['r'] * W / v['fyld']  # vinduets radius i det rå billede
    cx, cy = v['x'] * W, v['y'] * W
    if v.get('drej'):
        b = b.rotate(v['drej'], Image.BICUBIC, center=(cx, cy), fillcolor=(0, 0, 0))
    k = b.transform((STR * 2, STR * 2), Image.EXTENT, (cx - halv, cy - halv, cx + halv, cy + halv), Image.BICUBIC).resize((STR, STR), Image.LANCZOS)
    a = np.asarray(k).astype(float) / 255
    s = v['sort']
    a = np.clip((a - s) / (1 - s), 0, 1)
    lys = (a @ [.2126, .7152, .0722])[..., None]
    a = np.clip((lys + (a - lys) * v['mæt']) * v['styrke'], 0, 1)
    yy, xx = np.mgrid[0:STR, 0:STR]
    for px, py, pr in v.get('væk', []):
        a[np.hypot(xx - px * STR, yy - py * STR) < pr * STR] = 0
    rr = np.hypot(xx - STR / 2 + .5, yy - STR / 2 + .5) / (STR / 2)
    t = np.clip((rr - .70) / .30, 0, 1)
    a *= (1 - .85 * (t * t * (3 - 2 * t)))[..., None]  # samme mørke kant på alle
    a = 1 - (1 - a) * (1 - BUND)  # lagt oven på sidens baggrund
    return np.clip(a, 0, 1), rr

def mål(a, rr):
    l = a @ [.2126, .7152, .0722]
    inde = rr < 1
    motiv = l > .12
    return dict(kant=l[(rr > .88) & inde].mean(), midt=l[rr < .7].mean(), top=np.quantile(l[inde], .97), fylder=(motiv & inde).sum() / inde.sum())

if __name__ == '__main__':
    ind = sys.argv[1]
    ark = Image.new('RGB', (4 * 300, 2 * 300), (4, 6, 15))
    for i, (navn, v) in enumerate(V.items()):
        a, rr = lav(navn, v, ind)
        im = Image.fromarray((a * 255).round().astype(np.uint8))
        ud = os.path.join(HER, f'{navn}.webp')
        im.save(ud, quality=82, method=6)
        m = mål(a, rr)
        print(f"{navn:13} {os.path.getsize(ud) / 1024:5.0f} KB  kant {m['kant']:.3f}  midt {m['midt']:.2f}  top {m['top']:.2f}  fylder {m['fylder']:.2f}")
        maske = Image.fromarray(((rr < 1) * 255).astype(np.uint8)).resize((280, 280), Image.LANCZOS)
        ark.paste(im.resize((280, 280), Image.LANCZOS), ((i % 4) * 300 + 10, (i // 4) * 300 + 10), maske)
    if len(sys.argv) > 2:
        ark.save(sys.argv[2], quality=88)
