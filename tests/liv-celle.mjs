// Cellen i Liv fra Blender (js/liv/cellen.js og js/liv/celle-blender.js), som alle får: Med ?celle=gammel hentes intet, tabletten henter kun den
// lille udgave, cellen kommer hel og åbner sig, den gamle celle kommer frem, hvis filen eller modulet mangler eller er langsomt, og "Zoom ind ›"
// virker imens. Kernen kan trykkes på i turen i tre størrelser, tingene har navne, tiden kan stå stille, kameraet drejer igen på de andre
// trin, himlen tændes igen, hukommelsen vokser ikke, og introturen henter ikke cellen.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { CELLE_TING } from '../js/data/liv/cellen.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const PC = { viewport: { width: 1280, height: 800 } };
const touch = (width, height) => ({ viewport: { width, height }, hasTouch: true, isMobile: true });
const vent = (side, f, arg = null) => side.waitForFunction(f, arg, { timeout: 30000, polling: 100 }).then(() => true, () => false);

// tur: turen "Opskriften i dig" startes. bryd: en fil, der ikke kan hentes. langsom: en fil, der først kommer, når giv() kaldes
async function åbn(valg, { adresse = '', tur = false, bryd = null, langsom = null, godTid = false, sted = 'liv' } = {}) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, ...valg });
  await ctx.addInitScript((tur) => { localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: tur ? {} : { opskriften: { taget: 1 } } })); }, tur);
  // Siden husker selv, hvor lukket cellen var fra det første billede: På en travl maskine er den åben, før testen når at spørge
  await ctx.addInitScript(() => { window.mindstÅbnet = Infinity; const se = () => { const c = window.atomlabTest?.liv?.celle?.(); if (c) window.mindstÅbnet = Math.min(window.mindstÅbnet, c.åbnet); requestAnimationFrame(se); }; requestAnimationFrame(se); });
  const side = await ctx.newPage();
  side.setDefaultTimeout(30000);
  const hentet = [];
  let bytes = 0;
  side.on('response', (r) => { const n = r.url().match(/billeder\/liv\/([\w.-]+)|(celle-blender\.js)/); if (n) { hentet.push(n[1] ?? n[2]); if (n[1]) bytes += Number(r.headers()['content-length'] ?? 0); } });
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  if (!bryd) side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(m.type() + ': ' + m.text()); });
  if (bryd) await side.route(bryd, (r) => r.abort());
  let giv;
  if (langsom) { const kom = new Promise((f) => { giv = f; }); await side.route(langsom, async (r) => { await kom; await r.continue(); }); }
  // Nødløsningens ur (6 s, VENT i js/blender/hent.js) får 60 s, når det, der sker undervejs, skal nås på en travl maskine
  if (godTid) await side.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await side.goto(`${ADRESSE}/?test${adresse}#${sted}`);
  if (sted === 'liv') await vent(side, (l) => window.atomlabTest?.liv?.aktiv() && (l || atomlabTest.liv.celleKlar()), Boolean(langsom));
  await side.evaluate(async () => { window.scene3d = await import('/js/scene3d.js'); });
  const L = (f, ...a) => side.evaluate(([f, a]) => window.atomlabTest.liv[f](...a), [f, a]);
  if (tur && !(await side.isVisible('.fl-handling'))) await L('startForløb');
  return { side, L, hentet, bytes: () => bytes, giv, luk: () => ctx.close() };
}
const stille = (side) => vent(side, () => atomlabTest.liv.stille());
const himmel = (side) => side.evaluate(() => { let o = null; scene3d.verden.scene.traverse((x) => { if (x.name === 'mælkevej') o = x.parent; }); return o.visible; });
const støv = (side) => side.evaluate(() => scene3d.rumstøvVist());
const fart = (side) => side.evaluate(() => scene3d.verden.styring.autoRotateSpeed);

