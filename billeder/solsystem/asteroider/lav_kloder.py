# Laver kortene og højderne til Vesta og Ceres (docs/drejebog-asteroidebaeltet.md, byggetrin A3).
# Kør:  python3 -I lav_kloder.py <kilde-mappe> <ud-mappe> [vesta] [ceres] [dawn]
#       (dawn: Dawns vej fra JPL Horizons, skriver js/data/asteroider/dawn-vej-tal.js)
# (kræver numpy, scipy og Pillow. Kilderne, i alt ca. 1,6 GB, hentes til kilde-mappen, hvis de mangler)
#
# Kilderne er Dawns kort og højder fra DLR (Roatsch, Preusker m.fl.) hos USGS (docs/fakta-asteroidebaeltet.md, afsnit 5):
#   Vesta: radius i meter (93 m pr. pixel) og billedet (60 m), -180° til 180° Ø (IAU's system fra 2015).
#   Ceres: højden i meter over 470 km (137 m) og billedet (140 m). Højderne går fra 0° til 360° med 180° i midten,
#   billedet fra -180° til 180° (det rulles en halv omgang, så begge har 180° i midten).
#
# Det, der rettes (alt andet er Dawns målinger):
# - Vestas højder har en søm ved 150° Ø (kanten i Dawn-holdets gamle koordinater): 9 søjler regnes ud fra naboerne.
# - Nord for ca. 76° N er der ingen højder på Vesta (vintermørke), kun gæt med takker. De glattes (74-80° N).
# - Billederne er fotos med skygger fra Solen dengang. Programmet regner selv lyset ud fra højderne, så skyggerne fjernes:
#   Billedet deles med det lys, som højdernes skrå sider giver. Solens retning findes i billedet selv (en lineær
#   tilpasning af lysstyrken til hældningen mod øst og nord i et vindue på ca. 25 km). Tilbage er, hvor lys jorden er.
# - Slagskyggerne, hvor billedet er næsten sort, fyldes med jorden omkring dem.
# - Ved Ceres' poler dæmpes forskellene (lav sol dengang), og syd for ca. 80° S er farven jævn (intet billede).
# - Lysstyrken pr. breddegrad jævnes (mod nord er billedet mørkt), og nord for 50-64° N på Vesta er farven jævn (gættet).
#
# Kortene er gråtoner med middelværdien MIDT (så en mark med middelfarven har samme tal overalt, også i de lokale kort).
# Højderne er 16 bit i rød og grøn: 0 = MIN, 65535 = MAKS (de samme tal som i js/data/asteroider/kloder.js).
import os
import sys
import json
import urllib.request
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates

Image.MAX_IMAGE_PIXELS = None
ind, ud = sys.argv[1], sys.argv[2]
valgt = sys.argv[3:] or ['vesta', 'ceres']
os.makedirs(ind, exist_ok=True)
os.makedirs(ud, exist_ok=True)
S3 = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/'
AGENT = {'User-Agent': 'Mozilla/5.0 (compatible; image-fetch/1.0)'}  # et generelt navn: projektets navn sendes ikke til andre sider
MIDT = 0.42  # middelværdien i kortene (0-1): plads til steder, der er over dobbelt så lyse
RAD = np.pi / 180

KLODER = {
    'vesta': {
        'højder': ('mosaic/Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif', 69785, '<f4', 8640, 17280),
        'billede': 'mosaic/Vesta_Dawn_FC_HAMO_Mosaic_Global_74ppd.tif',
        'radius': 255000.0, 'min': -43200.0, 'maks': 38100.0, 'midte': 0,
        # Rheasilvia set lige nedefra (stereografisk) ud til 35° S, og Snemanden (nord, syd, vest, øst)
        'syd': -35.0,
        'steder': {'snemand': (27.0, -3.0, 328.0, 362.0)},
    },
    'ceres': {
        'højder': ('mosaic/Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif', 87217, '<i2', 10800, 21600),
        'billede': 'wms_basemaps/asteroid_belt/Ceres/Ceres_Dawn_FC_DLR_global_59ppd_Feb2016.tif',
        'radius': 470000.0, 'min': -30000.0, 'maks': 20000.0, 'midte': 180,
        'syd': None,
        'steder': {'occator': (29.0, 11.0, 230.0, 249.0), 'ahuna': (-3.0, -18.0, 308.0, 324.0)},
    },
}


def hent(sti):
    lokal = os.path.join(ind, os.path.basename(sti))
    if not os.path.exists(lokal):
        print('henter', sti)
        with urllib.request.urlopen(urllib.request.Request(S3 + sti, headers=AGENT)) as r, open(lokal + '.del', 'wb') as f:
            while b := r.read(1 << 22):
                f.write(b)
        os.rename(lokal + '.del', lokal)
    return lokal


