// Volt og ampere (#volt, docs/drejebog-volt.md): fysikken og panelets tekster. Ren data uden Three.js, så det kan testes i Node.
// Fakta og kilder: docs/fakta-volt-og-ampere.md afsnit 1-3.
import { SKUBBET } from './forloeb/volt.js';

export const BATTERIER = 4; // så mange er der plads til i røret
export const PR_BATTERI = 1.5; // volt i ét AA-batteri
// Én kugle i ledningen er en milliard milliarder elektroner (10^18). 1 ampere er 6,24 · 10^18 elektroner i sekundet
export const KUGLE = 1e18;
const ELEKTRON = 1.602177e-19; // elektronens ladning (coulomb)

export const volt = (antal) => antal * PR_BATTERI;
export const kuglerISekundet = (ampere) => ampere / (ELEKTRON * KUGLE);

// Trin 5: En voksen i god form kan træde ca. 100 watt i en time, og elkedlen er på 2.000 watt (faktafilens afsnit 3)
export const CYKLIST = { watt: 100, antal: 20 };

// Det andet bord i laboratoriet, "Derhjemme": så meget bruger tingene (faktafilens afsnit 3 og tilføjelsen fra PR 4a)
export const STIKKONTAKT = 230; // volt
export const HJEMME = {
  oplader: { navn: 'Telefonoplader', kort: 'Oplader', watt: 10, titel: 'Telefonoplader: 10 watt', tekst: 'Cyklisten behøver næsten ikke at træde. Han kunne lade ti telefoner på én gang.', slukket: 'Tænd den, og se, hvor hårdt cyklisten skal træde.' },
  spil: { navn: 'Spilcomputer', kort: 'Spilcomputer', watt: 400, titel: 'Spilcomputer: ca. 400 watt', tekst: 'Så meget bruger en kraftig computer i et tungt spil. Næsten det hele bliver til varme, og derfor har den blæsere.', slukket: 'Gæt, hvor mange cyklister den skal bruge, før du tænder den.' },
  elkedel: { navn: 'Elkedel', kort: 'Elkedel', watt: 2000, titel: 'Elkedel: 2.000 watt', tekst: 'Det koster mange watt at lave varme. Elkedlen bruger lige så meget som 200 telefonopladere.', slukket: 'Cyklisterne kører hjem, når den er slukket, og vandet køler langsomt af.' },
};
// Hvor mange cyklister der kører, og hvor meget af sine 100 watt hver af dem træder
export function cyklisterTil(id) {
  const n = HJEMME[id].watt / CYKLIST.watt;
  return n < 1 ? { antal: 1, andel: n } : { antal: Math.round(n), andel: 1 };
}

// Lampen: en pære til 6 volt og 0,5 ampere. Glødetråden bremser mere, jo varmere den er, så strømmen følger ikke Ohms lov med ét fast
// tal: Den vokser ca. som volt i 0,55, og temperaturen (kelvin) som volt i 0,42 (skøn, tabellen i faktafilens afsnit 2)
export const LAMPE = { volt: 6, ampere: 0.5, kelvin: 2700, stue: 293 };
export const lampeAmpere = (u) => (u > 0 ? LAMPE.ampere * (u / LAMPE.volt) ** 0.55 : 0);
export const lampeKelvin = (u) => (u > 0 ? LAMPE.kelvin * (u / LAMPE.volt) ** 0.42 : LAMPE.stue);
export const watt = (u, i) => u * i;

// Ohms lov til varmetråden: ampere = volt / ohm
export const ohmsLov = (u, ohm) => u / ohm;

