# Laver "Stå i Danmark" til Årstiderne: et rødstenshus med have, et æbletræ og et barn på 1,6 m (B1, docs/drejebog-staa-i-danmark.md).
# Kun formerne, farven og udsynet (hvor meget himmel hvert punkt kan se) kommer herfra. Solens lys og skyggerne laves i browseren,
# fordi Solen flytter sig med datoen. Kør:  python3 lav_have.py alt   (ca. 1 minut, kræver bpy, se docs/erfaringer/blender.md)
# Rummet: x er øst, y er op, z er syd (så nord er -z). 1 enhed = 1 meter. Barnet står i (0, 0, 0) og ser mod nord, på sin skygge.
import os
import random
import sys

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *
from mathutils.bvhtree import BVHTree

TAU = 2 * math.pi
RADIUS = 14.0  # havens radius
# Huset (de samme tal står i js/kosmos/staa-i-danmark.js, hvor tagstenene lægges)
HUS = dict(x=7.9, z=0.6, retning=232, L=8.4, W=6.4, sokkel=0.42, rem=3.0, vinkel=48, udhæng=0.34, gavl=0.13)
RØD, HVID = (0.36, 0.115, 0.07), (0.80, 0.79, 0.75)
ZINK, GRANIT, PUDS = (0.33, 0.35, 0.37), (0.32, 0.32, 0.33), (0.42, 0.41, 0.39)
TRÆ, TRÆ2 = (0.33, 0.21, 0.12), (0.26, 0.165, 0.095)
UV = 16  # meter: murstenenes billede gentages i browseren (tallene i filen går fra 0 til 1)


def husrum():
    r = math.radians(HUS['retning'])
    n = (math.sin(r), -math.cos(r))
    u = (n[1], -n[0])
    return lambda x, y, z: (HUS['x'] + u[0] * x + n[0] * z, y, HUS['z'] + u[1] * x + n[1] * z)


H = husrum()


def rør(f, punkter, radier, n=8, tone=(1, 1, 1), lav=None, flad=1.0, bund=True, top=True):
    """Et rør langs en streg. flad gør det smallere på den ene led."""
    p = [np.array(q, float) for q in punkter]
    v, g = [], []
    side = None
    for i, q in enumerate(p):
        d = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]
        d /= np.linalg.norm(d) + 1e-9
        if side is None:
            side = np.cross(d, (0, 0, 1) if abs(d[2]) < 0.8 else (1, 0, 0))
        side = side - d * np.dot(side, d)
        side /= np.linalg.norm(side) + 1e-9
        b = np.cross(d, side)
        for k in range(n):
            a = TAU * k / n
            v.append(tuple(q + radier[i] * (side * math.cos(a) + b * math.sin(a) * flad)))
        if i:
            for k in range(n):
                a, c = (i - 1) * n + k, (i - 1) * n + (k + 1) % n
                g.append((a, c, c + n, a + n))
    if bund:
        g.append(tuple(range(n))[::-1])
    if top:
        g.append(tuple((len(p) - 1) * n + k for k in range(n)))
    return f.til(v, g, tone, None, lav)


def boks(f, a, b, tone, lav=None, fas=0.0):
    """En kasse fra hjørnet a til hjørnet b."""
    m = [abs(b[i] - a[i]) for i in range(3)]
    return f.kasse(m, [(a[i] + b[i]) / 2 for i in range(3)], fas, 1, tone=tone, lav=lav)


# ---- Huset -------------------------------------------------------------------------------------------------------------
def væg(f, xs, y0, top, huller, z, lav, vend=False, trin=1.4):
    """En væg i planet z med huller [(x0, x1, y0, y1)] og lysninger. top(x) er vægens overkant (gavlens skrå kanter)."""
    X = sorted(set([*xs] + [h[i] for h in huller for i in (0, 1)]))
    X = [a for i, a in enumerate(X) if i == 0 or a - X[i - 1] > 1e-4]
    fyld = []
    for a, b in zip(X, X[1:]):
        n = max(1, round((b - a) / trin))
        fyld += [(a + (b - a) * k / n, a + (b - a) * (k + 1) / n) for k in range(n)]
    s = 1 if not vend else -1

    def flade(p, uv):
        f.til(p, [(0, 1, 2, 3)], RØD, uv, lav)
    for a, b in fyld:
        Y = [y0]
        for h in huller:
            if h[0] - 1e-4 <= a and b <= h[1] + 1e-4:
                Y += [h[2], h[3]]
        Y.sort()
        Y.append(None)
        for i in range(0, len(Y) - 1, 2):
            ta, tb = (top(a), top(b)) if Y[i + 1] is None else (Y[i + 1], Y[i + 1])
            m = max(1, round((max(ta, tb) - Y[i]) / trin))
            for k in range(m):
                q = [Y[i] + (t - Y[i]) * j / m for t in (ta, tb) for j in (k, k + 1)]
                p = [(a, q[0], z), (b, q[2], z), (b, q[3], z), (a, q[1], z)]
                flade(p, [((w[0] + 8) / UV, w[1] / UV) for w in p])
    d = z - s * 0.11
    for x0, x1, h0, h1 in huller:
        for p in ([(x0, h0, z), (x0, h1, z), (x0, h1, d), (x0, h0, d)], [(x1, h0, z), (x1, h0, d), (x1, h1, d), (x1, h1, z)], [(x0, h1, z), (x1, h1, z), (x1, h1, d), (x0, h1, d)]):
            flade(p, [((w[0] + w[2] + 8) / UV, w[1] / UV) for w in p])
        # stikket: en række sten på højkant over vinduet
        e = z + s * 0.014
        p = [(x0 - 0.1, h1, e), (x1 + 0.1, h1, e), (x1 + 0.1, h1 + 0.24, e), (x0 - 0.1, h1 + 0.24, e)]
        flade(p, [((w[1] - h1 + 0.02) / UV, (w[0] + 8) / UV) for w in p])


