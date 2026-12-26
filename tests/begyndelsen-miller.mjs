// Forsøget i Begyndelsen (Millers opstilling, docs/drejebog-miller.md, js/liv/opstilling.js): teksterne holder panelets budget, farven
// følger dagene med gnist, dampen kommer før dråberne, ugen giver rødt vand med gnist og klart vand uden, skiltene står inden for scenen på
// telefon og tablet, glasset kan trykkes på, "Kig ind i kolben" åbner Kolben, turen viser ikke opstillingen, og "reducer bevægelse" virker.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { OPSTILLING_PANEL, OPSTILLING_NAVN, UGE_DAGE, UGE_SLUT, ugeFarve } from '../js/data/liv/begyndelsen.js';
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const sætninger = (s) => (s.match(/[.!?](\s|$)/g) ?? []).length;

tjek('teksterne: højst tre sætninger i hvert panel, ingen svære ord (elektrode, kondensator, U-rør), og alle fire dele har navn og panel',
  Object.values(OPSTILLING_PANEL).every((p) => p.titel && sætninger(p.tekst) <= 3 && !/elektrode|kondensator|U-rør/i.test(p.tekst))
  && Object.keys(OPSTILLING_NAVN).every((id) => OPSTILLING_PANEL[id].titel === OPSTILLING_NAVN[id]));
tjek('farven: klart vand uden gnist, lyserødt (0,5) efter en dag og mørkerødt (1) efter syv, og den falder aldrig',
  ugeFarve(0) === 0 && ugeFarve(1) === 0.5 && ugeFarve(UGE_DAGE) === 1 && ugeFarve(9) === 1
  && Array.from({ length: 70 }, (_, i) => ugeFarve((i + 1) / 10) >= ugeFarve(i / 10)).every(Boolean));

const fejl = [];
async function åbn(bredde, højde, { rolig = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: bredde, height: højde }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: rolig ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await p.goto(`${ADRESSE}/?test#begyndelsen`);
  await p.waitForFunction(() => window.atomlabTest?.aktiv?.() === 'begyndelsen' && atomlabTest.begyndelsen, null, { timeout: 40000, polling: 100 });
  return { p, T: (f, x) => p.evaluate(f, x), luk: () => ctx.close() };
}
// Skiltene står inden for scenen og ikke oven i hinanden, når kameraet er færdigt med at zoome
async function skiltene({ p, T }) {
  let før = '';
  for (let i = 0; i < 40; i++) {
    const nu = await T(() => JSON.stringify(atomlabTest.begyndelsen.opstilling().skilte));
    if (nu === før) break;
    før = nu;
    await p.waitForTimeout(400);
  }
  return T(() => {
    const v = document.getElementById('begyndelsenVindue').getBoundingClientRect();
    const s = atomlabTest.begyndelsen.opstilling().skilte;
    const inden = s.every((x) => x.b > 30 && x.x >= v.left && x.x + x.b <= v.right && x.y >= v.top && x.y + x.h <= v.bottom);
    const fri = s.every((a, i) => s.every((c, j) => i >= j || a.x + a.b < c.x || c.x + c.b < a.x || a.y + a.h < c.y || c.y + c.h < a.y));
    return { inden, fri, s };
  });
}

