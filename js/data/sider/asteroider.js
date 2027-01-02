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
        + '<p>Ceres, den største klippe, er alene over en tredjedel af det hele. ' + handling('Saml dem alle') + ' ' + sted('ceres', 'Flyv til Ceres') + '</p>',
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
      tekst: '<p>Ja. De fleste sten fra rummet, der falder ned på Jorden, er små stumper af asteroider. Ca. 6 % af dem, man ser falde, kommer fra Vesta, en af de største klipper i bæltet. ' + sted('vesta', 'Flyv til Vesta') + '</p>',
    },
  ],
  videre: [sted('vesta', 'Vesta'), sted('ceres', 'Ceres'), gå('solsystem:mars', 'Besøg Mars'), gå('solsystem:jupiter', 'Besøg Jupiter')],
  nørd: '<p><b>Prikkerne:</b> På en pc er det de ca. 64.000 klareste asteroider i bæltet (på en tablet ca. 20.000). De er alle ca. 2 km brede eller større. Over en million mindre er for svage til at være med.</p>'
    + '<p><b>Den første måne om en asteroide:</b> Rumsonden Galileo fløj forbi asteroiden Ida i 1993 og fandt en lille måne om den. Den hedder Dactyl.</p>'
    + '<p><b>Kuiperbæltet:</b> Langt ude bag Neptun er der et andet bælte, af is og sten. Pluto er en af de største kloder derude. ' + gå('solsystem:yderst:yderst', 'Se Kuiperbæltet') + ' ' + gå('solsystem:pluto', 'Besøg Pluto') + '</p>',
  ærligt: ÆRLIGT,
};

// Inde i bæltet (A2, dykket): ved én klippe i den tætteste del af bæltet. Tallene er regnet i faktagrundlaget (B4, B6, B17)
// og i js/data/asteroider/klipper.js.
const ÆRLIGT_INDE = '<p><b>Klipperne tæt på</b> er tegnet af os, med lige så langt imellem som i den tætteste del af bæltet (regnet ud fra NASA\'s skøn på 1,1-1,9 millioner klipper over 1 km). Kun de største klipper, prikkerne langt væk, har deres rigtige baner her. Formen på klippen er gættet.</p>'
  + '<p><b>Prikkerne</b> er tegnet langt større, end klipperne er, så du kan se dem. Jo tættere du kommer, jo mindre bliver de tegnet, til klippen til sidst har sin rigtige størrelse. "Som øjet ser" viser kun det, der er lyst nok til, at øjet kan se det.</p>'
  + '<p><b>Striberne</b>, når du dykker ind, er tegnet som på et foto, hvor linsen har været åben et kort øjeblik. Man ville også flyve meget længere tid.</p>'
  + '<p><b>Tiden</b> står stille, og klippen drejer meget hurtigere, end den ville.</p>';

// Vesta og Ceres og stederne på dem (A3b og A3c). Tallene står i docs/fakta-asteroidebaeltet.md, afsnit 3, 4 og 11 (V, D og F).
const KORTET = '<p><b>Kortet</b> er lavet af Dawns billeder og målinger af højderne, og bjergene er ikke gjort højere. Skyggerne i billederne er regnet væk, og programmet lægger selv lys og skygge ud fra højderne. Kortet er i gråtoner, og den svage farvetone er vores.</p>';
const ÆRLIGT_VESTA = KORTET
  + '<p><b>Nordpolen</b> lå i mørke, da Dawn kom. Derfor er farven dér gættet, og højderne tættest på polen er glattet ud.</p>'
  + '<p><b>Tiden:</b> Vesta drejer én gang på 5,3 timer, men her på ca. 30 sekunder. På vej herud er Dawn tegnet som et lys, for den er alt for lille til at kunne ses.</p>';
