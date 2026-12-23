# Bordet i Strøm og magneter fra Blender (docs/plan-grafisk-loeft.md, "Dommen"): bygger bordet, kompasset, stativerne, batteriet, afbryderen
# og elektromagnetens stativ og søm med afrundede kanter, laver træet, bager lyset og gemmer det hele til js/strom/bord-blender.js.
# Alt er lavet her: ingen færdige modeller, billeder eller teksturer.
#
# Brug (Blender som Python-pakke, uden for repoet, ca. 1,1 GB):
#   python3.13 -m venv <mappe>/bl && <mappe>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow
#   <mappe>/bl/bin/python lav_bord.py alt                  (alt i fuld kvalitet, ca. 12 minutter på fire kerner)
#   <mappe>/bl/bin/python lav_bord.py model lys --hurtig   (få samples, til formen er rigtig)
#   <mappe>/bl/bin/python lav_bord.py kig --ud /tmp/kig.png (et billede fra Blender til at sammenligne med)
# Dele: tegn (skiven og batteriets papir), trae (bordets farve og overflade), lys (bordets bagte lys), rum (det, messingen spejler),
# model (formerne med lys i hvert punkt), kig.
#
# Målene er de samme som i js/strom/bord.js, kilde.js og elektromagnet.js: 1 er 1 cm, x mod højre, y op, z mod kameraet. Blender har z op, så P() bytter om.
#
# Sådan er lyset delt, så det, der bevæger sig, ikke får dobbelte skygger:
# - Lampens direkte lys regner browseren selv. Skyggen fra det, der står stille, er bagt som et tal (0 skygge, 1 lys), der ganges på.
#   Batteriet og stativerne har hver sit lag, så deres bagte skygge kan tones væk, når de løfter sig.
# - Alt andet lys (rummets, og det, der kastes tilbage fra træ og messing) er bagt som en farve på bordet, skiven og soklerne.
# - Ting, der bevæger sig eller er af metal, får kun bagt, hvor meget af rummet de kan "se" (AO). Det passer også, når batteriet er vendt.
import math
import os
import sys
import tempfile
import time

import bpy
import bmesh
import numpy as np
import OpenEXR
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HER = os.path.dirname(os.path.abspath(__file__))
HURTIG = '--hurtig' in sys.argv
TMP = tempfile.mkdtemp(prefix='bord-')
FONT = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'

# ---------- Mål (js/strom/bord.js og kilde.js) ----------
BORD = (27.0, 0.9, 19.0)  # bredde, tykkelse, dybde. Oversiden er y = 0, midten z = 1
BORD_Z = 1.0
Z = -1.0  # kompassets og ledningens plads
STATIV_X = 7.0
STATIV_Z = -0.42  # stangen står lidt bag ledningen
KLEMME_Y = 3.25  # NÅL.y + AFSTAND
BATTERI = (-3.6, 1.15, 4.7)
KONTAKT = ((2.7, 0.75, 4.7), (5.3, 0.75, 4.7))
ARM = (2.7, 0.85, 4.7)
AABEN = 0.72  # armens vinkel, når der er slukket
LAMPE = (-8.0, 17.0, 9.0)
LAMPE_MOD = (0.4, 0.0, 0.8)
LAMPE_VINKEL = 0.62
LAMPE_R = 1.9  # pærens radius: gør skyggerne bløde, mest langt fra tingen
PLANKER = 4
EL_STANG = (3.7, -2.0)  # elektromagnetens stativ (x, z), js/strom/elektromagnet.js
EL_SPIDS = 6.4  # sømmets spids over bordet

P = lambda x, y, z: (x, -z, y)
DETALJE = 1.0  # 0.5 til tabletten (bord-lille.glb): færre punkter rundt om og i de runde kanter

MESSING = (0.86, 0.63, 0.27)
STANG = (0.80, 0.86, 0.40)  # stativernes stænger: En lodret stang spejler mest de mørke, varme vægge og blev orange med MESSING
KOBBER = (0.82, 0.36, 0.17)
STAAL = (0.66, 0.68, 0.71)
JERN = (0.50, 0.52, 0.56)


# ---------- Former ----------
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


# ---------- Materialerne i Blender (til det bagte lys og "kig") ----------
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


