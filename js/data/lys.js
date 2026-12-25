// Lys og farver (#lys, docs/plan-lys.md): lyskilderne, deres stregkoder og laboratoriets tekster. Uden Three.js, så det kan
// testes i Node. Farverne kommer alle fra lysFarve(nm) i js/data/lysfarve.js.
// Linjerne er fra NIST ASD (docs/fakta-strom-og-lys.md afsnit 7 og docs/drejebog-lys.md afsnit 8), i luft:
// - Natrium 588,995 og 589,592 nm (tegnes som én streg i midten, 589,3).
// - Lithium 670,78 (stærk) og 610,36 (svagere). Kalium 766,5 og 769,9 (tegnes som én, 768) og 404,4 og 404,7 (svag, 404,5).
// - Hydrogen 656,28, 486,14, 434,05 og 410,17.
// - Helium (He I) 667,815, 587,562, 501,568, 447,148 og 706,519. Neon (Ne I): 12 af linjerne med styrke 10.000 eller mere hos NIST
//   (fra 3p til 3s). Ligger to tæt på hinanden, er kun den ene med.
// - Fyrværkeriets salte (bånd: [fra, til, styrke]): SrOH 600-613 og ved 681 (USGS OFR 57-102, bredden er vores), SrCl 617-623, 627-635 og 640-646. BaCl 511-515, 524-528 og
//   530-533 og BaOH ved 487 og 512. CuCl 403-456 og svagere 460-530, CuOH 535-555 (Wikipedia "Pyrotechnic colorant", efter Russell,
//   The Chemistry of Fireworks). De smalle er atomernes egne: Sr I 460,73 (NIST, USGS OFR 57-102 om gasflammen) og Ba I 553,55 (NIST).
// - De mørke streger (mørke: [nm, dybde]): Et atom i flammen opsuger fra sit laveste trin, så kun de linjer, der ender dér, bliver mørke:
//   natrium 589,3, lithium 670,8 (ikke 610,4) og kalium 768 og svagt 404,5. Kirchhoff så både natriums og lithiums (1859-1860). I Solens
//   lys er natriums og hydrogens fire tegnet. Helium er ikke med: Det mangler i almindeligt sollys (docs/fakta-strom-og-lys.md afsnit 7).
// - Udfordringerne: Rubidium 780,03 og (uden for skalaen) 794,76 og 420,18 og 421,55 (svage, tegnes som én, 420,9). Cæsium 455,53 og
//   459,32, og dets svage røde er udeladt (NIST Handbook, tjekket 22. december 2026).
// styrke er presset sammen (0-1), så de svage også kan ses. Helt svage linjer er udeladt ("Ærligt talt" siger det).
import { lysFarve, farveNavn } from './lysfarve.js';

export const SKALA = [380, 780]; // nm: væggens jævne skala, violet til venstre og rødt til højre
export const påSkala = (nm) => (nm - SKALA[0]) / (SKALA[1] - SKALA[0]); // 0-1

