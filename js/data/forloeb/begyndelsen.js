// Turen "Begyndelsen" (forløb 5, L5), en egen del i verdenen Liv. Ren data uden Three.js, så det kan testes i Node.
// Drejebogen står i docs/drejebog-liv.md, afsnit 4 (med Opus' noter i docs/fable/E10-liv-noter.md, afsnit 3, punkt
// 10-12), og skabelonen i docs/fable/E3-forloeb.md. Det, der rører scenen, står i js/begyndelsen.js under samme trin-id.
// Drejebogens trin 6 er "Det så du". Livets begyndelse er omstridt stof: Teksterne siger, hvad forsøgene viste, og at
// ingen ved, hvordan det skete.
// Fakta (docs/fakta-liv/begyndelsen.md, slået op igen 18. november 2026):
// - Miller, Science 117:528 (15. maj 1953): gnister i CH₄, NH₃, H₂ og H₂O (Lazcano og Bada 2003), "tre gasser og vand"
//   (E10-noterne, punkt 10). Vandet var lyserødt efter en dag og mørkerødt efter en uge (Wikipedia "Miller–Urey
//   experiment"). Ingen O₂ i kolben, så gasserne brænder ikke.
// - Luften: Parker m.fl. 2011 ("weakly reducing … N₂, CO₂ …", "significant yields of amino acids can still be
//   synthesized"). Cleaves m.fl. 2008: Med CO₂, N₂ og vand og kalk (calciumcarbonat) som buffer "yields of amino acids
//   greatly increased" (Wikipedia, læst 18. november 2026). Derfor "Ja, men det afhænger af, hvad der ellers er i vandet"
//   (ikke "færre", E10-noterne, punkt 11). Byggesten i Bennu: NASA 29. januar 2025.
// - Hinder: fosfolipider og fedtsyrer samler sig selv i vand (OpenStax Biology 5.1), også fedtagtige stoffer fra
//   Murchison-meteoritten (Deamer 1985).
// - QT45: Gianni m.fl., Science 391:1022-1028 (12. februar 2026), forfatternes manuskript PMC7618777 (læst 18. november
//   2026): 45 baser, i is ved −7 °C, 94,1 % rigtige bogstaver, udbytte ca. 0,2 % på 72 dage, med byggestykker af tre
//   bogstaver, som forskerne gav det.
// - Ingen har lavet liv af stoffer uden liv ("has not been observed experimentally", Wikipedia "Abiogenesis").

