// Billeder af "Yderst ude" (js/kosmos/yderst.js): node tests/vaerktoejer/yderst-billeder.mjs <b>x<h> <udmappe> <trin,...>, trin: et sted
// (kant, yderst, sonderne, eris …), ud<sekunder> (så langt inde i turen ud fra Neptun), ukendt (kontakten slås til), år<årstal>, overblik eller tilbage
// (fra Yderst ude til overblikket, undervejs og bagefter).
// DPR=2 skarpere, TOUCH=1 lav kvalitet, ROLIG=1 uden bevægelse, FOLD=1 begge paneler foldet. Server på port 8765 (python -m http.server 8765).
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [str, ud, trin] = process.argv.slice(2), [w, h] = str.split('x').map(Number); mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DPR ?? 1), ...(process.env.ROLIG && { reducedMotion: 'reduce' }), ...(process.env.TOUCH && { hasTouch: true, isMobile: true }) });
s.on('pageerror', (e) => console.log('FEJL', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text().slice(0, 300)); });
await s.goto('http://localhost:8765/?test&fuld#solsystem'); await s.waitForFunction('window.atomlabTest?.solsystem?.valgt?.()', null, { timeout: 90000 });
await s.evaluate(`document.querySelectorAll('dialog[open]').forEach((d) => d.close())`);
const F = 'window.atomlabTest?.solsystem?.fænomen?.()', kør = (k) => s.evaluate(k);
if (!trin.startsWith('overblik')) { await kør(`window.atomlabTest.solsystem.vælg('yderst')`); await s.waitForFunction(`${F}?.front && ${F}.antal() > 0`, null, { timeout: 60000 }); }
if (process.env.FOLD) await kør(`document.querySelectorAll('#solsystem .fold-venstre, #solsystem .fold-højre').forEach((k) => k.click())`);
let n = 0;
for (const t of trin.split(',')) {
  if (t.startsWith('ud')) { await kør(`${F}.hop()`); await kør(`(() => { const t = ${F}, r = requestAnimationFrame; t.gå('yderst'); t.spol(${Number(t.slice(2))}); r(() => { window.requestAnimationFrame = () => 0; }); })()`); } // (billedet fryses: kun ét ud-trin, og det sidste)
  else if (t === 'ukendt') { await kør(`[...document.querySelectorAll('#solsystemStyr button, #solsystemStyr [role=switch], #solsystemStyr label')].find((k) => /ikke kender/.test(k.textContent)).click()`); await kør(`${F}.spol(3)`); }
  else if (t === 'tilbage') { await kør(`window.atomlabTest.solsystem.vælg('overblik')`); await s.waitForTimeout(1200); await s.screenshot({ path: `${ud}/${str}-${n}-undervejs.png` }); await s.waitForTimeout(6000); }
  else if (t.startsWith('år')) await kør(`${F}.sætDato(Date.UTC(${t.slice(2)}, 5, 1))`);
  else if (t !== 'overblik') { await kør(`${F}.gå('${t}')`); await kør(`${F}.hop()`); await s.waitForTimeout(300); await kør(`${F}.hop()`); }
  else await s.waitForTimeout(6000);
  await s.waitForTimeout(t.startsWith('ud') ? 0 : 900);
  await s.screenshot({ path: `${ud}/${str}-${++n}-${t.replace('å', 'aa')}.png` });
  if (t !== 'overblik' && t !== 'tilbage') console.log(t, await kør(`JSON.stringify({ w: ${F}.w().toFixed(4), navne: ${F}.navne().map((x) => x.tekst), lineal: ${F}.lineal().tekst, neptunPx: ${F}.neptunPx().toFixed(1) })`));
}
await b.close();
