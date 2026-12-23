// Billeder af gåden om tyngdekraften (23. december 2026). requestAnimationFrame holdes, scenen spoles, og ét billede slippes
// ad gangen, så klikket og flyvningen kan ses på et præcist tidspunkt.
// Brug: FULD_GRAFIK=1 node tests/vaerktoejer/gaade-tyngdekraft-billeder.mjs <navn> <bredde> <højde> flyv|klik|jorden|sand|wien [mappe]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, hvad = 'klik', mappe = '.'] = process.argv;
const br = await chromium.launch({ args: ARGS });
const ctx = await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: +b < 1200, reducedMotion: process.env.ROLIG ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text())) console.log(m.type(), m.text().slice(0, 400)); });
await p.addInitScript(() => {
  localStorage.setItem('atomlabGaaderSkinne', '1');
  const org = window.requestAnimationFrame.bind(window); let kø = [];
  window.__frys = false;
  window.requestAnimationFrame = (f) => { if (!window.__frys) return org(f); kø.push(f); return 1; };
  window.__et = () => new Promise((ok) => org((t) => { const k = kø; kø = []; k.forEach((f) => f(t)); org(() => ok()); }));
});
await p.goto(`${ADRESSE}?test#gaader`);
await p.waitForFunction(() => window.atomlabTest?.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.gaader.visGåde('tyngdekraft'));
await p.waitForFunction(() => atomlabTest.gaader.scene()?.klar(), null, { timeout: 30000 });
await p.waitForTimeout(900);
await p.evaluate(() => { window.__frys = true; });
let n = 0;
const T = () => p.evaluate(() => { const s = atomlabTest.gaader.scene().scene(); return `${s.fase} z=${s.z.toFixed(2)} timer=${s.timer.toFixed(2)} hænger=${s.hænger} træk=${s.træk.toFixed(2)}`; });
const spol = (s) => p.evaluate((x) => atomlabTest.gaader.scene().spol(x), s);
const billede = async () => { await p.evaluate(() => window.__et()); await p.screenshot({ path: `${mappe}/${navn}-${n}.png` }); console.log(n++, await T()); };
const tilFase = (f, eks = 0) => p.evaluate(([x, e]) => { const s = atomlabTest.gaader.scene(); for (let i = 0; i < 1500 && s.scene().fase !== x; i++) s.spol(1 / 30); s.spol(e); }, [f, eks]);
if (hvad === 'flyv') {
  await billede();
  await tilFase('ud', 0.8); await billede();
  await spol(0.35); await billede();
  await spol(0.35); await billede();
  await tilFase('hold', 1.2); await billede();
} else if (hvad === 'klik') {
  await tilFase('bord', 1.2); await billede();
  await p.evaluate(() => { const s = atomlabTest.gaader.scene(); s.greb?.(1.3, 1.45); s.spol(0.7); }); await billede();
  await p.evaluate(() => atomlabTest.gaader.næste());
  await spol(1.2); await billede();
  await spol(1.5); await billede();
} else if (hvad === 'sand') { // trin 2: før gættet, parrene, dykket, bølgen og de tre bud
  await p.evaluate(() => { atomlabTest.gaader.næste(); atomlabTest.gaader.næste(); });
  await spol(1); await billede();
  await p.evaluate(() => atomlabTest.gaader.næste());
  await spol(0.5); await billede();
  await spol(4); await billede();
  await p.evaluate(() => document.querySelector('[data-id="dyk"]').click());
  for (const s of [0.6, 0.5, 0.7, 1.9]) { await spol(s); await billede(); }
  await spol(3); await billede();
  await spol(6.5); await billede();
} else if (hvad === 'wien') { // trin 3: dag, sporvognen, natten to gange, diamanterne og det sidste billede
  await p.evaluate(() => { for (let i = 0; i < 4; i++) atomlabTest.gaader.næste(); });
  await spol(2); await billede();
  await spol(6.5); await billede();
  await p.evaluate(() => document.querySelector('[data-id="nat"]').click());
  await spol(6); await billede();
  await spol(3.2); await billede();
  await p.evaluate(() => document.querySelector('[data-id="diamant"]').click());
  await spol(3); await billede();
  await p.evaluate(() => { atomlabTest.gaader.næste(); atomlabTest.gaader.næste(); });
  await spol(4); await billede();
} else {
  await tilFase('bord'); await p.evaluate(() => atomlabTest.gaader.næste()); await spol(5);
  await p.evaluate(() => { [...document.querySelectorAll('[data-id="vaek"]')][0]?.click(); });
  await spol(1.0); await billede();
  await tilFase('tomt', 0.4); await billede();
  await spol(5.5); await billede();
  await spol(2.4); await billede();
  await tilFase('klump', 2.5); await billede();
  await p.evaluate(() => { [...document.querySelectorAll('[data-id="tilbage"]')][0]?.click(); });
  await spol(0.8); await billede();
}
await br.close();
