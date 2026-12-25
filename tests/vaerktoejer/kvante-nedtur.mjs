// Billeder af turen ned gennem kvantecomputeren (Kvantefysik, "Pilen på kuglen" trin 1, js/kvante/nedtur.js).
// Brug: node tests/vaerktoejer/kvante-nedtur.mjs [pc|tablet|hoejkant|telefon] [steder på pilen, fx 0,0.27,0.57,1, og "slut" for de sidste sekunder] [ekstra til adressen, fx simpel]
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('kvante-nedtur');
const [enhed = 'pc', steder = '0,0.27,0.57,0.83,0.97,slut', ekstra = ''] = process.argv.slice(2);
const [width, height] = { pc: [1600, 900], tablet: [1340, 800], hoejkant: [800, 1340], telefon: [844, 390] }[enhed];
const touch = enhed !== 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
const p = await c.newPage();
p.setDefaultTimeout(90000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
await p.goto(`${ADRESSE}/?test&kugle${ekstra ? `&${ekstra}` : ''}#kvante`);
await p.waitForFunction(() => atomlabTest.kvante?.kugle?.synlig(), null, { polling: 100 });
await p.evaluate(() => document.querySelector('#kvante .tur-knap').click());
await p.locator('.tur-liste button', { hasText: 'Pilen på kuglen' }).click();
await p.waitForFunction(() => atomlabTest.kvante.kugle.nedtur.fase() === 'ned', null, { polling: 100 });
await p.waitForTimeout(1500);
for (const s of steder.split(',')) {
  if (s === 'slut') {
    await p.evaluate(() => { const k = atomlabTest.kvante.kugle; k.nedtur.sæt(1); for (let i = 0; i < 80 && k.nedtur.fase() === 'ned'; i++) k.spol(0.05); });
    for (const [i, t] of [0.9, 0.6, 0.65, 0.5, 2].entries()) {
      await p.evaluate((t) => atomlabTest.kvante.kugle.spol(t), t);
      await p.screenshot({ path: `${UD}/${enhed}-slut${i}.png` });
    }
    continue;
  }
  await p.evaluate((u) => { const k = atomlabTest.kvante.kugle; k.nedtur.sæt(u); for (let i = 0; i < 90; i++) if (u < 1) k.spol(0.05); }, Number(s));
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${UD}/${enhed}-${s}.png` });
}
console.log(UD, JSON.stringify(await p.evaluate(() => atomlabTest.kvante.forløb.fase())));
await b.close();
