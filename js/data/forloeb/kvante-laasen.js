// Turen "Låsen, alle kan smække" i Kvantefysik (Atomer, forløb 5). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen er docs/drejebog-kvantecomputer.md afsnit 4, og det, der rører scenen, står i js/kvante-laas.js under samme trin-id.
// Tallene er fra docs/fakta-kryptering.md. Fælderne: docs/erfaringer/fakta-faelder/kvantecomputer.md.
// Lavet 25. december 2026: trin 1-3 (L1). Turen ses kun med ?laas, til trin 4-5 og opsamlingen er med (L2). Derfor hedder den 'laasen-l1' og
// står ikke i FORLØB, og kernesætningen er kun den første halvdel.
export const LÅSEN = {
  id: 'laasen-l1',
  del: 'kvante',
  titel: 'Låsen, alle kan smække',
  om: 'hvordan en hemmelighed kommer sikkert gennem nettet',
  kernesætning: 'Alle kan smække låsen, men kun den med nøglen kan åbne den.',
  trin: [
    {
      id: 'smaek',
      spørg: 'Din ven har sendt dig en åben hængelås, og du vil sende en hemmelig tegning tilbage. Kan du selv åbne låsen, når den er smækket?',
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
      ord: [],
    },
    {
      id: 'gange',
      spørg: 'Låsen er i virkeligheden et tal. Det er lavet af to primtal: tal, der kun kan deles med 1 og sig selv.',
      gør: 'Træk de to blokke med 11 og 13 sammen, så de bliver ganget.',
      så: 'Låsens tal er 143, og det var let at lave. Alle må kende det. Nøglen er de to primtal, og dem holder din ven hemmelige.',
      ord: [],
    },
    {
      id: 'tilbage',
      spørg: 'Nu den anden vej. Du kender kun låsens tal, 391. Hvilke to primtal er det lavet af?',
      gør: 'Drej hjulet, og prøv primtallene ét ad gangen, til der ikke er noget til rest.',
      så: 'Det var 17 og 23. At gange tog ét forsøg, men at finde tilbage tog syv. En rigtig lås kan have 617 cifre, og så ville det tage mange millioner år med de metoder, der er offentligt kendt.',
      mereSpørg: 'Findes der ikke en genvej?',
      mere: 'Man har ledt i mange år. Rekorden er et tal med 270 cifre (september 2026). Men ingen har bevist, at der ikke findes en genvej.',
      ord: [],
    },
  ],
};
