# Profilen til filmen over Olympus Mons (session 6, docs/plan-olympus-film.md): hele bjerget som en udskåret plade, set skråt oppefra og helt fra siden.
#   python olympus_film_profil.py <mappe> <skraat|siden|taet|steder> [bredde] [samples]      (kræver først: lav_olympus_film.py bjerg <mappe>)
#   python olympus_film_profil.py <mappe> klip [bredde] [samples] [hver n'te]     klippet på 11 s i <mappe>/profil_klip (fortsætter, hvor den slap)
#
# Højde og bredde har det samme mål (højderne er IKKE gjort større). Klodens krumning er rettet ud, så man ser højden over landet omkring bjerget.
# Ingen luft. Solen står som i resten af filmen (kompas 73). Mount Everest (Copernicus DEM, 30 m) er sat ved siden af, målt fra havets
# overflade og op (foden er lavet af os), og Danmarks omrids (Natural Earth, 1:10 mio.) er tegnet på bjerget, alt i samme mål.
# Filerne everest.npz (h, t) og dk.npz (ringe i længde, bredde) laves af hent().
import json, math, os, sys, time
import numpy as np
from scipy import ndimage as nd
from olympus_film_scene import K, bevægelse, færdig, stråler
from olympus_film_aabning import MIDT, farvekort_vid, udsnit

SOL = (73, 11)
EV = (27.98806, 86.92506); EV_R, EV_STED = 19.0, (22.0, 338.0)  # toppen, radius (km) og pladsen på pladen (km øst og nord for midten): på sletten foran skrænten
EV_FOD = (5.0, .85)  # fra 5 km fra toppen skæres der 0,85 km af pr. km, så bjerget når ned til havets overflade (foden er altså lavet af os)
DK_MIDT = (11.62, 56.16); DK_STED = (0.0, 0.0)  # Danmark er vendt, så nord er opad i billedet, der er set fra nord
# mål (km øst, nord, op), kompas (kameraet ser mod), vinkel ned, bredde af udsnittet i km ved målet
# siden og taet: helt vandret (0,1 grad). Ved 2 grader løfter afstanden toppen 13 km i billedet, så bjerget ser for højt ud
VISNINGER = {'skraat': ((0, 22, 0), 180, 36, 930), 'siden': ((0, 0, 9), 180, .1, 700), 'taet': ((-40, 300, 9), 180, .1, 250)}
VISNINGER['kort'] = ((0, 0, 0), 0, 89.9, 1300)  # lige ovenfra, nord opad: til det lille kort (skæres til i midten)
AFSTAND = 3000.0


# Klippet: 11 sekunder, hvor det første og det sidste sekund er overgange. Skråt oppefra med Danmark, ned til helt vandret og tæt på Mount Everest.
FPS, N_KLIP = 24, 264
NED_FRA, NED_TIL = 3.3, 7.9      # sekunder: så længe kameraet synker
DK_VIS = (1.0, 1.8, 3.5, 4.4)    # omridset toner ind og ud


def blød(x): x = min(max(x, 0.), 1.); return x * x * x * (x * (6 * x - 15) + 10)


def visning(i):
    """(mål, kompas, vinkel ned, bredde) ved billede i. Kameraet står aldrig helt stille: Det glider en anelse nærmere før og efter."""
    t = i / FPS; u = blød((t - NED_FRA) / (NED_TIL - NED_FRA)); (a, k, na, ba), (b, _, nb, bb) = VISNINGER['skraat'], VISNINGER['taet']
    return tuple(np.array(a) * (1 - u) + np.array(b) * u), k, na * (1 - u) + nb * u, math.exp(math.log(ba) * (1 - u) + math.log(bb) * u) * (1 - .006 * t) * (1 - .003 * max(t - 6.5, 0) ** 2)


class Flad:
    """Som Ramme, men kloden er rettet ud: x = km mod øst langs breddegraden, y = km mod nord, z = højden."""
    def p(s, b, l, h):
        x = (np.asarray(l) - MIDT[1]) * K * np.cos(np.radians(b)); y = (np.asarray(b) - MIDT[0]) * K
        x, y, h = np.broadcast_arrays(x, y, h); return x + 0., y + 0., h + 0.


