# Laver introturens lyde fra bunden (numpy og scipy, ingen optagelser): flammen, stjernen, supernovaen og de små lyde i de andre scener.
# Brug: python3 lyd/introtur/lav_lyde.py <mappe> [grundtone i Hz til klangene, fx 130.81 (C)]
# Hver lyd er en WAV i 48 kHz stereo og et punkt "nul" (sekunder inde i filen), hvor anslaget falder. Tallene skrives i lyde.json.
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(6)


def tid(sek): return np.arange(int(sek * SR)) / SR
def hvid(sek): return rng.standard_normal(int(sek * SR))
def bånd(x, a, b, orden=2): return sosfilt(butter(orden, [a, b], 'bandpass', fs=SR, output='sos'), x)
def lav(x, f, orden=2): return sosfilt(butter(orden, f, 'lowpass', fs=SR, output='sos'), x)
def høj(x, f, orden=2): return sosfilt(butter(orden, f, 'highpass', fs=SR, output='sos'), x)
def norm(x): return x / (np.abs(x).max() + 1e-12)


def lyserød(sek):
    # Støj med lige meget kraft i hver oktav: fylder mere i mellemtonerne end hvid støj
    n = int(sek * SR); S = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    return norm(np.fft.irfft(S / np.sqrt(np.maximum(f, 20)), n))


def glid(x, fra, til, forløb=1.0, orden=2):
    # Et lavpasfilter, der glider fra én frekvens til en anden (stykker på 21 ms, der overlapper)
    n, h = 2048, 512; w = np.hanning(n + 1)[:-1]; f = np.fft.rfftfreq(n, 1 / SR); y = np.zeros(len(x) + n); p = np.pad(x, (0, n))
    for i in range(0, len(x), h):
        u = min(1, (i / len(x)) ** forløb); fc = fra * (til / fra) ** u
        y[i:i + n] += np.fft.irfft(np.fft.rfft(p[i:i + n] * w) / np.sqrt(1 + (f / fc) ** (2 * orden)), n) * w
    return y[:len(x)] / 1.5


def kurve(sek, *punkter):
    # Styrken gennem punkter (tid, dB)
    t, d = zip(*punkter)
    return 10 ** (np.interp(tid(sek), t, d) / 20)


def fald(fra, til, hurtig, sek, udkling, start=0.001):
    # Et slag: en tone, der hurtigt falder fra én frekvens til en anden
    t = tid(sek); f = til + (fra - til) * np.exp(-t / hurtig)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / udkling) * np.minimum(1, t / start)


def rum(x, t60, lys=6000, forsinket=0.02, seed=1):
    # Rumklang: støj, der dør ud, hurtigst i de høje toner, forskellig i højre og venstre side, og nogle få tidlige ekkoer
    r = np.random.default_rng(seed); n = int(t60 * 1.2 * SR); t = np.arange(n) / SR; ud = []
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    for k in range(2):
        ir = np.zeros(n)
        for a, b, d in ((60, 250, 1.0), (250, 900, 0.95), (900, 3000, 0.7), (3000, lys * 1.6, 0.42)):
            ir += bånd(r.standard_normal(n), a, b) * np.exp(-6.9 * t / (t60 * d)) * (1 - np.exp(-t / 0.012))
        ir /= np.sqrt((ir ** 2).sum())
        for _ in range(7): ir[int(r.uniform(0.007, 0.07) * SR)] += r.uniform(-0.35, 0.35)
        ud.append(fftconvolve(np.pad(x[:, k], (int(forsinket * SR), 0)), ir))
    return np.stack(ud, 1)


def læg(sek, *lag):
    # Lægger lag oven på hinanden: (lyd, tid, styrke, plads -1..1)
    y = np.zeros((int(sek * SR), 2))
    for x, t, g, plads in lag:
        x = x if x.ndim == 2 else np.stack([x * np.cos((plads + 1) * np.pi / 4), x * np.sin((plads + 1) * np.pi / 4)], 1) * 1.414
        i = int(t * SR); n = min(len(x), len(y) - i)
        if n > 0: y[i:i + n] += x[:n] * g
    return y


