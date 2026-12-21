// Kvantefysik, scenen "Bakken" (forløb 3 "Gennem bakken", docs/plan-kvante-forloeb-2-3.md afsnit 2): modellen og
// teksterne, uden Three.js, så de kan testes i Node (tests/kvante-bakke.mjs). Kilderne og faktatjekket står i
// docs/fakta-kvantefysik/faktatjek-bakken.md (grundlaget i docs/fakta-kvantefysik.md afsnit 3 og 8).
//
// Scenen set fra siden (bakkens egne enheder): Affyreren og fangeren "Tilbage" står til venstre (x < -KANT_X), fangeren
// "Igennem" til højre (x > KANT_X), og bakken står midt på skinnen (x = 0). Den stiplede linje i højden ENERGI er det,
// der sendes af sted, har af energi: Kuglen triller op til den og vender. Protonen og elektronen breder sig som en bølge,
// der bliver svagere inde i bakken (der, hvor bakken er højere end linjen).
//
// Chancen for at slippe igennem er e^(-2θ) med θ = ∫κ dx over det stykke, hvor bakken er højere end linjen, og
// κ ∝ √(m·(V - E)) (faktagrundlaget afsnit 3, den samme formel som Gamows). Spillets tal er valgt, så en proton ved
// standardbakken har 2θ = 3 (ca. 1 ud af 20), og en dobbelt så tyk bakke giver 2θ = 6 (ca. 1 ud af 400). Elektronen er
// 1.836 gange lettere, så dens θ er √1836 ≈ 43 gange mindre. Kuglen kommer aldrig igennem, kun over.
// Formlen er enkel og giver for lidt (B2, regnet nøjagtigt med Schrödingers ligning for den samme bakke): protonen ca. 1 ud
// af 10 (ikke 20), dobbelt så tyk ca. 1 ud af 280 (ikke 400) og elektronen 99,8 % (ikke 93 %). Det siger "Ærligt talt".
//
// Turen (B2, js/data/forloeb/kvante-bakken.js) bruger også Solens bakke (SOL): Linjen er så temperaturen (valg.energi),
// og bag bakken står en anden proton, som dem, der slipper igennem, smelter sammen med.

export const KANT_X = 3.5; // skinnen går fra -KANT_X til KANT_X, og fangerne står uden for
export const ENERGI = 0.85; // den stiplede linje: så højt kan det, der sendes af sted, nå
export const BREDDE = 1.5; // bakkens bredde i halv højde ved tykkelse 1
export const STANDARD = { tykkelse: 1, højde: 1.45 };
export const GRÆNSER = { tykkelse: [0.5, 2], højde: [0.6, 2.2] }; // tykkest er præcis dobbelt så tyk som standard
export const SLAGS = ['kugle', 'proton', 'elektron'];
export const MASSE = { proton: 1, elektron: 1 / 1836.15 }; // i protonens masse (CODATA: 1.836,15)
const LN2 = Math.LN2;
const E = (valg) => valg?.energi ?? ENERGI; // linjen: det, der sendes af sted, har af energi (Solens temperatur i turen)

// Solens bakke i turens trin 4: højere og smallere (spillets tal: ca. 1 ud af 16 slipper igennem ved 15 mio. °C), og
// linjen er temperaturen (energien er proportional med den). Protonen bag bakken står ved målX. Kun i turen.
export const SOL = { tykkelse: 0.6, højde: 2.0, målX: 0.85, temp: [2, 15], start: 2 };
export const solEnergi = (T) => (ENERGI * T) / SOL.temp[1];
export const solTemp = (energi) => Math.round((SOL.temp[1] * energi) / ENERGI);
export const solValg = (T = SOL.start) => ({ tykkelse: SOL.tykkelse, højde: SOL.højde, energi: solEnergi(T), sol: true });
// Trækket i turen (stilguiden B5: målet er rundt): Slippes kanten tæt nok på dobbelt så tyk, eller linjen tæt nok på
// 15 mio. °C, falder den selv på plads.
export const KANT_MÅL = { mål: 2, fang: 1.8 };
export const TEMP_MÅL = { mål: 15, fang: 13 };
export const kantX = (tykkelse) => (BREDDE * tykkelse) / 2; // bakkens kant i halv højde (højre side)
export const LINJE_GREB_X = -KANT_X + 1.25; // hvor man tager fat i linjen (over linjens mærke)

// Bakkens højde i x: flad på toppen og blød i kanterne. Halv højde ved |x| = bredde/2.
export function bakkeHøjde(x, { tykkelse = STANDARD.tykkelse, højde = STANDARD.højde } = {}) {
  const u = (2 * x) / (BREDDE * tykkelse);
  return højde * Math.exp(-LN2 * u * u * u * u);
}
// Hældningen (til kuglen)
export function hældning(x, valg) {
  const { tykkelse = STANDARD.tykkelse } = valg ?? {};
  const w = BREDDE * tykkelse;
  const u = (2 * x) / w;
  return bakkeHøjde(x, valg) * -LN2 * 4 * u * u * u * (2 / w);
}

