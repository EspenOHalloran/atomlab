// Strøm og magneter (#strom, docs/plan-strom.md): fysikken (nålens vinkel ved strøm, afstand og retning), teksterne, turen "Nålen og
// spolen" (fem trin) med musen og med en finger, "Næste ›" før handlingen i trin 3-5, laboratoriet (træk i ledningen, kontakterne),
// navnene i scenen på telefonen, og at et skærmskift midt i et træk rydder op.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { NÅLEN } from '../js/data/forloeb/strom.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { STRØM, STRØM_MAX, PANEL, KORT, MERE, ÆRLIGT, trådFelt, udslag, panelFor, svingNål, iRo, feltVedNål, ringRetning, spænding, flytMagnet, MØLLE, mølleFart, drejMagnet } from '../js/data/strom.js';
import { ORDBOG } from '../js/data/ordbog.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const nær = (a, b, d) => Math.abs(a - b) <= d;

// ---------- Fysikken og teksterne (Node) ----------
const grader = { fremad: udslag({ strøm: STRØM, cm: 2 }), vendt: udslag({ strøm: -STRØM, cm: 2 }), slukket: udslag({ strøm: 0 }), mest: udslag({ strøm: STRØM_MAX, cm: 1 }) };
tjek('nålen: 45° ved 1,7 A og 2 cm, −45° med batteriet vendt, 0° slukket, og aldrig helt på tværs (under 90°, også ved mest strøm og tættest på)',
  nær(grader.fremad, 45, 1) && nær(grader.vendt, -45, 1) && grader.slukket === 0 && grader.mest > 75 && grader.mest < 90 && nær(trådFelt(1.7, 2), 17, 0.01) && nær(trådFelt(1.7, 4), 8.5, 0.01), JSON.stringify(grader));
const tværs = [0.5, 5].map((strøm) => Math.abs(udslag({ strøm, drejet: 90 })));
tjek('ledningen på tværs af nålen: 0° ved 0,5 A og 180° ved 5 A', nær(tværs[0], 0, 0.01) && nær(tværs[1], 180, 0.01), tværs.join());
// Svinget: over målet først og så til ro ved den vinkel, regnestykket giver. Lige under ledningen peger ringen samme vej som nålen
const sving = (() => {
  const felt = feltVedNål({ strøm: STRØM }), n = { v: 0, fart: 0 };
  let top = 0;
  for (let t = 0; t < 8; t += 0.05) { svingNål(n, felt, 0.05); top = Math.max(top, (n.v * 180) / Math.PI); }
  return { top, slut: (n.v * 180) / Math.PI, ro: iRo(n, felt) };
})();
tjek('nålen svinger forbi målet og falder til ro ved 45°, og feltet lige under ledningen peger ud mod øst (og over den mod vest)',
  sving.top > 55 && nær(sving.slut, grader.fremad, 1) && sving.ro && ringRetning(-2, 0, 1).z > 0.99 && ringRetning(2, 0, 1).z < -0.99 && ringRetning(-2, 0, -1).z < -0.99, JSON.stringify(sving));
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const forkerte = NÅLEN.trin.filter((t) => antalOrd(t.så) > 24 || t.ord.length > 2 || t.ord.some((id) => !ider.has(id)) || !t.mereSpørg || sætningerI(t.mere) > 3 || t.gæt?.valg.some((v) => !v.svar));
const alt = JSON.stringify([NÅLEN, PANEL, KORT, MERE, ÆRLIGT]);
tjek('teksterne: fem trin, to gæt, højst to fagord pr. trin (i Ordbogen), panelet passer til vinklen, og intet siger "tilfældigt"',
  FORLØB.includes(NÅLEN) && NÅLEN.titel === 'Nålen og spolen' && NÅLEN.trin.length === 5 && NÅLEN.trin.filter((t) => t.gæt).length === 2 && !forkerte.length && Object.values(PANEL).every((x) => sætningerI(x.tekst) <= 3)
  && [panelFor(0, 0), panelFor(0.5, 16), panelFor(1.7, 45), panelFor(-1.7, -45), panelFor(5, 71)].join() === 'slukket,svag,lige,lige,stærk' && !/tilfældig/i.test(alt), forkerte.map((t) => t.id).join());
