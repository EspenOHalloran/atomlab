// Forløbet "Lige hurtigt for alle" i bogen om Albert Einstein (Opdagelserne, docs/drejebog-einstein.md, afsnit 5). Ren data
// uden DOM, så det kan testes i Node. E2 (21. november 2026): fire trin og "Det så du". Vejene fra "Det så du" står i
// js/data/opdagelser/einstein.js (VEJE), og det, der rører scenen (toget, urene, vægten og satellitten), står i
// js/bog/einstein.js under samme trin-id.
// Fakta: docs/fakta-einstein-bog.md og drejebogen afsnit 15 (regnet efter i Python). De to regler står på s. 891-892, og
// reglen om lyset er, at farten ikke afhænger af, hvordan lampen bevæger sig (ikke "intet kan indhente lyset"). Rundturen
// står på s. 904-905. Ikke "en lampe i stikkontakten": Det er batteriet, der mister energien, og det er al energien (lys
// og varme). GPS-tallene er de samme som i Rumtid (js/kosmos/rumtid.js) og regnes i gpsUr.

export const LIGE_HURTIGT = {
  id: 'lige-hurtigt',
  del: 'opdagelser',
  titel: 'Lige hurtigt for alle',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'Einsteins idé om, at lyset er lige hurtigt for alle',
  bagefter: 'Bagefter bladrer du selv i bogen.',
  // Kernesætning A (jeres valg 21. november 2026, drejebogen afsnit 1 og 17). Den sidste sætning kom med i E4 (22. november
  // 2026), da alle tre sider med ligningerne var bygget
  kernesætning: 'Fordi lyset er lige hurtigt for alle, går et ur, der farer af sted, langsommere, og masse er energi (E = mc²). Ti år senere viste Einstein, at tunge ting også får tiden til at gå langsommere, og det skal GPS\'en i din telefon regne med. På de næste sider kan du læse de tre ligninger, som han selv skrev dem.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Einstein tænkte grundigt over noget, næsten alle tog for givet: hvad det vil sige, at to ting sker samtidig. Det spørgsmål ændrede, hvad vi mener med tid.',
    // B20 (30. november 2026): ikke "massen er blevet til energi". Energien, der sendes ud, tager sin masse med (som
    // ordbogens kernespaltning: "Forskellen er sendt ud som energi"), og det meste er stumpernes fart (ca. 169 af 202 MeV, Wikipedia "Uranium-235")
    betydning: 'I det små: Når en urankerne bliver spaltet, vejer stumperne tilsammen lidt mindre end før, for forskellen er sendt ud som energi, mest som fart. I det store: Hans tyngdeteori siger også, at der kan findes sorte huller og bølger i rumtiden. Bølgerne blev målt første gang i 2015, og det første billede af et sort hul kom i 2019.',
  },
  // Vinkene (stilguiden B5, js/bog/einstein.js), kun mens trinet venter
  vink: {
    tog: 'Lygterne tænder, når togets lygte er lige ud for en lygte på perronen.',
    gps: 'Træk satellitten helt op, hvor GPS-satellitterne kredser.',
  },
  trin: [
    {
      id: 'toget',
      kapitel: 'Bern, 1905: Toget og lyset',
      // B20 (30. november 2026): kortere, og med scenens ord ("Mål" ved flaget). Lygterne tænder, når togets lygte er ud for
      // en af perronens (js/bog/einstein.js, tænd)
      spørg: 'Toget kører forbi perronens lygter. Når togets lygte er lige ud for en af dem, tænder begge. Hvilket lys når Mål først?',
      gør: 'Tryk på Tænd begge, og se lysglimtene ved Mål.',
      // 25. december 2026 (eftersynet, fund 3): At lampens fart er ligegyldig, gælder også lyd. Det, der tvinger tiden til at
      // ændre sig i trin 2, er, at en i toget måler samme fart som dem på perronen (begge Einsteins regler sammen, s. 891-892)
      så: 'De når Mål samtidig: Lyset bliver ikke hurtigere af, at toget kører. Og det mærkelige: En, der sidder i toget, måler præcis samme fart.',
      // B20: hvorfor ikke som en bold. Reglen (s. 892) er, at lysets fart ikke afhænger af, hvordan lampen bevæger sig.
      // Målt fx med dobbeltstjerner (de Sitter 1913) og i 1964 på CERN med lys fra π⁰-mesoner over 6 GeV, altså over 99,97 %
      // af lysets fart (Alväger, Farley, Kjellman og Wallin, Physics Letters 1964, DOI 10.1016/0031-9163(64)91095-9): Lyset
      // var ikke hurtigere (fakta-videnskabsfolk/faktatjek-b20.md, session 8)
      mereSpørg: 'Hvorfor er lyset ikke som en bold?',
      mere: 'En bold, man kaster fremad fra toget, får togets fart med. Lyset gør ikke: Einsteins regel siger, at det farer lige hurtigt, uanset hvordan lampen bevæger sig. I 1964 målte man lys fra partikler, der fløj med næsten lysets fart, og det var ikke hurtigere end andet lys.',
      ord: [],
    },
    {
      id: 'rundtur',
      kapitel: 'Uret, der flyver en tur',
      // B20: kortere, og med scenens ord ("Hjemme" og "Fløjet" under urene)
      spørg: 'To ure går helt i takt. Uret Hjemme bliver her, og det andet flyver en hurtig tur rundt. Hvad viser det, når det er tilbage?',
      gæt: {
        valg: [
          { tekst: 'Det samme', svar: 'Det ville man tro. Men urene viser ikke det samme, når det ene har fløjet.' },
          { tekst: 'Mere tid', svar: 'Nej, det er omvendt: Uret, der fløj, har vist mindre tid.' },
          { tekst: 'Mindre tid', svar: 'Rigtigt gættet!' },
        ],
      },
      gør: 'Vælg en fart, tryk på Send af sted, og se Hjemme og Fløjet.',
      // Einstein, s. 904-905: et ur, der flyttes en tur rundt og kommer tilbage, er bagud. Ved 87 % viser det ca. halvt så
      // meget (9,9 mod 20 sekunder)
      så: 'Uret, der fløj, er bagud: Når lyset er lige hurtigt for alle, kan tiden ikke være det. Det er kernen i Einsteins relativitetsteori.',
      // B20: springet fra lyset til tiden er det svære. Lysuret som i Kosmos ("Hvordan kan det ske?", js/data/forloeb/tid.js)
      // med "set fra perronen" (regnet, ikke det, øjet ser, fælden i fakta-faelder.md). Alle ure om bord går ens, ellers
      // kunne man mærke farten (Einsteins første regel)
      mereSpørg: 'Hvorfor går det ur langsommere?',
      mere: 'Tænk på et lysur: et lysglimt, der hopper op og ned mellem to spejle. Farer uret af sted, løber glimtet set fra perronen på skrå, en længere vej, og lyset kan ikke løbe hurtigere. Så hvert tik tager længere tid, og alle andre ure, der farer med, går lige så langsomt.',
      // "lysur" prikket i mere (brugerens fund 8. december 2026: man kan ikke vide, hvad et lysur er)
      ord: ['relativitetsteori', 'lysur'],
      // Scene 2 i "Hvordan kan det ske?" (Kosmos, js/kosmos/tidhvorfor.js). Dér fører "‹ Tilbage til turen" hertil igen
      link: { tekst: 'Se lysuret ›', gaa: 'kosmos:tidhvorfor:lysur' },
    },
    {
      id: 'vaegten',
      kapitel: 'Batteriet på vægten',
      spørg: 'Batteriet på vægten får en lampe på 100 W til at lyse i en time. Lys og varme forsvinder ud i rummet. Bliver batteriet og lampen lettere?',
      gæt: {
        valg: [
          // Kun ét svar er rigtigt (Færre gæt PR 7, stilguiden B4). Så siger hvorfor
          { tekst: 'Nej', svar: 'Det ville man tro, for forskellen er alt for lille til at mærke eller veje.' },
          { tekst: 'Ja, en lille smule', svar: 'Rigtigt gættet!' },
        ],
      },
      // Med mærkets ord ("Lettere: 0 g" under vægten, B20)
      gør: 'Tryk på Spol en time, og se Lettere under vægten.',
      // 100 W · 3.600 s / c² = 4,0 · 10⁻¹² kg = 4 milliardtedele gram. Solen: 3,828 · 10²⁶ W / c² = 4,3 millioner ton/s
      // B20 (30. november 2026): Så er resultat, hvorfor og navn, og E = mc² forklares i "Hvad betyder E = mc²?" (jeres
      // ønske 22. november 2026: "Det skal forklares"). Ærligt forenklet: E er al energien i noget, der ligger stille
      // (hvileenergien), og massen "bliver" ikke til lys: Energien, der sendes ud, tager sin masse med
      så: 'Ja, men kun 4 milliardtedele gram, for lys og varme er energi, og energi har masse. Det er det, E = mc² siger.',
      mereSpørg: 'Hvad betyder E = mc²?',
      mere: 'E er al energien i noget, der ligger stille, som batteriet og lampen på vægten, m er dets masse, og c er lysets fart. Lysets fart gange sig selv er et kæmpe tal, så meget energi svarer kun til lidt masse. Alligevel lyser Solen så kraftigt, at den bliver over 4 millioner ton lettere hvert sekund.',
      ord: ['masse'],
    },
    {
      id: 'gps',
      kapitel: 'Uret højt oppe (1915)',
      // Ikke "derfor falder æblet" (fælden: gælder kun langsomme ting i svag tyngde). B20 (30. november 2026): kortere, og
      // først de to ure i scenen (de står i tegningen). 1915 står i scenens overskrift og Einstein i kernesætningen
      // Intet gæt (Færre gæt PR 7, stilguiden B4): To virkninger trækker hver sin vej, så Spørg siger dem begge, og urene
      // viser, hvornår højden vinder (fra ca. 3.200 km)
      spørg: 'Farten får satellittens ur til at gå langsommere. Men Jorden krummer rumtiden, så tiden går hurtigere højt oppe. Hvad betyder mest ved GPS?',
      // Med mærkets ord ("GPS, 20.200 km" på højdeskalaen, B20)
      gør: 'Træk satellitten op til GPS, og se, hvornår dens ur kommer foran.',
      // Som Rumtid: +45 for højden, −7 for farten, i alt 38 milliontedele sekund. Ca. 10 km er fejlen i afstanden til
      // satellitterne, ikke i stedet (docs/eftersyn-boeger/einstein.md, fund 1, jeres valg A 25. december 2026). B20 (30. november
      // 2026): hvorfor står i Så ("højden betyder mere end farten"), og tallene +45 og −7 står i scenen under tegningen.
      // Intet "Hvorfor …?" her: Med knappen blev bogens lærred 120 px højt på en telefon på højkant (testen opdagelser).
      // "Uden rettelse" med knappens ord i scenen. 4. december 2026 (Småting, "Dit gæt: …" foran svaret): "ca. 38
      // milliontedele sekund om dagen" er taget ud, for tallet står i scenen lige over (A1), og ellers blev lærredet
      // under 140 px på en telefon på højkant (testen opdagelser)
      så: 'Satellittens ur går hurtigst, for højt oppe betyder højden mere end farten. Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag.',
      ord: ['rumtid'],
    },
  ],
};
