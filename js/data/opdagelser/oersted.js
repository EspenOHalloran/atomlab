// Teksterne i bogen om H.C. Ørsted, den urolige nål (docs/drejebog-oersted.md, valgene i afsnit 16 er taget af orkestratoren
// 23. december 2026). Kilderne står i docs/fakta-videnskabsfolk/oersted.md. Uden DOM, så testene i Node kan læse dem.
//
// Ø1 (23. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).
// Ø2 (23. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/oersted.js, tegningen i js/bog/oersted.js), laboratoriets
// kapitel "Tråden" og tallene bag: strømmen fra kasserne, nålens udslag og trådens temperatur.
// Ø3 (23. december 2026): trin 3-4 (tingene imellem og tråden under nålen).
// Ø3b (23. december 2026): laboratoriets tre kapitler (tråden fire steder, jernpladen og nåle af messing og glas).
// Ø4 (23. december 2026): gåden "Fire svar" (SVAR, FORMER og GÅDE, tegningen i js/bog/oersted-gaade.js) og bogens kernesætning.
import { AFSTAND, STRØM, ringRetning, udslag } from '../strom.js';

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
  // Gåden (Ø4): hvilken form har kraften? (js/bog/oersted-gaade.js, lavGåde)
  { id: 'gaaden', slags: 'scene', titel: 'Fire svar' },
];

