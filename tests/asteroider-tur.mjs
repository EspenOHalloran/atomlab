// Turen "Ind i asteroidebæltet" (A4, js/asteroider/tur.js) med rigtige tryk og træk med en finger: trin 1-3 på en tablet og
// trin 4-5, slutningen og laboratoriet bagefter på en telefon. De to sider kører samtidig, og flyvningerne spoles frem.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { ASTEROIDEBÆLTET as TUR } from '../js/data/forloeb/asteroider.js';
import { LINKS } from '../js/data/ordbogliste.js';

let fejl = 0;
const tjek = (navn, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FEJL'} ${navn}${ok || info === '' ? '' : ` (${typeof info === 'string' ? info : JSON.stringify(info)})`}`); if (!ok) fejl++; };
const gæt = TUR.trin.filter((t) => t.gæt);
tjek('to gæt (afstanden og kuglen), hver med ét rigtigt svar', gæt.map((t) => t.id).join() === 'dyk,saml' && gæt.every((t) => t.gæt.valg.filter((v) => v.svar === 'Rigtigt!').length === 1));
tjek('Ordbogens Asteroidebælte og Meteorit fører til bæltet og krateret på Vesta', LINKS.asteroidebaelte?.gaa[0] === 'solsystem:asteroider' && LINKS.meteorit?.gaa[0] === 'solsystem:asteroider:rheasilvia');

const browser = await chromium.launch({ args: ARGS });
const konsol = [];
async function åbn(width, height) {
  const s = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
  s.setDefaultTimeout(60000);
  s.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  s.on('pageerror', (e) => konsol.push(e.message));
  await s.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { asteroidebaeltet: { taget: 1 } } }))); // (så prikkerne kan trykkes)
  await s.goto(`${ADRESSE}?test&forloeb=${TUR.id}#solsystem`);
  await s.waitForFunction(() => { const f = window.atomlabTest?.solsystem?.fænomen?.(); return f?.hentet?.() && f.tur?.trinNu(); });
  const f = (kode, a) => s.evaluate(([k, x]) => new Function('t', 's', 'a', `return (${k})(t, s, a)`)(window.atomlabTest.solsystem.fænomen(), window.atomlabTest.solsystem, x), [kode.toString(), a]);
  const cdp = await s.context().newCDPSession(s);
  const rør = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  return {
    s, f,
    fase: (navn) => s.waitForFunction((n) => window.atomlabTest.solsystem.fænomen().tur.fase() === n, navn),
    når: (kode) => s.waitForFunction((k) => new Function('t', `return (${k})(t)`)(window.atomlabTest.solsystem.fænomen()), kode.toString()),
    // Flyvningen spoles til enden, til det, der ventes på, er sandt
    hopTil: async (kode) => { for (let i = 0; i < 40; i++) { if (await f(kode)) return true; await f((t) => { t.dyk.hop(); t.hop(); }); await s.waitForTimeout(150); } return false; },
    tryk: async (q) => { const r = await s.locator(q).first().boundingBox(); await s.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); },
    træk: async (x0, y0, x1, y1) => { await rør('touchStart', x0, y0); for (let i = 1; i <= 10; i++) await rør('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await rør('touchEnd'); },
    trin: (nr) => s.locator(`.forløb-linje .fl-prik[data-nr="${nr}"]`).click(),
  };
}
const NÆSTE = '.forløb-linje .fl-næste';

