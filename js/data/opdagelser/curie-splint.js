// "Find splinten" i bogen om Marie Curie (docs/drejebog-curie.md afsnit 8, C6 25. december 2026). Teksterne (SPLINT), de tre splinter
// (SPLINTER) og rækkefølgen (nytSpil, muligt og gør) uden DOM. Geometrien er js/data/splint.js, og tegningen er js/bog/curie-splint.js.
// Kilderne står i docs/fakta-videnskabsfolk/curie.md afsnit 7: La Radiologie et la Guerre (1921), s. 35-36, 77-80, 93-97 og 118.
import { D, GANGE } from '../splint.js';

// De to steder, røret står, tegnet med flytningen gange 3
export const STEDER = [-(D * GANGE) / 2, (D * GANGE) / 2];
// De tre splinter: h er højden over pladen, x hvor på tegningen, og tyk hvor tyk armen eller benet er der (cm). Pladserne er vores
export const SPLINTER = [
  { id: 'underben', h: 5, x: -2, tyk: 11 },
  { id: 'underarm', h: 2, x: 2, tyk: 8 },
  { id: 'lår', h: 10, x: -1, tyk: 17 },
];

// ---------- Rækkefølgen ----------
// s.fase: klar → et (ét billede) → snore (to billeder) → kryds (begge snore er trukket) → fundet → et … → slut.
// Det første billede tager man selv. Ved de to næste splinter er det taget, når man kommer
export const nytSpil = () => ({ nr: 0, fase: 'klar', snore: [false, false] });
export function muligt(s) {
  switch (s.fase) {
    case 'klar': return [['tag']];
    case 'et': return [['flyt']];
    case 'snore': return [0, 1].filter((i) => !s.snore[i]).map((i) => ['snor', i]);
    case 'kryds': return [['kryds']];
    case 'fundet': return [['næste']];
    default: return [];
  }
}
export function gør(s, navn, i = 0) {
  if (!muligt(s).some(([n, k = 0]) => n === navn && k === i)) return s;
  switch (navn) {
    case 'tag': return { ...s, fase: 'et' };
    case 'flyt': return { ...s, fase: 'snore', snore: [false, false] };
    case 'snor': { const snore = s.snore.map((x, k) => x || k === i); return { ...s, snore, fase: snore.every(Boolean) ? 'kryds' : 'snore' }; }
    case 'kryds': return { ...s, fase: 'fundet' };
    default: return s.nr === SPLINTER.length - 1 ? { ...s, fase: 'slut' } : { nr: s.nr + 1, fase: 'et', snore: [false, false] }; // 'næste'
  }
}

// ---------- Teksterne ----------
export const SPLINT = {
  forord: { // ordret fra drejebogen (afsnit 8). Testen sammenligner med filen
    sted: 'Frankrig, 1914',
    tekst: 'Der er krig, og læger leder efter granatsplinter uden at kunne se dem. Marie kører røntgenapparater ud til dem. Røntgenstråler er ikke fra radium, men de går også gennem kroppen.',
    knap: 'Find splinten',
  },
  foto: {
    fil: 'billeder/biblioteket/curie-vogn.webp',
    alt: 'Et gammelt fotografi af en lys bil med en høj kasse bagpå. En mand sidder ved rattet, og to soldater står ved siden af.',
    tekst: 'En af Maries røntgenvogne. Dynamoen på trinbrættet laver strømmen.',
    kilde: 'Fra Maries bog, 1921. Source gallica.bnf.fr / Bibliothèque nationale de France',
  },
  alt: {
    spil: (navn) => `En tegning set fra siden: ${navn} ligger på en plade. Over den hænger et røntgenrør, som kan flyttes fra sted 1 til sted 2. Nederst ses pladen ovenfra med skyggerne.`,
    slut: 'Tre små tegninger ved siden af hinanden: to snore, der krydser 5, 2 og 10 cm over pladen. Jo højere krydset er, jo længere er der mellem de to skygger.',
  },
  navne: ['underbenet', 'underarmen', 'låret'],
  dele: ['Splint 1 af 3: Underbenet', 'Splint 2 af 3: Underarmen', 'Splint 3 af 3: Låret', 'Tre splinter fundet ✓'],
  note: 'Flytningen er tegnet 3 gange så stor.',
  skilte: { rør: 'røntgenrør', plade: 'pladen', film: 'Pladen set ovenfra', lyse: 'Skygger er lyse her', flyt: '10 cm', dybt: (cm) => `${cm} cm`, skygger: 'mellem skyggerne', stråler: 'strålerne er tegnet' },
  knapper: { tag: 'Tag et billede', flyt: 'Flyt røret til 2', snor: ['Træk snor 1', 'Træk snor 2'], kryds: 'Sæt krydset', næste: ['Den næste: en underarm', 'Den sidste: et lår', 'Se alle tre'] },
  klar: 'En splint af metal sidder et sted i benet. Udefra kan ingen se den. Tag et billede.',
  et: [
    'Dér er skyggen af splinten! Men hvor dybt sidder den? Det kan være hvor som helst på linjen. Træk røret hen til 2.',
    'En underarm. Igen kan man se skyggen, men ikke hvor dybt splinten sidder. Træk røret hen til 2.',
    'Et lår er tykt. Træk røret hen til 2, og se, hvor langt skyggen flytter sig.',
  ],
  snore: [
    'Skyggen flyttede sig! Træk snoren fra sted 1 til skygge 1 og snoren fra sted 2 til skygge 2.',
    'Den her gang flyttede skyggen sig næsten ikke. Træk snorene til hver sin skygge.',
    'Skyggen flyttede sig langt! Træk snorene til hver sin skygge.',
  ],
  enSnor: 'Splinten sidder et sted på den snor. Men hvor? Træk den anden.',
  kryds: 'Splinten sidder på begge snore. Tryk dér, hvor det kan passe.',
  fundet: [
    'Dér er den! 5 cm oppe fra pladen. Lægen nikker: Nu ved man, hvor dybt man skal lede.',
    'Kun 2 cm oppe fra pladen. Derfor flyttede skyggen sig så lidt. Lægen nikker igen.',
    '10 cm! Jo længere splinten er fra pladen, jo mere flytter skyggen sig.',
  ],
  vink: { rør: 'Lidt længere. Røret skal helt hen til 2.', snor: (i) => `Snor ${i + 1} skal hen til skygge ${i + 1} på pladen.`, bytte: (i) => `Den skygge kom fra det andet sted. Snor ${i + 1} skal til skygge ${i + 1}.`, kryds: 'Ikke helt. Find det ene sted, hvor begge snore går igennem.' },
  // Bagefter: linjen og de to bokse (drejebogen afsnit 8)
  slut: 'Marie fik 18 vogne i gang og uddannede ca. 150 kvinder til at bruge apparaterne. Hendes datter Irène var med.',
  bokse: [
    ['Hvor mange hjalp de?', 'Én af vognene lavede ca. 10.000 undersøgelser. Hele den franske hær lavede over en million på to år.'],
    ['Var det farligt?', 'Ja, mest for dem, der stod ved apparatet hver dag. I 1921 skrev Marie selv, at man skal bruge bly og handsker, fordi strålerne ikke kan mærkes.'],
  ],
  link: { før: 'At se fra to steder brugte Tycho også, da han ville vide, hvor langt væk en stjerne var.', tekst: 'Tychos stjerne', gaa: 'opdagelser:tycho' },
  videre: 'Læs siderne fra 1898', // C7: knappen til næste opslag
  igen: 'Forfra',
};
