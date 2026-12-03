// Kvantefysik, dalen i "Strengen og trappen" (forløb 2 "Atomets toner", T2 i docs/plan-kvante-forloeb-2-3.md, 3. december
// 2026): modellen E(a) = 13,6 eV · ((a₀/a)² − 2a₀/a) og teksterne i Node, skyderen "Skyens størrelse" (et rigtigt træk
// med musen) klemmer skyen og viser måleren, bunden falder på plads, måleren står inden for scenen og ikke oven i atomet
// og trappen, elektronen går til trin 1, og alt andet får skyen tilbage til bunden og strengen og lyset frem igen.
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI } from './hjaelp.mjs';
import {
  dalEnergi, bevægelse, træk, skyStørrelse, skySkyder, dalKurve, dalX, søjler, skyNmTekst, panelTekst, skiltTekst, panelTal, DAL_TEKST,
} from '../js/data/kvante-toner.js';
const UD = billedmappe('kvante-dal');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const nær = (a, c, tol = 1e-9) => Math.abs(a - c) < tol;

// ---------- Modellen og teksterne (Node) ----------
const ks = Array.from({ length: 401 }, (_, i) => 1 / 3 * 9 ** (i / 400));
const laveste = ks.reduce((a, k) => (dalEnergi(k) < dalEnergi(a) ? k : a));
const kurve = dalKurve();
const kurveBund = kurve.reduce((a, p) => (p[1] > a[1] ? p : a));
const m = {
  bund: dalEnergi(1), laveste, halv: dalEnergi(0.5), b: bevægelse(0.5) / bevægelse(1), t: træk(0.5) / træk(1), tre: dalEnergi(3),
  snap: [skyStørrelse(47), skyStørrelse(50), skyStørrelse(53), skyStørrelse(56), skyStørrelse(0), skyStørrelse(100)], skyder: skySkyder(1),
  kurveStart: kurve[0][1], kurveBund, søjle1: søjler(1), søjleLille: søjler(0.4), nm: [skyNmTekst(1), skyNmTekst(3)],
};
tjek('modellen: bunden er −13,6 eV ved a₀ (det laveste punkt), halv størrelse giver 0, bevægelsen ganges med 4 og trækket med 2, skyderen falder på plads ved bunden, og kurven starter øverst og har bunden ved a₀',
  nær(m.bund, -13.6) && nær(m.laveste, 1, 0.01) && nær(m.halv, 0) && nær(m.b, 4) && nær(m.t, 2) && m.tre < 0 && m.tre > m.bund
  && m.snap.slice(0, 3).every((k) => k === 1) && m.snap[3] > 1 && nær(m.snap[4], 1 / 3, 0.001) && m.snap[5] === 3 && m.skyder === 50
  && nær(m.kurveStart, 0, 1e-6) && nær(kurveBund[0], dalX(1), 0.02) && m.søjle1.træk === 2 * m.søjle1.bevægelse && m.søjleLille.bevægelseOver
  && m.nm.join() === '0,053 nm,0,16 nm', JSON.stringify(m));

const tekster = ['klemt', 'bund', 'bred'].map((k) => panelTekst(k));
const skilte = ['klemt', 'bund', 'bred'].map((k, i) => skiltTekst({ sidst: 'sky', k: [0.5, 1, 2][i] }).titel);
const alt = tekster.map((p) => p.tekst).join(' ');
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): elektronen kredser ikke som en planet, og der er ingen eV på skærmen
const fælder = [/kredser/, /drejer rundt/, /\beV\b/, /øjeblikkelig/].filter((r) => r.test(alt + skilte.join(' '))).map(String);
tjek('teksterne: panelet højst tre sætninger for klemt, bund og bred, skiltet siger stedet, tallet er skyens størrelse i nm, og ingen fælder',
  tekster.every((p) => p.titel && sætningerI(p.tekst) <= 3) && skilte.join('|') === 'Skyen er klemt, og energien stiger|Bunden af dalen: det nederste trin|Skyen er bredt ud, og energien stiger'
  && panelTal({ k: 1 }).værdi === '0,053 nm' && !fælder.length && Object.values(DAL_TEKST).every(Boolean) && /nederste trin/.test(tekster[1].tekst),
  JSON.stringify({ tekster, skilte, fælder }));

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
const T = (f, x) => page.evaluate(f, x);

