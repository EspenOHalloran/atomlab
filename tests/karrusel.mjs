// Menuen som en karrusel (standard siden K3, js/karrusel.js, docs/plan-menu.md og docs/plan-verdener.md):
// verdenerne i ringen (K4) med delene som knapper i kortet, ringen (kortet forrest i midten, atomet over det), træk og kast,
// docken med verdenerne, tryk på en verden til siden, tastatur, musehjul og at ringen går rundt, en verden med én del,
// start på verdenen for den del, man sidst var i (med delen fremhævet), ✓ på en del og en verden, "Din fremgang"
// samlet under verdenerne, turlinjen (js/turlinje.js: den næste tur i verdenen forrest, "Overrask mig" og "Alle ture"),
// Ture-kortet (js/turekort.js: pladsen, rouletten, Start og billederne) og "↺ Nulstil …" (kun turene eller alt),
// rækkefølgen og kravene i js/data/forloeb/liste.js (i Node), og at det gamle gitter, de gule piller, tallene, citatet og "Næste eventyr" er væk (K3).
import { existsSync, statSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { FORLØB, TUR_KRAV, forløbMed, næsteTur, overraskBlandt, tureIVerden, turKlar, turTilVerden } from '../js/data/forloeb/liste.js';
import { byggede } from '../js/data/opdagelser.js';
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
const DELE = { kerner: ['fusion', 'reaktor'], atomer: ['vaerksted', 'system', 'kvante'], kemi: ['molekyler', 'ild'], liv: ['liv', 'begyndelsen'], elektricitet: ['batteri', 'lys', 'strom'], rummet: ['solsystem', 'kosmos'], biblioteket: ['ordbog', 'gaader', 'opdagelser'], ture: [] };
const ANTAL_TURE = 31; // rettes, når der kommer en ny tur
// ---------- Rækkefølgen og kravene (ren data) ----------
{
  const med = (...ider) => (id) => ider.includes(id);
  const ider = (l) => l.map((f) => f.id);
  const alle = () => true;
  const billede = (id) => new URL(`../billeder/ture/${id}.jpg`, import.meta.url);
  const dårlige = ider(FORLØB).filter((id) => !existsSync(billede(id)) || statSync(billede(id)).size > 90000);
  tjek('Ture-kortet: alle ture har et billede på højst 90 KB', dårlige.length === 0, dårlige.join());
  tjek(`turene: ${ANTAL_TURE}, hver én gang, og alle står i en verden`, FORLØB.length === ANTAL_TURE && new Set(ider(FORLØB)).size === ANTAL_TURE && VERDENER.flatMap((v) => tureIVerden(v)).length === ANTAL_TURE);
  const nr = (id) => ider(FORLØB).indexOf(id);
  tjek('kravene: hver tur står efter den, den bygger på, og før-linket i turen siger det samme', Object.entries(TUR_KRAV).every(([id, før]) => nr(før) >= 0 && nr(før) < nr(id))
    && FORLØB.every((f) => !f.før || (f.før.id === TUR_KRAV[f.id] && f.før.del === forløbMed(f.før.id).del)));
  tjek('turlinjen: en taget tur springes over, og Kernerne (ingen ture) får den næste i det hele taget', turTilVerden('rummet', med()).tur.id === 'overblik'
    && turTilVerden('rummet', med('overblik')).tur.id === 'staa-paa-maanerne' && turTilVerden('kerner', med('foerste-atom')).tur.id === 'striber' && turTilVerden('elektricitet', med('batteri')).tur.id === 'stregkode' && turTilVerden('elektricitet', med('batteri', 'stregkode')).tur.id === 'naalen' && turTilVerden('elektricitet', med('batteri', 'stregkode', 'naalen')).tur.id === 'foerste-atom');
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
  tjek('"Næste tur": kæden går gennem alle ture, og "Når atomer mødes" kommer efter "Dit første atom"', klar && næsteTur('foerste-atom', med()).id === 'molekyler' && næsteTur('kopien', med('kopien')).id === 'fejlen' && næsteTur('lige-hurtigt', alle).id === 'foerste-atom', taget.join());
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
      knapper: [...menu.querySelectorAll('.verden[data-verden="atomer"] .verden-knap')].map((a) => ({ hel: a.classList.contains('verden-hel'), h: a.getBoundingClientRect().height, tab: a.tabIndex })),
      bagved: [...menu.querySelectorAll('.verden[data-verden="kerner"] .verden-knap')].map((a) => a.tabIndex),
      hele: menu.querySelectorAll('.verden-hel').length, // ét link over hele kortet er kun til en verden med én del (ingen lige nu)
      højder: [...menu.querySelectorAll('.menukort > .verden:not(.ture-kort)')].map((k) => k.offsetHeight),
      gammelt: [...menu.querySelectorAll('.kort-fremgang, .kort, .næste-eventyr, #menuStatus, #menuCitat')].length,
      ikoner: menu.querySelectorAll('.menu-ikon').length,
      sideBredde: document.documentElement.scrollWidth - innerWidth,
      rul: menu.scrollHeight - menu.clientHeight,
    };
  });
  tjek(`${navn}: karrusellen er slået til`, start.tilstand);
  tjek(`${navn}: ringen har de 8 verdener i rækkefølge`, start.orden.join() === VERDENER.join(), start.orden.join());
  tjek(`${navn}: hver verden har sine dele som knapper, og ingen kort står løst`, JSON.stringify(start.dele) === JSON.stringify(DELE) && start.løse === 0, JSON.stringify(start.dele));
  tjek(`${navn}: en ny bruger starter på Atomer (ikke Kernerne, der står først) med "Start her: Dit første atom" på turlinjen (og kun dér) og ingen sidste del`, (await midt()) === 'atomer' && /Start her:.*Dit første atom.*5 trin\|0$/.test(start.startHer) && start.sidst === 0, start.startHer);
  tjek(`${navn}: knapperne i verdenen forrest er store nok til en finger og kan nås med tabulatortasten`, start.knapper.length === 3 && start.knapper.every((k) => !k.hel && k.h >= 40 && k.tab === 0), JSON.stringify(start.knapper));
  tjek(`${navn}: knapperne i en verden til siden kan ikke nås med tabulatortasten`, start.bagved.length === 2 && start.bagved.every((t) => t === -1), JSON.stringify(start.bagved));
  tjek(`${navn}: alle verdener har mindst to dele, så intet link dækker hele kortet`, start.hele === 0, start.hele);
  tjek(`${navn}: alle verdenerne er lige høje (Ture-kortet har sin egen højde)`, new Set(start.højder).size === 1, start.højder.join());
  tjek(`${navn}: ingen gule piller, linje med tal, citat, "Næste eventyr" eller gamle kort (K3)`, start.gammelt === 0, JSON.stringify(start));
  tjek(`${navn}: docken har 8 ikoner`, start.ikoner === 8, start.ikoner);
  tjek(`${navn}: siden er ikke bredere end skærmen`, start.sideBredde <= 0, start.sideBredde);
  tjek(`${navn}: menuen skal ikke rulles`, start.rul <= 1, start.rul);
  // Ringen: kortet forrest står i midten over docken, atomet står over kortet forrest, og kun 5 kort er synlige
  const ring = await p.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const forrest = r(document.querySelector('#menu .verden[data-verden="atomer"]'));
    const dok = r(document.querySelector('.menu-ikoner'));
    const atom = r(document.getElementById('menuVindue'));
    return {
      midtX: forrest.left + forrest.width / 2 - innerWidth / 2,
      overDok: forrest.bottom <= dok.top + 1,
      inde: forrest.top >= 0 && forrest.left >= 0 && forrest.right <= innerWidth,
      atomOver: atom.top + atom.height / 2 < forrest.top,
      skjulte: [...document.querySelectorAll('#menu .menukort > .verden')].filter((k) => k.style.visibility === 'hidden').length,
      // Afstanden fra undertitlen til toppen af elektronbanen (højkant: ingen tom plads øverst)
      luft: (() => { const g = window.atomlabTest.karrusel.geo(); return r(document.querySelector('.karrusel')).top + g.cy - g.ry - r(document.querySelector('#menu .undertitel')).bottom; })(),
      højkant: innerHeight > innerWidth * 1.05,
    };
  });
  tjek(`${navn}: kortet forrest står i midten, over docken og helt på skærmen`, Math.abs(ring.midtX) < 6 && ring.overDok && ring.inde, JSON.stringify(ring));
  tjek(`${navn}: atomet står over kortet forrest`, ring.atomOver, JSON.stringify(ring));
  tjek(`${navn}: de 5 verdener bagerst (bag atomet) er skjult`, ring.skjulte === 5, ring.skjulte);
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
    const k = document.querySelector('#menu .verden[data-verden="atomer"] .verden-ikon');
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
  // En verden til siden åbner ikke en del, men drejer frem, også når man rammer en af dens knapper (kortene svæver, så klikket tvinges)
  await p.click('#menu a[href="#reaktor"]', { force: true });
  tjek(`${navn}: tryk på Reaktorens knap i Kernerne til siden drejer Kernerne frem`, (await venMidt('kerner')) === 'kerner', await midt());
  tjek(`${navn}: … og åbner ikke Reaktoren`, (await p.evaluate(() => location.hash)) === '');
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
    tjek('pc: alle dele i Elektricitet åbner fra kortet (Batteriet, Lys og farver og Strøm og magneter)', åbnet.join() === 'batteri,lys,strom', åbnet.join());
    tjek('pc: tilbage i menuen står Elektricitet forrest', (await venMidt('elektricitet')) === 'elektricitet', await midt());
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
  tjek(`${navn}: underteksten er væk, når man kommer igen (fund 10)`, await p.evaluate(() => getComputedStyle(document.querySelector('#menu .undertitel')).display === 'none'));
  await landet();
  await p.click('.overrask-knap');
  await landet();
  const kortet = () => p.evaluate(() => ({ ...window.atomlabTest.karrusel.ture(), midt: document.getElementById('menu').dataset.midt, hash: location.hash, navn: document.querySelector('.tk-navn').textContent,
    nu: [...document.querySelectorAll('.tk-lys i')].map((x, i) => (x.classList.contains('nu') ? i : -1)).filter((i) => i >= 0).join(), taget: document.querySelectorAll('.tk-lys .taget').length,
    knapper: [...document.querySelectorAll('.tk-knapper button')].map((x) => x.tabIndex).join(), under: getComputedStyle(document.querySelector('.tl-alle')).display !== 'none' && getComputedStyle(document.querySelector('.tur-start')).display === 'none' }));
  const o = await kortet();
  const kanVælges = overraskBlandt((id) => ['foerste-atom', 'overblik'].includes(id)).map((f) => f.id);
  tjek(`${navn}: "Overrask mig" drejer hen til Ture-kortet, lyset lander på en tur, man er klar til, og den starter ikke selv`, o.midt === 'ture' && kanVælges.includes(o.tur) && o.tur !== 'staa-paa-maanerne' && o.navn === forløbMed(o.tur).titel
    && FORLØB[Number(o.nu)].id === o.tur && o.taget === 2 && o.hash === '', JSON.stringify(o));
  tjek(`${navn}: … knapperne kan nås med tabulatortasten, og under ringen står "Alle ture" i stedet for turen`, o.knapper === '0,0' && o.under, JSON.stringify(o));
  // Går man fra menuen, mens lyset løber de sidste skridt, er kortet ryddet, når man kommer igen
  await p.click('.tk-bland');
  const midtI = await p.waitForFunction(() => document.querySelector('.ture-kort.næsten'), null, { timeout: RINGEN, polling: 50 }).then(() => true, () => false);
  await p.evaluate(() => { location.hash = '#ordbog'; });
  await p.waitForFunction(() => document.getElementById('menu').classList.contains('skjult'));
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  const ryddet = await p.evaluate(() => ({ klasse: document.querySelector('.ture-kort').className, optaget: document.querySelector('.tk-tekst').hasAttribute('aria-busy') }));
  tjek(`${navn}: går man fra menuen midt i "Overrask mig", er kortet ryddet bagefter`, midtI && !/næsten|løber/.test(ryddet.klasse) && !ryddet.optaget, JSON.stringify({ midtI, ...ryddet }));
  await p.click('.menu-ikon[data-verden="ture"]');
  await landet();
  o.tur = (await kortet()).tur; // turen i portalen er en ny nu
  // Et tryk på Start, mens kortet står til siden, må kun dreje det frem
  await p.click('.menu-ikon[data-verden="biblioteket"]');
  await landet();
  await p.evaluate(() => document.querySelector('.tk-start').click());
  await p.waitForTimeout(600);
  const side = await kortet();
  tjek(`${navn}: et tryk på Start på Ture-kortet til siden drejer det kun frem`, (await venMidt('ture')) === 'ture' && side.hash === '' && (await kortet()).hash === '', JSON.stringify(side));
  await landet();
  await p.click('.tk-start');
  const startet = await p.waitForFunction((d) => location.hash === `#${d}`, forløbMed(o.tur).del, { timeout: 60000 }).then(() => true, () => false);
  tjek(`${navn}: Start på Ture-kortet åbner turens del`, startet, o.tur);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  const tilbage = await p.waitForFunction(() => !document.querySelector('.ture-kort.åbner'), null, { timeout: RINGEN }).then(() => true, () => false);
  tjek(`${navn}: går man tilbage, før delen er hentet, er portalen lille igen (den stod før over hele menuen)`, tilbage);
  await landet();
  await p.click('.tk-start');
  // Delen skal være hentet og vist, for først da huskes den som den sidste (før stod man så ved turens verden)
  const inde = await p.waitForFunction(() => document.getElementById('menu').classList.contains('skjult') && localStorage.getItem('atomlabSidsteDel') === location.hash.slice(1), null, { timeout: 60000, polling: 100 }).then(() => true, () => false);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => !document.getElementById('menu').classList.contains('skjult'));
  tjek(`${navn}: efter en tur fra Ture-kortet kommer man tilbage til Ture-kortet (forsidens fund 9)`, inde && (await midt()) === 'ture', `${inde} ${await midt()}`);
  await p.click('.menu-ikon[data-verden="ture"]');
  await landet();
  await p.click('.tl-alle');
  const ture = await p.evaluate(() => ({
    ider: [...document.querySelectorAll('#tureListe .fremgang-forløb')].map((l) => l.dataset.forloeb), verdener: [...document.querySelectorAll('#tureListe .fremgang-verden')].map((l) => l.dataset.verden),
    lave: [...document.querySelectorAll('#tureListe button, .ture-fane')].filter((x) => x.getBoundingClientRect().height < 44).length,
    taget: [...document.querySelectorAll('#tureListe .færdig[data-forloeb]')].map((l) => l.dataset.forloeb).join(), fremgang: document.getElementById('fremgangDel').hidden,
    nulstil: (() => { const d = document.querySelector('#dinFremgang .dialog').getBoundingClientRect(), k = document.getElementById('nulstilKnap').getBoundingClientRect(); return k.height >= 44 && k.bottom < d.bottom && document.getElementById('nulstilValg').hidden; })(),
  }));
  tjek(`${navn}: "↺ Nulstil …" kan ses øverst uden at rulle`, ture.nulstil);
  tjek(`${navn}: "Alle ture" har alle ture og de syv bøger efter verden, med ✓ ved de tagne`, ture.ider.join() === FORLØB.map((f) => f.id).join() && byggede().filter((x) => x.forløb).length === 7 && byggede().every((x) => !x.forløb || ture.ider.includes(x.forløb))
    && ture.verdener.join() === 'atomer,kemi,liv,elektricitet,rummet,biblioteket' && ture.lave === 0 && ture.taget === 'foerste-atom,overblik' && ture.fremgang, JSON.stringify(ture));
  await p.keyboard.press('Escape');
  await p.click('.menu-ikon[data-verden="elektricitet"]');
  await landet();
  await p.click('.tur-start');
  let iGang = true;
  try { await p.waitForFunction(() => location.hash === '#batteri' && document.querySelector('#batteri.i-forløb .forløb-linje'), null, { timeout: 60000 }); } catch { iGang = false; }
  tjek(`${navn}: et tryk på turlinjen starter turen (Batteriet)`, iGang);
  await p.evaluate(() => { location.hash = ''; });

  // En klaret del får ✓, og "Din fremgang" viser tallene
  await p.evaluate(async () => {
    const { OPGAVER_BATTERI, OPGAVER_FUSION } = await import('./js/data/opgaver.js'); // opgaverne ligger i js/data/ siden 10a
    const opgaver = Object.fromEntries([...OPGAVER_BATTERI, ...OPGAVER_FUSION].map((o) => [o.id, 1]));
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver, opdaget: [1, 2] }));
  });
  const menuKlar = async () => { await p.reload(); await p.waitForFunction(() => document.getElementById('menu').dataset.midt && !document.getElementById('henter')); };
  // Elektricitet: Batteriets opgaver er klaret, men turene i Lys og farver og Strøm og magneter mangler, så verdenen har intet ✓ endnu
  await menuKlar();
  const halv = await p.evaluate(() => ({ batteri: document.querySelector('#menu a[href="#batteri"]').classList.contains('klaret'), lys: document.querySelector('#menu a[href="#lys"]').classList.contains('klaret'),
    verden: document.querySelector('#menu .verden[data-verden="elektricitet"]').classList.contains('klaret'), ikon: document.querySelector('.menu-ikon[data-verden="elektricitet"]').classList.contains('klaret') }));
  tjek(`${navn}: er kun Batteriet klaret, har Elektricitet intet ✓ endnu`, halv.batteri && !halv.lys && !halv.verden && !halv.ikon, JSON.stringify(halv));
  await p.evaluate(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ ...JSON.parse(localStorage.getItem('atomlabFremgang')), forløb: { stregkode: { taget: 1 }, naalen: { taget: 1 } } })));
  await menuKlar();
  const klaret = await p.evaluate(() => {
    const efter = (el) => getComputedStyle(el, '::after').content;
    const knap = (id) => document.querySelector(`#menu a[href="#${id}"]`);
    const verden = (id) => document.querySelector(`#menu .verden[data-verden="${id}"]`);
    const ikon = (id) => document.querySelector(`.menu-ikon[data-verden="${id}"]`);
    return {
      fusion: knap('fusion').classList.contains('klaret') && efter(knap('fusion').querySelector('.kort-tekst strong')).includes('✓'),
      reaktor: knap('reaktor').classList.contains('klaret'),
      elektricitet: verden('elektricitet').classList.contains('klaret') && efter(verden('elektricitet').querySelector('.verden-navn')).includes('✓') && ikon('elektricitet').classList.contains('klaret'),
      kerner: verden('kerner').classList.contains('klaret') || ikon('kerner').classList.contains('klaret'),
      kernerTegn: efter(verden('kerner').querySelector('.verden-navn')),
    };
  });
  tjek(`${navn}: Stjerneovnen er klaret og har ✓ på sin knap`, klaret.fusion, JSON.stringify(klaret));
  tjek(`${navn}: Elektricitet (alle dele klaret) har ✓ på kortet og i docken`, klaret.elektricitet, JSON.stringify(klaret));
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
// Turlinjen på jeres skærme (med browserens linjer trukket fra): kan ses uden at rulle, dækker ikke kortet, og knapperne er mindst 44 px.
// Den længste tekst (Elektricitet) og en ny bruger. Den rolige udgave (reducer bevægelse) snurrer ikke.
for (const [w, h] of [[1536, 730], [1280, 700], [800, 1160], [412, 780], [360, 640], [892, 380]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const fejl = [];
  await p.goto(`${ADRESSE}/?test#`);
  // En ny bruger (forsidens fund 2 og 10): underteksten vises kun, hvor den er fri af kortene, logoet er fri af kortene og "?", og
  // dockens ikoner og hjørnets knapper har en trykflade på 44 px (40 px i bredden på 360 px), også uden for den synlige kant
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt && !document.getElementById('henter'));
  const ny = await p.evaluate(() => {
    const f = [], r = (e) => e.getBoundingClientRect();
    const kort = Math.min(...[...document.querySelectorAll('.menukort > .verden')].filter((k) => k.style.visibility !== 'hidden').map((k) => r(k).top));
    for (const s of ['.logo', '.undertitel']) {
      const o = document.createRange();
      o.selectNodeContents(document.querySelector(s));
      const t = o.getBoundingClientRect();
      if (t.height && t.bottom > kort) f.push(`${s} (${Math.round(t.bottom)}) ligger bag kortene (${Math.round(kort)})`);
      if (t.height && t.right > r(document.getElementById('menuHjælpKnap')).left && t.top < r(document.getElementById('menuHjælpKnap')).bottom) f.push(`"?" dækker ${s}`);
    }
    for (const k of document.querySelectorAll('.menu-ikon, .menu-hjørne button')) {
      const [x, y] = [r(k).left + r(k).width / 2, r(k).top + r(k).height / 2];
      const b = innerWidth < 400 ? 19.5 : 21; // lidt under 22, for pladserne er ikke altid hele pixel
      if (![[-b, 0], [b, 0], [0, -21], [0, 21]].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy)?.closest('button') === k)) f.push(`${k.getAttribute('aria-label') ?? k.title} har en for lille trykflade`);
    }
    return f;
  });
  tjek(`${w}×${h}: ny bruger: undertekst og logo er fri af kortene og "?", og dockens og hjørnets trykflader er store nok`, ny.length === 0, ny.join(' | '));
  for (const verden of ['atomer', 'elektricitet', 'liv', 'ture']) {
    await p.click(`.menu-ikon[data-verden="${verden}"]`);
    await p.waitForFunction((v) => document.getElementById('menu').dataset.midt === v, verden, { timeout: RINGEN }).catch(() => fejl.push(`${verden} kom ikke frem`));
    fejl.push(...await p.evaluate((v) => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const kort = r('.verden.midt');
      const knapper = (v === 'ture' ? ['.tl-alle', '.tl-fremgang'] : ['.tur-start', '.overrask-knap', '.alle-ture-knap']).map((s) => [s, r(s)]);
      const f = knapper.filter(([, x]) => x.height < 44 || x.left < 0 || x.right > innerWidth || x.bottom > innerHeight || x.top < kort.bottom).map(([s, x]) => `${v} ${s} ${Math.round(x.top)}-${Math.round(x.bottom)} kort ${Math.round(kort.bottom)}`);
      // Ture-kortet: portalen og knapperne er på skærmen, og fra 800 px i bredden er portalen fri af kortene ved siden af
      if (v === 'ture') {
        const pd = r('.tk-portal');
        for (const s of ['.tk-start', '.tk-bland']) if (r(s).height < 44 || r(s).top < pd.bottom - 1 || r(s).left < 0 || r(s).right > innerWidth) f.push(`${s} ${JSON.stringify(r(s))}`);
        const atom = r('#menuVindue'), skilt = r('.tk-portal .verden-navn');
        if (innerHeight > 500 && atom.bottom > skilt.top) f.push(`atomet (${Math.round(atom.bottom)}) rammer navnet Ture (${Math.round(skilt.top)})`);
        if (pd.top < 0 || pd.width < 170) f.push(`portalen ${JSON.stringify(pd)}`);
        if (innerWidth >= 800 && innerHeight > 500 && [...document.querySelectorAll('.menukort > .verden:not(.midt)')].some((x) => x.style.visibility !== 'hidden' && x.getBoundingClientRect().left < pd.right && x.getBoundingClientRect().right > pd.left)) f.push('portalen dækker et kort ved siden af');
        if (Math.abs(document.querySelector('.turlinje').offsetHeight - window.højde) > 1) f.push('rækken hopper i højden');
        return f;
      }
      window.højde = document.querySelector('.turlinje').offsetHeight;
      const t = r('.tl-tekst'), k = knapper[0][1];
      if (t.left < k.left + 8 || t.right > k.right - 8 || t.height > k.height) f.push(`${v}: teksten er for lang`);
      if (document.getElementById('menu').scrollHeight > innerHeight + 1) f.push(`${v}: menuen ruller`);
      return f;
    }, verden));
  }
  await p.click('.menu-ikon[data-verden="liv"]');
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt === 'liv', null, { timeout: RINGEN }).catch(() => fejl.push('liv kom ikke frem'));
  const før = await p.evaluate(() => window.atomlabTest.karrusel.pos());
  await p.click('.overrask-knap');
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt === 'ture', null, { timeout: RINGEN }).catch(() => fejl.push('landede ikke'));
  const [plads, løber] = await p.evaluate(() => [window.atomlabTest.karrusel.pos(), window.atomlabTest.karrusel.ture().løber]);
  if (Math.abs(plads - før) > 4.5 || løber) fejl.push(`snurrede ${plads - før} kort med reducer bevægelse, løber ${løber}`);
  tjek(`${w}×${h}: turlinjen kan ses, dækker ikke kortet, og knapperne er mindst 44 px`, fejl.length === 0, fejl.join(' | '));
  await ctx.close();
}
// Fund 3: på touch er kortet forrest helt tæt (ingen gennemsigtig farve i baggrunden), så naboerne ikke skinner igennem
{
  const ctx = await b.newContext({ viewport: { width: 412, height: 780 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.goto(`${ADRESSE}/?test#`);
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt);
  const bag = await p.evaluate(() => getComputedStyle(document.querySelector('.verden.midt')).backgroundImage);
  tjek('touch: kortet forrest har en tæt baggrund, og Biblioteket har sin linje som de andre', /gradient/.test(bag) && !/rgba/.test(bag) && await p.evaluate(() => [...document.querySelectorAll('.verden-tekst small')].every((x) => x.textContent.length > 20)), bag);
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
