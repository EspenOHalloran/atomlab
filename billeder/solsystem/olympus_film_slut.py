# Slutningen til filmen over Olympus Mons (session 6, docs/plan-olympus-film.md): op af calderaen og højt op over toppen.
#   python olympus_film_slut.py <mappe> <navn,navn> [bredde] [samples]     billeder i <mappe>/slut (kræver lav_olympus_film.py bjerg og calderaen fra data)
#   python olympus_film_slut.py <mappe> klip [bredde] [samples] [hver n'te]     klippet på 13 s i <mappe>/slut_klip (fortsætter, hvor den slap)
# Bygger på olympus_film_aabning.py (kloden krummer, og kameraet kan være uden for luften) med calderaen i 20 m lagt ind i midten.
import math, os, sys, time
import numpy as np
from olympus_film_scene import K, Kort, Ramme, færdig
from olympus_film_aabning import MIDT, Aabning, se_mod
from scipy import ndimage as nd

SOL = (73, 13)  # som i klippet før (olympus_film_kant.py)
# kameraets bredde, længde og højde over nulpunktet (km. Toppen er ca. 21), stedet midt i billedet (bredde, længde, højde) og synsfeltet
UDSIGTER = {}
for h, syd, mål in ((32, .75, 1.0), (55, 1.1, 1.3), (100, 1.9, 1.3), (180, 3.3, 1.0), (320, 5.2, .6)):  # set mod nord, mod nordvest og mod vest
    for navn, kompas in (('n', 0), ('nv', 315), ('s', 180)):
        k = math.radians(kompas); c = math.cos(math.radians(18.25)); UDSIGTER[f'{navn}{h}'] = ((18.25 - syd * math.cos(k), -133.25 - syd * math.sin(k) / c, h), (18.25 + mål * math.cos(k), -133.25 + mål * math.sin(k) / c, 15), 66)


def caldera(D, hele):
    """Calderaen i 20 m (CTX, lag 'fint' i lav_olympus_film.py). De yderste 6 km glider over i kortet over hele bjerget, så der ingen trin er."""
    import lav_olympus_film as lf
    f = lf.fint(D, 'caldera', *lf.SCENER['caldera']['midt']); n = f.h.shape[0]; i = np.arange(n); k = np.minimum(i, n - 1 - i) * f.px; k = np.minimum(k[:, None], k[None]).astype(np.float32); w = np.clip(k / 6, 0, 1); w = (w * w * (3 - 2 * w)).astype(np.float32); b, l = f.grader(i, i)
    return Kort(f.h * w + np.concatenate([hele.slå(q[:, None], l[None]) for q in np.array_split(b, 16)]).astype(np.float32) * 1000 * (1 - w), f.x0, f.y0, f.px)


def uden_søm(ko, bredde=16.0, n=11, ud=60):
    """Ved 16 grader nord har MOLA-kortet nogle steder et trin på langs af breddegraden (målt: 1,2 km bredt, midt 200 m syd for linjen), der giver
    mørke streger i lav sol. Trinnet måles i hver kolonne mod skråningen lige uden for og fordeles blødt over 6 km til hver side. I de 2,2 km i
    midten tages det væk, der er ens over flere kolonner (trinnet), og de små former bliver stående."""
    r = round((ko.y0 - bredde * K) / ko.px - .5) + 2; f = ko.h; snit = lambda q: f[q - 4:q + 5].mean(0); a, b = r - n - 4, r + n + 4
    J = nd.gaussian_filter1d(snit(b) - snit(a) - (b - a) * (snit(b + 30) - snit(b) + snit(a) - snit(a - 30)) / 60, 3); k = np.linspace(0, 1, 2 * n + 1)[:, None]; lige = lambda: f[r - n] * (1 - k) + f[r + n] * k
    dev = f[r - n:r + n + 1] - lige(); dev = dev - nd.gaussian_filter1d(dev, 5, axis=1); t = np.linspace(0, 1, ud)[:, None]; w = (1 - t * t * (3 - 2 * t)) * J[None] / 2
    f[r + n:r + n + ud] -= w; f[r - n - ud + 1:r - n + 1] += w[::-1]; f[r - n:r + n + 1] = lige() + dev; return ko


def kamera(u):
    (b, l, h), mål, fov = u; ra = Ramme(*MIDT); p = np.array(ra.p(b, l, h)); return p, se_mod(p, np.array(ra.p(*mål))), fov


