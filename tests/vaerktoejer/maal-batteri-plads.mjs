// Batteriets plads på skærmen (6. december 2026): skærmbilleder i hvile og under afladning (Hurtig) i telefon-, tablet- og
// pc-størrelse, og målene: batteriets bredde, skiltenes skrifthøjde og om "Næste skridt" dækker kassen.
// Brug: node tests/vaerktoejer/maal-batteri-plads.mjs [mappe]   (billederne gemmes i tests/billeder/batteri-plads)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = process.argv[2] ?? billedmappe('batteri-plads');
const STØRRELSER = {
  pc: [1280, 800, false],
  'tablet-langs': [1024, 768, true],
  'tablet-hoejkant': [768, 1024, true],
  'tlf-langs': [844, 390, true],
  'tlf-langs-stor': [892, 412, true],
  'tlf-hoejkant': [390, 844, true],
};
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const fejl = [];
for (const [navn, [w, h, touch]] of Object.entries(STØRRELSER)) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push(`${navn} pageerror: ${e.message}`));
  await page.goto(`${ADRESSE}/?test#batteri`);
  await page.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ batteri: 1 })));
  await page.reload();
  await page.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(6000);
  const mål = () => page.evaluate(() => atomlabTest.batteri.plads());
  const hvile = await mål();
  await page.screenshot({ path: `${UD}/${navn}-hvile.png` });
  await page.click('#batteri [data-batteri-fart="2"]');
  await page.click('#batteri [data-batteri-tilstand="aflad"]');
  await page.waitForTimeout(5000);
  const aflad = await mål();
  await page.screenshot({ path: `${UD}/${navn}-aflad.png` });
  console.log(navn, 'hvile', JSON.stringify(hvile));
  console.log(navn, 'aflad', JSON.stringify(aflad));
  await ctx.close();
}
await b.close();
console.log(fejl.length ? `Fejl:\n${fejl.join('\n')}` : 'Ingen fejl');
