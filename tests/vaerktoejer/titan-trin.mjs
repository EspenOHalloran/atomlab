// Skærmbilleder af turens trin ved Titan (spor Måner L4) i de seks størrelser: trin 5 (gættet i kredsløb, faldet og Så),
// trin 6 (gættet ved søen, lupen og Så), "Det så du" og laboratoriet med regn. Ikke en test.
// Kør: node tests/vaerktoejer/titan-trin.mjs [bredde×højde …]   (standard: alle seks størrelser)
// FULD_GRAFIK=1 giver fuld grafik (langsomt). Billederne lægges i tests/billeder/maaner/trin/.
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('maaner') + '/trin';
mkdirSync(UD, { recursive: true });
const STR = process.argv.slice(2).length ? process.argv.slice(2) : ['844x390', '892x412', '1024x768', '1280x800', '800x1280', '1920x1080'];
const b = await chromium.launch({ args: ARGS });
const fejl = [];
for (const str of STR) {
  const [B, H] = str.split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: B, height: H } });
  // Turen er taget før, så prikkerne i linjen kan trykkes (springer direkte til trin 5)
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [], forløb: { 'staa-paa-maanerne': { taget: 1 } } })));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fejl.push(`${str} pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') fejl.push(`${str} ${m.text()}`); });
  const ft = (kode, a) => p.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const fvent = (kode, a, ms = 600000) => p.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 200 });
  const fase = (f) => p.waitForFunction((f) => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === f, f, { timeout: 600000 });
  const billede = async (navn) => { await p.waitForTimeout(600); await p.screenshot({ path: `${UD}/titan-${navn}-${B}x${H}.png` }); };
  await p.goto(`${ADRESSE}?test&forloeb=staa-paa-maanerne#solsystem`);
  await p.waitForFunction(() => document.querySelector('#solsystem.i-forløb > .forløb-linje'), null, { timeout: 60000 });
  await fvent((t) => t?.vist?.());
  await p.click('#solsystem .fl-prik[data-nr="4"]');
  await fvent((t) => { t.hop(); return t.trin() === 'disen' && t.måne() === 'titan' && t.tilstand() === 'kredsløb' && t.klar(); });
  await p.waitForTimeout(1500);
  await billede('5-gaet');
  await p.click('#solsystem .fl-gæt >> nth=2');
  await ft((t) => t.visMigNu());
  await fvent((t) => t.scenen().flyver);
  await fvent((t) => (t.land()?.kamH ?? 1e9) < 90);
  await billede('5-fald');
  await ft((t) => t.hop());
  await fvent((t) => t.stillet());
  await fase('så');
  await billede('5-saa');
  await p.click('#solsystem .fl-næste');
  await fvent((t) => { t.hop(); return t.trin() === 'isklump' && t.sted() === 'strand' && t.stillet(); });
  await p.waitForTimeout(1000);
  await billede('6-gaet');
  await p.click('#solsystem .fl-gæt >> nth=2');
  await ft((t) => t.visMigNu());
  await fvent((t) => t.isklump()?.fase === 'synker');
  await p.waitForTimeout(1200);
  await billede('6-lupe');
  await fase('så');
  await billede('6-saa');
  await p.click('#solsystem .fl-næste');
  await p.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'slut', null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  await billede('slut');
  // Laboratoriet: ud af turen ("Udforsk selv" eller vejen på kortet), og regnen slået til ved kanten
  await p.goto(`${ADRESSE}?test#solsystem`);
  await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
  await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
  await fvent((t) => t?.vist?.());
  await ft((t) => t.rejsTil('titan'));
  await fvent((t) => { t.hop(); return t.måne() === 'titan' && t.tilstand() === 'kredsløb' && t.klar(); });
  await ft((t) => t.land1());
  await fvent((t) => { t.hop(); return t.stillet(); });
  // (kontakten i Indstillinger, så den også ses slået til; ellers testadgangen)
  const regnKnap = p.getByText('Regn (sjælden)', { exact: true });
  if (await regnKnap.isVisible().catch(() => false)) await regnKnap.click(); else await ft((t) => t.regn(true));
  await p.waitForTimeout(2500);
  await billede('lab-regn');
  console.log(str, 'ok');
  await ctx.close();
}
console.log(fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen');
await b.close();
