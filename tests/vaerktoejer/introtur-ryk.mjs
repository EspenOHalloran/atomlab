// Måler ryk i introturen i rigtig tid fra én scene til en anden: hvert billedes længde, og om der kommer nye shadere eller teksturer, mens en scene vises.
// Brug: node tests/vaerktoejer/introtur-ryk.mjs <fra scene> <til scene> [sekunder af den sidste scene] [pc|tablet]   (ADRESSE=http://localhost:8766 foran: en anden udgave, fx main)
// Testbrowseren har intet grafikkort, så billederne er lange. Et ryk er derfor et billede, der er både 50 ms og 2,5 gange længere end scenens
// midterste. Nye shadere og teksturer gælder på alle maskiner: De skal være 0, mens en scene vises. Kør intet andet samtidig.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const [fra, til, sidst = '4', navn = 'pc'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: Boolean(process.env.FULD) }); // (uden glød, ellers tager det minutter. FULD=1 foran: med glød)
const side = await (await b.newContext(navn === 'pc' ? { viewport: { width: 320, height: 180 } } : { viewport: { width: 335, height: 200 }, hasTouch: true, isMobile: true })).newPage();
const fejl = [];
side.on('pageerror', (e) => fejl.push(e.message));
await side.goto(`${ADRESSE}/?test#introtur`);
await side.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await side.evaluate(async ([fra, til, sidst]) => {
  const { verden } = await import('/js/scene3d.js'), { LISTER } = await import('/js/data/introtur.js');
  const i = atomlabTest.introtur, { info } = verden.renderer, ider = LISTER.hel.map((s) => s.id);
  while (!i.forhånd()) await new Promise((r) => setTimeout(r, 200)); // (som når man har siddet lidt på startkortet)
  const R = (window.ryk = { færdig: false, billeder: [] });
  let før = performance.now();
  const mål = () => {
    const nu = performance.now(), t = i.tilstand();
    R.billeder.push([t.id, t.fase, t.tid, nu - før, info.programs.length, info.memory.textures]);
    før = nu;
    if (t.fase === 'slut' || (t.id === til && t.fase === 'kører' && t.tid > sidst)) R.færdig = true; else requestAnimationFrame(mål);
  };
  i.begynd(ider.indexOf(fra));
  requestAnimationFrame(mål);
}, [fra, til, Number(sidst)]);
await side.waitForFunction(() => window.ryk.færdig, null, { timeout: 100000, polling: 500 });
const { billeder, log } = await side.evaluate(() => ({ billeder: window.ryk.billeder, log: atomlabTest.introtur.log() }));
for (const l of log) {
  const her = billeder.filter((x) => x[0] === l.id && x[1] === 'kører').slice(1); // (det første billede begynder i skiftet)
  if (!her.length) continue;
  const tider = her.map((x) => x[3]).sort((a, b) => a - b), midt = tider[tider.length >> 1];
  const ryk = her.filter((x) => x[3] > 50 && x[3] > 2.5 * midt);
  const skift = billeder.filter((x) => x[0] === l.id && x[1] === 'skifter').map((x) => x[3]);
  console.log(`${l.id.padEnd(10)} skift ${String(l.ialt).padStart(5)} ms (byg ${l.byg}, længste billede ${Math.round(Math.max(0, ...skift))})  scenen: ${her.length} billeder, midt ${midt.toFixed(0)} ms, længste ${tider.at(-1).toFixed(0)} ms, ryk ${ryk.length}${ryk.length ? ` (${ryk.map((x) => `${x[2].toFixed(1)} s: ${Math.round(x[3])}`).join(', ')})` : ''}, nye shadere ${her.at(-1)[4] - her[0][4]}, nye teksturer ${her.at(-1)[5] - her[0][5]}`);
}
console.log('fejl:', fejl.length ? fejl.slice(0, 3) : 'ingen');
await b.close();