// Varmetråden (kanthal, 0,15 mm tyk, 15 cm = 12 ohm). Klemmen kan stå mellem mindst og fuld ohm, og i turen stopper den ved tur
export const OHM = { fuld: 12, start: 6, tur: 4, mindst: 0.5 };
// Ved så mange ampere når tråden sit smeltepunkt (ca. 1.450-1.500 °C, trådKelvin nedenfor). Det er det samme for alle antal batterier, for
// watt pr. centimeter følger kun ampere. Grænsen er 2,7 ohm med fire batterier, 2 med tre, 1,4 med to og 0,7 med ét. Den gløder fra ca. 0,9 ampere
export const SMELTER = 2.2;
const STUE = 293;
// Trådens temperatur (kelvin), når hver centimeter får så mange watt: Varmen går til luften (stiger lidt hurtigere end temperaturen) og ud som
// stråling (fjerde potens). Stemt af efter skønnet i faktafilens afsnit 2: 0,2 watt pr. cm er ca. 300 °C, og 0,8 er ca. 700 °C
const tab = (k) => (6.42e-4 + 6.83e-7 * (k - 573)) * (k - STUE) + 1.87e-13 * k ** 4;
export function trådKelvin(wattPrCm) {
  if (!(wattPrCm > 0)) return STUE;
  let [a, b] = [STUE, 2000];
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (tab(m) < wattPrCm) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
// Så kraftigt lyser tråden på skærmen (0-1): Først ved ca. 550 °C kan man se den gløde i et mørkt rum
export const trådSkær = (kelvin) => Math.max(0, (kelvin - 820) / (1500 - 820)) ** 1.15;

// Så kraftigt lyser lampen på skærmen (0-1). I virkeligheden er forskellen meget større: Lyset vokser ca. som volt i 3,4, så ét batteri giver
// under 1 % af lyset fra fire. Øjet vænner sig til mørke, og det efterligner tallet her
export const lampeSkær = (kelvin) => Math.max(0, (kelvin - 1050) / (LAMPE.kelvin - 1050)) ** 2.3;

// Farven af noget, der gløder (lineært lys, den stærkeste farve er 1), fra 1.000 til 3.000 K (Tanner Hellands tilnærmelse til Plancks lov)
export function glødFarve(kelvin) {
  const t = Math.min(6600, Math.max(1000, kelvin)) / 100;
  const g = (99.4708 * Math.log(t) - 161.1196) / 255;
  const b = t <= 19 ? 0 : (138.5177 * Math.log(t - 10) - 305.0448) / 255;
  const lin = (x) => Math.min(1, Math.max(0, x)) ** 2.2;
  return [1, lin(g), lin(b)];
}

// Lampens lys på bordet: Øjet vænner sig til det varme lys, så fire batterier ser næsten hvide ud, og ét batteri mørkt orange
export function lysFarve(kelvin) {
  const hvid = glødFarve(LAMPE.kelvin);
  return glødFarve(kelvin).map((x, i) => x / hvid[i] ** 0.6);
}

// ---------- Panelet i laboratoriet ----------
export const PANEL = {
  tom: { titel: 'Røret er tomt', tekst: 'Uden batterier er der intet, der skubber. Elektronerne er der stadig, men de løber ingen steder.' },
  svag: { titel: 'Et lille skub', tekst: 'Lampens tråd gløder kun svagt. Læg flere batterier i, og hold øje med lampen og ringene.' },
  mere: { titel: 'Et større skub', tekst: 'Flere batterier skubber hårdere, og der kommer flere elektroner forbi hvert sekund.' },
  fuld: { titel: 'Fire batterier', tekst: 'Fire batterier skubber sammen, og lampen lyser klart. De to ringe viser det samme.' },
  mørk: { titel: 'Varmetråden er mørk', tekst: 'Jo længere et stykke tråd elektronerne skal igennem, jo mere bremser det. Træk i klemmen, og hold øje med ampere.' },
  smeltet: { titel: 'Tråden smeltede', tekst: 'Et så kort stykke bremser for lidt, så der løb for mange ampere. Nu er der hul i tråden, og strømmen er stoppet. En sikring virker på samme måde: Dens tråd smelter med vilje, før ledningerne bliver for varme.' },
  gløder: { titel: 'Varmetråden gløder', tekst: 'Der løber mange elektroner gennem et kort stykke tråd. De støder ind i atomerne, og tråden bliver glohed.' },
};
// Advarslen, når varmetråden er smeltet over (laboratoriet). Den siger også hvorfor (jeres svar nr. 5 i docs/drejebog-volt.md), og det står
// først, for på telefonen vises kun to linjer. Det, der skete, forklarer panelet (PANEL.smeltet)
export const SMELTET = {
  titel: 'Pas på kortslutning',
  tekst: 'Rigtige batterier kan blive så varme, at du brænder dig, og nogle typer kan gå i brand. Forbind aldrig deres to ender med metal.',
};
// element: 'lampe' eller 'tråd' (varmetråden)
export const panelFor = (antal, element = 'lampe', ampere = 0) => (antal > 0 && element === 'tråd' ? (ampere > 0.9 ? 'gløder' : 'mørk') : antal === 0 ? 'tom' : antal === 1 ? 'svag' : antal < BATTERIER ? 'mere' : 'fuld');

// Kortene i højre panel (js/lag.js)
export const KORT = [
  {
    id: 'straks',
    spørgsmål: 'Hvorfor tænder lampen med det samme?',
    svar: 'Ledningen er fuld af elektroner hele tiden, også inde i lampen. Når batteriet skubber, flytter hele rækken sig på én gang, som en cykelkæde. Den første elektron skal altså ikke nå hele vejen hen til lampen først.',
  },
  {
    id: 'ringene',
    spørgsmål: 'Hvorfor viser ringene det samme?',
    svar: 'Elektronerne løber rundt i én ring og bliver ikke brugt op. Derfor kommer der lige mange forbi hvert sekund, uanset hvor på ledningen du måler. Det, lampen bruger, er energi fra batterierne.',
  },
  {
    id: 'gloed',
    spørgsmål: 'Hvorfor gløder varmetråden, men ikke ledningen?',
    svar: 'I ledningen ligger kobberets atomer i orden, så elektronerne kommer let igennem. I varmetråden støder de ind i atomer hele tiden, og så ryster atomerne mere og mere. Det er varme, og er tråden over ca. 500 grader, kan man se den gløde rødt i mørke.',
    kig: 'Kig ind i tråden ›', // (linket i kortet, js/volt.js)
  },
  {
    id: 'ohm',
    spørgsmål: 'Hvordan ved vi, at en lang tråd bremser mere?',
    svar: 'Tyskeren Georg Ohm prøvede tråde med forskellig længde, tykkelse og metal. En kompasnål ved ledningen drejede mere, når der løb mere strøm. I 1827 skrev han reglen i en bog, og ohm er opkaldt efter ham.',
    link: { tekst: 'Se strømmen dreje en kompasnål ›', gaa: 'strom:felt' },
  },
];

// Kortene ved bordet "Derhjemme". Det om stikkontakten er turens (trin 5)
export const KORT_HJEM = [
  { id: 'farlig', spørgsmål: SKUBBET.trin.at(-1).mereSpørg, svar: SKUBBET.trin.at(-1).mere },
  {
    id: 'elbil',
    spørgsmål: 'Hvor mange cyklister skal der til en elbil?',
    svar: 'En kraftig lynlader ved motorvejen kan give en elbil op til 150.000 watt. Det er 1.500 cyklister på én gang. Lader bilen så hurtigt i ti minutter, har den strøm til over 100 kilometer mere.',
  },
  {
    id: 'kwh',
    spørgsmål: 'Hvad er en kilowatt-time?',
    svar: 'Det er 1.000 watt i en time, altså ti cyklister, der træder i en time. En familie i et hus bruger typisk ca. 4.500 kilowatt-timer om året. Så skulle fem cyklister træde dag og nat hele året.',
    link: { tekst: 'Lad vinden gøre arbejdet ›', gaa: 'strom:moelle' },
  },
];

// De tre udfordringer ved kredsløbet (folden til venstre, samme slags som i js/data/strom.js). Varmetråden sidder i, og der er antal batterier og
// ohm fra start. opgave står øverst i scenen. nøgle er navnet i js/fremgang.js
const komma = (x) => String(x).replace('.', ',');
export const UDFORDRINGER = [
  {
    id: 'ampere', nøgle: 'v-ampere', navn: '1 ampere på to måder', opgave: 'Lav 1 ampere på to måder', antal: 4, ohm: 12, ampere: 1, slør: 0.05, måder: 2,
    titel: '1 ampere på to måder',
    // fundet: de to måder, man selv fandt: [{ antal, ohm }]
    tekst: (fundet) => `Volt delt med ohm er ampere, og du fandt ${fundet.map((f) => `${komma(volt(f.antal))}\u00a0:\u00a0${komma(f.ohm)}\u00a0=\u00a01`).join(' og ')}. Skubber batterierne mindre, skal tråden også bremse mindre.`,
  },
  {
    id: 'watt', nøgle: 'v-watt', navn: 'Fire gange så mange watt', opgave: 'Få fire gange så mange watt: fra 1,5 til 6', antal: 2, ohm: 6, watt: 6, slør: 0.3, firkant: true,
    titel: 'Fire gange så mange watt',
    tekst: ([{ antal }]) => ({
      4: 'Dobbelt så mange volt gav også dobbelt så mange ampere, og 2 gange 2 er 4.',
      3: 'Volt gange ampere er watt: 4,5 gange 1,3 er næsten 6. Et batteri mere og en kortere tråd hjalp hinanden.',
      2: 'En fjerdedel så lang tråd bremser en fjerdedel så meget. Så løb der fire gange så mange ampere med de samme volt.',
    })[antal],
  },
  {
    id: 'gloed', nøgle: 'v-gloed', navn: 'Glød med to batterier', opgave: 'Få tråden til at gløde med kun to batterier', antal: 2, ohm: 12, grader: 600, højst: 2,
    titel: 'Tråden gløder',
    tekst: () => 'En kort tråd bremser mindre, så der løber flere ampere. Og varmen er samlet på et kort stykke i stedet for at være spredt ud.',
  },
];
// Trådens temperatur i grader, når den er blevet så varm, som den kan, med så mange ampere (12 ohm er 15 cm)
export const trådGrader = (ampere) => trådKelvin((ampere * ampere * OHM.fuld) / 15) - 273;

export const MERE = [
  'Én kugle i ledningen er en milliard milliarder elektroner. Ved 1 ampere kommer der lidt over seks kugler forbi hvert sekund.',
  'Varmetråden er en blanding af jern, chrom og aluminium. Den slags sidder i mange brødristere, fordi den bremser næsten det samme, når den er kold, og når den gløder.',
  'Elektronerne skal have en vej ud og en vej tilbage. Derfor har et batteri to ender, og et stik til stikkontakten har mindst to ben. Er ledningen klippet over ét sted, stopper det hele, som en cykelkæde, der er knækket.',
  'Volt er opkaldt efter italieneren Alessandro Volta, der i 1800 fortalte om det første rigtige batteri. Ampere er opkaldt efter franskmanden André-Marie Ampère.',
];
export const ÆRLIGT = [
  'Elektronerne er tegnet alt for store og alt for hurtige. I en rigtig ledning flytter de sig så langsomt, at det kan tage timer at komme en halv meter.',
  'Inde i ledningen er der tegnet luft mellem atomerne, så man kan se elektronerne. I virkeligheden ligger atomerne helt tæt. "Støder ind i atomerne" er også forenklet: Det, der bremser, er atomernes uorden og rysten.',
  'Lampen følger ikke Ohms lov så pænt som varmetråden. Dens tråd bremser ca. 15 gange mere, når den lyser, end når den er kold.',
  'Varmetråden smelter her ved 2,2 ampere. Det tal er regnet ud og ikke målt.',
  'Pilen og kuglerne viser elektronernes vej: ud af batteriets minus og ind i plus. På tegninger i skolen går strømmen den anden vej. Det er en aftale fra før, nogen kendte elektronen.',
  'Derhjemme går tiden for hurtigt: En rigtig elkedel er ca. 3 minutter om en kande, og en telefon er mindst en time om at blive ladet op. En rigtig generator spilder også lidt af det, cyklisterne træder, så der skulle nogle flere til.',
  'I stikkontakten går elektronerne frem og tilbage hele tiden. Ved elkedlen er de tegnet, som om de kun løber den ene vej.',
  'Rigtige batterier bliver lidt trætte, når de arbejder, og giver så lidt mindre end 1,5 volt hver.',
];
