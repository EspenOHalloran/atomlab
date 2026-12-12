// Skyggerne i strimler på Tablet (Småting · Ryk på tabletten, 12. december 2026): Står på Europa i trinnet Tablet på en
// tablet (fuld grafik), lader Solen flytte sig, og måler tiden for billederne med og uden en strimmel af skyggerne, med
// den strimmel, der bruges nu (SKYGGE_STRIMMEL.tablet i js/maaner/isverden.js), eller en anden.
// Testbrowseren har intet grafikkort (SwiftShader), så tallene er kun til at sammenligne strimlerne indbyrdes.
// Kør: node tests/vaerktoejer/maal-skyggestrimler.mjs [pixel pr. strimmel, fx 32768]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';

const px = Number(process.argv[2]) || null;
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage();
p.setDefaultTimeout(600000);
await p.addInitScript(() => localStorage.setItem('atomlabGrafik', 'tablet'));
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
if (px) await p.evaluate(async (px) => { (await import('/js/maaner/isverden.js')).SKYGGE_STRIMMEL.tablet = px; }, px);
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f) => p.waitForFunction(f, null, { timeout: 600000, polling: 250 });
await vent(() => atomlabTest.solsystem.fænomen()?.klar?.());
await p.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && !f.land().regner; });
await p.waitForTimeout(3000);
// n billeder: tiden for hvert, og om der blev regnet en strimmel i det. flyt: Solen flyttes lidt i hvert billede.
const mål = (n, flyt) => p.evaluate(({ n, flyt }) => new Promise((ok) => {
  const f = atomlabTest.solsystem.fænomen();
  const ud = [];
  let sidst = performance.now(), før = f.land();
  const trin = (nu) => {
    const l = f.land();
    ud.push({ ms: nu - sidst, strimmel: før.regner, grov: før.groveSkygger });
    sidst = nu; før = l;
    if (flyt) f.klokke(l.klokke + 0.02);
    if (ud.length < n) requestAnimationFrame(trin); else ok({ ud, strimmel: l.strimmel, strimler: l.strimler });
  };
  requestAnimationFrame(trin);
}), { n, flyt });
const middel = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
const roligt = await mål(30, false);
const flyt = await mål(60, true);
const uden = roligt.ud.slice(2).map((x) => x.ms);
const med = flyt.ud.slice(2).filter((x) => x.strimmel && x.grov).map((x) => x.ms);
console.log(JSON.stringify({
  strimmel: flyt.strimmel, strimlerILag: flyt.strimler,
  udenMs: +middel(uden).toFixed(1), medGrovMs: +middel(med).toFixed(1), ekstraMs: +(middel(med) - middel(uden)).toFixed(1),
  billederMedGrov: med.length, størsteMs: Math.round(Math.max(...med)),
}));
await b.close();
