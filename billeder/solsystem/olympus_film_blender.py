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


def materiale(navn, normal_exr, foto=None, farve=(.42, .255, .145), foto_uv=None, farvekort=None, ujævn=0.0):
    m = bpy.data.materials.new(navn); m.use_nodes = True
    N = m.node_tree; n = N.nodes; n.clear(); L = N.links.new
    ud = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); d.inputs['Roughness'].default_value = .4
    uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'uv'
    t = n.new('ShaderNodeTexImage'); im = bpy.data.images.load(normal_exr); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    t.image = im; t.interpolation = 'Cubic'; t.extension = 'EXTEND'; L(uv.outputs[0], t.inputs[0])
    # normalen: 2c - 1
    v1 = n.new('ShaderNodeVectorMath'); v1.operation = 'MULTIPLY_ADD'; v1.inputs[1].default_value = (2, 2, 2); v1.inputs[2].default_value = (-1, -1, -1)
    L(t.outputs[0], v1.inputs[0]); v2 = n.new('ShaderNodeVectorMath'); v2.operation = 'NORMALIZE'; L(v1.outputs[0], v2.inputs[0])
    nor = v2.outputs[0]
    if ujævn:  # små ujævnheder under 20 m: tilføjet af os (støj), ikke målt
        g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeTexNoise'); s.inputs['Scale'].default_value = 90; s.inputs['Detail'].default_value = 5; s.inputs['Roughness'].default_value = .62
        L(g.outputs['Position'], s.inputs['Vector'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = ujævn
        L(s.outputs[0], bu.inputs['Height']); L(nor, bu.inputs['Normal']); nor = bu.outputs[0]
    L(nor, d.inputs['Normal'])
    # farven: grundfarve × farvekort × foto
    c = n.new('ShaderNodeRGB'); c.outputs[0].default_value = (*farve, 1); col = c.outputs[0]
    def gang(a, b):
        x = n.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; L(a, x.inputs[0]); L(b, x.inputs[1]); return x.outputs[0]
    if farvekort:
        tf = n.new('ShaderNodeTexImage'); tf.image = bpy.data.images.load(farvekort); tf.image.colorspace_settings.name = 'Non-Color'; tf.extension = 'EXTEND'; tf.interpolation = 'Cubic'
        uf = n.new('ShaderNodeUVMap'); uf.uv_map = 'farve'; L(uf.outputs[0], tf.inputs[0]); col = gang(col, tf.outputs[0])
    if foto:  # gråt foto: 0,5 = uændret (0-2)
        tp = n.new('ShaderNodeTexImage'); tp.image = bpy.data.images.load(foto); tp.image.colorspace_settings.name = 'Non-Color'; tp.extension = 'EXTEND'
        up = n.new('ShaderNodeUVMap'); up.uv_map = 'foto'; L(up.outputs[0], tp.inputs[0])
        k = n.new('ShaderNodeVectorMath'); k.operation = 'SCALE'; k.inputs[3].default_value = 2; L(tp.outputs[0], k.inputs[0]); col = gang(col, k.outputs[0])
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
    f.file_output_items.new('FLOAT', 'dybde'); L(ud['Depth'], f.inputs['dybde'])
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
        d = next(np.array(v.pixels) for k, v in c.items() if 'dybde' in k)
        if d.ndim == 3:
            d = d[..., 0]
        return g('sol.R', 'sol.G', 'sol.B'), g('himmel.R', 'himmel.G', 'himmel.B'), d.astype(np.float32)
