// Strøm og magneter (#strom, docs/plan-strom.md): fysikken bag kompasnålen og laboratoriets tekster. Uden Three.js, så det kan
// testes i Node. Fakta: docs/fakta-strom-og-lys.md afsnit 2-4 og 10 og drejebogens afsnit 5 og 8.
//
// Retningerne er scenens: +x er mod nord (til højre), +z er mod øst (hen mod kameraet), +y er op. 1 i scenen er 1 cm.
// Strøm med fortegn: + er den aftalte retning mod syd (fra højre til venstre i ledningen), så nålens røde ende svinger ud mod kameraet.
// Vender man batteriet, er strømmen −.

export const JORDFELT = 16.8; // µT, Jordens vandrette felt i København (IGRF-14, 14. november 2026)
export const AFSTAND = 2; // cm fra ledningen ned til nålen
export const STRØM = 1.7; // A: det giver 45° ved 2 cm
export const STRØM_MAX = 5;
export const AFSTANDE = [1, 5]; // cm: så tæt på og så langt fra kan ledningen trækkes

// Trådens felt i µT: μ₀I/(2πr). Med A og cm er det 20 · I / r
export const trådFelt = (strøm, cm) => (20 * strøm) / cm;

// Feltet ved nålen lige under ledningen, vandret: { nord, øst } i µT. drejet: ledningens retning i grader væk fra nord-syd
// (0: langs nålen, 90: på tværs af den). Under ledningen er feltet vinkelret på den, så det er ledningens retning drejet en kvart omgang.
export function feltVedNål({ strøm, cm = AFSTAND, drejet = 0, jord = JORDFELT }) {
  const b = trådFelt(strøm, cm);
  const v = (drejet * Math.PI) / 180;
  return { nord: jord - b * Math.sin(v), øst: b * Math.cos(v) };
}

// Nålens retning, når den er faldet til ro, i grader fra nord (+ mod øst). Den kan også vende helt om (180°)
export function udslag(tilstand) {
  const { nord, øst } = feltVedNål(tilstand);
  return (Math.atan2(øst, nord) * 180) / Math.PI;
}

// Nålen svinger som en dæmpet svingning: Feltet drejer den tilbage mod sin retning, og jo stærkere felt, jo hurtigere.
// n: { v, fart } i radianer. felt: { nord, øst } i µT. SVING er tiden for et helt sving i Jordens felt alene.
export const SVING = 1.9; // sekunder
export const DÆMP = 0.85; // pr. sekund: så hurtigt dør svinget ud
export function svingNål(n, { nord, øst }, dt) {
  const w2 = ((2 * Math.PI) / SVING) ** 2 / JORDFELT;
  const trin = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / trin;
  for (let i = 0; i < trin; i++) {
    const kraft = w2 * (øst * Math.cos(n.v) - nord * Math.sin(n.v)) - 2 * DÆMP * n.fart;
    n.fart += kraft * h;
    n.v += n.fart * h;
  }
  return n;
}
export const iRo = (n, felt) => Math.abs(n.fart) < 0.03 && Math.abs(Math.sin(n.v - Math.atan2(felt.øst, felt.nord))) < 0.02;

// Ledningens eget felt i et punkt i fladen på tværs af ledningen (y op, z mod øst, målt fra ledningen): en retning langs ringen
export function ringRetning(y, z, strøm) {
  const r = Math.hypot(y, z) || 1;
  const s = Math.sign(strøm);
  return { y: s * (z / r), z: s * (-y / r) };
}

