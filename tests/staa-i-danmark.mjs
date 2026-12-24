// "Stå i Danmark" (Årstiderne, B1): tallene bag haven (Solens højde, skyggen, solopgangen og løvet) i Node, og i browseren knappen,
// at modellens skygge passer med skiltet, at lyset er som før bagefter, at alt frigives, og nødløsningen, når filen ikke kommer.
// Turens sidste trin testes i aarstider-forloeb.mjs.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { solHøjde, skyggeLængde, solopgang, løvPå, gulPå, hækBrun, rimPå, blomstPå } from '../js/data/staa-i-danmark.js';
import { dagIÅret } from '../js/data/solbane.js';
import { ÅRSTIDER } from '../js/data/forloeb/aarstider.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const JUNI = dagIÅret(6, 21), SEPT = dagIÅret(9, 23), NOV = dagIÅret(11, 21), DEC = dagIÅret(12, 21);
const nær = (a, b, luft) => Math.abs(a - b) <= luft;

// ---------- Tallene ----------
const DAGE = [[JUNI, 57.8, 1.0], [SEPT, 34.1, 2.4], [NOV, 14.3, 6.3], [DEC, 10.9, 8.3]]; // 90 - 55,68 + deklinationen, og 1,6 m / tan(højden)
tjek('Solens højde og skyggens længde på fire datoer', DAGE.every(([n, h, l]) => nær(solHøjde(n), h, 0.3) && nær(skyggeLængde(n), l, 0.12)), JSON.stringify(DAGE.map(([n]) => [solHøjde(n), skyggeLængde(n)])));
const trin = ÅRSTIDER.trin.find((t) => t.id === 'danmark'), gange = skyggeLængde(DEC) / skyggeLængde(JUNI);
tjek(`teksten: 8 gange så lang (${gange.toFixed(2)}) og næsten to biler på 4,1-4,6 m (${skyggeLængde(DEC).toFixed(2)} m)`, trin.så.includes('8 gange') && Math.round(gange) === 8 && trin.så.includes('to biler') && skyggeLængde(DEC) > 1.8 * 4.1 && skyggeLængde(DEC) < 2 * 4.6);
tjek('Solen står op i nordøst i juni, i øst ved jævndøgn og i sydøst i december', nær(solopgang(JUNI), 45, 4) && nær(solopgang(SEPT), 90, 4) && nær(solopgang(DEC), 135, 5), [JUNI, SEPT, DEC].map(solopgang).join());
tjek('løvet: grønt i juni, begynder at blive gult i september, næsten væk i november og væk i december', løvPå(JUNI) === 1 && gulPå(JUNI) === 0 && løvPå(SEPT) === 1 && gulPå(SEPT) > 0 && gulPå(SEPT) < 0.5 && løvPå(NOV) < 0.2 && løvPå(DEC) === 0);
tjek('bøgehækken er brun og beholder bladene om vinteren, rimen er der kun om vinteren, og æbletræet blomstrer kun i maj', hækBrun(DEC) === 1 && hækBrun(JUNI) === 0 && rimPå(DEC) === 1 && rimPå(JUNI) === 0 && rimPå(SEPT) === 0 && blomstPå(dagIÅret(5, 17)) > 0.9 && blomstPå(JUNI) === 0 && blomstPå(dagIÅret(4, 20)) === 0);

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn({ hold = false } = {}) {
  const side = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !hold)) fejl.push(m.type() + ': ' + m.text()); });
  if (hold) await side.route('**/aarstider/have.glb', () => {}); // (filen kommer aldrig)
  await side.goto(`${ADRESSE}/?test#solsystem`);
  await side.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 20000 });
  return side;
}
const vælg = (side, id) => side.evaluate((id) => { atomlabTest.solsystem.vælg(id); atomlabTest.solsystem.spol(1); }, id);
const haven = (side) => side.evaluate(() => atomlabTest.solsystem.fænomen().haven());
const ned = async (side) => {
  await side.click('#solsystem .bjælke-handling:has-text("Stå i Danmark")');
  await side.waitForFunction(() => { atomlabTest.solsystem.spol(0.1); const h = atomlabTest.solsystem.fænomen().haven(); return h.inde && !h.fase; }, null, { timeout: 40000, polling: 60 });
};
// Lyset og grafikkortets lager
const lys = (side) => side.evaluate(async () => { const { verden: { scene, renderer } } = await import('/js/scene3d.js'); return JSON.stringify([scene.children.filter((o) => o.isLight).map((o) => o.intensity), scene.environmentIntensity, scene.environment?.uuid ?? null, renderer.shadowMap.enabled]); });
const lager = (side) => side.evaluate(async () => { const { verden: { renderer } } = await import('/js/scene3d.js'); atomlabTest.solsystem.spol(0.5); await new Promise((løs) => setTimeout(løs, 300)); return { ...renderer.info.memory }; });

