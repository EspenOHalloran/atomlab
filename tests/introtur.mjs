// Introturen (#introtur:kort, js/introtur.js, docs/kode/introtur.md): Hele turen kører selv til slutkortet uden at springe en scene over.
// Pause, næste og stop virker. Intet bliver gemt (✓, "set", guider), og delene er som før bagefter: Ilds lys, og Månen og Europa i
// Solsystemet. Midten er fri omkring carbonkernen. Scenerne er gjort korte her, så testen tager under et minut.
// Skiltene: kun i hele turen, væk med "Skjul teksten" og aldrig oven på sætningen.
// Hele turen (#introtur): grafikvalget på startkortet er kun lånt, alle scener vises, og "Hvor vil du hen?" fører videre.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { langsomOversættelse } from './vaerktoejer/langsom-oversaettelse.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const vent = (side, f, arg = null, timeout = 60000) => side.waitForFunction(f, arg, { timeout, polling: 60 }).then(() => true, () => false);
const tilstand = (side) => side.evaluate(() => atomlabTest.introtur?.tilstand() ?? null);
const lager = (side) => side.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
// Rummets lys: styrken af miljøet og af hver lampe, der hører til selve rummet (ikke til en del)
const lys = (side) => side.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  return JSON.stringify([verden.scene.environmentIntensity, ...verden.scene.children.filter((o) => o.isLight).map((o) => +o.intensity.toFixed(4))]);
});
const verdenNu = (side) => side.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  return { lag: document.querySelectorAll('.intro-lag').length, krop: document.body.classList.contains('introtur'), helSkærm: verden.helSkærm, stille: verden.stille, styring: verden.styring.enabled };
});
const almindelig = (v) => v.lag === 0 && !v.krop && !v.helSkærm && !v.stille && v.styring;

async function åbn(hash, { stille = false, mangler = '', først = null, ...valg } = {}) {
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 }, ...valg });
  const side = await ctx.newPage();
  side.setDefaultTimeout(60000);
  if (først) await side.addInitScript(...først);
  if (stille) await side.addInitScript(() => localStorage.setItem('atomlabLyd', 'fra'));
  if (mangler) await side.route(`**/${mangler}`, (r) => r.fulfill({ status: 404 }));
  const filer = [];
  side.on('request', (r) => filer.push(new URL(r.url()).pathname));
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/lyd-flammen/.test(m.location().url)) fejl.push(`${m.type()}: ${m.text()}`); });
  await side.goto(`${ADRESSE}/?test#${hash}`);
  return { side, filer, luk: () => ctx.close() };
}
const tilStart = async (side, liste = 'kort') => {
  await vent(side, () => atomlabTest.introtur);
  // Korte scener. De, der måles i, beholder deres længde, så de ikke er forbi, før målingen når frem på en travl maskine
  await side.evaluate(async (l) => { const { LISTER } = await import('/js/data/introtur.js'); for (const s of LISTER[l]) if (!(l === 'hel' ? ['nystjerne', 'stregkoden', 'gaaderne'] : ['stjernen']).includes(s.id)) s.sek = 1.2; }, liste);
};
const scene = (side, id) => vent(side, (x) => { const t = atomlabTest.introtur?.tilstand(); return t?.fase === 'kører' && t.id === x; }, id);

