// Billeder af "Låsen, alle kan smække" (js/kvante/laas.js): turens trin 1-5 undervejs, samlet på ét ark (arket kræver Python med pillow).
// Brug: node tests/vaerktoejer/kvante-laas.mjs [pc|tablet|hoejkant|telefon|lille] [ekstra til adressen, fx simpel] [kun disse, fx hjul-0,hjul-2]
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('kvante-laas');
const [enhed = 'pc', ekstra = '', kun = ''] = process.argv.slice(2);
const [width, height] = { pc: [1600, 900], tablet: [1340, 800], hoejkant: [800, 1340], telefon: [667, 375], lille: [375, 667] }[enhed];
const touch = enhed !== 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
const p = await c.newPage();
p.setDefaultTimeout(60000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
const spol = (s) => p.evaluate((x) => atomlabTest.kvante.laas.spol(x), s);
const tag = async (navn) => { if (kun && !kun.split(',').includes(navn)) return; await p.waitForTimeout(500); await p.screenshot({ path: `${UD}/${enhed}-${navn}.png` }); };
const tryk = () => p.evaluate(() => { const k = document.querySelector('#kvante .forløb-linje [data-knap]'); if (k) k.click(); else atomlabTest.kvante.laas.tryk(); });
const med = (id) => !kun || kun.split(',').some((x) => x.startsWith(id)); // de andre trin springes hurtigt over
const næste = async (id) => {
  for (let i = 0; i < 30; i++) {
    if (await p.evaluate(() => atomlabTest.kvante.forløb.trin()) === id) return;
    await p.evaluate(() => document.querySelector('#kvante .forløb-linje .fl-næste')?.click());
    await spol(kun ? 12 : 3);
    await p.waitForTimeout(kun ? 150 : 700);
  }
  console.log('nåede ikke', id);
};
await p.goto(`${ADRESSE}/?test${ekstra ? `&${ekstra}` : ''}#kvante`);
await p.waitForFunction(() => atomlabTest.kvante?.synlig?.(), null, { polling: 100 });
await p.evaluate(() => document.querySelector('[data-kv-scene="laas"]').click());
await p.waitForFunction(() => atomlabTest.kvante?.laas?.scene().klar, null, { polling: 100 });
await p.evaluate(() => atomlabTest.kvante.laas.startTur());
await p.waitForTimeout(1500);
const klaret = () => p.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så' && !document.querySelector('.færdig-lag'), null, { polling: 100 }); // (trinets ✓ er væk igen)
if (med('kasse')) {
  await tag('kasse-0');
  await tryk(); await spol(0.75); await tag('kasse-1');
  await spol(2); await p.waitForTimeout(700); await tag('kasse-2');
  await tryk(); await spol(0.6); await tryk(); await spol(0.6); await tag('kasse-3');
  await spol(3.4); await tag('kasse-4');
  await spol(4.3); await tag('kasse-5');
  await spol(2.6); await p.waitForTimeout(1200); await tag('kasse-6');
}
if (med('gange')) {
  await næste('gange'); await p.waitForTimeout(1500); await tag('gange-0');
  await tryk(); await spol(0.4); await tag('gange-1');
}
if (med('hjul')) {
  await næste('tilbage'); await p.waitForTimeout(1500); await tag('hjul-0');
  for (let i = 0; i < 5; i++) { await tryk(); await spol(0.5); }
  await tag('hjul-1');
  await tryk(); await spol(1.6); await klaret(); await tag('hjul-2');
}
if (med('rytme')) {
  await næste('rytme'); await p.waitForTimeout(1500); await tag('rytme-0');
  for (let i = 0; i < 4; i++) { await tryk(); await spol(0.6); }
  await tag('rytme-1');
  await tryk(); await spol(0.6); await tryk(); await spol(1.2); await tag('rytme-2');
  await spol(3.5); await klaret(); await tag('rytme-3');
}
if (med('skift')) {
  await næste('skift'); await p.waitForTimeout(1500); await tag('skift-0');
  await tryk(); await spol(1.2); await tag('skift-1');
  await spol(2); await tryk(); await spol(2.6); await p.waitForTimeout(700); await tag('skift-2');
  await spol(0.9); await tag('skift-3');
  await spol(2.1); await tag('skift-4');
  await spol(1.4); await tag('skift-5');
  await p.waitForFunction(() => atomlabTest.kvante.laas.scene().skift.fase === 'springer', null, { polling: 50 });
  await spol(1.1); await tag('skift-6');
  await spol(1.2); await tag('skift-7');
  await spol(3); await klaret(); await tag('skift-8');
}
const kant = (v) => { const r = document.querySelector(v).getBoundingClientRect(); return [r.top, r.bottom, r.width].map(Math.round); };
console.log(JSON.stringify({ ...(await p.evaluate(() => ({ ...atomlabTest.kvante.laas.tal(), ...atomlabTest.kvante.laas.scene() }))), vindue: await p.evaluate(kant, '#kvanteVindue'), rammer: await p.evaluate(() => atomlabTest.kvante.laas.rammer()), linje: await p.evaluate(kant, '#kvante .forløb-linje') }));
await b.close();
console.log(UD);