export const SALTE = ['natrium', 'lithium', 'kalium'];
export const FYRSALTE = ['strontium', 'barium', 'kobber']; // fyrværkeriets salte, kun i laboratoriet
export const ALLE_SALTE = [...SALTE, ...FYRSALTE];
export const GÅDESALTE = ['blandet', 'lilla']; // står kun på bordet, mens deres udfordring er i gang (UDFORDRINGER)
export const RØR = { roer: 'hydrogen', helium: 'helium', neon: 'neon' }; // rørene på bordet og gassen i dem (turen bruger kun 'roer')
export const STREGKODER = {
  natrium: { navn: 'Natrium', linjer: [[589.3, 1]] },
  lithium: { navn: 'Lithium', linjer: [[670.8, 1], [610.4, 0.45]] },
  kalium: { navn: 'Kalium', linjer: [[768, 0.5], [404.5, 0.4]] },
  hydrogen: { navn: 'Hydrogen', linjer: [[656.3, 1], [486.1, 0.75], [434.0, 0.5], [410.2, 0.35]] },
  helium: { navn: 'Helium', linjer: [[667.8, 0.75], [587.56, 1], [501.6, 0.6], [447.1, 0.5], [706.5, 0.35]] },
  neon: { navn: 'Neon', linjer: [[640.2, 1], [585.2, 0.9], [650.7, 0.7], [633.4, 0.6], [614.3, 0.6], [703.2, 0.5], [626.6, 0.5], [607.4, 0.5], [621.7, 0.4], [659.9, 0.4], [692.9, 0.4], [540.1, 0.35]] },
  strontium: { navn: 'Strontium', linjer: [[460.7, 0.5]], bånd: [[600, 613, 0.55], [617, 623, 0.45], [627, 635, 0.9], [640, 646, 0.8], [677, 685, 1]] },
  barium: { navn: 'Barium', linjer: [[553.5, 0.7]], bånd: [[485, 490, 0.4], [509, 515, 1], [524, 528, 0.9], [530, 533, 0.6]] },
  kobber: { navn: 'Kobber', linjer: [], bånd: [[403, 456, 0.8], [460, 530, 0.35], [535, 555, 0.6]] },
  // Udfordringerne: to stregkoder, man kun ser på kort, og de to gådefulde salte (natrium og lithium blandet, og rubidium)
  rubidium: { navn: 'Rubidium', linjer: [[780, 0.6], [420.9, 0.5]] },
  cæsium: { navn: 'Cæsium', linjer: [[455.5, 0.6], [459.3, 0.45]] },
  blandet: { navn: 'Blandet salt', linjer: [[589.3, 1], [670.8, 0.7], [610.4, 0.4]] },
  lilla: { navn: 'Ukendt salt', linjer: [[780, 0.6], [420.9, 0.5]] },
  // Et helt spektrum med mørke streger: Solens lys, og lampen bag flammen med et af de tre salte i
  solen: { navn: 'Solens lys', linjer: [], mørke: [[589.3, 0.9], [656.3, 1], [486.1, 0.9], [434.0, 0.8], [410.2, 0.75]] },
  'mørk-natrium': { navn: 'Natrium, mørk', salt: 'natrium', linjer: [], mørke: [[589.3, 1]] },
  'mørk-lithium': { navn: 'Lithium, mørk', salt: 'lithium', linjer: [], mørke: [[670.8, 1]] },
  'mørk-kalium': { navn: 'Kalium, mørk', salt: 'kalium', linjer: [], mørke: [[768, 1], [404.5, 0.35]] },
};
export const mørkKode = (salt) => (STREGKODER[`mørk-${salt}`] ? `mørk-${salt}` : null); // null: saltet giver ingen mørk streg her
// Styrken af båndene ved en bølgelængde (0-1), med bløde kanter på et par nm
const blød = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const båndStyrke = (bånd, nm) => bånd.reduce((s, [a, b, styrke]) => Math.max(s, styrke * blød(a - 2, a + 0.5, nm) * (1 - blød(b - 0.5, b + 2, nm))), 0);
// Solens kant under formørkelsen 18. august 1868 (trin 4): hydrogens fire lyse linjer og heliums gule ved 587,56 nm (He I, NIST).
// Den er 1,43 nm fra den nærmeste af natriums to. LUP er det stykke af skalaen, luppen viser (nm).
export const HELIUM_GUL = 587.56;
export const SOLKANT = [...STREGKODER.hydrogen.linjer, [HELIUM_GUL, 0.9]];
export const NATRIUM_TO = [588.995, 589.592];
export const LUP = [585.6, 591.4];
export const SOLSVAR = {
  hydrogen: 'Hydrogen: Alle fire streger passer ✓',
  natrium: 'Natrium: Tæt på den gule, men ikke samme sted',
  lithium: 'Lithium: Ingen af stregerne passer',
};
// Det, øjet ser, når farverne er blandet: flammens og rørets farve og strålen før prismet
export const FARVE = {
  natrium: lysFarve(589.3),
  lithium: lysFarve(670.8),
  kalium: [0.74, 0.5, 1], // svagt lilla: violet og dybrødt blandet
  blandet: lysFarve(589.3), // natriums gule skjuler lithiums røde (Wikipedia "Flame test")
  lilla: [0.84, 0.46, 0.96], // rubidium: "violet red" (samme kilde)
  hydrogen: [1, 0.45, 0.72], // lyserødt (Wikipedia "Gas-discharge lamp": "pink to magenta")
  helium: [1, 0.8, 0.58], // samme kilde: "white to orange"
  neon: [1, 0.42, 0.14], // "red-orange"
  strontium: [1, 0.24, 0.17], // Wikipedia "Flame test": "crimson to scarlet red"
  barium: [0.55, 1, 0.38], // "light apple green"
  kobber: [0.14, 0.82, 0.95], // med chlor: "blue-green"
  lampe: [1, 0.94, 0.84],
  solen: [1, 0.97, 0.91],
};

