// Batteriet: opladning (konstant strøm → konstant spænding), afladning, elektron-kæden, afbryderen, opgaver og kortslutning,
// "Næste skridt" og "Vis mig" (slowmotion, tæller ikke som en opgave), at gitrene er tegnet,
// spændingsfaldet med grafen (SF1), "Hvorfor?"-kortet ved grafen og opgaven b-sag (SF2), og køen i 3D og beskyttelsen
// under belastning (SF3, PR 1 af turen, 3. december 2026) og Mindre på skærmen i laboratoriet (PR 3: panelerne, kortet batteriomvej,
// øvelsen og FOLD_LAVT) og mere plads på tablet og telefon (6. december 2026: pasBatteri, skiltene og bjælken).
// Batteriet står på bordet fra Blender (js/batteri/bord-blender.js, tests/batteri-blender.mjs), så hver side venter, til det er hentet (blender().klar)
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('batteri');
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await page.goto(`${ADRESSE}/?test`);
await page.waitForTimeout(800);
await page.evaluate(() => { location.hash = '#batteri'; }); // delen står ikke forrest i ringen
// Guiden er væk: Turen "Hvor kommer strømmen fra?" afløser den (tests/batteri-forloeb.mjs). Med ?test starter turen ikke selv
await page.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 20000, polling: 100 });
await page.waitForTimeout(500);
tjek('ingen guide og ingen tur (med ?test)', !(await page.evaluate(() => document.querySelector('.guide-boble:not(.skjult)'))) && !(await page.evaluate(() => atomlabTest.batteri.forløb.kører())));
tjek('"Næste skridt": lad batteriet op', (await page.evaluate(() => atomlabTest.batteri.mission())).includes('Oplad'), await page.evaluate(() => atomlabTest.batteri.mission()));
tjek('opgaverne er foldet sammen', await page.evaluate(() => !document.querySelector('[data-lag="batteri-opgaver"]').open && /af 6 ★/.test(document.getElementById('batteriOpgaveTal').textContent)));
tjek('navnet: lithium-ion-batteri', /lithium-ion-batteri/.test(await page.textContent('#batteri .system-status')));
const fr = () => page.evaluate(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {});
const kør = (s) => page.evaluate((s) => atomlabTest.batteri.kør(s), s);
const info = () => page.evaluate(() => atomlabTest.batteri.info());
const tekst = (id) => page.textContent(id);

// Pause: afbryderen er slukket, og kæden står stille
let i = await info();
// (på bordet fra Blender sidder lampen i kredsen hele tiden, så den ses også slukket)
tjek('pause: afbryder slukket, lampen sidder i kredsen, ingen lader', i.afbryder && !i.lader && i.lampe, JSON.stringify(i));
tjek('pause: 0,0 A', (await tekst('#batteriStrøm')) === '0,0 A', await tekst('#batteriStrøm'));
const vej0 = i.kædeVej;
await kør(2);
tjek('pause: kæden står stille', (await info()).kædeVej === vej0);
await page.screenshot({ path: UD + '/b0-pause.png' });

// Opladning med konstant strøm
await page.click('[data-batteri-tilstand="oplad"]');
await kør(3);
i = await info();
tjek('oplad: lader synlig, afbryder væk', i.lader && !i.afbryder, JSON.stringify(i));
tjek('oplad: 1,0 A', Math.abs(i.ampere - 1) < 0.05 && (await tekst('#batteriStrøm')) === '1,0 A', `${i.ampere} ${await tekst('#batteriStrøm')}`);
tjek('oplad: kæden løber mod kobberet', i.kædeVej < vej0, `${vej0} → ${i.kædeVej}`);
tjek('oplad: fase "Konstant strøm (1,0 A)"', (await tekst('#batteriFase')) === 'Konstant strøm (1,0 A)', await tekst('#batteriFase'));
await page.waitForTimeout(2500);
await page.screenshot({ path: UD + '/b1-oplad.png' });