// ---------- Tablet på langs: forløbet ----------
const tab = await åbn(1024, 768);
{
  const { p, T } = tab;
  const start = await T(() => ({ scene: atomlabTest.begyndelsen.vist(), o: atomlabTest.begyndelsen.opstilling(), titel: document.getElementById('begTitel').textContent, tal: document.getElementById('begTal').children.length, første: document.querySelector('[data-beg-scene]').dataset.begScene }));
  tjek('laboratoriet åbner med Forsøget, som er den første knap: slukket, klart vand, ingen damp og ingen dage i billedet',
    start.scene === 'opstilling' && start.første === 'opstilling' && !start.o.varme && !start.o.gnist && start.o.farve === 0 && start.o.dampVist === 0 && !start.o.dagVist && start.titel === OPSTILLING_PANEL.start.titel && start.tal === 2, JSON.stringify(start));
  // Varmen: først damp, så dråber, og først til sidst når de vandet
  await p.click('#begVarme');
  const følge = await T(() => {
    const B = atomlabTest.begyndelsen;
    const ud = [];
    for (let i = 0; i < 40; i++) { B.spol(0.5); const o = B.opstilling(); ud.push([o.dampVist, o.dråber, o.nåetNed]); }
    return ud;
  });
  const første = [0, 1, 2].map((k) => følge.findIndex((x) => x[k] > 0));
  tjek('varmen: dampen stiger først, så drypper det fra køleren, og så når dråberne tilbage til vandet', første[0] >= 0 && første[1] > første[0] + 4 && første[2] > første[1], JSON.stringify(første));
  // En uge uden gnist: klart vand
  await p.click('#begUge');
  const uden = await T(() => {
    const B = atomlabTest.begyndelsen;
    B.spol(4);
    const midt = B.opstilling();
    const grå = ['begVarme', 'begGnist', 'begUge'].every((id) => document.getElementById(id).disabled);
    B.spol(7);
    return { midt: midt.dag, spoler: midt.spoler, grå, o: B.opstilling(), titel: document.getElementById('begTitel').textContent, kan: !document.getElementById('begGnist').disabled };
  });
  tjek('en uge uden gnist: Dagene går fra 0 til 7, kontakterne er grå imens, vandet er stadig klart, og panelet siger, at der skal en gnist til',
    uden.midt > 1 && uden.midt < 5 && uden.spoler && uden.grå && uden.kan && uden.o.dag === 7 && !uden.o.spoler && uden.o.farve === 0 && uden.o.prikker === 0 && uden.o.slut === UGE_SLUT.uden && !uden.o.færdig && uden.titel === OPSTILLING_PANEL.uden.titel, JSON.stringify(uden));
  // Med gnist: Ugen begynder forfra, lyserødt efter en dag og mørkerødt til sidst
  await p.click('#begGnist');
  await p.click('#begUge');
  const med = await T(() => {
    const B = atomlabTest.begyndelsen;
    const ud = { start: B.opstilling().dag, dage: [] };
    for (let i = 0; i < 230 && B.opstilling().spoler; i++) { B.spol(0.05); const o = B.opstilling(); ud.dage.push([o.dag, o.farve]); }
    ud.mærke = B.opstilling().færdig;
    B.spol(2);
    ud.o = B.opstilling();
    ud.titel = document.getElementById('begTitel').textContent;
    ud.tal = document.getElementById('begTal').textContent;
    return ud;
  });
  const dag1 = med.dage.find((x) => x[0] >= 1.3)?.[1];
  tjek('en uge med gnist: begynder forfra, vandet er lyserødt efter en dag og mørkerødt efter syv, og der er 5 slags aminosyrer',
    med.start < 1 && dag1 > 0.35 && dag1 < 0.6 && med.o.farve === 1 && med.o.prikker > 0 && med.o.dag === 7 && med.o.dagTekst === 'Dag 7 af 7' && med.o.slut === UGE_SLUT.efter && med.mærke?.includes('aminosyrer') && med.titel === OPSTILLING_PANEL.efter.titel && /5 slags/.test(med.tal),
    JSON.stringify({ ...med, dage: med.dage.length, dag1 }));
  // Et tryk på glasset i scenen (midt i den store kolbe, ved siden af gnisten) og "Kig ind i kolben"
  const s1 = await skiltene(tab);
  tjek('skiltene står inden for scenen og ikke oven i hinanden på 1024 × 768', s1.inden && s1.fri, JSON.stringify(s1));
  const dele = await T(() => [[1.98, 2.3], [1.98, 5.2], [-3.11, -5.35], [1.98, -1.67], [-3.11, 0], [-6.8, 5]].map(([x, y]) => atomlabTest.begyndelsen.delVed(x, y)));
  tjek('glasset ved, hvad man trykker på: kolben er Luften, spidserne Lynet, den lille kolbe og røret Havet, køleren Regnen, og ved siden af er der ingenting',
    dele.join() === 'luft,lyn,hav,regn,hav,', JSON.stringify(dele));
  const skilt = await T(() => { const r = document.querySelector('[data-beg-del="luft"]').getBoundingClientRect(); return [r.x - 60, r.y + r.height / 2]; });
  await p.touchscreen.tap(...skilt);
  const luft = await T(() => ({ del: atomlabTest.begyndelsen.opstilling().del, kig: !document.getElementById('begKig').hidden, valgt: document.querySelector('.beg-skilt.valgt')?.dataset.begDel }));
  await p.click('#begKig');
  await p.waitForFunction(() => atomlabTest.begyndelsen.vist() === 'kolbe', null, { timeout: 10000, polling: 100 });
  const kolbe = await T(() => ({ skilte: document.getElementById('begSkilte').hidden, dag: document.getElementById('begDag').hidden, kig: document.getElementById('begKig').hidden }));
  tjek('et tryk på den store kolbe viser Luften, og "Kig ind i kolben" åbner Kolben, hvor skiltene, dagene og knappen er væk',
    luft.del === 'luft' && luft.valgt === 'luft' && luft.kig && kolbe.skilte && kolbe.dag && kolbe.kig, JSON.stringify({ luft, kolbe }));
  // Turen viser ikke opstillingen
  const tur = await T(() => { atomlabTest.begyndelsen.vælgScene('opstilling'); atomlabTest.begyndelsen.startTur(); return true; });
  await p.waitForFunction(() => atomlabTest.begyndelsen.vist() === 'kolbe' && atomlabTest.begyndelsen.trin() === 'kolbe', null, { timeout: 10000, polling: 100 });
  tjek('turen starter i Kolben uden opstillingens skilte og dage', tur && (await T(() => document.getElementById('begSkilte').hidden && document.getElementById('begDag').hidden)));
}
await tab.luk();

