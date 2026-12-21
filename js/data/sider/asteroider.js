// Teksterne i højre panel ved Asteroidebæltet (docs/drejebog-asteroidebaeltet.md, afsnit 8 og 9, A1): titlen, to tal,
// højst tre sætninger og fire spørgsmål, så "Vil du vide mere?" og "Ærligt talt". Stederne Hullerne og Jupiters følge har
// deres egen side. TEKST er det, scenen selv skriver (navnene, rammen i "Saml dem alle" og "Jupiters takt").
// Tallene står i docs/fakta-asteroidebaeltet.md (nummeret i parentes). Uden Three.js.
//
// Trojanerne nævnes kun ved deres eget sted (drejebogen, afsnit 1: "Drej med Jupiter" er det, man selv finder).

import { gå, sted, handling, kontakt } from '../../sideknap.js';

export const TAL = [
  ['Kendte i bæltet', 'ca. 1,5 millioner'], // B5 (december 2026)
  ['Alt i bæltet vejer', 'ca. 3 % af Månen'], // B2
];

const ÆRLIGT = '<p><b>Prikkerne</b> er de klareste af de ca. 1,5 millioner kendte asteroider, med deres rigtige baner fra NASA\'s JPL. Hver prik er tegnet mange tusind gange større end klippen. Banerne er regnet uden planeternes træk, så de passer bedst omkring 2026, og tiden løber derfor kun 100 år frem. Nogle asteroider går i takt med Jupiter: i middel præcis så hurtigt som Jupiter eller 3 gange rundt for hver 2 af Jupiters. Lige nu svinger de lidt frem og tilbage om takten, men her er de tegnet, så de går præcis i takt.</p>'
  + '<p><b>Farverne</b> er et forsigtigt bud: Blandt de store asteroider er der flest lyse af sten inderst i bæltet og flest mørke med kulstof yderst. Blandt de små er det mere blandet. Solen, Mars og Jupiter er tegnet meget større, end de er.</p>'
  + '<p><b>Kuglen</b> i "Saml dem alle" er regnet ud fra bæltets masse og et skøn over, hvor tætte stenene er (2-3 g/cm³). Den bliver ca. 1.200-1.300 km bred.</p>'
  + '<p><b>Hullerne:</b> Når klipperne er sorteret, er banerne tegnet som cirkler. I "Jupiters takt" bliver klippens bane strakt meget hurtigere ud, end det sker: Det tager nogle millioner år.</p>';

export const SIDE = {
  kort: 'Mellem Mars og Jupiter går over en million klipper rundt om Solen. Hver prik her er en rigtig asteroide med sin rigtige bane. Bæltet ser tæt ud, men klipper over 1 km ligger i snit ca. 2 millioner km fra hinanden.',
  emner: [
    {
      titel: 'Hvordan vejer man et bælte?',
      // B2, B3 (Pitjeva og Pitjev 2018)
      tekst: '<p>Alt, der har masse, trækker i alt andet. Asteroiderne trækker en lille smule i planeterne og i rumsonderne derude, og det kan måles i deres baner. Sådan har forskerne regnet ud, at hele bæltet kun vejer ca. 3 % af Månen.</p>'
        + '<p>Ceres, den største klippe, er alene over en tredjedel af det hele. ' + handling('Saml dem alle') + '</p>',
    },
    {
      titel: 'Hvorfor er det ikke resterne af en planet, der sprang?',
      // B16 (Olbers 1802, NASA: 4,6 milliarder år)
      tekst: '<p>For godt 200 år siden troede nogle astronomer, at asteroiderne var stumper af en planet, der var sprunget. Men alt i bæltet vejer langt mindre end Månen, og klipperne er lavet af forskellige ting.</p>'
        + '<p>Asteroiderne er rester fra dengang planeterne blev bygget for ca. 4,6 milliarder år siden. Her blev de aldrig samlet til en planet. ' + sted('hullerne', 'Se hvorfor') + '</p>',
    },
    {
      titel: 'Er det farligt at flyve igennem?',
      // B7 (Pioneer 10, 1972-73), B17 (regnet)
      tekst: '<p>Nej. Pioneer 10 var den første rumsonde, der fløj gennem bæltet, i 1972 og 1973. Siden er mange fløjet igennem uden at styre udenom, og ingen er blevet ramt af noget af betydning.</p>'
        + '<p>Der er så langt mellem klipperne, at man fra én klippe næsten aldrig kan se den næste med øjnene.</p>',
    },
    {
      titel: 'Falder der sten fra bæltet ned på Jorden?',
      // Ordene (Meteorit), V: ca. 6 % af de meteoritter, man ser falde, er fra Vesta (NASA)
      tekst: '<p>Ja. De fleste sten fra rummet, der falder ned på Jorden, er små stumper af asteroider. Ca. 6 % af dem, man ser falde, kommer fra Vesta, en af de største klipper i bæltet.</p>',
    },
  ],
  videre: [gå('solsystem:mars', 'Besøg Mars'), gå('solsystem:jupiter', 'Besøg Jupiter')],
  nørd: '<p><b>Prikkerne:</b> På en pc er det de ca. 64.000 klareste asteroider i bæltet (på en tablet ca. 20.000). De er alle ca. 2 km brede eller større. Over en million mindre er for svage til at være med.</p>'
    + '<p><b>Den første måne om en asteroide:</b> Rumsonden Galileo fløj forbi asteroiden Ida i 1993 og fandt en lille måne om den. Den hedder Dactyl.</p>'
    + '<p><b>Kuiperbæltet:</b> Langt ude bag Neptun er der et andet bælte, af is og sten. Pluto er en af de største kloder derude. ' + gå('solsystem:pluto', 'Besøg Pluto') + '</p>',
  ærligt: ÆRLIGT,
};

