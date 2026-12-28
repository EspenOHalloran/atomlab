// "Stå på månerne" på tablet (Småting · Ryk på tabletten, 12. december 2026, måling 3 i
// docs/maalinger/grafiktrin-2026-12.md): Alle månens shadere (også skyggernes og AO's regneshadere) laves, mens tæppet er
// sort, så der ikke laves nogen, efter kloden er vist (Europa og rejsen til Enceladus, med og uden at browseren kan
// oversætte i baggrunden), skyggerne regnes i mindre strimler i trinnet Tablet, de grove skygger virker stadig, og
// undertrinnet holdes i Basis, mens Stå på månerne er åben (ingen vippen Basis → Høj → Basis).
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const b = await chromium.launch({ args: ARGS });
// baggrund: lad som om browseren kan oversætte shadere i baggrunden (KHR_parallel_shader_compile, som Chrome på Tab A11).
// Testbrowseren kan ikke selv, så her er alt "færdigt" med det samme, men koden går den samme vej som på tabletten.
async function side(baggrund) {
  const s = await (await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error') fejl.push(m.type() + ': ' + m.text()); });
  if (baggrund) {
    await s.addInitScript(() => {
      const org = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        const gl = org.call(this, t, ...a);
        if (gl && t === 'webgl2' && !gl.prøveBaggrund) {
          gl.prøveBaggrund = true;
          const ext = gl.getExtension.bind(gl), param = gl.getProgramParameter.bind(gl);
          gl.getExtension = (n) => (n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : ext(n));
          gl.getProgramParameter = (p, n) => (n === 0x91b1 ? true : param(p, n));
        }
        return gl;
      };
    });
  }
  await s.goto(`${ADRESSE}/?test#solsystem`);
  await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  return s;
}
const programmer = (s) => s.evaluate(async () => (await import('/js/scene3d.js')).verden.renderer.info.programs.length);
const vent = (s, f, a, ms = 120000) => s.waitForFunction(f, a, { timeout: ms, polling: 100 });

// ---------- Med oversættelse i baggrunden (som Chrome på Tab A11) ----------
let s = await side(true);
const trin = () => s.evaluate(async () => (await import('/js/scene3d.js')).trinTilstand());
// Undertrinnet: Høj i Solsystemet før, Basis og holdt, når Stå på månerne er åben
await s.evaluate(async () => (await import('/js/scene3d.js')).sætTrin('høj'));
const førTrin = await trin();
await s.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
await vent(s, () => atomlabTest.solsystem.fænomen()?.vist?.());
let t = await trin();
tjek('undertrinnet går til Basis og holdes dér på Stå på månerne (var Høj før)', førTrin.navn === 'høj' && t.navn === 'basis' && t.holdt === true, JSON.stringify({ førTrin, t }));
let indre = await s.evaluate(() => atomlabTest.solsystem.fænomen().indre());
tjek('tæppet toner først ud, når månens shadere er lavet', indre.shadereFørst === 'klar', JSON.stringify(indre));
let vedVist = await programmer(s);
await vent(s, () => atomlabTest.solsystem.fænomen().klar());
await s.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.land(); });
await s.waitForTimeout(1500);
let efter = await programmer(s);
tjek('Europa: ingen nye shadere fra kloden er vist, til man står på isen', efter === vedVist, `${vedVist} → ${efter}`);

// Puslespillet (28. december 2026, målingen 26. december: ca. 30 ryk på 50-124 ms efter "Næste >"): Hjalp den lave
// skarphed på isen, bliver den i puslespillet og på vejen ned igen, og der laves ingen nye shadere
await s.evaluate(() => { const v = atomlabTest.solsystem.fænomen().skarphed(); v.beslut(20, 60, 1.5); v.beslut(50, 60, 1.5); });
const skarp = () => s.evaluate(() => atomlabTest.solsystem.fænomen().skarphed().test().tilstand);
const skarpe3 = [await skarp()];
await s.evaluate(() => atomlabTest.solsystem.fænomen().pusleOp());
skarpe3.push(await skarp());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.tilstand() === 'pusle'; });
skarpe3.push(await skarp());
await s.waitForTimeout(500);
await s.evaluate(() => atomlabTest.solsystem.fænomen().pusleNed());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
skarpe3.push(await skarp());
efter = await programmer(s);
tjek('puslespillet: den lave skarphed bliver hele vejen, og ingen nye shadere', skarpe3.join() === 'lav,lav,lav,lav' && efter === vedVist, `${skarpe3} ${vedVist} → ${efter}`);
await s.evaluate(() => atomlabTest.solsystem.fænomen().skarphed().glemHusket());

