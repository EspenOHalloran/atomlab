# Pladen med bakterier i Liv (docs/kode/liv-ture.md) til js/liv/plade-blender.js: en lav, firkantet skål af klar plast, geleen med en blød kant
# op ad siden, en podenål ved siden af, og lyset på bordet. Bakterierne og båndenes farver er kodens, for de er data. Alt er lavet her: ingen
# færdige modeller eller billeder. Det fælles står i ../blender_faelles.py.
#
# Brug (Blender som Python-pakke, uden for repoet):
#   python3 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_plade.py alt [--hurtig]
# Dele: lys (skygger og lysbrydninger på bordet og geleen), kant (skålens plast, set fra kameraets plads i turen), model (formerne).
#
# Målene er scenens enheder, som i js/liv/plade.js: geleens overside er y = 0, og bakterierne fylder 20 × 20 (SIDE). x til højre, y op fra bordet,
# z mod kameraet. Den rigtige plade var 120 × 60 cm (Baym m.fl. 2016), og her er den ene halvdel, så 1 enhed er ca. 3 cm. Vi har ikke målt
# skålens kant på den rigtige. Podenålen er lidt større end en rigtig, så den kan ses.
#
# Lyset: Intet flytter sig, så lampens skygge og det lys, plasten samler, er bagt. lys.webp er forholdet mellem lyset med og uden skålen (delt
# med LYS_MAKS_PLADE), og selve lampens kegle regnes i shaderen. Plastens billede er bagt med rigtig lysbrydning fra kameraets plads (HÆLD og
# AFSTAND), for i klar plast ser man det, der er bagved. Drejer man kameraet, følger brydningen ikke med.
import math
import os
import sys

import bpy
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HER)]
import blender_faelles as F
from blender_faelles import *

SIDE = 20
INDE = 10.55  # skålens inderside (halv bredde) og hjørnernes runding
HJØRNE = 1.6  # (geleens firkant med bakterier går ud til (10, 10) og skal kunne være i hjørnet)
TYK = 0.55  # plastens tykkelse
TOP = 1.1  # skålens kant over geleen
BORD = -1.2  # bordets overside
BUND = 0.3  # skålens bund
FLADE = (44, 40)  # så stor en del af bordet dækker lys.webp (også i plade-blender.js)
LYS_MAKS_PLADE = 2.0
HÆLD = math.radians(26)  # pladens hældning og kameraets afstand (js/liv/plade.js)
AFSTAND = 34
LAMPE = (-13, 22, -9)  # også retningen i plade-blender.js
LAMPE_R = 2.6

STÅL = (0.72, 0.74, 0.78)
ALU = (0.56, 0.62, 0.70)
MESSING_ = (0.86, 0.66, 0.32)
GREB = (0.10, 0.17, 0.30)


def ring(halv, r, y, trin):
    """En firkant med runde hjørner: punkterne og hvor langt de er henne ad kanten (0-1)."""
    ud = []
    for h, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for k in range(trin + 1):
            a = math.pi / 2 * (h + k / trin)
            ud.append((sx * (halv - r) + r * math.cos(a), y, sz * (halv - r) + r * math.sin(a)))
    p = np.array(ud)
    d = np.linalg.norm(np.roll(p, -1, 0) - p, axis=1)
    return ud, np.concatenate([[0], np.cumsum(d)[:-1]]) / d.sum()


def firkant(profil, trin, låg):
    """Fører profilen [(ud fra indersiden, højde)] rundt om skålen. uv: hen ad kanten og op ad profilen. låg: luk begge ender."""
    f = Form()
    v, uv, fl = [], [], []
    s = np.array(profil, float)
    op = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(s, axis=0), axis=1))])
    op /= op[-1]
    for i, (u, y) in enumerate(profil):
        p, t = ring(INDE + u, HJØRNE + u, y, trin)
        v += p
        uv += [(q, op[i]) for q in t]
    n = 4 * (trin + 1)
    for i in range(len(profil) - 1):
        for j in range(n):
            k = (j + 1) % n
            fl.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    if låg:
        fl += [tuple(range(n)), tuple((len(profil) - 1) * n + j for j in reversed(range(n)))]
    return f.til(v, fl, (1, 1, 1), uv)


