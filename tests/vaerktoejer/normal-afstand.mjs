// Detaljerne længere ud på Normal (spor Måner, 22. december 2026, docs/kode/maaner-jorden.md): billeder og tider med
// jordens detaljer længere ud slået fra og til, fra præcis samme sted og i samme kørsel (ikke en test). Tallene for
// forskellen er gråtoner af 255 (middel over billedet og hvor mange procent af pixlene, der ændrer sig over 4).
// Kør: node tests/vaerktoejer/normal-afstand.mjs [navn] [bredde højde]. MAANER=europa vælger månerne, TID=1 måler også
// tiden pr. billede, KIG=hoejre vælger retningerne (testbrowseren har intet grafikkort, så brug den kun til at sammenligne).
// Billederne lægges i tests/billeder/maaner/afstand/ som <navn>-<måne>-<kig>-<udgave>.png.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [navn = 'normal', B = '1280', H = '800'] = process.argv.slice(2);
const MÅNER = (process.env.MAANER ?? 'europa,enceladus,titan').split(',');
const UDGAVER = { foer: false, efter: true };
const KIG = process.env.KIG?.split(',') ?? ['ankomst', 'hoejre', 'bag', 'venstre'];
const UD = billedmappe('maaner') + '/afstand';
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H } })).newPage();
p.setDefaultTimeout(900000);
await p.addInitScript(() => localStorage.setItem('atomlabGrafik', 'normal'));
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 900000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
// n billeder: vent, til de er tegnet, og giv medianen af tiden mellem dem (ms)
const billeder = (n) => fm((n) => new Promise((ok) => {
  const t = []; let sidst = performance.now();
  const f = (nu) => { t.push(nu - sidst); sidst = nu; if (t.length < n) requestAnimationFrame(f); else ok(t.sort((a, b) => a - b)[t.length >> 1]); };
  requestAnimationFrame(f);
}), n);
// To billeder (base64) sammenlignet i browseren
const forskel = (a, b) => fm(async ([a, b]) => {
  const læs = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
  const [x, y] = [await læs(a), await læs(b)];
  let sum = 0, over = 0;
  for (let i = 0; i < x.length; i += 4) { const d = (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2])) / 3; sum += d; if (d > 4) over++; }
  // (skyggerne: middellyset før og efter i det, der var mørkt på jorden før, under 60 af 255 i den nederste halvdel)
  let n = 0, f = 0, e = 0;
  for (let i = x.length >> 1 & ~3; i < x.length; i += 4) { const g = (x[i] + x[i + 1] + x[i + 2]) / 3; if (g < 60) { n++; f += g; e += (y[i] + y[i + 1] + y[i + 2]) / 3; } }
  return { middel: +(sum / (x.length / 4)).toFixed(2), procent: +(100 * over / (x.length / 4)).toFixed(1), skygge: [+(f / n).toFixed(2), +(e / n).toFixed(2)] };
}, [a, b]);
async function kigPå(måne, id) {
  let første = null;
  for (const [u, v] of Object.entries(UDGAVER)) {
    await fm((v) => atomlabTest.solsystem.fænomen().målDel('langt', v), v);
    await billeder(4);
    const b64 = (await p.screenshot({ path: `${UD}/${navn}-${måne}-${id}-${u}.png` })).toString('base64');
    const f = første ? await forskel(første, b64) : null;
    første ??= b64;
    console.log(måne, id, u, f ? JSON.stringify(f) : '');
  }
}
async function tid(måne) {
  const t = {};
  for (let r = 0; r < 4; r++) for (const [u, v] of Object.entries(UDGAVER)) {
    await fm((v) => atomlabTest.solsystem.fænomen().målDel('langt', v), v);
    await billeder(3);
    (t[u] ??= []).push(+(await billeder(9)).toFixed(0));
  }
  console.log(måne, 'ms pr. billede', JSON.stringify(t));
}
for (const måne of MÅNER) {
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar(); }, måne);
  } else await vent(() => atomlabTest.solsystem.fænomen().klar());
  await fm(() => atomlabTest.solsystem.fænomen().land1());
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
  await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
  const { kompas } = await fm(() => atomlabTest.solsystem.fænomen().kamera());
  await p.waitForTimeout(2500);
  await fm(() => atomlabTest.solsystem.fænomen().målDel('fontæner', false)); // (de bevæger sig og ville tælle med i forskellen)
  for (const [id, a, v, z] of [['ankomst', 0, null, 1], ['hoejre', 90, -6, 1], ['bag', 180, -6, 1], ['venstre', 270, -6, 1]]) {
    if (!KIG.includes(id)) continue;
    if (v !== null) await fm((x) => atomlabTest.solsystem.fænomen().kig(...x), [(kompas + a) % 360, v, z]);
    await billeder(6);
    await kigPå(måne, id);
    if (process.env.TID === '1') await tid(måne);
  }
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
