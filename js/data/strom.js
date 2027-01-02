// Strøm og magneter (#strom, docs/plan-strom.md): fysikken bag kompasnålen og laboratoriets tekster. Uden Three.js, så det kan
// testes i Node. Fakta: docs/fakta-strom-og-lys.md afsnit 2-4 og 10 og drejebogens afsnit 5 og 8.
//
// Retningerne er scenens: +x er mod nord (til højre), +z er mod øst (hen mod kameraet), +y er op. 1 i scenen er 1 cm.
// Strøm med fortegn: + er den aftalte retning mod syd (fra højre til venstre i ledningen), så nålens røde ende svinger ud mod kameraet.
// Vender man batteriet, er strømmen −.

export const JORDFELT = 16.8; // µT, Jordens vandrette felt i København (IGRF-14, 14. november 2026)
export const AFSTAND = 2; // cm fra ledningen ned til nålen
export const STRØM = 1.7; // A: det giver 45° ved 2 cm
export const STRØM_MAX = 5;
export const AFSTANDE = [1, 5]; // cm: så tæt på og så langt fra kan ledningen trækkes

// Trådens felt i µT: μ₀I/(2πr). Med A og cm er det 20 · I / r
export const trådFelt = (strøm, cm) => (20 * strøm) / cm;

// Feltet ved nålen lige under ledningen, vandret: { nord, øst } i µT. drejet: ledningens retning i grader væk fra nord-syd
// (0: langs nålen, 90: på tværs af den). Under ledningen er feltet vinkelret på den, så det er ledningens retning drejet en kvart omgang.
export function feltVedNål({ strøm, cm = AFSTAND, drejet = 0, jord = JORDFELT }) {
  const b = trådFelt(strøm, cm);
  const v = (drejet * Math.PI) / 180;
  return { nord: jord - b * Math.sin(v), øst: b * Math.cos(v) };
}

// Nålens retning, når den er faldet til ro, i grader fra nord (+ mod øst). Den kan også vende helt om (180°)
export function udslag(tilstand) {
  const { nord, øst } = feltVedNål(tilstand);
  return (Math.atan2(øst, nord) * 180) / Math.PI;
}

// Nålen svinger som en dæmpet svingning: Feltet drejer den tilbage mod sin retning, og jo stærkere felt, jo hurtigere.
// n: { v, fart } i radianer. felt: { nord, øst } i µT. SVING er tiden for et helt sving i Jordens felt alene.
export const SVING = 1.9; // sekunder
export const DÆMP = 0.85; // pr. sekund: så hurtigt dør svinget ud
export function svingNål(n, { nord, øst }, dt) {
  const w2 = ((2 * Math.PI) / SVING) ** 2 / JORDFELT;
  const trin = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / trin;
  for (let i = 0; i < trin; i++) {
    const kraft = w2 * (øst * Math.cos(n.v) - nord * Math.sin(n.v)) - 2 * DÆMP * n.fart;
    n.fart += kraft * h;
    n.v += n.fart * h;
  }
  return n;
}
export const iRo = (n, felt) => Math.abs(n.fart) < 0.03 && Math.abs(Math.sin(n.v - Math.atan2(felt.øst, felt.nord))) < 0.02;

// Ledningens eget felt i et punkt i fladen på tværs af ledningen (y op, z mod øst, målt fra ledningen): en retning langs ringen
export function ringRetning(y, z, strøm) {
  const r = Math.hypot(y, z) || 1;
  const s = Math.sign(strøm);
  return { y: s * (z / r), z: s * (-y / r) };
}

