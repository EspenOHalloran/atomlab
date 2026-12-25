// Forløbet "Stenen og Månen" i bogen om Isaac Newton (Opdagelserne, docs/drejebog-newton.md, afsnit 5). Ren data uden DOM,
// så det kan testes i Node. N2 (22. december 2026) har trin 1 og 2 og "Det så du", N3 har trin 3 (ud til Månen), og N3b
// (23. december 2026) har trin 4 (de to ure). Det, der rører scenen (stikket, stenen, sporet og flaget), står i js/bog/newton.js under samme trin-id, og
// banerne i js/data/opdagelser/newton.js.
// Fakta: docs/fakta-videnskabsfolk/newton.md og drejebogens afsnit 14. Skriv "stenen", aldrig en kanon: Newton skrev "a
// stone" (A Treatise of the System of the World, 1728, s. 5-7). Ingen tekst siger, hvad der sker ved 9-11 km i sekundet.
//
// Gættet i trin 2 er udgave A (valgt af orkestratoren 22. december 2026, brugeren er spurgt). Den gamle udgave B var
// "Hvorfor falder Månen ikke ned?" (nu bogens spørgsmål på forsiden). Skal der skiftes, er det kun GÆT_8 og trinets spørg.
// Det samme gælder trin 4 (GÆT_URE). Den gamle udgave B var "Hvor meget svagere er tyngden ved Månen?" (nu gådens del 1).

const GÆT_8 = {
  valg: [
    // 7 km/s når 6.200 km (56° rundt), så "den anden side af Jorden" passer ikke på nogen hel fart (7,45 når 146° rundt). Den lander under 7,46 km/s
    { tekst: 'Den lander på den anden side af Jorden', svar: 'Ved 7 km i sekundet lander den stadig. Men med 8 når Jorden at runde væk under den.' },
    { tekst: 'Den kommer tilbage til bjerget', svar: 'Den kom bagfra, og den havde lige så meget fart på som i begyndelsen.' },
    // Over 10,76 km/s flyver den væk
    { tekst: 'Den flyver væk og kommer aldrig igen', svar: 'Så skal den have endnu mere fart på. Med 8 km i sekundet holder tyngden den fast.' },
  ],
};

const GÆT_URE = {
  valg: [
    // 4,9 m / 3.600 = 1,36 mm
    { tekst: 'Et par millimeter', svar: 'Så lidt falder den på ét sekund, kun 1,4 millimeter. På et helt minut bliver det til meget mere.' },
    // (tallet står i spørgsmålet, og et kort svar giver scenen en række mere på en lille telefon)
    { tekst: 'Lige så langt', svar: 'Newton fik det samme, og det var ikke et tilfælde.' },
    // 1,023 km/s · 60 s = 61 km
    { tekst: 'Flere kilometer', svar: 'Månen farer 61 km frem på et minut, men den falder kun 4,9 meter.' },
  ],
};

