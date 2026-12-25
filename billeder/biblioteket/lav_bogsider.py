"""Siderne fra bøgerne til Videnskabsfolkene i Biblioteket (docs/plan-videnskabsfolk.md, afsnit 6, og drejebogens
afsnit "Bogen selv"). Højst fire sider pr. bog (Galilei har fem, jeres svar
20. december 2026).

Siderne hentes fra en frigivet skanning på archive.org (licensen står i SIDER og i KILDER.md) og gøres mindre:
1000 px brede og WebP med den kvalitet, der lige holder filen under MAKS (ca. 150-200 KB). Huygens' og Tychos sider
klippes ikke (Einsteins, Rømers, Galileis, Newtons, Ørsteds og Curies gør, se 'udsnit'), så de
glødende steder i js/data/opdagelser/<bog>.js (i % af siden) passer til billedet. Laves en side om med et andet
udsnit, skal stederne måles igen.

Kun PIL. Kildebillederne lægges ikke i repoet (mappen kilder/ er i .gitignore). Kør:
    python lav_bogsider.py <bog> [mappe med kilderne] [ud-mappe]
Uden mappe hentes siderne fra archive.org (w1200 er den største størrelse, archive.org giver uden at pakke hele
bogen ud). Uden ud-mappe skrives <bog>-<side>.webp ved siden af denne fil.
"""
import io
import os
import sys
import urllib.request
from PIL import Image

HER = os.path.dirname(os.path.abspath(__file__))
UA = 'Mozilla/5.0 (compatible; image-fetch/1.0)'  # et generelt navn: projektets navn sendes ikke til andre sider
BREDDE = 1000        # px. Vises ca. 330-500 CSS-px bredt, så skriften kan læses med dpr 2
MAKS = 195 * 1024    # byte pr. side (budgettet er ca. 150-200 KB, planen afsnit 6)
# Comptes rendus 1898 (Curie C7): bindet, filens navn og skanningens side
CR = 'https://archive.org/download/ComptesRendusAcademieDesSciences{0}/ComptesRendusAcadmieDesSciences-Tome{1}/page/n{2}.jpg'

