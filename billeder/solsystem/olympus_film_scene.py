# Scenen til prøven af filmen over Olympus Mons: nettet, Cycles og støvluften. Bruges af lav_olympus_film.py.
#
# Nettet: Højdekortet (20 m) bliver til trekanter, der er fine, hvor kameraet er tæt på, og store langt væk (RTIN:
# retvinklede trekanter, der halveres, til fejlen er under en brøkdel af en pixel). Nettet er det samme i hele klippet,
# så landskabet ikke flimrer. Lyset regnes med normaler fra et kort, så også de trekanter, der er store, har alle former.
# Alt ligger på en kugle med Mars' radius, så horisonten krummer rigtigt. Højderne er IKKE gjort større.
#
# Luften: Blender regner fladen, skyggerne og himlens lys på jorden. Støvet lægges på bagefter i hver pixel (numba):
# tætheden falder med højden (11 km), solens lys svækkes på vejen ind, og bag skrænten er støvet i skygge.
import math, os, time
import numpy as np
from numba import njit, prange

R = 3396.19          # km
K = R * math.pi / 180  # km pr. grad
SKALA = 11.0         # km, luftens (støvets) skalahøjde


# ---------- Koordinater: x mod øst, y mod nord, z op (km) fra et nulpunkt på kuglen ----------
class Ramme:
    def __init__(s, bredde, længde):
        s.b0, s.l0 = math.radians(bredde), math.radians(længde)

    def p(s, bredde, længde, h):  # h i km
        f, l = np.radians(bredde), np.radians(længde) - s.l0
        r = R + h
        x = np.cos(f) * np.sin(l)
        a, c = np.cos(f) * np.cos(l), np.sin(f)
        y = c * math.cos(s.b0) - a * math.sin(s.b0)
        z = a * math.cos(s.b0) + c * math.sin(s.b0)
        return x * r, y * r, z * r - R

    def tilbage(s, x, y, z):
        r = np.sqrt(x * x + y * y + (z + R) ** 2)
        X, Y, Z = x / r, y / r, (z + R) / r
        c = Y * math.cos(s.b0) + Z * math.sin(s.b0)
        a = Z * math.cos(s.b0) - Y * math.sin(s.b0)
        return np.degrees(np.arcsin(c)), np.degrees(np.arctan2(X, a) + s.l0), r - R


class Kort:  # et højdekort (m) i lige store trin af bredde og længde; x0, y0 er kanten i km
    def __init__(s, h, x0, y0, px):
        s.h, s.x0, s.y0, s.px = h, x0, y0, px

    def grader(s, r, c):
        return (s.y0 - (r + .5) * s.px) / K, (s.x0 + (c + .5) * s.px) / K

    def slå(s, bredde, længde):
        r = (s.y0 - np.asarray(bredde) * K) / s.px - .5
        c = (np.asarray(længde) * K - s.x0) / s.px - .5
        r, c = np.clip(r, 0, s.h.shape[0] - 1.001), np.clip(c, 0, s.h.shape[1] - 1.001)
        i, j = r.astype(int), c.astype(int)
        u, v = r - i, c - j
        h = s.h
        return (h[i, j] * (1 - u) * (1 - v) + h[i + 1, j] * u * (1 - v) + h[i, j + 1] * (1 - u) * v + h[i + 1, j + 1] * u * v) / 1000


