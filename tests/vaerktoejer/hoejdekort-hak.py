# Hak i et højdekort (spor Solsystemet, 23. december 2026, docs/erfaringer/rodaarsager-grafik.md): Er et kort gjort større med
# Image.BOX, står nogle søjler og rækker to gange, og skråningerne får trin, der ses som striber i lyset (ikke en test).
# Kør:  python3 tests/vaerktoejer/hoejdekort-hak.py <højdekort ...>   (16 bit i rød og grøn, kræver numpy og Pillow)
# For hver søjle (og række) måles skridtet til naboen delt med skridtene på hver side, kun hvor der er stejlt. 1 = jævnt,
# 0 = søjlen står to gange. "hak" er andelen under 0,5. Over 2-3 % i begge retninger er værd at se på.
# Kun de midterste op til 2048 × 2048 pixel måles (ca. 1 sekund pr. kort).
import sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None


def forhold(h, stejl=24):
    # stejl: i tal af 65535 (24 er 3 trin i kort gemt i trin på 8, ca. 11 m på Mars)
    d = np.abs(np.diff(h, axis=1))
    nabo = (d[:, :-2] + d[:, 2:]) / 2
    med = nabo > stejl
    q = np.where(med, d[:, 1:-1], 0).sum(0) / np.maximum(np.where(med, nabo, 0).sum(0), 1e-6)
    return q[med.sum(0) > 50]


for fil in sys.argv[1:]:
    a = np.asarray(Image.open(fil).convert('RGB')).astype(np.float32)
    H, B = a.shape[:2]
    b, n = min(B, 2048), min(H, 2048)
    a = a[(H - n) // 2:(H + n) // 2, (B - b) // 2:(B + b) // 2]
    h = a[:, :, 0] * 256 + a[:, :, 1]
    tekst = []
    for navn, x in (('søjler', h), ('rækker', h.T)):
        q = forhold(x)
        tekst.append(f'{navn}: hak {(q < 0.5).mean() * 100:4.1f} %, mindst {q.min():.2f}, spredning {q.std():.2f}' if len(q) else f'{navn}: fladt')
    print(f'{fil.split("/")[-1]:40s} {B}×{H}  ' + ' | '.join(tekst))
