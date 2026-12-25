// Teksterne i bogen om Niels Bohr, det umulige atom (docs/drejebog-bohr.md, valgene i afsnit 16 er besvaret 23. december
// 2026). Kilderne står i docs/fakta-videnskabsfolk/bohr.md. Uden DOM, så testene i Node kan læse dem.
//
// B1 (24. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).
// B2 (24. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/bohr.js, tegningen i js/bog/bohr.js), laboratoriets
// kapitel "Faldet" og tallene bag: lysets farve ved hver afstand, faldet og de fire streger.
// B3 (24. december 2026): turens trin 3, laboratoriets kapitel "Reglerne" og de tre regler (REGLER, HOP, hopLys og lysFor).
// B4 (24. december 2026): gåden "Stjernens streger" (js/bog/bohr-gaade.js): STJERNE, ATOMER og GÅDE.
// B5 (24. december 2026): opslaget "Vennen, der sagde nej" (js/bog/bohr-ven.js): VEN.
// B6 (24. december 2026): opslaget "Svarsedlerne" (js/bog/bohr-sedler.js): SPIL. Tallene står i js/data/bell.js.
// B7 (24. december 2026): opslaget "Artiklen fra 1913" (js/bog/bohr-papirer.js): BOGEN og RINGE_1913.
// B8 (24. december 2026): "Om Bohr" (OM), det sidste opslag. Snyder turen, gåden eller spillet med noget nyt, skal OM.ærligt også rettes.
import { STREGKODER } from '../lys.js';
import { skaller } from '../grundstoffer.js';

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle opslag svarer på dette spørgsmål, og svaret er ærligt: Det vidste han ikke
  spørgsmål: 'Hvorfor falder elektronen ikke ind i kernen?',
  // Vignetten (drejebogen afsnit 4, atomTegning i js/bog.js): én kerne, én elektron og én ring. Faldet (spiralen) er turens
  // første wow, og at der er flere bestemte ringe, er turens svar. Begge dele står ikke her
  atom: {
    kerne: 'kerne',
    elektron: 'elektron',
    tekst: 'En kerne og en elektron. Kernen er tegnet alt for stor.',
    alt: 'En tegning i blæk: en lille kugle mærket kerne. Rundt om den går en smal ring set skråt fra oven, og på ringen sidder en endnu mindre kugle mærket elektron. En pil viser, at den løber rundt.',
  },
  navn: 'Niels Bohr',
  liv: '1885-1962',
  // Commons skriver "circa 1922". Nobelprisen i fysik for 1922 fik han i december 1922
  portrætTekst: 'Fotografi fra omkring 1922, det år han fik Nobelprisen.',
  portrætAlt: 'Niels Bohr som ung mand med tilbagestrøget hår, høj, hvid flip og slips. Han ser lige på os, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (drejebogen afsnit 4). Bohr fyldte 28 den 7. oktober 1913, og første del af artiklen kom i juli. Rutherfords
  // kerne er fra 1911 (Philosophical Magazine, maj). At atomet burde falde sammen, skriver Bohr selv i indledningen,
  // men det er svaret på turens første gæt, så introduktionen siger det ikke
  intro: {
    sted: 'Danmark, 1913',
    tekst: 'Niels Bohr er 27 år. To år før har Ernest Rutherford vist, at et atom har en lille, tung kerne med elektroner omkring. Men der er et problem: Efter alle kendte regler burde sådan et atom slet ikke kunne findes. Bohr kan ikke lade det ligge.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
  // Turen (B2 trin 1-2, B3 trin 3). Bagefter er opslaget et lille laboratorium
  { id: 'fortaelling', slags: 'scene', titel: 'Det umulige atom' },
  // Gåden (B4): hvem har lavet stregerne i stjernens lys? (js/bog/bohr-gaade.js, lavGåde)
  { id: 'gaaden', slags: 'scene', titel: 'Stjernens streger' },
  // Uenigheden med Einstein (B5): fotoet, de fire årstal og valget (js/bog/bohr-ven.js, lavVen)
  { id: 'vennen', slags: 'scene', titel: 'Vennen, der sagde nej' },
  // Bells spil (B6): kan en aftale på en seddel forklare lyspartiklernes svar? (js/bog/bohr-sedler.js, lavSedler)
  { id: 'sedlerne', slags: 'scene', titel: 'Svarsedlerne' },
  // Bohrs egne ord og ringe (B7) på to ark i vores egen opsætning, for artiklen er beskyttet (js/bog/bohr-papirer.js, lavArk)
  { id: 'papirerne', slags: 'sider', titel: 'Artiklen fra 1913' },
  // Hvad det betød, og hvad vi ved i dag (B8, klodsen "om" i js/bog.js)
  { id: 'om', slags: 'om', titel: 'Om Bohr' },
];

// Vejene fra "Det så du". Sætningen holder den røde tråd åben: Forklaringen kom med kvantefysikken i 1925-26 (faktafilen
// afsnit 7). Gåden er den vigtige vej (på knappen står "Bladr videre: Side 3, Stjernens streger", stilguiden B21)
export const VEJE = {
  sætning: 'Men hvorfor er der kun bestemte ringe? Det vidste Bohr ikke. Svaret kom først mere end ti år efter.',
  veje: [
    { tekst: 'Løs stjernens gåde', opslag: 'gaaden', primær: true },
    { tekst: 'Leg med reglerne', her: true },
    { tekst: 'Tag turen igen', igen: true },
  ],
};

