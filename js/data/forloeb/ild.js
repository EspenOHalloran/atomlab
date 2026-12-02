// Forløbet "Hvad brænder egentlig?" i Ild (Kemi, forløb 1). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen står i docs/drejebog-ild.md (afsnit 3) med rettelserne i docs/fable/E17-ild-noter.md, og skabelonen i
// docs/fable/E3-forloeb.md. Det, der rører scenen, står i js/ild.js under samme trin-id. Faktatjekket står i
// docs/fakta-ild/faktatjek-forloeb1.md (og bordet i faktatjek-bordet.md).

export const ILD_1 = {
  id: 'ild',
  del: 'ild',
  titel: 'Hvad brænder egentlig?',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvad der egentlig brænder i et stearinlys',
  kernesætning: 'I et stearinlys er det dampen, der brænder. Stearinens atomer og luftens oxygen bytter partnere og bliver til CO₂ og vand. Det giver varme, og varmen laver ny damp.',
  // Molekyle, og at atomer deler elektroner, kommer fra "Når atomer mødes"
  før: { id: 'molekyler', del: 'molekyler', tekst: 'Tag "Når atomer mødes" først' },
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Stearinen forsvinder ikke, selvom lyset bliver mindre. Hvert eneste atom er der stadig, de sidder bare i nye molekyler ude i luften.',
    betydning: 'I det små: I en kemisk reaktion bliver ingen atomer skabt eller ødelagt, de bytter kun partnere. I det store: Din krop gør næsten det samme med maden og oxygenet, du ånder ind, bare uden flamme og ved 37 grader, og du ånder CO₂ og vanddamp ud. Michael Faraday viste røgen og skeen for unge i London i 1848 og igen i 1860.',
  },
  trin: [
    {
      id: 'roeg',
      spørg: 'Lyset er lige pustet ud. Der stiger hvid røg op fra vægen. Hvad er røgen?',
      gæt: {
        valg: [
          { tekst: 'Aske fra vægen', efter: 'Prøv det: Før tændstikken ind i røgen, et stykke over vægen.', svar: 'Ikke aske: Røgen kunne jo brænde.' },
          { tekst: 'Stearin som damp', efter: 'Prøv det: Før tændstikken ind i røgen, et stykke over vægen.', svar: 'Ja. Stearin, der er blevet til damp, kan brænde.' },
          { tekst: 'Varm luft', efter: 'Prøv det: Før tændstikken ind i røgen, et stykke over vægen.', svar: 'Varm luft kan ikke brænde. Det kunne røgen.' },
        ],
      },
      gør: 'Før tændstikken ind i røgen, et stykke over vægen.',
      fokus: 'vaege', // kameraet viser vægen, røgen og tændstikken (js/ild.js, FOKUS)
      så: 'Flammen løb ned gennem røgen og tændte lyset! Røgen er stearin, der er fordampet. Det er dampen, der brænder.',
      ord: [],
    },
    {
      id: 'ske',
      spørg: 'Lyset bliver kortere og kortere. Hvor bliver stearinen af?',
      gæt: {
        valg: [
          { tekst: 'Den bliver til varme og lys', efter: 'Prøv det: Hold den kolde ske over flammen.', svar: 'Der kommer varme og lys, men atomerne forsvinder ikke.' },
          { tekst: 'Den bliver til gasser, man ikke kan se', efter: 'Prøv det: Hold den kolde ske over flammen.', svar: 'Ja: vand som damp og CO₂.' },
          { tekst: 'Den bliver til sod', efter: 'Prøv det: Hold den kolde ske over flammen.', svar: 'Kun en lille smule. Det meste bliver til gasser.' },
        ],
      },
      gør: 'Hold den kolde ske over flammen.',
      fokus: 'ske', // skeen og flammens top, så duggen kan ses (jeres fund 28. november 2026)
      så: 'Skeen dugger. Flammen laver vand! Der kommer også en gas, man ikke kan se: CO₂.',
      ord: [],
    },
    {
      id: 'atomer',
      // B20 (29. november 2026): først hvad scenen viser, og gør med navnene over molekylerne ("Stearin fra lyset" og
      // "O₂: oxygen (ilt)", NAVN i js/ild/atomer.js). Energien kommer fra de nye bindinger (docs/fakta-ild.md afsnit 3,
      // og fælden "Energien kommer, når bindingerne brydes"). Hvor meget, måler knaldgassen
      spørg: 'Helt tæt på: stearin og oxygen fra luften. Hvordan bliver de til vand og CO₂?',
      gør: 'Træk de tre O₂ hen til stearinen, ét ad gangen.',
      så: 'Atomerne bytter partnere og bliver til CO₂ og vand. Det er en kemisk reaktion, og den hedder forbrænding.',
      mereSpørg: 'Hvorfor bytter de partnere?',
      mere: 'I CO₂ og vand sidder atomerne fastere sammen end i stearin og O₂. Det koster energi at rive de gamle par fra hinanden, men de nye par giver mere tilbage, når de dannes. Det, der er til overs, er flammens varme.',
      ord: ['kemisk-reaktion', 'forbraending'],
    },
    {
      id: 'pust',
      // De orange prikker har skiltet "Orange: varme" (js/ild.js, B20)
      spørg: 'Når atomerne bytter partnere, kommer der varme: de orange prikker. Hvad bruger flammen den til?',
      gæt: {
        valg: [
          { tekst: 'Ingenting, den forsvinder bare', efter: 'Prøv det: Pust til flammen.', svar: 'Nej, den bliver brugt. Varmen smelter og fordamper ny stearin, og dampen brænder og giver ny varme. Sådan holder flammen sig selv i gang.' },
          { tekst: 'Til at lave ny damp af stearinen', efter: 'Prøv det: Pust til flammen.', svar: 'Ja. Varmen smelter og fordamper ny stearin, og dampen brænder og giver ny varme. Sådan holder flammen sig selv i gang.' },
        ],
      },
      gør: 'Pust til flammen.',
      fokus: 'flamme',
      // Prøven 28. november 2026: lettere at forstå. Så siger, hvad pustet gjorde, og svaret på gættet siger ringen
      // (varme → ny damp → varme). Faktatjek: docs/fakta-ild/faktatjek-forloeb1.md, "Rettelser efter prøven".
      så: 'Pustet skubbede flammen væk fra vægen. Så kunne varmen ikke lave ny damp, og uden damp er der intet at brænde.',
      ord: [],
    },
  ],
};

