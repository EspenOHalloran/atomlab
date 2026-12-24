// Billeder af Bohrs opslag "Vennen, der sagde nej" (B5): fotoet, de fire årstal før og efter og valget. Siger også, hvad der ruller.
// Brug: node tests/vaerktoejer/bohr-ven-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, rolig] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t, reducedMotion: rolig === 'rolig' ? 'reduce' : 'no-preference' })).newPage();
p.setDefaultTimeout(20000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
const S = (f, a) => p.evaluate(f, a);
const tag = async (id, vent = 300) => {
  await p.waitForTimeout(vent);
  await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
  console.log(navn, id, await S(() => { const f = document.querySelector('#opdBog .bog-scene'); return `ruller ${f.scrollHeight - f.clientHeight} px af ${f.clientHeight}, bredde ${f.scrollWidth - f.clientWidth}`; }));
};
await p.goto(`${ADRESSE}?test#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000 });
await S(() => atomlabTest.opdagelser.åbn('bohr'));
await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
await S(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.visArk && atomlabTest.opdagelser.scene().tilstand().foto && !document.querySelector('#opdBog .bog-blad'));
await tag('foto', 900);
const fane = (id) => p.click(`#opdBog .bv-fane[data-aar="${id}"]`);
await fane('1920'); await tag('1920a'); await p.click('#opdBog [data-gør]'); await tag('1920b', 1900);
await fane('1927'); await tag('1927a'); await p.click('#opdBog button[data-tanke="et"]'); await tag('1927b', 1200); await p.click('#opdBog button[data-tanke="to"]'); await tag('1927c', 1200); await tag('1927d', 3200);
await fane('1930'); await tag('1930a'); await p.click('#opdBog [data-gør]'); await tag('1930b', 700); await tag('1930c', 1800);
await fane('1935'); await tag('1935a'); await p.click('#opdBog [data-ark="einstein"]'); await p.click('#opdBog [data-ark="bohr"]'); await tag('1935b', 600);
await fane('valg'); await p.click('#opdBog [data-valg="einstein"]'); await tag('valg'); await p.click('#opdBog .bv-spørg'); await tag('hvorfor');
await br.close();