# ---------- Nettet (RTIN) ----------
def rtin(h, vægt, grænse):
    """h: (g+1)² højder i km, vægt: 1 / (hvad en pixel svarer til i km) i hvert punkt. Returnerer trekanter (indeks)."""
    g = h.shape[0] - 1
    e = np.zeros_like(h, np.float32)
    s = 1
    while s <= g // 2:
        t = 2 * s
        # midt på siderne (B)
        f = np.abs(h[0::t, s::t] - .5 * (h[0::t, 0:-1:t] + h[0::t, t::t])) * vægt[0::t, s::t]
        q = np.abs(h[s::t, 0::t] - .5 * (h[0:-1:t, 0::t] + h[t::t, 0::t])) * vægt[s::t, 0::t]
        if s > 1:
            k = s // 2
            a = e[k::s, k::s]  # midten af alle s-felter (n × n)
            n = a.shape[0]
            p = np.pad(a, 1)
            # (række 2i, søjle 2j+1) i s-enheder: naboerne er felterne (2i-1, 2i) × (2j, 2j+1)
            ri = np.arange(0, n + 1, 2); ci = np.arange(1, n, 2)
            f = np.maximum(f, np.maximum.reduce([p[ri][:, ci], p[ri][:, ci + 1], p[ri + 1][:, ci], p[ri + 1][:, ci + 1]]))
            q = np.maximum(q, np.maximum.reduce([p[ci][:, ri], p[ci + 1][:, ri], p[ci][:, ri + 1], p[ci + 1][:, ri + 1]]))
        e[0::t, s::t] = f
        e[s::t, 0::t] = q
        # midten af felterne (A): diagonalen skifter retning som på et skakbræt
        c = h[s::t, s::t]
        d1 = .5 * (h[0:-1:t, 0:-1:t] + h[t::t, t::t])
        d2 = .5 * (h[0:-1:t, t::t] + h[t::t, 0:-1:t])
        i = np.arange(c.shape[0])
        lige = ((i[:, None] + i[None]) % 2) == 0
        m = np.abs(c - np.where(lige, d1, d2)) * vægt[s::t, s::t]
        m = np.maximum(m, np.maximum.reduce([f[:-1], f[1:], q[:, :-1], q[:, 1:]]))
        e[s::t, s::t] = m
        s = t
    del f, q, c, d1, d2, m
    n = g + 1
    A = np.array([[0, 0], [g, g]]); B = np.array([[g, g], [0, 0]]); C = np.array([[g, 0], [0, g]])
    ud = []
    while len(A):
        M = (A + B) // 2
        kan = (np.abs(A - B).max(1) > 1)
        del_ = kan & (e[M[:, 0], M[:, 1]] > grænse)
        st = ~del_
        if st.any():
            ud.append(np.stack([A[st] @ [n, 1], B[st] @ [n, 1], C[st] @ [n, 1]], 1))
        A, B, C, M = A[del_], B[del_], C[del_], M[del_]
        A, B, C = np.concatenate([C, B]), np.concatenate([A, C]), np.concatenate([M, M])
    return np.concatenate(ud)


# ---------- Solens skygge i støvet: hvor højt oppe støvet er i sol, set langs solens retning ----------
class Skygge:
    def __init__(s, ramme, hent, sol, halv=420.0, d=0.35):
        s.d, s.halv = d, halv
        s.sh = np.array(sol[:2]) / np.hypot(*sol[:2])
        s.tan = sol[2] / np.hypot(*sol[:2])
        n = int(2 * halv / d)
        a = (np.arange(n) + .5) * d - halv
        U, V = np.meshgrid(a, a, indexing='ij')  # u mod solen, v på tværs
        x = U * s.sh[0] - V * s.sh[1]; y = U * s.sh[1] + V * s.sh[0]
        b, l, h0 = ramme.tilbage(x, y, -(x * x + y * y) / (2 * R))
        h = hent(b, l)
        z = np.sqrt((R + h) ** 2 - x * x - y * y) - R
        S = z.astype(np.float32)
        for i in range(n - 2, -1, -1):
            S[i] = np.maximum(S[i], S[i + 1] - d * s.tan)
        s.S = S


@njit(fastmath=True)
def _masse(mu):  # luftmassen for solens vej ind (Chapman, 1 = lodret)
    X = R / SKALA
    y = math.sqrt(X / 2) * mu; v = abs(y)
    e = (1.0606963 + 0.55643831 * v) / (1.0619896 + 1.7245609 * v + v * v) if v < 8 else 0.56498823 / (0.06651874 + v)
    if y < 0:  # Solen er under horisonten: strålen er først nede i den tætte luft
        e = 2 * math.exp(min(y * y, 6)) - e
    return math.sqrt(math.pi * X / 2) * e


@njit(fastmath=True)
def _hg(c, g):
    return (1 - g * g) / (4 * math.pi * (1 + g * g - 2 * g * c) ** 1.5)