def vindue(f, ruder, x0, x1, y0, y1, z, lav, s=1, sprosser=True):
    """Et dannebrogsvindue: en karm, et kors og tynde sprosser. Ruden er sin egen form med et billede af stuen bag."""
    k, d = 0.07, z - s * 0.10
    a, b = d - s * 0.03, d + s * 0.035
    for p, q in (((x0, y0), (x0 + k, y1)), ((x1 - k, y0), (x1, y1)), ((x0 + k, y0), (x1 - k, y0 + k)), ((x0 + k, y1 - k), (x1 - k, y1))):
        boks(f, (*p, a), (*q, b), HVID, lav)
    mx, my = (x0 + x1) / 2, y0 + (y1 - y0) * 0.66
    boks(f, (mx - 0.045, y0 + k, a), (mx + 0.045, y1 - k, b), HVID, lav)
    boks(f, (x0 + k, my - 0.04, a), (x1 - k, my + 0.04, b), HVID, lav)
    if sprosser:
        yy = (y0 + k + my) / 2
        for p, q in ((x0 + k, mx - 0.045), (mx + 0.045, x1 - k)):
            boks(f, (p, yy - 0.014, d), (q, yy + 0.014, b - s * 0.012), HVID, lav)
    boks(f, (x0 - 0.05, y0 - 0.06, d), (x1 + 0.05, y0 - 0.005, z + s * 0.06), PUDS, lav)


def rude(ruder, x0, x1, y0, y1, z, lav, s=1):
    """Glasset i et vindue. Browseren finder vinduets plads ud fra rudens fire hjørner."""
    d = z - s * 0.10
    p = [(x0, y0, d), (x1, y0, d), (x1, y1, d), (x0, y1, d)]
    if s < 0:
        p = [p[1], p[0], p[3], p[2]]
    ruder.til(p, [(0, 1, 2, 3)], (1, 1, 1), [(0, 0), (1, 0), (1, 1), (0, 1)], lav)


def vinduet():
    """Ét vindue på 1,3 × 1,4 m med nederste venstre hjørne i (0, 0, 0). Browseren sætter det ind i hvert hul."""
    f = Form()
    vindue(f, Form(), 0, 1.3, 0, 1.4, 0, None)
    return f


def hus():
    L, W, rem = HUS['L'] / 2, HUS['W'] / 2, HUS['rem']
    t = math.tan(math.radians(HUS['vinkel']))
    mur, fast, ruder = Form(), Form(), Form()
    s = HUS['sokkel']
    boks(fast, (-L - 0.04, -0.3, -W - 0.04), (L + 0.04, s, W + 0.04), PUDS, H, 0.02)
    facade = [(-3.45, -2.15, 1.05, 2.45), (-1.35, -0.05, 1.05, 2.45), (2.25, 3.55, 1.05, 2.45)]
    dør = (0.70, 1.62, s, 2.52)
    væg(mur, [-L, L], s, lambda x: rem, facade + [dør], W, H)
    bag = [(-3.3, -2.0, 1.05, 2.45), (-0.65, 0.65, 1.05, 2.45), (1.9, 3.2, 1.05, 2.45)]
    væg(mur, [-L, L], s, lambda x: rem, bag, -W, H, True)
    gavl = lambda x: rem + (W - abs(x)) * t
    # Gavlene: x og z byttes om. Set fra kameraet er det den nordvestlige gavl (-L), man ser.
    G1 = lambda x, y, z: H(-z, y, x)  # (z = L er ydersiden af gavlen i -x)
    G2 = lambda x, y, z: H(z, y, -x)
    gv = [(-2.05, -0.75, 1.05, 2.45), (0.85, 2.15, 1.05, 2.45), (-0.65, 0.65, 3.7, 5.1)]
    for G in (G1, G2):
        væg(mur, [-W, 0, W], s, gavl, gv, L, G)
        for v in gv:
            rude(ruder, *v, L, G)
    for v in facade:
        rude(ruder, *v, W, H)
    for v in bag:
        rude(ruder, *v, -W, H, -1)
    # Gesimsen: to rækker sten, der springer frem under tagrenden
    for z in (1, -1):
        for y, u in ((rem - 0.22, 0.03), (rem - 0.13, 0.06)):
            a = (-L, y, z * W - (0.01 if z > 0 else u))
            mur.kasse((2 * L, 0.09, u + 0.01), (0, y + 0.045, z * (W + u / 2)), 0, 1, delt=(4, 1, 1), tone=RØD, lav=H, uv=lambda x, yy, zz: ((x + 8) / UV, yy / UV))
    # Døren: karm, fyldninger, ruder og et greb. Trappen er af granit.
    x0, x1, y0, y1 = dør
    d = W - 0.09
    GRØN = (0.028, 0.115, 0.105)
    boks(fast, (x0, y0, d - 0.03), (x0 + 0.07, y1, d + 0.05), HVID, H)
    boks(fast, (x1 - 0.07, y0, d - 0.03), (x1, y1, d + 0.05), HVID, H)
    boks(fast, (x0 + 0.07, y1 - 0.07, d - 0.03), (x1 - 0.07, y1, d + 0.05), HVID, H)
    boks(fast, (x0 + 0.07, y0, d - 0.03), (x1 - 0.07, y1 - 0.07, d), GRØN, H)
    for a, b in ((0.62, 1.12), (1.18, 1.36)):
        boks(fast, (x0 + 0.17, a, d), (x1 - 0.17, b, d + 0.022), tuple(c * 1.25 for c in GRØN), H, 0.012)
    ruder.til([(x0 + 0.2, 1.46, d + 0.012), (x1 - 0.2, 1.46, d + 0.012), (x1 - 0.2, 2.3, d + 0.012), (x0 + 0.2, 2.3, d + 0.012)], [(0, 1, 2, 3)], (1, 1, 1), [(0.52, 0.5), (0.6, 0.5), (0.6, 0.62), (0.52, 0.62)], H)
    mx = (x0 + x1) / 2
    boks(fast, (mx - 0.012, 1.46, d), (mx + 0.012, 2.3, d + 0.03), GRØN, H)
    for y in (1.74, 2.02):
        boks(fast, (x0 + 0.2, y - 0.012, d), (x1 - 0.2, y + 0.012, d + 0.03), GRØN, H)
    rør(fast, [(x0 + 0.13, 1.36, d + 0.01), (x0 + 0.13, 1.36, d + 0.06), (x0 + 0.24, 1.36, d + 0.06)], [0.012] * 3, 6, MESSING, H)
    for i, (b, h) in enumerate(((1.0, 0.40), (1.35, 0.27), (1.70, 0.13))):
        boks(fast, (x0 - 0.22 - i * 0.05, -0.1, W), (x1 + 0.22 + i * 0.05, h, W + b - 0.35), GRANIT, H, 0.015)
    # Tagets plader ligger under tagstenene (som lægges i browseren), med hvide vindskeder, rygning, tagrender og nedløb
    u, g = HUS['udhæng'], HUS['gavl']
    yy = lambda z: rem + 0.03 + (W - abs(z)) * t
    zb = W + u
    for z in (1, -1):
        p = [(-L - g, yy(zb), z * zb), (L + g, yy(zb), z * zb), (L + g, yy(0), 0), (-L - g, yy(0), 0)]
        q = [(a, b - 0.09, c) for a, b, c in p]
        fast.til(p + q, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1)], (0.13, 0.05, 0.035), None, H)
        for x in (-L - g, L + g):
            e = 0.028 if x > 0 else -0.028
            w = [(x, yy(zb) - 0.13, z * zb), (x, yy(zb) + 0.055, z * zb), (x, yy(0) + 0.055, 0), (x, yy(0) - 0.16, 0)]
            w += [(a + e, b, c) for a, b, c in w]
            fast.til(w, [(4, 5, 6, 7), (0, 1, 2, 3), (1, 5, 6, 2), (0, 4, 7, 3), (0, 1, 5, 4)], HVID, None, H)
        rende = [(math.cos(a) * 0.075, math.sin(a) * 0.075) for a in np.linspace(math.pi, TAU, 6)]
        v = [(x, yy(zb) - 0.045 + b, z * (zb + 0.05 + c)) for x in (-L - g, L + g) for c, b in rende]
        v += [(x, yy(zb) - 0.045 + b * 0.8, z * (zb + 0.05 + c * 0.8)) for x in (-L - g, L + g) for c, b in rende]
        fast.til(v, [(i, i + 1, i + 7, i + 6) for i in range(5)] + [(i + 13, i + 12, i + 18, i + 19) for i in range(5)] + [(5, 17, 23, 11), (0, 6, 18, 12)], ZINK, None, H)
        xr = -L + 0.12
        rør(fast, [(xr, yy(zb) - 0.1, z * (zb + 0.05)), (xr, yy(zb) - 0.24, z * (zb + 0.03)), (xr, yy(zb) - 0.42, z * (W + 0.07)), (xr, 0.1, z * (W + 0.07))], [0.038] * 4, 7, ZINK, H)
    n = 22
    for i in range(n):  # rygningen: runde sten, der går ind over hinanden
        a = -L - g + (2 * L + 2 * g) * i / n
        b = a + (2 * L + 2 * g) / n + 0.03
        v = [(x, yy(0) + 0.0 + r * math.sin(w), r * 1.15 * math.cos(w)) for x, r in ((a, 0.115), (b, 0.135)) for w in np.linspace(-0.2, math.pi + 0.2, 6)]
        c = random.uniform(0.85, 1.1)
        fast.til(v, [(k, k + 1, k + 7, k + 6) for k in range(5)] + [(6, 7, 8, 9, 10, 11)], (0.36 * c, 0.115 * c, 0.06 * c), None, H)
    # Skorstenen
    kx = 1.3
    top = yy(0) + 1.05
    uvs = lambda x, y, z: ((x + z + 8) / UV, y / UV)
    mur.kasse((0.62, top - yy(0) + 1.0, 0.62), (kx, (top + yy(0) - 1.0) / 2, 0), 0, 1, tone=RØD, lav=H, uv=uvs)
    mur.kasse((0.72, 0.17, 0.72), (kx, top + 0.02, 0), 0, 1, tone=RØD, lav=H, uv=uvs)
    boks(fast, (kx - 0.37, top + 0.1, -0.37), (kx + 0.37, top + 0.15, 0.37), PUDS, H)
    fast.drejet([(0.12, 0), (0.1, 0.3), (0.085, 0.3), (0.085, 0.1), (0, 0.1)], 10, (0, 0, 0), 'y', (0.33, 0.13, 0.08), tag=lambda *p: p) if False else None
    rør(fast, [H(kx, top + 0.14, 0), H(kx, top + 0.45, 0)], [0.13, 0.105], 10, (0.33, 0.13, 0.08))
    boks(fast, (kx - 0.36, yy(0) - 0.42, -0.36), (kx + 0.36, yy(0) - 0.06, 0.36), ZINK, H)
    return mur, fast, ruder