// Højre panel i laboratoriet: det, der står foran sprækken
export const PANEL = {
  lampe: { titel: 'Lampen', tekst: 'En glødende tråd sender alle farver ud på én gang. Tilsammen ser de hvide ud, men prismet deler dem til et helt spektrum.', tal: ['Stregkode', 'ingen, alle farver'] },
  tom: { titel: 'Flammen uden salt', tekst: 'Gasflammen er svagt blå. Hold et salt ind i den, og se, hvilke farver grundstoffet sender ud.', tal: ['Stregkode', 'mangler et salt'] },
  natrium: { titel: 'Natrium', tekst: 'Næsten alt lyset fra natrium har den samme gule farve. Du kender natrium fra køkkensalt, og farven fra de gamle, gule gadelamper.', tal: ['Stregkode', '1 gul streg'] },
  lithium: { titel: 'Lithium', tekst: 'Lithium gør flammen dybrød. I stregkoden er der en stærk rød streg og en svagere orange. Du kender lithium fra batteriet i en telefon.', tal: ['Stregkode', '2 streger'] },
  kalium: { titel: 'Kalium', tekst: 'Kalium giver en svagt lilla flamme: en violet streg og en mørkerød blandet sammen. Den røde ligger lige ved kanten af det, øjet kan se.', tal: ['Stregkode', '2 svage streger'] },
  blandet: { titel: 'Det blandede salt', tekst: 'Flammen er lige så gul som med natrium alene. Men øjet blander alle farverne sammen, og prismet skiller dem ad.', tal: ['Stregkode', '3 streger'] },
  lilla: { titel: 'Det ukendte salt', tekst: 'Kalium, rubidium og cæsium gør alle tre flammen lilla, og for øjet er forskellen svær at se. Stregerne står hvert sit sted.', tal: ['Stregkode', '2 svage streger'] },
  hydrogen: { titel: 'Hydrogen', tekst: 'Hydrogen er en gas. Den lyser lyserødt i et glasrør, når der går strøm igennem, som i et neonrør.', tal: ['Stregkode', '4 streger'] },
  helium: { titel: 'Helium', tekst: 'Helium lyser hvidligt til orange i et rør. Den gule streg er den samme, som astronomerne så ved Solens kant i 1868. Du kender helium fra balloner, der svæver.', tal: ['Stregkode', '5 streger'] },
  neon: { titel: 'Neon', tekst: 'Neon lyser rødorange og har givet neonskilte deres navn. Stregkoden har mange streger, og de fleste er orange og røde. Tilsammen giver de skiltets farve.', tal: ['Stregkode', '12 streger, og der er flere'] },
  strontium: { titel: 'Strontium', tekst: 'Strontium gør flammen rød, og det giver også den røde farve i fyrværkeri. De brede bånd kommer fra små molekyler med strontium i. Den smalle, blå streg kommer fra strontiums egne atomer.', tal: ['Stregkode', 'brede bånd og 1 streg'] },
  barium: { titel: 'Barium', tekst: 'Barium gør flammen grøn, og det giver også den grønne farve i fyrværkeri. De brede bånd kommer fra små molekyler med barium i. Den smalle streg ved siden af kommer fra bariums egne atomer.', tal: ['Stregkode', 'brede bånd og 1 streg'] },
  solen: { titel: 'Solens lys', tekst: 'Et spejl sender sollys ind gennem sprækken, og i regnbuen mangler der nogle smalle streger. Hver mørk streg er en farve, som et grundstof yderst i Solen har opsuget. Med "Sammenlign" kan man finde to af grundstofferne.', tal: ['Stregkode', '5 af mange tusinde mørke streger'] },
  'mørk-natrium': { titel: 'Lampen bag flammen', tekst: 'Lampens lys går gennem den gule flamme. Natrium opsuger netop sin egen gule farve, så der kommer en mørk streg i regnbuen. Den står samme sted som natriums gule streg.', tal: ['Stregkode', '1 mørk streg'] },
  'mørk-lithium': { titel: 'Lampen bag flammen', tekst: 'Lampens lys går gennem den røde flamme. Lithium opsuger netop sin egen røde farve, så der kommer en mørk streg i det røde. Den står samme sted som lithiums stærke, røde streg.', tal: ['Stregkode', '1 mørk streg'] },
  'mørk-kalium': { titel: 'Lampen bag flammen', tekst: 'Kalium opsuger også sine egne farver, men de ligger helt ude ved kanten af det, øjet kan se. Derfor er de mørke streger næsten umulige at få øje på.', tal: ['Stregkode', '2 næsten usynlige'] },
  kobber: { titel: 'Kobber', tekst: 'Kobber sammen med chlor gør flammen blågrøn. I fyrværkeri giver det den blå farve, som er den sværeste at lave. Båndene er meget brede og kommer fra små molekyler med kobber i.', tal: ['Stregkode', 'kun brede bånd'] },
};

