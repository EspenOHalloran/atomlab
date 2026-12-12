// Jorden tæt på (spor Måner, 11. december 2026): billeder af de første 0-50 m på Europa, Enceladus og Titan med fuld
// grafik på et grafiktrin, til før og efter (ikke en test). Hver måne: ved ankomsten, skråt ned (ca. 3-15 m foran),
// ned mod fødderne, i modlys (mod Solen) og med lav sol (kun Europa og Enceladus). Titan også fra stranden.
// Kør: node tests/vaerktoejer/jorden-kig.mjs <trin> [navn] [bredde højde]
//   trin: tablet, normal eller hoej (gemmes i atomlabGrafik, før siden åbnes). MAANER=europa,titan vælger månerne.
// Billederne lægges i tests/billeder/maaner/jorden/ som <navn>-<måne>-<kig>.png.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [trin = 'normal', navn = trin, B = '1280', H = '800'] = process.argv.slice(2);
const MÅNER = (process.env.MAANER ?? 'europa,enceladus,titan').split(',');
const UD = billedmappe('maaner') + '/jorden';
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H } })).newPage();
p.setDefaultTimeout(900000);
await p.addInitScript((t) => localStorage.setItem('atomlabGrafik', t), trin);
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
const roligt = () => vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
async function billede(måne, id) {
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${UD}/${navn}-${måne}-${id}.png` });
  console.log(måne, id);
}
for (const måne of MÅNER) {
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar(); }, måne);
  } else await vent(() => atomlabTest.solsystem.fænomen().klar());
  await fm(() => atomlabTest.solsystem.fænomen().land1());
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
  await roligt();
  const st = await fm(() => ({ k: atomlabTest.solsystem.fænomen().kamera(), l: atomlabTest.solsystem.fænomen().land() }));
  const kompas = st.k.kompas, sol = st.l.solKompas;
  const kig = (a, v, z = 1) => fm(([a, v, z]) => atomlabTest.solsystem.fænomen().kig(a, v, z), [a, v, z]);
  await billede(måne, 'ankomst');
  await kig(kompas, -22); await billede(måne, 'skraat');
  await kig(kompas + 30, -55); await billede(måne, 'foedder');
  if (måne === 'titan') {
    await kig(sol, -14); await billede(måne, 'modlys');
    await fm(() => atomlabTest.solsystem.fænomen().tilStrand());
    await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.sted() === 'strand'; });
    await roligt();
    const k2 = (await fm(() => atomlabTest.solsystem.fænomen().kamera())).kompas;
    await kig(k2 + 180, -30); await billede(måne, 'strand-sten');
    await kig(k2, -12); await billede(måne, 'strand-soe');
  } else {
    await kig(sol, -12); await billede(måne, 'modlys');
    // (UDEN_LAVSOL=1: Høj i testbrowseren regner alle fire skyggekort i 4096 forfra, når klokken stilles, og det tager
    // ca. 20 min uden grafikkort)
    if (process.env.UDEN_LAVSOL === '1') continue;
    // Lav sol: Solen ca. 4° oppe (klokken lige efter solopgang), set på tværs, så skyggerne er lange
    await fm((k) => atomlabTest.solsystem.fænomen().klokke(k), måne === 'europa' ? 6.25 : 7.2);
    await roligt();
    const l2 = await fm(() => atomlabTest.solsystem.fænomen().land());
    await kig(l2.solKompas + 100, -25); await billede(måne, 'lavsol');
    console.log(måne, `lav sol: ${l2.solHøjde.toFixed(1)}° oppe mod ${l2.solKompas.toFixed(0)}°`);
  }
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
