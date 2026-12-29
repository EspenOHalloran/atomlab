// Teksterne i højre panel ved Saturn (siden i lag, U3 i docs/plan-ux.md): Saturns egen side (SIDE) og en side for
// ringene, oversigten over månerne og hver af de syv største måner (SIDER). Underteksten på stedet (bjælkens linje) står i
// TUR og MÅNER i js/kosmos/saturn.js og må ikke stå igen her. Faktatjekket i docs/fakta-solsystemet.md (del 1, afsnit
// 1-4b, og "Faktatjek U3"). Uden Three.js, så teksterne kan testes i Node.

import { sted, kontakt, tur, gå } from '../../sideknap.js';

// Det samme ved alle månerne
const MÅNE_ÆRLIGT = '<p>Månen står stille, mens du besøger den, og vender samme side mod Saturn, ligesom Månen mod Jorden. På flybyen er månerne stillet op, så de er nemme at besøge efter hinanden med Solen fra siden. Langt væk er de tegnet større, så man kan se dem.</p>';
const CASSINI = '<p>Kortet er lavet af billeder fra rumsonden Cassini (NASA/JPL/Space Science Institute) via USGS.</p>';

export const SIDE = {
  kort: 'Saturn er den næststørste planet i solsystemet og har de mest kendte ringe. Her står Saturn, ringene og de syv største måner i den rigtige størrelse og afstand.',
  emner: [
    {
      titel: 'Hvorfor er Saturn fladtrykt?',
      tekst: '<p>Saturn drejer om sig selv på ca. 10½ time, og den er ikke fast. Derfor buler den ud ved ækvator og er ca. 10 % fladere fra pol til pol.</p>',
    },
    {
      titel: 'Kan Saturn virkelig være lettere end vand?',
      tekst: '<p>Ja, i snit. Saturn er mest brint og helium, de to letteste grundstoffer. I snit vejer en kubikcentimeter Saturn ca. 0,7 g, mens en kubikcentimeter vand vejer 1 g. Inde i midten er Saturn meget tættere, men den ydre gas trækker gennemsnittet ned.</p>',
    },
    {
      titel: 'Hvad er de mørke bånd og skygger?',
      tekst: '<p>Ringene kaster en skygge på Saturn, og Saturn kaster en skygge på ringene. Vinklen afhænger af årstiden på Saturn. Ved jævndøgn står Solen lige i ringenes plan, så ringenes skygge bliver en tynd streg.</p>',
    },
    {
      titel: 'Hvordan ser ringene ud bagfra?', kontakt: 'Modlys',
      tekst: `<p>Slå ${kontakt('Modlys')} til, så står Solen bag Saturn. Set fra den side, Solen ikke skinner på, bliver de tætte ringe mørke, og de tynde lyser, fordi lyset kun kommer igennem dem.</p>`,
    },
  ],
  videre: [sted('ringe', 'Ringene'), sted('enceladus', 'Enceladus'), sted('titan', 'Titan'), sted('maaner', 'Månerne'), tur('▶ Start flybyen')],
  nørd: '<p><b>Flybyen</b> foregår i den rigtige skala. For at kunne flyve fra hele systemet og helt ind til en lille måne gør programmet hele Saturn-systemet større og mindre i stedet for at flytte kameraet langt væk. Det ser ud præcis, som hvis kameraet fløj.</p>'
    + '<p><b>Døgnet</b> er svært at måle, for Saturn har ingen fast overflade. Det bedste tal kommer fra bølger i ringene, som planetens indre sætter i gang: ca. 10 t 33-35 min.</p>',
  billeder: '<p>Saturns kort og ringenes farver er fra Solar System Scope (CC BY 4.0), som bygger på NASA\'s billeder. Månernes kort er fra Cassini (se Billederne ved hver måne).</p>',
  ærligt: '<p>Saturn, ringene og månerne har den rigtige størrelse og afstand. Solen står omtrent som da Cassini kom frem i 2004: Det var sommer på Saturns sydlige halvkugle, så ringene og månernes sydpoler var belyst. "Modlys" flytter Solen om bag Saturn eller månen. Månerne er tegnet større, når de er langt væk, ellers kunne de ikke ses.</p>'
    + '<p>Første gang du åbner Saturn, flyver kameraet ind over natsiden. Saturn, ringene og Solen står rigtigt, men ringene er gjort mørkere på vejen, som når et kamera lukker mindre lys ind. Ellers kunne man ikke se striberne i dem. Cassini tog billeder på samme måde i 2006 og 2013, mens den fløj i Saturns skygge.</p>',
};