// "Sammenlign": én kort sætning om to stregkoder over hinanden. Tæt på er under 3 nm
const SAMME = 0.6; // nm: så tæt ligger to streger samme sted (heliums gule er 1,4 nm fra natriums)
const passer = (linjer, mørke) => linjer.filter(([nm]) => mørke.some(([m]) => Math.abs(m - nm) < SAMME)).length;
function sammenlignMørke(a, b) {
  const [x, y] = [STREGKODER[a], STREGKODER[b]];
  if (b === 'lampe') return a === 'solen' ? 'Lampen har alle farver. I Solens lys mangler der nogle' : `Lampen alene har alle farver. Med flammen foran mangler ${x.salt}s farve`;
  if (a !== 'solen') {
    if (b === x.salt) return b === 'kalium' ? 'Stregerne ligger ved kanten, hvor øjet næsten ikke ser' : `Samme sted: Den ${b === 'natrium' ? 'gule' : 'røde'} streg er blevet mørk ✓`;
    return y.mørke ? 'To mørke streger, hver sit sted' : 'Ingen af stregerne ligger samme sted';
  }
  if (b === 'helium') return 'Helium passer ikke her. Dets streger lyser ved Solens kant';
  if (y.bånd) return `${y.navn} har brede bånd, og Solens mørke streger er smalle`;
  const stof = y.salt ?? b;
  const n = passer(y.linjer.length ? y.linjer : y.mørke ?? [], x.mørke);
  if (!n) return `Ingen af de fem mørke streger passer med ${stof}`;
  return n === 1 ? `${STREGKODER[stof].navn} passer med en af Solens mørke streger ✓` : `${STREGKODER[stof].navn}: Alle fire streger passer ✓`;
}
// Et af udfordringernes salte (g) mod en anden stregkode: Hvor mange af den andens streger står samme sted?
function sammenlignGåde(g, b) {
  const [x, y] = [STREGKODER[g], STREGKODER[b]];
  if (b === 'lampe') return 'Lampen har alle farver, saltet kun nogle af dem';
  if (y.mørke) return passer(y.mørke, x.linjer) ? 'En af de mørke streger står samme sted som en af saltets' : 'Ingen af stregerne ligger samme sted';
  if (y.bånd) return `${y.navn} har brede bånd, og saltet har kun smalle streger`;
  const n = passer(y.linjer, x.linjer);
  if (y.linjer.length === 1) return n ? `${y.navn} passer med en af saltets streger ✓` : `${y.navn}s streg passer ikke`;
  return n === y.linjer.length ? `${y.navn}: Begge streger passer ✓` : `Ingen af ${y.navn.toLowerCase()}s streger passer`;
}
export function sammenlign(a, b) {
  if (GÅDESALTE.includes(b)) [a, b] = [b, a];
  if (GÅDESALTE.includes(a)) return sammenlignGåde(a, b);
  if (STREGKODER[b]?.mørke && (b === 'solen' || !STREGKODER[a]?.mørke)) [a, b] = [b, a];
  if (STREGKODER[a]?.mørke) return sammenlignMørke(a, b);
  if (a === 'lampe' || b === 'lampe') return 'Lampen har alle farver, et grundstof kun nogle af dem';
  const [x, y] = [STREGKODER[a], STREGKODER[b]];
  if (x.bånd && y.bånd) return 'Begge har brede bånd, men mønstret er forskelligt';
  if (x.bånd || y.bånd) return `${(x.bånd ? x : y).navn} har brede bånd, ${(x.bånd ? y : x).navn.toLowerCase()} kun smalle streger`;
  let tæt = null;
  for (const [m] of x.linjer) for (const [n] of y.linjer) if (Math.abs(m - n) < 3 && (!tæt || Math.abs(m - n) < Math.abs(tæt[0] - tæt[1]))) tæt = [m, n];
  if (!tæt) return 'Ingen af stregerne ligger samme sted';
  return `To ${farveNavn(tæt[0]) === farveNavn(tæt[1]) ? { rød: 'røde', gul: 'gule', orange: 'orange', grøn: 'grønne', blå: 'blå', violet: 'violette', blågrøn: 'blågrønne' }[farveNavn(tæt[0])] : ''} streger ligger tæt, men ikke samme sted`.replace('  ', ' ');
}

