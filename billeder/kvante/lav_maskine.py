# Kvantecomputeren fra Blender ("den gyldne lysekrone", K2 i docs/drejebog-kvantecomputer.md): plader, stænger, snoede rør, ledninger,
# kobberholderen og chippen. Alt er lavet her: ingen færdige modeller eller billeder. Det er vores egen form af den slags maskine, der
# skal være iskold, uden et firmas mærke. Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_maskine.py skitse <mappe til billederne> [--hurtig]
#
# Koordinater som i appen: y op, x til højre, z mod kameraet. Øverste plade er y = 0, og maskinen hænger nedad.
# Det, der gentages (stænger, ledninger, skruer, dæmpere), er én form i DELE og en liste med pladser i PLADSER.
import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

GULD = (1.0, 0.70, 0.29)
GULD_LYS = (1.0, 0.78, 0.42)
KOBBER_ = (0.93, 0.47, 0.27)
STAAL_ = (0.72, 0.74, 0.78)
MOERK = (0.10, 0.11, 0.13)

# Pladerne oppefra: y (oversiden), radius, tykkelse, tone
PLADER = [
    ('top', 0.0, 3.00, 0.18, STAAL_),
    ('p50', -1.85, 2.72, 0.13, GULD),
    ('p4', -3.60, 2.42, 0.13, GULD),
    ('still', -5.00, 2.08, 0.12, GULD),
    ('kold', -6.25, 1.84, 0.12, GULD),
    ('bund', -7.60, 1.66, 0.14, GULD),
]
CHIP_Y = -9.12
RUNDT = 72


def flad(form, ydre, huller, y0, y1, tone, fas=0.018, n=RUNDT):
    """En rund plade med rigtige huller: huller er [(x, z, r)] eller [(x, z, bredde, dybde, vinkel)]."""
    n = max(24, int(n * F.DETALJE))
    ringe = [[(ydre * math.cos(2 * math.pi * i / n), ydre * math.sin(2 * math.pi * i / n)) for i in range(n)]]
    for h in huller:
        if len(h) == 3:
            x, z, r = h
            m = max(10, int(round((14 + 26 * r) * F.DETALJE)))
            ringe.append([(x + r * math.cos(2 * math.pi * i / m), z + r * math.sin(2 * math.pi * i / m)) for i in range(m)])
        else:
            x, z, b, d, a = h
            c, s = math.cos(a), math.sin(a)
            ringe.append([(x + c * px - s * pz, z + s * px + c * pz) for px, pz in ((-b / 2, -d / 2), (b / 2, -d / 2), (b / 2, d / 2), (-b / 2, d / 2))])
    for y, op in ((y1, True), (y0, False)):
        bm = bmesh.new()
        kanter = []
        for k, ring in enumerate(ringe):
            f = (ydre - fas) / ydre if k == 0 else 1
            vs = [bm.verts.new((x * f, y, z * f)) for x, z in ring]
            kanter += [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
        bmesh.ops.triangle_fill(bm, edges=kanter, use_beauty=True, use_dissolve=False, normal=(0, 1 if op else -1, 0))
        bm.verts.index_update()
        form.til([tuple(v.co) for v in bm.verts], [tuple(v.index for v in g.verts) for g in bm.faces], tone)
        bm.free()
    # Kanten og hullernes vægge
    for k, ring in enumerate(ringe):
        lag = [((ydre - fas) / ydre, y1), (1, y1 - fas), (1, y0 + fas), ((ydre - fas) / ydre, y0)] if k == 0 else [(1, y1), (1, y0)]
        m = len(ring)
        v = [(x * f, y, z * f) for f, y in lag for x, z in ring]
        fl = [(a * m + i, a * m + (i + 1) % m, (a + 1) * m + (i + 1) % m, (a + 1) * m + i) for a in range(len(lag) - 1) for i in range(m)]
        form.til(v, fl, tone)
    return form


def rør(form, punkter, r, n=10, tone=(1, 1, 1), lukket=False):
    """Et rør langs en bane (punkterne er allerede tætte nok). Rammen føres med uden at dreje."""
    n = max(5, int(round(n * F.DETALJE)))
    p = np.array(punkter, float)
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    u = np.cross(t[0], (0.3, 0.1, 1.0))
    u /= np.linalg.norm(u)
    v = []
    for i in range(len(p)):
        u = u - t[i] * np.dot(u, t[i])
        u /= np.linalg.norm(u)
        w = np.cross(t[i], u)
        v += [tuple(p[i] + r * (math.cos(a) * u + math.sin(a) * w)) for a in 2 * np.pi * np.arange(n) / n]
    f = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(p) - 1) for k in range(n)]
    if not lukket:
        f += [tuple(range(n)), tuple(range((len(p) - 1) * n, len(p) * n))]
    return form.til(v, f, tone)


