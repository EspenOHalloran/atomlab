// Teksterne i bogen om H.C. Ørsted, den urolige nål (docs/drejebog-oersted.md, valgene i afsnit 16 er taget af orkestratoren
// 23. december 2026). Kilderne står i docs/fakta-videnskabsfolk/oersted.md. Uden DOM, så testene i Node kan læse dem.
//
// Ø1 (23. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).
// Ø2 (23. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/oersted.js, tegningen i js/bog/oersted.js), laboratoriets
// kapitel "Tråden" og tallene bag: strømmen fra kasserne, nålens udslag og trådens temperatur.
// Ø3 (23. december 2026): trin 3-4 (tingene imellem og tråden under nålen).
// Ø3b (23. december 2026): laboratoriets tre kapitler (tråden fire steder, jernpladen og nåle af messing og glas).
// Ø4 (23. december 2026): gåden "Fire svar" (SVAR, FORMER og GÅDE, tegningen i js/bog/oersted-gaade.js) og bogens kernesætning.
// Ø5 (23. december 2026): de fire sider fra 1820 (BOGEN).
// Ø6 (23. december 2026): "Om Ørsted" (OM). Bogen er hel.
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
  // Bogen selv (Ø5): hele skriftet med ni glødende steder
  { id: 'bogen', slags: 'sider', titel: 'De fire sider fra 1820' },
  { id: 'om', slags: 'om', titel: 'Om Ørsted' },
];

// Vejene fra "Det så du". Gåden er den vigtige vej. her: man bliver i opslaget, som er laboratoriet
export const VEJE = {
  sætning: 'Men hvilken form har kraften? Find den selv.',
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
    tekst: 'Ørsted har prøvet igen og igen, tit helt alene. Bagefter viste han det for en lille flok lærde. Han har fire svar fra nålen, men de ligner et rod. Hvilken form har kraften?',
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
  videre: 'Se det i bogen fra 1820',
  igen: 'Prøv igen',
};

