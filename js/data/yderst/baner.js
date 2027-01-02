// Iskloderne uden for Neptun med deres rigtige baner (docs/drejebog-ud-af-solsystemet.md, U1). Uden Three.js, så det kan
// testes i Node (tests/yderst.mjs).
//
// - baner.bin (billeder/solsystem/yderst/) er lavet af lav_yderst.py fra JPL's Small-Body Database: Pluto og de kloder,
//   hvis bane er god nok til at tegne, sorteret efter H, så de første N er de N klareste. 13 byte pr. klode.
// - Banerne er om solsystemets tyngdepunkt. Regnet med Keplers ligning passer de fem kendte med Horizons på under
//   0,01 AU i 1977-2100 (resten er, at Solen selv vugger lidt om tyngdepunktet).
// - Listerne har de samme navne som asteroidebæltets (js/data/asteroider/baner.js), så pladsAf og elementer (shaderens
//   attributter i js/asteroider/baelte.js) bruges til begge.

import { EPOKE, GRÆNSER, FIL, ANTAL, KENDT_I_ALT, KENDTE } from './banefil.js';
import { banePlads, pladsAf, dagFraEpoke, middelBevægelse } from '../asteroider/baner.js';

export { ANTAL, KENDT_I_ALT, KENDTE, EPOKE, FIL, pladsAf, dagFraEpoke };
const RAD = Math.PI / 180;
// Langt ude trækker Solen og alle planeterne sammen (de store planeter vejer 0,13 % af Solen), så omløbet er lidt hurtigere
// end for Solen alene. Uden det er kloderne 0,04 AU forkert i 2090. Masserne: IAU/JPL (Solen delt med planeten).
export const N_FAKTOR = Math.sqrt(1 + 1 / 1047.3486 + 1 / 3497.898 + 1 / 22902.98 + 1 / 19412.24 + 1 / 332946);

// Afkoder filen til lister: a (AU), e, i, Ω, ω og M (radianer) og H. De første antal.
export function afkod(buffer, antal = ANTAL) {
  const n = Math.min(antal, ANTAL);
  const u = (k) => new Uint16Array(buffer, k * 2 * ANTAL, n);
  const lin = (src, [lav, høj], ganget = 1) => Float64Array.from(src, (x) => (lav + (x / 65535) * (høj - lav)) * ganget);
  const vinkel = (src) => Float64Array.from(src, (x) => (x / 65536) * 2 * Math.PI);
  const [la, ha] = GRÆNSER.a;
  return {
    antal: n,
    a: Float64Array.from(u(0), (x) => la * (ha / la) ** (x / 65535)), // (logaritmisk)
    e: lin(u(1), GRÆNSER.e), i: lin(u(2), GRÆNSER.i, RAD), Ω: vinkel(u(3)), ω: vinkel(u(4)), M: vinkel(u(5)),
    H: Float64Array.from(new Uint8Array(buffer, 12 * ANTAL, n), (x) => x / 8 - 2),
    trojaner: new Uint8Array(n), // (ingen: feltet hører til asteroidebæltets lister)
    nFaktor: N_FAKTOR,
  };
}

// I browseren: henter filen én gang (overblikket og "Yderst ude" deler den) og giver de første antal
let hentet = null;
export function hentIskloder(antal = ANTAL) {
  hentet ??= fetch(new URL(`../../../billeder/solsystem/yderst/${FIL}`, import.meta.url)).then((svar) => {
    if (!svar.ok) throw new Error(`${FIL}: ${svar.status}`);
    return svar.arrayBuffer();
  }).catch((fejl) => { hentet = null; throw fejl; }); // (kan prøves igen)
  return hentet.then((buf) => afkod(buf, antal));
}

// En af de kendte (pluto, eris, haumea, makemake, arrokoth) med fuld præcision: pladsen i AU, ekliptikkens retninger
export function kendtPlads(id, dag) {
  const k = KENDTE[id];
  return banePlads(k.a, k.e, k.i * RAD, k.Ω * RAD, k.ω * RAD, k.M * RAD, dag, [0, 0, 0], middelBevægelse(k.a) * N_FAKTOR);
}

// De kloder, ingen har fundet endnu ("Vis også dem, vi ikke kender"): tilfældige baner med den form, bæltet har, og et
// fast frø, så de er de samme hver gang. Ingen måling: 7 ud af 10 i hovedbæltet (39-48 AU, hver fjerde på en flad og rolig
// bane), 1 ud af 10 i Plutos takt med Neptun (39,4 AU) og 2 ud af 10 i den spredte skive (samme afstand ved Solen, men lange baner ud).
export function ukendte(antal, frø = 7) {
  let s = frø >>> 0;
  const r = () => { // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rayleigh = (σ) => σ * Math.sqrt(-2 * Math.log(1 - r()));
  const ud = { antal };
  for (const k of ['a', 'e', 'i', 'Ω', 'ω', 'M', 'H']) ud[k] = new Float64Array(antal);
  ud.trojaner = new Uint8Array(antal);
  for (let k = 0; k < antal; k++) {
    const slags = r();
    let a, e, i;
    if (slags < 0.7) {
      const rolig = r() < 0.25;
      a = rolig ? 42.5 + 3.5 * r() : 39 + 9 * r();
      e = Math.min(0.3, rayleigh(rolig ? 0.05 : 0.09));
      i = rayleigh((rolig ? 2 : 12) * RAD);
    } else if (slags < 0.8) {
      a = 39.3 + 0.3 * r();
      e = 0.08 + 0.22 * r();
      i = rayleigh(11 * RAD);
    } else {
      const q = 32 + 7 * r(); // nærmest Solen
      a = 48 * (200 / 48) ** (r() ** 1.5);
      e = 1 - q / a;
      i = rayleigh(14 * RAD);
    }
    ud.a[k] = a;
    ud.e[k] = e;
    ud.i[k] = Math.min(i, 60 * RAD);
    ud.Ω[k] = r() * 2 * Math.PI;
    ud.ω[k] = r() * 2 * Math.PI;
    ud.M[k] = r() * 2 * Math.PI;
    ud.H[k] = 8 + 2 * r();
  }
  return ud;
}
