// Ceres i Asteroidebæltet (A3c, js/asteroider/klode.js): flyvningen fra Vesta, pletterne, stederne og vejen ud.
import { chromium, ADRESSE, ARGS, toBilleder } from './hjaelp.mjs';
import { KLODER, STEDER } from '../js/data/asteroider/kloder.js';
import { SIDE, SIDER, TEKST } from '../js/data/sider/asteroider.js';

let fejl = 0;
const tjek = (navn, ok, info = '') => { console.log(`${ok ? 'OK  ' : 'FEJL'} ${navn}${ok || info === '' ? '' : ` (${info})`}`); if (!ok) fejl++; };
// Pletterne ligger i Occator (92 km bredt)
const km = (a, b) => { const g = Math.PI / 180, R = KLODER.ceres.radius; return R * g * Math.hypot(a.bredde - b.bredde, (a.længde - b.længde) * Math.cos(a.bredde * g)); };
tjek('pletterne ligger i Occator, og Cerealia i midten', km(STEDER.cerealia, STEDER.occator) < 8 && km(STEDER.vinalia, STEDER.occator) < 40, [km(STEDER.cerealia, STEDER.occator), km(STEDER.vinalia, STEDER.occator)].join());
// Teksterne: hvert sted har sin egen side, og man kan komme til Ceres fra bæltet og Vesta
const sider = ['ceres', 'occator', 'ahuna'];
tjek('hvert sted har to tal, sin egen tekst, 1-4 spørgsmål, "Vil du vide mere?" og "Ærligt talt"', sider.every((x) => SIDER[x]?.tal.length === 2 && SIDER[x].kort !== SIDE.kort && SIDER[x].emner.length >= 1 && SIDER[x].emner.length <= 4 && SIDER[x].nørd && SIDER[x].ærligt), sider.filter((x) => !SIDER[x]).join());
tjek('teksterne er forsigtige: dværgplaneten "her", måske flydende saltvand, og pletterne lyser ikke selv', /eneste dværgplanet her/.test(SIDER.ceres.kort) && /kan stadig være flydende saltvand/.test(JSON.stringify(SIDER.occator.emner)) && [SIDER.ceres, SIDER.occator].every((x) => /lyser ikke selv/.test(x.ærligt)));
tjek('Ceres kan nås fra bæltet og fra Vesta', [SIDE, SIDER.vesta].every((x) => x.videre.join().includes('data-sted="ceres"')));

const browser = await chromium.launch({ args: ARGS });
const konsol = [], side = await browser.newPage({ viewport: { width: 1280, height: 800 } });
side.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
side.on('pageerror', (e) => konsol.push(e.message));
await side.goto(`${ADRESSE}?test#solsystem`);
await side.waitForFunction(() => window.atomlabTest?.solsystem?.valgt?.(), null, { timeout: 60000 });
await side.evaluate(() => window.atomlabTest.solsystem.vælg('asteroider'));
await side.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.hentet?.(), null, { timeout: 60000 });
const f = (kode, a) => side.evaluate(([k, x]) => new Function('t', 's', 'a', `return (${k})(t, s, a)`)(window.atomlabTest.solsystem.fænomen(), window.atomlabTest.solsystem, x), [kode.toString(), a]);
const billeder = () => side.evaluate(async () => { const { lager } = await import('./js/solsystem/hent.js'); return [...lager.keys()].filter((n) => /^asteroider\/(vesta|ceres)/.test(n)); });
const panel = () => side.evaluate(() => document.querySelector('#solsystem .højre-panel').textContent);
const klar = () => side.waitForFunction(() => { const k = window.atomlabTest.solsystem.fænomen().klode.tilstand(); return k.kort && k.tabel && k.net === 2 && !k.påVej; }, null, { timeout: 60000 });
await f((t, s) => { s.sætTid('pause'); t.hop(); t.sætDato(Date.UTC(2026, 11, 21)); t.gå('vesta'); t.dyk.hop(); });
await klar();