def glat(punkter, n=8):
    """En blød kurve (Catmull-Rom) gennem punkterne."""
    n = max(3, int(round(n * F.DETALJE)))
    p = [np.array(q, float) for q in punkter]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    ud = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            ud.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    ud.append(p[-2])
    return ud


def spiral(r, y0, y1, vind, n=22, start=0.0):
    k = int(vind * n * max(F.DETALJE, 0.6))
    return [(r * math.cos(start + 2 * math.pi * vind * i / k), y0 + (y1 - y0) * i / k, r * math.sin(start + 2 * math.pi * vind * i / k)) for i in range(k + 1)]


# ---------- Pladserne ----------
def kreds(antal, r, start=0.0):
    return [(r * math.cos(start + 2 * math.pi * i / antal), r * math.sin(start + 2 * math.pi * i / antal), start + 2 * math.pi * i / antal) for i in range(antal)]


# Ledningerne står i lige rækker i to "kamme" (foran og bagved midten), som i de rigtige maskiner
KAMME = [(0.0, 0.98, 8, 0.0), (0.0, -0.98, 8, math.pi)]  # x, z, antal, vendt
LEDNING_AFST = 0.18


def ledninger(plade):
    """[(x, z, drejning)] for ledningerne under en plade. De samme steder på alle plader, så linjerne følges hele vejen ned."""
    ud = []
    for x, z, antal, v in KAMME:
        for række in (0, 1):
            for i in range(antal):
                ud.append((x + (i - (antal - 1) / 2) * LEDNING_AFST, z + (0.20 if z > 0 else -0.20) * række, v, række))
    return ud


