// Billeder af Bohrs opslag "Artiklen fra 1913" (B7): ordene (uden og med et valgt sted), neon før og efter fejlen er fundet, oxygen
// og alle 11. Siger også, hvad der ruller, og om noget er klippet af. Kræver en server på port 8765 (python3 -m http.server 8765).
// Brug: node tests/vaerktoejer/bohr-papirer-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, rolig] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t, reducedMotion: rolig === 'rolig' ? 'reduce' : 'no-preference' })).newPage();
p.setDefaultTimeout(20000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
const S = (f, a) => p.evaluate(f, a);
const tag = async (id, vent = 400) => {
  await p.waitForTimeout(vent);
  await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
  console.log(navn, id, await S(() => ['.bog-ramme', '.bs-tekst', '.bs-ark'].map((v) => { const f = document.querySelector(`#opdBog ${v}`); return `${v} ${f.scrollHeight - f.clientHeight}/${f.clientHeight} ${f.scrollWidth - f.clientWidth}`; }).join(', ')));
};
await p.goto(`${ADRESSE}?test#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000 });
await S(() => atomlabTest.opdagelser.åbn('bohr'));
await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
await S(() => { while (atomlabTest.opdagelser.vist().opslag !== 'papirerne' && atomlabTest.opdagelser.bladr(1)); });
await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.ark && !document.querySelector('#opdBog .bog-blad'));
await tag('1ordene', 700);
await p.click('#opdBog .bp-citat[data-sted="modet"]'); await tag('2modet');
await p.click('#opdBog .bs-videre'); await tag('3neon');
await S(() => atomlabTest.opdagelser.scene().ark().trykRing(1)); await tag('4vink');
await S(() => atomlabTest.opdagelser.scene().ark().trykRing(0)); await tag('5undervejs', 700); await tag('6fundet', 2000);
await p.click('#opdBog [data-nr="8"]'); await tag('7oxygen', 2300);
await S(() => { for (let i = 1; i < 12; i++) atomlabTest.opdagelser.scene().ark().vis(i); }); await tag('8alle', 2300);
await br.close();
