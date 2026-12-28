// Pladen med gelé og bakterier fra Blender (js/liv/plade-blender.js), som alle får: Med ?plade=gammel hentes intet, tabletten henter kun de små
// udgaver, budgettet holder, et tryk rammer det rigtige felt på den vippede plade, billedet med bakterierne følger modellen, pladen og skiltet
// står inden for scenen og er ikke dækket, den gamle plade kommer frem, hvis filen eller modulet mangler, og på et langsomt net venter bakterierne.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const HØJ = { viewport: { width: 800, height: 1340 }, hasTouch: true, isMobile: true };
const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DELE = ['bord', 'gele', 'flade', 'skaal', 'naal'];
const vent = (side, f, arg = null) => side.waitForFunction(f, arg, { timeout: 40000, polling: 100 }).then(() => true, () => false);

async function åbn(valg, { gammel = false, bryd = null, langsom = null, lab = true } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: Object.fromEntries(['opskriften', 'ordene', 'kopien', 'fejlen'].map((id) => [id, { taget: 1 }])) })));
  const side = await ctx.newPage();
  const hentet = [];
  let bytes = 0;
  side.on('request', (r) => { if (/billeder\/liv\/plade|plade-blender/.test(r.url())) hentet.push(new URL(r.url()).pathname.split('/').pop()); });
  side.on('response', (r) => { if (/billeder\/liv\/plade/.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) {
    const kom = new Promise((f) => { giv = f; });
    await side.route(langsom, async (r) => { await kom; await r.continue(); });
  }
  // Reservens ur (6 s, js/blender/hent.js) får 60 s: Har maskinen travlt, når siderne ellers ikke at hente modellen
  await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${gammel ? '&plade=gammel' : ''}#liv`);
  await vent(side, () => window.atomlabTest?.liv?.aktiv() && atomlabTest.liv.celleKlar());
  const før = hentet.length;
  if (lab) await side.evaluate(() => atomlabTest.liv.pladeLab());
  if (!langsom) await vent(side, () => !atomlabTest.liv.overgang() && atomlabTest.liv.stille() && (atomlabTest.liv.plade()?.klar ?? true));
  return { side, hentet, før, bytes: () => bytes, giv, luk: () => ctx.close() };
}
const navne = (side) => side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); const ud = []; verden.scene.traverse((o) => { if (o.name && o.visible) ud.push(o.name); }); return ud; });
const har = (liste) => DELE.every((n) => liste.includes(n));
const sted = (side, k, j) => side.evaluate(([x, y]) => atomlabTest.liv.pladePunkt(x, y), [k, j]);

const [gammel, pc, høj, telefon] = await Promise.all([åbn(PC, { gammel: true }), åbn(PC), åbn(HØJ), åbn(TELEFON)]);
tjek('med ?plade=gammel er pladen den gamle, og intet af det nye hentes', !gammel.hentet.length && !har(await navne(gammel.side)) && await gammel.side.evaluate(() => atomlabTest.liv.plade() === null && atomlabTest.liv.fejlen().lab), JSON.stringify(gammel.hentet));
await gammel.luk();
tjek('pladen fra Blender er standard: Modellen hentes først, når pladen åbnes, og de nye filer fylder højst 0,25 MB', har(await navne(pc.side)) && pc.før === 0 && pc.bytes() > 5e4 && pc.bytes() <= 2.5e5, JSON.stringify([pc.før, pc.bytes()]));
tjek('tabletten henter kun de små udgaver, og de fylder højst 0,15 MB', har(await navne(høj.side)) && høj.hentet.every((n) => n === 'plade-blender.js' || /-lille\./.test(n)) && høj.bytes() > 2e4 && høj.bytes() <= 1.5e5, JSON.stringify([høj.hentet, høj.bytes()]));

