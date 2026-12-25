// Kvantefysik, scenen "Kuglen" (forløb 4 "Pilen på kuglen", K1 i docs/drejebog-kvantecomputer.md, 25. december 2026):
// regnestykkerne og teksterne i Node, at scenen er skjult uden ?kugle, turens trin 2 og 3 med rigtige tryk og et rigtigt træk
// i pilen, laboratoriet (drej rundt skifter svaret fra 1 til 0, en måling gentaget), mærkerne inden for scenen på telefon og
// tablet, og et skærmskift midt i et træk.
import { chromium, ADRESSE, ARGS, sætningerI } from './hjaelp.mjs';
import * as K from '../js/data/kvantecomputer.js';
import * as M from '../js/data/kvantemaskine.js';
import { KUGLEN } from '../js/data/forloeb/kvante-kuglen.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const nær = (a, b, e = 1e-9) => a.every((x, i) => Math.abs(x - b[i]) < e);

// ---------- Regnestykkerne ----------
const op = K.nyTilstand();
const kvart = K.kvartOmgang(op);
const skrå = K.drej(op, 0, K.AKSE.op, Math.PI / 3);
tjek('én qubit: kvart omgang er vandret (50 %), to giver altid 1, 60 grader giver 75 %, og en halv omgang rundt ændrer ikke chancen, men giver 0 efter næste kvarte omgang',
  nær(K.pil(kvart), [1, 0, 0]) && nær([K.chanceFor0(kvart), K.chanceFor0(K.kvartOmgang(kvart)), K.chanceFor0(skrå)], [0.5, 0, 0.75])
  && nær([K.chanceFor0(K.halvRundt(kvart)), K.chanceFor0(K.kvartOmgang(K.halvRundt(kvart)))], [0.5, 1]));
const m = K.mål(skrå, 0, K.tilfældig(1));
const igen = K.mål(m.tilstand, 0, () => 0.5);
let imellem = 0;
{ const r = K.tilfældig(7); for (let i = 0; i < 2000; i++) imellem += K.mål(K.kvartOmgang(K.mål(kvart, 0, r).tilstand), 0, r).svar; }
tjek('en måling: pilen peger på svaret, det samme svar igen, og måler man imellem to kvarte omgange, bliver svaret tilfældigt',
  nær(K.pil(m.tilstand), [0, 0, m.svar ? -1 : 1]) && igen.svar === m.svar && Math.abs(imellem / 2000 - 0.5) < 0.04, String(imellem));
const par = K.bindSammen();
const r2 = K.tilfældig(3);
const parSvar = Array.from({ length: 200 }, () => K.målAlle(par, r2).svar);
tjek('to sammenfiltrede qubits: ingen pil hver for sig (længden 0), og svarene er ens hver gang, men tilfældige',
  K.længde(K.pil(par, 0)) < 1e-9 && K.længde(K.pil(par, 1)) < 1e-9 && parSvar.every(([a, b]) => a === b) && Math.abs(parSvar.filter(([a]) => a).length - 100) < 30);
const r4 = K.tilfældig(5);
const rigtige = [0, 1, 2, 3].every((s) => { const b = K.kassetrin(s)[2]; return b.every((a, i) => (i === s ? a === 1 : a === 0)) && Array.from({ length: 50 }, () => K.kig(s, r4)).every((x) => x === s); });
const tidligt = [0, 0, 0, 0];
for (let i = 0; i < 2000; i++) tidligt[K.kig(2, r4, { forTidligt: true })]++;
tjek('de fire kasser: de tre forkerte bølger er præcis 0 og svaret rigtigt hver gang, men måler man for tidligt, er kassen tilfældig',
  rigtige && tidligt.every((n) => Math.abs(n / 2000 - 0.25) < 0.05), tidligt.join());