// ---------- Spolen og stangmagneten (turens trin 4) ----------
// Magneten er regnet som to poler på en linje (akse x, spolens midte er 0). Så meget af magnetens felt går gennem spolen, når
// magnetens midte står ved x: 0 (langt væk) til knap 1 (helt inde), i gennemsnit over spolens ringe.
export const MAGNET = { længde: 5.2, pol: 2.3 }; // cm, pol: fra midten ud til hver pol
export const SPOLE = { længde: 4, radius: 1.3, ringe: 10 };
export const TÆRSKEL = 1.4; // en lysdiode lyser først, når spændingen er høj nok (samme enhed som spænding())
const RINGE = Array.from({ length: SPOLE.ringe }, (_, i) => (((i + 0.5) / SPOLE.ringe) - 0.5) * SPOLE.længde);
const snit = (f) => RINGE.reduce((s, u) => s + f(u), 0) / RINGE.length;
const side = (d) => d / Math.hypot(d, SPOLE.radius);
const side1 = (d) => SPOLE.radius ** 2 / Math.hypot(d, SPOLE.radius) ** 3;
export const gennemSpolen = (x) => snit((u) => (side(u - x + MAGNET.pol) - side(u - x - MAGNET.pol)) / 2);
const ændring = (x) => snit((u) => (side1(u - x - MAGNET.pol) - side1(u - x + MAGNET.pol)) / 2);
const MEST = Math.max(...Array.from({ length: 160 }, (_, i) => Math.abs(ændring(i / 20))));
// Faradays lov: Spændingen er magnetens fart (cm/s) gange, hvor hurtigt feltet i spolen ændrer sig netop dér. + når magneten er på
// vej ind (fra begge sider), − når den er på vej ud. Tallet er farten på det sted, hvor det virker bedst.
export const spænding = (x, fart) => (ændring(x) / MEST) * fart;
// Lampen: 0-1. Den røde lysdiode lyser ved +, den grønne ved −
export const lysstyrke = (u) => (u <= TÆRSKEL ? 0 : 1 - Math.exp(-(u - TÆRSKEL) / 11));
export const leder = (u) => Math.sign(u) * Math.max(0, Math.abs(u) - TÆRSKEL); // strømmen: ingen, før lampen lyser
// Magneten flytter sig fra a til b på dt sekunder, i små skridt, så et hurtigt træk tværs gennem spolen giver begge farver
export function flytMagnet(a, b, dt) {
  const ud = { rød: 0, grøn: 0, strøm: 0 };
  if (a === b || dt <= 0) return ud;
  const trin = Math.max(1, Math.ceil(Math.abs(b - a) / 0.25));
  for (let i = 0; i < trin; i++) {
    const u = spænding(a + ((b - a) * (i + 0.5)) / trin, (b - a) / dt);
    ud.rød = Math.max(ud.rød, lysstyrke(u));
    ud.grøn = Math.max(ud.grøn, lysstyrke(-u));
    ud.strøm += leder(u) / trin;
  }
  return ud;
}

// ---------- Vindmøllen (turens trin 5) ----------
// En magnet på tværs af akslen drejer mellem to spoler, én over og én under. Vinklen er 0, når den røde ende peger på den øverste spole,
// og farten er i radianer i sekundet. Feltet gennem spolerne følger cosinus til vinklen, så spændingen er farten gange sinus:
// + (rød), når den røde ende er på vej hen mod den øverste spole, − (grøn), når den er på vej væk, uanset hvilken vej der drejes.
export const MØLLE = {
  mest: 1.4 * 2 * Math.PI, // højst 1,4 omgange i sekundet, så lampen blinker højst ca. 3 gange i sekundet (hurtige blink kan give anfald ved epilepsi)
  vind: 0.8 * 2 * Math.PI, // farten, når vinden tager over
  styrke: 2.6, // så meget spænding giver 1 radian i sekundet (samme enhed som spænding())
};
export const mølleSpænding = (vinkel, fart) => -Math.sin(vinkel) * fart * MØLLE.styrke;
// Magneten drejer fra vinklen a til b på dt sekunder, i små skridt (som flytMagnet)
export function drejMagnet(a, b, dt) {
  const ud = { rød: 0, grøn: 0, strøm: 0 };
  if (a === b || dt <= 0) return ud;
  const trin = Math.max(1, Math.ceil(Math.abs(b - a) / 0.12));
  for (let i = 0; i < trin; i++) {
    const u = mølleSpænding(a + ((b - a) * (i + 0.5)) / trin, (b - a) / dt);
    ud.rød = Math.max(ud.rød, lysstyrke(u));
    ud.grøn = Math.max(ud.grøn, lysstyrke(-u));
    ud.strøm += leder(u) / trin;
  }
  return ud;
}
// Vingernes fart et øjeblik efter. finger: fingerens fart rundt om navet (null: ingen finger). Den driver kun, når den er hurtigere end
// vingerne eller går den anden vej, så et nyt strøg aldrig bremser. vind: farten, vinden giver (0: vindstille). Uden begge løber de ud på ca. 6 s
export function mølleFart(fart, dt, { finger = null, vind = 0, mest = MØLLE.mest } = {}) {
  const f = finger === null ? 0 : Math.max(-mest, Math.min(mest, finger));
  if (Math.abs(f) > 0.4 && (f * fart <= 0 || Math.abs(f) > Math.abs(fart))) return fart + (f - fart) * (1 - Math.exp(-dt / 0.07));
  if (vind && Math.abs(fart) < Math.abs(vind)) return fart + (vind - fart) * (1 - Math.exp(-dt / 0.9));
  const ned = Math.max(Math.abs(vind), Math.abs(fart) - (0.25 * Math.abs(fart) + 0.55) * dt);
  return Math.sign(fart) * Math.min(Math.abs(fart), ned);
}