// Spolen: nul midt i og når magneten står stille, + ind og − ud fra begge sider, dobbelt fart giver dobbelt spænding og mere lys
const sp = { midt: spænding(0, 30), stille: [flytMagnet(2, 2, 0.1), flytMagnet(4, 4, 0.1)], ind: [spænding(3, -10), spænding(-3, 10)], ud: [spænding(3, 10), spænding(-3, -10)], hurtigt: spænding(3, -20), lys: [flytMagnet(4, 3.4, 0.1), flytMagnet(4, 3.4, 0.03)], tværs: flytMagnet(5, -5, 0.05), mest: [0.5, 2.3, 5.3].map((x) => Math.abs(spænding(x, 10))) };
tjek('spolen: ingen spænding, når magneten ligger stille eller er midt i, modsat fortegn ind og ud, og hurtigere giver mere',
  nær(sp.midt, 0, 1e-9) && sp.stille.every((s) => s.rød === 0 && s.grøn === 0 && s.strøm === 0) && sp.ind.every((u) => u > 5) && sp.ud.every((u) => u < -5) && nær(sp.hurtigt, 2 * sp.ind[0], 1e-9)
  && sp.lys[1].rød > sp.lys[0].rød + 0.2 && sp.lys[0].rød > 0.1 && sp.lys.every((l) => l.grøn === 0 && l.strøm > 0) && sp.tværs.rød > 0.5 && sp.tværs.grøn > 0.5 && sp.mest[1] > sp.mest[0] && sp.mest[1] > sp.mest[2], JSON.stringify(sp));

// Vindmøllen: rød på vej hen mod den øverste spole og grøn på vej væk, uanset hvilken vej der drejes. Et langsommere strøg bremser ikke, og
// lampen kan højst blinke tre gange i sekundet (to gange pr. omgang)
const mø = {
  hen: [drejMagnet(-1.6, -1.5, 0.05), drejMagnet(1.6, 1.5, 0.05)], væk: [drejMagnet(1.5, 1.6, 0.05), drejMagnet(-1.5, -1.6, 0.05)], hurtigt: drejMagnet(-1.7, -1.5, 0.05),
  langsom: mølleFart(5, 0.05, { finger: 2 }), fri: mølleFart(5, 0.05), driver: mølleFart(1, 0.05, { finger: 5 }), mest: (() => { let f = 0; for (let i = 0; i < 40; i++) f = mølleFart(f, 0.05, { finger: 99 }); return f; })(),
  ud: (() => { let f = MØLLE.mest, t = 0; while (f > 0 && t < 30) { f = mølleFart(f, 0.05); t += 0.05; } return t; })(), vind: (() => { let f = -1; for (let i = 0; i < 200; i++) f = mølleFart(f, 0.05, { vind: -MØLLE.vind }); return f; })(),
};
tjek('vindmøllen: rød hen mod spolen og grøn væk, hurtigere giver mere lys, et langsomt strøg bremser ikke, den løber ud på 5-8 s, vinden holder den i gang, og lampen blinker højst 3 gange i sekundet',
  mø.hen.every((m) => m.rød > 0.2 && !m.grøn && m.strøm > 0) && mø.væk.every((m) => m.grøn > 0.2 && !m.rød && m.strøm < 0) && mø.hurtigt.rød > mø.hen[0].rød + 0.15 && mø.langsom === mø.fri && mø.driver > 2
  && nær(mø.mest, MØLLE.mest, 0.01) && (2 * MØLLE.mest) / (2 * Math.PI) <= 3 && mø.ud > 5 && mø.ud < 8 && nær(mø.vind, -MØLLE.vind, 0.05), JSON.stringify(mø));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn(valg, tur = true) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(12000);
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await side.goto(`${ADRESSE}/?test${tur ? '&forloebstart' : ''}#strom`);
  await side.waitForFunction((t) => (t ? atomlabTest.strom?.forløb.kører() === 'naalen' : atomlabTest.strom?.synlig()), tur, { timeout: 20000, polling: 100 });
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); addEventListener('pointerdown', (h) => { window.fingerId = h.pointerId; }, true); });
  return side;
}
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 15000, polling: 100 }).then(() => true, () => false);
const fase = (side, f) => vent(side, (x) => atomlabTest.strom.forløb.fase() === x, f);
const tilstand = (side) => side.evaluate(() => atomlabTest.strom.tilstand());
// Kameraet skal stå stille, før pladser på skærmen læses
const stille = (side) => vent(side, () => { atomlabTest.strom.spol(0.5); return !window.scene3d.fokusKører() && !atomlabTest.strom.tilstand().drejer; });
const vinkel = (side) => side.evaluate(() => window.scene3d.verden.styring.getAzimuthalAngle());
const plads = (side, id) => side.evaluate((i) => atomlabTest.strom.plads(i), id);
const ringen = (side, n) => side.evaluate((antal) => { const l = atomlabTest.strom, fra = l.tilstand().vinkel; return Array.from({ length: antal + 1 }, (_, i) => l.ringPlads(fra + (i / antal) * 2 * Math.PI * 1.03)); }, n);

