// Billeder af det sorte hul i 4K med fuld grafik, i introturen og i Kosmos, og med valgfrit grafiktrin.
// Brug: node tests/vaerktoejer/sorthul-4k.mjs <tur|kosmos> [4k|4k2|4k3|hd|tablet] [normal|hoej|tablet|auto] [mærke] [valg som JSON]
// 4k: 3840 × 2160 med devicePixelRatio 1. 4k2: 1920 × 1080 med 2 (Windows på 200 %). 4k3: 1280 × 720 med 3 (Windows på 300 %, som et fjernsyn ofte får).
// valg: { tider: [sekunder i turens scene], vinkler: [[afstand, grader over skiven, drejning]], ur: sekunder på linsens ur, skala: fast opløsning,
//   udsnit: [x, y] (øverste venstre hjørne i 4K-billedet: tegner kun 1280 × 720 punkter derfra, ca. ni gange hurtigere, brug størrelsen udsnit) }
// Billederne ligger i tests/billeder/sorthul-4k/. Uden grafikkort tager et billede i 4K 10-40 sekunder.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [hvor = 'tur', str = '4k', trin = 'normal', mærke = 'nu', json = '{}'] = process.argv.slice(2);
const valg = { tider: [1, 3.5, 6.5], vinkler: [[31, 11.3, 0]], ur: 40, ...JSON.parse(json) };
const STR = {
  '4k': { viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 }, '4k2': { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 },
  '4k3': { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 3 }, hd: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 },
  udsnit: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  tablet: { viewport: { width: 1340, height: 800 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true },
};
const UD = billedmappe('sorthul-4k');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext(STR[str]);
await ctx.addInitScript((t) => { if (t !== 'auto') localStorage.setItem('atomlabGrafik', t); }, trin);
const page = await ctx.newPage();
page.setDefaultTimeout(280000);
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
if (valg.skala) { // en fast opløsning af linsens lag (som den dynamiske opløsning ville give)
  await page.route('**/js/kosmos/linse.js', async (r) => {
    const svar = await r.fetch();
    await r.fulfill({ response: svar, body: (await svar.text()).replace('let skala = q.skala;', `let skala = ${valg.skala};`) });
  });
}
const t0 = Date.now();
const billede = async (navn) => {
  if (str === 'udsnit') { // (kameraet viser et udsnit af et billede på 3840 × 2160)
    await page.evaluate(async ([x, y]) => { const { verden } = await import('/js/scene3d.js'); verden.kamera.setViewOffset(3840, 2160, x, y, 1280, 720); }, valg.udsnit ?? [1280, 720]);
    await page.waitForTimeout(400);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }
  const fil = `${UD}/${mærke}-${hvor}-${str}-${trin}-${navn}`;
  await page.screenshot({ path: `${fil}.png`, timeout: 280000 });
  const l = await page.evaluate(async () => { const { verden, komponistPrøver } = await import('/js/scene3d.js'); const c = verden.renderer.domElement; return { lærred: [c.width, c.height], skala: atomlabTest.kosmos?.fænomen?.()?.linseSkala?.(), prøver: komponistPrøver() }; });
  console.log(`${fil}.png`, JSON.stringify(l), `${((Date.now() - t0) / 1000).toFixed(0)} s`);
};
if (hvor === 'tur') {
  await page.goto(`${ADRESSE}/?test#introtur:kort`);
  await page.waitForFunction(() => window.atomlabTest?.introtur, null, { polling: 100 });
  await page.evaluate(async () => {
    const { LISTER } = await import('/js/data/introtur.js');
    atomlabTest.introtur.begynd(LISTER.kort.findIndex((x) => x.id === 'sorthul'));
  });
  await page.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører', null, { polling: 50 });
  for (const t of valg.tider) {
    // Spol frem uden at tegne, og vent på to hele billeder (kopien og sløret er tonet væk)
    await page.evaluate((x) => { atomlabTest.introtur.pause(false); atomlabTest.introtur.tilTid(x); atomlabTest.introtur.pause(true); }, t);
    await page.waitForTimeout(2600);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await billede(`${t}s`);
  }
} else {
  await page.goto(`${ADRESSE}/?test#kosmos:sorthul`);
  await page.waitForFunction(() => atomlabTest.kosmos?.fænomen?.()?.kamera, null, { polling: 100 });
  for (const v of valg.vinkler) {
    await page.evaluate((w) => { atomlabTest.kosmos.fænomen().kamera(...w); }, v);
    await page.waitForTimeout(1500);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await billede(v.join('_'));
  }
}
console.log('fejl:', fejl.length ? fejl.slice(0, 4) : 'ingen');
await b.close();
