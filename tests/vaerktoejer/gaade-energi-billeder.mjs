// Billeder af gåden om mørk energi på bestemte tidspunkter (wow-runden, 23. december 2026). Scenen spoles, og så tages billedet.
// Brug: FULD_GRAFIK=1 node tests/vaerktoejer/gaade-energi-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [skinne,1a,1b,…]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, vælg] = process.argv;
const br = await chromium.launch({ args: ARGS, fuldGrafik: true });
const t = touch === 'touch';
const ctx = await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
await p.addInitScript(() => localStorage.setItem('atomlabGaaderSkinne', '1'));
await p.goto(`${ADRESSE}?test#gaader`);
await p.waitForFunction(() => window.atomlabTest?.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000 });
const tag = async (id) => { if (!vælg || vælg.split(',').includes(id)) { await p.waitForTimeout(450); await p.screenshot({ path: `${mappe}/${navn}-${id}.png` }); } };
if (!vælg || vælg.includes('skinne')) {
  for (let i = 0; i < 10; i++) await p.evaluate(() => document.querySelector('[data-skinne="1"]').click());
  await p.waitForTimeout(2500);
  await tag('skinne');
}
await p.evaluate(() => atomlabTest.gaader.visGåde('moerkenergi'));
await p.waitForFunction(() => atomlabTest.gaader.scene()?.klar(), null, { timeout: 30000 });
const spol = (s) => p.evaluate((x) => atomlabTest.gaader.scene().spol(x), s);
const næste = () => p.evaluate(() => atomlabTest.gaader.næste());
await p.waitForTimeout(800);
await tag('1a');
await p.click('[data-id="slip"]'); await spol(3); await tag('1b'); await spol(4); await tag('1c');
await næste(); await spol(4); await tag('1d'); await spol(1.6); await tag('1e'); await spol(8); await tag('1f'); await spol(9); await tag('1g');
await næste(); await tag('2a'); await næste(); await spol(4); await tag('2b'); await p.click('[data-id="svagere"]'); await spol(2); await tag('2c');
await næste(); await spol(5); await tag('3a'); await næste(); await næste(); await spol(14); await tag('3b');
await br.close();
