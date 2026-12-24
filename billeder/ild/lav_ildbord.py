# Bordet i Ild fra Blender (docs/kode/ild.md): bordet, stagen, stearinlyset, gasbrænderen med luftringen, slangen og hanen, skeen,
# lysslukkeren, tændstikkens pind, kogepladen, gryden og låget, til js/ild/bord-blender.js. Alt er lavet her: ingen færdige modeller eller
# billeder. Træet og rummet er Ørsteds bords (billeder/strom/trae*.webp og rum*.webp). Det fælles står i ../blender_faelles.py, og de små
# hjælpere (rund, skrue, rillet, stang) er lysbordets (../lys/lav_lysbord.py).
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_ildbord.py alt [--hurtig]
# Dele: lys (rummets bløde lys på det tomme bord), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er js/ild/bord.js' og js/ild/gryde.js' egne: x til højre, y op, z mod kameraet. Tingene er almindelige og ligner med vilje ikke et
# bestemt mærke. En del i en gruppe, der drejer eller flyttes, er lavet i gruppens egne koordinater.
#
# Sådan er lyset delt: Flammen er lampen, og den flakker og går ud, så dens lys, genskær og skygger regnes i browseren. Her bages kun udsynet
# (AO) i hvert punkt og rummets svage lys på det tomme bord.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HER), os.path.join(os.path.dirname(HER), 'lys')]
import blender_faelles as F
from blender_faelles import *
from lav_lysbord import Form, rund, skrue, rillet, stang

# ---------- Mål (js/ild/bord.js og js/ild/gryde.js) ----------
Y = -3.4  # BORD_Y
BORD = (26, 0.6, 12)
MIDT = (0, -1.5)
TRAE_U, TRAE_V = 26 / 27, 0.75  # så meget af træets billede bruges (tre hele planker). Står også i bord-blender.js
LYS_TOP = 0.2
BRAENDER_TOP = 0.6
RING_Y = Y + 0.85  # luftringens midte
HANE = ((-1.7, Y + 0.2, -0.25), -0.26, 1.5)  # sted, drejning og størrelse
R, H, PLADE_H = 1.25, 1.35, 0.28
BUND = Y + PLADE_H + 0.05  # GRYDE_BUND
KANT = BUND + H
# Slangens bane: samme kurve som i js/ild/bord.js til (-9, 0,2, -3), og så videre ud over bordets kant (x, y over bordet, z)
SLANGE = [(-0.7, .18, 0), (-0.885, .183, -.047), (-1.065, .185, -.091), (-1.244, .188, -.133), (-1.424, .191, -.176), (-1.607, .194, -.222), (-1.796, .196, -.273), (-1.993, .198, -.332), (-2.2, .2, -.4),
          (-2.507, .2, -.514), (-2.83, .2, -.648), (-3.166, .2, -.796), (-3.515, .2, -.954), (-4.243, .2, -1.283), (-5, .2, -1.6), (-5.957, .2, -1.958), (-6.979, .2, -2.319), (-8.012, .2, -2.671), (-9, .2, -3),
          (-10.309, .2, -3.413), (-11.542, .2, -3.789), (-12.2, .2, -4), (-12.635, .175, -4.154), (-12.95, .11, -4.27), (-13.13, .0, -4.33), (-13.24, -.18, -4.38), (-13.29, -.43, -4.41), (-13.3, -1, -4.42), (-13.31, -2.6, -4.42)]

STEARIN = (0.70, 0.64, 0.52)
LAK = (0.070, 0.105, 0.120)  # brænderens fod: mørk, blålig lak, der er lysere end træet
GUMMI = (0.42, 0.10, 0.035)
GUL = (0.72, 0.42, 0.03)
SORT = (0.012, 0.013, 0.016)
BAKELIT = (0.060, 0.055, 0.052)
KOLD = (0.50, 0.68, 0.98)  # stål, der står lodret
BLAAT_STAAL = (0.56, 0.66, 0.82)
MSTANG = (0.86, 0.71, 0.34)
LYST_TRAE = (0.62, 0.40, 0.19)


# ---------- Former, der ikke er drejet ----------
def fl(n):
    """Færre punkter til tabletten."""
    return max(4, round(n * (1 if F.DETALJE == 1 else 0.6)))


