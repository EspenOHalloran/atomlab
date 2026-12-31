# Beskærer turenes billeder til det runde vindue på forsiden (Ture i js/turekort.js), ens med verdenernes (../verdener/lav_vinduer.py):
#   python3 lav_ture.py <mappe med rå png> [turens id …] [--ark kontaktark.jpg]     (uden id: alle, der har et råt billede i mappen)
# De rå billeder tages med tests/vaerktoejer/tur-billeder.mjs og gemmes ikke i repoet. Skriver <turens id>.jpg (512×512).
import os, sys
import numpy as np
from PIL import Image
HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HER, '..', 'verdener'))
from lav_vinduer import lav, mål
KANT = .07  # rækker vinduet ud over det rå billede, tones billedets kant ud over så stor en del af bredden

def råt(v, ind):
    b = Image.open(os.path.join(ind, v['fil'] + '.png')).convert('RGB')
    W, H = b.size
    halv, cx, cy = v['r'] * W / v['fyld'], v['x'] * W, v['y'] * W
    yy, xx = np.mgrid[0:H, 0:W]
    ude = [(cx - halv < 0, xx), (cx + halv > W, W - 1 - xx), (cy - halv < 0, yy), (cy + halv > H, H - 1 - yy)]
    m = np.ones((H, W))
    for rækker, afstand in ude:
        if rækker:
            t = np.clip(afstand / (KANT * W), 0, 1)
            m *= t * t * (3 - 2 * t)
    a = (np.asarray(b) / 255) ** v.get('gamma', 1)
    return Image.fromarray((a * m[..., None] * 255).round().astype(np.uint8))