// De tre udfordringer (drejebogens afsnit 5). Spørgsmålet og svarene står i "Sammenlign" øverst i scenen, og man finder svaret på bordet.
// lys: stregkoden, det handler om (kilde: hvad der stiller den frem). kort: stregkoder, man kan bladre i uden at have dem på bordet.
// navne: det, der har et navn i scenen imens. vink og såVink: én ting at gøre, før og efter man har set den. bevis: stregkoden, der lægges under, når svaret er rigtigt, og
// mærk: navnene, der så kommer på stregerne. raket: farven på den, der springer. titel og tekst står på kortet til sidst.
export const UDFORDRINGER = [
  {
    id: 'blanding', navn: 'Det blandede salt', lys: 'blandet', salt: 'blandet', navne: ['blandet', ...ALLE_SALTE],
    spørgsmål: 'Hvilke to grundstoffer er der i det blandede salt?',
    vink: 'Træk det blandede salt hen i flammen.', såVink: 'Hold nu de andre salte i flammen ét ad gangen.',
    svar: [
      { tekst: 'Natrium og lithium', rigtig: true },
      { tekst: 'Natrium og kalium', nej: 'Nej. Kaliums violette streg mangler' },
      { tekst: 'Natrium og strontium', nej: 'Nej. Strontium giver brede bånd, og her er kun smalle streger' },
    ],
    bevis: 'lithium', mærk: [[589.3, 'Natrium', 'før'], [670.8, 'Lithium', '']], raket: 'lithium',
    titel: 'Natrium og lithium', tekst: 'Natriums gule lys er så stærkt, at øjet ikke kan se lithiums røde. Prismet skiller farverne ad, og så kan lithium ikke gemme sig.',
  },
  {
    id: 'lilla', navn: 'Den lilla flamme', lys: 'lilla', salt: 'lilla', navne: ['lilla', 'kalium'], kort: ['kalium', 'cæsium', 'rubidium'],
    spørgsmål: 'Hvilket grundstof er der i det ukendte salt?',
    vink: 'Træk det ukendte salt hen i flammen.', såVink: '',
    svar: [
      { tekst: 'Kalium', under: 'kalium', nej: 'Nej. Kaliums violette streg står længere til venstre' },
      { tekst: 'Cæsium', under: 'cæsium', nej: 'Nej. Cæsium har to blå streger, og dem er der ingen af her' },
      { tekst: 'Rubidium', under: 'rubidium', rigtig: true },
    ],
    bevis: 'rubidium', mærk: [], raket: 'lilla',
    titel: 'Rubidium', tekst: 'Sådan blev rubidium opdaget i 1861: Bunsen og Kirchhoff så streger, som ingen kendte. Navnet kommer fra det latinske ord for dybrød, efter de røde streger.',
  },
  {
    id: 'sollys', navn: 'Natrium i sollyset', lys: 'solen', kilde: 'solen', navne: ['solen', ...SALTE],
    spørgsmål: 'Hvilken af Solens mørke streger er natriums?',
    vink: 'Stil spejlet med sollys foran sprækken.', såVink: 'Hold natrium i flammen, og sammenlign.',
    svar: [
      { tekst: 'Den i det blågrønne', nej: 'Nej. Dér har natrium ingen streg' },
      { tekst: 'Den i det gule', rigtig: true },
      { tekst: 'Den i det røde', nej: 'Nej. Dér har natrium ingen streg' },
    ],
    bevis: 'natrium', mærk: [[589.3, 'Natrium', '']], raket: 'natrium',
    titel: 'Der er natrium i Solen', tekst: 'Den mørke streg står præcis, hvor natrium lyser. Det så Kirchhoff i 1859, og så vidste man, at der er natrium i Solen, uden at rejse derhen.',
  },
];

