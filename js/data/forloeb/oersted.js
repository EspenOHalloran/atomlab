// Forløbet "Den urolige nål" i bogen om H.C. Ørsted (Opdagelserne, docs/drejebog-oersted.md, afsnit 5). Ren data uden DOM, så det
// kan testes i Node. Ø2 (23. december 2026) har trin 1 og 2, og Ø3 (samme dag) har trin 3 og 4 (tingene imellem og
// tråden under nålen) og opsamlingen. Det, der rører scenen, står i js/bog/oersted.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/oersted.md afsnit 2, 3 og 7. Skriv "kraften", ikke "magnetfeltet", og skriv, hvor minus sidder,
// når nålen drejer mod vest eller øst. Kun "1820", ingen dag.

const GÆT_TING = {
  valg: [
    { tekst: 'Ja, metallet', svar: 'Det skulle man tro, for metal kan skærme for elektrisk ladning, som den i en ballon, du har gnedet. Men nålen blev stående skævt.' },
    // Experimenta s. 2: "tabula ex porphyrita" (en plade af sten)
    { tekst: 'Ja, stenen', svar: 'Selv en plade af sten hjalp ikke.' },
    // s. 2: "Effectuum transitum per omnes has materias in electricitate et galvanismo antea nunquam observatum fuisse"
    { tekst: 'Nej, ingen af dem', svar: 'Rigtigt. Ørsted skrev, at sådan noget aldrig var set før med elektricitet.' },
  ],
};

const GÆT_UNDER = {
  valg: [
    { tekst: 'Drejer mod vest igen', svar: 'Det ville den, hvis tråden bare skubbede til den ene side. Men nu er nålen over tråden, og dér går kraften den anden vej.' },
    { tekst: 'Drejer mod øst', svar: 'Rigtigt, og det er det vigtigste spor i hele sagen.' },
    { tekst: 'Bliver stående', svar: 'Tråden er lige så tæt på som før, så kraften er der stadig. Den går bare den anden vej.' },
  ],
};

