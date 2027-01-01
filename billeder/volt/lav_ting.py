# De andre ting på bordet "Derhjemme" i laboratoriet (Volt og ampere, PR 4a): en spilcomputer med skærm og en telefon med oplader i en stikdåse.
# De står på samme sorte fod som elkedlen, så de to kobberstrimler passer. Alt er lavet her: ingen færdige modeller, billeder eller teksturer.
#
# Brug (som lav_hjem.py):  <mappe>/bl/bin/python lav_ting.py alt [--hurtig]
# Dele: lys (lampens lys på bordet med skyggen fra hver ting) og model (formerne i ting.glb og ting-lille.glb).
#
# Hver ting er delt i stykker om deres eget nulpunkt (bunden i midten). PLADS siger, hvor stykket står på bordet, og hvor meget det er drejet. De
# samme tal står i js/volt/ting.js. Billedet på skærmen og telefonen, lyset i blæserne og knappen laves i browseren.
import numpy as np
import lav_hjem as H
from lav_hjem import *

FOD = 1.35  # foden er så høj
HVID = (0.80, 0.79, 0.75)
GRAA = (0.42, 0.42, 0.42)
# stykke: (x, y, z, drejet om y, lænet om x)
PLADS = {
    'taarn': (-3.45, FOD, -0.5, 0.16, 0), 'skaerm': (2.95, FOD, -1.5, -0.12, 0), 'taster': (2.5, FOD, 3.1, -0.06, 0),
    'daase': (-3.6, FOD, 0.2, 0.10, 0), 'mobil': (2.5, FOD + 0.55, 0.9, -0.14, -0.20), 'staa': (2.5, FOD, 0.9, -0.14, 0), 'fod': (0, 0, 0, 0, 0), 'kabel': (0, 0, 0, 0, 0),
}
TING = {'spil': ('fod', 'taarn', 'skaerm', 'taster'), 'oplader': ('fod', 'daase', 'kabel', 'mobil', 'staa')}
BLAESERE, BLAESER_Z = (2.35, 5.75, 9.15), 3.98  # de tre blæsere i tårnets front


