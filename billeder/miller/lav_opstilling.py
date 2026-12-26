# Bordet, stativet og apparaterne om Millers glas (docs/drejebog-miller.md, PR 2) til js/liv/opstilling-blender.js: bordpladen, stativet med to
# klemmer, varmen under den lille kolbe, apparatet, der laver gnisten, ledningerne, køleslangerne, hanen og elektrodernes holdere.
# Glasset, vandet, dampen og gnisten er kodens (js/liv/opstilling.js). Alt er lavet her: ingen færdige modeller eller billeder.
# Træet og rummet er Ørsteds bords (billeder/strom/trae*.webp og rum*.webp). Det fælles står i ../blender_faelles.py, og de små hjælpere
# er lysbordets (../lys/lav_lysbord.py) og ildbordets (../ild/lav_ildbord.py).
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_opstilling.py alt [--hurtig]
# Dele: lys (lampens og rummets lys på bordet, med skyggerne fra apparaterne), model (formerne med tone og udsyn i hvert punkt).
#
# Målene skrives i CENTIMETER med midten af den store kolbe i (0, 0, 0), som i js/liv/opstilling.js: x til højre, y op, z mod kameraet.
# Filen er i scenens enheder (S pr. cm), så de runde kanter får det rigtige antal punkter. Vi ved ikke, hvordan Millers bord så ud.
# Tingene er almindelige ting fra et laboratorium og ligner med vilje ikke et bestemt mærke.
#
# Lyset: Intet flytter sig, så lampens lys på bordet er bagt med skyggerne. På tingene regnes lampen i browseren, og her bages kun udsynet (AO).
# Gnistens og varmens lys regnes også i browseren, for de tændes og slukkes.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HER), os.path.join(os.path.dirname(HER), 'lys'), os.path.join(os.path.dirname(HER), 'ild')]
import blender_faelles as F
from blender_faelles import *
from lav_lysbord import Form, rund
from lav_ildbord import sweep, uden_skjulte, fl

# ---------- Mål i cm (de samme tal står i js/liv/opstilling.js) ----------
S = 3 / 10.6
LILLE = (-18, -32.5)  # den lille kolbes midte (radius 4,92)
BUND = -43  # bordets overside
BORD = (54, 1.8, 24)
MIDT = (-7, 2)  # bordets midte (x, z)
STANG = (-12.6, -6)  # stativets stang (x, z)
SPOLE = (13.4, -3)  # apparatet, der laver gnisten (x, z)
TRAE_V = 0.75  # så meget af træets billede bruges på tværs (tre hele planker). Står også i opstilling-blender.js

JERNLAK = (0.050, 0.066, 0.076)
MUFFE = (0.095, 0.115, 0.135)
KORK = (0.40, 0.235, 0.11)
KAPPE = (0.120, 0.142, 0.168)  # varmens kasse: lys, hamret lak
VAEV = (0.62, 0.57, 0.48)  # glasvævet, kolben hviler i
GUMMI = (0.225, 0.088, 0.042)  # køleslangerne: gult gummi
LEDNING = (0.26, 0.030, 0.018)
SORT = (0.020, 0.021, 0.025)
BAKELIT = (0.034, 0.030, 0.032)
PORCELAEN = (0.46, 0.43, 0.38)
MATGLAS = (0.17, 0.245, 0.34)
KOLD = (0.55, 0.67, 0.87)  # stål, der står lodret
GULD = (0.82, 0.77, 0.35)  # messing, der mest spejler væggene


