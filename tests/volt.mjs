// Volt og ampere (#volt, docs/plan-volt.md): fysikken og teksterne, turens trin 1 og 2 med musen og med en finger, at svaret på gættet ikke
// kan ses, før man har gættet, slutkortet, laboratoriet, bordet med filen holdt tilbage, og at mærkerne står i scenen på telefonen.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { SKUBBET } from '../js/data/forloeb/volt.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { BATTERIER, volt, lampeAmpere, lampeKelvin, lampeSkær, kuglerISekundet, PANEL, KORT, panelFor } from '../js/data/volt.js';
import { fastTal } from '../js/data/levende-tal.js';
import { ORDBOG } from '../js/data/ordbog.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Data (Node) ----------
const n = [0, 1, 2, 3, 4];
const ampere = n.map((i) => fastTal(lampeAmpere(volt(i)), 1)).join(' ');
const skær = n.map((i) => lampeSkær(lampeKelvin(volt(i))));
tjek('tallene: 1,5 volt pr. batteri og 0,2-0,5 ampere, tråden er 2.700 K ved 6 volt, og hvert batteri giver mere lys end det forrige',
  n.map(volt).join() === '0,1.5,3,4.5,6' && ampere === '0,0 0,2 0,3 0,4 0,5' && lampeKelvin(6) === 2700 && lampeKelvin(1.5) > 1400 && lampeKelvin(1.5) < 1600
  && skær.every((s, i) => !i || s > skær[i - 1]) && skær[0] === 0 && skær[1] < 0.08 && skær[4] === 1, JSON.stringify([ampere, skær]));
tjek('kuglerne kan tælles: tre i sekundet ved 0,5 ampere og lidt over seks ved 1 ampere', Math.abs(kuglerISekundet(0.5) - 3.12) < 0.01 && Math.abs(kuglerISekundet(1) - 6.24) < 0.01);
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const forLange = SKUBBET.trin.filter((t) => antalOrd(t.så) > 26 || sætningerI(t.mere) > 3 || !t.ord.every((id) => ider.has(id)) || t.gæt?.valg.some((v) => !v.svar || antalOrd(v.tekst) > 2));
const alt = JSON.stringify([SKUBBET, PANEL, KORT]);
tjek('teksterne: to trin, ét gæt med korte svar, intet om ohm endnu, og volt og ampere peger på Spænding og Strøm i Ordbogen',
  SKUBBET.trin.length === 2 && FORLØB.includes(SKUBBET) && !forLange.length && !/ohm|modstand/i.test(alt) && n.every((i) => PANEL[panelFor(i)])
  && ORDBOG.find((o) => o.id === 'spaending').former.includes('volt') && ORDBOG.find((o) => o.id === 'stroem').former.includes('ampere'), forLange.map((t) => t.id).join());

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn(valg, { sti = '', bryd = null, langsom = null, tur = true } = {}) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(15000);
  let bytes = 0, giv;
  side.on('response', (r) => { if (/billeder\/(volt|strom)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  await side.goto(`${ADRESSE}/?test${tur ? '&forloebstart' : ''}${sti}#volt`);
  await side.waitForFunction((l) => (l ? atomlabTest.aktiv?.() === 'volt' : atomlabTest.volt?.synlig()), Boolean(langsom), { timeout: 30000, polling: 100 });
  if (tur) await side.waitForFunction(() => atomlabTest.volt.forløb.kører() === 'volt', null, { polling: 100 });
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); });
  return { side, bytes: () => bytes, giv };
}
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 15000, polling: 100 }).then(() => true, () => false);
const spol = (side, sek) => side.evaluate((s) => { atomlabTest.volt.spol(s); return atomlabTest.volt.tilstand(); }, sek);
const stille = (side) => vent(side, () => { atomlabTest.volt.spol(0.5); return !window.scene3d.fokusKører() && !atomlabTest.volt.tilstand().drejer; });
const fase = (side, f) => vent(side, (x) => atomlabTest.volt.forløb.fase() === x, f);
const plads = (side, id) => side.evaluate((i) => (typeof i === 'number' ? atomlabTest.volt.rørPlads(i) : atomlabTest.volt.plads(i)), id);
const næste = (side) => side.evaluate(() => atomlabTest.volt.ting().find((t) => t.startsWith('batteri')));
const mærker = (side) => side.evaluate(() => {
  const v = document.getElementById('voltVindue').getBoundingClientRect();
  return [...document.querySelectorAll('#voltVindue .volt-mærke')].filter((m) => !m.hidden).map((m) => {
    const r = m.getBoundingClientRect();
    return { tekst: m.textContent, inde: r.left >= v.left && r.right <= v.right + 1 && r.top >= v.top && r.bottom <= v.bottom + 1, bred: m.scrollWidth <= m.clientWidth + 1, r: [r.left, r.top, r.right, r.bottom] };
  });
});
const fri = (m) => m.every((a, i) => a.inde && a.bred && m.every((c, j) => j <= i || a.r[2] <= c.r[0] || c.r[2] <= a.r[0] || a.r[3] <= c.r[1] || c.r[3] <= a.r[1]));

