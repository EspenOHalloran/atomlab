"""Banerne uden for Neptun og rumsondernes pladser til "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, U1).

1. Iskloderne: JPL's Small-Body Database (SBDB Query API, ssd-api.jpl.nasa.gov), klassen TNO med fuld præcision. Kun dem,
   hvis bane er god nok til at tegne: condition code højst 5, a 28-400 AU og e under 0,97 (og Pluto, der ingen kode har). Skrives til baner.bin.
   - Sorteret efter H (de klareste først), så de første N altid er de N klareste.
   - "Struct of arrays": a, e, i, Ω, ω og M (Uint16, little endian, N af hver) og en byte med round((H + 2) · 8).
     13 byte pr. klode. a gemmes logaritmisk (28-400 AU: trinnet er 0,004 %, ca. 0,002 AU ved 44 AU), for banerne spænder
     vidt. i går fra 0 til 180°, for nogle få går baglæns.
   - Epoken: Ikke alle har den samme epoke i JPL. M regnes om til den
     epoke, asteroidebæltet også bruger (EPOKE), så begge bælter tegnes med det samme antal døgn.
   - Middelbevægelsen: JPL's baner er om Solen på en bestemt dag. Solen vugger selv (mest på grund af Jupiter), så
     banens størrelse a svinger en halv procent, og regnet 100 år frem giver det et par grader. Derfor regnes a om til
     solsystemets tyngdepunkt, som kloderne langt ude i virkeligheden kredser om (Solens plads og fart om tyngdepunktet
     fra Horizons for hver epoke), og kun den bruges til M og n. Se regn_bary().
2. Sonderne: JPL Horizons, Voyager 1 (-31), Voyager 2 (-32) og New Horizons (-98), centrum Solen, ekliptikken J2000.
   Plads og fart hvert år, og tættere de år, hvor sonden fløj forbi en planet (så kurven passer). Imellem regner
   js/data/yderst/sonder-plads.js en blød kurve (Hermite). Skrives til js/data/yderst/sonder.js.

Krediteres "NASA/JPL Solar System Dynamics". Kør (ca. 1 min):
    python lav_yderst.py
"""
import os
import re
import json
import math
import time
import datetime
import urllib.request
import urllib.parse
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
JS = os.path.normpath(os.path.join(HER, '..', '..', '..', 'js', 'data', 'yderst'))
FELTER = ['spkid', 'pdes', 'name', 'a', 'e', 'i', 'om', 'w', 'ma', 'epoch', 'H', 'condition_code']
EPOKE = 2461200.5  # JD (TDB), 9. juni 2026, den samme som asteroidebæltet
GRÆNSER = {'a': (28.0, 400.0), 'e': (0.0, 0.97), 'i': (0.0, 180.0)}
KENDTE = {'134340': 'pluto', '136199': 'eris', '136108': 'haumea', '136472': 'makemake', '486958': 'arrokoth'}
K = 0.01720209895  # Gauss: rad pr. døgn ved 1 AU
MY_SOL = K * K  # AU³/døgn²
MY_ALLE = MY_SOL * (1 + 1 / 1047.3486 + 1 / 3497.898 + 1 / 22902.98 + 1 / 19412.24 + 1 / 332946)  # Solen og planeterne
# Sonderne: første dag (efter opsendelsen), sidste dag og årene med forbiflyvninger (tættere punkter)
SONDER = {
    'voyager1': (-31, '1977-09-08', '2100-01-01'),
    'voyager2': (-32, '1977-08-23', '2100-01-01'),
    'newhorizons': (-98, '2006-01-22', '2050-01-01'),
}
TOL_TIDLIG, TOL = 6e-4, 6e-5  # AU: højeste fejl på kurven før og efter den sidste planet
SIDSTE_PLANET = {'voyager1': 1981.5, 'voyager2': 1990.5, 'newhorizons': 2008.0}


def hent(url):
    for forsøg in range(5):  # (forbindelsen til JPL ryger en gang imellem)
        try:
            with urllib.request.urlopen(url, timeout=300) as svar:
                return svar.read()
        except OSError:
            if forsøg == 4:
                raise
            time.sleep(3 * 2 ** forsøg)


