// "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, U1). Kør: node tests/yderst.mjs (--uden-browser: kun tallene)
// Uden browser: sonderne, Pluto og Arrokoth mod JPL Horizons, lystiden og linealen. Facit er hentet fra Horizons 2. januar
// 2027 (centrum Solen, ekliptikken J2000, AU, kl. 0 TDB).
// I browseren: starten ved Neptun med ringen, turen ud (bølgen og navnene), linealen mod pixelafstanden, sondernes plads,
// skyderen "År" og "Til i dag", kameraet, der følger sonderne, telefonen på langs, og oprydningen til overblikket.
import { readFileSync } from 'node:fs';
import { sondePlads, sondeTal } from '../js/data/yderst/sonder-plads.js';
import { afkod, kendtPlads, pladsAf, dagFraEpoke, KENDTE, ANTAL } from '../js/data/yderst/baner.js';
import { lineal, lysTidTekst, iDag, NORMAL_DAG } from '../js/data/yderst/maal.js';
import { lavSider } from '../js/data/yderst/tekster.js';
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';

let ok = 0, fejl = 0;
const tjek = (navn, sandt, info = '') => { if (sandt) ok++; else fejl++; console.log(`${sandt ? 'OK  ' : 'FEJL'} ${navn}${info ? ` (${info})` : ''}`); };
const afstand = (a, b) => Math.hypot(...a.map((x, k) => x - b[k]));
const ms = (d) => Date.parse(`${d}T00:00:00Z`);

const HORIZONS = {
  voyager1: [['1979-03-05', -3.215178, 4.192792, 0.054714], ['1989-08-25', -15.50471, -28.618192, 20.817304], ['2027-01-02', -32.274175, -137.555692, 99.523302], ['2040-06-15', -38.10452, -176.084526, 127.361464], ['2099-03-01', -63.270316, -343.211383, 248.169213]],
  voyager2: [['1979-03-05', -3.163014, 3.592703, 0.113484], ['1989-08-25', 5.999168, -29.606335, 0.471651], ['2027-01-02', 40.116047, -105.966028, -90.311122], ['2040-06-15', 52.022545, -132.35244, -122.32951], ['2099-03-01', 103.51477, -246.289002, -260.967751]],
  newhorizons: [['2007-02-28', -2.09562, -4.916215, 0.065217], ['2015-07-14', 8.001333, -31.897826, 1.097712], ['2027-01-02', 21.132187, -62.946438, 2.31691], ['2049-03-01', 45.519525, -119.960975, 4.563296]],
  pluto: [['1990-01-01', -19.9728, -20.42465, 7.963], ['2027-01-02', 20.21292, -29.27062, -2.714], ['2090-01-01', 42.5675, 17.55541, -14.19191]],
  arrokoth: [['1990-01-01', -15.21658, -41.51479, 1.8916], ['2027-01-02', 19.17242, -38.51744, 1.24579], ['2090-01-01', 40.47623, 14.04344, -1.18059]],
};
for (const id of ['voyager1', 'voyager2', 'newhorizons']) {
  const værst = Math.max(...HORIZONS[id].map(([d, ...x]) => afstand(sondePlads(id, ms(d)).plads, x)));
  tjek(`${id} passer med Horizons (under 0,001 AU)`, værst < 0.001, `højst ${værst.toFixed(6)} AU`);
}
for (const id of ['pluto', 'arrokoth']) {
  const værst = Math.max(...HORIZONS[id].map(([d, ...x]) => afstand(kendtPlads(id, dagFraEpoke(ms(d))), x)));
  tjek(`${id} passer med Horizons 1990-2090 (under 0,01 AU)`, værst < 0.01, `højst ${værst.toFixed(4)} AU`);
}
const fil = readFileSync(new URL('../billeder/solsystem/yderst/baner.bin', import.meta.url));
const b = afkod(fil.buffer.slice(fil.byteOffset, fil.byteOffset + fil.length));
tjek('banefilen har alle kloderne', b.antal === ANTAL && ANTAL > 3500 && fil.length === 13 * ANTAL, String(ANTAL));
const dag = dagFraEpoke(ms('2027-01-02'));
const iFilen = Math.max(...Object.keys(KENDTE).map((id) => afstand(pladsAf(b, KENDTE[id].indeks, dag), kendtPlads(id, dag))));
tjek('de fem kendte står på deres plads i filen (16 bit, under 0,01 AU)', iFilen < 0.01, iFilen.toFixed(4));
const v1 = sondeTal('voyager1', ms('2027-01-02'));
tjek('lyset til Voyager 1 er 24 t 3 min 2. januar 2027 (Horizons: 24 t 3,44 min)', lysTidTekst(v1.lys) === '24 t 3 min', lysTidTekst(v1.lys));
tjek('Voyager 1 er 173,56 AU fra Jorden og 172,82 AU fra Solen', Math.abs(v1.jordAU - 173.5586) < 0.001 && Math.abs(v1.solAU - 172.82) < 0.01);
tjek('før opsendelsen er der ingen sonde, og efter 2100 flyver den lige ud', sondePlads('voyager1', ms('1977-01-01')) === null && sondePlads('voyager1', ms('2150-01-01')).regnetUd);
tjek('linealen er 1, 2 eller 5 gange en tierpotens og højst 160 px', [1e-7, 1e-5, 3e-4, 0.02, 0.117, 0.8].every((x) => { const l = lineal(x, 160); return l.px <= 160.01 && l.px >= 63 && /^(0,)?0*[125]0*(\.000)*( mio\.)? (AU|km)$/.test(l.tekst); }));
tjek('et ur, der står forkert, giver 2. januar 2027', iDag(0) === NORMAL_DAG && iDag(ms('2031-01-01')) === ms('2031-01-01'));
for (const år of [2027, 2030, 2040, 2099]) {
  const t = JSON.stringify(lavSider(ms(`${år}-01-02`)));
  tjek(`teksterne i ${år} har rigtige tal`, !/NaN|undefined|null/.test(t), lavSider(ms(`${år}-01-02`)).sonderne.tal[0][1]);
}