def lav_dele():
    """Formerne (én af hver) og pladserne: { navn: [Matrix, ...] } i appens koordinater."""
    guld, blank = metal('guld', 0.17), metal('blank', 0.22)
    O, PL = {}, {}

    def enkelt(navn, form, mat, vinkel=40):
        O[navn] = form.mesh(navn, mat, vinkel)
        PL[navn] = [Matrix.Identity(4)]

    def sæt(navn, x, y, z, drej=0.0, sk=(1, 1, 1)):
        PL.setdefault(navn, []).append(Matrix.Translation((x, y, z)) @ Matrix.Rotation(-drej, 4, 'Y') @ Matrix.Diagonal((*sk, 1)))

    # Pladerne med huller: midt i, runde åbninger på siderne og ét aflangt hul til hver kam af ledninger
    stang_r = [2.5, 2.2, 1.9, 1.7, 1.5]
    for i, (navn, y, r, tyk, tone) in enumerate(PLADER):
        f = Form()
        huller = []
        if i:
            for x, z, antal, v in KAMME:
                huller.append((x, z + (0.10 if z > 0 else -0.10), antal * LEDNING_AFST + 0.02, 0.40, 0))
            rs = r * 0.62
            for x, z, _ in ((rs, 0, 0), (-rs, 0, 0)):
                huller.append((x, z, 0.24 if i < 4 else 0.17))
            for x, z, _ in kreds(4, r * 0.80, math.pi / 4):
                huller.append((x, z, 0.11 if i < 4 else 0.08))
            if i < 4:
                huller.append((0, 0, 0.30))
        flad(f, r, huller, y - tyk, y, tone)
        # Kraver om åbningerne
        if i:
            for x, z, _ in ((rs, 0, 0), (-rs, 0, 0)):
                q = 0.24 if i < 4 else 0.17
                f.drejet(rund([(q, 0), (q + 0.07, 0), (q + 0.07, 0.035, 0.012), (q, 0.035)], 1), 40, (x, y, z), 'y', GULD_LYS)
                sæt_skruer = kreds(8, q + 0.036)
                for a, b, _v in sæt_skruer:
                    sæt('skrue', x + a, y + 0.035, z + b, sk=(0.62,) * 3)
            # Skruer langs kanten
            for a, b, _v in kreds(28 if i < 3 else 20, r - 0.09, 0.05):
                sæt('skrue', a, y, b)
        enkelt(f'plade_{navn}', f, guld if i else blank, 30)
    # En tyk ring på topflangen og tre rør op i loftet
    t = Form()
    t.drejet(rund([(2.9, 0), (3.18, 0), (3.18, 0.10, 0.03), (2.9, 0.10)]), 96, (0, -0.13, 0), 'y', STAAL_)
    for x, z, r, h in ((0, -0.1, 0.40, 1.6), (1.25, -0.35, 0.24, 1.6), (-1.25, -0.35, 0.24, 1.6), (0.75, 1.0, 0.13, 1.6), (-0.75, 1.0, 0.13, 1.6)):
        t.drejet(rund([(r + 0.10, 0), (r + 0.10, 0.09, 0.02), (r, 0.10, 0.02), (r, h)]), 44, (x, 0, z), 'y', STAAL_)
        for a, b, _v in kreds(8, r + 0.055):
            sæt('skrue', x + a, 0.09, z + b, sk=(0.9,) * 3)
    enkelt('top_rør', t, blank)

    # Den ene stang: længden 1 (strækkes), med et hoved for hver ende
    O['stang'] = Form().drejet([(0.050, -1.0), (0.050, 0.0)], 18, tone=(1, 1, 1)).mesh('stang', blank)
    O['fod'] = Form().drejet(rund([(0.05, 0), (0.105, 0), (0.105, 0.05, 0.012), (0.075, 0.062, 0.01), (0.075, 0.13, 0.012), (0.05, 0.14)], 1), 20, tone=GULD_LYS).mesh('fod', guld)
    for i in range(5):
        oy, ny = PLADER[i][1] - PLADER[i][3], PLADER[i + 1][1]
        r = min(PLADER[i + 1][2] - 0.21, stang_r[i])
        for x, z, a in kreds(6 if i < 3 else 6, r, math.pi / 6 if i % 2 == 0 else math.pi / 6):
            sæt('stang', x, oy, z, sk=(1, oy - ny, 1))
            sæt('fod', x, ny, z)
            PL['fod'].append(Matrix.Translation((x, oy, z)) @ Matrix.Rotation(math.pi, 4, 'X'))
    # Skruen
    O['skrue'] = Form().drejet(rund([(0, 0.032), (0.020, 0.032), (0.034, 0.024, 0.008), (0.034, 0)], 1), 10, tone=GULD_LYS).mesh('skrue', guld)

    # Ledningen: længden 1, med en U-bue midt på (den tager imod, når metallet trækker sig sammen i kulden)
    def ledning(dyb, n=26):
        n = max(12, int(n * F.DETALJE))
        u = np.linspace(0, 1, n + 1)
        bue = np.where((u > 0.2) & (u < 0.8), np.sin(np.pi * (u - 0.2) / 0.6) ** 2, 0)
        return [(0, 0, 0)] + [(0, -0.12 - 0.76 * q, dyb * w) for q, w in zip(u, bue)] + [(0, -1, 0)]
    for navn, tone, mat in (('ledning', STAAL_, blank), ('ledning_kobber', KOBBER_, guld)):
        O[navn] = rør(Form(), ledning(0.30), 0.030, 9, tone).mesh(navn, mat, 60)
    # Dæmperen under hver plade og stikket ovenpå
    O['daemper'] = Form().drejet(rund([(0, 0), (0.040, 0), (0.040, -0.05, 0.008), (0.052, -0.06, 0.006), (0.052, -0.19, 0.008), (0.038, -0.20, 0.006), (0.038, -0.26, 0.008), (0, -0.26)], 1), 12, tone=GULD_LYS).mesh('daemper', guld)
    # Broen, som en kam af stik sidder i (fylder det aflange hul)
    b = 8 * LEDNING_AFST + 0.14
    bro = Form().kasse((b, 0.05, 0.52), (0, 0.025, 0), 0.012, 1, tone=KOBBER_)
    O['bro'] = bro.mesh('bro', guld)
    for i in range(6):
        y, tyk = PLADER[i][1], PLADER[i][3]
        for x, z, antal, v in KAMME:
            sæt('bro', x, y, z + (0.10 if z > 0 else -0.10))
        for x, z, v, række in ledninger(i):
            if i:
                sæt('daemper', x, y + 0.05 + 0.20, z, sk=(0.8, 0.8, 0.8))
            if i < 5:
                ny = PLADER[i + 1][1]
                sæt('daemper', x, y - tyk, z)
                L = (y - tyk - 0.26) - (ny + 0.25)
                sæt('ledning_kobber' if række else 'ledning', x, y - tyk - 0.24, z, v, (1, L + 0.03, 1 if i > 2 else 1.3))

    # Kølehovedet: to trin af stål med kobberklodser og bløde bånd (til højre), ned til 4 K
    k = Form()
    x = PLADER[1][2] * 0.62
    k.drejet([(0.17, -0.17), (0.17, PLADER[1][1] + 0.22)], 36, (x, 0, 0), 'y', STAAL_)
    k.drejet([(0.13, PLADER[1][1] + 0.05), (0.13, PLADER[2][1] + 0.36)], 32, (x, 0, 0), 'y', STAAL_)
    enkelt('koel_staal', k, blank)
    k = Form()
    for y, r, h in ((PLADER[1][1] + 0.05, 0.30, 0.26), (PLADER[2][1] + 0.12, 0.25, 0.32)):
        k.drejet(rund([(0, 0), (r, 0, 0.02), (r, h, 0.02), (0, h)]), 40, (x, y, 0), 'y', KOBBER_)
        for j in range(3):
            k.drejet(rund([(r - 0.01, 0), (r + 0.02, 0.005), (r + 0.02, 0.025), (r - 0.01, 0.03)], 1), 40, (x, y + 0.04 + j * h * 0.32, 0), 'y', KOBBER_)
    enkelt('koel_kobber', k, guld)

    # Varmevekslerne: en tæt spiral til venstre under 4 K-pladen, og en stor om midten under still-pladen
    s = Form()
    x = -PLADER[3][2] * 0.62
    rør(s, [(x + a, y, c) for a, y, c in spiral(0.23, PLADER[2][1] - 0.22, PLADER[3][1] + 0.25, 11)], 0.034, 9, STAAL_)
    enkelt('spiral_lille', s, blank, 60)
    s = Form()
    rør(s, spiral(0.46, PLADER[3][1] - 0.24, PLADER[4][1] + 0.20, 7), 0.052, 10, KOBBER_)
    enkelt('spiral_stor', s, guld, 60)
    # Still: en lav, blank beholder på still-pladen
    s = Form()
    s.drejet(rund([(0, 0), (0.56, 0, 0.02), (0.56, 0.42, 0.05), (0.20, 0.47, 0.03), (0.16, 0.60, 0.02), (0.16, 1.27), (0, 1.27)]), 52, (0, PLADER[3][1], 0), 'y', GULD_LYS)
    enkelt('still', s, guld)
    # Under den kolde plade: skiver af sølv (varmevekslere) og blandekammeret på den nederste plade
    s = Form()
    y0, y1 = PLADER[4][1] - PLADER[4][3], PLADER[5][1]
    for j in range(6):
        y = y0 - 0.12 - j * 0.085
        s.drejet(rund([(0.0, 0), (0.40, 0, 0.012), (0.40, 0.05, 0.012), (0.0, 0.05)], 1), 44, (0, y - 0.05, 0), 'y', (0.93, 0.92, 0.90))
    s.drejet([(0.09, y1), (0.09, y0)], 24, tone=STAAL_)
    enkelt('skiver', s, blank)
    s = Form()
    s.drejet(rund([(0, 0), (0.47, 0), (0.47, 0.06, 0.015), (0.40, 0.07, 0.01), (0.40, 0.44, 0.05), (0.16, 0.50, 0.03), (0.13, 0.56, 0.02), (0, 0.56)]), 52, (0, y1, 0), 'y', GULD_LYS)
    for a, b, _v in kreds(12, 0.435):
        sæt('skrue', a, y1 + 0.06, b, sk=(0.8,) * 3)
    enkelt('kammer', s, guld)

    # Nederst: en holder af kobber med chippen forrest
    h = Form()
    y = PLADER[5][1] - PLADER[5][3]
    h.kasse((1.16, 0.09, 0.50), (0, y - 0.045, 0), 0.02, 2, tone=KOBBER_)
    for sx in (-1, 1):
        h.kasse((0.12, 1.98, 0.30), (sx * 0.50, y - 1.05, 0), 0.02, 2, tone=KOBBER_)
        for yy in (0.35, 0.8, 1.25, 1.75):
            h.drejet(rund([(0, 0.0), (0.035, 0), (0.035, 0.02, 0.006), (0, 0.02)], 1), 14, (sx * 0.50, y - yy, 0.15), 'z', GULD_LYS)
    h.kasse((1.12, 0.12, 0.30), (0, y - 2.05, 0), 0.02, 2, tone=KOBBER_)
    h.kasse((0.90, 0.90, 0.08), (0, CHIP_Y, -0.02), 0.015, 2, tone=KOBBER_)
    enkelt('holder', h, guld)
    # Rammen om chippen: guld med et vindue, og stik hele vejen rundt
    g = Form()
    for sx, sy, b, hh in ((0, 0.335, 0.86, 0.19), (0, -0.335, 0.86, 0.19), (0.335, 0, 0.19, 0.48), (-0.335, 0, 0.19, 0.48)):
        g.kasse((b, hh, 0.09), (sx, CHIP_Y + sy, 0.065), 0.012, 1, tone=GULD)
    for i in range(5):
        for a in range(4):
            u, v = (i - 2) * 0.15, 0.345
            if a > 1 and i in (0, 4) or a == 1 and i in (0, 4) or a == 3 and i in (0, 4):
                continue  # (hjørnerne har kun ét stik)
            px, py = [(u, v), (v, u), (u, -v), (-v, u)][a]
            g.drejet(rund([(0, 0), (0.044, 0), (0.044, 0.035, 0.008), (0.030, 0.04, 0.005), (0.030, 0.10, 0.006), (0, 0.10)], 1), 14, (px, CHIP_Y + py, 0.11), 'z', GULD_LYS)
    enkelt('ramme', g, guld)
    # Tynde ledninger fra den nederste plade til stikkene foroven
    s = Form()
    for i in range(5):
        u = (i - 2) * 0.15
        rør(s, glat([(u * 2.0, y, 0.92), (u * 2.0, y - 0.30, 0.92), (u * 1.7, y - 0.62, 0.80), (u * 1.15, CHIP_Y + 0.62, 0.52), (u, CHIP_Y + 0.40, 0.36), (u, CHIP_Y + 0.345, 0.20)], 7), 0.019, 8, STAAL_)
    enkelt('ledning_chip', s, blank, 60)

    # Chippen: en mørk, blank plade med ni qubits (kryds) og slyngede baner imellem
    c = Form().kasse((0.50, 0.50, 0.03), (0, CHIP_Y, 0.045), 0.004, 1, tone=(0.03, 0.08, 0.19))
    enkelt('chip', c, lak('chip', 0.22))
    m = Form()
    z = 0.0615
    for i in range(3):
        for j in range(3):
            x, yy = (i - 1) * 0.15, CHIP_Y + (j - 1) * 0.15
            m.kasse((0.070, 0.019, 0.004), (x, yy, z), 0, 1, tone=STAAL_)
            m.kasse((0.019, 0.070, 0.004), (x, yy, z), 0, 1, tone=STAAL_)
            if i < 2:
                bane = [(x + 0.036, yy, z)] + [(x + 0.048 + 0.054 * k / 7, yy + (0.022 if k % 2 else -0.022) * (0 < k < 7), z) for k in range(8)] + [(x + 0.114, yy, z)]
                rør(m, bane, 0.0036, 5, STAAL_)
            if j < 2:
                bane = [(x, yy + 0.036, z)] + [(x + (0.022 if k % 2 else -0.022) * (0 < k < 7), yy + 0.048 + 0.054 * k / 7, z) for k in range(8)] + [(x, yy + 0.114, z)]
                rør(m, bane, 0.0036, 5, STAAL_)
    enkelt('chip_baner', m, blank)
    return O, PL