// Vendepunktet: hvor bakken er lige så høj som linjen (venstre side, x < 0). null: bakken er lavere end linjen.
export function vendepunkt({ tykkelse = STANDARD.tykkelse, højde = STANDARD.højde, energi = ENERGI } = {}) {
  if (højde <= energi) return null;
  const u = Math.pow(-Math.log(energi / højde) / LN2, 0.25);
  return -(u * BREDDE * tykkelse) / 2;
}
export const overToppen = (valg) => vendepunkt(valg) == null;

// ∫√(V - E) dx over stykket, hvor bakken er højere end linjen (i bakkens enheder)
function integral(valg) {
  const x1 = vendepunkt(valg);
  if (x1 == null) return 0;
  const N = 400;
  const dx = (-2 * x1) / N;
  const e = E(valg);
  let s = 0;
  for (let i = 0; i < N; i++) s += Math.sqrt(Math.max(0, bakkeHøjde(x1 + (i + 0.5) * dx, valg) - e)) * dx;
  return s;
}
const K = 1.5 / integral(STANDARD); // protonen ved standardbakken: θ = 1,5, altså 2θ = 3

// θ(x): hvor meget bølgen er svækket fra vendepunktet frem til x (bølgens højde ganges med e^-θ). Til tegningen.
export function svækkelse(x, valg, slags = 'proton') {
  const x1 = vendepunkt(valg);
  if (x1 == null || x <= x1) return 0;
  const slut = Math.min(x, -x1);
  const N = 120;
  const dx = (slut - x1) / N;
  const e = E(valg);
  let s = 0;
  for (let i = 0; i < N; i++) s += Math.sqrt(Math.max(0, bakkeHøjde(x1 + (i + 0.5) * dx, valg) - e)) * dx;
  return K * Math.sqrt(MASSE[slags] ?? 1) * s;
}

// Chancen for at komme om på den anden side (0 til 1)
export function chance(slags, valg = STANDARD) {
  if (overToppen(valg)) return 1;
  if (slags === 'kugle') return 0;
  const θ = K * Math.sqrt(MASSE[slags] ?? 1) * integral(valg);
  return Math.exp(-2 * θ);
}

// "ca. 1 ud af 20", "ca. 93 ud af 100", "alle", "ingen" (to betydende cifre, så tallet ikke lover for meget)
export function chanceTekst(c) {
  if (c >= 1) return 'alle';
  if (c <= 0) return 'ingen';
  if (c >= 0.5) return `ca. ${Math.round(c * 100)} ud af 100`;
  const n = 1 / c;
  const trin = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return `ca. 1 ud af ${(Math.round(n / trin) * trin).toLocaleString('da-DK')}`;
}

// ---------- Bølgepakken ("Vis bølgen", tegnet efter formlen, ikke regnet med Schrödingers ligning) ----------
// Pakken starter inde i affyreren og løber mod højre. Ved vendepunktet bliver den til en pakke, der løber tilbage
// (højde √(1 - chancen)), og inde i bakken bliver den svagere (e^-θ), så pakken på den anden side har højden √chancen.
// Når begge pakker er nået ind i fangerne (i Solens bakke: protonen bag bakken), tændes én prik i den ene (trukket med
// chancen), og bølgen er væk.
export const PAKKE = { fart: 3, start: -KANT_X - 0.6, bredde: 0.45, λ: 0.42, højde: 0.26 };
export const FANG_X = KANT_X + 0.35; // her er pakkens midte inde i fangeren
export const PAKKE_EFTER = 0.35; // s, fra den sidste pakke er inde, til prikken tændes
export const FLYVETID = 0.5; // s fra affyreren blinker, til prikken tændes (uden "Vis bølgen")
// Tiderne for en pakke: hvornår den tilbagekastede og den, der slap igennem, er inde i fangerne, og hvornår prikken tændes
// I Solens bakke er pakken, der slap igennem, fremme, når den når protonen bag bakken (så smelter de sammen).
export function pakkeTider(valg = STANDARD) {
  const x1 = vendepunkt(valg);
  const igennem = ((valg.sol ? SOL.målX : FANG_X) - PAKKE.start) / PAKKE.fart;
  const tilbage = x1 == null ? null : (2 * x1 + FANG_X - PAKKE.start) / PAKKE.fart;
  return { tilbage, igennem, prik: Math.max(igennem, tilbage ?? 0) + PAKKE_EFTER };
}

// ---------- Kuglen ----------
export const TYNGDE = 9; // enheder pr. s²
export const KUGLE_R = 0.15;
export const startFart = () => Math.sqrt(2 * TYNGDE * ENERGI); // så højt kan den nå (energien er bevaret)

