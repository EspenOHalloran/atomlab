// Rå billeder af turenes scener uden knapper (til billeder/ture/): UD=mappe node tests/vaerktoejer/tur-billeder.mjs id:del:sekunder …
// Trin 1 vises. Europa med Jupiter blev taget med fænomenet staamaaner: land1(), vent på vist() og stillet(), og hele lærredet.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const S = process.env.UD;
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const opg = process.argv.slice(2).map((x) => x.split(':'));
const arbejder = async () => {
  for (let o; (o = opg.shift());) {
    const [id, del, vent = 12] = o;
    const ctx = await b.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    try {
      await p.goto(`${ADRESSE}/?test&forloeb=${id}#${del}`);
      await p.waitForTimeout(vent * 1000);
      const r = await p.evaluate((d) => { const v = document.querySelector(`#${d} .vindue`)?.getBoundingClientRect(); const s = document.createElement('style'); s.textContent = 'body > *:not(canvas){visibility:hidden!important} body > * *{visibility:hidden!important}'; document.head.append(s); return v && { x: Math.max(0, v.x), y: Math.max(0, v.y), width: Math.min(900, v.width), height: Math.min(1000, v.height) }; }, del);
      await p.screenshot({ path: `${S}/${id}.png`, ...(r && r.width > 50 && r.height > 50 ? { clip: r } : {}) });
      console.log(id, JSON.stringify(r));
    } catch (e) { console.log(id, 'fejl', e.message.split('\n')[0]); }
    await ctx.close();
  }
};
await Promise.all([arbejder(), arbejder(), arbejder()]);
await b.close();