def ret_uv(o):
    """Den sidste flade rundt om går fra 0,99 til 1 og ikke tilbage til 0. Lågene får intet billede."""
    lag = o.data.uv_layers[0].data
    for p in o.data.polygons:
        if len(p.vertices) > 4:
            for l in p.loop_indices:
                lag[l].uv = (0, 0)
        elif max(lag[l].uv[0] for l in p.loop_indices) > 0.6:
            for l in p.loop_indices:
                if lag[l].uv[0] < 0.2:
                    lag[l].uv = (1, lag[l].uv[1])


def lav_plast():
    """Klar plast. Den er en anelse mælket, og oversiden er mat, som hvor en plade er savet: Helt klar forsvandt den mod det mørke bord."""
    s = Noder('plast')
    g = s.t.nodes.new('ShaderNodeNewGeometry')
    d = s.t.nodes.new('ShaderNodeSeparateXYZ')
    s.t.links.new(g.outputs['Normal'], d.inputs[0])
    mat = s.trin(d.outputs[2], 0.75, 0.97)
    return s.principled(Base_Color=(0.86, 0.94, 1.0, 1), Roughness=s.m('MULTIPLY_ADD', mat, 0.12, 0.02), IOR=1.49, Transmission_Weight=s.m('MULTIPLY_ADD', mat, -0.07, 0.975))


def lav_gele():
    s = Noder('gele')
    g = s.t.nodes.new('ShaderNodeNewGeometry')
    d = s.t.nodes.new('ShaderNodeSeparateXYZ')
    s.t.links.new(g.outputs['Position'], d.inputs[0])
    farve = s.bland(s.trin(d.outputs[0], -6.3, -5.7), (0.050, 0.085, 0.19), (0.022, 0.016, 0.050))
    return s.principled(Base_Color=farve, Roughness=0.12)


def lav_dele():
    O = {}
    lav = F.DETALJE < 1
    trin = 6 if lav else 12
    bue = lambda c, r, fra, til, n: [(c[0] + r * math.cos(a), c[1] + r * math.sin(a)) for a in np.linspace(fra, til, n + 1)]
    k = 3 if lav else 5
    # Skålen: under bunden, ud, op ad ydersiden, over den runde kant og ned ad indersiden til bunden
    r = 0.2
    profil = [(TYK - 0.16, BORD), *bue((TYK - 0.16, BORD + 0.16), 0.16, -math.pi / 2, 0, 2)[1:], *bue((TYK - r, TOP - r), r, 0, math.pi / 2, k), *bue((r, TOP - r), r, math.pi / 2, math.pi, k), (0, 0.24), (0, BORD + BUND)]
    O['skaal'] = firkant(profil, trin, True).mesh('skaal', lav_plast())
    ret_uv(O['skaal'])
    # Geleen: flad, og en blød kant, der kravler op ad siden
    h = [(-0.005 - q, 0.22 * math.exp(-q / 0.15) - 0.22 * math.exp(-0.62 / 0.15)) for q in (0, 0.05, 0.12, 0.22, 0.36, 0.62)]
    O['gele'] = firkant(h, trin, False).mesh('gele', lav_gele(), 60, False)
    midt = Form()
    p, _ = ring(INDE + h[-1][0], HJØRNE + h[-1][0], 0, trin)
    midt.til(p, [tuple(range(len(p)))[::-1]], (1, 1, 1))
    O['flade'] = midt.mesh('flade', O['gele'].data.materials[0], 60, False)

    for n in ('gele', 'flade'):  # (en åben flade: den skal vende op, ellers er den usynlig)
        me = O[n].data
        if sum(q.normal.z * q.area for q in me.polygons) < 0:
            me.flip_normals()

    # Podenålen: et riflet greb, en holder af messing og en tynd tråd med en løkke for enden
    m = Form()
    n = 14 if lav else 22
    R = 0.24
    x0, z0, drej = 12.75, 6.2, math.radians(5)
    c, s = math.cos(drej), math.sin(drej)
    # langs: 0 er grebets bageste ende, og den peger væk fra kameraet
    ud = lambda x, y, z: (x0 + x * c + y * s, z + BORD + R, z0 - y * c + x * s)
    greb = rund([(0, 0), (R * 0.8, 0, 0.05), (R, 0.16, 0.06), (R, 0.9, 0.02), (R * 0.86, 0.94), (R * 0.86, 1.06), (R, 1.1, 0.02)])
    m.drejet(greb, n, tone=ALU, tag=ud)
    m.drejet([(R, 1.1 + 3.4 * q / 34) for q in range(35)] if not lav else [(R, 1.1 + 3.4 * q / 16) for q in range(17)], n, tone=GREB, tag=ud,
             tand=lambda j, i: 0.012 if (i + j) % 2 else -0.012)
    m.drejet(rund([(R, 4.5, 0.02), (R * 0.86, 4.54), (R * 0.86, 4.66), (R, 4.7, 0.02), (R, 5.1, 0.05), (R * 0.72, 5.3)]), n, tone=ALU, tag=ud)
    m.drejet(rund([(R * 0.72, 5.3), (R * 0.72, 5.75, 0.03), (R * 0.5, 5.95, 0.05), (0.07, 6.1), (0, 6.1)]), n, tone=MESSING_, tag=ud)
    tr, lø = 0.042, 0.30
    bane = [(0, 6.05 + 0.4 * q, -0.10 * (q / 7) ** 2) for q in range(8)]
    slut = bane[-1][1]
    bane += [(lø * math.sin(a), slut + 0.06 + lø - lø * math.cos(a), -0.10 - 0.012 * k) for k, a in enumerate(np.linspace(0.12, 2 * math.pi - 0.12, 12 if lav else 22))]
    bane = [np.array(q) for q in bane]
    v, f = [], []
    kant = 5 if lav else 7
    for i, q in enumerate(bane):
        t = bane[min(i + 1, len(bane) - 1)] - bane[max(i - 1, 0)]
        t = t / np.linalg.norm(t)
        a = np.cross(t, (0, 0, 1.0))
        a = a / np.linalg.norm(a)
        b = np.cross(a, t)
        v += [ud(*(q + tr * (a * math.cos(w) + b * math.sin(w)))) for w in (2 * math.pi * j / kant for j in range(kant))]
    f = [(i * kant + j, i * kant + (j + 1) % kant, (i + 1) * kant + (j + 1) % kant, (i + 1) * kant + j) for i in range(len(bane) - 1) for j in range(kant)]
    f += [tuple(range(kant)), tuple((len(bane) - 1) * kant + j for j in reversed(range(kant)))]
    m.til(v, f, STÅL)
    O['naal'] = m.mesh('naal', metal('metal', 0.25))
    return O