// ---------- Tallene bag faldet (faktafilen afsnit 1, drejebogen afsnit 5) ----------
// Afstanden r er i Bohr-radier (a₀, 0,0529 nm). Efter de gamle regler har lyset den farve, omløbstiden giver: Ved a₀ er et omløb
// 1,52 · 10⁻¹⁶ s, og lyset når 45,6 nm imens. Omløbstiden vokser med r^1,5 (som planeternes, Keplers 3. lov)
export const START = 7; // her begynder elektronen: 844 nm, som ikke kan ses
export const INDERST = 1.2; // så tæt på kan man slippe den i laboratoriet
export const lysVed = (r) => 45.6 * r ** 1.5;
export const afstandVed = (nm) => (nm / 45.6) ** (2 / 3);
// Faldet efter de gamle regler: r³ aftager jævnt, så det går hurtigere og hurtigere. t går fra 0 (sluppet) til 1 (inde i kernen)
export const faldRadius = (r0, t) => r0 * Math.cbrt(Math.max(0, 1 - t));
export const FALD_TID = 5; // sekunder fra START. I et rigtigt atom ville det gå milliarder af gange hurtigere
export const faldTid = (r0) => Math.max(1.4, FALD_TID * (r0 / START) ** 1.5);
// Hydrogens fire synlige streger i nm (i luft), i den rækkefølge, de kommer
export const STREGER = [656, 486, 434, 410];

// ---------- De tre regler (B3, faktafilen afsnit 1, drejebogen afsnit 5) ----------
// Ring nummer n ligger n² Bohr-radier ude, og energien på en ring er -13,6 eV delt med afstanden. Et hop indad giver lys med
// forskellen, så bølgelængden er 91,18 nm / (1/r inde - 1/r ude). I luft er den 0,028 % kortere, og sådan er stregerne målt
export const RINGE = [1, 2, 3, 4, 5, 6];
export const ringVed = (n) => n * n;
export const hopLys = (fra, til) => 91.176 / (1 / ringVed(til) - 1 / ringVed(fra)) / 1.00028;
// De fire hop, hvis lys man kan se, i stregernes rækkefølge. De ender alle på ring 2
export const HOP = [[3, 2], [4, 2], [5, 2], [6, 2]];
// Lyset, hver regel giver: bånd er en regnbue uden huller (fra og til i nm), og streger er enkelte farver
//   alle      Elektronen må være alle steder, så den falder jævnt som i trin 1
//   en        Den bliver på én ring. Så falder den ikke, men der kommer heller ikke noget lys
//   bestemte  Kun ringene ovenfor, og hop imellem dem (Bohrs regel)
export const REGLER = ['alle', 'en', 'bestemte'];
export function lysFor(regel) {
  if (regel === 'alle') return { bånd: [lysVed(START), 0], streger: [] };
  if (regel === 'bestemte') return { bånd: null, streger: HOP.map(([fra, til]) => hopLys(fra, til)) };
  return { bånd: null, streger: [] };
}
// Passer lyset med rigtig hydrogen? Lige så mange streger på de samme steder (inden for 1 nm) og ingen regnbue
export const passer = ({ bånd, streger }) => !bånd && streger.length === STREGER.length && streger.every((nm, i) => Math.abs(nm - STREGER[i]) < 1);

// ---------- Stjernens streger (B4, faktafilen afsnit 1, drejebogen afsnit 6) ----------
// Helium, der mangler en elektron, har kun én elektron ligesom hydrogen, men kernen trækker dobbelt så hårdt, så energien er 4 gange
// så stor. Rydbergs tal for helium er 109.722 cm⁻¹ (109.737 rettet for, at kernen flytter sig lidt). Hop til ring 4 giver stregerne i
// Pickerings serie. I luft er bølgelængden 0,028 % kortere, som i hopLys
export const heliumLys = (fra, til = 4) => 1e7 / (4 * 109722 * (1 / til ** 2 - 1 / fra ** 2)) / 1.00028;
export const STJERNEHOP = [[6, 4], [7, 4], [8, 4], [9, 4], [10, 4]];
export const STJERNE = STJERNEHOP.map(([fra, til]) => heliumLys(fra, til)); // 656,0, 541,2, 485,9, 454,2 og 433,9 nm
// Stykket af lyset, gåden viser (nm). Hydrogens fjerde streg (410) og stjernens næste (420 og 410) ligger uden for
export const UDSNIT = [680, 425];
const iUdsnit = (nm) => nm < UDSNIT[0] && nm > UDSNIT[1];
// De tre atomer. Hydrogen er regnet med Bohrs regel, og heliums streger er målte (js/data/lys.js, NIST)
export const ATOMER = [
  { id: 'hydrogen', elektroner: 1, kerne: 1, streger: HOP.map(([fra, til]) => hopLys(fra, til)).filter(iUdsnit) },
  { id: 'helium', elektroner: 2, kerne: 2, streger: STREGKODER.helium.linjer.map(([nm]) => nm).filter(iUdsnit) },
  { id: 'heliumEn', elektroner: 1, kerne: 2, streger: STJERNE },
];
export const atomMed = (id) => ATOMER.find((x) => x.id === id);
// De af stjernens streger, atomet kan lave (numrene i STJERNE). Inden for 1 nm: Forskellen på 0,1-0,3 nm til hydrogen ses kun i lup
export const passerMed = (id) => STJERNE.map((_, i) => i).filter((i) => atomMed(id).streger.some((nm) => Math.abs(nm - STJERNE[i]) < 1));

