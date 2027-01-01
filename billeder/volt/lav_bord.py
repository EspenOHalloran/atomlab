# Bordet i Volt og ampere fra Blender (docs/drejebog-volt.md afsnit 4 og 8): batterirøret, de fire AA-batterier, lampens stel og glas, de to
# messingringe, der tæller, og stolperne til ledningen. Pærens lys på bordet, batteriernes skygger og rummet bagved er bagt.
# Alt er lavet her: ingen færdige modeller, billeder eller teksturer. Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet, ca. 1,1 GB):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_bord.py alt               (alt i fuld kvalitet)
#   <mappe>/bl/bin/python lav_bord.py model lys --hurtig   (få samples, til formen er rigtig)
# Dele: tegn (batteriets papir), lys (pærens lys, nattens lys og skyggerne på bordet), traad (de to lys med varmetråden), rum (værelset bagved), model (formerne).
#
# Målene er de samme som i js/volt/bord.js: 1 er 1 cm, x mod højre, y op, z mod kameraet. Træet og det, metallet spejler, er Ørsteds bords.
#
# Sådan er lyset delt: Pæren er scenens eneste stærke lys. Dens lys på bordet (paere.webp) ganges i browseren med lampens styrke og farve.
# Batteriernes skygger ligger i hver sit lag (skygger-loese: på bordet, skygger-roer: i røret), så de følger med, når et batteri flyttes.
# nat.webp er det svage, kolde lys fra vinduet, som altid er der. På tingene regnes pærens skær i browseren.
# Varmetråden (PR 2) bytter plads med lampen: traad.webp er lyset fra den glødende halvdel, og nat-traad.webp er natten med holderen på bordet.
import math
import os
import sys

import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'

# ---------- Mål (js/volt/bord.js) ----------
BORD = (36.0, 1.0, 24.0)
MIDT = (0, 2.0)
TRAE_V = 0.95  # så meget af træets billede bruges på den korte led
AKSE = (1.75, 5.0)  # rørets akse (y, z)
AA = 5.05  # et AA-batteri er 50,5 mm langt og 14,5 mm tykt
R = 0.725
PLADS = [-7.575 + AA * i for i in range(4)]  # midten af hver plads i røret
LOES = [(11.6, 10.4, 0.10), (-5.8, 10.0, -0.13), (0.0, 10.5, 0.07), (5.8, 10.1, -0.06)]  # (x, z, drejning) på bordet
SKINNE = (3.05, 3.85)  # skinnen bag røret (y, z)
LAMPE = (0.0, -4.5)
TRAAD = 9.0  # glødetrådens højde
H = 3.4  # ledningens højde bagest
RING = 6.2
STOLPE = 10.3
TR = 7.5  # varmetråden er spændt ud fra -TR til TR i højden H ved lampens z. Den er 15 cm lang og har 12 ohm
RING_TR = 10.5  # ringenes plads, når varmetråden står på bordet
SKINNE_TR = (2.2, -5.65)  # skinnen, klemmen glider på (y, z)
LYS_BORD = 1.0  # lysets tal er delt med det
LYS_NAT = 0.12

SORT = (0.012, 0.012, 0.014)
MAHOGNI = (0.20, 0.062, 0.026)
PORCELAEN = (0.62, 0.60, 0.55)


