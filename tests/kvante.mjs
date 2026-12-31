// Kvantefysik, bænken med dobbeltspalten (PR 1, 20. november 2026, docs/drejebog-kvantefysik.md afsnit 3): teksterne
// holder budgettet, modellen giver mange striber med to sprækker og ingen mørke striber med én sprække eller måler
// (drejebogens "Tjek, der skal passe"), delen åbner fra Atomer i menuen, "Skyd" virker, mens den holdes nede, et tryk på
// en sprække lukker den, måleren blinker ved én sprække, kuglerne lander i to bunker, vandets bølger løber,
// panelerne har ingen rullebjælke, og et skærmskift rydder op.
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { PANEL, KVANTE_KORT, intensitet, mørktSted, lavFordeling, tilfældig, histogram, toppe, mørkeStriber, kugleForstørrelse, STANDARD, SLAGS, SPRÆKKER, panelNøgle, bølgelængde, PRIKKER, pulsTid, målerTekst, stilleSted, skiltTekst } from '../js/data/kvante.js';
import { LINKS } from '../js/data/ordbogliste.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { SKÆRME } from '../js/skaerme.js';
const UD = billedmappe('kvante');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne og modellen (Node) ----------
const sætninger = (s) => (s.match(/[.!?](\s|$)/g) ?? []).length;
const lange = Object.entries(PANEL).filter(([, p]) => sætninger(p.tekst) > 3).map(([k]) => k);
const kort = KVANTE_KORT.filter((id) => !HVORFOR[id]?.svar || sætninger(HVORFOR[id].svar) > 6);
tjek('teksterne: panelerne har højst tre sætninger, de fire "Hvorfor?"-kort findes (højst seks sætninger), de tre nye ord står i Ordbogen, og delen står i Atomer med status prøve',
  !lange.length && !kort.length && ['interferens', 'kvantefysik', 'boelgelaengde'].every((id) => ORDBOG.some((o) => o.id === id))
  && SKÆRME.some((s) => s.id === 'kvante' && s.verden === 'atomer' && s.status === 'prøve'), JSON.stringify({ lange, kort }));

const mønster = (valg, n = 4000) => {
  const f = lavFordeling(valg);
  const r = tilfældig(3);
  const z = Array.from({ length: n }, () => f.træk(r()));
  const h = histogram(z, 60);
  return { z, h, toppe: toppe(h), mørke: mørkeStriber(h) };
};
const to = mønster({ slags: 'elektroner' });
const ring = mørktSted();
const iRing = (m) => m.z.filter((x) => Math.abs(x - ring) < 0.06).length;
const iTop = (m) => m.z.filter((x) => Math.abs(x) < 0.06).length;
const én = mønster({ slags: 'elektroner', sprækker: 'venstre' });
const måler = mønster({ slags: 'elektroner', måler: true });
tjek('modellen: to sprækker giver mindst fem toppe, og ringen får under 15 % af toppen. Én sprække og måler giver ingen mørke striber, og ringen får mange flere',
  to.toppe >= 5 && iRing(to) < 0.15 * iTop(to) && én.mørke === 0 && måler.mørke === 0 && iRing(én) > 4 * iRing(to) && intensitet(ring) < 0.02,
  JSON.stringify({ toppe: to.toppe, ring: iRing(to), top: iTop(to), én: [én.mørke, iRing(én)], måler: måler.mørke }));
const zk = (STANDARD.d / 2) * kugleForstørrelse();
const kugler = mønster({ slags: 'kugler' });
tjek('modellen: kuglerne lander i to bunker bag sprækkerne og ingen i midten',
  kugler.z.filter((x) => Math.abs(x) < 0.3).length === 0 && kugler.z.filter((x) => Math.abs(x - zk) < 0.4).length > 1500 && kugler.z.filter((x) => Math.abs(x + zk) < 0.4).length > 1500);

// "Større …" (PR 3): molekylet og klumpen giver striber, der ligger tættere end elektronernes, fodbolden to bunker som
// kuglerne, og hver kombination af slags, sprækker og måler har en tekst i panelet
const molekyle = mønster({ slags: 'molekyle' });
const klump = mønster({ slags: 'klump' });
const fodbold = mønster({ slags: 'fodbold' });
const nøgler = SLAGS.flatMap((slags) => SPRÆKKER.flatMap((sprækker) => [false, true].map((m) => panelNøgle({ slags, sprækker, måler: m }))));
tjek('Større …: molekylet og klumpen giver striber (klumpens tættest), fodbolden lander i to bunker uden striber, og alle valg har en tekst og et navn',
  molekyle.toppe >= 5 && molekyle.mørke > 0 && klump.toppe >= 5 && klump.mørke > 0
  && bølgelængde('klump') < bølgelængde('molekyle') && bølgelængde('molekyle') < bølgelængde('elektroner')
  && fodbold.z.filter((x) => Math.abs(x) < 0.3).length === 0 && fodbold.z.filter((x) => Math.abs(x - zk) < 0.4).length > 1500 && fodbold.mørke === 0
  && nøgler.every((n) => PANEL[n]?.titel && PANEL[n]?.tekst) && SLAGS.filter((x) => x !== 'boelger').every((x) => PRIKKER[x])
  && /januar 2026/.test(PANEL.klump.tekst) && /7\.000/.test(PANEL.klump.tekst) && /2\.000/.test(PANEL.molekyle.tekst) && /to bunker/.test(PANEL.fodbold.tekst),
  JSON.stringify({ molekyle: [molekyle.toppe, molekyle.mørke], klump: [klump.toppe, klump.mørke], fodbold: fodbold.toppe, mangler: nøgler.filter((n) => !PANEL[n]) }));
