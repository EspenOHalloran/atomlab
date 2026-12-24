// "Stå i Danmark" i selve programmet: knappen, dykket, datoen og "Tæt på barnet". Billeder i fuld grafik:
// node tests/vaerktoejer/danmark-dyk.mjs <mappe> [bredde] [højde] [touch]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { mkdirSync } from 'node:fs';
const [mappe, w = '1024', h = '768', touch] = process.argv.slice(2);
mkdirSync(mappe, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const side = await (await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch })).newPage();
side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().replace(/\s+/g, ' ').slice(0, 700)); });
side.on('pageerror', (f) => { console.log('FEJL', f.stack.slice(0, 600)); process.exit(1); });
await side.goto(`${ADRESSE}/?test#solsystem`);
await side.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 20000 });
await side.evaluate(() => atomlabTest.solsystem.vælg('aarstider'));
const H = () => side.evaluate(() => atomlabTest.solsystem.fænomen().haven());
const billede = async (navn) => { await side.screenshot({ path: `${mappe}/${navn}.png` }); console.log(navn, JSON.stringify(await H())); };
const spol = (s) => side.evaluate((s) => atomlabTest.solsystem.spol(s), s);
const dato = (n) => side.evaluate((n) => { const i = document.querySelector('#solsystemToplag input[type=range]'); i.value = n; i.dispatchEvent(new Event('input')); }, n);
const knap = (tekst) => side.click(`#solsystem .bjælke-handling:has-text("${tekst}")`);
await spol(1); await dato(172); await spol(1);
await knap('Stå i Danmark');
await side.waitForFunction(() => atomlabTest.solsystem.fænomen().haven().inde, null, { timeout: 45000 });
await billede('1-landet');
await spol(4); await billede('2-juni');
await dato(355); await spol(3); await billede('3-december');
await knap('Tæt på barnet'); await spol(2.5); await billede('4-taet');
await knap('Tilbage til Jorden'); await spol(3); await billede('5-tilbage');
await b.close();
