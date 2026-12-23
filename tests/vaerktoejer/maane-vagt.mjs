// En browser, der bliver stående på en måne, så hvert billede tager 5-15 s i stedet for en ny landing (Måner · Europas
// skygger, 21. december 2026). Lav opløsning, mens der ventes, og ét billede i fuld størrelse, uden panelerne.
// Brug: node tests/vaerktoejer/maane-vagt.mjs <port, fx 9001> <pc|hoej|tab> <europa|enceladus|titan>   (i baggrunden, vent på "klar")
//   curl -s --data-binary '{"mappe":"E","skud":[["17",17,262,-3,1],["land17-62",17,null,null,null,null,0.62]]}' http://127.0.0.1:9001/skud
//   curl -s -X POST http://127.0.0.1:9001/igen   (hent koden igen, når den er ændret)
// skud: [navn, klokke, kompas, vinkel, zoom, { uniform: værdi } (fx {"uSkygger":0}), sted i flyvningen ned (0-1)].
// js: kode, der køres først i siden (__isU: uniforms, __isMat: landskabets materiale, __blokke, Titan: __titanMat, __titanBlokke). Billederne lægges i
// tests/billeder/maaner/vagt/<mappe>/. Før-billeder: en git worktree af den gamle commit på en anden port og ADRESSE=…
// (Dør en vagt ikke, så luk den med kill -9 på dens eget nummer: ellers holder den porten.)
import http from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [port, enhed, måne] = process.argv.slice(2);
const E = {
  pc: { v: { viewport: { width: 1920, height: 1080 } }, t: 'normal' },
  hoej: { v: { viewport: { width: 1920, height: 1080 } }, t: 'hoej' },
  tab: { v: { viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 }, t: 'tablet' },
}[enhed];
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
let p, gemt, sidste, fejl;
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 600000, polling: 100 });
const fm = (f, a) => p.evaluate(f, a);
const ro = () => vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l && l.skygger === 1 && !l.regner && !l.groveSkygger; });
async function åbn() {
  if (p) await p.context().close();
  sidste = null; fejl = [];
  const ctx = await b.newContext(E.v);
  await ctx.addInitScript((t) => { try { localStorage.setItem('atomlabGrafik', t); } catch { /* */ } }, E.t);
  p = await ctx.newPage();
  await p.route('**/js/maaner/isverden.js*', async (r) => {
    const s = await r.fetch(); let t = await s.text();
    t = t.replace('mat.extensions = { derivatives: true };', 'mat.extensions = { derivatives: true }; globalThis.__isU = u; globalThis.__isMat = mat; globalThis.__blokke = blokke;');
    await r.fulfill({ response: s, body: t });
  });
  // (Titans verden er sin egen fil: kun __titanBlokke og __titanMat, for uniforms ovenfor er isens)
  await p.route('**/js/maaner/titanverden.js*', async (r) => {
    const s = await r.fetch();
    await r.fulfill({ response: s, body: (await s.text()).replace('mat.extensions = { derivatives: true };', 'mat.extensions = { derivatives: true }; globalThis.__titanMat = mat; globalThis.__titanBlokke = blokke;') });
  });
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text().slice(0, 1500)); });
  await p.goto(`${ADRESSE}/?test#solsystem`);
  await vent(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  await fm(async () => {
    const { verden } = await import('/js/scene3d.js');
    const r = verden.renderer, pr = r.getPixelRatio();
    globalThis.__pr = (x) => { const v = x ?? pr; r.setPixelRatio(v); verden.komponist.setPixelRatio(v); };
    globalThis.__verden = verden;
    globalThis.__pr(0.08);
  });
  await fm(() => atomlabTest.solsystem.vælg('staamaaner'));
  await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
  await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
  await fm(() => globalThis.__pr(0.08));
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar() && f.vist(); }, måne);
  }
  await fm(() => atomlabTest.solsystem.fænomen().land1());
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
  await ro();
  gemt = await fm(() => Object.fromEntries(Object.entries(globalThis.__isU).filter(([, x]) => typeof x.value === 'number').map(([n, x]) => [n, x.value])));
  log('klar', fejl.join('\n'));
}
const billeder = (n) => fm((n) => new Promise((r) => { let i = 0; const f = () => (++i > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
async function skyd({ mappe = 'x', skud = [], js }) {
  const UD = `${billedmappe('maaner')}/vagt/${mappe}`, ud = [];
  mkdirSync(UD, { recursive: true });
  if (js) ud.push('js: ' + JSON.stringify(await fm((k) => (new Function('return (async () => {' + k + '})()'))(), js)));
  for (const [navn, klokke, kompas, vinkel, zoom, uni, flyv] of skud) {
    await fm(() => globalThis.__pr(0.08));
    if (flyv == null && await fm(() => atomlabTest.solsystem.fænomen().tilstand()) !== 'står') { await fm(() => atomlabTest.solsystem.fænomen().hop()); await vent(() => atomlabTest.solsystem.fænomen().stillet()); await ro(); }
    if (flyv != null && await fm(() => atomlabTest.solsystem.fænomen().tilstand()) === 'står') { await fm(() => { const f = atomlabTest.solsystem.fænomen(); f.op1(); f.hop(); }); await vent(() => { const f = atomlabTest.solsystem.fænomen(); return f.tilstand() === 'kredsløb' && f.klar(); }); await fm(() => atomlabTest.solsystem.fænomen().land1()); await vent(() => atomlabTest.solsystem.fænomen().tilstand() === 'ned'); }
    if (flyv != null) await fm((s) => atomlabTest.solsystem.fænomen().flyvTil(s), flyv);
    if (klokke !== sidste && klokke != null) { await fm((k) => atomlabTest.solsystem.fænomen().klokke(k), klokke); await billeder(6); await ro(); sidste = klokke; }
    const FAST = ['uKlodeVaegt', 'uH0', 'uKamH', 'uKamOp', 'uSolLys', 'uBlokT', 'uSkridt'];
    await fm(([g, n, F]) => { for (const [k, v] of Object.entries(g)) if (!F.includes(k)) globalThis.__isU[k].value = v; for (const [k, v] of Object.entries(n ?? {})) globalThis.__isU[k].value = v; }, [gemt, uni ?? null, FAST]);
    if (flyv == null && kompas != null) await fm(([a, v, z]) => atomlabTest.solsystem.fænomen().kig(a, v, z ?? 1), [kompas, vinkel, zoom]);
    await billeder(4);
    // ét billede i fuld opløsning, tegnet og læst med det samme (uden panelerne)
    const url = await fm(async () => {
      const v = globalThis.__verden, pr = globalThis.__pr; let ud;
      const f = () => { pr(); v.komponist.render(1 / 60); ud = v.renderer.domElement.toDataURL('image/png'); pr(0.08); };
      // (først ét rigtigt billede i fuld størrelse: Stenenes former vælges efter størrelsen på skærmen, så i lav opløsning er
      // de de groveste, og så ser både sten og skygger anderledes ud end hos brugeren)
      pr();
      await new Promise((r) => { let i = 0; const n = () => (++i > 1 ? (f(), r()) : requestAnimationFrame(n)); requestAnimationFrame(n); });
      return ud;
    });
    writeFileSync(`${UD}/${navn}.png`, Buffer.from(url.split(',')[1], 'base64'));
    const t = await fm(() => ({ k: atomlabTest.solsystem.fænomen().kamera(), l: atomlabTest.solsystem.fænomen().land() }));
    ud.push(`${navn} kl ${t.l.klokke.toFixed(2)} sol ${t.l.solHøjde.toFixed(1)}° fra ${t.l.solKompas.toFixed(0)} | kig ${t.k.kompas.toFixed(0)}/${t.k.vinkel.toFixed(0)} h ${t.k.højde.toFixed(1)} eks ${t.k.eksponering.toFixed(2)}`);
  }
  return ud.join('\n');
}
await åbn();
let kø = Promise.resolve();
http.createServer((q, s) => {
  let d = ''; q.on('data', (c) => { d += c; }); q.on('end', () => {
    kø = kø.then(async () => {
      const t = Date.now();
      try {
        if (q.url === '/igen') { await åbn(); s.end('åbnet igen\n'); return; }
        fejl = [];
        const r = await skyd(JSON.parse(d));
        s.end(`${r}\n${fejl.slice(0, 4).join('\n') || 'ingen fejl'} (${((Date.now() - t) / 1000).toFixed(0)} s)\n`);
      } catch (e) { s.end('FEJL ' + e.message + '\n' + fejl.slice(0, 4).join('\n') + '\n'); }
    });
  });
}).listen(+port, '127.0.0.1');