def træ(navn, vis='træ', lys=(0.205, 0.092, 0.037), mørk=(0.040, 0.0155, 0.0068), planker=True):
    """Valnød: årringe skåret på langs (bølger og buer), fine fibre, porer og planker med tynde fuger.
    vis: 'træ' (hele materialet), 'farve' eller 'flade' (rød: højde, grøn: hvor ru)."""
    s = Noder(navn)
    m = s.m
    geo = s.t.nodes.new('ShaderNodeNewGeometry')
    dele = s.t.nodes.new('ShaderNodeSeparateXYZ')
    s.t.links.new(geo.outputs['Position'], dele.inputs[0])
    x, y = dele.outputs[0], dele.outputs[1]
    bred = BORD[2] / PLANKER
    # Plankens nummer og stedet på tværs af den (−0,5 til 0,5 gange bredden)
    op = m('DIVIDE', m('ADD', y, BORD[2] / 2 + BORD_Z), bred)
    nr = m('FLOOR', op) if planker else 3.0
    tvær = m('MULTIPLY', m('SUBTRACT', m('FRACT', op), 0.5), bred) if planker else y
    r = [s.tilfældig(m('ADD', m('MULTIPLY', nr, 7.13), 1.7 + 3.1 * i)) for i in range(5)]
    u = m('ADD', x, m('MULTIPLY', r[0], 90.0))
    v = m('ADD', tvær, m('MULTIPLY', m('SUBTRACT', r[1], 0.5), 4.2))
    # Årringene: afstanden til træets midte. Midten ligger skiftevis dybere og højere, så der kommer buer
    b1 = m('SUBTRACT', s.støj(s.vek(m('MULTIPLY', u, 0.055), m('MULTIPLY', v, 0.16), m('MULTIPLY', r[2], 40.0)), 2.0), 0.5)
    b2 = m('SUBTRACT', s.støj(s.vek(m('MULTIPLY', u, 0.16), m('MULTIPLY', v, 0.55), m('MULTIPLY', r[3], 40.0)), 3.0), 0.5)
    dyb = m('ADD', m('ADD', 0.9, m('MULTIPLY', r[2], 1.6)), m('MULTIPLY', b1, 5.2))
    v2 = m('ADD', v, m('MULTIPLY', b2, 0.75))
    # To knaster: ringene bøjer uden om dem
    knast = None
    for kx, kz, st in ((9.6, 7.9, 0.62), (-10.4, -4.6, 0.45)):
        dx, dy = m('SUBTRACT', x, kx), m('MULTIPLY', m('SUBTRACT', y, -kz), 1.7)
        d = m('SQRT', m('ADD', m('MULTIPLY', m('MULTIPLY', dx, dx), 0.62), m('MULTIPLY', dy, dy)))
        g = m('EXPONENT', m('MULTIPLY', m('DIVIDE', d, st), -1.0))
        knast = g if knast is None else m('ADD', knast, g)
    if not planker:
        knast = m('MULTIPLY', knast, 0.0)
    afst = m('ADD', m('SQRT', m('ADD', m('MULTIPLY', v2, v2), m('MULTIPLY', dyb, dyb))), m('MULTIPLY', knast, 1.5))
    f = m('FRACT', m('ADD', m('MULTIPLY', afst, 3.4), m('MULTIPLY', b2, 0.5)))
    ring = m('MULTIPLY', m('POWER', f, 2.4), m('SUBTRACT', 1.0, s.trin(f, 0.86, 1.0)))
    # Fibre og porer: støj trukket ud langs træet
    fib = s.støj(s.vek(m('MULTIPLY', u, 0.8), m('MULTIPLY', v2, 26.0), 3.0), 3.0, 0.6)
    fin = s.støj(s.vek(m('MULTIPLY', u, 2.2), m('MULTIPLY', v2, 74.0), 9.0), 2.0)
    pore = m('MULTIPLY', s.trin(s.støj(s.vek(m('MULTIPLY', u, 2.6), m('MULTIPLY', v2, 52.0), 17.0), 1.0), 0.62, 0.70), m('SUBTRACT', 1.0, m('MULTIPLY', ring, 0.6)))
    plet = s.støj(s.vek(m('MULTIPLY', u, 0.10), m('MULTIPLY', v, 0.35), 5.0), 2.0)
    k = m('ADD', m('ADD', m('MULTIPLY', ring, 0.62), m('MULTIPLY', m('SUBTRACT', fib, 0.5), 0.85)), m('ADD', m('MULTIPLY', m('SUBTRACT', fin, 0.5), 0.45), 0.24))
    k = m('ADD', k, m('MULTIPLY', knast, 0.7), klem=True)
    farve = s.bland(k, lys, mørk)
    farve = s.gang(farve, m('MULTIPLY', m('ADD', 0.72, m('MULTIPLY', r[4], 0.5)), m('ADD', 0.62, m('MULTIPLY', plet, 0.76))))
    farve = s.bland(m('MULTIPLY', pore, 0.62), farve, (0.012, 0.0048, 0.0022))
    if planker:
        kant = m('SUBTRACT', bred / 2, m('ABSOLUTE', tvær))
        fuge = m('SUBTRACT', 1.0, s.trin(kant, 0.012, 0.045))
        fas = m('SUBTRACT', 1.0, s.trin(kant, 0.02, 0.11))
        farve = s.bland(m('MULTIPLY', fuge, 0.93), farve, (0.0035, 0.0016, 0.0009))
    else:
        fuge = fas = 0.0
    højde = m('SUBTRACT', m('ADD', m('MULTIPLY', fib, 0.35), m('ADD', m('MULTIPLY', ring, 0.16), 0.45)), m('ADD', m('MULTIPLY', pore, 0.4), m('MULTIPLY', fas, 0.45)))
    slid = s.støj(s.vek(m('MULTIPLY', x, 0.22), m('MULTIPLY', y, 0.3), 31.0), 4.0, 0.62)
    ru = m('ADD', m('ADD', 0.30, m('MULTIPLY', slid, 0.26)), m('ADD', m('MULTIPLY', pore, 0.25), m('ADD', m('MULTIPLY', fuge, 0.4), m('MULTIPLY', fib, 0.10))), klem=True)
    if vis == 'farve':
        return s.lys(farve)
    if vis == 'flade':
        return s.lys(s.vek(højde, ru, 0.0))
    return s.principled(Base_Color=farve, Roughness=ru)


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


# ---------- Delene ----------
def stang(form, x, z, top):
    """Den lodrette stang i et stativ får tonen STANG (foden og knoppen bliver MESSING)."""
    form.t = [STANG if 0.65 < p[1] < top and math.hypot(p[0] - x, p[2] - z) < 0.18 else t for p, t in zip(form.v, form.t)]


def sokkel(form, x, bredde, uv):
    """En sokkel af mahogni med to trin og runde kanter (batteriets og afbryderens)."""
    dyb, z = 2.2, BATTERI[2]
    h = 0.36 if bredde < 5 else 0.3
    n = max(6, round(bredde * 3.2))
    form.kasse((bredde, h * 0.55, dyb), (x, h * 0.275, z), 0.05, 2, (n, 1, 7), uv=uv)
    form.kasse((bredde - 0.3, h * 0.55, dyb - 0.3), (x, h * 0.725, z), 0.06, 2, (n, 1, 7), uv=uv)


