// Billeder af Curies tur (C2) og laboratoriet. Scenen spoles, og så tages billedet. Loddet trækkes med en rigtig (styret) mus.
// SKARP=2 giver dobbelt så skarpe billeder (turens billede på forsiden, billeder/ture/lav_ture.py).
// Brug: node tests/vaerktoejer/curie-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig] [dag,nat,moerke,frem,frem2,klar,maaler,loeber,traek,tal1,tal3,slut,slut2,lab,lab2]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, rolig, vælg] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch', stille = rolig === 'rolig';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, deviceScaleFactor: +(process.env.SKARP ?? 1), hasTouch: t, isMobile: t, reducedMotion: stille ? 'reduce' : 'no-preference' })).newPage();
p.setDefaultTimeout(15000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
const S = (f, a) => p.evaluate(f, a);
const spol = (s) => S((x) => atomlabTest.opdagelser.scene().spol(x), s);
const T = () => S(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
const tag = async (id) => { if (!vælg || vælg.split(',').includes(id)) { await p.waitForTimeout(150); await p.screenshot({ path: `${mappe}/${navn}-${id}.png` }); } };
const fase = (f) => p.waitForFunction((x) => atomlabTest.opdagelser.forløb.fase() === x, f, { timeout: 30000, polling: 100 });
await p.goto(`${ADRESSE}?test&forloeb=stenen-der-straalede#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, { timeout: 60000 });
await p.waitForTimeout(500); await tag('dag');
await spol(1.7); await tag('nat'); await spol(5); await p.waitForTimeout(stille ? 2800 : 100); await tag('moerke');
await p.click('.fl-gæt >> nth=0');
{ const q = await T(); await p.mouse.move(q.l.x + q.plade[0], q.l.y + q.plade[1]); await p.mouse.down(); await p.mouse.move(q.l.x + (q.plade[0] + q.bakke[0]) / 2, q.l.y + q.plade[1], { steps: 5 }); await p.mouse.up(); }
await spol(2.6); await tag('frem'); await spol(1.4); await tag('frem2'); await spol(4);
await fase('så'); await p.waitForTimeout(1800); await tag('klar');
await p.click('.forløb-linje .fl-næste'); await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.tilstand().trin === 'maaler'); await p.waitForTimeout(500); await tag('maaler');
for (const [i, id] of ['uransalt', 'uranoxid', 'uran'].entries()) {
  await p.click(`#opdBog [data-proeve="${id}"]`); await p.waitForTimeout(900);
  if (!i) await tag('loeber');
  const q = await T(), t0 = Date.now(), x = q.l.x + q.lod[0]; let y = q.l.y + q.lod[1];
  await p.mouse.move(x, y); await p.mouse.down();
  let n = 0;
  for (; n < 200; n++) { // en hånd, der ser på pletten: løber den til højre, trækkes der hurtigere
    const r = await T();
    if (r.låst || r.hjælper) break;
    y += r.x > 1 ? 9 : r.x < -1 ? -2 : 3;
    await p.mouse.move(x, y);
    if (i === 1 && n === 12) await tag('traek');
    await p.waitForTimeout(60);
  }
  await p.mouse.up();
  await p.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { polling: 50 });
  console.log(navn, id, JSON.stringify((await T()).tal), `${((Date.now() - t0) / 1000).toFixed(1)} s, ${n} flyt`);
  await p.waitForTimeout(1100); await tag(`tal${i + 1}`);
}
await fase('så'); await p.waitForTimeout(1500); await tag('saa');
await p.click('.forløb-linje .fl-næste'); await p.waitForTimeout(1200); await tag('slut');
await p.click('.færdig-lag [data-nav="side"]'); await p.waitForTimeout(500); await tag('slut2'); await p.click('.færdig-lag button:has-text("Leg med måleren")');
await p.waitForTimeout(700); await tag('lab');
await p.click('#opdBog .hs-kapitler button >> text="Skuffen"'); await p.waitForTimeout(400); await tag('lab2');
await br.close();