async function tablet() { // trin 1-3
  const { s, f, fase, når, hopTil, tryk, træk } = await åbn(1024, 768);
  await tryk('.fl-gæt');
  await når((t) => t.dyk.ring());
  await tryk('.ab-dyk:not(.ab-plet)');
  await hopTil((t) => t.sted() === 'inde' && t.dyk.tilstand() === 'inde');
  await fase('så');
  tjek('trin 1: et tryk på ringen dykker ned til klippen', await f((t) => t.tur.trinNu() === 'dyk' && t.sted() === 'inde'));

  await tryk(NÆSTE);
  await når((t) => t.tur.trinNu() === 'saml');
  await hopTil((t) => t.sted() === 'asteroider' && t.dyk.tilstand() === 'ude' && !t.flyver());
  await når((t) => t.samle().ramme);
  const før = await f((t) => ({ ...t.rammeMål(), ramme: t.samle().ramme }));
  await tryk('.fl-gæt');
  await tryk('.forløb-linje .fl-handling');
  await fase('så');
  const lille = await f((t) => t.rammeMål().b);
  await s.waitForFunction((b) => window.atomlabTest.solsystem.fænomen().rammeMål().b > b * 1.4, lille);
  await s.waitForTimeout(600);
  const efter = await f((t) => ({ ...t.rammeMål(), bund: document.querySelector('#solsystem .ab-ramme')?.getBoundingClientRect().bottom ?? null }));
  const boks = await s.evaluate(() => Math.min(...[...document.querySelectorAll('#solsystem .ob-tid, #solsystem .fl-næste')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().top)));
  tjek('trin 2: Månen står alene i rammen, til man samler klipperne', før.ramme && før.måne > 20 && !før.kugle, før);
  tjek('trin 2: kuglen er 0,34-0,38 gange så bred som Månen (samme skala), og rammen vokser over linjen og datoboksen', efter.kugle / efter.måne > 0.34 && efter.kugle / efter.måne < 0.38 && efter.måne > før.måne * 1.4 && efter.y + efter.h <= boks + 1, { efter, boks });

  await tryk(NÆSTE);
  await når((t) => t.tur.trinNu() === 'huller' && t.tur.skinne());
  await hopTil((t) => !t.flyver());
  const r = await s.locator('.ab-skinne input').boundingBox(), y = r.y + r.height / 2;
  await træk(r.x + 14, y, r.x + r.width * 0.45, y);
  await s.waitForTimeout(200);
  const halv = await s.evaluate((v) => document.querySelector('.forløb-linje').textContent.includes(v), TUR.vink.skinne);
  await træk(r.x + r.width * 0.45, y, r.x + r.width * 0.93, y);
  await fase('så');
  tjek('trin 3: halvvejs med ringen giver et vink, og helt til højre er klipperne sorteret', halv && await f((t) => t.sorter() >= 0.999 && !t.tur.skinne()), { halv });
  await når((t) => t.tur.spillet() && t.taktTur());
  const takt = [];
  for (let i = 0; i < 80 && await f((t) => t.takt().del < 4); i++) { await f((t) => t.hurtigFrem(2)); takt.push(await f((t) => t.takt().møder.length)); }
  // Skiltet ved hullet sættes først, når næste billede tegnes. Uden de to billeder var det skjult, hver gang siden ikke nåede
  // et billede mellem hurtigFrem og tjekket (25. december 2026)
  await s.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  tjek('trin 3: takten kører selv med tre møder og slutter ved hullet', Math.max(...takt) === 3 && await f((t) => t.takt().del === 4 && !t.takt().løber && t.sorter() >= 0.999 && t.hulMærke()), { møder: Math.max(...takt), ...await f((t) => ({ del: t.takt().del, løber: t.takt().løber, sorter: t.sorter(), hul: t.hulMærke() })) });
  await tryk('.forløb-linje .fl-tilbage');
  await når((t) => t.tur.trinNu() === 'saml');
  tjek('"‹" går tilbage til trin 2 uden skinnen, og klipperne spredes igen', await hopTil((t) => t.sorter() < 0.02 && !t.tur.skinne()));
  await s.close();
}