// 1: hele turen. Et tryk på Start, pause og næste med tasterne, og så kører den selv
async function heleTuren() {
  const { side, filer, luk } = await åbn('introtur:kort');
  await tilStart(side);
  const før = await lager(side);
  const start = await tilstand(side);
  await side.click('.intro-stor');
  const flammen = await scene(side, 'flammen');
  tjek('startkortet venter på et tryk, og så begynder turen med flammen', start.fase === 'start' && flammen, JSON.stringify(start));

  await side.keyboard.press('Space');
  const a = await tilstand(side);
  await side.waitForTimeout(400);
  const c = await tilstand(side);
  await side.keyboard.press('Space');
  const d = await tilstand(side);
  await side.keyboard.press('ArrowRight');
  const dna = await scene(side, 'dna');
  tjek('mellemrum er pause (tiden står stille) og fortsæt, og → går til den næste scene', a.stille && c.stille && c.tid === a.tid && c.id === 'flammen' && !d.stille && dna, JSON.stringify([a, c, d]));

  // Stjernen: når carbonkernen er lavet, er der ingen andre kerner foran den, set fra kameraet
  await scene(side, 'stjernen');
  const fri = await side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const { introtur, fusion } = atomlabTest;
    const ud = [];
    for (const t of [6.4, 7.5, 8.8]) {
      introtur.tilTid(t);
      const kam = verden.kamera.position.toArray(), D = Math.hypot(...kam), n = kam.map((x) => -x / D);
      const p = fusion.partikler();
      const tæt = p.filter((x) => x.type !== 'c12').map((x) => { const v = x.pos.map((y, i) => y - kam[i]); const z = v.reduce((s, y, i) => s + y * n[i], 0); return z > 0 && z < D ? (Math.sqrt(Math.max(0, v.reduce((s, y) => s + y * y, 0) - z * z)) * D) / z : 99; });
      ud.push({ t, carbon: p.filter((x) => x.type === 'c12').length, nærmest: +Math.min(...tæt).toFixed(2) });
    }
    return ud;
  });
  tjek('stjernen laver én carbonkerne, og ingen kerner står foran den', fri.every((x) => x.carbon === 1 && x.nærmest > 2), JSON.stringify(fri));

  const slut = await vent(side, () => atomlabTest.introtur.tilstand().fase === 'slut', null, 120000);
  const log = await side.evaluate(() => atomlabTest.introtur.log());
  const ider = await side.evaluate(() => atomlabTest.introtur.ider());
  tjek('turen kører selv gennem alle syv scener til slutkortet', slut && ider.length === 7 && log.map((l) => l.id).join() === ider.join(), JSON.stringify(log));
  const vej = await vent(side, () => { const e = document.querySelector('.intro-slut.videre .intro-videre'); return e && getComputedStyle(e).pointerEvents === 'auto'; });
  tjek('slutkortet siger det ærligt (45 af 50 kilo) og har de to veje videre', vej && /50 kilo, er ca. 45/.test(await side.textContent('.intro-slut')) && await side.locator('.intro-slut button').count() === 2);
  tjek('turen gemmer intet', før === await lager(side), await lager(side));

  await side.click('.intro-slut [data-hvad="videre"]');
  await vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'menu');
  tjek('"Gå på opdagelse" giver en almindelig forside', almindelig(await verdenNu(side)), JSON.stringify(await verdenNu(side)));

  // Solsystemet bagefter: Månen ved Jorden får sine billeder (turen henter dem ikke), og Stå på månerne begynder ved Europa igen
  const iTuren = filer.filter((f) => /maanen/.test(f)).length;
  await side.evaluate(() => { location.hash = '#solsystem'; });
  await vent(side, () => atomlabTest.solsystem && atomlabTest.aktiv() === 'solsystem');
  await side.evaluate(() => atomlabTest.solsystem.vælg('jorden'));
  for (let i = 0; i < 100 && !filer.some((f) => /maanen/.test(f)); i++) await side.waitForTimeout(100);
  const bagefter = filer.filter((f) => /maanen/.test(f)).length;
  await side.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
  const måne = await side.evaluate(() => atomlabTest.solsystem.fænomen().måne());
  tjek('bagefter har Månen sine billeder, og Stå på månerne begynder ved Europa', iTuren === 0 && bagefter > 0 && måne === 'europa', JSON.stringify([iTuren, bagefter, måne]));
  await luk();
}

// 2: ud af turen midt i den: til den del, turen er i (en anden adresse), og med Stop
async function udAfTuren() {
  const [ren, { side, luk }] = await Promise.all([åbn('ild'), åbn('introtur:kort', { hasTouch: true, isMobile: true, viewport: { width: 600, height: 900 } })]);
  await vent(ren.side, () => atomlabTest.ild?.tilstand().synlig);
  const rent = await lys(ren.side);
  await ren.luk();
  await tilStart(side);
  await side.click('.intro-stor');
  await scene(side, 'flammen');
  const iTuren = await lys(side);
  await side.evaluate(() => { location.hash = '#ild'; });
  await vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'ild' && atomlabTest.ild.tilstand().synlig);
  const ild = await verdenNu(side);
  const bagefter = await lys(side);
  tjek('fra flammen til #ild: turen stopper, og Ilds lys er som uden turen', almindelig(ild) && bagefter === rent && iTuren !== rent, JSON.stringify({ ild, rent, iTuren, bagefter }));

  await side.evaluate(() => { location.hash = '#introtur:kort'; });
  await vent(side, () => atomlabTest.introtur?.tilstand().fase === 'start');
  await side.click('.intro-stor');
  await scene(side, 'flammen');
  await side.evaluate(() => atomlabTest.introtur.næste()); // (midt i et skift)
  await side.touchscreen.tap(300, 200); // et tryk i billedet er pause og viser knapperne
  await side.click('.intro-knapper [data-hvad="stop"]');
  await vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'menu');
  await side.waitForTimeout(500); // (det afbrudte skift må ikke komme igen)
  const v = await verdenNu(side);
  tjek('Stop midt i et skift giver en almindelig forside', almindelig(v) && await side.evaluate(() => atomlabTest.aktiv()) === 'menu', JSON.stringify(v));
  await luk();
}