const ÆRLIGT_STED = KORTET + '<p><b>Solen:</b> Kloden er drejet, så Solen står lavt over stedet, og tiden står stille. Så kan man se formerne på skyggerne.</p>';
// Schröder m.fl. 2017 (G1): Cerealia Facula kaster 6 gange så meget lys tilbage som Ceres i middel. PLET i js/asteroider/klode.js:
// tæt på 2 · (1 + 2) = 6 gange, langt fra 2 · (1 + 6) = 14 gange
const PLETTER_TÆT = '<p><b>Pletterne</b> lyser ikke selv. Her er de ca. 6 gange så lyse som resten af Ceres, og det passer med Dawns målinger.</p>';
const ÆRLIGT_CERES = '<p><b>Pletterne</b> lyser ikke selv. De er ca. 6 gange så lyse som resten, men på afstand har vi gjort dem over dobbelt så lyse igen. Gløden er også tegnet: Den viser, at de var for lyse til mange af Dawns billeder. Tæt på forsvinder den.</p>'
  + KORTET
  + '<p><b>Sydpolen:</b> Tættest på polen mangler billedet, så farven dér er gættet.</p>'
  + '<p><b>Tiden:</b> Ceres drejer én gang på ca. 9 timer, men her på ca. 50 sekunder. Flyvningen begynder ved Vesta i september 2012, også når du kommer et andet sted fra. Dawn er tegnet som et lys, for den er alt for lille til at kunne ses.</p>';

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
    tal: [['Et tydeligt hul', '2,5 AU fra Solen'], ['Takten dér', '3 omgange for hver af Jupiters']], // B10, B11
    kort: 'Her er klipperne sorteret efter, hvor store deres baner er. Så kommer der mørke ringe frem, hvor der næsten ingen klipper er. Ved et af de tydeligste huller går en klippe 3 gange rundt om Solen, mens Jupiter går 1 gang.',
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
        tekst: '<p>Jupiter blev tung meget tidligt. Dens træk fik klipperne her til at fare så hurtigt, at de knustes, når de stødte sammen, i stedet for at klæbe sammen. Og mange af dem blev slynget væk. I dag vejer hele bæltet kun ca. 3 % af Månen.</p>',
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

