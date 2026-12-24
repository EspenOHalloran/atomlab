// Billeder af "Om Bohr" (B8): siden, et svar og de to lag åbne, og neon med "Byg neon". Siger også, hvad der ruller, og om noget er for bredt.
// Kræver en server på port 8765. Brug: node tests/vaerktoejer/bohr-om-billeder.mjs <navn> <bredde> <højde> <mappe> [touch]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t })).newPage();
p.setDefaultTimeout(20000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
const S = (f, a) => p.evaluate(f, a);
const tag = async (id, vent = 500) => {
  await p.waitForTimeout(vent);
  await p.screenshot({ path: `${mappe}/${navn}-${id}.png` });
  console.log(navn, id, await S(() => { const f = document.querySelector('#opdBog .bog-ramme'); return `ramme ${f.scrollHeight}/${f.clientHeight}, for bred ${f.scrollWidth - f.clientWidth}`; }));
};
const til = (id) => S((x) => { while (atomlabTest.opdagelser.vist().opslag !== x && atomlabTest.opdagelser.bladr(1)); }, id);
await p.goto(`${ADRESSE}?test#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000 });
await S(() => atomlabTest.opdagelser.åbn('bohr'));
await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
await til('papirerne');
await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.ark && !document.querySelector('#opdBog .bog-blad'));
await S(() => { const s = atomlabTest.opdagelser.scene(); s.visSide(1); s.ark().trykRing(0); s.ark().spol(3); });
await tag('1neon', 800);
await til('om');
await p.waitForFunction(() => !document.querySelector('#opdBog .bog-blad'));
await tag('2om', 800);
await p.locator('#opdBog .bo-hvorfor .hvorfor').nth(3).click();
await tag('3svar');
await p.keyboard.press('Escape');
await S(() => { for (const d of document.querySelectorAll('#opdBog details.bo-lag')) d.open = true; const f = document.querySelector('#opdBog .bog-ramme'); f.scrollTop = f.scrollHeight; });
await tag('4lag');
await br.close();