def færdig(y, top=-1.5, ind=0.004, ud=0.4):
    # Blød kant i toppen, ingen lyd under 28 Hz (kan ikke høres, men tager plads), og stille i enderne
    y = sosfiltfilt(butter(2, 28, 'highpass', fs=SR, output='sos'), y, axis=0)
    a, b = int(ind * SR), int(ud * SR); y[:a] *= np.linspace(0, 1, a)[:, None]; y[-b:] *= np.linspace(1, 0, b)[:, None] ** 2
    return y / np.abs(y).max() * 10 ** (top / 20)


def klang(toner, sek, indsving, udkling, urent=0.0025):
    # Toner med tre lidt forstemte stemmer hver, så de lever: (frekvens, styrke)
    t = tid(sek); y = np.zeros((len(t), 2)); env = (1 - np.exp(-t / indsving)) * np.exp(-t / udkling)
    for f, g in toner:
        for k, d in enumerate((-urent, 0, urent)):
            s = np.sin(2 * np.pi * f * (1 + d) * t + rng.uniform(0, 6.28)) * g * env
            p = (-0.6, 0, 0.6)[k]; y += np.stack([s * (1 - p) / 2, s * (1 + p) / 2], 1)
    return y


def gnister(sek, antal, a, b, fra=0.0, kort=0.12, seed=3):
    # Små lyse ping, tættest i begyndelsen
    r = np.random.default_rng(seed); y = np.zeros((int(sek * SR), 2))
    for _ in range(antal):
        t0 = fra + r.exponential((sek - fra) / 3.5); i = int(t0 * SR); n = int(kort * 6 * SR)
        if i + n >= len(y): continue
        t = np.arange(n) / SR; s = np.sin(2 * np.pi * a * (b / a) ** r.random() * t) * np.exp(-t / (kort * r.uniform(0.4, 1.3))) * np.minimum(1, t / 0.002) * r.uniform(0.2, 1) * np.exp(-2.2 * t0 / sek)
        p = r.random(); y[i:i + n] += np.stack([s * np.sqrt(1 - p), s * np.sqrt(p)], 1)
    return y


def flammen(G):
    # Et blødt "fwuff", når flammen tager fat, og bagefter en svag blafren
    puf = glid(lyserød(0.9), 3800, 420, 0.6) * kurve(0.9, (0, -50), (0.045, 0), (0.16, -5), (0.5, -22), (0.9, -60))
    krop = bånd(lyserød(0.9), 170, 620) * kurve(0.9, (0, -40), (0.07, 0), (0.25, -9), (0.9, -50))
    t = tid(6); blaf = lav(hvid(6), 9); blaf = 0.5 + 0.5 * np.tanh(blaf / blaf.std())
    ild = bånd(lyserød(6), 220, 1500) * blaf * kurve(6, (0, -60), (0.5, -8), (3, -12), (6, -50))
    knit = np.zeros(int(6 * SR))
    for t0 in rng.uniform(0.3, 4.6, 14):
        i = int(t0 * SR); n = int(0.012 * SR); knit[i:i + n] += bånd(hvid(0.012), 1800, 7000) * np.exp(-np.arange(n) / SR / 0.002) * rng.uniform(0.2, 1)
    glød = klang([(2 * G, 1), (3 * G, 0.6), (4 * G, 0.35)], 6, 0.5, 1.8)
    tør = læg(7, (norm(puf), 0, 0.9, -0.1), (norm(krop), 0, 0.8, 0.1), (norm(ild), 0.1, 0.16, 0), (norm(knit), 0, 0.10, 0.2), (norm(glød), 0.1, 0.10, 0))
    return færdig(tør + 0.35 * rum(tør, 1.4)[:len(tør)]), 0.0


def sug(sek, top=2600):
    # Et sug, der vokser ind mod slaget
    return norm(glid(lyserød(sek), 250, top, 1.6) * kurve(sek, (0, -45), (sek * 0.6, -18), (sek - 0.09, 0), (sek - 0.05, -40), (sek, -60))) # (stille i 50 ms, så slaget er skarpt)