export const STENEN_OG_MÅNEN = {
  id: 'stenen-og-maanen',
  del: 'opdagelser',
  titel: 'Stenen og Månen',
  // Introduktionen i trin 1: "En tur i N trin om …" (drejebogen afsnit 5)
  om: 'en sten, et bjerg og Månen',
  bagefter: 'Bagefter leger du frit.',
  // Kernesætningen (jeres valg 17. november 2026, drejebogen afsnit 1), med "du" i "Det så du"
  kernesætning: 'Det, der får en sten til at falde, er det samme, som holder Månen i dens bane. Newton regnede efter, og tallene passede, og du kan selv se den samme kraft styre planeterne om Solen.',
  // Opsamlingen (stilguiden B17, drejebogen trin 5). Rumstationen: ca. 7,7 km/s og knap 93 minutter pr. omgang (NASA)
  opsamling: {
    hvorfor: 'Rumstationen er sådan en sten: Den farer knap 8 km i sekundet og falder hele tiden rundt om Jorden. Derfor svæver astronauterne: De falder sammen med den.',
    betydning: 'Siden oldtiden mente mange lærde, at himlen fulgte andre regler end Jorden. Newton viste, at stenen, Månen og planeterne følger de samme.',
  },
  // Vinkene (stilguiden B5, js/bog/newton.js), kun mens trinet venter
  vink: {
    kort: 'Træk ringen længere væk fra bjerget, og slip.',
    samme: 'Samme fart giver samme sted. Træk kortere eller længere.',
    ud: 'Månen er længere ude. Træk ringen videre mod højre.',
  },
  trin: [
    {
      id: 'bjerg',
      kapitel: 'Et meget højt bjerg',
      spørg: 'Newton tænkte på en sten, man kaster fra et meget højt bjerg. Hold øje med, hvor den lander.',
      gør: 'Træk stenen tilbage ved den lyseblå ring, og slip. Kast tre gange med hver sin fart.',
      så: 'Stenen falder hver gang. Men jo mere fart den har, jo længere når den, og imens runder Jorden væk under den.',
      mereSpørg: 'Kan man kaste sådan?',
      mere: 'Så højt et bjerg findes ikke, og luften ville bremse stenen. Newton skrev selv, at man skal tænke sig, at der ingen luft er.',
      ord: [],
    },
    {
      id: 'rundt',
      kapitel: '8 km i sekundet',
      spørg: 'Nu kaster du med 8 km i sekundet. Hvad sker der med stenen?',
      gæt: GÆT_8,
      gør: 'Tryk Kast, og hold øje med bjerget.',
      // Ikke "lige så hurtigt": Banen er en ellipse (510 km oppe ved bjerget og 2.122 km på den anden side), ikke en cirkel
      så: 'Stenen kom hele vejen rundt og tilbage til bjerget! Den falder stadig, men Jorden når hele tiden at runde væk under den.',
      mereSpørg: 'Hvorfor rammer den aldrig?',
      // I 510 km højde falder stenen 4,2 m det første sekund (4,9 m ved jorden), og jorden runder 5,0 m på 8 km
      mere: 'I det første sekund falder stenen 4-5 meter. Men den når også 8 km frem, og på 8 km runder Jorden ca. 5 meter nedad. Så stenen rammer ikke jorden.',
      ord: [],
    },
    {
      id: 'ud',
      kapitel: 'Ud til Månen',
      // "Newton flyttede stenen længere ud": A Treatise of the System of the World (1728), s. 6-7: "from greater heights ... as
      // many semi-diameters of the Earth"
      spørg: 'Newton flyttede stenen længere og længere ud. Hold øje med farten, og med hvor lang tid en omgang tager.',
      gør: 'Tag fat i den lyseblå ring, og træk den ud til Månen.',
      // 1,0 km/s og 27,4 døgn i 60,3 jordradier. Månen: 27,3 døgn
      så: 'Herude er stenen 27 døgn om at komme rundt, ligesom Månen. Månen er som stenen: Den falder hele tiden, men den rammer aldrig.',
      mereSpørg: 'Hvad hvis den ikke faldt?',
      mere: 'Så ville Månen fare lige ud ad den stiplede linje og blive væk. Tyngden trækker den hele tiden væk fra linjen, og derfor bliver banen rund.',
      ord: ['tyngdekraft'],
    },
    {
      id: 'ure',
      kapitel: 'To ure',
      spørg: 'Trækker den samme kraft i stenen og Månen? En sten falder 4,9 meter på ét sekund. Hvor langt falder Månen på ét minut?',
      gæt: GÆT_URE,
      gør: 'Tryk Slip begge, og se de to ure.',
      // Principia (1687), bog 3, sætning 4: Månen falder 15 1/12 fod på et minut, og en sten det samme på et sekund, så det er
      // "den samme kraft", der hedder tyngde (docs/fakta-videnskabsfolk/newton.md)
      så: 'Lige så langt: 4,9 meter! Newton regnede efter: Det er den samme kraft, men så langt ude er den svagere.',
      mereSpørg: 'Hvorfor et minut og et sekund?',
      // Siger ikke, hvor meget svagere: Det er gådens del 1 (N4, valgt af orkestratoren 23. december 2026, kan ændres af jer)
      mere: 'På ét sekund falder Månen kun 1,4 millimeter. Derfor skal den have et helt minut for at nå lige så langt som stenen. Hvor meget svagere er tyngden så derude? Det finder du ud af i Månetesten.',
      ord: ['tyngdekraft'],
    },
  ],
};