tjek('links: "Er elektronerne virkelig små kugler?" har "Se det selv", og fotonen i Ordbogen går til bænken med lys',
  /Se det selv/.test(HVORFOR.orbitaler.link?.tekst ?? '') && typeof HVORFOR.orbitaler.link?.handling === 'function' && LINKS.foton?.gaa?.[0] === 'kvante:lys');

// "Er elektronen to steder på én gang?" (22. november 2026, docs/plan-kvante-to-steder.md): kortet står først (højst
// fire spørgsmål), siger "ingen har nogensinde fundet" og "superposition", går videre til "Ved elektronen, at vi kigger?"
// og til Gåden. Ordet superposition står i Ordbogen og peger på kortet. Bølgepakken når midten før kanten, og med én
// sprække er vejen kortest bag den. Tælleren tæller aldrig begge.
const ts = HVORFOR.kvanteToSteder;
tjek('to steder: kortet står først i panelet (fire i alt), siger "ingen har nogensinde fundet" og "superposition", fortsætter til kvanteKigger og Gåden, og ordet superposition peger på det',
  KVANTE_KORT.length === 4 && KVANTE_KORT[0] === 'kvanteToSteder' && /ingen har nogensinde fundet/.test(ts.svar) && /superposition/.test(ts.svar)
  && /1986/.test(ts.svar) && /2012/.test(ts.nørd) && /54 cm/.test(ts.nørd) && /ikke.*beviser/.test(ts.nørd) && /1935/.test(ts.nørd)
  && ts.næste === 'kvanteKigger' && typeof ts.link?.handling === 'function'
  && ORDBOG.some((o) => o.id === 'superposition' && /én af mulighederne/.test(o.tekst)) && LINKS.superposition?.hvorfor === 'kvanteToSteder',
  JSON.stringify({ kort: KVANTE_KORT }));
const delvis = ['elektroner', 'lys', 'molekyle', 'klump'].every((s) => PANEL[`${s}-delvis`]?.tekst && sætninger(PANEL[`${s}-delvis`].tekst) <= 3);
tjek('Målerens lys: panelet har en tekst for hver slags, og den gælder kun med begge sprækker åbne og svagt lys',
  delvis && panelNøgle({ slags: 'elektroner', sprækker: 'begge', måler: true, syn: 0.5 }) === 'elektroner-delvis'
  && panelNøgle({ slags: 'elektroner', sprækker: 'venstre', måler: true, syn: 0.5 }) === 'elektroner-måler'
  && panelNøgle({ slags: 'elektroner', sprækker: 'begge', måler: true, syn: 1 }) === 'elektroner-måler' && målerTekst([1, 2], 0, 3).linje === 'Venstre: 1 · Højre: 2 · Ikke set: 3');
const tMidt = pulsTid(0), tKant = pulsTid(2.5), tVenstre = pulsTid(-0.5, { sprækker: 'venstre' }), tHøjre = pulsTid(-0.5, { sprækker: 'højre' });
tjek('bølgepakken: når midten af bagvæggen på ca. 1,5 s og kanten senere, og med kun den venstre åben når den først bag den venstre; tælleren siger "Begge på én gang: 0"',
  tMidt > 1.3 && tMidt < 1.8 && tKant > tMidt && tVenstre < tHøjre && målerTekst([1234, 5]).linje === 'Venstre: 1.234 · Højre: 5' && målerTekst([1, 1]).begge === 'Begge på én gang: 0',
  JSON.stringify({ tMidt, tKant, tVenstre, tHøjre }));

// Vandet (rettelse 3 efter prøven 28. november 2026): skiltet "Top møder dal" står på den første stille linje, hvor vejen
// fra den venstre sprække er en halv bølge længere end fra den højre, og de mørke striber på bagvæggen ligger på de stille
// linjer. Skiltets tekster til alle slags.
{
  const λv = bølgelængde('boelger');
  const vej = (x, z) => Math.hypot(x, z + STANDARD.d / 2) - Math.hypot(x, z - STANDARD.d / 2);
  const steder = [1, 2, 3, 3.5].map((x) => vej(x, stilleSted(x)) / λv);
  const mørk = stilleSted(3.5);
  const titler = SLAGS.map((s) => skiltTekst({ slags: s }).titel);
  tjek('vandet: "Top møder dal" står på den første stille linje (vejene er en halv bølge forskellige), bølgelængden er mellem 0,2 og 0,42, og skiltet har en titel til hver slags',
    steder.every((x) => Math.abs(x - 0.5) < 1e-6) && mørk > 0.3 && mørk < 0.8 && λv >= 0.2 && λv <= 0.42 && titler.every(Boolean)
    && skiltTekst({ slags: 'elektroner', sprækker: 'højre', måler: true }).ekstra === 'Kun den højre sprække er åben · Måleren er tændt',
    JSON.stringify({ steder, mørk, λv, titler }));
}

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, x) => page.evaluate(f, x);

