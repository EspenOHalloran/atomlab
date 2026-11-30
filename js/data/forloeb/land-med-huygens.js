// Forløbet "Land med Huygens" i Solsystemet (docs/drejebog-maaner.md, afsnit 3, 7 og 8). Ren data uden Three.js, så det
// kan testes i Node. Det, der rører scenen (Cassini, Huygens, faldskærmen, disen, måleren og Huygens' kamera), står i
// js/maaner/landhuygens.js og js/maaner/nedtur.js under samme trin-id.
// M5a (21. november 2026): trin 1-2 (slip Huygens og turen gennem disen). M5b (21. november 2026): trin 3-4 (landingen
// med stenene og de tabte billeder) og kernesætning A (drejebogens afsnit 1, jeres valg 20. november 2026).
// Fakta (docs/fakta-maaner-liv.md afsnit 4, drejebogens afsnit 16 og js/data/maaner/landhuygens.js): 2 t 27 min 50 s i
// faldskærm, kameraet kunne se jorden fra ca. 30 km, halvt så højt som ventet (ESA). Disen er der hele vejen ned (fælden
// "kom ud af disen" i docs/erfaringer/fakta-faelder-liv.md). Udefra havde Cassini og teleskoper på Jorden kun set lyse og
// mørke egne gennem disen i infrarødt lys, så "ingen havde set jorden tæt på".
// M5b: lampen 700 m oppe målte jordens farve (ESA), stenene er små sten af is (ESA: "a mixture of water and hydrocarbon
// ice", "more pebble-sized"), ca. −179 °C (som Titans side i js/data/sider/saturn.js), "a dry riverbed" (Tomasko m.fl.
// 2005, at væsken var metan, er forskernes tolkning: "nok"), 700 billeder planlagt og 350 kom frem, fordi Cassini aldrig
// lyttede på kanal A (Wikipedia efter ESA, fakta-maaner-liv.md afsnit 4). Den eneste landing så langt ude (RS).