BØGER = {
    'huygens': {
        # Systema Saturnium (Haag 1659), Smithsonian Libraries' eksemplar. archive.org-metadata: "Public domain. The
        # Library considers that this work is no longer under copyright protection." Sidens nummer i skanningen (n)
        # er ikke sidetallet: s. 16 er n33, s. 47-48 er n66-n67, og tavlen "Pag. 35" er n51.
        'arkiv': 'CristianiHugeni00HuygA',
        'sider': {'tavle': 51, 's16': 33, 's47': 66, 's48': 67},
    },
    'tycho': {
        # De nova stella (København 1573) i Videnskabernes Selskabs faksimile fra 1901 ("Fototypi. Pacht & Crone"),
        # Toronto-eksemplaret (skannet 2009). archive.org-metadata: "NOT_IN_COPYRIGHT" uden en licens (se KILDER.md og
        # docs/drejebog-tycho.md, spørgsmål 4: jeres svar 19. november 2026 er at bruge den). Siden A er n36, kortet
        # B1b n45, brevet til Pratensis med "O crassa ingenia" n32 og farven D2 n62.
        'arkiv': 'operumprimitiasd00brahuoft',
        'sider': {'a': 36, 'b1b': 45, 'brevet': 32, 'd2': 62},
    },
    'einstein': {
        # Annalen der Physik 1905 i "Serials in Microfilm" (sim_...). Teksten er fri fra 2026 (Einstein døde 1955), men
        # mikrofilmen har ingen licens og ingen dato (docs/fakta-einstein-bog.md, afsnit 6, jeres svar 1: bruges med
        # "Ærligt talt" og kontakten til sat tekst). De to sider ligger i hver sit bind, så hver side har sit 'arkiv'.
        # Mikrofilmen har sorte kanter og nabosidens kant med, så siden klippes til papiret ('udsnit' i kildens px,
        # w1200 giver her ca. 2080 px). Stederne i js/data/opdagelser/einstein.js er målt på det klippede billede.
        'sider': {
            's904': {'arkiv': 'sim_annalen-der-physik_1905_17_5', 'n': 127, 'udsnit': (440, 110, 1988, 2720)},
            's641': {'arkiv': 'sim_annalen-der-physik_1905_18_3', 'n': 234, 'udsnit': (45, 135, 1910, 2980)},
            # Sitzungsberichte 1915, s. 845 (E4, 22. november 2026): Googles skanning af Minnesotas eksemplar (reserven i
            # docs/drejebog-einstein.md afsnit 11, jeres go 22. november 2026). w1200 giver her 1240 px. Udsnittet tager
            # den tomme margen væk, men beholder linjen "Digitized by Google / Original from University of Minnesota"
            # nederst, så skanningen bærer sin kilde (Google beder om, at den bliver stående)
            's845': {'arkiv': 'SitzungsberichtePreussAkad19152', 'n': 372, 'udsnit': (130, 140, 1090, 1767)},
        },
    },
    'roemer': {
        # Philosophical Transactions bd. 12, nr. 136 (1677), s. 893-894 og tavlen: Royal Society og JSTOR's skanning
        # ("Early Journal Content") på archive.org med Public Domain Mark (docs/drejebog-roemer.md afsnit 11, jeres svar 4
        # 21. november 2026). n0 er s. 893 (JSTOR's bjælke nederst skæres fra), n1 s. 894, og n2 er tavlen, hvor Fig. 11
        # står i øverste venstre hjørne. Fig. 11 hentes i fuld størrelse ('stor', 3969 px), for udsnittet er lille, og den
        # bliver 870 px bred. Rømers egen liste "Obser. primi Jovialium Parisiis" er fra Commons (Kirstine Meyers gengivelse
        # 1915, PD-old-100): billedet er side 4 (venstre) og side 1 (højre), så kun højre halvdel bruges
        'arkiv': 'paper-doi-10_1098_rstl_1677_0024',
        'sider': {
            's893': {'n': 0, 'udsnit': (170, 100, 1730, 2600)},
            'fig11': {'n': 2, 'stor': True, 'udsnit': (180, 80, 1050, 1660), 'bredde': 870},
            's894': {'n': 1, 'udsnit': (170, 30, 1730, 2560)},
            'liste': {'url': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/'
                             'Ole_R%C3%B8mer_-_Obser._Primi_Jovialium_Parisiis_-_pp1%2B4.jpg/'
                             '3840px-Ole_R%C3%B8mer_-_Obser._Primi_Jovialium_Parisiis_-_pp1%2B4.jpg',
                      'fil': 'roemer-liste-3840.jpg', 'udsnit': (1920, 0, 3840, 2826)},
        },
    },
    'galilei': {
        # Sidereus Nuncius (Venedig 1610), Smithsonian Libraries' eksemplar: "CC0 ... public domain (free of copyright
        # restrictions)" på library.si.edu (docs/fakta-videnskabsfolk/galilei.md afsnit 5). Bladene har kun ét tal, på
        # forsiden: Forsiden af blad N er n(2N+6) for blad 17-28, og bagsiden er ét højere. w1200 giver her ca. 2100 px.
        # Bogen har brede, tomme margener, så siden klippes ind til teksten med lidt papir om ('udsnit'), ellers bliver
        # skriften for lille på en telefon. gaade-* er Galileis egne tegninger af de tre nætter i gåden, klippet ud af de
        # samme sider (én linje: "Ori.", stjernerne, Jupiter og "Occ.").
        'arkiv': 'Sidereusnuncius00Gali',
        'sider': {
            's17f': {'n': 40, 'udsnit': (170, 130, 1590, 2470)},
            's17b': {'n': 41, 'udsnit': (490, 110, 1910, 2450)},
            's18f': {'n': 42, 'udsnit': (200, 110, 1620, 2450)},
            's18b': {'n': 43, 'udsnit': (470, 110, 1890, 2450)},
            's28f': {'n': 62, 'udsnit': (150, 120, 1570, 2460)},
            'gaade-7': {'n': 40, 'udsnit': (240, 2163, 1540, 2303), 'bredde': 900},
            'gaade-10': {'n': 41, 'udsnit': (590, 1933, 1890, 2073), 'bredde': 900},
            'gaade-15': {'n': 43, 'udsnit': (560, 2042, 1860, 2182), 'bredde': 900},
        },
    },
    'newton': {
        # Philosophiae Naturalis Principia Mathematica (London 1687), Smithsonian Libraries' eksemplar: "CC0 ... public
        # domain (free of copyright restrictions)" på library.si.edu (docs/fakta-videnskabsfolk/newton.md afsnit 5). I bog III
        # er side N billedet n(N-3). w1200 giver her 1930 px. Siderne klippes til teksten. Tegningen er fra en anden bog: A
        # Treatise of the System of the World (London 1728), Wellcome Library (Public Domain Mark), n36, klippet til de fem
        # ringe (den håndskrevne linje "Page 6." under dem er skåret fra)
        'arkiv': 'philosophiaenat00newt',
        'sider': {
            's403': {'n': 400, 'udsnit': (10, 70, 1690, 2510)},
            's406': {'n': 403, 'udsnit': (240, 70, 1920, 2510)},
            's407': {'n': 404, 'udsnit': (0, 50, 1680, 2490)},
            'bjerget': {'arkiv': 'b30538567', 'n': 36, 'udsnit': (0, 400, 1640, 2224)},
        },
    },
    'oersted': {
        # Experimenta circa effectum conflictus electrici in acum magneticam (København 1820), hele skriftet på fire sider.
        # Smithsonian Libraries' eksemplar. archive.org-metadata: "Public domain. The Library considers that this work is no
        # longer under copyright protection" (docs/fakta-videnskabsfolk/oersted.md afsnit 1). Side N er n(N+3), og w1200 giver
        # her ca. 1550 px. Margenerne er brede, så siden klippes til teksten med lidt papir om. Alle fire udsnit er lige store,
        # så siden ikke hopper, når man skifter fane
        'arkiv': 'Experimentacirc00Orst',
        'sider': {
            's1': {'n': 4, 'udsnit': (130, 185, 1250, 1725)},
            's2': {'n': 5, 'udsnit': (293, 175, 1413, 1715)},
            's3': {'n': 6, 'udsnit': (85, 185, 1205, 1725)},
            's4': {'n': 7, 'udsnit': (347, 175, 1467, 1715)},
        },
    },
    'curie': {
        # La Radiologie et la Guerre (Paris 1921), planche IV over for s. 36: fotoet af en af de 18 røntgenvogne (det øverste af de
        # to). BnF's eksemplar fra Gallica: Linjen "Source gallica.bnf.fr / Bibliothèque nationale de France" skal stå ved billedet
        # (docs/fakta-videnskabsfolk/curie.md afsnit 9). Hentes i fuld størrelse (4267 px), så trykkets raster kan glattes ud
        'arkiv': 'bnf-bpt6k6565193m',
        'sider': {
            'vogn': {'n': 52, 'stor': True, 'udsnit': (440, 1068, 3380, 3158), 'bredde': 900, 'maks': 125 * 1024},
            # C7: fire sider fra Comptes rendus de l'Académie des sciences 1898, også fra Gallica (samme linje om kilden): bind 126,
            # s. 1101-1102 (n = side - 1) og bind 127, s. 177 og 1217 (n = side + 1). Filens navn i adressen er et andet end
            # arkivets id, derfor 'url' og 'fil'. Siderne er 3456 x 4677 og rent sort-hvide. Udsnittene er lige store (sidetallet,
            # teksten og lidt papir om), så siden ikke hopper, når man skifter fane. Stederne i js/data/opdagelser/curie-sider.js
            # er målt på de klippede billeder. Tabsfrit med 8 gråtoner ('toner') er skarpere og mindre end den almindelige WebP her
            's1101': {'url': CR.format('0126', '126-Janvier-juin1898', 1100), 'fil': 'cr126-n1100.jpg', 'udsnit': (558, 250, 2788, 3390), 'toner': 8},
            's1102': {'url': CR.format('0126', '126-Janvier-juin1898', 1101), 'fil': 'cr126-n1101.jpg', 'udsnit': (632, 260, 2862, 3400), 'toner': 8},
            's177': {'url': CR.format('0127', '127-Juillet-dcembre1898', 178), 'fil': 'cr127-n178.jpg', 'udsnit': (522, 272, 2752, 3412), 'toner': 8},
            's1217': {'url': CR.format('0127', '127-Juillet-dcembre1898', 1218), 'fil': 'cr127-n1218.jpg', 'udsnit': (478, 186, 2708, 3326), 'toner': 8},
        },
    },
}


