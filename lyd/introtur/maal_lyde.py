# Måler lyde: styrke (LUFS), top, anslag, udklang, hvor kraften ligger, og hvor meget en lille højttaler kan spille.
# Brug: python3 lyd/introtur/maal_lyde.py <fil.wav> [flere filer]
import subprocess, re, sys, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt


def mål(fil):
    x, sr = sf.read(fil, always_2d=True); m = x.mean(1)
    S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr); del_ = lambda a, b: 100 * S[(f >= a) & (f < b)].sum() / S.sum()
    lille = sosfilt(butter(4, 250, 'highpass', fs=sr, output='sos'), m) # (en telefon eller en bærbar spiller næsten intet under ca. 250 Hz)
    def glat(v, n): c = np.cumsum(np.pad(v, (n // 2 + 1, n // 2))); return (c[n:] - c[:-n])[:len(v)] / n
    env = np.sqrt(np.maximum(0, glat(m ** 2, 240))); p = int(env.argmax()); top = env[p]
    b = len(env) - 1
    while b > p and env[b] < top * 10 ** (-40 / 20): b -= 1
    ud = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', fil, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    M = [float(v) for v in re.findall(r' M:\s*(-?[\d.]+)', ud)]; tp = re.findall(r'Peak:\s*(-?[\d.]+|-inf)', ud)
    k = glat(m ** 2, 960); q = np.maximum(k, k.max() * 1e-5); spring = float(10 * np.log10(q[1200:] / q[:-1200]).max()) # (hvor meget lyden springer op på 25 ms)
    db = lambda v: 10 * np.log10(v + 1e-12)
    return {'maks LUFS': max(M) if M else None, 'top dBTP': float(tp[-1]), 'spring dB': round(spring, 1), 'udklang s': round((b - p) / sr, 1),
            '<120': round(del_(0, 120)), '120-800': round(del_(120, 800)), '800-5k': round(del_(800, 5000)), 'lille højttaler dB': round(float(db(glat(lille ** 2, 4800).max()) - db(glat(m ** 2, 4800).max())), 1), 'klip': int((np.abs(x) >= 0.999).sum())}


if __name__ == '__main__':
    for f in sys.argv[1:]: print(os.path.join(*f.split(os.sep)[-2:]), mål(f))