def lav_dele():
    M = {'trae': todelt((0.095, 0.042, 0.018, 1)), 'metal': metal('metal', 0.24), 'lak': lak('lak', 0.3), 'papir': lak('papir', 0.42)}
    O = {}
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        z -= MIDT[1]
        if d / 2 - abs(z) < 0.13 and ned > 0:
            z = math.copysign(d / 2 - 0.02 - ned, z)
        elif b / 2 - abs(x) < 0.13 and ned > 0:
            x = math.copysign(b / 2 - 0.02 - ned, x)
        return (x / b + 0.5, 1 - (z / d + 0.5) * TRAE_V)
    O['bord'] = Form().kasse(BORD, (0, -h / 2, MIDT[1]), 0.12, 3, (2, 1, 2), uv=bord_uv).mesh('bord', M['trae'])

    # ---------- Batterirøret: et bræt af mahogni, en skål af glas og to gavle af messing ----------
    ay, az = AKSE
    la = Form()
    la.kasse((25.4, 0.34, 3.7), (0.45, 0.17, az), 0.07, 2, tone=MAHOGNI)
    la.kasse((24.8, 0.26, 3.1), (0.45, 0.43, az), 0.09, 2, tone=MAHOGNI)
    me_ = Form()
    # To vugger af messing, som glasset ligger i
    for x in (-5.05, 0.0, 5.05):
        bue = [(1.12 * math.cos(a), ay + 1.12 * math.sin(a)) for a in np.linspace(math.pi, 2 * math.pi, 17)]
        ind = [(0.96 * math.cos(a), ay + 0.96 * math.sin(a)) for a in np.linspace(2 * math.pi, math.pi, 17)]
        me_.plade(bue + ind, 0.42, (x, 0, az), MESSING, 0.03)
        me_.kasse((0.7, 0.24, 1.3), (x, 0.62, az), 0.05, 2, tone=MESSING)
    # Gavlene: minus til venstre og plus til højre, med en møtrik til ledningen og en runding foroven
    for x, tyk in ((-10.62, 0.42), (11.75, 0.42)):
        bue = [(1.25 * math.cos(a), ay + 0.35 + 1.25 * math.sin(a)) for a in np.linspace(0, math.pi, 25)]
        me_.plade([(1.25, 0.5)] + bue + [(-1.25, 0.5)], tyk, (x, 0, az), MESSING, 0.05)
        me_.kasse((0.9, 0.22, 2.9), (x, 0.62, az), 0.06, 2, tone=MESSING)
        for z in (-1.1, 1.1):
            skrue(me_, (x + math.copysign(0.0, x), 0.73, az + z), 'y', 0.16)
        rillet(me_, 0.42, math.copysign(0.36, x), (x + math.copysign(tyk / 2, x), ay, az), 'x', MESSING, 18)
    # Minus: en fjeder, der trykker på batteriet
    v, f = [], []
    n, k = (90, 8) if F.DETALJE == 1 else (60, 6)
    for i in range(n + 1):
        t = i / n
        a, r = t * 2 * math.pi * 3.5, 0.52 - 0.24 * t
        c = np.array([-10.42 + 0.32 * t, ay + r * math.cos(a), az + r * math.sin(a)])
        ud = np.array([0, math.cos(a), math.sin(a)])
        for j in range(k):
            q = 2 * math.pi * j / k
            v.append(tuple(c + 0.055 * (math.cos(q) * ud + math.sin(q) * np.array([1, 0, 0]))))
        if i:
            f += [((i - 1) * k + j, (i - 1) * k + (j + 1) % k, i * k + (j + 1) % k, i * k + j) for j in range(k)]
    me_.til(v, f, STAAL)
    # Skinnen bag røret. Den sidder i plus-gavlen og er skilt fra minus-gavlen af en sort klods
    sy, sz = SKINNE
    me_.drejet([(0.0, -10.9), (0.15, -10.9), (0.15, 0), (0.15, 11.9), (0.0, 11.9)], 18, (0, sy, sz), 'x', MESSING)
    me_.kasse((0.42, 0.5, 0.5), (11.75, sy, sz), 0.06, 2, tone=MESSING)
    la.kasse((0.62, 0.72, 0.72), (-10.62, sy, sz), 0.1, 2, tone=SORT)
    gl = Form()
    bue = [(0.94 * math.cos(a), ay + 0.94 * math.sin(a)) for a in np.linspace(math.pi * 0.98, 2.02 * math.pi, 25)]
    ind = [(0.84 * math.cos(a), ay + 0.84 * math.sin(a)) for a in np.linspace(2.02 * math.pi, math.pi * 0.98, 25)]
    gl.plade(bue + ind, 20.5, (0.0, 0, az), fas=0.02)
    O['roer_glas'] = gl.mesh('roer_glas', M['lak'])

    # ---------- Lampens stel: fod, fatning, klemmer og stilken inde i glasset ----------
    O['fast_lak'] = la.mesh('fast_lak', M['lak'])
    O['fast_metal'] = me_.mesh('fast_metal', M['metal'])
    la, me_ = Form(), Form()  # (lampen og stolperne for sig: De løftes væk, når varmetråden kommer)
    lx, lz = LAMPE
    la.drejet(rund([(0, 0), (3.1, 0, 0.04), (3.1, 0.42, 0.12), (2.85, 0.55, 0.05), (2.7, 0.95, 0.2), (0, 0.97)], 4), 72, (lx, 0, lz), 'y', MAHOGNI)
    me_.drejet(rund([(0, 0.96), (1.75, 0.96, 0.03), (1.75, 1.08, 0.05), (1.4, 1.14, 0.05), (1.3, 1.5, 0.1), (1.3, 1.7, 0.03), (1.42, 1.76, 0.03), (1.42, 1.96, 0.03), (1.3, 2.02, 0.03)]
                    + [(1.3 + (0.09 if i % 2 else -0.02), 2.1 + 0.13 * i, 0.04) for i in range(9)] + [(1.32, 3.3, 0.03), (1.32, 3.6, 0.03), (1.2, 3.75)], 3), 60, (lx, 0, lz), 'y', MESSING)
    la.drejet(rund([(1.1, 3.62), (1.5, 3.64, 0.06), (1.56, 4.0, 0.12), (1.5, 4.4, 0.08), (1.22, 4.5, 0.06), (1.18, 4.3)], 4), 60, (lx, 0, lz), 'y', SORT)
    for s in (-1, 1):
        # Klemmerne: En arm ud fra fatningen, isoleret med en sort ring, og en fingerskrue foroven
        la.drejet(rund([(0.0, 1.2), (0.42, 1.24, 0.04), (0.42, 1.5, 0.06), (0.3, 1.56)]), 22, (0, H, lz), 'x', SORT, tag=lambda h_, c, q, s=s: (s * h_, c, q))
        me_.kasse((0.62, 0.56, 0.56), (s * 1.86, H, lz), 0.07, 2, tone=MESSING)
        rillet(me_, 0.27, 0.3, (s * 1.86, H + 0.28, lz), 'y', MESSING, 14)
    # Stilken af glas og de to bærere, som glødetråden er spændt ud imellem (js/volt/bord.js)
    O['paere_glas'] = Form().drejet(rund([(1.16, 4.3), (1.18, 4.9), (1.32, 5.5, 0.5), (2.0, 6.5, 0.6)], 5) + [(3.05 * math.sin(a), 9.1 - 3.05 * math.cos(a)) for a in np.linspace(0.92, math.pi, 30)], 72, (lx, 0, lz), 'y').mesh('paere_glas', M['lak'], ret=False)
    O['stilk_glas'] = Form().drejet(rund([(1.0, 4.4), (0.75, 4.7, 0.2), (0.36, 5.4, 0.3), (0.3, 6.6, 0.2), (0.44, 7.1, 0.1), (0.42, 7.3, 0.1), (0, 7.42)], 4), 32, (lx, 0, lz), 'y').mesh('stilk_glas', M['lak'], ret=False)
    st = Form()
    for s in (-1, 1):
        p = [np.array(q) for q in ((s * 0.16, 7.1), (s * 0.24, 7.7), (s * 1.18, 8.75), (s * 1.3, TRAAD + 0.03))]
        for a, b_ in zip(p, p[1:]):
            l = np.linalg.norm(b_ - a)
            u = (b_ - a) / l
            tag = lambda c, h_, q, a=a, u=u: (a[0] + u[0] * h_ + u[1] * c, a[1] + u[1] * h_ - u[0] * c, q)
            st.drejet([(0, 0), (0.045, 0), (0.045, l), (0, l)], 10, (lx, 0, lz), 'y', STAAL, tag=tag)
    O['baerer_metal'] = st.mesh('baerer_metal', M['metal'])

    # ---------- Stolperne til ledningen ----------
    for s in (-1, 1):
        x = s * STOLPE
        me_.drejet(rund([(0, 0), (0.85, 0, 0.03), (0.85, 0.12, 0.05), (0.72, 0.18, 0.04), (0.64, 0.26, 0.1), (0.28, 0.36, 0.1), (0.2, 0.5, 0.05), (0.14, 0.6, 0.03), (0.14, 1.6), (0.14, H - 0.5, 0.02), (0.24, H - 0.46, 0.03), (0.24, H - 0.3, 0.03), (0, H - 0.28)]), 36, (x, 0, lz), 'y', MESSING)
        bue = [(0.36 * math.cos(a), H + 0.36 * math.sin(a)) for a in np.linspace(-math.pi * 1.12, math.pi * 0.12, 15)]
        ind = [(0.24 * math.cos(a), H + 0.24 * math.sin(a)) for a in np.linspace(math.pi * 0.12, -math.pi * 1.12, 15)]
        me_.plade(bue + ind, 0.34, (x, 0, lz), MESSING, 0.02)
    me_.t = [STANG if abs(abs(p[0]) - STOLPE) < 0.16 and abs(p[2] - lz) < 0.16 and 0.55 < p[1] < H - 0.5 else t for p, t in zip(me_.v, me_.t)]
    O['lampe_metal'] = me_.mesh('lampe_metal', M['metal'])
    O['lampe_lak'] = la.mesh('lampe_lak', M['lak'])
    O.update(lav_traad(M))

    # ---------- Ringen, der tæller (om (0, 0, 0): foden på bordet, ledningen gennem midten i højden H) ----------
    ri = Form()
    ri.drejet(rund([(0, 0), (1.0, 0, 0.03), (1.0, 0.14, 0.05), (0.86, 0.2, 0.04), (0.76, 0.3, 0.1), (0.3, 0.42, 0.12), (0.2, 0.58, 0.05), (0.15, 0.66, 0.03), (0.15, 1.2), (0.15, H - 1.42, 0.02), (0.27, H - 1.38, 0.03), (0.27, H - 1.12, 0.03), (0, H - 1.1)]), 40, (0, 0, 0), 'y', MESSING)
    ri.t = [STANG if math.hypot(p[0], p[2]) < 0.17 and 0.6 < p[1] < H - 1.4 else t for p, t in zip(ri.v, ri.t)]
    profil = [(1.05 + 0.2 * math.cos(a), 0.34 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 15)]
    ri.drejet(profil, 72, (0, H, 0), 'x', MESSING)
    for s in (-1, 1):
        ri.drejet(rund([(0.9, s * 0.26), (0.98, s * 0.36, 0.02), (1.16, s * 0.36, 0.02), (1.22, s * 0.24)]), 72, (0, H, 0), 'x', (0.62, 0.42, 0.16))
    O['ring_metal'] = ri.mesh('ring_metal', M['metal'])

    # ---------- Kontakten på skinnen: Den glider hen til det sidste batteris plus (om (0, 0, 0) = pluspolens spids på aksen) ----------
    ko = Form()
    dy, dz = sy - ay, sz - az
    ko.kasse((0.8, 0.62, 0.62), (0.42, dy, dz), 0.08, 2, tone=MESSING)
    ko.kasse((0.12, 0.34, -dz + 0.1), (0.3, dy - 0.38, dz / 2), 0.03, 1, tone=KOBBER)
    ko.kasse((0.12, dy - 0.2, 0.42), (0.3, (dy - 0.5) / 2, 0), 0.03, 1, tone=KOBBER)
    ko.drejet(rund([(0, 0), (0.22, 0.0, 0.04), (0.3, 0.1, 0.05), (0.3, 0.3)]), 24, (0, 0, 0), 'x', KOBBER)
    O['kontakt_metal'] = ko.mesh('kontakt_metal', M['metal'])
    kl = Form().drejet(rund([(0.14, 0.3), (0.2, 0.36, 0.03), (0.2, 0.52, 0.03), (0.44, 0.6, 0.06), (0.5, 0.8, 0.12), (0.36, 1.0, 0.1), (0, 1.04)], 4), 32, (0.42, dy, dz), 'y', SORT)
    O['kontakt_lak'] = kl.mesh('kontakt_lak', M['lak'])

    # ---------- AA-batteriet om (0, 0, 0): plus mod højre ----------
    h0, h1 = -AA / 2 + 0.05, AA / 2 - 0.27
    pa = Form().drejet([(R - 0.02, h0), (R, h0 + 0.03), (R, -1.2), (R, 0), (R, 1.2), (R, h1 - 0.03), (R - 0.02, h1)], 48, akse='x', uv=lambda a, r, h_: (a, (h_ - h0) / (h1 - h0)))
    O['batteri_papir'] = pa.mesh('batteri_papir', M['papir'], ret=False)
    bm_ = Form()
    bm_.drejet(rund([(R - 0.03, h1 - 0.02), (R - 0.01, h1 + 0.02, 0.02), (R - 0.05, h1 + 0.07, 0.03), (0.42, h1 + 0.08, 0.02), (0.29, h1 + 0.1, 0.03), (0.27, AA / 2, 0.05), (0, AA / 2)]), 40, akse='x', tone=STAAL)
    bm_.drejet(rund([(0, -AA / 2 + 0.03), (0.42, -AA / 2 + 0.03, 0.02), (0.5, -AA / 2, 0.02), (R - 0.05, -AA / 2, 0.03), (R - 0.01, h0 - 0.01, 0.02), (R - 0.03, h0 + 0.02)]), 40, akse='x', tone=STAAL)
    O['batteri_metal'] = bm_.mesh('batteri_metal', M['metal'])
    return O


