// Kvantecomputeren fra Blender alene i browseren (js/kvante/maskine.js): hele maskinen, midt i den og chippen, fra de samme vinkler som skitsen
// (docs/blender-proeve/kvantecomputer-skitse.jpg), og tallene for tegningen. Brug: node tests/vaerktoejer/kvante-maskine.mjs [pc|tablet]
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('kvante-maskine');
const enhed = process.argv[2] ?? 'pc';
const touch = enhed !== 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width: 900, height: 1100 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
const p = await c.newPage();
p.setDefaultTimeout(60000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
await p.goto(`${ADRESSE}/?test&forloeb=kuglen#kvante`);
await p.waitForFunction(() => atomlabTest.kvante?.kugle?.synlig(), null, { polling: 100 });
const svar = await p.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const { hentMaskine, SKALA } = await import('/js/kvante/maskine.js');
  const THREE = await import('three');
  verden.renderer.setAnimationLoop(null);
  const m = await hentMaskine();
  for (const o of verden.scene.children) if (o.isGroup) o.visible = false;
  verden.scene.add(m.gruppe);
  const k = verden.kamera;
  k.clearViewOffset();
  const ud = {};
  for (const [navn, fra, til, fov] of [['hele', [5.2, -1.3, 17.6], [0, -4.2, 0], 40], ['midt', [3.4, -4.0, 7.4], [0, -5.75, 0], 36], ['chip', [0.65, -8.85, 2.5], [0, -8.98, 0], 34]]) {
    k.fov = fov;
    k.aspect = innerWidth / innerHeight;
    k.updateProjectionMatrix();
    k.position.set(...fra).multiplyScalar(SKALA);
    k.lookAt(new THREE.Vector3(...til).multiplyScalar(SKALA));
    k.updateMatrixWorld();
    verden.renderer.info.autoReset = false;
    verden.renderer.info.reset();
    verden.renderer.render(verden.scene, k);
    const { calls, triangles } = verden.renderer.info.render;
    verden.renderer.info.autoReset = true;
    verden.komponist.render();
    ud[navn] = { billede: verden.renderer.domElement.toDataURL('image/png'), calls, triangles };
  }
  return ud;
});
for (const [navn, v] of Object.entries(svar)) {
  writeFileSync(`${UD}/${enhed}-${navn}.png`, Buffer.from(v.billede.split(',')[1], 'base64'));
  console.log(enhed, navn, v.calls, 'tegnekald', v.triangles, 'trekanter');
}
console.log(UD);
await b.close();