def tegl():
    """Én vingetegl (0,2 × 0,38 m). Browseren lægger den ca. 1.400 gange."""
    f = Form()
    X = [-0.105, -0.07, -0.035, 0, 0.035, 0.07, 0.105]
    bølge = lambda x: 0.030 * math.cos(TAU * (x + 0.03) / 0.21) + 0.008 * math.cos(2 * TAU * x / 0.21)
    v = [(x, bølge(x) + 0.012, 0.0) for x in X] + [(x, bølge(x) + 0.050, 0.38) for x in X] + [(x, bølge(x) + 0.026, 0.383) for x in X]
    f.til(v, [(i, i + 7, i + 8, i + 1) for i in range(6)] + [(i + 7, i + 14, i + 15, i + 8) for i in range(6)], (1, 1, 1))
    return f


# ---- Æbletræet ---------------------------------------------------------------------------------------------------------
TRÆET = (3.4, 0, 8.6)


def trae():
    """Træets skelet: stregerne midt i grenene og hvor tykke de er. Browseren lægger barken om dem og bladene på (31 KB i stedet for 400)."""
    rng = random.Random(11)
    tal = []
    led = [6, 6, 5, 3, 2]

    def gren(p, d, længde, r, niveau):
        p, d = np.array(p, float), np.array(d, float)
        d /= np.linalg.norm(d)
        n = led[niveau]
        pk, rk = [p.copy()], [r]
        r1 = r * (0.62 if niveau < 3 else 0.55)
        retn = [d.copy()]
        for i in range(n):
            krog = np.array([rng.gauss(0, 1), rng.gauss(0, 0.6), rng.gauss(0, 1)]) * (0.05 if niveau == 0 else 0.17)
            op = np.array([0, (0.0, 0.10, 0.07, 0.10, 0.12)[niveau], 0])
            d = d + krog + op
            d /= np.linalg.norm(d)
            p = p + d * længde / n
            pk.append(p.copy())
            retn.append(d.copy())
            rk.append(r + (r1 - r) * (i + 1) / n)
        if niveau == 0:
            rk[0] *= 1.45
            rk[1] *= 1.08
        for i, (q, tyk) in enumerate(zip(pk, rk)):
            tal.append([*np.round((q - TRÆET) * 1000), round(tyk * 10000), niveau if i else -1 - niveau])  # (mm, 0,1 mm og grenens nummer, negativt ved en ny gren)
        if niveau == 4:
            return
        børn = [6, 6, 5, 4][niveau]
        fase = rng.uniform(0, TAU)
        for k in range(børn):
            t = 1.0 if k == 0 and niveau else (0.80 + 0.2 * k / børn if niveau == 0 else rng.uniform(0.28, 0.97))
            i = min(n - 1, int(t * n))
            q = pk[i] + (pk[i + 1] - pk[i]) * (t * n - i)
            a = retn[i + 1]
            ud = np.cross(a, (0.3, 1, 0.2) if abs(a[1]) < 0.9 else (1, 0, 0))
            ud /= np.linalg.norm(ud)
            v = fase + k * 2.4 + rng.uniform(-0.35, 0.35)
            ud = ud * math.cos(v) + np.cross(a, ud) * math.sin(v)
            sp = rng.uniform(0.75, 1.0) if niveau == 0 else (0.25 if k == 0 else rng.uniform(0.55, 1.0))
            dd = a * math.cos(sp) + ud * math.sin(sp)
            if niveau and dd[1] < -0.15:
                dd[1] *= 0.3
            gren(q, dd, (0, 1.75, 1.15, 0.72, 0.42)[niveau + 1] * rng.uniform(0.8, 1.15), max(0.009, rk[i] * (0.62 if niveau == 0 else 0.58)), niveau + 1)
    gren(np.array(TRÆET) - (0, 0.1, 0), (0.06, 1, -0.05), 1.55, 0.17, 0)
    fil = os.path.join(HER, 'trae.bin')
    np.array(tal, np.int16).tofile(fil)
    print(f'  trae.bin: {len(tal)} punkter, {os.path.getsize(fil) / 1024:.1f} KB')


