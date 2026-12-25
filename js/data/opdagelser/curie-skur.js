// Skuret i bogen om Marie Curie (docs/drejebog-curie.md afsnit 7, C5 24. december 2026). Teksterne (SKUR), tallet, der klatrede (TAL),
// glassene (GLAS) og rækkefølgen (nytSkur, muligt og gør) uden DOM, så Node kan prøve det hele. Tegningen er js/bog/curie-skur.js.
// Kilderne står i docs/fakta-videnskabsfolk/curie.md afsnit 4 og 8.

// Atomvægten i saltet, efterhånden som barium blev sorteret fra (Maries Nobelforedrag 1911: "138; 146; 174; 225; 226.45")
export const TAL = [138, 146, 174, 225, 226.45];
// Så mange krystaller tegnes i skålen ved hvert tal (vores tal, de skal bare blive færre)
export const KRYSTALLER = [44, 26, 14, 7, 4];
// Søjlen i det periodiske system, hvor radium hører til: under barium (nummer, tegn og navn)
export const SØJLE = [[20, 'Ca', 'Calcium'], [38, 'Sr', 'Strontium'], [56, 'Ba', 'Barium'], [88, 'Ra', 'Radium']];

// Farven på radiums lys, slået op 24. december 2026: svagt blåligt. Giesel (1899) læste ved "the bluish light" fra bariumsalt med radium,
// og Eve Curie skriver "bluish outlines". Efter nogle måneder blev lyset mere violet og svagere (afhandlingen 1904). Det grønne lys, mange
// kender, kommer fra maling med zinksulfid. Derfor er skæret her blåt, og ikke det grønne, bogen ellers tegner strålingen med.
export const RADIUMLYS = [150, 192, 255];
export const GAMMELT_LYS = [176, 158, 255];

// Glassene i skuret: x (0-1 af bredden), hylde (0 og 1 er planker på væggen, 2 er bordet), form, h (størrelse), lys (0-1) og hvornår de
// kommer frem (nr 1 først, så to mere, så resten). Tørt salt lyser stærkest. I en væske er det krystallerne på bunden, der lyser mest,
// og de gamle salte er svagere og mere violette (afhandlingen). bred: kun på et bredt billede
export const GLAS = [
  { x: 0.60, hylde: 2, form: 'skål', h: 1, lys: 1, nr: 1 },
  { x: 0.27, hylde: 1, form: 'flaske', h: 0.95, lys: 0.8, nr: 2 },
  { x: 0.83, hylde: 1, form: 'rør', h: 0.85, lys: 0.95, nr: 2 },
  { x: 0.07, hylde: 0, form: 'flaske', h: 0.8, lys: 0.4, gammel: true, bred: true },
  { x: 0.17, hylde: 0, form: 'rør', h: 0.8, lys: 0.85 },
  { x: 0.31, hylde: 0, form: 'kolbe', h: 0.9, lys: 0.6 },
  { x: 0.44, hylde: 0, form: 'flaske', h: 0.72, lys: 0.45, gammel: true, bred: true },
  { x: 0.57, hylde: 0, form: 'flaske', h: 0.88, lys: 0.7 },
  { x: 0.70, hylde: 0, form: 'skål', h: 0.75, lys: 0.8 },
  { x: 0.84, hylde: 0, form: 'kolbe', h: 0.8, lys: 0.5, gammel: true },
  { x: 0.94, hylde: 0, form: 'rør', h: 0.72, lys: 0.8, bred: true },
  { x: 0.10, hylde: 1, form: 'skål', h: 0.8, lys: 0.9 },
  { x: 0.41, hylde: 1, form: 'rør', h: 0.95, lys: 0.9, bred: true },
  { x: 0.53, hylde: 1, form: 'flaske', h: 0.8, lys: 0.65 },
  { x: 0.67, hylde: 1, form: 'skål', h: 0.7, lys: 0.75 },
  { x: 0.95, hylde: 1, form: 'flaske', h: 0.9, lys: 0.55, bred: true },
  { x: 0.08, hylde: 2, form: 'kolbe', h: 1.1, lys: 0.55 },
  { x: 0.24, hylde: 2, form: 'skål', h: 0.95, lys: 0.85 },
  { x: 0.42, hylde: 2, form: 'bæger', h: 1, lys: 0.7 },
  { x: 0.78, hylde: 2, form: 'bæger', h: 1.05, lys: 0.65 },
  { x: 0.93, hylde: 2, form: 'skål', h: 0.85, lys: 0.8 },
];

// ---------- Rækkefølgen ----------
// s.fase: læs (vognen) → glas (gruset og det lille glas) → tal (tallet klatrer) → plads (nummer 88) → lampe → mørke → fare → slut
export const nytSkur = () => ({ fase: 'læs', omgang: 0, set: [false, false, false] });

// Alt, man kan gøre nu: [navn, nummer]
export function muligt(s) {
  switch (s.fase) {
    case 'læs': return [['tip']];
    case 'glas': return [['begynd']];
    case 'tal': return [['krystal']];
    case 'plads': return [['aften']];
    case 'lampe': return [['sluk']];
    case 'mørke': return [['tænd']];
    case 'fare': return s.set.map((x, i) => ['se', i, x]).filter(([,, x]) => !x).map(([n, i]) => [n, i]);
    default: return [['sluk']]; // bagefter kan man altid slukke lampen igen
  }
}