// Pladen og skiltet står inden for vinduet, og "Næste skridt" og farverne dækker dem ikke
const plads = await Promise.all([pc, høj, telefon].map(({ side }) => side.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const v = document.getElementById('livVindue').getBoundingClientRect();
  const over = ['livMission', 'livFarver'].map((id) => document.getElementById(id).getBoundingClientRect());
  const p = atomlabTest.liv.plade().hjørner().map((q) => { q.project(verden.kamera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; });
  const x = p.map((q) => q[0]), y = p.map((q) => q[1]), k = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  // (skiltet begynder ved pladens venstre øverste hjørne, så "Næste skridt" må kun stå ved siden af eller over)
  const fri = (r) => !r.width || r.right <= p[2][0] || r.left >= k[2] || r.bottom <= k[1] + 1 || r.top >= k[3] - 1;
  return { inden: k[0] >= v.left - 1 && k[2] <= v.right + 1 && k[1] >= v.top - 1 && k[3] <= v.bottom + 1, fri: over.every(fri), bredde: (k[2] - k[0]) / v.width, k, v: [v.left, v.top, v.right, v.bottom], over: over.map((r) => [r.left, r.top, r.right, r.bottom]) };
})));
tjek('hele skålen og skiltet står inden for vinduet og er ikke dækket på pc, tablet på højkant og telefon', plads.every((x) => x.inden && x.fri && x.bredde > 0.4), JSON.stringify(plads.filter((x) => !(x.inden && x.fri && x.bredde > 0.4))));

// Et tryk rammer det felt, man peger på, selv om pladen er vippet
const trufne = await Promise.all([[pc, 5, 80], [høj, 6, 12], [telefon, 7, 60]].map(async ([{ side }, k, j]) => {
  const p = await sted(side, k, j);
  await side.mouse.click(p.x, p.y);
  const f = await side.evaluate(() => { atomlabTest.liv.fejlenSpol(0.1); return atomlabTest.liv.fejlen().frø; });
  return f && Math.abs(f.k - k) <= 1 && Math.abs(f.j - j) <= 1 ? null : { k, j, f };
}));
tjek('et tryk sætter bakterien i det felt, man peger på (pc, tablet og telefon)', trufne.every((x) => x === null), JSON.stringify(trufne));

// Billedet med bakterierne er det samme som modellen, og prikkerne med en fejl er i farve
await pc.side.evaluate(() => atomlabTest.liv.fejlenSpol(14));
await vent(pc.side, () => { const { prik, model: m } = atomlabTest.liv.plade(); let v = 0; for (let i = 0; i < m.n; i++) if (prik(i).skala > 0.98) v++; return v > 1500; }); // (de vokser frem på 0,35 s)
const følger = await pc.side.evaluate(() => {
  const L = atomlabTest.liv;
  const { prik, model: m } = L.plade();
  let galt = 0, voksne = 0;
  for (let i = 0; i < m.n; i++) {
    const p = prik(i);
    if (m.r[i] < 0 ? p.skala !== 0 : p.skala > 0 && p.fejl !== m.r[i]) galt++; // (en helt ny er først med i næste billede)
    if (p.skala > 0.98) voksne++;
  }
  return { galt, voksne, antal: m.antal(), medFejl: m.medFejlIFelt() };
});
tjek('billedet med bakterierne følger modellen felt for felt', følger.galt === 0 && følger.voksne > 1500 && følger.voksne > følger.antal * 0.8 && følger.medFejl > 0, JSON.stringify(følger));
await Promise.all([høj.luk(), telefon.luk()]);