def lav_traad(M):
    """Holderen til varmetråden: et bræt med en streg for hver ohm, to stolper af messing med porcelæn og en skinne. Og klemmen, der glider på
    skinnen (om (0, 0, 0) = det sted, den holder om tråden)."""
    lz = LAMPE[1]
    sy, sz = SKINNE_TR
    la, me_ = Form(), Form()
    la.kasse((18.6, 0.34, 5.0), (0, 0.17, lz - 0.1), 0.08, 2, tone=MAHOGNI)
    la.kasse((18.0, 0.26, 4.4), (0, 0.43, lz - 0.1), 0.1, 2, tone=MAHOGNI)
    for i in range(13):  # en streg for hver ohm, længst ved 0, 6 og 12
        lang = i % 6 == 0
        me_.kasse((0.13 if lang else 0.07, 0.05, 1.0 if lang else 0.55), (-TR + 2 * TR * i / 12, 0.565, lz + (1.3 if lang else 1.52)), 0, tone=MESSING)
    for s in (-1, 1):
        x = s * (TR + 0.42)
        la.drejet(rund([(0, 0.55), (0.95, 0.55, 0.05), (0.95, 0.8, 0.1), (0.7, 0.88, 0.05), (0.62, 1.15, 0.12), (0, 1.2)], 2), 30, (x, 0, lz), 'y', PORCELAEN)
        me_.drejet(rund([(0, 1.15), (0.42, 1.15, 0.03), (0.42, 1.3, 0.05), (0.24, 1.42, 0.06), (0.2, 1.6, 0.03), (0.2, H - 0.5, 0.03), (0.34, H - 0.42, 0.05), (0, H - 0.34)], 2), 24, (x, 0, lz), 'y', MESSING)
        me_.kasse((0.78, 0.66, 0.7), (x, H, lz), 0.08, 2, tone=MESSING)
        rillet(me_, 0.33, 0.42, (x, H + 0.33, lz), 'y', MESSING, 12)
        for z in (1.8,):
            skrue(me_, (s * 8.55, 0.56, lz - 0.1 + z), 'y', 0.17)
    me_.t = [STANG if abs(abs(p[0]) - TR - 0.42) < 0.22 and abs(p[2] - lz) < 0.22 and 1.6 <= p[1] < H - 0.45 else t for p, t in zip(me_.v, me_.t)]
    # Skinnen er skruet på den højre stolpe. Den venstre ende hviler i porcelæn, så strømmen skal gennem tråden
    me_.drejet([(0.0, -TR + 0.1), (0.15, -TR + 0.1), (0.15, 0), (0.15, TR + 0.72), (0.0, TR + 0.72)], 18, (0, sy, sz), 'x', MESSING)
    me_.kasse((0.44, 0.44, lz - sz + 0.3), (TR + 0.42, sy, (lz + sz) / 2), 0.06, 2, tone=MESSING)
    la.drejet(rund([(0, 0.55), (0.55, 0.55, 0.04), (0.55, 0.75, 0.08), (0.34, 0.9, 0.08), (0.3, sy - 0.4, 0.05), (0.42, sy - 0.3, 0.06), (0.42, sy + 0.26, 0.1), (0, sy + 0.34)], 2), 22, (-TR + 0.1, 0, sz), 'y', PORCELAEN)
    ud = {'holder_metal': me_.mesh('holder_metal', M['metal']), 'holder_lak': la.mesh('holder_lak', M['lak'])}
    # ---------- Klemmen ----------
    km, kl = Form(), Form()
    dy, dz = sy - H, sz - lz
    km.kasse((1.0, 0.66, 0.66), (0, dy, dz), 0.09, 2, tone=MESSING)
    km.kasse((0.62, -dy + 0.1, 0.13), (0, dy / 2 + 0.16, dz + 0.2), 0.03, 1, tone=KOBBER)
    km.kasse((0.62, 0.13, -dz + 0.1), (0, 0.27, dz / 2 + 0.18), 0.03, 1, tone=KOBBER)
    km.kasse((0.5, 0.2, 0.52), (0, 0.13, 0.02), 0.04, 2, tone=MESSING)
    km.kasse((0.5, 0.2, 0.52), (0, -0.14, 0.02), 0.04, 2, tone=MESSING)
    km.drejet(rund([(0, 0.3), (0.34, 0.3, 0.03), (0.34, 0.42, 0.04), (0.17, 0.46, 0.03), (0.17, 0.7)], 2), 20, (0, 0, 0.02), 'y', MESSING)
    kl.drejet(rund([(0.15, 0.62), (0.3, 0.66, 0.05), (0.36, 0.85, 0.08), (0.62, 1.05, 0.14), (0.68, 1.34, 0.18), (0.5, 1.62, 0.16), (0, 1.68)], 4), 40, (0, 0, 0.02), 'y', SORT)
    ud['klemme_metal'] = km.mesh('klemme_metal', M['metal'])
    ud['klemme_lak'] = kl.mesh('klemme_lak', M['lak'])
    return ud