// ---------- Dynamoen i laboratoriet ----------
// Spændingen over lampen i volt (panelets tal). En lysdiode lyser først ved ca. 2 V. Derefter løber der hurtigt mere strøm, men spændingen
// over den stiger kun lidt, så tallet ender på ca. 3,4 V. En rigtig spole om en stærk magnet på 1,3 × 0,9 cm giver ca. 0,00003 V pr. ring
// for hver cm/s (regnet med spolens form her). Tallet svarer altså til ca. 47.000 ringe ("Ærligt talt"), og ved 20 cm/s er 3.300 nok til 2 V.
export const LYSER = 2; // V
export function lampeVolt(u) {
  const a = Math.abs(u);
  return a <= TÆRSKEL ? (a / TÆRSKEL) * LYSER : LYSER + 1.4 * lysstyrke(a);
}
export const omgange = (fart) => Math.abs(fart) / (2 * Math.PI); // i sekundet

// ---------- Elektromagneten i laboratoriet ----------
// Det, der tæller, er strømmen gange antallet af ringe (ampere-vindinger): Dobbelt så mange ringe virker som dobbelt så meget strøm.
// Reglen her er enkel: én clips for hver 8. Et rigtigt søm løfter færre, og hvor mange afhænger af, hvor godt de rører det ("Ærligt talt").
// Jernets grænse (mætning) vises ikke: Regnet for et kort søm skal der tusinder af ampere-vindinger til, og her er der højst 200.
export const RINGTAL = [10, 20, 40];
export const CLIPS = { ialt: 30, pr: 8, vægt: 1 }; // på bordet, ampere-vindinger pr. clips, og ca. gram pr. clips
export const løfter = (strøm, ringe) => Math.min(CLIPS.ialt, Math.floor((Math.abs(strøm) * ringe) / CLIPS.pr + 1e-6));
// Så meget af jernets små områder peger samme vej i luppen (0-1)
export const rettetInd = (strøm, ringe) => Math.tanh((Math.abs(strøm) * ringe) / 45);

