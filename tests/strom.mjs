// Strøm og magneter (#strom, docs/plan-strom.md): fysikken (nålens vinkel ved strøm, afstand og retning), teksterne, turen "Nålen og
// spolen" (fem trin) med musen og med en finger, "Næste ›" før handlingen i trin 3-5, laboratoriet ("Nålen" med træk i ledningen, og
// "Elektromagneten" med clipsene, de tre udfordringer, "Dynamoen" med spolen, vindmøllen, tallene, vinden og bordskift midt i et træk),
// navnene i scenen på telefonen, og at et skærmskift midt i et træk rydder op.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { NÅLEN } from '../js/data/forloeb/strom.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { STRØM, STRØM_MAX, PANEL, KORT, MERE, ÆRLIGT, trådFelt, udslag, panelFor, svingNål, iRo, feltVedNål, ringRetning, spænding, flytMagnet, MØLLE, mølleFart, drejMagnet, DYNAMO, ELMAGNET, UDFORDRINGER, RINGTAL, CLIPS, løfter, elmagnetPanel, lampeVolt, spolePanel, møllePanel } from '../js/data/strom.js';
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
const alt = JSON.stringify([NÅLEN, PANEL, DYNAMO, KORT, MERE, ÆRLIGT]);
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

// Dynamoens tal: 0 V i ro, 2 V, når lampen begynder at lyse, og højst 3,4 V. Panelets tekst følger med
const volt = [0, 0.7, 1.4, 5, 20, 60].map(lampeVolt);
const borde = ['naal', 'elmagnet', 'dynamo'];
tjek('dynamoen: 0 V i ro, 2 V, når lampen tænder, og aldrig over 3,4 V, teksten passer til, og hvert bord har højst fire kort, "Hvordan ved vi det?" og sine egne lag',
  volt[0] === 0 && nær(volt[1], 1, 0.01) && nær(volt[2], 2, 0.01) && volt.every((v, i) => !i || v > volt[i - 1]) && volt.at(-1) <= 3.4 && lampeVolt(-5) === volt[3]
  && [0, 1, 10].map(spolePanel).join() === 'stille,svag,lyser' && [0, 0.4, 5, -5].map(møllePanel).join() === 'standset,langsom,kører,kører' && Object.values(DYNAMO).every((x) => sætningerI(x.tekst) <= 3)
  && borde.every((id) => { const k = KORT.filter((x) => x.bord === id); return k.length && k.length <= 4 && k.some((x) => x.spørgsmål === 'Hvordan ved vi det?') && MERE[id].length && ÆRLIGT[id].length; }) && KORT.every((k) => borde.includes(k.bord)), volt.join());

// Elektromagneten: strømmen gange ringene tæller. Ti clips kan ikke løftes med 10 ringe, men med 20 (4 A) og 40 (2 A), og der er altid clips nok på bordet
const løft = { start: løfter(STRØM, 20), ti: [løfter(STRØM_MAX, 10), løfter(4, 20), løfter(2, 40)], ens: RINGTAL.map((n) => løfter(80 / n, n)), mest: løfter(STRØM_MAX, 40), minus: løfter(-2, 40) };
tjek('elektromagneten: antallet følger strøm gange ringe, ti clips kræver mindst 20 ringe, vendt strøm løfter lige så meget, og panelets tekst passer',
  løft.start === 4 && løft.ti[0] < 10 && løft.ti[1] === 10 && løft.ti[2] === 10 && løft.ens.every((n) => n === 10) && løft.mest === 25 && løft.mest < CLIPS.ialt && løft.minus === 10
  && [[0, 20], [0.2, 10], [1.7, 20], [4, 20]].map((x) => elmagnetPanel(...x)).join() === 'slukket,svag,løfter,stærk' && Object.values(ELMAGNET).every((x) => sætningerI(x.tekst) <= 3), JSON.stringify(løft));
