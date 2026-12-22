// Rå billeder af turenes scener uden knapper (til billeder/ture/, se KILDER.md dér):
//   UD=mappe node tests/vaerktoejer/tur-billeder.mjs [turens id …]   (uden id: alle ture)
// Hvert trin giver to billeder: <id>-<trin>a.png (når trinet starter) og <id>-<trin>b.png (efter "Vis mig"). VENT=sekunder pr. billede.
// Vælg det flotteste, beskær det (ca. 660×733), og gem det som billeder/ture/<id>.jpg på ca. 30 KB.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { FORLØB } from '../../js/data/forloeb/liste.js';
const UD = process.env.UD ?? '.';
const VENT = Number(process.env.VENT ?? 5) * 1000;
const ønsket = process.argv.slice(2);
const kø = FORLØB.filter((f) => !ønsket.length || ønsket.includes(f.id));
const taget = Object.fromEntries(FORLØB.map((f) => [f.id, { taget: 1 }])); // så kan trinene vælges enkeltvis
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const arbejder = async () => {
  for (let f; (f = kø.shift());) {
    const ctx = await b.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript((t) => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: t })), taget);
    // Kun scenen: alt andet end lærreder og store tegninger skjules, lige mens billedet tages. Bøgerne og "Hvordan kan det
    // ske?" har deres egen tegning (canvas eller svg) inde i delen, og så beskæres der til den
    const skyd = async (navn) => {
      const klip = await p.evaluate((d) => {
        const egne = [...document.querySelectorAll(`#${d} canvas, #${d} svg`)].filter((x) => x.getClientRects().length && x.getBoundingClientRect().width > 240 && x.getBoundingClientRect().height > 160);
        const r = (egne.sort((x, y) => y.getBoundingClientRect().width - x.getBoundingClientRect().width)[0] ?? document.querySelector(`#${d} .vindue`))?.getBoundingClientRect();
        for (const x of egne) x.classList.add('scenens-egen');
        const s = document.createElement('style');
        s.id = 'kun-scenen';
        s.textContent = 'body > *:not(canvas), body > * * { visibility: hidden !important; } .scenens-egen, .scenens-egen * { visibility: visible !important; }';
        document.head.append(s);
        if (!r || r.width < 50 || r.height < 50) return null;
        const [x, y] = [Math.max(0, r.x), Math.max(0, r.y)];
        return { x, y, width: Math.min(innerWidth, r.right) - x, height: Math.min(innerHeight, r.bottom) - y };
      }, f.del);
      await p.screenshot({ path: `${UD}/${navn}.png`, ...(klip ? { clip: klip } : {}) });
      await p.evaluate(() => document.getElementById('kun-scenen').remove());
    };
    try {
      await p.goto(`${ADRESSE}/?test&forloeb=${f.id}#${f.del}`);
      await p.waitForSelector('.forløb-linje .fl-næste');
      for (let i = 0; i < f.trin.length; i++) {
        if (i) await p.evaluate((n) => document.querySelector(`.forløb-linje [data-nav="trin"][data-nr="${n}"]`).click(), i);
        await p.waitForTimeout(VENT);
        await skyd(`${f.id}-${i + 1}a`);
        await p.evaluate(() => document.querySelector('.forløb-linje .fl-næste')?.click());
        await p.waitForTimeout(VENT);
        await skyd(`${f.id}-${i + 1}b`);
      }
      console.log(f.id, 'færdig');
    } catch (e) { console.log(f.id, 'fejl', e.message.split('\n')[0]); }
    await ctx.close();
  }
};
await Promise.all([arbejder(), arbejder(), arbejder()]);
await b.close();
