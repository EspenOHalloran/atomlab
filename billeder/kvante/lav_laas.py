"""Låsen i Kvantefysiks forløb 5 "Låsen, alle kan smække" (docs/drejebog-kvantecomputer.md afsnit 4 og 6): kassen med låg, hængelåsen i to dele,
nøglen, de to blokke, primtalshjulet og bordet, og til trin 4 og 5: kransen med lamperne, hylden og den nye lås. Alt er lavet her. Træet og rummet er Ørsteds bords (billeder/strom/).

  <mappe>/bl/bin/python billeder/kvante/lav_laas.py skitse <mappe> [--hurtig]   tre vinkler (til godkendelse)
  <mappe>/bl/bin/python billeder/kvante/lav_laas.py skitse2 <mappe> [--hurtig]  kransen, den nye lås og hylden
  <mappe>/bl/bin/python billeder/kvante/lav_laas.py lys model                    laas-lys.webp og laas.glb (og de små til tablet)

(Blender: python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow)

Tallene på låsen, blokkene og hjulet og tegningen i kassen er tekst fra koden (de skifter). Låget, bøjlen, nøglen, blokkene og hjulet
er løse dele, som koden flytter. Hver del har sit eget nulpunkt:
  kasse_*   midt under bunden          laag_*   hængslet bagest (y 0 er kroppens overkant)
  laas_*    midt i låsens krop         boejle   midt i det lange ben, ved kroppens overkant
  noegle    spidsen, skaftet langs +z  blok_*   midt under bunden   hjul_fod*  midt under bunden   hjul_*  midt i akslen
  krans_*   midt under foden           lampe_*  midt i lampen, bagsiden mod kransen (z 0)
  hylde_*   midt under bunden          nylaas_*  som laas_* (samme bøjle)
"""
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

BORD = (9.1, 0.2, 5.6)
SKALA = BORD[0] / 27.0
TRAE_V = (BORD[2] / SKALA) / 19.0  # så meget af træets billede bruges på tværs (står også i js/kvante/laas-blender.js)
LAK = (0.030, 0.100, 0.250)
FLOEJL = (0.190, 0.022, 0.030)
ELFENBEN = (0.72, 0.66, 0.52)
MOERK = (0.016, 0.022, 0.036)
VALNOED = (0.085, 0.036, 0.016)
GULD = (1.0, 0.68, 0.27)
LYS_GULD = (1.0, 0.80, 0.46)
KOLD = (0.62, 0.72, 0.86)
KB, KD, KH, KT = 2.4, 1.6, 1.25, 0.09  # kassens bredde, dybde, højde og vægge
BUE, KANT = 0.40, 0.16  # lågets bue og lige kant
OESKEN = (0, 1.04, KD / 2 + 0.13)  # her hænger bøjlen
LB, LH, LD = 1.0, 0.92, 0.38  # låsens krop
BEN = 0.29  # bøjlens ben ved x = -BEN (langt) og BEN (kort)
HR, HF, HB = 0.66, 12, 0.62  # hjulets radius, antal flader og bredde
VIP = math.radians(22)  # fladen i vinduet peger så meget opad


def rundt_hjørne(b, h, r, n=6, bund=None):
    """Et omrids (x, y) med runde hjørner, mod uret. bund: de to nederste hjørners radius."""
    n = max(3, int(n * F.DETALJE + 0.5))
    ud = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        q = bund if bund and sy < 0 else r
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            ud.append((sx * (b / 2 - q) + q * math.cos(a), sy * (h / 2 - q) + q * math.sin(a)))
    return ud


def loft(form, omrids, profil, pos=(0, 0, 0), tone=(1, 1, 1), låg=(True, True), lav=lambda *p: p):
    """Omridset (x, y) trukket langs z. profil: [(ind, z)], så meget omridset er skubbet ind ved hvert z (bløde kanter)."""
    p = np.array(omrids, float)
    d = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    no = np.stack([d[:, 1], -d[:, 0]], 1) / np.linalg.norm(d, axis=1)[:, None]
    n, v, f = len(p), [], []
    for ind, z in profil:
        v += [tuple(np.add(lav(*(a - ind * b), z), pos)) for a, b in zip(p, no)]
    for i in range(len(profil) - 1):
        f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    if låg[0]:
        f.append(tuple(range(n))[::-1])
    if låg[1]:
        f.append(tuple((len(profil) - 1) * n + j for j in range(n)))
    return form.til(v, f, tone)


def rør(form, punkter, r, n=14, tone=(1, 1, 1)):
    """Et rundt rør gennem punkterne med lukkede ender. r: ét tal eller ét for hvert punkt."""
    n = max(8, int(n * F.DETALJE + 0.5))
    p = np.array(punkter, float)
    r = np.broadcast_to(r, len(p))
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    u = np.cross(t[0], (0, 0, 1) if abs(t[0][2]) < 0.9 else (1, 0, 0))
    v, f = [], []
    for i in range(len(p)):
        u = u - t[i] * u.dot(t[i])
        u /= np.linalg.norm(u)
        w = np.cross(t[i], u)
        v += [tuple(p[i] + r[i] * (math.cos(a) * u + math.sin(a) * w)) for a in np.linspace(0, 2 * math.pi, n, False)]
    for i in range(len(p) - 1):
        f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    f += [tuple(range(n))[::-1], tuple((len(p) - 1) * n + j for j in range(n))]
    return form.til(v, f, tone)


def bue(ud=0.0, n=22):
    """Lågets bue set fra siden, (z, y) med hængslet i (0, 0)."""
    n = max(11, int(n * F.DETALJE))
    r = ((KD / 2) ** 2 + BUE ** 2) / (2 * BUE)
    a0 = math.asin(KD / 2 / r)
    p = [(KD / 2 + (r + ud) * math.sin(a0 * (2 * i / n - 1)), KANT + BUE - r + (r + ud) * math.cos(a0 * (2 * i / n - 1))) for i in range(n + 1)]
    return [(-ud, 0.0)] + p + [(KD + ud, 0.0)]


def nitte(form, x, y, z, r=0.032, tone=LYS_GULD, akse='z'):
    form.drejet([(0, 0.6 * r), (0.55 * r, 0.5 * r), (0.9 * r, 0.22 * r), (r, 0)], 10, (x, y, z), akse, tone)


