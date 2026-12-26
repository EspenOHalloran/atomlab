# Apparaterne i Gennem bakken fra Blender (docs/kode/kvante-6.md): bordet, skinnen og de to fangere til js/kvante/bakke-blender.js. Alt er lavet her:
# ingen færdige modeller eller billeder. Træet og rummet er Ørsteds bords (billeder/strom/). Det fælles står i ../blender_faelles.py. Apparaterne er
# modeller og ligner med vilje ikke bestemte instrumenter.
#
# Bakken er ikke med: Den er et billede på energi og ikke en ting, så den er af lys og laves i koden (js/kvante/bakke-lys.js).
#
# Brug: som lav_baenk.py (python3 -m venv, pip install bpy==5.3.1 OpenEXR pillow):  <mappe>/bl/bin/python lav_bakke.py alt [--hurtig]
# Dele: lys (bordets bagte lys med mørket under apparaterne), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er scenens egne (js/data/kvante-bakke.js og js/kvante/bakke.js): x langs skinnen, y op, skinnens overside er y = 0. Fangernes sorte åbninger,
# skærmene, prikkerne, bølgen, kuglerne og den stiplede linje er i koden. Alt står stille, så delene er lavet på deres plads.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

KANT_X, DYBDE, BUND = 3.5, 1.4, -0.14  # skinnen: halv længde, bredde og undersiden (bordets overside)
FANGER = (1.0, 1.15, 1.5)
SKAERM = (0.8, 0.83, 0.475)  # bredde, højde og midtens y
HUL = (1.2, 0.34)  # åbningen mod skinnen: bredde og højde (fra skinnens overside)
BORD = (9.5, 0.16, 2.2)
SKALA = BORD[0] / 27.0  # rummet og træet er lavet til Ørsteds bord, der er 27 bredt
TRAE_V = (BORD[2] / SKALA) / 19.0  # så meget af træets billede bruges på tværs. Står også i bakke-blender.js
LAMPEN = {'pos': (-5.0, 7.6, 4.4), 'mod': (-0.2, 0.0, 0.0), 'vinkel': 0.62, 'r': 0.45, 'styrke': 3.3}  # som BORDLAMPE i js/kvante-bakke.js

GROEN = (0.030, 0.062, 0.056)  # som kilden på kvantebænken og motoren i Atomets toner
SORT = (0.009, 0.013, 0.021)  # en anelse blå, ellers er skinnen brun i lampens lys
KOLD = (0.42, 0.66, 1.0)  # stål, der står lodret
GULD = (0.82, 0.77, 0.35)  # messing, der mest spejler de mørke, varme vægge


def ramme(f, b, h, t, dyb, fas, tone, lav, aaben=False):
    """En ramme med smig om et hul (b × h, midt i 0 eller, når den er åben forneden, med bunden i 0): t bred, dyb høj. lav(u, v, w) giver pladsen."""
    ringe = [(0, 0), (0, dyb - fas), (fas, dyb), (t - fas, dyb), (t, dyb - fas), (t, 0)]
    v, g = [], []
    for d, w in ringe:
        x, y = b / 2 + d, h / 2 + d
        v += [(-x, 0, w), (-x, h + d, w), (x, h + d, w), (x, 0, w)] if aaben else [(-x, -y, w), (-x, y, w), (x, y, w), (x, -y, w)]
    n = len(ringe)
    for i in range(n):
        for k in range(3 if aaben else 4):
            a, c, j = i * 4 + k, i * 4 + (k + 1) % 4, (i + 1) % n
            g.append((a, c, j * 4 + (k + 1) % 4, j * 4 + k))
    if aaben:
        g += [tuple(i * 4 for i in range(n)), tuple(i * 4 + 3 for i in range(n))]
    f.til(v, g, tone, lav=lav)


def hoved(f, pos, r, tone, lav=lambda x, y, z: (x, y, z)):
    """Et fladt skruehoved, der vender mod z (F.skrue er 0,07 høj og blev til pigge i den her størrelse)."""
    f.drejet(rund([(0, r * 0.45), (r * 0.75, r * 0.42, r * 0.2), (r, r * 0.15, r * 0.2), (r, 0)], 2), 18, pos, 'z', tone, tag=lav)


