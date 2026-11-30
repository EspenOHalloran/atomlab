// Forløbet "Himlens ur" i bogen om Ole Rømer (Opdagelserne, docs/drejebog-roemer.md, afsnit 5). Ren data uden DOM, så
// det kan testes i Node. R2 (28. november 2026) har drejebogens fire trin og "Det så du". Vejene fra "Det så du" står i
// js/data/opdagelser/roemer.js (VEJE). Det, der rører scenen (kikkerten, banerne ovenfra, lysglimtet og uret), står i
// js/bog/roemer.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/roemer.md. Io går rundt på ca. 42½ time (bladet s. 893, afsnit 2). Rømer havde sagt
// det til Akademiet "fra begyndelsen af september" (s. 894), ikke "den 16. november". Bladet siger "observed at Paris",
// så "man kigger efter", ikke "Rømer kigger". Klokkeslættet står kun i scenens ur (17.35.45 som i bladet), i teksten
// "lidt over halv seks", fordi Rømers egen liste ser ud til at sige 5.45.35 (afsnit 3). Han viste, at forskellen ikke
// kunne komme af Io's egen bane (s. 894). Tiderne for lyset (36 og 46 minutter) er nutidens tal (Horizons, afsnit 4).

export const HIMLENS_UR = {
  id: 'himlens-ur',
  del: 'opdagelser',
  titel: 'Himlens ur',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvordan Rømer opdagede, at lyset tager tid',
  bagefter: 'Bagefter bladrer du selv i bogen.',
  // Kernesætning A (jeres svar 21. november 2026, drejebogen afsnit 1 og 16)
  kernesætning: 'Io kom for sent, når Jorden var langt fra Jupiter, for så skulle lyset rejse længere. Lyset bruger altså tid. Det viste Rømer i 1676, og jeg har selv set Io forsvinde i Jupiters skygge.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Før Rømer mente mange, at lyset kom frem i samme øjeblik, det blev tændt. Han viste det modsatte med et ur, ingen kan røre ved: en måne om Jupiter.',
    betydning: 'I det små: I dag bruger vi lysets fart til at bestemme, hvor lang en meter er. I det store: Når vi kigger ud i rummet, ser vi tilbage i tiden. Lyset fra den nærmeste stjerne efter Solen har været over fire år undervejs, og lyset fra de fjerneste galakser milliarder af år.',
  },
  // Vinkene (stilguiden B5, js/bog/roemer.js), kun mens trinet venter
  vink: {
    juli: 'Tæt på Jupiter kommer Io lidt før tabellen. Træk nu Jorden frem til november.',
    ikkeSes: 'Nu står Jupiter bag Solen og kan ikke ses. Træk Jorden tilbage til november.',
    augustFørst: 'Godt. Prøv nu med Jorden i november.',
    novemberFørst: 'Godt. Prøv nu med Jorden i august.',
    nu: 'Nu skulle den komme …',
    ikkeEndnu: 'Ikke endnu.',
  },
  trin: [
    {
      id: 'skyggen',
      kapitel: 'Paris, 1676: Himlens ur',
      spørg: 'Jupiters fire store måner går rundt om Jupiter som visere på et ur. Den inderste hedder Io. Følg den i kikkerten.',
      gør: 'Træk tiden frem, til der sker noget med Io.',
      // "hver 42½ time": fra formørkelse til formørkelse (bladet s. 893, NSSDC)
      så: 'Io gled ind i Jupiters skygge og blev væk: en formørkelse. Det sker hver 42½ time, så man kan stille uret efter den.',
      ord: ['formoerkelse'],
    },
    {
      id: 'sent',
      kapitel: 'For tidligt og for sent',
      // B20 (30. november 2026): kortere og først det, scenen viser (Jorden i august ved "aug.", Jupiter er B som i Rømers
      // Fig. 11, og linjen under siger "Io kommer til tiden"). Tabellen er regnet ud fra august (js/bog/roemer.js)
      spørg: 'I august er Jorden tæt på Jupiter (B), og Io kommer ud af skyggen, når tabellen siger. Hvad sker der, når Jorden fjerner sig?',
      gæt: {
        // Det rigtige svar står ikke samme sted i de tre gæt (som hos Tycho)
        valg: [
          { tekst: 'Io kommer til tiden', svar: 'Nej. Io går lige hurtigt, men vi ser den komme senere og senere.' },
          { tekst: 'Io kommer for sent', svar: 'Rigtigt gættet!' },
          { tekst: 'Io kommer for tidligt', svar: 'Nej, det gør den, når Jorden kommer tættere på Jupiter.' },
        ],
      },
      gør: 'Træk Jorden frem til november, og se de to ure.',
      // "kommer den tidligere": Tabellen i scenen er regnet ud fra august, så Io kommer kun før tabellen tæt på juli
      så: 'Jo længere Jorden kommer fra Jupiter, jo senere kommer Io. Når Jorden nærmer sig igen, kommer den tidligere.',
      ord: [],
    },
    {
      id: 'hvorfor',
      kapitel: 'Hvorfor?',
      spørg: 'Io går lige hurtigt rundt hele tiden. Hvorfor ser vi den så komme for sent i november?',
      gæt: {
        // Alene: Med svarene og knapperne "Io kommer ud", "August" og "November" rullede linjen på 844×390 (B20)
        alene: true,
        valg: [
          { tekst: 'Io går langsommere', svar: 'Nej. Rømer viste, at det ikke kunne komme af Io\'s egen bane.' },
          { tekst: 'Urene går forkert', svar: 'Nej. Så ville Io ikke komme for sent netop, når Jorden er langt væk.' },
          { tekst: 'Lyset skal rejse længere', svar: 'Rigtigt gættet!' },
        ],
      },
      // Med knappernes ord og stopurets navn i tegningen (B20)
      gør: 'Tryk på Io kommer ud i August og i November, og se Stopuret.',
      // Resultat, hvorfor og navn (B11, B20): 35,8 og 45,9 minutter (Horizons, fakta-videnskabsfolk/roemer.md afsnit 4)
      så: 'I november er lysglimtet ca. 46 minutter om turen, i august 36, for vejen er længere. Lyset bruger altså tid.',
      // B20: Hvorfor man ikke mærker det i hverdagen. 299.792 km/s / 40.075 km = 7,5 gange rundt om Jorden. Jupiter var
      // 644 mio. km væk 14. august og 825 mio. km 9. november 1676 (hele turens tid mindst 619), forskellen 181 mio. km og
      // 10,1 minut (Horizons, afsnit 4). "var": Ved de nærmeste oppositioner er Jupiter kun ca. 590 mio. km væk.
      // Nutidens tal, ikke Rømers (fælden "Rømer målte lysets fart"), og scenen siger det samme under mærkerne
      mereSpørg: 'Hvorfor tænder en lampe så på et øjeblik?',
      mere: 'Lyset er så hurtigt, at det kan nå over syv gange rundt om Jorden på ét sekund. Men Jupiter var over 600 millioner km væk, så dér blev det til minutter. I november var Jorden ca. 180 millioner km længere fra Jupiter end i august, og det tager lyset ca. 10 minutter.',
      ord: [],
    },
    {
      id: 'november',
      kapitel: 'Den 9. november 1676',
      // B20 (30. november 2026): kortere, og først det, scenen viser (kikkerten og "Tabellen: 17.25.45" under uret, tallet
      // står kun i scenen). "Siden september": bladet siger "fra begyndelsen af september" (s. 894), ikke en dato i november
      spørg: 'Aftenen den 9. november kigger man efter Io. Siden september har Rømer sagt: ca. 10 minutter efter tabellen. Hvad tror du, der sker?',
      gæt: {
        // Alene: Med svarene og knappen "Der er Io!" rullede linjen på 844×390. Uret starter først efter gættet (B13)
        alene: true,
        valg: [
          { tekst: 'Ca. 10 minutter for sent', svar: 'Rigtigt gættet!' },
          { tekst: 'Når tabellen siger', svar: 'Nej. Den kom 10 minutter senere, som Rømer havde sagt.' },
          { tekst: 'Den kommer slet ikke', svar: 'Jo, den kom, bare 10 minutter for sent.' },
        ],
      },
      gør: 'Se kikkerten, og tryk på Der er Io!, når Io dukker op.',
      så: 'Lidt over halv seks dukker Io op, 10 minutter for sent, som Rømer havde sagt. Han havde forudsagt det, før det skete.',
      ord: [],
    },
  ],
};
