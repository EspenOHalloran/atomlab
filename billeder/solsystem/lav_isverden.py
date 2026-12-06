# Stå på månerne (spor Måner, L1 i docs/drejebog-maaner-landing.md): lagene til at stå på Europa i Conamara Chaos.
#
# Kilderne (alle frie, "Use constraints: none", credit NASA/JPL/USGS og Galileo SSI-holdet):
#   USGS, Bland 2021, "Photogrammetrically Controlled, Equirectangular Galileo Image Mosaics of Europa"
#   (doi 10.5066/P9VKKK7C), zip-filen herunder. Kun de to mosaikker, der bruges, hentes (zip-filen læses fil for fil
#   over nettet med Range: centralkataloget og så én fil ad gangen):
#     12ESCHAOS_01 (16. december 1997, 9 m pr. punkt, 41 × 17 km) til lag 0 og 1
#     E6ESBRTPLN01 (20. februar 1997, 53 m pr. punkt, 195 × 51 km) til lag 1 (hullerne) og lag 2
#   Kloden (lag 3): europa-8k.jpg i billeder/solsystem (se KILDER.md).
ZIP = 'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/Europa/Europa_mosaics/Europa_Mosaics_Equirectangular.zip'
CHAOS = '12ESCHAOS_01_GalileoSSI_Equi-cog.tif'
E6 = 'E6ESBRTPLN01_GalileoSSI_Equi-cog.tif'
#
# Der findes ingen fri højdemodel af Conamara. Højderne regnes derfor ud fra skyggerne i billederne
# (fotoklinometri): Solen stod lavt i øst (billederne er lyse på skråninger, der vender mod øst, og sorte bag de høje
# flager mod vest). En skråning, der hælder væk fra Solen med vinklen a, er sin(e - a) / sin(e) så lys som det flade
# (e: Solens højde over horisonten). Er den sort, hælder den mindst e. Hældningen langs Solens retning lægges sammen
# række for række, og det, der driver over mere end ca. 2,7 km, fjernes (højpas), så kun formerne under ca. 2-3 km
# kommer fra billedet. Ting mindre end ca. 20 m er tegnet af os (støj i lag 0), og programmets shader tegner
# rimfrost og små isklumper tæt på. Højderne er gættet ud fra skyggerne og tegnet af os (står i "Ærligt talt").
#
# Brug: python3 lav_isverden.py <kilde-mappe> [ud-mappe]   (kilde-mappen får de to mosaikker, hvis de mangler)
# Kræver numpy, scipy, Pillow og rasterio. Skriver europa.json, europa-h<k>.png (16 bit i rød og grøn som Mars'
# lag) og europa-f<k>.jpg (isens lysstyrke uden skyggerne, 128 = middel) og -lille-udgaver til testene.

import io, json, math, os, shutil, sys, urllib.request, zipfile
import numpy as np
from PIL import Image
from scipy import ndimage

R = 1560800.0  # m: den kugle, mosaikkerne er lavet til (USGS)
# Stedet: toppen af en isflage (ca. 2 km bred, med striber) nær dens kant mod vest, hvor Jupiter står. Valgt i
# 12ESCHAOS_01 (pixel 2250, 680). Drejebogens punkt (8,8° N, 86,1° Ø) ligger ca. 2 km derfra i det rodede felt.
STED = (8.9157, 86.1342)  # bredde, længde (planetocentrisk, Positive East)
E_SOL = math.radians(15)  # Solens højde over horisonten i billederne (anslået ud fra skyggernes længde)
# Lagene: halv bredde (m) og pixel. Lag 0 (±1 km, 2 m pr. pixel) har det tegnede fine, lag 1 (±4 km, 8 m) passer til
# Galileos 9 m, lag 2 (±33 km, 64 m) til E6 og lag 3 (±262 km, 512 m) til kloden. Mindre end Mars' lag, for det
# fineste er tegnet alligevel og skal ikke hentes over nettet (højst ca. 15 MB pr. måne på tablet).
LAG = {0: (1024, 1024), 1: (4096, 1024), 2: (32768, 1024), 3: (262144, 1024)}
LILLE = 256  # testudgaverne (TEST_HURTIG)
FOTO_PX = {0: 512, 1: 512, 2: 1024, 3: 1024}

kilde = sys.argv[1]
ud = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maaner-landskab')
os.makedirs(kilde, exist_ok=True)
os.makedirs(ud, exist_ok=True)


