// Batteriet på bordet fra Blender, som alle får, og det gamle (?batteri=gammel), fra præcis samme vinkel, sat ved siden af hinanden (det gamle til venstre).
// Brug: node tests/vaerktoejer/batteri-billeder.mjs [pc|tablet|hoejkant|telefon] [slukket taendt lader koe kort vinkler]   (tests/billeder/batteri, JPG)
// KUN=gammel eller KUN=blender tager kun den ene. LILLE=1 halverer arket. MED_UI=1 viser også panelerne.
// TAL=1 skriver ionernes lysstyrke (0-255) og lysstyrken lige omkring dem, tegnekald, trekanter og det, der er hentet. TID=1: også tiden pr. billede (én fane).
// Tiden spoles, tilfældet har et fast frø, og alt står stille, når billedet tages. "vinkler" er tre vinkler på bordet på ét ark.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('batteri');
const STØRRELSER = {
  pc: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  hoejkant: { viewport: { width: 800, height: 1340 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  telefon: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
};
// gør: det, der sker i batteriet (T er atomlabTest.batteri)
const SCENER = {
  slukket: { gør: (T) => { T.tilstand('oplad'); T.kør(14); T.tilstand('pause'); T.kør(8); } },
  taendt: { gør: (T) => { T.tilstand('oplad'); T.kør(20); T.tilstand('aflad'); T.kør(4); } },
  lader: { gør: (T) => { T.tilstand('oplad'); T.kør(12); } },
  kort: { gør: (T) => { T.snyd(true); T.hastighed(2); T.tilstand('oplad'); for (let i = 0; i < 200 && !T.kør(1).død; i++); T.kør(1.5); } },
  koe: { gør: (T) => { T.tilstand('oplad'); T.kør(26); T.hastighed(2); T.tilstand('aflad'); T.kør(6); } },
};
const [størrelse = 'pc', ...valgt] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });

