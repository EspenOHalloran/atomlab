# "Derhjemme" i Volt og ampere fra Blender (docs/drejebog-volt.md trin 5 og docs/arkiv/plan-volt.md, PR 3): et lille, rundt bord med en elkedel af
# stål, en skinne af messing hele vejen rundt om den og en cyklist som optrækkeligt legetøj. Lampens lys på bordet er bagt.
# Alt er lavet her: ingen færdige modeller, billeder eller teksturer. Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (som lav_bord.py):  <mappe>/bl/bin/python lav_hjem.py alt [--hurtig]      og   … lav_hjem.py proeve   (et billede af det hele i <tmp>)
# Dele: skive (termometerets skive), lys (lampens og nattens lys på bordet), model (formerne), proeve (et prøvebillede, gemmes ikke i repoet).
#
# Mål: 1 er 1 cm, x mod højre, y op, z mod kameraet. Elkedlens akse er (0, 0). Cyklisten kører mod +x og står på y = 0 med midten i (0, 0).
# Cyklisten er delt op, så browseren kan dreje delene i ét tegnekald (20 gange): krop, troeje (får sin farve i browseren), hjul (om (0, 0), to
# gange), krank (om (0, 0)), laar og ben (fra leddet i (0, 0) og ned langs −y, to gange) og noegle (om sin egen akse, y). Ledene står i LED.
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix
from PIL import Image, ImageDraw, ImageFont

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
BORD_R = 17.5
BANE = 13.0  # skinnens midte: her kører cyklisterne
TRAE_V, TRAE_U = 0.95, 0.01905  # træets billede på det runde bord (u pr. cm)
LAMPE = (-11.0, 30.0, 13.0)  # lampen over bordet (uden for billedet)
SKIVE = (0.0, 7.7, 6.0, 1.75)  # termometeret: midten (x, y, z) og radius
HAELD = 0.117  # så meget læner elkedlens side (og skiven) sig tilbage
STRIBER = (-0.72, 0.72)  # de to strimler fra skinnen ind til elkedlens fod (vinklen fra +z)
SORT = (0.014, 0.014, 0.017)
MOERK = (0.06, 0.06, 0.07)
BLANK = (0.74, 0.77, 0.82)
# Cyklistens led (x, y): bagakslen, forakslen, kranken, hoften, nøglen. HJUL: radius. KRANK: pedalarmens længde. LAAR og BEN: knoglernes længde
LED = {'bag': (-1.0, 0.70), 'for': (1.0, 0.70), 'krank': (-0.12, 0.62), 'hofte': (-0.46, 2.08), 'noegle': (-0.36, 2.66)}
HJUL, KRANK, LAAR, BEN, SIDE = 0.70, 0.34, 0.94, 0.94, 0.2
NOEGLE_RET = (-0.80, 0.60)


def glat(p, n):
    """En blød kurve gennem punkterne (Catmull-Rom). Hvert punkt kan have flere tal (fx radius)."""
    p = [np.array(q, float) for q in p]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    ud = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            a, b, c, d = p[i - 1:i + 3]
            ud.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return ud + [p[-2]]


