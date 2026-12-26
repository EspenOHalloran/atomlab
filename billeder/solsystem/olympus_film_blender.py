# Blender-delen af prøven til filmen over Olympus Mons (kaldes af lav_olympus_film.py): nettet, materialet, lyset og passene.
import os, time
import numpy as np
import bpy
import OpenEXR
from olympus_film_scene import Ramme, Kort, rtin, K, R


def ryd():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.render.threads_mode = 'AUTO'
    s.view_settings.view_transform = 'Raw'
    s.unit_settings.system = 'NONE'
    return s


def læg_net(navn, P, tri, uv, mat):
    me = bpy.data.meshes.new(navn)
    me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel())
    n = len(tri)
    me.loops.add(3 * n); me.loops.foreach_set('vertex_index', tri.astype(np.int32).ravel())
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, 3 * n, 3, dtype=np.int32))
    me.update(calc_edges=False)
    u = me.uv_layers.new(name='uv'); u.uv.foreach_set('vector', uv[tri.ravel()].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(n, bool))
    me.materials.append(mat)
    o = bpy.data.objects.new(navn, me); bpy.context.collection.objects.link(o)
    return o


def trekanter(kort, ramme, r0, c0, g, trin, kameraer, pix, grænse, åbning, hul=None):
    """RTIN over et kvadrat på g × g felter (trin = hver n'te pixel). kameraer: [(plads, frem-retning)]."""
    i = np.clip(r0 + np.arange(g + 1) * trin, 0, kort.h.shape[0] - 1); j = np.clip(c0 + np.arange(g + 1) * trin, 0, kort.h.shape[1] - 1)
    h = (kort.h[np.ix_(i, j)] / 1000).astype(np.float32)
    b, l = kort.grader(r0 + np.arange(g + 1) * trin, c0 + np.arange(g + 1) * trin)
    v = np.zeros_like(h)
    for a in range(0, g + 1, 512):  # hvad en pixel svarer til i km i hvert punkt, set fra det nærmeste kamera
        x, y, z = ramme.p(b[a:a + 512, None], l[None], h[a:a + 512])
        for (cx, cy, cz), f in kameraer:
            dx, dy, dz = x - cx, y - cy, z - cz
            d = np.sqrt(dx * dx + dy * dy + dz * dz) + .05
            c = (dx * f[0] + dy * f[1] + dz * f[2]) / d
            inde = np.where(c > åbning, 1.0, np.where(c > åbning - .25, .35, .12))  # uden for billedet kun til skyggerne
            v[a:a + 512] = np.maximum(v[a:a + 512], inde / (d * pix))
    # yderste kant deles altid ens
    t = rtin(h, v, grænse)
    ids, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3)
    rr, cc = ids // (g + 1), ids % (g + 1)
    if hul is not None:  # smid det væk, som det fine kort dækker
        N, S, V, O = hul
        m = (b[rr] < N) & (b[rr] > S) & (l[cc] > V) & (l[cc] < O)
        t = t[~(m[t].all(1))]
        br, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); rr, cc = rr[br], cc[br]
    x, y, z = ramme.p(b[rr], l[cc], h[rr, cc].astype(float))
    P = np.stack([x, y, z], 1)
    # rækkefølgen, så fladen vender op
    q = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]])[:, 2] < 0
    t[q] = t[q][:, [0, 2, 1]]
    return P, t, b[rr], l[cc]


def normalkort(kort, ramme, r0, c0, n, alfa=None, trin=1):
    """Fladens retning i hvert punkt (n × n) som RGB (0-1), med alfa. Række 0 er nordligst."""
    ud = np.ones((n, n, 4), np.float16)
    i = np.arange(-1, n + 1) * trin + r0; j = np.clip(np.arange(-1, n + 1) * trin + c0, 0, kort.h.shape[1] - 1)
    b, l = kort.grader(np.arange(-1, n + 1) * trin + r0, np.arange(-1, n + 1) * trin + c0)
    for a in range(0, n, 512):
        s = slice(a, min(a + 514, n + 2))
        h = kort.h[np.ix_(np.clip(i[s], 0, kort.h.shape[0] - 1), j)] / 1000.0
        X = np.stack(ramme.p(b[s, None], l[None], h), -1)
        dx = X[1:-1, 2:] - X[1:-1, :-2]; dy = X[:-2, 1:-1] - X[2:, 1:-1]
        N = np.cross(dx, dy); N /= np.linalg.norm(N, axis=-1, keepdims=True)
        ud[a:a + N.shape[0], :, :3] = N * .5 + .5
    if alfa is not None:
        ud[..., 3] = alfa
    return ud