def sweep(form, punkter, r, n=10, tone=MESSING, lukket=False, ned=(0, 0, 1)):
    """Et rør langs en bane. r: tal eller funktion(brøk) → (halv bredde langs 'ned'-aksen, halv tykkelse). ned: den akse, bredden følger."""
    p = np.array(punkter, float)
    m, n = len(p), fl(n)
    v, f = [], []
    for i in range(m):
        a = p[(i + 1) % m] - p[i - 1] if lukket else p[min(i + 1, m - 1)] - p[max(i - 1, 0)]
        a = a / np.linalg.norm(a)
        s = np.array(ned, float)
        s = s - a * (s @ a)
        s = s / np.linalg.norm(s)
        t = np.cross(a, s)
        b, h = r(i / (m - 1)) if callable(r) else (r, r)
        for j in range(n):
            w = 2 * math.pi * j / n
            v.append(tuple(p[i] + s * b * math.cos(w) + t * h * math.sin(w)))
    for i in range(m if lukket else m - 1):
        for j in range(n):
            q = ((i + 1) % m) * n
            f.append((i * n + j, i * n + (j + 1) % n, q + (j + 1) % n, q + j))
    if not lukket:
        f += [tuple(range(n)), tuple((m - 1) * n + j for j in reversed(range(n)))]
    return form.til(v, f, tone)


def ringbane(midt, r, n, akse='z', fra=0.0, til=2 * math.pi):
    helt = til - fra > 6.28
    k = fl(n)
    ud = []
    for i in range(k if helt else k + 1):
        a = fra + (til - fra) * i / k
        c, s = r * math.cos(a), r * math.sin(a)
        ud.append(tuple(np.add(midt, {'x': (0, c, s), 'y': (c, 0, s), 'z': (c, s, 0)}[akse])))
    return ud


def skal(form, r0, r1, vinkler, hoejder, hul, tone, pos=(0, 0, 0), helt=True):
    """En rund skal fra r0 til r1 (tal eller funktion af højden) med huller: hul(j, i) siger, om feltet mellem vinkel j og højde i er åbent."""
    nv, nh = len(vinkler), len(hoejder)
    rr = lambda q, y: q(y) if callable(q) else q
    v = [tuple(np.add(pos, (rr(q, y) * math.sin(a), y, rr(q, y) * math.cos(a)))) for q in (r1, r0) for a in vinkler for y in hoejder]
    id_ = lambda s, j, i: s * nv * nh + (j % nv) * nh + i
    felter = nv if helt else nv - 1
    er = lambda j, i: 0 <= i < nh - 1 and (helt or 0 <= j < felter) and not hul(j % nv, i)
    f = []
    for j in range(felter):
        for i in range(nh - 1):
            if not er(j, i):
                continue
            a, b, c, d = (j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1)
            f += [tuple(id_(0, *q) for q in (a, b, c, d)), tuple(id_(1, *q) for q in (d, c, b, a))]
            for (nj, ni), (k, l) in (((j - 1, i), (d, a)), ((j + 1, i), (b, c)), ((j, i - 1), (a, b)), ((j, i + 1), (c, d))):
                if not er(nj, ni):
                    f.append((id_(0, *k), id_(1, *k), id_(1, *l), id_(0, *l)))
    # (kun de punkter, der bruges)
    brugt = sorted({q for g in f for q in g})
    ny = {q: n for n, q in enumerate(brugt)}
    return form.til([v[q] for q in brugt], [tuple(ny[q] for q in g) for g in f], tone)


def sekskant(form, r, tyk, pos, akse='x', tone=MESSING, fas=0.012):
    om = [(r * math.cos(math.pi / 3 * k), r * math.sin(math.pi / 3 * k)) for k in range(6)]
    lav = None if akse == 'x' else (lambda x, y, z: (y - pos[1] + pos[0], x - pos[0] + pos[1], z))
    form.plade(om, tyk, pos, tone, fas, lav)


def farv(form, fra, funk):
    """Giver punkterne fra nr. fra deres egen tone: funk(x, y, z)."""
    for i in range(fra, len(form.v)):
        t = funk(*form.v[i])
        if t is not None:
            form.t[i] = t


bland = lambda a, b, t: tuple(np.array(a) * (1 - t) + np.array(b) * t)
glat = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))


