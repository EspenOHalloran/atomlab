// Teksterne i bogen om Marie Curie, stenen, der strålede for meget (docs/drejebog-curie.md, valgene i afsnit 16 følger
// anbefalingen). Kilderne står i docs/fakta-videnskabsfolk/curie.md. Uden DOM, så testene i Node kan læse dem.
// Bogens titel står kun ét sted: titel ved curie i js/data/opdagelser.js.
//
// C1 (24. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).
// C2 (24. december 2026): turens trin 1-2 (forløbet i js/data/forloeb/curie.js, tegningen i js/bog/curie.js), laboratoriet, Maries tal
// (PRØVER) og selve målingen (nyMåling og målSkridt), så Node kan prøve den med rolige, hurtige og rystende hænder.
// C4 (24. december 2026): gåden "Følg strålingen" (GÅDE og jagten i curie-gaade.js).
// C5 (24. december 2026): Skuret (SKUR i curie-skur.js).
// C6 (25. december 2026): "Find splinten" (SPLINT i curie-splint.js).
// C7 (25. december 2026): de fire sider fra 1898 (BOGEN i curie-sider.js).
// C8 (25. december 2026): "Om Curie" (OM i curie-om.js) og linkene begge veje. Så er bogen hel.
import { bogMed } from '../opdagelser.js';

export { GÅDE } from './curie-gaade.js';
export { SKUR } from './curie-skur.js';
export { SPLINT } from './curie-splint.js';
export { BOGEN } from './curie-sider.js';
export { OM } from './curie-om.js';

