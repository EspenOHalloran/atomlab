// Bevæger noget sig, mens et hak sker? Optager hvert billede: nye shadere, ventetiden på dem, kameraets flytning, hvor meget der tegnes, og hvilke
// animationer siden kører. Browseren lader, som om den oversætter i baggrunden (langsom-oversaettelse.mjs), som Chrome på Tab A11.
// Brug: node tests/vaerktoejer/hak-bevaegelse.mjs kasser|laasen|ild|supernova|neptun|neptun-rejse [ms pr. shader, 150]   (ADRESSE=… foran: en anden udgave)
// Kig efter: et billede med "nye" eller "vent", hvor kamera > 0, eller hvor noget i scenen flytter sig. En tom, stille scene er i orden.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { langsomOversættelse } from './langsom-oversaettelse.mjs';
const [hvad = 'kasser', ms = '150'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.3 });
const p = await c.newPage();
p.setDefaultTimeout(120000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.addInitScript(langsomOversættelse, { linse: Number(ms), andre: Number(ms) });
await p.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, { linkProgram, drawElements, drawArrays, drawElementsInstanced, drawArraysInstanced } = P;
  const O = (window.optag = { rk: [], nye: [], tegn: 0, vent: 0 });
  P.linkProgram = function (q) { linkProgram.call(this, q); O.nye.push((q.tekst.match(/#define SHADER_NAME (\S+)/) ?? [0, '?'])[1] + ':' + (q.tekst.match(/uniform \w+ ([tu][A-Z]\w+)/g) ?? []).slice(0, 3).map((x) => x.split(' ')[2]).join(',')); };
  for (const [n, f] of Object.entries({ drawElements, drawArrays, drawElementsInstanced, drawArraysInstanced })) P[n] = function (...a) { O.tegn++; return f.apply(this, a); };
});
const optag = () => p.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const O = window.optag, k = verden.kamera, før = k.position.clone(), nul = performance.now();
  let sidst = nul;
  O.rk = []; O.nye = []; O.tegn = 0; window.langsomHak.length = 0;
  O.kør = true;
  const trin = () => {
    const nu = performance.now();
    O.rk.push({ t: Math.round(nu - nul), ms: Math.round(nu - sidst), nye: O.nye.splice(0), vent: window.langsomHak.splice(0).reduce((s, h) => s + h.ms, 0), kamera: +k.position.distanceTo(før).toFixed(3), tegn: O.tegn, anim: [...new Set(document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName ?? a.transitionProperty))].slice(0, 5).join('+'), note: O.note ?? '' });
    O.note = ''; O.tegn = 0; sidst = nu; før.copy(k.position);
    if (O.kør) requestAnimationFrame(trin);
  };
  requestAnimationFrame(trin);
});
const vis = async (titel) => {
  const rk = await p.evaluate(() => { window.optag.kør = false; return window.optag.rk; });
  console.log(`\n== ${titel}: ${rk.length} billeder, ${rk.reduce((s, r) => s + r.nye.length, 0)} nye shadere, ${rk.filter((r) => r.nye.length && r.kamera > 0.001).reduce((s, r) => s + r.nye.length, 0)} af dem, mens kameraet flytter sig`);
  let skjult = 0;
  for (const [i, r] of rk.entries()) {
    const nær = rk.slice(Math.max(0, i - 1), i + 2).some((x) => x.nye.length || x.vent || x.note);
    if (!nær) { skjult++; continue; }
    if (skjult) { console.log(`   … ${skjult} billeder`); skjult = 0; }
    console.log(`${String(r.t).padStart(6)} ${String(r.ms).padStart(5)} ms  kamera ${r.kamera.toFixed(3)}  tegn ${String(r.tegn).padStart(3)}  vent ${r.vent}  ${r.note} ${r.nye.length ? `NYE ${r.nye.length}: ${r.nye.join(' | ')}` : ''}  ${r.anim}`);
  }
};
const K = (f, x) => p.evaluate(f, x);
const tur = async (id, stop) => {
  await p.goto(`${ADRESSE}/?test&forloeb=${id}#kvante`);
  await p.waitForFunction((id) => atomlabTest.kvante?.[id === 'kuglen' ? 'kugle' : 'laas'] && atomlabTest.kvante.forløb.trin(), id, { polling: 100 });
  const spol = (s) => K(([id, s]) => { const k = atomlabTest.kvante; (id === 'kuglen' ? k.kugle : k.laas).spol?.(s); }, [id, s]);
  await p.waitForTimeout(6000);
  let nu = await K(() => atomlabTest.kvante.forløb.trin());
  await optag();
  for (let i = 0; i < 60; i++) {
    await K(() => { const n = document.querySelector('#kvante .forløb-linje .fl-næste'); window.optag.note = `næste (${atomlabTest.kvante.forløb.trin()}/${atomlabTest.kvante.forløb.fase()})`; n?.click(); });
    await p.waitForTimeout(300);
    const ny = await K(() => atomlabTest.kvante.forløb.trin());
    if (ny !== nu) {
      await p.waitForTimeout(6000);
      await vis(`${nu} → ${ny}`);
      nu = ny;
      if (ny === stop || !ny) return;
      await optag();
    }
    await spol(12);
    await p.waitForTimeout(600);
  }
  await vis(`nåede ikke længere end ${nu}`);
};
if (hvad === 'kasser') await tur('kuglen', 'kasser');
else if (hvad === 'laasen') await tur('laasen', 'skift');
else {
  const start = { ild: '#ild', supernova: '#kosmos:supernova', neptun: '#solsystem:neptun', 'neptun-rejse': '#solsystem:uranus' }[hvad];
  await p.goto(`${ADRESSE}/?test`);
  await p.waitForFunction(() => window.atomlabTest);
  await p.waitForTimeout(3000);
  if (hvad === 'neptun-rejse') { await K((h) => { location.hash = h; }, start); await p.waitForTimeout(15000); }
  await optag();
  await K(([h, hvad]) => { window.optag.note = 'åbner'; if (hvad === 'neptun-rejse') [...document.querySelectorAll('.sol-klode')].find((x) => x.dataset.id === 'neptun').click(); else location.hash = h; }, [start, hvad]);
  await p.waitForTimeout(15000);
  await vis(hvad);
}
await b.close();
