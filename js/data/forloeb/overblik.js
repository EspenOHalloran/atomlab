// Forløbet "Rundt om Solen" på Solsystemets overblik (docs/drejebog-overblik.md, afsnit 2). Ren data uden Three.js, så
// det kan testes i Node. Det, der rører scenen (tryk, tidsskyderen, skalaen, dykket og vejene), står i
// js/solsystem/overblik-forloeb.js under samme trin-id. Trin 5 i drejebogen er "Det så du" (kernesætningen og vejene).
// Tallene står i drejebogens afsnit 4 (NSSDC): Merkur 365,25 / 88,0 = 4,15 omgange på et år, Neptun ca. 2° (360° / 164 år).
// Fodbolden (22 cm, Solen 1.392.700 km): Jorden 2,0 mm og 23,7 m væk (1 AU = 149.597.871 km).

export const OVERBLIK = {
  id: 'overblik',
  del: 'solsystem',
  fænomen: 'overblik', // overblikket i Solsystemet viser forløbet (js/faenomenskaerm.js vælger det)
  titel: 'Rundt om Solen',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'planeterne og deres vej rundt om Solen',
  kernesætning: 'Planeterne går rundt om Solen, de inderste hurtigst, og imellem dem er rummet næsten helt tomt.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Lige nu farer du med Jorden rundt om Solen med ca. 30 km i sekundet, uden at mærke det. Og det er Solens tyngdekraft, der holder alle planeterne på plads, også Neptun ca. 4,5 milliarder km ude.',
    // (Hvorfor de inderste er hurtigst, står i trin 2's "Hvorfor …?", så "I det små" siger noget nyt, B17)
    betydning: 'I det små: Isaac Newton viste i 1687, at den samme tyngdekraft, der får en bold til at falde, holder planeterne i deres baner. I det store: I over tusind år mente de fleste, at Solen og planeterne gik rundt om Jorden. Nicolaus Copernicus skrev i 1543, at det er omvendt, og det tog over hundrede år, før de fleste astronomer var enige.',
  },
  trin: [
    {
      id: 'jorden',
      spørg: 'Solen og de fire inderste planeter, som de står i dag. Hvilken er vores? Tryk på den.',
      // (gør vises ikke af klodsen, og trinet har ingen knapper: opfordringen står derfor i spørg, feedback 16. nov. 2026)
      gør: 'Tryk på Jorden.',
      så: 'Jorden er nummer tre af otte planeter. De går alle rundt om Solen, hver i sin bane.',
      ord: ['planet', 'bane'],
      // (skiltet "Jorden" i Så står i js/solsystem/overblik-forloeb.js, for kameraet trækker sig ud, og Jorden bliver lille)
    },
    {
      id: 'rundt',
      spørg: 'Planeterne går hele tiden rundt om Solen. Hvem kommer hurtigst rundt?',
      gæt: {
        valg: [
          { tekst: 'De inderste', efter: 'Prøv det!', svar: 'Ja. Jo tættere på Solen, jo hurtigere.' },
          { tekst: 'De yderste', efter: 'Prøv det!', svar: 'Det er lige omvendt: Neptun, den yderste, er langsomst.' },
          { tekst: 'Alle lige hurtigt', efter: 'Prøv det!', svar: 'Nej. De inderste er meget hurtigere.' },
        ],
      },
      // (skyderen viser kun datoen, så "skyderen nederst" er dens navn i teksten)
      gør: 'Træk skyderen nederst ét år frem.',
      så: 'Jorden kom én gang rundt: Det er et år. Merkur nåede over fire omgange, og Neptun flyttede sig næsten ikke.',
      // B20: Merkur 47,4 km/s, Neptun 5,43 km/s i middel (NSSDC, docs/fakta-solsystemet/del8-merkur-og-pluto.md)
      mereSpørg: 'Hvorfor er de inderste hurtigst?',
      mere: 'Tæt på Solen trækker dens tyngdekraft hårdest, så en planet derinde skal fare hurtigt sidelæns for ikke at falde ind mod Solen. Den har også en kortere vej rundt. Merkur farer ca. 47 km i sekundet, Neptun kun ca. 5.',
      ord: [],
    },
    {
      id: 'skala',
      spørg: 'Planeterne er pustet op og rykket sammen. Hvis Solen var en fodbold, hvor stor var Jorden så?',
      gæt: {
        // alene: Gættene og knappen i samme række fik linjen til at rulle på 844×390 (B20, 30. november 2026)
        alene: true,
        valg: [
          { tekst: 'En tennisbold', efter: 'Prøv det!', svar: 'Meget mindre.' },
          { tekst: 'En ært', efter: 'Prøv det!', svar: 'Mindre endnu.' },
          { tekst: 'Et knappenålshoved', efter: 'Prøv det!', svar: 'Ja, ca. 2 mm.' },
        ],
      },
      gør: 'Tryk på Rigtig størrelse og afstand.',
      så: 'Et knappenålshoved, 24 meter fra fodbolden. Derfor er planeterne væk nu. Selv Solen er kun en lysprik.',
      ord: [],
    },
    {
      // Wow-øjeblikket: dykket fra hele Solsystemet ned til Jorden i den rigtige skala (ca. 8 sekunder)
      id: 'dyk',
      spørg: 'Jorden er derinde, tæt ved Solen. Find den, og tryk på ringen.',
      gør: 'Tryk på Jordens ring.',
      // Så kommer før "Det så du" (kernesætningen), fordi det sidste trin har en Så-tekst (js/forloeb.js)
      så: 'Der er Jorden. Hele vejen herind var der ingenting. Mellem planeterne er der næsten kun tomt rum.',
      ord: [],
    },
  ],
  // Man kan ikke fejle: et tryk på en anden klode i trin 1 (drejebogen, "Man kan ikke fejle")
  forkert: {
    solen: 'Det er Solen. Jorden er den blå, nummer tre fra Solen.',
    merkur: 'Det er Merkur, den inderste. Jorden er den blå, nummer tre fra Solen.',
    venus: 'Det er Venus. Jorden er den blå, nummer tre fra Solen.',
    mars: 'Det er Mars, den røde. Jorden er den blå, nummer tre fra Solen.',
    ude: (navn) => `Det er ${navn}, langt ude. Jorden er den blå, nummer tre fra Solen.`,
    dyk: 'Jorden er i den lille ring tæt ved Solen. Prøv igen.',
  },
  besøgTekst: 'Tryk på en planet for at flyve derind.',
};
