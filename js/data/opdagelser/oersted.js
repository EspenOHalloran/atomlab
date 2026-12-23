// Teksterne i bogen om H.C. Ørsted, den urolige nål (docs/drejebog-oersted.md, valgene i afsnit 16 er taget af orkestratoren
// 23. december 2026). Kilderne står i docs/fakta-videnskabsfolk/oersted.md. Uden DOM, så testene i Node kan læse dem.
//
// Ø1 (23. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).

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
  // Står nederst i bogen, så længe den kun har forsiden (js/bog.js). Forsvinder af sig selv, når OPSLAG får turen (Ø2)
  påVej: 'Resten af bogen er på vej. Lige nu er der kun denne side.',
  // Introduktionen (drejebogen afsnit 4). Kun "1820": Ørsted skriver "i vinter", og dagen er usikker. De andre, der prøvede,
  // havde ikke lukket kredsen (Experimenta s. 1: "circulo galvanico cluso, non aperto, ut frustra tentaverunt ...")
  intro: {
    sted: 'København, 1820',
    tekst: 'Hans Christian Ørsted er 42 år og professor i fysik. Han tror, at strøm og magneter hører sammen, men ingen har kunnet vise det. Andre har lagt en magnetnål ved et batteri, og der skete ingenting. Nu står han foran sine tilhørere med et lille batteri, en metaltråd og et kompas.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
];