def hent(mappe, arkiv, n, stor=False, url=None, fil=None):
    """En side fra archive.org (w1200, eller fuld størrelse med stor) eller et billede fra en adresse (url)."""
    sti = os.path.join(mappe, fil or f"{arkiv}-n{n}{'-stor' if stor else ''}.jpg")
    if not os.path.exists(sti):
        url = url or f"https://archive.org/download/{arkiv}/page/n{n}{'' if stor else '_w1200'}.jpg"
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        with urllib.request.urlopen(req) as svar, open(sti, 'wb') as f:
            f.write(svar.read())
    return Image.open(sti).convert('RGB')


def webp(billede, maks=MAKS):
    """Den højeste kvalitet (i trin af 5), der holder filen under maks."""
    for q in range(85, 30, -5):
        b = io.BytesIO()
        billede.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= maks:
            return b.getvalue(), q
    raise SystemExit('Siden bliver for stor selv med kvalitet 35')


def tabsfri(billede, toner):
    """En rent sort-hvid side (Curie): få gråtoner og tabsfri WebP."""
    g = billede.convert('L').point(lambda v: round(v / 255 * (toner - 1)) * 255 // (toner - 1))
    b = io.BytesIO()
    g.convert('RGB').save(b, 'WEBP', lossless=True, quality=100, method=6)
    return b.getvalue(), 'tabsfri'


def lav(navn, mappe, ud):
    bog = BØGER[navn]
    os.makedirs(mappe, exist_ok=True)
    for side, n in bog['sider'].items():
        # En side er enten nummeret i bogens arkiv eller {'arkiv', 'n', 'udsnit'} (Einstein: to bind og et udsnit).
        # Rømer: en side kan også have 'stor' (fuld størrelse), 'url' og 'fil' (et billede fra Commons) og 'bredde'.
        s = {'arkiv': bog.get('arkiv'), **n} if isinstance(n, dict) else {'arkiv': bog['arkiv'], 'n': n}
        kilde = hent(mappe, s['arkiv'], s.get('n'), s.get('stor', False), s.get('url'), s.get('fil'))
        if s.get('udsnit'):
            kilde = kilde.crop(s['udsnit'])
        b = s.get('bredde', BREDDE)
        h = round(kilde.height * b / kilde.width)
        lille = kilde.resize((b, h), Image.LANCZOS)
        data, q = tabsfri(lille, s['toner']) if s.get('toner') else webp(lille, s.get('maks', MAKS))
        sti = os.path.join(ud, f'{navn}-{side}.webp')
        with open(sti, 'wb') as f:
            f.write(data)
        print(f'{sti}: {b} x {h}, kvalitet {q}, {len(data) // 1024} KB')


if __name__ == '__main__':
    navn = sys.argv[1] if len(sys.argv) > 1 else 'huygens'
    mappe = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HER, 'kilder')
    ud = sys.argv[3] if len(sys.argv) > 3 else HER
    lav(navn, mappe, ud)