class Cm(Form):
    """Former med mål i cm. drejet: profilen [(radius, højde, runding)], og langs = (fra, til) lægger den langs en skrå linje."""

    def drejet(self, profil, pos=(0, 0, 0), akse='y', tone=(1, 1, 1), tand=None, langs=None, n=0):
        p = rund([tuple(q * S for q in x) for x in profil])
        n = n or 38 * math.sqrt(max(q[0] for q in p)) / (F.DETALJE * (1 if F.DETALJE == 1 else 1.12))
        tag = lambda *q: q
        if langs:
            a, b = (np.array(q, float) for q in langs)
            d = (b - a) / np.linalg.norm(b - a)
            u = np.cross(d, (0, 0, 1))
            u = u / np.linalg.norm(u)
            w = np.cross(u, d)
            tag = lambda x, y, z: tuple(u * x + d * y + w * z)
            pos, akse = a, 'y'
        return super().drejet(p, tuple(q * S for q in pos), akse, tone, tand, tag=tag, n=n)

    def kasse(self, maal, pos, fas=0.15, trin=2, tone=(1, 1, 1), drej=0.0, **k):
        """drej: om y-aksen"""
        c, s = math.cos(drej), math.sin(drej)
        px, py, pz = (q * S for q in pos)
        lav = (lambda x, y, z: (px + x * c + z * s, py + y, pz - x * s + z * c)) if 'uv' not in k else None
        return super().kasse(tuple(q * S for q in maal), (0, 0, 0) if lav else (px, py, pz), fas * S, trin, tone=tone, lav=lav, **k)

    def roer(self, punkter, r, n=8, tone=(1, 1, 1), glat=0, lukket=False, ned=(0, 1, 0)):
        """Et rør gennem punkterne. glat: så mange stykker mellem to punkter (en blød kurve). r: tal eller (halv højde, halv tykkelse)"""
        p = [np.array(q, float) for q in punkter]
        if glat:
            glat = max(2, round(glat * (1 if F.DETALJE == 1 else 0.6)))
            q = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]
            p = [0.5 * (2 * q[i] + (q[i + 1] - q[i - 1]) * t + (2 * q[i - 1] - 5 * q[i] + 4 * q[i + 1] - q[i + 2]) * t * t + (3 * q[i] - q[i - 1] - 3 * q[i + 1] + q[i + 2]) * t ** 3)
                 for i in range(1, len(q) - 2) for t in np.arange(glat) / glat] + [p[-1]]
        if isinstance(r, tuple):
            sweep(self, [tuple(q * S) for q in p], lambda _: (r[0] * S, r[1] * S), n, tone, lukket, ned)
            return self
        # Et rundt rør: Ringen følger banen uden at dreje om sig selv, så det også går lodret og ind i billedet
        n, k = fl(n), len(p)
        a = [p[min(i + 1, k - 1)] - p[max(i - 1, 0)] for i in range(k)]
        a = [q / np.linalg.norm(q) for q in a]
        u = np.cross(a[0], (0.31, 0.2, 0.93))
        v, f = [], []
        for i in range(k):
            u = u - a[i] * (u @ a[i])
            u = u / np.linalg.norm(u)
            t = np.cross(a[i], u)
            v += [tuple((p[i] + r * (u * math.cos(w) + t * math.sin(w))) * S) for w in (2 * math.pi * j / n for j in range(n))]
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
        f += [tuple(range(n)), tuple((k - 1) * n + j for j in reversed(range(n)))]
        return self.til(v, f, tone)


def vingemoetrik(m, fra, til, tone=STAAL):
    """En skrue med to vinger for enden."""
    a, b = np.array(fra, float), np.array(til, float)
    d = (b - a) / np.linalg.norm(b - a)
    m.drejet([(0.17, 0), (0.17, np.linalg.norm(b - a)), (0.34, np.linalg.norm(b - a), 0.05), (0.34, np.linalg.norm(b - a) + 0.45, 0.08), (0, np.linalg.norm(b - a) + 0.5)], tone=tone, langs=(a, b))
    v = np.cross(d, (0, 1, 0))
    v = v / np.linalg.norm(v) if np.linalg.norm(v) > 0.1 else np.array((1.0, 0, 0))
    c = b + d * 0.3
    for s in (-1, 1):
        m.roer([c + v * s * 0.2, c + v * s * 0.6 + d * 0.15, c + v * s * 0.95 + d * 0.35], (0.30, 0.09), 6, tone, ned=tuple(d))


