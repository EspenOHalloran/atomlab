// Atomets toner med apparaterne fra Blender (js/kvante/toner-blender.js): Alle får dem, ?toner=gammel viser de gamle former og henter intet, tabletten henter kun de
// små udgaver, foden står på bordet og klemmen ved strengens ende i alle højder, strålen er fri fra lampen til skærmen, turen viser kun det, trinet
// handler om, lampen dæmpes og slukkes igen, og de gamle former kommer frem, hvis modellen ikke kan hentes, eller modulet er langsomt.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const vent = (side, f, arg) => side.waitForFunction(f, arg, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const LYSET = ['lampe_lak', 'lampe_metal', 'skaerm_lak', 'skaerm_metal'];
const MOTOREN = ['arm', 'hjul', 'motor_lak2', 'motor_metal', 'soejle'];
const DELE = [...LYSET, ...MOTOREN, 'klemme', 'stolpe', 'toner_bord'];

// valg: vinduet. adresse: '' (som alle får den), '&toner=gammel' eller det gamle link '&toner=blender'. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes. tur: turen starter selv
async function åbn(valg, { adresse = '', bryd = null, langsom = null, tur = false } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { toner: { taget: 1 } } })));
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/toner-blender|kvante\/toner/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/(strom|kvante)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // (bænken er skiftet ud med den gamle, så kun denne models filer hentes)
  await side.goto(`${ADRESSE}/?test&baenk=gammel${adresse}${tur ? '&forloeb=toner' : ''}#kvante`);
  await vent(side, () => atomlabTest.kvante?.synlig() || atomlabTest.kvante?.toner);
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); window.THREE = await import('three'); });
  const før = await side.evaluate(() => scene3d.verden.scene.environmentIntensity);
  const førValg = [...hentet];
  if (tur) await vent(side, () => atomlabTest.kvante.forløb.kører() === 'toner');
  else await side.evaluate(() => atomlabTest.kvante.vælgScene('toner'));
  if (!langsom) await vent(side, () => atomlabTest.kvante.toner.synlig());
  return { side, hentet, førValg, bytes: () => bytes, giv, miljø: før };
}
// Navnene på modellens net, der ses lige nu, og hvor mange net der ses i alt
const former = (side) => side.evaluate(() => {
  const navne = [];
  let antal = 0;
  scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { antal++; if (o.name) navne.push(o.name); } });
  return { navne: navne.sort(), antal };
});
const kun = (f, navne) => JSON.stringify([...new Set(f.navne)].sort()) === JSON.stringify([...navne].sort());

const gammel = await åbn(PC, { adresse: '&toner=gammel' });
const gl = await former(gammel.side);
tjek('?toner=gammel viser de gamle former og henter intet af den nye',
  gammel.hentet.length === 0 && gl.navne.length === 0 && await gammel.side.evaluate(() => atomlabTest.kvante.toner.blender() === null), JSON.stringify([gammel.hentet, gl.navne]));
await gammel.side.close();

const link = await åbn(PC, { adresse: '&toner=blender' });
tjek('et gammelt link med ?toner=blender viser stadig den nye', kun(await former(link.side), DELE) && await link.side.evaluate(() => atomlabTest.kvante.toner.blender().på));
await link.side.close();

const pc = await åbn(PC);
const s = pc.side;
await s.evaluate(() => atomlabTest.kvante.toner.spol(0.2));
const nyt = await former(s);
tjek('uden noget i adressen får alle den nye: Modellen hentes først, når scenen åbnes, alle dele er der, og det fylder under 1,5 MB',
  pc.førValg.length === 0 && kun(nyt, DELE) && pc.bytes() > 3e5 && pc.bytes() < 1.5e6, JSON.stringify([pc.førValg, nyt.navne, pc.bytes()]));

