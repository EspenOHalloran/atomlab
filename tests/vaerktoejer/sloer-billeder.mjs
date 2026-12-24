// Slutkortets slør på pc, tablet, telefon og telefon på langs: node tests/vaerktoejer/sloer-billeder.mjs <udmappe> [asteroider,ild,bog,fri]
// HALVFÆRDIG: 'bog' starter ikke turen endnu. Se docs/prompt-smaating-sloer-tests.md
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [ud, kun] = process.argv.slice(2);
const ST = { pc: { viewport: { width: 1280, height: 800 } }, tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, lav: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } };
const b = await chromium.launch({ args: ARGS });
const tur = { asteroider: ['?test&forloeb=asteroidebaeltet#solsystem', 'atomlabTest.solsystem.fænomen().tur'], ild: ['?test#ild', null], bog: ['?test#opdagelser', null], fri: ['?test#lys', null] };
for (const [navn, [adr, t]] of Object.entries(tur)) {
  if (kun && !kun.split(',').includes(navn)) continue;
  for (const [st, o] of Object.entries(ST)) {
    const c = await b.newContext(o); const p = await c.newPage(); p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => console.log(navn, st, e.message));
    try {
      await p.goto(`${ADRESSE}/${adr}`);
      await p.waitForTimeout(2500);
      if (navn === 'asteroider') { await p.waitForFunction(() => atomlabTest.solsystem?.fænomen?.()?.tur?.kører?.(), null, { polling: 200 }); await p.waitForTimeout(6000); await p.evaluate(() => { atomlabTest.solsystem.fænomen().tur.tilSlutNu(); }); }
      if (navn === 'ild') { await p.evaluate(() => atomlabTest.ild.startTur()); await p.waitForTimeout(1500); await p.evaluate(async () => (await import('/js/forloeb.js')).forløbTest().tilSlutNu()); }
      if (navn === 'bog') { await p.evaluate(async () => { const t = [...document.querySelectorAll('#opdagelser button')].find((x) => x.offsetParent && /Tag turen|Start|tur/i.test(x.textContent)); console.log(t?.textContent); t?.click(); }); await p.waitForTimeout(2500); await p.evaluate(async () => (await import('/js/forloeb.js')).forløbTest().tilSlutNu()); }
      if (navn === 'fri') await p.evaluate(async () => (await import('/js/forloeb.js')).visFærdig(document.getElementById('lys'), { titel: 'Fire fald, fire farver', tekst: 'Prøve', veje: [{ tekst: 'Leg videre', primær: true }] }));
      await p.waitForTimeout(1500);
      console.log(await p.evaluate(() => { const e = (x, y) => { const t = document.elementFromPoint(x, y); return t.className || t.id || t.tagName; }; const k = document.querySelector('.skærm:not(.skjult) .topbjælke a'); const r = k.getBoundingClientRect(); return JSON.stringify([e(r.x + 5, r.y + 5), e(3, innerHeight - 3), e(innerWidth / 2, innerHeight - 20)]); }));
      await p.screenshot({ path: `${ud}/${navn}-${st}.png` });
      console.log(navn, st, await p.evaluate(() => { const l = document.querySelector('.færdig-lag'); if (!l) return 'INTET LAG'; const r = l.getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom].map(Math.round).join(); }));
    } catch (e) { console.log(navn, st, 'FEJL', e.message.slice(0, 200)); }
    await c.close();
  }
}
await b.close();
