# Laver kortene over Neptuns måne Triton (js/data/maaner-neptun.js, js/solsystem/isgigant.js).
# Hent originalen (300 MB, public domain), og kør:
#   python3 -I lav_triton.py <Triton_Voyager2_ClrMosaic_GlobalFill_600m.tif> <ud-mappe>
# Giver triton-4k.jpg (pc) og triton-2k.jpg (tablet, telefon og tests) i gråtoner og triton-tone.png (et lille farvekort).
#
# Originalen: Paul Schenk, Lunar and Planetary Institute (PIA18668, 21. august 2014), lavet af Voyager 2's billeder fra
# august 1989 gennem orange, grønt og blåt filter, 14.138 x 7.069 pixel (600 m pr. pixel):
#   https://planetarymaps.usgs.gov/mosaic/Triton_Voyager2_ClrMosaic_GlobalFill_600m.tif
# 0° (siden mod Neptun) i midten og østlig længde til højre (står i USGS' .lbl, og Zin Maculae ligger rigtigt ved
# 24° S, 68° Ø). Filen er lagret i sRGB-lignende tal, som programmets andre månekort.
#
# - Lysstyrken er gennemsnittet af de tre farver i fuld skarphed. 4k er ca. 2 km pr. pixel ved ækvator.
# - Farverne i originalen er forstærkede og meget kornede (og har et grønt skær). Farvekortet er derfor sløret (ca. 2,5°),
#   dæmpet til MÆTNING og drejet, så gennemsnittet bliver næsten hvidt med et svagt rødligt skær (VARM, valgt af os).
#   Det ganges på gråtonerne (sætTone i maane.js) og er delt med SKALA (TONE_SKALA i maaner-neptun.js).
# - Den nordlige del lå i mørke i 1989 og er sort i originalen. Den bliver en jævn, grå flade ("aldrig fotograferet") med
#   samme lysstyrke som det fotograferede nord for ækvator, og kanten er blød (ca. 2°).

import os, sys
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
SORT = 4  # pixel under dette er "ikke fotograferet"
MÆTNING = 0.22
VARM = np.array([1.045, 1.0, 0.95])
SKALA = 1.25


def slør(a, r):
    """Gaussisk sløring af et 2D-kort, der går hele vejen rundt (float32)."""
    k = int(3 * r) + 1
    x = np.pad(a, ((k, k), (0, 0)), mode='edge')
    x = np.pad(x, ((0, 0), (k, k)), mode='wrap')
    y = Image.fromarray(x.astype(np.float32), 'F')
    # (Pillow slører ikke 'F' med GaussianBlur, så det gøres med to 1D-foldninger)
    v = np.exp(-0.5 * (np.arange(-k, k + 1) / r) ** 2); v /= v.sum()
    x = np.asarray(y)
    x = np.apply_along_axis(lambda s: np.convolve(s, v, 'same'), 0, x)
    x = np.apply_along_axis(lambda s: np.convolve(s, v, 'same'), 1, x)
    return x[k:-k, k:-k]


def lav(ind, ud):
    im = Image.open(ind).convert('RGB').resize((4096, 2048), Image.BOX)
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    bredde = 90 - (np.arange(h) + 0.5) / h * 180
    cb = np.cos(np.radians(bredde))[:, None]
    maske = Image.fromarray(((a.max(2) > SORT) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    maske = maske.filter(ImageFilter.MinFilter(9))  # skær kanten væk
    m = np.asarray(maske).astype(np.float32) / 255
    m[bredde < 0] = 1  # alt syd for ækvator er fotograferet
    lys = a.mean(2)
    nord = m * cb * (bredde > 0)[:, None]
    grå = float((lys * nord).sum() / nord.sum())
    blød = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(np.float32) / 255
    blød = np.clip(2 * blød - 1, 0, 1) * m
    ny = grå + blød * (lys - grå)
    # Sømmen ved ±180°: springet deles ligeligt over 24 pixel på hver side
    spring = ny[:, 0] - ny[:, -1]
    før = np.abs(spring).mean()
    for i in range(24):
        f = 0.5 * (1 - i / 24)
        ny[:, i] -= spring * f
        ny[:, -1 - i] += spring * f
    # Polerne er ét punkt: de sidste rækker glider over i deres gennemsnit
    for i in range(12):
        f = 1 - i / 12
        ny[h - 1 - i] = ny[h - 1 - i] * (1 - f) + ny[h - 14].mean() * f
    snit = float((ny * cb).sum() / (cb.sum() * w))
    g = Image.fromarray(np.clip(ny + 0.5, 0, 255).astype(np.uint8))
    g.save(os.path.join(ud, 'triton-4k.jpg'), quality=84)
    g.resize((2048, 1024), Image.BOX).save(os.path.join(ud, 'triton-2k.jpg'), quality=88)

    # Farverne: forholdet til lysstyrken, sløret inden for det fotograferede, dæmpet og drejet hen mod VARM
    lille = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((512, 256), Image.BOX)).astype(np.float32)
    ml = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((512, 256), Image.BOX)).astype(np.float32) / 255
    ml = (ml > 0.99).astype(np.float32)
    n = slør(ml, 3.5)
    farve = np.stack([slør(lille[..., k] * ml, 3.5) / np.maximum(n, 1e-3) for k in range(3)], -1)
    farve /= np.maximum(farve.mean(2, keepdims=True), 1)
    cl = np.cos(np.radians(90 - (np.arange(256) + 0.5) / 256 * 180))[:, None]
    midt = np.array([(farve[..., k] * ml * cl).sum() / (ml * cl).sum() for k in range(3)])
    vægt = np.clip(n, 0, 1)[..., None]
    tone = VARM / VARM.mean() * (1 + MÆTNING * (farve / midt - 1) * vægt)
    tone[..., 1] = np.minimum(tone[..., 1], tone[..., 0] * VARM[1] / VARM[0])  # intet grønt skær
    tone /= tone.mean(2, keepdims=True)
    t = Image.fromarray(np.clip(tone / SKALA * 255 + 0.5, 0, 255).astype(np.uint8))
    t.resize((256, 128), Image.BOX).save(os.path.join(ud, 'triton-tone.png'), optimize=True)
    print(f'fotograferet {(m * cb).sum() / (cb.sum() * w) * 100:.0f} %, kortets gennemsnit {snit / 255:.3f}, grå {grå / 255:.3f}, '
          f'søm før {før:.1f} efter {np.abs(ny[:, 0] - ny[:, -1]).mean():.1f}, tone {tone.min():.2f}-{tone.max():.2f}')


if __name__ == '__main__':
    lav(sys.argv[1], sys.argv[2])
