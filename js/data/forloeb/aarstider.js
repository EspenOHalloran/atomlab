// Turen "Sommer til jul" i Årstiderne (B2 i docs/review-aarstider.md). Ren data uden Three.js, så den kan testes i Node.
// Det, der rører scenen, står i js/kosmos/aarstider-forloeb.js under samme trin-id. Trinenes antal og rækkefølge læses
// herfra, så der kan komme et trin mere bagefter (B1 "Stå i Danmark").
// Tallene regnes i js/data/solbane.js (København: Solen 57,8° og 10,9° over horisonten kl. middag, dagen 17 t 32 min og
// 7 t 01 min, afstanden 147,1 og 152,1 mio. km) og er tjekket mod almanakker i tests/aarstider.mjs.
// Stonehenge: English Heritage (stenene rejst ca. 2500 f.Kr., aksen følger solhvervene). Trækfugle: oversigter over dagens
// længde som signal (frontiersin.org 666176). Aksens langsomme omgang: ca. 26.000 år (Månens og Solens træk i Jorden).
// Haven (trin "danmark"): 1,6 m / tan(57,8°) = 1,01 m og 1,6 m / tan(10,9°) = 8,32 m, altså 8,2 gange. En ny bil er ca. 4,4 m lang
// (4,09 m i 2000 og 1,2 cm mere om året, transportenvironment.org). Solen står højest i Danmark kl. 11.51-12.41 om vinteren og
// 12.59-13.32 om sommeren (regnet for Rønne og Esbjerg med tidsjævningen).
// Sollyset: (152,1 / 147,1)² = 1,07, altså ca. 7 % mere i januar end i juli. 57,8° er 64 % af vejen op til 90°.

export const ÅRSTIDER = {
  id: 'aarstider',
  del: 'solsystem',
  fænomen: 'aarstider',
  titel: 'Sommer til jul',
  om: 'hvorfor vi har sommer og vinter',
  kernesætning: 'Det er sommer, når vores halvdel af Jorden hælder mod Solen. Så står Solen højt på himlen, og dagen er lang.',
  opsamling: {
    hvorfor: 'Når det er mørk juleaften hos os, er det højsommer i Australien, for nu er det deres halvdel, der hælder mod Solen. Stod aksen helt lodret, ville der næsten ikke være årstider.',
    betydning: 'I det små: Dagens længde er kalender for mange trækfugle og fortæller dem, at det snart er tid til at rejse. I det store: For ca. 4.500 år siden rejste folk de store sten i Stonehenge, så de passer med Solen på årets længste og korteste dag.',
  },
  trin: [
    {
      // Det eneste gæt. Afstanden er skjult, til man har gættet eller sat Jorden i gang
      id: 'afstand',
      spørg: 'Jorden er et år om turen rundt om Solen. Hvornår er vi tættest på Solen?',
      gæt: {
        alene: true,
        valg: [
          { tekst: 'Midt om sommeren', efter: 'Prøv det!', svar: 'Lige omvendt: I juli er vi længst væk.' },
          { tekst: 'Omkring nytår', efter: 'Prøv det!', svar: 'Rigtigt!' },
          { tekst: 'Altid lige tæt på', efter: 'Prøv det!', svar: 'Der er 5 mio. km forskel.' },
        ],
      },
      gør: 'Tryk på Kør Jorden rundt, og hold øje med afstanden på den blå streg.',
      så: 'Vi er tættest på Solen omkring 3. januar, midt om vinteren. Så det er ikke afstanden, der giver sommer.',
      mereSpørg: 'Betyder afstanden slet ikke noget?',
      mere: 'Den betyder lidt: Hele Jorden får ca. 7 % mere sollys i januar end i juli. Men noget andet betyder meget mere, og det kommer nu.',
      ord: [],
    },
    {
      id: 'akse',
      spørg: 'Jorden drejer om en akse, og den står skævt. Pilen viser, hvor aksen peger hen.',
      gør: 'Træk datoen gennem hele året, og hold øje med pilene.',
      så: 'Aksen peger samme vej hele året. Derfor hælder vores halvdel mod Solen i juni og væk fra den i december.',
      mereSpørg: 'Hvorfor drejer aksen ikke med rundt?',
      mere: 'Jorden snurrer som en snurretop, og så bliver aksen ved med at pege samme vej, mod Nordstjernen. Den flytter sig kun meget langsomt: En hel omgang tager ca. 26.000 år.',
      ord: [],
    },
    {
      id: 'sommer',
      spørg: 'Her er det forår. Et bundt sollys rammer Danmark midt på dagen.',
      gør: 'Træk datoen til 21. juni, og se på lyset.',
      så: 'Vores halvdel hælder mod Solen. Solen står højt, og lyset samler sig på et lille stykke jord.',
      mereSpørg: 'Hvad betyder 58° oppe?',
      mere: '0° er ude ved horisonten, og 90° er lige over hovedet. 58° er altså et godt stykke over halvvejs op. Højere kommer Solen ikke i København.',
      ord: [],
    },
    {
      // Turens wow: bundtet bliver smurt ud, mens man trækker
      id: 'vinter',
      spørg: 'Nu er det 21. juni. Hvad sker der med det samme bundt lys, når det bliver vinter?',
      gør: 'Træk datoen til 21. december.',
      så: 'Samme lys, men smurt ud over 4½ gange så meget jord. Og dagen er 7 timer, ikke 17½.',
      mereSpørg: 'Har aksen flyttet sig?',
      mere: 'Aksen peger samme vej som før. Det er kameraet, der er fulgt med Jorden om på den anden side af Solen. Nu hælder vores halvdel væk fra Solen, så Danmark er kun kort tid på den lyse side.',
      ord: ['solhverv'],
    },
    {
      id: 'lige',
      spørg: 'I Danmark er dagen kort nu, og i Australien er den lang. Er den nogensinde lige lang?',
      gør: 'Træk, til de to gule bjælker er næsten lige lange.',
      så: 'Nu hælder ingen af polerne mod Solen. Dag og nat er næsten lige lange overalt. Det hedder jævndøgn.',
      mereSpørg: 'Hvor tit er det jævndøgn?',
      mere: 'To gange om året: omkring 20. marts og 23. september. Så går grænsen mellem dag og nat gennem begge poler. Ordet siger det selv: Døgnet er delt jævnt.',
      ord: ['jaevndoegn'],
    },
    {
      // B1 "Stå i Danmark": hjem i haven, hvor man ser sin egen skygge vokse
      id: 'danmark',
      spørg: 'Nu står du i en have i Danmark. Det er middag den 21. juni, og Solen står højt. Hvad sker der med din skygge, når det bliver vinter?',
      gør: 'Træk datoen til 21. december, og hold øje med skyggen.',
      så: 'Solen står lavt, så din skygge er 8 gange så lang som i juni. Den er næsten så lang som to biler.',
      mereSpørg: 'Hvordan måler jeg min egen skygge?',
      mere: 'Gå ud, når Solen står højest: klokken lidt over 12 om vinteren og lidt over 13 om sommeren. Mål fra dine fødder til skyggens spids, og gør det igen om en måned. Kig aldrig på Solen.',
      ord: [],
    },
  ],
  // Vink, når man slipper datoen et forkert sted (stilguiden B5)
  vink: {
    forbi: (dato) => `Du er kommet forbi ${dato}. Træk lidt tilbage.`,
    dk: 'Nu er dagen længst i Danmark. Prøv en anden dag.',
    au: 'Nu er dagen længst i Australien. Prøv en anden dag.',
  },
  slutTekst: 'Leg med datoen bagefter: Hvor lang er dagen på din fødselsdag?',
};
