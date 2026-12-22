// Vesta og Ceres og Dawns vej ud til dem (docs/drejebog-asteroidebaeltet.md, byggetrin A3). Uden Three.js, så tallene kan
// testes i Node (tests/asteroider-kloder.mjs). Kortene laves af billeder/solsystem/asteroider/lav_kloder.py.
//
// Polen og døgnet er IAU's (NAIF pck00011.tpc). Vestas længder er IAU's system fra 2015, som kortene. (Dawn-holdets gamle
// system er forskudt 150°, se docs/fakta-asteroidebaeltet.md, afsnit 5.)

import { julianskDato, fraÆkvator } from '../planeter.js';
import { START, SKRIDT_DØGN, VEJ, MØDER } from './dawn-vej-tal.js';

const RAD = Math.PI / 180;
const tilProgram = ([X, Y, Z]) => [Y, Z, X];
const prik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kryds = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// radius (km): kuglen, højderne måles fra. højdeMin og højdeMax (m) er de samme som MIN og MAKS i lav_kloder.py.
// midte: længden midt i kortet. ra, dec, W0 og W (grader og grader pr. døgn fra J2000). døgn i timer.
// steder: grænserne for de lokale kort (nord, syd, vest, øst), og syd: hvor langt mod nord kortet over sydpolen går.
export const KLODER = {
  vesta: {
    navn: 'Vesta', radius: 255, højdeMin: -43200, højdeMax: 38100, midte: 0,
    ra: 309.031, dec: 42.235, W0: 285.39, W: 1617.3329428,
    syd: -35, lokale: { snemand: { nord: 27, syd: -3, vest: 328, øst: 362 } },
  },
  ceres: {
    navn: 'Ceres', radius: 470, højdeMin: -30000, højdeMax: 20000, midte: 180,
    ra: 291.418, dec: 66.764, W0: 170.65, W: 952.1532,
    syd: null, lokale: { occator: { nord: 29, syd: 11, vest: 230, øst: 249 }, ahuna: { nord: -3, syd: -18, vest: 308, øst: 324 } },
  },
};
export const døgnTimer = (id) => (360 / KLODER[id].W) * 24;

// Stederne (bredde og østlig længde i grader). IAU's navneliste, undtagen toppen: det sted i Rheasilvia, der ligger højest
// over en jævn, fladtrykt Vesta (målt i højdekortet)
export const STEDER = {
  rheasilvia: { klode: 'vesta', bredde: -71.95, længde: 86.3 },
  toppen: { klode: 'vesta', bredde: -78.7, længde: 81.5 },
  snemanden: { klode: 'vesta', bredde: 13, længde: 345 }, // mellem Marcia (8,98° N, 339,55° Ø) og Calpurnia (16,72° N, 349,1° Ø)
  marcia: { klode: 'vesta', bredde: 8.98, længde: 339.55 }, // Snemandens tre kratere (skiltene)
  calpurnia: { klode: 'vesta', bredde: 16.72, længde: 349.1 },
  minucia: { klode: 'vesta', bredde: 20.2, længde: 357.2 },
  occator: { klode: 'ceres', bredde: 19.82, længde: 239.33 },
  cerealia: { klode: 'ceres', bredde: 19.7, længde: 239.65 }, // de lyse pletter i Occator (midten af dem, målt i ceres-pletter-1k.png)
  vinalia: { klode: 'ceres', bredde: 20.27, længde: 242.4 },
  ahuna: { klode: 'ceres', bredde: -10.48, længde: 316.2 },
};

const døgnSiden = (dato) => julianskDato(dato) - 2451545;
// Kortets længde 0° i grader øst for knuden (W) på datoen
export const meridian = (id, dato) => KLODER[id].W0 + KLODER[id].W * døgnSiden(dato);
// Nordpolen, og knuden mellem klodens og Jordens ækvator (programmets retninger)
export const pol = (id) => fraÆkvator(KLODER[id].ra, KLODER[id].dec);
export const knude = (id) => fraÆkvator(KLODER[id].ra + 90, 0);

// Punktet under Solen (bredde fra midten af kloden og østlig længde), når kloden står i pladsen au (ekliptikkens retninger)
export function underSolen(id, dato, au) {
  const l = Math.hypot(...au), s = tilProgram(au.map((v) => -v / l)), p = pol(id), q = knude(id), e2 = kryds(p, q);
  const vinkel = Math.atan2(prik(s, e2), prik(s, q)) / RAD;
  return { bredde: Math.asin(Math.max(-1, Math.min(1, prik(s, p)))) / RAD, længde: (((vinkel - meridian(id, dato)) % 360) + 360) % 360 };
}
// Solens højde (grader) over et sted, når Solen står over punktet u (fra underSolen)
export function solHøjde({ bredde, længde }, u) {
  const b = bredde * RAD, d = u.bredde * RAD;
  return Math.asin(Math.sin(b) * Math.sin(d) + Math.cos(b) * Math.cos(d) * Math.cos((u.længde - længde) * RAD)) / RAD;
}

// ---------- Dawns vej (JPL Horizons) ----------
export { MØDER };
export const DAWN_PUNKTER = VEJ.length / 3;
export const VÆK_FRA_VESTA = Date.UTC(2012, 8, 5); // Dawn forlod Vesta (faktagrundlaget D3)
export const DAWN_START = START, DAWN_SLUT = START + (DAWN_PUNKTER - 1) * SKRIDT_DØGN * 864e5;
export const dawnPunkt = (i) => [VEJ[i * 3], VEJ[i * 3 + 1], VEJ[i * 3 + 2]];
// Dawns plads (AU, ekliptikkens retninger) på tiden ms: en blød kurve gennem punkterne (Catmull-Rom)
export function dawnPlads(ms) {
  const x = Math.min(DAWN_PUNKTER - 1, Math.max(0, (ms - START) / (SKRIDT_DØGN * 864e5)));
  const i = Math.min(DAWN_PUNKTER - 2, Math.floor(x)), t = x - i;
  const [a, b, c, d] = [Math.max(0, i - 1), i, i + 1, Math.min(DAWN_PUNKTER - 1, i + 2)].map(dawnPunkt);
  return b.map((_, k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))));
}