def lav_dele():
    M = {
        'trae': træ('trae'),
        'mahogni': træ('mahogni', lys=(0.16, 0.048, 0.020), mørk=(0.045, 0.012, 0.006), planker=False),
        'metal': metal('metal', 0.24),
        'lak': lak('lak', 0.28),
        'skive': lak('skive', 0.45, f'{HER}/skive.png'),
        'etiket': lak('etiket', 0.42, f'{HER}/batteri.png'),
    }
    O = {}
    # Bordet: én plade. Siderne bruger kanten af oversidens billede (spejlet ind)
    b, h, d = BORD

    def bord_uv(x, y, z):
        ned = max(0.0, -y)
        ux = b / 2 - abs(x)
        uz = d / 2 - abs(z - BORD_Z)
        if uz < 0.13 and ned > 0:
            z = BORD_Z + math.copysign(d / 2 - 0.02 - ned, z - BORD_Z)
        elif ux < 0.13 and ned > 0:
            x = math.copysign(b / 2 - 0.02 - ned, x)
        return (x / b + 0.5, 0.5 - (z - BORD_Z) / d)
    O['bord'] = Form().kasse(BORD, (0, -h / 2, BORD_Z), 0.10, 3, (2, 1, 2), uv=bord_uv).mesh('bord', M['trae'])

    # Det faste metal: kompassets hus. Kontakterne og skruerne er for sig, for elektromagneten har de samme
    fm = Form()
    k = (0, 0, Z)
    hus = rund([(3.3, 0), (3.5, 0.0, 0.03), (3.5, 0.2, 0.05), (3.32, 0.3, 0.05), (3.2, 0.48, 0.1), (3.2, 0.84, 0.06), (3.36, 0.92, 0.05), (3.36, 0.99, 0.02), (3.27, 1.02)], 3)
    fm.drejet(hus, 112, k, 'y', MESSING)
    # Den riflede ring øverst
    ring = [(3.27, 1.02), (3.40, 1.035), (3.44, 1.07), (3.44, 1.21), (3.40, 1.245), (3.33, 1.26)]
    fm.drejet(ring, 288, k, 'y', MESSING, lambda j, i: (0.0, -0.035)[j % 2] if 1 <= i <= 4 else 0)
    top = rund([(3.33, 1.26), (3.31, 1.37, 0.05), (3.06, 1.40, 0.04), (3.02, 1.30, 0.03), (3.0, 0.92, 0.03), (2.84, 0.71)], 3)
    fm.drejet(top, 112, k, 'y', MESSING)
    fm.drejet(rund([(0.36, 0.7), (0.34, 0.76, 0.03), (0.12, 0.8, 0.06), (0.07, 1.02), (0.0, 1.2)]), 24, k, 'y', MESSING)
    O['fast_metal'] = fm.mesh('fast_metal', M['metal'])
    fm = Form()
    bx, by, bz = BATTERI
    for s in (-1, 1):
        # Fjedrende kontakter af kobber om batteriets ender, en møtrik til ledningen og en skrue i soklen
        bue = [(0.46 * math.cos(a), 1.28 + 0.52 * math.sin(a)) for a in np.linspace(0, math.pi, 13)]
        fm.plade([(0.5, 0.28), (0.5, 1.0)] + bue + [(-0.5, 1.0), (-0.5, 0.28)], 0.1, (bx + s * 2.97, 0, bz), KOBBER)
        fm.kasse((0.42, 0.06, 1.0), (bx + s * 2.76, 0.325, bz), 0.02, 1, tone=KOBBER)
        rillet(fm, 0.27, 0.2 * s, (bx + s * 3.02, 0.95, bz), 'x', MESSING, 14)
        for z in (-0.72, 0.72):
            skrue(fm, (bx + s * 2.72, 0.3, bz + z), 'y', 0.11)
    for i, (x, y, z) in enumerate(KONTAKT):
        # Afbryderens kæber. Den frie åbner sig lidt opad, så armen glider ned i den
        fm.kasse((0.78, 0.07, 0.86), (x, 0.39, z), 0.025, 1, tone=KOBBER)
        for s in (-1, 1):
            bue = [(0.21 * math.cos(a), 0.9 + 0.19 * math.sin(a)) for a in np.linspace(0, math.pi, 11)]
            ud = (lambda px, py, pz, s=s, x=x, z=z: (px, py, pz + s * 0.16 * max(0.0, py - 0.86))) if i else None
            # (omridset ligger i (z, y) med tykkelsen langs x, så det drejes en kvart omgang)
            drej = lambda px, py, pz, x=x, z=z, s=s, ud=ud: (ud or (lambda *p: p))(x + pz, py, z + s * 0.2 + px)
            fm.plade([(0.21, 0.36), (0.21, 0.9)] + bue[1:-1] + [(-0.21, 0.9), (-0.21, 0.36)], 0.09, (0, 0, 0), KOBBER, 0.018, drej)
        s = -1 if i == 0 else 1
        rillet(fm, 0.24, 0.22, (x + s * 0.52, 0.42, z), 'y', MESSING, 14)
        for zz in (-0.78, 0.78):
            skrue(fm, (x + s * 0.55, 0.36, z + zz), 'y', 0.11)
    for s in (-1, 1):
        skrue(fm, (KONTAKT[0][0], ARM[1], KONTAKT[0][2] + s * 0.24), 'z' if s > 0 else 'z', 0.13, STAAL)
    fm.drejet(rund([(0, -0.34), (0.1, -0.33, 0.03), (0.1, 0.33, 0.03), (0, 0.34)]), 14, (KONTAKT[0][0], ARM[1], KONTAKT[0][2]), 'z', STAAL)
    O['kilde_metal'] = fm.mesh('kilde_metal', M['metal'])

    # Soklerne bruger bordets træ (en anden planke), farvet mørkere og rødere i browseren
    sokkel_uv = lambda x, y, z: (((x + 4.2) / b + 0.5) % 1.0, 0.5 - (z - BATTERI[2] + 3.375 - BORD_Z + (y if z > BATTERI[2] else -y) * 0.8) / d)
    ft = Form()
    sokkel(ft, bx, 6.2, sokkel_uv)
    sokkel(ft, 4.0, 4.6, sokkel_uv)
    O['fast_trae'] = ft.mesh('fast_trae', M['mahogni'])

    # Skiven: et net, der er tæt ved kanten, så skyggen fra husets kant kan stå i punkterne
    rr = [0.0, 0.18, 0.36, 0.6, 0.9, 1.2, 1.5, 1.75, 1.95, 2.1, 2.2, 2.3, 2.38, 2.46, 2.54, 2.61, 2.68, 2.74, 2.8, 2.86]
    sk = Form().drejet([(r, 0.7) for r in rr], 128, k, 'y')
    sk.uv = [(x / 5.8 + 0.5, 0.5 - (z - Z) / 5.8) for x, y, z in sk.v]
    O['skive'] = sk.mesh('skive', M['skive'], ret=False)
    gl = Form().drejet([(0.0, 1.62)] + [(3.04 * t, 1.33 + 0.29 * (1 - t * t)) for t in np.linspace(0.12, 1, 12)], 64, k, 'y')
    O['glas'] = gl.mesh('glas', M['lak'], ret=False)

    # Et stativ: drejet fod, stang og knop. Står om (0, 0, 0), og browseren stiller to af dem op
    st = Form()
    sp = (0, 0, STATIV_Z)
    st.drejet(rund([(0.9, 0), (1.12, 0, 0.03), (1.12, 0.13, 0.05), (1.0, 0.18, 0.04), (0.92, 0.27, 0.1), (0.5, 0.36, 0.16), (0.3, 0.5, 0.06), (0.36, 0.56, 0.03), (0.36, 0.64, 0.03), (0.17, 0.7, 0.03), (0.17, 1.5), (0.17, 3.0), (0.17, 5.0), (0.17, 6.4, 0.02), (0.27, 6.47, 0.03), (0.27, 6.55, 0.03), (0.13, 6.6, 0.03)], 3)
              + [(0.3 * math.cos(a), 6.86 + 0.3 * math.sin(a)) for a in np.linspace(-1.05, 1.18, 11)] + [(0.09, 7.17), (0.06, 7.24), (0, 7.26)], 40, sp, 'y', MESSING)
    stang(st, 0, STATIV_Z, 6.45)
    O['stativ'] = st.mesh('stativ', M['metal'])
    kl = Form()
    kl.kasse((0.52, 0.52, 0.96), (0, 0, -0.2), 0.06, 2, tone=MESSING)
    kl.drejet([(0.075, -0.95), (0.075, -0.66)], 12, (0, 0, 0), 'z', STAAL)
    rillet(kl, 0.23, 0.24, (0, 0, -1.17), 'z', MESSING, 14)
    skrue(kl, (0, 0.26, 0.0), 'y', 0.12, STAAL)
    O['klemme'] = kl.mesh('klemme', M['metal'])

    # Batteriet om (0, 0, 0): papiret, og ender af stål med en kant
    papir = Form().drejet([(0.845, -2.5), (0.85, -2.46), (0.85, -1.2), (0.85, 0.2), (0.85, 1.6), (0.85, 2.26), (0.845, 2.3)], 56, akse='x', uv=lambda a, r, h: (a * 1.0, (h + 2.5) / 4.8))
    O['batteri_papir'] = papir.mesh('batteri_papir', M['etiket'], ret=False)
    bm_ = Form()
    bm_.drejet(rund([(0.84, 2.3), (0.86, 2.33, 0.02), (0.86, 2.4, 0.03), (0.78, 2.46, 0.04), (0.7, 2.42, 0.03), (0.38, 2.42, 0.03), (0.33, 2.5, 0.03), (0.3, 2.74, 0.05), (0, 2.78)]), 48, akse='x', tone=STAAL)
    bm_.drejet(rund([(0, -2.58), (0.6, -2.57, 0.03), (0.66, -2.62, 0.02), (0.78, -2.65, 0.04), (0.86, -2.58, 0.04), (0.86, -2.52, 0.02), (0.84, -2.5)]), 48, akse='x', tone=STAAL)
    O['batteri_metal'] = bm_.mesh('batteri_metal', M['metal'])

    # Armen om hængslet (0, 0, 0), langs x
    am = Form()
    am.kasse((2.95, 0.3, 0.13), (1.42, 0, 0), 0.025, 1, tone=KOBBER)
    am.drejet([(0, -0.066), (0.19, -0.066), (0.2, -0.05), (0.2, 0.05), (0.19, 0.066), (0, 0.066)], 24, akse='z', tone=KOBBER)
    am.drejet(rund([(0.1, 2.78), (0.22, 2.8, 0.02), (0.24, 2.9, 0.03), (0.2, 2.98, 0.02), (0.2, 3.04)]), 24, akse='x', tone=MESSING)
    O['arm_metal'] = am.mesh('arm_metal', M['metal'])
    hå = Form().drejet(rund([(0.19, 3.0), (0.25, 3.03, 0.03), (0.3, 3.3, 0.15), (0.235, 3.72, 0.2), (0.24, 3.85, 0.1), (0.33, 4.12, 0.18), (0.25, 4.38, 0.12), (0, 4.42)], 4), 28, akse='x', tone=(0.44, 0.018, 0.012))
    O['arm_lak'] = hå.mesh('arm_lak', M['lak'])

    # Nålen om (0, 0, 0): to spidser med en ryg, rød mod nord (+x), og et nav af messing med en rød sten
    ns = Form()
    for s, tone in ((1, (0.72, 0.012, 0.016)), (-1, (0.80, 0.83, 0.88))):
        t = np.linspace(0, 1, 9)
        halv = [0.33 * (1 - q) ** 0.92 + 0.004 for q in t]
        v, f = [], []
        for q, w in zip(t, halv):
            y = 0.075 * (1 - 0.75 * q)
            v += [(s * 2.6 * q, 0.012, -w), (s * 2.6 * q, y + 0.01, 0), (s * 2.6 * q, 0.012, w), (s * 2.6 * q, -0.022, 0)]
        for i in range(len(t) - 1):
            for j in range(4):
                a, c = i * 4 + j, i * 4 + (j + 1) % 4
                f.append((a, c, c + 4, a + 4))
        f.append((32, 33, 34, 35))
        ns.til(v, f, tone)
    O['naal_lak'] = ns.mesh('naal_lak', M['lak'], glat=12)
    nm = Form().drejet(rund([(0.2, -0.06), (0.27, -0.05, 0.02), (0.29, 0.06, 0.03), (0.2, 0.13, 0.04), (0.12, 0.15, 0.02), (0.1, 0.19, 0.03), (0, 0.2)]), 28, tone=MESSING)
    O['naal_metal'] = nm.mesh('naal_metal', M['metal'])

    # Elektromagnetens stativ (står på sin plads): fod, stang, knop, armen hen over sømmet og holderen med en fingerskrue
    ex, ez = EL_STANG
    es = Form()
    es.drejet(rund([(0.95, 0), (1.2, 0, 0.03), (1.2, 0.13, 0.05), (1.07, 0.18, 0.04), (0.98, 0.27, 0.1), (0.52, 0.36, 0.16), (0.3, 0.52, 0.06), (0.37, 0.58, 0.03), (0.37, 0.67, 0.03), (0.17, 0.74, 0.03), (0.17, 3.0), (0.17, 6.0), (0.17, 9.0), (0.17, 12.55, 0.02), (0.31, 12.62, 0.04), (0.31, 13.38, 0.04), (0.17, 13.44, 0.03), (0.17, 13.5, 0.03)], 3)
              + [(0.3 * math.cos(a), 13.76 + 0.3 * math.sin(a)) for a in np.linspace(-0.95, 1.18, 11)] + [(0.09, 14.07), (0.06, 14.14), (0, 14.16)], 40, (ex, 0, ez), 'y', MESSING)
    stang(es, ex, ez, 12.6)
    l = math.hypot(ex, ez - Z)
    ux, uz = -ex / l, (Z - ez) / l
    tag = lambda h, c, s: (h * ux - s * uz, c, h * uz + s * ux)
    es.drejet([(0.14, 0.2), (0.14, l * 0.5), (0.14, l - 0.3)], 24, (ex, 13, ez), 'x', MESSING, tag=tag)
    rillet(es, 0.24, 0.24, (ex, 13, ez + 0.3), 'z', MESSING, 14)
    es.drejet(rund([(0.3, 12.67), (0.5, 12.68, 0.03), (0.5, 12.86, 0.05), (0.44, 12.92, 0.03), (0.44, 13.1, 0.03), (0.5, 13.16, 0.05), (0.5, 13.24, 0.04), (0.2, 13.3, 0.05), (0, 13.31)]), 36, (0, 0, Z), 'y', MESSING)
    O['el_stativ'] = es.mesh('el_stativ', M['metal'])
    # Sømmet: hovedet med en fas, skaftet og spidsen (den samme som i elektromagnet.js, for clipsene hænger på den)
    y = EL_SPIDS
    so = Form().drejet(rund([(0, y), (0.05, y + 0.005, 0.01), (0.07, y + 0.04, 0.02), (0.36, y + 0.95, 0.05), (0.36, 9.5), (0.36, 12.4, 0.04), (0.74, 12.43, 0.03), (0.82, 12.5, 0.04), (0.82, 12.62, 0.05), (0.7, 12.68, 0.03), (0, 12.69)]), 40, (0, 0, Z), 'y', JERN)
    O['el_soem'] = so.mesh('el_soem', M['metal'])
    return O