// Kortene i laboratoriet (højre panel). Kilder: docs/fakta-strom-og-lys.md afsnit 7 (Comte 1835 er vores oversættelse)
export const KORT = [
  {
    id: 'lysHvordan',
    spørgsmål: 'Hvordan fandt man ud af det?',
    svar: 'I 1859 begyndte kemikeren Robert Bunsen og fysikeren Gustav Kirchhoff at se på flammer gennem et prisme, ligesom du gør. De viste, at hvert grundstof har sine egne streger, og fandt to grundstoffer, ingen kendte: cæsium og rubidium. Kirchhoff fandt også natrium i Solen. Kun 24 år før havde filosoffen Auguste Comte skrevet, at man aldrig ville finde ud af, hvad stjernerne er lavet af.',
    prøv: ['stjerneovn', 'Se Solen lave helium ›'],
  },
  {
    id: 'lysHvorfor',
    spørgsmål: 'Hvorfor har hvert grundstof sine egne streger?',
    svar: 'Elektronerne i et atom kan kun have bestemte energier, som trin på en trappe. Falder en elektron et trin ned, sender atomet lys ud, og farven passer præcis til faldet. Trinene er forskellige fra grundstof til grundstof, så farverne er det også.',
    prøv: ['trin', 'Se det ske: Dyk ind i et atom ›'],
  },
  {
    id: 'lysMørke',
    spørgsmål: 'Hvorfor er der mørke linjer i sollyset?',
    svar: 'Et atom kan også opsuge lys, og det tager netop de farver, det selv kan sende ud. Solens lys kommer nedefra og skal gennem et køligere lag gas yderst. Grundstofferne dér opsuger hver deres farver og sender dem ud igen til alle sider, så der når mindre af dem frem til os. Du kan lave det samme på bordet med lampen og en gul flamme.',
    prøv: ['bagFlammen', 'Se det ske: Lampen bag flammen ›'],
  },
  {
    id: 'lysBånd',
    spørgsmål: 'Hvorfor er fyrværkeriets streger brede?',
    svar: 'Natrium og lithium lyser som enkelte atomer, og de giver smalle streger. Strontium, barium og kobber går i den varme flamme sammen med fx chlor til små molekyler. Et molekyle kan også dreje rundt og ryste, og det giver mange ekstra energitrin. Så ligger stregerne så tæt, at de flyder sammen til brede bånd.',
  },
];

// "Elektronens trin" (js/lys/trin.js): hydrogens fire streger i væggens rækkefølge (violet til venstre) og trinet, elektronen falder fra.
// Alle fire ender på trin 2. streg: nummeret i STREGKODER.hydrogen.linjer. Bølgelængderne er NIST's (js/data/kvante-toner.js har de samme).
export const FALD = [
  { fra: 6, nm: 410.2, streg: 3, navn: 'Violet', lys: 'violet lys' },
  { fra: 5, nm: 434.0, streg: 2, navn: 'Blå', lys: 'blåt lys' },
  { fra: 4, nm: 486.1, streg: 1, navn: 'Blågrøn', lys: 'blågrønt lys' },
  { fra: 3, nm: 656.3, streg: 0, navn: 'Rød', lys: 'rødt lys' },
];
export const UV_FALD = 121.6; // nm: det sidste fald, fra trin 2 til trin 1 (Lyman-alfa, i vakuum)
export const TRIN = {
  spørg: 'Hvor kommer stregen fra? Tryk på en af hydrogens fire streger.',
  igen: 'Tryk på en streg mere.',
  ind: 'Ind i røret, hen til ét atom …',
  løft: (f) => `Strømmen løfter elektronen til trin\u00a0${f.fra}\u00a0…`,
  fald: (f) => `Fra trin ${f.fra} til trin 2: ${f.lys}`,
  uv: 'Ned til trin 1: lys, øjet ikke kan se',
  panel: {
    titel: 'Elektronens trin',
    tekst: 'Skyen er elektronen i ét hydrogenatom, og trappen viser dens energi. Når elektronen falder til trin 2, sender atomet lys ud, og et længere fald giver lys med mere energi. I røret er der så mange atomer, at alle fire streger lyser på én gang.',
  },
  færdig: {
    titel: 'Fire fald, fire farver', tekst: 'Det korteste fald giver rødt lys, og det længste giver violet. Andre grundstoffer har andre trin. Derfor har hvert grundstof sin egen stregkode.',
    toner: 'Hvorfor er der trin?',
  },
};

