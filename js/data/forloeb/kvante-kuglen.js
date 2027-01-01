// Turen "Pilen på kuglen" i Kvantefysik (Atomer, forløb 4). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen er docs/drejebog-kvantecomputer.md afsnit 3, og det, der rører scenen, står i js/kvante-kugle.js under samme
// trin-id. Faktatjekket er docs/fakta-kvantefysik/kvantecomputeren.md ("Regnet til drejebogen").
// Lavet 25. december 2026: trin 2 og 3 (K1), trin 1 (maskinen, K2) og trin 4 og 5 (to og kasser) med opsamlingen (K3).
// Fælderne (docs/erfaringer/fakta-faelder/kvantecomputer.md): ikke "0 og 1 på samme tid", og ikke "prøver alle svar på én gang".
export const KUGLEN = {
  id: 'kuglen',
  del: 'kvante',
  titel: 'Pilen på kuglen',
  om: 'hvordan en kvantecomputer regner',
  kernesætning: 'En qubit er en pil, der kan pege i alle retninger, men en måling giver kun 0 eller 1. En kvantecomputer finder svaret ved at få de forkerte svar til at slukke hinanden.',
  opsamling: {
    hvorfor: 'Fire kasser er let for enhver computer. Men til nogle få slags opgaver, fx at efterligne et molekyle, kan tricket med bølgerne måske en dag slå de største computere i verden.',
    betydning: 'I dag er kvantecomputere små og laver fejl. De gør ikke film, spil og internet hurtigere, så tænk på dem som et særligt værktøj.',
  },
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
      mere: 'Ikke helt. Den peger i én bestemt retning, og retningen bestemmer chancen for 0 og 1. Peger den mellem op og ned, hedder det superposition. Først målingen giver 0 eller 1, og bagefter peger pilen på svaret.',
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
    {
      id: 'to',
      // Intet gæt (stilguiden B4: højst to i en tur, og trin 5 har det andet)
      spørg: 'Nu er der to qubits, og hver har sin egen pil. Vi binder dem sammen med hinanden.',
      gør: 'Tryk Bind sammen, og hold øje med de to pile. Så måles der 10 gange.',
      så: 'Pilene forsvandt, men de to svar var ens hver gang. Ingen kan vide på forhånd, om det bliver 0 eller 1: De to er sammenfiltrede.',
      mereSpørg: 'Kan de to sende en besked?',
      mere: 'Det kan de ikke. Hver for sig viser de kun tilfældige 0 og 1. Man ser først mønsteret, når man sammenligner svarene.',
      ord: ['sammenfiltret'],
    },
    {
      id: 'kasser',
      spørg: 'En stjerne skal gemmes i én af fire kasser. En almindelig computer må kigge op til tre gange for at finde den. Hvad med to qubits?',
      gæt: {
        valg: [
          { tekst: 'Ét kig er nok', efter: 'Prøv det!', svar: 'Ja, ét kig.' },
          { tekst: 'Også op til tre kig', efter: 'Prøv det!', svar: 'Nej, ét kig var nok.' },
        ],
      },
      gør: 'Tryk på en af kasserne, så stjernen bliver gemt i den. Tryk så Kig, og hold øje med bølgerne.',
      så: 'Ét kig, og det er rigtigt hver gang. Ved de tre forkerte kasser slukkede bølgerne hinanden, ligesom ved de mørke striber på bænken.',
      // Fælden "den prøver alle svar på én gang": Først når de forkerte er slukket, er der noget at læse
      mereSpørg: 'Prøvede den alle kasser på én gang?',
      mere: 'Ikke helt. Bølgen rammer alle fire kasser, men det er ikke nok: Måler man med det samme, får man en tilfældig kasse. Først når de forkerte er slukket, er der et svar at læse.',
      ord: [],
    },
  ],
};