// ---------- I browseren ----------
async function åbn(browser, valg, sted = 'yderst') {
  const side = await browser.newPage(valg);
  const fejlene = [];
  side.on('pageerror', (e) => fejlene.push(e.message));
  side.on('console', (m) => { if (m.type() === 'error') fejlene.push(m.text().slice(0, 200)); });
  await side.goto(`${ADRESSE}/?test#solsystem:${sted}`);
  await side.waitForFunction(() => window.atomlabTest?.solsystem?.fænomen?.()?.antal?.() > 0, null, { timeout: 90000, polling: 100 });
  const f = (fn, arg) => side.evaluate(`(${fn})(atomlabTest.solsystem.fænomen(), ${JSON.stringify(arg ?? null)})`);
  await side.waitForFunction(() => !atomlabTest.solsystem.fænomen().flyver(), null, { timeout: 30000, polling: 100 });
  return { side, f, fejlene };
}
async function pc(browser) {
  const { side, f, fejlene } = await åbn(browser, { viewport: { width: 1280, height: 800 } });
  const start = await f((t) => ({ sted: t.sted(), ring: t.ring(), front: t.front(), neptun: t.neptunPx(), navne: t.navne().map((x) => x.id) }));
  tjek('man starter ved Neptun i den rigtige størrelse med den gule ring, og bæltet er ikke tændt', start.sted === 'kant' && start.ring && start.front === 0 && start.neptun > 150, JSON.stringify(start));
  // Turen ud: ringen fører til bæltet, som tændes indefra og ud
  const ud = await side.evaluate(() => {
    const t = atomlabTest.solsystem.fænomen();
    document.querySelector('#solsystem .yd-ud').click();
    t.spol(0.5);
    const a = { front: t.front(), w: t.w(), ring: t.ring() };
    t.spol(5.5);
    const b = { front: t.front(), w: t.w() };
    t.spol(8);
    return { a, b, c: { front: t.front(), w: t.w(), sted: t.sted(), flyver: t.flyver() }, navne: t.navne().map((x) => x.tekst) };
  });
  tjek('ringen fører ud til hele bæltet, og det tændes som en bølge, når kameraet er langt nok væk', ud.a.front === 0 && !ud.a.ring && ud.b.w > 25 && ud.b.front > 26 && ud.b.front < 1000 && ud.c.front >= 1000 && ud.c.sted === 'yderst' && !ud.c.flyver, JSON.stringify(ud));
  tjek('de fire dværgplaneter har deres navne', ['Pluto', 'Haumea', 'Makemake'].every((n) => ud.navne.includes(n)) && ud.navne.includes('Neptun'), ud.navne.join());
  const eris = await f((t) => { t.gå('eris'); t.spol(4); return t.navne().map((x) => x.tekst); });
  tjek('Eris har sit navn, når man vælger den', eris.includes('Eris'), eris.join());
  const mål = await f((t) => ['yderst', 'kant', 'sonderne'].map((s) => { t.gå(s); t.hop(); t.spol(0.2); const l = t.lineal(); return { s, tekst: l.tekst, bredde: l.bredde, facit: t.afstandPx(l.au) }; }));
  tjek('linealen er så lang, som dens tekst siger (alle tre steder)', mål.every((m) => Math.abs(m.bredde - m.facit) < 2) && mål[1].tekst.endsWith('km'), JSON.stringify(mål));
  const s = await f((t) => ({ dag: t.iDag(), v: ['voyager1', 'voyager2', 'newhorizons'].map((id) => t.sonde(id).au), navne: t.navne().map((x) => x.tekst) }));
  const rigtig = ['voyager1', 'voyager2', 'newhorizons'].every((id, n) => { const [x, y, z] = sondePlads(id, s.dag).plads; return afstand(s.v[n], [y, z, x]) < 1e-6; });
  tjek('de tre sonder står på deres rigtige plads i dag, med navn og afstand', rigtig && s.v[0][1] > 90 && s.v[1][1] < -80 && s.navne.some((n) => /^Voyager 1 · \d+,\d mia\. km$/.test(n)) && s.navne.some((n) => n.startsWith('Voyager 2')) && s.navne.includes('New Horizons'), s.navne.join());
  const sæt = (å) => f((t, år) => { if (år) t.sætDato(Date.UTC(år, 0, 1)); t.spol(4); return { w: t.w(), dato: t.dato(), v1: t.sonde('voyager1').fremme, nh: t.sonde('newhorizons').fremme }; }, å);
  const tid = { nu: await sæt(0), a: await sæt(1980), b: await sæt(2060) };
  tid.knap = await side.waitForFunction(() => { const k = [...document.querySelectorAll('#solsystemBjælke button')].find((x) => /Til i dag/.test(x.textContent) && x.offsetWidth); k?.click(); return Boolean(k); }, null, { timeout: 10000, polling: 100 }).then(() => true, () => false);
  tid.igen = await sæt(0);
  tjek('i 1980 er New Horizons ikke sendt op, og kameraet følger sonderne ud til 2060 og tilbage til i dag', tid.a.v1 && !tid.a.nh && tid.b.nh && tid.a.w < tid.nu.w * 0.75 && tid.b.w > tid.nu.w * 1.2 && tid.knap && tid.igen.dato === tid.nu.dato && Math.abs(tid.igen.w / tid.nu.w - 1) < 0.02, JSON.stringify(tid));
  // Tilbage til overblikket: alt er ryddet, bæltet er det rigtige, og mærket fører til sonderne
  await side.evaluate(() => atomlabTest.solsystem.vælg('overblik'));
  await side.waitForFunction(() => { const t = atomlabTest.solsystem.fænomen(); return atomlabTest.solsystem.valgt() === 'overblik' && t?.kuiper?.().antal > 0 && !t.flyver() && t.voyager().vist; }, null, { timeout: 60000, polling: 100 });
  const rest = await side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { rest: document.querySelectorAll('.yd-navne, .yd-maal, .yd-ud, .yd-tid, .yd-felt').length, fuldt: verden.vindue.id, kuiper: atomlabTest.solsystem.fænomen().kuiper().antal }; });
  tjek('tilbage i overblikket: intet ligger tilbage, og Kuiperbæltet er de rigtige iskloder', rest.rest === 0 && rest.fuldt === 'solsystemVindue' && rest.kuiper === 2000, JSON.stringify(rest));
  await side.evaluate(() => atomlabTest.solsystem.fænomen().voyager().tryk());
  const fremme = await side.waitForFunction(() => atomlabTest.solsystem.valgt() === 'yderst' && atomlabTest.solsystem.fænomen()?.sted?.() === 'sonderne', null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
  tjek('mærket "Voyager 1 ›" i overblikket fører til sonderne', fremme);
  tjek('ingen fejl i konsollen (pc)', fejlene.length === 0, fejlene.join(' | '));
  await side.close();
}
async function telefon(browser) {
  const { side, f, fejlene } = await åbn(browser, { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  // Ringen får sin plads i det første tegnede billede, så der ventes på den (fejlede 1 ud af 12 med fire kopier på én gang, 2. januar 2027)
  const ring = await side.waitForFunction(() => {
    const boks = (e) => e.getBoundingClientRect(), v = boks(document.getElementById('solsystemVindue'));
    const navn = document.querySelector('#solsystem .yd-ud .ab-dyk-navn'), n = navn && boks(navn);
    return n && n.left >= v.left && n.right <= v.right && n.width > 50;
  }, null, { timeout: 10000, polling: 100 }).then(() => true, () => false);
  await f((t) => { t.gå('sonderne'); t.hop(); });
  await side.waitForFunction(() => !atomlabTest.solsystem.fænomen().flyver(), null, { timeout: 20000, polling: 100 });
  await side.waitForTimeout(400); // (det, navnene skal undgå, måles 4 gange i sekundet)
  const r = await side.evaluate((ring) => {
    const t = atomlabTest.solsystem.fænomen();
    t.spol(0.5);
    const dato = document.querySelector('#solsystem .yd-tid').getBoundingClientRect();
    return { ring, dato: dato.top, v: t.navne().filter((n) => /^Voyager/.test(n.tekst)).map((n) => n.y), flyver: t.flyver(), sted: t.sted() };
  }, ring);
  tjek('telefon på langs uden bevægelse: ringens tekst er hel, og begge Voyager har navn over datoen', r.ring && !r.flyver && r.v.length === 2 && r.v.every((y) => y < r.dato), JSON.stringify(r));
  tjek('ingen fejl i konsollen (telefon)', fejlene.length === 0, fejlene.join(' | '));
  await side.close();
}
if (!process.argv.includes('--uden-browser')) {
  const browser = await chromium.launch({ args: ARGS });
  await Promise.all([pc(browser), telefon(browser)]);
  await browser.close();
}
console.log(`\n${ok} OK, ${fejl} FEJL`);
process.exit(fejl ? 1 : 0);
