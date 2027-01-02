// Ordforklaringer: korte forklaringer af fagord. Første gang et ord står i en tekst, kan man trykke på det (se js/ordforklaring.js).
// ord: overskriften i forklaringen. former: alle de måder, ordet står på i teksterne (små bogstaver, mellemrum er tilladt).
// Hold teksterne korte (2-3 sætninger) og i et sprog, en 13-årig forstår. Tal skal være tjekket (se docs/erfaringer.md, tjekliste B).
// mere: [[spørgsmål, svar], ...] står kun i Ordbogen ("Hvorfor?" og "Hvordan?", brugerens ønske 7. november 2026), ikke i boblerne.
// Boblen viser så et link "Mere i Ordbogen ›". Kilderne til mere står i docs/fakta-ordbog.md (PR B, 20 ord).
// ikke: "Ikke det samme som …" ved ord, der tit forveksles (højst ca. 120 tegn). Står også kun i Ordbogen (Mørkt stof MS1).
// tegning: en lille tegning i Ordbogen (se TEGNINGER i js/ordbog.js).

export const ORDBOG = [
  // Atomets dele (forløbet "Dit første atom", 12. november 2026). De er så almindelige, at de kun får prikker i forløbets
  // linje (kunI), ikke i alle tekster. Kilder: docs/drejebog-foerste-atom.md, punkt 6.
  {
    id: 'proton', ord: 'Proton', kunI: '.fl-tekst',
    former: ['proton', 'protonen', 'protoner', 'protonerne'],
    tekst: 'En lille, plusladet partikel i atomets kerne. Antallet af protoner bestemmer, hvilket grundstof atomet er: 1 er hydrogen, 2 er helium, og 6 er carbon.',
  },
  {
    id: 'neutron', ord: 'Neutron', kunI: '.fl-tekst',
    former: ['neutron', 'neutronen', 'neutroner', 'neutronerne'],
    tekst: 'En partikel i atomets kerne uden elektrisk ladning. Den vejer næsten det samme som en proton og hjælper med at holde kernen sammen.',
  },
  {
    id: 'elektron', ord: 'Elektron', kunI: '.fl-tekst',
    former: ['elektron', 'elektronen', 'elektroner', 'elektronerne'],
    tekst: 'En meget let, minusladet partikel rundt om atomets kerne. Den vejer ca. 1.800 gange mindre end en proton. Plus og minus trækker i hinanden, så kernen holder på elektronerne.',
  },
  {
    id: 'atomkerne', ord: 'Atomkerne', kunI: '.fl-tekst',
    former: ['atomkerne', 'atomkernen', 'atomkerner', 'atomkernerne', 'kerne', 'kernen', 'kerner', 'kernerne'],
    tekst: 'Midten af et atom, bygget af protoner og neutroner. Næsten hele atomets vægt sidder i kernen, men den er 10.000 til 100.000 gange mindre end hele atomet.',
  },
  {
    id: 'grundstof', ord: 'Grundstof', kunI: '.fl-tekst',
    former: ['grundstof', 'grundstoffet', 'grundstoffer', 'grundstofferne'],
    tekst: 'Et stof, hvor alle atomerne har lige mange protoner, fx hydrogen, oxygen eller guld. Man kender 118 grundstoffer, og alt omkring dig er bygget af dem.',
  },
  // Kvantefysik E7, afsnit 5 (14. november 2026). Kilder: docs/fakta-kvantefysik.md, afsnit 4 og fælden "orbitalen er
  // elektronens bane" i afsnit 7 (Wikipedia "Atomic orbital": én bølgeform pr. orbital, plads til 2 elektroner i hver).
  {
    id: 'orbital', ord: 'Orbital',
    former: ['orbital', 'orbitalen', 'orbitaler', 'orbitalerne'],
    tekst: 'Det område om atomets kerne, hvor en elektron sandsynligvis er. Det er ikke en bane, elektronen kører rundt i: Elektronen opfører sig som en bølge, og orbitalen er bølgens form. Der er plads til 2 elektroner i hver.',
  },
  // Kvantefysik, bænken (20. november 2026). Kilder: docs/fakta-kvantefysik.md, afsnit 1 (Hitachi: 50 kV giver 5,4 pm,
  // og 500-530 nm / 5,4 pm er 93.000-99.000), afsnit 7 (fælderne "kvante- om tanker og held" og "to steder på én gang").
  {
    id: 'interferens', ord: 'Interferens',
    former: ['interferens', 'interferensen'],
    tekst: 'Når to bølger mødes, lægges de sammen. Hvor en bølgetop møder en bølgetop, bliver bølgen større, og hvor en top møder en dal, slukker de hinanden. Det giver et mønster af striber.',
  },
  {
    id: 'kvantefysik', ord: 'Kvantefysik',
    former: ['kvantefysik', 'kvantefysikken', 'kvantemekanik', 'kvantemekanikken'],
    tekst: 'Fysikken for det allermindste: elektroner, lys og atomer. Her breder tingene sig som bølger, men de bliver altid fundet ét sted som en hel partikel. Kvantefysik handler om ting på størrelse med atomer, ikke om tanker eller held.',
  },
  // Superposition (22. november 2026, docs/plan-kvante-to-steder.md): skrevet ud fra fælden "to steder på én gang", så den
  // også passer til qubitten i forløb 4 ("en bestemt retning, ikke begge dele", fakta-kvantefysik.md afsnit 5 og 7)
  {
    id: 'superposition', ord: 'Superposition',
    former: ['superposition', 'superpositionen', 'superpositioner'],
    tekst: 'Når en kvantetings bølge er delt over flere muligheder på én gang, fx begge veje gennem to sprækker. Det ses som striber, når bølgerne mødes igen. Men måler man, finder man altid kun én af mulighederne.',
  },
  // Kvantecomputeren (K2, 25. december 2026). Kilder: docs/fakta-kvantefysik/kvantecomputeren.md, fælderne i fakta-faelder/kvantecomputer.md
  {
    id: 'qubit', ord: 'Qubit',
    former: ['qubit', 'qubitten', 'qubits', 'qubitterne', 'qubittene'],
    tekst: 'Den mindste del, en kvantecomputer regner med. Den kan tegnes som en pil, der kan pege i alle retninger, men en måling giver kun 0 eller 1. En qubit kan fx være et lille, iskoldt kredsløb eller et enkelt atom.',
  },
  {
    id: 'kvantecomputer', ord: 'Kvantecomputer',
    former: ['kvantecomputer', 'kvantecomputeren', 'kvantecomputere', 'kvantecomputerne'],
    tekst: 'En maskine, der regner med qubits i stedet for almindelige 0 og 1. Den er ikke en hurtigere computer til spil og film, men kan måske en dag løse nogle få slags opgaver meget hurtigere. I dag laver de stadig fejl.',
  },
  // Låsen (L2b, 25. december 2026). Kilder: docs/fakta-kryptering.md, fælderne i fakta-faelder/kvantecomputer.md ("kan ikke brydes")
  {
    id: 'kryptering', ord: 'Kryptering',
    former: ['kryptering', 'krypteringen', 'krypteret', 'krypterede'],
    tekst: 'At låse en besked, så kun den, der har den rigtige nøgle, kan læse den. Det er regning med store tal. Din telefon gør det af sig selv, fx når du besøger de fleste hjemmesider.',
  },
  {
    id: 'primtal', ord: 'Primtal',
    former: ['primtal', 'primtallet', 'primtallene'],
    tekst: 'Et helt tal over 1, der kun kan deles med 1 og sig selv, fx 2, 3, 5, 7 og 11. Alle andre hele tal over 1 kan laves ved at gange primtal med hinanden: 12 er 2 · 2 · 3.',
  },
  {
    id: 'kvantesikker', ord: 'Kvantesikker kryptering',
    former: ['kvantesikker kryptering', 'kvantesikker', 'kvantesikre'],
    tekst: 'Nye låse til beskeder, som ingen kender en hurtig vej igennem, heller ikke med en stor kvantecomputer. De kører på almindelige telefoner og computere. Ingen har bevist, at de holder, så "sikker" betyder "så vidt man ved".',
  },
  // Bohrs bog, "Svarsedlerne" (B6, 24. december 2026). Kilder: docs/fakta-videnskabsfolk/bohr.md afsnit 3 og 7 og
  // docs/fakta-kvantefysik.md (fælden "Sammenfiltring sender beskeder hurtigere end lyset")
  {
    id: 'sammenfiltret', ord: 'Sammenfiltret',
    former: ['sammenfiltret', 'sammenfiltrede', 'sammenfiltring', 'sammenfiltringen'],
    tekst: 'To partikler, der er lavet sammen og stadig hører sammen, når de er langt fra hinanden. Hvert svar, man måler, er tilfældigt, men svarene passer bedre sammen, end de kunne, hvis de var aftalt på forhånd. Man kan ikke sende beskeder med dem.',
  },
  {
    id: 'boelgelaengde', ord: 'Bølgelængde',
    former: ['bølgelængde', 'bølgelængden', 'bølgelængder', 'bølgelængderne'],
    tekst: 'Afstanden fra én bølgetop til den næste. Rødt lys har en bølgelængde på ca. 0,0007 mm. Elektroner har også en bølgelængde: I et kendt forsøg fra 1989 var den næsten 100.000 gange kortere end grønt lys.',
  },
  // Lys og farver (turen "Flammens stregkode", 22. december 2026). Kilder: docs/fakta-strom-og-lys.md afsnit 7
  {
    id: 'prisme', ord: 'Prisme',
    former: ['prisme', 'prismet', 'prismer', 'prismerne'],
    tekst: 'Et stykke glas, der deler lys i farver. Glasset bøjer violet lys mest og rødt lys mindst, så farverne kommer ud ved siden af hinanden.',
  },
  {
    id: 'spektrum', ord: 'Spektrum',
    former: ['spektrum', 'spektret', 'spektrummet', 'spektre', 'spektrene', 'spektrummer'],
    tekst: 'Lyset delt op i sine farver, ved siden af hinanden. I en regnbue ser du sollysets spektrum. Et grundstof, der lyser som gas, har kun nogle få smalle streger.',
  },
  {
    id: 'spektrallinje', ord: 'Spektrallinje',
    former: ['spektrallinje', 'spektrallinjen', 'spektrallinjer', 'spektrallinjerne'],
    tekst: 'En smal streg med én farve i et spektrum. Hvert grundstof har sine egne spektrallinjer, som en stregkode, så man kan se på lyset, hvilke grundstoffer det kommer fra.',
  },
  {
    id: 'neutrino', ord: 'Neutrino',
    former: ['neutrino', 'neutrinoen', 'neutrinoer', 'neutrinoerne'],
    // Neutrinoer fra Solen: ca. 6,5·10¹⁰ pr. cm² pr. sekund ved Jorden
    tekst: 'En bittelille partikel uden ladning, som næsten ikke vejer noget. Den reagerer næsten aldrig med noget og flyver lige gennem hele Jorden. Hvert sekund suser ca. 65 milliarder neutrinoer fra Solen gennem et område på størrelse med din tommelfingernegl (1 cm²).',
    ikke: 'Ikke det samme som mørkt stof: Neutrinoerne kan højst være en lille del af det.',
    // Kilder: docs/fakta-ordbog.md, "Neutrino"
    mere: [
      ['Hvordan kan man opdage noget, der flyver gennem alt?', 'Man bygger kæmpestore detektorer og venter. I Japan står Super-Kamiokande, en tank med 50.000 ton rent vand ca. 1 km nede i en mine. En sjælden gang rammer en neutrino en partikel i vandet, og så kommer der et svagt blåt lysglimt, som tusindvis af lysmålere ser. Dybt under jorden er detektoren skærmet mod den anden stråling fra rummet.'],
      ['Hvor kommer neutrinoerne fra?', 'De fleste, der rammer os, kommer fra fusionen i Solens midte: Hver gang fire protoner ender som en heliumkerne, flyver to neutrinoer ud. Atomkraftværker og radioaktive stoffer i Jorden sender antineutrinoer ud, og højt oppe i luften laver den kosmiske stråling neutrinoer. I 1987 fangede detektorerne ca. 25 neutrinoer fra en stjerne, der eksploderede i en nabogalakse.'],
    ],
  },
  {
    id: 'antineutrino', ord: 'Antineutrino',
    former: ['antineutrino', 'antineutrinoen', 'antineutrinoer', 'antineutrinoerne'],
    tekst: 'Neutrinoens antistof-tvilling. Den bliver skudt ud ved betahenfald, når en neutron bliver til en proton.',
  },
  {
    id: 'positron', ord: 'Positron',
    former: ['positron', 'positronen', 'positroner', 'positronerne'],
    tekst: 'Elektronens antistof-tvilling: lige så let som en elektron, men plusladet. Møder den en elektron, forsvinder de begge i et glimt af gammastråling.',
  },
  {
    id: 'antistof', ord: 'Antistof',
    former: ['antistof', 'antistoffet'],
    tekst: 'Stof lavet af antipartikler: tvillinger til de almindelige partikler med samme masse, men modsat ladning (fx positronen, en plusladet elektron). Også neutronen og neutrinoen har en antitvilling. Mødes stof og antistof, bliver begge til stråling.',
    ikke: 'Ikke det samme som negativ masse: Antistof vejer det samme som almindeligt stof og falder nedad.',
    // Kilder: docs/fakta-ordbog.md, "Antistof"
    mere: [
      ['Hvorfor er der næsten ikke noget antistof?', 'Det er et af fysikkens store ubesvarede spørgsmål. Big Bang burde have lavet lige meget stof og antistof, og så ville de have udslettet hinanden og kun efterladt stråling. Men af en grund, man ikke kender, var der en lille smule mere stof, ca. én ekstra partikel for hver milliard par. Alt det, vi og stjernerne er lavet af, er den lille rest.'],
      ['Kan man lave det?', 'Ja, men kun i bittesmå mængder. På CERN ved Genève skyder man protoner ind i en metalklods, så der dannes antiprotoner, og siden 2010 har man kunnet fange hele antihydrogenatomer i magnetiske fælder. Alt det antistof, man nogensinde har lavet, vejer langt under et gram, så det kan ikke bruges som brændstof.'],
      ['Bruger man det til noget?', 'Ja, på hospitalerne. Ved en PET-skanning får man et stof, der sender positroner ud. Hver positron møder hurtigt en elektron, og de forsvinder i to fotoner af gammastråling, der flyver hver sin vej. Skanneren fanger dem og regner ud, hvor i kroppen de kom fra, så lægerne fx kan se en kræftsvulst, der bruger meget sukker.'],
    ],
  },
  {
    id: 'isotop', ord: 'Isotop',
    former: ['isotop', 'isotopen', 'isotoper', 'isotoperne'],
    tekst: 'Udgaver af det samme grundstof med forskelligt antal neutroner. Carbon-12 og carbon-14 er begge carbon (6 protoner), men de har 6 og 8 neutroner.',
    // Kilder: docs/fakta-ordbog.md, "Isotop"
    mere: [
      ['Hvorfor er nogle isotoper radioaktive?', 'En kerne skal have den rigtige blanding af protoner og neutroner. Neutronerne hjælper med at holde sammen på kernen uden at skubbe fra sig, men med for mange eller for få bliver kernen ustabil. Carbon-14 har for mange neutroner, så før eller siden bliver en af dem til en proton, og atomet bliver til nitrogen-14.'],
      ['Hvordan skiller man isotoper ad, når de er kemisk ens?', 'Isotoperne har lige mange elektroner, så de opfører sig næsten helt ens i kemien. Den eneste forskel er, at de vejer lidt forskelligt. Uran skilles fx ad ved at lave det til en gas og slynge den rundt i centrifuger, der drejer meget hurtigt. Den lidt tungere uran-238 bliver presset mest ud mod væggen, men forskellen er så lille, at gassen skal gennem mange centrifuger efter hinanden.'],
      ['Hvad bruger man dem til?', 'Carbon-14 bruges til at finde ud af, hvor gamle ting fra levende væsner er, fx knogler og træ, op til ca. 50.000 år gamle. På hospitaler sprøjter man en lille smule af en radioaktiv isotop ind i kroppen og følger strålingen for at se, hvordan fx hjertet eller knoglerne har det. Og i atomkraftværker er det især uran-235, der spaltes. Naturligt uran har kun ca. 0,7 % af den, så brændslet har typisk 3-5 %.'],
    ],
  },
  {
    id: 'ion', ord: 'Ion',
    former: ['ion', 'ionen', 'ioner', 'ionerne'],
    tekst: 'Et atom med for få eller for mange elektroner. Så er det elektrisk ladet: plus, hvis der mangler elektroner, og minus, hvis der er for mange.',
    // Kilder: docs/fakta-ordbog.md, "Ion"
    mere: [
      ['Hvorfor bliver et atom til en ion?', 'Elektroner kan rives løs, når atomet bliver ramt hårdt nok, fx af stærk varme eller af stråling med meget energi. Derfor kaldes den slags stråling ioniserende. Atomer kan også bytte elektroner: Natrium holder ret løst på sin yderste elektron. Byttet koster lidt energi, men når plus og minus mødes, får de mere igen.'],
      ['Hvor møder jeg ioner i hverdagen?', 'Når salt opløses i vand, går det i stykker i Na⁺- og Cl⁻-ioner, og derfor kan saltvand lede strøm, som rent vand næsten ikke kan. Dine nerver sender signaler ved at lukke natrium- og kaliumioner ind og ud gennem cellernes væg. Og i et batteri vandrer ioner gennem elektrolytten, mens elektronerne løber gennem ledningen.'],
      ['Kan et atom miste alle sine elektroner?', 'Ja, så er der kun den nøgne kerne tilbage. I midten af Solen er det så varmt, at næsten alle hydrogen- og heliumatomer har mistet deres elektroner. Hos de tunge atomer sidder de inderste elektroner meget fastere, men i store partikelacceleratorer har man revet alle 92 elektroner af uran.'],
    ],
  },
  {
    id: 'ionbinding', ord: 'Ionbinding',
    former: ['ionbinding', 'ionbindingen', 'ionbindinger'],
    tekst: 'Når et atom har givet en elektron til et andet, og de to ioner (plus og minus) holder sammen, fordi de trækker i hinanden. Køkkensalt (Na⁺ og Cl⁻) er holdt sammen af ionbindinger.',
  },
  // Byg et molekyle → "Del elektroner" (Molekyler M2a). Kilder: docs/fakta-molekyler/m2.md, afsnit 2 og 4.
  {
    id: 'molekyle', ord: 'Molekyle',
    former: ['molekyle', 'molekylet', 'molekyler', 'molekylerne', 'molekylets'],
    tekst: 'To eller flere atomer, der holder sammen, fordi de deler elektroner. Vand (H₂O) er et molekyle af ét oxygenatom og to hydrogenatomer.',
  },
  // Ild, turen "Hvad brænder egentlig?" (trin 3). Kilder: docs/fakta-ild.md afsnit 1 og 3.
  {
    id: 'kemisk-reaktion', ord: 'Kemisk reaktion',
    former: ['kemisk reaktion', 'kemiske reaktion', 'kemiske reaktioner', 'kemiske reaktionen'],
    tekst: 'Når atomer bytter partnere, så stofferne bliver til nye stoffer. Atomerne er de samme bagefter, de sidder bare sammen på en ny måde. Når et stearinlys brænder, bliver stearin og oxygen til CO₂ og vand.',
  },
  {
    id: 'forbraending', ord: 'Forbrænding',
    former: ['forbrænding', 'forbrændingen'],
    tekst: 'En kemisk reaktion, hvor et stof reagerer med oxygen (ilt) og giver varme, fx når et stearinlys eller et bål brænder. Det meste bliver til CO₂ og vand. Det er også det, folk mener med ild.',
  },
  // Ild 2, turen "Flammens form og farve" (trin 1, 2. december 2026). Kilder: docs/fakta-ild/faktatjek-forloeb2.md
  {
    id: 'sod', ord: 'Sod',
    former: ['sod', 'soden'],
    tekst: 'Bittesmå korn af kulstof. De bliver dannet i en flamme, hvor der er for lidt oxygen (ilt), og inde i flammen gløder de gult. Kommer de ud af flammen, ses de som sort røg eller en sort belægning.',
  },
  // Ild 3 "Sluk den!" (W "Fire triangle", lex.dk "Brandslukning", docs/fakta-ild/faktatjek-forloeb3.md)
  {
    id: 'ildtrekant', ord: 'Ildtrekant',
    former: ['ildtrekant', 'ildtrekanten', 'ildtrekanter'],
    tekst: 'De tre ting, en ild skal bruge på samme tid: brændstof, oxygen og varme. Tager man én af dem væk, går ilden ud.',
  },
  {
    id: 'kovalent-binding', ord: 'Kovalent binding',
    former: ['kovalent binding', 'kovalente bindinger', 'kovalent'],
    tekst: 'En binding, hvor to atomer deler et par elektroner. Parret sidder mellem de to kerner, og begge kerner trækker i det. Sådan holder atomerne i et molekyle sammen.',
  },
  {
    id: 'elektronpar', ord: 'Elektronpar',
    former: ['elektronpar', 'elektronparret', 'elektronparrene'],
    tekst: 'To elektroner, der hører sammen. Et delt par sidder mellem to atomer og er en binding. Et frit par hører kun til ét atom.',
  },
  {
    id: 'frit-par', ord: 'Frit elektronpar',
    former: ['frit elektronpar', 'frie elektronpar', 'frit par', 'frie par'],
    tekst: 'Et elektronpar, der kun hører til ét atom og ikke binder. Oxygen i vand har to frie par. De skubber til bindingerne, så vandmolekylet bliver bøjet.',
  },
  {
    id: 'dobbeltbinding', ord: 'Dobbeltbinding',
    former: ['dobbeltbinding', 'dobbeltbindingen', 'dobbeltbindinger', 'dobbeltbindingerne'],
    tekst: 'Når to atomer deler to elektronpar i stedet for ét. I kuldioxid (CO₂) har kulstof en dobbeltbinding til hvert oxygen.',
  },
  {
    id: 'tripelbinding', ord: 'Tripelbinding',
    former: ['tripelbinding', 'tripelbindingen', 'tripelbindinger'],
    tekst: 'Når to atomer deler tre elektronpar. Nitrogen i luften (N₂) holdes sammen af en tripelbinding, som er så stærk, at nitrogen næsten ikke reagerer med noget ved stuetemperatur.',
  },
  // Molekyler M2b (ladningerne). Kilder: docs/fakta-molekyler/m2.md, afsnit 1 og fælde 4 og 5.
  {
    id: 'elektronegativitet', ord: 'Elektronegativitet',
    former: ['elektronegativitet', 'elektronegativiteten'],
    tekst: 'Hvor hårdt et atom trækker i de elektroner, det deler med et andet atom. Oxygen trækker hårdere end hydrogen. Derfor ligger de delte par i vand tættest på oxygen.',
  },
  {
    id: 'polaer', ord: 'Polær',
    former: ['polær', 'polært', 'polære', 'upolær', 'upolært', 'upolære'],
    tekst: 'Et molekyle er polært, når det har en ende, der er lidt plus, og en, der er lidt minus. Vand er polært. CO₂ er ikke: Dets to bindinger trækker lige hårdt hver sin vej, så de ophæver hinanden.',
  },
  {
    id: 'delta-ladning', ord: 'δ+ og δ− (delta plus og minus)',
    former: ['δ+ og δ−', 'δ+', 'δ−'],
    tekst: 'Betyder "lidt plus" og "lidt minus" (δ er det græske bogstav delta). Atomet, der trækker hårdest i de delte elektroner, bliver lidt minus, og det andet bliver lidt plus. Det er meget mindre end en hel ladning, som en ion har.',
  },
  // Molekyler M3 (knaldgas). Kilder: docs/fakta-molekyler/m3.md og docs/fakta-molekyler.md, afsnit 4.
  // Liv L1 (9. november 2026). Kilder: docs/fakta-liv/dna-stigen.md (OpenStax 2-1, 3-5 og 14-2, genome.gov) og docs/fakta-liv.md (OpenStax 10-1)
  // Forløbet "Opskriften i dig" (13. november 2026). Kilder: docs/fakta-liv.md (30 billioner celler, OpenStax) og
  // docs/fakta-liv/dna-stigen.md (cellekernen ca. 6 µm, mitokondriernes eget DNA). De står så tit i Liv, at de kun får
  // prikker i forløbets linje og i panelets første tekst.
  {
    id: 'celle', ord: 'Celle', kunI: '.fl-tekst, .liv-tekst',
    former: ['celle', 'cellen', 'celler', 'cellerne'],
    tekst: 'Den mindste del af et levende væsen, der selv kan leve. En voksen krop har ca. 30 billioner celler, og næsten alle er så små, at man skal bruge et mikroskop for at se dem.',
  },
  {
    id: 'cellekerne', ord: 'Cellekerne', kunI: '.fl-tekst, .liv-tekst',
    former: ['cellekerne', 'cellekernen', 'cellekerner', 'cellekernerne'],
    tekst: 'Et lille rum med en hinde omkring inde i cellen. Her ligger næsten alt DNA\'et. I dine celler er den ca. 6 µm (seks tusindedele af en millimeter) bred. Røde blodlegemer har ingen. Det er ikke det samme som en atomkerne.',
  },
  {
    id: 'dna', ord: 'DNA',
    former: ['dna', "dna'et", "dna'ets"],
    tekst: 'Det stof, opskriften på et levende væsen er skrevet i. Det er en lang, snoet stige, og trinene er lavet af fire slags baser: A, T, G og C. DNA står for deoxyribonukleinsyre.',
  },
  {
    id: 'kromosom', ord: 'Kromosom',
    former: ['kromosom', 'kromosomet', 'kromosomer', 'kromosomerne'],
    tekst: 'Et af de lange stykker DNA i cellekernen, viklet om små kugler af protein. Mennesker har 46 kromosomer i 23 par: et sæt fra mor og et fra far.',
  },
  {
    id: 'basepar', ord: 'Basepar',
    former: ['basepar', 'baseparret', 'baseparrene'],
    tekst: 'Et trin i DNA-stigen: to baser, der passer sammen. A passer til T, og G passer til C. Der er ca. 6,1 milliarder basepar i én af dine celler.',
  },
  {
    id: 'hydrogenbinding', ord: 'Hydrogenbinding',
    former: ['hydrogenbinding', 'hydrogenbindingen', 'hydrogenbindinger', 'hydrogenbindingerne'],
    tekst: 'Et svagt træk mellem et H, der er lidt plus (δ+), og et atom i et andet molekyle, der er lidt minus (δ−), typisk et O eller N. Hydrogenbindinger holder A til T og G til C i DNA.',
  },
  // Liv L2 (10. november 2026). Kilder: docs/fakta-liv/dna-opskriften.md (OpenStax 3-4, 3-5, 15-1, 15-5 og 19-2, genome.gov),
  // docs/fakta-liv/dna-stigen.md (19.400 gener, GENCODE 47) og docs/fakta-liv.md (L2)
  {
    id: 'gen', ord: 'Gen',
    former: ['gen', 'genet', 'gener', 'generne'],
    tekst: 'Et stykke DNA med opskriften på et protein (eller på et RNA, der selv har en opgave). Du har ca. 19.400 gener, der laver proteiner. Danskeren Wilhelm Johannsen fandt på ordet i 1909.',
  },
  {
    id: 'protein', ord: 'Protein',
    former: ['protein', 'proteinet', 'proteiner', 'proteinerne', 'proteinets'],
    tekst: 'En lang kæde af aminosyrer, der har foldet sig til en bestemt form. Formen bestemmer, hvad proteinet kan: Hæmoglobin bærer ilt, enzymer får kemiske reaktioner til at ske, og keratin er dit hår og dine negle.',
  },
  {
    id: 'haem', ord: 'Hæm',
    former: ['hæm'],
    tekst: 'En flad ring af atomer med et jernatom i midten. I hæmoglobin sidder der én i hver af de fire kæder, og det er jernet, ilten sætter sig på. Det er også hæm, der gør dit blod rødt.',
  },
  {
    id: 'aminosyre', ord: 'Aminosyre',
    former: ['aminosyre', 'aminosyren', 'aminosyrer', 'aminosyrerne'],
    tekst: 'Byggestenene i et protein. Der er 20 almindelige aminosyrer, og hver har sit eget bogstav, fx V for valin. Nogle skyr vand, andre kan lide vand, og nogle er plus- eller minusladede.',
  },
  {
    id: 'kodon', ord: 'Kodon',
    former: ['kodon', 'kodonet', 'kodoner', 'kodonerne'],
    tekst: 'Et ord på tre bogstaver i RNA\'et, fx AUG. Der er 64 ord: 61 giver en aminosyre, og 3 betyder stop. AUG giver methionin og er også ordet, hvor ribosomet begynder at læse.',
  },
  {
    id: 'rna', ord: 'RNA',
    former: ['rna', "rna'et", "rna'ets", 'rna-kopien', 'rna-kopi'],
    // L5: RNA kan også arbejde som et værktøj (ribozymer, Nobelprisen i kemi 1989), og RNA-verdenen er en hypotese
    tekst: 'DNA\'ets nære slægtning: en enkelt streng, hvor U står i stedet for T. Cellen laver en RNA-kopi af et gen, og ribosomerne læser kopien. RNA kan også selv arbejde som et værktøj, og derfor tror mange forskere, at det første liv brugte RNA.',
  },
  {
    id: 'ribosom', ord: 'Ribosom',
    former: ['ribosom', 'ribosomet', 'ribosomer', 'ribosomerne'],
    tekst: 'Cellens proteinfabrik. Det læser RNA\'et tre bogstaver ad gangen og sætter aminosyrerne sammen i den rigtige rækkefølge. Det er bygget af RNA og mange proteiner i to dele, en lille og en stor.',
  },
  {
    id: 'mutation', ord: 'Mutation',
    former: ['mutation', 'mutationen', 'mutationer', 'mutationerne'],
    tekst: 'En ændring i DNA\'et, fx et bogstav, der er skiftet ud. Mange mutationer gør ingenting, nogle skader, og nogle få hjælper. Du har ca. 70 nye mutationer, som ingen af dine forældre har.',
  },
  // Liv L4, turen "Fejlen, der hjalp" (17. november 2026). Wikipedia "Antibiotic": "either kill or inhibit the growth of
  // bacteria", "not effective against viruses". Wikipedia "On the Origin of Species": udkom 24. november 1859.
  {
    id: 'antibiotika', ord: 'Antibiotika',
    former: ['antibiotika', 'antibiotikaen', 'antibiotikum', 'antibiotikummet'],
    tekst: 'Medicin mod bakterier. Den dræber bakterierne eller stopper dem i at vokse. Den virker ikke mod virus, fx forkølelse. Bliver bakterierne modstandsdygtige, virker medicinen ikke længere.',
  },
  {
    id: 'naturligt-udvalg', ord: 'Naturligt udvalg',
    former: ['naturligt udvalg', 'naturlige udvalg', 'naturligt udvalgt'],
    tekst: 'Når de, der klarer sig bedst der, hvor de lever, får flest efterkommere. Fejlene i DNA\'et kommer tilfældigt, og udvalget afgør, hvilke der bliver almindelige. Charles Darwin beskrev det i bogen "Arternes oprindelse" i 1859.',
  },
  // Liv L5, delen Begyndelsen (18. november 2026). OpenStax Biology 5.1: fosfolipider "spontaneously form small spheres"
  // i vand. Deamer 1985: også fedtagtige stoffer fra Murchison-meteoritten.
  {
    id: 'hinde', ord: 'Hinde',
    former: ['hinde', 'hinden', 'hinder', 'hinderne'],
    tekst: 'Et tyndt lag af fedtstof om en celle. Det holder det indre samlet og styrer, hvad der kommer ind og ud. Nogle fedtstoffer laver helt af sig selv små bobler med sådan et lag om, når de kommer i vand.',
  },
  // Liv, den nye celle (25. december 2026). Kilder: docs/fakta-liv/cellen.md (OpenStax Biology 4.3 og 4.4). "ER" står ikke i former, for "er" er
  // også et almindeligt ord
  {
    id: 'mitokondrie', ord: 'Mitokondrie',
    former: ['mitokondrie', 'mitokondriet', 'mitokondrien', 'mitokondrier', 'mitokondrierne'],
    tekst: 'Cellens kraftværk. Her får cellen energi ud af maden ved hjælp af ilt. Der er to hinder om, og den inderste er foldet, så der er plads til mere. Mitokondrier har deres eget lille stykke DNA.',
  },
  {
    id: 'endoplasmatisk-reticulum', ord: 'ER (endoplasmatisk reticulum)',
    former: ['endoplasmatisk reticulum', 'endoplasmatiske reticulum'],
    tekst: 'Et stort netværk af hinder, der hænger sammen med cellekernens hinde. Nogle steder sidder der mange ribosomer på det, og de bygger proteiner. Andre steder bliver der lavet fedtstoffer.',
  },
  {
    id: 'golgi', ord: 'Golgi (golgiapparatet)',
    former: ['golgi', 'golgiapparat', 'golgiapparatet'],
    tekst: 'Cellens pakkeri: en stak flade sække af hinde. Her bliver proteiner og fedtstoffer gjort færdige, sorteret og sendt videre i små bobler. Det er opkaldt efter italieneren Camillo Golgi, der så det i 1898.',
  },
  {
    id: 'lysosom', ord: 'Lysosom',
    former: ['lysosom', 'lysosomet', 'lysosomer', 'lysosomerne'],
    tekst: 'En lille boble i cellen med enzymer, der klipper gamle dele og affald i stykker, så byggestenene kan bruges igen. Nogle celler bruger dem også til at ødelægge bakterier, de har spist.',
  },
  {
    id: 'enzym', ord: 'Enzym',
    former: ['enzym', 'enzymet', 'enzymer', 'enzymerne'],
    tekst: 'Et stof, næsten altid et protein, der får en bestemt kemisk reaktion til at ske meget hurtigere, uden selv at blive brugt op. Fx klipper enzymer i maven maden i små stykker, og RNA-polymerasen bygger RNA.',
  },
  {
    id: 'aktiveringsenergi', ord: 'Aktiveringsenergi',
    former: ['aktiveringsenergi', 'aktiveringsenergien'],
    tekst: 'Den energi, der skal til for at få en reaktion i gang, fordi nogle bindinger først skal i stykker. Den er som en bakke, man skal op over, før man kan trille ned på den anden side. Derfor brænder knaldgas ikke af sig selv, men en lille gnist er nok.',
  },
  {
    id: 'radikal', ord: 'Radikal',
    former: ['radikal', 'radikaler', 'radikalet', 'radikalerne'],
    tekst: 'Et atom eller molekyle med en elektron uden partner, fx et frit H-atom eller OH. Radikaler er meget ivrige efter at binde sig og river let andre molekyler over.',
  },
  {
    id: 'kaedereaktion', ord: 'Kædereaktion',
    former: ['kædereaktion', 'kædereaktionen', 'kædereaktioner'],
    tekst: 'En reaktion, hvor hvert trin selv starter et eller flere nye, så den kører videre af sig selv. I Reaktoren er det neutroner, der flækker nye urankerner. I knaldgas er det radikaler, der river nye molekyler over.',
  },
  {
    id: 'ioniseringsenergi', ord: 'Ioniseringsenergi',
    former: ['ioniseringsenergi', 'ioniseringsenergien'],
    tekst: 'Den energi, det koster at rive en elektron løs fra et atom. For natriums yderste elektron er det ca. 5,1 eV. Den næste elektron sidder længere inde og koster langt mere.',
  },
  {
    id: 'elektronaffinitet', ord: 'Elektronaffinitet',
    former: ['elektronaffinitet', 'elektronaffiniteten'],
    tekst: 'Den energi, et atom giver fra sig, når det får en ekstra elektron. Chlor giver ca. 3,6 eV. En ekstra elektron nr. to koster altid energi, for så er atomet allerede minusladet.',
  },
  {
    // Forløbet "Når atomer mødes" (trin 4). Fables forklaring: ikke kun ioner (docs/fable/E6-molekyler.md, afsnit 4).
    id: 'krystal', ord: 'Krystal',
    former: ['krystal', 'krystallen', 'krystaller', 'krystallerne'],
    tekst: 'Et fast stof, hvor atomerne, ionerne eller molekylerne ligger i et mønster, der gentager sig. Salt, sukker, is og diamant er krystaller.',
  },
  {
    id: 'gitter', ord: 'Gitter (krystalgitter)',
    former: ['gitter', 'gitteret', 'krystalgitter', 'krystalgitteret'],
    tekst: 'Et fast mønster, som ionerne eller atomerne i en krystal ligger i. Mønstret gentager sig igen og igen. I køkkensalt har hver Na⁺ seks Cl⁻ omkring sig, og hver Cl⁻ har seks Na⁺.',
  },
  {
    id: 'gitterenergi', ord: 'Gitterenergi',
    former: ['gitterenergi', 'gitterenergien'],
    tekst: 'Den energi, der bliver frigjort, når frie plus- og minus-ioner samler sig til en krystal. For køkkensalt er det ca. 8,2 eV for hvert par Na⁺ og Cl⁻. Det er den, der betaler for at flytte elektronerne.',
  },
  {
    id: 'elektronvolt', ord: 'Elektronvolt (eV)',
    former: ['elektronvolt', 'ev'],
    tekst: 'En lille energienhed, der passer til atomer: den energi, en elektron får, når den bliver skubbet gennem en spænding på 1 volt. Synligt lys har ca. 2-3 eV pr. foton.',
  },
  {
    id: 'mev', ord: 'MeV',
    former: ['mev'],
    tekst: 'Mega-elektronvolt: en million elektronvolt. En elektronvolt er den energi, en elektron får, når den bliver skubbet gennem en spænding på 1 volt. En kemisk reaktion giver nogle få elektronvolt pr. atom, en kernereaktion millioner.',
  },
  {
    id: 'plasma', ord: 'Plasma',
    former: ['plasma', 'plasmaet'],
    tekst: 'Gas, hvor mange af atomerne har mistet elektroner, fx fordi gassen er meget varm. Elektronerne og ionerne farer rundt hver for sig. Stjerner, lyn og neonrør er plasma. Det kaldes stoffets fjerde tilstand (efter fast stof, væske og gas).',
    // Kilder: en.wikipedia.org "Plasma (physics)" og "Plasma display" (tjekket 7. november 2026)
    mere: [
      ['Er det ikke bare ioner?', 'Jo, hvert atom, der har mistet elektroner, er en ion. Men plasma er en hel gas, hvor så mange atomer har mistet elektroner, at elektronerne og ionerne farer rundt hver for sig. Tilsammen er der lige meget plus og minus. Fordi de ladede partikler kan bevæge sig frit, leder plasma strøm og kan styres af magneter. Det kan en almindelig gas ikke, og derfor kaldes plasma en tilstand for sig.'],
      ['Hvordan bliver en gas til plasma?', 'Med varme eller med strøm. Bliver en gas mange tusind grader varm, støder atomerne så hårdt sammen, at elektroner bliver slået løs. I et lyn eller et neonrør trækker en stærk spænding i de få frie elektroner, der altid er. De suser af sted og slår flere elektroner løs, som slår endnu flere løs, som en lavine.'],
      ['Hvorfor lyser plasma?', 'Elektronerne støder ind i atomerne og giver dem ekstra energi, eller de bliver fanget af en ion igen. Bagefter sender atomet energien ud som lys. Hvert stof har sine egne farver: Neon lyser rødorange.'],
      ['Hvad har det med plasmaskærme at gøre?', 'En plasmaskærm har millioner af bittesmå rum med neon og xenon. Når der går strøm gennem et rum, bliver gassen til plasma og sender usynligt ultraviolet lys ud. Det rammer et selvlysende lag, der lyser rødt, grønt eller blåt, og tre rum giver tilsammen én prik i billedet. De sidste plasmaskærme blev lavet omkring 2014-2016, for LCD- og OLED-skærme blev bedre og billigere.'],
      ['Hvor findes plasma?', 'Stjernerne er næsten rene kugler af plasma, og over 99 % af det almindelige stof, man kan se i universet, er plasma. På Jorden er det sjældent: lyn, gnister, neonrør, den tynde luft højt oppe, hvor nordlyset lyser, og fusionsforsøg, hvor magneter holder plasmaet svævende.'],
    ],
    tegning: 'plasma',
  },
  {
    id: 'fusion', ord: 'Fusion',
    former: ['fusion', 'fusionen'],
    tekst: 'Når lette atomkerner smelter sammen til en tungere kerne. Det frigør energi og får Solen og de andre stjerner til at lyse det meste af deres liv.',
    // Kilder: docs/fakta-ordbog.md, "Fusion". 4 · 1,007825 u = 4,0313 u mod 4,0026 u: 0,71 % forsvinder. 3,83·10²⁶ W / c² ≈ 4,3 mio. ton i sekundet.
    // Ikke "massen bliver til energi" (fælden fra B20, docs/erfaringer/fakta-faelder.md): Forskellen er sendt ud som energi.
    mere: [
      ['Hvorfor skal det være så varmt?', 'Atomkerner er plusladede, så de skubber kraftigt fra hinanden. Kun når de støder sammen med vild fart, kommer de tæt nok på til, at den stærke kernekraft kan tage over, og varme er det samme som fart for atomerne. I Solens midte er der ca. 15 millioner grader, og selv dér lykkes det kun takket være tunneleffekten.'],
      ['Hvor kommer energien fra?', 'Den nye kerne vejer en lille smule mindre end de kerner, den blev lavet af. Forskellen er sendt ud som energi, fx lys og fart, og det passer med Einsteins E = mc². Når fire protoner i Solen ender som én heliumkerne, vejer den ca. 0,7 % mindre end de fire. Det lyder ikke af meget, men det lys og den varme, Solen sender ud, svarer til ca. 4 millioner ton masse hvert sekund.'],
      ['Hvorfor har vi ikke fusionskraftværker endnu?', 'På Jorden kan man ikke lave Solens kæmpe tryk, så plasmaet skal i stedet være over 100 millioner grader, og det må ikke røre væggene. De fleste forsøg holder det svævende med stærke magneter, men det er svært at holde det varmt og roligt længe nok. I 2022 fik et forsøg med lasere i USA for første gang mere energi ud af brændslet, end laserne sendte ind, men laserne brugte selv langt mere strøm.'],
    ],
  },
  {
    id: 'fission', ord: 'Fission',
    former: ['fission', 'fissionen'],
    tekst: 'Når en tung atomkerne (fx uran-235) flækker i to mindre kerner. Det frigør energi og bruges i atomkraftværker. Det kaldes også spaltning.',
    // Kilder: docs/fakta-ordbog.md, "Fission"
    mere: [
      ['Hvorfor flækker uran, men ikke jern?', 'Store kerner som uran er på grænsen af, hvad der kan hænge sammen: 92 protoner skubber fra hinanden, og den stærke kernekraft rækker kun til de nærmeste naboer. Når uran-235 fanger en neutron, kommer kernen til at dirre som en vanddråbe og flækker. Stykkerne sidder fastere sammen end uran, og derfor slipper der energi ud. Jern sidder allerede næsten fastest af alle, så det ville koste energi at dele det.'],
      ['Hvad er en kædereaktion?', 'Hver gang en uran-235-kerne flækker, flyver der to eller tre nye neutroner ud. Rammer de andre urankerner, flækker de også, og sådan kan det fortsætte af sig selv. I et atomkraftværk sluger kontrolstavene lige akkurat så mange neutroner, at hver spaltning i gennemsnit kun giver én ny. Så holder reaktionen et jævnt tempo i stedet for at vokse.'],
      ['Hvorfor er affaldet farligt så længe?', 'Stykkerne fra spaltningen har for mange neutroner og er stærkt radioaktive. Nogle henfalder på få dage, mens fx cæsium-137 har en halveringstid på ca. 30 år. Samtidig bliver noget af uran-238 i brændslet til plutonium, som har en halveringstid på ca. 24.000 år. Derfor skal brugt brændsel gemmes sikkert i meget lang tid, fx dybt nede i fast klippe, som Finland har bygget et lager til.'],
    ],
  },
  // E = mc² (25. november 2026, spor Småting): stod uforklaret i Stjerneovnen, Reaktoren, Solen, Tyngdebølger og "Hvorfor?".
  // Forklaringen som i Einsteins bog (js/data/forloeb/einstein.js, trin 3). Kilder: docs/drejebog-einstein.md (1905, L/V²,
  // c fra 1907, håndskriften 1912). 1 g · c² = 9 · 10¹³ J, delt med 100 W = 9 · 10¹¹ s ≈ 28.500 år. En kop te (0,25 kg)
  // 80 °C varmere: 84 kJ / c² ≈ 9 · 10⁻¹³ kg ≈ en milliardtedel gram. Fusion 0,7 % og fission knap 0,1 % som i "Hvorfor?" (energi).
  // ² er et tal (\p{N}), så grænsen efter ordet i js/ordforklaring.js holder.
  {
    id: 'emc2', ord: 'E = mc²',
    former: ['e = mc²'],
    tekst: 'Einsteins formel for, at masse og energi hænger sammen: Energien (E) er massen (m) gange lysets fart (c) gange lysets fart igen. Lysets fart er et kæmpe tal, så en lillebitte smule masse svarer til meget energi.',
    mere: [
      ['Bliver masse virkelig til energi?', 'Når lette kerner smelter sammen, eller en tung kerne flækker, vejer stykkerne bagefter en lille smule mindre tilsammen. Forskellen er sendt ud som energi, fx lys, varme og fart. Det gælder al energi, for energi har masse: En varm kop te vejer ca. en milliardtedel gram mere end den samme kop kold. Det er alt for lidt til at kunne vejes.'],
      ['Hvor meget energi er der i 1 gram?', 'Nok til at holde en pære på 100 watt tændt i ca. 28.500 år. Men kun en lille del af massen sendes ud som energi: ca. 0,7 %, når brint bliver til helium i Solen, og knap 0,1 %, når uran spaltes i et atomkraftværk.'],
      ['Skrev Einstein selv E = mc²?', 'Ikke i 1905. Han kaldte lysets fart V og energien L og skrev, at massen bliver L/V² mindre, når noget sender energien L ud som lys. Bogstavet c brugte han fra 1907, og E = mc² står i hans håndskrift fra 1912.'],
    ],
  },
  {
    id: 'halveringstid', ord: 'Halveringstid',
    former: ['halveringstid', 'halveringstiden', 'halveringstider'],
    tekst: 'Den tid, der går, før halvdelen af de radioaktive kerner af en slags er henfaldet. Hvornår netop én kerne henfalder, er helt tilfældigt.',
    // Kilder: docs/fakta-ordbog.md, "Halveringstid". (1/2)¹⁰ = 1/1024.
    mere: [
      ['Hvordan kan man vide det, når det er tilfældigt?', 'Det er ligesom med terninger. Man kan ikke vide, hvad én terning viser, men kaster man en million terninger, viser ca. en sjettedel af dem en sekser hver gang. Selv et lille gran af et radioaktivt stof har milliarder af milliarder af kerner. Så selvom hver enkelt kerne er tilfældig, er halvdelen af dem henfaldet efter præcis samme tid hver gang.'],
      ['Hvordan måler man en halveringstid på milliarder af år?', 'Man venter ikke, til halvdelen er væk. I stedet tæller man, hvor mange kerner der henfalder hvert sekund i en klump, hvor man ved, hvor mange kerner der er. Jo færre der henfalder pr. sekund, jo længere er halveringstiden. Sådan ved man, at uran-238 har en halveringstid på ca. 4,5 milliarder år, næsten lige så lang tid, som Jorden har eksisteret.'],
      ['Bliver stoffet nogensinde helt væk?', 'Efter én halveringstid er der halvdelen tilbage, efter to en fjerdedel, og efter ti halveringstider er der ca. en tusindedel tilbage. Til sidst er der kun ganske få kerner tilbage, og så er det tilfældigt, hvornår den allersidste henfalder. Det, kernerne er blevet til, er der stadig: De er bare blevet til et andet stof.'],
    ],
    tegning: 'halveringstid',
  },
  {
    id: 'radioaktiv', ord: 'Radioaktiv',
    former: ['radioaktiv', 'radioaktivt', 'radioaktive'],
    tekst: 'Et stof er radioaktivt, når dets atomkerner er ustabile og før eller siden henfalder. Når de henfalder, sender de stråling ud.',
    // Kilder: docs/fakta-ordbog.md, "Radioaktiv"
    mere: [
      ['Hvorfor er strålingen farlig?', 'Strålingen har så meget energi, at den kan rive elektroner løs fra atomerne i kroppens celler, og så kan den knække DNA\'et, cellernes byggevejledning. Kroppen reparerer selv det meste. Men får man meget på én gang, dør så mange celler, at man bliver syg, og man regner med, at selv små doser øger risikoen for kræft en lille smule. Alfastråling stoppes af et stykke papir, men den er farlig, hvis man ånder et radioaktivt stof ind.'],
      ['Er der radioaktivitet omkring mig?', 'Ja, hele tiden. Din krop indeholder kalium, og en lille del af det er radioaktivt kalium-40, så i en voksen henfalder der ca. 4.000 kerner hvert sekund. Fra jorden siver den radioaktive gas radon op, og fra rummet kommer kosmisk stråling. Det er naturligt, og alt liv på Jorden har altid levet med det.'],
      ['Bliver man selv radioaktiv af stråling?', 'Nej, ikke af alfa-, beta- eller gammastråling eller af røntgen. Strålingen afleverer sin energi og er så væk, ligesom lys. Det, der kan gøre noget radioaktivt, er neutroner, som kan sætte sig fast i kernerne, og det sker næsten kun inde i en reaktor. Det farlige ved et uheld er radioaktivt støv, der lander på en eller kommer ind i kroppen, for det bliver ved med at stråle.'],
    ],
  },
  {
    id: 'alfapartikel', ord: 'Alfapartikel',
    former: ['alfapartikel', 'alfapartiklen', 'alfapartikler', 'alfapartiklerne', 'alfastråling', 'alfastrålingen'],
    tekst: 'En heliumkerne: 2 protoner og 2 neutroner, der sidder tæt sammen. Tunge kerner kan skyde den ud (alfahenfald). Et stykke papir kan stoppe den.',
  },
  // Alfa- og betahenfald og den svage kernekraft (26. december 2026). Kilder: docs/fakta-ordbog.md, "Betahenfald" m.fl.
  {
    id: 'alfahenfald', ord: 'Alfahenfald',
    former: ['alfahenfald', 'alfahenfaldet'],
    tekst: 'Når en kerne, som regel en tung, skyder 2 protoner og 2 neutroner ud i én klump (en alfapartikel). Så er atomet blevet til et andet grundstof, to pladser tidligere i det periodiske system. Uran-238 bliver fx til thorium-234.',
    mere: [
      ['Hvorfor skyder kernen netop den klump ud?', 'To protoner og to neutroner sidder usædvanligt godt fast i hinanden. Derfor slipper der energi ud, når en tung kerne skyder hele klumpen ud, mens det normalt ville koste energi at skyde en enkelt proton eller neutron ud. Men klumpen skal gennem en forhindring for at komme væk, og det lykkes kun takket være tunneleffekten. Derfor kan der gå milliarder af år, før det sker.'],
      ['Hvor bliver klumpen af?', 'Den bliver bremset efter få centimeter i luft, fanger to elektroner og bliver til helium. Det meste af Jordens helium er lavet sådan, af uran og thorium nede i undergrunden. Så gassen i en heliumballon har for det meste engang været alfapartikler.'],
      ['Hvorfor hedder det alfa?', 'Alfa (α) er det første bogstav i det græske alfabet. Historien om, hvordan strålingen fik sit navn, står under "Betahenfald".'],
    ],
  },
  {
    id: 'betahenfald', ord: 'Betahenfald',
    former: ['betahenfald', 'betahenfaldet', 'beta-plus-henfald', 'beta-plus-henfaldet', 'betastråling', 'betastrålingen'],
    tekst: 'Når en neutron i kernen bliver til en proton, og en helt ny elektron skydes ud. Så er atomet blevet til et andet grundstof, det næste i det periodiske system. Elektronerne, der flyver ud, kaldes betastråling. Det omvendte kan også ske (beta-plus).',
    // Ikke "elektronen var gemt i neutronen", og ikke "massen bliver til energi" (fælden i fakta-faelder/tid.md)
    mere: [
      ['Hvor kommer elektronen fra, når der ingen er i kernen?', 'Den bliver skabt i samme øjeblik, som neutronen bliver til en proton. Den lå altså ikke gemt inde i neutronen. Samtidig bliver der skabt en antineutrino, som næsten aldrig reagerer med noget. Kernen vejer en lille smule mindre bagefter, og forskellen bliver til de to nye partikler og giver dem fart på.'],
      ['Hvad er det omvendte?', 'Har kernen for få neutroner, kan en proton blive til en neutron. Så skyder kernen en positron ud, elektronens plusladede antistof-tvilling, og en neutrino. Det hedder beta-plus-henfald, og atomet bliver til grundstoffet lige før i det periodiske system. Nogle kerner fanger i stedet en af atomets egne elektroner (elektronindfangning).'],
      ['Hvorfor hedder det alfa og beta?', 'Alfa (α) og beta (β) er de to første bogstaver i det græske alfabet. I 1899 skrev Ernest Rutherford, at uran sender mindst to slags stråling ud: én, der let bliver stoppet, og én, der når længere. Man vidste ikke, hvad de var, så han kaldte dem bare alfa og beta. Senere viste det sig, at beta er elektroner, og at alfa er heliumkerner. I 1900 fandt Paul Villard en tredje slags, der når endnu længere, og i 1903 kaldte Rutherford den gamma efter det tredje bogstav.'],
    ],
  },
  {
    id: 'gammastraaling', ord: 'Gammastråling',
    former: ['gammastråling', 'gammastrålingen', 'gammastråler', 'gammastrålerne'],
    tekst: 'Lys med ekstremt meget energi, som regel endnu mere end røntgenstråler. Man kan ikke se det med øjnene. Det kommer fx fra atomkerner.',
    mere: [
      ['Hvorfor hedder det gamma?', 'Gamma (γ) er det tredje bogstav i det græske alfabet, og det var den tredje slags stråling, man fandt fra radioaktive stoffer. Hele historien står under "Betahenfald".'],
    ],
  },
  {
    id: 'foton', ord: 'Foton',
    former: ['foton', 'fotonen', 'fotoner', 'fotonerne'],
    // D + p → ³He giver 5,49 MeV. Synligt lys er ca. 1,6-3,1 eV pr. foton, så 1,8-3,4 mio. gange mere.
    tekst: 'En lyspartikel. Lys kommer i bittesmå portioner af energi, som kaldes fotoner. De vejer ingenting og flyver med lysets fart. En foton af gammastråling fra Solens kerne har over en million gange mere energi end en foton af synligt lys.',
    // Kilder: docs/fakta-ordbog.md, "Foton"
    mere: [
      ['Hvordan kan noget, der intet vejer, have energi?', 'Energi kræver ikke masse. En fotons energi afhænger af bølgelængden: Blåt lys har mere energi pr. foton end rødt, og ultraviolet lys og røntgen har endnu mere. Derfor kan ultraviolet lys give solskoldning, mens rødt lys ikke kan, uanset hvor meget der er. Fotoner kan også skubbe: Sollys giver et bittelille tryk, og det har man brugt til at sejle med solsejl i rummet.'],
      ['Er lys en bølge eller en partikel?', 'Begge dele, og egentlig ingen af dem. Sender man lys gennem to smalle sprækker, laver det et stribet mønster, som kun bølger kan lave. Men skruer man ned, så der kun kommer én foton ad gangen, rammer hver foton skærmen som en enkelt prik, ligesom en partikel. Efter mange fotoner danner prikkerne alligevel det stribede mønster. Fotonen er en kvanteting, der hverken ligner bølger eller kugler fra hverdagen.'],
    ],
  },
  {
    id: 'deuterium', ord: 'Deuterium',
    former: ['deuterium'],
    // D/H i havvand: ca. 156 ppm, altså ca. 1 ud af 6.400
    tekst: '"Tung brint": en hydrogenkerne med 1 proton og 1 neutron. Omkring 1 ud af 6.400 hydrogenatomer i havvand er deuterium.',
  },
  {
    id: 'nukleon', ord: 'Nukleon',
    former: ['nukleon', 'nukleonen', 'nukleoner', 'nukleonerne'],
    tekst: 'Fællesnavn for protoner og neutroner, altså de partikler, en atomkerne er bygget af.',
  },
  {
    id: 'kvark', ord: 'Kvark',
    former: ['kvark', 'kvarken', 'kvarker', 'kvarkerne'],
    tekst: 'De bittesmå partikler, som protoner og neutroner er bygget af. Der er tre kvarker i hver proton og hver neutron.',
    // Kilder: docs/fakta-ordbog.md, "Kvark"
    mere: [
      ['Hvorfor kan man ikke få en kvark ud alene?', 'Kraften mellem kvarkerne bliver ikke svagere, når man trækker dem fra hinanden, som tyngdekraften og magneter gør. Den er snarere som et elastik, der bliver ved med at trække. Trækker man hårdt nok, er der så meget energi i "elastikken", at den bliver til et nyt par kvarker. Så får man to nye partikler i stedet for en løs kvark.'],
      ['Hvordan ved man, at de findes?', 'I 1968 skød forskere i Californien elektroner med meget høj fart ind i protoner. Flere af elektronerne blev slynget af i store vinkler, end man havde ventet, som om de ramte små, hårde punkter inde i protonen, ligesom Rutherford i 1911 fandt atomkernen. Siden er alle seks slags kvarker fundet, den sidste i 1995. Protonen har to op-kvarker og én ned-kvark, og neutronen har én op og to ned.'],
    ],
  },
  {
    id: 'kernekraft', ord: 'Den stærke kernekraft',
    // Pas på: "kernekraft" betyder også atomkraft. Bruges ordet om kraftværker, skal formen "kernekraften" fjernes her.
    former: ['stærke kernekraft', 'stærk kernekraft', 'kernekraften'],
    tekst: 'Den kraft, der holder protoner og neutroner sammen i atomkernen. Den er meget stærkere end frastødningen mellem protonerne, men den virker kun over meget korte afstande.',
  },
  {
    id: 'svagkernekraft', ord: 'Den svage kernekraft',
    former: ['svage kernekraft', 'svag kernekraft'],
    // Rækkevidden er ca. 0,01-0,1 fm, og en proton er ca. 1,7 fm bred
    tekst: 'En af naturens fire grundkræfter. Den holder ikke noget sammen, men kan lave en neutron om til en proton eller omvendt. Det er den, der står bag betahenfald. Den virker kun over afstande, der er meget kortere, end en proton er bred.',
    // Samme forklaring af Solens ventetid som i js/data/forloeb/kvante-bakken.js, trin "solen"
    mere: [
      ['Hvorfor kaldes den svag?', 'Den virker meget sjældnere end den stærke kernekraft og den elektriske kraft. En neutron, der er alene, klarer sig i gennemsnit ca. et kvarter, før den henfalder. For så lille en partikel er det meget lang tid. Neutrinoer mærker næsten kun den svage kernekraft, og derfor flyver de fleste af dem lige gennem hele Jorden.'],
      ['Hvad betyder den for os?', 'Uden den ville Solen ikke lyse, som den gør. Når to protoner i Solens midte skal smelte sammen, skal den ene blive til en neutron, og det kan kun den svage kernekraft klare. Det sker så sjældent, at Solen kan lyse i milliarder af år i stedet for at brænde ud med det samme.'],
      ['Hvordan laver den en neutron om til en proton?', 'Neutronen er bygget af én op-kvark og to ned-kvarker. Den svage kernekraft laver den ene ned-kvark om til en op-kvark. Så er der to op og én ned, og det er en proton. Ingen af de andre kræfter kan lave en slags kvark om til en anden.'],
    ],
  },
  {
    id: 'bindingsenergi', ord: 'Bindingsenergi',
    former: ['bindingsenergi', 'bindingsenergien'],
    tekst: 'Den energi, der skal til for at rive en atomkerne helt fra hinanden i protoner og neutroner. Jo mere bindingsenergi pr. nukleon, jo fastere sidder kernen sammen. Jern og nikkel har mest.',
    // Kilder: docs/fakta-ordbog.md, "Bindingsenergi"
    mere: [
      ['Hvorfor har jern mest?', 'To kræfter trækker hver sin vej. Den stærke kernekraft holder kun fat i de nærmeste naboer, og i en lille kerne sidder mange af partiklerne ude i kanten med få naboer. Den elektriske frastødning virker derimod mellem alle protonerne, og i en stor kerne bliver den meget stor. Midt imellem, omkring jern og nikkel, passer de to bedst sammen.'],
      ['Hvorfor giver både fusion og fission energi?', 'Begge dele ender tættere på jern. Når lette kerner smelter sammen, eller en tung kerne flækker, sidder partiklerne bagefter fastere sammen, og forskellen i bindingsenergi slipper ud som energi. Det er også derfor, en stor stjerne ikke kan få energi ud af at lave noget tungere end jern. Når dens midte er fyldt med jern, er der ikke mere at hente, og den falder sammen.'],
    ],
  },
  {
    id: 'elektronindfangning', ord: 'Elektronindfangning',
    former: ['elektronindfangning', 'elektronindfangningen'],
    tekst: 'En slags henfald, hvor kernen fanger en af atomets egne elektroner. En proton bliver så til en neutron, og en neutrino flyver ud.',
  },
  {
    id: 'tunneleffekt', ord: 'Tunneleffekt',
    former: ['tunneleffekt', 'tunneleffekten'],
    tekst: 'En kvanteeffekt (noget, der kun sker for de allermindste ting): En partikel kan en sjælden gang slippe igennem en forhindring, som den egentlig ikke har energi nok til at komme over. Uden den kunne Solen ikke lyse.',
    // Kilder: docs/fakta-ordbog.md, "Tunneleffekt". kT ved 15,7 mio. K ≈ 1,4 keV, frastødningen ved ca. 2,6 fm ≈ 0,55 MeV: ca. 400 gange.
    mere: [
      ['Hvorfor kunne Solen ikke lyse uden den?', 'Selv ved 15 millioner grader har protonerne i Solens midte flere hundrede gange for lidt energi til at komme helt hen til hinanden. Uden tunneleffekten ville de bare prelle af. Men en gang imellem slipper en proton igennem forhindringen og kommer tæt nok på, til at fusionen kan ske. Det sker sjældent for hver proton, men der er så mange, at det er nok til at holde Solen lysende i milliarder af år.'],
      ['Hvorfor kan jeg så ikke gå gennem en væg?', 'Chancen for at slippe igennem falder vildt hurtigt, jo tungere tingen er, og jo tykkere forhindringen er. En proton er bittelille og skal kun en bittelille afstand. Du er lavet af milliarder af milliarder af milliarder atomer, som alle skulle slippe igennem på én gang. Chancen er så lille, at det aldrig ville ske, heller ikke hvis du prøvede hvert sekund siden Big Bang.'],
    ],
  },
  {
    id: 'energitrin', ord: 'Energitrin',
    former: ['energitrin', 'energitrinet', 'energitrinene'],
    // Kilder: docs/fakta-kvantefysik.md afsnit 2 ("Ord: Brug energitrin, lærebøgerne siger energiniveau") og
    // docs/fakta-kvantefysik/faktatjek-toner.md (afsnittet om turen T3)
    tekst: 'En af de bestemte energier, en elektron kan have i et atom, ligesom trinene på en trappe. Måler man elektronens energi, får man altid et af trinene, aldrig noget midt imellem. Lærebøger kalder det også et energiniveau.',
    mere: [
      ['Hvorfor har atomet trin?', 'Elektronen breder sig som en bølge, og kernens træk holder bølgen spærret inde. Ligesom en streng, der er spændt fast i begge ender, kan den så kun have bestemte former, og hver form har sin egen energi.'],
      ['Hvad har trinene med lys at gøre?', 'Når elektronen falder til et lavere trin, sender atomet lys ud med præcis den energi, springet har, og derfor med én bestemt farve. Hvert grundstof har sine egne trin og derfor sine egne farver.'],
    ],
  },
  {
    id: 'moderator', ord: 'Moderator',
    former: ['moderator', 'moderatoren', 'moderatorer'],
    tekst: 'Et stof (fx vand eller grafit), der bremser neutronerne i en reaktor. Langsomme neutroner spalter lettere uran-235.',
  },
  {
    id: 'elektrolyt', ord: 'Elektrolyt',
    former: ['elektrolyt', 'elektrolytten'],
    tekst: 'Stoffet mellem plus og minus i et batteri. Det lukker ioner igennem, men ikke elektroner.',
  },
  {
    id: 'dendrit', ord: 'Dendrit',
    former: ['dendrit', 'dendritter', 'dendritterne'],
    tekst: 'Tynde nåle af lithium-metal, der kan vokse inde i et batteri, hvis det bliver overladet eller ladet for hurtigt. De kan stikke hul på skillevæggen og give kortslutning.',
  },
  // Batteriet SF2 (28. november 2026). Kilder: docs/fakta-batteri-spaendingsfald.md, afsnit 0, 1 og 5a.
  {
    id: 'diffusion', ord: 'Diffusion',
    former: ['diffusion', 'diffusionen'],
    tekst: 'Når noget spreder sig af sig selv fra, hvor der er meget, til, hvor der er lidt, fx en dråbe saft i vand. Det sker, fordi molekylerne og ionerne hele tiden bevæger sig.',
  },
  {
    id: 'indre-modstand', ord: 'Indre modstand',
    former: ['indre modstand'],
    tekst: 'Det, der gør det svært for strømmen at komme gennem selve batteriet. Den koster lidt spænding, når batteriet arbejder, og den tabte energi bliver til varme.',
  },
  // Batteriet, turen "Hvor kommer strømmen fra?" (3. december 2026, docs/plan-batteri-tur.md afsnit 8c). 1 V = 1 J pr.
  // coulomb (SI): energien pr. ladning. "Skubber" er forenklingen, og den præcise sætning står bagefter
  {
    id: 'spaending', ord: 'Spænding',
    former: ['spænding', 'spændingen', 'spændinger', 'volt'],
    tekst: 'Hvor hårdt elektronerne i en ledning bliver skubbet, fx af et batteri eller en generator. Den måles i volt (V). Mere præcist er det, hvor meget energi hver elektron får med sig på vejen rundt.',
  },
  // Volt og ampere, turens trin 3 og 4 (docs/fakta-volt-og-ampere.md afsnit 1-3)
  {
    id: 'modstand', ord: 'Modstand',
    former: ['modstand', 'modstanden', 'ohm'],
    tekst: 'Hvor meget en ledning eller en ting bremser strømmen. Den måles i ohm. Er der dobbelt så mange ohm, løber der kun halvt så meget strøm, hvis der skubbes lige hårdt. Det er Ohms lov.',
  },
  {
    id: 'kortslutning', ord: 'Kortslutning',
    former: ['kortslutning', 'kortslutningen', 'kortslutninger'],
    tekst: 'Når strømmen får en vej, hvor næsten intet bremser, fx hvis et stykke metal forbinder de to ender af et batteri. Så løber der alt for meget strøm, og det bliver meget varmt. I huset bryder en sikring kredsen, før det går galt.',
  },
  {
    id: 'watt', ord: 'Watt',
    former: ['watt'],
    tekst: 'Hvor meget energi en ting bruger eller giver hvert sekund. Ved strøm er det volt gange ampere. 1 watt er omtrent det, det koster at løfte 100 gram én meter op hvert sekund.',
  },
  {
    id: 'lysaar', ord: 'Lysår',
    former: ['lysår', 'lysåret'],
    // 9,46·10¹² km
    tekst: 'Den afstand, lyset når på et år: ca. 9.500 milliarder km. Det er altså en afstand, ikke en tid.',
    // Kilder: docs/fakta-ordbog.md, "Lysår". 4,25 · 9,461·10¹² km ≈ 4,0·10¹³ km. 90.000 · 9,461·10¹² km ≈ 8,5·10¹⁷ km (18 cifre).
    mere: [
      ['Hvorfor bruger man ikke bare km?', 'Tallene bliver alt for store. Den nærmeste stjerne efter Solen, Proxima Centauri, er ca. 40.000 milliarder km væk, men kun ca. 4,2 lysår. Mælkevejen er ca. 90.000 lysår bred, og i km ville det være et tal med 18 cifre. Lysår fortæller også noget mere: hvor længe lyset har været undervejs.'],
      ['Ser vi stjernerne, som de ser ud lige nu?', 'Nej, vi ser dem, som de så ud, da lyset forlod dem. Solen ser vi, som den var for ca. 8 minutter siden, og Sirius, den klareste stjerne på nattehimlen, som den var for ca. 8½ år siden. Andromedagalaksen, som man lige kan se med det blotte øje, ser vi, som den var for ca. 2,5 millioner år siden. Jo længere ud man kigger, jo længere tilbage i tiden ser man.'],
    ],
  },
  {
    id: 'tidsforlaengelse', ord: 'Tidsforlængelse',
    former: ['tidsforlængelse', 'tidsforlængelsen'],
    // docs/fakta-tid.md, afsnit 2, 3 og 10
    tekst: 'Når et ur går langsommere set fra os, fordi det bevæger sig i forhold til os. Forskellen er bittelille, indtil farten nærmer sig lysets. Den, der rejser, mærker intet, for alt om bord følger med. Ure tæt på noget tungt, som en planet, går også langsommere.',
    // Kilder: docs/fakta-ordbog.md, "Tidsforlængelse". c · 2,2 µs ≈ 660 m. GPS: 3,87 km/s ≈ 14.000 km/t.
    mere: [
      ['Hvordan ved man, at det er sandt?', 'Det er målt mange gange. Myoner er partikler, der dannes mange km oppe i luften, når kosmisk stråling rammer den, og de lever i gennemsnit kun ca. 2 milliontedele af et sekund. Selv med næsten lysets fart ville de på så kort tid kun nå nogle hundrede meter. Alligevel når masser af dem ned til jorden, fordi deres ure set fra os går langsommere. Man har også fløjet atomure jorden rundt i fly og målt forskellen.'],
      ['Hvorfor skal GPS tage højde for det?', 'GPS-satellitterne har atomure om bord, og din mobil finder sin plads ud fra, hvor lang tid signalerne er om at nå frem. Fordi satellitterne farer af sted med ca. 14.000 km/t, går deres ure lidt langsommere. Men fordi de er langt fra Jordens tyngde, går de endnu mere hurtigere. Til sammen vinder de ca. 38 milliontedele af et sekund om dagen. Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag.'],
    ],
  },
  {
    id: 'laengdeforkortelse', ord: 'Længdeforkortelse',
    former: ['længdeforkortelse', 'længdeforkortelsen'],
    // docs/fakta-tid.md, afsnit 7: d/γ, γ = 70,7 ved 99,99 %
    tekst: 'Når en afstand langs farten er kortere set fra den, der farer af sted. Ved 99,99 % af lysets fart er vejen til Alpha Centauri ca. 71 gange kortere set fra skibet end set fra Jorden.',
  },
  {
    id: 'samtidighed', ord: 'Samtidighed',
    former: ['samtidighed', 'samtidigheden'],
    // docs/fakta-tid/hvorfor-langsommere.md, afsnit 15.7 (Wikipedia "Relativity of simultaneity", Einstein 1905 og 1917)
    tekst: 'At to ting sker på samme tid. Ifølge Einsteins relativitetsteori kommer det an på, hvem der kigger: To ting langt fra hinanden kan ske samtidig for den ene og efter hinanden for en anden, der farer forbi. Begge har ret.',
  },
  {
    id: 'egentid', ord: 'Egentid',
    former: ['egentid', 'egentiden'],
    // docs/fakta-tid/hvorfor-langsommere.md, afsnit 15.8 (Wikipedia "Proper time" og "Twin paradox"): den lige streg giver mest
    tekst: 'Den tid, der går på ens eget ur. Skilles to ure og mødes igen, kan de vise forskellig egentid. Det ur, der har bevæget sig jævnt hele vejen uden at vende om, viser mest, som tvillingen, der blev hjemme.',
  },
  {
    // Forløbet "Hvordan kan det ske?" (B2, 14. november 2026). 299.792,458 km/s (præcis, fordi metren siden 1983 er defineret ud fra lysets fart). Samme for alle: docs/fakta-tid.md, afsnit 1
    id: 'lysetsfart', ord: 'Lysets fart',
    former: ['lysets fart'],
    tekst: 'I det tomme rum farer lyset ca. 300.000 km i sekundet. Intet, der vejer noget, kan nå op på den fart. Og så er den den samme for alle, der måler den, uanset hvor hurtigt de selv farer af sted.',
  },
  {
    // Forløbet "Hvordan kan det ske?" (B3) og scene 2 i tidhvorfor.js
    id: 'lysur', ord: 'Lysur',
    former: ['lysur', 'lysuret', 'lysure', 'lysurene'],
    tekst: 'Et tænkt ur, hvor et lysglimt hopper op og ned mellem to spejle. Hver gang lyset er nede igen, siger uret "tik". Fordi lyset har den samme fart for alle, viser lysuret enkelt, hvorfor et ur, der farer forbi, går langsommere.',
  },
  {
    id: 'roedkaempe', ord: 'Rød kæmpe',
    former: ['rød kæmpe', 'røde kæmpe', 'røde kæmper'],
    // Solen er størst om ca. 7,6 mia. år (Schröder & Smith 2008)
    tekst: 'En stjerne sidst i sit liv, når hydrogenet i midten er brugt op. Den svulmer op til mange gange sin størrelse og bliver køligere udenpå og derfor rød. Solen begynder at blive en rød kæmpe om ca. 5 milliarder år.',
  },
  {
    id: 'hviddvaerg', ord: 'Hvid dværg',
    former: ['hvid dværg', 'hvide dværg', 'hvide dværge'],
    // Typisk ca. 0,6 solmasser. Tæthed ca. 10⁶ g/cm³, så 5 cm³ vejer ca. 5 ton.
    tekst: 'Den glødende rest af en stjerne som Solen: på størrelse med Jorden, men med lidt over halvdelen af Solens masse. En teskefuld vejer flere ton.',
  },
  {
    id: 'brundvaerg', ord: 'Brun dværg',
    former: ['brun dværg', 'brune dværg', 'brune dværge'],
    tekst: 'En "mislykket stjerne": Den vejer under ca. 8 % af Solen, så midten bliver aldrig varm nok til, at almindelig hydrogen kan smelte sammen. Den gløder svagt og bliver langsomt koldere.',
  },
  {
    id: 'neutronstjerne', ord: 'Neutronstjerne',
    former: ['neutronstjerne', 'neutronstjernen', 'neutronstjerner', 'neutronstjernerne'],
    tekst: 'Det, der kan blive tilbage i midten, når en stor stjerne eksploderer: en kugle, der kun er ca. 20 km bred, men vejer mere end Solen og næsten kun består af neutroner.',
    // Kilder: docs/fakta-ordbog.md, "Neutronstjerne"
    mere: [
      ['Hvordan bliver protoner og elektroner til neutroner?', 'Når midten af den store stjerne falder sammen, bliver trykket så enormt, at elektronerne bliver presset ind i protonerne. En proton og en elektron bliver til en neutron og en neutrino. Det kaldes elektronindfangning. Neutronerne skubber ikke elektrisk fra hinanden, så de kan pakkes helt tæt. En teskefuld af en neutronstjerne vejer milliarder af ton.'],
      ['Hvorfor drejer de så hurtigt rundt?', 'Det er ligesom en skøjteløber, der trækker armene ind og snurrer hurtigere. Stjernens midte drejer langsomt, men når den skrumper til en kugle på ca. 20 km, må den dreje vildt hurtigt. Nogle neutronstjerner drejer flere hundrede gange i sekundet, den hurtigste kendte 716 gange. De sender stråler ud som et fyrtårn, og rammer strålen Jorden, ser vi et blink for hver omgang. Så kaldes de pulsarer.'],
    ],
  },
  {
    id: 'fotonring', ord: 'Fotonring',
    former: ['fotonring', 'fotonringen'],
    tekst: 'En tynd, lys ring lige uden for skyggen af et sort hul. Den er lavet af lys, der er gået mindst en halv tur rundt om hullet, før det slap væk.',
  },
  {
    id: 'doppler', ord: 'Dopplereffekt',
    former: ['dopplereffekt', 'dopplereffekten'],
    tekst: 'Lys og lyd fra noget, der kommer mod os, får kortere bølger (lyset bliver mere blåt, tonen lysere). Fra noget, der fjerner sig, bliver bølgerne længere (mere rødt, dybere tone). Man hører det, når en ambulance kører forbi: Sirenens tone falder.',
  },
  // Mørkt stof MS1 (2. januar 2027): ordene fra kortet moerktAnti. Kilder: docs/fakta-moerkt-anti-ukendt.md, afsnit 2.4 og 2.6
  {
    id: 'sorthul', ord: 'Sort hul',
    former: ['sort hul', 'sorte hul', 'sorte huls', 'sorte huller'],
    tekst: 'Et sted, hvor stof er presset så tæt sammen, at intet slipper ud, ikke engang lys.',
    ikke: 'Ikke det samme som mørkt stof: Sorte huller fra døde stjerner er lavet af almindeligt stof.',
  },
  {
    id: 'negativmasse', ord: 'Negativ masse',
    former: ['negativ masse'],
    tekst: 'Tænkt stof med »minus masse«, som ville skubbe til andre ting i stedet for at trække. Det bruges i nogle regnestykker om ormehuller, men ingen har fundet det.',
    ikke: 'Ikke det samme som antistof, som vejer det samme som almindeligt stof og falder nedad.',
  },
  {
    id: 'horisont', ord: 'Begivenhedshorisont',
    former: ['begivenhedshorisont', 'begivenhedshorisonten'],
    tekst: 'Grænsen omkring et sort hul. Indenfor kan intet slippe ud igen, ikke engang lys.',
  },
  {
    // Gåderne G1 (12. november 2026). Kilde: docs/fakta-gaader.md afsnit 2 (Wikipedia "Gravitational singularity")
    id: 'singularitet', ord: 'Singularitet',
    former: ['singularitet', 'singulariteten', 'singulariteter'],
    tekst: 'Stedet i midten af et sort hul, hvor Einsteins teori siger, at alt bliver presset uendelig meget sammen. »Uendelig« betyder her, at teorien holder op med at virke. Ingen ved, hvad der virkelig er dér.',
  },
  {
    id: 'baggrundsstraaling', ord: 'Den kosmiske baggrundsstråling',
    former: ['baggrundsstråling', 'baggrundsstrålingen'],
    // 2,725 K = ca. −270 °C
    tekst: 'Det ældste lys, vi kan se. Det blev sendt af sted, da universet var ca. 380.000 år gammelt. I dag kommer det som svage mikrobølger fra alle retninger og svarer til ca. −270 °C.',
    // Kilder: docs/fakta-ordbog.md, "Baggrundsstrålingen". 3.000 K / 1.100 ≈ 2,7 K.
    mere: [
      ['Hvorfor kan vi ikke se længere tilbage?', 'Før da var hele universet et glødende plasma, og lyset blev hele tiden kastet rundt af de løse elektroner, ligesom lys i tæt tåge. Da universet var kølet ned til ca. 2.700 °C, kunne elektronerne sætte sig fast på kernerne, så der blev hele atomer. Så kunne lyset pludselig flyve frit, og det er det lys, vi ser nu. Længere tilbage kan man ikke se med lys, kun regne sig frem.'],
      ['Hvorfor er det mikrobølger, når det var varmt lys?', 'Universet er blevet ca. 1.100 gange større siden, og lysbølgerne er blevet strakt lige så meget. Det, der begyndte som et gulligt-orange skær ligesom fra en gammeldags glødepære, er nu så langbølget, at det er mikrobølger. Derfor svarer det i dag kun til ca. 2,7 grader over det absolutte nulpunkt (det koldeste, noget kan blive).'],
      ['Hvordan blev den opdaget?', 'I 1964 arbejdede Arno Penzias og Robert Wilson med en stor antenne i USA og fandt en svag støj, der kom fra alle retninger, dag og nat. De ledte efter fejl og fjernede bl.a. duer og deres klatter fra antennen, men støjen blev. Andre forskere havde netop regnet ud, at der burde være sådan et efterskær fra Big Bang, og i 1978 fik Penzias og Wilson nobelprisen for opdagelsen.'],
    ],
  },
  {
    // Gåderne G3. Kilder: docs/fakta-gaader.md afsnit 5 (Planck 2018: 0,120 / 0,0224 = 5,4)
    id: 'moerktstof', ord: 'Mørkt stof',
    former: ['mørkt stof', 'mørke stof'],
    tekst: 'Usynligt stof, der kun mærkes på sin tyngdekraft. Der er ca. fem gange så meget af det som af almindeligt stof, og det holder sammen på galakserne. Ingen ved, hvad det er. Det er ikke det samme som mørk energi.',
    ikke: 'Heller ikke det samme som sorte huller eller antistof.',
  },
  {
    // Gåderne G3. 3 sigma: 1 ud af 741, 5 sigma: 1 ud af 3,5 millioner (ensidet)
    id: 'sigma', ord: 'Sigma (σ)',
    former: ['sigma'],
    tekst: 'Et mål for, hvor sikkert et signal er: Jo flere sigma, jo sjældnere ville tilfældige udsving alene give et så stort signal. I fysik siger man »tegn på« ved 3 sigma og »opdaget« ved 5 sigma.',
  },
  {
    id: 'moerkenergi', ord: 'Mørk energi',
    former: ['mørk energi', 'mørke energi'],
    tekst: 'Navnet på det ukendte, der får universet til at udvide sig hurtigere og hurtigere. Ingen ved endnu, hvad det er.',
    ikke: 'Ikke det samme som mørkt stof: Mørkt stof trækker, mørk energi skubber.',
  },
  {
    id: 'jaevndoegn', ord: 'Jævndøgn',
    former: ['jævndøgn', 'jævndøgnet', 'forårsjævndøgn', 'efterårsjævndøgn'],
    tekst: 'De to dage om året (ca. 20. marts og 23. september), hvor Solen står lige over ækvator. Så er dag og nat næsten lige lange overalt på Jorden.',
  },
  {
    id: 'solhverv', ord: 'Solhverv',
    former: ['solhverv', 'solhvervet', 'sommersolhverv', 'vintersolhverv'],
    tekst: 'De to dage om året, hvor Solen står længst mod nord (ca. 21. juni) eller længst mod syd (ca. 21. december). I Danmark er det årets længste og korteste dag.',
  },
  {
    id: 'polarcirkel', ord: 'Polarcirkel',
    former: ['polarcirkel', 'polarcirklen', 'polarcirklerne'],
    // 90° minus Jordaksens hældning (23,44°) = 66,56°
    tekst: 'En tænkt cirkel på Jorden ca. 66,6° nord (eller syd) for ækvator. Mellem den og polen er der mindst én dag om året, hvor Solen ikke går ned, og én, hvor den ikke står op.',
  },
  {
    id: 'midnatssol', ord: 'Midnatssol',
    former: ['midnatssol', 'midnatssolen'],
    tekst: 'Når Solen ikke går ned om natten. Det sker om sommeren nord for polarcirklen, fx i Ilulissat i Grønland og i Nordnorge. I Antarktis sker det omkring december og januar, og på selve Sydpolen er Solen oppe i et halvt år.',
  },
  {
    id: 'moerketid', ord: 'Mørketid',
    former: ['mørketid', 'mørketiden'],
    tekst: 'Når Solen slet ikke kommer over horisonten, hele døgnet. Det sker om vinteren nord for polarcirklen. Tæt på polarcirklen er der tusmørke midt på dagen, men tæt på polen er det mørkt i flere måneder.',
    ikke: 'Har intet med mørkt stof eller mørk energi at gøre.',
  },
  {
    id: 'baneplan', ord: 'Baneplan',
    former: ['baneplan', 'baneplanet'],
    tekst: 'Den flade skive, som en bane ligger i. Jorden kredser om Solen i ét plan. Månens bane ligger i et andet plan, der hælder ca. 5° i forhold til Jordens.',
  },
  {
    id: 'korona', ord: 'Korona',
    former: ['korona', 'koronaen'],
    tekst: 'Solens yderste lag: tynd gas på over en million grader, som stråler langt ud i rummet. Den er så svag i forhold til Solen, at man kun kan se den med det blotte øje, når Månen dækker hele Solen.',
  },
  {
    id: 'protuberans', ord: 'Protuberans',
    former: ['protuberans', 'protuberansen', 'protuberanser', 'protuberanserne'],
    // Kilder: snl.no "Protuberanser" (7.000-10.000 K) og scied.ucar.edu "Solar Prominences" (dage til måneder), 22. december 2026
    tekst: 'En sky eller bue af glødende gas, som Solens magnetfelt holder oppe over overfladen. Den er op til ca. 10.000 grader, altså meget koldere end koronaen omkring den. Ved en total solformørkelse kan man se dem som små, røde flammer ved kanten.',
  },
  {
    id: 'optiskdybde', ord: 'Optisk dybde',
    former: ['optisk dybde', 'optiske dybde'],
    // e^-1 ≈ 37 %, e^-5 ≈ 0,7 % (lyset, der går lige igennem)
    tekst: 'Et tal (τ) for, hvor meget noget skygger for lyset. Ved τ = 1 slipper ca. 37 % af lyset lige igennem, og ved τ = 5 under 1 %. Saturns C-ring har τ ca. 0,1, og midt i B-ringen er τ mange steder over 5.',
  },
  {
    id: 'kerneskygge', ord: 'Kerneskygge',
    former: ['kerneskygge', 'kerneskyggen'],
    tekst: 'Den mørkeste del af en skygge i rummet. Inde i Månens kerneskygge er hele Solen dækket (total solformørkelse). Er hele Månen inde i Jordens kerneskygge, er det total måneformørkelse.',
  },
  {
    id: 'rproces', ord: 'r-processen',
    former: ['r-processen'],
    tekst: 'Den hurtige måde at lave tunge grundstoffer på (r for "rapid", hurtig). Atomkerner bliver ramt af så mange neutroner, at de fanger dem hurtigere, end de når at henfalde. Det sker nok mest, når neutronstjerner støder sammen.',
  },
  {
    id: 'sproces', ord: 's-processen',
    former: ['s-processen'],
    tekst: 'Den langsomme måde at lave tunge grundstoffer på (s for "slow", langsom). Inde i døende røde kæmpestjerner fanger atomkerner én neutron ad gangen og når at henfalde imellem. Sådan er fx det meste bly blevet lavet.',
  },
  {
    id: 'kosmiskstraaling', ord: 'Kosmisk stråling',
    former: ['kosmisk stråling', 'kosmiske stråling'],
    tekst: 'Atomkerner (mest protoner), der suser gennem rummet med næsten lysets fart. Rammer de en anden atomkerne, kan de slå den i stykker. Sådan er det meste beryllium og bor blevet lavet. Det er ikke det samme som den kosmiske baggrundsstråling.',
  },
  {
    id: 'myon', ord: 'Myon',
    former: ['myon', 'myonen', 'myoner', 'myonerne'],
    // docs/fakta-tid.md, afsnit 10: 105,66 MeV (elektronen 0,511 MeV, ca. 207 gange), levetid 2,197 µs, ca. 15 km oppe
    tekst: 'En tung fætter til elektronen: minusladet som den, men ca. 200 gange tungere. En myon lever i gennemsnit kun ca. 2 milliontedele sekund. Myoner bliver lavet højt oppe i luften, når den kosmiske stråling rammer den.',
  },
  {
    id: 'halvskygge', ord: 'Halvskygge',
    former: ['halvskygge', 'halvskyggen'],
    tekst: 'Den lysere del af en skygge i rummet, rundt om kerneskyggen. Herfra er kun en del af Solen dækket, så der er stadig lys, bare mindre.',
  },
  {
    id: 'toeris', ord: 'Tøris',
    former: ['tøris'],
    // CO₂ bliver til gas ved −78,5 °C ved 1 atm uden at smelte
    tekst: 'Frossen kuldioxid (CO₂). Her på Jorden er den ca. −78 °C kold, og den bliver til gas uden at smelte først. På Mars fryser en del af luften til tøris ved polerne om vinteren.',
    // Kilder: docs/fakta-ordbog.md, "Tøris"
    mere: [
      ['Hvorfor bliver den ikke flydende?', 'Kuldioxid kan kun være flydende, når trykket er over ca. 5 gange luftens tryk her ved jorden. Ved almindeligt tryk springer den direkte fra fast stof til gas. Det kaldes sublimation. Inde i en trykflaske, fx kulsyreflasken til en sodavandsmaskine, er trykket højt nok, og dér er kuldioxiden faktisk flydende.'],
      ['Hvad er den hvide røg?', 'Det er ikke kuldioxid, for den er usynlig som gas. Det er bittesmå vanddråber, ligesom din ånde en kold vinterdag. Den tykke tåge kommer, når man lægger tøris i vand: Vandet fordamper, og den iskolde gas køler dampen, så den bliver til dråber. Tågen bliver liggende ved gulvet, fordi den kolde kuldioxid er tungere end luften.'],
      ['Hvordan laver man tøris?', 'Man presser kuldioxid sammen, til den bliver flydende, og lukker den så hurtigt ud. Når den udvider sig, bliver den så kold, at en del af den fryser til en slags sne, som man presser sammen til klodser eller små stænger. Kuldioxiden er ofte et restprodukt fra fabrikker, fx dem, der laver ammoniak til gødning.'],
    ],
  },
  {
    id: 'skalahoejde', ord: 'Skalahøjde',
    former: ['skalahøjde', 'skalahøjden'],
    // Tætheden falder med faktoren e ≈ 2,718 pr. skalahøjde. NSSDC: Mars 11,0 km, Jorden 8,5 km
    tekst: 'Så højt skal man op, før luften bliver ca. 2,7 gange tyndere. Kommer man en skalahøjde højere op, bliver den 2,7 gange tyndere igen. På Mars er den ca. 11 km og på Jorden ca. 8,5 km.',
  },
  {
    id: 'skjoldvulkan', ord: 'Skjoldvulkan',
    former: ['skjoldvulkan', 'skjoldvulkanen', 'skjoldvulkaner'],
    tekst: 'En bred vulkan med meget flade sider. Den er bygget af tynd lava, der er flydt langt ud, lag på lag, så den ligner et skjold, der ligger på jorden. Vulkanerne på Hawaii og Olympus Mons på Mars er skjoldvulkaner.',
  },
  {
    id: 'caldera', ord: 'Caldera',
    former: ['caldera', 'calderaen', 'calderaer'],
    tekst: 'Et stort krater på toppen af en vulkan. Det er ikke lavet af et nedslag: Når et udbrud tømmer kammeret med smeltet sten under toppen, synker jorden ned og efterlader et stort hul.',
  },  {
    id: 'nedslagskrater', ord: 'Nedslagskrater',
    former: ['nedslagskrater', 'nedslagskrateret', 'nedslagskratere', 'nedslagskraterne', 'nedslagsbassin', 'nedslagsbassinet', 'nedslagsbassiner'],
    tekst: 'Et krater, der blev sprængt ud, da en sten fra rummet ramte med meget høj fart. De allerstørste, der er flere hundrede km brede, kaldes nedslagsbassiner. På Mars og Månen ses mange, for der er ingen regn, der slider dem væk.',
  },
  {
    id: 'spraekkedal', ord: 'Sprækkedal',
    former: ['sprækkedal', 'sprækkedalen', 'sprækkedale'],
    tekst: 'En lang dal, der opstår, når jordskorpen bliver strakt og revner. Landet mellem revnerne synker ned. Valles Marineris på Mars er en kæmpe sprækkedal. På Jorden er riftdalen i Østafrika et eksempel.',
  },
  // M5b (Mars: Gale og Jezero), faktatjekket 30. oktober 2026 (docs/fakta-solsystemet.md, "Faktatjek M5b")
  {
    id: 'rover', ord: 'Rover',
    former: ['rover', 'roveren', 'rovere', 'roverne', 'roverens'],
    tekst: 'En robotbil, der kører rundt på en anden planet eller måne og undersøger den. Den styres fra Jorden, men signalerne er minutter om at nå frem, så den skal klare meget selv. Curiosity og Perseverance er rovere på Mars.',
  },
  {
    id: 'delta', ord: 'Delta',
    former: ['delta', 'deltaet', 'deltaets', 'deltaer'],
    tekst: 'En vifte af sand og mudder, som en flod lægger, hvor den løber ud i en sø eller et hav og mister farten. Navnet kommer fra det græske bogstav Δ (delta), for Nilens delta er trekantet. Mange andre deltaer har en anden form.',
  },
  {
    id: 'biospor', ord: 'Biospor',
    former: ['biospor', 'biosporet', 'biosignatur', 'biosignaturer'],
    tekst: 'Et spor, som kun liv eller næsten kun liv kan lave, fx bestemte stoffer, mønstre eller fossiler. Det kaldes også en biosignatur. Et muligt biospor kan også være lavet uden liv, så forskerne skal udelukke det, før de kan sige, at de har fundet liv.',
  },
  // M6b (Phobos og Deimos), faktatjekket 30. oktober 2026 (docs/fakta-solsystemet.md, "Faktatjek M6b")
  {
    id: 'bundet-rotation', ord: 'Bundet rotation',
    former: ['bundet rotation', 'bundne rotation'],
    tekst: 'Når en måne drejer én gang om sig selv, mens den runder sin planet én gang. Så vender den altid samme side mod planeten. Vores Måne, Phobos og Deimos gør det, og Pluto og Charon er bundet begge veje. Tidevandskraften har bremset deres drejning.',
  },
  {
    id: 'regolit', ord: 'Regolit',
    former: ['regolit', 'regolitten'],
    tekst: 'Løst støv, grus og sten, som dækker overfladen på Månen, Mars, asteroider og små måner. Det meste er knust af nedslag fra meteoritter gennem meget lang tid. På Mars har vind og vejr også været med.',
  },
  {
    id: 'tidevandskraft', ord: 'Tidevandskraft',
    former: ['tidevandskraft', 'tidevandskraften', 'tidevandskræfter', 'tidevandskræfterne'],
    // Solen giver ca. en tredjedel af tidevandet på Jorden
    tekst: 'Forskellen i tyngdekraften fra et andet legeme på den nære og den fjerne side. Den strækker legemet lidt. Sådan giver Månen og Solen ebbe og flod på Jorden. Tidevandskraften kan også bremse en måne eller rive den i stykker, hvis den kommer for tæt på.',
    // Kilder: docs/fakta-ordbog.md, "Tidevandskraft". Solens træk / Månens ≈ (27,1·10⁶) · (1/389)² ≈ 180. Tidevand ∝ M/d³: Solens er ca. 0,46 af Månens.
    mere: [
      ['Hvorfor er der også flod på den side, der vender væk fra Månen?', 'Månen trækker hårdest i det vand, der er tættest på den, lidt svagere i Jordens midte og svagest i vandet på den fjerne side. Så Jorden bliver strakt en lille smule i begge retninger: Vandet på den nære side trækkes mod Månen, og vandet på den fjerne side bliver så at sige hængende. Derfor er der to buler af vand, og fordi Jorden drejer, har de fleste steder flod to gange i døgnet.'],
      ['Hvorfor giver Månen mere tidevand end Solen, når Solen trækker hårdere?', 'Det, der tæller, er ikke, hvor hårdt der trækkes, men forskellen mellem Jordens to sider. Solen er ca. 390 gange længere væk end Månen, så set fra Solen er Jordens to sider næsten lige langt væk, og forskellen bliver lille. Solens tidevand er derfor kun knap halvt så stort som Månens. Ved nymåne og fuldmåne trækker de i samme retning, og så bliver tidevandet ekstra stort.'],
    ],
  },
  // Jupiter J4, faktatjekket 7. november 2026 (docs/fakta-solsystemet.md, "Faktatjek J4")
  {
    id: 'zone', ord: 'Zone',
    former: ['zone', 'zonen', 'zoner', 'zonerne'],
    tekst: 'Et lyst bånd af skyer, der går hele vejen rundt om Jupiter eller Saturn. Mellem de lyse zoner ligger mørkere bånd, der kaldes bælter. Mellem båndene blæser jetstrømme skiftevis mod øst og mod vest.',
  },
  {
    id: 'baelte', ord: 'Bælte',
    former: ['bælte', 'bæltet', 'bælter', 'bælterne'],
    tekst: 'Et mørkere bånd af skyer, der går hele vejen rundt om Jupiter eller Saturn, mellem to lyse zoner. På Jupiter er bælterne mørkt orange.',
  },
  {
    id: 'jetstroem', ord: 'Jetstrøm',
    former: ['jetstrøm', 'jetstrømmen', 'jetstrømme', 'jetstrømmene'],
    // Vores måling i Hubbles kort: ca. 149 m/s ved 24° N (js/data/vinde-jupiter.js). NASA: "over a dozen prevailing winds"
    tekst: 'En smal flod af meget hurtig vind højt oppe i luften. Jorden har også jetstrømme, og fly kan få medvind af dem. På Jupiter blæser over et dusin jetstrømme skiftevis mod øst og mod vest, den hurtigste med ca. 150 meter i sekundet.',
  },
  {
    id: 'antikyklon', ord: 'Antikyklon',
    former: ['antikyklon', 'antikyklonen', 'antikykloner', 'antikyklonerne'],
    tekst: 'Et højtryk, som vinden drejer rundt om. Den drejer den modsatte vej af en cyklon: med uret på den nordlige halvkugle og mod uret på den sydlige. Den Store Røde Plet på Jupiter er en antikyklon.',
  },
  {
    id: 'cyklon', ord: 'Cyklon',
    former: ['cyklon', 'cyklonen', 'cykloner', 'cyklonerne'],
    tekst: 'Et lavtryk, som vinden drejer rundt om: mod uret på den nordlige halvkugle og med uret på den sydlige. Orkaner er kraftige cykloner. Ved Jupiters poler står kæmpestore cykloner i en ring om en cyklon i midten.',
  },
  {
    id: 'resonans', ord: 'Resonans',
    former: ['resonans', 'resonansen', 'resonanser'],
    tekst: 'Når ting svinger eller kredser i et fast talforhold og giver hinanden et lille skub igen og igen på samme sted, som når man skubber en gynge i takt. Io, Europa og Ganymedes er i resonans: Io går fire omgange, mens Ganymedes går én.',
  },
  {
    id: 'isgigant', ord: 'Isgigant',
    former: ['isgigant', 'isgiganten', 'isgiganter', 'isgiganterne'],
    // UN5. Kilder: fakta-solsystemet/del6, fælde 2 ("is" er varme væsker), og Wikipedia "Neptune" (kappen af vand, ammoniak og metan)
    tekst: 'En stor planet som Uranus og Neptun. Yderst er der luft af brint og helium, men inde i dem er der mest vand, ammoniak og metan. Astronomer kalder dem "is", men inde i planeten er de varme, tætte væsker.',
  },
  {
    id: 'ringbue', ord: 'Ringbue',
    former: ['ringbue', 'ringbuen', 'ringbuer', 'ringbuerne'],
    // UN5. Neptuns Adams-ring (NSSDC, Wikipedia "Rings of Neptune")
    tekst: 'Et stykke af en planetring, hvor støvet er samlet i en klump i stedet for at være spredt hele vejen rundt. Neptuns yderste ring har buer. Voyager 2 så fem i 1989.',
  },
  {
    id: 'nordlys', ord: 'Nordlys',
    former: ['nordlys', 'nordlyset'],
    // Jupiter: "hundreds of times brighter than those seen on Earth" (Webb 2025, Hubble 2016), fakta del 5, A7
    tekst: 'Lys højt oppe i luften nær polerne. Ladede partikler bliver ført ned mod polerne af planetens magnetfelt og rammer luften, så den lyser. På Jorden kommer partiklerne fra Solen. Jupiters nordlys er hundredvis af gange kraftigere end Jordens.',
    // Kilder: docs/fakta-ordbog.md, "Nordlys"
    mere: [
      ['Hvorfor er det grønt og rødt?', 'Hvert stof i luften lyser med sine egne farver. Det grønne, som er det mest almindelige, kommer fra oxygenatomer over 100 km oppe. Oxygen kan også lyse rødt, men så skal atomet være i fred længe, før det sender lyset ud, og det er det kun højere oppe, hvor luften er meget tynd. Længere nede støder det ind i andre atomer først. Nitrogen giver blå og violette kanter forneden.'],
      ['Hvorfor kun nær polerne?', 'Jordens magnetfelt er et skjold, der leder de ladede partikler uden om Jorden. Men ved polerne går magnetfeltets linjer ned i Jorden, og partiklerne kan følge dem ned. Derfor lyser nordlyset typisk i en ring rundt om hver af de magnetiske poler, fx over Nordnorge og Island. Ved kraftige solstorme bliver ringen større, og så kan man se nordlys i Danmark, som i maj 2024.'],
    ],
  },
  {
    id: 'ultraviolet', ord: 'Ultraviolet lys',
    former: ['ultraviolet', 'ultraviolette', 'uv-lys'],
    // J5 (Jupiters nordlys). Bølgelængden ca. 10-400 nm, kortere end violet lys (ca. 380-400 nm)
    tekst: 'Lys med kortere bølgelængde end det violette lys, vi kan se. Vores øjne kan ikke se det, men det er det, der giver solskoldning. Rumteleskopet Hubble kan se det, og Jupiters nordlys lyser kraftigt i ultraviolet lys.',
  },
  {
    id: 'infrarod', ord: 'Infrarødt lys',
    former: ['infrarødt', 'infrarød', 'infrarøde'],
    // W6 (Ny stjerne). Bølgelængden fra ca. 700 nm til ca. 1 mm, længere end rødt lys. Varme ting lyser mest i infrarødt.
    tekst: 'Lys med længere bølgelængde end det røde lys, vi kan se. Vores øjne kan ikke se det, men vi kan mærke det som varme. Rumteleskoper som James Webb kan se infrarødt lys, og det kommer igennem støvet i de kolde skyer, hvor stjerner bliver født.',
  },
  {
    id: 'superrotation', ord: 'Superrotation',
    former: ['superrotation', 'superrotationen'],
    // Venus V2. Kilder: fakta-solsystemet/del7, afsnit 3, og vindene målt i Akatsukis billeder (js/data/vinde-venus.js)
    tekst: 'Når luften om en planet drejer rundt meget hurtigere end planeten selv. På Venus suser toppen af skyerne rundt på ca. 4 jorddøgn, mens Venus selv er 243 jorddøgn om at dreje én gang.',
  },
  {
    id: 'radar', ord: 'Radar',
    former: ['radar', 'radaren', 'radarens'],
    // Venus V5. Magellan kortlagde 98 % af Venus med radar fra 1990 til 1992 (NASA, Fables tjek E18)
    tekst: 'En måde at "se" med radiobølger. Man sender bølgerne ud og måler, hvad der kommer tilbage, og hvor lang tid det tager. Radiobølger går gennem skyer, så rumsonden Magellan kunne kortlægge jorden på Venus gennem de tykke skyer.',
  },
  {
    id: 'drivhuseffekt', ord: 'Drivhuseffekt',
    former: ['drivhuseffekt', 'drivhuseffekten'],
    // Venus V5. NSSDC: Jorden ca. 288 K mod 254-255 K uden drivhuseffekt (ca. 33 °C), Venus 737 K mod 226,6 K (510 °C)
    tekst: 'Når luften lukker sollyset ind, men holder på varmen, som jorden stråler ud igen. Kuldioxid og vanddamp gør det. På Jorden gør drivhuseffekten det ca. 33 °C varmere. På Venus gør den tykke luft af kuldioxid jorden over 500 °C varmere.',
  },
  {
    id: 'solplet', ord: 'Solplet',
    former: ['solplet', 'solpletten', 'solpletter', 'solpletterne'],
    // Solen (feedback nr. 3, 16. november 2026): kernen ca. 3.800-4.000 K mod overfladens 5.772 K
    tekst: 'Et mørkt område på Solens overflade. Det er ca. 2.000 °C køligere end resten, fordi stærke magnetfelter bremser den varme gas nedefra. En solplet kan være større end Jorden og lever typisk fra dage til uger.',
  },
  // Solsystemets overblik, forløbet "Rundt om Solen" (15. november 2026). Kilder: NASA "Asteroids: Facts" (under Månens
  // masse, 1,1-1,9 mio. over 1 km), "Kuiper Belt: Facts" (30 til ca. 50 AU, en kilde til kometer, Pluto blandt de største)
  // og "Dwarf Planets" (IAU 2006, fem dværgplaneter). Planet og bane er så almindelige, at de kun får prikker i forløbets linje.
  {
    id: 'planet', ord: 'Planet', kunI: '.fl-tekst',
    former: ['planet', 'planeten', 'planeter', 'planeterne'],
    tekst: 'En stor, rund klode, der går rundt om en stjerne. Solen har otte: Merkur, Venus, Jorden, Mars, Jupiter, Saturn, Uranus og Neptun. En planet er så tung, at den har ryddet sin bane for andre store kloder.',
  },
  {
    id: 'bane', ord: 'Bane', kunI: '.fl-tekst',
    former: ['bane', 'banen', 'baner', 'banerne'],
    tekst: 'Den vej, en klode følger rundt om en anden, fx Jorden rundt om Solen eller Månen rundt om Jorden. Banerne er ellipser (lidt flade cirkler), men Jordens er næsten rund.',
  },
  // Newtons bog (22. december 2026, docs/drejebog-newton.md afsnit 12): kun i turens linje (kunI), for "tyngde" står i mange tekster
  {
    id: 'tyngdekraft', ord: 'Tyngdekraft', kunI: '.fl-tekst',
    former: ['tyngdekraft', 'tyngdekraften', 'tyngde', 'tyngden'],
    tekst: 'Alt stof trækker i alt andet stof. Jo mere stof, jo hårdere, og jo længere væk, jo svagere. Tyngdekraften (eller bare tyngden) får en sten til at falde og holder Månen i dens bane om Jorden.',
  },
  {
    id: 'dvaergplanet', ord: 'Dværgplanet',
    former: ['dværgplanet', 'dværgplaneten', 'dværgplaneter', 'dværgplaneterne'],
    tekst: 'En klode, der går rundt om Solen og er næsten rund, men som ikke har ryddet sin bane for andre kloder. Pluto blev kaldt en dværgplanet i 2006. Ceres i asteroidebæltet og Eris er også dværgplaneter.',
  },
  {
    id: 'asteroidebaelte', ord: 'Asteroidebælte',
    former: ['asteroidebælte', 'asteroidebæltet'],
    tekst: 'Et bredt bælte mellem Mars og Jupiter, hvor de fleste asteroider (små klippekloder) går rundt om Solen. Der er millioner af dem, men der er langt imellem dem. Alle tilsammen vejer mindre end Månen.',
  },
  {
    id: 'meteorit', ord: 'Meteorit',
    former: ['meteorit', 'meteoritten', 'meteoritter', 'meteoritterne'],
    tekst: 'En sten fra rummet, der er faldet ned på Jorden. Lysstriben på himlen, mens den falder, hedder en meteor. De fleste meteoritter er stumper af asteroider, og nogle få kommer fra Månen og Mars.',
  },
  {
    id: 'kuiperbaelte', ord: 'Kuiperbælte',
    former: ['kuiperbælte', 'kuiperbæltet'],
    tekst: 'Et bælte af iskolde småkloder uden for Neptuns bane, ca. 30 til 50 gange så langt fra Solen som Jorden. Pluto er en af de største. Nogle kometer kommer derfra.',
  },
  // Opdagelserne, forløbet "Saturns ører" (H2, 16. november 2026, docs/drejebog-huygens.md afsnit 9). Kun i forløbets linje
  // indtil videre. "anagram" kom i H3 (17. november 2026, trin 4 "Hemmeligheden").
  {
    id: 'linse', ord: 'Linse', kunI: '.fl-tekst',
    former: ['linse', 'linsen', 'linser', 'linserne'],
    tekst: 'Et stykke slebet glas med krumme sider, der bøjer lyset. I en kikkert samler en stor linse forrest lyset til et billede, og en lille linse ved øjet forstørrer det. Jo bedre linserne er slebet, jo skarpere bliver billedet.',
  },
  // Huygens' anagram: skriftet dateret 5. marts 1656, sætningen afsløret i Systema Saturnium 1659 (fakta-videnskabsfolk/huygens.md)
  {
    id: 'anagram', ord: 'Anagram', kunI: '.fl-tekst',
    former: ['anagram', 'anagrammet', 'anagrammer', 'anagrammerne'],
    tekst: 'Et ord eller en sætning, hvor bogstaverne er byttet rundt, fx "toner" og "noter". Før i tiden kunne en forsker gemme en opdagelse i et anagram og afsløre sætningen senere. Så kunne forskeren bevise at have vidst det først. Det gjorde Huygens i 1656.',
  },
  // Curies bog, gåden "Følg strålingen" (C4, 24. december 2026). De samme ord som i bogen. Kilder: docs/fakta-videnskabsfolk/curie.md afsnit 3
  {
    id: 'begblende', ord: 'Begblende',
    former: ['begblende', 'begblenden'],
    tekst: 'En sort, tung malm med uran i. En malm er en sten, man kan få metal ud af. I 1898 fandt Marie og Pierre Curie to nye grundstoffer i begblende: polonium og radium. I dag hedder den også uraninit.',
  },
  // Tychos bog, forløbet "Den nye stjerne" (T2, 19. november 2026, docs/drejebog-tycho.md afsnit 12, faktatjekket). Kun i
  // forløbets linje, så Kosmos' tekster om supernovaer ikke får prikker. Supernova: lysstærkere end 100 millioner sole
  // (vores udregning: type Ia topper ved absolut størrelse ca. -19,3, ca. 4 milliarder sole, og en kæmpestjerne, der falder
  // sammen, ved ca. -16 til -18, ca. 200 millioner til 1 milliard sole. Solen er +4,8)
  {
    id: 'parallakse', ord: 'Parallakse', kunI: '.fl-tekst',
    former: ['parallakse', 'parallaksen', 'parallakser'],
    tekst: 'Når noget ser ud til at flytte sig mod baggrunden, fordi man ser det fra et andet sted. Jo tættere på, jo mere flytter det sig. Prøv med tommelfingeren og ét øje ad gangen. Astronomer måler afstande sådan.',
  },
  {
    id: 'supernova', ord: 'Supernova', kunI: '.fl-tekst',
    former: ['supernova', 'supernovaen', 'supernovaer', 'supernovaerne'],
    tekst: 'En stjerne, der eksploderer. I nogle uger lyser den stærkere end hundrede millioner sole. Det sker, når en hvid dværg bliver for tung, eller når kernen i en kæmpestjerne falder sammen.',
  },
  // Rømers bog, forløbet "Himlens ur" (R2, 28. november 2026, docs/drejebog-roemer.md afsnit 12, faktatjekket). Kun i
  // forløbets linje, så Kosmos' og Solsystemets tekster om sol- og måneformørkelser ikke får prikker
  {
    id: 'formoerkelse', ord: 'Formørkelse', kunI: '.fl-tekst',
    former: ['formørkelse', 'formørkelsen', 'formørkelser', 'formørkelserne'],
    tekst: 'Når et himmellegeme bliver mørkt eller skjult, fordi det kommer ind i et andets skygge, eller noget kommer foran det. Ved en måneformørkelse er Månen i Jordens skygge. Jupiters måner bliver formørket, når de går ind i Jupiters skygge.',
  },
  // Einsteins bog, forløbet "Lige hurtigt for alle" (E2, 21. november 2026, docs/drejebog-einstein.md afsnit 14, faktatjekket
  // i afsnit 15). Kun i forløbets linje, så Kosmos' Rumtid og Rejsen i tid ikke får prikker. Den særlige relativitetsteori er
  // fra 1905 (Annalen der Physik 17, s. 891-921, og 18, s. 639-641), den almene fra 25. november 1915 (Sitzungsberichte,
  // s. 844-847). Ure går langsommere tæt på tunge ting: Einstein 1916 (Annalen 49, s. 820)
  {
    id: 'relativitetsteori', ord: 'Relativitetsteori', kunI: '.fl-tekst',
    former: ['relativitetsteori', 'relativitetsteorien', 'relativitetsteoriens'],
    tekst: 'Einsteins teori om tid, rum og tyngde. Den særlige (1905) siger, at lyset er lige hurtigt for alle, så ure, der farer af sted, går langsommere, og masse er energi. Den almene (1915) siger, at tyngdekraft er krum rumtid.',
  },
  // Opslag 4 og 5 i Einsteins bog (E4, 22. november 2026, drejebogen afsnit 14, faktatjekket i afsnit 15): masse som træghed
  // (Einsteins eget ord "Trägheit", s. 639-641, fælden: ikke "hvor meget stof"), og feltligningen (s. 845, "zehn
  // Gleichungen"). Kun i forløbets linje og i forordet til opslaget (data-ord-kun i js/bog-ligning.js)
  {
    id: 'feltligning', ord: 'Feltligning', kunI: '.fl-tekst, .lg-forord-tekst',
    former: ['feltligning', 'feltligningen', 'feltligningens', 'feltligninger', 'feltligningerne'],
    tekst: 'Einsteins ligning fra 1915 for tyngdekraften. Den siger, hvordan energi og stof krummer rumtiden. Man kan ikke bare sætte tal ind: De ti ligninger, den gemmer, skal løses, og det kræver matematik fra universitetet.',
  },
  {
    id: 'masse', ord: 'Masse', kunI: '.fl-tekst, .lg-forord-tekst',
    former: ['masse', 'massen', 'massens'],
    tekst: 'Et mål for, hvor svært noget er at sætte i gang eller standse. Jo større masse, jo tungere er det på Jorden. Einstein viste, at masse er en form for energi: Mister noget energi, får det en lillebitte smule mindre masse.',
  },
  {
    id: 'rumtid', ord: 'Rumtid', kunI: '.fl-tekst',
    former: ['rumtid', 'rumtiden', 'rumtidens'],
    tekst: 'Rummets tre retninger og tiden set som én helhed. Ifølge Einstein krummer tunge ting rumtiden, og det mærker vi som tyngdekraft: Ting følger krumningen, og ure går langsommere tæt på tunge ting.',
  },
  // Merkur MP2 (17. november 2026, docs/drejebog-merkur-pluto.md afsnit 4). Soldøgn: NSSDC (Merkur 4.222,6 timer =
  // 175,94 døgn, Jorden 24 timer, stjernedøgnet 23,93 timer). Sublimation: tøris (CO₂) ved almindeligt tryk, og hullerne
  // på Merkur (NASA, "Hollows on Mercury": måske tab af flygtige stoffer). Pluto bruger det i MP3-MP4.
  {
    id: 'soldoegn', ord: 'Soldøgn',
    former: ['soldøgn', 'soldøgnet', 'soldøgnets'],
    tekst: 'Tiden fra én solopgang til den næste. På Jorden er det 24 timer, lidt mere end én omgang om sig selv, for Jorden går samtidig et stykke rundt om Solen. På Merkur er et soldøgn 176 jorddøgn, mens en omgang om sig selv kun tager 59.',
  },
  {
    id: 'sublimation', ord: 'Sublimation',
    former: ['sublimation', 'sublimationen', 'sublimerer', 'sublimere'],
    tekst: 'Når et fast stof bliver direkte til luftart uden at smelte først. Tøris gør det ved stuetemperatur. På Merkur forsvinder noget i klippen måske sådan i solheden, og så synker jorden og giver lyse huller.',
  },
  // Pluto MP3 (17. november 2026, docs/drejebog-merkur-pluto.md afsnit 4). Tyngdepunktet: 2.126 km fra Plutos midte,
  // regnet fra NSSDC's masser og afstand (del 8, afsnit 2 og 12). Jorden og Månen: ca. 4.700 km fra Jordens midte.
  {
    id: 'faelles-tyngdepunkt', ord: 'Fælles tyngdepunkt',
    former: ['fælles tyngdepunkt', 'fælles tyngdepunkter'],
    tekst: 'Det punkt, to himmellegemer kredser om sammen. Det ligger nærmest det tungeste. Jordens og Månens ligger inde i Jorden. Pluto og Charons ligger ude i rummet, ca. 940 km over Plutos overflade, fordi Charon er så stor i forhold til Pluto.',
  },
  // Pluto MP4 (17. november 2026): Wright Mons, sandsynligvis en isvulkan (Wikipedia "Wright Mons", Singer m.fl. 2022)
  {
    id: 'isvulkan', ord: 'Isvulkan',
    former: ['isvulkan', 'isvulkanen', 'isvulkaner'],
    tekst: 'En vulkan på en iskold klode, hvor der kommer vand, blød is eller andre kolde stoffer op nedefra i stedet for smeltet sten. Man tror, at Wright Mons på Pluto er en isvulkan.',
  },
  // Spor Måner, "Under isen" trin 2 (docs/drejebog-maaner.md afsnit 14). Skrevet her først, Strøm og magneter bruger det.
  {
    id: 'magnetfelt', ord: 'Magnetfelt',
    former: ['magnetfelt', 'magnetfeltet', 'magnetfelter', 'magnetfelterne', 'magnetfelts', 'magnetfeltets'],
    tekst: 'Det område rundt om en magnet eller en elektrisk strøm, hvor en kompasnål bliver drejet. Jorden og Jupiter har store magnetfelter. Når et magnetfelt ændrer sig, kan det sætte strøm i gang i noget, der leder strøm, fx salt vand.',
  },
  // Strøm og magneter, turens trin 1 (docs/fakta-strom-og-lys.md afsnit 2). Kun i turene, for "strøm" står rigtig mange steder.
  {
    id: 'stroem', ord: 'Strøm', kunI: '.fl-tekst',
    former: ['strøm', 'strømmen', 'ampere'],
    tekst: 'Elektrisk ladning, der flytter sig. I en ledning af metal er det elektroner, der bliver skubbet frem i en lang række. Man måler strøm i ampere: 1 ampere er ca. 6 milliarder milliarder elektroner i sekundet.',
  },
  // Strøm og magneter, turens trin 4 (docs/fakta-strom-og-lys.md afsnit 5). Kun i den del, for "spole" er også at spole tiden.
  {
    id: 'spole', ord: 'Spole', kunI: '#strom .fl-tekst',
    former: ['spole', 'spolen'],
    tekst: 'En ledning, der er viklet rundt i mange ringe. Løber der strøm i den, virker den som en magnet. Og bevæger en magnet sig ind i den eller ud af den, bliver der skubbet strøm gennem ledningen.',
  },
  // Strøm og magneter, turens trin 5 (docs/fakta-strom-og-lys.md afsnit 5)
  {
    id: 'generator', ord: 'Generator',
    former: ['generator', 'generatoren', 'generatorer', 'generatorerne'],
    tekst: 'En maskine, der laver bevægelse om til strøm. Indeni drejer en magnet tæt forbi spoler af ledning, så elektronerne i ledningen bliver skubbet frem og tilbage. Vind, vand eller damp kan dreje den.',
  },
  // Strøm og magneter, laboratoriets "Elektromagneten" (docs/fakta-strom-og-lys.md afsnit 3)
  {
    id: 'elektromagnet', ord: 'Elektromagnet',
    former: ['elektromagnet', 'elektromagneten', 'elektromagneter', 'elektromagneterne'],
    tekst: 'En magnet, man kan tænde og slukke. Den er en spole af ledning, oftest med jern i midten. Når der løber strøm i spolen, bliver jernet magnetisk, og når strømmen slukkes, forsvinder næsten al magnetismen igen.',
  },
  // Strøm og magneter, laboratoriets "Dynamoen" (docs/fakta-strom-og-lys.md afsnit 5)
  {
    id: 'induktion', ord: 'Induktion',
    former: ['induktion', 'induktionen'],
    tekst: 'Når magnetfeltet gennem en spole ændrer sig, bliver elektronerne i ledningen skubbet, så der kan løbe strøm. Det sker fx, når man flytter en magnet ind og ud af spolen. Det er sådan, en generator virker.',
  },
  {
    id: 'vekselstroem', ord: 'Vekselstrøm',
    former: ['vekselstrøm', 'vekselstrømmen'],
    tekst: 'Strøm, der hele tiden skifter retning. Strømmen i stikkontakten i Danmark skifter retning 100 gange i sekundet. Strømmen fra et batteri løber den samme vej hele tiden og hedder jævnstrøm.',
  },
  // Spor Måner, "Under isen" trin 3 (docs/drejebog-maaner.md afsnit 14). Over 100: Porco m.fl. 2014 (101 gejsere).
  {
    id: 'fontaene', ord: 'Fontæne',
    former: ['fontæne', 'fontænen', 'fontæner', 'fontænerne', 'fontænernes'],
    tekst: 'Vand og is, der sprøjter ud i rummet gennem revner i isen på en måne. Vandet kommer fra et hav under isen. Enceladus har over 100 fontæner ved sydpolen.',
  },
  // Triton ved Neptun (docs/fakta-solsystemet/del6b-triton.md)
  {
    id: 'gejser', ord: 'Gejser',
    former: ['gejser', 'gejseren', 'gejsere', 'gejserne', 'gejsernes'],
    tekst: 'Et sted, hvor noget sprøjter op af jorden. På Island er det varmt vand og damp. På Neptuns måne Triton så Voyager 2 mørkt stof stige ca. 8 km op fra isen, selv om der er ca. −235 °C.',
  },
  // Spor Måner, "Land med Huygens" trin 3 (docs/drejebog-maaner.md afsnit 14). Metan koger ved ca. −162 °C og fryser ved ca.
  // −182 °C (ved Jordens lufttryk), så ved Titans ca. −179 °C kan den være flydende. Regn og søer: fakta-maaner-liv.md afsnit 3.
  {
    id: 'metan', ord: 'Metan',
    former: ['metan', 'metanen', 'metans'],
    tekst: 'En gas af carbon og hydrogen (CH₄). Det meste af naturgassen er metan. På Titan er det så koldt (ca. −179 °C), at metan kan være flydende: Det regner med metan, og der er søer af metan og ethan.',
  },
  // Navnene i "Stå på månerne" (jeres ønske 8. december 2026: navnene skal forklares i programmet). Hvert navn er tjekket
  // mod IAU's navneliste (planetarynames.wr.usgs.gov, 8. december 2026): Conamara Chaos (Feature 1282, "Rugged part of
  // western Ireland", keltisk; Europas chaos-områder: "Places associated with Celtic myths"), Damascus Sulcus (14252,
  // byen i "Tusind og én nat" i Burtons oversættelse; Enceladus: "People and places from Burton's Arabian Nights"),
  // Vid Flumina (15088, "In Norse mythology, a broad river of the ice-cold poisonous Elivagar system"; Titans flumina:
  // "Names of mythical or imaginary rivers") og Ligeia Mare (14400, "One of the sirens in Greek mythology"; Titans maria:
  // "Sea creatures from myth and literature"). De latinske ord efter IAU's ordliste (Descriptor Terms): chaos "broken
  // terrain", sulcus "furrows and ridges", flumen "channel on Titan that might carry liquid", mare "sea". De fire
  // tigerstriber: Alexandria, Cairo, Baghdad og Damascus Sulcus (IAU).
  {
    id: 'conamara', ord: 'Conamara Chaos',
    former: ['conamara chaos', 'conamara'],
    tekst: 'Et område på Europa, hvor isen er brudt op i flager. Det er opkaldt efter Connemara (på irsk Conamara), et vildt og klippefyldt landskab i det vestlige Irland. Den slags steder på Europa har keltiske navne, og "chaos" betyder her opbrudt, rodet jord.',
  },
  {
    id: 'damascus', ord: 'Damascus Sulcus',
    former: ['damascus sulcus'],
    tekst: 'En af de fire lange revner ved Enceladus\' sydpol. De hedder Alexandria, Cairo, Baghdad og Damascus (Damaskus) efter byer i eventyrene "Tusind og én nat", som alle navnene på Enceladus kommer fra. "Sulcus" er latin for fure.',
  },
  {
    id: 'vid-flumina', ord: 'Vid Flumina',
    former: ['vid flumina'],
    tekst: 'Floderne ved Titans hav Ligeia Mare. Vid er en bred flod i nordisk mytologi, en af de iskolde, giftige floder Élivågar. "Flumina" er latin for floder, og Titans floder er opkaldt efter floder fra myter og fortællinger.',
  },
  {
    id: 'ligeia-mare', ord: 'Ligeia Mare',
    former: ['ligeia mare'],
    tekst: 'Titans næststørste hav, mest af flydende metan. Ligeia er en af sirenerne i græsk mytologi, som lokkede sømænd til sig med deres sang. "Mare" er latin for hav, og Titans have er opkaldt efter havvæsner fra myter og bøger.',
  },
];
