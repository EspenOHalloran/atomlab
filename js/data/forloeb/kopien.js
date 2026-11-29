// Turen "Kopien" i Liv (forløb 3, L3). Ren data uden Three.js, så det kan testes i Node. Drejebogen står i
// docs/drejebog-liv.md, afsnit 2 (med Opus' noter i docs/fable/E10-liv-noter.md, afsnit 3) og skabelonen i
// docs/fable/E3-forloeb.md. Det, der rører scenen, står i js/liv-kopien.js under samme trin-id. Drejebogens trin 5 er
// "Det så du". "Det er cellen, der gør det": helikase, DNA-polymerase og kopigaffel står kun i "Vil du vide mere?".
// Fakta: docs/fakta-liv/dna-opskriften.md, afsnit 4 (semikonservativ, korrektur, under 1 pr. milliard, ca. 70).

export const KOPIEN = {
  id: 'kopien',
  del: 'liv',
  titel: 'Kopien',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvordan en celle kopierer opskriften',
  kernesætning: 'Før en celle deler sig, lyner den stigen op og bygger en ny side på hver halvdel. Næsten alle fejl bliver rettet. De få, der bliver, er mutationer, og jeg har selv nogle, som mine forældre ikke har.',
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Du startede som én enkelt celle, og nu består du af over 10 billioner. Hver gang en celle delte sig, blev hele opskriften kopieret, næsten uden fejl.',
    betydning: 'Det, du gjorde, viste Matthew Meselson og Franklin Stahl i 1958: Hver ny stige har én gammel og én ny side. De gav bakterier tungt nitrogen, så de gamle sider vejede mere end de nye. Kopifejlene er grunden til, at livet kan ændre sig, og det ser du på næste tur.',
  },
  trin: [
    {
      id: 'lyn',
      spørg: 'Her er et stykke af stigen. Før cellen deler sig, skal den kopieres. Hvordan?',
      gæt: {
        valg: [
          { tekst: 'Den klipper stigen over på midten', efter: 'Prøv det!', svar: 'Nej, så fik hver ny celle kun den halve opskrift.' },
          { tekst: 'Den lyner den op på langs', efter: 'Prøv det!', svar: 'Ja.' },
          { tekst: 'Den bygger en ny fra bunden', efter: 'Prøv det!', svar: 'Nej, den bruger den gamle stige som forlæg.' },
        ],
      },
      // "lynlåsen" som skiltet i scenen, og "Lyn op" som knappen (js/liv-kopien.js)
      gør: 'Træk lynlåsen hen ad stigen, eller tryk Lyn op.',
      så: 'Stigen lyner op på langs. Bogstaverne slipper let hinanden, og nu er der to halve stiger.',
      ord: [],
    },
    {
      id: 'byg',
      // Trin 2 gentager ikke forløb 1's byggestige: ét bogstav på hver halvdel, og cellen bygger resten (E10-noterne, 3)
      spørg: 'Nu er der to halve stiger, og hver mangler sin anden side. Du kender reglen.',
      // Ringen om hullet blinker (kopiRinge i js/liv/protein.js)
      gør: 'Vælg bogstavet, der passer i den blinkende ring. Cellen bygger resten.',
      // "mørkeblå" og "lyseblå" som nøglen i vinduet (Gammel side og Ny side)
      så: 'To ens stiger, for hvert bogstav passer kun til ét. Hver har én gammel side (mørkeblå) og én ny (lyseblå).',
      ord: [],
    },
    {
      id: 'fejl',
      // Skiltet i scenen viser kun "Her: ca. 1 fejl pr. 30 bogstaver." (svaret i trin 4 kommer først i trin 4's Så)
      spørg: 'Nu kopierer cellen selv, og hurtigt. Hvad sker der, når et forkert bogstav kommer på?',
      gæt: {
        valg: [
          { tekst: 'Det bliver siddende', efter: 'Prøv det!', svar: 'Næsten aldrig. Cellen retter det.' },
          { tekst: 'Cellen retter det', efter: 'Prøv det!', svar: 'Ja, næsten altid.' },
          { tekst: 'Kopien går i stykker', efter: 'Prøv det!', svar: 'Nej, cellen retter fejlen og kopierer videre.' },
        ],
      },
      gør: 'Find det par, der ikke passer, og tryk på det.',
      // Ikke "parret buler" eller hvordan cellen mærker det (fælden om G–T, Kimsey m.fl. 2018)
      så: 'Cellen mærker, at parret ikke passer. Den klipper bogstavet af og sætter det rigtige på. Næsten alle fejl rettes.',
      // B20: "tjekker" uden at sige hvordan (fælden om G–T), og at et forkert par kan ligne et rigtigt (Kimsey m.fl. 2018).
      // Faktatjekket i docs/fakta-liv/faktatjek-b20.md
      mereSpørg: 'Hvordan mærker cellen fejlen?',
      mere: 'Kopien bygges af et protein, der tjekker hvert nyt bogstav, før det bygger videre. Passer bogstavet ikke til det over for, går det et skridt tilbage og klipper det af. Ind imellem ligner et forkert par et rigtigt, og så slipper det igennem.',
      ord: [],
    },
    {
      id: 'bliver',
      // Skiltet siger "Her: ca. 1 fejl pr. 30 bogstaver." og får "I dig: under 1 pr. milliard." først, når fejlen er blevet
      // siddende (js/liv-kopien.js)
      spørg: 'Her kommer der tit fejl, se skiltet. Hvor tit slipper en fejl igennem i dig?',
      gæt: {
        valg: [
          // 6,1 mia. bogstaver: 1 pr. tusind giver ca. 6 millioner nye fejl pr. kopi, 1 pr. million ca. 6.000
          { tekst: '1 ud af tusind', efter: 'Prøv det!', svar: 'Nej, langt sjældnere. Så fik hver ny celle millioner af nye fejl.' },
          { tekst: '1 ud af en million', efter: 'Prøv det!', svar: 'Nej, sjældnere. Så fik hver ny celle tusindvis af nye fejl.' },
          { tekst: 'Under 1 ud af en milliard', efter: 'Prøv det!', svar: 'Ja.' },
        ],
      },
      gør: 'Kopiér stigen igen, til en fejl bliver siddende.',
      // Under 1 pr. 10⁹ efter korrekturen (McCulloch og Kunkel 2008). Ca. 70 nye pr. barn (Jónsson m.fl. 2017). Hvorfor
      // det ikke modsiger hinanden, står i kortet "Hvorfor ligner jeg mine forældre?" (en af vejene til sidst)
      så: 'Under 1 pr. milliard bogstaver. En fejl, der bliver, er en mutation. Du har ca. 70, som ingen af dine forældre har.',
      // B20 og fælden "under 1 pr. milliard og ca. 70 i samme forløb" (docs/erfaringer/fakta-faelder-liv.md, Jónsson m.fl. 2017)
      mereSpørg: 'Hvordan kan du så have ca. 70?',
      mere: 'Før du blev til, blev opskriften kopieret mange gange i de celler, der blev til sæd og æg. Hver gang kunne der komme nogle få nye fejl, og nogle af dine 70 er skader, ikke kopifejl.',
      ord: ['mutation'],
    },
  ],
};
