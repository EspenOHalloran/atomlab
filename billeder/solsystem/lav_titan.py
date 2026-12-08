# Stå på månerne (spor Måner, L4 i docs/drejebog-maaner-landing.md): lagene til at stå ved Titans hav Ligeia Mare, på
# kanten af kløften Vid Flumina, lige før floden løber ud i en bugt af havet, og nede ved bugtens bred.
#
# Kilden (NASA/JPL/Caltech, Cassini RADAR, via USGS Astrogeology):
#   Titan_SAR_HiSAR_MosaicThru_T104_Jan2015_clon180_128ppd.tif: Cassinis radarbilleder til og med forbiflyvningen T104 (mosaikken er fra januar 2015), 351 m pr.
#   punkt (128 punkter pr. grad), 46080 × 23040, 8 bit, ukomprimeret i rækker. Ækvidistant cylindrisk om 180° med
#   længden mod øst (Positive East: søjle 0 er 0° Ø), kuglen 2575 km. Kun de rækker, der skal bruges (69-79° N), hentes
#   (række r ligger fra byte 184959 + r · 46080, tjekket i filens StripOffsets 7. december 2026).
RADAR = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Titan_SAR_HiSAR_MosaicThru_T104_Jan2015_clon180_128ppd.tif'
RÆKKER = (1408, 2688)  # 79° N til 69° N
RÆKKE0, BREDDE_PX = 184959, 46080
#
# Radarbilledet er ikke et foto: Mørkt betyder glat (væske giver næsten intet ekko), lyst betyder ru eller skrå jord. Det
# bruges til at lægge havet, bugten, floden og bakkerne, ikke som farve.
#   Havet og bugten: hvor radaren er mørk (under VÆSKE efter udglatning) og hænger sammen med det åbne hav.
#   Floden: den mørkeste vej langs kanalen, fundet tværs over kanalen hver 250 m og glattet (som revnen på Enceladus).
#     Floden er Vid Flumina (IAU: centrum 72,9° N, 117,75° Ø, 71,3-74,1° N og 114,5-120,3° Ø). Den løber mod nordvest ud
#     i en ca. 1-3 km bred, oversvømmet floddal (en bugt af Ligeia Mare) ved ca. 74,05° N, 113,9° Ø.
# Højderne findes ikke i radarbilledet og er lagt efter målinger:
#   Kløften: 240-570 m dyb, under 1 km bred, sider over 40° og væsken i bunden i havets højde (Poggiali m.fl. 2016, ESA og
#     JPL "Cassini finds flooded canyons on Titan"). Her: plateauet ca. 300 m over havet ved stedet og stigende ind i
#     landet, så kløften er ca. 300 m dyb ved stedet og dybere længere oppe.
#   Havbunden: Ligeia er op til ca. 160 m dyb (Mastrogiuseppe m.fl. 2014), lavt vand langs dele af kysten (Stofan m.fl.
#     2012). Her: bunden falder fra bredden, langsomt nogle steder og hurtigt andre.
#   Og tegnet af os: bakkerne på plateauet (stærkest, hvor radaren er ru), kløftens vægge med kløfter og stenlag, en lav
#     strand, hvor floden løber ud, og alt under ca. 350 m.
#
# Brug: python3 -I lav_titan.py <kilde-mappe> [ud-mappe] [--kig]   (kilde-mappen får radarrækkerne, hvis de mangler)
# Kræver numpy, scipy og Pillow. Skriver titan.json, titan-h<k>.png (16 bit i rød og grøn som de andre måners lag),
# titan-f<k>.jpg (jordens lysstyrke, 128 = middel) og -lille-udgaver til testene. Med --kig skrives prøvebilleder
# (skyggebillede af højderne, kortet med floden og stedet) til kilde-mappen.

import json, math, os, sys, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage

R = 2575000.0  # m: den kugle, radarkortet er lavet til (USGS)
C0 = (74.0, 114.6)  # midten af det område, hvor floden spores (grader)
# Floden groft (km fra C0, øst og nord), aflæst i radarbilledet fra havet i vest og op ad floden mod sydøst. Den rettes
# i radarbilledet (det mørkeste sted på tværs).
GROV = [(-31, 12.8), (-24.7, 11.3), (-18.2, 11.3), (-13.7, 9.8), (-9.5, 6.0), (-6.7, 2.8), (-5.0, 2.0), (-2.5, 0.25),
        (1.0, -1.0), (5.0, -3.5), (9.0, -6.0), (12.5, -10.0), (17.5, -15.0), (22, -20)]
