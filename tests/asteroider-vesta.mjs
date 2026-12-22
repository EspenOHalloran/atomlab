// Vesta i Asteroidebæltet (A3b, js/asteroider/klode.js): flyvningen langs Dawns vej, kloden, stederne og vejen ud.
import { chromium, ADRESSE, ARGS, toBilleder } from './hjaelp.mjs';
import { SIDE, SIDER, TEKST } from '../js/data/sider/asteroider.js';
import { SIDE as MARS } from '../js/data/sider/mars.js';
import { SIDE as JUPITER } from '../js/data/sider/jupiter.js';

let fejl = 0;
const tjek = (navn, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FEJL'} ${navn}${ok || info === '' ? '' : ` (${info})`}`); if (!ok) fejl++; };
const browser = await chromium.launch({ args: ARGS });
const konsol = [];
async function åbn(valg = {}) {
  const side = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...valg });
  side.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  side.on('pageerror', (e) => konsol.push(e.message));
  await side.goto(`${ADRESSE}?test#solsystem`);
  await side.waitForFunction(() => window.atomlabTest?.solsystem?.valgt?.(), null, { timeout: 60000 });
  await side.evaluate(() => window.atomlabTest.solsystem.vælg('asteroider'));
  await side.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.hentet?.(), null, { timeout: 60000 });
  return { side, f: (kode, a) => side.evaluate(([k, x]) => new Function('t', 's', 'a', `return (${k})(t, s, a)`)(window.atomlabTest.solsystem.fænomen(), window.atomlabTest.solsystem, x), [kode.toString(), a]) };
}
// Teksterne: hvert sted har sin egen side, og man kan komme til Vesta fra bæltet, Mars og Jupiter
const steder = ['vesta', 'rheasilvia', 'toppen', 'snemanden'];
tjek('hvert sted har to tal, sin egen tekst, 1-4 spørgsmål, "Vil du vide mere?" og "Ærligt talt"', steder.every((x) => SIDER[x]?.tal.length === 2 && SIDER[x].kort !== SIDE.kort && SIDER[x].emner.length >= 1 && SIDER[x].emner.length <= 4 && SIDER[x].nørd && SIDER[x].ærligt), steder.filter((x) => !SIDER[x]).join());
tjek('"Ærligt talt" ved Vesta siger, at nordpolens farve er gættet, og at skyggerne i billederne er regnet væk', /Nordpolen.*gættet/.test(SIDER.vesta.ærligt) && /regnet væk/.test(SIDER.vesta.ærligt));
tjek('Vesta kan nås fra bæltet, Mars og Jupiter', SIDE.videre.join().includes('data-sted="vesta"') && [MARS, JUPITER].every((x) => x.videre.join().includes('data-gaa="solsystem:asteroider:vesta"')));
const { side, f } = await åbn();
const panel = () => side.evaluate(() => document.querySelector('#solsystem .højre-panel').textContent);
const billeder = () => side.evaluate(async () => { const { lager } = await import('./js/solsystem/hent.js'); return [...lager.keys()].filter((n) => /^asteroider\/(vesta|ceres)/.test(n)); });

// Tiden på pause før datoen sættes: Ellers kan ét billede imellem flytte datoen 1,5 døgn (under belastning)
await f((t, s) => { s.sætTid('pause'); t.hop(); t.sætDato(Date.UTC(2026, 11, 21)); });
await f((t) => { t.gå('vesta'); t.dyk.frys(true); });
// Dawns vej: datoen og Dawn, og Vesta bliver i billedet, mens kameraet zoomer ind
const vej = [];
for (const x of [2, 4, 5.8]) { await f((t, s, a) => t.dyk.sætTid(a), x); await side.waitForTimeout(150); vej.push(await f((t) => ({ ...t.klode.tilstand(), w: t.dyk.kamera().wKm, vesta: t.navne().includes('vesta') }))); }
tjek('på vej: datoen går fra 2007 mod juli 2011, og skiltet viser den', vej[0].dato > Date.UTC(2007, 8, 28) && vej[0].dato < vej[1].dato && vej[1].dato < vej[2].dato && vej[2].dato <= Date.UTC(2011, 6, 17) && /^Dawn: \S+ 20\d\d$/.test(vej[1].skilt), JSON.stringify(vej));
tjek('kameraet zoomer ind hele vejen, og Vesta har sit navn', vej[0].w > vej[1].w && vej[1].w > vej[2].w && vej[1].vesta, JSON.stringify(vej.map((v) => v.w)));
await f((t) => { t.dyk.frys(false); t.dyk.hop(); });
await side.waitForFunction(() => { const k = window.atomlabTest.solsystem.fænomen().klode.tilstand(); return k.kort && k.tabel && !k.påVej; }, null, { timeout: 60000 });
const hele = await f((t) => ({ ...t.klode.tilstand(), til: t.dyk.tilstand(), høj: t.klode.højde(), dato: t.dato(), tæller: t.dyk.tæller(), mærke: t.dyk.mærke(), ring: t.dyk.ring() }));
tjek('fremme ved hele Vesta i juli 2011, uden klippens tæller og mærke', hele.til === 'inde' && !hele.sted && hele.dato === Date.UTC(2011, 6, 16) && hele.høj > 300 && hele.høj < 4000 && !hele.tæller && !hele.mærke && !hele.ring && !hele.skilt, JSON.stringify(hele));

