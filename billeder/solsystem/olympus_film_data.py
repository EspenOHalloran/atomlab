# Data til prøven på filmen over Olympus Mons (kaldes af lav_olympus_film.py data <mappe>). Alt hentes uden konto.
#
#   HRSC+MOLA 200 m, MOLA 463 m og Viking-farver 925 m   USGS (som i lav_steder.py)
#   CTX-højdekort 20 m og CTX-fotos ca. 6 m (v2)          USGS Astrogeology, "Analysis Ready Data" på AWS (astrogeo-ard), CC0.
#       Billederne er fra CTX-kameraet på Mars Reconnaissance Orbiter (NASA/JPL/MSSS). Hvert kort er en stribe på ca. 30 × 100-300 km.
# 1. Find de striber, der dækker et område.  2. Ret dem ind mod hinanden (de lå op til 8 pixel, 160 m, forkert, og en enkelt 500 m).
# 3. Læg dem sammen efter, hvor lidt støj de har.  4. Fyld små huller, fjern spidser, og dæmp korn i flade områder (Wiener).
# 5. Fotoet deles med sit eget middel over ca. 300 m, så kun de små former er tilbage.
import concurrent.futures as cf, glob, json, math, os, re, sys, time, urllib.parse, urllib.request
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import RectBivariateSpline

K = 3396190 * np.pi / 180  # m pr. grad
PX = 20.0
STOR = os.environ.get('OLYMPUS_STOR', 'mola')  # de store højder og hullerne i CTX: 'mola' (463 m, frit) eller 'hrsc' (200 m, CC BY-SA 3.0 IGO, brugt i prøverne)
ARD = 'https://astrogeo-ard.s3.us-west-2.amazonaws.com/'
V2 = 'mars/mro/ctx/controlled/usgs_v2/'
USGS = '/vsicurl/https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/'
GRUND = {  # fil og udsnit (nord, syd, vest, øst)
    'mola': ('Mars_MGS_MOLA_DEM_mosaic_global_463m.tif', (33, 3, -152, -116)),
    'hrsc': ('Mars/HRSC_MOLA_Blend/Mars_HRSC_MOLA_BlendDEM_Global_200mp_v2.tif', (26, 12, -142, -127)),
    'farve': ('Mars_Viking_ClrMosaic_global_925m.tif', (33, 3, -152, -116)),
}
# nord, syd, vest, øst for det samlede kort, mindste dækning (kvadratgrader), antal striber og midten af fotoet
OMR = {
    'skraent': ((23.55, 20.15, -139.0, -136.45), .45, 26, (21.75, -137.85)),
    'caldera': ((19.45, 17.05, -134.55, -132.0), .25, 22, (18.25, -133.3)),
    'flanke': ((19.1, 16.5, -139.7, -137.2), .5, 20, (18.2, -137.9)),
    'nord': ((24.3, 22.3, -137.5, -135.0), .3, 26, (23.28, -136.2)),  # skrænten mod nord (filmen, session 2): om morgenen får den lys fra siden
    'side': ((20.75, 18.95, -134.5, -132.5), .12, 26, (19.83, -133.49)),  # den lange side nord for calderaen (filmen, session 3): lavastrømme, der løber mod nord, så morgensolen kommer fra siden
}
# Fejlpletter i calderaens striber (række, søjle, radius i pixel på 120 m), fundet på et skyggebillede
PLETTER = {'caldera': [(210, 565, 34), (890, 665, 46), (1025, 682, 24), (715, 232, 24), (655, 8, 12), (210, 556, 30)]}
# Små, skarpe spidser på calderaens væg (række, søjle i 20 m), set i klippet. De erstattes af en skrå flade gennem omgivelserne
SPIDSER = {'caldera': [(4967, 3396), (4972, 3400), (4996, 3384)]}
G = lambda a, s: nd.gaussian_filter(a, s, truncate=3, output=np.float32)
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt')


def grundkort(D, navn):
    import rasterio
    from rasterio.windows import from_bounds
    if os.path.exists(f'{D}/{navn}.npz'):
        return
    fil, (N, S, V, O) = GRUND[navn]
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=4194304, GDAL_HTTP_MAX_RETRY=5):
        with rasterio.open(USGS + fil) as d:
            f = 1 if d.crs.is_geographic else K
            w = from_bounds(V * f, S * f, O * f, N * f, d.transform).round_offsets().round_lengths()
            t = d.window_transform(w); np.savez(f'{D}/{navn}.npz', a=d.read(window=w), t=np.array([t.c / f, t.a / f, t.f / f, t.e / f]))


