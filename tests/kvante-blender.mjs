// Kvantebænken fra Blender (js/kvante/baenk-blender.js): Alle får den, ?baenk=gammel viser den gamle, tabletten henter kun de små udgaver,
// sprækkerne i den nye væg er præcis dem, modellen regner med (også i skydernes yderpunkter), apparatet dæmpes sammen med lampen, lukkerne,
// måleren og karret følger med, og den gamle bænk kommer frem, hvis modellen ikke kan hentes, eller modulet er langsomt.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f) => side.waitForFunction(f, null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const DELE = ['bag_metal', 'bord', 'kilde_lak', 'kilde_metal', 'vaeg_lak', 'vaeg_metal'];

// gammel: med ?baenk=gammel. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { gammel = false, bryd = null, langsom = null } = {}) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/(strom|kvante)\/|baenk-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/(strom|kvante)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  await side.goto(`${ADRESSE}/?test${gammel ? '&baenk=gammel' : ''}#kvante`);
  if (langsom) await vent(side, () => Boolean(window.atomlabTest?.kvante));
  else await vent(side, () => atomlabTest.kvante?.synlig());
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); });
  return { side, hentet, bytes: () => bytes, giv };
}
// Navnene på modellens net, der ses lige nu, og hvor mange net der ses i alt
const former = (side) => side.evaluate(() => {
  const navne = [];
  let antal = 0;
  window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { antal++; if (o.name) navne.push(o.name); } });
  return { navne: navne.sort(), antal };
});
const har = (f, navne) => navne.every((n) => f.navne.includes(n));

const gammel = await åbn(PC, { gammel: true });
const gl = await former(gammel.side);
tjek('?baenk=gammel viser den gamle bænk og henter intet af den nye',
  gammel.hentet.length === 0 && !gl.navne.some((n) => DELE.includes(n)) && await gammel.side.evaluate(() => atomlabTest.kvante.blender() === null), JSON.stringify([gammel.hentet, gl.navne]));
await gammel.side.close();

const pc = await åbn(PC);
const s = pc.side;
const nyt = await former(s);
tjek('uden noget i adressen står modellens dele på bordet, og det fylder under 1,5 MB', har(nyt, DELE) && pc.bytes() > 3e5 && pc.bytes() < 1.5e6, JSON.stringify([nyt.navne, pc.bytes()]));

// Stråler langs x gennem væggen: lige inden for sprækkens kanter er der frit, og lige uden for er der væg. Hver sprække, i hele højden
const huller = await s.evaluate(() => {
  const k = atomlabTest.kvante;
  const { scene } = window.scene3d.verden;
  const ud = [];
  for (const [d, a0] of [[1, 0.25], [0.6, 0.1], [0.6, 0.45], [1.6, 0.1], [1.6, 0.45], [1, 0.25]]) {
    k.sæt({ d, a: a0 });
    k.spol(0.1);
    scene.updateMatrixWorld(true);
    const net = ['vaeg_lak', 'vaeg_metal'].map((n) => scene.getObjectByName(n));
    const bænk = net[0].parent;
    const ramt = (y, z) => {
      const fra = bænk.localToWorld(new THREE.Vector3(-1, y, z)), til = bænk.localToWorld(new THREE.Vector3(1, y, z));
      return new THREE.Raycaster(fra, til.sub(fra).normalize(), 0, 2).intersectObjects(net, false).length > 0;
    };
    const { a } = k.valg(); // (den bredde, der regnes med: Står sprækkerne tæt, er de højst så brede)
    let fejl = a > 0.05 ? 0 : 100;
    for (const side of [-1, 1]) for (const y of [0.22, 0.6, 0.9, 1.2, 1.58]) for (const kant of [-1, 1]) {
      if (ramt(y, side * d / 2 + kant * (a / 2 - 0.004))) fejl++;
      if (!ramt(y, side * d / 2 + kant * (a / 2 + 0.004))) fejl++;
    }
    ud.push(fejl);
  }
  return ud;
});
tjek('sprækkerne i den nye væg er præcis så brede og står præcis dér, hvor modellen regner med dem (også i skydernes yderpunkter)', huller.every((n) => n === 0), JSON.stringify(huller));

const skud = await s.evaluate(() => {
  const k = atomlabTest.kvante;
  k.forfra();
  k.spol(8);
  const før = { lys: k.blender().lys, dæmp: k.lampe().dæmp };
  k.skyd(3000);
  k.spol(0.6);
  return { før, lys: k.blender().lys, styrke: k.lampe().styrke / 13, dæmp: k.lampe().dæmp, toppe: k.mønster().toppe };
});
tjek('når der skydes, dæmpes apparatet lige så meget som lampen, og striberne kommer frem',
  skud.før.lys > 0.99 && skud.lys < 0.7 && Math.abs(skud.lys - skud.styrke) < 0.02 && skud.toppe >= 5, JSON.stringify(skud));