export const LAND_MED_HUYGENS = {
  id: 'land-med-huygens',
  del: 'solsystem',
  fænomen: 'landhuygens', // fænomenet i Solsystemet, der viser forløbet (js/faenomenskaerm.js vælger det)
  titel: 'Land med Huygens',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'landingen på Saturns måne Titan',
  // Kernesætning A (drejebogens afsnit 1)
  kernesætning: 'Under Titans orange dis fandt Huygens floder og sten af is. Den er den eneste rumsonde, der er landet så langt ude, og halvdelen af billederne gik tabt på vejen.',
  // Opsamlingen (nr. 16, M8 i docs/plan-mindre-paa-skaermen.md afsnit 3g, faktatjekket i 3h): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Titan er det eneste sted, vi kender, ud over Jorden, hvor der i dag er regn, floder og søer. Men det, der regner, er mest metan, som på Jorden er en gas.',
    betydning: 'I det små: Den orange dis er stoffer med kulstof, som især sollyset laver af metan og nitrogen højt oppe i luften. Det er den slags stoffer, livet på Jorden er bygget af, og derfor vil forskerne gerne vide, hvad de kan blive til. I det store: NASA vil efter planen sende en flyvende drone, Dragonfly, af sted i 2028, og den skal undersøge dem tæt på fra 2034.',
  },
  slut: 'Titan blev fundet i 1655 af Christiaan Huygens, som sonden er opkaldt efter.',
  vink: {
    slip: 'Tryk på "Slip Huygens" for at sende Huygens af sted mod Titan.',
    kamera: 'Hold øje med Huygens\' kamera nederst i hjørnet.',
    land: 'Tryk på "Land" for at lade Huygens dale det sidste stykke ned.',
    sten: 'De to sten står i de lyse ringe. Tryk på dem.',
    kanaler: 'Tryk på modtagerne A og B på Cassini.',
  },
  trin: [
    {
      id: 'slip',
      // Skiltene "Cassini" og "Huygens" står i scenen (js/maaner/landhuygens.js)
      spørg: 'Titan er pakket ind i tyk, orange dis. Huygens skal ned i faldskærm. Hvor lang tid tror du, det tager?',
      gæt: {
        // alene: Linjen rullede på 844×390 med knappen i samme række (B20, 30. november 2026)
        alene: true,
        valg: [
          { tekst: 'Et par minutter', svar: 'Meget længere.' },
          { tekst: 'En halv time', svar: 'Længere endnu.' },
          { tekst: 'Over to timer', svar: 'Ja, næsten to en halv time.' },
        ],
      },
      gør: 'Tryk på Slip Huygens.',
      så: 'Over to timer, for luften er tyk, og faldskærmen falder langsomt. Vi spoler frem.',
      ord: [],
    },
    {
      id: 'disen',
      // Turen ned venter, til man har gættet (B13: ellers kunne kameraet vise svaret, mens man gætter)
      spørg: 'Ingen havde set Titans jord tæt på. Hvornår kan Huygens\' kamera se den gennem disen?',
      gæt: {
        valg: [
          { tekst: 'Med det samme', svar: 'Højt oppe ser kameraet kun dis.' },
          { tekst: 'Halvvejs nede', svar: 'Senere endnu.' },
          { tekst: 'Først tæt på jorden', svar: 'Ja, ca. 30 km over jorden.' },
        ],
      },
      gør: 'Hold øje med Huygens\' kamera.',
      så: 'Først ca. 30 km over jorden kunne kameraet se jorden, halvt så højt som ventet. Fra lyse bakker løber spor af floder ned mod en flad, mørk slette.',
      ord: [],
    },
    {
      id: 'landet',
      spørg: '700 m over jorden tænder Huygens en lampe. Hvad tror du, den skal bruge den til?',
      gæt: {
        // alene: Linjen rullede på 844×390 med knappen i samme række (B20, 30. november 2026)
        alene: true,
        valg: [
          // (de to korte står først, så de kan stå i samme række, og linjen ikke ruller på 844×390)
          { tekst: 'At se i mørket', svar: 'Der er tusmørke, ikke mørkt.' },
          { tekst: 'At blive fundet', svar: 'Der er ingen til at finde den.' },
          { tekst: 'At måle farven på jorden', svar: 'Ja. Derfor ved vi, hvilken farve jorden har.' },
        ],
      },
      gør: 'Tryk på Land, og så på de to sten i de lyse ringe.',
      så: 'Stenene er af is, hårde som sten ved ca. −179 °C. Huygens står i et tørt flodleje, som nok er gravet af flydende metan.',
      // B20 (planen afsnit 2): meget kold is er langt hårdere (ikke jævnt med kulden, fælden i fakta-faelder.md), og is er Titans "sten"
      mereSpørg: 'Hvordan kan is være hård som sten?',
      mere: 'Is ved 0 °C er blød, men meget kold is er langt hårdere. Ved ca. −179 °C er den hård som sten og smelter aldrig. Derfor er is på Titan det, sten er hos os.',
      ord: ['metan'],
    },
    {
      id: 'tabt',
      spørg: 'Huygens sendte billeder til Cassini på to radiokanaler, A og B. Der skulle komme 700 billeder. Hvor mange tror du, der kom?',
      gæt: {
        valg: [
          { tekst: 'Alle 700', svar: 'Desværre ikke.' },
          { tekst: '350', svar: 'Ja.' },
          { tekst: 'Ingen', svar: 'Heldigvis kom der nogle.' },
        ],
      },
      gør: 'Tænd A og B, og se, hvad der kommer igennem.',
      så: '350. En fejl i kommandoerne gjorde, at Cassini aldrig lyttede på kanal A, så halvdelen af billederne gik tabt.',
      ord: [],
    },
  ],
};