def bredt(D, N=54, S=-18, V=-172, O=-96):
    """MOLA (926 m) og Viking for et meget større område til åbningen: mola_vid.npz og farve_vid.npz. MOLA-filen er ukomprimeret, så
    rækkerne hentes i 12 dele på én gang (9 sekunder i stedet for flere minutter)."""
    import rasterio
    from rasterio.windows import from_bounds
    if not os.path.exists(D + '/farve_vid.npz'):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=8388608), rasterio.open(USGS + GRUND['farve'][0]) as d:
            f = 1 if d.crs.is_geographic else K; w = from_bounds(V * f, S * f, O * f, N * f, d.transform).round_offsets().round_lengths(); t = d.window_transform(w)
            np.savez(D + '/farve_vid.npz', a=d.read(window=w), t=np.array([t.c / f, t.a / f, t.f / f, t.e / f]))
    if os.path.exists(D + '/mola_vid.npz'): return
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(USGS + GRUND['mola'][0]) as d:
        t, W = d.transform, d.width; start = int(d.get_tag_item('BLOCK_OFFSET_0_0', 'TIFF', 1))
    url = USGS.replace('/vsicurl/', '') + GRUND['mola'][0]; r0, r1 = round((t.f - N * K) / -t.e), round((t.f - S * K) / -t.e); c0, c1 = round((V * K - t.c) / t.a), round((O * K - t.c) / t.a); r1 -= (r1 - r0) % 2; c1 -= (c1 - c0) % 2

    def rækker(r):
        k = min(r1 - r, 192); q = urllib.request.Request(url, headers={'Range': f'bytes={start + r * W * 2}-{start + (r + k) * W * 2 - 1}'})
        return np.frombuffer(urllib.request.urlopen(q, timeout=60).read(), '<i2').reshape(k, W)[:, c0:c1].astype(np.float32).reshape(k // 2, 2, -1, 2).mean((1, 3))
    with cf.ThreadPoolExecutor(12) as ex:
        a = np.concatenate(list(ex.map(rækker, range(r0, r1, 192))))
    np.savez(D + '/mola_vid.npz', a=np.round(a).astype(np.int16)[None], t=np.array([(t.c + c0 * t.a) / K, 2 * t.a / K, (t.f + r0 * t.e) / K, 2 * t.e / K]))


def striber(D):  # beskrivelserne (json) af alle CTX-par ved Olympus Mons
    os.makedirs(D + '/meta', exist_ok=True)
    if not glob.glob(D + '/meta/*.json'):
        navne, videre = [], None
        while True:
            q = {'list-type': '2', 'prefix': V2, 'delimiter': '/', 'max-keys': '1000', **({'continuation-token': videre} if videre else {})}
            x = urllib.request.urlopen(ARD + '?' + urllib.parse.urlencode(q)).read().decode()
            navne += [n.split('/')[-2] for n in re.findall(r'<CommonPrefixes><Prefix>([^<]+)', x)]
            m = re.search(r'<NextContinuationToken>([^<]+)', x)
            if not m:
                break
            videre = m[1]

        def nær(n):  # fx _18N133W i navnet
            m = re.findall(r'_(\d\d)([NS])(\d{3})W', n)
            return m and all(b == 'N' and 14 <= int(a) <= 25 and 128 <= int(c) <= 141 for a, b, c in m)
        hent = lambda n: urllib.request.urlretrieve(f'{ARD}{V2}{n}/{n}.json', f'{D}/meta/{n}.json')
        with cf.ThreadPoolExecutor(16) as ex:
            list(ex.map(hent, filter(nær, navne)))
    return {j['id']: j for j in (json.load(open(f)) for f in glob.glob(D + '/meta/*.json'))}


def vælg_og_hent(D, M, navn):
    (N, S, V, O), mindst, _, _ = OMR[navn]; r = []
    for n, j in M.items():
        b = j['bbox']; a = max(0, min(b[2], O) - max(b[0], V)) * max(0, min(b[3], N) - max(b[1], S))
        if a > mindst:
            r.append((a, n))
    r = [n for _, n in sorted(r, reverse=True)][:66]; os.makedirs(D + '/dem', exist_ok=True)

    def hent(n):
        f = f'{D}/dem/{n}.tif'
        if not os.path.exists(f):
            urllib.request.urlretrieve(f'{ARD}{V2}{n}/{n}-DEM-geoid-adj.tif', f + '.d'); os.rename(f + '.d', f)
    with cf.ThreadPoolExecutor(12) as ex:
        list(ex.map(hent, r))
    return r


def puds(H, ok, spidser=()):
    """Fjerner knækket langs kanten af det målte (ok), hvor det udfyldte begynder, og enkelte spidser."""
    kant = nd.binary_dilation(ok) & ~ok
    w = np.clip(1 - (nd.distance_transform_edt(~kant) - 3) / 11, 0, 1).astype(np.float32); w = w * w * (3 - 2 * w)
    H = (H * (1 - w) + G(H, 7) * w).astype(np.float32)
    for r, c in spidser:
        f = (slice(r - 16, r + 17), slice(c - 16, c + 17)); y, x = np.mgrid[-16:17, -16:17]; q = np.hypot(y, x)
        o = q > 6
        for a, b in spidser:  # en nabospids må ikke trække i fladen
            o &= np.hypot(y + r - a, x + c - b) > 6
        A = np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1).astype(float); k = np.linalg.lstsq(A[o], H[f][o], rcond=None)[0]
        w = np.clip((8 - q) / 3, 0, 1); H[f] = H[f] * (1 - w) + (A @ k) * w
    return H


