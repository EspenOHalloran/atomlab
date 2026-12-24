# Stenene tæt på i Stå på Mars ved Jezero, lavet i Blender (24. december 2026, docs/prompt-mars-jord.md, "Stenene fra Blender").
# Hver sten er en klods, der er brudt af planer og skåle, slidt af vinden, med huller, revner og lag, tegnet efter Perseverances
# fotos. Først i høj opløsning (en afstandsfunktion i et gitter, ca. 150.000 trekanter), så gjort enklere af Blender til fire
# niveauer (NIVEAUER trekanter). Normalerne, krogene (AO) og farvetonen fra den fine sten bages i ét fælles billede.
#
# Billedet slås op efter retningen fra stenens midte og ikke med uv-koordinater: Kuglen af retninger er foldet ud til en firkant
# (oktaeder, toppen i midten, bunden i hjørnerne). Så passer det samme billede til alle niveauer. Hver sten har sin firkant.
#   jezero-sten.webp   normalen (rg, foldet ud på samme måde), krogene (b) og farvetonen (a, 0,5 er stenens egen)
#   jezero-sten.json   formerne: punkterne i 16 bit og trekanterne (base64), bunden i 0 og højden 1
# Kør: python3 lav_sten.py [--kun 0] [--kig mappe]     (kræver bpy 5.3.1, numpy, scipy, scikit-image og pillow, ca. 1 minut pr. sten)
import base64
import json
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

HER = os.path.dirname(os.path.abspath(__file__))
UD = f'{HER}/landskab'
KIG = sys.argv[sys.argv.index('--kig') + 1] if '--kig' in sys.argv else None
KUN = [int(x) for x in sys.argv[sys.argv.index('--kun') + 1].split(',')] if '--kun' in sys.argv else None
N = 200  # gitteret på hver led
G = 1.15  # gitteret går fra -G til G
NIVEAUER = [90, 320, 1000, 1600]  # trekanter (js/maaner/blokke.js vælger efter størrelsen på skærmen)
FELT = 384  # punkter pr. sten i billedet (hver led)
STRÅLER = 96  # til krogene
LANG = 0.45  # så langt ser strålerne efter noget, der skygger (stenens højde er 1)

# brud: antal planer. skål: antal skålformede brud. slid: hvor runde kanterne er. huller: hvor mange (0-1) og hvor store.
# lag: hvor tydelige de vandrette lag er. revner: antal. form: strakt (øst, op, syd) før bruddene.
STEN = [
    # En kantet klods med skår og en revne
    {'frø': 11, 'form': (1.0, 0.72, 0.8), 'brud': 9, 'skål': 4, 'slid': 0.02, 'huller': 0.9, 'hulstr': (0.02, 0.075), 'lag': 0.0, 'revner': 1},
    # Fuld af huller (gasbobler i størknet lava), lidt rundere
    {'frø': 23, 'form': (0.95, 0.85, 0.85), 'brud': 7, 'skål': 2, 'slid': 0.05, 'huller': 2.6, 'hulstr': (0.022, 0.1), 'lag': 0.0, 'revner': 0},
    # En flad flage af et klippelag
    {'frø': 34, 'form': (1.05, 0.5, 0.85), 'brud': 8, 'skål': 3, 'slid': 0.015, 'huller': 0.35, 'hulstr': (0.018, 0.05), 'lag': 0.045, 'revner': 0},
    # En skarp splint
    {'frø': 47, 'form': (1.1, 0.8, 0.62), 'brud': 6, 'skål': 5, 'slid': 0.012, 'huller': 0.3, 'hulstr': (0.018, 0.045), 'lag': 0.0, 'revner': 0},
    # Slidt af vinden: bløde rygge og få huller
    {'frø': 58, 'form': (1.0, 0.7, 0.75), 'brud': 8, 'skål': 5, 'slid': 0.07, 'huller': 0.8, 'hulstr': (0.025, 0.085), 'lag': 0.0, 'revner': 0},
    # En klods i lag, der er revnet
    {'frø': 69, 'form': (0.95, 0.8, 0.85), 'brud': 10, 'skål': 2, 'slid': 0.02, 'huller': 0.5, 'hulstr': (0.018, 0.06), 'lag': 0.03, 'revner': 2},
]


def støj(r, s, takket=False):
    """Blød støj i gitteret med bølgelængden ca. s (gitterets enhed), -1 til 1. takket: med skarpe rygge."""
    a = gaussian_filter(r.standard_normal((N, N, N)).astype(np.float32), s / (2 * G) * N * 0.28, mode='wrap')
    a /= a.std() * 2.2
    return 1 - 2 * np.abs(a) if takket else a


