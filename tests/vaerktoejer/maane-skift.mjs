// Skiftet mellem kloden og landskabet i "Stå på månerne", set som på skærmen (spor Måner, 24. december 2026): stiller
// flyvningen dér, hvor landskabet slås til (Europa ca. 900 km oppe, Enceladus ved flyvningens start), og tegner billedet med
// kloden (a) og med landskabet (b) gennem komponist.render, altså med tonekurven. skiftPrøve tegner uden den, så dens tal er
// ikke det, man ser. Skriver den største forskel (0-255), middel, retning (over 0: landskabet er lysest) og antal pixel.
// Brug: node tests/vaerktoejer/maane-skift.mjs <europa|enceladus> <pc|tab> <klokker, fx 6.6,7.3,8> <navn> [gem] [sted 0-1]
// OP=1 foran måler flyvningen op i kredsløb. Med gem lægges <navn>-<klokke>-a.png og -b.png i tests/billeder/maaner/skift/. Ca. 25 s pr. klokkeslæt.
// (Tallene efter "skiftPrøve" i linjen er målt i meget lav opløsning og kan ikke bruges.)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [måne, enhed, kl, navn, gem, s0] = process.argv.slice(2);
const UD = billedmappe('maaner/skift');
const E = { pc: { v: { viewport: { width: 1280, height: 720 } }, t: 'normal' }, tab: { v: { viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true }, t: 'tablet' } }[enhed];
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext(E.v);
await ctx.addInitScript((t) => { try { localStorage.setItem('atomlabGrafik', t); } catch {} }, E.t);
const p = await ctx.newPage();
await p.route('**/js/maaner/isverden.js*', async (r) => { const s = await r.fetch(); let t = await s.text(); t = t.replace('mat.extensions = { derivatives: true };', 'mat.extensions = { derivatives: true }; globalThis.__isU = u;'); await r.fulfill({ response: s, body: t }); });
await p.route('**/js/maaner/staamaaner.js*', async (r) => { const s = await r.fetch(); let t = await s.text(); t = t.replace('hop: () => { if (flyvning)', '__dele: () => ({ land, klode, verden, kamera, fontæner, RK, måne }), hop: () => { if (flyvning)'); await r.fulfill({ response: s, body: t }); });
p.on('pageerror', (e) => log('pageerror', e.message));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 300000, polling: 100 });
const fm = (f, a) => p.evaluate(f, a);
await p.goto(`${ADRESSE}/?test#solsystem`);
await vent(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await fm(async () => { const { verden } = await import('/js/scene3d.js'); const r = verden.renderer, pr = r.getPixelRatio(); globalThis.__pr = (x) => { const v = x ?? pr; r.setPixelRatio(v); verden.komponist.setPixelRatio(v); }; globalThis.__pr(0.08); });
await fm(() => atomlabTest.solsystem.vælg('staamaaner'));
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
await fm(() => globalThis.__pr(0.08));
if (måne !== 'europa') { await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne); await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar() && f.vist(); }, måne); }
await vent(() => atomlabTest.solsystem.fænomen().klar());
log('i kredsløb');
const bill = (n) => fm((n) => new Promise((r) => { let i = 0; const f = () => (++i > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
// det rigtige sted: første s, hvor landskabet slås til
let s = s0 != null ? +s0 : 0;
if (s0 == null && måne === 'europa') { let a = 0, c = 0.8; await fm(() => atomlabTest.solsystem.fænomen().land1()); for (let i = 0; i < 12; i++) { const m = (a + c) / 2; await fm((m) => atomlabTest.solsystem.fænomen().flyvTil(m), m); await bill(2); const h = await fm(() => atomlabTest.solsystem.fænomen().kamera().højde / 1000); if (h > 899) a = m; else c = m; } s = c; }
// OP=1: flyvningen op i stedet for ned (man lander, letter igen og stilles samme sted på vejen op)
if (process.env.OP) {
  await fm(() => { const f = atomlabTest.solsystem.fænomen(); f.land1(); f.flyvTil(0.9); f.hop(); }); await vent(() => atomlabTest.solsystem.fænomen().tilstand() === 'står');
  await fm(() => atomlabTest.solsystem.fænomen().op1()); s = Math.max(s, 0.001);
}
await fm((s) => atomlabTest.solsystem.fænomen().flyvTil(s), s); await bill(3);
log('s', s, 'km', await fm(() => atomlabTest.solsystem.fænomen().kamera().højde / 1000), 'landskab', await fm(() => atomlabTest.solsystem.fænomen().scenen().landskab));
for (const k of kl.split(',').map(Number)) {
  await fm((k) => atomlabTest.solsystem.fænomen().klokke(k), k); await bill(4);
  const r = await fm(async (gem) => {
    const f = atomlabTest.solsystem.fænomen();
    const prøve = f.skiftPrøve();
    const { land, klode, verden } = f.__dele();
    const pr = globalThis.__pr; const gl = verden.renderer.getContext();
    const tegn = (l) => { land.gruppe.visible = l; klode.visKappe(!l); klode.ring(0.05, 0, 0); land.ring?.(0.05, 0, 0); verden.komponist.render(1 / 60); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, d = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d); return { W, H, d, url: gem ? verden.renderer.domElement.toDataURL('image/png') : null }; };
    return await new Promise((res) => requestAnimationFrame(() => {
      const før = land.gruppe.visible; pr(1);
      const a = tegn(false), b = tegn(true);
      pr(0.08); land.gruppe.visible = før; klode.visKappe(!før);
      let maks = 0, mx = 0, my = 0, n8 = 0, n4 = 0, n = 0, sum = 0, sgn = 0, lys = 0; 
      for (let i = 0; i < a.d.length; i += 4) { const d = (Math.abs(a.d[i] - b.d[i]) + Math.abs(a.d[i + 1] - b.d[i + 1]) + Math.abs(a.d[i + 2] - b.d[i + 2])) / 3; if (d > 0) { n++; sum += d; sgn += b.d[i + 1] - a.d[i + 1]; lys += a.d[i + 1]; } if (d > 4) n4++; if (d > 8) n8++; if (d > maks) { maks = d; mx = (i / 4) % a.W; my = a.H - 1 - Math.floor(i / 4 / a.W); } }
      res({ prøve, maks, sted: [mx, my], n4, n8, n, middel: n ? sum / n : 0, retning: n ? sgn / n : 0, lys: n ? lys / n : 0, W: a.W, H: a.H, a: a.url, b: b.url });
    }));
  }, Boolean(gem));
  if (gem) { for (const x of ['a', 'b']) { writeFileSync(`${UD}/${navn}-${k}-${x}.png`, Buffer.from(r[x].split(',')[1], 'base64')); } }
  delete r.a; delete r.b;
  const l = await fm(() => { const l = atomlabTest.solsystem.fænomen().land(); return [l.solHøjde.toFixed(1), l.solSynlig.toFixed(2), atomlabTest.solsystem.fænomen().kamera().eksponering.toFixed(2)]; });
  log('kl', k, 'sol', l.join('/'), '| skiftPrøve maks', r.prøve.maks.toFixed(1), 'middel', r.prøve.forskel.toFixed(1), 'antal', r.prøve.antal, '| skærm maks', r.maks.toFixed(1), 'ved', r.sted.join(','), 'middel', r.middel.toFixed(2), 'retning', r.retning.toFixed(2), 'lys', r.lys.toFixed(0), 'px>4', r.n4, '>8', r.n8, 'ændret', r.n, 'af', r.W * r.H);
}
await b.close();
