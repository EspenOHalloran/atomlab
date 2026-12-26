# Hele Olympus Mons i 100 m (prøve 2): alle CTX-striber ved bjerget (USGS, CC0) oven på MOLA (NASA, CC0). Ingen HRSC, så alt er frit.
# Kaldes af lav_olympus_film.py bjerg <mappe>. Striberne læses i den lille udgave (80 m), der ligger i filerne, så det tager få minutter.
import concurrent.futures as cf, json, math, os, re, sys, time, urllib.parse, urllib.request
import numpy as np
from scipy import ndimage as nd
from olympus_film_scene import K, Kort
import olympus_film_data as data
from olympus_film_aabning import MIDT, udsnit

N, PX = 8193, .1  # km
OMK = (12, 30, 126, 142)  # striber, hvis navn ligger mellem disse bredder (nord) og længder (vest)


def navne(D):
    f = D + '/bjerg_navne.json'
    if os.path.exists(f): return json.load(open(f))
    ud, videre = [], None
    while True:
        q = {'list-type': '2', 'prefix': data.V2, 'delimiter': '/', 'max-keys': '1000', **({'continuation-token': videre} if videre else {})}
        x = urllib.request.urlopen(data.ARD + '?' + urllib.parse.urlencode(q)).read().decode(); ud += [n.split('/')[-2] for n in re.findall(r'<CommonPrefixes><Prefix>([^<]+)', x)]
        m = re.search(r'<NextContinuationToken>([^<]+)', x)
        if not m: break
        videre = m[1]

    def nær(n):
        m = re.findall(r'_(\d\d)([NS])(\d{3})W', n); return bool(m) and all(b == 'N' and OMK[0] <= int(a) <= OMK[1] and OMK[2] <= int(c) <= OMK[3] for a, b, c in m)
    ud = list(filter(nær, ud)); json.dump(ud, open(f, 'w')); return ud