def sammenstød(G, stor):
    # To atomkerner rammer hinanden: et sug, et hårdt anslag, en krop i mellemtonerne og en klang af glas, der dør langsomt ud
    før = 1.15 if stor else 0.75; sek = 7.5 if stor else 4.5
    knald = høj(hvid(0.06), 1400) * np.exp(-tid(0.06) / 0.007)
    knæk = bånd(hvid(0.2), 500, 3200) * np.exp(-tid(0.2) / 0.035)
    krop = np.tanh(2.6 * fald(620 if not stor else 520, 165 if not stor else 128, 0.035, 0.9, 0.16 if not stor else 0.26))
    dyb = np.tanh(1.8 * fald(240, 62, 0.05, 1.4, 0.28 if not stor else 0.5))
    luft = glid(lyserød(1.6), 6500, 380, 0.45) * kurve(1.6, (0, -30), (0.008, 0), (0.25, -11), (1.6, -60))
    A = 3 * G # (kvinten, så klangen hverken er dur eller mol og passer til musikken)
    skår = sum(np.sin(2 * np.pi * A * m * tid(3.5) + p) * g * np.exp(-tid(3.5) / d) for m, g, d, p in ((1, 1, 1.1, 0), (2.0, .7, .8, 1), (2.76, .45, .55, 2), (4.07, .35, .38, 3), (5.4, .28, .25, 4), (7.2, .16, .16, 5))) * np.minimum(1, tid(3.5) / 0.002)
    lag = [(sug(før, 3200 if stor else 2400), 0, 0.30, 0), (norm(knald), før, 0.75, 0.05), (norm(knæk), før, 0.65, -0.05), (norm(krop), før, 1.0, 0), (norm(dyb), før, 0.75 if stor else 0.55, 0),
           (norm(luft), før, 0.55 if stor else 0.4, 0), (norm(skår), før + 0.005, 0.26 if stor else 0.34, 0.15)]
    if stor:
        lag += [(norm(klang([(G, .8), (1.5 * G, .7), (2 * G, 1), (3 * G, .8), (4 * G, .5), (6 * G, .25)], 6, 0.22, 2.0)), før + 0.03, 0.42, 0), (norm(gnister(5, 60, 1800, 6500)), før + 0.1, 0.10, 0)]
    tør = læg(sek, *lag); våd = rum(tør * np.array([1, 1]), 3.6 if stor else 2.4, seed=5)[:len(tør)]
    return færdig(np.tanh(1.15 * (tør + 0.75 * våd))), før


