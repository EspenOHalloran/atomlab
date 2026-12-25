"""De fire kasser i Kvantefysiks tur "Pilen på kuglen", trin 5 (docs/kode/kvante-4.md): én lille kiste i mørkeblå lak med gyldne beslag.
Kroppen og låget er hver for sig (låget drejer om hængslet i koden), og kassen tegnes fire gange. Stjernen og lyset laves i koden.

  <mappe>/bl/bin/python billeder/kvante/lav_kasse.py model [--hurtig]     kasse.glb og kasse-lille.glb (15 sekunder)

(Blender: python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow)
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

LAK = (0.050, 0.150, 0.330)
INDE = (0.030, 0.050, 0.090)
GULD = (1.0, 0.66, 0.25)
B, D, H = 1.0, 0.72, 0.5  # kroppens bredde (x), dybde (z) og højde (y)
T = 0.045  # væggenes tykkelse
BUE = 0.2  # så højt buer låget over sin kant
KANT = 0.07  # lågets lige kant


def bue(ud=0.0, n=20):
    """Lågets bue set fra siden, (z, y) med hængslet i (0, 0): fra bagkanten til forkanten. ud: så langt uden for låget."""
    n = max(10, int(n * F.DETALJE))
    r = ((D / 2) ** 2 + BUE ** 2) / (2 * BUE)
    a0 = math.asin(D / 2 / r)
    p = [(D / 2 + (r + ud) * math.sin(a0 * (2 * i / n - 1)), KANT + BUE - r + (r + ud) * math.cos(a0 * (2 * i / n - 1))) for i in range(n + 1)]
    return [(-ud, 0.0)] + p + [(D + ud, 0.0)]


def ring(ydre, indre):
    return ydre + indre[::-1]


def stjerne(r, r2):
    return [((r if i % 2 == 0 else r2) * math.sin(i * math.pi / 5), (r if i % 2 == 0 else r2) * math.cos(i * math.pi / 5)) for i in range(10)]


def lav_dele():
    lak_, metal_ = lak('lak', 0.25), metal('metal', 0.25)
    # Kroppen: fire vægge og en bund, og en mørk flade inderst
    k = Form()
    for s in (1, -1):
        k.kasse((B, H, T), (0, H / 2, s * (D - T) / 2), fas=0.012, delt=(8, 5, 1), tone=LAK)
        k.kasse((T, H, D - 2 * T), (s * (B - T) / 2, H / 2, 0), fas=0, delt=(1, 5, 5), tone=LAK)
        k.kasse((B - 2 * T, H - 0.05, 0.006), (0, H / 2, s * (D / 2 - T - 0.003)), fas=0, delt=(8, 5, 1), tone=INDE)
        k.kasse((0.006, H - 0.05, D - 2 * T), (s * (B / 2 - T - 0.003), H / 2, 0), fas=0, delt=(1, 5, 5), tone=INDE)
    k.kasse((B - 2 * T, 0.05, D - 2 * T), (0, 0.045, 0), fas=0, delt=(8, 1, 5), tone=INDE)
    # Beslagene: en ramme om overkanten og bunden, hjørnerne og to bånd
    m = Form()
    for y, h in ((H - 0.028, 0.056), (0.035, 0.07)):
        for s in (1, -1):
            m.kasse((B + 0.05, h, 0.025), (0, y, s * (D / 2 + 0.0125)), fas=0.008, trin=1, delt=(6, 1, 1), tone=GULD)
            m.kasse((0.025, h, D), (s * (B / 2 + 0.0125), y, 0), fas=0.008, trin=1, delt=(1, 1, 4), tone=GULD)
    for x in (-0.3, 0.3):
        m.kasse((0.075, H - 0.1, 0.02), (x, H / 2, D / 2 + 0.01), fas=0.006, trin=1, delt=(1, 4, 1), tone=GULD)
    for sx in (1, -1):
        for sz in (1, -1):
            m.kasse((0.06, H, 0.06), (sx * (B / 2 - 0.006), H / 2, sz * (D / 2 - 0.006)), fas=0.012, delt=(1, 4, 1), tone=GULD)
            m.drejet(rund([(0, 0), (0.05, 0, 0.02), (0.06, -0.05, 0.02), (0, -0.05)]), 16, (sx * (B / 2 - 0.05), 0, sz * (D / 2 - 0.05)), tone=GULD)
    # Låget om hængslet: skallen, de to ender, båndene og låsen med en stjerne
    l, b = Form(), Form()
    flyt = lambda x: (lambda px, y, z: (px + x, y, z))
    l.plade(ring(bue(), [(T + (z - 0) * (D - 2 * T) / D, y * 0.86) for z, y in bue()]), B - 0.02, (0, 0, 0), tone=LAK, fas=0.004)
    for s in (1, -1):
        l.plade(bue(), T, (0, 0, 0), tone=LAK, fas=0.008, lav=flyt(s * (B - T) / 2))
        b.plade(ring(bue(0.018), bue(-0.012)), 0.07, (0, 0, 0), tone=GULD, fas=0.006, lav=flyt(s * (B / 2 - 0.02)))
        b.plade(ring(bue(0.014), bue(-0.012)), 0.075, (0, 0, 0), tone=GULD, fas=0.006, lav=flyt(s * 0.3))
        b.drejet([(0, -0.05), (0.028, -0.05), (0.028, 0.05), (0, 0.05)], 14, (s * 0.3, 0, -0.012), akse='x', tone=GULD)
    b.kasse((B + 0.05, 0.05, 0.025), (0, 0.03, D + 0.0125), fas=0.008, trin=1, delt=(6, 1, 1), tone=GULD)
    b.drejet(rund([(0, 0), (0.115, 0, 0.02), (0.115, 0.03, 0.02), (0.095, 0.036), (0, 0.036)]), 36, (0, -0.005, D + 0.022), akse='z', tone=GULD)
    b.plade(stjerne(0.082, 0.036), 0.024, (0, 0, 0), tone=(1.0, 0.86, 0.55), fas=0.004, lav=lambda x, y, z: (z, y - 0.005, D + 0.066 + x))
    return {'krop': k.mesh('krop', lak_), 'krop_beslag': m.mesh('krop_beslag', metal_), 'laag': l.mesh('laag', lak_), 'laag_beslag': b.mesh('laag_beslag', metal_)}


def del_model():
    for F.DETALJE, navn in ((0.5, 'kasse-lille'), (1.0, 'kasse')):
        tom()
        O = lav_dele()
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 0.6
        for n in ('laag', 'laag_beslag'):  # (låget bages for sig selv, ved siden af kroppen)
            O[n].location = (4, 0, 0)
        ud = {}
        for n, o in O.items():
            tone = punkt_tone(o)
            ao = bag_punkter(o, 'AO', 96).mean(-1)
            ud[n] = np.concatenate([tone, np.clip(ao / max(np.percentile(ao, 95), 0.3), 0, 1)[:, None]], 1)
        gem_glb(O, ud, [], f'{HER}/{navn}.glb')
        print(f'  {navn}.glb: {os.path.getsize(f"{HER}/{navn}.glb") / 1024:.0f} KB,', sum(len(p.vertices) - 2 for o in O.values() for p in o.data.polygons), 'trekanter')


if __name__ == '__main__':
    kør({'model': del_model}, ('model',))