def horizons(krop, start, stop, skridt, centrum='500@10'):
    """Plads (AU) og fart (AU/døgn): liste af [JD, x, y, z, vx, vy, vz]."""
    tekst = hent('https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode({
        'format': 'text', 'COMMAND': f"'{krop}'", 'OBJ_DATA': "'NO'", 'MAKE_EPHEM': "'YES'", 'EPHEM_TYPE': "'VECTORS'",
        'CENTER': f"'{centrum}'", 'START_TIME': f"'{start}'", 'STOP_TIME': f"'{stop}'", 'STEP_SIZE': f"'{skridt}'",
        'VEC_TABLE': "'2'", 'REF_PLANE': "'ECLIPTIC'", 'OUT_UNITS': "'AU-D'", 'CSV_FORMAT': "'YES'",
    })).decode()
    m = re.search(r'\$\$SOE\n(.*?)\n\$\$EOE', tekst, re.S)
    assert m, tekst[-800:]
    ud = []
    for linje in m.group(1).split('\n'):
        f = linje.split(',')
        ud.append([float(f[0])] + [float(x) for x in f[2:8]])
    return np.array(ud)


# ---------- Iskloderne ----------
def rotation(i, om, w):
    """Fra baneplanet til ekliptikken: de to første kolonner (mod perihel og 90° foran)."""
    cO, sO, cw, sw, cI, sI = np.cos(om), np.sin(om), np.cos(w), np.sin(w), np.cos(i), np.sin(i)
    P = np.stack([cw * cO - sw * sO * cI, cw * sO + sw * cO * cI, sw * sI])
    Q = np.stack([-sw * cO - cw * sO * cI, -sw * sO + cw * cO * cI, cw * sI])
    return P, Q


def excentrisk(M, e):
    M = np.mod(M, 2 * np.pi)
    E = M + 0.85 * e * np.sign(np.sin(M))
    for _ in range(60):
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    return E


def tilstand(a, e, i, om, w, M, my):
    E = excentrisk(M, e)
    P, Q = rotation(i, om, w)
    r = a * (1 - e * np.cos(E))
    n = np.sqrt(my / a ** 3)
    b = a * np.sqrt(1 - e * e)
    x, y = a * (np.cos(E) - e), b * np.sin(E)
    vx, vy = -a * a * n / r * np.sin(E), a * b * n / r * np.cos(E)
    return P * x + Q * y, P * vx + Q * vy


def elementer(R, V, my):
    r, v2 = np.linalg.norm(R, axis=0), (V * V).sum(0)
    h = np.cross(R.T, V.T).T
    hn = np.linalg.norm(h, axis=0)
    a = 1 / (2 / r - v2 / my)
    ev = np.cross(V.T, h.T).T / my - R / r
    e = np.linalg.norm(ev, axis=0)
    i = np.arccos(h[2] / hn)
    om = np.arctan2(h[0], -h[1])
    knude = np.stack([np.cos(om), np.sin(om), 0 * om])
    w = np.arctan2((np.cross(knude.T, ev.T).T * h).sum(0) / hn, (knude * ev).sum(0))
    E = np.arctan2((R * V).sum(0) / np.sqrt(my * a), 1 - r / a)
    return a, e, i, np.mod(om, 2 * np.pi), np.mod(w, 2 * np.pi), np.mod(E - e * np.sin(E), 2 * np.pi)


def regn_bary(a, e, i, om, w, M, ep):
    """Banerne om solsystemets tyngdepunkt på den fælles epoke."""
    R, V = tilstand(a, e, i, om, w, M, MY_SOL)
    lav, høj = math.floor(ep.min()) - 20, math.ceil(max(ep.max(), EPOKE)) + 20
    sol = horizons(10, f'JD{lav}', f'JD{høj}', '10d', '500@0')  # Solen set fra tyngdepunktet
    for k in range(3):
        R[k] += np.interp(ep, sol[:, 0], sol[:, 1 + k])
        V[k] += np.interp(ep, sol[:, 0], sol[:, 4 + k])
    a, e, i, om, w, M = elementer(R, V, MY_ALLE)
    return a, e, i, om, w, np.mod(M + np.sqrt(MY_ALLE / a ** 3) * (EPOKE - ep), 2 * np.pi)


