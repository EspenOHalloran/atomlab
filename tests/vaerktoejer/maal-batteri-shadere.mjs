// Hvornår laves Batteriets shadere, når delen åbnes? Browseren efterligner en, der oversætter i baggrunden (langsom-oversaettelse.mjs, som Chrome
// på pc og tablet), og der tegnes med fuld grafik. Skriver antallet af programmer lavet, før batteriet kan ses og efter, og ventetiden på dem
// (hak: før og efter, at batteriet kan ses). UDEN=1: en browser, der ikke kan oversætte i baggrunden (så laves hver shader på hovedtråden).
// Brug: node tests/vaerktoejer/maal-batteri-shadere.mjs [ms pr. shader, 150]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { langsomOversættelse } from './langsom-oversaettelse.mjs';
const ms = Number(process.argv[2] ?? 150);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
for (const [navn, adresse] of [['nyt', ''], ['gammelt', '&batteri=gammel']]) {
  for (const tur of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await ctx.addInitScript((t) => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: t ? {} : { batteri: { taget: 1 } } })), tur);
    const p = await ctx.newPage();
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
    await p.addInitScript(langsomOversættelse, { linse: ms, andre: ms });
    if (process.env.UDEN) await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, g = P.getExtension, l = P.getSupportedExtensions; P.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? null : g.call(this, n); }; P.getSupportedExtensions = function () { return l.call(this).filter((n) => n !== 'KHR_parallel_shader_compile'); }; });
    await p.goto(`${ADRESSE}/?test&fuld${adresse}#menu`);
    await p.waitForTimeout(2500);
    await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const kendt = new Set(verden.renderer.info.programs.map((x) => x.id));
      const log = (window.maalt = { før: 0, efter: 0, synlig: null, billeder: 0, hakFør: [], hakEfter: [] });
      window.langsomHak.length = 0;
      const t0 = performance.now();
      const kig = () => {
        const set = window.atomlabTest?.batteri?.blender?.()?.synlig ?? (location.hash === '#batteri' && !!window.atomlabTest?.batteri);
        for (const x of verden.renderer.info.programs) if (!kendt.has(x.id)) { kendt.add(x.id); log[log.synlig === null ? 'før' : 'efter']++; }
        if (set) { log.synlig ??= Math.round(performance.now() - t0); log.billeder++; }
        requestAnimationFrame(kig);
      };
      const push = window.langsomHak.push;
      // (synlig læses i selve ventetiden, så også det første billede med batteriet tæller som efter)
      window.langsomHak.push = function (h) { (window.atomlabTest?.batteri && (window.atomlabTest.batteri.blender?.()?.synlig ?? true) && location.hash === '#batteri' ? log.hakEfter : log.hakFør).push(h.ms); return push.call(this, h); };
      requestAnimationFrame(kig);
      location.hash = '#batteri';
    });
    await p.waitForFunction(() => window.maalt.billeder > 25, null, { polling: 200 });
    console.log(navn, tur ? 'turen' : 'laboratoriet', JSON.stringify(await p.evaluate(() => window.maalt)));
    await ctx.close();
  }
}
await b.close();
