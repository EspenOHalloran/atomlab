# Jorden tæt på (spor Måner, 11. december 2026): detaljeteksturerne til de første 0-50 m i "Stå på månerne".
#
# Ingen rumsonde har set Europa eller Enceladus tættere på end nogle meter pr. punkt, så alt det mindste er lavet her med
# støj (ingen kilde og ingen licens) ud fra det, forskerne mener (det står i "Ærligt talt"):
#   Europa: hård is med revner, flager og kanter, rim og korn (is og salte, revnet af tidevandet).
#   Enceladus: fin, frisk sne fra fontænerne (meget små iskorn) med bløde buler og små klumper.
#   Titan: våd, mørk jord med rundede småsten af is, tegnet efter Huygens' billede fra jorden (14. januar 2005: "more
#     pebble-sized", ca. 4-15 cm, ESA). Huygens landede ved ækvator, langt fra søerne, så stenene her er et gæt.
#   Jezero (Stå på Mars, 24. december 2026): sand i lave, bløde bølger og kantet grus i pletter, tegnet efter Perseverances
#     egne fotos fra landingsstedet. Flisen ligger i landskab/ (de andre i maaner-landskab/).
#   Gale (Stå på Mars, 24. december 2026): lys sandsten i tynde lag med trin, revner og skarpe, flade brudstykker og sand i
#     det lave, tegnet efter Curiositys foto fra Naukluft (PIA20332). Også i landskab/.
#
# Hver tekstur er en flise på 1 × 1 m (N × N punkter), der går i ét i begge retninger (ingen kant), med højder i meter.
# Kanalerne (8 bit):
#   R og G: hældningen mod øst og mod nord (dh/døst, dh/dnord), 0,5 + hældning / (2 · HÆLDNING)
#   B: højden h / HØJ[måne] (0-1)
#   A: hvor meget af himlen der ses fra punktet (ambient occlusion, regnet i 16 retninger ud fra højderne)
# Programmet (js/maaner/detalje.js) lægger fliserne i to størrelser, drejet i forhold til hinanden, og ganger højderne
# med flisens størrelse (så hældningen er den samme i begge). HÆLDNING og HØJ hænger sammen med DETALJE i
# js/maaner/detalje.js: Ændres de her, skal de også ændres dér.
# Billedets række 0 er mod nord (øverst), søjle 0 mod vest.
#
# Brug: python3 -I lav_detalje.py [ud-mappe] [--kig] [--kun=gale]
# Kræver numpy, scipy og Pillow. Skriver <måne>-detalje.png (1024), <måne>-detalje-512.png (tablet) og
# <måne>-detalje-lille.png (256, testene) i maaner-landskab/. Med --kig også et skyggebillede af fire fliser ved siden
# af hinanden (Solen 12° oppe fra øst), kig-<måne>-detalje.png i den mappe, man står i, så man kan se, om der er kanter.

import os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

N = 1024
HÆLDNING = 2.0  # hældninger fra -2 til 2 (63°) kan gemmes, de stejleste vægge (revnerne) skæres af
HØJ = {'europa': 0.10, 'enceladus': 0.04, 'titan': 0.06, 'jezero': 0.05, 'gale': 0.05}  # m pr. flise på 1 m: den højeste højde, B = 1


def fraktal(n, beta, frø, kmin=1.0, kmax=None):
    # Periodisk støj med effektspektret k^-beta (lavet i Fourier-rummet, så den går i ét), middel 0 og spredning 1
    r = np.random.default_rng(frø)
    k1 = np.fft.fftfreq(n) * n
    k = np.hypot(k1[None, :], k1[:, None])
    a = np.zeros_like(k)
    m = (k >= kmin) & (k <= (kmax if kmax else n / 2))
    a[m] = k[m] ** (-beta / 2)
    x = np.fft.ifft2((r.standard_normal((n, n)) + 1j * r.standard_normal((n, n))) * a).real
    return (x - x.mean()) / max(x.std(), 1e-12)


