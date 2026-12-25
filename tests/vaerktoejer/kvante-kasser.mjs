// Billeder af turens trin 4 og 5 i "Pilen på kuglen" (to qubits, js/kvante/par.js, og fire kasser, js/kvante/kasser.js) og laboratoriet.
// Brug: node tests/vaerktoejer/kvante-kasser.mjs [pc|tablet|hoejkant|telefon] [tur|lab] [ekstra til adressen, fx simpel]
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('kvante-kasser');
const [enhed = 'pc', hvad = 'tur', ekstra = ''] = process.argv.slice(2);
const [width, height] = { pc: [1600, 900], tablet: [1340, 800], hoejkant: [800, 1340], telefon: [844, 390], lille: [390, 844] }[enhed];
const touch = enhed !== 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
const p = await c.newPage();
p.setDefaultTimeout(30000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
const K = (f, x) => p.evaluate(f, x);
const spol = (s) => K((s) => atomlabTest.kvante.kugle.spol(s), s);
const tag = async (navn) => { await p.waitForTimeout(250); await p.screenshot({ path: `${UD}/${enhed}-${navn}.png` }); };
const kasserKlar = () => p.waitForFunction(() => atomlabTest.kvante.kugle.kasser() && document.querySelector('.kvk-kasse')?.offsetWidth > 0, null, { polling: 100 });
if (hvad === 'tur') {
  await p.goto(`${ADRESSE}/?test&forloeb=kuglen${ekstra ? `&${ekstra}` : ''}#kvante`);
  await p.waitForFunction(() => atomlabTest.kvante?.kugle?.nedtur.fase() === 'ned', null, { polling: 100 });
  const til = async (id) => {
    for (let i = 0; i < 40; i++) {
      const nu = await K(() => ({ trin: atomlabTest.kvante.forløb.trin(), fase: atomlabTest.kvante.forløb.fase() }));
      if (nu.trin === id) return;
      await K(() => document.querySelector('#kvante .forløb-linje .fl-næste').click());
      await spol(12);
      await p.waitForTimeout(900);
    }
    console.log('nåede ikke', id);
  };
  await til('to');
  await p.waitForTimeout(1500);
  await tag('to-0');
  await p.click('.forløb-linje [data-knap="bind"]');
  await spol(2.1); await tag('to-1');
  await spol(4.2); await tag('to-2');
  await spol(9); await p.waitForTimeout(1200); await tag('to-3');
  await til('kasser');
  await kasserKlar();
  await p.waitForTimeout(1500);
  await tag('kasser-0');
  await p.locator('.kvk-kasse').nth(2).click();
  await spol(2);
  await p.click('.forløb-linje [data-knap="kig"]');
  await spol(1.0); await tag('kasser-1');
  await spol(0.55); await tag('kasser-2');
  await spol(0.95); await tag('kasser-3');
  await spol(0.75); await tag('kasser-4');
  await spol(4); await p.waitForTimeout(1200); await tag('kasser-5');
} else {
  await p.goto(`${ADRESSE}/?test${ekstra ? `&${ekstra}` : ''}#kvante`);
  await p.waitForFunction(() => atomlabTest.kvante?.synlig?.());
  await K(() => atomlabTest.kvante.vælgScene('kugle'));
  await p.waitForFunction(() => atomlabTest.kvante.kugle?.synlig(), null, { polling: 100 });
  for (const m of ['en', 'to', 'kasser', 'maskine']) {
    await K((m) => atomlabTest.kvante.kugle.vælgMåde(m), m);
    if (m === 'kasser') await kasserKlar();
    if (m === 'maskine') await p.waitForFunction(() => atomlabTest.kvante.kugle.nedtur.fase() === 'ned', null, { polling: 100 });
    await spol(0.5);
    await p.waitForTimeout(1500);
    await tag(`lab-${m}`);
  }
}
console.log(UD, await K(() => JSON.stringify([atomlabTest.kvante.forløb.trin(), atomlabTest.kvante.forløb.fase()])));
await b.close();
