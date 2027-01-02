// Volt og ampere (#volt, docs/arkiv/plan-volt.md): fysikken og teksterne, turens fem trin med musen og med en finger, at svaret på gættet ikke
// kan ses, før man har gættet, slutkortet, laboratoriet med begge borde, bordet med filen holdt tilbage, og at mærkerne står i scenen på telefonen.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { SKUBBET } from '../js/data/forloeb/volt.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { BATTERIER, CYKLIST, volt, lampeAmpere, lampeKelvin, lampeSkær, kuglerISekundet, ohmsLov, trådKelvin, PANEL, KORT, panelFor, HJEMME, cyklisterTil, OHM, SMELTER, SMELTET, KORT_HJEM, UDFORDRINGER, trådGrader } from '../js/data/volt.js';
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
tjek('varmetråden: Ohms lov, og gløden følger watt pr. centimeter (ca. 300 °C ved 0,2 og 700 °C ved 0,8)',
  ohmsLov(6, 6) === 1 && ohmsLov(6, 12) === 0.5 && ohmsLov(3, 6) === 0.5 && Math.abs(trådKelvin(0.2) - 573) < 25 && Math.abs(trådKelvin(0.8) - 973) < 25 && trådKelvin(0) === 293, [trådKelvin(0.2), trådKelvin(0.8)].join());
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const forLange = SKUBBET.trin.filter((t) => antalOrd(t.så) > 26 || sætningerI(t.mere) > 3 || !t.ord.every((id) => ider.has(id)) || t.gæt?.valg.some((v) => !v.svar || antalOrd(v.tekst) > 2));
tjek('teksterne: fem trin, to gæt med korte svar, 20 cyklister er elkedlens 2.000 watt, og volt, ampere og ohm peger på Spænding, Strøm og Modstand i Ordbogen',
  SKUBBET.trin.length === 5 && SKUBBET.trin.filter((t) => t.gæt).length === 2 && CYKLIST.antal * CYKLIST.watt === 2000 && Math.round(2000 / 230 * 10) === 87 && FORLØB.includes(SKUBBET) && !forLange.length && ORDBOG.find((o) => o.id === 'modstand').former.includes('ohm') && n.every((i) => PANEL[panelFor(i)])
  && ORDBOG.find((o) => o.id === 'spaending').former.includes('volt') && ORDBOG.find((o) => o.id === 'stroem').former.includes('ampere'), forLange.map((t) => t.id).join());

tjek('derhjemme: Opladeren er en tiendedel cyklist, spilcomputeren 4 og elkedlen 20, og tekstens "ti telefoner" og "200 telefonopladere" passer',
  JSON.stringify(Object.keys(HJEMME).map(cyklisterTil)) === '[{"antal":1,"andel":0.1},{"antal":4,"andel":1},{"antal":20,"andel":1}]' && CYKLIST.watt / HJEMME.oplader.watt === 10 && HJEMME.elkedel.watt / HJEMME.oplader.watt === 200 && 150000 / CYKLIST.watt === 1500);

// (kanthal smelter ved ca. 1.425-1.500 °C, og en omgang på 15 cm er 12 ohm, altså 0,8 ohm pr. cm)
const smelteGrader = trådKelvin(SMELTER ** 2 * 0.8) - 273;
tjek('kortslutningen: Tråden smelter mellem 1.425 og 1.500 °C. Den kan gløde med to batterier uden at smelte, og i turen kan den ikke smelte',
  smelteGrader > 1425 && smelteGrader < 1500 && ohmsLov(volt(2), 3) === 1 && ohmsLov(volt(2), 1.5) < SMELTER && ohmsLov(volt(4), OHM.tur) < SMELTER && ohmsLov(volt(1), OHM.mindst) > SMELTER, String(smelteGrader));
tjek('… advarslen siger hvorfor, "kortslutning" står i Ordbogen, og bordene har fire og tre kort (fem cyklister døgnet rundt er 4.500 kilowatt-timer om året)',
  /brænder dig/.test(SMELTET.tekst) && /brand/.test(SMELTET.tekst) && ider.has('kortslutning') && KORT.length === 4 && KORT_HJEM.length === 3 && Math.round(4.5e6 / 8760 / CYKLIST.watt) === 5);