// Foden på bordet og klemmen ved strengens ende, også når strengen hænger højere (et smalt billede)
const mål = () => {
  const { scene } = scene3d.verden;
  scene.updateMatrixWorld(true);
  const kasse = (n) => { const o = scene.getObjectByName(n); return new THREE.Box3().setFromObject(o, true); };
  const bord = kasse('toner_bord').max.y;
  const st = kasse('stolpe'), so = kasse('soejle'), kl = kasse('klemme').getCenter(new THREE.Vector3());
  const streng = scene.getObjectByName('stolpe').parent.localToWorld(new THREE.Vector3(5, 0, 0));
  return { fod: Math.max(Math.abs(st.min.y - bord), Math.abs(so.min.y - bord)), ende: kl.distanceTo(streng), højde: streng.y - bord };
};
const før = await s.evaluate(mål);
await s.setViewportSize({ width: 700, height: 1000 });
await vent(s, (h) => { atomlabTest.kvante.toner.spol(0.1); return Math.abs(scene3d.verden.scene.getObjectByName('stolpe').parent.position.y - h) > 0.2; }, før.højde);
const efter = await s.evaluate(mål);
await s.setViewportSize(PC.viewport);
tjek('foden står på bordet, og klemmen sidder ved strengens ende, både når strengen hænger lavt og højt',
  Math.abs(efter.højde - før.højde) > 0.2 && [før, efter].every((m) => m.fod < 0.01 && m.ende < 0.08), JSON.stringify([før, efter]));

// En stråle fra lampens munding gennem atomets midte rammer intet, før den når skærmens forside
const fri = await s.evaluate(() => {
  const { scene } = scene3d.verden;
  scene.updateMatrixWorld(true);
  const g = scene.getObjectByName('toner_bord').parent;
  const fra = g.localToWorld(new THREE.Vector3(-3.1, 1.2, 1.4)), til = g.localToWorld(new THREE.Vector3(-1.0, 1.2, 0.45));
  const ret = til.clone().sub(fra).normalize();
  const net = [];
  g.traverse((o) => { if (o.isMesh && o.name) net.push(o); });
  const ramt = new THREE.Raycaster(fra.clone().addScaledVector(ret, 0.29), ret, 0, 9).intersectObjects(net, false)[0];
  return { navn: ramt?.object.name, afstand: ramt && ramt.point.distanceTo(til) };
});
tjek('strålen er fri fra lampens munding til skærmen, som står 2 fra atomet som før', fri.navn === 'skaerm_lak' && Math.abs(fri.afstand - 2) < 0.06, JSON.stringify(fri));

const lys = await s.evaluate((miljø) => {
  const t = atomlabTest.kvante.toner;
  t.spol(4);
  const lab = t.blender();
  t.sætSky(0.6);
  t.spol(4);
  const dal = t.blender();
  const synligt = scene3d.verden.scene.getObjectByName('lampe_lak').parent.visible;
  t.forfra();
  t.spol(4);
  const igen = t.blender().lys;
  const tændt = scene3d.verden.scene.environmentIntensity;
  atomlabTest.kvante.vælgScene('baenk');
  return { lab: lab.lys, dal: dal.lys, synligt, igen, skygger: lab.lampe.tændt && scene3d.verden.renderer.shadowMap.enabled, tændt, miljø };
}, pc.miljø);
await vent(s, () => !atomlabTest.kvante.toner.synlig());
const slukket = await s.evaluate(() => atomlabTest.kvante.toner.blender().lampe.tændt);
tjek('lampen dæmpes, når man arbejder med skyen, kommer igen bagefter og slukkes, når man går til en anden scene',
  lys.lab > 0.7 && lys.dal < lys.lab - 0.2 && !lys.synligt && Math.abs(lys.igen - lys.lab) < 0.05 && lys.skygger && lys.tændt < lys.miljø && !slukket, JSON.stringify([lys, slukket]));
await s.close();

// Turen: hvert trin viser kun det, det handler om (bordet er der altid, som før)
const tur = await åbn(PC, { tur: true });
const TRIN = [['knips', ['klemme', 'stolpe']], ['toner', ['klemme', 'stolpe', ...MOTOREN]], ['trin', ['klemme']], ['farver', []], ['bund', []]];
const set = [];
for (const [i, [id, dele]] of TRIN.entries()) {
  if (i) await tur.side.evaluate((n) => document.querySelectorAll('#kvante .fl-prik')[n].click(), i);
  await vent(tur.side, (n) => atomlabTest.kvante.forløb.trin() === n, id);
  await tur.side.evaluate(() => atomlabTest.kvante.toner.spol(1));
  const f = await former(tur.side);
  if (!kun(f, ['toner_bord', ...dele])) set.push([id, f.navne]);
}
tjek('i turen er kun trinets egne apparater fremme (ingen lampe og skærm, og motoren kun i trin 2)', set.length === 0, JSON.stringify(set));
await tur.side.close();

