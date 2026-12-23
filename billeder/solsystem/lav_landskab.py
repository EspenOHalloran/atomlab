# Laver lagene til "Stå på Mars" (Mars M8 i docs/plan-mars.md, js/solsystem/landskab.js): højdekort og fotos i
# fire lag om de steder, man kan stå, fra 1 m tæt på til ca. 0,17 km langt væk.
# Kør:  python3 lav_landskab.py <ud-mappe> [krater] [orig=mappe]   (kræver numpy, scipy, Pillow og rasterio)
# Kun vinduerne om stederne læses direkte over nettet (filerne er GeoTIFF i firkanter eller striber). Ligger en fil
# med samme navn i orig-mappen, læses den dér i stedet: Jezero-kortene ligger i striber på én række, så hver række er
# en forespørgsel (ca. 30 sekunder for 512 × 512 m af fotoet). Det går meget hurtigere at hente hele filen først
# (højderne 1,8 GB og fotoet 7,4 GB, ca. 19 MB/s i skyen i oktober 2026).
#
#   USGS (https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/, Gale under Mars/):
#   MSL/MSL_Gale_DEM_Mosaic_1m_v3.tif          Højder ved Gale, 1 m pr. pixel (Calef og Parker, JPL/USGS, af HRSC,
#                                              CTX og HiRISE). Mærkes CC BY-SA 3.0 IGO for en sikkerheds skyld (HRSC).
#   MSL/MSL_Gale_Orthophoto_Mosaic_25cm_v3.tif Foto ved Gale, 25 cm pr. pixel, gråt (HiRISE: NASA/JPL-Caltech/UArizona)
#   CTX_EZs/Gale_CTX_BlockAdj_dd.tif           Foto over hele Gale, ca. 5 m pr. pixel, gråt (CTX: NASA/JPL/MSSS)
#   Langt væk bruges højdekortet fra lav_steder.py (HRSC+MOLA, ../mars-gale-hoejde-2k.png).
#
#   Jezero (M8b), Mars 2020's landingskort (USGS Astrogeology, Mars 2020 Terrain Relative Navigation):
#   mars2020_trn/HiRISE/JEZ_hirise_soc_006_DTM_…_1m_….tif     Højder, 1 m pr. pixel, ca. 21 × 21 km (HiRISE: NASA/JPL-Caltech/UArizona)
#   mars2020_trn/HiRISE/JEZ_hirise_soc_006_orthoMosaic_25cm_….tif   Foto, 25 cm pr. pixel, gråt
#   (HiRISE-kortene: Fergason, Galuszka, Hare og Mayer, USGS 2020, lavet til kortet over farlige steder ved landingen)
#   mars2020_trn/CTX/ScienceInvestigationMaps_JPL/M20_JezeroCrater_CTXDEM_20m.tif   Højder, 20 m pr. pixel, ca. 89 × 101 km
#                                              (Mars 2020 Science Investigation CTX DEM Mosaic, F. Calef, PDS 2021, CTX:
#                                              NASA/JPL-Caltech/MSSS), fylder mellemlaget ud, hvor HiRISE ikke når
#   Mars/CTX_EZs/Jezero_CTX_BlockAdj_dd.tif    Foto over hele Jezero, ca. 5 m pr. pixel, gråt (CTX: NASA/JPL/MSSS)
#   mars2020_trn/CTX/DTM_MOLAtopography_DeltaGeoid_20m_Jezero_<F05X|J03X|J21_J22X>_v7pt1_Eqc_latTs0_lon0.tif
#                                              Tre af CTX-striberne bag JPL's mosaik (USGS, Mars 2020 TRN, 20 m), kun
#                                              brugt til at fjerne sømmene i JPL's mosaik (se ret_søm nedenfor)
#   Langt væk ../mars-jezero-hoejde-2k.png (HRSC+MOLA) som ved Gale.
#
# Sømmene i JPL's CTX-mosaik (6. december 2026): Mosaikken er sat sammen af striber. Hvor en af USGS' striber møder en
# stribe, USGS ikke har, ligger der en tynd, lige streg: JPL har ladet højden glide ca. 3-35 m over ca. 500 m (en blød
# S-kurve, der slutter ca. 200 m før kanten) og har et lille trin ved selve kanten. Tre steder i lag 2: ved F05X' østkant
# (ca. 77,8° Ø, hen over kraterbunden), J21J22's vestkant (ca. 77,05° Ø) og J03X' vestkant nord for 18,57° N. USGS-striben
# er ren helt ud til kanten, så ret_søm bruger striben i den sidste km før kanten og løfter JPL's anden side med den målte
# forskel, der falder blødt til 0 over 8 km. Ved hjælp: python3 lav_landskab.py <ud-mappe> jezero lag2 [orig=mappe] laver
# kun lag 2's højdekort, højderne i jezero.json og detaljekortene om (fotoene og lag 0 og 1 røres ikke: sømmene ligger
# mere end 5 km uden for dem). Det kræver HiRISE-højderne (1,8 GB) i orig-mappen eller læst over nettet.
# Tilbage (ingen USGS-stribe på den anden side): sømmen i det nordvestlige hjørne af lag 2 (ca. 77,0° Ø, 18,57-18,8° N),
# kanten af et udglattet felt ved ca. 77,1° Ø (18,6-18,75° N), de sidste ca. 600 m af J21J22-sømmen ved lag 2's sydkant
# og en svag søm syd for F05X (ca. 77,85° Ø, syd for 18,05° N). Ingen af dem ligger i krateret.
#
# Detaljekortet til stoppet på flybyen (M8b, resten af M7b): Lag 2 regnes i meter fra nulpunktet, og meterne er en
# lige skalering af bredde og længde (se Retningerne nedenfor). Derfor er lag 2 også et kort i bredde og længde, og
# det gemmes igen som detaljekort til det lokale net på kloden (../mars-<krater>-detalje-hoejde-2k/1k.png, samme
# højder som lav_steder.py: HØJDE_MIN til HØJDE_MAX i trin på ca. 3,7 m). Grænserne skrives ud og skal stå som
# detalje i LOKALE i js/kosmos/mars.js.
#
# Lagene (forslag i planen, M8a): Hvert sted har et lag 0 (2 × 2 km) og et lag 1 (8 × 8 km). Lag 2 (64 × 64 km) og
# lag 3 (stedets kort fra lav_steder.py, ca. 356 × 356 km) deles af stederne ved samme krater.
#
# Retningerne: Alle lag regnes i meter mod øst og nord fra kraterets nulpunkt (REF): øst = R·cos(bredde₀)·Δlængde og
# nord = R·Δbredde (R = 3.396.190 m, den kugle, USGS' kort er lavet til). Det er en lige skalering af USGS' kort, så
# intet skal projiceres om. js/solsystem/landskab.js bruger samme regel. Grænserne skrives i <krater>.json.
#
# Huller: Hvor et lag ikke har data (fx uden for Gale-kortet), fyldes det med det grovere lag, og de to glider over i
# hinanden. Så har alle lag data overalt, og programmet behøver ingen maske.
#
# Skyggerne i fotoene: Fotoene fra kredsløb er taget om eftermiddagen, så Solens lys og skygger er malet ind. Programmet
# regner selv lyset ud fra højderne. Derfor fjernes den del af lysstyrken, der følger skråningerne i højdekortet: I
# firkanter regnes log(foto) ≈ a + b·hældning_øst + c·hældning_nord, og b·hældning_øst + c·hældning_nord trækkes fra.
# Det, der er mindre end højdekortets skarphed (sten, ribber i sandet), bliver tilbage.
# Lysstyrken: Hvert lag tilpasses det grovere lag (samme lysstyrke i snit), så de passer sammen, hvor de glider over.
# Fotoene gemmes som gråtoner, hvor 128 er lagets middel (programmet ganger med 2 · værdi).
import sys
import os
import json
import math
import numpy as np
from PIL import Image
from scipy import ndimage
import rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling

