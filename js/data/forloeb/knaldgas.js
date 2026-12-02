// Turen "Hvor kommer varmen fra?" i knaldgassen (Ild, M2 i docs/plan-mindre-paa-skaermen.md, drejebogen i afsnit 3d og
// opsamlingen i 3b). Ren data uden Three.js, så den kan testes i Node. Det, der rører boksen, står i js/knaldgas.js under
// samme trin-id. Faktatjekket står i planen (3c og 3d).

export const KNALDGAS_1 = {
  id: 'knaldgas',
  del: 'ild',
  titel: 'Hvor kommer varmen fra?',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvor varmen kommer fra, når hydrogen brænder',
  // Bindinger, der brydes, og atomer, der bytter partnere, kommer fra "Hvad brænder egentlig?" (samme del: åbnForløb i
  // js/gaa.js starter Ild forfra)
  før: { id: 'ild', del: 'ild', tekst: 'Tag "Hvad brænder egentlig?" først' },
  kernesætning: 'Hydrogen og oxygen kan flyve rundt sammen uden at ske noget. En lille gnist river ét molekyle over, og så starter en kæde, hvor atomerne bytter partnere, til alt er blevet til vand.',
  // Opsamlingen (nr. 16): klodsen viser den i kortet "Det så du" midt i scenen i to sider (M3, js/forloeb.js)
  opsamling: {
    hvorfor: 'Det meste af varmen kommer ikke fra gnisten, men fra at bindingerne i vand er stærkere end dem i H₂ og O₂. Gnisten giver kun det første skub.',
    betydning: 'I mere end 2.000 år troede mange, at vand var et af de fire grundstoffer. I 1780\'erne så Henry Cavendish, at der kommer rent vand, når hydrogen brænder, og i 1783 forstod Antoine Lavoisier, at vand er lavet af to grundstoffer. I dag brænder store raketmotorer hydrogen og oxygen, og det, der kommer ud, er mest vanddamp.',
  },
  trin: [
    {
      id: 'stoed',
      spørg: 'Molekylerne i boksen støder ind i hinanden hele tiden. Går der nogen bindinger i stykker?',
      gæt: {
        valg: [
          { tekst: 'Ja, nogle stød river dem over', svar: 'Nej, ikke én. Stødene er alt for svage.' },
          { tekst: 'Nej, alle molekyler bliver hele', svar: 'Rigtigt. Uden et skub kan blandingen stå i årevis.' },
        ],
      },
      gør: 'Se molekylerne støde sammen. Tallet øverst tæller stødene.',
      så: 'Ingen bindinger gik i stykker, selv efter mange stød. Stødene er alt for svage til at rive et molekyle over.',
      mereSpørg: 'Hvor svage er stødene?',
      mere: 'Det koster ca. 4,5 eV at rive et H₂ over. Selv de hårdeste stød i boksen har under en tiendedel af det.',
      ord: ['elektronvolt'],
    },
    {
      id: 'gnist',
      spørg: 'En gnist river ét H₂ over i to frie H-atomer. Hvad sker der så med resten?',
      gæt: {
        valg: [
          { tekst: 'Ingenting, kun ét molekyle ændrer sig', efter: 'Prøv det!', svar: 'Nej. De frie atomer river de næste molekyler over.' },
          { tekst: 'Det breder sig til dem alle', efter: 'Prøv det!', svar: 'Ja. De frie atomer og OH river nye molekyler over, og der kommer nye frie atomer ud.' },
        ],
      },
      gør: 'Tryk på Gnist, og følg tallet øverst.',
      // Så slutter med navnet (B20, B11)
      så: 'Gnisten rev ét H₂ over, og de frie atomer rev de næste over, til alt var vand. Det er en kædereaktion.',
      ord: ['kaedereaktion'],
    },
    {
      id: 'varme',
      spørg: 'Boksen gløder, for gassen er blevet meget varm. Hvor kom varmen fra?',
      gæt: {
        valg: [
          { tekst: 'Fra gnisten', efter: 'Se efter!', svar: 'Gnisten gav kun det første skub. I en rigtig beholder er den bitte lille i forhold til varmen.' },
          { tekst: 'Fra de nye bindinger i vand', efter: 'Se efter!', svar: 'Ja. De nye bindinger gav mere energi tilbage, end de gamle kostede.' },
          { tekst: 'Fra væggene i boksen', efter: 'Se efter!', svar: 'Nej. Væggene sender bare molekylerne tilbage.' },
        ],
      },
      gør: 'Tryk på Vis regnskabet, og se måleren nederst.',
      fokus: 'maaler', // boksen står lidt højere, så måleren nederst ikke dækker den (js/knaldgas.js, FOKUS)
      så: 'At bryde H₂ og O₂ kostede energi, men vandets bindinger gav mere tilbage. Forskellen, 10 eV, blev til fart: varme.',
      // Det svære (B20): hvordan energien fra en binding bliver til varme. Det nye molekyle ryster og lyser i boksen
      mereSpørg: 'Hvordan bliver forskellen til fart?',
      mere: 'Når to atomer binder sig, suser de mod hinanden, ligesom en bold, der falder, og det nye molekyle ryster. Når det støder ind i de andre, deler det rystelsen ud som fart. Varme er netop, at molekylerne farer hurtigere rundt.',
      ord: ['elektronvolt'],
    },
  ],
};