// (ohm falder i hak ved hver halve. Løsninger: antal batterier og ohm, der rammer tallet uden at smelte tråden)
const løsninger = (ok1) => [1, 2, 3, 4].flatMap((a) => Array.from({ length: 24 }, (_, i) => (i + 1) / 2).filter((o) => ohmsLov(volt(a), o) <= SMELTER && ok1(a, ohmsLov(volt(a), o))).map((o) => `${a}:${o}`)).join(' ');
const [uA, uW, uG] = UDFORDRINGER;
tjek('udfordringerne: 1 ampere kan laves på fire måder, 6 watt på tre, og to batterier gløder ved 1,5 til 3 ohm. Kortet har en tekst til hver løsning',
  løsninger((a, i) => Math.abs(i - uA.ampere) <= uA.slør) === '1:1.5 2:3 3:4.5 4:6' && løsninger((a, i) => Math.abs(volt(a) * i - uW.watt) <= uW.slør) === '2:1.5 3:3.5 4:6'
  && løsninger((a, i) => a === 2 && trådGrader(i) > uG.grader) === '2:1.5 2:2 2:2.5 2:3' && [2, 3, 4].every((antal) => uW.tekst([{ antal }])) && uW.antal === 2 && volt(2) * ohmsLov(volt(2), uW.ohm) === 1.5);

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn(valg, { sti = '', bryd = null, langsom = null, tur = true } = {}) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(15000);
  let bytes = 0, hjem = 0, giv; // (elkedlens filer til trin 5 tælles for sig)
  side.on('response', (r) => { const fylder = Number(r.headers()['content-length'] ?? 0); if (/billeder\/volt\/(hjem|ting)/.test(r.url())) hjem += fylder; else if (/billeder\/(volt|strom)\//.test(r.url())) bytes += fylder; });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  await side.goto(`${ADRESSE}/?test${tur ? '&forloebstart' : ''}${sti}#volt`);
  await side.waitForFunction((l) => (l ? atomlabTest.aktiv?.() === 'volt' : atomlabTest.volt?.synlig()), Boolean(langsom), { timeout: 30000, polling: 100 });
  if (tur) await side.waitForFunction(() => atomlabTest.volt.forløb.kører() === 'volt', null, { polling: 100 });
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); });
  return { side, bytes: () => bytes, hjem: () => hjem, giv };
}
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 15000, polling: 100 }).then(() => true, () => false);
const spol = (side, sek) => side.evaluate((s) => { atomlabTest.volt.spol(s); return atomlabTest.volt.tilstand(); }, sek);
// (og to tegnede billeder bagefter: Springer kameraet, står mærkerne først rigtigt, når billedet er tegnet)
const stille = async (side) => {
  const ro = await vent(side, () => { atomlabTest.volt.spol(0.5); return !window.scene3d.fokusKører() && !atomlabTest.volt.tilstand().drejer; });
  await side.evaluate(() => new Promise((f) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(f))); }));
  return ro;
};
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

