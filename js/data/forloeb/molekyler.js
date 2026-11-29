// Forløbet "Når atomer mødes" i Molekyler (Serie 1, nr. 3). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen står i docs/drejebog-molekyler.md (afsnit 2) og skabelonen i docs/fable/E3-forloeb.md.
// Trin 1-2 foregår i "Del elektroner" og trin 3-4 i "Giv elektroner". Det, der rører scenen, står i js/molekyler-skaerm.js
// under samme trin-id. Fakta er tjekket i drejebogen (afsnit 6) og i docs/fakta-molekyler/faktatjek-forloeb.md.

export const MØDES = {
  id: 'molekyler',
  del: 'molekyler',
  titel: 'Når atomer mødes',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvad der sker, når atomer mødes',
  // Hele sætningen (den korte udgave skar netop det væk, der holder salt sammen). Metaller nævnes ikke.
  kernesætning: 'Atomer hænger sammen ved at dele eller give elektroner. I vand deler de. I salt har natrium givet chlor en elektron, så plus og minus trækker i hinanden.',
  // Plus og minus, og at de trækker i hinanden, kommer fra "Dit første atom"
  før: { id: 'foerste-atom', del: 'vaerksted', tekst: 'Tag "Dit første atom" først' },
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Natrium er et blødt metal, der fræser og kan bryde i brand i vand, og chlor er en giftig, gulgrøn gas. Sammen bliver de til køkkensalt, som du kan drysse på maden.',
    betydning: 'I det små: Fordi vand er bøjet, har det en svag plus-ende og en svag minus-ende. Derfor kan vand trække ionerne ud af en saltkrystal, så saltet opløses. I det store: Atomerne kan dele og give elektroner på så mange måder, at kemikerne har beskrevet over 200 millioner forskellige stoffer.',
  },
  trin: [
    {
      id: 'h2',
      spørg: 'To hydrogenatomer har hver én elektron. Hvad sker der, når de mødes?',
      gæt: {
        valg: [
          { tekst: 'De skubber hinanden væk', efter: 'Prøv det: Træk det ene atom hen til det andet.' },
          { tekst: 'De hænger sammen', efter: 'Prøv det: Træk det ene atom hen til det andet.' },
        ],
      },
      gør: 'Træk det ene atom hen til det andet.',
      så: 'De deler deres to elektroner. Begge kerner trækker i parret mellem dem, og det holder dem sammen. Det er et molekyle: H₂.',
      ord: ['molekyle'],
    },
    {
      id: 'vand',
      spørg: 'Oxygen har to elektroner uden partner. Hvor mange hydrogen kan det holde på?',
      gæt: {
        valg: [
          { tekst: 'Én', efter: 'Prøv det: Træk hydrogen hen til oxygen.' },
          { tekst: 'To', efter: 'Prøv det: Træk hydrogen hen til oxygen.' },
          { tekst: 'Tre', efter: 'Prøv det: Træk hydrogen hen til oxygen.' },
        ],
      },
      gør: 'Træk hydrogen hen til oxygen.',
      så: 'To. Nu har alle elektroner en partner. Det er vand, H₂O. Se, det er bøjet.',
      ord: [],
    },
    {
      id: 'salt',
      spørg: 'Natrium har én elektron yderst, og chlor har syv. Hvad sker der, når de mødes?',
      gæt: {
        valg: [
          { tekst: 'De deler', efter: 'Prøv det: Træk natrium hen til chlor.' },
          { tekst: 'Natrium giver chlor en elektron', efter: 'Prøv det: Træk natrium hen til chlor.' },
        ],
      },
      gør: 'Træk natrium hen til chlor.',
      // Den rigtige rækkefølge: Elektronen hopper først, når atomerne er tæt på (harpunen). Hvor tæt, og at den tit slet
      // ikke hopper, står i "Ærligt talt" i "Giv elektroner" (docs/fable/E6-molekyler-noter.md, afsnit 2).
      så: 'Tæt på hoppede elektronen over til chlor. Nu er natrium plus og chlor minus, og plus og minus trækker i hinanden.',
      ord: [],
    },
    {
      id: 'krystal',
      spørg: 'Atomer, der er plus eller minus, hedder ioner. Hvad sker der, når mange ioner mødes?',
      gæt: {
        valg: [
          { tekst: 'De sætter sig to og to', efter: 'Prøv det!' },
          { tekst: 'De lægger sig i ét stort mønster', efter: 'Prøv det!' },
        ],
      },
      gør: 'Byg krystallen.',
      så: 'Ikke to og to. Hver ion får seks naboer af den anden slags. Det er en krystal: køkkensalt.',
      ord: ['ion', 'krystal'],
    },
  ],
};
