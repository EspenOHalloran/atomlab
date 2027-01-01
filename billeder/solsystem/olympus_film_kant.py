# Lavt over stenene og ud over kanten (prøve 3): kameraet flyver 1-2 m over jorden mod calderaens sydlige kant, og dybet åbner sig.
# Kaldes af lav_olympus_film.py kant-billede og kant. Bygger på olympus_film_sten.py (støj, former, fordeling, materialer) og
# olympus_film_hirise.py (målte billeder af væggen og bunden). Scenen er i meter med nulpunktet på jorden ved kanten.
#
# Jorden er ét stort, fast felt langs hele banen (82 m med 1 cm mellem punkterne), så intet skal hentes eller skiftes undervejs. Udenom
# ligger to grovere felter (490 m og 4,9 km). Alle sten, der fylder mere end ca. 1,5 pixel i mindst ét billede, er der fra starten.
# Bevægelsen regnes af Blender selv (lukkeren er åben en del af hvert billede), så kanten af en nær sten ikke bliver grødet.
#
# Målt: landet i stort (CTX, 20 m) og formerne fra ca. 4 til 120 m på væggen og bunden (regnet ud af HiRISE-fotos, "skygge til form").
# TILFØJET: alt under ca. 4 m, trinene i klippen, alle sten, gruset og støvet om dem.
import json, math, os, time
import numpy as np
from numba import njit, prange
from scipy.interpolate import CubicSpline, RectBivariateSpline
from scipy.spatial import cKDTree
import olympus_film_sten as st
from olympus_film_scene import K, R as R_, Luft, Ramme, Skygge, færdig, kamera_akser, læg_sammen, stråler
from olympus_film_sten import N, VIND, Felt, Nær, _driver, _kant, _slå, _støj, _trin, antal_over

STED = (17.7263, -133.3867)   # kanten: 1 grad ned før og 41 grader ned lige efter (CTX)
KOMPAS = 20
FELTER = (.01, .06, .6)       # m mellem punkterne: 82 m, 490 m og 4,9 km
SOL = (72, 9)
LUKKER = .35                  # hvor stor en del af billedets tid lukkeren er åben


# ---------- Banen ----------
def bane(sek=6.0, fps=24):
    """Afstanden til kanten (m, negativ før), sidelæns (m), kompas, vinkel, krængning og højden over jorden for hvert billede, med et ekstra
    billede i hver ende (til bevægelsen). Alt er bløde kurver gennem få punkter."""
    t = (np.arange(-1, round(sek * fps) + 1)) / fps; T = np.array([0, .25, .5, .62, .8, 1.]) * sek
    k = lambda v: CubicSpline(T, v, bc_type='natural')(t)
    fart = k([6.2, 6.6, 7.6, 8.6, 10.5, 12.0]); s = np.cumsum(fart) / fps; s -= np.interp(.56 * sek, t, s)
    return dict(t=t, s=s, fart=fart, kompas=KOMPAS + k([-9, -7, -3, -.5, 3, 5]), vinkel=k([-7, -6.2, -6.5, -10, -19, -23]), kræng=k([-1.5, 1.0, 3.2, 3.6, 2.4, .8]), højde=k([1.5, 1.35, 1.2, 1.2, 1.2, 1.2]))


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
                z += g * s * .85 * (w1 * .6 * (_trin(q, 1.7, .34) - q) + w2 * .4 * (_trin(q + .4, .46, .4) - q - .4))
            H[i, j] = z