VÆSKE = 60.0  # radarens lysstyrke (udglattet): herunder er der væske, når det hænger sammen med bugten eller havet
HOVED = 28.55  # km langs floden (fra vest): her ender den brede, oversvømmede dal, og kløften begynder
# Stedet: på kløftens nordlige kant, KANT_T km langs floden. Stranden: på nordsiden, hvor kløften åbner sig mod bugten.
KANT_T = 29.4
STRAND_T = 28.3
# Kløften (m): flodens halve bredde, bredderne langs floden og væggene (ur nederst, stejl klint øverst)
FLOD_B = 85.0
BRED_B = 60.0
VÆG_B = 280.0
PLATEAU = 300.0  # m over havet ved stedet
STIGNING = 6.0  # m pr. km ind i landet (mod sydøst)
# Lagene: halv bredde (m) og pixel. Lag 0 (±1 km, 2 m pr. pixel) har stedet, stranden og det fine, lag 1 (±4 km, 8 m),
# lag 2 (±16 km, 32 m) og lag 3 (±131 km, 256 m). Fra kanten (ca. 300 m oppe) er horisonten ca. 39 km væk, og disen
# skjuler det meste længere ude.
LAG = {0: (1024, 1024), 1: (4096, 1024), 2: (16384, 1024), 3: (131072, 1024)}
LILLE = 256
FOTO_PX = {0: 1024, 1: 512, 2: 1024, 3: 1024}

args = [a for a in sys.argv[1:] if not a.startswith('--')]
KIG = '--kig' in sys.argv
kilde = args[0]
ud = args[1] if len(args) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maaner-landskab')
os.makedirs(kilde, exist_ok=True)
os.makedirs(ud, exist_ok=True)
fil = os.path.join(kilde, f'titan_rader_{RÆKKER[0]}_{RÆKKER[1]}.bin')
if not os.path.exists(fil):
    a0, a1 = RÆKKE0 + RÆKKER[0] * BREDDE_PX, RÆKKE0 + RÆKKER[1] * BREDDE_PX - 1
    print('henter rækkerne', RÆKKER, 'fra', RADAR, flush=True)
    req = urllib.request.Request(RADAR, headers={'Range': f'bytes={a0}-{a1}'})
    with urllib.request.urlopen(req) as s, open(fil, 'wb') as f:
        f.write(s.read())
A = np.fromfile(fil, dtype=np.uint8).reshape(RÆKKER[1] - RÆKKER[0], BREDDE_PX).astype(np.float32)
assert A.shape[0] == RÆKKER[1] - RÆKKER[0]
print('radaren:', A.shape, 'tomme punkter', round(float((A == 0).mean()), 3), flush=True)


def bredde_længde(c, øst, nord):
    """Punktet øst og nord (m) fra c (grader) langs kuglen (azimutal ækvidistant, som landskabets net). Giver bredde og
    længde (radianer)."""
    φ0, λ0 = map(math.radians, c)
    ρ = np.hypot(øst, nord) / R
    θ = np.arctan2(øst, nord)
    φ = np.arcsin(np.sin(φ0) * np.cos(ρ) + np.cos(φ0) * np.sin(ρ) * np.cos(θ))
    λ = λ0 + np.arctan2(np.sin(θ) * np.sin(ρ) * np.cos(φ0), np.cos(ρ) - np.sin(φ0) * np.sin(φ))
    return φ, λ


def øst_nord(c, φ, λ):
    """Omvendt (radianer ind, m ud, også for mange punkter)."""
    φ0, λ0 = map(math.radians, c)
    cc = np.sin(φ0) * np.sin(φ) + np.cos(φ0) * np.cos(φ) * np.cos(λ - λ0)
    ρ = np.arccos(np.clip(cc, -1.0, 1.0))
    θ = np.arctan2(np.sin(λ - λ0) * np.cos(φ), np.cos(φ0) * np.sin(φ) - np.sin(φ0) * np.cos(φ) * np.cos(λ - λ0))
    return R * ρ * np.sin(θ), R * ρ * np.cos(θ)


def radar_ved(φ, λ, a=A, orden=1):
    """Radarens værdi i punkterne (radianer). Række: (90° − bredde) · 128, søjle: længde · 128 (Positive East)."""
    row = (90.0 - np.degrees(φ)) * 128.0 - RÆKKER[0] - 0.5
    col = (np.degrees(λ) % 360.0) * 128.0 - 0.5
    return ndimage.map_coordinates(a, [row, col], order=orden, mode='nearest')


def gitter(half, n):
    k = (np.arange(n) + 0.5) / n * 2 * half - half
    øst, nord = np.meshgrid(k, -k)
    return øst, nord


def smooth(a, b, x):
    u = np.clip((x - a) / (b - a), 0.0, 1.0)
    return u * u * (3 - 2 * u)


