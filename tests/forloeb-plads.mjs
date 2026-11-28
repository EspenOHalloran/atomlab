// Pladsen til scenen i turene (M1, F1-F3 i docs/plan-mindre-paa-skaermen.md, jeres fund 28. november 2026: "Vi kunne ikke
// se dampen på skeen"): På telefon på langs (892×412) er scenen mindst 360 px høj og mindst 55 % af bredden i alle ture,
// og linjen står inden for skærmen. I "Dit første atom" trin 5 kan både det lille periodiske system og "Næste ›" ses. I Ild
// ser kameraet på trinets fokus (skeen i trin 2 fylder mindst en tredjedel af scenens højde), og "Det så du" viser hele
// bordet igen. Linjen vokser kun inden for et trin på tablet (min-height), og "Gæt, eller prøv selv." står ikke på lave skærme.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ILD_1 } from '../js/data/forloeb/ild.js';

const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const ctx = await b.newContext({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, x) => page.evaluate(f, x);

// Scenen (det, der står i gitterets "vindue") og linjen i den skærm, der vises
const mål = () => T(() => {
  const skærm = document.querySelector('.skærm.i-forløb');
  if (!skærm) return null;
  const scene = skærm.querySelector(':scope > .vindue, :scope > .opd-rum');
  const linje = skærm.querySelector(':scope > .forløb-linje');
  const r = (e) => { const x = e?.getBoundingClientRect(); return x ? { l: x.left, t: x.top, r: x.right, b: x.bottom, w: x.width, h: x.height } : null; };
  const næste = r(linje?.querySelector('.fl-næste'));
  return { del: skærm.id, scene: r(scene), linje: r(linje), næste, vis: [...skærm.querySelectorAll(':scope > .fl-vis')].map(r) };
});
const indenfor = (x) => x && x.l >= -1 && x.t >= -1 && x.r <= 893 && x.b <= 413;

await page.goto(`${ADRESSE}/?test#menu`);
await T(() => localStorage.clear());

// ---------- F1: alle ture på telefon på langs ----------
const dårlige = [];
for (const f of FORLØB) {
  await page.goto(`${ADRESSE}/?test&forloeb=${f.id}#${f.del}`);
  const kører = await page.waitForFunction(() => document.querySelector('.skærm.i-forløb > .forløb-linje'), null, { timeout: 20000 }).then(() => true, () => false);
  await page.waitForTimeout(300);
  const m = kører ? await mål() : null;
  // Tavlen i "Under isen" står i sin egen kolonne (trin 4-5), og i de første trin gælder reglen også dér
  const godt = m && m.scene.h >= 360 && m.scene.w >= 892 * 0.55 && indenfor(m.linje) && indenfor(m.næste);
  if (!godt) dårlige.push({ id: f.id, scene: m?.scene && [Math.round(m.scene.w), Math.round(m.scene.h)], linje: m?.linje && [Math.round(m.linje.t), Math.round(m.linje.b)] });
}
tjek(`892×412: scenen er mindst 360 px høj og 55 % af bredden, og linjen og "Næste ›" står inden for skærmen i alle ${FORLØB.length} ture (første trin)`,
  !dårlige.length, JSON.stringify(dårlige));

// ---------- "Dit første atom" trin 5: det lille periodiske system og linjen kan begge ses ----------
await page.goto(`${ADRESSE}/?test&forloeb=foerste-atom#vaerksted`);
await page.waitForFunction(() => atomlabTest.vaerksted?.forløb?.kører?.() === 'foerste-atom', null, { timeout: 20000 });
for (let i = 0; i < 4; i++) {
  const nr = await T(() => atomlabTest.vaerksted.forløb.nr());
  for (let n = 0; n < 4 && (await T(() => atomlabTest.vaerksted.forløb.nr())) === nr; n++) {
    await page.click('#vaerksted .fl-næste');
    await page.waitForFunction((x) => atomlabTest.vaerksted.forløb.nr() !== x || atomlabTest.vaerksted.forløb.fase() === 'så', nr, { timeout: 9000 }).catch(() => {});
  }
}
await page.waitForTimeout(400);
const t5 = await mål();
const t5nr = await T(() => atomlabTest.vaerksted.forløb.trin());
tjek('"Dit første atom" trin 5: det lille periodiske system står i kolonnen, og linjen og "Næste ›" står inden for skærmen (før skubbede tabellen linjen ud)',
  t5nr === 'tabel' && t5.vis.length === 1 && indenfor(t5.vis[0]) && indenfor(t5.linje) && indenfor(t5.næste) && t5.scene.h >= 360,
  JSON.stringify({ t5nr, t5 }));

// ---------- Ild: fokus pr. trin ----------
await page.goto(`${ADRESSE}/?test&forloeb=ild#ild`);
await page.waitForFunction(() => atomlabTest.ild?.forløb.kører() === 'ild', null, { timeout: 20000 });
const vent = () => page.waitForFunction(() => !atomlabTest.ild.fokusKører(), null, { timeout: 5000, polling: 50 });
const kameraNu = () => T(() => ({ fokus: atomlabTest.ild.forløb.fokus() }));
await vent();
const lille = await T(() => getComputedStyle(document.querySelector('#ild .fl-eller') ?? document.body).display);
tjek('Ild trin 1: kameraet ser på vægen (fokus "vaege"), og "Gæt, eller prøv selv." står ikke på telefon på langs',
  (await kameraNu()).fokus === ILD_1.trin[0].fokus && ILD_1.trin[0].fokus === 'vaege' && lille === 'none', JSON.stringify({ lille }));

// Trin 2: skeen
await T(() => { atomlabTest.ild.forløb.visMigNu(); });
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || (atomlabTest.ild.spol(0.3), false), null, { timeout: 15000, polling: 200 });
await page.click('#ild .fl-næste');
await page.waitForFunction(() => atomlabTest.ild.trin() === 'ske', null, { timeout: 10000 });
await T(() => atomlabTest.ild.spol(1.5)); // skeen glider ind fra højre
await vent();
await page.waitForTimeout(200);
const ske = await T(() => ({ s: atomlabTest.ild.skePåSkærm(), scene: document.querySelector('#ildVindue').getBoundingClientRect().height, fokus: atomlabTest.ild.forløb.fokus() }));
const skeStr = Math.max(ske.s.x1 - ske.s.x0, ske.s.y1 - ske.s.y0);
const iScenen = ske.s.x0 >= 0 && ske.s.x1 <= 892 - 300 && ske.s.y0 >= 40 && ske.s.y1 <= 412;
await page.screenshot({ path: 'tests/billeder/forloeb-plads-ild-ske.jpg', quality: 70 });
tjek('Ild trin 2: kameraet ser på skeen, og skeen fylder mindst en tredjedel af scenens højde (før ca. 40 px) og står helt i scenen',
  ske.fokus === 'ske' && ske.s.synlig && skeStr >= ske.scene / 3 && iScenen, JSON.stringify({ skeStr: Math.round(skeStr), scene: ske.scene, s: ske.s }));

