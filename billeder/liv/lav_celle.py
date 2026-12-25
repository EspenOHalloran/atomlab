# Cellens faste former til skitsen af en ny celle (?celle=ny, docs/review-liv.md): netværket om kernen (ER), Golgi og mitokondrierne.
# Hver form tegnes som en afstandsfunktion i et gitter, gøres til en overflade, gøres enklere i Blender og får sine kroge (AO) regnet med
# stråler. Formerne er ikke skåret over: Snittet laves i browseren (js/liv/celle-ny.js), så det kan åbne sig.
# Målestok: 1 µm = 2,35 enheder (cellekernen er 6 µm = 14 enheder). Netværkets lag, Golgi og hinderne er gjort tykkere, end de er.
#   celle.glb / celle-lille.glb   former: net, golgi, mito0-2 (åbne, med folder) og bean0-1 (enkle, til dem, der ikke er skåret)
#                                 punkternes farve: r = kroge (AO), g = 1 på folderne inde i mitokondriet, b = tyndt (lyset går igennem)
#   celle.json                    pladserne: [form, x, y, z, qx, qy, qz, qw, størrelse]
# Kør: python3 lav_celle.py [--kun net,golgi,mito]     (kræver bpy 5.3.1, numpy, scipy, scikit-image, OpenEXR og pillow, ca. 1½ minut)
import json
import os
import sys
import time

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HER))
import blender_faelles as F  # noqa: E402
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
from scipy.ndimage import gaussian_filter, map_coordinates, zoom  # noqa: E402
from scipy.sparse import coo_matrix  # noqa: E402
from scipy.sparse.csgraph import connected_components  # noqa: E402
from skimage.measure import marching_cubes  # noqa: E402

rng = np.random.default_rng(11)
KERNE = np.array([-2.0, 1.0, 0.0])  # som i js/liv/celle.js
R_KERNE = 7.0
SNIT = 4.0  # snittets højde over cellens midte (z), som i js/liv/celle-ny.js


def støj(form, størrelse, frø):
    """Blød støj (-1 til 1) i et gitter. størrelse: bølgernes størrelse i gitterpunkter."""
    lille = [max(4, int(np.ceil(n / størrelse)) + 3) for n in form]
    a = np.random.default_rng(frø).normal(size=lille).astype(np.float32)
    a = zoom(a, [n / m for n, m in zip(form, lille)], order=3)[:form[0], :form[1], :form[2]]
    return a / (np.abs(a).max() * 0.6)


def smax(a, b, k):
    h = np.clip(0.5 - 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h + k * h * (1 - h)


smin = lambda a, b, k: -smax(-a, -b, k)


def net_af(d, trin, start, mindst=400):
    """Overfladen af en afstandsfunktion, uden løse småstykker."""
    v, f, _, _ = marching_cubes(d, 0.0, spacing=(trin,) * 3)
    v += np.array(start)
    m = coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (len(v), len(v)))
    _, mærke = connected_components(m, directed=False)
    stor = np.bincount(mærke[f[:, 0]]) >= mindst
    f = f[stor[mærke[f[:, 0]]]]
    brugt, ny = np.unique(f, return_inverse=True)
    return v[brugt], ny.reshape(-1, 3)


