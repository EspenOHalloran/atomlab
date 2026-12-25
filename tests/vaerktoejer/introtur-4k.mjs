// Introturens scener i 3840 × 2160 med Høj, også uden grafikkort: Scenen bygges i et lille vindue (ellers springes den over efter 30 s), og så gøres vinduet stort.
// Brug: node tests/vaerktoejer/introtur-4k.mjs <scene-id> <tidspunkter, fx 2,9,15>   (ca. 25 s pr. billede, højst to ad gangen)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [id, tider] = process.argv.slice(2), ud = billedmappe('introtur-4k');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, deviceScaleFactor: 2 })).newPage();
const fejl = []; p.on('pageerror', (e) => fejl.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await p.goto(`${ADRESSE}/?test#introtur`);
await p.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await p.evaluate(async (id) => { document.querySelector('.intro-start [data-trin="hoej"]').click(); const { LISTER } = await import('/js/data/introtur.js'); atomlabTest.introtur.begynd(LISTER.hel.findIndex((s) => s.id === id)); }, id);
await p.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører', null, { timeout: 90000, polling: 50 });
await p.evaluate(() => atomlabTest.introtur.pause(true));
await p.setViewportSize({ width: 1920, height: 1080 });
for (const t of tider.split(',').map(Number)) {
  const s = await p.evaluate(async (t) => {
    const { verden } = await import('/js/scene3d.js'), i = atomlabTest.introtur;
    i.pause(false); i.tilTid(t); i.pause(true);
    for (let n = 0; n < 3; n++) await new Promise((r) => requestAnimationFrame(r));
    document.querySelector('.intro-knapper').style.visibility = 'hidden';
    return [i.tilstand().id, i.tilstand().tid.toFixed(1), verden.renderer.domElement.width, verden.renderer.domElement.height];
  }, t);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${ud}/${id}-${t}.jpg`, type: 'jpeg', quality: 90, timeout: 240000 });
  console.log(id, t, s.join(' '));
}
console.log(id, 'fejl:', fejl.length ? fejl.slice(0, 3) : 'ingen');
await b.close();