// Ledningen på tværs: Med 2,5 A vender nålen om, med batteriet vendt peger den mod nord. Uden at dreje ledningen kan udfordringen ikke løses
const nord = UDFORDRINGER.find((u) => u.id === 'nord');
const på = { om: udslag({ strøm: nord.strøm, drejet: 88 }), vendt: udslag({ strøm: -nord.strøm, drejet: 88 }), svag: udslag({ strøm: nord.mindst, drejet: 88 }), langs: udslag({ strøm: nord.mindst, cm: 5 }) };
tjek('udfordringen med nålen: på tværs vender 2,5 A nålen om, vendt batteri eller 1 A holder den mod nord, og langs nålen kan den ikke løses, heller ikke længst væk',
  Math.abs(på.om) > 150 && Math.abs(på.vendt) < nord.grader && Math.abs(på.svag) < nord.grader && Math.abs(på.langs) > nord.grader + 2 && panelFor(2.5, på.om, true) === 'omvendt' && panelFor(-2.5, på.vendt, true) === 'tværs' && UDFORDRINGER.every((u) => sætningerI(u.tekst) <= 3), JSON.stringify(på));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn(valg, tur = true) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(12000);
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await side.goto(`${ADRESSE}/?test${tur ? '&forloebstart' : ''}#strom`);
  // Turen starter, før bordet er hentet. Så længe det hentes, er der ingen navne og intet at trykke på, så vent også på bordet
  await side.waitForFunction((t) => atomlabTest.strom?.synlig() && (!t || atomlabTest.strom.forløb.kører() === 'naalen'), tur, { timeout: 30000, polling: 100 });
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
const iLab = (side) => side.evaluate(() => { const l = atomlabTest.strom; return { lab: l.lab(), spole: l.spole().synlig, mølle: l.mølle().synlig, sti: document.querySelector('#strom .sti-her')?.textContent, valgt: [...document.querySelectorAll('#strom .strom-valg .valgt')].filter((x) => x.offsetWidth).map((x) => x.textContent).join(), valg: [...document.querySelectorAll('#strom .venstre-panel :is(.strom-valg:not(.en), .side-panel > .knap, input, details)')].filter((x) => x.offsetWidth).length }; }); // (en række knapper er ét valg)
const efterTur = await vent(p, () => { const l = atomlabTest.strom; return !l.forløb.kører() && l.lab() === 'moelle' && document.querySelector('#strom .venstre-panel').offsetWidth > 0; });
const åbnet = { ...await iLab(p), ...await p.evaluate(() => { atomlabTest.strom.spol(3); const m = atomlabTest.strom.mølle(); return { blæser: m.blæser, fart: m.fart, vind: document.getElementById('stromVind').getAttribute('aria-checked') }; }) };
tjek('"Det så du" viser kernesætningen og tre veje, og "Leg med strømmen" åbner Dynamoen med vindmøllen, som vinden stadig driver',
  slut && kort.ok && kort.tekst.includes(NÅLEN.kernesætning) && kort.veje.length === 3 && efterTur && åbnet.mølle && !åbnet.spole && åbnet.blæser && åbnet.fart > 3 && åbnet.vind === 'true' && åbnet.sti === 'Dynamoen' && åbnet.valgt === 'Dynamoen,Vindmøllen', JSON.stringify({ kort, åbnet }));
// Vinden: kontakten slukker og tænder den, lampen blinker højst tre gange i sekundet, og en mølle, der ikke er fremme, rører ikke lyset
const vinden = await p.evaluate(() => {
  const l = atomlabTest.strom, tal = () => [...document.querySelectorAll('#stromTal dd')].map((x) => x.textContent.trim()).join(), titel = () => document.getElementById('stromTitel').textContent;
  document.getElementById('stromVind').click();
  l.spol(12);
  const stille = { fart: l.mølle().fart, tal: tal(), titel: titel() };
  document.getElementById('stromVind').click();
  l.spol(5);
  let blink = 0, sidst = '';
  for (let i = 0; i < 100; i++) { l.spol(0.05); const m = l.mølle(), f = m.rød > 0.3 && m.rød > m.grøn ? 'r' : m.grøn > 0.3 ? 'g' : ''; if (f && f !== sidst) blink++; sidst = f || sidst; }
  const kører = { fart: l.mølle().fart, tal: tal(), titel: titel(), blink: blink / 5 };
  document.querySelector('[data-strom-maskine="spole"]').click();
  l.spol(1);
  return { stille, kører, efter: { mølle: l.mølle().synlig, spole: l.spole().synlig, lys: l.spole().lys, lab: l.lab() } };
});
tjek('vindmøllen i laboratoriet: "Vind" slukker og tænder, tallene følger med, højst tre blink i sekundet, og efter et skift til spolen er lyset slukket',
  !vinden.stille.fart && vinden.stille.tal.replace(/\s/g, '') === '0,0,0,0V' && vinden.stille.titel === DYNAMO.standset.titel && vinden.kører.fart > 3 && /^0,[7-9]/.test(vinden.kører.tal) && vinden.kører.titel === DYNAMO.kører.titel && vinden.kører.blink > 1 && vinden.kører.blink <= 3
  && !vinden.efter.mølle && vinden.efter.spole && vinden.efter.lys === 0 && vinden.efter.lab === 'spole', JSON.stringify(vinden));
