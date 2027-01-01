# Lavt over stenene, ud over kanten (prøve 3) og ned langs klippevæggen (filmen, session 1, olympus_film_vaeg.py), 11 sekunder i alt.
# Kaldes af lav_olympus_film.py kant-billede og kant. Bygger på olympus_film_sten.py (støj, former, fordeling, materialer) og
# olympus_film_hirise.py (målte billeder af væggen og bunden). Scenen er i meter med nulpunktet på jorden ved kanten.
#
# Jorden er ét stort, fast felt langs hele banen (82 m med 1 cm mellem punkterne), så intet skal hentes eller skiftes undervejs. Udenom
# ligger to grovere felter (490 m og 4,9 km). Alle sten, der fylder mere end ca. 1,5 pixel i mindst ét billede, er der fra starten.
# Bevægelsen regnes af Blender selv (lukkeren er åben en del af hvert billede), så kanten af en nær sten ikke bliver grødet.
#
# Målt: landet i stort (CTX, 20 m) og formerne fra ca. 4 til 120 m på væggen og bunden (regnet ud af HiRISE-fotos, "skygge til form").
# TILFØJET: alt under ca. 4 m, trinene og lagene i klippen (op til ca. 15 m høje), alle sten, gruset og støvet om dem.
import json, math, os, time
import numpy as np
from numba import njit, prange
from scipy.interpolate import CubicSpline, RectBivariateSpline
from scipy.spatial import cKDTree
import olympus_film_sten as st, olympus_film_vaeg as va
from olympus_film_scene import K, R as R_, Luft, Ramme, Skygge, færdig, kamera_akser, læg_sammen, stråler
from olympus_film_sten import N, VIND, Felt, Nær, _driver, _kant, _slå, _støj, _trin, antal_over

STED = (17.724684, -133.386464)  # kanten (i prøve 3: 17.72596, -133.38620. Med MOLA i stedet for HRSC ligger kanten 76 m længere mod syd og 16 m mod vest). Jorden stiger ca. 5 grader op mod den, så dybet er skjult, til der er ca. 15 m tilbage, og falder ca. 28 grader de første 30 m og i snit 38 grader over 60 m (CTX og HiRISE)
KOMPAS = 0
FELTER = (.01, .06, .6)       # m mellem punkterne: 82 m, 490 m og 4,9 km
SOL = (73, 13)                # kompas og højde. 4 grader højere end i prøve 2, for jorden hælder væk fra Solen før kanten
FLADE = ((-45, 165), 45, 37)  # klippevæggens skrå felt: midten (m), retningen, den vender mod, og hældningen
FLADENET = (.12, .04)         # m mellem punkterne i det grove (983 m) og det fine (328 m) skrå felt
SE_FØRST = (0, 84, 140, 175, 205, 262)  # regnes før resten, så en fejl sent i klippet ses med det samme og ikke efter tre timer
FLADEFEJL = 1.15              # hvor mange pixel trekanterne må være ved siden af i de skrå felter (.65 i de andre). Ved .55 blev det 19,7 mio. trekanter og over 14 GB
BAR = (.036, .082)             # hvor ru HiRISE-fotoet er, hvor klippen begynder at stikke frem, og hvor den er helt bar
LAG = 8                       # et tal, der vælger lagene i klippen
LUKKER = .17                  # hvor stor en del af billedets tid lukkeren er åben


# ---------- Banen ----------
SEK = 11.0
# Tiden (s) og det, kameraet gør på det tidspunkt. De første fire er fra prøve 3 (kanten er ved 3,5 s), resten er ned langs klippevæggen.
TID = [0, 1.5, 3.0, 3.72, 4.8, 6.0, 7.2, 8.6, 9.8, 11.0]
FART = [7.0, 7.3, 8.0, 9.3, 15, 25, 33, 36, 32, 24]                # m/s vandret
KURS = [-7, -6, -2.5, 0, 3, -5, -20, -28, -18, -5]                 # grader fra nord (+ er mod øst)
BLIK = [1, 2, 5.5, 8, 2, -18, -44, -58, -40, -12]                  # hvor kameraet ser hen (kompas)
VINKEL = [-4.5, -4.8, -6.8, -10, -20, -22, -15, -9, -8, -7]
KRÆNG = [-1.5, 1.0, 3.2, 3.6, 0, -4, -5, -3, 1, 1]
HØJDE = [1.5, 1.35, 1.25, 1.35, 3.4, 6.2, 7.2, 7.6, 10, 22]         # m over jorden, set over 5 m før kanten og over ca. 45 m nede på væggen


def bane(sek=SEK, fps=24):
    """Banen for hvert billede, med et ekstra billede i hver ende (til bevægelsen): vejen langs banen (m, 0 ved kanten), x og y (m), kompas, vinkel,
    krængning og højde. Alt er bløde kurver gennem få punkter. fin: det samme 20 gange så tæt, til højden."""
    def lav(t):
        k = lambda v: CubicSpline(TID, v, bc_type='natural')(t); fart, r = k(FART), np.radians(k(KURS)); dt = t[1] - t[0]; sam = lambda a: np.concatenate([[0], np.cumsum(.5 * (a[1:] + a[:-1]) * dt)]); s, x, y = sam(fart), sam(fart * np.sin(r)), sam(fart * np.cos(r)); i = np.interp(0, y - np.interp(3.48, t, y), t)
        return dict(t=t, s=s - np.interp(i, t, s), x=x - np.interp(i, t, x), y=y - np.interp(i, t, y), fart=fart, kurs=np.degrees(r), kompas=k(BLIK), vinkel=k(VINKEL), kræng=k(KRÆNG), højde=k(HØJDE))
    n = round(sek * fps) + 2; fin = lav((np.arange((n - 1) * 20 + 1) / 20 - 1) / fps); return {k: v[::20] for k, v in fin.items()} | dict(fin=fin)


def højde(b, g0):
    """Kameraets højde i hvert billede ud fra jordens højde g0 langs den fine bane: følger jorden set over ca. 5 m før kanten, og væggen set over ca. 45 m efter."""
    from scipy import ndimage as nd
    f = b['fin']; gl = np.arange(f['s'][0], f['s'][-1], .1); g = np.interp(gl, f['s'], g0); g1, g2 = (nd.gaussian_filter1d(np.concatenate([g, g[-1] + (g[-1] - g[-300]) * np.arange(1, 1501) / 300]), q / .1, mode='nearest')[:len(g)] for q in (2.6, 22)); w = np.clip((gl - 3) / 60, 0, 1); w = w * w * (3 - 2 * w)
    z = np.interp(f['s'], gl, g1 * (1 - w) + g2 * w) + f['højde']; dt = f['t'][1] - f['t'][0]; u = np.clip((f['t'] - 3.3) / 1.2, 0, 1); z2 = nd.gaussian_filter1d(z, .22 / dt, mode='nearest'); return (z * (1 - u) + z2 * u)[::20]


