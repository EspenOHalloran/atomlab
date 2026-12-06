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
          { tekst: 'De skubber hinanden væk', efter: 'Prøv det!', svar: 'Nej. De deler elektronerne og hænger sammen.' },
          { tekst: 'De hænger sammen', efter: 'Prøv det!', svar: 'Ja, ved at dele elektronerne.' },
        ],
      },
      gør: 'Træk det ene atom hen til det andet.',
      så: 'De deler deres to elektroner. Begge kerner trækker i de to elektroner mellem dem, og det holder dem sammen. Det er et molekyle: H₂.',
      // B20: det svære bag et spørgsmål (to plus-kerner, der burde skubbe). Ikke "træk og skub er lige store" som grunden
      // (fakta-faelder.md, 29. november 2026): Teksten siger kun, hvad der sker (afstanden 0,74 Å). Ikke "parret" uforklaret
      // (prøven 6. december 2026): "de to elektroner"
      mereSpørg: 'Hvorfor skubber kernerne ikke hinanden væk?',
      mere: 'Det gør de, og elektronerne skubber også hinanden. Men de to elektroner er tit mellem kernerne, og begge kerner trækker i begge elektroner. Kommer kernerne for tæt på hinanden, vinder skubbet, så de bliver liggende i en bestemt afstand.',
      ord: ['molekyle'],
    },
    {
      id: 'vand',
      // B20: teksten peger på det, der blinker i scenen (en elektron uden partner blinker, js/molekyle3d.js)
      spørg: 'Oxygen har to elektroner uden partner: dem, der blinker. Hvor mange hydrogen kan det holde på?',
      gæt: {
        valg: [
          { tekst: 'Én', efter: 'Prøv det!', svar: 'Nej, to: én til hver elektron uden partner.' },
          { tekst: 'To', efter: 'Prøv det!', svar: 'Ja.' },
          { tekst: 'Tre', efter: 'Prøv det!', svar: 'Nej. Den tredje finder ingen elektron uden partner.' },
        ],
      },
      gør: 'Træk hydrogen hen til oxygen.',
      så: 'To. Nu har alle elektroner en partner. Det er vand, H₂O. Se, det er bøjet.',
      // Vinklen ca. 104,5° (gas). De to frie par skubber bindingerne sammen (den enkle model, VSEPR)
      mereSpørg: 'Hvorfor er vand bøjet?',
      mere: 'Oxygens fire andre yderste elektroner er allerede i par med hinanden. De to par skubber til bindingerne, så de to hydrogen ikke står på hver sin side. Vinklen er målt til ca. 104,5°.',
      ord: [],
    },
    {
      id: 'salt',
      spørg: 'Natrium har én elektron yderst, og chlor har syv. Hvad sker der, når de mødes?',
      gæt: {
        valg: [
          { tekst: 'De deler', efter: 'Prøv det!', svar: 'Nej. Elektronen hopper helt over til chlor.' },
          { tekst: 'Natrium giver chlor en elektron', efter: 'Prøv det!', svar: 'Ja, men først når de er tæt på.' },
        ],
      },
      gør: 'Træk natrium hen til chlor.',
      // Den rigtige rækkefølge: Elektronen hopper først, når atomerne er tæt på (harpunen). Hvor tæt, og at den tit slet
      // ikke hopper, står i "Ærligt talt" i "Giv elektroner" (docs/fable/E6-molekyler-noter.md, afsnit 2).
      // B20: navnet (ioner) til sidst i Så (før stod det først i trin 4). Hvorfor først tæt på: fakta-faelder.md (5,1 eV mod 3,6 eV)
      så: 'Tæt på hoppede elektronen over til chlor. Nu er natrium plus og chlor minus, og de trækker i hinanden: Det er ioner.',
      mereSpørg: 'Hvorfor hopper den først tæt på?',
      mere: 'Det koster lidt energi at flytte elektronen fra natrium til chlor. Først når de er tæt på hinanden, trækker plus og minus så meget i hinanden, at det betaler sig.',
      ord: ['ion'],
    },
    {
      id: 'krystal',
      spørg: 'Natrium og chlor er nu ioner, der holder sammen. Hvad sker der, når mange ioner mødes?',
      gæt: {
        valg: [
          { tekst: 'De sætter sig to og to', efter: 'Prøv det!', svar: 'Nej. Hver ion trækker i alle naboerne.' },
          { tekst: 'De lægger sig i ét stort mønster', efter: 'Prøv det!', svar: 'Ja.' },
        ],
      },
      gør: 'Byg krystallen.',
      så: 'Ikke to og to. Hver ion får seks naboer af den anden slags. Det er en krystal: køkkensalt.',
      mereSpørg: 'Hvorfor ikke to og to?',
      mere: 'En ion trækker ikke kun i sin partner, men i alle ioner af den anden slags omkring sig. Derfor samler de sig, så hver har mange modsatte naboer tæt på og sine egne længere væk.',
      ord: ['krystal'],
    },
  ],
};