def gitter(n):
    # Punkternes plads i flisen (x mod øst, y mod nord, 0-1), række 0 øverst (nord)
    s = (np.arange(n) + 0.5) / n
    x, y = np.meshgrid(s, 1.0 - s)
    return np.stack([x.ravel(), y.ravel()], 1)


def celler(p, antal, frø):
    # Celler (Voronoi) på flisen, der går i ét: afstanden til det nærmeste og det næstnærmeste punkt, punktets nummer og
    # vektoren fra det nærmeste punkt (med flisen rundt)
    r = np.random.default_rng(frø)
    c = r.random((antal, 2))
    d, i = cKDTree(c, boxsize=1.0).query(p, k=2)
    v = (p - c[i[:, 0]] + 0.5) % 1.0 - 0.5
    return d[:, 0], d[:, 1], i[:, 0], v


def hældning(h, px):
    # dh/døst og dh/dnord (rækkerne går mod syd), med flisen rundt
    gø = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * px)
    gn = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * px)
    return gø, gn


def himmel(h, px):
    # Ambient occlusion: horisonten i 16 retninger, 1-27 punkter ud (kun krogene, de store former har landskabets AO), og
    # 1 - middel af sinus til horisontens højde
    sum_ = np.zeros_like(h)
    for j in range(16):
        a = (j + 0.5) / 16 * 2 * np.pi
        maks = np.zeros_like(h)
        for t in (1, 2, 3, 5, 8, 12, 18, 27):
            dx, dy = int(round(np.cos(a) * t)), int(round(np.sin(a) * t))
            nabo = np.roll(np.roll(h, -dx, 1), dy, 0)
            maks = np.maximum(maks, (nabo - h) / (np.hypot(dx, dy) * px))
        sum_ += maks / np.sqrt(1 + maks * maks)
    return np.clip(1 - sum_ / 16, 0, 1)


def europa(n):
    px = 1.0 / n
    p = gitter(n)
    # Lidt uro i pladsen, så revnerne ikke er lige linjer (takket som i is)
    uro = np.stack([fraktal(n, 3.0, 11, kmax=40).ravel(), fraktal(n, 3.0, 12, kmax=40).ravel()], 1) * 0.008
    q = (p + uro) % 1.0
    # Flager: større celler (ca. 30 cm), hver lidt højere eller lavere end naboerne (trin med kanter)
    f1, f2, i2, v2 = celler(q, 11, 21)
    r = np.random.default_rng(22)
    trin = r.normal(0, 0.004, 11)
    hæld = r.normal(0, 0.03, (11, 2))
    h = trin[i2] + (v2 * hæld[i2]).sum(1)
    # Knust is: små celler (ca. 12 cm), hver en skrå, flad facet, så lyset skifter skarpt fra facet til facet (som
    # sukkerknalder og skruis). Facetterne mødes i skarpe kanter (den højeste af de to nærmeste flader vinder).
    g1, g2, i1, v1 = celler(q, 70, 23)
    hk = r.normal(0, 0.32, (70, 2))
    o1 = r.normal(0, 0.004, 70)
    c70 = np.random.default_rng(23).random((70, 2))  # (de samme punkter som i celler(q, 70, 23))
    _, ii = cKDTree(c70, boxsize=1.0).query(q, k=2)
    fl = []
    for j in range(2):
        v = (q - c70[ii[:, j]] + 0.5) % 1.0 - 0.5
        fl.append((v * hk[ii[:, j]]).sum(1) * 0.35 + o1[ii[:, j]])
    h += np.maximum(fl[0], fl[1] - 0.004)
    # Revnerne: langs nogle af flagernes kanter (2-3 mm brede, under 1 cm dybe, takkede) og få af krystallernes. Langs de
    # andre kanter er isen presset lidt op i en lav ryg (som skruis).
    kant2 = (f2 - f1) * 0.5
    kant1 = (g2 - g1) * 0.5
    nabo = np.random.default_rng(27).random(11)
    revne = nabo[i2] < 0.4
    h -= 0.005 * np.clip(1 - kant2 / 0.0025, 0, 1) ** 1.5 * revne
    h += 0.006 * np.clip(1 - kant2 / 0.02, 0, 1) ** 2 * ~revne
    med = r.random(70)[i1] < 0.12
    h -= 0.002 * np.clip(1 - kant1 / 0.0015, 0, 1) ** 1.5 * med
    h = h.reshape(n, n)
    # Bløde former i flere størrelser (ingen spidse kamme: de lignede orme)
    h += 0.006 * fraktal(n, 3.0, 25, kmin=2, kmax=8)
    # Rim og korn: fin, ru is helt nede ved millimeter
    h += 0.0004 * fraktal(n, 2.0, 26, kmin=40)
    return h - h.min(), px


