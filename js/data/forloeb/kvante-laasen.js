// Turen "Låsen, alle kan smække" i Kvantefysik (Atomer, forløb 5). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen er docs/drejebog-kvantecomputer.md afsnit 4, og det, der rører scenen, står i js/kvante-laas.js under samme trin-id.
// Tallene er fra docs/fakta-kryptering.md. Fælderne: docs/erfaringer/fakta-faelder/kvantecomputer.md.
// Lavet 25. december 2026: trin 1-3 (L1), trin 4 og 5 (L2a) og opsamlingen (L2b). Teksterne er valgt af orkestratoren 25. december 2026,
// kan ændres af jer. "Brugbar" genvej i trin 5 er med vilje (docs/eftersyn-omstridt-2027-01.md). Skriv aldrig, at en lås "ikke kan brydes", eller at RSA er brudt (docs/fakta-kryptering.md afsnit 5, 6 og 10).
export const LÅSEN = {
  id: 'laasen',
  del: 'kvante',
  titel: 'Låsen, alle kan smække',
  om: 'hvordan en hemmelighed kommer sikkert gennem nettet',
  kernesætning: 'Alle kan smække låsen, men kun den med nøglen kan åbne den. En stor nok kvantecomputer kunne regne nøglen ud, og derfor er man i gang med at skifte låsene.',
  opsamling: {
    hvorfor: 'Du kan sende en hemmelighed til en, du aldrig har mødt, mens alle ser på. Og låsen kan være lavet af noget så enkelt som to primtal.',
    betydning: 'Beskeder og netbank er beskyttet af regnestykker, som er svære at regne baglæns. En stor nok kvantecomputer kunne gøre det ved de gamle låse. Den findes ikke endnu, men man er i gang med at skifte dem.',
  },
  trin: [
    {
      id: 'smaek',
      spørg: 'Din ven har sendt dig en åben hængelås. Kan du selv åbne den igen, når du har smækket den?',
      gæt: {
        valg: [
          { tekst: 'Ja, jeg lukkede den jo', efter: 'Prøv det!', svar: 'Nej, den sad fast, også for dig.' },
          { tekst: 'Nej, kun min ven kan', efter: 'Prøv det!', svar: 'Ja, for kun din ven har nøglen.' },
        ],
      },
      gør: 'Læg tegningen i kassen, smæk låsen, og træk så i den.',
      så: 'Du kunne smække låsen, men ikke åbne den igen. Det kunne kun din ven, som har nøglen. Sådan kan en besked låses på nettet, og det hedder kryptering.',
      mereSpørg: 'Kan andre se kassen?',
      mere: 'Alle på vejen kan se den, og de kan også smække den samme slags lås. De kan bare ikke åbne den.',
      ord: ['kryptering'],
    },
    {
      id: 'gange',
      spørg: 'Låsen er i virkeligheden et tal. Det er lavet af to primtal: tal, der kun kan deles med 1 og sig selv.',
      gør: 'Træk de to blokke med 11 og 13 sammen, så de bliver ganget.',
      så: 'Låsens tal er 143, og det var let at lave. Alle må kende det. Nøglen er de to primtal, og dem holder din ven hemmelige.',
      ord: ['primtal'],
    },
    {
      id: 'tilbage',
      spørg: 'Nu den anden vej. Du kender kun låsens tal, 391. Hvilke to primtal er det lavet af?',
      gør: 'Drej hjulet, og prøv primtallene ét ad gangen, til der ikke er noget til rest.',
      så: 'At gange tog ét forsøg, men at finde 17 og 23 igen tager syv, når man begynder med 2. Rigtige låse kan have 617 cifre. Så ville det tage dagens computere mange millioner år med de metoder, der er offentligt kendt.',
      mereSpørg: 'Findes der ikke en genvej?',
      mere: 'Man har ledt i mange år. Rekorden er et tal med 270 cifre (september 2026). Men ingen har bevist, at der ikke findes en genvej.',
      ord: [],
    },
    {
      id: 'rytme',
      spørg: 'Der er en skjult rytme i låsen 21. Begynd med 2, og gang med 2 hver gang. Bliver tallet større end 21, trækker du 21 fra.',
      gør: 'Tryk på Næste tal, til rækken begynder forfra.',
      så: 'Rytmen er 6 tal lang, og den åbnede låsen: 3 · 7. I en rigtig lås er rytmen alt for lang at tælle. En stor nok kvantecomputer kunne finde den, fordi bølgerne til de forkerte rytmer slukker hinanden.',
      mereSpørg: 'Hvordan åbner 6 låsen?',
      mere: 'Halvdelen af 6 er 3, og det tredje tal i ringen er 8. Naboerne til 8 er 7 og 9. 7 går op i 21, og 9 og 21 kan begge deles med 3.',
      ord: ['kvantecomputer'],
    },
    {
      id: 'skift',
      spørg: 'Ingen kvantecomputer kan åbne de rigtige låse i dag. Hvorfor skifter man dem så allerede nu?',
      gæt: {
        valg: [
          { tekst: 'En låst kasse kan gemmes og åbnes senere', efter: 'Prøv det!', svar: 'Ja, og derfor er det ikke nok, at låsen holder i dag.' },
          { tekst: 'De gamle låse er for langsomme', efter: 'Prøv det!', svar: 'Nej, farten er ikke grunden. En låst kasse kan gemmes.' },
        ],
      },
      gør: 'Skift til den nye lås, og send så kassen.',
      så: 'En låst kasse kan gemmes, til nogen en dag kan åbne den. Derfor er man i gang med at skifte til nye låse, og det hedder kvantesikker kryptering. De bygger på et andet regnestykke, som ingen kender en brugbar genvej til, heller ikke med en kvantecomputer.',
      mereSpørg: 'Har jeg selv en ny lås?',
      mere: 'Det har du måske. Hos firmaet Cloudflare brugte ca. tre ud af fire besøg fra mennesker en ny slags lås i slutningen af 2026. Den bruges sammen med en gammel, så begge skal åbnes.',
      ord: ['kvantesikker'],
    },
  ],
};