def lav_kasse(O, lak_, metal_):
    k, m = Form(), Form()
    B, D, H, T = KB, KD, KH, KT
    for s in (1, -1):
        k.kasse((B, H, T), (0, H / 2, s * (D - T) / 2), fas=0.02, delt=(8, 5, 1), tone=LAK)
        k.kasse((T, H, D - 2 * T), (s * (B - T) / 2, H / 2, 0), fas=0, delt=(1, 5, 5), tone=LAK)
        k.kasse((B - 2 * T, H - 0.12, 0.012), (0, H / 2 + 0.03, s * (D / 2 - T - 0.006)), fas=0, delt=(8, 5, 1), tone=FLOEJL)
        k.kasse((0.012, H - 0.12, D - 2 * T), (s * (B / 2 - T - 0.006), H / 2 + 0.03, 0), fas=0, delt=(1, 5, 5), tone=FLOEJL)
    k.kasse((B - 2 * T, 0.08, D - 2 * T), (0, 0.10, 0), fas=0, delt=(8, 1, 5), tone=FLOEJL)
    O['kasse_lak'] = k.mesh('kasse_lak', lak_)
    # Beslagene: rammen for oven og for neden, hjørnerne, to bånd med nitter, håndtagene og øskenen
    for y, h in ((H - 0.06, 0.12), (0.075, 0.15)):
        for s in (1, -1):
            m.kasse((B + 0.09, h, 0.04), (0, y, s * (D / 2 + 0.02)), fas=0.012, trin=2, delt=(6, 1, 1), tone=GULD)
            m.kasse((0.04, h, D), (s * (B / 2 + 0.02), y, 0), fas=0.012, trin=2, delt=(1, 1, 4), tone=GULD)
        for x in (-1.0, -0.5, 0.5, 1.0) if y > 0.5 else (-1.0, -0.5, 0, 0.5, 1.0):
            nitte(m, x, y, D / 2 + 0.04)
    for x in (-0.72, 0.72):
        m.kasse((0.17, H - 0.24, 0.032), (x, H / 2 + 0.015, D / 2 + 0.016), fas=0.01, trin=1, delt=(1, 4, 1), tone=GULD)
        for y in (0.30, 0.64, 0.98):
            nitte(m, x, y, D / 2 + 0.032)
    for sx in (1, -1):
        for sz in (1, -1):
            m.kasse((0.13, H + 0.012, 0.13), (sx * (B / 2 - 0.009), H / 2, sz * (D / 2 - 0.009)), fas=0.02, delt=(1, 4, 1), tone=GULD)
            m.drejet(rund([(0, 0), (0.10, 0, 0.03), (0.13, -0.05, 0.03), (0.09, -0.12, 0.03), (0, -0.12)]), 20, (sx * (B / 2 - 0.12), 0, sz * (D / 2 - 0.12)), tone=GULD)
        # Håndtaget på siden: to øjer og en bøjle, der hænger
        x = sx * (B / 2 + 0.05)
        for z in (-0.24, 0.24):
            m.drejet(rund([(0, -0.02), (0.07, -0.02), (0.075, 0.05, 0.02), (0, 0.07)]) if sx > 0 else rund([(0, -0.07), (0.075, -0.05, 0.02), (0.07, 0.02), (0, 0.02)]), 16, (x, 0.80, z), 'x', GULD)
        a = np.linspace(0, math.pi, max(7, int(14 * F.DETALJE)))
        rør(m, [(x + sx * 0.05, 0.80 - 0.26 * math.sin(q) ** 0.7, -0.24 * math.cos(q)) for q in a], 0.033, 10, GULD)
    # Øskenen, bøjlen går igennem: en ring på højkant på en lille plade
    ox, oy, oz = OESKEN
    m.kasse((0.36, 0.30, 0.03), (0, oy - 0.05, D / 2 + 0.05), fas=0.01, tone=GULD)
    a = np.linspace(-0.5 * math.pi, 0.5 * math.pi, max(7, int(14 * F.DETALJE)))
    rør(m, [(0, oy - 0.12, D / 2 + 0.03)] + [(0, oy + 0.12 * math.sin(q), oz - 0.02 + 0.10 * math.cos(q)) for q in a] + [(0, oy + 0.12, D / 2 + 0.03)], 0.036, 12, KOLD)
    O['kasse_metal'] = m.mesh('kasse_metal', metal_)
    # Låget om hængslet
    l, b = Form(), Form()
    flyt = lambda x: (lambda px, y, z: (px + x, y, z))
    ydre, indre = bue(), [(T + z * (D - 2 * T) / D, y * 0.84) for z, y in bue()]
    l.plade(ydre + indre[::-1], B - 0.04, (0, 0, 0), tone=LAK, fas=0.008)
    for s in (1, -1):
        l.plade(ydre, T, (0, 0, 0), tone=LAK, fas=0.014, lav=flyt(s * (B - T) / 2))
        b.plade(bue(0.032) + bue(-0.02)[::-1], 0.14, (0, 0, 0), tone=GULD, fas=0.01, lav=flyt(s * (B / 2 - 0.03)))
        b.plade(bue(0.026) + bue(-0.02)[::-1], 0.17, (0, 0, 0), tone=GULD, fas=0.01, lav=flyt(s * 0.72))
        b.drejet(rund([(0, -0.12), (0.05, -0.12, 0.01), (0.05, 0.12, 0.01), (0, 0.12)]), 14, (s * 0.72, 0, -0.03), akse='x', tone=GULD)
    b.kasse((B + 0.09, 0.11, 0.04), (0, 0.06, D + 0.02), fas=0.012, delt=(6, 1, 1), tone=GULD)
    # Overfaldet: en tunge, der hænger ned over øskenen, med en spalte
    y0 = OESKEN[1] - KH  # øskenens højde set fra låget
    for s in (1, -1):
        b.kasse((0.115, 0.36, 0.035), (s * 0.1175, y0, D + 0.082), fas=0.012, delt=(1, 2, 1), tone=GULD)
    b.kasse((0.35, 0.10, 0.035), (0, y0 - 0.21, D + 0.082), fas=0.012, tone=GULD)
    b.kasse((0.35, 0.18, 0.035), (0, y0 + 0.24, D + 0.082), fas=0.012, tone=GULD)
    b.drejet(rund([(0, -0.17), (0.045, -0.17, 0.01), (0.045, 0.17, 0.01), (0, 0.17)]), 14, (0, 0.10, D + 0.07), akse='x', tone=GULD)
    O['laag_lak'] = l.mesh('laag_lak', lak_)
    O['laag_metal'] = b.mesh('laag_metal', metal_)