def enceladus(n):
    px = 1.0 / n
    p = gitter(n)
    # Bløde buler i sneen (ingen vind på Enceladus: sneen falder fra fontænerne og lægger sig blødt)
    h = 0.006 * fraktal(n, 3.6, 31, kmin=2, kmax=10) + 0.0015 * fraktal(n, 3.0, 32, kmin=6, kmax=30)
    # Små klumper af sne (1-4 cm), der er faldet sammen
    r = np.random.default_rng(33)
    c = r.random((40, 2))
    rr = 0.015 + 0.03 * r.random(40) ** 2
    d, i = cKDTree(c, boxsize=1.0).query(p, k=4)
    hk = np.zeros(len(p))
    for j in range(4):
        hk = np.maximum(hk, 0.25 * rr[i[:, j]] * np.exp(-(d[:, j] / rr[i[:, j]]) ** 2 * 1.6))
    h += hk.reshape(n, n)
    # Korn: meget fin uro, der får sneen til at glimte (normalerne skifter fra punkt til punkt)
    h += 0.00015 * fraktal(n, 1.2, 34, kmin=60)
    return h - h.min(), px


def titan(n):
    px = 1.0 / n
    p = gitter(n)
    # Sand: fint korn og lave buler
    h = 0.0006 * fraktal(n, 2.2, 41, kmin=20) + 0.004 * fraktal(n, 3.4, 42, kmin=2, kmax=8)
    # Småsten: runde, lidt aflange og halvt begravede, mange små og få store (radius 0,5-3 cm på en flise på 1 m),
    # flest i pletter
    r = np.random.default_rng(43)
    plet = fraktal(n, 3.5, 44, kmax=5).ravel()
    antal = 1100
    c = r.random((antal, 2))
    rr = 0.005 * (1 + 5 * r.random(antal) ** 3)
    ci = np.clip((c * n).astype(int), 0, n - 1)
    tæt = plet[(n - 1 - ci[:, 1]) * n + ci[:, 0]]
    behold = r.random(antal) < 0.25 + 0.75 / (1 + np.exp(-(tæt - 0.2) * 2.2))
    c, rr = c[behold], rr[behold]
    vinkel = r.random(len(c)) * np.pi
    lang = 1 + 0.5 * r.random(len(c))
    hs = np.zeros((n, n))
    for j in range(len(c)):
        # Stenen tegnes i sin egen kasse (med flisen rundt), og den højeste vinder, hvor to rører hinanden
        R_ = rr[j] * lang[j]
        k = int(np.ceil(R_ / px)) + 1
        cx, cy = c[j, 0] / px - 0.5, (1 - c[j, 1]) / px - 0.5
        søjler = np.arange(int(cx) - k, int(cx) + k + 1)
        rækker = np.arange(int(cy) - k, int(cy) + k + 1)
        X, Y = np.meshgrid((søjler - cx) * px, (cy - rækker) * px)
        ca, sa = np.cos(vinkel[j]), np.sin(vinkel[j])
        x = (X * ca + Y * sa) / lang[j]
        y = -X * sa + Y * ca
        t = 1 - (x * x + y * y) / rr[j] ** 2
        sten = np.where(t > 0, rr[j] * 0.75 * np.sqrt(np.clip(t, 0, 1)) - 0.2 * rr[j], 0.0)
        iy, ix = np.ix_(rækker % n, søjler % n)
        hs[iy, ix] = np.maximum(hs[iy, ix], sten)
    h += hs
    return h - h.min(), px


