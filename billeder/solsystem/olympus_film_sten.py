# Sten og grus tæt på (prøve 2, del B): kameraet står 1-2 m over jorden ved calderaens sydlige kant i morgenlys.
# Kaldes af lav_olympus_film.py sten-billede og sten. Scenen er i meter med nulpunktet på jorden under kameraet (ellers æder højden på
# 21 km decimalerne). Luften regnes stadig i km.
#
# Målt: landet i stort (CTX, 20 m mellem punkterne) og alt, man ser nede i calderaen. TILFØJET: alt under ca. 20 m, altså jordens små bakker,
# trinene i klippekanten, stenene, gruset og støvet, der er blæst op om dem. Stenenes størrelser følger formlen fra Golombek og Rapp (1997).
import math, os, time
import numpy as np
from numba import njit, prange
from scipy.interpolate import RectBivariateSpline
from scipy.special import exp1
from olympus_film_scene import K, Luft, Ramme, Skygge, bevægelse, færdig, kamera_akser, læg_sammen, stråler

N = 8193
FELTER = (.005, .30)   # m mellem punkterne i det nære felt (41 m) og det næste (2,5 km)
DÆKKET = .085          # hvor stor en del af jorden stenene dækker (k i formlen)
VIND = math.radians(110)  # støvet er blæst mod denne retning (kompas), valgt af os


# ---------- Jorden ----------
@njit(fastmath=True)
def _hash(i, j, f):
    h = (i * 374761393 + j * 668265263 + f * 974634777) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = h ^ (h >> 16); return (h & 0xffff) / 32768. - 1, ((h >> 16) & 0xffff) / 32768. - 1


@njit(fastmath=True)
def _støj(x, y, f):  # glat støj, -1 til 1
    i, j = int(math.floor(x)), int(math.floor(y)); u, v = x - i, y - j; a, b = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10); s = 0.
    for p, q, w in ((0, 0, (1 - a) * (1 - b)), (1, 0, a * (1 - b)), (0, 1, (1 - a) * b), (1, 1, a * b)):
        gx, gy = _hash(i + p, j + q, f); s += w * (gx * (u - p) + gy * (v - q))
    return s * 1.5


@njit(fastmath=True)
def _trin(z, s, k):  # vandrette trin med højden s og bløde kanter
    q = z / s; i = math.floor(q); f = min(max((q - i - .5) / k + .5, 0.), 1.); return (i + f * f * (3 - 2 * f)) * s


@njit(parallel=True, fastmath=True)
def _form(H, st, x0, y0, d, mindst):
    """Lægger de små former på H (m). st: hvor stejlt landet er (0-1). Bølger ned til mindst (m), så begge felter har de samme store former."""
    for i in prange(H.shape[0]):
        y = y0 + i * d
        for j in range(H.shape[1]):
            x = x0 + j * d; s = st[i, j]; a = 0.; l = 23.; k = 0
            while l > mindst:
                w = min(1., (l / mindst - 1)); r = _støj(x / l + 7.1 * k, y / l - 3.7 * k, k)
                a += w * (.0125 * l ** .78 * r * (1 + 2.2 * s) + (.05 * l ** .9 * s * (.5 - abs(r)) if l < 12 else 0.)); l *= .47; k += 1
            m = _støj(x / 1.3, y / .9, 31); a += .012 * max(0., m - .15) * (1 - s)  # små knolde af støv
            z = H[i, j] + a; u = min(max((_støj(x / 58, y / 58, 51) + .55 * _støj(x / 19, y / 19, 52) + .02) / .30, 0.), 1.); s *= .10 + .90 * u * u * (3 - 2 * u); st[i, j] = s  # klippen stikker kun frem i pletter, resten er støv
            if s > .2:  # klippelag: trin i kanten. Kun hvor det er rigtig stejlt, for lave trin ligner tynde, mørke ridser i støvet
                g = min((s - .2) / .35, 1.); g = g * g * (3 - 2 * g)
                q = z + 1.1 * _støj(x / 17, y / 17, 41) + .35 * _støj(x / 3.1, y / 3.1, 42); t = _trin(q, 1.7, .34) * .6 + _trin(q + .4, .46, .4) * .4; z += g * s * .85 * (t - q)
            H[i, j] = z


@njit(parallel=True, fastmath=True)
def _skrænt(H, d, ud):  # hældningen som 0 (under 17 grader) til 1 (over 33)
    n, m = H.shape
    for i in prange(n):
        for j in range(m):
            a = (H[i, min(j + 1, m - 1)] - H[i, max(j - 1, 0)]) / (2 * d); b = (H[min(i + 1, n - 1), j] - H[max(i - 1, 0), j]) / (2 * d); s = min(max((math.sqrt(a * a + b * b) - .30) / .35, 0.), 1.); ud[i, j] = s * s * (3 - 2 * s)


