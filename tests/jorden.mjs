// Jorden og Solen i Solsystemet (Mars M4b): formlerne for Solen og Månen mod kendte værdier (uden browser),
// og visningerne i browseren (lyset efter tidspunktet, Jordens drejning, Månens plads, knapperne og Solen).
import { chromium, ADRESSE, ARGS, billedmappe, åbnTekst } from './hjaelp.mjs';
import { dageSidenJ2000, solen, månen, solUnder, solHøjde, månefase, faseNavn } from '../js/data/himmel.js';
import { RAND_U, randLys, drejetid, GRUPPER, ANTAL_PLETTER } from '../js/data/solen.js';
import { readFileSync } from 'node:fs';
const UD = billedmappe('jorden');
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const dag = (iso) => dageSidenJ2000(new Date(iso));
const vinkelForskel = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// ---------- Uden browser: Solens tegning (feedback nr. 3, 16. november 2026) ----------
{
  const kant = randLys(0, RAND_U[1]);
  tjek(`Solen: kanten er ${Math.round(kant * 100)} % af midten i grønt lys (ca. 40 %), og rød er lysere end blå`, Math.abs(kant - 0.4) < 0.05 && randLys(0, RAND_U[0]) > randLys(0, RAND_U[2]));
  tjek(`Solen: ${drejetid(0).toFixed(1)} døgn ved ækvator og ${drejetid(90).toFixed(1)} ved polerne (25 og 36, som siden)`, Math.abs(drejetid(0) - 25) < 0.01 && Math.abs(drejetid(90) - 36) < 0.01);
  tjek('Solen: en plet ved 30° er længere om en omgang end ved ækvator', drejetid(30) > drejetid(0) + 1);
  const bredder = GRUPPER.flatMap((g) => g.pletter.map(([, db]) => Math.abs(g.bredde + db)));
  tjek(`Solen: alle ${ANTAL_PLETTER} pletter ligger ved 5-35° bredde`, bredder.every((b) => b >= 5 && b <= 35), bredder.join());
  // stjerne() bruges stadig af Kosmos, Solstorm og Stjerneovnen, men ikke af Solen
  const kilde = (f) => readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8');
  // Kornene ser kun på de 8 nærmeste celler. Det giver kun det rigtige billede, når loftet over afstanden er højst (1 - udsvinget)²
  // (de står i stjernestoej.js, som Solen og Supernovaens stjerne deler)
  const nye = kilde('kosmos/stjernestoej.js').split('#else')[1];
  const tal = (n) => Number(nye.match(new RegExp(`#define ${n} ([0-9.]+)`))[1]);
  tjek(`Solen: kornene med 8 naboer har loftet ${tal('LOFT')} (højst ${((1 - tal('UDSVING')) ** 2).toFixed(4)}), så der ingen revner er`, tal('LOFT') <= (1 - tal('UDSVING')) ** 2 + 1e-9 && tal('FRA') === 0);
  tjek('Solen har sin egen shader, og Solstorm, overblikket og Stjerneovnen bruger stadig stjerne()',
    !/stjerne\(/.test(kilde('kosmos/solen.js').replace(/\/\/.*$/gm, '')) && ['kosmos/solstorm.js', 'kosmos/overblik.js', 'fusion.js'].every((f) => /stjerne\(/.test(kilde(f))));
}

// ---------- Uden browser: Månen ----------
// Meeus, "Astronomical Algorithms", eksempel 47.a: 12. april 1992 kl. 0 (TD): λ = 133,163°, β = −3,229°, afstand 368.410 km
{
  const m = månen(dag('1992-04-12T00:00:00Z'));
  tjek(`Meeus 47.a: Månens længde ${m.længde.toFixed(2)}° (133,16°)`, vinkelForskel(m.længde, 133.163) < 0.3);
  tjek(`Meeus 47.a: Månens bredde ${m.bredde.toFixed(2)}° (−3,23°)`, Math.abs(m.bredde + 3.229) < 0.3);
  tjek(`Meeus 47.a: afstand ${Math.round(m.afstand)} km (368.410 km)`, Math.abs(m.afstand - 368410) < 1500);
}
// Formørkelserne i 2026 (NASA's formørkelsessider): ringformet solformørkelse 17/2 kl. 12:12, total måneformørkelse 3/3
// kl. 11:33, total solformørkelse 12/8 kl. 17:46 og delvis måneformørkelse 28/8 kl. 4:13 (verdenstid). Ved en formørkelse
// står Månen lige ved eller lige over for Solen og tæt på Jordens banes plan.
for (const [navn, tid, mål] of [
  ['ringformet solformørkelse 17. februar', '2026-02-17T12:12Z', 0], ['total måneformørkelse 3. marts', '2026-03-03T11:33Z', 180],
  ['total solformørkelse 12. august', '2026-08-12T17:46Z', 0], ['delvis måneformørkelse 28. august', '2026-08-28T04:13Z', 180],
]) {
  const d = dag(tid);
  const m = månen(d);
  const vinkel = (m.længde - solen(d).længde + 360) % 360;
  tjek(`${navn}: Månen ${vinkel.toFixed(1)}° fra Solen og ${m.bredde.toFixed(2)}° fra banens plan`, vinkelForskel(vinkel, mål) < 1.5 && Math.abs(m.bredde) < 1.6);
  tjek(`${navn}: ${faseNavn(månefase(d))}`, faseNavn(månefase(d)) === (mål ? 'fuldmåne' : 'nymåne'));
}
// Afstanden hele året (NSSDC: i snit 363.300-405.500 km, de yderste ca. 356.400-406.700 km), og tiden fra fuldmåne til fuldmåne
{
  const timer = Array.from({ length: 365 * 24 }, (_, i) => dag('2026-01-01T00:00Z') + i / 24);
  const afst = timer.map((d) => månen(d).afstand);
  tjek(`Månens afstand i 2026: ${Math.round(Math.min(...afst))}-${Math.round(Math.max(...afst))} km`, Math.min(...afst) > 355000 && Math.max(...afst) < 408000 && Math.min(...afst) < 362000 && Math.max(...afst) > 404000);
  const fulde = [];
  for (let i = 1; i < timer.length - 1; i++) {
    const b = (d) => månefase(d).belyst;
    if (b(timer[i]) > b(timer[i - 1]) && b(timer[i]) >= b(timer[i + 1])) fulde.push(timer[i]);
  }
  const snit = (fulde.at(-1) - fulde[0]) / (fulde.length - 1);
  tjek(`fra fuldmåne til fuldmåne i snit ${snit.toFixed(2)} døgn (NSSDC: 29,53)`, Math.abs(snit - 29.53) < 0.05, fulde.length);
}

// ---------- Uden browser: Solen og Jordens drejning ----------
{
  const juni = solUnder(dag('2026-06-21T12:00Z'));
  tjek(`21. juni kl. 12 (verdenstid): Solen står lodret over ${juni.bredde.toFixed(2)}° N, ${juni.længde.toFixed(2)}° Ø`, Math.abs(juni.bredde - 23.43) < 0.05 && Math.abs(juni.længde) < 1.5);
  // Tidsjævningen: I Greenwich står Solen højest ca. 16 min før kl. 12 den 3. november (så kl. 12 står den ca. 4,1° mod vest)
  // og ca. 14 min efter kl. 12 den 11. februar (kl. 12 står den ca. 3,6° mod øst)
  const nov = solUnder(dag('2026-11-03T12:00Z')), feb = solUnder(dag('2026-02-11T12:00Z'));
  tjek(`3. november kl. 12: Solen står over ${nov.længde.toFixed(2)}° (ca. −4,1°)`, nov.længde < -3.5 && nov.længde > -4.6);
  tjek(`11. februar kl. 12: Solen står over ${feb.længde.toFixed(2)}° (ca. 3,6°)`, feb.længde > 3.0 && feb.længde < 4.2);
  // København 21. december: solopgang kl. 8:38 dansk tid (sunrisesunsettime.org), altså 7:38 verdenstid
  const KBH = [55.68, 12.57];
  const op = Array.from({ length: 120 }, (_, i) => i).find((i) => solHøjde(dag('2026-12-21T07:00Z') + i / 1440, ...KBH) > -0.833);
  tjek(`København 21. december: Solen står op kl. ${7 + Math.floor(op / 60)}:${String(op % 60).padStart(2, '0')} verdenstid (7:38)`, Math.abs(op - 38) <= 3);
  const højst = Math.max(...Array.from({ length: 300 }, (_, i) => solHøjde(dag('2026-06-21T09:00Z') + i / 1440, ...KBH)));
  tjek(`København 21. juni: Solen står højst ${højst.toFixed(1)}° (57,8°)`, Math.abs(højst - 57.8) < 0.2);
}

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
async function side(vp, opt = {}) {
  const s = await (await b.newContext({ viewport: vp, ...opt })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await s.goto(`${ADRESSE}/?test#solsystem`);
  await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  return s;
}
const f = (s, kode, arg) => s.evaluate(([k, a]) => new Function('f', 'a', `return (${k})`)(atomlabTest.solsystem.fænomen(), a), [kode, arg]);

const s = await side({ width: 1280, height: 800 });
// ---------- Solen ----------
tjek('Solsystemet åbner på overblikket (forsiden, 15. november 2026)', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'overblik');
await s.evaluate(() => atomlabTest.solsystem.vælg('solen'));
tjek('Solen: sort himmel', !(await s.evaluate(() => atomlabTest.solsystem.tåger())));
const solTekst = await s.textContent('#solsystemTekst');
tjek('Solen: tekst om fusion og 109 Jorder', /fusion/.test(solTekst) && /109 Jorder/.test(solTekst));
tjek('Solen: link til Stjerneovnen', (await s.getAttribute('#solsystemTekst a:has-text("Stjerneovnen")', 'href')) === '#fusion');
tjek('Solen: Solens egen shader bruges', (await f(s, 'f.shader()')) === 'solen');
// Koronaen og buerne (3D-reviewets nr. 2, 22. december 2026)
{
  const k = await f(s, 'f.korona()');
  tjek('Solen: koronaen vises med tre lag på pc', k.vist && k.lag === 3, JSON.stringify(k));
  // 40 s i spring på 1 s: antallet af buer, den højeste og hvor langt fra kanten de er midt i livet
  const forløb = await s.evaluate(() => {
    const S = atomlabTest.solsystem, ud = [];
    S.kameraFrem();
    for (let i = 0; i < 40; i++) { S.spol(1); ud.push(S.fænomen().buer()); }
    return ud;
  });
  const senere = forløb.slice(10);
  tjek('Solen: efter 10 s er der hele tiden 1-3 buer, og for det meste mindst to', senere.every((b) => b.length >= 1 && b.length <= 3) && senere.filter((b) => b.length >= 2).length > 20, senere.map((b) => b.length).join(''));
  const midt = senere.flat().filter((b) => b.k > 0.4 && b.k < 0.6), alle = senere.flat();
  tjek('Solen: buerne rejser sig og falder ned (højest midt i livet, højst 0,36 solradier)', midt.length > 3 && Math.max(...alle.filter((b) => b.k < 0.1).map((b) => b.højde), 0) < Math.min(...midt.map((b) => b.højde)) && Math.max(...alle.map((b) => b.højde)) < 0.361, midt.map((b) => b.højde.toFixed(2)).join());
  tjek('Solen: buerne står ved kanten midt i livet', midt.every((b) => Math.abs(b.fraKanten) < 35), midt.map((b) => b.fraKanten.toFixed(0)).join());
  await s.evaluate(() => atomlabTest.solsystem.sætTid('pause'));
  const før = await f(s, '[f.korona().tid, f.buer()]');
  await s.waitForTimeout(400);
  tjek('Solen: korona og buer står stille på pause', JSON.stringify(før) === JSON.stringify(await f(s, '[f.korona().tid, f.buer()]')));
  await s.evaluate(() => atomlabTest.solsystem.sætTid('spil'));
  tjek('Solen: "Ærligt talt" siger, at koronaen er en million gange svagere, med vej til Formørkelser', /en million gange svagere/.test(solTekst) && (await s.evaluate(() => atomlabTest.solsystem.side().knapper.some((x) => x.mål === 'solsystem:formoerkelser' && x.findes))));
}
tjek('Solen: der er solpletter at se', (await f(s, 'f.pletter()')).length >= 3);
const radier = await f(s, 'f.radier()');
tjek(`Solen: Jorden er ${(radier.sol / radier.jorden).toFixed(1)} gange mindre (109,2)`, Math.abs(radier.sol / radier.jorden - 109.2) < 0.1);
await s.click('#solsystemStyr > summary'); // foldet sammen fra start (22. december 2026)
await s.click('#solsystemStyr .kontakt:has-text("Jorden ved siden af")');
tjek('"Jorden ved siden af" viser Jorden', await f(s, 'f.jordenVist()'));
await s.waitForTimeout(2500);
await s.screenshot({ path: `${UD}/pc-solen-jorden.png` });
await åbnTekst(s);
await s.click('#solsystemTekst a:has-text("Stjerneovnen")');
await s.waitForFunction(() => document.querySelector('#fusion:not(.skjult)'));
tjek('linket åbner Stjerneovnen', true);
await s.evaluate(() => { location.hash = '#solsystem'; });
await s.waitForFunction(() => document.querySelector('#solsystem:not(.skjult)'));

// ---------- Jorden ----------
await s.click('#solsystem .sol-klode[data-id="jorden"]');
await s.waitForFunction(() => !document.querySelector('#solsystemVindue .rejseskilt')?.classList.contains('vist'), null, { timeout: 20000, polling: 50 }); // rejseskiltet (kloden bygges, når det er tegnet)
tjek('et tryk på Jorden åbner Jorden', (await s.evaluate(() => atomlabTest.solsystem.valgt())) === 'jorden');
const knapper = await s.evaluate(() => atomlabTest.solsystem.knapper());
tjek('ingen knapper i bjælken og Styr-boksen ("Drej Jorden" er ⏩, og Månen står i træet)', knapper.length === 0, JSON.stringify(knapper));
tjek('tidsknappen har ⏩ ved Jorden', await s.isVisible('#solsystemTid button[data-tid="hurtig"]'));
tjek('Jorden: sort himmel', !(await s.evaluate(() => atomlabTest.solsystem.tåger())));
const nu = await f(s, 'f.tid()');
tjek('tidspunktet er nu', Math.abs(nu - Date.now()) < 60000);
// Lyset passer med tidspunktet: punktet under Solen (regnet ud fra 3D-billedet) er det samme som i formlerne
for (const tid of ['2026-06-21T12:00Z', '2026-12-21T07:38Z', '2026-03-20T18:00Z']) {
  await f(s, 'f.sætTid(a)', Date.parse(tid));
  const vist = await f(s, 'f.solUnder()');
  const regnet = solUnder(dag(tid));
  tjek(`${tid}: Solen står over ${vist.bredde.toFixed(1)}°, ${vist.længde.toFixed(1)}° i 3D-billedet (formlen: ${regnet.bredde.toFixed(1)}°, ${regnet.længde.toFixed(1)}°)`,
    Math.abs(vist.bredde - regnet.bredde) < 0.2 && vinkelForskel(vist.længde, regnet.længde) < 0.3);
}
await f(s, 'f.sætTid(a)', Date.parse('2026-06-21T12:00Z'));
tjek('uret: 21. juni kl. 14 i Danmark, Solen er oppe', /søndag 21\. juni kl\. 14\.00\. Solen er oppe/.test((await f(s, 'f.ur()'))[0]), (await f(s, 'f.ur()'))[0]);
await f(s, 'f.sætTid(a)', Date.parse('2026-12-21T20:00Z'));
tjek('uret: 21. december kl. 21, Solen er nede', /Solen er nede/.test((await f(s, 'f.ur()'))[0]), (await f(s, 'f.ur()'))[0]);
await f(s, 'f.sætTid(a)', Date.parse('2026-03-03T11:33Z'));
tjek('uret: fuldmåne ved måneformørkelsen 3. marts', /Månen: fuldmåne, 100 % belyst/.test((await f(s, 'f.ur()'))[1]), (await f(s, 'f.ur()'))[1]);
// Månen: den rigtige afstand og størrelse (ca. 30 Jorder på række)
const m = await f(s, 'f.måne()');
const regnetM = månen(dag('2026-03-03T11:33Z'));
tjek(`Månen står ${Math.round(m.afstand)} km væk (formlen: ${Math.round(regnetM.afstand)} km)`, Math.abs(m.afstand - regnetM.afstand) < 1);
tjek(`Månens radius ${m.radius} km og Jordens ${m.jord} km (NSSDC)`, m.radius === 1737.4 && m.jord === 6371);
tjek(`ved fuldmåne står Månen lige over for Solen (${(Math.acos(-m.solRetning.reduce((t, v, i) => t + v * m.måneRetning[i], 0)) * 180 / Math.PI).toFixed(1)}°)`,
  m.solRetning.reduce((t, v, i) => t + v * m.måneRetning[i], 0) < -0.999);
// Nordpolen hælder mod Solen om sommeren: vinklen mellem aksen og Solen giver dagens deklination
await f(s, 'f.sætTid(a)', Date.parse('2026-06-21T12:00Z'));
const pol = await f(s, 'f.nordpol()');
const solR = (await f(s, 'f.måne()')).solRetning;
const dekl = Math.asin(pol.reduce((t, v, i) => t + v * solR[i], 0)) * 180 / Math.PI;
tjek(`21. juni: Solen står ${dekl.toFixed(2)}° nord for ækvator (23,43°)`, Math.abs(dekl - 23.43) < 0.1);

// ⏩ (før "Drej Jorden"): tiden går ca. 820 gange hurtigere, og Jorden drejer mod øst (Solen flytter sig mod vest hen
// over Jorden)
const før = await f(s, '[f.tid(), f.solUnder().længde]');
await s.click('#solsystemTid button[data-tid="hurtig"]');
tjek('⏩: teksten siger, at tiden går hurtigere', /800 gange hurtigere/.test(await s.textContent('#solsystemForklaring')));
await s.evaluate(() => atomlabTest.solsystem.spol(8)); // spoles frem (testbrowseren tegner kun få billeder i sekundet)
const efter = await f(s, '[f.tid(), f.solUnder().længde]');
const timer = (efter[0] - før[0]) / 3600000;
const vest = ((før[1] - efter[1]) % 360 + 360) % 360;
tjek(`⏩: tiden gik ${timer.toFixed(1)} timer frem`, timer > 1, JSON.stringify([før, efter]));
tjek(`Jorden drejer mod øst: Solen flyttede sig ${vest.toFixed(0)}° mod vest (ca. 15° i timen: ${(timer * 15.04 % 360).toFixed(0)}°)`, Math.abs(vest - (timer * 15.04) % 360) < 3);
// Pause: tiden står stille, og mellemrum går tilbage til ⏩ (det, tiden gik med før)
await s.click('#solsystemTid button[data-tid="pause"]');
const p0 = await f(s, 'f.tid()');
await s.waitForTimeout(600);
tjek('pause: tiden står stille', (await f(s, 'f.tid()')) === p0);
await s.mouse.click(640, 400);
await s.keyboard.press('Space');
tjek('mellemrum efter ⏩ og ⏸: tiden går hurtigt igen', (await s.evaluate(() => atomlabTest.solsystem.tidsknap())) === 'hurtig');
await s.click('#solsystemTid button[data-tid="spil"]');
tjek('▶: tiden går normalt, og teksten siger "Lige nu"', /Lige nu/.test(await s.textContent('#solsystemForklaring')));
// Under pause flyver kameraet stadig (flyvningen kører uden for fænomenets ur)
await s.click('#solsystemTid button[data-tid="pause"]');
const flyvFør = await s.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return verden.kamera.position.toArray(); });
await s.click('#solsystemTræ button[data-sted="månen"]');
const fløj = await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().flyver(), null, { timeout: 30000, polling: 200 }).then(() => true, () => false);
const flyvEfter = await s.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return verden.kamera.position.toArray(); });
tjek('under pause flyver kameraet stadig ud til Månen (uden at spole)', fløj && (await f(s, 'f.ved()')) === 'månen' && Math.hypot(...flyvFør.map((v, i) => v - flyvEfter[i])) > 1 && (await s.evaluate(() => atomlabTest.solsystem.pause())), JSON.stringify([flyvFør, flyvEfter]));
await s.click('#solsystemTræ button[data-sted="jorden"]');
await f(s, 'f.hop()');
await s.click('#solsystemTid button[data-tid="spil"]');