def lys(form):
    """Stearinlyset: en smeltet, ujævn kant om søen og tre løbere, der er stivnet ned ad siderne."""
    # Løberne: (vinkel fra +z mod +x, bredde, hvor langt ned, tykkelse)
    LOEB = [(-1.18, 0.105, -1.15, 0.060), (1.42, 0.09, -0.45, 0.052), (2.75, 0.12, -1.7, 0.065), (0.98, 0.07, -0.12, 0.035)]
    n = 64 if F.DETALJE == 1 else 44
    y0 = Y + 0.14
    hoejder = [y0, y0 + 0.05, y0 + 0.13] + list(np.linspace(-2.0, 0.08, 13 if F.DETALJE == 1 else 9))
    v = []
    for j in range(n):
        a = 2 * math.pi * j / n
        for y in hoejder:
            r = 0.85 + (0.055 * (1 - glat(y0, y0 + 0.13, y)))
            for w, b, ned, t in LOEB:
                d = (a - w + math.pi) % (2 * math.pi) - math.pi
                dråbe = 1 + 0.7 * math.exp(-((y - ned - 0.14) / 0.14) ** 2)
                r += t * math.exp(-(d / (b * (0.85 + 0.3 * dråbe))) ** 2) * glat(ned - 0.10, ned + 0.12, y) * dråbe
            v.append((r * math.sin(a), y, r * math.cos(a)))
        # Kanten: højest mellem løberne og lav dér, hvor stearinen løb over
        h = 0.045 + 0.014 * math.sin(3 * a + 0.6) + 0.010 * math.sin(7 * a + 2)
        over = 0
        for w, b, ned, t in LOEB:
            d = (a - w + math.pi) % (2 * math.pi) - math.pi
            h -= 0.042 * math.exp(-(d / (b * 1.5)) ** 2)
            over += t * math.exp(-(d / b) ** 2)
        for r, y in ((0.845 + over, 0.145 + h * 0.4), (0.818 + over * 0.5, LYS_TOP - 0.01 + h), (0.775, LYS_TOP + 0.002 + h), (0.735, LYS_TOP + h * 0.35), (0.70, LYS_TOP - 0.004)):
            v.append((r * math.sin(a), y, r * math.cos(a)))
    m = len(hoejder) + 5
    f = [(j * m + i, ((j + 1) % n) * m + i, ((j + 1) % n) * m + i + 1, j * m + i + 1) for j in range(n) for i in range(m - 1)]
    v += [(0, LYS_TOP - 0.008, 0), (0, y0, 0)]
    f += [(j * m + m - 1, ((j + 1) % n) * m + m - 1, len(v) - 2) for j in range(n)] + [(((j + 1) % n) * m, j * m, len(v) - 1) for j in range(n)]
    form.til(v, f, STEARIN)