// Spolen: et træk giver fart og spænding, tallene bliver stående, og et skift til Nålen midt i et træk slipper magneten
await stille(p);
const L = await p.evaluate(() => [atomlabTest.strom.spole().x, 5, 0.5].map((x) => atomlabTest.strom.magnetPlads(x)));
await p.mouse.move(L[0].x, L[0].y);
await p.mouse.down();
await træk(p, L[0], L[1]);
await træk(p, L[1], L[2]);
const greb = await p.evaluate(() => { const l = atomlabTest.strom; l.spol(1.5); return { id: l.trækker(), ...l.spole().top, tal: [...document.querySelectorAll('#stromTal dd')].map((x) => x.textContent.trim()).join(), titel: document.getElementById('stromTitel').textContent, prøvet: l.prøvet() }; });
await p.evaluate(() => document.querySelector('[data-strom-bord="naal"]').click());
const skiftet = await p.evaluate(() => { const l = atomlabTest.strom; l.spol(1); return { id: l.trækker(), holdt: l.spole().holdt, styring: window.scene3d.verden.styring.enabled, ting: l.ting().join() }; });
await p.mouse.up();
Object.assign(skiftet, await iLab(p));
tjek('spolen i laboratoriet: trækkets højeste fart og spænding står i panelet, og et skift til Nålen midt i trækket slipper magneten og giver Ørsteds ting, stien og højst fem valg',
  greb.id === 'magnet' && greb.fart > 10 && greb.tal.replace(/\s/g, '') === `${Math.round(greb.fart)}cm/s,${lampeVolt(greb.u).toFixed(1).replace('.', ',')}V` && greb.titel === DYNAMO.lyser.titel && greb.prøvet.includes('magnet')
  && !skiftet.id && !skiftet.holdt && skiftet.styring && skiftet.lab === 'bord' && !skiftet.spole && !skiftet.mølle && skiftet.ting === 'afbryder,batteri,naal,ledning,stativ' && skiftet.sti === 'Nålen' && skiftet.valgt === 'Nålen' && skiftet.valg <= 5, JSON.stringify({ greb, skiftet }));
