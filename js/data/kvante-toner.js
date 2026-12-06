// Kvantefysik, scenen "Strengen og trappen" (forløb 2 "Atomets toner", PR T1 i docs/plan-kvante-forloeb-2-3.md): modellen
// og teksterne uden Three.js, så de kan testes i Node (tests/kvante-trappe.mjs). Tegningen står i js/kvante/streng.js og
// js/kvante/trappe.js, laboratoriet i js/kvante-toner.js. Faktatjekket er docs/fakta-kvantefysik/faktatjek-toner.md.
//
// Strengen: en streng, der er spændt fast i begge ender, og som en motor ryster i den ene ende. Den regnes som en rigtig
// streng (bølgeligningen med lidt dæmpning, i strengens egne enheder: længden 1 og bølgefarten 1). Tonerne, hvor et helt
// antal buer passer mellem enderne (f = n · c/2L), svinger den kraftigt (resonans), ved alle andre kun lidt.
// Trappen: hydrogens energitrin, −13,6 eV/n², og springene mellem dem. Lyset kan kun løfte elektronen, når bølgelængden
// passer præcis til et spring (i spillet: inden for SNAP_LYS af skyderen).

import { lysFarve, farveNavn, synlig } from './lysfarve.js';

// ---------- Strengen ----------
// tid: strengens sekunder pr. rigtigt sekund (så 1 bue svinger 1,5 gange i sekundet). dæmpning: β i y'' = c²y'''' − 2βy'.
// motor: hvor meget motoren ryster enden (i forhold til strengens længde). Ved resonans svinger strengen ca. 5,5 gange så
// meget som motoren, mellem tonerne højst ca. lige så meget.
export const STRENG = { punkter: 64, tid: 3, dæmpning: 0.18, motor: 0.015 };
export const TONE = { lav: 0.55, høj: 3.45, start: 1.5 }; // tonen i grundtoner (1, 2 og 3 er resonanserne)
export const BUER_HØJST = 3;
export const SNAP_TONE = 0.08; // så tæt på en hel grundtone falder tonen på plads (stilguiden B5)

// Tonen fra skyderen (0-100). Tæt på 1, 2 eller 3 falder den på plads.
export function tone(skyder) {
  const t = TONE.lav + ((TONE.høj - TONE.lav) * Number(skyder)) / 100;
  const n = Math.round(t);
  return n >= 1 && n <= BUER_HØJST && Math.abs(t - n) < SNAP_TONE ? n : Math.round(t * 1000) / 1000;
}
export const toneSkyder = (t) => Math.round(((t - TONE.lav) / (TONE.høj - TONE.lav)) * 100);
// Antal buer, når tonen er en resonans (ellers 0)
export const buer = (t) => (Number.isInteger(t) && t >= 1 && t <= BUER_HØJST ? t : 0);
// Svingninger i sekundet på skærmen
export const svingninger = (t) => (t * STRENG.tid) / 2;

// Hvor kraftigt strengen svinger i forhold til motoren, når den har svunget sig til (det rigtige svar på bølgeligningen
// med dæmpning): y(x) = a · sin(k(1 − x))/sin(k), hvor k² = ω² − 2iβω. Største udsving langs strengen.
export function forstærkning(t, β = STRENG.dæmpning) {
  const ω = Math.PI * t; // f = t · c/2L, ω = 2πf
  // k = √(ω² − 2iβω) (kompleks)
  const re = ω * ω;
  const im = -2 * β * ω;
  const r = Math.hypot(re, im);
  const kr = Math.sqrt((r + re) / 2);
  const ki = -Math.sqrt((r - re) / 2);
  const sin = (a, b) => [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)]; // sin(a + ib)
  const [nr, ni] = sin(kr, ki);
  const nævner = Math.hypot(nr, ni);
  let maks = 0;
  for (let i = 0; i <= 200; i++) {
    const x = i / 200;
    const [tr, ti] = sin(kr * (1 - x), ki * (1 - x));
    maks = Math.max(maks, Math.hypot(tr, ti) / nævner);
  }
  return maks;
}