# ---------- 1. Radaren omkring C0 (±40 km, 50 m) og stort (±140 km, 250 m), udglattet ----------
def felt(c, half, px, glat_m):
    n = int(round(2 * half / px))
    øst, nord = gitter(half, n)
    φ, λ = bredde_længde(c, øst, nord)
    v = radar_ved(φ, λ)
    tom = v < 0.5
    v[tom] = np.median(v[~tom])
    return øst, nord, ndimage.gaussian_filter(v, glat_m / px), tom


print('radaren omkring', C0, flush=True)
FIN = dict(zip(('øst', 'nord', 'g', 'tom'), felt(C0, 40000.0, 50.0, 250.0)))
STOR = dict(zip(('øst', 'nord', 'g', 'tom'), felt(C0, 140000.0, 250.0, 350.0)))


def læs(G, half, px, øst, nord, navn='g', orden=1):
    col = (øst + half) / px - 0.5
    row = (half - nord) / px - 0.5
    return ndimage.map_coordinates(G[navn].astype(np.float64), [row, col], order=orden, mode='nearest')


# ---------- 2. Floden: den mørkeste vej på tværs af kanalen ----------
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


grov = np.array(GROV) * 1000.0
_, acc = polylinje(grov)
ts = np.arange(0.0, acc[-1], 250.0)
p, r = punkt_på(grov, ts)
nrm = np.stack([r[:, 1], -r[:, 0]], axis=1)
offs = np.arange(-1800.0, 1801.0, 50.0)
fundet = []
for (px_, py_), (nx, ny) in zip(p, nrm):
    xs, ys = px_ + nx * offs, py_ + ny * offs
    v = læs(FIN, 40000.0, 50.0, xs, ys)
    fundet.append((xs[int(np.argmin(v))], ys[int(np.argmin(v))]))
fundet = np.array(fundet)
# Glattet over ca. 1 km og lagt om til et punkt hver 5 m (en glat kurve), og så små bugter i floden (tegnet, under
# radarens opløsning), så kløften ikke er lige. Afstanden til floden findes med et kd-træ over punkterne.
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
glat_ = np.stack([ndimage.gaussian_filter1d(fundet[:, k], 4.0, mode='nearest') for k in (0, 1)], axis=1)
_, acc_g = polylinje(glat_)
kurve = CubicSpline(acc_g, glat_, axis=0)
FIN_T = np.arange(0.0, acc_g[-1], 5.0)
MIDT = kurve(FIN_T)
rM = kurve(FIN_T, 1)
rM /= np.linalg.norm(rM, axis=1)[:, None]
# (bugterne er så store og bløde, at kløftens kant 400-500 m ude ikke får knæk: krumningsradius over ca. 600 m)
bugt = 45.0 * np.sin(FIN_T / 1400.0 * 2 * math.pi + 0.7) + 60.0 * np.sin(FIN_T / 2600.0 * 2 * math.pi + 2.1)
MIDT = MIDT + np.stack([rM[:, 1], -rM[:, 0]], axis=1) * bugt[:, None]
accM = FIN_T  # (t måles langs den glattede linje uden bugterne, som radaren)
dM = np.gradient(MIDT, axis=0)
dM /= np.linalg.norm(dM, axis=1)[:, None]
TRÆ = cKDTree(MIDT)
print(f'floden: {len(MIDT)} punkter, {accM[-1] / 1000:.1f} km langs den glattede linje', flush=True)


def flodafstand(øst, nord):
    """Afstanden på tværs af floden (m, + til venstre for retningen op ad floden, her mod nord) og langs den (m fra
    havet i vest)."""
    q = np.stack([np.ravel(øst), np.ravel(nord)], axis=1)
    d, i = TRÆ.query(q)
    v = q - MIDT[i]
    tværs = dM[i, 0] * v[:, 1] - dM[i, 1] * v[:, 0]  # (venstre for retningen op ad floden: +)
    langs_ = dM[i, 0] * v[:, 0] + dM[i, 1] * v[:, 1]
    s = np.sign(tværs) * d
    t = accM[i] + langs_
    return s.reshape(np.shape(øst)), t.reshape(np.shape(øst))


