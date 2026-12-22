// Pladsen til scenen i turene (M1, F1-F3 i docs/plan-mindre-paa-skaermen.md, jeres fund 28. november 2026: "Vi kunne ikke
// se dampen på skeen"): På telefon på langs (892×412) er scenen mindst 360 px høj og mindst 55 % af bredden i alle ture,
// og linjen står inden for skærmen. I "Dit første atom" trin 5 kan både det lille periodiske system og "Næste ›" ses. I Ild
// ser kameraet på trinets fokus (skeen i trin 2 fylder mindst en tredjedel af scenens højde), og "Det så du" viser hele
// bordet igen. Linjen vokser kun inden for et trin på tablet (min-height), og "Gæt, eller prøv selv." står ikke på lave skærme.
// Laboratorierne (M5, F4-F5): Højre panel står foldet første gang på telefon på langs i Værkstedet, Molekyler, Ild og
// Kvantefysik, og fanen henter det. På tablet står det tonet ned (60 %), mens man skyder i Kvantefysik, og helt frem igen,
// når man rører det, eller skuddene er landet. Panelet i Molekyler siger ikke det samme som "Næste skridt".
// Ordene (M6): I trin 2 og 4 går kameraet tæt på de ord, trinet handler om (et ord mindst 80 px bredt, før ca. 44).
// Turens navn i linjen skæres ikke af på 892×412 og 844×390 i nogen tur (M7, jeres fund 29. november 2026).
// "Under isen" trin 4 (M8): Tavlen er foldet, før Cassini er sendt, og står over scenen, når der er kort at lægge.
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
  return { del: skærm.id, scene: r(scene), linje: r(linje), næste, vis: [...skærm.querySelectorAll(':scope > .fl-vis')].map(r),
    intro: Boolean(linje?.querySelector('.fl-intro')), rulles: Boolean(linje && linje.scrollHeight > linje.clientHeight + 1) };
});
const indenfor = (x) => x && x.l >= -1 && x.t >= -1 && x.r <= 893 && x.b <= 413;

await page.goto(`${ADRESSE}/?test#menu`);
await T(() => localStorage.clear());

// ---------- F1: alle ture på telefon på langs ----------
const dårlige = [];
const afkortet = [];
const introRuller = [];
// Hele navnet kan ses: titlen er ikke bredere end sin boks, og boksen er inden for linjen
const helTitel = (p) => p.evaluate(() => {
  const e = document.querySelector('.skærm.i-forløb > .forløb-linje .fl-titel');
  const l = e?.closest('.forløb-linje')?.getBoundingClientRect();
  const r = e?.getBoundingClientRect();
  return Boolean(e && e.scrollWidth <= e.clientWidth + 1 && r.right <= l.right + 1 && r.width > 0);
});
for (const f of FORLØB) {
  await page.goto(`${ADRESSE}/?test&forloeb=${f.id}#${f.del}`);
  const kører = await page.waitForFunction(() => document.querySelector('.skærm.i-forløb > .forløb-linje'), null, { timeout: 20000 }).then(() => true, () => false);
  await page.waitForTimeout(300);
  const m = kører ? await mål() : null;
  // Tavlen i "Under isen" står i sin egen kolonne (trin 4-5), og i de første trin gælder reglen også dér
  const godt = m && m.scene.h >= 360 && m.scene.w >= 892 * 0.55 && indenfor(m.linje) && indenfor(m.næste);
  if (!godt) dårlige.push({ id: f.id, scene: m?.scene && [Math.round(m.scene.w), Math.round(m.scene.h)], linje: m?.linje && [Math.round(m.linje.t), Math.round(m.linje.b)] });
  if (kører && !(await helTitel(page))) afkortet.push(`892: ${f.id}`);
  if (m?.intro && m.rulles) introRuller.push(f.id);
}
// Introduktionen i trin 1 (29. november 2026) får aldrig linjen til at rulle: Så står den kort eller slet ikke
tjek(`892×412: introduktionen i trin 1 får ikke linjen til at rulle i nogen af de ${FORLØB.length} ture`, !introRuller.length, introRuller.join(', '));
tjek(`892×412: scenen er mindst 360 px høj og 55 % af bredden, og linjen og "Næste ›" står inden for skærmen i alle ${FORLØB.length} ture (første trin)`,
  !dårlige.length, JSON.stringify(dårlige));
