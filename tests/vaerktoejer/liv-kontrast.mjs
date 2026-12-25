// Måler, om væsken i Liv tager lyset fra det, man skal se (docs/kode/liv-cellen.md): Hver skærm tegnes med og uden tegningen, og kontrasten er
// forholdet mellem lyset i tegningens punkter og lyset i de samme punkter bagved (som WCAG: 4,5 er nok til tekst). Bogstaver og tråde måles for sig.
// Brug: ADRESSE=… node tests/vaerktoejer/liv-kontrast.mjs [tablet]      (ADRESSE: en anden udgave, fx main i en anden mappe)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const touch = process.argv[2] === 'tablet';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: 1, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
await ctx.addInitScript(() => {
  localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { opskriften: { taget: 1 } } }));
  let frø = 7;
  Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
});
const p = await ctx.newPage();
p.setDefaultTimeout(90000);
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL, tallene gælder ikke:', m.text().slice(0, 300)); }); // (en shader, der ikke kan oversættes, er hurtig: den tegner intet)
await p.goto(`${ADRESSE}/?test#liv`);
await p.waitForFunction(() => globalThis.atomlabTest?.liv?.aktiv() && atomlabTest.liv.celleKlar(), null, { polling: 200 });
const tal = await p.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const L = atomlabTest.liv, ud = [];
  verden.renderer.setAnimationLoop(null); // resten går i faste skridt
  const skridt = (n) => { for (let i = 0; i < n; i++) { for (const f of verden.opdateringer) f(0.05, 1); if (verden.målAfstand != null) { const k = verden.kamera, m = verden.styring.target; k.position.sub(m).setLength(verden.målAfstand).add(m); verden.målAfstand = null; } } verden.kamera.updateMatrixWorld(); };
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  const lys = () => {
    verden.komponist.render(0.05);
    c.width = innerWidth; c.height = innerHeight;
    x.drawImage(verden.renderer.domElement, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data, l = new Float32Array(d.length / 4);
    const til = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    for (let i = 0; i < l.length; i++) l[i] = 0.2126 * til(d[i * 4]) + 0.7152 * til(d[i * 4 + 1]) + 0.0722 * til(d[i * 4 + 2]);
    return l;
  };
  const midt = (a) => a.sort((p, q) => p - q)[Math.floor(a.length / 2)];
  function mål(navn, ting) {
    const med = lys();
    // Hvilke punkter er tingen? Den tegnes en gang til uden, og de punkter, der skifter tydeligt, er dens
    for (const o of ting) o.visible = false;
    const uden = lys();
    for (const o of ting) o.visible = true;
    const foran = [], bag = [];
    for (let i = 0; i < med.length; i++) if (med[i] - uden[i] > 0.04) { foran.push(med[i]); bag.push(uden[i]); }
    if (!foran.length) return ud.push(`${navn}: intet at måle`);
    const f = midt(foran), g = midt(bag);
    ud.push(`${navn}: ${((f + 0.05) / (g + 0.05)).toFixed(1)} (lys ${f.toFixed(3)} mod ${g.toFixed(4)}, ${foran.length} punkter)`);
  }
  const find = (ok) => { const r = []; verden.scene.traverseVisible((o) => { if (ok(o)) r.push(o); }); return r; };
  const vis = (id) => { L.gåTil(id); skridt(45); };
  const alt = () => find((o) => (o.isMesh || o.isPoints || o.isSprite) && !['væske', 'mælkevej', 'stjerner'].includes(o.name) && !(o.isPoints && !o.parent?.parent)).filter((o) => !o.parent.isScene);
  vis('kerne'); mål('trådene i cellekernen', find((o) => o.name === 'tråde' || o.geometry?.type === 'TubeGeometry'));
  vis('kromosom'); mål('kromosomet', alt());
  vis('stige'); mål('stigen', alt());
  vis('atomer'); mål('atomerne', alt());
  L.proteinStart('genet'); L.proteinSpol(3); skridt(45); mål('genet', alt());
  // Bogstaverne er skilte med et kanvas som billede
  const skilte = () => find((o) => o.material?.map?.isCanvasTexture && (o.isMesh || o.isSprite) && !o.isPoints);
  mål('bogstaverne ved genet', skilte());
  for (let i = 0; i < 80 && L.tilstandProtein() !== 'oversæt'; i++) L.proteinSpol(1);
  L.proteinSpol(16); skridt(45); mål('ribosomet', alt()); mål('bogstaverne ved ribosomet', skilte());
  L.proteinStart('ret'); skridt(45); mål('bogstaverne i "Skift et bogstav"', skilte());
  L.proteinStop(); vis('stige'); L.kopiLab(); skridt(45); L.kopiSpol(4); skridt(5); mål('kopien', alt()); mål('bogstaverne i kopien', skilte());
  return ud;
});
console.log(tal.join('\n'));
await b.close();