// Kør til laderen skifter til konstant spænding
// Konstant spænding varer kun et par sekunder i spillets tid, så det spoles og læses i ét kald (mellem to kald tegner
// siden videre i rigtig tid). Panelet skrives kun 4 gange i sekundet i spiltid (eller når en ion flytter sig), så
// fasetekst kan halte op til 0,25 s efter cv (målt 4. december 2026). Derfor spoles der højst 0,3 s mere, til panelet viser fasen.
const cvMål = await page.evaluate(() => {
  const B = atomlabTest.batteri, fase = () => document.getElementById('batteriFase').textContent;
  for (let s = 0; s < 40; s += 0.05) {
    B.kør(0.05);
    const i = B.info();
    if (!(i.cv && i.andel < 1)) continue;
    let efter = 0;
    while (!fase().startsWith('Konstant spænding') && efter < 0.3 && B.info().andel < 1) { B.kør(0.05); efter += 0.05; }
    return { andel: i.andel, fase: fase(), efter: +efter.toFixed(2), s: +s.toFixed(2) };
  }
  return { andel: null, fase: fase() };
});
const cvAndelNormal = cvMål.andel, cvFase = cvMål.fase;
tjek('normal: konstant spænding omkring 85 %', cvAndelNormal !== null && cvAndelNormal > 0.8 && cvAndelNormal < 0.95, JSON.stringify(cvMål));
tjek('konstant spænding: fasetekst', cvFase?.startsWith('Konstant spænding'), JSON.stringify(cvMål));
await kør(1.5);
const cv1 = await info();
await page.waitForTimeout(600);
tjek('konstant spænding: 4,20 V', (await tekst('#batteriSpænding')) === '4,20 V', await tekst('#batteriSpænding'));
tjek('konstant spænding: under 1 A', cv1.ampere < 0.95, cv1.ampere);
await kør(2);
const cv2 = await info();
tjek('konstant spænding: strømmen falder', cv2.ampere < cv1.ampere || cv2.andel === 1, `${cv1.ampere} → ${cv2.ampere}`);
let r = await kør(30);
tjek('fuldt opladet', r.andel === 1, JSON.stringify(r));
await kør(3);
await page.waitForTimeout(500);
tjek('4,20 V', (await tekst('#batteriSpænding')) === '4,20 V', await tekst('#batteriSpænding'));
tjek('fuld: 0,0 A', (await tekst('#batteriStrøm')) === '0,0 A', await tekst('#batteriStrøm'));
tjek('opgave fuld', (await fr())['b-fuld']);

// Afladning: lampen, og kæden løber den anden vej
await page.click('[data-batteri-tilstand="aflad"]');
const vejFør = (await info()).kædeVej;
await kør(3);
i = await info();
tjek('aflad: lampe synlig, ingen lader eller afbryder', i.lampe && !i.lader && !i.afbryder, JSON.stringify(i));
tjek('aflad: kæden løber mod aluminiummet', i.kædeVej > vejFør, `${vejFør} → ${i.kædeVej}`);
tjek('aflad: spænding under 4,2 V', parseFloat((await tekst('#batteriSpænding')).replace(',', '.')) < 4.2, await tekst('#batteriSpænding'));
await kør(5);
await page.waitForTimeout(2500);
await page.screenshot({ path: UD + '/b2-lampe.png' });
tjek('opgave lampe', (await fr())['b-lampe']);
r = await kør(40);
tjek('tomt og beskyttelse', r.andel === 0 && (await tekst('#batteriFase')).length > 0, JSON.stringify(r));
await page.waitForTimeout(500);
tjek('opgave tom', (await fr())['b-tom']);
tjek('tom: afbryderen er slukket igen', (await info()).afbryder);

// Hurtig opladning: varmere, og laderen når 4,2 V tidligere
await page.click('[data-batteri-fart="2"]');
await page.click('[data-batteri-tilstand="oplad"]');
let cvAndelHurtig = null;
for (let s = 0; s < 20; s += 0.5) {
  await kør(0.5);
  i = await info();
  if (i.cv && cvAndelHurtig === null) cvAndelHurtig = i.andel;
}
tjek('hurtig: konstant spænding før normal', cvAndelHurtig !== null && cvAndelHurtig < cvAndelNormal, `${cvAndelHurtig} < ${cvAndelNormal}`);
await page.waitForTimeout(500);
tjek('opgave hurtig (varme)', (await fr())['b-hurtig']);

// Snydt lader: over 4,2 V, nåle og kortslutning
const snydK = () => page.evaluate(() => { const k = document.querySelector('#batteriSnyd'); return { rolle: k.getAttribute('role'), til: k.getAttribute('aria-checked'), tekst: k.textContent.trim() }; });
tjek('"Snyd laderen" er en kontakt, der er slukket', JSON.stringify(await snydK()) === JSON.stringify({ rolle: 'switch', til: 'false', tekst: 'Snyd laderen (farligt!)' }), JSON.stringify(await snydK()));
await page.click('#batteriSnyd');
tjek('"Snyd laderen" tændes (samme navn)', (await snydK()).til === 'true' && (await snydK()).tekst === 'Snyd laderen (farligt!)');
r = await kør(40);
console.log('     snydt lader:', JSON.stringify(r));
tjek('kortslutning', r.død);
tjek('efter kortslutning: afbryderen er slukket', (await info()).afbryder);
await page.waitForTimeout(3000);
await page.screenshot({ path: UD + '/b3-kortslutning.png' });
tjek('opgave overlad', (await fr())['b-overlad']);
// "Start forfra" nederst i opgaverne: to tryk nulstiller kun Batteriets opgaver
await page.evaluate(() => { document.querySelector('[data-lag="batteri-opgaver"]').open = true; });
tjek('"Start forfra" står nederst i opgaverne', await page.isVisible('#batteriOpgaver li.forfra button'));
await page.click('#batteriOpgaver li.forfra button');
tjek('"Start forfra" spørger først', (await page.textContent('#batteriOpgaver li.forfra button')).includes('Sikker'));
await page.click('#batteriOpgaver li.forfra button');
await page.waitForTimeout(300);
tjek('"Start forfra" nulstiller Batteriets opgaver', Object.keys(await fr()).filter((id) => id.startsWith('b-')).length === 0 && /^0 af 6/.test(await page.textContent('#batteriOpgaveTal')), await page.textContent('#batteriOpgaveTal'));
await page.click('#batteriNyt');