await page.goto(`${ADRESSE}/?test#`);
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'menu', null, { timeout: 20000, polling: 100 });
const link = await T(() => Boolean(document.querySelector('.verden[data-verden="atomer"] a.verden-knap[href="#kvante"]')));
// Er Atomer ikke forrest i ringen, drejer det første tryk den frem, og det næste åbner delen
for (let i = 0; i < 4 && (await T(() => location.hash)) !== '#kvante'; i++) {
  await T(() => document.querySelector('a[href="#kvante"]').click());
  await page.waitForTimeout(1500);
}
await page.waitForFunction(() => atomlabTest.aktiv() === 'kvante' && atomlabTest.kvante?.synlig(), null, { timeout: 20000, polling: 100 });
tjek('delen er en knap i Atomers kort i menuen og åbner derfra', link);

// To sprækker: striber, og ringen ved det første mørke sted får næsten ingen
const r1 = await T((z) => {
  const k = atomlabTest.kvante;
  k.skyd(3000);
  return { m: k.mønster(), ring: k.tæl(z, 0.06), top: k.tæl(0, 0.06), tæller: k.tæller(), panel: k.panel(), d: k.detektor() };
}, ring);
await page.waitForTimeout(800);
await page.screenshot({ path: `${UD}/1-striber.png` });
// Detektorskærmen (Wow W2): hver elektron lander med et glimt, der falmer, og gløden følger de landede prikker, så
// den er mørk, hvor ingen lander (ringen ved det første mørke sted), og vokser frem
const d2 = await T(() => atomlabTest.kvante.detektor());
const felt = (z) => Math.floor((z / 5 + 0.5) * r1.d.felter.length);
tjek('detektorskærmen: glimt, når elektronerne lander, som falmer igen, og gløden følger prikkerne (mørk ved det mørke sted)',
  r1.d.glimt > 0 && d2.glimt === 0 && r1.d.felter.reduce((a, x) => a + x, 0) === 3000 && d2.glød > 0.1
  && r1.d.felter[felt(ring)] < 0.2 * r1.d.felter[felt(0)], JSON.stringify({ glimt: [r1.d.glimt, d2.glimt], glød: d2.glød, mørk: r1.d.felter[felt(ring)], top: r1.d.felter[felt(0)] }));
// Én sprække: bagvæggen ryddes, og mønstret er én bred bunke
const r2 = await T((z) => {
  const k = atomlabTest.kvante;
  k.sprækker('venstre');
  const ryddet = k.antal();
  k.skyd(3000);
  return { ryddet, m: k.mønster(), ring: k.tæl(z, 0.06), panel: k.panel(), lukket: k.lukket() };
}, ring);
tjek('elektroner: to sprækker giver striber (mindst fem toppe, under 15 % i ringen), én sprække rydder væggen og giver én bred bunke med mange flere i ringen',
  r1.m.toppe >= 5 && r1.ring < 0.15 * r1.top && r1.tæller === '3.000 elektroner' && r1.panel.titel === 'Elektroner'
  && r2.ryddet === 0 && r2.m.mørke === 0 && r2.ring > 4 * r1.ring && r2.panel.titel === PANEL['elektroner-en'].titel && r2.lukket.join() === '0,1',
  JSON.stringify({ r1: { toppe: r1.m.toppe, ring: r1.ring, top: r1.top, t: r1.tæller }, r2: { m: r2.m.mørke, ring: r2.ring, l: r2.lukket } }));

// Måleren: begge sprækker åbne, en lampe blinker ved hver elektron, og de mørke striber er væk
const r3 = await T(() => {
  const k = atomlabTest.kvante;
  k.sprækker('begge');
  k.måler(true);
  k.skyd(1);
  const lamper = k.lamper();
  k.skyd(2999);
  k.spol(0.05);
  return { lamper, m: k.mønster(), panel: k.panel(), målt: k.målt() };
});
await page.waitForTimeout(800);
await page.screenshot({ path: `${UD}/2-maaler.png` });
tjek('måleren: præcis én lampe blinker for en elektron, tælleren over væggen har alle 3.000 ved én sprække ("Begge på én gang: 0"), og med måler er der ingen mørke striber',
  r3.lamper.filter((x) => x > 0.5).length === 1 && r3.m.mørke === 0 && r3.panel.titel === PANEL['elektroner-måler'].titel
  && r3.målt.tal[0] + r3.målt.tal[1] === 3000 && Math.min(...r3.målt.tal) > 1300 && /Venstre: [\d.]+ · Højre: [\d.]+Begge på én gang: 0/.test(r3.målt.tekst),
  JSON.stringify({ l: r3.lamper, m: r3.m.mørke, målt: r3.målt }));