def iskloder():
    data = json.loads(hent('https://ssd-api.jpl.nasa.gov/sbdb_query.api?' + urllib.parse.urlencode(
        {'fields': ','.join(FELTER), 'sb-class': 'TNO', 'full-prec': 'true'})))
    assert data['fields'] == FELTER
    alle = data['data']
    F = {k: n for n, k in enumerate(FELTER)}
    # Pluto har ingen condition code (banen kommer fra JPL's planettabel og er den bedst kendte af dem alle)
    kode = lambda r: 0 if r[F['pdes']] == '134340' else int(r[F['condition_code']] or 9)
    rækker = [r for r in alle if r[F['a']] and r[F['H']] and kode(r) <= 5 and 28 <= float(r[F['a']]) <= 400 and float(r[F['e']]) < 0.97]
    tal = {k: np.array([float(r[F[k]]) for r in rækker]) for k in ['a', 'e', 'i', 'om', 'w', 'ma', 'epoch', 'H']}
    print(f"JPL kender {len(alle)} kloder uden for Neptun, {len(rækker)} har en god bane, {len(set(tal['epoch']))} epoker "
          f"({tal['epoch'].min():.1f}-{tal['epoch'].max():.1f})")
    g = np.radians
    a, e, i, om, w, M = regn_bary(tal['a'], tal['e'], g(tal['i']), g(tal['om']), g(tal['w']), g(tal['ma']), tal['epoch'])
    H = tal['H']
    print(f"a om Solen mod a om tyngdepunktet: middel {np.abs(a / tal['a'] - 1).mean() * 100:.2f} %, højst {np.abs(a / tal['a'] - 1).max() * 100:.1f} %")
    i, om, w, M = (np.degrees(x) for x in (i, om, w, M))
    beholdt = (a >= 28) & (a <= 400) & (e < 0.97)
    print(f'{int((~beholdt).sum())} falder uden for grænserne efter omregningen')
    orden = np.array([j for j in np.lexsort((np.arange(len(H)), H)) if beholdt[j]])

    def u16(x, lav, høj):
        return np.clip(np.round((x - lav) / (høj - lav) * 65535), 0, 65535).astype('<u2')
    vinkel16 = lambda x: (np.round(np.mod(x, 360) / 360 * 65536) % 65536).astype('<u2')
    la, ha = GRÆNSER['a']
    kol = [u16(np.log(a / la) / math.log(ha / la), 0, 1), u16(e, *GRÆNSER['e']), u16(i, *GRÆNSER['i']), vinkel16(om), vinkel16(w), vinkel16(M)]
    hb = np.round((H + 2) * 8)
    assert hb.min() >= 0 and hb.max() <= 255, (H.min(), H.max())
    blok = b''.join(k[orden].tobytes() for k in kol) + hb[orden].astype('u1').tobytes()
    with open(os.path.join(HER, 'baner.bin'), 'wb') as f:
        f.write(blok)
    print(f'baner.bin: {len(orden)} kloder, {len(blok) / 1024:.0f} KB, H {H.min():.1f} til {H.max():.1f}')
    kendte = []
    pdes = [r[F['pdes']] for r in rækker]
    for nr, kid in KENDTE.items():
        j = pdes.index(nr)
        kendte.append(f"  {kid}: {{ nr: {nr}, navn: '{rækker[j][F['name']]}', indeks: {int(np.where(orden == j)[0][0])}, H: {H[j]:g}, a: {a[j]:.7f}, "
                      f"e: {e[j]:.8f}, i: {i[j]:.6f}, Ω: {om[j]:.6f}, ω: {w[j]:.6f}, M: {M[j]:.6f} }},")
    i_dag = datetime.date.today().isoformat()
    with open(os.path.join(JS, 'banefil.js'), 'w', encoding='utf-8') as f:
        f.write(f"""// Lavet af billeder/solsystem/yderst/lav_yderst.py ({i_dag}) fra JPL's Small-Body Database (ssd-api.jpl.nasa.gov,
// "NASA/JPL Solar System Dynamics"). Ret ikke i hånden: Kør værktøjet igen. Filen læses af js/data/yderst/baner.js.

export const HENTET = '{i_dag}';
export const EPOKE = {EPOKE}; // JD (TDB): M er middelanomalien på denne dag (som asteroidebæltet)
export const GRÆNSER = {{ a: {list(GRÆNSER['a'])}, e: {list(GRÆNSER['e'])}, i: {list(GRÆNSER['i'])} }}; // a er gemt logaritmisk
export const FIL = 'baner.bin';
export const ANTAL = {len(orden)}; // med en god bane (condition code højst 5), dem tegner vi
export const KENDT_I_ALT = {len(alle)}; // alle kloder uden for Neptun i databasen
// Banerne om solsystemets tyngdepunkt (AU og grader) og pladsen i listen (sorteret efter H)
export const KENDTE = {{
{chr(10).join(kendte)}
}};
""")
    # Hullerne (faktagrundlagets fælde 9): antal pr. 30° længde i dag
    R, _ = tilstand(a, e, g(i), g(om), g(w), g(M), MY_ALLE)
    l = np.degrees(np.arctan2(R[1], R[0])) % 360
    print('antal pr. 30 graders længde:', np.histogram(l, bins=12, range=(0, 360))[0].tolist())
    print('bæltet: 39-48 AU', int(((a > 39) & (a < 48)).sum()), 'plutinoer (39,0-39,9)', int(((a > 39) & (a < 39.9)).sum()))


