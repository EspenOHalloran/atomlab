// Huygens-sonden i "Land med Huygens" med de enkle former (?huygens=gammel) og fra Blender (den, alle får), fra præcis de samme vinkler, sat ved siden af hinanden.
// Brug: node tests/vaerktoejer/huygens-billeder.mjs [pc|tablet|telefon] [cassini parabol slip folie brand ind skjold skaerm taet under jord jordtaet]   (tests/billeder/huygens, JPG)
// KUN=gammel eller KUN=blender tager kun den ene. TAL=1 skriver tegnekald, trekanter og hukommelse. MED_UI=1 viser også panelerne.
// LILLE=1 tager små billeder (960 × 600) til et hurtigt kig. To faner ad gangen.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('huygens');
const STØRRELSER = {
  pc: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, // (Tab A11 på langs)
  telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
};
// Kameraets sted i forhold til sonden: rundt (om), op og afstand. Uden: delens eget kamera. km: højden i faldskærm (0: landet)
const VINKLER = {
  cassini: {},
  parabol: { om: 0.6, op: 0.35, d: 2.6, rum: true }, // (Cassini ved siden af: parabolen og stangen må ikke gløde)
  slip: { om: 0.9, op: 0.25, d: 1.1, rum: true },
  folie: { ned: 1262 },
  brand: { ned: 860 },
  ind: { ned: 420 },
  skjold: { ned: 700, om: 0, op: 0, d: 1.3, rum: true, forfra: true }, // (varmeskjoldet set forfra med fliserne)
  skaerm: { km: 125 },
  taet: { km: 125, mål: [0, 0.05, 0], om: 0.5, op: 0.42, d: 2.5 },
  under: { km: 20, mål: [0, 0, 0], om: 0.5, op: -0.5, d: 2.5 },
  jord: { km: 0 },
  jordtaet: { km: 0, mål: [0.15, 0.05, 0], om: 0.5, op: 0.42, d: 2.5 },
};
const [størrelse = 'pc', ...valgt] = process.argv.slice(2);
if (process.env.LILLE) STØRRELSER[størrelse].viewport = { width: 960, height: 600 };
const navne = valgt.length ? valgt : Object.keys(VINKLER);
const sider = process.env.KUN === 'gammel' ? [false] : process.env.KUN === 'blender' ? [true] : [false, true];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });

async function tag(navn, blender) {
  const V = VINKLER[navn];
  const ctx = await b.newContext(STØRRELSER[størrelse]);
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { 'land-med-huygens': { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(navn, m.type(), m.text().slice(0, 600)); });
  await p.goto(`${ADRESSE}/?test${blender ? '' : '&huygens=gammel'}#solsystem:landhuygens`);
  await p.waitForFunction((bl) => globalThis.atomlabTest?.solsystem?.fænomen?.()?.scenen && (!bl || atomlabTest.solsystem.fænomen().blender?.()), blender, { polling: 200 });
  if (!process.env.MED_UI) await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }' });
  await p.waitForTimeout(1500);
  if (V.km != null) await p.evaluate((km) => { const f = atomlabTest.solsystem.fænomen(); if (km) f.tilNed(km); else { f.tilNed(1); f.tilLandet(); } }, V.km);
  // Turen spoles frem i små skridt til det rigtige sted (i testbrowseren ville den ellers køre i slowmotion)
  if (navn === 'slip') await p.evaluate(() => { atomlabTest.solsystem.fænomen().slip(); atomlabTest.solsystem.spol(1.2); });
  if (V.ned) await p.evaluate((ned) => {
    const f = atomlabTest.solsystem.fænomen();
    f.slip();
    for (let i = 0; i < 400 && !(f.scenen() === 'ind' && f.huygens().hIndgang < ned); i++) atomlabTest.solsystem.spol(0.05);
  }, V.ned);
  // Uret stoppes, sonden drejes til den samme vinkel, og kameraet sættes
  await p.evaluate(async ([V, navn]) => {
    const { verden } = await import('/js/scene3d.js');
    const THREE = await import('three');
    const { styring: s, kamera: k, scene } = verden;
    let h = null;
    scene.traverseVisible((o) => { if (o.name === 'huygens') h = o; });
    if (V.km != null) { h.rotation.y = 0.9; h.parent.rotation.set(0, 0, 0); }
    s.autoRotate = s.enableDamping = false;
    if (V.om == null) return;
    s.enabled = false;
    Object.assign(s, { minDistance: 0.1, maxDistance: 100, minPolarAngle: 0, maxPolarAngle: 3.1 });
    verden.målAfstand = null;
    const m = V.rum ? h.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...V.mål);
    s.target.copy(m);
    if (V.forfra) {
      const ned = new THREE.Vector3(0, -1, 0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()));
      k.position.copy(m).addScaledVector(ned, V.d).addScaledVector(new THREE.Vector3(0, 1, 0).cross(ned).normalize(), V.d * 0.45);
    } else k.position.set(m.x + Math.sin(V.om) * Math.cos(V.op) * V.d, m.y + Math.sin(V.op) * V.d, m.z + Math.cos(V.om) * Math.cos(V.op) * V.d);
  }, [V, navn]);
  await p.waitForTimeout(700);
  const billede = await p.screenshot({ type: 'png' });
  if (process.env.TAL) {
    console.log(navn, blender ? 'Blender' : 'gammel', JSON.stringify(await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const { renderer: r, scene, kamera } = verden;
      r.info.autoReset = false;
      r.info.reset();
      r.render(scene, kamera);
      const { calls, triangles } = r.info.render;
      r.info.autoReset = true;
      let h = null, net = 0, trekanter = 0, geo = 0;
      scene.traverseVisible((o) => { if (o.name === 'huygens') h = o; });
      h?.traverseVisible((o) => {
        if (!o.isMesh) return;
        net++;
        const g = o.geometry;
        trekanter += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.count ?? 1);
        geo += Object.values(g.attributes).reduce((n, a) => n + (a.isInterleavedBufferAttribute ? 0 : a.array.byteLength), 0) + (g.index?.array.byteLength ?? 0);
      });
      return { kald: calls, trekanter: triangles, sonden: { net, trekanter, geoKB: Math.round(geo / 1024) }, teksturer: r.info.memory.textures, programmer: r.info.programs.length };
    })));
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
  const { writeFileSync } = await import('node:fs');
  writeFileSync(`${UD}/${størrelse}-${navn}${sider.length === 1 ? `-${sider[0] ? 'blender' : 'gammel'}` : ''}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  await p.close();
}
await Promise.all([arbejd(), arbejd()]);
await b.close();