def objekt(navn, v, f, trekanter):
    """Et objekt i Blender med højst så mange trekanter."""
    me = bpy.data.meshes.new(navn)
    me.from_pydata([F.P(*p) for p in v.tolist()], [], f.tolist())
    o = bpy.data.objects.new(navn, me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    if len(f) > trekanter:
        m = o.modifiers.new('enklere', 'DECIMATE')
        m.ratio = trekanter / len(f)
        bpy.ops.object.modifier_apply(modifier=m.name)
    me = o.data
    me.shade_smooth()
    me.uv_layers.new(name='uv')
    return o


def kroge(o, lang, stråler=72, ekstra=None, tyk=0.0):
    """Udsynet (0-1) i hvert punkt, og hvor tyndt der er lige under det (til lyset, der går igennem)."""
    me = o.data
    n = len(me.vertices)
    co = np.zeros(n * 3, np.float32)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    no = np.zeros(n * 3, np.float32)
    me.vertex_normals.foreach_get('vector', no)
    no = no.reshape(-1, 3)
    P = [tuple(p) for p in co]
    T = [tuple(p.vertices) for p in me.polygons]
    if ekstra:
        k = len(P)
        P += ekstra[0]
        T += [tuple(i + k for i in t) for t in ekstra[1]]
    træ = BVHTree.FromPolygons(P, T)
    g = (1 + 5 ** 0.5) / 2
    i = np.arange(stråler)
    z = np.sqrt(1 - (i + 0.5) / stråler)  # vægtet efter cosinus
    a = 2 * np.pi * i / g
    H = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], 1)
    ud, tynd = np.zeros(n), np.zeros(n)
    for q in range(n):
        w = no[q]
        u = np.cross(w, (0, 0, 1) if abs(w[2]) < 0.9 else (1, 0, 0))
        u /= np.linalg.norm(u) + 1e-9
        D = H[:, :1] * u + H[:, 1:2] * np.cross(w, u) + H[:, 2:] * w
        fra = Vector(co[q] + w * 0.02)
        s = 0.0
        for d in D:
            h = træ.ray_cast(fra, Vector(d), lang)
            s += 1.0 if h[0] is None else (h[3] / lang) ** 0.7 * 0.6
        ud[q] = s / stråler
        if tyk:
            h = træ.ray_cast(Vector(co[q] - w * 0.02), Vector(-w), tyk)
            tynd[q] = 0.0 if h[0] is None else 1 - h[3] / tyk
    return ud, tynd


# ---------- Netværket om kernen (ER) ----------
# Lagene hænger sammen gennem skruer ("som i et parkeringshus", Terasaki m.fl. 2013): Lagets nummer vokser med 1, når man går rundt om en akse.
def lav_net():
    trin, G = 0.105, 14.6
    n = int(2 * G / trin)
    ax = (np.arange(n) * trin - G).astype(np.float32)
    x, y, z = np.meshgrid(ax, ax, ax, indexing='ij')
    r = np.sqrt(x * x + y * y + z * z) + 1e-6
    s, t = 1.02, 0.36
    r2 = r + 0.42 * støj(r.shape, 38, 3) * np.clip((r - 7.6) / 1.5, 0, 1)
    L = (r2 - 8.0) / s
    for a, tegn in (((0.75, 0.55, 0.42), 1), ((-0.6, -0.5, 0.62), -1), ((0.1, -0.95, 0.2), 1), ((-0.7, 0.62, 0.3), -1)):
        a = np.array(a) / np.linalg.norm(a)
        u = np.cross(a, (0, 0, 1))
        u /= np.linalg.norm(u)
        w = np.cross(a, u)
        L += tegn * np.arctan2(x * u[0] + y * u[1] + z * u[2], x * w[0] + y * w[1] + z * w[2]).astype(np.float32) / (2 * np.pi)
    d = np.abs(L - np.round(L)) * s - t / 2
    # Hvor langt ud netværket når, afhænger af retningen: store lapper til venstre og nede til højre, næsten intet mod Golgi
    lap = np.zeros_like(r) + 0.6
    for a, h, b in (((-0.95, -0.12, 0.25), 5.4, 1.5), ((0.35, -0.9, 0.2), 5.0, 1.7), ((-0.2, 0.85, 0.1), 3.6, 2.2), ((0.3, 0.1, -0.95), 4.6, 1.2), ((0.9, -0.3, -0.1), 2.6, 3.0)):
        a = np.array(a) / np.linalg.norm(a)
        c = (x * a[0] + y * a[1] + z * a[2]) / r
        lap = np.maximum(lap, h * np.exp(-b * (1 - c) ** 1.2 * 2.2))
    yder = R_KERNE + 0.75 + lap + 0.75 * støj(r.shape, 30, 5)
    d = smax(d, (r - yder) * 0.8, 0.3)
    # Huller i lagene, flest ude ved kanten
    hul = støj(r.shape, 11, 7) - 0.62 + 0.5 * np.clip((yder - r) / 2.5, 0, 1)
    d = smax(d, hul * 1.6, 0.25)
    d = smax(d, R_KERNE + 0.42 - r, 0.12)
    # Ikke uden for cellen
    d = smax(d, np.sqrt((x + KERNE[0]) ** 2 + (y + KERNE[1]) ** 2 + (z + KERNE[2]) ** 2) - 18.6, 0.3)
    v, f = net_af(gaussian_filter(d.astype(np.float32), 0.6), trin, (-G,) * 3, 3000)
    return v + KERNE, f, d, ax