await page.goto(`${ADRESSE}/?test#kvante`);
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante?.synlig(), null, { timeout: 30000, polling: 100 });
await page.click('#kvante [data-kv-scene="toner"]');
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'toner', null, { timeout: 10000, polling: 100 });
await page.waitForTimeout(400);
const før = await T(() => ({ ...atomlabTest.kvante.toner.dal(), panel: atomlabTest.kvante.panel().titel }));

// Et rigtigt træk med musen i skyderen "Skyens størrelse" mod "lille"
const kasse = await page.locator('#kvtSky').boundingBox();
await page.mouse.move(kasse.x + kasse.width / 2, kasse.y + kasse.height / 2);
await page.mouse.down();
await page.mouse.move(kasse.x + kasse.width * 0.25, kasse.y + kasse.height / 2, { steps: 6 });
await page.mouse.up();
await T(() => atomlabTest.kvante.toner.spol(1));
const s1 = await T(() => { const k = atomlabTest.kvante; return { ...k.toner.dal(), panel: k.panel(), skilt: k.skilt().titel, stråle2: k.toner.stråle() }; });
await page.screenshot({ path: `${UD}/1-klemt.png` });
tjek('skyderen: et træk mod "lille" klemmer skyen (mindre radius), måleren kommer frem, strengen og lyset er væk, og panelet og skiltet siger "klemt" med størrelsen i nm',
  !før.dal && før.måler === null && før.skyder === 50 && s1.dal && s1.k < 0.8 && s1.sky < før.sky * 0.85 && s1.måler?.opacity > 0.99 && !s1.streng && !s1.stråle && !s1.stråle2.iAtom
  && s1.panel.titel === 'Skyen er klemt' && /nm$/.test(s1.panel.tal) && s1.skilt === 'Skyen er klemt, og energien stiger' && s1.søjler.bevægelse > s1.søjler.træk * 0.9,
  JSON.stringify({ før, s1 }));

// Bunden: tæt på falder skyderen på plads, prikken står lavest (blå), og søjlerne viser trækket dobbelt så langt som bevægelsen
const s2 = await T(() => {
  const k = atomlabTest.kvante;
  const t = k.toner;
  const y = {};
  let skilt, panel;
  for (const x of [30, 53, 80]) {
    t.skySkyder(x);
    t.spol(1.2);
    y[x] = { ...t.dal() };
    if (x === 53) { skilt = k.skilt().titel; panel = k.panel(); }
  }
  return { y, skilt, panel };
});
const bund = s2.y[53];
tjek('bunden: skyderen falder på plads ved a₀ (0,053 nm), prikken står lavere end ved en klemt og en bred sky, og trækket er dobbelt så langt som bevægelsen',
  bund.k === 1 && bund.skyder === 50 && bund.prik.y > s2.y[30].prik.y && bund.prik.y > s2.y[80].prik.y && s2.y[80].k > 1.5
  && nær(bund.søjler.træk, 2 * bund.søjler.bevægelse, 0.5) && s2.skilt === 'Bunden af dalen: det nederste trin' && s2.panel.titel === 'Bunden af dalen' && s2.panel.tal.endsWith('0,053 nm'),
  JSON.stringify(s2));