def lav_laas(O, lak_, metal_):
    m, p = Form(), Form()
    h = LD / 2
    blød = [(0.10, -h), (0.045, -h + 0.018), (0.012, -h + 0.055), (0, -h + 0.11), (0, h - 0.11), (0.012, h - 0.055), (0.045, h - 0.018), (0.10, h)]
    loft(m, rundt_hjørne(LB, LH, 0.13, 7, 0.34), blød, tone=GULD)
    # Rammen om tallet, og en kant om bunden af kroppen
    for b, hh, y, r in ((0.80, 0.40, 0.155, 0.08),):
        y_, om = y, rundt_hjørne(b, hh, r, 5)
        i = [(0.0, h - 0.01), (0.0, h + 0.022), (0.012, h + 0.034), (0.036, h + 0.034), (0.048, h + 0.022), (0.048, h - 0.002)]
        loft(m, om, i, (0, y_, 0), LYS_GULD, (False, False))
        loft(p, om, [(0.04, h - 0.004), (0.04, h + 0.004)], (0, y_, 0), MOERK, (False, True))
    # Nøglehullet: en rund plade af stål med hullet i mørkt
    m.drejet(rund([(0, h), (0.150, h), (0.150, h + 0.022, 0.01), (0.120, h + 0.030, 0.006), (0, h + 0.030)]), 32, (0, -0.255, 0), 'z', KOLD)
    p.drejet([(0, h + 0.033), (0.045, h + 0.033), (0.045, h + 0.028)], 18, (0, -0.225, 0), 'z', (0.002, 0.002, 0.003))
    p.til([(-0.018, -0.235, h + 0.033), (0.018, -0.235, h + 0.033), (0.032, -0.345, h + 0.033), (-0.032, -0.345, h + 0.033)], [(3, 2, 1, 0)], (0.002, 0.002, 0.003))
    for x in (-0.36, 0.36):
        nitte(m, x, -0.17, h - 0.002, 0.036)
    # Kraverne om bøjlens to ben
    for x in (-BEN, BEN):
        m.drejet(rund([(0.080, -0.01), (0.122, -0.01), (0.122, 0.035, 0.012), (0.095, 0.05, 0.01), (0.080, 0.05)]), 26, (x, LH / 2, 0), 'y', KOLD)
        p.drejet([(0.082, 0.045), (0, 0.045)], 20, (x, LH / 2, 0), 'y', (0.004, 0.004, 0.005))
    O['laas_metal'] = m.mesh('laas_metal', metal_)
    O['laas_lak'] = p.mesh('laas_lak', lak_)
    # Bøjlen: det lange ben i (0, 0), det korte i 2·BEN
    q = max(9, int(22 * F.DETALJE))
    r = BEN
    buen = [(r - r * math.cos(a), 0.30 + r * 0.98 * math.sin(a), 0) for a in np.linspace(0, math.pi, q)]
    b = rør(Form(), [(0, -0.42, 0), (0, -0.40, 0), (0, 0.10, 0)] + buen + [(2 * r, 0.10, 0), (2 * r, -0.08, 0), (2 * r, -0.11, 0)], [0.05, 0.074, 0.074] + [0.074] * q + [0.074, 0.074, 0.055], 20, KOLD)
    O['boejle'] = b.mesh('boejle', metal_)


def lav_noegle(O, metal_):
    n = Form()
    n.drejet(rund([(0, 0), (0.030, 0.0, 0.01), (0.040, 0.02, 0.01), (0.040, 0.60), (0.062, 0.61, 0.01), (0.062, 0.65, 0.01), (0.046, 0.66), (0.046, 0.70), (0.066, 0.71, 0.01), (0.066, 0.75, 0.01), (0.045, 0.77), (0.045, 0.86), (0, 0.86)]), 20, (0, 0, 0), 'z', LYS_GULD)
    # Skægget: to takker med et hak
    for z, h in ((0.055, 0.15), (0.15, 0.11)):
        n.kasse((0.034, h, 0.062), (0, -0.03 - h / 2, z), fas=0.006, trin=1, tone=LYS_GULD)
    n.kasse((0.034, 0.055, 0.16), (0, -0.06, 0.10), fas=0.004, trin=1, tone=LYS_GULD)
    # Grebet: tre ringe som et kløverblad
    q = max(12, int(26 * F.DETALJE))
    for cx, cz in ((0, 1.17), (-0.155, 0.965), (0.155, 0.965)):
        rør(n, [(cx + 0.125 * math.cos(a), 0, cz + 0.125 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, q)], 0.036, 12, LYS_GULD)
    O['noegle'] = n.mesh('noegle', metal_)


def lav_blokke(O, lak_, metal_):
    """To blokke, der klikker sammen: tappene på den ene går ind i den anden. b: 0,9 bred, 0,9 høj og 0,5 dyb."""
    b, h, d = 0.9, 0.9, 0.5
    for navn, s in (('blok_a', 1), ('blok_b', -1)):
        l, m = Form(), Form()
        l.kasse((b, h, d), (0, h / 2, 0), fas=0.045, trin=3, delt=(3, 3, 2), tone=LAK)
        om = rundt_hjørne(0.72, 0.66, 0.09, 5)
        i = [(0.0, d / 2 - 0.01), (0.0, d / 2 + 0.018), (0.012, d / 2 + 0.028), (0.030, d / 2 + 0.028), (0.042, d / 2 + 0.018), (0.042, d / 2)]
        loft(m, om, i, (0, h / 2, 0), GULD, (False, False))
        loft(l, om, [(0.036, d / 2 - 0.002), (0.036, d / 2 + 0.006)], (0, h / 2, 0), ELFENBEN, (False, True))
        for y in (0.24, 0.66):
            if s > 0:
                m.drejet(rund([(0, b / 2 - 0.02), (0.075, b / 2 - 0.02), (0.075, b / 2 + 0.12, 0.03), (0, b / 2 + 0.12)]), 20, (0, y, 0), 'x', GULD)
            else:
                m.drejet(rund([(0.080, -b / 2 + 0.02), (0.112, -b / 2 + 0.02), (0.112, -b / 2 - 0.012, 0.008), (0.080, -b / 2 - 0.012)]), 20, (0, y, 0), 'x', GULD)
                l.drejet([(0.082, -b / 2 - 0.004), (0, -b / 2 - 0.004)], 18, (0, y, 0), 'x', (0.004, 0.005, 0.008))
        O[f'{navn}_lak'] = l.mesh(f'{navn}_lak', lak_)
        O[f'{navn}_metal'] = m.mesh(f'{navn}_metal', metal_)


HJUL_Y = 1.06  # akslens højde over bordet