# ---- Haven -------------------------------------------------------------------------------------------------------------
def have():
    """Gynger, bord og bænke, flagstang, cykel, trædesten og jordkanten."""
    f = Form()
    rng = random.Random(4)
    # Gyngestativet i nordøst
    gx, gz = 6.6, -8.6
    v = math.radians(-28)
    G = lambda x, y, z: (gx + x * math.cos(v) - z * math.sin(v), y, gz + x * math.sin(v) + z * math.cos(v))
    rør(f, [(-1.75, 2.2, 0), (1.75, 2.2, 0)], [0.055] * 2, 8, TRÆ, G)
    for x in (-1.6, 1.6):
        for z in (-0.75, 0.75):
            rør(f, [(x * 1.06, 0, z), (x, 2.24, 0)], [0.05] * 2, 7, TRÆ, G)
        rør(f, [(x * 1.03, 0.95, -0.44), (x * 1.03, 0.95, 0.44)], [0.03] * 2, 6, TRÆ, G)
    for x, sving in ((-0.72, 0.0), (0.72, 0.22)):
        for q in (-0.21, 0.21):
            rør(f, [(x + q, 2.17, 0), (x + q, 0.47 + sving * 0.12, sving * 1.7)], [0.011] * 2, 4, (0.45, 0.42, 0.36), G)
        f.kasse((0.5, 0.035, 0.2), (x, 0.46 + sving * 0.12, sving * 1.7), 0.0, 1, tone=((0.62, 0.10, 0.06), (0.05, 0.19, 0.42))[x > 0], lav=G)
    # Flagstangen med knop
    rør(f, [(9.6, 0, -6.6), (9.6, 3.5, -6.6), (9.6, 7.4, -6.6)], [0.062, 0.052, 0.034], 8, HVID)
    f.drejet([(0, 7.36), (0.07, 7.42), (0.07, 7.5), (0, 7.55)], 10, (9.6, 0, -6.6), 'y', (0.72, 0.5, 0.18))
    f.drejet([(0.17, 0), (0.17, 0.35), (0.07, 0.4)], 10, (9.6, 0, -6.6), 'y', HVID)
    # Bordet med de to bænke på terrassen foran huset
    bv = math.radians(HUS['retning'] - 90)
    bx, bz = -1.2, HUS['W'] / 2 + 1.75
    B = lambda x, y, z: H(bx + x, y, bz + z)
    for i in range(5):
        boks(f, (-0.9, 0.72, -0.38 + i * 0.155), (0.9, 0.755, -0.24 + i * 0.155), TRÆ if i % 2 else TRÆ2, B)
    for z in (-0.72, 0.72):
        for i in range(2):
            boks(f, (-0.9, 0.42, z - 0.14 + i * 0.145), (0.9, 0.455, z - 0.01 + i * 0.145), TRÆ2 if i else TRÆ, B)
    for x in (-0.62, 0.62):
        boks(f, (x - 0.03, 0.36, -0.86), (x + 0.03, 0.42, 0.86), TRÆ2, B)
        boks(f, (x - 0.03, 0.66, -0.36), (x + 0.03, 0.72, 0.36), TRÆ2, B)
        for z in (-1, 1):
            rør(f, [(x, 0.0, z * 0.62), (x, 0.7, z * 0.26)], [0.042] * 2, 4, TRÆ2, B)
    # Trædestenene (terrassens fliser lægges i browseren) ned til kanten
    p0, p1, p2 = np.array(H(1.16, 0, HUS['W'] / 2 + 1.7)), np.array([-1.2, 0, 6.6]), np.array([-7.2, 0, 11.2])
    for i in range(15):
        t = i / 14
        q = (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2
        r, w, m = rng.uniform(0.27, 0.34), rng.uniform(0, 6), 7
        ring = [(r * rng.uniform(0.88, 1.1) * math.cos(w + TAU * k / m), r * 0.82 * rng.uniform(0.9, 1.1) * math.sin(w + TAU * k / m)) for k in range(m)]
        c = rng.uniform(0.85, 1.12)
        v = [(q[0] + a, -0.03, q[2] + b) for a, b in ring] + [(q[0] + a, 0.03, q[2] + b) for a, b in ring] + [(q[0] + a * 0.9, 0.045, q[2] + b * 0.9) for a, b in ring]
        g = [(k + l * m, (k + 1) % m + l * m, (k + 1) % m + (l + 1) * m, k + (l + 1) * m) for k in range(m) for l in range(2)]
        f.til(v, g + [tuple(2 * m + k for k in range(m))], (0.30 * c, 0.295 * c, 0.29 * c))
    # Cyklen, lænet op ad gavlen
    C0 = lambda x, y, z: H(-HUS['L'] / 2 - 0.34 + y * 0.17, y, x + 0.2)
    for x in (-0.53, 0.53):
        for r, d, tone in ((0.335, 0.021, (0.02, 0.02, 0.022)), (0.305, 0.011, ZINK)):
            ring = [(x + r * math.cos(a), 0.355 + r * math.sin(a), 0) for a in np.linspace(0, TAU, 21)]
            rør(f, [C0(*q) for q in ring], [d] * 21, 5 if d > 0.02 else 4, tone, bund=False, top=False)
        for k in range(4):
            a = k * math.pi / 4 + 0.2
            rør(f, [C0(x + 0.3 * math.cos(a), 0.355 + 0.3 * math.sin(a), 0), C0(x - 0.3 * math.cos(a), 0.355 - 0.3 * math.sin(a), 0)], [0.005] * 2, 3, ZINK, bund=False, top=False)
    BLÅ = (0.03, 0.12, 0.26)
    krank, sad, styr, bag, front = (-0.09, 0.30), (-0.22, 0.80), (0.36, 0.86), (-0.53, 0.355), (0.53, 0.355)
    for a, b, r in ((krank, sad, 0.018), (krank, (0.38, 0.72), 0.021), (sad, (0.36, 0.80), 0.018), (bag, krank, 0.013), (bag, (-0.2, 0.74), 0.012), (front, styr, 0.016), (styr, (0.32, 1.02), 0.013)):
        rør(f, [C0(*a, 0), C0(*b, 0)], [r] * 2, 6, BLÅ, bund=False)
    rør(f, [C0(0.20, 1.03, -0.26), C0(0.32, 1.04, -0.1), C0(0.32, 1.04, 0.1), C0(0.20, 1.03, 0.26)], [0.013] * 4, 5, ZINK)
    rør(f, [C0(-0.36, 0.92, 0), C0(-0.22, 0.925, 0), C0(-0.1, 0.915, 0)], [0.07, 0.055, 0.02], 7, (0.10, 0.05, 0.025), flad=0.5)
    rør(f, [C0(-0.22, 0.8, 0), C0(-0.23, 0.92, 0)], [0.012] * 2, 5, ZINK)
    # En krukke ved døren
    for x in (0.28, 2.05):
        c = H(x, 0, HUS['W'] / 2 + 0.32)
        f.drejet([(0.0, 0.03), (0.13, 0.0), (0.17, 0.30), (0.19, 0.31), (0.19, 0.36), (0.165, 0.36), (0.16, 0.31), (0, 0.31)], 12, c, 'y', (0.40, 0.15, 0.08))
    return f


def jord():
    """Kanten af det udskårne stykke Danmark: muld øverst, så ler med sten."""
    f = Form()
    rng = np.random.default_rng(3)
    n = 72
    lag = [(0.0, 1.0, (0.10, 0.12, 0.035)), (-0.10, 1.003, (0.060, 0.042, 0.028)), (-0.42, 0.997, (0.066, 0.045, 0.030)), (-0.50, 0.992, (0.23, 0.145, 0.075)), (-0.95, 0.965, (0.25, 0.155, 0.08)), (-1.35, 0.90, (0.20, 0.125, 0.07)), (-1.62, 0.78, (0.13, 0.085, 0.05)), (-1.75, 0.0, (0.08, 0.055, 0.035))]
    v, t = [], []
    for i, (y, r, c) in enumerate(lag):
        for k in range(n):
            a = TAU * k / n
            s = 0 if i == 0 else 1
            rr = RADIUS * r * (1 + s * rng.normal(0, 0.0035)) if r else 0
            v.append((rr * math.cos(a), y + s * 0.05 * math.sin(a * 3 + i) * (i > 1) + s * rng.normal(0, 0.012), rr * math.sin(a)))
            m = rng.uniform(0.8, 1.2)
            t.append(tuple(q * m for q in c))
    g = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(lag) - 1) for k in range(n)]
    f.til(v, g)
    f.t = t
    for _ in range(30):  # sten i leret
        a, y, r = rng.uniform(0, TAU), rng.uniform(-1.15, -0.55), rng.uniform(0.05, 0.13)
        q = RADIUS * (0.985 - max(0, -0.6 - y) * 0.05)
        c = rng.uniform(0.2, 0.42)
        i0 = len(f.v)
        ring = [(q * math.cos(a) + math.cos(a) * r * h * 0.7, y + r * 0.8 * math.sin(w) * e, q * math.sin(a) + math.sin(a) * r * h * 0.7, w, e) for h, e in ((-0.3, 1), (0.6, 0.75)) for w in np.linspace(0, TAU, 7)[:-1]]
        f.til([(x - math.sin(a) * r * 1.2 * math.cos(w) * e, yy, z + math.cos(a) * r * 1.2 * math.cos(w) * e) for x, yy, z, w, e in ring], [(k, (k + 1) % 6, (k + 1) % 6 + 6, k + 6) for k in range(6)] + [tuple(range(6, 12))], (c, c * 0.95, c * 0.9))
    return f


