// Landingen på en måne set fra faste højder (spor Måner, 23. december 2026, de snoede streger på Europa): stiller
// flyvningen ned, så kameraet står i hver højde, og tager et billede med fuld grafik (til før og efter, ikke en test).
// Kør: node tests/vaerktoejer/nedtur-hoejder.mjs <navn> [bredde højde]
//   HOEJDER=1200,800,400,100 (m), MAANER=europa,enceladus, TRIN=tablet|normal|hoej, STAA=1 tager også ankomsten.
//   UDEN=langt,blokke slår dele fra først (navnene i målDel: nær, langt, blokke, planet), til at finde årsager.
//   FLIMMER=1 måler flimmer ved hver højde: kameraet synker 0,1 % ad gangen i 5 skridt (under en pixel), og tallene er den
//   gennemsnitlige første og anden forskel (gråtoner af 255) og anden delt med første: Noget, der glider jævnt, giver et
//   lille forhold, også når det er skarpt. Noget, der blinker, giver et stort (ren støj: ca. 1,5-1,7).
//   TID=1 måler tiden pr. billede (medianen af 15). Testbrowseren har intet grafikkort: brug den kun til før og efter.
// Billederne lægges i tests/billeder/maaner/nedtur/ som <navn>-<måne>-<højde>.png.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [navn = 'nedtur', B = '1280', H = '800'] = process.argv.slice(2);
const HØJDER = (process.env.HOEJDER ?? '1200,800,400,100').split(',').map(Number);
const MÅNER = (process.env.MAANER ?? 'europa').split(',');
const UD = billedmappe('maaner') + '/nedtur';
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H } })).newPage();
p.setDefaultTimeout(900000);
await p.addInitScript((t) => localStorage.setItem('atomlabGrafik', t), process.env.TRIN ?? 'normal');
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 900000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
// Stil flyvningen, så kameraet står h meter oppe. Højden falder jævnt i logaritmer (vejNed i staamaaner.js, med den bløde
// start og slutning), så tiden regnes ud af højden øverst og nederst og rettes to gange efter den målte.
const tilHøjde = (h) => fm(async (h) => {
  const f = atomlabTest.solsystem.fænomen(), billede = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const blødt = (s) => s - Math.sin(2 * Math.PI * s) / (2 * Math.PI);
  const omvendt = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (blødt(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const mål = async (s) => { f.flyvTil(s); await billede(); return Math.log(f.kamera().højde); };
  const g = (window.nedturGem ??= {}), id = f.måne();
  if (!g[id]) { const a = await mål(0.4), b = await mål(0.7), k = (b - a) / (blødt(0.7) - blødt(0.4)); g[id] = { k, l0: a - k * blødt(0.4) }; }
  await mål(omvendt((Math.log(h) - g[id].l0) / g[id].k));
  return f.kamera();
}, h);
for (const måne of MÅNER) {
  if (måne !== 'europa') {
    await fm((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
    await vent((m) => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.måne() === m && f.tilstand() === 'kredsløb' && f.klar(); }, måne);
  } else await vent(() => atomlabTest.solsystem.fænomen().klar());
  await fm(() => atomlabTest.solsystem.fænomen().flyvTil(0.5));
  await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.flyvTil(0.5); return f.tilstand() === 'ned'; });
  for (const del of process.env.UDEN?.split(',') ?? []) await fm((d) => atomlabTest.solsystem.fænomen().målDel(d, false), del);
  for (const h of HØJDER) {
    let k = await tilHøjde(h);
    await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${UD}/${navn}-${måne}-${h}.png` });
    let flimmer = '';
    if (process.env.FLIMMER === '1') {
      const serie = [];
      for (let i = 0; i < 5; i++) { await tilHøjde(h * (1 - 0.001 * i)); serie.push((await p.screenshot()).toString('base64')); }
      flimmer = await fm(async (serie) => {
        const læs = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return { d: c.getImageData(0, 0, i.width, i.height).data, w: i.width, h: i.height }; };
        const x = []; for (const s of serie) x.push(await læs(s));
        let sum = 0, f1 = 0, n = 0;
        for (let k = 1; k < x.length - 1; k++) for (let y = x[0].h >> 1; y < x[0].h * 0.95; y++) for (let q = 0; q < x[0].w; q++) {
          const i = (y * x[0].w + q) * 4 + 1; sum += Math.abs(x[k - 1].d[i] - 2 * x[k].d[i] + x[k + 1].d[i]); f1 += Math.abs(x[k + 1].d[i] - x[k - 1].d[i]) / 2; n++;
        }
        return `første ${(f1 / n).toFixed(2)}, anden ${(sum / n).toFixed(2)}, forhold ${(sum / f1).toFixed(2)}`;
      }, serie);
    }
    if (process.env.TID === '1') flimmer += await fm(() => new Promise((ok) => {
      const t = []; let sidst = performance.now();
      const f = (nu) => { t.push(nu - sidst); sidst = nu; if (t.length < 17) requestAnimationFrame(f); else ok(` ${t.slice(2).sort((a, b) => a - b)[7].toFixed(0)} ms pr. billede`); };
      requestAnimationFrame(f);
    }));
    console.log(måne, h, `${k.højde.toFixed(0)} m, kompas ${k.kompas.toFixed(0)}°, blik ${k.vinkel.toFixed(0)}°`, flimmer);
  }
  if (process.env.STAA === '1') {
    await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet(); });
    await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${UD}/${navn}-${måne}-staa.png` });
    console.log(måne, 'stående');
  }
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
