# Det fælles for modellerne fra Blender (docs/erfaringer/blender.md): formerne, materialerne, rummet med lyset, bagningen og den
# pakkede .glb. Bruges af billeder/strom/lav_bord.py (Ørsteds bord) og billeder/kvante/lav_baenk.py (kvantebænken).
# Et script skriver:  sys.path.insert(0, <mappen billeder/>); import blender_faelles as F; from blender_faelles import *
# F.DETALJE = 0.5 giver den lette udgave til tabletten. --hurtig på kommandolinjen giver få samples.
import json
import math
import os
import struct
import sys
import tempfile
import time

import bpy
import bmesh
import numpy as np
import OpenEXR
from mathutils import Vector
from PIL import Image

HURTIG = '--hurtig' in sys.argv
TMP = tempfile.mkdtemp(prefix='blender-')
P = lambda x, y, z: (x, -z, y)  # appens koordinater (y op) til Blenders (z op)
DETALJE = 1.0  # 0.5 til tabletten: færre punkter rundt om og i de runde kanter

MESSING = (0.86, 0.63, 0.27)
STANG = (0.80, 0.86, 0.40)  # lodrette stænger: De spejler mest de mørke, varme vægge og blev orange med MESSING
KOBBER = (0.82, 0.36, 0.17)
STAAL = (0.66, 0.68, 0.71)
JERN = (0.50, 0.52, 0.56)


def rund(profil, trin=3):
    """En profil [(r, y, runding)] med runde hjørner."""
    ud = []
    n = len(profil)
    trin = trin if DETALJE == 1 else 2
    for i, p in enumerate(profil):
        r = p[2] if len(p) > 2 else 0
        if not r or i in (0, n - 1):
            ud.append((p[0], p[1]))
            continue
        a, b = np.array(profil[i - 1][:2]), np.array(profil[i + 1][:2])
        c = np.array(p[:2])
        da, db = a - c, b - c
        la, lb = np.linalg.norm(da), np.linalg.norm(db)
        r = min(r, la * 0.48, lb * 0.48)
        s, e = c + da / la * r, c + db / lb * r
        for k in range(trin + 1):
            t = k / trin
            ud.append(tuple((1 - t) ** 2 * s + 2 * t * (1 - t) * c + t * t * e))
    return ud