# ---------- 4. Væsken fra radaren (havet og bugten) ----------
# Havet hænger sammen med det åbne hav i nordvest. Små mørke pletter inde i landet (måske små søer, måske glat jord) er
# ikke med. Oppe ad kløften (efter HOVED) er væsken kun floden selv (modellen), for radaren ser kløften som en mørk
# stribe, der er bredere end floden.
def væske_maske(G, half, px):
    m = G['g'] < VÆSKE
    lab, n = ndimage.label(m)
    # Det, der hænger sammen med bugten (flodens punkter før HOVED) eller det åbne hav (77,5° N, 104° Ø, midt i Ligeias
    # sydlige del)
    tt = np.arange(0.0, HOVED * 1000.0, 200.0)
    pp, _ = punkt_på(MIDT, tt)
    e_hav, n_hav = øst_nord(C0, math.radians(77.5), math.radians(104.0))
    frø = np.concatenate([pp, [[e_hav, n_hav]]])
    ii = np.round((half - frø[:, 1]) / px - 0.5).astype(int)
    jj = np.round((frø[:, 0] + half) / px - 0.5).astype(int)
    inde = (ii >= 0) & (ii < m.shape[0]) & (jj >= 0) & (jj < m.shape[1])
    ids = set(lab[ii[inde], jj[inde]].tolist()) - {0}
    hav = np.isin(lab, list(ids))
    s, t = flodafstand(G['øst'], G['nord'])
    hav &= ~((t > (HOVED + 0.3) * 1000) & (np.abs(s) < 2500))
    return ndimage.binary_opening(hav, iterations=1)


W_FIN = væske_maske(FIN, 40000.0, 50.0)
W_STOR = væske_maske(STOR, 140000.0, 250.0)
print('væske: fin', round(float(W_FIN.mean()), 3), 'stor', round(float(W_STOR.mean()), 3), flush=True)
# Afstanden til væsken (m), positiv på land og negativ i væsken, på de to gitre (glattet, så kysten er blød)
def kystafstand(W, px):
    d_ud = ndimage.distance_transform_edt(~W) * px
    d_ind = ndimage.distance_transform_edt(W) * px
    return ndimage.gaussian_filter(d_ud - d_ind, 1.0)


FIN['kyst'] = kystafstand(W_FIN, 50.0)
STOR['kyst'] = kystafstand(W_STOR, 250.0)
# Ruheden (til bakkerne): radarens lysstyrke på land over ca. 2 km, 0 til 1
for G, px in ((FIN, 50.0), (STOR, 250.0)):
    ru = ndimage.gaussian_filter(G['g'], 2000.0 / px)
    G['ru'] = np.clip((ru - 95.0) / 60.0, 0.0, 1.0)


# ---------- 5. Højderne ----------
rng = np.random.default_rng(74)


def støj(øst, nord, skala, frø):
    """Glat støj (værdistøj, interpoleret) med bølgelængden skala (m), −1 til 1."""
    r = np.random.default_rng(frø)
    n = 64
    g = r.uniform(-1, 1, (n, n))
    g = ndimage.gaussian_filter(g, 0.8, mode='wrap')
    g /= np.abs(g).max()
    x = (øst / skala) % n
    y = (nord / skala) % n
    return ndimage.map_coordinates(g, [y, x], order=3, mode='grid-wrap')


def fbm(øst, nord, skala, oktaver, frø, fald=0.5):
    s, a, sum_, norm = skala, 1.0, 0.0, 0.0
    for k in range(oktaver):
        sum_ = sum_ + a * støj(øst, nord, s, frø + 13 * k)
        norm += a
        s /= 2.03
        a *= fald
    return sum_ / norm


def på_floden(t, side=0.0, ud_m=0.0):
    """Punktet på floden t km fra havet, eller ud_m m til siden (side 1: nord for floden), og flodens retning op ad
    floden."""
    i = int(np.clip(round(t * 1000.0 / 5.0), 0, len(MIDT) - 1))
    rr = dM[i]
    nord_side = np.array([-rr[1], rr[0]])  # venstre for t stigende = nord for floden her
    return MIDT[i] + nord_side * side * ud_m, rr, nord_side


REF, R_REF, _ = på_floden(KANT_T)
# Ind i landet: den gennemsnitlige retning op ad floden over ca. 6 km omkring stedet
_p0, _, _ = på_floden(KANT_T - 3.0)
_p1, _, _ = på_floden(KANT_T + 3.0)
INDLAND = (_p1 - _p0) / np.linalg.norm(_p1 - _p0)
STRAND_C0 = np.zeros(2)
TANGE = 0.0  # (slås til, når bredden er fundet)


def væg_profil(u):
    """Kløftens væg fra bredden (u = 0) til kanten (u = 1): ur (ca. 34°) nederst og en stejl klint øverst, der er
    stejlest lige under kanten (op til ca. 60°)."""
    u = np.clip(u, 0.0, 1.0)
    ur = 0.4 * np.clip(u / 0.55, 0.0, 1.0)
    v = np.clip((u - 0.55) / 0.45, 0.0, 1.0)
    f = np.where(u <= 0.55, ur, 0.4 + 0.6 * v ** 1.5)
    # Hylder: lagene i klippen giver stejle bånd og fladere trin (tegnet, 6 trin)
    N = 6.0
    k = np.floor(f * N)
    trin = (k + smooth(0.15, 0.85, f * N - k)) / N
    return f * 0.7 + trin * 0.3


