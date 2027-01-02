// Gåderne i Biblioteket (#gaader, docs/plan-gaader.md): kortene om det, videnskaben ikke ved endnu. Hvert kort er
// et lille forløb på tre trin (Hvad ved vi? / Hvad ved vi ikke? / Hvordan finder vi ud af det?) med samme form som
// forløbene i js/data/forloeb/. Uden Three.js, så det kan testes i Node (tests/gaader.mjs).
//
// Et kort: { id, spørgsmål, linje (til oversigten), dato, trin (se nedenfor),
// slut (kernen i én-to sætninger), seDet: [data-gaa, tekst], nørd (HTML), ærligt (HTML), ord (fagord på kortet, id'er i
// Ordbogen) }.
// De tre trin (færre gæt, 22. december 2026, docs/plan-faerre-gaet.md afsnit 4) har alle overskrift, så og evt. hvorfor (id i
// HVORFOR, en knap under Så). Man kan altid gå videre med "Næste ›": Første tryk viser svaret, næste tryk går videre.
//   1 fortæller: fortæl (må ikke sige svaret), evt. gør (hvad man kan prøve, står kun til svaret vises) og evt. svar (den
//     gule linje over Så).
//   2 er kortets eneste gæt, "Målt eller gæt?": spørg og gæt: { valg: [{ tekst, efter }], rigtigt }.
//   3 er måder at finde ud af det på, som man trykker på én efter én: spørg og måder: [{ tekst, efter }]. Ingen er forkerte.
// om (4. december 2026, jeres pc-prøve): én til tre korte sætninger om, hvad emnet er, og hvorfor det er spændende. Står
// øverst i trin 1, til svaret vises (stilguiden B20), og må ikke sige svaret på trin 1. Et kort uden trin er ikke bygget endnu og står gråt i oversigten ("Kommer senere").
// Gåderne i 3D (G4a, docs/plan-gaader-3d.md) lægger til: ven ("Sig det til en ven: …", én sætning, vises på det sidste
// billede), nyt ({ tekst, dato }: "Nyt siden sidst" øverst på kortet), løst (en dato: "Løst!") og scene (teksterne i
// kortets scene i js/gaader/<id>.js, og scene.ærligt lægges under kortets "Ærligt talt").
// størrelse: størrelsesordenen i meter (10^størrelse). Bruges kun til rækkefølgen på skinnen i G4b (fra det mindste til
// det største), ikke som et tal i spillet.
// Skinnen (G4b): navn (et kort navn under lyset på skinnen). Kun de byggede gåder står der, sorteret efter størrelse
// (påSkinnen), og koden bruger ingen pladsnumre: En ny gåde rykker ind på sin plads.
// Kilderne står i docs/fakta-gaader.md. Hvert kort har en dato, fordi stoffet flytter sig: Slå "Tjek igen" op, før
// teksten ændres.

// De tre slags streg i scenerne (js/gaader/streg.js). Står under scenen første gang og altid i "Ærligt talt".
export const STREG_FORKLARING = 'Farve er målt. Hvid stiplet er et bud. Hvor intet er tegnet, ved ingen det.';

// Skinnen (G4b): står i "Ærligt talt" på alle kort
export const SKINNE_ÆRLIGT = 'På skinnen står gåderne side om side fra det mindste til det største. I virkeligheden er der et kæmpe spring mellem dem, og lysene er symboler, ikke i skala.';

// Trin 3 på alle kort: står efter spørgsmålet, over måderne
export const MÅDER_LINJE = 'Tryk på en måde, og se, hvad den kan.';

// Trin 2, når man går videre uden at gætte: det rigtige svar uden "Rigtigt." ("Svaret er »Gæt«. Ingen kan se …")
export const svarUdenGæt = ({ valg, rigtigt }) => `Svaret er »${valg[rigtigt].tekst}«. ${valg[rigtigt].efter.replace(/^Rigtigt\. /, '')}`;

