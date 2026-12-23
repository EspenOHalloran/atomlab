// Teksterne i bogen om H.C. Ørsted, den urolige nål (docs/drejebog-oersted.md, valgene i afsnit 16 er taget af orkestratoren
// 23. december 2026). Kilderne står i docs/fakta-videnskabsfolk/oersted.md. Uden DOM, så testene i Node kan læse dem.
//
// Ø1 (23. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).
// Ø2 (23. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/oersted.js, tegningen i js/bog/oersted.js), laboratoriets
// kapitel "Tråden" og tallene bag: strømmen fra kasserne, nålens udslag og trådens temperatur.
// Ø3 (23. december 2026): trin 3-4 (tingene imellem og tråden under nålen).
import { AFSTAND, STRØM, udslag } from '../strom.js';

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle fem opslag svarer på dette spørgsmål
  spørgsmål: 'Hvorfor drejede kompasnålen?',
  // Vignetten (drejebogen afsnit 4, kompasTegning i js/bog.js): en metaltråd over et kompas, før der er strøm i den. Nålen
  // ligger langs tråden, som Ørsted lagde dem. At den drejer, er turens svar og står ikke her
  kompas: {
    nord: 'N',
    tekst: 'En metaltråd over en magnetnål. Her er der ingen strøm i tråden.',
    alt: 'En tegning i blæk: et rundt kompas set lidt fra oven. Over det er en metaltråd spændt ud mellem to små stolper. Kompasnålen ligger stille og peger samme vej som tråden. Dens røde ende er mærket N.',
  },
  navn: 'Hans Christian Ørsted',
  liv: '1777-1851',
  portrætTekst: 'Malet af C.W. Eckersberg i 1822, to år efter forsøget.',
  portrætAlt: 'Hans Christian Ørsted med kort hår, bakkenbarter og et hvidt halstørklæde. Han ser til siden, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (drejebogen afsnit 4). Kun "1820": Ørsted skriver "i vinter", og dagen er usikker. De andre, der prøvede,
  // havde ikke lukket kredsen (Experimenta s. 1: "circulo galvanico cluso, non aperto, ut frustra tentaverunt ...")
  intro: {
    sted: 'København, 1820',
    tekst: 'Hans Christian Ørsted er 42 år og professor i fysik. Han tror, at strøm og magneter hører sammen, men ingen har kunnet vise det. Andre har lagt en magnetnål ved et batteri, og der skete ingenting. Nu står han foran sine tilhørere med et lille batteri, en metaltråd og et kompas.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
  // Turen (Ø2 trin 1-2, Ø3 trin 3-4). Bagefter er opslaget et lille laboratorium
  { id: 'fortaelling', slags: 'scene', titel: 'Den urolige nål' },
];

// Vejene fra "Det så du". Resten af bogen er på vej, til Ø4 giver den næste side. her: man bliver i opslaget, som er laboratoriet
export const VEJE = {
  sætning: 'Resten af bogen er på vej.',
  veje: [
    { tekst: 'Leg med kasserne', her: true, primær: true },
    { tekst: 'Tag turen igen', igen: true },
  ],
};

// ---------- Tallene bag nålen og tråden ----------
export const KASSER = 20;
// Med minus i den nordlige ende løber den aftalte strøm mod nord, og det er − i js/data/strom.js. Hver kasse giver 1/20 af de 1,7 A,
// der giver 45° 2 cm væk (¾ tomme). Et rigtigt batteri i række giver først strøm, når alle kasser er fyldt ("Ærligt talt" i Ø6)
export const strømMed = (antal) => (-STRØM * antal) / KASSER;
// Det lille batteri i trin 1: Nålen ender 3,5° mod vest, og det første sving når ca. 5°
export const SVAG_STRØM = -0.103;
// Så meget drejer nålen med så mange kasser, i hele grader mod vest
export const gradVest = (antal) => Math.round(-udslag({ strøm: strømMed(antal) }));
// De fem ting i trin 3 (Experimenta s. 2: glas, metal, træ, vand og sten går kraften igennem). Pladen af metal er kobber: Jern
// ville ændre kraften, og det siger trinets "Kan intet stoppe den?"
export const TING = [
  { id: 'glas', navn: 'glas' },
  { id: 'træ', navn: 'træ' },
  { id: 'metal', navn: 'metal' },
  { id: 'vand', navn: 'vand' },
  { id: 'sten', navn: 'sten' },
];
// Trin 4: afstanden, der giver det rigtige vandrette felt ved nålen, når tråden er til siden (i kompassets radier) og over (1) eller
// under (-1) nålen. Feltet går som 1/r, og kun delen på tværs af linjen ned til tråden er vandret, så det bliver h/(h² + x²). Under
// nålen er h negativ, og så vender feltet. Lige ved siden af er det kun op og ned, og det kan en kompasnål ikke følge
const RADIUS = 5; // cm, kompassets
export const trådCm = (side, højde) => { const h = højde * AFSTAND, x = side * RADIUS; return Math.abs(h) < 1e-6 ? Infinity : (h * h + x * x) / h; };
// Trådens temperatur i kelvin. Den stråler det væk, strømmen giver: T⁴ følger strømmen i anden, så T følger kvadratroden. Rødt lys
// kan ses fra ca. 800 K (4 kasser), og 1.850 K er hvidgult og under platins smeltepunkt (2.041 K)
export const VARMEST = 1850;
export const SYNLIG = 798;
export const trådTemperatur = (antal) => Math.max(293, VARMEST * Math.sqrt(antal / KASSER));

// Laboratoriet efter turen: kapitlet "Tråden" (Ø2). Ø3b giver "over, under og på tværs" og kapitlerne "Ting imellem" og "Andre nåle"
export const FRI = {
  igen: 'Fortæl det igen',
  kapitler: [
    { id: 'traad', tekst: 'Tråden', linje: 'Stryg hen over kasserne for at fylde dem. Et tryk på en fyldt kasse tømmer den.' },
  ],
  knapper: { fyld: 'Fyld alle', tøm: 'Tøm alle', kreds: 'Tråden på batteriet' },
  svar: {
    åben: 'Tråden er løs. Strømmen har ingen vej rundt, og nålen peger mod nord.',
    kasser: (antal) => `${antal} af ${KASSER} kasser: Med minus mod nord drejer nålen ${gradVest(antal)}° mod vest.`,
  },
  // Skiltene i billedet (stilguiden B9)
  skilte: { nord: 'nord', syd: 'syd', øst: 'øst', vest: 'vest', minus: 'minus', plus: 'plus', batteri: 'batteri', løs: 'løs ende', over: 'over nålen', under: 'under nålen', før: 'før', tæller: (antal) => `${antal} af ${KASSER} kasser` },
  alt: 'Et bord set lige oppefra, tegnet som et gammelt kobberstik. I midten et kompas med nord opad. En metaltråd er spændt ud over nålen fra nord til syd og går til et batteri ved siden af. Den nordlige ende går til minus.',
};
