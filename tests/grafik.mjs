// Fuld grafik (glød og fuld opløsning): De andre tests tegner hurtigt uden glød (se tests/hjaelp.mjs).
// Denne test afprøver gløden på pc og tablet, også når skærmen skifter størrelse, og at der ikke kommer fejl i konsollen.
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('grafik');
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
// Høj-reglen i Node (Småting, 13. december 2026, måling 8 og 9): I Høj afgør billederne faldet, grafikkortets tid bruges
// kun til at gå op, og et fald under de gamle regler glemmes (REGLER i nøglen), så RTX 4060 prøver Høj igen
{
  const gemt = new Map();
  globalThis.localStorage = { getItem: (k) => gemt.get(k) ?? null, setItem: (k, v) => gemt.set(k, String(v)), removeItem: (k) => gemt.delete(k) };
  gemt.set('atomlabGrafikMaalt', 'normal'); // faldet under de gamle regler (RTX 4060, måling 8)
  const g = await import('../js/grafiktrin.js');
  const v = (x) => String(g.vurder(x));
  tjek('grafik (Node): RTX 4060 i Høj med 100 billeder/s og grafikkortet 9,6 af 10 ms bliver, også i prøven', v({ gpuMs: 9.6, fps: 100, loft: 100, trin: 'hoej' }) === 'null' && v({ gpuMs: 9.6, fps: 100, loft: 100, trin: 'hoej', prøve: true }) === 'bliv');
  tjek('grafik (Node): Høj falder stadig, når billederne falder (60 af 100, 40 af 60), og prøven, når den ikke følger loftet', v({ gpuMs: 5, fps: 60, loft: 100, trin: 'hoej' }) === 'ned' && v({ gpuMs: null, fps: 40, loft: 60, trin: 'hoej' }) === 'ned' && v({ gpuMs: 9, fps: 51, loft: 60, trin: 'hoej', prøve: true }) === 'ned');
  tjek('grafik (Node): op kræver stadig grafikkortets tid (under 0,6 af tiden mellem billederne)', v({ gpuMs: 9.6, fps: 100, loft: 100, trin: 'normal' }) === 'null' && v({ gpuMs: 4.2, fps: 100, loft: 100, trin: 'normal' }) === 'op' && v({ gpuMs: null, fps: 100, loft: 100, trin: 'normal' }) === 'null');
  tjek('grafik (Node): et gammelt fald (\'normal\') glemmes, et fald under de nuværende regler huskes', g.måltSom('normal') === null && g.måltSom(`normal:${g.REGLER}`) === 'normal' && g.måltSom('hoej') === 'hoej' && g.måltSom(null) === null && g.grafikTilstand().trin === 'normal');
  // Hele vejen med billederne: måling i Normal (4,2 ms), prøven og 30 s i Høj med 9,6 ms, så et fald i billederne
  const meldt = [];
  globalThis.atomlabMåler = (t) => meldt.push(t);
  const billeder = (n, ms, gpuMs) => { for (let i = 0; i < n; i++) g.vogtGrafik({ ms, gpuMs, loft: 100, ro: false }); };
  const måler = g.maalGrafik();
  billeder(350, 10, 4.2);
  billeder(350, 10, 9.6);
  const efterPrøve = g.grafikTilstand();
  billeder(3000, 10, 9.6);
  const efter30 = g.grafikTilstand().trin;
  billeder(300, 16, 9.9); // 62 billeder/s
  const faldet = g.grafikTilstand();
  const tekst = meldt.at(-1) ?? '';
  tjek('grafik (Node): RTX 4060 måler igen, går til Høj, består prøven og bliver i 30 s med grafikkortet 9,6 af 10 ms', måler && efterPrøve.trin === 'hoej' && efterPrøve.målt === 'hoej' && !efterPrøve.prøve && efter30 === 'hoej', JSON.stringify({ måler, efterPrøve, efter30, meldt }));
  tjek('grafik (Node): faldet på billederne huskes med reglernes udgave, og teksten siger, hvad der skete (ikke "det hakkede")', faldet.trin === 'normal' && gemt.get('atomlabGrafikMaalt') === `normal:${g.REGLER}` && tekst.includes('for få billeder, under 75 billeder/s') && tekst.includes('næsten fuldt') && !meldt.join().includes('hakkede'), tekst);
  delete globalThis.atomlabMåler;
  delete globalThis.localStorage;
  // Høj som ægte Høj (14. december 2026, docs/plan-hoej-2.md punkt 1): højst ca. 8 mio. pixel (PR 2, før 5), aldrig under skærmens egne
  const hs = (d, w, h) => g.højSkarphed(d, w, h);
  const skærme = [hs(1, 1920, 1080), hs(1, 2560, 1440), hs(1, 3440, 1440), hs(1.5, 2560, 1440), hs(2, 1280, 800), hs(1.25, 1536, 864)];
  tjek('grafik (Node): skarpheden i Høj: 1920×1080 1,5, 2560×1440 1,45, 3440×1440 1,25, 4K skærmens egen, devicePixelRatio 2 som før, Iris Xe 1,5', skærme.join() === '1.5,1.45,1.25,1.5,2,1.5', skærme.join());
  const pixel = [[1920, 1080], [2600, 1400], [2560, 1440], [3440, 1440]].map(([w, h]) => w * h * hs(1, w, h) ** 2);
  tjek('grafik (Node): Høj tegner højst ca. 8 mio. pixel, når skærmen selv har færre, og REGLER er 3', pixel.every((p) => p <= g.PIXEL_LOFT) && g.REGLER === 3, pixel.map(Math.round).join());
}
for (const [navn, opts] of [['pc', { viewport: { width: 1280, height: 800 } }], ['tablet', { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }]]) {
  const fejl = [];
  const page = await (await b.newContext(opts)).newPage();
  // Shaderen til Det sorte hul tegner langsomt i testbrowseren (ca. 1,5 billeder i sekundet på pc, langsommere, når to
  // tests kører samtidig), så et skærmbillede kan tage over 30 sekunder
  page.setDefaultTimeout(120000);
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await page.goto(`${ADRESSE}/?test#kosmos`);
  await page.waitForFunction(() => window.atomlabTest && document.querySelector('#kosmos:not(.skjult)'), null, { timeout: 20000 });
  tjek(`${navn}: hurtig tegning er slået fra`, await page.evaluate(() => !globalThis.atomlabTestHurtig));
  // Kantudglatning og den bløde glød (G2): SMAA på pc, FXAA på touch, sidst i efterbehandlingen (efter tonemappingen)
  const kant = await page.evaluate(async () => {
    const s = await import('/js/scene3d.js');
    const k = s.verden.komponist;
    const r = { slags: s.kanterSlags(), sidst: k.passes.at(-1) === s.verden.kanter, vægte: s.verden.glød.compositeMaterial.uniforms.bloomFactors.value.join(), radius: s.verden.glød.radius };
    r.otteBit = s.verden.kanter._edgesRT ? s.verden.kanter._edgesRT.texture.type === 1009 : null; // UnsignedByteType
    // Gåderne (MSAA) holder pause i den fælles udglatning og slår den til igen bagefter
    const g = await import('/js/gaader/kanter.js');
    g.udglat(true); r.pauseIGåderne = !s.verden.kanter.enabled; g.udglat(false); r.igenEfter = s.verden.kanter.enabled;
    // Skiftet (værnet) til FXAA og tilbage: samme antal trin og stadig sidst
    const n = k.passes.length, før = s.kanterSlags();
    s.skiftKanter('FXAA'); r.fxaa = s.kanterSlags() === 'FXAA' && k.passes.length === n && k.passes.at(-1) === s.verden.kanter;
    s.skiftKanter(før); r.tilbage = s.kanterSlags() === før && k.passes.length === n;
    return r;
  });
  tjek(`${navn}: kantudglatningen er ${navn === 'pc' ? 'SMAA' : 'FXAA'}, sidst i efterbehandlingen`, kant.slags === (navn === 'pc' ? 'SMAA' : 'FXAA') && kant.sidst, JSON.stringify(kant));
  if (navn === 'pc') tjek('pc: SMAA-lagene er i 8 bit', kant.otteBit === true);
  tjek(`${navn}: gløden har de bløde vægte (radius 0)`, kant.vægte === '0.8,0.55,0.5,0.55,0.65' && kant.radius === 0, kant.vægte);
  tjek(`${navn}: Gådernes MSAA holder pause i udglatningen og slår den til igen`, kant.pauseIGåderne && kant.igenEfter);
  tjek(`${navn}: skiftet til FXAA og tilbage beholder trinnene`, kant.fxaa && kant.tilbage);
  if (navn === 'pc') {
    // Rettelser efter målingen på Tab A11 (22. november 2026): skærmens loft, nye shadere og Gådernes værn
    const loft = await page.evaluate(async () => {
      const s = await import('/js/scene3d.js');
      const række = (n, ...ms) => Array.from({ length: n }, (_, i) => ms[i % ms.length]);
      const g = (tung, l) => { const x = s.trinGrænser(tung, l); return [Math.round(x.op), Math.round(x.ned)]; };
      return {
        lofter: [række(60, 11.1), række(60, 16.7), række(60, 16.7, 33.3), række(60, 33.3), række(60, 8.33), række(60, 11.1, 22.2), række(60, 16.7, 16.6, 16.8, 5)].map(s.loftAf),
        tung90: g(true, 90), tung60: g(true, 60), tung120: g(true, 120), let60: g(false, 60), let120: g(false, 120),
      };
    });
    tjek('pc: skærmens loft skønnes ud fra tiden mellem billederne (90, 60, 60 ved 40 billeder/s, 60 ved 30, 120, 90, 60)', loft.lofter.join() === '90,60,60,60,120,90,60', loft.lofter.join());
    tjek('pc: grænserne for Høj følger loftet (tung skærm ved 90: op 83, ned 68, så Kosmos med 88 får Høj på Tab A11)', loft.tung90.join() === '83,68' && loft.tung60.join() === '55,45' && loft.tung120.join() === '110,90', JSON.stringify(loft));
    tjek('pc: de lette skærme går op ved højst 58 og ned under 45 som før', loft.let60.join() === '55,45' && loft.let120.join() === '58,45', JSON.stringify(loft));
    // nyeShadere: sand lige efter, at en ny shader er lavet (i samme kald, for testbrowseren er langsom og SHADER_RO kort)
    const nyEfterShader = await page.evaluate(async () => {
      const s = await import('/js/scene3d.js');
      const THREE = await import('three');
      globalThis.atomlabShaderNr = (globalThis.atomlabShaderNr ?? 0) + 1;
      s.verden.renderer.compile(new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({ defines: { NR: globalThis.atomlabShaderNr }, fragmentShader: 'void main() { gl_FragColor = vec4(float(NR)); }' })), s.verden.kamera);
      return s.nyeShadere();
    });
    tjek('pc: nyeShadere() er sand lige efter en ny shader', nyEfterShader);
    // Gådernes værn: Testen giver selv tiderne mellem billederne (målBillede), for testbrowseren er langsom og ujævn.
    // 125 billeder/s → tændt. En ny shader og så 25 billeder/s i 2,8 s → stadig tændt (måler ikke). 25 billeder/s videre →
    // slukket. 125 billeder/s i 6 s (over 90 % af loftet) → tændt igen én gang. 25 igen → slukket for resten.
    const værnForløb = await page.evaluate(async () => {
      const s = await import('/js/scene3d.js');
      const THREE = await import('three');
      const g = await import('/js/gaader/kanter.js');
      Object.assign(g.VÆRN, { til: false, ro: 0 }); // (til: false = ingen måling af de rigtige billeder)
      g.udglat(true);
      let t = performance.now() + 1000;
      const billeder = (ms, sek) => { for (let i = 0; i < sek * 1000 / ms; i++) g.målBillede(t += ms); };
      const tilstand = () => { const v = g.værnTilstand(); return `${v.til ? 'til' : 'fra'}${v.prøvetIgen ? ' (igen)' : ''}`; };
      const r = [];
      billeder(8, 4); r.push(tilstand());
      globalThis.atomlabShaderNr = (globalThis.atomlabShaderNr ?? 0) + 1;
      s.verden.renderer.compile(new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({ defines: { NR: globalThis.atomlabShaderNr }, fragmentShader: 'void main() { gl_FragColor = vec4(float(NR)); }' })), s.verden.kamera);
      s.nyeShadere(t); // (som billedløkken: den nye shader ses på tiden t)
      billeder(40, 2.8); r.push(tilstand());
      billeder(40, 4); r.push(tilstand());
      billeder(8, 6); r.push(tilstand());
      billeder(40, 7); r.push(tilstand()); // (målingen kan begynde i de hurtige billeder lige efter, at den er slået til igen)
      billeder(8, 8); r.push(tilstand());
      r.push(g.prøver());
      g.udglat(false);
      Object.assign(g.VÆRN, { til: false, ro: 3 });
      return r.join(', ');
    });
    tjek('pc: Gådernes værn måler ikke lige efter nye shadere, slår fra under 45 billeder/s, prøver igen én gang og lader den så være slukket', værnForløb === 'til, til, fra, til (igen), fra (igen), fra (igen), 0', værnForløb);
  }
  // Supernovaen lyser meget, så gløden har noget at arbejde med
  await page.evaluate(() => { const k = atomlabTest.kosmos; k.vælg('supernova'); k.trykPå('eksplodere'); k.spol(3); k.kameraFrem(); });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${UD}/${navn}-supernova.png` });
  // Sort hul: skyggen skal være sort, også med glød (gløden bredte før lyset fra gassen ind over den, og gør det stadig,
  // når skiven lyser op)
  const trin = await page.evaluate(() => atomlabTest.kosmos.efterbehandling());
  await page.evaluate(() => { const k = atomlabTest.kosmos; k.vælg('sorthul'); k.trykPå('Vis navne'); k.kameraFrem(); }); // uden navne
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${UD}/${navn}-sorthul.png` });
  const r = await page.evaluate(() => { const b = document.getElementById('kosmosVindue').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  // Lidt over midten, så gassen foran skyggen ikke er med
  // Lysstyrken i et lille felt lidt over midten (så gassen foran skyggen ikke er med). Billedet læses i siden.
  const felt = await page.screenshot({ clip: { x: r.x - 8, y: r.y - 38, width: 16, height: 16 } });
  const lys = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const g = new OffscreenCanvas(img.width, img.height).getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
    return sum / (d.length / 4);
  }, felt.toString('base64'));
  tjek(`${navn}: det sorte hul er sort i midten med glød`, lys < 20, `lysstyrke ${lys.toFixed(1)}`);
  // Lysbøjningen (js/kosmos/linse.js): skyggens kant sidder ved √27 M, og den side af skiven, der kommer mod os, er lysere.
  // Kameraet står fast 31 enheder væk og 11,3° over skiven. Skiven drejer mod uret set ovenfra, så venstre side kommer mod os.
  await page.evaluate(() => atomlabTest.kosmos.fænomen().kamera(31, 11.3, 0));
  await page.waitForTimeout(2500);
  const sk = await page.evaluate(() => atomlabTest.kosmos.fænomen().skygge());
  const hel = await page.screenshot();
  // Fotonringen er svag i den side, der kører væk (8-18 af 255 på tabletten, alt efter hvor gassen er). Et billede mere uden glød
  // og med lysere gas, så ringen altid ses, og første lyse pixel er skyggens kant og ikke skiven længere ude (1,34)
  await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const k = atomlabTest.kosmos;
    verden.glød.enabled = false;
    k.fænomen().lysere(3);
    k.spol(0.05);
    k.sætTid('pause');
    await new Promise((r) => { let n = 0; const f = () => (++n > 3 ? r() : requestAnimationFrame(f)); f(); });
  });
  const helLys = await page.screenshot();
  await page.evaluate(async () => {
    (await import('/js/scene3d.js')).verden.glød.enabled = true;
    atomlabTest.kosmos.fænomen().lysere(0);
    atomlabTest.kosmos.sætTid('spil');
  });
  const målBillede = (billede) => page.evaluate(async ([b64, sk]) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const g = new OffscreenCanvas(img.width, img.height).getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data;
    const lys = (x, y) => { const i = (Math.round(y) * img.width + Math.round(x)) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
    // Den første lyse pixel ud fra midten: op, op til venstre og op til højre (nedad går skiven hen foran skyggen)
    const kant = [90, 135, 45].map((v) => {
      const a = (v * Math.PI) / 180;
      for (let r = 0; r < sk.r * 1.5; r += 0.5) if (lys(sk.x + Math.cos(a) * r, sk.y - Math.sin(a) * r) > 12) return r / sk.r;
      return null;
    });
    const felt = (cx, cy) => { let s = 0, n = 0; for (let y = cy - 10; y <= cy + 10; y++) for (let x = cx - 10; x <= cx + 10; x++) { s += lys(x, y); n++; } return s / n; };
    return { kant, venstre: felt(sk.x - 1.7 * sk.r, sk.y), højre: felt(sk.x + 1.7 * sk.r, sk.y) };
  }, [billede.toString('base64'), sk]);
  const måling = await målBillede(hel), kantLys = (await målBillede(helLys)).kant;
  tjek(`${navn}: skyggens kant sidder ved √27 M (± 5 %) op og skråt op`, kantLys.every((k) => k !== null && Math.abs(k - 1) < 0.05), `${JSON.stringify(kantLys)} radius ${sk.r.toFixed(1)}`);
  tjek(`${navn}: med glød og almindeligt lys er der mørkt helt ud til skyggens kant (0,95)`, måling.kant.every((k) => k !== null && k > 0.95), JSON.stringify(måling.kant));
  tjek(`${navn}: den side af skiven, der kommer mod os, er mindst 2 gange lysere`, måling.venstre > 2 * måling.højre, `${måling.venstre.toFixed(1)} mod ${måling.højre.toFixed(1)}`);
  // Dynamisk opløsning: testbrowseren er langsom, så opløsningen skal gå ned, når den er slået til
  const skala = await page.evaluate(() => atomlabTest.kosmos.fænomen().linseSkala());
  await page.evaluate(() => atomlabTest.kosmos.fænomen().dynamisk(true));
  await page.waitForFunction((s) => atomlabTest.kosmos.fænomen().linseSkala() < s, skala, { timeout: 60000, polling: 500 }).catch(() => {});
  tjek(`${navn}: den dynamiske opløsning går ned, når det går langsomt`, (await page.evaluate(() => atomlabTest.kosmos.fænomen().linseSkala())) < skala);
  tjek(`${navn}: sort hul lægger to trin til efterbehandlingen`, (await page.evaluate(() => atomlabTest.kosmos.efterbehandling())) === trin + 2);
  await page.evaluate(() => atomlabTest.kosmos.vælg('supernova'));
  tjek(`${navn}: trinnene fjernes igen, når man skifter fænomen`, (await page.evaluate(() => atomlabTest.kosmos.efterbehandling())) === trin);
  // Ny størrelse: lærredet og gløden skal følge med
  const [w, h] = [opts.viewport.height, opts.viewport.width];
  await page.setViewportSize({ width: w, height: h });
  // Vent på den nye størrelse i stedet for en fast tid (under belastning kan et billede tage over 1,5 s)
  await page.waitForFunction(([w, h]) => { const c = document.getElementById('lærred'); return c.clientWidth === w && c.clientHeight === h; }, [w, h], { timeout: 30000 }).catch(() => {});
  const lærred = await page.evaluate(() => { const c = document.getElementById('lærred'); return { w: c.clientWidth, h: c.clientHeight }; });
  tjek(`${navn}: lærredet følger med en ny størrelse`, lærred.w === w && lærred.h === h, JSON.stringify(lærred));
  await page.evaluate(() => { location.hash = '#vaerksted'; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${UD}/${navn}-vaerksted.png` });
  if (navn === 'pc') {
    // Kvalitetstrinnet findes kun på touch: På pc ændrer sætTrin intet
    const pc = await page.evaluate(async () => { const s = await import('/js/scene3d.js'); const før = s.verden.renderer.getPixelRatio(); s.sætTrin('høj'); return { trin: s.kvalitetstrin(), ens: s.verden.renderer.getPixelRatio() === før, kanter: s.kanterSlags() }; });
    tjek('pc: kvalitetstrinnet ændrer intet på pc', pc.trin === 'basis' && pc.ens && pc.kanter === 'SMAA', JSON.stringify(pc));
    // Skygge i krogene (G4): lige efter tegningen af scenen, i halv opløsning, og kun på de skærme, der vælger den
    const ao = () => page.evaluate(async () => { const k = await import('/js/krogskygge.js'); const s = await import('/js/scene3d.js'); return { ...k.krogskygge(), lærred: s.verden.renderer.domElement.width, kanterSidst: s.verden.komponist.passes.at(-1) === s.verden.kanter }; });
    const iVærksted = await ao();
    tjek('pc: skygge i krogene i Værkstedet, lige efter scenen, i halv opløsning, og kantudglatningen er stadig sidst', iVærksted.til && iVærksted.plads === 1 && Math.abs(iVærksted.bredde - iVærksted.lærred / 2) <= 1 && iVærksted.kanterSidst, JSON.stringify(iVærksted));
    await page.evaluate(() => { location.hash = '#kosmos'; });
    await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
    tjek('pc: ingen skygge i krogene i Kosmos', (await ao()).plads === -1);
    await page.evaluate(() => { location.hash = '#reaktor'; });
    await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
    await page.evaluate(() => atomlabTest.reaktor.tilstand('kerne'));
    const kerne = await ao();
    await page.evaluate(() => atomlabTest.reaktor.tilstand('kæde'));
    tjek('pc: Reaktoren har skyggen på urankernen, ikke i kædereaktionen', kerne.til && (await ao()).plads === -1, JSON.stringify(kerne));
    await page.evaluate(() => { location.hash = '#molekyler'; });
    await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
    await page.waitForTimeout(500);
    const mol = await ao();
    tjek('pc: Molekyler har skyggen valgt, men tegner den kun, mens saltkrystallen vises', mol.valgt && !mol.til, JSON.stringify(mol));
  }
  tjek(`${navn}: ingen fejl i konsollen`, fejl.length === 0, fejl.join('\n'));
  await page.context().close();
}

// Kvalitetstrinnet på touch (G1 del 2, docs/plan-kvalitetstrin.md): en tablet med devicePixelRatio 2 i Værkstedet
{
  const fejl = [];
  const page = await (await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await page.goto(`${ADRESSE}/?test#vaerksted`);
  await page.waitForFunction(() => window.atomlabTest?.klar(), null, { timeout: 30000 });
  const tilstand = () => page.evaluate(async () => {
    const s = await import('/js/scene3d.js');
    const c = s.verden.renderer.domElement;
    return { trin: s.kvalitetstrin(), pr: s.verden.renderer.getPixelRatio(), kanter: s.kanterSlags(), lærred: c.width, glød: s.verden.glød.renderTargetsHorizontal[0].width, sidst: s.verden.komponist.passes.at(-1) === s.verden.kanter };
  });
  // SMAA's shadere laves på forhånd (forvarmKanter, 2,5 s efter start), så skiftet til Høj ikke laver nye
  await page.waitForTimeout(5000);
  const programmer = () => page.evaluate(async () => (await import('/js/scene3d.js')).verden.renderer.info.programs.length);
  // Antallet af shadere, når der ikke kommer flere: 2 s og mindst tre tegnede billeder uden nye. Kun 2 s er ikke nok: Er der
  // længere mellem to billeder (når andre tests kører), er det nyeste ikke tegnet endnu, og dets shader bliver talt med bagefter
  const programmerIRo = () => page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const antal = () => verden.renderer.info.programs.length;
    const start = performance.now();
    for (let n = antal(), billeder = 0, fra = start; (billeder < 3 || performance.now() - fra < 2000) && performance.now() - start < 90000; billeder++) {
      await new Promise((videre) => requestAnimationFrame(videre));
      if (antal() !== n) { n = antal(); billeder = -1; fra = performance.now(); }
    }
    return antal();
  });
  // Mælkevejens shader laves først, når dens kort er hentet (ca. 5 s efter start, også uden skiftet til Høj) og tegnet.
  // Derfor ventes der på kortet, og til der ikke kommer flere.
  await page.evaluate(async () => { await (await import('/js/stjernehimmel.js')).hentMælkevej(); });
  const programmerFør = await programmerIRo();
  const basis = await tilstand();
  tjek('tablet: starter i Basis (pixelRatio 1,5, FXAA, gløden i en fjerdedel)', basis.trin === 'basis' && basis.pr === 1.5 && basis.kanter === 'FXAA' && Math.abs(basis.glød - basis.lærred / 4) <= 1, JSON.stringify(basis));
  await page.evaluate(async () => (await import('/js/scene3d.js')).sætTrin('høj'));
  const høj = await tilstand();
  tjek('tablet: Høj giver pixelRatio 2, SMAA sidst og gløden i halv opløsning', høj.trin === 'høj' && høj.pr === 2 && høj.lærred === 2048 && høj.kanter === 'SMAA' && høj.sidst && Math.abs(høj.glød - høj.lærred / 2) <= 1, JSON.stringify(høj));
  await page.screenshot({ path: `${UD}/tablet-hoej-vaerksted.png` });
  tjek('tablet: skiftet til Høj laver ingen nye shadere (SMAA er lavet på forhånd)', (await programmer()) === programmerFør, `${programmerFør} → ${await programmer()}`);
  // Skygge i krogene (G4): på touch kun i Høj
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const aoHøj = await page.evaluate(async () => (await import('/js/krogskygge.js')).krogskygge().til);
  await page.evaluate(async () => (await import('/js/scene3d.js')).sætTrin('basis'));
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const aoBasis = await page.evaluate(async () => (await import('/js/krogskygge.js')).krogskygge().til);
  await page.evaluate(async () => (await import('/js/scene3d.js')).sætTrin('høj'));
  // Efter målingen på Tab A11 (22. november 2026): ingen skygge i krogene på touch, heller ikke i Høj (PÅ_TOUCH)
  const aoValgt = await page.evaluate(async () => { const k = (await import('/js/krogskygge.js')).krogskygge(); return k.valgt || k.plads >= 0; });
  tjek('tablet: ingen skygge i krogene i Værkstedet på touch, heller ikke i Høj', !aoHøj && !aoBasis && !aoValgt, JSON.stringify({ aoHøj, aoBasis, aoValgt }));
  // En tung skærm (Kosmos) går til Basis, når Høj er nået på en let skærm (Tab A11 må ikke tage Høj med til Kosmos)
  await page.evaluate(() => { location.hash = '#kosmos'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  const kosmos = await tilstand();
  const tung = await page.evaluate(async () => (await import('/js/scene3d.js')).trinTilstand().tung);
  tjek('tablet: Kosmos er en tung skærm og går til Basis med Høj fra Værkstedet', tung && kosmos.trin === 'basis' && kosmos.pr === 1.5 && kosmos.kanter === 'FXAA' && Math.abs(kosmos.glød - kosmos.lærred / 4) <= 1, JSON.stringify(kosmos));
  // Høj nået på en tung skærm beholdes på en let og tilbage på den tunge
  await page.evaluate(async () => (await import('/js/scene3d.js')).sætTrin('høj'));
  await page.evaluate(() => { location.hash = '#vaerksted'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  await page.evaluate(() => { location.hash = '#kosmos'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  tjek('tablet: Høj nået i Kosmos beholdes til Værkstedet og tilbage', (await tilstand()).trin === 'høj');
  // Supernova: shaderne til eksplosionen er lavet, når fænomenet åbnes (før et ryk på 176 ms på telefonen A56)
  await page.evaluate(() => atomlabTest.kosmos.vælg('supernova'));
  const n = await programmerIRo();
  await page.evaluate(() => { const k = atomlabTest.kosmos; k.trykPå('eksplodere'); k.spol(4); });
  const efterEksplosion = await programmerIRo(); // (også først, når eksplosionen er tegnet)
  tjek('tablet: "Lad stjernen eksplodere" laver ingen nye shadere', efterEksplosion === n, `${n} → ${efterEksplosion}`);
  const sky = await page.evaluate(() => atomlabTest.kosmos.fænomen().sky());
  tjek('tablet: Supernovaens sky har den billigere udgave (5 skaller, 8 på pc)', sky.skaller === 5 && sky.synlig, JSON.stringify(sky));
  // Den automatiske måling: Testbrowseren er langsom (under 45 billeder/s), så Høj falder tilbage til Basis og bliver der
  await page.evaluate(() => { location.hash = '#vaerksted'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  await page.evaluate(async () => { const s = await import('/js/scene3d.js'); s.TRIN_GRÆNSER.ryk = 30; s.TRIN_GRÆNSER.ro = 0; s.sætTrin('høj'); s.autoTrin(true); });
  // (waitForFunction venter ikke på en async funktion: et Promise tæller som sandt. Derfor gemmes modulet først.)
  await page.evaluate(async () => { window.scene3dModul = await import('/js/scene3d.js'); });
  await page.waitForFunction(() => scene3dModul.kvalitetstrin() === 'basis', null, { timeout: 60000, polling: 500 }).catch(() => {});
  await page.waitForTimeout(5000); // låst: går ikke op igen, selvom målingen fortsætter
  const auto = await tilstand();
  tjek('tablet: under 45 billeder/s falder Høj tilbage til Basis og bliver der', auto.trin === 'basis' && auto.kanter === 'FXAA', JSON.stringify(auto));
  // Kommer man tilbage til skærmen, prøver den ikke igen (ingen vippen mellem skærmene)
  await page.evaluate(() => { location.hash = '#system'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  await page.evaluate(() => { location.hash = '#vaerksted'; });
  await page.waitForFunction(() => atomlabTest.klar(), null, { timeout: 30000 });
  const igen = await page.evaluate(async () => (await import('/js/scene3d.js')).trinTilstand());
  tjek('tablet: efter et fald prøver Værkstedet ikke igen, når man kommer tilbage', igen.navn === 'basis' && igen.låst, JSON.stringify(igen));
  tjek('tablet: ingen fejl i konsollen med kvalitetstrinnet', fejl.length === 0, fejl.join('\n'));
  await page.context().close();
}
// Grafiktrinene (Småting, 10. december 2026, js/grafiktrin.js): Tablet, Normal og Høj, kontakten i hjælpen og automatikken
{
  const tilstand = (page) => page.evaluate(async () => {
    const s = await import('/js/scene3d.js');
    const g = await import('/js/grafiktrin.js');
    const c = s.verden.renderer.domElement;
    return { ...g.grafikTilstand(), pr: s.verden.renderer.getPixelRatio(), kanter: s.kanterSlags(), prøver: s.komponistPrøver(), kanterTil: s.verden.kanter?.enabled, lærred: c.width, glød: s.verden.glød.renderTargetsHorizontal[0].width, gemt: localStorage.getItem('atomlabGrafik') };
  });
  const fejl = [];
  const pc = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  pc.setDefaultTimeout(120000);
  pc.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  pc.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await pc.goto(`${ADRESSE}/?test#menu`);
  await pc.waitForFunction(() => window.atomlabTest?.klar(), null, { timeout: 30000 });
  const regler = await pc.evaluate(async () => {
    const g = await import('/js/grafiktrin.js');
    return {
      start: [g.startTrin('auto', true, 'hoej'), g.startTrin('auto', false, null), g.startTrin('auto', false, 'hoej'), g.startTrin('auto', false, 'normal'), g.startTrin('hoej', true, null), g.startTrin('tablet', false, 'hoej')],
      vurder: [
        g.vurder({ gpuMs: 11, fps: 60, loft: 60, trin: 'normal' }), // Iris Xe på månerne (10-12 ms)
        g.vurder({ gpuMs: 3, fps: 60, loft: 60, trin: 'normal' }), // en stærk pc
        g.vurder({ gpuMs: null, fps: 60, loft: 60, trin: 'normal' }), // uden grafikkortets tid
        g.vurder({ gpuMs: 4, fps: 40, loft: 60, trin: 'hoej' }), // det hakker
        g.vurder({ gpuMs: 16, fps: 60, loft: 60, trin: 'hoej' }), // grafikkortet er tæt på loftet, men billederne holder
        g.vurder({ gpuMs: 8, fps: 59, loft: 60, trin: 'hoej' }),
        g.vurder({ gpuMs: 4.5, fps: 99, loft: 100, trin: 'normal' }), // RTX 4060 med loftet 100 (11. december 2026)
        g.vurder({ gpuMs: 9.8, fps: 99, loft: 100, trin: 'normal' }), // (målerens gamle tal: ventetiden med)
        g.vurder({ gpuMs: 9, fps: 99, loft: 100, trin: 'hoej', prøve: true }), // RTX i Høj: holder loftet
        g.vurder({ gpuMs: 18, fps: 51, loft: 60, trin: 'hoej', prøve: true }), // Iris Xe i Høj: hakker
        g.vurder({ gpuMs: 5, fps: 100, loft: 144, trin: 'hoej', prøve: true }), // 144: 100 er nok
      ],
    };
  });
  tjek('grafik: Automatisk starter i Tablet på touch (også når pc\'en målte Høj) og ellers i Normal eller det målte', regler.start.join() === 'tablet,normal,hoej,normal,hoej,tablet', regler.start.join());
  tjek('grafik: Iris Xe (11 ms) bliver i Normal, 3 ms går til Høj, uden grafikkortets tid går den ikke op, Høj går ned, når det hakker, men ikke, når kun grafikkortet er travlt', regler.vurder.slice(0, 6).map(String).join() === 'null,op,null,ned,null,null', regler.vurder.join());
  tjek('grafik: RTX 4060 (4,5 ms af 10) prøver Høj og bliver, men ikke med ventetiden med (9,8 ms), Iris Xe falder i prøven, loftet 144 regnes som 100', regler.vurder.slice(6).map(String).join() === 'op,null,bliv,ned,bliv', regler.vurder.slice(6).join());
  // Kontakten i menuens hjælp
  await pc.click('#menuHjælpKnap');
  const knapper = await pc.$$eval('[data-grafik]', (k) => k.map((x) => [x.dataset.grafik, x.getAttribute('role'), x.getAttribute('aria-checked'), Math.round(x.getBoundingClientRect().height)]));
  tjek('grafik: fire valg i hjælpen som radioknapper (mindst 44 px), Automatisk valgt og "Lige nu: Normal" på pc', knapper.map((k) => k[0]).join() === 'auto,tablet,normal,hoej' && knapper.every((k) => k[1] === 'radio' && k[3] >= 44) && knapper[0][2] === 'true' && (await pc.textContent('#grafikNu')).includes('Normal'), JSON.stringify(knapper));
  await pc.click('[data-grafik="hoej"]');
  const høj = await tilstand(pc);
  // Høj som ægte Høj (punkt 1 og 2): skarpheden følger vinduets størrelse, MSAA 4× med SMAA, Gådernes MSAA, kontakterne
  await pc.setViewportSize({ width: 2600, height: 1400 });
  await pc.waitForFunction(() => innerWidth === 2600);
  await pc.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const stor = await tilstand(pc);
  await pc.setViewportSize({ width: 1280, height: 800 });
  await pc.waitForFunction(() => innerWidth === 1280);
  await pc.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const lille = await tilstand(pc);
  const prøve = await pc.evaluate(async () => {
    const s = await import('/js/scene3d.js');
    const k = await import('/js/gaader/kanter.js');
    const r = {};
    k.udglat(true); r.gåder = [s.komponistPrøver(), s.verden.kanter.enabled];
    k.udglat(false); r.efter = [s.komponistPrøver(), s.verden.kanter.enabled];
    s.sætHøjPrøve({ skarp: 1.25, msaa: false }); r.kontakt = [s.verden.renderer.getPixelRatio(), s.komponistPrøver()];
    s.sætHøjPrøve({ skarp: null, msaa: true }); r.igen = [s.verden.renderer.getPixelRatio(), s.komponistPrøver()];
    return r;
  });
  tjek('grafik: Høj får MSAA 4× og beholder SMAA, og skarpheden følger vinduet (2600×1400: 1,45, 1280×800: 1,5)', høj.prøver === 4 && høj.kanterTil && stor.pr === 1.45 && stor.lærred === 3770 && stor.prøver === 4 && lille.pr === 1.5 && lille.prøver === 4, JSON.stringify({ høj, stor, lille }));
  tjek('grafik: Gådernes MSAA i Høj holder SMAA på pause, bagefter MSAA 4× og SMAA igen, og målerens kontakter virker og glemmes', prøve.gåder.join() === '4,false' && prøve.efter.join() === '4,true' && prøve.kontakt.join() === '1.25,0' && prøve.igen.join() === '1.5,4', JSON.stringify(prøve));
  await pc.click('[data-grafik="tablet"]');
  const tablet = await tilstand(pc);
  await pc.click('[data-grafik="normal"]');
  const normal = await tilstand(pc);
  tjek('grafik: Høj gemmes og giver pixelRatio 1,5 på en skærm med 1 og SMAA', høj.trin === 'hoej' && høj.gemt === 'hoej' && høj.pr === 1.5 && høj.kanter === 'SMAA', JSON.stringify(høj));
  tjek('grafik: Tablet på pc giver pixelRatio 1, FXAA og gløden i en fjerdedel, Normal som før (1 og SMAA), begge uden MSAA', tablet.prøver === 0 && normal.prøver === 0 && tablet.pr === 1 && tablet.kanter === 'FXAA' && Math.abs(tablet.glød - tablet.lærred / 4) <= 1 && normal.pr === 1 && normal.kanter === 'SMAA' && Math.abs(normal.glød - normal.lærred / 2) <= 1, JSON.stringify({ tablet, normal }));
  await pc.click('[data-grafik="auto"]');
  tjek('grafik: Automatisk sletter valget og går til Normal', (await tilstand(pc)).gemt === null && (await tilstand(pc)).trin === 'normal');
  // Automatikken med grafikkortets tid (testbrowseren har ikke uret, så billederne gives her): RTX 4060 og Iris Xe
  const simuleret = await pc.evaluate(async () => {
    const g = await import('/js/grafiktrin.js');
    const billeder = (n, ms, gpuMs, loft) => { for (let i = 0; i < n; i++) g.vogtGrafik({ ms, gpuMs, loft, ro: false }); };
    const ud = {};
    g.autoGrafik(true, false);
    localStorage.removeItem('atomlabGrafikMaalt');
    g.maalGrafik();
    billeder(350, 10, 4.5, 100); // Normal: 3,5 s med 4,5 ms af 10
    ud.rtxOp = g.grafikTilstand();
    billeder(350, 10.1, 9.2, 100); // Høj prøves: 99 billeder/s
    ud.rtxProeve = g.grafikTilstand();
    localStorage.removeItem('atomlabGrafikMaalt');
    g.vælgGrafik('normal'); g.vælgGrafik('auto'); // (tilbage til Normal, som en anden pc)
    g.maalGrafik();
    billeder(200, 16.7, 12, 60); // Iris Xe: 12 ms af 16,7
    ud.iris = g.grafikTilstand();
    g.maalGrafik();
    billeder(200, 16.7, 9, 60); // en Iris Xe, der lige når op: prøven i Høj hakker (51 billeder/s)
    ud.irisOp = g.grafikTilstand().trin;
    billeder(200, 19.6, 18, 60);
    ud.irisNed = g.grafikTilstand();
    g.autoGrafik(false);
    localStorage.removeItem('atomlabGrafikMaalt');
    g.vælgGrafik('auto');
    return ud;
  });
  tjek('grafik: automatikken går til Høj på RTX 4060 (prøven holder, huskes), Iris Xe bliver i Normal, og en prøve, der hakker, går ned og huskes', simuleret.rtxOp.trin === 'hoej' && simuleret.rtxOp.prøve && simuleret.rtxProeve.trin === 'hoej' && !simuleret.rtxProeve.prøve && simuleret.rtxProeve.målt === 'hoej' && simuleret.iris.trin === 'normal' && simuleret.irisOp === 'hoej' && simuleret.irisNed.trin === 'normal' && simuleret.irisNed.målt === 'normal', JSON.stringify(simuleret));
  await pc.context().close();
  // Automatikken: Pc'en målte Høj sidst, men testbrowseren hakker (under 45 billeder/s), så den går ned og husker det
  const auto = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  auto.setDefaultTimeout(120000);
  auto.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await auto.addInitScript(() => { if (!sessionStorage.getItem('sat')) { localStorage.setItem('atomlabGrafikMaalt', 'hoej'); sessionStorage.setItem('sat', '1'); } });
  await auto.goto(`${ADRESSE}/?test#vaerksted`);
  await auto.waitForFunction(() => window.atomlabTest?.klar(), null, { timeout: 30000 });
  const førAuto = await tilstand(auto);
  await auto.evaluate(async () => { window.grafikModul = await import('/js/grafiktrin.js'); grafikModul.HØJ_GRÆNSE.ryk = 30; grafikModul.autoGrafik(true, false); });
  await auto.waitForFunction(() => grafikModul.grafiktrin() === 'normal', null, { timeout: 60000, polling: 500 }).catch(() => {});
  const efterAuto = await tilstand(auto);
  const måler = await auto.evaluate(() => grafikModul.maalGrafik());
  tjek('grafik: Automatisk starter i Høj, når pc\'en målte det, går ned, når det hakker, husker faldet og måler ikke igen', førAuto.trin === 'hoej' && efterAuto.trin === 'normal' && efterAuto.målt === 'normal' && efterAuto.pr === 1 && !måler, JSON.stringify({ førAuto, efterAuto, måler }));
  await auto.context().close();
  // Tablet: som i dag (Basis på 1,5 og FXAA), månerne bygges med tablettens tal, og automatikken går ikke op
  const tab = await (await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })).newPage();
  tab.setDefaultTimeout(120000);
  tab.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await tab.goto(`${ADRESSE}/?test#vaerksted`);
  await tab.waitForFunction(() => window.atomlabTest?.klar(), null, { timeout: 30000 });
  const t0 = await tilstand(tab);
  const måner = await tab.evaluate(async () => {
    const g = await import('/js/grafiktrin.js');
    g.autoGrafik(true); // (på touch bliver den slukket)
    const f = await import('/js/maaner/fontaener-naer.js');
    return { antal: f.ANTAL(), måler: g.maalGrafik(), auto: g.grafikTilstand().auto };
  });
  tjek('grafik: tabletten starter i Tablet som i dag (pixelRatio 1,5, FXAA), fontænerne har 2.500 korn, og automatikken går ikke op', t0.trin === 'tablet' && t0.pr === 1.5 && t0.kanter === 'FXAA' && måner.antal.korn === 2500 && måner.antal.sne === 1000 && !måner.måler && !måner.auto, JSON.stringify({ t0, måner }));
  await tab.evaluate(async () => (await import('/js/grafiktrin.js')).vælgGrafik('normal'));
  const t1 = await tilstand(tab);
  await tab.evaluate(async () => (await import('/js/grafiktrin.js')).vælgGrafik('auto'));
  const t2 = await tilstand(tab);
  tjek('grafik: Normal valgt på tabletten giver pixelRatio 2 og SMAA, Automatisk tilbage til Tablet (1,5 og FXAA)', t1.trin === 'normal' && t1.pr === 2 && t1.kanter === 'SMAA' && t1.prøver === 0 && t0.prøver === 0 && t2.trin === 'tablet' && t2.pr === 1.5 && t2.kanter === 'FXAA', JSON.stringify({ t1, t2 }));
  tjek('grafik: ingen fejl i konsollen med grafiktrinene', fejl.length === 0, fejl.join('\n'));
  await tab.context().close();
}
await b.close();
console.log(`\n${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig ? 1 : 0);
