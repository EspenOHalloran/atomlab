# Stå på månerne (spor Måner, L3 i docs/drejebog-maaner-landing.md): lagene til at stå på Enceladus på den sydlige
# kant af revnen Damascus Sulcus, ca. 5 km fra dens ende mod Saturn.
#
# Kilderne (NASA/JPL/Space Science Institute, Cassini ISS, via USGS Astrogeology, "please cite authors"):
#   Polkortet: Enceladus_Cassini_ISS_SPole30S_100m_HPF.tif (Bland m.fl. 2018, "A new Enceladus global control network,
#   image mosaic, and updated pointing kernels"; ikke Schenk og McKinnon 2024, som er det ufiltrerede globale kort), 100 m pr. punkt, polar
#   stereografisk om sydpolen (Positive East, kuglen 252,1 km). "HPF": højpasfiltreret, så det viser formerne (lys og
#   skygge), ikke isens farve.
#   Formen: enceladus_2019pm_sps_radius.tif (Bland m.fl. 2020, ISPRS Annals), radius − 251,5 km i meter, 2,2 km pr.
#   punkt, polar stereografisk om sydpolen.
POL = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Enceladus_Cassini_ISS_SPole30S_100m_HPF.tif'
FORM = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Enceladus/enceladus_cassini_iss_shapemodel_bland_2019/ancillary/enceladus_2019pm_sps_radius.tif'
#
# Der findes ingen højdemodel af revnen i 100 m. Højderne er derfor lagt sammen af tre ting:
#   1. Det store (over ca. 5 km) fra Blands form (2,2 km pr. punkt), glattet og tonet ud mod lagenes kant, så kloden
#      (en kugle) og landskabet mødes.
#   2. Det mellemstore (100 m til ca. 3 km) fra skyggerne i polkortet (fotoklinometri). Solens retning i mosaikken ved
#      revnen er fundet ved at prøve alle retninger: Kun med Solen fra syd (ca. 195°) bliver revnen en fordybning med en
#      vold på hver side, som Cassinis målinger siger (med Solen fra nord bliver den en ryg). Højderne er gjort så store, at
#      revnen bliver ca. 500 m dyb i fotoklinometrien, før den erstattes af modellen.
#   3. Revnen selv efter målte gennemsnit (Porco m.fl. 2006): 500 m dyb, 2 km bred og en vold på ca. 100 m på hver side.
#      Midterlinjen er fundet i fotoklinometrien (det dybeste sted på tværs), og revnen bliver gradvis lavere de sidste
#      ca. 3 km mod enden.
#   Og tegnet af os: isblokke på 10-100 m (som på Cassinis skarpeste billede, NASA PIA06252, ca. 4 m pr. punkt), et glat
#   tæppe af sne imellem og alt under ca. 20 m (støj i lag 0). Programmets shader tegner sneens korn tæt på.
#
# Brug: python3 lav_enceladus.py <kilde-mappe> [ud-mappe]   (kilde-mappen får de to filer, hvis de mangler)
# Kræver numpy, scipy, Pillow og rasterio. Skriver enceladus.json, enceladus-h<k>.png (16 bit i rød og grøn som Europas
# lag) og enceladus-f<k>.jpg (isens lysstyrke, 128 = middel) og -lille-udgaver til testene. Med --kig skrives også
# prøvebilleder (skyggebillede af højderne og midterlinjen) til kilde-mappen.

import json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage

R = 252100.0  # m: den kugle, polkortet er lavet til (USGS)
# Stedet (lagenes midte): på den sydlige vold af Damascus Sulcus, ca. 5 km fra enden mod Saturn. Fundet med --kig (se
# STÅ nedenfor). C0 er midten af det område, hvor revnen søges.
C0 = (-72.5, 21.0)
AZ_SOL = 195.0  # grader: Solens retning i polkortet ved revnen (se øverst)
# Revnen (Porco m.fl. 2006): dybde, halv bredde (fra midten til kanten af fordybningen), voldenes højde og plads
DYB, HALV, VOLD_H, VOLD_S, VOLD_B = 500.0, 1000.0, 100.0, 1000.0, 450.0
KANT = 1000.0  # m fra midten: stedet står på kanten (voldens top), så man kan se ned i revnen
SPIDS = 3000.0  # m: så langt fra enden bliver revnen gradvis dybere
# Midterlinjen groft (km fra C0, øst og nord), aflæst i polkortet. Den rettes i fotoklinometrien.
GROV = [(-4, 0.2), (0, -1.2), (4, -2.6), (8, -3.0), (12, -3.2), (16, -3.4), (20, -3.5)]
# Lagene: halv bredde (m) og pixel. Lag 0 (±1 km, 2 m pr. pixel) har isblokkene og det tegnede fine, lag 1 (±4 km, 8 m),
# lag 2 (±16 km, 32 m) og lag 3 (±65 km, 128 m). Enceladus er lille: Horisonten er under 1 km væk for en, der står på
# flad is, og ca. 25 km væk 1,2 km oppe.
LAG = {0: (1024, 1024), 1: (4096, 1024), 2: (16384, 1024), 3: (65536, 1024)}
LILLE = 256
FOTO_PX = {0: 512, 1: 512, 2: 1024, 3: 1024}
STORT_UD = (35000.0, 50000.0)  # m: det store (Blands form) tones ud her, så landskabets kant møder kuglen

