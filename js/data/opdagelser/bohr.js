// Teksterne i bogen om Niels Bohr, det umulige atom (docs/drejebog-bohr.md, valgene i afsnit 16 er besvaret 23. december
// 2026). Kilderne står i docs/fakta-videnskabsfolk/bohr.md. Uden DOM, så testene i Node kan læse dem.
//
// B1 (24. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).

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
  // Står nederst i bogen, så længe den kun har forsiden (js/bog.js). Forsvinder af sig selv, når OPSLAG får turen (B2)
  påVej: 'Resten af bogen er på vej. Lige nu er der kun denne side.',
  // Introduktionen (drejebogen afsnit 4). Bohr fyldte 28 den 7. oktober 1913, og første del af artiklen kom i juli. Rutherfords
  // kerne er fra 1911 (Philosophical Magazine, maj). At atomet burde falde sammen, skriver Bohr selv i indledningen
  intro: {
    sted: 'Danmark, 1913',
    tekst: 'Niels Bohr er 27 år. To år før har Ernest Rutherford vist, at et atom har en lille, tung kerne med elektroner omkring. Men der er et problem: Efter alle kendte regler burde sådan et atom falde sammen med det samme. Bohr kan ikke lade det ligge.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
];