# ---------- Jorden ----------
@njit(parallel=True, fastmath=True)
def _form(H, st, x0, y0, d, mål, klip):
    """Som _form i olympus_film_sten.py, men de store former (over ca. 6 m) er svage, for dem giver HiRISE, og trinene i klippen falder væk,
    hvor nettet er for groft til dem. mål: hvor meget af de store former der er tilbage."""
    for i in prange(H.shape[0]):
        y = y0 + i * d
        for j in range(H.shape[1]):
            x = x0 + j * d; s = st[i, j]; a = 0.; l = 23.; k = 0
            while l > d * 2.2:
                w = min(1., (l / (d * 2.2) - 1)) * (mål if l > 6 else 1.); r = _støj(x / l + 7.1 * k, y / l - 3.7 * k, k)
                a += w * (.0125 * l ** .78 * r * (1 + 2.2 * s) + (.05 * l ** .9 * s * (.5 - abs(r)) if l < 12 else 0.)); l *= .47; k += 1
            if d < .1: m = _støj(x / 1.3, y / .9, 31); a += .012 * max(0., m - .15) * (1 - s)  # små knolde af støv
            z = H[i, j] + a; u = min(max((_støj(x / 58, y / 58, 51) + .55 * _støj(x / 19, y / 19, 52) + klip) / .30, 0.), 1.); s *= .10 + .90 * u * u * (3 - 2 * u); st[i, j] = s
            if s > .2:
                g = min((s - .2) / .35, 1.); g = g * g * (3 - 2 * g); q = z + 1.1 * _støj(x / 17, y / 17, 41) + .35 * _støj(x / 3.1, y / 3.1, 42); w1, w2 = min(max(1.7 / (2.5 * d) - .6, 0.), 1.), min(max(.46 / (2.5 * d) - .6, 0.), 1.)
                q2 = q + .4 + .5 * _støj(x / 1.3, y / 1.3, 43) + .9 * _støj(x / 7.3, y / 7.3, 44); w2 *= min(max(_støj(x / 5.1, y / 5.1, 45) * 2.2 + .25, 0.), 1.)  # de små trin kun i pletter og brudt op, ellers ligner de et fingeraftryk
                z += g * s * .85 * (w1 * .6 * (_trin(q, 1.7, .34) - q) + w2 * .4 * (_trin(q2, .46, .4) - q2))
            H[i, j] = z


