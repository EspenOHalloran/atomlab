// Vesta og Ceres (docs/drejebog-asteroidebaeltet.md, A3): tallene i js/data/asteroider/kloder.js, Dawns vej og højdekortene
// fra billeder/solsystem/asteroider/lav_kloder.py. Kun Node, ingen browser (under 2 sekunder).
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { KLODER, STEDER, MØDER, underSolen, solHøjde, døgnTimer, dawnPlads, DAWN_START, DAWN_SLUT } from '../js/data/asteroider/kloder.js';
import { plads } from '../js/data/planeter.js';

let fejl = 0;
const tjek = (navn, ok, info = '') => { console.log(`${ok ? '✓' : '✗ FEJL'} ${navn}${info !== '' ? ` (${info})` : ''}`); if (!ok) fejl++; };
const AU_KM = 149597870.7;
const afstand = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

// Læser et højdekort (PNG med 8 bit RGB, højden i rød og grøn) uden pakker
function højdekort(navn, k) {
  const b = readFileSync(new URL(`../billeder/solsystem/asteroider/${navn}`, import.meta.url));
  const B = b.readUInt32BE(16), H = b.readUInt32BE(20), idat = [];
  if (b[24] !== 8 || b[25] !== 2) throw new Error(`${navn} er ikke 8 bit RGB`);
  for (let p = 8; p < b.length;) { const n = b.readUInt32BE(p); if (b.toString('latin1', p + 4, p + 8) === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + n)); p += n + 12; }
  const r = inflateSync(Buffer.concat(idat)), L = B * 3, px = Buffer.alloc(L * H);
  for (let y = 0; y < H; y++) {
    const f = r[y * (L + 1)];
    for (let x = 0; x < L; x++) {
      const a = x >= 3 ? px[y * L + x - 3] : 0, o = y ? px[(y - 1) * L + x] : 0, c = x >= 3 && y ? px[(y - 1) * L + x - 3] : 0;
      const q = a + o - c, pa = Math.abs(q - a), po = Math.abs(q - o), pc = Math.abs(q - c);
      px[y * L + x] = r[y * (L + 1) + 1 + x] + [0, a, o, (a + o) >> 1, pa <= po && pa <= pc ? a : po <= pc ? o : c][f];
    }
  }
  return { B, H, km: (x, y) => (k.højdeMin + ((px[(y * B + x) * 3] * 256 + px[(y * B + x) * 3 + 1]) / 65535) * (k.højdeMax - k.højdeMin)) / 1000 };
}
const kort = {};
// Højden (km) ved bredde og østlig længde i klodens 2k-kort
function højde(id, bredde, længde) {
  const k = KLODER[id], h = (kort[id] ??= højdekort(`${id}-hoejde-2k.png`, k));
  return h.km(Math.floor((((((længde - k.midte + 180) % 360) + 360) % 360) / 360) * h.B), Math.min(h.H - 1, Math.floor(((90 - bredde) / 180) * h.H)));
}

// Stederne ligger rigtigt (IAU's navneliste): kratere er fordybninger, bjerge rager op, og ikke 150° eller 180° forkert
const rundt = (id, b, l, d) => { let s = 0; for (let i = 0; i < 16; i++) { const v = (i / 16) * 2 * Math.PI; s += højde(id, b + d * Math.sin(v), l + (d * Math.cos(v)) / Math.cos((b * Math.PI) / 180)); } return s / 16; };
const marcia = rundt('vesta', 8.98, 339.55, 9.5) - højde('vesta', 8.98, 339.55);
tjek('Marcia på Vesta er en fordybning på 5-12 km', marcia > 5 && marcia < 12, marcia.toFixed(1));
const { occator: O, ahuna: A, toppen: T } = STEDER;
const occ = rundt('ceres', O.bredde, O.længde, 7) - rundt('ceres', O.bredde, O.længde, 3);
tjek('Occator på Ceres er en fordybning på 2-6 km', occ > 2 && occ < 6, occ.toFixed(1));
const ahu = højde('ceres', A.bredde, A.længde) - rundt('ceres', A.bredde, A.længde, 3);
tjek('Ahuna Mons rager 3-6 km op', ahu > 3 && ahu < 6, ahu.toFixed(1));