# ---------- Sonderne ----------
def hermite(p, q, jd):
    h = q[0] - p[0]
    t = (jd - p[0]) / h
    t2, t3 = t * t, t * t * t
    return (np.outer(2 * t3 - 3 * t2 + 1, p[1:4]) + np.outer((t3 - 2 * t2 + t) * h, p[4:7])
            + np.outer(-2 * t3 + 3 * t2, q[1:4]) + np.outer((t3 - t2) * h, q[4:7]))


def sonder():
    ud = []
    for navn, (krop, start, stop) in SONDER.items():
        fint = horizons(krop, start, stop, '1d')
        år = 2000 + (fint[:, 0] - 2451544.5) / 365.25
        punkter, k, værst, værst_sen = [0], 0, 0.0, 0.0
        while k < len(fint) - 1:
            tol = TOL_TIDLIG if år[k] < SIDSTE_PLANET[navn] else TOL
            skridt = min(730 if år[k] >= SIDSTE_PLANET[navn] else 365, len(fint) - 1 - k)
            while True:
                fejl = np.linalg.norm(hermite(fint[k], fint[k + skridt], fint[k:k + skridt + 1, 0]) - fint[k:k + skridt + 1, 1:4], axis=1).max()
                if fejl <= tol or skridt == 1:
                    break
                skridt = max(1, int(skridt * 0.8))
            værst = max(værst, fejl)
            if år[k] >= SIDSTE_PLANET[navn]:
                værst_sen = max(værst_sen, fejl)
            k += skridt
            punkter.append(k)
        v = fint[punkter]
        print(f'{navn}: {len(punkter)} punkter, fejl højst {værst:.6f} AU, efter den sidste planet {værst_sen * 149597870.7:.0f} km')
        def tal(x, d):  # kort ("-.0021"), men aldrig nuller væk fra et helt tal
            t = f'{x:.{d}f}'
            if d:
                t = t.rstrip('0').rstrip('.').replace('-0.', '-.')
                t = t[1:] if t.startswith('0.') else t
            return '0' if t in ('-0', '') else t
        rækker = ',\n    '.join(','.join([tal(r[0] - 2443000.5, 0)] + [tal(x, 5) for x in r[1:4]] + [tal(x, 8) for x in r[4:7]]) for r in v)
        ud.append(f"  {navn}: [\n    {rækker},\n  ],")
    i_dag = datetime.date.today().isoformat()
    with open(os.path.join(JS, 'sonder.js'), 'w', encoding='utf-8') as f:
        f.write(f"""// Lavet af billeder/solsystem/yderst/lav_yderst.py ({i_dag}) fra JPL Horizons ("NASA/JPL Solar System Dynamics").
// Ret ikke i hånden: Kør værktøjet igen. Læses af js/data/yderst/sonder-plads.js.
// Syv tal pr. punkt: døgn efter JD0, pladsen (AU) og farten (AU pr. døgn) set fra Solen, ekliptikken J2000.

export const JD0 = 2443000.5;
export const PUNKTER = {{
{chr(10).join(ud)}
}};
""")


if __name__ == '__main__':
    os.makedirs(JS, exist_ok=True)
    iskloder()
    sonder()