const r5 = K.tilfældig(K.TUR_FRØ);
const nuller = Array.from({ length: K.MÅL_TRIN2 }, () => K.mål(kvart, 0, r5).svar).filter((s) => !s).length;
const tekster = [KUGLEN.kernesætning, ...KUGLEN.trin.flatMap((t) => [t.spørg, t.gør, t.så, t.mere, ...(t.gæt?.valg ?? []).map((v) => v.svar)]), ...Object.values(K.PANEL).map((p) => p.tekst)].filter(Boolean);
const fælder = tekster.filter((t) => /samme tid|på én gang|alle svar|krypt|besked/i.test(t));
const lange = KUGLEN.trin.flatMap((t) => [t.så, t.gør].filter((x) => sætningerI(x) > 2).concat(sætningerI(t.mere) > 3 ? [t.mere] : [])).concat(Object.values(K.PANEL).map((p) => p.tekst).filter((x) => sætningerI(x) > 3));
tjek('teksterne: 6-14 nuller af 20 i turen, ét gæt med ét rigtigt svar, ingen fælder, korte, ordene findes, og turen er ikke på listen før K3',
  nuller >= 6 && nuller <= 14 && KUGLEN.trin.filter((t) => t.gæt).length === 1 && KUGLEN.trin[2].gæt.valg.filter((v) => v.svar.startsWith('Ja')).length === 1
  && !fælder.length && !lange.length && KUGLEN.trin.flatMap((t) => t.ord).every((id) => ORDBOG.some((o) => o.id === id)) && !FORLØB.some((f) => f.id.startsWith('kuglen')), JSON.stringify({ nuller, fælder, lange }));

// ---------- Turen ned gennem maskinen (trin 1) ----------
const ved = M.STEDER.map((s) => { const k = M.kuldeVed(s.u); return `${k.tal}: ${k.som}`; });
const vej = Array.from({ length: 101 }, (_, i) => M.kuldeVed(i / 100));
const talAf = (t) => Number(t.replace('ca. ', '').replace(',', '.'));
tjek('kulden: tallet er præcist ved hver plade, falder hele vejen ned, og sammenligningen passer (20 °C, −238 °C, 2,7 grader mellem stjernerne)',
  M.STEDER.every((s) => M.kuldeVed(s.u).tal === s.tal && M.kuldeVed(s.u).som) && vej.every((k, i) => !i || talAf(k.tal) <= talAf(vej[i - 1].tal))
  && Math.round(M.STEDER[0].grader - 273.15) === 20 && Math.round(M.STEDER[1].grader - 273.15) === -238
  && M.STEDER.every((s) => /^Koldere/.test(s.som) === s.grader < 2.7) && Math.round(2.725 / M.STEDER[6].grader / 10) * 10 === 180, ved.join(' | '));
const kam = Array.from({ length: 181 }, (_, i) => M.kameraVed(0.1 + i / 200));
tjek('kameraets vej fra den øverste plade: hele tiden nedad og uden spring', kam.every((k, i) => !i || (k.y <= kam[i - 1].y + 1e-9 && kam[i - 1].y - k.y < 0.12 && k.halv[0] > 0.5)));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function side(vis, adresse, vej = null) {
  const c = await b.newContext({ viewport: vis });
  const p = await c.newPage();
  p.hentet = [];
  p.on('request', (r) => p.hentet.push(r.url()));
  if (vej) await vej(p);
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
  await p.goto(`${ADRESSE}/${adresse}`);
  await p.waitForFunction(() => atomlabTest.kvante?.synlig, null, { timeout: 60000, polling: 100 });
  return p;
}
const klar = (p) => p.waitForFunction(() => atomlabTest.kvante.kugle?.synlig(), null, { timeout: 60000, polling: 100 });
const fase = (p, f) => p.waitForFunction((f) => atomlabTest.kvante.forløb.fase() === f, f, { timeout: 40000, polling: 100 });

const uden = await side({ width: 1024, height: 768 }, '?test#kvante');
await uden.waitForFunction(() => atomlabTest.kvante.synlig(), null, { timeout: 40000, polling: 100 });
const skjult = await uden.evaluate(() => ({ knap: getComputedStyle(document.querySelector('[data-kv-scene="kugle"]')).display, scene: atomlabTest.kvante.scene() }));
tjek('uden ?kugle: rækken er skjult, bænken er fremme, og scenens filer hentes ikke',
  skjult.knap === 'none' && skjult.scene === 'baenk' && !uden.hentet.some((u) => /kvante-kugle\.js|kvante\/kugle\.js/.test(u)), JSON.stringify(skjult));