// ---------- Bogen selv (Ø5, drejebogen afsnit 7) ----------
// Hele skriftet: fire sider med ni glødende steder. felter er i % af siden og målt på de klippede billeder (lav_bogsider.py oersted).
// Laves udsnittet om, skal de måles igen. Latinen er læst på siderne, og kontrollen står i docs/fakta-videnskabsfolk/oersted-tekster.md.
// hentVedTryk: På LAV_KVALITET hentes de andre sider først, når man trykker på fanen (drejebogen afsnit 7)
export const BOGEN = {
  titel: 'De fire sider fra 1820',
  intro: 'Hele skriftet er kun fire sider. Ørsted skrev det på latin, så forskere i hele Europa kunne læse det. Her er det hele.',
  næste: 'Næste side',
  sidst: 'Men var det et tilfælde?',
  vælg: 'Tryk på et sted, der lyser. Så kommer Ørsteds tekst og vores oversættelse.',
  stedLatin: 'Latin',
  stedDansk: 'På dansk',
  sprog: 'la',
  hentVedTryk: true,
  sider: [
    {
      id: 's1', fane: 'Midt i timen', fil: 'billeder/biblioteket/oersted-s1.webp', b: 1000, h: 1375,
      alt: 'Side 1: øverst titlen på latin med store bogstaver, Experimenta circa effectum conflictus electrici in acum magneticam. Under den tre afsnit med tæt, trykt tekst.',
      om: 'Først fortæller Ørsted, hvordan det begyndte, hvem der så på, og hvordan batteriet var bygget.',
      steder: [
        {
          id: 'timer', navn: 'De første forsøg', felter: [[3.2, 26, 93.1, 3.3], [3.2, 29.1, 87, 2.5]],
          latin: 'Prima experimenta circa rem, quam illustrare aggredior, in scholis de Electricitate, Galvanismo et Magnetismo proxime-superiori hieme a me habitis instituta sunt.',
          dansk: 'De første forsøg med det, jeg vil fortælle om, lavede jeg i vinter i mine timer om elektricitet, galvanisme og magnetisme. (Galvanisme var ordet for strømmen fra et batteri.)',
        },
        {
          id: 'kredsen', navn: 'Kun når kredsen er lukket', felter: [[42, 31.9, 54.5, 2.4], [3.1, 34.3, 93.4, 2.3], [3.2, 36.7, 45.1, 2.3]],
          latin: 'acum magneticam ope apparatus galvanici e situ moveri; idque circulo galvanico cluso, non aperto, ut frustra tentaverunt aliquot abhinc annis physici quidam celeberrimi.',
          dansk: '… at et batteri kan flytte en magnetnål, men kun når kredsen er lukket, ikke når den er åben, som nogle meget berømte fysikere forgæves prøvede for nogle år siden.',
        },
        {
          id: 'kasser', navn: 'De tyve kasser', felter: [[11.5, 75.6, 85.5, 2.2], [3.9, 77.7, 17.3, 2.7], [27.2, 92.4, 69.8, 2.8], [4.2, 95.1, 31.8, 2.3]],
          latin: 'Apparatus galvanicus … constat viginti receptaculis cupreis rectangularibus … Etiam apparatus minores adhiberi possunt, si modo filum metallicum candefacere valeant.',
          dansk: 'Batteriet består af tyve firkantede kasser af kobber … Man kan også bruge mindre batterier, bare de kan få en metaltråd til at gløde.',
        },
      ],
    },
    {
      id: 's2', fane: 'Glas, træ og sten', fil: 'billeder/biblioteket/oersted-s2.webp', b: 1000, h: 1375,
      alt: 'Side 2: tæt, trykt latin i seks afsnit. En fold i papiret går tværs over siden.',
      om: 'Her er forsøgene fra turen: tråden over nålen, tingene imellem og til sidst tråden under nålen.',
      steder: [
        {
          id: 'vinkel', navn: '45 grader', felter: [[11.3, 27.1, 85.6, 2.2], [3.5, 29.6, 39.3, 2.1]],
          latin: 'Si distantia fili conjungentis ab acu magnetica ¾ pollices non excedit, declinatio acus angulum circiter 45° efficit.',
          dansk: 'Er tråden højst ¾ tomme fra magnetnålen, drejer nålen ca. 45°. (¾ tomme er ca. 2 cm.)',
        },
        {
          id: 'traekker', navn: 'Tråden trækker ikke', felter: [[19.3, 39.3, 51.7, 2.3]],
          latin: 'itaque effectus attractioni minime tribui potest',
          dansk: 'Derfor kan det slet ikke være tiltrækning. (Han havde flyttet tråden lidt mod øst og lidt mod vest, og nålen drejede stadig den samme vej.)',
        },
        {
          id: 'igennem', navn: 'Gennem glas, træ og sten', felter: [[11, 61, 85.5, 2.5], [3.2, 63.5, 80.5, 2.6], [66.1, 65.9, 30.6, 2.3], [3.3, 68.4, 74.9, 2.3]],
          latin: 'Effectus fili conjungentis in acum magneticam per vitrum, per metalla, per lignum, per aquam, per resinam, per vasa figlina, per lapides transeunt … nec tabulis ex vitro, metallo et ligno simul interjectis evanescunt, imo vix decrescere videntur.',
          dansk: 'Trådens virkning på magnetnålen går gennem glas, metal, træ, vand, harpiks, lerkar og sten … Den forsvinder heller ikke, når plader af glas, metal og træ ligger der på samme tid. Den ser næsten ikke ud til at blive svagere.',
        },
      ],
    },
    {
      id: 's3', fane: 'Reglen', fil: 'billeder/biblioteket/oersted-s3.webp', b: 1000, h: 1375,
      alt: 'Side 3: tæt, trykt latin i ni afsnit.',
      om: 'Reglen står øverst. Resten er alle de andre måder, Ørsted lagde tråden på, og nåle af messing, glas og lak.',
      steder: [
        {
          id: 'reglen', navn: 'Over mod vest, under mod øst', felter: [[76.3, 5.7, 20.2, 2.3], [3.4, 8.1, 80.8, 2.2]],
          latin: 'Polus super quem intrat electricitas negativa ad occidentem, infra quem ad orientem vertitur.',
          dansk: 'Den pol, som den negative elektricitet løber ind over, drejer mod vest. Løber den ind under polen, drejer den mod øst. (Den negative elektricitet kommer fra minus. I turen sad minus mod nord, så dér er det nålens røde ende.)',
        },
      ],
    },
    {
      id: 's4', fane: 'Ringen', fil: 'billeder/biblioteket/oersted-s4.webp', b: 1000, h: 1375,
      alt: 'Side 4: latin i fire afsnit. Nederst datoen 21de Julii 1820, navnet Johannis Christianus Örsted i kursiv og trykkeriets navn.',
      om: 'Til sidst skriver han, hvad han mener, der sker. Det er ringen fra gåden.',
      steder: [
        {
          id: 'ringen', navn: 'Rundt i ring', felter: [[11.1, 18, 78.3, 2.5], [31.4, 25.4, 65.1, 2.5], [3.5, 27.9, 35.8, 2.4]],
          latin: 'Similiter ex observatis colligere licet, hunc conflictum gyros peragere … hæc enim gyri est natura, ut motus in partibus oppositis oppositam habeant directionem.',
          dansk: 'På samme måde kan man slutte af det, vi har set, at den går rundt i ring … For sådan er en ring: På de to modsatte sider går bevægelsen hver sin vej.',
          gaa: 'strom:felt', knap: 'Se ringen i 3D',
        },
        {
          id: 'datoen', navn: 'Datoen og navnet', felter: [[11.5, 70.6, 41.2, 2.5], [41.5, 74.5, 47.6, 2.9]],
          latin: 'Dabam Hafniæ, d. 21de Julii 1820. Johannis Christianus Örsted.',
          dansk: 'Skrevet i København den 21. juli 1820. Hans Christian Ørsted. (Midt i al latinen står dagen på dansk: 21de.)',
        },
      ],
    },
  ],
  linjer: {
    titel: 'Linje for linje',
    linje: 'Hele teksten på latin og dansk, sætning for sætning.',
    note: 'Oversættelsen er vores egen. Den er sammenlignet med en dansk oversættelse fra 1820. Ørsted skriver "forbindelsestråden", og her står der bare "tråden". Linjerne er talt fra den første linje under titlen eller sidetallet. "usi summus" på side 1 er en trykfejl for "usi sumus".',
    rækker: [
      { side: 's1', linjer: 'Titlen', latin: 'Experimenta circa effectum conflictus electrici in acum magneticam.', dansk: 'Forsøg med den elektriske vekselkamps virkning på magnetnålen. (Vekselkamp er Ørsteds eget ord for det, der sker i tråden og omkring den. Han forklarer det på side 2.)' },
      { side: 's1', linjer: 'Linje 1-2', latin: 'Prima experimenta circa rem, quam illustrare aggredior, in scholis de Electricitate, Galvanismo et Magnetismo proxime-superiori hieme a me habitis instituta sunt.', dansk: 'De første forsøg med det, jeg vil fortælle om, lavede jeg i vinter i mine timer om elektricitet, galvanisme og magnetisme.' },
      { side: 's1', linjer: 'Linje 2-5', latin: 'His experimentis monstrari videbatur, acum magneticam ope apparatus galvanici e situ moveri; idque circulo galvanico cluso, non aperto, ut frustra tentaverunt aliquot abhinc annis physici quidam celeberrimi.', dansk: 'Forsøgene så ud til at vise, at et batteri kan flytte en magnetnål, men kun når kredsen er lukket, ikke når den er åben, som nogle meget berømte fysikere forgæves prøvede for nogle år siden.' },
      { side: 's1', linjer: 'Linje 5-9', latin: 'Cum autem hæc experimenta apparatu minus efficaci instituta essent, ideoque phænomena edita pro rei gravitate non satis luculenta viderentur, socium adscivi amicum Esmarch, regi a consiliis justitiæ, ut experimenta cum magno apparatu galvanico, a nobis conjunctim instructo, repeterentur et augerentur.', dansk: 'Men de blev lavet med et svagt batteri, og det, man så, var ikke tydeligt nok til så vigtig en sag. Derfor fik jeg min ven, justitsråd Esmarch, med, så vi kunne gentage forsøgene og lave flere med et stort batteri, som vi byggede sammen.' },
      { side: 's1', linjer: 'Linje 9-10', latin: 'Etiam vir egregius Wleugel, eques auratus ord. Dan. et apud nos præfectus rei gubernatoriæ, experimentis interfuit, nobis socius et testis.', dansk: 'Også den udmærkede Wleugel, ridder af Dannebrog og leder af navigationen her i landet, var med til forsøgene som hjælper og vidne.' },
      { side: 's1', linjer: 'Linje 10-15', latin: 'Præterea testes fuerunt horum experimentorum vir excellentissimus et a rege summis honoribus decoratus Hauch, cujus in rebus naturalibus scientia jam diu inclaruit, vir acutissimus Reinhardt, Historiæ naturalis Professor, vir in experimentis instituendis sagacissimus Jacobsen, Medicinæ Professor, et Chemicus experientissimus Zeise, Philosophiæ Doctor.', dansk: 'Disse mænd så også forsøgene: Hauch, som kongen har givet de højeste æresbevisninger, og som længe har været kendt for sin viden om naturen, den skarpe Reinhardt, professor i naturhistorie, Jacobsen, professor i medicin og meget dygtig til at lave forsøg, og den erfarne kemiker Zeise, doktor i filosofi.' },
      { side: 's1', linjer: 'Linje 15-17', latin: 'Sæpius equidem solus experimenta circa materiam propositam institui, quæ autem ita mihi contigit detegere phænomena, in conventu horum virorum doctissimorum repetivi.', dansk: 'Tit lavede jeg forsøg alene. Men det, jeg opdagede på den måde, gentog jeg, mens disse meget lærde mænd var samlet.' },
      { side: 's1', linjer: 'Linje 18-20', latin: 'In experimentis recensendis omnia præteribo, quæ ad rationem rei inveniendam quidem conduxerunt, hac autem inventa rem amplius illustrare nequeunt; in eis igitur, quæ rei rationem perspicue demonstrant, acquiescamus.', dansk: 'Når jeg fortæller om forsøgene, springer jeg alt det over, der hjalp med at finde forklaringen, men som ikke gør sagen klarere, når den først er fundet. Vi nøjes med de forsøg, der tydeligt viser, hvordan det hænger sammen.' },
      { side: 's1', linjer: 'Linje 21-23', latin: 'Apparatus galvanicus, quo usi summus, constat viginti receptaculis cupreis rectangularibus, quorum et longitudo et altitudo duodecim æqualiter est pollicum, latitudo autem duos pollices et dimidium vix excedit.', dansk: 'Det batteri, vi brugte, består af tyve firkantede kasser af kobber. De er alle 12 tommer lange og 12 tommer høje, men knap nok over 2½ tomme brede. (En tomme var ca. 2,6 cm.)' },
      { side: 's1', linjer: 'Linje 23-25', latin: 'Qvodvis receptaculum duabus laminis cupreis instructum est ita inclinatis, ut baculum cupreum, qui laminam zinceam in aqua receptaculi proximi sustentat, portare possint.', dansk: 'Hver kasse har to strimler af kobber, der er bøjet, så de kan bære en kobberstang. Stangen holder zinkpladen nede i vandet i den næste kasse.' },
      { side: 's1', linjer: 'Linje 25-26', latin: 'Aqua receptaculorum 1/60 sui ponderis acidi sulphurici et pariter 1/60 acidi nitrici continet.', dansk: 'I vandet er der svovlsyre, 1/60 af vandets vægt, og lige så meget salpetersyre.' },
      { side: 's1', linjer: 'Linje 26-28', latin: 'Pars cujusque laminæ Zinceæ in aqua submersa Qvadratum est, cujus latus circiter longitudinem 10 pollicum habet.', dansk: 'Den del af hver zinkplade, der er nede i vandet, er et kvadrat, hvor siden er ca. 10 tommer.' },
      { side: 's1', linjer: 'Linje 28-29', latin: 'Etiam apparatus minores adhiberi possunt, si modo filum metallicum candefacere valeant.', dansk: 'Man kan også bruge mindre batterier, bare de kan få en metaltråd til at gløde.' },
      { side: 's2', linjer: 'Linje 1-4', latin: 'Conjungantur termini oppositi apparatus galvanici per filum metallicum, quod brevitatis causa in posterum conductorem conjungentem vel etiam filum conjungens appellabimus. Effectui autem, qui in hoc conductore et in spatio circumjacente locum habet, conflictus electrici nomen tribuemus.', dansk: 'Batteriets to ender forbindes med en metaltråd. For at gøre det kort kalder vi den fra nu af forbindelseslederen eller forbindelsestråden. Det, der sker i den og i rummet omkring den, kalder vi den elektriske vekselkamp.' },
      { side: 's2', linjer: 'Linje 5-7', latin: 'Ponatur pars rectilinea hujus fili in situ horizontali super acum magneticam rite suspensam, eique parallela. Si opus fuerit, filum conjungens ita flecti potest, ut pars eius idonea situm ad experimentum necessarium obtineat.', dansk: 'Læg et lige stykke af tråden vandret over en magnetnål, der hænger, som den skal, og i samme retning som nålen. Er det nødvendigt, kan man bøje tråden, så et godt stykke af den ligger rigtigt til forsøget.' },
      { side: 's2', linjer: 'Linje 7-9', latin: 'His ita comparatis, acus magnetica movebitur, et quidem sub ea fili conjungentis parte, quæ electricitatem proxime a termino negativo apparatus galvanici accipit, occidentem versus declinabit.', dansk: 'Så bevæger magnetnålen sig. Under den del af tråden, der er tættest på batteriets minus, drejer den mod vest.' },
      { side: 's2', linjer: 'Linje 10-12', latin: 'Si distantia fili conjungentis ab acu magnetica ¾ pollices non excedit, declinatio acus angulum circiter 45° efficit. Si distantia augetur, anguli decrescunt ut crescunt distantiæ. Cæterum declinatio pro efficacia apparatus varia est.', dansk: 'Er tråden højst ¾ tomme fra magnetnålen, drejer nålen ca. 45°. Bliver afstanden større, bliver vinklen mindre. Men hvor meget den drejer, afhænger også af, hvor kraftigt batteriet er.' },
      { side: 's2', linjer: 'Linje 13-18', latin: 'Filum conjungens locum mutare potest vel orientem vel occidentem versus, dummodo situm acui parallelum teneat, sine alia effectus mutatione, quam respectu magnitudinis; itaque effectus attractioni minime tribui potest, nam idem acus magneticæ polus, qui ad filum conjungens accedit, dum ei ad latus orientale positum est, ab eadem recedere deberet, quando locum ad latus occidentale occupat, si hæ declinationes ab attractionibus vel repulsionibus penderent.', dansk: 'Man kan flytte tråden mod øst eller vest, bare den stadig ligger i samme retning som nålen. Det ændrer kun, hvor stor virkningen er. Derfor kan det slet ikke være tiltrækning. For var det tiltrækning eller frastødning, skulle den pol, der går hen mod tråden, når tråden er på østsiden, gå væk fra tråden, når den er på vestsiden.' },
      { side: 's2', linjer: 'Linje 18-20', latin: 'Conductor conjungens e pluribus filis aut tæniis metallicis connexis constare potest. Natura metalli effectus non mutat, nisi forte quoad qvantitatem.', dansk: 'Tråden kan også være flere tråde eller bånd af metal, der er sat sammen. Hvilket metal det er, ændrer ikke virkningen, måske kun hvor stor den er.' },
      { side: 's2', linjer: 'Linje 20-22', latin: 'Fila ex platino, auro, argento, orichalco, ferro, tænias e plumbo et stanno, massam hydrargyri æquali cum successu adhibuimus.', dansk: 'Vi har brugt tråde af platin, guld, sølv, messing og jern, bånd af bly og tin og en mængde kviksølv, og det virkede lige godt.' },
      { side: 's2', linjer: 'Linje 22-23', latin: 'Conductor aqua interrupta non omni effectu caret, nisi interruptio spatium plurium pollicum longitudinis complectatur.', dansk: 'Er tråden afbrudt af vand, virker den stadig lidt, medmindre stykket med vand er flere tommer langt.' },
      { side: 's2', linjer: 'Linje 24-27', latin: 'Effectus fili conjungentis in acum magneticam per vitrum, per metalla, per lignum, per aquam, per resinam, per vasa figlina, per lapides transeunt; nam interjecta tabula vitrea metallica vel lignea minime tolluntur, nec tabulis ex vitro, metallo et ligno simul interjectis evanescunt, imo vix decrescere videntur.', dansk: 'Trådens virkning på magnetnålen går gennem glas, metal, træ, vand, harpiks, lerkar og sten. For en plade af glas, metal eller træ imellem stopper den slet ikke, og den forsvinder heller ikke, når plader af glas, metal og træ ligger der på samme tid. Den ser næsten ikke ud til at blive svagere.' },
      { side: 's2', linjer: 'Linje 27-29', latin: 'Idem est eventus, si interjicitur discus electrophori, tabula ex porphyrita, vas figlinum, si vel aqua repletum sit.', dansk: 'Det samme sker med skiven fra en elektrofor (et apparat, der laver statisk elektricitet), en plade af porfyr (en hård sten) og et lerkar, også når det er fyldt med vand.' },
      { side: 's2', linjer: 'Linje 29-30', latin: 'Experimenta nostra etiam docuerunt, effectus jam memoratos non mutari, si acus magnetica pyxide ex orichalco aqua repleta includitur.', dansk: 'Vores forsøg viste også, at intet af det ændrer sig, når magnetnålen er lukket inde i en messingdåse fyldt med vand.' },
      { side: 's2', linjer: 'Linje 30-32', latin: 'Effectuum transitum per omnes has materias in electricitate et galvanismo antea nunquam observatum fuisse, monere haud opus est.', dansk: 'Jeg behøver ikke at sige, at man aldrig før har set virkninger af elektricitet og galvanisme gå gennem alle disse stoffer.' },
      { side: 's2', linjer: 'Linje 32-34', latin: 'Effectus igitur, qui locum habent in conflictu electrico, ab effectibus unius vel alterius vis electricæ quam maxime sunt diversi.', dansk: 'Det, den elektriske vekselkamp gør, er altså noget helt andet end det, den ene eller den anden slags elektricitet gør alene.' },
      { side: 's2', linjer: 'Linje 35-36', latin: 'Si filum conjungens in plano horizontali sub acu magnetica ponitur, omnes effectus idem sunt ac in plano super acum, tantummodo in directione inversa.', dansk: 'Ligger tråden vandret under magnetnålen, sker det samme som over den, bare den modsatte vej.' },
      { side: 's2', linjer: 'Linje 36-38', latin: 'Acus enim magneticæ polus, sub quo ea est fili conjungentis pars, quæ electricitatem proxime a termino negativo apparatus galvanici accipit, orientem versus declinabit.', dansk: 'For den pol på nålen, der er lige over den del af tråden, som er tættest på batteriets minus, drejer mod øst.' },
      { side: 's3', linjer: 'Linje 1-2', latin: 'Ut facilius hæc memoria retineantur, hac formula utamur: Polus super quem intrat electricitas negativa ad occidentem, infra quem ad orientem vertitur.', dansk: 'Det er lettere at huske med denne regel: Den pol, som den negative elektricitet løber ind over, drejer mod vest. Løber den ind under polen, drejer den mod øst.' },
      { side: 's3', linjer: 'Linje 3-6', latin: 'Si filum conjungens in plano horizontali ita vertitur, ut cum meridiano magnetico angulum sensim sensimque crescentem formet, declinatio acus magneticæ augetur, si motus fili tendit versus locum acus deturbatæ; sed minuitur, si filum ab hoc loco discedit.', dansk: 'Drejer man tråden vandret, så den lidt efter lidt peger mere og mere væk fra nord, bliver nålens udslag større, hvis tråden drejer hen mod det sted, hvor nålen står nu, og mindre, hvis den drejer væk derfra.' },
      { side: 's3', linjer: 'Linje 7-11', latin: 'Filum conjungens in plano horizontali, in quo movetur acus magnetica, ope sacomatis æquilibrata, situm, et acui parallelum, eandem nec orientem nec occidentem versus deturbat, sed tantummodo in plano inclinationis nutare facit, ita ut polus, penes quem ingreditur in filum vis negative electrica deprimatur, quando ad latus occidentale, et elevetur, quando ad orientale situm est.', dansk: 'Ligger tråden i samme højde som magnetnålen (der holdes vandret med en lille vægt) og i samme retning, flytter den hverken nålen mod øst eller vest. Nålen nikker kun op og ned: Den pol, hvor den negative elektricitet løber ind i tråden, bliver trykket ned, når tråden er på vestsiden, og løftet, når den er på østsiden.' },
      { side: 's3', linjer: 'Linje 12-15', latin: 'Si filum conjungens perpendiculare ad planum meridiani magnetici, vel supra vel infra acum ponitur, hæc in quiete permanet; excepto si filum sit polo admodum propinquum: tum enim elevatur polus, quando introitus fit a parte occidentali fili, et deprimitur quando ab orientali fit.', dansk: 'Ligger tråden på tværs af nålens retning, over eller under den, bliver nålen stående stille. Kun hvis tråden er meget tæt på en pol, sker der noget: Polen bliver løftet, når elektriciteten løber ind i trådens vestlige ende, og trykket ned, når den løber ind i den østlige.' },
      { side: 's3', linjer: 'Linje 16-20', latin: 'Quando filum conjungens perpendiculare ponitur e regione polo acus magneticæ, et extremitas superior fili electricitatem a termino negativo apparatus galvanici accipit, polus orientem versus movetur; posito autem filo e regione puncto inter polum et medium acus sito, occidentem versus agitur. Quando extremitas fili superior electricitatem a termino positivo accipit, phænomena inversa occurrunt.', dansk: 'Står tråden lodret ud for en af nålens poler, og er dens øverste ende forbundet til batteriets minus, går polen mod øst. Står tråden ud for et sted mellem polen og nålens midte, går den mod vest. Er den øverste ende forbundet til plus, sker det omvendte.' },
      { side: 's3', linjer: 'Linje 21-23', latin: 'Si filum conjungens ita flectitur, ut ad ambas flexuræ partes sibi fiat parallelum, aut duo formet crura parallela, polos magneticos pro diversis rei conditionibus repellit aut attrahit.', dansk: 'Bøjer man tråden, så de to stykker ligger side om side som to ben, frastøder eller tiltrækker den magnetnålens poler, alt efter hvordan den er stillet.' },
      { side: 's3', linjer: 'Linje 23-27', latin: 'Ponatur filum e regione polo alteriutri acus, ita ut planum crurum parallelorum sit ad meridianum magneticum perpendiculare, et conjugatur crus orientale cum termino negativo, occidentale cum positivo apparatus galvanici; quibus ita instructis, polus proximus repelletur, vel ad orientem vel ad occidentem pro situ plani crurum.', dansk: 'Stil den bøjede tråd ud for en af nålens poler, så de to ben står på tværs af nålens retning. Forbind det østlige ben til batteriets minus og det vestlige til plus. Så bliver den nærmeste pol frastødt, mod øst eller vest, alt efter hvor benene står.' },
      { side: 's3', linjer: 'Linje 27-30', latin: 'Conjuncto crure orientali cum termino positivo et occidentali cum termino negativo, polus proximus attrahitur. Quando planum crurum ponitur perpendiculare ad locum inter polum et medium acus, iidem, tantummodo inversi, occurrunt effectus.', dansk: 'Er det østlige ben forbundet til plus og det vestlige til minus, bliver den nærmeste pol tiltrukket. Står benene ud for et sted mellem polen og nålens midte, sker det samme, bare omvendt.' },
      { side: 's3', linjer: 'Linje 31-33', latin: 'Acus ex orichalco, ad instar acus magneticæ suspensa, effectu fili conjungentis non movetur. Etiam acus ex vitro, vel ex sic dicto gummi lacca, simili experimento subjectæ in quiete manent.', dansk: 'En nål af messing, der hænger som magnetnålen, bliver ikke flyttet af tråden. Nåle af glas og af det, man kalder gummilak, bliver også stående stille i det samme forsøg.' },
      { side: 's3', linjer: 'Linje 34-35', latin: 'Ex his omnibus momenta quædam ad rationem horum phænomenorum reddendam afferre liceat.', dansk: 'Ud fra alt dette vil jeg nævne nogle ting, der kan forklare, hvorfor det sker.' },
      { side: 's3', linjer: 'Linje 36', latin: 'Conflictus electricus non nisi in particulas magneticas materiæ agere valet.', dansk: 'Den elektriske vekselkamp kan kun virke på de magnetiske dele af et stof.' },
      { side: 's3', linjer: 'Linje 37', latin: 'Videntur omnia corpora non-magnetica per conflictum electricum penetrabilia esse;', dansk: 'Den ser ud til at kunne gå gennem alle ting, der ikke er magnetiske … (sætningen fortsætter på næste side)' },
      { side: 's4', linjer: 'Linje 1-2', latin: 'magnetica vero, aut potius particulæ eorum magneticæ transitui hujus conflictus resistere, quo fit, ut impetu virium certantium moveri possint.', dansk: '… men magnetiske ting, eller rettere deres magnetiske dele, ser ud til at gøre modstand, når den vil igennem. Derfor kan de to kræfter, der kæmper, skubbe til dem og flytte dem.' },
      { side: 's4', linjer: 'Linje 3-5', latin: 'Conflictum electricum in conductore non includi, sed, ut jam diximus, simul in spatio circumjacente idque satis late dispergi, ex observationibus jam propositis satis patet.', dansk: 'Den elektriske vekselkamp er ikke lukket inde i tråden. Som sagt breder den sig også ud i rummet omkring den, og det temmelig langt. Det ses tydeligt af det, jeg har fortalt.' },
      { side: 's4', linjer: 'Linje 6-9', latin: 'Similiter ex observatis colligere licet, hunc conflictum gyros peragere, nam hæc esse videtur conditio, sine qua fieri nequeat, ut eadem pars fili conjungentis, quæ infra polum magneticum posita eum orientem versus ferat, supra posita eundem occidentem versus agat;', dansk: 'På samme måde kan man slutte af det, vi har set, at den går rundt i ring. Uden det ser det ikke ud til, at det samme stykke af tråden kan føre polen mod øst, når det ligger under den, og mod vest, når det ligger over den.' },
      { side: 's4', linjer: 'Linje 9-10', latin: 'hæc enim gyri est natura, ut motus in partibus oppositis oppositam habeant directionem.', dansk: 'For sådan er en ring: På de to modsatte sider går bevægelsen hver sin vej.' },
      { side: 's4', linjer: 'Linje 10-13', latin: 'Præterea motus per gyros cum motu progressivo, juxta longitudinem conductoris, conjunctus, cochleam vel lineam spiralem formare debere videtur, quod tamen, nisi fallor, ad phænomena hucusque observata explicanda nihil confert.', dansk: 'Går den i ring og samtidig fremad langs tråden, må det vel blive til en spiral som i et sneglehus. Men tager jeg ikke fejl, hjælper det ikke med at forklare det, vi har set indtil nu.' },
      { side: 's4', linjer: 'Linje 14-17', latin: 'Omnes in polum septentrionalem effectus, hic expositi, facile intelliguntur, ponendo, vim vel materiam negative electricam lineam spiralem dextrorsum flexam percurrere, et polum septentrionalem propellere, in meridionalem autem minime agere.', dansk: 'Alt det, der sker med nordpolen her, er let at forstå, hvis man siger, at den negative elektriske kraft (eller det negative elektriske stof) løber i en spiral, der drejer mod højre, og skubber til nordpolen, men slet ikke virker på sydpolen.' },
      { side: 's4', linjer: 'Linje 17-19', latin: 'Effectus in polum meridionalem similiter explicantur, si vi vel materiæ positive electricæ motum contrarium et facultatem in polum meridionalem non autem in septentrionalem agendi tribuimus.', dansk: 'Det, der sker med sydpolen, forklares på samme måde, hvis den positive elektriske kraft (eller stoffet) løber den modsatte vej og kan virke på sydpolen, men ikke på nordpolen. (Sådan forklarer man det ikke i dag.)' },
      { side: 's4', linjer: 'Linje 19-20', latin: 'Hujus legis cum natura congruentia melius repetitione experimentorum quam longa explicatione perspicietur.', dansk: 'At reglen passer med naturen, ser man bedre ved at gentage forsøgene end ved en lang forklaring.' },
      { side: 's4', linjer: 'Linje 20-22', latin: 'Dijudicatio autem experimentorum multo fiet facilior, si cursus virium electricarum in filo conjungente signis pictis vel incisis indicatus fuerit.', dansk: 'Det bliver meget lettere at bedømme forsøgene, hvis man maler eller ridser mærker på tråden, der viser, hvilken vej de elektriske kræfter løber.' },
      { side: 's4', linjer: 'Linje 23-24', latin: 'Dictis hoc tantum adjiciam: Demonstrasse me in libro septem abhinc annis edito, calorem et lucem esse conflictum electricum.', dansk: 'Jeg vil kun føje dette til: I en bog, der kom ud for syv år siden, har jeg vist, at varme og lys er elektrisk vekselkamp. (Så enkelt er det ikke. Men mange år senere fandt man ud af, at lys har med elektricitet og magnetisme at gøre.)' },
      { side: 's4', linjer: 'Linje 24-26', latin: 'Ex observationibus nuper adlatis jam concludere licet, motus per gyros etiam in his effectibus occurrere; quod ad phænomena, quæ polaritatem lucis appellant, illustranda perquam facere puto.', dansk: 'Af det, jeg lige har fortalt, kan man nu slutte, at der også er bevægelser i ring i dem. Det tror jeg vil hjælpe meget med at forklare det, man kalder lysets polarisation. (Polariseret lys svinger kun på bestemte måder.)' },
      { side: 's4', linjer: 'Underskriften', latin: 'Dabam Hafniæ, d. 21de Julii 1820. Johannis Christianus Örsted. Eques auratus Ordinis Dannebrogici, in Universitate Hafniensi Prof. Physices Ord., Secretarius Societatis Regiæ Scientiarum Hafniensis.', dansk: 'Skrevet i København den 21. juli 1820. Hans Christian Ørsted, ridder af Dannebrog, professor i fysik ved Københavns Universitet og sekretær i det kongelige videnskabernes selskab i København.' },
      { side: 's4', linjer: 'Nederst', latin: 'Typis Schultzianis.', dansk: 'Trykt hos Schultz.' },
    ],
  },
};