// "Skyd" holdes nede: flere og flere, og det stopper, når knappen slippes
await T(() => { atomlabTest.kvante.måler(false); atomlabTest.kvante.forfra(); });
const knap = await page.locator('#kvSkyd').boundingBox();
await page.mouse.move(knap.x + knap.width / 2, knap.y + knap.height / 2);
await page.mouse.down();
const hold = await T(() => {
  const k = atomlabTest.kvante;
  k.spol(1);
  const ét = k.antal();
  k.spol(3);
  return { ét, fire: k.antal(), holder: k.holder() };
});
await page.mouse.up();
const efter = await T(() => { atomlabTest.kvante.spol(1); return { holder: atomlabTest.kvante.holder(), antal: atomlabTest.kvante.antal() }; });
tjek('"Skyd" virker, mens den holdes nede, det går hurtigere og hurtigere, og det stopper, når den slippes',
  hold.holder && hold.ét >= 2 && hold.fire > 8 * hold.ét && !efter.holder && efter.antal - hold.fire < 60, JSON.stringify({ hold, efter }));

// "Vis bølgen": Slået til skyder den én elektron, hvis bølgepakke går gennem begge sprækker, og prikken lander først, når
// pakken når frem. "Skyd én" to gange: Den anden venter, til pakken foran er forbi. Med måler er der ingen bølge.
const udenMåler = await T(() => atomlabTest.kvante.målt().tekst);
await T(() => { atomlabTest.kvante.forfra(); document.querySelector('#kvante .kv-mere').open = true; });
await page.click('#kvBølgen');
const b1 = await T(() => {
  const k = atomlabTest.kvante;
  const før = k.puls();
  k.spol(0.6);
  const midt = { n: k.antal(), puls: k.puls() };
  k.spol(1.6);
  return { før, midt, efter: k.antal(), bølgen: k.valg().bølgen };
});
const b2 = await T(() => {
  const k = atomlabTest.kvante;
  k.spol(2.5);
  k.skydÉn();
  k.skydÉn();
  const kø = k.puls();
  k.spol(6);
  return { kø, n: k.antal(), serie: k.puls().serie };
});
const b3 = await T(() => {
  const k = atomlabTest.kvante;
  k.måler(true);
  return { bølgen: k.valg().bølgen, slået: document.querySelector('#kvBølgen').disabled, puls: k.puls().påVej };
});
await T(() => { atomlabTest.kvante.måler(false); atomlabTest.kvante.forfra(); });
tjek('"Vis bølgen" skyder én elektron, hvis pakke er på vej, og prikken lander først, når pakken når frem; "Skyd én" to gange venter på pakken foran; med måler er bølgen slået fra; uden måler er tælleren væk',
  !udenMåler && b1.bølgen && b1.før.kører && b1.før.påVej === 1 && b1.midt.n === 0 && b1.midt.puls.front > 2 && b1.efter === 1
  && b2.kø.serie === 1 && b2.kø.påVej === 1 && b2.n === 3 && b2.serie === 0 && !b3.bølgen && b3.slået,
  JSON.stringify({ udenMåler, b1, b2, b3 }));

// "Målerens lys" (to steder PR 2, Feynmans tankeforsøg): Med svagt lys ser måleren kun nogle af elektronerne. De sete
// giver ingen striber, de usete giver striber, og striberne toner gradvist ud, jo stærkere lyset er. Kun med måleren.
const lys = await T((z) => {
  const k = atomlabTest.kvante;
  const før = k.lysSkyder();
  k.måler(true);
  const kontrast = (syn) => {
    k.sæt({ syn });
    k.skyd(6000);
    const top = k.tæl(0, 0.06), ring = k.tæl(z, 0.06);
    return (top - ring) / (top + ring);
  };
  const v = [1, 0.5, 0].map(kontrast);
  k.sæt({ syn: 0.5 });
  k.skyd(6000);
  k.spol(0.05);
  return { før, v, delt: k.delt(), målt: k.målt(), antal: k.antal(), panel: k.panel().titel, skyder: k.lysSkyder() };
}, ring);
await T(() => { const k = atomlabTest.kvante; k.sæt({ syn: 1 }); k.måler(false); k.forfra(); });
tjek('"Målerens lys": slået fra uden måler, striberne toner gradvist ud, jo stærkere lyset er, de sete prikker har ingen mørke striber, de usete har, og tælleren har "Ikke set" med alle talt',
  lys.før.slået && lys.v[0] < 0.25 && lys.v[1] > 0.3 && lys.v[1] < 0.75 && lys.v[2] > 0.8
  && lys.delt.set.mørke === 0 && lys.delt.set.antal > 2400 && lys.delt.ikke.toppe >= 5 && lys.delt.ikke.mørke > 0
  && lys.målt.tal[0] + lys.målt.tal[1] + lys.målt.ikkeSet === lys.antal && /Ikke set: /.test(lys.målt.tekst)
  && lys.panel === PANEL['elektroner-delvis'].titel && !lys.skyder.slået && lys.skyder.værdi === 50,
  JSON.stringify({ ...lys, delt: lys.delt }));

