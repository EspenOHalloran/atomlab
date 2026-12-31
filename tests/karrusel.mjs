// Menuen som en karrusel (js/karrusel.js, docs/kode/menu.md): de runde vinduer i ringen (tre, og fem fra 1600 px), feltet under ringen
// med navnet, linjen og delene for verdenen forrest, billederne, der først hentes, når de skal ses, træk og kast, docken, tryk på en
// verden til siden, tastatur, musehjul og at ringen går rundt, start på verdenen for den del, man sidst var i (med delen fremhævet),
// ✓ på en del og en verden, "Din fremgang" samlet under verdenerne, turlinjen (js/turlinje.js: den næste tur i verdenen forrest og
// "Alle ture"), Ture (js/turekort.js: billedet, "Overrask mig" og knapperne) og "↺ Nulstil …" (kun turene eller alt),
// rækkefølgen og kravene i js/data/forloeb/liste.js (i Node), og at de gamle kort, gule piller, underteksten og "Næste eventyr" er væk.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { FORLØB, TUR_KRAV, forløbMed, næsteTur, overraskBlandt, tureIVerden, turKlar, turTilVerden } from '../js/data/forloeb/liste.js';
import { byggede } from '../js/data/opdagelser.js';
import { VERDENER as LISTEN } from '../js/skaerme.js';
const UD = billedmappe('karrusel');
// Grænsen for at vente på ringen og baggrunden (ms). Fjederen og toningen kører i spiltid (højst 0,05 s pr. billede):
// ringen falder til ro efter ca. 20 billeder og baggrunden efter 26-38. Det tager 1,4-6 s alene og op til 12,6 s med
// 3 tests og 3 CPU-løkker (målt 16. november 2026). 10 s gav vægten 0,24-0,97 under hele samlingen.
const RINGEN = 60000;
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const VERDENER = ['kerner', 'atomer', 'kemi', 'liv', 'elektricitet', 'rummet', 'biblioteket', 'ture'];
// Dele, der ikke står i "Din fremgang": Biblioteket og Kvantefysik (til turen kommer i PR 2, 20. november 2026)
const UDEN_FREMGANG = ['ordbog', 'gaader', 'opdagelser'];
const DELE = { kerner: ['fusion', 'reaktor'], atomer: ['vaerksted', 'system', 'kvante'], kemi: ['molekyler', 'ild'], liv: ['liv', 'begyndelsen'], elektricitet: ['volt', 'batteri', 'lys', 'strom'], rummet: ['solsystem', 'kosmos'], biblioteket: ['ordbog', 'gaader', 'opdagelser'], ture: [] };
const ANTAL_TURE = 37; // rettes, når der kommer en ny tur
// ---------- Rækkefølgen og kravene (ren data) ----------
{
  const med = (...ider) => (id) => ider.includes(id);
  const ider = (l) => l.map((f) => f.id);
  const alle = () => true;
  const billede = (id) => new URL(`../billeder/ture/${id}.jpg`, import.meta.url);
  // Størrelsen står i JPEG-filens SOF-blok (FFC0 eller FFC2): højde og bredde fem byte efter
  const mål = (f) => { const b = readFileSync(f); for (let i = 2; i < b.length - 9; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] === 0xc0 || b[i + 1] === 0xc2) return `${b.readUInt16BE(i + 7)}×${b.readUInt16BE(i + 5)}`; return '?'; };
  const dårlige = ider(FORLØB).filter((id) => !existsSync(billede(id)) || statSync(billede(id)).size > 90000 || mål(billede(id)) !== '512×512');
  tjek('Ture: alle ture har et billede på højst 90 KB, beskåret til vinduet (512×512, billeder/ture/lav_ture.py)', dårlige.length === 0, dårlige.join());
  const mangler = LISTEN.filter((v) => { const f = new URL(`../billeder/verdener/${v.id}.webp`, import.meta.url), ord = v.tekst?.split(' ').length; return !(ord >= 3 && ord <= 8) || (v.id !== 'ture' && (!existsSync(f) || statSync(f).size > 30000)); });
  tjek('verdenerne: hver har en kort linje (3-8 ord) og et billede på højst 30 KB (Ture bruger turenes)', mangler.length === 0, mangler.map((v) => v.id).join());
  tjek(`turene: ${ANTAL_TURE}, hver én gang, og alle står i en verden`, FORLØB.length === ANTAL_TURE && new Set(ider(FORLØB)).size === ANTAL_TURE && VERDENER.flatMap((v) => tureIVerden(v)).length === ANTAL_TURE);
  const nr = (id) => ider(FORLØB).indexOf(id);
  tjek('kravene: hver tur står efter den, den bygger på, og før-linket i turen siger det samme', Object.entries(TUR_KRAV).every(([id, før]) => nr(før) >= 0 && nr(før) < nr(id))
    && FORLØB.every((f) => !f.før || (f.før.id === TUR_KRAV[f.id] && f.før.del === forløbMed(f.før.id).del)));
  tjek('turlinjen: en taget tur springes over, og Kernerne (ingen ture) får den næste i det hele taget', turTilVerden('rummet', med()).tur.id === 'overblik'
    && turTilVerden('rummet', med('overblik')).tur.id === 'staa-paa-maanerne' && turTilVerden('kerner', med('foerste-atom')).tur.id === 'striber' && turTilVerden('elektricitet', med('volt')).tur.id === 'batteri' && turTilVerden('elektricitet', med('volt', 'batteri')).tur.id === 'stregkode' && turTilVerden('elektricitet', med('volt', 'batteri', 'stregkode', 'naalen')).tur.id === 'foerste-atom');
  const igen = turTilVerden('rummet', alle);
  tjek('turlinjen: er alle ture taget, vises verdenens første igen', igen.igen && igen.tur.id === 'overblik' && turTilVerden('kerner', alle).igen);
  const start = ider(overraskBlandt(med()));
  tjek('"Overrask mig": kun ture, man ikke har taget og er klar til', !start.some((id) => TUR_KRAV[id]) && start.length === ANTAL_TURE - Object.keys(TUR_KRAV).length
    && ider(overraskBlandt(med('opskriften'))).includes('ordene') && !ider(overraskBlandt(med('opskriften'))).includes('opskriften') && !ider(overraskBlandt(med('opskriften'))).includes('fejlen')
    && overraskBlandt(alle).length === ANTAL_TURE);
  // Tager man altid "Næste tur", kommer man gennem alle uden at møde en, man ikke er klar til
  const taget = ['foerste-atom'];
  let klar = true;
  while (taget.length < ANTAL_TURE && klar) { const n = næsteTur(taget.at(-1), (id) => taget.includes(id)); klar = turKlar(n, (id) => taget.includes(id)) && !taget.includes(n.id); taget.push(n.id); }
  tjek('"Næste tur": kæden går gennem alle ture, og "Når atomer mødes" kommer efter "Dit første atom"', klar && næsteTur('foerste-atom', med()).id === 'molekyler' && næsteTur('kopien', med('kopien')).id === 'fejlen' && næsteTur(FORLØB.at(-1).id, alle).id === FORLØB[0].id, taget.join());
}