# ---------- Skitsen: tre vinkler på et mørkt lærred med store, bløde lys (som i et fotostudie) ----------
def sæt_pladser(O, PL):
    B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # appens koordinater til Blenders
    for navn, o in O.items():
        for i, M in enumerate(PL[navn]):
            q = o if i == 0 else o.copy()
            if i:
                bpy.context.scene.collection.objects.link(q)
            q.matrix_world = B @ M @ B.inverted()


def studie():
    sc = bpy.context.scene

    def flade(navn, b, h, pos, mod, farve, styrke):
        bpy.ops.mesh.primitive_plane_add(size=1, location=P(*pos))
        o = bpy.context.object
        o.name = navn
        o.scale = (b, h, 1)
        o.rotation_euler = (Vector(P(*mod)) - Vector(P(*pos))).to_track_quat('Z', 'Y').to_euler()
        o.data.materials.append(Noder(navn).lys((*farve, 1), styrke))
        o.visible_camera = False
    flade('loft', 9, 9, (0, 9, 3), (0, -4, 0), (1.0, 0.90, 0.76), 4.5)
    flade('venstre', 4, 13, (-9, -4, 6), (0, -4.5, 0), (1.0, 0.88, 0.70), 5.0)
    flade('hoejre', 2.4, 13, (9.5, -4, 3), (0, -4.5, 0), (0.62, 0.78, 1.0), 4.0)
    flade('nede', 7, 5, (0, -14, 5), (0, -6, 0), (1.0, 0.72, 0.46), 0.7)
    flade('for', 5, 7, (3, -3, 24), (0, -5, 0), (1.0, 0.9, 0.78), 1.6)
    flade('bag', 9, 10, (3, -3, -11), (0, -5, 0), (0.45, 0.60, 1.0), 0.8)
    v = bpy.data.worlds.new('w')
    sc.world = v
    v.use_nodes = True
    v.node_tree.nodes['Background'].inputs[0].default_value = (0.010, 0.014, 0.028, 1)