class Jord(Felt):  # et felt med land fra CTX og HiRISE
    def __init__(s, midt, d, land, hr, mål=.35, klip=.28):
        s.d, s.x0, s.y0 = d, round(midt[0] / d) * d - (N // 2) * d, round(midt[1] / d) * d - (N // 2) * d; i = np.arange(N) * d
        s.H = (land(s.y0 + i, s.x0 + i) + hr(s.y0 + i, s.x0 + i)).astype(np.float32); s.st = np.empty_like(s.H); q = max(1, round(.6 / d))  # hældningen måles over mindst 1,2 m, så den er ens i felterne
        st._skrænt(s.H[::q, ::q].copy(), d * q, t := np.empty((len(i[::q]),) * 2, np.float32))
        if q > 1: s.st[:] = RectBivariateSpline(i[::q], i[::q], t, kx=1, ky=1)(i, i)
        else: s.st[:] = t
        _form(s.H, s.st, s.x0, s.y0, d, mål, klip)

    def normaler(s, fil, trin=1):  # trin 2: hvert andet punkt (en fjerdedel af hukommelsen). fladens retning som billede (nord øverst), til de grove felter: trekanterne er for store til de små skygger
        import olympus_film_blender as bl
        H = getattr(s, 'H0', s.H)[::trin, ::trin]; N, d = len(H), s.d * trin; ud = np.ones((N, N, 4), np.float16)
        for a in range(0, N, 1024):
            i = np.arange(a, min(a + 1024, N)); gy = (H[np.minimum(i + 1, N - 1)] - H[np.maximum(i - 1, 0)]) / (2 * d); gx = np.zeros_like(gy); gx[:, 1:-1] = (H[i, 2:] - H[i, :-2]) / (2 * d); l = 1 / np.sqrt(1 + gx * gx + gy * gy); ud[N - 1 - i, :, 0], ud[N - 1 - i, :, 1], ud[N - 1 - i, :, 2] = -gx * l * .5 + .5, -gy * l * .5 + .5, l * .5 + .5
        bl.gem_exr(fil, ud); return fil


# ---------- Stenene ----------
@njit(parallel=True, fastmath=True)
def _set(x, y, cam, cf, cos, side):
    """Den korteste afstand til et kamera, der har punktet i billedet (eller næsten: side m ved siden af), og til banen."""
    n = len(x); ud = np.full(n, 1e9, np.float32); b = np.empty(n, np.float32)
    for i in prange(n):
        m = 1e9; q = 1e9
        for k in range(len(cam)):
            a, c = x[i] - cam[k, 0], y[i] - cam[k, 1]; l = math.sqrt(a * a + c * c); m = min(m, l); f = a * cf[k, 0] + c * cf[k, 1]; t = abs(a * cf[k, 1] - c * cf[k, 0])
            if f > 0 and t < f * cos + side: q = min(q, math.sqrt(l * l + cam[k, 2] ** 2))
        ud[i] = q; b[i] = m
    return ud, b


@njit(parallel=True, fastmath=True)
def _klynge(x, y):  # hvor tæt stenene ligger (ca. 0,1 til 2,6): store pletter med få og små klynger med mange
    u = np.empty(len(x))
    for i in prange(len(x)):
        a = .55 * _støj(x[i] / 11, y[i] / 11, 77) + .8 * _støj(x[i] / 3.9, y[i] / 3.9, 78) + .5 * _støj(x[i] / 1.4, y[i] / 1.4, 79); u[i] = min(max(.75 + 2.1 * a, .10), 2.6)
    return u


@njit(parallel=True, fastmath=True)
def _hent(H, x0, y0, d, x, y):
    u = np.empty(len(x))
    for i in prange(len(x)): u[i] = _slå(H, x0, y0, d, x[i], y[i])
    return u


def fordel(rng, cam, retn, fov, pix, mindst=1.5, langt=420., størst=1.3, GRUS=2.6):
    """Sten langs hele banen. I hvert bånd af størrelser kun dem, der bliver mindst 1,5 pixel i mindst ét billede. Returnerer x, y, D, størst først."""
    bånd = np.array([.0045, .007, .011, .02, .035, .06, .11, .2, .4, størst]); ud = []; t = math.tan(math.radians(fov) / 2) * 1.04; cf = np.stack([np.sin(np.radians(retn)), np.cos(np.radians(retn))], 1)
    for a, b in zip(bånd[:-1], bånd[1:]):
        r = min(langt, b / (mindst * pix)); lo, hi = cam[:, :2].min(0) - r, cam[:, :2].max(0) + r; n = (antal_over(a) - antal_over(b)) * (GRUS if b <= .02 else 1.) * 1.9; m = rng.poisson(n * np.prod(hi - lo)); dele = max(1, m // 3000000)
        for _ in range(dele):  # højst 3 mio. ad gangen
            k = m // dele; x, y = lo[0] + rng.random(k) * (hi[0] - lo[0]), lo[1] + rng.random(k) * (hi[1] - lo[1]); D = np.interp(rng.random(k), *(lambda g: ((antal_over(g) - antal_over(a)) / (antal_over(b) - antal_over(a)), g))(np.geomspace(a, b, 60)))
            q, nær = _set(x, y, cam, cf, t, .4 + 6 * b); ok = (D > mindst * pix * q) & (q < langt); x, y, D = x[ok], y[ok], D[ok]; ok = rng.random(len(x)) * 1.9 < _klynge(x, y); ud.append(np.stack([x[ok], y[ok], D[ok]], 1))
    q = np.concatenate(ud); s = q[q[:, 2] > .22]; n = rng.poisson(7 * np.minimum(s[:, 2] / .4, 2)); i = np.repeat(np.arange(len(s)), n); v, l = rng.random(len(i)) * 2 * np.pi, s[i, 2] * (.6 + 1.1 * rng.random(len(i)) ** 1.5)
    brud = np.stack([s[i, 0] + l * np.sin(v), s[i, 1] + l * np.cos(v), s[i, 2] * (.06 + .24 * rng.random(len(i)) ** 2)], 1); q = np.concatenate([q, brud]); z, _ = _set(q[:, 0], q[:, 1], cam, cf, t, 1.); q = q[q[:, 2] > mindst * pix * z]; return q[np.argsort(-q[:, 2])]


def _fri(q):  # fjerner sten, der ligger oven i en større
    ok = np.ones(len(q), bool); g = [0, *np.searchsorted(-q[:, 2], -np.array([.5, .25, .12, .06, .03])), len(q)]
    for a, b in zip(g[:-1], g[1:]):
        if b <= a: continue
        t = cKDTree(q[a:b, :2]); par = t.query_pairs(.42 * 2 * q[a, 2] / 2, output_type='ndarray') + a if b - a < 60000 else np.empty((0, 2), int)
        for i, j in np.sort(par, 1)[np.argsort(np.sort(par, 1)[:, 0])] if len(par) else ():
            if ok[i] and math.dist(q[i, :2], q[j, :2]) < .21 * (q[i, 2] + q[j, 2]): ok[j] = False
        m = np.flatnonzero(ok[a:b]) + a
        if b < len(q) and len(m): l, j = cKDTree(q[m, :2]).query(q[b:, :2], k=1, workers=-1); ok[b:] &= l > .21 * (q[b:, 2] + q[m[j], 2])
    return ok


def punktsky(bpy, former, mat, p, form, rot, D, farve):
    """Alle stenene som én punktsky (geometri-noder), så Blender ikke skal holde styr på flere hundrede tusinde objekter."""
    c = bpy.data.collections.new('former')
    for i, m in enumerate(former): c.objects.link(bpy.data.objects.new(f'form{i:02d}', m))
    me = bpy.data.meshes.new('sten'); me.vertices.add(len(p)); me.vertices.foreach_set('co', p.astype(np.float32).ravel())
    for navn, slags, felt, a in (('form', 'INT', 'value', form.astype(np.int32)), ('rot', 'FLOAT_VECTOR', 'vector', rot.astype(np.float32)), ('str', 'FLOAT', 'value', D.astype(np.float32)), ('farve', 'FLOAT_VECTOR', 'vector', farve.astype(np.float32))): me.attributes.new(navn, slags, 'POINT').data.foreach_set(felt, a.ravel())
    o = bpy.data.objects.new('sten', me); bpy.context.collection.objects.link(o); g = bpy.data.node_groups.new('sten', 'GeometryNodeTree'); g.interface.new_socket(name='Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket(name='Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    n, L = g.nodes, g.links.new; ind, ud, pl, ci, eu = (n.new(k) for k in ('NodeGroupInput', 'NodeGroupOutput', 'GeometryNodeInstanceOnPoints', 'GeometryNodeCollectionInfo', 'FunctionNodeEulerToRotation'))
    def attr(navn, slags): a = n.new('GeometryNodeInputNamedAttribute'); a.data_type = slags; a.inputs['Name'].default_value = navn; return a.outputs['Attribute']
    ci.inputs['Collection'].default_value = c; ci.inputs['Separate Children'].default_value = True; ci.inputs['Reset Children'].default_value = True; pl.inputs['Pick Instance'].default_value = True
    L(ind.outputs[0], pl.inputs['Points']); L(ci.outputs[0], pl.inputs['Instance']); L(attr('form', 'INT'), pl.inputs['Instance Index']); L(attr('rot', 'FLOAT_VECTOR'), eu.inputs[0]); L(eu.outputs[0], pl.inputs['Rotation']); L(attr('str', 'FLOAT'), pl.inputs['Scale']); L(pl.outputs[0], ud.inputs[0])
    o.modifiers.new('sten', 'NODES').node_group = g; return o


def stenfarve(m, w):
    """Stenene får hver sin farve fra punktskyen (farve: lys eller mørk, hvor meget støv, 1 = blok på klippevæggen, der skal ligne klippen)."""
    n, L = m.node_tree.nodes, m.node_tree.links.new; o = next(q for q in n if q.type == 'SEPARATE_COLOR'); a = n.new('ShaderNodeAttribute'); a.attribute_type = 'INSTANCER'; a.attribute_name = 'farve'; L(a.outputs['Color'], o.inputs[0])
    d = next(q for q in n if q.type == 'BSDF_DIFFUSE'); sidst = d.inputs['Color'].links[0].from_node; c = sidst.inputs[6].links[0].from_socket; x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; L(o.outputs[2], x.inputs[0]); L(c, x.inputs[6]); x.inputs[7].default_value = (1.05, .78, .60, 1); L(x.outputs[2], sidst.inputs[6])


# Sten lagt med hånden: meter før (-) eller efter kanten, til højre for banen, bredde (m), form, drejning
HÅND = [(-15.5, 1.9, .85, 0, .6), (-12.4, -1.7, .62, 3, 2.1), (-9.2, 3.4, 1.15, 13, .3), (-7.4, -1.25, .40, 1, 1.2), (-5.2, 1.35, .46, 2, 5.1), (-3.0, -3.1, .95, 0, 3.6), (-1.6, 2.5, .72, 8, 4.4), (.3, -1.5, .55, 12, 2.7), (1.3, 1.0, .33, 6, 3.3), (-18.5, -3.2, 1.0, 1, 5.5)]


# ---------- Scenen ----------
class Kant(Nær):
    def __init__(s, D, B, H, samples, b=None, kun=None, frø=11, grænse=.65, tau=.30, lag=.30, blød=True):
        import bpy
        import lav_olympus_film as lf, olympus_film_blender as bl, olympus_film_data as da, olympus_film_hirise as hi, olympus_film_stenform as sf
        from PIL import Image
        Image.MAX_IMAGE_PIXELS = None; s.bpy, s.bl, s.D, s.B, s.H = bpy, bl, D, B, H; s.t0 = time.time(); navn = 'caldera'; S = lf.SCENER[navn]; y, f = lf.ydre(D), lf.fint(D, navn, *S['midt']); s.ramme = ra = Ramme(*STED); fil = lambda x: os.path.join(D, x); hk = hi.kort(D); f.h = hi.glat(D, f.h, f.x0 * 1000, f.y0 * 1000, f.px * 1000); s.fin = f
        k, v = map(math.radians, SOL); s.sol = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]); s.luft = Luft(tau=tau); s.skygge = Skygge(ra, y.slå, s.sol); s.g = float(f.slå(*STED))
        # Landet i meter: CTX (kubisk mellem punkterne) og oven på det formerne fra HiRISE
        i0, j0 = int((f.y0 - STED[0] * K) / f.px), int((STED[1] * K - f.x0) / f.px); q = 250; u = f.h[i0 - q:i0 + q + 1, j0 - q:j0 + q + 1].astype(float); glat = RectBivariateSpline(np.arange(2 * q + 1), np.arange(2 * q + 1), u, kx=3, ky=3, s=0)
        a = np.arange(-4400., 4401, 10.); X, Y = np.meshgrid(a, a); bb, l, _ = ra.tilbage(X / 1000, Y / 1000, s.g); h = glat.ev((f.y0 - bb * K) / f.px - .5 - i0 + q, (l * K - f.x0) / f.px - .5 - j0 + q) / 1000
        land = RectBivariateSpline(a, a, (np.sqrt((R_ + h) ** 2 - (X / 1000) ** 2 - (Y / 1000) ** 2) - R_ - s.g) * 1000, kx=3, ky=3, s=0); Z = np.load(fil('hirise_z.npy'), mmap_mode='r'); cb = math.cos(math.radians(STED[0])); ry, rx = hi.HJØRNE[0] - STED[0] * hi.K, STED[1] * hi.K - hi.HJØRNE[1]

        from scipy import ndimage as nd; bare = va.bar(D)
        def ru(x, y): return nd.map_coordinates(bare, [(ry - y) / 4 - .5, (rx + x / cb) / 4 - .5], order=1, mode='nearest')  # hvor ru fotoet er (bar klippe)

        def hr(yy, xx):  # HiRISE-højden i et net (m fra stedet); rækkerne går mod syd
            r, c = ry - yy - .5, rx + xx / cb - .5; r0, r1, c0, c1 = max(0, int(r.min()) - 3), min(Z.shape[0], int(r.max()) + 4), max(0, int(c.min()) - 3), min(Z.shape[1], int(c.max()) + 4); w = np.asarray(Z[r0:r1, c0:c1]).astype(np.float32)[::-1]; return RectBivariateSpline(-(np.arange(r0, r1)[::-1]).astype(float), np.arange(c0, c1).astype(float), w, kx=3 if w.shape[0] < 1500 else 1, ky=3 if w.shape[0] < 1500 else 1, s=0)(-r, c)
        b = b or bane(); n = len(b['s']); s.b = b; r = math.radians(KOMPAS); frem, højre = np.array([math.sin(r), math.cos(r)]), np.array([math.cos(r), -math.sin(r)]); xy = np.column_stack([b['x'], b['y']]); fin = b['fin']
        s.F = [Jord(frem * m, d, land, hr) for d, m in zip(FELTER, (8, 130, 1500))]; A, M, F = s.F; _kant(M.H, M.x0, M.y0, M.d, F.H, F.x0, F.y0, F.d, 14.); s.ur('jorden')

        def præcis(yy, xx):  # højden i enkelte punkter: kortet og HiRISE-formerne
            r, c = ry - yy - .5, rx + xx / cb - .5; r0, r1, c0, c1 = max(0, int(r.min()) - 3), min(Z.shape[0], int(r.max()) + 4), max(0, int(c.min()) - 3), min(Z.shape[1], int(c.max()) + 4); return land.ev(yy, xx) + nd.map_coordinates(np.asarray(Z[r0:r1, c0:c1]).astype(np.float32), [r - r0, c - c0], order=1)
        # Højden: jorden set over ca. 5 m (ikke hver lille bule), og efter kanten dykker kameraet blødt (til 23 grader), så væggen (ca. 38 grader) falder væk under det
        ss = fin['s']; g0 = s.jorden(fin['x'], fin['y'])
        z = højde(b, g0); g0 = s.jorden(*xy.T)
        s.kam = [(np.array([*xy[i], z[i]]), kamera_akser(b['kompas'][i], b['vinkel'][i], b['kræng'][i]), b.get('fov', 66)) for i in range(n)]; fri = z - g0; print('lodret over jorden: %s m' % ' '.join(f'{v:.1f}' for v in fri[1::24]), f'mindst {fri.min():.2f}'); s.fri = fri
        s.sc = sc = bl.ryd(); pix = math.radians(s.kam[0][2]) / B; åb = math.cos(math.radians(s.kam[0][2]) * .60); brug = s.kam if kun is None else [s.kam[i] for i in kun]; alle = [(c[0], c[1][2]) for c in brug[::6] + brug[-1:]]; cam = np.array([c[0] for c in brug[::3] + brug[-1:]]); cam = np.column_stack([cam[:, :2], np.full(len(cam), 1.2)]); retn = np.array([b['kompas'][i] for i in (range(n) if kun is None else kun)]); retn = np.append(retn[::3], retn[-1])
        brug3 = brug[::3] + brug[-1:]; c3, f3 = [c[0] for c in brug3], [c[1][2] for c in brug3]; rng2 = np.random.default_rng(frø + 1); lagene = va.lag(np.random.default_rng(LAG)); s.flader, s.blok = [], []
        ude = lambda x, y: np.maximum(np.maximum(A.x0 - x, x - A.x0 - (N - 1) * A.d), np.maximum(A.y0 - y, y - A.y0 - (N - 1) * A.d)); grov = lambda yy, xx: s.jorden(xx, yy, 1)
        fs = np.load(D + '/hirise/PSP_009317_1980_form.npz'); fk, fh = math.radians(float(fs['sol'])), math.atan(.9 / float(fs['styrke']))

        def nøgen(x, y):  # bar klippe: hvor fotoet er ru, og hvor væggen vendte væk fra Solen i fotoet (der er skygge, så ruheden kan ikke måles, og trinene ligger der)
            e = np.clip((ru(x.ravel(), y.ravel()) - BAR[0]) / (BAR[1] - BAR[0]), 0, 1); gy, gx = land.ev(y.ravel(), x.ravel(), dx=1), land.ev(y.ravel(), x.ravel(), dy=1); l = (math.sin(fh) - math.cos(fh) * (gx * math.sin(fk) + gy * math.cos(fk))) / np.sqrt(1 + gx * gx + gy * gy); return np.maximum(e, .8 * np.clip((.34 - l) / .14, 0, 1)).reshape(x.shape)
        for nr, dd in enumerate(FLADENET):
            hul = (N // 2) * FLADENET[1] if nr == 0 else 0.
            fl = va.Flade(*FLADE, dd, præcis, grov, nøgen, lagene, ude, indre=nr > 0); q = fl.blokke(rng2, c3, f3, s.kam[0][2], pix, hul=hul); i, j = ((q[:, 1] - fl.v0) / fl.d).astype(int), ((q[:, 0] - fl.u0) / fl.d).astype(int); P = fl.p(q[:, 0], q[:, 1], fl.H[i, j]); k = ude(P[:, 0], P[:, 1]) > 3; s.blok.append(np.column_stack([P, q[:, 2]])[k])
            fr = [float(w_ - fl.H[int((v_ - fl.v0) / fl.d), int((u_ - fl.u0) / fl.d)]) for u_, v_, w_ in (np.array([np.dot(c[0] - fl.O, e) for e in (fl.eu, fl.ev, fl.ew)]) for c in s.kam[1::12]) if max(abs(u_), abs(v_)) < (N // 2 - 2) * fl.d]; print('fra væggen: ' + ' '.join(f'{v:.0f}' for v in fr) + ' m')
            net = fl.net(alle, pix, FLADEFEJL, åb, hul); del fl.H, fl.kl, fl.tone; s.flader.append((fl, net)); s.ur(f'klippevæg: {len(net[1]) / 1e6:.2f} mio. trekanter, {k.sum()} blokke, bar klippe {fl.e.mean():.0%}')
        z = np.load(D + '/farve.npz'); t = z['t']; w = np.asarray(Image.open(lf.farvekort(D)[0]))[int((STED[0] - t[2]) / -t[3]), int((STED[1] - t[0]) / t[1])] / 127.5
        rng = np.random.default_rng(frø); hv = np.array([(*(p * frem + (h_ + np.interp(p, fin['y'], fin['x'])) * højre), d, nr, dr) for p, h_, d, nr, dr in HÅND]); q = np.concatenate([hv[:, :3], fordel(rng, cam, retn, s.kam[0][2], pix)]); e = np.concatenate([fordel(rng, cam, retn, s.kam[0][2], pix, 2., 330., 1.8) for _ in range(4)]); e = e[(e[:, 2] > .10) & (np.hypot(*(e[:, :2] - xy[-1]).T) > 14)]; M = s.F[1]; e = e[M.inde(e[:, 0], e[:, 1], 1)]; e = e[_hent(M.st, M.x0, M.y0, M.d, e[:, 0], e[:, 1]) > .30 + .5 * rng.random(len(e))]; q = np.concatenate([q, e])  # blokke, hvor klippen stikker frem
        o = np.argsort(-q[:, 2], kind='stable'); hånd = np.where(o < len(hv), o, -1); q = q[o]; ok = _fri(q) | (hånd >= 0); _, nær = _set(q[:, 0], q[:, 1], np.column_stack([xy, np.ones(n)]), np.ones((n, 2)), 1., 1.); ok &= (nær > .30 + q[:, 2] * .6) | (q[:, 2] < .35); q, hånd = q[ok], hånd[ok]  # intet stort lige på banen
        for fl, _ in s.flader: m = (hånd >= 0) | (ude(*q[:, :2].T) < 2) | (fl.dyb(np.column_stack([q[:, :2], s.jorden(*q[:, :2].T)])) < 4); q, hånd = q[m], hånd[m]  # fladerne har deres egne
        bl3 = np.concatenate([np.zeros((0, 4)), *s.blok]); zf = np.concatenate([np.full(len(q), np.nan), bl3[:, 2]]); q = np.concatenate([q, bl3[:, [0, 1, 3]]]); hånd = np.concatenate([hånd, np.full(len(bl3), -1)])
        jord, stenmat = st.materialer(w, None); s.fjernjord(bl, jord, w); stenfarve(stenmat, w); s.læg(rng, q, hånd, hv, stenmat, sf, zf); s.ur(f'{s.sten} sten')
        for fe in (M, F):  # de grove felter sænkes, hvor klippevæggen ligger
            fe.H0 = fe.H.copy(); xg = fe.x0 + np.arange(N) * fe.d
            for a in range(0, N if s.flader else 0, 512):
                yg = fe.y0 + np.arange(a, min(a + 512, N)) * fe.d; P = np.stack([np.broadcast_to(xg, (len(yg), N)), np.broadcast_to(yg[:, None], (len(yg), N)), fe.H0[a:a + 512]], -1); ned = np.zeros(P.shape[:2], np.float32)
                for fl, _ in s.flader: k = np.clip((np.minimum(fl.dyb(P), ude(P[..., 0], P[..., 1])) - 1.5) / 7, 0, 1); ned = np.maximum(ned, k * k * (3 - 2 * k) * 11)
                fe.H[a:a + 512] -= ned
        for lille, stor, br, ned in ((A, M, 2.5, .3), (M, F, 14., 1.6)):
            if lille is A: _kant(lille.H, lille.x0, lille.y0, lille.d, stor.H, stor.x0, stor.y0, stor.d, br)
            gg = np.arange(N) * stor.d; i_ = lambda o, p: (o + gg > p + 2 * stor.d) & (o + gg < p + (N - 1) * lille.d - 2 * stor.d); stor.H[np.ix_(i_(stor.y0, lille.y0), i_(stor.x0, lille.x0))] -= ned
        s.antal = 0
        for navn2, fe, hul, mat in (('naer', A, None, jord), ('midt', M, A, s.midtmat), ('vaeg', F, M, s.vaegmat)):
            P, t, nn, sj = fe.net(alle, pix, grænse, åb, hul); uv = np.stack([(P[:, 0] - fe.x0 + fe.d / 2) / (N * fe.d), (P[:, 1] - fe.y0 + fe.d / 2) / (N * fe.d)], 1); m = bl.læg_net(navn2, P, t, uv, mat); m.data.normals_split_custom_set_from_vertices(nn); m.data.attributes.new('stejl', 'FLOAT', 'POINT').data.foreach_set('value', sj.astype(np.float32)); s.antal += len(t)
        vm = va.materiale(w)
        for i, (fl, (P, t, nn, uv, kl, tone)) in enumerate(s.flader):
            m = bl.læg_net(f'klippe{i}', P, t, uv, vm); m.data.normals_split_custom_set_from_vertices(nn); s.antal += len(t)
            for navn2, a in (('klippe', kl), ('tone', tone)): m.data.attributes.new(navn2, 'FLOAT', 'POINT').data.foreach_set('value', a.astype(np.float32))
        dk = cKDTree(np.concatenate([x[1][0][::3] for x in s.flader])).query(np.array([c[0] for c in s.kam]))[0]; print('nærmeste punkt på klippen: ' + ' '.join(f'{v:.0f}' for v in dk[85::12]) + f' m, mindst {dk.min():.1f} m i billede {dk.argmin() - 1}', flush=True); s.flader = [(x[0], None) for x in s.flader]
        M.normaler(fil('n_midt_k.exr'), 2); F.normaler(fil('n_vaeg_k.exr')); s.billeder(); [delattr(fe, 'st') for fe in s.F]; s.ur(f'jorden: {s.antal / 1e6:.2f} mio. trekanter'); s.A = A; s.F0 = s.F; s.F = F; s.fjernt(lf, da, y, f, S, navn, STED, alle, pix, lag); s.hirise(hi, hk); [delattr(fe, k) for fe in s.F0 for k in ('H', 'H0') if hasattr(fe, k)]; del P, t, nn, sj; h = s.himmel(); f.h = f.h[:1, :1].copy(); bl.gem_exr(fil('himmel_k.exr'), np.concatenate([h, np.ones_like(h[..., :1])], -1).astype(np.float32)); bl.lys(sc, s.sol, fil('himmel_k.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100; sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 2; sc.render.use_persistent_data = True
        # Kameraet som en bevægelse, så Blender kan regne sløringen
        for i, (p, ak, fov) in enumerate(s.kam):
            bl.sæt_kamera(sc, p, ak, fov, .1, 5e6); c = sc.camera; c.rotation_mode = 'QUATERNION'; M4 = c.matrix_world.copy(); q = M4.to_quaternion(); q = -q if i and q.dot(sidst) < 0 else q; sidst = q.copy(); c.location, c.rotation_quaternion = M4.to_translation(), q; c.keyframe_insert('location', frame=i - 1); c.keyframe_insert('rotation_quaternion', frame=i - 1)
        sc.render.use_motion_blur = blød; sc.render.motion_blur_shutter = LUKKER
        for o in bpy.data.objects:
            if o.type == 'MESH': o.cycles.use_motion_blur = False
        s.pasmappe = fil(f'pas_k{os.getpid()}'); os.makedirs(s.pasmappe, exist_ok=True); s.fil = bl.pas(sc, s.pasmappe + '/'); s.ur(f'klar: {s.sten} sten, i alt {s.antal / 1e6:.2f} mio. trekanter')

    def jorden(s, x, y, fra=0):  # højden i punkter fra det fineste felt, der dækker (fra: 1 = ikke det allerfineste)
        z = np.zeros(len(x)); sat = np.zeros(len(x), bool)
        for fe in s.F[fra:]: m = fe.inde(x, y, 3 * fe.d) & ~sat; z[m] = _hent(fe.H, fe.x0, fe.y0, fe.d, x[m], y[m]); sat |= m
        return z

    def læg(s, rng, q, hånd, hv, mat, sf, zf):
        former, pkt = [], []
        for i, f in enumerate(sf.alle(s.D)):
            z = np.load(f); m = s.bl.læg_net(f'form{i}', z['p'], z['t'], np.zeros((len(z['p']), 2)), mat); m.data.attributes.new('krog', 'FLOAT', 'POINT').data.foreach_set('value', z['k']); former.append(m.data); pkt.append(z['p'][::97]); s.bpy.data.objects.remove(m)
        n = len(q); x, y, D = q.T; form = rng.integers(len(former), size=n); drej = rng.random(n) * 6.283; h = hånd >= 0; form[h] = hv[hånd[h], 3]; drej[h] = hv[hånd[h], 4]; tilt = np.where(D > .12, .10, .35)[:, None] * rng.normal(size=(n, 2)); lav, høj = np.empty(n), np.empty(n); R3 = np.stack([-np.sin(tilt[:, 1]), np.cos(tilt[:, 1]) * np.sin(tilt[:, 0]), np.cos(tilt[:, 1]) * np.cos(tilt[:, 0])], 1)
        for i, p in enumerate(pkt):
            for a in np.array_split(np.flatnonzero(form == i), 1 + n // 200000): v = R3[a] @ p.T; lav[a], høj[a] = v.min(1, initial=9) * D[a], v.max(1, initial=-9) * D[a]
        hø = høj - lav; ned = hø * (.16 + .28 * rng.random(n)); z = np.where(np.isfinite(zf), zf, s.jorden(x, y))
        punktsky(s.bpy, former, mat, np.stack([x, y, z - lav - ned], 1), form, np.stack([*tilt.T, drej], 1), D, np.stack([rng.random(n), rng.random(n) ** 1.5, np.isfinite(zf) * 1.], 1)); d = (D > .05) & s.F[0].inde(x, y, .1) & ~np.isfinite(zf)
        A = s.F[0]; _driver(A.H, A.x0, A.y0, A.d, np.stack([x, y, D * .5, hø - ned], 1)[d], math.sin(VIND), math.cos(VIND)); s.sten = n

    def fjernjord(s, bl, jord, w):
        """Jordens materiale til de to grove felter: uden de mindste korn (de ville blive til støj på afstand), med fladens retning fra et billede."""
        for q in jord.node_tree.nodes:  # mere bar klippe på de stejle steder end i prøve 2 (HiRISE viser klippe og lag lige under kanten)
            if q.type == 'MAP_RANGE' and abs(q.inputs[1].default_value - .93) < .001: q.inputs[1].default_value, q.inputs[2].default_value = .955, .82
            if q.type == 'MAP_RANGE' and abs(q.inputs[3].default_value - .25) < .001: q.inputs[3].default_value, q.inputs[4].default_value = .12, .5  # mindre end i prøve 3: væggen har nu sin egen flade, og på afstand lignede klippen grå striber
        s.midtmat, s.vaegmat = jord.copy(), jord.copy(); s.nb = []
        for m, fin, grov, del_ in ((s.midtmat, 1.2, .05, .5), (s.vaegmat, .25, .12, 1.)):
            n, L = m.node_tree.nodes, m.node_tree.links.new; støv = np.array((.385, .232, .142)) * w; langt = np.array((.42, .232, .128)) * w  # farven glider over i den, resten af calderaen har, så felternes kanter ikke ses
            for q in n:
                if q.type == 'MIX' and q.data_type == 'RGBA' and not q.inputs[6].is_linked:
                    for i, a in ((6, .80), (7, 1.08)): q.inputs[i].default_value = (*(støv * a * (1 - del_) + langt * (.985 + .03 * (i - 6)) * del_), 1)
                if q.type == 'MAP_RANGE' and abs(q.inputs[1].default_value - .60) < .001: q.inputs[4].default_value = .55 * (1 - del_)
            d = next(q for q in n if q.type == 'BSDF_DIFFUSE'); bump = [q for q in n if q.type == 'BUMP']; korn = [q for q in n if q.type == 'TEX_NOISE' and q.inputs['Scale'].default_value > 200][0]; korn.inputs['Scale'].default_value = fin; korn.inputs['Detail'].default_value = 5; gr = [q for q in n if q.type == 'TEX_NOISE' and abs(q.inputs['Scale'].default_value - 48) < 1][0]; gr.inputs['Scale'].default_value = fin * 1.7
            for q in bump: q.inputs['Distance'].default_value = grov * (.5 if q.inputs['Normal'].is_linked else 1)
            t = n.new('ShaderNodeTexImage'); t.interpolation = 'Linear'; t.extension = 'EXTEND'; u = n.new('ShaderNodeUVMap'); u.uv_map = 'uv'; L(u.outputs[0], t.inputs[0]); v = n.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; L(t.outputs[0], v.inputs[0]); v.inputs[1].default_value, v.inputs[2].default_value = (2, 2, 2), (-1, -1, -1); r = n.new('ShaderNodeVectorMath'); r.operation = 'NORMALIZE'; L(v.outputs[0], r.inputs[0])
            L(r.outputs[0], next(q for q in bump if not q.inputs['Normal'].is_linked).inputs['Normal']); x = next(q for q in n if q.type == 'SEPXYZ'); L(r.outputs[0], x.inputs[0]); s.nb.append(t)
        for m in (jord, s.midtmat, s.vaegmat):  # lyse og mørke lag i klippen (ca. 2-20 m tykke), der følger højden. Valgt af os
            n, L = m.node_tree.nodes, m.node_tree.links.new; d = next(q for q in n if q.type == 'BSDF_DIFFUSE'); c = d.inputs['Color'].links[0].from_socket; kl = c.node.inputs[0].links[0].from_socket; g = n.new('ShaderNodeNewGeometry'); v = n.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; L(g.outputs['Position'], v.inputs[0]); v.inputs[1].default_value = (.006, .006, .16); u = n.new('ShaderNodeTexNoise'); u.inputs['Scale'].default_value = 1; u.inputs['Detail'].default_value = 5; u.inputs['Roughness'].default_value = .7; L(v.outputs[0], u.inputs['Vector'])
            r = n.new('ShaderNodeMapRange'); L(u.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = .36, .64, .55, 1.35; x = n.new('ShaderNodeMix'); x.data_type = 'FLOAT'; L(kl, x.inputs[0]); x.inputs[2].default_value = 1; L(r.outputs[0], x.inputs[3]); w = n.new('ShaderNodeVectorMath'); w.operation = 'SCALE'; L(c, w.inputs[0]); L(x.outputs[0], w.inputs[3]); L(w.outputs[0], d.inputs['Color'])

    def billeder(s):
        for t, f in zip(s.nb, ('n_midt_k.exr', 'n_vaeg_k.exr')): i = s.bpy.data.images.load(os.path.join(s.D, f)); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; t.image = i

    def hirise(s, hi, fil):
        """Lægger HiRISE-hældningerne oven på CTX-fotoets i materialet til calderaen (hvor alfa er 1)."""
        m = s.bpy.data.materials['fin']; n, L = m.node_tree.nodes, m.node_tree.links.new; foto = next(q for q in n if q.type == 'TEX_IMAGE' and 'foto_form' in q.image.filepath); mål = [l.to_socket for l in foto.outputs[0].links]; i = s.bpy.data.images.load(fil); i.colorspace_settings.name = 'Non-Color'; i.alpha_mode = 'CHANNEL_PACKED'; t = n.new('ShaderNodeTexImage'); t.image = i; t.extension = 'EXTEND'; u = n.new('ShaderNodeUVMap'); u.uv_map = 'hirise'; L(u.outputs[0], t.inputs[0]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; L(t.outputs[1], x.inputs[0]); L(foto.outputs[0], x.inputs[6]); L(t.outputs[0], x.inputs[7])
        for q in mål: L(x.outputs[2], q)
        me = s.bpy.data.objects['fin'].data; a = np.empty(len(me.loops) * 2, np.float32); me.uv_layers['uv'].uv.foreach_get('vector', a); a = a.reshape(-1, 2).astype(float); M = s.fin.h.shape[0] * s.fin.px * 1000; ud = np.stack([(a[:, 0] * M + s.fin.x0 * 1000 - hi.HJØRNE[1]) / hi.M, 1 - (hi.HJØRNE[0] - (s.fin.y0 * 1000 - (1 - a[:, 1]) * M)) / hi.M], 1); me.uv_layers.new(name='hirise').uv.foreach_set('vector', ud.astype(np.float32).ravel())

    def tegn(s, i, navn='k'):
        """Billede i (0 er det første). Returnerer lyset, hvor der er land, og sekunderne til Cycles og luften."""
        p, akser, fov = s.kam[i + 1]; s.sc.frame_set(i); s.fil.file_name = navn; t = time.time(); s.bpy.ops.render.render(); a = time.time() - t; t = time.time(); f = max((os.path.join(s.pasmappe, x) for x in os.listdir(s.pasmappe) if x.startswith(navn)), key=os.path.getmtime); sol, him, dy, alfa, af = s.bl.læs_pas(f); os.remove(f); d, l = stråler(akser, fov, s.B, s.H); s.d = d
        c, s.dist = læg_sammen(lambda d, q: s.luft.regn(s.km(p), d, q, s.sol, s.skygge), d, np.where(dy > 4e6, 0, dy * l / 1000), alfa, lambda T, Ts, q: T * (sol * s.luft.E * Ts + him), af / 1000); return c, s.dist > 0, a, time.time() - t


# ---------- Billeder og klip ----------
def eksponering(D, i, c=None, land=None):
    """Lysstyrken følger blødt med, som i et kamera: 35 % lysere, mens man flyver i den mørke forgrund, end når calderaen er åben. Målt i billede 100."""
    f = D + '/kant_e.json'
    if c is not None: json.dump(.27 / float(np.percentile((c @ np.array([.2126, .7152, .0722]))[land], 75)), open(f, 'w'))
    u = min(max((i - 30) / 55, 0), 1); return json.load(open(f)) * (1.35 - .35 * u * u * (3 - 2 * u))


def billede(D, nr, B=1920, samples=64, navn='kant', **ekstra):
    """Enkelte billeder af klippet (nr: liste). Kun det, de billeder ser, bygges."""
    from PIL import Image
    s = Kant(D, B, B * 9 // 16, samples, kun=[i + 1 for i in nr], **ekstra)
    if not os.path.exists(D + '/kant_e.json'): c, land, _, _ = s.tegn(100); eksponering(D, 100, c, land)
    for i in nr: c, land, a, b = s.tegn(i); Image.fromarray(færdig(c, land, e=eksponering(D, i))).save(f'{D}/{navn}-{i:03d}.png'); s.ur(f'billede {i}: {B} × {s.H}, {samples} samples, Cycles {a:.1f} s, luften {b:.1f} s')
    return s


def klip(D, B=1920, samples=9, hver=1, mappe='kant_klip', stop=None, **ekstra):
    """Hele klippet, ét billede ad gangen. Færdige billeder springes over, så det kan fortsætte. stop: sekunder, før kørslen slutter af sig selv."""
    from PIL import Image
    t0 = time.time(); ud = f'{D}/{mappe}'; os.makedirs(ud, exist_ok=True); n = len(bane()['s']) - 2; mangler = sorted((i for i in range(0, n, hver) if not os.path.exists(f'{ud}/{i:04d}.png')), key=lambda i: (i not in SE_FØRST, i))
    if not mangler: print('alle billeder er der'); return
    s = Kant(D, B, B * 9 // 16, samples, **ekstra); tid = []; np.savez(f'{ud}/kam.npz', p=np.array([s.km(k[0]) for k in s.kam[1:-1]]), a=np.array([k[1] for k in s.kam[1:-1]]), fov=66)
    for i in mangler:
        if not os.path.exists(D + '/kant_e.json'): c, land, _, _ = s.tegn(100); eksponering(D, 100, c, land)
        if stop and time.time() - t0 > stop: break
        c, land, a, b = s.tegn(i); f = f'{ud}/{i:04d}.png'; Image.fromarray(færdig(c, land, e=eksponering(D, i))).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f); tid.append((a, b))
        if B > 1000: np.save(f'{ud}/{i:04d}_d.npy', s.dist.astype(np.float32))
        if i % 6 == 0: s.ur(f'billede {i}: Cycles {a:.1f} s, luften {b:.1f} s')
    t = np.array(tid); json.dump(dict(bredde=B, samples=samples, billeder=len(t), cycles=t[1:, 0].mean(), luft=t[1:, 1].mean(), foerste=t[0].sum()) if len(t) > 1 else {}, open(f'{ud}/tid-{int(t0)}.json', 'w')); s.ur(f'{len(t)} billeder, i snit {t[1:].sum(1).mean():.1f} s. Mangler {n // hver - len([x for x in os.listdir(ud) if x.endswith(".png")])}')


def måling(D, mappe='kant_klip'):
    """Flimmer før, ved og efter kanten (som st.flimmer), og om banen er blød: hvor meget farten og drejningen skifter fra billede til billede."""
    k = np.load(f'{D}/{mappe}/kam.npz'); kam = lambda i: dict(p=k['p'][i], a=k['a'][i], fov=k['fov'])
    for navn, par in (('før', range(6, 80, 9)), ('kanten', range(84, 136, 9)), ('væggen', range(142, 236, 12)), ('slutningen', range(238, 262, 6))): print(navn, end=': '); st.flimmer(D, par, mappe, kam)
    v = np.linalg.norm(np.diff(k['p'] * 1000, axis=0), axis=1) * 24; f = k['a'][:, 2]; w = np.degrees(np.arccos(np.clip((f[1:] * f[:-1]).sum(1), -1, 1))) * 24
    print(f'farten {v.min():.1f}-{v.max():.1f} m/s, skifter højst {np.abs(np.diff(v)).max():.2f} m/s pr. billede. Drejningen højst {w.max():.1f} grader/s, skifter højst {np.abs(np.diff(w)).max():.2f} pr. billede')
