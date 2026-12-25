# Bud på de to sammenstød i Stjernen (møde og carbon), bygget af rigtige optagelser (KILDER.md). Intet er lavet af toner og støj, kun klippet, stemt og blandet.
# Brug: python3 lyd/introtur/lav_sammenstoed.py <arbejdsmappe> <mappe med VCSL> [bud ...]. Arbejdsmappen skal have wav/ (musikken) og torden.wav.
# Skriver prøve/sam-<bud>.mp3 (Stjernen med musik) og alene-<bud>.mp3 (de to sammenstød uden musik, skruet op) og viser, hvor kraftige de er i forhold til musikken.
import os, subprocess, sys
from fractions import Fraction
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lav_lyde as L, lav_proeve as P
SR = 48000; W, V = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
SLAG, RYST = 'Membranophones/Struck Membranophones/', 'Idiophones/Struck Idiophones/'
GLAS = 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Fast/'
db = P.db


def optag(fil, stem=1.0):
    # En optagelse i 48 kHz stereo med toppen på 1. stem > 1 gør den lysere (og kortere), < 1 dybere, som at spille et bånd hurtigere eller langsommere
    x, sr = sf.read(fil if fil.startswith('/') else f'{V}/{fil}', always_2d=True); x = x if x.shape[1] == 2 else np.repeat(x[:, :1], 2, 1)
    f = Fraction(SR / sr / stem).limit_denominator(400); x = resample_poly(x, f.numerator, f.denominator, axis=0)
    return x / np.abs(x).max()


def anslag(x, del_=0.15): return int(np.argmax(np.abs(x).max(1) > del_)) / SR


def klip(x, fra, til, ind=0.004, ud=0.05):
    # Et stykke af optagelsen med blød begyndelse og slutning (ud: sekunder, den dæmpes over, som når en hånd lægges på trommen)
    y = x[max(0, int(fra * SR)):int(til * SR)].copy(); a, b = int(ind * SR), min(len(y), int(ud * SR))
    y[:a] *= np.linspace(0, 1, a)[:, None]; y[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))[:, None] ** 2
    return y


def slag(fil, langt, ud, stem=1.0):
    # Et slag, klippet, så anslaget ligger 5 ms inde
    x = optag(fil, stem); a = anslag(x); return klip(x, a - 0.005, a + langt, 0.003, ud)


def filter_(x, art, f, orden=2): return sosfiltfilt(butter(orden, f, art, fs=SR, output='sos'), x, axis=0)
def lag(sek, *l): return L.læg(sek, *[(x, t, g, 0) for x, t, g in l])
def sal(x, del_, t60=1.8): return x + del_ * L.rum(x, t60, lys=5000, seed=7)[:len(x)] # (en smule koncertsal, som musikken er optaget i)


def slaget(stor):
    # Kort og tørt: stortromme, pauke (D) og håndtromme, dæmpet med det samme
    F, T = SLAG + 'Frame Drum/HDrumL_HitMuted_v3_rr1_Sum.wav', SLAG + 'Timpani 1/Hit/Timpani3_Hit_v%d_rr1_Sum.wav'
    if not stor: return sal(lag(1.6, (slag(F, 0.35, 0.2), 0, 0.8), (slag(T % 3, 0.7, 0.5, 1.027), 0, 0.75)), 0.10, 0.7), 0.005
    return sal(lag(2.2, (slag(SLAG + 'Bass Drum 1/BDrumNew_hit_v7_rr1_Sum.wav', 0.7, 0.45), 0, 0.9), (slag(T % 4, 1.1, 0.8, 1.027), 0, 1.0), (slag(F, 0.4, 0.2, 0.9), 0, 0.6)), 0.12, 0.8), 0.005