def lav_dele():
    par, O = {}, {}

    def par_af(navn):
        par[navn] = (Form(), Form())
        return par[navn]
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, Y - y)
        x, z = x - MIDT[0], z - MIDT[1]
        if d / 2 - abs(z) < 0.08 and ned > 0:
            z = math.copysign(d / 2 - 0.02 - ned, z)
        elif b / 2 - abs(x) < 0.08 and ned > 0:
            x = math.copysign(b / 2 - 0.02 - ned, x)
        return (x / b * TRAE_U + 0.5, 1 - TRAE_V * (0.5 + z / d))
    O['bord'] = Form().kasse(BORD, (MIDT[0], Y - h / 2, MIDT[1]), 0.07, 3, (2, 1, 2), uv=bord_uv).mesh('bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # ---------- Stearinlyset og stagen ----------
    l, _ = par_af('stearin')
    lys(l)
    # Stagen: en skål af messing, som glasset (r 1,22) kan stå i, en krave om lyset og en ring at holde i
    _, m = par_af('stage')
    m.drejet(rund([(0, 0), (1.22, 0, 0.02), (1.40, 0.035, 0.06), (1.60, 0.20, 0.05), (1.665, 0.245, 0.02), (1.672, 0.285, 0.018), (1.632, 0.292, 0.018), (1.56, 0.235, 0.05), (1.42, 0.145, 0.05), (1.02, 0.14, 0.03), (0.985, 0.17, 0.02), (0.975, 0.33, 0.02), (0.99, 0.36, 0.012), (0.955, 0.375, 0.012), (0.912, 0.36, 0.01), (0.90, 0.14), (0, 0.14)]), (0, Y, 0), tone=MESSING)
    v = math.radians(205)  # ringen peger mod venstre og lidt mod kameraet
    drej = lambda p: (p[0] * math.cos(v) + p[2] * math.sin(v), p[1], -p[0] * math.sin(v) + p[2] * math.cos(v))
    sweep(m, [drej(p) for p in ringbane((1.93, Y + 0.31, 0), 0.265, 22)], 0.052, 8, MESSING, True, drej((0, 0, 1)))
    sweep(m, [drej(p) for p in ((1.60, Y + 0.30, 0), (1.72, Y + 0.50, 0), (1.90, Y + 0.605, 0), (2.10, Y + 0.615, 0), (2.24, Y + 0.585, 0))], lambda s: (0.06 + 0.10 * glat(0, 0.6, s), 0.026), 8, MESSING, False, drej((0, 0, 1)))

    # ---------- Gasbrænderen ----------
    l, m = par_af('braender')
    l.drejet(rund([(0, 0), (1.02, 0, 0.015), (1.05, 0.03, 0.02), (1.05, 0.10, 0.03), (0.98, 0.155, 0.04), (0.70, 0.215, 0.08), (0.46, 0.31, 0.08), (0.395, 0.40, 0.03), (0.38, 0.425, 0.01), (0, 0.425)]), (0, Y, 0), tone=LAK)
    m.drejet(rund([(0.95, 0.128), (1.058, 0.052, 0.01), (1.066, 0.066, 0.006), (1.062, 0.105, 0.012), (1.00, 0.160, 0.02), (0.95, 0.168), (0.93, 0.15)]), (0, Y, 0), tone=BLAAT_STAAL)
    sekskant(m, 0.385, 0.13, (0, Y + 0.49, 0), 'y', MESSING, 0.016)
    # Røret: tykt nok til at have en kant for oven, og med to mørke huller foran og bagved, som luftringen kan dække
    T = BRAENDER_TOP
    m.drejet(rund([(0.24, Y + 0.50), (0.30, Y + 0.50), (0.30, T - 0.20), (0.312, T - 0.185, 0.008), (0.318, T - 0.13, 0.008), (0.30, T - 0.115, 0.008), (0.30, T - 0.05), (0.318, T - 0.035, 0.008), (0.318, T - 0.006, 0.01), (0.30, T, 0.006), (0.262, T, 0.008), (0.255, T - 0.04), (0.255, T - 0.55), (0, T - 0.55)]), tone=KOLD)
    farv(m, 0, lambda x, y, z: (0.06, 0.06, 0.07) if y > T - 0.6 and math.hypot(x, z) < 0.257 else None)
    for a0 in (0, math.pi):
        n = fl(9)
        a = np.linspace(-0.50, 0.50, n + 1)
        l.til([(0.3035 * math.sin(a0 + w), RING_Y + s * 0.165, 0.3035 * math.cos(a0 + w)) for w in a for s in (-1, 1)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], SORT)
    # Gassens indgang: en støbt knast, der vokser ud af fodens søjle, og en studs og en klemme af messing, som slangen sidder på. Knasten ender i
    # søjlens stejle side. Et rør, der selv løber ind over den skrå fod, bliver til en spids oven på lakken
    skraa = lambda x, y, z: (x, y, z + (x + 0.7) * 0.243)  # (samme retning som slangen)
    l.drejet(rund([(0, -0.83), (0.185, -0.83, 0.035), (0.205, -0.60, 0.02), (0.215, -0.30), (0, -0.30)]), (0, Y + 0.187, 0), 'x', LAK, tag=skraa)
    m.drejet(rund([(0, -0.97), (0.135, -0.97, 0.01), (0.15, -0.95, 0.01), (0.15, -0.88, 0.01), (0.115, -0.87), (0.115, -0.81), (0, -0.81)]), (0, Y + 0.187, 0), 'x', MESSING, tag=skraa)
    # Luftringen (gruppen drejer): to vinduer, der vender til siderne, når ringen er lukket, og foran røret og bag det, når den er åben
    _, m = par_af('luftring')
    n = 48 if F.DETALJE == 1 else 32
    vink = [2 * math.pi * (j + 0.5) / n for j in range(n)]
    halv = 0.50
    hul = lambda j, i: i == 1 and any(abs((vink[j] + math.pi / n - w + math.pi) % (2 * math.pi) - math.pi) < halv for w in (math.pi / 2, -math.pi / 2))
    skal(m, 0.312, 0.36, vink, [-0.25, -0.155, 0.155, 0.25], hul, MESSING)
    for s in (-1, 1):
        rillet(m, 0.385, 0.075, (0, s * 0.2375 - 0.0375, 0), 'y', MESSING, 30, 0.007)
    # (rillede ringe er fulde skiver: indersiden er skjult af røret)

    l, _ = par_af('slange')
    # To stykker med hanen imellem (enderne er skjult i hanen og i studsen, så udsynet dér ikke gør slangen sort)
    p = [(x, Y + y, z) for x, y, z in SLANGE]
    sweep(l, [(-0.90, Y + .183, -.05), (-0.98, Y + .184, -.07), (-1.06, Y + .185, -.09), (-1.14, Y + .186, -.108)], 0.12, 10, GUMMI, False, (0, 1, 0))
    sweep(l, [(-2.21, Y + .2, -.403), (-2.30, Y + .2, -.437), (-2.40, Y + .2, -.474)] + p[9:], 0.12, 10, GUMMI, False, (0, 1, 0))

    # ---------- Gashanen (gruppens koordinater, 1,5 gange så stor på bordet) ----------
    _, m = par_af('hane')
    m.drejet(rund([(0, -0.38), (0.075, -0.38, 0.01), (0.075, -0.30), (0.135, -0.29, 0.01), (0.135, -0.13, 0.02), (0.185, -0.10, 0.03), (0.20, 0, 0.05), (0.185, 0.10, 0.03), (0.135, 0.13, 0.02), (0.135, 0.29, 0.01), (0.075, 0.30), (0.075, 0.38, 0.01), (0, 0.38)]), (0, 0, 0), 'x', MESSING)
    for s in (-1, 1):
        sekskant(m, 0.185, 0.12, (s * 0.235, 0, 0), 'x', MSTANG, 0.012)
    m.drejet(rund([(0.12, 0.10), (0.12, 0.20, 0.01), (0.09, 0.22, 0.01), (0.075, 0.23), (0.07, 0.335), (0, 0.335)]), tone=MESSING)
    # Håndtaget (sin egen gruppe, drejer om sit 0): en flad arm med runde ender og en møtrik af stål
    l, m = par_af('greb')
    k = fl(7)
    ud = [(0.03 + 0.10 * math.cos(a), 0.10 * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, k)] + [(-0.18, 0.062), (-0.50, 0.075)] + [(-0.79 - 0.09 * math.cos(a), 0.09 * math.sin(a)) for a in np.linspace(math.pi / 2, -math.pi / 2, k)] + [(-0.50, -0.075), (-0.18, -0.062)]
    # Armen løfter sig lidt fra midten og ud, så fingrene kan komme under den
    l.plade([(z, x) for x, z in ud], 0.07, (0, 0, 0), GUL, 0.014, lambda x, y, z: (y, x + 0.085 * glat(-0.10, -0.42, y), z))
    sekskant(m, 0.07, 0.05, (0, 0.055, 0), 'y', STAAL, 0.008)
    m.drejet([(0.035, 0.07), (0.035, 0.105), (0.024, 0.115), (0, 0.115)], tone=STAAL)

    # ---------- Værktøjerne (hver i sin gruppe) ----------
    # Tændstikkens pind: let sveden ved hovedet (i nettets plads (0, -1,15, 0))
    l, _ = par_af('pind')
    l.kasse((0.092, 2.3, 0.092), (0, -1.15, 0), 0.012, 1, (1, 10, 1), LYST_TRAE)
    farv(l, 0, lambda x, y, z: bland((0.02, 0.014, 0.010), bland((0.22, 0.10, 0.035), LYST_TRAE, glat(0.22, 0.60, -y)), glat(0.08, 0.30, -y)))

    # Skeens skål: undersiden er præcis den gamle (en flad kugle 0,5 × 0,12 × 0,36, for duggen ligger på den). Oversiden er hulet ud
    _, m = par_af('skaal')
    n, k = (32, 7) if F.DETALJE == 1 else (24, 5)
    v = []
    for j in range(n):
        a = 2 * math.pi * j / n
        for i in range(1, k + 1):  # ude, nedefra og op til kanten
            q = math.pi - i / k * math.pi / 2
            v.append((0.5 * math.sin(q) * math.cos(a), 0.12 * math.cos(q), 0.36 * math.sin(q) * math.sin(a)))
        v.append((0.488 * math.cos(a), 0.012, 0.348 * math.sin(a)))
        for i in range(1, k):  # og inde, ned igen
            q = i / k * math.pi / 2
            v.append((0.474 * math.cos(q) * math.cos(a), -0.100 * math.sin(q), 0.334 * math.cos(q) * math.sin(a)))
    mm = 2 * k
    f = [(j * mm + i, ((j + 1) % n) * mm + i, ((j + 1) % n) * mm + i + 1, j * mm + i + 1) for j in range(n) for i in range(mm - 1)]
    v += [(0, -0.12, 0), (0, -0.100, 0)]
    f += [(((j + 1) % n) * mm, j * mm, len(v) - 2) for j in range(n)] + [(j * mm + mm - 1, ((j + 1) % n) * mm + mm - 1, len(v) - 1) for j in range(n)]
    m.til(v, f, (1, 1, 1))
    # Skaftet: smalt ved skålen og bredt og fladt for enden (samme bane som det gamle)
    _, m = par_af('skaft')
    bane = [(0.44, -0.02, 0), (0.56, 0.015, 0), (0.75, 0.075, 0), (1.05, 0.165, 0), (1.5, 0.28, 0), (2.0, 0.405, 0), (2.4, 0.51, 0), (2.7, 0.60, 0), (2.86, 0.655, 0), (2.915, 0.675, 0)]
    sweep(m, bane, lambda s: (0.062 + 0.02 * (1 - glat(0, 0.15, s)) + 0.062 * glat(0.35, 0.92, s) - 0.075 * glat(0.93, 1.0, s), 0.032 - 0.008 * glat(0.4, 0.9, s)), 10, KOLD)

    # Lysslukkeren: en hul klokke af messing på et langt skaft med en ring for enden (skaftet går, hvor det gamle gik)
    _, m = par_af('slukker')
    m.drejet(rund([(0.47, -0.40), (0.505, -0.425, 0.012), (0.525, -0.405, 0.012), (0.49, -0.33, 0.04), (0.40, -0.10, 0.08), (0.22, 0.20, 0.08), (0.09, 0.32, 0.04), (0.055, 0.345, 0.01), (0.075, 0.39, 0.03), (0.05, 0.44, 0.02), (0, 0.45)]) + [(0, 0.27), (0.10, 0.24), (0.36, -0.12), (0.47, -0.40)], tone=MESSING)
    sweep(m, [(0.17, 0.235, 0), (0.30, 0.24, 0), (0.55, 0.13, 0), (0.85, 0.03, 0), (1.3, 0.02, 0), (2.0, 0.09, 0), (2.7, 0.17, 0), (3.02, 0.208, 0)], lambda s: (0.040 + 0.012 * math.sin(math.pi * s), 0.040 + 0.012 * math.sin(math.pi * s)), 8, MSTANG)
    sweep(m, ringbane((3.17, 0.222, 0), 0.13, 16, 'y'), 0.030, 7, MESSING, True, (0, 1, 0))

    # ---------- Kogepladen og gryden ----------
    l, m = par_af('plade')
    # (3,7 × 3,6 med midten under gryden: Den gamle var 2,8 dyb, og den glødende ring stak ud over forkanten og hen over knappen)
    l.kasse((3.60, 0.20, 3.50), (0, Y + 0.115, 0), 0.03, 2, tone=(0.085, 0.092, 0.105))
    for x in (-1.6, 1.6):
        for z in (-1.55, 1.55):
            l.drejet([(0.10, 0), (0.10, 0.03), (0, 0.03)], (x, Y, z), tone=SORT)
    m.kasse((3.70, 0.035, 3.60), (0, Y + 0.2225, 0), 0.012, 1, tone=(0.20, 0.225, 0.265))
    rillet(m, 0.105, 0.09, (0.95, Y + 0.115, 1.745), 'z', STAAL, 16, 0.005)
    l.kasse((0.018, 0.07, 0.02), (0.95, Y + 0.155, 1.835), 0.004, 1, tone=(0.75, 0.75, 0.75))
    # Glasset for oven (sit eget, blanke materiale)
    G = Form().kasse((3.66, 0.045, 3.56), (0, Y + PLADE_H - 0.0225, 0), 0.018, 2, tone=(0.014, 0.015, 0.018))
    O['plade_glas'] = G.mesh('plade_glas', lak('glas', 0.1))

    l, m = par_af('gryde')
    # Den bageste halvdel med en tyk væg, som man ser begge sider af. Forsiden er gennemsigtig og bliver i koden
    n = 28 if F.DETALJE == 1 else 18
    vink = list(np.linspace(math.pi / 2, 3 * math.pi / 2, n + 1))
    ry = lambda y: R * (0.97 + 0.03 * (y - BUND) / H)
    skal(m, lambda y: ry(y) - 0.032, lambda y: ry(y) - (0.05 if y < BUND + 0.01 else 0.012 if y < BUND + 0.05 else 0), vink, [BUND, BUND + 0.045, BUND + 0.11, BUND + 0.7, KANT], lambda j, i: False, BLAAT_STAAL, helt=False)
    m.drejet(rund([(0, BUND), (R * 0.93, BUND, 0.01), (R * 0.955, BUND + 0.02, 0.01), (R * 0.955, BUND + 0.055), (0, BUND + 0.055)]), tone=STAAL)
    sweep(m, ringbane((0, KANT, 0), R, 56 if F.DETALJE == 1 else 60, 'y'), 0.048, 8, STAAL, True, (0, 1, 0))
    for s in (-1, 1):
        # Et håndtag: en bøjle af stål med et greb af sort bakelit
        yy = KANT - 0.22
        sweep(m, [(s * (R - 0.03), yy, -0.30), (s * (R + 0.16), yy, -0.30), (s * (R + 0.30), yy + 0.01, -0.25), (s * (R + 0.36), yy + 0.015, -0.14)], 0.042, 7, STAAL, False, (0, 1, 0))
        sweep(m, [(s * (R - 0.03), yy, 0.30), (s * (R + 0.16), yy, 0.30), (s * (R + 0.30), yy + 0.01, 0.25), (s * (R + 0.36), yy + 0.015, 0.14)], 0.042, 7, STAAL, False, (0, 1, 0))
        sweep(l, [(s * (R + 0.335), yy + 0.012, z) for z in (-0.205, -0.17, -0.08, 0.0, 0.08, 0.17, 0.205)], lambda q: (0.052 + 0.022 * math.sin(math.pi * q), 0.060 + 0.024 * math.sin(math.pi * q)), 10, BAKELIT, False, (0, 1, 0))

    # Låget (gruppen flyttes): en hvælving med en rullet kant og en knop. Kanten er R + 0,07, så det passer på gryden
    l, m = par_af('laag')
    HR = (R + 0.05) / math.sin(0.47)
    k = 8 if F.DETALJE == 1 else 5
    bue = [(HR * math.sin(0.47 * i / k), HR * (math.cos(0.47 * i / k) - math.cos(0.47)) + 0.02) for i in range(k + 1)]
    m.drejet(bue[:-1] + rund([(R + 0.02, 0.035), (R + 0.075, 0.028, 0.012), (R + 0.085, 0.0, 0.015), (R + 0.07, -0.028, 0.012), (R - 0.02, -0.026, 0.008), (R - 0.04, 0.0)]) + [(x * 0.985, y - 0.03) for x, y in bue[-3:0:-1]] + [(0, bue[0][1] - 0.03)], tone=BLAAT_STAAL, n=60 if F.DETALJE == 1 else 72)
    top = bue[0][1]
    m.drejet(rund([(0.15, top - 0.02), (0.15, top + 0.015, 0.008), (0.075, top + 0.03, 0.01), (0.07, top + 0.06), (0, top + 0.06)]), tone=STAAL)
    l.drejet(rund([(0, top + 0.045), (0.11, top + 0.045, 0.015), (0.185, top + 0.10, 0.03), (0.20, top + 0.15, 0.03), (0.16, top + 0.205, 0.03), (0, top + 0.215)]), tone=BAKELIT)

    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    for navn, (l, m) in par.items():
        for ende, form, mat in (('lak', l, lak_), ('metal', m, metal_)):
            if form.v:
                O[f'{navn}_{ende}'] = form.mesh(f'{navn}_{ende}', mat)
    return O


# Hvor delene står, når udsynet bages: (sted, drejning om y, størrelse). Værktøjerne og låget hænger frit i luften
STED = {'luftring': ((0, RING_Y, 0), 0, 1), 'hane': HANE, 'greb': ((HANE[0][0], HANE[0][1] + 0.38 * 1.5, HANE[0][2]), HANE[1], 1.5)}
SAMMEN = (('stearin', 'stage'), ('braender', 'luftring', 'slange', 'hane', 'greb'), ('plade', 'gryde'))
FRI = ('pind', 'skaal', 'skaft', 'slukker', 'laag')  # … uden bordet under sig
navn_af = lambda n: n.rsplit('_', 1)[0]


def stil(O):
    for n, o in O.items():
        if n != 'bord':
            p, v, s = STED.get(navn_af(n), ((0, 0, 0), 0, 1))
            o.location = P(*p)
            o.rotation_euler = (0, 0, v)
            o.scale = (s, s, s)


def del_lys():
    """Rummets bløde lys på det tomme bord (lys.webp): et køligt vindue og et varmt skær. Lampen er slukket, for flammen er lampen."""
    B, H_ = 780, 360
    tom()
    O = lav_dele()
    for n, o in O.items():
        o.hide_render = n != 'bord'
    O['bord'].location = P(0, -Y, 0)
    sæt_rum({'pos': (-6.0, 14.0, 6.0), 'mod': (0, 0, -1.5), 'vinkel': 0.7, 'r': 0.6, 'styrke': 0.0})
    sc = bpy.context.scene
    for q in sc.objects:
        if q.type == 'MESH' and q is not O['bord']:
            q.visible_camera = False
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], MIDT, 14.5)
    O['bord'].data.materials[0] = todelt((0.075, 0.034, 0.015, 1))
    a = np.maximum(udjævn(gengiv('I', B, H_, 128, 4), 7), 1e-4)
    print('  rummets lys på bordet, middel:', a.reshape(-1, 3).mean(0).round(4), 'højst:', np.percentile(a, 99.5).round(4), 'mindst:', np.percentile(a, 0.5).round(4))
    gem(HER, 'lys', srgb(a / LYS_BORD), 92, (256, 118), (128, 59))