// Over flammen dugger skeen, og den er stadig stor og i scenen
await T(() => { const a = atomlabTest.ild; a.flytVærktøj(0, 3.6); a.spol(2); });
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så', null, { timeout: 10000 });
const over = await T(() => atomlabTest.ild.skePåSkærm());
const overStr = Math.max(over.x1 - over.x0, over.y1 - over.y0);
tjek('Ild trin 2: skeen over flammen står i scenen og er stadig mindst en tredjedel af scenens højde',
  overStr >= ske.scene / 3 && over.y0 >= 40 && over.x1 <= 892 - 300, JSON.stringify({ overStr: Math.round(overStr), over }));

// Telefonen: Linjen får ingen mindste højde (den står ved siden af scenen). Tablet: se til sidst
const minTlf = await T(() => document.querySelector('#ild .forløb-linje').style.minHeight);
tjek('telefon på langs: linjen får ingen mindste højde (scenen afhænger ikke af den)', minTlf === '', JSON.stringify({ minTlf }));

// Trin 3 (luppen) har intet fokus, trin 4 ser på flammen, og "Det så du" viser hele bordet
await page.click('#ild .fl-næste');
await page.waitForFunction(() => atomlabTest.ild.trin() === 'atomer' && atomlabTest.ild.tilstand().scene === 'atomer', null, { timeout: 10000 });
for (let i = 0; i < 3; i++) await T(() => { atomlabTest.ild.atomer.lægNæste(); atomlabTest.ild.spol(1); });
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || (atomlabTest.ild.spol(0.5), false), null, { timeout: 20000, polling: 200 });
await page.click('#ild .fl-næste');
await page.waitForFunction(() => atomlabTest.ild.trin() === 'pust' && atomlabTest.ild.tilstand().scene === 'bord', null, { timeout: 10000 });
await page.waitForTimeout(500);
await vent();
const fokus4 = await T(() => atomlabTest.ild.forløb.fokus());
await T(() => atomlabTest.ild.sluk('pust'));
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || atomlabTest.ild.forløb.fase() === 'slut' || (atomlabTest.ild.spol(0.3), false), null, { timeout: 15000, polling: 200 });
if (await T(() => atomlabTest.ild.forløb.fase()) === 'så') await page.click('#ild .fl-næste');
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'slut', null, { timeout: 10000 });
await vent();
const helt = await T(() => ({ fokus: atomlabTest.ild.forløb.fokus(), ske: atomlabTest.ild.skePåSkærm() }));
tjek('Ild trin 4 ser på flammen, og "Det så du" viser hele bordet igen (fokus "hele")', fokus4 === 'flamme' && helt.fokus === 'hele', JSON.stringify({ fokus4, helt: helt.fokus }));

// Tablet: Linjen må kun vokse inden for et trin, så scenen ikke hopper (F2). "‹" går til trin 4 igen, og gættet er højere
// end instruksen bagefter
await page.setViewportSize({ width: 1024, height: 768 });
await page.waitForTimeout(300);
await page.click('#ild .fl-tilbage');
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'gæt', null, { timeout: 10000 });
await page.waitForTimeout(300);
const gætH = await T(() => document.querySelector('#ild .forløb-linje').offsetHeight);
await page.click('#ild .fl-gæt >> nth=1');
await page.waitForTimeout(300);
const efter = await T(() => { const l = document.querySelector('#ild .forløb-linje'); return { min: parseFloat(l.style.minHeight) || 0, h: l.offsetHeight }; });
tjek('tablet: linjen bliver ikke lavere, når gættet er væk (min-height er gættets højde)', efter.min === gætH && efter.h >= gætH, JSON.stringify({ gætH, efter }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
