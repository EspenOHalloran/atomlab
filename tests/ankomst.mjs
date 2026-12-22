// Ankomsten fra natsiden til Mars, Jupiter og Saturn (js/solsystem/ankomst.js): begynder over natsiden, et tryk eller et
// træk springer over uden at vælge en måne, den ender samme sted som uden ankomst, og den sker ikke anden gang, ved et dybt
// link, på flybyen eller med "reducer bevægelse". Jordens ankomst (og pause, tast og link til Månen) står i tests/jorden.mjs.
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('ankomst-test');
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });

// Ankomsten er slået fra i testene, medmindre atomlabAnkomst er sat, før siden åbnes
const åbn = async (adresse, valg = {}) => {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, ...valg });
  await c.addInitScript(() => { globalThis.atomlabAnkomst = true; });
  const p = await c.newPage();
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
  await p.goto(`${ADRESSE}/?test${adresse}`);
  await p.waitForFunction(() => window.atomlabTest?.solsystem && document.querySelector('#solsystem:not(.skjult)'));
  await p.evaluate(async () => {
    globalThis.verdenTest = (await import('/js/scene3d.js')).verden;
    globalThis.F = () => atomlabTest.solsystem.fænomen();
    globalThis.sted = () => (F().visning ?? F().ved)();
  });
  return p;
};
const kører = (p) => p.evaluate(() => F().ankomst().kører);
const slut = (p) => p.waitForFunction(() => !F().ankomst().kører && !F().tur().flyver && verdenTest.målAfstand === null, null, { timeout: 60000, polling: 50 }).then(() => true, () => false);
const kam = (p) => p.evaluate(() => {
  const v = verdenTest.kamera.position.clone().sub(verdenTest.styring.target);
  const sol = (F().solRetning ?? F().sol)();
  const afstand = v.length();
  v.normalize();
  return { afstand, retning: v.toArray(), sol: v.x * sol[0] + v.y * sol[1] + v.z * sol[2], mål: verdenTest.styring.target.length() };
});
// Samme afstand, højde og side (Saturn drejer langsomt til siden, mens kameraet zoomer ind, så dér er lidt slør)
const ens = (a, c) => Math.abs(a.afstand / c.afstand - 1) < 0.01 && a.mål < 1e-3 && Math.abs(a.retning[1] - c.retning[1]) < 0.02
  && a.retning[0] * c.retning[0] + a.retning[2] * c.retning[2] > 0.97 * Math.hypot(a.retning[0], a.retning[2]) * Math.hypot(c.retning[0], c.retning[2]);
const forfra = (p, id) => p.evaluate((k) => { F().ankomst().test.glem(); atomlabTest.solsystem.vælg('uranus'); atomlabTest.solsystem.vælg(k); F().ankomst().test.hold(0); }, id);