// ---------- Panelets tekster i laboratoriet ----------
export const PANEL = {
  slukket: { titel: 'Nålen peger mod nord', tekst: 'Der løber ingen strøm, så kun Jordens magnetfelt drejer nålen. Tænd på afbryderen, og se, hvad ledningen kan.' },
  svag: { titel: 'Strømmen skubber lidt', tekst: 'Ledningen med strøm er en svag magnet, og Jorden trækker mest i nålen. Prøv mere strøm, eller træk ledningen tættere på.' },
  lige: { titel: 'Lige stærke', tekst: 'Ledningen trækker nålen på tværs, og Jorden trækker den mod nord. Her er de to næsten lige stærke, så nålen peger midt imellem.' },
  stærk: { titel: 'Ledningen vinder', tekst: 'Ledningens magnetfelt er nu stærkere end Jordens ved nålen. Nålen står næsten på tværs af ledningen, men aldrig helt.' },
  tværs: { titel: 'Nålen bliver stående', tekst: 'Ledningen ligger på tværs af nålen. Så peger dens magnetfelt mod nord eller syd og kan ikke skubbe nålen til siden.' },
  omvendt: { titel: 'Nålen vender om', tekst: 'Ledningen ligger på tværs, og her peger dens magnetfelt mod syd. Det er lige så stærkt som Jordens eller stærkere, så nålen slipper nord.' },
};
// Hvilken tekst passer: efter hvor langt nålen drejer, og om ledningen ligger på tværs
export function panelFor(strøm, grader, tværs = false) {
  const g = Math.abs(grader);
  if (!strøm) return 'slukket';
  if (tværs) return g < 38 ? 'tværs' : 'omvendt';
  return g < 38 ? 'svag' : g <= 52 ? 'lige' : 'stærk';
}
// Elektromagneten: efter strømmen og hvor mange clips den kan løfte
export const ELMAGNET = {
  slukket: { titel: 'Bare et søm af jern', tekst: 'Der løber ingen strøm i spolen, så clipsene bliver liggende. Tænd på afbryderen, og hold øje med luppen.' },
  svag: { titel: 'For svag', tekst: 'Sømmet er en magnet nu, men den er for svag til at løfte en clips. Skru op for strømmen, eller vælg flere ringe.' },
  løfter: { titel: 'Sømmet er en magnet', tekst: 'Spolens magnetfelt gør jernet magnetisk. Hver clips bliver også en lille magnet, så den næste kan hænge i den.' },
  stærk: { titel: 'En stærk elektromagnet', tekst: 'Både strømmen og ringene tæller. Dobbelt så mange ringe virker lige så godt som dobbelt så meget strøm.' },
};
export const elmagnetPanel = (strøm, ringe) => (!strøm ? 'slukket' : løfter(strøm, ringe) < 1 ? 'svag' : løfter(strøm, ringe) < 10 ? 'løfter' : 'stærk');
// Dynamoen: spolen og vindmøllen
export const DYNAMO = {
  stille: { titel: 'Magneten ligger stille', tekst: 'Der er ingen spænding, så lampen er slukket. Træk magneten frem og tilbage, og prøv både langsomt og hurtigt.' },
  svag: { titel: 'Et lille skub', tekst: 'Spændingen er for lav. Lampen skal have ca. 2 volt for at lyse, og et almindeligt AA-batteri giver 1,5. Prøv et hurtigere træk.' },
  lyser: { titel: 'Du laver strøm', tekst: 'Jo hurtigere magneten bevæger sig, jo højere bliver spændingen, og jo stærkere lyser lampen. Farven viser, hvilken vej strømmen løber.' },
  standset: { titel: 'Møllen står stille', tekst: 'Magneten mellem spolerne drejer ikke, så lampen er slukket. Stryg hen over vingerne, eller tænd for vinden.' },
  langsom: { titel: 'Møllen drejer langsomt', tekst: 'Magneten drejer så langsomt, at spændingen er for lav. Lampen skal have ca. 2 volt for at lyse. Giv vingerne mere fart.' },
  kører: { titel: 'Møllen laver strøm', tekst: 'Vingerne drejer magneten forbi spolerne. Strømmen skifter retning to gange på hver omgang, så lampen skifter mellem rødt og grønt.' },
};
// u: den højeste spænding i trækket (spolen) eller på en omgang (møllen), i samme enhed som spænding()
export const spolePanel = (u) => (u < 0.05 ? 'stille' : lampeVolt(u) <= LYSER ? 'svag' : 'lyser');
export const møllePanel = (fart) => (omgange(fart) < 0.02 ? 'standset' : lampeVolt(fart * MØLLE.styrke) <= LYSER ? 'langsom' : 'kører');

