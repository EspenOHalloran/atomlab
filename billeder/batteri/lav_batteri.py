# Batteriet på et bord fra Blender (skitse, docs/kode/batteri.md): bordet, bakken, som det opskårne batteri står i, pladerne af kobber og
# aluminium, klemmerne, broen med afbryderen og lampen, og laderen, til js/batteri/bord-blender.js. Alt er lavet her: ingen færdige modeller
# eller billeder. Træet og rummet er Ørsteds bords (billeder/strom/trae*.webp og rum*.webp). Det fælles står i ../blender_faelles.py, og de
# små hjælpere (Form, rund, skrue, rillet) er lysbordets (../lys/lav_lysbord.py).
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_batteri.py alt [--hurtig]
# Dele: lys (bordets lys: rummets og lampens, og pærens for sig), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er js/batteri.js' egne: x til højre, y op, z mod kameraet. Ionerne, krystallerne, elektrolytten, skillevæggen, ledningen og
# elektronerne er ikke her: De laves i koden. Intet i scenen kaster skygge i browseren, for det eneste, der flytter sig, er afbryderens arm.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HER), os.path.join(os.path.dirname(HER), 'lys')]
import blender_faelles as F
from blender_faelles import *
from lav_lysbord import Form, rund, skrue, rillet

# ---------- Mål (js/batteri.js) ----------
Y = -5.35  # bordets overside. Kassen i koden går ned til -5
BORD = (36, 0.9, 19)
MIDT = (0, 0.5)
TRAE_V = 0.75  # så meget af træets billede bruges på den lange led (tre hele planker). Står også i bord-blender.js
LEDNING = 9.0  # ledningens højde
HYLDE = 8.25  # broens overside
ENDE = 1.8  # ledningen slutter her på begge sider af midten (ENDE i bord-blender.js)
HAENGSEL, KAEBE = 1.8, 0.35  # afbryderen (til højre, for dér står skiltet "Afbryder: slukket")
PAERE = (-1.15, 10.02, 0.0)  # pærens midte
STOLPE = (4.7, -3.45)  # broens ben (x, z), bag bakken
LAMPEN = {'pos': (-13.0, 20.0, 15.0), 'mod': (1.0, Y, 1.5), 'vinkel': 0.72, 'r': 2.6, 'styrke': 3.3}
LYS_MAKS_BORD = 1.6  # lysets tal er delt med det (LYS_BORD i bord-blender.js)
LYS_PAERE = 0.25

GRAFIT = (0.016, 0.021, 0.034)  # bakken: mørk og blålig, så ionerne ses mod den
SNIT = (0.50, 0.58, 0.72)  # snitfladerne: lyst metal, så man kan se, at batteriet er skåret op
ALU = (0.60, 0.65, 0.72)  # pladen har sit eget materiale i js (M.aluminium), for lodret metal spejler de varme vægge og blev brunt
KOBBERPLADE = (0.86, 0.40, 0.20)
PORCELAEN = (0.62, 0.62, 0.60)
ROED = (0.40, 0.020, 0.014)
SORT = (0.012, 0.013, 0.016)
KASSE = (0.040, 0.052, 0.085)
MSTANG = (0.86, 0.71, 0.34)