def lav_hjul(O, lak_, metal_):
    # Tromlen med tolv flader af elfenben (fladen nr. 0 peger lige frem, +z) og en tandkrans i hver ende
    l, m = Form(), Form()
    a = [2 * math.pi * (i + 0.5) / HF for i in range(HF)]
    ri = HR / math.cos(math.pi / HF)
    v = [(x, ri * math.sin(q), ri * math.cos(q)) for x in (-HB / 2, HB / 2) for q in a]
    # Hver flade for sig med en smal, mørk rille imellem
    l.drejet([(0.55, -HB / 2), (HR - 0.012, -HB / 2), (HR - 0.012, HB / 2), (0.55, HB / 2)], 48, (0, 0, 0), 'x', MOERK)
    bred = 2 * HR * math.tan(math.pi / HF) - 0.022
    for i in range(HF):
        q = 2 * math.pi * i / HF
        c, s = math.cos(q), math.sin(q)
        l.kasse((HB - 0.02, bred, 0.03), (0, 0, HR - 0.004), fas=0.008, trin=1, tone=ELFENBEN, lav=lambda x, y, z, c=c, s=s: (x, y * c + z * s, z * c - y * s))
    O['hjul_lak'] = l.mesh('hjul_lak', lak_)
    tand = lambda j, i: (0.028 if j % 4 < 2 else -0.012) if i in (1, 2) else 0
    for s in (1, -1):
        x0, x1 = sorted((s * (HB / 2 + 0.005), s * (HB / 2 + 0.10)))
        m.drejet([(0.40, x0), (HR + 0.05, x0), (HR + 0.05, x1), (0.40, x1)], 144, (0, 0, 0), 'x', GULD, tand)
        # Egerne og navet
        xs = s * (HB / 2 + 0.05)
        for i in range(6):
            q = math.pi * i / 3 + 0.26
            c, si = math.cos(q), math.sin(q)
            m.kasse((0.05, 0.075, 0.36), (0, 0, 0.27), fas=0.012, trin=1, tone=GULD, lav=lambda x, y, z, c=c, s=si, xs=xs: (x + xs, y * c + z * s, z * c - y * s))
    m.drejet(rund([(0, -0.62), (0.05, -0.62, 0.01), (0.05, -0.45), (0.13, -0.44, 0.02), (0.13, 0.44, 0.02), (0.05, 0.45), (0.05, 0.62), (0, 0.62)]), 24, (0, 0, 0), 'x', KOLD)
    # Håndsvinget til højre: en riflet knap
    rillet(m, 0.24, 0.16, (0.70, 0, 0), 'x', LYS_GULD, 24, 0.012)
    m.drejet(rund([(0, 0.6), (0.06, 0.6), (0.06, 0.72), (0, 0.72)]), 16, (0, 0, 0), 'x', KOLD)
    O['hjul_metal'] = m.mesh('hjul_metal', metal_)
    # Foden af valnød, de to standere og rammen om vinduet
    l, m = Form(), Form()
    l.kasse((1.75, 0.16, 1.25), (0, 0.08, 0), fas=0.04, trin=3, delt=(5, 1, 4), tone=VALNOED)
    l.kasse((1.60, 0.05, 1.10), (0, 0.18, 0), fas=0.02, trin=2, delt=(5, 1, 4), tone=VALNOED)
    O['hjul_fod_lak'] = l.mesh('hjul_fod_lak', lak_)
    for s in (1, -1):
        x = s * 0.545
        om = [(-0.34, 0.20), (0.34, 0.20), (0.30, 0.30), (0.13, HJUL_Y - 0.12)] + [(0.14 * math.cos(q), HJUL_Y + 0.14 * math.sin(q)) for q in np.linspace(-0.4, math.pi + 0.4, max(7, int(13 * F.DETALJE)))] + [(-0.13, HJUL_Y - 0.12), (-0.30, 0.30)]
        m.plade(om, 0.07, (x, 0, 0), GULD, 0.012)
        m.drejet(rund([(0.05, -0.05), (0.095, -0.05, 0.01), (0.095, 0.05, 0.01), (0.05, 0.05)]), 22, (x, HJUL_Y, 0), 'x', KOLD)
        for z in (-0.25, 0.25):
            skrue(m, (x + s * 0.10, 0.205, z), 'y', 0.035, LYS_GULD)
            m.kasse((0.22, 0.03, 0.16), (x + s * 0.06, 0.215, z), 0.008, 1, tone=GULD)
    # Vinduet: en ramme foran den flade, der gælder nu, båret af to arme fra standerne
    c, s_ = math.cos(VIP), math.sin(VIP)
    lav = lambda x, y, z: (x, HJUL_Y + y * c + z * s_, z * c - y * s_)
    om = rundt_hjørne(HB + 0.16, 0.46, 0.07, 5)
    z = HR + 0.05
    loft(m, om, [(0.0, z), (0.0, z + 0.035), (0.014, z + 0.05), (0.046, z + 0.05), (0.06, z + 0.035), (0.06, z), (0.0, z)], (0, 0, 0), LYS_GULD, (False, False), lav)
    for sx in (1, -1):
        rør(m, [lav(sx * 0.545, 0, 0.10), lav(sx * 0.545, 0, HR - 0.05), lav(sx * 0.53, 0, HR + 0.04), lav(sx * 0.46, 0, HR + 0.075), lav(sx * 0.37, 0, HR + 0.075)], 0.034, 10, LYS_GULD)
    O['hjul_fod_metal'] = m.mesh('hjul_fod_metal', metal_)


KRANS_R, KRANS_Y = 1.2, 1.88  # lysenes ring: radius og midtens højde over bordet
KRANS_PLADE = KRANS_Y - 0.80  # her står låsen 21 inde i ringen
LAMPE_R = 0.29


def lav_krans(O, lak_, metal_):
    """Ringen på højkant med en rille til lyset, foden og den lille plade til låsen. Lamperne er løse (seks ens)."""
    l, m = Form(), Form()
    l.kasse((1.55, 0.15, 0.95), (0, 0.075, 0), fas=0.04, trin=3, delt=(4, 1, 3), tone=VALNOED)
    l.kasse((1.30, 0.06, 0.74), (0, 0.18, 0), fas=0.02, trin=2, delt=(4, 1, 3), tone=VALNOED)
    R, y = KRANS_R, KRANS_Y
    # Ringen: to runde lister med en mørk rille imellem, hvor lyset løber (lyset er i koden)
    m.drejet([(R - 0.10, -0.05), (R + 0.10, -0.05), (R + 0.115, -0.03), (R + 0.115, 0.035), (R + 0.10, 0.052), (R + 0.055, 0.052), (R + 0.045, 0.04), (R + 0.045, 0.012)], 96, (0, y, 0), 'z', GULD)
    m.drejet([(R - 0.045, 0.012), (R - 0.045, 0.04), (R - 0.055, 0.052), (R - 0.10, 0.052), (R - 0.115, 0.035), (R - 0.115, -0.03), (R - 0.10, -0.05)], 96, (0, y, 0), 'z', GULD)
    l.drejet([(R + 0.046, 0.013), (R - 0.046, 0.013)], 96, (0, y, 0), 'z', MOERK)
    # Søjlen: drejet messing op til ringen, og en stang bag den nederste lampe op til pladen
    b = y - R
    m.drejet(rund([(0, 0.20), (0.24, 0.20), (0.24, 0.235, 0.015), (0.15, 0.27, 0.02), (0.075, 0.33, 0.02), (0.065, b - 0.20, 0.02), (0.11, b - 0.15, 0.03), (0.11, b - 0.10, 0.03), (0.06, b - 0.06), (0, b - 0.06)]), 28, (0, 0, -0.02), 'y', GULD)
    rør(m, [(0, b - 0.10, -0.02), (0, b + 0.02, -0.075), (0, b + 0.12, -0.085), (0, KRANS_PLADE - 0.10, -0.07), (0, KRANS_PLADE - 0.02, 0)], 0.045, 12, GULD)
    m.kasse((1.02, 0.045, 0.46), (0, KRANS_PLADE - 0.0225, 0), fas=0.014, trin=2, delt=(3, 1, 1), tone=LYS_GULD)
    for s in (1, -1):  # to buede arme fra pladen ud til ringen
        x = math.sqrt((R - 0.10) ** 2 - 0.62 ** 2)
        rør(m, [(s * 0.42, KRANS_PLADE - 0.03, -0.03), (s * 0.62, KRANS_PLADE - 0.06, -0.04), (s * (x - 0.10), y - 0.68, -0.03), (s * (x + 0.02), y - 0.60, -0.01)], 0.026, 10, GULD)
    O['krans_lak'] = l.mesh('krans_lak', lak_)
    O['krans_metal'] = m.mesh('krans_metal', metal_)
    # Lampen: en riflet messingfatning med en hvælvet, mat rude
    k, g = Form(), Form()
    r = LAMPE_R
    k.drejet(rund([(0, 0.0), (r - 0.03, 0.0), (r - 0.01, 0.02, 0.01), (r - 0.01, 0.05), (r + 0.02, 0.06, 0.01), (r + 0.02, 0.145, 0.015), (r - 0.012, 0.165, 0.012), (r - 0.035, 0.145, 0.01), (r - 0.035, 0.11)]), 40, (0, 0, 0), 'z', LYS_GULD)
    q = r - 0.036
    g.drejet([(q, 0.125)] + [(q * math.cos(a), 0.125 + 0.055 * math.sin(a)) for a in np.linspace(0.3, math.pi / 2 - 0.25, 4)] + [(0, 0.18)], 32, (0, 0, 0), 'z', (1, 1, 1))
    O['lampe_metal'] = k.mesh('lampe_metal', metal_)
    O['lampe_glas'] = g.mesh('lampe_glas', lak_)