// Pc med musen
let p = await åbn({ viewport: { width: 1280, height: 800 } });
await stille(p);
let q = await plads(p, 'afbryder');
await p.mouse.click(q.x, q.y);
const tændt = await p.evaluate(() => { atomlabTest.strom.spol(7); return atomlabTest.strom.tilstand(); });
tjek('trin 1, musen: et tryk på afbryderen tænder, elektronerne løber, nålen drejer til 45°, og trinet er i "Så"', tændt.tændt && tændt.kæde > 1 && nær(tændt.grader, 45, 2) && await fase(p, 'så'), JSON.stringify(tændt));
await p.click('#strom .fl-næste');
await vent(p, () => atomlabTest.strom.trin() === 'vend');
await stille(p);
q = await plads(p, 'batteri');
const før = await tilstand(p);
await p.mouse.click(q.x, q.y);
const vendt = await p.evaluate(() => { atomlabTest.strom.spol(8); return atomlabTest.strom.tilstand(); });
tjek('trin 2, musen: et tryk på batteriet vender det, strømmen løber den anden vej, og nålen står ved −45°',
  nær(før.grader, 45, 2) && før.strøm > 0 && vendt.vendt && vendt.strøm < 0 && nær(vendt.grader, -45, 2) && await fase(p, 'så'), JSON.stringify({ før, vendt }));
await p.click('#strom .fl-næste');
await vent(p, () => atomlabTest.strom.trin() === 'ringe');
await vent(p, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.tilstand().klar; });
await stille(p);
const v0 = await vinkel(p);
let vej = await ringen(p, 30);
await p.mouse.move(vej[0].x, vej[0].y);
await p.mouse.down();
for (const s of vej.slice(1, 9)) await p.mouse.move(s.x, s.y);
await p.mouse.up();
const halv = await p.evaluate(() => ({ ...atomlabTest.strom.tilstand(), vink: document.querySelector('#strom .forløb-linje').textContent.includes('Godt på vej'), fase: atomlabTest.strom.forløb.fase() }));
q = await plads(p, 'naal');
await p.mouse.move(q.x, q.y);
await p.mouse.down();
for (const s of vej.slice(8)) await p.mouse.move(s.x, s.y);
const hel = await p.evaluate(() => ({ sat: atomlabTest.strom.tilstand().sat, trækker: atomlabTest.strom.trækker() }));
await p.mouse.up();
const ringe = await p.evaluate(() => { atomlabTest.strom.spol(6); return atomlabTest.strom.tilstand(); });
tjek('trin 3, musen: slippes nålen halvvejs, kommer der et vink, en hel tur sætter 12 små nåle, og ringene breder sig ud til 160, uden at kameraet drejer med',
  halv.sat > 2 && halv.sat < 12 && !halv.hel && halv.vink && halv.fase !== 'så' && hel.sat === 12 && hel.trækker === 'naal' && ringe.små === 160 && await fase(p, 'så') && nær(await vinkel(p), v0, 0.01), JSON.stringify({ halv, hel, ringe }));