// Et tryk på en sprække i billedet lukker den, og et tryk igen åbner den
await page.waitForTimeout(1500);
const punkt = await T(() => atomlabTest.kvante.sprækkePunkt(1));
await page.mouse.click(punkt.x, punkt.y);
const lukket = await T(() => atomlabTest.kvante.valg().sprækker);
await page.mouse.click(punkt.x, punkt.y);
const åben = await T(() => atomlabTest.kvante.valg().sprækker);
tjek('et tryk på den højre sprække i billedet lukker den, og et tryk igen åbner den', lukket === 'venstre' && åben === 'begge', JSON.stringify({ lukket, åben }));

// Kuglerne flyver og lander i to bunker, og vandets bølger løber ud fra kilden
const kug = await T((zk) => {
  const k = atomlabTest.kvante;
  k.slags('kugler');
  k.skyd(400);
  const z = k.mønster(100);
  return { midt: k.tæl(0, 0.3), højre: k.tæl(zk, 0.4), venstre: k.tæl(-zk, 0.4), antal: k.antal(), panel: k.panel().titel };
}, zk);
await T(() => atomlabTest.kvante.forfra());
await page.locator('#kvSkyd').click();
const flyver = await T(() => { atomlabTest.kvante.spol(0.2); return atomlabTest.kvante.iLuften(); });
await T(() => { atomlabTest.kvante.slags('boelger'); });
await page.click('#kvSkyd');
const vand = await T(() => { atomlabTest.kvante.spol(4); return atomlabTest.kvante.vand(); });
await page.waitForTimeout(800);
await page.screenshot({ path: `${UD}/3-vand.png` });
tjek('kuglerne flyver og lander i to bunker (ingen i midten), og "Start bølgerne" sender vandets bølger ud fra kilden',
  kug.midt === 0 && kug.højre > 100 && kug.venstre > 100 && kug.panel === 'Kugler' && flyver >= 1 && vand.tændt && vand.front > 4, JSON.stringify({ kug, flyver, vand }));

// "Større …": knappen viser de tre valg, klumpen giver striber, fodbolden to bunker, og knappen husker det sidste valg
await T(() => atomlabTest.kvante.slags('elektroner'));
await page.click('#kvStørre');
const stor1 = await T(() => ({ ...atomlabTest.kvante.større(), slags: atomlabTest.kvante.valg().slags, titel: atomlabTest.kvante.panel().titel }));
await page.click('#kvStørreValg [data-kv-slags="klump"]');
const klumpen = await T(() => {
  const k = atomlabTest.kvante;
  k.skyd(3000);
  const m = k.mønster(60);
  k.måler(true);
  k.skyd(3000);
  const mm = k.mønster(60);
  return { toppe: m.toppe, mørke: m.mørke, målerMørke: mm.mørke, tæller: k.tæller(), titel: k.panel().titel };
});
await page.click('#kvStørreValg [data-kv-slags="fodbold"]');
const bolden = await T((zk) => {
  const k = atomlabTest.kvante;
  k.skyd(400);
  return { midt: k.tæl(0, 0.3), højre: k.tæl(zk, 0.4), venstre: k.tæl(-zk, 0.4), titel: k.panel().titel, bold: k.større().bold, måler: document.querySelector('#kvMåler').disabled };
}, zk);
await page.click('#kvStørreValg [data-kv-slags="fodbold"]');
await page.waitForTimeout(300);
await page.screenshot({ path: `${UD}/5-fodbold.png` });
await page.click('[data-kv-slags="elektroner"]');
const væk = await T(() => atomlabTest.kvante.større());
await page.click('#kvStørre');
const husket = await T(() => atomlabTest.kvante.valg().slags);
tjek('Større …: knappen viser Molekyle, Klump og Fodbold (molekylet først), klumpen giver striber, og måleren fjerner dem',
  stor1.knap && stor1.valg && stor1.slags === 'molekyle' && stor1.titel === 'Molekyler med 2.000 atomer'
  && klumpen.toppe >= 5 && klumpen.mørke > 0 && klumpen.målerMørke === 0 && /klumper$/.test(klumpen.tæller), JSON.stringify({ stor1, klumpen }));
tjek('Større …: fodbolden lander i to bunker som kuglerne (ingen i midten) og ligner en fodbold, uden måler, og knappen husker det sidste valg',
  bolden.midt === 0 && bolden.højre > 100 && bolden.venstre > 100 && bolden.titel === 'En fodbold' && bolden.bold && bolden.måler
  && !væk.knap && !væk.valg && !væk.bold && husket === 'fodbold', JSON.stringify({ bolden, væk, husket }));

