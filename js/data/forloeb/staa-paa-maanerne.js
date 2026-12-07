// Turen "Stå på månerne" i Solsystemet (spor Måner, docs/drejebog-maaner-landing.md afsnit 1, 3 og 5). Ren data uden
// Three.js, så den kan testes i Node. Det, der rører scenen (kloden med ringen, flyvningen ned, landingen og
// puslespillet), står i js/maaner/staamaaner.js og js/maaner/puslespil.js under samme trin-id.
// L2 (6. december 2026): trin 1-2 på Europa. L3 (7. december 2026): trin 3-4 på Enceladus og en midlertidig slutning
// for de to måner (kernesætningen og opsamlingen). L4 (Titan) lægger trin 5-6 til og skriver kernesætning A og
// opsamlingen for hele turen.
// Fakta (drejebogens afsnit 15 og teksterne i js/data/maaner/staamaaner.js): Jupiter 12,2° bred, ca. 23 fuldmåner
// (regnet), bunden rotation, flagerne "moved laterally and rotated" (NASA/JPL PIA01177), nogle store som en by (L1), vand
// eller blød is måske kun ca. 3 km nede (Schmidt m.fl. 2011), at tidevandet holder havet flydende (NASA), ingen har stået
// på Europa (ingen lander, Europa Clipper flyver kun forbi).

// L3: Saturn 29° bred set fra stedet, ca. 56 fuldmåner (regnet), fontænerne fra havet og sneen (NASA), "several times
// greater" længst fra Saturn (Hedman m.fl. 2013), at forskerne tror, tidevandet åbner revnerne (Hedman m.fl. 2013,
// "forskerne tror"), revnen over 100 grader varmere end isen omkring, men under frysepunktet (NASA PIA12082), og at
// tidevandet ælter månerne og holder havene flydende (NASA).

import { HVORFOR, HVORFOR_ENCELADUS } from '../maaner/staamaaner.js';

export const STÅ_PÅ_MÅNERNE = {
  id: 'staa-paa-maanerne',
  del: 'solsystem',
  fænomen: 'staamaaner', // fænomenet i Solsystemet, der viser turen (js/faenomenskaerm.js vælger det)
  titel: 'Stå på månerne',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'at lande på Jupiters måne Europa og Saturns måne Enceladus',
  // Midlertidig (L3): Europa og Enceladus. L4 skriver kernesætning A for hele turen (drejebogens afsnit 1).
  kernesætning: 'På Europa ligger havet langt under isen, som er brudt op i flager. På Enceladus sprøjter det op gennem revner i isen.',
  // Opsamlingen (stilguiden B17): siger noget nyt i forhold til "Under isen" (varme kilder, Clipper og Juice) og "Land
  // med Huygens" (regn, floder og søer, Dragonfly). Midlertidig (L3), L4 skriver den for alle tre måner.
  opsamling: {
    hvorfor: 'Så langt fra Solen burde månerne være frosset helt igennem. Men Jupiter og Saturn ælter dem med deres tyngde og holder dem varme indeni, så der kan være et hav under isen.',
    betydning: 'Man har længe ledt efter vand og liv på planeter i den rigtige afstand fra deres stjerne, hvor havene ikke fryser. Europa viser, at tidevand kan holde et hav flydende under isen langt ude i kulden. Så kan der være mange flere have i universet, end man troede.',
  },
  slut: 'Ingen har stået på Europa eller Enceladus. Det, du så, er tegnet ud fra billeder fra rumsonderne Galileo og Cassini.',
  // Vinkene (stilguiden B5), kun mens trinet venter
  vink: {
    land: 'Tryk på den gule ring.',
    pusle: 'Træk en gul flage hen til den stiplede kant.',
    banen: 'Tryk ⏩ ved den gule ring nederst til højre.',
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
    {
      id: 'revne',
      // Enceladus fra kredsløb med den gule ring ved Damascus Sulcus. Saturn står bag kameraet, og fontænerne er slukket,
      // mens man gætter (svaret må ikke ses).
      spørg: 'Nu lander vi ved Enceladus\' sydpol, ved en af de fire lange revner i isen. Hvad tror du, du ser fra kanten?',
      gæt: {
        valg: [
          // (korte, så de står i samme række, og linjen ikke ruller på 844×390)
          { tekst: 'Ingenting', svar: 'Revnen er ikke tom.' },
          { tekst: 'Lava', svar: 'Nej. Revnen er over 100 grader varmere end isen omkring, men stadig langt under frysepunktet.' },
          { tekst: 'Damp og is', svar: 'Ja. Det sprøjter op af revnen.' },
        ],
      },
      gør: 'Tryk på den gule ring for at lande.',
      så: 'Fontænerne sprøjter vand og is op fra havet under isen. Det meste falder ned igen som sne.',
      mereSpørg: HVORFOR_ENCELADUS.ringe.spørg,
      mere: HVORFOR_ENCELADUS.ringe.svar,
      ord: [],
    },
    {
      id: 'banen',
      // Banetegningen øverst i midten kommer først, når man har gættet (måleren viser svaret)
      spørg: 'Fontænerne er ikke lige stærke hele tiden. Hvornår i banen om Saturn tror du, de er stærkest?',
      gæt: {
        valg: [
          { tekst: 'Tættest på', svar: 'Nej, dér er de svagest.' },
          { tekst: 'Længst væk', svar: 'Ja.' },
          { tekst: 'Altid ens', svar: 'Nej, de skifter med banen.' },
        ],
      },
      gør: 'Tryk ⏩ ved den gule ring nederst til højre, og se fontænerne, mens Enceladus kredser om Saturn.',
      så: 'Længst fra Saturn er fontænerne flere gange kraftigere. Forskerne tror, at Saturns tidevandskraft åbner revnerne lidt dér.',
      mereSpørg: 'Hvordan kan Saturn åbne en revne?',
      mere: 'Banen er ikke helt rund, så Saturn strækker månen lidt forskelligt hele vejen rundt, og isen bøjer. Det ælter også månen og holder havet flydende.',
      ord: [],
    },
  ],
};
