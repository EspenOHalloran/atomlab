"""Asteroidernes rigtige baner til Asteroidebæltet og overblikket (docs/drejebog-asteroidebaeltet.md, afsnit 10, A1).

Henter JPL's Small-Body Database (SBDB Query API, ssd-api.jpl.nasa.gov) med alle asteroider med H < 15 i klasserne
IMB, MBA og OMB (hovedbæltet) og TJN (Jupiters trojanere), med fuld præcision. Krediteres "NASA/JPL Solar System
Dynamics". Banerne er oskulerende elementer i ekliptikkens retninger (J2000) og bruges uden planeternes træk (Kepler).

Filerne (sorteret efter H, de klareste først, så de første N altid er de N klareste):
- baner-0.bin: de første 5.000 (overblikket og testene)
- baner-1.bin: resten med H < 14 (sammen med del 0: tablet)
- baner-2.bin: resten (H 14-15, kun pc)
Hver del er "struct of arrays": a, e, i, Ω, ω og M (Uint16, little endian, N af hver) og så én byte pr. asteroide med
H (round(H · 8)) og +128 for en trojaner. 13 byte pr. asteroide. Grænserne for tallene står i GRÆNSER.
M er regnet om til den fælles epoke (EPOKE) med middelbevægelsen n (de få med en anden epoke i JPL).

js/data/asteroider/banefil.js skrives også: epoken, grænserne, delene og de kendte (Ceres, Vesta, Pallas og Hygiea med
fuld præcision og deres plads i listen). Værktøjet skriver til sidst tallene i faktagrundlagets afsnit 6, så de kan
sammenlignes (fordelingen, Kirkwood-hullerne og kuglen).

Kør:
    python lav_asteroider.py            (henter fra JPL, ca. 14 MB)
    python lav_asteroider.py alle.json  (en fil, der allerede er hentet med de samme felter)
"""
import sys
import os
import json
import math
import datetime
import urllib.request
import urllib.parse
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
JS = os.path.normpath(os.path.join(HER, '..', '..', '..', 'js', 'data', 'asteroider', 'banefil.js'))
FELTER = ['spkid', 'pdes', 'name', 'a', 'e', 'i', 'om', 'w', 'ma', 'n', 'epoch', 'H', 'class']
EPOKE = 2461200.5  # JD (TDB), 9. juni 2026: JPL's fælles epoke for næsten alle
# Grænserne for Uint16 (a i AU, e, i i grader). Vinklerne Ω, ω og M går fra 0 til 360°.
GRÆNSER = {'a': (1.8, 5.5), 'e': (0.0, 0.65), 'i': (0.0, 60.0)}
DEL0 = 5000  # de første (overblikket og testene)
H_TABLET = 14.0  # del 0 og 1: H < 14 (tablet)
KENDTE = {1: 'ceres', 4: 'vesta', 2: 'pallas', 10: 'hygiea'}


def hent():
    url = 'https://ssd-api.jpl.nasa.gov/sbdb_query.api?' + urllib.parse.urlencode({
        'fields': ','.join(FELTER),
        'sb-class': 'IMB,MBA,OMB,TJN',
        'sb-cdata': json.dumps({'AND': ['H|LT|15']}),
        'full-prec': 'true',
    })
    with urllib.request.urlopen(url, timeout=300) as svar:
        return json.load(svar)


