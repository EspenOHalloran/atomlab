// Liv: forløbet "Opskriften i dig" (Serie 1 nr. 2, forløb 1, drejebogen i docs/fable/E3-liv-drejebog.md): teksterne holder
// skabelonens grænser, det starter første gang med kun scenen og linjen, tryk i 3D på cellekernen og en tråd (springer
// kromosomet over), et tryk på et trin med A (og et uden), byggestigen med 3 tomme trin, kernesætningen til sidst,
// panelet og gruppen "Forløb" bagefter, "Spring over" og ✓ i "Din fremgang".
// Forløb 2, "Hvad står der i opskriften?" (startes fra forløb 1's første vej): DNA'et og ingen RNA, tryk på et ord, den
// lille ordbog, "Læs resten" (147 og foldningen), seglcellen i ord 7, et skift, man selv vælger, og vejene til sidst.
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { OPSKRIFTEN } from '../js/data/forloeb/opskriften.js';
import { ORDENE, ORD_START, skiftIForløb } from '../js/data/forloeb/ordene.js';
import { ORDBOG } from '../js/data/ordbog.js';
const UD = billedmappe('liv-forloeb');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// Teksterne holder skabelonens grænser (docs/fable/E3-forloeb.md), og fagordene står i Ordbogen
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
for (const F of [ORDENE]) {
  const lange = F.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || (t.ord ?? []).length > 2);
  const uden = F.trin.flatMap((t) => t.ord ?? []).filter((id) => !new Set(ORDBOG.map((o) => o.id)).has(id));
  const skift = (i, p, b) => ORD_START.slice(0, 3 * i + p) + b + ORD_START.slice(3 * i + p + 1);
  const typer = [skiftIForløb(ORD_START, skift(6, 1, 'T'), 6), skiftIForløb(ORD_START, skift(1, 2, 'C'), 1), skiftIForløb(ORD_START, skift(8, 0, 'T'), 8), skiftIForløb(ORD_START, skift(2, 1, 'C'), 2)].map((v) => v.type).join(' ');
  tjek('forløb 2, teksterne: skabelonens grænser, fagordene i Ordbogen, ord 7 er GAG, og skiftene giver segl, samme, stop og en anden',
    !lange.length && !uden.length && ORD_START.slice(18, 21) === 'GAG' && typer === 'segl tavs stop anden' && !/Hvert ord er én byggesten/.test(F.kernesætning),
    JSON.stringify({ lange: lange.map((t) => t.id), uden, typer }));
}
// B4 (docs/plan-faerre-gaet.md): Trinene med gæt, og præcis ét svar begynder med "Ja" eller "Rigtigt"
const gætI = (F) => F.trin.filter((t) => t.gæt?.valg.filter((v) => /^(Ja|Rigtigt)\b/.test(v.svar)).length === 1).map((t) => t.id).join();
const harGæt = (F) => F.trin.filter((t) => t.gæt).map((t) => t.id).join();
const forLange = OPSKRIFTEN.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || (t.ord ?? []).length > 2);
const ordbogIder = new Set(ORDBOG.map((o) => o.id));
const mangler = OPSKRIFTEN.trin.flatMap((t) => t.ord ?? []).filter((id) => !ordbogIder.has(id));
tjek('teksterne: 3-6 trin, Spørg ≤ ca. 15 ord, Så ≤ ca. 20 ord, højst to fagord, ét gæt i hver af de to ture (par og segl) med ét rigtigt svar, og fagordene står i Ordbogen',
  OPSKRIFTEN.trin.length >= 3 && OPSKRIFTEN.trin.length <= 6 && !forLange.length && harGæt(OPSKRIFTEN) === 'par' && harGæt(ORDENE) === 'segl' && gætI(OPSKRIFTEN) === 'par' && gætI(ORDENE) === 'segl' && !mangler.length,
  JSON.stringify({ forLange: forLange.map((t) => t.id), mangler }));