// Vesta (A3b)
Object.assign(SIDER, {
  vesta: {
    tal: [['Bredde', 'ca. 525 km'], ['Afstand til Solen', '2,4 gange Jordens']], // V2, V5
    // V3, V10, V12
    kort: 'Vesta er den næsttungeste klippe i asteroidebæltet. Den er skæv, fordi to kæmpe slag har slået et stort stykke af den ved sydpolen. Nogle af stumperne er faldet ned på Jorden.',
    emner: [
      {
        titel: 'Hvordan ved vi, at der er stykker af Vesta på Jorden?',
        // V10 (NASA 2012), F1 (McCord m.fl. 1970: båndet ved 0,9 µm er infrarødt)
        tekst: '<p>Sten er lavet af mineraler (små krystaller), og hvert mineral sluger bestemte farver af lyset, også farver, vi ikke kan se. I 1970 opdagede astronomer, at Vestas lys mangler de samme farver som en bestemt slags meteoritter (sten fra rummet, der er faldet ned).</p>'
          + '<p>Rumsonden Dawn målte det tæt på i 2011 og 2012, og det passede. Ca. 6 % af de meteoritter, man ser falde, kommer fra Vesta.</p>',
      },
      {
        titel: 'Hvorfor er Ceres rund, og Vesta ikke?',
        // Wikipedia "4 Vesta" (28 % af Ceres' masse), F2 (Fu m.fl. 2014)
        tekst: '<p>Jo tungere en klode er, jo hårdere trækker den i sig selv, og det gør den rund. Ceres er tung nok til at være næsten rund. Vesta vejer kun lidt over en fjerdedel så meget. ' + sted('ceres', 'Flyv til Ceres') + '</p>'
          + '<p>Vesta var nok rundere, da den var ung og varm. Men da de to store slag ramte, var den blevet kold og hård, og så kunne den ikke blive rund igen.</p>',
      },
      {
        titel: 'Hvorfor er der furer om ækvator?',
        // V13
        tekst: '<p>Den største fure er ca. 465 km lang og op til 22 km bred. Furerne er nok sprækker fra det store slag ved sydpolen: Det rystede hele Vesta. Forskerne er ikke helt enige om, hvordan det skete.</p>',
      },
      {
        titel: 'Er der jern inde i Vesta?',
        // V11, F3 (Russell m.fl. 2012: ca. 220 km på tværs. Park m.fl. 2025: lille eller ingen kerne)
        tekst: '<p>Måske, men ikke så meget, som man troede. Dawn målte Vestas tyngde, og i 2012 regnede forskerne ud, at der er en kerne af jern på ca. 220 km på tværs. I 2025 blev målingerne regnet igennem igen, og nu tyder de på, at kernen er meget mindre eller slet ikke er der.</p>',
      },
    ],
    videre: [sted('rheasilvia', 'Rheasilvia'), sted('toppen', 'Toppen'), sted('snemanden', 'Snemanden'), sted('ceres', 'Ceres'), sted('asteroider', 'Hele bæltet')],
    // D1-D4, D9, V1, V4
    nørd: '<p><b>Dawn</b> blev sendt op i 2007, fløj forbi Mars i 2009 og kredsede om Vesta fra juli 2011 til september 2012. Så fløj den videre til Ceres. Motoren skød ioner (elektrisk ladede atomer) af gassen xenon bagud. Den skubbede så svagt, at det tog ca. fire døgn at øge farten med 100 km/t, men den kunne køre i årevis. ' + handling('🛰️ Se Dawns vej igen') + '</p>'
      + '<p><b>Fundet:</b> Den tyske astronom Heinrich Olbers opdagede Vesta 29. marts 1807. Den er den klareste asteroide på himlen og kan nogle gange lige ses uden kikkert, hvis der er helt mørkt.</p>',
    ærligt: ÆRLIGT_VESTA,
  },
  rheasilvia: {
    tal: [['Bredde', 'ca. 500 km'], ['Alder', 'ca. 1 milliard år']], // V6, V8
    // V6, V7, V12
    kort: 'Rheasilvia er et krater ved sydpolen, og det er næsten lige så bredt som Vesta selv. Slaget gravede ca. 1 % af Vesta op, og meget af det røg ud i rummet. Midt i krateret står et bjerg på over 20 km.',
    emner: [
      {
        titel: 'Hvor blev stumperne af?',
        // V12, F4 (vejen gennem 3:1-hullet)
        tekst: '<p>Mange små asteroider i bæltet er lavet af det samme som Vesta, og de er nok stumper fra slaget. Nogle kom ind i et af hullerne i bæltet, hvor Jupiters træk ændrer deres bane. Derfra kan de ende tæt på Jorden, og små stykker af dem falder ned som meteoritter. ' + sted('hullerne', 'Se hullerne') + '</p>',
      },
      {
        titel: 'Hvordan ved man, hvor gammelt krateret er?',
        // V8, V9 (NASA 2012)
        tekst: '<p>Man tæller de små kratere, der er kommet oven i det store siden. Jo flere der er, jo ældre er det. Det giver ca. 1 milliard år, men tallet er usikkert.</p>'
          + '<p>Under Rheasilvia ligger et ældre krater, Veneneia. Det er ca. 400 km bredt og ca. 2 milliarder år gammelt.</p>',
      },
      {
        titel: 'Hvem opdagede krateret?',
        // F5 (NASA, 4. september 1997: 78 billeder fra maj 1996)
        tekst: '<p>Rumteleskopet Hubble tog billeder af Vesta i 1996. På dem kunne astronomerne se, at der manglede et kæmpe stykke ved sydpolen, og at der stod en top midt i hullet. Først i 2011, da Dawn kom, så man det tæt på.</p>',
      },
    ],
    videre: [sted('toppen', 'Toppen'), sted('vesta', 'Hele Vesta')],
    // Wikipedia "Rheasilvia" og "4 Vesta" (Schenk m.fl. 2012)
    nørd: '<p><b>Dybden:</b> Krateret er ca. 19 km dybt. Det højeste sted på kanten ligger ca. 31 km over det laveste sted på bunden.</p>'
      + '<p><b>Navnet:</b> Rhea Silvia var i de romerske sagn mor til Romulus og Remus, der grundlagde Rom. Hun var præstinde for gudinden Vesta. Mange af Vestas kratere har navne efter Vestas præstinder.</p>',
    ærligt: ÆRLIGT_STED,
  },
  toppen: {
    tal: [['Højde', 'over 20 km'], ['Skyggen her', 'over 100 km lang']], // V7, F6 (regnet)
    kort: 'Bjerget midt i Rheasilvia er over 20 km højt, mere end dobbelt så højt som Mount Everest. Det er et af de højeste bjerge i Solsystemet. Solen står lavt, så bjerget kaster en skygge på over 100 km.',
    emner: [
      {
        titel: 'Hvordan kom der et bjerg midt i krateret?',
        // Centraltoppe (NASA's og USGS' almindelige forklaring), Schenk m.fl. 2012
        tekst: '<p>Et stort slag presser jorden så hårdt, at den kortvarigt opfører sig næsten som en væske. Bunden bliver trykket ned og fjedrer op igen, og midten stivner som et bjerg. Det samme ses i mange store kratere på Månen.</p>',
      },
      {
        titel: 'Hvorfor kan bjerget blive så højt?',
        // Regnet (F7): g = GM/r² = 0,31 m/s² ved r = 237,6 km. Et hop på 40 cm på Jorden: v = 2,8 m/s giver 13 m og 18 s
        tekst: '<p>Vesta er lille, så tyngden er svag: Alt vejer kun ca. en tredivtedel af, hvad det vejer på Jorden. Derfor kan stenen bære et meget højere bjerg uden at synke sammen.</p>'
          + '<p>Hoppede du lige så hårdt fra, som når du hopper 40 cm op på Jorden, ville du komme over 10 meter op og svæve i næsten 20 sekunder.</p>',
      },
      {
        titel: 'Er skyggen rigtig?',
        // F6: 13° over jorden (BLIKKE i klode.js), højdekortet og prøven i Python
        tekst: '<p>Den er regnet af programmet. Fra hvert sted på jorden går en stråle mod Solen, og rammer den bjerget, er der skygge. Højderne er dem, Dawn målte, og Solen står 13° over jorden, som den kan gøre her på en rigtig dag.</p>',
      },
    ],
    videre: [sted('rheasilvia', 'Hele Rheasilvia'), sted('snemanden', 'Snemanden'), sted('vesta', 'Hele Vesta')],
    // Wikipedia "Rheasilvia" og "4 Vesta" (foden 180-200 km), V7. Olympus Mons 21,9 km over Mars' nulpunkt (js/data/sider/mars.js)
    nørd: '<p><b>Ikke stejlt:</b> Bjergets fod er næsten 200 km bred, så siderne er ikke så stejle, som de ser ud i den lave sol.</p>'
      + '<p><b>Det højeste?</b> Målingerne siger 20-25 km fra foden, alt efter hvor man måler fra. Vulkanen Olympus Mons på Mars er ca. lige så høj, så man kan ikke sige sikkert, hvem der vinder. ' + gå('solsystem:mars:olympus', 'Se Olympus Mons') + '</p>',
    ærligt: ÆRLIGT_STED,
  },
  snemanden: {
    tal: [['Marcia, nederst', 'ca. 68 km'], ['Minucia, hovedet', 'ca. 23 km']], // V14
    kort: 'Tre kratere i række ligner en snemand: Marcia nederst, Calpurnia i midten og Minucia som hoved. De kom ikke på én gang. Minucia er ældst, og Marcia er yngst.', // F8
    emner: [
      {
        titel: 'Hvordan kan man se, hvem der kom først?',
        // F8 (Williams m.fl. 2014: bunden ca. 40-60 mio. år, det udslyngede ca. 120-390 mio. år)
        tekst: '<p>Marcia har den skarpeste kant, og jord fra Marcia ligger oven på Calpurnia. Derfor kom Marcia til sidst. Minucia er mest slidt og er den ældste.</p>'
          + '<p>Marcia er nok mellem 40 og 400 millioner år gammel og er det yngste af de store kratere på Vesta.</p>',
      },
      {
        titel: 'Er der is i snemanden?',
        // F9 (Denevi m.fl. 2012, NASA PIA16182)
        tekst: '<p>Nej, den er af sten. Men i bunden af Marcia er der grupper af små huller, og de er måske lavet af vand: Slaget varmede stenen op, og vand, der var bundet i den, blev til damp og slap ud.</p>',
      },
      {
        titel: 'Hvorfor står snemanden op her?',
        // Marcia ligger mod sydvest og Minucia mod nordøst (IAU's navneliste). Kameraet står i vestsydvest (BLIKKE i klode.js)
        tekst: '<p>I rummet er der ikke noget op og ned. Vi har stillet kameraet mod sydvest, så Marcia er nederst og hovedet øverst. Træk i billedet, så lægger snemanden sig ned eller står på hovedet.</p>',
      },
    ],
    videre: [sted('vesta', 'Hele Vesta'), sted('rheasilvia', 'Rheasilvia')],
    nørd: '<p><b>Navnene:</b> Marcia, Calpurnia og Minucia var præstinder for gudinden Vesta i det gamle Rom. "Snemanden" er det navn, forskerne på Dawn gav de tre kratere, da de så dem første gang.</p>',
    ærligt: ÆRLIGT_STED,
  },
});

