// Høj som ægte Høj (Småting, 14. december 2026, docs/plan-hoej-2.md): samme billede af Europa i Høj med det gamle Høj
// (pixel ×1,5 uden MSAA) og det nye på en stor skærm (skærmens egne pixel med MSAA 4×), til før og efter (ikke en test).
// Kør: node tests/vaerktoejer/hoej-kig.mjs [bredde højde]. Billederne lægges i tests/billeder/grafik/hoej-*.png.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [B = '1280', H = '800'] = process.argv.slice(2);
const UD = billedmappe('grafik');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H } })).newPage();
p.setDefaultTimeout(900000);
await p.addInitScript(() => localStorage.setItem('atomlabGrafik', 'hoej'));
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 900000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
await vent(() => atomlabTest.solsystem.fænomen().klar());
await fm(() => atomlabTest.solsystem.fænomen().land1());
await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
const kompas = (await fm(() => atomlabTest.solsystem.fænomen().kamera())).kompas;
await fm((a) => atomlabTest.solsystem.fænomen().kig(a, -10, 1), kompas + 20);
for (const [navn, prøve] of (process.env.KUN ? [[process.env.KUN, { skarp: null, msaa: true }]] : [['foer', { skarp: 1.5, msaa: false }], ['efter', { skarp: 1, msaa: true }]])) {
  const r = await fm(async (x) => { const s = await import('/js/scene3d.js'); s.sætHøjPrøve(x); return [s.skarphedNu(), s.komponistPrøver()]; }, prøve);
  await p.waitForTimeout(3000);
  await p.screenshot({ path: `${UD}/hoej-${navn}.png` });
  console.log(navn, 'skarphed', r[0], 'MSAA', r[1]);
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
