// Bordet i Lys og farver fra Blender (js/lys/bord-blender.js): Alle får det, ?lysbord=gammel viser det gamle og henter intet, tabletten henter
// kun de små udgaver, hullet i pladen er præcis det, strålen går igennem, de bløde pletter følger kilderne, rammen glider med væggen, bordets lys
// dæmpes med lampen, det gamle bord kommer frem, hvis modellen ikke kan hentes, eller modulet er langsomt, og på et langsomt net sker intet uset.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f) => side.waitForFunction(f, null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const DELE = ['bord', 'spraekke_lak', 'spraekke_metal', 'prisme_lak', 'prisme_metal', 'vaegv_metal', 'vaegh_metal', 'braender_lak', 'braender_metal', 'lampe_lak', 'lampe_metal', 'roer_lak', 'roer_metal', 'spejl_lak', 'spejl_metal', 'skaal_lak', 'ske_lak', 'ske_metal'];

// gammel: med ?lysbord=gammel. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { gammel = false, bryd = null, langsom = null } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { stregkode: { taget: 1 } } })));
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/(strom|lys)\/|bord-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/(strom|lys)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  await side.goto(`${ADRESSE}/?test${gammel ? '&lysbord=gammel' : ''}#lys`);
  if (langsom) await vent(side, () => Boolean(window.atomlabTest?.lys));
  else await vent(side, () => window.atomlabTest?.lys?.synlig());
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); });
  return { side, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
// Navnene på modellens net, der ses lige nu, og hvor mange net der ses i alt
const former = (side) => side.evaluate(() => {
  const navne = [];
  let antal = 0;
  window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { antal++; if (o.name) navne.push(o.name); } });
  return { navne: navne.sort(), antal };
});
const har = (f, navne) => navne.every((n) => f.navne.includes(n));
const antal = (f, navn) => f.navne.filter((n) => n === navn).length;

const gammel = await åbn(PC, { gammel: true });
const gl = await former(gammel.side);
tjek('?lysbord=gammel viser det gamle bord og henter intet af det nye',
  gammel.hentet.length === 0 && !gl.navne.some((n) => DELE.includes(n)) && await gammel.side.evaluate(() => atomlabTest.lys.blender() === null), JSON.stringify([gammel.hentet, gl.navne]));
await gammel.luk();

const pc = await åbn(PC);
const s = pc.side;
const nyt = await former(s);
tjek('uden noget i adressen står modellens dele på bordet (tre stativer til rør og seks skåle i laboratoriet), og det fylder under 1,2 MB',
  har(nyt, DELE) && antal(nyt, 'roer_metal') === 3 && antal(nyt, 'skaal_lak') === 6 && antal(nyt, 'ske_lak') === 6 && pc.bytes() > 2e5 && pc.bytes() < 1.2e6, JSON.stringify([nyt.navne, pc.bytes()]));

// Stråler langs x gennem pladen: lige inden for hullets kanter (z ±0,04, y 1,48-2,32) er der frit, og lige uden for er der plade
const huller = await s.evaluate(() => {
  const { scene } = window.scene3d.verden;
  scene.updateMatrixWorld(true);
  const net = ['spraekke_lak', 'spraekke_metal'].map((n) => scene.getObjectByName(n));
  const bord = net[0].parent;
  const ramt = (y, z) => {
    const fra = bord.localToWorld(new THREE.Vector3(-2.6, y, z)), til = bord.localToWorld(new THREE.Vector3(-1.2, y, z));
    return new THREE.Raycaster(fra, til.sub(fra).normalize(), 0, 1.4).intersectObjects(net, false).length > 0;
  };
  const E = 0.004, ud = [];
  const prøv = (y, z, skal) => { if (ramt(y, z) !== skal) ud.push([+y.toFixed(3), +z.toFixed(3), skal]); };
  for (const y of [1.48 + E, 1.65, 1.9, 2.15, 2.32 - E]) for (const kant of [-1, 1]) {
    prøv(y, kant * (0.04 - E), false);
    prøv(y, kant * (0.04 + E), true);
  }
  for (const z of [-0.03, 0, 0.03]) {
    prøv(1.48 - E, z, true);
    prøv(2.32 + E, z, true);
  }
  return ud;
});
tjek('hullet i pladen er præcis dér, hvor strålen går igennem (z ±0,04 og y 1,48-2,32)', huller.length === 0, JSON.stringify(huller));

