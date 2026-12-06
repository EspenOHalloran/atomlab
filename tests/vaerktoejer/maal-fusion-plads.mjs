// Stjerneovnens plads på skærmen (6. december 2026): skærmbilleder i telefon-, tablet- og pc-størrelse og målene: scenen
// (hullet), ovnens diameter, en protons diameter, skriften i "+… MeV" (px) og hvor meget "Næste skridt" og tidsknappen dækker ovnen.
// Brug: node tests/vaerktoejer/maal-fusion-plads.mjs [mappe]   (billederne gemmes i tests/billeder/fusion-plads)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = process.argv[2] ?? billedmappe('fusion-plads');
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
  await page.goto(`${ADRESSE}/?test#fusion`);
  await page.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ fusion: 1, 'fusion-rejse': 1 })));
  await page.reload();
  await page.waitForFunction(() => window.atomlabTest?.fusion && document.querySelector('#fusion:not(.skjult)'), null, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(7000);
  const mål = await page.evaluate(() => atomlabTest.fusion.plads());
  // "Næste skridt" i sin højeste tilstand: den længste tekst med "Vis mig"
  const langt = await page.evaluate(async () => {
    document.getElementById('fusMissionTekst').textContent = 'Skyd en proton mod deuterium, den orange (D + p)';
    document.getElementById('fusVisMig').hidden = false;
    return atomlabTest.fusion.plads();
  });
  await page.screenshot({ path: `${UD}/${navn}.png` });
  console.log(navn, JSON.stringify(mål));
  console.log(navn, 'langt', JSON.stringify(langt));
  await ctx.close();
}
await b.close();
console.log(fejl.length ? `Fejl:\n${fejl.join('\n')}` : 'Ingen fejl');
