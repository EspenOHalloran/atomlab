// Billeder af Vesta (A3b) og Ceres (A3c): node tests/vaerktoejer/asteroider-vesta.mjs <b>x<h> <udmappe> <trin,...>, trin: vesta, rheasilvia,
// toppen, snemanden og vej (Dawns vej på tiderne i TIDER="2,3.2,…" sekunder, KLODE=ceres til Ceres, FRA=vesta fra den anden klode). Kræver en server (ADRESSE, standard port 8765).
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [str, ud, trin] = process.argv.slice(2); const [w, h] = str.split('x').map(Number); mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h } }); const fejl = [];
s.on('pageerror', (e) => fejl.push(e.message + (e.stack ?? '').split('\n')[1])); s.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await s.goto(`${process.env.ADRESSE ?? "http://localhost:8765"}/?test#solsystem`);
await s.waitForFunction('window.atomlabTest?.solsystem?.valgt?.()', null, { timeout: 60000 });
await s.evaluate(`window.atomlabTest.solsystem.vælg('asteroider')`);
const F = 'window.atomlabTest?.solsystem?.fænomen?.()';
await s.waitForFunction(`${F}?.hentet?.()`, null, { timeout: 90000 }).catch(async () => { console.log('ikke klar', await s.evaluate('location.hash + " " + Object.keys(window.atomlabTest ?? {}).join() + " " + Object.keys(window.atomlabTest?.solsystem ?? {}).join()')); });
await s.waitForTimeout(3000);
const vis = async (n) => { await s.evaluate(`${F}.klode?.tilstand?.().id && ${F}.klode.regn(0, true)`); await s.waitForTimeout(500); await s.screenshot({ path: `${ud}/${str}-${n}.png` }); };
const G = async (id, hop) => { await s.evaluate(`window.atomlabTest.solsystem.sætTid('pause'); ${F}.dyk && ${F}.gå('${id}')`); if (hop) { for (let i = 0; i < 3; i++) { await s.waitForTimeout(500); await s.evaluate(`${F}.dyk.hop()`); } } };
for (const t of trin.split(',')) {
  if (t === 'vej') {
    if (process.env.FRA) await G(process.env.FRA, true); await G(process.env.KLODE ?? 'vesta', false); await s.evaluate(`${F}.dyk.frys(true)`);
    for (const x of (process.env.TIDER ?? "2,3.2,4.4,5.6,6.4").split(",").map(Number)) { await s.evaluate(`${F}.dyk.sætTid(${x})`); await vis('vej' + x); console.log(x, JSON.stringify(await s.evaluate(`(()=>{const f=${F};const k=f.dyk.kamera();return [f.klode.tilstand(), k.wKm/1.496e8]})()`))); }
    await s.evaluate(`${F}.dyk.frys(false)`); await s.evaluate(`${F}.dyk.hop()`);
  } else {
    await G(t, true);
    await s.waitForFunction(`${F}.klode.tilstand().tabel && ${F}.klode.tilstand().kort`, null, { timeout: 60000 }).catch(() => console.log('kortene kom ikke'));
    await vis(t); console.log(t, JSON.stringify(await s.evaluate(`(()=>{const f=${F};return [f.klode.tilstand(), f.dyk.tilstand(), f.dyk.kamera().wKm, f.klode.højde(), f.klode.sol('toppen')]})()`)));
  }
}
console.log('fejl:', fejl.slice(0, 6)); await b.close();