# Klippet: 13 sekunder, hvor det første er overgangen fra klippevæggen. Fra 55 til 320 km mod nordvest gennem de fire udsigter, hurtigst i den første
# halvdel og næsten stille til sidst.
FPS, N_KLIP = 24, 312


def bane():
    from scipy.interpolate import PchipInterpolator
    k, c = math.radians(315), math.cos(math.radians(18.25)); x = np.log([55, 100, 180, 320]); syd, mål = (PchipInterpolator(x, q) for q in ((1.1, 1.9, 3.3, 5.2), (1.3, 1.3, 1.0, .6)))
    t = np.linspace(0, 1, 2001); v = (.35 + 2.2 * t) * (1 - t) ** 1.5 + .015; s = np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2)]); s /= s[-1]; ud = []
    for u in np.interp(np.arange(N_KLIP) / (N_KLIP - 1), t, s):
        q = x[0] + (x[-1] - x[0]) * u; a, b = float(syd(q)), float(mål(q)); ud.append(((18.25 - a * math.cos(k), -133.25 - a * math.sin(k) / c, math.exp(q)), (18.25 + b * math.cos(k), -133.25 + b * math.sin(k) / c, 15), 66))
    return ud


def klip(D, B, spp, hver=1):
    import json
    import olympus_film_bjerg as bj
    from olympus_film_aabning import gem
    from olympus_film_scene import bevægelse
    ud = f'{D}/slut_klip' + ('' if hver == 1 else '_lille'); os.makedirs(ud, exist_ok=True); kam = [kamera(u) for u in bane()]; fart = np.linalg.norm(np.diff([k[0] for k in kam], axis=0), axis=1) * FPS * 3600; print(f'farten: højst {fart.max():.0f} km/t, i snit {fart.mean():.0f}', flush=True)
    hele = uden_søm(bj.kort(D)); s = Aabning(D, hele, kam[::12] + kam[-1:], B, B * 9 // 16, spp, .4, tau=.12, isdis=.004, fin=caldera(D, hele)); k, v = map(math.radians, SOL); s.sæt_sol(np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]))
    først = [0, 78, 156, 234, N_KLIP - 1]; ef = f'{ud}/e.json'; antal = 0
    for i in sorted(range(0, N_KLIP, hver), key=lambda i: (i not in først, i)):
        f = f'{ud}/{i:04d}.png'
        if os.path.exists(f): continue
        t = time.time(); c, land, a, b = s.tegn(kam[i]); n = i + 1 if i + 1 < N_KLIP else i - 1; c = bevægelse(c, s.d, s.dist, kam[i], kam[n], .5 if n > i else -.5)
        if not os.path.exists(ef): json.dump(.29 / float(np.percentile((c @ np.array([.2126, .7152, .0722], np.float32))[land], 75)), open(ef, 'w'))  # én eksponering i hele klippet
        gem(c, land, f, e=json.load(open(ef)), kontrast=1.7); antal += 1
        if antal % 10 == 1: s.ur(f'billede {i}: {time.time() - t:.1f} s (Cycles {a:.1f}, luften {b:.1f})')
    s.ur(f'færdig: {antal} billeder')


if __name__ == '__main__':
    import olympus_film_bjerg as bj
    from PIL import Image
    if sys.argv[2] == 'klip': klip(os.path.abspath(sys.argv[1]), *[int(x) for x in sys.argv[3:]] or [1920, 16]); sys.exit()
    D = os.path.abspath(sys.argv[1]); navne = list(UDSIGTER) if sys.argv[2] == 'alle' else sys.argv[2].split(','); B = int(sys.argv[3]) if len(sys.argv) > 3 else 1920; ud = f'{D}/slut'; os.makedirs(ud, exist_ok=True)
    hele = uden_søm(bj.kort(D)); kam = {n: kamera(UDSIGTER[n]) for n in navne}; s = Aabning(D, hele, list(kam.values()), B, B * 9 // 16, int(sys.argv[4]) if len(sys.argv) > 4 else 48, .25, tau=.12, isdis=.004, fin=caldera(D, hele))
    k, v = map(math.radians, SOL); s.sæt_sol(np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]))
    for n in navne:
        c, land, a, b = s.tegn(kam[n]); np.savez(f'{ud}/{n}_{B}.npz', c=c.astype(np.float16), land=land); Image.fromarray(færdig(c, land, kontrast=1.7)).save(f'{ud}/{n}_{B}.png'); s.ur(f'{n}: Cycles {a:.1f} s, luften {b:.1f} s')
