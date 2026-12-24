// Billeder af "Stå i Danmark" fra prøvesiden: node tests/vaerktoejer/danmark.mjs <mappe> [pc|tablet|hoej|taet ...] [--dage=172,266,295,325] [--extra=<adresse>]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { mkdirSync } from 'node:fs';
const [mappe, ...valg] = process.argv.slice(2), ekstra = (valg.find((v) => v.startsWith('--extra=')) ?? '').slice(8);
const dage = (valg.find((v) => v.startsWith('--dage='))?.slice(7).split(',') ?? [172, 355]).map((n) => [{ 172: 'juni', 355: 'december' }[n] ?? `dag${n}`, Number(n)]);
mkdirSync(mappe, { recursive: true });
const SLAGS = { lille: [640, 480, false, 'hel'], pc: [1200, 860, false, 'hel'], tablet: [1024, 768, true, 'hel'], hoej: [768, 1024, true, 'hel'], taet: [1100, 760, false, 'taet'], 'taet-tablet': [1024, 768, true, 'taet'] };
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
await Promise.all(valg.filter((v) => SLAGS[v]).flatMap((s) => dage.map(async ([navn, dag]) => {
  const [w, h, touch, kig] = SLAGS[s], ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: s === 'lille' ? 1 : 2 });
  const side = await ctx.newPage();
  side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)); });
  side.on('pageerror', (f) => { console.log('FEJL', f.message); process.exit(1); });
  await side.goto(`${ADRESSE}/tests/vaerktoejer/danmark.html?dag=${dag}&kig=${kig}${ekstra}`);
  await side.waitForFunction(() => window.proeve?.n() > 3, null, { timeout: 240000 });
  await side.screenshot({ path: `${mappe}/${s}-${navn}.png` });
  console.log(s, navn, JSON.stringify(await side.evaluate(() => ({ ...proeve.tal(), ...proeve.grafik(), touch: proeve.lav }))));
  await ctx.close();
})));
await b.close();