// "Månen": kameraet flyver ud til Månen og tilbage
await f(s, 'f.sætTid(a)', Date.now());
await s.waitForTimeout(1500);
await s.screenshot({ path: `${UD}/pc-jorden.png` });
await s.click('#solsystemTræ button[data-sted="månen"]');
await f(s, 'f.hop()');
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().flyver());
tjek('"Månen": kameraet er ved Månen', (await f(s, 'f.ved()')) === 'månen' && (await s.evaluate(() => atomlabTest.solsystem.side().nøgle)) === 'jorden:månen');
const kam = await s.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return verden.kamera.position.length(); });
tjek(`kameraet er tæt på Månen (${kam.toFixed(1)} enheder fra midten, Månens radius 1,74)`, kam > 1.74 && kam < 20);
await s.waitForTimeout(1500);
await s.screenshot({ path: `${UD}/pc-maanen.png` });
// "Lys på hele Månen" (kun ved Månen): lyset kommer fra kameraets side og glider over
tjek(`Månens højdekort er hentet (${(await f(s, 'f.ditLys()')).højde} punkter bredt)`, (await f(s, 'f.ditLys()')).højde >= 1024);
const lysKontakt = '#solsystemStyr .kontakt:has-text("Lys på hele Månen")';
tjek('ved Månen: kontakten "Lys på hele Månen" er slået fra', (await s.$$(lysKontakt)).length === 1 && !(await f(s, 'f.ditLys()')).til);
await s.click(lysKontakt);
const lysGled = await s.waitForFunction(() => atomlabTest.solsystem.fænomen().ditLys().styrke === 1, null, { timeout: 5000, polling: 50 }).then(() => true, () => false);
tjek('kontakten slår lyset til, og det glider helt over', lysGled && (await f(s, 'f.ditLys()')).til);
tjek('"Lige nu" siger, at lyset kommer fra dig', /Lyset kommer fra dig/.test(await s.textContent('#solsystemForklaring')));
await s.screenshot({ path: `${UD}/pc-maanen-lys.png` });
await s.click('#solsystemTræ button[data-sted="jorden"]');
await f(s, 'f.hop()');
tjek('"Jorden" i træet: tilbage ved Jorden', (await f(s, 'f.ved()')) === 'jorden');
tjek('ved Jorden: kontakten er væk, og lyset er slået fra', (await s.$$(lysKontakt)).length === 0 && !(await f(s, 'f.ditLys()')).til);
// Skift væk: Jordens ur forsvinder
await s.click('#solsystem .kosmos-valg[data-id="mars"]');
await s.waitForFunction(() => !document.querySelector('#solsystemVindue .rejseskilt')?.classList.contains('vist'), null, { timeout: 20000, polling: 50 }); // rejseskiltet
tjek('Jordens ur er væk, når Mars vælges', (await s.$$('#solsystemOverlag .jord-ur')).length === 0);
await s.context().close();

