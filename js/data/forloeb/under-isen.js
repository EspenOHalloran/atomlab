// Forløbet "Under isen" i Solsystemet (docs/drejebog-maaner.md, afsnit 3-4). Ren data uden Three.js, så det kan testes
// i Node. Det, der rører scenen (snittet, lupen, magnetfeltet og kontakten "Hav"), står i js/maaner/underisen.js under
// samme trin-id. M2 (20. november 2026) lavede trin 1-2, M3 (20. november 2026) trin 3-5 (fontænerne, tavlen og "Er der
// liv?") og den valgte kernesætning (drejebogens afsnit 1, valgt 12. november 2026). M4 (20. november 2026): trin 4's Gør er
// flyveturen gennem fontænen (js/maaner/flyvetur.js).
// Fakta (docs/fakta-maaner-liv.md afsnit 1 og drejebogens afsnit 16): isen 15-25 km, havet 60-150 km og "måske dobbelt
// så meget vand som i alle Jordens have" (NASA, skøn), Galileos måling "omkring år 2000" (Kivelson m.fl. 2000).
// Trin 3-5: Enceladus ca. 504 km bred, Cassini opdagede fontænerne i 2005, over 100 fontæner (Porco m.fl. 2014: 101) langs
// fire revner ved sydpolen (fakta-maaner-liv.md afsnit 2). Liv: ikke fundet, og ingen har kunnet se efter (fælden
// "Cassini fandt ikke liv" i docs/erfaringer/fakta-faelder-liv.md).