export const FORSIDE = {
  // Bogens røde tråd (drejebogen afsnit 2): alle opslag svarer på dette spørgsmål
  spørgsmål: 'Hvorfor strålede stenen mere end rent uran?',
  // Vignetten (drejebogen afsnit 4, krystalTegning i js/bog.js): en krystal på en plade og en måler, der slår helt ud. Ingen
  // glød og ingen anden sten: Maries egen sten er turens svar (C3), og lyset i mørket er skurets (C5)
  krystal: {
    tekst: 'En krystal på en plade og en måler, der slår helt ud. Maries egen måler så anderledes ud.',
    alt: 'En tegning i blæk: en kantet krystal ligger på en lille, rund plade. En ledning går fra pladen til en måler, hvor viseren står helt ude ved kanten, forbi den sidste streg.',
  },
  navn: 'Marie Curie',
  liv: '1867-1934',
  // Født 7. november 1867, og artiklen med tallene er fra april 1898 (faktafilen afsnit 1 og 2)
  portrætTekst: 'Fotografi fra omkring 1920. I april 1898 var hun 30 år.',
  portrætAlt: 'Marie Curie med gråt, opsat hår og en mønstret krave. Hun ser alvorligt og lige på os, tegnet som et gammelt kobberstik.',
  begynd: 'Begynd',
  // Introduktionen (drejebogen afsnit 4). Den siger ikke, at hun opdagede strålingen (det gjorde Becquerel i 1896), og den
  // nævner hverken et skjult stof eller navnene på det, hun fandt
  intro: {
    sted: 'Paris, 1898',
    tekst: 'Marie Curie måler på sten og pulvere, der sender noget usynligt ud. Jo mere uran der er i dem, jo stærkere er det. Men en dag passer tallet ikke. En sten fra et bjerg stråler mere end det reneste uran, hun har.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
  // Turen (C2 trin 1-2, C3 trin 3). Bagefter er opslaget et lille laboratorium. Turen hedder det samme som bogen
  { id: 'fortaelling', slags: 'scene', titel: bogMed('curie').titel },
  { id: 'gaaden', slags: 'scene', titel: 'Følg strålingen' }, // C4
  { id: 'skuret', slags: 'scene', titel: 'Skuret' }, // C5
  { id: 'splinten', slags: 'scene', titel: 'Find splinten' }, // C6
  { id: 'bogen', slags: 'sider', titel: 'Siderne fra 1898' }, // C7
  { id: 'om', slags: 'om', titel: 'Om Curie' }, // C8
];

// Vejene efter turen ("Det så du", js/opdagelser.js). Den vigtige vej er "Bladr videre: Side 3, Følg strålingen", som kommer af sig selv
export const VEJE = {
  veje: [
    { tekst: 'Leg med måleren', her: true },
    { tekst: 'Tag turen igen', igen: true },
  ],
};

// ---------- Maries tal (faktafilen afsnit 1, set på siden: Comptes rendus 126, s. 1101) ----------
// Strømmen i 10⁻¹² ampere. uran er, hvor stor en del af pulverets vægt der er uran, regnet af formlen (testen regner efter).
// Pulveret i Maries tabel hedder kun "azotate d'uranyle" (uranylnitrat): gult, og ca. 7 som to andre uransalte. Vi har regnet med det
// almindelige salt med 6 H₂O, men det står der ikke. Alle tre salte er 41-53 % uran, så cirklen er ca. halvt fyldt, og der står intet tal
// tur: de tre pulvere i trin 2 (TURENS). Resten er kun i laboratoriet (C3 del 2). linje står der, når prøven er målt. Det sorte oxid slår
// rent uran (27 mod 24), og det siger ingen tekst: Det er noget, man selv finder.
// uran: null, når vi ikke ved, hvor meget uran der er i (en malm er en blanding), eller når formlen ikke er sikker (uransyren: Marie
// skriver ikke, hvor meget vand der er i). Så er der ingen cirkel. Thoriumoxid har ingen uran, og dets cirkel er tom.
// Det sorte oxid hedder U₂O₅ i tabellen. Alle uranets sorte oxider er 85-88 % uran, så cirklen er næsten fuld uanset hvad.
// Uranet i tabellen er "légèrement carburé". At kulstoffet er grunden til, at oxidet slår det, skriver Marie ikke, så linjen er kun et spor
// lag: hvor høj bunken tegnes. Maries to lag af thoriumoxid var 0,25 og 6 mm
const STEN = { Cu: 1, U: 2, P: 2, O: 20, H: 16 }; // Cu(UO₂)₂(PO₄)₂ · 8 H₂O
export const PRØVER = [
  { id: 'uransalt', tur: true, navn: 'Gult uransalt', kort: 'Uransalt', mini: 'Salt', farve: [226, 200, 62], tal: 7, uran: 0.474, formel: { U: 1, N: 2, O: 14, H: 12 }, linje: 'Et gult salt. Cirka halvdelen af vægten er uran.' }, // UO₂(NO₃)₂ · 6 H₂O
  { id: 'uransyre', navn: 'Uransyre', farve: [236, 182, 48], tal: 6, uran: null, linje: 'Et gult pulver af uran, ilt og brint.' },
  { id: 'uranoxid', tur: true, navn: 'Grønt uranoxid', kort: 'Uranoxid', mini: 'Oxid', farve: [92, 112, 72], tal: 18, uran: 0.848, formel: { U: 3, O: 8 }, linje: 'Et grønt pulver af uran og ilt.' },
  { id: 'sortoxid', navn: 'Sort uranoxid', farve: [46, 43, 50], tal: 27, uran: 0.856, formel: { U: 2, O: 5 }, linje: 'Et sort pulver af uran og ilt.' },
  { id: 'uran', tur: true, navn: 'Uran', kort: 'Uran', mini: 'Uran', farve: [104, 104, 112], tal: 24, uran: 1, formel: { U: 1 }, linje: 'Det reneste uran, Marie havde. Der var lidt kulstof i.' },
  { id: 'thorium-tyndt', navn: 'Thorium, tyndt', farve: [232, 232, 228], lag: 0.45, tal: 22, uran: 0, formel: { U: 0, Th: 1, O: 2 }, linje: 'Thorium og ilt i et meget tyndt lag. Der er ingen uran i, men det stråler også.' },
  { id: 'thorium-tykt', navn: 'Thorium, tykt', farve: [232, 232, 228], lag: 1.7, tal: 53, uran: 0, formel: { U: 0, Th: 1, O: 2 }, linje: 'Det samme pulver, men laget er 24 gange så tykt: 6 millimeter.' },
  { id: 'begblende-de', navn: 'Begblende, Tyskland', farve: [44, 40, 42], tal: 83, uran: null, linje: 'Begblende er en sort, tung malm med uran i. Den her er fra Johanngeorgenstadt.' },
  { id: 'begblende-cz', navn: 'Begblende, Tjekkiet', farve: [44, 40, 42], tal: 67, uran: null, linje: 'Begblende fra Joachimsthal. Byen hedder Jáchymov i dag.' },
  { id: 'begblende-en', navn: 'Begblende, England', farve: [44, 40, 42], tal: 16, uran: null, linje: 'Begblende fra Cornwall. Det er den samme slags malm, men fra en anden mine.' },
  { id: 'sten-bjerg', navn: 'Grøn sten, bjerget', farve: [64, 150, 84], tal: 52, uran: 0.508, formel: STEN, linje: 'Den grønne sten fra bjerget: kobber, uran og fosfat.' },
  { id: 'sten-egen', navn: 'Grøn sten, Maries', farve: [64, 150, 84], tal: 9, uran: 0.508, formel: STEN, linje: 'Maries egen grønne sten: også kobber, uran og fosfat.' },
];
export const TURENS = PRØVER.filter((p) => p.tur);
export const RENT_URAN = 24; // stregen i søjlerne
// Trin 3: chalcolit fra naturen og den, Marie selv lavede af rene stoffer (samme tabel). I turen hedder den "den grønne sten"
export const STEN_BJERG = 52;
export const STEN_EGEN = 9;

// ---------- Målingen ----------
// Pulveret skubber lyspletten mod højre, og loddet skubber den tilbage. Pletten står på nul, når loddet er sunket lige så langt,
// som pulveret har skubbet. Når uret er gået én omgang, er loddets dybde derfor tallet: Sådan målte Marie (faktafilen: Hun lod
// loddet tynge mere og mere og tog tid). Dybden (d) og pletten (x) har samme enhed som tallet.
export const UR = 4; // sekunder: en omgang på uret
export const KANT = 5; // så langt fra nul er skalaens ender
export const TÆT = 1.8; // så tæt på nul tæller som nul. Vokser, hvis det trækker ud
export const HJÆLP = 2; // sekunder tæt på nul, før loddet gør resten selv (stilguiden B5)
export const TÅLMOD = 6; // har man holdt i loddet så længe, hjælper det også selv, så ingen hånd er for langsom
export const pletFart = (tal) => tal / UR; // hvor hurtigt pletten løber, når ingen rører loddet
// Loddet i laboratoriet: De stærke prøver får et lod, der er 2 eller 4 gange så tungt, så det ikke skal synke længere end i turen.
// Marie brugte lodder, men at de var præcis 2 og 4 gange så tunge, er vores
export const LANGT = 26; // så dybt kan det almindelige lod synke
export const lodVægt = (tal) => (tal <= LANGT ? 1 : tal <= 2 * LANGT + 1 ? 2 : 4);
// tal er det, loddet skal synke: prøvens tal delt med loddets vægt
export const nyMåling = (prøve, vægt = 1) => ({ tal: prøve / vægt, t: 0, d: 0, x: 0, god: 0, brugt: 0, hjælper: false, låst: false });
export const tætNok = (m) => Math.min(3.6, TÆT + 0.35 * Math.max(0, m.brugt - 3));

// Et lille stykke tid (dt) med hånden ved dybden hånd (null: ingen holder loddet)
export function målSkridt(m, dt, hånd = null) {
  if (m.låst) return m;
  const fart = pletFart(m.tal);
  if (m.hjælper) { // loddet synker selv det sidste stykke, og pletten falder til ro på nul
    m.t = Math.min(UR, m.t + dt * 1.5);
    m.x *= Math.exp(-dt / 0.16);
    m.d = fart * m.t - m.x;
    if (m.t >= UR && Math.abs(m.x) < 0.05) Object.assign(m, { x: 0, d: m.tal, låst: true });
    return m;
  }
  m.t = Math.min(UR, m.t + dt);
  // Pletten kan ikke løbe længere ud end skalaen. Uret venter, til loddet følger med
  if (fart * m.t - m.d > KANT) m.t = (m.d + KANT) / fart;
  if (hånd !== null) {
    m.brugt += dt;
    const mål = Math.max(0, Math.min(fart * m.t + KANT, hånd)); // trækker man for hårdt, holder loddet igen
    m.d += Math.max(-40 * dt, Math.min(40 * dt, mål - m.d));
  }
  m.x = fart * m.t - m.d;
  if (hånd !== null && m.d > 1 && Math.abs(m.x) <= tætNok(m)) m.god += dt;
  // Uret er gået hele vejen rundt, pletten har været tæt på nul længe nok, eller man har kæmpet længe: Resten sker af sig selv
  if (m.god >= HJÆLP || m.brugt >= TÅLMOD || (m.t >= UR && m.d > 0 && m.x < KANT * 0.8)) m.hjælper = true;
  return m;
}
// Knappen "Sænk": en rolig hånd, der ser på pletten og følger den ned
export const roligHånd = (m, dt) => m.d + dt * Math.max(0, pletFart(m.tal) + 2.4 * m.x);

export const FRI = {
  igen: 'Fortæl det igen',
  vælg: 'Prøv et kapitel',
  kapitler: [
    { id: 'maaler', tekst: 'Måleren', linje: 'Læg en af Maries prøver på pladen, og sænk loddet.' },
    { id: 'sten', tekst: 'Stenen', linje: 'Stenen fra bjerget bliver målt.' },
    { id: 'skuffe', tekst: 'Skuffen', linje: 'Læg pladen i væsken.' },
  ],
  pulvere: 'Pulverne',
  prøver: 'Maries prøver',
  sænk: 'Sænk loddet',
  læg: 'Læg pladen i væsken',
  forfra: 'Fremkald en ny plade',
  // Laboratoriets linje undervejs
  svar: { løber: 'Pletten løber. Sænk loddet, så den bliver på nul.', 2: 'Den her er stærk, så loddet er 2 gange så tungt. Sænk det.', 4: 'Den her er meget stærk, så loddet er 4 gange så tungt. Sænk det.', tom: 'Pladen er tom, og pletten bliver på nul.', bad: 'Se, hvad der kommer frem.', klar: 'Billedet har samme form som saltet.' },
  // Scenen med de to sten (C3): knappen og linjen i laboratoriet, for hver fase
  sten: {
    varm: 'Varm glasset', læg: 'Læg krystallerne på pladen', igen: 'Mål de to sten igen',
    linje: { sten: 'Stenen fra bjerget bliver målt.', glas: 'Varm glasset med de rene stoffer.', varm: 'Krystallerne vokser i den varme væske.', krystal: 'Læg krystallerne på pladen.', maal: 'Maries egen bliver målt.', par: 'De samme stoffer i begge sten, men ikke det samme tal.' },
  },
  skilte: {
    bjerg: 'Fra bjerget', egen: 'Maries egen', rene: 'Rene stoffer', stoffer: 'kobber, uran, fosfat', samme: 'De samme stoffer: kobber, uran og fosfat', stillet: 'Loddet er stillet',
    plade: 'Fotoplade i sort papir', salt: 'Uransalt', nat: 'Nat', tag: 'Pladen', bad: 'Væsken', saltet: 'Saltet på papiret', billedet: 'Pladen bagefter',
    lod: 'Loddet', plet: 'Lyspletten', rent: 'rent uran', andel: 'Uran:', tegnet: 'Strålingen er tegnet. Den kan ikke ses.', tegnetKort: 'Strålingen er tegnet',
  },
  altSkuffe: 'En tegning: En fotoplade i sort papir med krystaller ovenpå ligger i en skuffe. Skuffen lukkes, og der går tre nætter. I et mørkt rum med en rød lampe kommer et billede af krystallerne frem på pladen, når den ligger i væsken.',
  altMåler: 'En tegning af Marie Curies måler: to plader over hinanden, en lysplet på en skala med nul i midten, et lod i en snor og et ur. Til højre står en søjle for hver prøve, der er målt.',
  altSten: 'En tegning: En grøn sten fra et bjerg ligger på Marie Curies måler, og dens søjle går op forbi stregen for rent uran. I et glas over en lampe vokser grønne krystaller af kobber, uran og fosfat. Til sidst står de to sten side om side. De ligner hinanden, men søjlen ved Maries egen er meget lavere.',
};