// Fra Vesta til Ceres: Vesta bliver, til den er for lille til at ses, og datoen går fra 2012 til 2015
await f((t) => { t.gå('ceres'); t.dyk.frys(true); });
const vej = [];
for (const x of [0.3, 1.8, 4.5, 6.5]) { await f((t, s, a) => t.dyk.sætTid(a), x); await toBilleder(side); await side.waitForTimeout(150); vej.push(await f((t) => ({ ...t.klode.tilstand(), navne: t.navne() }))); }
tjek('Vesta bliver stående, til kameraet er langt væk, og datoen venter så længe', vej[0].gammel === 'vesta' && vej[0].dato === Date.UTC(2011, 6, 16) && !vej[1].gammel, JSON.stringify(vej.slice(0, 2)));
tjek('datoen går fra september 2012 til marts 2015, og Vesta og Ceres har navne', vej[2].dato > Date.UTC(2012, 8, 5) && vej[2].dato < vej[3].dato && vej[3].dato <= Date.UTC(2015, 2, 6) && ['vesta', 'ceres'].every((x) => vej[2].navne.includes(x)), JSON.stringify(vej.slice(2)));
await f((t) => { t.dyk.frys(false); t.dyk.hop(); });
await klar();
await side.waitForTimeout(300);
const hele = await f((t) => ({ ...t.klode.tilstand(), sol: t.klode.sol('cerealia'), høj: t.klode.højde() }));
const kort = await billeder();
tjek('fremme ved Ceres i marts 2015, og de to pletter lyser i sollyset', hele.id === 'ceres' && hele.dato === Date.UTC(2015, 2, 6) && hele.sol > 30 && hele.pletter.join() === 'cerealia,vinalia' && hele.høj > 1000, JSON.stringify(hele));
tjek('Vestas kort er frigivet, og kun Ceres\' er hentet', kort.length >= 7 && kort.every((n) => n.includes('ceres')), kort.join());

// (formindskede udgaver af et højdekort i to bytes gav prikkede kurver i Occators bund, se hent.js)
const mip = await side.evaluate(async () => { const { lager } = await import('./js/solsystem/hent.js'); return [...lager].filter(([n]) => /ceres-(occator|ahuna)-hoejde/.test(n)).map(([, b]) => b.tekstur.generateMipmaps); });
tjek('højdekortene ved stederne har ingen mipmaps', mip.length === 2 && mip.every((x) => x === false), mip.join());
tjek('panelet ved Ceres viser Ceres\' tekst og ikke bæltets', await panel().then((x) => x.includes(SIDER.ceres.kort) && !x.includes(SIDE.kort)));

// Stederne: over jorden på hele vejen, Solen lavt, stedets egen tekst og skilt, det rigtige net og ingen glød tæt på
for (const [id, maksSol] of [['occator', 26], ['ahuna', 20]]) {
  await f((t, s, a) => { t.gå(a); t.dyk.frys(true); }, id);
  let lavest = Infinity;
  for (let x = 0; x <= 4.2; x += 0.4) { await f((t, s, a) => t.dyk.sætTid(a), x); lavest = Math.min(lavest, await f((t) => t.klode.højde())); }
  await f((t) => { t.dyk.frys(false); t.dyk.hop(); });
  await toBilleder(side); // (skiltet kommer i billedet efter hoppet)
  await side.waitForTimeout(300);
  const r = await f((t, s, a) => ({ sted: t.sted(), høj: t.klode.højde(), sol: t.klode.sol(a), net: t.klode.skygger().net.join(), pletter: t.klode.tilstand().pletter }), id);
  if (id === 'occator') tjek('saltet har et skilt, men ingen ring oven i sig', await side.evaluate((x) => { const e = [...document.querySelectorAll('#solsystem .ob-navn')].find((y) => !y.hidden && y.textContent.trim() === x); return Boolean(e) && getComputedStyle(e.querySelector('.ob-ring')).display === 'none'; }, TEKST.stedSkilte.cerealia));
  const skilte = await side.evaluate(() => [...document.querySelectorAll('#solsystem .ob-navn')].filter((e) => !e.hidden).map((e) => e.textContent.trim()));
  tjek(`${id}: panelet viser stedets tekst, og skiltet står der`, (await panel()).includes(SIDER[id].kort) && skilte.includes(TEKST.stedSkilte[TEKST.skilteVed[id][0]]), skilte.join());
  tjek(`${id}: over jorden på hele vejen, Solen står lavt, og kun stedets net er tændt`, r.sted === id && lavest > 2 && r.sol > 5 && r.sol < maksSol && r.net === id && !r.pletter.length, JSON.stringify({ lavest, ...r }));
}

// Ud igen
await f((t) => { t.gå('asteroider'); t.dyk.hop(); });
await side.waitForTimeout(300);
const ude = await f((t) => ({ til: t.dyk.tilstand(), klode: t.klode.tilstand().id, dato: t.dato() })), efter = await billeder();
tjek('ud igen: den samme dato som før, og kortene er frigivet', ude.til === 'ude' && !ude.klode && ude.dato === Date.UTC(2026, 11, 21) && !efter.length, JSON.stringify([ude, efter]));
tjek('ingen fejl i konsollen', konsol.length === 0, konsol.slice(0, 3).join(' | '));
await browser.close();
console.log(fejl ? `\n${fejl} fejl` : '\nAlt i orden');
process.exit(fejl ? 1 : 0);