def kopi(o, pos, drej=0):
    k = o.copy()
    bpy.context.scene.collection.objects.link(k)
    k.location = P(*pos)
    k.rotation_euler = (0, 0, drej)
    return k


GLAS = ('roer_glas', 'paere_glas', 'stilk_glas')
LAMPENS = ('lampe_metal', 'lampe_lak', 'baerer_metal')
TRAADENS = ('holder_metal', 'holder_lak', 'klemme_metal', 'klemme_lak')


def stil(O):
    """Stiller ringene op og lægger batterierne på deres to pladser hver. Giver (ringene, på bordet, i røret)."""
    ringe = [kopi(O['ring_metal'], (s * RING, 0, LAMPE[1])) for s in (-1, 1)]
    bat = [O['batteri_papir'], O['batteri_metal']]
    loese = [[kopi(q, (x, R, z), v) for q in bat] for x, z, v in LOES]
    roer = [[kopi(q, (x, *AKSE)) for q in bat] for x in PLADS]
    for n in ('ring_metal', 'batteri_papir', 'batteri_metal', 'kontakt_metal', 'kontakt_lak', *GLAS, *TRAADENS):
        O[n].hide_render = True
    return ringe, loese, roer


def ledning(ind=1.9):
    """Ledningen findes kun i browseren. Her er den med, så den kaster skygge."""
    f = Form()
    for s in (-1, 1):
        p = [np.array(q) for q in ((s * ind, H, LAMPE[1]), (s * 11.4, H, LAMPE[1]), (s * 12.6, H - 0.1, LAMPE[1] + 1.2), (s * 12.9, 1.8, 3.8), (s * 12.2, AKSE[0], AKSE[1]), (s * 11.6, AKSE[0], AKSE[1]))]
        for a, b in zip(p, p[1:]):
            l = np.linalg.norm(b - a)
            u = (b - a) / l
            v = np.cross(u, [0, 0, 1.0] if abs(u[2]) < 0.9 else [0, 1.0, 0])
            v /= np.linalg.norm(v)
            w = np.cross(u, v)
            f.drejet([(0, 0), (0.16, 0), (0.16, l), (0, l)], 10, (0, 0, 0), 'y', tag=lambda c, h_, q, a=a, u=u, v=v, w=w: tuple(a + u * h_ + v * c + w * q))
    return f.mesh('ledning', lak('ledning', 0.5))


