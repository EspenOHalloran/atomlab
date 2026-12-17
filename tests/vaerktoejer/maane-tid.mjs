// Hvad koster et billede i Stå på månerne? (Måner L5, drejebogens afsnit 11, bygget som staa-tid.mjs.) Står på hver
// måne med fuld grafik i testbrowseren og tegner billederne herfra (billedløkken stoppes), så tiden for et helt billede
// kan måles (opdateringerne og tegningen, med gl.readPixels, så grafikken er færdig): nogle blik, næsten uden pixel (kun
// nettet), med hver del slået fra (de samme som kontakterne i måleren med ?maal) og skyggernes runde, når Solen flytter
// sig. Testbrowseren tegner uden grafikkort (SwiftShader), så tallene kan kun sammenlignes indbyrdes (hvad koster mest?),
// ikke med billeder i sekundet på Tab A11 eller Iris Xe. Det gør målepakken i docs/ikke-afproevet.md.
// Brug: node tests/vaerktoejer/maane-tid.mjs [tablet|pc] [europa,enceladus,titan]   (serveren startes ikke her)
// tablet: 1280×800 med fingre (grafiktrinnet Tablet som Tab A11). pc: 1280×800 med mus og Normal (som Iris Xe).
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';

const ENHED = process.argv[2] ?? 'tablet';
const MÅNER = (process.argv[3] ?? 'europa,enceladus,titan').split(',');
const ENHEDER = {
  tablet: { viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 },
  pc: { viewport: { width: 1280, height: 800 } },
};
const TRIN = { tablet: 'tablet', pc: 'normal' };
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const t0 = Date.now();

