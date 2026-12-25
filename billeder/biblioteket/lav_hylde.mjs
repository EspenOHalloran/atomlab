// Billederne til hylden i Opdagelserne: introturens egne bøger og reol (js/bog/intro-hylde.js), fotograferet lige forfra.
// Kør igen, når der kommer en ny bog, eller når introturens bøger ændres (kræver testserveren på port 8765, tests/README.md):
//   node billeder/biblioteket/lav_hylde.mjs [bog …]          (uden navne: alle byggede bøger og reolen. "reol" og "ryg" er også navne)
// Giver i billeder/biblioteket/hylde/: <bog>.webp og <bog>-lille.webp (omslaget uden portræt og tekst, til border-image),
// <bog>-oval.webp og <bog>-oval-lille.webp (portrættet i guldrammen) og reol.webp, reol-lille.webp og ryg.webp.
//
// Sådan gør det: intro-hylde.js hentes, som den er, og får kun flere navne eksporteret på vejen ind i browseren. Filen rettes ikke.
// Kameraet står langt væk og lidt til højre og op, men ser lige frem (som et kamera, der er forskudt). Så er omslaget et
// helt lige rektangel, som HTML-teksten passer på, og man ser alligevel siderne i kanten. Baggrunden er gennemsigtig.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../../tests/hjaelp.mjs';

const EKSPORT = ['lavEjer', 'læderflise', 'lavRum', 'lavFormer', 'tegnSnit', 'tomtBillede', 'tegnOmslag', 'lavBind', 'lavReol'];
const MAPPE = new URL('./hylde/', import.meta.url);

const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage();
p.on('pageerror', (e) => { console.log('FEJL', e.message); process.exitCode = 1; });
await p.route('**/js/bog/intro-hylde.js', async (r) => {
  const svar = await r.fetch(), kilde = await svar.text();
  for (const n of EKSPORT) if (!kilde.includes(`function ${n}(`)) throw new Error(`${n} findes ikke mere i intro-hylde.js`);
  // Reolens rækker står lidt tættere end i turen, så der er plads til to rækker på skærmen
  const tæt = kilde.replace('afstand: 3.3 }', 'afstand: 2.64 }');
  if (tæt === kilde) throw new Error('PLANKE.afstand er ændret i intro-hylde.js');
  await r.fulfill({ response: svar, body: `${tæt}\nexport { ${EKSPORT.join(', ')} };\n` });
});
await p.goto(`${ADRESSE}/?test#opdagelser`);