# ---------- Hent mosaikkerne (zip-filen fil for fil over nettet) ----------
class Fjern(io.RawIOBase):
    def __init__(s, url):
        s.url, s.pos = url, 0
        s.n = int(urllib.request.urlopen(urllib.request.Request(url, method='HEAD')).headers['Content-Length'])
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.pos
    def seek(s, o, w=0):
        s.pos = o if w == 0 else s.pos + o if w == 1 else s.n + o
        return s.pos
    def readinto(s, b):
        if s.pos >= s.n:
            return 0
        slut = min(s.n, s.pos + len(b)) - 1
        d = urllib.request.urlopen(urllib.request.Request(s.url, headers={'Range': f'bytes={s.pos}-{slut}'})).read()
        b[:len(d)] = d
        s.pos += len(d)
        return len(d)


mangler = [n for n in (CHAOS, E6) if not os.path.exists(os.path.join(kilde, n))]
if mangler:
    z = zipfile.ZipFile(io.BufferedReader(Fjern(ZIP), 1 << 22))
    for n in mangler:
        print('henter', n, flush=True)
        with z.open(n) as f, open(os.path.join(kilde, n), 'wb') as u:
            shutil.copyfileobj(f, u, 1 << 22)

import rasterio  # noqa: E402 (først her, så hentningen virker uden)


# ---------- Fotoklinometri ----------
def normaliseret(a, m, s):
    # Gennemsnittet omkring hvert punkt af de gyldige punkter (m), gaussisk med bredden s (pixel)
    t = ndimage.gaussian_filter(np.where(m, a, 0.0), s)
    n = ndimage.gaussian_filter(m.astype(np.float64), s)
    return t / np.maximum(n, 1e-6)


SKYGGE_Q = 0.22  # lysere end ca. 22 % af omgivelserne er ikke skygge
KLINT = math.tan(math.radians(68))  # flagernes kanter (hældningen i klinten)


def højder_fra_skygger(P, m, px, e=E_SOL):
    """P: billedet, m: gyldige punkter, px: m pr. punkt mod øst. Giver højderne (m) og isens lysstyrke uden
    skyggerne. Solen står i øst (højre side af billedet), så hældningen regnes langs rækkerne."""
    A = normaliseret(P, m, 150.0 / (px / 9))  # lysstyrken i snit over ca. 1,4 km (isens egen farve)
    q = np.where(m, P / np.maximum(A, 1e-6), 1.0)
    # Hældningen (op mod øst er positiv): sin(e - a) = q sin(e). Sort: a = e. Lysest (vender mod Solen): a = e - 90°.
    a = e - np.arcsin(np.clip(q * math.sin(e), -0.2, 0.99))
    a = np.clip(a, e - math.radians(55), e)
    s = np.tan(a)  # dh/døst
    s[~m] = 0.0
    # Flagerne (drejebogens afsnit 10): En skygge kastes af en kant mod øst. Højden er skyggens længde gange tan(e) (den
    # klassiske måling af højder ud fra skygger), men fotoklinometrien ovenfor fordeler den jævnt over hele skyggen, så
    # kanterne blev skrænter på ca. 15°. Her står hele højden i en stejl klint ved skyggens østlige ende (KLINT), og
    # bunden i skyggen er flad: glatte toppe og stejle kanter.
    sk = m & (q < SKYGGE_Q)
    sk = ndimage.binary_opening(sk, np.ones((1, 2)))
    t = math.tan(e)
    for r in range(s.shape[0]):
        d = np.diff(np.concatenate([[0], sk[r].astype(np.int8), [0]]))
        for a0, a1 in zip(np.where(d == 1)[0], np.where(d == -1)[0]):
            n = a1 - a0
            if n < 3:
                continue
            T = n * t  # hele stigningen (i pixel)
            k = max(1, int(math.ceil(T / KLINT)))
            s[r, a0:a1] = 0.0
            s[r, a1 - k:a1] = T / k
    # Lagt sammen i to retninger på én gang (Fourier): Højderne skal give hældningen s mod øst, og mod nord ændrer de
    # sig så lidt som muligt (LAMBDA). Ellers får hver række sin egen ukendte start, og billedet bliver stribet.
    # Former over ca. 2,7 km dæmpes (højpas), for dér driver fotoklinometrien.
    LAMBDA = 0.12
    py, pxx = 128, 128
    sp = np.pad(s, ((py, py), (pxx, pxx)), mode='constant')
    ky = np.fft.fftfreq(sp.shape[0])[:, None] * 2 * math.pi
    kx = np.fft.rfftfreq(sp.shape[1])[None, :] * 2 * math.pi
    Dx = 1.0 - np.exp(-1j * kx)  # h[x] - h[x - 1] = s[x]
    nævner = np.abs(Dx) ** 2 + LAMBDA * (4 * np.sin(ky / 2) ** 2)
    nævner[0, 0] = 1.0
    L = 2700.0 / px
    H = np.conj(Dx) * np.fft.rfft2(sp) / nævner * (1.0 - np.exp(-(kx ** 2 + ky ** 2) * (L / 2) ** 2))
    H[0, 0] = 0.0
    h = np.fft.irfft2(H, sp.shape)[py:-py, pxx:-pxx] * px
    h[~m] = 0.0
    # Isens lysstyrke uden skyggerne: middel over ca. 150 m af de punkter, der ikke ligger i skygge (skyggerne er nu i
    # højderne, og ellers ville de også stå mørke i isens farve)
    alb = normaliseret(P, m & ~sk, 150.0 / px)
    return h, alb