def ned(a, b, h):
    return np.asarray(Image.fromarray(a.astype(np.float32)).resize((b, h), Image.BOX))


def glat01(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def sløret(a, sx, sy, rundt):
    # Et rundt vindue på kuglen: sx er en bredde pr. række (pixel), sy er ens for alle rækker
    m = 'wrap' if rundt else 'nearest'
    u = np.stack([gaussian_filter1d(a[j], sx[j], mode=m) for j in range(a.shape[0])])
    return gaussian_filter1d(u, sy, axis=0, mode='nearest')


def hældning(h, kmx, kmy, rundt):
    # Meter pr. meter mod øst og nord. kmx: en pixel i km pr. række
    x = np.pad(h, ((0, 0), (1, 1)), mode='wrap' if rundt else 'edge')
    y = np.pad(h, ((1, 1), (0, 0)), mode='edge')
    return (x[:, 2:] - x[:, :-2]) / (2000 * kmx[:, None]), (y[:-2] - y[2:]) / (2000 * kmy)


def udenSkygger(I, gx, gy, sx, sy, rundt):
    # Hvor lys jorden er: I delt med lyset fra de skrå sider (lokal tilpasning). Giver (jorden om 1, den store lysstyrke)
    s = lambda a: sløret(a, sx, sy, rundt)
    stor = np.maximum(s(I), 1e-4)
    r = I / stor - 1
    xx, xy, yy, rx, ry = s(gx * gx), s(gx * gy), s(gy * gy), s(np.clip(r, -0.8, 1) * gx), s(np.clip(r, -0.8, 1) * gy)
    e = 1e-4  # (næsten flade steder: ingen rettelse)
    det = (xx + e) * (yy + e) - xy * xy
    a, b = (rx * (yy + e) - ry * xy) / det, (ry * (xx + e) - rx * xy) / det
    lys = np.clip(1 + a * gx + b * gy, 0.3, 2.2)
    jord = np.clip((r + 1) / lys, 0.45, 6)
    # Slagskyggerne (næsten sorte) siger intet om jorden: de fyldes med middel af jorden omkring dem
    m = glat01((r + 1 - 0.3) / 0.25)
    sm = lambda a: sløret(a, sx / 2, sy / 2, rundt)
    fyld = (sm(jord * m) + 1e-3 * s(jord)) / (sm(m) + 1e-3)
    return jord * m + fyld * (1 - m), stor


def gem16(h, k, navn):
    t = np.rint((np.clip(h, k['min'], k['maks']) - k['min']) / (k['maks'] - k['min']) * 65535)
    t = np.minimum(np.rint(t / 4) * 4, 65532).astype(np.uint16)  # trin på 3-5 m er nok (filen bliver mindre)
    rgb = np.dstack([t >> 8, t & 255, np.zeros_like(t)]).astype(np.uint8)
    sti = os.path.join(ud, navn)
    Image.fromarray(rgb).save(sti, optimize=True)
    print(f'  {navn}: {rgb.shape[1]} x {rgb.shape[0]}, {os.path.getsize(sti) / 1e6:.2f} MB, {h.min() / 1000:.1f} til {h.max() / 1000:.1f} km')


def gemKort(a, navn, kvalitet=86):
    sti = os.path.join(ud, navn)
    Image.fromarray(np.rint(np.clip(a * MIDT, 0, 1) * 255).astype(np.uint8)).save(sti, quality=kvalitet, optimize=True)
    print(f'  {navn}: {a.shape[1]} x {a.shape[0]}, {os.path.getsize(sti) / 1e6:.2f} MB, middel {np.clip(a * MIDT, 0, 1).mean():.3f}')


def lav(id):
    k = KLODER[id]
    sti, start, dtype, H0, B0 = k['højder']
    R = k['radius'] / 1000
    print(id)
    h = np.array(np.memmap(hent(sti), np.uint8, 'r', offset=start, shape=(H0 * B0 * int(dtype[-1]),)).view(dtype).reshape(H0, B0), dtype=np.float32)
    if id == 'vesta':
        h -= k['radius']
        a, b = 15834, 15846  # sømmen ved 150° Ø
        t = np.linspace(0, 1, b - a + 1)[None, :]
        h[:, a:b + 1] = h[:, a:a + 1] * (1 - t) + h[:, b:b + 1] * t
    I = np.asarray(Image.open(hent(k['billede'])).convert('L'))
    if id == 'ceres':
        I = np.roll(I, I.shape[1] // 2, axis=1)  # 180° i midten som højderne
    ppg = B0 / 360  # pixel pr. grad i højderne
    ppgI = I.shape[1] / 360
    vest0 = k['midte'] - 180  # længden ved kortets venstre kant

    # Hele kloden: 4096 x 2048
    B, H = 4096, 2048
    bredde = 90 - (np.arange(H) + 0.5) * 180 / H
    kmy = np.pi * R / H
    cosb = np.maximum(np.cos(bredde * RAD), 0.02)
    kmx = kmy * cosb
    hk = ned(h, B, H).astype(np.float64)
    if id == 'vesta':
        w = glat01((bredde - 74) / 6)[:, None]
        hk = hk * (1 - w) + sløret(hk, np.minimum(5 / kmx, 500), 5 / kmy, True) * w
    hk[0], hk[-1] = hk[0].mean(), hk[-1].mean()
    Ik = ned(I, B, H).astype(np.float64) / 255
    Σ = 25.0  # km
    gx, gy = hældning(hk, kmx, kmy, True)
    jord, stor = udenSkygger(Ik, gx, gy, np.minimum(Σ / kmx, 500), Σ / kmy, True)
    # Den store lysstyrke uden breddegradernes forskel (Solens højde dengang)
    pr = gaussian_filter1d(np.median(stor, axis=1), 6 / (180 / H))
    storN = np.clip(stor / np.maximum(pr, 1e-3)[:, None], 0.6, 1.6)
    if id == 'vesta':
        w = glat01((bredde - 50) / 14)[:, None]
        storN, jord = storN * (1 - w) + w, jord * (1 - w) + w
    else:
        # Ceres' poler: lav sol dengang (hvide kratervægge) og intet billede syd for ca. 82° S. Forskellene dæmpes til 30 %
        w = np.maximum(glat01((bredde - 50) / 16), glat01((-bredde - 44) / 18))[:, None]
        svag = lambda a: 1 + 0.3 * (np.clip(a, 0.75, 1.3) - 1)
        tom = glat01((-bredde - 74) / 6)[:, None]
        storN, jord = storN * (1 - w) + svag(storN) * w, jord * (1 - w) + svag(jord) * w
        storN, jord = storN * (1 - tom) + tom, jord * (1 - tom) + tom
    farve = jord * storN
    norm = np.average(farve, weights=np.repeat(cosb[:, None], B, 1))
    farve /= norm
    farve[0], farve[-1] = farve[0].mean(), farve[-1].mean()
    gem16(hk, k, f'{id}-hoejde-4k.png')
    gem16(ned(hk, 2048, 1024), k, f'{id}-hoejde-2k.png')
    gemKort(farve, f'{id}-kort-4k.jpg')
    gemKort(ned(farve, 2048, 1024), f'{id}-kort-2k.jpg')

    # Et udsnit eller et polkort: højderne og billedet i fuld opløsning ved (bredde, længde) i grader
    def slåOp(a, pp, b, l, orden=1):
        y = (90 - b) * pp - 0.5
        x = ((l - vest0) % 360) * pp - 0.5
        return map_coordinates(a, [np.clip(y, 0, a.shape[0] - 1), x], order=orden, mode='grid-wrap')

    def tæt(b, l, kmx, kmy, rundt=False):
        hs = slåOp(h, ppg, b, l)
        Is = slåOp(I.astype(np.float32), ppgI, b, l).astype(np.float64) / 255
        # den store lysstyrke er klodens, så stedet har klodens farve ved kanten
        gx, gy = hældning(hs, kmx, kmy, rundt)
        j, _ = udenSkygger(Is, gx, gy, np.minimum(12 / kmx, 400), 12 / kmy, rundt)
        s = map_coordinates(storN, [np.clip((90 - b) * H / 180 - 0.5, 0, H - 1), ((l - vest0) % 360) * B / 360 - 0.5], order=1, mode='grid-wrap')
        return hs, j * s / norm

    for navn, (nord, syd, vest, øst) in k['steder'].items():
        N = 1024
        b = nord - (np.arange(N) + 0.5) / N * (nord - syd)
        l = vest + (np.arange(N) + 0.5) / N * (øst - vest)
        kx = (øst - vest) * RAD * R * np.cos(b * RAD) / N
        hs, f = tæt(np.repeat(b[:, None], N, 1), np.repeat(l[None, :], N, 0), kx, (nord - syd) * RAD * R / N)
        gem16(hs, k, f'{id}-{navn}-hoejde-1k.png')
        gemKort(f, f'{id}-{navn}-kort-1k.jpg', 88)
        if navn == 'occator':
            # De lyse pletter (Cerealia og Vinalia Faculae): 0 = som resten, 1 = over ca. dobbelt så lys. Kun midt i krateret
            # (inden for ca. 4° fra 19,9° N, 240,6° Ø), så de solbeskinnede skrænter i kanten ikke kommer med
            d = np.hypot((l[None, :] - 240.6) * np.cos(20 * RAD), b[:, None] - 19.9)
            plet = np.clip((f - 1.35) / 0.7, 0, 1) * (1 - glat01((d - 3.4) / 0.6))
            sti = os.path.join(ud, 'ceres-pletter-1k.png')
            Image.fromarray(np.rint(plet * 255).astype(np.uint8)).save(sti, optimize=True)
            print(f'  ceres-pletter-1k.png: {os.path.getsize(sti) / 1e6:.2f} MB, {(plet > 0.5).mean() * 100:.2f} % af udsnittet')

    if k['syd'] is not None:
        # Set lige nedefra (stereografisk): P = (x, -z) / (1 + |y|) i kuglens retninger, længde 0° til højre og 90° Ø
        # opad i billedet (som Merkurs polkort og polarnettet i js/solsystem/klippeplanet.js), kanten ved k['syd']
        r = np.tan((90 + k['syd']) * RAD / 2)
        N = 2048
        p = (np.arange(N) + 0.5) / N * 2 - 1
        X, Y = np.meshgrid(p * r, -p * r)
        rr = np.hypot(X, Y)
        b = -(90 - 2 * np.arctan(rr) / RAD)
        l = np.arctan2(Y, X) / RAD
        # (en pixel i km er 2 / (1 + r²) · dP: lidt mindre ved kanten. Hældningen er mod højre og opad i billedet)
        km = 2 * r / N * 2 / (1 + np.minimum(rr[:, N // 2], r) ** 2) * R
        hs, f = tæt(b, l, km, km.mean())
        gem16(hs, k, f'{id}-syd-hoejde-2k.png')
        gem16(ned(hs, 1024, 1024), k, f'{id}-syd-hoejde-1k.png')
        gemKort(f, f'{id}-syd-kort-2k.jpg')
        gemKort(ned(f, 1024, 1024), f'{id}-syd-kort-1k.jpg')


def horizons(krop, tider):
    # Pladsen om Solen (AU, ekliptikkens retninger) fra JPL Horizons
    import urllib.parse
    q = {'format': 'text', 'COMMAND': f"'{krop}'", 'OBJ_DATA': 'NO', 'MAKE_EPHEM': 'YES', 'EPHEM_TYPE': 'VECTORS', 'CENTER': "'500@10'",
         'REF_PLANE': 'ECLIPTIC', 'VEC_TABLE': '1', 'OUT_UNITS': 'AU-D', 'CSV_FORMAT': 'YES', **tider}
    with urllib.request.urlopen(urllib.request.Request('https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode(q), headers=AGENT)) as r:
        t = r.read().decode()
    return [[float(x) for x in l.split(',')[2:5]] for l in t.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()]


def dawn():
    # Dawns vej hver 10. dag fra 29. september 2007 til 20. april 2015, og Vesta og Ceres, da Dawn gik i bane om dem
    vej = horizons('-203', {'START_TIME': "'2007-09-29'", 'STOP_TIME': "'2015-04-20'", 'STEP_SIZE': "'10 d'"})
    møder = {id: (d, horizons(k, {'TLIST': f"'{d}'"})[0]) for id, k, d in (('vesta', 'DES=2000004;', '2011-07-16'), ('ceres', 'DES=2000001;', '2015-03-06'))}
    f = lambda x, n: '[' + ', '.join(f'{v:.{n}f}' for v in x) + ']'
    sti = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../js/data/asteroider/dawn-vej-tal.js')
    with open(sti, 'w') as u:
        u.write('// Lavet af billeder/solsystem/asteroider/lav_kloder.py (dawn), ret ikke i hånden. Kilde: NASA/JPL Solar System\n'
                '// Dynamics, Horizons (hentet 21. december 2026). Pladserne er AU i ekliptikkens retninger (X mod forårspunktet).\n\n'
                '// Dawns plads hver 10. dag (X, Y, Z efter hinanden) fra START\n'
                "export const START = Date.UTC(2007, 8, 29);\nexport const SKRIDT_DØGN = 10;\nexport const VEJ = [\n")
        for i in range(0, len(vej), 5):
            u.write('  ' + ' '.join(f'{v:.5f},' for p in vej[i:i + 5] for v in p) + '\n')
        u.write('];\n\n// Hvor Vesta og Ceres var, da Dawn gik i bane om dem\nexport const MØDER = {\n')
        for id, (d, p) in møder.items():
            u.write(f"  {id}: {{ dato: Date.parse('{d}'), plads: {f(p, 8)} }},\n")
        u.write('};\n')
    print('dawn:', len(vej), 'punkter')


for id in valgt:
    dawn() if id == 'dawn' else lav(id)