// Hvad der hentes
{
  const [gammel, pc, tablet] = await Promise.all([åbn(PC, { adresse: '&celle=gammel' }), åbn(PC), åbn(touch(1340, 800))]);
  tjek('med ?celle=gammel hentes intet, og den gamle celle står der', !gammel.hentet.length && (await gammel.L('celle')) === null && await gammel.L('celleKlar'), gammel.hentet.join());
  await stille(gammel.side);
  const p = await gammel.L('cellePunkt', 'kerne');
  await gammel.side.mouse.click(p.x, p.y);
  tjek('også den gamle celles kerne har et navn', (await gammel.L('celleNavn')) === 'kerne');
  tjek('pc henter den store udgave og tabletten kun den lille (højst 0,6 MB)', pc.hentet.includes('celle.glb') && !pc.hentet.includes('celle-lille.glb') && tablet.hentet.includes('celle-lille.glb') && !tablet.hentet.includes('celle.glb') && tablet.bytes() < 600000, `${pc.hentet} | ${tablet.hentet} | ${tablet.bytes()}`);
  await Promise.all([gammel.luk(), tablet.luk()]);

  // Cellen kommer hel og åbner sig, og tiden kan stå stille
  const { side, L } = pc;
  const start = await side.evaluate(() => window.mindstÅbnet);
  tjek('cellen åbner sig, når den er fremme', await vent(side, () => atomlabTest.liv.celle().åbnet === 1) && start < 0.5, start);
  tjek('himlen bag væsken er slukket, og kameraet drejer ikke af sig selv', await vent(side, () => scene3d.verden.styring.autoRotateSpeed === 0) && !(await himmel(side)));
  await stille(side);
  const ens = await side.evaluate(() => { const T = atomlabTest.liv, t0 = T.celle().tid; for (const f of [...scene3d.verden.opdateringer]) f(0, 1); return T.celle().tid === t0; });
  tjek('står tiden stille (dt = 0), står cellen stille', ens);

  // Navnene
  // Tiden står stille imens: Ellers kan en pakke køre ind foran punktet, fra det findes, til der trykkes
  await side.evaluate(() => { const o = scene3d.verden.opdateringer; window.gemteOpdateringer = [...o]; o.clear(); });
  const navne = [];
  for (const id of ['kerne', 'mito', 'net', 'golgi', 'lysosom', 'hinde']) {
    const p = await L('cellePunkt', id);
    if (p) await side.mouse.click(p.x, p.y);
    navne.push(p && (await L('celleNavn')) === id && (await side.textContent('.liv-navn')) === CELLE_TING[id].navn + CELLE_TING[id].tekst ? 'ja' : id);
  }
  tjek('et tryk på kernen, et mitokondrie, netværket, Golgi, et lysosom og hinden giver navnet', navne.every((x) => x === 'ja'), navne.join());
  await side.evaluate(() => { const o = scene3d.verden.opdateringer; for (const f of window.gemteOpdateringer) o.add(f); return new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); });
  const inde = await side.evaluate(() => { const n = document.querySelector('.liv-navn').getBoundingClientRect(), v = document.getElementById('livVindue').getBoundingClientRect(); return n.left >= v.left && n.right <= v.right && n.top >= v.top && n.bottom <= v.bottom; });
  await L('gåTil', 'kerne');
  tjek('skiltet står inden for vinduet og går væk, når man zoomer ind', inde && (await L('celleNavn')) === null && !(await side.isVisible('.liv-navn')));
  await vent(side, () => !atomlabTest.liv.overgang());
  tjek('på det næste trin drejer kameraet igen, og himlen er stadig slukket', (await fart(side)) > 0 && !(await himmel(side)), await fart(side));
  // Skiftet mellem cellen og cellekernen: De to kerner ligger oven i hinanden, og kameraet hopper ikke. Løkken er stoppet imens
  const skift = await side.evaluate(async () => {
    const T = atomlabTest.liv, V = scene3d.verden, løkke = [...V.opdateringer], ud = [];
    V.opdateringer.clear();
    const skridt = (n) => { for (let i = 0; i < n; i++) for (const f of løkke) f(0.05, 1); };
    const d = () => V.kamera.position.distanceTo(V.styring.target);
    for (const [til, retning] of [['celle', 'ud'], ['kerne', 'ind']]) {
      const før = d();
      T.gåTil(til, retning);
      const hop = Math.abs(d() - før);
      skridt(8);
      const k = T.kerner();
      ud.push({ hop, midt: Math.hypot(...k.celle.midt.map((x, i) => x - k.kerne.midt[i])), r: k.celle.r / k.kerne.r, i: k.kerne.r, begge: T.synlige().length });
      skridt(30);
    }
    // Et hurtigt tryk midt i skiftet: kun den nye tegning bliver stående, og den står på sin plads
    T.gåTil('celle');
    skridt(6);
    T.gåTil('stige');
    skridt(30);
    const efter = { synlige: T.synlige().join(), kerner: T.kerner() };
    for (const f of løkke) V.opdateringer.add(f);
    return { ud, efter };
  });
  tjek('mellem cellen og cellekernen ligger de to kerner oven i hinanden, og kameraet hopper ikke', skift.ud.every((x) => x.hop < 0.01 && x.midt < 0.4 && Math.abs(x.r - 1) < 0.01 && x.i > 7.5 && x.i < 19.5 && x.begge === 2), JSON.stringify(skift.ud));
  tjek('et hurtigt tryk midt i skiftet efterlader kun den nye tegning, og alt står på sin plads', skift.efter.synlige === 'stige' && skift.efter.kerner.kerne.r === 20 && skift.efter.kerner.celle.r === 7, JSON.stringify(skift.efter));
  // Væsken: det rigtige sted på hver skærm, ét billede ad gangen, og hverken stjerner eller rumstøv
  const steder = [];
  for (const [navn, kode, sted] of [['celle', 'L.gåTil("celle")', 'ude'], ['kerne', 'L.gåTil("kerne")', 'celle'], ['kromosom', 'L.gåTil("kromosom")', 'kerne'], ['stige', 'L.gåTil("stige")', 'kerne'], ['atomer', 'L.gåTil("atomer")', 'kerne'],
    ['genet', 'L.proteinStart("genet")', 'kerne'], ['ribosom', 'for (let i = 0; i < 80 && L.tilstandProtein() !== "oversæt"; i++) L.proteinSpol(1)', 'celle'], ['kopien', 'L.kopiLab()', 'kerne'], ['plade', 'L.pladeLab()', 'plade'], ['stige', 'L.gåTil("stige")', 'kerne']]) {
    await side.evaluate((k) => new Function('L', k)(atomlabTest.liv), kode);
    const rolig = await vent(side, (s) => { const v = atomlabTest.liv.væske(); return v.til && v.sted === s && v.tegnes === 1 && Math.max(...v.vægte) === 1; }, sted);
    if (!rolig || await himmel(side) || await støv(side)) steder.push(`${navn}: ${JSON.stringify(await L('væske'))}`);
  }
  tjek('væsken er bag alle skærme med det rigtige sted, og stjernerne og rumstøvet er slukket', !steder.length, steder.join(' | '));
  await L('gåTil', 'kerne');
  // Zoomer man ud fra kernen, er cellen åben med det samme
  await stille(side);
  await L('gåTil', 'celle');
  await vent(side, () => atomlabTest.liv.celleKlar());
  tjek('kommer man fra cellekernen, er cellen åben med det samme', (await L('celle')).åbnet === 1, JSON.stringify(await L('celle')));
  // Filmen om genet: kameraet drejer som før, også når man kommer lige fra cellen
  await L('proteinStart', 'genet');
  await vent(side, () => !atomlabTest.liv.overgang());
  tjek('fra cellen til filmen om genet: kameraet drejer', (await fart(side)) > 0 && await side.evaluate(() => scene3d.verden.styring.autoRotate));

  // Hukommelsen fra besøg til besøg (den må vokse i ét af dem, for andet hentes undervejs)
  const besøg = async () => {
    await side.evaluate(() => { location.hash = '#'; });
    await vent(side, () => !atomlabTest.liv.aktiv());
    const lys = await himmel(side) && await støv(side) && !(await L('væske')).tegnes;
    await side.evaluate(() => { location.hash = '#liv'; });
    await vent(side, () => atomlabTest.liv.aktiv() && atomlabTest.liv.celleKlar() && atomlabTest.liv.celle().åbnet === 1);
    return { lys, ...(await side.evaluate(() => { const m = scene3d.verden.renderer.info.memory; return { g: m.geometries, t: m.textures }; })) };
  };
  const b1 = await besøg(), b2 = await besøg(), b3 = await besøg();
  tjek('i menuen er himlen og rumstøvet tændt og væsken væk, og hukommelsen vokser ikke fra besøg til besøg', b1.lys && b2.lys && (b2.g <= b1.g || b3.g <= b2.g) && (b2.t <= b1.t || b3.t <= b2.t), JSON.stringify([b1, b2, b3]));
  await pc.luk();
}