def jezero(n):
    px = 1.0 / n
    p = gitter(n)
    # Sand i lave, bløde bølger (vinden): kammene ligger næsten på tværs af x og slynger sig lidt. Bølgetallene er hele, så
    # flisen går i ét. Læsiden er stejlere end luvsiden, og bølgerne kommer og går i pletter.
    uro = fraktal(n, 3.6, 51, kmin=1, kmax=6).ravel() * 0.9
    fase = 2 * np.pi * (6 * p[:, 0] + 1 * p[:, 1]) + uro
    styrke = 1 / (1 + np.exp(-(fraktal(n, 3.4, 52, kmin=1, kmax=4).ravel() - 0.1) * 2.2))
    h = 0.0042 * styrke * (np.sin(fase) + 0.28 * np.sin(2 * fase + 0.9))
    h = h.reshape(n, n) + 0.0035 * fraktal(n, 3.4, 53, kmin=2, kmax=9) + 0.0006 * fraktal(n, 2.4, 54, kmin=14, kmax=60)
    # Korn: groft sand, 1-3 punkter bredt
    h += 0.0002 * fraktal(n, 1.0, 55, kmin=90)
    # Kantet grus: hver sten er skåret af 6-8 lodrette sider med hver sin hældning og en top, der er lidt skrå, og ligger
    # en tredjedel nede i sandet. Mange små og få store (radius 0,25-1,7 cm på en flise på 1 m), i pletter.
    r = np.random.default_rng(56)
    plet = fraktal(n, 3.0, 57, kmax=6).ravel()
    antal = 5200
    c = r.random((antal, 2))
    rr = 0.0025 * (1 - r.random(antal) * (1 - (0.0025 / 0.017) ** 1.9)) ** (-1 / 1.9)
    ci = np.clip((c * n).astype(int), 0, n - 1)
    tæt = plet[(n - 1 - ci[:, 1]) * n + ci[:, 0]]
    c, rr = (lambda b: (c[b], rr[b]))(r.random(antal) < 0.12 + 0.88 / (1 + np.exp(-(tæt - 0.25) * 2.6)))
    hs = np.zeros((n, n))
    for j in range(len(c)):
        k = int(np.ceil(rr[j] * 1.35 / px)) + 1
        cx, cy = c[j, 0] / px - 0.5, (1 - c[j, 1]) / px - 0.5
        søjler = np.arange(int(cx) - k, int(cx) + k + 1)
        rækker = np.arange(int(cy) - k, int(cy) + k + 1)
        X, Y = np.meshgrid((søjler - cx) * px, (cy - rækker) * px)
        sider = r.integers(6, 9)
        v = (np.arange(sider) + r.random(sider) * 0.8) / sider * 2 * np.pi
        # Toppen: en skrå flade. Siderne: planer, der falder udad. Den laveste vinder, så der kommer kanter og facetter.
        top = rr[j] * (0.65 + 0.5 * r.random()) + X * r.normal(0, 0.22) + Y * r.normal(0, 0.22)
        for a in v:
            fald = 0.9 + 1.5 * r.random()
            top = np.minimum(top, (rr[j] * (0.75 + 0.55 * r.random()) - (X * np.cos(a) + Y * np.sin(a))) * fald)
        iy, ix = np.ix_(rækker % n, søjler % n)
        hs[iy, ix] = np.maximum(hs[iy, ix], np.maximum(top - 0.22 * rr[j], 0))
    h += hs
    return h - h.min(), px