// ---------- Telefon på højkant: uret kan ses ----------
{
  const t = await side({ width: 390, height: 844 }, { hasTouch: true, isMobile: true });
  await t.evaluate(() => atomlabTest.solsystem.vælg('solen'));
  tjek('telefon: Solen har koronaen med ét lag og ingen buer, og teksten siger det', (await f(t, 'f.korona().lag')) === 1 && (await f(t, 'f.buer()')) === null && /kun tegnet på en computer/.test(await t.textContent('#solsystemTekst')));
  await t.evaluate(() => atomlabTest.solsystem.vælg('jorden'));
  await t.waitForTimeout(1500);
  const ur = await t.evaluate(() => { const r = document.querySelector('#solsystemOverlag .jord-ur').getBoundingClientRect(); const v = document.getElementById('solsystemVindue').getBoundingClientRect(); return { inde: r.left >= v.left - 1 && r.right <= v.right + 1 && r.bottom <= v.bottom + 1 && r.top >= v.top, h: r.height }; });
  tjek('telefon: uret står inde i 3D-billedet', ur.inde && ur.h > 10, JSON.stringify(ur));
  await t.screenshot({ path: `${UD}/telefon-jorden.png` });
  await t.context().close();
}

// ---------- Ankomsten fra natsiden (js/solsystem/ankomst.js, slået fra i de andre tests) ----------
{
  const kam = (p) => p.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const v = verden.kamera.position.clone().sub(verden.styring.target);
    const sol = atomlabTest.solsystem.fænomen().måne().solRetning;
    const afstand = v.length();
    v.normalize();
    return { afstand, retning: v.toArray(), sol: v.x * sol[0] + v.y * sol[1] + v.z * sol[2], ro: verden.målAfstand === null, mål: verden.styring.target.length() };
  });
  const kører = (p) => p.evaluate(() => atomlabTest.solsystem.fænomen().ankomst().kører);
  const slut = (p) => p.waitForFunction(() => !atomlabTest.solsystem.fænomen().ankomst().kører, null, { timeout: 60000, polling: 50 }).then(() => true, () => false);
  const forfra = (p) => p.evaluate(() => { atomlabTest.solsystem.fænomen().ankomst?.().test.glem(); atomlabTest.solsystem.vælg('mars'); atomlabTest.solsystem.vælg('jorden'); });
  const åbn = async (valg = {}) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 }, ...valg });
    await c.addInitScript(() => { globalThis.atomlabAnkomst = true; });
    const p = await c.newPage();
    p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
    await p.goto(`${ADRESSE}/?test#solsystem`);
    await p.evaluate(() => atomlabTest.solsystem.vælg('jorden'));
    return p;
  };
  const p = await åbn();
  await p.evaluate(() => atomlabTest.solsystem.fænomen().ankomst().test.hold(0));
  await p.waitForTimeout(300);
  const først = await kam(p);
  tjek(`ankomst: kameraet begynder over natsiden, væk fra Solen`, (await kører(p)) && først.sol < -0.7, JSON.stringify(først));
  await p.evaluate(() => atomlabTest.solsystem.fænomen().ankomst().test.hold(null));
  await p.click('#solsystemTid button[data-tid="pause"]'); // (et tryk springer over, så turen er slut her)
  tjek('ankomst: et tryk springer over', await slut(p));
  await p.waitForTimeout(200);
  const efterTryk = await kam(p);
  // Anden gang åbner Jorden som før: kameraet zoomer ind til det samme sted
  await p.evaluate(() => { atomlabTest.solsystem.vælg('mars'); atomlabTest.solsystem.vælg('jorden'); });
  await p.waitForTimeout(200);
  tjek('ankomst: anden gang sker den ikke', !(await kører(p)));
  await p.evaluate(async () => { globalThis.verdenTest = (await import('/js/scene3d.js')).verden; });
  await p.waitForFunction(() => verdenTest.målAfstand === null, null, { timeout: 30000, polling: 100 });
  const før = await kam(p);
  const ens = (a, c) => Math.abs(a.afstand - c.afstand) < 0.05 && a.mål < 1e-6 && Math.hypot(...a.retning.map((x, i) => x - c.retning[i])) < 0.01;
  tjek(`ankomst: slutstedet er det samme som før (${efterTryk.afstand.toFixed(2)} og ${før.afstand.toFixed(2)})`, ens(efterTryk, før), JSON.stringify([efterTryk, før]));
  // Hele turen under pause, uden at springe over
  await forfra(p);
  await p.evaluate(() => document.querySelector('#solsystemTid button[data-tid="pause"]').click());
  tjek('ankomst: kører færdig af sig selv, også under pause, og ender samme sted', (await kører(p)) && (await slut(p)) && ens(await kam(p), før) && (await p.evaluate(() => atomlabTest.solsystem.pause())));
  await forfra(p);
  await p.waitForTimeout(200);
  await p.evaluate(() => document.activeElement.blur()); // (har en knap fokus, trykker tasten også på den)
  await p.keyboard.press('Space');
  tjek('ankomst: en tast springer over, og mellemrum giver ikke pause', (await slut(p)) && ens(await kam(p), før) && !(await p.evaluate(() => atomlabTest.solsystem.pause())));
  // Et link direkte til Månen
  await p.evaluate(async () => { atomlabTest.solsystem.fænomen().ankomst().test.glem(); location.hash = '#menu'; });
  await p.waitForFunction(() => document.querySelector('#solsystem.skjult'));
  await p.evaluate(async () => { (await import('/js/gaa.js')).åbnFænomen('solsystem', 'jorden', 'månen'); });
  await p.waitForFunction(() => document.querySelector('#solsystem:not(.skjult)'));
  await p.waitForTimeout(200);
  tjek('ankomst: et link til Månen flyver direkte til Månen', !(await kører(p)) && (await f(p, 'f.ved()')) === 'månen');
  await p.context().close();
  const r = await åbn({ reducedMotion: 'reduce' });
  await r.waitForTimeout(300);
  tjek('ankomst: sker ikke med "reducer bevægelse"', !(await kører(r)) && (await kam(r)).ro);
  await r.context().close();
}

console.log(fejl.length ? 'Konsol: ' + fejl.join(' | ') : 'Konsol: ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig || fejl.length ? 1 : 0);