// Inde i bæltet (A2, dykket): ved én klippe i den tætteste del af bæltet. Tallene er regnet i faktagrundlaget (B4, B6, B17)
// og i js/data/asteroider/klipper.js.
const ÆRLIGT_INDE = '<p><b>Klipperne tæt på</b> er tegnet af os, med lige så langt imellem som i den tætteste del af bæltet (regnet ud fra NASA\'s skøn på 1,1-1,9 millioner klipper over 1 km). Kun de største klipper, prikkerne langt væk, har deres rigtige baner her. Formen på klippen er gættet.</p>'
  + '<p><b>Prikkerne</b> er tegnet langt større, end klipperne er, så du kan se dem. Jo tættere du kommer, jo mindre bliver de tegnet, til klippen til sidst har sin rigtige størrelse. "Som øjet ser" viser kun det, der er lyst nok til, at øjet kan se det.</p>'
  + '<p><b>Tiden</b> står stille, og klippen drejer meget hurtigere, end den ville.</p>';

export const SIDER = {
  inde: {
    tal: [['Klipper over 1 km i bæltet', '1,1-1,9 millioner'], ['Til den nærmeste', 'ca. 2 mio. km']], // B4, B6 (regnet)
    kort: 'Du er inde i den tætteste del af asteroidebæltet ved en klippe på ca. 3 km. Klipper over 1 km ligger i snit ca. 2 millioner km fra hinanden, ca. fem gange så langt som fra Jorden til Månen. Derfor kan du ikke se den næste klippe herfra.',
    emner: [
      {
        titel: 'Hvorfor ser bæltet så tæt ud udefra?',
        // B4, B13 (prikkerne er tegnet større)
        tekst: '<p>Udefra ser du hele bæltet på én gang, og der er over en million klipper over 1 km. Hver prik er desuden tegnet mange tusind gange større, end klippen er. Herinde er klipperne små, og rummet imellem dem er kæmpestort.</p>',
      },
      {
        titel: 'Kan man se andre klipper herfra?',
        // B17 (regnet med H-G: en klippe på 1 km kan ses ud til ca. 90.000-250.000 km, alt efter fasevinklen 0-60°, og
        // lidt længere med en lysere overflade eller et mørkere syn ude i rummet). Ceres og Vesta: m under 6 inden for ca. 1,2 AU
        tekst: '<p>Næsten aldrig med øjnene. En klippe på 1 km skal være nærmere end nogle hundrede tusind km, før øjet kan ane den. Fra nogle steder i bæltet kan de største, Ceres og Vesta, ses som svage stjerner. ' + kontakt('Som øjet ser') + '</p>',
        kontakt: 'Som øjet ser',
      },
      {
        titel: 'Hvordan regnede vi afstanden ud?',
        // B4, B6 og afsnit 6 (regnet)
        tekst: '<p>NASA skønner, at der er 1,1-1,9 millioner klipper over 1 km i bæltet. Banerne for de største viser, hvor i rummet bæltet er tættest. Fordeler man klipperne tilfældigt dér, får hver klippe i snit en terning på ca. 3 millioner km på hver led for sig selv, og den nærmeste nabo er ca. 2 millioner km væk.</p>',
      },
    ],
    videre: [sted('asteroider', 'Hele bæltet')],
    // B7 (Pioneer 10), regnet: 0,554 · n^(-1/3)
    nørd: '<p><b>Udregningen:</b> Ligger klipperne tilfældigt med n klipper pr. rumfang, er den nærmeste nabo i snit 0,55 · n<sup>-1/3</sup> væk. I den tætteste del af bæltet er n ca. 0,03 klipper over 1 km pr. (million km)³, og det giver ca. 1,8 millioner km.</p>'
      + '<p><b>Rumsonderne</b> flyver gennem bæltet uden at styre udenom. Den første var Pioneer 10 i 1972.</p>',
    ærligt: ÆRLIGT_INDE,
  },
  hullerne: {
    tal: [['Det største hul', '2,5 AU fra Solen'], ['Takten dér', '3 omgange for hver af Jupiters']], // B10, B11
    kort: 'Her er klipperne sorteret efter, hvor store deres baner er. Så kommer der mørke ringe frem, hvor der næsten ingen klipper er. Ved det største hul går en klippe 3 gange rundt om Solen, mens Jupiter går 1 gang.',
    emner: [
      {
        titel: 'Hvordan tømmer Jupiter hullerne?',
        // B11 (nogle få millioner år), Ordbogens Resonans (gyngen)
        tekst: '<p>En klippe i hullet kommer forbi Jupiter de samme to steder i sin bane igen og igen. Hver gang trækker Jupiter lidt i den, ligesom når man skubber en gynge i takt. Banen bliver mere og mere aflang, og efter nogle millioner år krydser den Mars\' bane, og klippen bliver slynget væk. ' + handling('Jupiters takt') + '</p>',
      },
      {
        titel: 'Hvorfor ses hullerne ikke på et billede?',
        // B13
        tekst: '<p>De fleste baner er lidt aflange, så klipperne kommer både længere ind og længere ud end hullet. På et billede af, hvor de er lige nu, ligger der derfor klipper overalt. Hullerne ses først, når klipperne sorteres efter banens størrelse.</p>',
      },
      {
        titel: 'Hvorfor blev der ingen planet her?',
        // B15 (hovedideen), B2
        tekst: '<p>Jupiter blev tung meget tidligt. Dens træk fik klipperne her til at fare så hurtigt, at de knustes, når de stødte sammen, i stedet for at klæbe sammen. Og det meste blev slynget væk. I dag vejer hele bæltet kun ca. 3 % af Månen.</p>',
      },
    ],
    videre: [sted('asteroider', 'Hele bæltet')],
    // B9
    nørd: '<p><b>Kirkwood-hullerne:</b> I 1866 lagde den amerikanske astronom Daniel Kirkwood mærke til, at der næsten ingen asteroider er de steder, hvor de ville gå i takt med Jupiter. Han forklarede det også selv med Jupiters træk. Hullerne er opkaldt efter ham.</p>'
      + '<p><b>Hullerne her:</b> 3:1 ved 2,50 AU, 5:2 ved 2,82 AU og 2:1 ved 3,28 AU (en klippe går 5 gange rundt, mens Jupiter går 2, og 2 gange, mens Jupiter går 1). Ved 7:3 (2,96 AU) er hullet svagere. 1 AU er Jordens afstand fra Solen.</p>',
    ærligt: ÆRLIGT,
  },
  trojanerne: {
    tal: [['Kendte trojanere', 'ca. 17.000'], ['Pladsen', '60° foran og bagved Jupiter']], // B18 (december 2026)
    kort: 'Jupiter har to sværme af asteroider med i sin bane, en 60° foran og en 60° bagved. De kaldes trojanerne. Prøv selv at se, hvad de gør, når tiden går.',
    emner: [
      {
        titel: 'Hvem flyver derud?',
        // L1
        tekst: '<p>Rumsonden Lucy blev sendt op i 2021 og når frem til trojanerne i 2027. Frem til 2033 skal den flyve tæt forbi flere af dem.</p>',
      },
    ],
    videre: [sted('asteroider', 'Hele bæltet'), gå('solsystem:jupiter', 'Besøg Jupiter')],
    // Wikipedia "Jupiter trojan" (svingningen tager i middel ca. 150 år)
    nørd: '<p><b>I takt med Jupiter:</b> Trojanerne går i middel præcis så hurtigt rundt om Solen som Jupiter. De svinger langsomt frem og tilbage om deres plads, i middel én gang på ca. 150 år. Her er de tegnet, som om de går præcis i takt, uden at svinge.</p>',
    ærligt: ÆRLIGT,
  },
};