class Form:
    """Samler punkter og flader i appens koordinater. farve: tonen i hvert punkt (metallerne deler ét materiale)."""

    def __init__(self):
        self.v, self.f, self.uv, self.t = [], [], [], []

    def til(self, v, f, tone=(1, 1, 1), uv=None, lav=None):
        i0 = len(self.v)
        if lav:
            v = [lav(*p) for p in v]
        self.v += [tuple(p) for p in v]
        self.t += [tone] * len(v)
        self.uv += uv if uv else [(0, 0)] * len(v)
        self.f += [tuple(i0 + k for k in g) for g in f]
        return self

    def drejet(self, profil, n, pos=(0, 0, 0), akse='y', tone=(1, 1, 1), tand=None, uv=None, tag=lambda *p: p):
        """Et drejet stykke om en akse. tand(vinkel nr, profil nr) ændrer radius (rillerne på en skrue)."""
        v, f, u = [], [], []
        m = len(profil)
        n = max(10, 2 * round(n * max(DETALJE, 0 if not tand else 1 if n > 100 else 0.6) / 2))  # (kompassets riflede ring bliver bølget med færre)
        for j in range(n + (1 if uv else 0)):
            a = 2 * math.pi * j / n
            for i, (r, h) in enumerate(profil):
                rr = r + (tand(j, i) if tand else 0)
                c, s = rr * math.cos(a), rr * math.sin(a)
                p = {'y': (c, h, s), 'x': (h, c, s), 'z': (c, s, h)}[akse]
                v.append(tuple(np.add(tag(*p), pos)))
                u.append(uv(j / n, r, h) if uv else (0, 0))
        k = n + (1 if uv else 0)
        for j in range(n):
            for i in range(m - 1):
                a, b = j * m + i, ((j + 1) % k) * m + i
                g = [a, a + 1, b + 1, b]
                if profil[i][0] == 0:
                    g = [a, a + 1, b + 1]
                elif profil[i + 1][0] == 0:
                    g = [a, a + 1, b]
                f.append(tuple(g))
        return self.til(v, f, tone, u)

    def kasse(self, maal, pos, fas=0.04, trin=2, delt=(1, 1, 1), tone=(1, 1, 1), lav=None, uv=None):
        trin = trin if DETALJE == 1 else 1
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for w in bm.verts:
            w.co = [w.co[i] * maal[i] for i in range(3)]
        for akse in range(3):
            for k in range(1, delt[akse]):
                no = [0, 0, 0]
                no[akse] = 1
                co = [0, 0, 0]
                co[akse] = maal[akse] * (k / delt[akse] - 0.5)
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
        if fas:
            kant = [e for e in bm.edges if len(e.link_faces) == 2 and e.link_faces[0].normal.dot(e.link_faces[1].normal) < 0.5]
            bm.normal_update()
            kant = [e for e in bm.edges if len(e.link_faces) == 2 and e.link_faces[0].normal.dot(e.link_faces[1].normal) < 0.5]
            bmesh.ops.bevel(bm, geom=kant, offset=fas, segments=trin, profile=0.5, affect='EDGES', clamp_overlap=True)
        bm.verts.index_update()
        v = [tuple(np.add(w.co, pos)) for w in bm.verts]
        f = [tuple(w.index for w in g.verts) for g in bm.faces]
        bm.free()
        return self.til(v, f, tone, [uv(*p) for p in v] if uv else None, lav)

    def plade(self, omrids, tyk, pos, tone=(1, 1, 1), fas=0.02, lav=None):
        """En plade med et omrids i (z, y) og tykkelsen langs x (kontakterne)."""
        bm = bmesh.new()
        vs = [bm.verts.new((-tyk / 2, y, z)) for z, y in omrids]
        g = bm.faces.new(vs)
        ud = bmesh.ops.extrude_face_region(bm, geom=[g])
        for w in ud['geom']:
            if isinstance(w, bmesh.types.BMVert):
                w.co.x += tyk
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bm.normal_update()
        kant = [e for e in bm.edges if len(e.link_faces) == 2 and e.link_faces[0].normal.dot(e.link_faces[1].normal) < 0.4]
        bmesh.ops.bevel(bm, geom=kant, offset=fas, segments=1, profile=0.5, affect='EDGES', clamp_overlap=True)
        bm.verts.index_update()
        v = [tuple(np.add(w.co, pos)) for w in bm.verts]
        f = [tuple(w.index for w in g.verts) for g in bm.faces]
        bm.free()
        return self.til(v, f, tone, None, lav)

    def mesh(self, navn, mat, glat=40, ret=True):
        me = bpy.data.meshes.new(navn)
        me.from_pydata([P(*p) for p in self.v], [], self.f)
        if ret:
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
            bm.to_mesh(me)
            bm.free()
        elif sum((f.normal.dot(f.center - Vector((0, 0, -50) if f.center.z > 0.5 else (0, 0, 0)))) * f.area for f in me.polygons) < 0:
            me.flip_normals()  # (åbne flader: skiven og glasset vender op, papiret ud)
        lag = me.uv_layers.new(name='uv')
        for l in me.loops:
            lag.data[l.index].uv = self.uv[l.vertex_index]
        t = me.attributes.new('tone', 'FLOAT_COLOR', 'POINT')
        t.data.foreach_set('color', np.array([(*c, 1) for c in self.t], dtype=np.float32).ravel())
        me.shade_smooth()
        o = bpy.data.objects.new(navn, me)
        bpy.context.scene.collection.objects.link(o)
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        me.set_sharp_from_angle(angle=math.radians(glat))
        w = o.modifiers.new('normaler', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
        me.materials.append(mat)
        o.select_set(False)
        return o


def skrue(form, pos, akse='y', r=0.12, tone=MESSING):
    """En lille skrue med et rundt hoved."""
    form.drejet(rund([(0, 0.07), (r * 0.62, 0.065, 0.03), (r, 0.02, 0.03), (r, 0)]), 16, pos, akse, tone)


def rillet(form, r, h, pos, akse, tone=MESSING, n=28, dyb=0.018):
    """En fingerskrue med riller."""
    t = lambda j, i: (dyb if j % 2 else -dyb) if 2 <= i <= 5 else 0
    form.drejet([(0, 0), (r * 0.8, 0), (r * 0.94, h * 0.06), (r, h * 0.16), (r, h * 0.5), (r, h * 0.84), (r * 0.94, h * 0.94), (r * 0.8, h), (0, h)], n * 2, pos, akse, tone, t)


class Noder:
    """Små hjælpere, så træet kan skrives som regnestykker."""

    def __init__(self, navn):
        self.mat = bpy.data.materials.new(navn)
        self.mat.use_nodes = True
        self.t = self.mat.node_tree
        self.t.nodes.clear()
        self.ud = self.t.nodes.new('ShaderNodeOutputMaterial')

    def sæt(self, ind, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, ind)
        elif v is not None:
            ind.default_value = v

    def m(self, op, a, b=None, c=None, klem=False):
        n = self.t.nodes.new('ShaderNodeMath')
        n.operation = op
        n.use_clamp = klem
        for i, v in enumerate((a, b, c)):
            self.sæt(n.inputs[i], v)
        return n.outputs[0]

    def vek(self, x, y, z=0.0):
        n = self.t.nodes.new('ShaderNodeCombineXYZ')
        for i, v in enumerate((x, y, z)):
            self.sæt(n.inputs[i], v)
        return n.outputs[0]

    def støj(self, v, detalje=2.0, ru=0.5):
        n = self.t.nodes.new('ShaderNodeTexNoise')
        self.sæt(n.inputs['Vector'], v)
        n.inputs['Scale'].default_value = 1.0
        n.inputs['Detail'].default_value = detalje
        n.inputs['Roughness'].default_value = ru
        return n.outputs[0]

    def tilfældig(self, w):
        n = self.t.nodes.new('ShaderNodeTexWhiteNoise')
        n.noise_dimensions = '1D'
        self.sæt(n.inputs['W'], w)
        return n.outputs['Value']

    def trin(self, v, a, b):
        n = self.t.nodes.new('ShaderNodeMapRange')
        n.interpolation_type = 'SMOOTHSTEP'
        self.sæt(n.inputs['Value'], v)
        n.inputs['From Min'].default_value = a
        n.inputs['From Max'].default_value = b
        return n.outputs[0]

    def bland(self, k, a, b):
        n = self.t.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.clamp_factor = True
        self.sæt(n.inputs[0], k)
        self.sæt(n.inputs[6], (*a, 1) if isinstance(a, tuple) else a)
        self.sæt(n.inputs[7], (*b, 1) if isinstance(b, tuple) else b)
        return n.outputs[2]

    def gang(self, farve, k):
        n = self.t.nodes.new('ShaderNodeVectorMath')
        n.operation = 'SCALE'
        self.sæt(n.inputs[0], farve)
        self.sæt(n.inputs['Scale'], k)
        return n.outputs[0]

    def principled(self, **k):
        n = self.t.nodes.new('ShaderNodeBsdfPrincipled')
        for navn, v in k.items():
            self.sæt(n.inputs[navn.replace('_', ' ')], v)
        self.t.links.new(n.outputs[0], self.ud.inputs[0])
        return self.mat

    def lys(self, farve, styrke=1.0):
        n = self.t.nodes.new('ShaderNodeEmission')
        self.sæt(n.inputs[0], farve)
        self.sæt(n.inputs[1], styrke)
        self.t.links.new(n.outputs[0], self.ud.inputs[0])
        return self.mat


def metal(navn, ru):
    s = Noder(navn)
    t = s.t.nodes.new('ShaderNodeAttribute')
    t.attribute_name = 'tone'
    return s.principled(Base_Color=t.outputs[0], Metallic=1.0, Roughness=ru)


def lak(navn, ru, billede=None):
    s = Noder(navn)
    if billede:
        t = s.t.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(billede)
    else:
        t = s.t.nodes.new('ShaderNodeAttribute')
        t.attribute_name = 'tone'
    return s.principled(Base_Color=t.outputs[0], Roughness=ru)


def todelt(farve):
    """Et bord, der er hvidt for kameraet (så billedet kun viser lyset) og har sin egen farve for resten af lyset."""
    s = Noder('todelt')
    sti, bl = s.t.nodes.new('ShaderNodeLightPath'), s.t.nodes.new('ShaderNodeMixShader')
    for i, c in ((1, farve), (2, (1, 1, 1, 1))):
        a = s.t.nodes.new('ShaderNodeBsdfDiffuse')
        a.inputs[0].default_value = c
        s.t.links.new(a.outputs[0], bl.inputs[i])
    s.t.links.new(sti.outputs['Is Camera Ray'], bl.inputs[0])
    s.t.links.new(bl.outputs[0], s.ud.inputs[0])
    return s.mat


def sæt_rum(lampe, til_spejl=False, skala=1.0):
    """Et mørkt arbejdsværelse: et vindue med køligt aftenlys bag bordet, reoler og en varm lampe.
    til_spejl: det, metallet spejler. Der er loftet og en skærm til højre store, bløde lyskilder (som når man fotograferer messing),
    væggene er lysere, og pæren, vinduet og ilden er svagere, så blinkene ikke brænder ud.
    lampe: { pos, mod, vinkel, r (pærens radius: bløde skygger), styrke (som i js/kvante/lampe.js) }. skala: Rummet er lavet til et bord,
    der er 27 bredt. Er bordet mindre, gøres rummet lige så meget mindre."""
    lampe_pos, lampe_mod = lampe['pos'], lampe['mod']
    sc = bpy.context.scene
    ting = []

    def flade(navn, maal, pos, farve, lys=0):
        f = Form().kasse([q * skala for q in maal], [q * skala for q in pos], 0)
        s = Noder(navn)
        m = s.lys((*farve, 1), lys) if lys else s.principled(Base_Color=(*farve, 1), Roughness=0.8)
        o = f.mesh(navn, m)
        ting.append(o)
        return o
    w, h = 190, 105
    væg = (0.075, 0.058, 0.046)
    flade('gulv', (w, 1, w), (0, -58, 0), (0.05, 0.03, 0.02))
    flade('loft', (w, 1, w), (0, h - 20, 0), (0.12, 0.10, 0.085))
    if til_spejl:
        flade('loftlys', (120, 0.5, 90), (-6, h - 24, 6), (1.0, 0.89, 0.73), 0.75)
        flade('skaerm', (9, 62, 0.5), (52, 12, 62), (1.0, 0.92, 0.80), 2.2)
    for navn, maal, pos in (('bag', (w, 150, 1), (0, 20, -w / 2)), ('for', (w, 150, 1), (0, 20, w / 2)), ('v', (1, 150, w), (-w / 2, 20, 0)), ('h', (1, 150, w), (w / 2, 20, 0))):
        flade(navn, maal, pos, (1.0, 0.90, 0.72) if til_spejl else væg, 0.3 if til_spejl else 0)
    # Vinduet: seks ruder med sprosser, lidt til venstre for midten bag bordet
    vx, vy, vz = -34, 50, -w / 2 + 2
    for i in range(3):
        for j in range(2):
            y = vy + (i - 1) * 17.5
            flade(f'rude{i}{j}', (17, 15.5, 0.4), (vx + (j - 0.5) * 20, y, vz), (0.74, 0.86, 1.0) if til_spejl else (0.50 + 0.05 * i, 0.70 + 0.03 * i, 1.0), (3.4 + 0.7 * i) * (0.4 if til_spejl else 1))
    for x in (-21, 0, 21):
        flade('sprosse', (2.2, 56, 2), (vx + x, vy, vz + 1), (0.16, 0.10, 0.07))
    # Reoler med bøger til højre og bag kameraet
    tal = np.random.default_rng(4)
    for væg_x, retning in ((w / 2 - 5, 0), (-w / 2 + 5, 0)):
        for hylde in range(4):
            y = -8 + hylde * 21
            flade('hylde', (9, 1.4, 120), (væg_x, y, 10), (0.10, 0.055, 0.03))
            z = -48
            while z < 66:
                t, hh = 2.5 + tal.random() * 3.5, 12 + tal.random() * 6
                c = [(0.20, 0.03, 0.02), (0.05, 0.09, 0.06), (0.04, 0.06, 0.12), (0.22, 0.13, 0.05), (0.10, 0.05, 0.03)][tal.integers(5)]
                if tal.random() < 0.85:
                    flade('bog', (8, hh, t - 0.3), (væg_x, y + 0.7 + hh / 2, z + t / 2), c)
                z += t
    # Et stearinlys-varmt skær fra højre, så messingen får en varm kant
    flade('ild', (0.6, 16, 12), (w / 2 - 14, 8, -38), (1.0, 0.42, 0.13), 0.3 if til_spejl else 5.0)
    # Lampen: et spot med en pære, der har størrelse (bløde skygger). Styrken er uden afstandstab, som i js/kvante/lampe.js
    l = bpy.data.lights.new('lampe', 'SPOT')
    l.spot_size = 2 * lampe['vinkel']
    l.spot_blend = 1.0
    l.shadow_soft_size = lampe['r']
    l.color = (1.0, 0.69, 0.40)  # 0xffd9a8 lineært
    afst = math.dist(lampe_pos, lampe_mod)
    l.energy = lampe['styrke'] * 4 * math.pi * math.pi * afst * afst / math.pi
    lo = bpy.data.objects.new('lampe', l)
    lo.location = P(*lampe_pos)
    lo.rotation_euler = (Vector(P(*lampe_mod)) - Vector(P(*lampe_pos))).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(lo)
    if til_spejl:
        # Selve pæren og skærmen ses kun i spejlingen
        ret = (np.array(lampe_mod) - np.array(lampe_pos)) / afst
        bpy.ops.mesh.primitive_circle_add(radius=3.2 * skala, fill_type='NGON', location=P(*(np.array(lampe_pos) - ret * 0.5 * skala)), rotation=lo.rotation_euler, vertices=48)
        o = bpy.context.object
        o.data.materials.append(Noder('paere').lys((1.0, 0.86, 0.66, 1), 9.0))
        bpy.ops.mesh.primitive_cone_add(radius1=4.4 * skala, radius2=2.0 * skala, depth=4.5 * skala, end_fill_type='NOTHING', location=P(*(np.array(lampe_pos) - ret * 0.4 * skala)), rotation=lo.rotation_euler, vertices=48)
        bpy.context.object.data.materials.append(Noder('skaerm').principled(Base_Color=(0.02, 0.09, 0.05, 1), Roughness=0.3))
    v = bpy.data.worlds.new('w')
    sc.world = v
    v.use_nodes = True
    v.node_tree.nodes['Background'].inputs[0].default_value = (0.01, 0.012, 0.02, 1)
    return lo


def gengiv(navn, b, h, prøver, hop=4, alfa=False):
    """Tegner scenen til en EXR og giver den som tal (rækker oppefra)."""
    sc = bpy.context.scene
    r = sc.render
    r.engine = 'CYCLES'
    r.resolution_x, r.resolution_y, r.resolution_percentage = b, h, 100
    c = sc.cycles
    c.samples = max(8, prøver // 8) if HURTIG else prøver
    c.use_adaptive_sampling = False
    c.max_bounces = c.diffuse_bounces = c.glossy_bounces = hop
    c.caustics_reflective = True
    c.blur_glossy = 0.6
    c.sample_clamp_indirect = 6.0
    r.film_transparent = alfa
    r.image_settings.file_format = 'OPEN_EXR'
    r.image_settings.color_depth = '32'
    r.filepath = f'{TMP}/{navn}.exr'
    t = time.time()
    bpy.ops.render.render(write_still=True)
    d = OpenEXR.File(r.filepath).parts[0].channels
    ud = np.asarray(d['RGB' if 'RGB' in d else 'RGBA'].pixels, dtype=np.float32)[..., :3]
    print(f'  {navn}: {b}x{h}, {c.samples} samples, {time.time() - t:.0f} s', flush=True)
    return ud


def ovenfra(bredde, midt=(0, 0), højde=14.5):
    """Et kamera lige ned på bordet, så ét billede dækker præcis oversiden."""
    k = bpy.data.cameras.new('ned')
    k.type = 'ORTHO'
    k.ortho_scale = bredde
    k.clip_end = 60
    o = bpy.data.objects.new('ned', k)
    o.location = P(midt[0], højde, midt[1])
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o


def tom():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def gem(mappe, navn, a, kval, str_=None, små=None, uden_tab=False):
    """Gemmer et billede (0-1) som WebP i mappen, og en mindre udgave til tablet."""
    im = Image.fromarray(np.clip(np.round(a * 255), 0, 255).astype(np.uint8))

    def skalér(i, st):
        # Farven og alfa hver for sig: Ellers ganger Pillow farven med alfa, og den er væk, hvor alfa er 0 (skivens bogstaver)
        if i.mode != 'RGBA':
            return i.resize(st, Image.LANCZOS)
        ud = i.convert('RGB').resize(st, Image.LANCZOS)
        ud.putalpha(i.getchannel('A').resize(st, Image.LANCZOS))
        return ud
    if str_:
        im = skalér(im, str_)
    for ende, i in (('', im), ('-lille', skalér(im, små) if små else None)):
        if i:
            i.save(f'{mappe}/{navn}{ende}.webp', quality=kval, method=6, lossless=uden_tab, exact=True, alpha_quality=70)
            print(f'  {navn}{ende}.webp: {i.size}, {os.path.getsize(f"{mappe}/{navn}{ende}.webp") / 1024:.0f} KB')


def udjævn(a, s):
    """En blød udjævning af støjen fra få samples."""
    from numpy.lib.stride_tricks import sliding_window_view as vindue
    n = int(3 * s + 0.5)
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / s) ** 2)
    k /= k.sum()
    for akse in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[akse] = (n, n)
        a = np.tensordot(vindue(np.pad(a, pad, mode='edge'), 2 * n + 1, axis=akse), k, axes=([-1], [0]))
    return a


