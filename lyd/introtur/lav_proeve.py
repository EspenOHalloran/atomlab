# Lytteprøven: klipper musikken til introturen (HEL i js/data/introtur.js), lægger lydene på og gemmer hele turens lyd i flere udgaver.
# Brug: python3 lyd/introtur/lav_proeve.py <arbejdsmappe> med wav/<stykke>.wav (KILDER.md), gamle/ (gamle_lyde.mjs) og plads til resten.
# T er sekunder fra turens start. Mellem to scener er der regnet med GAB sekunders ventetid (på en rigtig pc skifter den).
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lav_lyde
SR, GAB = 48000, 1.2
SCENER = [('flammen', 11), ('dna', 13), ('stjernen', 19), ('supernova', 13), ('sorthul', 12), ('nystjerne', 13), ('saturn', 14), ('enceladus', 14), ('boegerne', 17), ('solopgang', 16)]
START, t = {}, 0
for navn, sek in SCENER: START[navn] = round(t, 2); t += sek + GAB
SLUT = t - GAB; LANG = 172.0; BUM = START['supernova'] + 4
HÆNDELSER = {'flammen': START['flammen'] + 0.9, 'stjernen1': START['stjernen'] + 7.6, 'stjernen2': START['stjernen'] + 10.4, 'supernova': BUM, 'sorthul': START['sorthul'], 'nystjerne': START['nystjerne'] + 7.4, 'enceladus': START['enceladus'], 'boegerne': START['boegerne'] + 6.6}
STYRKE = {'flammen': -9, 'stjernen1': -11, 'stjernen2': -8, 'supernova': -2.5, 'sorthul': -19, 'nystjerne': -11, 'enceladus': -16, 'boegerne': -13} # dB
C, D, E, As, H = 130.81, 146.83, 164.81, 103.83, 123.47
# Hvert bud: stykkerne (fil, sekund i optagelsen, T hvor det begynder, overgang i sekunder) og grundtonen til lydenes klang
BUD = {
 'brahms': {'stykker': [('brahms1-4', 69.75, 0, 1.5), ('brahms1-4', 167.20, 78.78, 0.25), ('brahms1-4', 204.0, 104.4, 0.8), ('brahms1-4', 273.10, 118.84, 0.3), ('brahms1-4', 940.70, 136.80, 0.5), ('brahms1-4', 1004.56, 158.1, 0.06)], 'slut': (166.2, 1.5),
            'toner': {}},
 'vltava': {'stykker': [('vltava', 33.2, 0, 1.5), ('vltava', 543.1, 46.6, 1.0), ('vltava', 332.2, 59.6, 2.6), ('vltava', 621.2, 136.5, 0.5), ('vltava', 765.34, 160.05, 0.06)], 'slut': (166.5, 1.5),
            'toner': {'flammen': E, 'stjernen1': E, 'stjernen2': E, 'supernova': E, 'sorthul': As, 'nystjerne': As, 'boegerne': C}},
 'film': {'stykker': [('pathetique-1', 489.59, 0, 1.5), ('stepper', 0, 59.4, 2.6), ('morgen', 0, 93.3, 1.6), ('morgen', 217.9, 161.2, 1.4)], 'slut': (170.5, 1.0), 'løft': (0.55, 18),
          'toner': {'flammen': D, 'stjernen1': D, 'stjernen2': D, 'sorthul': E / 2 * 1.0, 'boegerne': H}},
}


def db(x): return 10 ** (x / 20)


def musik(W, bud):
    y = np.zeros((int(LANG * SR), 2)); st = bud['stykker']; s, u = bud['slut']
    for i, (fil, fra, T, o) in enumerate(st):
        til, o2 = (st[i + 1][2], st[i + 1][3]) if i + 1 < len(st) else (s - u / 2, u) # (stykket toner ud over overgangen omkring T)
        a = T - o / 2 if i else 0; b = til + o2 / 2
        x, _ = sf.read(f'{W}/wav/{fil}.wav', start=max(0, int((fra + a - T) * SR)), frames=int((b - a) * SR))
        g = np.ones(len(x)); n, m = int(o * SR), int(o2 * SR)
        g[:n] = np.sin(np.linspace(0, np.pi / 2, n)); g[-m:] *= np.cos(np.linspace(0, np.pi / 2, m))
        k = int(max(0, a if fra + a - T >= 0 else T - fra) * SR); x = x * g[:, None]; x = x[:len(y) - k]; y[k:k + len(x)] += x
    return y


