// Turen "Nålen og spolen" i Strøm og magneter (docs/plan-strom.md). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen: docs/drejebog-strom.md afsnit 3. Det, der rører scenen, står i js/strom.js under samme trin-id. Fakta: docs/fakta-strom-og-lys.md afsnit 2-5.
export const NÅLEN = {
  id: 'naalen',
  del: 'strom',
  titel: 'Nålen og spolen',
  om: 'hvordan strøm og magneter hører sammen',
  kernesætning: 'Strøm laver magnetisme, og en magnet, der bevæger sig, laver strøm. Sådan laver en vindmølle strøm.',
  opsamling: {
    hvorfor: 'Før 1820 mente mange forskere, at strøm og magneter var to helt forskellige ting. Nu har du set, at de hører sammen begge veje.',
    betydning: 'I det små: Strøm, der skubber til magneter, får motoren i en elbil til at dreje. I det store: Det meste af strømmen i verden kommer fra generatorer. De sidder i vindmøller, i vandkraftværker og i kraftværker, hvor damp drejer dem.',
  },
  trin: [
    {
      id: 'taend',
      fokus: 'hele',
      spørg: 'Kompasnålen peger mod nord. Ledningen over den er af kobber, som ikke er magnetisk. Hvad gør nålen, når der løber strøm?',
      gæt: {
        valg: [
          { tekst: 'Ingenting', efter: 'Prøv det!', svar: 'Det lyder rimeligt, for kobber er ikke magnetisk. Men strømmen ændrer noget.' },
          { tekst: 'Den drejer til siden', efter: 'Prøv det!', svar: 'Rigtigt, og ingen rører den.' },
          { tekst: 'Den løftes op mod ledningen', efter: 'Prøv det!', svar: 'Noget flytter nålen, men ikke op mod ledningen. Den drejer til siden.' },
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
    {
      id: 'spole',
      fokus: 'spole',
      spørg: 'Her er en magnet, en lampe og en spole: en ledning, der er viklet i mange ringe. Kan lampen lyse uden batteri?',
      gæt: {
        valg: [
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Jo, den kan! Når magneten bevæger sig, skubber den selv til elektronerne.' },
          { tekst: 'Ja, når magneten bevæger sig', efter: 'Prøv det!', svar: 'Rigtigt! Ligger den stille, sker der ingenting.' },
          { tekst: 'Ja, når magneten ligger i spolen', efter: 'Prøv det!', svar: 'Magneten lå i spolen fra starten, og lampen var slukket. Den skal bevæge sig.' },
        ],
      },
      gør: 'Træk magneten ud og ind af spolen.',
      så: 'Lampen lyser kun, mens magneten bevæger sig: rødt den ene vej, grønt den anden. Jo hurtigere, jo stærkere. Du laver strøm!',
      mereSpørg: 'Hvorfor kun, mens magneten bevæger sig?',
      mere: 'De blå linjer viser magnetens magnetfelt. Når magneten bevæger sig, ændrer feltet inde i spolen sig, og det skubber til elektronerne i ledningen. Ligger magneten stille, ændrer intet sig, og elektronerne får intet skub.',
      ord: ['spole'],
    },
    {
      id: 'moelle',
      fokus: 'moelle',
      spørg: 'I toppen af den lille vindmølle sidder en magnet mellem to spoler. Hvad kan dreje den hele dagen, uden at din finger bliver træt?',
      gør: 'Stryg hen over vingerne ved den gule ring, så møllen drejer. Hold øje med lampen.',
      så: 'Vinden drejer magneten forbi spolerne, og der kommer strøm. Magnet og spoler er tilsammen en generator. Sådan laver en vindmølle strøm.',
      mereSpørg: 'Hvorfor skifter lampen farve?',
      mere: 'Det er ligesom før: Når den røde ende er på vej hen mod den øverste spole, bliver elektronerne skubbet den ene vej. Når den er på vej væk, bliver de skubbet den anden vej. Strømmen i stikkontakten skifter også retning hele tiden, 100 gange i sekundet.',
      ord: ['generator'],
    },
  ],
};