await uden.context().close();

const p = await side({ width: 1024, height: 768 }, '?test&kugle#kvante');
await klar(p);
const T = (f, x) => p.evaluate(f, x);
const spol = (s) => T((s) => atomlabTest.kvante.kugle.spol(s), s);
const tal = () => T(() => ({ ...atomlabTest.kvante.kugle.tal(), pil: atomlabTest.kvante.kugle.pil() }));
// Laboratoriet med rigtige tryk
await p.click('#kvkKvart'); await p.click('#kvkRundt'); await p.click('#kvkKvart'); await p.click('#kvkMål20');
await spol(16);
const nul = await tal();
await p.click('#kvkForfra'); await p.click('#kvkKvart'); await p.click('#kvkKvart'); await p.click('#kvkMål');
await spol(5);
const en = await tal();
const panel = await T(() => document.getElementById('kvTitel').textContent);
tjek('laboratoriet: kvart, halv omgang rundt og kvart giver 20 gange 0, og kvart to gange giver 1 (panelet siger det)',
  nul.svar.join() === '20,0' && en.svar.join() === '0,1' && en.pil[2] === -1 && panel === 'Målingen gav 1', JSON.stringify({ nul, en, panel }));

// Turen: "Mål" før pilen er vandret giver et vink, et rigtigt træk til ringen falder på plads, og der måles 20 gange
await T(() => atomlabTest.kvante.forløb.trin() ?? document.querySelector('#kvante .tur-knap').click());
await p.locator('.tur-liste button', { hasText: 'Pilen på kuglen' }).click();
// (Et tryk på selve pilen må ikke gå igennem til scenen bagved, der regner med en anden længde)
// Trin 1: ét rigtigt træk i ringen hele vejen ned. Ringen følger fingeren, tallet er rigtigt ved pladen, og kuglen kommer frem til sidst
const nedKlar = (p) => p.waitForFunction(() => atomlabTest.kvante.kugle.nedtur.fase() === 'ned', null, { timeout: 60000, polling: 100 });
await nedKlar(p);
await p.waitForTimeout(600);
const start1 = await T(() => { const k = atomlabTest.kvante.kugle; return { klædt: k.nedtur.klædt(), kugle: k.synlig(), ring: k.nedtur.ring(), bane: k.nedtur.bane(), styring: k.styring(), top: k.nedtur.lag().top }; });
await p.mouse.move(start1.ring.x, start1.ring.y); await p.mouse.down();
await p.mouse.move(start1.ring.x - 30, start1.ring.y + start1.bane.height * 0.43, { steps: 4 });
const midt = await T(() => { const k = atomlabTest.kvante.kugle; const ring = k.nedtur.ring(); k.spol(3); k.spol(0.3); return { ring, ...k.nedtur.sted(), skilt: document.getElementById('kvSkilt').textContent }; });
await p.mouse.move(start1.ring.x, start1.ring.y + start1.bane.height + 20, { steps: 4 });
await p.mouse.up();
const nede = await T(() => { const k = atomlabTest.kvante.kugle; let skær = 0; for (let i = 0; i < 160; i++) { k.spol(0.05); skær = Math.max(skær, k.nedtur.lag().skær); } return { skær, top: k.nedtur.lag().top, fase: k.nedtur.fase(), kugle: k.synlig(), styring: k.styring(), skjult: k.nedtur.ring().hidden }; });
tjek('turens trin 1: maskinen fra Blender er fremme uden kuglen, ringen følger fingeren, "ca. 3" ved tredje plade, og ét træk ned ender ved kuglen, der kommer ud af skæret',
  start1.klædt && !start1.kugle && Math.abs(midt.ring.y - start1.ring.y - start1.bane.height * 0.43) < 2 && midt.sted === 'p4' && /ca\. 3/.test(midt.skilt) && /mellem stjernerne/.test(midt.skilt)
  && start1.top && nede.skær > 0.8 && !nede.top && nede.fase === 'færdig' && nede.kugle && nede.styring && nede.skjult, JSON.stringify({ start1, midt, nede }));
