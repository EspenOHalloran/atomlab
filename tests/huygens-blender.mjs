// Huygens-sonden fra Blender (js/maaner/huygens-blender.js), som alle får: Med ?huygens=gammel hentes intet, tabletten henter kun den
// lille udgave, folien brænder væk på vej ind og er hel igen ved Cassini, sonden ses foran Titans dis og lyser ikke hvidt, linerne når
// faldskærmen, turen virker til og med landingen (også med rolig bevægelse), tiden venter på et langsomt net, den gamle sonde kommer frem,
// hvis filen ikke kan hentes, og alt bliver ryddet op, når man går.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const RUM = ['skjold_lak', 'daeksel_lak'], FOLIE = ['folie_metal', 'vindue_lak'], DIS = ['modul_metal', 'modul_lak', 'bomme_metal'];
const vent = (side, f) => side.waitForFunction(f, null, { timeout: 60000, polling: 100 }).then(() => true, () => false);
const har = (l, navne) => navne.every((n) => l.includes(n));

// gammel: med ?huygens=gammel. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { tur = false, gammel = false, bryd = null, langsom = null } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { 'land-med-huygens': { taget: 1 } } })));
  const side = await ctx.newPage();
  side.setDefaultTimeout(60000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/huygens\/|huygens-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/huygens\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  await side.goto(`${ADRESSE}/?test${gammel ? '&huygens=gammel' : ''}${tur ? '&forloeb=land-med-huygens#solsystem' : '#solsystem:landhuygens'}`);
  await vent(side, () => window.atomlabTest?.solsystem?.fænomen?.()?.scenen);
  if (!langsom) await vent(side, () => atomlabTest.solsystem.fænomen().fremme());
  await side.evaluate(async () => {
    window.scene3d = await import('/js/scene3d.js');
    window.THREE = await import('three');
    window.F = () => atomlabTest.solsystem.fænomen();
    window.spol = (s) => { for (let i = 0; i < s / 0.05; i++) atomlabTest.solsystem.spol(0.05); };
    // Spoler turen ind, til Huygens er under km (højden over Titan)
    window.indTil = (km) => { for (let i = 0; i < 500 && !(F().scenen() === 'ind' && F().huygens().hIndgang < km) && F().scenen() !== 'ned'; i++) atomlabTest.solsystem.spol(0.05); };
    window.sonden = () => { let h = null; scene3d.verden.scene.traverseVisible((o) => { if (o.name === 'huygens') h = o; }); return h; };
    window.dele = () => { const n = []; let enkle = 0; sonden()?.traverseVisible((o) => { if (o.isMesh) { if (o.name) n.push(o.name); else enkle++; } }); return { navne: n, enkle }; };
  });
  return { side, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
// Billedet tegnes med og uden sonden. Giver, hvor meget midten af den ændrer sig (0-255), og hvor mange af dens pixel der er næsten hvide
const synlighed = (side) => side.evaluate(async () => {
  const { verden: { renderer: r, scene, kamera } } = scene3d;
  const h = sonden();
  const mål = new THREE.WebGLRenderTarget(640, 400);
  const tag = () => { const d = new Uint8Array(640 * 400 * 4); r.setRenderTarget(mål); r.render(scene, kamera); r.readRenderTargetPixels(mål, 0, 0, 640, 400, d); r.setRenderTarget(null); return d; };
  const med = tag();
  const p = h.getWorldPosition(new THREE.Vector3()).project(kamera); // (først efter tegningen, så kameraet er på plads)
  h.visible = false;
  const uden = tag();
  h.visible = true;
  mål.dispose();
  const x = Math.round((p.x + 1) * 320), y = Math.round((p.y + 1) * 200);
  let sum = 0, n = 0, hvide = 0, ændret = 0;
  for (let i = 0; i < med.length; i += 4) {
    const d = Math.abs(med[i] - uden[i]) + Math.abs(med[i + 1] - uden[i + 1]) + Math.abs(med[i + 2] - uden[i + 2]);
    if (d > 12) { ændret++; if (Math.min(med[i], med[i + 1], med[i + 2]) > 235) hvide++; }
    const px = (i / 4) % 640, py = Math.floor(i / 4 / 640);
    if (Math.abs(px - x) <= 4 && Math.abs(py - y) <= 4) { sum += d / 3; n++; }
  }
  return { forskel: Math.round(sum / n), ændret, hvide };
});

// Det lyseste punkt (lineært, som gløden måler det) på hver af Cassinis tre dele, set fra 12 sider: kroppen, parabolen og stangen
const cassinisLys = (side) => side.evaluate(() => {
  const { verden: { renderer: r, scene, kamera } } = scene3d;
  let c = null; // (gruppen med stangen, der er 90 gange så lang som tyk)
  scene.traverseVisible((o) => { const p = o.geometry?.parameters; if (p?.radiusTop && Math.abs(p.height / p.radiusTop - 90) < 0.1) c = o.parent; });
  if (!c) return [];
  const s = c.children[0].geometry.parameters.height / 2.2, N = 160, m = c.getWorldPosition(new THREE.Vector3());
  const k = new THREE.PerspectiveCamera(kamera.fov, 1, s * 0.1, s * 200), mål = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType }), d = new Float32Array(N * N * 4);
  const skjult = [];
  scene.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.parent !== c) skjult.push(o); });
  for (const o of skjult) o.visible = false;
  const ud = c.children.map((del) => {
    for (const o of c.children) o.visible = o === del;
    let max = 0;
    for (let i = 0; i < 12; i++) {
      const om = (i / 6) * Math.PI * 2, op = i < 6 ? 0.35 : -0.35;
      k.position.set(Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op)).multiplyScalar(s * 14).add(m);
      k.lookAt(m);
      r.setRenderTarget(mål); r.clear(); r.render(scene, k); r.readRenderTargetPixels(mål, 0, 0, N, N, d);
      for (let j = 0; j < d.length; j += 4) max = Math.max(max, 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]);
    }
    return Math.round(max * 100) / 100;
  });
  r.setRenderTarget(null);
  for (const o of [...c.children, ...skjult]) o.visible = true;
  mål.dispose();
  return ud;
});

