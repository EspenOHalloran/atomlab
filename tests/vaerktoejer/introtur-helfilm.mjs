// Optager hele introturen (#introtur) billede for billede i jævn fart, som den ses på skærmen: scenerne, teksterne, overgangene og slutkortet.
// Turen kører selv, men dens ur og alle CSS-animationer flyttes frem i faste trin, så filmen ikke hakker, selv om browseren tegner langsomt.
// Ventetiden mellem to scener er altid GAB sekunder (som musikken er klippet efter). Lyden optages med introtur-lyd.mjs, og de to passer sammen.
// Brug: node tests/vaerktoejer/introtur-helfilm.mjs <mappe> [billeder pr. sekund, 20] [bredde, 854] [fra scene, 0] [til og med scene, sidste] [sekunder på slutkortet, 20]
// Flere kan køre samtidig med hver sine scener. Billederne hedder <scene>-<nummer>.jpg (99 er slutkortet), så de sorteres rigtigt.
// Film: ffmpeg -framerate 20 -pattern_type glob -i '<mappe>/*.jpg' -i lyd.wav -c:v libx264 -pix_fmt yuv420p -c:a aac film.mp4
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [ud, fps = '20', bred = '854', fra = '0', til = '99', ende = '20'] = process.argv.slice(2);
mkdirSync(ud, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const side = await (await b.newContext({ viewport: { width: +bred, height: Math.round((+bred * 9) / 16 / 2) * 2 } })).newPage();
side.on('pageerror', (e) => console.log('FEJL', e.message));
side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
await side.goto(`${ADRESSE}/?test#introtur`);
await side.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await side.addStyleTag({ content: '.intro-henter { visibility: hidden }' }); // (ventetiden her er testbrowserens, ikke filmens)
const antal = await side.evaluate(async (nr) => {
  const { verden } = await import('/js/scene3d.js');
  verden.renderer.setAnimationLoop(null);
  const o = window.optag = { ur: performance.now() / 1000, tur: atomlabTest.introtur, billede: false };
  // Et trin frem. Animationerne står på pause og flyttes med hånden
  o.trin = (dt) => {
    const n = Math.max(1, Math.ceil(dt * 30));
    for (let k = 0; k < n; k++) { o.ur += dt / n; for (const f of [...verden.opdateringer]) f(dt / n, o.ur); }
    verden.styring.update();
    verden.komponist.render(dt);
    o.animer(dt);
  };
  o.animer = (dt) => {
    for (const a of document.getAnimations()) {
      if (a.playState === 'running') { a.pause(); if (!a.minUr) { a.minUr = true; a.currentTime = 0; } }
      const slut = a.effect.getComputedTiming().endTime, t = (a.currentTime ?? 0) + dt * 1000;
      if (t >= slut && Number.isFinite(slut)) a.finish(); else a.currentTime = t;
    }
  };
  // Mens der ventes på den næste scene, tegnes der videre uden at gemme billeder, og animationerne holder stille
  o.vent = (fase) => new Promise((klar) => {
    const se = () => {
      const s = o.tur.tilstand();
      if (s.fase === fase) return klar(s);
      for (const f of [...verden.opdateringer]) f(1 / 60, o.ur += 1 / 60);
      verden.komponist.render(1 / 60);
      requestAnimationFrame(se);
    };
    se();
  });
  o.tur.begynd(nr);
  return o.tur.ider().length;
}, +fra);
let i = 0;
const gem = async (scene) => side.screenshot({ path: `${ud}/${String(scene).padStart(2, '0')}-${String(i++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
const trin = () => side.evaluate((dt) => { optag.trin(dt); return optag.tur.tilstand(); }, 1 / +fps);
const GAB = 1.2, sidste = Math.min(antal - 1, +til);
for (let nr = +fra; nr <= sidste; nr++) {
  const t0 = Date.now();
  let s = await side.evaluate(() => optag.vent('kører'));
  if (s.nr !== nr) { console.log(`FEJL: scene ${s.nr} vises i stedet for ${nr}`); process.exit(1); }
  i = 0;
  const ventet = Date.now() - t0;
  const sek = await side.evaluate(async (n) => (await import('/js/data/introtur.js')).LISTER.hel[n].sek, nr);
  const mål = Math.round(sek * +fps);
  while (i < mål) { s = await trin(); await gem(nr); if (s.fase !== 'kører') break; }
  while (i < mål) await gem(nr);
  console.log(`${s.id} ${i} billeder, ventede ${(ventet / 1000).toFixed(1)} s, i alt ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (nr === antal - 1) {
    while ((await side.evaluate(() => optag.tur.tilstand().fase)) !== 'slut') await trin();
    for (i = 0; i < Math.round(+ende * +fps);) { await trin(); await gem(99); }
    break;
  }
  // Skiftet: kopien af det sidste billede zoomer videre, og sløret kommer
  while ((await side.evaluate(() => optag.tur.tilstand().fase)) === 'kører') await trin();
  await side.waitForFunction(() => !document.querySelector('.intro-kopi').hidden, null, { timeout: 5000 }).catch(() => console.log('ingen kopi'));
  for (let k = 0; k < Math.round(GAB * +fps); k++) { await side.evaluate((dt) => optag.animer(dt), 1 / +fps); await gem(nr); }
}
await b.close();