def lav_rum(bord_farve=(0.040, 0.046, 0.054)):
    """Bordet (sort, glat epoxy) og lyset: en rund lampe foroven til venstre, et højt vindue bagved og et svagt loft. Ellers mørkt."""
    f = Form().kasse((160, 1, 160), (0, BORD - 0.5, 0), 0)
    bord = f.mesh('bord', Noder('epoxy').principled(Base_Color=(*bord_farve, 1), Roughness=0.32))

    def lys(navn, maal, pos, mod, farve, styrke):
        bpy.ops.mesh.primitive_plane_add(size=1, location=P(*pos))
        o = bpy.context.object
        o.name = navn
        o.scale = (*maal, 1)
        o.rotation_euler = (Vector(P(*mod)) - Vector(P(*pos))).to_track_quat('-Z', 'Y').to_euler()
        o.data.materials.append(Noder(navn).lys((*farve, 1), styrke))
        return o
    l = bpy.data.lights.new('lampe', 'AREA')
    l.shape, l.size, l.color = 'DISK', 2 * LAMPE_R, (1.0, 0.90, 0.78)
    afst = math.dist(LAMPE, (0, 0, 0))
    l.energy = 1.0 * math.pi * math.pi * afst * afst
    lo = bpy.data.objects.new('lampe', l)
    lo.location = P(*LAMPE)
    lo.rotation_euler = (-Vector(P(*LAMPE))).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(lo)
    lys('vindue', (22, 16), (-16, 26, -44), (0, 0, 0), (0.62, 0.78, 1.0), 2.4)
    lys('skaerm', (10, 26), (44, 20, 6), (0, 0, 0), (0.75, 0.85, 1.0), 0.8)
    v = bpy.data.worlds.new('w')
    bpy.context.scene.world = v
    v.use_nodes = True
    v.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.06, 0.08, 1)
    bpy.context.scene.view_settings.view_transform = 'Raw'
    return bord


