// Slutkortets slør (style.css, .færdig-lag.tur-slut::before) på pc, tablet, telefon og telefon på langs:
//   node tests/vaerktoejer/sloer-billeder.mjs <udmappe> [europa,ceres,ild,bog,fri]
// europa og ceres: jord helt ud til kanten (isen på Europa er lys). bog: Huygens i Opdagelserne. fri: kortet i det frie spil (visFærdig), hvor sløret
// kun skal ligge i scenen. Skriver, hvad der ligger øverst ved toplinjens knap, i hjørnet og forneden.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [ud, kun] = process.argv.slice(2);
const mobil = { hasTouch: true, isMobile: true, deviceScaleFactor: 1 };
const STØRRELSER = { pc: { viewport: { width: 1280, height: 800 } }, tablet: { viewport: { width: 1340, height: 800 }, ...mobil }, telefon: { viewport: { width: 390, height: 844 }, ...mobil }, lav: { viewport: { width: 844, height: 390 }, ...mobil } };
const slut = (p) => p.evaluate(async () => (await import('/js/forloeb.js')).forløbTest().tilSlutNu());
const STEDER = {
  ceres: ['?test&forloeb=asteroidebaeltet#solsystem', async (p) => {
    const klar = (f) => p.waitForFunction(f, null, { polling: 200 });
    await klar(() => window.atomlabTest?.solsystem?.fænomen?.()?.tur?.kører?.());
    await slut(p); // først slutkortet, så ned på Ceres bag det (turen selv slutter ude i rummet)
    await p.evaluate(() => atomlabTest.solsystem.fænomen().gå('occator'));
    await klar(() => { const t = atomlabTest.solsystem.fænomen(); t.hurtigFrem(1); return t.sted() === 'occator' && t.dyk.tilstand() === 'inde'; });
  }],
  europa: ['?test&forloeb=staa-paa-maanerne#solsystem', async (p) => {
    const klar = (f) => p.waitForFunction(f, null, { polling: 200, timeout: 120000 });
    await klar(() => { const t = window.atomlabTest?.solsystem?.fænomen?.(); return t?.vist?.() && t.klar(); });
    await p.evaluate(() => atomlabTest.solsystem.fænomen().visMigNu());
    await klar(() => atomlabTest.solsystem.fænomen().scenen().flyver);
    await klar(() => { const t = atomlabTest.solsystem.fænomen(); t.hop(); return t.stillet(); });
    await slut(p);
  }],
  ild: ['?test#ild', async (p) => { await p.evaluate(() => atomlabTest.ild.startTur()); await p.waitForTimeout(1500); await slut(p); }],
  bog: ['?test&forloebstart#opdagelser', async (p) => {
    await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn);
    await p.waitForTimeout(1000);
    await p.evaluate(() => atomlabTest.opdagelser.åbn('huygens'));
    await p.click('#opdBog .bog-begynd');
    await p.waitForFunction(() => atomlabTest.opdagelser.forløb.kører());
    await slut(p);
  }],
  fri: ['?test#lys', (p) => p.evaluate(async () => (await import('/js/forloeb.js')).visFærdig(document.getElementById('lys'), { titel: 'Fire fald, fire farver', tekst: 'Prøve', veje: [{ tekst: 'Leg videre', primær: true }] }))],
};
const b = await chromium.launch({ args: ARGS });
for (const [navn, [adr, vis]] of Object.entries(STEDER)) {
  if (kun && !kun.split(',').includes(navn)) continue;
  for (const [st, o] of Object.entries(STØRRELSER)) {
    const c = await b.newContext(o), p = await c.newPage();
    p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => console.log(navn, st, e.message));
    try {
      await p.goto(`${ADRESSE}/${adr}`);
      await p.waitForTimeout(1500);
      await vis(p);
      await p.waitForSelector('.færdig-lag .færdig-kort');
      await p.waitForTimeout(1500);
      console.log(navn, st, await p.evaluate(() => {
        const e = (x, y) => { const t = document.elementFromPoint(x, y); return t.className || t.id || t.tagName; };
        const k = [...document.querySelectorAll('.topbjælke a, .topbjælke button')].find((x) => x.getClientRects().length)?.getBoundingClientRect();
        return JSON.stringify([k && e(k.x + 5, k.y + 5), e(3, innerHeight - 3), e(innerWidth / 2, innerHeight - 20)]);
      }));
      await p.screenshot({ path: `${ud}/${navn}-${st}.png` });
    } catch (e) { console.log(navn, st, 'FEJL', e.message.slice(0, 300)); }
    await c.close();
  }
}
await b.close();