const tablet = await åbn({ viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true });
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,6 MB',
  kun(await former(tablet.side), DELE) && tablet.hentet.includes('toner-lille.glb') && tablet.hentet.every((n) => n === 'toner-blender.js' || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() <= 6e5, JSON.stringify([tablet.hentet, tablet.bytes()]));
await tablet.side.close();

const brudt = await åbn(PC, { bryd: '**/toner.glb' });
const kom = await former(brudt.side);
const virker = await brudt.side.evaluate(() => { const t = atomlabTest.kvante.toner; t.sætTone(2); t.spol(8); return { buer: t.streng().buer, udsving: t.streng().udsving, lampe: t.blender().lampe.tændt }; });
tjek('kan modellen ikke hentes, kommer de gamle former frem uden den nye lampe, og strengen virker',
  kom.antal === gl.antal && kom.navne.length === 0 && virker.buer === 2 && virker.udsving > 3 && !virker.lampe, JSON.stringify([kom, gl.antal, virker]));
await brudt.side.close();

// Langsomt net midt i turen: Intet står halvt, og et tryk på "Næste ›" viser sit knips, når scenen er fremme. Kommer modulet slet ikke i tide,
// kommer de gamle former og bliver stående
const langsom = await åbn(PC, { langsom: '**/toner.glb', tur: true });
const imens = await langsom.side.evaluate(() => {
  const t = atomlabTest.kvante.toner;
  atomlabTest.kvante.forløb.visMigNu();
  t.spol(3);
  return { synlig: t.synlig(), mærker: Object.values(t.mærker()).filter(Boolean).length, fase: atomlabTest.kvante.forløb.fase(), knips: t.tur().knips };
});
langsom.giv();
const fremme = await vent(langsom.side, () => atomlabTest.kvante.toner.synlig());
const svarer = await vent(langsom.side, () => { atomlabTest.kvante.toner.spol(0.2); return atomlabTest.kvante.forløb.fase() === 'så'; });
tjek('mens modellen hentes, ses intet halvt, og et tryk på "Næste ›" når først at blive til noget, når scenen er fremme',
  !imens.synlig && imens.mærker === 0 && imens.fase !== 'så' && imens.knips === 0 && fremme && svarer, JSON.stringify([imens, fremme, svarer]));
await langsom.side.close();
const sen = await åbn(PC, { langsom: '**/toner-blender.js' });
const senKom = await vent(sen.side, () => atomlabTest.kvante.toner.synlig());
sen.giv();
await sen.side.waitForTimeout(2000);
const senBliver = await former(sen.side);
tjek('er modulet for længe undervejs, kommer de gamle former frem og bliver stående', senKom && senBliver.navne.length === 0 && senBliver.antal === gl.antal, JSON.stringify([senKom, senBliver]));
// Åbnes scenen igen, står den nye der, og lampen over bordet lyser (den var væk med de gamle former)
await sen.side.evaluate(() => atomlabTest.kvante.vælgScene('baenk'));
await vent(sen.side, () => !atomlabTest.kvante.toner.synlig());
await sen.side.evaluate(() => atomlabTest.kvante.vælgScene('toner'));
await vent(sen.side, () => atomlabTest.kvante.toner.synlig());
const senNy = await former(sen.side);
const lampe = await sen.side.evaluate(() => {
  const l = [];
  scene3d.verden.scene.traverseVisible((o) => { if (o.isSpotLight) l.push(o.intensity); });
  return l;
});
tjek('åbnes scenen igen, står de nye apparater der, og lampen over bordet lyser', kun(senNy, DELE) && lampe.length === 1 && lampe[0] > 3, JSON.stringify([senNy.navne, lampe]));
await sen.side.close();

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.slice(0, 3).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
