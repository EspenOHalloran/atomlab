// Billeder af Titans dis set fra rummet (fuld grafik): flybyens stop ved Titan (også i modlys og tæt på kanten) og
// "Stå på månerne" i kredsløb ved Ligeia Mare (også trukket rundt til modlys og zoomet ind på kanten).
// Kør: node tests/vaerktoejer/titan-dis.mjs <navn> [flyby|staa]  (billederne lægges i tests/billeder/titan-dis/)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [navn = 'nu', hvad = 'begge'] = process.argv.slice(2);
const UD = billedmappe('titan-dis');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const fejl = [];
const side = async () => {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  return p;
};
if (hvad !== 'staa') {
  const p = await side();
  await p.goto(`${ADRESSE}/tests/vaerktoejer/saturn.html`);
  await p.waitForFunction(() => window.saturnTest);
  await p.waitForTimeout(3000);
  const foto = async (n, fn, vent = 1800) => { await p.evaluate(fn); await p.waitForTimeout(vent); await p.screenshot({ path: `${UD}/${navn}-flyby-${n}.png` }); console.log('flyby', n); };
  await p.evaluate(() => { saturnTest.flyby.start(); saturnTest.flyby.hop(); });
  await p.waitForTimeout(1500);
  for (let i = 0; i < 8; i++) { await p.evaluate(() => { saturnTest.flyby.næste(); }); await p.waitForTimeout(300); await p.evaluate(() => saturnTest.flyby.hop()); }
  await p.waitForTimeout(2500);
  await foto('titan', () => {});
  await foto('modlys', () => saturnTest.tryk('Modlys'));
  await foto('ir', () => { saturnTest.tryk('Modlys'); saturnTest.tryk('Under disen'); }, 2500);
  await p.evaluate(() => saturnTest.tryk('Under disen'));
  await p.waitForTimeout(1200);
  // tæt på kanten: zoom ind med musehjulet
  await p.mouse.move(640, 400);
  for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -400); await p.waitForTimeout(120); }
  await foto('taet', () => {});
}
if (hvad !== 'flyby') {
  const p = await side();
  await p.goto(`${ADRESSE}/?test#solsystem`);
  await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
  await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
  const vent = (f) => p.waitForFunction(f, null, { timeout: 600000, polling: 250 });
  await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
  await p.evaluate(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
  await p.evaluate(() => atomlabTest.solsystem.fænomen().rejsTil('titan'));
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === 'titan' && f.tilstand() === 'kredsløb' && f.klar(); });
  await p.waitForTimeout(2500);
  const foto = async (n) => { await p.waitForTimeout(2000); await p.screenshot({ path: `${UD}/${navn}-staa-${n}.png` }); console.log('staa', n); };
  await foto('kredsloeb');
  const træk = async (dx, dy = 0) => { await p.mouse.move(640, 400); await p.mouse.down(); for (let i = 1; i <= 20; i++) { await p.mouse.move(640 + dx * i / 20, 400 + dy * i / 20); await p.waitForTimeout(16); } await p.mouse.up(); };
  // modlys: klokken på Titan, så Solen står næsten bag Titan set fra kameraet
  for (const k of [0, 3]) { await p.evaluate((k) => atomlabTest.solsystem.fænomen().klokke(k), k); await foto('klokke' + k); }
  await p.evaluate(() => atomlabTest.solsystem.fænomen().klokke(18));
  await træk(-300, 120);
  await foto('trukket');
  await p.mouse.move(640, 400);
  for (let i = 0; i < 2; i++) { await p.mouse.wheel(0, -500); await p.waitForTimeout(120); }
  await foto('taet');
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
