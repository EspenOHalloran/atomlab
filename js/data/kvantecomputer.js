// Kvantecomputeren (forløb 4 "Pilen på kuglen", docs/drejebog-kvantecomputer.md): regnestykkerne, uden Three.js og DOM, så de
// kan testes i Node (tests/kvante-kugle.mjs). Tallene er tjekket i docs/fakta-kvantefysik/kvantecomputeren.md.
//
// En tilstand er en liste med 2ⁿ komplekse tal [re, im], ét for hvert svar (n qubits). Bit nr. q (0 er den første qubit) i
// svarets nummer er qubit q's svar. Chancen for et svar er tallets længde i anden.
// Kuglens akser (Bloch-kuglen): z er op (0) og ned (1), x er vandret, dér hvor pilen lander efter en kvart omgang, og y er
// aksen, "Kvart omgang" drejer om. En drejning rundt om kuglen er om z.

const nul = () => [0, 0];
const gange = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const plus = ([a, b], [c, d]) => [a + c, b + d];
const iAnden = ([a, b]) => a * a + b * b;

// n qubits, der alle er 0
export function nyTilstand(n = 1) {
  const t = Array.from({ length: 2 ** n }, nul);
  t[0] = [1, 0];
  return t;
}
export const antalQubits = (t) => Math.round(Math.log2(t.length));
export const kopi = (t) => t.map(([a, b]) => [a, b]);

// En port på én qubit: m = [[m00, m01], [m10, m11]] med komplekse tal. Giver en ny tilstand.
export function port(t, q, m) {
  const ud = kopi(t);
  const bit = 1 << q;
  for (let i = 0; i < t.length; i++) {
    if (i & bit) continue;
    const j = i | bit;
    ud[i] = plus(gange(m[0][0], t[i]), gange(m[0][1], t[j]));
    ud[j] = plus(gange(m[1][0], t[i]), gange(m[1][1], t[j]));
  }
  return ud;
}

// Pilen drejes vinkel (radianer) om en akse [x, y, z] med længden 1
export function drej(t, q, akse, vinkel) {
  const c = Math.cos(vinkel / 2);
  const s = Math.sin(vinkel / 2);
  const [x, y, z] = akse;
  return port(t, q, [[[c, -s * z], [-s * y, -s * x]], [[s * y, -s * x], [c, s * z]]]);
}
export const AKSE = { op: [0, 1, 0], rundt: [0, 0, 1] };
export const KVART = Math.PI / 2;
// "Kvart omgang": altid om den samme akse. Derfor betyder det noget, hvor pilen peger hen rundt om kuglen.
export const kvartOmgang = (t, q = 0) => drej(t, q, AKSE.op, KVART);
// "Halv omgang rundt": om den lodrette akse. Chancen for 0 og 1 er den samme bagefter.
export const halvRundt = (t, q = 0) => drej(t, q, AKSE.rundt, -Math.PI);

// Qubit m vendes, når qubit s er 1
export function styretVend(t, s, m) {
  const ud = kopi(t);
  for (let i = 0; i < t.length; i++) if (i & (1 << s)) ud[i] = [...t[i ^ (1 << m)]];
  return ud;
}

export const chancer = (t) => t.map(iAnden);
// Chancen for, at qubit q giver 0
export const chanceFor0 = (t, q = 0) => chancer(t).reduce((s, p, i) => (i & (1 << q) ? s : s + p), 0);

// Pilen for qubit q som [x, y, z]. Er qubitten sammenfiltret med en anden, er pilen kortere end 1 (helt sammenfiltret: 0).
export function pil(t, q = 0) {
  const bit = 1 << q;
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < t.length; i++) {
    if (i & bit) continue;
    const [a, b] = t[i];
    const [c, d] = t[i | bit];
    x += 2 * (a * c + b * d);
    y += 2 * (a * d - b * c);
    z += a * a + b * b - c * c - d * d;
  }
  return [x, y, z];
}
export const længde = ([x, y, z]) => Math.hypot(x, y, z);

// Én qubit med pilen i retningen [x, y, z] (til at trække i pilen)
export function fraPil([x, y, z]) {
  const l = Math.hypot(x, y, z) || 1;
  const θ = Math.acos(Math.max(-1, Math.min(1, z / l)));
  const φ = Math.atan2(y, x);
  return [[Math.cos(θ / 2), 0], [Math.sin(θ / 2) * Math.cos(φ), Math.sin(θ / 2) * Math.sin(φ)]];
}
// Vinklen fra toppen i grader (0: op, 90: vandret, 180: ned)
export const vinkelFraTop = (p) => (Math.acos(Math.max(-1, Math.min(1, p[2] / (længde(p) || 1)))) * 180) / Math.PI;

