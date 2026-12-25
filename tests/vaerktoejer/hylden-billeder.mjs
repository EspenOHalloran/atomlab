// Skærmbilleder af hylden i Opdagelserne i de størrelser, hvor den kan gå galt (Hylden, 25. december 2026).
// Brug: node tests/vaerktoejer/hylden-billeder.mjs <mappe> [pc,stor,skarp,langs,ipad,smal,hoej,tlf,lille,tlflangs,lillelangs]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [mappe = '.', vælg] = process.argv.slice(2);
const STØRRELSER = { // bredde, højde, skærmens pixel pr. CSS-pixel, fingre
  stor: [1920, 1080, 1, false], pc: [1280, 800, 1, false], skarp: [1280, 720, 3, false], smal: [868, 720, 1, false],
  langs: [1340, 800, 1, true], ipad: [1024, 768, 2, true], hoej: [800, 1340, 1, true],
  tlf: [390, 844, 3, true], lille: [375, 667, 2, true], mini: [320, 568, 2, true], tlflangs: [844, 390, 3, true], lillelangs: [667, 375, 2, true], minilangs: [568, 320, 2, true],
};
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const kø = (vælg ? vælg.split(',') : Object.keys(STØRRELSER)).filter((n) => STØRRELSER[n]);
const arbejder = async () => {
  for (let navn; (navn = kø.shift());) {
    const [width, height, deviceScaleFactor, touch] = STØRRELSER[navn];
    const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(navn, 'pageerror', e.message));
    let hentet = 0;
    p.on('response', async (r) => { if (!/billeder\/biblioteket\//.test(r.url())) return; const l = (await r.body().catch(() => '')).length; hentet += l; });
    await p.goto(`${ADRESSE}/?test#opdagelser`);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${mappe}/${navn}.png` });
    const mål = await p.evaluate(() => { const o = document.querySelector('#opdHylde .opd-omslag').getBoundingClientRect(); return `${Math.round(o.width)} × ${Math.round(o.height)}`; });
    console.log(navn, `${width} × ${height}`, 'omslag', mål, 'hentet', Math.round(hentet / 1000), 'KB');
    await ctx.close();
  }
};
await Promise.all([arbejder(), arbejder(), arbejder(), arbejder()]);
await b.close();
