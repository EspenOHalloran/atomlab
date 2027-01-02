// Asteroidernes rigtige baner (docs/drejebog-asteroidebaeltet.md, afsnit 10, A1). Uden Three.js, så det kan testes i
// Node (tests/asteroider.mjs).
//
// - Banefilerne (billeder/solsystem/asteroider/baner-*.bin) er lavet af lav_asteroider.py fra JPL's Small-Body
//   Database: alle i hovedbæltet og Jupiters trojanere med H < 15, sorteret efter H, så de første N er de N klareste.
//   Hver del er a, e, i, Ω, ω og M som Uint16 (én liste af hver) og en byte med H · 8 (+128 for en trojaner).
// - Pladserne regnes med Keplers ligning uden planeternes træk, i ekliptikkens retninger (J2000) som planeter.js.
//   Middelbevægelsen n regnes af a (Keplers 3. lov). Fejlen fra de 16 bit er i middel ca. 20.000 km på epoken (højst
//   ca. 110.000 km for de mest aflange baner ved perihel) og vokser med ca. 2.500 km om året (a).
// - hentBaner(antal) henter de dele, der skal bruges (én gang, også når overblikket og bæltet begge bruger dem).

import { EPOKE, GRÆNSER, DELE, ANTAL, KENDTE } from './banefil.js';

export { EPOKE, DELE, ANTAL, KENDTE };
const RAD = Math.PI / 180;
export const K_GAUSS = 0.01720209895; // rad pr. døgn: middelbevægelsen ved 1 AU (Solens masse)
export const ÅR_DØGN = 365.25;
const JUPITER_A = 5.2034; // AU (JPL's tabel 1, middel)
export const JUPITER_ÅR = 11.862; // Jupiters omløb (år, NSSDC 4.332,59 døgn)

// Antal i delene: de første 5.000 (overblikket og testene), H < 14 (tablet, ca. 24.500) og alle (pc, ca. 75.600)
export const ALLE = DELE.reduce((s, d) => s + d.antal, 0);
export const H14 = DELE[0].antal + DELE[1].antal;

// Døgn siden epoken (JPL's JD 2461200,5 = 9. juni 2026) for en dato i ms (UT; forskellen til TDB er ca. et minut)
export const dagFraEpoke = (ms) => ms / 864e5 + 2440587.5 - EPOKE;

// Afkoder en del (ArrayBuffer med antal asteroider) til lister: a (AU), e, i, Ω, ω og M (radianer), H og trojaner (0/1)
export function afkod(buffer, antal) {
  const u = (k) => new Uint16Array(buffer, k * 2 * antal, antal);
  const hb = new Uint8Array(buffer, 12 * antal, antal);
  const lin = (src, [lav, høj], ganget = 1) => Float64Array.from(src, (x) => (lav + (x / 65535) * (høj - lav)) * ganget);
  const vinkel = (src) => Float64Array.from(src, (x) => (x / 65536) * 2 * Math.PI);
  return {
    antal,
    a: lin(u(0), GRÆNSER.a), e: lin(u(1), GRÆNSER.e), i: lin(u(2), GRÆNSER.i, RAD),
    Ω: vinkel(u(3)), ω: vinkel(u(4)), M: vinkel(u(5)),
    H: Float64Array.from(hb, (x) => (x & 127) / 8),
    trojaner: Uint8Array.from(hb, (x) => x >> 7),
  };
}

// Sætter flere afkodede dele sammen (i rækkefølge) og tager de første antal
export function saml(dele, antal = Infinity) {
  const n = Math.min(antal, dele.reduce((s, d) => s + d.antal, 0));
  const ud = { antal: n };
  for (const k of ['a', 'e', 'i', 'Ω', 'ω', 'M', 'H']) ud[k] = new Float64Array(n);
  ud.trojaner = new Uint8Array(n);
  let fra = 0;
  for (const d of dele) {
    const m = Math.min(d.antal, n - fra);
    if (m <= 0) break;
    for (const k of ['a', 'e', 'i', 'Ω', 'ω', 'M', 'H', 'trojaner']) ud[k].set(d[k].subarray(0, m), fra);
    fra += m;
  }
  return ud;
}

// Hvor mange dele, der skal hentes til antal asteroider
export const deleTil = (antal) => {
  let s = 0;
  for (let d = 0; d < DELE.length; d++) {
    s += DELE[d].antal;
    if (s >= antal) return d + 1;
  }
  return DELE.length;
};

// I browseren: henter de første antal asteroider (delene hentes kun én gang). Giver et Promise med samlede lister.
const hentet = new Map(); // filnavn → Promise med den afkodede del
export function hentBaner(antal) {
  const dele = DELE.slice(0, deleTil(antal)).map((d) => {
    if (!hentet.has(d.fil)) {
      const url = new URL(`../../../billeder/solsystem/asteroider/${d.fil}`, import.meta.url);
      const p = fetch(url).then((svar) => {
        if (!svar.ok) throw new Error(`${d.fil}: ${svar.status}`);
        return svar.arrayBuffer();
      }).then((buf) => afkod(buf, d.antal));
      p.catch(() => hentet.delete(d.fil)); // kan prøves igen
      hentet.set(d.fil, p);
    }
    return hentet.get(d.fil);
  });
  return Promise.all(dele).then((x) => saml(x, antal));
}

// Middelbevægelsen (rad pr. døgn) og omløbstiden (år) for en bane med storakse a (AU)
export const middelBevægelse = (a) => K_GAUSS / a ** 1.5;
export const omløbÅr = (a) => (2 * Math.PI) / middelBevægelse(a) / ÅR_DØGN;