await fase(p, 'så');
await p.click('#kvante .forløb-linje .fl-næste');
await p.waitForFunction(() => atomlabTest.kvante.forløb.trin() === 'maal' && atomlabTest.kvante.kugle.ringe().greb, null, { timeout: 20000, polling: 100 });
await p.waitForTimeout(1200); // kameraet falder til ro
await p.click('.forløb-linje [data-knap="maal"]');
const vink = await T(() => document.querySelector('#kvante .fl-vink')?.textContent ?? '');
const g = await T(() => atomlabTest.kvante.kugle.greb());
const kugleR = await T(() => { const k = atomlabTest.kvante.kugle.mærkeKasser(); const nul = k.find((x) => x.hvad === 'nul'); const en = k.find((x) => x.hvad === 'en'); return (en.top - nul.bottom) / 2; });
await p.mouse.move(g.x, g.y); await p.mouse.down();
for (let i = 1; i <= 8; i++) { const v = (i / 8) * (Math.PI / 2 - 0.12); await p.mouse.move(g.x + kugleR * 0.85 * Math.sin(v), g.y + kugleR * (1 - Math.cos(v))); }
const under = await T(() => atomlabTest.kvante.kugle.styring());
await p.mouse.up();
const lagt = { ...(await tal()), styring: await T(() => atomlabTest.kvante.kugle.styring()) };
await p.click('.forløb-linje [data-knap="maal"]');
await spol(9);
const trin2 = await tal();
await fase(p, 'så');
const ringe = await T(() => { atomlabTest.kvante.kugle.spol(0.1); return atomlabTest.kvante.kugle.ringe(); });
tjek('turens trin 2: vink før pilen er vandret, trækket falder på plads ved ringen (kameraet står stille imens), 20 målinger, og ringen er væk bagefter',
  /gule ring/.test(vink) && !under && lagt.styring && lagt.pil[2] === 0 && trin2.svar[0] === nuller && trin2.svar[1] === 20 - nuller && !ringe.mål && !ringe.greb, JSON.stringify({ vink, under, lagt, trin2, ringe }));
await p.click('#kvante .forløb-linje .fl-næste');
await p.waitForFunction(() => atomlabTest.kvante.forløb.trin() === 'kvart', null, { timeout: 20000, polling: 100 });
await p.waitForTimeout(400);
await p.locator('#kvante .fl-gæt', { hasText: 'Tilfældigt' }).click();
await p.click('.forløb-linje [data-knap="kvart"]');
await p.click('.forløb-linje [data-knap="kvart"]');
await spol(8);
const trin3 = await tal();
await fase(p, 'så');
const svar = await T(() => document.querySelector('#kvante .fl-svar')?.textContent);
await p.click('#kvante .forløb-linje .fl-næste');
await fase(p, 'slut');
await p.locator('#kvante .fl-vej', { hasText: 'Leg frit' }).click();
await spol(0.2);
const efter = await tal();
tjek('turens trin 3: gæt, to kvarte omgange og 10 gange 1, og turen slutter i laboratoriet med tomme rør og pilen op',
  trin3.svar.join() === '0,10' && /^Nej/.test(svar) && efter.svar.join() === '0,0' && efter.pil[2] === 1 && efter.trin === null, JSON.stringify({ trin3, svar, efter }));