def stil(O):
    """Stiller de bevægelige dele, som de står fra start (slukket), til det bagte lys. Giver kopierne tilbage."""
    ekstra = []

    def kopi(navn, pos, drej=0):
        o = O[navn].copy()
        bpy.context.scene.collection.objects.link(o)
        o.location = P(*pos)
        o.rotation_euler = (0, -drej, 0)
        ekstra.append(o)
        return o
    T = [kopi(n, (s * STATIV_X, y, Z)) for s in (-1, 1) for n, y in (('stativ', 0), ('klemme', KLEMME_Y))]
    O['batteri_papir'].location = O['batteri_metal'].location = P(*BATTERI)
    for n in ('arm_metal', 'arm_lak'):
        O[n].location = P(*ARM)
        O[n].rotation_euler = (0, -AABEN, 0)
    for n in ('naal_lak', 'naal_metal'):
        O[n].location = P(0, 1.25, Z)
    for n in ('stativ', 'klemme', 'el_stativ', 'el_soem'):
        O[n].hide_render = True
    return T


# ---------- Lys og rum ----------
def sæt_rum(til_spejl=False):
    """Et mørkt arbejdsværelse: et vindue med køligt aftenlys bag bordet, reoler og en varm lampe.
    til_spejl: det, metallet spejler. Der er loftet og en skærm til højre store, bløde lyskilder (som når man fotograferer messing),
    væggene er lysere, og pæren, vinduet og ilden er svagere, så blinkene ikke brænder ud."""
    sc = bpy.context.scene
    ting = []

    def flade(navn, maal, pos, farve, lys=0):
        f = Form().kasse(maal, pos, 0)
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
    # Lampen: et spot med en pære, der har størrelse (bløde skygger). Styrken passer med js/kvante/lampe.js (3,3 uden afstandstab)
    l = bpy.data.lights.new('lampe', 'SPOT')
    l.spot_size = 2 * LAMPE_VINKEL
    l.spot_blend = 1.0
    l.shadow_soft_size = LAMPE_R
    l.color = (1.0, 0.69, 0.40)  # 0xffd9a8 lineært
    afst = math.dist(LAMPE, LAMPE_MOD)
    l.energy = 3.3 * 4 * math.pi * math.pi * afst * afst / math.pi
    lo = bpy.data.objects.new('lampe', l)
    lo.location = P(*LAMPE)
    lo.rotation_euler = (Vector(P(*LAMPE_MOD)) - Vector(P(*LAMPE))).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(lo)
    if til_spejl:
        # Selve pæren og skærmen ses kun i spejlingen
        ret = (np.array(LAMPE_MOD) - np.array(LAMPE)) / afst
        bpy.ops.mesh.primitive_circle_add(radius=3.2, fill_type='NGON', location=P(*(np.array(LAMPE) - ret * 0.5)), rotation=lo.rotation_euler, vertices=48)
        o = bpy.context.object
        o.data.materials.append(Noder('paere').lys((1.0, 0.86, 0.66, 1), 9.0))
        bpy.ops.mesh.primitive_cone_add(radius1=4.4, radius2=2.0, depth=4.5, end_fill_type='NOTHING', location=P(*(np.array(LAMPE) - ret * 0.4)), rotation=lo.rotation_euler, vertices=48)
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