// ---------- Trappen (hydrogen) ----------
export const RYDBERG = 13.6; // eV: det nederste trin er −13,6 eV, og så meget skal der til for at slippe helt fri
export const TRIN_HØJST = 6;
export const energi = (n) => -RYDBERG / (n * n);
// Trinets højde på trappen (0 ved trin 1, 1 ved "fri"), i de rigtige forhold: 1 − 1/n²
export const trinHøjde = (n) => 1 - 1 / (n * n);
// Bølgelængderne (nm) for springene: de målte (NIST, Lyman i vakuum og Balmer i luft), ellers regnet med Rydbergs formel
export const LINJER = { '1-2': 121.6, '1-3': 102.6, '1-4': 97.3, '1-5': 95.0, '1-6': 93.8, '2-3': 656.3, '2-4': 486.1, '2-5': 434.0, '2-6': 410.2 };
export function springNm(a, b) {
  const [lav, høj] = a < b ? [a, b] : [b, a];
  return LINJER[`${lav}-${høj}`] ?? 1 / (1.09678e-2 * (1 / (lav * lav) - 1 / (høj * høj)));
}
// Elektronen falder af sig selv: fra trin 3 og op til trin 2, fra trin 2 til trin 1 (en forenkling, "Ærligt talt")
export const faldTil = (n) => (n > 2 ? 2 : 1);
export const VENT = 1.6; // s på et højere trin, før elektronen falder (i virkeligheden et par milliardtedele sekund)
export const VENT_PÅ_2 = 0.7; // s på trin 2 efter et fald (så rødt lys ikke holder den mellem 2 og 3 for evigt)
export const PAUSE = 0.8; // s efter et fald, før lyset kan løfte den igen

// ---------- Dalen (PR T2): skyens størrelse og elektronens energi ----------
// Skyen på det nederste trin (1s) med størrelsen a (den afstand fra kernen, hvor elektronen oftest findes). Den rigtige
// regning for en sky med formen e^(−r/a) (E7-noterne afsnit 3 punkt 5): bevægelsesenergien er 13,6 eV · (a₀/a)², kernens
// træk −27,2 eV · a₀/a, og tilsammen E(a) = 13,6 eV · ((a₀/a)² − 2a₀/a) med bunden −13,6 eV ved a = a₀ (det nederste trin).
// k er a/a₀. Skyderen (0-100) går lige i log k fra k = 1/3 til 3, så bunden står i midten.
export const BOHR_NM = 0.0529; // a₀ i nm (Bohr-radius, 0,0529 nm)
export const SKY = { lav: 1 / 3, høj: 3 };
export const SNAP_SKY = 4; // så tæt på bunden (i skyderens 0-100) falder skyen på plads (stilguiden B5)
export function skyStørrelse(skyder) {
  const s = Number(skyder);
  if (Math.abs(s - 50) < SNAP_SKY) return 1;
  return Math.round(Math.pow(SKY.høj, (s - 50) / 50) * 1000) / 1000;
}
export const skySkyder = (k) => Math.round(50 + (50 * Math.log(k)) / Math.log(SKY.høj));
export const bevægelse = (k) => RYDBERG / (k * k); // eV, altid plus (stiger, når skyen klemmes)
export const træk = (k) => (-2 * RYDBERG) / k; // eV, altid minus (mere minus, jo tættere på kernen)
export const dalEnergi = (k) => bevægelse(k) + træk(k);
// 'klemt', 'bund' eller 'bred'
export const dalSted = (k) => (k === 1 ? 'bund' : k < 1 ? 'klemt' : 'bred');
// Måleren (js/kvante-toner.js): kurven i sin egen skala (fra DAL_TOP ned til DAL_BUND eV), søjlerne i deres (op til
// SØJLE_HØJST eV, ellers med en pil). Alt som andele 0-1 (x fra venstre, y fra toppen).
export const DAL_TOP = 6;
export const DAL_BUND = -15;
export const SØJLE_HØJST = 60;
export const dalX = (k) => Math.log(k / SKY.lav) / Math.log(SKY.høj / SKY.lav);
export const dalY = (e) => (DAL_TOP - e) / (DAL_TOP - DAL_BUND); // kan være under 0 (over måleren)
// Kurven som punkter [x, y], til en SVG-sti. Den starter, hvor den kommer ind i måleren foroven (E = DAL_TOP), så den
// ikke tegnes flad langs kanten.
export function dalKurve(punkter = 72) {
  const k0 = Math.max(SKY.lav, 1 / (1 + Math.sqrt(1 + DAL_TOP / RYDBERG))); // E(k0) = DAL_TOP
  const ud = [];
  for (let i = 0; i <= punkter; i++) {
    const k = k0 * Math.pow(SKY.høj / k0, i / punkter);
    ud.push([dalX(k), dalY(dalEnergi(k))]);
  }
  return ud;
}
// Søjlernes højde (0-1 af deres halvdel) og om de går over kanten
export function søjler(k) {
  const b = bevægelse(k) / SØJLE_HØJST;
  const t = -træk(k) / SØJLE_HØJST;
  return { bevægelse: Math.min(1, b), træk: Math.min(1, t), bevægelseOver: b > 1, trækOver: t > 1 };
}
// "0,053 nm"
export const skyNmTekst = (k) => `${(k * BOHR_NM).toPrecision(2).replace('.', ',')} nm`;