def lav_ting(M):
    O = {}
    fo = Form().drejet(rund([(0, 0.02), (7.15, 0.02, 0.05), (7.15, 0.55, 0.25), (6.7, 1.3, 0.2), (0, 1.35)], 4), 84, (0, 0, 0), 'y', SORT)
    O['fod_lak'] = fo.mesh('fod_lak', M['lak'])
    # Tårnet: sort kabinet med en indrammet front og tre blæsere
    ta, tm = Form(), Form()
    ta.kasse((4.7, 11.0, 7.6), (0, 5.75, 0), 0.22, 3, tone=(0.020, 0.021, 0.026))
    ta.kasse((4.3, 10.6, 0.22), (0, 5.75, 3.86), 0.08, 2, tone=(0.007, 0.007, 0.009))
    for s in (-1, 1):
        ta.kasse((0.10, 9.4, 6.2), (s * 2.35, 5.85, -0.1), 0.04, 1, tone=(0.055, 0.06, 0.075))  # glassiderne
        for z in (-3.0, 3.0):
            ta.kasse((0.7, 0.3, 0.9), (s * 1.7, 0.13, z), 0.06, 1, tone=SORT)
    for i in range(7):
        ta.kasse((3.0, 0.06, 0.28), (0, 11.26, -2.9 + i * 0.5), 0.0, 1, tone=(0.004, 0.004, 0.005))  # luftristen
    for y in BLAESERE:
        tm.drejet(rund([(1.42, 0), (1.42, 0.14, 0.03), (1.62, 0.14, 0.03), (1.62, 0)], 2), 44, (0, y, 3.95), 'z', (0.20, 0.21, 0.24))
        for w in (0.785, 2.356, 3.927, 5.498):
            skrue(tm, (1.76 * math.cos(w), y + 1.5 * math.sin(w), 3.97), 'z', 0.10, BLANK)
    O['taarn_lak'], O['taarn_metal'] = ta.mesh('taarn_lak', M['lak']), tm.mesh('taarn_metal', M['metal'])
    vi = Form().drejet(rund([(0.42, -0.02), (0.42, 0.12, 0.06), (0, 0.16)], 3), 20, (0, 0, 0), 'z', (0.05, 0.05, 0.06))
    for i in range(7):
        a, v, f = 2 * math.pi * i / 7, [], []
        for k in range(6):  # bladet drejer sig, jo længere ude det kommer
            r, w = 0.36 + 0.198 * k, a + 0.10 * k
            b = 0.20 + 0.050 * k
            for s, z in ((-1, 0.10), (1, -0.04)):
                v.append((r * math.cos(w) - s * b * math.sin(w), r * math.sin(w) + s * b * math.cos(w), z))
        f = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(5)]
        vi.til(v + [(x, y, z - 0.03) for x, y, z in v], f + [tuple(12 + q for q in reversed(g)) for g in f], (0.16, 0.17, 0.20))
    O['vifte_lak'] = vi.mesh('vifte_lak', M['lak'], ret=False)
    # Skærmen på en messingfod, tastaturet og musen
    sk, sm = Form(), Form()
    sk.kasse((7.7, 5.1, 0.42), (0, 6.85, 0), 0.12, 3, tone=SORT)
    sk.kasse((3.6, 2.6, 0.5), (0, 6.8, -0.35), 0.15, 2, tone=SORT)
    sm.drejet(rund([(0, 0.24), (1.75, 0.20, 0.08), (1.8, 0, 0.02), (0, 0)], 3), 40, (0, 0, -0.5), 'y', MESSING)
    slange(sm, glat([(0, 0.15, -0.75, 0.30), (0, 3.0, -0.85, 0.24), (0, 6.2, -0.62, 0.26)], 4), 14, MESSING)
    O['skaerm_lak'], O['skaerm_metal'] = sk.mesh('skaerm_lak', M['lak']), sm.mesh('skaerm_metal', M['metal'])
    te = Form().kasse((5.0, 0.26, 1.9), (0, 0.16, 0), 0.07, 2, tone=SORT)
    for r in range(4):
        n = 11 if r < 3 else 5
        for i in range(n):
            b = 0.34 if r < 3 else (2.0 if i == 2 else 0.5)
            x = (i - 5) * 0.425 if r < 3 else (-1.95, -1.33, 0, 1.33, 1.95)[i]
            te.kasse((b, 0.12, 0.32), (x, 0.33, -0.63 + r * 0.42), 0.03, 1, tone=(0.45, 0.03, 0.02) if (r, i) in ((0, 2), (1, 1), (1, 2), (1, 3)) else (0.10, 0.10, 0.12))
    kugle(te, (3.35, 0.16, 0.2), 0.5, 16, SORT, (0.85, 0.62, 1.35))
    O['taster_lak'] = te.mesh('taster_lak', M['lak'])
    # Stikdåsen med to huller, opladeren i det bageste og ledningen hen til telefonen
    da = Form().kasse((3.5, 1.5, 7.4), (0, 0.75, 0), 0.32, 3, tone=HVID)
    for z in (-1.9, 1.0):
        da.drejet(rund([(1.34, 1.49), (1.34, 1.60, 0.05), (1.18, 1.60, 0.05), (1.14, 1.505), (0, 1.505)], 2), 36, (0, 0, z), 'y', (0.66, 0.65, 0.62))
        for x in (-0.48, 0.48):
            da.drejet([(0.17, 1.512), (0, 1.512)], 14, (x, 0, z), 'y', (0.006, 0.006, 0.006))
    da.kasse((2.2, 2.9, 2.2), (0, 3.02, -1.9), 0.36, 4, tone=(0.86, 0.86, 0.84))
    da.kasse((0.62, 0.30, 0.34), (0.0, 4.62, -1.9), 0.08, 2, tone=GRAA)
    O['daase_lak'] = da.mesh('daase_lak', M['lak'])
    ka = Form()
    slange(ka, glat([(-3.79, 5.98, -1.69, 0.15), (-3.72, 7.0, -1.62, 0.13), (-2.6, 7.75, -1.1, 0.13), (-1.1, 6.6, -0.2, 0.13), (-0.35, 4.0, 1.0, 0.13), (0.2, 2.2, 2.3, 0.13), (1.3, 1.66, 2.9, 0.13), (2.2, 1.75, 2.5, 0.13), (2.42, 2.3, 1.45, 0.14)], 8), 10, (0.78, 0.78, 0.76))
    O['kabel_lak'] = ka.mesh('kabel_lak', M['lak'])
    mo, mm, st = Form(), Form(), Form()
    mo.kasse((4.7, 9.5, 0.50), (0, 4.75, 0), 0.22, 4, tone=(0.010, 0.010, 0.012))
    mm.kasse((4.82, 9.62, 0.30), (0, 4.75, -0.02), 0.13, 3, tone=(0.62, 0.64, 0.68))
    for y, h in ((6.4, 0.7), (7.4, 0.7)):
        mm.kasse((0.08, h, 0.16), (2.42, y, -0.02), 0.03, 1, tone=BLANK)
    O['mobil_lak'], O['mobil_metal'] = mo.mesh('mobil_lak', M['lak']), mm.mesh('mobil_metal', M['metal'])
    st.kasse((4.0, 0.28, 3.4), (0, 0.14, -0.9), 0.10, 2, tone=MESSING)
    for s in (-1, 1):
        st.kasse((0.9, 0.85, 0.24), (s * 1.3, 0.55, 0.52), 0.08, 2, tone=MESSING)
        st.kasse((0.9, 0.24, 0.9), (s * 1.3, 0.40, 0.1), 0.06, 1, tone=MESSING)
    slange(st, glat([(0, 0.25, -2.1, 0.26), (0, 2.6, -1.85, 0.22), (0, 5.6, -1.55, 0.24)], 4), 14, MESSING)
    O['staa_metal'] = st.mesh('staa_metal', M['metal'])
    return O


