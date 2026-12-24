# Bordet i Lys og farver fra Blender (docs/kode/lys.md): bordet, pladen med sprækken, prismets fod, væggens ramme, kilderne, skålen og skeen, til
# js/lys/bord-blender.js. Alt er lavet her: ingen færdige modeller eller billeder. Træet og rummet er Ørsteds bords
# (billeder/strom/trae*.webp og rum*.webp). Det fælles for modellerne fra Blender står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_lysbord.py alt [--hurtig]
# Dele: lys (bordets bagte lys), model (formerne med tone og udsyn i hvert punkt).
#
# Målene er bordets egne (js/lys/bord.js): x langs strålen, y op, z mod kameraet. Apparatet er en model og ligner med vilje ikke et bestemt
# berømt forsøg.
#
# Sådan er lyset delt: Lampen regnes i browseren med ægte skygger. Kilderne og skeerne trækkes med fingeren, så de har intet bagt i bordet (en
# blød plet følger dem i browseren). Bordets bagte lys er for det tomme bord, og mørket fra pladen, prismet og væggen har hver sit lag.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F
from blender_faelles import *
from blender_faelles import Form as FormF

# ---------- Mål (js/lys/bord.js) ----------
BORD = (16.6, 0.3, 12.6)
MIDT = (-0.5, -2.0)
SKALA = BORD[2] / 19.0  # træets billede er 27 × 19, og bordet er dybere i forhold til bredden
TRAE_U = BORD[0] / SKALA / 27.0  # så meget af træets billede bruges i bredden. Står også i bord-blender.js
LYS_Y = 1.9
SPRAEKKE_X = -1.9
HUL = (0.04, LYS_Y - 0.42, LYS_Y + 0.42)  # hullets halve bredde, bund og top: præcis som i bord.js
BOEJ = math.radians(50)
PRISME = (0.0, -0.604 * math.sin(BOEJ / 2))  # prismets midte (x, z)
VAEG = (0.604 * math.cos(BOEJ / 2) + 6.2 * math.cos(BOEJ), 2 * PRISME[1] - 6.2 * math.sin(BOEJ))
VAEG_DREJ = math.atan2(-math.cos(BOEJ), math.sin(BOEJ))  # som væg.rotation.y
LAMPEN = {'pos': (-6.0, 9.0, 5.5), 'mod': (-2.2, 0.0, -0.4), 'vinkel': 0.7, 'r': 0.6, 'styrke': 3.3}

LAK = (0.020, 0.030, 0.034)  # føddernes mørke, blålige lak
PLADE = (0.20, 0.23, 0.29)  # prismets plade: mørkt stål, for en lys plade tog blikket fra regnbuen
MSTANG = (0.86, 0.71, 0.34)  # stænger af messing (STANG fra det fælles blev grønlig i det køligere lys her)
SORT = (0.012, 0.013, 0.016)
KOLD = (0.50, 0.68, 0.98)  # stål, der står lodret
PORCELAEN = (0.86, 0.88, 0.93)
BLAA = (0.030, 0.075, 0.30)
SKAFT = (0.20, 0.085, 0.035)


# ---------- Kun de punkter, man kan se ----------
# Skålene, skeerne og rørenes stativ står der flere gange. Helt tæt på er en enhed ca. 260 pixel, og et rundt stykke må højst afvige ca. en
# halv pixel fra en rigtig cirkel. Så skal der bruges 46 gange roden af radius punkter rundt om (36 på tabletten).
RUNDT = {1.0: 46, 0.5: 36}
GLAT = 50  # grader: En skrå kant på 45 grader skal lyse blødt, som om den er rund


class Form(FormF):
    def drejet(self, profil, pos=(0, 0, 0), akse='y', tone=(1, 1, 1), tand=None, uv=None, tag=lambda *p: p, n=0):
        n = n or RUNDT[F.DETALJE] * math.sqrt(max(p[0] for p in profil)) / F.DETALJE
        return super().drejet(profil, n, pos, akse, tone, tand, uv, tag)

    def mesh(self, navn, mat, glat=GLAT, ret=True):
        return super().mesh(navn, mat, glat, ret)


