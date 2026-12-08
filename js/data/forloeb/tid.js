// Forløbene "Rejsen i tid" og "Hvordan kan det ske?" i Kosmos (Serie 1, nr. 4, forløb A og B). Ren data uden
// Three.js, så det kan testes i Node.
// Drejebogen står i docs/fable/E4-tid.md (afsnit 4) og jeres svar i docs/fable/E4-noter.md og docs/lige-nu/tid.md.
// Det, der rører scenen (knapperne, hvornår trinet er gjort og "Vis mig"), står i js/kosmos/tid.js (forløb A) og
// js/kosmos/tidhvorfor.js (forløb B) under samme trin-id.
// Tallene er regnet med js/data/tid.js (tests/tid.mjs og tests/tid-forloeb.mjs): TRAPPIST-1 (40,66 lysår) ved 99,99 %
// giver 14 år og 55 dage og 94 år, Alpha Centauri (4,344 lysår) ved 50 % 28 og 30 år og ved 99,99 % 13 år og 45 dage og 21 år.

export const REJSEN_I_TID = {
  id: 'rejsen-i-tid',
  del: 'kosmos',
  fænomen: 'tid', // fænomenet i Kosmos, der viser forløbet (js/faenomenskaerm.js vælger det)
  titel: 'Rejsen i tid',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'tiden på en rejse tæt på lysets fart',
  kernesætning: 'Flyver man næsten med lysets fart ud og hjem, er der gået meget længere tid på Jorden end i skibet. Man mærker det ikke undervejs. Man ser det først, når man mødes igen.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Tiden går ikke lige hurtigt for alle. To ure, der starter ens, kan vise forskellig tid, når de mødes igen, selvom begge har gået helt rigtigt.',
    betydning: 'I det små: Det sker ved alle farter, bare meget svagt. Et ur, der har været et år på rumstationen ISS, er ca. en hundrededel sekund bagud, når det kommer hjem. I det store: Man kan i princippet rejse ind i Jordens fremtid på den måde, men ingen kender en vej tilbage.',
  },
  trin: [
    {
      id: 'flyv',
      // Længere end skabelonens ca. 15 ord (Fables drejebog har 22): Opgaven skal stå der, før man gætter. "Du og din
      // tvilling er 13" er det, scenen viser (de to figurer og urene), og stjernen hedder som skiltet og knappen (B20)
      // (Brugerens ønske 8. december 2026: Det skal være klart, at alderen gælder, når du kommer hjem.)
      spørg: 'Du og din tvilling er 13. Du flyver næsten med lysets fart til TRAPPIST-1, 41 lysår væk, og hjem igen. Hvor gammel er din tvilling, når du kommer hjem?',
      gæt: {
        // Gættet står alene (uden knapperne), ellers ruller linjen på 844×390 (tjekliste D)
        alene: true,
        valg: [
          { tekst: '13, som mig', efter: 'Prøv det!', svar: 'Nej. Det var kun dig, der næsten ikke blev ældre.' },
          // 2 · 40,66 lysår: lyset er 81,3 år om turen
          { tekst: 'Ca. 20', efter: 'Prøv det!', svar: 'Nej. Selv lyset er over 80 år om turen ud og hjem.' },
          { tekst: 'Over 90', efter: 'Prøv det!', svar: 'Ja. Selv lyset er over 80 år om turen ud og hjem.' },
        ],
      },
      gør: 'Tryk på "Flyv til TRAPPIST-1", og se de to ure.',
      // 81,3 år på Jorden og 1 år og 54 dage i skibet (γ ≈ 70,7 ved 99,99 %)
      så: 'Du er 14, din tvilling 94, selvom I blev født samme dag. Turen tog 81 år på Jorden, for dig godt et år.',
      ord: ['lysaar'],
    },
    {
      id: 'maerke',
      spørg: 'Samme tur igen, nu med dit ur om bord. Mærker du, at din tid går langsommere end på Jorden?',
      gæt: {
        // Gættet står alene (uden knapperne), ellers ruller linjen på 844×390 (tjekliste D)
        alene: true,
        valg: [
          { tekst: 'Ja, alt går langsomt', efter: 'Prøv det!', svar: 'Nej. Om bord føles et sekund som et sekund.' },
          { tekst: 'Nej, ingenting', efter: 'Prøv det!', svar: 'Ja. Du kan ikke mærke farten om bord.' },
        ],
      },
      gør: 'Tryk på "Flyv igen", og på "Dit ur", mens du flyver.',
      så: 'Om bord er alt normalt: Dit ur og dit hjerte går som altid. Forskellen ses først, når I mødes. Det hedder tidsforlængelse.',
      // "Set fra Jorden", ikke "din tid går langsommere" (fakta-faelder.md, Rejsen i tid T1)
      mereSpørg: 'Hvorfor mærker du ingenting?',
      mere: 'Set fra Jorden går alt om bord langsommere: uret, dit hjerte og dine tanker, og alt lige meget. Derfor har du intet at sammenligne med, og for dig er et sekund bare et sekund.',
      ord: ['tidsforlaengelse'],
    },
    {
      // Jeres valg 13. november 2026: to ture til samme mål, så kun farten skifter
      id: 'farten',
      spørg: 'Nu er målet Alpha Centauri, godt 4 lysår væk. Bliver der stor forskel på jeres alder med halv lysfart?',
      gæt: {
        // Gættet står alene (uden knapperne), ellers ruller linjen på 844×390 (tjekliste D)
        alene: true,
        valg: [
          // 2 · 4,344 lysår / 0,5 = 17,4 år på Jorden og 15,0 i skibet (γ ≈ 1,15): 28 og 30, godt to år
          { tekst: 'Stor forskel', efter: 'Prøv det!', svar: 'Nej, kun godt to år.' },
          { tekst: 'Næsten ingen', efter: 'Prøv det!', svar: 'Ja, kun godt to år.' },
        ],
      },
      gør: 'Tryk på "Flyv med 50 %", og så på "Flyv med 99,99 %".',
      // Så kommer før "Det så du" (kernesætningen), fordi det sidste trin har en Så-tekst (js/forloeb.js)
      så: 'Halv lysfart: Du er 28, tvillingen 30. 99,99 %: Du er 13, tvillingen 21. Det sker først for alvor tæt på lysets fart.',
      // γ = 1,155 ved 50 %, 2,29 ved 90 % og 70,7 ved 99,99 % (js/data/tid.js)
      mereSpørg: 'Hvorfor betyder farten så meget?',
      mere: 'Set fra Jorden går tiden om bord ca. 1,15 gange langsommere ved halv lysfart. Ved 90 % er det ca. 2,3 gange, og ved 99,99 % ca. 70 gange. Forskellen vokser altså mest de sidste få procent før lysets fart.',
      ord: [],
    },
  ],
};

