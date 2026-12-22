// Tonekurven baglæns og himlens farver (js/data/tonekurve.js, review af 3D 1a): Farver valgt til skærmen ender dér, og
// Mælkevejen på himlen er svag, ikke lysende eller blå. Kører uden browser.
import { readFileSync } from 'node:fs';
import { påSkærmen, tilScenen, MÆLKEVEJ } from '../js/data/tonekurve.js';

let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ens = (a, b, tol = 0.5) => a.every((x, i) => Math.abs(x - b[i]) <= tol);

for (const f of [[20, 17, 34], [120, 90, 60], [200, 210, 220]]) tjek(`frem og tilbage: ${f}`, ens(påSkærmen(tilScenen(f)), f), påSkærmen(tilScenen(f)));
// Den gamle lilla plet (0x5b2bff med 0,22 · 0,9): intet rødt og grønt af betydning, som målt på billedet, (0, 2, 123)
const gammel = påSkærmen([0.1046 * 0.198, 0.0242 * 0.198, 0.198]);
tjek('den gamle lilla plet bliver rent blå', gammel[0] < 6 && gammel[1] < 6 && gammel[2] > 100, gammel);
// Mælkevejen: et typisk sted i båndet er under 40 af 255, og selv det klareste sted (kun midten) er under 140
const lys = (kort, styrke) => Math.max(...påSkærmen([1, 0.88, 0.76].map((x) => x * kort * styrke)));
tjek('Mælkevejens bånd er svagt, men kan ses', lys(0.18, MÆLKEVEJ.styrke) < 40 && lys(0.18, MÆLKEVEJ.styrke) > 8, lys(0.18, MÆLKEVEJ.styrke));
tjek('Mælkevejens midte lyser ikke', lys(1, MÆLKEVEJ.styrke) < 140, lys(1, MÆLKEVEJ.styrke));
tjek('svagere i Solsystemet', MÆLKEVEJ.solsystem < MÆLKEVEJ.styrke);
// Konstanterne er de samme som i Three.js' ACES (en ny udgave af Three.js kan ændre dem)
const three = readFileSync(new URL('../lib/three/three.module.js', import.meta.url), 'utf8');
tjek('Three.js regner med de samme tal', ['0.0245786', '0.000090537', '0.4329510', '0.238081', '0.59719', '1.60475'].every((t) => three.includes(t)));

console.log(`\n${ok} ok, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
