"""Portrætterne til Videnskabsfolkene i Biblioteket (docs/plan-videnskabsfolk.md, "Portrætterne").

Et rigtigt portræt fra personens egen tid (maleri, kobberstik eller gammelt foto) laves om til et ens
"kobberstik": linjer, der bliver tykkere, hvor billedet er mørkt, en ekstra krydsskravering i skyggerne, korte
streger langs kanterne (øjne, næse og mund) og en oval ramme på papirfarve. Alle personer får samme filter,
så de ligner ét sæt, selv om kilderne er meget forskellige.

Kun PIL og numpy. Kildebillederne lægges ikke i repoet (docs/retning.md). Kør:
    python lav_portraet.py <person> [mappe med kildebilledet] [ud-mappe]
Uden mappe hentes kilden fra Wikimedia (en ærlig User-Agent og en thumbnail i en standardbredde, ellers svarer
Wikimedia 429). Fra november 2026 ligger thumbnails på thumb.wikimedia.org, og upload.wikimedia.org svarer 429. Uden ud-mappe skrives <person>.webp ved siden af denne fil.

Licensen for hver kilde står i PERSONER og skal også stå i KILDER.md, før billedet kommer med i programmet.
"""
import os
import sys
import urllib.request
import numpy as np
from PIL import Image, ImageFilter

HER = os.path.dirname(os.path.abspath(__file__))
UA = 'Mozilla/5.0 (compatible; image-fetch/1.0)'  # et generelt navn: projektets navn sendes ikke til andre sider
B, H = 600, 750          # det færdige billede (4:5), vises ca. 300 CSS-px bredt med dpr 2
SKALA = 2                # der tegnes i dobbelt størrelse og gøres mindre bagefter (bløde kanter på linjerne)
PAPIR = np.array([241, 232, 211], float)
BLÆK = np.array([40, 30, 24], float)