export const UNDER_ISEN = {
  id: 'under-isen',
  del: 'solsystem',
  fænomen: 'underisen', // fænomenet i Solsystemet, der viser forløbet (js/faenomenskaerm.js vælger det)
  titel: 'Under isen',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'havene under isen på to måner',
  kernesætning: 'Under isen på Europa og Enceladus er der et hav. Enceladus sprøjter havet ud i rummet, så vi har kunnet smage på det og fundet næsten alt, liv har brug for, men ingen har endnu kunnet se efter, om der er liv.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Liv behøver måske slet ikke sollys. Ved varme kilder på bunden af Jordens have lever bakterier i bælgmørke af stoffer fra kilderne, og Enceladus har spor af den slags kilder.',
    betydning: 'Findes der liv i et hav under isen, er liv måske begyndt to gange i det samme solsystem, og så kan det være almindeligt i universet. Derfor er to rumsonder på vej til Jupiters isdækkede måner: NASA\'s Europa Clipper og ESA\'s Juice. De når Jupiter i 2030 og 2031.',
  },
  // Vinkene (stilguiden B5), kun mens trinet venter
  vink: {
    snit: 'Træk lidt længere ned. Når snittet er over halvvejs, glider det selv resten.',
    hav: 'Prøv også at slå havet fra, og se, hvad Galileo så måler.',
    modlys: 'Drej videre, til Enceladus står mørk foran Solen. Så lyser fontænerne.',
    tavle: 'Træk et kort hen på en række på tavlen, eller tryk på kortet og så på rækken.',
    flyv: 'Tryk på "Flyv med Cassini" for at flyve gennem sprøjtet og fange iskorn og gas.',
  },
  trin: [
    {
      id: 'snit',
      spørg: 'To måner dækket af is. Europa kredser om Jupiter, den lille Enceladus om Saturn. Hvad tror du, der er under isen?',
      gæt: {
        valg: [
          { tekst: 'Is hele vejen ind', svar: 'Isen er kun det yderste lag.' },
          { tekst: 'Sten', svar: 'Inderst er der sten, men først kommer et hav.' },
          { tekst: 'Vand', svar: 'Ja, et hav under isen.' },
        ],
      },
      gør: 'Træk ned over Europa, eller tryk på Skær igennem.',
      så: 'Under ca. 20 km is er der et hav, 60-150 km dybt. Det er måske dobbelt så meget vand som i alle Jordens have.',
      // B20: tidevandet som på tavlens kort "Varme fra tidevandet" og sidens "Hvorfor fryser havene ikke?"
      mereSpørg: 'Hvorfor fryser havet ikke?',
      mere: 'Jupiter trækker i Europa, så månen hele tiden bliver æltet og varmet indefra. Isen ovenpå holder på varmen som et låg. Og salt vand fryser først ved en lavere temperatur end rent vand.',
      ord: [],
    },
    {
      id: 'felt',
      // Feltet og Galileos måler kommer først efter gættet (js/maaner/underisen.js), for de afslører svaret (tjekliste D).
      // Spørg og gættene er korte, så linjen ikke ruller på 844×390 (målt 30. november 2026)
      spørg: 'Ingen har set havet. Hvordan ved forskerne, at det er der?',
      gæt: {
        // alene: Gættene og knappen Hav i samme række fik linjen til at rulle på 844×390 (B20, 30. november 2026)
        alene: true,
        valg: [
          { tekst: 'En rumsonde så vandet', svar: 'Intet kamera kan se gennem 20 km is.' },
          { tekst: 'En rumsonde målte et magnetfelt', svar: 'Ja. Det er målt, men på en omvej.' },
          { tekst: 'Det er bare et gæt', svar: 'Det er mere end et gæt. Det er målt, men på en omvej.' },
        ],
      },
      gør: 'Slå Hav fra og til, og se på Galileos magnetometer.',
      så: 'Salt vand leder strøm. Når Jupiters magnetfelt vipper, laver havet sit eget lille felt, og det målte rumsonden Galileo omkring år 2000.',
      // B20 (planen afsnit 2): induktion som på et induktionskomfur, og is og sten leder næsten ikke strøm
      mereSpørg: 'Hvorfor laver havet et felt?',
      mere: 'Når et magnetfelt ændrer sig, sætter det strøm i gang i alt, der leder strøm, og strømmen laver et felt, der vender modsat. Det er det samme, der gør gryden varm på et induktionskomfur. Is og sten leder næsten ikke strøm, så feltet må komme fra et lag, der leder godt, og det bedste bud er salt vand.',
      ord: ['magnetfelt'],
    },
    {
      id: 'fontæner',
      // Fontænerne er skjult, mens man gætter (js/maaner/underisen.js), og skiltet "Sydpolen" står i scenen
      spørg: 'Ved sydpolen opdagede Cassini noget mærkeligt. Hvad var det?',
      gæt: {
        valg: [
          { tekst: 'Støv fra et nedslag', svar: 'Støv ville falde ned igen. Det her bliver ved og ved.' },
          { tekst: 'Vand og is, der sprøjter op', svar: 'Ja.' },
          { tekst: 'Gas fra Saturn', svar: 'Det kommer inde fra månen selv.' },
        ],
      },
      gør: 'Drej Enceladus, så Solen står bag den.',
      så: 'Over 100 fontæner sprøjter vand og is ud gennem revner ved sydpolen. Vandet kommer fra et hav under isen.',
      // B20: Iskornene spreder lyset fremad (som laboratoriets linje ved Enceladus siger)
      mereSpørg: 'Hvorfor lyser de kun i modlys?',
      mere: 'Iskornene er meget små, og så små korn sender mest lys videre fremad, ligesom støv på en rude lyser op, når man kigger gennem den mod Solen. Derfor lyser fontænerne, når Solen står bag dem, og forfra er de næsten usynlige.',
      ord: ['fontaene'],
    },
    {
      id: 'tavle',
      spørg: 'Cassini fløj gennem sprøjtet. Hvad fandt den, som liv kan bruge?',
      gæt: {
        // alene: Linjen rullede på 844×390 med knappen i samme række (B20, 30. november 2026)
        alene: true,
        valg: [
          { tekst: 'Kun vand', svar: 'Mere end det: også salt, brint og stoffer med kulstof.' },
          { tekst: 'Vand og salt', svar: 'Og mere endnu: brint og stoffer med kulstof.' },
          { tekst: 'Næsten alt, liv har brug for', svar: 'Ja, vand, energi og stoffer.' },
        ],
      },
      gør: 'Flyv med Cassini gennem sprøjtet, og læg de fire fund på tavlen.',
      så: 'Enceladus har næsten alt, liv har brug for, og det meste er målt. På Europa er det meste regnet eller gættet.',
      ord: [],
    },
    {
      id: 'liv',
      spørg: 'Nu er tavlen fyldt, undtagen rækken Liv. Er der liv i havet?',
      gæt: {
        valg: [
          { tekst: 'Ja', svar: 'Det ved ingen endnu.' },
          { tekst: 'Nej', svar: 'Det ved ingen endnu.' },
          { tekst: 'Det ved ingen', svar: 'Ja. Det ved ingen endnu.' },
        ],
      },
      gør: 'Tryk på Liv nederst på tavlen.',
      så: 'Det ved ingen. Cassini kunne ikke se efter liv, og det har ingen rumsonde endnu kunnet.',
      ord: [],
    },
  ],
};