# ---- Barnet ------------------------------------------------------------------------------------------------------------
def kugle(f, c, r, n=16):
    c, r = np.array(c, float), np.array(r if hasattr(r, '__len__') else (r, r, r), float)
    m = n // 2
    v = [tuple(c + r * (math.sin(math.pi * i / m) * math.cos(TAU * k / n), math.cos(math.pi * i / m), math.sin(math.pi * i / m) * math.sin(TAU * k / n))) for i in range(1, m) for k in range(n)]
    v += [tuple(c + r * (0, 1, 0)), tuple(c - r * (0, 1, 0))]
    e = (m - 1) * n
    g = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(m - 2) for k in range(n)]
    g += [(e, (k + 1) % n, k) for k in range(n)] + [(e + 1, (m - 2) * n + k, (m - 2) * n + (k + 1) % n) for k in range(n)]
    f.til(v, g)


def pølse(f, punkter, radier, flad=1.0):
    rør(f, punkter, radier, 14, flad=flad)
    for q, r in zip(punkter, radier):
        kugle(f, q, (r, r, r * flad) if flad != 1 else r, 14)


def krop(f, snit):
    """En krop af ovale snit (y, halv bredde, halv dybde, midtens z)."""
    n = 24
    v = [(b * math.cos(TAU * k / n), y, c + d * math.sin(TAU * k / n)) for y, b, d, c in snit for k in range(n)]
    g = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(snit) - 1) for k in range(n)]
    f.til(v, g + [tuple(range(n)), tuple((len(snit) - 1) * n + k for k in range(n))])


