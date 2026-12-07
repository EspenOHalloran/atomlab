// Turen "Stå på månerne" i Solsystemet (spor Måner, docs/drejebog-maaner-landing.md afsnit 1, 3 og 5). Ren data uden
// Three.js, så den kan testes i Node. Det, der rører scenen (kloden med ringen, flyvningen ned, landingen og
// puslespillet), står i js/maaner/staamaaner.js og js/maaner/puslespil.js under samme trin-id.
// L2 (6. december 2026): trin 1-2 på Europa og en midlertidig slutning (kernesætningen og opsamlingen om Europa). L3
// (Enceladus) og L4 (Titan) lægger trin 3-6 til, og L4 skriver kernesætning A og opsamlingen for hele turen.
// Fakta (drejebogens afsnit 15 og teksterne i js/data/maaner/staamaaner.js): Jupiter 12,2° bred, ca. 23 fuldmåner
// (regnet), bunden rotation, flagerne "moved laterally and rotated" (NASA/JPL PIA01177), nogle store som en by (L1), vand
// eller blød is måske kun ca. 3 km nede (Schmidt m.fl. 2011), at tidevandet holder havet flydende (NASA), ingen har stået
// på Europa (ingen lander, Europa Clipper flyver kun forbi).

import { HVORFOR } from '../maaner/staamaaner.js';

export const STÅ_PÅ_MÅNERNE = {
  id: 'staa-paa-maanerne',
  del: 'solsystem',
  fænomen: 'staamaaner', // fænomenet i Solsystemet, der viser turen (js/faenomenskaerm.js vælger det)
  titel: 'Stå på månerne',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'at lande på Jupiters måne Europa',
  // Midlertidig (L2): kun Europa. L4 skriver kernesætning A for hele turen (drejebogens afsnit 1).
  kernesætning: 'På Europa står Jupiter 23 gange så bred som Månen på himlen, og isen er brudt op i flager, der har flyttet sig. Langt under isen er der nok et hav.',
  // Opsamlingen (stilguiden B17): siger noget nyt i forhold til "Under isen" (varme kilder, Clipper og Juice) og "Land
  // med Huygens" (regn, floder og søer, Dragonfly). Midlertidig (L2), L4 skriver den for alle tre måner.
  opsamling: {
    hvorfor: 'Så langt fra Solen burde Europa være frosset helt igennem. Men Jupiter ælter månen med sin tyngde og holder den varm indeni, så isen kan brække op over noget blødt.',
    betydning: 'Man har længe ledt efter vand og liv på planeter i den rigtige afstand fra deres stjerne, hvor havene ikke fryser. Europa viser, at tidevand kan holde et hav flydende under isen langt ude i kulden. Så kan der være mange flere have i universet, end man troede.',
  },
  slut: 'Ingen har stået på Europa. Det, du så, er tegnet ud fra billeder fra rumsonder, mest fra Galileo.',
  // Vinkene (stilguiden B5), kun mens trinet venter
  vink: {
    land: 'Tryk på den gule ring.',
    pusle: 'Træk en gul flage hen til den stiplede kant.',
  },
  trin: [
    {
      id: 'land',
      // Kloden med den gule ring står fremme, mens man gætter. Jupiter står bag kameraet (svaret ses ikke).
      spørg: 'Nu lander vi på Europa, hvor isen er brudt op. Hvor stor tror du, Jupiter ser ud på himlen derfra?',
      gæt: {
        valg: [
          // (korte, så to står i samme række, og linjen ikke ruller på 844×390)
          { tekst: 'Som en stjerne', svar: 'Den er meget større.' },
          { tekst: 'Som Månen', svar: 'Endnu større.' },
          { tekst: 'Over 20 gange Månen', svar: 'Ja, ca. 23 gange så bred.' },
        ],
      },
      gør: 'Tryk på den gule ring for at lande.',
      så: 'Jupiter er ca. 23 gange så bred som fuldmånen hos os. Den står altid samme sted, for Europa vender altid samme side mod Jupiter.',
      mereSpørg: HVORFOR.højkant.spørg,
      mere: HVORFOR.højkant.svar,
      ord: [],
    },
    {
      id: 'pusle',
      // Kameraet stiger op og ser ned, og Galileos billede toner frem. Flagerne bliver gule og flyttes først, når man har
      // gættet (eller rører dem), for ellers viste de svaret.
      spørg: 'Fra oven ser du isflager, nogle store som en by. Hvad tror du, der er sket med isen?',
      gæt: {
        valg: [
          // (de to korte først, så de står i samme række, og linjen ikke ruller på 844×390)
          { tekst: 'Et nedslag', svar: 'Så ville der være et krater.' },
          { tekst: 'Altid sådan', svar: 'Så ville stregerne på isen ikke være brudt over.' },
          { tekst: 'Brudt op og flyttet', svar: 'Ja. Puslespillet viser det.' },
        ],
      },
      gør: 'Træk de tre gule flager hen på de stiplede pladser.',
      så: 'Stregerne er lange rygge i isen, og de fortsætter fra flage til flage. Isen er brudt op og flyttet, måske fordi der var vand eller blød is lige under.',
      mereSpørg: 'Hvordan kan is bryde op?',
      mere: 'Forskerne tror, at vand eller blød is var kommet tæt på overfladen, måske kun ca. 3 km nede. Så kom flagerne fri, drev rundt og frøs fast igen. Ingen har set det ske.',
      ord: [],
    },
  ],
};