async function gammelOgNy() {
  const før = await åbn(PC, { gammel: true });
  const gl = await før.side.evaluate(() => ({ dele: dele(), ny: F().blender() }));
  tjek('?huygens=gammel: de enkle former vises, og der hentes intet af det nye', før.hentet.length === 0 && gl.ny === null && gl.dele.enkle === 5 && !gl.dele.navne.length, JSON.stringify([før.hentet, gl]));
  await før.luk();

  const pc = await åbn(PC), s = pc.side;
  const start = await s.evaluate(() => dele());
  tjek('uden noget i adressen: ved Cassini er skjoldet, dækslet og folien fra Blender, og filen fylder under 0,7 MB',
    har(start.navne, [...RUM, ...FOLIE]) && start.enkle === 0 && pc.hentet.includes('huygens.glb') && !pc.hentet.includes('huygens-lille.glb') && pc.bytes() > 3e5 && pc.bytes() < 7e5, JSON.stringify([start, pc.hentet, pc.bytes()]));
  const lys = await synlighed(s);
  const lysest = await cassinisLys(s);
  tjek('Cassini gløder ikke: parabolen, stangen og kroppen holder sig under gløden (0,74) fra alle sider', lysest.length === 3 && lysest.every((l) => l > 0.3 && l < 0.74), JSON.stringify(lysest));

  await s.evaluate(() => { F().slip(); indTil(1265); });
  const hel = await s.evaluate(() => ({ d: dele().navne, b: F().blender().rum.brændt }));
  await s.evaluate(() => indTil(430));
  const væk = await s.evaluate(() => ({ d: dele().navne, b: F().blender().rum.brændt, h: F().huygens().hIndgang }));
  // (disen lagde sig før over sonden fra ca. 400 km og dækkede den helt under ca. 250 km)
  await s.evaluate(() => indTil(200));
  const iDis = await synlighed(s), hDis = await s.evaluate(() => F().huygens().hIndgang);
  tjek('på vej ind brænder folien væk, og skjoldet og dækslet er tilbage', har(hel.d, FOLIE) && hel.b < 0.05 && væk.b === 1 && har(væk.d, RUM) && !væk.d.some((n) => FOLIE.includes(n)), JSON.stringify([hel, væk]));
  tjek('200 km oppe ses sonden foran Titans dis (og ikke bag den)', hDis <= 200 && iDis.forskel > 25 && iDis.ændret > 300, JSON.stringify([hDis, iDis]));
  tjek('sonden lyser ikke hvidt, hverken ved Cassini eller på vej ind', lys.ændret > 50 && lys.hvide === 0 && iDis.hvide === 0, JSON.stringify([lys, iDis]));

  // Faldskærmen: modulet, linerne og lampen
  await s.evaluate(() => { F().tilNed(20); spol(0.5); });
  const ned = await s.evaluate(() => {
    const h = sonden();
    let l = null, skærm = null;
    h.traverseVisible((o) => { if (o.isLineSegments) l = o; });
    h.parent.children.forEach((o) => { if (o !== h && o.children.some((q) => q.isLineSegments)) skærm = o; });
    const a = l.geometry.attributes.position, v = new THREE.Vector3(), m = skærm.getWorldPosition(new THREE.Vector3());
    l.updateWorldMatrix(true, false);
    return { d: dele(), lampe: F().blender().ned.lampe, afstand: Math.max(...[1, 3, 5].map((i) => l.localToWorld(v.fromBufferAttribute(a, i)).distanceTo(m))) };
  });
  await s.evaluate(() => { F().tilNed(0.5); spol(0.1); });
  const lampe = await s.evaluate(() => [F().blender().ned.lampe, F().ned().lampe]);
  tjek('i faldskærmen er det modulet, linerne når faldskærmens samlingspunkt, og lampen lyser først under 700 m', har(ned.d.navne, DIS) && !ned.d.navne.some((n) => RUM.includes(n)) && ned.afstand < 0.01 && ned.lampe === 0 && lampe[0] === 1 && lampe[1], JSON.stringify([ned, lampe]));
  await s.evaluate(() => { F().tilNed(0.1); spol(25); });
  const land = await s.evaluate(() => ({ ...F().ned(), billede: F().jorden().vist, d: dele().navne }));
  tjek('Huygens lander og står stille, og billedet fra jorden kommer frem', land.landet && land.stille && land.hul && land.billede && har(land.d, DIS), JSON.stringify([land.landet, land.stille, land.hul, land.billede, land.d]));

  // Tilbage til Cassini: folien er hel igen
  await s.evaluate(() => { F().tilCassini(); spol(0.1); });
  const igen = await s.evaluate(() => ({ d: dele().navne, b: F().blender().rum.brændt }));
  tjek('tilbage ved Cassini er folien hel igen', har(igen.d, [...RUM, ...FOLIE]) && igen.b === 0, JSON.stringify(igen));

  // Frem og tilbage mellem Saturn og turen: Der må ikke blive flere former i hukommelsen
  const runde = async () => {
    await s.evaluate(() => { location.hash = '#solsystem:saturn'; });
    await vent(s, () => !atomlabTest.solsystem.fænomen()?.scenen);
    await s.evaluate(() => { location.hash = '#solsystem:landhuygens'; });
    await vent(s, () => atomlabTest.solsystem.fænomen()?.scenen && atomlabTest.solsystem.fænomen().blender());
    await s.evaluate(() => { F().tilNed(20); spol(0.2); F().tilCassini(); spol(0.2); });
    await s.waitForTimeout(300);
    return s.evaluate(() => ({ ...scene3d.verden.renderer.info.memory }));
  };
  const m1 = await runde();
  await runde();
  const m3 = await runde();
  tjek('når man går og kommer igen, bliver der ikke flere former og billeder i hukommelsen', m3.geometries <= m1.geometries && m3.textures <= m1.textures, JSON.stringify([m1, m3]));
  await pc.luk();
}

