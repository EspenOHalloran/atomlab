// Knaldgassen i Ild (Molekyler M3 og M4, flyttet fra "Del elektroner" til Ild 19. november 2026, PR 3): linket i
// Molekyler åbner den i Ild, ingenting sker uden gnist, gnisten og kæden, måleren og energien, tidsknappen, de to opgaver
// (★), kortet om Jordens vand med linket til Kosmos, "Tilbage til bordet", luppens knap og turens vej, linket "Tag 'Hvad
// brænder egentlig?' først" (samme del) og Ild 1s link til Molekyler, panelerne uden
// rullebjælke på pc og tablet, og måleren inde på skærmen på tablet og telefon.
// M3 (samme plan): mærket i turen kommer fra klodsen, og "Det så du" er kortet midt i scenen i to sider.
// M2 (docs/plan-mindre-paa-skaermen.md, 28. november 2026): turen "Hvor kommer varmen fra?" (teksterne, de tre trin, slut
// med opsamlingen), kortet "4 vandmolekyler ✓" i laboratoriet, ingen sætning to steder, stien "Ild › Knaldgas", højre panel
// tonet ned under kæden og foldet første gang på telefon på langs.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { KNALDGAS_1 } from '../js/data/forloeb/knaldgas.js';
import { ILD_1 } from '../js/data/forloeb/ild.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
const browser = await chromium.launch({ args: ARGS });
const fejl = [];
let ok = 0, dårlig = 0;
function tjek(navn, betingelse, ekstra = '') { if (betingelse) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } }
const nær = (a, b, tol) => Math.abs(a - b) <= tol;

// ---------- Turens tekster (Node) ----------
const antalOrd = (x) => (x ?? '').split(/\s+/).filter(Boolean).length;
const sætninger = (x) => (x ?? '').split(/(?<=[.!?])\s+/).map((y) => y.trim()).filter((y) => y.length > 12);
const ider = new Set(ORDBOG.map((o) => o.id));
const lange = KNALDGAS_1.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || sætninger(t.mere).length > 3 || (t.ord ?? []).some((o) => !ider.has(o)));
tjek('turens tekster: 3 trin, ét gæt (trin 1) med ét rigtigt svar (B4), Spørg ≤ 16 ord, Så ≤ 22 ord, ordene i Ordbogen, opsamlingen (højst 2 og 3 sætninger), og turen står i listen',
  KNALDGAS_1.trin.length === 3 && !lange.length && KNALDGAS_1.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'stoed' && KNALDGAS_1.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^(Ja|Rigtigt)/.test(v.svar)).length === 1) && FORLØB.includes(KNALDGAS_1)
  && sætninger(KNALDGAS_1.opsamling.hvorfor).length <= 2 && sætninger(KNALDGAS_1.opsamling.betydning).length <= 3, JSON.stringify(lange.map((t) => t.id)));

// B20 (29. november 2026): trin 2 slutter med navnet (kædereaktion), og regnskabet (trin 3) har "Hvorfor …?"
const varmeTrin = KNALDGAS_1.trin.find((t) => t.id === 'varme');
tjek('B20: Så i trin 2 giver navnet "kædereaktion" (i Ordbogen), og trin 3 har sit "Hvorfor …?" (mereSpørg og mere)',
  /kædereaktion\.$/.test(KNALDGAS_1.trin[1].så) && KNALDGAS_1.trin[1].ord.includes('kaedereaktion') && varmeTrin.mereSpørg && varmeTrin.mere);

async function side(opts, adresse = `${ADRESSE}/index.html?test#molekyler`) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => fejl.push('requestfailed: ' + r.url()));
  await page.goto(adresse);
  return { ctx, page };
}
async function ingenRul(p, navn, ider = ['knaldInfo', 'knaldPanel'], lagene = ['knald-nørd', 'knald-ærligt']) {
  const rul = () => p.evaluate((ider) => ider.map((id) => { const el = document.getElementById(id); return el.scrollHeight <= el.clientHeight + 1 ? '' : `${id} ${el.scrollHeight}/${el.clientHeight}`; }).join(''), ider);
  const r = [await rul()];
  for (const lag of lagene) {
    await p.click(`[data-lag="${lag}"] summary`);
    r.push(await rul());
  }
  await p.click(`[data-lag="${lagene[1]}"] summary`);
  tjek(`${navn}: panelerne uden rullebjælke (også med en foldeboks åben)`, r.every((x) => !x), r.join(' | '));
}