const følger = async (gør) => { await s.evaluate(gør); return former(s); };
const lukket = await følger(() => { atomlabTest.kvante.sprækker('venstre'); atomlabTest.kvante.spol(3); });
const åben = await følger(() => { atomlabTest.kvante.sprækker('begge'); atomlabTest.kvante.spol(3); });
const målt = await følger(() => { atomlabTest.kvante.måler(true); atomlabTest.kvante.spol(3); });
const antal = (f, navn) => f.navne.filter((n) => n === navn).length;
tjek('en lukket sprække har sin liste, som går væk igen, og måleren har to fatninger af messing',
  antal(lukket, 'liste') === 1 && antal(åben, 'liste') === 0 && antal(åben, 'fatning') === 0 && antal(målt, 'fatning') === 2, JSON.stringify([lukket.navne, åben.navne, målt.navne]));

const vand = await følger(() => { atomlabTest.kvante.måler(false); atomlabTest.kvante.slags('boelger'); atomlabTest.kvante.spol(3); });
const tilbage = await følger(() => { atomlabTest.kvante.slags('elektroner'); atomlabTest.kvante.spol(3); });
tjek('ved vandet står karret med motoren i stedet for kilden, og bagefter er kilden der igen',
  har(vand, ['kar_metal', 'motor_lak', 'boelge_metal']) && !vand.navne.includes('kilde_lak') && har(tilbage, DELE) && !tilbage.navne.includes('kar_metal'), JSON.stringify([vand.navne, tilbage.navne]));
await s.close();

const tablet = await åbn(TABLET);
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB',
  har(await former(tablet.side), DELE) && tablet.hentet.includes('baenk-lille.glb') && tablet.hentet.every((n) => n === 'baenk-blender.js' || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await tablet.side.close();

// Kan modellen ikke hentes, kommer den gamle bænk frem
const brudt = await åbn(PC, { bryd: '**/baenk.glb' });
const kom = await former(brudt.side);
const virker = await brudt.side.evaluate(() => { atomlabTest.kvante.skyd(3000); return atomlabTest.kvante.mønster().toppe; });
tjek('kan modellen ikke hentes, kommer den gamle bænk frem, og den virker', kom.antal === gl.antal && !kom.navne.some((n) => DELE.includes(n)) && virker >= 5, JSON.stringify([kom, gl.antal, virker]));
await brudt.side.close();

// En langsom forbindelse: Intet står halvt på bordet, og mærkerne venter
const langsom = await åbn(PC, { langsom: '**/baenk.glb' });
const imens = await langsom.side.evaluate(() => {
  const k = atomlabTest.kvante;
  k.slags('kugler');
  document.getElementById('kvSkyd').click();
  k.spol(3);
  return { synlig: k.synlig(), mærker: k.visning().filter(Boolean).length, skilt: !document.getElementById('kvSkilt').hidden, landet: k.antal() };
});
langsom.giv();
const fremme = await vent(langsom.side, () => atomlabTest.kvante.synlig());
tjek('mens modellen hentes, står der intet på bordet, ingen mærker og intet skilt bag bjælken. Så kommer det hele på én gang',
  !imens.synlig && imens.mærker === 0 && !imens.skilt && fremme && har(await former(langsom.side), DELE), JSON.stringify([imens, fremme]));
const bagefter = await langsom.side.evaluate(() => { atomlabTest.kvante.spol(4); return { skilt: !document.getElementById('kvSkilt').hidden, landet: atomlabTest.kvante.antal() }; });
tjek('trykker man på "Skyd", mens modellen hentes, lander kuglerne først, når bænken er fremme', imens.landet === 0 && bagefter.landet > 0 && bagefter.skilt, JSON.stringify([imens, bagefter]));
await langsom.side.close();

// Er selve modulet for længe undervejs (ikke kun .glb-filen), kommer den gamle bænk frem og bliver stående, og næste gang står den nye der. Før
// 24. december 2026 startede uret først, når modulet var kommet, så der stod aldrig noget
const sen = await åbn(PC, { langsom: '**/baenk-blender.js' });
const senFør = await sen.side.evaluate(() => atomlabTest.kvante.synlig());
const senKom = await vent(sen.side, () => atomlabTest.kvante.synlig());
sen.giv();
await sen.side.waitForTimeout(2500);
const senBliver = await former(sen.side);
await sen.side.evaluate(() => { location.hash = '#hjem'; });
await vent(sen.side, () => !atomlabTest.kvante.opdateres());
await sen.side.evaluate(() => { location.hash = '#kvante'; });
const senNy = await vent(sen.side, () => atomlabTest.kvante.synlig() && atomlabTest.kvante.blender().på);
tjek('er modulet langsomt, kommer den gamle bænk frem og bliver stående, og næste gang står den nye der',
  !senFør && senKom && !senBliver.navne.some((n) => DELE.includes(n)) && senNy && har(await former(sen.side), DELE), JSON.stringify([senFør, senKom, senBliver.navne, senNy]));
await sen.side.close();

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
