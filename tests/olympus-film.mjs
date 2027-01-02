// Filmen over Olympus Mons (js/solsystem/film.js, docs/plan-olympus-film.md): knappen findes kun ved Olympus Mons, intet
// hentes før trykket, filmen kører med undertekster og lyd, og scenen står stille imens. Lukkes med Escape, knappen og tilbage,
// og en fejl i hentningen giver en besked. På touch hentes den lille udgave, og ROLIG starter den ikke af sig selv.
import { stat } from 'node:fs/promises';
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { FILER, TEKSTER, LÆNGDE, FILM_KNAP, tekstVed } from '../js/data/olympus-film.js';
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// Data: størrelsen på knappen passer med filen, og teksterne kan nås og står i rækkefølge
for (const f of Object.values(FILER)) {
  const { size } = await stat(new URL(`../billeder/solsystem/${f.fil}`, import.meta.url));
  tjek(`${f.fil}: knappen siger den rigtige størrelse`, Math.round(size / 1e6) === f.mb, size);
}
tjek('underteksterne lapper ikke over, slutter før filmen og kan nås (højst 18 tegn i sekundet)',
  TEKSTER.every(([a, b, t], i) => a < b && b < LÆNGDE && t.length / (b - a) <= 18 && a >= (TEKSTER[i - 1]?.[1] ?? 0)),
  JSON.stringify(TEKSTER.map(([a, b, t]) => (t.length / (b - a)).toFixed(1))));

const b = await chromium.launch({ args: ARGS });
async function åbn(valg, fil) {
  const c = await b.newContext(valg);
  const s = await c.newPage();
  const hentede = [];
  // Filmens eget lydkort (det eneste med latencyHint 'playback' her) huskes, så testen kan se, at det lukkes
  await s.addInitScript(() => { const Org = window.AudioContext; window.filmkort = []; window.AudioContext = class extends Org { constructor(v) { super(v); if (v?.latencyHint === 'playback') window.filmkort.push(this); } }; });
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error') fejl.push('error: ' + m.text()); });
  s.on('request', (r) => { if (/film/.test(r.url())) hentede.push(r.url().split('/').pop()); });
  await s.goto(`${ADRESSE}/?test#solsystem:mars`);
  await s.waitForFunction(() => window.atomlabTest?.solsystem?.fænomen()?.ved?.() === 'mars' && atomlabTest.solsystem.knapper().length, null, { timeout: 60000, polling: 200 });
  const knap = FILM_KNAP(fil);
  const gåTil = async (sted) => {
    await s.evaluate((x) => { atomlabTest.solsystem.gåTil(x); atomlabTest.solsystem.fænomen().hop(); }, sted);
    await s.waitForFunction((x) => atomlabTest.solsystem.fænomen().ved() === x && !atomlabTest.solsystem.fænomen().tur().flyver, sted, { timeout: 60000, polling: 100 });
    await s.waitForTimeout(400); // (knapperne tjekkes fire gange i sekundet)
  };
  const findes = () => s.evaluate((k) => atomlabTest.solsystem.knapper().includes(k), knap);
  const tryk = () => s.locator('#solsystem button', { hasText: 'Se filmen' }).click();
  const film = () => s.evaluate(() => atomlabTest.solsystem.fænomen().film());
  const vent = (t) => s.waitForFunction((x) => atomlabTest.solsystem.fænomen().film()?.tilstand === x, t, { timeout: 60000, polling: 100 });
  const holdt = () => s.evaluate(async () => (await import('/js/scene3d.js')).tegningHoldt());
  return { c, s, hentede, gåTil, findes, tryk, film, vent, holdt };
}

