// Himlen omkring os: hvor en stjerne eller et punkt på Mælkevejen står. Uden Three.js, så det kan testes i Node
// (tests/himmel.mjs). Bruges af js/stjernehimmel.js og den bøjede himmel om det sorte hul (js/kosmos/linse.js).
// - Kortet (billeder/himmel/): rektascension 0h i midten og voksende mod VENSTRE, deklination +90° øverst (J2000).
//   Himlen ses indefra. Derfor går rektascensionen den modsatte vej af længdegraderne på et kort over en klode.
// - Programmets retninger er ekliptikkens som i resten af Solsystemet (js/data/planeter.js): (x, y, z) = (Y, Z, X),
//   så y peger mod ekliptikkens nordpol og z mod forårspunktet.

import { fraÆkvator, tilProgram, plads, planet } from './planeter.js';

const RAD = Math.PI / 180;
const ε = 23.4392911 * RAD; // ekliptikkens hældning (J2000)

// Rektascension og deklination (grader) → retningen i programmet (enhedsvektor)
export const himmelRetning = fraÆkvator;

// Punktet på kortet (u fra venstre, v fra bunden, 0-1) ↔ rektascension og deklination (grader)
export const kortTilHimmel = (u, v) => [(((0.5 - u) * 360) % 360 + 360) % 360, (v - 0.5) * 180];
export const himmelTilKort = (ra, dec) => [(((0.5 - ra / 360) % 1) + 1) % 1, dec / 180 + 0.5];

// Retningen i programmet → punktet på kortet (det samme regner shaderen i linse.js)
export function retningTilKort([x, y, z]) {
  const Y = Math.cos(ε) * x - Math.sin(ε) * y, Z = Math.sin(ε) * x + Math.cos(ε) * y;
  return himmelTilKort(Math.atan2(Y, z) / RAD, Math.asin(Math.max(-1, Math.min(1, Z))) / RAD);
}

// Den samme regning i GLSL (d er en enhedsvektor i programmets retninger)
export const KORT_GLSL = /* glsl */ `
vec2 himmelKort(vec3 d) {
  float y = ${Math.cos(ε).toFixed(7)} * d.x - ${Math.sin(ε).toFixed(7)} * d.y;
  float z = ${Math.sin(ε).toFixed(7)} * d.x + ${Math.cos(ε).toFixed(7)} * d.y;
  return vec2(0.5 - atan(y, d.z) / 6.2831853, asin(clamp(z, -1.0, 1.0)) / 3.1415927 + 0.5);
}`;

// Himlen set fra en planet (eller dens måner, der har næsten den samme pol), når Solen står deklination grader over dens
// ækvator: tre akser i programmets retninger, y = planetens nordpol på himlen og −z = Solens retning langs ækvator.
// Årstiden findes som den dag i et omløb fra 2026, der passer bedst (på vej mod nord, hvis to dage passer lige godt).
const omløb = { mars: 687, jupiter: 4333, saturn: 10759 }; // jorddøgn
export function himmelVed(id, deklination) {
  const { ra, dec } = planet(id).pol;
  const pol = himmelRetning(ra, dec);
  const prik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const solVed = (dag) => {
    const p = plads(id, new Date(Date.UTC(2026, 0, 1) + dag * 864e5)), r = Math.hypot(...p);
    return tilProgram(p.map((x) => -x / r));
  };
  const højde = (dag) => Math.asin(prik(solVed(dag), pol)) / RAD;
  const skridt = omløb[id] / 720;
  let bedst = null;
  for (let i = 0; i < 720; i++) {
    const h = højde(i * skridt), nordpå = højde((i + 1) * skridt) > h;
    const fejl = Math.abs(h - deklination) + (nordpå ? 0 : 0.5);
    if (!bedst || fejl < bedst.fejl) bedst = { fejl, dag: i * skridt };
  }
  const sol = solVed(bedst.dag), s = prik(sol, pol);
  const ud = sol.map((x, i) => x - s * pol[i]), n = Math.hypot(...ud);
  const z = ud.map((x) => -x / n);
  const x = [pol[1] * z[2] - pol[2] * z[1], pol[2] * z[0] - pol[0] * z[2], pol[0] * z[1] - pol[1] * z[0]];
  return [x, pol, z];
}