// Måleren står inden for scenen og ikke oven i atomet, skyen eller trappen (bredt og smalt billede)
const plads = [];
for (const [w, h] of [[892, 412], [1024, 768], [390, 844]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(500);
  await T(() => { const t = atomlabTest.kvante.toner; t.skySkyder(100); t.spol(1.5); });
  await page.screenshot({ path: `${UD}/2-maaler-${w}x${h}.png` });
  plads.push(await T(() => {
    const t = atomlabTest.kvante.toner;
    const r = document.getElementById('kvanteVindue').getBoundingClientRect();
    const d = t.dal().måler;
    const inden = d && d.left >= r.left - 1 && d.right <= r.right + 1 && d.top >= r.top - 1 && d.bottom <= r.bottom + 1;
    const ind = (a) => a.left < d.right && d.left < a.right && a.top < d.bottom && d.top < a.bottom;
    const mærker = t.mærkeKasser().filter((x) => ['atom', 'trappe', 'fri', 'trin1'].includes(x.hvad));
    const a = t.atomPunkt();
    return { w: innerWidth, inden, rammer: mærker.filter(ind).map((x) => x.hvad), atom: a.x > d.left && a.x < d.right && a.y > d.top && a.y < d.bottom, antal: mærker.length };
  }));
}
tjek('måleren står inden for scenen og ikke oven i atomet, "Hydrogenatom", trappen og "Fri" på 892×412, 1024×768 og 390×844',
  plads.every((p) => p.inden && !p.rammer.length && !p.atom && p.antal === 4), JSON.stringify(plads));
await page.setViewportSize({ width: 1280, height: 800 });
await page.waitForTimeout(300);

// Alt andet får skyen tilbage til bunden: strengen og lyset kommer igen, måleren går væk, og lyset løfter igen
const s3 = await T(() => {
  const t = atomlabTest.kvante.toner;
  t.skySkyder(10);
  t.spol(1);
  t.sætTone(2);
  const lige = { ...t.dal() };
  t.spol(1.5);
  const efter = { ...t.dal() };
  t.sætNm(121.6);
  t.spol(1);
  return { lige, efter, trin: t.trappe().trin };
});
tjek('væk fra dalen: en ny tone får skyen tilbage til bunden (skyderen i midten), måleren toner væk, strengen og lyset kommer igen, og ultraviolet løfter elektronen igen',
  !s3.lige.dal && s3.lige.k === 1 && s3.lige.skyder === 50 && s3.efter.måler === null && s3.efter.streng && s3.efter.stråle && Math.abs(s3.efter.kVis - 1) < 0.01 && s3.trin === 2,
  JSON.stringify(s3));

// Står elektronen højere end trin 1, går den til trin 1, når skyen klemmes, og et tryk på atomet gør ingenting i dalen
const s4 = await T(() => {
  const t = atomlabTest.kvante.toner;
  t.forfra();
  t.løft(3);
  t.spol(0.9);
  const før = t.trappe().trin;
  t.skySkyder(25);
  t.trykAtom();
  t.spol(3);
  return { før, trin: t.trappe().trin, fald: t.fald(), dal: t.dal().dal, ringe: t.trappe().ringe };
});
tjek('elektronen på trin 3 går til trin 1, når skyen klemmes, og bliver der (ingen fald og intet lys i dalen)',
  s4.før === 3 && s4.trin === 1 && s4.fald === null && s4.dal && s4.ringe === 0, JSON.stringify(s4));

// "Forfra" og et skærmskift rydder op: måleren er væk, og næste gang er skyen ved bunden
const s5 = await T(() => {
  const t = atomlabTest.kvante.toner;
  t.forfra();
  return { ...t.dal() };
});
await T(() => { atomlabTest.kvante.toner.skySkyder(90); location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const væk = await T(() => [...document.querySelectorAll('#kvante .kvt-dal')].every((el) => el.hidden));
tjek('"Forfra" fjerner måleren og sætter skyen ved bunden, og et skærmskift skjuler måleren',
  !s5.dal && s5.måler === null && s5.k === 1 && s5.skyder === 50 && s5.streng && væk, JSON.stringify({ s5, væk }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