// Gådens tekster. Fakta (faktafilen afsnit 1): Fleming fandt linjerne på et fotografi (logbogen 29. oktober 1896), Pickering udgav dem
// og mente i 1897, at de var hydrogens. Evans fandt i 1913 heliums streg ved 468,6 nm i rent helium. Den kommer fra det samme
// atom, men er ikke en af stjernens fem, og teksten siger derfor "en streg"
export const GÅDE = {
  forord: {
    sted: 'USA, 1896',
    tekst: 'Williamina Fleming ser på et fotografi af lyset fra en fjern stjerne. Hun finder hydrogens streger, men der står nogle flere imellem dem. Hendes chef, Edward Pickering, mener året efter, at de også kommer fra hydrogen. I 1913 regner Niels Bohr efter.',
    lille: 'Hvem har lavet de streger?',
    knap: 'Se stjernens lys',
  },
  alt: 'En stjerne på nattehimlen. Ved siden af den er et mørkt bånd med stjernens lys: fem streger fra rød til blå. Under det ligger et smallere bånd med lyset fra et atom.',
  skilte: { stjerne: 'stjernen', lys: 'Stjernens lys', træk: 'træk op', ring: 'ring' },
  linjer: {
    start: 'Træk hydrogens bånd op på stjernens bånd. Passer stregerne?',
    løstFør: 'Du har løst den før ✓',
    vink: 'Træk det helt op, så det ligger på stjernens bånd.',
    første: 'Hver anden streg passer. Men to er tilbage. Find et atom, der kan lave alle fem.',
    vinkKort: 'Slip kortet på billedet.',
    atomer: {
      hydrogen: 'Tre streger passer, men to mangler.',
      helium: 'Ingen af stregerne passer. Med begge sine elektroner har helium helt andre streger.',
      heliumEn: 'Alle fem passer. Stregerne var heliums, og Bohr fandt det ved at regne på sin regel.',
    },
  },
  strimmel: 'Læg hydrogens bånd på stjernens bånd',
  kortTitel: 'De tre atomer',
  atomer: {
    hydrogen: ['Hydrogen', '1 elektron'],
    helium: ['Helium', '2 elektroner'],
    heliumEn: ['Helium, der mangler en elektron', '1 elektron tilbage'],
  },
  // Navnet under båndet i billedet
  bånd: { hydrogen: 'hydrogen', helium: 'helium', heliumEn: 'helium, der mangler en elektron' },
  efter: [
    { titel: 'Hvorfor ligner det hydrogen?', tekst: 'Heliums kerne trækker dobbelt så hårdt. Så kommer der en ekstra streg imellem hver af hydrogens, og hver anden rammer næsten samme sted.' },
    { titel: 'Passede det?', tekst: 'I 1913 sendte E.J. Evans i Manchester strøm gennem rent helium. Han fandt en streg, som Bohrs regel gav til helium, der mangler en elektron.' },
  ],
  lup: {
    knap: 'Se den røde streg i en lup',
    tekst: 'De to streger står ikke helt samme sted.',
    spørg: 'Hvorfor ikke helt samme sted?',
    svar: 'Elektronen trækker også i kernen, så kernen rokker en lille smule. Heliums kerne er næsten fire gange så tung som hydrogens og rokker mindre. Det ændrer farven en lille bitte smule, og det kunne Bohr også regne ud.',
    skilte: ['stjernen', 'hydrogen'],
  },
  ærligt: 'I stjernens lys er de fleste af stregerne mørke. Her er de tegnet lyse, så de er nemmere at se.',
  igen: 'Prøv igen',
  videre: 'Men én var ikke tilfreds', // til opslaget efter gåden (B5)
};