await Promise.all([(async () => {
  const side = await åbn();
  await vælg(side, 'aarstider');
  const lysFør = await lys(side);
  await ned(side);
  const h = await haven(side);
  tjek('knappen "Stå i Danmark" fører ned i haven med modellen, og kortet viser kun Danmark', h.nød === false && h.skygger && await side.evaluate(() => document.querySelector('.aarstid-kort').dataset.vis === 'danmark'));
  tjek('bjælken: vejen tilbage og "Tæt på barnet"', JSON.stringify(await side.evaluate(() => [...document.querySelectorAll('#solsystem .bjælke-handling')].map((k) => k.textContent))) === JSON.stringify(['Tilbage til Jorden', '21. juni', '21. december', 'Tæt på barnet']));
  const målt = await side.evaluate(([a, c]) => [a, c].map((n) => atomlabTest.solsystem.fænomen().haven().målt?.(n)), [JUNI, DEC]).catch(() => null);
  tjek('barnet i modellen er 1,6 m, og dets skygge passer med skiltet', målt?.every((m, i) => nær(m.højde, 1.6, 0.02) && nær(m.længde, skyggeLængde([JUNI, DEC][i]), 0.12)), JSON.stringify(målt));
  await side.click('#solsystem .bjælke-handling:has-text("Tilbage til Jorden")');
  await side.evaluate(() => atomlabTest.solsystem.spol(2));
  tjek('tilbage ved Jorden: lamperne, himlens lys og skyggerne er som før', !(await haven(side)).inde && (await lys(side)) === lysFør, `${lysFør} / ${await lys(side)}`);
  // En læk vokser ved hvert besøg. Jordens egne billeder kan komme sent (når maskinen har travlt) og bliver liggende, så der prøves
  // op til fire gange, om et besøg i haven kan gøres, uden at lageret vokser
  let før = null, inde, efter = null;
  for (let i = 0; i < 4; i++) {
    if (i) await vælg(side, 'aarstider');
    await ned(side);
    inde = await lager(side);
    await vælg(side, 'formoerkelser'); // (forlader Årstiderne, mens man står i haven)
    før = efter; efter = await lager(side);
    if (før && efter.geometries <= før.geometries && efter.textures <= før.textures) break;
  }
  tjek('alt frigives, når man forlader Årstiderne, og lyset er som før', før && efter.geometries <= før.geometries && efter.textures <= før.textures && inde.geometries > før.geometries && (await lys(side)) === lysFør && await side.evaluate(() => !document.querySelector('.haven-sky')), JSON.stringify([før, efter]));
})(), (async () => {
  const side = await åbn({ hold: true });
  await vælg(side, 'aarstider');
  await ned(side);
  await side.evaluate((n) => { const i = document.querySelector('#solsystemToplag input[type=range]'); i.value = n; i.dispatchEvent(new Event('input')); atomlabTest.solsystem.spol(3); }, DEC);
  const h = await haven(side);
  tjek('nødløsningen: Kommer filen ikke, bygges enkle former, og skyggen passer stadig', h.nød === true && h.skilte.skygge === 'skyggen: 8,3 m' && /11°/.test(h.skilte.højde), JSON.stringify(h.skilte));
})()]);

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0);