// ---------- Lyset ----------
// Skyderen (0-1000) går fra rødt over violet til ultraviolet: den første halvdel lige i nm (700-380), den anden lige i
// energi (380-100 nm), så de ultraviolette spring ikke klemmes sammen helt ude i enden.
export const LYS = { rød: 700, grænse: 380, uv: 100, start: 540 };
export const SNAP_LYS = 22; // så tæt på et spring (i skyderens 0-1000) falder farven på plads
export function lysNm(s) {
  const x = Number(s) / 1000;
  if (x <= 0.5) return LYS.rød - (LYS.rød - LYS.grænse) * (x / 0.5);
  const e = 1 / LYS.grænse + (1 / LYS.uv - 1 / LYS.grænse) * ((x - 0.5) / 0.5);
  return 1 / e;
}
export function lysSkyder(nm) {
  if (nm >= LYS.grænse) return Math.round(((LYS.rød - nm) / (LYS.rød - LYS.grænse)) * 500);
  return Math.round(500 + 500 * ((1 / nm - 1 / LYS.grænse) / (1 / LYS.uv - 1 / LYS.grænse)));
}
// De spring, lyset kan løfte (inden for skyderen): fra trin 1 til 2 og 3 (ultraviolet) og fra trin 2 til 3-6 (synligt)
export const LØFT = Object.keys(LINJER).map((k) => k.split('-').map(Number)).filter(([a, b]) => springNm(a, b) >= LYS.uv && springNm(a, b) <= LYS.rød);
// Farven fra skyderen. Tæt på et spring falder den på plads, og så er nm springets præcise bølgelængde.
export function farve(s) {
  let bedst = null;
  for (const [a, b] of LØFT) {
    const afstand = Math.abs(Number(s) - lysSkyder(springNm(a, b)));
    if (afstand < SNAP_LYS && (!bedst || afstand < bedst.afstand)) bedst = { afstand, nm: springNm(a, b) };
  }
  return bedst ? bedst.nm : Math.round(lysNm(s));
}
// Kan lyset (nm) løfte elektronen fra trin n? Så svarer det med trinet, den kommer op på (ellers 0).
export function løfterTil(n, nm) {
  for (let m = n + 1; m <= TRIN_HØJST; m++) if (Math.abs(springNm(n, m) - nm) < 0.05) return m;
  return 0;
}
export const erLinje = (nm) => Object.values(LINJER).some((x) => Math.abs(x - nm) < 0.05);
// "656,3 nm" for et spring, ellers "540 nm"
export const nmTekst = (nm) => `${erLinje(nm) ? nm.toFixed(1).replace('.', ',') : Math.round(nm)} nm`;
export const lysNavn = (nm) => farveNavn(nm);
// Farven som tillægsord til "lys" ("rødt lys", "violet lys")
const INTETKØN = { rød: 'rødt', blå: 'blåt', blågrøn: 'blågrønt', grøn: 'grønt', gul: 'gult' };
export const lysOrd = (nm) => `${INTETKØN[farveNavn(nm)] ?? farveNavn(nm)} lys`;
export { lysFarve, synlig };

// ---------- Teksterne ----------
const bueOrd = (n) => (n === 1 ? 'én hel bue' : `${n} hele buer`);
// Skiltet øverst i midten: det, man sidst rørte ved
const DAL_SKILT = {
  klemt: 'Skyen er klemt, og energien stiger',
  bund: 'Bunden af dalen: det nederste trin',
  bred: 'Skyen er bredt ud, og energien stiger',
};
export function skiltTekst({ sidst, t, nm, løft, fald, løftTil, k = 1 }) {
  if (sidst === 'lys') {
    if (løft) return { titel: `Lyset løfter elektronen til trin ${løft}` };
    return { titel: synlig(nm) ? 'Lyset går lige igennem' : 'Ultraviolet lys går lige igennem' };
  }
  if (sidst === 'trin' && fald) return { titel: `Elektronen falder fra trin ${fald[0]} til ${fald[1]}` };
  if (sidst === 'trin') return { titel: løftTil ? `Elektronen er løftet til trin ${løftTil}` : 'Elektronen er løftet' };
  if (sidst === 'sky') return { titel: DAL_SKILT[dalSted(k)] };
  const n = buer(t);
  return { titel: n ? `Strengen svinger med ${n === 1 ? 'én bue' : `${n} buer`}` : 'Strengen rokker kun lidt' };
}