def lav_dele():
    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    O = {}
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, BUND - y)
        ux, uz = b / 2 - abs(x), d / 2 - abs(z)
        if uz < 0.05 and ned > 0:
            z = math.copysign(d / 2 - 0.01 - ned, z)
        elif ux < 0.05 and ned > 0:
            x = math.copysign(b / 2 - 0.01 - ned, x)
        return (x / b + 0.5, 0.5 - z / d * TRAE_V)
    O['bakke_bord'] = Form().kasse(BORD, (0, BUND - h / 2, 0), 0.035, 3, (2, 1, 2), uv=bord_uv).mesh('bakke_bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # Skinnen: en mat, sort bane (så lyset over den er det, man ser) på en smallere sokkel, med en liste af stål langs hver kant
    sk = Form()
    lang = 2 * KANT_X
    sk.kasse((lang, 0.105, DYBDE - 0.072), (0, -0.0525, 0), 0.0, 1, (28, 1, 6), tone=SORT)
    sk.kasse((lang, 0.036, DYBDE - 0.16), (0, BUND + 0.018, 0), 0.0, 1, (14, 1, 1), tone=SORT)
    O['skinne'] = sk.mesh('skinne', lak_)

    fl, fm = Form(), Form()
    for z in (-1, 1):
        fm.kasse((lang, 0.085, 0.034), (0, -0.0415, z * (DYBDE / 2 - 0.017)), 0.007, 1, (14, 1, 1), tone=KOLD)
    for x in np.linspace(-3.2, 3.2, 5):  # (skruerne ses kun forfra)
        hoved(fm, (x, -0.042, DYBDE / 2 - 0.001), 0.020, GULD)
    for s in (-1, 1):
        X = s * (KANT_X + FANGER[0] / 2)
        fl.kasse((FANGER[0], FANGER[1] - 0.045, FANGER[2]), (X, BUND + 0.045 + (FANGER[1] - 0.045) / 2, 0), 0.045, 3, (3, 5, 5), tone=GROEN)
        for i in (-1, 1):
            for z in (-1, 1):
                fm.drejet(rund([(0, 0), (0.075, 0, 0.008), (0.075, 0.03, 0.01), (0.055, 0.05), (0, 0.05)]), 28, (X + i * 0.36, BUND, z * 0.61), 'y', JERN)
        # Rammen om skærmen med en skrue i hvert hjørne
        ramme(fm, SKAERM[0], SKAERM[1], 0.052, 0.036, 0.010, GULD, lambda u, v, w, X=X: (X + u, SKAERM[2] + v, FANGER[2] / 2 - 0.002 + w))
        for i in (-1, 1):
            for j in (-1, 1):
                hoved(fm, (X + i * (SKAERM[0] / 2 + 0.026), SKAERM[2] + j * (SKAERM[1] / 2 + 0.026), FANGER[2] / 2 + 0.033), 0.015, STAAL)
        # Kraven om åbningen mod skinnen, og gitteret, varmen går ud ad, over den
        ramme(fm, HUL[0], HUL[1], 0.055, 0.045, 0.012, GULD, lambda u, v, w, s=s: (s * (KANT_X + 0.002 - w), v + 0.001, u), aaben=True)
        for i in range(5):
            fl.kasse((0.02, 0.022, 0.62), (s * (KANT_X + 0.004), 0.56 + i * 0.062, 0), 0.006, 1, tone=SORT)
        for z in (-1, 1):
            for y in (0.52, 0.90):
                hoved(fm, (s * KANT_X, y, z * 0.60), 0.024, STAAL, lambda u, v, w, s=s: (-s * w, v, u))
        # Køleribber oven på, bagest (navnet på fangeren står foran dem)
        for i in range(6):
            fm.kasse((0.62, 0.030, 0.022), (X, BUND + FANGER[1] + 0.012, -0.12 - i * 0.085), 0.006, 1, tone=JERN)
    O['apparat_lak'] = fl.mesh('apparat_lak', lak_)
    O['apparat_metal'] = fm.mesh('apparat_metal', metal_)
    return O


def del_lys():
    """Rummets bløde lys på bordet med apparaterne på (bakke-lys.webp): Alt står stille, så mørket under dem er med i det samme billede."""
    B, H = 1140, 264
    tom()
    O = lav_dele()
    bord = O['bakke_bord']
    sæt_rum(LAMPEN, skala=SKALA)
    sc = bpy.context.scene
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in O.values()]
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], (0, 0), 14.5)
    for q in list(O.values()) + rum:
        q.visible_camera = q is bord
    bord.data.materials[0] = todelt((0.095, 0.042, 0.018, 1))
    v = sc.world.node_tree.nodes['Background'].inputs[1]
    alt = gengiv('I', B, H, 256, 4)
    for q in rum:
        q.hide_render = True
    v.default_value = 0
    D = gengiv('D', B, H, 160, 0)
    lys = np.maximum(udjævn(alt - D, 1.6), 1e-4)
    print('  rummets lys på bordet, middel:', lys.reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(lys, 99.5).round(3))
    gem(HER, 'bakke-lys', srgb(lys / LYS_MAKS), 90, (760, 176), (380, 88))


def del_model():
    """bakke.glb og den lettere bakke-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'bakke-lille'), (1.0, 'bakke')):
        tom()
        O = lav_dele()
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 0.9
        ud = {}
        for n, o in O.items():
            if n != 'bakke_bord':
                ao = bag_punkter(o, 'AO', 192).mean(-1)
                ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
                print(f'  {n}: {len(o.data.vertices)} punkter, udsyn {ao.min():.2f}-{ao.max():.2f}')
        gem_glb(O, ud, ('bakke_bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
