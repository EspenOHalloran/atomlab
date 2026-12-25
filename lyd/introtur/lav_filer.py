# Laver de færdige mp3-filer til turen (lyd/introtur/*.mp3): musikken "Filmen" delt i stykker, der kan flyttes, når ventetiden skifter, og hver lyd for sig.
# Brug: python3 lyd/introtur/lav_filer.py <arbejdsmappe> <mappe med VCSL> [bud på sammenstødet, fx glasset] [kun]. Tallene, den skriver, hører til i js/data/introlyd.js.
# Med 'kun' laves kun de to filer til sammenstødet (så skal arbejdsmappen ikke have musikken), og linjen til STØD skrives ud, klar til at sætte ind.
import os, subprocess, sys
import numpy as np
import soundfile as sf
import lav_sammenstoed as S, lav_lyde as L, lav_proeve as P
SR = 48000; W = S.W; UD = os.path.dirname(os.path.abspath(__file__)); LØFT = 2.5 # (dB, så hele turen er -16 LUFS, se lav_proeve.py)
BUD = sys.argv[3] if len(sys.argv) > 3 else 'glasset'
KUN = 'kun' in sys.argv[4:]
# (navn, optagelse, sekund i optagelsen, T hvor stykket er lavet fra, T hvor filen begynder, T hvor den slutter, sekunder den toner ud). Hvert stykke er længere, end der er brug for
STYKKER = [('musik-lys', 'pathetique-1', 489.59, 0, 0, 50.5, 0.15), ('musik-chok', 'pathetique-1', 489.59, 0, 46.6, 68, 4), ('musik-steppe', 'stepper', 0, 59.4, 59.4, 133, 4),
           ('musik-morgen', 'morgen', 0, 93.3, 93.3, 165, 4), ('musik-slut', 'morgen', 217.9, 161.2, 161.2, 171, 1.5)]


def gem(navn, y, skru='', kval='6.5'):
    f = f'{UD}/{navn}.mp3'; sf.write(f + '.wav', y.astype(np.float32), SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', *(['-af', skru] if skru else []), '-map_metadata', '-1', '-ar', '48000', '-c:a', 'libmp3lame', '-q:a', kval, f], check=True); os.remove(f + '.wav'); return os.path.getsize(f)


if __name__ == '__main__':
    alt = 0; stød = []
    for navn, fil, fra, T, a, b, ud in [] if KUN else STYKKER:
        m = P.jævn(P.musik(W, {'stykker': [(fil, fra, T, 0.02)], 'slut': (min(b + 1, P.LANG - 1), 0.2)}), P.BUD['film']['løft'])[int(a * SR):int(b * SR)].copy()
        n = int(ud * SR); m[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]; k = gem(navn, m, f'volume={LØFT}dB,alimiter=level=false:limit=0.8:attack=4:release=120'); alt += k; print(f'{navn:14} T0 {a:6.1f}  {len(m) / SR:5.1f} s  {k // 1000} kB')
    toner = P.BUD['film']['toner']; m1, m2 = -33.7, -29.5 # (musikkens styrke ved de to sammenstød, fra lav_sammenstoed.py)
    for navn in P.HÆNDELSER:
        slag = navn.startswith('stjernen'); ud = f'stoed-{BUD}-{navn[-1]}' if slag else 'lyd-' + navn
        if KUN and not slag: continue
        if slag:
            stor = navn.endswith('2'); x, nul = S.BUD[BUD](stor); g = (m2 if stor else m1) + S.OVER[BUD][stor] - S.kraft(np.concatenate([x, np.zeros((SR // 2, 2))]))
        else: x, nul = L.LYDE[navn](toner.get(navn, P.C)); g = P.STYRKE[navn]
        top = np.abs(x).max(); k = gem(ud, x / top * 0.85, kval='7'); alt += k; dB = g + LØFT + 20 * np.log10(top / 0.85)
        if slag: stød.append(f'{{ nul: {nul:.3f}, dB: {dB:.1f} }}')
        print(f'{ud:16} nul {nul:.3f}  styrke {dB:6.1f} dB  {len(x) / SR:5.1f} s  {k // 1000} kB')
    print(f'i alt {alt / 1e6:.2f} MB'); print(f"STØD i js/data/introlyd.js:  {BUD}: [{', '.join(stød)}],")
