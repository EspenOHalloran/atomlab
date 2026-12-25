// Gåden i bogen om Marie Curie: "Følg strålingen" (docs/drejebog-curie.md afsnit 6, C4 24. december 2026). Teksterne (GÅDE), glassene
// (TRIN), bariums streger (BARIUM) og selve jagten (nyJagt, muligt og gør) uden DOM, så Node kan prøve alle veje. Tegningen er
// js/bog/curie-gaade.js. Kilden er de to artikler fra 1898 (Comptes rendus 127, s. 175-178 og 1215-1218, faktafilen afsnit 3).
//
// Kun tallene 2,5, 400, 60 og 900 er deres. Imellem dem siger måleren kun "stærkere" og "svagere".

export const TAL = { sten: 2.5, polonium: 400, barium: 60, radium: 900 };

// Del 1: tre delinger. del er de to glas (venstre og højre), og stærk er det, man skal følge. form: 'glas' (væske), 'skål' (pulver)
// eller 'rør'. farve er stoffets egen farve: Uran er gult i vand, kobber bliver dybt blåt med ammoniak, og bismuth er et hvidt pulver.
// byt: de to glas bytter plads på tegningen og i knapperne, så det stærke ikke står til højre alle tre gange
export const TRIN = [
  { id: 'uran', form: 'glas', farve: [122, 116, 72], bund: [52, 46, 44], del: [
    { id: 'uran', form: 'glas', farve: [222, 200, 84], stærk: false },
    { id: 'moerkt', form: 'skål', farve: [58, 50, 48], stærk: true },
  ] },
  { id: 'kobber', form: 'glas', farve: [120, 176, 196], bund: [236, 232, 222], byt: true, del: [
    { id: 'kobber', form: 'glas', farve: [52, 98, 186], stærk: false },
    { id: 'hvidt', form: 'skål', farve: [236, 232, 222], stærk: true },
  ] },
  { id: 'roer', form: 'rør', farve: [112, 98, 88], del: [
    { id: 'rest', form: 'skål', farve: [132, 120, 110], stærk: false },
    { id: 'sort', form: 'skål', farve: [30, 28, 32], stærk: true },
  ] },
];
export const RADIUM_GLAS = 'uran'; // glasset på hylden, der stråler for meget: Radium blev i væsken sammen med uranet (s. 1215). Uran stråler altid, så
// at glasset stråler, er ikke nok: Det skal stråle mere, end uranet kan forklare
export const OMGANGE = 3; // de skriver "une série de fractionnements". At det er tre, er vores

// Bariums stærkeste streger i nm i luft (NIST Handbook of Basic Atomic Spectroscopic Data, slået op 24. december 2026) og styrken, vi
// tegner (0-1). Radiums streg er Demarçays tal: 3814,8 Å
export const BARIUM = [[389.18, 0.62], [413.06, 0.72], [416.6, 0.35], [428.31, 0.4], [452.49, 0.32], [455.4, 1], [489.99, 0.4], [493.41, 0.9]];
export const RADIUM_NM = 381.48;
export const UDSNIT = [372, 502]; // nm fra venstre til højre på fotografiet

// ---------- Jagten ----------
// j.fase: klar → gaffel (mål begge, og vælg) → blind (det svage glas) eller næste trin → fund (400) → navn (polonium) → hylde (find
// glasset, der stråler for meget) → fundet → rens (60 og op) → rest (900) → foto (træk barium over) → lagt (find stregen) → radium
export const nyJagt = () => ({ fase: 'klar', trin: 0, målt: [false, false], fulgt: null, hylde: [], prøvet: [], omgang: 0 });

// Alt, man kan gøre nu: [navn, nummer]. Der er altid mindst én ting, indtil radium er fundet
export function muligt(j) {
  switch (j.fase) {
    case 'klar': return [['del']];
    case 'gaffel': return j.målt.every(Boolean) ? [['følg', 0], ['følg', 1]] : [0, 1].filter((i) => !j.målt[i]).map((i) => ['mål', i]);
    case 'blind': return [['tilbage']];
    case 'fund': return [['navngiv']];
    case 'navn': return [['hylden']];
    case 'hylde': return j.hylde.map((id, i) => ['find', i]).filter(([, i]) => !j.prøvet.includes(i));
    case 'fundet': return [['tag']];
    case 'rens': return [['rens']];
    case 'rest': return [['lys']];
    case 'foto': return [['læg']];
    case 'lagt': return [['streg']];
    default: return [];
  }
}