# ---------- Golgi: en stak af bøjede sække ----------
GOLGI = np.array([9.6, 5.4, 1.6])
GOLGI_AKSE = np.array([0.80, 0.52, 0.18]) / np.linalg.norm([0.80, 0.52, 0.18])  # væk fra kernen


def lav_golgi():
    trin = 0.07
    B = np.array([5.2, 3.0, 4.2])
    X, Y, Z = np.meshgrid(*[np.arange(-b, b, trin, np.float32) for b in B], indexing='ij')
    d = np.full(X.shape, 9.0, np.float32)
    for i in range(6):
        ρ = np.sqrt((X / 1.35) ** 2 + Z * Z)
        rand = støj(X.shape, 26, 20 + i)
        R = 2.75 - 0.2 * abs(i - 2) + 0.55 * rand
        yy = Y - (i - 2.5) * 0.56 + 0.075 * ρ * ρ - 0.35 + 0.09 * støj(X.shape, 22, 30 + i)
        tyk = 0.10 + 0.13 * np.clip((ρ - R + 1.0) / 1.0, 0, 1) ** 2
        q = smax(np.abs(yy) - tyk, (ρ - R) * 0.9, 0.16)
        q = smax(q, (støj(X.shape, 7, 40 + i) - 0.74 + 0.9 * np.clip((R - ρ) / 1.0, 0, 1)) * 0.9, 0.12)
        d = np.minimum(d, q)
    v, f = net_af(gaussian_filter(d, 0.5), trin, -B, 500)
    # Sæt den på plads: stakkens akse (y) væk fra kernen, den lange led i snittets plan
    w = GOLGI_AKSE
    u = np.cross((0, 0, 1), w)
    u /= np.linalg.norm(u)
    M = np.stack([-u, w, np.cross(-u, w)], 1)
    return v @ M.T + GOLGI, f


# ---------- Mitokondrierne: en dobbelt hinde, og den inderste er foldet ----------
def lav_mito(lang, bøj, frø, åben):
    trin = 0.05 if åben else 0.09
    r = 0.80
    B = np.array([lang / 2 + r + 0.3, r + abs(bøj) + 0.4, r + 0.35])
    X, Y, Z = np.meshgrid(*[np.arange(-b, b, trin, np.float32) for b in B], indexing='ij')
    midt = bøj * (1 - (2 * X / lang) ** 2)  # buen
    sx = np.clip(X, -lang / 2, lang / 2)
    y = Y - bøj * (1 - (2 * sx / lang) ** 2)
    rr = r * (1 + 0.10 * np.sin(X * 1.7 + frø) + 0.07 * støj(X.shape, 24, frø))
    tube = (np.sqrt((X - sx) ** 2 + y * y + Z * Z) - rr) * 0.95
    del midt
    if not åben:
        v, f = net_af(tube, trin, -B, 50)
        return v, f, np.zeros(len(v))
    ydre = np.abs(tube + 0.055) - 0.055  # den yderste hinde
    inde = tube + 0.17
    d = np.maximum(ydre, 0)
    d = np.where(ydre < 0, ydre, d)
    # Folderne: skiver på tværs, skiftevis fra hver sin side, lidt skæve og bølgede
    bølge = 0.16 * støj(X.shape, 12, frø + 1) + 0.10 * y
    afst = 0.46
    folder = np.full(X.shape, 9.0, np.float32)
    for k, c in enumerate(np.arange(-lang / 2 - 0.3, lang / 2 + 0.31, afst)):
        side = 1 if k % 2 else -1
        a = 0.5 * np.sin(k * 2.1 + frø)
        ud = side * (y * np.cos(a) + Z * np.sin(a))
        plade = np.abs(X - c - bølge) - 0.075
        folder = np.minimum(folder, smax(plade, -(ud + r * (0.42 + 0.2 * np.sin(k * 1.3))), 0.10))
    skal = np.abs(inde + 0.045) - 0.045
    folder = smin(np.maximum(folder, inde), skal, 0.10)
    d = np.minimum(d, folder)
    v, f = net_af(gaussian_filter(d, 0.45), trin, -B, 200)
    ij = ((v + B) / trin).T
    return v, f, (map_coordinates(tube, ij, order=1) < -0.13).astype(float)


