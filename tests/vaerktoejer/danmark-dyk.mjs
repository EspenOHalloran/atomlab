// "Stå i Danmark" i selve programmet: knappen, dykket, datoen og "Tæt på barnet". Billeder i fuld grafik:
// node tests/vaerktoejer/danmark-dyk.mjs <mappe> [bredde] [højde] [touch] [tur]
// Med ordet tur er det turens sidste trin i stedet for knappen i laboratoriet (og billeder af selve dykket).
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { mkdirSync } from 'node:fs';
const [mappe, w = '1024', h = '768', ...valg] = process.argv.slice(2), touch = valg.includes('touch'), tur = valg.includes('tur');
mkdirSync(mappe, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const side = await (await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch })).newPage();
side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().replace(/\s+/g, ' ').slice(0, 700)); });
side.on('pageerror', (f) => { console.log('FEJL', f.stack.slice(0, 600)); process.exit(1); });
if (tur) await side.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ forløb: { aarstider: { taget: 1 } } }))); // (så kan prikkerne trykkes)
await side.goto(`${ADRESSE}/?test${tur ? '&forloeb=aarstider' : ''}#solsystem`);
await side.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 20000 });
if (!tur) await side.evaluate(() => atomlabTest.solsystem.vælg('aarstider'));
const H = () => side.evaluate(() => atomlabTest.solsystem.fænomen().haven());
const billede = async (navn) => { await side.screenshot({ path: `${mappe}/${navn}.png` }); console.log(navn, JSON.stringify(await H())); };
const spol = (s) => side.evaluate((s) => atomlabTest.solsystem.spol(s), s);
const dato = (n) => side.evaluate((n) => { const i = document.querySelector('#solsystemToplag input[type=range]'); i.value = n; i.dispatchEvent(new Event('input')); }, n);
const knap = (tekst) => side.click(`#solsystem .bjælke-handling:has-text("${tekst}")`);
if (tur) {
  await side.waitForFunction(() => document.querySelector('#solsystem .forløb-linje'), null, { timeout: 20000 });
  const trin = (id) => side.waitForFunction((id) => atomlabTest.solsystem.fænomen().tur.trin() === id, id);
  await side.click('#solsystem .fl-prikker [data-nr="4"]'); await trin('lige'); await spol(2);
  await dato(266); await side.waitForTimeout(300); await spol(3); await side.waitForTimeout(500); await billede('0-lige');
  await side.click('#solsystem .fl-næste'); await trin('danmark');
  for (const n of [1, 2, 3, 4, 5]) { await spol(0.2); await side.screenshot({ path: `${mappe}/0-dyk-${n}.png` }); }
  await side.waitForFunction(() => { atomlabTest.solsystem.spol(0.05); return atomlabTest.solsystem.fænomen().haven().inde; }, null, { timeout: 45000 });
  await spol(0.6); await billede('1-landet');
  await spol(4); await billede('2-juni');
  await dato(320); await spol(0.45); await billede('3-november');
  await dato(350); await spol(5); await side.waitForTimeout(700); await billede('4-december');
  await side.click('#solsystem .forløb-linje [data-knap="barn"]'); await spol(3); await billede('5-taet');
  await side.click('#solsystem .fl-næste'); await side.waitForTimeout(600); await billede('6-slut');
} else {
  await spol(1); await dato(172); await spol(1);
  await knap('Stå i Danmark');
  await side.waitForFunction(() => atomlabTest.solsystem.fænomen().haven().inde, null, { timeout: 45000 });
  await billede('1-landet');
  await spol(4); await billede('2-juni');
  await dato(355); await spol(3); await billede('3-december');
  await knap(+w < 500 || +h < 500 ? 'Hele haven' : 'Tæt på barnet'); await spol(2.5); await billede('4-taet');
  await knap('Tilbage til Jorden'); await spol(3); await billede('5-tilbage');
}
await b.close();