def pæren(styrke=1.0, r=0.5):
    p = bpy.data.lights.new('paere', 'POINT')
    p.energy, p.shadow_soft_size = styrke, r
    o = bpy.data.objects.new('paere', p)
    o.location = P(LAMPE[0], TRAAD, LAMPE[1])
    bpy.context.scene.collection.objects.link(o)
    return o


# ---------- Delopgaverne ----------
def del_tegn():
    """Batteriets papir: petroleumsblåt med en gylden plus-ende, en sort minus-ende og "1,5 V" to steder rundt. Tegnes liggende (som man ser
    det) og vendes. Minus har sit eget sorte felt, så det ikke læses sammen med tallet ("-1,5 V" eller "11,5 V")."""
    L, O_ = 2048, 1792  # langs batteriet (minus til venstre) og rundt om (nedad)
    im = Image.new('RGB', (L, O_), (13, 82, 92))
    g = ImageDraw.Draw(im)
    guld, creme = (232, 182, 78), (246, 236, 212)
    g.rectangle([1500, 0, L, O_], fill=guld)
    g.rectangle([0, 0, 300, O_], fill=(16, 18, 22))
    for a, b, c in ((1470, 1482, guld), (1500, 1508, (120, 84, 28)), (L - 34, L - 26, (150, 108, 36)), (24, 32, guld), (300, 314, guld)):
        g.rectangle([a, 0, b, O_], fill=c)
    fo, lille = ImageFont.truetype(FONT, 400), ImageFont.truetype(FONT, 92)
    for i in range(2):
        y = round(O_ * (0.19 + 0.5 * i))  # vendt mod et kamera 22° over bordet
        g.text((890, y - 20), '1,5 V', font=fo, fill=creme, anchor='mm')
        g.text((890, y + 235), 'AA', font=lille, fill=guld, anchor='mm')
        x = 1775
        g.rounded_rectangle([x - 130, y - 32, x + 130, y + 32], 14, fill=(34, 24, 12))
        g.rounded_rectangle([x - 32, y - 130, x + 32, y + 130], 14, fill=(34, 24, 12))
        g.rounded_rectangle([168 - 88, y - 26, 168 + 88, y + 26], 12, fill=creme)
        yy = y + O_ // 4
        g.line([(330, yy), (1440, yy)], fill=(40, 118, 126), width=8)
    im = im.filter(ImageFilter.GaussianBlur(1.6))
    a = np.asarray(im, dtype=np.float32) / 255
    a = np.transpose(a, (1, 0, 2))[::-1]  # (rækkerne er langs batteriet med plus øverst, søjlerne er rundt om)
    gem(HER, 'batteri', a, 86, (896, 1024), (448, 512))


