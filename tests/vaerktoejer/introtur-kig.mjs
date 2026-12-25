// Billeder af introturens scener med fuld grafik på faste tidspunkter (hurtigere end hele filmen). Kan køres for flere scener samtidig.
// Brug: node tests/vaerktoejer/introtur-kig.mjs <scene-id> [pc|fire (4K)|tablet|hoejkant|telefon (på højkant)|lille (telefon på langs)] [tidspunkter, fx 0.5,3,6.5] [ekstra JSON til scenen]
// ROLIG=1 foran: med "reducer bevægelse". MERE=&ildbord=gammel foran kommandoen lægger noget til adressen.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [id, navn = 'pc', tider = '0.3,2.5,4.5,6.8', ekstra = '{}'] = process.argv.slice(2);
const LISTE = process.env.LISTE ?? 'hel'; // LISTE=kort foran: den korte udgave
const STØRRELSER = { fire: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }, pc: { viewport: { width: 1280, height: 720 } }, lille: { viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, telefon: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true }, hoejkant: { viewport: { width: 800, height: 1200 }, hasTouch: true, isMobile: true } };
const UD = billedmappe('introtur-kig');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const page = await (await b.newContext({ ...STØRRELSER[navn], reducedMotion: process.env.ROLIG ? 'reduce' : 'no-preference' })).newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await page.goto(`${ADRESSE}/?test${process.env.MERE ?? ""}#introtur${LISTE === 'kort' ? ':kort' : ''}`);
await page.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await page.evaluate(async ([scene, mere, liste]) => {
  const { LISTER } = await import('/js/data/introtur.js');
  const nr = LISTER[liste].findIndex((x) => x.id === scene);
  Object.assign(LISTER[liste][nr], mere);
  atomlabTest.introtur.begynd(nr);
}, [id, JSON.parse(ekstra), LISTE]);
await page.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører', null, { timeout: navn === 'fire' ? 400000 : 90000, polling: 50 }); // (4K uden grafikkort tager minutter)
// (en scene, der ikke er klar efter 30 s, springes over af motoren. Så er billedet af en anden scene)
const vist = await page.evaluate(() => atomlabTest.introtur.tilstand().id);
if (vist !== id) { console.log(`FEJL: ${id} blev sprunget over, og ${vist} vises. Ingen billeder.`); await b.close(); process.exit(1); }
for (const t of tider.split(',').map(Number)) {
  await page.evaluate((x) => { atomlabTest.introtur.pause(false); atomlabTest.introtur.tilTid(x); atomlabTest.introtur.pause(true); }, t);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${UD}/${id}-${navn}${process.env.MERE ? "-mere" : ""}-${t}.jpg`, type: 'jpeg', quality: 85 });
}
console.log(id, navn, JSON.stringify(await page.evaluate(() => atomlabTest.introtur.log())), 'fejl:', fejl.length ? fejl.slice(0, 4) : 'ingen');
await b.close();
