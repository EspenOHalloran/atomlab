// Måler cellen i Liv uden grafikkort: tid pr. billede, trekanter og tegnekald (docs/review-liv.md). Kun forholdet mellem tallene betyder noget.
// TRIN="kerne stige protein plade" måler de skærme i stedet for cellen (og ADRESSE=… en anden udgave, fx main i en anden mappe).
// Brug: node tests/vaerktoejer/liv-tid.mjs [tablet|pc|telefon] [adresse-del …]      fx "celle=gammel" "" (én fane ad gangen, hver måles RUNDER gange)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const STØRRELSER = {
  pc: { viewport: { width: 1440, height: 810 } },
  tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
};
const RUNDER = Number(process.env.RUNDER ?? 3);
const [størrelse = 'tablet', ...valgt] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const TRIN = process.env.TRIN?.split(' ') ?? ['celle'];
for (const trin of TRIN) for (const del of valgt.length ? valgt : TRIN[0] === 'celle' ? ['celle=gammel', ''] : ['']) {
  const ctx = await b.newContext(STØRRELSER[størrelse]);
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { opskriften: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto(`${ADRESSE}/?test${del ? `&${del}` : ''}#liv`);
  // Cellen er fremme og åbnet, og kameraet står stille
  await p.waitForFunction(() => { const L = globalThis.atomlabTest?.liv; const c = L?.aktiv() && L.celle(); return L?.aktiv() && L.stille() && L.celleKlar() && (!c?.på || c.åbnet >= 1); }, null, { polling: 300 });
  if (trin !== 'celle') {
    await p.evaluate((t) => { const L = atomlabTest.liv; if (t === 'protein') L.proteinStart('ret'); else if (t === 'kopien') L.kopiLab(); else if (t === 'plade') L.pladeLab(); else L.gåTil(t); }, trin);
    await p.waitForTimeout(1500);
    await p.waitForFunction(() => atomlabTest.liv.stille(), null, { polling: 300 });
  }
  await p.waitForTimeout(2500);
  const tal = await p.evaluate(async (runder) => {
    const { verden } = await import('/js/scene3d.js');
    const r = verden.renderer, tider = [];
    for (let k = 0; k < runder; k++) {
      const t0 = await new Promise(requestAnimationFrame);
      let t = t0, n = 0;
      while (t - t0 < 4000) { t = await new Promise(requestAnimationFrame); n++; }
      tider.push(Math.round((t - t0) / n));
    }
    // Trekanter og tegnekald i ét billede af scenen (uden gløden)
    r.info.autoReset = false;
    r.info.reset();
    r.setRenderTarget(null);
    r.render(verden.scene, verden.kamera);
    const { triangles, calls } = r.info.render;
    r.info.autoReset = true;
    // Scenen alene (uden gløden): det, cellen selv koster
    const gl = r.getContext(), px = new Uint8Array(4), alene = [];
    for (let k = 0; k < runder; k++) {
      const t0 = performance.now();
      for (let i = 0; i < 12; i++) { r.render(verden.scene, verden.kamera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      alene.push(Math.round((performance.now() - t0) / 12));
    }
    return { alene, tider, triangles, calls, programmer: r.info.programs.length, teksturer: r.info.memory.textures };
  }, RUNDER);
  console.log(`${størrelse} ${trin} ${(del || '(standard)').padEnd(14)} ${tal.tider.join(' / ')} ms pr. billede (scenen alene ${tal.alene.join(' / ')}), ${tal.triangles} trekanter, ${tal.calls} kald, ${tal.programmer} shadere, ${tal.teksturer} teksturer`);
  await ctx.close();
}
await b.close();