def læs(navn):
    with rasterio.open(os.path.join(kilde, navn)) as d:
        a = d.read(1).astype(np.float64)
        T = d.transform
    m = a > -1e30
    a[~m] = 0.0
    # Rammerne i mosaikken: lidt ind fra kanten (kanten af hvert billede er ujævn)
    m = ndimage.binary_erosion(m, iterations=3)
    return a, m, T


def til_lokal(T, shape, P, m, half, n, orden=1):
    """Lægger rasteret (eqc, lon_0 = 180°, R) ind i et lokalt gitter om STED: øst og nord i m (-half..half, n pixel,
    nord øverst). Giver værdierne og hvor de er gyldige."""
    φ0, λ0 = map(math.radians, STED)
    c = (np.arange(n) + 0.5) / n * 2 * half - half
    øst, nord = np.meshgrid(c, -c)
    λ = λ0 + øst / (R * math.cos(φ0))
    φ = φ0 + nord / R
    x, y = R * (λ - math.pi), R * φ
    inv = ~T
    col = inv.a * x + inv.b * y + inv.c - 0.5
    row = inv.d * x + inv.e * y + inv.f - 0.5
    v = ndimage.map_coordinates(P, [row, col], order=orden, mode='constant', cval=0.0)
    g = ndimage.map_coordinates(m.astype(np.float64), [row, col], order=1, mode='constant', cval=0.0) > 0.999
    return v, g


# ---------- Kilderne ----------
print('fotoklinometri: 12ESCHAOS_01 (9 m)', flush=True)
Pc, mc, Tc = læs(CHAOS)
hc, ac = højder_fra_skygger(Pc, mc, 9.0 * math.cos(math.radians(STED[0])))
print('fotoklinometri: E6ESBRTPLN01 (53 m)', flush=True)
Pe, me, Te = læs(E6)
he, ae = højder_fra_skygger(Pe, me, 53.0 * math.cos(math.radians(STED[0])))


def i_andet(Tfra, Ttil, shape_til, a, orden=1):
    # Værdierne fra rasteret med Tfra læst i punkterne i rasteret med Ttil (samme kugle og projektion)
    rows, cols = np.mgrid[0:shape_til[0], 0:shape_til[1]]
    x, y = Ttil * (cols + 0.5, rows + 0.5)
    inv = ~Tfra
    return ndimage.map_coordinates(a, [inv.d * x + inv.e * y + inv.f - 0.5, inv.a * x + inv.b * y + inv.c - 0.5], order=orden, cval=0.0)


# E6 er taget med en anden Sol og et andet kamera (kontrasten er større): Højderne gøres lige så store som i
# 12ESCHAOS_01, hvor de overlapper (de stemmer overens: korrelationen er ca. 0,7), og lysstyrken lige så stor.
fælles = (i_andet(Tc, Te, he.shape, ndimage.binary_erosion(mc, iterations=20).astype(np.float64)) > 0.99) & me
hcb = i_andet(Tc, Te, he.shape, ndimage.gaussian_filter(hc, 53 / 9 * 0.6))
E6_SKALA = float(hcb[fælles].std() / he[fælles].std())
he *= E6_SKALA
acb = i_andet(Tc, Te, he.shape, ac)
ae *= float(np.median(acb[fælles]) / np.median(ae[fælles]))
print(f'E6: højderne gange {E6_SKALA:.2f} (korrelation {np.corrcoef(hcb[fælles], he[fælles])[0, 1]:.2f})', flush=True)

# Relieffet: Højderne passer med skyggerne i Galileos billede (lyst som i billedet giver landskabet de samme skygger, som
# drejebogens afsnit 10 kræver). Gange 2 (første forsøg, før klinterne) gav skygger på næsten alle skråninger, der vender
# væk fra Solen, så det er 1. Klinterne ved flagernes kanter er så ca. 30-40 m høje ved stedet (skyggernes længde gange
# tan 15°). Solens højde i billedet er anslået, så højderne er et skøn ("Ærligt talt")
RELIEF = 1.0
hc *= RELIEF
he *= RELIEF
ref = float(np.median(ac[mc]))  # isens lysstyrke i snit (128 i fotoene)

# Kloden: europa-8k.jpg (0° i midten, øst til højre, nord øverst, se KILDER.md). Galileos I/F-tal og kortets gråtoner
# er ikke på samme skala: kortet gøres lige så lyst som mosaikkerne, hvor de overlapper.
glob = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'europa-8k.jpg')).convert('L')).astype(np.float64)