// Turen: et tryk på cellekernen zoomer ind (pc, tablet på højkant og telefon)
{
  const sider = await Promise.all([åbn(PC, { tur: true }), åbn(touch(800, 1340), { tur: true }), åbn(touch(390, 844), { tur: true })]);
  const svar = [];
  for (const { side, L } of sider) {
    await stille(side);
    await vent(side, () => atomlabTest.liv.celle().åbnet === 1);
    await side.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    const p = await L('trykPunkt');
    await side.mouse.click(p.x, p.y);
    svar.push(await L('niveau'));
  }
  tjek('i turen zoomer et tryk på cellekernen ind på pc, tablet og telefon', svar.every((n) => n === 'kerne'), svar.join());
  await Promise.all(sider.map((s) => s.luk()));
}

// Nødløsningen
{
  const [fil, modul] = await Promise.all([åbn(PC, { bryd: '**/celle.glb' }), åbn(PC, { bryd: '**/liv/celle-blender.js' })]);
  const f = [await fil.L('celle'), await modul.L('celle')];
  tjek('mangler filen eller modulet, står den gamle celle der', f.every((c) => c.klar && !c.på), JSON.stringify(f));
  await Promise.all([fil.luk(), modul.luk()]);
}
{
  const [fil, modul] = await Promise.all([åbn(PC, { langsom: '**/celle.glb', godTid: true, tur: true }), åbn(PC, { langsom: '**/liv/celle-blender.js' })]);
  const bjælke = await vent(fil.side, () => [...document.querySelectorAll('.hentebjaelke.vist')].some((e) => e.textContent.includes('Henter cellen')));
  const før = await fil.L('celleKlar');
  await fil.side.click('.fl-handling');
  const videre = await vent(fil.side, () => atomlabTest.liv.niveau() === 'kerne' && !atomlabTest.liv.overgang() && !document.querySelector('.hentebjaelke.vist'));
  fil.giv();
  await fil.side.waitForTimeout(1500);
  const synlige = await fil.L('synlige');
  tjek('langsom fil: "Henter cellen …", intet halvt, og "Zoom ind ›" virker imens uden at cellen dukker op bagefter', bjælke && !før && videre && synlige.join() === 'kerne', JSON.stringify([bjælke, før, videre, synlige]));
  const kom = await vent(modul.side, () => atomlabTest.liv.celleKlar());
  const gammel = !(await modul.L('celle')).på;
  modul.giv();
  await modul.side.waitForTimeout(1500);
  const bliver = !(await modul.L('celle')).på;
  await modul.L('gåTil', 'kerne');
  await vent(modul.side, () => !atomlabTest.liv.overgang());
  await modul.L('gåTil', 'celle');
  tjek('langsomt modul: den gamle celle kommer frem og bliver stående, og næste gang står den nye der', kom && gammel && bliver && await vent(modul.side, () => atomlabTest.liv.celle().på), JSON.stringify([kom, gammel, bliver]));
  await Promise.all([fil.luk(), modul.luk()]);
}

