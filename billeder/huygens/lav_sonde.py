# Huygens-sonden fra Blender (docs/kode/maaner-huygens.md) til js/maaner/huygens-blender.js: modulet, der landede, varmeskjoldet, bagdækslet
# og den gyldne folie. Alt er tegnet her efter kilderne i KILDER.md: ingen færdige modeller. Det fælles står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_sonde.py model [--hurtig]
#
# Målene: 1 er modulets radius (0,65 m), y er op, og origo er det samme som i nedtur.js. Til sidst ganges alt med R (huygens.r i nedtur.js).
# Bunden er i y = -0,43 (BUND i nedtur.js). Solen, disen og lampen regnes i browseren. Her bages kun udsynet (AO) i hvert punkt.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *
from blender_faelles import Form as FormF

R = 0.35  # huygens.r i js/maaner/nedtur.js
RUNDT = 72  # punkter rundt om de store former (44 på tabletten)
G = math.radians

# ---------- Farver (metallets tone eller lakkens farve, lineært) ----------
PLADE = (0.80, 0.64, 0.36)  # toppladen: lyst, gyldent aluminium (ESA's foto af den rigtige sonde)
KEGLE = (0.60, 0.47, 0.27)  # siderne er mørkere
KUPPEL = (0.66, 0.54, 0.33)
RIBBE = (0.50, 0.38, 0.21)
SOELV = (0.80, 0.81, 0.83)
BESLAG = (0.62, 0.56, 0.44)
SORT = (0.012, 0.012, 0.014)
MOERK = (0.045, 0.036, 0.030)
TAPE = (0.62, 0.43, 0.10)
STOF = (0.42, 0.33, 0.20)
FLISER = ((0.20, 0.105, 0.060), (0.235, 0.135, 0.075), (0.175, 0.090, 0.055), (0.215, 0.115, 0.070))
FUGE = (0.045, 0.028, 0.020)
INDER = (0.33, 0.24, 0.14)
DAEKSEL = (0.29, 0.215, 0.135)
FOLIE = (0.94, 0.56, 0.15)
HVID = (0.72, 0.72, 0.70)


class Form(FormF):
    def skal(self, profil, toner, n=RUNDT):
        """Et drejet stykke med sin egen tone i hvert punkt af profilen."""
        i0 = len(self.v)
        self.drejet(profil, n)
        for i in range(i0, len(self.t)):
            self.t[i] = toner[(i - i0) % len(profil)]
        return self

    def roer(self, punkter, r, n=6, tone=SOELV):
        """Et rør gennem punkterne (kabler og bomme)."""
        n = n if F.DETALJE == 1 else max(4, n - 2)
        p = [np.array(q, float) for q in punkter]
        v, f = [], []
        for i, q in enumerate(p):
            d = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]
            d /= np.linalg.norm(d)
            a = np.cross(d, (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0))
            a /= np.linalg.norm(a)
            b = np.cross(d, a)
            for k in range(n):
                w = 2 * math.pi * k / n
                v.append(tuple(q + r * (math.cos(w) * a + math.sin(w) * b)))
        for i in range(len(p) - 1):
            for k in range(n):
                f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
        f += [tuple(range(n))[::-1], tuple((len(p) - 1) * n + k for k in range(n))]
        return self.til(v, f, tone)

    def mesh(self, *a, **k):
        self.v = [tuple(q * R for q in p) for p in self.v]
        return super().mesh(*a, **k)


def ved(vinkel, radius, y, haeld=0.0, vrid=0.0):
    """Et sted på sonden. I tingens egne koordinater er x udad, y op og z langs kanten. haeld: vip om z. vrid: drej om x."""
    ch, sh, cv, sv = math.cos(G(haeld)), math.sin(G(haeld)), math.cos(G(vrid)), math.sin(G(vrid))
    ca, sa = math.cos(G(vinkel)), math.sin(G(vinkel))

    def lav(x, yy, z):
        yy, z = yy * cv - z * sv, yy * sv + z * cv
        x, yy = x * ch - yy * sh, x * sh + yy * ch
        x += radius
        return (x * ca - z * sa, y + yy, x * sa + z * ca)
    return lav