def blød_maks(a, b, k):
    h = np.clip(0.5 + 0.5 * (a - b) / k, 0, 1)
    return b + (a - b) * h + k * h * (1 - h)


def afstand(S):
    """Afstanden til stenens overflade i hvert punkt af gitteret (under 0: inde i stenen). y er op."""
    r = np.random.default_rng(S['frø'])
    akse = np.linspace(-G, G, N, dtype=np.float32)
    X, Y, Z = np.meshgrid(akse, akse, akse, indexing='ij')
    form = np.array(S['form'])
    f = (np.sqrt((X / form[0]) ** 2 + (Y / form[1]) ** 2 + (Z / form[2]) ** 2) - 1) * form.min()
    # Planerne: bruddene. Hver er lidt bulet, og kanterne er skarpe, undtagen nogle få, som vinden har slidt runde.
    uro = [støj(r, 0.9), støj(r, 0.5), støj(r, 0.22)]
    n0 = []
    for k in range(S['brud']):
        for _ in range(60):  # (spredt, så to brud ikke ligger oven i hinanden)
            n = r.normal(size=3) * np.array([1, 0.75, 1])
            n /= np.linalg.norm(n)
            if all(np.dot(n, q) < 0.72 for q in n0):
                break
        n0.append(n)
        støtte = np.linalg.norm(n * form)  # (ellipsoidens afstand i den retning)
        d = støtte * (0.58 + 0.24 * r.random())
        flyt = np.roll(uro[0], r.integers(0, N, 3), (0, 1, 2)) * 0.06 + np.roll(uro[1], r.integers(0, N, 3), (0, 1, 2)) * 0.035 + np.roll(uro[2], r.integers(0, N, 3), (0, 1, 2)) * 0.012
        plan = X * n[0] + Y * n[1] + Z * n[2] - d + flyt
        f = blød_maks(f, plan, S['slid'] * (4.5 if k % 4 == 3 else 1.0))
    # Skålformede brud: en stor kugle taget af kanten, hvor to brud mødes (som når en flis springer af)
    for k in range(S['skål']):
        i, j = r.choice(len(n0), 2, replace=False)
        n = n0[i] + n0[j]
        n /= np.linalg.norm(n) + 1e-6
        rk = 0.35 + 0.5 * r.random()
        t = np.linspace(0, G, 200)
        linje = np.clip(((t[:, None] * n + G) / (2 * G) * (N - 1)).round().astype(int), 0, N - 1)
        kant = t[np.argmax(f[linje[:, 0], linje[:, 1], linje[:, 2]] > 0)]
        c = n * (kant + rk - 0.05 - 0.08 * r.random())
        kugle = rk - np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2) + uro[2] * 0.012
        f = blød_maks(f, kugle, S['slid'] * 0.7)
    # Lag: siderne træder ind og ud i tynde trin
    if S['lag']:
        h = (Y + 0.05 * uro[0] + 0.12 * X) / 0.085
        i = np.floor(h)
        trin = np.random.default_rng(S['frø'] + 5).random(200)[(i.astype(int) + 100)]
        f = f + S['lag'] * (trin - 0.5) * np.clip(1 - np.abs(Y) / 0.9, 0, 1)
    grov = f.astype(np.float32)  # (til niveauerne: uden revner og huller, som er i billedet)
    # Revner: smalle spalter, der kommer og går
    for k in range(S['revner']):
        n = r.normal(size=3)
        n /= np.linalg.norm(n)
        p = np.abs(X * n[0] + Y * n[1] + Z * n[2] - 0.35 * (r.random() - 0.5) + 0.07 * uro[1] + 0.02 * uro[2])
        åben = np.clip(np.roll(uro[0], r.integers(0, N, 3), (0, 1, 2)) * 1.4 + 0.45, 0, 1)
        f = np.maximum(f, np.minimum((0.024 * åben - p) * 1.0, f + 0.09))
    # Ruheden: fint korn, og lidt mere i pletter
    f = f + 0.009 * uro[2] * (0.7 + 0.6 * uro[0]) + 0.006 * støj(r, 0.08, takket=True) * np.clip(0.6 + 0.8 * np.roll(uro[0], 61, 2), 0, 1.4)
    # Huller fra gasbobler og vinden: halvkugler i overfladen, i pletter og mest på nogle af bruddene
    if S['huller']:
        a, b = S['hulstr']
        tæt = np.argwhere(np.abs(f) < 1.2 * G / N)
        antal = int(900 * S['huller'])
        c = tæt[r.choice(len(tæt), antal)]
        plet = np.roll(uro[0], 37, 0)[c[:, 0], c[:, 1], c[:, 2]]
        c = c[r.random(antal) < np.clip(0.25 + 0.9 * plet, 0.04, 1)]
        rh = a * (1 - r.random(len(c)) * (1 - (a / b) ** 1.8)) ** (-1 / 1.8)
        c = c / (N - 1) * 2 * G - G
        q = np.argwhere(np.abs(f) < b + 0.02)
        P = q / (N - 1) * 2 * G - G
        v = f[q[:, 0], q[:, 1], q[:, 2]]
        # (hvert punkts nærmeste huller: afstanden til kanten af dem)
        d, i = cKDTree(c).query(P, k=min(6, len(c)), distance_upper_bound=b * 1.5, workers=-1)
        dyb = np.where(np.isfinite(d), np.append(rh, 0)[i] - d, -9).max(1)
        v = blød_maks(v, dyb.astype(np.float32), 0.008)
        f[q[:, 0], q[:, 1], q[:, 2]] = v
    return f.astype(np.float32), gaussian_filter(grov, 0.8)