async function tablet() {
  const t = await åbn(TABLET);
  const d = await t.side.evaluate(() => dele());
  tjek('tabletten henter kun den lille udgave, højst 0,3 MB', har(d.navne, [...RUM, ...FOLIE]) && t.hentet.includes('huygens-lille.glb') && !t.hentet.includes('huygens.glb') && t.bytes() > 1e5 && t.bytes() <= 3e5, JSON.stringify([t.hentet, t.bytes()]));
  await t.luk();
}

async function rolig() {
  const r = await åbn({ ...PC, reducedMotion: 'reduce' });
  const ud = await r.side.evaluate(() => {
    F().slip();
    indTil(430);
    const ind = { b: F().blender().rum.brændt, d: dele().navne, skær: F().skær() };
    for (let i = 0; i < 200 && F().scenen() !== 'ned'; i++) atomlabTest.solsystem.spol(0.05);
    spol(0.2);
    return { ind, fase: F().scenen(), d: dele().navne };
  });
  tjek('med rolig bevægelse virker turen også: folien er væk uden det store skær, og modulet hænger i faldskærmen', ud.ind.b === 1 && !ud.ind.skær && har(ud.ind.d, RUM) && ud.fase === 'ned' && har(ud.d, DIS), JSON.stringify(ud));
  await r.luk();
}