await page.click('#batteriHjælp');
await page.waitForTimeout(400);
tjek('hjælp', await page.isVisible('#hjælpBatteri'));
// Hjælpen siger kun, hvordan man styrer (PR 3): Forklaringerne står i "Vil du vide mere?" og kortene
tjek('hjælp: styringen og "Tag turen igen", forklaringerne er flyttet til panelet', (await tekst('#hjælpBatteri')).includes('Hvad skal batteriet?') && (await tekst('#hjælpBatteri')).includes('Tag turen igen')
  && !(await tekst('#hjælpBatteri')).includes('LiPo eller Li-ion?') && (await tekst('#batteri .højre-panel')).includes('LiPo eller Li-ion?') && (await tekst('#batteri .højre-panel')).includes('I ledningen:'));
// Den første side lukkes, før den næste åbnes. Ellers tegner to batterier samtidig, og på en travl maskine tog det
// over 30 sekunder at indlæse den nye side (TimeoutError i page.goto).
await page.context().close();

// "Vis mig" i et nyt vindue (uden klarede opgaver): slowmotion, to ioner, og ingen opgave klares
{
  const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await s.addInitScript(() => localStorage.setItem('atomlabGuide', JSON.stringify({ batteri: 1 })));
  // Vent på, at skærmen er klar, og ikke på sidens load-hændelse (som har en fast grænse på 30 sekunder)
  await s.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
  await s.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
  tjek('ingen guide anden gang', !(await s.evaluate(() => document.querySelector('.guide-boble:not(.skjult)'))));
  tjek('grafitten er lag af sekskanter, og metaloxidet er en krystal', await s.evaluate(() => {
    let kugler = 0;
    window.atomlabTest.batteri.gitter().forEach((n) => { kugler += n; });
    return kugler > 500;
  }));
  const før = await s.evaluate(() => atomlabTest.batteri.info().andel);
  await s.click('#batteriVisMig');
  tjek('"Vis mig" kører', await s.evaluate(() => atomlabTest.batteri.demo()));
  const r = await s.evaluate(() => { const t = atomlabTest.batteri; for (let i = 0; i < 80 && t.demo(); i++) t.kør(0.5); return { demo: t.demo(), ...t.info() }; });
  tjek('"Vis mig" slutter efter to ioner', !r.demo && Math.abs(r.andel - før - 2 / 24) < 0.001, JSON.stringify(r));
  tjek('"Vis mig" klarer ingen opgaver', Object.keys(await s.evaluate(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {})).length === 0);
  tjek('bagefter hviler batteriet', r.afbryder && !r.lader);
  await s.screenshot({ path: UD + '/b4-vis-mig.png' });
  await s.context().close();
}