class Mosaik:
    def __init__(s, D, navn):
        s.D, s.navn = D, navn; (s.N, S, s.V, O), _, s.antal, _ = OMR[navn]
        s.W, s.H = int((O - s.V) * K / PX), int((s.N - S) * K / PX); s.x0, s.y0 = s.V * K, s.N * K

    def grund(s):  # MOLA (eller HRSC+MOLA) i 20 m (kubisk)
        z = np.load(f'{s.D}/{STOR}.npz'); a = z['a'][0].astype(np.float32); t = z['t']
        r = ((s.N - (np.arange(s.H) + .5) * PX / K) - t[2]) / t[3] - .5; c = ((s.V + (np.arange(s.W) + .5) * PX / K) - t[0]) / t[1] - .5
        r0, c0 = int(r[0]) - 4, int(c[0]) - 4; a = a[r0:int(r[-1]) + 6, c0:int(c[-1]) + 6]
        return RectBivariateSpline(np.arange(a.shape[0]), np.arange(a.shape[1]), a, kx=3, ky=3, s=0)(r - r0, c - c0).astype(np.float32)

    def læs(s, n):
        import rasterio
        with rasterio.open(f'{s.D}/dem/{n}.tif') as d:
            t = d.transform; c0, r0 = round((t.c - s.x0) / PX), round((s.y0 - t.f) / PX)
            r1, r2, c1, c2 = max(0, -r0), min(d.height, s.H - r0), max(0, -c0), min(d.width, s.W - c0)
            if r2 - r1 < 300 or c2 - c1 < 300:
                return None
            a = d.read(1, window=((r1, r2), (c1, c2))).astype(np.float32); m = (a != d.nodata) & (a > -9000)
        return a, nd.binary_erosion(m, iterations=5), r0 + r1, c0 + c1

    def støj(s, n):  # hvor kornet kortet er i de flade områder
        q = s.læs(n)
        if q is None or q[1].mean() < .1:
            return None
        a, m = q[:2]; f = np.abs(a[2:-2, 2:-2] - .25 * (a[:-4, 2:-2] + a[4:, 2:-2] + a[2:-2, :-4] + a[2:-2, 4:]))
        return n, float(np.median(f[m[2:-2, 2:-2]])), int(m.sum())

    @staticmethod
    def middel(a, m, s):  # glat, uden at hullerne trækker ned
        return nd.gaussian_filter(np.where(m, a, 0), s, truncate=3) / np.maximum(nd.gaussian_filter(m.astype(np.float32), s, truncate=3), 1e-3)

    @classmethod
    def bånd(cls, a, m):  # former på 60-600 m, til at finde forskydningen
        return nd.gaussian_filter(np.where(m, a - cls.middel(a, m, 30), 0), 1.5) * m

    @staticmethod
    def skift(a, b, m, mx=60):  # hvor meget a skal flyttes for at ligge på b (pixel), i felter på 20 km
        ud = []
        for r in range(0, a.shape[0] - 600, 900):
            for c in range(0, max(1, a.shape[1] - 600), 900):
                f = (slice(r, r + 1024), slice(c, c + 1024)); A, B = np.where(m[f], a[f], 0), np.where(m[f], b[f], 0)
                if m[f].mean() < .35 or A.std() < 1:
                    continue
                k = np.fft.irfft2(np.fft.rfft2(B) * np.conj(np.fft.rfft2(A)), A.shape) / np.sqrt((A ** 2).sum() * (B ** 2).sum())
                k = np.roll(k, (mx, mx), (0, 1))[:2 * mx + 1, :2 * mx + 1]; i, j = np.unravel_index(k.argmax(), k.shape)
                if 0 < i < 2 * mx and 0 < j < 2 * mx:
                    top = lambda p: (p[0] - p[2]) / (2 * (p[0] - 2 * p[1] + p[2]))
                    ud.append((i - mx + top(k[i - 1:i + 2, j]), j - mx + top(k[i, j - 1:j + 2]), k[i, j]))
        if not ud:
            return None
        u = np.array(ud); u = u[u[:, 2] > max(.35, .6 * u[:, 2].max())]
        return (*np.median(u[:, :2], 0), float(np.median(u[:, 2]))) if len(u) else None

    def saml(s, navne):
        B = s.grund()
        with cf.ProcessPoolExecutor(3) as ex:
            Q = sorted(filter(None, ex.map(s.støj, navne)), key=lambda z: z[1] ** 1.3 / np.sqrt(z[2]))[:s.antal]
        sm, sv, flyt = np.zeros((s.H, s.W), np.float32), np.zeros((s.H, s.W), np.float32), {}
        for n, støj, _ in Q:
            a, m, r, c = s.læs(n); f = (slice(r, r + a.shape[0]), slice(c, c + a.shape[1])); b = B[f]
            har = sv[f] > .02; nu = np.where(har, b + sm[f] / np.maximum(sv[f], 1e-6), b); mange = (har & m).sum() > 4e5
            k = s.skift(s.bånd(a, m), s.bånd(np.where(har, nu, 0), har) if mange else s.bånd(nu, np.ones_like(m)), m & har if mange else m)
            print(f'  {n[:15]}: {"ingen" if k is None else "flyttet %.0f og %.0f m, passer %.2f" % (k[0] * PX, k[1] * PX, k[2])}{"" if mange else " (mod de store højder)"}', flush=True)
            if k is None or k[2] < .4:
                continue
            flyt[n] = k[0] * PX, k[1] * PX
            a = nd.shift(np.where(m, a, s.middel(a, m, 8)), k[:2], order=1, mode='nearest'); m = nd.shift(m.astype(np.float32), k[:2], order=1) > .99
            h = a - b - s.middel(a - b, m, 75)  # højden i stort (over ca. 3 km) følger HRSC+MOLA
            w = np.minimum(nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1], 75) / 75; w = (w * w * (3 - 2 * w)).astype(np.float32) / støj ** 2
            if mange:  # langt fra det, de andre siger: en fejl
                w = np.where(har & (np.abs(h - sm[f] / np.maximum(sv[f], 1e-6)) > 45), w * .02, w)
            sm[f] += np.where(m, h * w, 0); sv[f] += np.where(m, w, 0)
        json.dump(flyt, open(f'{s.D}/{s.navn}_flyt.json', 'w')); print(f'{s.navn}: {len(flyt)} af {len(Q)} striber passer, store højder fra {STOR}', flush=True)
        ok = sv > .05; res = np.where(ok, sm / np.maximum(sv, 1e-6), 0); del sm, sv
        s.glat(B, res, ok)

    def glat(s, B, res, ok):
        M = B + res; gy, gx = np.gradient(M, PX)
        ok &= ~nd.binary_dilation((np.hypot(gx, gy) > 1.75) | (np.abs(M - nd.median_filter(M, size=5)) > 22), iterations=4)
        for r, c, R in PLETTER.get(s.navn, []):
            y, x = np.ogrid[:s.H, :s.W]; ok &= np.hypot(y - 6 * r, x - 6 * c) > 9 * R
        ok = nd.binary_opening(ok, iterations=3); res = np.where(ok, res, 0); o = ok.astype(np.float32)
        kant = np.clip(nd.distance_transform_edt(ok) / 12, 0, 1).astype(np.float32); ud, mangler = res * kant, 1 - kant
        for q in (5, 14, 40):  # hullerne fyldes ud fra kanten
            w = G(o, q); a = np.clip((w - .12) / .25, 0, 1) * mangler; ud += G(res, q) / np.maximum(w, 1e-4) * a; mangler -= a
        H = B + ud
        for q in (1.6, 3.6):  # korn: bånd, der ikke er stærkere end støjen i de fladeste områder, dæmpes
            lp = G(H, q); hf = H - lp; E = G(hf * hf, q * 2.2); n = 2.6 * float(np.percentile(E[::7, ::7][o[::7, ::7] > 0], 22))
            H = lp + hf * np.clip(1 - n / np.maximum(E, 1e-9), 0, 1) ** .8
        if s.navn in SPIDSER:  # ikke ved skrænten: der ville de skarpe kløfter blive bløde
            H = puds(H, ok, SPIDSER[s.navn])
        np.save(f'{s.D}/{s.navn}_g.npy', H.astype(np.float32)); print(s.navn, f'CTX dækker {ok.mean():.0%}', flush=True)