// ---------- Spolen og stangmagneten (turens trin 4) ----------
// Magneten er regnet som to poler på en linje (akse x, spolens midte er 0). Så meget af magnetens felt går gennem spolen, når
// magnetens midte står ved x: 0 (langt væk) til knap 1 (helt inde), i gennemsnit over spolens ringe.
export const MAGNET = { længde: 5.2, pol: 2.3 }; // cm, pol: fra midten ud til hver pol
export const SPOLE = { længde: 4, radius: 1.3, ringe: 10 };
export const TÆRSKEL = 1.4; // en lysdiode lyser først, når spændingen er høj nok (samme enhed som spænding())
const RINGE = Array.from({ length: SPOLE.ringe }, (_, i) => (((i + 0.5) / SPOLE.ringe) - 0.5) * SPOLE.længde);
const snit = (f) => RINGE.reduce((s, u) => s + f(u), 0) / RINGE.length;
const side = (d) => d / Math.hypot(d, SPOLE.radius);
const side1 = (d) => SPOLE.radius ** 2 / Math.hypot(d, SPOLE.radius) ** 3;
export const gennemSpolen = (x) => snit((u) => (side(u - x + MAGNET.pol) - side(u - x - MAGNET.pol)) / 2);
const ændring = (x) => snit((u) => (side1(u - x - MAGNET.pol) - side1(u - x + MAGNET.pol)) / 2);
const MEST = Math.max(...Array.from({ length: 160 }, (_, i) => Math.abs(ændring(i / 20))));
// Faradays lov: Spændingen er magnetens fart (cm/s) gange, hvor hurtigt feltet i spolen ændrer sig netop dér. + når magneten er på
// vej ind (fra begge sider), − når den er på vej ud. Tallet er farten på det sted, hvor det virker bedst.
export const spænding = (x, fart) => (ændring(x) / MEST) * fart;
// Lampen: 0-1. Den røde lysdiode lyser ved +, den grønne ved −
export const lysstyrke = (u) => (u <= TÆRSKEL ? 0 : 1 - Math.exp(-(u - TÆRSKEL) / 11));
export const leder = (u) => Math.sign(u) * Math.max(0, Math.abs(u) - TÆRSKEL); // strømmen: ingen, før lampen lyser
// Magneten flytter sig fra a til b på dt sekunder, i små skridt, så et hurtigt træk tværs gennem spolen giver begge farver
export function flytMagnet(a, b, dt) {
  const ud = { rød: 0, grøn: 0, strøm: 0 };
  if (a === b || dt <= 0) return ud;
  const trin = Math.max(1, Math.ceil(Math.abs(b - a) / 0.25));
  for (let i = 0; i < trin; i++) {
    const u = spænding(a + ((b - a) * (i + 0.5)) / trin, (b - a) / dt);
    ud.rød = Math.max(ud.rød, lysstyrke(u));
    ud.grøn = Math.max(ud.grøn, lysstyrke(-u));
    ud.strøm += leder(u) / trin;
  }
  return ud;
}

// ---------- Vindmøllen (turens trin 5) ----------
// En magnet på tværs af akslen drejer mellem to spoler, én over og én under. Vinklen er 0, når den røde ende peger på den øverste spole,
// og farten er i radianer i sekundet. Feltet gennem spolerne følger cosinus til vinklen, så spændingen er farten gange sinus:
// + (rød), når den røde ende er på vej hen mod den øverste spole, − (grøn), når den er på vej væk, uanset hvilken vej der drejes.
export const MØLLE = {
  mest: 1.4 * 2 * Math.PI, // højst 1,4 omgange i sekundet, så lampen blinker højst ca. 3 gange i sekundet (hurtige blink kan give anfald ved epilepsi)
  vind: 0.8 * 2 * Math.PI, // farten, når vinden tager over
  styrke: 2.6, // så meget spænding giver 1 radian i sekundet (samme enhed som spænding())
};
export const mølleSpænding = (vinkel, fart) => -Math.sin(vinkel) * fart * MØLLE.styrke;
// Magneten drejer fra vinklen a til b på dt sekunder, i små skridt (som flytMagnet)
export function drejMagnet(a, b, dt) {
  const ud = { rød: 0, grøn: 0, strøm: 0 };
  if (a === b || dt <= 0) return ud;
  const trin = Math.max(1, Math.ceil(Math.abs(b - a) / 0.12));
  for (let i = 0; i < trin; i++) {
    const u = mølleSpænding(a + ((b - a) * (i + 0.5)) / trin, (b - a) / dt);
    ud.rød = Math.max(ud.rød, lysstyrke(u));
    ud.grøn = Math.max(ud.grøn, lysstyrke(-u));
    ud.strøm += leder(u) / trin;
  }
  return ud;
}
// Vingernes fart et øjeblik efter. finger: fingerens fart rundt om navet (null: ingen finger). Den driver kun, når den er hurtigere end
// vingerne eller går den anden vej, så et nyt strøg aldrig bremser. vind: farten, vinden giver (0: vindstille). Uden begge løber de ud på ca. 6 s
export function mølleFart(fart, dt, { finger = null, vind = 0, mest = MØLLE.mest } = {}) {
  const f = finger === null ? 0 : Math.max(-mest, Math.min(mest, finger));
  if (Math.abs(f) > 0.4 && (f * fart <= 0 || Math.abs(f) > Math.abs(fart))) return fart + (f - fart) * (1 - Math.exp(-dt / 0.07));
  if (vind && Math.abs(fart) < Math.abs(vind)) return fart + (vind - fart) * (1 - Math.exp(-dt / 0.9));
  const ned = Math.max(Math.abs(vind), Math.abs(fart) - (0.25 * Math.abs(fart) + 0.55) * dt);
  return Math.sign(fart) * Math.min(Math.abs(fart), ned);
}