const elkedel = (side) => vent(side, () => { atomlabTest.volt.spol(0.1); const h = atomlabTest.volt.hjem(); return h.tilst === 'åben' && h.tæppe === 0; });
const hjemme = (side) => side.evaluate(() => atomlabTest.volt.hjem());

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
  // De 4 sekunder spoles og tælles i ét kald: Mellem to kald tegner siden videre, og 0,4 s ekstra gav 15 kugler (2. januar 2027)
  const [e0, e1] = await p.evaluate(() => [0.1, 4].map((sek) => { atomlabTest.volt.spol(sek); return structuredClone(atomlabTest.volt.tilstand()); }));
  tjek('… efter gættet tændes ringen med et tryk, og begge tæller lige mange (ca. 12 kugler på 4 sekunder)',
    e1.tændt[1] && !e1.skjult && Math.abs((e1.talt[1] - e0.talt[1]) - (e1.talt[0] - e0.talt[0])) <= 1 && Math.abs(e1.talt[1] - e0.talt[1] - 12.5) <= 1.5 && await fase(p, 'så'), JSON.stringify([e0.talt, e1.talt]));
  // Trin 3: Varmetråden kommer, kameraet flyver ind i ledningen, og et tryk i scenen fører ud igen
  // Byttet og turen gennem kobberet varer kun kort, så de læses i selve trykket og i det kald, der ser dem
  await p.evaluate(() => addEventListener('click', () => { atomlabTest.volt.spol(0.5); window.byttet = structuredClone(atomlabTest.volt.tilstand()); }, { once: true }));
  await p.click('#volt button:has-text("Næste")');
  const bytter = await p.evaluate(() => window.byttet);
  const ind = (f, mere = 0) => vent(p, ([x, mere]) => {
    atomlabTest.volt.spol(0.1);
    if (atomlabTest.volt.inde().hvor !== x) return false;
    if (mere) atomlabTest.volt.spol(mere);
    window.derinde = { inde: { ...atomlabTest.volt.inde() }, synlig: atomlabTest.volt.synlig(), skilte: [...document.querySelectorAll('#voltVindue .volt-mærke')].filter((m) => !m.hidden).map((m) => m.textContent).join() };
    return true;
  }, [f, mere]);
  const kobber = await ind(1), { synlig: fremme, skilte: skilt1 } = await p.evaluate(() => window.derinde ?? {});
  const uorden = await ind(2, 1.5), { inde: i2, skilte: skilt2 } = await p.evaluate(() => window.derinde);
  tjek('trin 3: Varmetråden tager lampens plads (kredsen er åben imens), og turen går gennem kobber og varmetråd uden bordet',
    bytter.bytter && bytter.ampere === 0 && kobber && !fremme && uorden && skilt1.includes('1 Kobber') && skilt2.includes('2 Varmetråd') && i2.atomer > 1500 && i2.sammenstød > 30, JSON.stringify([bytter.bytter, kobber, fremme, uorden, skilt1, skilt2, i2]));
  await p.mouse.click(640, 300);
  await vent(p, () => { atomlabTest.volt.spol(0.2); return !atomlabTest.volt.inde().kører; });
  await stille(p);
  const o6 = await spol(p, 1);
  const [kl, mk] = [await plads(p, 'klemme'), await plads(p, 'mærket')];
  await p.mouse.move(kl.x, kl.y);
  await p.mouse.down();
  await p.mouse.move((kl.x + mk.x) / 2, kl.y + 8, { steps: 4 });
  const midt = await spol(p, 0.2);
  await p.mouse.move(mk.x - 12, mk.y + 10, { steps: 4 });
  await p.mouse.up();
  const o12 = await spol(p, 3);
  tjek('… bordet er tilbage, klemmen trækkes til mærket: 6 ohm og 1 ampere bliver til 12 ohm og en halv, og gløden går ud',
    o6.ampere === 1 && o6.trådSkær > 0.1 && await p.evaluate(() => atomlabTest.volt.synlig()) && midt.ohm > 8 && midt.ohm < 10 && o12.ohm === 12 && o12.ampere === 0.5 && o12.trådSkær < 0.01 && await fase(p, 'så'), JSON.stringify([o6.ampere, o6.trådSkær, midt.ohm, o12.ohm, o12.ampere, o12.trådSkær]));
  await p.click('#volt button:has-text("Næste")');
  await stille(p);
  const w2 = await spol(p, 1), f2 = (await mærker(p)).map((x) => x.tekst);
  for (let i = 0; i < 2; i++) { await p.click('#volt button:has-text("Læg et batteri i")'); await spol(p, 2); }
  const w4 = await spol(p, 4), f4 = (await mærker(p)).map((x) => x.tekst);
  const nær = (a, c) => Math.abs(a - c) < 0.02;
  tjek('trin 4: Firkanten går fra 1,5 til 6 watt og bliver dobbelt så høj og dobbelt så bred, og tråden gløder igen',
    w2.watt === 1.5 && w4.watt === 6 && nær(w4.firkant.b, 2 * w2.firkant.b) && nær(w4.firkant.h, 2 * w2.firkant.h) && ['3 volt', '0,5 ampere', '1,5 watt'].every((t) => f2.includes(t)) && ['6 volt', '1 ampere', '6 watt'].every((t) => f4.includes(t)) && w4.trådSkær > 0.1 && await fase(p, 'så'), JSON.stringify([w2.watt, w2.firkant, w4.watt, w4.firkant, f2, f4]));
  // Trin 5: Intet viser svaret, før man har gættet og trykket på den røde knap
  await p.click('#volt button:has-text("Næste")');
  const fremme5 = await elkedel(p);
  await stille(p);
  const h0 = await hjemme(p), m0 = (await mærker(p)).map((x) => x.tekst).join(' ');
  tjek('trin 5: Elkedlen kommer med én cyklist, der står stille på 100 watt, bordet er væk, og svaret kan ikke ses',
    fremme5 && h0.vist && h0.blender && !(await p.evaluate(() => atomlabTest.volt.synlig())) && h0.cyklister === 1 && h0.vej === 0 && !h0.tændt && m0.includes('100 watt') && !/cyklist|2\.000/.test(m0), JSON.stringify([h0, m0]));
  await p.click('#volt button.fl-gæt:text-is("2")');
  await vent(p, () => atomlabTest.volt.ting().includes('taend'));
  const kn = await plads(p, 'taend');
  await p.mouse.click(kn.x, kn.y);
  const h1 = await p.evaluate(() => { atomlabTest.volt.spol(2.5); return structuredClone(atomlabTest.volt.hjem()); });
  await spol(p, 9);
  const h2 = await hjemme(p), m2 = (await mærker(p)).map((x) => x.tekst).join(' ').replace(/\s+/g, ' ');
  tjek('… et tryk på knappen: Cyklisterne kommer én ad gangen, til der er 20 og 2.000 watt, vandet koger, og dampen står op',
    h1.tændt && h1.cyklister > 3 && h1.cyklister < 15 && h1.grader < 60 && h2.cyklister === 20 && h2.watt === 2000 && h2.grader === 100 && h2.damp > 0.8 && /20 ?cyklister ?· ?2\.000 ?watt/.test(m2) && await fase(p, 'så'), JSON.stringify([h1, h2, m2]));
  await p.click('#volt button:has-text("Næste")');
  const k = await læsSlutKort(p, 'volt');
  tjek('slutkortet kommer med kernesætningen, tre veje og alt inden for kortet', k.side1?.inden && !k.side1.rulles && k.side1.tekst.includes('Volt skubber, ampere er det, der løber') && k.side2.inden && !k.side2.rulles && k.side2.veje.length === 3 && k.side2.primære === 1, JSON.stringify(k)?.slice(0, 600));
  await p.click('#volt button:has-text("Leg med kredsløbet")');
  await vent(p, () => { atomlabTest.volt.spol(0.1); return atomlabTest.volt.synlig() && atomlabTest.volt.hjem().tilst === 'lukket' && atomlabTest.volt.hjem().tæppe === 0; });
  // Laboratoriet: antallet vælges, og et skærmskift midt i et træk rydder op
  await p.click('[data-volt-antal="0"]');
  const tom = await spol(p, 4);
  const titel = await p.textContent('#voltTitel');
  await p.click('[data-volt-del="lampe"]');
  await p.click('[data-volt-antal="4"]');
  const fuld = await spol(p, 4);
  await stille(p);
  tjek('laboratoriet: Med 0 batterier er der hverken lys eller strøm, med 4 er der en halv ampere, og panelet siger det samme',
    tom.antal === 0 && !tom.lukket && tom.ampere === 0 && titel === PANEL.tom.titel && fuld.antal === 4 && fuld.element === 'lampe' && fuld.skær > 0.95 && (await p.textContent('#voltTal')).replace(/\s/g, '').includes('0,5ampere'), JSON.stringify([tom.antal, titel, fuld.antal, await p.textContent('#voltTal')]));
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
  const { side: t, bytes, hjem } = await åbn({ ...TELEFON, reducedMotion: 'reduce' }); // (hele turen virker også med "reducer bevægelse")
  await stille(t);
  const m1 = await mærker(t);
  for (let i = 0; i < 3; i++) {
    const q = await plads(t, await næste(t));
    await t.touchscreen.tap(q.x, q.y);
    await spol(t, 2);
  }
  const alle = await spol(t, 2);
  tjek('telefon: Batterierne lægges i røret med en finger, alle mærker står i scenen uden at dække hinanden, bordet fylder højst 0,6 MB, og elkedlen er ikke hentet endnu',
    alle.antal === 4 && fri(m1) && m1.length === 3 && bytes() > 2e5 && bytes() < 6e5 && hjem() === 0, JSON.stringify([alle.antal, bytes(), hjem(), m1]));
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
  // Trin 3 og 4 med "reducer bevægelse": Kameraet toner i stedet for at flyve, en knap fører ud igen, og "Næste ›" gør resten
  const rul = () => t.evaluate(() => { const k2 = document.querySelector('#volt .fl-tekst')?.parentElement; return k2 ? k2.scrollHeight - k2.clientHeight : 99; });
  await t.click('#volt button:has-text("Næste")');
  const inde = await vent(t, () => { atomlabTest.volt.spol(0.1); return atomlabTest.volt.inde().hvor === 2; });
  const rul3 = await rul();
  await t.click('#volt button:has-text("Gør tråden længere")');
  await vent(t, () => { atomlabTest.volt.spol(0.2); return !atomlabTest.volt.inde().kører; });
  await stille(t);
  const m3 = await mærker(t), o = await spol(t, 3), så3 = await fase(t, 'så');
  await t.click('#volt button:has-text("Næste")');
  await stille(t);
  const m4 = await mærker(t), rul4 = await rul();
  await t.click('#volt button:has-text("Næste")');
  const w = await spol(t, 8);
  await stille(t);
  const m5 = await mærker(t);
  tjek('telefon: Trin 3 og 4 virker med "reducer bevægelse", mærkerne dækker ikke hinanden, og linjen rulles ikke',
    inde && så3 && o.ohm === 12 && w.watt === 6 && [m3, m4, m5].every((x) => fri(x) && x.length >= 2) && rul3 <= 1 && rul4 <= 1 && await fase(t, 'så'), JSON.stringify([inde, så3, o.ohm, w.watt, rul3, rul4, m3, m4, m5]));
  // Trin 5 med "reducer bevægelse": Cyklisterne toner frem på deres pladser, og "Næste ›" tænder elkedlen
  await t.click('#volt button:has-text("Næste")');
  const e5 = await elkedel(t);
  await stille(t);
  const m6 = await mærker(t), rul5 = await rul();
  await t.click('#volt button:has-text("Næste")');
  await spol(t, 12);
  await stille(t);
  const h = await hjemme(t), m7 = await mærker(t);
  tjek('telefon: Trin 5 virker med "reducer bevægelse", mærkerne dækker ikke hinanden, linjen rulles ikke, og filerne fylder højst 0,6 MB',
    e5 && h.blender && h.cyklister === 20 && h.grader === 100 && h.fart < 4 && fri(m6) && m6.length === 2 && fri(m7) && m7.length === 1 && rul5 <= 1 && await fase(t, 'så') && (await rul()) <= 1 && hjem() > 1e5 && hjem() < 6e5, JSON.stringify([e5, h, m6, m7, rul5, hjem()]));
  await t.close();
}

