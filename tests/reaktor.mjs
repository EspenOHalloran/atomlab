// Reaktoren: spalt uran-235, uran-238, kædereaktion, nødstop og hjælpen. Teksten "+ ca. 200 MeV", svinget ved delskift og farven på glimtene
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('reaktor');
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
page.on('dialog', (d) => d.accept());
await page.goto(`${ADRESSE}/?test`);
await page.waitForTimeout(600);
await page.evaluate(() => { location.hash = '#reaktor'; }); // delen står ikke forrest i ringen
await page.waitForTimeout(6000);
await page.screenshot({ path: UD + '/r1-uran.png' });
const forklaring = () => page.textContent('#reaktorForklaring');
const fr = () => page.evaluate(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {});
// Spalt uran-235 (prøv op til 4 gange, for 1 ud af 7 bliver bare fanget)
let spaltet = false;
for (let i = 0; i < 4 && !spaltet; i++) {
  await page.click('#reaktorIgen');
  await page.click('#reaktorSkyd');
  for (let j = 0; j < 30 && !spaltet; j++) {
    await page.waitForTimeout(1000);
    spaltet = (await forklaring()).includes('Protoner:');
    if ((await forklaring()).includes('Fanget uden at spalte')) break;
  }
}
tjek('uran-235 spaltet', spaltet, await forklaring());
// (tjekkes før lampen: Dens skud bliver bare fanget ca. 1 ud af 7 gange, og så står regnestykket der ikke)
tjek('protoner og nukleoner går op', (await forklaring()).includes('= 92') && (await forklaring()).includes('= 236'));
// Lampen (3D-reviewets nr. 6): Den findes fra start med styrken 0, tænder ved et glimt og går ud igen. Et skud giver altid et glimt.
const lampe = await page.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const r = atomlabTest.reaktor;
  const antal = () => { let n = 0; verden.scene.traverseVisible((o) => { if (o.isPointLight) n++; }); return n; };
  r.spol(3);
  document.getElementById('reaktorIgen').click();
  const før = { antal: antal(), styrke: r.lampe().styrke };
  document.getElementById('reaktorSkyd').click();
  let mest = 0;
  for (let i = 0; i < 120; i++) { r.spol(0.05); mest = Math.max(mest, r.lampe().styrke); }
  return { før, mest, efter: r.lampe().styrke, antal: antal() };
});
tjek('glimt: lampen er slukket fra start, tænder ved glimtet og går ud igen', lampe.før.antal === 1 && lampe.antal === 1 && lampe.før.styrke === 0 && lampe.mest > 15 && lampe.efter === 0, JSON.stringify(lampe));
await page.waitForTimeout(2500);
await page.screenshot({ path: UD + '/r2-spaltet.png' });
tjek('opgave spalt', (await fr())['r-spalt']);
// Uran-238
await page.click('[data-kerne-valg="u238"]');
await page.click('#reaktorSkyd');
for (let j = 0; j < 30; j++) { await page.waitForTimeout(1000); if ((await forklaring()).includes('uran-239')) break; }
tjek('uran-238 fanger neutronen', (await forklaring()).includes('plutonium-239'), await forklaring());
// Kædereaktion
await page.click('.del-knap[data-del="kæde"]');
await page.waitForTimeout(4000);
await page.click('#reaktorStart');
await page.waitForTimeout(6000);
await page.screenshot({ path: UD + '/r3-kæde.png' });
tjek('opgave start', (await fr())['r-start']);
// Kædereaktionen går tilfældigt i stå lige efter start (8 af 500 gange inden for 4 s, 8. november 2026). Så startes den
// igen, ellers er der ingen neutroner til et nødstop.
// Wow W5: neutronerne får haler, hver spaltning sender brudstykker ud, og vandet lyser blåt, når effekten stiger
const w = await page.evaluate(() => {
  const t = atomlabTest.reaktor;
  if (t.kør(0).neutroner === 0) t.start();
  let stumper = 0, maxHaler = 0, over = false;
  for (let i = 0; i < 60; i++) {
    t.kør(0.05, 0.4);
    const v = t.wow();
    stumper = Math.max(stumper, v.stumper); maxHaler = Math.max(maxHaler, v.haler);
    if (v.haler > v.pladser || v.stumper > v.maxStumper) over = true;
  }
  return { ...t.wow(), stumper, maxHaler, over, effekt: t.kør(0).effekt };
});
console.log('     wow:', JSON.stringify(w));
tjek('neutronerne har haler', w.maxHaler > 0);
tjek('brudstykker ved spaltning', w.stumper > 0);
tjek('vandet lyser blåt, når effekten er oppe', w.effekt < 1 || w.blå > 0.1, JSON.stringify(w));
tjek('det blå lys ved de spaltede kerner', w.blåKerne > 0);
tjek('halerne løber ikke over', !w.over);
const r = await page.evaluate(() => { const t = atomlabTest.reaktor; if (t.kør(0).neutroner === 0) t.start(); return t.kør(40, 0); });
console.log('     stave 0 % i 40 s:', JSON.stringify(r));
tjek('nødstop ved stave helt oppe', r.nødstop);
await page.waitForTimeout(1500);
tjek('opgave nødstop', (await fr())['r-nødstop']);
await page.screenshot({ path: UD + '/r4-nødstop.png' });
await page.click('#reaktorHjælp');
await page.waitForTimeout(400);
tjek('hjælp vises', await page.isVisible('#hjælpReaktor'));
await page.keyboard.press('Escape');
// "Vis mig" i kædereaktionen: Den første neutron skal altid spalte (før blev den slugt af vandet i ca. 1,5 % af gangene).
// 200 forsøg fanger den gamle fejl ca. 95 % af gangene.
const døde = await page.evaluate(() => {
  const t = atomlabTest.reaktor;
  t.tilstand('kæde');
  let antal = 0;
  for (let i = 0; i < 200; i++) {
    t.nulstil(); t.spol(0.5);
    t.visMig();
    for (let tid = 0; tid < 4; tid += 0.05) { t.spol(0.05); if (!t.visning().kæde) break; }
    const v = t.visning();
    if (!(v.kæde && v.kæde.length >= 2)) antal++;
    t.spol(10);
  }
  return antal;
});
tjek('Vis mig: kædereaktionen kommer i gang 200 af 200 gange', døde === 0, `${døde} døde ud`);
// "Vis mig" hele vejen: Den må ikke dø ud, og bagefter (stavene på 50 %) skal reaktoren som regel køre videre.
// Med kun to sikre generationer gik den i stå bagefter i ca. 15 % af gangene (150 forsøg), med tre i ca. 1 %.
const t0 = Date.now();
const efterVis = await page.evaluate(() => {
  const t = atomlabTest.reaktor;
  const tekst = (s) => document.querySelector(s)?.textContent ?? '';
  let døde = 0, iStå = 0;
  for (let i = 0; i < 100; i++) {
    t.nulstil(); t.spol(0.5); t.visMig();
    for (let tid = 0; tid < 14 && t.visning().kæde; tid += 0.05) t.spol(0.05);
    if (tekst('#reaktorVindue .undertekst, #beskeder .undertekst').includes('døde')) døde++;
    for (let tid = 0; tid < 15; tid += 0.05) t.spol(0.05);
    if (/Slukket|Nødstop/.test(tekst('#reaktorEffektTekst'))) iStå++;
  }
  return { døde, iStå };
});
console.log('      Vis mig hele vejen:', JSON.stringify(efterVis), Math.round((Date.now() - t0) / 1000), 's');
tjek('Vis mig: dør ikke ud, og reaktoren kører som regel videre bagefter (100 forsøg)', efterVis.døde === 0 && efterVis.iStå <= 6, JSON.stringify(efterVis));
// Fire fejl rettet 23. december 2026: teksten "+ ca. 200 MeV", svinget ved delskift og det røde skær
const ret = await page.evaluate(async () => {
  const THREE = await import('three');
  const { verden } = await import('/js/scene3d.js');
  const { Effekter } = await import('/js/effekter.js');
  const t = atomlabTest.reaktor;
  // Teksten: Kanten af lærredet er tom på nær skyggens yderste (under 8 af 255, intet er skåret over), og korte tekster har samme størrelse som før
  const tekst = (s) => {
    const g = new THREE.Group();
    new Effekter(g).tekst(new THREE.Vector3(), s, '#ffd43b', 2.2);
    const sprite = g.children.find((o) => o.isSprite);
    const c = sprite.material.map.image;
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, 64); // (læses én gang, ellers advarer browseren)
    const kant = (x) => Math.max(...Array.from({ length: 64 }, (_, y) => data[(y * c.width + x) * 4 + 3]));
    return { bredde: c.width, kant: Math.max(kant(0), kant(c.width - 1)), pxPrEnhed: Math.round((c.width / sprite.scale.x) * 10) / 10 };
  };
  const lang = tekst('+ ca. 200 MeV'), kort = tekst('+5,49 MeV');
  // Svinget: Skift til kædereaktionen lige efter en spaltning (Math.random er tvunget, så kernen altid spalter)
  const tilfældig = Math.random;
  Math.random = () => 0.5;
  t.tilstand('kerne');
  document.querySelector('[data-kerne-valg="u235"]').click(); // (uran-238 er valgt ovenfor og spalter ikke)
  document.getElementById('reaktorIgen').click();
  document.getElementById('reaktorSkyd').click();
  for (let i = 0; i < 400 && !document.getElementById('reaktorForklaring').textContent.includes('Protoner:'); i++) t.spol(0.05);
  Math.random = tilfældig;
  const spaltet = document.getElementById('reaktorForklaring').textContent.includes('Protoner:');
  // Teksten "+ ca. 200 MeV" og skiltene på stumperne: rører de hinanden på skærmen, mens teksten svæver (2,5 s)?
  const blæk = new Map(); // bogstavernes kanter i lærredet (læses én gang pr. lærred, ellers advarer browseren)
  const kanter = (c) => {
    if (blæk.has(c)) return blæk.get(c);
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] <= 150) continue; // (skyggen tæller ikke)
      const x = ((i - 3) / 4) % c.width, y = Math.floor((i - 3) / 4 / c.width);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    blæk.set(c, [x0, y0, x1, y1]);
    return blæk.get(c);
  };
  const rekt = (o) => {
    const c = o.material.map.image, k = verden.kamera, [x0, y0, x1, y1] = kanter(c);
    const hjørne = (x, y) => new THREE.Vector3((x / c.width - 0.5) * o.scale.x, (0.5 - y / c.height) * o.scale.y, 0).applyQuaternion(k.quaternion).add(o.position).project(k);
    const a = hjørne(x0, y1), z = hjørne(x1, y0);
    return [a.x, a.y, z.x, z.y];
  };
  let rører = 0, set = 0;
  for (let i = 0; i < 48; i++) {
    t.spol(0.05);
    let tekst = null; const skilte = [];
    verden.scene.traverseVisible((o) => {
      const c = o.isSprite && o.material.map?.image;
      if (!c?.getContext || c.height !== 64 || c.width < 256) return;
      if (c.width > 256) tekst = o; else skilte.push(o);
    });
    if (!tekst || skilte.length !== 2) continue;
    set++;
    const a = rekt(tekst);
    if (skilte.some((s) => { const z = rekt(s); return a[0] < z[2] && z[0] < a[2] && a[1] < z[3] && z[1] < a[3]; })) rører++;
  }
  t.tilstand('kæde');
  // Lampen skal stå ved en spaltning i kæden. Kæden går tilfældigt i stå nu og da, og så stod den stadig ved kernen i del 1, 5
  // foran, og lyste kun 0,4 (2. januar 2027). Så startes kæden igen, som man selv ville gøre (en spaltning sætter lampen 1,1 foran)
  const vedKæden = () => Math.abs(t.lampe().pos[2] - 1.1) < 0.3;
  let skæv = 0;
  for (const t0 = performance.now(); performance.now() - t0 < 3000;) {
    await new Promise(requestAnimationFrame);
    skæv = Math.max(skæv, Math.abs(Math.atan2(verden.kamera.position.x, verden.kamera.position.z) * 180 / Math.PI));
  }
  for (let i = 0; i < 400 && !vedKæden(); i++) {
    if (t.kør(0).neutroner === 0) t.start();
    t.spol(0.05);
  }
  // Skæret: Alle kerner får glimtets farve, og ingen pixel må blive vildt lys eller negativ i én farve (før op til 3.200)
  let brændsel = null, lampe = null;
  verden.scene.traverseVisible((o) => { if (o.isInstancedMesh && o.count === 112) brændsel = o; if (o.isPointLight) lampe = o; });
  const før = brændsel.instanceColor.array.slice();
  for (let i = 0; i < 112; i++) brændsel.instanceColor.array.set([3, 2.6, 1.4], i * 3);
  brændsel.instanceColor.needsUpdate = true;
  // Kun brændslet tegnes: Neutroner, haler, det blå lys og spaltningens eget glimt lægges oven i hinanden (additivt), og
  // summen kan være over 8 uden fejl, mest når maskinen er presset, og glimtet ikke er falmet endnu (23. december 2026)
  const skjult = [];
  verden.scene.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o !== brændsel) skjult.push(o); });
  for (const o of skjult) o.visible = false;
  // Lampen (lysVedSpaltning) lyser på brændslet i 0,35 s efter en spaltning. Ramte målingen det første billede, var den
  // nærmeste kerne 9,1 i stedet for 3 (24. december 2026). Derfor måles der både med lampen slukket og helt tændt.
  const LAMPE_TOP = 18; // styrke 3 × 10 × delens kraft 0,6 (Glimtlampe.tænd)
  const lampeFør = lampe.intensity;
  const mål = new THREE.WebGLRenderTarget(1000, 640, { type: THREE.FloatType });
  const px = new Float32Array(1000 * 640 * 4);
  const skær = (styrke) => {
    lampe.intensity = styrke;
    verden.renderer.setRenderTarget(mål);
    verden.renderer.clear();
    verden.renderer.render(verden.scene, verden.kamera);
    verden.renderer.readRenderTargetPixels(mål, 0, 0, 1000, 640, px);
    verden.renderer.setRenderTarget(null);
    // Farven: grøn i forhold til rød og blå i forhold til rød i alle lyse pixel (glimtet selv er 0,87 og 0,47)
    let mest = 0, mindst = 0, lyse = 0, skæveFarver = 0;
    for (let i = 0; i < px.length; i += 4) {
      const [r, g, bl] = [px[i], px[i + 1], px[i + 2]];
      mindst = Math.min(mindst, r, g, bl);
      const m = Math.max(r, g, bl);
      if (m > mest) mest = m;
      if (m <= 1.5) continue;
      lyse++;
      if (!(g / r > 0.7 && g / r < 1.05 && bl / r > 0.2 && bl / r < 0.8)) skæveFarver++;
    }
    return { mest, mindst, lyse, skæveFarver };
  };
  const slukket = skær(0), tændt = skær(LAMPE_TOP);
  const lampeSted = lampe.position.toArray();
  lampe.intensity = lampeFør;
  mål.dispose();
  for (const o of skjult) o.visible = true;
  brændsel.instanceColor.array.set(før);
  brændsel.instanceColor.needsUpdate = true;
  return { lang, kort, spaltet, skæv, slukket, tændt, lampeSted, set, rører };
});
tjek('"+ ca. 200 MeV" er ikke skåret over, og korte tekster har samme lærred og størrelse som før', ret.lang.kant < 8 && ret.lang.pxPrEnhed === ret.kort.pxPrEnhed && ret.kort.bredde === 256 && ret.kort.pxPrEnhed === 29.1, JSON.stringify([ret.lang, ret.kort]));
tjek('"+ ca. 200 MeV" går ikke hen over skiltene på stumperne', ret.set > 40 && ret.rører === 0, JSON.stringify([ret.set, ret.rører]));
tjek('skift til kædereaktionen lige efter en spaltning: kameraet svinger ikke videre (før 19°)', ret.spaltet && ret.skæv < 3, JSON.stringify(ret));
tjek('glimtene i kædereaktionen: ingen enkelte pixel er vildt røde eller grønne (det røde skær)', ret.slukket.lyse > 100 && ret.slukket.skæveFarver === 0 && ret.slukket.mest < 8 && ret.slukket.mindst >= 0, JSON.stringify(ret));
tjek('glimtene i kædereaktionen med lampen helt tændt: den lyser på brændslet, og farven er stadig glimtets', ret.tændt.mest > ret.slukket.mest + 2 && ret.tændt.mest < 15 && ret.tændt.skæveFarver === 0 && ret.tændt.mindst >= 0, JSON.stringify([ret.slukket, ret.tændt, ret.lampeSted]));
console.log('     skæret', JSON.stringify([ret.slukket, ret.tændt, ret.lampeSted]));
// En CSS-klasse på flere skærme (fx .del-knap) må ikke ændre Reaktoren: Et tryk i Kosmos' panel lader Reaktoren være
await page.evaluate(() => { location.hash = '#kosmos'; });
await page.waitForTimeout(1500);
await page.evaluate(() => window.atomlabTest.kosmos.vælg("bigbang")); // forsiden har ingen boks
await page.waitForTimeout(400);
await page.click('#kosmosTekst details[data-lag="side-nørd"] > summary');
await page.evaluate(() => { location.hash = '#reaktor'; });
await page.waitForTimeout(1500);
const del = await page.evaluate(() => ({
  valgt: [...document.querySelectorAll('#reaktor .del-knap.valgt')].map((k) => k.dataset.del),
  synlige: [...document.querySelectorAll('[data-reaktor-del]')].filter((e) => !e.classList.contains('skjult')).length,
}));
tjek('Reaktoren har stadig en valgt del efter Kosmos', del.valgt.length === 1 && del.synlige >= 1, JSON.stringify(del));

