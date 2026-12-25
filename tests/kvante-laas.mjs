// Kvantefysik, scenen "Låsen" (forløb 5 "Låsen, alle kan smække", trin 1-3, L1 i docs/drejebog-kvantecomputer.md, 25. december 2026):
// regnestykkerne og teksterne i Node, at intet ses eller hentes uden ?laas, turens tre trin med rigtige tryk og rigtige træk i blokken og
// hjulet, et skærmskift midt i et træk, mærkerne inden for scenen på telefonen, "Næste ›" uden selv at gøre noget, og laboratoriet bagefter.
import { chromium, ADRESSE, ARGS, sætningerI } from './hjaelp.mjs';
import { readFileSync } from 'node:fs';
import * as L from '../js/data/laas.js';
import { LÅSEN } from '../js/data/forloeb/kvante-laasen.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ens = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- Regnestykkerne (docs/fakta-kryptering.md afsnit 2, 3 og 7) ----------
tjek('primtallene: hjulet har 2 til 37, 143 er 11 · 13, og 391 er 17 · 23 fundet i syvende forsøg',
  ens(L.HJUL, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) && L.GANGE[0] * L.GANGE[1] === 143 && ens(L.findPrimtal(143), { p: 11, q: 13, antal: 5 })
  && ens(L.findPrimtal(L.LÅS_3), { p: 17, q: 23, antal: 7 }) && L.findPrimtal(8) === null && L.forsøgTekst(391, 7) === '391 : 7 = 55, og 6 til rest' && L.forsøgTekst(391, 17) === '391 = 17 · 23');
const lille = L.lavLås(61, 53);
tjek('rytmen (til L2): 6 for 21 og 4 for 15 med 2 som start, 12, 60 og 72 for 35, 143 og 323, og 21 åbnes med 2, men ikke med 4. Den lille lås: 65 bliver til 2790 og tilbage',
  ens(L.række(2, 21), [2, 4, 8, 16, 11, 1]) && ens([15, 35, 143, 323].map((n) => L.rytme(2, n)), [4, 12, 60, 72]) && ens(L.åbnMedRytme(2, 21), { p: 3, q: 7, halv: 3, tal: 8 }) && L.åbnMedRytme(4, 21) === null && L.rytme(3, 21) === 0
  && ens(lille, { lås: { n: 3233, e: 17 }, nøgle: { n: 3233, d: 2753 } }) && L.lås(65, lille.lås) === 2790 && L.åbn(2790, lille.nøgle) === 65);