def net_af(punkter, trekanter, navn):
    me = bpy.data.meshes.new(navn)
    me.from_pydata(punkter.tolist(), [], trekanter.tolist())
    me.update()
    o = bpy.data.objects.new(navn, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def tal_af(o):
    me = o.data
    p = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', p)
    me.calc_loop_triangles()
    t = np.zeros(len(me.loop_triangles) * 3, np.int32)
    me.loop_triangles.foreach_get('vertices', t)
    return p.reshape(-1, 3), t.reshape(-1, 3)


def form_af(f, navn):
    """Overfladen, hvor afstanden er 0, som en form i Blender: kun det største stykke (et brud kan skille en flis af)."""
    p, t, *_ = marching_cubes(f, 0.0, spacing=(2 * G / (N - 1),) * 3, allow_degenerate=False)
    dele, nr = connected_components(coo_matrix((np.ones(len(t) * 2), (t[:, :2].T.ravel(), t[:, 1:].T.ravel())), (len(p),) * 2), directed=False)
    stor = nr == np.bincount(nr).argmax()
    ny = np.cumsum(stor) - 1
    o = net_af(p[stor] - G, ny[t[stor[t[:, 0]]]][:, ::-1], navn)
    return (o, *tal_af(o))


def enklere(o, antal):
    """En kopi med højst antal trekanter (Blenders Decimate: de flade dele mister først deres punkter)."""
    k = o.copy()
    k.data = o.data.copy()
    bpy.context.scene.collection.objects.link(k)
    m = k.modifiers.new('enklere', 'DECIMATE')
    m.ratio = antal / len(o.data.polygons)
    m.use_collapse_triangulate = True
    ev = k.evaluated_get(bpy.context.evaluated_depsgraph_get())
    k2 = bpy.data.objects.new('lod', bpy.data.meshes.new_from_object(ev))
    ud = tal_af(k2)
    bpy.data.objects.remove(k)
    bpy.data.objects.remove(k2)
    return ud


def fold(d):
    """Retningen (n × 3, y op) foldet ud til firkanten, -1 til 1 (som stenUv i blokke.js)."""
    d = d / np.abs(d).sum(1, keepdims=True)
    p = d[:, [0, 2]]
    s = np.where(p >= 0, 1.0, -1.0)
    return np.where(d[:, 1:2] >= 0, p, (1 - np.abs(p[:, ::-1])) * s)


def fold_ind(p):
    """Det omvendte: punktet i firkanten til retningen."""
    y = 1 - np.abs(p).sum(1)
    s = np.where(p >= 0, 1.0, -1.0)
    xz = np.where(y[:, None] >= 0, p, (1 - np.abs(p[:, ::-1])) * s)
    d = np.stack([xz[:, 0], y, xz[:, 1]], 1)
    return d / np.linalg.norm(d, axis=1, keepdims=True)


def bag(punkter, trekanter, S):
    """Normalen, krogene og tonen i hver retning, set udefra (den yderste flade)."""
    r = np.random.default_rng(S['frø'] + 900)
    træ = BVHTree.FromPolygons(punkter.tolist(), trekanter.tolist())
    # Glatte normaler i punkterne (vægtet med fladernes størrelse)
    fn = np.cross(punkter[trekanter[:, 1]] - punkter[trekanter[:, 0]], punkter[trekanter[:, 2]] - punkter[trekanter[:, 0]])
    vn = np.zeros_like(punkter)
    for k in range(3):
        np.add.at(vn, trekanter[:, k], fn)
    vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12
    # Krogene i punkterne (hver fjerde punkt, resten fra naboerne): stråler ud over fladen, flest langs normalen
    valgt = np.arange(0, len(punkter), 4)
    ao = np.zeros(len(valgt))
    z = np.sqrt(1 - (np.arange(STRÅLER) + 0.5) / STRÅLER)  # (cosinus-fordelt)
    v = np.arange(STRÅLER) * 2.399963
    lokal = np.stack([np.sqrt(1 - z * z) * np.cos(v), np.sqrt(1 - z * z) * np.sin(v), z], 1)
    for i, j in enumerate(valgt):
        n = vn[j]
        t = np.cross(n, (0, 1, 0) if abs(n[1]) < 0.9 else (1, 0, 0))
        t /= np.linalg.norm(t)
        b = np.cross(n, t)
        a = r.random() * 6.283
        t, b = t * np.cos(a) + b * np.sin(a), b * np.cos(a) - t * np.sin(a)
        R = lokal[:, :1] * t + lokal[:, 1:2] * b + lokal[:, 2:] * n
        p = Vector((punkter[j] + n * 0.006).tolist())
        ramt = 0.0
        for q in R.tolist():
            h = træ.ray_cast(p, q, LANG)
            if h[0] is not None:
                ramt += 1 - h[3] / LANG * 0.5
        ao[i] = 1 - ramt / STRÅLER
    d, i = cKDTree(punkter[valgt]).query(punkter, k=6, workers=-1)
    w = np.exp(-(d / 0.012) ** 2) + 1e-6
    ao = (ao[i] * w).sum(1) / w.sum(1)
    # Billedet: en stråle ind mod midten fra hvert punkt i firkanten
    g = (np.arange(FELT) + 0.5) / FELT * 2 - 1
    U, V = np.meshgrid(g, g)
    D = fold_ind(np.stack([U.ravel(), V.ravel()], 1))
    midt = np.array([0, 0.5, 0])
    ud = np.zeros((FELT * FELT, 4), np.float32)
    for k, dd in enumerate(D):
        h = træ.ray_cast(Vector((midt + dd * 3).tolist()), Vector((-dd).tolist()), 6)
        if h[0] is None:
            ud[k] = (*dd, 1)
            continue
        t = trekanter[h[2]]
        q = np.array(h[0])
        # (vægtet efter afstanden til hjørnerne: trekanterne er mindre end billedets punkter)
        w = 1 / (np.linalg.norm(punkter[t] - q, axis=1) + 1e-5)
        w /= w.sum()
        ud[k, :3] = w @ vn[t]
        ud[k, 3] = w @ ao[t]
    return ud.reshape(FELT, FELT, 4), midt


def tone_af(S, ud):
    """Farvetonen: støv i det flade og lyse kanter, hvor vinden har slidt, og pletter (0,5: stenens egen farve)."""
    n = ud[..., :3] / (np.linalg.norm(ud[..., :3], axis=2, keepdims=True) + 1e-9)
    r = np.random.default_rng(S['frø'] + 901)
    plet = sum(gaussian_filter(r.standard_normal((FELT, FELT)), s, mode='reflect') * s for s in (6, 14, 30))
    plet /= plet.std() * 2.5
    støv = np.clip((n[..., 1] - 0.55) / 0.4, 0, 1) * 0.10
    return np.clip(0.5 + 0.10 * plet + støv, 0, 1)


def kig(punkter, trekanter, navn):
    """Et billede af den fine sten i Blender (sol fra siden), til at rette formen."""
    o = net_af(punkter[:, [0, 2, 1]] * np.array([1, -1, 1]), trekanter, 'kig')
    o.data.polygons.foreach_set('use_smooth', np.ones(len(trekanter), bool))
    m = bpy.data.materials.new('sten')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.21, 0.145, 0.10, 1)
    b.inputs['Roughness'].default_value = 0.95
    o.data.materials.append(m)
    sc = bpy.context.scene
    for q in sc.objects:
        q.hide_render = q != o
    l = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN'))
    l.data.energy, l.data.angle, l.rotation_euler = 5, 0.006, (0.9, 0.1, 0.9)
    k = bpy.data.objects.new('kam', bpy.data.cameras.new('kam'))
    k.data.lens = 60
    k.location = (0.6, -4.6, 2.9)
    k.rotation_euler = (Vector((0, 0, 0.45)) - k.location).to_track_quat('-Z', 'Y').to_euler()
    for q in (l, k):
        sc.collection.objects.link(q)
    sc.camera = k
    w = bpy.data.worlds.new('himmel')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.40, 0.28, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    sc.world = w
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = False
    sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x, sc.render.resolution_y = 720, 520
    sc.render.filepath = navn
    bpy.ops.render.render(write_still=True)
    for q in (o, l, k):
        bpy.data.objects.remove(q)