def højder_c0(e0, n0):
    """Højderne (m over havet), jordens lysstyrke (1 = middel), afstanden til væsken (m, negativ i væsken) og afstanden
    på tværs af og langs floden i punkterne e0 og n0 (m fra C0)."""
    s, t = flodafstand(e0, n0)
    # Plateauet: ca. PLATEAU m over havet ved stedet og stigende ind i landet (mod sydøst), lavere ud mod havet i nordvest
    u = (e0 - REF[0]) * INDLAND[0] + (n0 - REF[1]) * INDLAND[1]
    P = np.clip(PLATEAU + STIGNING * u / 1000.0, 90.0, 560.0)
    # Kysten (m til væsken fra radaren, + på land), fra det fine felt nær floden og det store længere ude
    kF = læs(FIN, 40000.0, 50.0, e0, n0, 'kyst')
    kS = læs(STOR, 140000.0, 250.0, e0, n0, 'kyst')
    wF = smooth(39000, 35000, np.maximum(np.abs(e0), np.abs(n0)))
    kyst = kS * (1 - wF) + kF * wF
    ru = læs(STOR, 140000.0, 250.0, e0, n0, 'ru') * (1 - wF) + læs(FIN, 40000.0, 50.0, e0, n0, 'ru') * wF
    # Kysten er blød i radaren (351 m): Støj gør den uregelmæssig på 50-800 m
    kyst = kyst + 160.0 * fbm(e0, n0, 900.0, 4, 3)
    # Floden: bredden vokser nedstrøms fra HOVED, til den når bugten
    fb = FLOD_B + np.clip((HOVED * 1000 - t) / 2500.0, 0.0, 1.0) * 500.0
    fb = fb * (1.0 + 0.15 * fbm(e0, n0, 700.0, 2, 5))
    a_flod = np.abs(s) - fb  # m fra flodens bred (negativ i floden)
    # Væsken: floden (hvor den findes, t > 0) og havet og bugten
    d = np.minimum(np.where(t > 1000.0, a_flod, 1e9), kyst)
    sd = np.hypot(e0 - STRAND_C0[0], n0 - STRAND_C0[1])
    # Væggene er ikke glatte: render ned ad væggen (smalle, skarpe kløfter, der skærer sig dybest ind ved kanten, ca. hver
    # 150-250 m langs floden) og brede nicher og fremspring (støj i flodens retninger t og s), så kanten bugter sig
    q = 0.7 * støj(t, s * 0.3 + 5000.0 * np.sign(s), 230.0, 7) + 0.3 * støj(t, s * 0.3 + 7000.0 * np.sign(s), 97.0, 8)
    rende = 1.0 - smooth(0.0, 0.3, np.abs(q))
    niche = fbm(t, s * 0.6 + 3000.0 * np.sign(s), 650.0, 3, 11)
    væg = VÆG_B * (1.0 + 0.18 * fbm(e0, n0, 1400.0, 2, 23))
    w0 = (d - BRED_B) / væg
    d = d - (60.0 * rende * smooth(0.1, 0.95, w0) + 70.0 * niche) * smooth(-0.1, 0.25, w0)
    # Land: bredden (lav, fugtig), så væggen op til plateauet
    bred = 3.5 * np.clip(d / BRED_B, 0.0, 1.0) ** 0.7
    w_u = (d - BRED_B) / væg
    h_land = np.where(d < BRED_B, bred, 3.5 + (P - 3.5) * væg_profil(w_u))
    # Kanten er rund (ca. 2,5 m lavere ude ved klinten), så jorden falder lidt ud mod kanten og ikke stiger: Fra 1,7 m
    # kan man så se ud over den (ellers skjuler en lille bule lige foran hele kløften)
    h_land = h_land - 2.5 * smooth(1.18, 0.97, w_u) * (w_u > 0.9)
    # Klippen på væggene: fremspring og blokke (skarpe kamme i støjen, 10-80 m), mest midt på væggen
    klippe = 1.0 - np.abs(fbm(e0, n0, 85.0, 3, 77))
    h_land = h_land + 7.0 * (klippe ** 2 - 0.45) * smooth(0.0, 0.25, w_u) * (1 - smooth(0.85, 1.0, w_u))
    # Kanten afrundes lidt (ca. 5 m)
    # Bakkerne på plateauet (stærkest, hvor radaren er ru), ikke tæt på kanten
    bakker = (18.0 + 40.0 * ru) * fbm(e0, n0, 4200.0, 6, 31, 0.52)
    bakker = bakker * smooth(BRED_B + VÆG_B * 1.1, BRED_B + VÆG_B * 3.5, d)
    h_land = h_land + bakker
    # Stranden, hvor floden løber ud (tegnet): en lav, flad tange på nordsiden
    tange = TANGE * 2.6 * np.exp(-(sd / 85.0) ** 2) * smooth(-40.0, 20.0, -a_flod)
    # Væsken: bunden falder fra bredden, langsomt nogle steder (lavt vand langs kysten) og hurtigt andre
    hurtig = 0.5 + 0.5 * fbm(e0, n0, 2500.0, 2, 41)
    L_bund = 120.0 + 900.0 * (1 - hurtig) ** 2
    # Ved stranden (hvor isklumpen kastes, trin 6) falder bunden jævnt: ca. 2-4 m dybt 10-20 m ude
    L_bund = L_bund + (70.0 - L_bund) * (1 - smooth(150.0, 320.0, sd)) * TANGE
    dyb_hav = np.where(kyst < 0, np.minimum(160.0, 25.0 + 0.004 * np.maximum(-kyst - 3000.0, 0.0)), 0.0)
    D = np.where(a_flod < kyst, 4.0 + 7.0 * np.clip(-a_flod / fb, 0, 1) ** 0.6, 12.0 + dyb_hav + 30.0 * smooth(300, 1500, -kyst))
    h_vand = -D * (1.0 - np.exp(np.minimum(d, 0.0) / L_bund))  # (d < 0 i væsken)
    h = np.where(d < 0, h_vand, h_land) + np.where(d > -30, tange, 0.0)
    # Jordens lysstyrke (tegnet, Titans jord i synligt lys kendes kun fra Huygens): plateauet mørkt og pletvist, væggene
    # lysere med vandrette lag (is under det mørke støv), bredden mørk og fugtig, bunden under væsken mørk
    lys = 1.0 + 0.16 * fbm(e0, n0, 1800.0, 5, 51) + 0.1 * fbm(e0, n0, 90.0, 3, 53)
    stejl = smooth(0.05, 0.9, w_u) * (1 - smooth(0.95, 1.1, w_u)) * (d > BRED_B)
    lag_ = 0.5 + 0.5 * np.sin(h / 23.0 * 2 * math.pi + 2.0 * fbm(e0, n0, 1500.0, 2, 57)) * np.sin(h / 7.3 + 1.0)
    lys = lys * (1 + stejl * (0.22 + 0.18 * lag_))
    lys = lys * (1 - 0.25 * smooth(BRED_B * 1.2, 0, d) * (d >= 0))
    lys = np.where(d < 0, 0.8 + 0.12 * fbm(e0, n0, 300.0, 3, 61), lys)
    return h, lys, d, s, t


