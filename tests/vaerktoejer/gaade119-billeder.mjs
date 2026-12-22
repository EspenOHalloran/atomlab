// Billeder af gåden om grundstof 119 på et præcist tidspunkt (wow-runden, 22. december 2026): requestAnimationFrame holdes, scenen
// spoles, og ét billede slippes ad gangen, så et glimt på 0,3 s kan ses, selv om testbrowseren tegner ét billede i sekundet.
// Brug: FULD_GRAFIK=1 node tests/vaerktoejer/gaade119-billeder.mjs <navn> <bredde> <højde> smelt|kort [mappe]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const ud = `${process.argv[6] ?? '.'}/`;
const [,, navn, b, h, hvad = 'smelt'] = process.argv;
const br = await chromium.launch({ args: ARGS });
const ctx = await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: +b < 1200 });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('FEJL', e.message));
await p.addInitScript(() => {
  localStorage.setItem('atomlabGaaderSkinne', '1');
  const org = window.requestAnimationFrame.bind(window); let kø = [];
  window.__frys = false;
  window.requestAnimationFrame = (f) => { if (!window.__frys) return org(f); kø.push(f); return 1; };
  window.__et = () => new Promise((ok) => org((t) => { const k = kø; kø = []; k.forEach((f) => f(t)); org(() => ok()); }));
});
await p.goto(`${ADRESSE}?test#gaader`);
await p.waitForFunction(() => window.atomlabTest?.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.gaader.visGåde('grundstof119'));
await p.waitForFunction(() => atomlabTest.gaader.scene()?.klar(), null, { timeout: 30000 });
await p.waitForTimeout(600);
let n = 0;
const tag = async (s) => { await p.evaluate(async (x) => { atomlabTest.gaader.scene().spol(x); await window.__et(); }, s); await p.screenshot({ path: `${ud}${navn}-f${n++}.png` }); };
if (hvad === 'smelt') {
  await p.evaluate(() => { window.__frys = true; const s = atomlabTest.gaader.scene(); atomlabTest.gaader.næste(); for (let i = 0; i < 90 && s.scene().skud.fase !== 'smelter'; i++) s.spol(1 / 30); });
  for (const s of [0.03, 0.2, 0.4, 0.7, 1.0]) await tag(s);
  await tag(1.0);
} else {
  await p.evaluate(() => { const g = atomlabTest.gaader; g.næste(); g.næste(); g.næste(); window.__frys = true; });
  await p.waitForTimeout(700);
  await tag(3);
  await p.evaluate(() => atomlabTest.gaader.næste());
  await tag(2);
}
await br.close();