export const SIDER = {
  ringe: {
    tal: [['Bredde', 'ca. 70.000 km'], ['Tykkelse', 'mange steder ca. 10 m'], ['Is', 'over 95 %'], ['Cassini-delingen', 'ca. 4.600 km']],
    kort: 'Hver klump i ringene kredser om Saturn for sig, som en lille måne. Fra kant til kant er ringene ca. 270.000 km.',
    emner: [
      {
        titel: 'Hvor tynde er ringene?', hvorfor: ['saturnRing'],
        tekst: '<p>Hovedringene er ca. 70.000 km brede, men mange steder kun ca. 10 m tykke. I forhold til bredden er de tyndere end et ark papir.</p>',
      },
      {
        titel: 'Hvad er den mørke stribe?',
        tekst: '<p>Det er Cassini-delingen. Den er ca. 4.600 km bred og ikke helt tom, der er bare langt færre klumper.</p>',
      },
      {
        titel: 'Hvorfor lyser nogle ringe bagfra?', kontakt: 'Modlys',
        tekst: `<p>Slå ${kontakt('Modlys')} til. Set fra den side, Solen ikke skinner på, bliver de tætte ringe mørke, og de tynde lyser, fordi lyset kun kommer igennem dem.</p>`,
      },
    ],
    videre: [sted('maaner', 'Månerne'), sted('saturn', 'Saturn')],
    nørd: '<p><b>Tætheden i ringene er målt af Cassini.</b> Den 28. juli 2008 så rumsonden stjernen β Centauri skinne gennem ringene. Dens instrument UVIS målte i ultraviolet lys (kortere bølger, end øjet kan se), hvor meget af stjernens lys der kom igennem. Målingerne er lagt sammen i stykker på 10 km. Det giver ringenes optiske dybde τ: Ved τ = 1 slipper ca. 37 % af lyset lige igennem, og ved τ = 5 under 1 %. Programmet bruger 8.192 punkter fra D-ringen til F-ringen, ca. 9 km pr. punkt.</p>'
      + '<p>C-ringen og Cassini-delingen er tynde (τ ca. 0,1), og A-ringen har τ ca. 0,5-1. Midt i B-ringen er τ mange steder over 5, så næsten intet lys slipper igennem. Cassini så stjernen fra ca. 67° over ringene, så lyset gik den korte vej. Derfor kunne den måle gennem B-ringen.</p>',
    billeder: '<p>Tætheden er målt af Cassini (NASA/JPL/University of Colorado) og hentet fra NASA\'s PDS Ring-Moon Systems Node. Ringenes farver er fra Solar System Scope (CC BY 4.0), som bygger på NASA\'s billeder.</p>',
    ærligt: '<p>Tætheden er målt langs én linje hen over ringene, og programmet tegner den ens hele vejen rundt. I virkeligheden bølger nogle kanter frem og tilbage. F-ringen er skæv og klumpet, så den står i sin gennemsnitlige afstand. D-ringen er for tynd til målingen, så den er tegnet. Ringenes farver er lagt på de rigtige grænser. Kameraet glider langsomt udad hen over ringene, fra B-ringen til uden for A-ringen.</p>',
  },
  maaner: {
    tal: [['Kendte måner', 'over 290 (2026)'], ['Nærmest af de store (Mimas)', 'ca. 185.500 km'], ['Længst ude (Iapetus)', 'ca. 3,56 mio. km']],
    kort: 'Her står Saturns syv største måner i den rigtige afstand. Tryk på en måne for at besøge den. Iapetus er langt ude, næsten tre gange så langt fra Saturn som Titan.',
    emner: [
      {
        titel: 'Hvorfor vender de altid samme side mod Saturn?',
        tekst: '<p>Hver måne drejer én gang om sig selv, mens den runder Saturn én gang. Det kaldes bundet rotation, og det er det samme som Månen hos os.</p>',
      },
      {
        titel: 'Hvor mange måner har Saturn?',
        tekst: '<p>Over 290 kendte måner (august 2026), og der bliver stadig fundet nye. Titan er den største, større end planeten Merkur.</p>',
      },
    ],
    videre: [sted('mimas', 'Mimas'), sted('titan', 'Titan'), sted('iapetus', 'Iapetus')],
    ærligt: '<p>Månerne kredser meget hurtigere end i virkeligheden, men i det rigtige forhold: Mimas kommer rundt på under et døgn, Titan på ca. 16 døgn og Iapetus på ca. 79 døgn. Langt væk er de tegnet større, så man kan se dem. Iapetus\' bane er så stor, at kun en del af den er i billedet. På en smal skærm står Iapetus uden for, så vælg den i listen.</p>',
  },
  mimas: {
    tal: [['Bredde', '396 km'], ['Herschel', 'ca. 140 km'], ['En omgang', 'ca. 22½ timer'], ['Fra Saturn', 'ca. 185.500 km']],
    kort: 'Mimas er den mindste og inderste af de syv måner her.',
    emner: [
      {
        titel: 'Ligner den ikke Dødsstjernen?',
        tekst: '<p>Mimas ligner Dødsstjernen fra Star Wars, men det er et tilfælde: Filmen kom i 1977, og krateret blev først set af Voyager 1 i november 1980. Slaget, der lavede krateret, var måske tæt på at slå Mimas i stykker.</p>',
      },
      {
        titel: 'Er der et hav under isen?',
        tekst: '<p>Målinger af Mimas\' bane tyder på, at der kan være et hav 20-30 km under isen. Hvis det passer, er det yngre end 25 millioner år. Forskerne er ikke helt enige endnu.</p>',
      },
    ],
    videre: [sted('enceladus', 'Enceladus'), sted('maaner', 'Alle månerne')],
    billeder: '<p>Mimas-kortet er lavet af DLR ud fra billeder fra rumsonden Cassini.</p>',
    ærligt: '<p>Formen er målt ud fra fotos fra Cassini og Voyager 1: Mimas er aflang, ca. 415 km på den lange led (mod Saturn) og ca. 380 km mellem polerne. Herschel ses som en stor fordybning. Det, der er mindre end ca. 5 km, kommer kun fra fotoet.</p>' + MÅNE_ÆRLIGT,
  },
  enceladus: {
    tal: [['Bredde', '504 km'], ['Kaster lyset tilbage', 'ca. 80 %'], ['Tigerstriberne', '4, hver ca. 130 km lang'], ['Fra Saturn', 'ca. 238.000 km']],
    kort: 'Enceladus er den mest hvide klode i solsystemet. Den kaster ca. 80 % af sollyset tilbage.',
    emner: [
      {
        titel: 'Hvor kommer fontænerne fra?', kontakt: 'Modlys',
        tekst: `<p>Fontænerne sprøjter op fra fire lange sprækker ved sydpolen, "tigerstriberne". Iskornene bliver til Saturns tynde E-ring. Slå ${kontakt('Modlys')} til, og se fontænerne lyse.</p>`,
      },
      {
        titel: 'Hvad fandt Cassini i fontænerne?',
        tekst: `<p>Rumsonden Cassini fløj gennem fontænerne og fandt salt, brint og organiske stoffer. I iskorn fra fontænerne er der også fosfat. Det tyder på, at havet under isen har meget af det, liv har brug for. Cassini kunne ikke se, om der er liv, og det har ingen endnu kunnet se efter. ${gå('gaader:liv', 'Gåden: Er der liv andre steder?')}</p>`,
      },
    ],
    videre: [sted('mimas', 'Mimas'), sted('tethys', 'Tethys'), '<button class="side-knap" data-gaa="solsystem:staamaaner" data-maane="enceladus">🧍 Stå på Enceladus ›</button>', gå('solsystem:underisen', 'Se under isen')], // (spor Måner, M3 og L3: data-maane vælger månen i Stå på månerne)
    billeder: CASSINI,
    ærligt: '<p>Fontænernes partikler er tegnet meget større end de rigtige iskorn. "Modlys" flytter Solen om bag månen. Formen er målt ud fra Cassinis fotos: Enceladus er lidt aflang, ca. 513 km på den lange led (mod Saturn) og ca. 497 km mellem polerne. Det, der er mindre end ca. 5 km, kommer kun fra fotoet.</p>' + MÅNE_ÆRLIGT,
  },
  tethys: {
    tal: [['Bredde', '1.062 km'], ['Odysseus', '445 km'], ['Ithaca Chasma', 'over 1.000 km lang'], ['Tæthed', 'næsten som vand']],
    kort: 'Tethys er næsten lige så tæt som vand, så den må være næsten ren is med lidt sten.',
    emner: [
      {
        titel: 'Hvad er den lange kløft?',
        tekst: '<p>Kløften Ithaca Chasma er over 1.000 km lang og op til ca. 100 km bred.</p>',
      },
    ],
    videre: [sted('dione', 'Dione'), sted('maaner', 'Alle månerne')],
    billeder: CASSINI,
    ærligt: '<p>Formen er målt ud fra Cassinis fotos: Tethys er lidt aflang, ca. 1.075 km på den lange led (mod Saturn) og ca. 1.050 km mellem polerne. Odysseus ses som en stor fordybning. Det, der er mindre end ca. 10 km, kommer kun fra fotoet.</p>' + MÅNE_ÆRLIGT,
  },
  dione: {
    tal: [['Bredde', '1.123 km'], ['Isklipperne', 'flere hundrede m høje'], ['En omgang', 'ca. 2¾ døgn'], ['Fra Saturn', 'ca. 377.400 km']],
    kort: 'Isklipperne ligger på den side af Dione, der vender bagud i banen.',
    emner: [
      {
        titel: 'Har Dione et hav?',
        tekst: '<p>Måske. Målinger af Diones tyngde tyder på et hav ca. 100 km under isen, men det er ikke sikkert.</p>',
      },
    ],
    videre: [sted('rhea', 'Rhea'), sted('maaner', 'Alle månerne')],
    billeder: '<p>Kortet er lavet af billeder fra rumsonden Cassini (NASA/JPL/Space Science Institute) via USGS, med lidt fra Voyager.</p>',
    ærligt: '<p>Formen er målt ud fra Cassinis fotos. Dione er næsten rund: Den er kun ca. 8 km længere mod Saturn end mellem polerne. Det, der er mindre end ca. 10 km, kommer kun fra fotoet.</p>' + MÅNE_ÆRLIGT,
  },
  rhea: {
    tal: [['Bredde', 'ca. 1.530 km'], ['Is', 'måske ca. ¾'], ['En omgang', 'ca. 4½ døgn'], ['Fra Saturn', 'ca. 527.000 km']],
    kort: 'Rhea er måske ca. tre fjerdedele is og resten sten.',
    videre: [sted('titan', 'Titan'), sted('maaner', 'Alle månerne')],
    billeder: '<p>Kortet er lavet af billeder fra rumsonden Cassini (NASA/JPL/Space Science Institute) via USGS, med lidt fra Voyager.</p>',
    ærligt: '<p>Formen er målt ud fra Cassinis fotos. Rhea er næsten rund: Den er under 1 % længere mod Saturn end mellem polerne. Det, der er mindre end ca. 15 km, kommer kun fra fotoet.</p>' + MÅNE_ÆRLIGT,
  },
  titan: {
    tal: [['Bredde', 'ca. 5.150 km'], ['Lufttryk', 'ca. 1,5 × Jordens'], ['Ved jorden', 'ca. −179 °C'], ['En omgang', 'ca. 16 døgn']],
    kort: 'Titan er den eneste måne med en tyk atmosfære: mest nitrogen og lidt metan.',
    emner: [
      {
        titel: 'Hvad er der under disen?', kontakt: 'Under disen',
        tekst: `<p>Nede under disen er der ca. −179 °C og søer og have af flydende metan og ethan. De ligger mest ved nordpolen. Slå ${kontakt('Under disen', 'Under disen (infrarødt)')} til, så ser du overfladen, som et kamera med infrarødt lys ser den.</p>`,
      },
      {
        titel: 'Hvorfor lyser disen i modlys?', kontakt: 'Modlys',
        tekst: `<p>Slå ${kontakt('Modlys')} til, så står Solen bag Titan, og disen lyser som en ring rundt om månen.</p>`,
      },
      {
        // West m.fl. 2018 (Cassini): det løse lag ca. 500 km oppe 2005-2007, væk 2012, igen fra 2016. Seignovert m.fl. 2021:
        // langs kanten kan man ikke se gennem disen op til ca. 300 km i ultraviolet lys (i synligt lys lidt lavere, tegnet 250 km).
        // NASA PIA21625 (2017): det høje lag er blåt, sikkert fordi kornene er mindre ("likely consists of smaller particles")
        titel: 'Hvad er den blå ring?',
        tekst: '<p>Disen er så tæt, at man ikke kan se gennem den langs kanten op til et par hundrede km over jorden. Derfor ser Titan større ud end den faste måne. Yderst, ca. 500 km oppe, ligger et tyndt, løst lag af dis med en smal, mørk stribe indenfor. Det ses som en svag, blålig ring. Forskerne tror, at det er blåt, fordi kornene dér er mindre end i resten af disen.</p>',
      },
      {
        titel: 'Har nogen været der?',
        tekst: `<p>Ja. Sonden Huygens landede på Titan 14. januar 2005. Den havde fløjet med Cassini hele vejen til Saturn. ${gå('solsystem:landhuygens', 'Land med Huygens')}</p>`, // (spor Måner, M5b)
      },
    ],
    videre: [sted('iapetus', 'Iapetus'), sted('maaner', 'Alle månerne'), '<button class="side-knap" data-gaa="solsystem:staamaaner" data-maane="titan">🧍 Stå ved Titans søer ›</button>'], // (spor Måner L4: data-maane vælger månen i Stå på månerne, drejebogens afsnit 18, svar 2)
    billeder: '<p>Titans overflade er Cassinis kort i nær-infrarødt lys, hvor man kan se gennem disen (PIA19658).</p>',
    ærligt: '<p>"Under disen" viser Titan, som et kamera med infrarødt lys ser den. Med øjnene ser man kun den orange dis. Disens højder er målt af Cassini, men hvor hurtigt den bliver tyndere opad, og farverne er tegnet. Det løse lag flytter sig med årstiderne: Det lå ca. 500 km oppe i 2005-2007, var væk i 2012-2015 og kom igen i 2016.</p>' + MÅNE_ÆRLIGT,
  },
  // Tallene: JPL SAT441 (afstand, omløb, banens hældning), NAIF pck00011 (formen). De to farver: Spencer og Denk 2010 (Science
  // 327, 432) og NASA PIA11690. Ryggen: Porco m.fl. 2005, Giese m.fl. 2008, Lopez Garcia m.fl. 2014 (arXiv 1404.2337)
  iapetus: {
    tal: [['Bredde', 'ca. 1.470 km'], ['Fra Saturn', 'ca. 3,56 mio. km'], ['En omgang', 'ca. 79 døgn'], ['Bjergryggen', 'op til ca. 20 km høj']],
    kort: 'Iapetus er Saturns tredjestørste måne. Den kredser næsten tre gange så langt ude som Titan.',
    emner: [
      {
        titel: 'Hvorfor har den to farver?',
        tekst: '<p>Den mørke side er den, der vender fremad i banen. Forskerne tror, at den har samlet mørkt støv op udefra, nok fra små måner længere ude som Phoebe. Det er lidt ligesom forruden på en bil, der rammer insekter.</p>'
          + '<p>En mørk overflade bliver varmere i solen. Isen dér blev langsomt til damp og frøs fast igen på de lyse, koldere steder. Så blev det mørke mørkere og det lyse lysere. Det er den mest sandsynlige forklaring, og beregninger passer godt med Cassinis billeder.</p>',
      },
      {
        titel: 'Hvor kommer bjergryggen fra?',
        tekst: '<p>Det ved man ikke. Ryggen følger ækvator næsten helt præcist, og den er fuld af kratere, så den er meget gammel.</p>'
          + '<p>Nogle forskere tror, at Iapetus engang havde en ring eller sin egen lille måne, og at stumperne faldt ned langs ækvator. Andre tror, at ryggen blev skubbet op indefra. Ingen af forklaringerne er bevist.</p>',
      },
      {
        titel: 'Hvem opdagede de to farver?',
        tekst: '<p>Astronomen Giovanni Cassini fandt Iapetus i 1671. Han kunne kun se den, når den var på den ene side af Saturn. Han gættede rigtigt: Den har en lys og en mørk side og vender altid samme side mod Saturn. Rumsonden Cassini har navn efter ham.</p>',
      },
    ],
    videre: [sted('titan', 'Titan'), sted('maaner', 'Alle månerne')],
    nørd: '<p><b>Banen</b> hælder ca. 15° i forhold til Saturns ringe. De andre store måner kredser næsten i ringenes plan, så derfra er ringene kun en tynd streg. Fra Iapetus kan man se dem skråt fra siden.</p>',
    billeder: '<p>Kortet er lavet af billeder fra rumsonden Cassini (NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary Institute, PIA18436).</p>',
    ærligt: '<p>Afstanden og banens hældning er rigtige. Iapetus er fladtrykt: ca. 1.490 km bred ved ækvator og ca. 1.425 km mellem polerne. Bjergryggen er sat på efter Cassinis billeder og de målte højder, men højderne mellem målingerne er tegnet. Kraterne kommer kun fra fotoet. NASA\'s kort har stærkere farver, end øjet ser, så her er de gjort svagere. Ved polerne er kortet sløret, for dér mangler der skarpe billeder.</p>' + MÅNE_ÆRLIGT,
  },
};

// Fra kanten (Gør det selv fra bogen om Huygens, js/kosmos/saturn.js): samme side som ringene
SIDER.kanten = SIDER.ringe;
