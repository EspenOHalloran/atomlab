// Stjerneovnen: protoner, for koldt, fusion, energi, opgaver kun ved egne skud og hjælpen
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('stjerneovn');
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await page.goto(`${ADRESSE}/?test`);
// Rejsen ind i Solen og guiden afprøves i stjerneovn-mus og guide. Her springes de over.
await page.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ fusion: 1, 'fusion-rejse': 1 })));
await page.reload();
await page.waitForTimeout(600);
await page.evaluate(() => { location.hash = '#fusion'; }); // delen står ikke forrest i ringen
const T = (f) => page.evaluate(f);
// Vent, til ovnen er fyldt, og kameraet har zoomet på plads (til billedet)
await page.waitForFunction(() => window.atomlabTest?.fusion.partikler().length >= 38, null, { timeout: 20000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: UD + '/f1-ovn.png' });
// Ovnen starter med 40 protoner. To af dem kan nå at smelte sammen af sig selv, så vi tæller kernepartikler (nukleoner).
const nukleoner = await T(() => atomlabTest.fusion.partikler().reduce((sum, p) => sum + { p: 1, d: 2, he3: 3, he4: 4 }[p.type], 0));
tjek('40 protoner fra start (40 kernepartikler)', nukleoner === 40, nukleoner);
// Wow W3: Den første fusion, man selv (eller "Vis mig") laver af en slags, bliver et øjeblik i slowmotion, og det står ærligt i billedet
const øj = await page.evaluate(() => {
  const f = atomlabTest.fusion;
  const pille = () => document.getElementById('fusLangsom').classList.contains('vist');
  f.visMig();
  let ø = null;
  // Et øjeblik, der lige er startet (t under 0,1 s): En proton kan have smeltet sammen af sig selv i de rigtige billeder før
  // dette kald, og så var dens øjeblik allerede 1,8 s gammelt og slut lige efter (4. december 2026 under belastning).
  // "Vis mig" er den første, man selv laver, så den starter et nyt øjeblik.
  for (let i = 0; i < 800 && !(ø?.slags && ø.t < 0.1); i++) { f.spolAlt(0.02); ø = f.øjeblik(); }
  f.spolAlt(0.3);
  const midt = f.øjeblik();
  const midtPille = pille();
  f.spolAlt(2.5);
  return { ø, midt, midtPille, slut: f.øjeblik(), slutPille: pille() };
});
tjek('W3: øjeblikket starter ved den første fusion', øj.ø?.slags === 'd', JSON.stringify(øj));
tjek('W3: tiden er sat ned, og pillen siger det', øj.midt?.faktor < 0.2 && øj.midtPille, JSON.stringify(øj.midt));
tjek('W3: øjeblikket slutter, og tiden går igen', øj.slut === null && !øj.slutPille, JSON.stringify(øj));
// Plasmaet (js/plasma.js) og lampen ved glimtene (22. december 2026)
const pl = await page.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const f = atomlabTest.fusion;
  const lamper = () => { let n = 0; verden.scene.traverseVisible((o) => { if (o.isPointLight) n++; }); return n; };
  const shadere = () => verden.renderer.info.programs.length;
  // Ro: Protonerne smelter også sammen af sig selv, og så løber der en ring i op til 2,6 s (5 af 60 målinger ramte en,
  // 24. december 2026). Derfor spoles der, til den sidste fusion er 3 s siden, og så skal lampe og ringe være slukket.
  for (let stille = 0, sidst = f.energi(), i = 0; stille < 3 && i < 2400; i++) {
    f.spolAlt(0.05);
    stille = f.energi() === sidst ? stille + 0.05 : 0;
    sidst = f.energi();
  }
  const ro = { lamper: lamper(), styrke: f.lampe().styrke, ringe: f.plasma().ringe };
  const farve = (T) => { f.temperatur(T); return f.plasma().traad; };
  const kold = farve(1), sol = farve(15), varm = farve(120);
  f.temperatur(15);
  // Trådene følger ovnens tid. Smelter to kerner selv sammen til noget nyt lige i målingen, går tiden næsten i stå i et øjeblik
  // (W3), og trådene med (0,17 i stedet for 1,0: 1 af 250 målinger, 25. december 2026). Så måles der i et sekund uden fusion.
  let t0, t1, om = -1;
  do {
    om++;
    const e0 = f.energi(), iØjeblik = Boolean(f.øjeblik());
    t0 = f.plasma().tid;
    f.spolAlt(1);
    t1 = f.plasma().tid;
    if (!iØjeblik && f.energi() === e0) break;
  } while (om < 40);
  document.querySelector('#fusTid [data-tid="pause"]').click();
  f.spolAlt(1);
  const t2 = f.plasma().tid;
  document.querySelector('#fusTid [data-tid="spil"]').click();
  // En fusion: lampen tænder ved den og går ud igen, og en ring løber gennem plasmaet. Ingen ny lampe og ingen ny shader.
  const før = shadere(), e = f.energi();
  f.visMig();
  for (let i = 0; i < 1200 && f.energi() === e; i++) f.spolAlt(0.02);
  f.spolAlt(0.05);
  const glimt = { lamper: lamper(), styrke: f.lampe().styrke, ringe: f.plasma().ringe, vist: f.plasma().vist };
  verden.renderer.render(verden.scene, verden.kamera);
  const nye = shadere() - før;
  return { ro, kold, sol, varm, gik: t1 - t0, om, stod: t2 - t1, glimt, nye };
});
const hvid = ([r, , b]) => b / r; // blåt delt med rødt: 0 er rødt, 1 er hvidt
tjek('plasma: rødt, når det er koldt, og mod hvidt, når det er varmt', hvid(pl.kold) < hvid(pl.sol) && hvid(pl.sol) < 0.1 && hvid(pl.varm) > 0.2 && pl.varm[1] > 2 * pl.sol[1], JSON.stringify(pl));
tjek('plasma: trådene bevæger sig og står stille på pause', pl.gik > 0.3 && pl.stod === 0, JSON.stringify(pl));
tjek('glimt: lampen findes fra start og er slukket', pl.ro.lamper === 1 && pl.ro.styrke === 0 && pl.ro.ringe === 0, JSON.stringify(pl.ro));
tjek('glimt: en fusion tænder lampen og sender en ring gennem plasmaet, uden nye lamper og shadere', pl.glimt.lamper === 1 && pl.glimt.styrke > 20 && pl.glimt.ringe >= 1 && pl.glimt.vist && pl.nye === 0, JSON.stringify(pl));
await page.click('#fusRyd'); // forfra, så resten af testen starter med 40 protoner
// For koldt: skyd proton mod proton ved 3 mio. grader
await T(() => atomlabTest.fusion.temperatur(3));
await page.click('#fusTid [data-tid="hurtig"]');
// Spol frem i stedet for at vente (testbrowseren tegner kun få billeder i sekundet)
const koldtLøst = () => Boolean(JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver?.['f-koldt']);
// Et nyt par hver gang. Det fejlede én gang under belastning (7. november 2026), men 300 af 300 skud løste opgaven
// alene (8. november 2026). Derfor skriver testen, hvad der skete med skuddene, hvis det sker igen.
const skudLog = [];
for (let forsøg = 0; forsøg < 4; forsøg++) {
  const par = await page.evaluate((i) => { const ps = atomlabTest.fusion.partikler().filter((p) => p.type === 'p'); atomlabTest.fusion.skyd(ps[2 * i].id, ps[2 * i + 1].id); return [ps[2 * i].id, ps[2 * i + 1].id]; }, forsøg);
  const løst = await page.evaluate(`(() => { const løst = ${koldtLøst}; for (let i = 0; i < 100 && !løst(); i++) atomlabTest.fusion.spolAlt(0.25); return løst(); })()`);
  if (løst) break;
  skudLog.push(await page.evaluate(([a, b]) => { const p = atomlabTest.fusion.partikler().find((x) => x.id === a); return { a, b, findes: Boolean(p), type: p?.type, tættest: p && Math.round(p.tættest * 100) / 100, temperatur: document.getElementById('fusTempSkyder').value, undertekst: [...document.querySelectorAll('#beskeder .undertekst')].map((e) => e.textContent).join(' | ') }; }, par));
}
await page.screenshot({ path: UD + '/f1b-koldt.png' });
await page.click('#fusTid [data-tid="spil"]');
let fr = await T(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}'));
tjek('opgave: for koldt', fr.opgaver?.['f-koldt'], JSON.stringify({ fr, skud: skudLog }));
// Varmt og hurtigt: lad reaktionerne ske af sig selv
await T(() => atomlabTest.fusion.temperatur(110));
await page.click('#fusTid [data-tid="hurtig"]');
// Før ventede testen 45 sekunder. Ved 4 billeder i sekundet svarede det til ca. 9 sekunder i ovnen.
await T(() => atomlabTest.fusion.spolAlt(15));
await page.waitForTimeout(500);
await page.screenshot({ path: UD + '/f2-varm.png' });
const energi = await T(() => atomlabTest.fusion.energi());
const typer = await T(() => { const t = {}; for (const p of atomlabTest.fusion.partikler()) t[p.type] = (t[p.type] || 0) + 1; return t; });
console.log('     energi', energi, 'kerner', JSON.stringify(typer));
tjek('der er sket fusion', energi > 0);
tjek('tempo: ⏩ er valgt (3)', await page.evaluate(() => document.querySelector('#fusTid [data-tid="hurtig"]').classList.contains('valgt') && atomlabTest.fusion.tempo() === 3));
tjek('panelet viser energi', (await page.textContent('#fusEnergi')) !== '0 MeV', await page.textContent('#fusEnergi'));
fr = await T(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}'));
tjek('tilfældige reaktioner løser ikke opgaven', !fr.opgaver?.['f-d']);
// Skyd selv protoner sammen, til der kommer deuterium
let skud = 0;
const udfald = {};
for (let forsøg = 0; forsøg < 20; forsøg++) {
  await T(() => { const ps = atomlabTest.fusion.partikler().filter((p) => p.type === 'p' && !p.kastet); if (ps.length > 1) atomlabTest.fusion.skyd(ps[0].id, ps[1].id); });
  skud++;
  await T(() => atomlabTest.fusion.spolAlt(1));
  await page.waitForTimeout(200);
  const u = await T(() => document.querySelector('.undertekst strong')?.textContent ?? '(ingen)');
  udfald[u] = (udfald[u] || 0) + 1;
  fr = await T(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}'));
  if (fr.opgaver?.['f-d']) break;
}
console.log('     skud:', skud, JSON.stringify(udfald));
tjek('opgave: deuterium (eget skud)', fr.opgaver?.['f-d']);
// Hjælpen
await page.click('#fusHjælp');
await page.waitForTimeout(400);
tjek('hjælp vises', await page.isVisible('#hjælpFusion'));
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
tjek('hjælp lukket med Esc', !(await page.isVisible('#hjælpFusion')));
// "Vis mig" lige efter et eget, langsomt skud: Den må ikke sigte på kernen, der stadig flyver (så stoppede den uden reaktion i ca. 2,5 % af gangene).
// 120 forsøg fanger den gamle fejl ca. 95 % af gangene.
const visMig = await page.evaluate(() => {
  const f = atomlabTest.fusion;
  let ingen = 0;
  for (let i = 0; i < 120; i++) {
    document.getElementById('fusRyd').click(); // start forfra med 40 protoner
    f.spolAlt(0.2);
    f.temperatur(1);
    const ps = f.partikler().filter((p) => p.type === 'p' && !(p.kastet > 0));
    f.skyd(ps[0].id, ps[1].id);
    f.temperatur(15);
    const før = f.energi();
    f.visMig();
    for (let t = 0; t < 30 && f.demo(); t += 0.5) f.spolAlt(0.5);
    if (f.energi() === før) ingen++;
  }
  return ingen;
});
tjek('Vis mig efter et eget skud laver en reaktion 120 af 120 gange', visMig === 0, `${visMig} uden reaktion`);