def hent(D):
    import io, tarfile, urllib.request, rasterio
    from rasterio.merge import merge
    if not os.path.exists(D + '/dk.npz'):
        t = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen('https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz').read()))
        j = json.load(t.extractfile('package/countries-10m.json')); s, o = (np.array(j['transform'][q]) for q in ('scale', 'translate')); A = [np.cumsum(np.array(a), 0) * s + o for a in j['arcs']]
        g = next(x for x in j['objects']['countries']['geometries'] if x.get('id') == '208'); ring = lambda r: np.concatenate([(A[k] if k >= 0 else A[~k][::-1])[:-1] for k in r])
        np.savez(D + '/dk.npz', *[r for r in (ring(p[0]) for p in g['arcs']) if r[:, 0].min() > 7.5 and r[:, 1].max() < 58])
    if not os.path.exists(D + '/everest.npz'):
        u = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'; n = [f'Copernicus_DSM_COG_10_N{b}_00_E0{l}_00_DEM' for b in (27, 28) for l in (86, 87)]
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'): m, T = merge([rasterio.open(u.format(x)) for x in n], bounds=(86.6, 27.65, 87.25, 28.3))
        np.savez(D + '/everest.npz', h=m[0], t=np.array([T.c, T.a, T.f, T.e]))


def simpelt(navn, farve):  # et mat materiale med farven fra nettets hjørner
    import bpy
    m = bpy.data.materials.new(navn); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); u, d, a = (N.nodes.new(q) for q in ('ShaderNodeOutputMaterial', 'ShaderNodeBsdfDiffuse', 'ShaderNodeAttribute')); a.attribute_name = 'farve'
    if farve is None: N.links.new(a.outputs['Color'], d.inputs['Color'])
    else: d.inputs['Color'].default_value = (*farve, 1)
    N.links.new(d.outputs[0], u.inputs[0]); return m


def everest(bl, D, z0):
    z = np.load(D + '/everest.npz'); h, t = z['h'], z['t']; n = 420; a = np.linspace(-EV_R, EV_R, n); r = (EV[0] + a[::-1] / 111.2 - t[2]) / t[3]; c = (EV[1] + a / (111.2 * math.cos(math.radians(EV[0]))) - t[0]) / t[1]
    H = nd.map_coordinates(h.astype(np.float32), np.meshgrid(r, c, indexing='ij'), order=1) / 1000; X, Y = np.meshgrid(a, a[::-1]); H = H * 8.849 / H.max() - EV_FOD[1] * np.maximum(np.hypot(X, Y) - EV_FOD[0], 0); ind = H > 0; H = np.maximum(H, -.5)
    P = np.stack([X + EV_STED[0], Y + EV_STED[1], H + z0], -1).reshape(-1, 3); i = np.arange(n * n).reshape(n, n); q = np.concatenate([np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3), np.stack([i[1:, :-1], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 3)]); k = ind.ravel()[q]; q = q[k.any(1)]
    gy, gx = np.gradient(H, a[1] - a[0]); flad = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); sne = np.clip((H - 4.2) / 1.5, 0, 1) * np.clip((flad - .55) / .2, 0, 1); f = (np.array([.20, .215, .25])[None, None] * (1 - sne[..., None]) + np.array([.80, .84, .90]) * sne[..., None])
    o = bl.læg_net('everest', P, q, np.zeros((n * n, 2)), simpelt('everest', None)); c = o.data.color_attributes.new('farve', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([f, np.ones((n, n, 1))], -1).astype(np.float32).ravel())


