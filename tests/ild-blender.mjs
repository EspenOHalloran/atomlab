// Bordet i Ild fra Blender (js/ild/bord-blender.js), som alle får: Med ?ildbord=gammel hentes intet, tabletten henter kun de små udgaver,
// luftringens vindue står foran hullet, når den er åben, skålens underside (med duggen) er som før, de bløde pletter følger det, der står på
// bordet, det gamle bord kommer frem, hvis filen eller modulet mangler eller er langsomt, turens ure venter, til bordet kan ses,
// og introturen viser ikke "Henter bordet …".
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f, arg = null) => side.waitForFunction(f, arg, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const DELE = ['bord', 'stage_metal', 'stearin_lak', 'braender_lak', 'braender_metal', 'luftring_metal', 'slange_lak', 'hane_metal', 'greb_lak', 'pind_lak', 'skaal_metal', 'skaft_metal', 'slukker_metal', 'plade_lak', 'plade_glas', 'gryde_metal', 'laag_metal', 'pletter'];

// gammel: med ?ildbord=gammel. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { gammel = false, bryd = null, langsom = null, godTid = false, sted = 'ild' } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => { const taget = { taget: 1 }; localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { ild: taget, ild2: taget, ild3: taget, 'knaldgas-varme': taget, knaldgas: taget } })); });
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/strom\/|billeder\/ild\/(ildbord|lys)|bord-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/strom\/|billeder\/ild\/(ildbord|lys)/.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // Det, der sker, mens filen er undervejs, skal kunne nås, også når maskinen har travlt: Nødløsningens ur (6 s, VENT i js/blender/hent.js) får 60 s
  if (godTid) await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${gammel ? '&ildbord=gammel' : ''}#${sted}`);
  if (langsom) await vent(side, () => Boolean(window.atomlabTest?.ild));
  else await vent(side, () => window.atomlabTest?.ild?.tilstand().synlig);
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); });
  return { side, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
const navne = (side) => side.evaluate(() => { const ud = new Set(); window.scene3d.verden.scene.traverse((o) => { if (o.isMesh && o.name) ud.add(o.name); }); return [...ud]; });
const har = (liste) => DELE.every((n) => liste.includes(n));
const ingen = (liste) => !DELE.some((n) => liste.includes(n));
const synlig = (side) => side.evaluate(() => atomlabTest.ild.tilstand().synlig);
// Skålens underside i skeens egne koordinater: højden lige nedefra i 25 punkter
const underside = (side) => side.evaluate(() => {
  const T = atomlabTest.ild;
  T.vælgVærktøj('ske');
  T.spol(0.1);
  const { scene } = window.scene3d.verden;
  scene.updateMatrixWorld(true);
  let skål = null;
  scene.traverse((o) => { const p = o.geometry?.parameters; if (o.name === 'skaal_metal' || (o.isMesh && !o.isInstancedMesh && p?.radius === 0.5 && p.widthSegments === 24 && !o.material.transparent)) skål ??= o; });
  const ske = skål.parent, ud = [];
  for (const x of [-0.36, -0.18, 0, 0.18, 0.3]) for (const z of [-0.24, -0.12, 0, 0.12, 0.24]) {
    const fra = ske.localToWorld(new THREE.Vector3(x, -2, z)), til = ske.localToWorld(new THREE.Vector3(x, 0, z));
    const r = new THREE.Raycaster(fra, til.sub(fra).normalize(), 0, 4).intersectObject(skål, false)[0];
    ud.push(r ? +ske.worldToLocal(r.point).y.toFixed(3) : null);
  }
  T.vælgVærktøj('ske');
  return ud;
});

const [gammel, pc, tablet] = await Promise.all([åbn(PC, { gammel: true }), åbn(PC), åbn(TABLET)]);
tjek('med ?ildbord=gammel er bordet det gamle, og intet af det nye hentes', gammel.hentet.length === 0 && ingen(await navne(gammel.side)) && await gammel.side.evaluate(() => atomlabTest.ild.blender() === null), JSON.stringify(gammel.hentet));
const s = pc.side;
const nyt = await navne(s);
tjek('uden noget i adressen står modellens dele på bordet, og det fylder under 0,9 MB', har(nyt) && pc.bytes() > 3e5 && pc.bytes() < 9e5, JSON.stringify([DELE.filter((n) => !nyt.includes(n)), pc.bytes()]));
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB', har(await navne(tablet.side)) && tablet.hentet.includes('ildbord-lille.glb') && tablet.hentet.every((n) => n === 'bord-blender.js' || /-lille\./.test(n)) && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await tablet.luk();
const [u1, u2] = await Promise.all([underside(gammel.side), underside(s)]);
tjek('skålens underside er som før (højst 0,012 fra), så duggen ligger uden på den', u1.filter((y) => y !== null).length > 20 && u1.every((y, i) => (y === null) === (u2[i] === null) && Math.abs(y - u2[i]) < 0.012), JSON.stringify([u1, u2]));
await gammel.luk();

// Pletterne på bordet: kun under det, der står der
const pletter = () => s.evaluate(() => {
  const net = window.scene3d.verden.scene.getObjectByName('pletter'), m = new THREE.Matrix4(), ud = [];
  for (let i = 0; i < net.count; i++) { net.getMatrixAt(i, m); if (m.elements[0] > 0.01) ud.push(['stage', 'brænder', 'plade', 'låg', 'vandglas'][i]); }
  return ud.join(' ');
});
const vælg = (f, sek = 0.2) => s.evaluate(([f, sek]) => { atomlabTest.ild.vælgFlamme(f); atomlabTest.ild.spol(sek); }, [f, sek]);
const p1 = [await pletter()];
// Luftringen: En stråle forfra ind mod hullet i røret rammer ringen, når den er lukket, og røret bag vinduet, når den er åben
const forrest = (luft) => s.evaluate((luft) => {
  atomlabTest.ild.sætLuft(luft);
  atomlabTest.ild.spol(4);
  const { scene } = window.scene3d.verden;
  scene.updateMatrixWorld(true);
  const ring = scene.getObjectByName('luftring_metal'), midt = new THREE.Box3().setFromObject(ring).getCenter(new THREE.Vector3());
  const net = ['luftring_metal', 'braender_lak', 'braender_metal'].map((n) => scene.getObjectByName(n));
  return new THREE.Raycaster(new THREE.Vector3(midt.x, midt.y, 3), new THREE.Vector3(0, 0, -1)).intersectObjects(net, false)[0]?.object.name;
}, luft);
await vælg('brænder');
p1.push(await pletter());
const ring = [await forrest(0), await forrest(1)];
tjek('luftringens vindue står foran hullet i røret, når den er åben, og ikke, når den er lukket', ring[0] === 'luftring_metal' && ring[1]?.startsWith('braender'), JSON.stringify(ring));
await vælg('gryde');
p1.push(await pletter());
await s.evaluate(() => { atomlabTest.ild.låg(); atomlabTest.ild.spol(2); });
p1.push(await pletter());
tjek('de bløde pletter følger det, der står på bordet, og lågets er væk, når låget er på gryden', p1.join('|') === 'stage|brænder|plade låg|plade', p1.join('|'));
await pc.luk();

// Mangler filen eller modulet, kommer det gamle bord frem, og det virker
const brudte = await Promise.all(['**/ildbord.glb', '**/ild/bord-blender.js'].map((bryd) => åbn(PC, { bryd })));
const kom = await Promise.all(brudte.map(async ({ side, luk }) => {
  const liste = await navne(side);
  const t = await side.evaluate(() => { const T = atomlabTest.ild; T.sluk('pust'); T.spol(2); return { ...T.tilstand(), på: T.blender().på }; });
  await luk();
  return ingen(liste) && t.synlig && !t.på && !t.lysBrænder;
}));
tjek('mangler filen eller modulet, kommer det gamle bord frem, og lyset kan pustes ud', kom.every(Boolean), JSON.stringify(kom));

// Et langsomt net. Filen: Der står intet halvt, og turen venter. Modulet: Det gamle bord kommer frem efter 6 sekunder og bliver stående
const [fil, modul, luft] = await Promise.all([åbn(PC, { langsom: '**/ildbord.glb', godTid: true }), åbn(PC, { langsom: '**/ild/bord-blender.js' }), åbn(PC, { langsom: '**/ildbord.glb', godTid: true })]);
const filen = async () => {
  await fil.side.evaluate(() => atomlabTest.ild.startTur());
  await fil.side.waitForTimeout(2600); // (længere end de 1,8 sekunder, før lyset bliver pustet ud)
  const imens = await fil.side.evaluate(() => { const t = atomlabTest.ild.tilstand(), lag = document.querySelector('#ild .fl-skilte'); return { synlig: t.synlig, brænder: t.lysBrænder, hændelse: t.hændelse, trin: atomlabTest.ild.trin(), skilte: lag ? getComputedStyle(lag).visibility : 'ingen' }; });
  fil.giv();
  const fremme = await vent(fil.side, () => atomlabTest.ild.tilstand().synlig && atomlabTest.ild.blender().på);
  const straks = await fil.side.evaluate(() => atomlabTest.ild.tilstand().lysBrænder);
  const pustet = await vent(fil.side, () => { atomlabTest.ild.spol(0.2); return !atomlabTest.ild.tilstand().lysBrænder; });
  tjek('mens filen hentes, er bordet og turens skilte skjult, og lyset bliver først pustet ud, når det kan ses', !imens.synlig && imens.trin === 'roeg' && imens.brænder && imens.hændelse === null && imens.skilte !== 'visible' && fremme && straks && pustet, JSON.stringify([imens, fremme, straks, pustet]));
  await fil.luk();
};
const næste = async () => {
  await luft.side.evaluate(() => { atomlabTest.ild.startTur2(); document.querySelectorAll('#ild .fl-prik')[1].click(); });
  await vent(luft.side, () => atomlabTest.ild.trin() === 'luft' && atomlabTest.ild.tilstand().flamme === 'brænder');
  await luft.side.evaluate(() => [...document.querySelectorAll('#ild .forløb-linje button')].find((x) => x.textContent.startsWith('Næste')).click());
  await luft.side.waitForTimeout(1500); // (længere end mellem to af trykkene på "Mere luft")
  const imens = await luft.side.evaluate(() => [atomlabTest.ild.luftTrin(), atomlabTest.ild.tilstand().synlig]);
  luft.giv();
  const alle = await vent(luft.side, () => atomlabTest.ild.tilstand().synlig && atomlabTest.ild.luftTrin() === 3);
  tjek('"Næste ›" i turen om flammens farve åbner først luftringen, når bordet er fremme', imens[0] === 0 && !imens[1] && alle, JSON.stringify([imens, alle]));
  await luft.luk();
};
const modulet = async () => {
  const før = await synlig(modul.side);
  const kom = await vent(modul.side, () => atomlabTest.ild.tilstand().synlig);
  modul.giv();
  await modul.side.waitForTimeout(1500);
  const bliver = ingen(await navne(modul.side)) && await synlig(modul.side);
  await modul.side.evaluate(() => { location.hash = '#hjem'; });
  await vent(modul.side, () => !atomlabTest.ild.opdateres());
  await modul.side.evaluate(() => { location.hash = '#ild'; });
  const ny = await vent(modul.side, () => atomlabTest.ild.tilstand().synlig && atomlabTest.ild.blender().på);
  tjek('er modulet langsomt, kommer det gamle bord frem og bliver stående, og næste gang står det nye der', !før && kom && bliver && ny && har(await navne(modul.side)), JSON.stringify([før, kom, bliver, ny]));
  await modul.luk();
};
await Promise.all([filen(), næste(), modulet()]);

// Introturen: Den første scene bygges bag startkortet. Er bordet undervejs, må delens "Henter bordet …" ikke ses, og scenen venter på bordet
const intro = await åbn(PC, { langsom: '**/ildbord.glb', godTid: true, sted: 'introtur:kort' });
const bjælken = await vent(intro.side, () => [...document.querySelectorAll('.hentebjaelke.vist')].some((e) => e.textContent.includes('Henter bordet')));
const underVejs = await intro.side.evaluate(() => ({ skjult: [...document.querySelectorAll('.hentebjaelke')].every((e) => getComputedStyle(e).display === 'none'), start: Boolean(document.querySelector('.intro-start:not([hidden])')), på: atomlabTest.ild.blender().på }));
intro.giv();
await intro.side.evaluate(() => { atomlabTest.introtur.begynd(); });
const kører = await vent(intro.side, () => atomlabTest.introtur.tilstand().fase === 'kører');
const første = await intro.side.evaluate(() => [atomlabTest.introtur.tilstand().id, atomlabTest.ild.blender().på, atomlabTest.ild.tilstand().synlig]);
tjek('introturen viser ikke "Henter bordet …", og dens første scene er bordet fra Blender', bjælken && underVejs.skjult && underVejs.start && !underVejs.på && kører && første[1] && første[2], JSON.stringify([bjælken, underVejs, kører, første]));
await intro.luk();

// Shaderne på forhånd: En skjult lampe tælles ikke med (før fik bordet 4 lamper i stedet for 1, og 9 shadere blev lavet igen, da det kom frem)
const lampen = await åbn(PC);
await vent(lampen.side, () => atomlabTest.ild.blender()?.på);
const nyeProgrammer = await lampen.side.evaluate(async () => {
  const THREE = await import('three');
  const { verden } = await import('/js/scene3d.js');
  const { lavShadereFørst } = await import('/js/solsystem/shadere.js');
  const gruppe = new THREE.Group(), gemt = new THREE.Group(), lampe = new THREE.PointLight(0xffffff, 1);
  const net = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ defines: { STANDARD: '', LAMPE_TEST: 1 } }));
  const inde = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  net.frustumCulled = false;
  gemt.add(lampe, inde);
  gemt.visible = gruppe.visible = false;
  gruppe.add(net, gemt);
  verden.scene.add(gruppe);
  const { programs } = verden.renderer.info, start = programs.length;
  await new Promise((færdig) => lavShadereFørst(gruppe, () => true, { alle: true, færdig }));
  const lavet = programs.length - start, skjult = !gruppe.visible && !gemt.visible && lampe.visible;
  gruppe.visible = true;
  verden.renderer.render(verden.scene, verden.kamera);
  const nye = programs.length - start - lavet;
  gruppe.removeFromParent();
  return { lavet, nye, skjult };
});
tjek('shaderne på forhånd passer til de lamper, der ses (skjulte lamper tælles ikke), og alt er skjult igen', nyeProgrammer.lavet >= 1 && nyeProgrammer.nye === 0 && nyeProgrammer.skjult, JSON.stringify(nyeProgrammer));
await lampen.luk();

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