KUN = sys.argv[sys.argv.index('--kun') + 1].split(',') if '--kun' in sys.argv else ['net', 'golgi', 'mito']
bpy.ops.wm.read_factory_settings(use_empty=True)
former = {}
t0 = time.time()
if 'net' in KUN:
    v, f, D_NET, AX = lav_net()
    former['net'] = (v, f, None)
    print(f'net {len(f)} trekanter, {time.time() - t0:.0f} s', flush=True)
if 'golgi' in KUN:
    v, f = lav_golgi()
    former['golgi'] = (v, f, None)
    print(f'golgi {len(f)} trekanter, {time.time() - t0:.0f} s', flush=True)
MITO = [(4.0, 0.25, 1), (5.6, -0.6, 2), (3.0, 0.1, 5)]
if 'mito' in KUN:
    for i, (l, b, fr) in enumerate(MITO):
        former[f'mito{i}'] = lav_mito(l, b, fr, True)
    for i, (l, b, fr) in enumerate([(4.4, 0.5, 3), (7.0, -1.0, 4)]):
        former[f'bean{i}'] = lav_mito(l, b, fr, False)
    print(f'mito {[len(former[k][1]) for k in former if k[:2] in ("mi", "be")]} trekanter, {time.time() - t0:.0f} s', flush=True)

# Kernen skygger for netværket
kug = []
g = 24
for i in range(g + 1):
    for j in range(2 * g):
        a, b = np.pi * i / g, np.pi * j / g
        kug.append(F.P(*(KERNE + (R_KERNE - 0.05) * np.array([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)]))))
kflader = [(i * 2 * g + j, (i + 1) * 2 * g + j, (i + 1) * 2 * g + (j + 1) % (2 * g), i * 2 * g + (j + 1) % (2 * g)) for i in range(g) for j in range(2 * g)]

ANTAL = {'': {'net': 21000, 'golgi': 7000, 'mito0': 4200, 'mito1': 5200, 'mito2': 3400, 'bean0': 260, 'bean1': 380},
         '-lille': {'net': 11000, 'golgi': 3600, 'mito0': 4000, 'mito1': 5000, 'mito2': 3200, 'bean0': 150, 'bean1': 220}}
for udgave, tal in ANTAL.items():
    O, ud = {}, {}
    for navn, (v, f, inde) in former.items():
        o = objekt(navn + udgave, v, f, tal[navn])
        o.name = navn
        lang, tyk = {'net': (2.2, 0.6), 'golgi': (1.6, 0.5)}.get(navn, (0.7, 0.3))
        ao, tynd = kroge(o, lang, 72 if not udgave else 40, (kug, kflader) if navn == 'net' else None, tyk)
        c = np.ones((len(ao), 4), np.float32)
        c[:, 0], c[:, 2] = ao, tynd
        c[:, 1] = 0
        if inde is not None and inde.any():  # folderne: slås op i det fine net
            from scipy.spatial import cKDTree
            co = np.zeros(len(o.data.vertices) * 3, np.float32)
            o.data.vertices.foreach_get('co', co)
            co = co.reshape(-1, 3)
            c[:, 1] = inde[cKDTree(np.array([F.P(*p) for p in v])).query(co)[1]]
        O[navn], ud[navn] = o, c
        print(f'  {navn}{udgave}: {len(o.data.polygons)} trekanter, udsyn {ao.mean():.2f}', flush=True)
    F.gem_glb(O, ud, [], f'{HER}/celle{udgave}.glb')
    for o in O.values():
        bpy.data.objects.remove(o)