R = 3396190.0
USGS = '/vsicurl/https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/'
HØJDE_MIN, HØJDE_MAX = -8500.0, 21500.0  # lag 3: kortene fra lav_steder.py (som lav_mars.py)
# Kraterne. REF: nulpunktet (bredde, længde i grader øst), midten af lag 2. steder: hvor man står (rovernes stop
# fra NASA's kortdata, mars.nasa.gov/mmgis-maps/MSL/Layers/json/MSL_waypoints.json). fjern: lag 3 (nord, syd, vest,
# øst), som STEDER i lav_steder.py. Skal passe med LANDSKAB i js/kosmos/mars.js.
KRATERE = {
    'gale': {
        'ref': (-4.7515, 137.3735),
        'steder': {
            'naukluft': (-4.67837549, 137.3593593),   # stoppet ved sol 1301, hvor panoramaet PIA20332 er taget (4. april 2016, sol 1302)
            # 9 m fra Curiositys stop på sol 5073 (ca. 13. november 2026) mod sydvest, så roveren ses (M8c del 2). Lag 0
            # og 1 i gale.json er lavet om stoppet på sol 5045 (-4.82466475, 137.3876138), ca. 120 m herfra. Køres
            # værktøjet igen, lægges de om det nye sted.
            'curiosity': (-4.8261104, 137.38876119),
        },
        'fjern': (-2.4, -8.4, 134.8, 140.8),
        'fjern_fil': 'mars-gale-hoejde-{}.png',
        'dem': 'Mars/MSL/MSL_Gale_DEM_Mosaic_1m_v3.tif',
        'foto': 'Mars/MSL/MSL_Gale_Orthophoto_Mosaic_25cm_v3.tif',
        'ctx': 'Mars/CTX_EZs/Gale_CTX_BlockAdj_dd.tif',
    },
    # M8b. Nulpunktet ligger mellem stederne og lidt mod øst, så lag 2 (64 × 64 km) dækker hele krateret (midten
    # 18,408° N, 77,687° Ø, ca. 45 km bredt), deltaet og randen bag stederne. Stederne er Perseverances stop fra
    # mars.nasa.gov/mmgis-maps/M20/Layers/json/M20_waypoints.json.
    'jezero': {
        'ref': (18.44, 77.55),
        'steder': {
            'randen': (18.46946748, 77.29304719),  # sol 1301 (ca. 17. oktober 2024), randens inderside, −2.056 m
            'landing': (18.44462715, 77.45088572),  # Octavia E. Butler Landing (18. februar 2021), −2.570 m
        },
        'fjern': (21.4, 15.4, 74.5, 80.9),
        'fjern_fil': 'mars-jezero-hoejde-{}.png',
        'dem': 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_DTM_MOLAtopography_DeltaGeoid_1m_Eqc_latTs0_lon0_blend40.tif',
        'dem2': 'mars2020_trn/CTX/ScienceInvestigationMaps_JPL/M20_JezeroCrater_CTXDEM_20m.tif',
        # sømmene i dem2 (se øverst): stribe, kanten med sømmen, kun nord for (bredde) eller None
        'sømme': [
            ('mars2020_trn/CTX/DTM_MOLAtopography_DeltaGeoid_20m_Jezero_F05X_v7pt1_Eqc_latTs0_lon0.tif', 'øst', None),
            ('mars2020_trn/CTX/DTM_MOLAtopography_DeltaGeoid_20m_Jezero_J21_J22X_v7pt1_Eqc_latTs0_lon0.tif', 'vest', None),
            ('mars2020_trn/CTX/DTM_MOLAtopography_DeltaGeoid_20m_Jezero_J03X_v7pt1_Eqc_latTs0_lon0.tif', 'vest', 18.57),
        ],
        'foto': 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_orthoMosaic_25cm_Eqc_latTs0_lon0_first.tif',
        'ctx': 'Mars/CTX_EZs/Jezero_CTX_BlockAdj_dd.tif',
    },
}
# Lagene: halv bredde (m), pixel i højdekortet og i fotoet. Lag 0 og 1 for hvert sted, lag 2 for krateret.
LAG = {
    0: {'halv': 1024, 'højde': 2048, 'foto': 8192},  # 1 m og 0,25 m
    1: {'halv': 4096, 'højde': 2048, 'foto': 4096},  # 4 m og 2 m
    2: {'halv': 32768, 'højde': 4096, 'foto': 4096},  # 16 m og 16 m
}
FOTO3 = 4096  # lag 3: CTX over hele stedets kort (ca. 87 m pr. pixel)
LILLE = {'højde': 512, 'foto': 1024}  # testudgaver (TEST_HURTIG)