// Skyggerne: strimlen i trinnet Tablet, og de grove skygger, mens Solen flytter sig
const strimmel = await s.evaluate(async () => {
  const m = await import('/js/maaner/isverden.js');
  return { tablet: m.SKYGGE_STRIMMEL.tablet, nu: m.skyggeStrimmel() };
});
tjek('Tablet: skyggerne regnes i strimler på højst 8.192 pixel (før 32.768 = 40-60 ms ekstra på Tab A11)', strimmel.tablet > 0 && strimmel.tablet <= 8192 && strimmel.nu === strimmel.tablet, JSON.stringify(strimmel));
await vent(s, () => !atomlabTest.solsystem.fænomen().land().regner, null, 60000).catch(() => {});
const grove = await s.evaluate(() => new Promise((ok) => {
  const f = atomlabTest.solsystem.fænomen();
  let n = 0, set = false;
  const trin = () => {
    const l = f.land();
    f.klokke(l.klokke + 0.03);
    set ||= l.groveSkygger;
    if (++n < 60 && !set) requestAnimationFrame(trin); else ok(set);
  };
  requestAnimationFrame(trin);
}));
tjek('mens Solen flytter sig, regnes de grove skygger stadig', grove);
const skarpe = await vent(s, () => { const l = atomlabTest.solsystem.fænomen().land(); return !l.groveSkygger && !l.regner; }, null, 60000).then(() => true).catch(() => false);
tjek('og skarpt igen, når Solen står stille', skarpe);

// Rejsen til Enceladus: tæppet venter også på shaderne (himlen og fontænerne lavede deres i kredsløb før)
await s.evaluate(() => atomlabTest.solsystem.fænomen().op1());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.tilstand() === 'kredsløb'; });
await s.evaluate(() => atomlabTest.solsystem.fænomen().rejsTil('enceladus'));
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); return f.måne() === 'enceladus' && f.indre().rejse === 'mod'; });
indre = await s.evaluate(() => atomlabTest.solsystem.fænomen().indre());
vedVist = await programmer(s);
tjek('rejsen: kameraet flyver først ind mod Enceladus, når shaderne er lavet', indre.shadereFørst === 'klar', JSON.stringify(indre));
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.tilstand() === 'kredsløb' && f.indre().rejse === null && f.klar(); });
await s.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.land(); });
await s.waitForTimeout(1500);
efter = await programmer(s);
tjek('Enceladus: ingen nye shadere, efter tæppet er tonet ud', efter === vedVist, `${vedVist} → ${efter}`);
t = await trin();
tjek('undertrinnet er stadig Basis og holdt', t.navn === 'basis' && t.holdt === true, JSON.stringify(t));
// Ud af Stå på månerne: undertrinnet slippes
await s.evaluate(() => atomlabTest.solsystem.vælg('saturn'));
await vent(s, () => atomlabTest.solsystem.valgt() === 'saturn');
t = await trin();
tjek('ude af Stå på månerne er undertrinnet ikke holdt mere', t.holdt === false, JSON.stringify(t));
await s.context().close();

// ---------- Uden oversættelse i baggrunden (testbrowseren som den er) ----------
s = await side(false);
await s.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
await vent(s, () => atomlabTest.solsystem.fænomen()?.vist?.());
vedVist = await programmer(s);
await vent(s, () => atomlabTest.solsystem.fænomen().klar());
await s.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(s, () => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.land(); });
await s.waitForTimeout(1500);
efter = await programmer(s);
tjek('uden baggrund: ingen nye shadere, efter tæppet er tonet ud (før: landskabet, regneshaderne og ringen)', efter === vedVist, `${vedVist} → ${efter}`);

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig ? 1 : 0);