def gale(n):
    px = 1.0 / n
    p = gitter(n)
    q = lambda a: a.reshape(n, n)
    # Sandstenens overflade, før den er brudt: bløde buler, strakt langs x (lagene løber næsten samme vej), og en takket
    # uro, så brudkanterne ikke er bløde kurver
    def langs(beta, frø, kmin, kmax, stræk):
        r = np.random.default_rng(frø)
        k1 = np.fft.fftfreq(n) * n
        k = np.hypot(k1[None, :] * stræk, k1[:, None])
        a = np.zeros_like(k)
        m = (k >= kmin) & (k <= kmax)
        a[m] = k[m] ** (-beta / 2)
        x = np.fft.ifft2((r.standard_normal((n, n)) + 1j * r.standard_normal((n, n))) * a).real
        return (x - x.mean()) / x.std()
    bund = 0.0105 * langs(3.4, 61, 1, 8, 1.9) + 0.0013 * langs(3.2, 62, 8, 40, 1.6) + 0.00022 * fraktal(n, 2.6, 63, kmin=30, kmax=130)
    # Lagene: hver flade er brudt af til toppen af et lag, så kanterne følger højdekurverne. Lagene er 2-6 mm tykke (gange
    # flisens størrelse i programmet), og fladerne hælder lidt med det, der var før.
    r = np.random.default_rng(64)
    tyk = 0.0026 + 0.005 * r.random(60) ** 1.6
    kant = np.cumsum(tyk) - 0.13
    i = np.clip(np.searchsorted(kant, bund) - 1, 0, 58)
    f = (bund - kant[i]) / tyk[i + 1]
    lag = kant[i] + tyk[i + 1] * np.clip((f - 0.86) / 0.14, 0, 1)
    h = 0.86 * lag + 0.14 * bund
    # Revnerne: store, uregelmæssige plader (ca. 30 cm), 2-4 mm brede. Kun nogle af kanterne er åbne.
    uro = np.stack([fraktal(n, 2.8, 65, kmax=60).ravel(), fraktal(n, 2.8, 66, kmax=60).ravel()], 1) * 0.013
    f1, f2, i1, v1 = celler((p + uro) % 1.0, 13, 67)
    åben = np.clip(fraktal(n, 3.0, 68, kmax=8) * 0.8 + 0.6, 0, 1)
    h -= 0.0045 * åben * np.clip(1 - q(f2 - f1) * 0.5 / (0.0016 + 0.0016 * åben), 0, 1) ** 0.7
    h += np.random.default_rng(69).normal(0, 0.0012, 13)[q(i1)]
    # Sandet: fylder det lave op til en blød flade (fint korn, og ingen kanter)
    sand = -0.0072 + 0.0035 * fraktal(n, 3.6, 70, kmin=1, kmax=5) + 0.00008 * fraktal(n, 1.0, 71, kmin=90)
    # Brudstykker: tynde, skarpe skiver med 4-6 sider, der ligger lidt skævt oven på, mest i bunker (radius 0,3-3 cm)
    r = np.random.default_rng(72)
    plet = fraktal(n, 3.0, 73, kmin=1, kmax=7).ravel()
    antal = 4200
    c = r.random((antal, 2))
    rr = 0.003 * (1 - r.random(antal) * (1 - (0.003 / 0.03) ** 1.6)) ** (-1 / 1.6)
    ci = np.clip((c * n).astype(int), 0, n - 1)
    tæt = plet[(n - 1 - ci[:, 1]) * n + ci[:, 0]]
    b = r.random(antal) < 0.03 + 0.97 / (1 + np.exp(-(tæt - 1.0) * 4.0))
    c, rr = c[b], rr[b]
    h = np.maximum(h, sand)
    for j in np.argsort(-rr):  # (de store først, så de små ligger ovenpå)
        k = int(np.ceil(rr[j] * 1.5 / px)) + 1
        cx, cy = c[j, 0] / px - 0.5, (1 - c[j, 1]) / px - 0.5
        søjler = np.arange(int(cx) - k, int(cx) + k + 1)
        rækker = np.arange(int(cy) - k, int(cy) + k + 1)
        X, Y = np.meshgrid((søjler - cx) * px, (cy - rækker) * px)
        sider = r.integers(4, 7)
        v = (np.arange(sider) + r.random(sider) * 0.8) / sider * 2 * np.pi
        inde = np.min([rr[j] * (0.55 + 0.6 * r.random()) - (X * np.cos(a) + Y * np.sin(a)) for a in v], 0)
        iy, ix = np.ix_(rækker % n, søjler % n)
        her = h[iy, ix]
        tyk1 = rr[j] * (0.16 + 0.22 * r.random())
        top = np.median(her[inde > 0]) if (inde > 0).any() else 0
        skive = top + tyk1 + X * r.normal(0, 0.13) + Y * r.normal(0, 0.13)
        h[iy, ix] = np.where(inde > 0, np.maximum(her, np.minimum(skive, top - 0.001 + inde * 3.5)), her)
    # Korn i stenen
    h += 0.00007 * fraktal(n, 1.2, 74, kmin=70)
    lav = np.percentile(h, 0.3)  # (de få dybeste revner skæres af, så højderne bruger hele skalaen)
    return np.maximum(h - lav, 0), px