const størrelser = [
  ['pc', { viewport: { width: 1280, height: 800 } }],
  ['tablet', { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }],
  ['tlf', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
];
for (const [navn, opts] of størrelser) {
  const fejl = [];
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  const midt = () => p.evaluate(() => document.getElementById('menu').dataset.midt);
  const venMidt = async (id) => {
    try { await p.waitForFunction((i) => document.getElementById('menu').dataset.midt === i, id, { timeout: RINGEN }); } catch { /* tjekket nedenfor */ }
    return midt();
  };

  // Ny bruger
  await p.goto(`${ADRESSE}/?test#`);
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt);
  const start = await p.evaluate(() => {
    const menu = document.getElementById('menu');
    const vist = (el) => el && getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0;
    return {
      tilstand: menu.classList.contains('karrusel-tilstand'),
      orden: [...menu.querySelectorAll('.menukort > .verden')].map((k) => k.dataset.verden),
      dele: Object.fromEntries([...menu.querySelectorAll('.menukort > .verden')].map((k) => [k.dataset.verden, [...k.querySelectorAll('a.verden-knap')].map((a) => a.getAttribute('href').slice(1))])),
      løse: menu.querySelectorAll('.menukort > a').length,
      startHer: `${menu.querySelector('.tur-start').textContent}|${document.querySelectorAll('.start-her').length}`,
      sidst: menu.querySelectorAll('.verden-knap.sidst').length,
      knapper: [...menu.querySelectorAll('.verden.midt .verden-knap')].map((a) => a.getBoundingClientRect().height),
      kanNås: [...menu.querySelectorAll('.menukort > .verden')].filter((k) => !k.querySelector('.vi').inert).map((k) => k.dataset.verden).join(),
      navne: [...menu.querySelectorAll('.vi-navn')].map((x) => Math.round(x.getBoundingClientRect().top)), // (felterne bagved er rykket 6 px ned)
      linjer: [...menu.querySelectorAll('.vi-linje')].filter((x) => x.textContent.length > 10).length,
      gammelt: [...menu.querySelectorAll('.kort-fremgang, .kort, .næste-eventyr, .undertitel, .skala-tekst, .overrask-knap, .tk-portal, #menuStatus, #menuCitat')].length,
      ikoner: menu.querySelectorAll('.menu-ikon').length,
      sideBredde: document.documentElement.scrollWidth - innerWidth,
      rul: menu.scrollHeight - menu.clientHeight,
    };
  });
  tjek(`${navn}: karrusellen er slået til`, start.tilstand);
  tjek(`${navn}: ringen har de 8 verdener i rækkefølge`, start.orden.join() === VERDENER.join(), start.orden.join());
  tjek(`${navn}: hver verden har sine dele som knapper, og ingen kort står løst`, JSON.stringify(start.dele) === JSON.stringify(DELE) && start.løse === 0, JSON.stringify(start.dele));
  tjek(`${navn}: en ny bruger starter på Atomer (ikke Kernerne, der står først) med "Start her: Dit første atom" på turlinjen (og kun dér) og ingen sidste del`, (await midt()) === 'atomer' && /Start her:.*Dit første atom.*5 trin\|0$/.test(start.startHer) && start.sidst === 0, start.startHer);
  tjek(`${navn}: verdenen forrest har sine tre dele som knapper på mindst 44 px`, start.knapper.length === 3 && start.knapper.every((h) => h >= 43.9), start.knapper.join());
  tjek(`${navn}: kun knapperne i verdenen forrest kan nås med tabulatortasten (de andre felter er inert)`, start.kanNås === 'atomer', start.kanNås);
  tjek(`${navn}: alle verdeners navn står i samme højde, og alle har en kort linje`, Math.max(...start.navne) - Math.min(...start.navne) <= 7 && start.linjer === 8, JSON.stringify(start.navne));
  tjek(`${navn}: de gamle kort, gule piller, underteksten, skalaen, portalen og "Næste eventyr" er væk`, start.gammelt === 0, start.gammelt);
  tjek(`${navn}: docken har 8 ikoner`, start.ikoner === 8, start.ikoner);
  tjek(`${navn}: siden er ikke bredere end skærmen`, start.sideBredde <= 0, start.sideBredde);
  tjek(`${navn}: menuen skal ikke rulles`, start.rul <= 1, start.rul);
  // Ringen: vinduet forrest står i midten over sit navn, atomet over vinduet, delene over docken, og kun tre vinduer kan ses
  const ring = await p.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const rund = r('.verden.midt .verden-rund'), atom = r('#menuVindue'), dok = r('.menu-ikoner'), g = window.atomlabTest.karrusel.geo();
    return {
      midtX: rund.left + rund.width / 2 - innerWidth / 2,
      orden: r('.logo').top >= 0 && atom.top + atom.height / 2 < rund.top && rund.bottom <= r('.verden.midt .vi-navn').top + 1 && r('.verden.midt .verden-dele').bottom <= dok.top + 1,
      vinduer: [...document.querySelectorAll('.verden')].filter((k) => getComputedStyle(k.querySelector('.verden-vindue')).visibility === 'visible').map((k) => k.dataset.verden).join(),
      hentet: performance.getEntriesByType('resource').map((e) => e.name.match(/billeder\/(verdener|ture)\/(.*)\./)?.[2]).filter(Boolean).sort().join(),
      luft: r('.karrusel').top + g.cy - g.ry - r('.logo').bottom, // fra logoet til banens top (højkant: ingen tom plads øverst)
      højkant: innerHeight > innerWidth * 1.05,
    };
  });
  tjek(`${navn}: oppefra og ned: atomet, vinduet forrest (i midten), navnet, delene og docken`, Math.abs(ring.midtX) < 3 && ring.orden, JSON.stringify(ring));
  tjek(`${navn}: tre vinduer kan ses, og kun deres billeder er hentet`, ring.vinduer === 'kerner,atomer,kemi' && ring.hentet === 'atomer,kemi,kerner', JSON.stringify(ring));
  if (ring.højkant) tjek(`${navn}: på højkant går banen op under titlen (under 100 px luft, før ca. 210 px)`, ring.luft < 100, ring.luft);
  // Baggrunden (K2, K4): motivet for verdenen forrest toner ind, og de andre er skjult (Atomer: elektronskyerne)
  const vægte = () => p.evaluate(() => window.atomlabTest.karrusel.baggrund());
  await p.waitForFunction(() => window.atomlabTest.karrusel.baggrund().vægte.vaerksted > 0.999, null, { timeout: RINGEN }).catch(() => {});
  let bg = await vægte();
  const andre = (v, id) => Object.entries(v).filter(([k]) => k !== id).reduce((s, [, x]) => s + x, 0);
  tjek(`${navn}: baggrunden har ét motiv pr. verden og viser elektronskyerne og kun dem`, bg.synlig && bg.vægte.vaerksted > 0.999 && andre(bg.vægte, 'vaerksted') === 0 && Object.keys(bg.vægte).sort().join() === 'batteri,fusion,ild,liv,ordbog,solsystem,ture,vaerksted', JSON.stringify(bg));
  await p.screenshot({ path: `${UD}/${navn}-start.png` });

  // Træk: et roligt træk (holdt stille før man slipper) drejer ét kort, og et kast drejer flere.
  // Trækket starter på en af knapperne i kortet og må ikke åbne delen.
  const træk = async (andel) => {
    const { rx } = await p.evaluate(() => window.atomlabTest.karrusel.geo());
    const kort = await p.locator('#menu a[href="#vaerksted"]').boundingBox();
    const x = kort.x + kort.width / 2, y = kort.y + kort.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x - andel * rx * 0.75, y, { steps: 12 });
    await p.waitForTimeout(250);
    await p.mouse.up();
  };
  const ro = () => p.waitForFunction(() => window.atomlabTest.karrusel.stille(), null, { timeout: RINGEN }).catch(() => {});
  await træk(0.15);
  await ro();
  tjek(`${navn}: et roligt træk på under en fjerdedel kort falder tilbage`, (await midt()) === 'atomer', await midt());
  await træk(0.32);
  tjek(`${navn}: et roligt træk på godt en fjerdedel kort drejer Kemi frem (forsidens fund 6)`, (await venMidt('kemi')) === 'kemi', await midt());
  await ro();
  await p.click('.menu-ikon[data-verden="atomer"]');
  await venMidt('atomer');
  await ro();
  await træk(1);
  tjek(`${navn}: et roligt træk mod venstre drejer Kemi frem`, (await venMidt('kemi')) === 'kemi', await midt());
  tjek(`${navn}: … og åbner ingenting`, (await p.evaluate(() => location.hash)) === '');
  await ro();
  await p.click('.menu-ikon[data-verden="atomer"]');
  await venMidt('atomer');
  await ro();
  const før = await p.evaluate(() => window.atomlabTest.karrusel.pos());
  // Kastet sendes inde på siden: testbrowseren sender kun en musebevægelse hvert halve sekund
  await p.evaluate(async () => {
    const { rx } = window.atomlabTest.karrusel.geo();
    const k = document.querySelector('#menu .verden[data-verden="atomer"] .verden-rund');
    const r = k.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const send = (type, cx) => k.dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, clientX: cx, clientY: y, bubbles: true }));
    // 12 ms mellem bevægelserne, holdt i en løkke: setTimeout kom under belastning så sent, at kastet blev langsomt
    // og kun drejede ét kort (16. november 2026)
    const vent = () => { const t = performance.now(); while (performance.now() - t < 12); };
    send('pointerdown', x);
    for (let i = 1; i <= 4; i++) { vent(); send('pointermove', x - (i / 4) * 0.6 * rx * 0.75); }
    send('pointerup', x - 0.6 * rx * 0.75);
  });
  await ro();
  const efter = await p.evaluate(() => window.atomlabTest.karrusel.pos());
  tjek(`${navn}: et hurtigt kast drejer mere end ét kort`, efter - før >= 2, `${før} → ${efter}`);
  tjek(`${navn}: ringen falder på plads på et helt kort`, Number.isInteger(efter), efter);

  await p.click('.menu-ikon[data-verden="rummet"]');
  tjek(`${navn}: ikonet for Rummet drejer Rummet frem`, (await venMidt('rummet')) === 'rummet', await midt());
  await p.click('.menu-ikon[data-verden="atomer"]');
  tjek(`${navn}: ikonet for Atomer drejer Atomer frem`, (await venMidt('atomer')) === 'atomer', await midt());
  await ro();
  // Vinduet til siden drejer kun frem (vinduerne svæver, så klikket tvinges)
  await p.click('#menu .verden[data-verden="kerner"] .verden-rund', { force: true });
  tjek(`${navn}: tryk på Kernernes vindue til siden drejer Kernerne frem`, (await venMidt('kerner')) === 'kerner', await midt());
  tjek(`${navn}: … og åbner ingen del`, (await p.evaluate(() => location.hash)) === '');
  await ro();
  await p.click('#menu a[href="#reaktor"]', { force: true });
  let åbnet = true;
  try { await p.waitForFunction(() => location.hash === '#reaktor' && !document.getElementById('reaktor').classList.contains('skjult'), null, { timeout: 8000 }); } catch { åbnet = false; }
  tjek(`${navn}: tryk på Reaktorens knap i verdenen forrest åbner Reaktoren`, åbnet);
  tjek(`${navn}: baggrunden er skjult inde i Reaktoren`, !(await vægte()).synlig);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  tjek(`${navn}: tilbage i menuen står Kernerne forrest`, (await venMidt('kerner')) === 'kerner', await midt());
  tjek(`${navn}: den sidste del er gemt`, (await p.evaluate(() => localStorage.getItem('atomlabSidsteDel'))) === 'reaktor');
  tjek(`${navn}: Reaktorens knap er fremhævet (glød og prik) og kun den`, await p.evaluate(() => [...document.querySelectorAll('#menu .verden-knap.sidst')].map((a) => a.getAttribute('href')).join() === '#reaktor'));
  await p.waitForFunction(() => window.atomlabTest.karrusel.baggrund().vægte.fusion > 0.999, null, { timeout: RINGEN }).catch(() => {});
  bg = await vægte();
  tjek(`${navn}: tilbage i menuen viser baggrunden Kernernes motiv (stjernen)`, bg.synlig && bg.vægte.fusion > 0.999 && andre(bg.vægte, 'fusion') === 0, JSON.stringify(bg));

  if (navn === 'pc') {
    await p.keyboard.press('ArrowRight');
    tjek('pc: piletasten → drejer Atomer frem (Kernerne står før Atomer)', (await venMidt('atomer')) === 'atomer', await midt());
    const boks = await p.locator('#menu .karrusel').boundingBox();
    await p.mouse.move(boks.x + boks.width / 2, boks.y + 40);
    await p.mouse.wheel(0, 120);
    tjek('pc: musehjulet drejer ét kort (Kemi)', (await venMidt('kemi')) === 'kemi', await midt());
    await p.click('.menu-ikon[data-verden="kerner"]');
    await venMidt('kerner');
    await p.keyboard.press('ArrowLeft');
    tjek('pc: ringen går rundt: ← fra Kernerne giver Ture', (await venMidt('ture')) === 'ture', await midt());
    // Elektricitet har tre dele, og et tryk på hver knap åbner sin egen
    const åbnet = [];
    for (const del of DELE.elektricitet) {
      await p.click('.menu-ikon[data-verden="elektricitet"]');
      await venMidt('elektricitet');
      await ro();
      await p.click(`#menu .verden[data-verden="elektricitet"] a.verden-knap[href="#${del}"]`);
      if (await p.waitForFunction((d) => location.hash === `#${d}` && !document.getElementById(d).classList.contains('skjult'), del, { timeout: 60000, polling: 100 }).then(() => true, () => false)) åbnet.push(del);
      await p.evaluate(() => { location.hash = ''; });
      await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
    }
    tjek('pc: alle dele i Elektricitet åbner fra feltet (Volt og ampere, Batteriet, Lys og farver og Strøm og magneter)', åbnet.join() === 'volt,batteri,lys,strom', åbnet.join());
    tjek('pc: tilbage i menuen står Elektricitet forrest', (await venMidt('elektricitet')) === 'elektricitet', await midt());
  }

  // Den stille dok og boblen (js/menuboble.js, 25. december 2026): kun verdenen forrest lyser, og navnene kommer ved musen og Tab, ikke ved touch
  const boble = () => p.evaluate(() => { const e = document.querySelector('.menu-boble'); return getComputedStyle(e).visibility === 'visible' ? e.textContent : ''; });
  await p.click('.menu-ikon[data-verden="atomer"]');
  await venMidt('atomer');
  await ro();
  await p.waitForFunction(() => !document.querySelector('.menu-ikoner').getAnimations({ subtree: true }).length, null, { timeout: RINGEN }).catch(() => {});
  const dok = await p.evaluate(() => ({
    lyser: [...document.querySelectorAll('.menu-ikon')].filter((k) => getComputedStyle(k.querySelector('.kort-ikon')).opacity === '1').map((k) => k.dataset.verden).join(),
    navne: [...document.querySelectorAll('.menu-ikon')].every((k) => k.getAttribute('aria-label') && !k.title),
    linjer: [...document.querySelectorAll('a.verden-knap')].every((a) => document.getElementById(a.getAttribute('aria-describedby'))?.textContent.length > 5),
  }));
  tjek(`${navn}: kun Atomers ikon lyser i docken`, dok.lyser === 'atomer', dok.lyser);
  tjek(`${navn}: ikonernes navne og delenes linjer kan læses op, og browserens egen title er væk`, dok.navne && dok.linjer, JSON.stringify(dok));
  if (navn === 'pc') {
    await p.hover('.menu-ikon[data-verden="kemi"]');
    const overIkon = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), b = r('.menu-boble'), k = r('.menu-ikon[data-verden="kemi"]'); return b.bottom < k.top + k.height / 2 && Math.abs(b.left + b.width / 2 - k.left - k.width / 2) < 2; });
    tjek('pc: musen på et ikon viser verdenens navn over ikonet', (await boble()) === 'Kemi' && overIkon, await boble());
    await p.mouse.move(5, 400);
    tjek('pc: boblen forsvinder, når musen går væk', (await boble()) === '', await boble());
    await p.hover('.verden.midt a[href="#system"]');
    tjek('pc: musen på en del viser delens korte linje', (await boble()) === await p.evaluate(() => document.querySelector('a[href="#system"] .kort-tekst small').textContent) && (await boble()).length > 5, await boble());
    await p.keyboard.press('ArrowRight');
    await venMidt('kemi');
    const rest = await boble();
    tjek('pc: boblen hænger ikke fast, når ringen drejer', rest === '' || await p.evaluate((t) => [...document.querySelectorAll('.verden.midt a .kort-tekst small')].some((x) => x.textContent === t), rest), rest);
    await p.mouse.move(5, 400);
    await p.focus('.menu-ikon[data-verden="liv"]');
    await p.keyboard.press('Tab');
    const tab = await boble();
    await p.keyboard.press('Escape');
    tjek('pc: Tab viser også navnet, og Esc skjuler det', tab === 'Elektricitet' && (await boble()) === '', tab);
  } else {
    await p.tap('.menu-ikon[data-verden="kemi"]');
    await venMidt('kemi');
    await ro();
    tjek(`${navn}: et tryk med fingeren viser ingen boble`, (await boble()) === '', await boble());
  }

  // Turlinjen (js/turlinje.js)
  const linje = () => p.evaluate(() => document.querySelector('.tl-tekst').textContent);
  const landet = () => p.waitForFunction(() => window.atomlabTest.karrusel.stille() && !window.atomlabTest.karrusel.ture().løber, null, { timeout: RINGEN }).catch(() => {});
  await p.evaluate(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { 'foerste-atom': { taget: 1 }, overblik: { taget: 1 } } })));
  await p.reload();
  await p.click('.menu-ikon[data-verden="rummet"]');
  await venMidt('rummet');
  tjek(`${navn}: turlinjen følger ringen og springer en taget tur over`, /^Tur i Rummet:Stå på månerne\d trin$/.test(await linje()), await linje());
  await p.click('.menu-ikon[data-verden="biblioteket"]');
  await venMidt('biblioteket');
  tjek(`${navn}: … og viser en bog i Biblioteket`, /^Tur i Biblioteket:Den nye stjerne/.test(await linje()), await linje());
  // Ture: billedet er den næste turs, og turen står på turlinjens knap. "Overrask mig" lander på en ny
  await p.click('.menu-ikon[data-verden="ture"]');
  await venMidt('ture');
  await landet();
  const tureNu = () => p.evaluate(() => ({ ...window.atomlabTest.karrusel.ture(), midt: document.getElementById('menu').dataset.midt, hash: location.hash, linje: document.querySelector('.tl-tekst').textContent, tur: document.querySelector('.tur-start').dataset.tur,
    knapper: [...document.querySelectorAll('.verden.midt .verden-knap')].map((x) => x.dataset.ture).join(), alle: getComputedStyle(document.querySelector('.alle-ture-knap')).visibility }));
  const næste = næsteTur('overblik', (id) => ['foerste-atom', 'overblik'].includes(id)).id;
  await p.waitForFunction((id) => window.atomlabTest.karrusel.ture().billede === `billeder/ture/${id}.jpg`, næste, { timeout: RINGEN, polling: 100 }).catch(() => {});
  const n = await tureNu();
  tjek(`${navn}: Ture har tre knapper, og vinduet og turlinjen viser den samme tur (og "Alle ture" står kun ét sted)`, n.knapper === 'overrask,ture,fremgang' && n.tur === næste && n.billede?.includes(næste) && n.linje.startsWith(`Næste tur:${forløbMed(næste).titel}`) && n.alle !== 'visible', JSON.stringify(n));
  // Det første billede kan have et tidsstempel, der er lidt ældre end det forrige (dt < 0). Det må ikke stoppe løbet
  const ældre = await p.evaluate(async () => { const T = await import('/js/turekort.js'); document.querySelector('[data-ture="overrask"]').click(); try { T.opdaterTure(-0.004, 0, 1.6); return ''; } catch (e) { return e.message; } });
  tjek(`${navn}: "Overrask mig" tåler et billede med et for gammelt tidsstempel`, ældre === '', ældre);
  const undervejs = await tureNu();
  await landet();
  await p.waitForFunction(() => window.atomlabTest.karrusel.ture().billede?.includes(document.querySelector('.tur-start').dataset.tur), null, { timeout: RINGEN, polling: 100 }).catch(() => {});
  const o = await tureNu();
  const kanVælges = overraskBlandt((id) => ['foerste-atom', 'overblik'].includes(id)).map((f) => f.id);
  tjek(`${navn}: "Overrask mig" lander på en ny tur, man er klar til, og den starter ikke selv`, undervejs.løber && undervejs.tur === næste && o.midt === 'ture' && kanVælges.includes(o.tur) && o.tur !== næste && o.linje.startsWith(`Overraskelse:${forløbMed(o.tur).titel}`)
    && o.billede.includes(o.tur) && o.hash === '', JSON.stringify([undervejs, o]));
  // Kun turens eget billede står i vinduet bagefter (det forrige må ikke blive stående midt i, mens det toner ud)
  const midtI = await p.evaluate(() => [...document.querySelectorAll('.verden-ture img')].filter((x) => !x.style.transform || Math.abs(parseFloat(x.style.transform.slice(11))) < 5).map((x) => x.getAttribute('src')));
  tjek(`${navn}: ... og kun dens billede står midt i vinduet`, midtI.length === 1 && midtI[0] === o.billede, midtI.join());
  // På en langsom enhed er hvert billede 0,05 s. 72 af dem giver 3,599999999999995 s, og så må båndet ikke søge efter et billede efter det sidste
  const langsom = await p.evaluate(async () => { const T = await import('/js/turekort.js'); document.querySelector('[data-ture="overrask"]').click(); try { for (let i = 0; i < 73; i++) T.opdaterTure(0.05, 0, 1.6); return T.tureTest().løber ? 'løber stadig' : ''; } catch (e) { return e.message; } });
  tjek(`${navn}: "Overrask mig" lander også, når hvert billede tager 0,05 s`, langsom === '', langsom);
  // Går man fra menuen midt i det, er det stoppet, når man kommer igen
  await p.click('[data-ture="overrask"]');
  await p.evaluate(() => { document.querySelector('.tur-start').click(); document.querySelector('.verden-ture').click(); });
  const stadig = await tureNu();
  await p.evaluate(() => { location.hash = '#ordbog'; });
  await p.waitForFunction(() => document.getElementById('menu').classList.contains('skjult'));
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  await venMidt('ture');
  const ryddet = await tureNu();
  tjek(`${navn}: mens billederne skifter, starter hverken knappen eller vinduet en tur, og går man fra menuen, er det stoppet bagefter`, stadig.løber && stadig.hash === '' && !ryddet.løber && !(await p.evaluate(() => document.querySelector('.turlinje.løber, .verden-billede.løber'))), JSON.stringify([stadig, ryddet]));
  await landet();
  await p.click('.tur-start');
  // Delen skal være hentet og vist, for først da huskes den som den sidste (før stod man så ved turens verden)
  const inde = await p.waitForFunction((d) => location.hash === `#${d}` && document.getElementById('menu').classList.contains('skjult') && localStorage.getItem('atomlabSidsteDel') === d, forløbMed(ryddet.tur).del, { timeout: 60000, polling: 100 }).then(() => true, () => false);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  tjek(`${navn}: knappen starter turen, og bagefter kommer man tilbage til Ture (forsidens fund 9)`, inde && (await venMidt('ture')) === 'ture', `${inde} ${await midt()}`);
  await landet();
  // Vinduet: et tryk starter turen på knappen (24. december 2026), men et træk gør ikke, og de andre verdeners vinduer gør ingenting
  const rund = (id) => `#menu .verden[data-verden="${id}"] .verden-rund`;
  const tryk = (id) => (opts.hasTouch ? p.tap(rund(id), { force: true }) : p.click(rund(id), { force: true })); // vinduet svæver
  const iMenuen = () => p.evaluate(() => new Promise((f) => { requestAnimationFrame(() => requestAnimationFrame(() => f(location.hash === '' && !document.getElementById('menu').classList.contains('skjult')))); }));
  const v = await p.locator(rund('ture')).boundingBox();
  const [vx, vy] = [v.x + v.width / 2, v.y + v.height / 2];
  const trækket = [];
  for (const [dx, dy] of [[v.width * 0.12, 0], [0, v.height * 0.35]]) {
    await p.mouse.move(vx, vy);
    await p.mouse.down();
    await p.mouse.move(vx + dx, vy + dy, { steps: 6 });
    await p.waitForTimeout(250);
    await p.mouse.up();
    trækket.push(await iMenuen());
    await landet();
  }
  // Nogle browsere sender klikket til vinduet selv efter et træk
  trækket.push(await p.evaluate(([s, x, y]) => {
    const el = document.querySelector(s), send = (type, cx) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, clientX: cx, clientY: y, bubbles: true }));
    send('pointerdown', x); send('pointermove', x + 20); send('pointermove', x); send('pointerup', x); // tilbage igen, så ringen ikke får fart
    el.click();
    return location.hash === '';
  }, [rund('ture'), vx, vy]));
  await landet();
  tjek(`${navn}: et træk, der slutter på Tures vindue, starter ingen tur`, trækket.every(Boolean) && (await midt()) === 'ture', trækket.join());
  const andreVerdener = [];
  for (const id of navn === 'pc' ? VERDENER.slice(0, -1) : ['kerner', 'biblioteket']) {
    await p.click(`.menu-ikon[data-verden="${id}"]`);
    await venMidt(id);
    await landet();
    await tryk(id);
    if (!(await iMenuen()) || (await midt()) !== id) andreVerdener.push(id);
  }
  tjek(`${navn}: et tryk på en anden verdens vindue forrest gør ingenting`, andreVerdener.length === 0, andreVerdener.join());
  await tryk('ture'); // står til siden for Biblioteket
  tjek(`${navn}: står Ture til siden, drejer et tryk den kun frem`, (await venMidt('ture')) === 'ture' && (await iMenuen()), await midt());
  await landet();
  if (navn === 'pc') {
    // Hånden og den lysere kant, kun når Ture er forrest, og "Overrask mig" ikke er i gang
    const stil = () => p.evaluate((s) => { const c = getComputedStyle(document.querySelector(s)); return `${c.cursor} ${c.boxShadow.includes('0px 0px 0px 3px')}`; }, rund('ture'));
    const venStil = (s) => p.waitForFunction(([q, x]) => { const c = getComputedStyle(document.querySelector(q)); return `${c.cursor} ${c.boxShadow.includes('0px 0px 0px 3px')}` === x; }, [rund('ture'), s], { timeout: 15000, polling: 100 }).then(() => true, () => false);
    await p.mouse.move(vx, vy);
    const over = await venStil('pointer true');
    await p.evaluate(() => document.querySelector('[data-ture="overrask"]').click());
    const løber = await venStil('default false');
    tjek('pc: musen over Tures vindue giver en hånd og en lysere kant, men ikke under "Overrask mig"', over && løber, `${over} ${løber} ${await stil()}`);
    await landet();
  }
  const påKnappen = await p.evaluate(() => document.querySelector('.tur-start').dataset.tur);
  await tryk('ture');
  const fraVinduet = await p.waitForFunction((d) => location.hash === `#${d}` && document.querySelector(`#${d}.i-forløb .forløb-linje`) && localStorage.getItem('atomlabSidsteDel') === d, forløbMed(påKnappen).del, { timeout: 60000, polling: 100 }).then(() => true, () => false);
  const turen = await p.evaluate(() => document.querySelector('.i-forløb .forløb-linje')?.textContent ?? '');
  tjek(`${navn}: et tryk i Tures vindue starter turen på knappen`, fraVinduet && turen.includes(forløbMed(påKnappen).titel), `${påKnappen} ${turen.slice(0, 120)}`);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  await venMidt('ture');
  await landet();
  await p.click('[data-ture="ture"]');
  const ture = await p.evaluate(() => ({
    ider: [...document.querySelectorAll('#tureListe .fremgang-forløb')].map((l) => l.dataset.forloeb), verdener: [...document.querySelectorAll('#tureListe .fremgang-verden')].map((l) => l.dataset.verden),
    lave: [...document.querySelectorAll('#tureListe button, .ture-fane')].filter((x) => x.getBoundingClientRect().height < 44).length,
    taget: [...document.querySelectorAll('#tureListe .færdig[data-forloeb]')].map((l) => l.dataset.forloeb).join(), fremgang: document.getElementById('fremgangDel').hidden,
    nulstil: (() => { const d = document.querySelector('#dinFremgang .dialog').getBoundingClientRect(), k = document.getElementById('nulstilKnap').getBoundingClientRect(); return k.height >= 44 && k.bottom < d.bottom && document.getElementById('nulstilValg').hidden; })(),
  }));
  tjek(`${navn}: "↺ Nulstil …" kan ses øverst uden at rulle`, ture.nulstil);
  tjek(`${navn}: "Alle ture" har alle ture og de ni bøger efter verden, med ✓ ved de tagne`, ture.ider.join() === FORLØB.map((f) => f.id).join() && byggede().filter((x) => x.forløb).length === 9 && byggede().every((x) => !x.forløb || ture.ider.includes(x.forløb))
    && ture.verdener.join() === 'atomer,kemi,liv,elektricitet,rummet,biblioteket' && ture.lave === 0 && ture.taget === 'foerste-atom,overblik' && ture.fremgang, JSON.stringify(ture));
  await p.keyboard.press('Escape');
  await p.click('.menu-ikon[data-verden="elektricitet"]');
  await landet();
  await p.click('.tur-start');
  let iGang = true;
  try { await p.waitForFunction(() => location.hash === '#volt' && document.querySelector('#volt.i-forløb .forløb-linje'), null, { timeout: 60000 }); } catch { iGang = false; }
  tjek(`${navn}: et tryk på turlinjen starter turen (Volt og ampere)`, iGang);
  await p.evaluate(() => { location.hash = ''; });

  // En klaret del får ✓, og "Din fremgang" viser tallene
  await p.evaluate(async () => {
    const { OPGAVER_BATTERI, OPGAVER_FUSION } = await import('./js/data/opgaver.js'); // opgaverne ligger i js/data/ siden 10a
    const opgaver = Object.fromEntries([...OPGAVER_BATTERI, ...OPGAVER_FUSION].map((o) => [o.id, 1]));
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver, opdaget: [1, 2] }));
    localStorage.removeItem('atomlabKosmosSet'); // "Overrask mig" kan have valgt turen i Kosmos ovenfor, og så er ét fænomen besøgt
  });
  const menuKlar = async () => { await p.reload(); await p.waitForFunction(() => document.getElementById('menu').dataset.midt && !document.getElementById('henter')); };
  // Elektricitet: Batteriets opgaver er klaret, men turene i Volt og ampere, Lys og farver og Strøm og magneter mangler, så verdenen har intet ✓ endnu
  await menuKlar();
  const halv = await p.evaluate(() => ({ batteri: document.querySelector('#menu a[href="#batteri"]').classList.contains('klaret'), lys: document.querySelector('#menu a[href="#lys"]').classList.contains('klaret'),
    verden: document.querySelector('#menu .verden[data-verden="elektricitet"]').classList.contains('klaret'), ikon: document.querySelector('.menu-ikon[data-verden="elektricitet"]').classList.contains('klaret') }));
  tjek(`${navn}: er kun Batteriet klaret, har Elektricitet intet ✓ endnu`, halv.batteri && !halv.lys && !halv.verden && !halv.ikon, JSON.stringify(halv));
  await p.evaluate(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ ...JSON.parse(localStorage.getItem('atomlabFremgang')), forløb: { volt: { taget: 1 }, stregkode: { taget: 1 }, naalen: { taget: 1 } } })));
  await menuKlar();
  const klaret = await p.evaluate(() => {
    const efter = (el) => getComputedStyle(el, '::after').content;
    const knap = (id) => document.querySelector(`#menu a[href="#${id}"]`);
    const verden = (id) => document.querySelector(`#menu .verden[data-verden="${id}"]`);
    const ikon = (id) => document.querySelector(`.menu-ikon[data-verden="${id}"]`);
    return {
      fusion: knap('fusion').classList.contains('klaret') && efter(knap('fusion').querySelector('.kort-tekst strong')).includes('✓'),
      reaktor: knap('reaktor').classList.contains('klaret'),
      elektricitet: verden('elektricitet').classList.contains('klaret') && ['.verden-navn', '.vi-navn'].every((s) => efter(verden('elektricitet').querySelector(s)).includes('✓')) && ikon('elektricitet').classList.contains('klaret'),
      kerner: verden('kerner').classList.contains('klaret') || ikon('kerner').classList.contains('klaret'),
      kernerTegn: efter(verden('kerner').querySelector('.verden-navn')),
    };
  });
  tjek(`${navn}: Stjerneovnen er klaret og har ✓ på sin knap`, klaret.fusion, JSON.stringify(klaret));
  tjek(`${navn}: Elektricitet (alle dele klaret) har ✓ ved navnet og i docken`, klaret.elektricitet, JSON.stringify(klaret));
  tjek(`${navn}: Kernerne har intet ✓, fordi Reaktoren ikke er klaret`, !klaret.reaktor && !klaret.kerner && !klaret.kernerTegn.includes('✓'), JSON.stringify(klaret));
  await p.click('.alle-ture-knap');
  await p.click('#faneFremgang');
  const dialog = await p.evaluate(() => {
    const linje = (id) => document.querySelector(`#fremgangListe [data-del="${id}"]`);
    return {
      vist: !document.getElementById('dinFremgang').classList.contains('skjult') && !document.getElementById('fremgangDel').hidden && document.getElementById('tureDel').hidden && document.getElementById('nulstilKnap').getBoundingClientRect().height > 0,
      linjer: [...document.querySelectorAll('#fremgangListe li[data-del]')].map((l) => l.dataset.del),
      grupper: [...document.querySelectorAll('#fremgangListe li[data-verden]')].map((l) => l.dataset.verden + (l.classList.contains('færdig') ? '✓' : '')),
      først: document.querySelector('#fremgangListe li').dataset.verden,
      batteri: linje('batteri').textContent,
      batteriFærdig: linje('batteri').classList.contains('færdig'),
      system: linje('system').textContent,
      kosmos: linje('kosmos').textContent,
      ialt: document.getElementById('fremgangIalt').textContent,
    };
  });
  tjek(`${navn}: "Din fremgang" åbner bag fanen, også med "↺ Nulstil …"`, dialog.vist);
  tjek(`${navn}: … med alle dele undtagen Ordbogen i verdenernes rækkefølge`, dialog.linjer.join() === Object.values(DELE).flat().filter((d) => !UDEN_FREMGANG.includes(d)).join(), dialog.linjer.join());
  tjek(`${navn}: … samlet under verdenerne (uden Biblioteket), og Elektricitet er færdig`, dialog.grupper.join() === 'kerner,atomer,kemi,liv,elektricitet✓,rummet' && dialog.først === 'kerner', dialog.grupper.join());
  tjek(`${navn}: … Batteriet er færdigt`, dialog.batteriFærdig && /✓ (\d+) af \1 opgaver/.test(dialog.batteri), dialog.batteri);
  tjek(`${navn}: … grundstofferne og Kosmos`, dialog.system.includes('2 af 118 opdaget') && /0 af \d+ besøgt/.test(dialog.kosmos), `${dialog.system} | ${dialog.kosmos}`);
  tjek(`${navn}: … og opgaverne i alt`, /^I alt \d+ af \d+ opgaver klaret/.test(dialog.ialt), dialog.ialt);
  await p.screenshot({ path: `${UD}/${navn}-fremgang.png` });
  await p.keyboard.press('Escape');
  tjek(`${navn}: Esc lukker "Din fremgang"`, await p.evaluate(() => document.getElementById('dinFremgang').classList.contains('skjult')));

  // "↺ Nulstil …": kun turene, og så alt undtagen indstillingerne. Siger man nej, sker der ingenting
  if (navn === 'pc') {
    const fyld = { atomlabFremgang: JSON.stringify({ opgaver: { x: 1 }, opdaget: [1, 2], forløb: { ild: { taget: 1 } } }), atomlabGaader: '{"sorthul":1}', atomlabOpdagelserGaader: '{"huygens":1}', atomlabGaaderSkinne: '1', atomlabKosmosSet: '["sorthul"]', atomlabLyd: 'fra', atomlabGrafik: 'normal', atomlabPaneler: '{"ild":{"venstre":true}}' };
    await p.evaluate((f) => { for (const [n, v] of Object.entries(f)) localStorage.setItem(n, v); }, fyld);
    await p.reload();
    const nulstil = async (hvad, ja) => {
      await p.click('.alle-ture-knap');
      await p.click('#nulstilKnap');
      let besked = '';
      p.once('dialog', (d) => { besked = d.message(); return ja ? d.accept() : d.dismiss(); });
      const hentes = ja ? p.waitForEvent('load') : null;
      await p.click(`[data-nulstil="${hvad}"]`);
      await hentes;
      await p.waitForFunction(() => document.getElementById('menu')?.dataset.midt);
      if (!ja) await p.keyboard.press('Escape');
      return { besked, ...(await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((n) => [n, localStorage.getItem(n)])))) };
    };
    const nej = await nulstil('alt', false);
    tjek('pc: Nulstil spørger først, og et nej sletter ingenting', nej.besked.includes('grundstoffer') && Object.entries(fyld).every(([n, v]) => nej[n] === v), JSON.stringify(nej));
    const kun = await nulstil('ture', true);
    const f = JSON.parse(kun.atomlabFremgang);
    tjek('pc: "Kun turene" sletter kun turene', !Object.keys(f.forløb).length && f.opgaver.x === 1 && f.opdaget.length === 2 && Object.entries(fyld).every(([n, v]) => n === 'atomlabFremgang' || kun[n] === v), JSON.stringify(kun));
    const alt = await nulstil('alt', true);
    const g = JSON.parse(alt.atomlabFremgang);
    tjek('pc: "Alt" sletter også Gåderne og bøgernes gåder, men ikke lyd, grafik og paneler', !Object.keys(g.opgaver).length && !g.opdaget.length && !['atomlabGaader', 'atomlabOpdagelserGaader', 'atomlabGaaderSkinne', 'atomlabKosmosSet'].some((n) => n in alt)
      && ['atomlabLyd', 'atomlabGrafik', 'atomlabPaneler'].every((n) => alt[n] === fyld[n]), JSON.stringify(alt));
  }
  tjek(`${navn}: ingen konsolfejl`, fejl.length === 0, fejl.join('\n'));
  await ctx.close();
}
// Jeres skærme (med browserens linjer trukket fra): alt kan ses uden at rulle, intet dækker noget andet, og alle knapper er mindst 44 px.
// Den rolige udgave (reducer bevægelse): "Overrask mig" viser turen med det samme.
for (const [w, h, antal] of [[1920, 1080, 5], [1536, 730, 3], [1280, 700, 3], [800, 1160, 3], [412, 780, 3], [360, 640, 3], [892, 380, 3], [740, 360, 3]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const fejl = [];
  await p.goto(`${ADRESSE}/?test#`);
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt && !document.getElementById('henter'));
  for (const verden of ['atomer', 'elektricitet', 'biblioteket', 'ture']) {
    await p.click(`.menu-ikon[data-verden="${verden}"]`);
    await p.waitForFunction((v) => document.getElementById('menu').dataset.midt === v, verden, { timeout: RINGEN }).catch(() => fejl.push(`${verden} kom ikke frem`));
    fejl.push(...await p.evaluate(([v, antal]) => {
      const f = [], r = (e) => (typeof e === 'string' ? document.querySelector(e) : e).getBoundingClientRect();
      const tekst = (e) => { const o = document.createRange(); o.selectNodeContents(typeof e === 'string' ? document.querySelector(e) : e); return o.getBoundingClientRect(); };
      const rammer = (a, b) => a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1;
      const synlig = (e) => getComputedStyle(e).visibility === 'visible' && e.getClientRects().length;
      const rund = r('.verden.midt .verden-rund'), dok = r('.menu-ikoner'), navn = tekst('.verden.midt .vi-navn'), linje = tekst('.verden.midt .vi-linje');
      const knapper = [...document.querySelectorAll('.verden.midt .verden-knap, .turlinje button, .menu-ikon, .menu-hjørne :is(button, a)')].filter(synlig);
      // Trykfladen kan gå ud over den synlige kant (hjørnets knapper). På telefoner er docken lidt smallere (42 px på 360 px)
      for (const k of knapper) {
        const [x, y] = [r(k).left + r(k).width / 2, r(k).top + r(k).height / 2], bred = k.matches('.menu-ikon') && innerWidth < 400 ? 19.5 : 21;
        if (![[-bred, 0], [bred, 0], [0, -21], [0, 21]].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy)?.closest('button, a') === k)) f.push(`${v}: ${k.getAttribute('aria-label') ?? k.textContent.trim()} har en for lille trykflade`);
      }
      const ting = { logoet: tekst('.logo'), vinduet: rund, navnet: navn, linjen: linje, docken: dok, turen: r('.tur-start'), ...Object.fromEntries([...document.querySelectorAll('.verden.midt .verden-knap')].map((k) => [k.textContent.trim(), r(k)])), hjælpen: r('#menuHjælpKnap'), introen: r('.se-intro') };
      const navne = Object.keys(ting);
      navne.forEach((a, i) => {
        const t = ting[a];
        if (t.left < -1 || t.right > innerWidth + 1 || t.top < -1 || t.bottom > innerHeight + 1) f.push(`${v}: ${a} er uden for skærmen`);
        for (const b of navne.slice(i + 1)) if (rammer(t, ting[b])) f.push(`${v}: ${a} og ${b} rammer hinanden`);
      });
      // Naboerne: navnene er på skærmen og fri af vinduet forrest og navnet under det
      const naboer = [...document.querySelectorAll('.verden:not(.midt)')].filter((k) => synlig(k.querySelector('.verden-vindue')));
      for (const k of naboer) {
        const e = k.querySelector('.verden-navn'), t = tekst(e);
        if (Number(e.style.opacity) > 0.5 && (t.left < 0 || t.right > innerWidth || rammer(t, rund) || rammer(t, navn) || rammer(t, linje) || rammer(t, dok))) f.push(`${v}: navnet ${e.textContent} er skåret af eller dækket`);
      }
      if (naboer.length + 1 !== antal) f.push(`${v}: ${naboer.length + 1} vinduer`);
      const t = tekst('.tl-tekst'), k = r('.tur-start');
      if (t.left < k.left + 8 || t.right > k.right - 8 || t.height > k.height) f.push(`${v}: turens tekst er for lang`);
      if (Math.abs(dok.top - (window.dokTop ??= dok.top)) > 1) f.push(`${v}: docken flytter sig`);
      if (document.getElementById('menu').scrollHeight > innerHeight + 1) f.push(`${v}: menuen ruller`);
      const atom = r('#menuVindue');
      if (atom.width < 100 || atom.top + atom.height / 2 > rund.top) f.push(`${v}: atomet kan ikke ses (${Math.round(atom.width)} px)`);
      return f;
    }, [verden, antal]));
  }
  const før = await p.evaluate(() => window.atomlabTest.karrusel.ture().tur);
  await p.click('[data-ture="overrask"]');
  const efter = await p.evaluate(() => window.atomlabTest.karrusel.ture());
  if (efter.tur === før || efter.løber) fejl.push(`"Overrask mig" med reducer bevægelse: ${før} → ${JSON.stringify(efter)}`);
  tjek(`${w}×${h}: ${antal} vinduer, alt kan ses, intet dækker noget andet, og alle trykflader er store nok`, fejl.length === 0, fejl.join(' | '));
  await ctx.close();
}
// Langsom start: browserens tidsstempel til det første billede kan være ældre end performance.now() (siden var optaget
// imens). Her er det 3 s ældre. Uden den nedre grænse for dt i scene3d.js blev motivets vægt ca. 40, og baggrunden kridhvid.
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.motivVægte = [];
    const org = window.requestAnimationFrame.bind(window), set = new Set();
    window.requestAnimationFrame = (f) => org((t) => {
      const ny = !set.has(f);
      set.add(f);
      f(ny ? t - 3000 : t);
      const v = window.atomlabTest?.karrusel?.baggrund().vægte;
      if (v) window.motivVægte.push(Math.max(0, ...Object.values(v)));
    });
  });
  await p.goto(`${ADRESSE}/?test#`);
  await p.waitForFunction(() => window.motivVægte.length > 20, null, { timeout: RINGEN }).catch(() => {});
  const v = await p.evaluate(() => window.motivVægte);
  tjek('langsom start: baggrunden toner ind fra 0 og bliver aldrig for lys, når det første tidsstempel er for gammelt', v.length > 20 && Math.max(...v) <= 1, `${v.length} billeder, største vægt ${Math.max(...v)}`);
  await ctx.close();
}
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
