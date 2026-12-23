// Forløbet "Den urolige nål" i bogen om H.C. Ørsted (Opdagelserne, docs/drejebog-oersted.md, afsnit 5). Ren data uden DOM, så det
// kan testes i Node. Ø2 (23. december 2026) har trin 1 og 2 og en "Det så du", der kun siger det, de to trin har vist. Ø3 giver
// trin 3 og 4 (tingene imellem og tråden under nålen) og drejebogens rigtige opsamling. Det, der rører scenen, står i
// js/bog/oersted.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/oersted.md afsnit 2, 3 og 7. Skriv "kraften", ikke "magnetfeltet", og skriv, hvor minus sidder,
// når nålen drejer mod vest eller øst. Kun "1820", ingen dag.

export const DEN_UROLIGE_NÅL = {
  id: 'den-urolige-naal',
  del: 'opdagelser',
  titel: 'Den urolige nål',
  // Introduktionen i trin 1: "En tur i N trin om …"
  om: 'en kompasnål, der ikke vil ligge stille',
  bagefter: 'Bagefter leger du frit.',
  // Kun det, trin 1-2 har vist. Bogens hele kernesætning (ringen) kommer først, når gåden er løst (Ø4)
  kernesætning: 'Nålen drejede kun, når strømmen havde en hel vej rundt. Og jo stærkere batteriet var, jo mere drejede den.',
  opsamling: {
    hvorfor: 'Ørsted kunne ikke se kraften fra tråden. Han kunne kun se, hvad den gjorde ved nålen. Sådan finder forskere stadig ud af det, ingen kan se.',
    // Johann Schweigger viste sin "multiplikator" i Halle 16. september 1820 (National MagLab, Wikipedia "Galvanometer"): en nål i en
    // spole. Telegrafen (drejebogen) kommer i Ø3, når den er tjekket
    betydning: 'En nål, der drejer, viser, at der løber strøm. Allerede samme år byggede en tysk forsker et apparat med en nål, der kunne vise meget svage strømme.',
  },
  // Vinkene (stilguiden B5, js/bog/oersted.js), kun mens trinet venter
  vink: {
    ende: 'Træk enden helt hen til den lyseblå ring på batteriet.',
    kasser: 'Fyld alle tyve. De tomme kasser har en lyseblå kant.',
  },
  trin: [
    {
      id: 'kreds',
      kapitel: 'Midt i timen',
      spørg: 'Tråden ligger over nålen, men den ene ende er løs. Nålen peger mod nord og rører sig ikke.',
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
      mere: 'Det var Ørsteds måde at se på, om batteriet var stærkt nok. En strømmåler fandtes ikke endnu.',
      ord: [],
    },
  ],
};
