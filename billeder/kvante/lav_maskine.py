# Kvantecomputeren fra Blender ("den gyldne lysekrone", K2 i docs/drejebog-kvantecomputer.md): plader, stænger, snoede rør, ledninger,
# kobberholderen og chippen. Alt er lavet her: ingen færdige modeller eller billeder. Det er vores egen form af den slags maskine, der
# skal være iskold, uden et firmas mærke. Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_maskine.py model [--hurtig]            (maskine.glb, maskine-lille.glb og maskine-lys*.webp, ca. 1 minut)
#   <mappe>/bl/bin/python lav_maskine.py skitse <mappe til billederne> [--hurtig]
#
# Koordinater som i appen: y op, x til højre, z mod kameraet. Øverste plade er y = 0, og maskinen hænger nedad.
# Det, der gentages (stænger, ledninger, skruer, dæmpere), er én form og en liste med pladser, som ligger i .glb-filens asset.extras.
# Lyset: Metallet spejler det samme studie i browseren (js/kvante/maskine.js, samme lamper som studie() her). Hvor meget et sted kan se af
# rummet (AO), er bagt: i et billede på pladerne (så ledninger og stænger kaster en blød, varm skygge), i hvert punkt på resten og som én
# farve for hver af de gentagne.
import json
import math
import os
import struct
import sys
import time

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

GULD = (1.0, 0.61, 0.19)  # (varmere end rigtigt guld, for browserens tonekurve gør det lyse blegere)
GULD_LYS = (1.0, 0.69, 0.28)
KOBBER_ = (0.95, 0.47, 0.25)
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