# ---------- Modulets form ----------
KR = 1.457  # kuplens radius: bunden i -0,43 og 0,97 bred ved ringen
kuppel_y = lambda r: -0.43 + KR - math.sqrt(KR * KR - r * r)
KEGLE_NED, KEGLE_OP = (0.985, 0.13), (0.865, 0.545)
TOP = 0.565  # toppladens højde
# Pladserne rundt om er set nedefra på vindtunnel-modellen (KILDER.md) og spejlet, så de passer ovenfra
SEPS = (175, 55, -65)
RADAR = (135, 40, -35, -128)
BOMME = (85, -85)
STUB = 200
DISR = 12  # kameraet og lampen. Plads: ESA siger kun "i ringens kant"
LINER = (90, 210, 330)  # de tre beslag til faldskærmens liner: også i huygens-blender.js
RIBBER = [0, 7, 14, 21, 28, 35, 52, 60, 80, 100, 108, 116, 124, 140, 148, 166, 186, 193, 200, 207, 214, 221, 238, 246, 264, 282, 289, 296, 303, 320, 328, 344]


def lav_modul(lak_, metal_):
    m, l, b = Form(), Form(), Form()
    # Skallen: kuplen, ringen, keglen og toppladen i ét lukket stykke
    p, t = [], []
    for r in (0, 0.3, 0.55, 0.75, 0.88, 0.955):
        p.append((r, kuppel_y(r))); t.append(KUPPEL)
    for q in ((0.985, -0.065), (1.0, -0.05), (1.0, -0.005), (1.028, 0.0), (1.028, 0.022), (1.0, 0.027), (1.0, 0.095), (1.022, 0.10), (1.022, 0.118), (0.988, 0.123)):
        p.append(q); t.append(BESLAG if q[0] > 1.01 else KUPPEL)
    for k in range(5):
        a = k / 4
        p.append(tuple((1 - a) * np.array(KEGLE_NED) + a * np.array(KEGLE_OP))); t.append(KEGLE)
    for q in ((0.882, 0.550), (0.882, 0.578), (0.835, 0.582), (0.832, TOP)):
        p.append(q); t.append(PLADE)
    for r in (0.72, 0.6, 0.48, 0.36, 0.24, 0.12, 0):
        p.append((r, TOP)); t.append(PLADE)
    m.skal(p, t)
    # Ribberne på siden og rækkerne af nitter
    vip = math.degrees(math.atan2(KEGLE_NED[0] - KEGLE_OP[0], KEGLE_OP[1] - KEGLE_NED[1]))
    L = math.dist(KEGLE_NED, KEGLE_OP)
    midt = np.add(KEGLE_NED, KEGLE_OP) / 2
    for v in RIBBER:
        m.kasse((0.026, L * 0.97, 0.012), (0.012, 0, 0), 0, tone=RIBBE, lav=ved(v, midt[0], midt[1], vip))
    if F.DETALJE == 1:
        def nitte(v, a):
            s = ved(v, *((1 - a) * np.array(KEGLE_NED) + a * np.array(KEGLE_OP)), vip)
            q = 0.0105
            m.til([(0, -q, -q), (0, q, -q), (0, q, q), (0, -q, q), (0.0075, 0, 0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], SOELV, lav=s)
        for v in RIBBER:
            for k in range(9):
                nitte(v + 1.9, 0.08 + 0.84 * k / 8)
        for k in range(90):
            for a in (0.035, 0.965):
                nitte(k * 4 + 2, a)
    # 36 små vinger i kuplens kant: skrå, så luften drejer sonden
    for k in range(36):
        m.kasse((0.085, 0.062, 0.008), (0.012, -0.012, 0), 0, tone=BESLAG, lav=ved(k * 10 + 5, 0.93, kuppel_y(0.93), -38, 24))
    # De tre mekanismer, der holdt sonden fast på Cassini og skjoldene
    for v in SEPS:
        s = ved(v, 1.0, 0.04)
        m.kasse((0.03, 0.17, 0.26), (0.015, 0, 0), 0.008, tone=BESLAG, lav=s)
        m.kasse((0.11, 0.10, 0.15), (0.08, 0.0, 0), 0.012, tone=BESLAG, lav=s)
        m.kasse((0.07, 0.17, 0.05), (0.15, 0.03, -0.045), 0.008, tone=SOELV, lav=s)
        m.kasse((0.07, 0.17, 0.05), (0.15, 0.03, 0.045), 0.008, tone=SOELV, lav=s)
        m.drejet(rund([(0, -0.075), (0.026, -0.075, 0.006), (0.026, 0.075, 0.006), (0, 0.075)]), 10, (0, 0, 0), 'z', SOELV, tag=lambda x, y, z, s=s: s(x + 0.155, y + 0.075, z))
        l.kasse((0.05, 0.05, 0.07), (0.10, 0.075, 0), 0.006, tone=MOERK, lav=s)
    # Radarens fire antenner: skrå plader på et kileformet beslag
    for v in RADAR:
        s = ved(v, 1.0, 0.0)
        k = [(0, 0.075, -0.10), (0, 0.075, 0.10), (0, -0.05, 0.10), (0, -0.05, -0.10), (0.21, -0.035, -0.10), (0.21, -0.035, 0.10), (0.21, -0.05, 0.10), (0.21, -0.05, -0.10)]
        m.til(k, [(0, 1, 5, 4), (3, 7, 6, 2), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (0, 3, 2, 1)], BESLAG, lav=s)
        l.kasse((0.17, 0.010, 0.17), (0.115, -0.055, 0), 0, tone=MOERK, lav=s)
    # Følerne på en kort arm (temperatur og tryk) og kameraets hoved med vindue og lampe
    s = ved(STUB, 1.0, 0.04)
    m.kasse((0.012, 0.11, 0.13), (0.006, 0, 0), 0, tone=SOELV, lav=s)
    m.roer([s(0, 0, 0), s(0.22, -0.02, 0)], 0.022, 8)
    m.roer([s(0.21, -0.02, -0.10), s(0.21, -0.02, 0.10)], 0.014, 8)
    s = ved(DISR, 1.0, 0.02)
    m.kasse((0.13, 0.15, 0.17), (0.06, 0, 0), 0.014, tone=SOELV, lav=s)
    l.kasse((0.012, 0.085, 0.10), (0.127, 0.015, 0), 0.004, tone=SORT, lav=s)
    m.drejet(rund([(0, -0.03), (0.030, -0.03, 0.006), (0.030, 0.02), (0, 0.02)]), 12, (0, 0, 0), 'y', SOELV, tag=lambda x, y, z: s(x + 0.085, y - 0.075, z))

    # Toppladen: kassen til faldskærmene (åben, for skærmen er ude), dåsen med den lille faldskærm, antennerne og kablerne
    a, bx, bz, h, w = 13, 0.68, 0.31, 0.175, 0.014
    c, sn = math.cos(G(a)), math.sin(G(a))
    kasse = lambda x, y, z: (0.10 + x * c - z * sn, TOP + y, -0.47 + x * sn + z * c)
    for maal, pos in (((bx, h, w), (0, h / 2, -bz / 2)), ((bx, h, w), (0, h / 2, bz / 2)), ((w, h, bz), (-bx / 2, h / 2, 0)), ((w, h, bz), (bx / 2, h / 2, 0))):
        m.kasse(maal, pos, 0.003, 1, tone=SOELV, lav=kasse)
    for sx in (-1, 0, 1):
        for sz in (-1, 1):
            m.kasse((0.03, h * 1.02, 0.008), (sx * bx * 0.36, h / 2, sz * (bz / 2 + 0.010)), 0, tone=BESLAG, lav=kasse)
    nx, nz = (12, 7) if F.DETALJE == 1 else (8, 5)
    tal = np.random.default_rng(7)
    v = [((i / (nx - 1) - 0.5) * (bx - w), h * (0.60 + 0.24 * tal.random() - (0.12 if j in (0, nz - 1) or i in (0, nx - 1) else 0)), (j / (nz - 1) - 0.5) * (bz - w)) for i in range(nx) for j in range(nz)]
    l.til(v, [(i * nz + j, i * nz + j + 1, (i + 1) * nz + j + 1, (i + 1) * nz + j) for i in range(nx - 1) for j in range(nz - 1)], STOF, lav=kasse)
    m.drejet(rund([(0, 0), (0.150, 0), (0.150, 0.022, 0.006), (0.128, 0.026), (0.128, 0.150, 0.010), (0.136, 0.155), (0.136, 0.175, 0.006), (0, 0.175)]), 28, (-0.03, TOP, -0.13), tone=SOELV)
    for x, z in ((-0.52, -0.02), (0.36, 0.26)):
        m.kasse((0.17, 0.018, 0.13), (x, TOP + 0.009, z), 0.004, 1, tone=BESLAG)
        l.drejet(rund([(0, 0.018), (0.050, 0.018), (0.047, 0.05), (0.030, 0.225, 0.012), (0, 0.23)]), 16, (x, TOP, z), tone=SORT)
    for x, z in ((-0.23, -0.30), (-0.25, -0.22), (-0.22, -0.14)):
        m.drejet(rund([(0, 0), (0.026, 0), (0.026, 0.075, 0.006), (0, 0.075)]), 10, (x, TOP, z), tone=(0.55, 0.30, 0.16))
    # Kabelbakken på tværs og kablerne til beslagene
    d = np.array((-0.36, 0.66)) - np.array((0.03, 0.02))
    v0 = math.degrees(math.atan2(d[1], d[0]))
    l.kasse((np.linalg.norm(d), 0.016, 0.085), (0, 0.008, 0), 0.004, 1, tone=TAPE, lav=lambda x, y, z: (-0.165 + x * math.cos(G(v0)) - z * math.sin(G(v0)), TOP + y, 0.34 + x * math.sin(G(v0)) + z * math.cos(G(v0))))
    y = TOP + 0.014
    for k in (((0.07, y, -0.05), (0.30, y, 0.05), (0.52, y, 0.02), (0.66, y, -0.20)), ((-0.12, y, 0.02), (-0.34, y, 0.24), (-0.52, y, 0.40), (-0.60, y, 0.30)), ((0.36, y, 0.34), (0.22, y, 0.50), (0.06, y, 0.68))):
        l.roer(k, 0.013, 6, TAPE)
    # De tre beslag, faldskærmens liner sad i, og den sammenfoldede sølvfolie om linerne
    for v in LINER:
        s = ved(v, 0.755, TOP)
        m.drejet(rund([(0, 0), (0.052, 0), (0.030, 0.045, 0.01), (0.026, 0.085, 0.006), (0, 0.09)]), 12, s(0, 0, 0), tone=SOELV)
        m.roer([s(0.035 * math.cos(q), 0.105 + 0.03 * math.sin(q), 0) for q in np.linspace(0, 2 * math.pi, 9)], 0.008, 5)
        m.roer([ved(v + q, 0.765 - 0.02 * (i % 2), TOP + 0.020)(0, 0, 0) for i, q in enumerate((5, 10, 15, 20, 25, 30))], 0.024, 6, SOELV)
    # HASI's to bomme, foldet ud. De ligger i deres eget net, for de ses kun uden skjoldet
    for v in BOMME:
        s = ved(v, 1.0, 0.075, -4)
        b.kasse((0.05, 0.08, 0.07), (0.02, 0, 0), 0.006, tone=BESLAG, lav=s)
        b.roer([s(0, 0, 0), s(0.50, 0, 0)], 0.013, 6)
        b.roer([s(0.24, 0.052 * math.cos(q), 0.052 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 13)], 0.006, 4)
        b.roer([s(0.44, 0.075 * math.cos(q), 0.075 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 13)], 0.006, 4)
        b.drejet([(0, -0.004), (0.045, -0.004), (0.045, 0.004), (0, 0.004)], 12, (0, 0, 0), 'x', BESLAG, tag=lambda x, y, z, s=s: s(x + 0.34, y, z))
    return {'modul_metal': m.mesh('modul_metal', metal_), 'modul_lak': l.mesh('modul_lak', lak_), 'bomme_metal': b.mesh('bomme_metal', metal_)}


# ---------- Skjoldet, dækslet og folien ----------
SR, NR = 1.35 / 0.65, 1.25 / 0.65  # skjoldets radius (2,7 m bredt) og næsens radius (1,25 m), 60 grader fra midterlinjen
NAESE = -0.62
KNAEK = NR * math.sin(G(30))  # her går kuglen over i keglen


def skjold_y(r, ud=0.0):
    """Skjoldets yderside. ud: så langt uden for den (nedad og udad)."""
    n = NR + ud
    k = n * math.sin(G(30))
    y0 = NAESE - ud + n
    return y0 - math.sqrt(n * n - r * r) if r <= k else y0 - n * math.cos(G(30)) + (r - k) / math.tan(G(60))


DAEKSEL_PROFIL = [(1.40, -0.02), (1.40, 0.24), (1.36, 0.29), (0.96, 0.76), (0.90, 0.80), (0.46, 1.0), (0.38, 1.02), (0.20, 1.045), (0.19, 1.06), (0, 1.065)]


def ringe(n):
    return [KNAEK * k / 4 for k in range(5)] + [KNAEK + (SR - KNAEK) * k / n for k in range(1, n + 1)]


def lav_skjold(lak_, metal_):
    l, d, f, w = Form(), Form(), Form(), Form()
    ud = [(r, skjold_y(r)) for r in ringe(4)]
    ind = [(r - 0.03 if r > KNAEK else r, skjold_y(r) + 0.085) for r in ringe(4)][::-1]
    kant = [(SR + 0.012, ud[-1][1] + 0.03), (SR - 0.01, ud[-1][1] + 0.075)]
    l.skal(ud + kant + ind, [FUGE] * len(ud) + [FLISER[0]] * 2 + [INDER] * len(ind))
    # Fliserne: fem ringe. Antallet er tegnet, for kilderne siger kun "fliser"
    tal = np.random.default_rng(3)
    graens = [0.0, 0.42, 0.84, 1.26, 1.67, SR + 0.004]
    for i in range(5):
        a, b = graens[i] + 0.006, graens[i + 1] - 0.006
        n = (6, 14, 22, 30, 38)[i]
        for k in range(n):
            tone = tuple(np.array(FLISER[(k + i) % 4]) * (0.86 + 0.28 * tal.random()))
            luft = 0.006 / max((a + b) / 2, 0.2)
            v0, v1 = 2 * math.pi * (k + 0.5 * (i % 2)) / n + luft, 2 * math.pi * (k + 1 + 0.5 * (i % 2)) / n - luft
            pt = [(r * math.cos(v), skjold_y(r, 0.007), r * math.sin(v)) for r in (a, (a + b) / 2, b) for v in (v0, (v0 + v1) / 2, v1)]
            l.til(pt, [(j * 3 + q, j * 3 + q + 3, j * 3 + q + 4, j * 3 + q + 1) for j in range(2) for q in range(2)], tone)
    # Dækslet: en tynd skal af aluminium med lem og et rundt stykke i midten, som den første faldskærm blev skudt ud igennem
    p = [(r, y) for r, y in DAEKSEL_PROFIL]
    d.skal(p + [(r * 0.97, y - 0.02) for r, y in p[:-1]][::-1], [DAEKSEL] * (len(p) - 2) + [tuple(0.8 * q for q in DAEKSEL)] * 2 + [INDER] * (len(p) - 1))
    # Folien ligger uden på det hele. Krøllerne laves i browseren. Vinduet forrest er hvidt (0,17 m²: 0,233 m i radius)
    vr = math.sqrt(0.17 / math.pi) / 0.65
    rr = [vr, 0.6] + ringe(5)[4:]
    yder = [(r, skjold_y(r, 0.022)) for r in rr] + [(SR + 0.035, skjold_y(SR) + 0.05), (SR - 0.02, skjold_y(SR) + 0.105), (1.43, 0.03)]
    lue = [(1.43, 0.25), (1.385, 0.31), (0.98, 0.785), (0.91, 0.825), (0.47, 1.025), (0.21, 1.07), (0, 1.09)]
    # (delt i flere ringe, så punkternes udsyn bliver blødt)
    f.skal(yder + lue, [FOLIE] * (len(yder) + len(lue)))
    w.skal([(0, skjold_y(0, 0.026)), (vr * 0.6, skjold_y(vr * 0.6, 0.026)), (vr + 0.012, skjold_y(vr, 0.027))], [HVID] * 3, 36)
    return {'skjold_lak': l.mesh('skjold_lak', lak_, ret=False), 'daeksel_lak': d.mesh('daeksel_lak', lak_), 'folie_metal': f.mesh('folie_metal', metal_, glat=60), 'vindue_lak': w.mesh('vindue_lak', lak_, ret=False)}


GRUPPER = (('modul_metal', 'modul_lak', 'bomme_metal'), ('skjold_lak',), ('daeksel_lak',), ('folie_metal', 'vindue_lak'))


def del_model():
    """huygens.glb og den lettere huygens-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.6, 'huygens-lille'), (1.0, 'huygens')):
        tom()
        la, me = lak('lak', 0.6), metal('metal', 0.35)
        O = {**lav_modul(la, me), **lav_skjold(la, me)}
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 0.16
        ud = {}
        for g in GRUPPER:
            for n, o in O.items():
                o.hide_render = n not in g
            for n in g:
                ao = bag_punkter(O[n], 'AO', 160).mean(-1)
                ud[n] = np.concatenate([punkt_tone(O[n]), ao[:, None]], 1)
                print(f'  {n}: {len(ao)} punkter, udsyn {ao.min():.2f}-{ao.max():.2f}, middel {ao.mean():.2f}')
        gem_glb(O, ud, (), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({'model': del_model}, ('model',))
