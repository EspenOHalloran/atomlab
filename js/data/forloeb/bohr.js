// Forløbet "Det umulige atom" i bogen om Niels Bohr (Opdagelserne, docs/drejebog-bohr.md, afsnit 5). Ren data uden DOM, så det
// kan testes i Node. B2 (24. december 2026) har trin 1 og 2. Trin 3 (reglen) og den rigtige opsamling kommer i B3, så her må
// ingen tekst røbe reglen. Det, der rører scenen, står i js/bog/bohr.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/bohr.md afsnit 1, 2 og 7. Skriv ikke, at Bohr forklarede noget: Han satte en regel.

const GÆT_FALD = {
  valg: [
    { tekst: 'Den bliver ved med at løbe rundt', svar: 'Det gør Månen jo. Men elektronen er elektrisk, og efter de regler koster det energi at dreje.' },
    // Bohr 1913, del I's indledning: banerne bliver mindre og mindre, til de er på størrelse med kernen
    { tekst: 'Den falder ind i kernen', svar: 'Rigtigt, og det var netop problemet.' },
  ],
};

export const DET_UMULIGE_ATOM = {
  id: 'det-umulige-atom',
  del: 'opdagelser',
  titel: 'Det umulige atom',
  // Introduktionen i trin 1: "En tur i N trin om …"
  om: 'et atom, der ikke burde kunne findes',
  bagefter: 'Bagefter leger du frit.',
  // Kun det, trin 1-2 har vist. Bogens hele kernesætning kommer med reglen (B3)
  kernesætning: 'Efter reglerne i 1913 burde elektronen falde ind i kernen og lave en hel regnbue på vejen. Rigtig hydrogen laver kun fire streger, man kan se.',
  opsamling: {
    hvorfor: 'De gamle regler passede på radioer og motorer, men ikke på det enkleste atom af alle. Så manglede der noget i dem.',
    betydning: 'Du og alt omkring dig er lavet af atomer. Efter de gamle regler burde de falde sammen på et øjeblik, og i 1913 kunne ingen forklare, hvorfor de ikke gør det.',
  },
  // Vinkene (stilguiden B5, js/bog/bohr.js), kun mens trinet venter
  vink: {
    fald: 'Tryk på elektronen. Den har en lyseblå ring om sig.',
    roer: 'Tryk på røret ved den lyseblå ring.',
  },
  trin: [
    {
      id: 'fald',
      kapitel: 'Faldet',
      spørg: 'En elektron løber rundt om kernen. Når den drejer, sender den lys ud og mister energi. Det sagde reglerne i 1913. Hvad burde der så ske?',
      gæt: GÆT_FALD,
      gør: 'Tryk på elektronen ved den lyseblå ring, og slip den løs. Hold øje med lyset.',
      så: 'Den faldt helt ind, og lyset gled gennem alle farver. Sådan burde alle atomer gøre. Men du er her endnu!',
      mereSpørg: 'Hvor hurtigt ville det gå?',
      // Regnet i faktafilen: 1,6 · 10⁻¹¹ s fra a₀, og lyset når 4,7 mm imens
      mere: 'Et almindeligt hydrogenatom ville være væk, før lyset kunne nå en halv centimeter. Her går det meget langsommere, så du kan se det.',
      ord: [],
    },
    {
      id: 'roer',
      kapitel: 'Fire streger',
      spørg: 'Her er et rør med rigtig hydrogen (brint). Regnbuen viser, hvordan lyset burde være.',
      gør: 'Tænd for røret ved den lyseblå ring, og se, hvad det rigtige lys siger.',
      så: 'Ikke en regnbue, kun fire streger. Rigtige elektroner falder altså ikke jævnt ind.',
      mereSpørg: 'Hvad er det for et rør?',
      mere: 'Der er lidt hydrogen i glasset og strøm igennem. Strømmen giver elektronerne energi, og så lyser gassen. Du kan se flere rør i Lys og farver.',
      ord: [],
    },
  ],
};
