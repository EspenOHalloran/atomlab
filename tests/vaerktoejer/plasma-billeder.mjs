// Stjerneovnen: billeder af plasmaet ved flere temperaturer med fuld grafik og en fast tilfældighed, så før og efter kan
// sammenlignes, og et tal for, hvor tydelige kernerne er (3D-reviewets nr. 3, 22. december 2026).
// Brug: node tests/vaerktoejer/plasma-billeder.mjs <navn> [temperaturer, fx 3,15,60,120] [størrelser, fx pc,tablet]
// Billederne og tallene (<størrelse>-<temperatur>.json: hver kernes plads på skærmen) lægges i tests/billeder/plasma/<navn>.
// Tydeligheden regnes af tests/vaerktoejer/plasma-tydelig.py.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const navn = process.argv[2] ?? 'nu';
const temperaturer = (process.argv[3] ?? '3,15,60,120').split(',').map(Number);
const STØRRELSER = {
  pc: [1280, 800, false],
  tablet: [1280, 700, true],
  'tablet-hoejkant': [800, 1240, true],
  telefon: [390, 844, true],
};
const valgte = (process.argv[4] ?? 'pc,tablet').split(',');
const UD = billedmappe(`plasma/${navn}`);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
await Promise.all(valgte.map(async (s) => {
  const [width, height, touch] = STØRRELSER[s];
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    let f = 12345; // fast tilfældighed (mulberry32)
    Math.random = () => { f = (f + 0x6d2b79f5) | 0; let t = Math.imul(f ^ (f >>> 15), 1 | f); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('atomlabGuide', JSON.stringify({ fusion: 1, 'fusion-rejse': 1 }));
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (e) => console.log(`${s} pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`${s} ${m.type()}: ${m.text()}`); });
  await page.goto(`${ADRESSE}/?test#fusion`);
  await page.waitForFunction(() => window.atomlabTest?.fusion && document.querySelector('#fusion:not(.skjult)'), null, { polling: 100 });
  await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    verden.styring.autoRotate = false;
  });
  await page.waitForTimeout(6000); // (kameraet zoomer på plads)
  for (const T of temperaturer) {
    await page.evaluate((T) => { atomlabTest.fusion.temperatur(T); document.querySelector('#fusTid [data-tid="pause"]')?.click(); }, T);
    await page.waitForTimeout(1200);
    const kerner = await page.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const k = verden.kamera;
      return atomlabTest.fusion.partikler().map((p) => {
        const v = k.position.clone().fromArray(p.pos);
        const afstand = k.position.distanceTo(v);
        v.project(k);
        return { type: p.type, x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, r: (0.3 * innerHeight) / (2 * afstand * Math.tan((20 * Math.PI) / 180)), afstand };
      });
    });
    await page.screenshot({ path: `${UD}/${s}-${T}.png` });
    writeFileSync(`${UD}/${s}-${T}.json`, JSON.stringify(kerner));
    await page.evaluate(() => document.querySelector('#fusTid [data-tid="spil"]')?.click());
  }
  // Øjeblikket ved den første fusion ("Vis mig"): 0,12, 0,45 og 1 s inde i det
  if (process.argv[5] === 'fusion') {
    await page.evaluate(() => { atomlabTest.fusion.temperatur(15); atomlabTest.fusion.visMig(); });
    let sidst = 0;
    for (const t of [0.12, 0.45, 1]) {
      await page.evaluate(([t, sidst]) => {
        const f = atomlabTest.fusion;
        if (!sidst) for (let i = 0; i < 900 && !(f.øjeblik()?.t < 0.1); i++) f.spolAlt(0.02);
        for (let i = 0; i < 40 && f.øjeblik() && f.øjeblik().t < t; i++) f.spolAlt(0.02);
        document.querySelector('#fusTid [data-tid="pause"]')?.click(); // (effekterne går videre på pause, så billedet tages med det samme)
      }, [t, sidst]);
      await page.screenshot({ path: `${UD}/${s}-fusion-${t}.png` });
      await page.evaluate(() => document.querySelector('#fusTid [data-tid="spil"]')?.click());
      sidst = t;
    }
  }
  await ctx.close();
}));
await b.close();
console.log('Færdig:', UD);
