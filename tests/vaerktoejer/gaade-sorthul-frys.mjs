// Fryser scenen Sort hul i Gåderne, mens shaderne oversættes? Som introtur-shadere.mjs: En pc med Windows efterlignes, hvor browseren oversætter i
// baggrunden, og hvor linsens shader tager flere sekunder. Bruger siden en shader, før den er klar, venter hele siden på den (et hak).
// Skriver hvert hak over 100 ms, og hvornår kortets tekst og scenen kunne ses.
// Brug: node tests/vaerktoejer/gaade-sorthul-frys.mjs [ms for linsen, fx 2700] [ms for de andre, fx 40]   (ADRESSE=http://localhost:8766 foran: en anden udgave)
// TRIN=hoej: grafiktrinnet Høj, hvor scenen har sin egen, større shader end lampen på skinnen
// VEJ=skinnen: man står ved lampen på skinnen, til dens shader er klar, og går så ind (ellers åbnes kortet direkte, som fra Kosmos og Ordbogen)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { langsomOversættelse } from './langsom-oversaettelse.mjs';
const [linse = '2700', andre = '40'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS });
const side = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage();
const fejl = [];
side.on('pageerror', (e) => fejl.push(e.message));
if (process.env.TRIN) await side.addInitScript((t) => localStorage.setItem('atomlabGrafik', t), process.env.TRIN); // fx hoej
await side.addInitScript(langsomOversættelse, { linse: Number(linse), andre: Number(andre) });
await side.goto(`${ADRESSE}/?test#gaader`);
await side.waitForFunction(() => window.atomlabTest?.gaader?.skinne()?.vist(), null, { timeout: 60000, polling: 100 });
if (process.env.VEJ === 'skinnen') await side.waitForTimeout(Number(linse) * 2 + 3000);
const r = await side.evaluate(async () => {
  const g = atomlabTest.gaader, start = performance.now(), nu = () => Math.round(performance.now() - start);
  const førHak = window.langsomHak.length, ud = { billeder: [] };
  g.visGåde('sorthul');
  let sidst = performance.now();
  while (nu() < 14000) {
    await new Promise(requestAnimationFrame);
    const t = performance.now();
    ud.billeder.push(t - sidst);
    sidst = t;
    ud.kort ??= g.vist()?.id === 'sorthul' ? nu() : undefined;
    ud.scene ??= g.scene()?.vist() ? nu() : undefined;
    ud.tegnet ??= g.scene()?.scene()?.linse?.tegnet > 0 ? nu() : undefined;
    if (ud.tegnet && nu() > ud.tegnet + 3000) break;
  }
  ud.længste = Math.round(Math.max(...ud.billeder));
  ud.over200 = ud.billeder.filter((x) => x > 200).map(Math.round);
  delete ud.billeder;
  return { ...ud, hak: window.langsomHak.slice(førHak), hakFør: window.langsomHak.slice(0, førHak) };
});
console.log(JSON.stringify(r));
console.log(r.hak.length ? r.hak.map((h) => `HAK: siden ventede ${h.ms} ms på "${h.navn}"`).join('\n') : 'ingen hak: ingen shader blev brugt, før den var klar');
console.log('fejl:', fejl.length ? fejl.slice(0, 3) : 'ingen');
await b.close();