def slange(form, p, n=10, tone=MESSING, bred=1.0, hul=False):
    """Et rør langs punkterne (x, y, z, radius) med runde ender. bred: så mange gange bredere er det langs z. hul: åben i enden (tuden)."""
    n = max(6, round(n * (1 if F.DETALJE == 1 else 0.7)))
    c = np.array([q[:3] for q in p], float)
    r = np.array([q[3] for q in p], float)
    t = np.gradient(c, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    ringe = [(c[0] - t[0] * r[0] * 0.55, r[0] * 0.55, t[0])] + [(c[i], r[i], t[i]) for i in range(len(c))]
    ringe += [(c[-1] + t[-1] * 0.07, r[-1] * 0.95, t[-1]), (c[-1] + t[-1] * 0.05, r[-1] * 0.84, t[-1]), (c[-1] - t[-1] * r[-1] * 1.5, r[-1] * 0.78, t[-1])] if hul else [(c[-1] + t[-1] * r[-1] * 0.55, r[-1] * 0.55, t[-1])]
    v, f = [], []
    for m, rr, ret in ringe:
        z = np.array([0, 0, 1.0]) if abs(ret[2]) < 0.9 else np.array([1.0, 0, 0])
        a = np.cross(z, ret)
        a /= np.linalg.norm(a)
        b = np.cross(ret, a)
        for j in range(n):
            q = 2 * math.pi * j / n
            v.append(tuple(m + rr * (math.cos(q) * a + math.sin(q) * b * bred)))
    for i in range(len(ringe) - 1):
        f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    f += [tuple(range(n)), tuple((len(ringe) - 1) * n + j for j in range(n))]
    return form.til(v, f, tone)


def kugle(form, pos, r, n=14, tone=MESSING, maal=(1, 1, 1)):
    k = max(5, n // 2)
    return form.drejet([(r * math.sin(a), -r * math.cos(a)) for a in np.linspace(0, math.pi, k)], n, pos, 'y', tone, tag=lambda x, y, z: (x * maal[0], y * maal[1], z * maal[2]))


def lav_cyklist(M):
    O = {}
    kr, tr = Form(), Form()
    (bx, by), (fx, fy), (kx, ky), (hx, hy) = (LED[n] for n in ('bag', 'for', 'krank', 'hofte'))
    R = 0.058
    sadel, top, styr, fork = (-0.50, 1.96), (-0.43, 1.66), (0.68, 1.74), (0.77, 1.40)
    for a, b in (((kx, ky), sadel), (top, (0.71, 1.66)), ((kx, ky), (0.75, 1.46)), (styr, fork), (styr, (0.86, 1.95))):
        slange(kr, [(*a, 0, R), (*b, 0, R)], 8)
    for s in (-1, 1):
        for a, b in (((bx, by), (kx, ky)), ((bx, by), top), (fork, (fx, fy))):
            slange(kr, [(*a, s * 0.10, R * 0.8), (*b, s * (0.10 if b == (fx, fy) else 0.05), R * 0.8)], 6)
        # Styret og armene
        slange(kr, [(0.86, 1.95, 0, R * 0.9), (0.90, 1.96, s * 0.28, R * 0.9), (1.02, 1.86, s * 0.30, R * 0.9), (0.98, 1.72, s * 0.30, R * 0.8)], 6)
        slange(kr, glat([(0.26, 2.84, s * 0.22, 0.10), (0.52, 2.42, s * 0.34, 0.085), (0.90, 2.02, s * 0.29, 0.07)], 4), 8)
    for x, y in ((bx, by), (fx, fy)):
        kr.drejet([(0, -0.15), (0.06, -0.15), (0.06, 0.15), (0, 0.15)], 10, (x, y, 0), 'z', BLANK)
    kr.kasse((0.56, 0.09, 0.22), (-0.48, 2.0, 0), 0.04, 2, tone=MOERK)  # sadlen
    slange(kr, [(0.30, 2.86, 0, 0.11), (0.48, 3.10, 0, 0.10)], 8)  # halsen
    kugle(kr, (0.58, 3.26, 0), 0.25, 16, maal=(1.02, 1.1, 0.92))
    kugle(kr, (0.83, 3.22, 0), 0.055, 8)  # næsen
    O['krop'] = kr.mesh('krop', M['metal'])
    slange(tr, glat([(-0.48, 2.04, 0, 0.21), (-0.36, 2.40, 0, 0.25), (-0.06, 2.72, 0, 0.27), (0.27, 2.87, 0, 0.20)], 5), 14, (1, 1, 1), 1.25)
    for s in (-1, 1):
        slange(tr, [(0.16, 2.88, s * 0.18, 0.13), (0.38, 2.60, s * 0.29, 0.115)], 8, (1, 1, 1))  # ærmerne
    tr.drejet(rund([(0.275, 0.0), (0.285, 0.05, 0.02), (0.24, 0.19, 0.08), (0.1, 0.27, 0.05), (0, 0.28)], 3), 18, (0.57, 3.31, 0), 'y', (1, 1, 1), tag=lambda x, y, z: (x, y - 0.08 * x, z * 0.95))
    tr.kasse((0.26, 0.035, 0.34), (0.90, 3.32, 0), 0.015, 1, tone=(1, 1, 1))  # kasketten med skygge
    O['troeje'] = tr.mesh('troeje', M['metal'])
    hj = Form()
    hj.drejet([(HJUL - 0.055 + 0.055 * math.cos(a), 0.05 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 7)], 30, (0, 0, 0), 'z', MOERK)
    hj.drejet([(HJUL - 0.10, -0.035), (HJUL - 0.15, -0.02), (HJUL - 0.15, 0.02), (HJUL - 0.10, 0.035)], 30, (0, 0, 0), 'z', MESSING)
    for i in range(8):
        a = 2 * math.pi * i / 8
        slange(hj, [(0.05 * math.cos(a), 0.05 * math.sin(a), 0.03 * (-1) ** i, 0.018), ((HJUL - 0.12) * math.cos(a), (HJUL - 0.12) * math.sin(a), 0, 0.018)], 6, BLANK)
    hj.drejet([(0, -0.09), (0.075, -0.09), (0.075, 0.09), (0, 0.09)], 10, (0, 0, 0), 'z', MESSING)
    O['hjul'] = hj.mesh('hjul', M['metal'])
    ka = Form()
    ka.drejet([(0, 0.06), (0.20, 0.06), (0.22, 0.075), (0.20, 0.09), (0, 0.09)], 20, (0, 0, 0), 'z', MESSING)
    for s in (-1, 1):
        slange(ka, [(0, 0, s * 0.12, 0.04), (s * KRANK, 0, s * 0.13, 0.034)], 6, BLANK)
        ka.kasse((0.17, 0.05, 0.17), (s * KRANK, 0, s * 0.22), 0.01, 1, tone=MOERK)
    O['krank'] = ka.mesh('krank', M['metal'])
    la = slange(Form(), glat([(0, 0, 0, 0.15), (0, -LAAR * 0.45, 0, 0.14), (0, -LAAR, 0, 0.10)], 3), 10, MOERK)
    O['laar'] = la.mesh('laar', M['metal'])
    be = slange(Form(), glat([(0, 0, 0, 0.10), (0, -BEN * 0.35, 0, 0.105), (0, -BEN + 0.06, 0, 0.055)], 3), 10, MESSING)
    be.kasse((0.40, 0.13, 0.15), (0.09, -BEN + 0.05, 0), 0.05, 2, tone=MOERK)
    O['ben'] = be.mesh('ben', M['metal'])
    no = Form().drejet([(0, 0), (0.045, 0), (0.045, 0.36), (0, 0.36)], 8, (0, 0, 0), 'y', BLANK)
    for s in (-1, 1):
        ring = [(s * 0.17 + 0.145 * math.cos(a), 0.46 + 0.12 * math.sin(a), 0, 0.045) for a in np.linspace(0, 2 * math.pi, 11)]
        slange(no, ring, 6, BLANK)
    O['noegle'] = no.mesh('noegle', M['metal'])
    return O


def lav_hjem(M):
    O = {}
    uv = lambda x, y, z: (0.5 + x * TRAE_U, 1 - min(1, max(0, z / (2 * BORD_R) + 0.5)) * TRAE_V)
    bo = Form().drejet(rund([(0, 0), (BORD_R * 0.5, 0), (BORD_R, 0, 0.18), (BORD_R, -0.9, 0.3), (BORD_R - 1.4, -1.2), (0, -1.2)], 4), 120, (0, 0, 0), 'y')
    bo.uv = [uv(*p) for p in bo.v]
    O['hjem_bord'] = bo.mesh('hjem_bord', M['trae'])
    # Skinnen hele vejen rundt og de to strimler ind til elkedlens fod: en vej ud og en vej tilbage
    me_ = Form().drejet(rund([(BANE - 0.55, 0), (BANE - 0.55, 0.12, 0.03), (BANE - 0.3, 0.12, 0.02), (BANE - 0.24, 0.07, 0.02), (BANE + 0.24, 0.07, 0.02), (BANE + 0.3, 0.12, 0.02), (BANE + 0.55, 0.12, 0.03), (BANE + 0.55, 0)], 2), 128, (0, 0, 0), 'y', MESSING)
    for w in STRIBER:
        c, s = math.cos(w), math.sin(w)
        me_.kasse((0.55, 0.1, BANE - 0.5 - 6.9), (0, 0.05, (BANE - 0.5 + 6.9) / 2), 0.03, 1, tone=KOBBER, lav=lambda x, y, z, c=c, s=s: (x * c + z * s, y, z * c - x * s))
        for r in (7.9, 11.9):
            skrue(me_, (r * s, 0.1, r * c), 'y', 0.16)
    O['hjem_metal'] = me_.mesh('hjem_metal', M['metal'])
    # Elkedlen
    st, la = Form(), Form()
    la.drejet(rund([(0, 0.02), (7.15, 0.02, 0.05), (7.15, 0.55, 0.25), (6.7, 1.3, 0.2), (0, 1.35)], 4), 84, (0, 0, 0), 'y', SORT)
    st.drejet(rund([(6.0, 1.34), (6.72, 1.36, 0.04), (6.74, 1.62, 0.06), (6.5, 1.7, 0.03), (6.62, 1.95, 0.12), (6.62, 2.6, 0.5), (5.42, 12.1, 0.8), (5.0, 12.95, 0.5), (4.35, 13.25, 0.12), (4.2, 13.1)], 6), 96, (0, 0, 0), 'y', BLANK)
    slange(st, glat([(4.3, 9.6, 0, 1.35), (5.9, 10.5, 0, 1.15), (7.1, 11.8, 0, 0.85), (8.05, 13.25, 0, 0.66)], 6), 20, BLANK, 1.0, hul=True)
    slange(la, glat([(-4.5, 12.5, 0, 0.55), (-6.6, 13.75, 0, 0.62), (-8.9, 13.5, 0, 0.62), (-10.1, 11.4, 0, 0.6), (-10.1, 8.2, 0, 0.58), (-9.1, 5.4, 0, 0.55), (-6.2, 4.1, 0, 0.5)], 6), 16, SORT, 1.45)
    for x, y, r in ((-4.95, 12.72, 0.8), (-6.55, 4.2, 0.72)):
        slange(st, [(x - 0.25, y, 0, r), (x + 0.5, y - 0.1, 0, r)], 18, BLANK, 1.45)
    sx, sy, sz, sr = SKIVE
    skaa = lambda x, y, z: (sx + x, sy + y * math.cos(HAELD) + z * math.sin(HAELD), sz + z * math.cos(HAELD) - y * math.sin(HAELD))
    st.drejet(rund([(sr, -0.5), (sr + 0.24, -0.4), (sr + 0.24, 0.2, 0.08), (sr + 0.06, 0.26, 0.05), (sr - 0.02, 0.12)], 3), 56, (0, 0, 0), 'z', MESSING, tag=skaa)
    O['kedel_metal'] = st.mesh('kedel_metal', M['metal'])
    O['kedel_lak'] = la.mesh('kedel_lak', M['lak'])
    O['kedel_skive'] = Form().drejet([(sr + 0.02, 0.08), (sr * 0.5, 0.08), (0, 0.08)], 40, (0, 0, 0), 'z', uv=lambda a, r, h: (0.5 + 0.5 * r / sr * math.cos(2 * math.pi * a), 0.5 + 0.5 * r / sr * math.sin(2 * math.pi * a)), tag=skaa).mesh('kedel_skive', M['papir'])
    # Viseren om (0, 0, 0), peger op langs +y. Låget og knappen for sig: De bevæger sig
    O['viser_lak'] = Form().plade([(-0.05, -0.4), (0.05, -0.4), (0.03, sr - 0.35), (-0.03, sr - 0.35)], 0.04, (0, 0, 0), (0.45, 0.02, 0.01), 0.005, lav=lambda x, y, z: (z, y, x + 0.14)).drejet([(0.14, 0.1), (0.14, 0.2), (0, 0.22)], 16, (0, 0, 0), 'z', SORT).mesh('viser_lak', M['lak'])
    lg = Form().drejet(rund([(0, 13.1), (4.3, 13.16, 0.05), (4.3, 13.4, 0.12), (3.4, 13.95, 0.8), (1.0, 14.15, 0.3), (0.55, 14.3, 0.1), (0.5, 14.5, 0.1), (1.05, 14.75, 0.15), (1.1, 15.15, 0.2), (0.7, 15.4, 0.2), (0, 15.42)], 4), 60, (0, 0, 0), 'y', SORT)
    O['laag_lak'] = lg.mesh('laag_lak', M['lak'])
    # Knappen øverst på håndtaget, om (0, 0, 0) = hængslet
    O['taend_lak'] = Form().kasse((1.9, 0.42, 1.15), (-0.95, 0.2, 0), 0.14, 3, tone=(0.34, 0.022, 0.012)).mesh('taend_lak', M['lak'])
    return O


TAEND = (-6.1, 14.28, 0)  # knappens hængsel


def materialer():
    return {'trae': todelt((0.095, 0.042, 0.018, 1)), 'metal': metal('metal', 0.24), 'lak': lak('lak', 0.3), 'papir': lak('papir', 0.42)}


def del_skive():
    """Termometerets skive: 20 til 100 grader fra nederst til venstre til nederst til højre (135 grader til hver side for lodret)."""
    N = 1024
    im = Image.new('RGB', (N, N), (238, 230, 210))
    g = ImageDraw.Draw(im)
    pol = lambda w, r: (N / 2 + r * math.sin(w), N / 2 - r * math.cos(w))
    vinkel = lambda gr: math.radians(-135 + 270 * (gr - 20) / 80)
    for i in range(90, 101):
        g.polygon([pol(vinkel(i - 0.5), 470), pol(vinkel(i + 0.5), 470), pol(vinkel(i + 0.5), 400), pol(vinkel(i - 0.5), 400)], fill=(196, 52, 30))
    for gr in range(20, 101, 5):
        stor = gr % 20 == 0
        g.line([pol(vinkel(gr), 470), pol(vinkel(gr), 390 if stor else 425)], fill=(30, 28, 30), width=22 if stor else 11)
        if stor:
            g.text(pol(vinkel(gr), 300), str(gr), font=ImageFont.truetype(FONT, 118), fill=(30, 28, 30), anchor='mm')
    g.text((N / 2, N * 0.80), '°C', font=ImageFont.truetype(FONT, 110), fill=(120, 40, 26), anchor='mm')
    gem(HER, 'hjem-skive', np.asarray(im, np.float32) / 255, 88, (256, 256), (160, 160))


def lampen(styrke, r=2.6):
    p = bpy.data.lights.new('lampe2', 'POINT')
    p.energy, p.shadow_soft_size = styrke, r
    o = bpy.data.objects.new('lampe2', p)
    o.location = P(*LAMPE)
    bpy.context.scene.collection.objects.link(o)


def paa_plads(O):
    O['viser_lak'].location = P(*SKIVE[:3])
    O['taend_lak'].location = P(*TAEND)


def del_lys():
    """Bordets lys set ovenfra (35 × 35 cm): lampens (hjem-lampe) og nattens (hjem-nat). Elkedlens skygge er med, cyklisternes regnes i browseren."""
    N = 256 if HURTIG else 768
    tom()
    O = lav_hjem(materialer())
    paa_plads(O)
    sc = bpy.context.scene
    sæt_rum({'pos': (-26.0, 34.0, 30.0), 'mod': (0, 0, 2), 'vinkel': 0.6, 'r': 4.0, 'styrke': 0.0}, skala=1.1)
    for q in sc.objects:
        if q.type == 'MESH':
            q.visible_camera = q is O['hjem_bord']
    sc.view_settings.view_transform = 'Raw'
    ovenfra(2 * BORD_R, (0, 0), 24)
    sc.camera.data.clip_end = 90
    a = np.maximum(udjævn(gengiv('hjem-nat', N // 2, N // 2, 256, 4), 2.0), 1e-4)
    gem(HER, 'hjem-nat', srgb(a / 0.12), 90, (192, 192), (112, 112))
    for q in sc.objects:
        if 'rude' in q.name or q.name.startswith('ild'):
            q.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    lampen(40000)
    a = np.maximum(udjævn(gengiv('hjem-lampe', N, N, 256, 4), 1.2), 1e-4)
    top_ = np.percentile(a, 99.7)
    print(f'  lampen: middel {a.reshape(-1, 3).mean(0).round(3)}, 99,7 % {top_:.3f}')
    gem(HER, 'hjem-lampe', srgb(a / top_), 92, (640, 640), (320, 320))


def del_model():
    """hjem.glb og den lettere hjem-lille.glb: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'hjem-lille'), (1.0, 'hjem')):
        tom()
        M = materialer()
        O, C = lav_hjem(M), lav_cyklist(M)
        paa_plads(O)
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 3.0
        ud = {}
        for n, o in {**O, **C}.items():
            if n == 'hjem_bord':
                continue
            for m, q in {**O, **C}.items():  # elkedlen for sig og cyklisten for sig (kroppen og trøjen sammen, resten alene)
                q.hide_render = q is not o and (m not in O if n in O else not (n in ('krop', 'troeje') and m in ('krop', 'troeje')))
            ao = bag_punkter(o, 'AO', 128).mean(-1)
            if n in ('hjul', 'krank', 'laar', 'ben', 'noegle'):
                ao = 0.6 + 0.4 * ao
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb({**O, **C}, ud, ('hjem_bord', 'kedel_skive'), f'{HER}/{navn}.glb')


def knae(theta, s):
    """Knæet og de to knoglers vinkler, når kranken står i vinklen theta (s: −1 eller 1 for de to ben). Den samme regning står i browseren."""
    (kx, ky), (hx, hy) = LED['krank'], LED['hofte']
    px, py = kx + s * KRANK * math.cos(theta), ky + s * KRANK * math.sin(theta) + 0.06
    dx, dy = px - hx, py - hy
    d = min(math.hypot(dx, dy), LAAR + BEN - 0.001)
    a = math.acos((LAAR ** 2 + d * d - BEN ** 2) / (2 * LAAR * d))
    w = math.atan2(dx, -dy) + a  # (knæet vender frem)
    knx, kny = hx + LAAR * math.sin(w), hy - LAAR * math.cos(w)
    return (knx, kny), w, math.atan2(px - knx, -(py - kny))


def saml_cyklist(C, M4, theta, farve):
    """Cyklisten samlet med kopier af delene (til prøvebilledet)."""
    def saet(n, x, y, z, w=0.0):
        k = C[n].copy()
        if n == 'troeje':
            k.data = k.data.copy()
            t = k.data.attributes['tone'].data
            t.foreach_set('color', np.tile([*farve, 1], len(t)).astype(np.float32))
        bpy.context.scene.collection.objects.link(k)
        # Blenders akser: appens (x, y, z) er (x, −z, y), og en drejning om appens z er om Blenders −y
        k.matrix_world = M4 @ Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(-w, 4, 'Y')
        k.hide_render = False
    saet('krop', 0, 0, 0)
    saet('troeje', 0, 0, 0)
    for n in ('bag', 'for'):
        saet('hjul', *LED[n], 0, -theta * 2.6)
    saet('krank', *LED['krank'], 0, theta)
    for s in (-1, 1):
        k, w1, w2 = knae(theta, s)
        saet('laar', *LED['hofte'], s * SIDE, w1)
        saet('ben', *k, s * SIDE, w2)
    saet('noegle', *LED['noegle'], 0, math.atan2(-NOEGLE_RET[0], NOEGLE_RET[1]))


FARVER = [(0.50, 0.03, 0.02), (0.03, 0.16, 0.42), (0.62, 0.36, 0.05), (0.04, 0.26, 0.12), (0.55, 0.52, 0.46)]


def del_proeve():
    """To prøvebilleder i <tmp>: hele bordet med 20 cyklister og én cyklist tæt på."""
    tom()
    M = materialer()
    M['papir'] = lak('papir2', 0.42)
    O, C = lav_hjem(M), lav_cyklist(M)
    paa_plads(O)
    for o in C.values():
        o.hide_render = True
    sæt_rum({'pos': (-26.0, 34.0, 30.0), 'mod': (0, 0, 2), 'vinkel': 0.6, 'r': 4.0, 'styrke': 0.0}, til_spejl=True)
    sc = bpy.context.scene
    lampen(30000)
    for i in range(20):
        w = 2 * math.pi * i / 20 + 0.1  # vinklen fra +z mod +x. Han kører mod urets retning set ovenfra, så fronten går mod +x
        m = Matrix.Translation(P(BANE * math.sin(w), 0.07, BANE * math.cos(w))) @ Matrix.Rotation(w, 4, 'Z')
        saml_cyklist(C, m, -i * 1.9, FARVER[i % 5])
    for navn, mod, af, op, om, b, h in (('hele', (0, 6.2, 0), 62, 0.36, 0.03, 960, 800), ('taet', (1.2, 2.0, 13), 15, 0.2, 0.12, 800, 560)):
        k = bpy.data.cameras.new(navn)
        k.angle = math.radians(31)
        o = bpy.data.objects.new(navn, k)
        r = (math.sin(-om) * math.cos(op), math.sin(op), math.cos(om) * math.cos(op))
        o.location = P(*(mod[i] + af * r[i] for i in range(3)))
        o.rotation_euler = (Vector(P(*mod)) - o.location).to_track_quat('-Z', 'Y').to_euler()
        sc.collection.objects.link(o)
        sc.camera = o
        a = gengiv(navn, b, h, 48, 4)
        sti = f'{os.environ.get("UD", TMP)}/hjem-{navn}.png'
        Image.fromarray((srgb(a / (1 + 0.35 * a)) * 255).astype(np.uint8)).save(sti)
        print(' ', sti)


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('skive', 'lys', 'model', 'proeve')}, ('skive', 'lys', 'model'))