// Trin 4 i turen: kun prikkerne med en fejl i feltet uden medicin pulserer, og et tryk på en af dem tæller
{
  const s = pc.side;
  await s.evaluate(() => atomlabTest.liv.pladeSpring(false));
  await s.evaluate(() => document.getElementById('livForløbFejlen').click());
  await vent(s, () => atomlabTest.liv.forløb.kører() === 'fejlen');
  await s.evaluate(() => atomlabTest.liv.forløb.til?.(3));
  for (let t = 0; t < 30 && (await s.evaluate(() => atomlabTest.liv.fejlen()?.trin)) !== 'tilfaeldig'; t++) {
    await s.evaluate(() => { const k = document.querySelector('#liv .fl-næste') ?? document.querySelector('#liv .fl-gæt'); k?.click(); atomlabTest.liv.fejlenSpol(6); });
    await s.waitForTimeout(250);
  }
  await vent(s, () => atomlabTest.liv.stille() && !atomlabTest.liv.overgang());
  const p4 = await s.evaluate(() => { atomlabTest.liv.fejlenSpol(0.3); const { prik, model: m } = atomlabTest.liv.plade(); let galt = 0, puls = 0; for (let i = 0; i < m.n; i++) { const vil = m.niveau[i] === 0 && m.r[i] > 0; if (prik(i).puls !== vil) galt++; if (vil) puls++; } return { trin: atomlabTest.liv.fejlen().trin, galt, puls, felt: atomlabTest.liv.fejlen().medFejlFelt }; });
  await s.evaluate(() => document.querySelector('#liv .fl-gæt')?.click());
  await s.waitForTimeout(400);
  const q = await sted(s, p4.felt.k, p4.felt.j);
  await s.mouse.click(q.x, q.y);
  const fundet = await vent(s, () => Boolean(atomlabTest.liv.fejlen()?.fejl));
  tjek('trin 4: prikkerne med en fejl i feltet uden medicin pulserer (og ingen andre), og et tryk på en af dem tæller', p4.trin === 'tilfaeldig' && p4.galt === 0 && p4.puls > 0 && fundet, JSON.stringify([p4, fundet]));
  await pc.luk();
}

// Mangler filen eller modulet, kommer den gamle plade frem og virker
const [brudte, langsom] = await Promise.all([
  Promise.all(['**/plade.glb', '**/liv/plade-blender.js'].map((bryd) => åbn(PC, { bryd }))),
  åbn(PC, { langsom: '**/plade.glb' }),
]);
const kom = await Promise.all(brudte.map(async ({ side, luk }) => {
  const p = await sted(side, 5, 50);
  await side.mouse.click(p.x, p.y);
  const t = await side.evaluate(() => { atomlabTest.liv.fejlenSpol(3); return { på: atomlabTest.liv.plade().på, klar: atomlabTest.liv.plade().klar, antal: atomlabTest.liv.fejlen().antal }; });
  const liste = await navne(side);
  await luk();
  return t.klar && !t.på && t.antal > 50 && !har(liste);
}));
tjek('mangler filen eller modulet, kommer den gamle plade frem og virker', kom.every(Boolean), JSON.stringify(kom));

// Et langsomt net: Bakterierne venter, til pladen kan ses, og så er den der med det samme næste gang
{
  const { side, giv, luk } = langsom;
  await vent(side, () => !atomlabTest.liv.overgang());
  const p = await sted(side, 5, 50);
  await side.mouse.click(p.x, p.y);
  const imens = await side.evaluate(() => { atomlabTest.liv.fejlenSpol(3); return { klar: atomlabTest.liv.plade().klar, frø: atomlabTest.liv.fejlen().frø, tid: atomlabTest.liv.fejlen().tid }; });
  giv();
  const fremme = await vent(side, () => atomlabTest.liv.plade().på && atomlabTest.liv.stille());
  const q = await sted(side, 5, 50);
  await side.mouse.click(q.x, q.y);
  const så = await side.evaluate(() => { atomlabTest.liv.fejlenSpol(3); return atomlabTest.liv.fejlen().antal; });
  await side.evaluate(() => { atomlabTest.liv.gåTil('celle'); });
  await vent(side, () => !atomlabTest.liv.overgang());
  const igen = await side.evaluate(() => { atomlabTest.liv.pladeLab(); return true; }) && await vent(side, () => atomlabTest.liv.plade().på && !atomlabTest.liv.overgang());
  tjek('mens filen hentes, venter bakterierne, og bagefter virker pladen, også væk og tilbage igen', !imens.klar && !imens.frø && imens.tid === 0 && fremme && så > 50 && igen, JSON.stringify([imens, fremme, så, igen]));
  await luk();
}
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
