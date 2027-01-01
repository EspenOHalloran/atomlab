// Turen i Volt og ampere (docs/drejebog-volt.md afsnit 5). Ren data uden Three.js, så det kan testes i Node. Det, der rører scenen, står i
// js/volt.js under samme trin-id. Fakta: docs/fakta-volt-og-ampere.md afsnit 1-4.
export const SKUBBET = {
  id: 'volt',
  del: 'volt',
  titel: 'Skubbet, bremsen og watt',
  om: 'hvad volt, ampere, ohm og watt er',
  kernesætning: 'Volt skubber, ampere er det, der løber, og de to ganget sammen er watt.',
  opsamling: {
    hvorfor: 'På opladeren til en telefon er V, hvor hårdt den skubber, og A er, hvor meget der højst kan løbe. Gang de to tal, så har du dens watt.',
    betydning: 'Derfor hænger der ledninger med mange tusinde volt på de høje master. Flere volt betyder færre ampere til de samme watt, og så går mindre energi tabt som varme på vejen.',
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
      så: 'Dobbelt så mange volt gav dobbelt så mange ampere. Firkanten blev fire gange så stor. Volt gange ampere er watt: 6 · 1 = 6 watt.',
      mereSpørg: 'Hvad er en watt?',
      mere: 'Det er, hvor meget energi tråden får hvert sekund. 1 watt er omtrent det, det koster at løfte 100 gram én meter op hvert sekund. Hver rude i firkanten er 1 watt.',
      ord: ['watt'],
    },
    {
      id: 'hverdag',
      fokus: 'hjem',
      spørg: 'Cyklisten træder 100 watt. Så meget kan en voksen i god form holde i en time. Hvor mange cyklister skal der til en elkedel?',
      gæt: {
        valg: [
          { tekst: '2', efter: 'Prøv det!', svar: 'To cyklister giver 200 watt. Så ville vandet være mindst ti gange så længe om at koge.' },
          { tekst: '20', efter: 'Prøv det!', svar: 'Rigtigt! Varme koster rigtig mange watt.' },
          { tekst: '200', efter: 'Prøv det!', svar: 'Så mange kunne drive ti elkedler på én gang.' },
        ],
      },
      gør: 'Tænd elkedlen ved den gule ring.',
      så: '20 cyklister! Elkedlen bruger 2.000 watt: 230 volt gange knap 9 ampere.',
      mereSpørg: 'Hvorfor er stikkontakten farlig?',
      mere: 'Den skubber over 150 gange så hårdt som ét AA-batteri. Så hårdt kan der blive skubbet strøm nok gennem din krop til at slå dig ihjel. Stik aldrig noget ind i den, og rør aldrig en ledning, der er i stykker.',
      ord: [],
    },
  ],
};
