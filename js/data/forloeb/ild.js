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
