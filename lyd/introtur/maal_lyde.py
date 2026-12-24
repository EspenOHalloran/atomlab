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
    env = np.sqrt(np.convolve(m ** 2, np.ones(240) / 240, 'same')); p = int(env.argmax()); top = env[p]
    a = p
    while a > 0 and env[a] > top * 0.1: a -= 1
    b = len(env) - 1
    while b > p and env[b] < top * 10 ** (-40 / 20): b -= 1
    ud = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', fil, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    M = [float(v) for v in re.findall(r' M:\s*(-?[\d.]+)', ud)]; tp = re.findall(r'Peak:\s*(-?[\d.]+|-inf)', ud)
    db = lambda v: 10 * np.log10(v + 1e-12)
    return {'maks LUFS': max(M) if M else None, 'top dBTP': float(tp[-1]), 'anslag ms': round((p - a) / sr * 1000), 'udklang s': round((b - p) / sr, 1),
            '<120': round(del_(0, 120)), '120-800': round(del_(120, 800)), '800-5k': round(del_(800, 5000)), 'lille højttaler dB': round(db((lille ** 2).max() if False else np.max(np.convolve(lille ** 2, np.ones(4800) / 4800, 'same'))) - db(np.max(np.convolve(m ** 2, np.ones(4800) / 4800, 'same'))), 1), 'klip': int((np.abs(x) >= 0.999).sum())}


if __name__ == '__main__':
    for f in sys.argv[1:]: print(os.path.join(*f.split(os.sep)[-2:]), mål(f))