// ---------- pc: fra Molekyler til Ild ----------
const { ctx, page } = await side({ viewport: { width: 1280, height: 800 } });
await page.waitForFunction(() => window.atomlabTest?.molekyler?.byg, null, { timeout: 20000 });
await page.evaluate(async () => { (await import('./js/fremgang.js')).nulstilFremgang(); });
const KG = (f, ...a) => page.evaluate(([f, a]) => window.atomlabTest.ild.knaldgas[f](...a), [f, a]);
const synlig = (...sel) => Promise.all(sel.map((x) => page.isVisible(x))).then((l) => l.every(Boolean));
const løst = (id) => page.evaluate(async (id) => (await import('./js/fremgang.js')).erLøst(id), id);
const stjerne = (id) => page.textContent(`#knaldOpgaver .byg-opgave[data-byg-opgave="${id}"] .bo-stjerne`);

await page.click('#bygKnaldgas');
await page.waitForFunction(() => location.hash === '#ild' && window.atomlabTest?.ild?.knaldgas?.aktiv(), null, { timeout: 20000 });
await page.waitForTimeout(300);
tjek('"Knaldgas i Ild ›" i Molekyler åbner knaldgassen i Ild med boksen, måleren og dens paneler i stedet for bordets',
  await KG('aktiv') && await synlig('#knaldPanel', '#knaldInfo', '#knaldMåler', '#knaldTid', '#knaldMission')
  && !(await page.isVisible('#ild-bord')) && !(await page.isVisible('#ildTitel')) && !(await page.isVisible('#ildTid')) && !(await page.evaluate(() => atomlabTest.ild.tilstand().synlig)));
await KG('forfra', 11);
let k = await KG('boks');
tjek('boksen: 4 H₂ og 2 O₂ (8 H og 4 O), måleren står på 0', k.tæl.H2 === 4 && k.tæl.O2 === 2 && k.atomer.H === 8 && k.atomer.O === 4 && k.brudt === 0 && (await page.textContent('#knaldForskel')) === '0,0 eV');
await KG('spol', 12);
k = await KG('boks');
tjek(`uden gnist: ${k.stød} stød, ingen reaktioner, stadig 4 H₂ og 2 O₂, energien bevaret`, k.stød >= 20 && k.reaktioner === 0 && k.tæl.H2 === 4 && k.tæl.O2 === 2 && Math.abs(k.energi - k.forventet) < 1e-9);
tjek('opgaven "Intet sker uden gnist" er klaret (★), og panelet siger det', await løst('byg-uden-gnist') && (await stjerne('byg-uden-gnist')) === '★'
  && (await page.textContent('#knaldTitel')).includes('ingenting') && await page.isVisible('#knaldMission .mission-vis'));
await page.click('#knaldTid [data-tid="pause"]');
await page.click('#knaldMission .mission-vis'); // "Vis mig" giver gnisten
k = await KG('boks');
const tPause = await KG('tid');
await KG('spol', 1);
tjek('"Vis mig" giver en gnist (to frie H, "Gnist" slået fra), og under pause står kæden stille', k.tændt && k.tæl.H === 2 && k.tæl.H2 === 3 && await page.isDisabled('#knaldGnist') && (await KG('tid')) === tPause && (await KG('boks')).reaktioner === k.reaktioner);
await page.click('#knaldTid [data-tid="spil"]');
await KG('spol', 40);
await page.waitForTimeout(400);
k = await KG('boks');
tjek(`kæden ender med 4 H₂O og intet tilbage, måleren viser +10,0 eV, og energien er bevaret`, k.færdig && k.tæl.H2O === 4 && k.radikaler === 0 && nær(k.forskel, 10.024, 1e-3)
  && (await page.textContent('#knaldForskel')) === '+10,0 eV' && Math.abs(k.energi - k.forventet) < 1e-9 && k.varme > 50);