const PC = { viewport: { width: 1280, height: 800 } };
const TELEFON = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true };

async function pc() {
  const { side: p } = await åbn(PC);
  await stille(p);
  const vinkel = () => p.evaluate(() => window.scene3d.verden.styring.getAzimuthalAngle());
  const [v0, start] = [await vinkel(), await spol(p, 0.1)];
  // Det første trækkes hen i røret, det næste slippes ude på bordet, og resten lægges i med et tryk og med knappen
  const [id, til] = [await næste(p), await plads(p, 1)];
  const fra = await plads(p, id);
  await p.mouse.move(fra.x, fra.y);
  await p.mouse.down();
  await p.mouse.move(fra.x + 20, fra.y - 20, { steps: 3 });
  const undervejs = await p.evaluate(() => atomlabTest.volt.trækker());
  await p.mouse.move(til.x, til.y - 25, { steps: 5 });
  await p.mouse.up();
  const to = await spol(p, 2);
  tjek('trin 1, musen: Et batteri trækkes hen i røret, falder på plads, kontakten lukker, og kameraet drejer ikke med',
    start.antal === 1 && undervejs === id && to.antal === 2 && to.lukket && to.volt === 3 && to.skær > start.skær * 3 && Math.abs((await vinkel()) - v0) < 0.01, JSON.stringify({ start, undervejs, to }));
  const id2 = await næste(p), fra2 = await plads(p, id2);
  await p.mouse.move(fra2.x, fra2.y);
  await p.mouse.down();
  await p.mouse.move(fra2.x + 60, fra2.y + 12, { steps: 4 });
  await p.mouse.up();
  const ved = await spol(p, 2);
  const q = await plads(p, id2);
  await p.mouse.click(q.x, q.y);
  const tre = await spol(p, 2);
  await p.click('#volt button:has-text("Læg et batteri i")');
  const fire = await spol(p, 2.5);
  tjek('… slippes det ved siden af, lægger det sig tilbage. Et tryk og knappen lægger de sidste i: 6 volt og fuldt lys, og trinnet er klaret',
    ved.antal === 2 && ved.sted.filter((s) => s === 'bord').length === 2 && tre.antal === 3 && fire.antal === BATTERIER && fire.lukket && fire.volt === 6 && fire.skær > 0.95 && await fase(p, 'så'), JSON.stringify([ved.sted, tre.antal, fire]));
  // Trin 2: Intet på skærmen må vise svaret, før man har gættet og trykket
  await p.click('#volt button:has-text("Næste")');
  await stille(p);
  const før = await spol(p, 2);
  const m = (await mærker(p)).map((x) => x.tekst);
  tjek('trin 2: Ringen før lampen viser 0,5 ampere, og svaret kan ikke ses (ringen efter viser "?", tæller ikke, og kuglerne er dækket)',
    m.some((t) => t.includes('0,5 ampere')) && m.some((t) => t.includes('Efter lampen?')) && !før.tændt[1] && før.talt[0] > 2 && før.skjult && før.dæk === 1, JSON.stringify([m, før.talt, før.dæk]));
  await p.click('#volt button:text-is("Det samme")');
  await vent(p, () => atomlabTest.volt.ting().includes('efter'));
  await stille(p);
  const r = await plads(p, 'efter');
  await p.mouse.click(r.x, r.y);
  const e0 = await spol(p, 0.1);
  const e1 = await spol(p, 4);
  tjek('… efter gættet tændes ringen med et tryk, og begge tæller lige mange (ca. 12 kugler på 4 sekunder)',
    e1.tændt[1] && !e1.skjult && Math.abs((e1.talt[1] - e0.talt[1]) - (e1.talt[0] - e0.talt[0])) <= 1 && Math.abs(e1.talt[1] - e0.talt[1] - 12.5) <= 1.5 && await fase(p, 'så'), JSON.stringify([e0.talt, e1.talt]));
  await p.click('#volt button:has-text("Næste")');
  const k = await læsSlutKort(p, 'volt');
  tjek('slutkortet kommer med kernesætningen, tre veje og alt inden for kortet', k.side1?.inden && !k.side1.rulles && k.side1.tekst.includes('Volt er, hvor hårdt der skubbes') && k.side2.inden && !k.side2.rulles && k.side2.veje.length === 3 && k.side2.primære === 1, JSON.stringify(k)?.slice(0, 600));
  await p.click('#volt button:has-text("Leg med kredsløbet")');
  // Laboratoriet: antallet vælges, og et skærmskift midt i et træk rydder op
  await p.click('[data-volt-antal="0"]');
  const tom = await spol(p, 4);
  const titel = await p.textContent('#voltTitel');
  await p.click('[data-volt-antal="4"]');
  const fuld = await spol(p, 4);
  await stille(p);
  tjek('laboratoriet: Med 0 batterier er der hverken lys eller strøm, med 4 er der 6 volt, og panelet siger det samme',
    tom.antal === 0 && !tom.lukket && tom.ampere === 0 && titel === PANEL.tom.titel && fuld.antal === 4 && (await p.textContent('#voltTal')).replace(/\s/g, '').includes('6,0volt'), JSON.stringify([tom.antal, titel, fuld.antal, await p.textContent('#voltTal')]));
  const f = await plads(p, 3);
  await p.mouse.move(f.x, f.y);
  await p.mouse.down();
  await p.mouse.move(f.x, f.y + 40, { steps: 3 });
  await p.evaluate(() => { location.hash = '#'; });
  await vent(p, () => atomlabTest.aktiv() !== 'volt');
  await p.mouse.up();
  tjek('et skærmskift midt i et træk rydder op: Bordet er væk, kameraet kan drejes, og rumstøvet er tilbage',
    await p.evaluate(() => !atomlabTest.volt.opdateres() && atomlabTest.volt.trækker() === null && window.scene3d.verden.styring.enabled && window.scene3d.rumstøvVist()));
  await p.close();
}

