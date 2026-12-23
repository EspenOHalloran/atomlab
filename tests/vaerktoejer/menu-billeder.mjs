// Billeder af menuen i jeres størrelser: node tests/vaerktoejer/menu-billeder.mjs <ud-mappe> <verden> <ekstra adresse eller -> pc tablet tlf tlflangs
// SKALA=2 til billeder, andre skal se. TAGET=foerste-atom,ild (tom: ny bruger). NAVN=filnavn. KLIK=selector, der trykkes på.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [ud, verden, query, ...str] = process.argv.slice(2);
const STR = { pcstor: [1920, 1080, false], pc1280: [1280, 800, false], tlfsmal: [360, 640, true], tlflangssmal: [740, 360, true], pc: [1536, 730, false], pc2: [1280, 700, true], tablet: [800, 1160, true], tabletlangs: [1280, 700, true], tlf: [412, 780, true], tlflangs: [892, 380, true] };
const skala = Number(process.env.SKALA ?? 1);
const taget = (process.env.TAGET ?? 'foerste-atom,striber,molekyler,ild,opskriften,batteri,overblik').split(',').filter(Boolean);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
await Promise.all((str.length ? str : ['pc', 'tablet']).map(async (n) => {
  const [w, h, touch] = STR[n];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: skala });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log(n, 'pageerror', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log(n, m.text()); });
  await p.addInitScript((t) => { localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: t.length ? [1] : [], forløb: Object.fromEntries(t.map((x) => [x, { taget: 1 }])) })); }, taget);
  await p.goto(`${ADRESSE}/?test${query && query !== '-' ? '&' + query : ''}#`);
  await p.waitForFunction(() => document.getElementById('menu').dataset.midt);
  if (verden !== '-') {
    await p.evaluate((v) => document.querySelector(`.menu-ikon[data-verden="${v}"]`).click(), verden);
    await p.waitForFunction(() => window.atomlabTest.karrusel.stille(), null, { timeout: 90000 });
  }
  if (process.env.KLIK) { await p.evaluate((s) => document.querySelector(s).click(), process.env.KLIK); }
  await p.waitForTimeout(Number(process.env.VENT ?? 3000));
  await p.screenshot({ path: `${ud}/${process.env.NAVN ?? verden}-${n}.png` });
  await ctx.close();
}));
await b.close();