// Laboratoriets andet bord, på telefonen: tingene tændes og slukkes, og man kan gå tilbage til kredsløbet
async function derhjemme() {
  const { side: d, hjem } = await åbn(TELEFON, { tur: false });
  const klar = () => vent(d, () => { atomlabTest.volt.spol(0.1); const h = atomlabTest.volt.hjem(); return h.tilst === 'åben' && h.tæppe === 0 && !['mangler', 'hentes'].includes(h.tingene); });
  const skjult = (v) => d.evaluate((q) => [...document.querySelectorAll(`#volt [data-volt-ved="${q}"]`)].every((e) => e.offsetParent === null), v);
  const tekster = async () => (await mærker(d)).map((x) => x.tekst).join(' ').replace(/\s+/g, ' ');
  const s0 = [await skjult('hjem'), await skjult('kreds')];
  await d.click('[data-volt-bord="hjem"]');
  const ude = await klar();
  await stille(d);
  const [h0, m0, s1] = [await hjemme(d), await mærker(d), [await skjult('hjem'), await skjult('kreds')]];
  tjek('derhjemme: Bordet skifter gennem tæppet, elkedlen er slukket med én cyklist, kun dens knapper ses, og filerne fylder højst 0,6 MB i alt',
    ude && h0.valgt === 'elkedel' && h0.blender && h0.tingene === 'klar' && !h0.tændt && h0.cyklister === 1 && !(await d.evaluate(() => atomlabTest.volt.synlig())) && s0.join() === 'true,false' && s1.join() === 'false,true' && fri(m0) && m0.length === 2 && hjem() > 3e5 && hjem() < 6e5, JSON.stringify([ude, h0, m0, s0, s1, hjem()]));
  const kn = await plads(d, 'taend');
  await d.touchscreen.tap(kn.x, kn.y);
  await spol(d, 12);
  const h1 = await hjemme(d), t1 = await d.textContent('#voltTal');
  await stille(d);
  const kn2 = await plads(d, 'taend');
  await d.touchscreen.tap(kn2.x, kn2.y);
  await spol(d, 2.5);
  const h2 = await hjemme(d);
  await spol(d, 20);
  const h3 = await hjemme(d), t3 = await d.textContent('#voltTal');
  tjek('… knappen tænder og slukker: 20 cyklister og 8,7 ampere, så kører de hjem én ad gangen, den første standser, og vandet køler af',
    h1.cyklister === 20 && h1.grader === 100 && t1.includes('8,7') && t1.includes('2.000') && !h2.tændt && h2.cyklister > 2 && h2.cyklister < 19 && h2.grader < 95 && h3.cyklister === 1 && h3.fart === 0 && h3.grader === 20 && h3.damp < 0.05 && !/[1-9]/.test(t3), JSON.stringify([h1, t1, h2, h3, t3]));
  const prøv = async (ting) => {
    await d.evaluate((x) => document.querySelector(`[data-volt-ting="${x}"]`).click(), ting);
    await vent(d, (x) => { atomlabTest.volt.spol(0.1); const h = atomlabTest.volt.hjem(); return h.valgt === x && h.tæppe === 0; }, ting);
    await spol(d, 0.5);
    const før = { ...await hjemme(d), kontakt: await d.getAttribute('#voltTænd', 'aria-pressed') ?? await d.getAttribute('#voltTænd', 'aria-checked') };
    await d.evaluate(() => document.getElementById('voltTænd').click());
    await spol(d, 9);
    await stille(d);
    const m = await mærker(d);
    return { før, h: await hjemme(d), t: await tekster(), fri: fri(m) };
  };
  const sp = await prøv('spil'), sk = await plads(d, 'skaerm');
  await d.touchscreen.tap(sk.x, sk.y);
  const op = await prøv('oplader');
  tjek('… spilcomputeren får 4 cyklister og 400 watt, og opladeren en tiendedel cyklist, der triller langsomt, mens telefonen lades',
    !sp.før.tændt && sp.h.cyklister === 4 && sp.h.watt === 400 && sp.h.grader === 20 && /4 ?cyklister/.test(sp.t) && sp.fri && !op.før.tændt && op.før.kontakt === 'false' && op.h.cyklister === 1 && Math.abs(op.h.watt - 10) < 1e-6 && op.h.fart > 0.5 && op.h.fart < 1 && op.h.procent > 40 && /En tiendedel ?cyklist ?· ?10 ?watt/.test(op.t) && op.fri, JSON.stringify([sp, op]));
  await d.click('[data-volt-bord="kreds"]');
  const igen = await vent(d, () => { atomlabTest.volt.spol(0.1); const h = atomlabTest.volt.hjem(); return atomlabTest.volt.synlig() && h.tilst === 'lukket' && h.tæppe === 0 && !h.vist; });
  await stille(d);
  await d.evaluate(() => { atomlabTest.volt.vælgBord('hjem'); atomlabTest.volt.startTur(); });
  await spol(d, 1);
  const tur = await d.evaluate(() => atomlabTest.volt.synlig() && atomlabTest.volt.trin() === 'volt' && !atomlabTest.volt.hjem().vist);
  tjek('… tilbage til kredsløbet står bordet der igen, og turen kan startes fra bordet derhjemme', igen && tur, JSON.stringify([igen, tur]));
  await d.close();
}

