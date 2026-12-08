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

// L4 (Titan, 8. december 2026): trin 5-6, kernesætning A og opsamlingen for hele turen (drejebogens afsnit 1 og 5).
// Fakta: metan er flydende ved ca. −180 °C (Fulchignoni m.fl. 2005), kløfterne flere hundrede meter dybe (240-570 m,
// Poggiali m.fl. 2016), Huygens' kamera så først jorden ca. 30 km oppe (ESA), flydende metan ca. 0,45 g/cm³ og vandis ca.
// 0,92 (NIST og Wikipedia "Ice"), is ca. 9/10 af vand, kun Huygens er landet (2005, Titan), og at tidevandet holder
// havene flydende under isen langt fra Solen (NASA "Ocean Worlds": "tidal heating", "liquid water oceans beneath icy
// shells", tjekket i L4).

import { HVORFOR, HVORFOR_ENCELADUS } from '../maaner/staamaaner.js';
import { HVORFOR_TITAN } from '../maaner/titan.js';

export const STÅ_PÅ_MÅNERNE = {
  id: 'staa-paa-maanerne',
  del: 'solsystem',
  fænomen: 'staamaaner', // fænomenet i Solsystemet, der viser turen (js/faenomenskaerm.js vælger det)
  titel: 'Stå på månerne',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'at stå på tre måner: Jupiters måne Europa og Saturns måner Enceladus og Titan',
  // Kernesætning A (drejebogens afsnit 1, valgt af orkestratoren 6. december 2026)
  kernesætning: 'På Europa ligger havet langt under isen, på Enceladus sprøjter det op gennem revner, og på Titan ligger der søer på overfladen, men af flydende metan.',
  // Opsamlingen (stilguiden B17): siger noget nyt i forhold til "Under isen" (varme kilder, Clipper og Juice) og "Land
  // med Huygens" (regn, floder og søer, Dragonfly)
  opsamling: {
    hvorfor: 'Så langt fra Solen burde månerne være frosset helt igennem. Men kæmpeplaneterne ælter dem med tidevandskraft, så de er varme nok indeni til et hav under isen på Europa og Enceladus.',
    betydning: 'Før rumsonderne ledte man efter flydende vand på planeter tæt nok på en stjerne. Månerne viste, at tidevand kan holde et hav flydende under isen langt ude i kulden. Så kan der være mange flere have i universet, end man troede.',
  },
  slut: 'Af de tre måner er der kun landet en rumsonde på Titan. Resten er tegnet ud fra billeder fra rumsonder i kredsløb.',
  // Vinkene (stilguiden B5), kun mens trinet venter
  vink: {
    land: 'Tryk på den gule ring.',
    pusle: 'Træk en gul flage hen til den stiplede kant.',
    banen: 'Tryk ⏩ ved den gule ring nederst til højre.',
    isklump: 'Tryk på søen foran dig.',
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
    {
      id: 'disen',
      // Titan fra kredsløb: en glat, orange kugle med den gule ring ved Ligeia Mare. Søerne ses ikke gennem disen, så
      // svaret ses ikke, mens man gætter.
      spørg: 'Titan har tyk luft og store søer ved nordpolen. Hvad tror du, søerne er lavet af?',
      gæt: {
        valg: [
          { tekst: 'Vand', svar: 'Vand er frosset til is her.' },
          { tekst: 'Lava', svar: 'Nej, det er alt for koldt.' },
          { tekst: 'Flydende metan', svar: 'Ja.' },
        ],
      },
      gør: 'Tryk på den gule ring ved Ligeia Mare, og fald ned gennem disen.',
      så: 'Ved ca. −180 °C er metan flydende. Floden her løber i en kløft, der er flere hundrede meter dyb.',
      // Jeres søns spørgsmål ved Titan 8. december 2026 (før: "Hvorfor ses jorden først langt nede?", som "Land med
      // Huygens" også siger)
      mereSpørg: HVORFOR_TITAN.liv.spørg,
      mere: HVORFOR_TITAN.liv.svar,
      ord: ['metan'],
    },
    {
      id: 'isklump',
      // Nede ved bugtens bred. Søen ligger foran, og et tryk på den kaster en isklump. Lupen viser den synke.
      spørg: 'På Jorden flyder is på vand. Hvad tror du, der sker med en klump is i Titans sø?',
      gæt: {
        valg: [
          { tekst: 'Den flyder', svar: 'Det gør den i vand, men ikke her.' },
          { tekst: 'Den smelter', svar: 'Nej, det er alt for koldt.' },
          { tekst: 'Den synker', svar: 'Ja.' },
        ],
      },
      gør: 'Tryk på søen for at kaste en isklump.',
      så: 'Den synker. Flydende metan vejer kun ca. halvt så meget som vand, så isen er tungere end søen.',
      mereSpørg: 'Hvorfor flyder isen så på Europa?',
      mere: 'Is vejer ca. 9/10 af vand, så i vand flyder den. Derfor ligger Europas is oven på havet. I metan er isen den tunge.',
      ord: ['metan'],
    },
  ],
};