# ---------- 6. Stedet (kanten) og stranden ----------
# Kanten: Fra flodens midte ved KANT_T ud mod nord, til jorden holder op med at stige (klintens kant), og så KANT_TILBAGE
# m længere ud, så man står lige ved kanten (fra 1,7 m kan man ellers ikke se ned i kløften, erfaringen fra Enceladus).
# Stranden: ved STRAND_T ud mod nord til det første sted, der er tørt (over 0,6 m), og så STRAND_IND m ind på land.
KANT_TILBAGE, STRAND_IND = -1.0, 2.5


def langs(t, side, fra, til, skridt):
    p0, _, ns = på_floden(t)
    a = np.arange(fra, til, skridt)
    e, n_ = p0[0] + ns[0] * side * a, p0[1] + ns[1] * side * a
    h = højder_c0(e, n_)[0]
    return a, h, p0, ns


# Kanten: på det fremspring nær KANT_T, der rækker længst ud over kløften (så man ser mest af den)
bedst = None
for tt_ in np.arange(KANT_T - 0.3, KANT_T + 0.301, 0.025):
    a, h, p0, ns = langs(tt_, 1, 100.0, 900.0, 1.0)
    hæld = np.gradient(h)
    i_stejl = int(np.argmax(hæld))  # (det stejleste sted på væggen)
    flad = np.nonzero(hæld[i_stejl:] < 0.12)[0]
    if hæld[i_stejl] < 0.6 or not len(flad):
        continue
    i_kant = i_stejl + int(flad[0])
    if bedst is None or a[i_kant] < bedst[0]:
        bedst = (a[i_kant], tt_, float(h[i_kant]), p0, ns)
