# Sletten og skrænten (filmen over Olympus Mons, session 2, 8-26 sekunder). Kaldes af lav_olympus_film.py skraent-billede og skraent.
# Stedet er den nordlige skrænt ved 23,3 grader nord, 136,3 grader vest: Den vender mod nord og øst, så morgensolen lyser på den.
# Scenen er i km (som prøve 1) med nulpunktet på kuglen ved SCENER['nord']['midt'].
#
# Højderne: CTX (20 m). Oven på dem formerne under ca. 120 m fra HiRISE-fotos i 2 m ("skygge til form"), og hvor HiRISE mangler, fra CTX-fotoet i 6 m.
# Tæt på banen ligger et felt med 2 m mellem punkterne (16 km) og et med 4 m (33 km), så kratere, kløfter og blokke kaster rigtige skygger.
import concurrent.futures as cf, json, math, os, time
import numpy as np
from numba import njit, prange
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline, RectBivariateSpline
import olympus_film_hirise as hi
from olympus_film_data import G, K as Km, OMR, PX
from olympus_film_sten import _støj, _trin
from olympus_film_scene import K, R, Kort, Luft, Ramme, Skygge, færdig, kamera_akser, læg_sammen, rtin, stråler

FIN = .15                                  # hvor mange pixel trekanterne må være ved siden af i felterne. Ved .55 blev jorden plettet, for Solen står lavt
SKÆR = (.25, .03)                          # skæret om Solen: lige ved skiven og ud til et par grader
# De første ligger øverst: Solen stod i vest og højt nok til, at både nord- og østsiden havde lys. De sidste er mørkere og fylder kun huller
NORD = ['PSP_007590_2040', 'PSP_007089_2035', 'PSP_007445_2035', 'ESP_018798_2035', 'ESP_036006_2035', 'PSP_007946_2035', 'PSP_008447_2035', 'ESP_026657_2035',
         'PSP_005599_2035', 'ESP_014341_2035', 'ESP_049074_2035', 'ESP_057883_2030', 'ESP_047505_2035', 'PSP_003542_2035', 'ESP_056564_2035']


# Stederne. fil: navnet på kortene, mappe: HiRISE-fotoene, p2: m pr. punkt i HiRISE-kortet, hjørne: dets nordvestlige hjørne (grader), mr og mc: rækker og søjler, bredde: omtrent hvor,
# L: former under så mange m tages fra HiRISE (resten fra CTX), pynt: om der lægges kratere, blokke og klippetrin på, ru: den største tilføjede ujævnhed (m), ru_ude: hvor meget kraftigere den er uden for HiRISE
# flyt: så langt (m mod nord og vest) skal formerne fra fotoene flyttes for at ligge på CTX-højderne (målt med krydskorrelation). glat: CTX-højderne glattes, for fotoene giver formerne under L, så de ikke tælles to gange
STEDER = {
    'nord': dict(fil='skraent', mappe='hirise2', p2=2.0, hjørne=(23.63, -136.61), mr=21504, mc=16384, navne=NORD, bredde=23.3, L=120., pynt=True, ru=40.),  # 43 × 33 km (30 km i virkeligheden, for en længdegrad er kortere her)
    'side': dict(fil='side', mappe='hirise_side', p2=1.0, hjørne=(20.02, -133.58), mr=33792, mc=14336, navne=['ESP_076834_2000', 'ESP_031259_1995'], bredde=19.85, L=250., pynt=False, ru=6., ru_ude=8., flyt=(40., 40.), glat=True),  # lavastrømmene på den lange side: 34 × 13 km
    'sidefin': dict(som='side', fil='sidefin', mappe='hirise_sidefin', p2=.5, hjørne=(20.018, -133.545), mr=36864, mc=11264, navne=['ESP_076834_2000'], bredde=19.85, L=9., flyt=(40., 40.)),  # det samme foto i fuld størrelse langs banen: kun former under 9 m, som hældninger (fine_hældninger)
}


def vælg(navn):
    """Sætter stedet (et af STEDER) for resten af filen."""
    global STED, S_, P2, HJØRNE, MR, MC, NAVNE
    S_ = STEDER[navn]; STED = S_.get('som', navn); P2, MR, MC, NAVNE = S_['p2'], S_['mr'], S_['mc'], S_['navne']; HJØRNE = tuple(v * Km for v in S_['hjørne'])


vælg('nord')


