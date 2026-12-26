// Kvantefysik, laboratoriet "Byg din egen lås" (js/kvante/laas-egen.js, L2b, 25. december 2026): regnestykkerne for alle 45 par i Node, låsen
// med rigtige tryk (primtallene er gemt, til nøglen eller rytmen har åbnet den), et starttal, der ikke dur, nye primtal og en ny besked mens
// låsen er lukket, at beskeden ikke gemmes eller sendes, og knapperne på telefonen.
import { chromium, ADRESSE, ARGS, sætningerI } from './hjaelp.mjs';
import { readFileSync } from 'node:fs';
import * as E from '../js/data/laas-egen.js';
import { HVORFOR } from '../js/data/hvorfor.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ens = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- Regnestykkerne ----------
const par = E.PRIMTAL.flatMap((p, i) => E.PRIMTAL.slice(i + 1).map((q) => [p, q]));
const uåbnet = [], igen = [], forkerte = [];
let længst = 0;
for (const [p, q] of par) {
  const f = E.findNøgle(p * q);
  const s = f.at(-1);
  if (s.svar?.p !== p || s.svar?.q !== q) uåbnet.push([p, q]);
  if (f.length > 1) igen.push(`${p}·${q}`);
  længst = Math.max(længst, f[0].rytme);
  const l = E.bygLås(p, q);
  const tal = E.låsBesked(E.BOGSTAVER, l.lås);
  if (E.åbnBesked(tal, l.nøgle) !== E.BOGSTAVER || new Set(tal).size !== 29 || l.ens > (p * q === 35 ? 6 : 3)) forkerte.push([p, q]);
}
tjek('alle 45 par ender med at blive åbnet med Find rytmen. Ti dur ikke med 2 som starttal, og den længste rytme med 2 er 396',
  par.length === 45 && !uåbnet.length && ens(igen, ['5·13', '5·29', '5·37', '7·23', '7·31', '11·19', '13·29', '13·37', '23·31', '29·37']) && længst === 396, JSON.stringify({ uåbnet, igen, længst }));
tjek('alle 29 bogstaver får hver sit tal og kommer rigtigt tilbage med nøglen i alle 45 låse, og højst 3 er uændrede (6 ved 5 · 7)', !forkerte.length, JSON.stringify(forkerte));
tjek('HEMMELIG med 11 · 13 er 3, 128, 27, 27 …, beskeden renses til A-Å og otte bogstaver, og primtallene kan ikke blive ens',
  ens(E.låsBesked('HEMMELIG', E.bygLås(11, 13).lås), [3, 128, 27, 27, 128, 52, 43, 83]) && E.rens('så 7 æbler!') === 'SÅÆBLER' && E.rens('abcdefghijk') === 'ABCDEFGH' && E.skiftPrimtal(11, 1, 13) === 17 && E.skiftPrimtal(5, -1, 37) === 31);
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const lag = ['kvl-nørd', 'kvl-ærligt'].map((x) => html.match(new RegExp(`data-lag="${x}"[\\s\\S]*?</details>`))[0]).join(' ');
const kort = ['laasHvem', 'laasIkke', 'laasNye', 'laasLangt'].map((id) => HVORFOR[id]);
const alt = JSON.stringify([E.PANEL, E.FASE_SKILT, kort]) + lag;
const fælder = [/universet/i, /kan ikke brydes/i, /kun en kvantecomputer/i, /al kryptering/i, /alle svar/i, /kvantekryptering/i, /er brudt/i].filter((f) => f.test(alt)).map(String);
tjek('teksterne: højst tre korte sætninger i panelet, uden de kendte fælder, og det står, at låsen er til leg, og at en almindelig computer tæller',
  Object.values(E.PANEL).every((x) => sætningerI(x.tekst) <= 3) && !fælder.length && /kun til leg/.test(E.PANEL.åben.tekst) && /Din computer er almindelig/.test(E.PANEL.rytme.tekst) && /ikke en kvantecomputer/.test(lag) && kort.every((k) => k?.svar && HVORFOR[k.næste]) && /september 2026/.test(HVORFOR.laasLangt.svar), JSON.stringify(fælder));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function side(vis, ekstra = {}, adresse = '?test#kvante') {
  const c = await b.newContext({ viewport: vis, ...ekstra });
  const p = await c.newPage();
  p.hentet = [];
  p.on('request', (r) => p.hentet.push(r.url() + (r.postData() ?? '')));
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
  await p.goto(`${ADRESSE}/${adresse}`);
  await p.waitForFunction(() => atomlabTest.kvante?.synlig?.(), null, { timeout: 60000, polling: 100 });
  await p.evaluate(() => document.querySelector('[data-kv-scene="laas"]').click());
  await p.waitForFunction(() => atomlabTest.kvante?.laas?.scene().klar && atomlabTest.kvante.scene() === 'laas', null, { timeout: 60000, polling: 100 });
  return p;
}
const stand = (p) => p.evaluate(() => { const l = atomlabTest.kvante.laas; l.spol(0.05); const s = l.scene(); return { ...s.egen, blokke: s.blokTal, låsTal: s.låsTal, knap: l.tal().knap, felter: [kvlP.textContent, kvlQ.textContent], gemt: kvlBesked.classList.contains('gemt'), find: !kvlFind.disabled, skilt: kvSkilt.textContent, panel: kvTekst.textContent, talne: kvTal.textContent }; });
// Spoler til en fase
const til = (p, f) => p.evaluate((f) => { const l = atomlabTest.kvante.laas; for (let i = 0; i < 400 && l.scene().egen.fase !== f; i++) l.spol(0.05); return l.scene().egen.fase === f; }, f);