a_kant, KANT_T, top, p0, ns = bedst
kant_c0 = p0 + ns * (a_kant + KANT_TILBAGE)
print(f'kanten: {KANT_T:.3f} km langs floden, {a_kant:.0f} m fra flodens midte, {top:.0f} m over havet', flush=True)
# Stranden: find bredden uden tangen, læg tangen lige inden for den, og find bredden igen
a, h, p0, ns = langs(STRAND_T, 1, 0.0, 1500.0, 0.5)
assert (h > 0.0).any() and h[0] < 0.0, 'stranden: ingen bred fundet'
i_bred = int(np.argmax(h > 0.0))
STRAND_C0 = p0 + ns * (a[i_bred] + 30.0)
TANGE = 1.0
a, h, p0, ns = langs(STRAND_T, 1, 0.0, 1500.0, 0.5)
i_bred = int(np.argmax(h > 0.6))
strand_c0 = p0 + ns * (a[i_bred] + STRAND_IND)
print(f'stranden: bredden {a[i_bred]:.0f} m fra flodens midte', flush=True)
SENTER_C0 = (kant_c0 + strand_c0) / 2
φc, λc = bredde_længde(C0, np.array([SENTER_C0[0]]), np.array([SENTER_C0[1]]))
SENTER = (float(np.degrees(φc[0])), float(np.degrees(λc[0])))
# Ned ad floden fra stedet: retningen mod flodens midte ca. 1,5 km længere nede (kompas)
ned_p, _, _ = på_floden(KANT_T - 1.5)
NED_KOMPAS = (math.degrees(math.atan2(*(ned_p - kant_c0))) + 360) % 360
# Fra stranden: ud over bugten (mod flodens midte ca. 1,2 km nede)
ud_p, _, _ = på_floden(STRAND_T - 1.2)
UD_KOMPAS = (math.degrees(math.atan2(*(ud_p - strand_c0))) + 360) % 360
print(f'lagenes midte {SENTER[0]:.4f}° N, {SENTER[1]:.4f}° Ø; ned ad floden mod {NED_KOMPAS:.0f}°, ud over bugten mod {UD_KOMPAS:.0f}°', flush=True)


def til_c0(øst, nord):
    """Fra lagenes retninger (m fra SENTER) til C0's retninger (m), hvor floden og radaren er regnet."""
    φ, λ = bredde_længde(SENTER, øst, nord)
    return øst_nord(C0, φ, λ)


def højder(øst, nord):
    return højder_c0(*til_c0(øst, nord))


# ---------- 7. Lagene ----------
def detalje(n, px, amp, frø):
    r = np.random.default_rng(frø)
    ud_ = np.zeros((n, n))
    s, a = 1.0, amp
    while s * px < 24:
        ud_ += ndimage.gaussian_filter(r.standard_normal((n, n)), s, mode='wrap') * a * s
        s *= 2
        a *= 0.55
    return ud_ / max(ud_.std(), 1e-9) * amp


def skaler_ned(a, n):
    if a.shape[0] == n:
        return a
    s = a.shape[0] // n
    return a.reshape(n, s, n, s).mean((1, 3))


def gem_højde(h, navn):
    lo, hi = float(np.floor(h.min() - 1)), float(np.ceil(h.max() + 1))
    for n, f in [(h.shape[0], navn + '.png'), (LILLE, navn + '-lille.png')]:
        x = skaler_ned(h, n)
        v = np.clip(np.round((x - lo) / (hi - lo) * 65535), 0, 65535).astype(np.uint32)
        rg = np.zeros(x.shape + (3,), np.uint8)
        rg[..., 0] = v >> 8
        rg[..., 1] = v & 255
        Image.fromarray(rg, 'RGB').save(os.path.join(ud, f), optimize=True)
        print('  ', f, f'{os.path.getsize(os.path.join(ud, f)) / 1e6:.2f} MB', flush=True)
    return [lo, hi]


def gem_foto(a, navn, n):
    for m, f in [(n, navn + '.jpg'), (min(n, LILLE * 2), navn + '-lille.jpg')]:
        x = skaler_ned(a, m) * 128
        Image.fromarray(np.clip(np.round(x), 0, 255).astype(np.uint8), 'L').save(os.path.join(ud, f), quality=88)
        print('  ', f, f'{os.path.getsize(os.path.join(ud, f)) / 1e6:.2f} MB', flush=True)


def skygge_billede(h, px, az=300.0, e=25.0):
    gy, gx = np.gradient(h, px)
    gy = -gy
    a, el = math.radians(az), math.radians(e)
    sx, sy, sz = math.sin(a) * math.cos(el), math.cos(a) * math.cos(el), math.sin(el)
    nn = np.sqrt(gx ** 2 + gy ** 2 + 1)
    return np.clip((-gx * sx - gy * sy + sz) / nn, 0, 1)


kant = np.array(øst_nord(SENTER, *bredde_længde(C0, np.array([kant_c0[0]]), np.array([kant_c0[1]])))).ravel()
strand = np.array(øst_nord(SENTER, *bredde_længde(C0, np.array([strand_c0[0]]), np.array([strand_c0[1]])))).ravel()
print('stedet (kanten) og stranden (m fra lagenes midte):', kant.round(1), strand.round(1), flush=True)