// Links til bænken: data-gaa="kvante:stor" (gåden "Hvor stopper kvanteverdenen?"), fotonen i Ordbogen og "Se det selv"
// under "Er elektronerne virkelig små kugler?" (starter turen)
const tilKvante = () => page.waitForFunction(() => atomlabTest.aktiv() === 'kvante' && atomlabTest.kvante?.synlig(), null, { timeout: 20000, polling: 100 });
await T(() => { location.hash = '#ordbog'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'ordbog' && document.querySelector('#ord-foton [data-gaa]'), null, { timeout: 20000, polling: 100 });
await T(() => document.querySelector('#ord-foton [data-gaa]').click());
await tilKvante();
const fraOrdbog = await T(() => ({ slags: atomlabTest.kvante.valg().slags, tur: atomlabTest.kvante.tur().kører }));
await T(() => { const k = document.createElement('button'); k.dataset.gaa = 'kvante:stor'; k.id = 'prøveLink'; document.body.append(k); k.click(); k.remove(); });
const herStor = await T(() => atomlabTest.kvante.valg().slags);
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
await T(() => import('/js/data/hvorfor.js').then((m) => m.HVORFOR.orbitaler.link.handling()));
await tilKvante();
const turStart = await page.waitForFunction(() => atomlabTest.kvante.tur().kører === 'striber', null, { timeout: 10000, polling: 100 }).then(() => true, () => false);
await T(() => { const k = document.createElement('button'); k.dataset.gaa = 'kvante:stor'; document.body.append(k); k.click(); k.remove(); });
const fraTur = await T(() => ({ slags: atomlabTest.kvante.valg().slags, tur: atomlabTest.kvante.tur().kører }));
tjek('links: fotonen i Ordbogen åbner bænken med lys (uden turen), "kvante:stor" vælger "Større …", og "Se det selv" i Værkstedets kort starter turen',
  fraOrdbog.slags === 'lys' && !fraOrdbog.tur && herStor === 'fodbold' && turStart && fraTur.slags === 'fodbold' && !fraTur.tur, JSON.stringify({ fraOrdbog, herStor, turStart, fraTur }));

// Skiltet øverst i midten af scenen (rettelse 1 efter prøven 28. november 2026): hvad der sendes nu, linjen om det ændrede,
// tælleren, og at det kommer frem midt i scenen, når det skifter (men ikke, når kun tallet ændrer sig)
const skilt = await T(async () => {
  const k = atomlabTest.kvante;
  k.slags('boelger');
  const vand = k.skilt();
  k.slags('elektroner');
  k.skyd(1);
  const én = k.skilt();
  await new Promise((r) => setTimeout(r, 1900));
  const oppe = k.skilt().midt;
  k.skyd(9);
  const ti = k.skilt();
  k.sprækker('venstre');
  k.måler(true);
  k.spol(0.05);
  const ændret = k.skilt();
  const visMåler = k.visning();
  k.måler(false);
  k.sprækker('begge');
  k.spol(0.05);
  const visBølge = k.visning();
  k.sæt({ bølgen: true });
  k.spol(0.05);
  const visTegnet = { mærker: k.visning(), skilt: k.skilt().ekstra };
  k.sæt({ bølgen: false });
  k.slags('kugler');
  k.spol(0.05);
  const visKugle = k.visning();
  k.slags('elektroner');
  const r = document.getElementById('kvSkilt').getBoundingClientRect();
  const v = document.getElementById('kvanteVindue').getBoundingClientRect();
  return { vand, én, oppe, ti, ændret, visMåler, visBølge, visTegnet, visKugle, midten: Math.abs((r.left + r.right) / 2 - (v.left + v.right) / 2) < 4 };
});
// Bølge eller prik (rettelse 7 efter prøven): mærkerne langs bordets forkant siger, hvad man ser på vejen og på bagvæggen
tjek('bølge eller prik: elektroner "På vejen: en bølge (tegnes ikke)" og "På bagvæggen: én prik", med "Vis bølgen" "(tegnet)" og skiltet "Bølgen er tegnet", med måler "Ved sprækkerne: fundet ét sted", og kugler "På vejen: en kugle"',
  skilt.visBølge.join('|') === 'På vejen: en bølge (tegnes ikke)|På bagvæggen: én prik' && skilt.visTegnet.mærker[0] === 'På vejen: en bølge (tegnet)'
  && skilt.visTegnet.skilt === 'Bølgen er tegnet' && skilt.visMåler[0] === 'Ved sprækkerne: fundet ét sted' && skilt.visKugle[0] === 'På vejen: en kugle',
  JSON.stringify({ visBølge: skilt.visBølge, visTegnet: skilt.visTegnet, visMåler: skilt.visMåler, visKugle: skilt.visKugle }));
tjek('skiltet: "Bølger i vand" uden tal, "Elektroner, én ad gangen" med "1 elektron" og "10 elektroner", kommer frem midt i scenen ved et skift og glider op, siger "Kun den venstre sprække er åben · Måleren er tændt" og står i midten',
  skilt.vand.titel === 'Bølger i vand' && !skilt.vand.tal && skilt.vand.midt && skilt.én.titel === 'Elektroner, én ad gangen' && skilt.én.tal === '1 elektron'
  && !skilt.oppe && skilt.ti.tal === '10 elektroner' && !skilt.ti.midt && skilt.ændret.ekstra === 'Kun den venstre sprække er åben · Måleren er tændt' && skilt.ændret.midt && skilt.midten,
  JSON.stringify(skilt));

// Ingen rullebjælke i panelerne
const rul = [];
for (const [w, h] of [[1150, 800], [820, 1180], [560, 900]]) {
  await page.setViewportSize({ width: w, height: h });
  for (const s of ['elektroner', 'boelger', 'molekyle']) {
    await T((x) => { atomlabTest.kvante.slags(x); for (const e of document.querySelectorAll('#kvante .side-panel')) e.scrollTop = 0; }, s);
    await page.waitForTimeout(500);
    const p = await T(() => [...document.querySelectorAll('#kvante .side-panel')].map((e) => ({ mere: e.classList.contains('mere'), rul: e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY !== 'visible' })));
    rul.push({ w, s, p });
  }
}
tjek('ingen rullebjælke i panelerne (uden klassen "mere") ved 1150, 820 og 560 px', rul.every((x) => x.p.every((p) => p.mere || !p.rul)), JSON.stringify(rul));

// Lampen og skyggerne på bænken (3D-reviewets nr. 5, 22. december 2026, js/kvante/lampe.js): én lampe med skygger og
// svagere almindeligt lys, som dæmpes blødt, mens der skydes. Skyggen regnes kun, når noget er flyttet.
await page.setViewportSize({ width: 1024, height: 768 });
const fælles = () => T(async () => {
  const { verden } = await import('/js/scene3d.js');
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return { skygger: verden.renderer.shadowMap.enabled, lys: verden.scene.children.filter((o) => o.isLight).reduce((s, o) => s + o.intensity, 0) + verden.scene.environmentIntensity };
});
await T(() => { atomlabTest.kvante.slags('elektroner'); atomlabTest.kvante.forfra(); atomlabTest.kvante.spol(12); });
const påBænken = await fælles();
const lampe = await T(() => {
  const k = atomlabTest.kvante;
  const tom = k.lampe();
  k.skyd(1);
  k.spol(0.1);
  const start = k.lampe();
  k.spol(0.8);
  const skudt = k.lampe();
  for (let i = 0; i < 20; i++) { k.skyd(20); k.spol(0.15); }
  const nede = k.lampe();
  k.skyd(0); // (tegner med dt = 0 som i pause)
  const pause = k.lampe();
  k.spol(12);
  const mønster = k.lampe();
  k.forfra();
  k.spol(12);
  return { tom, start, skudt, nede, pause, mønster, igen: k.lampe() };
});
tjek('lampen: tændt med skyggekort på højst 1024 på touch, dæmpes blødt, mens der skydes, står stille uden tid (pause), bliver halvt nede over mønstret og kommer op igen efter "Forfra"',
  lampe.tom.tændt && lampe.tom.dæmp === 0 && lampe.tom.kort <= 1024 && lampe.start.dæmp > 0 && lampe.start.dæmp < 0.5 && lampe.skudt.dæmp > lampe.start.dæmp
  && lampe.nede.dæmp > 0.9 && lampe.nede.styrke < 0.4 * lampe.tom.styrke && lampe.pause.dæmp === lampe.nede.dæmp
  && Math.abs(lampe.mønster.dæmp - 0.6) < 0.01 && lampe.igen.dæmp < 0.01, JSON.stringify(lampe));
// Det vigtigste: Lampen må ikke gøre striberne svagere. Lysstyrken (0-255) på den tomme detektor og ved stribe og mørkt sted
const lysstyrke = await T(async (mørkt) => {
  const { verden } = await import('/js/scene3d.js');
  const { Vector3 } = await import('three');
  const k = atomlabTest.kvante;
  const c = verden.renderer.domElement;
  let ramme = null;
  verden.scene.traverseVisible((o) => { if (o.isLineLoop) ramme ??= o; });
  const læs = (...zs) => {
    verden.renderer.render(verden.scene, verden.kamera);
    const l = document.createElement('canvas');
    l.width = c.width; l.height = c.height;
    const g = l.getContext('2d', { willReadFrequently: true });
    g.drawImage(c, 0, 0);
    return zs.map((z) => {
      let sum = 0;
      for (let i = 0; i < 9; i++) {
        const v = ramme.parent.localToWorld(new Vector3(3.49, 0.5 + i * 0.1, z)).project(verden.kamera);
        const d = g.getImageData(Math.round((v.x + 1) / 2 * c.width), Math.round((1 - v.y) / 2 * c.height), 1, 1).data;
        sum += (d[0] + d[1] + d[2]) / 3 / 9;
      }
      return Math.round(sum);
    });
  };
  const [tom] = læs(0);
  k.skyd(3000);
  k.spol(8);
  const [stribe, mørk] = læs(0, mørkt);
  k.forfra();
  return { tom, stribe, mørk };
}, ring);
tjek('detektoren er mørk under den tændte lampe (under 30 af 255), og med 3.000 elektroner er striben mindst 100 lysere end det mørke sted',
  lysstyrke.tom < 30 && lysstyrke.stribe - lysstyrke.mørk > 100, JSON.stringify(lysstyrke));
const skygge = await T(() => {
  const k = atomlabTest.kvante;
  const n = () => k.lampe().regnet;
  const før = n();
  k.skyd(200);
  k.spol(3);
  const skud = n() - før;
  k.sprækker('venstre');
  k.spol(3);
  const luk = n() - før - skud;
  k.spol(1);
  const ro = n() - før - skud - luk;
  k.sæt({ d: 1.3 });
  k.spol(0.1);
  return { skud, luk, ro, afstand: n() - før - skud - luk - ro };
});
tjek('skyggen regnes kun igen, når noget er flyttet: ikke af elektroner og dæmpning, men når en sprække lukkes, og når afstanden ændres',
  skygge.skud === 0 && skygge.luk > 0 && skygge.ro === 0 && skygge.afstand > 0, JSON.stringify(skygge));
// Lampens og skyggens shadere laves, når bænken åbnes (på en frisk side), og ikke undervejs, hvor de giver et ryk: en lukket
// sprække og kuglerne. Uden de første tre billeders skygge kom der 1-2 ved den første lukkede sprække. (Glimtet og
// detektorens glød har deres egne fra det første skud og vandet fra det første tryk, som før.) Siden har "reducer bevægelse": Lampen dæmpes langsommere.
const roCtx = await b.newContext({ viewport: { width: 800, height: 600 }, reducedMotion: 'reduce' });
const frisk = await roCtx.newPage();
await frisk.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { striber: { taget: 1 } } })));
await frisk.goto(`${ADRESSE}/?test#kvante`);
await frisk.waitForFunction(() => atomlabTest.kvante?.lampe().regnet >= 3, null, { timeout: 30000, polling: 100 });
const shadere = await frisk.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const k = atomlabTest.kvante;
  const billede = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
  const tæl = () => { let n = 0; verden.scene.traverseVisible((o) => { if (o.isLight) n++; }); return `${verden.renderer.info.programs.length} shadere, ${n} lamper`; };
  await billede();
  const ud = [tæl()];
  for (const gør of [() => k.sprækker('højre'), () => { k.slags('kugler'); document.getElementById('kvSkyd').click(); k.spol(0.2); }]) { gør(); k.spol(0.1); await billede(); ud.push(tæl()); }
  k.slags('elektroner');
  k.spol(12);
  k.skyd(1);
  k.spol(0.45);
  return { ud, dæmp: k.lampe().dæmp };
});
await roCtx.close();
tjek('en lukket sprække og kuglerne laver ingen nye shadere på en frisk side, antallet af lamper er det samme, og med "reducer bevægelse" dæmpes lampen langsommere',
  new Set(shadere.ud).size === 1 && shadere.dæmp > 0.2 && shadere.dæmp < 0.55, JSON.stringify(shadere));
