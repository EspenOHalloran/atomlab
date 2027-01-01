// Turen i Volt og ampere (docs/drejebog-volt.md afsnit 5). Ren data uden Three.js, så det kan testes i Node. Det, der rører scenen, står i
// js/volt.js under samme trin-id. Fakta: docs/fakta-volt-og-ampere.md afsnit 1-2.
// Trin 1-4 og en foreløbig slutning. Trin 5 (derhjemme) og den kortere kernesætning kommer i PR 3.
export const SKUBBET = {
  id: 'volt',
  del: 'volt',
  titel: 'Skubbet, bremsen og watt',
  om: 'hvad volt, ampere, ohm og watt er',
  kernesætning: 'Volt skubber, ohm bremser, og ampere er det, der løber. Volt gange ampere er watt.',
  opsamling: {
    hvorfor: 'Se på opladeren til en telefon. V er, hvor hårdt den skubber, og A er, hvor meget der højst kan løbe. Gang de to tal, så har du dens watt.',
    betydning: 'Elektronerne skal have en vej ud og en vej tilbage. Derfor har et batteri to ender, og et stik til stikkontakten har mindst to ben. Er ledningen klippet over ét sted, stopper det hele, som en cykelkæde, der er knækket.',
  },
  trin: [
    {
      id: 'volt',
      fokus: 'hele',
      spørg: 'Ét batteri får kun lige lampens tråd til at gløde. Der er plads til tre mere.',
      gør: 'Læg batterierne i røret ved den gule ring. Hold øje med lampen og den hvide pil.',
      så: 'Hvert batteri skubber med 1,5 volt. Fire skubber sammen med 6 volt, og lampen lyser klart. Volt er, hvor hårdt der skubbes.',
      mereSpørg: 'Hvad er det, der bliver skubbet?',
      mere: 'Elektroner. Ledningen er fuld af dem, også når lampen er slukket. Batteriet skubber hele rækken på én gang, som når du træder i pedalerne, og hele cykelkæden flytter sig.',
      ord: ['spaending'],
    },
    {
      id: 'ampere',
      fokus: 'ringe',
      spørg: 'Ringen før lampen tæller elektronerne: 0,5 ampere. Hvad viser ringen efter lampen?',
      gæt: {
        valg: [
          { tekst: 'Mindre', efter: 'Prøv det!', svar: 'Det tror mange. Men lampen beholder ingen elektroner.' },
          { tekst: 'Det samme', efter: 'Prøv det!', svar: 'Rigtigt! Lampen beholder ingen af dem.' },
          { tekst: 'Nul', efter: 'Prøv det!', svar: 'Så skulle de hobe sig op i lampen. De løber videre.' },
        ],
      },
      gør: 'Tryk på den slukkede ring.',
      så: 'Det samme! Elektronerne løber rundt i ring og bliver ikke brugt op. Ampere er, hvor mange der kommer forbi hvert sekund.',
      mereSpørg: 'Hvad er det så, lampen bruger?',
      mere: 'Energi. Batteriet giver elektronerne energi, og i lampen bliver den til lys og varme. Kæden på en cykel kommer også hel tilbage til pedalerne, men dine ben har brugt kræfter.',
      ord: ['stroem'],
    },
    {
      id: 'ohm',
      fokus: 'traad',
      spørg: 'Lampen er byttet ud med en varmetråd som i en brødrister. Inde i den støder elektronerne hele tiden ind i atomer. Tråden bremser.',
      gør: 'Træk klemmen ud til det gule mærke, så tråden bliver dobbelt så lang. Hold øje med ampere.',
      så: 'Dobbelt så lang tråd bremser dobbelt så meget: 12 ohm i stedet for 6. Så løber der kun halvt så mange ampere. Det er Ohms lov.',
      mereSpørg: 'Hvordan regner man det ud?',
      mere: 'Volt delt med ohm er ampere. 6 volt delt med 6 ohm er 1 ampere, og 6 volt delt med 12 ohm er en halv. Skubber du dobbelt så hårdt, løber der dobbelt så meget.',
      ord: ['modstand'],
    },
    {
      id: 'watt',
      fokus: 'watt',
      spørg: 'To batterier skubber med 3 volt, og der løber en halv ampere. Firkanten viser begge dele: højden er volt, og bredden er ampere.',
      gør: 'Læg de to sidste batterier i. Hold øje med firkanten og tråden.',
      så: 'Dobbelt så mange volt gav også dobbelt så mange ampere. Firkanten blev fire gange så stor. Volt gange ampere er watt: 6 · 1 = 6 watt.',
      mereSpørg: 'Hvad er en watt?',
      mere: 'Det er, hvor meget energi tråden får hvert sekund. 1 watt er omtrent det, det koster at løfte 100 gram én meter op hvert sekund. Hver rude i firkanten er 1 watt.',
      ord: ['watt'],
    },
  ],
};
