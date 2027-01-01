// Kvantefysik, scenen "Låsen" (forløb 5 "Låsen, alle kan smække", trin 1-5, L1 og L2a i docs/drejebog-kvantecomputer.md, 25. december 2026):
// regnestykkerne og teksterne i Node, at rækken ses, og filerne først hentes, når den vælges, turens fem trin med rigtige tryk og rigtige træk i blokken og
// hjulet, et skærmskift midt i et træk, mærkerne inden for scenen på telefonen, "Næste ›" uden selv at gøre noget, og laboratoriet bagefter.
import { chromium, ADRESSE, ARGS, sætningerI, læsSlutKort } from './hjaelp.mjs';
import { readFileSync } from 'node:fs';
import * as L from '../js/data/laas.js';
import { LÅSEN } from '../js/data/forloeb/kvante-laasen.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ens = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- Regnestykkerne (docs/fakta-kryptering.md afsnit 2, 3 og 7) ----------
tjek('primtallene: hjulet har 2 til 37, 143 er 11 · 13, og 391 er 17 · 23 fundet i syvende forsøg',
  ens(L.HJUL, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) && L.GANGE[0] * L.GANGE[1] === 143 && ens(L.findPrimtal(143), { p: 11, q: 13, antal: 5 })
  && ens(L.findPrimtal(L.LÅS_3), { p: 17, q: 23, antal: 7 }) && L.findPrimtal(8) === null && L.forsøgTekst(391, 7) === '391 : 7 = 55, og 6 til rest' && L.forsøgTekst(391, 17) === '391 = 17 · 23');
const lille = L.lavLås(61, 53);
tjek('rytmen: 6 for 21 og 4 for 15 med 2 som start, 12, 60 og 72 for 35, 143 og 323, og 21 åbnes med 2, men ikke med 4. Den lille lås: 65 bliver til 2790 og tilbage',
  ens(L.række(2, 21), [2, 4, 8, 16, 11, 1]) && ens([15, 35, 143, 323].map((n) => L.rytme(2, n)), [4, 12, 60, 72]) && ens(L.åbnMedRytme(2, 21), { p: 3, q: 7, halv: 3, tal: 8 }) && L.åbnMedRytme(4, 21) === null && L.rytme(3, 21) === 0
  && ens(lille, { lås: { n: 3233, e: 17 }, nøgle: { n: 3233, d: 2753 } }) && L.lås(65, lille.lås) === 2790 && L.åbn(2790, lille.nøgle) === 65);

const regn = [1, 2, 3, 4, 5, 6, 7].map(L.rytmeTekst);
tjek('trin 4: regnestykkerne på skiltet passer med rækken, og nøglen er 3 og 7 (tal nummer 3 er 8, og 8 − 1 = 7)',
  ens(regn, ['Begynd med 2', '2 · 2 = 4', '4 · 2 = 8', '8 · 2 = 16', '16 · 2 = 32, og 32 − 21 = 11', '11 · 2 = 22, og 22 − 21 = 1', '1 · 2 = 2, og så forfra']) && ens(L.RYTME, [2, 4, 8, 16, 11, 1]) && L.rytme(2, 143) === 60
  && L.rytmeSkilt(7, true, false).titel === 'Rytmen er 6' && L.rytmeSkilt(7, true, true).titel === '21 = 3 · 7' && L.rytmeSkilt(7, true, true).ekstra === 'Tal nummer 3 er 8, og 8 − 1 = 7', JSON.stringify(regn));