args = [a for a in sys.argv[1:] if not a.startswith('--')]
KIG = '--kig' in sys.argv
kilde = args[0]
ud = args[1] if len(args) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maaner-landskab')
os.makedirs(kilde, exist_ok=True)
os.makedirs(ud, exist_ok=True)
for url, navn in ((POL, 'SPole.tif'), (FORM, 'sps_radius.tif')):
    if not os.path.exists(os.path.join(kilde, navn)):
        print('henter', url, flush=True)
        urllib.request.urlretrieve(url, os.path.join(kilde, navn))

import rasterio  # noqa: E402


def læs(navn):
    with rasterio.open(os.path.join(kilde, navn)) as d:
        a = d.read(1).astype(np.float64)
        return a, d.transform, d.nodata


P, TP, _ = læs('SPole.tif')
F, TF, nF = læs('sps_radius.tif')
mF = F > -1e30
F[~mF] = 0.0
mP = P > 0


def bredde_længde(c, øst, nord):
    """Punktet øst og nord (m) fra c (grader) langs kuglen (azimutal ækvidistant: afstanden og retningen fra c), som
    landskabets net (afstand og vinkel fra stedet). Giver bredde og længde (radianer)."""
    φ0, λ0 = map(math.radians, c)
    ρ = np.hypot(øst, nord) / R
    θ = np.arctan2(øst, nord)
    φ = np.arcsin(np.sin(φ0) * np.cos(ρ) + np.cos(φ0) * np.sin(ρ) * np.cos(θ))
    λ = λ0 + np.arctan2(np.sin(θ) * np.sin(ρ) * np.cos(φ0), np.cos(ρ) - np.sin(φ0) * np.sin(φ))
    return φ, λ


def øst_nord(c, φ, λ):
    """Omvendt: bredde og længde (grader) til øst og nord (m) fra c."""
    φ0, λ0, φ, λ = map(math.radians, (*c, φ, λ))
    cc = math.sin(φ0) * math.sin(φ) + math.cos(φ0) * math.cos(φ) * math.cos(λ - λ0)
    ρ = math.acos(max(-1.0, min(1.0, cc)))
    θ = math.atan2(math.sin(λ - λ0) * math.cos(φ), math.cos(φ0) * math.sin(φ) - math.sin(φ0) * math.cos(φ) * math.cos(λ - λ0))
    return R * ρ * math.sin(θ), R * ρ * math.cos(θ)


def i_polkort(T, φ, λ, a, orden=1, m=None, Rk=R):
    # Polar stereografisk om sydpolen: x = ρ sin λ, y = ρ cos λ, ρ = 2R tan(45° + φ/2)
    r = 2 * Rk * np.tan(math.pi / 4 + φ / 2)
    x, y = r * np.sin(λ), r * np.cos(λ)
    inv = ~T
    col = inv.a * x + inv.b * y + inv.c - 0.5
    row = inv.d * x + inv.e * y + inv.f - 0.5
    v = ndimage.map_coordinates(a, [row, col], order=orden, cval=0.0)
    if m is None:
        return v
    return v, ndimage.map_coordinates(m.astype(np.float64), [row, col], order=1, cval=0.0) > 0.999


def gitter(c, half, n):
    k = (np.arange(n) + 0.5) / n * 2 * half - half
    øst, nord = np.meshgrid(k, -k)
    return øst, nord