// bord: det bord, kortet hører til (naal, elmagnet eller dynamo). link: et link nederst på kortet (js/lag.js)
export const KORT = [
  {
    id: 'orsted', bord: 'naal', spørgsmål: 'Hvordan ved vi det?',
    svar: 'H.C. Ørsted var professor i København. I vinteren 1819-1820 lod han strøm løbe i en metaltråd tæt ved en kompasnål, mens han underviste, og nålen rørte sig. Virkningen var svag, så han prøvede igen med et større batteri og med vidner. I juli 1820 sendte han fire sider på latin til forskere i hele Europa, og allerede i september var forskere i Paris i gang med at undersøge det.',
    link: { tekst: 'Se Ørsteds bog ›', gaa: 'opdagelser:oersted' },
  },
  {
    id: 'tvaers', bord: 'naal', spørgsmål: 'Hvorfor drejer nålen ikke helt på tværs?',
    svar: 'To ting drejer nålen på samme tid. Ledningens magnetfelt vil have den på tværs, og Jordens magnetfelt vil have den til at pege mod nord. Nålen stiller sig midt imellem, tættest på den stærkeste. Jo mere strøm, og jo tættere ledningen er, jo mere drejer den, men Jorden slipper aldrig helt.',
    link: { tekst: 'Hvad er en ampere? ›', gaa: 'volt' },
  },
  {
    // 1 A i 0,75 mm² kobber: 35 cm i timen. Skubbet: 50-99 % af lysets fart
    id: 'fart', bord: 'naal', spørgsmål: 'Hvor hurtigt løber elektronerne?',
    svar: 'Overraskende langsomt. I en almindelig ledning er en elektron flere timer om at flytte sig en meter, så en snegl er hurtigere. Men ledningen er fuld af elektroner hele vejen. Når batteriet skubber til de første, skubber de til de næste, og det skub løber gennem ledningen med over halvdelen af lysets fart. Derfor tænder en lampe med det samme, når du trykker på kontakten.',
    link: { tekst: 'Kig ind i batteriet ›', gaa: 'batteri' },
  },
  {
    // Wikipedia "Electromagnet" og "William Sturgeon": opfundet 1824, vist frem året efter. 7 ounce (ca. 200 g) løftede 9 pund (ca. 4 kg)
    id: 'sturgeon', bord: 'elmagnet', spørgsmål: 'Hvordan ved vi det?',
    svar: 'Få år efter Ørsteds opdagelse, omkring 1824, viklede englænderen William Sturgeon en kobbertråd 18 gange rundt om et stykke jern, der var bøjet som en hestesko. Jernet vejede kun ca. 200 gram. Med strøm fra ét batteri løftede det ca. 4 kilo, og når strømmen blev afbrudt, slap det igen. Omkring 1830 lavede Joseph Henry i USA meget stærkere magneter. Han isolerede ledningen med silke, så der var plads til mange flere ringe.',
  },
  {
    id: 'soem', bord: 'elmagnet', spørgsmål: 'Hvad gør sømmet?',
    svar: 'Jern er delt op i små områder, og hvert område virker som en lille magnet. Normalt peger de hver sin vej, så de ophæver hinanden, og sømmet er ikke magnetisk. Når der løber strøm i spolen, får dens magnetfelt områderne til at pege samme vej. Så trækker de sammen, og magneten bliver meget stærkere, end spolen er alene. Du kan se det i luppen, når du tænder og slukker.',
  },
  {
    id: 'slipper', bord: 'elmagnet', spørgsmål: 'Hvorfor falder clipsene af?',
    svar: 'Uden strøm er der intet, der holder jernets små områder på plads. De fleste af dem falder tilbage og peger hver sin vej igen, så sømmet næsten ikke er en magnet mere. Lidt magnetisme kan blive tilbage, og derfor slipper den sidste clips lidt senere. Det kaldes blødt jern, når det slipper magnetismen så let. Hærdet stål holder meget bedre på den, så det kan blive til en magnet, der varer ved.',
  },
  {
    id: 'stille', bord: 'dynamo', spørgsmål: 'Hvorfor kun, mens magneten bevæger sig?',
    svar: 'Når magneten nærmer sig spolen, går der mere og mere af dens magnetfelt gennem ringene. Når den trækkes væk, bliver det mindre igen. Det er ændringen, der skubber til elektronerne. Ligger magneten stille, er feltet i spolen hele tiden det samme, og så er der intet skub. Det hedder induktion. Du kan også holde magneten stille og flytte spolen. Det virker lige så godt.',
  },
  {
    id: 'faraday', bord: 'dynamo', spørgsmål: 'Hvordan ved vi det?',
    svar: 'Englænderen Michael Faraday opdagede det i 1831. Først viklede han to ledninger om en ring af jern og sendte strøm gennem den ene. Der kom kun strøm i den anden i det øjeblik, han tændte eller slukkede. Senere skød han en stangmagnet hurtigt ind og ud af en spole, ligesom du gør her, og hans måler viste et kort stød af strøm hver gang. Amerikaneren Joseph Henry fandt det samme uafhængigt af ham.',
  },
];

