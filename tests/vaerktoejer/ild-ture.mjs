// Trinene i Ilds tre ture med panelerne og bordet fra Blender: node tests/vaerktoejer/ild-ture.mjs [telefon|tablet|pc]   (tests/billeder/ild/ture-*.png)
// 11 billeder på under et minut: trinene uden luppen, efter "Næste ›". GAMMEL=1 tager det gamle bord.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('ild');
const ST = { pc: { viewport: { width: 1440, height: 900 } }, tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } };
const st = process.argv[2] ?? 'telefon';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
await Promise.all([['startTur', [0, 1, 3], 0], ['startTur2', [0, 1, 2, 3], 4], ['startTur3', [0, 1, 2, 3], 8]].map(async ([tur, trin, nr]) => {
  const ctx = await b.newContext(ST[st]);
  await ctx.addInitScript(() => { const t = { taget: 1 }; localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { ild: t, ild2: t, ild3: t, 'knaldgas-varme': t, knaldgas: t } })); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => console.log(tur, e.message));
  await p.goto(`${ADRESSE}/?test${process.env.GAMMEL ? '' : '&ildbord=blender'}#ild`);
  await p.waitForFunction(() => window.atomlabTest?.ild?.tilstand().synlig, null, { polling: 200 });
  await p.evaluate((t) => atomlabTest.ild[t](), tur);
  for (const i of trin) {
    await p.evaluate((i) => document.querySelectorAll('#ild .fl-prik')[i]?.click(), i);
    await p.waitForTimeout(900);
    await p.evaluate(() => { atomlabTest.ild.spol(0.6); [...document.querySelectorAll('#ild .forløb-linje button')].find((x) => x.textContent.startsWith('Næste'))?.click(); });
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(500); await p.evaluate(() => atomlabTest.ild.spol(1)); }
    await p.waitForFunction(() => !atomlabTest.ild.fokusKører(), null, { polling: 200, timeout: 8000 }).catch(() => {});
    await p.screenshot({ path: `${UD}/ture-${st}-${String(nr + i).padStart(2, '0')}.png` });
  }
  await ctx.close();
}));
await b.close();
