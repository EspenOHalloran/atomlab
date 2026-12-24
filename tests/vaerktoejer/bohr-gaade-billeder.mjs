// Billeder af Bohrs gåde "Stjernens streger" (B4). Scenen spoles, og så tages billedet.
// Brug: node tests/vaerktoejer/bohr-gaade-billeder.mjs <navn> <bredde> <højde> <mappe> [touch] [rolig] [forord,start,del1,helium,løst,lup]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [,, navn, b, h, mappe, touch, rolig, vælg] = process.argv;
const br = await chromium.launch({ args: ARGS });
const t = touch === 'touch';
const p = await (await br.newContext({ viewport: { width: +b, height: +h }, hasTouch: t, isMobile: t, reducedMotion: rolig === 'rolig' ? 'reduce' : 'no-preference' })).newPage();
p.setDefaultTimeout(20000);
p.on('pageerror', (e) => console.log('FEJL', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('FEJL', m.text()); });
const S = (f, a) => p.evaluate(f, a);
const spol = (s) => S((x) => atomlabTest.opdagelser.scene().spol(x), s);
const tag = async (id) => { if (!vælg || vælg.split(',').includes(id)) { await p.waitForTimeout(200); await p.screenshot({ path: `${mappe}/${navn}-${id}.png` }); } };
await p.goto(`${ADRESSE}?test#opdagelser`);
await p.waitForFunction(() => window.atomlabTest?.opdagelser?.åbn, null, { timeout: 60000 });
await S(() => atomlabTest.opdagelser.åbn('bohr'));
await p.waitForFunction(() => atomlabTest.opdagelser.vist()?.opslag === 'forside');
await S(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
await p.waitForFunction(() => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
await p.waitForTimeout(500); await tag('forord');
await p.click('#opdBog .ag-forord-knap'); await p.waitForTimeout(500); await tag('start');
await p.click('#opdBog .bg-strimmel'); await spol(4); await tag('del1');
await p.click('#opdBog [data-atom="helium"]'); await spol(4); await tag('helium');
await p.click('#opdBog [data-atom="heliumEn"]'); await spol(4); await spol(6); await tag('løst');
await p.click('#opdBog .bg-lup-knap'); await p.click('#opdBog .bg-spørg'); await tag('lup');
console.log(navn, JSON.stringify(await S(() => atomlabTest.opdagelser.scene().tilstand())));
await br.close();
