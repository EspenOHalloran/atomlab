// Hurtige billeder af Ceres og Vesta (A3c), ét kald pr. gruppe, så flere kan køre samtidig: node
// tests/vaerktoejer/asteroider-ceres.mjs <b>x<h> <udmappe> <trin,...>, trin: et sted (ceres, occator, ahuna, vesta …) eller et
// tal: så mange sekunder inde i flyvningen til KLODE (standard ceres) fra FRA (standard bæltet), eller ud (vejen ud). DPR=2 skarpere, TOUCH=1 lav
// kvalitet, ROLIG=1 uden bevægelse, FOLD=<tekst> folder spørgsmålet eller "Ærligt talt" ud. Mens kortene hentes, tegnes der
// kun to billeder i sekundet (vent), ellers når højdetabellen ikke at blive færdig i software-grafikken. MAAL=1 skriver teksturerne i MB til sidst. Server på port 8765.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [str, ud, trin] = process.argv.slice(2), [w, h] = str.split('x').map(Number); mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DPR ?? 1), ...(process.env.ROLIG && { reducedMotion: 'reduce' }), ...(process.env.TOUCH && { hasTouch: true, isMobile: true }) });
s.on('pageerror', (e) => console.log('FEJL', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text().slice(0, 300)); });
await s.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.vent = 0; window.requestAnimationFrame = (f) => (window.vent ? setTimeout(() => r(f), window.vent) : r(f)); });
await s.goto('http://localhost:8765/?test' + (process.env.MAAL ? '&maal' : '') + '#solsystem'); await s.waitForFunction('window.atomlabTest?.solsystem?.valgt?.()', null, { timeout: 60000 });
await s.evaluate(`window.atomlabTest.solsystem.sætTid('pause'); window.atomlabTest.solsystem.vælg('asteroider')`);
const F = 'window.atomlabTest?.solsystem?.fænomen?.()', kør = (k) => s.evaluate(k), klar = async () => { await kør('window.vent = 500'); let t; for (let i = 0; i < 80; i++) { t = await kør(`${F}.klode.tilstand()`); if (t.tabel && t.kort && t.net === 2) break; await s.waitForTimeout(500); } if (!(t.tabel && t.kort && t.net === 2)) console.log('KORTENE KOM IKKE', JSON.stringify(t)); await kør('window.vent = 0'); };
await s.waitForFunction(`${F}?.hentet?.()`, null, { timeout: 60000 });
const KLODE = process.env.KLODE ?? 'ceres'; let flyver = false;
for (const t of trin.split(',')) {
  if (t === 'ud') { // vejen ud i rigtig tid (sætTid gælder ikke dér): tre billeder
    await kør(`${F}.gå('asteroider')`);
    for (const i of [1, 2, 3]) { await s.waitForTimeout(700); await s.screenshot({ path: `${ud}/${str}-ud${i}.png` }); console.log('ud', i, await kør(`JSON.stringify([${F}.dyk.tilstand(), ${F}.klode.tilstand().id, ${F}.dyk.kamera().wKm])`)); }
    continue;
  }
  if (/^[\d.]+$/.test(t)) {
    if (!flyver) { if (process.env.FRA) { await kør(`${F}.gå('${process.env.FRA}')`); for (let i = 0; i < 2; i++) { await kør(`${F}.dyk.hop()`); await s.waitForTimeout(200); } await klar(); } await kør(`${F}.gå('${KLODE}'); ${F}.dyk.frys(true)`); flyver = true; await s.waitForTimeout(1500); }
    await kør(`${F}.dyk.sætTid(${t})`);
  } else {
    await kør(`${F}.dyk.frys(false); ${F}.gå('${t}')`); for (let i = 0; i < 3; i++) { await kør(`${F}.dyk.hop()`); await s.waitForTimeout(150); }
    await klar(); await kør(`${F}.klode.regn(0, true)`);
  }
  if (process.env.FOLD) { await s.locator('#solsystem .højre-panel').getByText(process.env.FOLD).first().click(); await s.waitForTimeout(600); }
  await s.waitForTimeout(300); await s.screenshot({ path: `${ud}/${str}-${t}.png` });
  console.log(t, await kør(`(()=>{const f=${F}, k=f.klode.tilstand();return JSON.stringify([k.id, k.sted, new Date(k.dato).toISOString().slice(0,7), k.gammel, k.pletter, k.skilt, f.navne().join(), f.dyk.kamera().wKm/1.496e8, k.id && f.klode.højde()])})()`));
}
if (process.env.MAAL) console.log('teksturer (MB nu, højst)', await kør('(({ teksturMB, teksturMBHøjst }) => [teksturMB, teksturMBHøjst].map(Math.round).join())(window.atomlabMålerTest.tallene())'));
await b.close();
