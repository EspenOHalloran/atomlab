// Forløbet "Den nye stjerne" i bogen om Tycho Brahe (Opdagelserne, docs/drejebog-tycho.md, afsnit 5). Ren data uden DOM,
// så det kan testes i Node. T2 (19. november 2026) har drejebogens fire trin, og trin 2 er delt i to
// ("Tæt på eller langt væk?" og "Jorden og Månen", 20. november 2026), så der er fem. Vejene fra "Det så du" står i
// js/data/opdagelser/tycho.js (VEJE). Det, der rører scenen (himlen, tommelfingeren, Månen og skyderen), står i
// js/bog/tycho.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/tycho.md. Han tvivlede på sine øjne og spurgte sine tjenere og nogle bønder (afsnit 2:
// hans eget værk fra 1602, ikke bogen fra 1573). Skriv hverken "samme nat" eller "ikke samme nat" (afsnit 3). Han målte 7° 55′ til Schedir
// (n45). Lige under Månen ville forskellen være 58½′ (n56-n57). Farven og lyset måned for måned (afsnit 4). Den kunne
// ses til marts 1574 (afsnit 4).

export const DEN_NYE_STJERNE = {
  id: 'den-nye-stjerne',
  del: 'opdagelser',
  titel: 'Den nye stjerne',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'stjernen, der dukkede op i 1572',
  bagefter: 'Bagefter bladrer du selv i bogen.',
  // Kernesætning A (jeres valg 19. november 2026, drejebogen afsnit 1 og 16)
  kernesætning: 'Den nye stjerne i 1572 flyttede sig ikke mod de andre stjerner, selv når den stod højt og lavt. Så var den langt bag Månen, og himlen kan forandre sig. Det målte Tycho, og du har selv set sådan en stjerne eksplodere.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Siden den græske filosof Aristoteles havde de fleste lærde i næsten 2.000 år ment, at alt bag Månen var evigt og aldrig forandrede sig. Tycho viste med en omhyggelig måling, at de tog fejl.',
    betydning: 'I det små: Stjerner som Tychos laver jern, når de eksploderer, og noget af jernet i dit blod kommer fra den slags eksplosioner. I det store: Tychos målinger af planeterne hjalp senere Johannes Kepler med at finde ud af, at planeterne ikke går i helt runde cirkler.',
  },
  // Vinkene (stilguiden B5, js/bog/tycho.js), kun mens trinet venter
  vink: {
    forkert: 'Se på den lille tegning i hjørnet. Hvilken stjerne er ny?',
    lavt: 'Godt, højt oppe er det 7° 55′. Træk den nu ned, så den står lavt.',
    højt: 'Godt, lavt nede er det 7° 55′. Træk den nu op, så den står højt.',
  },
  trin: [
    {
      id: 'stjernen',
      kapitel: 'Herrevad, 11. november 1572',
      // Forsiden har lige vist den nye stjerne, så spørgsmålet er, hvor den er (eftersynet 24. december 2026, fund 10)
      spørg: 'Tycho ser op på Cassiopeia, stjernebilledet, der ligner et W. Kan du finde stjernen, der ikke plejer at være der?',
      // "Før": den lille tegning i hjørnet uden den nye stjerne (B20: samme ord som mærket)
      gør: 'Tryk på stjernen, der ikke er på tegningen "Før".',
      // Ikke "end Venus" den første aften: Tycho skriver det om hele november (side D). Det står i trin 4
      så: 'Den er klarere end alle andre stjerner. Tycho tror ikke sine egne øjne, så han spørger sine tjenere og nogle bønder, der kører forbi, og de kan også se den.',
      ord: [],
    },
    {
      // Trin 2 og 3 var ét trin til 20. november 2026 (fund: "Jeg fatter ikke en skid af, hvad der er meningen her").
      // Nu først tommelfingeren alene, så Jorden og Månen, og spørgsmålet først, når man har set tommelfingeren hoppe
      id: 'tommel',
      kapitel: 'Tæt på eller langt væk?',
      // B20 (30. november 2026): "Kig efter: …" står nu som mærke under tegningen, når man har skiftet øje (js/bog/tycho.js)
      spørg: 'Man troede, at himlen aldrig forandrer sig, så stjernen måtte være tæt på. Her er et forsøg: din tommelfinger foran et kloster langt væk.',
      gør: 'Tryk på Skift øje, og se tommelfingeren og klosteret.',
      så: 'Tommelfingeren hopper, men klosteret langt væk står stille: Jo tættere på, jo mere hopper det. Det hedder parallakse (forskydning).',
      ord: ['parallakse'],
    },
    {
      id: 'parallakse',
      kapitel: 'Jorden og Månen',
      // Intet gæt (Færre gæt PR 7, stilguiden B4): Tegningen svarer lige efter
      spørg: 'Her er Jorden og Månen, og langt bag dem stjernerne. Hopper den nye stjerne ligesom tommelfingeren, når Tycho ser den fra et andet sted?',
      // Med mærkernes ord (Månen og Den nye stjerne i tegningen). Det, man skal se, står som mærke under tegningen
      gør: 'Tryk på Flyt Tycho, og hold øje med Månen og Den nye stjerne.',
      // Månens parallakse er ca. 57′ (58½′ lige under Månen, n56-n57), og Månen er ca. ½° bred
      så: 'Månen er tæt på, så den hopper næsten en grad, omtrent to gange sin egen bredde. Den nye stjerne hopper ikke, så den må være langt væk, ude mellem stjernerne.',
      // B20: hvorfor Månen hopper. Til siden flytter han sig én jordradius (ca. 6.400 km, nedad tæller ikke), og Månen er
      // ca. 384.000 km væk (ca. 60 gange), så retningen ændrer sig ca. 1/60 radian, knap 1° (faktatjek i docs/fakta-videnskabsfolk/faktatjek-b20.md)
      mereSpørg: 'Hvorfor hopper Månen, men ikke stjernen?',
      mere: 'På siden af Jorden står Tycho ca. 6.400 km længere til siden end på toppen. Månen er kun ca. 60 gange længere væk end det, så den ses næsten en grad et andet sted. Stjernerne er så langt væk, at de næsten ikke flytter sig.',
      ord: [],
    },
    {
      id: 'hoejt',
      kapitel: 'Højt og lavt',
      // Broen fra "Flyt Tycho": Når stjernen står lavt, ser han den lidt fra siden af Jorden (jo lavere, jo mere).
      // Kortere 30. november 2026 (B20), og først sætningen om scenen (instrumentet og Schedir)
      spørg: 'Tychos instrument måler afstanden fra den nye stjerne til Schedir. Når den står lavt, ser han den lidt fra siden. Hvad måler han så?',
      gæt: {
        // Alene: Med svarene og knapperne "Drej højt" og "Drej lavt" rullede linjen på 844×390 (B20, 30. november 2026)
        alene: true,
        valg: [
          { tekst: 'En anden afstand', svar: 'Det ville den, hvis stjernen var tæt på. Men Tycho målte det samme hver gang.' },
          { tekst: 'Samme afstand', svar: 'Rigtigt gættet!' },
          { tekst: 'Stjernen er væk', svar: 'Nej. Cassiopeia går aldrig ned under horisonten i Danmark.' },
        ],
      },
      // Med knappernes ord og mærket "Afstand til Schedir" under tegningen (B20)
      gør: 'Tryk på Drej højt og Drej lavt (eller drej himlen), og se Afstand til Schedir.',
      // "i flere måneder": Han gentog målingen højt og lavt mange gange (fakta afsnit 3)
      så: 'Højt og lavt, i flere måneder: altid 7° 55′. Den flytter sig ikke, så den er langt bag Månen, og himlen kan altså forandre sig.',
      // B20: broen fra "Flyt Tycho" forklaret. Parallaksen er størst ved horisonten og 0 lige over hovedet
      mereSpørg: 'Hvorfor ser han den fra siden, når den står lavt?',
      mere: 'Står stjernen lige over ham, ser han den fra toppen af Jorden, ligesom fra Jordens midte. Står den lavt, ser han den næsten fra siden af Jorden, ligesom Tycho på tegningen før. Derfor ville en stjerne tæt på hoppe mest, når den står lavt.',
      ord: [],
    },
    {
      id: 'falmer',
      kapitel: 'Stjernen falmer',
      // Først sætningen om scenen: linjen under skyderen siger "Klarere end Venus og Jupiter" i november 1572
      spørg: 'I november 1572 er den klarere end Venus og Jupiter. Bliver den ved med det?',
      gør: 'Træk månederne frem til begyndelsen af 1574, og hold øje med lyset og farven.',
      // Supernova af type Ia: en hvid dværg (fakta afsnit 6). "En stjerne, der eksploderede" er ærligt nok her
      så: 'Den falmer fra hvid som Jupiter til rød som Aldebaran og bleg som Saturn, og så er den væk. I dag ved vi, at det var en stjerne, der eksploderede: en supernova.',
      // (fra to af svarene på gættet, der gik ud i Færre gæt PR 7) Juli og august 1573: som de klareste i Cassiopeia (fakta afsnit 4)
      mereSpørg: 'Flyttede den sig imens?',
      mere: 'Den blev på sin plads mellem stjernerne hele tiden, kun lyset og farven ændrede sig. I juli 1573 var den kun så klar som de klareste stjerner i Cassiopeia.',
      ord: ['supernova'],
    },
  ],
};