def klemme(l, m, x, y, r):
    """En klemme fra stangen til glasset i (x, y, 0) med radius r: muffen på stangen, armen og to kæber med kork indeni."""
    sx, sz = STANG
    d = np.array((x - sx, 0, -sz), float)
    lang = np.linalg.norm(d)
    d = d / lang
    drej = -math.atan2(d[2], d[0])
    side = np.array((-d[2], 0, d[0]))
    p0 = np.array((sx, y, sz), float)
    # Muffen: en støbt klods om stangen og en om armen
    l.kasse((2.1, 2.5, 1.9), tuple(p0), 0.35, 2, MUFFE, drej)
    l.kasse((1.5, 1.7, 1.7), tuple(p0 + d * 1.5), 0.3, 2, MUFFE, drej)
    vingemoetrik(m, p0 - d * 0.8, p0 - d * 2.0)
    vingemoetrik(m, p0 + d * 1.5 + np.array((0, 0.7, 0)), p0 + d * 1.5 + np.array((0, 1.7, 0)))
    c = np.array((x, y, 0), float)
    bag = c - d * (r + 1.35)  # hængslet
    m.drejet([(0.42, 0), (0.42, np.linalg.norm(bag - p0) - 1.2), (0, np.linalg.norm(bag - p0) - 1.2)], tone=STAAL, langs=(p0 + d * 1.2, bag))
    l.kasse((1.3, 1.35, 1.25), tuple(bag + d * 0.15), 0.22, 2, MUFFE, drej)
    # Kæberne: to buer om glasset, åbne foran, så man kan se det
    for s in (-1, 1):
        bue = lambda rr, a0, a1, n: [c + rr * (-d * math.cos(a) + side * s * math.sin(a)) for a in np.linspace(a0, a1, fl(n) + 1)]
        l.roer([bag + d * 0.35 + side * s * 0.25] + bue(r + 0.72, 0.42, 2.35, 10), (0.62, 0.20), 8, MUFFE)
        l.roer(bue(r + 0.30, 0.35, 2.25, 9), (0.54, 0.25), 6, KORK)
    vingemoetrik(m, bag + side * 0.5, bag + side * 1.5)


def slange(l, punkter, r, tone, glat=5, n=10):
    """En slange eller ledning. Tabletten får næsten lige så mange kanter rundt om (med færre bliver den kantet)."""
    l.roer(punkter, r, n if F.DETALJE == 1 else round(n * 0.8 / 0.6), tone, glat)