// ---------- Teksterne ----------
const paneler = Object.values(L.PANEL).map((x) => x.tekst);
const lange = LÅSEN.trin.flatMap((t) => [[t.spørg, 3], [t.gør, 2], [t.så, 3], [t.mere, 3]].filter(([x, højst]) => sætningerI(x) > højst).map(([x]) => x)).concat(paneler.filter((x) => sætningerI(x) > 3));
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ærligt = html.match(/data-lag="kvl-ærligt"[\s\S]*?<\/details>/)[0];
const alt = JSON.stringify([LÅSEN, L.PANEL, L.KASSEN, L.MÆRKER]) + ærligt;
const fælder = [/universet/i, /umulig/i, /kan ikke brydes/i, /kun en kvantecomputer/i, /al kryptering/i, /alle svar/i, /kvantekryptering/i].filter((f) => f.test(alt)).map(String);
const tilbage = LÅSEN.trin[2];
tjek('teksterne: korte og uden de kendte fælder, 617 cifre står med "offentligt kendt", og rekorden på 270 cifre har en dato',
  !lange.length && !fælder.length && /617 cifre/.test(tilbage.så) && /mange millioner år/.test(tilbage.så) && /offentligt kendt/.test(tilbage.så) && /270 cifre \(september 2026\)/.test(tilbage.mere) && /billede/.test(ærligt), JSON.stringify({ lange, fælder }));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function side(vis, adresse, ekstra = {}) {
  const c = await b.newContext({ viewport: vis, ...ekstra });
  const p = await c.newPage();
  p.hentet = [];
  p.on('request', (r) => p.hentet.push(r.url()));
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
  await p.goto(`${ADRESSE}/${adresse}`);
  await p.waitForFunction(() => atomlabTest.kvante?.synlig, null, { timeout: 60000, polling: 100 });
  return p;
}
const låsKlar = (p) => p.waitForFunction(() => atomlabTest.kvante.laas?.scene().klar && atomlabTest.kvante.scene() === 'laas', null, { timeout: 60000, polling: 100 });
const fase = (p, f) => p.waitForFunction((f) => atomlabTest.kvante.forløb.fase() === f, f, { timeout: 40000, polling: 100 });
const trin = (p, id) => p.waitForFunction((id) => atomlabTest.kvante.forløb.trin() === id && !document.querySelector('.færdig-lag'), id, { timeout: 40000, polling: 100 });
const GØR = '#kvante .forløb-linje [data-knap="goer"]';
const NÆSTE = '#kvante .forløb-linje .fl-næste';
const spol = (p, s) => p.evaluate((s) => atomlabTest.kvante.laas.spol(s), s);
const stand = (p) => p.evaluate(() => { const l = atomlabTest.kvante.laas; const { fase, ganget, åbnet, låsTal, blokX, klædt, lampe } = l.scene(); return { ...l.tal(), fase, ganget, åbnet, låsTal, blokX, klædt, tændt: lampe.tændt }; });
// Kameraet står stille i to billeder i træk
const ro = async (p, hvad) => { let før = null; for (let i = 0; i < 40; i++) { const nu = await p.evaluate((h) => atomlabTest.kvante.laas.sted(h), hvad); if (før && Math.hypot(nu.x - før.x, nu.y - før.y) < 0.3) return nu; før = nu; await p.waitForTimeout(250); } return før; };

const u = await side({ width: 1024, height: 768 }, '?test#kvante');
await u.waitForFunction(() => atomlabTest.kvante.synlig(), null, { timeout: 40000, polling: 100 });
const uden = await u.evaluate(() => ({ række: document.querySelector('[data-kv-scene="laas"]').offsetWidth, scene: atomlabTest.kvante.scene() }));
tjek('uden ?laas: rækken er skjult, bænken er fremme, låsens filer hentes ikke, og turen er ikke på listen over ture',
  !uden.række && uden.scene === 'baenk' && !u.hentet.some((x) => /kvante-laas\.js|kvante\/laas|laas.*\.glb/.test(x)) && !FORLØB.some((t) => t.id === LÅSEN.id), JSON.stringify(uden));
await u.context().close();

const p = await side({ width: 1024, height: 768 }, '?test&laas#kvante');
await låsKlar(p);
await p.evaluate(() => atomlabTest.kvante.laas.startTur());
await trin(p, 'smaek');
await p.locator('#kvante .fl-gæt', { hasText: 'Ja, jeg lukkede' }).click();
await p.click(GØR); // Læg tegningen i
await spol(p, 2.4);
const lukket = await stand(p);
await p.click(GØR); // Smæk låsen
await spol(p, 0.6);
const smækket = await stand(p);
await p.click(GØR); // Træk i låsen
const fast = await p.evaluate(() => { const l = atomlabTest.kvante.laas; l.spol(1.5); return { fase: l.scene().fase, skilt: document.getElementById('kvSkilt').textContent, knap: l.tal().knap }; });
await spol(p, 11);
const åbnet = await stand(p);
await fase(p, 'så');
const svar = await p.evaluate(() => document.querySelector('#kvante .forløb-linje').textContent);
tjek('trin 1 med rigtige tryk: tegningen i, smæk, træk (den sidder fast), rejsen, og vennens nøgle åbner den. Så svarer på gættet',
  lukket.klædt && lukket.fase === 'lukket' && smækket.fase === 'smækket' && ['fast', 'trækker'].includes(fast.fase) && /sidder fast/.test(fast.skilt) && !fast.knap && åbnet.fase === 'åbnet' && /den sad fast, også for dig/.test(svar), JSON.stringify({ lukket, smækket, fast, åbnet, svar }));