const p = await åbn('#solsystem');
for (const { id, navn } of [{ id: 'mars', navn: 'Mars' }, { id: 'jupiter', navn: 'Jupiter' }, { id: 'saturn', navn: 'Saturn' }]) {
  await p.evaluate((k) => { atomlabTest.solsystem.vælg(k); F().ankomst().test.hold(0); }, id);
  await p.waitForFunction(() => F().ankomst().test.klar());
  await p.waitForTimeout(300);
  const først = await kam(p);
  tjek(`${navn}: kameraet begynder over natsiden, væk fra Solen`, (await kører(p)) && først.sol < -0.6, JSON.stringify(først));
  if (id === 'saturn') tjek('Saturn: ringene er dæmpet på natsiden', Math.abs((await p.evaluate(() => F().ringLys())) - 0.4) < 0.01);
  await p.screenshot({ path: `${UD}/${id}-nat.png` });
  await p.evaluate(() => F().ankomst().test.hold(null));
  tjek(`${navn}: turen kører færdig af sig selv`, await slut(p));
  await p.waitForTimeout(200);
  const efter = await kam(p);
  if (id === 'saturn') tjek('Saturn: ringene har fuld styrke bagefter', (await p.evaluate(() => F().ringLys())) === 1);
  await p.screenshot({ path: `${UD}/${id}-dag.png` });
  // Hvor en måne (eller på Mars et navn) står på skærmen, når kameraet er fremme
  const plads = await p.evaluate(() => {
    const steder = F().månePlads ? ['Titan', 'Rhea', 'Dione', 'Tethys', 'Enceladus', 'Mimas', 'Callisto', 'Ganymedes', 'Europa', 'Io'].map((n) => { try { return F().månePlads(n); } catch { return null; } }) : F().navne().map((n) => F().navnPlads(n));
    const v = document.getElementById('solsystemVindue').getBoundingClientRect();
    return steder.find((s) => s && s.foran !== false && s.x > v.left && s.x < v.right && document.elementFromPoint(s.x, s.y) === verdenTest.renderer.domElement) ?? null;
  });
  // Anden gang åbner kloden som før
  await p.evaluate((k) => { atomlabTest.solsystem.vælg('uranus'); atomlabTest.solsystem.vælg(k); }, id);
  await p.waitForTimeout(200);
  const igen = await kører(p);
  await slut(p);
  const før = await kam(p);
  tjek(`${navn}: anden gang sker den ikke, og slutstedet er det samme (${efter.afstand.toFixed(2)} og ${før.afstand.toFixed(2)})`, !igen && ens(efter, før), JSON.stringify([efter, før]));
  // Et tryk dér, hvor en måne kommer til at stå
  await forfra(p, id);
  await p.waitForTimeout(400);
  const hjemme = await p.evaluate(() => sted());
  const kørteFør = await kører(p);
  const s = plads ?? { x: 640, y: 300 };
  await p.mouse.click(s.x, s.y);
  const sluttet = await slut(p);
  await p.waitForTimeout(300);
  tjek(`${navn}: et tryk springer over og vælger ikke en måne eller et sted (${plads ? 'ramte et' : 'intet i billedet'})`, kørteFør && sluttet && (await p.evaluate(() => sted())) === hjemme && ens(await kam(p), før), JSON.stringify([kørteFør, sluttet, hjemme, await p.evaluate(() => sted()), await kam(p)]));
  if (plads) {
    await p.mouse.click(s.x, s.y);
    await p.waitForTimeout(300);
    tjek(`${navn}: det næste tryk samme sted vælger som før`, (await p.evaluate(() => sted())) !== hjemme, hjemme);
  }
  // Et træk
  await forfra(p, id);
  await p.waitForTimeout(400);
  await p.mouse.move(640, 300);
  await p.mouse.down();
  await p.mouse.move(700, 320, { steps: 4 });
  await p.mouse.up();
  tjek(`${navn}: et træk springer over`, (await slut(p)) && (await p.evaluate(() => sted())) === hjemme);
  // Flybyen midt i ankomsten
  await forfra(p, id);
  const knap = await p.waitForFunction(() => [...document.querySelectorAll('#solsystemBjælke button')].some((k) => k.textContent.trim() === '▶ Start flyby' && !k.disabled), null, { timeout: 60000, polling: 200 }).then(() => true, () => false);
  const kørte = await kører(p);
  await p.evaluate(() => [...document.querySelectorAll('#solsystemBjælke button')].find((k) => k.textContent.trim() === '▶ Start flyby')?.click());
  await p.waitForTimeout(300);
  const tur = await p.evaluate(() => ({ kører: F().ankomst().kører, trin: F().tur().trin, ring: F().ringLys?.() ?? 1 }));
  tjek(`${navn}: flybyen afbryder ankomsten og begynder ved første stop`, knap && kørte && !tur.kører && tur.trin === 0 && tur.ring === 1, JSON.stringify([knap, kørte, tur]));
}
await p.context().close();

// Et dybt link går direkte til stedet
for (const [id, stedId] of [['mars', 'olympus'], ['jupiter', 'maaner'], ['saturn', 'kanten']]) {
  const q = await åbn(`#solsystem:${id}:${stedId}`);
  await q.waitForTimeout(500);
  const r = await q.evaluate(() => ({ kører: F().ankomst().kører, sted: sted() }));
  tjek(`link til ${id}:${stedId} går direkte derhen`, !r.kører && r.sted === stedId, JSON.stringify(r));
  await q.context().close();
}

const r = await åbn('#solsystem', { reducedMotion: 'reduce' });
const rolig = [];
for (const id of ['mars', 'jupiter', 'saturn']) {
  await r.evaluate((k) => atomlabTest.solsystem.vælg(k), id);
  await r.waitForTimeout(300);
  rolig.push(!(await kører(r)) && (await kam(r)).sol > 0);
}
tjek('sker ikke med "reducer bevægelse"', rolig.every(Boolean), JSON.stringify(rolig));
await r.context().close();

// Titan set langt væk må ikke gøre billedet sort: Disens tanh gav NaN, og gløden bredte det ud til hele billedet (22. december
// 2026). Derfor med fuld grafik. Billedet med stjerner, Saturn og ringe fylder over 100 KB, et sort 12 KB.
const g = await chromium.launch({ args: ARGS, fuldGrafik: true });
const t = await (await g.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true })).newPage();
t.setDefaultTimeout(120000);
await t.goto(`${ADRESSE}/?test#solsystem`);
await t.evaluate(async () => { globalThis.V = (await import('/js/scene3d.js')).verden; atomlabTest.solsystem.vælg('saturn'); atomlabTest.solsystem.fænomen().ankomst().test.hold(1); });
await t.waitForFunction(() => !atomlabTest.solsystem.fænomen().ankomst().kører && V.målAfstand === null);
await t.waitForTimeout(1000);
await t.evaluate(() => { V.styring.autoRotate = false; V.kamera.position.set(70, 10, 60); });
await t.waitForTimeout(1500);
const kb = (await t.screenshot({ path: `${UD}/titan-langt-vaek.png`, clip: { x: 0, y: 60, width: 820, height: 500 } })).length / 1024;
const titan = await t.evaluate(() => { const p = atomlabTest.solsystem.fænomen().månePlads('Titan'); return p.x > 0 && p.x < innerWidth; });
tjek('Titan langt væk gør ikke billedet sort (NaN i disen)', titan && kb > 50, JSON.stringify([titan, Math.round(kb)]));
await g.close();

console.log(fejl.length ? 'Konsol: ' + fejl.join(' | ') : 'Konsol: ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig || fejl.length ? 1 : 0);