// ---------- Vennen, der sagde nej (B5, drejebogen afsnit 7) ----------
// Kilderne står i docs/fakta-videnskabsfolk/bohr.md, afsnit 3, 4 og 6. Ingen citater: Brevet er omtalt, og det, de mente, er sat
// ind med vores ord. Teksterne siger ikke, at nogen af dem vandt (fælderne, afsnit 7).
export const VEN = {
  foto: {
    fil: 'billeder/biblioteket/bohr-einstein.webp', bredde: 960, højde: 880,
    alt: 'Sort-hvidt fotografi: Niels Bohr og Albert Einstein sidder tilbagelænet ved siden af hinanden. Bohr siger noget, og Einstein har den ene arm bag hovedet.',
    tekst: 'Bohr til venstre og Einstein til højre, hjemme hos deres ven Paul Ehrenfest i 1925. Han tog billedet.',
  },
  linje: 'De var venner resten af livet, og de blev aldrig enige.',
  // Første gang ordet kvantefysik står i bogen, så det forklares her (drejebogen afsnit 12)
  intro: 'Bohrs ringe var kun en begyndelse. I 1925 og 1926 fandt andre fysikere nye regler for det allermindste, som atomer og lys. De regler kaldes kvantefysik, og de passede med forsøgene. Men Einstein var ikke tilfreds.',
  vælg: 'Tryk på et årstal.',
  gruppe: 'Fire årstal og dit eget valg',
  år: [
    {
      id: '1920', navn: 'Mødet',
      tekst: 'Bohr og Einstein mødes for første gang i Berlin. Kort efter får Bohr et brev.',
      knap: 'Åbn kuverten',
      efter: 'Einstein skriver, at det er sjældent, et menneske har givet ham så stor en glæde bare ved at være der.',
      alt: 'En kuvert. Når den åbnes, kommer der et brev op af den.',
      dato: 'Berlin, 2. maj 1920',
    },
    {
      id: '1927', navn: 'Hver morgen',
      tekst: '29 forskere mødes i Bruxelles. Einstein vil vise, at man kan vide mere, end kvantefysikken tillader. Hver morgen har han et nyt eksempel. Tryk på hans tanker.',
      // Eksemplerne er dem, Bohr fortalte om i 1949: skubbet til en væg med et hul og den samme væg foran to huller
      tanker: [
        { id: 'et', knap: 'Ét hul', einstein: 'Lyset skubber lidt til væggen, når det drejer i hullet. Måler vi skubbet, ved vi, hvilken vej lyset tog.', bohr: 'Så skal væggen kunne flytte sig. Og så ved vi ikke præcist, hvor hullet er.' },
        { id: 'to', knap: 'To huller', einstein: 'Lys gennem to huller laver striber. Skubbet kan vise, hvilket hul lyset gik igennem.', bohr: 'Når væggen kan flytte sig, bliver striberne visket ud. Vi kan ikke få begge dele.' },
      ],
      navne: { einstein: 'Einsteins tanke', bohr: 'Bohrs svar' },
      lille: 'Det står ikke i de trykte referater. Vi ved det fra et brev fra Ehrenfest og fra Bohr selv.',
      alt: 'To tankebobler. Når man trykker på en af dem, ser man lys gå gennem en væg med huller og ramme en skærm. Bagefter ryster væggen.',
      skilte: { lys: 'lys', væg: 'væg', skærm: 'skærm' },
    },
    {
      id: '1930', navn: 'Kassen',
      tekst: 'Einstein finder på en kasse med et ur. På et bestemt tidspunkt slipper den én lyspartikel ud. Vejer man kassen før og efter, kender man både tiden og lysets energi helt præcist. Det kan man ikke ifølge kvantefysikken.',
      knap: 'Slip lyset ud',
      efter: 'Kassen blev lettere og hoppede. Bohr fortalte senere, at han svarede med Einsteins egen teori om tyngde: Når kassen flytter sig, går uret lidt anderledes. Så kender man ikke tiden præcist.',
      lille: 'Einstein ville nok vise noget andet, end Bohr troede. Og i virkeligheden ville hoppet være alt for lille til at se.',
      igen: 'Slip lyset ud igen',
      alt: 'En kasse med et ur hænger i en fjeder. Når lyset slipper ud, bliver kassen lettere og hopper lidt op.',
    },
    {
      id: '1935', navn: 'Spørgsmålet',
      tekst: 'Einstein og to andre skriver en artikel, og samme år svarer Bohr. De to artikler har præcis den samme overskrift. Tryk på dem.',
      overskrift: 'Can Quantum-Mechanical Description of Physical Reality Be Considered Complete?',
      ark: [
        { id: 'einstein', hvem: 'A. Einstein, B. Podolsky og N. Rosen', svar: 'Nej', tekst: 'Der må være noget mere.' },
        { id: 'bohr', hvem: 'N. Bohr', svar: 'Ja', tekst: 'Der er ikke mere at fortælle.' },
      ],
      efter: 'Overskriften spørger, om kvantefysikken fortæller det hele. Svarene står her med vores ord.',
      alt: 'To ark papir med den samme overskrift.',
    },
  ],
  // Valget har intet facit (og er derfor ikke et gæt), gemmes ikke og kan springes over. B6 bruger det til én linje
  valg: {
    fane: 'Og du?',
    tekst: 'Einstein mener, at der ligger noget bag. Det mener Bohr ikke.',
    spørg: 'Hvem holder du med?',
    svar: [
      { id: 'einstein', tekst: 'Einstein', linje: 'Du holder med Einstein. Så må nogen lede efter det, der ligger bag.' },
      { id: 'bohr', tekst: 'Bohr', linje: 'Du holder med Bohr. Så er kvantefysikken hele historien.' },
      { id: 'vedikke', tekst: 'Ved ikke', linje: 'Det er et ærligt svar. Forskerne er heller ikke enige i dag.' },
    ],
    lille: 'Der er ikke noget rigtigt svar her.',
    videre: 'Kan man afgøre det?', // til "Svarsedlerne" (B6), også uden et valg
    hvorfor: {
      spørgsmål: 'Troede Einstein ikke på kvantefysikken?',
      svar: 'Jo, han regnede med, at den gav rigtige svar. Han foreslog selv Heisenberg og Schrödinger, to af dem, der fandt reglerne, til Nobelprisen. Han mente bare ikke, at den fortalte det hele.',
      link: { tekst: 'Læs Einsteins bog ›', gaa: 'opdagelser:einstein' }, // B8
    },
  },
};