@njit(fastmath=True)
def _slå(H, x0, y0, d, x, y):
    u, v = min(max((x - x0) / d, 0.), H.shape[1] - 1.001), min(max((y - y0) / d, 0.), H.shape[0] - 1.001); j, i = int(u), int(v); u -= j; v -= i
    return (H[i, j] * (1 - u) + H[i, j + 1] * u) * (1 - v) + (H[i + 1, j] * (1 - u) + H[i + 1, j + 1] * u) * v


@njit(fastmath=True)
def _driver(H, x0, y0, d, S, wx, wy):  # støvet ligger op ad stenene og i en hale bag dem. S: x, y, radius, højde over jorden
    for q in range(len(S)):
        x, y, r, h = S[q]; R = r * 5.5; i0, i1, j0, j1 = max(0, int((y - R - y0) / d)), min(H.shape[0], int((y + R - y0) / d) + 1), max(0, int((x - R - x0) / d)), min(H.shape[1], int((x + R - x0) / d) + 1)
        for i in range(i0, i1):
            for j in range(j0, j1):
                a, b = x0 + j * d - x, y0 + i * d - y; l = math.sqrt(a * a + b * b); u, v = a * wx + b * wy, -a * wy + b * wx
                H[i, j] += h * .24 * math.exp(-max(l - .75 * r, 0.) / (.30 * r)) + (h * .34 * math.exp(-(v / (.55 * r)) ** 2) * (u / r) * math.exp(1 - u / (.95 * r)) * .6 if u > 0 else 0.)


class Felt:  # et kvadrat med N × N punkter, x mod øst og y mod nord (m)
    def __init__(s, midt, d, spline):
        s.d, s.x0, s.y0 = d, round(midt[0] / d) * d - (N // 2) * d, round(midt[1] / d) * d - (N // 2) * d; i = np.arange(N) * d
        s.H = spline(s.y0 + i, s.x0 + i).astype(np.float32); s.st = np.empty_like(s.H); _skrænt(s.H, d, s.st); _form(s.H, s.st, s.x0, s.y0, d, d * 2.2)

    def slå(s, x, y): return np.array([_slå(s.H, s.x0, s.y0, s.d, a, b) for a, b in zip(np.atleast_1d(x), np.atleast_1d(y))])
    def inde(s, x, y, kant=0): return (x > s.x0 + kant) & (x < s.x0 + (N - 1) * s.d - kant) & (y > s.y0 + kant) & (y < s.y0 + (N - 1) * s.d - kant)

    def net(s, kameraer, pix, grænse, åb, hul=None):
        from olympus_film_scene import rtin
        v = np.zeros_like(s.H); x = s.x0 + np.arange(N) * s.d; y = s.y0 + np.arange(N) * s.d
        for a in range(0, N, 512):
            for (cx, cy, cz), f in kameraer:
                dx, dy, dz = x[None] - cx, y[a:a + 512, None] - cy, s.H[a:a + 512] - cz; l = np.sqrt(dx * dx + dy * dy + dz * dz) + .05; c = (dx * f[0] + dy * f[1] + dz * f[2]) / l
                v[a:a + 512] = np.maximum(v[a:a + 512], np.where(c > åb, 1., np.where(c > åb - .2, .25, .06)) / (l * pix))
        t = rtin(s.H, v, grænse); del v; ids, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); r, c = ids // N, ids % N; X, Y = x[c], y[r]
        if hul is not None:  # det finere felt dækker her
            t = t[~hul.inde(X, Y, .4)[t].all(1)]; b, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); r, c, X, Y = r[b], c[b], X[b], Y[b]
        P = np.stack([X, Y, s.H[r, c]], 1).astype(np.float32); H0 = getattr(s, 'H0', s.H); q = lambda a, b: H0[np.clip(a, 0, N - 1), np.clip(b, 0, N - 1)]; n = np.stack([q(r, c - 1) - q(r, c + 1), q(r - 1, c) - q(r + 1, c), np.full(len(r), 2 * s.d, np.float32)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True)
        if hul is None: P[:, 2] -= .035 * np.clip(1 - np.minimum(np.minimum(r, N - 1 - r), np.minimum(c, N - 1 - c)) * s.d / .5, 0, 1)  # kanten glider blødt ned under det næste felt (en lodret kant blev til en mørk streg)
        o = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]])[:, 2] < 0; t[o] = t[o][:, [0, 2, 1]]; return P, t, n, s.st[r, c]


