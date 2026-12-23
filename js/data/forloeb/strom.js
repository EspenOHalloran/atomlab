// Turen "Nålen og ledningen" i Strøm og magneter (docs/plan-strom.md). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen: docs/drejebog-strom.md afsnit 3 (trin 1-3. Trin 4 og 5 med spolen og vindmøllen kommer i PR 2, og så hedder turen
// "Nålen og spolen"). Det, der rører scenen, står i js/strom.js under samme trin-id. Fakta: docs/fakta-strom-og-lys.md afsnit 2-4.
export const NÅLEN = {
  id: 'naalen',
  del: 'strom',
  titel: 'Nålen og ledningen',
  om: 'hvordan strøm kan flytte en nål uden at røre den',
  kernesætning: 'Strøm laver magnetisme. Det usynlige mønster rundt om ledningen hedder et magnetfelt.',
  opsamling: {
    hvorfor: 'Før 1820 mente mange forskere, at strøm og magneter var to helt forskellige ting. En lille nål viste, at de hører sammen.',
    betydning: 'I det små: Strøm, der skubber til magneter, får motoren i en elbil til at dreje. I det store: Dybt nede i Jorden løber der strøm i flydende jern. Den laver det magnetfelt, der får kompasset til at pege mod nord.',
  },
  trin: [
    {
      id: 'taend',
      fokus: 'hele',
      spørg: 'Kompasnålen er en lille magnet, der peger mod nord. Ledningen over den er af kobber, som ikke er magnetisk. Hvad gør nålen, når der løber strøm i ledningen?',
      gæt: {
        valg: [
          { tekst: 'Ingenting', efter: 'Prøv det!', svar: 'Det lyder rimeligt, for kobber er ikke magnetisk. Men strømmen ændrer noget.' },
          { tekst: 'Den løftes op mod ledningen', efter: 'Prøv det!', svar: 'Noget flytter nålen, men ikke op mod ledningen. Den drejer til siden.' },
          { tekst: 'Den drejer til siden', efter: 'Prøv det!', svar: 'Rigtigt, og ingen rører den.' },
        ],
      },
      gør: 'Tryk på afbryderen ved den gule ring.',
      så: 'Nålen drejer væk fra nord! En ledning med strøm virker som en magnet. Danskeren H.C. Ørsted viste det i 1820.',
      mereSpørg: 'Hvad er strøm?',
      mere: 'Strøm er elektroner, der flytter sig. Ledningen er fuld af elektroner hele tiden, og batteriet skubber hele rækken frem på én gang.',
      ord: ['stroem'],
    },
    {
      id: 'vend',
      fokus: 'hele',
      spørg: 'Se på elektronerne: De løber fra den ene ende af batteriet, gennem ledningen og tilbage til den anden.',
      gør: 'Vend batteriet ved den gule ring, og hold øje med nålen.',
      så: 'Nålen svinger over til den anden side. Strømmens retning bestemmer, hvilken vej magnetismen drejer nålen.',
      mereSpørg: 'Hvorfor løber de nu den anden vej?',
      mere: 'Batteriets minus skubber elektroner ud i ledningen, og plus trækker dem ind. Når batteriet vender, bytter plus og minus plads, og hele rækken løber den modsatte vej.',
      ord: [],
    },
    {
      id: 'ringe',
      fokus: 'ringe',
      spørg: 'Nu ser du langs ledningen. Nålen er taget ud af kompasset, så den kan pege alle veje. Hvordan ser magnetismen ud rundt om ledningen?',
      gør: 'Træk nålen en hel tur rundt om ledningen. Den efterlader små nåle.',
      så: 'De små nåle danner ringe om ledningen. Det usynlige mønster, de viser, hedder et magnetfelt.',
      mereSpørg: 'Hvorfor peger de ikke ind mod ledningen?',
      mere: 'Magnetfeltet går rundt om ledningen, ikke ind mod den. Derfor drejede nålen til siden før og blev ikke løftet op. Her er Jordens træk slukket, så du ser ledningens magnetfelt alene.',
      ord: ['magnetfelt'],
    },
  ],
};