// ---------- "Svarsedlerne", Bells spil (B6, drejebogen afsnit 8, faktafilen afsnit 3, 7 og 8) ----------
// Fælderne: Ingen af de to "vandt". Forsøgene udelukker kun aftalte svar sammen med, at den ene måling ikke påvirker den anden,
// og man kan ikke sende noget med dem. I er "du og en ven"
export const SPIL = {
  // Einstein døde i 1955 og Bohr i 1962. Bells artikel er fra 1964
  forord: {
    sted: '1964',
    tekst: 'Einstein og Bohr er døde, og de blev aldrig enige. Så finder John Bell en måde at spørge naturen på. Det kan laves som en leg med to venner og en seddel.',
    lille: 'Kan I aftale jer til at vinde?',
    knap: 'Prøv legen',
  },
  svar: { ja: 'ja', nej: 'nej' },
  navne: ['cirkel', 'trekant', 'firkant'],
  scene: {
    dig: 'dig', ven: 'din ven', samme: 'samme svar', forskellige: 'hver sit svar', kilde: 'lyset laves her',
    alt1: 'To rum med en tyk mur imellem. Du sidder i det ene og din ven i det andet. Over hver af jer hænger et spørgsmål: en cirkel, en trekant eller en firkant.',
    alt2: 'De samme to rum, men mørke. Midt imellem bliver to lyspartikler lavet sammen. De flyver hver sin vej til et filter i hvert rum.',
  },
  måler: { titel: 'Samme svar', under: 'ved forskellige spørgsmål', mål: 'Kan I komme herned?', hak: { 1: '3 ud af 3', 2: '1 ud af 2', 3: '1 ud af 3', 4: '1 ud af 4', 5: '1 ud af 5', 10: '1 ud af 10' } },
  del1: {
    titel: 'Kan I aftale jer til det?',
    tekst: 'Du og en ven sidder i hver sit rum og kan ikke tale sammen. I får ét spørgsmål hver, cirkel, trekant eller firkant, og svarer ja eller nej.',
    regler: [['Samme spørgsmål?', 'Så skal I svare det samme. Hver gang!'], ['Forskellige spørgsmål?', 'Så skal I svare det samme så sjældent, I kan.']],
    gør: 'Aftal svarene først: Tryk på de tre felter på sedlen. I får den samme seddel med ind.',
    seddel: 'Jeres seddel',
    linjer: {
      regel1: 'I har den samme seddel. Så går det altid godt, når I får det samme spørgsmål.',
      prøver: 'Nu får I to forskellige spørgsmål. Det kan ske på tre måder.',
      tre: 'I svarer det samme i 3 ud af 3. Kan I komme længere ned?',
      en: 'I svarer det samme i 1 ud af 3. Kan I komme under stregen?',
      igen: 'Den seddel har I prøvet. Skift et af svarene.',
    },
    knap: 'Se alle otte sedler',
    alle: ['Der findes kun otte sedler, og ingen af dem er under stregen.', 'Der er tre spørgsmål, men kun to svar. Så to af svarene er altid ens.'],
    hvorfor: { spørgsmål: 'Hvad hvis I skifter seddel hver gang?', svar: 'Det hjælper ikke. Hver eneste seddel giver det samme svar i mindst 1 ud af 3. Så gør en blanding af sedler det også.' },
    videre: 'Spørg lyspartiklerne',
  },
  del2: {
    titel: 'Spørg lyspartiklerne',
    tekst: ['Nu tager to lyspartikler jeres plads. De bliver lavet sammen, flyver hver sin vej og får hver et tilfældigt spørgsmål.', 'Einstein mente, at der lå noget bag. Så måtte de have svarene med hjemmefra, som på en seddel.'],
    lille: 'Et spørgsmål til lys er et filter, der kan drejes på tre måder. Ja betyder, at lyspartiklen slipper igennem.',
    knap: 'Send 400 par',
    linjer: { første: 'Et par ad gangen. Hold øje med svarene.', få: 'Få par kan snyde. Den gule tåge viser, hvor usikker måleren er.', flere: 'Jo flere par, jo mindre kan tilfældet snyde.' },
    tæller: { samme: 'Samme spørgsmål', forskellige: 'Forskellige spørgsmål', par: 'par', svar: 'samme svar' },
    altid: 'altid samme svar',
  },
  slut: {
    stempel: 'Ingen seddel kan det her',
    tekst: (ens, n) => `Med to forskellige spørgsmål svarede de kun det samme i ${ens} af ${n} par. Det er omkring 1 ud af 4.`,
    navn: 'Og med det samme spørgsmål svarede de altid ens. Sådan to lyspartikler kaldes sammenfiltrede.',
    ærligt: 'Her trækker computeren svarene efter kvantefysikkens regler. De rigtige forsøg stiller filtrene lidt anderledes, men også dér klarer lyset det, ingen seddel kan.',
    videre: 'Hvad betyder det?',
    betyder: 'Svarene kan ikke være aftalt hjemmefra, hvis den ene måling ikke påvirker den anden.',
    forsøg: 'Forsøgene er lavet mange gange siden 1972, og de gav Nobelprisen i 2022.',
    // Linjen til den, man holdt med i "Vennen, der sagde nej" (holderMed). Uden et valg er der ingen linje
    holdt: {
      einstein: 'Du holdt med Einstein. Den slags forklaring, han håbede på, holder ikke. Men det var hans spørgsmål, der førte til forsøget.',
      bohr: 'Du holdt med Bohr. Kvantefysikken fik ret igen. Men forsøget viser ikke, at Bohr havde ret i, at der intet ligger bag.',
      vedikke: 'Du svarede "Ved ikke". Det gør forskerne heller ikke helt. De er stadig uenige om, hvad det betyder.',
    },
    hvorfor: { spørgsmål: 'Taler partiklerne sammen?', svar: 'Man kan ikke bruge dem til at sende en besked, for hver ven ser kun tilfældige ja og nej. Først når de mødes og sammenligner, kan de se mønsteret.\n\nI en kvantecomputer kan to qubits hænge sammen på samme måde.',
      link: { tekst: 'Se to sammenfiltrede qubits ›', gaa: 'kvante:kugle' } }, // Kvantecomputeren K3
    igen: 'Send 400 par igen',
    forfra: 'Prøv sedlerne igen',
    ord: 'Se Bohrs egne ord', // til "Artiklen fra 1913" (B7)
  },
};

// ---------- "Artiklen fra 1913" (B7, drejebogen afsnit 9, faktafilen afsnit 1, 2 og 6) ----------
// Bohrs skema over ringene i de lette atomer, grundstof 1-11 (Philosophical Magazine 26, 1913, s. 497, set som billede). Tallene står
// indefra og ud ("starting from inside", s. 487). Bohr kalder det selv et muligt skema ("possible scheme")
export const RINGE_1913 = [[1], [2], [2, 1], [2, 2], [2, 3], [2, 4], [4, 3], [4, 2, 2], [4, 4, 1], [8, 2], [8, 2, 1]];
export const passerIDag = (nr) => skaller(nr).join() === RINGE_1913[nr - 1].join();

