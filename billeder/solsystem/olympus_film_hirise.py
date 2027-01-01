# HiRISE-billeder af calderaens sydlige væg og bund (prøve 3): gør landet under kanten skarpere med målte billeder i stedet for støj.
# Kaldes af olympus_film_sten.py (kant). Kræver, at data til calderaen er lavet (olympus_film_data.alt(<mappe>, 'caldera')).
#
#   HiRISE, ca. 0,5 m pr. pixel, hentet i 1 m    USGS Astrogeology, "Analysis Ready Data" på AWS (astrogeo-ard, uncontrolled), CC0.
#       Kameraet er NASA/JPL-Caltech/UArizona. Billederne ligger op til ca. 100 m forkert, så de rettes ind efter CTX-fotoet i små felter.
# 1. Hent.  2. Find, hvor langt hvert felt på 1,5 km skal flyttes for at passe på CTX-fotoet.  3. Find Solens retning i billedet ud fra CTX-højderne.
# 4. Lav lyset om til hældninger og højder ("skygge til form", som fotoform). Kun former under 120 m, for de større er i højdekortet. Hvor CTX
#    mangler, er højdekortet kun 200 m fint og har falske, bløde buler. Der tages formerne op til 400 m fra HiRISE, og højdekortet glattes lige så meget.
import concurrent.futures as cf, json, math, os, time
import numpy as np
from scipy import ndimage as nd
from olympus_film_data import G, K, OMR, PX

URL = '/vsicurl/https://astrogeo-ard.s3.us-west-2.amazonaws.com/mars/mro/hirise/uncontrolled/'
# De første ligger øverst. Alle undtagen 005098 og 007669 er set næsten lige ned, så væggen ikke er forskudt
NAVNE = ['PSP_009317_1980', 'ESP_059663_1980', 'ESP_056432_1985', 'PSP_009884_1980', 'PSP_007669_1980', 'PSP_005098_1980']
M = 16384                                                   # kortet: 16,4 × 16,4 km med 1 m pr. pixel
HJØRNE = (17.7236 * K + 14000, -133.3840 * K - M / 2 + 3500)  # nord og vest (m): 14 km nord for stedet og 2,4 km syd for, og mest mod øst, hvor kameraet ser hen


BRED = 400