def normaliseret(a, m, s):
    t = ndimage.gaussian_filter(np.where(m, a, 0.0), s)
    v = ndimage.gaussian_filter(m.astype(np.float64), s)
    return t / np.maximum(v, 1e-6)


def fotoklinometri(q, m, px, L=3000.0):
    """Højderne (enhed: hældning gange pixel) fra lysstyrken q (1 = middel) med Solen i AZ_SOL. Lyst = hælder mod Solen,
    så højden stiger væk fra Solen. Lagt sammen i to retninger på én gang (Fourier, som lav_isverden.py) og uden former
    over ca. L (højpas)."""
    s = np.where(m, q - 1.0, 0.0)
    n0, n1 = s.shape
    pad = 128
    sp = np.pad(s, pad, mode='constant')
    ky = np.fft.fftfreq(sp.shape[0])[:, None] * 2 * math.pi
    kx = np.fft.rfftfreq(sp.shape[1])[None, :] * 2 * math.pi
    a = math.radians(AZ_SOL + 180.0)  # væk fra Solen
    ux, uy = math.sin(a), -math.cos(a)  # (søjle, række): øst er højre, nord er op
    D = 1.0 - np.exp(-1j * (kx * ux + ky * uy))
    T = 1.0 - np.exp(-1j * (kx * uy - ky * ux))  # på tværs
    nævner = np.abs(D) ** 2 + 0.12 * np.abs(T) ** 2
    nævner[0, 0] = 1.0
    Lp = L / px
    H = np.conj(D) * np.fft.rfft2(sp) / nævner * (1.0 - np.exp(-(kx ** 2 + ky ** 2) * (Lp / 2) ** 2))
    H[0, 0] = 0.0
    return np.fft.irfft2(H, sp.shape)[pad:pad + n0, pad:pad + n1] * px


# ---------- 1. Fotoklinometri på et fint gitter om C0 (±20 km, 25 m) og et groft (±70 km, 100 m) ----------
def felt(c, half, px):
    n = int(round(2 * half / px))
    øst, nord = gitter(c, half, n)
    φ, λ = bredde_længde(c, øst, nord)
    I, g = i_polkort(TP, φ, λ, P, orden=3, m=mP)
    m = g & (I > 1)
    A = normaliseret(I, m, 1500.0 / px)
    q = np.where(m, I / np.maximum(A, 1e-6), 1.0)
    return øst, nord, φ, λ, q, m, fotoklinometri(q, m, px)


print('fotoklinometri: polkortet om', C0, flush=True)
FIN = dict(zip(('øst', 'nord', 'φ', 'λ', 'q', 'm', 'h'), felt(C0, 20000.0, 25.0)))
GROF = dict(zip(('øst', 'nord', 'φ', 'λ', 'q', 'm', 'h'), felt(C0, 70000.0, 100.0)))


def læs_gitter(G, half, px, øst, nord, navn, orden=1):
    n = G[navn].shape[0]
    col = (øst + half) / px - 0.5
    row = (half - nord) / px - 0.5
    return ndimage.map_coordinates(G[navn], [row, col], order=orden, mode='nearest')


# ---------- 2. Midterlinjen: det dybeste sted på tværs af revnen ----------
def polylinje(L):
    L = np.asarray(L, dtype=np.float64)
    d = np.hypot(*np.diff(L, axis=0).T)
    return L, np.concatenate([[0.0], np.cumsum(d)])


def punkt_på(L, t):
    L, acc = polylinje(L)
    t = np.clip(t, 0, acc[-1])
    i = np.clip(np.searchsorted(acc, t) - 1, 0, len(L) - 2)
    f = (t - acc[i]) / (acc[i + 1] - acc[i])
    p = L[i] + (L[i + 1] - L[i]) * f[..., None]
    r = (L[i + 1] - L[i]) / (acc[i + 1] - acc[i])[..., None]
    return p, r


hS = ndimage.gaussian_filter(FIN['h'], 250.0 / 25.0)
grov = np.array(GROV) * 1000.0
_, acc = polylinje(grov)
ts = np.arange(0.0, acc[-1], 250.0)
p, r = punkt_på(grov, ts)
nrm = np.stack([r[:, 1], -r[:, 0]], axis=1)  # til højre for linjen (mod syd)
offs = np.arange(-1500.0, 1501.0, 50.0)
fundet, dybde = [], []
for (px_, py_), (nx, ny) in zip(p, nrm):
    xs, ys = px_ + nx * offs, py_ + ny * offs
    h = læs_gitter({'h': hS}, 20000.0, 25.0, xs, ys, 'h')
    i = int(np.argmin(h))
    fundet.append((xs[i], ys[i]))
    kant = np.mean([læs_gitter({'h': hS}, 20000.0, 25.0, np.array([xs[i] + nx * o]), np.array([ys[i] + ny * o]), 'h')[0] for o in (-1300.0, 1300.0)])
    dybde.append(kant - h[i])
