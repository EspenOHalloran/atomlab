// Kvantefysik: Shaderne i Atomets toner og Gennem bakken er klar, før scenen ses, så det ikke hakker (Småting, 2. januar 2027). Browseren lader, som om
// den oversætter i baggrunden (som Chrome på tabletten), og der tegnes med fuld grafik: Med TEST_HURTIG springes shaderne på forhånd over.
// window.langsomHak har hver gang, siden ventede på en shader. Tallene billede for billede: tests/vaerktoejer/hak-bevaegelse.mjs toner-lab|bakken-lab
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { langsomOversættelse } from './vaerktoejer/langsom-oversaettelse.mjs';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const c = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.3 });
await c.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { striber: { taget: 1 }, toner: { taget: 1 }, bakken: { taget: 1 } } })));
await c.addInitScript(langsomOversættelse, { linse: 200, andre: 200 });
const p = await c.newPage();
p.setDefaultTimeout(60000);
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
// Gør noget, vent til antal billeder er tegnet, og giv ventetiderne på shaderne imens
const hak = async (gør, del, klar = () => true) => {
  await p.evaluate(() => { window.langsomHak.length = 0; });
  await p.evaluate(gør, del);
  await p.waitForFunction(klar, del, { polling: 100 });
  await p.evaluate(() => new Promise((f) => { let n = 30; const trin = () => (n-- ? requestAnimationFrame(trin) : f()); trin(); }));
  return p.evaluate(() => window.langsomHak.map((h) => h.ms));
};
const vælg = (del) => document.querySelector(`#kvante [data-kv-scene="${del}"]`).click();
const fremme = (del) => atomlabTest.kvante[del].synlig();

await p.goto(`${ADRESSE}/?test#kvante`);
await p.waitForFunction(() => window.atomlabTest?.kvante?.synlig(), null, { polling: 100 });
// Mælkevejen hentes et par sekunder efter start, og bænken laver sine egne shadere. Begge dele skal være færdige, ellers tælles deres ventetid med
await p.evaluate(async () => {
  await (await import('/js/stjernehimmel.js')).hentMælkevej();
  const { verden } = await import('/js/scene3d.js');
  let antal = -1, ro = performance.now();
  while (performance.now() - ro < 1000) {
    await new Promise((f) => requestAnimationFrame(f));
    const nu = verden.renderer.info.programs.length + window.langsomHak.length;
    if (nu !== antal) { antal = nu; ro = performance.now(); }
  }
});
const toner = await hak(vælg, 'toner', fremme);
const dal = await hak(() => atomlabTest.kvante.toner.sætSky(0.6), 'toner', () => atomlabTest.kvante.toner.synlig());
const frem = await p.evaluate(() => [atomlabTest.kvante.toner.blender()?.på]);
tjek('Atomets toner: der ventes ikke på en shader, når bordet fra Blender kommer frem', !toner.length && frem[0], JSON.stringify({ toner, frem }));
tjek('dalen: der ventes ikke på en shader, når strengen og lyset toner ud', !dal.length, JSON.stringify(dal));
const bakke = await hak(vælg, 'bakke', fremme);
const skud = await hak(() => atomlabTest.kvante.bakke.skydÉn(), 'bakke');
tjek('Gennem bakken: der ventes ikke på en shader, når bordet fra Blender kommer frem, og når der skydes', !bakke.length && !skud.length && (await p.evaluate(() => atomlabTest.kvante.bakke.blender()?.på)), JSON.stringify({ bakke, skud }));
tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
