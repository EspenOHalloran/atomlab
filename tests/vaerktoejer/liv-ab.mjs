// Sammenligner farten i to udgaver af Liv uden grafikkort, skiftevis i samme kørsel, så en travl maskine rammer dem ens. Løkken er stoppet, så kun
// den, der måles, tegner. Kun forholdet betyder noget.
// Brug: FOER=http://localhost:8766 node tests/vaerktoejer/liv-ab.mjs [tablet|pc] [trin …]      (FOER: main i en anden mappe, git worktree)
// ribosom er filmen om genet midt i ribosomet. plade-fuld er pladen fuld af bakterier. PLADE=gammel måler den gamle plade (?plade=gammel) mod den fra Blender.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [størrelse = 'tablet', ...valgt] = process.argv.slice(2);
const TRIN = valgt.length ? valgt : ['celle', 'kerne', 'kromosom', 'stige', 'atomer', 'ret', 'kopien', 'plade'];
const VALG = størrelse === 'pc' ? { viewport: { width: 1440, height: 810 } } : { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 };
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const sider = [];
for (const adresse of [process.env.FOER ?? 'http://localhost:8766', ADRESSE]) {
  const ctx = await b.newContext(VALG);
  await ctx.addInitScript(() => {
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { opskriften: { taget: 1 } } }));
    let frø = 7;
    Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL, tallene gælder ikke:', m.text().slice(0, 300)); }); // (en shader, der ikke kan oversættes, er hurtig: den tegner intet)
  await p.goto(`${adresse}/?test${process.env.PLADE && adresse !== ADRESSE ? `&plade=${process.env.PLADE}` : ""}#liv`);
  await p.waitForFunction(() => globalThis.atomlabTest?.liv?.aktiv() && atomlabTest.liv.celleKlar(), null, { polling: 200 });
  await p.evaluate(async () => {
    window.V = (await import('/js/scene3d.js')).verden;
    V.renderer.setAnimationLoop(null);
    await (await import('/js/stjernehimmel.js')).hentMælkevej();
    window.skridt = (n) => { for (let i = 0; i < n; i++) { for (const f of V.opdateringer) f(0.05, 1); if (V.målAfstand != null) { V.kamera.position.sub(V.styring.target).setLength(V.målAfstand).add(V.styring.target); V.målAfstand = null; } } };
    window.stil = (t) => { const L = atomlabTest.liv; if (t === 'ret') L.proteinStart('ret'); else if (t === 'ribosom' || t === 'protein') L.proteinStart('genet'); else if (t === 'kopien') { L.proteinStop(); L.gåTil('stige'); L.kopiLab(); } else if (t.startsWith('plade')) L.pladeLab(); else L.gåTil(t); skridt(70); };
    window.tid = (hel, n = 8) => {
      const gl = V.renderer.getContext(), px = new Uint8Array(4);
      const t0 = performance.now();
      for (let i = 0; i < n; i++) { if (hel) V.komponist.render(0.016); else V.renderer.render(V.scene, V.kamera); V.renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      return (performance.now() - t0) / n;
    };
  });
  sider.push(p);
}
const midt = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const trin of TRIN) {
  const tal = [[[], []], [[], []]]; // [udgave][scenen, hele billedet]
  for (const p of sider) {
    await p.evaluate((t) => stil(t), trin);
    if (trin.startsWith('plade')) await p.waitForFunction(() => atomlabTest.liv.plade?.()?.klar ?? true, null, { polling: 200 }); // (pladen fra Blender er hentet)
    if (trin === 'protein') await p.evaluate(() => { const L = atomlabTest.liv; for (let i = 0; i < 400 && L.tilstandProtein() !== 'færdig'; i++) L.proteinSpol(0.5); L.proteinSpol(6); });
    if (trin === 'ribosom') { // (modellen er hentet, og der er to budbringere og 13 aminosyrer)
      await p.waitForFunction(() => (atomlabTest.liv.ribosom?.() ?? 'blender') === 'blender', null, { polling: 200 });
      await p.evaluate(() => { const L = atomlabTest.liv; for (let i = 0; i < 400 && L.tilstandProtein() !== 'oversæt'; i++) L.proteinSpol(0.5); L.proteinSpol(19.3); });
    }
    if (trin === 'plade-fuld') { // (fuld af bakterier)
      const q = await p.evaluate(() => { skridt(30); V.renderer.render(V.scene, V.kamera); return atomlabTest.liv.pladePunkt(5, 30); });
      await p.mouse.click(q.x, q.y);
      await p.evaluate(() => atomlabTest.liv.fejlenSpol(40));
    }
    await p.evaluate(() => { skridt(30); tid(true, 2); tid(false, 2); });
  }
  for (let r = 0; r < 5; r++) for (let u = 0; u < 2; u++) for (const hel of [0, 1]) tal[u][hel].push(await sider[u].evaluate((h) => tid(Boolean(h), 3), hel));
  const [f, n] = tal.map((x) => x.map(midt));
  const pct = (i) => `${f[i].toFixed(0)} → ${n[i].toFixed(0)} ms (${n[i] >= f[i] ? '+' : ''}${Math.round((n[i] / f[i] - 1) * 100)} %)`;
  console.log(`${størrelse} ${trin.padEnd(9)} hele billedet ${pct(1)}, kun scenen ${pct(0)}`);
}
await b.close();