// ---------- Teksterne ----------
const paneler = Object.values(L.PANEL).map((x) => x.tekst);
const lange = LÅSEN.trin.flatMap((t) => [[t.spørg, 3], [t.gør, 2], [t.så, 3], [t.mere, 3]].filter(([x, højst]) => sætningerI(x) > højst).map(([x]) => x)).concat(paneler.filter((x) => sætningerI(x) > 3));
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ærligt = html.match(/data-lag="kvl-ærligt"[\s\S]*?<\/details>/)[0];
const alt = JSON.stringify([LÅSEN, L.PANEL, L.KASSEN, L.SKIFTET, L.MÆRKER]) + ærligt;
const fælder = [/universet/i, /umulig/i, /kan ikke brydes/i, /kun en kvantecomputer/i, /al kryptering/i, /alle svar/i, /kvantekryptering/i, /aldrig(?! har mødt)/i, /73 %/].filter((f) => f.test(alt)).map(String);
const tilbage = LÅSEN.trin[2], skift = LÅSEN.trin[4];
tjek('teksterne: korte og uden de kendte fælder, 617 cifre står med "offentligt kendt", og rekorden på 270 cifre har en dato',
  !lange.length && !fælder.length && sætningerI(LÅSEN.opsamling.hvorfor) <= 2 && sætningerI(LÅSEN.opsamling.betydning) <= 3 && !/RSA er brudt|kan ikke brydes|ikke kan brydes/i.test(html + JSON.stringify([HVORFOR, ORDBOG])) && /617 cifre/.test(tilbage.så) && /mange millioner år/.test(tilbage.så) && /offentligt kendt/.test(tilbage.så) && /270 cifre \(september 2026\)/.test(tilbage.mere) && /billede/.test(ærligt) && /stor nok kvantecomputer/.test(LÅSEN.trin[3].så) && /2012.*med hjælp/.test(L.MÆRKER.rekord)
  && /ingen kender en brugbar genvej til/.test(skift.så) && /Cloudflare/.test(skift.mere) && /slutningen af 2026/.test(skift.mere) && /Ingen ved/.test(L.SKIFTET.år.skilt) && /ingen har bevist/.test(L.PANEL.skiftÅben.tekst), JSON.stringify({ lange, fælder }));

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
const vælgLåsen = (p) => p.evaluate(() => { if (atomlabTest.kvante.scene() !== 'laas') document.querySelector('[data-kv-scene="laas"]').click(); });
const låsKlar = async (p) => { await vælgLåsen(p); await p.waitForFunction(() => atomlabTest.kvante.laas?.scene().klar && atomlabTest.kvante.scene() === 'laas', null, { timeout: 60000, polling: 100 }); };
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
const LÅSFILER = /kvante-laas\.js|kvante\/laas|laas.*\.glb/;
const førValg = u.hentet.filter((x) => LÅSFILER.test(x)).length;
await låsKlar(u);
await u.waitForFunction(() => atomlabTest.kvante.laas.scene().klædt, null, { timeout: 60000, polling: 100 });
tjek('rækken ses, bænken er fremme fra starten, låsens filer hentes først, når rækken vælges, og turen er på listen over ture',
  uden.række > 40 && uden.scene === 'baenk' && !førValg && u.hentet.some((x) => /kvante-laas\.js/.test(x)) && u.hentet.some((x) => /laas.*\.glb/.test(x)) && FORLØB.some((t) => t.id === 'laasen') && LÅSEN.id === 'laasen', JSON.stringify({ uden, førValg }));
await u.context().close();

const p = await side({ width: 1024, height: 768 }, '?test#kvante');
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

// Trin 4: seks tryk, til 2 kommer igen. Ringen røber ikke antallet fra starten
await p.click(NÆSTE);
await trin(p, 'rytme');
await spol(p, 0.5);
const krans = (s) => s.evaluate(() => { const l = atomlabTest.kvante.laas; const { rytme, lukket, åbnet, låsTal } = l.scene(); return { rytme, lukket, åbnet, låsTal, knap: l.tal().knap, skilt: document.getElementById('kvSkilt').textContent }; });
const rækken = [await krans(p)];
for (let i = 0; i < 6; i++) { await p.click(GØR); await spol(p, 0.6); rækken.push(await krans(p)); }
await spol(p, 4);
const ring = await krans(p);
tjek('trin 4: 2 er fremme fra starten, seks tryk lukker ringen (ikke før), og rytmen 6 åbner låsen 21',
  rækken[0].rytme === 1 && rækken[0].låsTal === '21' && !rækken[5].lukket && !rækken[5].åbnet && /11 · 2 = 22, og 22 − 21 = 1/.test(rækken[5].skilt) && rækken[6].lukket && !rækken[6].knap && /Rytmen er 6/.test(rækken[6].skilt)
  && ring.åbnet === 1 && /21 = 3 · 7/.test(ring.skilt), JSON.stringify({ rækken, ring }));
await fase(p, 'så');

// Trin 5: den nye lås på, kassen afsted, hylden (først nu), og de fem gamle låse springer op
await p.click(NÆSTE);
await trin(p, 'skift');
await spol(p, 0.3);
const hylde = (s) => s.evaluate(() => { const l = atomlabTest.kvante.laas; return { ...l.scene().skift, knap: l.tal().knap, skilt: document.getElementById('kvSkilt').textContent }; });
const gæt5 = await hylde(p);
await p.locator('#kvante .fl-gæt', { hasText: 'De gamle låse er for langsomme' }).click();
await p.click(GØR); // Skift låsen
await spol(p, 1);
const midt = await hylde(p);
await spol(p, 2);
const skiftet = await hylde(p);
await p.click(GØR); // Send kassen
await spol(p, 6.1);
const år = await hylde(p);
await spol(p, 0.8);
const nat = await hylde(p);
await spol(p, 6);
const op5 = await hylde(p);
await spol(p, 4);
const slut5 = await hylde(p);
await fase(p, 'så');
const svar5 = await p.evaluate(() => document.querySelector('#kvante .forløb-linje').textContent);
tjek('trin 5: hylden ses først, når kassen er sendt, årene går med nat og dag, fem gamle låse springer op, og Så svarer på gættet',
  gæt5.fase === 'gammel' && gæt5.kopier === 9 && !gæt5.hylde && gæt5.knap === 'Skift låsen' && !midt.hylde && !midt.knap && skiftet.fase === 'skiftet' && !skiftet.hylde && skiftet.knap === 'Send kassen' && år.fase === 'år' && år.hylde && !år.åbne && nat.farve !== gæt5.farve
  && op5.fase === 'springer' && op5.åbne > 0 && op5.åbne < 5 && slut5.fase === 'åbne' && slut5.åbne === 5 && !slut5.knap && slut5.farve === gæt5.farve && /farten er ikke grunden/.test(svar5), JSON.stringify({ gæt5, midt, skiftet, år, nat, op5, slut5, svar5 }));

