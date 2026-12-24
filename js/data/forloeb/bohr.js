// Forløbet "Det umulige atom" i bogen om Niels Bohr (Opdagelserne, docs/drejebog-bohr.md, afsnit 5). Ren data uden DOM, så det
// kan testes i Node. Trin 1 og 2 er fra B2 og trin 3 (reglen) og opsamlingen fra B3 (24. december 2026). Teksterne i trin 1 og 2
// må ikke røbe reglen. Det, der rører scenen, står i js/bog/bohr.js og js/bog/bohr-regel.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/bohr.md afsnit 1, 2 og 7. Skriv ikke, at Bohr forklarede noget: Han satte en regel.

const GÆT_FALD = {
  valg: [
    { tekst: 'Den bliver ved med at løbe rundt', svar: 'Det gør Månen jo. Men elektronen er elektrisk, og efter de regler koster det energi at dreje.' },
    // Bohr 1913, del I's indledning: banerne bliver mindre og mindre, til de er på størrelse med kernen
    { tekst: 'Den falder ind i kernen', svar: 'Rigtigt, og det var netop problemet.' },
  ],
};

const GÆT_REGEL = {
  valg: [
    { tekst: 'Elektronen må være alle steder', svar: 'Så kan den også falde jævnt, og lyset bliver en regnbue igen.' },
    { tekst: 'Den skal blive på én ring', svar: 'Så falder den ikke. Men så kommer der heller ikke noget lys.' },
    { tekst: 'Den må kun være på bestemte ringe og hopper imellem dem', svar: 'Rigtigt. Hvert hop giver én streg.' },
  ],
};

export const DET_UMULIGE_ATOM = {
  id: 'det-umulige-atom',
  del: 'opdagelser',
  titel: 'Det umulige atom',
  // Introduktionen i trin 1: "En tur i N trin om …"
  om: 'et atom, der ikke burde kunne findes',
  bagefter: 'Bagefter leger du frit.',
  kernesætning: 'Et atom efter de gamle regler falder sammen og giver en regnbue. Rigtig hydrogen giver fire streger. Det passede kun med en regel om bestemte ringe.',
  opsamling: {
    // Bohr 1913, s. 7: "in obvious contrast to the ordinary ideas of electrodynamics, but appears to be necessary …"
    hvorfor: 'Bohr skrev selv, at hans regel gik imod det, man vidste, men så ud til at være nødvendig. Nogle gange er det modigste at sige: Jeg ved ikke hvorfor, men det passer.',
    // Coster og de Hevesy fandt hafnium sidst i 1922 (Nature, 20. januar 1923). Hafnia er Københavns latinske navn
    betydning: 'Ni år efter brugte Bohr en bedre udgave af ringene til at sige, hvad grundstof 72 måtte ligne. To forskere i København fandt det og kaldte det hafnium efter byens latinske navn.',
  },
  // Vinkene (stilguiden B5, js/bog/bohr.js), kun mens trinet venter
  vink: {
    fald: 'Tryk på elektronen. Den har en lyseblå ring om sig.',
    roer: 'Tryk på røret ved den lyseblå ring.',
    regel: 'Læg et af de tre kort på atomet. Du kan også bare trykke på kortet.',
  },
  trin: [
    {
      id: 'fald',
      kapitel: 'Faldet',
      spørg: 'En elektron løber rundt om kernen. Når den drejer, sender den lys ud og mister energi. Det sagde reglerne i 1913. Hvad burde der så ske?',
      gæt: GÆT_FALD,
      gør: 'Tryk på elektronen ved den lyseblå ring, og slip den løs. Hold øje med lyset.',
      så: 'Den faldt helt ind, og lyset gled gennem alle farver. Sådan burde alle atomer gøre. Men du er her endnu!',
      mereSpørg: 'Hvor hurtigt ville det gå?',
      // Regnet i faktafilen: 1,6 · 10⁻¹¹ s fra a₀, og lyset når 4,7 mm imens
      mere: 'Et almindeligt hydrogenatom ville være væk, før lyset kunne nå en halv centimeter. Her går det meget langsommere, så du kan se det.',
      ord: [],
    },
    {
      id: 'roer',
      kapitel: 'Fire streger',
      spørg: 'Her er et rør med rigtig hydrogen (brint). Regnbuen viser, hvordan lyset burde være.',
      gør: 'Tænd for røret ved den lyseblå ring, og se, hvad det rigtige lys siger.',
      så: 'Ikke en regnbue, kun fire streger. Rigtige elektroner falder altså ikke jævnt ind.',
      mereSpørg: 'Hvad er det for et rør?',
      mere: 'Der er lidt hydrogen i glasset og strøm igennem. Strømmen giver elektronerne energi, og så lyser gassen. Du kan se flere rør i Lys og farver.',
      ord: [],
    },
    {
      id: 'regel',
      kapitel: 'Reglen',
      spørg: 'Atomet mangler en regel. Hvilken regel kan lave præcis de fire streger?',
      gæt: GÆT_REGEL,
      gør: 'Læg de tre kort på atomet, ét ad gangen: Træk et kort derhen, eller tryk på det. Hold dets lys op mod de rigtige streger.',
      så: 'Kun bestemte ringe passer, streg for streg. Bohr skrev reglen ned, selv om han ikke kunne forklare den.',
      mereSpørg: 'Var det bare et heldigt gæt?',
      // Hans konstant: ca. 3,1 · 10¹⁵ mod målt 3,290 · 10¹⁵ (faktafilen afsnit 1)
      mere: 'Han kunne regne efter. Bohr regnede stregernes plads ud fra tal, andre havde målt på helt andre måder. Han ramte ca. 6 % ved siden af, og så usikre var målingerne også dengang.',
      ord: [],
    },
  ],
};