// Stilguiden B20 (29. november 2026): alle gæt har et svar, "Hvorfor …?" har sit spørgsmål og højst tre sætninger, og
// gættet om ord 7 står alene (ellers rullede linjen på 844 × 390 med A, T, G og C under gættene)
const { KOPIEN } = await import('../js/data/forloeb/kopien.js');
const b20 = [OPSKRIFTEN, ORDENE, KOPIEN].flatMap((F) => F.trin.filter((t) => (t.gæt && t.gæt.valg.some((v) => !v.svar))
  || (t.mere && (!/\?$/.test(t.mereSpørg ?? '') || sætningerI(t.mere) > 3))).map((t) => `${F.id}/${t.id}`));
tjek('B20: alle gæt i de tre ture har et svar, "Hvorfor …?" har højst tre sætninger, og hver tur har mindst ét, og gættet om ord 7 står alene',
  !b20.length && [OPSKRIFTEN, ORDENE, KOPIEN].every((F) => F.trin.some((t) => t.mere)) && ORDENE.trin.find((t) => t.id === 'segl').gæt.alene,
  JSON.stringify(b20));

const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, a) => page.evaluate(f, a);
const L = () => T(() => { const l = atomlabTest.liv; return { kører: l.forløb.kører(), trin: l.forløb.trin(), fase: l.forløb.fase(), niveau: l.niveau(), synlige: l.synlige(), byg: l.byg() }; });
const fase = (f) => page.waitForFunction((x) => atomlabTest.liv.forløb.fase() === x, f, { timeout: 20000, polling: 100 });
const synlig = (sel) => T((s) => { const e = document.querySelector(s); return Boolean(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none'); }, sel);
// Venter, til overgangen og kameraet er færdige (så et tryk rammer det, man ser)
const stille = () => page.waitForFunction(() => atomlabTest.liv.stille(), null, { timeout: 20000, polling: 100 }).then(() => page.waitForTimeout(400));
// Et tryk med fingeren midt på noget i 3D (k: et trin på stigen, ellers det trinet venter på)
const tryk = async (k) => {
  const p = await T((x) => atomlabTest.liv.trykPunkt(x), k);
  await page.touchscreen.tap(p.x, p.y);
};

// ---------- Første gang: forløbet starter af sig selv ----------
await page.goto(`${ADRESSE}/?test&forloebstart#liv`);
await T(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => atomlabTest.liv?.forløb.kører() === 'opskriften', null, { timeout: 20000 });
const skjult = { venstre: await synlig('#liv .venstre-panel'), højre: await synlig('#liv .højre-panel'), linje: await synlig('#liv .forløb-linje') };
tjek('starter første gang i cellen, og kun scenen og linjen er fremme', !skjult.venstre && !skjult.højre && skjult.linje && (await L()).niveau === 'celle', JSON.stringify(skjult));

// ---------- Trin 1: et tryk på cellekernen ----------
await stille();
const prikker = () => T(() => [...document.querySelectorAll('#liv .fl-tekst .fagord')].map((k) => k.dataset.ord).join(' '));
let fagord = await prikker(); // "celle" står i spørgsmålet, "cellekerne" i Så
await tryk();
await fase('så');
fagord += ' ' + await prikker();
let l = await L();
tjek('trin 1: et tryk på den violette kugle zoomer ind til cellekernen, og "celle" og "cellekerne" har prikker',
  l.niveau === 'kerne' && fagord === 'celle cellekerne', JSON.stringify({ l, fagord }));

// ---------- Trin 2: intet gæt (B4), og et tryk på en tråd går direkte til stigen ----------
await page.click('#liv .fl-næste');
const udenGæt = (await L()).fase === 'gør' && (await T(() => document.querySelectorAll('#liv .fl-gæt').length)) === 0;
await stille();
await tryk();
await fase('så');
l = await L();
const såTekst = await T(() => document.querySelector('#liv .fl-tekst').textContent);
tjek('trin 2: intet gæt, og et tryk på en tråd går direkte til stigen (uden kromosomet). Så siger 2 meter i hver celle med en cellekerne',
  udenGæt && l.niveau === 'stige' && !l.synlige.includes('kromosom') && /2 meter, i hver celle med en cellekerne/.test(såTekst), JSON.stringify({ udenGæt, l, såTekst }));

// ---------- Trin 3: et trin uden A tæller ikke, et trin med A gør ----------
await page.click('#liv .fl-næste');
await page.click('#liv .fl-gæt >> nth=0');
await stille();
// Fable E14: basernes farver stort i linjen
const nøgle = await T(() => [...document.querySelectorAll('#liv .fl-nøgle .fl-mærke')].map((m) => ({ t: m.textContent, h: m.getBoundingClientRect().height, f: getComputedStyle(m).backgroundColor })));
tjek('trin 3: nøglen A, T, G og C står i linjen, mindst 44 px høj og i fire farver',
  nøgle.map((m) => m.t).join('') === 'ATGC' && nøgle.every((m) => m.h >= 44) && new Set(nøgle.map((m) => m.f)).size === 4, JSON.stringify(nøgle));
const sekvens = (await T(() => atomlabTest.liv.sekvens()));
// Et G–C-trin nær midten (dem i enderne kan være uden for billedet, når stigen står tæt på)
const midt = (sekvens.length - 1) / 2;
const udenA = [...sekvens].map((x, k) => k).filter((k) => /[GC]/.test(sekvens[k])).sort((a, b) => Math.abs(a - midt) - Math.abs(b - midt))[0];
await tryk(udenA);
await page.waitForTimeout(500);
const efterUdenA = { fase: (await L()).fase, valgt: await T(() => atomlabTest.liv.valgtTrin()) };
const medA = await T(() => atomlabTest.liv.trinMedA());
await tryk(medA);
await fase('så');
const valgt = await T(() => atomlabTest.liv.valgtTrin());
await page.screenshot({ path: `${UD}/trin3.png` });
tjek('trin 3: et tryk på G–C lyser op uden at gøre trinet, et tryk på et trin med A gør det',
  efterUdenA.fase === 'gør' && efterUdenA.valgt === udenA && valgt === medA && /[AT]/.test(sekvens[medA]), JSON.stringify({ efterUdenA, medA, valgt, b: sekvens[medA] }));

// ---------- Trin 4: byggestigen med 3 tomme trin, et forkert og tre rigtige ----------
await page.click('#liv .fl-næste');
l = await L();
const start4 = { bygget: l.byg?.bygget, knapper: await T(() => [...document.querySelectorAll('#liv .fl-handling')].map((k) => k.textContent.trim()).join('')) };
const PARTNER = { A: 'T', T: 'A', G: 'C', C: 'G' };
const forkert = { A: 'G', T: 'C', G: 'A', C: 'T' }[l.byg.streng[5]];
await page.click(`#liv .fl-handling.base-${forkert}`);
const efterForkert = (await L()).byg.bygget;
const forkertVink = { vink: await T(() => document.querySelector('#liv .fl-vink')?.textContent ?? ''), advarsel: await T(() => [...document.querySelectorAll('.undertekst')].some((u) => /⚠/.test(u.textContent) && u.offsetParent !== null)) };
await page.click(`#liv .fl-handling.base-${PARTNER[l.byg.streng[5]]}`);
const vinkVæk = !(await T(() => document.querySelector('#liv .fl-vink')));
tjek('trin 4: et forkert bogstav giver et vink i linjen ("passer ikke til", "A hører sammen med T"), ikke ⚠-boksen, og vinket går væk ved det rigtige',
  new RegExp(`^${l.byg.streng[5]} passer ikke til ${forkert}\\. A hører sammen med T, og G med C\\.$`).test(forkertVink.vink) && !forkertVink.advarsel && vinkVæk, JSON.stringify({ forkertVink, vinkVæk }));
for (let i = 6; i < 8; i++) await page.click(`#liv .fl-handling.base-${PARTNER[l.byg.streng[i]]}`);
await fase('slut');
await page.waitForTimeout(400);
const slut = await læsSlutKort(page, 'liv'); // kortet "Det så du" midt i scenen (M7)
const ikkeByg = await T(() => !JSON.parse(localStorage.getItem('atomlabFremgang')).opgaver['liv-byg']);
await page.screenshot({ path: `${UD}/slut.png` });
tjek('trin 4: 5 af 8 trin er bygget, et forkert bogstav bygger ikke, tre rigtige gør stigen færdig, og "Byg en stige med 8 trin" er ikke løst',
  start4.bygget === 5 && start4.knapper === 'ATGC' && efterForkert === 5 && ikkeByg, JSON.stringify({ start4, efterForkert, ikkeByg }));
tjek('"Det så du" er kortet midt i scenen: kernesætningen, opsamlingen, kopien i en linje og tre veje videre ("Næste tur" er forløb 2)',
  slut.ok && slut.side1.tekst.includes(OPSKRIFTEN.kernesætning) && slut.side1.tekst.includes(OPSKRIFTEN.opsamling.hvorfor) && slut.side2.tekst.includes(OPSKRIFTEN.opsamling.betydning)
  && /kopierer cellen sit DNA/.test(slut.lille) && slut.veje.length === 2 && slut.næste.tekst === 'Næste tur: Hvad står der i opskriften? ›', JSON.stringify(slut));

// ---------- Forløb 2: "Hvad står der i opskriften?" ----------
await page.click('#liv .fl-næste-tur');
await page.waitForFunction(() => atomlabTest.liv.forløb.kører() === 'ordene', null, { timeout: 20000 });
const O = () => T(() => atomlabTest.liv.ordene());
const trykOrd = async (i) => {
  const p = await T((x) => atomlabTest.liv.ordPunkt(x), i);
  await page.touchscreen.tap(p.x, p.y);
};
// Trin 1: intet gæt (B4), og et tryk på et ord i 3D
const gæt1 = await T(() => document.querySelectorAll('#liv .fl-gæt').length);
await stille();
await trykOrd(3);
await fase('så');
let o = await O();
const så1 = await T(() => document.querySelector('#liv .fl-tekst').textContent);
const farver = await T(() => [...document.querySelectorAll('#livFarver li')].map((li) => li.textContent).join(''));
tjek('forløb 2, trin 1: DNA (ingen U, basernes farver), et tryk på ord 4 lyser det op, og Så siger 64 ord, 61 og 3 stop',
  gæt1 === 0 && o.tilstand === 'ord' && o.lys === 3 && o.læst === 0 && !o.dna.includes('U') && farver === 'ATGC' && /64 ord\. 61 af dem/.test(så1), JSON.stringify({ gæt1, o, farver, så1 }));
// Trin 2: et forkert opslag tæller ikke, tre rigtige giver fire perler
await page.click('#liv .fl-næste');
await stille();
await page.click('#liv .fl-handling[data-knap="CAT"]');
const forkertOpslag = (await O()).opslag;
for (const ord of ['GTG', 'CAT', 'CTG']) await page.click(`#liv .fl-handling[data-knap="${ord}"]`);
await fase('så');
o = await O();
tjek('forløb 2, trin 2: ordbogen har fire ord, et forkert opslag tæller ikke, og tre rigtige giver fire byggesten (ATG + 3)',
  forkertOpslag === 0 && o.opslag === 3 && o.læst === 4 && (await T(() => document.querySelectorAll('#liv .fl-handling').length)) === 0, JSON.stringify({ forkertOpslag, o }));
// Trin 3: "Læs resten": kæden vokser og folder sig (tiden spoles frem)
await page.click('#liv .fl-næste');
await page.click('#liv .fl-handling');
const vokser = await T(() => atomlabTest.liv.tilstandProtein());
await T(() => atomlabTest.liv.proteinSpol(8));
await fase('så');
const så3 = await T(() => ({ tekst: document.querySelector('#liv .fl-tekst').textContent, tilstand: atomlabTest.liv.tilstandProtein(), kæde: atomlabTest.liv.protein().kæde.length }));
await page.screenshot({ path: `${UD}/ordene-fold.png` });
tjek('forløb 2, trin 3: "Læs resten" giver en kæde på 147, der folder sig, og Så siger stop, protein og en af de fire kæder i hæmoglobin',
  vokser === 'vokser' && så3.tilstand === 'færdig' && så3.kæde === 147 && /^147 byggesten, for det sidste ord betyder stop/.test(så3.tekst) && /en af de fire kæder i hæmoglobin/.test(så3.tekst), JSON.stringify({ vokser, så3 }));
// Trin 4: ord 7, G tæller ikke, T er seglcellen
await page.click('#liv .fl-næste');
await page.click('#liv .fl-gæt >> nth=1');
await stille();
await page.click('#liv .fl-handling.base-G');
const medG = { fase: (await L()).fase, ord: (await O()).dna.slice(18, 21) };
await page.click('#liv .fl-handling.base-T');
await fase('så');
o = await O();
const så4 = await T(() => document.querySelector('#liv .fl-tekst').textContent);
const svar4 = await T(() => document.querySelector('#liv .fl-svar')?.textContent ?? '');
await page.screenshot({ path: `${UD}/ordene-segl.png` });
tjek('forløb 2, trin 4: GAG → GGG gør ikke trinet, GTG gør, gættet "Kun én byggesten" er det rigtige, og Så nævner både mor og far',
  medG.fase === 'gør' && medG.ord === 'GGG' && o.dna.slice(18, 21) === 'GTG' && /^Ja, glutaminsyre/.test(svar4) && /både sin mor og sin far/.test(så4), JSON.stringify({ medG, o, så4, svar4 }));
// Trin 5: ATG kan ikke vælges, et tryk på ord 9 giver dets bogstaver, og AAG → TAG er et stop
await page.click('#liv .fl-næste');
await stille();
await trykOrd(0);
await page.waitForTimeout(300);
const vedATG = await T(() => document.querySelectorAll('#liv .fl-handling').length);
await trykOrd(8);
await page.waitForFunction(() => document.querySelectorAll('#liv .fl-handling').length === 3, null, { timeout: 5000 }).catch(() => {});
const bogstaver = await T(() => [...document.querySelectorAll('#liv .fl-handling')].map((k) => k.textContent.trim()).join(''));
await page.click('#liv .fl-handling[data-knap="plads0"]');
await page.click('#liv .fl-handling[data-knap="tilT"]');
// Det sidste trins Så kommer før "Det så du" (js/forloeb.js, 13. november 2026)
await fase('så');
const så5 = await T(() => document.querySelector('#liv .fl-tekst').textContent);
tjek('forløb 2, trin 5: Så siger de tre slags skift, og at sådan et skift er en mutation (og nævner ikke gæt)', /ikke kæden.*anden byggesten.*stopper.*mutation/.test(så5) && !/gæt/.test(så5), så5);
await page.click('#liv .fl-næste');
await fase('slut');
o = await O();
await page.waitForTimeout(400);
const slut2 = await læsSlutKort(page, 'liv');
tjek('forløb 2, trin 5: ATG kan ikke skiftes, ord 9 giver A A G, TAG giver stop, og "Det så du" har kernesætningen, kopien og filmen først',
  vedATG === 0 && bogstaver === 'AAG' && o.dna.slice(24, 27) === 'TAG' && slut2.ok && slut2.side1.tekst.includes(ORDENE.kernesætning) && slut2.side1.tekst.includes(ORDENE.opsamling.hvorfor) && slut2.side2.tekst.includes(ORDENE.opsamling.betydning) && /laver først en kopi/.test(slut2.lille)
  && slut2.veje.length === 2 && slut2.næste.tekst === 'Næste tur: Kopien ›' && /film/.test(slut2.veje[0]) && slut2.veje[1] === 'Leg frit', JSON.stringify({ vedATG, bogstaver, o, slut2 }));

// ---------- Bagefter: laboratoriet med gruppen "Forløb" (✓) ----------
await page.click('#liv .fl-vej >> text=Leg frit');
await page.waitForTimeout(300);
l = await L();
const lab = { venstre: await synlig('#liv .venstre-panel'), højre: await synlig('#liv .højre-panel'), forløb: await T(() => document.getElementById('livForløbOpskriften').textContent), forløb2: await T(() => document.getElementById('livForløbOrdene').textContent), tegning: await T(() => atomlabTest.liv.tilstandProtein()), knap: await T(() => document.querySelector('[data-liv-niveau="kerne"]').textContent), sekvens: await T(() => atomlabTest.liv.sekvens()) };
tjek('bagefter: panelerne er tilbage, begge forløb har ✓, tegningen er ryddet, knappen hedder Cellekernen, og stigen er HBB igen',
  l.kører === null && l.byg === null && lab.venstre && lab.højre && /✓/.test(lab.forløb) && /✓/.test(lab.forløb2) && lab.tegning === 'tom' && l.niveau === 'stige' && lab.knap === 'Cellekernen' && lab.sekvens.startsWith('ATGGTGCAT'), JSON.stringify({ l, lab }));

// ---------- Anden gang: starter ikke af sig selv, og ✓ i "Din fremgang" ----------
await page.reload();
await page.waitForFunction(() => atomlabTest.liv?.aktiv(), null, { timeout: 20000 });
await page.waitForTimeout(500);
const anden = (await L()).kører;
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
await page.click('.alle-ture-knap');
const flueben = await T(() => document.querySelector('.fremgang-forløb[data-forloeb="opskriften"]')?.classList.contains('færdig') ?? null);
// Et tryk i "Din fremgang" starter det igen i Liv
await page.click('.fremgang-forløb[data-forloeb="opskriften"] button');
await page.waitForFunction(() => atomlabTest.liv?.forløb.kører() === 'opskriften', null, { timeout: 20000 }).catch(() => {});
const igen = (await L()).kører;
tjek('det starter ikke igen af sig selv, ✓ i "Din fremgang", og et tryk dér starter det igen', anden === null && flueben === true && igen === 'opskriften', JSON.stringify({ anden, flueben, igen }));

// ---------- "Spring over" og oprydning ved skærmskift ----------
await page.click('#liv .fl-spring');
const sprunget = { kører: (await L()).kører, venstre: await synlig('#liv .venstre-panel') };
// "▶ Tur" i toplinjen (E20): en lille liste med de fire ture, og et tryk på den anden starter den
await page.click('#liv .tur-knap');
const turListe = await T(() => [...document.querySelectorAll('#liv .tur-liste button')].map((b) => b.textContent));
await page.click('#liv .tur-liste button >> nth=1');
await page.waitForFunction(() => atomlabTest.liv.forløb.kører() === 'ordene', null, { timeout: 10000, polling: 100 });
const turListeLukket = await T(() => !document.querySelector('.tur-liste'));
await page.click('#liv .fl-spring');
tjek('"▶ Tur" i Liv viser de fire ture (✓ ved den, der er taget), og et tryk starter den valgte',
  turListe.length === 4 && turListe[0].startsWith('✓') && turListeLukket, JSON.stringify({ turListe, turListeLukket }));
await page.click('#livForløbOpskriften');
await page.click('#liv .fl-handling'); // "Zoom ind ›"
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
const ryddet = await T(() => ({ kører: atomlabTest.liv.forløb.kører(), linje: document.querySelectorAll('.forløb-linje').length, klasse: document.getElementById('liv').classList.contains('i-forløb') }));
tjek('"Spring over" viser panelerne, og et skærmskift midt i forløbet rydder op', sprunget.kører === null && sprunget.venstre && ryddet.kører === null && !ryddet.linje && !ryddet.klasse, JSON.stringify({ sprunget, ryddet }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
