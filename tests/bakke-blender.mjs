// Gennem bakken med apparaterne fra Blender og bakken af lys (js/kvante/bakke-blender.js og bakke-lys.js): Alle får dem, og ?bakke=gammel
// viser de gamle former og henter intet. Bakken følger formlen og kaster ingen skygge, kuglerne ruller frit ind i fangerne, lampen er dæmpet for bølgen og slukkes ved et
// sceneskift, tabletten henter kun de små udgaver, og de gamle former kommer frem, hvis modellen ikke kan hentes, eller modulet er for langsomt.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const vent = (side, f, arg) => side.waitForFunction(f, arg, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const DELE = ['bakke_bord', 'skinne', 'apparat_lak', 'apparat_metal', 'lysbakke_flade', 'lysbakke_streg', 'lysbakke_skær'];

// valg: vinduet. adresse: '' (som alle får den), '&bakke=gammel' eller det gamle link '&bakke=blender'. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes. tur: turen starter selv
async function åbn(valg, { adresse = '', bryd = null, langsom = null, tur = false } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { bakken: { taget: 1 } } })));
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/bakke-(blender|lys)|kvante\/bakke[^/]*\.(glb|webp)/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/(strom|kvante)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // (bænken er skiftet ud med den gamle, så kun denne models filer hentes)
  await side.goto(`${ADRESSE}/?test&baenk=gammel${adresse}${tur ? '&forloeb=bakken' : ''}#kvante`);
  await vent(side, () => atomlabTest.kvante?.bakke);
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); window.data = await import('/js/data/kvante-bakke.js'); });
  const miljø = await side.evaluate(() => scene3d.verden.scene.environmentIntensity);
  const førValg = [...hentet];
  if (tur) await vent(side, () => atomlabTest.kvante.forløb.kører() === 'bakken');
  else await side.evaluate(() => atomlabTest.kvante.vælgScene('bakke'));
  if (!langsom) await vent(side, () => atomlabTest.kvante.bakke.synlig());
  return { side, hentet, førValg, bytes: () => bytes, giv, miljø };
}
// Navnene på modellens net, der ses lige nu, og hvor mange net der ses i alt
const former = (side) => side.evaluate(() => {
  const navne = [];
  let antal = 0;
  scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { antal++; if (o.name) navne.push(o.name); } });
  return { navne: navne.sort(), antal };
});
const kun = (f, navne) => JSON.stringify(f.navne) === JSON.stringify([...navne].sort());
// Et skud og nok sekunder til, at det lander
const skydOgSe = (side) => side.evaluate(() => { const l = atomlabTest.kvante.bakke; l.forfra(); l.skydÉn(); l.spol(5); const t = l.tal(); return t.tilbage + t.igennem; });

const gammel = await åbn(PC, { adresse: '&bakke=gammel' });
const gl = await former(gammel.side);
tjek('?bakke=gammel viser de gamle former og henter intet af den nye',
  gammel.hentet.length === 0 && gl.navne.length === 0 && await gammel.side.evaluate(() => atomlabTest.kvante.bakke.blender() === null), JSON.stringify([gammel.hentet, gl.navne]));
await gammel.side.close();

const link = await åbn(PC, { adresse: '&bakke=blender' });
tjek('et gammelt link med ?bakke=blender viser stadig den nye', kun(await former(link.side), DELE) && await link.side.evaluate(() => atomlabTest.kvante.bakke.blender().på));
await link.side.close();

const pc = await åbn(PC);
const s = pc.side;
await s.evaluate(() => atomlabTest.kvante.bakke.spol(0.2));
const nyt = await former(s);
// (de gamle: bordet, skinnen, bakken og to fangere er 5 net, de nye er 7)
tjek('uden noget i adressen får alle den nye: Modellen hentes først, når scenen åbnes, alle dele er der, de gamle er væk, og det fylder under 1,5 MB',
  pc.førValg.length === 0 && kun(nyt, DELE) && nyt.antal === gl.antal + 2 && pc.bytes() > 3e5 && pc.bytes() < 1.5e6, JSON.stringify([pc.førValg, nyt, gl.antal, pc.bytes()]));