async function telefon() { // trin 4-5, slutningen og laboratoriet
  const { s, f, fase, når, hopTil, tryk, træk, trin } = await åbn(844, 390);
  // Står tiden (slaget og lupen) stille på pause?
  const pause = (tid) => s.evaluate(async (k) => {
    const S = window.atomlabTest.solsystem, tid = () => new Function('t', `return (${k})(t)`)(S.fænomen()), billede = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    S.sætTid('pause'); await billede(); const a = tid(); for (let i = 0; i < 5; i++) await billede(); const b = tid();
    S.sætTid('spil'); for (let i = 0; i < 20 && tid() === b; i++) await billede(); return [a, b, tid()];
  }, tid.toString());
  await trin(3);
  await når((t) => t.tur.trinNu() === 'vesta');
  await hopTil((t) => t.tur.syd());
  for (let i = 0; i < 6 && await f((t) => t.sted() !== 'rheasilvia'); i++) { await træk(420, 200, 420, 90); await s.waitForTimeout(400); }
  tjek('trin 4: drejer man sydpolen frem med en finger, glider kameraet selv til krateret', await f((t) => t.sted() === 'rheasilvia'), await f((t) => t.tur.sydVinkel()));
  await hopTil((t) => t.dyk.tilstand() === 'inde' && t.tur.fase() === 'så');
  await fase('så');
  await når((t) => t.slag.kører());
  const p = await pause((t) => t.slag.tid());
  tjek('trin 4: slaget spilles af sig selv, står stille på pause og går videre', p[0] > 0 && p[0] === p[1] && p[2] > p[1], p);

  await tryk(NÆSTE);
  await når((t) => t.tur.trinNu() === 'ceres');
  await hopTil((t) => t.tur.plet());
  tjek('trin 5: slaget er væk, og ringen står om pletten på Ceres', await f((t) => !t.slag.kører() && t.tur.plet()));
  await tryk('.ab-plet');
  await hopTil((t) => t.sted() === 'occator' && t.tur.fase() === 'så');
  await når((t) => t.lupe.vist());
  await s.waitForTimeout(300);
  const lupe = await s.evaluate(() => { const r = document.querySelector('.ab-lupe').getBoundingClientRect(); return { x: r.left, y: r.top, b: r.right, n: r.bottom, bund: innerHeight, linje: (({ left, top, right, bottom }) => r.left < right && left < r.right && r.top < bottom && top < r.bottom)(document.querySelector('.forløb-linje').getBoundingClientRect()) }; });
  tjek('trin 5: et tryk på pletten flyver ned i krateret, og lupen åbner i scenen uden at røre linjen', lupe.x >= 0 && lupe.y >= 0 && lupe.n <= lupe.bund && !lupe.linje, lupe);

  await tryk(NÆSTE);
  await s.locator('.fk-næste').first().click();
  const vej = s.locator('.færdig-lag button', { hasText: 'Leg frit' });
  await vej.waitFor();
  const kort = await vej.evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bund: r.bottom, h: innerHeight }; });
  tjek('slutningen: lupen er væk, og kortets veje kan nås på telefonen', kort.top >= 0 && kort.bund <= kort.h && await f((t) => !t.lupe.vist()), kort);
  await vej.click();
  await når((t) => !t.tur.kører());
  const rester = await s.evaluate(() => [...document.querySelectorAll('.ab-skinne, .ab-plet, .ab-syd, .ab-lupe, .ab-lupe-streg')].filter((e) => e.offsetParent).map((e) => e.className));
  // I laboratoriet kan slaget og lupen ses igen, og de forsvinder, når man flyver videre
  await f((t) => t.gå('rheasilvia'));
  await hopTil((t) => t.sted() === 'rheasilvia' && t.dyk.tilstand() === 'inde');
  await f((t) => t.slag.start());
  const lab = { rester, slag: await f((t) => t.slag.kører()) };
  await f((t) => t.gå('occator'));
  await hopTil((t) => t.sted() === 'occator' && t.dyk.tilstand() === 'inde');
  lab.efter = await f((t) => t.slag.kører());
  await f((t) => t.lupe.vis(true));
  lab.lupe = await f((t) => t.lupe.vist());
  await f((t) => t.gå('ceres'));
  await hopTil((t) => t.sted() === 'ceres' && !t.lupe.vist());
  lab.lupeEfter = await f((t) => t.lupe.vist());
  tjek('"Leg frit": intet fra turen bliver stående, og slaget og lupen kan ses igen og ryddes', !rester.length && lab.slag && !lab.efter && lab.lupe && !lab.lupeEfter, lab);
  await s.close();
}
await Promise.all([tablet(), telefon()].map((x) => x.catch((e) => tjek('turen kan gennemføres', false, e.message.split('\n').slice(0, 3).join(' ')))));
tjek('ingen fejl i konsollen', !konsol.length, konsol.join(' | ').slice(0, 400));
await browser.close();
process.exit(fejl ? 1 : 0);