// Spændingsfaldet (SF1): et lille fald med det samme og et langsomt fald, der kryber op igen efter Pause, og grafen i
// "Næste skridt", der kun står fremme under afladningen og lige efter. Tryk, spoling og aflæsning sker i én evaluate.
{
  const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await s.addInitScript(() => localStorage.setItem('atomlabGuide', JSON.stringify({ batteri: 1 })));
  await s.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
  await s.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
  const trin = (fn) => s.evaluate(fn);
  // Fuldt op på Hurtig, og lad det hvile, til køen er væk
  await trin(() => { const t = atomlabTest.batteri; document.querySelector('[data-batteri-fart="2"]').click(); document.querySelector('[data-batteri-tilstand="oplad"]').click(); t.kør(1); });
  const lad = await trin(() => { const i = atomlabTest.batteri.info(); return { u: i.spænding, hvile: i.hvile, kø: i.kø, cv: i.cv }; });
  tjek('oplad: spændingen er over hvilespændingen', !lad.cv && lad.u - lad.hvile > 0.15 && lad.kø < 0, JSON.stringify(lad));
  await trin(() => { const t = atomlabTest.batteri; t.kør(30); document.querySelector('[data-batteri-tilstand="pause"]').click(); t.kør(30); });
  tjek('hvile: ingen graf fremme', await trin(() => !atomlabTest.batteri.info().grafVist && document.getElementById('batteriGraf').classList.contains('væk')));
  const opg = () => s.evaluate(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {});
  tjek('b-sag: opladning og Pause alene løser den ikke', !(await opg())['b-sag']);
  tjek('tonen fra SF2 er væk (ingen flade med farver pr. hjørne)', (await trin(() => atomlabTest.batteri.farveflader())) === 0 && !('tone' in (await trin(() => atomlabTest.batteri.info()))));
  // Aflad på Hurtig i 4 s, og tryk Pause
  const p = await trin(() => {
    const t = atomlabTest.batteri, fald = () => { const i = t.info(); return i.hvile - i.spænding; };
    document.querySelector('[data-batteri-tilstand="aflad"]').click();
    t.kør(4);
    const før = t.info();
    document.querySelector('[data-batteri-tilstand="pause"]').click();
    const straks = t.info();
    t.kør(0.2);
    const lige = t.info();
    const vist = t.info().grafVist && !document.getElementById('batteriGraf').classList.contains('væk');
    t.kør(5);
    const efter5 = t.info();
    t.kør(25);
    return { før: før.spænding, straks: straks.spænding, lige: lige.spænding, efter5: efter5.spænding, fald30: fald(), faldFør: før.hvile - før.spænding, vist, væk: !t.info().grafVist, graf: før.graf,
      tæthedFør: før.tæthed, skiltFør: før.skilt, stregFør: før.kantStreg, pladsFør: før.plads, tæthed30: t.info().tæthed, skilt30: t.info().skilt, streg30: t.info().kantStreg };
  });
  tjek('hurtig: faldet er mellem 0,25 og 0,45 V efter 4 s', p.faldFør > 0.25 && p.faldFør < 0.45, JSON.stringify(p));
  tjek('pause: spændingen springer mindst 0,1 V op med det samme', p.straks - p.før >= 0.1, JSON.stringify(p));
  tjek('pause: spændingen kryber videre op i de næste 5 s', p.efter5 - p.lige > 0.03, JSON.stringify(p));
  tjek('pause: efter 30 s er den inden for 0,01 V af hvilespændingen', Math.abs(p.fald30) < 0.01, JSON.stringify(p));
  tjek('grafen står fremme, mens spændingen kryber op, og trækker sig væk bagefter', p.vist && p.væk, JSON.stringify(p));
  // "Forsiden" forstod ingen (jeres pc-prøve 4. december 2026): kanten er tegnet med en streg, og "Plads længere inde" står over de bageste pladser
  tjek('skiltet "Kø ved kanten", stregen ved kanten og "Plads længere inde": fremme efter 4 s på Hurtig og væk efter 30 s Pause',
    p.tæthedFør > 0.4 && p.skiltFør && p.stregFør && p.pladsFør && p.tæthed30 < 0.05 && !p.skilt30 && !p.streg30, JSON.stringify(p));
  tjek('b-sag: 4 s afladning er for kort', !(await opg())['b-sag']);
  // Lad op igen, hvil, og aflad på Normal: først ca. 0,1 V under, efter 10 s mere end 0,15 V under
  const n = await trin(() => {
    const t = atomlabTest.batteri, fald = () => { const i = t.info(); return i.hvile - i.spænding; };
    document.querySelector('[data-batteri-tilstand="oplad"]').click();
    t.kør(30);
    document.querySelector('[data-batteri-tilstand="pause"]').click();
    t.kør(30);
    document.querySelector('[data-batteri-fart="1"]').click();
    document.querySelector('[data-batteri-tilstand="aflad"]').click();
    t.kør(0.1);
    const først = fald();
    t.kør(10);
    return { først, efter10: fald(), andel: t.info().andel, graf: t.info().graf, vist: t.info().grafVist, procent: document.getElementById('batteriProcent').textContent, faldTekst: document.getElementById('batteriGrafFald').textContent };
  });
  tjek('normal: lige efter skiftet ca. 0,1 V under hvilespændingen', n.først > 0.05 && n.først < 0.15, JSON.stringify(n));
  tjek('normal: efter 10 s mere end 0,15 V under', n.efter10 > 0.15, JSON.stringify(n));
  tjek('grafen har punkter og står fremme under afladningen', n.graf > 25 && n.vist && /^Faldet: 0,\d\d V$/.test(n.faldTekst), JSON.stringify(n));
  tjek('ladebjælken viser procenten', new RegExp(`^${Math.round(n.andel * 100)} % opladet$`).test(n.procent), JSON.stringify(n));
  await s.waitForTimeout(600);
  await s.screenshot({ path: UD + '/b5-spaendingsfald.png' });
  // Pillen ved grafen åbner kortet, og det gamle kort om kulde er væk fra panelet (det står nu i kortets "Vil du vide mere?")
  await s.click('#batteriSagHvorfor');
  const k = await trin(() => ({ titel: document.querySelector('#hvorforKort:not(.skjult) .hk-titel')?.textContent, nørd: document.querySelector('#hvorforKort .hk-mere p').textContent,
    kulde: Boolean(document.querySelector('[data-lag="batteri-kulde"]')), bokse: document.querySelectorAll('#batteri .højre-panel details.forklaring-boks').length }));
  tjek('pillen ved grafen åbner kortet "Hvorfor falder spændingen, når batteriet arbejder?"', k.titel === 'Hvorfor falder spændingen, når batteriet arbejder?', JSON.stringify(k));
  tjek('kuldekortet er lagt ind i det nye kort (ikke i panelet)', !k.kulde && k.bokse === 2 && /kulde/.test(k.nørd) && /frostkoldt/.test(k.nørd), JSON.stringify(k));
  await s.screenshot({ path: UD + '/b6-kortet.png' });
  // Mens kortet er åbent, bliver grafen stående, selvom køen er væk
  const åben = await trin(() => { const t = atomlabTest.batteri; document.querySelector('[data-batteri-tilstand="pause"]').click(); t.kør(40); return t.info().grafVist; });
  await s.keyboard.press('Escape');
  const lukket = await trin(() => { atomlabTest.batteri.kør(0.3); return atomlabTest.batteri.info().grafVist; });
  tjek('grafen bliver stående, mens kortet er åbent, og går væk, når det lukkes', åben && !lukket, `${åben} ${lukket}`);
  // 10 s afladning på Normal og så Pause (ovenfor) løser b-sag
  tjek('b-sag: afladning på mindst 1 A i 5 s og så Pause løser den', (await opg())['b-sag'], JSON.stringify(await opg()));
  // Telefon på langs: højre panel (hentet med fanen) ruller, og bjælken med procenten må ikke klemmes sammen
  await s.setViewportSize({ width: 892, height: 412 });
  await s.waitForTimeout(400);
  // (Højre panel er foldet første gang på telefon på langs, PR 3. Fanen "‹" henter det)
  if (await s.evaluate(() => document.getElementById('batteri').classList.contains('skjul-højre'))) await s.click('#batteriVindue .panel-fane.højre');
  await s.waitForTimeout(300);
  const bjælke = await s.evaluate(() => document.getElementById('batteriLadning').getBoundingClientRect().height);
  tjek('telefon på langs: ladebjælken er ikke klemt sammen', bjælke >= 18, bjælke);
  await s.context().close();
}

