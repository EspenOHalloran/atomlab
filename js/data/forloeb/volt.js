// Turen i Volt og ampere (docs/drejebog-volt.md afsnit 5). Ren data uden Three.js, så det kan testes i Node. Det, der rører scenen, står i
// js/volt.js under samme trin-id. Fakta: docs/fakta-volt-og-ampere.md afsnit 1-2.
// PR 1 har trin 1 og 2 og en foreløbig slutning. Trin 3-5 (bremsen, watt og derhjemme) og den hele kernesætning kommer i PR 2 og 3.
export const SKUBBET = {
  id: 'volt',
  del: 'volt',
  titel: 'Skubbet og strømmen',
  om: 'hvad volt og ampere er',
  kernesætning: 'Volt er, hvor hårdt der skubbes. Ampere er, hvor mange elektroner der kommer forbi hvert sekund.',
  opsamling: {
    hvorfor: 'V og A står på mange ting med et stik eller et batteri. Se på opladeren til en telefon: V er, hvor hårdt den skubber, og A er, hvor meget der højst kan løbe.',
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
  ],
};
