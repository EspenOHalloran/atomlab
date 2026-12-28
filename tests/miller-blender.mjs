// Bordet, stativet og apparaterne om Millers glas fra Blender (js/liv/opstilling-blender.js), som alle får: Med ?miller=gammel hentes intet,
// tabletten henter kun de små udgaver, budgettet holder, bordet dækker ikke bøjningen, gnisten og varmen lyser på tingene, skiltene står inden
// for scenen, det enkle bord kommer frem, hvis filen eller modulet mangler, og på et langsomt net står der intet halvt, og ugen venter.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const TELEFON = { viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true };
const DELE = ['bord', 'ting_lak', 'ting_metal', 'varme_vaev'];
const vent = (side, f, arg = null) => side.waitForFunction(f, arg, { timeout: 40000, polling: 100 }).then(() => true, () => false);

async function åbn(valg, { gammel = false, bryd = null, langsom = null } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { begyndelsen: { taget: 1 } } })));
  const side = await ctx.newPage();
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/(strom|miller)\/|opstilling-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/miller\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) {
    const kom = new Promise((f) => { giv = f; });
    await side.route(langsom, async (r) => { await kom; await r.continue(); });
  }
  // Reservens ur (6 s, js/blender/hent.js) får 60 s: Har maskinen travlt, når fire sider ellers ikke at hente modellen, og så står det enkle bord der
  await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${gammel ? '&miller=gammel' : ''}#begyndelsen`);
  await vent(side, () => window.atomlabTest?.aktiv?.() === 'begyndelsen' && atomlabTest.begyndelsen?.vist() === 'opstilling');
  if (!langsom) await vent(side, () => atomlabTest.begyndelsen.opstilling().synlig);
  await side.evaluate(async () => { window.verden = (await import('/js/scene3d.js')).verden; window.THREE = await import('three'); });
  return { side, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
const navne = (side) => side.evaluate(() => { const ud = []; window.verden.scene.traverse((o) => { if (o.name) ud.push(o.name); }); return ud; });
const har = (liste) => DELE.every((n) => liste.includes(n)) && !liste.includes('holder');
const ingen = (liste) => !DELE.some((n) => liste.includes(n)) && liste.includes('holder');

const [gammel, pc, tablet, telefon] = await Promise.all([åbn(PC, { gammel: true }), åbn(PC), åbn(TABLET), åbn(TELEFON)]);
tjek('med ?miller=gammel er bordet det enkle, og intet af det nye hentes', gammel.hentet.length === 0 && ingen(await navne(gammel.side)) && await gammel.side.evaluate(() => atomlabTest.begyndelsen.opstilling().blender === null), JSON.stringify(gammel.hentet));
await gammel.luk();
const s = pc.side;
tjek('bordet fra Blender er standard: Modellens dele står der i stedet for det enkle bord, og de nye filer fylder højst 0,35 MB', har(await navne(s)) && pc.bytes() > 1e5 && pc.bytes() <= 3.5e5, JSON.stringify([await navne(s), pc.bytes()]));
tjek('tabletten henter kun de små udgaver, og de nye filer fylder højst 0,25 MB', har(await navne(tablet.side)) && tablet.hentet.every((n) => n === 'opstilling-blender.js' || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() <= 2.5e5, JSON.stringify([tablet.hentet, tablet.bytes()]));

// Fra kameraet er der frit til bøjningen, vandet i den lille kolbe og den store kolbe
const frit = (side) => side.evaluate((DELE) => {
  const { scene, kamera } = window.verden;
  scene.updateMatrixWorld(true);
  const net = DELE.map((n) => scene.getObjectByName(n));
  return [[-7, -38.2], [-4, -36], [-10.5, -36], [-18, -34.8], [-21, -34], [0, -20], [6, 3], [-6, -6]].map(([x, y]) => {
    const til = new THREE.Vector3(...atomlabTest.begyndelsen.sted(x, y, 0.9)).sub(kamera.position);
    return new THREE.Raycaster(kamera.position.clone(), til.clone().normalize(), 0, til.length()).intersectObjects(net, false).length === 0;
  });
}, DELE);
const syn = await Promise.all([frit(s), frit(tablet.side), frit(telefon.side)]);
tjek('intet fra modellen dækker bøjningen, vandet, køleren eller den store kolbe på pc, tablet og telefon', syn.flat().every(Boolean), JSON.stringify(syn));
const skilte = await telefon.side.evaluate(() => {
  const v = document.getElementById('begyndelsenVindue').getBoundingClientRect();
  return atomlabTest.begyndelsen.opstilling().skilte.every((x) => x.b > 30 && x.x >= v.left && x.x + x.b <= v.right && x.y >= v.top && x.y + x.h <= v.bottom);
});
tjek('skiltene står inden for scenen på telefonen', skilte);
await Promise.all([tablet.luk(), telefon.luk()]);

// Gnisten og varmen lyser på tingene: lysstyrken i små felter, slukket og tændt (cm: vævet i skålen ved siden af kolben, stangen ved gnisten)
const lysPå = () => s.evaluate(() => {
  const { renderer, scene, kamera } = window.verden;
  const mål = new THREE.WebGLRenderTarget(640, 400);
  renderer.setRenderTarget(mål); renderer.render(scene, kamera); renderer.setRenderTarget(null);
  const ud = [[-22.2, -36.2, -1.2], [-12.6, 2, -5.5]].map((q) => {
    const v = new THREE.Vector3(...atomlabTest.begyndelsen.sted(...q)).project(kamera), px = new Uint8Array(4 * 25);
    renderer.readRenderTargetPixels(mål, Math.round((v.x + 1) * 320) - 2, Math.round((v.y + 1) * 200) - 2, 5, 5, px);
    let r = 0, bl = 0;
    for (let i = 0; i < 100; i += 4) { r += px[i]; bl += px[i + 2]; }
    return [r / 25, bl / 25];
  });
  mål.dispose();
  return ud;
});
const før = await lysPå();
await s.evaluate(() => { document.getElementById('begVarme').click(); document.getElementById('begGnist').click(); const B = atomlabTest.begyndelsen; B.spol(3); for (let i = 0; i < 80 && B.opstilling().lysstyrke < 0.9; i++) B.spol(0.05); });
const efter = await lysPå();
tjek('varmen gløder rødt i skålen, og gnisten lyser på stangen', efter[0][0] > før[0][0] + 8 && efter[1][1] > før[1][1] + 4, JSON.stringify([før, efter]));
await pc.luk();

// Mangler filen eller modulet, kommer det enkle bord frem, og ugen virker
const [brudte, langsom] = await Promise.all([
  Promise.all(['**/opstilling.glb', '**/liv/opstilling-blender.js'].map((bryd) => åbn(PC, { bryd }))),
  åbn(PC, { langsom: '**/opstilling.glb' }),
]);
const kom = await Promise.all(brudte.map(async ({ side, luk }) => {
  const liste = await navne(side);
  const t = await side.evaluate(() => { document.getElementById('begGnist').click(); document.getElementById('begUge').click(); atomlabTest.begyndelsen.spol(12); return atomlabTest.begyndelsen.opstilling(); });
  await luk();
  return ingen(liste) && t.synlig && !t.blender.på && t.dag === 7 && t.farve === 1;
}));
tjek('mangler filen eller modulet, kommer det enkle bord frem, og ugen kan spoles', kom.every(Boolean), JSON.stringify(kom));

// Et langsomt net: Der står intet halvt, og ugen begynder først, når den kan ses
{
  const { side, giv, luk } = langsom;
  // Turens indgang venter ikke på filen: Den går i gang med det enkle bord. Ud af turen midt i den venter laboratoriet på filen igen
  const tur = () => side.evaluate(() => { const B = atomlabTest.begyndelsen; B.startTur(); B.spol(1); const ud = { t: B.indgang()?.t, synlig: B.opstilling().synlig }; return ud; });
  const førFilen = { ...await tur(), enkelt: ingen(await navne(side)) };
  const ude = await side.evaluate(() => { const B = atomlabTest.begyndelsen; B.startTur(); B.spol(1); document.querySelector('#begyndelsen .fl-spring').click(); return { scene: B.vist(), synlig: B.opstilling().synlig, i: B.indgang() }; });
  const imens = await side.evaluate(() => { document.getElementById('begUge').click(); atomlabTest.begyndelsen.spol(3); const o = atomlabTest.begyndelsen.opstilling(); return { synlig: o.synlig, dag: o.dag, spoler: o.spoler, skilte: !document.getElementById('begSkilte').hidden }; });
  giv();
  const fremme = await vent(side, () => { const o = atomlabTest.begyndelsen.opstilling(); return o.synlig && o.blender.på; });
  const så = await side.evaluate(() => { atomlabTest.begyndelsen.spol(12); const o = atomlabTest.begyndelsen.opstilling(); return { dag: o.dag, skilte: !document.getElementById('begSkilte').hidden }; });
  tjek('mens filen hentes, står der hverken glas eller skilte, og ugen begynder først, når det hele er fremme', !imens.synlig && !imens.skilte && imens.dag === 0 && imens.spoler && fremme && så.dag === 7 && så.skilte, JSON.stringify([imens, fremme, så]));
  // Væk og tilbage igen: Det nye står der med det samme
  await side.evaluate(() => { atomlabTest.begyndelsen.vælgScene('hinde'); atomlabTest.begyndelsen.vælgScene('opstilling'); });
  tjek('væk til Boblerne og tilbage igen: Forsøget står der med det samme', await side.evaluate(() => { const o = atomlabTest.begyndelsen.opstilling(); return o.synlig && o.blender.på; }));
  const medFilen = { ...await tur(), nyt: har(await navne(side)) };
  tjek('turens indgang venter ikke på filen (det enkle bord), og når laboratoriet har hentet den, har indgangen bordet fra Blender', førFilen.t > 0.9 && førFilen.synlig && førFilen.enkelt && ude.scene === 'opstilling' && !ude.synlig && !ude.i && medFilen.t > 0.9 && medFilen.synlig && medFilen.nyt, JSON.stringify([førFilen, ude, medFilen]));
  await luk();
}
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