HYLDE = (3.95, 0.95)  # hyldens indre bredde og dybde
HYLDER = (0.22, 1.52)  # højden af de to hylder, kasserne står på
HYLDE_TOP = 2.86


def lav_hylde(O, lak_, metal_):
    """En reol af valnød med to hylder til tre kasser hver. Kanterne har en messingliste."""
    l, m = Form(), Form()
    B, D = HYLDE
    t = 0.09
    for s in (1, -1):
        l.kasse((t, HYLDE_TOP, D), (s * (B + t) / 2, HYLDE_TOP / 2, 0), fas=0.02, trin=2, delt=(1, 6, 2), tone=VALNOED)
        m.kasse((0.05, HYLDE_TOP - 0.16, 0.02), (s * (B + t) / 2, HYLDE_TOP / 2, D / 2 + 0.008), fas=0.006, trin=1, tone=GULD)
    for y in HYLDER:
        l.kasse((B, t, D - 0.03), (0, y - t / 2, 0), fas=0.012, trin=1, delt=(8, 1, 3), tone=VALNOED)
        m.kasse((B - 0.02, 0.05, 0.02), (0, y - t / 2, D / 2 - 0.008), fas=0.006, trin=1, delt=(6, 1, 1), tone=GULD)
        for s in (1, -1):  # små knægte under hylden
            m.plade([(0, 0), (0, -0.22), (0.03, -0.22), (0.22, -0.03), (0.22, 0)], 0.03, (0, 0, 0), GULD, 0.006, lav=lambda a, b, c, s=s, y=y: (s * (B / 2 - 0.05), y - t + b, D / 2 - 0.30 + a))
    l.kasse((B + 0.30, 0.12, D + 0.12), (0, HYLDE_TOP + 0.05, 0), fas=0.03, trin=3, delt=(8, 1, 3), tone=VALNOED)
    l.kasse((B + 0.24, 0.13, D + 0.06), (0, 0.065, 0), fas=0.03, trin=2, delt=(8, 1, 3), tone=VALNOED)
    l.kasse((B, HYLDE_TOP, 0.05), (0, HYLDE_TOP / 2, -D / 2 + 0.03), fas=0, delt=(8, 6, 1), tone=tuple(0.55 * q for q in VALNOED))
    # Et tomt skilt øverst (teksten er i koden)
    m.kasse((1.10, 0.24, 0.03), (0, HYLDE_TOP + 0.05, D / 2 + 0.075), fas=0.012, trin=2, tone=LYS_GULD)
    l.kasse((1.02, 0.17, 0.012), (0, HYLDE_TOP + 0.05, D / 2 + 0.092), fas=0.004, trin=1, tone=MOERK)
    O['hylde_lak'] = l.mesh('hylde_lak', lak_)
    O['hylde_metal'] = m.mesh('hylde_metal', metal_)


GROEN = (0.012, 0.215, 0.185)
GITTER = ((0.150, 0.030), (0.050, 0.140))  # det skæve gitter på forsiden: de to skridt


def lav_nylaas(O, lak_, metal_):
    """Den nye lås: et skjold af grøn lak og stål med et gitter af punkter i stedet for et tal. Samme bøjle og samme nulpunkt som den gamle."""
    l, m = Form(), Form()
    h = LD / 2
    # Skjoldet: lige foroven (bøjlens kraver), bredest øverst og spidst forneden
    p = [(0.44, 0.46), (-0.44, 0.46)]
    kurve = [(-0.545, 0.36), (-0.56, 0.12), (-0.50, -0.14), (-0.35, -0.37), (-0.14, -0.53), (0.0, -0.585)]
    p += kurve + [(-x, y) for x, y in kurve[-2::-1]]
    # (rundet ved at skære hjørnerne to gange)
    for _ in range(2 if F.DETALJE == 1 else 1):
        n = len(p)
        p = [q for i in range(n) for q in ((0.8 * p[i][0] + 0.2 * p[(i + 1) % n][0], 0.8 * p[i][1] + 0.2 * p[(i + 1) % n][1]), (0.2 * p[i][0] + 0.8 * p[(i + 1) % n][0], 0.2 * p[i][1] + 0.8 * p[(i + 1) % n][1]))]
    loft(l, p, [(0.10, -h), (0.045, -h + 0.018), (0.012, -h + 0.055), (0, -h + 0.11), (0, h - 0.11), (0.012, h - 0.055), (0.045, h - 0.018), (0.075, h)], tone=GROEN)
    # Stålkanten rundt om skjoldet og rammen om gitteret
    loft(m, p, [(-0.004, -0.045), (-0.022, -0.03), (-0.022, 0.03), (-0.004, 0.045)], tone=KOLD, låg=(False, False))
    om = [(x * 0.74, y * 0.74 + 0.035) for x, y in p]
    loft(m, om, [(0.0, h - 0.01), (0.0, h + 0.022), (0.012, h + 0.032), (0.030, h + 0.032), (0.042, h + 0.022), (0.042, h - 0.002)], tone=KOLD, låg=(False, False))
    loft(l, om, [(0.036, h - 0.004), (0.036, h + 0.004)], tone=MOERK, låg=(False, True))
    # Gitteret: punkter af messing, der sidder i et skævt mønster, inden for rammen
    def inde(x, y, luft=0.10):
        q = np.array(om)
        a, b = q, np.roll(q, -1, 0)
        d = b - a
        return min((d[:, 0] * (y - a[:, 1]) - d[:, 1] * (x - a[:, 0])) / np.linalg.norm(d, axis=1)) > luft
    (ax, ay), (bx, by) = GITTER
    punkter = [(i * ax + j * bx - 0.02, i * ay + j * by + 0.06) for i in range(-6, 7) for j in range(-6, 7)]
    for x, y in (q for q in punkter if inde(*q)):
        m.drejet([(0, h + 0.030), (0.020, h + 0.026), (0.030, h + 0.012), (0.031, h + 0.002)], 12, (x, y, 0), 'z', LYS_GULD)
    for x in (-BEN, BEN):
        m.drejet(rund([(0.080, -0.01), (0.122, -0.01), (0.122, 0.035, 0.012), (0.095, 0.05, 0.01), (0.080, 0.05)]), 26, (x, LH / 2, 0), 'y', KOLD)
        l.drejet([(0.082, 0.045), (0, 0.045)], 20, (x, LH / 2, 0), 'y', (0.004, 0.004, 0.005))
    O['nylaas_lak'] = l.mesh('nylaas_lak', lak_)
    O['nylaas_metal'] = m.mesh('nylaas_metal', metal_)


