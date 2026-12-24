// Turen "Ind i asteroidebæltet" (docs/drejebog-asteroidebaeltet.md, afsnit 5, byggetrin A4). Ren data uden Three.js, så
// den kan testes i Node. Det, der rører scenen, står i js/asteroider/tur.js under samme trin-id.
// To gæt (stilguiden B4, 22. december 2026: 1-2 pr. tur): afstanden og kuglen. Begge svar ses i scenen lige efter.
// Tallene står i docs/fakta-asteroidebaeltet.md: 2 mio. km mellem klipper over 1 km (B6), 3 % af Månen og Ceres' andel (B2,
// B3), 3:1 og Jupiters træk (B10-B12), Rheasilvia 500 km og toppen over 20 km (V6, V7), meteoritterne (V10), saltet og
// saltvandet ca. 40 km nede (C10-C12), pletterne, ingen kendte (G2), 4,6 mia. år (B16), Dawn og Psyche (D7, P1-P4).

export const ASTEROIDEBÆLTET = {
  id: 'asteroidebaeltet',
  del: 'solsystem',
  fænomen: 'asteroider',
  titel: 'Ind i asteroidebæltet',
  om: 'hvorfor der ikke blev en planet mellem Mars og Jupiter',
  kernesætning: 'Asteroidebæltet er næsten tomt, og alt i det vejer mindre end Månen. Jupiters tyngdekraft rørte rundt i det, så klipperne aldrig blev til en planet.',
  opsamling: {
    hvorfor: 'Asteroiderne er rester fra dengang, planeterne blev bygget for ca. 4,6 milliarder år siden. Derfor kan de fortælle, hvad Jorden selv blev lavet af.',
    betydning: 'Dawn viste, at små kloder kan være mere end døde klipper. Vesta var engang så varm, at den smeltede, og Ceres har måske stadig saltvand inde i sig.',
  },
  trin: [
    {
      // Gæt 1. Svaret ses, når man er dykket ned til en klippe
      id: 'dyk',
      spørg: 'Her er asteroidebæltet: over en million klipper mellem Mars og Jupiter. Hvor langt tror du, der er mellem klipperne?',
      gæt: {
        alene: true,
        valg: [
          { tekst: 'Nogle meter, som i film', efter: 'Dyk ind og se!', svar: 'Meget, meget længere.' },
          { tekst: 'Nogle km', efter: 'Dyk ind og se!', svar: 'Meget længere.' },
          { tekst: 'Over en million km', efter: 'Dyk ind og se!', svar: 'Rigtigt!' },
        ],
      },
      gør: 'Tryk på den gule ring i bæltet.',
      så: 'Mellem klipper på over 1 km er der i snit ca. 2 millioner km. Det er ca. fem gange så langt som til Månen, så man ser næsten aldrig den næste.',
      mereSpørg: 'Hvorfor ser bæltet så tæt ud udefra?',
      mere: 'Udefra ser du tusindvis af klipper på én gang, og hver prik er tegnet langt større, end klippen er. Herinde er klipperne små, og rummet mellem dem er enormt.',
      ord: ['asteroidebaelte'],
    },
    {
      // Gæt 2. Månen står i rammen fra starten, og kuglen kommer ved siden af
      id: 'saml',
      spørg: 'Bæltet er altså næsten tomt. Hvis man samlede alle klipperne til én kugle, hvor stor ville den så blive?',
      gæt: {
        alene: true,
        valg: [
          { tekst: 'Større end Jorden', efter: 'Prøv det!', svar: 'Langt, langt mindre.' },
          { tekst: 'Som Månen', efter: 'Prøv det!', svar: 'Endnu mindre.' },
          { tekst: 'Mindre end Månen', efter: 'Prøv det!', svar: 'Rigtigt!' },
        ],
      },
      gør: 'Tryk på Saml dem alle, og hold øje med kuglen ved siden af Månen.',
      så: 'Kuglen er kun en tredjedel så bred som Månen. Alt i bæltet vejer ca. 3 % af Månen, og Ceres alene er over en tredjedel af det.',
      mereSpørg: 'Hvor blev resten af?',
      mere: 'Forskerne tror, at der var langt mere stof her, da planeterne blev bygget. Det meste er siden slynget væk. Hvem der gjorde det, ser du nu.',
      ord: [],
    },
    {
      id: 'huller',
      spørg: 'Klipperne kredser i hver sin afstand fra Solen. Mangler der nogen et sted?',
      gør: 'Træk den gule ring helt til højre, så klipperne bliver sorteret efter banens størrelse.',
      så: 'Der er huller! Ved det største går en klippe 3 gange rundt, mens Jupiter går 1. Jupiter trækker i den de samme steder igen og igen, til den slynges væk.',
      mereSpørg: 'Hvorfor blev der så ikke en planet?',
      mere: 'Jupiter blev tung meget tidligt. Dens træk fik klipperne til at fare så hurtigt, at de knustes, når de stødte sammen, i stedet for at klæbe sammen. Og det meste blev slynget væk.',
      ord: ['resonans'],
    },
    {
      id: 'vesta',
      spørg: 'To af klipperne nåede at blive små verdener. Rumsonden Dawn fløj først til Vesta. Den er skæv, for et stort stykke er slået af.',
      gør: 'Træk i Vesta, til du kan se den gule ring ved sydpolen.',
      så: 'Et kæmpe slag lavede krateret Rheasilvia. Det er ca. 500 km bredt, næsten lige så bredt som Vesta. Nogle af stumperne er faldet ned på Jorden som meteoritter.',
      mereSpørg: 'Hvad er bjerget i midten?',
      mere: 'Når noget rammer meget hårdt, springer bunden tilbage og rejser sig, lidt som vand, når en dråbe rammer. Her blev bjerget over 20 km højt, mere end dobbelt så højt som Mount Everest.',
      ord: ['meteorit'],
    },
    {
      id: 'ceres',
      spørg: 'Så fløj Dawn videre til Ceres, den største klode i bæltet. På vejen så den to lyse pletter, og ingen vidste, hvad de var.',
      gør: 'Tryk på pletten med den gule ring, og flyv ned i krateret.',
      så: 'Pletterne er salt. Saltvand fra ca. 40 km nede kom op gennem revner og fordampede, og saltet blev liggende.',
      mereSpørg: 'Er der stadig saltvand dernede?',
      mere: 'Det kan der godt være. Noget af saltet har stadig vand bundet i sig, og det forsvinder på nogle hundrede år. Så saltvandet må være kommet op for ganske nylig.',
      ord: ['dvaergplanet'],
    },
  ],
  // Vink, når man er på vej den forkerte vej (stilguiden B5)
  vink: {
    skinne: 'Træk ringen helt hen til højre.',
    syd: 'Træk den anden vej, så sydpolen kommer frem.',
  },
  slutTekst: 'Dawn kredser stadig om Ceres, slukket. Den næste sonde, Psyche, når i 2029 frem til en asteroide, der måske er af metal.',
};