await p.click('#strom .fl-næste');
// Trin 4: magneten trækkes ud og ind med musen. Lampen er slukket, mens den ligger stille
const tilSpolen = async (side) => { await vent(side, () => atomlabTest.strom.trin() === 'spole'); await stille(side); };
const spolen = (side) => side.evaluate(() => atomlabTest.strom.spole());
await tilSpolen(p);
const s0 = await spolen(p);
const v4 = await vinkel(p);
const M = await p.evaluate(() => [2, 5, 0.5].map((x) => atomlabTest.strom.magnetPlads(x)));
await p.mouse.move(M[0].x, M[0].y);
await p.mouse.down();
// Fingeren (eller musen) er nede. Bevægelsen sendes i ét kald sammen med tiden (spol), så farten er den samme på en travl maskine
const træk = async (side, fra, til) => {
  const ud = await side.evaluate(([a, b]) => Array.from({ length: 5 }, (_, i) => {
    const k = (i + 1) / 5;
    dispatchEvent(new PointerEvent('pointermove', { pointerId: window.fingerId, clientX: a.x + (b.x - a.x) * k, clientY: a.y + (b.y - a.y) * k }));
    atomlabTest.strom.spol(0.05);
    return atomlabTest.strom.spole();
  }), [fra, til]);
  return { rød: Math.max(...ud.map((u) => u.rød)), grøn: Math.max(...ud.map((u) => u.grøn)), x: ud.at(-1).x };
};
const s1 = await træk(p, M[0], M[1]);
const s2 = await p.evaluate(() => { atomlabTest.strom.spol(1); return atomlabTest.strom.spole(); });
const s3 = await træk(p, M[1], M[2]);
await p.mouse.up();
tjek('trin 4, musen: lampen er slukket, mens magneten ligger stille, grøn, når den trækkes ud, og rød, når den skubbes ind, og magneten følger musen',
  s0.synlig && nær(s0.x, 2, 0.01) && !s0.rød && !s0.grøn && s1.grøn > 0.5 && !s1.rød && nær(s1.x, 5, 0.3) && s2.rød < 0.01 && s2.grøn < 0.01 && s2.holdt && s3.rød > 0.5 && nær(s3.x, 0.5, 0.3)
  && await vent(p, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.forløb.fase() === 'så'; }) && nær(await vinkel(p), v4, 0.01), JSON.stringify({ s0, s1, s2, s3 }));
await p.click('#strom .fl-næste');
// Trin 5: vingerne stryges rundt med musen. Lampen blinker rødt og grønt, og efter halvanden omgang tager vinden over
const tilMøllen = async (side) => { await vent(side, () => atomlabTest.strom.trin() === 'moelle'); await stille(side); };
const møllen = (side) => side.evaluate(() => atomlabTest.strom.mølle());
// Fingeren (eller musen) er nede. Et strøg fra vinklen a, omgange rundt, med tiden (spol) i det samme kald
const stryg = (side, a, omgange) => side.evaluate(([fra, n]) => {
  const l = atomlabTest.strom, ud = { rød: 0, grøn: 0, mest: 0 };
  for (let i = 1; i <= n * 20; i++) {
    const s = l.vingePlads(fra + (i / 20) * 2 * Math.PI);
    dispatchEvent(new PointerEvent('pointermove', { pointerId: window.fingerId, clientX: s.x, clientY: s.y }));
    l.spol(0.05);
    const m = l.mølle();
    ud.rød = Math.max(ud.rød, m.rød); ud.grøn = Math.max(ud.grøn, m.grøn); ud.mest = Math.max(ud.mest, Math.abs(m.fart));
  }
  return { ...ud, ...Object.fromEntries(['drejet', 'blæser', 'holdt', 'fart'].map((k) => [k, l.mølle()[k]])) };
}, [a, omgange]);
await tilMøllen(p);
const m0 = await møllen(p);
const v5 = await vinkel(p);
const W = await p.evaluate(() => atomlabTest.strom.vingePlads(-0.7));
await p.mouse.move(W.x, W.y);
await p.mouse.down();
const m1 = await stryg(p, -0.7, 0.5);
const m2 = await stryg(p, -0.7 + Math.PI, 1.5);
await p.mouse.up();
const m3 = await p.evaluate(() => { atomlabTest.strom.spol(12); return atomlabTest.strom.mølle(); });
tjek('trin 5, musen: lampen er slukket fra start, vingerne følger strøget, lampen blinker rødt og grønt, vinden tager over efter halvanden omgang og holder møllen i gang, og kameraet drejer ikke med',
  m0.synlig && !m0.fart && !m0.rød && !m0.grøn && m1.holdt && !m1.blæser && m1.fart > 3 && m2.rød > 0.4 && m2.grøn > 0.4 && m2.mest <= MØLLE.mest + 0.01 && m2.blæser && !m3.holdt && m3.blæser && nær(m3.fart, MØLLE.vind, 0.8)
  && await fase(p, 'så') && nær(await vinkel(p), v5, 0.01), JSON.stringify({ m0, m1, m2, m3 }));
