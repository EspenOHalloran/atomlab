// Låsen (Kvantefysik, forløb 5 "Låsen, alle kan smække", docs/drejebog-kvantecomputer.md afsnit 4): regnestykkerne og scenens tekster,
// uden Three.js og DOM, så de kan testes i Node (tests/kvante-laas.mjs). Tallene er tjekket i docs/fakta-kryptering.md.
//
// Låsen er et tal: to primtal ganget med hinanden. At gange er let, men at finde de to primtal igen er svært, når tallet er stort. Den rigtige
// metode hedder RSA. Her regnes med så små tal, at almindelige tal i JavaScript er nok (n under ca. 90 millioner, så et produkt er under 2^53).

// ---------- Primtal ----------
export function erPrimtal(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
// De første primtal, i alt antal
export function primtal(antal) {
  const ud = [];
  for (let n = 2; ud.length < antal; n++) if (erPrimtal(n)) ud.push(n);
  return ud;
}
// Et forsøg: Går primtallet p op i n? { hele, rest, op }
export const forsøg = (n, p) => ({ hele: Math.floor(n / p), rest: n % p, op: n % p === 0 });
// De to primtal i låsen, fundet ved at prøve nedefra: { p, q, antal } (antal: så mange primtal blev prøvet), eller null, hvis n ikke er to primtal ganget
export function findPrimtal(n) {
  let antal = 0;
  for (let p = 2; p * p <= n; p++) {
    if (!erPrimtal(p)) continue;
    antal++;
    if (n % p === 0) return erPrimtal(n / p) ? { p, q: n / p, antal } : null;
  }
  return null;
}
export const størsteFælles = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

// ---------- Rytmen (turens trin 4) ----------
// Begynd med start, og gang med start hver gang. Bliver tallet større end n, trækkes n fra, til det passer. Rækken slutter med 1, og så
// begynder den forfra. Rytmen er rækkens længde. Tom, hvis start og n har et primtal til fælles (så kommer 1 aldrig).
export function række(start, n) {
  if (størsteFælles(start, n) !== 1) return [];
  const ud = [];
  let x = 1;
  do {
    x = (x * start) % n;
    ud.push(x);
  } while (x !== 1);
  return ud;
}
export const rytme = (start, n) => række(start, n).length;
// Åbner låsen med rytmen: Halvdelen af rytmen giver et tal, og naboerne til det har hver sit primtal til fælles med n. { p, q, halv, tal }
// eller null, når det ikke virker (rytmen er ulige, eller naboen er n selv). Så må man vælge et andet starttal.
export function åbnMedRytme(start, n) {
  const r = række(start, n);
  if (!r.length || r.length % 2) return null;
  const halv = r.length / 2;
  const tal = r[halv - 1];
  const p = størsteFælles(tal - 1, n);
  const q = størsteFælles(tal + 1, n);
  return p > 1 && q > 1 && p * q === n ? { p: Math.min(p, q), q: Math.max(p, q), halv, tal } : null;
}

// ---------- Den rigtige metode med små tal (laboratoriet, L2) ----------
export function potens(x, e, n) {
  let ud = 1;
  for (x %= n; e > 0; e = Math.floor(e / 2)) {
    if (e % 2) ud = (ud * x) % n;
    x = (x * x) % n;
  }
  return ud;
}
// Tallet d, så e · d giver 1 i rest, når det deles med m
function omvendt(e, m) {
  let [a, b, x, y] = [e, m, 1, 0];
  while (b) {
    const k = Math.floor(a / b);
    [a, b] = [b, a - k * b];
    [x, y] = [y, x - k * y];
  }
  return ((x % m) + m) % m;
}
// To forskellige primtal giver en lås { n, e }, som alle må kende, og en nøgle { n, d }, som er hemmelig. null, hvis de ikke dur
// ønsket: låsens tal e, hvis det skal være et bestemt (laboratoriet, js/data/laas-egen.js)
export function lavLås(p, q, ønsket = null) {
  if (!erPrimtal(p) || !erPrimtal(q) || p === q) return null;
  const n = p * q;
  const m = (p - 1) * (q - 1);
  const e = (ønsket ? [ønsket] : [17, 3, 5, 7, 11, 13, 19, 23]).find((k) => k < m && størsteFælles(k, m) === 1);
  return e ? { lås: { n, e }, nøgle: { n, d: omvendt(e, m) } } : null;
}
export const lås = (tal, { n, e }) => potens(tal, e, n);
export const åbn = (tal, { n, d }) => potens(tal, d, n);

// ---------- Scenen og teksterne ----------
export const GANGE = [11, 13]; // trin 2
export const LÅS_3 = 391; // trin 3: 17 · 23
export const HJUL = primtal(12); // hjulets tolv flader: 2 til 37
export const FANG = 0.42; // så tæt på hinanden (scenens enheder) klikker blokkene selv sammen (stilguiden B5)

export const LÅS_4 = 21; // trin 4: 3 · 7
export const RYTME = række(2, LÅS_4); // 2, 4, 8, 16, 11, 1
export const NØGLE_4 = åbnMedRytme(2, LÅS_4);

export const MÅDER = ['egen', 'kasse', 'gange', 'hjul', 'rytme', 'skift'];
export const MÆRKER = { lås: 'Din vens lås', tegning: 'Hemmelig tegning', fast: 'Sidder fast', vej: 'Alle kan se kassen', nøgle: 'Din vens nøgle', træk: 'Træk dem sammen', hjul: 'Drej hjulet', rekord: 'Kvantecomputerens rekord: 21 (2012), og med hjælp', gammel: 'Gammel lås', ny: 'Ny lås', kopi: 'Kopi af din kasse' };
// Kassens skridt (js/kvante/laas.js): skiltet øverst, og knappen, når det er ens tur
export const KASSEN = {
  hent: { skilt: 'En åben lås', knap: 'Læg tegningen i' }, lægger: { skilt: 'En åben lås' }, lukket: { skilt: 'Låsen er åben endnu', knap: 'Smæk låsen' }, smækker: { skilt: 'Låsen er smækket' },
  smækket: { skilt: 'Låsen er smækket', knap: 'Træk i låsen' }, trækker: { skilt: 'Den sidder fast' }, fast: { skilt: 'Den sidder fast' }, rejse: { skilt: 'Kassen er på vej' },
  nøgle: { skilt: 'Din ven har nøglen' }, åbner: { skilt: 'Nøglen åbner den' }, åbnet: { skilt: 'Nøglen åbner den' },
};
// Skiftets skridt (trin 5, js/kvante/laas-hylde.js), på samme måde
export const SKIFTET = {
  gammel: { skilt: 'Kassen har en gammel lås', knap: 'Skift låsen' }, skifter: { skilt: 'Låsen bliver skiftet' }, skiftet: { skilt: 'Nu har kassen en ny lås', knap: 'Send kassen' },
  sender: { skilt: 'Nogen på vejen gemmer en kopi' }, år: { skilt: 'Årene går. Ingen ved, hvor mange' }, springer: { skilt: 'En dag kan de måske åbnes' }, åbne: { skilt: 'Den nye sidder der endnu' },
};
export const SKILT = { gange: 'To primtal', ganget: '11 · 13 = 143', hjul: (n) => `Hvilke to primtal giver ${n}?` };
// "391 : 7 = 55, og 6 til rest"
export function forsøgTekst(n, p) {
  const f = forsøg(n, p);
  return f.op ? `${n} = ${p} · ${f.hele}` : `${n} : ${p} = ${f.hele}, og ${f.rest} til rest`;
}
// Trin 4: regnestykket bag tal nummer i (1: det første). "16 · 2 = 32, og 32 − 21 = 11"
export function rytmeTekst(i) {
  if (i < 2) return 'Begynd med 2';
  const før = RYTME[i - 2];
  const nu = før * 2;
  if (i > RYTME.length) return `${før} · 2 = ${nu}, og så forfra`;
  return `${før} · 2 = ${nu}${nu > LÅS_4 ? `, og ${nu} − ${LÅS_4} = ${nu - LÅS_4}` : ''}`;
}
// Skiltet: i er, hvor mange tal der er kommet, lukket: 2 er kommet igen, åben: låsen er sprunget op
export const rytmeSkilt = (i, lukket, åben) => ({
  titel: åben ? `${LÅS_4} = ${NØGLE_4.p} · ${NØGLE_4.q}` : lukket ? `Rytmen er ${RYTME.length}` : `Rytmen i låsen ${LÅS_4}`,
  ekstra: åben ? `Tal nummer ${NØGLE_4.halv} er ${NØGLE_4.tal}, og ${NØGLE_4.tal} − 1 = ${NØGLE_4.q}` : rytmeTekst(i),
  tal: { tal: String(Math.min(i, RYTME.length)), enhed: 'tal' },
});
export const forsøgTal = (antal) => ({ tal: String(antal), enhed: 'forsøg' });
// Højre panel: titel og højst tre sætninger
export const PANEL = {
  kasse: { titel: 'Kassen og låsen', tekst: 'Alle kan smække låsen, men kun den med nøglen kan åbne den. Smæk den, og træk i den.' },
  gange: { titel: 'Let den ene vej', tekst: 'Et primtal kan kun deles med 1 og sig selv. Træk de to blokke sammen, så bliver de til tallet på låsen.' },
  ganget: { titel: '11 · 13 = 143', tekst: 'Det tog ét forsøg. Alle må kende 143, men de to primtal er nøglen, og dem holder man hemmelige.' },
  hjul: { titel: 'Svært den anden vej', tekst: 'Drej hjulet, og prøv primtallene ét ad gangen. Er der noget til rest, er det ikke nøglen.' },
  rytme: { titel: 'Den skjulte rytme', tekst: 'Begynd med 2, og gang med 2 hver gang. Bliver tallet større end 21, trækkes 21 fra. Rytmen er, hvor mange tal der er i rækken, før den begynder forfra.' },
  rytmeÅben: { titel: '21 = 3 · 7', tekst: 'Rytmen 6 åbnede låsen. Med større tal bliver rytmen hurtigt længere: Låsen 143 har rytmen 60.' },
  skift: { titel: 'Den nye lås', tekst: 'Skift låsen, før du sender kassen. Så kan du se, hvad der sker med kasser, som nogen har gemt.' },
  skiftÅben: { titel: 'Gemt nu, åbnet senere', tekst: 'Her blev de gamle låse åbnet efter mange år. Ingen ved, om og hvornår det sker i virkeligheden, og ingen har bevist, at den nye lås holder.' },
  åbnet: { titel: '391 = 17 · 23', tekst: 'Nu er begge primtal fundet, og låsen er åben. Med større tal bliver der hurtigt alt for mange primtal at prøve.' },
};