BRIK, BRIK_Y, BRIK_DX = (0.36, 0.48), 0.42, 0.41  # brikkens bredde og højde, akslens højde og afstanden mellem brikkerne (laboratoriet)


def lav_brikker(O, lak_, metal_):
    """Laboratoriet: stativet med plads til otte brikker, og én brik (otte ens). Brikken vender om akslen: bogstav forrest, tal bagest."""
    l, m = Form(), Form()
    b = 8 * BRIK_DX + 0.10
    l.kasse((b + 0.24, 0.10, 0.52), (0, 0.05, 0), fas=0.03, trin=3, delt=(6, 1, 2), tone=VALNOED)
    for s in (1, -1):
        x = s * (b / 2 + 0.02)
        m.drejet(rund([(0, 0.10), (0.085, 0.10), (0.085, 0.125, 0.01), (0.045, 0.16, 0.01), (0.036, BRIK_Y - 0.05), (0.06, BRIK_Y - 0.02, 0.01), (0.06, BRIK_Y + 0.04, 0.02), (0, BRIK_Y + 0.06)]), 18, (x, 0, 0), 'y', GULD)
    m.drejet([(0.016, -b / 2), (0.016, b / 2)], 10, (0, BRIK_Y, 0), 'x', LYS_GULD)
    O['stativ_lak'] = l.mesh('stativ_lak', lak_)
    O['stativ_metal'] = m.mesh('stativ_metal', metal_)
    k, g = Form(), Form()
    om = rundt_hjørne(*BRIK, 0.05, 4)
    d = 0.032  # halv tykkelse
    loft(g, om, [(0.0, -d), (0.0, d)], (0, 0, 0), LYS_GULD, (False, False))
    loft(g, om, [(0.0, d), (0.006, d + 0.008), (0.022, d + 0.008), (0.028, d)], (0, 0, 0), GULD, (False, False))
    loft(g, om, [(0.028, -d), (0.022, -d - 0.008), (0.006, -d - 0.008), (0.0, -d)], (0, 0, 0), GULD, (False, False))
    loft(k, om, [(0.026, d - 0.004), (0.026, d + 0.002)], (0, 0, 0), ELFENBEN, (False, True))
    loft(k, om, [(0.026, -d - 0.002), (0.026, -d + 0.004)], (0, 0, 0), LAK, (True, False))
    O['brik_lak'] = k.mesh('brik_lak', lak_)
    O['brik_metal'] = g.mesh('brik_metal', metal_)


def lav_dele(træ=None):
    lak_, metal_ = lak('lak', 0.24), metal('metal', 0.22)
    O = {}
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        if d / 2 - abs(z) < 0.05 and ned > 0:
            z = math.copysign(d / 2 - 0.01 - ned, z)
        elif b / 2 - abs(x) < 0.05 and ned > 0:
            x = math.copysign(b / 2 - 0.01 - ned, x)
        return (x / b + 0.5, 0.5 - z / d * TRAE_V)
    O['bord'] = Form().kasse(BORD, (0, -h / 2, 0), 0.04, 3, (2, 1, 2), uv=bord_uv).mesh('bord', træ or Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0))
    lav_kasse(O, lak_, metal_)
    lav_laas(O, lak_, metal_)
    lav_noegle(O, metal_)
    lav_blokke(O, lak_, metal_)
    lav_hjul(O, lak_, metal_)
    lav_krans(O, lak_, metal_)
    lav_hylde(O, lak_, metal_)
    lav_nylaas(O, lak_, metal_)
    lav_brikker(O, lak_, metal_)
    return O


# ---------- Rummets lys på det tomme bord og modellerne ----------
LAMPE = {'pos': (-4.6, 6.6, 3.4), 'mod': (0, 0.3, 0), 'vinkel': 0.62, 'r': 0.45, 'styrke': 5.0}  # som i js/kvante/laas-blender.js
# Delene bages gruppe for gruppe (det, der sidder sammen). gulv: bordets højde under gruppen, eller None (den hænger eller drejer)
GRUPPER = (
    (('kasse_lak', 'kasse_metal'), -0.12), (('laag_lak', 'laag_metal'), None), (('laas_lak', 'laas_metal'), None), (('boejle',), None), (('noegle',), None),
    (('blok_a_lak', 'blok_a_metal'), 0), (('blok_b_lak', 'blok_b_metal'), 0), (('hjul_lak', 'hjul_metal'), None), (('hjul_fod_lak', 'hjul_fod_metal'), 0),
    (('krans_lak', 'krans_metal'), 0), (('lampe_metal', 'lampe_glas'), None), (('hylde_lak', 'hylde_metal'), 0), (('nylaas_lak', 'nylaas_metal'), None),
    (('stativ_lak', 'stativ_metal'), 0), (('brik_lak', 'brik_metal'), None),
)


def del_lys():
    """Rummets bløde lys på bordet uden noget på (laas-lys.webp), for alt på det kan flyttes. Mørket under tingene laver koden."""
    B, H = 820, round(820 * BORD[2] / BORD[0])
    tom()
    b, h, d = BORD
    s = Noder('todelt')  # bordet er hvidt for kameraet og træ for resten af lyset
    sti, bl = s.t.nodes.new('ShaderNodeLightPath'), s.t.nodes.new('ShaderNodeMixShader')
    for i, c in ((1, (0.095, 0.042, 0.018, 1)), (2, (1, 1, 1, 1))):
        a = s.t.nodes.new('ShaderNodeBsdfDiffuse')
        a.inputs[0].default_value = c
        s.t.links.new(a.outputs[0], bl.inputs[i])
    s.t.links.new(sti.outputs['Is Camera Ray'], bl.inputs[0])
    s.t.links.new(bl.outputs[0], s.ud.inputs[0])
    Form().kasse(BORD, (0, -h / 2, 0), 0.04, 3).mesh('bord', s.mat)
    sæt_rum(LAMPE, skala=SKALA)
    sc = bpy.context.scene
    rum = [q for q in sc.objects if q.type == 'MESH' and q.name != 'bord']
    sc.view_settings.view_transform = 'Raw'
    ovenfra(b, (0, 0), 14.5)
    for q in rum:
        q.visible_camera = False
    alt = gengiv('laas-I', B, H, 224, 4)
    for q in rum:
        q.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    D = gengiv('laas-D', B, H, 128, 0)
    lys = np.maximum(udjævn(alt - D, 2.2), 1e-4)
    print('  rummets lys på bordet, middel:', lys.reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(lys, 99.5).round(3))
    gem(HER, 'laas-lys', srgb(lys / LYS_MAKS), 92, (512, 315), (256, 158))