def ovenfra():
    """Et kamera lige ned på bordet, så ét billede dækker præcis oversiden."""
    k = bpy.data.cameras.new('ned')
    k.type = 'ORTHO'
    k.ortho_scale = BORD[0]
    k.clip_end = 60
    o = bpy.data.objects.new('ned', k)
    o.location = P(0, 14.5, BORD_Z)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o


def tom():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def gem(navn, a, kval, str_=None, små=None, uden_tab=False):
    """Gemmer et billede (0-1) som WebP, og en mindre udgave til tablet."""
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
            i.save(f'{HER}/{navn}{ende}.webp', quality=kval, method=6, lossless=uden_tab, exact=True, alpha_quality=70)
            print(f'  {navn}{ende}.webp: {i.size}, {os.path.getsize(f"{HER}/{navn}{ende}.webp") / 1024:.0f} KB')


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


# ---------- Delopgaverne ----------
def del_tegn():
    """Kompassets skive (mørk emalje med messing) og batteriets papir. Tegnes fire gange større og skaleres ned."""
    S = 4096
    m = S / 2
    cm = S / 5.8
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    dx, dy = xx - m + 0.5, yy - m + 0.5
    r = np.hypot(dx, dy) / cm
    v = np.arctan2(dy, dx)
    stråler = 0.5 + 0.5 * np.cos(v * 72)
    lys = 0.8 + 0.4 * stråler * np.clip((2.0 - r) / 0.4, 0, 1)
    bund = np.stack([0.020 * lys, 0.034 * lys, 0.062 * lys], -1) * (1.15 - 0.10 * r)[..., None]
    guld = Image.new('L', (S, S), 0)
    g = ImageDraw.Draw(guld)
    rød = Image.new('L', (S, S), 0)
    pol = lambda a, q: (m + q * cm * math.cos(a), m + q * cm * math.sin(a))
    for grader in range(0, 360, 2):
        a = math.radians(grader)
        ind, tyk = (2.18, 0.052) if grader % 90 == 0 else (2.28, 0.042) if grader % 30 == 0 else (2.40, 0.026) if grader % 10 == 0 else (2.50, 0.013)
        t = [math.cos(a + math.pi / 2) * tyk * cm / 2, math.sin(a + math.pi / 2) * tyk * cm / 2]
        p, q = pol(a, ind), pol(a, 2.62)
        g.polygon([(p[0] - t[0], p[1] - t[1]), (p[0] + t[0], p[1] + t[1]), (q[0] + t[0], q[1] + t[1]), (q[0] - t[0], q[1] - t[1])], fill=255)
    for q, tyk in ((2.64, 0.03), (2.74, 0.016), (2.12, 0.012), (0.5, 0.02)):
        g.ellipse([m - q * cm, m - q * cm, m + q * cm, m + q * cm], outline=255, width=round(tyk * cm))
    # Rosen: otte takker, hver med en lys og en mørk side
    halv = Image.new('L', (S, S), 0)
    h = ImageDraw.Draw(halv)
    for i in (1, 3, 5, 7, 0, 2, 4, 6):
        a = i * math.pi / 4
        l = 0.90 if i % 2 else 1.26
        for s in (-1, 1):
            h.polygon([pol(a, 0.0), pol(a + s * math.pi / 8, 0.42), pol(a, l)], fill=255 if s > 0 else 95)
            g.line([pol(a + s * math.pi / 8, 0.42), pol(a, l)], fill=255, width=round(0.014 * cm))
        g.line([pol(a, 0.05), pol(a, l)], fill=255, width=round(0.010 * cm))
    fo = ImageFont.truetype(FONT, round(0.62 * cm))
    for b, x, y in (('N', 1.78, 0), ('S', -1.78, 0), ('V', 0, -1.76), ('Ø', 0, 1.76)):
        ImageDraw.Draw(rød if b == 'N' else guld).text((m + x * cm, m + y * cm), b, font=fo, fill=255, anchor='mm')
    A = lambda im: np.asarray(im, dtype=np.float32)[..., None] / 255
    farve = bund * (1 - A(halv) * 0.55) + np.array([0.30, 0.20, 0.075]) * A(halv) * 0.55
    farve = farve * (1 - A(guld)) + np.array([0.78, 0.62, 0.34]) * A(guld)
    farve = farve * (1 - A(rød)) + np.array([0.86, 0.085, 0.055]) * A(rød)
    im = Image.fromarray((srgb(farve) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)
    im.save(f'{HER}/skive.png')
    a = np.asarray(im, dtype=np.float32) / 255
    metal_ = np.asarray(Image.fromarray(np.uint8(np.maximum(A(guld), A(halv) * 0.5)[..., 0] * 255)).resize((1024, 1024), Image.LANCZOS), dtype=np.float32) / 255
    # (i browseren: rød og grøn og blå er farven, alfa er, hvor meget metal der er)
    rgba = np.dstack([a, metal_])
    gem('skive', rgba, 88, små=(512, 512))
    # Batteriets papir: u rundt om, v fra minus (nederst) til plus (øverst), som i js/strom/kilde.js
    B, H = 2048, 1024
    tal = np.random.default_rng(2)
    papir = np.zeros((H, B, 3), np.float32)
    papir[:] = (0.012, 0.085, 0.092)
    y = np.arange(H) / H
    papir *= (0.85 + 0.35 * np.sin(np.pi * np.clip(y, 0, 1)))[:, None, None]
    im = Image.fromarray((srgb(papir) * 255).astype(np.uint8))
    g = ImageDraw.Draw(im)
    g.rectangle([0, 0, B, 300], fill=(222, 176, 74))
    for a, b, c in ((300, 310, (92, 62, 20)), (318, 324, (222, 176, 74)), (338, 341, (222, 176, 74)), (12, 17, (150, 108, 36)), (276, 280, (150, 108, 36)), (H - 40, H - 34, (222, 176, 74)), (H - 24, H - 20, (222, 176, 74))):
        g.rectangle([0, a, B, b], fill=c)
    for i in range(4):
        x = B / 8 + i * B / 4
        g.rounded_rectangle([x - 128, 129, x + 128, 167], 8, fill=(38, 24, 8))
        g.rounded_rectangle([x - 34, 58, x + 34, 238], 8, fill=(38, 24, 8))
        g.rounded_rectangle([x - 30, H - 196, x + 30, H - 74], 8, fill=(236, 240, 246))
        # En fin ramme midt på med tynde streger
        for k in range(5):
            g.rectangle([x - 150 + k * 7, 400 + k * 7, x + 150 - k * 7, 400 + k * 7 + 1], fill=(120, 150, 110))
            g.rectangle([x - 150 + k * 7, 700 - k * 7, x + 150 - k * 7, 700 - k * 7 + 1], fill=(120, 150, 110))
        g.polygon([(x, 470), (x + 74, 550), (x, 630), (x - 74, 550)], outline=(222, 176, 74), width=5)
        g.polygon([(x + 16, 486), (x - 34, 558), (x - 2, 558), (x - 16, 614), (x + 34, 540), (x + 2, 540)], fill=(222, 176, 74))
    a = np.asarray(im, dtype=np.float32) / 255
    korn = tal.normal(0, 1, (H // 2, B // 2, 1)).astype(np.float32)
    a = a * (1 + 0.022 * np.kron(korn, np.ones((2, 2, 1))))
    im = Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(0.8))
    im.save(f'{HER}/batteri.png')
    gem('batteri', np.asarray(im, dtype=np.float32) / 255, 84, (1024, 512), (512, 256))


def del_trae():
    """Bordets farve, og overfladen som normaler (rød og grøn) og hvor ru det er (blå)."""
    B, H = 2048, 1441
    tom()
    ovenfra()
    form = Form().kasse((BORD[0] + 0.1, 0.1, BORD[2] + 0.1), (0, -0.05, BORD_Z), 0)
    o = form.mesh('bord', træ('farve', 'farve'))
    bpy.context.scene.view_settings.view_transform = 'Raw'
    farve = gengiv('farve', B, H, 32, 0)
    gem('trae', srgb(farve), 90, små=(1024, 720))
    o.data.materials[0] = træ('flade', 'flade')
    fl = gengiv('flade', B, H, 32, 0)
    h, ru = fl[..., 0], fl[..., 1]
    k = 1.5
    nx = -(np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    ny = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k  # (billedets rækker går ned, v går op)
    l = np.sqrt(nx * nx + ny * ny + 1)
    n = np.dstack([nx / l * 0.5 + 0.5, ny / l * 0.5 + 0.5, ru])
    gem('trae-flade', n, 88, (1024, 720), (512, 360))
    print('  middel af farven (lineært):', farve.reshape(-1, 3).mean(0).round(4), 'ru:', ru.mean().round(3))


def del_lys():
    """Bordets lys: I (rummets lys med farve), og skyggerne fra det faste, batteriet og stativerne hver for sig."""
    B, H = (512, 360) if HURTIG else (820, 577)
    tom()
    O = lav_dele()
    T = stil(O)
    lampe = sæt_rum()
    ovenfra()
    bat = [O['batteri_papir'], O['batteri_metal']]
    faste = [O['fast_metal'], O['kilde_metal'], O['fast_trae'], O['skive']]
    andre = [O[n] for n in ('arm_metal', 'arm_lak', 'naal_lak', 'naal_metal', 'glas')]
    for o in andre:
        o.hide_render = True
    alle = faste + bat + T
    for o in alle:
        o.visible_camera = False
    rum = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o not in alle + andre + list(O.values())]
    bpy.context.scene.view_settings.view_transform = 'Raw'

    def vis(*g):
        fremme = [o for x in g for o in x]
        for o in alle:
            o.hide_render = o not in fremme
    # Lampens skygger: et hvidt, mat bord og kun lampen
    trae = O['bord'].data.materials[0]
    O['bord'].data.materials[0] = Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0)
    for o in rum:
        o.hide_render = True
    v = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]
    v.default_value = 0
    D = {}
    for navn, g in (('tom', ()), ('fast', (faste,)), ('bat', (bat,)), ('stativ', (T,))):
        vis(*g)
        D[navn] = gengiv(f'D-{navn}', B, H, 160, 0).mean(-1)
    d0 = np.maximum(udjævn(D['tom'], 2.0), 1e-4)
    skygge = np.dstack([np.clip(udjævn(D[n], 0.7) / d0, 0, 1) for n in ('fast', 'bat', 'stativ')])
    print('  lampens lys på bordet (skal være ca. 1 under lampen):', round(float(d0.max()), 3))
    gem('skygger', srgb(skygge), 92, (820, 576), (412, 288))
    # Alt det andet lys, med træets egen farve i tilbagekastet
    O['bord'].data.materials[0] = trae
    for o in rum:
        o.hide_render = False
    v.default_value = 1
    vl = bpy.context.view_layer
    farve = None
    I = {}
    # (hvidt bord til kameraet, træ for resten: et blandet materiale efter strålens slags)
    s = Noder('todelt')
    sti = s.t.nodes.new('ShaderNodeLightPath')
    bl = s.t.nodes.new('ShaderNodeMixShader')
    a = s.t.nodes.new('ShaderNodeBsdfDiffuse')
    a.inputs[0].default_value = (0.095, 0.042, 0.018, 1)
    c = s.t.nodes.new('ShaderNodeBsdfDiffuse')
    c.inputs[0].default_value = (1, 1, 1, 1)
    s.t.links.new(sti.outputs['Is Camera Ray'], bl.inputs[0])
    s.t.links.new(a.outputs[0], bl.inputs[1])
    s.t.links.new(c.outputs[0], bl.inputs[2])
    s.t.links.new(bl.outputs[0], s.ud.inputs[0])
    O['bord'].data.materials[0] = s.mat
    ren = {}
    for navn, g in (('tom', ()), ('fast', (faste,)), ('bat', (faste, bat)), ('stativ', (faste, T))):
        vis(*g)
        alt = gengiv(f'I-{navn}', B, H, 256 if navn == 'fast' else 160, 4)
        dl = D['tom'] if navn == 'tom' else D['fast'] if navn == 'fast' else D['fast'] * np.clip(D['bat' if navn == 'bat' else 'stativ'] / d0, 0, 1)
        ren[navn] = np.maximum(udjævn(alt - dl[..., None] * np.array(lampe_farve()), 1.6 if navn == 'fast' else 3.0), 1e-4)
    I = ren['fast']
    lum = lambda q: q @ np.array([0.3, 0.55, 0.15])
    print('  rummets lys på bordet, middel:', I.reshape(-1, 3).mean(0).round(3), 'højst:', np.percentile(I, 99.5).round(3))
    gem('lys', srgb(I / LYS_MAKS), 92, (820, 576), (412, 288))
    # Bordet uden noget på (når spolen eller møllen står der): Under soklerne er det bagte lys nul, så det kan ikke regnes tilbage fra lys.webp
    gem('lys-tom', srgb(udjævn(ren['tom'], 3.0) / LYS_MAKS), 92, (256, 180), (128, 90))
    # Rød: batteriets mørke, grøn: stativernes, blå: det faste i forhold til et tomt bord (bruges til spejlingen)
    k = np.dstack([np.clip(lum(ren['bat']) / lum(ren['fast']), 0, 1), np.clip(lum(ren['stativ']) / lum(ren['fast']), 0, 1), np.clip(lum(ren['fast']) / lum(ren['tom']), 0, 1)])
    gem('kontakt', udjævn(k, 1.5), 88, (512, 360), (256, 180))


