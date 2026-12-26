# Stenene til filmen over Olympus Mons (prøve 2, del B): mørk basalt, opdigtet, men efter fotos fra Spirit i Gusev-krateret (PIA04995).
# Hver sten er en klods i et gitter (afstanden til overfladen, som i lav_sten.py fra Jezero): brud (planer), skålformede brud, runde
# kanter, hvor vinden har slidt, små huller fra gasbobler og fint korn. Bruges af olympus_film_sten.py.
# Hver form gemmes som sten_NN.npz: p (punkter, z op, største bredde = 1, midten i 0), t (trekanter), n (normaler), k (-1 krog til +1 kant).
import os, sys, time
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree

G = 1.15
# form: strakt (x, y, op) før bruddene. brud: planer. skål: skålformede brud. slid: hvor runde kanterne er. huller: hvor mange. lag: vandrette trin
FORMER = [
    dict(form=(1.0, .80, .62), brud=9, skål=3, slid=.020, huller=.8, lag=0),       # 0-3: kantede klodser, de store i forgrunden
    dict(form=(1.0, .75, .75), brud=8, skål=5, slid=.028, huller=1.8, lag=0),
    dict(form=(1.05, .70, .55), brud=10, skål=2, slid=.018, huller=.4, lag=.03),
    dict(form=(.95, .90, .70), brud=7, skål=4, slid=.040, huller=2.6, lag=0),
    dict(form=(1.1, .72, .42), brud=8, skål=3, slid=.022, huller=.5, lag=.035),     # 4-6: flade flager
    dict(form=(1.0, .85, .36), brud=9, skål=2, slid=.030, huller=.3, lag=.03),
    dict(form=(1.1, .60, .45), brud=7, skål=4, slid=.016, huller=.4, lag=0),
    dict(form=(1.0, .85, .80), brud=6, skål=3, slid=.075, huller=1.2, lag=0),       # 7-9: slidt af vinden
    dict(form=(1.05, .75, .60), brud=8, skål=5, slid=.060, huller=.6, lag=0),
    dict(form=(1.0, .70, .52), brud=6, skål=2, slid=.090, huller=.8, lag=0),
    dict(form=(1.0, .66, .66), brud=7, skål=6, slid=.012, huller=.3, lag=0),        # 10-13: skarpe splinter
    dict(form=(1.15, .60, .60), brud=6, skål=5, slid=.012, huller=.2, lag=0),
    dict(form=(1.0, .80, .90), brud=9, skål=4, slid=.020, huller=1.0, lag=0),
    dict(form=(1.05, .85, .50), brud=11, skål=3, slid=.025, huller=1.4, lag=0),
]


def støj(r, N, s, takket=False):  # blød støj med bølgelængden ca. s (gitterets enhed). Regnes groft, når den er blød, og går rundt i ring, så den kan rulles
    m = max(8, min(N, round(N / max(1, s / (2 * G) * N * .28 / 2.2)))); a = nd.gaussian_filter(r.standard_normal((m, m, m)).astype(np.float32), s / (2 * G) * m * .28, mode='wrap', truncate=3)
    if m < N:
        i = np.arange(N) * m / N; j = i.astype(int)
        for akse in range(3):
            f = (i - j).astype(np.float32).reshape([-1 if q == akse else 1 for q in range(3)]); f = f * f * (3 - 2 * f); a = np.take(a, j, akse) * (1 - f) + np.take(a, (j + 1) % m, akse) * f
    a /= a.std() * 2.2
    return 1 - 2 * np.abs(a) if takket else a


def blød_maks(a, b, k):
    h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)