def uden_ctx(D):
    """Hvor CTX-højdekortet mangler (1) eller findes (0), i felter på 160 m i det store kort over calderaen (caldera_g.npy)."""
    import rasterio
    from olympus_film_data import PLETTER
    f = D + '/uden_ctx.npy'
    if os.path.exists(f): return np.load(f)
    (N_, S_, V, O), *_ = OMR['caldera']; W, H = int((O - V) * K / PX), int((N_ - S_) * K / PX); c = np.zeros((H // 8 + 1, W // 8 + 1), bool)

    def en(k):
        n, (dy, dx) = k
        with rasterio.open(f'{D}/dem/{n}.tif') as d:
            t = d.transform; a = d.read(1, out_shape=(d.height // 8, d.width // 8), resampling=rasterio.enums.Resampling.nearest); return nd.binary_erosion((a != d.nodata) & (a > -9000), iterations=1), round(((N_ * K - t.f) / PX + dy / PX) / 8), round(((t.c - V * K) / PX + dx / PX) / 8)
    with cf.ThreadPoolExecutor(8) as ex:
        for m, r, k in ex.map(en, json.load(open(f'{D}/caldera_flyt.json')).items()):
            r0, r1, c0, c1 = max(0, r), min(c.shape[0], r + m.shape[0]), max(0, k), min(c.shape[1], k + m.shape[1])
            if r1 > r0 and c1 > c0: c[r0:r1, c0:c1] |= m[r0 - r:r1 - r, c0 - k:c1 - k]
    for r, k, R in PLETTER['caldera']: y, x = np.ogrid[:c.shape[0], :c.shape[1]]; c &= np.hypot(y - .75 * r, x - .75 * k) > 9 * R / 8
    ud = np.clip(nd.gaussian_filter((~c).astype(np.float32), 1.5) * 1.6 - .1, 0, 1); np.save(f, ud); return ud


def _uden(D, r, c):  # uden_ctx slået op i punkter i HiRISE-kortet (rækker og søjler i m)
    u = uden_ctx(D); (N_, _, V, _), *_ = OMR['caldera']; return nd.map_coordinates(u, np.meshgrid((N_ * K - HJØRNE[0] + r) / (8 * PX) - .5, (HJØRNE[1] + c - V * K) / (8 * PX) - .5, indexing='ij'), order=1, mode='nearest')


def glat(D, h, x0, y0, px):
    """Højdekortet (m, px i m, hjørne i m) uden de falske buler: glattet, hvor CTX mangler, og HiRISE giver formerne."""
    a = np.load(D + '/hirise_dæk.npy'); i = np.arange(h.shape[0]); r, c = HJØRNE[0] - (y0 - (i + .5) * px), x0 + (i + .5) * px - HJØRNE[1]; m = nd.map_coordinates(a, np.meshgrid(r / 16 - .5, c / 16 - .5, indexing='ij'), order=1, cval=0) * _uden(D, r, c); return h * (1 - m) + G(h, BRED / (2 * math.pi) * math.sqrt(2) / px) * m


def hent(D, navn):
    import rasterio
    f = f'{D}/hirise/{navn}.npz'; os.makedirs(D + '/hirise', exist_ok=True)
    if not os.path.exists(f):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=4194304, GDAL_CACHEMAX=256, GDAL_HTTP_MAX_RETRY=5), rasterio.open(f'{URL}{navn}_RED/{navn}_RED.tif') as d:
            t = d.transform; q = max(1, round(1 / abs(t.a))); a = d.read(1, out_shape=(d.height // q, d.width // q), resampling=rasterio.enums.Resampling.average)
            np.savez(f, a=a, t=np.array([t.c, t.a * d.width / a.shape[1], t.f, t.e * d.height / a.shape[0]]))
    return f


def sol(D, navn, bredde=17.8, mappe='hirise'):
    """Solens retning (kompas) og afstand fra lodret (radianer) i billedet, regnet ud af årstiden (Ls) og klokken i PDS-beskrivelsen."""
    import re, urllib.request
    f = f'{D}/{mappe}/{navn}.LBL'
    if not os.path.exists(f): urllib.request.urlretrieve(f'{URL[9:]}{navn}_RED/{navn}_RED.LBL', f)
    t = open(f, errors='replace').read(); v = lambda n: float(re.search(r'\b' + n + r'\s*=\s*([-\d.]+)', t)[1]); d = math.asin(math.sin(math.radians(25.19)) * math.sin(math.radians(v('SOLAR_LONGITUDE')))); h = math.radians((v('LOCAL_TIME') - 12) * 15); b = math.radians(bredde)
    inc = math.acos(math.sin(b) * math.sin(d) + math.cos(b) * math.cos(d) * math.cos(h)); print(f"{navn}: afstand fra lodret {math.degrees(inc):.1f}, i beskrivelsen {v('INCIDENCE_ANGLE'):.1f}", flush=True); return math.atan2(-math.cos(d) * math.sin(h), math.sin(d) * math.cos(b) - math.cos(d) * math.sin(b) * math.cos(h)), math.radians(v('INCIDENCE_ANGLE'))


def _jævn(a, m, s):  # glat, uden at hullerne trækker ned
    return nd.gaussian_filter(np.where(m, a, 0), s, truncate=3) / np.maximum(nd.gaussian_filter(m.astype(np.float32), s, truncate=3), 1e-3)


def _skift(a, b, mx):  # hvor meget a skal flyttes for at ligge på b (pixel), og hvor godt det passer
    A, B = a - a.mean(), b - b.mean(); w = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1])); A, B = A * w, B * w
    k = np.fft.irfft2(np.fft.rfft2(B) * np.conj(np.fft.rfft2(A)), A.shape) / max(np.sqrt((A ** 2).sum() * (B ** 2).sum()), 1e-9); k = np.roll(k, (mx, mx), (0, 1))[:2 * mx + 1, :2 * mx + 1]
    i, j = np.unravel_index(k.argmax(), k.shape)
    if not (0 < i < 2 * mx and 0 < j < 2 * mx): return None
    top = lambda p: (p[0] - p[2]) / (2 * (p[0] - 2 * p[1] + p[2])); return i - mx + top(k[i - 1:i + 2, j]), j - mx + top(k[i, j - 1:j + 2]), float(k[i, j])


def form(D, navn):
    """Ét billede som hældning mod øst og nord og højde (1 m pr. pixel i kortets net), gemt som <navn>_form.npz med hjørnet i kortet."""
    f = f'{D}/hirise/{navn}_form.npz'
    if os.path.exists(f): return f
    from PIL import Image
    import scipy.fft as sf
    Image.MAX_IMAGE_PIXELS = None; z = np.load(hent(D, navn)); a, t = z['a'].astype(np.float32), z['t']; Y, X = HJØRNE; (b0, l0) = OMR['caldera'][3]
    r0, r1, c0, c1 = max(0, int(Y - t[2]) + 1), min(M, int(Y - t[2] - t[3] * a.shape[0])), max(0, int(t[0] - X) + 1), min(M, int(t[0] + t[1] * a.shape[1] - X)); r1 -= (r1 - r0) % 6; c1 -= (c1 - c0) % 6
    # Billedet og CTX-fotoet i 6 m, kun forskellene under ca. 300 m
    C = np.asarray(Image.open(f'{D}/foto_caldera.png').crop([int(v) for v in ((X + c0 - l0 * K) / 6 + 8192 - 50, (b0 * K - Y + r0) / 6 + 8192 - 50, (X + c1 - l0 * K) / 6 + 8192 + 50, (b0 * K - Y + r1) / 6 + 8192 + 50)])).astype(np.float32) / 127.5 - 1
    rk, ck = (r1 - r0) // 6, (c1 - c0) // 6; yy, xx = Y - r0 - (np.arange(rk) + .5) * 6, X + c0 + (np.arange(ck) + .5) * 6; s = nd.uniform_filter(a, 6); m0 = nd.uniform_filter((a > 0).astype(np.float32), 6) > .999
    i, j = np.clip(((yy - t[2]) / t[3]).astype(int), 0, s.shape[0] - 1), np.clip(((xx - t[0]) / t[1]).astype(int), 0, s.shape[1] - 1); L, m = s[np.ix_(i, j)], m0[np.ix_(i, j)]; del s, m0
    L = np.where(m, L / np.maximum(_jævn(L, m, 30), 1) - 1, 0); o = (((b0 * K - Y + r0) / 6 + 8192) % 1, ((X + c0 - l0 * K) / 6 + 8192) % 1); bånd = lambda q: G(q, 1.2) - G(q, 12); L, Cb = bånd(np.clip(L, -.4, .4)), bånd(np.clip(C, -.4, .4))
    P = []; n = 256
    for r in range(0, max(1, rk - n // 2), 96):
        for c in range(0, max(1, ck - n // 2), 96):
            r_, c_ = min(r, rk - n), min(c, ck - n)
            if r_ < 0 or c_ < 0 or m[r_:r_ + n, c_:c_ + n].mean() < .6: continue
            k = _skift(L[r_:r_ + n, c_:c_ + n], Cb[50 + r_:50 + r_ + n, 50 + c_:50 + c_ + n], 48)
            if k and k[2] > .22: P.append((r_ + n / 2, c_ + n / 2, k[0] - o[0], k[1] - o[1], k[2]))
    P = np.array(P); med = np.median(P[:, 2:4], 0); P = P[np.hypot(*(P[:, 2:4] - med).T) < 20]  # 120 m fra de andre: en fejl
    # Et blødt felt af forskydninger: gennemsnit af felterne i nærheden, vægtet efter hvor godt de passer
    gr, gc = np.arange(0, rk + 32, 32.), np.arange(0, ck + 32, 32.); d2 = (gr[:, None, None] - P[:, 0]) ** 2 + (gc[None, :, None] - P[:, 1]) ** 2; w = np.exp(-d2 / (2 * 110 ** 2)) * P[:, 4] ** 2 + 1e-9; fy, fx = (w * P[:, 2]).sum(-1) / w.sum(-1) * 6, (w * P[:, 3]).sum(-1) / w.sum(-1) * 6
    ud = np.empty((r1 - r0, c1 - c0), np.float32)
    for k in range(0, r1 - r0, 512):
        rr = np.arange(k, min(k + 512, r1 - r0)) + .5; cc = np.arange(c1 - c0) + .5; g = np.meshgrid(rr / 192, cc / 192, indexing='ij'); dy, dx = nd.map_coordinates(fy, g, order=1, mode='nearest'), nd.map_coordinates(fx, g, order=1, mode='nearest')
        ud[k:k + 512] = nd.map_coordinates(a, [((Y - r0 - rr[:, None] + dy) - t[2]) / t[3] - .5, (X + c0 + cc[None] - dx - t[0]) / t[1] - .5], order=1, cval=0)
    del a; m = nd.binary_erosion(ud > 1, iterations=12); n4 = lambda q: q[:q.shape[0] // 4 * 4, :q.shape[1] // 4 * 4].reshape(q.shape[0] // 4, 4, -1, 4).mean((1, 3)); mi = _jævn(n4(ud), n4(m.astype(np.float32)) > .99, 40); mi = np.pad(np.repeat(np.repeat(mi, 4, 0), 4, 1), ((0, ud.shape[0] % 4), (0, ud.shape[1] % 4)), mode='edge')
    I = np.where(m, np.clip(ud / np.maximum(mi, 1) - 1, -.45, .45), 0).astype(np.float32); del ud, mi
    # Solens retning og højde ud fra årstiden og klokken i billedets beskrivelse. Til kontrol: passer lyset med højdekortets hældninger (r)?
    ret, inc = sol(D, navn); styrke = .9 * math.tan(inc)
    H = np.load(f'{D}/caldera_g.npy', mmap_mode='r'); N_, _, V, _ = OMR['caldera'][0]; h0, h1 = round((N_ * K - Y + r0) / PX), round((X + c0 - V * K) / PX); hh, hw = (r1 - r0) // 20, (c1 - c0) // 20; h = np.asarray(H[h0:h0 + hh, h1:h1 + hw]); n20 = lambda q: q[:hh * 20, :hw * 20].reshape(hh, 20, hw, 20).mean((1, 3)); J = n20(I); mm = n20(m) > .99
    b2 = lambda q: G(q, 1.5) - G(q, 7); gy, gx = np.gradient(b2(h), PX); gy = -gy; J = b2(J); k = nd.binary_erosion(mm, iterations=20) & (np.abs(J) < .2) & (np.hypot(gx, gy) < .3) & (np.hypot(gx, gy) > .004); r = float(np.corrcoef(-gx[k] * math.sin(ret) - gy[k] * math.cos(ret), J[k])[0, 1]) if k.sum() > 500 else 0.
    print(f'{navn}: {len(P)} felter, flyttet {med[0] * 6:.0f} og {med[1] * 6:.0f} m (spredning {P[:, 2].std() * 6:.0f} og {P[:, 3].std() * 6:.0f}), Solen i kompas {math.degrees(ret) % 360:.0f}, {90 - math.degrees(inc):.0f} grader oppe, styrke {styrke:.2f}, r = {r:.2f}', flush=True); del h, gx, gy, J, k
    p = [sf.next_fast_len(v + 200, real=True) for v in I.shape]; w = sf.rfft2(I, p, workers=2); ky, kx = np.fft.fftfreq(p[0])[:, None].astype(np.float32) * 2 * np.pi, np.fft.rfftfreq(p[1])[None].astype(np.float32) * 2 * np.pi; k2 = kx * kx + ky * ky
    q = kx * math.sin(ret) - ky * math.cos(ret); w *= (1j * q / (styrke * (q * q + .15 * k2 + 1e-12))).astype(np.complex64); w *= np.exp(-k2 * .5 * .6 ** 2); S = I.shape; del I, q
    ud = {}
    for bredt, L_ in (('', 120), ('2', BRED)):
        v = w * (1 - np.exp(-k2 / (2 * np.pi / L_) ** 2))
        for navn2, a in (('ost', 1j * kx), ('nord', -1j * ky), ('hojde', 1)): ud[navn2 + bredt] = sf.irfft2(v * a, p, workers=2)[:S[0], :S[1]].astype(np.float16)
    print('  hældning: spredning %.1f og %.1f grader, højde %.2f m' % (*(np.degrees(np.arctan(ud[q][::9, ::9].astype(np.float32).std())) for q in ('ost', 'nord')), ud['hojde'][::9, ::9].astype(np.float32).std()), flush=True)
    np.savez(f + '.tmp.npz', r0=r0, c0=c0, m=m, sol=math.degrees(ret) % 360, styrke=styrke, r=r, **ud); os.replace(f + '.tmp.npz', f); return f


def kort(D):
    """Alle billederne lagt sammen: hirise_form.png (r og g = hældning mod øst og nord som i fotoform, alfa = hvor der er HiRISE) og hirise_z.npy (højde, m)."""
    from PIL import Image
    f = D + '/hirise_form.png'
    if os.path.exists(f) and os.path.exists(D + '/hirise_z.npy'): return f
    with cf.ThreadPoolExecutor(7) as ex: list(ex.map(lambda n: hent(D, n), NAVNE))
    with cf.ProcessPoolExecutor(2) as ex: F = list(ex.map(form, [D] * len(NAVNE), NAVNE))
    S = {k: np.zeros((M, M), np.float32) for k in ('ost', 'nord', 'hojde')}; W = np.zeros((M, M), np.float32)
    for g in F:
        z = np.load(g); m = z['m']; r, c = int(z['r0']), int(z['c0']); u = (slice(r, r + m.shape[0]), slice(c, c + m.shape[1])); e = nd.distance_transform_edt(np.pad(m[::8, ::8], 1))[1:-1, 1:-1] * 8; e = np.clip(np.repeat(np.repeat(e, 8, 0), 8, 1)[:m.shape[0], :m.shape[1]] / 150, 0, 1).astype(np.float32); e = e * e * (3 - 2 * e) * m
        fri = np.clip(1 - W[u], 0, 1) * e; W[u] += fri
        b = np.repeat(np.repeat(_uden(D, r + np.arange(0, m.shape[0], 8) + 4., c + np.arange(0, m.shape[1], 8) + 4.).astype(np.float32), 8, 0), 8, 1)[:m.shape[0], :m.shape[1]]
        for k in S: S[k][u] += (z[k].astype(np.float32) * (1 - b) + z[k + '2'].astype(np.float32) * b) * fri
    ud = np.empty((M, M, 4), np.uint8); rng = np.random.default_rng(2)
    for i in range(0, M, 1024):
        q = slice(i, i + 1024); ud[q, :, 2] = 128; ud[q, :, 3] = np.clip(W[q] * 255, 0, 255)
        for k, a in enumerate(('ost', 'nord')): ud[q, :, k] = np.clip((S[a][q] / np.maximum(W[q], 1e-3) / 1.2 + .5) * 255 + rng.random((min(1024, M - i), M), np.float32), 0, 255)
    Image.fromarray(ud).save(f, compress_level=1); np.save(D + '/hirise_z.npy', S['hojde'].astype(np.float16)); np.save(D + '/hirise_dæk.npy', W[8::16, 8::16]); print(f'HiRISE dækker {(W > .5).mean():.0%} af 16,4 × 16,4 km', flush=True); return f
