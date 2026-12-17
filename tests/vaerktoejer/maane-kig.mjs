// Prøvebilleder af "Stå på månerne" med fuld grafik (til wow-runden og til at justere lys og farver, ikke en test).
// Kør: KIG='[["navn",kompas,vinkel,zoom,klokke],…]' node tests/vaerktoejer/maane-kig.mjs <navn> [bredde højde] [kun]
// Uden KIG tages ét billede ved ankomsten. Udelades kompas, kigges der, som man står. klokke er Europas klokke (6,6 ved
// ankomsten, ca. 17,3 når Solen går bag Jupiter, 5,75 før solopgang med Europas skygge på Jupiter). "kun": uden paneler.
// Billederne lægges i tests/billeder/maaner/kig/.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const [navn = 'kig', B = '1280', H = '800', kun = ''] = process.argv.slice(2);
const UD = billedmappe('maaner') + '/kig';
mkdirSync(UD, { recursive: true });
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const p = await (await b.newContext({ viewport: { width: +B, height: +H } })).newPage();
const fejl = [];
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f) => p.waitForFunction(f, null, { timeout: 600000, polling: 250 });
const fm = (f, a) => p.evaluate(f, a);
await vent(() => atomlabTest.solsystem.fænomen()?.vist?.());
if (kun) await fm(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
// (fænomenet starter i kredsløb siden L2: land først, og gør flyvningen færdig)
if (await fm(() => atomlabTest.solsystem.fænomen().tilstand()) === 'kredsløb') {
  await fm(() => atomlabTest.solsystem.fænomen().land1());
  await vent(() => atomlabTest.solsystem.fænomen().tilstand() !== 'kredsløb');
  await fm(() => atomlabTest.solsystem.fænomen().hop());
  await vent(() => atomlabTest.solsystem.fænomen().stillet());
}
await vent(() => atomlabTest.solsystem.fænomen().land()?.skygger === 1 && !atomlabTest.solsystem.fænomen().land().regner);
await p.waitForTimeout(1500);
for (const [id, kompas, vinkel, z, klokke] of JSON.parse(process.env.KIG ?? '[["start"]]')) {
  if (klokke !== undefined) {
    await fm((k) => atomlabTest.solsystem.fænomen().klokke(k), klokke);
    await vent(() => !atomlabTest.solsystem.fænomen().land().regner);
  }
  if (kompas !== undefined) await fm(([a, v, z]) => atomlabTest.solsystem.fænomen().kig(a, v, z ?? 1), [kompas, vinkel, z]);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${UD}/${navn}-${id}.png` });
  const t = await fm(() => ({ k: atomlabTest.solsystem.fænomen().kamera(), l: atomlabTest.solsystem.fænomen().land() }));
  console.log(id, `kl. ${t.l.klokke.toFixed(2)}, Solen ${t.l.solHøjde.toFixed(1)}° oppe, eksponering ${t.k.eksponering.toFixed(2)}`);
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
