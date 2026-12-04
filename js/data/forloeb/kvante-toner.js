// Turen "Atomets toner" i Kvantefysik (Atomer, forløb 2). Ren data uden Three.js, så det kan testes i Node.
// Planen står i docs/plan-kvante-forloeb-2-3.md afsnit 3 (T3), og det, der rører scenen, står i js/kvante-toner.js under
// samme trin-id. Faktatjekket står i docs/fakta-kvantefysik/faktatjek-toner.md (afsnittet om turen).
// Venstre panel er skjult i en tur, så hvert "ved den gule ring" er et træk eller et tryk i 3D (valgt af orkestratoren
// 4. december 2026): tonen ved motoren, farven ved lampen, et tryk på atomet og skyens størrelse ved skyen.
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): Kun ultraviolet lys løfter elektronen fra det nederste trin, natrium er
// "andre trin", ikke "skaller", elektronen kredser ikke, og cæsium bestemmer sekundet (de mest præcise ure er optiske).

export const TONER = {
  id: 'toner',
  del: 'kvante',
  titel: 'Atomets toner',
  // Introduktionen i trin 1 (første gang): "En tur i 4 trin om, hvorfor atomet har trin."
  om: 'hvorfor atomet har trin',
  kernesætning: 'En bølge, der er spærret inde, kan kun have bestemte former. Derfor har atomet energitrin, og elektronen falder ikke ind i kernen, fordi der ikke er noget trin under det nederste.',
  // Opsamlingen (stilguiden B17): siger noget nyt, ikke det, trinenes Så eller de to andre ture siger. Tiden, det ville
  // tage atomet at falde sammen (ca. 1,6 · 10⁻¹¹ s efter den gamle fysik), står kun her. Cæsium: "bestemmer sekundet",
  // ikke "de mest præcise ure" (fælden).
  opsamling: {
    hvorfor: 'Uden trinene ville alle atomer falde sammen på under en milliardtedel sekund. Trinene er med til at give atomerne deres størrelse.',
    betydning: 'I det små: Hvert grundstof har sine egne farver, en slags stregkode, der afslører, hvad fjerne stjerner er lavet af. I det store: Sekundet er bestemt af et spring mellem to trin i atomet cæsium.',
  },
  trin: [
    {
      id: 'streng',
      spørg: 'En streng er spændt fast i begge ender, og motoren til venstre ryster den. Svinger den kraftigt ved alle toner?',
      gæt: {
        valg: [
          { tekst: 'Ja, ved alle', efter: 'Prøv det!', svar: 'Nej, kun ved nogle få.' },
          { tekst: 'Kun ved nogle', efter: 'Prøv det!', svar: 'Ja, kun ved bestemte toner.' },
        ],
      },
      // Ringen og mærket "Tonen" står ved motorens hjul. Skiltet tæller "toner fundet".
      gør: 'Træk i tonen ved den gule ring, og find tre toner, hvor strengen svinger kraftigt.',
      så: 'Kun ved bestemte toner svinger strengen kraftigt: når 1, 2 eller 3 hele buer passer mellem de faste ender. Hver form har sin egen tone.',
      mereSpørg: 'Hvorfor kun ved de toner?',
      mere: 'Bølgen løber frem og tilbage mellem enderne. Passer et helt antal buer, lægger den sig oven i sig selv hver gang og vokser, som en gynge, man skubber i takt (det hedder resonans). Ved de andre toner skubber den imod sig selv.',
      ord: ['resonans'],
    },
    {
      id: 'loeft',
      spørg: 'Elektronens bølge er spærret inde af kernens træk, så den kan også kun have bestemte former. Hver form har sin energi: et energitrin. Kan elektronen få en energi midt imellem to trin?',
      gæt: {
        valg: [
          { tekst: 'Ja', efter: 'Prøv det!', svar: 'Nej. Lys med en energi midt imellem gik lige igennem.' },
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Ja, rigtigt: Kun lys, der passer til et spring, blev taget.' },
        ],
      },
      // Ringen og mærket "Farven" står ved lampen. Lampen starter med grønt lys, der går lige igennem.
      gør: 'Træk i farven ved den gule ring, til lyset løfter elektronen.',
      så: 'Kun bestemte slags lys løftede elektronen, og de var ultraviolette. Alt andet lys gik lige igennem atomet.',
      // Fælden: Fra det nederste trin løfter kun ultraviolet lys (121,6 og 102,6 nm), synligt lys har for lidt energi
      mereSpørg: 'Hvorfor ultraviolet?',
      mere: 'Fra det nederste trin er der langt op til det næste, og synligt lys har for lidt energi til springet. Ultraviolet lys har mere energi, men vores øjne kan ikke se det (her er det tegnet lilla).',
      ord: ['energitrin'],
    },
    {
      id: 'fald',
      spørg: 'Elektronen er løftet til trin 3, og lampen er slukket. Den falder af sig selv ned igen og sender lys ud. Hvilken farve får lyset fra trin 3 til 2?',
      gæt: {
        valg: [
          { tekst: 'Rød', efter: 'Prøv det!', svar: 'Ja, rødt.' },
          { tekst: 'Blå', efter: 'Prøv det!', svar: 'Nej, rødt.' },
          { tekst: 'Alle farver', efter: 'Prøv det!', svar: 'Nej, kun én farve: rødt.' },
        ],
      },
      // Elektronen venter på trin 3, til man trykker (i laboratoriet falder den af sig selv)
      gør: 'Tryk på atomet ved den gule ring.',
      så: 'Rødt: præcis den farve, der passer til springet fra trin 3 til 2. Hvert grundstof har sine egne trin og derfor sine egne farver, fx lyser natrium gult.',
      mereSpørg: 'Og faldet fra trin 2 til 1?',
      mere: 'Bagefter falder den videre til trin 1 og sender ultraviolet lys ud (den lilla ring), for det spring er meget større. I hydrogen er det kun faldene ned til trin 2, der giver lys, vi kan se.',
      ord: [],
    },
    {
      id: 'bund',
      spørg: 'Elektronen er på det nederste trin, og kernen trækker i den. Måleren viser dens energi. Hvorfor falder den ikke helt ind i kernen?',
      gæt: {
        valg: [
          { tekst: 'Den kredser, som Månen', efter: 'Prøv det!', svar: 'Nej. I det nederste trin drejer den slet ikke rundt om kernen.' },
          { tekst: 'Der er intet lavere trin', efter: 'Prøv det!', svar: 'Ja. Bunden af dalen er det nederste trin.' },
        ],
      },
      // Skyen starter klemt (sætSky(0.45)), ringen og mærket "Skyen" står ved skyen, og måleren er fremme
      gør: 'Træk i skyen ved den gule ring, gør den mindre og større, og find bunden af energien.',
      så: 'Klemmer du skyen, stiger bevægelsen mere, end kernens træk giver. Bunden af dalen er det nederste trin, og der er intet lavere at falde ned til.',
      // E7 punkt 5: impulsmomentet er 0 i 1s. Tiden for at falde ind står i opsamlingen, ikke her (M7).
      mereSpørg: 'Hvorfor ikke som Månen?',
      mere: 'I det nederste trin drejer elektronen slet ikke rundt om kernen. Og kredsede den som en lille planet, ville den sende lys ud hele tiden, miste energi og falde ind i kernen.',
      ord: [],
    },
  ],
};
