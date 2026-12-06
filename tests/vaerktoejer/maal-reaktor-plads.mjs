// Reaktorens plads på skærmen (6. december 2026): skærmbilleder af del 1 (efter et skud, så stumperne og skiltene ses) og
// del 2 (kædereaktionen kører, "Næste skridt" med grafen) i telefon-, tablet- og pc-størrelse, og målene: kassens
// størrelse, skiltenes skrifthøjde og hvor meget "Næste skridt" og tidsknappen dækker kassen.
// Brug: node tests/vaerktoejer/maal-reaktor-plads.mjs [mappe]   (billederne gemmes i tests/billeder/reaktor-plads)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = process.argv[2] ?? billedmappe('reaktor-plads');
const STØRRELSER = {
  pc: [1280, 800, false],
  'tablet-langs': [1024, 768, true],
  'tablet-hoejkant': [768, 1024, true],
  'tlf-langs': [844, 390, true],
  'tlf-langs-stor': [892, 412, true],
  'tlf-hoejkant': [390, 844, true],
};
const KUN = process.env.KUN?.split(',');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const fejl = [];
for (const [navn, [w, h, touch]] of Object.entries(STØRRELSER)) {
  if (KUN && !KUN.includes(navn)) continue;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push(`${navn} pageerror: ${e.message}`));
  await page.goto(`${ADRESSE}/?test#reaktor`);
  await page.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ 'reaktor-kerne': 1, 'reaktor-kæde': 1 })));
  await page.reload();
  await page.waitForFunction(() => window.atomlabTest?.reaktor && document.querySelector('#reaktor:not(.skjult)'), null, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(5000);
  // Del 1: skyd, og spol frem, til stumperne er fløjet et stykke ud
  await page.click('#reaktorSkyd');
  await page.evaluate(() => atomlabTest.reaktor.spol(2.2));
  await page.waitForTimeout(1500);
  const del1 = await page.evaluate(() => atomlabTest.reaktor.plads());
  await page.screenshot({ path: `${UD}/${navn}-del1.png` });
  // Del 2: kædereaktionen kører, så grafen står i "Næste skridt"
  await page.click('#reaktor .del-knap[data-del="kæde"]');
  await page.waitForTimeout(3000);
  await page.click('#reaktorStart').catch(() => {});
  await page.evaluate(() => atomlabTest.reaktor.spol(6));
  await page.waitForTimeout(2500);
  const del2 = await page.evaluate(() => atomlabTest.reaktor.plads());
  await page.screenshot({ path: `${UD}/${navn}-del2.png` });
  console.log(navn, 'del1', JSON.stringify(del1));
  console.log(navn, 'del2', JSON.stringify(del2));
  await ctx.close();
}
await b.close();
console.log(fejl.length ? `Fejl:\n${fejl.join('\n')}` : 'Ingen fejl');
