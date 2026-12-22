// Himlen (js/data/himmelkugle.js og js/stjernehimmel.js, review af 3D 1b): Mælkevejen står rigtigt og ikke spejlvendt,
// i dataene, i det tegnede billede og set fra Mars og månerne.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { himmelRetning, himmelTilKort, kortTilHimmel, retningTilKort, himmelVed } from '../js/data/himmelkugle.js';
import { STJERNER } from '../js/data/stjerner.js';
import { planet } from '../js/data/planeter.js';

let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const prik = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const kryds = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const grader = (a, b) => (Math.acos(Math.min(1, prik(a, b))) * 180) / Math.PI;

// Kendte punkter (J2000)
const STED = {
  'Mælkevejens midte': [266.417, -29.008], 'Den Store Magellanske Sky': [80.89, -69.76], 'Den Lille Magellanske Sky': [13.19, -72.83],
  Betelgeuse: [88.793, 7.407], Bellatrix: [81.283, 6.35], Rigel: [78.634, -8.202], Nordpol: [0, 90],
};
for (const [n, [ra, dec]] of Object.entries(STED)) {
  if (dec === 90) continue;
  const [u, v] = retningTilKort(himmelRetning(ra, dec)), [a, b] = himmelTilKort(ra, dec), [r2, d2] = kortTilHimmel(u, v);
  tjek(`${n}: frem og tilbage på kortet`, Math.abs(u - a) + Math.abs(v - b) < 1e-5 && Math.abs(r2 - ra) + Math.abs(d2 - dec) < 1e-2, [u, v, a, b]);
}
// Orion set fra Danmark med nord op: Betelgeuse til venstre for Bellatrix, Rigel under dem
const R = Object.fromEntries(Object.entries(STED).map(([n, s]) => [n, himmelRetning(...s)]));
const højre = kryds(R.Bellatrix, R.Nordpol);
tjek('Orion er ikke spejlvendt', prik(R.Betelgeuse, højre) < prik(R.Bellatrix, højre) - 0.05 && prik(R.Rigel, R.Nordpol) < 0 && prik(R.Betelgeuse, R.Nordpol) > 0);
tjek('Betelgeuse og Rigel er 18,6° fra hinanden', Math.abs(grader(R.Betelgeuse, R.Rigel) - 18.6) < 0.2, grader(R.Betelgeuse, R.Rigel));
// De rigtige stjerner i tre stjernebilleder (J2000, størrelsesklasse), også i den korte liste på touch
const BILLEDER = {
  Orion: [['Betelgeuse', 88.793, 7.407], ['Rigel', 78.634, -8.202], ['Bellatrix', 81.283, 6.35], ['Alnitak', 85.19, -1.943], ['Alnilam', 84.053, -1.202], ['Mintaka', 83.002, -0.299], ['Saiph', 86.939, -9.67]],
  Karlsvognen: [['Dubhe', 165.932, 61.751], ['Merak', 165.46, 56.382], ['Phecda', 178.458, 53.695], ['Megrez', 183.857, 57.033], ['Alioth', 193.507, 55.96], ['Mizar', 200.981, 54.925], ['Alkaid', 206.885, 49.313]],
  Sydkorset: [['Acrux', 186.65, -63.099], ['Mimosa', 191.93, -59.689], ['Gacrux', 187.791, -57.113], ['Imai', 183.786, -58.749]],
};
const liste = [];
for (let i = 0; i < 1260 * 4; i += 4) liste.push({ r: himmelRetning(STJERNER[i] / 100, STJERNER[i + 1] / 100), m: STJERNER[i + 2] / 100 });
for (const [navn, stjerner] of Object.entries(BILLEDER)) {
  const fejler = stjerner.filter(([, ra, dec]) => !liste.some((s) => s.m < 3.5 && grader(s.r, himmelRetning(ra, dec)) < 0.1));
  tjek(`${navn}: alle ${stjerner.length} stjerner står rigtigt`, !fejler.length, fejler.join(' '));
}
tjek('Sirius er den klareste', grader(liste[0].r, himmelRetning(101.287, -16.716)) < 0.1 && liste.every((s) => s.m >= liste[0].m));
// Fra Mars ved forårsjævndøgn: Solen i syd kl. 12, så ved midnat står Orion højt (inden for 40° fra syd)
for (const [id, dek] of [['mars', 1], ['jupiter', 0], ['saturn', -8.8], ['saturn', 26.7]]) {
  const [x, y, z] = himmelVed(id, dek), { ra, dec } = planet(id).pol;
  tjek(`${id} ${dek}: akserne er vinkelrette, højrehåndede og med polen i y`, Math.abs(prik(x, y)) + Math.abs(prik(x, z)) + Math.abs(prik(y, z)) < 1e-9 && prik(kryds(x, y), z) > 0.999 && grader(y, himmelRetning(ra, dec)) < 0.01);
}
const midnat = himmelVed('mars', 1)[2]; // modsat Solen
tjek('Orion står på Mars’ nattehimmel ved forårsjævndøgn', grader(midnat, R.Betelgeuse) < 40, grader(midnat, R.Betelgeuse));