def felt(nr, op):
    """Pladens felt i billedet med det bagte lys: 4 × 3 felter, først de seks oversider og så de seks undersider."""
    k = nr + (0 if op else 6)
    return (k % 4 + 0.5) / 4, 1 - (k // 4 + 0.5) / 3


def flad(form, ydre, huller, y0, y1, tone, nr, fas=0.018, n=RUNDT):
    """En rund plade med rigtige huller: huller er [(x, z, r)] eller [(x, z, bredde, dybde, vinkel)]."""
    n = max(24, int(n * max(F.DETALJE, 0.7)))

    def uv(x, z, op):
        u, w = felt(nr, op)
        return u + x / ydre * 0.47 / 4, w + z / ydre * 0.47 / 3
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
        form.til([tuple(v.co) for v in bm.verts], [tuple(v.index for v in g.verts) for g in bm.faces], tone, [uv(v.co.x, v.co.z, op) for v in bm.verts])
        bm.free()
    # Kanten og hullernes vægge
    for k, ring in enumerate(ringe):
        lag = [((ydre - fas) / ydre, y1), (1, y1 - fas), (1, y0 + fas), ((ydre - fas) / ydre, y0)] if k == 0 else [(1, y1), (1, y0)]
        m = len(ring)
        v = [(x * f, y, z * f) for f, y in lag for x, z in ring]
        fl = [(a * m + i, a * m + (i + 1) % m, (a + 1) * m + (i + 1) % m, (a + 1) * m + i) for a in range(len(lag) - 1) for i in range(m)]
        form.til(v, fl, tone, [uv(x, z, True) for x, y, z in v])
    return form


def vend_ud(o):
    """Pladernes flader hænger ikke sammen (hver har sit felt i billedet), så retningen regnes: op, ned, ud fra kanten og ind i hullerne."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    midt = Vector((0, 0, sum(v.co.z for v in bm.verts) / len(bm.verts)))
    ydre = max(v.co.xy.length for v in bm.verts)
    for f in bm.faces:
        c = f.calc_center_median()
        if abs(f.normal.z) > 0.9:
            forkert = f.normal.z * (c.z - midt.z) < 0
        elif min(v.co.xy.length for v in f.verts) > ydre - 0.03:
            forkert = f.normal.xy.dot(c.xy) < 0
        else:
            # Hullets væg: et lille skridt langs normalen skal ende i hullet, altså væk fra pladens trekanter
            p = c + f.normal * 0.004
            forkert = any(g is not f and abs(g.normal.z) > 0.9 and g.calc_center_median().z > midt.z and bmesh.geometry.intersect_face_point(g, Vector((p.x, p.y, g.calc_center_median().z))) for g in bm.faces)
        if forkert:
            f.normal_flip()
    bm.to_mesh(me)
    bm.free()


def rør(form, punkter, r, n=10, tone=(1, 1, 1), lukket=False):
    """Et rør langs en bane (punkterne er allerede tætte nok). Rammen føres med uden at dreje."""
    n = max(6, int(round(n * F.DETALJE)))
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
def matrix(q):
    """En plads (x, y, z, drejning om y, tre størrelser, vendt på hovedet) som matrix. Den samme regning står i js/kvante/maskine.js."""
    x, y, z, drej, a, b, c, vend = q
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(drej, 4, 'Y')
    return M @ (Matrix.Rotation(math.pi, 4, 'X') if vend else Matrix.Identity(4)) @ Matrix.Diagonal((a, b, c, 1))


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
    lys_mat = Noder('lys').lys((0.55, 0.80, 1.0, 1), 0.9)
    O, PL = {}, {}

    def enkelt(navn, form, mat, vinkel=40):
        O[navn] = form.mesh(navn, mat, vinkel)
        PL[navn] = [(0, 0, 0, 0, 1, 1, 1, 0)]

    def sæt(navn, x, y, z, drej=0.0, sk=(1, 1, 1), vend=0):
        PL.setdefault(navn, []).append((x, y, z, drej, *sk, vend))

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
        flad(f, r, huller, y - tyk, y, tone, i)
        kr = Form()
        # Kraver om åbningerne
        if i:
            for x, z, _ in ((rs, 0, 0), (-rs, 0, 0)):
                q = 0.24 if i < 4 else 0.17
                kr.drejet(rund([(q, 0), (q + 0.07, 0), (q + 0.07, 0.035, 0.012), (q, 0.035)], 1), 40, (x, y, z), 'y', GULD_LYS)
                sæt_skruer = kreds(8, q + 0.036)
                for a, b, _v in sæt_skruer:
                    sæt('skrue', x + a, y + 0.035, z + b, sk=(0.62,) * 3)
            # Skruer langs kanten
            for a, b, _v in kreds(28 if i < 3 else 20, r - 0.09, 0.05):
                sæt('skrue', a, y, b)
        O[f'plade_{navn}'] = f.mesh(f'plade_{navn}', guld if i else blank, 30)
        PL[f'plade_{navn}'] = [(0, 0, 0, 0, 1, 1, 1, 0)]
        vend_ud(O[f'plade_{navn}'])
        if i:
            enkelt(f'krave_{navn}', kr, guld)
    # En tyk ring på topflangen og tre rør op i loftet
    t = Form()
    t.drejet(rund([(2.9, 0), (3.18, 0), (3.18, 0.10, 0.03), (2.9, 0.10)]), 96, (0, -0.13, 0), 'y', STAAL_)
    for x, z, r, h in ((0, -0.1, 0.40, 1.6), (1.25, -0.35, 0.24, 1.6), (-1.25, -0.35, 0.24, 1.6), (0.75, 1.0, 0.13, 1.6), (-0.75, 1.0, 0.13, 1.6)):
        t.drejet(rund([(r + 0.10, 0), (r + 0.10, 0.09, 0.02), (r, 0.10, 0.02), (r, h), (0, h)]), 44, (x, 0, z), 'y', STAAL_)
        for a, b, _v in kreds(8, r + 0.055):
            sæt('skrue', x + a, 0.09, z + b, sk=(0.9,) * 3)
    enkelt('top_rør', t, blank)

    # Den ene stang: længden 1 (strækkes), med et hoved for hver ende
    O['stang'] = Form().drejet([(0, -1.0), (0.050, -1.0), (0.050, 0.0), (0, 0.0)], 18, tone=(1, 1, 1)).mesh('stang', blank)
    O['fod'] = Form().drejet(rund([(0.05, 0), (0.105, 0), (0.105, 0.05, 0.012), (0.075, 0.062, 0.01), (0.075, 0.13, 0.012), (0.05, 0.14)], 1), 20, tone=GULD_LYS).mesh('fod', guld)
    for i in range(5):
        oy, ny = PLADER[i][1] - PLADER[i][3], PLADER[i + 1][1]
        r = min(PLADER[i + 1][2] - 0.21, stang_r[i])
        for g in (0, 50, 130, 180, 230, 310):  # (ingen midt foran: Der går ledningerne)
            x, z = r * math.cos(math.radians(g)), r * math.sin(math.radians(g))
            sæt('stang', x, oy, z, sk=(1, oy - ny, 1))
            sæt('fod', x, ny, z)
            sæt('fod', x, oy, z, vend=1)
    # Skruen
    O['skrue'] = Form().drejet(rund([(0, 0.032), (0.020, 0.032), (0.034, 0.024, 0.008), (0.034, 0)], 1), 10, tone=GULD_LYS).mesh('skrue', guld)

    # Ledningen: længden 1, med en U-bue midt på (den tager imod, når metallet trækker sig sammen i kulden)
    # Buen er tre cirkelbuer: ud, rundt og tilbage
    def ledning(R=0.155, f=0.085, v=math.radians(84)):
        p, ret = np.array([0.0, 0.0, 0.0]), 0.0
        høj = 2 * (R + f) * math.sin(v)
        p[1] = -(1 - høj) / 2
        ud = [np.zeros(3), p.copy()]
        for radius, drej, n in ((f, v, 5), (R, -2 * v, 12), (f, v, 5)):
            n = max(3, int(round(n * max(F.DETALJE, 0.6))))
            for _ in range(n):
                ret += drej / n / 2
                p = p + abs(drej) / n * radius * np.array([0, -math.cos(ret), math.sin(ret)])
                ret += drej / n / 2
                ud.append(p.copy())
        return ud + [np.array([0.0, -1.0, 0.0])]
    for navn, tone, mat in (('ledning', STAAL_, blank), ('ledning_kobber', KOBBER_, guld)):
        O[navn] = rør(Form(), ledning(), 0.030, 9, tone).mesh(navn, mat, 60)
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
    k.drejet([(0, -0.17), (0.17, -0.17), (0.17, PLADER[1][1] + 0.22), (0, PLADER[1][1] + 0.22)], 36, (x, 0, 0), 'y', STAAL_)
    k.drejet([(0, PLADER[1][1] + 0.05), (0.13, PLADER[1][1] + 0.05), (0.13, PLADER[2][1] + 0.36), (0, PLADER[2][1] + 0.36)], 32, (x, 0, 0), 'y', STAAL_)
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
    s.drejet([(0, y1), (0.09, y1), (0.09, y0), (0, y0)], 24, tone=STAAL_)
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
    lag = [(0.43, 0.02), (0.43, 0.098), (0.418, 0.11), (0.252, 0.11), (0.24, 0.098), (0.24, 0.02)]
    hj = ((-1, -1), (1, -1), (1, 1), (-1, 1))
    g.til([(sx * q, CHIP_Y + sy * q, z) for q, z in lag for sx, sy in hj],
          [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(5) for j in range(4)], GULD)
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
            sæt('qubit', x, yy, z)
            if i < 2:
                bane = [(x + 0.036, yy, z)] + [(x + 0.048 + 0.054 * k / 7, yy + (0.022 if k % 2 else -0.022) * (0 < k < 7), z) for k in range(8)] + [(x + 0.114, yy, z)]
                rør(m, bane, 0.0036, 5, STAAL_)
            if j < 2:
                bane = [(x, yy + 0.036, z)] + [(x + (0.022 if k % 2 else -0.022) * (0 < k < 7), yy + 0.048 + 0.054 * k / 7, z) for k in range(8)] + [(x, yy + 0.114, z)]
                rør(m, bane, 0.0036, 5, STAAL_)
    enkelt('chip_baner', m, lys_mat)
    # En qubit er et lille kryds. Browseren tænder dem, og den midterste (nr. 4) bliver til kuglen
    q = Form()
    k0, k1 = 0.0095, 0.035
    kryds = [(k0, k0), (k1, k0), (k1, -k0), (k0, -k0), (k0, -k1), (-k0, -k1), (-k0, -k0), (-k1, -k0), (-k1, k0), (-k0, k0), (-k0, k1), (k0, k1)]
    q.til([(x, y, 0.002) for x, y in kryds], [tuple(range(11, -1, -1))], (0.8, 0.9, 1.0))
    O['qubit'] = q.mesh('qubit', lys_mat, ret=False)
    return O, PL


# ---------- Skitsen: tre vinkler på et mørkt lærred med store, bløde lys (som i et fotostudie) ----------
def sæt_pladser(O, PL):
    B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # appens koordinater til Blenders
    for navn, o in O.items():
        for i, M in enumerate(PL[navn]):
            q = o if i == 0 else o.copy()
            if i:
                bpy.context.scene.collection.objects.link(q)
            q.matrix_world = B @ matrix(M) @ B.inverted()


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


# ---------- Modellen til browseren ----------
SKYGGE = np.array([0.30, 0.135, 0.060])  # farven i de mørkeste kroge: Guld i skygge spejler andet guld og kobber og bliver varmt, ikke gråt


def varm(ao, fuld):
    """Udsynet (0-1) som en farve, metallet ganges med. fuld: så meget ser et frit sted."""
    k = np.clip(np.asarray(ao, float) / fuld, 0, 1)[..., None] ** 0.8
    return SKYGGE * (1 - k) + k


def bag_plader(O, størrelse):
    """Udsynet på pladernes over- og undersider i ét billede."""
    sc = bpy.context.scene
    im = bpy.data.images.new('ao', *størrelse, float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    s = Noder('bag')
    n = s.t.nodes.new('ShaderNodeTexImage')
    n.image = im
    s.t.nodes.active = n
    s.principled(Roughness=1.0)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 24 if HURTIG else 160
    sc.render.bake.target = 'IMAGE_TEXTURES'
    sc.render.bake.margin = 6
    sc.render.bake.use_clear = False
    for navn, o in O.items():
        if not navn.startswith('plade_'):
            continue
        før = o.data.materials[0]
        o.data.materials[0] = s.mat
        for q in bpy.context.selected_objects:
            q.select_set(False)
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO')
        o.data.materials[0] = før
    ud = np.zeros(størrelse[0] * størrelse[1] * 4, np.float32)
    im.pixels.foreach_get(ud)
    return ud.reshape(størrelse[1], størrelse[0], 4)[::-1, :, 0]


def saml(o, pladser):
    """Alle de gentagne som ét net, så udsynet kan bages på deres rigtige pladser i ét hug."""
    B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    v = np.array([(*w.co, 1) for w in o.data.vertices])
    f = [tuple(p.vertices) for p in o.data.polygons]
    alle, flader = [], []
    for i, q in enumerate(pladser):
        M = np.array(B @ matrix(q) @ B.inverted())
        alle.append((v @ M.T)[:, :3])
        flader += [tuple(k + i * len(v) for k in g) for g in f]
    me = bpy.data.meshes.new('samlet')
    me.from_pydata(np.concatenate(alle).tolist(), [], flader)
    me.shade_smooth()
    me.materials.append(o.data.materials[0])
    s = bpy.data.objects.new('samlet', me)
    bpy.context.scene.collection.objects.link(s)
    return s


def del_model():
    """maskine.glb og den lettere maskine-lille.glb til tablet, og billedet med pladernes udsyn."""
    for F.DETALJE, navn in ((0.5, 'maskine-lille'), (1.0, 'maskine')):
        tom()
        O, PL = lav_dele()
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 1.6
        # De gentagne står som ét net hver, mens der bages
        flere = {n: saml(o, PL[n]) for n, o in O.items() if len(PL[n]) > 1}
        for n in flere:
            O[n].hide_render = True
        ud, farver = {}, {}
        for n, o in O.items():
            tone = punkt_tone(o)
            if n.startswith('plade_') or n == 'chip':  # (chippens hjørner sidder inde i rammen og ville gøre den sort)
                ao = np.ones(len(tone))
            elif n in flere:
                ao = bag_punkter(flere[n], 'AO', 48).mean(-1).reshape(len(PL[n]), -1)
                hver = ao.mean(1)
                farver[n] = varm(hver, np.percentile(hver, 90))
                ao = np.clip(ao.mean(0) / ao.mean(0).max(), 0, 1)
            else:
                ao = bag_punkter(o, 'AO', 96).mean(-1)
                ao = np.clip(ao / max(np.percentile(ao, 95), 0.3), 0, 1)
            ud[n] = np.concatenate([tone, ao[:, None]], 1)
        if F.DETALJE == 1:
            a = bag_plader(O, (1536, 1152))
            print('  pladernes udsyn: midt', np.median(a[a > 0]).round(2), 'højt', np.percentile(a[a > 0], 97).round(2))
            gem(HER, 'maskine-lys', srgb(varm(udjævn(a, 1.0), np.percentile(a[a > 0], 97))), 86, (1024, 768), (768, 576))
        mat = {n: o.data.materials[0].name for n, o in O.items()}
        for o in flere.values():
            bpy.data.objects.remove(o)
        fil = f'{HER}/{navn}.glb'
        gem_glb(O, ud, [n for n in O if n.startswith('plade_')], fil)
        pladser = {n: [[round(v, 3) for v in q] + ([int(round(255 * c)) for c in farver[n][i]] if n in farver else [255] * 3) for i, q in enumerate(PL[n])] for n in O if len(PL[n]) > 1}
        extras(fil, {'mat': mat, 'pladser': pladser, 'plader': [[n, y, r] for n, y, r, _t, _f in PLADER], 'chipY': CHIP_Y})


def extras(fil, data):
    """Lægger pladserne og materialernes navne i filens asset.extras."""
    d = open(fil, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n])
    j['asset']['extras'] = data
    t = json.dumps(j, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    rest = d[20 + n:]
    with open(fil, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 20 + len(t) + len(rest)) + struct.pack('<I4s', len(t), b'JSON') + t + rest)
    print(f'  {os.path.basename(fil)}: med pladserne {os.path.getsize(fil) / 1024:.0f} KB')


if __name__ == '__main__':
    kør({'skitse': del_skitse, 'model': del_model}, ('model',))