// Trin 2: et rigtigt træk i blokken med 11
await p.click(NÆSTE);
await trin(p, 'gange');
const a = await ro(p, 'blokA');
const blokB = await p.evaluate(() => atomlabTest.kvante.laas.sted('blokB'));
const førTal = await stand(p);
await p.mouse.move(a.x, a.y); await p.mouse.down();
await p.mouse.move(a.x + (blokB.x - a.x) * 0.25, a.y, { steps: 3 });
const imens = await stand(p);
const flyttet = await p.evaluate(() => atomlabTest.kvante.laas.sted('blokA'));
await p.mouse.move(blokB.x - 20, a.y, { steps: 6 });
await p.mouse.up();
await spol(p, 1.5);
const gange = await stand(p);
tjek('trin 2: blokken med 11 følger fingeren (kameraet står stille imens), klikker sammen med 13, og låsen får 143',
  førTal.låsTal === '?' && !imens.styring && !imens.ganget && Math.abs(flyttet.x - a.x - (blokB.x - a.x) * 0.25) < 12 && gange.styring && gange.ganget && gange.låsTal === '143', JSON.stringify({ a, blokB, førTal, imens, flyttet, gange }));
await fase(p, 'så');

// Trin 3: et rigtigt træk i hjulet (to flader), og så knappen til 17
await p.click(NÆSTE);
await trin(p, 'tilbage');
const h = await ro(p, 'hjul');
const start3 = await stand(p);
await p.mouse.move(h.x, h.y); await p.mouse.down();
await p.mouse.move(h.x, h.y + 72, { steps: 6 });
await p.mouse.up();
const trukket = await stand(p);
await spol(p, 1);
for (let i = 0; i < 3; i++) { await p.click(GØR); await spol(p, 0.5); }
const tretten = await stand(p);
const skilt13 = await p.evaluate(() => document.getElementById('kvSkilt').textContent);
await p.click(GØR);
await spol(p, 2);
const nøgle = await stand(p);
tjek('trin 3: hjulet begynder på 2, et træk giver 3 og 5, 13 går ikke op, og 17 åbner låsen i syvende forsøg',
  start3.sidste === 2 && start3.antal === 1 && start3.låsTal === '391' && trukket.sidste === 5 && trukket.antal === 3 && tretten.sidste === 13 && !tretten.fundet && !tretten.åbnet && /391 : 13 = 30, og 1 til rest/.test(skilt13)
  && nøgle.fundet === 17 && nøgle.antal === 7 && nøgle.åbnet === 1 && !nøgle.knap, JSON.stringify({ start3, trukket, tretten, skilt13, nøgle }));
await fase(p, 'så');

// Turen slutter, og de tre knapper og Forfra virker i laboratoriet
await p.click(NÆSTE);
await fase(p, 'slut');
await p.locator('#kvante .fl-vej', { hasText: 'Leg frit med låsen' }).click();
await p.waitForFunction(() => !atomlabTest.kvante.forløb.kører(), null, { timeout: 20000, polling: 100 });
const lab = {};
for (const m of ['hjul', 'gange', 'kasse']) {
  await p.click(`[data-kvl-maade="${m}"]`);
  await p.click('#kvlGør');
  await spol(p, 3);
  lab[m] = await stand(p);
  if (m === 'gange') lab.efterGange = await p.evaluate(() => document.getElementById('kvlGør').disabled);
  await p.click('#kvlForfra');
  lab[`${m}Forfra`] = await stand(p);
}
tjek('laboratoriet: de tre knapper viser hver sin måde, knappen gør det næste, og Forfra begynder igen',
  lab.hjul.sidste === 3 && lab.hjulForfra.sidste === 2 && lab.hjulForfra.antal === 1 && lab.gange.låsTal === '143' && lab.efterGange && lab.gangeForfra.låsTal === '?' && lab.kasse.fase === 'lukket' && lab.kasseForfra.fase === 'hent' && lab.kasseForfra.trin === null, JSON.stringify(lab));

