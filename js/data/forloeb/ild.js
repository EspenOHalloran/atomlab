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
          { tekst: 'Stearin fra lyset', efter: 'Prøv det: Før tændstikken ind i røgen, et stykke over vægen.', svar: 'Ja, og derfor kan røgen brænde.' },
          { tekst: 'Varm luft', efter: 'Prøv det: Før tændstikken ind i røgen, et stykke over vægen.', svar: 'Varm luft kan ikke brænde. Det kunne røgen.' },
        ],
      },
      gør: 'Før tændstikken ind i røgen, et stykke over vægen.',
      fokus: 'vaege', // kameraet viser vægen, røgen og tændstikken (js/ild.js, FOKUS)
      // Den hvide røg er små dråber (eller korn), dampen er blevet til, ikke selve dampen, som er usynlig
      // (docs/plan-faerre-gaet.md "Fundet undervejs", rettet 22. december 2026)
      så: 'Flammen løb ned gennem røgen og tændte lyset! Røgen er stearindamp, der er blevet til en tåge af små dråber.',
      mereSpørg: 'Hvorfor kan røgen brænde?',
      mere: 'Når tændstikken varmer dråberne, bliver de til damp igen, og dampen brænder sammen med oxygen fra luften. Sådan er det også i flammen på lyset: Det er dampen, der brænder.',
      ord: [],
    },
    {
      id: 'ske',
      // Intet gæt i trin 2 og 4 (B4, docs/plan-faerre-gaet.md): Det bedste fra de gamle svar står i mere
      spørg: 'Lyset bliver kortere og kortere. Hvor bliver stearinen af? Vi fanger noget fra flammen.',
      gør: 'Hold den kolde ske over flammen, og se, hvad der sætter sig på den.',
      fokus: 'ske', // skeen og flammens top, så duggen kan ses (jeres fund 28. november 2026)
      så: 'Skeen dugger. Flammen laver vand! Der kommer også en gas, man ikke kan se: CO₂.',
      mereSpørg: 'Bliver stearinen ikke til varme og lys?',
      mere: 'Flammen giver varme og lys, men selve stearinen bliver til andre stoffer: vand som damp og CO₂. En lille smule bliver til sod: bittesmå, sorte korn.',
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
      spørg: 'Når atomerne bytter partnere, kommer der varme: de orange prikker. Varmen laver ny damp af stearinen.',
      gør: 'Pust til flammen, og hold øje med de orange prikker.',
      fokus: 'flamme',
      // Prøven 28. november 2026: lettere at forstå. Så siger, hvad pustet gjorde, og mere siger ringen
      // (varme → ny damp → varme). Faktatjek: docs/fakta-ild/faktatjek-forloeb1.md, "Rettelser efter prøven".
      så: 'Pustet skubbede flammen væk fra vægen. Så kunne varmen ikke lave ny damp, og uden damp er der intet at brænde.',
      mereSpørg: 'Hvordan holder flammen sig selv i gang?',
      mere: 'Varmen smelter og fordamper ny stearin, og dampen brænder og giver ny varme. Sådan går det rundt, til stearinen er brugt, eller nogen slukker lyset.',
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
      spørg: 'Lyset brænder med en gul flamme. Hvad er det, der lyser gult?',
      // Intet gæt i trin 1 og 3 (B4, docs/plan-faerre-gaet.md)
      // Skiltene "Skeen" og "Den gule del" i scenen har samme ord (js/ild.js)
      gør: 'Hold skeen ind i den gule del, og se, hvad der sætter sig på den.',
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
      // Knappen "Vis luften" i linjen, eller et tryk på flammen
      gør: 'Tryk på Vis luften, og følg prikken med ringen.',
      fokus: 'luft',
      så: 'Varm gas er lettere end luft og stiger op. Den trækker flammen op i en spids, og kold luft strømmer ind forneden.',
      mereSpørg: 'Hvorfor er varm gas lettere?',
      mere: 'I varm gas farer molekylerne hurtigere rundt og støder hårdere ind i hinanden, så gassen breder sig ud. I flammen er en liter gas derfor ca. fem gange så let som en liter kold luft. Den tungere, kolde luft skubber den op, ligesom en varmluftballon.',
      ord: [],
    },
    {
      id: 'rum',
      spørg: 'På en rumstation er der ingen op og ned. Hvad sker der med flammen?',
      gæt: {
        valg: [
          { tekst: 'Den går straks ud', efter: 'Prøv det!', svar: 'Nej. På rumstationen Mir brændte stearinlys i op til 45 minutter.' },
          { tekst: 'Den bliver rund og blå', efter: 'Prøv det!', svar: 'Ja. Det er kun en halvkugle, for lyset selv er i vejen forneden.' },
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
      // Glasset står ved siden af lyset med skiltet "Glasset", til man sætter det over (skiltet siger, hvad der står der). Intet gæt i
      // trin 1-3 (B4, docs/plan-faerre-gaet.md). Intet tal for oxygenet: Det er
      // ikke målt i en kilde, vi har læst (fælden "al ilten er brugt")
      spørg: 'Lyset brænder, og glasset står ved siden af. Hvad sker der, når glasset kommer over flammen?',
      // Skiltet "Glasset", et tryk på glasset eller knappen "Glas" (js/ild.js). Under Så: "Prøv med CO₂"
      gør: 'Sæt glasset over lyset, og hold øje med flammen.',
      fokus: 'glas',
      så: 'Flammen blev mindre og gik ud. Der kom ingen frisk luft ind, så den fik for lidt oxygen. Lysslukkeren gør det samme.',
      mereSpørg: 'Hvorfor gik den ud, når der stadig var oxygen?',
      mere: 'En flamme kan kun brænde, når der er nok oxygen i luften omkring den. Under glasset blev der mindre og mindre, til der var for lidt. Så gik den ud, selv om der stadig var oxygen tilbage.',
      ord: [],
    },
    {
      id: 'gas',
      // En blå gasflamme (luftringen åben). "Hurtigt", ikke "næsten med det samme" (ikke slået op). I scenen går den ud
      // over ca. 2 s, så det kan ses ("Ærligt talt")
      spørg: 'Gassen kommer gennem slangen. Hvad sker der, når du lukker gashanen?',
      // Skiltet "Gashanen", et tryk på hanen eller knappen "Luk gashanen" (samme ord)
      gør: 'Luk gashanen på slangen, og hold øje med flammen.',
      fokus: 'hane',
      så: 'Flammen blev mindre og gik ud. Uden brændstof er der intet at brænde. Sådan slukker man også et gasblus.',
      mereSpørg: 'Hvorfor brænder den ikke videre?',
      mere: 'Brænderen har ikke sit eget lager af gas. Den skal hele tiden have ny gas gennem slangen, og når hanen er lukket, kommer der ikke mere.',
      ord: [],
    },
    {
      id: 'vand',
      // Vand slukker mest ved at køle (lex.dk "Brandslukning", W "Fire fighting"), og dampen holder også lidt luft væk
      spørg: 'Tændstikken brænder. Vand slukker ild, men hvad tager vandet væk fra ilden?',
      // Træk tændstikken ned i glasset med vand (skiltet "Vand") eller knappen "Dyp i vandet"
      gør: 'Dyp tændstikken i vandet, og hold øje med vandet.',
      fokus: 'vand',
      så: 'Det sydede, og flammen gik ud: Vandet tog varmen. Ilden skal bruge brændstof, oxygen og varme. Det hedder ildtrekanten.',
      mereSpørg: 'Hvorfor tager vand varmen?',
      mere: 'Vand skal bruge meget varme for at blive til damp. Den varme tog det fra træet, så træet blev for koldt til at lave gas, der kan brænde. Dampen holdt også lidt luft væk fra ilden.',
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
