// Rå billeder af turenes scener uden knapper (til billeder/ture/, se KILDER.md dér):
//   UD=mappe node tests/vaerktoejer/tur-billeder.mjs [turens id …]   (uden id: alle ture)
// Hvert trin giver to billeder: <id>-<trin>a.png (når trinet starter) og <id>-<trin>b.png (efter "Vis mig"). VENT=sekunder pr. billede.
// TRIN=2 tager kun trin 2, og SKARP=2 tager dobbelt så mange pixel. Skilte i scenen (ord på mindst fire tegn) er skjult, for der
// skal ingen tekst være i forsidens vindue. MEDTEKST=1 tager dem med. Beskær bagefter med billeder/ture/lav_ture.py (KILDER.md dér).
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { FORLØB } from '../../js/data/forloeb/liste.js';
const UD = process.env.UD ?? '.';
const VENT = Number(process.env.VENT ?? 5) * 1000;
const TRIN = Number(process.env.TRIN ?? 0);
const ønsket = process.argv.slice(2);
const kø = FORLØB.filter((f) => !ønsket.length || ønsket.includes(f.id));
const taget = Object.fromEntries(FORLØB.map((f) => [f.id, { taget: 1 }])); // så kan trinene vælges enkeltvis
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const arbejder = async () => {
  for (let f; (f = kø.shift());) {
    const ctx = await b.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
    const p = await ctx.newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript((t) => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: t })), taget);
    // Skiltene tegnes med canvas (på et lærred eller som en tekstur) eller svg, så ordene springes over, når de tegnes
    if (!process.env.MEDTEKST) await p.addInitScript(() => {
      for (const n of ['fillText', 'strokeText']) {
        const før = CanvasRenderingContext2D.prototype[n];
        CanvasRenderingContext2D.prototype[n] = function (t, ...r) { if (String(t).trim().length < 4) før.call(this, t, ...r); };
      }
    });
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
        for (const t of document.querySelectorAll('svg text')) if (t.textContent.trim().length > 3) t.classList.add('uden-ord');
        s.textContent += ' .scenens-egen .uden-ord { visibility: hidden !important; }';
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
        if (TRIN && i + 1 !== TRIN) continue;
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
