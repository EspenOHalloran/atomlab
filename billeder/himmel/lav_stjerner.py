"""Laver js/data/stjerner.js: de klareste stjerner på himlen fra Hipparcos-kataloget (ESA).

Henter dem selv fra ESA's arkiv (Gaia-arkivets TAP-tjeneste, tabellen public.hipparcos).
Kør: python3 -I lav_stjerner.py <js/data/stjerner.js>
Hver stjerne er fire hele tal: rektascension og deklination (hundrededele grader, J2000-retninger, epoke 1991,25),
lysstyrken (størrelsesklasse × 100) og farven (B−V × 100).
"""
import csv
import io
import sys
import urllib.parse
import urllib.request

GRÆNSE = 5.4  # størrelsesklasse. Ca. 6 er det svageste, man ser uden kikkert
spørg = urllib.parse.urlencode({
    'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'csv',
    'QUERY': f'SELECT ra, de, vmag, b_v FROM public.hipparcos WHERE vmag < {GRÆNSE} ORDER BY vmag',
})
with urllib.request.urlopen(f'https://gea.esac.esa.int/tap-server/tap/sync?{spørg}', timeout=60) as svar:
    rækker = list(csv.DictReader(io.TextIOWrapper(svar, 'utf8')))
tal, antal = [], 0
for r in rækker:
    if not r['ra'] or not r['de']:
        print('uden plads:', r)
        continue
    antal += 1
    tal += [round(float(r['ra']) * 100), round(float(r['de']) * 100), round(float(r['vmag']) * 100), round(float(r['b_v'] or 0.5) * 100)]
linjer = [','.join(map(str, tal[i:i + 40])) for i in range(0, len(tal), 40)]
with open(sys.argv[1], 'w', encoding='utf8') as f:
    f.write(f"""// De {antal} klareste stjerner på himlen (til størrelsesklasse {GRÆNSE}, de klareste først). Lavet af
// billeder/himmel/lav_stjerner.py fra Hipparcos-kataloget. Credit: ESA, licens CC BY-NC 3.0 IGO (billeder/himmel/KILDER.md).
// Fire tal pr. stjerne: rektascension og deklination (grader × 100), størrelsesklasse × 100 og farven B−V × 100.
export const STJERNER = [
""" + ',\n'.join(linjer) + ',\n];\n')
print(antal, 'stjerner')