def foto(D, M, navn, antal=6, n=16384, px=6.0):
    import rasterio
    from PIL import Image, ImageDraw
    b0, l0 = OMR[navn][3]; X, Y = l0 * K - n * px / 2, b0 * K + n * px / 2; par = {}
    for k, (dy, dx) in json.load(open(f'{D}/{navn}_flyt.json')).items():
        for f in k.split('__'):
            par.setdefault(f, (k, dy, dx))

    def maske(f):  # hvor fotoet dækker (groft)
        k, dy, dx = par[f]; g = M[k]['geometry']; p = g['coordinates'][0] if g['type'] == 'Polygon' else max((q[0] for q in g['coordinates']), key=len)
        i = Image.new('1', (256, 256)); ImageDraw.Draw(i).polygon([((x * K + dx - X) / px / 64, (Y - y * K + dy) / px / 64) for x, y in p], fill=1); return np.asarray(i)
    MA = {f: maske(f) for f in par}; har = np.zeros((256, 256), bool); F = []
    while len(F) < antal:
        f = max(MA, key=lambda f: (MA[f] & ~har).sum())
        if (MA[f] & ~har).mean() < .015:
            break
        F.append(f); har |= MA[f]
    sm, sv = np.zeros((n, n), np.float32), np.zeros((n, n), np.float16)

    def slør(a):
        h, w = a.shape; q = a[:h // 4 * 4, :w // 4 * 4].reshape(h // 4, 4, w // 4, 4).mean((1, 3))
        return np.pad(np.repeat(np.repeat(nd.gaussian_filter(q, 12.5), 4, 0), 4, 1), ((0, h % 4), (0, w % 4)), mode='edge')
    for f in F:
        k, dy, dx = par[f]
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_NUM_THREADS='4', CPL_VSIL_CURL_CHUNK_SIZE=8388608, GDAL_CACHEMAX=512):
            with rasterio.open(f'/vsicurl/{ARD}{V2}{k}/{f}.ortho.tif') as d:
                t = d.transform; r0, c0, s = (t.f - dy - Y) / -px, (t.c + dx - X) / px, t.a / px
                ra, rb, ca, cb = int(max(0, r0)), int(min(n, r0 + d.height * s)), int(max(0, c0)), int(min(n, c0 + d.width * s))
                a = d.read(1, window=rasterio.windows.Window((ca - c0) / s, (ra - r0) / s, (cb - ca) / s, (rb - ra) / s), out_shape=(rb - ra, cb - ca), resampling=rasterio.enums.Resampling.bilinear)
        m = np.isfinite(a) & (a > 0); a = np.where(m, a, 0).astype(np.float32); lp = slør(a) / np.maximum(slør(m.astype(np.float32)), 1e-3)
        q = np.where(m, a / np.maximum(lp, 1e-6), 1); kant = nd.distance_transform_edt(np.pad(m[::8, ::8], 1))[1:-1, 1:-1] * 8
        w = np.clip(np.repeat(np.repeat(kant, 8, 0), 8, 1)[:a.shape[0], :a.shape[1]] / 250, 0, 1).astype(np.float32)
        z = (slice(ra, rb), slice(ca, cb)); fri = np.clip(1 - sv[z], 0, 1) * w; sm[z] += q * fri; sv[z] += fri  # den første vinder, de næste fylder hullerne
    u = np.empty((n, n), np.uint8)
    for i in range(0, n, 1024):
        u[i:i + 1024] = np.clip((sm[i:i + 1024] + 1 - sv[i:i + 1024].astype(np.float32)) * 127.5, 0, 255)
    Image.MAX_IMAGE_PIXELS = None; Image.fromarray(u).save(f'{D}/foto_{navn}.png', compress_level=1)