const valgte = process.argv.slice(2);
const billeder = await p.evaluate(async (valgte) => {
  const THREE = await import('three');
  const H = await import('/js/bog/intro-hylde.js');
  const { verden, EKSPONERING } = await import('/js/scene3d.js');
  const { byggede } = await import('/js/data/opdagelser.js');
  const { hentBillede } = await import('/js/hentning.js');
  const { BRED, HØJ, TYK, AFSTAND } = H;
  const TRÆ = 'billeder/strom/trae.webp';

  // Egen tegner med gennemsigtig baggrund. lavRum bruger verden.renderer, så den lånes ud imens
  const tegner = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  Object.assign(tegner, { toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: verden.renderer.toneMappingExposure });
  tegner.setPixelRatio(1);
  tegner.shadowMap.enabled = true;
  const ejer = H.lavEjer();
  const gammel = verden.renderer;
  verden.renderer = tegner;
  const rum = H.lavRum(ejer);
  verden.renderer = gammel;
  const narv = H.læderflise();
  const ting = { ejer, rum, narv, former: H.lavFormer(ejer), snit: H.tegnSnit(ejer), træ: ejer.farve(await hentBillede(TRÆ)), tomt: H.tomtBillede(ejer) };

  // Kameraet: et udsnit af fladen z = zFlade fra (x0, y0) til (x1, y1), set fra SKRÅ (til højre og op pr. enhed dybde)
  // (LANGT = 9 er tæt nok på til, at guldet skinner mere det ene sted end det andet)
  function kamera([x0, y0, x1, y1], zFlade, [sx, sy], LANGT = 9) {
    const k = new THREE.PerspectiveCamera();
    const cx = (x0 + x1) / 2 + sx * LANGT, cy = (y0 + y1) / 2 + sy * LANGT, n = 2;
    k.position.set(cx, cy, zFlade + LANGT);
    const d = n / LANGT;
    k.projectionMatrix.makePerspective((x0 - cx) * d, (x1 - cx) * d, (y1 - cy) * d, (y0 - cy) * d, n, n + 90);
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
    k.updateProjectionMatrix = () => {};
    return k;
  }
  // Tegnes to gange så stort og gøres mindre (rolige kanter), og gemmes som WebP
  const OVER = 2;
  async function foto(scene, k, bred, høj, kvalitet, { klip, efter } = {}) {
    tegner.setSize(bred * OVER, høj * OVER, false);
    tegner.setClearColor(0x000000, 0);
    tegner.render(scene, k);
    const c = document.createElement('canvas');
    c.width = bred; c.height = høj;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (klip) { klip(g); g.clip(); }
    g.drawImage(tegner.domElement, 0, 0, bred, høj);
    efter?.(g);
    const blob = await new Promise((r) => c.toBlob(r, 'image/webp', kvalitet));
    const f = new FileReader();
    return new Promise((r) => { f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
  }
  // Introturens lamper, men samlet om midten af bogen, så begge sider af omslaget kan ses, og næsten hvide (i turen er lampen gul)
  function lamper(scene, styrke = 1) {
    const l = new THREE.SpotLight(0xeef3ff, 40 * styrke, 0, 0.7, 0.95, 2);
    l.position.set(1.5, 4.5, 3.4);
    l.target.position.set(0, HØJ / 2, 0);
    l.castShadow = true;
    l.shadow.mapSize.setScalar(4096);
    Object.assign(l.shadow, { bias: -0.0006, normalBias: 0.012, radius: 5 });
    l.shadow.camera.near = 1; l.shadow.camera.far = 14;
    const skær = new THREE.PointLight(0xf2ecff, 3 * styrke, 0, 2);
    skær.position.set(-2.6, 0.9, 2.8);
    const side = new THREE.DirectionalLight(0xffe2bc, 1.3 * styrke); // på siderne i kanten
    side.position.set(5, 1.4, 0.6);
    scene.add(l, l.target, skær, side, new THREE.AmbientLight(0xeaf0ff, 0.55 * styrke));
  }
  const SKRÅ = [0.42, 0.14]; // så meget ses der af siderne i højre kant og foroven
  const ud = {}, bøger = byggede(), alle = !valgte.length, vil = (n) => alle || valgte.includes(n);
  await Promise.all(["40px 'AtomLab Fell'", "40px 'AtomLab Old Standard'"].map((x) => document.fonts.load(x).catch(() => null)));

  // Bogen i lyset. Titlen og navnet er HTML på hylden, så her er omslaget uden tekst
  function opstil(b, portræt, W) {
    const uden = { ...b, titel: '', kort: '' };
    const [f, t] = H.tegnOmslag(uden, portræt, narv, W);
    const bind = H.lavBind(ting, uden, [ejer.farve(f), ejer.tal(t)]);
    bind.gruppe.position.y = HØJ / 2;
    const læder = bind.for1.children[0].material;
    Object.assign(læder, { bumpScale: 2.6, envMapIntensity: 1 });
    læder.envMapRotation.set(0.75, -0.2, 0); // så guldet spejler rummets lampe og ikke mørket bag kameraet
    const scene = new THREE.Scene();
    scene.environmentIntensity = 0.05;
    lamper(scene);
    scene.add(bind.gruppe);
    return { uden, bind, scene };
  }
  // Rummets varme genskin og filmtonerne trækker farverne mod rødt (Galileis violet blev vinrød og Bohrs blågrønne grøn).
  // Læderet males derfor i den farve, der ser ud som bogens egen (stil.ryg) på billedet: tegn, mål midt under ovalen, og ret
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lys = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const hex = (c) => `#${new THREE.Color(...c).getHexString()}`;
  function rygFarve(b, portræt) {
    const mål = new THREE.Color(b.stil.ryg).toArray();
    let ryg = mål;
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < 6; i++) {
      const { scene } = opstil({ ...b, stil: { ...b.stil, ryg: hex(ryg) } }, portræt, 384);
      tegner.setSize(240, 60, false);
      tegner.setClearColor(0x000000, 0);
      tegner.render(scene, kamera([-BRED * 0.32, HØJ * 0.1, BRED * 0.34, HØJ * 0.27], TYK / 2, SKRÅ));
      g.imageSmoothingQuality = 'high';
      g.drawImage(tegner.domElement, 0, 0, 1, 1);
      const set = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => lin(v / 255));
      const op = Math.min(lys(set) / lys(mål), Math.max(1.3, 0.035 / lys(mål))); // lidt lysere end stil.ryg i lampens lys, men stadig dybt læder
      ryg = ryg.map((v, j) => Math.min(1, Math.max(0.0004, v * Math.min(2, Math.max(0.4, (mål[j] * op) / Math.max(set[j], 1e-4))))));
    }
    return hex(ryg);
  }

  for (const bog of bøger.filter((x) => vil(x.id))) {
    const portræt = await hentBillede(bog.portræt);
    const b = { ...bog, stil: { ...bog.stil, ryg: rygFarve(bog, portræt) } };
    const { uden, bind, scene } = opstil(b, portræt, 1536);
    const z = TYK / 2, sx = SKRÅ[0] * TYK, sy = SKRÅ[1] * TYK;
    // Ovalen med guldkant og perler (målene står i tegnOmslag, i dele af omslagets bredde)
    const W = BRED, ox = (0.5 + 0.014 - 0.5) * W, oy = HØJ - 0.56 * W, rx = 0.334 * W, ry = 0.408 * W;
    const oval = [ox - rx, oy - ry, ox + rx, oy + ry];
    const klip = (g) => { g.beginPath(); g.ellipse(g.canvas.width / 2, g.canvas.height / 2, g.canvas.width / 2 - 0.5, g.canvas.height / 2 - 0.5, 0, 0, 7); };
    for (const [navn, bred, kvalitet] of [[`${b.id}-oval`, 300, 0.52], [`${b.id}-oval-lille`, 170, 0.6]]) {
      ud[navn] = await foto(scene, kamera(oval, z, SKRÅ), bred, Math.round((bred * ry) / rx), kvalitet, { klip });
    }
    // Omslaget uden ovalen: det samme læder med rammen og hjørnerne
    const tom = document.createElement('canvas');
    tom.width = 600; tom.height = 750;
    const [f2, t2] = tegnUdenOval(uden, tom);
    bind.for1.children[0].material.map = ejer.farve(f2);
    for (const k of ['bumpMap', 'roughnessMap', 'metalnessMap']) bind.for1.children[0].material[k] = ejer.tal(t2);
    const udsnit = [-BRED / 2, 0, BRED / 2 + sx, HØJ + sy];
    for (const [navn, bred, kvalitet] of [[b.id, 560, 0.45], [`${b.id}-lille`, 240, 0.5]]) {
      ud[navn] = await foto(scene, kamera(udsnit, z, SKRÅ), bred, Math.round((bred * (HØJ + sy)) / (BRED + sx)), kvalitet);
    }
  }
  // Reolen: én række fra plankens underkant til den næste, så den kan gentages nedad. Uden bøger er der heller ingen årstal
  if (vil('reol')) {
    const scene = new THREE.Scene();
    scene.environmentIntensity = 0.05;
    const reol = H.lavReol(ting, []);
    // De højeste af de gamle bøger gøres lavere, så de ikke stikker op gennem planken over dem
    const m4 = new THREE.Matrix4(), v = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()];
    reol.traverse((o) => {
      for (let i = 0; o.isInstancedMesh && i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(...v); v[2].y *= 0.8; o.setMatrixAt(i, m4.compose(...v)); }
    });
    // Planken skal ses under bøgerne, også når skærmen er mørk (i turen lyser lampen på den)
    const træ = new Set();
    reol.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) [o.material].flat().forEach((m) => træ.add(m)); });
    for (const m of træ) m.color.multiplyScalar(1.9);
    scene.add(reol);
    const l = new THREE.DirectionalLight(0xffd6ae, 3);
    l.position.set(2, 5, 6);
    l.castShadow = true;
    l.shadow.mapSize.setScalar(4096);
    Object.assign(l.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: -5, far: 20 });
    Object.assign(l.shadow, { bias: -0.0006, normalBias: 0.02 });
    scene.add(l, new THREE.AmbientLight(0xffd8b0, 0.8));
    const A = 2.64, k = kamera([-6.6, -0.24, 6.6, A - 0.24], 0.95, [0, SKRÅ[1]], 60);
    ud.reol = await foto(scene, k, 2000, 400, 0.6);
    ud['reol-lille'] = await foto(scene, k, 1400, 280, 0.55);
  }
  // Ryggen på en bog, der ikke er bygget endnu: gråt læder med to bånd. Navnet er HTML
  if (vil('ryg')) {
    const c = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: 256, height: 1024 })), [f, t] = c.map((x) => x.getContext('2d'));
    f.fillStyle = '#565d70'; f.fillRect(0, 0, 256, 1024);
    t.fillStyle = t.createPattern(narv, 'repeat'); t.fillRect(0, 0, 256, 1024);
    for (const y of [110, 914]) {
      f.fillStyle = 'rgba(0, 0, 0, 0.35)'; f.fillRect(0, y + 16, 256, 8);
      t.fillStyle = 'rgb(240, 120, 0)'; t.fillRect(0, y - 16, 256, 32);
      f.fillStyle = '#c9c3b0'; t.fillStyle = 'rgb(150, 80, 150)';
      for (const u of [f, t]) for (const d of [-30, 26]) u.fillRect(0, y + d, 256, 5);
    }
    const m = new THREE.MeshStandardMaterial({ map: ejer.farve(c[0]), bumpMap: ejer.tal(c[1]), roughnessMap: ejer.tal(c[1]), metalnessMap: ejer.tal(c[1]), bumpScale: 3, metalness: 1, envMap: rum });
    const g = new THREE.CylinderGeometry(0.28, 0.28, 1.9, 40, 1, true, -Math.PI / 2, Math.PI);
    g.scale(1, 1, 0.55);
    const ryg = new THREE.Mesh(g, m), scene = new THREE.Scene();
    ryg.position.y = HØJ / 2;
    scene.environmentIntensity = 0.05;
    lamper(scene, 0.9);
    scene.add(ryg);
    ud.ryg = await foto(scene, kamera([-0.28, HØJ / 2 - 0.95, 0.28, HØJ / 2 + 0.95], 0, [0, 0]), 100, 340, 0.6);
  }
  // Ovalen males over med læder: tegnOmslag tegner den altid, så den lades ude ved at springe dens streger over
  function tegnUdenOval(b, tom) {
    const P = CanvasRenderingContext2D.prototype, gem = { ellipse: P.ellipse, drawImage: P.drawImage, arc: P.arc };
    const k = 1536 / 1000;
    let iOval = false;
    // Alt, der hører til ovalen, tegnes med ellipse(), et billede eller perlerne (små cirkler med radius 4,6)
    P.ellipse = function () { gem.arc.call(this, -9999, -9999, 0.01, 0, 7); iOval = true; };
    P.arc = function (x, y, r, ...a) { return Math.abs(r - 4.6 * k) < 0.01 ? gem.arc.call(this, -9999, -9999, 0.01, ...a) : gem.arc.call(this, x, y, r, ...a); };
    P.drawImage = function (...a) { if (!iOval) gem.drawImage.apply(this, a); };
    try { return H.tegnOmslag(b, tom, narv, 1536); } finally { Object.assign(P, gem); }
  }
  tegner.dispose();
  return ud;
}, valgte);
for (const [navn, data] of Object.entries(billeder)) {
  const f = Buffer.from(data, 'base64');
  writeFileSync(new URL(`${navn}.webp`, MAPPE), f);
  console.log(navn, Math.round(f.length / 100) / 10, 'KB');
}
await b.close();
