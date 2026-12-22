// Tonekurven baglæns og himlens farver (js/data/tonekurve.js, review af 3D 1a): Farver valgt til skærmen ender dér, og
// tågeskyerne på himlen er grålige og svage, ikke blå pletter. Kører uden browser.
import { readFileSync } from 'node:fs';
import { påSkærmen, tilScenen, tågeLys, TÅGER } from '../js/data/tonekurve.js';

let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ens = (a, b, tol = 0.5) => a.every((x, i) => Math.abs(x - b[i]) <= tol);

for (const f of [[20, 17, 34], [120, 90, 60], [200, 210, 220]]) tjek(`frem og tilbage: ${f}`, ens(påSkærmen(tilScenen(f)), f), påSkærmen(tilScenen(f)));
// Den gamle lilla plet (0x5b2bff med 0,22 · 0,9): intet rødt og grønt af betydning, som målt på billedet, (0, 2, 123)
const gammel = påSkærmen([0.1046 * 0.198, 0.0242 * 0.198, 0.198]);
tjek('den gamle lilla plet bliver rent blå', gammel[0] < 6 && gammel[1] < 6 && gammel[2] > 100, gammel);
for (const [f] of TÅGER) {
  const s = påSkærmen(tågeLys(f).map((x) => x * 0.9)); // midt i skyen (bunden er næsten 0)
  tjek(`tågen ${f} er svag og ikke en ren farve`, Math.max(...s) <= 40 && Math.min(...s) >= 0.3 * Math.max(...s), s);
}
// Konstanterne er de samme som i Three.js' ACES (en ny udgave af Three.js kan ændre dem)
const three = readFileSync(new URL('../lib/three/three.module.js', import.meta.url), 'utf8');
tjek('Three.js regner med de samme tal', ['0.0245786', '0.000090537', '0.4329510', '0.238081', '0.59719', '1.60475'].every((t) => three.includes(t)));

console.log(`\n${ok} ok, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
