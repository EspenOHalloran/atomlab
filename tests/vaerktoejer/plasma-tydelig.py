# Hvor tydelige er kernerne i Stjerneovnen? Forskellen i farve (CIE Lab, delta E) mellem hver kerne og ringen om den.
# Brug: python3 tests/vaerktoejer/plasma-tydelig.py tests/billeder/plasma/<navn> [...]
# Under ca. 10 er svært at se på et øjeblik, over ca. 25 er tydeligt. Kerner bag panelerne tælles ikke med.
import glob, json, os, sys
import numpy as np
from PIL import Image


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


for mappe in sys.argv[1:]:
    for fil in sorted(glob.glob(os.path.join(mappe, '*.json'))):
        billede = np.asarray(Image.open(fil[:-5] + '.png').convert('RGB')).astype(float)
        L = lab(billede)
        h, b = L.shape[:2]
        yy, xx = np.mgrid[0:h, 0:b]
        kerner = json.load(open(fil))
        dE = []
        for k in kerner:
            if k['type'] != 'p' or not (30 < k['x'] < b - 30 and 90 < k['y'] < h - 60):
                continue
            # Ligger en anden kerne oven i eller tæt på, siger ringen ikke noget om baggrunden
            if any(a is not k and np.hypot(a['x'] - k['x'], a['y'] - k['y']) < 3.2 * k['r'] for a in kerner):
                continue
            d = np.hypot(xx - k['x'], yy - k['y'])
            inde = L[d < 0.75 * k['r']]
            ring = L[(d > 1.8 * k['r']) & (d < 2.8 * k['r'])]
            if len(inde) < 4 or inde.std(0).max() > 60:
                continue
            dE.append(np.linalg.norm(inde.mean(0) - ring.mean(0)))
        dE = np.array(dE)
        midt = billede[int(h * 0.3):int(h * 0.75), int(b * 0.3):int(b * 0.7)].mean((0, 1)).astype(int)
        print(f'{os.path.basename(mappe):>10} {os.path.basename(fil)[:-5]:<22} n={len(dE):2d}  median {np.median(dE):5.1f}  svageste {dE.min():5.1f}  tiendedel {np.percentile(dE, 10):5.1f}  midten (r,g,b) {tuple(midt)}')
