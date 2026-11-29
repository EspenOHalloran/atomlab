// Turen "Fejlen, der hjalp" i Liv (forløb 4, L4). Ren data uden Three.js, så det kan testes i Node. Drejebogen står i
// docs/drejebog-liv.md, afsnit 3 (med Opus' noter i docs/fable/E10-liv-noter.md, afsnit 3, punkt 6-9) og skabelonen i
// docs/fable/E3-forloeb.md. Det, der rører scenen, står i js/liv-fejlen.js under samme trin-id. Drejebogens trin 5 er
// "Det så du". Scenen er en plade efter et rigtigt forsøg (Baym m.fl. 2016), se js/data/liv/plade.js.
// Fakta: 20 minutter pr. deling (OpenStax Microbiology 9.1, "as little as 20 minutes under optimal growth conditions"),
// 2³⁰ = 1.073.741.824 efter 30 delinger (10 timer), og 2¹⁰ = 1.024 efter 3 timer og 20 minutter. Båndene: ti gange
// stærkere pr. bånd, op til 3.000 gange, ca. 10 dage med trimethoprim (Baym m.fl. 2016, PMC5534434). Fejlene kommer
// tilfældigt, før medicinen (Luria og Delbrück 1943, Wikipedia). Ikke "de vænner sig til det" (fælden fra E10).

export const FEJLEN = {
  id: 'fejlen',
  del: 'liv',
  titel: 'Fejlen, der hjalp',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvordan bakterier slipper uden om medicin',
  kernesætning: 'Kopien laver tilfældige fejl. En sjælden gang hjælper en fejl, og så får den, der har den, flere efterkommere. Det er naturligt udvalg, og sådan har livet udviklet sig.',
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Ingen styrede det, og ingen planlagde det. Tilfældige fejl og en verden, hvor ikke alle klarer sig lige godt, er nok til, at livet ændrer sig af sig selv.',
    betydning: 'I det små: Jo mere antibiotika bruges, jo flere bakterier kan tåle det. Derfor skal det kun bruges, når der er brug for det. I det store: Charles Darwin og Alfred Russel Wallace forklarede naturligt udvalg i 1858, længe før nogen vidste, at opskriften sidder i DNA.',
  },
  trin: [
    {
      id: 'voks',
      // B20 (29. november 2026): Spørg starter med scenen, gør med skiltets ord ("det lyse felt"), skiltet "Gul: en fejl" i Så
      spørg: 'Pladen har mad. En bakterie deler sig hvert 20. minut. Hvor mange efter 10 timer?',
      gæt: {
        valg: [
          { tekst: '30', efter: 'Prøv det!', svar: 'Det er antallet af delinger. Men hver deling fordobler antallet.' },
          { tekst: 'Ca. 1.000', efter: 'Prøv det!', svar: 'Over 1.000 var der allerede efter 3 timer og 20 minutter.' },
          { tekst: 'Over en milliard', efter: 'Prøv det!', svar: 'Rigtigt: 30 fordoblinger giver over en milliard.' },
        ],
      },
      gør: 'Sæt en bakterie i det lyse felt.',
      så: 'Over en milliard, hvis der er mad nok. Hver deling er en kopi, og nogle få kopier har en fejl.',
      ord: [],
    },
    {
      id: 'kant',
      // B20: kanten er en hvid streg i scenen (sætStreg i js/liv/plade.js), og gør bruger samme ord
      spørg: 'Det første bånd (×3) har antibiotika: medicin mod bakterier. Hvad sker der ved kanten?',
      gæt: {
        valg: [
          { tekst: 'Alle stopper', efter: 'Prøv det!', svar: 'Næsten: Kun nogle få kom igennem.' },
          { tekst: 'De vænner sig til den', efter: 'Prøv det!', svar: 'Ingen af dem blev bedre til at tåle den. Det var nogle få, der allerede kunne.' },
          { tekst: 'Nogle få kommer igennem', efter: 'Prøv det!', svar: 'Ja: de få med en fejl, og så deres efterkommere.' },
        ],
      },
      gør: 'Tryk ved kanten (den hvide streg), hvor de bryder igennem.',
      // Drejebogen sagde "Én havde en fejl", men pladen viser ofte to-tre grene (som i forsøget: "multiple coexisting lineages")
      så: 'Næsten alle stopper. Kun de få med en fejl, der beskytter dem, kommer igennem, og deres efterkommere vokser videre.',
      ord: ['antibiotika'],
    },
    {
      id: 'grene',
      spørg: 'Hvert nyt bånd er ti gange stærkere: ×30, ×300, ×3.000. Kan de blive ved?',
      gør: 'Tryk på hver ny gren, der bryder igennem, til de når det sidste bånd.',
      // Resultat, så hvorfor (farverne i scenen er antallet af fejl, B20). Baym m.fl. 2016: ca. 10 dage med trimethoprim til ×3.000
      så: 'Ja, med en fejl mere i hver ny gren (se farverne). I det rigtige forsøg tog det ca. 10 dage.',
      ord: [],
    },
    {
      id: 'tilfaeldig',
      // Scenens sætning siger ikke svaret: De gule prikker under Ingen medicin er beviset, og dem finder man i gør
      spørg: 'Bakterierne nåede ×3.000. Var det medicinen, der fik dem til at ændre sig?',
      gæt: {
        valg: [
          { tekst: 'Ja', efter: 'Prøv det!', svar: 'Det tror mange. Men fejlene var der, før medicinen kom.' },
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Rigtigt: Fejlene kom af sig selv.' },
        ],
      },
      gør: 'Tryk på en gul prik under Ingen medicin.',
      så: 'Nej. Den prik fik sin fejl uden medicin: Fejlene kommer tilfældigt. Medicinen afgør kun, hvem der kommer videre. Det hedder naturligt udvalg.',
      // Det svære (B20): hvordan tilfældige fejl kan give bakterier, der passer til medicinen
      mereSpørg: 'Hvordan kan tilfældige fejl gøre dem bedre?',
      mere: 'Fejlene kommer i alle retninger, og de fleste hjælper ikke. Men i et bånd får kun de få med en fejl, der beskytter, efterkommere, og de arver fejlen. Sådan samler de fejl, der hjælper, sig op, gren for gren, som du så på pladen.',
      ord: ['naturligt-udvalg'],
    },
  ],
};
