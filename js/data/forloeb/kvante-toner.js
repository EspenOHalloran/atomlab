// Turen "Atomets toner" i Kvantefysik (Atomer, forløb 2). Ren data uden Three.js, så det kan testes i Node.
// Lavet om fra bunden 6. december 2026 efter prøven på tabletten (docs/proeven-svar-2026-12.md, "Kvantefysik forløb 2"):
// Turen starter med en streng, man kender fra en guitar, og først derefter atomet. Ét nyt begreb pr. trin, billedet før
// ordet, og hvert træk har en gul ring, hvor man tager fat, og et mål eller en pil, der viser hvorhen. Lampen, strålen,
// skærmen og dalens måler er kun i laboratoriet. Skitsen og valgene står i docs/plan-kvante-forloeb-2-3.md
// ("Omarbejdningen"), og det, der rører scenen, står i js/kvante-toner.js under samme trin-id. Faktatjekket står i
// docs/fakta-kvantefysik/faktatjek-toner.md (afsnittet om omarbejdningen).
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): Kun ultraviolet lys løfter elektronen fra det nederste trin, ultraviolet
// er ikke en farve (det tegnes gråt og stiplet), elektronen kredser ikke, og cæsium bestemmer sekundet (de mest præcise
// ure er optiske).

export const TONER = {
  id: 'toner',
  del: 'kvante',
  titel: 'Atomets toner',
  // Introduktionen i trin 1 (første gang): "En tur i 5 trin om, hvad en guitarstreng og et atom har til fælles."
  om: 'hvad en guitarstreng og et atom har til fælles',
  kernesætning: 'Elektronen i et atom er en bølge, der holdes fast, ligesom en guitarstreng. Derfor kan den kun have bestemte energier (trin), og hvert fald ned ad trinene sender lys med én bestemt farve ud.',
  // Opsamlingen (stilguiden B17): siger noget nyt, ikke det, trinenes Så eller de to andre ture siger. Tiden, det ville
  // tage atomet at falde sammen (ca. 1,6 · 10⁻¹¹ s efter den gamle fysik), står kun her. Cæsium: "bestemmer sekundet",
  // ikke "de mest præcise ure" (fælden).
  opsamling: {
    hvorfor: 'Uden trinene ville alle atomer falde sammen på under en milliardtedel sekund. Trinene er med til at give atomerne deres størrelse.',
    betydning: 'I det små: Hvert grundstof har sine egne trin og derfor sine egne farver, en slags stregkode, der afslører, hvad fjerne stjerner er lavet af. I det store: Sekundet er bestemt af et spring mellem to trin i atomet cæsium.',
  },
  trin: [
    {
      // Kun strengen mellem to stolper (motoren er væk). Ringen står midt på strengen. Intet gæt: Det er det første møde,
      // og det svarer på "hvad er en tone?" (prøven: "Hvilke toner er der tale om?")
      id: 'knips',
      spørg: 'Her er en streng, der er spændt fast i begge ender, som på en guitar.',
      gør: 'Knips på strengen ved den gule ring.',
      så: 'Strengen svinger i én stor bue mellem de faste ender, og den giver en tone. Det er dens dybeste tone.',
      mereSpørg: 'Hvad er en tone?',
      mere: 'Strengen svinger frem og tilbage mange gange i sekundet og skubber til luften, og det hører vi som en tone. Jo hurtigere den svinger, jo højere er tonen.',
      ord: [],
    },
    {
      // Motoren og skinnen under strengen kommer frem: knoppen i den gule ring ved "Langsomt" og en pil mod "Hurtigt".
      // Hvert fund får et mærke på skinnen ("1 bue", "2 buer", "3 buer"), og skiltet tæller.
      id: 'toner',
      spørg: 'Nu ryster en motor strengen i den venstre ende. Svinger strengen kraftigt, uanset hvor hurtigt motoren går?',
      gæt: {
        valg: [
          { tekst: 'Ja, altid', efter: 'Prøv det!', svar: 'Nej, kun ved nogle få.' },
          { tekst: 'Kun ved nogle', efter: 'Prøv det!', svar: 'Ja, kun ved bestemte toner.' },
        ],
      },
      gør: 'Træk knoppen i den gule ring langs skinnen mod "Hurtigt", og find tre steder, hvor strengen svinger kraftigt.',
      så: 'Kun når et helt antal buer passer mellem de faste ender: 1, 2 eller 3. Flere buer giver en højere tone.',
      mereSpørg: 'Hvorfor kun ved de toner?',
      mere: 'Bølgen løber frem og tilbage mellem enderne. Passer et helt antal buer, lægger den sig oven i sig selv hver gang og vokser, som en gynge, man skubber i takt (det hedder resonans). Ved de andre toner skubber den imod sig selv.',
      ord: ['resonans'],
    },
    {
      // Atomet og trappen kommer frem, og strengen øverst svinger med lige så mange buer, som elektronen har trin (skyen
      // har lige så mange lag). Ringen står om elektronen på trin 1, målet om trin 3, og en prikket pil går imellem.
      // Elektronen følger fingeren fra trin til trin (aldrig midt imellem), og den bliver, hvor man slipper den.
      id: 'trin',
      spørg: 'Her er et hydrogenatom: en kerne og én elektron, tegnet som en sky af prikker. Elektronen er også en bølge, og kernen holder fast på den, ligesom strengen holdes fast i enderne. Kan elektronen stå midt mellem to trin på trappen?',
      gæt: {
        valg: [
          { tekst: 'Ja', efter: 'Prøv det!', svar: 'Nej, den hopper fra trin til trin.' },
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Rigtigt: Den står kun på trinene.' },
        ],
      },
      gør: 'Træk elektronen (den lyse kugle på trappen) op til den gule ring på trin 3.',
      så: 'Elektronen hopper fra trin til trin, og for hvert trin får skyen et lag mere, som strengen fik en bue mere. Hvert trin er én af bølgens former med sin egen energi, og trinene hedder energitrin.',
      mereSpørg: 'Hvor kommer energien fra?',
      mere: 'Her giver din finger elektronen energien. I virkeligheden kommer den fra lys med præcis den rigtige energi eller fra et stød, når atomer støder ind i hinanden i en varm gas.',
      ord: ['energitrin'],
    },
    {
      // Kun atomet og trappen (strengen er væk) og farvelinjen øverst ("Lyset fra hydrogen", skiltet tæller). Elektronen
      // venter på trin 3. Et tryk på den (eller et slip) får den til at falde: Hvert fald til trin 2 tænder en streg i
      // farvelinjen, og faldet til trin 1 er en grå, stiplet ring med "ultraviolet: kan ikke ses" (orkestratoren
      // 6. december 2026: ikke lilla). Fra trin 3 kommer kun den røde, så Gør siger trin 4 og 5.
      id: 'farver',
      spørg: 'Elektronen står på trin 3. Når den falder ned ad trappen, sender atomet lys ud. Kommer der alle farver?',
      gæt: {
        valg: [
          { tekst: 'Alle farver', efter: 'Prøv det!', svar: 'Nej, kun nogle få bestemte.' },
          { tekst: 'Kun bestemte', efter: 'Prøv det!', svar: 'Ja, kun nogle få.' },
        ],
      },
      gør: 'Tryk på elektronen, så den falder. Træk den så op på trin 4 og 5, slip, og find tre farver.',
      så: 'Kun bestemte farver: Hvert spring har sin egen energi, og lysets farve viser energien. Et større spring giver blåere lys.',
      mereSpørg: 'Hvorfor kommer der lys?',
      mere: 'Energien kan ikke bare forsvinde. Når elektronen falder et trin ned, sender atomet præcis den energi ud som lys: Rødt har mindst, blåt har mere. Faldet ned til trin 1 er så stort, at lyset bliver ultraviolet, og det kan vores øjne ikke se.',
      ord: [],
    },
    {
      // Kun skyen og kernen, tæt på (trappen og strengen er væk). Ringen står om skyen, målet om kernen, og en prikket pil
      // går imellem. Jo mindre skyen bliver, jo mere ryster prikkerne, og når man slipper, breder den sig ud igen.
      // Orkestratoren 6. december 2026: Så skal bære forklaringen, så "intet lavere trin" ikke bliver en cirkelslutning.
      id: 'bund',
      spørg: 'Kernen er plus, og elektronen er minus, så kernen trækker i den. Hvorfor falder elektronen ikke ind i kernen?',
      gæt: {
        valg: [
          { tekst: 'Den kredser, som Månen', efter: 'Prøv det!', svar: 'Nej. I det nederste trin drejer den slet ikke rundt om kernen.' },
          { tekst: 'Der er intet lavere trin', efter: 'Prøv det!', svar: 'Rigtigt, og klemningen viste hvorfor.' },
        ],
      },
      gør: 'Klem skyen: Træk den gule ring ind mod kernen, og slip.',
      så: 'Jo mere du klemmer elektronens bølge, jo mere bevægelse får den, ligesom en guitarstreng giver en højere tone, når den gøres kortere. Trin 1 er den størrelse, hvor den samlede energi er lavest, så der er intet lavere trin at falde ned til.',
      mereSpørg: 'Hvorfor mere bevægelse?',
      mere: 'En klemt bølge får kortere bølger, og kortere bølger betyder mere bevægelse. Kernens træk bliver også stærkere tæt på, men bevægelsen vokser hurtigere. Og kredsede elektronen som en lille planet, ville den sende lys ud hele tiden og falde ind.',
      ord: [],
    },
  ],
};