// Ceres (A3c). C- og D-numrene står i faktagrundlaget, G-numrene i docs/fakta-asteroidebaeltet-ceres.md
Object.assign(SIDER, {
  ceres: {
    tal: [['Bredde', 'ca. 940 km'], ['Afstand til Solen', '2,8 gange Jordens']], // C2, C4
    // C5, C6, C10
    kort: 'Ceres er den største klode i asteroidebæltet og den eneste dværgplanet her. Den er mørkegrå og næsten rund. Men to små pletter skinner meget klarere end alt det andet.',
    emner: [
      {
        titel: 'Hvad er de to lyse pletter?',
        // C10, G2 (JPL 25. februar 2015: "dimmer companion", ingen vidste, hvad de var)
        tekst: '<p>Da rumsonden Dawn nærmede sig i februar 2015, så den to lyse pletter i det samme krater, og ingen vidste, hvad de var. Nu ved vi, at det er salt.</p>'
          + '<p>Pletterne lyser ikke selv. De kaster bare meget mere af Solens lys tilbage end den mørke jord omkring dem. Hold øje med dem: De går ud, når de drejer ind i natten. ' + sted('occator', 'Flyv ned til saltet') + '</p>',
      },
      {
        titel: 'Hvorfor er Ceres så mørk?',
        // C6, G3 (ler og et mørkt stof med meget kulstof, De Sanctis og Prettyman), C7
        tekst: '<p>Overfladen er mest ler blandet med noget meget mørkt. Det mørke er nok især stoffer med kulstof, det samme grundstof som i kul.</p>'
          + '<p>Under den mørke jord er der meget is. Måske er omkring en fjerdedel af alt det, Ceres vejer, vand, og det meste er frosset.</p>',
      },
      {
        titel: 'Er Ceres en planet eller en asteroide?',
        // C1, G4 (Wikipedia "Ceres": i bøgerne som planet i over et halvt århundrede)
        tekst: '<p>Den har været kaldt begge dele. Giuseppe Piazzi fandt Ceres fra Sicilien 1. januar 1801, og i over 50 år stod den i bøgerne som en planet. Men så fandt man flere og flere klipper det samme sted, og Ceres blev kaldt en asteroide.</p>'
          + '<p>I 2006 blev den en dværgplanet, samtidig med Pluto: Den er tung nok til at være næsten rund, men den deler sin plads med alle de andre klipper.</p>',
      },
      {
        titel: 'Hvor er Dawn nu?',
        // D5, D7
        tekst: '<p>Dawn kredser stadig om Ceres, men den er tavs. I 2018 løb den tør for det brændstof, den brugte til at dreje sig med, og så kunne den ikke længere pege sin antenne mod Jorden. Den bliver i sin bane i mindst 20 år og nok i over 50.</p>',
      },
    ],
    videre: [sted('occator', 'Occator'), sted('ahuna', 'Ahuna Mons'), sted('vesta', 'Vesta'), sted('asteroider', 'Hele bæltet')],
    // D4, D6, D8, G5 (isen i skorpen), G6 (Courville m.fl. 2025), G4 (navnet)
    nørd: '<p><b>Dawn</b> gik i bane om Ceres 6. marts 2015. Den var den første rumsonde, der besøgte en dværgplanet, og den første, der har kredset om to kloder ud over Jorden: først Vesta, så Ceres. Til sidst fløj den under 35 km over jorden. ' + handling('🛰️ Se Dawns vej igen') + '</p>'
      + '<p><b>Hvor meget is?</b> Forskerne er ikke enige. I flere år troede man, at højst ca. 30 % af skorpen var is. En udregning fra 2024 siger, at det øverste af skorpen kan være ca. 90 % is med lidt snavs i.</p>'
      + '<p><b>Liv?</b> Ingen har fundet tegn på liv på Ceres. Men en udregning fra 2025 viser, at der for 2,5-4 milliarder år siden kan have været energi nok i vandet dernede til mikrober.</p>'
      + '<p><b>Navnet:</b> Ceres var romernes gudinde for landbrug.</p>',
    ærligt: ÆRLIGT_CERES,
  },
  occator: {
    tal: [['Bredde', 'ca. 92 km'], ['Alder', 'ca. 20 millioner år']], // C8, C9
    // C10, C12
    kort: 'Det hvide midt i krateret Occator er salt. Det kom op nedefra som saltvand, og da vandet fordampede, blev saltet tilbage. Noget af det er under 2 millioner år gammelt, og det er nyt på en klode på over 4 milliarder år.',
    emner: [
      {
        titel: 'Hvad er det for et salt?',
        // C10 (natriumcarbonat), C12 (natriumchlorid med vand og ammoniumchlorid)
        tekst: '<p>Mest natriumcarbonat, det samme stof som i soda, man kan gøre rent med. I den store plet er der også lidt natriumchlorid, som er almindeligt køkkensalt.</p>',
      },
      {
        titel: 'Hvordan ved vi, at saltvandet er 40 km nede?',
        // C11, G7 (tyngden måles med radiosignalet)
        tekst: '<p>Dawn målte, hvor hårdt Ceres trak i den. Over tunge steder blev den trukket lidt hårdere, og over lette steder lidt mindre. Det ændrede dens fart en lille smule, og det kunne man måle på radiosignalet hjem til Jorden.</p>'
          + '<p>Sådan regnede forskerne ud, at der under krateret nok er et lag med saltvand ca. 40 km nede. Ingen har set det.</p>',
      },
      {
        titel: 'Hvordan kom saltet op?',
        // C13 (Raymond, NASA 2020)
        tekst: '<p>Slaget, der lavede krateret for ca. 20 millioner år siden, var så varmt, at isen lige under bunden blev til sjap. Det meste af saltet i den store plet kom derfra.</p>'
          + '<p>Slaget lavede også dybe revner. Gennem dem kunne saltvandet dybt nede blive ved med at sive op.</p>',
      },
      {
        titel: 'Er der stadig vand dernede?',
        // C12, G8 (salt sænker frysepunktet)
        tekst: '<p>Der kan stadig være flydende saltvand dernede. Noget af saltet har vand i sig, og heroppe burde det vand forsvinde på højst nogle hundrede år. Når det stadig er der, må saltet være kommet op for nylig.</p>'
          + '<p>Salt gør, at vand først fryser, når det er meget koldere end 0 °C. Det er derfor, man strør salt på vejene om vinteren.</p>',
      },
    ],
    videre: [sted('ahuna', 'Ahuna Mons'), sted('ceres', 'Hele Ceres')],
    // C10, G1, G9 (Cerealia Tholus: 3 km bred, 340 m høj)
    nørd: '<p><b>Pletterne har navne:</b> Den store i midten hedder Cerealia Facula og er ca. 15 km bred. De mindre mod øst hedder Vinalia Faculae. "Facula" betyder lys plet.</p>'
      + '<p><b>Kuplen:</b> Midt i den store plet er der en kuppel, ca. 3 km bred og 340 m høj. Måske blev den presset op, da saltvand frøs under den: Vand fylder mere, når det bliver til is.</p>'
      + '<p><b>Hvor lyst?</b> Den store plet kaster i snit ca. 6 gange så meget lys tilbage som resten af Ceres. Det friskeste salt er endnu lysere.</p>',
    ærligt: PLETTER_TÆT + ÆRLIGT_STED,
  },
  ahuna: {
    tal: [['Højde', 'ca. 4 km'], ['Bredde ved foden', 'ca. 20 km']], // C14
    // C14, G10
    kort: 'Ahuna Mons er det højeste bjerg på Ceres, og det står helt alene. Det er nok en isvulkan: Der kom ikke smeltet sten op, men koldt, salt mudder. De lyse striber ned ad siden er nok salt.',
    emner: [
      {
        titel: 'Hvordan kan mudder blive til et bjerg?',
        // G10 (sejt, salt mudder og is, Ruesch m.fl. 2016 og 2019)
        tekst: '<p>Mudderet var nok en blanding af saltvand, is og bittesmå korn af sten. Det var så tykt og sejt, at det ikke løb ud over jorden, men hobede sig op og frøs til. Ingen har set det ske, men det er forskernes bedste bud.</p>',
      },
      {
        titel: 'Hvorfor står det helt alene?',
        // G11 (Sori m.fl. 2018: 22 kupler, og Ahuna Mons er en af dem), C14 (højst ca. 240 mio. år)
        tekst: '<p>Måske har der været mange flere. Et bjerg med meget is i er ikke helt stift: Det synker langsomt sammen i løbet af nogle hundrede millioner år, lidt som meget sej honning.</p>'
          + '<p>Forskerne har fundet 22 bjerge og bakker på Ceres, der kan være isvulkaner, og Ahuna Mons er det ene. De andre er fladere, så de er nok ældre. Ahuna Mons er højst ca. 240 millioner år gammelt og er ikke sunket sammen endnu.</p>',
      },
      {
        titel: 'Hvor kom mudderet fra?',
        // G12 (Ruesch m.fl. 2019: noget tungt 32-36 km nede)
        tekst: '<p>Da Dawn fløj over bjerget, trak Ceres lidt hårdere i den. Der må altså være noget tungt under bjerget, ca. 35 km nede. Det passer med, at en stor klump mudder er steget op dybt nede fra og har presset sig vej op til overfladen.</p>',
      },
    ],
    videre: [sted('occator', 'Occator'), sted('ceres', 'Hele Ceres')],
    // G13 (regnet: 4 / 470 · 6371 = 54 km), G10 (navnet), C14 (4 km i snit, 5 km på den stejleste side)
    nørd: '<p><b>Stort for en lille klode:</b> Var et bjerg på Jorden lige så højt i forhold til kloden, ville det være over 50 km højt. Mount Everest er knap 9 km.</p>'
      + '<p><b>Højden:</b> Ca. 4 km i snit, men ca. 5 km på den stejleste side.</p>'
      + '<p><b>Navnet:</b> Ahuna er en høstfest hos sumifolket i det nordøstlige Indien.</p>',
    ærligt: ÆRLIGT_STED,
  },
});