{
  const { c, s, hentede, gåTil, findes, tryk, film, vent, holdt } = await åbn({ viewport: { width: 1280, height: 800 } }, FILER.stor);
  const først = await findes();
  await gåTil('caldera');
  const caldera = await findes();
  await gåTil('olympus');
  tjek('knappen findes kun ved Olympus Mons', !først && !caldera && await findes(), JSON.stringify([først, caldera]));
  tjek('intet til filmen er hentet før trykket (kun dens lille datafil)', hentede.every((n) => n === 'olympus-film.js'), JSON.stringify(hentede));

  // Fejl i hentningen, og så "Prøv igen"
  await s.route('**/olympus-film-*.mp4', (r) => r.fulfill({ status: 404, body: '' }));
  await tryk();
  await vent('fejl');
  tjek('en fejl i hentningen giver en dansk besked og "Prøv igen"', /kunne ikke hentes/.test(await s.textContent('#film .film-status')) && await s.locator('#film button', { hasText: 'Prøv igen' }).isVisible());
  fejl.splice(0, fejl.length, ...fejl.filter((f) => !/404/.test(f))); // (browserens egen linje om den 404, testen selv laver)
  await s.unroute('**/olympus-film-*.mp4');
  await s.locator('#film button', { hasText: 'Prøv igen' }).click();
  await vent('klar');
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().film()?.t > 0.1, null, { timeout: 30000, polling: 100 });
  const f = await film();
  tjek('filmen kører i 1920 × 1080 og er 45 s', f.bredde === 1920 && Math.abs(f.længde - LÆNGDE) < 0.1 && hentede.at(-1) === 'olympus-film-1080p.mp4', JSON.stringify(f));
  const billeder = () => s.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); const a = verden.renderer.info.render.frame; await new Promise((r) => setTimeout(r, 700)); return verden.renderer.info.render.frame - a; });
  const under = await billeder();
  tjek('scenen bagved tegnes ikke imens', await holdt() && under === 0, under);

  // Lyden (js/solsystem/filmlyd.js) følger filmen. Målt på det, der sendes til højttaleren
  const lyden = (til) => s.waitForFunction((x) => { const f = atomlabTest.solsystem.fænomen().film(); return x ? f.lyd && f.styrke > 0.005 : !f.lyd && f.styrke === 0; }, til, { timeout: 20000, polling: 100 }).then(() => true, () => false);
  tjek('lyden spiller, når filmen kører', await lyden(true), JSON.stringify(await film()));
  await s.locator('#film .film-lyd').click();
  const slukket = await lyden(false), knapper = await s.evaluate(() => [localStorage.getItem('atomlabLyd'), document.querySelector('#solsystem [data-lyd-knap]').textContent, document.querySelector('#film .film-lyd').title]);
  tjek('lydknappen slår lyden fra i hele AtomLab, og toplinjen viser det samme', slukket && (await film()).spiller && knapper.join() === 'fra,🔇,Slå lyden til', knapper.join());
  await s.locator('#film .film-lyd').click();
  tjek('og til igen midt i filmen', await lyden(true));

  // Spol: teksten følger filmen
  await s.locator('#film input').fill('20');
  await s.waitForFunction((t) => atomlabTest.solsystem.fænomen().film().tekst === t, tekstVed(20), { timeout: 20000, polling: 100 });
  tjek('underteksten følger, når man spoler', true);
  await s.keyboard.press(' ');
  await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().film().spiller, null, { polling: 100 });
  tjek('mellemrum holder pause, og lyden stopper', await lyden(false), JSON.stringify(await film()));
  await s.locator('#film .film-ærligt').click();
  tjek('"Ærligt talt" viser, hvad der er målt, og kilderne', await s.locator('#film .film-slut').isVisible() && /MOLA/.test(await s.textContent('#film .film-kilde')));

  await s.keyboard.press('Escape');
  await s.waitForFunction(() => !document.getElementById('film'), null, { polling: 100 });
  const efter = await billeder();
  tjek('Escape lukker, scenen går i gang igen, og man er stadig ved Olympus Mons', !(await holdt()) && efter > 0 && await findes(), efter);
  tjek('og filmens lydkort lukkes', await s.waitForFunction(() => window.filmkort.length === 1 && window.filmkort[0].state === 'closed', null, { timeout: 10000, polling: 100 }).then(() => true, () => false));

  await tryk();
  await s.waitForSelector('#film');
  await s.goBack();
  await s.waitForFunction(() => !document.getElementById('film'), null, { polling: 100 });
  tjek('tilbage-knappen lukker kun filmen', await s.evaluate(() => atomlabTest.aktiv() === 'solsystem' && atomlabTest.solsystem.fænomen().ved() === 'olympus') && !(await holdt()));

  await tryk();
  await vent('klar');
  await s.locator('#film input').fill('44.6');
  await vent('slut');
  await s.locator('#film button', { hasText: 'Tilbage til Mars' }).click();
  await s.waitForFunction(() => !document.getElementById('film'), null, { polling: 100 });
  tjek('til sidst kommer kortet, og "Tilbage til Mars" lukker', true);
  await c.close();
}
{
  const { c, s, hentede, gåTil, tryk, film, vent } = await åbn({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, FILER.lille);
  await gåTil('olympus');
  await tryk();
  await vent('klar');
  await s.waitForTimeout(700);
  const f = await film();
  tjek('touch: den lille udgave hentes, og med "reducer bevægelse" starter den ikke selv', hentede.at(-1) === 'olympus-film-720p.mp4' && f.bredde === 1280 && !f.spiller && f.t === 0, JSON.stringify(f));
  await c.close();
}
{
  // Lyden er slået fra i forvejen: Der laves slet intet lydkort
  const { c, s, gåTil, tryk, film, vent } = await åbn({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, storageState: { cookies: [], origins: [{ origin: ADRESSE, localStorage: [{ name: 'atomlabLyd', value: 'fra' }] }] } }, FILER.lille);
  await gåTil('olympus');
  await tryk();
  await vent('klar');
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().film()?.t > 0.5, null, { timeout: 30000, polling: 100 });
  const f = await film();
  tjek('er lyden slået fra, er filmen stille', !f.lyd && f.styrke === null && f.spiller, JSON.stringify(f));
  await c.close();
}
await b.close();
tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join('\n'));
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