ud = sys.argv[1]
kun = next((a for a in sys.argv[2:3] if not a.startswith('orig=')), None)
orig = next((a[5:] for a in sys.argv[2:] if a.startswith('orig=')), None)
os.makedirs(ud, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    os.environ.setdefault('CURL_CA_BUNDLE', '/root/.ccr/ca-bundle.crt')
ENV = dict(GDAL_DISABLE_READDIR_ON_OPEN='YES', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif,.ovr', GDAL_HTTP_MAX_RETRY=5,
           GDAL_HTTP_RETRY_DELAY=2, GDAL_HTTP_MULTIRANGE='YES', GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES')


def grader(ref, øst, nord):
    # meter fra nulpunktet → (længde, bredde) i grader
    b0, l0 = ref
    return l0 + math.degrees(øst / (R * math.cos(math.radians(b0)))), b0 + math.degrees(nord / R)


def meter(ref, bredde, længde):
    b0, l0 = ref
    return R * math.cos(math.radians(b0)) * math.radians(længde - l0), R * math.radians(bredde - b0)


def kilde(fil):
    # Filen i orig-mappen, hvis den ligger dér, ellers direkte hos USGS
    lokal = orig and os.path.join(orig, os.path.basename(fil))
    return lokal if lokal and os.path.exists(lokal) else USGS + fil


def læs(fil, ref, midt, halv, n, metode, ingen=None):
    # Et kvadrat på 2·halv meter om midt (øst, nord), n × n pixel, nord øverst. Pixel uden data bliver NaN.
    lv, bs = grader(ref, midt[0] - halv, midt[1] - halv)
    lø, bn = grader(ref, midt[0] + halv, midt[1] + halv)
    with rasterio.Env(**ENV):
        with rasterio.open(kilde(fil)) as d:
            # kortets enheder pr. grad: grader, eller en ækvidistant cylinderprojektion (eqc) med meter, hvor
            # længden ganges med cos(lat_ts) (Jezero-kortet fra JPL har lat_ts = 18,4663°)
            if d.crs.is_geographic:
                fx = fy = 1
            else:
                p = d.crs.to_dict()
                assert p.get('proj') == 'eqc' and not p.get('lon_0') and not p.get('lat_0') and not p.get('x_0') and not p.get('y_0'), p
                fy = math.pi * p.get('R', R) / 180
                fx = fy * math.cos(math.radians(p.get('lat_ts', 0)))
            w = from_bounds(lv * fx, bs * fy, lø * fx, bn * fy, d.transform)
            a = d.read(1, window=w, out_shape=(n, n), resampling=metode, boundless=True,
                       fill_value=d.nodata if d.nodata is not None else 0).astype(np.float64)
            nd = d.nodata if ingen is None else ingen
    if nd is not None:
        a[(a == nd) | (a < -1e30)] = np.nan
    print('  ', os.path.basename(fil), a.shape, f'{np.isnan(a).mean() * 100:.1f} % uden data', flush=True)
    return a


def fyld(fin, grov):
    # Huller i fin fyldes med grov (samme størrelse), og de to glider over i hinanden på ca. 3 % af bredden
    mangler = np.isnan(fin)
    if not mangler.any():
        return fin
    if mangler.all():
        return grov.copy()
    afstand = ndimage.distance_transform_edt(~mangler)
    v = np.clip(afstand / max(8, fin.shape[0] * 0.03), 0, 1)
    v = v * v * (3 - 2 * v)
    return np.where(mangler, grov, v * fin + (1 - v) * np.where(mangler, 0, grov))


def glat(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def ret_søm(J, S, side, px, rækker=None):
    # Fjerner JPL's søm ved den ene kant af en USGS-stribe (se øverst). J: JPL's mosaik, S: striben, begge i samme gitter
    # (nord øverst, NaN uden data). side: 'øst' eller 'vest', den kant af S, hvor sømmen er. rækker: de rækker, der må
    # rettes (eller None). Mål i meter regnes om til pixel med px (m pr. pixel).
    if side == 'vest':
        J, S = J[:, ::-1], S[:, ::-1]  # så sømmen altid er ved østkanten
    n = J.shape[0]
    h = J.copy()
    bånd, glid = round(1000 / px), round(250 / px)  # S i stedet for J i den sidste km før kanten, J → S over 250 m
    e = np.full(n, -1)
    for y in range(n):
        v = np.flatnonzero(~np.isnan(S[y]))
        if len(v) >= 200:
            e[y] = v[-1]
    # Kun rækker, hvor kanten er stribens lange side (dér flytter den sig ca. 0,1 pixel pr. række, ved hjørnerne meget
    # mere). Kanten er lidt ujævn, så korte huller lukkes.
    ep = np.pad(e, 40, mode='edge')
    ok = e > 0
    for k in (10, 40):
        ok &= np.abs(ep[40 + k:40 + k + n] - ep[40 - k:40 - k + n]) <= 0.5 * k + 3
    if rækker is not None:
        ok &= rækker
    ok = ndimage.binary_closing(ok, np.ones(25), border_value=1) & (e > 0)
    for y in np.flatnonzero(ok):
        if e[y] < bånd + 6 or e[y] + 14 >= n or np.isnan(S[y, e[y] - bånd - 6:e[y] + 1]).any():
            ok[y] = False
    # Forskellen ved kanten: hver side forlænget med en ret linje (S fra de sidste 12 pixel, J fra pixel 2-13 efter kanten,
    # for JPL's trin ligger i pixel −1 til 1)
    u, u2 = np.arange(-12, 0), np.arange(2, 14)
    o = np.full(n, np.nan)
    for y in np.flatnonzero(ok):
        a, b = S[y, e[y] + u], J[y, e[y] + u2]
        if not (np.isnan(a).any() or np.isnan(b).any()):
            o[y] = np.polyval(np.polyfit(u, a, 1), 0.5) - np.polyval(np.polyfit(u2, b, 1), 0.5)
    m = ok & ~np.isnan(o)
    if not m.any():
        return h[:, ::-1] if side == 'vest' else h

    def langs(s):  # glattet langs kanten
        return ndimage.gaussian_filter1d(np.where(m, o, 0), s) / np.maximum(ndimage.gaussian_filter1d(m * 1.0, s), 1e-6)
    o_bred = langs(640 / px)  # falder til 0 over 8 km
    rest = langs(48 / px) - o_bred  # resten (hvad der skifter over få hundrede meter) falder til 0 over 500 m
    vægt = glat(ndimage.distance_transform_edt(ok) * px / 1600)  # glider ud over 1,6 km ved enderne
    print(f'   søm ved {side}kanten: {m.sum()} rækker, forskel {np.median(o[m]):.1f} m (5-95 %: '
          f'{np.percentile(o[m], 5):.1f} til {np.percentile(o[m], 95):.1f} m)', flush=True)
    xs = np.arange(n)
    B = 4  # kort overgang hen over kanten (±B pixel): hver side forlænget med en ret linje og blandet
    uu = np.arange(-B, B + 1)
    t = glat((uu + B) / (2.0 * B))
    for y in np.flatnonzero(vægt > 0):
        x = e[y]
        ws = glat((xs - (x - bånd)) / glid) * (xs <= x)
        ny = np.where(ws > 0, ws * np.nan_to_num(S[y]) + (1 - ws) * J[y], J[y])
        d = (xs - x) * px
        ny = np.where(xs > x, J[y] + o_bred[y] * (1 - glat(d / 8000)) + rest[y] * (1 - glat(d / 500)), ny)
        if not np.isnan(ny[x + u2]).any():  # (JPL uden data lige efter kanten: ingen overgang)
            ls = np.polyval(np.polyfit(u, S[y, x + u], 1), uu)
            lj = np.polyval(np.polyfit(u2, ny[x + u2], 1), uu)
            vs = np.where(uu <= 0, S[y, np.minimum(x + uu, n - 1)], ls)
            vj = np.where(uu >= 2, ny[np.minimum(x + uu, n - 1)], lj)
            ny[x + uu] = (1 - t) * vs + t * vj
        h[y] = vægt[y] * ny + (1 - vægt[y]) * J[y]
    h[np.isnan(J)] = np.nan
    return h[:, ::-1] if side == 'vest' else h


def skaler(a, n):
    # bilineært til n × n (pixelcentre på samme sted)
    if a.shape[0] == n:
        return a
    z = n / a.shape[0]
    return ndimage.zoom(a, z, order=1, mode='nearest', grid_mode=True)


def udsnit_af(grov, grov_midt, grov_halv, midt, halv, n):
    # Et udsnit af et grovere lag (samme retninger), bilineært, n × n
    N = grov.shape[0]
    px = 2 * grov_halv / N
    i = (np.arange(n) + 0.5) / n * 2 * halv - halv  # meter fra midten
    xs = (midt[0] + i - (grov_midt[0] - grov_halv)) / px - 0.5
    ys = ((grov_midt[1] + grov_halv) - (midt[1] - i)) / px - 0.5  # rækkerne går mod syd (i går mod nord)
    yy, xx = np.meshgrid(ys, xs, indexing='ij')
    return ndimage.map_coordinates(grov, [yy, xx], order=1, mode='nearest')


def uden_skygger(foto, højde, px_h, flise=96):
    # Fjerner den del af lysstyrken, der følger skråningerne i højdekortet (se øverst)
    f = np.log(np.maximum(foto, 1e-3))
    gy, gx = np.gradient(højde, px_h)  # gy: mod syd (rækkerne), gx: mod øst
    gx = ndimage.gaussian_filter(gx, 0.7)
    gn = -ndimage.gaussian_filter(gy, 0.7)
    n = højde.shape[0]
    k = max(1, n // flise)
    B = np.zeros((k, k)); C = np.zeros((k, k))
    for i in range(k):
        for j in range(k):
            sl = (slice(i * n // k, (i + 1) * n // k), slice(j * n // k, (j + 1) * n // k))
            ff = skaler_blok(f, n, sl)
            X = np.stack([np.ones(ff.size), gx[sl].ravel(), gn[sl].ravel()], 1)
            if np.std(gx[sl]) + np.std(gn[sl]) < 1e-4:
                continue
            c, *_ = np.linalg.lstsq(X, ff.ravel(), rcond=None)
            B[i, j], C[i, j] = c[1], c[2]
    # glatte koefficienter (ingen kanter mellem firkanterne), i fotoets størrelse
    Bf = skaler(ndimage.zoom(B, n / k, order=1, grid_mode=True, mode='nearest'), foto.shape[0])
    Cf = skaler(ndimage.zoom(C, n / k, order=1, grid_mode=True, mode='nearest'), foto.shape[0])
    korr = Bf * skaler(gx, foto.shape[0]) + Cf * skaler(gn, foto.shape[0])
    print(f'   skygger fjernet: hældning forklarede {np.std(korr):.3f} i log(lysstyrke)', flush=True)
    return np.exp(f - korr)


def skaler_blok(f, n, sl):
    # fotoet (større end højdekortet) i højdekortets pixel for en firkant
    s = f.shape[0] // n
    blok = f[sl[0].start * s:sl[0].stop * s, sl[1].start * s:sl[1].stop * s]
    return blok.reshape(blok.shape[0] // s, s, blok.shape[1] // s, s).mean((1, 3)) if s > 1 else blok


def tilpas(fin, grov_udsnit, faktor):
    # Samme lysstyrke i snit som det grovere lag, så lagene passer sammen, hvor de glider over. faktor: hvor mange af
    # fin's pixel der går på én pixel i det grovere lag (forholdet regnes på det grovere lags skala).
    s = 2.0 * faktor
    g = ndimage.gaussian_filter(grov_udsnit, s)
    fg = ndimage.gaussian_filter(fin, s)
    return fin * ndimage.gaussian_filter(g / np.maximum(fg, 1e-3), s)


def gem_højde(h, navn, lille=True):
    lo, hi = float(np.floor(h.min() - 1)), float(np.ceil(h.max() + 1))
    for n, fil in [(h.shape[0], navn + '.png')] + ([(LILLE['højde'], navn + '-lille.png')] if lille else []):
        x = skaler_ned(h, n)
        v = np.clip(np.round((x - lo) / (hi - lo) * 65535), 0, 65535).astype(np.uint32)
        rg = np.zeros(x.shape + (3,), np.uint8)
        rg[..., 0] = v >> 8
        rg[..., 1] = v & 255
        Image.fromarray(rg, 'RGB').save(os.path.join(ud, fil), optimize=True)
        print('  ', fil, f'{os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB', flush=True)
    return [lo, hi]


def skaler_ned(a, n):
    if a.shape[0] == n:
        return a
    s = a.shape[0] // n
    return a.reshape(n, s, n, s).mean((1, 3))


def gem_foto(f, navn, størrelser):
    # 128 = lagets middel (programmet ganger med 2 · værdi)
    m = np.nanmean(f)
    for n, fil in størrelser:
        x = skaler_ned(f, n) / m * 128
        Image.fromarray(np.clip(np.round(x), 0, 255).astype(np.uint8), 'L').save(os.path.join(ud, fil), quality=90)
        print('  ', fil, f'{os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB', flush=True)


def kort_fra_png(fil):
    a = np.asarray(Image.open(fil).convert('RGB')).astype(np.float64)
    return (a[..., 0] * 256 + a[..., 1]) / 65535 * (HØJDE_MAX - HØJDE_MIN) + HØJDE_MIN


def gem_detalje(kid, ref, h2):
    # Detaljekortet til det lokale net på kloden (se øverst): lag 2 med klodens højder (som lav_steder.py)
    d_vest, d_syd = grader(ref, -LAG[2]['halv'], -LAG[2]['halv'])
    d_øst, d_nord = grader(ref, LAG[2]['halv'], LAG[2]['halv'])
    for n in (2048, 1024):
        x = skaler_ned(h2, n)
        assert HØJDE_MIN <= x.min() and x.max() <= HØJDE_MAX
        v = np.clip(np.round((x - HØJDE_MIN) / (HØJDE_MAX - HØJDE_MIN) * 65535), 0, 65535)
        v = np.minimum(np.round(v / 8) * 8, 65535).astype(np.uint32)
        rg = np.zeros((n, n, 3), np.uint8)
        rg[..., 0] = v >> 8
        rg[..., 1] = v & 255
        fil = os.path.join(ud, '..', f'mars-{kid}-detalje-hoejde-{"2k" if n == 2048 else "1k"}.png')
        Image.fromarray(rg, 'RGB').save(fil, optimize=True)
        print('  ', os.path.basename(fil), f'{os.path.getsize(fil) / 1e6:.2f} MB', flush=True)
    print(f'   detalje i LOKALE: {{ nord: {d_nord:.6f}, syd: {d_syd:.6f}, vest: {d_vest:.6f}, øst: {d_øst:.6f} }}', flush=True)


def lag2_højde(K, ref, g3):
    # Lag 2's højder (16 m): HiRISE, hvor det findes, ellers (Jezero) CTX med sømmene rettet, ellers g3 (lag 3)
    L = LAG[2]
    midt2 = (0.0, 0.0)
    if 'dem2' in K:  # Jezero: CTX (20 m) mellem HiRISE og lag 3
        ctx = læs(K['dem2'], ref, midt2, L['halv'], L['højde'], Resampling.bilinear)
        px = 2 * L['halv'] / L['højde']
        nord = L['halv'] - (np.arange(L['højde']) + 0.5) * px  # rækkernes meter mod nord
        bredde = ref[0] + np.degrees(nord / R)
        for fil, side, nord_for in K.get('sømme', []):
            S = læs(fil, ref, midt2, L['halv'], L['højde'], Resampling.bilinear)
            ctx = ret_søm(ctx, S, side, px, None if nord_for is None else bredde > nord_for)
        g3 = fyld(ctx, g3)
    return fyld(læs(K['dem'], ref, midt2, L['halv'], L['højde'], Resampling.average), g3)


def lag3_kort(K, ref):
    # Lag 3 (stedets kort fra lav_steder.py) og en funktion, der giver et kvadrat af det i lag 2's retninger
    N, S, V, Ø = K['fjern']
    mappe = os.path.dirname(os.path.abspath(__file__))
    h3 = kort_fra_png(os.path.join(mappe, K['fjern_fil'].format('2k')))
    øv, ns = meter(ref, S, V)
    øø, nn = meter(ref, N, Ø)

    def h3_ved(midt, halv, n):
        i = (np.arange(n) + 0.5) / n * 2 * halv - halv
        e = midt[0] + i
        no = midt[1] - i
        xs = (e - øv) / (øø - øv) * h3.shape[1] - 0.5
        ys = (nn - no) / (nn - ns) * h3.shape[0] - 0.5
        yy, xx = np.meshgrid(ys, xs, indexing='ij')
        return ndimage.map_coordinates(h3, [yy, xx], order=1, mode='nearest')
    return h3, (øv, øø, ns, nn), h3_ved


def lag3_foto(K, kid, data, grænser, h3_ved):
    # Lag 3's foto: CTX over hele stedets kort (huller fyldes med middel og glider ud)
    øv, øø, ns, nn = grænser
    print(' lag 3 foto', flush=True)
    halv3 = max(øø - øv, nn - ns) / 2
    midt3 = ((øv + øø) / 2, (ns + nn) / 2)
    f3 = læs(K['ctx'], tuple(data['ref']), midt3, halv3, FOTO3, Resampling.average, ingen=0)
    f3 = fyld(f3, np.full_like(f3, np.nanmean(f3)))
    f3 = uden_skygger(f3, skaler(h3_ved(midt3, halv3, FOTO3 // 2), FOTO3 // 2), 2 * halv3 / (FOTO3 // 2))
    data['lag']['3']['foto_øst'] = [midt3[0] - halv3, midt3[0] + halv3]
    data['lag']['3']['foto_nord'] = [midt3[1] - halv3, midt3[1] + halv3]
    gem_foto(f3, f'{kid}-f3', [(FOTO3, f'{kid}-f3.jpg'), (LILLE['foto'], f'{kid}-f3-lille.jpg')])
    return f3, midt3, halv3


# Kun lag 2's højder om (fx efter at sømmene ved Jezero er rettet), så fotoene og lag 0 og 1 ikke laves om:
# python3 lav_landskab.py <ud-mappe> jezero lag2 [orig=mappe]. Skriver <krater>-h2.png og -lille.png, højderne i
# <krater>.json og detaljekortene.
if 'lag2' in sys.argv[3:]:
    K = KRATERE[kun]
    with open(os.path.join(ud, f'{kun}.json')) as fil:
        data = json.load(fil)
    ref = tuple(data['ref'])
    assert ref == K['ref']
    _, _, h3_ved = lag3_kort(K, ref)
    h2 = lag2_højde(K, ref, h3_ved((0.0, 0.0), LAG[2]['halv'], LAG[2]['højde']))
    data['lag']['2']['h'] = gem_højde(h2, f'{kun}-h2')
    gem_detalje(kun, ref, h2)
    with open(os.path.join(ud, f'{kun}.json'), 'w') as fil:
        json.dump(data, fil, ensure_ascii=False, indent=1)
    sys.exit(0)


# Kun lag 3's foto om, når højderne langt væk (lav_steder.py) er ændret (skråningerne trækkes fra i fotoet):
# python3 lav_landskab.py <ud-mappe> gale foto3 [orig=mappe]. Kør også lag2, for hullerne i lag 2 er fyldt med lag 3.
if 'foto3' in sys.argv[3:]:
    with open(os.path.join(ud, f'{kun}.json')) as fil:
        data = json.load(fil)
    _, grænser3, h3_ved = lag3_kort(KRATERE[kun], tuple(data['ref']))
    lag3_foto(KRATERE[kun], kun, data, grænser3, h3_ved)
    sys.exit(0)


# Kun detaljekortet ud fra et færdigt lag 2 (<krater>-h2.png og <krater>.json i ud-mappen), fx ved Gale, så de andre
# lag ikke laves om:  python3 lav_landskab.py <ud-mappe> gale detalje
if 'detalje' in sys.argv[3:]:
    with open(os.path.join(ud, f'{kun}.json')) as fil:
        data = json.load(fil)
    L2 = data['lag']['2']
    a = np.asarray(Image.open(os.path.join(ud, L2['højde'])).convert('RGB')).astype(np.float64)
    h2 = L2['h'][0] + (a[..., 0] * 256 + a[..., 1]) / 65535 * (L2['h'][1] - L2['h'][0])
    assert L2['øst'] == [-LAG[2]['halv'], LAG[2]['halv']] and L2['nord'] == L2['øst'] and h2.shape[0] == LAG[2]['højde']
    gem_detalje(kun, tuple(data['ref']), h2)
    sys.exit(0)


for kid, K in KRATERE.items():
    if kun and kun != kid:
        continue
    ref = K['ref']
    print(kid, flush=True)
    data = {'ref': list(ref), 'R': R, 'lag': {}, 'steder': {}}
    # ---- Lag 3: stedets kort fra lav_steder.py (lat/lon-grænser) som et lag i samme retninger ----
    # Lag 3 som et kvadrat om nulpunktet (h3_ved, til at fylde huller i lag 2): resample fra lat/lon-kortet
    h3, (øv, øø, ns, nn), h3_ved = lag3_kort(K, ref)
    data['lag']['3'] = {'højde': K['fjern_fil'], 'øst': [øv, øø], 'nord': [ns, nn], 'h': [HØJDE_MIN, HØJDE_MAX], 'global': True,
                        'foto': f'{kid}-f3.jpg'}

    # Lag 3's foto: CTX over hele stedets kort
    f3, midt3, halv3 = lag3_foto(K, kid, data, (øv, øø, ns, nn), h3_ved)

    # ---- Lag 2: Gale-kortet (16 m), huller fra lag 3 ----
    print(' lag 2', flush=True)
    L = LAG[2]
    midt2 = (0.0, 0.0)
    g3 = h3_ved(midt2, L['halv'], L['højde'])
    h2 = lag2_højde(K, ref, g3)
    data['lag']['2'] = {'højde': f'{kid}-h2.png', 'foto': f'{kid}-f2.jpg', 'øst': [-L['halv'], L['halv']], 'nord': [-L['halv'], L['halv']],
                        'h': gem_højde(h2, f'{kid}-h2')}
    f2 = læs(K['foto'], ref, midt2, L['halv'], L['foto'], Resampling.average, ingen=0)
    ctx2 = læs(K['ctx'], ref, midt2, L['halv'], L['foto'], Resampling.average, ingen=0)
    f3u = udsnit_af(f3, midt3, halv3, midt2, L['halv'], L['foto'])
    ctx2 = tilpas(fyld(ctx2, f3u), f3u, (2 * halv3 / FOTO3) / (2 * L['halv'] / L['foto']))
    f2 = tilpas(fyld(f2, ctx2), ctx2, 1)
    f2 = uden_skygger(f2, h2, 2 * L['halv'] / L['højde'])
    gem_foto(f2, f'{kid}-f2', [(L['foto'], f'{kid}-f2.jpg'), (LILLE['foto'], f'{kid}-f2-lille.jpg')])

    # ---- Lag 1 og 0 for hvert sted ----
    for sid, (b, l) in K['steder'].items():
        midt = meter(ref, b, l)
        data['steder'][sid] = {'bredde': b, 'længde': l, 'øst': midt[0], 'nord': midt[1]}
        grov_h, grov_midt, grov_halv = h2, midt2, LAG[2]['halv']
        grov_f, grov_fhalv = f2, LAG[2]['halv']
        for k in (1, 0):
            L = LAG[k]
            print(f' {sid} lag {k}', flush=True)
            g = udsnit_af(grov_h, grov_midt, grov_halv, midt, L['halv'], L['højde'])
            h = fyld(læs(K['dem'], ref, midt, L['halv'], L['højde'], Resampling.average if k else Resampling.bilinear), g)
            navn = f'{kid}-{sid}-h{k}'
            data['lag'][f'{sid}{k}'] = {'højde': navn + '.png', 'foto': f'{kid}-{sid}-f{k}.jpg', 'øst': [midt[0] - L['halv'], midt[0] + L['halv']],
                                         'nord': [midt[1] - L['halv'], midt[1] + L['halv']], 'h': gem_højde(h, navn)}
            f = læs(K['foto'], ref, midt, L['halv'], L['foto'], Resampling.average, ingen=0)
            gu = udsnit_af(grov_f, grov_midt, grov_fhalv, midt, L['halv'], L['foto'])
            f = tilpas(fyld(f, gu), gu, (2 * grov_fhalv / grov_f.shape[0]) / (2 * L['halv'] / L['foto']))
            f = uden_skygger(f, h, 2 * L['halv'] / L['højde'])
            størrelser = [(L['foto'], f'{kid}-{sid}-f{k}' + ('-8k' if L['foto'] == 8192 else '') + '.jpg')]
            if L['foto'] == 8192:
                størrelser.append((4096, f'{kid}-{sid}-f{k}.jpg'))
            størrelser.append((LILLE['foto'], f'{kid}-{sid}-f{k}-lille.jpg'))
            gem_foto(f, f'{kid}-{sid}-f{k}', størrelser)
            grov_h, grov_midt, grov_halv = h, midt, L['halv']
            grov_f, grov_fhalv = f, L['halv']
    gem_detalje(kid, ref, h2)
    data['hMaks'] = float(np.ceil(h3.max()))  # den højeste højde (m), så skyggerne kan stoppe tidligt
    with open(os.path.join(ud, f'{kid}.json'), 'w') as fil:
        json.dump(data, fil, ensure_ascii=False, indent=1)
    print('færdig', kid, flush=True)