LYS_MAKS = 0.4  # lysets tal er delt med det (js/strom/bord-blender.js ganger det på igen)


def lampe_farve():
    """Lampens farve, så gennemsnittet af de tre farver er 1 (som D)."""
    c = np.array([1.0, 0.69, 0.40])
    return tuple(c / c.mean())


def del_rum():
    """Rummet, som messingen og lakken spejler: et billede hele vejen rundt, set fra lige over bordet."""
    tom()
    O = lav_dele()
    for n, o in O.items():
        o.hide_render = n != 'bord'
    sæt_rum(til_spejl=True)
    k = bpy.data.cameras.new('rundt')
    k.type = 'PANO'
    k.panorama_type = 'EQUIRECTANGULAR'
    o = bpy.data.objects.new('rundt', k)
    o.location = P(0, 1.6, 0.6)
    o.rotation_euler = (math.pi / 2, 0, -math.pi / 2)  # midten af billedet er +x (som Three.js' equirect)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    a = gengiv('rum', 1024, 512, 72, 4)
    a = udjævn(a, 0.8)
    np.save(f'{TMP}/rum.npy', a)
    print('  rummet: middel', a.reshape(-1, 3).mean(0).round(3), 'højst', a.max().round(1))
    gem('rum', np.power(a / (1 + a), 1 / 2.2), 92, små=(512, 256))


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


