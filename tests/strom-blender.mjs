// Bordet fra Blender i Strøm og magneter (js/strom/bord-blender.js og hent-bord.js): Alle får det, afbryderen, batteriet, ledningen på
// tværs og nålen på ringen virker, de bagte skygger toner væk og kommer igen, elektromagneten har de samme former, og bordet står aldrig
// halvt, mens det hentes. Det gamle bord kommer frem, hvis modellen ikke kan hentes, og bliver stående, hvis det tager for lang tid.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const nær = (a, b, d) => Math.abs(a - b) <= d;
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 20000, polling: 100 }).then(() => true, () => false);

// bord: 'gammel' viser det gamle. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { bord = '', bryd = null, langsom = null, godTid = !bord && !bryd } = {}) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(20000);
  const hentet = [];
  side.on('request', (r) => { if (/billeder\/strom\/|bord-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  let bytes = 0;
  side.on('response', (r) => { if (/billeder\/strom\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // Nødløsningens ur (6 s, VENT i js/blender/hent.js) får 60 s, når prøven handler om bordet fra Blender, som i batteri-blender: Kører
  // andre tests samtidig, kan hentningen tage over 6 s, og så står det gamle bord der (som det skal). De 6 sekunder prøves til sidst (sen)
  if (godTid) await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${bord ? `&bord=${bord}` : ''}#strom`);
  await side.waitForFunction((l) => (l ? atomlabTest.strom?.henter() : atomlabTest.strom?.synlig()), Boolean(langsom), { timeout: 60000, polling: 50 });
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); });
  return { side, hentet, bytes: () => bytes, giv };
}
const stille = (side) => vent(side, () => { atomlabTest.strom.spol(0.5); return !window.scene3d.fokusKører() && !atomlabTest.strom.tilstand().drejer; });
const tryk = async (side, id) => { await stille(side); const q = await side.evaluate((i) => atomlabTest.strom.plads(i), id); await side.mouse.click(q.x, q.y); };
// Spoler og giver bordets tilstand, og hvor meget af det bagte lag der er tilbage: [kompasset, soklerne, batteriet, stativerne]
const spol = (side, sek) => side.evaluate((s) => { const l = atomlabTest.strom; l.spol(s); return { ...l.tilstand(), lag: l.blender().lag }; }, sek);
// Hvor mange net der ses, og navnene fra Blender-modellen (ikke "bord", for det hedder pladen også på det gamle bord)
const former = (side) => side.evaluate(() => {
  const navne = [], alle = [];
  window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { alle.push(o); if (/^(fast_|kilde_|skive|stativ|klemme|batteri_|arm_|naal_|el_)/.test(o.name)) navne.push(o.name); } });
  return { navne: navne.sort(), antal: alle.length };
});

const [gl0, med, tablet, brudt] = await Promise.all([åbn(PC, { bord: 'gammel' }), åbn(PC), åbn(TABLET), åbn(PC, { bryd: '**/bord.glb' })]);
const gammelt = await former(gl0.side);
tjek('?bord=gammel viser det gamle bord og henter intet af det nye',
  gl0.hentet.length === 0 && gammelt.navne.length === 0 && await gl0.side.evaluate(() => atomlabTest.strom.blender() === null), JSON.stringify([gl0.hentet, gammelt.navne]));
await gl0.side.close(); // (hver åben side gør de næste langsommere, så de lukkes, når de er brugt)
const nyt = await former(med.side);
tjek('uden noget i adressen står modellens dele på bordet (14 ud over pladen, stativ og klemme to gange), og det fylder under 3 MB',
  nyt.navne.length === 14 && med.hentet.includes('bord.glb') && med.bytes() > 3e5 && med.bytes() < 3e6, JSON.stringify([nyt.navne, med.bytes()]));
tjek('tabletten henter kun de små udgaver, og de fylder under 1 MB',
  tablet.hentet.includes('bord-lille.glb') && tablet.hentet.every((n) => n === 'bord-blender.js' || /-lille\./.test(n)) && tablet.bytes() > 1e5 && tablet.bytes() < 1e6, JSON.stringify([tablet.hentet, tablet.bytes()]));

const s = med.side;
const start = await spol(s, 2);
await tryk(s, 'afbryder');
const tændt = await spol(s, 7);
tjek('afbryderen: et tryk tænder, elektronerne løber, og nålen drejer til 45°, som på det gamle bord',
  !start.tændt && start.lag.every((x) => nær(x, 1, 0.01)) && tændt.tændt && tændt.kæde > 1 && nær(tændt.grader, 45, 2), JSON.stringify([start, tændt]));
await tryk(s, 'batteri');
const midt = await spol(s, 0.45);
const vendt = await spol(s, 8);
tjek('batteriet: midt i vendingen er dets bagte skygge væk (og de andres er der), og bagefter er den der igen, og nålen står ved −45°',
  midt.lag[2] < 0.2 && [0, 1, 3].every((i) => nær(midt.lag[i], 1, 0.01)) && vendt.vendt && nær(vendt.lag[2], 1, 0.01) && nær(vendt.grader, -45, 2), JSON.stringify([midt.lag, vendt]));