# ---------- Stenene ----------
def antal_over(D, k=DÆKKET):  # antal sten pr. m² med diameter over D (m), ud fra andelen k · e^(-qD) (Golombek og Rapp 1997)
    q = 1.79 + .152 / k; D = np.asarray(D, float); return 4 * k * q / math.pi * (np.exp(-q * D) / D - q * exp1(q * D))


@njit(parallel=True, fastmath=True)
def _kant(H, x0, y0, d, B, bx, by, bd, br):  # det fine felts yderste br meter går over i det næste felt, så der ikke er en streg mellem dem
    n = H.shape[0]
    for i in prange(n):
        for j in range(n):
            e = min(min(i, n - 1 - i), min(j, n - 1 - j)) * d
            if e < br: w = e / br; w = w * w * (3 - 2 * w); H[i, j] = H[i, j] * w + _slå(B, bx, by, bd, x0 + j * d, y0 + i * d) * (1 - w)


@njit
def _fri(x, y, r):  # fjerner sten, der ligger oven i en større (de største først)
    ok = np.ones(len(x), np.bool_)
    for i in range(1, len(x)):
        for j in range(i):
            if r[j] < r[i] * .3 and j > 4000: break
            if ok[j] and (x[i] - x[j]) ** 2 + (y[i] - y[j]) ** 2 < (.42 * (r[i] + r[j])) ** 2: ok[i] = False; break
    return ok


def fordel(rng, kam, retning, fov, sol, pix, størst=.75):
    """Tilfældige sten i ringe om kameraerne: små kun tæt på, for længere væk er de mindre end en pixel. Returnerer x, y, D (m)."""
    ud = []; ringe = [0, 2, 4, 7, 12, 20, 35, 60, 110, 200, 350]; D = np.geomspace(.003, størst, 400); GRUS = 2.6; c = np.mean([k[:2] for k in kam], 0); rk = max(np.linalg.norm(np.array(k[:2]) - c) for k in kam)
    for a, b in zip(ringe[:-1], ringe[1:]):
        lille = max(.004, 1.3 * pix * max(a - rk, .9)); n = antal_over(np.array([lille, størst])); F = math.pi * (b * b - a * a); m = rng.poisson((n[0] - n[1]) * F * 1.9)
        cdf = antal_over(D); d = np.interp(n[1] + rng.random(m) * (n[0] - n[1]), cdf[::-1], D[::-1]); v = rng.random(m) * 2 * np.pi; r = np.sqrt(a * a + rng.random(m) * (b * b - a * a)); x, y = c[0] + r * np.sin(v), c[1] + r * np.cos(v)
        tæt = np.array([_støj(p / 5.3, q / 5.3, 77) + .6 * _støj(p / 1.7, q / 1.7, 78) for p, q in zip(x, y)]); ok = rng.random(m) * 1.9 < np.clip(.92 + 1.5 * tæt, .12, 1.9)  # lidt i klynger
        af = (v - retning + np.pi) % (2 * np.pi) - np.pi; ok &= (np.abs(af) < math.radians(fov) / 2 + .12 + 2.2 * (rk + 1) / max(r.min(initial=9e9), .6) * (a < 12)) | ((np.hypot(x - c[0], y - c[1]) < 9) & (d > .03))  # uden for billedet kun dem, der kan kaste skygge
        ud.append(np.stack([x, y, d], 1)[ok])
        if b <= 7:  # grus under 2 cm: 2,6 gange så tæt som formlen, valgt efter fotoet fra Spirit
            m = rng.poisson((antal_over(.0035) - antal_over(.02)) * F * (GRUS - 1)); u = rng.random(m); d = np.interp(antal_over(.02) + u * (antal_over(.0035) - antal_over(.02)), cdf[::-1], D[::-1]); v = rng.random(m) * 2 * np.pi; r = np.sqrt(a * a + rng.random(m) * (b * b - a * a)); af = (v - retning + np.pi) % (2 * np.pi) - np.pi
            ud.append(np.stack([c[0] + r * np.sin(v), c[1] + r * np.cos(v), d], 1)[np.abs(af) < math.radians(fov) / 2 + .15 + (1.2 if rk else 0)])
    q = np.concatenate(ud); q = q[np.argsort(-q[:, 2])]; return q