const p = await side({ width: 1024, height: 768 });
const først = await stand(p);
await p.click('#kvlGør'); // Lås
const smæk = await stand(p);
await til(p, 'låst');
const låst = await stand(p);
await p.click('#kvlGør'); // Åbn med nøglen
await p.evaluate(() => atomlabTest.kvante.laas.spol(1));
const midt = await stand(p);
await til(p, 'åbnet');
const åbnet = await stand(p);
tjek('Lås: primtallene bliver til "?" både på blokkene og i panelet, og de otte brikker vender til tal. Nøglen åbner, og først da kommer de frem igen',
  først.fase === 'åben' && ens(først.blokke, ['11', '13']) && !først.find && ens(smæk.blokke, ['?', '?']) && ens(låst.blokke, ['?', '?']) && ens(låst.felter, ['?', '?']) && låst.gemt && låst.vendt.every((x) => x === 1) && låst.knap === 'Åbn med nøglen' && låst.find
  && ens(midt.blokke, ['?', '?']) && midt.nøgle && ens(åbnet.blokke, ['11', '13']) && ens(åbnet.felter, ['11', '13']) && !åbnet.gemt && åbnet.vendt.every((x) => x === 0) && åbnet.måde === 'nøgle' && åbnet.knap === 'Forfra' && !åbnet.find, JSON.stringify({ først, smæk, låst, midt, åbnet }));

await p.click('#kvlGør'); // Forfra
await p.click('#kvlGør');
await til(p, 'låst');
await p.click('#kvlFind');
await p.evaluate(() => atomlabTest.kvante.laas.spol(1));
const tæller = await stand(p);
await til(p, 'åbnet');
const fundet = await stand(p);
tjek('Find rytmen: tallet tæller op til 60, primtallene er gemt imens, og så åbner låsen 143 = 11 · 13. Panelet siger, at en almindelig computer talte',
  tæller.fase === 'tæller' && tæller.talt > 1 && tæller.talt < 60 && ens(tæller.blokke, ['?', '?']) && /\?/.test(tæller.talne) && fundet.måde === 'rytme' && ens(fundet.blokke, ['11', '13']) && /143 = 11 · 13/.test(fundet.skilt) && /60/.test(fundet.talne) && /Din computer er almindelig/.test(fundet.panel), JSON.stringify({ tæller, fundet }));

