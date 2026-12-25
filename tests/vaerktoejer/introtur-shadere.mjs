// Fryser introturen, mens shaderne oversættes? Testbrowseren oversætter dem med det samme. Her efterlignes en pc med Windows, hvor browseren oversætter i
// baggrunden, og hvor linsen om det sorte hul tager flere sekunder: Bruger siden en shader, før den er klar, venter hele siden på den (et hak).
// Brug: node tests/vaerktoejer/introtur-shadere.mjs [scener med komma, fx sorthul,boegerne,gaaderne] [ms for linsen, fx 2700]   (ADRESSE=http://localhost:8766 foran: en anden udgave)
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { langsomOversættelse } from './langsom-oversaettelse.mjs';
const [scener = 'sorthul,boegerne,gaaderne', ms = '2700'] = process.argv.slice(2), valgte = scener.split(',');
const b = await chromium.launch({ args: ARGS });
const side = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage();
const fejl = [];
side.on('pageerror', (e) => fejl.push(e.message));
await side.addInitScript(langsomOversættelse, { linse: Number(ms), andre: 40 });
await side.goto(`${ADRESSE}/?test#introtur`);
await side.waitForFunction(() => window.atomlabTest?.introtur, null, { timeout: 60000, polling: 100 });
await side.evaluate(async (valgte) => {
  const { LISTER } = await import('/js/data/introtur.js'), i = atomlabTest.introtur;
  document.querySelector('.intro-start [data-trin="hoej"]').click();
  for (const s of LISTER.hel) s.sek = 6;
  LISTER.hel.splice(0, 99, ...LISTER.hel.filter((s) => ['flammen', 'solopgang', ...valgte].includes(s.id)));
  while (!i.forhånd()) await new Promise((r) => setTimeout(r, 100));
  document.querySelector('.intro-stor').click();
}, valgte);
await side.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'slut', null, { timeout: 90000, polling: 200 });
const { hak, log } = await side.evaluate(() => ({ hak: window.langsomHak, log: atomlabTest.introtur.log() }));
for (const l of log) console.log(`${l.id.padEnd(10)} skiftet tog ${l.ialt} ms (byg ${l.byg}, dele ${l.dele})`);
console.log(hak.length ? hak.map((h) => `HAK: ventede ${h.ms} ms på "${h.navn}" (${h.scene}, ${h.fase})`).join('\n') : 'ingen hak: ingen shader blev brugt, før den var klar');
console.log('fejl:', fejl.length ? fejl.slice(0, 3) : 'ingen');
await b.close();