def materialer(farve, nav):
    import bpy
    import olympus_film_blender as bl

    def ny(navn):
        m = bpy.data.materials.new(navn); m.use_nodes = True; N_ = m.node_tree; N_.nodes.clear(); n = N_.nodes; L = N_.links.new; ud = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); d.inputs['Roughness'].default_value = .5; L(d.outputs[0], ud.inputs[0]); return m, n, L, d

    def støj(n, L, vek, skala, det=4, ru=.6):
        q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = skala; q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = ru; L(vek, q.inputs['Vector']); return q.outputs[0]

    def spænd(n, L, a, b0, b1, c0=0., c1=1.):
        q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; L(a, q.inputs[0])
        for i, v in zip((1, 2, 3, 4), (b0, b1, c0, c1)): q.inputs[i].default_value = v
        return q.outputs[0]

    def mat(n, L, op, a, b):
        q = n.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L(v, q.inputs[i])
        return q.outputs[0]

    def bland(n, L, f, a, b):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; L(f, q.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): q.inputs[i].default_value = (*v, 1)
            else: L(v, q.inputs[i])
        return q.outputs[2]

    def bump(n, L, h, dist, nor=None, styrke=1.):
        q = n.new('ShaderNodeBump'); q.inputs['Distance'].default_value = dist; q.inputs['Strength'].default_value = styrke; L(h, q.inputs['Height'])
        if nor is not None: L(nor, q.inputs['Normal'])
        return q.outputs[0]
    støv = tuple(np.array((.385, .232, .142)) * farve); mørk = tuple(np.array((.22, .132, .090)) * farve); basalt, lys = (.082, .077, .076), (.150, .134, .124)
    m, n, L, d = ny('jord'); g = n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; a = n.new('ShaderNodeAttribute'); a.attribute_name = 'stejl'
    f = spænd(n, L, støj(n, L, P, .55, 6), .36, .66); c = bland(n, L, f, tuple(np.array(støv) * .80), tuple(np.array(støv) * 1.08)); korn = støj(n, L, P, 260, 3, .7); c = bland(n, L, spænd(n, L, korn, .60, .74, 0, .55), c, tuple(np.array(mørk) * .75))  # mørke korn i støvet
    s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Normal'], s.inputs[0]); kl = mat(n, L, 'MULTIPLY', a.outputs['Fac'], spænd(n, L, s.outputs[2], .93, .70)); kl = mat(n, L, 'MULTIPLY', kl, spænd(n, L, støj(n, L, P, .8, 6, .65), .30, .62, .25, .9)); c = bland(n, L, kl, c, tuple(np.array(basalt) * 1.1 + np.array(mørk) * .35))
    L(c, d.inputs['Color']); L(bump(n, L, korn, .0016, bump(n, L, støj(n, L, P, 48, 5, .62), .006)), d.inputs['Normal']); bl.afstand_ud(m); jord = m
    m, n, L, d = ny('sten'); g = n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; k = n.new('ShaderNodeAttribute'); k.attribute_name = 'krog'; o = n.new('ShaderNodeObjectInfo'); s = n.new('ShaderNodeSeparateXYZ'); os_ = n.new('ShaderNodeSeparateColor'); L(o.outputs['Color'], os_.inputs[0])
    c = bland(n, L, os_.outputs[0], basalt, lys); c = bland(n, L, spænd(n, L, støj(n, L, P, 22, 6, .65), .35, .7, 0, .5), c, tuple(np.array(basalt) * .62)); c = bland(n, L, spænd(n, L, k.outputs['Fac'], .15, .9, 0, .35), c, tuple(np.array(lys) * 1.35))  # lysere, slidte kanter
    fin = bump(n, L, støj(n, L, P, 420, 4, .65), .0011, bump(n, L, støj(n, L, P, 90, 5, .6), .0030)); L(fin, s.inputs[0])
    op = mat(n, L, 'ADD', s.outputs[2], mat(n, L, 'MULTIPLY', mat(n, L, 'SUBTRACT', støj(n, L, P, 14, 5, .6), .5), .9)); op = mat(n, L, 'ADD', op, mat(n, L, 'MULTIPLY', os_.outputs[1], .45)); op = mat(n, L, 'ADD', op, mat(n, L, 'MULTIPLY', k.outputs['Fac'], -.35))
    c = bland(n, L, spænd(n, L, op, .80, 1.24, .06, .92), c, tuple(np.array(støv) * .97)); L(c, d.inputs['Color']); L(fin, d.inputs['Normal']); bl.afstand_ud(m); return jord, m


