// Billeder af dykket i "Elektronens trin" (Lys og farver) med et fast ur: Siden får sit eget ur og sine egne billeder (pump), så hvert
// øjeblik er præcis det samme hver gang, også når flere kører samtidig. Ca. et halvt minut for fire billeder.
// Brug: node tests/vaerktoejer/lys-dyk.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [sekunder inde i røret, fx 0.5,1.3,2.4,4.6]
// FALD=0 er violet (0-3). ROLIG=1 er "reducer bevægelse". Kun scenen er med (tests/billeder/lys).
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('lys');
const T = { pc: [1440, 900, false], tablet: [1024, 768, true], 'tablet-hoej': [768, 1024, true], telefon: [844, 390, true], 'telefon-hoej': [390, 844, true] };
const [st = 'tablet', valg = '0.5,1.3,2.4,4.6'] = process.argv.slice(2);
const [w, h, touch] = T[st];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: process.env.ROLIG ? 'reduce' : 'no-preference' })).newPage();
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
await p.addInitScript(() => {
  let nu = 1000, kø = [], id = 0, auto = true;
  performance.now = () => nu;
  globalThis.requestAnimationFrame = (f) => { kø.push([++id, f]); return id; };
  globalThis.cancelAnimationFrame = (n) => { kø = kø.filter((x) => x[0] !== n); };
  globalThis.pump = (n, dt = 50) => { for (; n > 0; n--) { nu += dt; const q = kø; kø = []; for (const [, f] of q) f(nu); } };
  setInterval(() => auto && globalThis.pump(1), 20);
  globalThis.selv = () => { auto = false; };
});
await p.goto(`${ADRESSE}/?test#lys`);
await p.waitForFunction(() => globalThis.atomlabTest?.lys?.synlig?.(), null, { timeout: 60000, polling: 100 });
await p.waitForTimeout(600);
await p.evaluate(() => globalThis.selv());
const skyd = async (navn) => {
  await p.waitForTimeout(950); // (skæret er CSS)
  const v = await p.evaluate(() => { const r = document.getElementById('lysVindue').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await p.screenshot({ path: `${UD}/dyk-${st}-${navn}.png`, clip: v });
  console.log(st, navn, JSON.stringify(await p.evaluate(() => { const d = atomlabTest.lys.dyk(); return d && { fase: d.fase, trin: d.trin, fald: d.fald, sværm: d.sværm?.styrke }; })));
};
// Frem i sekunder: kameraet og scenen følges ad, 0,1 s ad gangen
const frem = (s, dt = 50) => p.evaluate(([s, dt]) => globalThis.pump(Math.round((s * 1000) / dt), dt), [s, dt]);
await p.evaluate(() => { atomlabTest.lys.startTrin(); atomlabTest.lys.spol(4); });
await p.evaluate((n) => { atomlabTest.lys.vælgFald(n); atomlabTest.lys.spol(1); }, Number(process.env.FALD ?? 2));
// valg: tider (s) efter at man er inde i røret, fx 0.4,1.2,2.3
let t = 0;
for (const x of valg.split(',').map(Number)) { await frem(x - t); t = x; await skyd(String(x)); }
await b.close();
