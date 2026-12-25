// Introturen "Du er lavet af stjerner" (docs/drejebog-introtur.md): scenerne i rækkefølge. Motoren er js/introtur.js.
//
// En scene: { id, del, sted?, sek, tekst?, tekstFra?, kamera?, ind?, ...til døren }
// - del: skærmen i js/skaerme.js. sted og resten af felterne gives til delens dør, tilIntro(scene).
// - sek: så længe varer den, når den er klar. tekst: højst én kort sætning. tekstFra: sekunder, før den kommer (0,8).
// - kamera: nøgler { t, mål: [x, y, z], az, el, r, blød? }. az er grader rundt om målet (0 = forfra), el grader over det, og r er
//   radius på den kugle, der lige kan være i billedet (som passerTil i scene3d.js), så vejen passer til alle skærme.
//   Mellem to nøgler glider kameraet (blød: false = jævn fart). Uden kamera styrer døren det selv.
// - tekster: i stedet for tekst og tekstFra, når sætningen kommer i to stykker: [[sekunder, 'Første stykke'], [sekunder, 'Resten']].
// - skilt: [navn, opfordring] øverst til venstre: delen, man ser, og hvad man kan dér. skiltFra: sekunder, før det kommer. Det er fremme til
//   scenens slutning. skiltNede: det står nederst (øverst ville det ligge oven på det, man skal se). Kun i hele turen.
// - ind: overgangen til scenen: 'blød' (det frosne billede toner væk), 'hvid' eller 'sort' (gennem et glimt eller mørke).
// - mørkt: så mange sekunder bliver billedet ved med at være sort (eller hvidt), efter at scenen er gået i gang.
//
// Fakta (kilderne står i drejebogen): "Mange af dem blev til her" og "Du er lavet af stjerner" passer efter vægt (ca. 9 ud af 10 kilo).
// Kroppens hydrogen er fra Big Bang, og det siger linjen på slutkortet. Stjernen i ovnen må ikke hedde Solen.

const FLAMMEN = { id: 'flammen', del: 'ild', sted: 'lys', sek: 6.5, ind: 'sort', mørkt: 1, tændes: 0.9, tekst: 'Hvad er du lavet af?', tekstFra: 2.6,
  kamera: [
    { t: 0, mål: [0, 0.9, 0], az: -20, el: 7, r: 4.6 },
    { t: 6.5, mål: [0, 1.55, 0], az: 5, el: 3, r: 2.1 },
  ],
};
const DNA = { id: 'dna', del: 'liv', sted: 'dna', sek: 7, ind: 'blød', tekst: 'Atomer.',
  kamera: [
    { t: 0, mål: [0, -5, 0], az: -30, el: 12, r: 9 },
    { t: 7, mål: [0, 1, 0], az: 40, el: -4, r: 3.4, blød: false },
  ],
};
const STJERNEN = {
  id: 'stjernen', del: 'fusion', sted: 'carbon', sek: 9, ind: 'hvid', tekst: 'Mange af dem blev til her.', tekstFra: 5.6, møde: 3.4, carbon: 5.2,
  kamera: [
    { t: 0, mål: [0, 0, 0], az: 28, el: 14, r: 13 },
    { t: 5.2, mål: [0, 0, 0], az: 4, el: 5, r: 4.4 },
    { t: 9, mål: [0, 0, 0], az: -8, el: 2, r: 3.3 },
  ],
};
const SUPERNOVA = {
  id: 'supernova', del: 'kosmos', sted: 'supernova', sek: 7, ind: 'blød', bum: 2.4,
  kamera: [
    { t: 0, mål: [0, 0, 0], az: 24, el: 12, r: 7.6 },
    { t: 2.4, mål: [0, 0, 0], az: 19, el: 11, r: 7.0, blød: false },
    { t: 7, mål: [0, 0, 0], az: 4, el: 7, r: 25, ud: true },
  ],
};
const SORT_HUL = {
  id: 'sorthul', del: 'kosmos', sted: 'sorthul', sek: 7, ind: 'sort',
  kamera: [
    { t: 0, mål: [0, 0, 0], az: -34, el: 13, r: 12 },
    { t: 7, mål: [0, 0, 0], az: 12, el: 5, r: 7.2, blød: false },
  ],
};
const ENCELADUS = { id: 'enceladus', del: 'solsystem', sted: 'staamaaner', sek: 7, ind: 'sort', blik: [[-6, -3], [6, 13]] };
const SOLOPGANG = { id: 'solopgang', del: 'solsystem', sted: 'jorden', sek: 8, ind: 'sort', tekst: 'Du er lavet af stjerner.', tekstFra: 3.4 };

// Den korte udgave (ca. 55 sekunder)
export const KORT = [FLAMMEN, DNA, STJERNEN, SUPERNOVA, SORT_HUL, ENCELADUS, SOLOPGANG];