LYS_BORD = 0.05  # lysets tal er delt med det (LYS_BORD i bord-blender.js)


def uden_skjulte(o, ao):
    """Punkter, der ligger inde i en anden form (fodens under knasten og knastens under lakken), har udsynet 0, og det gør trekanterne ud til
    dem mørke og takkede. De får i stedet det, naboerne har."""
    k = np.zeros(len(o.data.edges) * 2, np.int32)
    o.data.edges.foreach_get('vertices', k)
    k = np.concatenate([k.reshape(-1, 2), k.reshape(-1, 2)[:, ::-1]])
    ao, set_ = ao.copy(), ao > 0.06
    while True:
        q = k[~set_[k[:, 0]] & set_[k[:, 1]]]
        if not len(q):
            return ao
        sum_, antal = np.zeros(len(ao)), np.zeros(len(ao))
        np.add.at(sum_, q[:, 0], ao[q[:, 1]])
        np.add.at(antal, q[:, 0], 1)
        ny = antal > 0
        ao[ny] = sum_[ny] / antal[ny]
        set_ |= ny


def del_model():
    """ildbord.glb og den lettere ildbord-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'ildbord-lille'), (1.0, 'ildbord')):
        tom()
        O = lav_dele()
        stil(O)
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 2.2
        ud = {}
        for n, o in O.items():
            if n == 'bord':
                continue
            t = navn_af(n)
            venner = next((s for s in SAMMEN if t in s), (t,))
            for m, q in O.items():
                q.hide_render = not (navn_af(m) in venner or (m == 'bord' and t not in FRI))
            ao = bag_punkter(o, 'AO', 160).mean(-1)
            if n == 'braender_lak':
                ao = uden_skjulte(o, ao)
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
            if F.DETALJE == 1:
                no = np.zeros(len(o.data.vertices) * 3, np.float32)
                o.data.vertices.foreach_get('normal', no)
                no = no.reshape(-1, 3)
                s = lambda vil: f'{ao[vil].mean():.2f}' if vil.any() else '-'
                print(f'  {n:16} {len(ao):5} punkter, udsyn op {s(no[:, 2] > 0.7)} ned {s(no[:, 2] < -0.7)} side {s(abs(no[:, 2]) < 0.3)}')
        for o in O.values():
            o.scale = (1, 1, 1)
        gem_glb(O, ud, ('bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