// ---------- Teksterne (faktatjekket i docs/fakta-kvantefysik/faktatjek-bakken.md) ----------
// Højre panel: titel og højst tre sætninger (Retningen). Nøglen er slags, eller slags med '-over' (bakken er lavere
// end den stiplede linje).
export const PANEL = {
  kugle: { titel: 'En kugle', tekst: 'Kuglen triller op ad bakken, bliver langsommere og vender, før den når toppen. Den stiplede linje viser, hvor højt den kan nå med sin fart.' },
  proton: { titel: 'En proton', tekst: 'Protonen breder sig som en bølge, ligesom elektronen på bænken. Inde i bakken bliver bølgen hurtigt svagere, men lidt af den når om på den anden side, så der er en lille chance for at finde protonen dér. Det hedder tunneleffekten.' },
  elektron: { titel: 'En elektron', tekst: 'Elektronen har lige så meget energi som protonen, men den er ca. 1.800 gange lettere. Jo lettere noget er, jo længere rækker bølgen ind i bakken, før den bliver svag. Gør bakken dobbelt så tyk: De fleste elektroner slipper stadig igennem, men næsten ingen protoner gør.' },
  'kugle-over': { titel: 'Over toppen', tekst: 'Nu er bakken lavere end den stiplede linje. Så har kuglen fart nok til at komme over.' },
  'proton-over': { titel: 'Over toppen', tekst: 'Nu er bakken lavere end den stiplede linje. Så har protonen energi nok til at komme over, ligesom kuglen.' },
  'elektron-over': { titel: 'Over toppen', tekst: 'Nu er bakken lavere end den stiplede linje. Så har elektronen energi nok til at komme over, ligesom kuglen.' },
};
export const panelNøgle = ({ slags, ...valg }) => (overToppen(valg) ? `${slags}-over` : slags);
export const CHANCE_NAVN = 'Chancen for at komme igennem';
export const MÅLT_FØR_CHANCE = 20; // chancen står som "?", til så mange er landet (stilguiden A6: ikke svaret først)

// Skiltet øverst i midten (js/kvante/skilt.js): hvad der sendes, og tællerne for de to fangere
const SKILT_TITEL = { kugle: 'Kugler', proton: 'Protoner, én ad gangen', elektron: 'Elektroner, én ad gangen' };
export function skiltTekst({ slags, ...valg }) {
  // (Om bølgen er tegnet, siger mærket under vejen. På telefonen står linjen om det ændrede i stedet for titlen.)
  if (valg.sol) return { titel: 'Protoner i Solens midte', ekstra: '' };
  return { titel: SKILT_TITEL[slags] ?? '', ekstra: overToppen(valg) ? 'Bakken er lavere end linjen' : '' };
}
const tal = (n) => Math.round(n).toLocaleString('da-DK');
// I Solens bakke smelter dem, der slipper igennem, sammen med protonen bag bakken
export const tælTekst = (tilbage, igennem, sol = false) => [{ tal: tal(tilbage), enhed: 'tilbage' }, { tal: tal(igennem), enhed: sol ? 'smeltet sammen' : 'igennem' }];

// Mærkerne i scenen (stilguiden B9, B14 og B18): fangernes navne, linjen, bakken og det, der er på vej
export const MÆRKER = {
  tilbage: 'Tilbage',
  igennem: 'Igennem',
  linje: 'Så højt kan den nå',
  bakke: 'Inde i bakken: bølgen bliver svagere',
  // Turen (B2): greb, man trækker i ved den gule ring (trin 3), og Solens bakke (trin 4)
  kant: 'Bakkens kant',
  smelter: 'Smelter sammen her',
  solBakke: 'Frastødningen: i Solen flere hundrede gange højere end linjen',
};
// Linjens mærke: i Solens bakke med temperaturen (så linjen er det, man skruer op for)
export const linjeTekst = (valg) => (valg?.sol ? `Så højt kan den nå ved ${solTemp(E(valg))} mio. °C` : MÆRKER.linje);
export function vejTekst({ slags, bølgen = false }) {
  if (slags === 'kugle') return { ikon: 'kugle', tekst: 'På vejen: en kugle' };
  return { ikon: 'bølge', tekst: bølgen ? 'På vejen: en bølge (tegnet)' : 'På vejen: en bølge (tegnes ikke)' };
}

// "Hvorfor?"-kortene i højre panel, når Bakken er fremme (js/data/hvorfor.js). Højst fire (Retningen).
export const BAKKE_KORT = ['bakkeHvordan', 'bakkeVaeg', 'bakkeAtom', 'bakkeTid'];

// Tilfældige tal med et fast frø (det samme som bænkens), så testene kan regne på, hvor mange der slipper igennem
export { tilfældig } from './kvante.js';