@njit(parallel=True, fastmath=True)
def _luft(cam, D, dist, sol, S, halv, d, shx, shy, tau, omega, g1, amb, E, n):
    H, W = dist.shape
    T = np.empty((H, W, 3), np.float32); L = np.empty((H, W, 3), np.float32); Ts = np.empty((H, W, 3), np.float32)
    m = S.shape[0]
    for i in prange(H):
        for j in range(W):
            dx, dy, dz = D[i, j, 0], D[i, j, 1], D[i, j, 2]
            c = dx * sol[0] + dy * sol[1] + dz * sol[2]
            slut = dist[i, j]
            rum = slut <= 0 or slut > 5000
            if rum:  # til 90 km oppe
                bz = cam[0] * dx + cam[1] * dy + (cam[2] + R) * dz
                q = cam[0] ** 2 + cam[1] ** 2 + (cam[2] + R) ** 2 - (R + 90) ** 2
                slut = min(-bz + math.sqrt(max(bz * bz - q, 0.0)), 1500.0)
            od = 0.0
            l0 = l1 = l2 = 0.0
            f = 0.5
            t0 = 0.0
            for k in range(n):
                t1 = slut * ((k + 1) / n) ** 1.7
                t = t0 + (t1 - t0) * f
                ds = t1 - t0
                t0 = t1
                x, y, z = cam[0] + dx * t, cam[1] + dy * t, cam[2] + dz * t
                r = math.sqrt(x * x + y * y + (z + R) ** 2)
                ro = math.exp(-(r - R) / SKALA) / SKALA
                mu = (x * sol[0] + y * sol[1] + (z + R) * sol[2]) / r
                a = _masse(mu) * ro * SKALA
                u = (x * shx + y * shy + halv) / d - .5; v = (-x * shy + y * shx + halv) / d - .5
                lys = 1.0
                if 0 <= u < m - 1 and 0 <= v < m - 1:
                    iu, iv = int(u), int(v); fu, fv = u - iu, v - iv
                    s = (S[iu, iv] * (1 - fu) + S[iu + 1, iv] * fu) * (1 - fv) + (S[iu, iv + 1] * (1 - fu) + S[iu + 1, iv + 1] * fu) * fv
                    w = min(max((z - s) / .35 + .5, 0.0), 1.0); lys = w * w * (3 - 2 * w)
                o2 = od + ro * ds * .5
                l0 += math.exp(-tau[0] * o2) * tau[0] * ro * ds * omega[0] * (_p(c, g1[0]) * lys * E * math.exp(-tau[0] * a) + amb[0] * math.exp(-tau[0] * a * .15))
                l1 += math.exp(-tau[1] * o2) * tau[1] * ro * ds * omega[1] * (_p(c, g1[1]) * lys * E * math.exp(-tau[1] * a) + amb[1] * math.exp(-tau[1] * a * .15))
                l2 += math.exp(-tau[2] * o2) * tau[2] * ro * ds * omega[2] * (_p(c, g1[2]) * lys * E * math.exp(-tau[2] * a) + amb[2] * math.exp(-tau[2] * a * .15))
                od += ro * ds
            if rum and c > .99999:  # solskiven: 0,35 grader bred, så stor som set fra Mars
                w = min(max((.0034 - math.sqrt(max(2 * (1 - c), 0.0))) / .0008, 0.0), 1.0) * E * 30
                l0 += w * math.exp(-tau[0] * od); l1 += .97 * w * math.exp(-tau[1] * od); l2 += .93 * w * math.exp(-tau[2] * od)
            L[i, j, 0] = l0; L[i, j, 1] = l1; L[i, j, 2] = l2
            if not rum:
                x, y, z = cam[0] + dx * slut, cam[1] + dy * slut, cam[2] + dz * slut
                r = math.sqrt(x * x + y * y + (z + R) ** 2)
                a = _masse((x * sol[0] + y * sol[1] + (z + R) * sol[2]) / r) * math.exp(-(r - R) / SKALA)
            for q in range(3):
                T[i, j, q] = 0.0 if rum else math.exp(-tau[q] * od)
                Ts[i, j, q] = 0.0 if rum else math.exp(-tau[q] * a)
    return T, L, Ts


@njit(fastmath=True)
def _p(c, g):  # støvets spredning: mest fremad, lidt til alle sider
    return .30 * _hg(c, g) + .70 * _hg(c, .14)


class Luft:
    """tau: støvets dybde lodret ned til nulpunktet (0,3 = klar dag på Mars, 1 = støvet)"""
    def __init__(s, tau=.35, E=10.0, amb=(.46, .35, .27)):
        s.tau = np.array([1.0, 1.03, 1.10]) * tau
        s.omega = np.array([.97, .81, .71])
        s.g = np.array([.68, .73, .77])  # blåt lys spredes mest lige frem: skæret om solen er blåligt på Mars. .69 i grøn blev lilla, .74 blev turkis
        s.E, s.amb = E, np.array(amb)

    def regn(s, cam, D, dist, sol, sk, n=48):
        return _luft(np.asarray(cam, float), D.astype(np.float32), dist.astype(np.float32), np.asarray(sol, float), sk.S, sk.halv, sk.d,
                     sk.sh[0], sk.sh[1], s.tau, s.omega, s.g, s.amb, s.E, n)