export const DEN_UROLIGE_NÅL = {
  id: 'den-urolige-naal',
  del: 'opdagelser',
  titel: 'Den urolige nål',
  // Introduktionen i trin 1: "En tur i N trin om …"
  om: 'en kompasnål, der ikke vil ligge stille',
  bagefter: 'Bagefter leger du frit.',
  // Kun det, turen har vist. Bogens hele kernesætning (ringen) kommer først, når gåden er løst (Ø4)
  kernesætning: 'Nålen drejede kun, når strømmen havde en hel vej rundt. Fem ting kunne ikke stoppe kraften, og over og under tråden gik den hver sin vej.',
  opsamling: {
    hvorfor: 'Ørsted kunne ikke se kraften, kun hvad den gjorde ved nålen. Sådan finder forskere stadig ud af det, ingen kan se.',
    // Nåletelegrafen (Wikipedia "Needle telegraph" og "Cooke and Wheatstone telegraph", læst 23. december 2026): Cooke og Wheatstones
    // fra 1837 var den første, der blev brugt i praksis, og engelske jernbaner brugte den fra omkring 1840. Morses virker på en anden måde
    betydning: 'En nål kan dreje, når nogen tænder for strømmen langt væk, og så kan den vise beskeder. Omkring 1840 begyndte engelske jernbaner at bruge telegrafer med sådan nogle nåle.',
  },
  // Vinkene (stilguiden B5, js/bog/oersted.js), kun mens trinet venter
  vink: {
    ende: 'Træk enden helt hen til den lyseblå ring på batteriet.',
    kasser: 'Fyld alle tyve. De tomme kasser har en lyseblå kant.',
    ting: 'Slip tingen midt på kompasset, så den ligger mellem tråden og nålen.',
    under: 'Træk tråden helt ud forbi kompassets kant. Så falder den ned og kan komme ind under.',
  },
  trin: [
    {
      id: 'kreds',
      kapitel: 'Midt i undervisningen',
      spørg: 'Ørsted er i gang med at undervise. Tråden ligger over nålen, men den ene ende er løs. Nålen peger mod nord og rører sig ikke.',
      gør: 'Træk trådens løse ende hen til batteriet ved den lyseblå ring. Hold øje med nålen.',
      så: 'Nålen rystede! Kun en lille smule, men først da strømmen havde en hel vej rundt.',
      mereSpørg: 'Hvorfor var det ikke set før?',
      // Experimenta s. 1: "circulo galvanico cluso, non aperto, ut frustra tentaverunt ... physici quidam celeberrimi"
      mere: 'Andre havde prøvet med et batteri, hvor trådene ikke var samlet. Så løber der ingen strøm, og nålen mærker ikke noget.',
      ord: [],
    },
    {
      id: 'kasser',
      kapitel: 'Tyve kasser',
      // Experimenta s. 1: tyve firkantede kasser af kobber, bygget sammen med vennen Esmarch
      spørg: 'Ørsted og hans ven Esmarch bygger et stort batteri af tyve kobberkasser. Der skal vand med syre i dem.',
      gør: 'Stryg hen over kasserne, så de bliver fyldt én for én. Hold øje med tråden og nålen.',
      // Experimenta s. 2: ca. 45° ved højst ¾ tomme. Mod vest, når minus er ved nålens nordende (s. 3)
      så: 'Nu gløder tråden! Med minus mod nord svinger nålen 45° mod vest. Jo stærkere batteri, jo mere drejer den.',
      mereSpørg: 'Hvorfor skulle tråden gløde?',
      // Ørsted 1821 og 1830 (docs/fakta-videnskabsfolk/oersted.md afsnit 3): Han ventede mest af en tråd, der glødede, og brugte derfor meget
      // tynde tråde. I juli så han, at tykkere tråde gav "much more effect"
      mere: 'Gløden viste, at batteriet var stærkt nok, for en strømmåler fandtes ikke endnu. Ørsted troede først, at det kun virkede, når tråden glødede. Men tykkere tråde virkede bedre. Det er strømmen, der tæller.',
      ord: [],
    },
    {
      id: 'imellem',
      kapitel: 'Glas, træ og sten',
      // Experimenta s. 2: "per vitrum, per metalla, per lignum, per aquam ... per lapides transeunt"
      spørg: 'Ørsted lægger ting mellem tråden og nålen: glas, træ, metal, vand og sten. Stopper én af dem kraften?',
      gæt: GÆT_TING,
      gør: 'Træk en ting ind over nålen. Prøv tre, eller læg to oven på hinanden.',
      så: 'Nålen blev stående skævt. Kraften gik lige igennem dem alle sammen.',
      mereSpørg: 'Kan intet stoppe den?',
      mere: 'Jo, jern kan ændre den. Jern bliver selv magnetisk og leder kraften en anden vej. Ørsted skrev bare "metal". Her er pladen af kobber.',
      ord: [],
    },
    {
      id: 'under',
      kapitel: 'Under nålen',
      spørg: 'Med tråden over nålen drejer den mod vest. Nu flytter Ørsted tråden ned under nålen. Hvad gør nålen?',
      gæt: GÆT_UNDER,
      gør: 'Træk tråden i den lyseblå prik: ud forbi kanten og ind under nålen.',
      // Experimenta s. 2: "omnes effectus idem sunt ac in plano super acum, tantummodo in directione inversa"
      så: 'Nålen drejede 45° mod øst, og minus er stadig mod nord. Over og under tråden skubber kraften hver sin vej!',
      mereSpørg: 'Trækker tråden ikke bare i nålen?',
      // s. 2: "itaque effectus attractioni minime tribui potest"
      mere: 'Det troede Ørsted heller ikke. Han flyttede tråden lidt mod øst og lidt mod vest, og nålen drejede stadig samme vej. Var det et træk, skulle den have vendt.',
      ord: [],
    },
  ],
};