// Bakken af lys: overkanten ligger på formlen for hver tykkelse og højde, og intet i den kaster eller får skygge
const form = await s.evaluate(() => {
  const { scene } = scene3d.verden;
  const flade = scene.getObjectByName('lysbakke_flade');
  const ud = [];
  for (const [tykkelse, højde] of [[1, 1.45], [2, 0.6], [0.5, 2.2]]) {
    atomlabTest.kvante.bakke.sæt({ tykkelse, højde });
    const p = flade.geometry.attributes.position, a = flade.geometry.attributes.aS;
    let værst = 0, top = 0, bredde = 0;
    for (let i = 0; i < p.count; i++) {
      if (a.getX(i) !== 1) continue;
      værst = Math.max(værst, Math.abs(p.getY(i) - data.bakkeHøjde(p.getX(i), { tykkelse, højde })));
      top = Math.max(top, p.getY(i));
      if (p.getY(i) >= højde / 2) bredde = Math.max(bredde, p.getX(i));
    }
    ud.push({ værst, top: Math.abs(top - højde), kant: Math.abs(bredde - data.kantX(tykkelse)) });
  }
  let skygge = 0;
  scene.getObjectByName('lysbakke').traverse((o) => { if (o.castShadow || o.receiveShadow) skygge++; });
  atomlabTest.kvante.bakke.sæt({ tykkelse: 1, højde: 1.45 });
  return { ud, skygge };
});
tjek('bakken følger formlen, når tykkelsen og højden ændres, og den kaster ingen skygge',
  form.ud.every((m) => m.værst < 1e-4 && m.top < 0.01 && m.kant < 0.05) && form.skygge === 0, JSON.stringify(form));

// Kuglerne (radius 0,15, z op til 0,4 fra midten) rammer ikke kraven om åbningen eller noget på skinnen. Skyggen regnes, mens de ruller, og ellers ikke
const kugler = await s.evaluate(() => {
  const { scene } = scene3d.verden;
  const l = atomlabTest.kvante.bakke;
  scene.updateMatrixWorld(true);
  const g = scene.getObjectByName('bakke_bord').parent;
  const net = ['bakke_bord', 'skinne', 'apparat_lak', 'apparat_metal'].map((n) => scene.getObjectByName(n));
  let nærmest = 99;
  for (const side of [-1, 1]) for (const y of [0.01, 0.15, 0.3]) for (const z of [-0.55, 0, 0.55]) {
    const fra = g.localToWorld(new THREE.Vector3(0, y, z)), til = g.localToWorld(new THREE.Vector3(side, y, z));
    const ramt = new THREE.Raycaster(fra, til.sub(fra).normalize()).intersectObjects(net, false)[0];
    if (ramt) nærmest = Math.min(nærmest, Math.abs(g.worldToLocal(ramt.point.clone()).x));
  }
  l.sæt({ slags: 'kugle', højde: 0.6 });
  l.spol(3);
  const stille = l.blender().lampe.regnet;
  l.spol(1);
  const stadig = l.blender().lampe.regnet;
  l.skydÉn();
  l.spol(4);
  return { nærmest, landet: l.tal().igennem, ens: stille === stadig, regnet: l.blender().lampe.regnet - stadig };
});
tjek('en kugle ruller frit over en lav bakke og ind i fangeren, og skyggen regnes kun, mens den ruller',
  kugler.nærmest > 3.49 && kugler.landet === 1 && kugler.ens && kugler.regnet > 10, JSON.stringify(kugler));