PERSONER = {
    'huygens': {
        # Caspar Netscher, 1671 (Museum Boerhaave, lån fra Haags Historisch Museum). Commons: PD-Art,
        # PD-old-auto-expired (Netscher døde 1684). Et foto af et maleri, hvis beskyttelse er udløbet, har ingen
        # egen ret i Danmark (ophavsretsloven § 70 stk. 4).
        'fil': 'huygens.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/'
               'Caspar_Netscher_-_Christiaan_Huygens%2C_the_astronomer%2C_1671.jpg/'
               '960px-Caspar_Netscher_-_Christiaan_Huygens%2C_the_astronomer%2C_1671.jpg',
        'udsnit': (195, 50, 835, 850),   # venstre, top, højre, bund i kilden (960 x 1258), 4:5
        'gamma': 0.55,                   # < 1 gør lyst (malerier fra 1600-tallet er mørke)
        'baggrund': 0.45,                # hvor meget den store tone trykkes sammen og løftes (0 = intet)
        'detalje': 1.9,                  # hvor meget detaljerne forstærkes
    },
    'tycho': {
        # Jacob de Gheyn II, kobberstik, "ætatis suæ anno 40, anno Dni 1586" (Museum of Fine Arts, Houston, via Google
        # Art Project). Commons: PD-Art, PD-old-100-expired. Et foto af et stik fra 1586 har ingen egen ret i Danmark
        # (§ 70 stk. 4). Udsnittet er hovedet og kraven inde i buen, uden våbenskjoldene (drejebog-tycho.md afsnit 11).
        'fil': 'tycho.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/'
               'Jacques_de_Gheyn_Ii_-_Portrait_of_Tycho_Brahe%2C_astronomer_%28without_a_hat%29_-_Google_Art_Project.jpg/'
               '960px-Jacques_de_Gheyn_Ii_-_Portrait_of_Tycho_Brahe%2C_astronomer_%28without_a_hat%29_-_Google_Art_Project.jpg',
        'udsnit': (236, 160, 724, 770),  # i kilden (960 x 1335), 4:5
        'gamma': 0.75,
        'baggrund': 0.3,
        'detalje': 1.4,
    },
    'roemer': {
        # Jacob Coning, maleri fra omkring 1700. Commons: "Rømer, Ole (ur Berømte danske maend).jpg", fra
        # "Farvereproduktioner efter 20 portrætter af berømte danske mænd" (København 1943). PD-Art, PD-old-100 (Coning
        # døde 1724). Et foto af et maleri fra omkring 1700 har ingen egen ret i Danmark (§ 70 stk. 4), og fotoet fra 1943
        # er over 50 år gammelt (docs/drejebog-roemer.md afsnit 11). Udsnittet er hovedet og parykken
        'fil': 'roemer.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/'
               'R%C3%B8mer%2C_Ole_%28ur_Ber%C3%B8mte_danske_maend%29.jpg/'
               '960px-R%C3%B8mer%2C_Ole_%28ur_Ber%C3%B8mte_danske_maend%29.jpg',
        'udsnit': (200, 20, 800, 770),   # i kilden (960 x 1199), 4:5
        'gamma': 0.8,                    # parykken er lysere end baggrunden: lidt gamma og lidt baggrund, så krøllerne ses
        'baggrund': 0.2,
        'detalje': 1.4,
    },
    'einstein': {
        # Ferdinand Schmutzer, foto 1921 (Einstein under et foredrag i Wien), restaureret af Adam Cuerden efter Østrigs
        # Nationalbiblioteks eksemplar. Commons: PD-Austria og PD-old-auto-expired (Schmutzer døde 1928). Både et
        # fotografisk værk (70 år efter fotografens død) og et fotografisk billede (50 år) er frit i Danmark
        # (docs/drejebog-einstein.md afsnit 11). Udsnittet er hovedet med kraven og lidt af kridtbuen på tavlen.
        'fil': 'einstein.jpg',
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/'
               'Einstein_1921_by_F_Schmutzer_-_restoration.jpg/'
               '960px-Einstein_1921_by_F_Schmutzer_-_restoration.jpg',
        'udsnit': (300, 90, 780, 690),   # i kilden (960 x 1261), 4:5
        'gamma': 0.7,
        'baggrund': 0.5,
        'detalje': 1.6,
    },
    'galilei': {
        # Justus Sustermans, 1635 (Uffizi). Commons: "Justus Sustermans - Portrait of Galileo Galilei (Uffizi).jpg",
        # 2.113 x 2.500 px, Public domain (Sustermans døde 1681). Et foto af et maleri, hvis beskyttelse er udløbet, har
        # ingen egen ret i Danmark (§ 70 stk. 4). Ikke filen med "1636" i navnet (Greenwich, et andet maleri,
        # docs/drejebog-galilei.md afsnit 11). Udsnittet er hovedet, skægget og kraven
        'fil': 'galilei.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/'
               'Justus_Sustermans_-_Portrait_of_Galileo_Galilei_%28Uffizi%29.jpg/'
               '960px-Justus_Sustermans_-_Portrait_of_Galileo_Galilei_%28Uffizi%29.jpg',
        'udsnit': (140, 0, 800, 825),    # i kilden (960 x 1136), 4:5
        'gamma': 0.6,                    # mørk baggrund og mørk dragt: lyst nok til, at skægget og panden står frem
        'baggrund': 0.45,
        'detalje': 1.6,
    },
    'newton': {
        # Godfrey Kneller, 1689 (privat eje). Commons: "Portrait of Sir Isaac Newton, 1689.jpg", 2.218 x 2.671 px, fra
        # Cambridge University Librarys udstilling "Lines of Thought". Public domain (Kneller døde 1723). Et foto af et
        # maleri, hvis beskyttelse er udløbet, har ingen egen ret i Danmark (§ 70 stk. 4). Ikke filen "(brightened)" og
        # ikke Knellers portræt fra 1702, hvor andre har rejst krav (docs/drejebog-newton.md afsnit 11). Udsnittet er
        # hovedet, håret og den hvide krave
        'fil': 'newton.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/'
               'Portrait_of_Sir_Isaac_Newton%2C_1689.jpg/'
               '960px-Portrait_of_Sir_Isaac_Newton%2C_1689.jpg',
        'udsnit': (240, 0, 800, 700),    # i kilden (960 x 1156), 4:5
        'gamma': 0.6,                    # mørk baggrund og mørk kappe: lyst nok til, at håret og ansigtet står frem
        'baggrund': 0.45,
        'detalje': 1.6,
    },
    'oersted': {
        # C.W. Eckersberg, 1822 (Danmarks Tekniske Museum, Helsingør). Commons: "Ørsted.jpg", 2.309 x 2.918 px, "Self-scanned".
        # Public Domain Mark (Eckersberg døde 1853). Et foto af et maleri, hvis beskyttelse er udløbet, har ingen egen ret i
        # Danmark (§ 70 stk. 4, docs/drejebog-oersted.md afsnit 11). Udsnittet er hovedet, kraven og halstørklædet
        'fil': 'oersted.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/%C3%98rsted.jpg/960px-%C3%98rsted.jpg',
        'udsnit': (170, 120, 746, 840),  # i kilden (960 x 1213), 4:5
        'gamma': 0.7,                    # sort frakke og mørkt værksted, men et lyst ansigt
        'baggrund': 0.4,
        'detalje': 1.6,
    },
    'bohr': {
        # AB Lagrelius & Westphal, foto fra omkring 1922 (Nobelstiftelsens bog "Les Prix Nobel"). Commons: "Niels Bohr.jpg",
        # 1.456 x 2.048 px, Public domain (PD Sweden og PD US expired, læst 24. december 2026). Et firmafoto uden navngiven
        # fotograf, over 100 år gammelt (docs/fakta-videnskabsfolk/bohr.md afsnit 6). Udsnittet er hele bredden: hovedet fylder
        # næsten billedet
        'fil': 'bohr.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Niels_Bohr.jpg/960px-Niels_Bohr.jpg',
        'udsnit': (0, 40, 960, 1240),    # i kilden (960 x 1350), 4:5
        'gamma': 0.8,
        'baggrund': 0.4,
        'detalje': 1.6,
    },
    'curie': {
        # Henri Manuel, foto fra omkring 1920. Commons: "Marie Curie c1920.jpg", 1.460 x 1.984 px, kilden er Christie's.
        # Public domain (Manuel døde 11. september 1947, så det har været frit i Danmark siden 2018, læst 24. december 2026,
        # docs/fakta-videnskabsfolk/curie.md afsnit 9). Udsnittet er hovedet, håret og den mønstrede krave
        'fil': 'curie.jpg',
        'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Marie_Curie_c1920.jpg/960px-Marie_Curie_c1920.jpg',
        'udsnit': (96, 60, 864, 1020),   # i kilden (960 x 1305), 4:5
        'gamma': 0.62,                   # mørk baggrund og sort frakke: lyst nok til, at håret står frem
        'baggrund': 0.45,
        'detalje': 1.6,
    },
}