// Til bænken og tilbage, og et skærmskift midt i et træk
await p.click('[data-kv-scene="baenk"]');
await p.waitForFunction(() => atomlabTest.kvante.scene() === 'baenk', null, { timeout: 20000, polling: 100 });
const væk = await p.evaluate(() => { const s = atomlabTest.kvante.laas.scene(); return { tændt: s.lampe.tændt, mærker: atomlabTest.kvante.laas.mærkeKasser().length, styr: document.querySelector('.kv-styr.kv-kun-laas').offsetWidth }; });
await p.click('[data-kv-scene="laas"]');
await låsKlar(p);
await p.click('[data-kvl-maade="gange"]');
const igen = await stand(p);
const a2 = await ro(p, 'blokA');
await p.mouse.move(a2.x, a2.y); await p.mouse.down(); await p.mouse.move(a2.x + 20, a2.y);
const holdt = await stand(p);
await p.evaluate(() => { location.hash = '#'; });
await p.waitForFunction(() => document.getElementById('kvante').classList.contains('skjult'), null, { timeout: 20000, polling: 100 });
const ryddet = await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { styring: verden.styring.enabled, tændt: atomlabTest.kvante.laas.scene().lampe.tændt, klasse: document.getElementById('kvante').classList.contains('laas') }; });
await p.mouse.up();
tjek('til bænken og tilbage slukker og tænder lampen, og et skærmskift midt i et træk rydder op',
  !væk.tændt && !væk.mærker && !væk.styr && igen.tændt && !holdt.styring && ryddet.styring && !ryddet.tændt && !ryddet.klasse, JSON.stringify({ væk, igen, holdt, ryddet }));
await p.context().close();

// Telefonen på højkant med de simple klodser: "Næste ›" viser hvert trin, og mærkerne og delene er inden for scenen
const t = await side({ width: 375, height: 667 }, '?test&laas&simpel#kvante', { hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
await låsKlar(t);
await t.evaluate(() => atomlabTest.kvante.laas.startTur());
const uenige = [];
const set = new Set();
const mærker = async (hvor) => { const r = await t.evaluate(() => { const l = atomlabTest.kvante.laas; l.spol(0.05); const v = document.getElementById('kvanteVindue').getBoundingClientRect(); return l.mærkeKasser().map((k) => ({ hvad: k.hvad, inde: k.left >= v.left && k.right <= v.right && k.top >= v.top && k.bottom <= v.bottom })); }); for (const m of r) { set.add(m.hvad); if (!m.inde) uenige.push(`${hvor}: ${m.hvad}`); } };
const vist = {};
for (const id of ['smaek', 'gange', 'tilbage']) {
  await trin(t, id);
  await t.waitForTimeout(400);
  await mærker(id);
  await t.tap(NÆSTE);
  for (let i = 0; i < 60 && await t.evaluate(() => atomlabTest.kvante.forløb.fase() !== 'så'); i++) { await spol(t, 0.3); await mærker(id); await t.waitForTimeout(60); }
  vist[id] = await stand(t);
  await fase(t, 'så');
  await t.tap(NÆSTE);
}
await fase(t, 'slut');
tjek('telefonen, ?simpel og rolig bevægelse: "Næste ›" viser alle tre trin, uden at man selv gør noget, og ingen modeller hentes',
  !vist.smaek.klædt && vist.smaek.fase === 'åbnet' && vist.gange.låsTal === '143' && vist.tilbage.fundet === 17 && vist.tilbage.antal === 7 && !t.hentet.some((x) => /laas.*\.glb/.test(x)), JSON.stringify(vist));
tjek('telefonen: alle mærkerne har været fremme og stod inden for scenen', !uenige.length && ['lås', 'tegning', 'fast', 'vej', 'nøgle', 'træk', 'hjul'].every((m) => set.has(m)), JSON.stringify({ uenige, set: [...set] }));
await t.context().close();
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 4).join(' | '));
await b.close();
console.log(`${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