// Turens navn i linjen skæres ikke af (jeres fund 29. november 2026: "Pri…" i Kvantefysik), heller ikke på 844×390
{
  const c2 = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p2 = await c2.newPage();
  for (const f of FORLØB) {
    await p2.goto(`${ADRESSE}/?test&forloeb=${f.id}#${f.del}`);
    const kører = await p2.waitForFunction(() => document.querySelector('.skærm.i-forløb > .forløb-linje .fl-titel'), null, { timeout: 20000 }).then(() => true, () => false);
    await p2.waitForTimeout(300);
    if (!kører || !(await helTitel(p2))) afkortet.push(`844: ${f.id}`);
  }
  await c2.close();
}
tjek(`892×412 og 844×390: turens navn står helt i linjen i alle ${FORLØB.length} ture (ikke afkortet med "…")`, !afkortet.length, afkortet.join(', '));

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
// Kameraets fokus startes først i næste billede (nytLayout i js/forloeb.js). Under belastning går der over et sekund mellem
// to billeder, så testen så "intet fokus kører", før det var startet, og målte skeen fra hele bordet (6. december 2026).
// Derfor ventes der først to billeder.
const vent = async () => {
  await T(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => !atomlabTest.ild.fokusKører(), null, { timeout: 5000, polling: 50 });
};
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