await p.click('#strom .fl-næste');
const slut = await fase(p, 'slut');
const kort = await læsSlutKort(p, 'strom');
await p.click('#strom .tur-slut .fl-vej.primær');
tjek('"Det så du" viser kernesætningen og tre veje, og "Leg med strømmen" giver laboratoriet med strømmen og magnetfeltet tændt',
  slut && kort.ok && kort.tekst.includes(NÅLEN.kernesætning) && kort.veje.length === 3
  && await vent(p, () => { const l = atomlabTest.strom, t = l.tilstand(); return !l.forløb.kører() && t.tændt && t.felt && t.små === 96 && document.querySelector('#strom .venstre-panel').offsetWidth > 0; }), JSON.stringify(kort));
// Laboratoriet: ledningen trækkes op, så nålen drejer mindre, og panelets tal følger med
await p.evaluate(() => { atomlabTest.strom.visFelt(false); });
await stille(p);
q = await plads(p, 'ledning');
await p.mouse.move(q.x, q.y);
await p.mouse.down();
await p.mouse.move(q.x, q.y - 60, { steps: 4 });
await p.mouse.move(q.x, q.y - 130, { steps: 4 });
await p.mouse.up();
const lab = await p.evaluate(() => {
  const l = atomlabTest.strom, tal = () => [...document.querySelectorAll('#stromTal dd')].map((x) => x.textContent).join();
  l.spol(8);
  const op = { ...l.tilstand(), tal: tal(), titel: document.getElementById('stromTitel').textContent };
  l.højde(1);
  l.ampere(5);
  l.spol(8);
  const tæt = { ...l.tilstand(), tal: tal(), titel: document.getElementById('stromTitel').textContent };
  document.getElementById('stromTil').click();
  l.spol(9);
  const slukket = { ...l.tilstand(), tal: tal() };
  document.getElementById('stromForfra').click();
  return { op, tæt, slukket, forfra: l.tilstand() };
});
tjek('laboratoriet: ledningen trukket op giver et mindre udslag, 5 A tæt på giver over 75°, slukket 0°, og "Forfra" stiller 1,7 A og 2 cm igen',
  lab.op.cm > 2.5 && lab.op.grader < 40 && lab.op.titel === PANEL.svag.titel && lab.tæt.grader > 75 && lab.tæt.grader < 90 && lab.tæt.tal.startsWith('5,0 A') && lab.tæt.titel === PANEL.stærk.titel
  && nær(lab.slukket.grader, 0, 1.5) && lab.slukket.tal === '0,0 A,0°' && lab.forfra.ampere === 1.7 && nær(lab.forfra.cm, 2, 0.01) && !lab.forfra.tændt, JSON.stringify(lab));
await p.context().close();