def rund(profil):
    """En profil [(r, y, runding)]. Et lille rundt hjørne bliver til én skrå kant, og kun et stort får flere trin."""
    ud = []
    for i, p in enumerate(profil):
        r = p[2] if len(p) > 2 else 0
        if not r or i in (0, len(profil) - 1):
            ud.append(p[:2])
            continue
        a, c, b = (np.array(profil[k][:2], float) for k in (i - 1, i, i + 1))
        la, lb = np.linalg.norm(a - c), np.linalg.norm(b - c)
        r = min(r, la * 0.48, lb * 0.48)
        s, e = c + (a - c) / la * r, c + (b - c) / lb * r
        trin = 1 if r < (0.028 if F.DETALJE == 1 else 0.045) else 2 if r < 0.09 else 3
        ud += [tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * c + t * t * e) for t in (k / trin for k in range(trin + 1))]
    return ud


def skrue(form, pos, akse='y', r=0.12, tone=MESSING, op=1):
    """En lille skrue med et rundt hoved. op = -1: hovedet peger mod aksens minus."""
    h = op * min(0.07, r)
    form.drejet([(0, h), (r * 0.6, h * 0.86), (r, h * 0.3), (r, 0)], pos, akse, tone)


def rillet(form, r, h, pos, akse, tone=MESSING, n=14, dyb=0.006):
    """En fingerskrue med riller."""
    t = lambda j, i: (dyb if j % 2 else -dyb) if i in (1, 2) else 0
    form.drejet([(r * 0.86, 0), (r, h * 0.14), (r, h * 0.86), (r * 0.86, h), (0, h)], pos, akse, tone, t, n=n * 2 / 0.6 if F.DETALJE < 1 else n * 2)


def ringplade(form, zh, y0, y1, hul, x0, x1, tone):
    """En plade med et rektangulært hul (z ±hul[0], y hul[1]-hul[2]), lavet af ét stykke, så der ingen samling er at se."""
    ud, ind = [(-zh, y0), (zh, y0), (zh, y1), (-zh, y1)], [(-hul[0], hul[1]), (hul[0], hul[1]), (hul[0], hul[2]), (-hul[0], hul[2])]
    v = [(x, y, z) for x in (x0, x1) for z, y in ud + ind]
    f = []
    for i in range(4):
        j = (i + 1) % 4
        f += [(i, j, 4 + j, 4 + i), (8 + i, 12 + i, 12 + j, 8 + j), (i, 8 + i, 8 + j, j), (4 + i, 4 + j, 12 + j, 12 + i)]
    form.til(v, f, tone)


def stang(form, r, y0, y1, pos=(0, 0, 0), akse='y', tone=MSTANG):
    form.drejet([(r, y0), (r, y1 - 0.2 * r), (r * 0.8, y1), (0, y1)], pos, akse, tone)


def fod(lak_, metal_, r, h, tone=LAK):
    """En rund, drejet fod med en ring af messing for oven."""
    lak_.drejet(rund([(0, 0), (r * 0.97, 0, 0.01), (r, 0.03, 0.015), (r * 0.98, h * 0.42, 0.03), (r * 0.74, h * 0.62, 0.04), (r * 0.52, h * 0.9, 0.03), (r * 0.44, h, 0.02), (0, h)]), tone=tone)
    metal_.drejet(rund([(r * 0.40, h - 0.02), (r * 0.47, h - 0.015, 0.01), (r * 0.47, h + 0.03, 0.012), (r * 0.36, h + 0.045, 0.01), (0, h + 0.045)]), tone=MESSING)