// Turen "Flammens form og farve" (Ild 2, docs/plan-ild-2.md, jeres go 2. december 2026). Faktatjekket står i
// docs/fakta-ild/faktatjek-forloeb2.md. PR 1: trinene gul (skeen i den gule del), luft (gasbrænderens luftring) og rum
// (vægtløshed). Trin 3 "Hvorfor peger flammen opad?" med luftstrømmen og NASA's foto kommer i PR 2 (planens afsnit 6),
// og det rykker rum til trin 4. Det, der rører scenen, står i js/ild.js (DEL_2).
export const ILD_2 = {
  id: 'ild2',
  del: 'ild',
  titel: 'Flammens form og farve',
  om: 'hvorfor en flamme er gul, blå og spids',
  kernesætning: 'Det gule lys er glødende sod, og det blå kommer fra selve reaktionen. Flammen peger opad, fordi varm gas stiger op. I vægtløshed bliver den en lille blå halvkugle.',
  // Stearin, damp og flammen kommer fra "Hvad brænder egentlig?" (samme del)
  før: { id: 'ild', del: 'ild', tekst: 'Tag "Hvad brænder egentlig?" først' },
  // Opsamlingen (B17): siger noget nyt. Røgalarmerne: NTRS 20210022143 (faktatjekket)
  opsamling: {
    hvorfor: 'Flammens form kommer ikke fra ilden selv, men fra luften, der strømmer rundt om den. På Jorden er det tyngdekraften, der sætter strømmen i gang og hele tiden giver flammen frisk luft.',
    betydning: 'I det små: Lys kan opstå på flere måder. Her så du to: glød fra noget, der er meget varmt, og lys fra molekyler, der lige er dannet. I det store: På en rumstation stiger røg ikke op til loftet, så røgalarmerne sidder der, hvor luften suges ind til filtrene.',
  },
  trin: [
    {
      id: 'gul',
      spørg: 'Lyset brænder med en gul flamme. Hvad er det gule lys?',
      gæt: {
        valg: [
          { tekst: 'Lys fra varm luft', efter: 'Prøv det!', svar: 'Nej. Varm luft lyser næsten ikke. Det gule kommer fra glødende korn.' },
          { tekst: 'Glødende korn', efter: 'Prøv det!', svar: 'Ja. Kornene er sod, og nu sidder de på skeen.' },
          { tekst: 'Brændende gas', efter: 'Prøv det!', svar: 'Gassen brænder, men dens eget lys er svagt og blåt. Det gule kommer fra kornene.' },
        ],
      },
      // Skiltene "Skeen" og "Den gule del" i scenen har samme ord (js/ild.js)
      gør: 'Hold skeen ind i den gule del.',
      fokus: 'ske', // flammen og skeen, der ligger klar (js/ild.js, FOKUS)
      så: 'Skeen blev sort af sod: bittesmå korn af kulstof. Inde i flammen gløder kornene gult, som tråden i en gammel glødepære.',
      mereSpørg: 'Hvorfor ryger lyset ikke sort?',
      mere: 'Lyset ryger ikke sort, for de fleste korn når aldrig ud af flammen. Ude i kanten møder de oxygen nok og brænder til CO₂. Bliver flammen for stor, slipper noget sod ud som sort røg.',
      ord: ['sod'],
    },
    {
      id: 'luft',
      spørg: 'Her er en gasbrænder. Luftringen forneden blander luft i gassen. Hvad sker der med mere luft?',
      gæt: {
        valg: [
          { tekst: 'Flammen bliver større og gulere', efter: 'Prøv det!', svar: 'Nej. Det gule forsvandt, for der blev ingen sod.' },
          { tekst: 'Flammen bliver blå', efter: 'Prøv det!', svar: 'Ja. Uden sod er der intet, der gløder gult.' },
          { tekst: 'Flammen går ud', efter: 'Prøv det!', svar: 'Nej. Luften har oxygen, så gassen brænder bare helt.' },
        ],
      },
      // Knappen "Mere luft" i linjen, eller et tryk på luftringen i scenen (skiltet "Luftringen"). Tre tryk: lidt, mere og helt åben
      gør: 'Tryk tre gange på Mere luft, og se flammen.',
      fokus: 'braender',
      så: 'Flammen blev blå. Gassen fik oxygen nok, før den brændte, så der blev ingen sod til at gløde gult.',
      mereSpørg: 'Hvor kommer det blå lys fra?',
      mere: 'Det blå lys kommer fra molekyler, der lige er dannet i reaktionen og har fået ekstra energi. De sender den ud som blåt lys, ikke som glød. Et gasblus i køkkenet er blåt af samme grund.',
      ord: [],
    },
    {
      id: 'rum',
      spørg: 'På en rumstation er der ingen op og ned. Hvad sker der med flammen?',
      gæt: {
        valg: [
          { tekst: 'Den går ud', efter: 'Prøv det!', svar: 'Ikke med det samme. På rumstationen Mir brændte stearinlys i op til 45 minutter.' },
          { tekst: 'Den bliver rund og blå', efter: 'Prøv det!', svar: 'Ja, men kun en halvkugle, for lyset selv er i vejen forneden.' },
          { tekst: 'Den er som før', efter: 'Prøv det!', svar: 'Nej. Den spidse form kommer af, at varm gas stiger op, og uden op og ned stiger den ikke.' },
        ],
      },
      // Knappen "Rumstation" i linjen (samme navn som kontakten i laboratoriet). Tyngden glider fra 1 til 0 over ca. 3-4 s
      gør: 'Tryk på Rumstation, og se flammen.',
      fokus: 'flamme',
      så: 'Flammen blev en lille, blå halvkugle. Den brænder roligt og næsten uden sod.',
      // PR 2: Trin 3 med luftstrømmen kommer før, og så kan mere bygge på prikkerne
      mereSpørg: 'Hvorfor bliver den rund?',
      mere: 'På Jorden er den varme gas lettere end luften og stiger op. Det trækker flammen op i en spids, og frisk luft strømmer ind forneden. Uden op og ned stiger intet, og frisk luft kommer kun langsomt ind fra alle sider.',
      ord: [],
    },
  ],
};