// ---------- Panelets tekster i laboratoriet ----------
export const PANEL = {
  slukket: { titel: 'Nålen peger mod nord', tekst: 'Der løber ingen strøm, så kun Jordens magnetfelt drejer nålen. Tænd på afbryderen, og se, hvad ledningen kan.' },
  svag: { titel: 'Strømmen skubber lidt', tekst: 'Ledningen med strøm er en svag magnet, og Jorden trækker mest i nålen. Prøv mere strøm, eller træk ledningen tættere på.' },
  lige: { titel: 'Lige stærke', tekst: 'Ledningen trækker nålen på tværs, og Jorden trækker den mod nord. Her er de to næsten lige stærke, så nålen peger midt imellem.' },
  stærk: { titel: 'Ledningen vinder', tekst: 'Ledningens magnetfelt er nu stærkere end Jordens ved nålen. Nålen står næsten på tværs af ledningen, men aldrig helt.' },
};
// Hvilken tekst passer: efter hvor langt nålen drejer
export function panelFor(strøm, grader) {
  const g = Math.abs(grader);
  if (!strøm) return 'slukket';
  return g < 38 ? 'svag' : g <= 52 ? 'lige' : 'stærk';
}

export const KORT = [
  {
    id: 'orsted', spørgsmål: 'Hvordan ved vi det?',
    svar: 'H.C. Ørsted var professor i København. I vinteren 1819-1820 lod han strøm løbe i en metaltråd tæt ved en kompasnål, mens han underviste, og nålen rørte sig. Virkningen var svag, så han prøvede igen med et større batteri og med vidner. I juli 1820 sendte han fire sider på latin til forskere i hele Europa, og allerede i september var forskere i Paris i gang med at undersøge det.',
  },
  {
    id: 'tvaers', spørgsmål: 'Hvorfor drejer nålen ikke helt på tværs?',
    svar: 'To ting drejer nålen på samme tid. Ledningens magnetfelt vil have den på tværs, og Jordens magnetfelt vil have den til at pege mod nord. Nålen stiller sig midt imellem, tættest på den stærkeste. Jo mere strøm, og jo tættere ledningen er, jo mere drejer den, men Jorden slipper aldrig helt.',
  },
];

export const MERE = [
  '<b>Højrehåndsreglen:</b> Tag om ledningen med højre hånd, så tommelfingeren peger med strømmen, fra plus mod minus. Så viser de andre fingre, hvilken vej magnetfeltet går rundt.',
  '<b>Strømmens retning er en aftale:</b> Man siger, at strømmen løber fra plus til minus. Aftalen er fra 1700-tallet, længe før nogen kendte elektronen. Elektronerne løber den anden vej, som du ser i ledningen.',
  '<b>Tallene:</b> Ledningens magnetfelt falder til det halve, når afstanden bliver dobbelt så stor. 1,7 ampere giver ca. 17 mikrotesla 2 cm væk, og det er lige så stærkt som den vandrette del af Jordens magnetfelt i Danmark.',
  '<b>Romagnosi:</b> Italieneren Gian Domenico Romagnosi skrev allerede i 1802 om et batteri, der påvirkede en kompasnål. Næsten ingen lagde mærke til det, og det er uklart, om han så det samme som Ørsted.',
  '<b>Jordens magnetfelt:</b> Dybt nede i Jorden løber der strøm i flydende jern. Den laver det magnetfelt, der får kompasset til at pege mod nord.',
];

export const ÆRLIGT = [
  '<b>Elektronerne</b> er tegnet alt for store og alt for hurtige. I en rigtig ledning kravler de langsommere end en snegl. Hele rækken bliver skubbet næsten på én gang, så nålen drejer med det samme alligevel.',
  '<b>De små nåle</b> viser kun ledningens eget magnetfelt. Her er Jordens træk slukket, og nålene kan dreje alle veje. En rigtig kompasnål kan kun dreje rundt på sit bord.',
  '<b>Batteriet</b> leverer den strøm, du vælger. Et rigtigt batteri bliver varmt og hurtigt fladt, når dets to ender forbindes med en ledning. Vil du prøve det selv, så gør det sammen med en voksen, med ét almindeligt AA-batteri, aldrig et genopladeligt eller et med litium. Slip igen efter et par sekunder, for både ledning og batteri kan brænde fingrene.',
  '<b>Spolen og lampen:</b> Lampen er to lysdioder, en rød og en grøn, der vender hver sin vej. En rigtig spole skal have hundredvis af ringe, før en magnet i hånden kan få dem til at lyse. Her er der ti, så du kan se elektronerne.',
  '<b>Vindmøllen</b> er forenklet. En stor vindmølle drejer meget langsommere, og ofte sidder der et gear mellem vingerne og generatoren. I nogle møller er magneten en fast magnet. I andre er den en spole med strøm i, en elektromagnet.',
];