// Det tegnede billede: Kameraet ser mod tre kendte steder. Dér er der lysere end i samme afstand lige ved siden af, og
// lysere end det sted, hvor det ville stå på en spejlvendt himmel.
const b = await chromium.launch({ args: ARGS });
const s = await (await b.newContext({ viewport: { width: 400, height: 300 } })).newPage();
const fejl = [];
s.on('pageerror', (e) => fejl.push(e.message));
s.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
await s.goto(`${ADRESSE}/?test#menu`);
await s.waitForFunction(() => window.atomlabTest, null, { timeout: 30000 });
const m = await s.evaluate(async (steder) => {
  const h = await import('/js/stjernehimmel.js'), { verden } = await import('/js/scene3d.js'), THREE = await import('three');
  await h.hentMælkevej();
  const { renderer, scene } = verden;
  const kugle = scene.getObjectByName('mælkevej');
  const s2 = new THREE.Scene(), k = new THREE.PerspectiveCamera(4, 1, 0.1, 3000), mål = new THREE.WebGLRenderTarget(16, 16);
  kugle.material.uniforms.uStyrke = { value: 1 };
  const lys = (ra, dec) => {
    const forælder = kugle.parent;
    k.position.set(30, 10, 50); // (kameraets plads må ikke gøre noget)
    k.lookAt(k.position.clone().add(h.himmelSted(ra, dec)));
    k.updateMatrixWorld();
    const verdenM = kugle.matrixWorld.clone();
    s2.add(kugle); kugle.matrixAutoUpdate = false; kugle.matrix.copy(verdenM); kugle.updateMatrixWorld(true);
    renderer.setRenderTarget(mål); renderer.clear(); renderer.render(s2, k);
    const p = new Uint8Array(16 * 16 * 4);
    renderer.readRenderTargetPixels(mål, 0, 0, 16, 16, p); renderer.setRenderTarget(null);
    kugle.matrix.identity(); kugle.matrixAutoUpdate = true; forælder.add(kugle);
    kugle.updateMatrixWorld(true);
    let sum = 0;
    for (let i = 0; i < p.length; i += 4) sum += p[i] + p[i + 1] + p[i + 2];
    return sum / (16 * 16 * 3);
  };
  return { tilstand: h.mælkevejTilstand(), ud: steder.map(([n, ra, dec]) => [n, lys(ra, dec), lys(360 - ra, dec), lys(ra, dec + 14)]) };
}, ['Den Store Magellanske Sky', 'Den Lille Magellanske Sky', 'Mælkevejens midte'].map((n) => [n, ...STED[n]]));
tjek('kortet er hentet', m.tilstand.kort >= 2048, JSON.stringify(m.tilstand));
for (const [n, her, spejl, ved] of m.ud) tjek(`${n} tegnes det rigtige sted`, her > 1.3 * spejl && her > 1.3 * ved, [her, spejl, ved]);
tjek('ingen fejl i konsollen', !fejl.length, fejl.join('\n'));
await b.close();
console.log(`\n${ok} ok, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
