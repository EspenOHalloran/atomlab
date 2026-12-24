// Billeder af Curies trin 3 (C3): stenen, glasset og de to sten side om side, i flere størrelser på én gang.
// Brug: node tests/vaerktoejer/curie-sten-billeder.mjs <mappe> [navn=BxH[t][r],...] [id,id,...]   (t: finger, r: reducer bevægelse, SKARP=2: skarpere)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, mappe, størrelser = 'tab=1024x768,tlf=375x667t,lang=844x390t,pc=1920x1080', vælg] = process.argv;
const br = await chromium.launch({ args: ARGS });
await Promise.all(størrelser.split(',').map(async (x) => {
  const [navn, m] = x.split('='), [, b, h, t, r] = m.match(/(\d+)x(\d+)(t?)(r?)/);
  const p = await (await br.newContext({ viewport: { width: +b, height: +h }, deviceScaleFactor: +(process.env.SKARP ?? 1), hasTouch: Boolean(t), isMobile: Boolean(t), reducedMotion: r ? 'reduce' : 'no-preference' })).newPage();
  p.on('pageerror', (e) => console.log(navn, 'FEJL', e.message));
  p.on('console', (e) => { if (e.type() === 'error') console.log(navn, 'FEJL', e.text()); });
  const spol = (s) => p.evaluate((n) => atomlabTest.opdagelser.scene().spol(n), s), T = () => p.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const tag = async (id) => { if (vælg && !vælg.split(',').includes(id)) return; await p.waitForTimeout(150); await p.screenshot({ path: `${mappe}/${navn}-${id}.png` }); };
  await p.goto(`${ADRESSE}?test&forloeb=stenen-der-straalede#opdagelser`);
  await p.waitForFunction(() => window.atomlabTest?.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, { timeout: 90000 });
  // Forbi trin 1 og 2 med "Næste ›"
  for (const næste of ['maaler', 'sten']) {
    for (let i = 0; i < 100; i++) { const f = await p.evaluate(() => atomlabTest.opdagelser.forløb.fase()); if (f === 'så') break; if (i === 0) await p.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu()); await spol(3); await p.waitForTimeout(120); }
    await p.click('.forløb-linje .fl-næste');
    await p.waitForFunction((n) => atomlabTest.opdagelser.scene().tilstand().trin === n, næste);
  }
  if (!r) { await spol(2.2); await tag('streg'); await spol(0.45); await tag('brud'); await spol(5); }
  await p.waitForTimeout(r ? 1200 : 100); await tag('gaet');
  await p.click('.fl-gæt >> nth=0'); await p.waitForTimeout(300); await tag('glas');
  let q = await T(); await p.mouse.click(q.l.x + q.lampe[0], q.l.y + q.lampe[1]);
  if (!r) { await spol(2); await tag('vokser'); await spol(3); }
  await p.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().fase === 'krystal', null, { timeout: 15000 }); await tag('krystal');
  q = await T(); await p.mouse.move(q.l.x + q.krystal[0], q.l.y + q.krystal[1]); await p.mouse.down(); await p.mouse.move(q.l.x + (q.krystal[0] + q.plade[0]) / 2, q.l.y + q.krystal[1] - 20, { steps: 4 }); await tag('traek'); await p.mouse.up();
  if (!r) { await spol(2.4); await tag('ni'); await spol(4); }
  await p.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000 }); await p.waitForTimeout(1600); await tag('par');
  q = await T(); console.log(navn, `lærred ${Math.round(q.l.w)}×${Math.round(q.l.h)}, sten ${Math.round(q.stenB)}×${Math.round(q.stenH)}`);
  await p.click('.forløb-linje .fl-næste'); await p.waitForTimeout(1000); await tag('slut1'); await p.click('.færdig-lag [data-nav="side"]'); await p.waitForTimeout(400); await tag('slut2');
}));
await br.close();