def del_model():
    """Formerne med det bagte lys i hvert punkt: bord.glb og den lettere bord-lille.glb til tablet."""
    global DETALJE
    for DETALJE, navn in ((0.5, 'bord-lille'), (1.0, 'bord')):
        lav_model(f'{HER}/{navn}.glb')


def lav_model(fil):
    tom()
    O = lav_dele()
    T = stil(O)
    lampe = sæt_rum()
    O['glas'].hide_render = True
    sc = bpy.context.scene
    sc.world.light_settings.distance = 4.0
    hvid = Noder('hvid').principled(Base_Color=(1, 1, 1, 1), Roughness=1.0, Specular_IOR_Level=0.0)
    ud = {}
    t0 = time.time()
    # Træ og skive: rummets lys (farve) og lampens skygge (tal). Nålen og armen er væk, for deres skygge bevæger sig
    væk = [O[n] for n in ('naal_lak', 'naal_metal', 'arm_metal', 'arm_lak')]
    for navn in ('fast_trae', 'skive'):
        o = O[navn]
        for q in væk:
            q.hide_render = True
        før = o.data.materials[0]
        o.data.materials[0] = hvid
        med = bag_punkter(o, 'DIFFUSE', 512, pass_filter={'DIRECT', 'INDIRECT'})
        rum = [q for q in sc.objects if q.type == 'MESH' and q not in list(O.values()) + T]
        for q in rum:
            q.hide_render = True
        styrke = sc.world.node_tree.nodes['Background'].inputs[1]
        styrke.default_value = 0
        D = bag_punkter(o, 'DIFFUSE', 256, pass_filter={'DIRECT'})
        andre = [q for q in sc.objects if q.type == 'MESH' and q not in rum]
        for q in andre:
            q.visible_shadow = False
        D0 = bag_punkter(o, 'DIFFUSE', 64, pass_filter={'DIRECT'})
        for q in andre:
            q.visible_shadow = True
        for q in rum + væk:
            q.hide_render = False
        styrke.default_value = 1
        o.data.materials[0] = før
        I = np.maximum(med - D, 0.0)
        maske = np.where(D0.mean(-1) > 0.01, np.clip(D.mean(-1) / np.maximum(D0.mean(-1), 1e-4), 0, 1), 1)
        ud[navn] = np.concatenate([np.sqrt(np.clip(I / LYS_MAKS, 0, 1)), maske[:, None]], 1)  # (roden: finere trin i det mørke)
        print(f'  {navn}: lys {I.mean(0).round(3)}, skygge {maske.mean():.2f}', flush=True)
    # Resten: tonen, og hvor meget af rummet punktet kan se
    for navn, o in O.items():
        if navn in ud or navn in ('bord', 'glas'):
            continue
        skjult = {q: q.hide_render for q in list(O.values()) + T}
        o.hide_render = False
        # Stativet og klemmen skal stå på deres plads (ikke midt i kompasset, så blev de mørke og matte), og kopien der er væk imens.
        # Elektromagneten står på bordet uden Ørsteds ting
        if navn in ('stativ', 'klemme'):
            o.location = P(STATIV_X, KLEMME_Y if navn == 'klemme' else 0, Z)
            for q in T:
                q.hide_render = q.hide_render or q.data == o.data
        elif navn.startswith('el_'):
            for q in skjult:
                q.hide_render = q not in (O['bord'], O['fast_trae'], O['el_stativ'], O['el_soem'])
        ao = bag_punkter(o, 'AO', 256).mean(-1)
        for q, w in skjult.items():
            q.hide_render = w
        t = np.zeros(len(o.data.vertices) * 4, np.float32)
        o.data.attributes['tone'].data.foreach_get('color', t)
        ud[navn] = np.concatenate([t.reshape(-1, 4)[:, :3], ao[:, None]], 1)
    print(f'  bagt i punkterne: {time.time() - t0:.0f} s')
    # Gem: kun formerne (materialerne laves i browseren), med tallene som COLOR_0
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
        if navn not in ('bord', 'fast_trae', 'skive', 'batteri_papir'):
            me.uv_layers.remove(me.uv_layers[0])
    for q in list(sc.objects):
        q.select_set(q in O.values())
    bpy.ops.export_scene.gltf(filepath=fil, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_skins=False, export_morph=False)
    pak(fil)