// Den nye jagt, eller den samme, hvis det ikke kan lade sig gøre nu
export function gør(j, navn, i = 0) {
  if (!muligt(j).some(([n, k = 0]) => n === navn && k === i)) return j;
  const t = TRIN[j.trin];
  switch (navn) {
    case 'del': return { ...j, fase: 'gaffel', målt: [false, false], fulgt: null };
    case 'mål': return { ...j, målt: j.målt.map((m, k) => m || k === i) };
    case 'følg': {
      if (!t.del[i].stærk) return { ...j, fase: 'blind', fulgt: i };
      const hylde = [...j.hylde, t.del[1 - i].id];
      return j.trin === TRIN.length - 1 ? { ...j, fase: 'fund', fulgt: i, hylde } : { ...j, fase: 'klar', trin: j.trin + 1, fulgt: i, hylde };
    }
    case 'tilbage': return { ...j, fase: 'gaffel', fulgt: null };
    case 'navngiv': return { ...j, fase: 'navn' };
    case 'hylden': return { ...j, fase: 'hylde' };
    case 'find': return j.hylde[i] === RADIUM_GLAS ? { ...j, fase: 'fundet', prøvet: [...j.prøvet, i] } : { ...j, prøvet: [...j.prøvet, i] };
    case 'tag': return { ...j, fase: 'rens', omgang: 0 };
    case 'rens': return { ...j, omgang: j.omgang + 1, fase: j.omgang + 1 === OMGANGE ? 'rest' : 'rens' };
    case 'lys': return { ...j, fase: 'foto' };
    case 'læg': return { ...j, fase: 'lagt' };
    default: return { ...j, fase: 'radium' }; // 'streg'
  }
}