// Mere plads på tablet og telefon (6. december 2026, som Batteriet i PR #620): Kameraet passer kernen og brændslet ind i
// hullet under eller ved siden af "Næste skridt" (pasReaktor), skiltene på stumperne vokser på små skærme, og på tablet
// på langs står knapperne i en bjælke under scenen
{
  const mål = {};
  // Venter, til kameraet er færdigt med at zoome. Først to billeder, så en ny størrelse på scenen er set (ResizeObserver)
  const iRo = async (p) => {
    await p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    await p.waitForFunction(() => atomlabTest.reaktor.kameraIRo(), null, { timeout: 60000, polling: 100 });
  };
  for (const [navn, w, h] of [['pc', 1280, 800], ['tablet-langs', 1024, 768], ['tablet-hoejkant', 768, 1024], ['tlf-langs', 844, 390], ['tlf-hoejkant', 390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: navn !== 'pc', isMobile: navn !== 'pc' })).newPage();
    p.on('pageerror', (e) => fejl.push(`${navn} pageerror: ${e.message}`));
    await p.goto(`${ADRESSE}/?test#reaktor`, { waitUntil: 'commit' });
    await p.evaluate(() => localStorage.setItem('atomlabGuide', JSON.stringify({ 'reaktor-kerne': 1, 'reaktor-kæde': 1 })));
    await p.reload({ waitUntil: 'commit' });
    await p.waitForFunction(() => window.atomlabTest?.reaktor && document.querySelector('#reaktor:not(.skjult)'), null, { timeout: 120000, polling: 250 });
    await iRo(p);
    const foldet = await p.evaluate(() => document.getElementById('reaktor').classList.contains('skjul-højre'));
    // Del 1: skyd, til kernen spalter (1 ud af 7 bliver fanget), og mål, mens stumperne flyver ud
    let del1 = null;
    for (let i = 0; i < 6 && !del1?.skrift; i++) {
      await p.click('#reaktorIgen');
      await p.click('#reaktorSkyd');
      for (let j = 0; j < 40 && !del1?.skrift; j++) del1 = await p.evaluate(() => { atomlabTest.reaktor.spol(0.1); return atomlabTest.reaktor.plads(); });
    }
    await p.evaluate(() => atomlabTest.reaktor.spol(1));
    del1 = { ...await p.evaluate(() => atomlabTest.reaktor.plads()), skrift: del1?.skrift };
    // De rigtige stumper og skilte, længst ude og set fra siden, hvor den ene er tættest på kameraet
    del1.fraSiden = await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const k = verden.kamera, før = k.position.clone();
      k.position.set(Math.hypot(før.x, før.z), før.y, 0);
      k.lookAt(0, 0, 0);
      k.updateMatrixWorld();
      atomlabTest.reaktor.spol(3);
      const { ting } = atomlabTest.reaktor.plads();
      const v = document.getElementById('reaktorVindue').getBoundingClientRect();
      k.position.copy(før);
      return { ting, inde: Boolean(ting) && ting[0] >= v.left && ting[1] >= v.top && ting[2] <= v.right && ting[3] <= v.bottom };
    });
    // Del 2: kædereaktionen kører, så grafen står i "Næste skridt"
    await p.click('#reaktor .del-knap[data-del="kæde"]');
    await p.click('#reaktorStart');
    await p.evaluate(() => atomlabTest.reaktor.spol(3));
    await iRo(p);
    const del2 = await p.evaluate(() => ({ ...atomlabTest.reaktor.plads(), graf: !document.getElementById('reaktorHud').classList.contains('skjult') }));
    const inde = (m) => m.kasse[0] >= m.hul[0] && m.kasse[2] <= m.hul[2] && m.kasse[1] >= m.hul[1] && m.kasse[3] <= m.hul[3];
    mål[navn] = { del1, del2, foldet, inde: inde(del1) && inde(del2) };
    if (navn === 'tablet-langs') {
      // Knapperne står i en bjælke under scenen, og fanen folder bjælken væk (scenen bliver højere)
      mål.bjælke = await p.evaluate(() => ({ under: document.querySelector('#reaktor > .venstre-panel').getBoundingClientRect().top >= document.getElementById('reaktorVindue').getBoundingClientRect().bottom - 1, før: document.getElementById('reaktorVindue').getBoundingClientRect().height }));
      await p.click('#reaktor .panel-fane.venstre');
      await p.waitForTimeout(800);
      mål.bjælke.efter = await p.evaluate(() => ({ væk: !document.querySelector('#reaktor > .venstre-panel').offsetParent, højde: document.getElementById('reaktorVindue').getBoundingClientRect().height }));
      await p.click('#reaktor .panel-fane.venstre');
      // Tabletten drejes: brændslet passes ind i den nye scene
      await p.setViewportSize({ width: 768, height: 1024 });
      await p.waitForFunction(() => innerWidth === 768, null, { timeout: 60000, polling: 100 });
      await iRo(p);
      mål.drejet = await p.evaluate(() => atomlabTest.reaktor.plads());
    }
    await p.context().close();
  }
  const alle = Object.entries(mål).filter(([, m]) => m.del1);
  const vis = (felt) => alle.map(([n, m]) => `${n} ${JSON.stringify(m[felt])}`).join(' ');
  tjek('plads: tablet på langs: brændslet er mindst 500 px bredt (før 399)', mål['tablet-langs'].del2.bredde >= 500, JSON.stringify(mål['tablet-langs'].del2));
  tjek('plads: skiltene på stumperne er mindst 12,5 px høje i alle størrelser', alle.every(([, m]) => m.del1.skrift >= 12.5), alle.map(([n, m]) => `${n} ${m.del1.skrift}`).join(', '));
  tjek('plads: kernen og brændslet står inden for scenen i alle størrelser', alle.every(([, m]) => m.inde), vis('del1') + ' ' + vis('del2'));
  tjek('plads: stumperne og skiltene står inden for scenen, også set fra siden', alle.every(([, m]) => m.del1.fraSiden.inde), alle.map(([n, m]) => `${n} ${JSON.stringify(m.del1.fraSiden)}`).join(' '));
  tjek('plads: "Næste skridt" dækker hverken kernen eller brændslet (med grafen) i nogen størrelse', alle.every(([, m]) => m.del1.missionDækker === 0 && m.del2.missionDækker === 0 && m.del2.graf), alle.map(([n, m]) => `${n} ${m.del1.missionDækker}/${m.del2.missionDækker} ${m.del2.graf}`).join(', '));
  tjek('plads: tablet på langs: knapperne står i en bjælke under scenen, og fanen folder den væk', mål.bjælke.under && mål.bjælke.efter.væk && mål.bjælke.efter.højde > mål.bjælke.før + 80, JSON.stringify(mål.bjælke));
  const d = mål.drejet;
  tjek('plads: tabletten drejet: brændslet passes ind i den nye scene', d.kasse[0] >= d.hul[0] - 2 && d.kasse[2] <= d.hul[2] + 2 && d.bredde >= 600, JSON.stringify(d));
  tjek('plads: telefon på langs: højre panel er foldet første gang', mål['tlf-langs'].foldet && !mål['tablet-langs'].foldet, `${mål['tlf-langs'].foldet} ${mål['tablet-langs'].foldet}`);
}
await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
