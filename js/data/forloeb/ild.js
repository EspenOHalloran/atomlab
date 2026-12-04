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
// docs/fakta-ild/faktatjek-forloeb2.md. Trinene: gul (skeen i den gule del), luft (gasbrænderens luftring), op (luftens
// prikker, PR 2) og rum (vægtløshed og NASA's foto, PR 2). Det, der rører scenen, står i js/ild.js (DEL_2).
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
      id: 'op',
      // Prikkerne kommer først efter tryk (scenen afslører ikke svaret, tjekliste D): hvide "Kold luft" ind forneden og
      // orange "Varm gas" op over spidsen, og én prik har en ring (js/ild/bord.js, LUFT). Varm gas ved 1.100-1.400 °C
      // er 4,7-5,7 gange så let som luft ved 20 °C (ideal gas, (T + 273) / 293), og forbrændingsgassen vejer pr. molekyle
      // næsten det samme som luft (28,8 mod 29 g/mol): "ca. fem gange"
      spørg: 'Flammen peger opad, som alle flammer gør på Jorden. Hvorfor?',
      gæt: {
        valg: [
          { tekst: 'Varm gas er let og stiger op', efter: 'Prøv det!', svar: 'Ja. Det er det samme, der løfter en varmluftballon.' },
          { tekst: 'Flammen søger op mod oxygen', efter: 'Prøv det!', svar: 'Nej. Der er oxygen hele vejen rundt om flammen. Det er den varme gas, der stiger op.' },
          { tekst: 'Vægen peger opad', efter: 'Prøv det!', svar: 'Nej. Vægen bøjer tit lidt til siden, men flammen peger alligevel lige op.' },
        ],
      },
      // Knappen "Vis luften" i linjen, eller et tryk på flammen
      gør: 'Tryk på Vis luften, og følg prikken med ringen.',
      fokus: 'luft',
      så: 'Varm gas er lettere end luft og stiger op. Den trækker flammen op i en spids, og kold luft strømmer ind forneden.',
      mereSpørg: 'Hvorfor er varm gas lettere?',
      mere: 'I varm gas farer molekylerne hurtigere rundt og støder hårdere ind i hinanden, så gassen breder sig ud. I flammen er en liter gas derfor ca. fem gange så let som en liter kold luft. Den tungere, kolde luft skubber den op.',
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
      // Samme fokus som trin 3, så prikkerne og flammen står samme sted. Under Så: "Se NASA's foto ›" (js/ild.js)
      fokus: 'luft',
      så: 'Flammen blev en lille, blå halvkugle. Uden op og ned stiger den varme gas ikke, så prikkerne står næsten stille.',
      mereSpørg: 'Hvorfor bliver den rund?',
      mere: 'Uden strømmen kommer frisk luft kun langsomt ind, og lige meget fra alle sider. Så når flammen lige langt ud til alle sider og bliver rund. Den brænder roligt og næsten uden sod.',
      ord: [],
    },
  ],
};

