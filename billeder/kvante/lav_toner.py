# Apparaterne i Atomets toner fra Blender (docs/kode/kvante-3.md): bordet, stolperne og klemmerne, strengen er spændt op i, motoren med hjul og arm,
# lampen og skærmen, til js/kvante/toner-blender.js. Alt er lavet her: ingen færdige modeller eller billeder. Træet og rummet er Ørsteds bords
# (billeder/strom/). Det fælles står i ../blender_faelles.py. Apparaterne er modeller og ligner med vilje ikke bestemte instrumenter.
#
# Brug: som lav_baenk.py (python3 -m venv, pip install bpy==5.3.1 OpenEXR pillow):  <mappe>/bl/bin/python lav_toner.py alt [--hurtig]
# Dele: lys (bordets bagte lys og mørket under fødderne), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er scenens egne (js/kvante-toner.js og js/kvante/streng.js): x langs strengen, y op. Strengen, strålen, atomet, trappen og alt lys er i koden.
# Hver del er lavet om sit eget nulpunkt, som er det samme som den gamle forms i koden:
#   stolpe og klemme: strengens ende. soejle: motorens midte i x og strengens højde. motor og hjul: deres midte. arm: midt på den gamle arm (enden
#   af strengen er 0,17 over). lampe: lampens midte med strålen langs x. skaerm: skærmens midte med forsiden mod z.
# Stolperne og søjlen er 3 høje. Er strengen højere (et smalt billede), flytter browseren alt under KNÆK længere ned, så foden bliver på bordet.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

BORD = (8.0, 0.16, 3.7)
BORD_PL = (-0.25, -0.15)  # x og z
SKALA = BORD[0] / 27.0  # rummet og træet er lavet til Ørsteds bord, der er 27 bredt
TRAE_V = (BORD[2] / SKALA) / 19.0  # så meget af træets billede bruges på tværs. Står også i toner-blender.js
HØJDE = 3.0
ATOM = (-1.0, 1.2, 0.45)
LAMPE = (-3.1, 1.2, 1.4)
STRENG = (-2.6, HØJDE, -1.45)
RET = np.array([ATOM[0] - LAMPE[0], 0, ATOM[2] - LAMPE[2]])
RET = RET / np.linalg.norm(RET)
SKAERM = tuple(np.array(ATOM) + RET * 2.0)
LAMPE_DREJ = math.atan2(-RET[2], RET[0])
SKAERM_DREJ = -0.6
LAMPEN = {'pos': (-4.8, 7.4, 3.6), 'mod': (-0.4, 0.6, -0.4), 'vinkel': 0.62, 'r': 0.45, 'styrke': 3.3}

GROEN = (0.030, 0.062, 0.056)  # som kilden på kvantebænken
SORT = (0.018, 0.020, 0.024)
KOLD = (0.42, 0.66, 1.0)  # stål, der står lodret: køligere end på bænken, for den højre stolpe spejlede de varme vægge og lignede træ
GULD = (0.82, 0.77, 0.35)  # messing, der mest spejler de mørke, varme vægge (blev orange med MESSING)
MOERK = (0.0045, 0.0062, 0.0125)  # skærmens flade: så mørk som i dag, så pletten kan ses


def fod(f, y0, r, tone=JERN, x=0.0, hul=0.055):
    """En tung, drejet fod med en krave af messing og en fingerskrue, der holder stangen."""
    f.drejet(rund([(0, 0), (r, 0, 0.006), (r, 0.035, 0.014), (r * 0.86, 0.06, 0.03), (0.13, 0.075, 0.03), (0.105, 0.10, 0.01), (0, 0.10)]), 56, (x, y0, 0), 'y', tone)
    f.drejet(rund([(hul, 0.095), (0.092, 0.095, 0.008), (0.092, 0.20, 0.010), (hul, 0.205)]), 36, (x, y0, 0), 'y', GULD)
    rillet(f, 0.036, 0.07, (x, y0 + 0.15, 0.085), 'z', GULD, 11, 0.004)