// Vejene fra "Det så du". Gåden er den vigtige vej. her: man bliver i opslaget, som er laboratoriet. Siderne fra 1820 (Ø5) og
// "Om Ørsted" (Ø6) er på vej
export const VEJE = {
  sætning: 'Men hvilken form har kraften? Find den selv. Siderne fra 1820 og "Om Ørsted" er på vej.',
  veje: [
    { tekst: 'Find formen', opslag: 'gaaden', primær: true },
    { tekst: 'Leg med tråden og nålen', her: true },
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
export const gradVest = (antal, cm) => Math.round(-udslag({ strøm: strømMed(antal), cm }));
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

// Laboratoriet (Ø3b). Trådens fire pladser i kapitlet "Tråden": side i kompassets radier, drejet i grader (feltVedNål). På tværs er
// minus mod øst (90°): Så peger trådens kraft samme vej som Jordens, og nålen står stille. Med minus mod vest ville de to næsten ophæve
// hinanden (0,2 µT tilbage), og den vej er derfor ikke med. Ingen tekst nævner, at nålen står stille (stilguiden C3)
export const PLADSER = {
  over: { side: 0, under: false, drejet: 0 },
  under: { side: 0, under: true, drejet: 0 },
  siden: { side: 0.5, under: false, drejet: 0 },
  tvaers: { side: 0, under: false, drejet: 90 },
};
// "Ting imellem": de fem fra trin 3 (metallet hedder kobber her, så det ikke forveksles med jern) og en plade af jern
export const LAB_TING = [...TING.map((x) => (x.id === 'metal' ? { ...x, navn: 'kobber' } : x)), { id: 'jern', navn: 'jern' }];
// Jern bliver selv magnetisk og leder kraften en anden vej. Hvor nålen ender, afhænger af pladen og kan ikke regnes ud her, så
// retningen er valgt og skifter, hver gang pladen lægges ind. Den er aldrig nord eller de 45°, og intet sted står der et gradtal.
// nr: hvilken gang, tid: sekunder siden (nålen er urolig de første sekunder)
export const JERN_PEGER = [35, -95, 75];
export const JERN_URO = 8;
export function jernFelt(nr, tid = Infinity) {
  const uro = tid < JERN_URO ? 50 * Math.exp(-tid / 2) * Math.sin(tid * 4) : 0;
  const v = ((JERN_PEGER[nr % JERN_PEGER.length] + uro) * Math.PI) / 180;
  return { nord: 26 * Math.cos(v), øst: 26 * Math.sin(v) };
}
// "Andre nåle" (Experimenta s. 3: messing, glas og lak "in quiete manent"). Kun en magnet mærker tråden og Jorden
export const NÅLE = [
  { id: 'magnet', navn: 'magnet', magnetisk: true },
  { id: 'messing', navn: 'messing', magnetisk: false },
  { id: 'glas', navn: 'glas', magnetisk: false },
];

const kasserSvar = {
  over: (antal) => `Med minus mod nord drejer nålen ${gradVest(antal)}° mod vest.`,
  under: (antal) => `Med minus mod nord og tråden under nålen drejer den ${gradVest(antal)}° mod øst.`,
  siden: (antal) => `Med minus mod nord og tråden til siden drejer nålen ${gradVest(antal, trådCm(PLADSER.siden.side, 1))}° mod vest.`,
  tvaers: () => 'Tråden ligger på tværs af nålen, med minus mod øst.',
};
export const FRI = {
  igen: 'Fortæl det igen',
  kapitler: [
    { id: 'traad', tekst: 'Tråden', linje: 'Stryg hen over kasserne for at fylde dem, og flyt tråden med knapperne.' },
    { id: 'imellem', tekst: 'Ting imellem', linje: 'Træk tingene ind mellem tråden og nålen. Prøv også jern.' },
    { id: 'naale', tekst: 'Andre nåle', linje: 'Vælg en nål, og drej den med fingeren.' },
  ],
  vælg: 'Prøv et kapitel',
  pladser: { navn: 'Trådens plads', valg: [{ id: 'over', tekst: 'Over' }, { id: 'under', tekst: 'Under' }, { id: 'siden', tekst: 'Til siden' }, { id: 'tvaers', tekst: 'På tværs' }] },
  nåle: { navn: 'Nålen', valg: [{ id: 'magnet', tekst: 'Magnet' }, { id: 'messing', tekst: 'Messing' }, { id: 'glas', tekst: 'Glas' }] },
  knapper: { fyld: 'Fyld alle', tøm: 'Tøm alle', kreds: 'Tråden på batteriet', jern: 'Jernplade', ryd: 'Tag alt væk', strøm: 'Strøm' },
  svar: {
    åben: 'Tråden er løs. Strømmen har ingen vej rundt, og nålen peger mod nord.',
    kasser: (antal, plads = 'over') => `${antal} af ${KASSER} kasser: ${kasserSvar[plads](antal)}`,
    ting: `Nålen bliver stående. Med minus mod nord er det stadig ${gradVest(KASSER)}° mod vest.`,
    jern: 'Jern bliver selv magnetisk. Nålen bliver urolig og peger ikke, som den plejer. Hvor den ender, afhænger af pladen.',
    nåle: {
      magnet: (til) => (til ? `Magnetnålen drejer ${gradVest(KASSER)}° mod vest, når minus er mod nord. Drej den, og slip.` : 'Uden strøm peger magnetnålen mod nord. Drej den, og slip.'),
      messing: () => 'Messing er ikke magnetisk. Nålen bliver liggende, som du lægger den, med og uden strøm.',
      glas: () => 'Glas er ikke magnetisk. Nålen bliver liggende, som du lægger den, med og uden strøm.',
    },
  },
  // Skiltene i billedet (stilguiden B9)
  skilte: { nord: 'nord', syd: 'syd', øst: 'øst', vest: 'vest', minus: 'minus', plus: 'plus', batteri: 'batteri', løs: 'løs ende', over: 'over nålen', under: 'under nålen', før: 'før', tæller: (antal) => `${antal} af ${KASSER} kasser` },
  alt: 'Et bord set lige oppefra, tegnet som et gammelt kobberstik. Et stort kompas med nord opad og en metaltråd fra et batteri, der er spændt ud ved kompassets nål.',
};

// ---------- Gåden "Fire svar" (Ø4, drejebogen afsnit 6) ----------
// Bogens kernesætning (drejebogen afsnit 1), forsigtig med vilje: Ørsted skriver, at ringen "synes at være" den betingelse, der skal
// til (s. 4). Den vises først, når gåden er løst, og står alene, så "Det ved jeg nu" kan samle den op, når den bliver lavet
export const KERNESÆTNING = 'Ørsted kunne ikke se magnetismen. Men han flyttede ledningen rundt om en nål, og svarene passede med, at den går i ring om ledningen.';

// De fire retninger set langs tråden mod nord: y er op, og z er mod øst (til højre), som i ringRetning. Et tryk går én frem
export const RETNINGER = [
  { id: 'op', y: 1, z: 0 },
  { id: 'højre', y: 0, z: 1 },
  { id: 'ned', y: -1, z: 0 },
  { id: 'venstre', y: 0, z: -1 },
];
export const retningMed = (id) => RETNINGER.find((r) => r.id === id);
// Ørsteds fire svar (Experimenta s. 2-3, vores oversættelse, forkortet), med minus i den nordlige, fjerne ende. y og z er stedet, hvor
// nålen er, set fra tråden: "Tråden er på vestsiden" betyder, at nålen er øst for den. pil er facit fra hans tekst. Testen holder det
// op mod ringRetning
export const SVAR = [
  { id: 'under', y: -1, z: 0, pil: 'venstre', kort: ['Nålen er under tråden:', 'Den går mod vest.'], rigtig: 'Under tråden går den mod vest.', vink: 'Her er nålen under tråden. Den går mod vest, og vest er til venstre.' },
  { id: 'over', y: 1, z: 0, pil: 'højre', kort: ['Nålen er over tråden:', 'Den går mod øst.'], rigtig: 'Over tråden går den mod øst.', vink: 'Her er nålen over tråden. Den går mod øst, og øst er til højre.' },
  { id: 'øst', y: 0, z: 1, pil: 'ned', kort: ['Tråden er på vestsiden af nålen:', 'Den røde ende bliver trykket ned.'], rigtig: 'Øst for tråden bliver den røde ende trykket ned.', vink: 'Her er tråden på vestsiden af nålen. Læs det kort, hvor der står vestsiden.' },
  { id: 'vest', y: 0, z: -1, pil: 'op', kort: ['Tråden er på østsiden af nålen:', 'Den røde ende bliver løftet.'], rigtig: 'Vest for tråden bliver den røde ende løftet.', vink: 'Her er tråden på østsiden af nålen. Læs det kort, hvor der står østsiden.' },
];
// De tre former: hvilken vej linjen går ved et sted. Rundt er feltet om tråden (js/data/strom.js) med samme strøm som i turen
export const FORMER = [
  { id: 'ind', retning: (y, z) => { const r = Math.hypot(y, z); return { y: -y / r, z: -z / r }; } },
  { id: 'samme', retning: () => ({ y: 0, z: 1 }) },
  { id: 'rundt', retning: (y, z) => ringRetning(y, z, strømMed(KASSER)) },
];
// De af de fire pile, der peger samme vej som linjen
export const passer = (form) => SVAR.filter((s) => { const p = retningMed(s.pil), f = FORMER.find((x) => x.id === form).retning(s.y, s.z); return p.y * f.y + p.z * f.z > 0.99; }).map((s) => s.id);

export const GÅDE = {
  forord: {
    sted: 'København, juli 1820',
    tekst: 'Ørsted har prøvet igen og igen, mens hans venner så på. Han har fire svar fra nålen, men de ligner et rod. Hvilken form har kraften?',
    lille: 'Nu er det din tur.',
    knap: 'Se de fire svar',
  },
  alt: 'En glødende tråd og fire magnetnåle: en over tråden, en under, en mod øst og en mod vest. Man ser lige ind langs tråden, så den er en prik i midten, og øst er til højre.',
  skilte: { oppe: 'Set lige oppefra', langs: 'Set langs tråden, mod nord', nord: 'nord', syd: 'syd', øst: 'øst', vest: 'vest', tråd: 'tråden', minus: 'minus er længst væk', minusOppe: 'minus', træk: 'Træk i billedet for at dreje det' },
  // Linjen under tegningen. drejer: mens billedet drejer. Nålen er vist fire steder på samme tid, og det siges her
  linjer: {
    drejer: 'Her er nålen fire steder på samme tid. Nu drejer vi billedet, så du ser lige ind langs tråden.',
    start: 'Læs et kort. Tryk så på nålen samme sted, til den røde ende peger, som Ørsted skrev.',
    løstFør: 'Du har løst den før ✓',
    antal: (n) => `${n}\u00a0af\u00a04.`,
    alle: 'Alle fire nåle sidder rigtigt. Hvilken form passer med dem alle? Prøv en form.',
    // Svarene på formerne: Pilene viser det, og linjen siger det uden "forkert" (stilguiden B5)
    former: {
      ind: 'Ingen af dem passer. Alle fire nåle stritter på tværs af stregerne, så tråden trækker dem ikke bare ind til sig.',
      samme: 'Kun nålen over tråden passer. De tre andre peger en anden vej.',
      rundt: 'Alle fire passer. Kraften går i ring om tråden, og Ørsted fandt det uden at se den.',
    },
  },
  kortTitel: 'Ørsteds fire svar',
  nål: { navn: (sted, vej) => `Nålen ${sted}. ${vej}`, sted: { under: 'under tråden', over: 'over tråden', øst: 'øst for tråden', vest: 'vest for tråden' }, vej: { op: 'Den røde ende peger op.', højre: 'Den røde ende peger mod øst, til højre.', ned: 'Den røde ende peger ned.', venstre: 'Den røde ende peger mod vest, til venstre.', ingen: 'Den er ikke drejet endnu.' }, rigtig: 'Den sidder rigtigt.' },
  former: { ind: 'Lige ind mod tråden', samme: 'Den samme vej overalt', rundt: 'Rundt om tråden' },
  oppefra: 'Set oppefra',
  // Bagefter: hvorfor nålen drejede hver sin vej i turen (Experimenta s. 4: "hæc enim gyri est natura, ut motus in partibus oppositis
  // oppositam habeant directionem"), og kernesætningen
  efter: { titel: 'Hvorfor drejede nålen hver sin vej?', tekst: 'På to modsatte sider af en ring går det hver sin vej. Derfor drejede nålen mod vest under tråden og mod øst over den.' },
  ved: 'Det ved du nu',
  påVej: 'Ørsteds egne fire sider fra 1820 er på vej.',
  igen: 'Prøv igen',
};