// 3: hele turen med Høj fra startkortet, og ud gennem en af knapperne
async function hel() {
  const { side, luk } = await åbn('introtur');
  await tilStart(side, 'hel');
  const trin = () => side.evaluate(async () => { const g = await import('/js/grafiktrin.js'); return [g.grafiktrin(), g.grafikValg()]; });
  const før = await lager(side);
  await side.click('.intro-start [data-trin="hoej"]');
  const valgt = await trin();
  tjek('startkortet kan vælge Høj, og intet gemmes', valgt[0] === 'hoej' && før === await lager(side) && await side.getAttribute('.intro-start [data-trin="hoej"]', 'aria-pressed') === 'true', JSON.stringify(valgt));
  await side.click('.intro-stor');
  // Den nye stjerne tænder, mens man ser på
  await scene(side, 'nystjerne');
  const stjerne = await side.evaluate(async () => {
    const { LISTER } = await import('/js/data/introtur.js');
    LISTER.hel.find((s) => s.id === 'nystjerne').sek = 13;
    const lys = () => atomlabTest.kosmos.fænomen().tilstand().tændt, i = atomlabTest.introtur, først = lys();
    i.tilTid(12);
    i.næste();
    return [først, lys()];
  });
  tjek('den nye stjerne er slukket, når scenen begynder, og tændt til sidst', stjerne[0] < 0.05 && stjerne[1] > 0.95, JSON.stringify(stjerne));
  // En scene spoles til et tidspunkt, og svaret læses før og efter i samme kald
  const spol = (id, sek, læs) => side.evaluate(async ([id, sek, læs]) => {
    const { LISTER } = await import('/js/data/introtur.js'), i = atomlabTest.introtur, f = new Function(`return (${læs})()`);
    LISTER.hel.find((s) => s.id === id).sek = sek + 2;
    const først = f();
    i.tilTid(sek);
    const til = f();
    i.næste();
    return [først, til];
  }, [id, sek, String(læs)]);
  // Stregkoden: mørkt først, og så når hydrogens lys hen på væggen
  await scene(side, 'stregkoden');
  const kode = await spol('stregkoden', 8, () => { const b = atomlabTest.lys.bord(); return { vist: b.vist, væg: +b.væg.toFixed(2), koder: atomlabTest.lys.koder().length }; });
  // Hylden i 3D: alle de byggede bøger er der, og rummets lys og skygger er som før bagefter
  const rum = () => side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    return [verden.scene.getObjectByName('introHylde')?.userData.bøger ?? 0, verden.scene.environmentIntensity, verden.renderer.shadowMap.enabled];
  });
  await scene(side, 'boegerne');
  const hylde = await rum();
  const antal = await side.evaluate(async () => (await import('/js/data/opdagelser.js')).byggede().length);
  tjek('stregkoden: røret er slukket først, og så står hydrogens streger på væggen', kode[0].vist === null && kode[1].vist === 'hydrogen' && kode[1].væg > 0.95 && kode[1].koder === 0, JSON.stringify(kode));
  // Gåderne: alle lysene er tændt, og kameraet følger stien fra den første til den sidste
  await scene(side, 'gaaderne');
  const gåder = await spol('gaaderne', 11.5, () => { const s = atomlabTest.gaader.skinne(); return { pos: +s.pos().toFixed(1), række: s.række().length, tændte: s.tændte().length, vist: s.vist() }; });
  tjek('gåderne: alle lysene er tændt, og kameraet kommer fra den første til den sidste', gåder.every((g) => g.vist && g.række >= 11 && g.tændte === g.række) && gåder[0].pos < 0.5 && gåder[1].pos > gåder[1].række - 1.5, JSON.stringify(gåder));
  const slut = await vent(side, () => atomlabTest.introtur.tilstand().fase === 'slut', null, 120000);
  const efter = await rum();
  tjek('hylden har alle bøgerne, og bagefter er den væk, og rummets lys og skygger er som før', hylde[0] === antal && antal >= 9 && hylde[2] && efter.join() === '0,0.4,false', JSON.stringify([hylde, efter]));
  const [log, ider] = await side.evaluate(() => [atomlabTest.introtur.log().map((l) => l.id).join(), atomlabTest.introtur.ider().join()]);
  tjek('hele turen når slutkortet med alle sine scener, uden at gemme noget', slut && log === ider && før === await lager(side), `${log} / ${ider}`);
  await vent(side, () => { const e = document.querySelector('.intro-slut.videre .intro-videre'); return e && getComputedStyle(e).pointerEvents === 'auto'; });
  const veje = await side.locator('.intro-veje [data-gaa], .intro-veje [data-hash]').count();
  await side.click('.intro-veje [data-gaa="kosmos:sorthul"]');
  await vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'kosmos' && atomlabTest.kosmos.valgt() === 'sorthul');
  tjek('"Hvor vil du hen?" har ni veje, "Det sorte hul" åbner det, og grafikken er brugerens egen igen', veje === 9 && await side.evaluate(() => atomlabTest.kosmos.valgt()) === 'sorthul' && (await trin()).join() === 'normal,auto' && almindelig(await verdenNu(side)), JSON.stringify([veje, await trin()]));
  await luk();
}