def lav(nr, N=208):
    from skimage.measure import marching_cubes
    S = FORMER[nr]; r = np.random.default_rng(100 + nr); a = np.linspace(-G, G, N, dtype=np.float32); X, Y, Z = np.meshgrid(a, a, a, indexing='ij', sparse=True)
    form = np.array(S['form'], np.float32); f = (np.sqrt((X / form[0]) ** 2 + (Y / form[1]) ** 2 + (Z / form[2]) ** 2) - 1) * form.min()
    uro = [støj(r, N, .9), støj(r, N, .5), støj(r, N, .22)]; rul = lambda q: np.roll(q, tuple(r.integers(0, N, 3)), (0, 1, 2)); nn = []
    for k in range(S['brud']):  # brud: let bulede planer med skarpe kanter. Hvert fjerde er slidt rundt
        for _ in range(60):
            n = r.normal(size=3) * (1, 1, .8); n /= np.linalg.norm(n)
            if all(n @ q < .72 for q in nn): break
        nn.append(n); d = np.linalg.norm(n * form) * (.56 + .26 * r.random())
        f = blød_maks(f, X * n[0] + Y * n[1] + Z * n[2] - d + rul(uro[0]) * .06 + rul(uro[1]) * .035 + rul(uro[2]) * .012, S['slid'] * (4 if k % 4 == 3 else 1))
    for k in range(S['skål']):  # en flis er sprunget af, hvor to brud mødes
        i, j = r.choice(len(nn), 2, replace=False); n = nn[i] + nn[j]; n /= np.linalg.norm(n) + 1e-6; R = .35 + .5 * r.random(); t = np.linspace(0, G, 200)
        l = np.clip(((t[:, None] * n + G) / (2 * G) * (N - 1)).round().astype(int), 0, N - 1); kant = t[np.argmax(f[l[:, 0], l[:, 1], l[:, 2]] > 0)]; c = n * (kant + R - .05 - .08 * r.random())
        f = blød_maks(f, R - np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2) + uro[2] * .012, S['slid'] * .7)
    if S['lag']:
        h = (Z + .05 * uro[0] + .12 * X) / .085; f = f + S['lag'] * (r.random(200)[np.floor(h).astype(int) + 100] - .5) * np.clip(1 - np.abs(Z) / .9, 0, 1)
    f = f + .010 * uro[2] * (.7 + .6 * uro[0]) + .0045 * støj(r, N, .08, True) * np.clip(.6 + .8 * rul(uro[0]), 0, 1.4) + .0035 * støj(r, N, .035)
    if S['huller']:  # huller efter gasbobler, i pletter
        lo, hi = .018, .075; q = np.argwhere(np.abs(f) < 1.2 * G / N); m = int(900 * S['huller']); c = q[r.choice(len(q), m)]
        c = c[r.random(m) < np.clip(.25 + .9 * rul(uro[0])[c[:, 0], c[:, 1], c[:, 2]], .04, 1)]; rh = lo * (1 - r.random(len(c)) * (1 - (lo / hi) ** 1.8)) ** (-1 / 1.8); c = c / (N - 1) * 2 * G - G
        q = np.argwhere(np.abs(f) < hi + .02); d, i = cKDTree(c).query(q / (N - 1) * 2 * G - G, k=min(6, len(c)), distance_upper_bound=hi * 1.5, workers=1); v = f[q[:, 0], q[:, 1], q[:, 2]]
        f[q[:, 0], q[:, 1], q[:, 2]] = blød_maks(v, np.where(np.isfinite(d), np.append(rh, 0)[i] - d, -9).max(1).astype(np.float32), .008)
    f = f.astype(np.float32); nr_, _ = nd.label(f < 0); midt = np.bincount(nr_.ravel())[1:].argmax() + 1; f = np.where((nr_ != midt) & (f < 0), .01, f)  # kun det største stykke
    p, t, n, _ = marching_cubes(f, 0, allow_degenerate=False, gradient_direction='ascent')
    b = nd.gaussian_filter(f, .035 / (2 * G) * N); k = nd.map_coordinates(b, p.T, order=1) / .012  # + på kanter, - i kroge og huller
    p = p / (N - 1) * 2 * G - G; n = -n if (n * p).sum() < 0 else n
    if np.einsum('ij,ij->', p[t[:, 0]], np.cross(p[t[:, 1]], p[t[:, 2]])) < 0: t = t[:, ::-1]
    s = 1 / max(np.ptp(p[:, 0]), np.ptp(p[:, 1])); p = (p - (p.min(0) + p.max(0)) / 2) * s
    return p.astype(np.float32), t.astype(np.int32), n.astype(np.float32), np.clip(k, -1, 1).astype(np.float32)


def gem(D, nr):
    f = f'{D}/sten/sten_{nr:02d}.npz'
    if not os.path.exists(f):
        t0 = time.time(); p, t, n, k = lav(nr, 256 if nr < 4 else 176); np.savez(f + '.tmp.npz', p=p, t=t, n=n, k=k); os.replace(f + '.tmp.npz', f); print(f'sten {nr}: {len(t)} trekanter, {time.time() - t0:.0f} s', flush=True)
    return f


def alle(D):
    import concurrent.futures as cf
    os.makedirs(D + '/sten', exist_ok=True)
    with cf.ProcessPoolExecutor(4) as ex: return list(ex.map(gem, [D] * len(FORMER), range(len(FORMER))))


if __name__ == '__main__':
    alle(os.path.abspath(sys.argv[1]))
