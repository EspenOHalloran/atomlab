// Bordet i Ild før (?ildbord=gammel) og fra Blender (det, alle får), fra præcis de samme vinkler, sat ved siden af hinanden.
// Brug: node tests/vaerktoejer/ild-billeder.mjs [pc|tablet|telefon] [lys lystaet intro slukket ske sod glas slukker vand rum gas lukket aaben hane gryde kant laag laagvej kugle]   (tests/billeder/ild, JPG)
// KUN=gammel eller KUN=blender tager kun den ene. TAL=1 skriver tegnekald, trekanter, hukommelse, det, der er hentet, og lysstyrken (0-255) i punkterne herunder.
// TID=1 (sammen med TAL=1) måler også tiden pr. billede, med kun én fane.
// MED_UI=1 viser også panelerne. LILLE=1 tager små billeder (960 × 600) til et hurtigt kig. Højst fire vinkler ad gangen (to faner).
// Tiden spoles i små skridt, tilfældet har et fast frø, og uret står på pause, når billedet tages, så de to billeder kan sammenlignes.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('ild');
const STØRRELSER = {
  pc: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, // (Tab A11 på langs)
  telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
};
// gør: det, der sker på bordet (T er atomlabTest.ild). spol: sekunder bagefter. Kameraet: mål, rundt (om), op og afstand. Uden: delens eget.
// punkter: steder (i bordets koordinater), hvor lysstyrken måles med TAL=1
const FLAMME = { flamme: [0, 1.9, 0], ved: [1.5, 1.9, 0], bord: [0, -3.4, 3], stearin: [0, -1.6, 0.85] };
const BLUS = { flamme: [0, 1.6, 0], ved: [1.5, 1.6, 0], bord: [0, -3.4, 3], ring: [0.2, -2.55, 0.3] };
const VINKLER = {
  lys: { punkter: FLAMME },
  lystaet: { mål: [0, -1.3, 0], om: 0.25, op: 0.3, d: 9, punkter: FLAMME },
  // Tæt på flammen, som introturens første scene (docs/drejebog-introtur.md)
  intro: { mål: [0, 0.9, 0], om: 0.2, op: 0.16, d: 6 },
  slukket: { gør: (T) => T.sluk('pust'), spol: 1.6, punkter: { ...FLAMME, røg: [0, 1.6, 0] } },
  ske: { gør: (T) => { T.vælgVærktøj('ske'); T.flytVærktøj(0, 3.9); }, spol: 2, mål: [0.9, 3.2, 0], om: 0, op: 0.08, d: 8.5 },
  sod: { gør: (T) => { T.vælgVærktøj('ske'); T.flytVærktøj(0, 1.9); T.spol(2.5); T.flytVærktøj(1.2, 1.67); }, spol: 0.4, mål: [0.7, 1.3, 0], om: 0, op: 0.08, d: 8.5 },
  glas: { gør: (T) => T.sluk('glas'), spol: 2.2, mål: [0, -0.6, 0], om: 0.2, op: 0.2, d: 11 },
  slukker: { gør: (T) => T.sluk('slukker'), spol: 0.7, mål: [0.8, 0.2, 0], om: 0.1, op: 0.12, d: 9 },
  vand: { gør: (T) => T.vælgVærktøj('tændstik'), spol: 1, mål: [1.4, -0.6, 0], om: 0.1, op: 0.15, d: 12 },
  rum: { gør: (T) => T.sætTyngde(0), spol: 4, mål: [0, -0.6, 0], om: 0.2, op: 0.2, d: 10 },
  gas: { flamme: 'brænder', gør: (T) => T.sætLuft(1), spol: 3, punkter: BLUS },
  lukket: { flamme: 'brænder', spol: 1, mål: [-0.7, -2.2, 0], om: 0.1, op: 0.28, d: 7.5, punkter: BLUS },
  aaben: { flamme: 'brænder', gør: (T) => T.sætLuft(1), spol: 3, mål: [-0.7, -2.2, 0], om: 0.1, op: 0.28, d: 7.5, punkter: BLUS },
  hane: { flamme: 'brænder', gør: (T) => { T.sætLuft(1); T.sætGas(false); }, spol: 4, mål: [-1.5, -2.9, 0], om: -0.2, op: 0.4, d: 5.5 },
  gryde: { flamme: 'gryde', spol: 1, mål: [1.3, -1.3, 0.4], om: 0, op: 0.1, d: 13, punkter: { flamme: [0, -1.2, 0], ved: [2, -0.4, 0], bord: [0, -3.4, 3] } },
  kant: { flamme: 'gryde', spol: 1, mål: [0.8, -2.5, 0], om: 0.3, op: 0.42, d: 8 },
  laagvej: { flamme: 'gryde', gør: (T) => T.låg(), spol: 0.6, mål: [1.3, -1.3, 0.4], om: 0, op: 0.1, d: 13 },
  kugle: { flamme: 'gryde', gør: (T) => T.vandIGryden(), spol: 3.1, mål: [1.3, -1.3, 0.4], om: 0, op: 0.1, d: 13 },
  laag: { flamme: 'gryde', gør: (T) => T.låg(), spol: 2.5, mål: [0, -2.4, 0], om: 0.3, op: 0.35, d: 8 },
};
const [størrelse = 'pc', ...valgt] = process.argv.slice(2);
if (process.env.LILLE) STØRRELSER[størrelse].viewport = { width: 960, height: 600 };
const navne = valgt.length ? valgt : Object.keys(VINKLER);
const sider = process.env.KUN === 'gammel' ? [false] : process.env.KUN === 'blender' ? [true] : [false, true];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });

async function tag(navn, blender) {
  const V = VINKLER[navn];
  const ctx = await b.newContext(STØRRELSER[størrelse]);
  await ctx.addInitScript(() => {
    const taget = { taget: 1 };
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { ild: taget, ild2: taget, ild3: taget, 'knaldgas-varme': taget, knaldgas: taget } }));
    let frø = 7;
    Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(90000);
  let bytes = 0;
  p.on('response', (r) => { if (/billeder\/(strom|ild)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently')) console.log(navn, m.type(), m.text().slice(0, 900)); });
  await p.goto(`${ADRESSE}/?test${blender ? '' : '&ildbord=gammel'}#ild`);
  await p.waitForFunction((bl) => globalThis.atomlabTest?.ild?.tilstand?.().synlig && (!bl || atomlabTest.ild.blender?.()?.på), blender, { polling: 200 });
  if (!process.env.MED_UI) await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }' });
  await p.waitForTimeout(1200);
  if (V.flamme) {
    await p.evaluate((f) => atomlabTest.ild.vælgFlamme(f), V.flamme);
    await p.waitForFunction((f) => atomlabTest.ild.tilstand().flamme === f, V.flamme, { polling: 100 });
  }
  await p.evaluate(`(${(V.gør ?? (() => {})).toString()})(atomlabTest.ild); atomlabTest.ild.spol(${V.spol ?? 1}); atomlabTest.ild.sætPause('pause')`);
  await p.waitForTimeout(400);
  const px = await p.evaluate(async ([V, punkter]) => {
    const { verden } = await import('/js/scene3d.js');
    const THREE = await import('three');
    const { styring: s, kamera: k, renderer } = verden;
    s.autoRotate = s.enableDamping = false;
    if (V.mål) {
      s.enabled = false;
      Object.assign(s, { minDistance: 0.1, maxDistance: 100, minPolarAngle: 0, maxPolarAngle: 3.1, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
      verden.målAfstand = null;
      const m = new THREE.Vector3(...V.mål);
      s.target.copy(m);
      k.position.set(m.x + Math.sin(V.om) * Math.cos(V.op) * V.d, m.y + Math.sin(V.op) * V.d, m.z + Math.cos(V.om) * Math.cos(V.op) * V.d);
    }
    await new Promise((f) => setTimeout(f, 700));
    k.updateMatrixWorld();
    const r = renderer.domElement.getBoundingClientRect();
    return punkter.map(([navn, q]) => { const v = new THREE.Vector3(...q).project(k); return [navn, (v.x + 1) / 2 * r.width, (1 - v.y) / 2 * r.height]; });
  }, [{ mål: V.mål, om: V.om, op: V.op, d: V.d }, Object.entries(V.punkter ?? {})]);
  const billede = await p.screenshot({ type: 'png' });
  if (process.env.TAL) {
    const lys = await p.evaluate(async ([d, px]) => {
      const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      return Object.fromEntries(px.map(([n, x, y]) => { const a = g.getImageData(Math.round(x) - 5, Math.round(y) - 5, 11, 11).data; let s = 0; for (let q = 0; q < a.length; q += 4) s += 0.21 * a[q] + 0.72 * a[q + 1] + 0.07 * a[q + 2]; return [n, Math.round(s / 121)]; }));
    }, [billede.toString('base64'), px]);
    console.log(navn, blender ? 'Blender' : 'gammel', JSON.stringify(lys), JSON.stringify(await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const { renderer: r, scene, kamera } = verden;
      r.info.autoReset = false;
      r.info.reset();
      r.render(scene, kamera);
      const { calls, triangles } = r.info.render;
      r.info.autoReset = true;
      // Det, der ses: billederne (bredde × højde × 4 byte og de formindskede udgaver) og formerne i grafikkortet
      const sete = new Set();
      let mb = 0, geo = 0;
      const tæl = (t) => {
        if (!t?.isTexture || !t.image?.width || sete.has(t)) return;
        sete.add(t);
        mb += (t.image.width * t.image.height * (t.type === 1016 ? 8 : 4) * (t.generateMipmaps ? 1.333 : 1)) / 1e6; // (1016: 16 bit pr. farve)
      };
      scene.traverseVisible((o) => {
        if (o.geometry && !sete.has(o.geometry)) {
          sete.add(o.geometry);
          const set = new Set([...Object.values(o.geometry.attributes), o.geometry.index].filter(Boolean).map((a) => (a.array ?? a.data.array)));
          for (const a of set) geo += a.byteLength;
        }
        for (const m of [o.material].flat()) if (m) for (const t of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u.value)]) tæl(t);
      });
      for (const t of atomlabTest.ild.blender()?.teksturer ?? []) tæl(t);
      return { kald: calls, trekanter: triangles, billederMB: +mb.toFixed(1), formerMB: +(geo / 1e6).toFixed(2), programmer: r.info.programs.length };
    })), `hentet: ${Math.round(bytes / 1000)} KB`);
    // Tiden pr. billede (midterste af 14, med glød som i programmet). Kun sammenlignelig, når der kun er én fane (TID=1)
    if (process.env.TID) console.log(navn, blender ? 'Blender' : 'gammel', 'ms pr. billede:', await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const gl = verden.renderer.getContext(), px = new Uint8Array(4), t = [];
      for (let i = 0; i < 15; i++) {
        const fra = performance.now();
        verden.komponist.render(0);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // (venter, til billedet er tegnet)
        t.push(performance.now() - fra);
      }
      return Math.round(t.slice(1).sort((a, b) => a - b)[7]);
    }));
  }
  await ctx.close();
  return billede;
}
const kø = [...navne];
const arbejd = async () => { for (let navn = kø.shift(); navn; navn = kø.shift()) await lav(navn); };
async function lav(navn) {
  const par = [];
  for (const bl of sider) par.push(await tag(navn, bl));
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  const url = await p.evaluate(async (data) => {
    const ims = await Promise.all(data.map(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); return i; }));
    const c = document.createElement('canvas');
    c.width = ims.reduce((n, i) => n + i.width, 0) + (ims.length - 1) * 6; c.height = ims[0].height;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let x = 0;
    for (const i of ims) { g.drawImage(i, x, 0); x += i.width + 6; }
    return c.toDataURL('image/jpeg', 0.9);
  }, par.map((x) => x.toString('base64')));
  writeFileSync(`${UD}/${størrelse}-${navn}${sider.length === 1 ? `-${sider[0] ? 'blender' : 'gammel'}` : ''}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  await p.close();
}
await Promise.all(process.env.TID ? [arbejd()] : [arbejd(), arbejd()]);
await b.close();