// Måler qubit q: svaret (0 eller 1) trækkes med chancen, og tilstanden bagefter passer med svaret. rng giver tal i [0, 1).
export function mål(t, q, rng) {
  const p0 = chanceFor0(t, q);
  const svar = rng() < p0 ? 0 : 1;
  const p = svar ? 1 - p0 : p0;
  const f = 1 / Math.sqrt(p);
  const efter = t.map(([a, b], i) => (((i >> q) & 1) === svar ? [a * f, b * f] : nul()));
  return { svar, tilstand: efter };
}
// Måler alle: giver svarene [qubit 0, qubit 1, …]
export function målAlle(t, rng) {
  const svar = [];
  for (let q = 0; q < antalQubits(t); q++) {
    const m = mål(t, q, rng);
    svar.push(m.svar);
    t = m.tilstand;
  }
  return { svar, tilstand: t };
}

// ---------- To qubits (bruges fra K3) ----------
// "Bind sammen": den ene drejes en kvart omgang, og den anden vendes, når den første er 1. Svarene er så altid ens.
export const bindSammen = () => styretVend(kvartOmgang(nyTilstand(2), 0), 0, 1);

// ---------- De fire kasser (Grover med to qubits, bruges fra K3) ----------
// Trinene, som bølgernes højder over de fire kasser: (1) lige høje, (2) kigget vender stjernens bølge på hovedet, (3)
// bølgerne spejles i deres gennemsnit, så de tre forkerte bliver præcis 0.
export function kassetrin(stjerne) {
  const ens = [0.5, 0.5, 0.5, 0.5];
  const vendt = ens.map((a, i) => (i === stjerne ? -a : a));
  const snit = vendt.reduce((s, a) => s + a, 0) / 4;
  return [ens, vendt, vendt.map((a) => 2 * snit - a)];
}
// Ét kig efter stjernen: kassens nummer (0-3). Uden trin 3 (for tidligt målt) er det en tilfældig kasse.
export function kig(stjerne, rng, { forTidligt = false } = {}) {
  const bølger = kassetrin(stjerne)[forTidligt ? 1 : 2];
  let u = rng();
  for (let i = 0; i < 4; i++) {
    u -= bølger[i] ** 2;
    if (u < 0) return i;
  }
  return bølger.reduce((b, a, i) => (a ** 2 > bølger[b] ** 2 ? i : b), 0);
}

// ---------- Scenen og teksterne ----------
export const MÅL_TRIN2 = 20; // så mange gange måles den vandrette pil i turen ("Mål 20 gange" i laboratoriet)
export const MÅL_TRIN3 = 10;
export const RØR_PLADS = 20; // så mange svar er der plads til i hvert rør
export const TUR_FRØ = 5; // turens svar er trukket med et fast frø (testen tjekker, at der kommer ca. halvt af hver)
// Målet i trin 2 er rundt (stilguiden B5): Slippes pilen så mange grader fra vandret, falder den selv på plads
export const VANDRET_FANG = 14;
export const erVandret = (p) => Math.abs(p[2]) < 0.02;

export const SKILT = 'En qubit';
export const tælTekst = ([n0, n1]) => [{ tal: String(n0), enhed: 'gav 0' }, { tal: String(n1), enhed: 'gav 1' }];
// Mærkerne i scenen (stilguiden B9 og B18)
export const MÆRKER = { pil: 'Træk i pilen', vandret: 'Vandret', nul: '0', en: '1', rør0: 'Svar: 0', rør1: 'Svar: 1' };

const procent = (c) => `${Math.round(c * 100)} %`;
export const chanceTal = (t) => { const p = Math.round(chanceFor0(t) * 100) / 100; return [procent(p), procent(1 - p)]; };
// Højre panel: titel og højst tre sætninger. Nøglen er det, der lige er sket ('svar0' og 'svar1': den er lige målt).
export function panelNøgle(p, svar = null) {
  if (svar != null) return svar ? 'svar1' : 'svar0';
  if (p[2] > 0.995) return 'op';
  if (p[2] < -0.995) return 'ned';
  return erVandret(p) ? 'vandret' : 'skrå';
}
export const PANEL = {
  op: { titel: 'Pilen peger op', tekst: 'Så giver målingen altid 0. Drej pilen, og mål igen.' },
  ned: { titel: 'Pilen peger ned', tekst: 'Så giver målingen altid 1.' },
  vandret: { titel: 'Pilen er vandret', tekst: 'Nu er chancen lige stor for 0 og 1. Den er den samme hele vejen rundt om kuglen.' },
  skrå: { titel: 'Pilen er skrå', tekst: 'Pilen peger i én bestemt retning, og retningen bestemmer chancen. Jo tættere på toppen, jo oftere giver målingen 0.' },
  svar0: { titel: 'Målingen gav 0', tekst: 'Efter målingen peger pilen på svaret. Måler du igen med det samme, får du 0 hver gang.' },
  svar1: { titel: 'Målingen gav 1', tekst: 'Efter målingen peger pilen på svaret. Måler du igen med det samme, får du 1 hver gang.' },
};

export { tilfældig } from './kvante.js';