// Keplers ligning: den excentriske anomali E for M og e (Newton fra Danbys start, som shaderen i js/asteroider/baelte.js)
export function excentrisk(M, e, skridt = 12) {
  M = ((M % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let E = M + 0.85 * e * Math.sign(Math.sin(M) || 1);
  for (let k = 0; k < skridt; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

// Jupiters middelbevægelse (rad pr. døgn) fra JPL's tabel 1 (som planeter.js: 3.034,746° pr. århundrede)
export const N_JUPITER = (3034.74612775 / 36525) * RAD;
// Hilda-asteroiderne (den vanlige grænse: a 3,7-4,2 AU, e under 0,3 og i under 20°) går 3 gange rundt, mens Jupiter
// går 2 (resonansen 3:2, fakta B18)
export const erHilda = (b, k) => !b.trojaner[k] && b.a[k] > 3.7 && b.a[k] < 4.2 && b.e[k] < 0.3 && b.i[k] < 20 * RAD;
// Middelbevægelsen, som bæltet tegnes med (rad pr. døgn). Trojanerne og Hilda-asteroiderne er i takt med Jupiter
// (1:1 og 3:2): Over lang tid går de i middel præcis så hurtigt, selv om a lige nu svinger lidt om takten. Med n fra
// a alene ville sværmene flyde ud over hele banen på ca. 100 år (regnet, december 2026), så de får Jupiters takt.
export function bevægelse(b, k) {
  if (b.trojaner[k]) return N_JUPITER;
  if (erHilda(b, k)) return 1.5 * N_JUPITER;
  return middelBevægelse(b.a[k]) * (b.nFaktor ?? 1); // (nFaktor: iskloderne uden for Neptun, js/data/yderst/baner.js)
}

// Pladsen (AU, ekliptikkens retninger X, Y, Z) af asteroide k i listerne b, dag døgn efter epoken (som bæltet tegner den)
export function pladsAf(b, k, dag, ud = [0, 0, 0]) {
  return banePlads(b.a[k], b.e[k], b.i[k], b.Ω[k], b.ω[k], b.M[k], dag, ud, bevægelse(b, k));
}
export function banePlads(a, e, I, O, w, M0, dag, ud = [0, 0, 0], n = middelBevægelse(a)) {
  const E = excentrisk(M0 + n * dag, e);
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cO = Math.cos(O), sO = Math.sin(O), cw = Math.cos(w), sw = Math.sin(w), cI = Math.cos(I), sI = Math.sin(I);
  ud[0] = (cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y;
  ud[1] = (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y;
  ud[2] = sw * sI * x + cw * sI * y;
  return ud;
}

// En af de kendte (Ceres, Vesta, Pallas, Hygiea) med JPL's tal i fuld præcision
export function kendtPlads(id, dag) {
  const k = KENDTE[id];
  return banePlads(k.a, k.e, k.i * RAD, k.Ω * RAD, k.ω * RAD, k.M * RAD, dag);
}

// Kirkwood-hullerne: hvor en klippe går p gange rundt, mens Jupiter går q gange (a = Jupiters a · (q/p)^(2/3))
export const RESONANSER = [
  { navn: '3:1', p: 3, q: 1 },
  { navn: '5:2', p: 5, q: 2 },
  { navn: '7:3', p: 7, q: 3 },
  { navn: '2:1', p: 2, q: 1 },
].map((r) => ({ ...r, a: JUPITER_A * (r.q / r.p) ** (2 / 3) }));

// Jupiters takt (trin 3): klippen i 3:1-hullet går 3 gange rundt (ca. 3,95 år), mens Jupiter går én gang (11,86 år).
// Jupiter overhaler klippen hver synodisk periode (1/(1/T_k - 1/T_J) = ca. 5,93 år), altså 2 gange pr. Jupiter-omgang,
// og møderne sker de samme to steder i banen (180° fra hinanden).
export const TAKT_A = RESONANSER[0].a;
export function takt(a = TAKT_A) {
  const klippe = omløbÅr(a);
  const møde = 1 / (1 / klippe - 1 / JUPITER_ÅR);
  return { klippe, jupiter: JUPITER_ÅR, møde, mødePrJupiter: JUPITER_ÅR / møde };
}

// "Saml dem alle" (trin 2, faktagrundlagets afsnit 6, regnet): bæltets masse 2,39 · 10²¹ kg (Pitjeva og Pitjev 2018).
// Ceres 939 km (rumfang 4,3 · 10¹⁷ m³), Vesta, Pallas og Hygiea lægges til, og resten (1,19 · 10²¹ kg med 2-3 g/cm³,
// 4,0-6,0 · 10¹⁷ m³) giver en kugle på ca. 1.200-1.300 km. Vi tegner midten (2,5 g/cm³). Månen er 3.474,8 km bred.
export const MÅNEN_KM = 3474.8;
const kuglensBredde = (m3) => 2 * Math.cbrt((3 * m3) / (4 * Math.PI)) / 1000; // km
const RUMFANG = { ceres: 4.3e17, vesta: 7.5e16, pallas: 7.0e16, hygiea: 4.3e16, resten: 1.19e21 / 2500 };
export const KUGLE = {
  ceres: kuglensBredde(RUMFANG.ceres), // ca. 940 km
  fire: kuglensBredde(RUMFANG.ceres + RUMFANG.vesta + RUMFANG.pallas + RUMFANG.hygiea), // ca. 1.060 km
  alle: kuglensBredde(RUMFANG.ceres + RUMFANG.vesta + RUMFANG.resten), // ca. 1.240 km (Pallas og Hygiea er i resten)
};
