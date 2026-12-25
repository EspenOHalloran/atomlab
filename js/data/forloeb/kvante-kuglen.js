// Turen "Pilen på kuglen" i Kvantefysik (Atomer, forløb 4). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen er docs/drejebog-kvantecomputer.md afsnit 3, og det, der rører scenen, står i js/kvante-kugle.js under samme
// trin-id. Faktatjekket er docs/fakta-kvantefysik/kvantecomputeren.md ("Regnet til drejebogen").
// Trin 1 (maskinen, K2) og 2 og 3 (maal og kvart, K1) er lavet 25. december 2026. Trin 4 og 5 (to og
// kasser), opsamlingen og linket i js/data/forloeb/liste.js i K3. Til da ses turen kun med ?kugle i adressen, og id'et
// er et andet, så "taget" ikke bliver husket for den hele tur. K3 retter det til 'kuglen'.
// Fælderne (docs/erfaringer/fakta-faelder/kvantecomputer.md): ikke "0 og 1 på samme tid", og ikke "prøver alle svar på én gang".
export const KUGLEN = {
  id: 'kuglen-k1',
  del: 'kvante',
  titel: 'Pilen på kuglen',
  om: 'hvordan en kvantecomputer regner',
  kernesætning: 'En qubit er en pil, der kan pege i alle retninger, men en måling giver kun 0 eller 1.',
  trin: [
    {
      id: 'maskine',
      spørg: 'Det her er en kvantecomputer. Normalt er den lukket inde i en stor dåse, men vi har taget den af. Det, den regner med, sidder helt nederst.',
      gør: 'Træk ringen ned langs den gule pil, til du ser chippen, og hold øje med kulden.',
      så: 'Jo længere ned, jo koldere: Chippen er ca. 180 gange koldere end rummet mellem stjernerne. Den regner med qubits, og kuglen her viser én af dem.',
      mereSpørg: 'Hvorfor skal den være så kold?',
      mere: 'Varme skubber til qubits, så de regner forkert. Derfor skal de være så kolde. Selv her laver de fejl.',
      ord: ['kvantecomputer', 'qubit'],
    },
    {
      id: 'maal',
      // Intet gæt (stilguiden B4): Trin 3 er overraskelsen
      spørg: 'En almindelig computer regner med 0 og 1. En qubit er en pil: Op er 0, og ned er 1.',
      gør: 'Træk pilen ned til den gule ring, så den er vandret, og tryk Mål. Så måles der 20 gange.',
      så: 'Hver måling gav 0 eller 1, aldrig noget midt imellem. En vandret pil giver ca. halvt af hver.',
      mereSpørg: 'Er pilen så både 0 og 1?',
      mere: 'Pilen peger i én bestemt retning, og retningen bestemmer chancen for 0 og 1. Det hedder superposition. Først målingen giver 0 eller 1, og bagefter peger pilen på svaret.',
      ord: ['superposition'],
    },
    {
      id: 'kvart',
      spørg: 'Pilen peger op igen. En kvart omgang gør den vandret, og det gav tilfældige svar. Hvad giver to kvarte omgange, før vi måler?',
      gæt: {
        valg: [
          { tekst: 'Tilfældigt 0 eller 1', efter: 'Prøv det!', svar: 'Nej, det blev 1 hver gang.' },
          { tekst: 'Altid 1', efter: 'Prøv det!', svar: 'Ja, hver gang.' },
        ],
      },
      gør: 'Tryk Kvart omgang to gange, og hold øje med pilen. Så måles der 10 gange.',
      så: 'Altid 1, for pilen pegede bare til siden undervejs. Det tilfældige kommer først, når man måler.',
      mereSpørg: 'Hvad, hvis man måler imellem?',
      mere: 'Så springer pilen til 0 eller 1, og den næste kvarte omgang gør svaret tilfældigt igen. Det er ligesom måleren ved sprækkerne: At måle ændrer det, der sker bagefter.',
      ord: [],
    },
  ],
};
