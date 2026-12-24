// Billeder af hele turen "Ind i asteroidebæltet" (A4), ét kald pr. størrelse: node tests/vaerktoejer/asteroider-tur.mjs <b>x<h>
// <udmappe> [trin,...], trin: dyk, saml, huller, vesta, ceres, slut (standard alle). DPR=2 skarpere, TOUCH=1 lav kvalitet. Mens
// kortene hentes, tegnes der kun to billeder i sekundet (se asteroider-ceres.mjs). Server på port 8765.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [str, ud, trin = 'dyk,saml,huller,vesta,ceres,slut'] = process.argv.slice(2), [w, h] = str.split('x').map(Number); mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DPR ?? 1), ...(process.env.TOUCH && { hasTouch: true, isMobile: true }) });
s.on('pageerror', (e) => console.log('FEJL', e.message, e.stack?.split('\n')[1])); s.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text().slice(0, 300)); });
await s.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.vent = 0; window.requestAnimationFrame = (f) => (window.vent ? setTimeout(() => r(f), window.vent) : r(f)); });
await s.goto(`http://localhost:8765/?test&forloeb=asteroidebaeltet#solsystem`);
const F = 'window.atomlabTest?.solsystem?.fænomen?.()', T = `${F}?.tur`, kør = (k) => s.evaluate(k);
await s.waitForFunction(`${F}?.hentet?.() && ${T}?.trinNu()`, null, { timeout: 90000 });
// Turen er taget før, så prikkerne kan trykkes
await kør("import('./js/fremgang.js').then((m) => m.markérForløb('asteroidebaeltet', 'taget'))"); await kør(`${T}.start()`); await s.waitForTimeout(400);
const tag = async (navn) => { await s.screenshot({ path: `${ud}/${str}-${navn}.png` }); console.log(navn, await kør(`(()=>{const f=${F}, l=document.querySelector('.forløb-linje');return JSON.stringify({ trin: f.tur.trinNu(), fase: l?.dataset.fase, rul: l ? l.scrollHeight - l.clientHeight : null, sted: f.sted(), v: Math.round(f.tur.sydVinkel() ?? 0), gæt: f.tur.spillet() })})()`)); };
const vent = (ms) => s.waitForTimeout(ms), næste = () => s.locator('.forløb-linje .fl-næste').click();
const klar = async () => { await kør('window.vent = 500'); for (let i = 0; i < 80; i++) { const t = await kør(`${F}.klode.tilstand()`); if (t.kort && t.højde && t.tabel) break; await vent(500); } await kør('window.vent = 0'); };
const fase = (f) => s.waitForFunction(`document.querySelector('.forløb-linje')?.dataset.fase === '${f}'`, null, { timeout: 60000 });
const hop = async () => { for (let i = 0; i < 3; i++) { await kør(`${F}.dyk.hop()`); await vent(150); } };
const gåTil = async (id) => { const nr = ['dyk', 'saml', 'huller', 'vesta', 'ceres'].indexOf(id); if ((await kør(`${T}.trinNu()`)) !== id) await s.locator(`.fl-prik[data-nr="${nr}"]`).click(); await vent(400); await kør(`${F}.dyk.hop(); ${F}.hop()`); await vent(500); };
for (const t of trin.split(',')) {
  if (t === 'slut') { await kør(`${T}.tilSlutNu()`); await vent(900); await tag('slut1'); await s.locator('.fk-næste').click(); await vent(500); await tag('slut2'); continue; }
  await gåTil(t);
  if (t === 'vesta' || t === 'ceres') { await hop(); await klar(); await vent(600); }
  await tag(`${t}-1`);
  if (t === 'dyk') { await s.locator('.fl-gæt').nth(0).click(); await vent(300); await næste(); await vent(300); await hop(); }
  if (t === 'saml') { await s.locator('.fl-gæt').nth(1).click(); await vent(300); await s.locator('.forløb-linje .fl-handling').click(); await vent(3400); await tag('saml-2'); }
  if (t === 'huller') { await næste(); }
  if (t === 'vesta' || t === 'ceres') { await næste(); await vent(300); await hop(); await klar(); await kør(`${F}.klode.regn(0, true)`); }
  await fase('så'); await vent(700);
  await tag(`${t}-så`);
  if (t === 'huller') { await s.waitForFunction(`${T}.spillet()`, null, { timeout: 20000 }); await vent(900); await kør(`${F}.hurtigFrem(11.2)`); await vent(150); await tag('huller-takt'); await kør(`${F}.hurtigFrem(40)`); await vent(900); await tag('huller-slut'); }
  if (t === 'vesta') { await s.waitForFunction(`${T}.spillet()`, null, { timeout: 20000 }); for (const x of (process.env.SLAG ?? '0.6,1,1.7,2.8').split(',').map(Number)) { await kør(`${F}.slag.sætTid(${x})`); await vent(120); await tag(`slag-${x}`); } }
  if (t === 'ceres') { await s.waitForFunction(`${T}.spillet()`, null, { timeout: 20000 }); await kør(`${F}.lupe.sætTid(5)`); await vent(300); await tag('lupe'); }
}
await b.close();