def supernova(G):
    # Stjernen synker sammen (et sug i 3,2 s), alt er stille i et øjeblik, og så braget: smæld, slag, rullende brøl og stumper, der flyver forbi
    før = 3.2; sek = 14.0
    t = tid(før - 0.12); u = t / t[-1]
    stig = np.sin(2 * np.pi * np.cumsum(70 * (5.2 ** (u ** 1.7))) / SR); stig = np.tanh(2.2 * stig) * u ** 2.4
    ryst = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(5 + 17 * u ** 2) / SR)
    ind = norm(glid(lyserød(før - 0.12), 160, 3600, 2.0) * u ** 2.8 * ryst)
    smæld = høj(hvid(0.12), 900) * np.exp(-tid(0.12) / 0.013)
    slag = np.tanh(3.2 * fald(480, 105, 0.055, 1.6, 0.34)); slag2 = np.tanh(2.4 * fald(300, 150, 0.12, 2.2, 0.55))
    bund = np.tanh(1.6 * fald(130, 41, 0.12, 3.5, 0.95))
    brøl = glid(lyserød(9), 7500, 240, 0.42); brøl = np.tanh(3 * brøl / brøl.std() * 0.45)
    rul = lav(hvid(9), 6); rul = 1 + 0.45 * np.tanh(rul / rul.std()); brøl = brøl * rul * kurve(9, (0, -25), (0.012, 0), (0.6, -3), (2.2, -11), (5, -24), (9, -60))
    mellem = bånd(lyserød(7), 180, 780) * kurve(7, (0, -20), (0.05, 0), (1.2, -5), (3.5, -17), (7, -55)) # det, små højttalere kan spille
    andet = np.tanh(2.2 * fald(260, 120, 0.08, 1.2, 0.3)) # et ekko af slaget, som når det ruller
    stumper = np.zeros((int(8 * SR), 2)); r = np.random.default_rng(9)
    for _ in range(46):
        t0 = 0.12 + r.exponential(1.5); d = r.uniform(0.12, 0.5); i = int(t0 * SR); n = int(d * SR)
        if i + n >= len(stumper): continue
        c = 700 * (7 ** r.random()); s = bånd(r.standard_normal(n), c, c * 1.7) * np.hanning(n) ** 1.5 * np.exp(-t0 / 2.4) * r.uniform(0.3, 1)
        p = np.linspace(r.random(), r.random(), n); stumper[i:i + n] += np.stack([s * np.sqrt(1 - p), s * np.sqrt(p)], 1)
    glød = klang([(G, 1), (1.5 * G, .8), (2 * G, .8), (3 * G, .5)], 9, 1.4, 3.0)
    tør = læg(sek, (norm(stig), 0, 0.16, 0), (ind, 0, 0.42, 0), (norm(smæld), før, 0.9, 0), (norm(slag), før, 1.0, 0), (norm(slag2), før + 0.012, 0.7, 0), (norm(bund), før, 0.75, 0),
              (norm(brøl), før, 0.75, -0.25), (norm(np.roll(brøl, 1500)), før + 0.01, 0.6, 0.35), (norm(mellem), før, 0.8, 0), (norm(andet), før + 0.62, 0.34, -0.3), (norm(andet), før + 1.35, 0.2, 0.4),
              (norm(stumper), før, 0.42, 0), (norm(glød), før + 0.6, 0.20, 0))
    k = int(før * SR); hul = np.ones(len(tør)); hul[k - int(0.12 * SR):k] = 0
    ekko = tør.copy(); ekko[:k] *= 0.35
    våd = rum(ekko, 6.5, seed=8)[:len(tør)]
    våd[:k] *= np.linspace(1, 0.15, k)[:, None]
    return færdig(np.tanh(1.25 * (tør * hul[:, None] + 0.6 * våd)), ud=1.5), før


def hul(G):
    # Det sorte hul: en dyb, langsomt drejende tone med overtoner i mellemlejet
    sek = 13; t = tid(sek); y = np.zeros((len(t), 2))
    for f, g in ((G / 2, 1), (G * .75, .6), (G, .8), (G * 1.5, .5), (G * 2.01, .28), (G * 3.02, .16)):
        for s, k in ((-1, 0), (1, 1)): y[:, k] += g * np.sin(2 * np.pi * f * (1 + s * 0.0022) * t + 1.7 * np.sin(2 * np.pi * 0.11 * t + s)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t * (1 + f / 900) + s))
    vind = glid(lyserød(sek), 300, 900, 1.0) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t) ** 2)
    y = norm(y) + 0.35 * norm(vind)[:, None]
    y *= kurve(sek, (0, -40), (2.5, -10), (9.5, 0), (11.5, -6), (13, -60))[:, None]
    return færdig(y + 0.4 * rum(y, 3.0)[:len(y)], ud=1.2), 0.0


def tænding(G):
    # Den nye stjerne tænder: intet brag, men et varmt lys, der folder sig ud
    sek = 9; før = 1.2
    pust = glid(lyserød(3.4), 220, 2600, 0.7) * kurve(3.4, (0, -50), (1.15, -4), (1.35, 0), (2.0, -9), (3.4, -60))
    slag = np.tanh(1.6 * fald(300, 130, 0.09, 1.2, 0.32, start=0.02))
    y = læg(sek, (norm(pust), 0, 0.5, 0), (norm(slag), før, 0.4, 0), (norm(klang([(G, .7), (1.5 * G, .7), (2 * G, 1), (3 * G, .9), (4 * G, .6), (6 * G, .4), (8 * G, .2)], 7.5, 0.35, 2.4)), før - 0.1, 0.8, 0), (norm(gnister(6, 80, 2200, 7500)), før, 0.13, 0))
    return færdig(y + 0.6 * rum(y, 4.0)[:len(y)], ud=1.5), før