def smelt(f, tone, trekanter, voxel=0.011, glat=5):
    """Smelter klodserne sammen til én blød form og gør den let."""
    me = bpy.data.meshes.new('smelt')
    me.from_pydata([P(*p) for p in f.v], [], f.f)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('smelt', me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    me.remesh_voxel_size = voxel
    me.use_remesh_preserve_volume = True
    bpy.ops.object.voxel_remesh()
    w = o.modifiers.new('glat', 'SMOOTH')
    w.factor, w.iterations = 0.5, glat
    bpy.ops.object.modifier_apply(modifier='glat')
    w = o.modifiers.new('let', 'DECIMATE')
    w.ratio = min(1, 0.72 * trekanter / (2 * len(o.data.polygons)))
    bpy.ops.object.modifier_apply(modifier='let')
    v = [(p.co.x, p.co.z, -p.co.y) for p in o.data.vertices]
    g = [tuple(q.vertices) for q in o.data.polygons]
    bpy.data.objects.remove(o)
    ud = Form()
    return ud.til(v, g, tone)


def barn(vinter):
    """1,60 m fra jorden til toppen af håret eller huen. Om sommeren T-shirt og shorts, om vinteren jakke, hue og støvler."""
    dele = []
    HUD, HÅR = (0.60, 0.36, 0.24), (0.13, 0.07, 0.035)
    p = 0.022 if vinter else 0.0

    def del_(tone, tri, *klodser, **k):
        f = Form()
        for q in klodser:
            q(f)
        dele.append(smelt(f, tone, tri, **k))
    par = lambda g: [lambda f, s=s: g(f, s) for s in (-1, 1)]
    # Hovedet ser lidt ned på skyggen
    del_(HUD, 620, lambda f: kugle(f, (0, 1.492, -0.018), (0.073, 0.100, 0.092)), lambda f: kugle(f, (0, 1.425, -0.050), (0.050, 0.046, 0.052)), lambda f: kugle(f, (0, 1.472, -0.113), (0.011, 0.018, 0.013), 10),
         *par(lambda f, s: kugle(f, (s * 0.075, 1.47, 0.004), (0.012, 0.026, 0.018), 10)), lambda f: pølse(f, [(0, 1.29, 0.012), (0, 1.40, 0.0)], [0.050, 0.047]), voxel=0.008, glat=3)
    if vinter:
        del_((0.035, 0.085, 0.21), 420, lambda f: kugle(f, (0, 1.518, 0.004), (0.090, 0.084, 0.106)), lambda f: krop(f, [(1.480, 0.092, 0.108, 0.006), (1.488, 0.098, 0.114, 0.006), (1.520, 0.098, 0.113, 0.005), (1.528, 0.090, 0.106, 0.005)]), glat=3)
        del_((0.66, 0.60, 0.48), 260, lambda f: krop(f, [(1.315, 0.088, 0.088, 0.002), (1.33, 0.106, 0.104, 0.0), (1.37, 0.100, 0.098, -0.004), (1.385, 0.078, 0.080, -0.004)]), lambda f: pølse(f, [(0.045, 1.34, -0.105), (0.055, 1.17, -0.150)], [0.034, 0.030], 0.6), glat=3)
    else:
        del_(HÅR, 420, lambda f: kugle(f, (0, 1.512, 0.012), (0.083, 0.090, 0.098)), lambda f: kugle(f, (0, 1.545, -0.045), (0.066, 0.046, 0.060)), lambda f: kugle(f, (0, 1.450, 0.045), (0.062, 0.060, 0.052)), glat=3)
    snit = [(0.80, 0.150, 0.100, 0), (0.90, 0.148, 0.100, 0), (0.99, 0.141, 0.096, 0), (1.10, 0.155, 0.104, 0), (1.20, 0.166, 0.106, 0.004), (1.27, 0.150, 0.093, 0.008), (1.315, 0.095, 0.072, 0.008), (1.335, 0.058, 0.058, 0.006)]
    if vinter:
        snit = [(0.76, 0.175, 0.128, 0)] + [(y, b + 0.030, d + 0.032, c) for y, b, d, c in snit]
        ærme = lambda f, s: pølse(f, [(s * 0.165, 1.262, 0.004), (s * 0.255, 1.03, 0.012), (s * 0.305, 0.815, -0.045)], [0.076, 0.066, 0.055])
        del_((0.50, 0.045, 0.035), 900, lambda f: krop(f, snit), *par(ærme))
        del_((0.04, 0.045, 0.06), 260, *par(lambda f, s: pølse(f, [(s * 0.310, 0.795, -0.052), (s * 0.318, 0.715, -0.078)], [0.042, 0.036], 0.8)))
    else:
        ærme = lambda f, s: pølse(f, [(s * 0.158, 1.262, 0.004), (s * 0.212, 1.115, 0.008)], [0.060, 0.058])
        del_((0.80, 0.46, 0.035), 800, lambda f: krop(f, snit), *par(ærme))
        del_(HUD, 620, *par(lambda f, s: pølse(f, [(s * 0.19, 1.17, 0.006), (s * 0.248, 1.02, 0.012), (s * 0.292, 0.81, -0.045)], [0.041, 0.035, 0.025])),
             *par(lambda f, s: pølse(f, [(s * 0.296, 0.79, -0.052), (s * 0.303, 0.705, -0.078)], [0.030, 0.026], 0.7)), voxel=0.009, glat=2)
    if vinter:
        ben = lambda f, s: pølse(f, [(s * 0.085, 0.82, 0), (s * 0.108, 0.46, -0.012), (s * 0.122, 0.16, 0.012)], [0.092, 0.070, 0.058])
        del_((0.030, 0.045, 0.085), 700, lambda f: krop(f, [(0.72, 0.13, 0.09, 0), (0.80, 0.155, 0.11, 0), (0.90, 0.152, 0.106, 0)]), *par(ben))
        sko, st = (0.075, 0.045, 0.028), 0.056
        del_(sko, 520, *par(lambda f, s: pølse(f, [(s * 0.122, 0.055, 0.045), (s * 0.136, 0.05, -0.115)], [0.054, 0.052])), *par(lambda f, s: pølse(f, [(s * 0.122, 0.07, 0.02), (s * 0.121, 0.20, 0.012)], [0.056, 0.060])))
    else:
        ben = lambda f, s: pølse(f, [(s * 0.085, 0.80, 0), (s * 0.108, 0.54, -0.006)], [0.088, 0.082])
        del_((0.045, 0.11, 0.24), 520, lambda f: krop(f, [(0.72, 0.13, 0.09, 0), (0.80, 0.150, 0.106, 0), (0.92, 0.147, 0.100, 0)]), *par(ben))
        del_(HUD, 520, *par(lambda f, s: pølse(f, [(s * 0.105, 0.62, 0), (s * 0.110, 0.45, -0.012), (s * 0.115, 0.32, 0.016), (s * 0.120, 0.09, 0.012)], [0.060, 0.048, 0.047, 0.030])), voxel=0.009, glat=2)
        del_((0.72, 0.72, 0.70), 460, *par(lambda f, s: pølse(f, [(s * 0.120, 0.05, 0.045), (s * 0.134, 0.043, -0.105)], [0.044, 0.042])), *par(lambda f, s: pølse(f, [(s * 0.120, 0.06, 0.012), (s * 0.120, 0.13, 0.012)], [0.040, 0.036])), voxel=0.009, glat=2)
    ud = Form()
    for d in dele:
        ud.til(d.v, d.f, d.t[0])
    lav, høj = min(q[1] for q in ud.v), max(q[1] for q in ud.v)
    ud.v = [(x, (y - lav) * 1.6 / (høj - lav), z) for x, y, z in ud.v]
    print(f'  barnet ({"vinter" if vinter else "sommer"}): {max(q[1] for q in ud.v):.3f} m højt')
    return ud


def krans():
    """Kransen på døren (kun i december): grønt med røde bær."""
    f = Form()
    x, y, z = 1.16, 1.88, HUS['W'] / 2 - 0.09 + 0.05
    rng = random.Random(2)
    ring = [(x + 0.17 * math.cos(a), y + 0.17 * math.sin(a), z) for a in np.linspace(0, TAU, 17)]
    rør(f, ring, [0.055 * rng.uniform(0.8, 1.2) for _ in ring], 6, (0.02, 0.075, 0.025), H, bund=False, top=False)
    for k in range(9):
        a = k * TAU / 9 + 0.2
        r = 0.17 + 0.03 * math.cos(k * 2.6)
        f.kasse((0.03, 0.03, 0.03), (x + r * math.cos(a), y + r * math.sin(a), z + 0.05), 0, 1, tone=(0.55, 0.02, 0.015), lav=H)
    for s in (-1, 1):
        f.til([(x, y - 0.17, z + 0.06), (x + s * 0.11, y - 0.11, z + 0.07), (x + s * 0.11, y - 0.23, z + 0.07), (x + s * 0.02, y - 0.18, z + 0.075), (x + s * 0.09, y - 0.38, z + 0.05), (x + s * 0.03, y - 0.39, z + 0.05)], [(0, 1, 2), (0, 4, 5), (0, 3, 4)], (0.55, 0.02, 0.015), None, H)
    return f


# ---- Udsynet og murstenenes billede ------------------------------------------------------------------------------------
def retninger(n, seed=1):
    """n retninger på halvkuglen, flest omkring normalen (cosinus)."""
    r = np.random.default_rng(seed)
    a, b = r.uniform(0, TAU, n), (np.arange(n) + 0.5) / n
    s = np.sqrt(b)
    return np.stack([s * np.cos(a), s * np.sin(a), np.sqrt(1 - b)], 1)


def udsyn(o, træ, n=40, lang=9.0):
    """Hvor meget himmel hvert punkt kan se (0-1)."""
    R = retninger(n)
    ud = np.zeros(len(o.data.vertices))
    for v in o.data.vertices:
        no = v.normal
        t = no.orthogonal().normalized()
        b = no.cross(t)
        p = v.co + no * 0.03
        ramt = 0
        for x, y, z in R:
            d = t * x + b * y + no * z
            if træ.ray_cast(p, d, lang)[0] is not None or (d.z < 0 and p.z > 0 and -p.z / d.z < lang and p.x ** 2 + p.y ** 2 < RADIUS ** 2 and False):
                ramt += 1
        ud[v.index] = 1 - ramt / n
    return ud


def bvh(former, jordplan=True):
    v, g = [], []
    for f in former:
        i0 = len(v)
        v += [P(*p) for p in f.v]
        g += [tuple(i0 + k for k in q) for q in f.f]
    if jordplan:
        i0 = len(v)
        R = RADIUS
        v += [(-R, -R, -0.005), (R, -R, -0.005), (R, R, -0.005), (-R, R, -0.005)]
        g.append((i0, i0 + 1, i0 + 2, i0 + 3))
    return BVHTree.FromPolygons(v, g)


def jordkort(former):
    """Et lille kort over græsset set fra oven: r = udsynet, g = hvor længe Solen når jorden 21. december kl. 10-14 (rimen bliver i skyggen)."""
    n = 192
    træ = bvh(former, False)
    R = retninger(64, 5)
    φ, δ = math.radians(55.68), math.radians(-23.44)
    sol = []
    for t in np.linspace(-34, 34, 15):  # timevinklen i grader (2 timer og et kvarter før og efter middag)
        h = math.radians(t)
        op = math.sin(φ) * math.sin(δ) + math.cos(φ) * math.cos(δ) * math.cos(h)
        syd = math.sin(φ) * math.cos(δ) * math.cos(h) - math.cos(φ) * math.sin(δ)
        øst = -math.cos(δ) * math.sin(h)
        sol.append(Vector(P(øst, op, syd)).normalized())
    b = np.zeros((n, n, 3))
    for j in range(n):
        for i in range(n):
            x, z = ((i + 0.5) / n * 2 - 1) * RADIUS, ((j + 0.5) / n * 2 - 1) * RADIUS
            if x * x + z * z > (RADIUS + 0.3) ** 2:
                b[j, i] = (1, 1, 0)
                continue
            p = Vector(P(x, 0.03, z))
            b[j, i, 0] = 1 - sum(træ.ray_cast(p, Vector(P(d[0], d[2], d[1])), 9.0)[0] is not None for d in R) / len(R)
            b[j, i, 1] = sum(træ.ray_cast(p, s, 60)[0] is None for s in sol) / len(sol)
    im = Image.fromarray(np.uint8(np.clip(b, 0, 1) * 255))
    from PIL import ImageFilter
    im = im.filter(ImageFilter.GaussianBlur(0.9))
    im.save(os.path.join(HER, 'jord.webp'), quality=82, method=6)
    print(f'  jord.webp: {os.path.getsize(os.path.join(HER, "jord.webp")) / 1024:.1f} KB')


def mursten():
    """Et stykke mur i krydsforbandt, der kan gentages (0,96 × 0,5336 m: 8 skifter). rgb = farven, og et ekstra billede med hældningen."""
    B, HØ = 768, 512
    r = np.random.default_rng(8)
    bred, høj = 0.96, 0.5336  # 4 løbere (23 + 1 cm) og 8 skifter (5,5 + 1,17 cm)
    farve, dybde = np.zeros((HØ, B, 3)), np.zeros((HØ, B))
    X, Y = np.meshgrid((np.arange(B) + 0.5) / B * bred, (np.arange(HØ) + 0.5) / HØ * høj)
    støj = r.normal(0, 1, (HØ, B))
    blød = lambda s, a: np.real(np.fft.ifft2(np.fft.fft2(s) * np.exp(-2 * (np.pi * a) ** 2 * (np.fft.fftfreq(HØ)[:, None] ** 2 + np.fft.fftfreq(B)[None] ** 2))))
    fin, grov = blød(støj, 1.2), blød(r.normal(0, 1, (HØ, B)), 7)
    fin, grov = fin / fin.std(), grov / grov.std()
    farve[:] = np.array([0.40, 0.375, 0.33])  # fugen
    farve *= (1 + 0.06 * fin + 0.05 * grov)[..., None]
    skifte = høj / 8
    for s in range(8):
        kop = s % 2 == 1  # hver anden række er kopper (stenens korte ende)
        l = 0.12 if kop else 0.24
        for k in range(int(round(bred / l))):
            x0 = k * l + (0.06 if kop else (0.12 if s % 4 == 2 else 0))
            dx = (X - x0 - l / 2 + bred / 2) % bred - bred / 2
            dy = Y - (s + 0.5) * skifte
            a = np.minimum(l / 2 - 0.006 - np.abs(dx), 0.0275 - np.abs(dy)) + 0.0009 * fin
            m = np.clip(a / 0.0022, 0, 1)
            lys = r.normal(1, 0.15)
            c = np.array([0.40, 0.118, 0.066]) * lys * (1 + np.array([0, 0.22, 0.25]) * r.normal(0, 1) * 0.5)
            if r.random() < 0.13:
                c = c * 0.55  # en mørkbrændt sten
            sten = c[None, None] * (1 + 0.10 * fin + 0.09 * grov)[..., None]
            farve = farve * (1 - m[..., None]) + sten * m[..., None]
            dybde = np.maximum(dybde, np.clip(a / 0.005, 0, 1) * 0.0055)
    dybde += 0.0004 * fin
    gx = (np.roll(dybde, -1, 1) - np.roll(dybde, 1, 1)) / (2 * bred / B)
    gy = (np.roll(dybde, -1, 0) - np.roll(dybde, 1, 0)) / (2 * høj / HØ)
    n = np.stack([-gx, -gy, np.ones_like(gx)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    til = lambda q: np.uint8(np.clip(srgb(np.clip(q, 0, 1)), 0, 1) * 255) if srgb(np.array([1.0]))[0] <= 1.001 else np.uint8(np.clip(srgb(np.clip(q, 0, 1)), 0, 255))
    Image.fromarray(til(farve)[::-1]).resize((512, 512), Image.LANCZOS).save(os.path.join(HER, 'mur.webp'), quality=70, method=6)
    Image.fromarray(np.uint8((n * 0.5 + 0.5) * 255)[::-1]).resize((256, 256), Image.LANCZOS).save(os.path.join(HER, 'mur-n.webp'), quality=72, method=6)
    for q in ('mur', 'mur-n'):
        print(f'  {q}.webp: {os.path.getsize(os.path.join(HER, q + ".webp")) / 1024:.1f} KB')


def model():
    tom()
    random.seed(5)
    trae()
    mur, fast, ruder = hus()
    former = dict(mur=mur, hus=fast, ruder=ruder, tegl=tegl(), vindue=vinduet(), have=have(), jord=jord(), sommer=barn(False), vinter=barn(True), krans=krans())
    mat = bpy.data.materials.new('x')
    O, ud = {}, {}
    fælles = bvh([mur, fast, former['have']])
    for navn, f in former.items():
        o = O[navn] = f.mesh(navn, mat, glat={'sommer': 75, 'vinter': 75, 'jord': 60, 'tegl': 70}.get(navn, 38), ret=navn not in ('ruder', 'tegl', 'mur'))
        t = punkt_tone(o)
        if navn in ('sommer', 'vinter'):
            a = udsyn(o, bvh([f]), 40, 0.6)
        elif navn in ('jord', 'tegl', 'ruder', 'krans', 'vindue'):
            a = np.ones(len(t))
        else:
            a = udsyn(o, fælles)
        # Farven gemmes som kvadratroden (så de mørke farver ikke bliver til trin i 8 bit).
        c = np.sqrt(np.clip(t, 0, 1))
        ud[navn] = np.concatenate([c, a[:, None]], 1)
        print(f'  {navn}: {len(f.v)} punkter', flush=True)
    gem_glb(O, ud, {'mur', 'ruder'}, os.path.join(HER, 'have.glb'))
    jordkort([mur, fast, former['have']])


if __name__ == '__main__':
    kør({'model': model, 'mursten': mursten}, ('model', 'mursten'))