def del_lys():
    """Bordets lys set ovenfra: pærens (paere), nattens (nat) og skyggen fra hvert batteri på bordet og i røret."""
    B, Hh = (384, 256) if HURTIG else (960, 640)
    tom()
    O = lav_dele()
    ringe, loese, roer = stil(O)
    traad = ledning()
    sc = bpy.context.scene
    lampe = {'pos': (-26.0, 34.0, 30.0), 'mod': (0, 0, 2), 'vinkel': 0.6, 'r': 4.0, 'styrke': 0.0}
    sæt_rum(lampe, skala=1.1)
    ting = set(O.values()) | set(ringe) | {q for x in loese + roer for q in x} | {traad}
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in ting]
    for q in sc.objects:
        if q.type == 'MESH' and q is not O['bord']:
            q.visible_camera = False
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], MIDT, 24)
    sc.camera.data.clip_end = 90
    alle = [q for x in loese + roer for q in x]

    def vis(gruppe):
        for q in alle:
            q.hide_render = q not in gruppe
    maal = lambda a: f'middel {a.reshape(-1, 3).mean(0).round(3)}, højst {np.percentile(a, 99.5).round(3)}'
    vis([])
    a = np.maximum(udjævn(gengiv('nat', B // 2, Hh // 2, 256, 4), 2.0), 1e-4)
    print('  natten:', maal(a))
    gem(HER, 'nat', srgb(a / LYS_NAT), 90, (256, 170), (128, 85))
    # Pæren alene. Væggene i rummet er med, så noget af lyset kommer tilbage
    for q in rum:
        if 'rude' in q.name or q.name.startswith('ild'):
            q.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    po = pæren(3600)
    a = np.maximum(udjævn(gengiv('paere', B, Hh, 256, 4), 1.2), 1e-4)
    print('  pæren:', maal(a))
    gem(HER, 'paere', srgb(a / LYS_BORD), 92, (768, 512), (384, 256))
    # Skyggerne: kun det direkte lys, med og uden batteriet, så resten ikke regnes to gange
    hvid = Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0)
    O['bord'].data.materials[0] = hvid
    for q in rum:
        q.hide_render = True
    faste = [q for q in ting if q not in alle and q is not O['bord']]
    før = {q: q.hide_render for q in faste}
    for q in faste:
        q.hide_render = True
    vis([])
    d0 = np.maximum(gengiv('d0', B // 2, Hh // 2, 96, 0).mean(-1), 1e-5)
    for navn, grupper in (('skygger-loese', loese), ('skygger-roer', roer)):
        lag = []
        for i, x in enumerate(grupper):
            vis(x)
            lag.append(np.clip(gengiv(f'{navn}{i}', B // 2, Hh // 2, 96, 0).mean(-1) / d0, 0, 1))
        a = np.clip(udjævn(np.dstack(lag), 0.7), 0, 1)
        # (en kant med lys rundt om, så intet lag slutter i en skygge)
        gem(HER, navn, a, 90, (480, 320), (240, 160))


def del_traad():
    """Bordets lys, når varmetråden har taget lampens plads: natten med holderen på bordet (nat-traad) og lyset fra den halvdel af tråden, der
    gløder ved 6 ohm (traad). De fire batterier ligger i røret, for ellers gløder den ikke så stærkt."""
    B, Hh = (384, 256) if HURTIG else (960, 640)
    tom()
    O = lav_dele()
    ringe, loese, roer = stil(O)
    for n in LAMPENS:
        O[n].hide_render = True
    for n in ('holder_metal', 'holder_lak'):
        O[n].hide_render = False
    for o, s in zip(ringe, (-1, 1)):
        o.location = P(s * RING_TR, 0, LAMPE[1])
    klemme = [kopi(O[n], (0, H, LAMPE[1])) for n in ('klemme_metal', 'klemme_lak')]
    for q in klemme:
        q.hide_render = False
    traad = ledning(TR + 0.8)
    sc = bpy.context.scene
    sæt_rum({'pos': (-26.0, 34.0, 30.0), 'mod': (0, 0, 2), 'vinkel': 0.6, 'r': 4.0, 'styrke': 0.0}, skala=1.1)
    alle = [q for x in loese + roer for q in x]
    ting = set(O.values()) | set(ringe) | set(alle) | {traad} | set(klemme)
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in ting]
    for q in sc.objects:
        if q.type == 'MESH' and q is not O['bord']:
            q.visible_camera = False
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], MIDT, 24)
    sc.camera.data.clip_end = 90
    for q in alle:
        q.hide_render = True
    a = np.maximum(udjævn(gengiv('nat-traad', B // 2, Hh // 2, 256, 4), 2.0), 1e-4)
    gem(HER, 'nat-traad', srgb(a / LYS_NAT), 90, (256, 170), (128, 85))
    for q in rum:
        if 'rude' in q.name or q.name.startswith('ild'):
            q.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for x in roer:
        for q in x:
            q.hide_render = False
    n = 14
    for i in range(n):
        po = pæren(700 / n, 0.12)
        po.location = P(-TR + TR * (i + 0.5) / n, H, LAMPE[1])
    a = np.maximum(udjævn(gengiv('traad', B, Hh, 384, 4), 1.4), 1e-4)
    print(f'  tråden: middel {a.reshape(-1, 3).mean(0).round(3)}, 99 % {np.percentile(a, 99):.3f}, 99,7 % {np.percentile(a, 99.7):.3f}')
    gem(HER, 'traad', srgb(a / np.percentile(a, 99.7)), 92, (768, 512), (384, 256))


def del_rum():
    """Værelset bag bordet, set fra bordet: pærens lys på væggene (rum-paere) og vinduets nattelys (rum-nat). Kun et bånd om vandret er med."""
    tom()
    sc = bpy.context.scene
    ti = set()
    lampe = {'pos': (-26.0, 34.0, 30.0), 'mod': (0, 0, 2), 'vinkel': 0.6, 'r': 4.0, 'styrke': 0.0}
    S = 1.0
    sæt_rum(lampe, skala=S)
    før = {q.name for q in sc.objects}
    for q in list(sc.objects):
        if q.type == 'LIGHT':
            q.hide_render = True
        if q.name.startswith('ild'):
            q.hide_render = True
    # En reol med bøger på bagvæggen til højre for vinduet, og to billeder i rammer
    tal = np.random.default_rng(11)
    bg = Form()
    z0 = -95 * S + 6
    for y in (-14, 9, 32, 55, 78):
        bg.kasse((74, 1.6, 11), (50, y, z0), 0.2, 1, tone=(0.13, 0.066, 0.034))
    for x in (13, 87):
        bg.kasse((1.8, 96, 11), (x, 32, z0), 0.2, 1, tone=(0.13, 0.066, 0.034))
    farver = [(0.30, 0.045, 0.03), (0.06, 0.13, 0.09), (0.05, 0.09, 0.19), (0.34, 0.20, 0.07), (0.16, 0.08, 0.045), (0.36, 0.30, 0.20), (0.09, 0.05, 0.10)]
    for hylde in range(4):
        x = 15.0
        y = -13.2 + 23 * hylde
        while x < 84:
            t, hh = 2.4 + tal.random() * 3.2, 13 + tal.random() * 6.5
            if tal.random() < 0.88:
                bg.kasse((t - 0.25, hh, 8), (x + t / 2, y + hh / 2, z0 + 0.5), 0.15, 1, tone=farver[tal.integers(len(farver))])
                if tal.random() < 0.5:
                    bg.kasse((t - 0.2, 0.7, 8.1), (x + t / 2, y + hh * 0.8, z0 + 0.52), 0.05, 1, tone=(0.75, 0.55, 0.24))
            x += t
    bg.mesh('reol', lak('reol', 0.6))
    for x, y, b, h in ((-78, 44, 22, 30),):
        r = Form().kasse((b, h, 1.4), (x, y, -95 * S + 2), 0.3, 1, tone=(0.55, 0.38, 0.15)).kasse((b - 4, h - 4, 1.6), (x, y, -95 * S + 2.1), 0, 1, tone=(0.40, 0.36, 0.28))
        r.mesh('ramme', lak('ramme', 0.5))
    k = bpy.data.cameras.new('rundt')
    k.type = 'PANO'
    k.panorama_type = 'EQUIRECTANGULAR'
    k.latitude_min, k.latitude_max = math.radians(-60), math.radians(60)
    o = bpy.data.objects.new('rundt', k)
    o.location = P(0, 12, 6)
    o.rotation_euler = (math.pi / 2, 0, 0)  # midten af billedet er −z (bagvæggen)
    sc.collection.objects.link(o)
    sc.camera = o
    B, Hh = (768, 256) if HURTIG else (1536, 512)
    maal = lambda a: f'middel {a.reshape(-1, 3).mean(0).round(4)}, højst {np.percentile(a, 99.5).round(3)}'
    nat = udjævn(gengiv('rum-nat', B, Hh, 128, 4), 2.4 if not HURTIG else 1.2)
    for q in sc.objects:
        if 'rude' in q.name:
            q.data.materials[0] = Noder('moerk rude').principled(Base_Color=(0.02, 0.025, 0.035, 1), Roughness=0.15)
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    p = pæren(60000, 2.0)
    p.location = P(0, 14, 0)
    p.visible_camera = False
    paere = udjævn(gengiv('rum-paere', B, Hh, 192, 4), 2.4 if not HURTIG else 1.2)
    print('  natten:', maal(nat), ' pæren:', maal(paere))
    # Lagt om til gennemsnit, så js' tal (RUM_PAERE og RUM_NAT) ikke afhænger af lampen her
    gem(HER, 'rum-nat', srgb(np.clip(nat / np.percentile(nat, 99.8), 0, 1)), 86, (768, 256), (512, 170))
    gem(HER, 'rum-paere', srgb(np.clip(paere / np.percentile(paere, 99.5), 0, 1)), 86, (1024, 340), (512, 170))


def del_model():
    """bord.glb og den lettere bord-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'bord-lille'), (1.0, 'bord')):
        tom()
        O = lav_dele()
        ringe, loese, roer = stil(O)
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 4.0
        alle = [q for x in loese + roer for q in x]
        ud = {}
        for n, o in O.items():
            if n == 'bord' or n in GLAS:
                continue
            slags = n.split('_')[0]
            for m in LAMPENS + TRAADENS:  # (lampen og varmetråden står der aldrig på samme tid)
                O[m].hide_render = (m in LAMPENS) == (slags in ('holder', 'klemme')) or m.startswith('klemme')
            for q in alle + ringe:
                q.hide_render = q in alle or slags == 'ring'
            skjult = {q: q.hide_render for q in O.values()}
            o.hide_render = False
            # Batteriet i røret, kontakten på skinnen og ringen på bordet, så udsynet passer til stedet
            if slags == 'batteri':
                o.location = P(PLADS[1], *AKSE)
                for m in ('batteri_papir', 'batteri_metal'):
                    O[m].location, O[m].hide_render = P(PLADS[1], *AKSE), False
            if slags == 'kontakt':
                o.location = P(5.05, *AKSE)
            if slags == 'klemme':
                for m in ('klemme_metal', 'klemme_lak'):
                    O[m].location, O[m].hide_render = P(0, H, LAMPE[1]), False
            if slags == 'ring':
                o.location = P(RING, 0, LAMPE[1])
            ao = bag_punkter(o, 'AO', 128).mean(-1)
            for q, w in skjult.items():
                q.hide_render = w
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb(O, ud, ('bord', 'batteri_papir'), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('tegn', 'lys', 'traad', 'rum', 'model')}, ('tegn', 'lys', 'traad', 'rum', 'model'))