def kloden(half, n):
    φ0, λ0 = STED
    c = (np.arange(n) + 0.5) / n * 2 * half - half
    øst, nord = np.meshgrid(c, -c)
    λ = λ0 + np.degrees(øst / (R * math.cos(math.radians(φ0))))
    φ = φ0 + np.degrees(nord / R)
    col = ((λ + 180) % 360) / 360 * glob.shape[1] - 0.5
    row = (90 - φ) / 180 * glob.shape[0] - 0.5
    return ndimage.map_coordinates(glob, [row, col], order=1, mode='wrap')


def vægt(g, px, bred):
    # 1 inde i det gyldige, glider til 0 over ca. bred m ved kanten (så mosaikkerne glider over i hinanden)
    if not g.any():
        return np.zeros(g.shape)
    d = ndimage.distance_transform_edt(g) * px
    return np.clip(d / bred, 0, 1) ** 2 * (3 - 2 * np.clip(d / bred, 0, 1))


def felt(half, n):
    """Højderne (m) og isens lysstyrke på et lokalt gitter om stedet (±half m, n × n, nord øverst)."""
    px = 2 * half / n
    hC, gC = til_lokal(Tc, hc.shape, hc, mc, half, n)
    aC, _ = til_lokal(Tc, ac.shape, ac, mc, half, n)
    hE, gE = til_lokal(Te, he.shape, he, me, half, n)
    aE, _ = til_lokal(Te, ae.shape, ae, me, half, n)
    aG = kloden(half, n)
    wC = vægt(gC, px, 300.0)
    wE = vægt(gE, px, 1500.0)
    h = hE * wE
    h = h * (1 - wC) + hC * wC
    # Kloden har ingen højder: Det, der ligger uden for mosaikkerne, er fladt (og langt væk, over 13 km mod syd)
    gm = gE | gC
    if gm.any():
        k = float(np.median(aE[gE])) / max(float(np.median(aG[gE])), 1e-6) if gE.any() else 1.0
    else:
        k = ref / max(float(np.median(aG)), 1e-6)
    a = aG * k
    a = a * (1 - wE) + aE * wE
    a = a * (1 - wC) + aC * wC
    return h, a, gC


def detalje(n, px, amp, frø):
    # Støj i flere skalaer (fraktal), til det, der er mindre end Galileos billeder: ca. 20 m og ned til pixel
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
        x = skaler_ned(a, m) / ref * 128
        Image.fromarray(np.clip(np.round(x), 0, 255).astype(np.uint8), 'L').save(os.path.join(ud, fil), quality=88)
        print('  ', fil, f'{os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB', flush=True)


data = {'R': R, 'sted': {'bredde': STED[0], 'længde': STED[1]}, 'lag': {}}
hmaks = -1e9
for k in (3, 2, 1, 0):
    half, n = LAG[k]
    px = 2 * half / n
    print(f'lag {k}: ±{half / 1000:g} km, {px:g} m pr. pixel', flush=True)
    h, a, gC = felt(half, n)
    if k == 0:
        # Det fineste (under ca. 20 m) er tegnet: mest i det rodede felt (hvor billedet er ru), mindre på flagerne
        ru = ndimage.gaussian_filter(np.abs(h - ndimage.gaussian_filter(h, 40.0 / px)), 60.0 / px)
        ru = np.clip(ru / max(np.percentile(ru, 90), 1e-6), 0.25, 1.2)
        h = h + detalje(n, px, 0.9, 7) * ru
    # Stedet er nulpunktet (højden lige under kameraet regnes i programmet)
    if k == 0:
        h0 = float(h[n // 2, n // 2])
    lohi = gem_højde(h, f'europa-h{k}')
    gem_foto(a if FOTO_PX[k] == n else ndimage.zoom(a, FOTO_PX[k] / n, order=1), f'europa-f{k}', FOTO_PX[k])
    data['lag'][str(k)] = {'højde': f'europa-h{k}.png', 'foto': f'europa-f{k}.jpg', 'øst': [-half, half], 'nord': [-half, half], 'h': lohi, 'px': n}
    if k <= 2:
        hmaks = max(hmaks, float(h.max()))
data['hMaks'] = hmaks + 20
data['kilder'] = 'USGS (Bland 2021, doi 10.5066/P9VKKK7C): 12ESCHAOS_01 og E6ESBRTPLN01, NASA/JPL/Galileo SSI. Højderne regnet ud fra skyggerne (fotoklinometri) og tegnet af os.'
data['e6Skala'] = round(E6_SKALA, 3)
with open(os.path.join(ud, 'europa.json'), 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print('europa.json, hMaks', data['hMaks'])
