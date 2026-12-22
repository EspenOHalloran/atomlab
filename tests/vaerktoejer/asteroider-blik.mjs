// Prøv blikkene ved et sted på Vesta eller Ceres (KLODE=ceres, BLIKKE i js/asteroider/klode.js), med de skarpe skygger: node
// tests/vaerktoejer/asteroider-blik.mjs <udmappe> <sted> '{afstand:225,side:100}' '{}' … (ét billede pr. blik, STR=844x390 for
// en anden størrelse). Kloden står stille imens (pause), ellers er testbrowseren meget langsom. Server på port 8765.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [ud, id, ...v] = process.argv.slice(2); mkdirSync(ud, { recursive: true }); const [w, h] = (process.env.STR ?? '1280x800').split('x').map(Number);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h } }); s.on('pageerror', (e) => console.log('FEJL', e.message));
await s.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.vent = 0; window.requestAnimationFrame = (f) => (window.vent ? setTimeout(() => r(f), window.vent) : r(f)); }); // (få billeder, mens kortene hentes, som i asteroider-ceres.mjs)
await s.goto('http://localhost:8765/?test#solsystem'); await s.waitForFunction('window.atomlabTest?.solsystem?.valgt?.()');
await s.evaluate(`window.atomlabTest.solsystem.vælg('asteroider')`); const F = 'window.atomlabTest?.solsystem?.fænomen?.()';
await s.waitForFunction(`${F}?.hentet?.()`); await s.evaluate(`window.atomlabTest.solsystem.sætTid("pause"); ${F}.dyk && ${F}.gå("${process.env.KLODE ?? 'vesta'}")`); for (let i = 0; i < 3; i++) { await s.waitForTimeout(400); await s.evaluate(`${F}.dyk.hop()`); }
await s.evaluate('window.vent = 500'); for (let i = 0; i < 80; i++) { const t = await s.evaluate(`${F}.klode.tilstand()`); if (t.tabel && t.net === 2 && !t.påVej) break; await s.evaluate(`${F}.dyk.hop()`); await s.waitForTimeout(500); } await s.evaluate('window.vent = 0');
for (const [i, x] of v.entries()) { await s.evaluate(`${F}.klode.blik('${id}', ${x})`); await s.evaluate(`${F}.gå('${id}')`); await s.waitForTimeout(250); await s.evaluate(`${F}.dyk.hop()`); await s.waitForTimeout(300); await s.evaluate(`${F}.klode.regn(0, true)`); await s.waitForTimeout(400);
  await s.screenshot({ path: `${ud}/${id}-${i}.png`, clip: w === 1280 ? { x: 304, y: 66, width: 632, height: 620 } : undefined }); console.log(i, x, await s.evaluate(`JSON.stringify([${F}.klode.højde(), ${F}.klode.sol('${id}'), [10,20,30,40,60,80].map((x)=>${F}.klode.iSol('${id}',x))])`)); }
await b.close();