def stribe(D, n, x0, y0):
    """En stribe lagt på det fælles net. Returnerer (første række, første søjle, højder, maske, støj) eller None."""
    import rasterio
    f = f'{D}/lille/{n}.npz'
    if not os.path.exists(f):
        try:
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=1048576, GDAL_HTTP_MAX_RETRY=5):
                with rasterio.open(f'/vsicurl/{data.ARD}{data.V2}{n}/{n}-DEM-geoid-adj.tif') as d:
                    o = [q for q in d.overviews(1) if q <= 4]; s = max(o) if o else 1; h, b = -(-d.height // s), -(-d.width // s)
                    a = d.read(1, out_shape=(h, b)).astype(np.float32); t = d.transform; m = (a != d.nodata) & (a > -9000)
                    np.savez(f, a=np.where(m, a, -32768).round(1), t=np.array([t.c, t.a * d.width / b, t.f, t.e * d.height / h]) / 1000)
        except Exception as e:
            print('springes over:', n, str(e)[:80]); return None
    z = np.load(f); a, t = z['a'], z['t']; m = a > -9000
    r0, c0 = max(0, int((y0 - t[2]) / PX) + 1), max(0, int((t[0] - x0) / PX) + 1); r1, c1 = min(N, int((y0 - t[2] - t[3] * a.shape[0]) / PX)), min(N, int((t[0] + t[1] * a.shape[1] - x0) / PX))
    if r1 - r0 < 60 or c1 - c0 < 60 or m.mean() < .05: return None
    y, x = np.arange(r0, r1), np.arange(c0, c1); r, c = ((y0 - (y + .5) * PX) - t[2]) / t[3] - .5, ((x0 + (x + .5) * PX) - t[0]) / t[1] - .5
    g = np.meshgrid(r, c, indexing='ij'); fyld = np.where(m, a, float(np.median(a[m]))); mm = nd.binary_erosion(m, iterations=3).astype(np.float32)
    H = nd.map_coordinates(fyld, g, order=1, mode='nearest'); M = nd.map_coordinates(mm, g, order=1, mode='constant') > .99
    if M.sum() < 4000: return None
    f = np.abs(H[1:-1, 1:-1] - .25 * (H[:-2, 1:-1] + H[2:, 1:-1] + H[1:-1, :-2] + H[1:-1, 2:])); return r0, c0, H, M, max(float(np.percentile(f[M[1:-1, 1:-1]], 40)), .3)


def middel(a, m, s):  # glat over s punkter, uden at hullerne trækker ned (regnet i en fjerdedel af størrelsen)
    k = 4; h, w = a.shape; P = lambda q: np.pad(q, ((0, -h % k), (0, -w % k)), mode='edge').reshape(-(-h // k), k, -(-w // k), k).mean((1, 3))
    q = nd.gaussian_filter(P(np.where(m, a, 0)), s / k) / np.maximum(nd.gaussian_filter(P(m.astype(np.float32)), s / k), 1e-3)
    return nd.zoom(q, k, order=1, grid_mode=True, mode='nearest')[:h, :w]


def lav(D):
    os.makedirs(D + '/lille', exist_ok=True); t = time.time(); B = udsnit(D, 'mola', N, PX); x0, y0, B = B.x0, B.y0, B.h; L = navne(D); print(len(L), 'striber', f'{time.time() - t:.0f} s', flush=True)
    with cf.ThreadPoolExecutor(16) as ex: S = [q for q in ex.map(lambda n: stribe(D, n, x0, y0), L) if q]
    print(len(S), 'brugt', f'{time.time() - t:.0f} s', flush=True); sm, sv = np.zeros((N, N), np.float32), np.zeros((N, N), np.float32)
    for r, c, H, M, st in sorted(S, key=lambda q: q[4] / np.sqrt(q[3].sum()) ** .5):
        z = (slice(r, r + H.shape[0]), slice(c, c + H.shape[1])); d = H - B[z]; h = d - middel(d, M, 7); M = M & (np.abs(d) < 900)  # kun de små former (under ca. 2 km) er fra CTX, ellers ses striberne som lige streger
        w = np.minimum(nd.distance_transform_edt(np.pad(M, 1))[1:-1, 1:-1], 20) / 20; w = (w * w * (3 - 2 * w)).astype(np.float32) / st ** 2
        har = sv[z] > .01; w = np.where(har & (np.abs(h - sm[z] / np.maximum(sv[z], 1e-6)) > 60), w * .02, w); sm[z] += np.where(M, h * w, 0); sv[z] += np.where(M, w, 0)
    ok = sv > .002; res = np.where(ok, sm / np.maximum(sv, 1e-6), 0); M = B + res; gy, gx = np.gradient(M, PX * 1000)
    ok &= ~nd.binary_dilation((np.hypot(gx, gy) > 1.5) | (np.abs(M - nd.median_filter(M, size=5)) > 45), iterations=2); ok = nd.binary_opening(ok, iterations=2); res = np.where(ok, res, 0); o = ok.astype(np.float32)
    k = np.clip(nd.distance_transform_edt(nd.binary_closing(ok, iterations=8)) / 28, 0, 1).astype(np.float32); k = k * k * (3 - 2 * k) * o; ud, mangler = res * k, 1 - k
    for q in (3, 9, 30):
        w = data.G(o, q); a = np.clip((w - .12) / .25, 0, 1) * mangler; ud += data.G(res, q) / np.maximum(w, 1e-4) * a; mangler -= a
    np.save(f'{D}/bjerg_100.npy', (B + ud).astype(np.float32)); np.save(f'{D}/bjerg_ok.npy', ok); y, x = np.ogrid[:N, :N]; skive = np.hypot(y - N / 2, x - N / 2) * PX < 300
    print(f'CTX dækker {ok[skive].mean():.0%} inden for 300 km, {time.time() - t:.0f} s', flush=True)


# ---------- De små former fra fotoet: "skygge til form" ----------
ROBBINS = data.USGS + 'Mars/Mars_MRO_CTX_Equi_Mosaics_Robbins/100mpp/{}_100mpp.16bit.tif'  # CTX-fotokort i 100 m (Robbins m.fl., USGS)


def fotokort(D):
    import rasterio
    f = D + '/bjerg_foto.npy'
    if os.path.exists(f): return np.load(f)
    b = udsnit(D, 'mola', N, PX); ud = np.zeros((N, N), np.float32); br, _ = b.grader(np.arange(N), np.zeros(1)); _, la = b.grader(np.zeros(1), np.arange(N))
    for navn in ('MC09', 'MC08'):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=4194304, GDAL_NUM_THREADS='4', GDAL_CACHEMAX=1024, GDAL_HTTP_MAX_RETRY=5):
            with rasterio.open(ROBBINS.format(navn)) as d:
                l0, k = -180., data.K; T = d.transform
                r, c = (br * data.K - T.f) / T.e - .5, ((la - l0) * k - T.c) / T.a - .5; i, j = np.flatnonzero((r > 0) & (r < d.height - 1)), np.flatnonzero((c > 0) & (c < d.width - 1)); 
                if not len(i) or not len(j): continue
                R0, C0 = int(r[i[0]]), int(c[j[0]]); a = d.read(1, window=((R0, int(r[i[-1]]) + 2), (C0, int(c[j[-1]]) + 2))).astype(np.float32) + 32768  # tallene begynder ved -32.768 (ingen data)
        ud[np.ix_(i, j)] = nd.map_coordinates(a, np.meshgrid(r[i] - R0, c[j] - C0, indexing='ij'), order=1, mode='nearest')
    np.save(f, ud); return ud


def form(D, s=9):
    """Højderne: MOLA + de små former (under ca. 2 km) regnet ud fra skyggerne i fotoet. Styrken og Solens retning i fotoet findes ved at
    sammenligne med CTX-højderne dér, hvor de findes. Kun hældningen mod Solen kan ses, så former på langs af lyset bliver svagere."""
    B = udsnit(D, 'mola', N, PX); F = fotokort(D); m = nd.binary_erosion(F > 0, iterations=4, border_value=1); blød = np.clip(nd.distance_transform_edt(m) / 12, 0, 1).astype(np.float32); F = F * m; lp = data.G(F, s) / np.maximum(data.G(m.astype(np.float32), s), 1e-3); I = np.where(m, F / np.maximum(lp, 1e-6) - 1, 0); I = np.clip(I - data.G(I, s), -.25, .25) * blød; del F, lp, blød
    C, ok = np.load(D + '/bjerg_100.npy'), nd.binary_erosion(np.load(D + '/bjerg_ok.npy'), iterations=6) & m; h = C - data.G(C, s); gy, gx = np.gradient(data.G(h, .8), PX * 1000); gy = -gy; k = ok & (np.hypot(gx, gy) < .25) & (np.abs(I) < .2)
    A = np.stack([gx[k], gy[k]], 1); q = np.linalg.lstsq(A, I[k], rcond=None)[0]; r = np.corrcoef(A @ q, I[k])[0, 1]; ret = math.degrees(math.atan2(-q[0], -q[1])) % 360; styrke = float(np.hypot(*q))
    print(f'Solen i fotoet: kompas {ret:.0f}, styrke {styrke:.2f}, passer med CTX-højderne: r = {r:.2f}', flush=True); del A, gx, gy, h
    styrke /= max(r, .3) ** .5  # støjen i begge kort gør tallet for lille
    v = math.radians(ret); fy, fx = np.fft.fftfreq(N, PX * 1000)[:, None] * 2 * np.pi, np.fft.rfftfreq(N, PX * 1000)[None] * 2 * np.pi  # rækker går mod syd
    q = fx * math.sin(v) - fy * math.cos(v); K2 = fx * fx + fy * fy; f = np.fft.rfft2(I.astype(np.float32)); f *= (1j * q / (styrke * (q * q + .10 * K2 + 1e-12))).astype(np.complex64)
    H = np.fft.irfft2(f, (N, N)).astype(np.float32); H -= data.G(H, s); print(f'de små former: spredning {H.std():.1f} m, hældning {np.degrees(np.arctan(np.hypot(*np.gradient(H, 100.)).mean())):.1f} grader', flush=True)
    np.save(D + '/bjerg_form.npy', (B.h + H).astype(np.float32))


def kort(D):
    b = udsnit(D, 'mola', N, PX); return Kort(np.load(f'{D}/bjerg_form.npy'), b.x0, b.y0, PX)


if __name__ == '__main__':
    form(os.path.abspath(sys.argv[1])) if len(sys.argv) > 2 else lav(os.path.abspath(sys.argv[1]))
