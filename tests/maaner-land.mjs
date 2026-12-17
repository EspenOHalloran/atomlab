// Landeknappen og stien på månerne (Småting, brugerens fund 15. december 2026, go 16. december 2026):
// 1. Ved Europa, Enceladus og Titan i Solsystemet står "🧍 Stå på …" som den vigtige knap i bjælken ved "▶ Start flyby",
//    også med højre panel foldet (før stod landingen kun i panelet). Den er mindst 44 px, støder ikke ind i flyby-knappen,
//    tidsknappen eller fortælleren, og den er væk under flybyen og ved steder uden landing. Mars' "🧍 Stå på Mars" ved
//    Gale er den samme slags knap.
// 2. I "Stå på månerne" følger stien månen: "Solsystemet › Jupiter › Stå på Europa" og "… › Saturn › Stå på Titan" (før
//    stod der altid Saturn), stien skifter med månen, og et tryk på planeten fører til planeten.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';

const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const fejl = [];

async function nySide(width, height) {
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: 1 });
  const s = await ctx.newPage();
  s.on('pageerror', (e) => fejl.push(`${width}×${height} pageerror: ${e.message}`));
  s.on('console', (m) => { if (m.type() === 'error') fejl.push(`${width}×${height} ${m.text()}`); });
  await s.goto(`${ADRESSE}/?test#menu`);
  await s.evaluate(async () => {
    const { FORLØB } = await import('/js/data/forloeb/liste.js');
    const forløb = {};
    for (const f of FORLØB) forløb[f.id] = { sprunget: 1 };
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [], forløb }));
  });
  await s.reload();
  return s;
}
// Til en klode og et sted, med højre panel foldet sammen
async function til(s, klode, sted) {
  await s.evaluate((k) => { location.hash = `#solsystem:${k}`; }, klode);
  await s.waitForFunction((k) => window.atomlabTest?.solsystem?.valgt?.() === k, klode, { timeout: 60000 });
  await s.evaluate(() => { const p = window.atomlabTest.paneler; if (p.valg('solsystem')?.højre) p.skiftPanel('solsystem', 'højre'); });
  if (sted) await s.evaluate((id) => window.atomlabTest.solsystem.gåTil(id), sted);
}
const sti = (s) => s.evaluate(() => document.querySelector('#solsystem .topbjælke .sti-vej')?.textContent ?? '');
const ventSti = (s, tekst, ms = 30000) => s.waitForFunction((t) => document.querySelector('#solsystem .topbjælke .sti-vej')?.textContent === t, tekst, { timeout: ms, polling: 200 }).then(() => true, () => false);
const vigtig = (s) => s.evaluate(() => {
  const k = document.querySelector('#solsystemBjælke .bjælke-vigtig');
  return k ? { tekst: k.textContent.trim(), måne: k.dataset.maane ?? null } : null;
});
const ventVigtig = (s, tekst, ms = 30000) => s.waitForFunction((t) => document.querySelector('#solsystemBjælke .bjælke-vigtig')?.textContent.trim() === t, tekst, { timeout: ms, polling: 200 }).then(() => true, () => false);
// Pladsen: knappen, flyby-knappen, tidsknappen og fortælleren må ikke overlappe, og knappen står inden for scenen
const plads = (s) => s.evaluate(() => {
  const r = (el) => el && el.offsetWidth ? el.getBoundingClientRect() : null;
  const land = r(document.querySelector('#solsystemBjælke .bjælke-vigtig'));
  const fly = r(document.querySelector('#solsystemBjælke .bjælke-tur'));
  const tid = r(document.querySelector('#solsystem .tidsknap'));
  const fort = r([...document.querySelectorAll('#solsystemVindue .undertekst')].find((x) => x.offsetWidth));
  const vindue = document.getElementById('solsystemVindue').getBoundingClientRect();
  const over = (a, c) => Boolean(a && c && a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1);
  return {
    høj: land ? Math.round(land.height) : 0,
    inde: Boolean(land && land.left >= vindue.left && land.right <= vindue.right && land.top >= vindue.top && land.bottom <= vindue.bottom),
    stød: [['flyby', over(land, fly)], ['tid', over(land, tid)], ['fortæller', over(land, fort)]].filter(([, x]) => x).map(([n]) => n),
  };
});

// ---------- Telefon på langs (844×390, under 500 px høj): Europa ----------
let s = await nySide(844, 390);
await til(s, 'jupiter');
await s.waitForTimeout(500);
tjek('ved hele Jupiter: ingen landeknap', !(await vigtig(s)));
await s.evaluate(() => window.atomlabTest.solsystem.gåTil('europa'));
const kom = await ventVigtig(s, '🧍 Stå på Europa');
const pl = await plads(s);
tjek('844×390, Europa med panelet foldet: "🧍 Stå på Europa" er den vigtige knap i bjælken (data-maane="europa"), mindst 44 px',
  kom && (await vigtig(s))?.måne === 'europa' && pl.høj >= 44, JSON.stringify([await vigtig(s), pl]));