// Kilderne: en blød plet under hver, som følger med, når kilden flyttes
const pletter = () => s.evaluate(() => {
  const net = window.scene3d.verden.scene.getObjectByName('pletter');
  const m = new THREE.Matrix4(), v = new THREE.Vector3();
  const ud = [];
  for (let i = 0; i < net.count; i++) {
    net.getMatrixAt(i, m);
    v.setFromMatrixPosition(m);
    if (m.elements[0] > 0) ud.push([+v.x.toFixed(2), +v.z.toFixed(2)]);
  }
  return { ud, synlige: atomlabTest.lys.blender().pletter, lys: atomlabTest.lys.blender().lys };
});
// (lampen står foran sprækken fra start. Røret med neon bytter plads med den)
const førBytte = await pletter();
await s.evaluate(() => { atomlabTest.lys.vælgKilde('neon'); atomlabTest.lys.spol(6); });
const byttet = await pletter();
const steder = await s.evaluate(async () => { const { KILDE } = await import('/js/lys/bord.js'); return { kilde: [KILDE.x, KILDE.z] }; });
const ved = (l, [x, z]) => l.some(([a, c]) => Math.hypot(a - x, c - z) < 0.05);
const nye = byttet.ud.filter((x) => !ved(førBytte.ud, x)), væk = førBytte.ud.filter((x) => !ved(byttet.ud, x));
tjek('der er en blød plet under hver kilde og skål, og når røret med neon bytter plads med lampen, følger pletterne med',
  førBytte.synlige === 12 && førBytte.ud.length === 12 && byttet.ud.length === 12 && ved(byttet.ud, steder.kilde) && nye.length === 1 && væk.length === 1, JSON.stringify({ nye, væk, førBytte, byttet }));

// Regnbuen er på væggen, så lampen er dæmpet, og bordets bagte lys er dæmpet lige så meget
await s.evaluate(() => { atomlabTest.lys.vælgKilde('lampe'); atomlabTest.lys.spol(6); });
const dæmp = await s.evaluate(async () => {
  const { verden } = window.scene3d;
  let lampe = 0;
  verden.scene.traverseVisible((o) => { if (o.isSpotLight && o.castShadow) lampe = Math.max(lampe, o.intensity); });
  return { lys: atomlabTest.lys.blender().lys, lampe, vist: atomlabTest.lys.bord().vist };
});

// "Elektronens trin": pladen og prismet er væk, og deres mørke i bordet også. Trin 4: rammen glider med væggens halvdele, og mørket toner væk
await s.evaluate(() => { atomlabTest.lys.startTrin(); atomlabTest.lys.spol(4); atomlabTest.lys.vælgFald(3); atomlabTest.lys.spol(3); });
const trin = await s.evaluate(() => atomlabTest.lys.blender().dele);
await s.evaluate(() => { atomlabTest.lys.lukTrin(); atomlabTest.lys.spol(3); });
const tilbage = await s.evaluate(() => atomlabTest.lys.blender().dele);
await s.evaluate(() => { atomlabTest.lys.startTur(); atomlabTest.lys.spol(6); });
const tændt = await s.evaluate(() => atomlabTest.lys.blender().lys); // (trin 1: flammen uden salt, så intet på væggen)
await s.evaluate(() => { document.querySelectorAll('#lys .fl-prik')[3].click(); atomlabTest.lys.spol(1); });
const åben = await s.evaluate(() => {
  const { scene } = window.scene3d.verden;
  scene.updateMatrixWorld(true);
  const x = (n) => scene.getObjectByName(n).parent.position.x; // halvdelen, rammen sidder på
  return { åben: atomlabTest.lys.bord().åben, dele: atomlabTest.lys.blender().dele, v: x('vaegv_metal'), h: x('vaegh_metal') };
});
tjek('mens regnbuen står på væggen, er bordets bagte lys dæmpet lige så meget som lampen, og i trin 1 er det lyst igen', dæmp.vist === 'lampe' && dæmp.lys < 0.3 && Math.abs(dæmp.lampe / dæmp.lys - 3.4) < 0.1 && tændt > 0.6, JSON.stringify([dæmp, tændt]));
tjek('"Elektronens trin" fjerner pladens mørke i bordet og giver det igen bagefter', trin[0] === 0 && tilbage[0] === 1 && tilbage[1] === 1, JSON.stringify([trin, tilbage]));
tjek('når væggen åbner sig til Solens kant, glider dens ramme med, og væggens mørke i bordet toner væk',
  åben.åben > 0.2 && åben.åben < 1 && Math.abs(åben.dele[1] - (1 - åben.åben)) < 0.08 && Math.abs(åben.v + 7.5 * åben.åben) < 0.05 && Math.abs(åben.h - 7.5 * åben.åben) < 0.05, JSON.stringify(åben));
await pc.luk();