// 4: musikken og lydene (js/introlyd.js). En af filerne mangler (lyd-flammen), og på den anden side er lyden slukket
async function lyden() {
  const [{ side, luk }, tavs] = await Promise.all([åbn('introtur:kort', { mangler: 'lyd-flammen.mp3' }), åbn('introtur:kort', { stille: true })]);
  const lyd = () => side.evaluate(() => atomlabTest.introtur.lyd());
  await vent(side, () => atomlabTest.introtur);
  const før = await lyd();
  await side.click('.intro-stor');
  await scene(side, 'flammen');
  const spiller = await vent(side, () => atomlabTest.introtur.lyd().stykke === 'musik-lys');
  // Der kommer virkelig lyd ud (og ikke kun et stykke, der er sat i gang)
  const styrke = await side.evaluate(async () => {
    const { ctx, hoved } = atomlabTest.introtur.udgang(), a = ctx.createAnalyser(), x = new Float32Array(2048);
    window.introCtx = ctx;
    hoved.connect(a);
    let top = 0;
    for (let i = 0; i < 40 && top < 0.005; i++) { await new Promise((r) => setTimeout(r, 100)); a.getFloatTimeDomainData(x); top = Math.max(top, ...x.map(Math.abs)); }
    return top;
  });
  tjek('musikken begynder først efter Start, og der kommer lyd ud', før.ctx === 'ingen' && spiller && styrke >= 0.005, JSON.stringify([før, styrke]));

  await side.evaluate(() => atomlabTest.introtur.pause(true));
  const holdt = await vent(side, () => atomlabTest.introtur.lyd().ctx === 'suspended');
  const a = await lyd();
  await side.waitForTimeout(400);
  const c = await lyd();
  await side.evaluate(() => atomlabTest.introtur.pause(false));
  const videre = await vent(side, (sted) => { const l = atomlabTest.introtur.lyd(); return l.ctx === 'running' && l.sted > sted + 0.2; }, c.sted);
  tjek('turens pause stopper musikken, og den fortsætter samme sted', holdt && a.sted === c.sted && videre, JSON.stringify([a, c]));

  // Frem til supernovaen: musikken springer med, og eksplosionen får sin lyd, selv om flammens fil mangler
  await side.evaluate(() => { for (let i = 0; i < 3; i++) atomlabTest.introtur.næste(); });
  await scene(side, 'supernova');
  await vent(side, () => { const { spillet } = atomlabTest.introtur.lyd(); return spillet.includes('musik-chok') && spillet.includes('lyd-supernova'); }, null, 15000);
  const s = await lyd();
  tjek('en fil, der mangler, stopper ikke turen, og "næste" flytter musikken med', s.spillet.join() === 'musik-lys,musik-chok,lyd-supernova' && s.stykke === 'musik-chok' && s.sted >= 1.5, JSON.stringify(s));

  await side.evaluate(() => { location.hash = '#menu'; });
  tjek('Stop lukker lyden', await vent(side, () => !atomlabTest.introtur && window.introCtx.state === 'closed', null, 15000));
  await luk();

  await vent(tavs.side, () => atomlabTest.introtur);
  await tavs.side.click('.intro-stor');
  await scene(tavs.side, 'flammen');
  await vent(tavs.side, () => atomlabTest.introtur.forhånd());
  const t = await tavs.side.evaluate(() => atomlabTest.introtur.lyd());
  tjek('er lyden slukket, er der stille, og ingen lydfiler hentes', t.ctx === 'ingen' && !tavs.filer.some((f) => /\.mp3$/.test(f)), JSON.stringify(t));
  await tavs.luk();
}