// Artiklen er beskyttet til og med 2032 (Bohr døde i 1962), så vi viser korte citater og vores egen tegning og intet foto. Ordlyden er
// set på siderne 4, 7 og 10 i skanningen (archive.org, londonedinburg6261913lond). Oversættelserne er vores egne
export const BOGEN = {
  sprog: 'en',
  mærke: 'Vores opsætning, ikke et foto',
  intro: 'I 1913 skrev Bohr om sit atom i et engelsk tidsskrift. Siderne må ikke vises som foto før 2033, så vi har sat hans ord op selv.',
  vælg: 'Tryk på et af de tre steder.',
  stedLatin: 'Bohr skrev',
  stedDansk: 'På dansk',
  næste: 'Se hans ringe',
  sidst: 'Hvem fik så ret?', // til "Om Bohr" (B8), der svarer på det med det første spørgsmål
  sider: [
    {
      id: 'ordene', fane: 'Ordene', ark: 'citater', om: 'Tre steder i artiklen',
      titel: 'On the Constitution of Atoms and Molecules', af: 'N. Bohr, Philosophical Magazine, July 1913',
      steder: [
        {
          id: 'faldet', navn: 'Problemet', hvor: 's. 4', felter: [],
          latin: 'the electron will approach the nucleus describing orbits of smaller and smaller dimensions',
          dansk: 'elektronen vil nærme sig kernen i mindre og mindre baner',
          mere: 'Det er faldet, du så i turen. Sådan burde det gå efter de gamle regler.',
        },
        {
          id: 'modet', navn: 'Reglen', hvor: 's. 7', felter: [],
          latin: 'The second assumption is in obvious contrast to the ordinary ideas of electrodynamics, but appears to be necessary in order to account for experimental facts.',
          dansk: 'Den anden antagelse er i klar modstrid med de almindelige idéer om elektricitet og lys, men ser ud til at være nødvendig for at forklare forsøgene.',
          mere: 'En antagelse er noget, man går ud fra. Her er det, at hvert hop giver lys med én bestemt farve. Bohr vidste ikke hvorfor, og det skjulte han ikke.',
        },
        {
          id: 'stjernen', navn: 'Stjernen', hvor: 's. 10', felter: [],
          latin: 'Every second of the lines in this series is identical with a line in the Balmer series of the hydrogen spectrum',
          dansk: 'Hver anden af linjerne i denne serie er den samme som en linje i hydrogens Balmer-serie',
          mere: 'Balmer-serien er hydrogens streger fra glasrøret. Det er gåden om stjernens streger, og svaret er helium.',
        },
      ],
    },
    {
      id: 'ringene', fane: 'Ringene', ark: 'ringe', om: 'Bohr og de større atomer', steder: [],
      navne: { bohr: '1913', idag: 'I dag' }, nummer: 'nummer',
      vælg: 'Vælg et grundstof',
      ringe: ['Den inderste ring med {n} elektroner', 'Den næste ring med {n} elektroner', 'Den tredje ring med {n} elektroner'],
      find: 'Find fejlen: Tryk på den ring i Bohrs neon, der har for mange elektroner.',
      parentes: 'Tallene i parentesen er elektronerne i hver ring, indefra og ud.',
      vink: 'I den ring er der plads til 8, så 2 er ikke for mange. Prøv den anden.',
      vis: 'Vis fejlen',
      ens: 'De to tegninger er ens. Bohr ramte rigtigt.',
      fejl: 'Bohr satte {n} inderst. Der er plads til 2.',
      prøv: 'Prøv de andre. Hvor mange af de 11 ramte han rigtigt?',
      alle: 'Nu har du set alle 11. Bohr ramte de seks første. I 1922 gav han selv neon 2 inderst og 8 i den næste.',
      byg: { tekst: 'Byg neon, som vi gør i dag', gaa: 'vaerksted:10' }, // kun ved neon, når fejlen er fundet (B8)
      // Philosophical Magazine 26, s. 495: perioden på 8, og ringe med lige mange, der går sammen (2, 4 og 8). s. 497: "possible scheme"
      hvorfor: {
        spørgsmål: 'Hvorfor satte han 8 inderst?',
        svar: 'Går man 8 pladser frem blandt de lette grundstoffer, kommer der et, der ligner. Bohr mente, at to ringe med det samme antal elektroner kunne gå sammen: 2 og 2 til 4, og 4 og 4 til 8. Han var ikke sikker og kaldte det "possible", altså muligt.',
      },
      ærligt: 'Tegningen fra i dag er også forenklet. Antallene passer, men elektronerne løber ikke rundt i ringe.',
    },
  ],
};