// Det, scenen skriver
export const TEKST = {
  navne: { solen: 'Solen', mars: 'Mars', jupiter: 'Jupiter', bæltet: 'Asteroidebæltet', jorden: 'Jorden', vesta: 'Vesta', ceres: 'Ceres' },
  note: 'Solen, Mars, Jupiter og prikkerne er tegnet større, end de er',
  tidFrem: ['en måned i sekundet', 'et år i sekundet'], // ▶ og ⏩ (jeres fund 7. december 2026: før et år og ti år)
  // "Saml dem alle" (drejebogens trin 2): rammen med Månen og kuglen i samme skala
  ramme: 'Samme skala',
  månen: 'Månen',
  kuglen: 'Kuglen',
  samleDele: ['1. Ceres', '2. + Vesta, Pallas og Hygiea', '3. + alle de andre'],
  samletSlut: 'Hele bæltet: ca. en tredjedel så bred som Månen',
  samletKort: 'Hele bæltet', // (når rammen er lille)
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
  klodeDrejer: { vesta: 'Vesta drejer på 5,3 timer', ceres: 'Ceres drejer på 9 timer' },
  noteKlode: { vesta: 'Her drejer den én gang på ca. 30 sekunder', ceres: 'Her drejer den én gang på ca. 50 sekunder' },
  noteSted: 'Kloden er drejet, så Solen står lavt over stedet',
  stedSkilte: { rheasilvia: 'Rheasilvia: ca. 500 km', toppen: 'Toppen: over 20 km høj', marcia: 'Marcia: 68 km', calpurnia: 'Calpurnia: 50 km', minucia: 'Minucia: 23 km', occator: 'Occator: 92 km', cerealia: 'Salt', ahuna: 'Ahuna Mons: ca. 4 km højt' },
  skilteVed: { rheasilvia: ['rheasilvia', 'toppen'], toppen: ['toppen'], snemanden: ['marcia', 'calpurnia', 'minucia'], occator: ['cerealia'], ahuna: ['ahuna'] },
  // Turen (A4): skinnen, takten, ringene, slaget på Vesta og lupen under Occator (V5-V6, C10-C12)
  samlTur: 'Saml dem alle',
  skinne: { navn: 'Sortér efter banens størrelse', fra: 'Som de er nu', til: 'Efter banens størrelse' },
  taktFartTur: '8 måneder i sekundet',
  trækker: 'Jupiter trækker her',
  sammeSted: 'Samme sted igen!',
  sydpolen: 'Sydpolen',
  pletRing: 'Den lyse plet',
  slaget: 'Se slaget',
  slagetTegnet: 'Slaget er tegnet. Ingen så det ske.',
  underOccator: 'Se under krateret',
  lupe: { titel: 'Et snit ned under krateret Occator: Saltvand ca. 40 km nede siver op gennem revner og bliver til salt', salt: 'Salt', saltvand: 'Saltvand', dybde: ['ca.', '40 km'], note: 'Tegnet efter Dawns målinger. Ingen har set saltvandet.' },
  noteInde: 'Prikkerne er tegnet langt større, end klipperne er',
  noteØje: 'Som øjet ser: kun det, der er lyst nok til øjet',
};
