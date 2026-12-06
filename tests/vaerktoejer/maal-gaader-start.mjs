// Gåderne første gang (Småting, 6. december 2026): rykkene og de nye shadere, når Gåderne åbnes fra menuen, og mens
// skinnen står stille bagefter, målt med ?maal og fuld grafik. Kun til sammenligning før og efter: testbrowseren har
// intet grafikkort, så tallene er større end på jeres pc og tablet.
// Brug: node tests/vaerktoejer/maal-gaader-start.mjs [pc|tablet]   (serveren startes ikke her, se tests/README.md)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';

const ENHEDER = { pc: { viewport: { width: 1280, height: 800 } }, tablet: { viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true } };
const enhed = process.argv[2] ?? 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext(ENHEDER[enhed]);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(`${ADRESSE}/?test&maal`);
await p.waitForFunction(() => window.atomlabTest && window.atomlabMålerTest, null, { timeout: 30000 });
await p.waitForTimeout(5000);
const fm = (f, a) => p.evaluate(f, a);
const klokken = () => fm(() => new Date().toLocaleTimeString('da-DK', { hour12: false }).replaceAll(':', '.'));
let fra = await klokken();
async function ryk(navn, grænse = 50) {
  const t = await fm(() => atomlabMålerTest.tekst());
  const nye = t.split('\n').filter((l) => /^\d\d\.\d\d\.\d\d\s+\d+ ms/.test(l) && l.slice(0, 8) >= fra);
  fra = await klokken();
  const ms = (l) => Number(l.match(/\s(\d+) ms/)[1]);
  const store = nye.filter((l) => ms(l) >= grænse && (!/lang opgave/.test(l) || /shader/.test(l)));
  const sum = store.reduce((s, l) => s + ms(l), 0);
  console.log(`\n${navn}: ${store.length} ryk over ${grænse} ms (i alt ${sum} ms), værst ${Math.max(0, ...nye.map(ms))} ms`);
  for (const l of store) console.log('  ' + l.slice(0, 300));
}
const programmer = () => fm(() => atomlabMålerTest.tallene().programmer);
const før = await programmer();
const t0 = Date.now();
await fm(() => { location.hash = '#gaader'; }); // (som et tryk på Gåderne i menuen)
await p.waitForFunction(() => document.querySelector('#gaader:not(.skjult)') && atomlabTest.gaader?.skinne?.()?.vist?.(), null, { timeout: 60000, polling: 100 }).catch(() => {});
console.log(`Skinnen vises efter ${((Date.now() - t0) / 1000).toFixed(1)} s`);
await p.waitForTimeout(4000);
await ryk('Åbningen (de første 4 s)');
const efter4 = await programmer();
await p.waitForTimeout(12000);
await ryk('Skinnen står stille (4-16 s)');
const efter16 = await programmer();
console.log(`\nShaderprogrammer: menu ${før}, efter 4 s ${efter4}, efter 16 s ${efter16}`);
const t = await fm(() => atomlabMålerTest.tekst());
console.log('\n' + t.split('\n').filter((l) => /^(Shaderprogrammer|De dyreste)/.test(l)).join('\n'));
await b.close();