def gem_exr(sti, a):
    OpenEXR.File({'compression': OpenEXR.NO_COMPRESSION, 'type': OpenEXR.scanlineimage}, {'RGBA': np.ascontiguousarray(a)}).write(sti)


def materiale(navn, normal_exr, foto=None, farvekort=None, ujævn=0.0, støv=(.42, .232, .128), sten=(.25, .132, .080), styrke=4.5):
    """Normalen og farven fra billeder. Støv i de flade områder og mørkere sten på de stejle (farverne er valgt af os,
    farvekortet fra Viking giver de store forskelle). ujævn: små bump under 20 m, tilføjet med støj, ikke målt."""
    m = bpy.data.materials.new(navn); m.use_nodes = True
    N = m.node_tree; n = N.nodes; n.clear(); L = N.links.new

    def billede(fil, uvnavn, kubisk=True):
        t = n.new('ShaderNodeTexImage'); i = bpy.data.images.load(os.path.abspath(fil)); i.colorspace_settings.name = 'Non-Color'
        i.alpha_mode = 'CHANNEL_PACKED'; t.image = i; t.extension = 'EXTEND'; t.interpolation = 'Cubic' if kubisk else 'Linear'
        u = n.new('ShaderNodeUVMap'); u.uv_map = uvnavn; L(u.outputs[0], t.inputs[0]); return t.outputs[0]

    def vek(op, a, b, c=None):
        x = n.new('ShaderNodeVectorMath'); x.operation = op; L(a, x.inputs[0])
        for i, q in ((1, b), (2, c)):
            if q is None: continue
            if isinstance(q, tuple): x.inputs[i].default_value = q
            else: L(q, x.inputs[i])
        return x.outputs[0]
    ud = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); d.inputs['Roughness'].default_value = .45
    nor = vek('NORMALIZE', vek('MULTIPLY_ADD', billede(normal_exr, 'uv'), (2, 2, 2), (-1, -1, -1)), None)
    sep = n.new('ShaderNodeSeparateXYZ'); L(nor, sep.inputs[0])
    ramp = n.new('ShaderNodeMapRange'); ramp.interpolation_type = 'SMOOTHSTEP'; L(sep.outputs[2], ramp.inputs[0])
    ramp.inputs[1].default_value = .985; ramp.inputs[2].default_value = .86  # 10 til 31 grader
    if ujævn:
        g = n.new('ShaderNodeNewGeometry')
        def støj(skala, detalje, ru, slags, h, kun_stejlt):
            nonlocal nor
            q = n.new('ShaderNodeTexNoise'); q.noise_type = slags; q.normalize = slags == 'FBM'
            q.inputs['Scale'].default_value = skala; q.inputs['Detail'].default_value = detalje; q.inputs['Roughness'].default_value = ru
            L(g.outputs['Position'], q.inputs['Vector']); højde = q.outputs[0]
            bu = n.new('ShaderNodeBump'); bu.inputs['Distance'].default_value = ujævn * h; bu.inputs['Strength'].default_value = 1
            if kun_stejlt: L(ramp.outputs[0], bu.inputs['Strength'])
            L(højde, bu.inputs['Height']); L(nor, bu.inputs['Normal']); nor = bu.outputs[0]
        støj(30, 9, .66, 'FBM', 1.3, False)               # små knolde fra ca. 30 m og ned
        støj(7, 9, .55, 'RIDGED_MULTIFRACTAL', 14.0, True)  # kanter og kløfter i klippen, kun på de stejle steder
    L(nor, d.inputs['Normal'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L(ramp.outputs[0], mix.inputs[0])
    mix.inputs[6].default_value = (*støv, 1); mix.inputs[7].default_value = (*sten, 1); col = mix.outputs[2]
    if farvekort:
        col = vek('MULTIPLY', col, vek('SCALE', billede(farvekort, 'farve'), None)); col.node.inputs[1].links[0].from_node.inputs[3].default_value = 2
    if foto:  # fotoet delt med sit eget middel (0,5 = uændret). Solen står lavere hos os
        # end i fotoet, så den samme lille skråning giver tan(45°)/tan(13°) = ca. 4,5 gange så stor forskel i lys
        p = n.new('ShaderNodeMath'); p.operation = 'MULTIPLY'; p.inputs[1].default_value = 2; L(billede(foto, 'foto', False), p.inputs[0])
        k = n.new('ShaderNodeMath'); k.operation = 'POWER'; k.inputs[1].default_value = styrke; L(p.outputs[0], k.inputs[0])
        x = n.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L(col, x.inputs[0]); L(k.outputs[0], x.inputs[3]); col = x.outputs[0]
    L(col, d.inputs['Color']); L(d.outputs[0], ud.inputs[0])
    return m


def ekstra_uv(o, navn, uv, tri):
    u = o.data.uv_layers.new(name=navn); u.uv.foreach_set('vector', uv[tri.ravel()].astype(np.float32).ravel())


def lys(scene, sol, himmel_exr):
    vl = scene.view_layers[0]
    for g in ('sol', 'himmel'):
        vl.lightgroups.add(name=g)
    d = bpy.data.lights.new('sol', 'SUN'); d.energy = 1.0; d.angle = np.radians(.35); d.color = (1, 1, 1)
    o = bpy.data.objects.new('sol', d); bpy.context.collection.objects.link(o); o.lightgroup = 'sol'
    from mathutils import Vector
    o.rotation_euler = Vector(-np.array(sol)).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.lightgroup = 'himmel'
    n = w.node_tree.nodes; L = w.node_tree.links.new; n.clear()
    ud = n.new('ShaderNodeOutputWorld'); b = n.new('ShaderNodeBackground'); t = n.new('ShaderNodeTexEnvironment')
    t.image = bpy.data.images.load(himmel_exr); t.image.colorspace_settings.name = 'Non-Color'
    L(t.outputs[0], b.inputs[0]); L(b.outputs[0], ud.inputs[0])


def pas(scene, mappe):
    """To lysgrupper (solen og himlen), hver renset for korn (OIDN), og afstanden, i én EXR."""
    vl = scene.view_layers[0]; vl.use_pass_z = True; vl.cycles.denoising_store_passes = True
    scene.cycles.use_denoising = False
    t = bpy.data.node_groups.new('pas', 'CompositorNodeTree'); scene.compositing_node_group = t
    n = t.nodes; L = t.links.new
    rl = n.new('CompositorNodeRLayers'); f = n.new('CompositorNodeOutputFile'); f.directory = mappe
    f.format.file_format = 'OPEN_EXR_MULTILAYER'; f.format.color_depth = '32'; f.format.exr_codec = 'ZIP'
    f.file_output_items.clear()
    ud = {s.name: s for s in rl.outputs}
    for g in ('sol', 'himmel'):
        d = n.new('CompositorNodeDenoise')
        L(ud[f'Combined_{g}'], d.inputs['Image']); L(ud['Denoising Normal'], d.inputs['Normal']); L(ud['Denoising Albedo'], d.inputs['Albedo'])
        f.file_output_items.new('RGBA', g); L(d.outputs[0], f.inputs[g])
    scene.render.film_transparent = True  # hvor meget af hver pixel er land: en blød kant mod himlen (kant() i olympus_film_scene.py)
    for g, u in (('dybde', 'Depth'), ('alfa', 'Alpha')):
        f.file_output_items.new('FLOAT', g); L(ud[u], f.inputs[g])
    return f


def sæt_kamera(scene, plads, akser, fov):
    from mathutils import Matrix
    c = scene.camera
    if c is None:
        d = bpy.data.cameras.new('k'); c = bpy.data.objects.new('k', d); bpy.context.collection.objects.link(c); scene.camera = c
        d.clip_start = .01; d.clip_end = 5000; d.sensor_fit = 'HORIZONTAL'
    c.data.angle = np.radians(fov)
    h, o, f = akser
    c.matrix_world = Matrix(((h[0], o[0], -f[0], plads[0]), (h[1], o[1], -f[1], plads[1]), (h[2], o[2], -f[2], plads[2]), (0, 0, 0, 1)))


def læs_pas(sti):
    with OpenEXR.File(sti, separate_channels=True) as x:
        c = x.parts[0].channels if len(x.parts) == 1 else {k: v for p in x.parts for k, v in p.channels.items()}
        g = lambda *navne: np.stack([next(np.array(v.pixels) for k, v in c.items() if k.replace('/', '.').endswith(n)) for n in navne], -1).astype(np.float32)
        en = lambda q: (lambda a: a[..., 0] if a.ndim == 3 else a)(next(np.array(v.pixels) for k, v in c.items() if q in k)).astype(np.float32)
        return g('sol.R', 'sol.G', 'sol.B'), g('himmel.R', 'himmel.G', 'himmel.B'), en('dybde'), en('alfa')