// Rystes magneten hurtigt, slukker lampen ikke mellem trækkene (blink). "Magnetfelt" viser magnetens felt, også når den ligger stille
const ryst = await p.evaluate(() => {
  const l = atomlabTest.strom;
  l.vælg('spole');
  l.spol(1);
  const lavest = [];
  for (let i = 0; i < 40; i++) { l.hold(i % 4 < 2 ? 4.5 : 1.5); l.spol(0.05); if (i > 24) lavest.push(Math.max(l.spole().rød, l.spole().grøn)); }
  l.slipMagnet();
  l.spol(4);
  const slukket = l.spole();
  document.getElementById('stromFelt').click();
  l.spol(1);
  const felt = l.spole().felt;
  document.getElementById('stromForfra').click();
  l.spol(1);
  return { lavest: Math.min(...lavest), slukket: Math.max(slukket.rød, slukket.grøn), blink: slukket.blink, felt, efter: l.spole().felt, x: l.spole().x };
});
tjek('spolen: rystes magneten hurtigt, lyser lampen jævnt i stedet for at blinke, den slukker bagefter, og "Magnetfelt" og "Forfra" virker', ryst.lavest > 0.25 && ryst.slukket < 0.02 && !ryst.blink && ryst.felt > 0.5 && ryst.efter < 0.05 && ryst.x === 2, JSON.stringify(ryst));
await p.evaluate(() => { atomlabTest.strom.vælg('bord'); atomlabTest.strom.tænd(true); });
// Laboratoriet: ledningen trækkes op, så nålen drejer mindre, og panelets tal følger med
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
  l.tænd(false);
  l.spol(9);
  const slukket = { ...l.tilstand(), tal: tal() };
  document.getElementById('stromForfra').click();
  return { op, tæt, slukket, forfra: l.tilstand() };
});
tjek('laboratoriet: ledningen trukket op giver et mindre udslag, 5 A tæt på giver over 75°, slukket 0°, og "Forfra" stiller 1,7 A og 2 cm igen',
  lab.op.cm > 2.5 && lab.op.grader < 40 && lab.op.titel === PANEL.svag.titel && lab.tæt.grader > 75 && lab.tæt.grader < 90 && lab.tæt.tal.startsWith('5,0 A') && lab.tæt.titel === PANEL.stærk.titel
  && nær(lab.slukket.grader, 0, 1.5) && lab.slukket.tal === '0,0 A,0 grader' && lab.forfra.ampere === 1.7 && nær(lab.forfra.cm, 2, 0.01) && !lab.forfra.tændt, JSON.stringify(lab));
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

// Elektromagneten med musen: navnene siger "tryk", til man har gjort det, clipsene springer op, følger ringe og strøm og falder af igen
p = await åbn({ viewport: { width: 1280, height: 800 } }, false);
await p.click('[data-strom-bord="elmagnet"]');
await stille(p);
const mærket = (side, id) => side.evaluate((i) => { atomlabTest.strom.spol(0.05); const m = document.querySelector(`.strom-${i}`); return m.hidden ? null : { navn: m.firstChild.textContent, gør: m.querySelector('span:not([hidden])')?.textContent ?? '' }; }, id);
const før6 = await mærket(p, 'afbryder');
q = await plads(p, 'afbryder');
await p.mouse.click(q.x, q.y);
const cl = await p.evaluate(() => {
  const l = atomlabTest.strom, se = (s) => { l.spol(s); const { på, ...e } = l.elmagnet(); return { ...e, oppe: på.filter((c) => c.y > 1).length, tal: [...document.querySelectorAll('#stromTal dd')].map((x) => x.textContent).join().replace(/\s/g, '') }; };
  const ud = { fire: se(3) };
  document.querySelector('[data-strom-ringe="40"]').click();
  l.ampere(4);
  ud.tyve = se(4);
  document.querySelector('[data-strom-ringe="10"]').click();
  ud.færre = se(3);
  l.vendBatteri();
  ud.vender = se(0.7);
  ud.vendt = se(3);
  l.tænd(false);
  ud.sidste = se(0.6);
  ud.slukket = se(2);
  return ud;
});
tjek('elektromagneten: et tryk på afbryderen løfter fire clips, 40 ringe og 4 A løfter tyve, områderne i luppen peger samme vej og vender med batteriet, og uden strøm falder alle af, den sidste lidt senere',
  før6?.gør === 'tryk' && (await mærket(p, 'afbryder'))?.gør === '' && cl.fire.clips === 4 && cl.fire.oppe === 4 && cl.fire.tal === '1,7A,4clips' && cl.fire.kæde > 1 && cl.tyve.clips === 20 && cl.tyve.oppe === 20 && cl.tyve.rettet > 0.9
  && cl.færre.clips === 5 && cl.vender.clips <= 1 && cl.vendt.clips === 5 && cl.vendt.rettet < -0.6 && cl.sidste.clips === 1 && cl.slukket.clips === 0 && cl.slukket.oppe === 0 && Math.abs(cl.slukket.rettet) < 0.25 && cl.slukket.tal === '0,0A,0clips', JSON.stringify(cl));