def del_skitse():
    ud = next((a for a in sys.argv[1:] if os.path.isdir(a)), F.TMP)
    tom()
    O, PL = lav_dele()
    tæl = {n: sum(len(f.vertices) - 2 for f in o.data.polygons) for n, o in O.items()}
    print('  trekanter i filen:', sum(tæl.values()), ' tegnet:', sum(tæl[n] * len(PL[n]) for n in O), ' pladser:', sum(len(q) for q in PL.values()))
    print('  ', sorted(tæl.items(), key=lambda q: -q[1])[:12])
    sæt_pladser(O, PL)
    studie()
    sc = bpy.context.scene
    r = sc.render
    r.engine = 'CYCLES'
    c = sc.cycles
    c.samples = 24 if HURTIG else 160
    c.use_denoising = True
    c.max_bounces = c.glossy_bounces = 6
    c.sample_clamp_indirect = 6
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    r.image_settings.file_format = 'PNG'
    k = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    sc.collection.objects.link(k)
    sc.camera = k
    for navn, b, h, pos, mod, linse in (
        ('hele', 900, 1500, (5.2, -1.3, 17.6), (0, -4.2, 0), 50),
        ('midt', 900, 750, (3.4, -4.0, 7.4), (0.0, -5.75, 0), 45),
        ('chip', 900, 750, (0.65, -8.85, 2.5), (0, -8.98, 0), 50),
    ):
        k.data.lens = linse
        k.location = P(*pos)
        k.rotation_euler = (Vector(P(*mod)) - Vector(P(*pos))).to_track_quat('-Z', 'Y').to_euler()
        s = 0.5 if HURTIG else 1
        r.resolution_x, r.resolution_y = int(b * s), int(h * s)
        r.filepath = f'{ud}/maskine-{navn}.png'
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f'  {navn}: {time.time() - t:.0f} s', flush=True)


if __name__ == '__main__':
    kør({'skitse': del_skitse}, ('skitse',))