# ---------- Pladserne: mitokondrierne må ikke gå gennem netværket, Golgi, kernen, hinden eller hinanden ----------
if {'net', 'mito', 'golgi'} <= set(KUN):
    from scipy.spatial import cKDTree
    G_PKT = cKDTree(former['golgi'][0][::7])
    taget = []

    def fri(pkt, luft):
        q = pkt - KERNE
        if (np.linalg.norm(q, axis=1) < R_KERNE + 0.9 + luft).any() or (np.linalg.norm(pkt, axis=1) > 18.9 - luft).any():
            return False
        ij = ((q - AX[0]) / (AX[1] - AX[0])).T
        if (map_coordinates(D_NET, ij, order=1, cval=9.0) < 0.55 + luft).any():
            return False
        if (G_PKT.query(pkt)[0] < 1.0 + luft).any():
            return False
        return not taget or cKDTree(np.concatenate(taget)).query(pkt)[0].min() > 1.75 + luft

    def ryg(lang, bøj, q, p):
        sx = np.linspace(-lang / 2, lang / 2, 9)
        lok = np.stack([sx, bøj * (1 - (2 * sx / lang) ** 2), 0 * sx], 1)
        x, y, z, w = q
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        return lok @ R.T + p
    pladser = []
    # De åbne ligger i snittets plan, så man ser folderne
    ønsker = 9
    for forsøg in range(6000):
        if len(pladser) >= ønsker:
            break
        i = int(rng.integers(3))
        a = rng.uniform(0, 2 * np.pi)
        ρ = rng.uniform(8.5, 17.5)
        p = np.array([ρ * np.cos(a), ρ * np.sin(a), SNIT - rng.uniform(0.0, 0.18)])
        v = rng.uniform(0, 2 * np.pi)
        hæld = rng.uniform(-0.10, 0.10)
        q = np.array([np.sin(hæld / 2) * np.cos(v / 2), np.sin(hæld / 2) * np.sin(v / 2), np.sin(v / 2) * np.cos(hæld / 2), np.cos(v / 2) * np.cos(hæld / 2)])
        q /= np.linalg.norm(q)
        rg = ryg(MITO[i][0], MITO[i][1], q, p)
        if fri(rg, 0.25):
            taget.append(rg)
            pladser.append([f'mito{i}', *np.round(p, 3).tolist(), *np.round(q, 4).tolist(), 1])
    åbne = len(pladser)
    for forsøg in range(9000):
        if len(pladser) >= åbne + 46:
            break
        i = int(rng.integers(2))
        d = rng.normal(size=3)
        p = d / np.linalg.norm(d) * rng.uniform(9, 18)
        if p[2] > SNIT - 1.2:
            continue
        q = rng.normal(size=4)
        q /= np.linalg.norm(q)
        l, b = [(4.4, 0.5), (7.0, -1.0)][i]
        k = rng.uniform(0.8, 1.08)
        rg = ryg(l * k, b * k, q, p)
        if rg[:, 2].max() < SNIT - 0.9 and fri(rg, 0.05):
            taget.append(rg)
            pladser.append([f'bean{i}', *np.round(p, 3).tolist(), *np.round(q, 4).tolist(), round(k, 3)])
    json.dump({'mito': pladser}, open(f'{HER}/celle.json', 'w'), separators=(',', ':'))
    print(f'{åbne} åbne og {len(pladser) - åbne} hele mitokondrier')
print(f'{time.time() - t0:.0f} s')