// Kortslutningen i laboratoriet: Klemmen trækkes helt ned, tråden smelter over, og en ny sættes i
async function smelter() {
  const { side: k } = await åbn(PC, { tur: false });
  await k.evaluate(() => { const l = atomlabTest.volt; l.antal(4); l.spol(4); l.vælgDel('tråd'); l.spol(3); });
  await stille(k);
  const [fra, til] = [await plads(k, 'klemme'), await plads(k, 'før')];
  await k.mouse.move(fra.x, fra.y);
  await k.mouse.down();
  await k.mouse.move(til.x, fra.y, { steps: 6 });
  const s1 = await spol(k, 0.1), holder = await k.evaluate(() => atomlabTest.volt.trækker());
  await k.mouse.up();
  const s2 = await spol(k, 1);
  tjek('kortslutningen: Trækkes klemmen helt ned med musen, bliver tråden hvid, den slipper fingeren og smelter over, og strømmen stopper',
    s1.smelter && s1.ampere > 2.2 && s1.ampere < 2.5 && holder === null && s2.brudt && s2.ampere === 0, JSON.stringify([s1.smelter, s1.ampere, holder, s2.brudt, s2.ampere]));
  const besked = await vent(k, () => { const e = document.querySelector('#voltVindue .undertekst, .undertekst'); return e && e.offsetParent !== null && /brand/.test(e.textContent); });
  await spol(k, 1);
  await stille(k);
  const m = await mærker(k), titel = await k.textContent('#voltTitel'), ny = await plads(k, 'ny');
  tjek('… advarslen kommer, panelet forklarer, og "Ny tråd" står ved hullet', besked && titel === PANEL.smeltet.titel && m.some((x) => x.tekst.startsWith('Ny tråd')) && !m.some((x) => x.tekst.includes('ohm')) && fri(m), JSON.stringify([besked, titel, m.map((x) => x.tekst)]));
  await k.mouse.click(ny.x, ny.y);
  const s3 = await spol(k, 2.5);
  const væk = await vent(k, () => ![...document.querySelectorAll('.undertekst')].some((e) => e.offsetParent !== null && /brand/.test(e.textContent)));
  tjek('… et tryk sætter en ny tråd i: 6 ohm og 1 ampere igen, og advarslen er væk', !s3.brudt && s3.ohm === 6 && Math.abs(s3.ampere - 1) < 1e-6 && væk, JSON.stringify([s3.brudt, s3.ohm, s3.ampere, væk]));
  // Med to batterier kan den gløde, men et batteri mere ved 1,5 ohm er for meget
  const to = await k.evaluate(() => { const l = atomlabTest.volt; l.antal(2); l.spol(4); l.glidTil(1.5); l.spol(4); const a = l.tilstand(); l.antal(3); l.spol(4); const b = l.tilstand(); l.forfra(); l.spol(0.2); return [a.brudt, a.trådSkær, b.brudt, l.tilstand().brudt]; });
  tjek('… to batterier og 1,5 ohm gløder uden at smelte, et tredje batteri smelter tråden, og "Forfra" giver en hel', !to[0] && to[1] > 0.5 && to[2] && !to[3], JSON.stringify(to));
  await k.evaluate(() => { const l = atomlabTest.volt; l.vælgDel('tråd'); l.spol(3); l.glidTil(0.5); l.spol(5); l.startTur(); document.querySelectorAll('#volt .fl-prik')[2]?.click(); l.spol(3); l.udIgen(); l.glidTil(0.5); l.spol(4); });
  const tur = await spol(k, 0.1);
  tjek('… i turen er tråden hel, og klemmen stopper ved 4 ohm', !tur.brudt && !tur.smelter && tur.ohm === 4, JSON.stringify([tur.brudt, tur.ohm]));
  // Et hurtigt "Næste ›" lige efter trykket på ringen: Det kaldte "Vis mig", som slukkede ringen igen, så svaret var dækket under Så
  const ring = await k.evaluate(async () => {
    const l = atomlabTest.volt;
    (await import('/js/fremgang.js')).markérForløb('volt', 'taget'); // (prikkerne kan først trykkes på, når turen er taget)
    l.startTur();
    document.querySelectorAll('#volt .fl-prik')[1].click(); l.spol(0.5);
    l.trykRing('efter'); l.spol(0.3);
    document.querySelector('#volt .fl-næste').click(); l.spol(3);
    return { trin: l.forløb.trin(), tændt: l.tilstand().tændt[1], dæk: l.tilstand().dæk };
  });
  tjek('… og trykkes "Næste ›" lige efter ringen i trin 2, bliver ringen ved med at være tændt, og svaret kan ses', ring.trin === 'ampere' && ring.tændt && ring.dæk === 0, JSON.stringify(ring));
  await k.close();
}