// Køen i 3D og beskyttelsen under belastning (PR 1 af turen, docs/plan-batteri-tur.md afsnit 4, 6 og 7).
// Søjle 0 er kanten ved elektrolytten. Tryk, spoling og aflæsning sker i én evaluate.
{
  const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await s.addInitScript(() => localStorage.setItem('atomlabGuide', JSON.stringify({ batteri: 1 })));
  await s.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
  await s.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
  const q = await s.evaluate(() => {
    const t = atomlabTest.batteri, k = (x) => document.querySelector(x).click();
    const snit = (l) => (l[1] + l[2] + l[3]) / 3;
    const jævn = (l) => Math.max(...l) - Math.min(...l) <= 1;
    // Op til 75 % på Hurtig, og hvil, til køen er væk
    k('[data-batteri-fart="2"]'); k('[data-batteri-tilstand="oplad"]');
    for (let i = 0; i < 300 && t.info().andel < 0.75; i++) t.kør(0.1);
    k('[data-batteri-tilstand="pause"]'); t.kør(30);
    const ro = t.info().søjler;
    k('[data-batteri-tilstand="aflad"]'); t.kør(4);
    const kø4 = t.info().søjler;
    k('[data-batteri-tilstand="pause"]');
    let tilbage = null, glidSet = 0;
    for (let i = 1; i <= 150 && tilbage === null; i++) {
      t.kør(0.1);
      glidSet = Math.max(glidSet, t.info().glider);
      const l = t.info().søjler.katode;
      if (l[0] - snit(l) <= 1) tilbage = i / 10;
    }
    t.kør(30);
    const ro2 = t.info().søjler;
    return { ro, kø4, tilbage, glidSet, ro2, jævnRo: jævn(ro.anode) && jævn(ro.katode), jævnRo2: jævn(ro2.anode) && jævn(ro2.katode),
      forKat: kø4.katode[0] - snit(kø4.katode), forAn: kø4.anode[0] };
  });
  tjek('kø: i ro er søjlerne jævne (højst én i forskel)', q.jævnRo && q.jævnRo2, JSON.stringify(q));
  tjek('kø: efter 4 s på Hurtig fra 75 % har metaloxidets kant mindst to ioner mere end de andre søjler', q.forKat >= 2, JSON.stringify(q));
  tjek('kø: og grafittens kant har højst én', q.forAn <= 1, JSON.stringify(q));
  tjek('kø: efter "Pause" glider ionerne ind, og kanten er tilbage på højst én over inden for 15 s', q.tilbage !== null && q.tilbage <= 15 && q.glidSet >= 1, JSON.stringify(q));
  // Fuldt op, hvil, og aflad på Hurtig, til beskyttelsen slår fra
  const t3 = await s.evaluate(() => {
    const t = atomlabTest.batteri, k = (x) => document.querySelector(x).click();
    k('[data-batteri-tilstand="oplad"]'); t.kør(40); k('[data-batteri-tilstand="pause"]'); t.kør(30);
    k('[data-batteri-tilstand="aflad"]');
    for (let i = 0; i < 400 && t.info().tilstand === 'aflad'; i++) t.kør(0.1);
    const stop = t.info();
    t.kør(20);
    const hvil = t.info();
    k('[data-batteri-fart="0.5"]'); k('[data-batteri-tilstand="aflad"]');
    for (let i = 0; i < 400 && t.info().tilstand === 'aflad'; i++) t.kør(0.1);
    t.kør(3); // de sidste ioner lander
    const langsom = t.info();
    return { stopAndel: stop.andel, stopTilstand: stop.tilstand, hvilU: hvil.spænding, hvilAndel: hvil.andel, langsomAndel: langsom.andel,
      opgave: (JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {})['b-tom'] };
  });
  tjek('SF3: beskyttelsen slår fra før 0 % på Hurtig (ved 3,0 V under belastning)', t3.stopTilstand === 'pause' && t3.stopAndel > 0 && t3.opgave, JSON.stringify(t3));
  tjek('SF3: efter 20 s hvil er spændingen over 3,2 V', t3.hvilU > 3.2, JSON.stringify(t3));
  tjek('SF3: på Langsom kan batteriet give mindst én ion mere', t3.langsomAndel <= t3.hvilAndel - 1 / 24 + 1e-9, JSON.stringify(t3));
  await s.context().close();
}

