// Billeder af gåden "før Big Bang" på bestemte tidspunkter (wow-runden, 23. december 2026). Scenen spoles, og så tages billedet.
// Brug: FULD_GRAFIK=1 node tests/vaerktoejer/gaade-foer-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [skinne,1a,1b,…]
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
await p.evaluate(() => atomlabTest.gaader.visGåde('foerbigbang'));
await p.waitForFunction(() => atomlabTest.gaader.scene()?.klar(), null, { timeout: 30000 });
const spol = (s) => p.evaluate((x) => atomlabTest.gaader.scene().spol(x), s);
const næste = () => p.evaluate(() => atomlabTest.gaader.næste());
await p.waitForTimeout(800);
await tag('1a');
// 1a i dag, 1b unge galakser, 1c stjerner, 1d mørket, 1e skæret, 1f væggen, 1g set rundt, 2a minutter, 2b sekundet, 2c-2d
// farven løber ud, 2e stoppet, 2f-2h de tre bud, 3a teleskopet med støv, 3b uden støv, 3c det sidste billede
await tag('1a');
await p.click('[data-id="spol"]');
for (const [id, s] of [['1b', 2.6], ['1c', 2.8], ['1d', 3.0], ['1e', 2.2], ['1f', 1.6]]) { await spol(s); await tag(id); }
await næste(); await spol(9);
if (!vælg || vælg.includes('1g')) { const b0 = await p.$eval('#gaaderVindue', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width * 0.3, r.top + r.height * 0.45, r.width]; }); await p.mouse.move(b0[0], b0[1]); await p.mouse.down(); await p.mouse.move(b0[0] + b0[2] * 0.3, b0[1] + 20, { steps: 4 }); await p.mouse.up(); await tag('1g'); }
await næste(); await spol(1); await p.click('[data-id="spol"]'); await spol(3); await tag('2a'); await spol(4.5); await tag('2b');
await næste(); await spol(0.9); await tag('2c'); await spol(1.5); await tag('2d'); await spol(5); await tag('2e');
for (const id of ['2f', '2g', '2h']) { await p.click('[data-id="bud"]'); await spol(2.5); await tag(id); }
await næste(); await p.waitForFunction(() => atomlabTest.gaader.scene().scene().teleskop, null, { timeout: 20000 }); await spol(3); await tag('3a');
if (await p.$('[data-id="stoev"]')) { await p.click('[data-id="stoev"]'); await spol(4); await tag('3b'); }
await næste(); await næste(); await spol(3); await tag('3c');
await br.close();