// "Vil du vide mere?" og "Ærligt talt", pr. bord
export const MERE = {
  naal: [
    '<b>Højrehåndsreglen:</b> Tag om ledningen med højre hånd, så tommelfingeren peger med strømmen, fra plus mod minus. Så viser de andre fingre, hvilken vej magnetfeltet går rundt.',
    '<b>Strømmens retning er en aftale:</b> Man siger, at strømmen løber fra plus til minus. Aftalen er fra 1700-tallet, længe før nogen kendte elektronen. Elektronerne løber den anden vej, som du ser i ledningen.',
    '<b>Tallene:</b> Ledningens magnetfelt falder til det halve, når afstanden bliver dobbelt så stor. 1,7 ampere giver ca. 17 mikrotesla 2 cm væk, og det er lige så stærkt som den vandrette del af Jordens magnetfelt i Danmark.',
    '<b>Romagnosi:</b> Italieneren Gian Domenico Romagnosi skrev allerede i 1802 om et batteri, der påvirkede en kompasnål. Næsten ingen lagde mærke til det, og det er uklart, om han så det samme som Ørsted.',
    '<b>Jordens magnetfelt:</b> Dybt nede i Jorden løber der strøm i flydende jern. Den laver det magnetfelt, der får kompasset til at pege mod nord.',
  ],
  elmagnet: [
    '<b>Skrotkranen:</b> En kran på en skrotplads kan løfte tunge bunker af jern med en stor elektromagnet. Når føreren slukker for strømmen, falder jernet af igen. En almindelig magnet kan man ikke slukke.',
    '<b>Døren:</b> Nogle døre holdes lukket af en elektromagnet i karmen. Et kort eller en kode afbryder strømmen, og så er døren åben. Går strømmen i hele huset, slipper magneten også.',
    '<b>MR-skanneren</b> på hospitalet har en kæmpe elektromagnet, som man ligger inde i. I de fleste er magnetfeltet ca. 30.000 gange stærkere end Jordens. Spolen er så kold, at strømmen løber rundt uden modstand.',
    '<b>Der er en grænse:</b> Når næsten alle områder i jernet peger samme vej, hjælper mere strøm næsten ikke. Jernet er mættet. Det sker først ved langt mere strøm, end du har her.',
  ],
  dynamo: [
    '<b>Lenz\' lov:</b> Strømmen i spolen laver sit eget magnetfelt, og det skubber altid imod bevægelsen. Derfor er en cykeldynamo tungere at dreje, når lygten er tændt. Strømmen er altså ikke gratis: Energien i lyset kommer fra din hånd eller fra vinden. Heinrich Lenz skrev loven i 1834.',
    '<b>Vekselstrøm</b> er strøm, der skifter retning igen og igen, som her i møllen. Strømmen i stikkontakten er også vekselstrøm. I Danmark svinger den 50 gange frem og tilbage i sekundet (50 hertz). Et batteri giver jævnstrøm, som løber den samme vej hele tiden.',
    '<b>Flere ringe, mere skub:</b> Hver ring i spolen giver det samme skub, og skubbene lægges sammen. Dobbelt så mange ringe giver derfor dobbelt så høj spænding, og det gør dobbelt så høj fart også.',
    '<b>I køkkenet:</b> Under glasset i et induktionskomfur sidder en spole med vekselstrøm, der skifter retning mange tusinde gange i sekundet. Dens magnetfelt sætter strøm i gang i bunden af gryden. Det er den strøm, der varmer gryden op.',
  ],
};