tjek('panelet ved Vesta viser Vestas tekst og ikke bæltets', await panel().then((x) => x.includes(SIDER.vesta.kort) && !x.includes(SIDE.kort)));

// Stederne: kameraet er aldrig under jorden på vejen, og Solen står lavt, når man er der
for (const [id, maksSol] of [['toppen', 16], ['snemanden', 28], ['rheasilvia', 21]]) {
  await f((t, s, a) => { t.gå(a); t.dyk.frys(true); }, id);
  let lavest = Infinity;
  for (let x = 0; x <= 4.2; x += 0.3) { await f((t, s, a) => t.dyk.sætTid(a), x); lavest = Math.min(lavest, await f((t) => t.klode.højde())); }
  await f((t) => { t.dyk.frys(false); t.dyk.hop(); });
  const r = await f((t, s, a) => ({ sted: t.sted(), til: t.dyk.tilstand(), høj: t.klode.højde(), sol: t.klode.sol(a) }), id);
  tjek(`${id}: over jorden på hele vejen, og Solen står lavt`, r.sted === id && r.til === 'inde' && lavest > 2 && r.høj > 2 && r.sol > 5 && r.sol < maksSol, JSON.stringify({ lavest, ...r }));
}
// Slagskyggerne og de skarpe net (klippeskygge.js)
const netSne = await f((t) => t.klode.skygger().net.join()).catch(() => ''); // (ved Rheasilvia)
await f((t) => { t.gå('toppen'); t.dyk.hop(); });
await toBilleder(side); // (skiltene kommer i billedet efter hoppet)
await side.waitForTimeout(300);
const vedTop = await side.evaluate(() => [...document.querySelectorAll('#solsystem .ob-navn')].filter((e) => !e.hidden).map((e) => e.textContent.trim()));
tjek('ved Toppen står bjergets skilt og panelets tekst, og Jupiter bag jorden har intet navn', vedTop.includes(TEKST.stedSkilte.toppen) && !vedTop.includes('Jupiter') && (await panel()).includes(SIDER.toppen.kort), vedTop.join());
const sk = await f((t) => { t.klode.regn(0, true); return { ...t.klode.skygger(), top: t.klode.radius('toppen'), skygge: [50, 80, 100, 120].map((x) => t.klode.iSol('toppen', x)), sol: [-15, -30, -45].map((x) => t.klode.iSol('toppen', x)) }; });
tjek('Toppen kaster en skygge på over 100 km væk fra Solen, og siden mod Solen er lys (som regnet i Python fra højdekortet)', sk.glid === 1 && sk.skygge.every((x) => x < 0.25) && sk.sol.every((x) => x > 0.9), JSON.stringify(sk));
tjek('sydpolens net er på, og Toppen har højdekortets højde (237,6 km fra midten)', netSne === 'syd' && sk.net.join() === 'syd' && Math.abs(sk.top - 237.6) < 0.8, JSON.stringify([netSne, sk.net, sk.top]));
// Man kan ikke selv trække kameraet ned i jorden
await side.mouse.move(640, 300); await side.mouse.down(); await side.mouse.move(640, 60, { steps: 8 }); await side.mouse.up();
for (let i = 0; i < 12; i++) await side.mouse.wheel(0, -400);
await side.waitForTimeout(500);
const ned = await f((t) => t.klode.højde());
tjek('trækker og zoomer man ned, bliver kameraet over jorden', ned > 1 && ned < 80, ned);

// Ud igen: datoen er den samme som før, scenen står i AU, og kortene er frigivet
const før = await billeder();
await f((t) => { t.gå('asteroider'); t.dyk.hop(); });
await side.waitForTimeout(300);
const ude = await f((t) => ({ til: t.dyk.tilstand(), klode: t.klode.tilstand().id, dato: t.dato(), k: t.solSkala().k, sted: t.sted() }));
const efter = await billeder();
tjek('ud igen: hele bæltet på den samme dato som før', ude.til === 'ude' && !ude.klode && ude.k === 1 && ude.dato === Date.UTC(2026, 11, 21), JSON.stringify(ude));
tjek('Vestas kort er frigivet', før.length >= 2 && efter.length === 0, `${før.length} → ${efter.join()}`);

// Reducer bevægelse: en toning i stedet for flyvningen
const rolig = await åbn({ reducedMotion: 'reduce' });
const r = await rolig.f((t, s) => { t.hop(); s.spol(0.3); s.gåTil('vesta'); s.spol(0.6); return t.dyk.tilstand(); });
tjek('med "reducer bevægelse" er man ved Vesta efter en toning på under 1 s', r === 'inde', r);
tjek('ingen fejl i konsollen', konsol.length === 0, konsol.slice(0, 3).join(' | '));
await browser.close();
console.log(fejl ? `\n${fejl} fejl` : '\nAlt i orden');
process.exit(fejl ? 1 : 0);