def lav_dele():
    O = {}
    l, m, v = Cm(), Cm(), Cm()  # lak, metal og det, der gløder
    B = BUND
    b, h, d = BORD

    def bord_uv(x, y, z):
        x, y, z = x / S - MIDT[0], y / S, z / S - MIDT[1]
        ned = max(0.0, B - y)
        if d / 2 - abs(z) < 0.35 and ned > 0:
            z = math.copysign(d / 2 - 0.05 - ned, z)
        elif b / 2 - abs(x) < 0.35 and ned > 0:
            x = math.copysign(b / 2 - 0.05 - ned, x)
        return (x / b + 0.5, 1 - TRAE_V * (0.5 + z / d))
    O['bord'] = Cm().kasse(BORD, (MIDT[0], B - h / 2, MIDT[1]), 0.3, 3, delt=(2, 1, 2), uv=bord_uv).mesh('bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # ---------- Stativet ----------
    sx, sz = STANG
    l.kasse((17, 1.15, 5.8), (-5.2, B + 0.75, -6.9), 0.4, 3, JERNLAK)
    for x in (-12.6, 2.2):
        for z in (-9.0, -4.8):
            l.drejet([(0.5, 0), (0.5, 0.25), (0, 0.25)], (x, B, z), tone=SORT)
    m.drejet([(1.05, B + 1.3), (1.05, B + 1.75, 0.08), (0.75, B + 2.15, 0.1), (0.5, B + 2.2), (0.5, 12.6, 0.15), (0, 12.75)], (sx, 0, sz), tone=KOLD)
    klemme(l, m, 0, -12.2, 1.5)
    klemme(l, m, LILLE[0], 5, 0.8)

    # ---------- Varmen: en kasse af lakeret metal med en skål af glasvæv, kolben hviler i ----------
    X = LILLE[0]
    l.drejet([(0, 0), (5.0, 0), (5.0, 0.5), (5.45, 0.55, 0.1), (5.6, 0.9, 0.2), (5.6, 6.3, 0.45), (5.35, 7.0, 0.25), (4.9, 7.05, 0.1), (4.8, 6.8)], (X, B, 0), tone=KAPPE)
    m.drejet([(5.55, 1.35), (5.68, 1.4, 0.03), (5.68, 1.75, 0.03), (5.55, 1.8)], (X, B, 0), tone=(0.42, 0.50, 0.60))
    v.drejet([(4.95, 7.0), (4.6, 6.98, 0.2), (4.1, 6.65, 0.2), (3.35, 6.0), (2.2, 5.35), (0, 5.0)], (X, B, 0), tone=VAEV)
    # Knappen, der stiller varmen, og en lille lampe (den lyser, når varmen er tændt)
    m.drejet([(1.25, 0), (1.25, 0.12, 0.03), (0, 0.13)], (X - 0.6, B + 3.9, 5.5), 'z', (0.42, 0.50, 0.60))
    l.drejet([(0.95, 0), (0.95, 0.35, 0.08), (0.72, 0.42), (0.66, 1.0, 0.1), (0, 1.02)], (X - 0.6, B + 3.9, 5.6), 'z', SORT)
    l.kasse((0.12, 0.55, 0.06), (X - 0.6, B + 4.2, 6.62), 0.01, 1, (0.8, 0.8, 0.78))
    m.drejet([(0.42, 0), (0.42, 0.14, 0.04), (0.3, 0.18)], (X + 2.1, B + 3.9, 5.15), 'z', GULD)
    v.drejet([(0.31, 0), (0.29, 0.22, 0.06), (0, 0.32)], (X + 2.1, B + 3.9, 5.2), 'z', (0.45, 0.05, 0.02))
    slange(l, [(X - 3, B + 1.1, -4.4), (X - 4.2, B + 0.9, -5.6), (X - 6, B + 0.35, -7), (X - 8.5, B + 0.32, -8.6), (X - 10, B + 0.32, -9.6), (X - 10.6, B - 0.3, -10.2), (X - 10.8, B - 2.5, -10.4)], 0.32, SORT, 3, 7)

    # ---------- Køleslangerne: koldt vand ind for neden og ud for oven ----------
    slange(l, [(3.3, -16.4, 0), (4.6, -16.4, 0), (5.7, -16.65, -0.15), (6.7, -17.9, -0.7), (7.1, -20.5, -1.6), (7.2, -26, -3), (7.4, -33, -4.1), (7.7, -39, -4.9), (8.6, -41.8, -5.8), (10.4, B + 0.72, -7.4), (12.2, B + 0.72, -9.0), (13.2, B - 0.2, -10.4), (13.5, B - 3, -10.8)], 0.72, GUMMI)
    slange(l, [(3.3, -22.6, 0), (4.5, -22.6, 0), (5.3, -23.0, 0.1), (5.75, -24.4, 0.3), (5.7, -29, 0.6), (5.4, -35, 0.7), (5.5, -39.6, 0.6), (6.6, -41.9, 0.0), (9.4, B + 0.72, -1.6), (14, B + 0.72, -5.2), (17.6, B + 0.72, -8.2), (19.2, B - 0.2, -10.3), (19.5, B - 3, -10.8)], 0.72, GUMMI)
    for y in (-16.4, -22.6):
        m.drejet([(0.70, 0), (0.80, 0.02), (0.80, 0.45), (0.70, 0.47)], (3.75, y, 0), 'x', STAAL)

    # ---------- Hanen på røret til venstre: slebet, mat glas ----------
    hx, hy = -23, -7.6
    l.drejet([(0, -1.75), (0.55, -1.75, 0.08), (0.58, -1.35), (0.78, -1.32, 0.05), (0.98, 1.2, 0.08), (0.80, 1.28), (0.72, 1.32), (0.74, 1.62, 0.1), (0.42, 1.75), (0.38, 2.2), (0, 2.2)], (hx, hy, 0), tone=MATGLAS)
    l.roer([(hx - 1.75, hy + 2.35, 0), (hx - 1.6, hy + 2.35, 0), (hx - 0.9, hy + 2.35, 0), (hx, hy + 2.35, 0), (hx + 0.9, hy + 2.35, 0), (hx + 1.6, hy + 2.35, 0), (hx + 1.75, hy + 2.35, 0)], (0.42, 0.34), 10, MATGLAS)
    m.drejet([(0.60, -1.62), (0.72, -1.6, 0.03), (0.72, -1.42, 0.03), (0.60, -1.4)], (hx, hy, 0), tone=GULD)

    # ---------- Elektrodernes holdere: en prop i glassets studs og en skrue til ledningen ----------
    for s in (-1, 1):
        a, e = np.array((s * 0.9, 2.5, 0)), np.array((s * 9.2, 12.4, 0))
        r = (e - a) / np.linalg.norm(e - a)
        langs = (a + r * 9.75, e)
        l.drejet([(0.80, 0), (0.86, 0.45), (1.08, 0.5, 0.08), (1.02, 1.35, 0.15), (0.5, 1.4), (0, 1.4)], tone=SORT, langs=langs)
        m.drejet([(0.55, 1.35), (0.55, 1.75, 0.08), (0.27, 1.8), (0.27, 2.5), (0.52, 2.55, 0.05), (0.52, 2.95, 0.05), (0.30, 3.0), (0.30, 3.12), (0.48, 3.15, 0.05), (0.48, 3.5, 0.1), (0, 3.55)], tone=GULD, langs=langs)

    # ---------- Apparatet, der laver gnisten, og ledningerne ----------
    px, pz = SPOLE
    l.drejet([(0, 0), (3.5, 0), (3.6, 0.12, 0.05), (3.6, 1.0, 0.2), (3.2, 1.5, 0.2), (2.3, 1.6), (0, 1.6)], (px, B, pz), tone=JERNLAK)
    # Kroppen er et sort rør af bakelit med langsgående riller, som man kan holde om. For oven en isolator af porcelæn med tre skørter
    l.drejet([(2.35, 1.5), (2.35, 3.0, 0.1), (2.5, 3.05), (2.5, 3.6, 0.1), (2.3, 3.7), (2.3, 10.4), (2.5, 10.5), (2.5, 11.05, 0.1), (2.35, 11.1), (2.35, 14.2, 0.25), (1.5, 14.4), (1.3, 14.4)], (px, B, pz), tone=BAKELIT)
    for k in range(18 if F.DETALJE == 1 else 12):
        a = 2 * math.pi * k / (18 if F.DETALJE == 1 else 12)
        l.kasse((0.26, 6.2, 0.34), (px + 2.33 * math.sin(a), B + 7.05, pz + 2.33 * math.cos(a)), 0.06, 1, BAKELIT, a)
    skoert = []
    for k in range(3):
        y = 14.4 + k * 1.35
        skoert += [(1.35 - 0.12 * k, y + 0.1, 0.08), (1.42 - 0.12 * k, y + 0.45, 0.12), (0.85, y + 0.8, 0.1), (0.82, y + 1.3)]
    l.drejet([(1.0, 14.4), *skoert, (0.7, 18.6, 0.08), (0, 18.65)], (px, B, pz), tone=PORCELAEN)
    for y in (1.6, 13.0):
        m.drejet([(2.3, y), (2.46, y + 0.03, 0.04), (2.46, y + 0.5, 0.04), (2.3, y + 0.53)], (px, B, pz), tone=GULD)
    m.drejet([(0.45, 18.6), (0.45, 19.0, 0.08), (0.20, 19.1), (0.20, 22.9), (0.44, 23.05, 0.1), (0.52, 23.5, 0.14), (0.44, 23.95, 0.1), (0, 24.1)], (px, B, pz), tone=GULD)
    m.kasse((1.9, 1.1, 0.1), (px, B + 12.1, pz + 2.42), 0.03, 1, GULD)
    l.drejet([(0.7, 0), (0.7, 0.5, 0.1), (0, 0.55)], (px, B + 1.55, pz + 2.95), tone=SORT)
    slange(l, [(px + 2.6, B + 0.8, pz - 2), (px + 3.6, B + 0.4, pz - 3.6), (px + 3.9, B + 0.34, pz - 5.4), (px + 3.5, B + 0.3, pz - 6.6), (px + 3.4, B - 0.5, pz - 7.4), (px + 3.4, B - 3, pz - 7.6)], 0.32, SORT, 3, 7)
    top = np.array((s * 9.2, 12.4, 0)) + r * 0.3
    slange(l, [tuple(top), (10.4, 14.2, -0.2), (12.4, 15.0, -0.7), (14.6, 13.2, -1.3), (15.9, 8.5, -2.0), (16.3, 0, -2.8), (15.7, -8.5, -3.1), (14.4, -15, -3.1), (px, B + 23.6, pz)], 0.23, LEDNING, 4, 7)
    # Den anden elektrode er forbundet med stativet
    slange(l, [(-9.4, 12.65, 0), (-10.1, 13.35, -0.9), (-11.1, 13.0, -2.6), (-12.0, 11.4, -4.6), (-12.6, 10.3, -5.4)], 0.23, LEDNING, 4, 7)
    m.drejet([(0.52, 9.8), (0.75, 9.85, 0.05), (0.75, 10.7, 0.05), (0.52, 10.75)], (sx, 0, sz), tone=GULD)

    O['ting_lak'] = l.mesh('ting_lak', lak('lak', 0.3))
    O['ting_metal'] = m.mesh('ting_metal', metal('metal', 0.24))
    O['varme_vaev'] = v.mesh('varme_vaev', lak('vaev', 0.8))
    return O


LYS_BORD = 1.2  # lysets tal er delt med det (står også i opstilling-blender.js)
LAMPEN = {'pos': (-9.5, 17.0, 9.5), 'mod': (0.2, 0, 0.2), 'vinkel': 0.62, 'r': 0.75, 'styrke': 3.3}


def del_lys():
    """Lampens og rummets lys på bordet (lys.webp) med skyggerne fra apparaterne og et svagt mørke fra glasset."""
    BR, H = 1080, 480
    tom()
    O = lav_dele()
    # Glasset kaster kun en svag skygge: en tynd skal, der tager lidt af lyset
    g = Cm().drejet([(0, -10.6), *[(10.6 * math.sin(a), -10.6 * math.cos(a)) for a in np.linspace(0.12, 3.02, 24)], (0, 10.6)])
    g.drejet([(0, -4.9), *[(4.9 * math.sin(a), -4.9 * math.cos(a)) for a in np.linspace(0.12, 3.02, 18)], (0, 4.9)], (*LILLE, 0))
    g.roer([(-18, -27, 0), (-18, 13, 0), (-17, 14.4, 0), (-1, 14.4, 0), (0, 13, 0), (0, 11, 0)], 0.8)
    g.roer([(0, -10, 0), (0, -26, 0), (-1, -29, 0), (-4, -32, 0), (-4, -36.5, 0), (-5, -37.5, 0), (-9.5, -37.5, 0), (-10.5, -36.5, 0), (-10.5, -31.8, 0), (-13, -31, 0)], 0.95)
    s = Noder('skygge')
    klar, mat, bl = (s.t.nodes.new(f'ShaderNode{q}') for q in ('BsdfTransparent', 'BsdfDiffuse', 'MixShader'))
    klar.inputs[0].default_value = (0.86, 0.88, 0.90, 1)
    s.t.links.new(klar.outputs[0], bl.inputs[1])
    s.t.links.new(mat.outputs[0], bl.inputs[2])
    bl.inputs[0].default_value = 0.10
    s.t.links.new(bl.outputs[0], s.ud.inputs[0])
    glas = g.mesh('glas', s.mat)
    alle = [*O.values(), glas]
    for o in alle:
        o.location = P(-MIDT[0] * S, -BUND * S, -MIDT[1] * S)
    sæt_rum(LAMPEN, skala=BORD[0] * S / 27)
    sc = bpy.context.scene
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0] * S, (0, 0), 30)
    for q in sc.objects:
        if q.type == 'MESH':
            q.visible_camera = q is O['bord']
    O['bord'].data.materials[0] = todelt((0.085, 0.038, 0.016, 1))
    a = np.maximum(udjævn(gengiv('I', BR, H, 96, 4), 1.8), 1e-4)
    print('  lyset på bordet, middel:', a.reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(a, 99.8).round(3), 'mindst:', np.percentile(a, 1).round(3))
    gem(HER, 'lys', srgb(a / LYS_BORD), 86, (540, 240), (270, 120))


def del_model():
    """opstilling.glb og den lettere opstilling-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'opstilling-lille'), (1.0, 'opstilling')):
        tom()
        O = lav_dele()
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 1.3
        ud = {}
        for n, o in O.items():
            if n == 'bord':
                continue
            ao = uden_skjulte(o, bag_punkter(o, 'AO', 160).mean(-1))
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
            print(f'  {n}: {len(o.data.vertices)} punkter, udsyn {ao.min():.2f}-{ao.max():.2f}, middel {ao.mean():.2f}')
        gem_glb(O, ud, ('bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