// Bakken har sin egen lampe, siden alle fik apparaterne fra Blender (26. december 2026). Kuglen har ingen, så dér skal det almindelige lys være helt tilbage
await T(() => { atomlabTest.kvante.vælgScene('bakke'); });
await page.waitForFunction(() => atomlabTest.kvante.bakke.blender().på && atomlabTest.kvante.bakke.synlig(), null, { timeout: 30000, polling: 100 });
const vedBakken = await fælles();
await T(() => { atomlabTest.kvante.vælgScene('kugle'); });
await page.waitForFunction(() => document.getElementById('kvante').classList.contains('qubit'), null, { timeout: 30000, polling: 100 });
const vedKuglen = await fælles();
await T(() => { atomlabTest.kvante.vælgScene('baenk'); });
const tilbage = await fælles();

// Et skærmskift rydder op
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ synlig: atomlabTest.kvante.synlig(), opdateres: atomlabTest.kvante.opdateres(), holder: atomlabTest.kvante.holder() }));
tjek('et skærmskift rydder op (bænken skjult og ikke opdateret)', !ryddet.synlig && !ryddet.opdateres && !ryddet.holder, JSON.stringify(ryddet));

const iMenuen = await fælles();
// (Slukkede bænkens lampe ikke, blev Bakkens lys dæmpet to gange: ca. 0,14 af det almindelige lys i stedet for ca. 0,34)
tjek('bænkens lampe og skygger følger ikke med ud: Kuglen og menuen har det almindelige lys og ingen skygger, Bakken har sin egen lampe og er ikke dæmpet to gange, og på bænken er det svagere, også når man kommer tilbage',
  påBænken.skygger && tilbage.skygger && !vedKuglen.skygger && !iMenuen.skygger && Math.abs(vedKuglen.lys - iMenuen.lys) < 0.01 * iMenuen.lys && påBænken.lys < 0.5 * iMenuen.lys && Math.abs(tilbage.lys - påBænken.lys) < 0.01 * iMenuen.lys
  && vedBakken.skygger && vedBakken.lys > 0.25 * iMenuen.lys && vedBakken.lys < 0.5 * iMenuen.lys,
  JSON.stringify({ påBænken, vedBakken, vedKuglen, tilbage, iMenuen }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