def lav_dele():
    par, O = {}, {}

    def par_af(navn):
        par[navn] = (Form(), Form())
        return par[navn]
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, Y - y)
        z -= MIDT[1]
        if d / 2 - abs(z) < 0.12 and ned > 0:
            z = math.copysign(d / 2 - 0.03 - ned, z)
        elif b / 2 - abs(x) < 0.12 and ned > 0:
            x = math.copysign(b / 2 - 0.03 - ned, x)
        return (x / b + 0.5, 1 - TRAE_V * (0.5 + z / d))
    O['bord'] = Form().kasse(BORD, (MIDT[0], Y - h / 2, MIDT[1]), 0.10, 3, (2, 1, 2), uv=bord_uv).mesh('bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # ---------- Bakken og pladerne ----------
    l, m = par_af('fast')
    # Bund og bagvæg er ét hylster, der er skåret op foran og foroven. Snittet er en lys kant
    l.kasse((22.7, 0.24, 5.55), (0, Y + 0.12, -0.07), 0.03, 1, (8, 1, 4), GRAFIT)
    l.kasse((22.7, 10.2, 0.24), (0, Y + 0.24 + 5.1, -2.72), 0.03, 1, (8, 6, 1), GRAFIT)
    m.kasse((22.74, 0.20, 0.10), (0, Y + 0.12, 2.74), 0.025, 1, (6, 1, 1), SNIT)
    m.kasse((22.74, 0.10, 0.20), (0, Y + 10.48, -2.72), 0.025, 1, (6, 1, 1), SNIT)
    for s in (-1, 1):
        m.kasse((0.10, 10.1, 0.20), (s * 11.38, Y + 0.24 + 5.1, -2.72), 0.025, 1, (1, 4, 1), SNIT)
        m.kasse((0.10, 0.20, 5.4), (s * 11.38, Y + 0.12, -0.02), 0.025, 1, (1, 1, 3), SNIT)
    # Pladerne er lidt dybere end elektrolytten i koden (5), ellers ligger forsiderne i samme plan og flimrer
    _, k = par_af('kobber')
    a, _ = par_af('aluminium')
    for f, s, tone in ((k, -1, KOBBERPLADE), (a, 1, ALU)):
        f.kasse((0.40, 10.1, 5.08), (s * 11, -0.03, 0.0), 0.05, 2, (1, 8, 4), tone)
        # Fligen foroven, og klemmen, ledningen går ned i
        f.kasse((0.20, 0.75, 1.5), (s * 11, 5.32, 0), 0.03, 1, tone=tone)
        m.kasse((0.74, 0.62, 0.74), (s * 11, 5.72, 0), 0.05, 2, tone=MESSING)
        m.drejet(rund([(0.30, 0), (0.36, 0.02, 0.02), (0.36, 0.14, 0.03), (0.23, 0.20, 0.02), (0.205, 0.20)]), (s * 11, 6.02, 0), tone=MESSING)
        rillet(m, 0.25, 0.30, (s * 11, 5.72, 0.37), 'z', MESSING, 14, 0.010)

    # ---------- Broen: to ben bag bakken, to arme og en hylde af mørkt træ ----------
    for s in (-1, 1):
        x, z = s * STOLPE[0], STOLPE[1]
        m.drejet(rund([(0.86, 0), (0.92, 0.02, 0.02), (0.92, 0.12, 0.04), (0.62, 0.22, 0.05), (0.24, 0.32, 0.04), (0.16, 0.42)]) + [(0.16, HYLDE - Y - 0.75)] + rund([(0.16, HYLDE - Y - 0.74), (0.27, HYLDE - Y - 0.72, 0.02), (0.27, HYLDE - Y - 0.30, 0.03), (0.12, HYLDE - Y - 0.22, 0.03), (0, HYLDE - Y - 0.21)]), (x, Y, z), tone=MSTANG, n=20 / F.DETALJE ** 0.5)
        m.drejet([(0.11, 0), (0.11, 4.0), (0, 4.02)], (x, HYLDE - 0.50, z), 'z', MSTANG, n=12)
        # Ledningens holdere på hylden: en fod af porcelæn og en gaffel af messing
        l.drejet(rund([(0.34, 0), (0.36, 0.05, 0.02), (0.30, 0.22, 0.05), (0.16, 0.30, 0.02), (0, 0.31)]), (x, HYLDE, 0), tone=PORCELAEN)
        m.drejet([(0.085, 0.26), (0.085, LEDNING - HYLDE - 0.2), (0, LEDNING - HYLDE - 0.2)], (x, HYLDE, 0), tone=MESSING, n=10)
        m.drejet(rund([(0.205, -0.11), (0.27, -0.11, 0.02), (0.27, 0.11, 0.02), (0.205, 0.11)]), (x, LEDNING, 0), 'x', MESSING, n=20)
    t = Form().kasse((10.9, 0.34, 2.3), (0, HYLDE - 0.17, -0.05), 0.06, 2, (6, 1, 2), uv=lambda x, y, z: (x / 36 + 0.42, 0.375 + (z + 0.05 + (y - HYLDE) * (-1 if z > 0 else 1)) / 25.3))
    O['bro_trae'] = t.mesh('bro_trae', lak('bro', 0.3))

    # ---------- Afbryderen og lampen (ét led i kredsen, som laderen bytter plads med) ----------
    l, m = par_af('led')
    for x in (HAENGSEL, KAEBE):
        l.drejet(rund([(0.36, 0), (0.38, 0.04, 0.02), (0.38, 0.14, 0.03), (0, 0.15)]), (x, HYLDE, 0), tone=SORT)
        for s in (-1, 1):
            m.kasse((0.40, LEDNING - HYLDE + 0.10, 0.075), (x, HYLDE + (LEDNING - HYLDE + 0.10) / 2 + 0.1, s * 0.145), 0.02, 1, tone=KOBBER)
        m.kasse((0.46, 0.10, 0.44), (x, HYLDE + 0.19, 0), 0.02, 1, tone=KOBBER)
    m.drejet(rund([(0, -0.27), (0.13, -0.27, 0.03), (0.13, 0.27, 0.03), (0, 0.27)]), (HAENGSEL, LEDNING, 0), 'z', STAAL)
    # Lampens fatning: porcelæn, en krave af messing og en klemme i hver side
    px = PAERE[0]
    l.drejet(rund([(0.60, 0), (0.63, 0.05, 0.02), (0.63, 0.20, 0.04), (0.50, 0.34, 0.06), (0.46, 0.44), (0, 0.44)]), (px, HYLDE, 0), tone=PORCELAEN)
    m.drejet(rund([(0.38, 0.42), (0.40, 0.44, 0.02), (0.40, 1.02, 0.02), (0.44, 1.05, 0.02), (0.44, 1.14, 0.03), (0.33, 1.17), (0, 1.17)]), (px, HYLDE, 0), tone=MESSING)
    for s in (-1, 1):
        m.kasse((0.34, 0.40, 0.44), (px + s * 0.50, LEDNING - 0.02, 0), 0.03, 1, tone=MESSING)
        skrue(m, (px + s * 0.50, LEDNING + 0.18, 0), 'y', 0.11, STAAL)

    # Armen (sin egen gruppe, drejer om hængslet)
    l, m = par_af('arm')
    m.kasse((1.66, 0.24, 0.12), (-0.80, 0, 0), 0.02, 1, tone=KOBBER)
    m.drejet([(0, -0.07), (0.17, -0.07), (0.17, 0.07), (0, 0.07)], (0, 0, 0), 'z', KOBBER, n=16)
    m.drejet([(0.06, 0.10), (0.06, 0.24), (0, 0.24)], (-1.34, 0, 0), tone=STAAL, n=10)
    l.drejet(rund([(0.09, 0.18), (0.13, 0.20, 0.02), (0.15, 0.36, 0.05), (0.25, 0.52, 0.09), (0.21, 0.72, 0.09), (0, 0.77)]), (-1.34, 0, 0), tone=ROED)

    # Pæren (om sin midte): matteret glas. Farven og lyset styrer koden
    l, _ = par_af('paere')
    r = 0.80
    l.drejet([(0.33, -0.90), (0.34, -0.80), (0.42, -0.70)] + [(r * math.sin(q), -r * math.cos(q)) for q in np.linspace(0.68, math.pi, 13 if F.DETALJE == 1 else 9)], tone=(1, 1, 1), n=32 if F.DETALJE == 1 else 22)

    # Laderen (om (0, 9, 0)): en kasse af mørk lak med ribber, en klemme i hver side og en lille lampe
    l, m = par_af('lader')
    by = HYLDE - LEDNING
    l.kasse((3.0, 1.50, 1.50), (0, by + 0.81, 0), 0.10, 3, (3, 2, 2), KASSE)
    for x in (-1.2, 1.2):
        for z in (-0.5, 0.5):
            l.drejet([(0.12, 0), (0.12, 0.08), (0, 0.08)], (x, by, z), tone=SORT, n=10)
    for i in range(5):
        l.kasse((0.09, 0.62, 0.05), (0.45 + i * 0.2, by + 0.78, 0.765), 0.012, 1, tone=SORT)
    m.kasse((1.02, 0.74, 0.04), (-0.68, by + 0.84, 0.76), 0.02, 1, tone=(0.80, 0.60, 0.10))
    l.kasse((0.90, 0.62, 0.04), (-0.68, by + 0.84, 0.775), 0.02, 1, tone=(0.012, 0.018, 0.035))
    # Lynet på skærmen (sit eget materiale, der lyser): to skrå firkanter, der er forskudt
    f, _ = par_af('lyn')
    for hjoerner in (((0.05, 0.26), (-0.17, -0.04), (0.01, -0.04), (0.17, 0.26)), ((-0.01, 0.04), (-0.05, -0.26), (0.17, 0.04))):
        f.til([(-0.68 + x, by + 0.84 + y, 0.80) for x, y in hjoerner], [tuple(range(len(hjoerner)))], (1, 1, 1))
    for s in (-1, 1):
        m.drejet(rund([(0.22, 0), (0.24, 0.03, 0.02), (0.24, 0.22, 0.02), (0.205, 0.34, 0.02), (0.18, 0.35)]), (s * 1.48, 0, 0), 'x', MESSING, tag=lambda x, y, z, s=s: (s * x, y, z), n=18)

    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    for navn, (l, m) in par.items():
        for ende, form, mat in (('lak', l, lak_), ('metal', m, metal_)):
            if form.v:
                O[f'{navn}_{ende}'] = form.mesh(f'{navn}_{ende}', mat)
    return O


STED = {'arm': (HAENGSEL, LEDNING, 0), 'paere': PAERE, 'lader': (0, LEDNING, 0), 'lyn': (0, LEDNING, 0)}
navn_af = lambda n: n.rsplit('_', 1)[0]


def stil(O):
    for n, o in O.items():
        o.location = P(*STED.get(navn_af(n), (0, 0, 0)))
    for n in ('lader_lak', 'lader_metal', 'lyn_lak'):
        O[n].hide_render = True


def del_lys():
    """Bordets lys set ovenfra (alt, hvad der står på bordet, skygger): lys.webp er rummets og lampens, paere.webp er pærens alene."""
    B, H = (360, 190) if HURTIG else (720, 380)
    tom()
    O = lav_dele()
    stil(O)
    # (rummet er lavet til et bord med oversiden i 0, så det hele løftes)
    for o in O.values():
        o.location.z -= Y
    lampe = {**LAMPEN, 'pos': tuple(np.add(LAMPEN['pos'], (0, -Y, 0))), 'mod': tuple(np.add(LAMPEN['mod'], (0, -Y, 0)))}
    sol = sæt_rum(lampe, skala=1.35)
    sc = bpy.context.scene
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in O.values()]
    for q in sc.objects:
        if q.type == 'MESH' and q is not O['bord']:
            q.visible_camera = False
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], MIDT, 24)
    sc.camera.data.clip_end = 90
    O['bord'].data.materials[0] = todelt((0.075, 0.034, 0.015, 1))
    maal = lambda a: f'middel {a.reshape(-1, 3).mean(0).round(3)}, højst {np.percentile(a, 99.5).round(3)}'
    a = np.maximum(udjævn(gengiv('lys', B, H, 192, 4), 2.2), 1e-4)
    print('  rummet og lampen:', maal(a))
    gem(HER, 'lys', srgb(a / LYS_MAKS_BORD), 92, (512, 270), (256, 135))
    for q in rum:
        q.hide_render = True
    sol.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    O['paere_lak'].hide_render = True
    p = bpy.data.lights.new('paere', 'POINT')
    p.energy, p.shadow_soft_size = 6000, 0.7
    po = bpy.data.objects.new('paere', p)
    po.location = P(PAERE[0], PAERE[1] - Y, PAERE[2])
    sc.collection.objects.link(po)
    a = np.maximum(udjævn(gengiv('paere', B, H, 192, 4), 2.2), 1e-4)
    print('  pæren:', maal(a))
    gem(HER, 'paere', srgb(a / LYS_PAERE), 92, (512, 270), (256, 135))


def del_model():
    """batteri.glb og den lettere batteri-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'batteri-lille'), (1.0, 'batteri')):
        tom()
        O = lav_dele()
        stil(O)
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 4.0
        ud = {}
        for n, o in O.items():
            if n == 'bord':
                continue
            t = navn_af(n)
            for m, q in O.items():
                q.hide_render = {'lader': navn_af(m) in ('led', 'arm', 'paere', 'lyn'), 'paere': m != n, 'lyn': m != n}.get(t, navn_af(m) in ('lader', 'paere', 'lyn') or (navn_af(m) == 'arm') != (t == 'arm') and navn_af(m) == 'arm')
            ao = bag_punkter(o, 'AO', 128).mean(-1)
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb(O, ud, ('bord', 'bro_trae'), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