export const BEGYNDELSEN = {
  id: 'begyndelsen',
  del: 'begyndelsen',
  titel: 'Begyndelsen',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'hvordan livet måske begyndte',
  kernesætning: 'Livets byggesten laver sig selv af gas og energi, og de findes også i rummet. Men ingen har lavet liv af dem, og ingen ved, hvordan det skete første gang.',
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Hver celle i dig kommer fra en anden celle, og sådan hele vejen tilbage til de første celler for milliarder af år siden. Helt i begyndelsen af kæden blev noget, der ikke levede, til liv, tror forskerne.',
    betydning: 'I det små: Forsøgene viser, at nogle af trinene kan ske af sig selv, men ikke at det var sådan, det skete. I det store: Det, forskerne lærer her, bruger de, når de leder efter liv på Mars og i havene under isen på månerne Europa og Enceladus.',
  },
  trin: [
    {
      id: 'kolbe',
      spørg: 'Forskerne troede i 1953, at den unge Jord havde disse tre gasser. Hvad gør et lyn?',
      gæt: {
        valg: [
          { tekst: 'Ingenting', efter: 'Prøv det!', svar: 'Det ligner ingenting, men der kom nye stoffer i vandet.' },
          { tekst: 'Gasserne brænder', efter: 'Prøv det!', svar: 'De kan ikke brænde: Der er ingen ilt i kolben.' },
          { tekst: 'Der kommer nye stoffer i vandet', efter: 'Prøv det!', svar: 'Rigtigt: Lynet slår molekylerne i stykker, og stykkerne sætter sig sammen på nye måder.' },
        ],
      },
      gør: 'Tryk på Lyn tre gange.',
      // Drejebogen: "Vandet farves." Et lyn her er et døgn eller to i forsøget (Ærligt talt)
      // B20 (29. november 2026): skiltet "Aminosyrer" står ved de gule prikker i vandet (js/begyndelsen.js)
      så: 'Vandet farves. I det er der aminosyrer, byggestenene i dine proteiner, lavet af gas og lyn. Stanley Miller gjorde det i 1953.',
      // Hvad lynets stykker blev til (plan-begyndelsen-lyn.md afsnit 3, faktatjekket 3. december 2026): Miller, Biochim.
      // Biophys. Acta 23: 480-489 (1957) via Wikipedia "Miller–Urey experiment": "Hydrogen cyanide (HCN) and aldehydes
      // (e.g., formaldehyde, acetaldehyde) were demonstrated to form as intermediates early on in the experiment due to the
      // electric discharge", og Strecker-syntesen ("the reaction of an aldehyde, ammonia, and HCN to a simple amino acid")
      // "was occurring in the aqueous solution". Skal kunne læses uden spørgsmålet (på tablet og pc står mere alene).
      mereSpørg: 'Hvad blev stykkerne til?',
      mere: 'Lynets stykker blev først til små, nye molekyler som blåsyre (HCN) og formaldehyd. I vandet satte de sig sammen med ammoniak og blev til aminosyrer. Det fandt Miller selv ud af i 1957.',
      ord: ['aminosyre'],
    },
    {
      id: 'luften',
      spørg: 'I dag tror mange forskere, at luften mest var kuldioxid og nitrogen. Virker det stadig?',
      gæt: {
        valg: [
          { tekst: 'Ja', efter: 'Prøv det!', svar: 'Rigtigt, men kun med kalk. Uden kalk bliver der få.' },
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Det troede mange længe. Men med kalk i vandet kom der mange.' },
        ],
      },
      gør: 'Tryk på Skift luften, og så på Lyn.',
      // Skiltet "Kalk" på bunden i Så. Hvorfor kalken hjælper: Cleaves m.fl. 2008 (Wikipedia "Miller–Urey experiment"):
      // nitrit ødelægger aminosyrerne, kalk og C-vitamin gav mange flere, og havet kan have virket på samme måde.
      // "Holder vandet fra at blive surt" står ikke i kilden og bruges ikke (docs/fakta-liv/begyndelsen.md).
      så: 'Med kalk i vandet farves det igen. Ingen kender luften præcist, men byggestenene er også fundet i sten fra rummet.',
      mereSpørg: 'Hvorfor hjælper kalken?',
      mere: 'Lynet laver også stoffer, der ødelægger aminosyrerne igen. Med kalk og lidt C-vitamin i vandet blev der mange flere. Havet på den unge Jord kan have virket på samme måde, mener forskerne.',
      ord: [],
    },
    {
      id: 'hinde',
      spørg: 'Her er vand. En celle har en hinde om sig. Hvad gør fedtstof i vand?',
      gæt: {
        valg: [
          { tekst: 'Flyder ovenpå', efter: 'Prøv det!', svar: 'Nogle gør. Men disse har et hoved, der kan lide vand, og en hale, der skyr det.' },
          { tekst: 'Laver små bobler', efter: 'Prøv det!', svar: 'Rigtigt: Halerne gemmer sig for vandet, og laget lukker sig om sig selv.' },
          { tekst: 'Opløses', efter: 'Prøv det!', svar: 'Kun hovederne kan lide vand. Halerne skyr det og samler sig.' },
        ],
      },
      gør: 'Tryk på Dryp fedtstof.',
      // Skiltet "Vand indeni" midt i den største boble i Så. Hvorfor: den hydrofobe effekt, forenklet som i
      // docs/fakta-liv/begyndelsen.md afsnit 7, og et lag uden kanter (et fladt lag har kanter, hvor halerne rører vandet)
      så: 'De samler sig selv til små bobler med vand indeni. Det er ikke en celle, men nu er der en inderside.',
      mereSpørg: 'Hvorfor bliver det til bobler?',
      mere: 'Vandmolekylerne holder fast i hinanden, og halerne er i vejen, så de bliver skubbet sammen. I et dobbelt lag vender halerne ind mod hinanden og hovederne ud mod vandet. Et fladt lag har kanter, hvor halerne rører vandet, så det krummer og lukker sig til en boble.',
      ord: ['hinde'],
    },
    {
      id: 'rna',
      spørg: 'Her er et lille RNA, en slægtning til DNA. Kan det kopiere sig selv uden proteiner?',
      gæt: {
        valg: [
          { tekst: 'Ja', efter: 'Prøv det!', svar: 'Ikke helt endnu: Det lille RNA klarede det ikke helt selv.' },
          { tekst: 'Næsten', efter: 'Prøv det!', svar: 'Rigtigt: Forskerne er tæt på, men ikke helt.' },
          { tekst: 'Nej', efter: 'Prøv det!', svar: 'Det troede mange længe. Men i 2026 kom forskerne tæt på.' },
        ],
      },
      gør: 'Tryk på Kopiér, og hold øje med den orange ring.',
      så: 'Næsten. I 2026 byggede et lille RNA en kopi af sig selv: langsomt, med fejl og med forskernes hjælp.',
      // RNA-verdenen (docs/fakta-liv/begyndelsen.md): RNA er både opskrift og værktøj (RNA_PANEL siger det samme)
      mereSpørg: 'Hvorfor lige RNA?',
      mere: 'RNA kan både bære en opskrift, ligesom DNA, og arbejde som et værktøj, ligesom et protein. Derfor tror mange forskere, at det første liv brugte RNA til begge dele. Et RNA, der kopierer sig selv, ville være både opskrift og kopimaskine.',
      ord: ['rna'],
    },
    {
      id: 'trappen',
      spørg: 'Trappen viser, hvor langt forskerne er nået. Hvad mangler øverst, før det er liv?',
      gør: 'Prøv at nå det øverste trin: En celle.',
      så: 'At det hele kører af sig selv og kan udvikle sig. Dér er ingen nået til. Ingen ved, hvordan det skete.',
      ord: [],
    },
  ],
};