// 5: skiltene. Ordene vises oven på startkortet (ord), så scenerne ikke skal bygges. Der måles hvert halve sekund i hver scene
async function skilte() {
  const [{ side, luk }, kort] = await Promise.all([åbn('introtur', { viewport: { width: 1280, height: 720 } }), åbn('introtur:kort')]);
  await Promise.all([side, kort.side].map((s) => vent(s, () => atomlabTest.introtur && document.querySelector('.intro-lag.filmskrift') && [...document.styleSheets].some((x) => x.href?.endsWith('introtur.css')))));
  const mål = (s, liste) => s.evaluate(async (l) => {
    const { LISTER } = await import('/js/data/introtur.js'), [tekst, skilt] = ['.intro-tekst', '.intro-skilt'].map((v) => document.querySelector(v));
    const med = [], fejl = [];
    LISTER[l].forEach((sc, n) => {
      for (let t = 0; t <= sc.sek; t += 0.5) {
        atomlabTest.introtur.ord(n, t);
        if (!skilt.classList.contains('vist')) continue;
        if (med.at(-1) !== sc.id) med.push(sc.id);
        const a = skilt.getBoundingClientRect(), b = tekst.getBoundingClientRect();
        const ude = a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight;
        const oveni = tekst.classList.contains('vist') && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        if (ude || oveni) fejl.push([sc.id, t, ude ? 'uden for skærmen' : 'oven på sætningen']);
      }
    });
    return { med, fejl };
  }, liste);
  const ud = {};
  for (const [width, height] of [[1280, 720], [360, 640], [640, 360]]) {
    await side.setViewportSize({ width, height });
    ud[`${width}x${height}`] = await mål(side, 'hel');
  }
  const ider = await side.evaluate(() => atomlabTest.introtur.ider().slice(0, -1).join());
  tjek('alle scener før solopgangen har et skilt, og det ligger aldrig oven på sætningen (pc og telefon)', Object.values(ud).every((x) => x.med.join() === ider && !x.fejl.length), JSON.stringify(ud));
  tjek('den korte tur har ingen skilte', (await mål(kort.side, 'kort')).med.length === 0);
  await side.evaluate(() => atomlabTest.introtur.ord(0, 8));
  const synlig = (v) => vent(side, (x) => getComputedStyle(document.querySelector('.intro-skilt')).opacity === x, v, 5000);
  const før = await synlig('1');
  await side.keyboard.press('t');
  tjek('"Skjul teksten" skjuler også skiltet', før && await synlig('0'));
  await Promise.all([luk(), kort.luk()]);
}
// 6: en skjult fane tegner ikke, så ventetiden må ikke tælle dér. Fanen skjules midt i et skift, længere end der ellers ventes på en scene
async function skjultFane() {
  const { side, luk } = await åbn('introtur:kort', { først: [() => {
    const kø = [], raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => (window.erSkjult ? kø.push(f) : raf(f));
    Object.defineProperty(document, 'hidden', { get: () => Boolean(window.erSkjult) });
    window.skjul = (til) => { window.erSkjult = til; document.dispatchEvent(new Event('visibilitychange')); if (!til) for (const f of kø.splice(0)) raf(f); };
  }] });
  await tilStart(side);
  await side.click('.intro-stor');
  await scene(side, 'flammen');
  await side.evaluate(async () => { (await import('/js/introtur.js')).VENT.maks = 6; atomlabTest.introtur.næste(); });
  await vent(side, () => atomlabTest.introtur.tilstand().del === 'liv' && (window.skjul(true), true)); // (DNA er ved at blive bygget, så ventetiden er begyndt)
  await side.waitForTimeout(7000);
  const imens = await tilstand(side);
  await side.evaluate(() => window.skjul(false));
  tjek('en skjult fane springer ikke scenen over: turen venter og fortsætter, når den kan ses igen', imens.id === 'dna' && imens.fase === 'skifter' && await scene(side, 'dna'), JSON.stringify([imens, await tilstand(side)]));
  await luk();
}