def pak(fil):
    """Gør filen mindre: stederne og normalerne i 16 bit (KHR_mesh_quantization, som i lav_curiosity.py), punkternes tal i 8 bit."""
    import json
    import struct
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


def del_kig():
    """Et billede fra Blender med de rigtige materialer, set som i laboratoriet."""
    tom()
    O = lav_dele()
    stil(O)
    O['glas'].hide_render = True
    sæt_rum(til_spejl=True)
    om, op, afst = 0.05, 0.62, 36
    maal = np.array([0.2, 1.4, 2.0])
    ret = np.array([-math.sin(om) * math.cos(op), math.sin(op), math.cos(om) * math.cos(op)])
    k = bpy.data.cameras.new('kig')
    k.sensor_fit = 'VERTICAL'
    k.angle = math.radians(28)
    o = bpy.data.objects.new('kig', k)
    o.location = P(*(maal + ret * afst))
    o.rotation_euler = (Vector(P(*maal)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    a = gengiv('kig', 1200, 800, 256, 5)
    # Den samme tonekurve som i AtomLab (js/data/tonekurve.js)
    IND = np.array([[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]])
    UD = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
    v = (a * 1.05 / 0.6) @ IND.T
    v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081)
    ud = sys.argv[sys.argv.index('--ud') + 1] if '--ud' in sys.argv else f'{TMP}/kig.png'
    Image.fromarray(np.uint8(srgb(v @ UD.T) * 255)).save(ud)
    print('  ', ud)


if __name__ == '__main__':
    dele = [a for a in sys.argv[1:] if a in ('tegn', 'trae', 'lys', 'rum', 'model', 'kig')] or (['tegn', 'trae', 'lys', 'rum', 'model'] if 'alt' in sys.argv else [])
    if not dele:
        sys.exit('Brug: lav_bord.py alt | tegn trae lys rum model kig [--hurtig]')
    t0 = time.time()
    for navn in dele:
        t = time.time()
        print(navn, flush=True)
        globals()[f'del_{navn}']()
        print(f'{navn}: {time.time() - t:.0f} s', flush=True)
    print(f'i alt: {time.time() - t0:.0f} s')