def hent(mappe, p):
    sti = os.path.join(mappe, p['fil'])
    if not os.path.exists(sti):
        req = urllib.request.Request(p['url'], headers={'User-Agent': UA})
        with urllib.request.urlopen(req) as svar, open(sti, 'wb') as f:
            f.write(svar.read())
    return Image.open(sti).convert('RGB')


def lysstyrke(billede, p):
    """Gråtone 0-1 (0 = sort), strakt ud mellem 1 % og 99 %, gjort lysere med gamma."""
    a = np.asarray(billede, float) / 255
    l = 0.30 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]
    lav, høj = np.percentile(l, [1, 99])
    l = np.clip((l - lav) / (høj - lav), 0, 1) ** p['gamma']
    # Lokal kontrast: Den store, bløde tone trykkes sammen mod lys (baggrund), og detaljerne (krøller, folder og
    # ansigtet) forstærkes. Ellers bliver et mørkt maleri bare en mørk flade af linjer
    stor = slør(l, 30)
    l = 0.5 + (stor - 0.5) * (1 - p['baggrund']) + p['baggrund'] * 0.25 + (l - stor) * p['detalje']
    return np.clip(l, 0, 1)


def slør(a, r):
    # PIL slører kun 8-bit billeder. Tonen i tre kanaler (høj, mellem og lav byte) ville være for meget: 8 bit er nok
    im = Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, float) / 255


