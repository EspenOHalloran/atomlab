// Kortene i grafikkortet (spor Måner, 11. december 2026): hvor længe de største kald til texImage2D/texSubImage2D
// varer, når man vælger Stå på månerne og rejser til Europa, Enceladus og Titan (i kredsløb), og hvad måleren (?maal)
// skriver under "kort i grafikkortet". Til før og efter (8k-kortene gav ryk på ca. 300 ms på en RTX 4060).
// Testbrowseren har intet grafikkort, så tiderne er langt over en rigtig maskines. Det, der kan bruges, er om et kort
// lægges ind i ét kald eller i strimler, og hvor langt det længste kald er i forhold til de andre.
// Kør: node tests/vaerktoejer/maal-kort-op.mjs [trin]   (trin: normal (standard), hoej eller tablet)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';

const [trin = 'normal'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
p.setDefaultTimeout(900000);
await p.addInitScript((t) => {
  localStorage.setItem('atomlabGrafik', t);
  window.kortKald = [];
  for (const C of [WebGL2RenderingContext, WebGLRenderingContext]) {
    for (const navn of ['texImage2D', 'texSubImage2D']) {
      const org = C.prototype[navn];
      C.prototype[navn] = function (...a) {
        const t0 = performance.now();
        const r = org.apply(this, a);
        const dt = performance.now() - t0;
        const kilde = a.find((x) => x && typeof x === 'object' && 'width' in x && !(x instanceof ArrayBuffer) && !ArrayBuffer.isView(x));
        const w = kilde?.width ?? (navn === 'texSubImage2D' ? a[4] : a[3]);
        const h = kilde?.height ?? (navn === 'texSubImage2D' ? a[5] : a[4]);
        const fil = kilde?.dataset?.fil ?? kilde?.src?.split('/').pop() ?? '';
        if (dt > 1) window.kortKald.push({ navn, w, h, fil, dt: +dt.toFixed(1), bitmap: kilde instanceof ImageBitmap, t: performance.now() });
        return r;
      };
    }
  }
}, trin);
await p.goto(`${ADRESSE}/?test&maal#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 900000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
await fm(() => { window.kortKald.length = 0; });
await fm(() => atomlabTest.solsystem.vælg('staamaaner'));
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.() && atomlabTest.solsystem.fænomen().klar());
const ud = {};
for (const måne of ['europa', 'enceladus', 'titan']) {
  if (måne !== 'europa') {
    await fm(() => { window.kortKald.length = 0; });
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar(); }, måne);
  }
  await p.waitForTimeout(1500);
  const kald = await fm(() => window.kortKald.slice());
  const store = [...kald].sort((a, b) => b.dt - a.dt).slice(0, 6);
  ud[måne] = { antal: kald.length, sum: +kald.reduce((s, k) => s + k.dt, 0).toFixed(0), længst: store };
  console.log(måne, JSON.stringify(ud[måne]));
}
const linjer = (await fm(() => atomlabMålerTest.tekst())).split('\n').filter((l) => /kort i grafikkortet/.test(l));
console.log('Måleren:\n' + linjer.slice(-12).join('\n'));
await b.close();