class Profil:
    def __init__(s, D, visninger, B, samples):
        import olympus_film_blender as bl, olympus_film_bjerg as bj, bpy
        s.bpy, s.bl, s.D, s.B, s.H = bpy, bl, D, B, B * 9 // 16; t = time.time(); hent(D); s.ko = ko = bj.kort(D); s.ramme = ra = Flad(); s.sc = sc = bl.ryd(); n = ko.h.shape[0]; fil = lambda x: os.path.join(D, x)
        s.kam = {v: s.kamera(*(VISNINGER[v] if isinstance(v, str) else visning(v))) for v in visninger}; net = list(s.kam.values())[::12] + list(s.kam.values())[-1:] if len(s.kam) > 12 else list(s.kam.values()); pix = min(math.radians(k[2]) for k in s.kam.values()) / B
        bl.gem_exr(fil('n_flad.exr'), bl.normalkort(ko, ra, 0, 0, n)); P, q, b, l = bl.trekanter(ko, ra, 0, 0, n - 1, 1, [(k[0], k[1][2]) for k in net], pix, .5, .9)
        farve, *F = farvekort_vid(D); N = n * ko.px; o = bl.læg_net('bjerg', P, q, np.stack([(l * K - ko.x0) / N, 1 - (ko.y0 - b * K) / N], 1), bl.materiale('bjerg', fil('n_flad.exr'), None, farve, 0)); bl.ekstra_uv(o, 'farve', np.stack([(l - F[0]) / F[1], 1 - (F[2] - b) / F[3]], 1), q); print(f'{len(q) / 1e6:.2f} mio. trekanter, {time.time() - t:.0f} s', flush=True)
        # pladens sider: en væg fra kanten af landet og 9 km ned under sletten
        i = np.arange(0, n, 4); i[-1] = n - 1; W = []; z = np.zeros_like(i); e = z + n - 1
        for r, c in ((z, i), (i, e), (e, i[::-1]), (i[::-1], z)): bb, ll = ko.grader(r, c); W.append(np.stack(ra.p(bb, ll, ko.h[r, c] / 1000), 1))
        W = np.concatenate(W); m = len(W); u = W.copy(); u[:, 2] = -9; j = np.arange(m); k = (j + 1) % m; bl.læg_net('side', np.concatenate([W, u]), np.concatenate([np.stack([j, k, j + m], 1), np.stack([k, k + m, j + m], 1)]), np.zeros((2 * m, 2)), simpelt('side', (.07, .045, .034)))
        s.z0 = float(s.ved(*EV_STED)); everest(bl, D, s.z0)
        a, v = map(math.radians, SOL); s.sol = np.array([math.sin(a) * math.cos(v), math.cos(a) * math.cos(v), math.sin(v)]); bl.gem_exr(fil('himmel_flad.exr'), np.full((32, 64, 4), 1, np.float32)); bl.lys(sc, s.sol, fil('himmel_flad.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, s.H, 100; sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 1; sc.render.use_persistent_data = True
        os.makedirs(fil('pas'), exist_ok=True); s.fil = bl.pas(sc, fil('pas') + '/')

    def ved(s, x, y):  # højden (km) x, y km fra midten
        b = MIDT[0] + np.asarray(y) / K; return s.ko.slå(b, MIDT[1] + np.asarray(x) / (K * np.cos(np.radians(b))))

    def kamera(s, mål, kompas, ned, bredde):
        k, v = math.radians(kompas), math.radians(ned); f = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), -math.sin(v)]); h = np.cross(f, [0, 0, 1]); h /= np.linalg.norm(h)
        return np.array(mål, float) - f * AFSTAND, (h, np.cross(h, f), f), math.degrees(2 * math.atan(bredde / 2 / AFSTAND))

    def punkt(s, kam, P):  # km -> pixel
        p, (h, o, f), fov = kam; q = np.asarray(P, float) - p; z = q @ f; m = s.B / 2 / math.tan(math.radians(fov) / 2); return np.stack([s.B / 2 + q @ h / z * m, s.H / 2 - q @ o / z * m], -1), np.linalg.norm(q, axis=-1)

    def tegn(s, navn):
        kam = s.kam[navn]; p, akser, fov = kam; s.bl.sæt_kamera(s.sc, p, akser, fov, 10, 6000); s.fil.file_name = 'p'; t = time.time(); s.bpy.ops.render.render(); a = time.time() - t
        f = max((os.path.join(s.D, 'pas', x) for x in os.listdir(s.D + '/pas') if x.startswith('p')), key=os.path.getmtime); sol, him, dy, alfa, _ = s.bl.læs_pas(f); os.remove(f); s.cycles = a
        if isinstance(navn, str): print(f'{navn}: Cycles {a:.1f} s', flush=True)
        s.d, l = stråler(akser, fov, s.B, s.H); s.dist = np.where(dy > 5900, 0, dy * l); return sol * np.array([10, 9., 8.8]) + him * np.array([.5, .47, .5]), alfa > .5


def danmark(s, navn):
    """Danmarks omrids lagt hen over bjerget: [(pixel, synlig)] for hver ø."""
    z = np.load(s.D + '/dk.npz'); ud = []
    for r in (z[k] for k in z.files):
        r = np.concatenate([r, r[:1]]); x = (r[:, 0] - DK_MIDT[0]) * 111.32 * -np.cos(np.radians(r[:, 1])) + DK_STED[0]; y = (r[:, 1] - DK_MIDT[1]) * -111.2 + DK_STED[1]
        L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); n = max(int(L[-1] / 1.5), 8); q = np.linspace(0, L[-1], n); x, y = np.interp(q, L, x), np.interp(q, L, y); p, d = s.punkt(s.kam[navn], np.stack([x, y, s.ved(x, y) + .3], -1))
        i, j = np.clip(p[:, 1].round().astype(int), 0, s.H - 1), np.clip(p[:, 0].round().astype(int), 0, s.B - 1); ud.append((p, d < s.dist[i, j] + 12))
    return ud