// Tablet med en finger: hele turen, "Næste ›" før handlingen, og et skærmskift midt i et træk
p = await åbn({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
await stille(p);
const cdp = await p.context().newCDPSession(p);
const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const tryk = async (id) => { const s = await plads(p, id); await finger('touchStart', s.x, s.y); await finger('touchEnd'); };
const spolTil = (f) => vent(p, f);
await tryk('afbryder');
const f1 = await spolTil(() => { atomlabTest.strom.spol(1); return atomlabTest.strom.forløb.fase() === 'så'; });
await p.click('#strom .fl-næste');
await vent(p, () => atomlabTest.strom.trin() === 'vend');
await stille(p);
await tryk('batteri');
const f2 = await spolTil(() => { atomlabTest.strom.spol(1); return atomlabTest.strom.forløb.fase() === 'så'; }) && (await tilstand(p)).vendt;
await p.click('#strom .fl-næste');
await vent(p, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.trin() === 'ringe' && atomlabTest.strom.tilstand().klar; });
await stille(p);
const v1 = await vinkel(p);
vej = await ringen(p, 30);
await finger('touchStart', vej[0].x, vej[0].y);
for (const s of vej.slice(1)) await finger('touchMove', s.x, s.y);
await finger('touchEnd');
const f3 = await tilstand(p);
tjek('tablet, en finger: afbryderen, batteriet og en hel tur med nålen, og kameraet drejer ikke med', f1 && f2 && f3.sat === 12 && nær(await vinkel(p), v1, 0.01), JSON.stringify({ f1, f2, f3 }));
// Forfra i trin 3: "Næste ›" før handlingen viser det hele
await p.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('naalen', 'taget'); atomlabTest.strom.startTur(); document.querySelectorAll('#strom .fl-prik')[2].click(); });
await vent(p, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.trin() === 'ringe' && atomlabTest.strom.tilstand().klar; });
const tom = (await tilstand(p)).sat;
await p.click('#strom .fl-næste');
const vist = await p.evaluate(() => { atomlabTest.strom.spol(8); return atomlabTest.strom.tilstand(); });
tjek('trin 3: "Næste ›" før handlingen trækker selv nålen rundt, og ringene kommer', tom === 0 && vist.sat === 12 && vist.små === 160 && await fase(p, 'så'), JSON.stringify({ tom, vist }));
// Trin 4: "Næste ›" før handlingen viser det, så en finger, og et skærmskift midt i et træk i magneten
await p.click('#strom .fl-næste');
await tilSpolen(p);
await p.click('#strom .fl-næste');
const vist4 = await p.evaluate(() => { atomlabTest.strom.spol(6); return atomlabTest.strom.spole(); });
const så4 = await fase(p, 'så');
await p.evaluate(() => document.querySelectorAll('#strom .fl-prik')[3].click());
await vent(p, () => !atomlabTest.strom.spole().set.rød);
await tilSpolen(p);
const F = await p.evaluate(() => [2, 5, 0.5].map((x) => atomlabTest.strom.magnetPlads(x)));
await finger('touchStart', F[0].x, F[0].y);
const g1 = await træk(p, F[0], F[1]);
await finger('touchEnd');
const vink4 = await p.evaluate(() => document.querySelector('#strom .forløb-linje').textContent.includes('den anden vej'));
await p.evaluate(() => atomlabTest.strom.spol(1));
const F2 = await p.evaluate(() => [atomlabTest.strom.spole().x, 0.5].map((x) => atomlabTest.strom.magnetPlads(x)));
await finger('touchStart', F2[0].x, F2[0].y);
const g2 = await træk(p, F2[0], F2[1]);
await finger('touchEnd');
tjek('trin 4: "Næste ›" før handlingen viser det, og en finger trækker magneten ud (grøn, og et vink) og ind (rød)',
  vist4.set.rød && vist4.set.grøn && så4 && g1.grøn > 0.5 && !g1.rød && vink4 && g2.rød > 0.5 && await vent(p, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.forløb.fase() === 'så'; }), JSON.stringify({ vist4, så4, g1, vink4, g2 }));
