// Billeder af Bohrs opslag "Svarsedlerne" (B6): forordet, sedlen, alle otte sedler, lyspartiklerne undervejs, stregen, der knækker, og
// det, det betyder. Siger også, hvad der ruller. Kræver en server på port 8765 (python3 -m http.server 8765).
// Brug: node tests/vaerktoejer/bohr-sedler-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig]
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
const spol = (s) => S((x) => atomlabTest.opdagelser.scene().spol(x), s);
await p.goto(`${ADRESSE}?test#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000 });
await S(() => atomlabTest.opdagelser.åbn('bohr'));
await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
await S(() => { while (atomlabTest.opdagelser.vist().opslag !== 'sedlerne' && atomlabTest.opdagelser.bladr(1)); });
await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.visAlle && !document.querySelector('#opdBog .bog-blad'));
await tag('1forord');
await p.click('#opdBog .ag-forord-knap'); await tag('2seddel');
for (const i of [0, 1, 2]) await p.click(`#opdBog [data-felt="${i}"]`);
await spol(rolig ? 0.1 : 1); await tag('3regel1', 200);
await spol(9); await tag('4tre', 1100);
await p.click('#opdBog [data-felt="1"]'); await spol(4); await tag('5en', 1100);
await S(() => atomlabTest.opdagelser.scene().visAlle()); await tag('6alle', 2400);
await p.click('#opdBog [data-gør="lys"]'); await tag('7lys', 1300);
await p.click('#opdBog [data-gør="send"]'); await spol(rolig ? 0.1 : 2.8); await tag('8par', 100);
await spol(rolig ? 1 : 4.5); await tag('9tåge', 60); await spol(rolig ? 1 : 3); await tag('10strøm', 60);
await spol(12); await tag('11knæk', 1200);
await p.click('#opdBog [data-gør="betyder"]'); await tag('12betyder');
await br.close();