// ---------- Ordene (M6): kameraet går tæt på de ord, trin 2 og 4 handler om ----------
// Før var et ord ca. 44 px bredt og bogstaverne ca. 6 px høje på 892×412. De andre ture i M6 (Dit første atom, Når atomer
// mødes, Opskriften, Kopien, Fejlen og Begyndelsen) var store nok efter kolonnen (M1) og har intet fokus.
await page.setViewportSize({ width: 892, height: 412 });
await page.goto(`${ADRESSE}/?test&forloeb=ordene#liv`);
await page.waitForFunction(() => atomlabTest.liv?.forløb?.kører?.() === 'ordene', null, { timeout: 20000 });
const ventLiv = () => page.waitForFunction(() => !atomlabTest.liv.fokusKører(), null, { timeout: 5000, polling: 50 });
const ordNu = () => T(() => {
  const a = atomlabTest.liv;
  const i = Math.max(1, a.ordene().lys);
  const p0 = a.ordPunkt(i), p1 = a.ordPunkt(i + 1);
  const v = document.querySelector('#livVindue').getBoundingClientRect();
  return { trin: a.forløb.trin(), fokus: a.forløb.fokus(), bredde: p1.x - p0.x, x: p0.x, i, scene: [v.left, v.right] };
});
// Til trin med id (et tryk på "Næste ›" viser handlingen, et til går videre)
const tilOrdTrin = async (id) => {
  for (let n = 0; n < 12 && (await T(() => atomlabTest.liv.forløb.trin())) !== id; n++) {
    const nr = await T(() => atomlabTest.liv.forløb.nr());
    await page.click('#liv .fl-næste');
    // (handlingen vises, til Så kommer, fx kæden, der vokser og folder sig i trin 3)
    await page.waitForFunction((x) => atomlabTest.liv.forløb.nr() !== x || atomlabTest.liv.forløb.fase() === 'så', nr, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(300);
  await ventLiv();
};
await ventLiv();
const ord1 = await ordNu();
await tilOrdTrin('ordbog');
const ord2 = await ordNu();
tjek('Ordene trin 2: kameraet går tæt på de første ord (fokus "start"), så ordet, der lyser, er mindst 80 px bredt (før ca. 44) og står i scenen',
  ord1.fokus === 'hele' && ord2.fokus === 'start' && ord2.bredde >= 80 && ord1.bredde < 60 && ord2.x >= 0 && ord2.x + ord2.bredde <= ord2.scene[1],
  JSON.stringify({ ord1, ord2 }));
await tilOrdTrin('segl');
const ord4 = await ordNu();
const midtScene = (ord4.scene[0] + ord4.scene[1]) / 2;
tjek('Ordene trin 4: ord 7 står stort midt i scenen (fokus "segl")',
  ord4.fokus === 'segl' && ord4.i === 6 && ord4.bredde >= 80 && Math.abs(ord4.x - midtScene) < ord4.bredde, JSON.stringify({ ord4, midtScene }));
await page.click('#liv .fl-tilbage');
await page.waitForFunction(() => atomlabTest.liv.forløb.trin() === 'resten', null, { timeout: 5000 });
await page.waitForTimeout(300);
await ventLiv();
const ord3 = await ordNu();
tjek('Ordene: "‹" til trin 3 viser hele DNA\'et igen (fokus "hele")', ord3.fokus === 'hele' && Math.abs(ord3.bredde - ord1.bredde) < 4, JSON.stringify({ ord3 }));
// ---------- "Under isen" trin 4 (M8, punkt 7 i planen): Tavlen er foldet, til der er kort at lægge, og står så over scenen ----------
{
  await page.goto(`${ADRESSE}/?test&forloeb=under-isen#solsystem`);
  await page.waitForFunction(() => window.atomlabTest?.solsystem?.fænomen?.()?.kører?.() === 'under-isen', null, { timeout: 60000 });
  const U = (k) => page.evaluate((k) => new Function('t', `return (${k})(t)`)(window.atomlabTest.solsystem.fænomen()), k.toString());
  const tilSå = async () => {
    await U((t) => t.visMigNu());
    for (let n = 0; n < 200 && (await U((t) => t.fase())) !== 'så'; n++) { await T(() => window.atomlabTest.solsystem.spol?.(2)); await page.waitForTimeout(150); }
  };
  for (let i = 0; i < 3; i++) { await tilSå(); await page.click('#solsystem > .forløb-linje .fl-næste'); }
  await page.waitForFunction(() => window.atomlabTest.solsystem.fænomen().trin() === 'tavle', null, { timeout: 20000 });
  await page.waitForTimeout(600);
  const mål = () => T(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    return { scene: r('#solsystemVindue'), linje: r('#solsystem > .forløb-linje'), tavle: r('#solsystem > .ui-tavle'), foldet: document.querySelector('#solsystem > .ui-tavle')?.classList.contains('foldet') };
  });
  const gæt = await mål();
  await tilSå();
  await page.waitForTimeout(400);
  const så = await mål();
  const overScenen = så.tavle && så.tavle.l >= så.scene.l - 1 && så.tavle.r <= så.scene.r + 1 && så.tavle.t >= så.scene.t - 1 && så.tavle.b <= så.scene.b + 1;
  tjek('892×412, "Under isen" trin 4: Tavlen er foldet over linjen i kolonnen, før Cassini er sendt (scenen mindst 360 px høj), og står fremme over scenen, når kortene er lagt, med linjen stadig i kolonnen',
    gæt.foldet && gæt.scene?.h >= 360 && gæt.tavle?.b <= gæt.linje?.t + 1 && gæt.linje.l >= gæt.scene.r - 1
    && !så.foldet && overScenen && så.scene.h >= 360 && så.linje.l >= så.scene.r - 1 && indenfor(så.linje), JSON.stringify({ gæt, så }));
}

await page.setViewportSize({ width: 1024, height: 768 }); // (laboratoriet på tablet nedenfor)

// ---------- Laboratorierne (M5): højre panel foldet første gang på telefon på langs ----------
{
  const lab = await b.newContext({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const s = await lab.newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await s.goto(`${ADRESSE}/?test#menu`);
  await s.evaluate(() => localStorage.clear());
  const ud = [];
  for (const id of ['vaerksted', 'molekyler', 'ild', 'kvante']) {
    await s.goto(`${ADRESSE}/?test#${id}`);
    await s.waitForFunction((x) => document.querySelector(`#${x}:not(.skjult) > .vindue`), id, { timeout: 20000 });
    await s.waitForTimeout(300);
    const m = await s.evaluate((x) => {
      const sk = document.getElementById(x);
      const højre = sk.querySelector(x === 'vaerksted' ? '#infopanel' : ':scope > .højre-panel');
      return { foldet: sk.classList.contains('skjul-højre') && getComputedStyle(højre).display === 'none', scene: sk.querySelector(':scope > .vindue').getBoundingClientRect().width };
    }, id);
    if (!m.foldet || m.scene < 892 * 0.55) ud.push({ id, ...m });
  }
  tjek('892×412: højre panel står foldet første gang i Værkstedet, Molekyler, Ild og Kvantefysik, og scenen er mindst 55 % af bredden',
    !ud.length, JSON.stringify(ud));
  await s.click('#kvante .panel-fane.højre');
  await s.waitForTimeout(200);
  await s.goto(`${ADRESSE}/?test#kvante`);
  await s.waitForFunction(() => document.querySelector('#kvante:not(.skjult) > .vindue'), null, { timeout: 20000 });
  await s.waitForTimeout(300);
  tjek('892×412: fanen henter højre panel, og valget huskes (det folder ikke igen næste gang)',
    await s.evaluate(() => !document.getElementById('kvante').classList.contains('skjul-højre') && getComputedStyle(document.querySelector('#kvante > .højre-panel')).display !== 'none'));
  await lab.close();
}

// ---------- Laboratorierne (M5): tonet ned under en øvelse på tablet, og ét sted at læse det, man skal gøre ----------
await page.goto(`${ADRESSE}/?test#kvante`);
await page.waitForFunction(() => atomlabTest.kvante?.synlig?.(), null, { timeout: 20000 });
// Turen ovenfor på 892×412 foldede panelet første gang, og valget huskes: Hent det med fanen
if (!(await T(() => atomlabTest.paneler.valg('kvante').højre))) await page.click('#kvante .panel-fane.højre');
await page.waitForTimeout(300);
const tone = () => T(() => ({ tonet: atomlabTest.paneler.tonet('kvante'), øvelse: atomlabTest.paneler.øvelse('kvante'), lys: Number(getComputedStyle(document.querySelector('#kvante > .højre-panel')).opacity) }));
const førSkud = await tone();
const skyd = await page.locator('#kvSkyd').boundingBox();
await page.mouse.move(skyd.x + skyd.width / 2, skyd.y + skyd.height / 2);
await page.mouse.down();
await page.waitForTimeout(600);
const underSkud = await tone();
await page.mouse.up();
await page.waitForFunction(() => !atomlabTest.paneler.øvelse('kvante'), null, { timeout: 10000 }).catch(() => {});
// (til toningen på 0,3 s er slut. En fast ventetid på 0,4 s var for kort på GitHub: 0,97)
await page.waitForFunction(() => getComputedStyle(document.querySelector('#kvante > .højre-panel')).opacity === '1', null, { timeout: 10000, polling: 50 }).catch(() => {});
const landet = await tone();
// Et lille salvo fra tastaturet, og et tryk i højre panel (på overskriften): Det står helt frem igen, mens der stadig skydes
await page.focus('#kvSkyd');
await page.keyboard.press('Enter');
await page.click('#kvTitel');
const rørt = await tone();
tjek('tablet: højre panel står helt frem, tones ned til 60 %, mens der skydes, og står helt frem igen, når man rører det, og når skuddene er landet',
  !førSkud.tonet && førSkud.lys === 1 && underSkud.tonet && underSkud.lys >= 0.6 && underSkud.lys < 0.7 && !rørt.tonet && !landet.tonet && !landet.øvelse && landet.lys === 1,
  JSON.stringify({ førSkud, underSkud, rørt, landet }));

await page.goto(`${ADRESSE}/?test#molekyler`);
await page.waitForFunction(() => document.querySelector('#molekyler.del-elektroner #bygTekst')?.textContent, null, { timeout: 20000 });
await page.waitForTimeout(300);
const ét = await T(() => ({ panel: document.getElementById('bygTekst').textContent, næste: document.querySelector('#bygMission')?.textContent ?? '' }));
tjek('Molekyler: panelet forklarer, og kun "Næste skridt" siger, hvad man skal gøre (ingen sætning to steder)',
  ét.panel && ét.næste.includes('Træk et atom') && !ét.næste.includes(ét.panel) && !ét.panel.includes('Træk'), JSON.stringify(ét));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