// Ild 3, turen "Sluk den!" (docs/plan-ild-3.md). PR 1: trin 1-3 og trekanten. PR 2 giver trin 4 (gryden), kortet om, hvad
// man ikke må slukke med vand, og kernesætningens sætning om gryden. Faktatjekket: docs/fakta-ild/faktatjek-forloeb3.md
export const ILD_3 = {
  id: 'ild3',
  del: 'ild',
  titel: 'Sluk den!',
  om: 'hvad ild skal bruge, og hvordan man slukker den',
  kernesætning: 'Ilden skal bruge brændstof, oxygen og varme på samme tid. Man slukker den ved at tage én af dem væk. Brænder olien i en gryde, er det låget, der slukker, aldrig vand.',
  // Damp og oxygen kommer fra "Hvad brænder egentlig?" (samme del)
  før: { id: 'ild', del: 'ild', tekst: 'Tag "Hvad brænder egentlig?" først' },
  // Opsamlingen (B17): siger noget nyt. "Næsten" (krudt har sit eget oxygen) og "svært ved" (gløder kan springe over et
  // brandbælte, W "Firebreak"), faktatjekket
  opsamling: {
    hvorfor: 'Et glas, en gashane, vand og et låg ser helt forskellige ud, men de gør det samme: De tager én af de tre ting væk, og så kan reaktionen ikke køre videre.',
    betydning: 'I det små: Næsten al ild skal bruge de samme tre ting, fra en tændstik til et bål. I det store: Når en skov brænder, fjerner brandfolkene brændstoffet. De rydder en bred stribe uden træer, som ilden har svært ved at komme over.',
  },
  trin: [
    {
      id: 'glas',
      // Glasset står ved siden af lyset med skiltet "Glasset", mens man gætter (scenen afslører ikke svaret, og skiltet
      // siger, hvad der står der). Intet tal for oxygenet: Det er
      // ikke målt i en kilde, vi har læst (fælden "al ilten er brugt")
      spørg: 'Hvad sker der med flammen, når glasset kommer over lyset?',
      gæt: {
        alene: true, // (linjen ruller ellers på 844×390, tjekliste D)
        valg: [
          { tekst: 'Brænder videre', efter: 'Prøv det!', svar: 'Nej. Der kom ingen ny luft ind, og så gik den ud.' },
          { tekst: 'Går straks ud', efter: 'Prøv det!', svar: 'Nej, den brændte lidt på luften i glasset først.' },
          { tekst: 'Bliver mindre og går ud', efter: 'Prøv det!', svar: 'Ja. Og der var stadig en god del oxygen tilbage i glasset.' },
        ],
      },
      // Skiltet "Glasset", et tryk på glasset eller knappen "Glas" (js/ild.js). Under Så: "Prøv med CO₂"
      gør: 'Sæt glasset over lyset.',
      fokus: 'glas',
      så: 'Flammen blev mindre og gik ud. Der kom ingen frisk luft ind, så den fik for lidt oxygen. Lysslukkeren gør det samme.',
      mereSpørg: 'Hvorfor gik den ud med oxygen tilbage?',
      mere: 'En flamme kan kun brænde, når der er nok oxygen i luften omkring den. Under glasset blev der mindre og mindre, til der var for lidt. Så gik den ud, selv om der stadig var oxygen tilbage.',
      ord: [],
    },
    {
      id: 'gas',
      // En blå gasflamme (luftringen åben). "Hurtigt", ikke "næsten med det samme" (ikke slået op). I scenen går den ud
      // over ca. 2 s, så det kan ses ("Ærligt talt")
      spørg: 'Gassen kommer gennem slangen. Hvad sker der, når du lukker gashanen?',
      gæt: {
        alene: true, // (linjen ruller ellers på 844×390, tjekliste D)
        valg: [
          { tekst: 'Går hurtigt ud', efter: 'Prøv det!', svar: 'Ja. Når der ikke kommer mere gas, er der intet at brænde.' },
          { tekst: 'Brænder lidt endnu', efter: 'Prøv det!', svar: 'Nej. Brænderen har ikke sit eget lager af gas. Den skal hele tiden have ny gas gennem slangen.' },
          { tekst: 'Bliver gul', efter: 'Prøv det!', svar: 'Nej, den blev mindre og gik ud. Gul bliver den med for lidt luft, ikke med for lidt gas.' },
        ],
      },
      // Skiltet "Gashanen", et tryk på hanen eller knappen "Luk gashanen" (samme ord)
      gør: 'Luk gashanen på slangen.',
      fokus: 'hane',
      så: 'Flammen blev mindre og gik ud. Uden brændstof er der intet at brænde. Sådan slukker man også et gasblus.',
      ord: [],
    },
    {
      id: 'vand',
      // Vand slukker mest ved at køle (lex.dk "Brandslukning", W "Fire fighting"), og dampen holder også lidt luft væk
      spørg: 'Tændstikken brænder. Vand slukker ild, men hvad tager vandet væk fra ilden?',
      gæt: {
        alene: true, // (linjen ruller ellers på 844×390, tjekliste D)
        valg: [
          { tekst: 'Oxygenet', efter: 'Prøv det!', svar: 'Lidt, for vandet og dampen holder luften væk. Men det vigtigste er varmen: Træet blev for koldt.' },
          { tekst: 'Varmen', efter: 'Prøv det!', svar: 'Ja. Vandet blev til damp og tog varmen med sig.' },
          { tekst: 'Brændstoffet', efter: 'Prøv det!', svar: 'Nej, træet er der stadig. Det er bare blevet for koldt til at lave gas, der kan brænde.' },
        ],
      },
      // Træk tændstikken ned i glasset med vand (skiltet "Vand") eller knappen "Dyp i vandet"
      gør: 'Dyp tændstikken i vandet.',
      fokus: 'vand',
      så: 'Det sydede, og flammen gik ud: Vandet tog varmen. Ilden skal bruge brændstof, oxygen og varme. Det hedder ildtrekanten.',
      mereSpørg: 'Hvorfor tager vand varmen?',
      mere: 'Vand skal bruge meget varme for at blive til damp. Den varme tog det fra træet, så træet blev for koldt til at lave gas. Uden gas er der intet, der kan brænde.',
      ord: ['ildtrekant'],
    },
    {
      id: 'gryde',
      // Roligt og altid fulgt af det rigtige (plan-ild-3.md afsnit 3b, fakta-ild.md afsnit 13). Efter gættet viser scenen
      // én gang, hvad vand gør, uden en knap til det. Faktatjekket med effort xhigh (faktatjek-forloeb3.md): "lukker for"
      // (låget fjerner ikke oxygenet, det stopper ny luft), "kølet helt af" (NFPA: "until it is completely cooled", og i den
      // hollandske prøve blussede ilden op, da tæppet blev fjernet). Rådene står i kortet i scenen (GRYDE_RÅD i js/data/ild.js)
      spørg: 'Olien i gryden er blevet så varm, at den er gået i brand. Hvad slukker den?',
      gæt: {
        alene: true,
        valg: [
          { tekst: 'Vand', efter: 'Se først, hvad vand gør.', svar: 'Nej, aldrig. Du så, hvad det gør.' },
          { tekst: 'Et låg', efter: 'Se først, hvad vand gør.', svar: 'Ja. Låget lukker for oxygenet.' },
        ],
      },
      // Et tryk på låget (skiltet "Låget") eller knappen "Læg låget på", når vandet er vist
      gør: 'Læg låget på gryden.',
      fokus: 'gryde',
      så: 'Flammen gik ud. Låget lukkede for oxygenet. Sluk så for varmen, og lad låget blive på, til gryden er kølet helt af.',
      mereSpørg: 'Hvorfor gør vand det værre?',
      // Selvantændelse ca. 400 °C (stegning 160-180 °C). 1 L vand giver 1.670-1.700 L damp ved 100 °C (W "Boilover": "a
      // factor of 1500 or more"). Ingen mængde vand eller olie (fakta-ild.md afsnit 13)
      mere: 'Olien er flere hundrede grader varm. Vandet er tungere og synker ned under olien, og der koger det på et øjeblik. En liter vand bliver til ca. 1.700 liter damp, og dampen kaster olien op som små dråber, der brænder på én gang.',
      ord: [],
    },
  ],
};
