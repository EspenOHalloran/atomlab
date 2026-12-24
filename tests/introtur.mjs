// Introturen (#introtur:kort, js/introtur.js, docs/kode/introtur.md): Hele turen kører selv til slutkortet uden at springe en scene over.
// Pause, næste og stop virker. Intet bliver gemt (✓, "set", guider), og delene er som før bagefter: Ilds lys, og Månen og Europa i
// Solsystemet. Midten er fri omkring carbonkernen. Scenerne er gjort korte her, så testen tager under et minut.
// Hele turen (#introtur): grafikvalget på startkortet er kun lånt, alle scener vises, og "Hvor vil du hen?" fører videre.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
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

async function åbn(hash, valg = {}) {
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 }, ...valg });
  const side = await ctx.newPage();
  side.setDefaultTimeout(60000);
  const filer = [];
  side.on('request', (r) => filer.push(new URL(r.url()).pathname));
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(`${m.type()}: ${m.text()}`); });
  await side.goto(`${ADRESSE}/?test#${hash}`);
  return { side, filer, luk: () => ctx.close() };
}
const tilStart = async (side, liste = 'kort') => {
  await vent(side, () => atomlabTest.introtur);
  // Korte scener (stjernen beholder sin længde: der måles i den)
  await side.evaluate(async (l) => { const { LISTER } = await import('/js/data/introtur.js'); for (const s of LISTER[l]) if (l === 'hel' || s.id !== 'stjernen') s.sek = 1.2; }, liste);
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
  tjek('slutkortet siger det ærligt (9 ud af 10 kilo) og har de to veje videre', vej && /9 ud af 10 kilo/.test(await side.textContent('.intro-slut')) && await side.locator('.intro-slut button').count() === 2);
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
  // Hylden i 3D: alle de byggede bøger er der, og rummets lys og skygger er som før bagefter
  const rum = () => side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    return [verden.scene.getObjectByName('introHylde')?.userData.bøger ?? 0, verden.scene.environmentIntensity, verden.renderer.shadowMap.enabled];
  });
  await scene(side, 'boegerne');
  const hylde = await rum();
  const antal = await side.evaluate(async () => (await import('/js/data/opdagelser.js')).byggede().length);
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
await Promise.all([heleTuren(), udAfTuren(), hel()]);

tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