data = {'R': R, 'sted': {'bredde': round(SENTER[0], 5), 'længde': round(SENTER[1], 5)}, 'lag': {}, 'hav': 0.0}
for k in (3, 2, 1, 0):
    half, n = LAG[k]
    px = 2 * half / n
    print(f'lag {k}: ±{half / 1000:g} km, {px:g} m pr. pixel', flush=True)
    øst, nord = gitter(half, n)
    h, lys, d, s, t = højder(øst, nord)
    if k <= 1:
        # Det fine (under lagets punkter): småbakker og sten på land, ikke under væsken, og næsten intet lige omkring
        # kanten og stranden (så ingen bule står foran øjet)
        ro = np.minimum(np.hypot(øst - kant[0], nord - kant[1]), np.hypot(øst - strand[0], nord - strand[1]))
        h = h + detalje(n, px, 0.5 if k == 0 else 1.5, 70 + k) * (d > 2.0) * (0.15 + 0.85 * smooth(15.0, 60.0, ro))
    lohi = gem_højde(h, f'titan-h{k}')
    gem_foto(lys if FOTO_PX[k] == n else ndimage.zoom(lys, FOTO_PX[k] / n, order=1), f'titan-f{k}', FOTO_PX[k])
    data['lag'][str(k)] = {'højde': f'titan-h{k}.png', 'foto': f'titan-f{k}.jpg', 'øst': [-half, half], 'nord': [-half, half], 'h': lohi, 'px': n}
    if k == 0:
        ii = lambda p_: (int((half - p_[1]) / px), int((p_[0] + half) / px))
        print(f'  højden ved kanten {h[ii(kant)]:.1f} m, ved stranden {h[ii(strand)]:.1f} m', flush=True)
        data['kant'] = {'øst': round(float(kant[0]), 1), 'nord': round(float(kant[1]), 1), 'h': round(float(h[ii(kant)]), 2), 'blik': round(NED_KOMPAS, 1)}
        data['strand'] = {'øst': round(float(strand[0]), 1), 'nord': round(float(strand[1]), 1), 'h': round(float(h[ii(strand)]), 2), 'blik': round(UD_KOMPAS, 1)}
    if KIG:
        Image.fromarray((skygge_billede(h, px) * 255).astype(np.uint8)).save(os.path.join(kilde, f'kig-skygge{k}.png'))
        kort = np.zeros(h.shape + (3,), np.uint8)
        g = np.clip(h / 400.0, 0, 1)
        kort[..., 0] = (60 + 180 * g).astype(np.uint8)
        kort[..., 1] = (50 + 150 * g).astype(np.uint8)
        kort[..., 2] = (40 + 90 * g).astype(np.uint8)
        vand = h < 0
        kort[vand] = np.stack([np.zeros_like(h), 40 + 0 * h, np.clip(200 + h * 1.0, 60, 220)], -1)[vand].astype(np.uint8)
        for p_ in (kant, strand):
            i_, j_ = int((half - p_[1]) / px), int((p_[0] + half) / px)
            if 3 <= i_ < n - 3 and 3 <= j_ < n - 3:
                kort[i_ - 3:i_ + 4, j_ - 3:j_ + 4] = [255, 40, 40]
        Image.fromarray(kort).save(os.path.join(kilde, f'kig-kort{k}.png'))
data['hMaks'] = round(float(PLATEAU + STIGNING * 140 + 120), 1)
# Floden (til skiltene i scenen): punkter langs flodens midte fra ca. 4 km nedstrøms til 1,5 km opstrøms for stedet
# (m fra lagenes midte), og et punkt midt i bugten ca. 2 km nede
tt = np.arange(KANT_T - 4.0, KANT_T + 1.5, 0.1)
fl = np.array([på_floden(x)[0] for x in tt])
fø, fn = øst_nord(SENTER, *bredde_længde(C0, fl[:, 0], fl[:, 1]))
bp, _, _ = på_floden(HOVED - 2.0)
bø, bn = øst_nord(SENTER, *bredde_længde(C0, np.array([bp[0]]), np.array([bp[1]])))
data['flod'] = {'ned': round(NED_KOMPAS, 1), 'ud': round(UD_KOMPAS, 1), 'linje': [[round(float(a), 1), round(float(b), 1)] for a, b in zip(fø, fn)], 'bugt': [round(float(bø[0]), 1), round(float(bn[0]), 1)]}
data['kilder'] = 'USGS: Cassinis radar (SAR-mosaikken til og med forbiflyvningen T104, januar 2015, 351 m pr. punkt). Kløftens dybde efter Poggiali m.fl. 2016 og havbunden efter Mastrogiuseppe m.fl. 2014. Højderne og jordens lysstyrke er tegnet af os.'
with open(os.path.join(ud, 'titan.json'), 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print('titan.json:', data['sted'], data['kant'], data['strand'], flush=True)