# ---------- Målte former fra fotos ----------
def hent(D, navn):
    import rasterio
    f = f"{D}/{S_['mappe']}/{navn}.npz"; os.makedirs(f"{D}/{S_['mappe']}", exist_ok=True)
    if not os.path.exists(f):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_CHUNK_SIZE=4194304, GDAL_CACHEMAX=256, GDAL_HTTP_MAX_RETRY=5), rasterio.open(f'{hi.URL}{navn}_RED/{navn}_RED.tif') as d:
            t = d.transform; q = max(1, round(P2 / abs(t.a))); a = d.read(1, out_shape=(d.height // q, d.width // q), resampling=rasterio.enums.Resampling.average)
            np.savez(f, a=a, t=np.array([t.c, t.a * d.width / a.shape[1], t.f, t.e * d.height / a.shape[0]]))
    return f


def _til_højde(I, ret, styrke, px, L=120., kerne=.6):
    """Lyset (0 = middel) som højde i m: kun former under L m. ret: Solens kompas i fotoet, styrke: hvor meget lyset skifter pr. hældning."""
    import scipy.fft as sf
    if I.shape[0] > 30000:  # for stort på én gang: 4096 rækker ad gangen med 256 i overlap
        return np.concatenate([_til_højde(I[max(0, k - 256):k + 4352], ret, styrke, px, L, kerne)[k - max(0, k - 256):][:min(4096, len(I) - k)].astype(np.float16) for k in range(0, len(I), 4096)])
    p = [sf.next_fast_len(v + int(200 / px), real=True) for v in I.shape]; w = sf.rfft2(I, p, workers=4); ky, kx = np.fft.fftfreq(p[0], px)[:, None].astype(np.float32) * 2 * np.pi, np.fft.rfftfreq(p[1], px)[None].astype(np.float32) * 2 * np.pi; k2 = kx * kx + ky * ky
    q = kx * math.sin(ret) - ky * math.cos(ret); w *= (1j * q / (styrke * (q * q + .15 * k2 + 1e-12))).astype(np.complex64); w *= (1 - np.exp(-k2 / (2 * np.pi / L) ** 2)) * np.exp(-k2 * .5 * (kerne * px) ** 2); return sf.irfft2(w, p, workers=4)[:I.shape[0], :I.shape[1]]


def form(D, navn):
    """Ét HiRISE-billede som højder i kortets net (2 m), rettet ind efter CTX-fotoet i felter på 1,5 km (som form() i olympus_film_hirise.py)."""
    f = f"{D}/{S_['mappe']}/{navn}_z.npz"; n6, n20 = round(6 / P2), round(PX / P2)  # punkter i kortet pr. punkt i CTX-fotoet og i CTX-højderne
    if os.path.exists(f): return f
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None; z = np.load(hent(D, navn)); a, t = z['a'].astype(np.float32), z['t']; Y, X = HJØRNE; b0, l0 = OMR[STED][3]
    r0, r1, c0, c1 = max(0, int((Y - t[2]) / P2) + 1), min(MR, int((Y - t[2] - t[3] * a.shape[0]) / P2)), max(0, int((t[0] - X) / P2) + 1), min(MC, int((t[0] + t[1] * a.shape[1] - X) / P2)); r1 -= (r1 - r0) % n6; c1 -= (c1 - c0) % n6
    C = np.asarray(Image.open(f'{D}/foto_{STED}.png').crop([int(v) for v in ((X + c0 * P2 - l0 * Km) / 6 + 8192 - 50, (b0 * Km - Y + r0 * P2) / 6 + 8192 - 50, (X + c1 * P2 - l0 * Km) / 6 + 8192 + 50, (b0 * Km - Y + r1 * P2) / 6 + 8192 + 50)])).astype(np.float32) / 127.5 - 1
    rk, ck = (r1 - r0) // n6, (c1 - c0) // n6; yy, xx = Y - r0 * P2 - (np.arange(rk) + .5) * 6, X + c0 * P2 + (np.arange(ck) + .5) * 6; s = nd.uniform_filter(a, n6); m0 = nd.uniform_filter((a > 0).astype(np.float32), n6) > .999
    i, j = np.clip(((yy - t[2]) / t[3]).astype(int), 0, s.shape[0] - 1), np.clip(((xx - t[0]) / t[1]).astype(int), 0, s.shape[1] - 1); L, m = s[np.ix_(i, j)], m0[np.ix_(i, j)]; del s, m0
    L = np.where(m, L / np.maximum(hi._jævn(L, m, 30), 1) - 1, 0); o = (((b0 * Km - Y + r0 * P2) / 6 + 8192) % 1, ((X + c0 * P2 - l0 * Km) / 6 + 8192) % 1); bånd = lambda q: G(q, 1.2) - G(q, 12); L, Cb = bånd(np.clip(L, -.4, .4)), bånd(np.clip(C, -.4, .4)); P = []; n = 256
    for r in range(0, max(1, rk - n // 2), 96):
        for c in range(0, max(1, ck - n // 2), 96):
            r_, c_ = min(r, rk - n), min(c, ck - n)
            if r_ < 0 or c_ < 0 or m[r_:r_ + n, c_:c_ + n].mean() < .5: continue
            k = hi._skift(L[r_:r_ + n, c_:c_ + n], Cb[50 + r_:50 + r_ + n, 50 + c_:50 + c_ + n], 48)
            if k and k[2] > .22: P.append((r_ + n / 2, c_ + n / 2, k[0] - o[0], k[1] - o[1], k[2]))
    if len(P) < 3: print(f'{navn}: kun {len(P)} felter passer, bruges ikke', flush=True); np.savez(f, r0=0, c0=0, z=np.zeros((1, 1), np.float16), m=np.zeros((1, 1), bool)); return f
    P = np.array(P); med = np.median(P[:, 2:4], 0); P = P[np.hypot(*(P[:, 2:4] - med).T) < 20]
    gr, gc = np.arange(0, rk + 32, 32.), np.arange(0, ck + 32, 32.); d2 = (gr[:, None, None] - P[:, 0]) ** 2 + (gc[None, :, None] - P[:, 1]) ** 2; w = np.exp(-d2 / (2 * 110 ** 2)) * P[:, 4] ** 2 + 1e-9; fy, fx = (w * P[:, 2]).sum(-1) / w.sum(-1) * 6, (w * P[:, 3]).sum(-1) / w.sum(-1) * 6
    ud = np.empty((r1 - r0, c1 - c0), np.float32); cc = np.arange(c1 - c0) + .5
    for k in range(0, r1 - r0, 512):
        rr = np.arange(k, min(k + 512, r1 - r0)) + .5; g = np.meshgrid(rr / (32 * n6), cc / (32 * n6), indexing='ij'); dy, dx = nd.map_coordinates(fy, g, order=1, mode='nearest'), nd.map_coordinates(fx, g, order=1, mode='nearest')
        ud[k:k + 512] = nd.map_coordinates(a, [((Y - (r0 + rr[:, None]) * P2 + dy) - t[2]) / t[3] - .5, (X + (c0 + cc[None]) * P2 - dx - t[0]) / t[1] - .5], order=1, cval=0)
    del a; m = nd.binary_erosion(ud > 1, iterations=8); n4 = lambda q: q[:q.shape[0] // 4 * 4, :q.shape[1] // 4 * 4].reshape(q.shape[0] // 4, 4, -1, 4).mean((1, 3)); stor = lambda q: np.pad(np.repeat(np.repeat(q, 4, 0), 4, 1), ((0, ud.shape[0] % 4), (0, ud.shape[1] % 4)), mode='edge')
    mi = stor(hi._jævn(n4(ud), n4(m.astype(np.float32)) > .99, 40 / P2)); I = np.where(m, np.clip(ud / np.maximum(mi, 1) - 1, -.45, .45), 0).astype(np.float32); del mi
    ret, inc = hi.sol(D, navn, S_['bredde'], S_['mappe'])
    # En side, der fik lidt lys i fotoet, skifter mere i lys for den samme lille hældning. Derfor ganges med, hvor meget lys den store flade fik
    N_, _, V, _ = OMR[STED][0]; H = np.load(f'{D}/{STED}_g.npy', mmap_mode='r'); h0, h1 = int((N_ * Km - Y + r0 * P2) / PX), int((X + c0 * P2 - V * Km) / PX); h = G(np.asarray(H[h0:h0 + (r1 - r0) // n20 + 4, h1:h1 + (c1 - c0) // n20 + 4]), 4); gy, gx = np.gradient(h, PX); gx /= math.cos(math.radians(S_['bredde'])); gy = -gy; ns = (math.cos(inc) - math.sin(inc) * (gx * math.sin(ret) + gy * math.cos(ret))) / np.sqrt(1 + gx * gx + gy * gy)
    g = np.clip(ns / math.cos(inc), .2, 1.4).astype(np.float32); I *= nd.zoom(g, n20, order=1)[:I.shape[0], :I.shape[1]]; z = _til_højde(I, ret, .9 * math.tan(inc), P2, S_['L'])
    print(f'{navn}: {len(P)} felter, flyttet {med[0] * 6:.0f} og {med[1] * 6:.0f} m (spredning {P[:, 2].std() * 6:.0f} og {P[:, 3].std() * 6:.0f}), højde {z[m][::97].std():.2f} m', flush=True)
    np.savez(f + '.tmp.npz', r0=r0, c0=c0, m=m, z=z.astype(np.float16)); os.replace(f + '.tmp.npz', f); return f


def fine_hældninger(D):
    """HiRISE i 0,5 m langs banen som hældninger mod øst og nord (r og g som i fotoform, 128 = flad). De er for små til nettet og bruges kun til lyset. Returnerer filen og dens plads (vest, nord, bredde, højde i km)."""
    from PIL import Image
    f, før = D + '/sidefin_form.png', next(k for k, v in STEDER.items() if v is S_); vælg('sidefin'); plads = (HJØRNE[1] / 1000, HJØRNE[0] / 1000, MC * P2 / 1000, MR * P2 / 1000)
    if not os.path.exists(f):
        z = np.load(form(D, NAVNE[0])); m, h = z['m'], z['z']; r, c = [int(z[k]) - round(v / P2) for k, v in zip(('r0', 'c0'), S_['flyt'])]; ud = np.full((MR, MC, 3), 128, np.uint8); rng = np.random.default_rng(3); a = nd.distance_transform_edt(np.pad(m[::16, ::16], 1))[1:-1, 1:-1] / 6; i0, j0 = max(0, -r), max(0, -c); cx = math.cos(math.radians(S_['bredde'])); n = min(h.shape[1] - j0, MC - c - j0); x = np.arange(j0, j0 + n); w_ = np.clip(a, 0, 1).astype(np.float32)[:, np.clip(x // 16, 0, a.shape[1] - 1)]
        for k in range(i0, min(h.shape[0], MR - r), 1024):
            e = min(k + 1024, h.shape[0], MR - r); q = h[max(0, k - 1):e + 1, j0:j0 + n].astype(np.float32); gy, gx = np.gradient(q, P2); s = slice(k - max(0, k - 1), k - max(0, k - 1) + e - k); w = w_[np.clip(np.arange(k, e) // 16, 0, len(w_) - 1)]
            for i, g in enumerate((gx[s] / cx, -gy[s])): ud[r + k:r + e, c + j0:c + j0 + n, i] = np.clip((g * w / 1.2 + .5) * 255 + rng.random(w.shape, np.float32), 0, 255)
            if k == i0 + 8192: print(f'fine hældninger: i snit {np.degrees(np.arctan(np.hypot(gx, gy).mean())):.1f} grader', flush=True)
        ud[[0, -1]] = 128; ud[:, [0, -1]] = 128; Image.fromarray(ud).save(f + '.tmp', 'PNG', compress_level=1); os.replace(f + '.tmp', f)
    vælg(før); return f, plads


def ctx_højde(D):
    """Former under 120 m fra CTX-fotoet (6 m), som højder. Til de steder, HiRISE ikke dækker. Solens retning er fundet af fotoform i dataskriptet."""
    from PIL import Image
    f = f'{D}/{STED}_ctxz.npy'
    if os.path.exists(f): return f
    Image.MAX_IMAGE_PIXELS = None
    if S_.get('glat'): return ctx_efter_hirise(D, f)
    q = np.asarray(Image.open(f'{D}/foto_form_{STED}.png'))[..., :2]; n = q.shape[0]
    import scipy.fft as sf
    kx, ky = np.fft.rfftfreq(n, 6.)[None].astype(np.float32) * 2 * np.pi, np.fft.fftfreq(n, 6.)[:, None].astype(np.float32) * 2 * np.pi; W = np.zeros((n, n // 2 + 1), np.complex64)
    for i, a in enumerate((kx, -ky)): g = (q[..., i].astype(np.float32) / 255 - .5) * 1.2; g -= g.mean(); W += sf.rfft2(g, workers=4) * (-1j * a)  # fra hældninger tilbage til højder
    np.save(f, sf.irfft2(W / np.maximum(kx * kx + ky * ky, 1e-9), (n, n), workers=4).astype(np.float16)); return f


def ctx_efter_hirise(D, f):
    """Som ctx_højde, men op til L m, og hvor Solen stod i CTX-fotoet, og hvor stærkt det viser en skråning, er målt ved at sammenligne med formerne fra HiRISE. Så er landet lige så ru uden for strimlen."""
    from PIL import Image
    z = np.load(kort(D), mmap_mode='r'); w = np.load(f"{D}/{S_['fil']}_w.npy"); I = np.clip(np.asarray(Image.open(f'{D}/foto_{STED}.png')).astype(np.float32) / 127.5 - 1, -.35, .35); n = round(6 / P2); r, c = MR // n, MC // n; Z = np.empty((r, c), np.float32)
    for i in range(r): Z[i] = np.asarray(z[i * n:(i + 1) * n, :c * n]).astype(np.float32).reshape(n, c, n).mean((0, 2))
    b0, l0 = OMR[STED][3]; fn, fv = S_['flyt']; i, j = (np.arange(r) + .5) * 6, (np.arange(c) + .5) * 6; J = nd.map_coordinates(I, np.meshgrid((b0 * Km - HJØRNE[0] + i + fn) / 6 + 8191.5, (HJØRNE[1] + j - l0 * Km + fv) / 6 + 8191.5, indexing='ij'), order=1)
    m = nd.binary_erosion(np.asarray(w)[np.ix_(np.clip((i / P2 / 4).astype(int), 0, w.shape[0] - 1), np.clip((j / P2 / 4).astype(int), 0, w.shape[1] - 1))] > 250, iterations=12); bånd = lambda q: G(q, 1.5) - G(q, 9); gy, gx = np.gradient(bånd(Z), 6.); J = bånd(J); k = m & (np.abs(J) < .25) & (np.hypot(gx, gy) < .4)
    A = np.stack([gx[k], -gy[k]], 1); q = np.linalg.lstsq(A, J[k], rcond=None)[0]; v = float(np.corrcoef(A @ q, J[k])[0, 1]); ret, styrke = math.atan2(-q[0], -q[1]), float(np.hypot(*q)); print(f'{STED}: CTX-fotoet mod HiRISE: Solen i kompas {math.degrees(ret) % 360:.0f}, styrke {styrke:.2f}, r = {v:.2f}', flush=True); del J, gx, gy, A, k
    I -= I.mean(); I = _til_højde(I, ret, styrke, 6., S_['L'], .8); q = nd.map_coordinates(I, np.meshgrid((b0 * Km - HJØRNE[0] + i + fn) / 6 + 8191.5, (HJØRNE[1] + j - l0 * Km + fv) / 6 + 8191.5, indexing='ij'), order=1)
    stort = lambda q: np.gradient(G(q, 4) - G(q, 8), 6., axis=1)[m].std(); v = float(np.clip(stort(Z) / stort(q), 1, 1.6)); print(f'  formerne på 125-250 m er ganget med {v:.2f}, så de er lige så høje som i HiRISE', flush=True); np.save(f, (I * v).astype(np.float16)); return f


def kort(D):
    """HiRISE-højderne lagt sammen (skraent_z.npy, m) og hvor de dækker (skraent_w.npy, 0-255, hvert 4. punkt)."""
    f = f"{D}/{S_['fil']}_z.npy"
    if os.path.exists(f): return f
    with cf.ProcessPoolExecutor(2 if P2 > 1 else 1) as ex: F = list(ex.map(form, [D] * len(NAVNE), NAVNE))
    S, W = np.zeros((MR, MC), np.float32), np.zeros((MR, MC), np.float32)
    for g in F:
        z = np.load(g); m = z['m']; r, c = [int(z[k]) - round(v / P2) for k, v in zip(('r0', 'c0'), S_.get('flyt', (0, 0)))]
        if m.size < 9: continue
        assert min(r, c) >= 0
        u = (slice(r, r + m.shape[0]), slice(c, c + m.shape[1])); e = nd.distance_transform_edt(np.pad(m[::8, ::8], 1))[1:-1, 1:-1] * 8; e = np.clip(np.repeat(np.repeat(e, 8, 0), 8, 1)[:m.shape[0], :m.shape[1]] / 100, 0, 1).astype(np.float32); e = e * e * (3 - 2 * e) * m; fri = np.clip(1 - W[u], 0, 1) * e; W[u] += fri; S[u] += z['z'].astype(np.float32) * fri
    np.save(f"{D}/{S_['fil']}_w.npy", (np.clip(W[2::4, 2::4], 0, 1) * 255).astype(np.uint8)); np.save(f, S.astype(np.float16)); print(f'HiRISE dækker {(W[::9, ::9] > .5).mean():.0%} af {MR * P2 / 1000:.0f} × {MC * P2 / 1000 * math.cos(math.radians(S_["bredde"])):.0f} km', flush=True); return f


# ---------- Nettet ----------
@njit(parallel=True, fastmath=True)
def _vægt(h, sb, cb, sl, cl, sb0, cb0, cam, cf_, pix, åb):
    """Hvad en pixel svarer til (1 / km) i hvert punkt, set fra det kamera, der er nærmest og ser derhen (som i trekanter() i olympus_film_blender.py)."""
    n = h.shape[0]; v = np.empty_like(h)
    for i in prange(n):
        for j in range(n):
            r = R + h[i, j]; a = cb[i] * cl[j]; x = cb[i] * sl[j] * r; y = (sb[i] * cb0 - a * sb0) * r; z = (a * cb0 + sb[i] * sb0) * r - R; m = 0.
            for k in range(len(cam)):
                dx, dy, dz = x - cam[k, 0], y - cam[k, 1], z - cam[k, 2]; d = math.sqrt(dx * dx + dy * dy + dz * dz) + .02; c = (dx * cf_[k, 0] + dy * cf_[k, 1] + dz * cf_[k, 2]) / d; m = max(m, (1. if c > åb else .35 if c > åb - .25 else .12) / (d * pix))
            v[i, j] = m
    return v


def net(ko, ra, alle, pix, grænse, åb, hul=None, ned=None, skørt=0.):
    """Trekanter til et felt (RTIN). hul: (nord, syd, vest, øst) i grader, som et finere felt dækker. ned: hvor meget feltet sænkes (km), hvor et finere ligger over."""
    h = ko.h / np.float32(1000); g = h.shape[0] - 1; i = np.arange(g + 1); b, l = ko.grader(i, i); fb, fl = np.radians(b), np.radians(l) - ra.l0
    v = _vægt(h, np.sin(fb), np.cos(fb), np.sin(fl), np.cos(fl), math.sin(ra.b0), math.cos(ra.b0), np.array([c[0] for c in alle]), np.array([c[1] for c in alle]), pix, åb)
    if hul:  # under det finere felt er det nok med få trekanter, og i kanten sænkes det, så det fine ligger øverst
        N, S, V, O = hul; u = np.minimum(np.minimum(N - b, b - S)[:, None], np.minimum(l - V, O - l)[None]) * K / ko.px; v *= np.where(u > 16, .01, 1).astype(np.float32); h = h - (np.clip((u - 2) / 10, 0, 1) * ned).astype(np.float32)  # så langt ned, at heller ikke store trekanter når op
    if skørt: h = h.copy(); h[[0, -1]] -= skørt; h[1:-1, [0, -1]] -= skørt  # den yderste række bøjes ned under det grovere felt. Ellers kan man se ind under kanten som en tynd, mørk streg
    t = rtin(h, v, grænse); del v; ids, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3); rr, cc = ids // (g + 1), ids % (g + 1)
    P = np.stack(ra.p(b[rr], l[cc], h[rr, cc].astype(float)), 1); q = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]])[:, 2] < 0; t[q] = t[q][:, [0, 2, 1]]; return P, t, b[rr], l[cc]


# ---------- TILFØJET: det, der er for småt til at kunne måles (jorden er dækket af støv og næsten glat i fotoene) ----------
@njit(parallel=True, fastmath=True)
def _ru(H, st, x0, y0, d, cx, top=40., trin=True, sy=1.):
    """Ujævn jord under 40 m og klippetrin (ca. 7 og 18 m høje) i pletter på de stejle sider. st: hvor stejlt der er (0 til 1)."""
    for i in prange(H.shape[0]):
        y = (y0 - i * d) * sy
        for j in range(H.shape[1]):
            x = (x0 + j * d) * cx; s = st[i, j]; a = 0.; l = top; k = 0
            while l > d * 2.2: a += min(1., l / (d * 2.2) - 1) * .013 * l ** .85 * _støj(x / l + 7.1 * k, y / l - 3.7 * k, k) * (1 + 2.2 * s); l *= .5; k += 1
            z = H[i, j]; u = min(max((_støj(x / 420, y / 420, 51) + .6 * _støj(x / 130, y / 130, 52) + .12) / .35, 0.), 1.); g = u * u * (3 - 2 * u) * min(max((s - .45) / .35, 0.), 1.) * trin
            if g > .01:  # skæve og brudte, ellers ligner de et fingeraftryk
                q = z + 26 * _støj(x / 190, y / 190, 41) + 11 * _støj(x / 52, y / 52, 42) + 4 * _støj(x / 15, y / 15, 43); g *= min(max(_støj(x / 75, y / 75, 46) * 2.6 + .2, 0.), 1.); a += g * .6 * (_trin(q, 21., .4) - q) + g * 2.2 * (.5 - abs(_støj(x / 27, y / 27, 44)))
            H[i, j] = z + a


@njit(fastmath=True)
def _stempel(H, st, x0, y0, d, cx, P, krater):
    """Små kratere (skål og kant) på det flade og blokke på skråningerne. P: x, y (m), bredde, et tilfældigt tal."""
    n = H.shape[0]; antal = 0
    for q in range(len(P)):
        D = P[q, 2]; i0 = (y0 - P[q, 1]) / d; j0 = (P[q, 0] - x0) / d
        if not (2 < i0 < n - 3 and 2 < j0 < n - 3) or D < 2.1 * d: continue
        s = st[int(i0), int(j0)]; r = D / 2; ud = 1.9 * r if krater else r * 1.05
        if krater and s > .12: continue
        if not krater and P[q, 3] > (.02 + .9 * max(0., 1 - abs(s - .42) / .34)) * min(max(.35 + 1.5 * _støj(P[q, 0] * cx / 260, P[q, 1] / 260, 61), 0.), 1.): continue
        a = ud / d; b = a / cx; dyb = D * (.07 + .12 * P[q, 3] ** 2); antal += 1
        for i in range(max(0, int(i0 - a)), min(n, int(i0 + a) + 2)):
            for j in range(max(0, int(j0 - b)), min(n, int(j0 + b) + 2)):
                t = math.sqrt(((i - i0) * d) ** 2 + ((j - j0) * d * cx) ** 2) / r
                if krater: H[i, j] += -dyb * (1 - t * t) + .22 * dyb if t < 1 else .22 * dyb * ((1.9 - t) / .9) ** 2 if t < 1.9 else 0.
                elif t < 1.05: H[i, j] += .62 * D * min(1., 2.1 * max(0., 1.05 - t)) * (.75 + .5 * P[q, 3])
    return antal


@njit(fastmath=True)
def _vælg(H, st, x0, y0, d, cx, P):
    """De samme pladser til blokke som i _stempel, men som en liste med højden (m) i stedet for en bule i feltet."""
    n = H.shape[0]; z = np.full(len(P), np.nan)
    for q in range(len(P)):
        i, j = (y0 - P[q, 1]) / d - .5, (P[q, 0] - x0) / d - .5
        if not (3 < i < n - 4 and 3 < j < n - 4): continue
        a, b = int(i), int(j); u, v = i - a, j - b
        if P[q, 3] > (.02 + .9 * max(0., 1 - abs(st[a, b] - .42) / .34)) * min(max(.35 + 1.5 * _støj(P[q, 0] * cx / 260, P[q, 1] / 260, 61), 0.), 1.): continue
        z[q] = (H[a, b] * (1 - v) + H[a, b + 1] * v) * (1 - u) + (H[a + 1, b] * (1 - v) + H[a + 1, b + 1] * v) * u
    return z


def pynt(D, H, jævn, x0, y0, px, sten=None, dæk=None):
    """Lægger det tilføjede på et felt. Det samme sted får det samme i alle felter. sten: en liste, som blokkene lægges i, så de kan blive til rigtige sten (ellers er de buler i feltet)."""
    cx = math.cos(math.radians(S_['bredde'])); q = max(1, round(8 / px)); a = G(jævn[::q, ::q], 3); gy, gx = np.gradient(a, px * q); w = np.hypot(gx / cx, gy); st = np.clip((w - .18) / .5, 0, 1).astype(np.float32); st = np.repeat(np.repeat(st, q, 0), q, 1)[:len(H), :len(H)]; H = H.astype(np.float32)
    _ru(H, st, x0, y0, px, cx, S_['ru'], S_['pynt'])
    if not S_['pynt']:
        if dæk is not None: A = np.zeros_like(H); _ru(A, st, x0, y0, px, cx, 80., False, .5); H += A * S_['ru_ude'] * (1 - dæk)  # uden for HiRISE: lige så ru som målt i strimlen ved siden af, og trukket lidt ud langs strømmene
        return H
    rng = np.random.default_rng(23); X0, Y0, B = -136.62 * Km, 23.95 * Km, 62000.
    for krater, n, mi, ma, p in ((True, 130000, 8., 160., 2.1), (False, 5000000, 4., 16., 2.9)):  # antal(> D) falder som D^-p
        u = rng.random((n, 4)); P = np.column_stack([X0 - 9000 + u[:, 0] * B, Y0 - u[:, 1] * B, np.minimum(mi * (1 - u[:, 2]) ** (-1 / p), ma), u[:, 3]])
        if sten is not None and not krater: z = _vælg(H, st, x0, y0, px, cx, P); m = np.isfinite(z); sten.append(np.column_stack([P[m, :3], z[m]])); continue
        k = _stempel(H, st, x0, y0, px, cx, P, krater); print(f'  {px:.0f} m: {k} {"kratere" if krater else "blokke"}', flush=True)
    return H


def rens(D, f):
    """Retter fejl i CTX-kortet på de glatte, støvede sider: huller og pukler på 70-440 m, som fotoet ikke viser. De fyldes ud fra kanten. Kun om HiRISE-området."""
    if STED != 'nord': return f
    from PIL import Image
    from scipy.interpolate import griddata
    fil = D + '/fint_nord_rens.npy'
    if not os.path.exists(fil):
        Image.MAX_IMAGE_PIXELS = None; h = f.h.copy(); r0, r1, c0, c1 = 2600, 5900, 2700, 5500; u = h[r0:r1, c0:c1]; d = u - nd.median_filter(u[::2, ::2], size=17).repeat(2, 0).repeat(2, 1)[:u.shape[0], :u.shape[1]]; M, n = nd.label(nd.binary_dilation(nd.binary_opening(np.abs(d) > 60), iterations=3)); I = np.asarray(Image.open(f'{D}/foto_nord.png')); b0, l0 = OMR['nord'][3]; k, e = math.radians(265), math.radians(42); ret = 0
        for i, o in enumerate(nd.find_objects(M)):
            a, b = [slice(max(0, q.start - 14), q.stop + 14) for q in o]; q = u[a, b]; m = M[a, b] == i + 1; gy, gx = np.gradient(nd.gaussian_filter(q, 1.5), PX); L = -gx * math.sin(k) * math.cos(e) + gy * math.cos(k) * math.cos(e); yy, xx = f.y0 * 1000 - (r0 + np.arange(a.start, a.start + q.shape[0]) + .5) * PX, f.x0 * 1000 + (c0 + np.arange(b.start, b.start + q.shape[1]) + .5) * PX
            y, x = np.clip(((b0 * Km - yy) / 6 + 8192).astype(int), 2, 16380), np.clip(((xx - l0 * Km) / 6 + 8192).astype(int), 2, 16380); J = nd.gaussian_filter(nd.uniform_filter(I[y[0] - 2:y[-1] + 3, x[0] - 2:x[-1] + 3].astype(np.float32), 3)[np.ix_(y - y[0] + 2, x - x[0] + 2)], 1); w = nd.binary_dilation(m, iterations=5); v = float(np.corrcoef(L[w], J[w])[0, 1]) if J[w].std() > .3 else 0.
            if v > .42: continue  # fotoet viser den samme form: en rigtig bakke
            ring = nd.binary_dilation(w, iterations=3) & ~w; p = np.argwhere(ring); z = griddata(p, q[ring], np.argwhere(w), 'linear'); z = np.where(np.isfinite(z), z, q[ring].mean()); q2 = q.copy(); q2[w] = z; q2 = np.where(w, nd.gaussian_filter(q2, 2), q2); u[a, b] = q2; ret += 1
        print(f'{ret} af {n} pukler og huller i CTX-kortet er glattet væk', flush=True); np.save(fil, h)
    f.h = np.load(fil); return f


def felt(D, f, midt, px, n=8193, sten=None):
    """Et felt med px m mellem punkterne: CTX-højderne (blødt imellem) og formerne fra fotoene oven på."""
    x0, y0 = round((midt[1] * Km - (n - 1) / 2 * px) / px) * px, round((midt[0] * Km + (n - 1) / 2 * px) / px) * px; yy, xx = y0 - (np.arange(n) + .5) * px, x0 + (np.arange(n) + .5) * px
    r, c = (f.y0 * 1000 - yy) / PX - .5, (xx - f.x0 * 1000) / PX - .5; a, b = int(r[0]) - 4, int(c[0]) - 4; h = RectBivariateSpline(np.arange(a, int(r[-1]) + 6), np.arange(b, int(c[-1]) + 6), f.h[a:int(r[-1]) + 6, b:int(c[-1]) + 6], kx=3, ky=3, s=0)(r, c).astype(np.float32)
    def slå(a, r, c, glat=0.):  # et kort slået op i hele nettet, 1024 rækker ad gangen
        r0, r1, c0, c1 = max(0, int(r[0]) - 3), min(a.shape[0], int(r[-1]) + 4), max(0, int(c[0]) - 3), min(a.shape[1], int(c[-1]) + 4); ud = np.zeros((n, n), np.float32)
        if r1 - r0 < 9 or c1 - c0 < 9: return ud
        q = np.asarray(a[r0:r1, c0:c1]).astype(np.float32); q = nd.gaussian_filter(q, glat) if glat else q
        def del_(k): ud[k:k + 1024] = nd.map_coordinates(q, np.meshgrid(r[k:k + 1024] - r0, c - c0, indexing='ij'), order=1, cval=0)
        with cf.ThreadPoolExecutor(4) as ex: list(ex.map(del_, range(0, n, 1024)))
        return ud
    b0, l0 = OMR[STED][3]; fn, fv = S_.get('flyt', (0, 0)); z = slå(np.load(ctx_højde(D), mmap_mode='r'), (b0 * Km - yy + fn) / 6 + 8191.5, (xx - l0 * Km + fv) / 6 + 8191.5)
    if os.path.exists(f"{D}/{S_['fil']}_z.npy"):
        rh, ch = (HJØRNE[0] - yy) / P2 - .5, (xx - HJØRNE[1]) / P2 - .5; w = slå(np.load(f"{D}/{S_['fil']}_w.npy"), (rh + .5) / 4 - .5, (ch + .5) / 4 - .5) / 255; z = z * (1 - w) + slå(np.load(f"{D}/{S_['fil']}_z.npy", mmap_mode='r'), rh, ch, .5 * px / P2 if px > P2 else 0)
        if S_.get('glat'): h = G(h, S_['L'] / (2 * math.pi) * math.sqrt(2) / px)
    return Kort(pynt(D, h + z, h, x0, y0, px, sten, w if S_.get('glat') else None), x0 / 1000, y0 / 1000, px / 1000)


# ---------- Scenen ----------
class Skrænt:
    """kam: [(bredde, længde, km over nulpunktet eller ('over', km over jorden), kompas, vinkel, krængning)]. felter: [(midt, m mellem punkterne)], det fineste først."""
    def __init__(s, D, kam, B, H, samples, felter=(), fov=66, sol=None, tau=None, grænse=.55, kun=None, blød=True, lukker=.17, sten=False, fint=False):
        import bpy
        import lav_olympus_film as lf, olympus_film_blender as bl, olympus_film_data as da
        s.bpy, s.bl, s.D, s.B, s.H, s.t0, s.lukker = bpy, bl, D, B, H, time.time(), lukker; S = lf.SCENER[STED]; fil = lambda x: os.path.join(D, x); y, f = lf.ydre(D), lf.fint(D, STED, *S['midt']); s.fin = rens(D, f); s.ramme = ra = Ramme(*S['midt'])
        k, v = map(math.radians, sol or S['sol']); s.sol = np.array([math.sin(k) * math.cos(v), math.cos(k) * math.cos(v), math.sin(v)]); s.luft = Luft(tau=tau or S['tau']); s.skygge = Skygge(ra, y.slå, s.sol); s.kam = []; s.fri = []; s.lufte = None
        for b, l, h, *v in kam:
            g = float(f.slå(b, l)); h = g + h[1] if isinstance(h, tuple) else h; s.kam.append((np.array(ra.p(b, l, h)), kamera_akser(*v[:3]), fov)); s.fri.append(h - g)
        s.ur(f'over jorden: {min(s.fri):.2f}-{max(s.fri):.2f} km'); s.sc = sc = bl.ryd(); pix = math.radians(fov) / B; åb = math.cos(math.radians(fov) * .62); brug = [s.kam[i] for i in kun] if kun else s.kam; alle = [(c[0], c[1][2]) for c in brug[::max(1, len(brug) // 18)] + brug[-1:]]
        fine = fine_hældninger(D) if fint else None; løse = [] if sten else None; F = [felt(D, f, *q, sten=løse) for q in felter]; farve, *V = lf.farvekort(D); s.antal = 0; n = lf.G + 1
        if not os.path.exists(fil(f'n_fin_{STED}.exr')): bl.gem_exr(fil(f'n_fin_{STED}.exr'), bl.normalkort(f, ra, 0, 0, n)); bl.gem_exr(fil(f'n_ydre_{STED}.exr'), bl.normalkort(y, ra, 0, 0, 4097))
        ud = lambda q, e: ((q.y0 - e * q.px) / K, (q.y0 - (q.h.shape[0] - e) * q.px) / K, (q.x0 + e * q.px) / K, (q.x0 + (q.h.shape[1] - e) * q.px) / K); rk = [*F, f, y]; navne = [f'felt{i}' for i in range(len(F))] + ['fin', 'ydre']
        for i, (q, navn) in enumerate(zip(rk, navne)):
            hul = ud(rk[i - 1], 1) if i else None
            if navn.startswith('felt'): bl.gem_exr(fil(f'n_{navn}.exr'), bl.normalkort(q, ra, 0, 0, q.h.shape[0]))
            P, t, b, l = net(q, ra, alle, pix, FIN if navn.startswith('felt') else grænse, åb, hul, .6, .004 if navn.startswith('felt') else 0.); N = q.h.shape[0] * q.px
            m = s.materiale(navn, fil(f'n_{navn}.exr' if navn.startswith('felt') else f'n_{navn}_{STED}.exr'), da.fotoform(D, STED) if navn == 'fin' else fine[0] if fint and navn == 'felt0' else None, farve)
            o = bl.læg_net(navn, P, t, np.stack([(l * K - q.x0) / N, 1 - (q.y0 - b * K) / N], 1), m); s.antal += len(t); bl.ekstra_uv(o, 'farve', np.stack([(l - V[0]) / V[1], 1 - (V[2] - b) / V[3]], 1), t)
            if fint and navn == 'felt0': x, y_, bb, hh = fine[1]; bl.ekstra_uv(o, 'foto', np.stack([(l * K - x) / bb, 1 - (y_ - b * K) / hh], 1), t)
            if navn == 'fin': c = S['foto']; bl.ekstra_uv(o, 'foto', np.stack([((l - c[1]) * K + lf.FOTO / 2) / lf.FOTO, 1 - ((c[0] - b) * K + lf.FOTO / 2) / lf.FOTO], 1), t)
            s.ur(f'{navn}: {len(t) / 1e6:.2f} mio. trekanter'); del P, t, b, l
        s.F = F
        if sten: s.læg_blokke(løse, farve, V, pix)
        for q in F: q.h = q.h[:1, :1].copy()  # hukommelsen skal bruges til Blender
        h = s.himmel(); bl.gem_exr(fil('himmel_n.exr'), np.concatenate([h, np.ones_like(h[..., :1])], -1).astype(np.float32)); bl.lys(sc, s.sol, fil('himmel_n.exr'))
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = B, H, 100; sc.render.compositor_device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = sc.cycles.diffuse_bounces = 2; sc.render.use_persistent_data = True
        for i, (p, ak, fo) in enumerate(s.kam):  # kameraet som en bevægelse, så Blender kan regne sløringen
            bl.sæt_kamera(sc, p, ak, fo, .01, 5000); c = sc.camera; c.rotation_mode = 'QUATERNION'; M4 = c.matrix_world.copy(); q = M4.to_quaternion(); q = -q if i and q.dot(sidst) < 0 else q; sidst = q.copy(); c.location, c.rotation_quaternion = M4.to_translation(), q; c.keyframe_insert('location', frame=i); c.keyframe_insert('rotation_quaternion', frame=i)
        sc.render.use_motion_blur = blød; sc.render.motion_blur_shutter = lukker
        for o in bpy.data.objects:
            if o.type == 'MESH': o.cycles.use_motion_blur = False
        s.pasmappe = fil(f'pas_n{os.getpid()}'); os.makedirs(s.pasmappe, exist_ok=True); s.fil = bl.pas(sc, s.pasmappe + '/'); s.ur(f'klar: {s.antal / 1e6:.2f} mio. trekanter')

    def læg_blokke(s, løse, farve, V, pix, frø=31):
        """Blokkene som rigtige sten med formerne fra prøve 2, delvis begravet. Set fra 130 m ligner bulerne i feltet ellers kegler af ler."""
        import olympus_film_stenform as sf
        from PIL import Image
        from scipy.spatial import cKDTree
        from olympus_film_kant import punktsky
        bpy, bl, rng = s.bpy, s.bl, np.random.default_rng(frø); a = løse[0]
        for q, fin in zip(løse[1:], s.F):  # det grove felts blokke kun uden for det fine
            k = fin.px * 1000; N = fin.h.shape[0] * k; x, y = q[:, 0] - fin.x0 * 1000, fin.y0 * 1000 - q[:, 1]; a = np.concatenate([a, q[~((x > 3.5 * k) & (x < N - 4.5 * k) & (y > 3.5 * k) & (y < N - 4.5 * k))]])
        p = np.stack(s.ramme.p(a[:, 1] / Km, a[:, 0] / Km, a[:, 3] / 1000), 1); D = a[:, 2] / 1000; af = cKDTree(np.array([c[0] for c in s.kam])).query(p)[0]; ok = D / af > pix; p, D = p[ok], D[ok]; n = len(D)
        w = np.asarray(Image.open(farve)).astype(float); i, j = [np.clip(((v) * m).astype(int), 0, m - 1) for v, m in (((V[2] - a[ok, 1] / Km) / V[3], w.shape[0]), ((a[ok, 0] / Km - V[0]) / V[1], w.shape[1]))]; w = w[i, j, :3] / 127.5
        m = bpy.data.materials.new('blokke'); m.use_nodes = True; no = m.node_tree.nodes; no.clear(); L = m.node_tree.links.new; ny = lambda k: no.new('ShaderNode' + k)
        ud, d, g, sx, ra_, mi, at, ga = ny('OutputMaterial'), ny('BsdfDiffuse'), ny('NewGeometry'), ny('SeparateXYZ'), ny('MapRange'), ny('Mix'), ny('Attribute'), ny('VectorMath'); ra_.interpolation_type = 'SMOOTHSTEP'; ra_.inputs[1].default_value, ra_.inputs[2].default_value = .55, .95; mi.data_type = 'RGBA'; at.attribute_type = 'INSTANCER'; at.attribute_name = 'farve'; ga.operation = 'MULTIPLY'; d.inputs['Roughness'].default_value = .45
        mi.inputs[6].default_value, mi.inputs[7].default_value = (.25, .132, .080, 1), (.42, .232, .128, 1)  # sten på siderne og støv oven på, de samme farver som jorden
        L(g.outputs['Normal'], sx.inputs[0]); L(sx.outputs[2], ra_.inputs[0]); L(ra_.outputs[0], mi.inputs[0]); L(mi.outputs[2], ga.inputs[0]); L(at.outputs['Vector'], ga.inputs[1]); L(ga.outputs[0], d.inputs['Color']); L(d.outputs[0], ud.inputs[0]); bl.afstand_ud(m)
        former, pkt = [], []
        for i, f in enumerate(sf.alle(s.D)): z = np.load(f); o = bl.læg_net(f'form{i}', z['p'], z['t'], np.zeros((len(z['p']), 2)), m); former.append(o.data); pkt.append(z['p'][::97]); bpy.data.objects.remove(o)
        form = rng.integers(len(former), size=n); tilt = .15 * rng.normal(size=(n, 2)); drej = rng.random(n) * 6.283; R3 = np.stack([-np.sin(tilt[:, 1]), np.cos(tilt[:, 1]) * np.sin(tilt[:, 0]), np.cos(tilt[:, 1]) * np.cos(tilt[:, 0])], 1); lav, hø = np.empty(n), np.empty(n)
        for i, q in enumerate(pkt): k = np.flatnonzero(form == i); v = R3[k] @ q.T; lav[k], hø[k] = v.min(1) * D[k], np.ptp(v, 1) * D[k]
        p[:, 2] -= lav + hø * (.16 + .28 * rng.random(n)); punktsky(bpy, former, m, p, form, np.stack([*tilt.T, drej], 1), D, w * (.85 + .35 * rng.random(n))[:, None]); s.ur(f'{n} blokke som sten, {D.min() * 1000:.0f}-{D.max() * 1000:.0f} m')

    def ur(s, hvad): print(f'{time.time() - s.t0:6.1f} s  {hvad}', flush=True)

    def himmel(s, B=512, H=256):
        ph = np.pi - 2 * np.pi * (np.arange(B) + .5) / B; th = (np.arange(H) + .5) / H * np.pi; d = np.stack([np.sin(th)[:, None] * np.cos(ph)[None], np.sin(th)[:, None] * np.sin(ph)[None], np.repeat(np.cos(th)[:, None], B, 1)], -1)
        L = s.luft.regn(s.kam[len(s.kam) // 2][0], d, np.zeros((H, B)), s.sol, s.skygge, 32)[1]; L[d[..., 2] < -.08] = 0; return L

    def materiale(s, navn, normal, foto, farve):
        return s.bl.materiale(navn, normal, foto, farve, dict(ydre=0, fin=.0012).get(navn, .0006), form=True, lag=.10 if navn != 'ydre' else 0)

    def solskær(s, c, p, ak, fov, luft):
        """Skæret om Solen som i et kamera. Uden det er den lille skive bare en grå prik på den lyse himmel. Det bliver ved, når Solen lige er gledet ud af billedet, så lyset ikke springer."""
        h, o, f = ak; z = s.sol @ f; q = s.B / 2 / math.tan(math.radians(fov) / 2)
        if z < .1: return c
        x, y = s.sol @ h / z * q + s.B / 2 - .5, -(s.sol @ o) / z * q + s.H / 2 - .5; r = .00305 * q + 1; i, j = np.ogrid[:s.H, :s.B]; m = (i - y) ** 2 + (j - x) ** 2 < r * r; fri = (s.dist[m] <= 0).mean() if m.any() else 1.
        v = np.degrees(np.arccos(np.clip(s.d @ s.sol, -1, 1))); g = luft.regn(p, s.sol[None, None], np.zeros((1, 1)), s.sol, s.skygge)[1][0, 0] * fri; return c + (SKÆR[0] * np.exp(-v / .22) + SKÆR[1] * np.exp(-v / 1.6))[..., None] * g

    def horisont(s, c, alfa):
        """Pixel, der er både land og himmel, blandet af de rene naboer. Ellers bliver horisonten til en række små prikker, fordi kun farven og ikke andelen er renset for korn."""
        k = (alfa > .004) & (alfa < .996); r = np.flatnonzero(k.any(1))
        if not len(r): return c
        u = slice(max(0, r[0] - 4), r[-1] + 5); a = alfa[u]; q = c[u]; d1, i1 = nd.distance_transform_edt(a < .996, return_indices=True); d2, i2 = nd.distance_transform_edt(a > .004, return_indices=True); m = k[u] & (d1 < 3.5) & (d2 < 3.5); v = np.clip(nd.gaussian_filter1d(a, .7, axis=1), 0, 1)[m][:, None]; q[m] = q[i1[0][m], i1[1][m]] * v + q[i2[0][m], i2[1][m]] * (1 - v); return c

    def tegn(s, i, navn='k'):
        """Billede i. Returnerer lyset, hvor der er land, og sekunderne til Cycles og luften."""
        p, ak, fov = s.kam[i]; s.sc.frame_set(i); s.fil.file_name = navn; t = time.time(); s.bpy.ops.render.render(); a = time.time() - t; t = time.time(); f = max((os.path.join(s.pasmappe, x) for x in os.listdir(s.pasmappe) if x.startswith(navn)), key=os.path.getmtime); sol, him, dy, alfa, af = s.bl.læs_pas(f); os.remove(f); d, l = stråler(ak, fov, s.B, s.H); s.d = d; luft = s.lufte[i] if s.lufte else s.luft
        c, s.dist = læg_sammen(lambda d, q: luft.regn(p, d, q, s.sol, s.skygge), d, np.where(dy > 4000, 0, dy * l), alfa, lambda T, Ts, q: T * (sol * luft.E * Ts + him), af); c = s.horisont(c, alfa); return s.solskær(c, p, ak, fov, luft), s.dist > 0, a, time.time() - t


# ---------- Banerne ----------
# Punkter: sekund, bredde, længde, højde (km), kompas, vinkel, krængning. Hvert klip har et halvt sekund ekstra i hver ende til overgangene.
# tau: støvets dybde først og sidst i klippet. Disen letter, så skrænten vokser frem af den (meget hurtigere end i virkeligheden)
# slette: højden er over jorden (glattet over ca. 1,5 km). op: højden er over nulpunktet. felter: midten og m mellem punkterne
BANER = {
    'slette': dict(sek=10, over=True, sten=True, tau=(.50, .15), felter=[((23.37, -136.25), 2), ((23.25, -136.28), 4)], P=[(0, 23.490, -136.180, .24, 196, 5, -1.5), (3.3, 23.419, -136.199, .20, 195.5, 5.5, 0), (6.7, 23.342, -136.222, .21, 195, 6.5, 1.5), (10, 23.262, -136.246, .30, 194, 8, 3)]),  # mod den rillede væg i bugten. Længere inde (23,215) står der store løse blokke i forgrunden. Det grove felt skal dække hele det fine, ellers kommer der pletter
    'op': dict(sek=10, over=False, felter=[((23.05, -136.25), 2), ((23.12, -136.28), 4)], P=[(0, 23.105, -136.40, 3.9, 99, 3, 0), (3.8, 23.085, -136.322, 4.7, 102, 1, 2), (7, 23.036, -136.240, 5.9, 117, -3, 8), (10, 22.992, -136.178, 6.55, 116, -5, 2)]),
    'side': dict(sted='side', sek=9, over=True, fint=True, lukker=.22, felter=[((19.865, -133.495), 2.3), ((19.78, -133.48), 4)], P=[(0, 20.037, -133.517, .90, 171, -12.5, 0), (3, 19.948, -133.5035, .74, 170, -12.5, 6), (6, 19.861, -133.489, .57, 169, -11, -6), (9, 19.775, -133.4765, .42, 172, -9, 0)]),  # op ad den lange side langs lavastrømmene
}
SE_FØRST = (0, 60, 120, 180, 215, 239)  # regnes før resten, så en fejl sent i klippet ses med det samme


def bane(D, navn, fps=24):
    import lav_olympus_film as lf
    b = BANER[navn]; vælg(b.get('sted', 'nord')); P = np.array(b['P'], float); t = np.arange(round(b['sek'] * fps)) / fps; q = CubicSpline(P[:, 0], P[:, 1:], bc_type='natural')(t); f = rens(D, lf.fint(D, STED, *lf.SCENER[STED]['midt']))
    if b['over']:  # følger jorden blødt
        g = f.slå(q[:, 0], q[:, 1]); v = np.hypot(np.gradient(q[:, 0]) * K, np.gradient(q[:, 1]) * K * math.cos(math.radians(S_['bredde']))); q[:, 2] += nd.gaussian_filter1d(g, 1.5 / v.mean(), mode='nearest')
    p = np.array(Ramme(*lf.SCENER[STED]['midt']).p(*q[:, :3].T)).T; v = np.linalg.norm(np.diff(p, axis=0), axis=1) * fps * 1000; fri = q[:, 2] - f.slå(q[:, 0], q[:, 1]); print(f'{navn}: {v.min():.0f}-{v.max():.0f} m/s, skifter højst {np.abs(np.diff(v)).max():.1f} m/s pr. billede, {np.linalg.norm(p[-1] - p[0]):.1f} km, {fri.min() * 1000:.0f}-{fri.max() * 1000:.0f} m over jorden', flush=True); assert fri.min() > .1; return [tuple(x) for x in q]


def eksponering(s, ud):
    """Lysstyrken målt tre steder i klippet og blødt imellem, som et kamera, der retter sig ind."""
    f = f'{ud}/e.json'; n = len(s.kam)
    if not os.path.exists(f):
        e = []
        for i in (n // 10, n // 2, n - n // 10): c, land, _, _ = s.tegn(i); e.append(.29 / float(np.percentile((c @ np.array([.2126, .7152, .0722]))[land], 75)))
        json.dump(list(np.clip(e, e[1] / 1.35, e[1] * 1.35)), open(f, 'w'))
    return np.exp(np.interp(np.arange(n), (n // 10, n // 2, n - n // 10), nd.gaussian_filter1d(np.log(json.load(open(f))), .3)))


def klip(D, navn='slette', B=1920, samples=9, kun=None, stop=None):
    """Klippet som billeder i <mappe>/skraent_<navn>. Færdige springes over, så det kan fortsætte. kun: liste med numre (stillbilleder, i <mappe>/skraent_<navn>_b<bredde>)."""
    from PIL import Image
    b = BANER[navn]; vælg(b.get('sted', 'nord')); ctx_højde(D); kort(D); k = bane(D, navn); ud = f'{D}/skraent_{navn}' + (f'_b{B}' if kun else ''); os.makedirs(ud, exist_ok=True); mangler = sorted((i for i in (kun or range(len(k))) if not os.path.exists(f'{ud}/{i:04d}.png')), key=lambda i: (i not in SE_FØRST, i)); t0 = time.time(); tid = []
    if not mangler: print('alle billeder er der'); return
    s = Skrænt(D, k, B, B * 9 // 16, samples, b['felter'], sten=b.get('sten', False), lukker=b.get('lukker', .17), fint=b.get('fint', False))
    if 'tau' in b: u = np.clip(np.arange(len(k)) / (.8 * len(k)), 0, 1); u = u * u * (3 - 2 * u); s.lufte = [Luft(tau=b['tau'][0] * (1 - v) + b['tau'][1] * v) for v in u]
    e = eksponering(s, ud); np.savez(f'{ud}/kam.npz', p=np.array([q[0] for q in s.kam]), a=np.array([q[1] for q in s.kam]), fov=s.kam[0][2])
    for i in mangler:
        if stop and time.time() - t0 > stop: break
        c, land, a, b_ = s.tegn(i); f = f'{ud}/{i:04d}.png'; Image.fromarray(færdig(c, land, e=e[i])).save(f + '.tmp', 'PNG', compress_level=2); os.replace(f + '.tmp', f); tid.append((a, b_))
        if B > 1000 and not kun: np.save(f'{ud}/{i:04d}_d.npy', s.dist.astype(np.float32))
        if kun or i % 6 == 0: s.ur(f'billede {i}: Cycles {a:.1f} s, luften {b_:.1f} s')
    if len(tid) > 1: t = np.array(tid); json.dump(dict(bredde=B, samples=samples, billeder=len(t), cycles=t[1:, 0].mean(), luft=t[1:, 1].mean()), open(f'{ud}/tid-{int(t0)}.json', 'w')); s.ur(f'{len(t)} billeder, i snit {t[1:].sum(1).mean():.1f} s')