fundet = np.array(fundet)
dybde = np.array(dybde)
# Glat midterlinjen (ca. 1,5 km) og find enden: det første sted fra vest, hvor revnen er mindst 40 % så dyb som i snit
glat = np.stack([ndimage.gaussian_filter1d(fundet[:, k], 10.0, mode="nearest") for k in (0, 1)], axis=1)
typisk = float(np.median(dybde[len(dybde) // 4:]))
start = int(np.argmax(ndimage.gaussian_filter1d(dybde, 2.0) > 0.4 * typisk))
MIDT = glat[start:]
print(f'midterlinjen: {len(MIDT)} punkter, enden ved {MIDT[0] / 1000} km fra C0, typisk dybde {typisk:.3g} (fotoklinometriens enhed)', flush=True)
# Fotoklinometriens højder: hældningen er ca. (lysstyrken − 1) · tan(Solens højde), og Solens højde anslås til 20° (se
# øverst). (Med revnen som mål ville det være DYB / typisk.)
SKALA = math.tan(math.radians(20))
print(f'fotoklinometrien gange {SKALA:.3g} (revnen ville give {DYB / typisk:.3g})', flush=True)
for G in (FIN, GROF):
    G['h'] = G['h'] * SKALA


def revnen(øst, nord):
    """Afstanden på tværs af revnen (m, + mod syd), afstanden langs den fra enden (m) og hvor dyb den er (0-1, gradvis
    de sidste SPIDS m mod enden)."""
    L, acc = polylinje(MIDT)
    best = np.full(øst.shape, 1e12)
    s = np.zeros(øst.shape)
    t = np.zeros(øst.shape)
    for k in range(len(L) - 1):
        (x0, y0), (x1, y1) = L[k], L[k + 1]
        dx, dy = x1 - x0, y1 - y0
        l2 = dx * dx + dy * dy
        u = np.clip(((øst - x0) * dx + (nord - y0) * dy) / l2, 0.0, 1.0)
        qx, qy = x0 + u * dx, y0 + u * dy
        d = np.hypot(øst - qx, nord - qy)
        m = d < best
        best[m] = d[m]
        s[m] = (np.sign((øst - x0) * dy - (nord - y0) * dx) * d)[m]
        t[m] = (acc[k] + u * math.sqrt(l2))[m]
    # Før enden (vest for den) er der ingen revne: t < 0 regnes langs linjens forlængelse
    (x0, y0), (x1, y1) = L[0], L[1]
    dx, dy = x1 - x0, y1 - y0
    l = math.hypot(dx, dy)
    før = ((øst - x0) * dx + (nord - y0) * dy) / l
    t = np.where(før < 0, før, t)
    dyb = np.clip(t / SPIDS, 0.0, 1.0) ** 0.7
    return s, t, dyb


def smooth(a, b, x):
    u = np.clip((x - a) / (b - a), 0.0, 1.0)
    return u * u * (3 - 2 * u)


def revne_model(s, dyb):
    """Revnens tværsnit (m): fordybningen og voldene (Porco m.fl. 2006)."""
    # Fordybningen er rund i bunden og stejl ved kanten (ca. 45°), så man kan se ned i den fra kanten. Voldenes top står
    # lige ved kanten.
    a = np.abs(s)
    u = np.clip(a / HALV, 0.0, 1.0)
    fordyb = DYB * (1.0 - u * u)
    vold = VOLD_H * np.exp(-((a - VOLD_S) / VOLD_B) ** 2)
    return dyb * (vold - fordyb)


# Stedet: på den sydlige vold lige ved kanten (KANT), STÅ m fra enden langs revnen
STÅ = 5000.0
p, r = punkt_på(MIDT, np.array([STÅ]))
syd = np.array([r[0, 1], -r[0, 0]])
sted_en = p[0] + syd * KANT
φs, λs = bredde_længde(C0, np.array([sted_en[0]]), np.array([sted_en[1]]))
STED = (float(np.degrees(φs[0])), float(np.degrees(λs[0])))
print(f'stedet: {STED[0]:.4f}°, {STED[1]:.4f}° (Positive East), {sted_en / 1000} km fra C0', flush=True)
retning = (math.degrees(math.atan2(r[0, 0], r[0, 1])) + 360) % 360
print(f'revnens retning ved stedet: {retning:.1f}° (mod øst langs revnen)', flush=True)


# ---------- 3. Isblokkene (tegnet af os, efter PIA06252: 10-100 m) ----------
rng = np.random.default_rng(31)
BLOK_HALV = 20000.0
N_BLOK = int(4 * BLOK_HALV ** 2 / 1e6 * 18)  # ca. 18 blokke over 10 m pr. km² (flest små)
D_blok = 10.0 * (1.0 - rng.random(N_BLOK)) ** (-1 / 1.8)  # potenslov: mange små, få store
D_blok = np.minimum(D_blok, 110.0)
bx = rng.uniform(-BLOK_HALV, BLOK_HALV, N_BLOK)
by = rng.uniform(-BLOK_HALV, BLOK_HALV, N_BLOK)
bvinkel = rng.uniform(0, math.pi, N_BLOK)
bform = rng.uniform(0.55, 1.0, N_BLOK)  # aflang
bhøj = rng.uniform(0.3, 0.6, N_BLOK)  # højde i forhold til bredden
bpot = rng.uniform(2.5, 5.0, N_BLOK)  # kantet (høj) eller rund (lav) form


def blokke(øst_c, nord_c, half, n, sted_en_c):
    """Isblokkene i et lag (højden i m). Ingen blokke tæt på stedet (40 m)."""
    px = 2 * half / n
    ud = np.zeros((n, n))
    m = (np.abs(bx - øst_c) < half + 120) & (np.abs(by - nord_c) < half + 120) & (D_blok > 1.5 * px)
    for x, y, d, v, f, hh, pp in zip(bx[m], by[m], D_blok[m], bvinkel[m], bform[m], bhøj[m], bpot[m]):
        if math.hypot(x - sted_en_c[0], y - sted_en_c[1]) < 120 + d:
            continue
        r = d / 2
        c0 = int((x - øst_c + half) / px - r / px - 2)
        c1 = int((x - øst_c + half) / px + r / px + 3)
        r0 = int((half - (y - nord_c)) / px - r / px - 2)
        r1 = int((half - (y - nord_c)) / px + r / px + 3)
        c0, r0, c1, r1 = max(c0, 0), max(r0, 0), min(c1, n), min(r1, n)
        if c0 >= c1 or r0 >= r1:
            continue
        cc, rr = np.meshgrid(np.arange(c0, c1), np.arange(r0, r1))
        ex = (cc + 0.5) * px - half + øst_c - x
        ny_ = half - (rr + 0.5) * px + nord_c - y
        u = (ex * math.cos(v) + ny_ * math.sin(v)) / r
        w = (-ex * math.sin(v) + ny_ * math.cos(v)) / (r * f)
        k = (np.abs(u) ** pp + np.abs(w) ** pp) ** (1 / pp)
        prof = np.clip(1 - k, 0, 1) ** 0.45 * d * hh
        ud[r0:r1, c0:c1] = np.maximum(ud[r0:r1, c0:c1], prof)
    return ud


# ---------- 4. Lagene ----------
def det_store(φ, λ):
    return i_polkort(TF, φ, λ, ndimage.gaussian_filter(np.where(mF, F, np.median(F[mF])), 2.0), orden=1, Rk=251500.0)


r_sted = float(det_store(np.array([math.radians(STED[0])]), np.array([math.radians(STED[1])]))[0])


def lag_felt(half, n):
    """Højderne (m) og isens lysstyrke (1 = middel) på et gitter om stedet (±half m, n × n, nord øverst)."""
    return punkter(*gitter(STED, half, n))


def punkter(øst, nord):
    """Højderne (m), isens lysstyrke og afstanden på tværs af revnen i punkterne øst og nord (m fra stedet)."""
    φ, λ = bredde_længde(STED, øst, nord)
    # Til C0's retninger (revnen og fotoklinometrien er regnet dér)
    e0, n0 = np.zeros_like(øst), np.zeros_like(nord)
    φ0, λ0 = map(math.radians, C0)
    ρ = np.arccos(np.clip(np.sin(φ0) * np.sin(φ) + np.cos(φ0) * np.cos(φ) * np.cos(λ - λ0), -1, 1))
    θ = np.arctan2(np.sin(λ - λ0) * np.cos(φ), np.cos(φ0) * np.sin(φ) - np.sin(φ0) * np.cos(φ) * np.cos(λ - λ0))
    e0, n0 = R * ρ * np.sin(θ), R * ρ * np.cos(θ)
    hF = læs_gitter(FIN, 20000.0, 25.0, e0, n0, 'h', orden=3)
    qF = læs_gitter(FIN, 20000.0, 25.0, e0, n0, 'q', orden=1)
    hG = læs_gitter(GROF, 70000.0, 100.0, e0, n0, 'h', orden=3)
    qG = læs_gitter(GROF, 70000.0, 100.0, e0, n0, 'q', orden=1)
    wF = smooth(19000, 16000, np.maximum(np.abs(e0), np.abs(n0)))
    hpc = hG * (1 - wF) + hF * wF
    q = qG * (1 - wF) + qF * wF
    # Revnen: modellen erstatter det meste af fotoklinometrien inden for ca. 2,4 km af midten (gradvis mod enden). En
    # tredjedel bliver, så væggene er ru som resten.
    s, t, dyb = revnen(e0, n0)
    w_rev = (1.0 - smooth(1800.0, 3000.0, np.abs(s))) * np.clip(dyb * 1.5, 0, 1)
    # Ved stedet (inden for ca. 150 m) er der kun modellen, så intet lille bump står mellem øjet og revnen
    w_sted = smooth(30.0, 150.0, np.hypot(øst, nord))
    h = hpc * (1 - 0.67 * w_rev) * w_sted + revne_model(s, dyb)
    # Det store fra Blands form, tonet ud mod kanten
    d = np.hypot(øst, nord)
    h = h + (det_store(φ, λ) - r_sted) * (1 - smooth(*STORT_UD, d))
    # Isens lysstyrke: polkortet viser mest skygger, så kun en svag del af det bruges (formerne står i højderne), og i
    # revnen er isen lidt mørkere (grovere korn, NASA)
    lys = 1.0 + 0.3 * (ndimage.gaussian_filter(q, 0.6) - 1.0)
    lys = lys * (1 - w_rev) + 0.9 * w_rev
    return h, lys, s


def detalje(n, px, amp, frø):
    r = np.random.default_rng(frø)
    ud = np.zeros((n, n))
    s, a = 1.0, amp
    while s * px < 24:
        ud += ndimage.gaussian_filter(r.standard_normal((n, n)), s, mode='wrap') * a * s
        s *= 2
        a *= 0.55
    return ud / max(ud.std(), 1e-9) * amp


def skaler_ned(a, n):
    if a.shape[0] == n:
        return a
    s = a.shape[0] // n
    return a.reshape(n, s, n, s).mean((1, 3))


def gem_højde(h, navn):
    lo, hi = float(np.floor(h.min() - 1)), float(np.ceil(h.max() + 1))
    for n, fil in [(h.shape[0], navn + '.png'), (LILLE, navn + '-lille.png')]:
        x = skaler_ned(h, n)
        v = np.clip(np.round((x - lo) / (hi - lo) * 65535), 0, 65535).astype(np.uint32)
        rg = np.zeros(x.shape + (3,), np.uint8)
        rg[..., 0] = v >> 8
        rg[..., 1] = v & 255
        Image.fromarray(rg, 'RGB').save(os.path.join(ud, fil), optimize=True)
        print('  ', fil, f'{os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB', flush=True)
    return [lo, hi]


def gem_foto(a, navn, n):
    for m, fil in [(n, navn + '.jpg'), (min(n, LILLE * 2), navn + '-lille.jpg')]:
        x = skaler_ned(a, m) * 128
        Image.fromarray(np.clip(np.round(x), 0, 255).astype(np.uint8), 'L').save(os.path.join(ud, fil), quality=88)
        print('  ', fil, f'{os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB', flush=True)


def skygge_billede(h, px, az=AZ_SOL, e=20.0):
    gy, gx = np.gradient(h, px)
    gy = -gy  # (nord er op)
    a, el = math.radians(az), math.radians(e)
    sx, sy, sz = math.sin(a) * math.cos(el), math.cos(a) * math.cos(el), math.sin(el)
    n = np.sqrt(gx ** 2 + gy ** 2 + 1)
    return np.clip((-gx * sx - gy * sy + sz) / n, 0, 1)


data = {'R': R, 'sted': {'bredde': round(STED[0], 4), 'længde': round(STED[1], 4)}, 'lag': {}}
hmaks = -1e9
sted0 = np.array([0.0, 0.0])
for k in (3, 2, 1, 0):
    half, n = LAG[k]
    px = 2 * half / n
    print(f'lag {k}: ±{half / 1000:g} km, {px:g} m pr. pixel', flush=True)
    h, lys, s = lag_felt(half, n)
    if k <= 2:
        h = h + blokke(0.0, 0.0, half, n, sted0) * (1 - smooth(0.0, 400.0, -np.abs(s) + 900.0) * 0.5)
    if k == 0:
        h = h + detalje(n, px, 0.35, 11)
    if k == 0:
        h0 = float(h[n // 2, n // 2])
        print(f'  højden ved stedet {h0:.1f} m', flush=True)
    lohi = gem_højde(h, f'enceladus-h{k}')
    gem_foto(lys if FOTO_PX[k] == n else ndimage.zoom(lys, FOTO_PX[k] / n, order=1), f'enceladus-f{k}', FOTO_PX[k])
    data['lag'][str(k)] = {'højde': f'enceladus-h{k}.png', 'foto': f'enceladus-f{k}.jpg', 'øst': [-half, half], 'nord': [-half, half], 'h': lohi, 'px': n}
    if k <= 2:
        hmaks = max(hmaks, float(h.max()))
    if KIG:
        Image.fromarray((skygge_billede(h, px, az=300, e=16) * 255).astype(np.uint8)).save(os.path.join(kilde, f'kig-skygge{k}.png'))
data['hMaks'] = round(hmaks + 20, 1)
# Fontænernes kilder ("fontæner", til js/maaner/fontaener-naer.js): punkter langs revnens bund hver 100 m inden for ca. 14 km af stedet
# (øst, nord og højden i m fra stedet og lagenes nulpunkt) og hvor dyb revnen er dér (0 ved enden, 1 efter SPIDS m).
L, accM = polylinje(MIDT)
tt = np.arange(200.0, accM[-1], 100.0)
pp, _ = punkt_på(MIDT, tt)
fra_sted = pp - sted_en
nær = np.hypot(*fra_sted.T) < 14000
ø_k, n_k = fra_sted[nær, 0], fra_sted[nær, 1]
h_k, _, _ = punkter(ø_k, n_k)
_, _, dyb_k = revnen(pp[nær, 0], pp[nær, 1])
data['fontæner'] = [[round(float(a), 1), round(float(b), 1), round(float(c), 1), round(float(d), 2)] for a, b, c, d in zip(ø_k, n_k, h_k, dyb_k)]
print(f'{len(data["fontæner"])} kilder til fontænerne langs revnen', flush=True)
data['revne'] = {'retning': round(retning, 1), 'midte': [round(float(x), 1) for x in (p[0] - sted_en)]}
data['kilder'] = 'USGS: Cassini ISS, polkortet ved sydpolen (100 m, Bland m.fl. 2018) og Enceladus\' form (Bland m.fl. 2020). Revnen efter Porco m.fl. 2006. Højderne regnet ud fra skyggerne (fotoklinometri) og tegnet af os.'
data['fotoklinometri'] = {'solen': AZ_SOL, 'skala': round(SKALA, 4)}
with open(os.path.join(ud, 'enceladus.json'), 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print('enceladus.json, hMaks', data['hMaks'], 'stedet', data['sted'])
if KIG:
    # Midterlinjen og stedet på polkortet (±20 km om C0)
    from PIL import ImageDraw
    a = FIN['q']
    im = Image.fromarray(np.clip(a * 128, 0, 255).astype(np.uint8)).convert('RGB')
    dr = ImageDraw.Draw(im)
    til = lambda e, n_: ((e + 20000) / 25.0, (20000 - n_) / 25.0)
    dr.line([til(*pp) for pp in MIDT], fill=(255, 60, 60), width=2)
    x, y = til(*sted_en)
    dr.ellipse([x - 6, y - 6, x + 6, y + 6], outline=(255, 255, 0), width=2)
    im.save(os.path.join(kilde, 'kig-midte.png'))
    hh = FIN['h']
    Image.fromarray((skygge_billede(hh, 25.0, az=300, e=20) * 255).astype(np.uint8)).save(os.path.join(kilde, 'kig-foto.png'))
