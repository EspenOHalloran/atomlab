// Bordet i Strøm og magneter før (?bord=gammel) og efter Blender fra præcis de samme vinkler, sat ved siden af hinanden i ét billede.
// Brug: node tests/vaerktoejer/bord-sammenlign.mjs [pc|tablet] [helt taet batteri afbryder elmagnet]   (tests/billeder/bord, JPG)
// Panelerne er skjult, så kun 3D-billedet sammenlignes. TAL=1 skriver også tegnekald, trekanter og hukommelse for hver.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('bord');
// Tab A11: 1340 × 800 på langs (skarphed 1,5 i trinnet Basis)
const STØRRELSER = { pc: { viewport: { width: 1440, height: 900 } }, tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } };
// Kameraets sted: midten, vinklen rundt (om) og op, og afstanden (cm)
const VINKLER = {
  helt: [[0, 1.6, 2.2], 0.05, 0.62, 27],
  taet: [[0.3, 0.9, -0.6], 0.25, 0.60, 11],
  batteri: [[-2.6, 0.9, 4.0], -0.35, 0.50, 10.5],
  afbryder: [[4.4, 1.0, 3.6], 0.35, 0.55, 10.5],
  elmagnet: [[0, 5.2, 1.0], 0.12, 0.42, 30],
};
const [størrelse = 'pc', ...valgt] = process.argv.slice(2);
const navne = valgt.length ? valgt : Object.keys(VINKLER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const steder = [[], []];
async function tag(blender) {
  const p = await (await b.newContext(STØRRELSER[størrelse])).newPage();
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  let bytes = 0;
  p.on('response', async (s) => { if (/\/billeder\/strom\//.test(s.url())) bytes += Number(s.headers()['content-length'] ?? 0); });
  await p.goto(`${ADRESSE}/?test${blender ? '' : '&bord=gammel'}#strom`);
  await p.waitForFunction((bl) => globalThis.atomlabTest?.strom?.synlig?.() && (!bl || atomlabTest.strom.blender()), blender, { timeout: 60000, polling: 100 });
  await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }' });
  await p.evaluate(async () => { window.fokusKører = (await import('/js/scene3d.js')).fokusKører; });
  const billeder = [];
  for (const navn of navne) {
    // Bordets egen indgang skal være færdig med at flytte kameraet. Kameraets sted sammenlignes også til sidst
    await p.waitForFunction(() => !window.fokusKører(), null, { timeout: 60000, polling: 100 });
    await p.evaluate(async ([[mål, om, op, d], tændt, elmagnet]) => {
      const { verden } = await import('/js/scene3d.js');
      const l = atomlabTest.strom;
      l.vælg(elmagnet ? 'elmagnet' : 'bord');
      l.spol(1);
      l.tænd(tændt);
      l.spol(6);
      verden.styring.enabled = verden.styring.autoRotate = verden.styring.enableDamping = false; // (ellers drejer resten af et sving kameraet lidt)
      verden.styring.update();
      Object.assign(verden.styring, { minDistance: 1, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0, maxPolarAngle: 3 });
      verden.kamera.clearViewOffset();
      verden.målAfstand = null;
      verden.styring.target.set(...mål);
      verden.kamera.position.set(mål[0] - Math.sin(om) * Math.cos(op) * d, mål[1] + Math.sin(op) * d, mål[2] + Math.cos(om) * Math.cos(op) * d);
    }, [VINKLER[navn], navn !== 'afbryder', navn === 'elmagnet']);
    await p.waitForTimeout(1200);
    steder[blender ? 1 : 0].push(await p.evaluate(async () => {
      const { kamera } = (await import('/js/scene3d.js')).verden;
      return [...kamera.matrixWorld.elements, ...kamera.projectionMatrix.elements].map((x) => x.toFixed(2)).join();
    }));
    billeder.push(await p.screenshot({ type: 'png' }));
  }
  if (process.env.TAL) {
    console.log(blender ? 'Blender' : 'Gammelt', JSON.stringify(await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const { renderer: r, scene, kamera } = verden;
      r.info.autoReset = false;
      r.info.reset();
      r.render(scene, kamera);
      const { calls, triangles } = r.info.render;
      r.info.autoReset = true;
      // Teksturerne på bordet: bredde × højde × 4 byte og de formindskede udgaver
      const set = new Set();
      let mb = 0, geo = 0;
      const seteGeo = new Set();
      const tæl = (t) => {
        if (!t?.isTexture || !t.image || set.has(t)) return;
        set.add(t);
        mb += (t.image.width * t.image.height * (t.type === 1016 ? 8 : 4) * (t.generateMipmaps ? 1.333 : 1)) / 1e6; // (1016: 16 bit pr. farve)
      };
      const bord = scene.children.find((o) => o.visible && o.getObjectByName?.('bord'));
      bord.traverse((o) => {
        if (o.geometry && !seteGeo.has(o.geometry)) {
          seteGeo.add(o.geometry);
          for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) if (a) geo += (a.array ?? a.data.array).byteLength;
        }
        for (const m of [o.material].flat()) if (m) for (const t of Object.values(m)) tæl(t);
      });
      // Bordet fra Blender har også billeder i shaderen og det spejlede rum
      for (const t of atomlabTest.strom.blender()?.teksturer() ?? []) tæl(t);
      return { tegnekald: calls, trekanter: triangles, teksturerIAlt: r.info.memory.textures, formerIAlt: r.info.memory.geometries, bordetsTeksturerMB: +mb.toFixed(1), bordetsFormerMB: +(geo / 1e6).toFixed(2), shadere: r.info.programs.length };
    })), `hentet: ${(bytes / 1e6).toFixed(2)} MB`);
  }
  await p.close();
  return billeder;
}
// FOER=<mappe>: Det gamle bord gemmes der og tages kun én gang (det ændrer sig ikke, mens Blender-bordet rettes)
const gemt = (navn) => process.env.FOER && `${process.env.FOER}/foer-${størrelse}-${navn}.png`;
const harFør = process.env.FOER && navne.every((n) => existsSync(gemt(n)));
if (harFør) steder[0] = navne.map((n) => readFileSync(`${gemt(n)}.txt`, 'utf8'));
const før = harFør ? navne.map((n) => readFileSync(gemt(n))) : await tag(false);
if (process.env.FOER && !harFør) navne.forEach((n, i) => { writeFileSync(gemt(n), før[i]); writeFileSync(`${gemt(n)}.txt`, steder[0][i]); });
const efter = await tag(true);
navne.forEach((n, i) => { if (steder[0][i] !== steder[1][i]) console.log(`FEJL: ${n} er ikke taget fra den samme vinkel\n  ${steder[0][i]}\n  ${steder[1][i]}`); });
const p = await b.newPage({ viewport: { width: 1920, height: 1000 } });
const { width: w, height: h } = STØRRELSER[størrelse].viewport;
for (const [i, navn] of navne.entries()) {
  const img = (d) => `<img style="width:958px;display:block" src="data:image/png;base64,${d.toString('base64')}">`;
  const s = (t, d) => `<div style="position:relative">${img(d)}<b style="position:absolute;left:14px;top:12px;font:600 22px Inter,sans-serif;color:#fff;background:#0009;padding:5px 12px;border-radius:8px">${t}</b></div>`;
  await p.setViewportSize({ width: 1920, height: Math.round((958 * h) / w) });
  await p.setContent(`<body style="margin:0;background:#445;display:flex;gap:4px">${s('Gammelt', før[i])}${s('Blender', efter[i])}`);
  await p.screenshot({ path: `${UD}/${størrelse}-${navn}.jpg`, type: 'jpeg', quality: 88 });
  console.log(`${UD}/${størrelse}-${navn}.jpg`);
}
await b.close();