def linjer(l, vinkel, periode, bredde, bøj):
    """Parallelle linjer med vinklen (grader). bredde (0-1) er linjens tykkelse i hver pixel. bøj forskyder
    linjerne efter tonen, så de buer langs formerne som i et rigtigt stik."""
    h, b = l.shape
    y, x = np.mgrid[0:h, 0:b].astype(float)
    v = np.radians(vinkel)
    t = (x * np.cos(v) + y * np.sin(v)) / periode + bøj
    afstand = np.abs((t % 1) - 0.5) * 2          # 0 midt på linjen, 1 midt mellem to linjer
    halv = 1 / periode                           # en halv pixel i linjens enhed (bløde kanter)
    return np.clip((bredde - afstand) / (2 * halv) + 0.5, 0, 1)


def kanter(l):
    """Korte, mørke streger, hvor tonen skifter hurtigt (øjne, næse, mund og kanten af håret)."""
    g = slør(l, 1.2)
    gy, gx = np.gradient(g)
    m = np.hypot(gx, gy)
    m = m / (np.percentile(m, 99.5) + 1e-9)
    return np.clip((m - 0.35) * 1.6, 0, 1)


def stik(l):
    blød = slør(l, 2.0)
    bøj = slør(l, 18) * 2.2
    m1 = linjer(blød, 18, 7.0, np.clip((1 - blød) * 0.95, 0.04, 0.92), bøj)
    m2 = linjer(blød, -48, 7.5, np.clip((0.55 - blød) * 1.8, 0, 0.8), bøj * 0.6)
    m3 = linjer(blød, 75, 8.0, np.clip((0.25 - blød) * 2.5, 0, 0.6), 0)
    blæk = np.maximum.reduce([m1, m2, m3, kanter(l) * 0.85])
    return blæk


def oval(h, b):
    """Maske for ovalen (1 indeni) og de to tynde linjer i rammen."""
    y, x = np.mgrid[0:h, 0:b].astype(float)
    cx, cy, rx, ry = b / 2, h * 0.49, b * 0.45, h * 0.46
    r = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    px = 1 / min(rx, ry)
    inde = np.clip((1 - r) / px + 0.5, 0, 1)
    ring = lambda r0, tyk: np.clip((tyk - np.abs(r - r0)) / px, 0, 1)
    return inde, np.maximum(ring(1.0 + 3 * px, 1.6 * px), ring(1.0 + 10 * px, 0.8 * px))


def lav(person, mappe, ud):
    p = PERSONER[person]
    kilde = hent(mappe, p).crop(p['udsnit']).resize((B * SKALA, H * SKALA), Image.LANCZOS)
    l = lysstyrke(kilde, p)
    blæk = stik(l)
    inde, ramme = oval(H * SKALA, B * SKALA)
    blæk = np.maximum(blæk * inde, ramme)
    rng = np.random.default_rng(1)
    papir = PAPIR + rng.normal(0, 2.5, l.shape)[..., None]   # en svag struktur i papiret
    rgb = papir * (1 - blæk[..., None]) + BLÆK * blæk[..., None]
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).resize((B, H), Image.LANCZOS)
    os.makedirs(ud, exist_ok=True)
    sti = os.path.join(ud, f'{person}.webp')
    im.save(sti, quality=88, method=6)
    print(sti, os.path.getsize(sti), 'byte')


if __name__ == '__main__':
    person = sys.argv[1] if len(sys.argv) > 1 else 'huygens'
    mappe = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HER, 'kilder')
    ud = sys.argv[3] if len(sys.argv) > 3 else HER
    os.makedirs(mappe, exist_ok=True)
    lav(person, mappe, ud)