async function telefon() {
  const { side: t, bytes } = await åbn({ ...TELEFON, reducedMotion: 'reduce' }); // (hele turen virker også med "reducer bevægelse")
  await stille(t);
  const m1 = await mærker(t);
  for (let i = 0; i < 3; i++) {
    const q = await plads(t, await næste(t));
    await t.touchscreen.tap(q.x, q.y);
    await spol(t, 2);
  }
  const alle = await spol(t, 2);
  tjek('telefon: Batterierne lægges i røret med en finger, alle mærker står i scenen uden at dække hinanden, og bordet fylder højst 0,6 MB',
    alle.antal === 4 && fri(m1) && m1.length === 3 && bytes() > 2e5 && bytes() < 6e5, JSON.stringify([alle.antal, bytes(), m1]));
  await fase(t, 'så');
  await t.click('#volt button:has-text("Næste")');
  await stille(t);
  const m2 = await mærker(t);
  const rulles = await t.evaluate(() => { const k = document.querySelector('#volt .fl-tekst')?.parentElement; return k ? k.scrollHeight - k.clientHeight : 99; });
  await t.click('#volt button:text-is("Mindre")');
  await vent(t, () => atomlabTest.volt.ting().includes('efter'));
  await stille(t);
  const r = await plads(t, 'efter');
  await t.touchscreen.tap(r.x, r.y);
  const e = await spol(t, 3);
  tjek('telefon: Begge ringe og skilte står i scenen, linjen rulles ikke, og ringen tændes med en finger', fri(m2) && m2.length === 2 && rulles <= 1 && e.tændt[1] && await fase(t, 'så'), JSON.stringify([m2, rulles, e.tændt]));
  await t.close();
}

async function nødløsning() {
  // (den langsomme først og alene: Efter 6 sekunder kommer de simple former)
  const { side: la, giv } = await åbn(PC, { langsom: '**/billeder/volt/bord.glb', tur: false });
  const skjult = await la.evaluate(() => !atomlabTest.volt.synlig());
  giv();
  tjek('holdes filen tilbage, ses intet halvt bord, og bordet fra Blender kommer bagefter', skjult && await vent(la, () => atomlabTest.volt.synlig() && atomlabTest.volt.blender() !== null));
  await la.close();
  const [{ side: gl }, { side: br }] = await Promise.all([åbn(PC, { sti: '&bord=gammel', tur: false }), åbn(PC, { bryd: '**/billeder/volt/bord.glb', tur: false })]);
  const spil = (s) => s.evaluate(() => { const l = atomlabTest.volt; l.antal(4); l.spol(5); return { simpel: l.blender() === null, antal: l.tilstand().antal, lys: l.tilstand().skær > 0.95 }; });
  const [g, x] = [await spil(gl), await spil(br)];
  tjek('?bord=gammel og en fil, der mangler, giver de simple former, og alt virker', [g, x].every((s) => s.simpel && s.antal === 4 && s.lys), JSON.stringify([g, x]));
  await Promise.all([gl, br].map((x2) => x2.close()));
}

const dele = { pc, telefon, nødløsning };
await Promise.all(Object.entries(dele).map(([navn, f]) => f().catch((e) => tjek(`${navn} kørte til ende`, false, e.message.slice(0, 700)))));
tjek('ingen fejl i konsollen', fejl.length === 0, [...new Set(fejl)].join('\n').slice(0, 1500));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