def fotoform(D, navn, n=16384, px=6.0):
    """Fotoet lavet om til hældninger ("skygge til form", som form() i olympus_film_bjerg.py): foto_form_<navn>.png, r = hældning mod øst, g = mod nord
    (0-255 er -0,6 til 0,6). Kun former under ca. 120 m, for de større er i højdekortet. Solens retning i fotoet findes ud fra CTX-højderne."""
    from PIL import Image
    import scipy.fft as sf
    f = f'{D}/foto_form_{navn}.png'
    if os.path.exists(f): return f
    Image.MAX_IMAGE_PIXELS = None; I = np.asarray(Image.open(f'{D}/foto_{navn}.png')).astype(np.float32) / 127.5 - 1; np.clip(I, -.3, .3, I); I -= I.mean()
    H = np.load(f'{D}/{navn}_g.npy', mmap_mode='r'); (N, S, V, O), _, _, (b0, l0) = OMR[navn]; g = 4096; r0, c0 = round(((N - b0) * K) / PX) - g // 2, round((l0 - V) * K / PX) - g // 2
    h = np.asarray(H[r0:r0 + g, c0:c0 + g]); u = ((np.arange(g) + .5 - g / 2) * PX + n * px / 2) / px - .5; J = nd.map_coordinates(G(I, 1.6), np.meshgrid(u, u, indexing='ij'), order=1)  # det samme udsnit i 20 m
    bånd = lambda q: G(q, 1.5) - G(q, 7); gy, gx = np.gradient(bånd(h), PX); gy = -gy; J = bånd(J); k = np.zeros((g, g), bool); k[60:-60, 60:-60] = True; k &= (np.abs(J) < .15) & (np.hypot(gx, gy) < .25) & (np.hypot(gx, gy) > .004)
    A = np.stack([gx[k], gy[k]], 1); q = np.linalg.lstsq(A, J[k], rcond=None)[0]; r = float(np.corrcoef(A @ q, J[k])[0, 1]); ret = math.atan2(-q[0], -q[1]); styrke = max(float(np.hypot(*q)) / max(r, .3), 1.0)
    print(f'{navn}: Solen i fotoet stod i kompas {math.degrees(ret) % 360:.0f}, styrke {styrke:.2f}, r = {r:.2f}', flush=True); del h, gx, gy, A, J, k
    w = sf.rfft2(I, workers=4); del I; ky, kx = np.fft.fftfreq(n, px)[:, None].astype(np.float32) * 2 * np.pi, np.fft.rfftfreq(n, px)[None].astype(np.float32) * 2 * np.pi; k2 = kx * kx + ky * ky
    q = kx * math.sin(ret) - ky * math.cos(ret); w *= (1j * q / (styrke * (q * q + .15 * k2 + 1e-12))).astype(np.complex64); w *= 1 - np.exp(-k2 / (2 * np.pi / 120) ** 2); ud = np.full((n, n, 3), 128, np.uint8); rng = np.random.default_rng(1)
    for i, a in enumerate((kx, -ky)):
        z = sf.irfft2(w * (1j * a), (n, n), workers=4); print(f'  hældning {"øst nord".split()[i]}: spredning {np.degrees(np.arctan(z[::9, ::9].std())):.1f} grader')
        for j in range(0, n, 1024): ud[j:j + 1024, :, i] = np.clip((z[j:j + 1024] / 1.2 + .5) * 255 + rng.random((min(1024, n - j), n), np.float32), 0, 255)
    Image.fromarray(ud).save(f, compress_level=1); return f


def alt(D, kun=None):
    os.makedirs(D, exist_ok=True); t = time.time()
    for n in GRUND:
        if n != 'hrsc' or STOR == 'hrsc': grundkort(D, n)
    M = striber(D); print(len(M), 'CTX-par', flush=True)
    for navn in OMR:
        if kun and navn != kun:
            continue
        if not os.path.exists(f'{D}/{navn}_g.npy'):
            Mosaik(D, navn).saml(vælg_og_hent(D, M, navn))
        if not os.path.exists(f'{D}/foto_{navn}.png'):
            foto(D, M, navn)
        fotoform(D, navn)
        print(f'{navn} færdig efter {time.time() - t:.0f} s', flush=True)
