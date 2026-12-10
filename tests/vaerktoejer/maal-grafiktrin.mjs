// Grafiktrinene (Småting, 10. december 2026): måler Stå på månerne (Europa, Enceladus, Titan) med fuld grafik på et
// trin og tager et billede, når man står på isen. Kun til at sammenligne trinene og før og efter: Testbrowseren har
// intet grafikkort, så tallene er langt fra en rigtig maskine (antallet af nye shadere og kald er det, der kan bruges).
// Kør: node tests/vaerktoejer/maal-grafiktrin.mjs <trin|før> [pc|tablet] [navn]
//   trin: auto, tablet, normal eller hoej (gemmes i atomlabGrafik før siden åbnes). "før": intet gemt (main før trinene).
// Billederne lægges i tests/billeder/grafiktrin/ som <navn>-<måne>.png.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [trin = 'normal', enhed = 'pc', navn = `${trin}-${enhed}`] = process.argv.slice(2);
const MÅNER = (process.env.MAANER ?? 'europa,enceladus,titan').split(',');
const UD = billedmappe('grafiktrin');
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const kontekst = enhed === 'tablet'
  ? { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
  : { viewport: { width: 1280, height: 800 } };
const p = await (await b.newContext(kontekst)).newPage();
p.setDefaultTimeout(600000);
if (trin !== 'før') await p.addInitScript((t) => localStorage.setItem('atomlabGrafik', t), trin);
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await p.goto(`${ADRESSE}/?test&maal#solsystem`);
await p.waitForFunction(() => window.atomlabTest && window.atomlabMålerTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 600000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
// Tiden for de næste n billeder (ms)
const billeder = (n) => fm((n) => new Promise((ok) => {
  const t = [];
  let sidst = performance.now();
  const f = (nu) => { t.push(nu - sidst); sidst = nu; if (t.length < n) requestAnimationFrame(f); else ok(t); };
  requestAnimationFrame(f);
}), n);
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
await fm(() => { window.verdenPr = () => document.querySelector('canvas').width / innerWidth; });
if (process.env.KUN === '1') await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
const ud = { trin, enhed, måner: {} };
for (const måne of MÅNER) {
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar(); }, måne);
  } else {
    await vent(() => atomlabTest.solsystem.fænomen().klar());
  }
  const shadereFør = (await fm(() => atomlabMålerTest.tallene())).programmer;
  await fm(() => { const f = atomlabTest.solsystem.fænomen(); if (f.tilstand() === 'kredsløb') f.land1(); });
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
  await p.waitForTimeout(4000);
  const t = await billeder(40);
  const tal = await fm(() => atomlabMålerTest.tallene());
  const sorteret = [...t].sort((a, b) => a - b);
  ud.måner[måne] = {
    ms: +(t.reduce((s, x) => s + x, 0) / t.length).toFixed(1),
    median: +sorteret[sorteret.length >> 1].toFixed(1),
    kald: tal.kald, trekanter: tal.trekanter, teksturer: tal.teksturer,
    nyeShadereVedLanding: tal.programmer - shadereFør,
    skarphed: await fm(() => verdenPr()),
    trin: await fm(async () => (await import('/js/grafiktrin.js').catch(() => null))?.grafiktrin?.() ?? null),
    shadere: (await fm(() => atomlabMålerTest.tekst())).split('\n').filter((l) => /shader/.test(l)).slice(-6),
  };
  await p.addStyleTag({ content: '.maaler { display: none !important; }' });
  await p.screenshot({ path: `${UD}/${navn}-${måne}.png` });
  console.log(måne, JSON.stringify(ud.måner[måne]));
}
ud.fejl = fejl.slice(0, 10);
console.log(JSON.stringify(ud, null, 1));
await b.close();