# ---------- Landet, lyset og luften lagt sammen ----------
def læg_sammen(regn, d, dist, alfa, lys, middel=None):
    """regn(d, dist) giver luften, lys(T, Ts, dist) landets lys (allerede ganget med alfa). I kanten mod himlen er en pixel både land og himmel:
    Landets del får luften foran landet og himlens del luften hele vejen ud, så kanten bliver blød. middel: afstanden blandet over hele pixlen
    (AOV'en 'afst'). Hvor land står foran land, regnes luften for den nærmeste og den fjerneste nabo og blandes efter, hvor meget af pixlen hver
    fylder (det siger middel), så der ikke kommer trappetrin. Returnerer billedet og afstanden."""
    from scipy import ndimage as nd
    alfa = np.clip(alfa, 0, 1); rå = dist; n = nd.minimum_filter(np.where(dist > 0, dist, 1e9), 3); dist = np.where(alfa < .004, 0, np.where(n < 1e8, np.where(alfa < .996, n, dist), 0))
    T, L, Ts = regn(d, dist); k = (dist > 0) & (alfa < .996); ud = lys(T, Ts, dist) + L
    if middel is not None:
        m = middel / np.maximum(alfa, 1e-3); x = nd.maximum_filter(rå, 3); g = (dist > 0) & (x > n * 1.03)
        if g.any():
            def ved(q):  # luften og landets lys, hvis hele pixlen lå q km væk (kun regnet i kanterne)
                A, B, C = T.copy(), L.copy(), Ts.copy(); a, b, c = regn(d[g][None], q[g][None]); A[g], B[g], C[g] = a[0], b[0], c[0]; return lys(A, C, np.where(g, q, dist))[g] + B[g], B[g]
            f = np.clip((x - m)[g] / np.maximum((x - n)[g], 1e-9), 0, 1)[:, None]; (la, La), (lb, Lb) = ved(n), ved(x); ud[g] = f * la + (1 - f) * lb; L[g] = f * La + (1 - f) * Lb
    if k.any():
        H = regn(d[k][None], np.zeros((1, int(k.sum()))))[1][0]; a = alfa[k][:, None]; ud[k] = ud[k] - L[k] * (1 - a) + H * (1 - a)
    return ud, dist


# ---------- Kameraet ----------
def kamera_akser(kompas, vinkel, kræng=0.0, op=(0, 0, 1)):
    """kompas: grader fra nord mod øst, vinkel: op (+) eller ned (-), kræng: + = højre vinge ned. Returnerer højre, op, frem."""
    k, v, r = map(math.radians, (kompas, vinkel, kræng))
    f = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)])
    h = np.cross(f, [0, 0, 1]); h /= np.linalg.norm(h)
    o = np.cross(h, f)
    return h * math.cos(r) - o * math.sin(r), o * math.cos(r) + h * math.sin(r), f


def stråler(akser, fov, B, H):  # fov: vandret i grader
    h, o, f = akser
    t = math.tan(math.radians(fov) / 2)
    x = ((np.arange(B) + .5) / B * 2 - 1) * t
    y = -((np.arange(H) + .5) / H * 2 - 1) * t * H / B
    d = f[None, None] + x[None, :, None] * h[None, None] + y[:, None, None] * o[None, None]
    l = np.linalg.norm(d, axis=-1)
    return d / l[..., None], l