for (const måne of MÅNER) {
  const ctx = await b.newContext(ENHEDER[ENHED]);
  await ctx.addInitScript((t) => { try { localStorage.setItem('atomlabGrafik', t); } catch { /* */ } }, TRIN[ENHED]);
  const p = await ctx.newPage();
  const fejl = [];
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') fejl.push('console: ' + m.text()); });
  const vent = (f, a) => p.waitForFunction(f, a, { timeout: 600000, polling: 250 });
  const fm = (f, a) => p.evaluate(f, a);
  await p.goto(`${ADRESSE}/?test#solsystem`);
  await vent(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  await fm(() => atomlabTest.solsystem.vælg('staamaaner'));
  await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
  await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar() && f.vist(); }, måne);
  }
  await fm(() => atomlabTest.solsystem.fænomen().land1());
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
  await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l && l.skygger === 1 && !l.regner; });
  await p.waitForTimeout(3000);

  // Billederne tegnes herfra: som billedløkken i js/scene3d.js (opdateringerne, styringen og tegningen) med dt = 1/60
  await fm(async () => {
    const { verden } = await import('/js/scene3d.js');
    const { grafiktrin } = await import('/js/grafiktrin.js');
    const r = verden.renderer, gl = r.getContext(), px = new Uint8Array(4);
    let tid = 1000;
    r.setAnimationLoop(null);
    r.info.autoReset = false; // (kald og trekanter for hele billedet, også skyggekortene og gløden)
    const billede = (dt = 1 / 60) => {
      tid += dt;
      r.info.reset();
      for (const f of verden.opdateringer) f(dt, tid);
      verden.styring.update(dt);
      verden.komponist.render(dt);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    };
    const sætPr = (x) => { r.setPixelRatio(x); verden.komponist.setPixelRatio(x); r.setSize(innerWidth, innerHeight); verden.komponist.setSize(innerWidth, innerHeight); };
    globalThis.maaneTid = {
      billede, sætPr, trin: grafiktrin(), pr: () => r.getPixelRatio(), lærred: () => `${r.domElement.width}×${r.domElement.height}`,
      // n billeder for at falde til ro (LOD, blokkenes kort), så medianen af m billeder (ms)
      mål(n = 6, m = 5) {
        for (let i = 0; i < n; i++) billede();
        const tider = [];
        for (let i = 0; i < m; i++) { const t = performance.now(); billede(); tider.push(performance.now() - t); }
        tider.sort((a, b) => a - b);
        return { ms: tider[Math.floor(m / 2)], min: tider[0], kald: r.info.render.calls, trekanter: r.info.render.triangles };
      },
    };
  });
  const start = await fm(() => atomlabTest.solsystem.fænomen().kamera());
  const info = await fm(() => ({ land: atomlabTest.solsystem.fænomen().land(), fontæner: atomlabTest.solsystem.fænomen().fontæner(), trin: maaneTid.trin, lærred: maaneTid.lærred(), pr: maaneTid.pr() }));
  console.log(`\n=== ${måne.toUpperCase()} (${ENHED}, grafiktrinnet ${info.trin}, lærred ${info.lærred}, pixelRatio ${info.pr}) ===`);
  console.log(`Nettet: ${JSON.stringify(info.land.net?.[0] ?? info.land.net)}, blokke: ${info.land.blokke?.antal ?? '-'} (${info.land.blokke?.trekanter ?? '-'} trekanter), skyggekort: ${info.land.skygger}${info.fontæner ? `, fontænernes korn: ${info.fontæner.korn} og sne: ${info.fontæner.sne}` : ''}`);
  const linje = (navn, r, grund) => console.log(`${navn.padEnd(40)} ${r.ms.toFixed(0).padStart(6)} ms  (min ${r.min.toFixed(0)}, ${r.kald} kald, ${(r.trekanter / 1000).toFixed(0)}k trekanter)${grund ? `  ${grund}` : ''}`);
  const kig = async (kompas, vinkel) => fm(([k, v]) => atomlabTest.solsystem.fænomen().kig(k, v, 1), [kompas, vinkel]);
  const mål = () => fm(() => maaneTid.mål());

  // 1. Blikket: ankomsten, ned mod jorden og op mod himlen
  const grund = await mål();
  linje(`Ankomsten (${start.kompas.toFixed(0)}°, ${start.vinkel.toFixed(0)}°)`, grund);
  await kig(start.kompas, -40); linje('Ned mod jorden (−40°)', await mål());
  await kig(start.kompas, 25); linje('Op mod himlen (+25°)', await mål());
  await kig(start.kompas, start.vinkel);
  // 2. Pixlerne: næsten uden pixel er det kun nettet og det, der ikke afhænger af skærmen
  const pr = await fm(() => maaneTid.pr());
  await fm(() => maaneTid.sætPr(0.1)); linje('  pixelRatio 0,1 (næsten kun nettet)', await mål());
  await fm((x) => maaneTid.sætPr(x), pr);

  // 3. Delene, én ad gangen fra (de samme som kontakterne i måleren), og så alle på én gang
  const dele = [['nær', 'Detaljerne tæt på']];
  if (info.land.blokke?.antal) dele.push(['blokke', måne === 'titan' ? 'Sten i 3D' : 'Blokke i 3D']);
  if (måne !== 'titan') dele.push(['skygger', 'Skygger'], ['planet', måne === 'europa' ? 'Jupiter på himlen' : 'Saturn på himlen']);
  if (måne === 'enceladus') dele.push(['fontæner', 'Fontæner og sne']);
  const tilsidst = [];
  for (const [del, navn] of dele) {
    await fm((d) => atomlabTest.solsystem.fænomen().målDel(d, false), del);
    const r = await mål();
    linje(`  uden "${navn}"`, r, `sparer ${(grund.ms - r.ms).toFixed(0)} ms (${(100 * (grund.ms - r.ms) / grund.ms).toFixed(0)} %)`);
    await fm((d) => atomlabTest.solsystem.fænomen().målDel(d, true), del);
    tilsidst.push(del);
  }
  for (const d of tilsidst) await fm((d) => atomlabTest.solsystem.fænomen().målDel(d, false), d);
  const alle = await mål();
  linje('  uden alle delene ovenfor', alle, `sparer ${(grund.ms - alle.ms).toFixed(0)} ms (${(100 * (grund.ms - alle.ms) / grund.ms).toFixed(0)} %)`);
  for (const d of tilsidst) await fm((d) => atomlabTest.solsystem.fænomen().målDel(d, true), d);
  await mål();

  // 4. Titan: nede ved søen (spejlingen af kysten, kun med Normal og Høj)
  if (måne === 'titan') {
    await fm(() => atomlabTest.solsystem.fænomen().tilStrand());
    await p.waitForTimeout(300);
    // (billedløkken står stille: flyvningen gøres færdig, og der tegnes, til man står)
    for (let i = 0; i < 400 && !(await fm(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); maaneTid.billede(); return f.stillet(); })); i++);
    const ved = await mål();
    linje('Ved søen (stranden)', ved);
    const spejl = (await fm(() => atomlabTest.solsystem.fænomen().land())).spejl;
    if (spejl) {
      await fm(() => atomlabTest.solsystem.fænomen().målDel('spejl', false));
      const r = await mål();
      linje('  uden "Spejling af kysten"', r, `sparer ${(ved.ms - r.ms).toFixed(0)} ms (${(100 * (ved.ms - r.ms) / ved.ms).toFixed(0)} %)`);
      await fm(() => atomlabTest.solsystem.fænomen().målDel('spejl', true));
    } else console.log('  (ingen spejling af kysten på dette grafiktrin)');
  }

  // 5. Skyggekortene, mens Solen flytter sig (som ▶): en runde efter et skridt på 0,3 time, billede for billede
  if (måne !== 'titan') {
    const ud = await fm(() => {
      const f = atomlabTest.solsystem.fænomen();
      const t = f.land().klokke;
      f.klokke(t + 0.3);
      const tider = [];
      do { const t1 = performance.now(); maaneTid.billede(); tider.push(performance.now() - t1); } while (f.land().regner && tider.length < 120);
      const roligt = [];
      for (let i = 0; i < 5; i++) { const t1 = performance.now(); maaneTid.billede(); roligt.push(performance.now() - t1); }
      return { færdig: !f.land().regner, n: tider.length, sum: tider.reduce((a, b) => a + b, 0), maks: Math.max(...tider), tider: tider.map((x) => x.toFixed(0)).join(' '), roligt: roligt.map((x) => x.toFixed(0)).join(' '), grove: f.land().groveSkygger };
    });
    console.log(`Skyggernes runde efter 0,3 time: ${ud.n} billeder${ud.færdig ? '' : ' (ikke færdig endnu)'}, ${ud.sum.toFixed(0)} ms i alt, højst ${ud.maks.toFixed(0)} ms i ét${ud.grove ? ' (grove)' : ''}`);
    console.log(`  pr. billede: ${ud.tider}`);
    console.log(`  bagefter: ${ud.roligt} ms`);
  }
  console.log(fejl.slice(0, 10).join('\n') || 'ingen fejl i konsollen');
  await ctx.close();
}
console.log(`\n(${((Date.now() - t0) / 1000).toFixed(0)} s i alt)`);
await b.close();