// Introturens DNA-scene bruger Liv, men skal ikke hente cellen, og himlen er tændt
{
  const intro = await åbn(PC, { sted: 'introtur:kort' });
  await intro.side.evaluate(() => atomlabTest.introtur.begynd());
  let fremme = false;
  for (let i = 0; i < 12 && !fremme; i++) {
    await vent(intro.side, () => atomlabTest.introtur.tilstand().fase === 'kører');
    fremme = await intro.side.evaluate(() => atomlabTest.introtur.tilstand().id === 'dna');
    if (!fremme) { const nr = await intro.side.evaluate(() => { const { nr } = atomlabTest.introtur.tilstand(); atomlabTest.introtur.næste(); return nr; }); await vent(intro.side, (nr) => atomlabTest.introtur.tilstand().nr !== nr, nr); }
  }
  await intro.side.evaluate(() => atomlabTest.introtur.tilTid(1));
  const s = await intro.side.evaluate(() => ({ synlige: atomlabTest.liv.synlige(), klar: atomlabTest.liv.celleKlar() }));
  tjek('introturens DNA-scene viser stigen, henter ikke cellen og har himlen og ikke væsken', fremme && s.synlige.join() === 'stige' && !s.klar && !intro.hentet.length && await himmel(intro.side) && !(await intro.L('væske')).tegnes, JSON.stringify([fremme, s, intro.hentet]));
  await intro.luk();
}
tjek('ingen fejl eller advarsler i konsollen', fejl.length === 0, fejl.slice(0, 4).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