def main():
    data = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else hent()
    assert data['fields'] == FELTER, data['fields']
    rækker = data['data']
    assert len(rækker) == int(data['count'])
    tal = lambda r, k: float(r[FELTER.index(k)])
    nr = np.array([int(r[0]) - 20000000 if int(r[0]) < 30000000 else 0 for r in rækker])
    a = np.array([tal(r, 'a') for r in rækker])
    e = np.array([tal(r, 'e') for r in rækker])
    i = np.array([tal(r, 'i') for r in rækker])
    om = np.array([tal(r, 'om') for r in rækker])
    w = np.array([tal(r, 'w') for r in rækker])
    ma = np.array([tal(r, 'ma') for r in rækker])
    n = np.array([tal(r, 'n') for r in rækker])  # grader pr. døgn
    ep = np.array([tal(r, 'epoch') for r in rækker])
    H = np.array([tal(r, 'H') for r in rækker])
    klasse = np.array([r[12] for r in rækker])
    trojaner = klasse == 'TJN'
    assert (H < 15).all() and set(klasse) <= {'IMB', 'MBA', 'OMB', 'TJN'}
    # n passer med a (Keplers 3. lov med Solens masse): k = 0,01720209895 rad/døgn
    n_a = np.degrees(0.01720209895 / a ** 1.5)
    assert np.abs(n / n_a - 1).max() < 1e-3, np.abs(n / n_a - 1).max()
    # M til den fælles epoke
    anden = ep != EPOKE
    ma = np.mod(ma + n * (EPOKE - ep), 360.0)
    for k, (lav, høj) in GRÆNSER.items():
        x = {'a': a, 'e': e, 'i': i}[k]
        assert x.min() >= lav and x.max() <= høj, (k, x.min(), x.max())
    # Sorteret efter H, så efter nummeret (de unummererede sidst, efter betegnelsen)
    pdes = [r[1] for r in rækker]
    orden = sorted(range(len(rækker)), key=lambda j: (H[j], nr[j] == 0, nr[j], pdes[j]))
    orden = np.array(orden)

    def u16(x, lav, høj):
        return np.clip(np.round((x - lav) / (høj - lav) * 65535), 0, 65535).astype('<u2')

    def vinkel16(x):
        return (np.round(np.mod(x, 360.0) / 360.0 * 65536) % 65536).astype('<u2')

    kol = [
        u16(a, *GRÆNSER['a']), u16(e, *GRÆNSER['e']), u16(i, *GRÆNSER['i']),
        vinkel16(om), vinkel16(w), vinkel16(ma),
    ]
    hb = (np.round(H * 8).astype(int) | np.where(trojaner, 128, 0)).astype('u1')
    assert (np.round(H * 8) < 128).all()

    Hs = H[orden]
    slut1 = int(np.searchsorted(Hs, H_TABLET, side='left'))
    dele = [(0, DEL0), (DEL0, slut1), (slut1, len(orden))]
    navne = []
    for d, (fra, til) in enumerate(dele):
        idx = orden[fra:til]
        blok = b''.join(k[idx].tobytes() for k in kol) + hb[idx].tobytes()
        assert len(blok) == 13 * len(idx)
        navn = f'baner-{d}.bin'
        with open(os.path.join(HER, navn), 'wb') as f:
            f.write(blok)
        navne.append((navn, len(idx)))
        print(f'{navn}: {len(idx)} asteroider, {len(blok) / 1024:.0f} KB, H {Hs[fra]:.2f}-{Hs[til - 1]:.2f}, '
              f'{int(trojaner[idx].sum())} trojanere')

    plads = {int(nr[j]): int(np.where(orden == j)[0][0]) for j in range(len(rækker)) if nr[j] in KENDTE}
    kendte = []
    for nummer, kid in KENDTE.items():
        j = int(np.where(nr == nummer)[0][0])
        kendte.append(f"  {kid}: {{ nr: {nummer}, navn: '{rækker[j][2]}', indeks: {plads[nummer]}, H: {float(H[j])!r}, "
                      f"a: {float(a[j])!r}, e: {float(e[j])!r}, i: {float(i[j])!r}, Ω: {float(om[j])!r}, ω: {float(w[j])!r}, M: {float(ma[j])!r} }},")
    i_dag = datetime.date.today().isoformat()
    js = f"""// Lavet af billeder/solsystem/asteroider/lav_asteroider.py ({i_dag}) fra JPL's Small-Body Database
// (ssd-api.jpl.nasa.gov, "NASA/JPL Solar System Dynamics"). Ret ikke i hånden: Kør værktøjet igen.
// Banefilerne (baner-*.bin) ligger i billeder/solsystem/asteroider/. Læses af js/data/asteroider/baner.js.

export const HENTET = '{i_dag}';
export const EPOKE = {EPOKE}; // JD (TDB): M er middelanomalien på denne dag
export const GRÆNSER = {{ a: {list(GRÆNSER['a'])}, e: {list(GRÆNSER['e'])}, i: {list(GRÆNSER['i'])} }};
// Delene i rækkefølge: de første 5.000 (overblikket og testene), resten med H < {H_TABLET:g} (tablet) og resten (pc)
export const DELE = [{', '.join(f"{{ fil: '{f}', antal: {m} }}" for f, m in navne)}];
export const ANTAL = {{ bælte: {int((~trojaner).sum())}, trojanere: {int(trojaner.sum())} }};
// De største med JPL's tal i fuld præcision (grader og AU) og deres plads i listen (sorteret efter H)
export const KENDTE = {{
{chr(10).join(kendte)}
}};
"""
    os.makedirs(os.path.dirname(JS), exist_ok=True)
    with open(JS, 'w', encoding='utf-8') as f:
        f.write(js)
    print('skrev', JS)
    print(f'{int(anden.sum())} har en anden epoke i JPL (M regnet om til {EPOKE})')

    # ---------- Tallene i faktagrundlagets afsnit 6 (hovedbæltet, epoken, Kepler) ----------
    mb = ~trojaner
    r, z = plads_au(a[mb], e[mb], i[mb], om[mb], w[mb], ma[mb])
    print(f'hovedbæltet: {int(mb.sum())} asteroider')
    print('afstand fra Solen: 1 %% %.2f, 5 %% %.2f, 50 %% %.2f, 95 %% %.2f AU' % tuple(np.percentile(r, [1, 5, 50, 95])))
    print('højde over baneplanet: 50 %% %.2f, 90 %% %.2f AU' % tuple(np.percentile(np.abs(z), [50, 90])))
    # Hullet: antal i 0,01 AU om resonansen. Naboerne: middel pr. 0,01 AU 0,03-0,08 AU på hver side (som testen)
    for navn, p, q in [('4:1', 4, 1), ('3:1', 3, 1), ('5:2', 5, 2), ('7:3', 7, 3), ('2:1', 2, 1)]:
        ar = 5.2034 * (q / p) ** (2 / 3)
        hul = int(((a[mb] >= ar - 0.005) & (a[mb] < ar + 0.005)).sum())
        ind = ((a[mb] >= ar - 0.08) & (a[mb] < ar - 0.03)).sum() / 5
        ud = ((a[mb] >= ar + 0.03) & (a[mb] < ar + 0.08)).sum() / 5
        print(f'{navn} ved {ar:.3f} AU: {hul} pr. 0,01 AU (naboerne {ind:.0f} indenfor og {ud:.0f} udenfor)')


def plads_au(a, e, i, om, w, M):
    """Afstand fra Solen og højde over ekliptikken (AU) på epoken (Keplers ligning)."""
    M = np.radians(M)
    E = M + e * np.sin(M)
    for _ in range(30):
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    x = a * (np.cos(E) - e)
    y = a * np.sqrt(1 - e * e) * np.sin(E)
    w, i = np.radians(w), np.radians(i)
    z = np.sin(w) * np.sin(i) * x + np.cos(w) * np.sin(i) * y
    return np.hypot(x, y), z


if __name__ == '__main__':
    main()
