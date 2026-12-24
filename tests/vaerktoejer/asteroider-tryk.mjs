// Rigtige tryk og træk gennem turen "Ind i asteroidebæltet" (A4b): node tests/vaerktoejer/asteroider-tryk.mjs <b>x<h> <touch: 1/0>
// <a (trin 1-3) | b (trin 4-5 og slutningen)> <udmappe>. Ca. 1 minut pr. kald med touch (lav kvalitet), over 2 uden. Server på port 8765.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [str, touch, del = 'a', UD = '.'] = process.argv.slice(2), [w, h] = str.split('x').map(Number); mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const s = await b.newPage({ viewport: { width: w, height: h }, ...(touch === '1' && { hasTouch: true, isMobile: true }) });
s.on('pageerror', (e) => console.log('FEJL', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text().slice(0, 300)); });
await s.goto('http://localhost:8765/?test&forloeb=asteroidebaeltet#solsystem');
const F = 'window.atomlabTest?.solsystem?.fænomen?.()', kør = (k) => s.evaluate(k), vent = (ms) => s.waitForTimeout(ms);
await s.waitForFunction(`${F}?.hentet?.() && ${F}.tur.trinNu()`, null, { timeout: 60000 });
const st = () => kør(`(() => { const f=${F}, l=document.querySelector('.forløb-linje'); return JSON.stringify({ trin: f.tur.trinNu(), fase: l?.dataset.fase, sted: f.sted(), syd: Math.round(f.tur.sydVinkel() ?? 0), sort: f.sorter?.() }) })()`);
const midt = async (q) => { const r = await s.locator(q).first().boundingBox(); return r && [r.x + r.width / 2, r.y + r.height / 2]; };
const tryk = async (q) => { const p = await midt(q); if (!p) return console.log('findes ikke', q); if (touch === '1') await s.touchscreen.tap(...p); else await s.mouse.click(...p); };
const cdp = touch === '1' ? await s.context().newCDPSession(s) : null;
const træk = async (x0, y0, x1, y1, n = 12) => {
  if (cdp) { const p = (x, y) => [{ x, y }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(x0, y0) }); for (let i = 1; i <= n; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) }); await vent(30); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else { await s.mouse.move(x0, y0); await s.mouse.down(); for (let i = 1; i <= n; i++) { await s.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await vent(30); } await s.mouse.up(); }
};
const fase = (f, ms = 25000) => s.waitForFunction(`document.querySelector('.forløb-linje')?.dataset.fase === '${f}'`, null, { timeout: ms }).then(() => true, () => false);
const hop = async () => { for (let i = 0; i < 3; i++) { await kør(`${F}.dyk.hop()`); await vent(150); } };
const NÆSTE = '.forløb-linje .fl-næste';
if (del === 'a') {
  await vent(2600);
  await tryk('.fl-gæt'); await vent(1500);
  await tryk('.ab-dyk:not(.ab-plet)'); await vent(600); console.log('efter tryk på ringen', await st());
  await hop(); console.log('så i trin 1', await fase('så'), await st());
  await vent(700); await tryk(NÆSTE); await vent(200); await hop(); await vent(400); console.log('trin 2', await st()); await tryk('.fl-gæt'); await vent(1500);
  await tryk('.forløb-linje .fl-handling'); console.log('så i trin 2', await fase('så'), await st());
  await vent(4600); await s.screenshot({ path: `${UD}/${str}-stor.png` });
  await tryk(NÆSTE); await vent(2600);
  const r = await s.locator('.ab-skinne input').boundingBox();
  await træk(r.x + 20, r.y + r.height / 2, r.x + r.width * 0.45, r.y + r.height / 2); await vent(300); console.log('halvvejs', await st(), await kør(`document.querySelector('.forløb-linje').textContent.includes('helt hen')`));
  await s.screenshot({ path: `${UD}/${str}-halv.png` });
  await træk(r.x + r.width * 0.46, r.y + r.height / 2, r.x + r.width * 0.9, r.y + r.height / 2); console.log('så i trin 3', await fase('så'), await st());
  // Takten i rigtig tid: de første møder
  await s.waitForFunction(`${F}.tur.spillet()`, null, { timeout: 15000 }); await vent(5000); await s.screenshot({ path: `${UD}/${str}-takt.png` });
  await tryk('.forløb-linje .fl-tilbage'); await vent(900); console.log('‹ til trin 2', await st());
} else {
  await kør("import('./js/fremgang.js').then((m) => m.markérForløb('asteroidebaeltet', 'taget'))"); await kør(`${F}.tur.start()`); await vent(500);
  await s.locator('.fl-prik[data-nr="3"]').click(); await vent(300); await hop(); await vent(1500);
  console.log('vesta', await st()); const n = await kør(`JSON.stringify((() => { const r = document.querySelector('.ab-syd').getBoundingClientRect(); return [r.x, r.y, document.querySelector('.ab-syd').hidden]; })())`); console.log('ringen', n);
  await s.screenshot({ path: `${UD}/${str}-syd.png` });
  const [rx, ry] = JSON.parse(n); let g = 0;
  for (; g < 6; g++) { const y0 = Math.min(ry - 20, h * 0.55); await træk(rx, y0, rx, Math.max(60, y0 - Math.min(170, h * 0.3))); await vent(500); console.log('træk', g + 1, await st()); if (JSON.parse(await st()).sted === 'rheasilvia') break; }
  await hop(); console.log('så i trin 4', await fase('så'), await st());
  await s.waitForFunction(`${F}.slag.kører()`, null, { timeout: 15000 });
  const pause = await kør(`(async () => { const q=[...document.querySelectorAll('button')].find((x) => x.offsetParent && /pause/i.test(x.getAttribute('aria-label') ?? x.title ?? x.textContent)); if (!q) return 'ingen pauseknap'; q.click(); await new Promise((r) => setTimeout(r, 300)); const a=${F}.slag.tid(); await new Promise((r) => setTimeout(r, 700)); const c=${F}.slag.tid(); q.click(); return [a, c]; })()`); console.log('pause: slagets tid', JSON.stringify(pause));
  await tryk(NÆSTE); await vent(150); await tryk(NÆSTE); await vent(100); await tryk(NÆSTE); await vent(300); console.log('hurtige tryk', await st());
  if (JSON.parse(await st()).trin !== 'ceres') { console.log('!!'); }
  await s.locator('.fl-prik[data-nr="4"]').click().catch(() => {}); await vent(300); await hop(); await vent(1500);
  console.log('ceres', await st(), 'plet', await kør(`${F}.tur.plet()`));
  await tryk('.ab-plet'); await vent(500); console.log('tryk på pletten', await st()); await hop(); console.log('så i trin 5', await fase('så'), await st());
  await s.waitForFunction(`${F}.lupe.vist()`, null, { timeout: 15000 }); await vent(3500); await s.screenshot({ path: `${UD}/${str}-lupe.png` });
  await tryk(NÆSTE); await vent(900); await tryk('.fk-næste'); await vent(500);
  await s.locator('.færdig-lag button', { hasText: 'Leg frit' }).click(); await vent(1200); console.log('leg frit', await st(), await kør(`JSON.stringify([...document.querySelectorAll('.ab-skinne,.ab-plet,.ab-syd,.ab-lupe,.ab-lupe-streg')].map((e) => e.hidden))`), await kør(`[...document.querySelectorAll('button')].filter((x) => x.offsetParent && /Se slaget|under krateret/.test(x.textContent)).map((x) => x.textContent.trim()).join('|')`));
  await s.screenshot({ path: `${UD}/${str}-frit.png` });
  await kør("[...document.querySelectorAll('button')].find((x) => /^Rheasilvia/.test(x.textContent.trim()))?.click()"); await vent(300); await hop(); await vent(800); const kn = s.locator('button:visible', { hasText: 'Se slaget' }); console.log('Se slaget', await kn.count(), await st(), await kør("[...document.querySelectorAll('button')].filter((x) => /Rheasilvia|slaget/i.test(x.textContent)).map((x) => x.textContent.trim() + (x.offsetParent ? ' synlig' : ' skjult')).join('|')")); if (await kn.count()) { await kn.first().click(); await vent(900); console.log('slaget kører', await kør(`${F}.slag.kører()`)); }
  await kør("location.hash = '#fusion'"); await vent(1500); console.log('anden skærm: rester', await kør("[...document.querySelectorAll('.ab-lupe,.ab-skinne,.ab-lupe-streg,.forløb-linje,.ab-ramme,.ab-dyk')].map((e) => e.className + (e.offsetParent ? ' SYNLIG' : ' skjult')).join('|')"));
}
await b.close();