def del_model():
    """laas.glb og den lettere laas-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'laas-lille'), (1.0, 'laas')):
        tom()
        O = lav_dele()
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 0.8
        ud = {}
        for g, gulv in GRUPPER:
            for n, q in O.items():
                q.hide_render = not (n in g or (n == 'bord' and gulv is not None))
            O['bord'].location = P(0, gulv or 0, 0)
            for n in g:
                ao = bag_punkter(O[n], 'AO', 128).mean(-1)
                ud[n] = np.concatenate([punkt_tone(O[n]), np.clip(ao / max(np.percentile(ao, 95), 0.3), 0, 1)[:, None]], 1)
        print('  trekanter:', {n: sum(len(f.vertices) - 2 for f in o.data.polygons) for n, o in O.items()})
        gem_glb(O, ud, ('bord',), f'{HER}/{navn}.glb')


# ---------- Skitsen: tre vinkler ----------
def træ_mat():
    s = Noder('trae')
    t = s.t.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(f'{HER}/../strom/trae.webp')
    uv = s.t.nodes.new('ShaderNodeUVMap')
    vend = s.t.nodes.new('ShaderNodeMapping')
    vend.inputs['Scale'].default_value = (1, -1, 1)  # (filen er vendt til glTF)
    vend.inputs['Location'].default_value = (0, 1, 0)
    s.t.links.new(uv.outputs[0], vend.inputs[0])
    s.t.links.new(vend.outputs[0], t.inputs[0])
    return s.principled(Base_Color=s.gang(t.outputs[0], 0.55), Roughness=0.42)


def tekst(navn, ord_, h, sted, farve, lys=0.0, vip=0.0):
    """Tallene (i programmet laver koden dem)."""
    k = bpy.data.curves.new(navn, 'FONT')
    k.body, k.size, k.align_x, k.align_y = ord_, h, 'CENTER', 'CENTER'
    o = bpy.data.objects.new(navn, k)
    s = Noder(navn)
    k.materials.append(s.lys((*farve, 1), lys) if lys else s.principled(Base_Color=(*farve, 1), Roughness=0.5))
    o.location, o.rotation_euler = P(*sted), (math.pi / 2 - vip, 0, 0)
    bpy.context.scene.collection.objects.link(o)
    return o


EGEN = (('7-egen', (0.0, 3.5, 8.9), (0.0, 1.55, 0.2), 40),)  # laboratoriet "Byg din egen lås"


def del_skitse2():
    del_skitse(True)


def del_skitse3():
    del_skitse('egen')


def del_skitse(ny=False):
    ud = next((a for a in sys.argv[1:] if os.path.isdir(a)), F.TMP)
    tom()
    O = lav_dele(træ_mat())
    print('  trekanter:', {n: sum(len(f.vertices) - 2 for f in o.data.polygons) for n, o in O.items()})
    sc = bpy.context.scene
    sæt_rum(LAMPE, til_spejl=True, skala=SKALA)
    for o in sc.objects:
        if o.type == 'MESH' and o.name not in O:
            o.visible_camera = False
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.006, 0.010, 0.022, 1)
    r, c = sc.render, sc.cycles
    r.engine = 'CYCLES'
    c.samples = 24 if HURTIG else 64
    c.use_denoising = True
    c.max_bounces = c.glossy_bounces = 5
    c.sample_clamp_indirect = 5
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    r.image_settings.file_format = 'PNG'
    k = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    sc.collection.objects.link(k)
    sc.camera = k

    def stil(navne, sted, drej=(0, 0, 0), sk=1.0):
        """drej: om appens x, y og z (i den rækkefølge)."""
        from mathutils import Matrix
        rx, ry, rz = drej
        M = Matrix.Translation(P(*sted)) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y') @ Matrix.Scale(sk, 4)
        for n in navne:
            O[n].matrix_world = M
            O[n].hide_render = False
    KASSE, LAAG, LAAS = ('kasse_lak', 'kasse_metal'), ('laag_lak', 'laag_metal'), ('laas_lak', 'laas_metal')
    HJUL, FOD = ('hjul_lak', 'hjul_metal'), ('hjul_fod_lak', 'hjul_fod_metal')

    def laas(sted, sk, åben=0.0, ry=0.0):
        stil(LAAS, sted, (0, ry, 0), sk)
        c_, s_ = math.cos(ry), math.sin(ry)
        x = -BEN * sk
        stil(('boejle',), (sted[0] + x * c_, sted[1] + (LH / 2 + 0.20 * åben) * sk, sted[2] - x * s_), (0, ry + 2.2 * åben, 0), sk)
    KY = 0.12  # kassens fødder
    LS = 0.62
    på = (0, OESKEN[1] + KY - (LH / 2 + 0.30 + 0.98 * BEN - 0.074 - 0.04) * LS, OESKEN[2] - 0.2 + 0.04)
    NY = ('nylaas_lak', 'nylaas_metal')

    def på_kasse(sted, sk, slags, åben=0.0, ls=LS):
        """Kassen med låget på klem (0-1) og en lås i øskenen. Kopier, så den samme kasse kan stå flere steder."""
        from mathutils import Matrix
        ud_ = []
        def kopi(navne, lokal):
            for n in navne:
                q = O[n].copy()
                sc.collection.objects.link(q)
                q.matrix_world = Matrix.Translation(P(*sted)) @ Matrix.Scale(sk, 4) @ lokal
                q.hide_render = False
                ud_.append(q)
        kopi(KASSE, Matrix.Identity(4))
        kopi(LAAG, Matrix.Translation(P(0, KH, -KD / 2)) @ Matrix.Rotation(-1.05 * åben, 4, 'X'))
        y = OESKEN[1] - (0.93 + 0.2 * åben) * ls
        krop = Matrix.Translation(P(0, y, OESKEN[2] + 0.04)) @ Matrix.Rotation(0.22 * åben, 4, 'Y') @ Matrix.Scale(ls, 4)
        kopi(NY if slags == 'ny' else LAAS, krop)
        kopi(('boejle',), krop @ Matrix.Translation(P(-BEN, LH / 2 + 0.2 * åben, 0)))
        if åben:
            bpy.ops.object.light_add(type='POINT', location=P(sted[0], sted[1] + 1.25 * sk, sted[2] + 0.1 * sk))
            o = bpy.context.object
            o.data.energy, o.data.color, o.data.shadow_soft_size = 14 * åben, (1.0, 0.62, 0.25), 0.15
            ud_.append(o)
        return ud_
    for navn, pos, mod, linse in (EGEN if ny == 'egen' else (
        ('4-krans', (0.0, 3.4, 8.6), (0.0, 1.72, 0.0), 40),
        ('5-ny-laas', (1.2, 1.9, 5.2), (0.35, 0.92, 0.4), 42),
        ('6-hylde', (0.0, 3.0, 8.4), (0.0, 1.48, -0.6), 42),
    ) if ny else (
        ('1-aaben', (2.6, 3.5, 7.6), (0.15, 1.12, 0.1), 44),
        ('2-smaekket', (1.2, 1.75, 5.0), (0.05, 0.92, 0.4), 44),
        ('3-primtal', (0.0, 2.7, 8.3), (0.0, 0.85, 0.0), 40),
    )):
        ting = []
        for n in O:
            O[n].hide_render = n != 'bord'
        if navn[0] == '1':
            stil(KASSE, (-0.5, KY, -0.5))
            stil(LAAG, (-0.5, KY + KH, -0.5 - KD / 2), (-1.75, 0, 0))
            laas((1.75, LH / 2 * 0.8, 1.0), 0.8, 1.0, -0.35)
            ting.append(tekst('t', '143', 0.25, (1.75 - 0.0 + 0.8 * 0.23 * math.sin(-0.35), LH / 2 * 0.8 + 0.124, 1.0 + 0.8 * 0.23 * math.cos(0.35)), (1.0, 0.82, 0.45), 1.4))
            ting[-1].rotation_euler = (math.pi / 2, 0, -0.35)
            stil(('noegle',), (0.6, 0.05, 1.85), (0, -1.1, math.pi / 2), 0.8)
        elif navn[0] == '2':
            z = -0.2
            stil(KASSE, (0, KY, z))
            stil(LAAG, (0, KY + KH, z - KD / 2))
            laas(på, LS)
            ting.append(tekst('t', '143', 0.20, (0, på[1] + 0.155 * LS, på[2] + 0.23 * LS), (1.0, 0.82, 0.45), 1.4))
            stil(('noegle',), (0.24, på[1] - 0.255 * LS - 0.03, 1.05), (0.0, 0.45, 0), 0.62)
        elif navn[0] in '47':
            egen = navn[0] == '7'
            stil(('krans_lak', 'krans_metal'), (0, 0, 0))
            laas((0, KRANS_PLADE + LH / 2 * 0.86, 0), 0.86)
            ting.append(tekst('t', '143' if egen else '21', 0.27, (0, KRANS_PLADE + LH / 2 * 0.86 + 0.155 * 0.86, 0.23 * 0.86), (1.0, 0.82, 0.45), 1.4))
            for i, tal in enumerate(() if egen else (2, 4, 8, 16, 11, 1)):
                a = i * math.pi / 3
                x, y = KRANS_R * math.sin(a), KRANS_Y + KRANS_R * math.cos(a)
                for n in ('lampe_metal', 'lampe_glas'):
                    q = O[n].copy()
                    sc.collection.objects.link(q)
                    q.location, q.hide_render = P(x, y, 0.045), False
                    if n == 'lampe_glas':
                        q.data = q.data.copy()
                        q.data.materials[0] = Noder('tændt').lys((1.0, 0.60, 0.22, 1), 1.5)
                    ting.append(q)
                ting.append(tekst('t', str(tal), 0.26, (x, y, 0.235), (0.05, 0.02, 0.0)))
            # Lyset i rillen
            f_ = Form()
            f_.drejet([(KRANS_R + 0.03, 0.02), (KRANS_R, 0.035), (KRANS_R - 0.03, 0.02)], 96, (0, KRANS_Y, 0), 'z')
            ting.append(f_.mesh('lys', Noder('lys').lys((1.0, 0.55, 0.18, 1), 2.6)))
            for n, x, tal in (('blok_a', -2.15, '11' if egen else '3'), ('blok_b', 2.15, '13' if egen else '7')):
                stil((f'{n}_lak', f'{n}_metal'), (x, 0, 0.5))
                ting.append(tekst('t', tal, 0.44, (x, 0.45, 0.5 + 0.262), (0.02, 0.03, 0.06)))
            if egen:  # de fire første brikker er vendt til tal
                stil(('stativ_lak', 'stativ_metal'), (0, 0, 1.35))
                for i, tal in enumerate(('3', '128', '27', '27', 'E', 'L', 'I', 'G')):
                    x, vendt = (i - 3.5) * BRIK_DX, i < 4
                    for n in ('brik_lak', 'brik_metal'):
                        q = O[n].copy()
                        sc.collection.objects.link(q)
                        q.location, q.hide_render = P(x, BRIK_Y, 1.35), False
                        q.rotation_euler = (math.pi if vendt else 0, 0, 0)
                        ting.append(q)
                    ting.append(tekst('t', tal, 0.19 if vendt else 0.30, (x, BRIK_Y, 1.35 + 0.045), (1.0, 0.82, 0.45) if vendt else (0.02, 0.03, 0.06), 1.2 if vendt else 0))
        elif navn[0] == '5':
            ting += på_kasse((0, KY, -0.2), 1.0, 'ny')
            laas((1.85, LH / 2 * 0.72, 0.95), 0.72, 1.0, -0.35)
        elif navn[0] == '6':
            stil(('hylde_lak', 'hylde_metal'), (0, 0, -0.6))
            for i in range(6):
                nu = i == 4
                ting += på_kasse(((i % 3 - 1) * 1.28, HYLDER[1 - i // 3] + 0.05, -0.58), 0.44, 'ny' if nu else 'gl', 0 if nu else (1, 0.55, 1, 1, 0, 0.8)[i], 0.86)
        else:
            stil(FOD, (-2.0, 0, 0.1))
            stil(HJUL, (-2.0, HJUL_Y, 0.1), (-VIP, 0, 0))
            for i, tal in enumerate((17, 19, 23, 29, 13, 11)):
                j = i if i < 4 else 3 - i
                q = VIP + j * 2 * math.pi / HF
                if j in (-1, 0, 1, 2):
                    ting.append(tekst('t', str(tal), 0.26, (-2.0, HJUL_Y + (HR + 0.02) * math.sin(q), 0.1 + (HR + 0.02) * math.cos(q)), (0.02, 0.03, 0.06), 0, q))
            laas((0.1, LH / 2 * 1.35, -0.3), 1.35)
            ting.append(tekst('t', '391', 0.42, (0.1, LH / 2 * 1.35 + 0.155 * 1.35, -0.3 + 0.23 * 1.35), (1.0, 0.82, 0.45), 1.4))
            for n, x, tal in (('blok_a', 1.65, '17'), ('blok_b', 2.75, '23')):
                stil((f'{n}_lak', f'{n}_metal'), (x, 0, 0.5))
                ting.append(tekst('t', tal, 0.44, (x, 0.45, 0.5 + 0.262), (0.02, 0.03, 0.06)))
        k.data.lens = linse
        k.location = P(*pos)
        k.rotation_euler = (Vector(P(*mod)) - Vector(P(*pos))).to_track_quat('-Z', 'Y').to_euler()
        s = 0.5 if HURTIG else 1
        r.resolution_x, r.resolution_y = int(1200 * s), int(800 * s)
        r.filepath = f'{ud}/laas-{navn}.png'
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f'  {navn}: {time.time() - t:.0f} s', flush=True)
        for o in ting:
            bpy.data.objects.remove(o)


if __name__ == '__main__':
    kør({n[4:]: g for n, g in list(globals().items()) if n.startswith('del_')}, ('lys', 'model'))