def fontæner(G):
    # Fontænerne på Enceladus: et langsomt, åndende sus
    sek = 14; t = tid(sek); ud = []
    for k in range(2):
        ånd = 0.55 + 0.45 * np.sin(2 * np.pi * (0.13 + 0.03 * k) * t + 2 * k)
        ud.append(bånd(lyserød(sek), 420, 3400) * ånd + 0.6 * bånd(lyserød(sek), 160, 480) * (1.1 - ånd))
    y = np.stack(ud, 1) * kurve(sek, (0, -45), (3, -3), (7, 0), (11, -5), (14, -60))[:, None]
    return færdig(y + 0.5 * rum(y, 2.5)[:len(y)], ud=1.0), 0.0


def bogen(G):
    # Huygens' bog (tiderne er scenens, sekunder efter at bogen begynder at glide ud ved 6,6): læder mod træ, permen, tre sider, og tegningen rejser sig
    sek = 11; lag = []
    glider = bånd(lyserød(2.1), 260, 2200) * kurve(2.1, (0, -40), (0.5, 0), (1.4, -3), (2.1, -50)) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * tid(2.1)))
    lag.append((norm(glider), 0.05, 0.30, 0.1))
    dunk = np.tanh(1.5 * fald(260, 150, 0.03, 0.5, 0.07)) + 0.25 * bånd(hvid(0.5), 300, 1600) * np.exp(-tid(0.5) / 0.02)
    lag.append((norm(dunk), 3.75, 0.55, -0.1)) # (permen lander)
    r = np.random.default_rng(12)
    for t0, t1, p in ((2.1, 4.0, .3), (2.55, 4.4, .1), (3.0, 4.8, -.1)): # (BLADE i js/bog/intro-hylde.js, minus 6,6)
        d = t1 - t0; n = int(d * SR); s = np.zeros(n)
        for _ in range(26): # papiret knitrer og bøjer
            i = int(n * r.beta(3, 2.2)); m = int(r.uniform(0.01, 0.06) * SR)
            if i + m < n: s[i:i + m] += bånd(r.standard_normal(m), 1100, 7500) * np.hanning(m) * r.uniform(0.2, 1)
        s += 0.35 * bånd(r.standard_normal(n), 700, 4200) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2.5
        smask = bånd(r.standard_normal(int(0.09 * SR)), 350, 3200) * np.exp(-tid(0.09)[:int(0.09 * SR)] / 0.016)
        lag += [(norm(s), t0, 0.34, p), (norm(smask), t1 - 0.12, 0.30, p - 0.3)]
    # Saturn rejser sig fra siden (4,9 til 7,8) og får farver (6,4 til 9)
    lag += [(norm(klang([(2 * G, .6), (3 * G, .8), (4 * G, 1), (6 * G, .7), (8 * G, .4)], 5.5, 1.0, 1.6)), 4.8, 0.30, 0), (norm(gnister(4.5, 55, 2400, 8000, kort=0.09)), 5.3, 0.10, 0)]
    tør = læg(sek, *lag)
    return færdig(tør + 0.28 * rum(tør, 1.1, lys=5000, seed=4)[:len(tør)], ud=1.0), 0.0


LYDE = {'flammen': flammen, 'stjernen1': lambda G: sammenstød(G, False), 'stjernen2': lambda G: sammenstød(G, True), 'supernova': supernova, 'sorthul': hul, 'nystjerne': tænding, 'enceladus': fontæner, 'boegerne': bogen}
if __name__ == '__main__':
    ud, G = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 130.81
    os.makedirs(ud, exist_ok=True); info = {}
    for navn, lav_den in LYDE.items():
        y, nul = lav_den(G); sf.write(f'{ud}/{navn}.wav', y.astype(np.float32), SR, subtype='FLOAT'); info[navn] = {'nul': nul, 'sek': len(y) / SR}
    json.dump(info, open(f'{ud}/lyde.json', 'w'), indent=1); print(info)
