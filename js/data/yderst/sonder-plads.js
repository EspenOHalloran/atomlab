// Voyager 1, Voyager 2 og New Horizons: hvor de er på en dag (docs/drejebog-ud-af-solsystemet.md, afsnit 5). Uden
// Three.js. Punkterne i sonder.js er JPL Horizons' plads og fart, og imellem dem regnes en blød kurve (Hermite: kurven
// går gennem punkterne med den rigtige fart). Fejlen er under 0,001 AU i alle årene, også ved planeterne, og efter den
// sidste planet under 0,0001 AU. Efter det sidste punkt (Voyager 2100, New Horizons 2050) går sonden lige ud.
// Alt er i AU set fra Solen, i ekliptikkens retninger som planeter.js. Intet hentes fra nettet.

import { JD0, PUNKTER } from './sonder.js';
import { plads, AU, LYS } from '../planeter.js';

export const SONDER = {
  voyager1: { navn: 'Voyager 1', opsendt: Date.UTC(1977, 8, 5) },
  voyager2: { navn: 'Voyager 2', opsendt: Date.UTC(1977, 7, 20) },
  newhorizons: { navn: 'New Horizons', opsendt: Date.UTC(2006, 0, 19) },
};
const dagAf = (ms) => ms / 864e5 + 2440587.5 - JD0;
const msAf = (dag) => (dag + JD0 - 2440587.5) * 864e5;
const F = 7; // tal pr. punkt: dag, x, y, z, vx, vy, vz

export const første = (id) => msAf(PUNKTER[id][0]);
export const sidste = (id) => msAf(PUNKTER[id].at(-F));

// Pladsen (AU) og farten (AU pr. døgn) på datoen ms. null, før sonden er sendt op.
export function sondePlads(id, ms) {
  const p = PUNKTER[id], n = p.length / F, d = dagAf(ms);
  if (d < p[0]) return null;
  const s = (n - 1) * F;
  if (d >= p[s]) {
    const t = d - p[s], v = p.slice(s + 4, s + 7);
    return { plads: [0, 1, 2].map((k) => p[s + 1 + k] + v[k] * t), fart: v, regnetUd: d > p[s] };
  }
  let lav = 0, høj = n - 1;
  while (høj - lav > 1) {
    const m = (lav + høj) >> 1;
    if (p[m * F] <= d) lav = m; else høj = m;
  }
  const a = lav * F, b = a + F, h = p[b] - p[a], t = (d - p[a]) / h, t2 = t * t, t3 = t2 * t;
  const ud = { plads: [0, 0, 0], fart: [0, 0, 0], regnetUd: false };
  for (let k = 0; k < 3; k++) {
    const [x0, x1, v0, v1] = [p[a + 1 + k], p[b + 1 + k], p[a + 4 + k] * h, p[b + 4 + k] * h];
    ud.plads[k] = (2 * t3 - 3 * t2 + 1) * x0 + (t3 - 2 * t2 + t) * v0 + (3 * t2 - 2 * t3) * x1 + (t3 - t2) * v1;
    ud.fart[k] = ((6 * t2 - 6 * t) * (x0 - x1) + (3 * t2 - 4 * t + 1) * v0 + (3 * t2 - 2 * t) * v1) / h;
  }
  return ud;
}

// Tallene, teksterne bruger: afstanden fra Solen (AU) og fra Jorden (AU og km), lysets tid én vej (sekunder) og farten (km/s)
export function sondeTal(id, ms) {
  const s = sondePlads(id, ms);
  if (!s) return null;
  const j = plads('jorden', new Date(ms));
  const jordAU = Math.hypot(...s.plads.map((x, k) => x - j[k]));
  return { solAU: Math.hypot(...s.plads), jordAU, km: jordAU * AU, lys: (jordAU * AU) / LYS, kms: (Math.hypot(...s.fart) * AU) / 86400, regnetUd: s.regnetUd };
}

// Sporet siden opsendelsen: punkter (AU, fladt array x, y, z) fra opsendelsen til ms, tættest det første stykke
export function sondeSpor(id, antal = 400) {
  const a = første(id), b = sidste(id);
  const tider = new Float64Array(antal), xyz = new Float32Array(antal * 3);
  for (let k = 0; k < antal; k++) {
    tider[k] = a + (b - a) * (k / (antal - 1)) ** 2.2;
    xyz.set(sondePlads(id, tider[k]).plads, k * 3);
  }
  return { tider, xyz };
}