// Mærkerne inden for scenen og ikke oven i hinanden på telefon og tablet
const ude = [];
for (const [w, h] of [[844, 390], [1024, 768], [390, 844]]) {
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(1500);
  ude.push(...await T((s) => {
    const k = atomlabTest.kvante.kugle; k.spol(0.1);
    const r = document.getElementById('kvanteVindue').getBoundingClientRect();
    const m = k.mærkeKasser();
    return m.flatMap((a, i) => [
      ...(a.left < r.left - 1 || a.right > r.right + 1 || a.top < r.top - 1 || a.bottom > r.bottom + 1 ? [`${s} ${a.hvad} uden for`] : []),
      ...m.slice(i + 1).filter((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top).map((b) => `${s} ${a.hvad} på ${b.hvad}`)]);
  }, `${w}x${h}`));
}
tjek('mærkerne står inden for scenen og ikke oven i hinanden på 844×390, 1024×768 og 390×844', !ude.length, ude.join(' | '));

// Til bænken og et skærmskift midt i et træk
await p.setViewportSize({ width: 1024, height: 768 });
await p.waitForTimeout(1500);
const g2 = await T(() => atomlabTest.kvante.kugle.greb());
await p.mouse.move(g2.x, g2.y); await p.mouse.down(); await p.mouse.move(g2.x + 20, g2.y + 5);
const før = await T(() => atomlabTest.kvante.kugle.styring());
await T(() => { location.hash = '#'; });
await p.waitForFunction(() => document.getElementById('kvante').classList.contains('skjult'), null, { timeout: 20000, polling: 100 });
await p.mouse.up();
const væk = await T(() => ({ synlig: atomlabTest.kvante.kugle.synlig(), styring: atomlabTest.kvante.kugle.styring(), klasse: document.getElementById('kvante').classList.contains('qubit') }));
tjek('et skærmskift midt i et træk rydder op, og ingen fejl i konsollen', !før && !væk.synlig && væk.styring && !væk.klasse && !fejl.length, JSON.stringify({ før, væk, fejl }));
await p.context().close();

// Nødløsningen: filen eller modulet holdes tilbage hver for sig, og "Næste ›" virker også dér. Et skærmskift midt i trækket rydder op.
const fejlFør = fejl.length;
const prøv = async (mønster) => {
  const s = await side({ width: 1024, height: 768 }, '?test&kugle#kvante', (q) => q.route(mønster, () => {}));
  await klar(s);
  await s.evaluate(() => document.querySelector('#kvante .tur-knap').click());
  await s.locator('.tur-liste button', { hasText: 'Pilen på kuglen' }).click();
  await s.waitForFunction(() => atomlabTest.kvante.kugle.nedtur.fase() === 'venter', null, { timeout: 20000, polling: 50 });
  const venter = await s.evaluate(() => ({ ring: atomlabTest.kvante.kugle.nedtur.ring().hidden, kugle: atomlabTest.kvante.kugle.synlig() }));
  await nedKlar(s);
  const klædt = await s.evaluate(() => atomlabTest.kvante.kugle.nedtur.klædt());
  return { s, venter, klædt };
};
const [fil, modul] = await Promise.all([prøv('**/maskine.glb'), prøv('**/kvante/maskine.js')]);
await modul.s.click('#kvante .forløb-linje .fl-næste');
const selv = await modul.s.evaluate(() => { const k = atomlabTest.kvante.kugle; k.spol(14); return k.nedtur.fase(); });
tjek('holdes filen eller modulet tilbage, står der intet halvt, den simple maskine kommer efter 6 s, og "Næste ›" viser turen ned',
  [fil, modul].every((x) => x.venter.ring && !x.venter.kugle && !x.klædt) && selv === 'færdig', JSON.stringify({ fil: [fil.venter, fil.klædt], modul: [modul.venter, modul.klædt], selv }));
const rg = await fil.s.evaluate(() => atomlabTest.kvante.kugle.nedtur.ring());
await fil.s.mouse.move(rg.x, rg.y); await fil.s.mouse.down(); await fil.s.mouse.move(rg.x, rg.y + 60);
await fil.s.evaluate(() => { location.hash = '#'; });
await fil.s.waitForFunction(() => document.getElementById('kvante').classList.contains('skjult'), null, { timeout: 20000, polling: 100 });
await fil.s.mouse.up();
const ryddet = await fil.s.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { styring: verden.styring.enabled, min: verden.styring.minDistance, ring: atomlabTest.kvante.kugle.nedtur.ring().hidden, skilt: document.getElementById('kvSkilt').classList.contains('kulde') }; });
tjek('et skærmskift midt i trækket ned rydder op, og ingen fejl', ryddet.styring && ryddet.min === 4 && ryddet.ring && !ryddet.skilt && fejl.length === fejlFør, JSON.stringify({ ryddet, fejl }));
await b.close();
console.log(`${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