export const ÆRLIGT = {
  naal: [
    '<b>Elektronerne</b> er tegnet alt for store og alt for hurtige. I en rigtig ledning kravler de. Hele rækken bliver skubbet næsten på én gang, så nålen drejer med det samme alligevel.',
    '<b>De små nåle</b> viser kun ledningens eget magnetfelt. Her er Jordens træk slukket, og nålene kan dreje alle veje. En rigtig kompasnål kan kun dreje rundt på sit bord.',
    '<b>Batteriet</b> leverer den strøm, du vælger. Et rigtigt batteri bliver varmt og hurtigt fladt, når dets to ender forbindes med en ledning. Vil du prøve det selv, så gør det sammen med en voksen, med ét almindeligt AA-batteri, aldrig et genopladeligt eller et med litium. Slip igen efter et par sekunder, for både ledning og batteri kan brænde fingrene.',
  ],
  elmagnet: [
    '<b>Clipsene</b> springer op, selv om sømmet hænger højt over dem. En rigtig elektromagnet af et søm skal næsten røre dem, før de hopper op.',
    '<b>Styrken</b> er regnet med en enkel regel: én clips for hver 8, du får, når du ganger strømmen med antallet af ringe. Et rigtigt søm løfter færre, og det kommer an på, hvordan clipsene hænger.',
    '<b>Luppen</b> viser områderne som små nåle, der drejer. I virkeligheden er det mest grænserne mellem dem, der flytter sig, så de områder, der peger rigtigt, bliver større. Og med så lidt strøm retter kun en lille del af jernet sig ind.',
    '<b>Elektronerne</b> er tegnet alt for store og alt for hurtige, som på de andre borde.',
    '<b>Vil du prøve det selv,</b> så gør det sammen med en voksen: et søm, en isoleret ledning og ét almindeligt AA-batteri, aldrig et genopladeligt eller et med litium. Slip igen efter et par sekunder, for både ledning og batteri kan brænde fingrene.',
  ],
  dynamo: [
    // 5 mA i en ledning på 0,1 mm i et halvt sekund: ca. 0,02 mm
    '<b>Elektronerne</b> er tegnet alt for store, og de flytter sig alt for langt. I en rigtig spole rykker de sig langt under en millimeter, når du trækker i magneten.',
    '<b>Spolen og lampen:</b> Lampen er to lysdioder, en rød og en grøn, der vender hver sin vej. En rigtig spole skal have hundredvis af ringe, før en magnet i hånden kan få dem til at lyse. Her er der ti, så du kan se elektronerne.',
    '<b>Spændingen</b> er den, lampen får. Den er regnet, som om spolen havde titusindvis af ringe af hårtynd ledning. Derfor lyser lampen her også ved et langsomt træk.',
    '<b>Vindmøllen</b> er forenklet. En stor vindmølle drejer meget langsommere, og ofte sidder der et gear mellem vingerne og generatoren. I nogle møller er magneten en fast magnet. I andre er den en spole med strøm i, en elektromagnet.',
  ],
};

// De tre udfordringer (folden til venstre). bord: det, der stilles frem. opgave står øverst i scenen, titel og tekst på kortet, når den er løst
export const UDFORDRINGER = [
  {
    id: 'clips', bord: 'elmagnet', navn: 'Løft ti clips', opgave: 'Løft ti clips på én gang', antal: 10,
    titel: 'Ti clips', tekst: 'Med 10 ringe går det ikke, selv med mest strøm. Dobbelt så mange ringe virker som dobbelt så meget strøm.',
  },
  {
    id: 'nord', bord: 'bord', navn: 'Hold nålen mod nord', opgave: 'Få nålen til at pege mod nord med strømmen tændt', strøm: 2.5, mindst: 1, grader: 8, ro: 1.2,
    titel: 'Nålen peger mod nord', tekst: 'Magnetfeltet går rundt om ledningen. Ligger ledningen på tværs af nålen, peger feltet langs med den, og så bliver nålen ikke skubbet til siden.',
  },
  {
    id: 'lys', bord: 'spole', navn: 'Lys i ti sekunder', opgave: 'Hold lampen tændt i ti sekunder', sekunder: 10, mørkt: 0.6,
    titel: 'Ti sekunders lys', tekst: 'Magneten skal blive ved med at bevæge sig, og en hånd bliver træt. Derfor lader man vind, vand og damp gøre arbejdet, når der skal laves meget strøm.',
  },
];