// ---------- Om Ørsted (bogens sidste opslag, Ø6, drejebogen afsnit 8 og 9) ----------
// Budgettet: titel, højst to tal, højst tre sætninger, højst fire spørgsmål. Derefter "Vil du vide mere?" og "Ærligt
// talt", lukkede. Kilderne står i docs/fakta-videnskabsfolk/oersted-tekster.md (afsnit 4). Ærligt talt har også det, turen,
// laboratoriet og gåden snyder med. Ændres det dér, skal OM.ærligt også rettes
export const OM = {
  titel: 'Om Ørsted',
  navn: 'Hans Christian Ørsted (1777-1851)',
  tal: [
    { tal: '4 sider', tekst: 'så kort er hele skriftet fra 1820' },
    { tal: '45°', tekst: 'så meget drejede nålen, når tråden var ca. 2 cm væk' },
  ],
  // September: Arago fortalte om det i Paris 4. september 1820, og Ampère gik i gang med det samme
  sætninger: 'Ørsted viste, at strøm kan flytte en magnetnål, og han regnede ud, at kraften går i ring om tråden. I dag kalder vi det et magnetfelt. Skriftet kom i juli 1820, og allerede i september var forskere i Paris i gang med at undersøge det.',
  knap: {
    // strom:felt er Nålen med strøm og de små nåle fremme, uden at turen starter
    tekst: 'Se ringen, Ørsted aldrig så', gaa: 'strom:felt',
    linje: 'De små nåle viser ringen om ledningen. Tryk på batteriet, så det vender, og se dem pege den anden vej rundt.',
  },
  hvorfor: [
    {
      // Ørsteds egne beretninger (1821 og 1830), Gilbert i Annalen der Physik 66 (1820) s. 292 og Hansteens brev til Faraday 30. december
      // 1857. Hansteen flyttede til Norge i 1814. Alle fire er læst (docs/fakta-videnskabsfolk/oersted.md afsnit 3)
      spørgsmål: 'Var det et tilfælde?',
      svar: 'Ikke helt. Ørsted havde længe troet, at strøm og magneter hører sammen, og han fortalte selv, at han gjorde forsøget klar samme dag, som han skulle undervise. Men han vidste ikke, om det ville virke. En tysk redaktør skrev i 1820, at det var et tilfælde. Året efter svarede Ørsted, at han havde sagt det på forhånd, så alle hans tilhørere hørte det. Næsten 40 år efter skrev nordmanden Christopher Hansteen igen om et tilfælde. Men han boede i Norge dengang, så han så det nok ikke selv.',
    },
    {
      // Gazzetta di Trento 3. august 1802, oversat hos Fahie (1884), s. 257-262
      spørgsmål: 'Var han den første?',
      svar: 'Ja, så vidt vi ved. Italieneren Gian Domenico Romagnosi fik en nål til at flytte sig med et batteri allerede i 1802. Men han brugte kun den ene ende af batteriet, så der løb ingen strøm rundt. Det var nok elektrisk ladning, ligesom når en ballon, du har gnedet, trækker i dit hår. Det er noget andet.',
    },
    {
      spørgsmål: 'Hvorfor skrev han på latin?',
      svar: 'Så kunne lærde i mange lande læse det med det samme, og han sendte det til forskere i hele Europa. Samme år kom det også på dansk i et tidsskrift. Dér hedder det, der sker i tråden og omkring den, "den electriske Vexelkamp".',
    },
    {
      // lex.dk "ilt" og "brint": dannet 1814 af H.C. Ørsted efter "ild" og "brænde". De gamle ord: surstof og vandstof
      spørgsmål: 'Hvad har ilt med Ørsted at gøre?',
      svar: 'Han fandt på ordet i 1814. Ilt kommer af ild, for ting skal bruge ilt for at brænde. Han fandt også på brint, som kommer af at brænde. Før hed de to gasser surstof og vandstof på dansk.',
    },
  ],
  nørd: {
    titel: 'Vil du vide mere?',
    linje: 'Vekselkampen, to fejl og et nyt metal.',
    punkter: [
      'Hvad var vekselkampen? Ørsted tænkte sig to slags elektricitet, plus og minus, der løb mod hinanden og kæmpede i tråden og i rummet omkring den. I dag siger vi, at elektroner løber den ene vej gennem tråden, og at der er et magnetfelt omkring den. Ringen var rigtig, men kampen er man gået væk fra.',
      // S. 4, linje 14-19 og 23-24. Lyset: samme form som i "Linje for linje"
      'Han tog også fejl. På side 4 skriver han, at den negative elektricitet kun skubber til nålens nordpol og den positive kun til sydpolen. I dag ved vi, at det samme magnetfelt virker på begge poler.',
      'Han skriver også, at varme og lys er elektrisk vekselkamp. Så enkelt er det ikke. Men mange år senere fandt man ud af, at lys er elektromagnetiske bølger, så lys har virkelig med elektricitet og magnetisme at gøre.',
      { tekst: 'Newtons tyngde trækker lige ind mod midten. Ørsteds kraft går på tværs, rundt om tråden. Det var så nyt, at mange i Paris ikke ville tro på det, før de selv havde set forsøget.', gaa: 'opdagelser:newton', knap: 'Læs Newtons bog' },
      // 1,7 A 2 cm væk giver 17 µT, og Jordens vandrette felt er ca. 17 µT (js/data/strom.js)
      'Hvor stærk var strømmen? Det skrev Ørsted ikke, for man kunne ikke måle den endnu. Vi har regnet baglæns: 45° på ca. 2 cm afstand passer med ca. 1,7 ampere, når man regner med Jordens magnetfelt i København i dag.',
      { tekst: 'Ørsted var også den første, der lavede metallet aluminium. Han viste det frem i 1825, men det var ikke helt rent.', gaa: 'system:13', knap: 'Se aluminium' },
    ],
  },
  ærligt: {
    titel: 'Ærligt talt',
    linje: 'Det, vi har gjort enklere eller selv har fundet på.',
    punkter: [
      'Der er ingen tegninger i skriftet. Alle billeder i turen og gåden er vores egne.',
      'De første forsøg var tidligt i 1820 og de store i juli. Den præcise dag for det første kender vi ikke sikkert.',
      'Hvad der præcis skete i timen, er man ikke enige om. Ørsted skrev, at nålen kun rørte sig svagt, og det følger vi. Hansteen skrev, at den svingede meget. Om tråden glødede i timen, ved vi ikke. I trin 1 er den mørk.',
      'Tråden gløder for pænt, og kasserne virker én for én. I et rigtigt batteri som hans skulle alle kasser i rækken være fyldt, før strømmen løb. Og batterier fra dengang blev hurtigt svagere.',
      'Ørsted skrev ikke, hvilket metal han lagde imellem. Vi har valgt kobber.',
      'I laboratoriet har vi selv valgt, hvor nålen ender med jern imellem. I virkeligheden kommer det an på pladen, og hvordan den ligger.',
      'I gåden står der fire nåle om tråden på samme tid. Ørsted flyttede tråden rundt om én nål.',
      'I gåden drejer nålen 45° i alle fire svar. Ørsted skrev kun det tal, da tråden var over nålen. De andre steder skrev han bare, hvilken vej den drejede.',
      'Ringene i gåden viser kun trådens kraft. Jordens eget magnetfelt er der hele tiden, men det er ikke tegnet med. Lysene på ringen viser, hvilken vej kraften peger. Der er ikke noget, der løber rundt.',
      'Ørsted beskrev mange flere forsøg, end der er i turen. Gåden viser fire af dem.',
      'Oversættelsen fra latin er vores egen. Vi har sammenlignet den med en dansk oversættelse fra 1820, men ingen, der er uddannet i latin, har læst den.',
      'Portrættet er malet to år efter forsøget. Vi har lagt det samme filter over som de andre, så alle personerne i bogreolen ligner hinanden.',
    ],
  },
};
