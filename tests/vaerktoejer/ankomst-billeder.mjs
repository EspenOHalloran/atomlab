// Billeder gennem ankomsten til en klode (js/solsystem/ankomst.js) med fuld grafik, til wow-runden (ikke en test).
// Kør: node tests/vaerktoejer/ankomst-billeder.mjs [navn] [bredde højde] [tidspunkt, fx 2026-06-21T12:00Z]
//   KLODE=saturn (jorden, mars, jupiter eller saturn). ANDELE=0,0.35,1 vælger stederne i turen (andel af tiden). TOUCH=1: tablet eller telefon.
// Billederne lægges i tests/billeder/ankomst/ som <navn>-<andel i procent>.png.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const [navn = 'pc', B = '1280', H = '800', tid] = process.argv.slice(2);
const ANDELE = (process.env.ANDELE ?? '0,0.25,0.35,0.42,0.5,0.6,0.75,1').split(',').map(Number);
const UD = billedmappe('ankomst');
const KLODE = process.env.KLODE ?? 'jorden';
const touch = process.env.TOUCH === '1';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H }, hasTouch: touch, isMobile: touch })).newPage();
p.setDefaultTimeout(300000);
p.on('pageerror', (e) => console.log('pageerror: ' + e.message));
if (tid) await p.clock.setSystemTime(new Date(tid)); // (kun uret, animationerne kører)
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.evaluate(async (k) => { atomlabTest.solsystem.vælg(k); atomlabTest.solsystem.fænomen().ankomst().test.hold(0); }, KLODE);
if (KLODE !== 'jorden') await p.waitForFunction(() => atomlabTest.solsystem.fænomen().ankomst().test.klar());
else await p.evaluate(async () => { globalThis.jord = await import('/js/kosmos/jorden.js'); await jord.billederHentet(); });
if (KLODE === 'jorden') await p.waitForFunction(() => jord.synlighed().jorden.at(-1) === 1);
for (const a of ANDELE) {
  await p.evaluate((x) => atomlabTest.solsystem.fænomen().ankomst().test.hold(x), a);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${UD}/${navn}-${String(Math.round(a * 100)).padStart(3, '0')}.png` });
  console.log(a, await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); const k = verden.kamera.position.clone().sub(verden.styring.target); return k.length().toFixed(2) + ' ' + k.normalize().toArray().map((x) => x.toFixed(3)); }));
}
await b.close();