await finger('touchStart', F2[1].x, F2[1].y);
await finger('touchMove', F2[0].x, F2[0].y);
const holdt = await p.evaluate(() => ({ id: atomlabTest.strom.trækker(), ...atomlabTest.strom.spole() }));
await p.evaluate(() => { location.hash = '#'; });
await vent(p, () => atomlabTest.aktiv() === 'menu');
const efter4 = await p.evaluate(() => ({ id: atomlabTest.strom.trækker(), styring: window.scene3d.verden.styring.enabled, ...atomlabTest.strom.spole() }));
await finger('touchEnd');
await p.evaluate(() => { location.hash = '#strom'; });
await vent(p, () => atomlabTest.aktiv() === 'strom' && atomlabTest.strom.synlig());
tjek('trin 4: et skærmskift midt i et træk slipper magneten, og bagefter står Ørsteds ting på bordet igen', holdt.id === 'magnet' && holdt.holdt && !efter4.id && !efter4.holdt && efter4.styring && !(await spolen(p)).synlig, JSON.stringify({ holdt, efter4 }));
// Trin 5: "Næste ›" før handlingen viser det, så et strøg med en finger, et kort tryk (puffer), og et skærmskift midt i et strøg
const trin5 = async () => { await p.evaluate(() => { atomlabTest.strom.startTur(); document.querySelectorAll('#strom .fl-prik')[4].click(); }); await vent(p, () => !atomlabTest.strom.mølle().blæser); await tilMøllen(p); };
await trin5();
await p.click('#strom .fl-næste');
const vist5 = await p.evaluate(() => { atomlabTest.strom.spol(10); return atomlabTest.strom.mølle(); });
const så5 = await fase(p, 'så');
await trin5();
const T = await p.evaluate(() => atomlabTest.strom.vingePlads(-0.7));
await finger('touchStart', T.x, T.y);
await finger('touchEnd');
const puf5 = (await møllen(p)).fart;
await finger('touchStart', T.x, T.y);
const h1 = await stryg(p, -0.7, 0.5);
const midt5 = await p.evaluate(() => atomlabTest.strom.trækker());
await p.evaluate(() => { location.hash = '#'; });
await vent(p, () => atomlabTest.aktiv() === 'menu');
const efter5 = await p.evaluate(() => ({ id: atomlabTest.strom.trækker(), styring: window.scene3d.verden.styring.enabled, ...atomlabTest.strom.mølle() }));
await finger('touchEnd');
await p.evaluate(() => { location.hash = '#strom'; });
await vent(p, () => atomlabTest.aktiv() === 'strom' && atomlabTest.strom.synlig());
tjek('trin 5: "Næste ›" før handlingen viser det, et tryk puffer til vingerne, en finger drejer dem, og et skærmskift midt i et strøg slipper dem og rydder møllen væk',
  vist5.blæser && vist5.set.rød && vist5.set.grøn && så5 && puf5 > 0.5 && h1.holdt && h1.fart > 3 && midt5 === 'vinger' && !efter5.id && !efter5.holdt && !efter5.fart && efter5.styring && !(await møllen(p)).synlig, JSON.stringify({ vist5, så5, puf5, h1, midt5, efter5 }));
await p.evaluate(() => { if (!atomlabTest.strom.forløb.kører()) atomlabTest.strom.startTur(); document.querySelectorAll('#strom .fl-prik')[2].click(); });
await vent(p, () => { atomlabTest.strom.spol(0.5); const t = atomlabTest.strom.tilstand(); return t.klar && !t.hel; });
await stille(p);
vej = await ringen(p, 30);
await finger('touchStart', vej[0].x, vej[0].y);
for (const s of vej.slice(1, 5)) await finger('touchMove', s.x, s.y);
const midt = await p.evaluate(() => ({ id: atomlabTest.strom.trækker(), styring: window.scene3d.verden.styring.enabled }));
await p.evaluate(() => { location.hash = '#'; });
await vent(p, () => atomlabTest.aktiv() === 'menu');
const ryddet = await p.evaluate(() => { const l = atomlabTest.strom; return { trækker: l.trækker(), styring: window.scene3d.verden.styring.enabled, trin: l.trin(), kører: l.forløb.kører(), synlig: l.synlig(), opdateres: l.opdateres(), linjer: document.querySelectorAll('.forløb-linje').length }; });
await finger('touchEnd');
tjek('et skærmskift midt i et træk slipper nålen, slår styringen til igen og rydder turen og bordet op',
  midt.id === 'naal' && !midt.styring && !ryddet.trækker && ryddet.styring && !ryddet.trin && !ryddet.kører && !ryddet.synlig && !ryddet.opdateres && !ryddet.linjer, JSON.stringify({ midt, ryddet }));
