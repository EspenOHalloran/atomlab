// Laboratoriet "Byg din egen lås" (Kvantefysik, forløb 5): regnestykkerne og teksterne uden Three.js og DOM (tests/kvante-laas-egen.mjs).
// Det er den rigtige metode (RSA) med små tal: Hvert bogstav er et tal, og låsen gør det til et andet tal. Scenen er js/kvante/laas-egen.js.
import { erPrimtal, størsteFælles, lavLås, lås, åbn, række, åbnMedRytme } from './laas.js';

// Bogstaverne er tallene 2 til 30. A kan ikke være 1, for 1 bliver aldrig ændret. Låsens tal skal være over 30, så 5 er det mindste primtal
export const BOGSTAVER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
export const HØJST = 8; // brikker på stativet
export const PRIMTAL = Array.from({ length: 33 }, (_, i) => i + 5).filter(erPrimtal); // 5 til 37
export const START = { p: 11, q: 13, besked: 'HEMMELIG' };
export const tilTal = (b) => BOGSTAVER.indexOf(b) + 2;
export const tilBogstav = (n) => BOGSTAVER[n - 2] ?? '?';
// Kun A til Å, store bogstaver og højst otte
export const rens = (tekst) => [...tekst.toLocaleUpperCase('da')].filter((b) => BOGSTAVER.includes(b)).slice(0, HØJST).join('');
// Det næste primtal i retningen (1 eller -1), rundt i ring og uden om det andet
export function skiftPrimtal(nu, retning, andet) {
  let i = PRIMTAL.indexOf(nu);
  do i = (i + retning + PRIMTAL.length) % PRIMTAL.length; while (PRIMTAL[i] === andet);
  return PRIMTAL[i];
}

// Låsen af to primtal. Med så små tal er der altid nogle bogstaver, der ikke ændres, så låsens andet tal e vælges, så det bliver færrest
export function bygLås(p, q) {
  let bedst = null;
  for (let e = 3; e < (p - 1) * (q - 1); e += 2) {
    const l = lavLås(p, q, e);
    if (!l) continue;
    let ens = 0;
    for (let x = 2; x <= 30; x++) if (lås(x, l.lås) === x) ens++;
    if (!bedst || ens < bedst.ens) bedst = { ...l, ens };
    if (!ens || e > 200) break;
  }
  return bedst;
}
export const låsBesked = (besked, l) => [...besked].map((b) => lås(tilTal(b), l));
export const åbnBesked = (tal, nøgle) => tal.map((x) => tilBogstav(åbn(x, nøgle))).join('');

// Find rytmen uden nøglen: Prøv 2, og så 3, 4 …, til rytmen åbner låsen. Alle forsøg: [{ start, rytme, svar }], svar er null, når det ikke dur
export function findNøgle(n) {
  const forsøg = [];
  for (let start = 2; start < n; start++) {
    if (størsteFælles(start, n) !== 1) continue;
    const svar = åbnMedRytme(start, n);
    forsøg.push({ start, rytme: række(start, n).length, svar });
    if (svar) return forsøg;
  }
  return forsøg;
}

// ---------- Teksterne ----------
export const KNAP = { åben: 'Lås', låst: 'Åbn med nøglen', åbnet: 'Forfra' }; // den vigtige knap i hver fase
export const FASE_SKILT = { åben: 'Din egen lås er åben', låser: 'Låsen smækker', låst: 'Kan den åbnes uden nøglen?', nøgle: 'Nøglen åbner den', åbnet: 'Nøglen åbnede den' };
// Skiltet, mens rytmen tælles. f: forsøget, i: så langt er den talt, hvad: 'tæller', 'forkert' eller 'fundet'
export function rytmeSkilt(n, f, næste, i, hvad) {
  if (hvad === 'fundet') return { titel: `${n} = ${f.svar.p} · ${f.svar.q}`, ekstra: 'Rytmen åbnede låsen', tal: { tal: String(f.rytme), enhed: 'tal' } };
  if (hvad === 'forkert') return { titel: `Rytmen ${f.rytme} åbner den ikke`, ekstra: `Den prøver igen med ${næste} i stedet for ${f.start}`, tal: { tal: String(f.rytme), enhed: 'tal' } };
  return { titel: 'Computeren tæller rytmen', ekstra: `Begynd med ${f.start}, og gang med ${f.start}`, tal: { tal: String(i), enhed: 'tal' } };
}
export const PANEL = {
  åben: { titel: 'Byg din egen lås', tekst: 'Vælg to primtal, og skriv en hemmelig besked. Når du låser, bliver hvert bogstav til et tal. Låsen er kun til leg, så brug den ikke til rigtige hemmeligheder.' },
  låst: { titel: 'Hvad står der?', tekst: 'Nu kan alle se tallene, men de to primtal er gemt væk. Vennen har nøglen. Kan låsen også åbnes uden?' },
  nøgle: { titel: 'Åbnet med nøglen', tekst: 'De to primtal gav nøglen, og den gjorde hvert tal til det rigtige bogstav igen.' },
  // Ærligt: hvem der tæller her
  rytme: { titel: 'Åbnet uden nøglen', tekst: 'Din computer er almindelig, og den talte bare rækken igennem. Det går kun, fordi tallet er lille. En kvantecomputer finder rytmen på en anden måde, med bølger.' },
};