def lav_dele():
    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    O = {}
    b, h, d = BORD
    bx, bz = BORD_PL

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        ux, uz = b / 2 - abs(x - bx), d / 2 - abs(z - bz)
        if uz < 0.05 and ned > 0:
            z = bz + math.copysign(d / 2 - 0.01 - ned, z - bz)
        elif ux < 0.05 and ned > 0:
            x = bx + math.copysign(b / 2 - 0.01 - ned, x - bx)
        return ((x - bx) / b + 0.5, 0.5 - (z - bz) / d * TRAE_V)
    O['toner_bord'] = Form().kasse(BORD, (bx, -h / 2, bz), 0.035, 3, (2, 1, 2), uv=bord_uv).mesh('toner_bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # Stolpen: foden og en stang af stål. Klemmen for sig, for den bliver, når stolperne er væk
    st = Form()
    fod(st, -HØJDE, 0.27)
    st.drejet(rund([(0, -HØJDE + 0.02), (0.055, -HØJDE + 0.02), (0.055, 0.17, 0.02), (0, 0.17)]), 28, tone=KOLD)
    O['stolpe'] = st.mesh('stolpe', metal_)
    kl = Form()
    kl.kasse((0.15, 0.17, 0.19), (0, 0, 0), 0.022, 2, tone=GULD)
    kl.drejet(rund([(0, -0.10), (0.05, -0.10, 0.008), (0.05, -0.07), (0, -0.07)]), 24, tone=GULD)
    rillet(kl, 0.045, 0.085, (0, 0.0, 0.092), 'z', STAAL, 13, 0.005)
    O['klemme'] = kl.mesh('klemme', metal_)

    # Søjlen under motoren: ender i et beslag, som motoren sidder på
    so = Form()
    fod(so, -HØJDE, 0.31, hul=0.062)
    so.drejet(rund([(0, -HØJDE + 0.02), (0.062, -HØJDE + 0.02), (0.062, -0.60), (0, -0.60)]), 28, tone=KOLD)
    so.drejet(rund([(0, -0.70), (0.095, -0.70, 0.01), (0.10, -0.62, 0.01), (0.15, -0.595, 0.01), (0.15, -0.57, 0.006), (0, -0.57)]), 36, tone=GULD)
    O['soejle'] = so.mesh('soejle', metal_)

    # Motoren: en tromle af lak på langs af z med køleribber, låg af messing og en sadel. Hjulet sidder foran (z 0,27)
    ml = Form()
    ml.drejet(rund([(0, -0.25), (0.15, -0.25, 0.02), (0.215, -0.22, 0.03), (0.225, -0.18, 0.01), (0.225, 0.17, 0.01), (0.215, 0.20, 0.02), (0, 0.20)]), 52, akse='z', tone=GROEN)
    ml.kasse((0.40, 0.05, 0.36), (0, -0.245, -0.02), 0.012, 2, tone=SORT)
    ml.kasse((0.26, 0.10, 0.30), (0, -0.185, -0.02), 0.010, 1, tone=SORT)
    O['motor_lak2'] = ml.mesh('motor_lak2', lak_)
    mm = Form()
    for z in np.linspace(-0.13, 0.05, 6):
        mm.drejet(rund([(0.20, z - 0.007), (0.252, z - 0.007, 0.004), (0.252, z + 0.007, 0.004), (0.20, z + 0.007)], 1), 52, akse='z', tone=JERN)
    for z in (-0.175, 0.13):
        mm.drejet(rund([(0.21, z - 0.022), (0.242, z - 0.022, 0.008), (0.242, z + 0.022, 0.008), (0.21, z + 0.022)], 2), 52, akse='z', tone=GULD)
    mm.drejet(rund([(0, 0.19), (0.085, 0.19, 0.01), (0.075, 0.225, 0.01), (0.036, 0.23), (0.036, 0.262), (0, 0.262)]), 32, akse='z', tone=GULD)  # lejet
    for i in range(4):
        a = (i + 0.5) * math.pi / 2
        skrue(mm, (0.165 * math.cos(a), 0.165 * math.sin(a), 0.198), 'z', 0.024, STAAL)
    # Armen med bøsningen, som strengens arm glider op og ned i (ved x = 0,42 fra motorens midte)
    mm.kasse((0.24, 0.05, 0.075), (0.30, 0.03, 0), 0.010, 2, tone=KOLD)
    mm.drejet(rund([(0.028, -0.055), (0.060, -0.055, 0.008), (0.060, 0.115, 0.008), (0.028, 0.115)]), 28, (0.42, 0, 0), 'y', GULD)
    O['motor_metal'] = mm.mesh('motor_metal', metal_)
    # Hjulet drejer om y (koden lægger det ned). Fem eger, og et hul imellem, så man kan se, at det drejer
    hj = Form()
    hj.drejet(rund([(0.135, -0.022), (0.172, -0.022, 0.008), (0.172, 0.022, 0.008), (0.135, 0.022, 0.004), (0.135, -0.022)], 2), 52, tone=GULD)
    hj.drejet(rund([(0, -0.024), (0.045, -0.024, 0.006), (0.045, 0.030, 0.008), (0.022, 0.034), (0, 0.034)]), 24, tone=GULD)
    for i in range(5):
        a = 2 * math.pi * i / 5
        hj.kasse((0.115, 0.020, 0.026), (0, 0, 0), 0.004, 1, tone=GULD, lav=lambda x, y, z, a=a: ((x + 0.09) * math.cos(a) - z * math.sin(a), y, (x + 0.09) * math.sin(a) + z * math.cos(a)))
    O['hjul'] = hj.mesh('hjul', metal_)
    ar = Form()
    ar.drejet(rund([(0, -0.34), (0.024, -0.34, 0.006), (0.024, 0.12), (0, 0.12)]), 18, tone=KOLD)
    ar.drejet(rund([(0, 0.10), (0.040, 0.10, 0.008), (0.050, 0.125, 0.008), (0.050, 0.215, 0.012), (0, 0.215)]), 28, tone=GULD)
    rillet(ar, 0.026, 0.045, (0, 0.17, 0.048), 'z', STAAL, 9, 0.003)
    O['arm'] = ar.mesh('arm', metal_)

    # Lampen: et hus af lak med køleribber, et rør af messing med et rigtigt hul, i en gaffel på en stang
    ll = Form()
    ll.drejet(rund([(0, -0.31), (0.10, -0.31, 0.02), (0.165, -0.28, 0.04), (0.185, -0.22, 0.02), (0.185, 0.10, 0.012), (0.165, 0.13, 0.012), (0.14, 0.135), (0, 0.135)]), 52, akse='x', tone=GROEN)
    # Skorstenen, som varmen går ud af
    ll.drejet(rund([(0, 0.15), (0.07, 0.15), (0.07, 0.235, 0.004), (0.095, 0.24, 0.006), (0.095, 0.262, 0.010), (0, 0.275)]), 32, (-0.08, 0, 0), 'y', SORT)
    O['lampe_lak'] = ll.mesh('lampe_lak', lak_)
    lm = Form()
    for x in np.linspace(-0.215, -0.165, 3):
        lm.drejet(rund([(0.17, x - 0.006), (0.207, x - 0.006, 0.003), (0.207, x + 0.006, 0.003), (0.17, x + 0.006)], 1), 48, akse='x', tone=JERN)
    lm.drejet(rund([(0.10, 0.125), (0.172, 0.125, 0.008), (0.172, 0.155, 0.008), (0.142, 0.165, 0.006), (0.142, 0.235, 0.006), (0.158, 0.24, 0.006), (0.158, 0.275, 0.008), (0.122, 0.275, 0.006), (0.118, 0.19), (0, 0.19)]), 48, akse='x', tone=GULD)
    yg = -1.2
    for s in (-1, 1):
        lm.kasse((0.055, 0.31, 0.018), (0, -0.135, s * 0.222), 0.005, 1, tone=KOLD)
        rillet(lm, 0.046, s * 0.05, (0, 0, s * 0.230), 'z', GULD, 13, 0.005)
    lm.kasse((0.055, 0.022, 0.462), (0, -0.285, 0), 0.006, 1, tone=KOLD)
    lm.drejet(rund([(0, -0.36), (0.058, -0.36, 0.008), (0.058, -0.30, 0.012), (0, -0.295)]), 28, tone=GULD)
    lm.drejet(rund([(0, yg + 0.02), (0.036, yg + 0.02), (0.036, -0.31), (0, -0.31)]), 24, tone=KOLD)
    fod(lm, yg, 0.23, hul=0.036)
    O['lampe_metal'] = lm.mesh('lampe_metal', metal_)

    # Skærmen: den mørke flade i en ramme af stål på to stænger
    B, H = 1.15, 1.35
    O['skaerm_lak'] = Form().kasse((B - 0.06, H - 0.06, 0.05), (0, 0, 0), 0.0, 1, tone=MOERK).mesh('skaerm_lak', lak_)
    sm = Form()
    for s in (-1, 1):
        sm.kasse((0.05, H, 0.075), (s * (B / 2 - 0.025), 0, 0), 0.010, 2, tone=KOLD)
        sm.kasse((B - 0.10, 0.05, 0.070), (0, s * (H / 2 - 0.025), 0), 0.010, 2, tone=KOLD)
        for y in (-0.5, 0.5):
            skrue(sm, (s * (B / 2 - 0.025), y, 0.0365), 'z', 0.018)
        # Stangen med en krave, der holder rammen, og en fod på tværs
        x = s * 0.40
        sm.drejet(rund([(0, -1.18), (0.026, -1.18), (0.026, -0.60), (0, -0.60)]), 18, (x, 0, -0.062), 'y', KOLD)
        sm.kasse((0.075, 0.075, 0.075), (x, -0.62, -0.060), 0.010, 1, tone=GULD)
        sm.kasse((0.085, 0.045, 0.46), (x, -1.1775, -0.03), 0.012, 2, tone=JERN)
        sm.drejet(rund([(0.026, -1.157), (0.048, -1.157, 0.006), (0.048, -1.10, 0.008), (0.026, -1.10)]), 24, (x, 0, -0.062), 'y', GULD)
    sm.kasse((0.80, 0.028, 0.045), (0, -1.165, -0.062), 0.008, 1, tone=JERN)
    O['skaerm_metal'] = sm.mesh('skaerm_metal', metal_)
    return O


# Hvor delene står i laboratoriet (x, y, z, drejning om y)
MOTOR = (STRENG[0] - 0.42, HØJDE - 0.3, STRENG[2])
PLADS = {
    'stolpe': (STRENG[0] + 5.0, HØJDE, STRENG[2], 0), 'klemme': (STRENG[0] + 5.0, HØJDE, STRENG[2], 0), 'soejle': (STRENG[0] - 0.42, HØJDE, STRENG[2], 0),
    'motor_lak2': (*MOTOR, 0), 'motor_metal': (*MOTOR, 0), 'arm': (STRENG[0], HØJDE - 0.17, STRENG[2], 0), 'hjul': (MOTOR[0], MOTOR[1], MOTOR[2] + 0.27, 0),
    'lampe_lak': (*LAMPE, LAMPE_DREJ), 'lampe_metal': (*LAMPE, LAMPE_DREJ), 'skaerm_lak': (*SKAERM, SKAERM_DREJ), 'skaerm_metal': (*SKAERM, SKAERM_DREJ),
}
LYSET = ('lampe_lak', 'lampe_metal', 'skaerm_lak', 'skaerm_metal')
STRENGEN = ('stolpe', 'klemme', 'soejle', 'motor_lak2', 'motor_metal', 'arm', 'hjul')


def stil(O):
    for n, (x, y, z, dr) in PLADS.items():
        O[n].location = P(x, y, z)
        O[n].rotation_euler = (math.pi / 2, 0, 0) if n == 'hjul' else (0, 0, dr)


def del_lys():
    """Rummets bløde lys på det tomme bord (toner-lys.webp) og mørket under fødderne (toner-kontakt.webp: rød er lampen og skærmen, grøn stolperne)."""
    B, H = 820, 379
    tom()
    O = lav_dele()
    stil(O)
    bord = O['toner_bord']
    sæt_rum(LAMPEN, skala=SKALA)
    sc = bpy.context.scene
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in O.values()]
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], BORD_PL, 14.5)
    for q in list(O.values()) + rum:
        q.visible_camera = q is bord
    bord.data.materials[0] = todelt((0.095, 0.042, 0.018, 1))
    v = sc.world.node_tree.nodes['Background'].inputs[1]
    ren = {}
    for navn, g in (('tom', ()), ('lyset', LYSET), ('strengen', STRENGEN)):
        for n, q in O.items():
            q.hide_render = q is not bord and n not in g
        alt = gengiv(f'I-{navn}', B, H, 224, 4)
        for q in rum:
            q.hide_render = True
        v.default_value = 0
        D = gengiv(f'D-{navn}', B, H, 128, 0)
        for q in rum:
            q.hide_render = False
        v.default_value = 1
        ren[navn] = np.maximum(udjævn(alt - D, 2.2), 1e-4)
    lum = lambda q: q @ np.array([0.3, 0.55, 0.15])
    print('  rummets lys på bordet, middel:', ren['tom'].reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(ren['tom'], 99.5).round(3))
    gem(HER, 'toner-lys', srgb(ren['tom'] / LYS_MAKS), 92, (512, 237), (256, 118))
    k = np.dstack([np.clip(lum(ren['lyset']) / lum(ren['tom']), 0, 1), np.clip(lum(ren['strengen']) / lum(ren['tom']), 0, 1), np.ones((H, B))])
    gem(HER, 'toner-kontakt', udjævn(k, 1.5), 88, (512, 237), (256, 118))


def del_model():
    """toner.glb og den lettere toner-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'toner-lille'), (1.0, 'toner')):
        tom()
        O = lav_dele()
        stil(O)
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 0.9
        ud = {}
        for n, o in O.items():
            if n == 'toner_bord':
                continue
            for m, q in O.items():
                # (hjulet, klemmen og armen skygger ikke for de andre: De flytter sig, eller stolpen er væk)
                q.hide_render = not (m == n or m not in ('hjul', 'klemme', 'arm'))
            ao = bag_punkter(o, 'AO', 192).mean(-1)
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb(O, ud, ('toner_bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