// ---------- "Vil du vide mere?" og "Ærligt talt" ----------
// Begge viser kun det, der hører til det, der står foran sprækken nu (id: nøglen i PANEL, eller 'trin' ved atomet i "Elektronens trin").
// Hvert afsnit er en linje HTML. De gådefulde salte røber ikke svaret på deres udfordring.
const BØLGER = {
  natrium: '589,0 og 589,6 nm', lithium: '670,8 og 610,4 nm', kalium: '766,5 og 769,9 nm og svagt 404,4 og 404,7 nm',
  hydrogen: '656,3, 486,1, 434,0 og 410,2 nm', helium: '706,5, 667,8, 587,6, 501,6 og 447,1 nm', neon: 'bl.a. 640,2, 585,2 og 540,1 nm',
  rubidium: '780,0 og 794,8 nm og svagt 420,2 og 421,6 nm', cæsium: '455,5 og 459,3 nm',
};
const nmTal = (nm) => nm.toFixed(1).replace('.', ',');
const MERE = {
  strontium: '<strong>Strontiums bånd</strong> er orange og røde og ligger fra 600 til ca. 685 nm. Den blå streg er ved 460,7 nm.',
  barium: '<strong>Bariums bånd</strong> er grønne og ligger mellem ca. 485 og 533 nm. Den smalle streg er ved 553,5 nm. Radium blev fundet i et stof, der lignede barium, men havde en streg for meget. <button class="link-knap" data-gaa="opdagelser:curie:gaaden">Stregen, ingen kendte ›</button>',
  kobber: '<strong>Kobbers bånd</strong> ligger fra 403 til 555 nm og er stærkest i det blå og violette.',
  lilla: `<strong>Det kan være</strong> kalium (${BØLGER.kalium}), rubidium (${BØLGER.rubidium}) eller cæsium (${BØLGER.cæsium}).`,
  solen: '<strong>De mørke streger i sollyset</strong> hedder Fraunhofer-linjer efter Joseph Fraunhofer, der fra 1814 fandt over 570 af dem. William Wollaston så de første i 1802, og Gustav Kirchhoff forklarede dem i 1859. Hydrogens fire bliver mørke, fordi noget af gassen i Solen er så varm, at elektronen allerede er et trin oppe. I et koldt rør med hydrogen sker det ikke.',
  'mørk-natrium': `<strong>Natriums mørke streger</strong> ligger samme sted som de lyse, ved ${BØLGER.natrium}. Gustav Kirchhoff brugte dem i 1859 til at forklare de mørke streger i sollyset.`,
  'mørk-lithium': '<strong>Lithiums mørke streg</strong> ligger ved 670,8 nm. Den orange ved 610,4 nm bliver ikke mørk: Atomerne i flammen opsuger næsten kun lys fra deres laveste energitrin, og den orange hører til et spring højere oppe.',
  'mørk-kalium': `<strong>Kaliums mørke streger</strong> ligger samme sted som de lyse, ved ${BØLGER.kalium}.`,
  trin: `<strong>Hydrogens fire fald</strong> til trin 2 giver ${[...FALD].reverse().map((f) => `${nmTal(f.nm)} nm fra trin ${f.fra}`).join(', ').replace(/, (?=[^,]*,[^,]*$)/, ' og ')}. Det sidste fald, fra trin 2 til trin 1, giver ultraviolet lys ved ${nmTal(UV_FALD)} nm. Niels Bohr fandt på reglen om trinene i 1913. <button class="link-knap" data-gaa="opdagelser:bohr">Læs Bohrs bog ›</button>`,
};
export function mereOm(id) {
  const streger = BØLGER[id] && `<strong>${STREGKODER[id].navn}s streger</strong> kaldes også spektrallinjer. De ligger ved ${BØLGER[id]}.`;
  return [
    '<strong>Bølgelængden</strong> siger, hvilken farve lyset har. Den måles i nanometer (nm), en milliontedel af en millimeter. Væggens skala går fra 380 nm (violet) til 780 nm (mørkerødt), med en lang streg for hver 50 nm.',
    MERE[id] ?? streger,
  ].filter(Boolean);
}