await p.context().close();

// Telefonen begge veje: navnene står inden for scenen og ikke oven i hinanden, og linjen i trin 1 ruller ikke
await Promise.all([['på langs', 844, 390], ['på højkant', 390, 844]].map(async ([navn, width, height]) => {
  const t = await åbn({ viewport: { width, height }, hasTouch: true, isMobile: true });
  await stille(t);
  await t.evaluate(() => {
    window.navneFejl = [];
    window.tjekNavne = (hvor) => {
      const v = document.getElementById('stromVindue').getBoundingClientRect();
      const m = [...document.querySelectorAll('.strom-mærke:not([hidden])')].map((x) => ({ navn: x.textContent, r: x.getBoundingClientRect() }));
      m.forEach((x, i) => {
        if (x.r.left < v.left || x.r.right > v.right || x.r.top < v.top || x.r.bottom > v.bottom) window.navneFejl.push(`${hvor}: ${x.navn} uden for`);
        for (const y of m.slice(i + 1)) if (x.r.left < y.r.right && y.r.left < x.r.right && x.r.top < y.r.bottom && y.r.top < x.r.bottom) window.navneFejl.push(`${hvor}: ${x.navn} og ${y.navn}`);
      });
      return m.length;
    };
  });
  const tur = await t.evaluate(() => {
    const linje = document.querySelector('#strom .forløb-linje'), h2 = document.querySelector('#strom .topbjælke h2');
    if (linje.scrollHeight > linje.clientHeight + 2) window.navneFejl.push(`linjen ruller: ${linje.scrollHeight} > ${linje.clientHeight}`);
    if (h2.scrollWidth > h2.clientWidth + 1) window.navneFejl.push('overskriften er skåret af');
    return window.tjekNavne('trin 1');
  });
  // Trin 4 og 5: linjen ruller ikke, heller ikke i "Så", og navnene står rigtigt
  await t.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('naalen', 'taget'); atomlabTest.strom.startTur(); });
  const nye = [];
  for (const [nr, id] of [[4, 'spole'], [5, 'moelle']]) {
    await t.evaluate((n) => document.querySelectorAll('#strom .fl-prik')[n - 1].click(), nr);
    await vent(t, (x) => atomlabTest.strom.trin() === x, id);
    await stille(t);
    const mål = (n) => t.evaluate((hvor) => {
      atomlabTest.strom.spol(0.1);
      const linje = document.querySelector('#strom .forløb-linje');
      if (linje.scrollHeight > linje.clientHeight + 2) window.navneFejl.push(`linjen i ${hvor} ruller: ${linje.scrollHeight} > ${linje.clientHeight}`);
      return window.tjekNavne(hvor);
    }, n);
    nye.push(await mål(`trin ${nr}`));
    if (nr < 5) continue;
    await t.click('#strom .fl-næste');
    await vent(t, () => { atomlabTest.strom.spol(0.5); return atomlabTest.strom.forløb.fase() === 'så'; });
    await stille(t);
    await mål('trin 5, så');
  }
  await t.click('#strom [data-nav="spring"]');
  await vent(t, () => !atomlabTest.strom.forløb.kører());
  await stille(t);
  const lab = [];
  for (const [felt, cm] of [[false, 2], [false, 5], [true, 1]]) {
    await t.evaluate(([f, c]) => { atomlabTest.strom.visFelt(f); atomlabTest.strom.højde(c); }, [felt, cm]);
    await stille(t);
    lab.push(await t.evaluate((h) => { atomlabTest.strom.spol(0.1); return window.tjekNavne(h); }, `${cm} cm${felt ? ' med felt' : ''}`));
  }
  const galt = await t.evaluate(() => window.navneFejl);
  tjek(`telefonen ${navn}: navnene står inden for scenen og ikke oven i hinanden, og linjen og overskriften er hele`, tur === 4 && nye.join() === '3,4' && lab.join() === '4,4,4' && !galt.length, JSON.stringify({ tur, nye, lab, galt }));
  await t.context().close();
}));
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
