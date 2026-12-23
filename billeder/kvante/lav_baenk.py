# Kvantebænken fra Blender (docs/kode/kvante-3.md): kilden, væggen med de to sprækker, rammen om bagvæggen, målerens fatninger, karrets bro og
# bordet, til js/kvante/baenk-blender.js. Alt er lavet her: ingen færdige modeller eller billeder. Træet og rummet er Ørsteds bords
# (billeder/strom/trae*.webp og rum*.webp). Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_baenk.py alt [--hurtig]
# Dele: lys (bordets bagte lys), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er bænkens egne (js/data/kvante.js og js/kvante/baenk.js): x langs strålen, y op, z på tværs. Apparatet er en model og ligner med vilje
# ikke et bestemt forsøg.
#
# Sådan er lyset delt: Lampen (js/kvante/lampe.js) regnes i browseren med ægte skygger fra det hele, for lukkerne, sprækkerne og karret flytter
# sig. Kun det bløde lys fra rummet på bordet og udsynet (AO) i hvert punkt er bagt. Kildens mørke på bordet har sit eget lag, så det kan gå
# væk sammen med kilden, når karret kommer frem.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *

# ---------- Mål (js/data/kvante.js og js/kvante/baenk.js) ----------
BORD = (9.1, 0.16, 6.0)
BORD_X = -0.25
SKALA = BORD[0] / 27.0  # rummet og træet er lavet til Ørsteds bord, der er 27 bredt
TRAE_V = (BORD[2] / SKALA) / 19.0  # så meget af træets billede (19 dybt) bruges på tværs. Står også i baenk-blender.js
L = 3.5
KILDE_Y = 0.9
MUNDING = -3.37  # kuglerne starter ved -3,34
D0, A0 = 1.0, 0.25  # sprækkerne, som væggen er bygget med. Browseren flytter punkterne til de rigtige
E1, E2 = D0 / 2 - A0 / 2, D0 / 2 + A0 / 2  # sprækkens kanter
S0, S1 = 0.2, 1.6  # sprækkernes bund og top
VH, VT = 2.3, 0.06  # væggens halve bredde og halve tykkelse
VTOP = 1.8
START = -3.34  # BØLGE_START: her er bølgemaskinen
LAMPEN = {'pos': (-5.0, 6.0, -2.9), 'mod': (-0.9, 0.0, 0.2), 'vinkel': 0.66, 'r': 0.45, 'styrke': 3.3}

GROEN = (0.030, 0.062, 0.056)  # kildens mørke lak
LYS_LAK = (0.115, 0.122, 0.128)  # væggens plader (lampen er stærk, så lys lak er mørkere her end på Ørsteds bord)
SORT = (0.018, 0.020, 0.024)
KOLD = (0.50, 0.68, 0.98)  # stål, der står lodret: Med STAAL spejlede det de varme vægge og lignede træ


def skiver(form, x0, x1, n, r, tyk, tone):
    """Køleribber: n tynde skiver på tromlen."""
    for x in np.linspace(x0, x1, n):
        form.drejet(rund([(0.29, -tyk / 2), (r, -tyk / 2, 0.006), (r, tyk / 2, 0.006), (0.29, tyk / 2)], 1), 48, (x, KILDE_Y, 0), 'x', tone)