// 7: på en pc, der oversætter shadere i baggrunden (Windows), må ingen shader blive brugt, før den er klar, for så fryser siden. Linsen om det
// sorte hul tager her 1,5 s og er en anden i Gåderne end i Sort hul (25. december 2026: 1,7 s sort skærm før Gåderne)
async function shadere() {
  const { side, luk } = await åbn('introtur', { først: [langsomOversættelse, { linse: 1500, andre: 20 }] });
  await vent(side, () => atomlabTest.introtur);
  await side.evaluate(async () => { const { LISTER } = await import('/js/data/introtur.js'); LISTER.hel.splice(0, 99, ...LISTER.hel.filter((s) => ['flammen', 'sorthul', 'gaaderne'].includes(s.id))); for (const s of LISTER.hel) s.sek = 3; });
  await side.click('.intro-start [data-trin="hoej"]');
  await side.click('.intro-stor');
  const slut = await vent(side, () => atomlabTest.introtur.tilstand().fase === 'slut', null, 90000);
  const [hak, log] = await side.evaluate(() => [window.langsomHak, atomlabTest.introtur.log().map((l) => l.id).join()]);
  tjek('ingen shader fryser siden, når browseren oversætter i baggrunden (det sorte hul og Gåderne)', slut && log === 'flammen,sorthul,gaaderne' && !hak.length, JSON.stringify([log, hak]));
  await luk();
}

// 8: "Se introen" på forsiden og i hjælpen: Intet hentes eller starter, før man trykker, lyden må spille, og man kommer altid tilbage til forsiden,
// også med browserens tilbage-knap, uden at havne i turen igen
async function fraForsiden() {
  const { side, luk } = await åbn('menu');
  const filer = () => side.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /\/(introtur|introlyd)\.|lyd\/introtur|atomlab-film/.test(n)));
  const forsiden = () => vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'menu');
  const startkort = () => vent(side, () => atomlabTest.introtur?.tilstand().fase === 'start');
  await forsiden();
  const før = await filer();
  tjek('forsiden henter intet af introen og starter den ikke selv, heller ikke første gang', !før.length && !await tilstand(side), før.join());

  await side.focus('.se-intro');
  await side.keyboard.press('Enter');
  const inde = await startkort();
  const hel = await side.evaluate(async () => atomlabTest.introtur.ider().length === (await import('/js/data/introtur.js')).LISTER.hel.length);
  await side.goBack({ waitUntil: 'commit' });
  tjek('"Se introen" åbner hele turen med tastaturet, og tilbage-knappen fører til forsiden', inde && hel && await forsiden() && almindelig(await verdenNu(side)), JSON.stringify([inde, hel, await tilstand(side)]));

  await side.click('.se-intro');
  const igen = await startkort();
  await side.click('.intro-stor');
  const spiller = await scene(side, 'flammen') && await vent(side, () => atomlabTest.introtur.lyd().ctx === 'running');
  await side.keyboard.press('Escape');
  const ude = await forsiden();
  await side.goBack({ waitUntil: 'commit' });
  await side.waitForTimeout(300);
  tjek('den kan startes igen med lyd, Esc fører til forsiden, og tilbage-knappen åbner den ikke igen', igen && spiller && ude && await forsiden(), JSON.stringify([igen, spiller, ude, await tilstand(side)]));

  await side.click('#menuHjælpKnap');
  await side.click('#menuHjælp a[href="#introtur"]');
  const fraHjælp = await startkort();
  await side.evaluate(() => document.querySelector('.intro-slut [data-gaa="ild"]').click()); // (en af vejene på slutkortet)
  const iIld = await vent(side, () => !atomlabTest.introtur && atomlabTest.aktiv() === 'ild');
  await side.goBack({ waitUntil: 'commit' });
  tjek('linket i hjælpen åbner den, og fra en vej på slutkortet går tilbage-knappen til forsiden', fraHjælp && iIld && await forsiden() && await side.evaluate(() => document.getElementById('menuHjælp').classList.contains('skjult')), JSON.stringify([fraHjælp, iIld, await tilstand(side)]));
  await luk();
}

// Én del ad gangen: Kørte de samtidig, var der ni sider med 3D på én gang, og så blev scener forsinket og sprunget over
for (const del of [heleTuren, udAfTuren, hel, lyden, skilte, skjultFane, shadere, fraForsiden]) if (!process.argv[2] || process.argv.slice(2).includes(del.name)) await del();

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
