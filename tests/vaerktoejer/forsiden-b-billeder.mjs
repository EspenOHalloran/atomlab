// SKITSE B: alle billederne til docs/review-karrusel/ på én gang, og de tal, der skal passe (knapper under 44 px, tekst uden for skærmen, hentning).
// node tests/vaerktoejer/forsiden-b-billeder.mjs <ud-mappe>
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const ud = process.argv[2];
const STR = { pc: [1280, 800, false], bred: [1920, 1080, false], tablet: [800, 1160, true], tabletlangs: [1280, 700, true], tlf: [412, 780, true], tlfsmal: [360, 640, true], tlflangs: [892, 380, true], tlflangssmal: [740, 360, true] };
const kø = [['pc', 'atomer', '', true], ['pc', 'liv', '&linje=0'], ['pc', 'liv', ''], ['bred', 'elektricitet', ''], ['bred', 'elektricitet', '&fem=1'], ['tabletlangs', 'atomer', ''], ['tabletlangs', 'ture', ''], ['tablet', 'rummet', ''], ['tablet', 'ture', ''],
  ['tlf', 'liv', ''], ['tlf', 'ture', ''], ['tlfsmal', 'atomer', ''], ['tlfsmal', 'elektricitet', ''], ['tlflangs', 'biblioteket', ''], ['tlflangssmal', 'elektricitet', '']];
const kun = process.argv.slice(3); // fx tablet-ture: kun de billeder
if (kun.length) kø.splice(0, kø.length, ...kø.filter(([n, v, q]) => kun.includes(`${n}-${v}${q ? `-${q.slice(1, 4)}` : ''}`)));
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const arbejder = async () => {
  for (let j; (j = kø.shift());) {
    const [n, verden, q, ny] = j;
    const [width, height, touch] = STR[n];
    const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: n.startsWith('tlf') ? 2 : n === 'bred' ? 1 : 1.25 });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(n, 'pageerror', e.message));
    if (!ny) await p.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: Object.fromEntries(['foerste-atom', 'striber', 'molekyler', 'ild', 'opskriften', 'overblik'].map((x) => [x, { taget: 1 }])) })));
    await p.goto(`${ADRESSE}/?test&skitse=b${q}#`, { waitUntil: 'commit', timeout: 90000 });
    await p.waitForFunction(() => document.getElementById('menu')?.dataset.midt && !document.getElementById('henter'), null, { timeout: 90000 });
    await p.evaluate((v) => document.querySelector(`.menu-ikon[data-verden="${v}"]`).click(), verden);
    await p.waitForFunction(() => window.atomlabTest.karrusel.stille(), null, { timeout: 60000 });
    // Kameraet skal være fremme: flyver det ind med 2-3 billeder i sekundet (testbrowseren), bliver baggrundens prikker kæmpestore i billedet
    await p.waitForFunction(async () => { const V = (await import('/js/scene3d.js')).verden, d = V.kamera.position.distanceTo(V.styring.target); return !V.målAfstand || Math.abs(d / V.målAfstand - 1) < 0.02; }, null, { timeout: 90000, polling: 500 });
    await p.waitForTimeout(4000);
    const navn = `${n}-${verden}${q ? `-${q.slice(1, 4)}` : ''}`;
    await p.screenshot({ path: `${ud}/${navn}.png` });
    console.log(navn, await p.evaluate(() => {
      const r = (e) => e.getBoundingClientRect(), g = window.atomlabTest.karrusel.geo(), v = r(document.getElementById('menuVindue'));
      const alle = [...document.querySelectorAll('.vi.midt .verden-knap, .menu-ikon, .turlinje button, .menu-hjørne button')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
      const små = alle.filter((e) => r(e).height < 43.5 || r(e).width < 41.5).map((e) => `${e.title || e.textContent.trim().slice(0, 12)} ${r(e).width | 0}×${r(e).height | 0}`);
      const ude = [...document.querySelectorAll('.verden-navn, .vi.midt *, .turlinje *')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && (r(e).right > innerWidth + 1 || r(e).left < -1 || r(e).bottom > innerHeight + 1)).length;
      const rund = r(document.querySelector('.verden.midt .rund')), felt = r(document.querySelector('.vi.midt .vi-navn')), dok = r(document.querySelector('.menu-ikoner'));
      const kB = performance.getEntriesByType('resource').filter((e) => /billeder\//.test(e.name)).reduce((s, e) => s + (e.encodedBodySize || 0), 0) / 1024;
      return `vindue ${g.D} px, atom ${Math.round(v.width)} px (fri til vinduet ${Math.round(rund.top - v.top - v.height / 2)}), navn→vindue ${Math.round(felt.top - rund.bottom)}, dele→dok ${Math.round(dok.top - r(document.querySelector('.vi.midt .verden-dele')).bottom)}, små: ${små.join(', ') || 'ingen'}, ude: ${ude}, billeder ${Math.round(kB)} KB`;
    }));
    await ctx.close();
  }
};
await Promise.all([arbejder(), arbejder(), arbejder()]);
await b.close();
