// Prøven med Ørsteds bord fra Blender (?bord=blender, docs/plan-grafisk-loeft.md): Uden den hentes intet nyt. Med den virker afbryderen,
// batteriet, ledningen på tværs og nålen på ringen som før, de bagte skygger toner væk og kommer igen, og det gamle bord kommer frem,
// hvis modellen ikke kan hentes. Slettes, hvis prøven ikke bliver til noget.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const nær = (a, b, d) => Math.abs(a - b) <= d;
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const TABLET = { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true };
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 20000, polling: 100 }).then(() => true, () => false);

async function åbn(valg, { blender = true, bryd = null } = {}) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(20000);
  const hentet = [];
  side.on('request', (r) => { if (/billeder\/strom\/|bord-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  let bytes = 0;
  side.on('response', (r) => { if (/billeder\/strom\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  await side.goto(`${ADRESSE}/?test${blender ? '&bord=blender' : ''}#strom`);
  await side.waitForFunction((bl) => atomlabTest.strom?.synlig() && (!bl || atomlabTest.strom.blender()), blender && !bryd, { timeout: 30000, polling: 100 });
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); });
  return { side, hentet, bytes: () => bytes };
}
const stille = (side) => vent(side, () => { atomlabTest.strom.spol(0.5); return !window.scene3d.fokusKører() && !atomlabTest.strom.tilstand().drejer; });
const tryk = async (side, id) => { await stille(side); const q = await side.evaluate((i) => atomlabTest.strom.plads(i), id); await side.mouse.click(q.x, q.y); };
// Spoler og giver bordets tilstand, og hvor meget af det bagte lag der er tilbage: [det faste, batteriet, stativerne]
const spol = (side, sek) => side.evaluate((s) => { const l = atomlabTest.strom; l.spol(s); return { ...l.tilstand(), lag: l.blender().lag }; }, sek);
// Hvor mange net der ses, og navnene fra Blender-modellen (ikke "bord", for det hedder pladen også på det gamle bord)
const former = (side) => side.evaluate(() => {
  const navne = [], alle = [];
  window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) { alle.push(o); if (/^(fast_|skive|stativ|klemme|batteri_|arm_|naal_)/.test(o.name)) navne.push(o.name); } });
  return { navne: navne.sort(), antal: alle.length };
});

// Tre sider på én gang: uden, med og på tabletten
const [uden, med, tablet, brudt] = await Promise.all([åbn(PC, { blender: false }), åbn(PC), åbn(TABLET), åbn(PC, { bryd: '**/bord.glb' })]);
const gammelt = await former(uden.side);
tjek('uden ?bord=blender hentes hverken modellen, billederne eller bord-blender.js, og bordet er det gamle',
  uden.hentet.length === 0 && gammelt.navne.length === 0 && await uden.side.evaluate(() => atomlabTest.strom.blender() === null), JSON.stringify([uden.hentet, gammelt.navne]));
const nyt = await former(med.side);
tjek('med ?bord=blender står modellens dele på bordet (13 ud over pladen, stativ og klemme to gange), og det fylder under 3 MB',
  nyt.navne.length === 13 && med.hentet.includes('bord.glb') && med.bytes() > 3e5 && med.bytes() < 3e6, JSON.stringify([nyt.navne, med.bytes()]));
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
  midt.lag[1] < 0.2 && nær(midt.lag[0], 1, 0.01) && nær(midt.lag[2], 1, 0.01) && vendt.vendt && nær(vendt.lag[1], 1, 0.01) && nær(vendt.grader, -45, 2), JSON.stringify([midt.lag, vendt]));
await s.evaluate(() => atomlabTest.strom.drejLedning());
const tværs = await spol(s, 6);
await s.evaluate(() => atomlabTest.strom.drejLedning());
const tilbage = await spol(s, 6);
tjek('ledningen på tværs: stativernes bagte skygge er væk, så længe de står et andet sted, og kommer igen, når de er tilbage',
  nær(tværs.drejet, 88, 1) && tværs.lag[2] < 0.01 && nær(tværs.lag[1], 1, 0.01) && tilbage.drejet < 1 && nær(tilbage.lag[2], 1, 0.01), JSON.stringify([tværs.lag, tilbage.lag]));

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

// Kan modellen ikke hentes, kommer det gamle bord frem
const kom = await vent(brudt.side, () => { let n = 0; window.scene3d.verden.scene.traverseVisible((o) => { if (o.isMesh) n++; }); return n > 25; });
const gl = await former(brudt.side);
await brudt.side.evaluate(() => atomlabTest.strom.tænd(true));
const virker = await brudt.side.evaluate(() => { atomlabTest.strom.spol(7); return atomlabTest.strom.tilstand().grader; });
tjek('kan modellen ikke hentes, kommer det gamle bord frem, og nålen drejer stadig', kom && gl.antal === gammelt.antal && gl.navne.length === 0 && nær(virker, 45, 2), JSON.stringify([gl, gammelt.antal, virker]));
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