// Det nye skur, eller det samme, hvis det ikke kan lade sig gøre nu
export function gør(s, navn, i = 0) {
  if (!muligt(s).some(([n, k = 0]) => n === navn && k === i)) return s;
  switch (navn) {
    case 'tip': return { ...s, fase: 'glas' };
    case 'begynd': return { ...s, fase: 'tal' };
    case 'krystal': return { ...s, omgang: s.omgang + 1, fase: s.omgang + 1 === TAL.length - 1 ? 'plads' : 'tal' };
    case 'aften': return { ...s, fase: 'lampe' };
    case 'sluk': return { ...s, fase: 'mørke' };
    case 'tænd': return { ...s, fase: s.set.every(Boolean) ? 'slut' : 'fare' };
    default: { // 'se'
      const set = s.set.map((x, k) => x || k === i);
      return { ...s, set, fase: set.every(Boolean) ? 'slut' : 'fare' };
    }
  }
}

// ---------- Teksterne ----------
export const SKUR = {
  forord: {
    sted: 'Et utæt skur i Paris',
    tekst: 'Ingen har set radium. Kemikerne vil have beviser: noget, man kan veje. Marie bliver ved i flere år.',
    lille: 'Vejen er lang: fra et ton sten til en lille smule salt.',
    knap: 'Begynd arbejdet',
  },
  alt: {
    læs: 'En tegning af en gård med et læs grus på en vogn, og ved siden af et lille glas.',
    tal: 'En tegning af en skål med krystaller og et stort tal, og ved siden af en søjle fra det periodiske system med calcium, strontium, barium og en tom plads, nummer 88.',
    lampe: 'En tegning af skuret om aftenen: glastag, to hylder og et bord fulde af flasker, skåle og glasrør og en tændt lampe.',
    mørke: 'Skuret i mørke. Saltet i glassene på hylderne og bordet lyser svagt og blåligt, og lyset spejler sig i en vandpyt på gulvet.',
  },
  dele: ['Del 1 af 4: Et ton sten', 'Del 2 af 4: Tallet, der klatrede', 'Del 3 af 4: Sluk lampen', 'Del 4 af 4: Det, ingen kunne mærke'],
  skilte: {
    ton: 'et ton rester fra minen', gram: 'nogle tiendedele gram', vægt: 'så tungt er et atom', hydrogen: '(hydrogen er 1)',
    omgang: 'Hver omgang står for mange hundrede', tegnet: 'Det grønne skær er tegnet', plads: 'nr. 88',
  },
  knapper: { tip: 'Tip læsset af', begynd: 'Gå ind i skuret', krystal: 'Krystallisér igen', aften: 'Vent til aften', sluk: 'Sluk lampen', tænd: 'Tænd lampen', slukIgen: 'Sluk lampen igen' },
  læs: 'Uranet er taget ud på minen. Resten er affald, og det må de få. Læg mærke til, hvor meget der kommer.',
  tipper: 'Et helt ton …',
  glas: 'Og så meget radium er der i det: nogle tiendedele gram. Det grove arbejde med de mange ton blev gjort på en fabrik. Resten gjorde Marie her.',
  tal: [
    '138 er barium. Men det her salt stråler. Opløs det i varmt vand, lad det køle af, og se, hvad krystallerne vejer.',
    'Hver gang er der lidt mere af noget tungere. Vandet med barium hælder Marie fra.',
    '174. Krystallerne bliver færre og færre, og det tunge samler sig i dem.',
    '225! Nu er der næsten ikke mere barium tilbage. En gang til.',
    'Tallet står næsten stille. Det er beviset. Et nyt grundstof har sin egen vægt og sin egen plads.',
  ],
  lampe: 'De har ingen skabe. Så glassene står på hylderne og bordene. En aften går Marie og Pierre tilbage til skuret.',
  slukker: 'Det regner på glastaget. Vent lidt, til øjnene har vænnet sig til mørket …',
  første: 'Dér! Kan du se det første glas? Bliv ved med at kigge …',
  mørke: 'Saltet lyser af sig selv! Marie skrev i 1908 om "de svagt lysende omrids af det, vi havde arbejdet med". Før hånden hen foran dem.',
  // Del 4: ordret fra drejebogen (afsnit 7). Testen sammenligner med filen
  fare: {
    lys: 'Lyset var smukt. Men strålingen kan man ikke mærke.',
    start: 'Tryk på det, de vidste.',
    videre: 'Tryk på det næste.',
    før: 'Det vidste de',
    nu: 'Det ved vi nu',
    par: [
      ['Pierre bandt radium på armen i ti timer. Det gjorde næsten ikke ondt, men gav et sår, der tog måneder om at hele', 'Strålingen ødelægger cellerne indefra. Man mærker det først bagefter'],
      ['Fingrene blev hårde og ømme. Radium skulle gemmes i bly', 'Også små mængder kan skade, når man får dem hver dag i mange år'],
      ['De var trætte og syge. Lægerne gav det kolde skur skylden', 'Strålingen kan godt have været en del af grunden'],
    ],
    slut: 'De var ikke dumme. Ingen i verden vidste det endnu, og noget af det, vi ved i dag, ved vi på grund af dem.',
  },
  videre: 'Så kom krigen', // vejen til "Find splinten" (C6)
  igen: 'Forfra',
};
