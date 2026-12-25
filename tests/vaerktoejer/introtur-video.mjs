// Optager én af introturens scener billede for billede med fast fart (uden lyd, tekster og overgange), så lyden kan prøves til billederne.
// Brug: node tests/vaerktoejer/introtur-video.mjs <scene-id> <mappe> [billeder pr. sekund] [bredde] [ekstra sekunder] (hele turen, HEL)
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [id, ud, fps = '12', bred = '854', mere = '0'] = process.argv.slice(2);
mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const page = await (await b.newContext({ viewport: { width: +bred, height: Math.round((+bred * 9) / 16 / 2) * 2 } })).newPage();
await page.goto(`${ADRESSE}/?test#introtur`);
await page.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await page.evaluate(async (scene) => {
  const { HEL } = await import('/js/data/introtur.js');
  atomlabTest.introtur.begynd(HEL.findIndex((x) => x.id === scene));
}, id);
await page.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører', null, { timeout: 90000, polling: 30 });
const { sek, vist, tid } = await page.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const { HEL } = await import('/js/data/introtur.js');
  verden.renderer.setAnimationLoop(null); // herfra tegnes kun de billeder, der gemmes
  window.optag = { verden, tid: performance.now() / 1000 };
  const { id: vist, tid } = atomlabTest.introtur.tilstand();
  return { vist, tid, sek: HEL.find((x) => x.id === vist).sek };
});
if (vist !== id) { console.log(`FEJL: ${vist} vises i stedet for ${id}`); process.exit(1); }
const n = Math.round((sek + +mere) * +fps);
const t0 = Date.now();
console.log(`${id}: det første billede er ${(tid + 1 / +fps).toFixed(3)} s inde i scenen (så langt skal lyden flyttes)`);
for (let i = 0; i < n; i++) {
  const data = await page.evaluate((dt) => {
    const { verden } = optag;
    // (små trin, så partikler og fald regnes som på en rigtig skærm)
    const trin = Math.ceil(dt * 30);
    for (let k = 0; k < trin; k++) { optag.tid += dt / trin; for (const f of [...verden.opdateringer]) f(dt / trin, optag.tid); }
    verden.styring.update();
    verden.komponist.render(dt);
    return verden.renderer.domElement.toDataURL('image/jpeg', 0.9).slice(23);
  }, 1 / +fps);
  writeFileSync(`${ud}/${id}-${String(i).padStart(4, '0')}.jpg`, Buffer.from(data, 'base64'));
}
console.log(id, n, 'billeder', Math.round((Date.now() - t0) / 1000), 's');
await b.close();