@njit(parallel=True, fastmath=True)
def _træk(c, V, n):
    H, W = V.shape[:2]; ud = np.empty_like(c)
    for i in prange(H):
        for j in range(W):
            a0 = a1 = a2 = 0.0
            for k in range(n):
                f = k / (n - 1) - .5
                y = min(max(i + V[i, j, 1] * f, 0.0), H - 1.001); x = min(max(j + V[i, j, 0] * f, 0.0), W - 1.001)
                y0, x0 = int(y), int(x); u, v = y - y0, x - x0
                p, q, r, t = (1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v
                a0 += c[y0, x0, 0] * p + c[y0 + 1, x0, 0] * q + c[y0, x0 + 1, 0] * r + c[y0 + 1, x0 + 1, 0] * t
                a1 += c[y0, x0, 1] * p + c[y0 + 1, x0, 1] * q + c[y0, x0 + 1, 1] * r + c[y0 + 1, x0 + 1, 1] * t
                a2 += c[y0, x0, 2] * p + c[y0 + 1, x0, 2] * q + c[y0, x0 + 1, 2] * r + c[y0 + 1, x0 + 1, 2] * t
            ud[i, j, 0] = a0 / n; ud[i, j, 1] = a1 / n; ud[i, j, 2] = a2 / n
    return ud


def bevægelse(c, d, dist, kam, næste, lukker):
    """Bevægelsessløring: hvert punkt trækkes derhen, hvor det er i det næste billede (landskabet står stille)."""
    H, W = dist.shape; (p, _, fov), (q, (h, o, f), _) = kam, næste
    D = np.where(dist > 0, dist, 1e6)[..., None]
    P = (np.asarray(p) - np.asarray(q))[None, None] + d * D
    z = np.maximum(P @ f, 1e-3); s = W / 2 / math.tan(math.radians(fov) / 2)
    x = P @ h / z * s + W / 2 - .5; y = -(P @ o) / z * s + H / 2 - .5
    V = np.stack([x - np.arange(W)[None], y - np.arange(H)[:, None]], -1).astype(np.float32) * lukker
    return _træk(np.ascontiguousarray(c.astype(np.float32)), np.clip(V, -60, 60), 11)


def tone(c, lys=1.0, kontrast=1.0):
    """Filmkurve: det lyseste bliver aldrig helt hvidt, og farven holdes (90 % lysstyrke, 10 % pr. farve)."""
    c = np.maximum(c * lys, 0)
    k = lambda x: x * (1 + x / 900) / (1 + x) * 1.12  # blød top: himlen ved Solen brænder ikke ud
    Y = (c @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    a = c * (k(Y) / np.maximum(Y, 1e-6)); b = k(c)
    r = np.clip(.9 * a + .1 * b, 0, 1)
    s = np.where(r <= .0031308, 12.92 * r, 1.055 * np.power(r, 1 / 2.4) - .055)
    if kontrast != 1:
        s = np.clip(s, 0, 1); q = s * s * (3 - 2 * s); s = s + (q - s) * (kontrast - 1) * 2  # blød S-kurve
    return s


def færdig(c, land, lys=1.0, e=None, kontrast=1.5, glød=.05, mørkning=.26, mæt=1.12):
    """Fra lys til billede: eksponering efter landet, en smule glød, filmkurve og mørkere hjørner. Returnerer uint8."""
    Y = c @ np.array([.2126, .7152, .0722], np.float32)
    if e is None:
        e = .29 / max(float(np.percentile(Y[land], 75)), 1e-6)
    H, W = Y.shape
    if glød:
        from scipy import ndimage as nd
        n = max(1, W // 480); q = c[:H // n * n, :W // n * n].reshape(H // n, n, W // n, n, 3).mean((1, 3))
        g = nd.gaussian_filter(np.minimum(q * e, 6), (6, 6, 0)) * .6 + nd.gaussian_filter(np.minimum(q * e, 6), (22, 22, 0)) * .4
        i = np.clip((np.arange(H) + .5) / n - .5, 0, g.shape[0] - 1); j = np.clip((np.arange(W) + .5) / n - .5, 0, g.shape[1] - 1)
        g = np.stack([nd.map_coordinates(g[..., k], np.meshgrid(i, j, indexing='ij'), order=1) for k in range(3)], -1)
        c = c * (1 - glød) + g / e * glød
    s = tone(c, lys * e, kontrast)
    g = (s @ np.array([.3, .59, .11], np.float32))[..., None]
    s = g + (s - g) * mæt
    s = s + (1 - np.clip(g * 2.6, 0, 1)) * np.array([-.010, .0, .014], np.float32)  # skyggerne en anelse køligere
    y, x = np.ogrid[-1:1:H * 1j, -1:1:W * 1j]
    s = s * (1 - mørkning * np.clip((x * x + y * y * .8) / 1.8, 0, 1) ** 1.3)[..., None]
    return (np.clip(s, 0, 1) * 255 + np.random.default_rng(1).random(s.shape[:2])[..., None] * .9).clip(0, 255).astype(np.uint8)