await s.evaluate(() => atomlabTest.strom.drejLedning());
const tværs = await spol(s, 6);
await s.evaluate(() => atomlabTest.strom.drejLedning());
const tilbage = await spol(s, 6);
tjek('ledningen på tværs: stativernes bagte skygge er væk, så længe de står et andet sted, og kommer igen, når de er tilbage',
  nær(tværs.drejet, 88, 1) && tværs.lag[3] < 0.01 && nær(tværs.lag[2], 1, 0.01) && tilbage.drejet < 1 && nær(tilbage.lag[3], 1, 0.01), JSON.stringify([tværs.lag, tilbage.lag]));

await s.evaluate(() => atomlabTest.strom.vælg('elmagnet'));
const el = await spol(s, 3);
const elF = await former(s);
await s.evaluate(() => atomlabTest.strom.tænd(true));
const clips = await s.evaluate(() => { atomlabTest.strom.spol(4); return atomlabTest.strom.elmagnet().clips; });
await s.evaluate(() => atomlabTest.strom.vælg('spole'));
const tomt = await spol(s, 3);
tjek('elektromagneten har Blender-formerne (batteri, afbryder, stativ og søm), kun soklernes og batteriets skygge er på bordet, og den løfter clips. Ved spolen er alle de bagte skygger væk',
  ['batteri_papir', 'kilde_metal', 'arm_lak', 'el_stativ', 'el_soem'].every((n) => elF.navne.includes(n)) && !elF.navne.includes('skive') && nær(el.lag[1], 1, 0.01) && nær(el.lag[2], 1, 0.01) && el.lag[0] < 0.01 && el.lag[3] < 0.01 && clips > 1 && tomt.lag.every((x) => x < 0.01), JSON.stringify([elF.navne, el.lag, clips, tomt.lag]));

await s.close();

// En langsom forbindelse: Intet står halvt på bordet, og navnene og den gule ring venter, til det er der
// (åbnes for sig, så de 6 sekunder ikke løber ud, mens de andre sider startes)
const langsom = await åbn(PC, { langsom: '**/bord.glb' });
const l = langsom.side;
const ventende = await l.evaluate(() => { atomlabTest.strom.spol(0.5); return { ting: atomlabTest.strom.ting().length, navne: document.querySelectorAll('.strom-mærke:not([hidden])').length }; });
const tomtBord = await former(l);
langsom.giv();
const kommer = await vent(l, () => atomlabTest.strom.synlig());
await l.evaluate(() => atomlabTest.strom.spol(2));
const fremme = await former(l);
tjek('mens modellen hentes, står der intet på bordet, og intet kan trykkes på. Så kommer det hele på én gang',
  ventende.ting === 0 && ventende.navne === 0 && tomtBord.navne.length === 0 && tomtBord.antal < 3 && kommer && fremme.navne.length === 14, JSON.stringify([ventende, tomtBord, kommer, fremme.navne.length]));

await l.close();

// Tabletten: trin 3, hvor nålen er oppe af kompasset og flyttes rundt på ringen
const t = tablet.side;
const ring = await t.evaluate(async () => {
  const l = atomlabTest.strom;
  (await import('/js/fremgang.js')).markérForløb('naalen', 'taget');
  l.startTur();
  document.querySelectorAll('#strom .fl-prik')[2].click();
  l.spol(4);
  for (let i = 0; i < 14; i++) { l.flytTil(-Math.PI / 2 + i * 0.5); l.spol(0.2); }
  l.spol(1);
  return { ...l.tilstand(), lag: l.blender().lag };
});
tjek('nålen på ringen (trin 3, tabletten): den flyttes hele vejen rundt og sætter alle de små nåle', ring.fri && ring.hel && ring.sat === 12, JSON.stringify(ring));

await t.close();

// Kan modellen ikke hentes, kommer det gamle bord frem
const kom = await vent(brudt.side, () => { let n = 0; window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) n++; }); return n > 25; });
const gl = await former(brudt.side);
await brudt.side.evaluate(() => atomlabTest.strom.tænd(true));
const virker = await brudt.side.evaluate(() => { atomlabTest.strom.spol(7); return atomlabTest.strom.tilstand().grader; });
tjek('kan modellen ikke hentes, kommer det gamle bord frem, og nålen drejer stadig', kom && nær(gl.antal, gammelt.antal, 2) && gl.navne.length === 0 && nær(virker, 45, 2), JSON.stringify([gl, gammelt.antal, virker]));
await brudt.side.close();

// Tager det over 6 sekunder (her er det modulet, der er langsomt), kommer det gamle bord frem. Det bliver stående, til delen åbnes igen, så skifter det
const sen = await åbn(PC, { langsom: '**/strom/bord-blender.js', godTid: false });
const gammeltFrem = await vent(sen.side, () => atomlabTest.strom.synlig());
sen.giv();
await sen.side.waitForTimeout(2500);
const bliver = await former(sen.side);
await sen.side.evaluate(() => { location.hash = '#menu'; });
await vent(sen.side, () => !atomlabTest.strom.synlig());
await sen.side.evaluate(() => { location.hash = '#strom'; });
await vent(sen.side, () => atomlabTest.strom.synlig());
const igen = await former(sen.side);
tjek('tager det for lang tid, kommer det gamle bord frem og bliver stående, og næste gang delen åbnes, er det det nye',
  gammeltFrem && bliver.navne.length === 0 && bliver.antal > 25 && igen.navne.length === 14, JSON.stringify([gammeltFrem, bliver.antal, bliver.navne, igen.navne.length]));
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