def omrids(s, nr, billede, styrke):
    """Tegner Danmarks omrids på det færdige billede: en hvid streg med en blød skygge og et svagt lyst skær indenfor."""
    from PIL import Image, ImageDraw
    k = 3; streg, flade = (Image.new('L', (s.B * k, s.H * k)) for _ in range(2)); a, b = ImageDraw.Draw(streg), ImageDraw.Draw(flade); w = max(round(s.B / 1920 * 3.4 * k), 2)
    for p, v in danmark(s, nr):
        q = (p * k).tolist(); b.polygon([tuple(x) for x in q], fill=255)
        for i in range(len(q) - 1):
            if v[i] and v[i + 1]: a.line([*q[i], *q[i + 1]], fill=255, width=w); r = w / 2 - .5; a.ellipse([q[i][0] - r, q[i][1] - r, q[i][0] + r, q[i][1] + r], fill=255)
    m, f = (np.asarray(x.resize((s.B, s.H), Image.LANCZOS), np.float32)[..., None] / 255 * styrke for x in (streg, flade)); g = nd.gaussian_filter(m, (s.B / 480, s.B / 480, 0)); c = billede.astype(np.float32)
    c = c * (1 - .5 * np.clip(g * 1.6, 0, 1)); c += (255 - c) * f * .07; return (c * (1 - m) + 250 * m).clip(0, 255).astype(np.uint8)


def klip(D, B, spp, hver=1):
    from PIL import Image
    ud = f'{D}/profil_klip' + ('' if hver == 1 else '_lille'); os.makedirs(ud, exist_ok=True); nr = list(range(0, N_KLIP, hver)); s = Profil(D, list(range(N_KLIP)), B, spp); først = [0, 60, 130, 190, N_KLIP - 1]; t0 = time.time(); antal = 0
    ef = f'{ud}/e.json'; E = np.array([[*EV_STED, s.z0 + 8.85], [*EV_STED, s.z0]]); json.dump({i: [(s.punkt(s.kam[i], E)[0] / [s.B, s.H]).round(4).tolist(), (s.punkt(s.kam[i], np.array([[0, 0, float(s.ved(0, 0))]]))[0][0] / [s.B, s.H]).round(4).tolist()] for i in range(0, N_KLIP, 12)}, open(f'{ud}/steder.json', 'w'))
    for i in sorted(nr, key=lambda i: (i not in først, i)):
        f = f'{ud}/{i:04d}.png'
        if os.path.exists(f): continue
        t = time.time(); c, land = s.tegn(i); n = i + 1 if i + 1 < N_KLIP else i - 1; c = bevægelse(c, s.d, np.where(s.dist > 0, s.dist, AFSTAND + 300), s.kam[i], s.kam[n], .5 if n > i else -.5)  # det sorte følger pladen, ellers kommer der striber ved dens kant
        if not os.path.exists(ef): json.dump(.29 / float(np.percentile((c @ np.array([.2126, .7152, .0722], np.float32))[land], 75)), open(ef, 'w'))
        b = færdig(c, land, e=json.load(open(ef)), kontrast=1.7, mørkning=.1); a = DK_VIS; x = i / FPS; v = blød((x - a[0]) / (a[1] - a[0])) * (1 - blød((x - a[2]) / (a[3] - a[2])))
        if v > 0: b = omrids(s, i, b, v)
        Image.fromarray(b).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f); antal += 1
        if antal % 10 == 1: print(f'billede {i}: {time.time() - t:.1f} s, {antal} på {time.time() - t0:.0f} s', flush=True)
    print(f'færdig: {antal} billeder', flush=True)


if __name__ == '__main__':
    from PIL import Image
    if sys.argv[2] == 'klip': klip(os.path.abspath(sys.argv[1]), *[int(x) for x in sys.argv[3:]] or [1920, 16]); sys.exit()
    D = os.path.abspath(sys.argv[1]); navne = sys.argv[2].split(','); B = int(sys.argv[3]) if len(sys.argv) > 3 else 1920; s = Profil(D, navne, B, int(sys.argv[4]) if len(sys.argv) > 4 else 64); os.makedirs(D + '/profil', exist_ok=True)
    for n in navne:
        c, land = s.tegn(n); Image.fromarray(færdig(c, land, kontrast=1.7, mørkning=.1)).save(f'{D}/profil/{n}.png')
        p, akser, fov = s.kam[n]; E = np.array([[*EV_STED, s.z0 + 8.8]]); sted = {'everest': s.punkt(s.kam[n], E)[0][0].tolist()}
        for k, (b, l) in json.load(open(D + '/steder.json')).items() if os.path.exists(D + '/steder.json') else (): x, y, _ = s.ramme.p(b, l, 0); sted[k] = s.punkt(s.kam[n], np.array([x, y, s.ved(x, y)]))[0].tolist()
        np.savez(f'{D}/profil/{n}.npz', dk=np.array([np.concatenate([a, v[:, None]], 1) for a, v in danmark(s, n)], dtype=object), sted=json.dumps(sted), pr_km=B / (2 * AFSTAND * math.tan(math.radians(fov) / 2)))