const tablet = await åbn(TABLET);
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB',
  har(await former(tablet.side), DELE) && tablet.hentet.includes('lysbord-lille.glb') && tablet.hentet.every((n) => n === 'bord-blender.js' || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await tablet.luk();

// Kan modellen ikke hentes, kommer det gamle bord frem, og det virker
const brudt = await åbn(PC, { bryd: '**/lysbord.glb' });
const kom = await former(brudt.side);
const virker = await brudt.side.evaluate(() => { atomlabTest.lys.vælgKilde('lampe'); atomlabTest.lys.spol(6); return { fremme: atomlabTest.lys.fremme(), på: atomlabTest.lys.blender().på }; });
tjek('kan modellen ikke hentes, kommer det gamle bord frem, og regnbuen når væggen', kom.antal === gl.antal && !kom.navne.some((n) => DELE.includes(n)) && virker.fremme && !virker.på, JSON.stringify([kom, gl.antal, virker]));
await brudt.luk();

// En langsom forbindelse: Der står intet halvt på bordet. Man kan forlade delen imens, og når man kommer igen, er bordet der
const langsom = await åbn(PC, { langsom: '**/lysbord.glb' });
const imens = await langsom.side.evaluate(() => { atomlabTest.lys.spol(1); return { synlig: atomlabTest.lys.synlig() }; });
await langsom.side.evaluate(() => { location.hash = '#hjem'; });
await vent(langsom.side, () => !atomlabTest.lys.opdateres());
langsom.giv();
await langsom.side.waitForTimeout(800);
const imellem = await former(langsom.side);
await langsom.side.evaluate(() => { location.hash = '#lys'; });
const fremme = await vent(langsom.side, () => atomlabTest.lys.synlig() && atomlabTest.lys.blender().på);
tjek('mens modellen hentes, står der intet på bordet, og forlader man delen og kommer igen, står det hele der',
  !imens.synlig && !imellem.navne.some((n) => DELE.includes(n)) && fremme && har(await former(langsom.side), DELE), JSON.stringify([imens, imellem.navne, fremme]));
await langsom.luk();

// … også midt i turen: "Næste ›" i trin 1 venter med at vise de tre salte, til bordet er der, og i trin 4 er skiltene om Solen væk så længe
const tur = await åbn(PC, { langsom: '**/lysbord.glb' });
await tur.side.evaluate(() => { atomlabTest.lys.startTur(); document.querySelectorAll('#lys .fl-prik')[3].click(); });
const skilte = await vent(tur.side, () => document.querySelector('#lys .fl-skilte') && getComputedStyle(document.querySelector('#lys .fl-skilte')).opacity === '0');
await tur.side.evaluate(() => { document.querySelectorAll('#lys .fl-prik')[0].click(); [...document.querySelectorAll('#lys .forløb-linje button')].find((x) => x.textContent.startsWith('Næste')).click(); });
await tur.side.waitForTimeout(2200); // (længere end mellem to af saltene)
const venter = await tur.side.evaluate(() => ({ trin: atomlabTest.lys.trin(), salt: atomlabTest.lys.bord().salt, synlig: atomlabTest.lys.synlig(), prøvet: atomlabTest.lys.prøvet().length }));
tur.giv();
const alleTre = await vent(tur.side, () => { if (atomlabTest.lys.synlig()) atomlabTest.lys.spol(0.3); return atomlabTest.lys.prøvet().length === 3; });
tjek('på et langsomt net venter "Næste ›" i turen med at vise saltene, til bordet er fremme, og skiltene om Solen venter også',
  skilte && venter.trin === 'salte' && venter.salt === null && !venter.synlig && venter.prøvet === 0 && alleTre, JSON.stringify([skilte, venter, alleTre]));
await tur.luk();

// Er selve modulet for længe undervejs (ikke kun .glb-filen), kommer det gamle bord frem og bliver stående, og næste gang står det nye der. Før
// 24. december 2026 startede uret først, når modulet var kommet, så der stod aldrig noget
const sen = await åbn(PC, { langsom: '**/lys/bord-blender.js' });
const senFør = await sen.side.evaluate(() => atomlabTest.lys.synlig());
const senKom = await vent(sen.side, () => atomlabTest.lys.synlig());
sen.giv();
await sen.side.waitForTimeout(2500);
const senBliver = await former(sen.side);
await sen.side.evaluate(() => { location.hash = '#hjem'; });
await vent(sen.side, () => !atomlabTest.lys.opdateres());
await sen.side.evaluate(() => { location.hash = '#lys'; });
const senNy = await vent(sen.side, () => atomlabTest.lys.synlig() && atomlabTest.lys.blender().på);
tjek('er modulet langsomt, kommer det gamle bord frem og bliver stående, og næste gang står det nye der',
  !senFør && senKom && !senBliver.navne.some((n) => DELE.includes(n)) && senNy && har(await former(sen.side), DELE), JSON.stringify([senFør, senKom, senBliver.navne, senNy]));
await sen.luk();

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