// Det, scenen skriver
export const TEKST = {
  navne: { solen: 'Solen', mars: 'Mars', jupiter: 'Jupiter', bæltet: 'Asteroidebæltet', jorden: 'Jorden', vesta: 'Vesta' },
  note: 'Solen, Mars, Jupiter og prikkerne er tegnet større, end de er',
  tidFrem: ['en måned i sekundet', 'et år i sekundet'], // ▶ og ⏩ (jeres fund 7. december 2026: før et år og ti år)
  // "Saml dem alle" (drejebogens trin 2): rammen med Månen og kuglen i samme skala
  ramme: 'Samme skala: Månen og kuglen',
  månen: 'Månen',
  kuglen: 'Kuglen',
  samleDele: ['1. Ceres', '2. + Vesta, Pallas og Hygiea', '3. + alle de andre'],
  samletSlut: 'Hele bæltet: ca. en tredjedel så bred som Månen',
  saml: '🌑 Saml dem alle',
  tilbage: '↩ Sæt dem tilbage',
  // Ved hullerne, når klipperne er sorteret (B10, B11)
  hul31: 'Her går en klippe 3 gange rundt, mens Jupiter går 1',
  // "Jupiters takt" (drejebogens trin 3, B10-B12): fem dele, der hver står stille til "Næste ›" (jeres fund 7. december 2026)
  takt: '🪐 Jupiters takt',
  taktFart: ['et halvt år i sekundet', 'et år i sekundet'], // ▶ og ⏩ (jeres fund 8. december 2026: 1½ år var for hurtigt)
  klippen: (n) => `Klippen: ${n} ${n === 1 ? 'omgang' : 'omgange'}`,
  jupiter: (n) => `Jupiter: ${n} ${n === 1 ? 'omgang' : 'omgange'}`,
  taktDele: [
    ['1. Klippen går 3 gange rundt', 'Følg den lyse klippe og tællerne øverst: 3 omgange for klippen, mens Jupiter går 1.'],
    ['2. De mødes de samme to steder', 'Klippen indhenter Jupiter to gange pr. omgang for Jupiter. Altid ved de to gule ringe.'],
    ['3. Samme træk hver gang', 'Hvert møde giver klippen et lille træk, som skub på en gynge i takt. Banen bliver mere aflang.'],
    ['4. Slynget ud af bæltet', 'Nu krydser banen Mars\' bane. Før eller siden kommer klippen tæt på en planet og slynges væk.'],
    ['5. Derfor er der et hul', 'Alle klipper med den takt bliver slynget væk. Derfor er der næsten ingen ved den gule ring. De andre huller er andre takter med Jupiter.'],
  ],
  senere: 'Nogle millioner år senere …',
  // Dykket (A2): ringen, tælleren, mærket for den næste klippe og kontakterne inde i bæltet
  dykRing: 'Dyk ind her',
  nærmeste: 'Nærmeste klippe:', // (tallet og enheden står i hver sit felt, stilguiden A10)
  næste: (afstand) => `Næste klippe: ${afstand}`,
  kanIkkeSes: '(kan ikke ses)',
  somØjet: 'Som øjet ser',
  udAf: '↩ Ud af bæltet',
  tidenStår: 'tiden står stille',
  // Vesta (A3b): Dawns vej, kloden og stederne (D1-D3, V5-V7, V14)
  dawn: 'Dawn:', // (måneden står bagefter)
  dawnsVej: 'Rumsonden Dawns rigtige vej',
  tilIDag: 'tilbage til i dag',
  dawnIgen: '🛰️ Se Dawns vej igen',
  klodeDrejer: { vesta: 'Vesta drejer på 5,3 timer' },
  noteKlode: 'Her drejer den én gang på ca. 30 sekunder',
  noteSted: 'Kloden er drejet, så Solen står lavt over stedet',
  stedSkilte: { rheasilvia: 'Rheasilvia: ca. 500 km bredt', toppen: 'Toppen: over 20 km høj', marcia: 'Marcia: ca. 68 km', calpurnia: 'Calpurnia: ca. 50 km', minucia: 'Minucia: ca. 23 km' },
  skilteVed: { rheasilvia: ['rheasilvia', 'toppen'], toppen: ['toppen'], snemanden: ['marcia', 'calpurnia', 'minucia'] },
  noteInde: 'Prikkerne er tegnet langt større, end klipperne er',
  noteØje: 'Som øjet ser: kun det, der er lyst nok til øjet',
};