// Forløb B (jeres svar 14. november 2026: B4 med et målebånd, der lægger den lige vej to gange langs den skrå).
// Tallene: 87 % (√3/2) giver γ = 2 i lysuret, og 99,965 % giver γ ≈ 37,8 for myonerne (scene 3 i tidhvorfor.js). Ca.
// halvdelen når ned: e^(−15 km / 24,9 km) ≈ 0,55 (docs/fable/E4-noter.md).
export const HVORDAN_KAN_DET_SKE = {
  id: 'hvordan-kan-det-ske',
  del: 'kosmos',
  fænomen: 'tidhvorfor',
  titel: 'Hvordan kan det ske?',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvorfor tiden går langsommere, når man rejser hurtigt',
  kernesætning: 'Lyset har den samme fart for alle. Derfor går et ur, der farer forbi, langsommere set udefra. Det er målt.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Farter plejer at lægges sammen, men lysets gør ikke. Når lyset ikke kan give efter, er det tiden, der giver efter.',
    betydning: 'Isaac Newton mente, at tiden går lige hurtigt overalt, og det troede næsten alle i over 200 år. Einstein viste i 1905, at det ikke passer, og at intet, der vejer noget, kan nå lysets fart, uanset hvor længe motoren kører. Derfor kan et rumskib aldrig nå en anden stjerne på under fire år, set fra Jorden.',
  },
  trin: [
    {
      id: 'kast',
      spørg: 'Et tog kører 100 km/t. I toget kastes en bold 50 km/t fremad. Hvor hurtigt flyver bolden set fra perronen?',
      gæt: {
        valg: [
          { tekst: '50 km/t', efter: 'Prøv det!', svar: 'Det er farten set fra toget. Fra perronen kommer togets fart oven i.' },
          { tekst: '100 km/t', efter: 'Prøv det!', svar: 'Det er togets fart. Bolden flyver 50 km/t hurtigere.' },
          { tekst: '150 km/t', efter: 'Prøv det!', svar: 'Ja, 100 + 50.' },
        ],
      },
      gør: 'Tryk på "Kast", og se bolden i "Set fra perronen".',
      så: '150 km/t. Farterne lægges sammen. Sådan plejer det at være.',
      ord: [],
    },
    {
      id: 'lygte',
      spørg: 'Nu kører toget med halv lysfart og tænder en lygte. Hvor hurtigt er lyset set fra perronen?',
      gæt: {
        valg: [
          { tekst: 'Halvanden gange lysets fart', efter: 'Prøv det!', svar: 'Nej. Sådan ville det være, hvis lys var som bolden.' },
          { tekst: 'Lysets fart', efter: 'Prøv det!', svar: 'Ja, selvom toget kører med halv lysfart.' },
        ],
      },
      gør: 'Tryk på "Tænd lygten", og se lyset i "Set fra perronen".',
      så: 'Lysets fart, ikke mere. Lyset er ligeglad med togets fart.',
      // Michelson og Morley målte ikke lysets fart, men at lyset ikke var hurtigere i én retning end i en anden
      // (fakta-faelder.md, T5 Trin 0). Jordens fart om Solen: ca. 30 km/s
      mereSpørg: 'Hvordan ved man det?',
      mere: 'Det er målt igen og igen, første gang af Michelson og Morley i 1887: Lyset var ikke hurtigere i én retning end i en anden, selvom Jorden farer rundt om Solen med ca. 30 km i sekundet. Hvorfor naturen er sådan, ved ingen, men resten af turen følger af det.',
      ord: ['lysetsfart'],
    },
    {
      id: 'skraa',
      // "Skibets ur" som i scenen (står under eller ved siden af Jordens ur efter bredden)
      spørg: 'Skibets ur farer forbi: Lys hopper op og ned mellem to spejle. Hvilken vej går lyset set fra dig?',
      gæt: {
        valg: [
          { tekst: 'Lige op og ned', efter: 'Prøv det!', svar: 'Kun for dem i skibet. Set fra dig går det i zigzag.' },
          { tekst: 'På skrå', efter: 'Prøv det!', svar: 'Ja, i zigzag.' },
        ],
      },
      gør: 'Tryk på "Send uret forbi", og se lyset i "Skibets ur".',
      så: 'På skrå, for spejlene flytter sig, mens lyset er på vej. Sådan et ur kaldes et lysur.',
      ord: ['lysur'],
    },
    {
      // Intet gæt (drejebogen): Her skal man selv måle
      id: 'maal',
      spørg: 'I skibets ur går lyset på skrå, i Jordens ur lige op. Hvor meget længere er den skrå vej?',
      // "Uden Einstein" står i vinket, når målebåndet er lagt (målLagt i tidhvorfor.js)
      gør: 'Tryk på "Mål", og se målebåndet på den skrå vej.',
      // Efter målebåndet spørger linjen "Hvad, hvis lyset kunne skynde sig som bolden?", og man prøver "Uden Einstein"
      // (urene går ens). Valgt af orkestratoren 18. november 2026, kan ændres af jer (docs/lige-nu/tid.md).
      så: 'Dobbelt så lang. Lyset kan ikke skynde sig som bolden, så hvert tik tager dobbelt så lang tid set fra dig.',
      // Einsteins første regel: Med jævn fart er fysikkens love de samme som i hvile (fakta-faelder.md, E4 F7)
      mereSpørg: 'Gælder det kun lysure?',
      mere: 'Det gælder alle ure. Gik kun lysuret langsommere, kunne man se forskellen i skibet og mærke farten. Men med jævn fart er alt om bord, som når skibet står stille, så alt i skibet går lige så langsomt som lysuret, også hjerter og planter.',
      ord: [],
    },
    {
      id: 'myoner',
      // "Bliver til ca. 15 km oppe": arXiv:1906.03934 ("most atmospheric muons are produced at a height of around 15 km"), docs/fakta-tid.md
      // "De lilla prikker": myonerne i søjlen (B20, scenen først)
      spørg: 'Myoner (de lilla prikker) bliver til ca. 15 km oppe. De lever så kort, at de burde gå i stykker deroppe. Hvor mange når ned?',
      gæt: {
        // Gættet står alene (uden knapperne), ellers ruller linjen på 844×390 (tjekliste D)
        alene: true,
        valg: [
          { tekst: 'Næsten ingen', efter: 'Prøv det!', svar: 'Nej. Uden Einstein ville næsten ingen nå ned.' },
          { tekst: 'Ca. halvdelen', efter: 'Prøv det!', svar: 'Ja, selvom de lever så kort.' },
        ],
      },
      gør: 'Se, hvor mange der når ned "Uden Einstein", og tryk så på "Med Einstein".',
      // 38: γ ≈ 37,8 ved 99,965 %. "Gennem dig": ca. 100 myoner i sekundet pr. m² ved havets overflade (arXiv:1906.03934, docs/fakta-tid/hvorfor-langsommere.md)
      så: 'Ca. halvdelen. Set fra os går deres ure 38 gange langsommere. De flyver gennem dig lige nu.',
      // τ = 2,197 µs: c·τ ≈ 659 m, og 659 m · 37,8 ≈ 24,9 km (docs/fable/E4-noter.md)
      mereSpørg: 'Hvordan når de 15 km?',
      mere: 'En myon lever i gennemsnit kun 2,2 milliontedele af et sekund (det lille ur). Selv med næsten lysets fart når den så kun ca. 660 m. Men set fra os går dens ur 38 gange langsommere, så den når i gennemsnit ca. 25 km.',
      ord: ['myon'],
    },
  ],
};