// De tre udfordringer efter hinanden, kortets link ind i tråden, og opgaven på telefonen
async function udfordringer() {
  const { side: u } = await åbn(PC, { tur: false });
  const gør = (f) => u.evaluate((kode) => { const l = atomlabTest.volt; new Function('l', kode)(l); return { ...l.udf(), t: l.tilstand() }; }, f);
  await u.click('#volt .strom-udf-fold summary');
  await u.click('[data-volt-udf="ampere"]');
  const a0 = await gør('l.spol(2);'), a1 = await gør('l.glidTil(6); l.spol(6);'), a2 = await gør('l.antal(3); l.spol(3); l.glidTil(4.5); l.spol(5);');
  const gemt = await u.evaluate(() => [document.getElementById('voltUdfAntal').textContent, Boolean(JSON.parse(localStorage.getItem('atomlabFremgang')).opgaver['v-ampere'])].join());
  tjek('udfordring 1: 1 ampere med fire batterier tæller kun én gang, og med tre er den løst. Kortet viser de to måder, man fandt, og ★, og den er gemt',
    a0.t.antal === 4 && a0.t.ohm === 12 && a0.status === '0 af 2' && /^1 af 2: 6 volt og 6 ohm\. Nu med et andet/.test(a1.status) && a1.fundet === 1 && !a1.løst && a2.løst && /6 : 6 = 1 og 4,5 : 4,5 = 1/.test(a2.kort?.tekst.replaceAll('\u00a0', ' ')) && /★ 1 af 3/.test(a2.kort?.stjerne) && gemt === '1 af 3 ✓,true', JSON.stringify([a0, a1, a2, gemt]));
  await u.click('#volt .færdig-kort .primær');
  const w0 = await gør('l.spol(2);'), w1 = await gør('l.glidTil(3); l.spol(4);'), w2 = await gør('l.glidTil(1.5); l.spol(5);');
  tjek('udfordring 2: "Næste udfordring" stiller to batterier og firkanten frem, 3 watt er ikke nok, og en fjerdedel så lang tråd giver 6',
    w0.id === 'watt' && w0.t.antal === 2 && w0.t.firkant.syn > 0.9 && w0.status === 'Nu: 1,5 watt' && w1.status === 'Nu: 3 watt' && !w1.løst && w2.løst && w2.kort?.tekst === uW.tekst([{ antal: 2 }]), JSON.stringify([w0, w1, w2]));
  await u.click('#volt .færdig-kort .primær');
  // (fire batterier er for mange, og lige efter at to er taget ud, er tråden stadig varm)
  const g0 = await gør('l.spol(2); l.antal(4); l.spol(4); l.glidTil(4); l.spol(5);'), g1 = await gør('l.antal(2); l.spol(5);'), g2 = await gør('l.glidTil(1); l.spol(6);');
  const g3 = await gør('l.nyTråd(); l.spol(3); l.glidTil(3); l.spol(6);');
  tjek('udfordring 3: Fire batterier og en tråd, der er ved at køle af, tæller ikke. Smelter tråden, går den videre med en ny, og 3 ohm løser den. Så er alle tre klaret',
    /^Højst to/.test(g0.status) && !g0.løst && /^Tråden er 510 grader/.test(g1.status) && !g1.løst && g2.t.brudt && /^Tråden smeltede/.test(g2.status) && g3.løst && g3.klaret === 3 && /Alle tre/.test(g3.kort?.stjerne) && await u.locator('#volt .færdig-kort button').count() === 1, JSON.stringify([g0, g1, g2, g3]));
  await u.click('#volt .færdig-kort .primær');
  // Linket i kortet: Lampen byttes til varmetråden, og så går turen ind i den
  await gør('l.forfra(); l.spol(1);');
  await u.click('[data-volt-kort="gloed"]');
  await u.click('.hk-link');
  const ind = await vent(u, () => { atomlabTest.volt.spol(0.1); return atomlabTest.volt.inde().kører; });
  await gør('l.udIgen(); l.spol(2); l.startUdf("watt"); l.spol(1);');
  const ryd = await u.evaluate(() => { const l = atomlabTest.volt, ud = []; l.vælgBord('hjem'); ud.push(l.udf().id); l.vælgBord('kreds'); l.spol(2); l.startUdf('ampere'); ud.push(l.udf().id); l.startTur(); ud.push(l.udf().id, document.getElementById('voltUdf').hidden); return ud.join(); });
  tjek('linket i kortet bytter lampen til varmetråden og går ind i den, og et bordskift eller turen stopper udfordringen', ind && ryd === ',ampere,,true', JSON.stringify([ind, ryd]));
  await u.close();
  const ude = [];
  for (const [w, h] of [[844, 390], [390, 844]]) {
    const { side: t } = await åbn({ ...TELEFON, viewport: { width: w, height: h } }, { tur: false });
    for (const [id, kode] of [['ampere', 'l.spol(1); l.glidTil(6); l.spol(5);'], ['watt', 'l.spol(1); l.glidTil(3); l.spol(4);'], ['gloed', 'l.spol(1); l.glidTil(3.5); l.spol(4);']]) {
      await t.evaluate(([i, k]) => { const l = atomlabTest.volt; l.startUdf(i); new Function('l', k)(l); }, [id, kode]);
      await stille(t);
      const bund = await t.evaluate(() => document.getElementById('voltUdf').getBoundingClientRect().bottom), m = await mærker(t);
      if (!fri(m) || m.length < 4 || m.some((x) => x.r[1] < bund)) ude.push([w, id, bund, m]);
    }
    await t.close();
  }
  tjek('på telefonen, på langs og på højkant, står alle mærker frit under opgaven', !ude.length, JSON.stringify(ude).slice(0, 900));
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

async function udenElkedel() {
  // Mangler elkedlens fil, kommer de simple former, og trinet kan stadig klares (her hoppes der direkte til trin 5)
  const { side: uk } = await åbn(PC, { bryd: '**/billeder/volt/hjem.glb', tur: false });
  await uk.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('volt', 'taget'); atomlabTest.volt.startTur(); document.querySelectorAll('#volt .fl-prik')[4].click(); });
  const ude = await elkedel(uk);
  await uk.click('#volt button:has-text("Tænd elkedlen")');
  await spol(uk, 12);
  const s5 = await hjemme(uk);
  tjek('mangler elkedlens fil, virker trin 5 med de simple former', ude && !s5.blender && s5.cyklister === 20 && s5.grader === 100 && await fase(uk, 'så'), JSON.stringify([ude, s5]));
  await uk.close();
}