def del_lys():
    """lys.webp: lyset på bordet og geleen med skålen og nålen, delt med lyset uden."""
    H = 1000
    B = round(H * FLADE[0] / FLADE[1])
    a = []
    for med in (False, True):
        tom()
        O = lav_dele() if med else {}
        bord = lav_rum()
        sc = bpy.context.scene
        sc.cycles.use_denoising = True
        ovenfra(FLADE[0], (0, 0), 30)
        hvid = todelt((0.040, 0.046, 0.054, 1))
        bord.data.materials[0] = hvid
        for n, o in O.items():
            if n in ('gele', 'flade'):
                o.data.materials[0] = todelt((0.030, 0.035, 0.085, 1))
            else:
                o.visible_camera = False
        a.append(udjævn(gengiv(f'lys{int(med)}', B, H, 256 if med else 96, 12), 1.0 if med else 12))
    q = a[1] / np.maximum(a[0], 1e-4)
    # Yderst går forholdet over i 1, så man ikke ser billedets kant
    x, z = np.meshgrid(np.abs(np.linspace(-1, 1, B)), np.abs(np.linspace(-1, 1, H)))
    k = np.clip((1 - np.maximum(x, z)) / 0.16, 0, 1)[..., None]
    q = 1 + (q - 1) * k * k * (3 - 2 * k)
    print('  forholdet, middel:', q.reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(q, 99.8).round(2), 'mindst:', np.percentile(q, 0.2).round(2))
    np.save(f'{HER}/_lys.npy', q) if '--gem' in sys.argv else None
    gem(HER, 'plade-lys', np.clip(q / LYS_MAKS_PLADE, 0, 1), 88, (880, 800), (440, 400))


def del_kant():
    """plade-kant.webp: skålens plast med lysbrydning, bagt fra kameraets plads. Hen ad billedet er rundt om skålen, og op er profilen."""
    B, H = 2048, 96
    tom()
    O = lav_dele()
    lav_rum()
    sc = bpy.context.scene
    k = bpy.data.cameras.new('kam')
    ko = bpy.data.objects.new('kam', k)
    ko.location = P(0, AFSTAND * math.cos(HÆLD), AFSTAND * math.sin(HÆLD))
    ko.rotation_euler = (-ko.location).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(ko)
    sc.camera = ko
    im = bpy.data.images.new('kant', B, H, float_buffer=True, is_data=True)
    o = O['skaal']
    t = o.data.materials[0].node_tree
    n = t.nodes.new('ShaderNodeTexImage')
    n.image = im
    t.nodes.active = n
    sc.render.engine = 'CYCLES'
    c = sc.cycles
    c.samples = 96 if HURTIG else 900
    c.max_bounces = c.transmission_bounces = c.glossy_bounces = 14
    c.sample_clamp_indirect = 6
    c.sample_clamp_direct = 12
    sc.render.bake.view_from = 'ACTIVE_CAMERA'
    sc.render.bake.margin = 4
    for q in bpy.context.selected_objects:
        q.select_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    t0 = time.time()
    bpy.ops.object.bake(type='COMBINED')
    d = np.zeros(B * H * 4, np.float32)
    im.pixels.foreach_get(d)
    d = d.reshape(H, B, 4)[::-1, :, :3]  # øverst i billedet er profilens slutning (v = 1), som glTF vender til v = 0
    print(f'  kanten: {time.time() - t0:.0f} s, middel {d.mean():.3f}, højst {np.percentile(d, 99.5):.2f}')
    # Støjen er kun hen ad kanten
    from numpy.lib.stride_tricks import sliding_window_view as vindue
    g = np.exp(-0.5 * (np.arange(-4, 5) / 1.6) ** 2)
    d = np.minimum(d, 4)
    d = np.tensordot(vindue(np.concatenate([d[:, -4:], d, d[:, :4]], 1), 9, axis=1), g / g.sum(), axes=([-1], [0]))
    gem(HER, 'plade-kant', srgb(d / (1 + d)), 88, (B, H), (B // 2, H // 2))


def del_model():
    """plade.glb og den lettere plade-lille.glb til tablet."""
    for F.DETALJE, navn in ((0.5, 'plade-lille'), (1.0, 'plade')):
        tom()
        O = lav_dele()
        lav_rum()
        bpy.context.scene.world.light_settings.distance = 1.2
        o = O['naal']
        ao = bag_punkter(o, 'AO', 160).mean(-1)
        ud = {'naal': np.concatenate([punkt_tone(o), ao[:, None]], 1)}
        print(f'  naal: udsyn {ao.min():.2f}-{ao.max():.2f}, middel {ao.mean():.2f}')
        # Bunden og lågene ses aldrig
        me = O['skaal'].data
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES')
        bm.to_mesh(me)
        bm.free()
        gem_glb(O, ud, ('skaal',), f'{HER}/{navn}.glb')


if __name__ == '__main__':
    kør({n: globals()[f'del_{n}'] for n in ('lys', 'kant', 'model')}, ('lys', 'kant', 'model'))