def lav_dele():
    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    O = {}
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        ux, uz = b / 2 - abs(x - BORD_X), d / 2 - abs(z)
        if uz < 0.05 and ned > 0:
            z = math.copysign(d / 2 - 0.01 - ned, z)
        elif ux < 0.05 and ned > 0:
            x = BORD_X + math.copysign(b / 2 - 0.01 - ned, x - BORD_X)
        return ((x - BORD_X) / b + 0.5, 0.5 - z / d * TRAE_V)
    O['bord'] = Form().kasse(BORD, (BORD_X, -h / 2, 0), 0.035, 3, (2, 1, 2), uv=bord_uv).mesh('bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # Kilden: en tromle af lak med ringe, køleribber og et rør, på en sadel
    k = (0, KILDE_Y, 0)
    kl = Form()
    kl.drejet(rund([(0, -4.60), (0.12, -4.60, 0.02), (0.2, -4.585, 0.03), (0.30, -4.55, 0.05), (0.31, -4.48, 0.02), (0.31, -4.2), (0.31, -3.92, 0.02), (0.295, -3.86, 0.05), (0.17, -3.82, 0.03), (0, -3.82)]), 56, k, 'x', GROEN)
    for x in (-4.40, -3.97):
        # Sadlens to skinner: en fod, der bliver smallere opad og tager om tromlen
        bue = [(0.315 * math.cos(a), KILDE_Y + 0.315 * math.sin(a)) for a in np.linspace(math.radians(-22), math.radians(-158), 15)]
        kl.plade([(-0.30, 0.06), (0.30, 0.06), (0.20, 0.34), (0.345, KILDE_Y - 0.12)] + bue + [(-0.345, KILDE_Y - 0.12), (-0.20, 0.34)], 0.07, (x, 0, 0), SORT, 0.012)
    kl.kasse((1.02, 0.07, 0.78), (-4.19, 0.035, 0), 0.02, 2, tone=SORT)
    O['kilde_lak'] = kl.mesh('kilde_lak', lak_)
    km = Form()
    for x in (-4.485, -3.915):
        km.drejet(rund([(0.29, -0.035), (0.332, -0.035, 0.012), (0.338, 0, 0.01), (0.332, 0.035, 0.012), (0.29, 0.035)]), 56, (x, KILDE_Y, 0), 'x', MESSING)
    skiver(km, -4.30, -4.07, 6, 0.355, 0.016, JERN)
    # Røret: en flange med seks skruer, et rør af stål med to trin og en munding af messing med et rigtigt hul
    km.drejet(rund([(0, -3.84), (0.20, -3.84, 0.01), (0.20, -3.79, 0.012), (0.125, -3.785, 0.01), (0.115, -3.76, 0.01), (0.115, -3.62, 0.01), (0.10, -3.60, 0.01), (0.10, -3.46), (0, -3.46)]), 40, k, 'x', STAAL)
    for i in range(6):
        a = i * math.pi / 3 + 0.3
        skrue(km, (-3.79, KILDE_Y + 0.162 * math.cos(a), 0.162 * math.sin(a)), 'x', 0.022)
    km.drejet(rund([(0, -3.50), (0.118, -3.50, 0.01), (0.125, -3.47, 0.01), (0.125, -3.43, 0.01), (0.142, -3.415, 0.008), (0.142, MUNDING, 0.01), (0.088, MUNDING, 0.006), (0.082, -3.47), (0, -3.47)]), 40, k, 'x', MESSING)
    # Et håndtag bagpå og et spændebånd over tromlen ved hver skinne
    rillet(km, 0.07, -0.09, (-4.60, KILDE_Y, 0), 'x', MESSING, 14, 0.006)
    for x in (-4.40, -3.97):
        km.drejet(rund([(0.30, -0.02), (0.322, -0.02, 0.005), (0.322, 0.02, 0.005), (0.30, 0.02)], 1), 56, (x, KILDE_Y, 0), 'x', STAAL)
        for s in (-1, 1):
            rillet(km, 0.036, 0.05, (x, KILDE_Y - 0.115, s * 0.33), 'y', MESSING, 10, 0.003)
    for x in (-4.62, -3.76):
        for z in (-0.32, 0.32):
            skrue(km, (x, 0.07, z), 'y', 0.036)
    O['kilde_metal'] = km.mesh('kilde_metal', metal_)

    # Væggen: en fast ramme af metal, fem plader af lys lak og en læbe af stål om hver sprække. Åbningerne er præcis E1-E2 og S0-S1.
    # Mellem kanterne må der kun stå punkter i kanten selv eller højst 0,06 uden for dem (se `flyt` i baenk-blender.js)
    vl, vm = Form(), Form()
    PL = 0.042  # pladernes halve tykkelse
    # (pladerne mødes ved S0 - 0,03 og S1 + 0,03. Ligger de oven i hinanden, eller har de en fas, blinker samlingen)
    vl.kasse((2 * PL, S0 - 0.03, 2 * VH - 0.1), (0, (S0 - 0.03) / 2, 0), 0, 1, tone=LYS_LAK)
    vl.kasse((2 * PL, VTOP - S1 - 0.03, 2 * VH - 0.1), (0, (VTOP + S1 + 0.03) / 2, 0), 0, 1, tone=LYS_LAK)
    vl.kasse((2 * PL, S1 - S0 + 0.06, 2 * (E1 - 0.022)), (0, (S0 + S1) / 2, 0), 0, 1, tone=LYS_LAK)
    for s in (-1, 1):
        ind, ud = E2 + 0.022, VH - 0.05
        vl.kasse((2 * PL, S1 - S0 + 0.06, ud - ind), (0, (S0 + S1) / 2, s * (ind + ud) / 2), 0, 1, tone=LYS_LAK)
        # Læben: to lodrette og to vandrette lister
        for e, retning in ((E1, -1), (E2, 1)):
            vm.kasse((2 * VT, S1 - S0 + 0.06, 0.03), (0, (S0 + S1) / 2, s * (e + retning * 0.015)), 0.005, 1, tone=KOLD)
        for y in (S0 - 0.015, S1 + 0.015):
            vm.kasse((2 * VT, 0.03, A0 + 0.0), (0, y, s * D0 / 2), 0.0, 1, tone=KOLD)
        # Huset, som lukkeren glider ned fra (åbent forneden), med en liste af messing
        zb = A0 + 0.11
        vl.kasse((0.018, 0.21, zb), (-VT - 0.095, 1.715, s * D0 / 2), 0.004, 1, tone=SORT)
        vl.kasse((0.10, 0.02, zb), (-VT - 0.054, 1.81, s * D0 / 2), 0.004, 1, tone=SORT)
        for e, retning in ((E1, -1), (E2, 1)):
            vl.kasse((0.10, 0.20, 0.014), (-VT - 0.054, 1.715, s * (e + retning * 0.048)), 0.003, 1, tone=SORT)
        vm.kasse((0.008, 0.022, zb - 0.02), (-VT - 0.107, 1.64, s * D0 / 2), 0.003, 1, tone=MESSING)
        # Rammens stolper og fødder (ved |z| 2,2-2,3 flyttes intet)
        vm.kasse((2 * VT, VTOP, 0.09), (0, VTOP / 2, s * (VH - 0.045)), 0.012, 2, tone=KOLD)
        vm.kasse((0.62, 0.05, 0.09), (0, 0.025, s * (VH - 0.045)), 0.012, 2, tone=KOLD)
        for x in (-0.24, 0.24):
            skrue(vm, (x, 0.05, s * (VH - 0.045)), 'y', 0.032)
        for y in (0.05, 0.62, 1.18, VTOP - 0.05):
            skrue(vm, (-VT, y, s * (VH - 0.045)), 'x', -0.026)
    for y, hh in ((0.04, 0.08), (VTOP - 0.03, 0.06)):
        vm.kasse((2 * VT - 0.004, hh, 2 * VH - 0.1), (0, y, 0), 0.010, 2, tone=KOLD)
    O['vaeg_lak'] = vl.mesh('vaeg_lak', lak_)
    O['vaeg_metal'] = vm.mesh('vaeg_metal', metal_)
    # Listen forneden på en lukker: bredden 1 (browseren strækker den), et lille greb i midten
    O['liste'] = Form().kasse((0.075, 0.05, 1.0), (0, 0, 0), 0.010, 1, tone=MESSING).mesh('liste', metal_)

    # Målerens fatning om (0, 0, 0): pæren (i koden) sidder i den ved y = 0,1
    O['fatning'] = Form().drejet(rund([(0, -0.06), (0.10, -0.06, 0.01), (0.10, -0.035, 0.01), (0.062, -0.03, 0.01), (0.056, 0.0, 0.01), (0.066, 0.012, 0.006), (0.066, 0.028, 0.006), (0.058, 0.036, 0.006), (0.066, 0.045, 0.006), (0.066, 0.06, 0.006), (0.05, 0.066), (0, 0.066)], 2), 32, tone=MESSING).mesh('fatning', metal_)

    # Bagvæggens ramme: den går ikke ind over |z| < 2,56 eller y 0,14-1,66 og står højst 0,04 frem
    bm = Form()
    x0, x1 = L - 0.026, L + 0.13
    bx, bm_x = x1 - x0, (x0 + x1) / 2
    for s in (-1, 1):
        bm.kasse((bx, 1.86, 0.12), (bm_x, 0.93, s * 2.625), 0.014, 2, tone=KOLD)
        # Fødderne og en skrå stiver bagpå
        bm.kasse((0.86, 0.06, 0.14), (3.66, 0.03, s * 2.625), 0.014, 2, tone=KOLD)
        n = 0.05
        bm.plade([(-n, 0), (n, 0), (n, 1.25), (-n, 1.25)], 0.05, (0, 0, 0), JERN, 0.008,
                 lambda px, py, pz, s=s: (4.02 + px - py * 0.33, 0.05 + py * 0.95, s * 2.625 + pz))
        for x in (3.30, 4.02):
            skrue(bm, (x, 0.06, s * 2.625), 'y', 0.036)
        for y in (0.10, 0.65, 1.2, 1.79):
            skrue(bm, (x0, y, s * 2.625), 'x', -0.028)
    bm.kasse((bx, 0.14, 5.16), (bm_x, 1.79, 0), 0.014, 2, tone=KOLD)
    bm.kasse((bx, 0.115, 5.16), (bm_x, 0.0725, 0), 0.014, 2, tone=KOLD)
    O['bag_metal'] = bm.mesh('bag_metal', metal_)

    # Karret: en tynd kant af metal på glasset, broen med motoren og bølgemaskinen (en stang i to arme, der går op og ned)
    ka = Form()
    kx0, gz, top = START - 0.08, VH + 0.05, 0.46
    for y, hh in ((top + 0.008, 0.022), (0.013, 0.026)):
        for s in (-1, 1):
            ka.kasse((L - kx0 + 0.02, hh, 0.066), ((kx0 + L) / 2 - 0.03, y, s * gz), 0.006, 1, tone=STAAL)
        ka.kasse((0.066, hh, 2 * gz - 0.05), (kx0, y, 0), 0.006, 1, tone=STAAL)
    mx = START + 0.04
    for s in (-1, 1):
        ka.kasse((0.09, 0.97, 0.07), (mx, 0.485, s * (gz + 0.075)), 0.012, 1, tone=STAAL)
        ka.kasse((0.34, 0.045, 0.12), (mx, 0.0225, s * (gz + 0.085)), 0.012, 1, tone=STAAL)
        for x in (-0.12, 0.12):
            skrue(ka, (mx + x, 0.045, s * (gz + 0.085)), 'y', 0.028)
        # Bøsningen, som armen glider i
        ka.drejet(rund([(0.03, 0.85), (0.066, 0.85, 0.008), (0.066, 0.88, 0.008), (0.055, 0.89), (0.055, 1.02), (0.066, 1.03, 0.008), (0.066, 1.06, 0.008), (0.03, 1.06)], 1), 24, (mx, 0, s * (VH - 0.2)), 'y', MESSING)
        # Motorens ender
        ka.drejet(rund([(0, 0.20), (0.135, 0.20, 0.01), (0.14, 0.225, 0.012), (0.12, 0.25, 0.02), (0.05, 0.255, 0.01), (0.04, 0.30, 0.01), (0, 0.30)]) if s > 0 else rund([(0, -0.30), (0.04, -0.30, 0.01), (0.05, -0.255, 0.01), (0.12, -0.25, 0.02), (0.14, -0.225, 0.012), (0.135, -0.20, 0.01), (0, -0.20)]), 40, (mx, 1.13, 0), 'z', MESSING)
    ka.kasse((0.10, 0.07, 2 * (gz + 0.11)), (mx, 0.955, 0), 0.014, 2, tone=STAAL)
    O['kar_metal'] = ka.mesh('kar_metal', metal_)
    mo = Form().drejet(rund([(0, -0.21), (0.128, -0.21, 0.01), (0.128, 0.21, 0.01), (0, 0.21)]), 40, (mx, 1.13, 0), 'z', GROEN)
    mo.kasse((0.17, 0.03, 0.34), (mx, 1.0, 0), 0.008, 1, tone=SORT)
    O['motor_lak'] = mo.mesh('motor_lak', lak_)
    bo = Form().drejet(rund([(0, -VH + 0.05), (0.052, -VH + 0.05, 0.012), (0.052, VH - 0.05, 0.012), (0, VH - 0.05)]), 24, (0, 0, 0), 'z', STAAL)
    for s in (-1, 1):
        bo.drejet(rund([(0, -0.02), (0.026, -0.02), (0.026, 0.76, 0.008), (0, 0.76)]), 16, (0, 0, s * (VH - 0.2)), 'y', STAAL)
        bo.drejet(rund([(0.05, -0.05), (0.075, -0.05, 0.01), (0.075, 0.05, 0.01), (0.05, 0.05)], 1), 24, (0, 0, s * (VH - 0.2)), 'z', MESSING)
    O['boelge_metal'] = bo.mesh('boelge_metal', metal_)
    return O


KILDEN = ('kilde_lak', 'kilde_metal')
KARRET = ('kar_metal', 'motor_lak', 'boelge_metal')
VAEG = ('vaeg_lak', 'vaeg_metal')
LOESE = ('liste', 'fatning')  # står om (0, 0, 0)


def bagflade():
    """Den mørke flade på bagvæggen (den bliver i koden), så den er med i lyset og udsynet."""
    return Form().kasse((0.1, 1.8, 5.2), (L + 0.05, 0.9, 0), 0).mesh('bagflade', Noder('mørk').principled(Base_Color=(0.004, 0.006, 0.009, 1), Roughness=1.0))


def del_lys():
    """Rummets bløde lys på bordet (lys.webp) og mørket fra kilden og det faste (kontakt.webp: rød er kilden, grøn det faste)."""
    B, H = 820, 541
    tom()
    O = lav_dele()
    bag = bagflade()
    sæt_rum(LAMPEN, skala=SKALA)
    sc = bpy.context.scene
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in list(O.values()) + [bag]]
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], (BORD_X, 0), 14.5)
    for q in list(O.values()) + [bag]:
        q.visible_camera = q is O['bord']
    for q in rum:
        q.visible_camera = False
    # Bordet er hvidt for kameraet og træ for resten af lyset
    s = Noder('todelt')
    sti, bl = s.t.nodes.new('ShaderNodeLightPath'), s.t.nodes.new('ShaderNodeMixShader')
    for i, c in ((1, (0.095, 0.042, 0.018, 1)), (2, (1, 1, 1, 1))):
        a = s.t.nodes.new('ShaderNodeBsdfDiffuse')
        a.inputs[0].default_value = c
        s.t.links.new(a.outputs[0], bl.inputs[i])
    s.t.links.new(sti.outputs['Is Camera Ray'], bl.inputs[0])
    s.t.links.new(bl.outputs[0], s.ud.inputs[0])
    O['bord'].data.materials[0] = s.mat
    fast = [bag, O['bag_metal'], *(O[n] for n in VAEG)]
    v = sc.world.node_tree.nodes['Background'].inputs[1]

    def vis(*g):
        for q in list(O.values()) + [bag]:
            q.hide_render = q is not O['bord'] and q not in g
    ren = {}
    for navn, g in (('tom', []), ('fast', fast), ('kilde', fast + [O[n] for n in KILDEN])):
        vis(*g)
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
    print('  rummets lys på bordet, middel:', ren['fast'].reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(ren['fast'], 99.5).round(3))
    gem(HER, 'lys', srgb(ren['fast'] / LYS_MAKS), 92, (512, 338), (256, 169))
    k = np.dstack([np.clip(lum(ren['kilde']) / lum(ren['fast']), 0, 1), np.clip(lum(ren['fast']) / lum(ren['tom']), 0, 1), np.ones((H, B))])
    gem(HER, 'kontakt', udjævn(k, 1.5), 88, (512, 338), (256, 169))


def del_model():
    """baenk.glb og den lettere baenk-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'baenk-lille'), (1.0, 'baenk')):
        tom()
        O = lav_dele()
        bag = bagflade()
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 1.3
        ud = {}
        for n, o in O.items():
            if n == 'bord':
                continue
            # Karret og kilden er aldrig fremme sammen, og de løse dele bages for sig selv, hvor de sidder
            for m, q in O.items():
                q.hide_render = not (m == n or m == 'bord' or (n not in LOESE and m not in LOESE and not (m in KARRET and n not in KARRET) and not (m in KILDEN and n in KARRET)))
            bag.hide_render = n in LOESE
            o.location = P(*{'liste': (-0.09, 0.9, 0.5), 'fatning': (0, 1.86, 0.5), 'boelge_metal': (START + 0.04, 0.4, 0)}.get(n, (0, 0, 0)))
            ao = bag_punkter(o, 'AO', 192).mean(-1)
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb(O, ud, ('bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