// Links begge veje (PR 5). Alt er nyt for siden, så turene starter af sig selv, hvor de skal
async function links() {
  const { side: p } = await åbn(PC, { tur: false });
  const tryk = (v) => p.evaluate((x) => { const k = document.querySelector(x); k?.click(); return Boolean(k); }, v);
  const link = () => p.evaluate(() => { const l = document.querySelector('.hk-link'); return l.hidden ? null : [l.textContent, l.dataset.gaa]; });
  const videre = () => p.evaluate(() => document.querySelector('.hk-link').click());
  const strøm = (lab) => vent(p, (x) => atomlabTest.aktiv() === 'strom' && atomlabTest.strom?.synlig() && atomlabTest.strom.lab() === x, lab);
  const nu = () => p.evaluate(() => { const l = atomlabTest.strom; l.spol(0.5); const t = l.tilstand(); return { kører: l.forløb.kører() ?? null, strøm: t.strøm, felt: t.felt }; });
  const tilbage = async () => { await p.evaluate(() => history.back()); return vent(p, () => atomlabTest.aktiv() === 'volt' && atomlabTest.volt.synlig()); };
  await tryk('[data-volt-kort="ohm"]');
  const l1 = await link();
  await videre();
  const felt = await strøm('bord') && await nu();
  const hjem1 = await tilbage();
  await tryk('[data-volt-kort="straks"]');
  const uden = await link();
  tjek('kortet om Georg Ohm fører til kompasnålen med strøm i ledningen (turen dér starter ikke), og man kan gå tilbage', l1?.[1] === 'strom:felt' && felt.strøm !== 0 && felt.felt && !felt.kører && hjem1 && uden === null, JSON.stringify([l1, felt, hjem1, uden]));
  await p.evaluate(() => atomlabTest.volt.vælgBord('hjem'));
  await tryk('[data-volt-kort="kwh"]');
  const l2 = await link();
  await videre();
  const mølle = await strøm('moelle') && await nu();
  const hjem2 = await tilbage();
  tjek('kortet om kilowatt-timen fører til vindmøllen, og man kan gå tilbage', l2?.[1] === 'strom:moelle' && !mølle.kører && hjem2, JSON.stringify([l2, mølle, hjem2]));
  // Ind i delen: første gang starter turen
  const ind = async (skærm, vælger) => {
    await p.evaluate((x) => { location.hash = `#${x}`; }, skærm);
    await vent(p, (x) => atomlabTest.aktiv() === x && !document.getElementById(x).classList.contains('skjult'), skærm);
    const fandt = await tryk(vælger), l = await link();
    await videre();
    return [fandt, l?.[1], await vent(p, () => atomlabTest.aktiv() === 'volt' && atomlabTest.volt.synlig())];
  };
  const fraBatteri = await ind('batteri', '#batteri [data-hvorfor="batterisag"]');
  const fraStrøm = await ind('strom', '[data-strom-kort="tvaers"]');
  tjek('Batteriet ("Hvorfor falder spændingen?") og Strøm ("Hvorfor drejer nålen ikke helt på tværs?") fører til Volt og ampere', [fraBatteri, fraStrøm].every((x) => x[0] && x[1] === 'volt' && x[2]), JSON.stringify([fraBatteri, fraStrøm]));
  await p.close();
}

