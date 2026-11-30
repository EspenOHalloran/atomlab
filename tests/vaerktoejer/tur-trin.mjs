// Skærmbilleder af en tur trin for trin (gæt og Så) på telefon på langs og tablet på højkant, og om linjen ruller.
// Brug: node tests/vaerktoejer/tur-trin.mjs <turens id> <del> [mappe]
// Gætter på det første gæt, trykker "Næste ›" før handlingen (delens visMig) og venter op til 40 s på Så.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [id, del, mappe] = process.argv.slice(2);
const UD = mappe ?? billedmappe(`tur-${id}`);
const b = await chromium.launch({ args: ARGS });
for (const [w, h] of [[844, 390], [768, 1024]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto(`${ADRESSE}/?test&forloeb=${id}#${del}`);
  await p.waitForFunction(() => document.querySelector('.skærm.i-forløb > .forløb-linje'), null, { timeout: 60000, polling: 200 });
  const F = (k) => p.evaluate((k) => import('./js/forloeb.js').then((m) => m.forløbTest()[k]()), k);
  const mål = () => p.evaluate(() => {
    const l = document.querySelector('.skærm.i-forløb > .forløb-linje');
    return { rulles: l.scrollHeight > l.clientHeight + 1, sh: l.scrollHeight, ch: l.clientHeight, tekst: l.innerText.replace(/\s+/g, ' ').slice(0, 400) };
  });
  for (let n = 0; n < 8; n++) {
    await p.waitForTimeout(1500);
    const trin = await F('trin');
    if ((await F('fase')) === 'slut') break;
    const g = await mål();
    const skilte = await F('skilte');
    console.log(`${w} trin ${n + 1} ${trin} gæt: rulles=${g.rulles} (${g.sh}/${g.ch}) skilte=${JSON.stringify(skilte)}\n   ${g.tekst}`);
    await p.screenshot({ path: `${UD}/${id}-${w}-${n + 1}-gaet.png` });
    const gæt = await p.$('.skærm.i-forløb .fl-gæt');
    if (gæt) await gæt.click();
    await p.waitForTimeout(400);
    for (let i = 0; i < 40 && (await F('fase')) !== 'så'; i++) {
      if (!(await F('viser'))) await p.evaluate(() => import('./js/forloeb.js').then((m) => m.forløbTest().visMigNu()));
      await p.waitForTimeout(1000);
    }
    await p.waitForTimeout(1200);
    const s = await mål();
    console.log(`${w} trin ${n + 1} ${trin} så (${await F('fase')}): rulles=${s.rulles} (${s.sh}/${s.ch}) skilte=${JSON.stringify(await F('skilte'))}\n   ${s.tekst}`);
    await p.screenshot({ path: `${UD}/${id}-${w}-${n + 1}-saa.png` });
    const næste = await p.$('.skærm.i-forløb .fl-næste');
    if (!næste) break;
    await næste.click();
  }
  await ctx.close();
}
await b.close();