// Et bordskift, mens clipsene er i luften, og et skærmskift, mens de hænger: Bagefter ligger de på bordet
const skift = await p.evaluate(async () => {
  const l = atomlabTest.strom, ud = {};
  l.tænd(true); l.ampere(5); l.sætRinge(40); l.spol(0.5);
  ud.iLuften = l.elmagnet().på.filter((c) => c.slags === 'op').length;
  l.vælg('bord'); l.spol(1);
  ud.væk = { synlig: l.elmagnet().synlig, tændt: l.elmagnet().tændt, bord: l.tilstand().tændt };
  l.vælg('elmagnet'); l.spol(1);
  ud.igen = { ...l.elmagnet(), på: l.elmagnet().på.filter((c) => c.slags !== 'bord').length };
  l.tænd(true); l.spol(2);
  l.startUdf('clips'); l.tænd(true); l.spol(2);
  location.hash = '';
  await new Promise((f) => setTimeout(f, 700));
  ud.menu = { udf: l.udf().id, synlig: l.elmagnet().synlig, opdateres: l.opdateres() };
  location.hash = '#strom';
  await new Promise((f) => setTimeout(f, 700));
  l.spol(0.5);
  ud.tilbage = { lab: l.lab(), synlig: l.elmagnet().synlig, udf: document.getElementById('stromUdf').hidden };
  return ud;
});
tjek('elektromagneten: et bordskift med clips i luften og et skærmskift midt i en udfordring rydder op, og bagefter er der slukket og stillet op forfra',
  skift.iLuften > 0 && !skift.væk.synlig && !skift.væk.tændt && !skift.væk.bord && skift.igen.synlig && !skift.igen.på && skift.igen.ringe === 20 && skift.igen.ampere === 1.7 && !skift.igen.tændt
  && skift.menu.udf === null && !skift.menu.synlig && !skift.menu.opdateres && skift.tilbage.lab === 'bord' && !skift.tilbage.synlig && skift.tilbage.udf, JSON.stringify(skift));

// De tre udfordringer efter hinanden: opgaven står i scenen, og kortet med "✓" fører videre til den næste
await p.evaluate(() => { document.querySelector('.strom-udf-fold').open = true; });
await p.click('[data-strom-udf="clips"]');
await stille(p);
q = await plads(p, 'afbryder');
await p.mouse.click(q.x, q.y);
const u1 = await p.evaluate(() => { const l = atomlabTest.strom, a = (l.spol(3), l.udf()); l.ampere(5); l.sætRinge(10); l.spol(3); const ti = l.udf(); l.sætRinge(20); l.spol(5); return { a, ti, b: l.udf() }; });
await p.click('.færdig-kort .primær');
await stille(p);
const u2a = await p.evaluate(() => { const l = atomlabTest.strom; l.spol(5); return { ...l.udf(), lab: l.lab(), t: l.tilstand(), gør: [...document.querySelectorAll('.strom-mærke:not([hidden]) span:not([hidden])')].map((x) => x.parentNode.firstChild.textContent).join() }; });
q = await plads(p, 'stativ');
await p.mouse.click(q.x, q.y);
await p.evaluate(() => atomlabTest.strom.spol(6));
await stille(p);
const u2b = await p.evaluate(() => ({ ...atomlabTest.strom.udf(), t: atomlabTest.strom.tilstand(), titel: document.getElementById('stromTitel').textContent }));
await p.mouse.click(...(await p.evaluate(() => { const r = document.querySelector('.strom-batteri').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 2]; }))); // (et tryk på selve navnet)
const u2c = await p.evaluate(() => { const l = atomlabTest.strom; l.spol(12); return { ...l.udf(), t: l.tilstand(), titel: document.getElementById('stromTitel').textContent }; });
tjek('udfordring 1 og 2: ti clips kræver flere ringe, og nålen peger først mod nord, når ledningen er drejet på tværs med et tryk på stativet og batteriet er vendt',
  u1.a.id === 'clips' && u1.a.status === '4 af 10 clips' && u1.ti.status === '6 af 10 clips' && !u1.ti.løst && u1.b.løst && u1.b.kort?.titel.startsWith('Ti clips') && u2a.id === 'nord' && u2a.lab === 'bord' && u2a.t.tændt && u2a.t.grader > 50 && !u2a.løst
  && ['Batteri', 'Ledning af kobber', 'Stativ'].every((x) => u2a.gør.includes(x)) && nær(u2b.t.drejet, 88, 0.1) && Math.abs(u2b.t.grader) > 150 && !u2b.løst && u2b.titel === PANEL.omvendt.titel && u2c.løst && Math.abs(u2c.t.grader) < 8 && u2c.titel === PANEL.tværs.titel && Boolean(u2c.kort), JSON.stringify({ u1, u2a, u2b, u2c }));