// Højre panel (højst tre sætninger). Nøglen: 'streng', 'resonans', 'igennem', 'løfter', 'løfterUv', 'fald' eller dalens
// 'klemt', 'bund' og 'bred'.
export function panelTekst(nøgle, { t, løft, fra = 1, fald } = {}) {
  switch (nøgle) {
    case 'resonans': return {
      titel: 'Strengen svinger kraftigt',
      tekst: `Ved denne tone passer ${bueOrd(buer(t))} præcis mellem de faste ender. Hver form har sin egen tone, og ved alle andre toner rokker strengen kun lidt.`,
    };
    case 'igennem': return {
      titel: 'Lyset går lige igennem',
      tekst: 'Elektronen kan kun tage imod lys, der passer præcis til et spring op til et andet trin. Denne farve passer ikke, så lyset går lige igennem atomet og rammer skærmen bagved.',
    };
    case 'løfterUv': return {
      titel: 'Lyset løfter elektronen',
      tekst: `Farven passer præcis til springet fra trin 1 til trin ${løft}, så atomet tager imod lyset. Fra det nederste trin skal der så meget energi til, at kun ultraviolet lys kan løfte elektronen.`,
    };
    case 'løfter': return {
      titel: 'Lyset løfter elektronen',
      tekst: `Farven passer præcis til springet fra trin ${fra} til trin ${løft}, så atomet tager imod lyset. Elektronen falder snart ned igen af sig selv.`,
    };
    case 'klemt': return {
      titel: 'Skyen er klemt',
      tekst: 'Klemmer du skyen, får elektronen mere bevægelsesenergi. Den stiger mere, end kernens træk giver, så energien går op. Find bunden af dalen.',
    };
    case 'bred': return {
      titel: 'Skyen er bredt ud',
      tekst: 'Breder skyen sig ud, er elektronen længere fra kernen, og kernens træk holder mindre godt på den. Bevægelsen giver også mindre, men trækket taber mest, så energien går op.',
    };
    case 'bund': return {
      titel: 'Bunden af dalen',
      tekst: 'Her er energien lavest: Klemmer du skyen, stiger bevægelsen, og breder du den ud, holder kernens træk mindre godt. Bunden er det nederste trin, og der er intet lavere at falde ned til.',
    };
    case 'fald': return {
      titel: `Fra trin ${fald[0]} til trin ${fald[1]}`,
      tekst: 'Elektronen falder af sig selv og sender lys ud. Farven passer præcis til springet: Jo større spring, jo mere energi har lyset, og jo kortere er bølgelængden.',
    };
    default: return {
      titel: 'Strengen og trappen',
      tekst: 'En motor ryster en streng, der er spændt fast i begge ender. Træk i tonen, og find de toner, hvor den svinger kraftigt.',
    };
  }
}
// Det ene tal i panelet
export function panelTal({ nm, fald, k }) {
  if (k != null) return { navn: 'Skyens størrelse', værdi: skyNmTekst(k) };
  if (fald) return { navn: `Lyset fra faldet ${fald[0]} → ${fald[1]}`, værdi: `${nmTekst(fald[2])} (${lysNavn(fald[2])})` };
  return { navn: 'Lysets bølgelængde', værdi: `${nmTekst(nm)} (${lysNavn(nm)})` };
}

// Mærkerne i scenen (stilguiden B14)
export const MÆRKER = {
  motor: 'Motoren ryster strengen',
  atom: 'Hydrogenatom',
  trappe: 'Elektronens trin',
  fri: 'Fri',
  // Turen (omarbejdet 6. december 2026): skinnens ender og kernen midt i skyen
  langsomt: 'Langsomt',
  hurtigt: 'Hurtigt',
  kerne: 'I midten: kernen (plus)',
};
// Måleren i dalen
export const DAL_TEKST = {
  titel: 'Elektronens energi',
  lille: 'lille sky',
  stor: 'stor sky',
  fri: 'Fri',
  bund: 'Trin 1',
  bevægelse: 'Bevægelse',
  træk: 'Kernens træk',
};
export function lampeTekst(nm) {
  return synlig(nm) ? `Lys: ${nmTekst(nm)}` : `Ultraviolet: ${nmTekst(nm)}, kan ikke ses (tegnet lilla)`;
}
export function faldTekst(fra, til) {
  const nm = springNm(fra, til);
  // Ultraviolet er ikke en farve (orkestratoren 6. december 2026): mærket siger, at det ikke kan ses
  return synlig(nm) ? `${fra} → ${til}: ${lysOrd(nm)}` : `${fra} → ${til}: ultraviolet, kan ikke ses`;
}

// "Hvorfor?"-kortene i højre panel (js/data/hvorfor.js)
export const TONER_KORT = ['tonerHvordan', 'tonerTid', 'tonerNatrium', 'tonerUr'];