LYS_MAKS = 0.4  # lysets tal er delt med det (js/blender/bagt.js ganger det på igen)


def lampe_farve():
    """Lampens farve, så gennemsnittet af de tre farver er 1 (som D)."""
    c = np.array([1.0, 0.69, 0.40])
    return tuple(c / c.mean())


def bag_punkter(o, slags, prøver, **k):
    """Bager til et tal i hvert punkt af formen og giver tallene (n × 3)."""
    sc = bpy.context.scene
    me = o.data
    if 'bag' not in me.attributes:
        me.attributes.new('bag', 'FLOAT_COLOR', 'POINT')
    me.color_attributes.active_color_name = 'bag'
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = max(8, prøver // 8) if HURTIG else prøver
    sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 4
    sc.render.bake.target = 'VERTEX_COLORS'
    for q in bpy.context.selected_objects:
        q.select_set(False)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type=slags, **k)
    ud = np.zeros(len(me.vertices) * 4, np.float32)
    me.attributes['bag'].data.foreach_get('color', ud)
    return ud.reshape(-1, 4)[:, :3]


def pak(fil):
    """Gør filen mindre: stederne og normalerne i 16 bit (KHR_mesh_quantization, som i lav_curiosity.py), punkternes tal i 8 bit."""
    d = open(fil, 'rb').read()
    før = len(d)
    n = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + n])
    b = d[20 + n + 8:]
    TYPE = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
    ANTAL = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

    def læs(i):
        a = j['accessors'][i]
        v = j['bufferViews'][a['bufferView']]
        s = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        k = ANTAL[a['type']]
        x = np.frombuffer(b, TYPE[a['componentType']], a['count'] * k, s).reshape(-1, k)
        return x / 65535 if a.get('normalized') and a['componentType'] == 5123 else x
    data, views, acc = b'', [], []

    def skriv(x, ct, typ, norm=False, mål=None, grænser=False):
        nonlocal data
        rå = x.tobytes()
        trin = x.itemsize * (x.shape[1] if x.ndim > 1 else 1)
        views.append({'buffer': 0, 'byteOffset': len(data), 'byteLength': len(rå), **({'byteStride': trin} if mål == 34962 else {}), 'target': mål})
        a = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(x), 'type': typ, **({'normalized': True} if norm else {})}
        if grænser:
            a['min'], a['max'] = [float(q) for q in x.min(0)[:3]], [float(q) for q in x.max(0)[:3]]
        acc.append(a)
        data += rå + b'\0' * (-len(rå) % 4)
        return len(acc) - 1
    trekanter = punkter = 0
    for node in j['nodes']:
        p = j['meshes'][node['mesh']]['primitives'][0]
        A = p['attributes']
        pos = læs(A['POSITION']).astype(np.float64)
        midt = (pos.min(0) + pos.max(0)) / 2
        sk = float(np.abs(pos - midt).max())
        ny = {}
        q = np.zeros((len(pos), 4), np.int16)
        q[:, :3] = np.round((pos - midt) / sk * 32767)
        ny['POSITION'] = skriv(q, 5122, 'VEC3', True, 34962)
        acc[-1]['min'], acc[-1]['max'] = [int(w) for w in q[:, :3].min(0)], [int(w) for w in q[:, :3].max(0)]
        node['translation'] = [float(w) for w in midt]
        node['scale'] = [sk] * 3
        nn = np.zeros((len(pos), 4), np.int8)
        nn[:, :3] = np.round(læs(A['NORMAL']) * 127)
        ny['NORMAL'] = skriv(nn, 5120, 'VEC3', True, 34962)
        if 'TEXCOORD_0' in A:
            ny['TEXCOORD_0'] = skriv(np.round(np.clip(læs(A['TEXCOORD_0']), 0, 1) * 65535).astype(np.uint16), 5123, 'VEC2', True, 34962)
        if 'COLOR_0' in A:
            ny['COLOR_0'] = skriv(np.round(np.clip(læs(A['COLOR_0']), 0, 1) * 255).astype(np.uint8), 5121, 'VEC4', True, 34962)
        ix = læs(p['indices']).ravel()
        trekanter += len(ix) // 3
        punkter += len(pos)
        p['indices'] = skriv(ix.astype(np.uint16) if len(pos) < 65536 else ix.astype(np.uint32), 5123 if len(pos) < 65536 else 5125, 'SCALAR', mål=34963)
        p['attributes'] = ny
    j['accessors'], j['bufferViews'], j['buffers'] = acc, views, [{'byteLength': len(data)}]
    for navn in ('extensionsUsed', 'extensionsRequired'):
        j[navn] = ['KHR_mesh_quantization']
    t = json.dumps(j, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    with open(fil, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(t) + 8 + len(data)))
        f.write(struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(data), b'BIN\0') + data)
    print(f'  {os.path.basename(fil)}: {len(j["nodes"])} dele, {punkter} punkter, {trekanter} trekanter, {før / 1024:.0f} → {os.path.getsize(fil) / 1024:.0f} KB')