// Mindre på skærmen i laboratoriet (PR 3, docs/plan-batteri-tur.md afsnit 5)
{
  const s = await (await b.newContext({ viewport: { width: 1920, height: 940 } })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await s.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
  await s.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
  await s.waitForTimeout(300);
  const v = await s.evaluate(() => {
    const knapper = [...document.querySelectorAll('#batteri .venstre-panel :is(button, summary)')].filter((e) => e.offsetWidth);
    const tilstand = [...document.querySelectorAll('[data-batteri-tilstand]')];
    return { antal: knapper.length, mindst: Math.min(...knapper.map((e) => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))),
      navne: tilstand.map((e) => e.textContent.trim()), ikoner: tilstand.every((e) => e.querySelector('svg')),
      emoji: /\p{Extended_Pictographic}/u.test(tilstand.map((e) => e.textContent).join('')),
      farver: [...document.querySelectorAll('#batteri .batteri-farver li')].map((e) => e.textContent) };
  });
  tjek('venstre panel: "Oplad", "Tænd lampen" og "Sluk" med tegnede ikoner, ingen emoji, og alt er mindst 44 px', v.navne.join() === 'Oplad,Tænd lampen,Sluk' && v.ikoner && !v.emoji && v.mindst >= 44 && v.antal === 9, JSON.stringify(v));
  tjek('farvefeltet har kun to farver (Li⁺ og e⁻)', v.farver.length === 2 && /Li⁺/.test(v.farver[0]) && /e⁻/.test(v.farver[1]), JSON.stringify(v.farver));
  const h = await s.evaluate(() => {
    const t = atomlabTest.batteri, k = (x) => document.querySelector(x).click();
    const åbne = () => [...document.querySelectorAll('#batteri .højre-panel details')].filter((d) => d.open).length;
    const før = t.panel();
    k('[data-batteri-tilstand="oplad"]'); t.kør(2);
    const oplad = { ...t.panel(), åbne: åbne() };
    k('[data-batteri-tilstand="pause"]'); t.kør(4);
    const sluk = { ...t.panel(), åbne: åbne() };
    const p = document.querySelector('#batteri .højre-panel');
    return { før, oplad, sluk, spørgsmål: [...p.querySelectorAll('.liv-hvorfor button.hvorfor')].map((b) => b.textContent),
      tal: p.querySelectorAll('.batteri-tal strong').length, lag: [...p.querySelectorAll('details.lag-boks')].map((d) => d.querySelector('summary strong').textContent),
      sætninger: (p.querySelector('#batteriTekst').textContent.match(/[.!?](\s|$)/g) || []).length };
  });
  tjek('højre panel: fasen er titlen, én sætning under den og to tal', h.oplad.titel === 'Konstant strøm (1,0 A)' && /grafitten/.test(h.oplad.tekst) && h.sætninger === 1 && h.tal === 2, JSON.stringify(h));
  tjek('højre panel: to gule spørgsmål, så "Vil du vide mere?" og "Ærligt talt"', h.spørgsmål.join('|') === 'Hvorfor bliver batteriet varmt?|Hvorfor flytter både ioner og elektroner?' && h.lag.join('|') === 'Vil du vide mere?|Ærligt talt', JSON.stringify(h));
  tjek('forklaringen folder sig ikke ud af sig selv, når man trykker', h.oplad.åbne === 0 && h.sluk.åbne === 0, JSON.stringify(h));
  tjek('øvelse: højre panel er tonet, mens ionerne flytter sig, og helt frem igen efter "Sluk"', !h.før.tonet && h.oplad.tonet && !h.sluk.tonet, JSON.stringify(h));
  await s.click('#batteri [data-hvorfor="batteriomvej"]');
  const omvej = await s.evaluate(() => ({ titel: document.querySelector('#hvorforKort:not(.skjult) .hk-titel')?.textContent, tekst: document.querySelector('#hvorforKort .hk-tekst')?.textContent }));
  tjek('spørgsmålet åbner kortet batteriomvej (teksten fra boksen og floden med broen)', omvej.titel === 'Hvorfor flytter både ioner og elektroner?' && /elektrolytten i midten lukker kun ioner/.test(omvej.tekst) && /bro/.test(omvej.tekst), JSON.stringify(omvej));
  await s.keyboard.press('Escape');
  await s.context().close();
  // Telefon på langs: højre panel er foldet første gang (FOLD_LAVT), og scenen er mindst 560 px bred
  const tlf = await (await b.newContext({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true })).newPage();
  tlf.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await tlf.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
  await tlf.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
  await tlf.waitForTimeout(500);
  const f = await tlf.evaluate(() => ({ foldet: document.getElementById('batteri').classList.contains('skjul-højre'), bredde: document.getElementById('batteriVindue').getBoundingClientRect().width }));
  tjek('telefon på langs: højre panel er foldet første gang, og scenen er mindst 560 px bred', f.foldet && f.bredde >= 560, JSON.stringify(f));
  await tlf.context().close();
}