export const GÅDER = [
  {
    id: 'sorthul',
    navn: 'Sorte huller', // det korte navn under lyset på skinnen
    størrelse: 10, // Skyttens A*: horisonten er ca. 2,5 · 10¹⁰ m bred (4,3 mio. solmasser)
    spørgsmål: 'Hvad er der inde i et sort hul?',
    linje: 'Intet slipper ud, så hvordan kan man vide det?',
    // Indledningen (om): hvad emnet er, og hvorfor det er spændende, uden svaret på trin 1 (jeres pc-prøve 4. december 2026,
    // stilguiden B20). NASA "What Is a Black Hole?": tyngden er så stærk, at end ikke lys slipper ud
    om: 'Et sort hul er et sted, hvor tyngdekraften er så stærk, at intet slipper ud, ikke engang lys. Så hvordan kan man vide, hvad der er inde i det?',
    // Datoerne er slået op 12. november 2026: LISA (efter planen 2035) og GW250114 (arXiv:2509.08054)
    dato: 'Sådan stod det i november 2026',
    ord: ['horisont', 'singularitet'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Længe var sorte huller kun en idé.',
        gør: 'Tryk Næste ›, og hør, hvad forskerne har målt.',
        svar: 'De er målt på to måder.',
        // LIGO 14. september 2015 (arXiv:1602.03837). Billedet af M87* blev vist 10. april 2019 (Event Horizon Telescope).
        så: 'I 2015 målte forskerne tyngdebølger (bølger i selve rummet) fra to sorte huller, der smeltede sammen. I 2019 viste de et billede af skyggen af et sort hul.',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »I midten er alt presset sammen i ét punkt.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Ingen kan se ind bag begivenhedshorisonten, så det er ikke målt.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Ingen kan se ind bag begivenhedshorisonten.' },
          ],
          rigtigt: 1,
        },
        // Wikipedia "Gravitational singularity": "signals a breakdown of general relativity"
        så: 'Einsteins teori siger, at alt ender i et punkt, en singularitet. Men teorien giver »uendelig« dér, og det betyder, at den holder op med at virke: Ingen ved, hvad der er i midten.',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Intet slipper ud. Hvordan kan man så undersøge det?',
        måder: [
          { tekst: 'Send en sonde ind', efter: 'Den kan aldrig sende noget ud, når den først er inde.' },
          { tekst: 'Lyt til tyngdebølger', efter: 'De kommer fra området uden for horisonten, men kan vise, om Einsteins teori passer helt.' },
          { tekst: 'Find en ny teori', efter: 'Det arbejder forskerne på.' },
        ],
        // LISA: vedtaget af ESA i januar 2024, opsendelse efter planen ca. 2035 (Wikipedia "Laser Interferometer Space
        // Antenna", stadig 2035 i 2026)
        så: 'Forskerne lytter til sorte huller, der smelter sammen, og ESA\'s LISA skal efter planen sendes op i 2035 og lytte endnu bedre. De leder også efter en teori, der forener tyngdekraften med fysikken for de allermindste ting, men måske får vi aldrig et svar, vi kan måle.',
      },
    ],
    slut: 'Sorte huller er målt. Hvad der er i midten, ved ingen.',
    seDet: ['kosmos:sorthul', 'Se det selv: Kosmos, Sort hul'],
    // τ = πGM/c³ (Lewis og Kwan, arXiv:0705.1029): 1,547 · 10⁻⁵ s pr. solmasse, altså 66,5 s for 4,30 mio. sole (GRAVITY),
    // 27,9 timer for 6,5 mia. sole (M87*) og 0,15 ms for 10 sole. Hawking: T = ħc³/(8πGMk) = 6,2 · 10⁻⁸ K for én solmasse,
    // ca. 44 millioner gange koldere end baggrundsstrålingen (2,725 K).
    nørd: `
      <p><b>Hvor lang tid?</b> Inden for horisonten går der højst πGM/c³ for den, der falder ind (Lewis og Kwan 2007). Det er ca. 67 sekunder i Mælkevejens sorte hul (4,3 millioner sole), ca. 28 timer i M87* (6,5 milliarder sole) og kun ca. 0,15 millisekunder i et hul på 10 sole. Raketter kan give lidt mere tid end et frit fald, men aldrig mere end det.</p>
      <p><b>Et sted eller et tidspunkt?</b> Inden for horisonten af et hul, der ikke drejer, opfører afstanden til midten sig som tid. Singulariteten er derfor nærmere et tidspunkt, der kommer for alle derinde, end et sted, man kan styre udenom.</p>
      <p><b>Huller, der drejer:</b> Rigtige sorte huller drejer som regel. For dem giver teorien (Kerr-hullet) en ring i stedet for et punkt og en ekstra horisont indenfor, men regnestykket for det indre er ustabilt. Heller ikke teorien ved altså, hvordan et rigtigt hul ser ud indeni.</p>
      <p><b>Den teori, der mangler:</b> I midten skal tyngdekraften og kvantefysikken virke sammen, og den teori har ingen fundet endnu. Det er den samme, der mangler, når man spørger, hvad der skete allerførst i Universet. <button class="link-knap" data-gaa="gaader:foerbigbang">Gåden: Hvad var der før Big Bang? ›</button> <button class="link-knap" data-gaa="gaader:tyngdekraft">Gåden: Hvordan virker tyngdekraften i det allermindste? ›</button></p>
      <p><b>GW250114</b> (målt 14. januar 2025) er det tydeligste signal fra to sorte huller hidtil (ca. 34 og 32 sole). Det nye huls horisont fik et større areal end de to gamles tilsammen, som Hawking forudsagde i 1971, og hullets "toner" passede med Einsteins teori inden for ± 30 %.</p>
      <p><b>Hawking-stråling:</b> Hawking regnede i 1974 ud, at sorte huller stråler svagt og til sidst fordamper. Et hul på én solmasse er kun ca. 0,00000006 grader over det absolutte nulpunkt, ca. 44 millioner gange koldere end baggrundsstrålingen. Strålingen er aldrig målt. De fleste fysikere tror i dag, at oplysningerne om det, der faldt ind, ikke går tabt, men ingen ved hvordan.</p>
      <p><b>Nobelprisen:</b> Roger Penrose viste i 1965, at Einsteins teori giver en singularitet, når et sort hul dannes, og fik Nobelprisen i fysik i 2020 for det.</p>`,
    ærligt: '<p>"Målt eller gæt?" er forenklet. At der er en singularitet, er ikke et vildt gæt: Det er det, Einsteins teori forudsiger, og teorien passer med alle målinger uden for horisonten. Men en forudsigelse er ikke en måling, og her siger teorien selv, at den ikke holder.</p>',
    ven: 'Sorte huller er målt, men hvad der er inde i midten, ved ingen, for derindefra slipper intet ud.',
    nyt: null,
    løst: null,
    // Scenen i 3D (G4c, js/gaader/sorthul.js). Hullet er linsen fra Kosmos (js/kosmos/linse.js, Schwarzschild).
    // Tyngdebølgen GW150914 (arXiv:1602.03837): 14. september 2015, "sweeps upwards in frequency from 35 to 250 Hz", og
    // "Over 0.2 s, the signal increases in frequency and amplitude in about 8 cycles from 35 to 150 Hz". Tonen er lagt to
    // oktaver op (× 4) og spillet 4 gange så langsomt (ca. 0,9 s). 67 s: τ = πGM/c³ for 4,30 mio. sole (se nørd).
    // LISA (Wikipedia "Laser Interferometer Space Antenna", 20. november 2026): tre satellitter i en ligesidet trekant med
    // 2,5 millioner km mellem dem, 20° bag Jorden, vedtaget januar 2024, opsendelse efter planen 2035, kraftige kilder er
    // kæmpestore sorte huller, der smelter sammen. "20 picometres — less than the diameter of a helium atom".
    scene: {
      start: 'Lyset fra den glødende skive bøjes rundt om hullet. Træk for at flyve rundt om det.',
      vent: 'Et øjeblik. Computeren gør billedet af det sorte hul klar.',
      efter: 'I 2015 målte LIGO en tyngdebølge fra to sorte huller, der smeltede sammen. Sådan lyder den, lavet om til en tone.',
      ind: 'Vi flyver hen mod horisonten, kanten af det sorte hul.',
      inde: 'Her er horisonten. Hvad tror du, der er inde i midten?',
      svar: 'Derindefra slipper intet lys ud, så ingen kan måle her. Det stiplede er Einsteins teori, og i midten holder den op med at virke.',
      lisa: 'LISA er tre satellitter med 2,5 millioner km imellem. Efter planen sendes de op i 2035 og skal lytte efter kæmpestore sorte huller, der smelter sammen.',
      navne: {
        igen: '▶ Hør tyngdebølgen', ligo: 'Tyngdebølgen, målt 14. september 2015', tid: '0,2 sekunder',
        horisont: 'horisonten', stopper: 'her stopper målingerne', tid67: 'højst ca. 67 sekunder til midten',
        mælkevej: '(i Mælkevejens sorte hul)', uendelig: 'uendelig: her virker teorien ikke',
        solen: 'Solen', jorden: 'Jorden', lisa: 'LISA (efter planen 2035)', arm: '2,5 millioner km',
      },
      ærligt: `<p>Hullet er det samme som i Kosmos: regnet med Einsteins teori for et sort hul, der ikke drejer. Uden for horisonten passer teorien med alle målinger, og derfor står det i farve.</p>
        <p>Tyngdebølger er ikke lyd. Det er rummet selv, der bliver strakt og trykket en lille smule. Forskerne har lavet målingen om til en tone. Den rigtige steg på ca. 0,2 sekunder fra 35 til 250 svingninger i sekundet. Her er den lagt to oktaver op (fire gange så høj) og spillet fire gange så langsomt, så en tablet kan spille den, og man kan nå at høre den. Kurven er tegnet efter en enkel formel for to sorte huller, der kredser om hinanden, ikke efter de rigtige måledata.</p>
        <p>Kameraet flyver ikke gennem horisonten, for billedet af hullet er regnet for et kamera uden for den. At der er sort bag horisonten, betyder ikke, at der er mørkt derinde (lys udefra falder stadig ind), men at ingen kan måle noget derfra, så vi tegner ikke noget. De 67 sekunder er den længste tid, der kan gå for den, der falder ind i Mælkevejens sorte hul, regnet for et hul, der ikke drejer.</p>
        <p>LISA-trekanten er tegnet mange gange større end i virkeligheden. Den skal følge efter Jorden på dens vej om Solen. Armene bliver ikke så meget længere og kortere som her: LISA skal kunne måle ændringer, der er mindre end et atom. ${STREG_FORKLARING}</p>`,
    },
  },
  // G2 (13. november 2026). Kilderne står i docs/fakta-liv/rummet.md (Fable E5) og fakta-gaader.md afsnit 1.
  {
    id: 'liv',
    navn: 'Liv andre steder', // det korte navn under lyset på skinnen
    størrelse: 7, // planeter: Jorden er ca. 1,3 · 10⁷ m bred
    spørgsmål: 'Er der liv andre steder?',
    linje: 'På Mars, på en måne eller om en anden stjerne',
    // Epikur (ca. 300 f.Kr., Brevet til Herodot) skrev om uendeligt mange verdener med levende væsner og planter. Perseverance
    // leder efter spor af gammelt liv på Mars, og teleskoper (fx James Webb) ser på luften om planeter ved andre stjerner
    om: 'Er vi alene i universet? Det har mennesker spurgt om i over 2.000 år. I dag leder forskerne efter svaret med rovere på Mars og med teleskoper.',
    // Datoerne er slået op 13. november 2026: over 6.000 exoplaneter (science.nasa.gov/exoplanets), Tianwen-3 (opsendes
    // 2028, prøverne hjem 2031), Europa Clipper (Jupiter april 2030, NASA), Dragonfly (NET juli 2028, Titan 2034),
    // Rosalind Franklin (2028), JUICE (juli 2031), ELT (første lys marts 2029) og HWO (2040'erne) på Wikipedia
    dato: 'Sådan stod det i november 2026',
    ord: ['biospor'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Forskerne har fundet planeter om andre stjerner (lysene i billedet). Men har de fundet liv?',
        svar: 'Nej, ikke endnu. Men der er steder, hvor det kunne være.',
        // Enceladus: globalt hav (Thomas m.fl. 2016), brint (Waite 2017), store organiske molekyler (Postberg 2018) og
        // fosfat (Postberg 2023). Fem af de seks CHNOPS, svovl måske (Peter m.fl. 2023). Mars: Jezero var en sø.
        så: 'Liv er kun fundet på Jorden. Men forskerne kender over 6.000 planeter om andre stjerner, Mars havde engang søer og floder, og Saturns måne Enceladus har et hav under isen med mange af de stoffer, liv har brug for.',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Pletterne på en sten på Mars er lavet af levende væsner.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Pletterne er målt, men ikke hvad der lavede dem.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Det kan være sådan, men ingen ved det endnu.' },
          ],
          rigtigt: 1,
        },
        // Hurowitz m.fl., Nature 645:332-340 (2025): "potential biosignatures", og først en undersøgelse på Jorden "will
        // enable the measurements required to determine the origin". NASA 2025: abiotiske forklaringer "we cannot rule
        // them out". Stenen blev fundet i juli 2024 (NASA 2024).
        hvorfor: 'livSpor', // Liv L6: kortet "Hvor sikkert er et spor?"
        så: 'I 2024 fandt roveren Perseverance stenen Cheyava Falls med små pletter, der måske er et biospor (et spor efter liv). Kemi uden liv kan også have lavet dem, og det kan kun afgøres, hvis en prøve af stenen kommer til et laboratorium på Jorden.',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan forskerne finde ud af, om der er liv derude?',
        måder: [
          // Mars Sample Return: "cancelled by the US in 2026" (Wikipedia), programkontoret lukket (Planetary Society jan. 2026)
          { tekst: 'Hent prøver hjem fra Mars', efter: 'Perseverance har gemt prøver i rør, men NASA og ESA\'s plan for at hente dem blev lukket i 2026.' },
          // NASA: "Europa Clipper is not a life detection mission". Dragonfly "isn't a mission to detect life".
          { tekst: 'Send sonder til månerne', efter: 'Sonderne skal finde ud af, om livet kunne klare sig dér, men ingen af dem er bygget til at finde liv.' },
          // DMS på K2-18b: 3 sigma (Madhusudhan 2025), ikke bekræftet (Luque, Welbanks, Hu 2025)
          { tekst: 'Kig på luften om fjerne planeter', efter: 'James Webb-teleskopet måler gasserne om fjerne planeter, men intet spor efter liv er bekræftet.' },
        ],
        hvorfor: 'opdaget', // Gåderne G3: DMS på K2-18b er 3 sigma
        så: 'Kina vil efter planen sende Tianwen-3 af sted i 2028 og have prøver fra Mars hjem i 2031. Europa Clipper når Jupiter i 2030 og skal flyve tæt forbi månen Europa mange gange, og Dragonfly skal efter planen lande på Saturns måne Titan i 2034.',
      },
    ],
    slut: 'Liv er kun fundet på Jorden. Et muligt spor på Mars og havene under isen venter på at blive undersøgt.',
    ven: 'Forskerne kender over 6.000 planeter om andre stjerner, men liv er kun fundet ét sted: her på Jorden.',
    nyt: null,
    løst: null,
    seDet: ['solsystem:mars:jezero', 'Se det selv: Mars, Jezero'],
    // Fundet (19. november 2026, fund fra telefonen): NASA 25. juli 2024 og billedteksten til PIA26368 (Neretva Vallis,
    // 1 × 0,6 m, vandfaldet i Grand Canyon, rødlig af hæmatit, pletterne, der bleges af kemi, som mikrober kan få energi
    // fra, organiske stoffer fundet med SHERLOC, prøven boret 21. juli), Hurowitz 2025 ("mudstones deposited from
    // suspension", Nature 10. sept. 2025). Se docs/fakta-liv/rummet.md afsnit 1.
    // CoLD: Green m.fl. 2021 (arXiv:2107.10975). Trin 1: NASA's billedtekst 25. juli 2024. Trin 3: Hurowitz 1. okt. 2025.
    // Pletterne: Hurowitz 2025 ("about 200 μm to 1 mm", "likely vivianite and greigite", "<150–200 °C"). "Måske det
    // stærkeste": Jim Bell, "perhaps the best evidence yet" (Fable E5). Sagan: Broca's Brain (1979) s. 62 (Wikipedia).
    // Rosalind Franklin borer op til 2 m (Wikipedia). HWO: "search for signs of life on Earth-like exoplanets" (Wikipedia).
    nørd: `
      <p><b>Fundet:</b> I juli 2024 fandt roveren Perseverance en rødlig sten ved kanten af en gammel, udtørret floddal i krateret Jezero på Mars. Stenen er ca. 1 × 0,6 m, og forskerne kaldte den Cheyava Falls efter et vandfald i Grand Canyon. Den er mudsten: mudder, der engang sank til bunds i vand og blev til sten. På den sidder mange små lyse pletter med en mørk kant, som på en leopard, og roveren fandt også organiske stoffer (stoffer med kulstof, som liv er bygget af, men som også kan dannes uden liv). Det spændende er, at den slags pletter på Jorden kan dannes, når kemi bleger den røde sten, og at mikrober (bittesmå levende væsner) kan få energi fra netop den kemi. Roveren borede en prøve ud af stenen 21. juli 2024 og gemte den i et rør. I september 2025 skrev forskerne om fundet i tidsskriftet Nature.</p>
      <p><b>Pletterne</b> er 0,2-1 mm store. Den mørke kant er sandsynligvis jernfosfat (vivianit) og midten jernsulfid (greigit). Mikrober på Jorden laver de to stoffer, når de "spiser" organisk stof. Uden liv går det meget langsomt under ca. 150-200 °C, men én vej uden liv er ikke udelukket (Hurowitz m.fl., Nature 2025). Det er måske det stærkeste spor af liv, der er fundet på Mars.</p>
      <p><b>Hvor sikkert er sporet?</b> Forskerne har en skala med syv trin fra "et muligt signal" til "sikkert liv" (CoLD, Green m.fl. 2021). NASA kaldte Cheyava Falls trin 1 i 2024. Hovedforfatteren af artiklen om stenen, Joel Hurowitz, mener selv, det er trin 3. Skalaens forfattere regnede med, at Perseverance kan nå trin 3, og at resten kræver, at prøven kommer til Jorden.</p>
      <p><b>Enceladus:</b> Rumsonden Cassini fandt brint (2017), store organiske molekyler (2018) og fosfat (2023) i fontænerne. Af de seks grundstoffer, livets store molekyler er bygget af (C, H, N, O, P og S), er de fem fundet, og svovl måske. Ingen har endnu kunnet se efter liv dér.</p>
      <p><b>Fund, der ikke holdt:</b> Vikings forsøg på Mars (1976) og meteoritten ALH84001 fra Mars (1996) lignede spor af liv, men de fleste forskere mener i dag, at kemi uden liv forklarer dem. Gassen fosfin på Venus (2020) er omstridt, og gassen DMS på planeten K2-18b (2025) er ikke bekræftet. Carl Sagan skrev i 1979 tanken sådan (frit oversat): Usædvanlige påstande kræver usædvanlige beviser.</p>
      <p><b>Lysene:</b> Den tætte klump er det felt i stjernebillederne Svanen og Lyren, rumteleskopet Kepler kiggede på. Kepler fandt ca. 2.800 af planeterne. De fjerneste, over 10.000 lysår væk, ligger mod Mælkevejens midte og er næsten alle fundet med mikrolinser: En stjerne foran en anden bøjer lyset fra den bagved, så den lyser op et øjeblik, og en planet giver et lille ekstra blink.</p>
      <p><b>Planerne:</b> ESA's rover Rosalind Franklin skal efter planen sendes op i 2028 og kan bore op til 2 m ned i Mars. ESA's JUICE når Jupiter i 2031. Teleskopet ELT i Chile skal efter planen se sit første lys i 2029, og NASA's Habitable Worlds Observatory skal efter planen op i 2040'erne og lede efter spor af liv på planeter som Jorden.</p>`,
    ærligt: '<p>"Målt eller gæt?" er forenklet. At pletterne er lavet af liv, er ikke et vildt gæt: Mikrober på Jorden laver de samme stoffer. Men kemi uden liv er ikke udelukket, og flere fund, der lignede liv, holdt ikke.</p><p>Vi kender kun ét eksempel på liv, vores eget. Derfor ved ingen, om liv opstår let, når der er vand og de rigtige stoffer.</p>',
    // Scenen i 3D (G4d, js/gaader/liv.js). Planeterne: js/data/exoplaneter.js (6.470 i NASA Exoplanet Archive, tabellen
    // pscomppars, hentet 19. november 2026, med fundår, retning og afstand). 1992: Wolszczan og Frail, to planeter om pulsaren PSR B1257+12. 1995: Mayor og
    // Queloz, 51 Pegasi b (Wikipedia). Diametre: Jorden 2 × 6.371 km, Mars 2 × 3.389,5 km, Enceladus 2 × 252,04 km
    // (Wikipedia, Park m.fl. 2024). Cheyava Falls: ca. 1 × 0,6 m, foto 18. juli 2024 (NASA PIA26368). Sonderne: årstallene
    // fra kortets trin 3. Kepler kiggede det meste af tiden på ét lille felt på himlen i Svanen og Lyren (NASA) og fandt
    // 2.787 planeter i arkivet (disc_facility Kepler). Over 10.000 lysår væk: 263 planeter, 259 fundet med mikrolinser og
    // næsten alle mod Mælkevejens midte (arkivet 19. november 2026).
    scene: {
      start: 'Hvert lys er en planet om en anden stjerne, fundet fra 1992 til nu. Det blå lys er Jorden.',
      første: '1992 blev de første planeter om en anden stjerne opdaget. 1995 den første om en stjerne som Solen.',
      alle: 'Over 6.400 planeter. Er der liv på nogen af dem?',
      efter: 'Liv er kun fundet på Jorden. Her er to steder i Solsystemet, hvor det måske kunne være, i samme skala.',
      sten: 'Roveren Perseverance fandt stenen Cheyava Falls (ca. 1 m lang) på Mars i 2024. Se de små lyse pletter med en mørk kant.',
      stenSvar: 'Pletterne er målt. Men hvad lavede dem? Der er to forklaringer, og ingen ved, hvilken der er rigtig.',
      sonder: 'De stiplede baner er planer: Tianwen-3 skal hente prøver hjem fra Mars, Europa Clipper flyve forbi Europa, og Dragonfly lande på Titan.',
      navne: {
        jorden: 'Jorden: 12.742 km', mars: 'Mars: 6.779 km', enceladus: 'Enceladus: 504 km', kemi: 'kemi uden liv', liv: 'liv',
        foto: 'Foto: NASA/JPL-Caltech/MSSS', stort: '🔍 Se fotoet stort',
        storTekst: 'Cheyava Falls tæt på, taget af kameraet på Perseverances robotarm 18. juli 2024. Pletterne er 0,2-1 mm store. Foto: NASA/JPL-Caltech/MSSS.',
        storHjælp: 'Knib eller rul for at zoome. Træk for at flytte. Dobbelttryk for at zoome ind og ud.', storHenter: 'Henter fotoet i fuld størrelse …', luk: 'Luk', tianwen: 'Tianwen-3: prøver hjem 2031', clipper: 'Europa Clipper: Jupiter 2030',
        dragonfly: 'Dragonfly: Titan 2034', jupiter: 'Jupiter', saturn: 'Saturn', jordenKort: 'Jorden', marsKort: 'Mars',
      },
      ærligt: `<p>Der er ét lys for hver af de 6.470 bekræftede planeter i NASA's arkiv over exoplaneter (19. november 2026), tændt i det år, de blev fundet. Retningen på himlen er rigtig. Afstanden fra Jorden er også rigtig, men trykket sammen, så de fjerne kan være med, og 28 planeter uden kendt afstand har fået en afstand fra samme år. Planeter om samme stjerne står i samme lys. De to første fra 1992 kredser om en pulsar (en udbrændt stjerne).</p>
        <p>Jorden, Mars og Enceladus står i rigtig skala i forhold til hinanden. Fotoet af Cheyava Falls er fra NASA/JPL-Caltech/MSSS. Planeterne og banerne til sidst er ikke i skala. ${STREG_FORKLARING}</p>`,
    },
  },
  // Kortene om liv står ikke ved siden af hinanden, så "hvor" og "hvordan" ikke flyder sammen (jeres valg 13. november 2026)
  // G3 (13. november 2026). Kilderne står i docs/fakta-gaader.md afsnit 3.
  {
    id: 'antistof',
    navn: 'Antistof', // det korte navn under lyset på skinnen
    størrelse: -15, // partikler: en proton er ca. 10⁻¹⁵ m
    spørgsmål: 'Hvor blev antistoffet af?',
    linje: 'Alt omkring os er stof, næsten intet er antistof',
    // Positronen: samme masse som elektronen, ladning +1. Ikke "modsat ladning" om alt antistof (fakta-faelder/generelt.md:
    // også neutrale partikler har en antitvilling). PET: Sporstoffet sender positroner ud, som bliver til to gammafotoner
    // med elektroner (Physics Today "Medical imaging with antimatter")
    om: 'Antistof er stoffets spejlbillede: En positron er fx en elektron med plus i stedet for minus. Det er ikke science fiction, for hospitaler bruger antistof i PET-skannere.',
    // Datoerne er slået op 13. november 2026: Hyper-Kamiokande (måler fra 2028) og DUNE (strålen i begyndelsen af
    // 2030'erne) på Wikipedia, BASE's lastbil (home.cern 24. marts 2026) og Nobelprisen 2015 (nobelprize.org)
    dato: 'Sådan stod det i november 2026',
    ord: ['antistof', 'positron'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Big Bang burde have lavet lige meget stof og antistof.',
        gør: 'Leg med dem i billedet, og tryk så Næste ›, og se, hvad der skete.',
        // Wikipedia "Antimatter": "the gamma rays produced in annihilation reactions along the boundary ... would be detectable"
        svar: 'Næsten alt, man har fundet i universet, er stof. Var der lige så meget antistof, ville grænserne mellem dem lyse af stråling, og det ser man ingen steder.',
        // Ca. 6 · 10⁻¹⁰ kernepartikler pr. lyspartikel (Planck, via Wikipedia "Big Bang nucleosynthesis"): en størrelsesorden
        så: 'Stof og antistof bliver til stråling, når de mødes, og næsten alt blev udslettet. Men for hver milliard par var der ca. én partikel stof i overskud, og det er den rest, stjernerne og du er lavet af.',
        hvorfor: 'moerktAnti', // Mørkt stof MS1: forskellen på antistof, mørkt stof og mørk energi
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        // Her er svaret "Målt", så man ikke lærer, at svaret altid er "Gæt"
        spørg: 'Målt eller gæt? »Naturen behandler stof og antistof en lille smule forskelligt.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Rigtigt. Det blev målt første gang i 1964 og senest på CERN i 2025.' },
            { tekst: 'Gæt', efter: 'Nej, det er faktisk målt, første gang i 1964 og senest på CERN i 2025.' },
          ],
          rigtigt: 0,
        },
        // T2K, arXiv:1910.03887: "it is too small to explain the matter-antimatter imbalance of the universe"
        så: 'Men den forskel, man har målt, er alt for lille til at forklare, at der blev stof tilovers. Derfor tror forskerne, at der findes en forskel mere, som ingen har fundet endnu.',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan forskerne lede efter den forskel, ingen har fundet?',
        måder: [
          // ALPHA-g 2023 (falder nedad), BASE 2022 (samme forhold mellem ladning og masse inden for 16 billiontedele)
          { tekst: 'Mål antistof meget præcist', efter: 'På CERN laver de antistof og måler fx, om det vejer og falder præcis som stof. Indtil nu passer alt.' },
          { tekst: 'Studér neutrinoer', efter: 'Neutrinoer (næsten usynlige partikler) skifter mellem tre slags, mens de flyver. Måske gør deres antitvillinger det på en anden måde.' },
          // AMS-02: "The result remains to be verified" (Wikipedia "Alpha Magnetic Spectrometer")
          { tekst: 'Led efter antistof i rummet', efter: 'Et instrument på Rumstationen leder. Det har set nogle få mulige tegn, men intet er bekræftet.' },
        ],
        // Hyper-Kamiokande: "2028: The expected beginning of data-taking". DUNE: "neutrino-beam start-date for the early-2030s"
        så: 'Japans Hyper-Kamiokande skal efter planen begynde at måle i 2028, og USA\'s DUNE skal efter planen få sin stråle af neutrinoer i begyndelsen af 2030\'erne. De skal se, om neutrinoer og deres antitvillinger opfører sig forskelligt.',
      },
    ],
    slut: 'Antistof findes, men næsten alt blev udslettet. Hvorfor der blev stof tilovers, ved ingen.',
    ven: 'Alt, hvad du kan se, er en lille rest stof fra Big Bang, og ingen ved, hvorfor den blev tilovers.',
    nyt: null,
    løst: null,
    seDet: ['kosmos:bigbang', 'Se det selv: Kosmos, Big Bang'],
    // Nobelpriserne (nobelprize.org): 1980 Cronin og Fitch ("violations of fundamental symmetry principles in the decay of
    // neutral K-mesons"), 2008 Kobayashi og Maskawa, 2015 Kajita og McDonald ("neutrino oscillations, which shows that
    // neutrinos have mass"). LHCb 2025: arXiv:2503.16954. ALPHA-g: Nature 621:716 (PMC10533407). BASE 2022: Nature 601:53.
    // BASE-STEP: 92 antiprotoner, 24. marts 2026 (home.cern). "A few nanograms" (Wikipedia "Antimatter").
    nørd: `
      <p><b>Fundet:</b> Paul Dirac forudsagde antistof i 1928 ud fra en ligning for elektronen, og i 1932 fandt Carl Anderson positronen (en plusladet elektron). Antiprotonen blev fundet i 1955. Hospitaler bruger positroner hver dag i PET-skannere. I Atomværkstedet kan du se det selv: Byg fluor-18 eller kulstof-11, og se positronen møde en elektron og blive til et glimt.</p>
      <p><b>Hvor meget tilovers?</b> I dag er der ca. 6 kernepartikler for hver 10 milliarder lyspartikler fra Big Bang. "Én ud af en milliard" er en afrunding.</p>
      <p><b>Forskellen, der er målt (CP-brud):</b> James Cronin og Val Fitch målte den i 1964 i partikler, der hedder K-mesoner, og fik Nobelprisen i 1980. Makoto Kobayashi og Toshihide Maskawa forklarede, hvordan den kan opstå hos kvarkerne (Nobelprisen 2008). I 2025 så LHCb på CERN den for første gang i partikler af tre kvarker, samme slags som protonen.</p>
      <p><b>Ens indtil videre:</b> Protonen og antiprotonen har samme forhold mellem ladning og masse inden for 16 billiontedele (BASE 2022), og i 2023 viste ALPHA-g, at antibrint falder nedad som alt andet. Den 24. marts 2026 kørte BASE 92 antiprotoner i en fælde på en lastbil tværs over CERN. Målet er at kunne måle dem i roligere laboratorier. Alt det antistof, der er lavet, vejer kun nogle få nanogram (milliardtedele af et gram).</p>
      <p><b>Neutrinoerne:</b> Takaaki Kajita og Arthur McDonald fik Nobelprisen i 2015 for at vise, at neutrinoer skifter mellem tre slags og derfor har en masse. Det åbner for, at neutrinoer og antineutrinoer kan skifte forskelligt. T2K i Japan og NOvA i USA har målt i årevis, men har ikke fundet et klart svar.</p>`,
    ærligt: '<p>At Big Bang lavede lige meget stof og antistof, er det, fysikkens love tyder på, men ingen har set det. Og "Målt eller gæt?" er her den anden vej rundt: Forskellen er målt, men hvad den skyldes i sidste ende, og om der er flere, er ikke afgjort.</p>',
    // Scenen i 3D (G4a, js/gaader/antistof.js). Lys bliver til en elektron og en positron, hvis det har mindst 1,022 MeV
    // (2 × 0,511) og er tæt på en kerne, der tager en del af stødet, eller rammer en anden foton (Wikipedia "Pair production"). Synligt lys har ca.
    // 1,6-3,3 eV, så det er 300.000-650.000 gange mindre. Et par i ro bliver til to (af og til tre) gammafotoner
    // (Wikipedia "Electron–positron annihilation"). Tusind par i stedet for en milliard: fakta-faelder.md (antistof).
    scene: {
      start: 'Tryk i mørket, så bliver lys til stof.',
      par: 'Lyset blev til to: én stof og én antistof. Træk dem sammen.',
      lys: 'De blev til lys igen. Prøv at lave kun stof.',
      kunStof: 'Ingen har set lys blive til kun stof. Der kommer altid én af hver.',
      bang: [
        'Lige efter Big Bang: næsten lige meget stof og antistof. Her ca. tusind par.',
        'De mødes og bliver til lys.',
        'Én partikel stof blev tilovers. Her én for tusind par, i virkeligheden ca. én for en milliard.',
        'Alt, du kan se, er resten.',
      ],
      // Trin 2. Hvor meget for lille den målte forskel er, er ikke regnet ud med sikkerhed: Skønnene i Standardmodellen
      // spænder over mange størrelsesordener (fx 10⁻¹⁸ til 10⁻¹⁰ mod de målte ca. 6 · 10⁻¹⁰, arXiv:hep-ph/9603208 og
      // 0903.5494), men alle er for små (T2K, arXiv:1910.03887). Derfor intet tal på søjlerne.
      søjler: ['målt forskel', 'det, der skal til'],
      førSøjle: 'en lille forskel', // navnet før gættet (ellers afslører det svaret)
      målt: 'Den lille søjle er en forskel mellem stof og antistof. Er den målt?',
      forLidt: 'Den målte forskel er alt for lille. Den stiplede søjle er det, der skal til, og ingen ved, hvor høj den er.',
      // Trin 3. DUNE: 1.300 km, ca. 1,5 km nede (Wikipedia "Deep Underground Neutrino Experiment"). Buen: en korde på
      // 1.300 km i en kugle med radius 6.371 km går ca. 33 km under overfladen. Hyper-Kamiokande: 68 × 71 m, 258.000 tons
      // vand, 650 m under bjerget Nijuugo, strålen fra J-PARC 295 km væk, måler fra 2028 (Wikipedia "Hyper-Kamiokande").
      // Ca. 65 milliarder neutrinoer fra Solen pr. cm² pr. sekund ved Jordens overflade (Wikipedia "Neutrino").
      // Cherenkov-ringen: ca. 42° i vand (Wikipedia "Cherenkov radiation"). Strålen skifter mellem neutrinoer og antineutrinoer
      // ved at vende strømmen i magnethornene, i perioder af måneder til år (DUNE TDR bind II, arXiv:2002.03005: fx 5 + 5 år).
      dune: 'DUNE i USA skyder neutrinoer 1.300 km gennem jorden, op til ca. 30 km nede. Strålen skal efter planen starte i begyndelsen af 2030\'erne.',
      hk: 'Hyper-Kamiokande i Japan er en tank med 258.000 tons vand 650 m inde under et bjerg. Den skal efter planen begynde at måle i 2028.',
      skiftevis: 'De skyder skiftevis neutrinoer og antineutrinoer og tæller, hvor mange der skifter slags på vejen.',
      tommel: 'Neutrinoer flyver gennem næsten alt. Hvert sekund suser ca. 65 milliarder fra Solen gennem hver kvadratcentimeter af dig.',
      navne: { neutrino: 'neutrinoer', anti: 'antineutrinoer', fermilab: 'Fermilab', sanford: 'Sanford Lab', km: '1.300 km', bred: '68 m', høj: '71 m' },
      ærligt: `<p>I scenen er partiklerne elektroner og positroner (antielektroner). Lys kan kun blive til et par, hvis det har energi nok, flere hundrede tusind gange så meget som synligt lys, og rammer noget, fx en atomkerne. Lige efter Big Bang var der mange slags partikler, og ingen ved, hvordan resten blev til.</p>
        <p>Søjlerne har ingen tal, fordi forskerne er enige om, at den målte forskel er for lille, men ikke om hvor meget. ${STREG_FORKLARING}</p>
        <p>Tanken og jorden er tegnet i rigtig skala, men neutrinoerne kan ikke ses: De er tegnet som prikker. Og strålen skifter i virkeligheden mellem neutrinoer og antineutrinoer efter måneder eller år, ikke hvert 4. sekund.</p>`,
    },
  },
  // G2 (13. november 2026). Kilderne står i docs/fakta-liv/begyndelsen.md (Fable E5) og fakta-gaader.md afsnit 4.
  {
    id: 'begyndelsen',
    navn: 'Livets begyndelse', // det korte navn under lyset på skinnen
    størrelse: -8, // molekyler og de første celler
    spørgsmål: 'Hvordan begyndte livet?',
    linje: 'Fra stoffer uden liv til den første celle',
    // De ældste sikre spor af liv er ca. 3,5 milliarder år gamle (stromatolitter i Dresser-formationen, Australien, ca. 3,48
    // mia. år). Ældre spor (Grønland 3,7, Canada) er omstridte, så "mere end 3,5 milliarder" er det forsigtige tal
    om: 'For mere end 3,5 milliarder år siden levede der allerede noget på Jorden, men engang var der intet liv. Forstår vi, hvordan det gik til, ved vi også bedre, hvad vi skal lede efter på andre planeter.',
    // QT45 er slået op 13. november 2026: Gianni m.fl., Science 391:1022-1028 (12. februar 2026), læst af Fable i
    // forfatternes manuskript (PMC7618777). Wikipedia "RNA world" kalder det "a 2024 study" (fortrykket).
    dato: 'Sådan stod det i november 2026',
    ord: ['aminosyre', 'rna'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Kan man lave livets byggesten af stoffer uden liv? Det ville en ung forsker finde ud af.',
        svar: 'Ja, det kan man. Det viste Stanley Miller i 1953.',
        // Miller, Science 117:528 (15. maj 1953): gnister i CH₄, NH₃, H₂O og H₂ (Lazcano og Bada 2003). Bennu: "14 of the
        // 20 ... and all five nucleobases" og ribose (NASA 29. jan. og 2. dec. 2025), "do not show evidence for life itself".
        så: 'Miller fik aminosyrer, byggestenene til proteiner, ud af gasser og elektriske gnister, og i prøver fra asteroiden Bennu er der fundet mange af livets byggesten. Men byggesten er ikke liv, ligesom en bunke mursten ikke er et hus.',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Livet begyndte med RNA, der kunne kopiere sig selv.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Mange forskere tror det, men ingen har set det ske.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Der er gode spor, men ingen ved det.' },
          ],
          rigtigt: 1,
        },
        // Ribozymer: Nobelprisen i kemi 1989. Ribosomets kerne er RNA (Nissen m.fl. 2000, Nobelkomitéen 2009), men
        // proteinhaler hjælper også, så "kernen", ikke "ribosomet er RNA". Varme væld eller kilder på land: begyndelsen.md afsnit 8.
        så: 'RNA kan både bære en opskrift og arbejde som et værktøj, og kernen i ribosomet, cellens proteinfabrik, er af RNA. Men ingen har lavet et RNA, der klarer sig helt selv, og ingen ved, om livet begyndte ved varme kilder på havbunden eller på land.',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Ingen var der. Hvordan kan man så finde ud af det?',
        måder: [
          { tekst: 'Prøv det i et laboratorium', efter: 'Forskerne prøver at få RNA til at kopiere sig selv og små fedtbobler til at vokse og dele sig.' },
          // USGS: "Earth's oldest rocks have been recycled and destroyed". Isua er omstridt (Allwood m.fl. 2018).
          { tekst: 'Led i meget gamle sten', efter: 'Der er næsten ingen sten tilbage fra den første tid, og nogle af de ældste spor er omstridte.' },
          { tekst: 'Find liv et andet sted', efter: 'Ét eksempel mere kunne vise, om livet opstår let.' },
        ],
        // QT45: 94,1 % rigtige bogstaver, ca. 0,2 % udbytte på 72 dage, de to trin i hver sin reaktion (Fable E5).
        så: 'I 2026 viste forskere et lille RNA, QT45, der kan bygge en kopi af sig selv, men kun langsomt, med mange fejl og med forskernes hjælp. Ingen har endnu lavet liv af stoffer uden liv.',
      },
    ],
    slut: 'Livets byggesten opstår let. Hvordan de blev til noget levende, ved ingen endnu.',
    seDet: ['begyndelsen', 'Prøv det selv: Begyndelsen i Liv'],
    // G4e (19. november 2026): ingen egen scene (jeres svar på E10). Lyset står bag kortet, og efter gættet i hvert trin står
    // linjen nederst i billedet med knappen til seDet (js/gaader/scene.js). Linjerne siger kun, hvad delen Begyndelsen viser
    // (kolben, RNA'ets kopi og trappen i js/liv/begyndelsen.js), ikke "RNA'et kopierer sig selv" og ikke "bogstav for
    // bogstav" (QT45 fik byggestykker af tre bogstaver, fakta-faelder-liv.md).
    scene: {
      prøv: [
        'I Begyndelsen kan du selv sende lyn ind i Millers kolbe og se vandet skifte farve.',
        'I Begyndelsen kan du se et RNA bygge en kopi, og hvor tit det laver fejl.',
        'I Begyndelsen kan du gå op ad trappen fra byggesten til celle og se, hvor langt forskerne er nået.',
      ],
    },
    // Jorden 4,54 mia. år (USGS). Dresser-formationen ca. 3,48 mia. år, "most scientists accept" (Wikipedia). Isua:
    // Nutman 2016 og Allwood 2018. 4,54 − 3,48 = 1,06. Miller: 5 aminosyrer (Lazcano og Bada 2003), DNA-modellen
    // 25. april 1953. Luften: Parker 2011. RNA-verdenen: Gilbert 1986, idéen fra 1960'erne (Fable E5). Nobel 1989 (Cech
    // og Altman) og 2009. Poul Nissen: Nissen m.fl., Science 289 (2000). QT45: 0,941⁴⁵ = 0,065, ca. 1 af 15. Darwin:
    // brev til Hooker 1. februar 1871 ("warm little pond"). Væld: "strong dilution by seawater" (Wikipedia "Abiogenesis").
    // JCVI-syn1.0 (2010): genomet kom ind i levende celler (Fable E5).
    nørd: `
      <p><b>Hvor gammelt er livet?</b> Jorden er ca. 4,54 milliarder år gammel. De ældste spor, de fleste forskere godtager, er ca. 3,48 milliarder år gamle lag, som mikrober har bygget (stromatolitter), i Pilbara i Australien. Spor fra Isua i Grønland (ca. 3,7 milliarder år) er omstridte. Livet var der altså senest ca. 1 milliard år efter, at Jorden blev dannet, og måske meget før.</p>
      <p><b>Millers forsøg</b> kom 15. maj 1953, samme forår som DNA's dobbeltspiral. Han sendte gnister gennem metan, ammoniak, hydrogen og vanddamp i en uge og fandt selv 5 aminosyrer. Mange tror i dag, at Jordens første luft mest var CO₂ og N₂. Så virker det stadig, men det afhænger af, hvad der er i vandet.</p>
      <p><b>Bennu:</b> I prøverne fandt NASA 14 af de 20 aminosyrer, liv bruger, alle fem baser fra DNA og RNA og sukkeret ribose, men ingen tegn på liv.</p>
      <p><b>RNA-verdenen:</b> Idéen er fra 1960'erne, og Walter Gilbert gav den navnet i 1986. Thomas Cech og Sidney Altman fik Nobelprisen i kemi i 1989 for at vise, at RNA kan arbejde som et enzym. Kernen i ribosomet er RNA (Nobelprisen i kemi 2009), og danske Poul Nissen var med til at vise det i 2000.</p>
      <p><b>QT45</b> (Science, februar 2026) er 45 baser langt og virker i is ved −7 °C. Hvert bogstav bliver rigtigt i ca. 94 % af tilfældene, så kun ca. hver femtende kopi er helt uden fejl. Efter 72 dage var kun ca. 0,2 % kopieret, og de to halvdele af arbejdet sker i hver sin reaktion.</p>
      <p><b>Hvor?</b> Darwin skrev i et brev i 1871 om "en lille varm dam". I dag diskuterer forskerne især varme væld på havbunden og varme kilder på land. Et argument mod vældene er, at havvandet fortynder stofferne.</p>
      <p><b>Kunstigt liv?</b> I 2010 byggede forskere en bakteries arvemasse kemisk og satte den ind i levende celler. Det er ikke liv lavet fra bunden.</p>`,
    ærligt: '<p>"Målt eller gæt?" er forenklet. RNA-verdenen er ikke et vildt gæt: RNA kan både gemme en opskrift og arbejde, og ribosomet ligner en rest fra den tid. Men nogle forskere tror, at kemien fx i varme væld kom før RNA ("stofskiftet først"), og det er ikke afgjort.</p>',
  },
  // G3 (13. november 2026). Kilderne står i docs/fakta-gaader.md afsnit 5.
  {
    id: 'moerktstof',
    navn: 'Mørkt stof', // det korte navn under lyset på skinnen
    størrelse: 21, // galakser: Mælkevejen er ca. 10²¹ m bred
    spørgsmål: 'Hvad er mørkt stof?',
    linje: 'Noget usynligt trækker i galakserne',
    // Mælkevejen har ca. 100-400 milliarder stjerner. "Ikke passer med det, vi kan se" siger ikke, om svaret er usynligt stof
    // eller en anden tyngdekraft (de to gæt i trin 1)
    om: 'En galakse som Mælkevejen er et kæmpe hjul af milliarder af stjerner, der drejer rundt. Men den drejer på en måde, der ikke passer med det, vi kan se, og det er et af de største mysterier i rummet.',
    // Datoerne er slået op 13. november 2026: LZ's hændelse (arXiv:2609.02823, 2. september 2026; XENONnT og PandaX-4T
    // har ikke meldt noget om den på arXiv), Euclid DR1-Foundation (ESA 12. november 2026) og DR1 (midt 2027, ESA)
    dato: 'Sådan stod det i november 2026',
    ord: ['moerktstof'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Galakserne drejer så hurtigt, at de burde flyve fra hinanden.',
        gør: 'Prøv kontakten, og tryk så Næste ›.',
        // MOND (Milgrom 1983): "a few dozens of scientists ... several thousand" (Hossenfelder og McGaugh 2018)
        svar: 'Næsten alle forskere tror, at noget usynligt holder på dem. Et lille mindretal tror, at tyngdekraften er anderledes langt ude, men så er andre målinger svære at forklare.',
        // Planck 2018: Ω_c h² = 0,120 og Ω_b h² = 0,0224, altså 5,4 gange så meget. Bullet-hoben: Clowe m.fl. 2006.
        så: 'Der er ca. fem gange så meget usynligt stof som almindeligt stof, og det kaldes mørkt stof. Man kan se, hvor det er, fordi dets tyngdekraft bøjer lyset fra galakser bagved.',
        hvorfor: 'moerktAnti',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Mørkt stof er lavet af en ukendt slags partikel.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Det er det bedste bud, men ingen har fanget sådan en partikel.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Det er det bedste bud, men ingen har fanget sådan en partikel.' },
          ],
          rigtigt: 1,
        },
        // LZ: "one event ... 248 ± 23 (stat) ± 23 (sys) keV", "global significance of 2.6σ" (arXiv:2609.02823)
        så: 'Store detektorer dybt under jorden venter på, at en partikel af mørkt stof rammer dem. I september 2026 så detektoren LZ én hændelse, der måske kunne være det, men det er langt fra nok til at kalde det et fund.',
        hvorfor: 'opdaget',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Mørkt stof er usynligt. Hvordan kan man så undersøge det?',
        måder: [
          // LZ (South Dakota), XENONnT (Gran Sasso, Italien) og PandaX-4T (Jinping, Kina)
          { tekst: 'Fang en partikel', efter: 'Detektorer i USA, Italien og Kina leder dybt under jorden, hvor de er skærmet mod stråling fra rummet.' },
          { tekst: 'Tegn et kort over det', efter: 'Det gør rumteleskopet Euclid ved at måle, hvordan lyset fra galakser bliver bøjet.' },
          // Wikipedia "Dark matter": LHC har ikke fundet supersymmetriske partikler, "cast doubt on the simplest WIMP hypothesis"
          { tekst: 'Lav det selv', efter: 'Partikelacceleratoren LHC på CERN leder efter nye partikler, der forsvinder uden spor, men har ikke fundet nogen.' },
        ],
        // ESA 12. november 2026: "Over 900 million galaxies", og DR1 "to come in mid-2027 ... observations of weak lensing"
        så: 'Rumteleskopet Euclid sendte den 12. november 2026 sit første store datasæt med over 900 millioner galakser. De målinger, der skal tegne kortet over det mørke stof, kommer efter planen i 2027.',
      },
    ],
    slut: 'Mørkt stof trækker i galakserne, men ingen ved, hvad det er.',
    ven: 'Der er ca. fem gange så meget usynligt stof som almindeligt stof, og ingen ved, hvad det er.',
    nyt: null,
    løst: null,
    seDet: ['kosmos:rumtid', 'Se det selv: Kosmos, Rumtid'],
    // Zwicky 1933 og Rubin og Ford 1970 (Wikipedia "Dark matter"). Clowe m.fl. 2006 (arXiv:astro-ph/0608407): "An 8-sigma
    // significance spatial offset". Planck 2013: 4,9, 26,8 og 68,3 %. 0,120 / (0,120 + 0,0224) = 84 %. LZ: 7 tons xenon
    // ca. 1.500 m nede (Wikipedia "LZ experiment"), solneutrinoer 4,5σ (arXiv:2512.08065). Euclid: sendt op 1. juli 2023,
    // ca. en tredjedel af himlen, DR1-Foundation: "Around 15 000 strong gravitational lensing candidates", ca. 14 % af
    // området (ESA). Nobelprisen 2011: Perlmutter, Schmidt og Riess (nobelprize.org).
    nørd: `
      <p><b>Opdaget to gange:</b> Fritz Zwicky målte i 1933, at galakserne i hoben Coma bevæger sig for hurtigt til, at det synlige stof kan holde på dem. Vera Rubin og Kent Ford målte fra 1970, at stjernerne yderst i galakser kredser lige så hurtigt som dem tættere på midten.</p>
      <p><b>Bullet-hoben:</b> Her er to hobe af galakser stødt sammen. Den varme gas, der vejer mest af det almindelige stof, er bremset op i midten, men det meste af massen er fortsat videre. Det er målt med 8 sigma (Clowe m.fl. 2006), og det er svært at forklare med en ændret tyngdelov.</p>
      <p><b>Hvor meget:</b> Ca. 5 % af universet er almindeligt stof, ca. 27 % mørkt stof og ca. 68 % mørk energi. Mørkt stof er altså ca. 84 % af alt stof. Mørk energi er noget helt andet: Den får universet til at udvide sig hurtigere, og det gav Nobelprisen i 2011 til Saul Perlmutter, Brian Schmidt og Adam Riess. <button class="link-knap" data-gaa="gaader:moerkenergi">Gåden om mørk energi ›</button></p>
      <p><b>Forslagene:</b> en tung, ukendt partikel (WIMP), en meget let partikel (axion), som forsøget ADMX lytter efter, eller små sorte huller fra Big Bang. Ingen er fundet.</p>
      <p><b>LZ</b> er 7 tons flydende xenon ca. 1,5 km nede i en gammel guldmine i South Dakota. Den er så følsom, at den har målt neutrinoer fra Solen. Hændelsen fra 2026 havde 248 keV og er 2,6 sigma (se "Hvornår er noget opdaget?"). Mange teoriartikler har allerede foreslået, hvad den kan være.</p>
      <p><b>Euclid</b> blev sendt op 1. juli 2023 og skal kortlægge ca. en tredjedel af himlen. Det første store datasæt dækker ca. 14 % af det og har ca. 15.000 mulige steder, hvor en galakse bøjer lyset fra en anden bagved, så den ses som buer eller en ring. Det er flere end alle tidligere fundet tilsammen.</p>`,
    ærligt: '<p>"Mørkt" er et dårligt navn: Det er ikke sort, men usynligt. Det sender intet lys ud og kaster ingen skygge. Og at der er ekstra tyngdekraft, er målt mange gange, men at den kommer fra en slags partikler, er et gæt, som næsten alle forskere deler. Et lille mindretal mener, at det er tyngdeloven, der skal ændres.</p>',
    // Scenen i 3D (G4d, js/gaader/moerktstof.js). Galaksen: flad rotationskurve (Rubin og Ford 1970). Uden ekstra masse
    // er de yderste stjerner hurtigere end flugthastigheden fra det synlige stof (Mælkevejens stjerner: 4,6-6,4 · 10¹⁰
    // solmasser, Wikipedia "Milky Way". Med ca. 6 · 10¹⁰ er flugtfarten √(2GM/r) ca. 160 km/s 20 kpc ude, mens stjernerne
    // kredser med ca. 230 km/s). Mælkevejen har
    // 100-400 milliarder stjerner og drejer én gang på ca. 225 millioner år (Wikipedia "Milky Way", "Galactic year").
    // Buerne: linseligningen for en punktmasse, β = θ − θE²/θ (Wikipedia "Gravitational lens"). LZ: ca. 1.500 m under
    // SURF i den gamle Homestake-guldmine, 7 tons flydende xenon (Wikipedia "LZ experiment" og "Sanford Underground Research
    // Facility"). Første måling fra december 2021, derfor "i flere år". Én hændelse, 248 ± 23 ± 23 keV, global 2,6σ
    // (arXiv:2609.02823, 2. september 2026). 5σ er grænsen for et fund i partikelfysik. Euclid: kortet i 2027 (kortets
    // trin 3, ESA). Kontakten hedder "Kun det synlige trækker", ikke "Uden mørkt stof", så scenen ikke giver svaret,
    // før man har gættet (stilguiden A6), og så de to bud i gættet begge står åbne.
    scene: {
      start: 'Galaksen drejer. Stjernerne yderst kredser lige så hurtigt som dem tættere på midten.',
      kunSynligt: 'Nu trækker kun det stof, man kan se. Så er de yderste stjerner for hurtige, og de flyver væk.',
      igen: 'Men rigtige galakser holder sammen. Hvad holder på stjernerne?',
      kontakt: 'Kun det synlige trækker',
      bøj: 'Træk i mørket. Noget usynligt bøjer lyset fra galakserne bagved.',
      bøjet: 'Du kan ikke se det. Du kan se, hvad det gør.',
      knapGalakse: 'Galaksen',
      knapBuer: 'Lysbøjningen',
      lz: 'LZ venter ca. 1,5 km nede i en gammel guldmine, hvor den er skærmet mod stråling fra rummet.',
      lzVent: 'Den har ventet i flere år på, at en partikel af mørkt stof rammer den.',
      glimt: 'I 2026 meldte LZ om ét glimt, hvor man næsten ikke ventede nogen. Kom det fra mørkt stof? Ingen ved det.',
      sigma: 'Glimtet er 2,6 sigma. Et fund kræver 5 sigma. Det er ikke nok.',
      euclid: 'Ud fra buerne kan man regne ud, hvor det mørke stof er. Euclid skal efter planen give det store kort i 2027.',
      kort: 'Det stiplede er et bud på, hvor det mørke stof er. Hvor intet er tegnet, ved ingen det endnu.',
      navne: {
        dybde: 'ca. 1,5 km', tank: '7 tons flydende xenon', overflade: 'overfladen', ur: 'venter', glimt: 'ét glimt (2026)',
        partikel: 'en ukendt partikel? (et bud)', sigma: '2,6 sigma', fem: '5 sigma: et fund', euclid: 'Euclid: kortet efter planen i 2027',
      },
      ærligt: `<p>Galaksen i animationen er tegnet med ca. 2.000 prikker (1.100 på tablet og telefon). En rigtig galakse som Mælkevejen har 100-400 milliarder stjerner, og Solen kredser én gang om midten på ca. 225 millioner år, ikke på under et minut. Med kontakten beholder stjernerne farten, men kun det synlige stof trækker. Sådan kunne en galakse ikke være blevet dannet, men regnestykket viser, hvorfor forskerne mangler noget.</p>
        <p>Buerne er regnet med Einsteins formel for lys, der bøjer om én klump. Klumpen bøjer meget mere, end en rigtig klump på den størrelse ville gøre. Rigtige buer og ringe laves af tunge galakser eller hele hobe af galakser, og de fleste galakser bliver kun en lille smule skæve. Euclids kort over det mørke stof bygger mest på de små skævheder i hundreder af millioner af galakser.</p>
        <p>Skakten og tanken er ikke tegnet i samme skala, og uret går meget hurtigere end i virkeligheden. Partiklen er stiplet, fordi ingen ved, om den findes. Kortet til sidst er et eksempel, ikke Euclids rigtige kort. ${STREG_FORKLARING}</p>`,
    },
  },
  // Planet 9 (20. november 2026, efter Solsystemets overblik, docs/plan-gaader-3d.md). Kilderne står i
  // docs/fakta-gaader.md ("Planet 9"): Batygin og Brown 2016 (AJ 151:22, arXiv:1601.05438: seks baner, 0,007 %, "mass
  // greater than ~10 Earth masses", perihelium 180° modsat), Brown og Batygin 2021 (AJ 162:219, arXiv:2108.09868: 6,2
  // jordmasser, 380 AU, 99,6 %), Siraj, Chyba og Tremaine 2025 (ApJ 978:139, arXiv:2410.18170: ca. 3 sigma, 4,4 ± 1,1
  // jordmasser, 290 ± 30 AU, perihelium 200 ± 50 AU), OSSOS og DES 2020 ("no evidence for clustering", Wikipedia),
  // 2017 OF201 (Cheng m.fl. maj 2025, arXiv:2505.15806), 2023 KQ14 (2025, Wikipedia) og Rubins LSST (begyndte 30. juni
  // 2026, Wikipedia og nyheder 1. juli 2026). Banerne: js/data/planet9.js (JPL 20. november 2026).
  {
    id: 'planet9',
    navn: 'Planet 9', // det korte navn under lyset på skinnen
    størrelse: 7.5, // en planet: et bud er 2-4 gange Jordens bredde, ca. 3-5 · 10⁷ m (Liv andre steder er 7)
    spørgsmål: 'Er der en planet mere i Solsystemet?',
    linje: 'Noget trækker måske i de fjerneste småkloder',
    // Le Verrier regnede ud fra Uranus' bane, hvor en ukendt planet måtte stå, og Galle fandt Neptun 23. september 1846,
    // under 1° fra stedet (NASA "175 years ago, astronomers discover Neptune"). Ingen hentydning til svaret på trin 1
    om: 'Neptun blev fundet i 1846 på en snedig måde: Noget trak i Uranus\' bane, og forskerne regnede ud, hvor de skulle kigge. Kan det ske igen?',
    dato: 'Sådan stod det i november 2026',
    ord: ['dvaergplanet', 'kuiperbaelte'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Nogle forskere tror, at der er en ukendt planet langt ude.',
        gør: 'Se banerne i billedet, og tryk så Næste ›.',
        svar: 'Den kaldes Planet 9 og er ikke Pluto. Pluto var nummer ni indtil 2006, men nu er den en dværgplanet.',
        så: 'Ingen har set en niende planet. Men i 2016 viste Konstantin Batygin og Mike Brown, at banerne for seks fjerne småkloder peger samme vej, og at en ukendt planet kunne holde dem sådan.',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Banerne peger samme vej, fordi en planet trækker i dem.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Banerne er målt, men ikke hvad der lægger dem sådan.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Det er et bud, og ikke alle forskere tror på det.' },
          ],
          rigtigt: 1,
        },
        hvorfor: 'opdaget', // Siraj m.fl. 2025: mønstret er ca. 3 sigma, altså »tegn på«
        så: 'Banerne er målt, men om mønstret er ægte, er forskerne uenige om. Nogle mener, at det kun ser sådan ud, fordi man har ledt mest i nogle dele af himlen, og småkloden 2017 OF201 (meldt i 2025) peger en helt anden vej.',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan forskerne finde ud af, om planeten er der?',
        måder: [
          { tekst: 'Lede efter den med et stort teleskop', efter: 'Den er så langt fra Solen, at den er meget svag, så det kræver et kæmpe teleskop.' },
          { tekst: 'Finde mange flere fjerne småkloder', efter: 'Jo flere baner man kender, jo bedre kan man se, om mønstret er ægte.' },
          // Voyager 1: ca. 25,9 milliarder km 18. november 2026 (drejebog-overblik.md nr. 18) = ca. 173 AU, opsendt 1977
          { tekst: 'Sende en rumsonde derud', efter: 'Det ville tage alt for lang tid. Voyager 1 har fløjet i 49 år og er kun ca. 170 gange så langt ude som Jorden.' },
        ],
        hvorfor: 'opdaget',
        så: 'Rubin-observatoriet i Chile begyndte 30. juni 2026 at fotografere himlen igen og igen i ti år. Det kan finde planeten, hvis den er der, eller så mange nye småkloder, at man kan se, om mønstret er ægte.',
      },
    ],
    slut: 'Ingen har set Planet 9. Banerne for de fjerneste småkloder er målt, men om en planet trækker i dem, er stadig et gæt.',
    ven: 'Måske er der en planet mere langt ude bag Neptun, men ingen har set den, og et nyt teleskop i Chile kan måske afgøre det.',
    nyt: null,
    løst: null,
    seDet: ['solsystem:yderst:yderst', 'Se det selv: Yderst ude'],
    nørd: `
      <p><b>Navnet:</b> Batygin og Brown kaldte den Planet Nine (Planet 9) i 2016, for siden Pluto blev en dværgplanet, er der otte planeter, og den nye ville blive nummer ni. Nogle forskere vil hellere sige Planet X, og hvis den bliver fundet, får den et rigtigt navn. "Planet X" bruges også om andet: Percival Lowell ledte fra 1906 efter en Planet X bag Neptun, og i 1930 fandt Clyde Tombaugh Pluto i stedet, som var alt for lille. På nettet bruges navnet også om en opdigtet planet, der skulle ramme Jorden. Planet 9 er ikke den: Hvis den findes, kommer den aldrig nærmere Solen end ca. 200 gange Jordens afstand.</p>
      <p><b>"Peger samme vej":</b> Hver småklode går i en lang ellipse og kommer tættest på Solen i én retning. For de seks fra 2016 lå den retning i samme side af Solen, og banerne hældte omtrent samme vej. Batygin og Brown regnede ud, at det kun ville ske ved et tilfælde i 0,007 % af tilfældene, og at en planet på over ca. 10 gange Jordens masse kunne holde banerne sådan, med sin egen bane drejet den modsatte vej.</p>
      <p><b>Buddene har ændret sig:</b> I 2021 regnede Brown og Batygin med flere småkloder og fik ca. 6 jordmasser og ca. 380 gange Jordens afstand fra Solen. I 2025 fandt et andet hold (Amir Siraj, Christopher Chyba og Scott Tremaine) mønstret med ca. 3 sigma (»tegn på«, ikke »opdaget«) og fik en mindre og nærmere planet: ca. 4-5 jordmasser og ca. 290 gange Jordens afstand. De to bud er ikke den samme planet.</p>
      <p><b>De, der tvivler:</b> Man kan kun se de fjerne småkloder, når de er tæt på Solen, og nogle dele af himlen er der ledt meget mere i end andre. To store undersøgelser, OSSOS og Dark Energy Survey, regnede med, hvor de selv havde ledt, og fandt i 2020 ingen tegn på, at banerne peger samme vej. Småkloden 2017 OF201 (ca. 700 km, meldt i maj 2025) og 2023 KQ14 (meldt i 2025) peger en anden vej end de andre.</p>
      <p><b>Rubin:</b> Observatoriets teleskop er 8,4 m bredt, og det har verdens største digitale kamera til astronomi. Det fotograferer hele den himmel, det kan se, med få nætters mellemrum. Siraj og hans kolleger regnede ud, at deres planet sandsynligvis står i en del af himlen, Rubin måler, og at den er lys nok til at blive set.</p>`,
    ærligt: '<p>Mønstret i de seks baner er målt. At det skyldes en planet, er et bud, og mange forskere tvivler. Måske finder Rubin planeten, og måske viser de nye småkloder, at der ikke var noget mønster.</p><p>Planet 9 er ikke "den niende efter Pluto". Pluto er en dværgplanet, og Planet 9 er en mulig planet, som ingen har set.</p>',
    // Scenen i 3D (js/gaader/planet9.js). Banerne: js/data/planet9.js (JPL's Small-Body Database 20. november 2026, a >
    // 250 AU, q > 30 AU, målt over mindst et år). Neptun: 30 AU. Planet 9's stiplede bane: a = 290 AU, e = 0,29 (Siraj
    // m.fl. 2025), perihelium drejet 180° fra de seks (Batygin og Brown 2016). Rubin: 10 år fra 30. juni 2026.
    scene: {
      start: 'Den lille ring i midten er Neptuns bane. Langt længere ude går seks fjerne småkloder rundt om Solen.',
      samme: 'Se, hvor de kommer tættest på Solen: Alle seks gør det i samme side.',
      efter: 'Den stiplede klode er et bud på en planet, ingen har set: ca. 4-5 gange Jordens masse og ca. 290 gange så langt fra Solen (skøn fra 2025).',
      flere: 'Siden 2016 er der fundet mange flere. Her er alle dem med en godt målt bane. Peger de stadig samme vej?',
      flereSvar: 'Banerne er målt. At en planet trækker i dem, er et bud. Andre mener, at mønstret skyldes, hvor man har ledt.',
      rubin: 'Rubin-observatoriet i Chile fotograferer himlen igen og igen i ti år. Hver ny fjern småklode giver en bane mere at regne med.',
      navne: {
        solen: 'Solen', neptun: 'Neptuns bane', seks: 'de seks fra 2016', planet: 'Planet 9 (et bud)', of201: '2017 OF201',
        trækker: 'en planet trækker', ledt: 'det er der, man har ledt', rubin: 'Rubin-observatoriet i Chile: 2026-2036',
      },
      ærligt: `<p>Banerne er de rigtige fra JPL (20. november 2026), set lige oppefra, så man ikke ser, hvor meget de hælder. Med en godt målt bane menes her en, der er målt over mindst et år. Tiden er spolet frem: Ét sekund er ca. 200 år, og prikkerne starter, hvor småkloderne er nu. Næsten alle er tæt på Solen, for det er kun dér, man kan se dem.</p>
        <p>Planet 9's bane er et bud: størrelsen fra skønnet i 2025 og drejet modsat de seks, som Batygin og Brown foreslog i 2016. Hvor på banen den skulle være, ved ingen, så kloden er tegnet ved det fjerneste punkt, hvor en planet går langsomst og er længst tid. Kloden er tegnet alt for stor. Felterne på himlen til sidst er en tegning af, hvordan Rubin tager billeder, ikke de rigtige felter. ${STREG_FORKLARING}</p>`,
    },
  },
  // Kvantefysik PR 3 (20. november 2026, drejebog-kvantefysik.md afsnit 5 og jeres svar 4): ingen egen scene. Lyset står
  // bag kortet, og efter gættet står linjen og knappen til bænken ("Større …") nederst i billedet, som Livets begyndelse.
  // Kilderne står i docs/fakta-kvantefysik.md afsnit 1 og 6 og docs/fakta-kvantefysik/faktatjek-stoerre.md.
  {
    id: 'kvante',
    navn: 'Kvanteverdenen', // det korte navn under lyset på skinnen
    størrelse: -8.5, // grænsen i dag: klumperne er ca. 8 nm (10⁻⁸ m). Står før Livets begyndelse (-8)
    spørgsmål: 'Hvor stopper kvanteverdenen?',
    linje: 'Små ting kan opføre sig som bølger. Hvad med større ting?',
    // Kun elektroner, for trin 1 spørger, om molekyler også giver striber. "Ingen har set en bold gøre det" er sandt (trin 2:
    // det er et gæt, at en fodbold aldrig kan, se ærligt)
    om: 'Kvanteverdenen er det allermindste, fx elektroner. Dér kan ting opføre sig som bølger og lave striber, noget ingen har set en bold gøre. Gælder de mærkelige regler for alt, også for dig, eller stopper de et sted?',
    // Rekorden er slået op 20. november 2026: Pedalino m.fl., Nature 649, 866-870, online 21. januar 2026 (PubMed),
    // arXiv:2507.21211 ("more than 7'000 atoms at masses greater than 170'000 dalton", ca. 8 nm, ca. 160 m/s)
    dato: 'Sådan stod det i november 2026',
    ord: ['interferens', 'kvantefysik'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Elektroner kan give striber. Men kan noget så stort som et molekyle også?',
        så: 'Elektroner, atomer og molekyler giver striber. I januar 2026 satte forskere i Wien rekorden med klumper af natrium med over 7.000 atomer, ca. 8 nanometer store.',
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Store ting som en fodbold kan aldrig give striber.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Ingen har målt en grænse. Det er et åbent spørgsmål.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Ingen ved, om der er en grænse.' },
          ],
          rigtigt: 1,
        },
        // λ = h/(m·v) for 0,43 kg og 30 m/s: 5 · 10⁻³⁵ m (fakta afsnit 1). Luft og lys "måler" vejen (dekohærens, afsnit 6).
        så: 'En fodbolds bølge er alt for lille til at give striber, man kan se, og luft og lys røber hele tiden dens vej. Men ingen ved, om kvantefysikken holder op et sted, eller om den i princippet gælder for alt.',
        hvorfor: 'kvanteKigger',
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan man finde ud af, om der er en grænse?',
        måder: [
          { tekst: 'Prøv med større og større ting', efter: 'Det gør forskerne, og hver ny rekord flytter grænsen.' },
          // Kvantefysikken fik sin form i 1925-26, så fysikerne har været uenige i ca. 100 år (fakta afsnit 6)
          { tekst: 'Tænk sig frem til det', efter: 'Fysikerne har tænkt over det i ca. 100 år og er stadig uenige. Det må afgøres med forsøg.' },
          { tekst: 'Test teorier om en grænse', efter: 'Nogle teorier siger, at bølgen falder sammen af sig selv i store ting, og dem kan man teste.' },
        ],
        // Pedalino m.fl. 2026: "the most stringent exclusion limit for generic macrorealistic modifications of the
        // Schrödinger equation to date". Donadi m.fl., Nature Physics 2020 (bind 17, 2021): Penroses enkleste udgave udelukket.
        så: 'Forskerne prøver med tungere og tungere ting og tester teorierne, der siger, at der er en grænse. Indtil videre har kvantefysikken passet hver gang.',
      },
    ],
    slut: 'Alt, der er prøvet, op til klumper med over 7.000 atomer, følger kvantefysikken. Om den stopper et sted, ved ingen endnu.',
    seDet: ['kvante:stor', 'Se det selv: Større … på bænken'],
    ven: 'Selv klumper med over 7.000 atomer opfører sig som bølger, og ingen ved, hvor det stopper.',
    // Ingen egen scene (som Livets begyndelse, G4e): én linje pr. trin efter gættet og knappen til seDet
    scene: {
      // Står under billedet, før man gætter, så kortet kan forstås uden bænken i Kvantefysik (jeres svar 21. november 2026:
      // "Jeg aner ikke, hvad der menes med striber"). Bølgen går gennem begge sprækker, elektronen findes ét sted (fakta-faelder.md).
      // (4. december 2026: Hvorfor det er bølger, står nu i kortets om, så linjen her siger kun, hvad billedet viser)
      start: 'Her skyder man elektroner mod to smalle sprækker, og de lander i mange striber, ikke i to bunker.',
      prøv: [
        'På bænken i Kvantefysik kan du skyde med et molekyle med 2.000 atomer og en klump med over 7.000.',
        'På bænken i Kvantefysik kan du skyde med en fodbold og se, hvad der sker.',
        'På bænken i Kvantefysik kan du tænde måleren og se striberne forsvinde.',
      ],
    },
    // Fein m.fl., Nature Physics 15, 1242 (2019): op til 2.000 atomer, over 25.000 Da, et 2 m langt Talbot-Lau-
    // interferometer i Wien. Klumperne: 10-22 fm, 8 nm / 22 fm = 3,6 · 10⁵. Fortolkningerne: SEP og Wikipedia (fakta
    // afsnit 6), "giver de samme tal" er lærebogsviden. Schrödinger 1935: "quite ridiculous case".
    nørd: `
      <p><b>Rekorderne:</b> Molekyler med ca. 2.000 atomer i 2019 og klumper af natrium med over 7.000 atomer i januar 2026, begge i Wien. De store forsøg bruger gitre, der virker som mange sprækker side om side (for klumperne gitre af laserlys), ikke to sprækker.</p>
      <p><b>Klumpernes bølge</b> var kun 10-22 femtometer, på størrelse med en atomkerne, mens selve klumpen er ca. 8 nanometer. Den er altså flere hundredtusinde gange større end sin egen bølge.</p>
      <p><b>Hvad er bølgen egentlig?</b> Her er fysikerne uenige. De tre kendteste bud giver præcis de samme tal i alle forsøg, der er lavet, så et forsøg kan ikke vælge mellem dem:</p>
      <p><b>København</b> (Bohr og Heisenberg): Bølgen er vores bedste viden om, hvad en måling vil give.</p>
      <p><b>Mange verdener</b> (Everett, 1957): Bølgen er virkelig, og alle udfald sker, hvert i sin gren.</p>
      <p><b>Pilotbølgen</b> (de Broglie og Bohm): Partiklen går gennem én sprække, og bølgen går gennem begge og styrer den.</p>
      <p><b>Kollaps-teorierne</b> er noget andet: De siger, at bølgen falder sammen af sig selv, når tingene bliver store nok, og det kan testes. Den enkleste udgave af Roger Penroses idé blev udelukket i 2020 af et forsøg dybt under et bjerg i Italien.</p>
      <p><b>Schrödingers kat</b>, der skulle være både levende og død, fandt Erwin Schrödinger på i 1935 som en indvending. Han kaldte det selv et latterligt tilfælde og ville vise, at noget var galt.</p>
      <p><b>Og tyngdekraften?</b> Ingen ved, om den følger de samme regler. <button class="link-knap" data-gaa="gaader:tyngdekraft">Gåden: Hvordan virker tyngdekraften i det allermindste? ›</button></p>`,
    ærligt: '<p>"Målt eller gæt?" er forenklet. At ingen kan se striber med en fodbold, er næsten sikkert: Bølgen er alt for lille, og luft og lys røber vejen. Det åbne spørgsmål er, om kvantefysikken i princippet gælder for alt.</p>',
  },
  // Gåde 6 (22. december 2026, jeres svar 14. november 2026: navnet, og 119 som krog). Kilderne og drejebogen står i
  // docs/fakta-gaader-grundstof119.md (numrene i kommentarerne er rækkerne dér). Slå "Tjek igen" op, før en tekst ændres.
  {
    id: 'grundstof119',
    navn: 'Grundstof 119', // det korte navn under lyset på skinnen
    størrelse: -14, // en tung kerne er ca. 1,6 · 10⁻¹⁴ m bred
    spørgsmål: 'Hvor stopper det periodiske system?',
    linje: 'Nummer 118 er lavet. Kan man lave nummer 119?',
    om: 'Alt omkring dig er lavet af grundstoffer. De fleste findes i naturen, men de tungeste har forskere selv lavet. Er der plads til flere i det periodiske system?',
    dato: 'Sådan stod det i december 2026',
    ord: ['halveringstid'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'De tungeste grundstoffer laver man ved at skyde to atomkerner sammen.',
        gør: 'Tryk »Skyd« i billedet, til det lykkes.',
        svar: 'Sådan blev nummer 118, oganesson, lavet i 2002. Halveringstiden er ca. 0,7 millisekunder: Så er halvdelen af atomerne væk.', // nr. 2-3
        så: 'Alle protoner har plus-ladning og skubber til hinanden. Jo flere der er i kernen, jo sværere er det at holde sammen på den, og 118 er det højeste nummer, nogen har lavet.', // nr. 1 og 5
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Længere ude er der en ø af tunge kerner, der lever længere.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Nej. Ingen har nået øen endnu.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Den er regnet ud, men ingen har nået den endnu.' },
          ],
          rigtigt: 1,
        },
        så: 'Øen skulle ligge ved ca. 184 neutroner, og de tungeste kerner, man har lavet, mangler mindst 7. De fleste gætter på, at kernerne dér lever i minutter eller dage, men ingen ved det.', // nr. 13, 14 og 16
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan forskerne finde ud af, hvor det stopper?',
        måder: [
          { tekst: 'Skyd nummer 119 sammen', efter: 'Japan begyndte i 2018 og Rusland i 2026. Vi har ikke hørt om et atom endnu (22. december 2026).' }, // nr. 9
          { tekst: 'Lav kerner med flere neutroner', efter: 'Så kommer man tættere på øen. Men de kerner, man kan skyde med, har for få neutroner.' }, // nr. 16
          { tekst: 'Regn på det', efter: 'Forskere har regnet på atomer helt op til nummer 172, men ingen ved, om deres kerner kan findes.' }, // nr. 19
        ],
        så: 'I USA leder forskere i Berkeley efter nummer 120, og de begyndte i 2025. Lykkes det for nogen, får det periodiske system en helt ny række.', // nr. 11
      },
    ],
    slut: 'Nummer 118 er lavet. Om 119 kan laves, og hvor det periodiske system stopper, ved ingen.',
    ven: 'Forskere prøver lige nu at lave grundstof nummer 119, og ingen ved, hvor det periodiske system stopper.',
    nyt: null,
    løst: null,
    seDet: ['system:118', 'Se det selv: Det periodiske system'],
    nørd: `
      <p><b>Sådan blev 118 lavet:</b> I Dubna i Rusland skød forskere derfra og fra Livermore i USA calcium-48 mod californium-249. Calcium har 20 protoner og californium 98, og 20 + 98 = 118. De to kerner har 297 partikler tilsammen. Tre neutroner ryger ud, og tilbage er oganesson-294. Det blev godkendt i december 2015, og det er stadig den eneste slags oganesson, nogen har lavet.</p>
      <p><b>Kæden:</b> Oganesson sender en alfapartikel ud (2 protoner og 2 neutroner) og bliver til livermorium, nummer 116. Efter ca. 10 millisekunder bliver det til flerovium, nummer 114, og efter ca. 0,16 sekunder til copernicium, nummer 112, som deler sig i to efter ca. 2 millisekunder. Tiderne er halveringstider, så hver kerne lever lidt længere eller kortere. Flerovium-286 kan også dele sig i stedet for at sende en alfapartikel ud. Det er kæden, der viser forskerne, hvad de har lavet.</p>
      <p><b>Næsten alle skud rammer forbi:</b> I 2024 fortalte Berkeley, at de skød titanium mod plutonium i 22 dage og fik to atomer af nummer 116. Med ca. 6 billioner kerner i sekundet er det ca. 6 milliarder milliarder skud pr. atom. Kernerne fløj med ca. en tiendedel af lysets fart.</p>
      <p><b>Hvornår tæller det?</b> Et nyt grundstof tæller, når kernen lever i mindst en hundrede-billiontedel af et sekund. Det er ca. den tid, det tager at få elektroner om sig.</p>
      <p><b>Er 137 det sidste?</b> Nej, det kom fra en for enkel udregning. Bedre udregninger når til omkring 170, og heller ikke dér ved man, om det stopper. Det svære er nok kernerne, ikke elektronerne.</p>
      <p><b>Er oganesson en ædelgas?</b> Det står i samme søjle som helium og neon, men udregninger siger, at det nok er et fast stof ved stuetemperatur. Ingen har haft nok af det til at se efter.</p>`,
    ærligt: '<p>Øen er ikke et vildt gæt. Målinger viser, at de tungeste kerner lever længere, jo flere neutroner de har, men ingen kerne på øen er set. Man har kun lavet få atomer af oganesson, så halveringstiden er usikker.</p><p>Det, der står om nummer 119, bygger på det, vi kunne finde 22. december 2026. Forskerne i Rusland holdt et møde om resultaterne af deres første forsøg i oktober 2026, men vi har ikke kunnet læse, hvad de fandt. Finder nogen et atom, skal andre forskere også godkende det, før det tæller.</p>',
    // Scenen i 3D (js/gaader/grundstof119.js). Kæden og tallene: nr. 3-4, 7-8, 13 og 16 i faktafilen. "Under et sekund": 0,7 ms,
    // 10 ms, 0,16 s og 1,9 ms lagt sammen er ca. 0,17 s
    scene: {
      start: 'En calciumkerne med 20 protoner skal ramme en californiumkerne med 98. 20 + 98 = 118.',
      forbi: 'Forbi! Kernerne er så små, at næsten alle skud rammer ved siden af.',
      preller: 'De rørte hinanden, men plus skubber til plus, og de prellede af.',
      smelter: 'De smeltede sammen! Tre neutroner ryger ud.',
      kæde: [
        'Nummer 118: oganesson. Kernen er alt for stor og kan ikke holde sammen ret længe.',
        'En alfapartikel med 2 protoner fløj ud, så nu er det nummer 116, livermorium.',
        'Én til. Nu er det nummer 114, flerovium.',
        'Og én til. Nu er det nummer 112, copernicium.',
      ],
      deler: 'Til sidst deler kernen sig i to. I virkeligheden er det hele forbi på under et sekund.',
      kort: 'Hver firkant er en slags atomkerne. De blå er stabile eller næsten stabile. De røde er 118 og kernerne, den bliver til.',
      kortSvar: 'Dét er målt, der har farve. Øen er et bud: ca. 7 neutroner længere ude end den tungeste kerne, nogen har lavet.',
      maskine: 'Et magnetfelt bøjer kernerne rundt, og de får fart på for hver omgang. Til sidst rammer de en tynd plade.',
      skyd: 'Skyd',
      igen: 'Skyd igen',
      byg: 'Byg nummer 118 i Værkstedet',
      navne: {
        ca: 'calcium-48', caP: '20 protoner', cf: 'californium-249', cfP: '98 protoner',
        kerner: [[118, 'oganesson'], [116, 'livermorium'], [114, 'flerovium'], [112, 'copernicium']],
        alfa: 'alfapartikel', neutroner: '3 neutroner', delt: 'to mindre kerner', to: 'delt',
        protoner: 'protoner (nummeret)', neutronAkse: 'neutroner', stabile: 'stabile kerner', nr118: 'nummer 118',
        lavet: 'flest til nu: 177', ø184: 'øen: ca. 184', øen: 'øen (et bud)', nr119: '119?', cyklotron: 'cyklotron', plade: 'tynd plade',
      },
      ærligt: `<p>I scenen lykkes hvert tredje skud. I virkeligheden kræver det milliarder af milliarder. Kerner, der rører hinanden, preller sjældent bare af: Tit hænger de sammen et øjeblik og deler sig igen. Oganesson lever flere sekunder i scenen i stedet for under et millisekund, og kædens trin er ikke lige lange i virkeligheden.</p>
        <p>Kerner er ikke hårde kugler, og protoner og neutroner har ingen farve. Elektronerne er ikke tegnet. På kortet mangler de tusindvis af ustabile kerner, man også har målt. Maskinen er tegnet meget enkelt: En rigtig cyklotron har mange flere omgange. ${STREG_FORKLARING}</p>`,
    },
  },
  // Mørk energi (23. december 2026). Tallene i kommentarerne er rækkerne i docs/fakta-gaader-moerk-energi.md, og teksterne
  // kommer fra docs/drejebog-gaade-moerk-energi.md. At farten stiger, er målt. At mørk energi ændrer sig, er et spor (ca. 3
  // sigma), ikke et fund. Kurverne til scenen: js/data/moerkenergi.js.
  {
    id: 'moerkenergi',
    navn: 'Mørk energi', // det korte navn under lyset på skinnen
    størrelse: 25, // hele universet
    spørgsmål: 'Hvorfor udvider Universet sig hurtigere og hurtigere?',
    linje: 'Noget skubber, og ingen ved, hvad det er',
    om: 'Galakserne fjerner sig fra hinanden, fordi rummet mellem dem vokser. Det har det gjort siden Big Bang. Forskerne regnede med, at det gik langsommere og langsommere.',
    dato: 'Sådan stod det i december 2026',
    ord: ['moerkenergi'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Tyngdekraften trækker i galakserne, så de burde bremse.',
        gør: 'Tryk »Slip dem løs« i billedet, og se, hvad alle regnede med.',
        svar: 'Men farten stiger. Det opdagede to hold forskere i 1998, og det kom helt bag på dem.', // nr. 1 og 4
        så: 'De målte på eksploderende stjerner, der lyser næsten lige stærkt, og de fjerne så svagere ud end ventet, så de var længere væk. Det, der får farten til at stige, kaldes mørk energi.', // nr. 2-3
        hvorfor: 'moerktAnti', // svarer også på »Er det det samme som mørkt stof?«, der før stod i nørd
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Den mørke energi er ved at blive svagere.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Ikke endnu. Der er et spor, men det er ikke sikkert nok til at være et fund.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Der er et spor, men det er ikke sikkert nok til at være et fund.' },
          ],
          rigtigt: 1,
        },
        hvorfor: 'opdaget',
        så: 'Lægger man et kort over millioner af galakser sammen med andre målinger, ser det ud, som om den måske bliver svagere, men små fejl i målingerne kan give det samme spor. Og hvad mørk energi er, ved ingen.', // nr. 9-14
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan forskerne finde ud af, hvad mørk energi er?',
        måder: [
          { tekst: 'Tegn et kort over galakserne', efter: 'DESI i Arizona har på fem år målt, hvor over 47 millioner galakser er. Hvad hele kortet siger om mørk energi, ventes i 2027.' }, // nr. 17-18
          { tekst: 'Find flere eksploderende stjerner', efter: 'Rumteleskopet Roman blev sendt op 30. august 2026. Det skal finde tusindvis af dem.' }, // nr. 20-21
          { tekst: 'Se, hvordan galakserne klumper sig sammen', efter: 'Jo mere mørk energi skubber, jo langsommere vokser klumperne. Det måler rumteleskopet Euclid, og de første svar ventes i 2027.' }, // nr. 19
        ],
        så: 'Er den altid lige stærk, er den måske en egenskab ved selve det tomme rum, og ændrer den sig, er den noget andet. Eller også er det tyngdekraften, vi ikke har forstået i det allerstørste.',
      },
    ],
    slut: 'Universet udvider sig hurtigere og hurtigere. Det er målt. Men hvad der skubber, ved ingen.',
    ven: 'Ca. 68 % af alt i Universet er noget, der får det til at udvide sig hurtigere og hurtigere, og ingen ved, hvad det er.', // nr. 5
    nyt: null,
    løst: null,
    seDet: ['kosmos:hviddvaerg', 'Se det selv: Kosmos, Hvid dværg'],
    nørd: `
      <p><b>Bremsede det aldrig?</b> Jo. I de første ca. 8 milliarder år lå stoffet tættere, og tyngdekraften vandt. For ca. 5-6 milliarder år siden var stoffet blevet så tyndt, at den mørke energi tog over.</p>
      <p><b>Hvor hurtigt?</b> En galakse fjerner sig ca. 20 km i sekundet for hver million lysår, den er væk.</p>
      <p><b>Vokser jeg så også?</b> Nej. Atomer, du, Jorden og Mælkevejen holdes sammen og vokser ikke. Det gør rummet mellem galaksehobene.</p>
      <p><b>Sporet i tal:</b> I 2025 fik DESI 2,8-4,2 sigma, alt efter hvilke supernovaer man regnede med. Da supernovaerne blev målt bedre, faldt 4,2 til 3,2, og i 2026 ligger det på ca. 2,7-3,3. Fysikerne siger først »opdaget« ved 5.</p>
      <p><b>Einsteins konstant:</b> I 1917 satte Einstein et ekstra led i sin ligning for at få et univers, der stod stille, og droppede det igen. Leddet passer på en mørk energi, der altid er lige stærk. Men regner man rummets energi ud med kvantefysikken, bliver den alt for stor, omkring 10¹²⁰ gange.</p>
      <p><b>Er alle enige?</b> Næsten. Nogle få forskere mener, at supernovaerne skal rettes for stjernernes alder, og at farten så måske ikke stiger lige nu. Et andet hold regnede efter i januar 2026 og fandt, at stjernernes alder næsten ikke ændrer noget. Baggrundsstrålingen og galaksernes mønster peger også på mørk energi.</p>`,
    ærligt: '<p>Mørk energi er et navn på noget, vi ikke forstår, ikke et stof, nogen har fundet. At farten stiger, er målt på flere måder. At den mørke energi måske ændrer sig, er et spor, og det er blevet lidt svagere siden 2025.</p>',
    // Scenen i 3D (js/gaader/moerkenergi.js)
    scene: {
      start: 'For længe siden lå galakserne tæt. Rummet mellem dem vokser, men tyngdekraften holder igen.',
      hvide: 'Hvide prikker er det, alle regnede med: Tyngdekraften bremser galakserne.',
      hvideSlut: 'Sporet bag en prik viser farten. Se, det er blevet kortere: De bremser.',
      rigtige: 'De farvede er de rigtige galakser. I begyndelsen bremser de også.',
      iDag: 'I dag er de længere ude end ventet, og farten stiger.',
      fremtid: 'Fortsætter det, suser de væk hurtigere og hurtigere. Det er regnet ud, ikke målt.',
      tomt: 'Fortsætter det, bliver der tomt omkring os.',
      slip: 'Slip dem løs',
      igen: 'Kør igen',
      kant: 'Hver ring er en milliard år. Jo større ring, jo længere er der mellem galakserne. Her er vi nu.',
      stærk: 'Så går det hurtigere og hurtigere.',
      svagere: 'Så kan farten falde igen.',
      knapStærk: 'Altid lige stærk',
      knapSvagere: 'Bliver svagere',
      desi: 'DESI peger 5.000 små robotter mod 5.000 galakser ad gangen og måler, hvor langt væk de er.',
      navne: { os: 'os', bigbang: 'Big Bang', iDag: 'i dag', om10: 'om 10 mia. år', om20: 'om 20 mia. år', fremtid: 'fremtiden (et bud)', robotter: '5.000 robotter', kort: 'galakserne, set fra os' },
      ærligt: `<p>Her er kun få galakser. De er tegnet alt for store, og der er meget længere imellem dem. Tiden er spolet frem: Ét sekund er ca. 2,4 milliarder år. Vi står i midten, men vi er ikke Universets midte: Set fra enhver galakse ser det ud, som om alle de andre fjerner sig. De hvide prikker og alt efter i dag er regnet ud, ikke målt.</p>
        <p>Ringene er en tegning af tiden, ikke Universets form. De stiplede ringe er to milliarder år fra hinanden. »Bliver svagere« er regnet med tal fra 2026, og de kan ændre sig. Kortet over galakserne til sidst er tegnet og viser ikke DESI's rigtige målinger. ${STREG_FORKLARING}</p>`,
    },
  },
  // Før Big Bang (23. december 2026). Tallene i kommentarerne er rækkerne i docs/fakta-gaader-foer-big-bang.md, og teksterne
  // kommer fra docs/drejebog-gaade-foer-big-bang.md. Big Bang er her den varme, tætte begyndelse (som i Kosmos), ikke tidens
  // begyndelse. De tre bud står lige stort, og ingen tekst siger, at Universet begyndte i et punkt. Turen: js/data/foerbigbang.js.
  {
    id: 'foerbigbang',
    navn: 'Før Big Bang', // det korte navn under lyset på skinnen
    størrelse: 26, // hele universet, sidst på skinnen
    spørgsmål: 'Hvad var der før Big Bang?',
    linje: 'Spol Universet baglæns, og se, hvor det stopper',
    om: 'Da Universet var ungt, var alt tæt sammen og ufatteligt varmt. Det kalder vi Big Bang, og det er ca. 13,8 milliarder år siden. Hvad var der før?',
    dato: 'Sådan stod det i december 2026',
    ord: ['baggrundsstraaling'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Jo længere væk man kigger, jo ældre er lyset. Så man kan se tilbage i tiden.',
        gør: 'Træk til venstre i billedet, og spol Universet baglæns.',
        svar: 'Man kan se tilbage til en glødende væg, ca. 380.000 år efter Big Bang.', // nr. 1
        så: 'Før da var alt en glødende tåge, som lyset ikke kunne slippe igennem. Lyset fra væggen er det ældste, vi kan se, og i dag er det strakt ud til svage mikrobølger fra hele himlen.', // nr. 1
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Tiden begyndte med Big Bang.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Det er ikke målt. Big Bang siger, at alt var varmt og tæt, men ikke, om tiden begyndte dér.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Big Bang siger, at alt var varmt og tæt, men ikke, om tiden begyndte dér.' }, // nr. 9 og 14
          ],
          rigtigt: 1,
        },
        så: 'Spor i væggen og i grundstofferne fører tilbage til det første sekund. Allerførst slipper teorierne op, og så er der kun bud: Tiden begyndte dér, et ældre univers faldt sammen først, eller vores univers er én boble af mange.', // nr. 3, 4 og 9-11
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan man finde ud af, hvad der skete bag væggen?',
        måder: [
          { tekst: 'Led efter tyngdebølgernes aftryk', efter: 'Tyngdebølger (bølger i selve rummet) går lige gennem væggen og kan have sat et snoet mønster i lyset. Teleskoper i Chile og på Sydpolen leder efter det, men har ikke fundet det endnu.' }, // nr. 7, 17 og 18
          { tekst: 'Send et teleskop op over luften', efter: 'Japan vil efter planen sende LiteBIRD op i 2036. Det skal måle det ældste lys på hele himlen.' }, // nr. 20
          { tekst: 'Find en ny teori', efter: 'Når alt er ufatteligt tæt, skal tyngdekraften og kvantefysikken virke sammen. Den teori har ingen fundet endnu.' },
        ],
        hvorfor: 'opdaget',
        så: 'Finder de mønstret, ved vi mere om den første brøkdel af et sekund. Men ingen ved, om en måling nogensinde kan vise, om der var et før.',
      },
    ],
    slut: 'Vi kan følge Universet tilbage til det første sekund. Om der var noget før Big Bang, ved ingen, og måske giver spørgsmålet slet ikke mening.',
    ven: 'Man kan se næsten 13,8 milliarder år tilbage, til dengang hele himlen glødede, men ingen ved, hvad der var før Big Bang.',
    nyt: null,
    løst: null,
    seDet: ['kosmos:bigbang', 'Se det selv: Kosmos, Big Bang'],
    nørd: `
      <p><b>Kan der være noget uden et før?</b> Måske. Fysikeren Stephen Hawking sammenlignede det med Sydpolen: Når man står på den, kan man ikke gå længere mod syd. Måske kan man på samme måde ikke gå længere tilbage i tiden. Det er et bud, ikke noget, nogen har målt.</p>
      <p><b>Et hop:</b> I nogle teorier faldt et ældre univers sammen, til det ikke kunne blive tættere, og hoppede så ud igen. Det kan regnes ud på papir, men der er ingen målinger, der viser det.</p>
      <p><b>Bobler:</b> Mange tror, at rummet voksede ufatteligt hurtigt i den første brøkdel af et sekund. Det kaldes inflation, og det passer godt med væggens mønster, men det er ikke bevist. Måske stopper det ikke alle steder på én gang, og så er vores univers én boble af mange.</p>
      <p><b>Hvad siger forskerne selv?</b> Et fysikblad spurgte sine læsere i 2025. 68 % af de 1.675, der svarede, sagde, at Big Bang ikke siger noget om, hvorvidt tiden begyndte dér. På et møde i København i 2024 sagde 68 % af 85 det samme. En afstemning er ikke et bevis, men den viser, at spørgsmålet er åbent.</p>
      <p><b>Sporet fra det første sekund:</b> Ca. et sekund efter Big Bang slap neutrinoerne fri (bittesmå partikler, der næsten går gennem alt). I 2015 fandt forskere deres aftryk i væggens mønster.</p>
      <p><b>Fundet, der var støv:</b> I 2014 troede et hold på Sydpolen, at de havde fundet tyngdebølgernes mønster. Det meste var støv i Mælkevejen. Derfor måler man nu i flere farver, så man kan kende støvet fra det ældste lys.</p>
      <p><b>Var Universet et punkt?</b> Det ved ingen. Den del, vi kan se, var meget lille. Men hele Universet kan have været uendelig stort hele tiden.</p>`,
    ærligt: '<p>Væggen og tiden fra de tidlige galakser til i dag er målt med lys. Mørket imellem er regnet ud. Bag væggen er der målte spor tilbage til det første sekund. Længere tilbage er der kun bud, og de tre bud her er ikke de eneste. Nogle forskere kalder først tiden efter den ufatteligt hurtige udvidelse for Big Bang. Her betyder Big Bang den varme, tætte begyndelse, som i Kosmos.</p>',
    // Scenen i 3D (js/gaader/foerbigbang.js). stop: linjen ved hvert stop, i samme rækkefølge som STOP i js/data/foerbigbang.js
    scene: {
      stop: [
        'Sådan ser Universet ud i dag. Rummet mellem galakserne vokser.',
        'Spoler man baglæns, kommer alt tættere på hinanden.',
        'Her tændte de første stjerner. Ingen ved præcis hvornår.',
        'Før stjernerne var der helt mørkt for vores øjne.',
        'Hele himlen gløder! Her stopper lyset. Bag væggen er en tåge, man ikke kan se igennem.',
        'Med lys kan man ikke se herind. Men heliummet fra de første minutter findes endnu.',
        'Det første sekund. Neutrinoerne slap fri, og deres spor er målt.',
        'Her stopper håndtaget. Ingen ved, hvad der er til venstre for her.',
      ],
      rundt: 'Træk i billedet, og se dig omkring. Væggen er hele vejen rundt.',
      videre: 'Kan man komme bag væggen? Træk videre til venstre.',
      gætFørst: 'Hvad tror du? Gæt først, eller tryk Næste ›',
      bud: [
        'Bud 1 af 3: Tiden begyndte her, og der er intet før.',
        'Bud 2 af 3: Et ældre univers faldt sammen og hoppede ud igen.',
        'Bud 3 af 3: Vores univers er én boble af mange.',
      ],
      ingen: 'Ingen af buddene er målt.',
      alle: 'Du kan trække så meget, du vil. Her stopper alle forskere i verden.',
      støv: 'I 2014 så det ud, som om mønstret var fundet. Det meste var støv i Mælkevejen.',
      udenStøv: 'Uden støvet er der intet snoet mønster at se endnu. Derfor bygger de bedre teleskoper.',
      knapSpol: 'Spol baglæns',
      knapIgen: 'Spol igen',
      knapVis: 'Vis et bud',
      knapNæste: 'Næste bud ›',
      knapStøv: 'Fjern støvet',
      knapMed: 'Læg støvet tilbage',
      navne: {
        stop: [
          ['i dag', '13,8 mia. år efter Big Bang'], ['unge galakser', '1 mia. år efter Big Bang'], ['de første stjerner', 'ca. 200 mio. år efter Big Bang'],
          ['mørket', '10 mio. år efter Big Bang'], ['væggen', '380.000 år efter Big Bang'], ['de første minutter', '3 minutter efter Big Bang'],
          ['det første sekund', '1 sekund efter Big Bang'], ['her slipper teorierne op', ''],
        ],
        helium: 'helium', neutrinoer: 'neutrinoer', proton: 'proton', neutron: 'neutron', bud: 'et bud', sekund: '1 sekund',
        søger: 'det, de leder efter', teleskop: 'teleskop på Sydpolen', lys: 'det ældste lys', støv: 'støv',
      },
      ærligt: `<p>Her er kun få galakser, og de er tegnet for store. Tiden er spolet vildt: Stoppene står lige langt fra hinanden, men i virkeligheden er der milliarder af år mellem nogle og minutter mellem andre. Pletterne på væggen er tegnet og gjort meget tydeligere: De rigtige forskelle er ca. en titusindedel grad. Væggen er ikke en mur, men stedet, hvor tågen lettede, og set fra enhver galakse er der sådan en hele vejen rundt.</p>
        <p>Tragten er en tegning af tiden, ikke Universets form, og ringene er ikke i skala. Teleskopet, støvet og mønstret er tegnet. ${STREG_FORKLARING}</p>`,
    },
  },
  // Den ellevte gåde (23. december 2026, jeres go samme dag). Numrene i kommentarerne er rækkerne i
  // docs/fakta-gaader-tyngdekraft.md, og drejebogen er docs/drejebog-gaade-tyngdekraft.md. Slå "Tjek igen" op, før en tekst ændres.
  {
    id: 'tyngdekraft',
    navn: 'Tyngdekraften', // det korte navn under lyset på skinnen
    størrelse: -3, // målingerne stopper ved ting på et par millimeter (nr. 4), så gåden står "på vores størrelse"
    spørgsmål: 'Hvordan virker tyngdekraften i det allermindste?',
    linje: 'Hele Jorden trækker i en clips. Kan en magnet vinde?',
    om: 'Tyngdekraften holder dig på Jorden, og Newton og Einstein fandt dens regler. Men gælder de også for de allermindste ting?',
    dato: 'Sådan stod det i december 2026',
    ord: ['tyngdekraft', 'kvantefysik'],
    trin: [
      {
        overskrift: 'Hvad ved vi?',
        fortæl: 'Hele Jorden trækker i clipsen på bordet: bjergene, havene og alt indeni.',
        gør: 'Træk magneten ved den gule ring ned til clipsen.',
        svar: 'Den lille magnet vinder over hele Jorden.',
        så: 'Tyngdekraften er den svageste af naturens kræfter: Tingene på dit bord trækker også i hinanden, men så svagt, at du aldrig mærker det. Jorden mærker du, fordi den er så ufatteligt tung.', // nr. 1, 2 og 12
      },
      {
        overskrift: 'Hvad ved vi ikke?',
        spørg: 'Målt eller gæt? »Et sandkorn trækker i et andet sandkorn.«',
        gæt: {
          valg: [
            { tekst: 'Målt', efter: 'Det er ikke målt. Newtons lov siger, at det gør det, og næsten alle tror på det. Men det er så svagt, at ingen har kunnet måle det.' },
            { tekst: 'Gæt', efter: 'Rigtigt. Newtons lov siger, at det gør det, og næsten alle tror på det. Men det er så svagt, at ingen har kunnet måle det.' }, // nr. 13
          ],
          rigtigt: 1,
        },
        hvorfor: 'kvanteToSteder',
        så: 'Det letteste, nogen har målt tyngdekraften fra, er en lille plade på 7,6 milligram, og et fint sandkorn er ca. 100 gange lettere. Endnu længere nede opfører ting sig som bølger, og dér ved ingen, hvordan tyngdekraften virker.', // nr. 4, 13, 18 og 19
      },
      {
        overskrift: 'Hvordan finder vi ud af det?',
        spørg: 'Hvordan kan man måle noget, der er så svagt?',
        måder: [
          { tekst: 'Mål på lettere og lettere ting', efter: 'I 2021 målte forskere i Wien, at to guldkugler på 2 mm trækker i hinanden. I 2026 gjorde et andet hold det med små plader, der er 12 gange lettere.' }, // nr. 2 og 4
          { tekst: 'Send noget ad to veje', efter: 'Forskerne vil lade to bittesmå diamanter gå ad to veje hver, som bølger. Kan tyngdekraften få dem til at følges ad, følger den måske de samme regler som lys og atomer. Forsøget er ikke bygget.' }, // nr. 25, 26 og 28
          { tekst: 'Byg en større accelerator', efter: 'Den skulle være ca. en billiard gange kraftigere end den største, vi har. Med de samme magneter blev den en ring på ca. 2.500 lysår, så det går ikke.' }, // nr. 17
        ],
        så: 'Nogle måler på lettere og lettere ting, og andre sender tungere og tungere ting ad to veje. Når de to mødes på midten, kan de måske se det, men ingen ved hvornår.', // nr. 26 og 27
      },
    ],
    slut: 'Tyngdekraften er så svag, at ingen har målt den fra et sandkorn. Om den i det allermindste følger de samme regler som lys og atomer, ved ingen endnu.',
    ven: 'Hele Jorden trækker i en clips, og en lille magnet vinder alligevel, men ingen har målt, at et sandkorn trækker i et andet.',
    nyt: null,
    løst: null,
    seDet: ['kosmos:rumtid', 'Se det selv: Kosmos, Rumtid'],
    nørd: `
      <p><b>Hvor svag er den?</b> To protoner skubber til hinanden med elektrisk kraft. Den er ca. 1.000.000.000.000.000.000.000.000.000.000.000.000 gange stærkere end tyngdekraften mellem dem. Det er et 1-tal med 36 nuller.</p>
      <p><b>Hvorfor styrer den så Universet?</b> Elektriske ladninger er både plus og minus og ophæver hinanden. Tyngdekraften trækker altid og lægger sig sammen, så i en planet eller en galakse vinder den.</p>
      <p><b>Hvorfor er den så svag?</b> Det ved ingen. Måske er der ingen grund.</p>
      <p><b>Strenge og løkker:</b> Det er de to kendteste bud på en ny teori. I strengteorien er alt lavet af bittesmå strenge, der svinger. I løkketeorien kommer rummet selv i mindste stykker. Ingen af dem er prøvet med et forsøg.</p>
      <p><b>Gravitonen:</b> Lys kommer i mindste portioner, der hedder fotoner. Gør tyngdekraften det samme, hedder dens portion en graviton. Ingen har set en, og nogle forskere mener, at man måske kan fange én med en iskold metalklods.</p>
      <p><b>Hvor langt er der ned?</b> Teorierne slipper først rigtig op ved ca. 10⁻³⁵ meter. Var et atom så stort som hele det synlige univers, ville det stykke være ca. 140 meter.</p>
      <p><b>Forskerne er uenige:</b> I 2025 skrev to forskere, at diamanterne kan følges ad, selvom tyngdekraften ikke følger kvantefysikken. Andre svarede, at det er forkert. Så forsøget kan vise noget, men måske ikke afgøre det.</p>
      <p><b>Newton vidste det heller ikke:</b> Han regnede ud, hvor meget tyngdekraften trækker, men skrev i 1713, at han ikke kendte grunden. <button class="link-knap" data-gaa="opdagelser:newton">Newtons bog ›</button> <button class="link-knap" data-gaa="gaader:kvante">Gåden: Hvor stopper kvanteverdenen? ›</button></p>`,
    ærligt: '<p>»Gæt« betyder her »regnet ud, men ikke målt«. Næsten alle regner med, at Newtons lov også passer for et sandkorn. Et sandkorn mærker tyngdekraften fra Jorden, og det er målt. Det, ingen har målt, er, hvor meget sandkornet selv trækker.</p><p>Magneten mod Jorden er ikke en helt fair kamp: Magneten er tæt på, og Jordens midte er 6.371 km væk. Gåden står midt på skinnen, fordi målingerne stopper ved ting, man kan holde i hånden. Selve gåden rækker helt ned til det allermindste.</p>',
    // Scenen i 3D (js/gaader/tyngdekraft.js, trin 1). Tallene står i js/data/tyngdekraft.js
    scene: {
      start: 'En clips på et bord.',
      jorden: 'Hele Jorden trækker i den.',
      pile: 'Pilene viser, hvor hårdt Jorden og magneten trækker.',
      klik: 'Klik! Hele Jorden trak, og magneten vandt.',
      alt: 'Alt trækker i alt. Tag Jorden væk, og se det.',
      væk: 'Ingen Jord, ingen luft og intet bord. Vent lidt.',
      falder: 'Ingen skubber til dem. De trækker i hinanden.', // nr. 14
      klump: 'Efter seks-syv timer er alt på bordet én klump.',
      tilbage: 'Jorden er tilbage, og den vinder igen.',
      knapVæk: 'Tag Jorden væk',
      knapTilbage: 'Sæt Jorden tilbage',
      // Trin 2 (js/gaader/tyngdekraft-sandkorn.js)
      korn: 'To fine sandkorn, set gennem en kraftig lup.',
      par: 'Farve er målt. Hvid stiplet er regnet ud.',
      knapDyk: 'Dyk ned i sandkornet',
      vej: 'Et atoms bølge kan gå ad to veje på én gang. Hvor trækker atomet så fra?', // nr. 7 og 19
      bud: 'Tre bud. Ingen af dem er målt.',
      knapOp: 'Op igen',
      // Trin 3 (js/gaader/tyngdekraft-wien.js)
      dag: 'En guldkugle trækker i en anden. Men byen ryster forsøget.',
      sporvogn: 'En sporvogn 50 meter væk trækker lige så hårdt som guldkuglen.', // nr. 3
      nat: 'De målte om natten i juleferien, da byen var stille. Nu ser man guldkuglen trække.', // nr. 3
      diamanter: 'To bittesmå diamanter, der går ad to veje hver. Forsøget er ikke bygget.', // nr. 25 og 26
      knapNat: 'Vent til natten',
      knapGuld: 'Guldkuglerne',
      knapDiamant: 'Diamanterne',
      navne: {
        jorden: 'Jorden', magnet: 'magneten', timer: 'timer', målt: 'målt', regnet: 'regnet ud', stop: 'her stopper målingerne',
        begge: 'fra begge veje', midten: 'fra midten', ene: 'kun fra den ene', guldkugle: 'guldkugle', plet: 'lysplet', tyngde: 'tyngdekraft?',
      },
      ærligt: `<p>Tingene på bordet er regnet med Newtons lov, uden luft og statisk elektricitet, og vægtene er skøn. Ingen har prøvet det. Vi lader også, som om tingene står helt stille. Jorden drejer rundt, og havde de fået den fart med, ville de fleste kredse om hinanden i over et døgn i stedet for at samle sig.</p>
        <p>Trådene fra Jorden er tegnet, og magnetens træk er tegnet efter, hvor hurtigt det vokser tæt på. ${STREG_FORKLARING}</p>
        <p>I trin 2 er blykuglerne, guldkuglerne, pladerne og sandkornene ikke i samme størrelsesforhold, og pilene viser kun, hvem der trækker i hvem. Atomerne sidder, som de gør i kvarts, som det meste sand er lavet af. Bølgen er tegnet: Ingen kan se den, kun det, den gør.</p>
        <p>I Wien kunne man ikke se svingningen med det blotte øje. Kuglerne var kun 2 mm, og forskerne målte i 350 timer og regnede den frem. Rummet, vinduet og sneen er tegnet.</p>`, // nr. 2 og 3
    },
  },
];