def gongen(stor):
    # Dybt og blødt: en stor gong og en stortromme, slået med blød kølle. Gongen får lov at klinge ud
    G, B = RYST + 'Gong 1/gong_%s.wav', SLAG + 'Bass Drum 2/bassdrum_hit_%s.wav'
    if not stor: return sal(lag(6, (slag(G % 'p', 5.5, 4.0, 1.049), 0, 0.9), (slag(B % 'mp1', 2.5, 1.5, 1.2), 0, 0.5)), 0.15), 0.005
    return sal(lag(9.5, (slag(G % 'mf', 9, 6.0, 0.786), 0, 1.0), (slag(G % 'p', 8, 5.0, 1.049), 0.02, 0.5), (slag(B % 'mf1', 3, 1.8, 1.2), 0, 0.65)), 0.18, 2.4), 0.005


def glasset(stor):
    # Vinglas, der gnides med en våd finger: tonen vokser op til mødet og klinger ud. En rørklokke, slået ganske svagt, sætter punktet
    def tone(navn, stem, før, efter, sving):
        x = optag(GLAS + navn, stem); e = np.convolve(np.abs(x).max(1), np.ones(4800) / 4800, 'same'); s = min(int(e.argmax()), len(x) - int((efter + 0.1) * SR)); s = max(s, int(før * SR)) # (det kraftigste sted i tonen)
        y = x[s - int(før * SR):s + int(efter * SR)].copy(); t = np.arange(len(y)) / SR - før
        return y * np.where(t < 0, np.sin(np.pi / 2 * np.clip(1 + t / før, 0, 1)) ** 3, np.exp(-np.maximum(t, 0) / sving) * np.clip((efter - t) / 1.0, 0, 1))[:, None]
    D5, Fis5, A5, D6 = ('glass1_D#4_Fast_1_main.wav', 587.3 / 630), ('glass2_F#4_Fast_1_Main.wav', 740 / 735), ('glass3_A#4_Fast_1_Main.wav', 880 / 964), ('glass4_D5_Fast_1_Main.wav', 1174.7 / 1182)
    K = RYST + 'Tubular Bells 1/chimes_D4_p_rr1.wav'
    if not stor: return sal(lag(5.5, (tone(*D5, 0.7, 3.8, 0.9), 0, 0.8), (tone(*A5, 0.7, 3.8, 0.7), 0, 0.5), (slag(K, 3.5, 2.5), 0.695, 0.35)), 0.25, 2.2), 0.7
    return sal(lag(9.5, (tone(*D5, 1.6, 7, 1.9), 0, 0.9), (tone(*A5, 1.4, 7, 1.7), 0.2, 0.7), (tone(*D6, 1.0, 6, 1.4), 0.6, 0.55), (tone(*Fis5, 1.2, 7, 1.9), 0.4, 0.5), (slag(K, 6, 4.5), 1.595, 0.6),
                       (slag(SLAG + 'Bass Drum 2/bassdrum_hit_mp1.wav', 2.5, 1.5, 1.4), 1.595, 0.35)), 0.3, 2.8), 1.6


def tordenen(stor):
    # Rigtig torden fra Yellowstone, langt væk. Regnen er filtreret fra (alt over 700 Hz er dæmpet)
    x = filter_(filter_(optag(W + '/torden.wav'), 'lowpass', 700, 1), 'highpass', 45); x /= np.abs(x).max()
    a, b, n = (118.1, 121.0, 0.72) if not stor else (10.55, 20.5, 0.95) # (n: der, hvor tordenen slår igennem)
    y = klip(x, a, b, n * 0.8, 1.6 if not stor else 6.0); return y / np.abs(y).max(), n