// Mere plads på tablet og telefon (6. december 2026, fund 5 i docs/plan-batteri-tur.md afsnit 1b): batteriet passes ind i
// hullet (pasBatteri), skiltene vokser på små skærme, og "Næste skridt" med grafen dækker ikke kassen
{
  const mål = {};
  // Kameraet er færdigt: intet fokus eller zoom, og batteriet står samme sted i fire tegnede billeder i træk. Åbningen zoomer i
  // ca. 8 billeder, så under belastning (4 billeder/s) tog den 2,4 s, og en fast pause på 1,5 s målte midt i den (2. januar 2027)
  const kameraRo = (p) => p.evaluate(async () => {
    const { verden, fokusKører } = await import('/js/scene3d.js');
    let ens = 0, før = '';
    for (const t0 = performance.now(); ens < 4 && performance.now() - t0 < 30000;) {
      await new Promise(requestAnimationFrame);
      const m = atomlabTest.batteri.plads(), nu = JSON.stringify([m.kasse, m.hul, m.skrift]);
      ens = !fokusKører() && verden.målAfstand == null && nu === før ? ens + 1 : 0;
      før = nu;
    }
    if (ens < 4) console.error('kameraet blev ikke færdigt', før);
  });
  for (const [navn, w, h] of [['pc', 1280, 800], ['tablet-langs', 1024, 768], ['tablet-hoejkant', 768, 1024], ['tlf-langs', 844, 390], ['tlf-hoejkant', 390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: navn !== 'pc', isMobile: navn !== 'pc' })).newPage();
    p.on('pageerror', (e) => fejl.push(`${navn} pageerror: ${e.message}`));
    await p.goto(`${ADRESSE}/?test#batteri`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 120000, polling: 250 });
    await kameraRo(p); // (kameraet zoomer på plads)
    const hvile = await p.evaluate(() => atomlabTest.batteri.plads());
    // Ladet op, og så lampen på Hurtig, til grafen står i "Næste skridt"
    await p.click('#batteri [data-batteri-tilstand="oplad"]');
    await p.evaluate(() => atomlabTest.batteri.kør(40));
    await p.click('#batteri [data-batteri-fart="2"]');
    await p.click('#batteri [data-batteri-tilstand="aflad"]');
    await p.evaluate(() => atomlabTest.batteri.kør(3));
    await kameraRo(p);
    const aflad = await p.evaluate(() => ({ ...atomlabTest.batteri.plads(), graf: atomlabTest.batteri.info().grafVist, visMig: !document.getElementById('batteriVisMig').hidden && document.getElementById('batteriVisMig').offsetParent !== null, farver: document.querySelector('.batteri-farver').getBoundingClientRect().top }));
    const inde = (m) => m.kasse[0] >= m.hul[0] - 1 && m.kasse[2] <= m.hul[2] + 1 && m.ledningTop >= m.hul[1] - 1 && m.kasse[3] <= m.hul[3] + 1;
    mål[navn] = { hvile, aflad, inde: inde(hvile) && inde(aflad) };
    if (navn === 'tablet-langs') {
      // Knapperne står i en bjælke under scenen, og fanen folder bjælken væk (scenen bliver højere)
      mål.bjælke = await p.evaluate(() => ({ under: document.querySelector('#batteri .batteri-styr').getBoundingClientRect().top >= document.getElementById('batteriVindue').getBoundingClientRect().bottom - 1, før: document.getElementById('batteriVindue').getBoundingClientRect().height }));
      await p.click('#batteri .panel-fane.venstre');
      await p.waitForTimeout(800);
      mål.bjælke.efter = await p.evaluate(() => ({ væk: !document.querySelector('#batteri .batteri-styr').offsetParent, højde: document.getElementById('batteriVindue').getBoundingClientRect().height }));
      await p.click('#batteri .panel-fane.venstre');
      // Tabletten drejes: batteriet passes ind i det nye hul
      await p.setViewportSize({ width: 768, height: 1024 });
      await kameraRo(p);
      mål.drejet = await p.evaluate(() => atomlabTest.batteri.plads());
    }
    await p.context().close();
  }
  const alle = Object.entries(mål).filter(([, m]) => m.hvile);
  tjek('plads: tablet på langs: batteriet er mindst 440 px bredt (før ca. 363)', mål['tablet-langs'].hvile.bredde >= 440, JSON.stringify(mål['tablet-langs'].hvile));
  tjek('plads: skiltene i scenen er mindst 12,5 px høje i alle størrelser', alle.every(([, m]) => m.hvile.skrift >= 12.5 && m.aflad.skrift >= 12.5), alle.map(([n, m]) => `${n} ${m.hvile.skrift}/${m.aflad.skrift}`).join(', '));
  tjek('plads: hele batteriet med ledningen står inden for scenen i alle størrelser', alle.every(([, m]) => m.inde), alle.filter(([, m]) => !m.inde).map(([n, m]) => `${n} ${JSON.stringify(m.hvile)}`).join(' '));
  tjek('plads: "Næste skridt" med grafen dækker ikke batteriets kasse i nogen størrelse', alle.every(([, m]) => m.aflad.graf && m.aflad.missionDækker === 0), alle.map(([n, m]) => `${n} ${m.aflad.graf} ${m.aflad.missionDækker} ${m.aflad.mission} ${m.aflad.kasse}`).join(', '));
  tjek('plads: telefon på højkant (390×844): "Næste skridt" dækker hverken ledningen eller pæren', mål['tlf-hoejkant'].aflad.graf && mål['tlf-hoejkant'].aflad.missionDækkerAlt === 0, JSON.stringify(mål['tlf-hoejkant'].aflad));
  tjek('plads: telefon på højkant (390×844): farvernes linje står under scenen og ikke oven i skiltene', mål['tlf-hoejkant'].aflad.farver >= mål['tlf-hoejkant'].aflad.hul[3] - 5, JSON.stringify([mål['tlf-hoejkant'].aflad.farver, mål['tlf-hoejkant'].aflad.hul]));
  // Turen på pc: Boksen vokser op over scenen, når Så kommer. Kameraet følger med, så "Metaloxid +" under batteriet ikke bliver dækket
  {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    p.on('pageerror', (e) => fejl.push('turens boks: ' + e.message));
    await p.goto(`${ADRESSE}/?test&forloeb=batteri#batteri`);
    await p.waitForSelector('.forløb-linje .fl-næste');
    const se = () => p.evaluate(() => ({ boks: document.querySelector('.forløb-linje').getBoundingClientRect().top, hul: atomlabTest.batteri.plads().hul[3], bund: atomlabTest.batteri.plads().kasse[3] }));
    const rum = [];
    for (let trin = 0; trin < 2; trin++) {
      await p.evaluate(() => document.querySelector('.forløb-linje .fl-næste').click()); // ("Næste ›" viser handlingen)
      for (let i = 0; i < 30 && !(await p.evaluate(() => document.querySelector('.forløb-linje').dataset.fase === 'så')); i++) { await p.evaluate(() => atomlabTest.batteri.kør(1)); await p.waitForTimeout(150); }
      await kameraRo(p);
      rum.push(await se());
      await p.evaluate(() => document.querySelector('.forløb-linje .fl-næste').click());
      await p.waitForTimeout(800);
    }
    tjek('turen på pc: når boksen vokser i trin 1 og 2, passes batteriet ind over den med plads til skiltene', rum.every((m) => m.hul <= m.boks && m.bund <= m.boks - 45), JSON.stringify(rum));
    await p.context().close();
  }
  tjek('plads: "Vis mig" står ikke, mens grafen står', alle.every(([, m]) => !m.aflad.visMig), alle.map(([n, m]) => `${n} ${m.aflad.visMig}`).join(', '));
  tjek('plads: tablet på langs: knapperne står i en bjælke under scenen, og fanen folder den væk', mål.bjælke.under && mål.bjælke.efter.væk && mål.bjælke.efter.højde > mål.bjælke.før + 80, JSON.stringify(mål.bjælke));
  const d = mål.drejet;
  tjek('plads: tabletten drejet: batteriet passes ind i den nye scene', d.kasse[0] >= d.hul[0] - 1 && d.kasse[2] <= d.hul[2] + 1 && d.bredde >= 500, JSON.stringify(d));
}

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