// ---------- "Om Bohr" (B8, drejebogen afsnit 10) ----------
// Fælderne: Ingen af de to "vandt", og Bohr forklarede ikke trinene (faktafilen afsnit 7). "Artiklen fra 1913" siger allerede, at
// neon stod forkert, og turen, hvor hafnium har sit navn fra, så de to ting står ikke igen her
export const OM = {
  titel: 'Om Bohr',
  navn: 'Niels Bohr (1885-1962)',
  tal: [
    { tal: '27 år', tekst: 'da han fandt på reglen i 1913' },
    { tal: '1922', tekst: 'året for hans Nobelpris i fysik' },
  ],
  // Ordet "trin" bruges i Lys og farver og Kvantefysik, så det forklares her, hvor bogen fører derhen
  sætninger: 'Bohr sagde, at elektronen kun kan have bestemte energier, som trin på en trappe, og at lyset kommer, når den hopper. Trinene holder stadig. Ringene gør ikke: I dag ved vi, at elektronen ikke løber rundt i en bane.',
  knap: {
    tekst: 'Hvorfor er der trin?', gaa: 'kvante:toner',
    linje: 'Bohr vidste det ikke, men nu kan du se det. I Kvantefysik begynder du med en guitarstreng, for elektronen og strengen har noget til fælles.',
  },
  ekstra: {
    tekst: 'Se hoppet i 3D', gaa: 'lys:trin',
    linje: 'Tryk på en af hydrogens fire streger i Lys og farver, og dyk ind til ét atom.',
  },
  hvorfor: [
    {
      // Faktafilen afsnit 3 og 7 (SEP "Bell's Theorem")
      spørgsmål: 'Hvem fik så ret, Bohr eller Einstein?',
      svar: 'Ingen af dem fik ret i det hele. Forsøgene passer ikke med den slags forklaring, Einstein håbede på: at svarene er aftalt på forhånd, og at intet virker på afstand.\n\nMen de viser heller ikke, at Bohr havde ret i, at der intet ligger bag. Det er forskerne stadig uenige om.',
    },
    {
      // Bogens spørgsmål (FORSIDE.spørgsmål). Samme forklaring som turen "Atomets toner" (js/data/forloeb/kvante-toner.js, trin 5)
      spørgsmål: 'Hvorfor falder elektronen så ikke ind i kernen?',
      svar: 'Svaret kom med kvantefysikken i 1925 og 1926. Elektronen er også en bølge, og når kernen holder fast på den, kan bølgen kun have bestemte former. Det er trinene.\n\nJo mere bølgen bliver klemt sammen om kernen, jo mere bevægelse får elektronen, og det koster energi. På det nederste trin er energien lavest, så der er ikke noget lavere at falde ned til.',
    },
    {
      // Bohrs egen fortælling i en samtale på bånd med sønnen Aage Bohr og Léon Rosenfeld, 12. juli 1961, citeret hos Pais, "Niels Bohr's
      // Times" (1991), s. 229. Kilderne er uenige om året for besøget, så det står ikke
      spørgsmål: 'Var de uvenner?',
      svar: 'Nej. I 1961 fortalte Bohr om en gang, han hentede Einstein på banegården i København. De tog sporvognen og talte så ivrigt, at de kørte alt for langt. Så kørte de tilbage og kom for langt igen.\n\nSådan kørte de frem og tilbage mange gange. Hvad folk tænkte om dem, er en anden sag, sagde Bohr.',
    },
    {
      // Bohrs Nobelforedrag 11. december 1922, s. 41-42 (nobelprize.org): Urbain mente, at 72 var en sjælden jordart. Coster og Hevesy fandt det
      // med røntgenspektroskopi i mineraler med zirkon, og det lignede zirkonium. Navnet: Nature, 20. januar 1923.
      // Kemikerne: C.R. Bury, Journal of the American Chemical Society 43, s. 1602 (1921), "would resemble zirconium" (faktafilen afsnit 2)
      spørgsmål: 'Hvordan fandt de hafnium?',
      svar: 'En fransk kemiker, Georges Urbain, mente, at han havde fundet grundstof 72 blandt de sjældne jordarter, en gruppe metaller, der ligner hinanden meget. Det passede ikke med Bohrs nye ringe. De sagde, at det måtte ligne zirkonium. Nogle kemikere havde også gættet på det.\n\nSå Dirk Coster og George de Hevesy undersøgte mineraler med zirkonium med røntgenstråler, og dér var det. Bohr kunne fortælle om det i sit Nobelforedrag i december 1922.',
      link: { tekst: 'Se hafnium ›', gaa: 'system:72' },
    },
  ],
  nørd: {
    titel: 'Vil du vide mere?',
    linje: 'Formlen, Bells rigtige grænse og ordet København.',
    punkter: [
      // 13,6 · (1/4 - 1/9) = 1,89 eV, som er 656 nm. Balmer 1885
      'Trin nummer n i hydrogen har energien −13,6 eV delt med n² (eV, elektronvolt, er en lille enhed for energi). Hoppet fra trin 3 til 2 giver 1,9 eV, og det er den røde streg. En formel for stregernes plads fandt skolelæreren Johann Balmer allerede i 1885, men han vidste ikke, hvad der lå bag.',
      // CHSH-spillet: 3/4 mod cos²(22,5°) = 85,4 % (faktafilen afsnit 8)
      'I mange af de rigtige forsøg har filteret to stillinger på hver side og ikke tre. Så er det en lidt anden leg: Med aftalte svar kan man højst vinde 75 % af gangene, men kvantefysikken kan nå op på ca. 85 %.',
      // SEP "Bell's Theorem" og W "Bell's theorem"
      'Flere forklaringer passer med forsøgene. Med pilotbølgen har hver partikel hele tiden et bestemt sted, men så virker noget på afstand. I "mange verdener" sker alle svarene, hver i sin verden. Og nogle få forskere mener, at alt er bestemt på forhånd, også hvad vi vælger at måle.',
      // Howard 1990 (W "Bohr–Einstein debates"; BV)
      'Hvad ville Einstein med kassen i 1930? Historikeren Don Howard mener, at den handlede om det samme som artiklen fra 1935: En måling ét sted ser ud til at afgøre noget et helt andet sted.',
      // SEP "Copenhagen Interpretation"
      'Bohrs syn på kvantefysikken kaldes tit københavnerfortolkningen. Men det navn kom, så vidt vi ved, først frem i 1955 hos Werner Heisenberg, og han og Bohr var ikke enige om alt.',
    ],
  },
  ærligt: {
    titel: 'Ærligt talt',
    linje: 'Det, vi har gjort enklere eller selv har fundet på.',
    punkter: [
      'I turen begynder elektronen længere ude end i et almindeligt hydrogenatom, så du kan se farverne. Fra den normale størrelse ville lyset være usynligt hele vejen.',
      // Regnet i faktafilen afsnit 1: 1,6 · 10⁻¹¹ s fra a₀, og lyset når 4,7 mm imens
      'Faldet er meget langsommere end efter de gamle regler. Efter dem ville et almindeligt hydrogenatom være væk, før lyset nåede en halv centimeter. Elektronen når også kun nogle få omgange, og både den og kernen er tegnet alt for store.',
      'De tre regler er vores måde at vise det på. Bohr skrev dem ikke op på den måde.',
      'I tegningen tager den samme elektron alle hoppene. I et rigtigt rør er det mange atomer på én gang, og det lyser også svagt i andre farver.',
      'Hydrogen har flere streger end de fire, men næsten alle de andre er usynlige for øjet. De passer også med Bohrs regel.',
      'Stjernens streger er regnet ud og tegnet lige stærke. Stjernen har flere, og fotografiet fra 1896 viste kun de blå og violette.',
      'Kassens hop i 1930 og væggens rystelser i 1927 er tegnet alt for store.',
      'Lyspartiklerne i spillet er regnet, ikke målt, og de flyver alt for langsomt. Når det går stærkt, drejer filtrene ikke for hvert par. I rigtige forsøg er målerne heller ikke perfekte.',
      'Ringene i artiklen er tegnet lige langt fra hinanden. Det er de ikke efter Bohrs regel.',
      'Det, vi ved om diskussionerne i 1927 og 1930, kommer mest fra Bohr selv og hans venner. Turen i sporvognen er også hans egen fortælling, mange år efter.',
      'Ingen af arkene er fotos af originalerne, og oversættelserne er vores egne.',
      'Portrættet er et foto. Vi har lagt det samme filter over som de andre, så alle personerne i bogreolen ligner hinanden.',
    ],
  },
};