// Hele turen. Den røde tråd er atomerne: Hver scene svarer på den forrige eller stiller det næste spørgsmål (drejebogen, "Scenerne").
// De korte sceners felter genbruges, men længden, teksten og kameraets vej er turens egne.
const NY_STJERNE = {
  id: 'nystjerne', del: 'kosmos', sted: 'stjernefoedsel', sek: 13, ind: 'sort', fra: 7.6, tekst: 'Men atomerne flyver videre og kan ende i nye stjerner og planeter.', tekstFra: 1.6,
  skilt: ['Kosmos', 'Se en stjerne blive født'], skiltFra: 8.5, // (den tænder ved 7,4)
  kamera: [
    { t: 0, mål: [0.6, 0.3, 0], az: -38, el: 24, r: 7.2 },
    { t: 7.4, mål: [0, 0, 0], az: 2, el: 15, r: 3.6 },
    { t: 13, mål: [0, 0, 0], az: 24, el: 19, r: 5.4 },
  ],
};
const SATURN = {
  id: 'saturn', del: 'solsystem', sted: 'saturn', sek: 14, ind: 'hvid', tekst: 'Sådan blev vores eget solsystem til for 4,6 milliarder år siden.', tekstFra: 2.2,
  skilt: ['Solsystemet', 'Besøg planeterne'], skiltFra: 6,
};
// Stregkoden: kameraet følger lyset fra røret med hydrogen gennem prismet hen til de fire streger på væggen (KILDE, prismet i 0 og VÆG i js/lys/bord.js)
const STREGKODEN = {
  id: 'stregkoden', del: 'lys', sek: 16, ind: 'sort', tændes: 1.2, langs: 3,
  tekster: [[3.2, 'Vi ved, hvad stjerner er lavet af, fordi hvert stof har sin egen stregkode af lys.'], [11.8, '']], // (væk, så stregkoden står alene til sidst)
  skilt: ['Lys og farver', 'Hold salt i en flamme,\nog se dets stregkode'], skiltFra: 9,
  kamera: [
    { t: 0, mål: [-4.2, 1.8, 0], az: -38, el: 6, r: 1.35 },
    { t: 1.8, mål: [-3.7, 1.8, 0], az: -33, el: 8, r: 1.4 },
    { t: 4.6, mål: [-0.4, 1.7, -0.2], az: -20, el: 13, r: 1.65 },
    { t: 9, mål: [2.4, 1.5, -2.8], az: -14, el: 17, r: 2.4 },
    { t: 16, mål: [3.85, 1.65, -5.7], az: -25, el: 23, r: 2.15 }, // (over viften, ikke inde i den)
  ],
};
// Bøgerne: bagud i tiden langs hylden til Huygens (x = 0), hvor bogen åbner sig, og Saturn rejser sig fra siden (js/bog/intro-hylde.js)
const BOEGERNE = {
  id: 'boegerne', del: 'opdagelser', sek: 17, ind: 'sort',
  tekster: [[1.8, 'Det fandt nysgerrige mennesker ud af, én opdagelse ad gangen.'], [7.2, '']], // (væk, før bogen åbner sig, så den ikke står oven på siden)
  skilt: ['Opdagelserne', 'Åbn forskernes bøger,\nog gør dem kunsten efter'], skiltFra: 7.8, skiltNede: true,
  kamera: [
    { t: 0, mål: [11.6, 0.86, 0], az: 36, el: 5, r: 1.75 },
    { t: 7.4, mål: [0.1, 0.82, 0.2], az: 17, el: 3, r: 1.62 },
    { t: 11.2, mål: [-0.12, 0.92, 1.75], az: 3, el: 5, r: 1.12 },
    { t: 17, mål: [-0.05, 0.98, 2.1], az: -11, el: 8, r: 0.78 },
  ],
};
// Gåderne: forbi de elleve lys, fra det mindste til det største, og ud i mørket, hvor stien ender (kameraet er skinnens, js/gaader/skinne.js)
const GAADERNE = {
  id: 'gaaderne', del: 'gaader', sek: 12, ind: 'sort', tekst: 'Men der er gåder, som ingen har løst endnu.', tekstFra: 2.4,
  skilt: ['Gåderne', 'Se, hvad forskerne\nstadig leder efter'], skiltFra: 5,
  rejse: [ // pos: pladsen på stien, frem: så mange pladser foran kigger det, d: afstanden til stien, h og mod: kameraets og målets højde
    { t: 0, pos: 0.1, frem: 1.4, d: 9, h: 2.4, mod: 0 },
    { t: 10, pos: 8.9, frem: 1.4, d: 9, h: 2, mod: 0, blød: false },
    { t: 12, pos: 10.3, frem: 1.5, d: 9.6, h: 2.3, mod: 0.3, blød: false },
  ],
};
export const HEL = [
  { ...FLAMMEN, sek: 11, tekst: 'Hvad har du og et stearinlys til fælles?', tekstFra: 3.6,
    skilt: ['Ild', 'Tænd lyset,\nog find ud af, hvad en flamme er'], skiltFra: 6.5,
    kamera: [{ t: 0, mål: [0, 0.9, 0], az: -24, el: 8, r: 5 }, { t: 11, mål: [0, 1.6, 0], az: 8, el: 3, r: 1.9 }] },
  { ...DNA, sek: 13, tekst: 'I er begge lavet af atomer. Her er dit DNA.', tekstFra: 2,
    skilt: ['Liv', 'Rejs ind i en celle,\nog læs i opskriften på dig'], skiltFra: 5,
    kamera: [{ t: 0, mål: [0, -7, 0], az: -50, el: 14, r: 11 }, { t: 13, mål: [0, 2, 0], az: 48, el: -4, r: 3, blød: false }] },
  { ...STJERNEN, sek: 19, møde: 7.6, carbon: 10.4,
    tekst: undefined, tekster: [[2.5, 'Carbon er i jer begge, men hvor kommer det fra?'], [9.8, ''], [11, 'Det blev til inde i gamle stjerner.']], // (tomt imellem, så ordene ikke skifter midt i det hele)
    skilt: ['Stjerneovnen', 'Smelt atomkerner sammen'], skiltFra: 14,
    kamera: [{ t: 0, mål: [0, 0, 0], az: 38, el: 17, r: 15 }, { t: 10.4, mål: [0, 0, 0], az: 4, el: 5, r: 4.4 }, { t: 19, mål: [0, 0, 0], az: -14, el: 2, r: 2.9 }] },
  { ...SUPERNOVA, sek: 13, bum: 4, tekst: 'Når kæmpestjerner dør, kaster de atomerne ud i rummet.', tekstFra: 6.4,
    skilt: ['Kosmos', 'Få en stjerne til at eksplodere'], skiltFra: 9,
    kamera: [{ t: 0, mål: [0, 0, 0], az: 28, el: 13, r: 8.4 }, { t: 4, mål: [0, 0, 0], az: 20, el: 11, r: 7, blød: false }, { t: 13, mål: [0, 0, 0], az: -4, el: 7, r: 27, ud: true }] },
  { ...SORT_HUL, sek: 12, tekst: 'Nogle gange bliver stjernens midte til et sort hul.', tekstFra: 1.6,
    skilt: ['Kosmos', 'Kom tæt på et sort hul'], skiltFra: 5,
    kamera: [{ t: 0, mål: [0, 0, 0], az: -44, el: 15, r: 14 }, { t: 12, mål: [0, 0, 0], az: 16, el: 5, r: 7, blød: false }] },
  NY_STJERNE,
  SATURN,
  { ...ENCELADUS, sek: 14, blik: [[-9, -4], [7, 13]], tekst: 'Selv isen på Saturns måne Enceladus er lavet af atomer, du også har i dig.', tekstFra: 2,
    skilt: ['Solsystemet', 'Land på en måne\ndækket af is'], skiltFra: 6 },
  STREGKODEN,
  BOEGERNE,
  GAADERNE,
  { ...SOLOPGANG, sek: 16, dag: true, tekst: undefined, tekster: [[3, 'Én ting ved vi …'], [7.2, ''], [8, 'Du er lavet af stjerner.']] },
];
export const LISTER = { kort: KORT, hel: HEL };

// Slutkortet: navnet, linjen, der siger det ærligt, og vejene videre
export const SLUT = {
  navn: 'AtomLab',
  sek: 4, // så længe står navnet alene
  ærligt: 'Vejer du 50 kilo, er ca. 45 af dem lavet i stjerner. Resten er mest hydrogen fra Big Bang, og det er endnu ældre.',
  videre: 'Gå på opdagelse',
  igen: 'Se den igen',
  // Hele turen slutter med stederne, man lige har set. [navn, data-gaa (js/gaa.js), evt. månen til Stå på månerne]
  spørgsmål: 'Hvor vil du hen?',
  veje: [
    ['Tænd lyset', 'ild'], ['Ind i cellen', 'liv:celle'], ['Byg et atom', '#vaerksted'], ['Ind i stjernen', '#fusion'], ['Det sorte hul', 'kosmos:sorthul'],
    ['Stå på Enceladus', 'solsystem:staamaaner', 'enceladus'], ['Stjernernes stregkode', 'lys'], ['Bøgerne', 'opdagelser'], ['Gåderne', '#gaader'],
  ],
  menu: 'Hele menuen',
};