const lys = await s.evaluate((miljø) => {
  const l = atomlabTest.kvante.bakke;
  l.spol(5);
  const kugle = l.blender().lys;
  l.sæt({ slags: 'proton', højde: 1.45 });
  l.spol(5);
  const { lys: bølge, lampe } = l.blender();
  const ud = { kugle, bølge, skygger: lampe.tændt && scene3d.verden.renderer.shadowMap.enabled, rum: scene3d.verden.scene.environmentIntensity, miljø };
  atomlabTest.kvante.vælgScene('baenk');
  return ud;
}, pc.miljø);
await vent(s, () => !atomlabTest.kvante.bakke.synlig());
const slukket = await s.evaluate(() => !atomlabTest.kvante.bakke.blender().lampe.tændt);
await s.evaluate(() => atomlabTest.kvante.vælgScene('bakke'));
const igen = await vent(s, () => atomlabTest.kvante.bakke.synlig() && atomlabTest.kvante.bakke.blender().lampe.tændt);
tjek('lampen er mere dæmpet for bølgen end for kuglerne, slukkes, når man går til en anden scene, og tændes igen bagefter',
  lys.kugle > lys.bølge + 0.15 && lys.bølge > 0.4 && lys.skygger && lys.rum < lys.miljø && slukket && igen, JSON.stringify([lys, slukket, igen]));
await s.close();

const tablet = await åbn({ viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true });
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB',
  kun(await former(tablet.side), DELE) && tablet.hentet.includes('bakke-lille.glb') && tablet.hentet.every((n) => /\.js$/.test(n) || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await tablet.side.close();

const brudt = await åbn(PC, { bryd: '**/bakke.glb' });
const kom = await former(brudt.side);
const landet = await skydOgSe(brudt.side);
const lampe = await brudt.side.evaluate(() => atomlabTest.kvante.bakke.blender().lampe.tændt);
tjek('kan modellen ikke hentes, kommer de gamle former frem uden den nye lampe, og en proton lander stadig',
  kom.antal === gl.antal && kom.navne.length === 0 && landet === 1 && !lampe, JSON.stringify([kom, gl.antal, landet, lampe]));
await brudt.side.close();

// Langsomt net midt i turen: Intet står halvt, og det, man skyder imens, lander først, når scenen er fremme
const langsom = await åbn(PC, { langsom: '**/bakke.glb', tur: true });
const imens = await langsom.side.evaluate(() => {
  const l = atomlabTest.kvante.bakke;
  l.skydÉn();
  l.spol(5);
  const t = l.tal();
  return { synlig: l.synlig(), mærker: Object.values(l.mærker()).filter(Boolean).length, landet: t.tilbage + t.igennem };
});
langsom.giv();
const fremme = await vent(langsom.side, () => atomlabTest.kvante.bakke.synlig());
const efter = await langsom.side.evaluate(() => { const l = atomlabTest.kvante.bakke; l.spol(5); return { landet: l.tal().tilbage, mærker: Object.values(l.mærker()).filter(Boolean).length }; });
tjek('mens modellen hentes midt i turen, ses intet halvt, og intet lander, før scenen er fremme',
  !imens.synlig && imens.mærker === 0 && imens.landet === 0 && fremme && kun(await former(langsom.side), DELE) && efter.landet >= 1 && efter.mærker > 0, JSON.stringify([imens, fremme, efter]));
await langsom.side.close();

const sen = await åbn(PC, { langsom: '**/bakke-blender.js' });
const senKom = await vent(sen.side, () => atomlabTest.kvante.bakke.synlig());
sen.giv();
await vent(sen.side, async () => { const { hentPynt } = await import('/js/kvante/bakke-blender.js'); return Boolean(hentPynt); });
await sen.side.waitForTimeout(1500); // (formerne hentes også, før vi ser efter, at intet blev byttet)
const senBliver = await former(sen.side);
await sen.side.evaluate(() => atomlabTest.kvante.vælgScene('baenk'));
await vent(sen.side, () => !atomlabTest.kvante.bakke.synlig());
await sen.side.evaluate(() => atomlabTest.kvante.vælgScene('bakke'));
await vent(sen.side, () => atomlabTest.kvante.bakke.synlig());
const senNy = await sen.side.evaluate(() => { const l = []; scene3d.verden.scene.traverseVisible((o) => { if (o.isSpotLight) l.push(o.intensity); }); return l; });
tjek('er modulet for længe undervejs, bliver de gamle former stående, og de nye og lampen er der, næste gang scenen åbnes',
  senKom && senBliver.navne.length === 0 && senBliver.antal === gl.antal && kun(await former(sen.side), DELE) && senNy.length === 1 && senNy[0] > 2, JSON.stringify([senKom, senBliver, senNy]));
await sen.side.close();

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.slice(0, 3).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