def punkt_tone(o):
    """Tonen i hvert punkt (farven, som materialet ganges med)."""
    t = np.zeros(len(o.data.vertices) * 4, np.float32)
    o.data.attributes['tone'].data.foreach_get('color', t)
    return t.reshape(-1, 4)[:, :3]


def gem_glb(O, ud, med_uv, fil):
    """Gemmer kun formerne (materialerne laves i browseren), med tallene i ud som COLOR_0. med_uv: de dele, der har et billede."""
    for navn, o in O.items():
        o.hide_render = False
        o.location = (0, 0, 0)
        o.rotation_euler = (0, 0, 0)
        me = o.data
        for a in ('bag', 'tone'):
            if a in me.attributes:
                me.attributes.remove(me.attributes[a])
        if navn in ud:
            c = me.attributes.new('punkt', 'FLOAT_COLOR', 'POINT')
            c.data.foreach_set('color', ud[navn].astype(np.float32).ravel())
            me.color_attributes.active_color_name = 'punkt'
            me.color_attributes.render_color_index = 0
        if navn not in med_uv:
            me.uv_layers.remove(me.uv_layers[0])
    for q in list(bpy.context.scene.objects):
        q.select_set(q in O.values())
    bpy.ops.export_scene.gltf(filepath=fil, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_skins=False, export_morph=False)
    pak(fil)


def kør(dele, alt):
    """Kommandolinjen: delene efter navn (del_<navn> i scriptet), eller 'alt'."""
    valgt = [a for a in sys.argv[1:] if a in dele] or (list(alt) if 'alt' in sys.argv else [])
    if not valgt:
        sys.exit(f'Brug: {os.path.basename(sys.argv[0])} alt | {" ".join(dele)} [--hurtig]')
    t0 = time.time()
    for navn in valgt:
        t = time.time()
        print(navn, flush=True)
        dele[navn]()
        print(f'{navn}: {time.time() - t:.0f} s', flush=True)
    print(f'i alt: {time.time() - t0:.0f} s')