// Turen slutter ved ens egen lås, og de fem andre knapper og Forfra virker i laboratoriet
await p.click(NÆSTE);
await fase(p, 'slut');
const kort = await læsSlutKort(p, 'kvante'); // begge sider, og den ender på side 2
tjek('"Det så du": hele kernesætningen, hvorfor og betydning, vejene "Byg din egen lås" og "Pilen på kuglen", og intet rulles',
  kort.ok && kort.side1.tekst.includes(LÅSEN.kernesætning) && kort.side1.tekst.includes(LÅSEN.opsamling.hvorfor) && kort.side2.tekst.includes(LÅSEN.opsamling.betydning)
  && kort.veje.length === 2 && /Byg din egen lås/.test(kort.veje[0]) && /Pilen på kuglen/.test(kort.veje[1]) && kort.næste && kort.primære === 1, JSON.stringify(kort));
await p.locator('#kvante .fl-vej', { hasText: 'Byg din egen lås' }).click();
await p.waitForFunction(() => !atomlabTest.kvante.forløb.kører(), null, { timeout: 20000, polling: 100 });
const lab = { slut: (await stand(p)).måde };
for (const m of ['hjul', 'gange', 'rytme', 'skift', 'kasse']) {
  await p.click(`[data-kvl-maade="${m}"]`);
  await p.click('#kvlGør');
  await spol(p, 3);
  lab[m] = await stand(p);
  if (m === 'gange') lab.efterGange = await p.evaluate(() => document.getElementById('kvlGør').disabled);
  await p.click('#kvlForfra');
  lab[`${m}Forfra`] = await stand(p);
}
tjek('laboratoriet: turen slutter ved "Din lås", de fem andre knapper viser hver sin måde, knappen gør det næste, og Forfra begynder igen',
  lab.slut === 'egen' && lab.rytme.låsTal === '21' && lab.rytme.knap === 'Næste tal' && lab.skift.fase === 'skiftet' && lab.skiftForfra.fase === 'gammel' && lab.hjul.sidste === 3 && lab.hjulForfra.sidste === 2 && lab.hjulForfra.antal === 1 && lab.gange.låsTal === '143' && lab.efterGange && lab.gangeForfra.låsTal === '?' && lab.kasse.fase === 'lukket' && lab.kasseForfra.fase === 'hent' && lab.kasseForfra.trin === null, JSON.stringify(lab));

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
const t = await side({ width: 375, height: 667 }, '?test&simpel#kvante', { hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
await låsKlar(t);
await t.evaluate(() => atomlabTest.kvante.laas.startTur());
const uenige = [];
const set = new Set();
// Med reduceret bevægelse er alle overgange 0,01 ms (style.css), men lige efter en flytning måles stadig det gamle sted. Så de gøres færdige først
const mærker = async (hvor) => { const r = await t.evaluate(() => { const l = atomlabTest.kvante.laas; l.spol(0.05); for (const o of document.getElementById('kvanteVindue').getAnimations({ subtree: true })) if (o instanceof CSSTransition) o.finish(); const v = document.getElementById('kvanteVindue').getBoundingClientRect(); return l.mærkeKasser().map((k) => ({ hvad: k.hvad, inde: k.left >= v.left && k.right <= v.right && k.top >= v.top && k.bottom <= v.bottom, kant: [k.left - v.left, v.right - k.right, k.top - v.top, v.bottom - k.bottom].map(Math.round) })); }); for (const m of r) { set.add(m.hvad); if (!m.inde) uenige.push(`${hvor}: ${m.hvad} ${m.kant}`); } };
const vist = {};
for (const id of ['smaek', 'gange', 'tilbage', 'rytme', 'skift']) {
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
tjek('telefonen, ?simpel og rolig bevægelse: "Næste ›" viser alle fem trin, uden at man selv gør noget, og ingen modeller hentes',
  !vist.smaek.klædt && vist.smaek.fase === 'åbnet' && vist.gange.låsTal === '143' && vist.tilbage.fundet === 17 && vist.tilbage.antal === 7 && vist.rytme.åbnet === 1 && vist.skift.fase === 'åbne' && !t.hentet.some((x) => /laas.*\.glb/.test(x)), JSON.stringify(vist));
tjek('telefonen: alle mærkerne har været fremme og stod inden for scenen', !uenige.length && ['lås', 'tegning', 'fast', 'vej', 'nøgle', 'træk', 'hjul', 'rekord', 'gammel', 'ny', 'kopi'].every((m) => set.has(m)), JSON.stringify({ uenige, set: [...set] }));
await t.context().close();
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 4).join(' | '));
await b.close();
console.log(`${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