export const gådeMed = (id) => GÅDER.find((g) => g.id === id) ?? null;
export const bygget = (g) => Array.isArray(g?.trin) && g.trin.length > 0;
// Gåderne på skinnen (G4b): de byggede, fra det mindste til det største
export const påSkinnen = () => GÅDER.filter(bygget).sort((a, b) => a.størrelse - b.størrelse);

// Ord for skalaen (E20, svar 7.2): står med småt under navnet på skinnen, så rækkefølgen forklarer sig selv.
// Grænserne er størrelsesordener i meter (som størrelse). Et atom er ca. 10⁻¹⁰ m, en celle ca. 10⁻⁵ m, en planet
// 10⁷ m, en stjerne ca. 10⁹ m (Solen 1,4 · 10⁹ m) og en galakse ca. 10²¹ m.
const SKALA = [
  [-10, 'mindre end et atom'],
  [-6, 'molekyler'],
  [-3, 'celler'],
  [4, 'på vores størrelse'],
  [9, 'planeter'],
  [17, 'stjerner'],
  [24, 'galakser'],
  [Infinity, 'hele universet'],
];
export const skalaOrd = (størrelse) => SKALA.find(([grænse]) => størrelse < grænse)?.[1] ?? '';

// Linjen første gang på skinnen (E20, svar 7.3): tallet tages fra skinnen, så det passer, når der kommer flere gåder
const TAL = ['nul', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni', 'ti', 'elleve', 'tolv'];
export const førsteLinje = (antal) => `Videnskaben er ikke færdig. Det her er den første af ${TAL[antal] ?? antal} gåder.`;

// Første gang står man foran Antistof (navnet, ikke den mindste), så en ny, mindre gåde ikke bliver den første
export const FØRSTE_GÅDE = 'antistof';

// Tiderne i Antistofs store udslettelse (sekunder efter gættet), regnet ud fra linjerne i scene.bang, så man når at
// læse dem (fund 18. november 2026: "næsten intet" gik for hurtigt). Læsetid: 1 s plus ca. 3 ord i sekundet.
// mødes: parrene begynder at mødes (linje 2), korn: den ene partikel er tilbage (linje 3), ud: kameraet trækker ud
// (linje 4), færdig: resten står stille og drejer. Mellem mødes og korn skal lyset nå at fylde skærmen (mindst 2,6 s).
export const læsetid = (tekst) => 1 + tekst.split(/\s+/).filter(Boolean).length / 3;
export function bangTider(linjer) {
  const [l0, l1, l2, l3] = linjer.map(læsetid);
  const mødes = Math.max(1.6, l0 - 0.8); // linje 1 står også, mens de første par mødes
  const korn = mødes + Math.max(2.6, l1);
  const ud = korn + l2;
  return { mødes, korn, ud, færdig: ud + Math.max(2.7, l3) };
}