def glimtet(stor):
    # Næsten ingenting: et bækken, der strejfes, og ved carbon en svag hvirvel, der vokser op til lyset og dør ud
    B = RYST + 'Suspended Cymbal 1/susCymb1_%s.wav'
    if not stor: return sal(lag(5, (slag(B % 'hit_mp1', 4.5, 3.5), 0, 0.8)), 0.15), 0.005
    x = optag(B % 'cresc_2s'); h = 2400; e = np.sqrt((x[:len(x) // h * h] ** 2).mean(1).reshape(-1, h).mean(1)); top = (int(e.argmax()) + 0.5) * h / SR; før = min(top, 2.2)
    return sal(klip(x, top - før, top + 5.5, 0.5, 4.0), 0.2, 2.2), før


BUD = {'slaget': slaget, 'gongen': gongen, 'glasset': glasset, 'tordenen': tordenen, 'glimtet': glimtet,
       'sidste': lambda stor: L.sammenstød(P.D, stor)} # (lavet i koden: den, brugeren syntes lød kunstig)
# Hvor meget kraftigere end musikken (dB, 120-6000 Hz, det kraftigste halve sekund efter slaget), og hvor meget musikken går ned: (lille, stor, ned lille, ned stor)
OVER = {'slaget': (4, 8, 0, 2), 'gongen': (4, 7, 0, 2), 'glasset': (3, 6, 0, 1.5), 'tordenen': (4, 7, 0, 2), 'glimtet': (-4, 0, 0, 0)}
T1, T2 = P.HÆNDELSER['stjernen1'], P.HÆNDELSER['stjernen2']; FRA, TIL = P.START['stjernen'], P.START['supernova']


def kraft(x):
    m = sosfilt(butter(2, [120, 6000], 'bandpass', fs=SR, output='sos'), x.mean(1)) ** 2; h = 4800; e = m[:len(m) // h * h].reshape(-1, h).mean(1)
    return 10 * np.log10(np.convolve(e, np.ones(5) / 5, 'valid').max() + 1e-12) if len(e) > 5 else -99


def gem(navn, y, skru, fra=FRA, til=TIL):
    y = y[int(fra * SR):int(til * SR)].copy(); n = int(0.25 * SR); y[:n] *= np.linspace(0, 1, n)[:, None]; n = int(0.8 * SR); y[-n:] *= np.linspace(1, 0, n)[:, None]; f = f'{W}/prøve/{navn}'
    sf.write(f + '.raa.wav', y.astype(np.float32), SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.raa.wav', '-af', skru + 'alimiter=level=false:limit=0.8:attack=2:release=120', '-ar', '48000', '-c:a', 'libmp3lame', '-b:a', '160k', f + '.mp3'], check=True); os.remove(f + '.raa.wav')


if __name__ == '__main__':
    film = P.jævn(P.musik(W, P.BUD['film']), P.BUD['film']['løft']); t = np.arange(len(film)) / SR
    m1, m2 = (kraft(film[int((T - 0.3) * SR):int((T + 1.5) * SR)]) for T in (T1, T2)); print(f'musikken ved mødet {m1:.1f} dB, ved carbon {m2:.1f} dB')
    for navn in sys.argv[3:] or BUD:
        y = np.zeros_like(film); ned = np.zeros(len(film)); begge = np.zeros((15 * SR, 2))
        for stor, T, m in ((False, T1, m1), (True, T2, m2)):
            x, nul = BUD[navn](stor); x = np.concatenate([x, np.zeros((SR // 2, 2))])
            if navn in OVER: over, d = OVER[navn][stor], OVER[navn][2 + stor]; g = db(m + over - kraft(x))
            else: g, d = db(P.STYRKE['stjernen2' if stor else 'stjernen1']), 6 if stor else 4; over = kraft(x * g) - m
            i = int((T - nul) * SR); y[i:i + len(x)] += x * g; ned = np.minimum(ned, np.where(t < T, -d * np.clip(1 - (T - t) / 0.05, 0, 1), -d * np.exp(-(t - T) / 0.9)))
            alene = x[:-SR // 2] * g; print(f"  {navn:9}{'stor ' if stor else 'lille'} {over:5.1f} dB over musikken, top {20 * np.log10(np.abs(alene).max()):.1f} dB, {len(alene) / SR:.1f} s, slaget {nul:.2f} s inde")
            k = int((T - T1 + 1.7 - nul) * SR); begge[k:k + len(alene)] += alene
        gem(f'sam-{navn}', film * db(ned)[:, None] + y, 'volume=2.5dB,'); gem(f'alene-{navn}', begge, 'loudnorm=I=-18:TP=-2:LRA=20,', 0, 14)
    gem('sam-uden', film, 'volume=2.5dB,') # (2,5 dB: så meget løfter lav_proeve.py hele turen til -16 LUFS)