# gamma: over 1 gør et lyst billede mørkere uden at gøre det gråt (styrke gør det mat)
# fil: det rå billede (<id>-<trin>a eller b). x, y, r: motivets midte og radius (andel af det rå billedes bredde). Resten som i lav_vinduer.py
T = {
    # Atomer
    'foerste-atom': dict(fil='foerste-atom-5b', x=.53, y=.52, r=.25, fyld=.80),
    'striber': dict(fil='striber-5a', x=.64, y=.37, r=.27, fyld=.95, styrke=1.7),
    'toner': dict(fil='toner-5b', x=.5, y=.43, r=.15, fyld=.60, gamma=1.7),
    'bakken': dict(fil='bakken-2b', x=.5, y=.44, r=.32, fyld=.95, styrke=1.15),
    'kuglen': dict(fil='kuglen-1b', x=.505, y=.46, r=.42, fyld=.95),  # råbilledet: ringen trukket 30 % ned, maskinen fra Blender (klædt()) fremme
    'laasen': dict(fil='laasen-laast', x=.505, y=.485, r=.40, fyld=.95),  # råbilledet: trin 1, kassen med den smækkede lås fra Blender (klædt()) fremme, taget i et vindue på 1100×1250
    # Kemi
    'molekyler': dict(fil='molekyler-2b', x=.5, y=.26, r=.23, fyld=.80),
    'ild': dict(fil='ild-1b', x=.34, y=.50, r=.27, fyld=.85),
    'ild2': dict(fil='ild2-gammel', x=.5, y=.5, r=.45, fyld=.92),
    'ild3': dict(fil='ild3-4a', x=.35, y=.50, r=.27, fyld=.85, gamma=2, mæt=1.15),
    'knaldgas': dict(fil='knaldgas-2b', x=.46, y=.44, r=.40, fyld=.92, gamma=1.35, mæt=1.1),
    # Liv
    'opskriften': dict(fil='opskriften-1b', x=.5, y=.5, r=.36, fyld=.86),
    'ordene': dict(fil='ordene-4b', x=.36, y=.61, r=.24, fyld=.95),
    'kopien': dict(fil='kopien-1b', x=.53, y=.53, r=.36, fyld=.95),
    'fejlen': dict(fil='fejlen-4b', x=.46, y=.42, r=.28, fyld=.95, gamma=1.2),
    'begyndelsen': dict(fil='begyndelsen-2b', x=.5, y=.47, r=.33, fyld=.82),
    # Elektricitet
    'volt': dict(fil='volt-2b', x=.5, y=.385, r=.37, fyld=.97, gamma=1.15),
    'batteri': dict(fil='batteri-1b', x=.5, y=.39, r=.46, fyld=.98),
    'stregkode': dict(fil='stregkode-gammel', x=.63, y=.28, r=.33, fyld=.95, styrke=1.1),
    'naalen': dict(fil='naalen-gammel', x=.46, y=.40, r=.42, fyld=.95, gamma=1.15),
    # Rummet
    'overblik': dict(fil='overblik-gammel', x=.5, y=.5, r=.40, fyld=.92, styrke=1.5),
    'asteroidebaeltet': dict(fil='asteroidebaeltet-2b', x=.503, y=.36, r=.335, fyld=.95, styrke=1.3),
    'aarstider': dict(fil='aarstider-4b', x=.54, y=.45, r=.36, fyld=.95, styrke=1.15),  # Danmark i lyset den 21. juni
    'staa-paa-maanerne': dict(fil='staa-paa-maanerne-gammel', x=.58, y=.44, r=.40, fyld=.92, gamma=1.35, mæt=1.2),
    'under-isen': dict(fil='under-isen-gammel', x=.47, y=.5, r=.44, fyld=.88, gamma=1.6, mæt=1.2),
    'land-med-huygens': dict(fil='land-med-huygens-gammel', x=.5, y=.53, r=.30, fyld=.80, gamma=1.15),
    'rejsen-i-tid': dict(fil='rejsen-i-tid-1a', x=.18, y=.40, r=.10, fyld=.90),
    'hvordan-kan-det-ske': dict(fil='hvordan-kan-det-ske-4b', x=.62, y=.21, r=.29, fyld=.92, sort=.13, styrke=1.7),
    # Biblioteket
    'den-nye-stjerne': dict(fil='den-nye-stjerne-1b', x=.52, y=.34, r=.32, fyld=.95, styrke=1.25),
    'tre-smaa-stjerner': dict(fil='tre-smaa-stjerner-2b', x=.31, y=.33, r=.11, fyld=.80, styrke=1.3),
    'den-urolige-naal': dict(fil='den-urolige-naal-gammel', x=.5, y=.33, r=.28, fyld=.90),
    'himlens-ur': dict(fil='himlens-ur-4a', x=.56, y=.32, r=.38, fyld=.95, styrke=1.05),
    'stenen-der-straalede': dict(fil='stenen-der-straalede-klar', x=.281, y=.247, r=.105, fyld=.95),  # råbilledet: SKARP=2 curie-billeder.mjs stenen-der-straalede 1024 768 <mappe> nej nej klar
    'det-umulige-atom': dict(fil='det-umulige-atom-1b', x=.264, y=.357, r=.215, fyld=.90, styrke=1.6),  # råbilledet: TRIN=1 SKARP=2 VENT=14
    'saturns-oerer': dict(fil='saturns-oerer-gammel', x=.5, y=.41, r=.31, fyld=.80),
    'lige-hurtigt': dict(fil='lige-hurtigt-gammel', x=.49, y=.37, r=.42, fyld=.95),
    'stenen-og-maanen': dict(fil='stenen-og-maanen-gammel', x=.5, y=.37, r=.31, fyld=.86, gamma=1.7),
}

if __name__ == '__main__':
    arg = sys.argv[1:]
    ark = arg.pop(arg.index('--ark') + 1) if '--ark' in arg else None
    ind, ider = arg[0], [a for a in arg[1:] if a != '--ark']
    kø = [(i, v) for i, v in T.items() if (not ider or i in ider) and os.path.exists(os.path.join(ind, v['fil'] + '.png'))]
    A = Image.new('RGB', (8 * 210, -(-len(kø) // 8) * 210), (4, 6, 15))
    for n, (navn, v) in enumerate(kø):
        a, rr = lav(v['fil'], {'sort': .02, 'styrke': 1, 'mæt': 1, **v, 'billede': råt(v, ind)}, ind)
        im = Image.fromarray((a * 255).round().astype(np.uint8))
        ud = os.path.join(HER, f'{navn}.jpg')
        im.save(ud, quality=84, optimize=True, progressive=True)
        m = mål(a, rr)
        print(f"{navn:20} {os.path.getsize(ud) / 1024:4.0f} KB  kant {m['kant']:.3f}  midt {m['midt']:.2f}  top {m['top']:.2f}  fylder {m['fylder']:.2f}")
        maske = Image.fromarray(((rr < 1) * 255).astype(np.uint8)).resize((200, 200), Image.LANCZOS)
        A.paste(im.resize((200, 200), Image.LANCZOS), ((n % 8) * 210 + 5, (n // 8) * 210 + 5), maske)
    if ark:
        A.save(ark, quality=86)