def stil_op(O):
    """Stykkerne på deres pladser på bordet (til lyset og udsynet). Formerne gemmes om deres eget nulpunkt."""
    for n, o in O.items():
        sted = n.split('_')[0]
        if sted == 'vifte':
            sted = 'taarn'
        if sted in PLADS:
            x, y, z, w, a = PLADS[sted]
            o.matrix_world = Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Rotation(a, 4, 'X')
    bpy.context.view_layer.update()


def del_lys():
    """Lampens lys på bordet set ovenfra, som hjem-lampe.webp, men med den anden tings skygge."""
    N = 256 if HURTIG else 768
    for ting, stykker in TING.items():
        tom()
        M = materialer()
        O = lav_hjem(M)
        for n in [n for n in O if n not in ('hjem_bord', 'hjem_metal')]:
            bpy.data.objects.remove(O.pop(n))
        T = lav_ting(M)
        for n in [n for n in T if n.split('_')[0] not in stykker]:
            bpy.data.objects.remove(T.pop(n))
        stil_op(T)
        sc = bpy.context.scene
        for q in sc.objects:
            q.visible_camera = q is O['hjem_bord']
        sc.world = bpy.data.worlds.new('sort')
        sc.world.color = (0, 0, 0)
        sc.view_settings.view_transform = 'Raw'
        ovenfra(2 * BORD_R, (0, 0), 24)
        sc.camera.data.clip_end = 90
        lampen(40000)
        a = np.maximum(udjævn(gengiv(f'hjem-lampe-{ting}', N, N, 256, 4), 1.2), 1e-4)
        top_ = np.percentile(a, 99.7)
        print(f'  {ting}: middel {a.reshape(-1, 3).mean(0).round(3)}, 99,7 % {top_:.3f}')
        gem(HER, f'hjem-lampe-{ting}', srgb(a / top_), 92, (640, 640), (320, 320))


def del_model():
    for F.DETALJE, navn in ((0.5, 'ting-lille'), (1.0, 'ting')):
        tom()
        O = lav_ting(materialer())
        stil_op(O)
        sc = bpy.context.scene
        sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = 3.0
        ud = {}
        for n, o in O.items():
            for m, q in O.items():  # (kun de stykker, der står sammen med det, skygger for det. Viften for sig)
                a, b = n.split('_')[0], m.split('_')[0]
                q.hide_render = q is not o and (n == 'vifte_lak' or m == 'vifte_lak' or not any(a in t and b in t for t in TING.values()))
            ud[n] = np.concatenate([punkt_tone(o), bag_punkter(o, 'AO', 128).mean(-1)[:, None]], 1)
        for o in O.values():
            o.matrix_world = Matrix.Identity(4)
        bpy.context.view_layer.update()
        gem_glb(O, ud, (), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'model')}, ('lys', 'model'))