def jævn(y, løft=(0.4, 12), mål=-21.0):
    # Symfoniorkestre spiller fra meget svagt til meget kraftigt. Det svage løftes, så det kan høres på en pc: en del af afstanden til målet.
    del_, maks = løft
    # Før og efter supernovaen regnes hver for sig, så slaget stadig er et spring
    k = sosfilt(butter(2, 90, 'highpass', fs=SR, output='sos'), y.mean(1)) ** 2; h = 4800; e = k[:len(k) // h * h].reshape(-1, h).mean(1); g = np.zeros(len(e)); b = int((BUM - 0.1) * 10)
    for a, c in ((0, b), (b, len(e))):
        v = np.convolve(np.pad(e[a:c], 20, mode='edge'), np.hanning(41) / np.hanning(41).sum(), 'valid'); L = 10 * np.log10(v + 1e-9)
        s = np.clip((mål - L) * del_, -8, maks); s[L < -62] = 0; s = np.convolve(np.pad(s, 15, mode='edge'), np.ones(31) / 31, 'valid'); g[a:c] = s
    t = np.arange(len(y)) / SR; G = np.interp(t, (np.arange(len(e)) + .5) / 10, g); i = int((BUM - 0.02) * SR); G[int((BUM - 0.1) * SR):i] = g[b - 1]; G[i:i + 4800] = g[b + 1]
    G += np.interp(t, [0, 9, 16], [-5, -4, 0]) # (flammen er stille)
    return y * db(G)[:, None]


def lyde(W, bud, y):
    # Lydene på deres pladser. Musikken går lidt ned lige efter et slag, så slaget kan høres
    s = np.zeros_like(y); duk = np.zeros(len(y)); t = np.arange(len(y)) / SR
    for navn, T in HÆNDELSER.items():
        G = bud['toner'].get(navn, C); x, nul = lav_lyde.LYDE[navn](G); i = int((T - nul) * SR); j = max(0, -i); i = max(0, i); x = x[j:][:len(s) - i]; s[i:i + len(x)] += x * db(STYRKE[navn])
        d = {'stjernen1': 4, 'stjernen2': 6, 'supernova': 5}.get(navn)
        if d: duk = np.minimum(duk, np.where(t < T + 0.05, 0, -d * np.exp(-(t - T) / (2.2 if navn == 'supernova' else 0.9))))
    return s, db(duk)[:, None]


def gem(W, navn, y, mål=None):
    f = f'{W}/prøve/{navn}'; os.makedirs(f'{W}/prøve', exist_ok=True); sf.write(f + '.raa.wav', y.astype(np.float32), SR, subtype='FLOAT')
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f + '.raa.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(r.split('I:')[-1].split('LUFS')[0]); g = 0 if mål is None else mål - I
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.raa.wav', '-af', f'volume={g}dB,alimiter=level=false:limit=0.8:attack=4:release=120', '-ar', '48000', f + '.wav'], check=True)
    os.remove(f + '.raa.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-c:a', 'libmp3lame', '-b:a', '160k', f + '.mp3'], check=True); print(navn, f'{I:.1f} LUFS, løftet {g:.1f} dB')


if __name__ == '__main__':
    W = sys.argv[1]; kun = sys.argv[2:] or [*BUD, 'uden', 'gamle']
    for navn in kun:
        if navn in BUD:
            m = jævn(musik(W, BUD[navn]), BUD[navn].get('løft', (0.4, 12))); s, d = lyde(W, BUD[navn], m); gem(W, 'tur-' + navn, m * d + s, -16)
        elif navn == 'uden': s, d = lyde(W, {'toner': {}}, np.zeros((int(LANG * SR), 2))); gem(W, 'tur-uden', s)
        else:
            y = np.zeros((int(LANG * SR), 2))
            for n, T in (('flammen', HÆNDELSER['flammen']), ('stjernen1', HÆNDELSER['stjernen1']), ('stjernen2', HÆNDELSER['stjernen2']), ('supernova', BUM - 0.7)):
                x, _ = sf.read(f'{W}/gamle/{n}.wav'); i = int(T * SR); y[i:i + len(x)] += x
            gem(W, 'tur-gamle', y)
    json.dump({'start': START, 'slut': SLUT, 'lang': LANG, 'haendelser': HÆNDELSER}, open(f'{W}/prøve/tider.json', 'w'), indent=1); print(START, SLUT, HÆNDELSER)