def lav_dele():
    metal_, lak_ = metal('metal', 0.24), lak('lak', 0.3)
    O, par = {}, {}

    def par_af(navn):
        par[navn] = (Form(), Form())
        return par[navn]
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        x, z = x - MIDT[0], z - MIDT[1]
        if d / 2 - abs(z) < 0.08 and ned > 0:
            z = math.copysign(d / 2 - 0.02 - ned, z)
        elif b / 2 - abs(x) < 0.08 and ned > 0:
            x = math.copysign(b / 2 - 0.02 - ned, x)
        return (x / b * TRAE_U + 0.5, 0.5 - z / d)
    O['bord'] = Form().kasse(BORD, (MIDT[0], -h / 2, MIDT[1]), 0.06, 3, (2, 1, 2), uv=bord_uv).mesh('bord', Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0))

    # Pladen med sprækken: et stykke lak med en kant af stål og to kæber, der står præcis ved hullets kanter
    l, m = par_af('spraekke')
    x0, x1 = SPRAEKKE_X - 0.07, SPRAEKKE_X
    ringplade(l, 0.82, 0.30, 3.07, (HUL[0] + 0.02, HUL[1], HUL[2]), x0, x1, LAK)
    for s in (-1, 1):
        m.kasse((0.09, 2.8, 0.05), (SPRAEKKE_X - 0.035, 1.70, s * 0.835), 0.012, 1, tone=KOLD)
        # Kæben: tyk yderst og tynd ved hullet
        for x, ud in ((x0, -1), (x1, 1)):
            m.til([(x + ud * t, y, s * z) for y in (HUL[1] - 0.10, HUL[2] + 0.10) for z, t in ((HUL[0], 0.0), (HUL[0], 0.004), (0.15, 0.035), (0.20, 0.035), (0.20, 0.0))],
                  [(0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (0, 4, 3, 2, 1), (5, 6, 7, 8, 9)], KOLD)
        m.til([(x, y, s * z) for y in (HUL[1], HUL[2]) for x, z in ((x0, HUL[0]), (x1, HUL[0]), (x1, HUL[0] + 0.03), (x0, HUL[0] + 0.03))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], KOLD)
        for y in (HUL[1] - 0.03, HUL[2] + 0.03):
            skrue(m, (x0 - 0.034, y, s * 0.175), 'x', 0.018, op=-1)
    m.kasse((0.09, 0.05, 1.72), (SPRAEKKE_X - 0.035, 3.085, 0), 0.012, 1, tone=KOLD)
    l.kasse((0.52, 0.13, 1.5), (SPRAEKKE_X, 0.065, 0), 0.035, 2, tone=LAK)
    l.kasse((0.30, 0.24, 1.3), (SPRAEKKE_X - 0.01, 0.24, 0), 0.03, 2, tone=LAK)
    for s in (-1, 1):
        rillet(m, 0.065, -0.10, (SPRAEKKE_X - 0.16, 0.25, s * 0.42), 'x', MESSING, 14)
        skrue(m, (SPRAEKKE_X + 0.05, 0.13, s * 0.70), 'y', 0.05)

    # Prismets fod (om prismets midte, i dets egen drejning): glasset står på en rund plade med toppen i y = 0,8
    l, m = par_af('prisme')
    c = (0, 0, 0.12)  # trekantens tyngdepunkt
    l.drejet(rund([(0, 0.05), (0.80, 0.05, 0.02), (0.82, 0.10, 0.03), (0.78, 0.20, 0.04), (0.42, 0.28, 0.08), (0.34, 0.44, 0.10), (0.42, 0.60, 0.06), (0.60, 0.68, 0.03), (0, 0.68)]), c, tone=LAK)
    m.drejet(rund([(0, 0.68), (0.96, 0.68, 0.012), (1.0, 0.70, 0.015), (1.0, 0.775, 0.02), (0.97, 0.796, 0.012), (0, 0.796)]), c, tone=PLADE)
    m.drejet(rund([(0.33, 0.41), (0.375, 0.42, 0.01), (0.375, 0.46, 0.01), (0.33, 0.47)]), c, tone=MESSING)
    for px, pz in ((0.8, -0.34), (-0.8, -0.34), (0.0, 1.0456)):
        q = np.array([px, pz - 0.12])
        q = q / np.linalg.norm(q)
        m.drejet(rund([(0, 0.79), (0.035, 0.79), (0.035, 0.93, 0.012), (0, 0.93)]), (px + q[0] * 0.034, 0, pz + q[1] * 0.034), tone=MESSING)
        rillet(m, 0.075, 0.075, (q[0] * 0.70, 0.0, 0.12 + q[1] * 0.70), 'y', MESSING, 14)

    # Væggens ramme, én for hver halvdel (væggens egne koordinater, fladen er z = -0,02). Den går ikke ind over |x| < 3,6 og y 0,4-3,2
    for navn, s in (('vaegv', -1), ('vaegh', 1)):
        _, m = par_af(navn)
        m.kasse((0.10, 3.86, 0.23), (s * 4.06, 2.05, -0.10), 0.02, 1, tone=KOLD)
        for y in (3.99, 0.17):
            m.kasse((4.11, 0.10, 0.23), (s * 2.055, y, -0.10), 0.0, 1, tone=KOLD)
        m.kasse((4.15, 0.12, 0.40), (s * 2.075, 0.06, -0.10), 0.0, 1, tone=KOLD)
        for x in (0.75, 3.4):
            m.plade([(-0.12, 0.10), (-0.95, 0.10), (-0.95, 0.16), (-0.20, 1.60), (-0.12, 1.60)], 0.06, (s * x, 0, -0.06), JERN, 0.008)
            m.kasse((0.24, 0.05, 1.0), (s * x, 0.025, -0.62), 0.01, 1, tone=JERN)
            skrue(m, (s * x, 0.12, 0.03), 'y', 0.05)
        for x in (0.35, 2.1, 3.95):
            skrue(m, (s * x, 3.99, 0.015), 'z', 0.032)
            skrue(m, (s * x, 0.17, 0.015), 'z', 0.032)

    # Glødelampen: pæren (r 0,42 om y = 1,9) begynder i fatningens top ved 1,53
    l, m = par_af('lampe')
    fod(l, m, 0.50, 0.26)
    stang(m, 0.075, 0.28, 1.06)
    m.drejet(rund([(0.06, 1.00), (0.12, 1.03, 0.015), (0.12, 1.08, 0.015), (0.085, 1.10, 0.01), (0.10, 1.15, 0.03), (0.185, 1.20, 0.04), (0.20, 1.26, 0.01), (0.20, 1.34, 0.01)]
                  + [(0.212 if i % 2 else 0.196, 1.355 + i * 0.016) for i in range(8)] + [(0.215, 1.49, 0.008), (0.215, 1.53, 0.012), (0.185, 1.53, 0.005), (0.17, 1.44)]), tone=MESSING)
    l.drejet(rund([(0.20, 1.275), (0.222, 1.28, 0.008), (0.222, 1.325, 0.008), (0.20, 1.33)]), tone=PORCELAEN)
    rillet(m, 0.05, 0.13, (0.18, 1.235, 0), 'x', MESSING, 10, 0.004)

    # Gasbrænderen: røret ender i y = 1,2, hvor flammen begynder
    l, m = par_af('braender')
    fod(l, m, 0.52, 0.22)
    m.drejet(rund([(0, 0.24), (0.15, 0.24, 0.01), (0.16, 0.27, 0.01), (0.16, 0.33, 0.01), (0.115, 0.345, 0.01), (0.115, 1.09, 0.01), (0.135, 1.10, 0.01), (0.15, 1.13, 0.01), (0.15, 1.185, 0.01), (0.135, 1.195, 0.005), (0.10, 1.195), (0.095, 1.0), (0, 1.0)]), tone=MESSING)
    # Luftringen med runde huller (mørke skiver) og gasstudsen
    rillet(m, 0.168, 0.05, (0, 0.555, 0), 'y', STAAL, 20, 0.005)
    m.drejet(rund([(0.11, 0.37), (0.158, 0.375, 0.01), (0.158, 0.555, 0.01), (0.11, 0.56)]), tone=STAAL)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        l.drejet([(0, 0.004), (0.042, 0.003), (0.042, -0.01)], (0, 0, 0), 'x', SORT, tag=lambda x, y, z, a=a: ((0.158 + x) * math.cos(a) - z * math.sin(a), 0.455 + y, (0.158 + x) * math.sin(a) + z * math.cos(a)))
    m.drejet(rund([(0, -0.62), (0.03, -0.62), (0.05, -0.60, 0.01), (0.034, -0.55, 0.005), (0.05, -0.54, 0.01), (0.034, -0.49, 0.005), (0.05, -0.48, 0.01), (0.036, -0.43, 0.005), (0.06, -0.42, 0.01), (0.06, -0.14), (0, -0.14)]), (0, 0.295, 0), 'x', MESSING)

    # Stativet til rørene med gas: glasset (r 0,13) går fra 0,85 til 2,95
    l, m = par_af('roer')
    l.kasse((0.86, 0.13, 0.86), (0, 0.065, 0), 0.045, 2, tone=LAK)
    l.kasse((0.62, 0.08, 0.62), (0, 0.165, 0), 0.03, 2, tone=LAK)
    for x in (-0.36, 0.36):
        for z in (-0.36, 0.36):
            skrue(m, (x, 0.13, z), 'y', 0.035)
    stang(m, 0.045, 0.20, 3.17, (0, 0, -0.3))
    m.drejet(rund([(0, 3.15), (0.05, 3.15), (0.062, 3.18, 0.02), (0.05, 3.22, 0.02), (0, 3.23)]), (0, 0, -0.3), tone=MESSING)
    for y, s in ((0.75, 1), (3.05, -1)):
        l.drejet(rund([(0.12, y + s * 0.06), (0.165, y + s * 0.06, 0.008), (0.165, y + s * 0.13, 0.012), (0.12, y + s * 0.13)]), tone=PORCELAEN)
        m.drejet(rund([(0, y - s * 0.17), (0.05, y - s * 0.17, 0.01), (0.06, y - s * 0.13, 0.01), (0.15, y - s * 0.115, 0.015), (0.175, y - s * 0.08, 0.012), (0.175, y + s * 0.05, 0.01), (0.12, y + s * 0.06)]), tone=MESSING)
        stang(m, 0.032, -0.30, -0.14, (0, y, 0), 'z', STAAL)
        m.drejet(rund([(0.04, y - 0.055), (0.075, y - 0.055, 0.01), (0.075, y + 0.055, 0.01), (0.04, y + 0.055)]), (0, 0, -0.3), tone=STAAL)
        rillet(m, 0.045, -0.09, (0, y, -0.375), 'z', MESSING, 10, 0.004)

    # Solspejlet: gaflen holder rammen i den vandrette akse, der ligger i spejlets flade
    l, m = par_af('spejl')
    fod(l, m, 0.48, 0.22)
    stang(m, 0.055, 0.24, 1.14)
    n = np.array([1.0, 0, 0]) - np.array([4.9, -9.1, -5.9]) / math.sqrt(4.9 ** 2 + 9.1 ** 2 + 5.9 ** 2)  # normalen, som i bord.js
    vink = math.atan2(-n[2], n[0])  # fladens drejning om y
    drej = lambda x, y, z: (x * math.cos(vink) + z * math.sin(vink), y, -x * math.sin(vink) + z * math.cos(vink))
    bue = [(0.68 * math.sin(a), LYS_Y - 0.68 * math.cos(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 17 if F.DETALJE == 1 else 11)]
    bue2 = [(0.615 * math.sin(a), LYS_Y - 0.615 * math.cos(a)) for a in np.linspace(math.pi / 2, -math.pi / 2, 17 if F.DETALJE == 1 else 11)]
    m.plade([(-0.68, LYS_Y + 0.07)] + bue + [(0.68, LYS_Y + 0.07), (0.615, LYS_Y + 0.07)] + bue2 + [(-0.615, LYS_Y + 0.07)], 0.07, (0, 0, 0), MESSING, 0.008, drej)
    m.drejet(rund([(0.05, 1.10), (0.09, 1.11, 0.01), (0.09, 1.23, 0.01), (0.05, 1.24)]), tone=MESSING)
    for s in (-1, 1):
        m.drejet(rund([(0, s * 0.56), (0.03, s * 0.56), (0.03, s * 0.69), (0.075, s * 0.69, 0.01), (0.075, s * 0.76, 0.01), (0, s * 0.76)] if s > 0 else [(0, -0.76), (0.075, -0.76, 0.01), (0.075, -0.69, 0.01), (0.03, -0.69), (0.03, -0.56), (0, -0.56)]), (0, LYS_Y, 0), 'z', MESSING, tag=lambda x, y, z: drej(x, y, z))
    # Rammen om spejlet i dets egne koordinater (normalen er y, og den matte flade fylder ud til 0,5)
    _, m = par_af('ramme')
    m.drejet(rund([(0, -0.07), (0.40, -0.07, 0.02), (0.55, -0.06, 0.02), (0.57, -0.03, 0.015), (0.57, 0.015, 0.012), (0.55, 0.03, 0.01), (0.505, 0.03, 0.01), (0.50, 0.005), (0, 0.005)]), tone=MESSING)

    # Skålen: samme inderside som i dag (saltet ligger i den), en fod og en tynd blå kant
    l, _ = par_af('skaal')
    ydre = rund([(0, 0.0), (0.252, 0.0), (0.265, 0.045), (0.40, 0.155, 0.08), (0.475, 0.32)])
    kant = [(0.483, 0.337), (0.494, 0.364), (0.474, 0.374)]
    indre = rund([(0.462, 0.360), (0.37, 0.20, 0.08), (0.24, 0.10, 0.06), (0, 0.09)])
    # (ét lukket stykke, ellers vender siderne forkert. Kanten får sin farve bagefter)
    p = ydre + kant + indre
    l.drejet(p, tone=PORCELAEN)
    for i in range(len(l.t)):
        if len(ydre) <= i % len(p) < len(ydre) + len(kant):
            l.t[i] = BLAA

    # Skeen: en løkke med salt i flammen, en tråd og et drejet skaft af træ med en ring af messing (den peger opad langs y)
    l, m = par_af('ske')
    k, r5 = (14, 5) if F.DETALJE == 1 else (12, 4)
    v, f = [], []
    for i in range(k):
        a = 2 * math.pi * i / k
        for j in range(r5):
            w = 2 * math.pi * j / r5
            r = 0.09 + 0.016 * math.cos(w)
            v.append((r * math.cos(a), r * math.sin(a), 0.016 * math.sin(w)))
            f.append((i * r5 + j, ((i + 1) % k) * r5 + j, ((i + 1) % k) * r5 + (j + 1) % r5, i * r5 + (j + 1) % r5))
    m.til(v, f, STAAL)
    m.drejet([(0.017, 0.095), (0.017, 0.95)], tone=STAAL)
    m.drejet([(0.034, 0.90), (0.042, 0.92), (0.042, 0.985), (0, 0.985)], tone=MESSING)
    l.drejet(rund([(0.038, 0.98), (0.034, 1.03), (0.052, 1.18, 0.10), (0.046, 1.36), (0.048, 1.44), (0.034, 1.475), (0, 1.48)]), tone=SKAFT)

    for navn, (l, m) in par.items():
        for ende, form, mat in (('lak', l, lak_), ('metal', m, metal_)):
            if form.v:
                O[f'{navn}_{ende}'] = form.mesh(f'{navn}_{ende}', mat)
    return O


# Hvor delene står, når de bages: (sted, drejning om y). Det, der kan flyttes, bages foran sprækkens plads, men uden naboer
STED = {'prisme': ((PRISME[0], 0, PRISME[1]), BOEJ / 2), 'vaegv': ((VAEG[0], 0, VAEG[1]), VAEG_DREJ), 'vaegh': ((VAEG[0], 0, VAEG[1]), VAEG_DREJ), 'spraekke': ((0, 0, 0), 0),
        'ramme': ((-4.2, LYS_Y, 0), 0), 'ske': ((-4.2, 0.6, 0), 0)}
FASTE = ('spraekke', 'prisme', 'vaegv', 'vaegh')


def stil(O):
    for n, o in O.items():
        if n == 'bord':
            continue
        p, v = STED.get(n.rsplit('_', 1)[0], ((-4.2, 0, 0), 0))
        o.location = P(*p)
        o.rotation_euler = (0, 0, v)


def vaegflade():
    """Væggens matte flade (den bliver i koden), så den er med i lyset og udsynet."""
    o = Form().kasse((8.1, 3.9, 0.16), (0, 2.05, -0.1), 0).mesh('vaegflade', Noder('mørk').principled(Base_Color=(0.017, 0.019, 0.032, 1), Roughness=1.0))
    o.location = P(VAEG[0], 0, VAEG[1])
    o.rotation_euler = (0, 0, VAEG_DREJ)
    return o


def del_lys():
    """Rummets bløde lys på det tomme bord (lys.webp) og mørket (kontakt.webp): rød fra pladen og prismets fod, grøn fra væggen."""
    B, H = 820, round(820 * BORD[2] / BORD[0])
    tom()
    O = lav_dele()
    stil(O)
    flade = vaegflade()
    sæt_rum(LAMPEN, skala=SKALA)
    sc = bpy.context.scene
    ting = [q for n, q in O.items() if n != 'bord'] + [flade]
    rum = [q for q in sc.objects if q.type == 'MESH' and q not in ting + [O['bord']]]
    sc.view_settings.view_transform = 'Raw'
    ovenfra(BORD[0], MIDT, 14.5)
    for q in ting + rum:
        q.visible_camera = False
    O['bord'].data.materials[0] = todelt((0.095, 0.042, 0.018, 1))
    af = lambda *navne: [q for n, q in O.items() if n.rsplit('_', 1)[0] in navne]
    baggrund = sc.world.node_tree.nodes['Background'].inputs[1]
    ren = {}
    for navn, g in (('tom', []), ('midt', af('spraekke', 'prisme')), ('vaeg', af('vaegv', 'vaegh') + [flade])):
        for q in ting:
            q.hide_render = q not in g
        alt = gengiv(f'I-{navn}', B, H, 224, 4)
        for q in rum:
            q.hide_render = True
        baggrund.default_value = 0
        D = gengiv(f'D-{navn}', B, H, 128, 0)
        for q in rum:
            q.hide_render = False
        baggrund.default_value = 1
        ren[navn] = np.maximum(udjævn(alt - D, 2.2), 1e-4)
    lum = lambda q: q @ np.array([0.3, 0.55, 0.15])
    print('  rummets lys på bordet, middel:', ren['tom'].reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(ren['tom'], 99.5).round(3))
    gem(HER, 'lys', srgb(ren['tom'] / LYS_MAKS), 92, (512, 389), (256, 194))
    k = np.dstack([np.clip(lum(ren['midt']) / lum(ren['tom']), 0, 1), np.clip(lum(ren['vaeg']) / lum(ren['tom']), 0, 1), np.ones((H, B))])
    gem(HER, 'kontakt', udjævn(k, 1.5), 88, (512, 389), (256, 194))


def del_model():
    """lysbord.glb og den lettere lysbord-lille.glb til tablet: hvert punkt har sin tone og sit udsyn (AO)."""
    for F.DETALJE, navn in ((0.5, 'lysbord-lille'), (1.0, 'lysbord')):
        tom()
        O = lav_dele()
        stil(O)
        flade = vaegflade()
        bpy.context.scene.world = bpy.data.worlds.new('w')
        bpy.context.scene.world.light_settings.distance = 1.6
        ud = {}
        for n, o in O.items():
            if n == 'bord':
                continue
            t = n.rsplit('_', 1)[0]
            for m, q in O.items():
                a = m.rsplit('_', 1)[0]
                q.hide_render = not (m == 'bord' or a == t or (a in FASTE and t in FASTE))
            flade.hide_render = t not in FASTE
            ao = bag_punkter(o, 'AO', 192).mean(-1)
            ud[n] = np.concatenate([punkt_tone(o), ao[:, None]], 1)
        gem_glb(O, ud, ('bord',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
