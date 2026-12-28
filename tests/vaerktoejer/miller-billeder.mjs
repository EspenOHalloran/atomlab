// Millers opstilling (scenen "Forsøget" i Begyndelsen) med PR 1's enkle holder (det, alle får) og med bordet, stativet og apparaterne fra Blender
// (det enkle er ?miller=gammel), ved siden af hinanden fra præcis samme vinkel.
// Brug: node tests/vaerktoejer/miller-billeder.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/miller, JPG)
// KUN=gammel eller KUN=blender tager kun den ene. SCENE=1: kun 3D-billedet uden panelerne. SKARP=2: dobbelt så skarpt.
// TAL=1 skriver tegnekald, trekanter, det, der er hentet, og lysstyrken (0-255) i punkterne. TID=1 (sammen med TAL=1): også tiden pr. billede.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('miller');
const [enhed = 'pc', ...valgte] = process.argv.slice(2);
const MÅL = { pc: [1440, 900], tablet: [1024, 768], 'tablet-hoej': [768, 1024], telefon: [892, 412], 'telefon-hoej': [390, 844] }[enhed];
const touch = enhed !== 'pc';
// gør(l) stiller scenen op (l er atomlabTest.begyndelsen), og så spoles der s sekunder. kamera: [plads, mål] i cm (som i js/liv/opstilling.js).
// punkter: steder i cm, hvor lysstyrken måles med TAL=1
const PUNKTER = { bord: [4, -43, 8], bordH: [15, -43, 5], kolbe: [6, -5, 0], hav: [-18, -34, 4.8], bøjning: [-7, -37.5, 0.8], køler: [0, -20, 2] };
const tænd = (l) => { if (!l.opstilling().varme) document.getElementById('begVarme').click(); if (!l.opstilling().gnist) document.getElementById('begGnist').click(); };
const SCENER = {
  start: { gør: () => {}, s: 0.5, punkter: PUNKTER },
  igang: { gør: tænd, s: 16, gnist: true, punkter: PUNKTER },
  uge: { gør: (l, t) => { t(l); document.getElementById('begUge').click(); }, s: 13, punkter: PUNKTER },
  varme: { gør: tænd, s: 12, kamera: [[-10, -26, 34], [-16, -35, 0]] },
  oppe: { gør: tænd, s: 12, gnist: true, kamera: [[6, 14, 36], [0, 5, 0]] },
  koeler: { gør: tænd, s: 12, kamera: [[8, -16, 34], [1, -24, 0]] },
  hane: { gør: () => {}, s: 0.5, kamera: [[-26, -2, 24], [-21, -8, 0]] },
  spole: { gør: tænd, s: 12, gnist: true, kamera: [[22, -24, 40], [10, -33, -2]] },
  side: { gør: tænd, s: 12, gnist: true, kamera: [[44, 8, 62], [-7, -14, 0]] },
};
const navne = valgte.length ? valgte : ['start', 'igang'];
const sider = process.env.KUN === 'gammel' ? [false] : process.env.KUN === 'blender' ? [true] : [false, true];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });

async function tag(blender) {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await ctx.addInitScript(() => {
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { begyndelsen: { taget: 1 } } }));
    let frø = 7;
    Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
    const ur = window.setTimeout;
    window.setTimeout = (f, ms, ...r) => ur(f, ms === 6000 ? 60000 : ms, ...r); // (modellen får et minut: testmaskinen er langsom)
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  let bytes = 0;
  p.on('response', (r) => { if (/billeder\/(strom|miller)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)); });
  await p.goto(`${ADRESSE}/?test${blender ? '' : '&miller=gammel'}#begyndelsen`);
  await p.waitForFunction(() => window.atomlabTest?.begyndelsen?.vist?.() === 'opstilling', null, { polling: 100 });
  if (blender) await p.waitForFunction(() => atomlabTest.begyndelsen.opstilling().blender?.på, null, { polling: 200 });
  if (process.env.SCENE) await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }' });
  await p.waitForTimeout(2500); // (kameraet er færdigt med at zoome)
  const ud = {};
  for (const navn of navne) {
    const V = SCENER[navn];
    const px = await p.evaluate(async ([gør, tænd, V]) => {
      const { verden } = await import('/js/scene3d.js');
      const THREE = await import('three');
      const l = atomlabTest.begyndelsen;
      const { styring: s, kamera: k, renderer } = verden;
      const t = (0, eval)(`(${tænd})`);
      l.vælgScene('opstilling');
      await new Promise((f) => setTimeout(f, 1200));
      if (!window.stoppet) { window.stoppet = true; const o = [...verden.opdateringer]; window.fast = o; }
      (0, eval)(`(${gør})`)(l, t);
      l.spol(V.s);
      if (V.gnist) for (let i = 0; i < 60 && l.opstilling().lysstyrke < 0.8; i++) l.spol(0.05);
      verden.opdateringer.clear(); // (tiden står stille, så de to billeder kan sammenlignes)
      const cm = (q) => l.sted(...q);
      if (V.kamera) {
        s.enabled = false;
        Object.assign(s, { minDistance: 0.1, maxDistance: 100, minPolarAngle: 0, maxPolarAngle: 3.1, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
        verden.målAfstand = null;
        s.target.set(...cm(V.kamera[1]));
        k.position.set(...cm(V.kamera[0]));
      }
      await new Promise((f) => setTimeout(f, 900));
      k.updateMatrixWorld();
      const r = renderer.domElement.getBoundingClientRect();
      return Object.entries(V.punkter ?? {}).map(([n, q]) => { const v = new THREE.Vector3(...cm(q)).project(k); return [n, ((v.x + 1) / 2) * r.width, ((1 - v.y) / 2) * r.height]; });
    }, [V.gør.toString(), tænd.toString(), { s: V.s, gnist: V.gnist, kamera: V.kamera, punkter: V.punkter }]);
    ud[navn] = await p.screenshot({ type: 'png' });
    if (process.env.TAL) {
      const lys = await p.evaluate(async ([d, px, k]) => {
        const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode();
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
        const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        return Object.fromEntries(px.map(([n, x, y]) => { const a = g.getImageData(Math.round(x * k) - 3, Math.round(y * k) - 3, 7, 7).data; let s = 0; for (let q = 0; q < a.length; q += 4) s += 0.21 * a[q] + 0.72 * a[q + 1] + 0.07 * a[q + 2]; return [n, Math.round(s / 49)]; }));
      }, [ud[navn].toString('base64'), px, Number(process.env.SKARP ?? 1)]);
      const tal = await p.evaluate(async (tid) => {
        const { verden } = await import('/js/scene3d.js');
        const { renderer: r, scene, kamera } = verden;
        r.info.autoReset = false; r.info.reset(); r.render(scene, kamera);
        const { calls, triangles } = r.info.render; r.info.autoReset = true;
        const ud = { kald: calls, trekanter: triangles };
        if (tid) {
          const gl = r.getContext(), px = new Uint8Array(4), t = [];
          for (let i = 0; i < 25; i++) { const fra = performance.now(); verden.komponist.render(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - fra); }
          ud.ms = Math.round(t.slice(1).sort((a, b) => a - b)[12]);
        }
        return ud;
      }, Boolean(process.env.TID));
      console.log(enhed, navn, blender ? 'Blender' : 'gammel', JSON.stringify(lys), JSON.stringify(tal), `hentet: ${Math.round(bytes / 1000)} KB`);
    }
    // Uret går igen
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); for (const f of window.fast) verden.opdateringer.add(f); verden.styring.enabled = true; });
  }
  await ctx.close();
  return ud;
}
const par = process.env.TID ? [] : await Promise.all(sider.map(tag));
if (process.env.TID) for (const s of sider) par.push(await tag(s));
const p = await b.newPage({ viewport: { width: 800, height: 600 } });
for (const navn of navne) {
  const url = await p.evaluate(async (data) => {
    const ims = await Promise.all(data.map(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); return i; }));
    const c = document.createElement('canvas');
    const ned = ims[0].width > ims[0].height * 1.6 && ims.length > 1 && ims[0].height < 500; // (telefonen på langs: under hinanden)
    c.width = ned ? ims[0].width : ims.reduce((n, i) => n + i.width, 0) + (ims.length - 1) * 6; c.height = ned ? ims.length * ims[0].height + 6 : ims[0].height;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let x = 0;
    for (const i of ims) { g.drawImage(i, ned ? 0 : x, ned ? x : 0); x += (ned ? i.height : i.width) + 6; }
    return c.toDataURL('image/jpeg', 0.9);
  }, par.map((x) => x[navn].toString('base64')));
  writeFileSync(`${UD}/${enhed}-${navn}${sider.length === 1 ? `-${sider[0] ? 'blender' : 'gammel'}` : ''}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close();