await p.click('.færdig-kort .primær');
const u3 = await p.evaluate(() => {
  const l = atomlabTest.strom, ud = { start: { ...l.udf(), lab: l.lab() } };
  for (let i = 0; i < 24; i++) { l.hold(i % 2 ? 1 : 5); l.spol(0.2); }
  ud.rystet = l.udf();
  l.spol(2);
  ud.slukket = l.udf().tid;
  document.querySelector('[data-strom-maskine="moelle"]').click();
  l.blæs(true);
  l.spol(16);
  ud.slut = { ...l.udf(), lab: l.lab(), antal: document.getElementById('stromUdfAntal').textContent };
  return ud;
});
await p.click('.færdig-kort .primær');
const efter3 = await p.evaluate(() => { atomlabTest.strom.vælg('bord'); return { ...atomlabTest.strom.udf(), skjult: document.getElementById('stromUdf').hidden, drejet: atomlabTest.strom.tilstand().drejet }; });
tjek('udfordring 3: en rystet magnet tæller med, tiden begynder forfra, når lampen går ud, vindmøllen må bruges, og efter den tredje er der kun "Leg videre"',
  u3.start.id === 'lys' && u3.start.lab === 'spole' && u3.rystet.tid > 3 && !u3.rystet.løst && u3.slukket === 0 && u3.slut.løst && u3.slut.lab === 'moelle' && u3.slut.antal === '3 af 3 ✓' && u3.slut.kort.veje?.length !== 2 && efter3.id === null && efter3.skjult && efter3.drejet === 0, JSON.stringify({ u3, efter3 }));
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
  const lab = [];
  for (const id of ['moelle', 'spole', 'bord']) {
    await t.evaluate((x) => atomlabTest.strom.vælg(x), id);
    await stille(t);
    if (id !== 'bord') lab.push(await t.evaluate((x) => { atomlabTest.strom.spol(0.1); return window.tjekNavne(`laboratoriet, ${x}`); }, id));
  }
  for (const [felt, cm] of [[false, 2], [false, 5], [true, 1]]) {
    await t.evaluate(([f, c]) => { atomlabTest.strom.visFelt(f); atomlabTest.strom.højde(c); }, [felt, cm]);
    await stille(t);
    lab.push(await t.evaluate((h) => { atomlabTest.strom.spol(0.1); return window.tjekNavne(h); }, `${cm} cm${felt ? ' med felt' : ''}`));
  }
  // Elektromagneten, ledningen på tværs og opgaven under en udfordring: navnene står også uden for opgaven, og overskriften er hel
  for (const [hvor, gør] of [['elektromagneten', (l) => l.vælg('elmagnet')], ['udfordringen clips', (l) => l.startUdf('clips')], ['udfordringen nord', (l) => l.startUdf('nord')], ['på tværs', (l) => l.drejLedning()]]) {
    await t.evaluate((f) => { (0, eval)(f)(atomlabTest.strom); atomlabTest.strom.spol(2); }, gør.toString());
    await stille(t);
    lab.push(await t.evaluate((h) => {
      atomlabTest.strom.spol(0.1);
      const o = document.getElementById('stromUdf').getBoundingClientRect(), sti = document.querySelector('#strom .topbjælke h2');
      if (o.height && [...document.querySelectorAll('.strom-mærke:not([hidden])')].some((x) => x.getBoundingClientRect().top < o.bottom)) window.navneFejl.push(`${h}: et navn under opgaven`);
      if (sti.scrollWidth > sti.clientWidth + 1) window.navneFejl.push(`${h}: overskriften er skåret af`);
      return window.tjekNavne(h);
    }, hvor));
  }
  const galt = await t.evaluate(() => window.navneFejl);
  tjek(`telefonen ${navn}: navnene står inden for scenen og ikke oven i hinanden, og linjen og overskriften er hele`, tur === 4 && nye.join() === '3,4' && lab.join() === '4,3,5,5,5,5,5,5,5' && !galt.length, JSON.stringify({ tur, nye, lab, galt }));
  await t.context().close();
}));
// Links begge veje (PR 4). Et link åbner det bord, det nævner, og springer turen over, selv om den ikke er taget
{
  const t = await åbn({ viewport: { width: 1280, height: 800 } });
  const nu = () => t.evaluate(() => { const l = atomlabTest.strom; l.spol(0.5); return { lab: l.lab(), kører: l.forløb.kører() ?? null, strøm: l.tilstand().strøm, felt: l.tilstand().felt }; });
  const klar = (lab) => vent(t, (x) => atomlabTest.aktiv() === 'strom' && atomlabTest.strom.synlig() && atomlabTest.strom.lab() === x, lab);
  const til = async (skærm) => { await t.evaluate((x) => { location.hash = `#${x}`; }, skærm); return vent(t, (x) => atomlabTest.aktiv() === x && !document.getElementById(x).classList.contains('skjult'), skærm); };
  // Et tryk på en knap med data-gaa på den skærm, der er fremme (også i en lukket fold)
  const tryk = (vælger) => t.evaluate((v) => { const k = document.querySelector(v); k?.click(); return Boolean(k); }, vælger);

  await til('reaktor');
  await tryk('#reaktor [data-hvorfor="reaktorStrøm"]');
  const kortet = await t.evaluate(() => ({ titel: document.querySelector('.hk-titel').textContent, link: document.querySelector('.hk-link').textContent }));
  await t.evaluate(() => document.querySelector('.hk-link').click());
  const møllen = await klar('moelle') && await nu();
  tjek('Reaktoren: "Hvordan bliver varmen til strøm?" fører til vindmøllen, uden at turen starter', kortet.titel === 'Hvordan bliver varmen til strøm?' && kortet.link === 'Drej en generator selv ›' && møllen.lab === 'moelle' && !møllen.kører, JSON.stringify([kortet, møllen]));

  // Er man der allerede, skifter bordet, og et almindeligt kort har ikke linket fra det forrige
  await t.evaluate(() => { const k = document.createElement('button'); k.dataset.gaa = 'strom:felt'; document.body.append(k); k.click(); k.remove(); });
  const feltet = await klar('bord') && await nu();
  await tryk('#stromHvorfor [data-strom-kort="tvaers"]');
  const uden = await t.evaluate(() => { const l = document.querySelector('.hk-link'); return l.hidden && !l.dataset.gaa; });
  await tryk('#stromHvorfor [data-strom-kort="fart"]');
  await t.evaluate(() => document.querySelector('.hk-link').click());
  const batteriet = await vent(t, () => atomlabTest.aktiv() === 'batteri' && document.getElementById('hvorforKort').classList.contains('skjult'));
  tjek('"Se et magnetfelt" tænder strømmen og de små nåle, og kortet om elektronerne fører til Batteriet', feltet.strøm !== 0 && feltet.felt && !feltet.kører && uden && batteriet, JSON.stringify([feltet, uden, batteriet]));

  const spolen = await tryk('#batteri [data-gaa="strom:spole"]') && await klar('spole') && await nu();
  await til('system');
  await t.evaluate(() => { const k = document.createElement('button'); k.dataset.gaa = 'system:26'; document.body.append(k); k.click(); k.remove(); });
  await vent(t, () => [...document.querySelectorAll('#sysSe button')].some((k) => k.dataset.gaa === 'strom:elmagnet'));
  const magneten = await tryk('#sysSe [data-gaa="strom:elmagnet"]') && await klar('elmagnet') && await nu();
  await til('batteri');
  await tryk('#batteri .liv-hvorfor [data-gaa="strom"]');
  const turen = await vent(t, () => atomlabTest.strom.forløb.kører() === 'naalen');
  tjek('Faradays citat åbner spolen, jern åbner elektromagneten, og "Hvad kan strømmen ellers?" starter turen første gang', spolen.lab === 'spole' && magneten.lab === 'elmagnet' && !magneten.kører && turen, JSON.stringify([spolen, magneten, turen]));
  await t.context().close();
}
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
