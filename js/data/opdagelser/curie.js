// Teksterne i bogen om Marie Curie, stenen, der strålede for meget (docs/drejebog-curie.md, valgene i afsnit 16 følger
// anbefalingen). Kilderne står i docs/fakta-videnskabsfolk/curie.md. Uden DOM, så testene i Node kan læse dem.
// Bogens titel står kun ét sted: titel ved curie i js/data/opdagelser.js.
//
// C1 (24. december 2026): forsiden. Kun de opslag, der er bygget, står i OPSLAG (stilguiden A9).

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
  // Står nederst i bogen, så længe den kun har forsiden (js/bog.js). Forsvinder af sig selv, når OPSLAG får turen (C2)
  påVej: 'Resten af bogen er på vej. Lige nu er der kun denne side.',
  // Introduktionen (drejebogen afsnit 4). Den siger ikke, at hun opdagede strålingen (det gjorde Becquerel i 1896), og den
  // nævner hverken et skjult stof eller navnene på det, hun fandt
  intro: {
    sted: 'Paris, 1898',
    tekst: 'Marie Curie måler på sten og pulvere, der sender noget usynligt ud. Jo mere uran der er i dem, jo stærkere er det. Men en dag passer tallet ikke. En sten fra et bjerg stråler mere end det reneste uran, hun har.',
  },
};

export const OPSLAG = [
  { id: 'forside', slags: 'forside' },
];