// Tabletten på højkant: Folden "Udfordringer" gør scenen lavere, og de løse batterier skal stadig være fri af panelet
async function højkant() {
  const { side: p } = await åbn({ ...TELEFON, viewport: { width: 800, height: 1340 } }, { tur: false });
  const mål = () => p.evaluate(() => { atomlabTest.volt.spol(1); return { bund: document.getElementById('voltVindue').getBoundingClientRect().bottom, batteri: atomlabTest.volt.plads('batteri3').y }; });
  const før = await mål();
  await p.click('#volt .strom-udf-fold summary');
  await stille(p);
  const åben = await mål();
  await p.evaluate(() => atomlabTest.volt.startUdf('watt'));
  await stille(p);
  const udf = await mål();
  tjek('på højkant flytter scenen sig, når "Udfordringer" åbnes, så batterierne ikke havner bag panelet', åben.bund < før.bund - 50 && [før, åben, udf].every((x) => x.batteri < x.bund - 15), JSON.stringify([før, åben, udf]));
  const sti = await p.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('volt', 'taget'); atomlabTest.volt.startTur(); const f = document.querySelector('#volt .topbjælke').textContent; document.querySelectorAll('#volt .fl-prik')[4].click(); return [f, document.querySelector('#volt .topbjælke').textContent]; });
  tjek('stien siger "Derhjemme" i trin 5', sti[0].includes('Kredsløbet') && sti[1].includes('Derhjemme') && !sti[1].includes('Kredsløbet'), JSON.stringify(sti));
  await p.close();
}

const kør = (dele) => Promise.all(Object.entries(dele).map(([navn, f]) => f().catch((e) => tjek(`${navn} kørte til ende`, false, e.message.slice(0, 700)))));
await kør({ pc, telefon, nødløsning });
await kør({ udenElkedel, derhjemme, smelter, udfordringer }); // (for sig, så der højst er fire sider i gang)
await kør({ links, højkant });
tjek('ingen fejl i konsollen', fejl.length === 0, [...new Set(fejl)].join('\n').slice(0, 1500));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
