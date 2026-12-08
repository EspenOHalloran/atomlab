// Prøvebilleder af Titan i "Stå på månerne" med fuld grafik (til wow-runden, ikke en test, spor Måner L4).
// Kør: node tests/vaerktoejer/titan-kig.mjs <navn> [bredde højde] [kun]
// TRIN='["kredsløb","fald:0.3","fald:0.5","står","kig:289:-9:1","klokke:12"]' vælger billederne (standard: kredsløb,
// faldet fem steder og stående). "kun": uden paneler. Billederne lægges i tests/billeder/maaner/kig/.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [navn = 'titan', B = '1280', H = '800', kun = ''] = process.argv.slice(2);
const UD = billedmappe('maaner') + '/kig';
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: process.env.HURTIG !== '1' });
// ROLIG=1: som "reducer bevægelse" i styresystemet (ROLIG i scene3d.js)
const p = await (await b.newContext({ viewport: { width: +B, height: +H }, reducedMotion: process.env.ROLIG === '1' ? 'reduce' : 'no-preference' })).newPage();
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 600000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
const F = () => 'atomlabTest.solsystem.fænomen()';
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
if (kun) await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
await fm(() => atomlabTest.solsystem.fænomen().rejsTil('titan'));
await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === 'titan' && f.tilstand() === 'kredsløb' && f.klar(); });
await p.waitForTimeout(2000);
const trin = JSON.parse(process.env.TRIN ?? '["kredsløb","fald:0.12","fald:0.25","fald:0.4","fald:0.55","fald:0.68","fald:0.8","står"]');
for (const t of trin) {
  const [hvad, a, v, z] = t.split(':');
  if (hvad === 'fald') { await fm((s) => atomlabTest.solsystem.fænomen().flyvTil(s), +a); await p.waitForTimeout(2500); }
  if (hvad === 'står') { await fm(() => { const f = atomlabTest.solsystem.fænomen(); if (f.tilstand() === 'kredsløb') f.land1(); }); await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); }); await p.waitForTimeout(3000); }
  if (hvad === 'kig') { await fm(([a, v, z]) => atomlabTest.solsystem.fænomen().kig(a, v, z), [+a, +v, +(z ?? 1)]); await p.waitForTimeout(1500); }
  if (hvad === 'klokke') { await fm((k) => atomlabTest.solsystem.fænomen().klokke(k), +a); await p.waitForTimeout(1500); }
  if (hvad === 'strand') { await fm(() => atomlabTest.solsystem.fænomen().tilStrand()); await p.waitForTimeout(500); await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); }); await p.waitForTimeout(2500); }
  if (hvad === 'kast') { console.log('kastet', await fm(() => atomlabTest.solsystem.fænomen().kast())); await p.waitForTimeout(+(a ?? 3) * 1000); }
  if (hvad === 'vent') { await p.waitForTimeout(+(a ?? 1) * 1000); }
  // (i fuld grafik går tiden langsomt i testbrowseren: vent på isklumpens fase og tid efter plasket)
  if (hvad === 'klump') { await vent(([f, pt]) => { const k = atomlabTest.solsystem.fænomen().isklump(); return k && k.fase === f && k.plaskT >= pt; }, [a, +(v ?? 0)]); await p.waitForTimeout(800); }
  if (hvad === 'regn') { await fm(() => atomlabTest.solsystem.fænomen().regn(true)); await p.waitForTimeout(3000); }
  await p.screenshot({ path: `${UD}/${navn}-${t.replace(/[:.]/g, '_')}.png` });
  const k = await fm(() => ({ k: atomlabTest.solsystem.fænomen().kamera(), l: atomlabTest.solsystem.fænomen().land() }));
  if (hvad === 'kast' || hvad === 'vent') console.log(JSON.stringify(await fm(() => atomlabTest.solsystem.fænomen().isklump())));
  console.log(t, `højde ${(k.k.højde / 1000).toFixed(2)} km, eksponering ${k.k.eksponering.toFixed(2)}, kompas ${k.k.kompas.toFixed(0)}, vinkel ${k.k.vinkel.toFixed(0)}`, k.l ? `Solen ${k.l.solHøjde.toFixed(1)}°` : '');
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