tjek('opgaven "Tænd knaldgassen" er klaret, tælleren viser 2/2', await løst('byg-knaldgas') && (await page.textContent('#knaldOpgaveTæller')) === '2/2');
tjek('M4: knappen "Hvor kom Jordens vand fra?" vises, når alt er vand', await page.isVisible('#knaldJordensVand') && !(await page.isVisible('#knaldInfo [data-hvorfor="knaldBakke"]')));
await ingenRul(page, 'pc, knaldgassen');
tjek('laboratoriet: kortet "4 vandmolekyler ✓" står midt i scenen med "Forfra" som fyldt knap, og stien siger "Ild › Knaldgas"',
  JSON.stringify((await KG('færdigKort'))?.veje) === '["Forfra","Til bordet ›"]' && !(await KG('færdigKort')).mærke
  && (await page.textContent('#ild .topbjælke h2')) === 'Ild › Knaldgas', JSON.stringify(await KG('færdigKort')));
await page.click('#ild .topbjælke h2 .sti-op');
await page.waitForTimeout(500);
tjek('"Ild" i stien viser bordet med stearinlyset og dets paneler igen (og stien siger "Ild › Bordet")', !(await KG('aktiv')) && (await page.evaluate(() => atomlabTest.ild.scene())) === 'bord' && await page.isVisible('#ild-bord') && !(await page.isVisible('#knaldPanel')) && (await page.evaluate(() => atomlabTest.ild.tilstand().synlig)) && (await page.textContent('#ild .topbjælke h2')) === 'Ild › Bordet');
// Luppens knap åbner knaldgassen, og linket i kortet om Jordens vand åbner "Ny stjerne" i Kosmos
await page.evaluate(() => atomlabTest.ild.vælgScene('atomer'));
await page.click('#ildKnaldgas');
await page.waitForFunction(() => atomlabTest.ild.knaldgas.aktiv(), null, { timeout: 10000 });
await KG('forfra', 4);
await KG('gnist');
await KG('spol', 30);
await page.click('#knaldJordensVand');
await page.click('#hvorforKort .hk-link');
await page.waitForFunction(() => location.hash === '#kosmos' && window.atomlabTest?.kosmos?.valgt() === 'stjernefoedsel', null, { timeout: 15000 }).catch(() => {});
tjek('"Hydrogen: knaldgassen ›" i luppen åbner den, og linket om Jordens vand åbner "Ny stjerne" i Kosmos og stopper knaldgassen',
  await page.evaluate(() => location.hash === '#kosmos' && atomlabTest.kosmos?.valgt() === 'stjernefoedsel') && !(await KG('aktiv')));