// Kan filen ikke hentes, kommer den gamle sonde frem, og turen virker
async function brudt() {
  const x = await åbn(PC, { bryd: '**/huygens.glb' });
  const ud = await x.side.evaluate(() => { const d = dele(); F().tilNed(0.1); spol(25); return { d, ny: F().blender(), landet: F().ned().landet, lampe: F().ned().lampe, ned: dele() }; });
  tjek('kan filen ikke hentes, kommer den gamle sonde frem, og den lander', ud.d.enkle === 5 && !ud.d.navne.length && ud.ny === null && ud.landet && ud.lampe && ud.ned.enkle >= 3, JSON.stringify(ud));
  await x.luk();
}

// Et langsomt net: "Slip Huygens" trykkes, før sonden er hentet. Tiden venter, og turen går i gang, når den er fremme
async function langsom() {
  const l = await åbn(PC, { langsom: '**/huygens.glb' });
  const imens = await l.side.evaluate(() => { const før = F().fremme(); F().slip(); spol(8); return { før, fase: F().scenen(), d: dele(), ned: F().rumVist(), fremme: F().fremme() }; });
  l.giv();
  const kom = await vent(l.side, () => F().fremme());
  const efter = await l.side.evaluate(() => ({ fase: F().scenen(), d: dele(), ny: Boolean(F().blender()) }));
  await l.side.evaluate(() => indTil(1200));
  const videre = await l.side.evaluate(() => F().scenen());
  tjek('et langsomt net: trykker man "Slip Huygens" imens, venter turen, og den går i gang, når sonden er fremme',
    !imens.før && !imens.fremme && imens.fase === 'slip' && imens.d.enkle === 0 && !imens.d.navne.length && kom && efter.ny && ['slip', 'rejse'].includes(efter.fase) && har(efter.d.navne, RUM) && videre === 'ind', JSON.stringify([imens, kom, efter, videre]));
  await l.luk();
}

// Modulet selv er langsomt, og man trykker "Næste ›" igen og igen i turen. Trin 1 må ikke gå videre, før der er en sonde at se
async function langsomtModul() {
  const l = await åbn(PC, { tur: true, langsom: '**/huygens-blender.js' });
  await vent(l.side, () => F().kører());
  const set = [];
  for (let i = 0; i < 40; i++) {
    const nu = await l.side.evaluate(() => { document.querySelector('#solsystem [data-nav="næste"]')?.click(); return { fremme: F().fremme(), trin: F().trin(), fase: F().fase(), enkle: dele().enkle }; });
    set.push(nu);
    if (nu.trin !== 'slip' || nu.fase === 'så') break;
    await l.side.waitForTimeout(300);
  }
  const uset = set.filter((n) => !n.fremme && (n.trin !== 'slip' || n.fase === 'så')), sidst = set[set.length - 1];
  l.giv();
  await l.side.waitForTimeout(1500);
  const efter = await l.side.evaluate(() => ({ ny: F().blender(), fremme: F().fremme() }));
  tjek('er modulet langsomt, kommer den gamle sonde frem, før "Næste ›" i turen går videre, og den bliver, når modulet kommer', set.length > 3 && !uset.length && sidst.fremme && efter.fremme && efter.ny === null, JSON.stringify([set.length, uset[0], sidst, efter]));
  await l.luk();
}

await Promise.all([gammelOgNy(), langsomtModul(), (async () => { await langsom(); await tablet(); await rolig(); await brudt(); })()]);
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