def gem(navn, h, px, ud, kig):
    høj = HØJ[navn]
    if h.max() > høj:
        print(f'  {navn}: højden {h.max():.4f} m er over {høj} m, skaleres ned')
        h = h * (høj / h.max())
    gø, gn = hældning(h, px)
    ao = himmel(h, px)
    if navn in ('jezero', 'gale'):
        ao = np.clip(ao / np.percentile(ao, 85), 0, 1)  # (sandets korn skygger lidt overalt: fladt sand skal være 1)
    for m, fil in [(N, f'{navn}-detalje.png'), (512, f'{navn}-detalje-512.png'), (256, f'{navn}-detalje-lille.png')]:
        s = N // m
        ned = lambda a: a.reshape(m, s, m, s).mean((1, 3))
        rgba = np.stack([
            0.5 + ned(gø) / (2 * HÆLDNING), 0.5 + ned(gn) / (2 * HÆLDNING), ned(h) / høj, ned(ao),
        ], -1)
        Image.fromarray(np.clip(np.round(rgba * 255), 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(ud, fil), optimize=True)
        print(f'  {fil}: {os.path.getsize(os.path.join(ud, fil)) / 1e6:.2f} MB, hældning over {HÆLDNING}: '
              f'{np.mean((np.abs(gø) > HÆLDNING) | (np.abs(gn) > HÆLDNING)) * 100:.2f} %, AO {ao.min():.2f}-{ao.mean():.2f}', flush=True)
    if kig:
        # Skyggebillede: Solen 12° oppe fra øst, hældningen ganget på (Lambert) og AO, og fire fliser ved siden af hinanden
        sol = np.array([np.cos(np.radians(12)), 0.0, np.sin(np.radians(12))])
        nl = np.stack([-gø, -gn, np.ones_like(gø)], -1)
        nl /= np.linalg.norm(nl, axis=-1, keepdims=True)
        lys = np.clip(nl @ sol, 0, 1) * 0.85 + 0.15 * ao
        b = np.clip(lys / max(np.percentile(lys, 99.5), 1e-6) * 235, 0, 255).astype(np.uint8)
        Image.fromarray(np.tile(b, (2, 2))[::2, ::2], 'L').save(f'kig-{navn}-detalje.png')  # (i den mappe, man står i)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ud = args[0] if args else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'maaner-landskab')
    kig = '--kig' in sys.argv
    kun = next((a[6:] for a in sys.argv if a.startswith('--kun=')), None)
    for navn, f in [('europa', europa), ('enceladus', enceladus), ('titan', titan), ('jezero', jezero), ('gale', gale)]:
        if kun and navn != kun:
            continue
        print(navn, flush=True)
        h, px = f(N)
        gem(navn, h, px, ud if args or navn not in ('jezero', 'gale') else ud.replace('maaner-landskab', 'landskab'), kig)
        print(f'  middel (B): {h.mean() / HØJ[navn]:.4f}, højest {h.max():.4f} m')