// Mere plads på tablet og telefon (6. december 2026): Ovnen passes ind i hullet (#fusionHul) uden for "Næste skridt", på
// tablet på langs står knapperne i en bjælke under scenen, og på telefon på langs er højre panel foldet første gang
{
  // Kameraet er zoomet på plads. Med en fast pause (1,5 s) var ovnen kun 326 af 341 px, når der blev tegnet få billeder
  // (under belastning, 25. december 2026). Først to billeder, for zoomet starter i det næste
  const zoomet = (p) => p.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js'), billede = () => new Promise((r) => requestAnimationFrame(r));
    await billede();
    await billede();
    for (let i = 0; i < 1000 && verden.målAfstand != null; i++) await billede();
  });
  const mål = {};
  for (const [navn, w, h] of [['tablet-langs', 1024, 768], ['tablet-hoejkant', 768, 1024], ['tlf-langs', 844, 390], ['tlf-hoejkant', 390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage();
    p.on('pageerror', (e) => fejl.push(`${navn} pageerror: ${e.message}`));
    await p.goto(`${ADRESSE}/?test#fusion`, { waitUntil: 'commit' });
    await p.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ fusion: 1, 'fusion-rejse': 1 })));
    await p.reload({ waitUntil: 'commit' });
    await p.waitForFunction(() => window.atomlabTest?.fusion && document.querySelector('#fusion:not(.skjult)'), null, { timeout: 120000, polling: 250 });
    await zoomet(p);
    // "Næste skridt" i sin højeste tilstand: den længste tekst med "Vis mig"
    mål[navn] = await p.evaluate(() => {
      document.getElementById('fusMissionTekst').textContent = 'Skyd en proton mod deuterium, den orange (D + p)';
      document.getElementById('fusVisMig').hidden = false;
      return { ...atomlabTest.fusion.plads(), foldet: document.getElementById('fusion').classList.contains('skjul-højre') };
    });
    if (navn === 'tablet-langs') {
      const bjælke = () => p.evaluate(() => ({ under: document.querySelector('#fusion > .venstre-panel').getBoundingClientRect().top >= document.getElementById('fusionVindue').getBoundingClientRect().bottom - 1, højde: document.getElementById('fusionVindue').getBoundingClientRect().height, væk: !document.querySelector('#fusion > .venstre-panel').offsetParent }));
      mål.bjælke = { før: await bjælke() };
      // Grafen og opgaverne folder sig ud over bjælken, højst én ad gangen
      await p.click('#fusion .graf-boks > summary');
      await p.waitForTimeout(300); // ('toggle' kommer lidt efter klikket)
      await p.click('#fusion .opgave-boks > summary');
      await p.waitForTimeout(300);
      mål.bjælke.åbne = await p.evaluate(() => [document.querySelector('#fusion .graf-boks').open, document.querySelector('#fusion .opgave-boks').open]);
      await p.click('#fusion .opgave-boks > summary');
      await p.click('#fusion .panel-fane.venstre');
      await p.waitForTimeout(800);
      mål.bjælke.efter = await bjælke();
      await p.click('#fusion .panel-fane.venstre');
      // Tabletten drejes: ovnen passes ind i det nye hul
      await p.setViewportSize({ width: 768, height: 1024 });
      await p.waitForTimeout(500); // (siden lægges om)
      await zoomet(p);
      mål.drejet = await p.evaluate(() => atomlabTest.fusion.plads());
    }
    await p.context().close();
  }
  const alle = Object.entries(mål).filter(([, m]) => m.ovn);
  tjek('plads: tablet på langs: ovnen er mindst 480 px (før 435)', mål['tablet-langs'].ovn >= 480, JSON.stringify(mål['tablet-langs']));
  tjek('plads: tablet på højkant: ovnen er mindst 520 px (før 470)', mål['tablet-hoejkant'].ovn >= 520, JSON.stringify(mål['tablet-hoejkant']));
  tjek('plads: "Næste skridt" dækker ikke kernerne i nogen størrelse (før 17-18 % på telefonen)', alle.every(([, m]) => m.kortDækker === 0), alle.map(([n, m]) => `${n} ${m.kortDækker}`).join(', '));
  tjek('plads: "+… MeV" er mindst 13 px og ovnen mindst 330 px i alle størrelser', alle.every(([, m]) => m.mev >= 13 && m.ovn >= 330), alle.map(([n, m]) => `${n} ${m.mev}/${m.ovn}`).join(', '));
  tjek('plads: telefon på langs: højre panel er foldet første gang, og scenen er mindst 560 px bred', mål['tlf-langs'].foldet && mål['tlf-langs'].scene[0] >= 560, JSON.stringify(mål['tlf-langs']));
  const bj = mål.bjælke;
  tjek('plads: tablet på langs: knapperne står i en bjælke under scenen, og fanen folder den væk', bj.før.under && bj.efter.væk && bj.efter.højde > bj.før.højde + 80, JSON.stringify(bj));
  tjek('plads: tablet på langs: grafen og opgaverne er ikke åbne på samme tid', bj.åbne[0] === false && bj.åbne[1] === true, JSON.stringify(bj.åbne));
  tjek('plads: tabletten drejet: ovnen passes ind i den nye scene', mål.drejet.ovn >= 520 && mål.drejet.kortDækker === 0, JSON.stringify(mål.drejet));
}

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