// "Din fremgang": Molekyler har 11 opgaver, Ild knaldgassens 2
await page.evaluate(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
await page.click('.alle-ture-knap');
await page.waitForTimeout(400);
const linjer = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.fremgang-linje')].map((l) => [l.dataset.del, l.querySelector('.fremgang-tal').textContent])));
tjek('"Din fremgang": Molekyler har 11 opgaver, og Ild har knaldgassens 2 (begge klaret)', /af 11 opgaver/.test(linjer.molekyler ?? '') && /✓ 2 af 2 opgaver/.test(linjer.ild ?? ''), JSON.stringify(linjer));
await ctx.close();

// ---------- Tablet og telefon: måleren og knapperne kan ses ----------
for (const [navn, vp] of [['tablet-højkant', { width: 820, height: 1180 }], ['tablet-langs', { width: 1180, height: 820 }], ['tlf', { width: 390, height: 844 }], ['tlf-langs', { width: 844, height: 390 }]]) {
  const { ctx: c2, page: p } = await side({ viewport: vp, hasTouch: true, isMobile: navn.startsWith('tlf') }, `${ADRESSE}/index.html?test#ild`);
  await p.waitForFunction(() => window.atomlabTest?.ild, null, { timeout: 20000 });
  await p.evaluate(() => atomlabTest.ild.vis('knaldgas'));
  await p.evaluate(() => { const k = atomlabTest.ild.knaldgas; k.forfra(4); k.gnist(); k.spol(30); });
  await p.waitForTimeout(500);
  const mR = await p.evaluate(() => document.getElementById('knaldMåler').getBoundingClientRect().toJSON());
  tjek(`${navn}: knaldgassen er færdig, og måleren er inde på skærmen`, await p.evaluate(() => atomlabTest.ild.knaldgas.boks().færdig) && mR.width > 150 && mR.right <= vp.width + 1 && await p.isVisible('#knaldGnist'));
  if (vp.width > vp.height && vp.height > 500) await ingenRul(p, `${navn}, knaldgassen`);
  await c2.close();
}

// ---------- Linket "Tag 'Hvad brænder egentlig?' først" (samme del, 2. december 2026) ----------
// åbnForløb i js/gaa.js starter delen forfra, når man allerede er i den (adressen skifter ikke), og et link til en anden
// del (Ild 1 til "Når atomer mødes" i Molekyler) virker stadig.
tjek('linket før: knaldgassen peger på "Hvad brænder egentlig?" i samme del (Ild), og Ild 1 på "Når atomer mødes" i Molekyler',
  KNALDGAS_1.før?.id === ILD_1.id && KNALDGAS_1.før.del === 'ild' && ILD_1.del === 'ild' && ILD_1.før?.del === 'molekyler', JSON.stringify(KNALDGAS_1.før));
{
  const { ctx: c5, page: p } = await side({ viewport: { width: 1280, height: 800 } }, `${ADRESSE}/index.html?test&forloeb=knaldgas#ild`);
  await p.waitForFunction(() => window.atomlabTest?.ild?.forløb.kører() === 'knaldgas', null, { timeout: 20000 });
  const T = (f, x) => p.evaluate(f, x);
  const link = await T(() => document.querySelector('#ild .fl-før')?.textContent ?? null);
  await p.click('#ild .fl-før');
  await p.waitForFunction(() => atomlabTest.ild.forløb.kører() === 'ild', null, { timeout: 10000 });
  const efter = await T(async () => {
    const fg = await import('./js/fremgang.js');
    return { trin: atomlabTest.ild.forløb.trin(), fase: atomlabTest.ild.forløb.fase(), hash: location.hash, knaldgas: atomlabTest.ild.knaldgas.aktiv(),
      scene: atomlabTest.ild.scene(), klasse: document.getElementById('ild').classList.contains('knaldgas'), husket: fg.forløbTaget('knaldgas'), linjer: document.querySelectorAll('#ild .forløb-linje').length };
  });
  tjek('linket før står i knaldgassens trin 1, og et tryk starter "Hvad brænder egentlig?" i trin 1 ved bordet (samme adresse, knaldgassen lukket og ikke husket, én linje)',
    link === 'Tag "Hvad brænder egentlig?" først ›' && efter.trin === ILD_1.trin[0].id && efter.fase === 'gæt' && efter.hash === '#ild' && efter.scene === 'bord' && !efter.knaldgas && !efter.klasse && !efter.husket && efter.linjer === 1,
    JSON.stringify({ link, efter }));
  // Ild 1 har selv linket til "Når atomer mødes" i en anden del: det skifter skærm som før
  await p.click('#ild .fl-før');
  await p.waitForFunction(async () => location.hash === '#molekyler' && (await import('./js/forloeb.js')).kørerForløb() === 'molekyler', null, { timeout: 20000 });
  tjek('linket før til en anden del virker stadig: Ild 1 åbner "Når atomer mødes" i Molekyler', true);
  await c5.close();
}

// ---------- Turen "Hvor kommer varmen fra?" (tablet på langs) ----------
{
  const { ctx: c3, page: p } = await side({ viewport: { width: 1024, height: 768 }, hasTouch: true }, `${ADRESSE}/index.html?test&forloeb=knaldgas#ild`);
  await p.waitForFunction(() => window.atomlabTest?.ild?.forløb.kører() === 'knaldgas', null, { timeout: 20000 });
  const T = (f, x) => p.evaluate(f, x);
  const K2 = (f, ...a) => p.evaluate(([f, a]) => window.atomlabTest.ild.knaldgas[f](...a), [f, a]);
  const F = () => T(() => ({ trin: atomlabTest.ild.forløb.trin(), fase: atomlabTest.ild.forløb.fase() }));
  const så = () => p.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 });
  await K2('forfra', 11);
  const t0 = await K2('tid');
  await K2('spol', 2);
  tjek('turen: ?forloeb=knaldgas åbner knaldgassen med turen, og i trin 1 står boksen stille, mens man gætter (B13), med tælleren øverst',
    (await F()).trin === 'stoed' && (await F()).fase === 'gæt' && (await K2('tid')) === t0 && (await K2('tæller')).startsWith('Stød: 0') && await K2('aktiv'));
  // Skiltene i scenen (B20): navnene på et H₂ og et O₂, der følges, mens man gætter
  const skilte = await T(() => atomlabTest.ild.forløb.skilte());
  tjek('trin 1: skiltene "H₂: hydrogen" og "O₂: oxygen" står i scenen, inden for den og ikke oven i hinanden (B20, B18)',
    skilte.map((x) => x.tekst).join() === 'H₂: hydrogen,O₂: oxygen' && skilte.every((x) => x.inden && x.fri), JSON.stringify(skilte));
  await p.click('#ild .fl-gæt >> nth=1');
  await K2('spol', 8);
  await så();
  tjek('trin 1: efter gættet flyver molekylerne, og efter 20 stød kommer Så (ingen bindinger brudt) med svaret på gættet',
    (await K2('boks')).stød >= 20 && !(await K2('boks')).tændt && /Ingen bindinger/.test(await p.textContent('#ild .fl-så')) && /årevis/.test(await p.textContent('#ild .fl-svar')));
  await p.click('#ild .fl-næste');
  await p.waitForFunction(() => atomlabTest.ild.forløb.trin() === 'gnist', null, { timeout: 10000 });
  await p.click('#ild .fl-handling');
  await K2('spol', 0.4);
  const kæde = await K2('tæller');
  for (let i = 0; i < 60 && !(await K2('boks')).færdig; i++) await K2('spol', 0.5);
  const førSå = await K2('færdigKort'); // (knaldgassen viser ikke sit eget mærke i turen, klodsen gør, når Så kommer)
  await så();
  const mærke = await K2('færdigKort');
  tjek('trin 2: "Gnist" i linjen starter kæden, tælleren siger "Vand: n af 4", og når Så kommer, står ét mærke "4 vandmolekyler ✓" midt i scenen, der glider ned til trinets prik (klodsens visFærdig, M3)',
    /^Vand: \d af 4$/.test(kæde) && !førSå && mærke?.mærke && mærke.til && mærke.titel === '4 vandmolekyler ✓' && (await K2('boks')).tæl.H2O === 4, JSON.stringify({ kæde, førSå, mærke }));
  await p.click('#ild .fl-næste');
  await p.waitForFunction(() => atomlabTest.ild.forløb.trin() === 'varme', null, { timeout: 10000 });
  await p.waitForTimeout(200);
  const før = { synlig: await p.isVisible('#knaldMåler'), tid: await p.isVisible('#knaldTid'), forskel: await p.textContent('#knaldForskel'), fokus: await T(() => atomlabTest.ild.forløb.fokus()) };
  await p.click('#ild .fl-handling');
  await K2('spol', 1.2);
  const halv = await K2('regnskab');
  await K2('spol', 2);
  await så();
  tjek('trin 3: måleren står fremme (uden tidsknappen) og viser 0, "Vis regnskabet" fylder den, og forskellen bliver +10,0 eV',
    før.synlig && !før.tid && før.forskel === '0,0 eV' && før.fokus === 'maaler' && halv.t > 0.2 && halv.t < 0.9 && (await p.textContent('#knaldForskel')) === '+10,0 eV', JSON.stringify({ før, halv }));
  await p.click('#ild .fl-næste');
  await p.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'slut', null, { timeout: 10000 });
  await p.waitForTimeout(400);
  const side1 = await T(() => atomlabTest.ild.forløb.slutKort());
  await p.click('#ild .tur-slut .fk-næste');
  const side2 = await T(() => atomlabTest.ild.forløb.slutKort());
  tjek('"Det så du" er kortet midt i scenen (M3): side 1 har kernesætningen og "Hvorfor er det spændende?", side 2 "Hvad betød det?" (Cavendish) og to veje, og turen er taget',
    side1?.midt && side1.inden && !side1.rulles && side1.tekst.includes(KNALDGAS_1.kernesætning) && side1.tekst.includes(KNALDGAS_1.opsamling.hvorfor)
    && side2?.midt && side2.inden && !side2.rulles && /Cavendish/.test(side2.tekst) && JSON.stringify(side2.veje) === '["Leg frit","Til bordet ›"]'
    && await T(async () => (await import('./js/fremgang.js')).forløbTaget('knaldgas')), JSON.stringify({ side1, side2 }));
  await p.click('#ild .fl-vej.primær');
  await p.waitForTimeout(600);
  // Laboratoriet bagefter: én stemme (ingen sætning to steder) og højre panel tonet ned under kæden
  const tekster = () => T(() => [...document.querySelectorAll('#knaldTitel, #knaldTekst, #knaldMission .mission-tekst, #ildVindue .færdig-kort, #ildVindue .undertekst, #ildVindue .pille')]
    .filter((e) => e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent));
  const dobbelt = (l) => { const s2 = l.flatMap(sætninger); return s2.filter((x, i) => s2.indexOf(x) !== i); };
  await K2('forfra', 4);
  await K2('gnist');
  await K2('spol', 0.3);
  const underKæde = { tonet: await K2('panelTonet'), d: dobbelt(await tekster()) };
  await K2('spol', 30);
  await p.waitForTimeout(400);
  const efter = { tonet: await K2('panelTonet'), d: dobbelt(await tekster()), kort: await K2('færdigKort') };
  tjek('laboratoriet: højre panel er tonet ned under kæden og ikke bagefter, kortet kommer, og ingen sætning står to steder (panelet, "Næste skridt", kortet og beskederne)',
    !(await T(() => atomlabTest.ild.forløb.kører())) && underKæde.tonet && !efter.tonet && efter.kort && !underKæde.d.length && !efter.d.length, JSON.stringify({ underKæde, efter }));
  await c3.close();
}

// ---------- Telefon på langs: højre panel foldet første gang ----------
{
  const { ctx: c4, page: p } = await side({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true }, `${ADRESSE}/index.html?test#ild`);
  await p.waitForFunction(() => window.atomlabTest?.ild, null, { timeout: 20000 });
  await p.evaluate(() => localStorage.removeItem('atomlabPaneler'));
  await p.evaluate(() => atomlabTest.ild.vis('knaldgas'));
  await p.waitForTimeout(300);
  const foldet = await p.evaluate(() => document.getElementById('ild').classList.contains('skjul-højre'));
  await p.click('#ild .panel-fane.højre');
  await p.evaluate(() => { atomlabTest.ild.vælgScene('bord'); atomlabTest.ild.vis('knaldgas'); });
  await p.waitForTimeout(300);
  const igen = await p.evaluate(() => document.getElementById('ild').classList.contains('skjul-højre'));
  tjek('telefon på langs: højre panel står foldet første gang i knaldgassen, og når man har hentet det, bliver det fremme',
    foldet && !igen, JSON.stringify({ foldet, igen }));
  await c4.close();
}

tjek('ingen konsolfejl', fejl.length === 0, fejl.join(' | '));
await browser.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