class Jord(Felt):  # et felt med land fra CTX og HiRISE
    def __init__(s, midt, d, land, hr, mål=.35, klip=.10):
        s.d, s.x0, s.y0 = d, round(midt[0] / d) * d - (N // 2) * d, round(midt[1] / d) * d - (N // 2) * d; i = np.arange(N) * d
        s.H = (land(s.y0 + i, s.x0 + i) + hr(s.y0 + i, s.x0 + i)).astype(np.float32); s.st = np.empty_like(s.H); q = max(1, round(.6 / d))  # hældningen måles over mindst 1,2 m, så den er ens i felterne
        st._skrænt(s.H[::q, ::q].copy(), d * q, t := np.empty((len(i[::q]),) * 2, np.float32))
        if q > 1: s.st[:] = RectBivariateSpline(i[::q], i[::q], t, kx=1, ky=1)(i, i)
        else: s.st[:] = t
        _form(s.H, s.st, s.x0, s.y0, d, mål, klip)

    def normaler(s, fil):  # fladens retning som billede (nord øverst), til de grove felter: trekanterne er for store til de små skygger
        import olympus_film_blender as bl
        H = getattr(s, 'H0', s.H); ud = np.ones((N, N, 4), np.float16)
        for a in range(0, N, 1024):
            i = np.arange(a, min(a + 1024, N)); gy = (H[np.minimum(i + 1, N - 1)] - H[np.maximum(i - 1, 0)]) / (2 * s.d); gx = np.zeros_like(gy); gx[:, 1:-1] = (H[i, 2:] - H[i, :-2]) / (2 * s.d); l = 1 / np.sqrt(1 + gx * gx + gy * gy); ud[N - 1 - i, :, 0], ud[N - 1 - i, :, 1], ud[N - 1 - i, :, 2] = -gx * l * .5 + .5, -gy * l * .5 + .5, l * .5 + .5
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


# Sten lagt med hånden: meter før (-) eller efter kanten, til højre for banen, bredde (m), form, drejning
HÅND = [(-15.5, 1.9, .85, 0, .6), (-12.4, -1.7, .62, 3, 2.1), (-9.2, 3.4, 1.15, 13, .3), (-7.4, -1.25, .40, 1, 1.2), (-5.2, 1.35, .46, 2, 5.1), (-3.0, -3.1, .95, 0, 3.6), (-1.6, 2.5, .72, 8, 4.4), (.3, -1.5, .55, 12, 2.7), (1.3, 1.0, .33, 6, 3.3), (-18.5, -3.2, 1.0, 1, 5.5)]


# ---------- Scenen ----------
class Kant(Nær):
    def __init__(s, D, B, H, samples, b=None, kun=None, frø=11, grænse=.55, tau=.30, lag=.30, blød=True):
        import bpy
        import lav_olympus_film as lf, olympus_film_blender as bl, olympus_film_data as da, olympus_film_hirise as hi, olympus_film_stenform as sf
        from PIL import Image
        Image.MAX_IMAGE_PIXELS = None; s.bpy, s.bl, s.D, s.B, s.H = bpy, bl, D, B, H; s.t0 = time.time(); navn = 'caldera'; S = lf.SCENER[navn]; y, f = lf.ydre(D), lf.fint(D, navn, *S['midt']); s.fin = f; s.ramme = ra = Ramme(*STED); fil = lambda x: os.path.join(D, x)
        k, v = map(math.radians, SOL); s.sol = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]); s.luft = Luft(tau=tau); s.skygge = Skygge(ra, y.slå, s.sol); s.g = float(f.slå(*STED))
        # Landet i meter: CTX (kubisk mellem punkterne) og oven på det formerne fra HiRISE
        i0, j0 = int((f.y0 - STED[0] * K) / f.px), int((STED[1] * K - f.x0) / f.px); q = 250; u = f.h[i0 - q:i0 + q + 1, j0 - q:j0 + q + 1].astype(float); glat = RectBivariateSpline(np.arange(2 * q + 1), np.arange(2 * q + 1), u, kx=3, ky=3, s=0)
        a = np.arange(-4400., 4401, 10.); X, Y = np.meshgrid(a, a); bb, l, _ = ra.tilbage(X / 1000, Y / 1000, s.g); h = glat.ev((f.y0 - bb * K) / f.px - .5 - i0 + q, (l * K - f.x0) / f.px - .5 - j0 + q) / 1000
        land = RectBivariateSpline(a, a, (np.sqrt((R_ + h) ** 2 - (X / 1000) ** 2 - (Y / 1000) ** 2) - R_ - s.g) * 1000, kx=3, ky=3, s=0); hk = hi.kort(D); Z = np.load(fil('hirise_z.npy'), mmap_mode='r'); cb = math.cos(math.radians(STED[0])); ry, rx = hi.HJØRNE[0] - STED[0] * hi.K, STED[1] * hi.K - hi.HJØRNE[1]

        def hr(yy, xx):  # HiRISE-højden i et net (m fra stedet); rækkerne går mod syd
            r, c = ry - yy - .5, rx + xx / cb - .5; r0, r1, c0, c1 = max(0, int(r.min()) - 3), min(Z.shape[0], int(r.max()) + 4), max(0, int(c.min()) - 3), min(Z.shape[1], int(c.max()) + 4); w = np.asarray(Z[r0:r1, c0:c1]).astype(np.float32)[::-1]; return RectBivariateSpline(-(np.arange(r0, r1)[::-1]).astype(float), np.arange(c0, c1).astype(float), w, kx=3 if w.shape[0] < 1500 else 1, ky=3 if w.shape[0] < 1500 else 1, s=0)(-r, c)
        b = b or bane(); n = len(b['s']); s.b = b; r = math.radians(KOMPAS); frem, højre = np.array([math.sin(r), math.cos(r)]), np.array([math.cos(r), -math.sin(r)]); side = np.cumsum(b['fart'] * np.sin(np.radians(b['kompas'] - KOMPAS))) * (b['s'][1] - b['s'][0]) / b['fart'][1]; side -= np.interp(0, b['s'], side); xy = b['s'][:, None] * frem + side[:, None] * højre
        s.F = [Jord(frem * m, d, land, hr) for d, m in zip(FELTER, (8, 130, 1500))]; A = s.F[0]; s.ur('jorden')
        # Højden: jorden set over ca. 5 m (ikke hver lille bule), og efter kanten glider kameraet ud i luften i stedet for at følge væggen ned
        ss = np.arange(b['s'][0] - 12, b['s'][-1] + 12, .25); pp = ss[:, None] * frem + np.interp(ss, b['s'], side)[:, None] * højre; g0 = _hent(A.H, A.x0, A.y0, A.d, pp[:, 0], pp[:, 1]); from scipy import ndimage as nd
        g = nd.gaussian_filter1d(g0, 2.6 / .25); w = np.clip((ss + 5) / 13, 0, 1); w = w * w * (3 - 2 * w); hæld = np.gradient(g, .25) * (1 - w) + w * -math.tan(math.radians(9)); z = g[0] + np.concatenate([[0], np.cumsum(.5 * (hæld[1:] + hæld[:-1]) * .25)]); z = nd.gaussian_filter1d(z, 1.5 / .25); z = np.interp(b['s'], ss, z) + b['højde']
        s.kam = [(np.array([*xy[i], z[i]]), kamera_akser(b['kompas'][i], b['vinkel'][i], b['kræng'][i]), b.get('fov', 66)) for i in range(n)]; fri = z - np.interp(b['s'], ss, g0); print('over jorden: %s m' % ' '.join(f'{v:.1f}' for v in fri[::12]), f'mindst {fri.min():.2f}'); s.fri = fri
        s.sc = sc = bl.ryd(); pix = math.radians(s.kam[0][2]) / B; åb = math.cos(math.radians(s.kam[0][2]) * .60); brug = s.kam if kun is None else [s.kam[i] for i in kun]; alle = [(c[0], c[1][2]) for c in brug[::6] + brug[-1:]]; cam = np.array([c[0] for c in brug[::3] + brug[-1:]]); cam = np.column_stack([cam[:, :2], np.full(len(cam), 1.2)]); retn = np.array([b['kompas'][i] for i in (range(n) if kun is None else kun)]); retn = np.append(retn[::3], retn[-1])
        z = np.load(D + '/farve.npz'); t = z['t']; w = np.asarray(Image.open(lf.farvekort(D)[0]))[int((STED[0] - t[2]) / -t[3]), int((STED[1] - t[0]) / t[1])] / 127.5
        rng = np.random.default_rng(frø); hv = np.array([(*(p * frem + (h_ + np.interp(p, b['s'], side)) * højre), d, nr, dr) for p, h_, d, nr, dr in HÅND]); q = np.concatenate([hv[:, :3], fordel(rng, cam, retn, s.kam[0][2], pix)]); o = np.argsort(-q[:, 2], kind='stable'); hånd = np.where(o < len(hv), o, -1); q = q[o]; ok = _fri(q) | (hånd >= 0); _, nær = _set(q[:, 0], q[:, 1], np.column_stack([xy, np.ones(n)]), np.ones((n, 2)), 1., 1.); ok &= (nær > .30 + q[:, 2] * .6) | (q[:, 2] < .35); q, hånd = q[ok], hånd[ok]  # intet stort lige på banen
        jord, stenmat = st.materialer(w, None); s.fjernjord(bl, jord); s.læg(rng, q, hånd, hv, stenmat, sf); s.ur(f'{s.sten} sten'); M, F = s.F[1:]
        for lille, stor, br, ned in ((A, M, 2.5, .3), (M, F, 14., 1.6)):
            _kant(lille.H, lille.x0, lille.y0, lille.d, stor.H, stor.x0, stor.y0, stor.d, br); gg = np.arange(N) * stor.d; i_ = lambda o, p: (o + gg > p + 2 * stor.d) & (o + gg < p + (N - 1) * lille.d - 2 * stor.d); stor.H0 = stor.H.copy(); stor.H[np.ix_(i_(stor.y0, lille.y0), i_(stor.x0, lille.x0))] -= ned
        s.antal = 0
        for navn2, fe, hul, mat in (('naer', A, None, jord), ('midt', M, A, s.midtmat), ('vaeg', F, M, s.vaegmat)):
            P, t, nn, sj = fe.net(alle, pix, grænse, åb, hul); uv = np.stack([(P[:, 0] - fe.x0 + fe.d / 2) / (N * fe.d), (P[:, 1] - fe.y0 + fe.d / 2) / (N * fe.d)], 1); m = bl.læg_net(navn2, P, t, uv, mat); m.data.normals_split_custom_set_from_vertices(nn); m.data.attributes.new('stejl', 'FLOAT', 'POINT').data.foreach_set('value', sj.astype(np.float32)); s.antal += len(t)
        M.normaler(fil('n_midt_k.exr')); F.normaler(fil('n_vaeg_k.exr')); s.billeder(); [delattr(fe, 'st') for fe in s.F]; s.ur(f'jorden: {s.antal / 1e6:.2f} mio. trekanter'); s.A = A; s.F0 = s.F; s.F = F; s.fjernt(lf, da, y, f, S, navn, STED, alle, pix, lag); s.hirise(hi, hk); h = s.himmel(); bl.gem_exr(fil('himmel_k.exr'), np.concatenate([h, np.ones_like(h[..., :1])], -1).astype(np.float32)); bl.lys(sc, s.sol, fil('himmel_k.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100; sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 2; sc.render.use_persistent_data = True
        # Kameraet som en bevægelse, så Blender kan regne sløringen
        for i, (p, ak, fov) in enumerate(s.kam):
            bl.sæt_kamera(sc, p, ak, fov, .1, 5e6); c = sc.camera; c.rotation_mode = 'QUATERNION'; M4 = c.matrix_world.copy(); q = M4.to_quaternion(); q = -q if i and q.dot(sidst) < 0 else q; sidst = q.copy(); c.location, c.rotation_quaternion = M4.to_translation(), q; c.keyframe_insert('location', frame=i - 1); c.keyframe_insert('rotation_quaternion', frame=i - 1)
        sc.render.use_motion_blur = blød; sc.render.motion_blur_shutter = LUKKER
        for o in bpy.data.objects:
            if o.type == 'MESH': o.cycles.use_motion_blur = False
        s.pasmappe = fil(f'pas_k{os.getpid()}'); os.makedirs(s.pasmappe, exist_ok=True); s.fil = bl.pas(sc, s.pasmappe + '/'); s.ur(f'klar: {s.sten} sten, i alt {s.antal / 1e6:.2f} mio. trekanter')

    def læg(s, rng, q, hånd, hv, mat, sf):
        former, pkt = [], []
        for i, f in enumerate(sf.alle(s.D)):
            z = np.load(f); m = s.bl.læg_net(f'form{i}', z['p'], z['t'], np.zeros((len(z['p']), 2)), mat); m.data.attributes.new('krog', 'FLOAT', 'POINT').data.foreach_set('value', z['k']); former.append(m.data); pkt.append(z['p'][::97]); s.bpy.data.objects.remove(m)
        n = len(q); x, y, D = q.T; form = rng.integers(len(former), size=n); drej = rng.random(n) * 6.283; h = hånd >= 0; form[h] = hv[hånd[h], 3]; drej[h] = hv[hånd[h], 4]; tilt = np.where(D > .12, .10, .35)[:, None] * rng.normal(size=(n, 2)); lav, høj = np.empty(n), np.empty(n); R3 = np.stack([-np.sin(tilt[:, 1]), np.cos(tilt[:, 1]) * np.sin(tilt[:, 0]), np.cos(tilt[:, 1]) * np.cos(tilt[:, 0])], 1)
        for i, p in enumerate(pkt):
            for a in np.array_split(np.flatnonzero(form == i), 1 + n // 200000): v = R3[a] @ p.T; lav[a], høj[a] = v.min(1, initial=9) * D[a], v.max(1, initial=-9) * D[a]
        hø = høj - lav; ned = hø * (.16 + .28 * rng.random(n)); z = np.empty(n); sat = np.zeros(n, bool)
        for fe in s.F: m = fe.inde(x, y, 3 * fe.d) & ~sat; z[m] = _hent(fe.H, fe.x0, fe.y0, fe.d, x[m], y[m]); sat |= m
        punktsky(s.bpy, former, mat, np.stack([x, y, z - lav - ned], 1), form, np.stack([*tilt.T, drej], 1), D, np.stack([rng.random(n), rng.random(n) ** 1.5, np.zeros(n)], 1)); d = (D > .05) & s.F[0].inde(x, y, .1)
        A = s.F[0]; _driver(A.H, A.x0, A.y0, A.d, np.stack([x, y, D * .5, hø - ned], 1)[d], math.sin(VIND), math.cos(VIND)); s.sten = n

    def fjernjord(s, bl, jord):
        """Jordens materiale til de to grove felter: uden de mindste korn (de ville blive til støj på afstand), med fladens retning fra et billede."""
        s.midtmat, s.vaegmat = jord.copy(), jord.copy(); s.nb = []
        for m, fin, grov in ((s.midtmat, 1.2, .05), (s.vaegmat, .25, .25)):
            n, L = m.node_tree.nodes, m.node_tree.links.new; d = next(q for q in n if q.type == 'BSDF_DIFFUSE'); bump = [q for q in n if q.type == 'BUMP']; korn = [q for q in n if q.type == 'TEX_NOISE' and q.inputs['Scale'].default_value > 200][0]; korn.inputs['Scale'].default_value = fin; korn.inputs['Detail'].default_value = 5; gr = [q for q in n if q.type == 'TEX_NOISE' and abs(q.inputs['Scale'].default_value - 48) < 1][0]; gr.inputs['Scale'].default_value = fin * 1.7
            for q in bump: q.inputs['Distance'].default_value = grov * (.5 if q.inputs['Normal'].is_linked else 1)
            t = n.new('ShaderNodeTexImage'); t.interpolation = 'Linear'; t.extension = 'EXTEND'; u = n.new('ShaderNodeUVMap'); u.uv_map = 'uv'; L(u.outputs[0], t.inputs[0]); v = n.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; L(t.outputs[0], v.inputs[0]); v.inputs[1].default_value, v.inputs[2].default_value = (2, 2, 2), (-1, -1, -1); r = n.new('ShaderNodeVectorMath'); r.operation = 'NORMALIZE'; L(v.outputs[0], r.inputs[0])
            L(r.outputs[0], next(q for q in bump if not q.inputs['Normal'].is_linked).inputs['Normal']); x = next(q for q in n if q.type == 'SEPXYZ'); L(r.outputs[0], x.inputs[0]); s.nb.append(t)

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
def eksponering(D, c, land, ny=False):
    f = D + '/kant_e.json'
    if ny or not os.path.exists(f): json.dump(.29 / float(np.percentile((c @ np.array([.2126, .7152, .0722]))[land], 75)), open(f, 'w'))
    return json.load(open(f))


def billede(D, nr, B=1920, samples=64, navn='kant', **ekstra):
    """Enkelte billeder af klippet (nr: liste). Kun det, de billeder ser, bygges."""
    from PIL import Image
    s = Kant(D, B, B * 9 // 16, samples, kun=[i + 1 for i in nr], **ekstra)
    for i in nr: c, land, a, b = s.tegn(i); Image.fromarray(færdig(c, land, e=eksponering(D, c, land))).save(f'{D}/{navn}-{i:03d}.png'); s.ur(f'billede {i}: {B} × {s.H}, {samples} samples, Cycles {a:.1f} s, luften {b:.1f} s')
    return s


def klip(D, B=1920, samples=16, hver=1, mappe='kant_klip', stop=None, **ekstra):
    """Hele klippet, ét billede ad gangen. Færdige billeder springes over, så det kan fortsætte. stop: sekunder, før kørslen slutter af sig selv."""
    from PIL import Image
    t0 = time.time(); ud = f'{D}/{mappe}'; os.makedirs(ud, exist_ok=True); n = len(bane()['s']) - 2; mangler = [i for i in range(0, n, hver) if not os.path.exists(f'{ud}/{i:04d}.png')]
    if not mangler: print('alle billeder er der'); return
    s = Kant(D, B, B * 9 // 16, samples, **ekstra); tid = []
    for i in mangler:
        if stop and time.time() - t0 > stop: break
        c, land, a, b = s.tegn(i); f = f'{ud}/{i:04d}.png'; Image.fromarray(færdig(c, land, e=eksponering(D, c, land))).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f); tid.append((a, b))
        if B > 1000: np.save(f'{ud}/{i:04d}_d.npy', s.dist.astype(np.float32))
        if i % 6 == 0: s.ur(f'billede {i}: Cycles {a:.1f} s, luften {b:.1f} s')
    t = np.array(tid); json.dump(dict(bredde=B, samples=samples, billeder=len(t), cycles=t[1:, 0].mean(), luft=t[1:, 1].mean(), foerste=t[0].sum()) if len(t) > 1 else {}, open(f'{ud}/tid-{int(t0)}.json', 'w')); s.ur(f'{len(t)} billeder, i snit {t[1:].sum(1).mean():.1f} s. Mangler {n // hver - len([x for x in os.listdir(ud) if x.endswith(".png")])}')
