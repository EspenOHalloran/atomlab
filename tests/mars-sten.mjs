// Stenene fra Blender ved Jezero i Stå på Mars (24. december 2026, billeder/solsystem/lav_sten.py, js/maaner/blokke.js): De er
// hentet og bruges, når man lander, man kan skifte til formlens og tilbage på de samme pladser, de slippes, når man letter,
// nødløsningen, når filen mangler, og at tabletten ikke henter dem. Tre sider på samme tid.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import { readFileSync, statSync } from 'node:fs';
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const mappe = new URL('../billeder/solsystem/landskab/', import.meta.url);
const data = JSON.parse(readFileSync(new URL('jezero-sten.json', mappe)));
const kB = ['jezero-sten.json', 'jezero-sten.webp'].reduce((t, n) => t + statSync(new URL(n, mappe)).size, 0) / 1024;
tjek('seks sten med fire niveauer, det groveste højst 100 trekanter, og filerne fylder højst 0,6 MB', data.sten.length === 6 && data.sten.every((n) => n.length === 4 && n[0].n[1] <= 100) && kB < 615, `${data.sten.length} sten, ${kB.toFixed(0)} KB`);

const b = await chromium.launch({ args: ARGS });
// (tabletten med fuld grafik i et lille vindue: Testenes hurtige udgave har altid sten i 3D)
const bT = await chromium.launch({ args: ARGS, fuldGrafik: true });
// Land ved randen af Jezero (intet foto dér). mangler: filen med formerne kan ikke hentes
async function land({ mangler = false, tablet = false } = {}) {
  const s = await (await (tablet ? bT : b).newContext(tablet ? { viewport: { width: 320, height: 240 }, hasTouch: true, isMobile: true } : { viewport: { width: 900, height: 600 } })).newPage();
  const sider = { s, hentet: [] };
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' && !(mangler && /Failed to load|404|ERR_FAILED/.test(m.text()))) fejl.push('error: ' + m.text()); });
  s.on('request', (r) => { if (/jezero-sten/.test(r.url())) sider.hentet.push(r.url()); });
  if (mangler) await s.route('**/jezero-sten.json', (r) => r.abort());
  await s.goto(`${ADRESSE}/?test#solsystem`);
  await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  await s.evaluate(() => document.querySelector('#solsystem .kosmos-valg[data-id="mars"]').click());
  await s.waitForFunction(() => atomlabTest.solsystem.valgt() === 'mars' && atomlabTest.solsystem.fænomen()?.billeder?.().hentet.kort, null, { timeout: 60000 });
  await s.evaluate(() => atomlabTest.solsystem.fænomen().ståPå('randen'));
  await s.waitForTimeout(300);
  await s.evaluate(() => atomlabTest.solsystem.fænomen().hop());
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 90000, polling: 100 });
  await s.evaluate(() => atomlabTest.solsystem.fænomen().hop());
  await s.waitForFunction(() => { const x = atomlabTest.solsystem.fænomen().stå(); return !x.lander && x.blokke.regnet !== false; }, null, { timeout: 90000, polling: 100 });
  sider.blokke = () => s.evaluate(() => atomlabTest.solsystem.fænomen().stå().blokke);
  return sider;
}
const [pc, uden, tablet] = await Promise.all([land(), land({ mangler: true }), land({ tablet: true })]);

const t1 = await pc.blokke();
tjek('Jezero: stenene fra Blender er hentet og bruges, og deres skygger er regnet', t1.blender === true && t1.antal > 80 && t1.regnet && pc.hentet.length === 2, JSON.stringify({ ...t1, hentet: pc.hentet }));
const skift = (sten) => pc.s.evaluate((sten) => { atomlabTest.solsystem.fænomen().stenTest({ sten }); return atomlabTest.solsystem.fænomen().stå().blokke; }, sten);
const formlen = await skift(false), igen = await skift(true);
tjek('formlens sten og Blenders ligger de samme steder (samme antal og afstand), og man kan skifte frem og tilbage', formlen.blender === false && igen.blender === true && formlen.antal === t1.antal && formlen.tættest === t1.tættest && igen.trekanter === t1.trekanter, JSON.stringify({ formlen: formlen.trekanter, blender: igen.trekanter }));
const t2 = await uden.blokke();
tjek('nødløsningen: Kan formerne ikke hentes, lander man alligevel, med formlens sten', t2.blender === false && t2.antal === t1.antal && t2.regnet, JSON.stringify(t2));
const t4 = await tablet.blokke();
tjek('tabletten: ingen sten i 3D, og filerne hentes ikke', t4.antal === 0 && tablet.hentet.length === 0, JSON.stringify({ ...t4, hentet: tablet.hentet }));
// Letter: billedet slippes, og ved næste landing bruges stenene igen
await pc.s.evaluate(() => atomlabTest.solsystem.fænomen().tilbageOp());
await pc.s.evaluate(() => atomlabTest.solsystem.fænomen().hop());
await pc.s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 100 });
await pc.s.evaluate(() => atomlabTest.solsystem.fænomen().ståPå('landing'));
await pc.s.waitForTimeout(300);
await pc.s.evaluate(() => atomlabTest.solsystem.fænomen().hop());
await pc.s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 90000, polling: 100 });
const t3 = await pc.blokke();
tjek('efter en tur op i kredsløb: stenene fra Blender er der igen ved landingsstedet, og billedet er hentet igen', t3.blender === true && t3.antal > 80 && pc.hentet.length >= 3, JSON.stringify({ ...t3, hentet: pc.hentet.length }));
tjek('ingen fejl i konsollen', fejl.length === 0, fejl.slice(0, 3).join(' | '));
await Promise.all([b.close(), bT.close()]);
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig ? 1 : 0);