tjek('844×390: knappen står i scenen og støder ikke ind i flyby-knappen, tidsknappen eller fortælleren', pl.inde && !pl.stød.length, JSON.stringify(pl));
await s.evaluate(() => window.atomlabTest.solsystem.gåTil('io'));
await s.waitForFunction(() => !document.querySelector('#solsystemBjælke .bjælke-vigtig'), null, { timeout: 10000 }).catch(() => {});
tjek('ved Io (ingen landing): ingen landeknap', !(await vigtig(s)));
// Under flybyen: ingen landeknap ("Næste" er den vigtige)
await s.evaluate(() => window.atomlabTest.solsystem.gåTil('europa'));
await ventVigtig(s, '🧍 Stå på Europa');
await s.waitForFunction(() => window.atomlabTest.solsystem.knapper().includes('▶ Start flyby'), null, { timeout: 30000, polling: 200 }).catch(() => {});
await s.click('#solsystemBjælke .bjælke-tur');
await s.waitForFunction(() => window.atomlabTest.solsystem.trin(), null, { timeout: 10000 }).catch(() => {});
// (flybyens 5 stop: tre gange "Næste", så turen stadig kører)
const set = [];
for (let i = 0; i < 4; i++) {
  await s.waitForTimeout(400);
  set.push([await s.evaluate(() => window.atomlabTest.solsystem.trin()?.nr ?? null), await vigtig(s)]);
  if (i < 3) await s.evaluate(() => window.atomlabTest.solsystem.trykPå('Næste'));
}
tjek('under flybyen: ingen landeknap', set.every(([nr, v]) => nr !== null && !v), JSON.stringify(set));
await s.evaluate(() => document.querySelector('#solsystemBjælke button[aria-label="Stop flyby"]')?.click());
// Knappen fører til Stå på månerne på Europa, og stien følger månen
await s.evaluate(() => window.atomlabTest.solsystem.gåTil('europa'));
await ventVigtig(s, '🧍 Stå på Europa');
await s.click('#solsystemBjælke .bjælke-vigtig');
await s.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'staamaaner', null, { timeout: 30000 });
const påEuropa = await s.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.måne?.() === 'europa', null, { timeout: 30000 }).then(() => true, () => false);
const europaSti = await ventSti(s, 'Solsystemet › Jupiter › Stå på Europa');
tjek('knappen fører til Stå på månerne på Europa, og stien siger "Solsystemet › Jupiter › Stå på Europa" (ikke Saturn)', påEuropa && europaSti, await sti(s));
// Træet til venstre følger også månen (Måner · Europas skygger, 17. december 2026): Jupiter åben, og Stå på månerne valgt under Forsøg
const træ = (s) => s.evaluate(() => ({ klode: document.querySelector('#solsystem .sol-klode.valgt')?.textContent.trim() ?? '', valgt: document.querySelector('#solsystemTræ .valgt')?.textContent.trim() ?? '', europa: [...document.querySelectorAll('#solsystemTræ .sol-sted')].some((b) => b.textContent.trim() === 'Europa') }));
const træE = await træ(s);
tjek('træet på Europa: Jupiter er åben, Europa står i træet, og "Stå på månerne" er valgt', træE.klode.endsWith('Jupiter') && træE.europa && træE.valgt.includes('Stå på månerne'), JSON.stringify(træE));
// Skift måne: stien skifter med
await s.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.klar?.(), null, { timeout: 120000, polling: 200 }).catch(() => {});
await s.evaluate(() => window.atomlabTest.solsystem.fænomen().rejsTil('enceladus'));
tjek('skift til Enceladus: stien siger "Solsystemet › Saturn › Stå på Enceladus"', await ventSti(s, 'Solsystemet › Saturn › Stå på Enceladus', 60000), await sti(s));
const træS = await træ(s);
tjek('træet på Enceladus: Saturn er åben', træS.klode.endsWith('Saturn') && træS.valgt.includes('Stå på månerne'), JSON.stringify(træS));
// Et tryk på planeten i stien fører til planeten
await s.click('#solsystem .topbjælke .sti-mellem');
tjek('et tryk på "Saturn" i stien fører til Saturn', await s.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'saturn', null, { timeout: 30000 }).then(() => true, () => false)
  && await ventSti(s, 'Solsystemet › Saturn'), await sti(s));
await s.context().close();

// ---------- Tablet på højkant (768×1024): Titan ----------
s = await nySide(768, 1024);
await til(s, 'saturn', 'titan');
const titan = await ventVigtig(s, '🧍 Stå på Titan');
const plT = await plads(s);
tjek('768×1024, Titan: "🧍 Stå på Titan" (data-maane="titan") i scenen, uden at støde ind i noget', titan && (await vigtig(s))?.måne === 'titan' && plT.inde && !plT.stød.length && plT.høj >= 44, JSON.stringify([await vigtig(s), plT]));
await s.click('#solsystemBjælke .bjælke-vigtig');
await s.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'staamaaner', null, { timeout: 30000 });
tjek('Titan: stien siger "Solsystemet › Saturn › Stå på Titan"', await ventSti(s, 'Solsystemet › Saturn › Stå på Titan') && (await s.evaluate(() => window.atomlabTest.solsystem.fænomen().måne())) === 'titan', await sti(s));
await s.context().close();

// ---------- Telefon på højkant (375×667) og pc (1920×1080): Enceladus og Mars ----------
s = await nySide(375, 667);
await til(s, 'saturn', 'enceladus');
const enc = await ventVigtig(s, '🧍 Stå på Enceladus');
const plE = await plads(s);
tjek('375×667, Enceladus: "🧍 Stå på Enceladus" i scenen, uden at støde ind i noget', enc && plE.inde && !plE.stød.length && plE.høj >= 44, JSON.stringify(plE));
await s.context().close();

s = await nySide(1920, 1080);
await til(s, 'mars', 'gale');
const mars = await ventVigtig(s, '🧍 Stå på Mars', 60000);
tjek('1920×1080, Mars ved Gale: "🧍 Stå på Mars" er den samme vigtige knap, og stien er som før ("Solsystemet › Mars › …")', mars && /^Solsystemet › Mars › \S/.test(await sti(s)) && !(await sti(s)).includes('Stå på'), await sti(s));
await s.context().close();

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
