# Klippevæggen tæt på (filmen, session 1): klippetrin, lag, revner, blokke og ur på calderaens sydlige væg. Bruges af olympus_film_kant.py.
#
# Fladen ligger i et net, der hælder ligesom væggen (u langs væggen, v op ad den, w ud fra den). Så får de lodrette klipper lige så mange punkter
# som resten, og der kan være udhæng. I et almindeligt højdekort bliver en klippe til udtværede striber.
# 1. Væggen i stort kommer fra højdekortet og HiRISE-formerne (målt).
# 2. Hvor fotoet fra HiRISE er ru i 1-8 m, er der bar klippe, og hvor det er glat, er der støv og ur (målt, `bar`).
# 3. TILFØJET: lagene i klippen (vandrette, 0,6-15 m tykke), de lodrette revner, blokkene og al form under ca. 4 m. Trinene flytter kun klippen op til ca. 5 m ud eller ind, så væggen er lige så høj som i virkeligheden.
import math
import numpy as np
from numba import njit, prange
from scipy import ndimage as nd
from scipy.interpolate import RectBivariateSpline
from olympus_film_sten import N, _hash, _slå, _støj


def bar(D):
    """Hvor ru HiRISE-fotoet er (0-1) i felter på 4 m: bar klippe mod støv og ur. Returnerer billedet (nord øverst) i hirise-kortets net."""
    import os
    from PIL import Image
    f = D + '/bar.npy'
    if os.path.exists(f): return np.load(f)
    Image.MAX_IMAGE_PIXELS = None; i = Image.open(D + '/hirise_form.png'); W, H = i.size; ud = np.zeros((H // 4, W // 4), np.float32)
    for r in range(0, H, 2048):  # stykkevis, så hukommelsen holder
        a0, a1 = max(0, r - 64), min(H, r + 2048 + 64); a = np.asarray(i.crop((0, a0, W, a1)))[..., :2].astype(np.float32) / 255 * 1.2 - .6; e = 0
        for k in range(2): q = a[..., k]; q = nd.gaussian_filter(q, .7) - nd.gaussian_filter(q, 5); e = e + q * q
        e = np.sqrt(nd.gaussian_filter(e, 7))[r - a0:r - a0 + min(2048, H - r)]; ud[r // 4:(r + e.shape[0]) // 4] = e[:e.shape[0] // 4 * 4].reshape(-1, 4, W // 4, 4).mean((1, 3))
    ud = nd.grey_closing(ud, 9); np.save(f, ud); return ud  # smalle, mørke skygger i fotoet tæller som klippe: de ligger bag trinene


def lag(rng, lo=-1600., hi=200.):
    """Lavalagene: hvor de begynder (m), hvor hårde de er (0-1) og hvor lyse. Tykke, hårde lag skiftes med bundter af tynde."""
    z, h, t = [lo], [], []; bundt = 0
    while z[-1] < hi:
        if bundt <= 0: bundt = int(rng.integers(2, 9)); tyk = rng.random() < .45; m = rng.uniform(5.5, 12.) if tyk else rng.uniform(.9, 2.8); bundt = 1 if tyk else bundt
        d = m * rng.lognormal(0, .22 if tyk else .32); z.append(z[-1] + d); h.append(rng.uniform(.85, 1.15) if tyk else (rng.uniform(.5, .95) if len(h) % 2 else rng.uniform(0., .42))); t.append(rng.uniform(.62, 1.38)); bundt -= 1
        if tyk: z.append(z[-1] + rng.uniform(1., 3.2)); h.append(rng.uniform(0, .25)); t.append(rng.uniform(.8, 1.3))  # en blød, løs bund mellem to strømme
    return np.array(z), np.array(h), np.array(t)


@njit(fastmath=True)
def _flise(x, y, f):  # skæve, plane brud: afstanden ud til den flade, der hører til den nærmeste celle, og hvor tæt vi er på kanten
    i, j = int(math.floor(x)), int(math.floor(y)); m1 = m2 = 9.; r = 0.
    for a in range(-1, 2):
        for b in range(-1, 2):
            p, q = _hash(i + a, j + b, f); cx, cy = i + a + .5 + .46 * p, j + b + .5 + .46 * q; dx, dy = x - cx, y - cy; d = dx * dx + dy * dy
            if d < m1: m2 = m1; m1 = d; g, h = _hash(i + a, j + b, f + 91); r = g * dx * .9 + h * dy * .9 + .55 * _hash(i + a, j + b, f + 57)[0]
            elif d < m2: m2 = d
    return r, math.sqrt(m2) - math.sqrt(m1)


@njit(fastmath=True)
def _frem(w, z0, cz, u, v, sk, fb, fl, e, zb, zh, tab, zlo):
    """Hvor langt klippen stikker frem i højden z = z0 + w · cz, og hvilket lag det er. Hårde lag er lodrette trin, bløde ligger længere inde."""
    z = z0 + w * cz; k = tab[min(max(int((z - zlo) * 10), 0), len(tab) - 1)]
    if z < zb[k]: k -= 1
    elif z >= zb[k + 1]: k += 1
    t = zb[k + 1] - zb[k]; rel = z - .5 * (zb[k] + zb[k + 1]); hl = zh[k] + .60 * _støj(u / 42 + 13.7 * k, v / 90 + .31 * k, 31) + .32 * _støj(u / 11 + 5.1 * k, .77 * k, 32); g = min(max((hl - .36) / .22, 0.), 1.); g = g * g * (3 - 2 * g)
    c = min(max(.75 * t, .7), 4.2) * (1 + .3 * _hash(k, 3, 71)[0]); q = sk / c + 17.3 * k + .14 * rel; m = math.floor(q); q -= m; h1, h2 = _hash(int(m), k, 74); i = int(m) + (1 if q > .5 else 0); rev = max(0., 1 - min(q, 1 - q) * c / .10) * .6 * max(_hash(i, k, 76)[0], 0.)  # lodrette revner, nogle steder åbne
    Rh = .35 * (zh[k] - .5) + .92 * rel * cz + h1 * .20 * min(t, 3.5) + (-.5 * min(t, 2.5) if h2 > .72 else 0.) - rev + fl; Rs = -.55 - .10 * min(t, 4.) + .18 * rel * cz + .35 * fl  # hver ottende søjle er faldet ned
    return Rs + (Rh - Rs) * g + fb - 5.0 * (1 - e), k


@njit(parallel=True, fastmath=True)
def _klippe(W, tone, u0, v0, d, O, eu, ev, ew, w0, E, gd, zb, zh, zt, tab, zlo, A, B, trin):
    """Finder klippens overflade: går ind mod væggen fra A m uden for til B m inde, til punktet er inde i klippen, og halverer så, til stedet er præcist."""
    n = W.shape[0]; cz = ew[2]
    for i in prange(n):
        v = v0 + i * d
        for j in range(n):
            u = u0 + j * d; b0 = _slå(w0, u0, v0, gd, u, v); e = _slå(E, u0, v0, gd, u, v); z0 = O[2] + u * eu[2] + v * ev[2] + b0 * ew[2]
            z0 += 3.2 * _støj(u / 120, v / 120, 3) + 1.0 * _støj(u / 31, v / 31, 4) + .30 * _støj(u / 6.1, v / 6.1, 5) + .10 * _støj(u / 1.3, v / 1.3, 8) + .018 * u; sk = u + .9 * _støj(u / 9, v / 9, 6) + .22 * _støj(u / 2.1, v / 2.1, 7)
            kl = _støj(u / 16 + .5 * _støj(u / 40, v / 40, 15), v / 75, 16); fb = .9 * _støj(u / 19, v / 19, 10) + .42 * _støj(u / 7.5, v / 7.5, 11) + .28 * _støj(u / 2.9, v / 2.9, 12) + .13 * _støj(u / 1.1, v / 1.1, 13) + .06 * _støj(u / .46, v / .46, 14) * min(1., .2 / d) - 2.6 * max(0., 1 - abs(kl) / .22) ** 2  # smalle kløfter ned ad væggen
            f1, k1 = _flise(u / 2.9 + .5 * fb, v / 1.9 + .3 * fb, 21); f2, k2 = _flise(u / .95, v / .7 + .4 * fb, 22); p = min(max(2.2 * _støj(u / 5.3, v / 5.3, 23) + .15, 0.), 1.); fl = .50 * f1 + .20 * f2 - .20 * p * max(0., 1 - k1 / .06) - .07 * p * max(0., 1 - k2 / .10)
            w = A; før = A; k = 0
            while w > -B:
                R, k = _frem(w, z0, cz, u, v, sk, fb, fl, e, zb, zh, tab, zlo); f = w - R
                if f <= 0: break
                før = w; w -= min(max(f * .5, trin), 1.0) if f > 2.5 else trin
            if w > -B and w < A:
                lo, hi = w, før
                for _ in range(6):
                    m = .5 * (lo + hi); R, q = _frem(m, z0, cz, u, v, sk, fb, fl, e, zb, zh, tab, zlo)
                    if m <= R: lo = m; k = q
                    else: hi = m
                w = lo
            W[i, j] = w; tone[i, j] = zt[k] * (1 + .16 * _støj(u / 5 + k, v / 2.5, 81)) * (1 + .10 * _hash(int(math.floor(sk / 2.2)), k, 75)[0])


@njit(parallel=True, fastmath=True)
def _støt(W, u0, v0, d):
    """Siderne, der går lige ind i væggen, bliver til ujævn klippe, der skråner ca. 55-75 grader. Uden det blev udhæng til flade, stribede forhæng."""
    n = W.shape[0]

    def fald(i, j): u, v = u0 + j * d, v0 + i * d; return d * min(max(2.3 + 1.5 * _støj(u / 1.7, v / 1.7, 61) + 1.1 * _støj(u / .5, v / .5, 62), 1.45), 4.)
    for i in prange(n):
        for j in range(1, n): W[i, j] = max(W[i, j], W[i, j - 1] - fald(i, j))
        for j in range(n - 2, -1, -1): W[i, j] = max(W[i, j], W[i, j + 1] - fald(i, j))
    for b in prange(n // 64 + 1):  # 64 søjler ad gangen, så hukommelsen læses i rækkefølge
        j0, j1 = b * 64, min(n, b * 64 + 64)
        for i in range(1, n):
            for j in range(j0, j1): W[i, j] = max(W[i, j], W[i - 1, j] - fald(i, j))
        for i in range(n - 2, -1, -1):
            for j in range(j0, j1): W[i, j] = max(W[i, j], W[i + 1, j] - fald(i, j))


@njit(parallel=True, fastmath=True)
def _ur(W, kl, L, E, w0, FW, ind, u0, v0, d, gd, kant, yder):
    """Støv og ur lægger sig i hylderne og kløfterne. W: klippen (bliver til den færdige flade), L: klippen glattet over nogle meter."""
    n = W.shape[0]
    for i in prange(n):
        v = v0 + i * d
        for j in range(n):
            u = u0 + j * d; e = _slå(E, u0, v0, gd, u, v); l = _slå(L, u0, v0, d * 8, u, v)
            T = l - .38 - .75 * (e - .45) + .30 * _støj(u / 8.7, v / 15, 91) + .10 * _støj(u / 1.9, v / 3.3, 92) + .035 * _støj(u / .55, v / .7, 93) + .014 * _støj(u / .21, v / .23, 94) * min(1., .1 / d); T = max(T, -4.2 + .35 * _støj(u / 21, v / 70, 95))
            r = W[i, j]; k = min(max((r - T + .03) / .12, 0.), 1.); kl[i, j] = k * k * (3 - 2 * k); h = .07; q = max(h - abs(r - T), 0.) / h; r = max(r, T) + q * q * h * .25
            m = min(min(j, n - 1 - j), min(i, n - 1 - i)) * d / yder if yder > 0 else 1.; m = min(max(min(m, _slå(ind, u0, v0, gd, u, v) / kant), 0.), 1.); m = m * m * (3 - 2 * m)  # mod kanten af feltet glider fladen over i det grove felt
            W[i, j] = _slå(w0, u0, v0, gd, u, v) * m + _slå(FW, u0, v0, gd, u, v) * (1 - m) + r * m - .25 * (1 - min(m * 6, 1.)); kl[i, j] *= m


class Flade:
    """Et skråt felt med N × N punkter. midt: x, y (m). retn: kompasretningen, væggen vender mod. hæld: grader. land og grov: højden (m) som
    funktion af (y, x) i punkter, målt og i det grove felt (det, fladen går over i). indre: et fint felt inde i et grovere
    med samme midte og retning (de samme former, så yderkanten passer). fri(x, y): afstanden til det felt, kameraet flyver over først, hvor fladen skal gå blødt over. E: bar klippe (0-1) som funktion af (x, y)."""

    def __init__(s, midt, retn, hæld, d, land, grov, E, lagene, fri=None, A=8., B=11., kant=14., indre=False):
        s.d = d; a, t = math.radians(retn), math.radians(hæld); ud = np.array([math.sin(a), math.cos(a)]); s.ew = np.array([*(ud * math.sin(t)), math.cos(t)]); s.ev = np.array([*(-ud * math.cos(t)), math.sin(t)]); s.eu = np.cross(s.ev, s.ew)
        s.O = np.array([*midt, float(land(np.array([midt[1]]), np.array([midt[0]]))[0])]); s.u0 = s.v0 = -(N // 2) * d; gd = d * 16; g = N // 16 + 2; q = s.u0 + np.arange(g) * gd; U, V = np.meshgrid(q, q)

        def løs(f):  # fladen f set fra det skrå net
            w = np.zeros_like(U)
            for _ in range(14): P = s.p(U, V, w); w = np.clip(w + .8 * (f(P[..., 1].ravel(), P[..., 0].ravel()).reshape(w.shape) - P[..., 2]) * math.cos(t), -160, 160)
            return w
        w0, FW = løs(land), løs(grov); P = s.p(U, V, w0); e = E(P[..., 0], P[..., 1]); ind = np.full_like(U, 1e3) if fri is None else fri(P[..., 0], P[..., 1]); zb, zh, zt = lagene; zlo = zb[0]; tab = np.searchsorted(zb, zlo + np.arange(int((zb[-1] - zlo) * 10)) / 10 + .05, side='right') - 1; tab = np.clip(tab, 1, len(zh) - 2)
        s.w0, s.e, s.gd = w0, e, gd; s.H = np.empty((N, N), np.float32); s.tone = np.empty((N, N), np.float32); s.kl = np.empty((N, N), np.float32)
        _klippe(s.H, s.tone, s.u0, s.v0, d, s.O, s.eu, s.ev, s.ew, w0, e, gd, zb, zh, zt, tab.astype(np.int64), zlo, A, B, .16); _støt(s.H, s.u0, s.v0, d); m = N // 8; c = s.H[:m * 8, :m * 8].reshape(m, 8, m, 8).mean((1, 3)); L = nd.gaussian_filter(np.maximum(c, -4.5), (5.0 / (8 * d), 2.6 / (8 * d)), mode='nearest')
        s.L = L; _ur(s.H, s.kl, L, e, w0, FW, ind, s.u0, s.v0, d, gd, kant, 0. if indre else kant)  # det fine felt ligger inde i det grove med de samme former og må ikke glide ned til den glatte flade: så stak kanten op som en grå stribe på et par meter

    def p(s, u, v, w): return s.O + np.asarray(u)[..., None] * s.eu + np.asarray(v)[..., None] * s.ev + np.asarray(w)[..., None] * s.ew

    def uv(s, P): q = np.asarray(P) - s.O; return q @ s.eu, q @ s.ev, q @ s.ew

    def dyb(s, P):  # hvor langt et punkt er inde i feltet (m, negativ udenfor)
        u, v, w = s.uv(P); h = (N // 2) * s.d; r = h - np.maximum(np.abs(u), np.abs(v)); return np.where(np.abs(w) < 200, r, -1)

    def net(s, kameraer, pix, grænse, åb, hul=0.):
        """Trekanterne. hul: det halve af siden i det finere felt indeni, som skal være tomt her."""
        from olympus_film_scene import rtin
        V = np.zeros_like(s.H); q = s.u0 + np.arange(N) * s.d
        for a in range(0, N, 512):
            c_ = [np.array([np.dot(c - s.O, e) for e in (s.eu, s.ev, s.ew)]) for c, _ in kameraer]; f_ = [np.array([np.dot(f, e) for e in (s.eu, s.ev, s.ew)]) for _, f in kameraer]
            for c, f in zip(c_, f_): du, dv, dw = q[None] - c[0], q[a:a + 512, None] - c[1], s.H[a:a + 512] - c[2]; l = np.sqrt(du * du + dv * dv + dw * dw) + .05; k = (du * f[0] + dv * f[1] + dw * f[2]) / l; V[a:a + 512] = np.maximum(V[a:a + 512], np.where(k > åb, 1., np.where(k > åb - .2, .25, .06)) / (l * pix))
        t = rtin(s.H, V, grænse); del V; ids, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); r, c = ids // N, ids % N
        if hul: t = t[~(np.maximum(np.abs(q[c]), np.abs(q[r])) < hul - 1.)[t].all(1)]; b, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); r, c = r[b], c[b]
        P = s.p(q[c], q[r], s.H[r, c]); h = lambda a, b: s.H[np.clip(a, 0, N - 1), np.clip(b, 0, N - 1)]
        n = (h(r, c - 1) - h(r, c + 1))[:, None] * s.eu + (h(r - 1, c) - h(r + 1, c))[:, None] * s.ev + 2 * s.d * s.ew; n /= np.linalg.norm(n, axis=1, keepdims=True); o = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]) @ s.ew < 0; t[o] = t[o][:, [0, 2, 1]]
        return P.astype(np.float32), t, n, np.stack([q[c], q[r]], 1), s.kl[r, c], s.tone[r, c]

    def blokke(s, rng, cam, cf, fov, pix, mindst=1.7, tæt=2.2, størst=3.2, langt=260., hul=0.):
        """Sten og blokke i uren: flest under klipperne og i hylderne, få på selve klippen. Returnerer plads (på fladen), bredde og fladens retning."""
        from olympus_film_sten import antal_over
        ud = []; h = (N // 2 - 40) * s.d; t = math.tan(math.radians(fov) / 2) * 1.1; bånd = [.06, .1, .16, .28, .5, .9, 1.5, størst]
        for a, b in zip(bånd[:-1], bånd[1:]):
            m = rng.poisson(float(antal_over(a) - antal_over(b)) * (2 * h) ** 2 * tæt * (1.3 if a < .28 else 1.7)); u, v = rng.uniform(-h, h, m), rng.uniform(-h, h, m); D = a * (b / a) ** rng.random(m); i, j = ((v - s.v0) / s.d).astype(int), ((u - s.u0) / s.d).astype(int)
            P = s.p(u, v, s.H[i, j]); q = np.full(m, 1e9)
            for c, f in zip(cam, cf): w = P - c; l = np.linalg.norm(w, axis=1); z = w @ f; x = np.sqrt(np.maximum(l * l - z * z, 0)); q = np.where((z > 0) & (x < z * t * 1.15 + 2 + 3 * D), np.minimum(q, l), q)
            k = s.kl[i, j]; op = s.H[np.clip(i + int(2.5 / s.d), 0, N - 1), j] - s.H[i, j]  # stikker klippen ud lige ovenover?
            i_hul = np.maximum(np.abs(u), np.abs(v)) < hul
            p = np.clip(.22 + .9 * np.clip(op, 0, 1.5) + .55 * np.array(_pletter(u, v)), .04, 1.6) * np.where(k > .5, .12, 1.); ok = (D > mindst * pix * q) & (q < langt) & ~i_hul & (rng.random(m) * 1.6 < p); ud.append(np.column_stack([u, v, D])[ok])
        return np.concatenate(ud)


@njit(parallel=True, fastmath=True)
def _pletter(u, v):
    ud = np.empty(len(u))
    for i in prange(len(u)): ud[i] = 1.6 * _støj(u[i] / 14, v[i] / 26, 78) + .9 * _støj(u[i] / 4.1, v[i] / 6, 79)
    return ud


def materiale(farve):
    """Klippens farver: mørk basalt med lag, støv på alt, der vender opad, og ur med striber ned ad væggen (farverne er valgt af os)."""
    import bpy
    import olympus_film_blender as bl
    m = bpy.data.materials.new('klippe'); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); L = m.node_tree.links.new; ud = n.new('ShaderNodeOutputMaterial'); d = n.new('ShaderNodeBsdfDiffuse'); d.inputs['Roughness'].default_value = .5; L(d.outputs[0], ud.inputs[0])

    def sæt(q, i, v):
        if isinstance(v, (int, float)): q.inputs[i].default_value = v
        elif isinstance(v, (tuple, np.ndarray)): q.inputs[i].default_value = (*v, 1) if len(q.inputs[i].default_value) == 4 else tuple(v)
        else: L(v, q.inputs[i])

    def støj(vek, skala, det=5, ru=.62): q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value, q.inputs['Detail'].default_value, q.inputs['Roughness'].default_value = skala, det, ru; L(vek, q.inputs['Vector']); return q.outputs[0]
    def mat(op, a, b): q = n.new('ShaderNodeMath'); q.operation = op; sæt(q, 0, a); sæt(q, 1, b); return q.outputs[0]
    def spænd(a, b0, b1, c0=0., c1=1.):
        q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; L(a, q.inputs[0])
        for i, v in zip((1, 2, 3, 4), (b0, b1, c0, c1)): q.inputs[i].default_value = v
        return q.outputs[0]
    def bland(f, a, b): q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; sæt(q, 0, f); sæt(q, 6, a); sæt(q, 7, b); return q.outputs[2]
    def gange(a, f): q = n.new('ShaderNodeVectorMath'); q.operation = 'SCALE'; L(a, q.inputs[0]); L(f, q.inputs[3]); return q.outputs[0]
    def attr(navn): q = n.new('ShaderNodeAttribute'); q.attribute_name = navn; return q.outputs['Fac']
    def bump(h, dist, nor=None, styrke=1.):
        q = n.new('ShaderNodeBump'); q.inputs['Distance'].default_value = dist; sæt(q, 'Strength', styrke); L(h, q.inputs['Height'])
        if nor is not None: L(nor, q.inputs['Normal'])
        return q.outputs[0]
    g = n.new('ShaderNodeNewGeometry'); P = g.outputs['Position']; kl, tone = attr('klippe'), attr('tone'); støv = np.array((.385, .232, .142)) * farve; u = n.new('ShaderNodeUVMap'); u.uv_map = 'uv'; st = n.new('ShaderNodeVectorMath'); st.operation = 'MULTIPLY'; L(u.outputs[0], st.inputs[0]); st.inputs[1].default_value = (.34, .022, 1); striber = støj(st.outputs[0], 1, 6, .62)
    k1 = støj(P, .9, 7, .68); k2 = støj(P, 5.5, 6, .7); fin = bump(k2, .07, bump(k1, .22, None, mat('MULTIPLY', kl, .9)), mat('ADD', mat('MULTIPLY', kl, .75), .25)); fin = bump(støj(P, 31, 4, .65), .012, fin); s = n.new('ShaderNodeSeparateXYZ'); L(fin, s.inputs[0]); L(fin, d.inputs['Normal'])
    sten = gange(bland(spænd(k2, .32, .68), (.088, .064, .050), (.172, .124, .093)), tone); sten = bland(spænd(k1, .52, .72, 0, .45), sten, støv * .62)  # rustrøde pletter
    ur = bland(spænd(striber, .36, .66), støv * .70, støv * 1.04); ur = bland(spænd(støj(P, 3.2, 7, .72), .50, .68, 0, .42), ur, støv * .42)  # småsten, der er for små til at være former
    gs = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Normal'], gs.inputs[0]); kl = mat('MAXIMUM', kl, spænd(gs.outputs[2], .70, .56))  # støv kan ikke ligge, hvor det er stejlere end ca. 45-55 grader
    ren = mat('MULTIPLY', kl, spænd(mat('ADD', s.outputs[2], mat('MULTIPLY', mat('SUBTRACT', k1, .5), .5)), .89, .66, .08, 1)); L(bland(ren, ur, sten), d.inputs['Color']); bl.afstand_ud(m); return m