// ---------- Telefon på langs og tablet på højkant, og "reducer bevægelse" (sammen, for de er uafhængige) ----------
const [tel, høj] = await Promise.all([åbn(892, 412), åbn(768, 1024, { rolig: true })]);
const [s2, s3] = await Promise.all([skiltene(tel), skiltene(høj)]);
tjek('skiltene står inden for scenen og ikke oven i hinanden på 892 × 412 og 768 × 1024', s2.inden && s2.fri && s3.inden && s3.fri, JSON.stringify({ s2, s3 }));
// Et foldet panel kommer frem, når man trykker på et skilt
await tel.T(() => { if (!document.getElementById('begyndelsen').classList.contains('skjul-højre')) document.querySelector('#begyndelsen .panel-fane.højre').click(); });
const foldet = await tel.T(() => document.getElementById('begyndelsen').classList.contains('skjul-højre'));
await tel.T(() => document.querySelector('[data-beg-del="regn"]').click());
const åbent = await tel.T(() => ({ skjult: document.getElementById('begyndelsen').classList.contains('skjul-højre'), titel: document.getElementById('begTitel').textContent }));
tjek('på telefonen kommer det foldede panel frem, når man trykker på et skilt', foldet && !åbent.skjult && åbent.titel === 'Regnen', JSON.stringify({ foldet, åbent }));
// ROLIG: et roligt lys uden blink, og ugen virker
const rolig = await høj.T(() => {
  const B = atomlabTest.begyndelsen;
  document.getElementById('begGnist').click();
  B.spol(3);
  const lys = [];
  for (let i = 0; i < 40; i++) { B.spol(0.05); lys.push(B.opstilling().lysstyrke); }
  document.getElementById('begUge').click();
  B.spol(11);
  return { spring: Math.max(...lys) - Math.min(...lys), lys: lys[0], o: B.opstilling() };
});
tjek('med "reducer bevægelse" lyser gnisten roligt uden blink, og ugen giver stadig rødt vand', rolig.lys > 0.4 && rolig.spring < 0.05 && rolig.o.farve === 1 && rolig.o.varme, JSON.stringify(rolig));
await høj.T(() => { location.hash = '#'; });
await høj.p.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
tjek('et skærmskift rydder op', await høj.T(() => !atomlabTest.begyndelsen.opdateres() && !atomlabTest.begyndelsen.synlig() && !document.getElementById('begyndelsen').classList.contains('højre-tonet')));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