// ---------- Teksterne ----------
export const GÅDE = {
  forord: {
    // Marie skrev om det ukendte stof 12. april, og sidst i juni var de nået til 300 gange uran (faktafilen afsnit 3)
    sted: 'Paris, foråret 1898',
    tekst: 'Den stærkeste sten af alle er begblende, en sort, tung malm med uran i. Et sted i den gemmer det ukendte stof sig, men der er så lidt, at ingen kan se det. Pierre lægger sit eget arbejde væk for at være med. De har kun én ting at gå efter: måleren.',
    lille: 'Nu er det din tur. Det grønne skær er tegnet, for selve strålingen kan man ikke se.',
    knap: 'Begynd jagten',
  },
  alt: 'En tegning: øverst en skala med en lysplet, der løber mod venstre, når et glas stråler svagere, og mod højre, når det stråler stærkere. Under den står glassene, man deler stoffet i, og nederst er en hylde med dem, man stiller fra sig.',
  altFoto: 'Et fotografi af lyset fra stoffet som lyse streger på en mørk strimmel. Under det ligger en strimmel med stregerne fra rent barium, som kan trækkes op til den øverste.',
  dele: ['Del 1 af 3: Hvor er det henne?', 'Del 2 af 3: Det andet glas', 'Del 3 af 3: Stregen, ingen kender'],
  løstFør: 'Du har løst den før ✓',
  skilte: {
    svagere: 'svagere', stærkere: 'stærkere', før: 'som før', ingen: 'ingen stråling', stråler: 'stråler',
    hylde: 'Stillet fra', gange: (n) => `${String(n).replace('.', ',')} gange uran`, uran: 'rent uran', polonium: 'Polonium', radium: 'Radium',
    varm: 'varm ende', kølig: 'kølig ende', stof: 'Lyset fra stoffet', barium: 'Rent barium', uv: 'ultraviolet: øjet ser det ikke', blåt: 'blåt lys', tegnet: 'Strålingen er tegnet',
    før60: 'ved 60 gange uran', nu900: 'ved 900 gange uran',
  },
  // Navnene på glassene: på tegningen (skilt), i knapperne og på hylden
  glas: {
    uran: { skilt: 'Væsken', mål: 'Mål væsken', følg: 'Følg væsken', hylde: 'Mål det gule glas' },
    moerkt: { skilt: 'Det mørke', mål: 'Mål det mørke', følg: 'Følg det mørke' },
    kobber: { skilt: 'Den blå væske', mål: 'Mål det blå', følg: 'Følg det blå', hylde: 'Mål det blå glas' },
    hvidt: { skilt: 'Det hvide pulver', mål: 'Mål det hvide', følg: 'Følg det hvide' },
    rest: { skilt: 'Resten', mål: 'Mål resten', følg: 'Følg resten', hylde: 'Mål resten' },
    sort: { skilt: 'Det sorte', mål: 'Mål det sorte', følg: 'Følg det sorte' },
  },
  // Hver deling: start (linjen), knap, sker (mens det sker) og blind (hvis man følger det svage)
  trin: [
    { start: 'Stenen er opløst i syre. Den stråler 2,5 gange så stærkt som uran. Send en gas igennem, så noget falder til bunds.', knap: 'Send gassen igennem', sker: 'Gassen lugter af rådne æg. Noget mørkt falder til bunds.', blind: 'Måleren falder. Her er uranet, men det andet glas er stærkere. Gå tilbage til gaflen.' },
    { start: 'Uranet blev i det gule glas. Så det er ikke uranet, der er stærkest! Opløs det mørke, og hæld ammoniak i.', knap: 'Hæld ammoniak i', sker: 'Kobber gør væsken blå, og et hvidt pulver falder til bunds.', blind: 'Det flotteste glas, men måleren falder. Her er kun kobberet. Gå tilbage til gaflen.' },
    { start: 'Kobberet blev i det blå glas. Det stærke følger med bismuth, et tungt metal. Varm det op i et rør uden luft.', knap: 'Varm røret op', sker: 'En sort belægning sætter sig i den kølige ende.', blind: 'Måleren falder. Her er mest bismuth. Gå tilbage til gaflen.' },
  ],
  gaffel: 'Nu er der to. Mål dem begge.',
  stærkere: 'Stærkere end før! Mål også det andet.',
  svagere: 'Svagere end før. Mål også det andet.',
  vælg: 'Det ene er stærkere og det andet svagere. Hvilket vil du følge?',
  tilbage: 'Tilbage til gaflen',
  fund: '400 gange så stærkt som uran! Det ligner bismuth, men bismuth stråler ikke. Så må der være et nyt metal i!',
  fundKnap: 'Giv det et navn',
  navn: 'De kalder det polonium efter Polen, Maries hjemland. I 1898 fandtes landet ikke på kortet.',
  navnKnap: 'Se på hylden',
  hylde: 'Men et af glassene, du stillede fra dig, stråler for meget. Mål dem, og find det.',
  hyldeSvar: { kobber: 'Pletten rører sig næsten ikke. Prøv et andet.', rest: 'Næsten ingen stråling. Prøv et andet.' },
  fundet: 'Det gule glas stråler. Det gør uran altid, men her er det for stærkt! Tag uranet ud, og se, hvad der er tilbage.',
  fundetKnap: 'Tag uranet ud',
  rens: [
    'Et hvidt salt. Det ligner barium, men barium stråler ikke. Så er der noget mere i! Opløs det, og hæld sprit i.',
    'Lidt af saltet falder til bunds, og det stråler stærkere. Gør det igen med det, der faldt.',
    'Stærkere igen, men der er mindre og mindre af det. En gang til.',
    'Nu er der så lidt tilbage, at de må stoppe. Men hvad er det?',
  ],
  rensKnap: 'Hæld sprit i',
  lysKnap: 'Se lyset fra stoffet',
  foto: 'Kemikeren Demarçay får stoffet til at lyse og tager et billede. Hvert grundstof har sine egne streger. Træk barium op til det.',
  fotoKnap: 'Læg barium til',
  skæv: 'Stregerne mødes ikke endnu. Skub barium lidt til siden.',
  lagt: 'Barium passer med alle stregerne undtagen én. Tryk på den, der er alene.',
  lagtKnap: 'Vis mig',
  makker: 'Den streg går igen i barium. Find den, der er alene.',
  radium: 'Den streg passer ikke med noget stof, man kender. I december 1898 kalder de det radium efter det latinske ord for stråle.',
  ved: 'Det ved du nu',
  kerne: 'Stenen strålede for meget, fordi der gemte sig stoffer i den, som ingen kendte. Marie og Pierre Curie fandt to ved at følge strålingen.',
  efter: { titel: 'Hvorfor var stregen så vigtig?', tekst: 'Ved 60 gange uran kunne man næsten ikke se den. Ved 900 var den tydelig. Så stregen og strålingen måtte komme fra det samme stof. Fra polonium fandt Demarçay ingen ny streg, så der var de selv i tvivl.' },
  link: { gaa: 'lys', tekst: 'Lær at læse stregkoder' }, // Lys og farver
  videre: 'Men kunne nogen se det?', // til Skuret (C5)
  igen: 'Prøv igen',
};