bpy.ops.wm.read_factory_settings(use_empty=True)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
valgte = [S for i, S in enumerate(STEN) if KUN is None or i in KUN]
søjler = int(np.ceil(np.sqrt(len(valgte))))
rækker = int(np.ceil(len(valgte) / søjler))
atlas = np.zeros((rækker * FELT, søjler * FELT, 4), np.float32)
data = {'felter': [søjler, rækker], 'felt': FELT, 'enhed': 0, 'sten': []}
STØRST = 1.6  # punkterne gemmes fra -STØRST til STØRST i 16 bit
data['enhed'] = STØRST / 32767
for nr, S in enumerate(valgte):
    t0 = time.time()
    f, grov = afstand(S)
    o, fp, ft = form_af(f, 'fin')
    g, gp, _ = form_af(grov, 'grov')
    y0, y1 = fp[:, 1].min(), fp[:, 1].max()
    flyt = np.array([-(fp[:, 0].min() + fp[:, 0].max()) / 2, -y0, -(fp[:, 2].min() + fp[:, 2].max()) / 2])
    # (bunden i 0 og højden 1. Siderne som formlens sten: største bredde ca. 1,7 gange stenens mål d)
    bred = 1.7 / max(np.ptp(fp[:, 0]), np.ptp(fp[:, 2]))
    skala = np.array([bred, 1 / (y1 - y0), bred])
    fp, gp = (fp + flyt) * skala, (gp + flyt) * skala
    for ob, q in ((o, fp), (g, gp)):
        ob.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
        ob.data.update()
    # (vender fladerne udad?)
    rum = np.einsum('ij,ij->', fp[ft[:, 0]], np.cross(fp[ft[:, 1]], fp[ft[:, 2]]))
    if rum < 0:
        ft = ft[:, ::-1]
    if KIG:
        os.makedirs(KIG, exist_ok=True)
        kig(fp * np.array([1, 0.62, 1]), ft, f'{KIG}/sten-{nr}.png')  # (0,62: som de fleste i programmet, fladere)
        if '--kun-kig' in sys.argv:
            print(f'sten {nr}: {len(ft)} trekanter, {time.time() - t0:.0f} s', flush=True)
            continue
    ud, midt = bag(fp, ft, S)
    n = ud[..., :3] / (np.linalg.norm(ud[..., :3], axis=2, keepdims=True) + 1e-9)
    felt = atlas[(nr // søjler) * FELT:(nr // søjler + 1) * FELT, (nr % søjler) * FELT:(nr % søjler + 1) * FELT]
    felt[..., :2] = fold(n.reshape(-1, 3)).reshape(FELT, FELT, 2) * 0.5 + 0.5
    felt[..., 2] = ud[..., 3]
    felt[..., 3] = tone_af(S, ud)
    niv = []
    for antal in NIVEAUER:
        q, tr = enklere(g, antal)
        if np.einsum('ij,ij->', q[tr[:, 0]], np.cross(q[tr[:, 1]], q[tr[:, 2]])) < 0:
            tr = tr[:, ::-1]
        niv.append({'p': b64(np.round(np.clip(q / STØRST, -1, 1) * 32767).astype('<i2')), 't': b64(tr.astype('<u2')), 'n': [len(q), len(tr)]})
    data['sten'].append(niv)
    print(f'sten {nr}: {len(ft)} trekanter fint, niveauerne {[x["n"] for x in niv]}, krogene i middel {ud[..., 3].mean():.2f}, {time.time() - t0:.0f} s', flush=True)
if '--kun-kig' not in sys.argv:
    im = np.clip(np.round(atlas * 255), 0, 255).astype(np.uint8)
    # (uden tab til prøver: Image.save(lossless=True))
    Image.fromarray(im).save(f'{UD}/jezero-sten.webp', quality=78, method=6, exact=True, alpha_quality=80)
    with open(f'{UD}/jezero-sten.json', 'w') as f:
        json.dump(data, f, separators=(',', ':'))
    for navn in ('jezero-sten.webp', 'jezero-sten.json'):
        print(f'{navn}: {os.path.getsize(f"{UD}/{navn}") / 1024:.0f} KB')