const FLAMMEN = ['tom', ...ALLE_SALTE, ...GÅDESALTE];
const TÆT = {
  natrium: 'Natriums to streger ligger så tæt, at de er tegnet som én.',
  kalium: 'Kaliums fire streger ligger to og to så tæt, at de er tegnet som to.',
  neon: 'Af neons mange streger er kun 12 med.',
};
const FYR = '<strong>Fyrværkeriets salte:</strong> Båndene er sat efter målinger af fyrværkeri. I en rigtig gasflamme ligger nogle af dem lidt anderledes, og kanterne er mere ujævne. Raketten er kun pynt.';
const MØRKT = '<strong>Den mørke streg</strong> er bredere og mørkere, end den er i virkeligheden. Forsøget virker kun, fordi glødetråden er meget varmere end flammen.';
const ÆRLIGT = {
  strontium: FYR, barium: FYR, kobber: FYR,
  blandet: '<strong>Det blandede salt:</strong> De svageste af stregerne er gjort stærkere, så de kan ses ved siden af den gule.',
  lilla: '<strong>Den lilla flamme:</strong> Kaliums flamme er lilla, rubidiums mere rødlig og cæsiums mere blålig, men forskellen er lille. Rubidiums ene røde streg ligger helt ude ved skalaens kant, den anden ligger udenfor, og cæsiums svage røde streger er udeladt.',
  solen: '<strong>De mørke streger:</strong> I rigtigt sollys er der mange tusinde, og nogle af dem kommer fra luften på Jorden. Her er kun natriums og hydrogens fem tegnet, og de er bredere og mørkere, end de er.',
  'mørk-natrium': MØRKT, 'mørk-lithium': MØRKT, 'mørk-kalium': MØRKT,
  helium: '<strong>Solens kant i turen:</strong> Formørkelsen i 1868 varede kun få minutter, men her venter den på dig. De røde flammer er tegnet højere og klarere, end de er. Astronomerne så stregerne gennem et spektroskop, et rør med et prisme i, og de så ikke lige mange: En så ni, en anden kun tre. Luppen strækker et lille stykke af skalaen, så man kan se forskel på de to gule farver.',
  trin: '<strong>Elektronens trin:</strong> Rigtige fald sker på under en milliontedel af et sekund. Her er de bremset, og prismet er taget væk, så man kan se glimtet nå frem. Trinenes højder passer med energien, men skyen er tegnet rund på alle trin, og den er forstørret mest, når den er lille. I røret er der langt mellem atomerne, og mange hænger sammen to og to.',
};
export function ærligtOm(id) {
  const stof = STREGKODER[id]?.salt ?? id;
  return [
    ÆRLIGT[id],
    'Et rigtigt prisme spreder farverne meget mindre, og det violette mere end det røde. Her er viften bred og skalaen jævn, så stregkoderne kan sammenlignes. Lyset er også bremset: I virkeligheden er det fremme med det samme, og man ser kun strålen, hvis der er støv eller røg i luften.',
    `Stregerne er tegnet bredere, end de er, og de svage er gjort stærkere eller udeladt.${TÆT[stof] ? ` ${TÆT[stof]}` : ''}${FLAMMEN.includes(id) ? ' Gasflammens eget svage, blå lys på væggen er heller ikke med.' : ''} En skærm kan ikke vise spektrets rene farver helt rigtigt.`,
  ].filter(Boolean);
}