class Nær:
    """Scenen tæt på. kameraer: [(x, y, højde over jorden, kompas, vinkel, synsfelt, krængning)], x og y i meter fra stedet."""

    def __init__(s, D, sted, kameraer, B, H, samples, sol=(72, 9), tau=.30, frø=5, hånd=(), grænse=.45, lag=.30, sten=True):
        import bpy
        import lav_olympus_film as lf, olympus_film_blender as bl, olympus_film_stenform as sf
        import olympus_film_data as da
        s.bpy, s.bl, s.D, s.B, s.H = bpy, bl, D, B, H; s.t0 = time.time(); navn = 'caldera'; S = lf.SCENER[navn]; y, f = lf.ydre(D), lf.fint(D, navn, *S['midt']); s.fin = f; s.ramme = ra = Ramme(*sted)
        k, v = map(math.radians, sol); s.sol = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]); s.luft = Luft(tau=tau); s.skygge = Skygge(ra, y.slå, s.sol); s.g = float(f.slå(*sted))
        # Landet omkring stedet som en glat flade i meter (kubisk mellem CTX-kortets punkter)
        i0, j0 = int((f.y0 - sted[0] * K) / f.px), int((sted[1] * K - f.x0) / f.px); q = 170; u = f.h[i0 - q:i0 + q + 1, j0 - q:j0 + q + 1].astype(float); glat = RectBivariateSpline(np.arange(2 * q + 1), np.arange(2 * q + 1), u, kx=3, ky=3, s=0)
        a = np.arange(-2700., 2701, 10.); X, Y = np.meshgrid(a, a); b, l, _ = ra.tilbage(X / 1000, Y / 1000, s.g); h = glat.ev((f.y0 - b * K) / f.px - .5 - i0 + q, (l * K - f.x0) / f.px - .5 - j0 + q) / 1000
        Z = (np.sqrt((R_ + h) ** 2 - (X / 1000) ** 2 - (Y / 1000) ** 2) - R_ - s.g) * 1000; land = RectBivariateSpline(a, a, Z, kx=3, ky=3, s=0)
        r = math.radians(np.mean([c[3] for c in kameraer])); frem = np.array([math.sin(r), math.cos(r)]); c = np.mean([c[:2] for c in kameraer], 0); s.A, s.F = Felt(c + frem * 15, FELTER[0], land), Felt(c + frem * 950, FELTER[1], land); s.ur('jorden')
        s.kam = []
        for c in kameraer: s.kam.append((np.array([c[0], c[1], s.A.slå(c[0], c[1])[0] + c[2]]), kamera_akser(c[3], c[4], c[6]), c[5]))
        s.sc = sc = bl.ryd(); fov = max(c[2] for c in s.kam); pix = math.radians(fov) / B; åb = math.cos(math.radians(fov) * .60); alle = [(c[0], c[1][2]) for c in s.kam[::6] + s.kam[-1:]]
        z = np.load(D + '/farve.npz'); t = z['t']; q = lf.farvekort(D); from PIL import Image
        w = np.asarray(Image.open(q[0]))[int((sted[0] - t[2]) / -t[3]), int((sted[1] - t[0]) / t[1])] / 127.5; jord, stenmat = materialer(w, None)
        s.antal = 0; s.sten = 0
        if sten: s.læg_sten(np.random.default_rng(frø), alle, r, fov, pix, hånd, stenmat, sf)
        A, F = s.A, s.F; _kant(A.H, A.x0, A.y0, A.d, F.H, F.x0, F.y0, F.d, 2.5); g = np.arange(N) * F.d; ind = lambda o, q: (o + g > q + .6) & (o + g < q + (N - 1) * A.d - .6)
        F.H0 = F.H.copy(); F.H[np.ix_(ind(F.y0, A.y0), ind(F.x0, A.x0))] -= .3  # det grove felt ligger lidt nede under det fine, ellers skærer de hinanden i en mørk streg. H0: lyset regnes ud fra den flade, der ikke er sænket
        for navn2, fe, hul in (('naer', s.A, None), ('midt', s.F, s.A)):
            P, t, n, st = fe.net(alle, pix, grænse, åb, hul); m = bl.læg_net(navn2, P, t, np.zeros((len(P), 2)), jord); m.data.normals_split_custom_set_from_vertices(n); e = m.data.attributes.new('stejl', 'FLOAT', 'POINT'); e.data.foreach_set('value', st.astype(np.float32)); s.antal += len(t)
        del s.F.st, s.A.st, s.F.H0; s.ur(f'jorden: {s.antal / 1e6:.2f} mio. trekanter')
        s.fjernt(lf, da, y, f, S, navn, sted, alle, pix, lag)
        h = s.himmel(); fil = lambda x: os.path.join(D, x); bl.gem_exr(fil('himmel_s.exr'), np.concatenate([h, np.ones_like(h[..., :1])], -1).astype(np.float32)); bl.lys(sc, s.sol, fil('himmel_s.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100; sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 2; sc.render.use_persistent_data = True
        os.makedirs(fil('pas_s'), exist_ok=True); s.fil = bl.pas(sc, fil('pas_s') + '/'); s.ur(f'klar: {s.sten} sten')

    def ur(s, hvad): print(f'{time.time() - s.t0:6.1f} s  {hvad}', flush=True)

    def himmel(s):
        import lav_olympus_film as lf
        return lf.Scene.himmel(s, s.km(s.kam[0][0]))

    def km(s, p): return np.array(p) / 1000 + np.array([0, 0, s.g])

    def læg_sten(s, rng, kam, retning, fov, pix, hånd, mat, sf):
        from mathutils import Euler
        bpy, former = s.bpy, []
        for i, f in enumerate(sf.alle(s.D)):
            z = np.load(f); m = s.bl.læg_net(f'form{i}', z['p'], z['t'], np.zeros((len(z['p']), 2)), mat); e = m.data.attributes.new('krog', 'FLOAT', 'POINT'); e.data.foreach_set('value', z['k']); former.append((m.data, z['p'][::97])); bpy.data.objects.remove(m)
        q = fordel(rng, [k[0] for k in kam], retning, fov, s.sol, pix); hv = np.array([[*h[:3], h[3], h[4]] for h in hånd]).reshape(-1, 5); a = np.concatenate([hv[:, :3], q]); ok = _fri(a[:, 0], a[:, 1], a[:, 2])
        for k in kam: ok &= np.hypot(a[:, 0] - k[0][0], a[:, 1] - k[0][1]) > .45 + a[:, 2]  # ikke lige foran linsen
        ok[:len(hv)] = True; drift = []; ob = []
        for i in np.flatnonzero(ok):
            x, y, d = a[i]; fe = s.A if s.A.inde(x, y, .1) else s.F; z = _slå(fe.H, fe.x0, fe.y0, fe.d, x, y)
            nr, drej = (int(hv[i, 3]), hv[i, 4]) if i < len(hv) else (int(rng.integers(len(former))), rng.random() * 6.283); me, p = former[nr]; tilt = (.10 if d > .12 else .35) * rng.normal(size=2); R = np.array(Euler((tilt[0], tilt[1], drej)).to_matrix()); pz = (p @ R.T)[:, 2] * d; hø = np.ptp(pz); ned = hø * (.16 + .28 * rng.random())
            ob.append((me, (x, y, z - pz.min() - ned), (*tilt, drej), d, (rng.random(), rng.random() ** 1.5, 0, 1)))
            if d > .05 and fe is s.A: drift.append((x, y, d * .5, hø - ned))
        for i, (me, p, r, d, c) in enumerate(ob):
            o = bpy.data.objects.new(f's{i:06d}', me); o.location, o.rotation_euler, o.scale, o.color = p, r, (d, d, d), c; bpy.context.collection.objects.link(o)
        if drift: _driver(s.A.H, s.A.x0, s.A.y0, s.A.d, np.array(drift), math.sin(VIND), math.cos(VIND))
        s.sten = len(ob); s.ur(f'{len(ob)} sten, heraf {len(drift)} over 5 cm i det nære felt')

    def fjernt(s, lf, da, y, f, S, navn, sted, alle, pix, lag):  # calderaen og resten af Mars, som i prøve 1, men i meter og med former fra fotoet
        bl, ra = s.bl, s.ramme; n = lf.G + 1; fil = lambda x: os.path.join(s.D, x); farve, *F = lf.farvekort(s.D); foto = da.fotoform(s.D, navn); åb = math.cos(math.radians(s.kam[0][2]) * .62); km = [(s.km(p), fr) for p, fr in (alle[0], alle[-1])]
        for hvad, ko, g, fo, ned in (('fin', f, lf.G, foto, 1), ('ydre', y, 4096, None, 0)):
            if not os.path.exists(fil(f'n_{hvad}_s.exr')): bl.gem_exr(fil(f'n_{hvad}_s.exr'), bl.normalkort(ko, ra, 0, 0, n if ned else 4097))
            e = .05; M = ko.h.shape[0] * ko.px; hul = None if ned else (f.y0 / K - e, (f.y0 - n * f.px) / K + e, f.x0 / K + e, (f.x0 + n * f.px) / K - e); P, t, b, l = bl.trekanter(ko, ra, 0, 0, g, 1, km, pix, .45, åb, hul); P = (P - np.array([0, 0, s.g])) * 1000
            if ned:  # det fine felt på 2,5 km ligger oven på
                u = np.minimum(np.minimum(P[:, 0] - s.F.x0, s.F.x0 + (N - 1) * s.F.d - P[:, 0]), np.minimum(P[:, 1] - s.F.y0, s.F.y0 + (N - 1) * s.F.d - P[:, 1])); P[:, 2] -= np.clip((u - 5) / 60, 0, 1) * 45 + (u > 0) * .3
            m = bl.materiale(hvad, fil(f'n_{hvad}_s.exr'), fo, farve, .0012 if fo else 0, enhed=1000., form=True, lag=lag if fo else 0); o = bl.læg_net(hvad, P, t, np.stack([(l * K - ko.x0) / M, 1 - (ko.y0 - b * K) / M], 1), m); s.antal += len(t); bl.ekstra_uv(o, 'farve', np.stack([(l - F[0]) / F[1], 1 - (F[2] - b) / F[3]], 1), t)
            if fo: q = S['foto']; bl.ekstra_uv(o, 'foto', np.stack([((l - q[1]) * K + lf.FOTO / 2) / lf.FOTO, 1 - ((q[0] - b) * K + lf.FOTO / 2) / lf.FOTO], 1), t)
        s.ur(f'i alt {s.antal / 1e6:.2f} mio. trekanter')

    def tegn(s, i, navn):
        p, akser, fov = s.kam[i]; s.bl.sæt_kamera(s.sc, p, akser, fov, .1, 5e6); s.fil.file_name = navn; t = time.time(); s.bpy.ops.render.render(); a = time.time() - t; t = time.time()
        f = max((os.path.join(s.D, 'pas_s', x) for x in os.listdir(s.D + '/pas_s') if x.startswith(navn)), key=os.path.getmtime); sol, him, dy, alfa, af = s.bl.læs_pas(f); os.remove(f); d, l = stråler(akser, fov, s.B, s.H); s.d = d
        c, s.dist = læg_sammen(lambda d, q: s.luft.regn(s.km(p), d, q, s.sol, s.skygge), d, np.where(dy > 4e6, 0, dy * l / 1000), alfa, lambda T, Ts, q: T * (sol * s.luft.E * Ts + him), af / 1000); return c, s.dist > 0, a, time.time() - t


from olympus_film_scene import R as R_


# ---------- Billedet og klippet ----------
STED = (17.7236, -133.3840)  # calderaens sydlige kant, lige over væggen på HiRISE-billedet PSP_007959_1980. Her ser man 20 grader ned
RETNING = {'no': 45, 'n': 8}  # mod nordøst (Solen skråt forfra) eller mod nord (Solen fra højre)
# Sten lagt med hånden, så forgrunden er god: frem og til højre for kameraet (m), bredde (m), form, drejning
HÅND = [(3.45, -1.05, .52, 0, .6), (3.7, 1.35, .34, 3, 2.1), (2.35, .55, .16, 10, 4.0), (5.6, -.1, .40, 1, 1.2), (6.8, 2.6, .62, 2, 5.1), (8.5, -3.4, .70, 13, .3), (2.2, -.25, .09, 12, 2.7), (4.3, -2.1, .20, 6, 3.3)]


def læg(hånd, k):  # fra kameraets retning til øst og nord
    c, s = math.cos(math.radians(k)), math.sin(math.radians(k)); return [(f * s + h * c, f * c - h * s, d, n, r) for f, h, d, n, r in hånd]


def billede(D, hvor='n', B=1920, samples=64, navn=None, **ekstra):
    from PIL import Image
    k = RETNING[hvor]; s = Nær(D, STED, [(0, 0, ekstra.pop('højde', 1.45), k, ekstra.pop('vinkel', -11), ekstra.pop('fov', 66), 0)], B, B * 9 // 16, samples, hånd=læg(HÅND, k), **ekstra); c, land, a, b = s.tegn(0, 'b'); navn = navn or f'sten-{hvor}'
    np.savez(f'{D}/{navn}_lys.npz', c=c.astype(np.float16), land=land, dist=s.dist.astype(np.float32)); Image.fromarray(færdig(c, land)).save(f'{D}/{navn}.png'); s.ur(f'{navn}: {B} × {B * 9 // 16}, {samples} samples, Cycles {a:.1f} s, luften {b:.1f} s'); return s


def klip(D, B=1920, samples=16, fps=24, sek=2, hvor='n', fart=1.9):
    """Lavt forbi stenene, fart m i sekundet, med kameraet let krænget. Færdige billeder springes over, så kørslen kan fortsætte."""
    import json
    from PIL import Image
    k = RETNING[hvor]; n = fps * sek; ud = f'{D}/sten_klip'; os.makedirs(ud, exist_ok=True); r = math.radians(k); K_ = []
    for i in range(n):
        t = (i / (n - 1) - .5) * sek * fart; x, y = t * math.sin(r + .9), t * math.cos(r + .9); K_.append((x, y, 1.25 + .06 * t, k - 1.2 * t, -11, 66, 2.5 - .5 * t))  # mest sidelæns, så stenene glider forbi hinanden
    s = Nær(D, STED, K_, B, B * 9 // 16, samples, hånd=læg(HÅND, k)); e = None; tid = []
    for i in range(n):
        f = f'{ud}/{i:04d}.png'
        if os.path.exists(f): continue
        c, land, a, b = s.tegn(i, 'k'); tid.append((a, b)); kam = lambda j: (s.km(s.kam[j][0]), s.kam[j][1], s.kam[j][2]); j = i + 1 if i + 1 < n else i - 1; c = bevægelse(c, s.d, s.dist, kam(i), kam(j), .5 if j > i else -.5)
        np.save(f'{ud}/{i:04d}_d.npy', s.dist.astype(np.float32)); np.savez(f'{ud}/{i:04d}_k.npz', p=kam(i)[0], a=np.array(kam(i)[1]), fov=kam(i)[2])  # til at måle flimmer
        if e is None:
            e = json.load(open(f'{ud}/e.json')) if os.path.exists(f'{ud}/e.json') else .29 / float(np.percentile((c @ np.array([.2126, .7152, .0722]))[land], 75)); json.dump(e, open(f'{ud}/e.json', 'w'))
        Image.fromarray(færdig(c, land, e=e)).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f)
        if i % 6 == 0: s.ur(f'billede {i}: Cycles {a:.1f} s, luften {b:.1f} s')
    if len(tid) > 1: t = np.array(tid); json.dump(dict(bredde=B, samples=samples, billeder=len(t), cycles=t[1:, 0].mean(), luft=t[1:, 1].mean(), foerste=t[0].sum()), open(f'{ud}/tid.json', 'w')); s.ur(f'færdig: {len(t)} billeder, i snit {t[1:].sum(1).mean():.1f} s')


def flimmer(D, par=range(4, 46, 4), mappe='sten_klip', kam=None, grænser=(.05, 2)):
    """Hvor meget en sten eller et sandkorn blinker: Naboerne lægges oven på billedet ud fra afstanden og kameraet, og det, der er tilbage, er flimmer. grænser: tæt på og langt væk i km (skrænten: (5, 5))"""
    from PIL import Image
    from scipy import ndimage as nd
    u = f'{D}/{mappe}'; kam = kam or (lambda i: np.load(f'{u}/{i:04d}_k.npz')); læs = lambda i: (np.asarray(Image.open(f'{u}/{i:04d}.png')).astype(np.float32) @ np.array([.3, .59, .11], np.float32), np.load(f'{u}/{i:04d}_d.npy'), kam(i)); ud = []
    for i in par:
        a, q, k = læs(i); H, W = a.shape; d, _ = stråler(k['a'], float(k['fov']), W, H); m = q > 0; P = k['p'] + d * np.where(m, q, 1)[..., None]; rest = np.zeros_like(a)
        for j in (i - 1, i + 1):
            b, qb, kb = læs(j); v = P - kb['p']; h, o, f = kb['a']; z = v @ f; t = W / 2 / math.tan(math.radians(float(kb['fov'])) / 2); x, y = v @ h / z * t + W / 2 - .5, -(v @ o) / z * t + H / 2 - .5
            m &= (np.abs(nd.map_coordinates(qb, [y, x], order=0) / np.linalg.norm(v, axis=-1) - 1) < .02) & (x > 1) & (x < W - 2) & (y > 1) & (y < H - 2); rest += nd.map_coordinates(b, [y, x], order=1) * .5
        r = np.abs(rest - a); n = m & (q < grænser[0]); f = m & (q > grænser[1]); tal = lambda k: (r[k].mean(), np.percentile(r[k], 99), (r[k] > 20).mean() * 100) if k.sum() > 500 else (np.nan,) * 3; ud.append((*tal(n), *tal(f)[:2]))
    print('flimmer (af 255): tæt på i snit %.2f, 99 %% under %.1f, %.2f %% over 20. Langt væk (calderaen) i snit %.2f, 99 %% under %.1f' % tuple(np.nanmean(ud, 0)))