// Toppen i Rheasilvia (kortet over sydpolen, set lige nedefra): over 20 km over kraterets bund, målt fra en fladtrykt Vesta
{
  const k = KLODER.vesta, h = højdekort('vesta-syd-hoejde-1k.png', k), rad = Math.PI / 180, r = Math.tan(((90 + k.syd) * rad) / 2);
  const over = (bredde, længde) => {
    const p = Math.tan(((90 + bredde) * rad) / 2) / r;
    const x = Math.floor(((p * Math.cos(længde * rad) + 1) / 2) * h.B), y = Math.floor(((1 - p * Math.sin(længde * rad)) / 2) * h.H);
    return k.radius + h.km(x, y) - 1 / Math.hypot(Math.cos(bredde * rad) / 285, Math.sin(bredde * rad) / 229);
  };
  const top = over(T.bredde, T.længde);
  let bund = 0;
  for (let b = -89; b < -45; b += 0.5) for (let l = 0; l < 360; l += 2) bund = Math.min(bund, over(b, l));
  tjek('Toppen er 20-32 km over det dybeste i Rheasilvia', top - bund > 20 && top - bund < 32, (top - bund).toFixed(1));
  tjek('Kortet over sydpolen passer med klodens kort', Math.abs(over(-55, 200) - (k.radius + højde('vesta', -55, 200) - 1 / Math.hypot(Math.cos(55 * rad) / 285, Math.sin(55 * rad) / 229))) < 0.8);
}

// Solen: JPL Horizons 16. juli 2011 (Vesta -38,18° planetodetisk = -26,9° fra midten med 285 × 229 km, Ceres 3,6°)
const uV = underSolen('vesta', new Date(MØDER.vesta.dato), MØDER.vesta.plads);
tjek('Solen står over 26,9° S på Vesta, da Dawn kom', Math.abs(uV.bredde + 26.9) < 0.7, uV.bredde.toFixed(1));
const uC = underSolen('ceres', new Date('2011-07-16'), [2.78030649, -0.92867383, -0.54131053]);
tjek('Solens bredde på Ceres som Horizons', Math.abs(uC.bredde - 3.6) < 0.7, uC.bredde.toFixed(1));
tjek('Længden passer med Horizons, når lyset til Jorden (ca. 10 og 20 min) er trukket fra', Math.abs(uV.længde + 11.8 - 343.19) < 2 && Math.abs(uC.længde + 13.5 - 286.93) < 2);
const lavest = solHøjde(T, { ...uV, længde: T.længde + 180 });
tjek('Solen går ikke ned ved Toppen i 2011, men står lavt (5-20°)', lavest > 5 && lavest < 20, lavest.toFixed(1));
tjek('Døgnet: Vesta 5,34 og Ceres 9,07 timer', Math.abs(døgnTimer('vesta') - 5.342) < 0.001 && Math.abs(døgnTimer('ceres') - 9.074) < 0.001);

// Dawns vej: starter ved Jorden, kommer forbi Mars i februar 2009 og ender ved Vesta og Ceres
tjek('Dawn starter ved Jorden', afstand(dawnPlads(DAWN_START), plads('jorden', new Date(DAWN_START))) < 0.02);
const mars = afstand(dawnPlads(Date.UTC(2009, 1, 18)), plads('mars', new Date(Date.UTC(2009, 1, 18))));
tjek('Dawn kommer forbi Mars 18. februar 2009', mars < 0.02, `${mars.toFixed(4)} AU`);
for (const id of ['vesta', 'ceres']) {
  const d = afstand(dawnPlads(MØDER[id].dato), MØDER[id].plads) * AU_KM;
  tjek(`Dawns vej når ${KLODER[id].navn} (under 100.000 km)`, d < 1e5 && MØDER[id].dato < DAWN_SLUT, `${Math.round(d)} km`);
}
console.log(fejl ? `${fejl} FEJL` : 'Alt er i orden');
process.exit(fejl ? 1 : 0);