async function tag(navn, blender, vinkel = null) {
  const ctx = await b.newContext(STØRRELSER[størrelse]);
  await ctx.addInitScript(() => {
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: { 'b-fuld': 1, 'b-lampe': 1, 'b-sag': 1, 'b-tom': 1, 'b-hurtig': 1, 'b-overlad': 1 }, opdaget: [1], forløb: { batteri: { taget: 1 } } }));
    let frø = 7;
    Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
    globalThis.nytFrø = () => { frø = 7; };
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  let bytes = 0;
  p.on('response', (r) => { if (/billeder\/(strom|batteri)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently')) console.log(navn, m.type(), m.text().slice(0, 900)); });
  await p.goto(`${ADRESSE}/?test${blender ? '' : '&batteri=gammel'}#batteri`);
  await p.waitForFunction((bl) => { const T = globalThis.atomlabTest?.batteri; return T && (!bl || (T.blender()?.på && T.blender().synlig)); }, blender, { polling: 100 });
  if (!process.env.MED_UI) await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } body > canvas { visibility: visible !important; }' });
  const { px, tal, felt } = await p.evaluate(async ([gør, vinkel, tid]) => {
    const { verden } = await import('/js/scene3d.js');
    const THREE = await import('three');
    const T = atomlabTest.batteri, { styring: s, kamera: k, renderer: r, scene } = verden;
    await new Promise((f) => setTimeout(f, 900)); // (kameraet passer batteriet ind)
    // Et nyt batteri og frøet forfra, så ionerne sidder ens i de to udgaver (de kan have brugt hver sit antal tilfældige tal undervejs)
    verden.opdateringer.clear(); // alt står stille
    document.getElementById('batteriNyt').click();
    nytFrø();
    (0, eval)(`(${gør})`)(T);
    s.autoRotate = s.enableDamping = false;
    if (vinkel) { const d = k.position.distanceTo(s.target); k.position.copy(s.target).add(new THREE.Vector3(...vinkel).normalize().multiplyScalar(d)); s.minAzimuthAngle = -Infinity; s.maxAzimuthAngle = Infinity; s.minPolarAngle = 0; s.maxPolarAngle = 3; }
    await new Promise((f) => setTimeout(f, 700));
    let li = null;
    scene.traverse((o) => { if (o.isInstancedMesh && o.count === 24 && o.visible) li ??= o; });
    const m = new THREE.Matrix4(), v = new THREE.Vector3(), px = [], bo = r.domElement.getBoundingClientRect();
    for (let i = 0; i < 24; i++) { li.getMatrixAt(i, m); v.setFromMatrixPosition(m).project(k); px.push([(v.x + 1) / 2 * bo.width, (1 - v.y) / 2 * bo.height]); }
    r.info.autoReset = false; r.info.reset(); r.render(scene, k);
    const { calls, triangles } = r.info.render;
    r.info.autoReset = true;
    const tal = { kald: calls, trekanter: triangles };
    if (tid) {
      const gl = r.getContext(), q = new Uint8Array(4), t = [];
      for (let i = 0; i < 15; i++) { const fra = performance.now(); verden.komponist.render(0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); t.push(performance.now() - fra); }
      tal.msPrBillede = Math.round(t.slice(1).sort((a, c) => a - c)[7]);
    }
    // Billedet beskæres til batteriet og bordet omkring det (de samme tal før og efter, for kameraet er det samme)
    const [x0, y0, x1, y1] = T.plads().kasse, m1 = (x1 - x0) * 0.24, top = T.plads().ledningTop - (x1 - x0) * 0.16;
    const x = Math.max(0, x0 - m1), y = Math.max(0, top);
    return { px, tal, felt: { x, y, width: Math.min(innerWidth, x1 + m1) - x, height: Math.min(innerHeight, y1 + (x1 - x0) * 0.16) - y } };
  }, [SCENER[navn].gør.toString(), vinkel, Boolean(process.env.TID)]);
  const billede = await p.screenshot({ type: 'png' });
  if (process.env.TAL) {
    const lys = await p.evaluate(async ([d, px]) => {
      const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
      const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const l = (x, y) => { const a = g.getImageData(Math.round(x), Math.round(y), 1, 1).data; return 0.21 * a[0] + 0.72 * a[1] + 0.07 * a[2]; };
      let ion = 0, om = 0, n = 0;
      for (const [x, y] of px) { for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) ion += l(x + dx, y + dy) / 5; for (let q = 0; q < 24; q++) om += l(x + 16 * Math.cos(q * 0.262), y + 16 * Math.sin(q * 0.262)) / 24; n++; }
      return { ion: +(ion / n).toFixed(1), omkring: +(om / n).toFixed(1) };
    }, [billede.toString('base64'), px]);
    console.log(størrelse, navn, blender ? 'Blender' : 'gammelt', JSON.stringify({ ...lys, ...tal, hentetKB: Math.round(bytes / 1000) }));
  }
  const ud = process.env.MED_UI ? billede : await p.screenshot({ type: 'png', clip: felt });
  await ctx.close();
  return ud;
}
async function ark(navn, billeder) {
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  const url = await p.evaluate(async ([data, k]) => {
    const ims = await Promise.all(data.map(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); return i; }));
    const c = document.createElement('canvas');
    c.width = ims.reduce((n, i) => n + i.width * k, 0) + (ims.length - 1) * 6; c.height = Math.max(...ims.map((i) => i.height)) * k;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    let x = 0;
    for (const i of ims) { g.drawImage(i, x, 0, i.width * k, i.height * k); x += i.width * k + 6; }
    return c.toDataURL('image/jpeg', 0.9);
  }, [billeder.map((x) => x.toString('base64')), process.env.LILLE ? 0.5 : 1]);
  writeFileSync(`${UD}/${størrelse}-${navn}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  await p.close();
}
const sider = process.env.KUN === 'gammel' ? [false] : process.env.KUN === 'blender' ? [true] : [false, true];
for (const navn of valgt.length ? valgt : Object.keys(SCENER)) {
  // vinklerne: som i dag, mere forfra og lavere, og mere fra siden og højere
  const liste = navn === 'vinkler' ? [[0.38, 0.32, 1], [0.12, 0.2, 1], [0.62, 0.5, 1]].map((v) => ['taendt', true, v]) : sider.map((bl) => [navn, bl]);
  const billeder = [];
  if (process.env.TID) for (const l of liste) billeder.push(await tag(...l));
  else billeder.push(...await Promise.all(liste.map((l) => tag(...l))));
  await ark(navn, billeder);
}
await b.close();