// ---------- Laboratoriet og skiltene i billedet ----------
export const FRI = {
  igen: 'Fortæl det igen',
  kapitler: [
    { id: 'fald', tekst: 'Faldet', linje: 'Træk elektronen hen, hvor du vil, og slip den.' },
    { id: 'regel', tekst: 'Reglerne', linje: 'Læg en regel på atomet, og se dens lys.' },
  ],
  vælg: 'Prøv et kapitel',
  // Knapperne gør det samme som at trække og slippe (også med tastaturet). Afstanden er i Bohr-radier
  slip: { navn: 'Slip elektronen', valg: [{ r: START, tekst: 'Slip langt ude' }, { r: 5, tekst: 'Slip midt imellem' }, { r: 3, tekst: 'Slip tæt på' }] },
  // At lyset begynder et andet sted, er noget, man selv finder (stilguiden C3), så ingen linje siger det
  svar: { holder: 'Slip elektronen, og hold øje med lyset.', falder: 'Elektronen falder.', faldet: 'Elektronen faldt ind i kernen. Prøv et andet sted.' },
  // De tre kort (B3, turens trin 3 og kapitlet "Reglerne"). Navnene er de samme ord som i gættet
  regler: {
    navn: 'De tre regler',
    kort: [{ id: 'alle', tekst: 'Alle steder' }, { id: 'en', tekst: 'Kun én ring' }, { id: 'bestemte', tekst: 'Bestemte ringe' }],
    // Laboratoriets linje, når reglen er prøvet. Hop til ring 1 giver ultraviolet lys (122 nm og kortere)
    linjer: {
      alle: 'Elektronen falder jævnt. Det giver en regnbue.',
      en: 'Den falder ikke, men den lyser heller ikke.',
      bestemte: 'Hop til ring 1 giver lys, man ikke kan se.',
    },
    hop: 'Se ét hop ad gangen', // gruppen med de fire knapper under båndet: "3 → 2"
    hopLinje: 'Fra ring {fra} til ring {til}: {farve} lys.',
    hopNavn: 'Hop fra ring {fra} til ring {til}',
  },
  // Skiltene i billedet (stilguiden B9)
  skilte: { elektron: 'elektron', kerne: 'kerne', lys: 'lyset fra elektronen', burde: 'Sådan burde det være', er: 'Sådan er det', usynlig: 'kan ikke ses', rør: 'hydrogen', tænd: 'tænd', før: 'før', regel: 'Reglen giver', læg: 'læg en regel her', lægKort: ['læg en', 'regel her'], mørkt: 'intet lys', passer: 'passer', passerIkke: 'passer ikke' },
  alt: 'Et atom set lige oppefra: en kerne i midten og en elektron, der løber rundt om den. Ved siden af er et bånd, hvor man kan se farven på det lys, elektronen sender ud.',
  altRør: 'Et glasrør med hydrogen. Ved siden af er to bånd med lys over hinanden: øverst en hel regnbue, og under den lyset fra røret.',
  altRegel: 'Et atom med en kerne og en elektron. Ved siden af er to bånd med lys over hinanden: øverst de fire streger fra rigtig hydrogen, og under dem det lys, den valgte regel giver.',
};