// 5 · 13: 2 dur ikke. Man kommer derhen med knapperne (11 ned til 7 og 5), også mens låsen er lukket
await p.click('#kvlGør'); await p.click('#kvlGør');
await til(p, 'låst');
await p.click('[data-kvl-tal="p"][data-kvl-skift="-1"]');
const nyt = await stand(p);
await p.click('[data-kvl-tal="p"][data-kvl-skift="-1"]');
await p.fill('#kvlBesked', 'kat 9');
const kat = await stand(p);
const værdi = await p.inputValue('#kvlBesked');
await p.click('#kvlGør');
await til(p, 'låst');
await p.click('#kvlFind');
const forkertNået = await til(p, 'forkert');
const forkert = await stand(p);
await til(p, 'åbnet');
const femten = await stand(p);
tjek('nye primtal eller en ny besked stiller låsen åben igen, og 5 · 13 prøver først 2, siger, at det ikke dur, og åbnes med 3',
  nyt.fase === 'åben' && ens(nyt.blokke, ['7', '13']) && kat.besked === 'KAT' && værdi === 'KAT' && kat.vendt.length === 3 && kat.låsTal === '65' && forkertNået && ens(forkert.blokke, ['?', '?']) && /Rytmen 12 åbner den ikke/.test(forkert.skilt) && /med 3 i stedet for 2/.test(forkert.skilt) && femten.start === 3 && /65 = 5 · 13/.test(femten.skilt), JSON.stringify({ nyt, kat, værdi, forkert, femten }));

// Uden en besked er der intet at låse. Beskeden gemmes ikke og sendes ingen steder. Et skift til kassen og tilbage begynder forfra
await p.click('#kvlGør');
await p.fill('#kvlBesked', '');
const tom = await p.evaluate(() => ({ grå: kvlGør.disabled, tekst: kvlGør.textContent }));
await p.fill('#kvlBesked', 'ZEBRA');
await p.click('#kvlGør');
await p.click('[data-kvl-maade="kasse"]');
const kasse = await p.evaluate(() => ({ felt: kvlBesked.offsetWidth, forfra: kvlForfra.offsetWidth, stativ: atomlabTest.kvante.laas.scene().egen.stativ, gemt: JSON.stringify({ ...localStorage, ...sessionStorage }) }));
await p.click('[data-kvl-maade="egen"]');
const igen2 = await stand(p);
tjek('en tom besked kan ikke låses, beskeden gemmes ikke og sendes ingen steder, og "Din lås" begynder åben, når man kommer tilbage',
  tom.grå && tom.tekst === 'Lås' && !kasse.felt && kasse.forfra && !kasse.stativ && !/ZEBRA/i.test(kasse.gemt) && !p.hentet.some((x) => /zebra/i.test(x)) && igen2.fase === 'åben' && igen2.stativ && igen2.besked === 'ZEBRA', JSON.stringify({ tom, kasse, igen2 }));
await p.context().close();

// Telefonen begge veje: "Lås" og "Find rytmen" kan nås uden at rulle, og de fire kort er der
for (const [navn, vis] of [['på langs', { width: 844, height: 390 }], ['på højkant', { width: 390, height: 844 }]]) {
  const t = await side(vis, { hasTouch: true, isMobile: true }, '?test&simpel#kvante');
  const k = await t.evaluate(() => { const panel = document.querySelector('#kvante .venstre-panel').getBoundingClientRect(); return { inde: ['kvlGør', 'kvlFind'].map((id) => document.getElementById(id).getBoundingClientRect()).every((r) => r.width > 40 && r.height >= 40 && r.bottom <= Math.min(innerHeight, panel.bottom)), kort: document.querySelectorAll('#kvHvorfor [data-hvorfor^="laas"]').length }; });
  await t.tap('#kvlGør');
  const nået = await til(t, 'låst');
  tjek(`telefonen ${navn}: knapperne kan nås uden at rulle, og låsen virker med de enkle klodser`, k.inde && k.kort === 4 && nået, JSON.stringify(k));
  await t.context().close();
}
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 4).join(' | '));
await b.close();
console.log(`${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
