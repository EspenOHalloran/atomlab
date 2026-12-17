// Eftersynet af "Stå på månerne" (Måner L5): hele turen (gæt og Så i alle seks trin, "Det så du") og laboratoriet ved de
// tre måner i flere størrelser, med billeder og et tjek af det, stilguiden siger, og som kan måles (ikke en test):
//   A4: knapper i scenen og linjen under 44 px. B15: scenens højde, og om linjen ruller. B18: skilte og mærker uden for
//   scenen, oven i linjen eller oven i hinanden. A1: tekst i fortælleren under en tur.
// Kør: node tests/vaerktoejer/maane-eftersyn.mjs [bredde×højde …]   (standard: 844x390 1024x768 800x1280)
// Billederne lægges i tests/billeder/maaner/eftersyn/. FULD_GRAFIK=1 giver fuld grafik (langsomt).
import { mkdirSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('maaner') + '/eftersyn';
mkdirSync(UD, { recursive: true });
const STR = process.argv.slice(2).length ? process.argv.slice(2) : ['844x390', '1024x768', '800x1280'];
const b = await chromium.launch({ args: ARGS });
const fejl = [];

// Det, der kan måles i siden lige nu
function eftersyn() {
  const skærm = document.querySelector('#solsystem');
  const synlig = (e) => { if (!e || e.closest('[hidden]') || e.closest('.skjult')) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const rekt = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), u: Math.round(r.bottom) }; };
  const navn = (e) => (e.getAttribute('aria-label') || e.textContent || e.className || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const vindue = skærm.querySelector('.vindue');
  const sc = rekt(vindue);
  const linje = skærm.querySelector('.forløb-linje');
  const lr = linje && synlig(linje) ? rekt(linje) : null;
  const små = [...skærm.querySelectorAll('button, [role="button"], a.knap')].filter(synlig).filter((e) => !e.closest('.maaler')).map((e) => ({ e, r: rekt(e) }))
    .filter(({ r }) => r.h < 44 || r.b < 44).map(({ e, r }) => `${navn(e)} ${r.b}×${r.h}`);
  const skiltSel = '.fl-skilt, .maane-navn, .maane-mod, .maane-hoejde, .maane-ring, .maane-lupe, .maane-bane, .fl-mærke, .fl-færdig';
  const kort = window.atomlabTest?.solsystem?.fænomen?.()?.slutKort?.();
  const skilte = [...skærm.querySelectorAll(skiltSel)].filter(synlig).map((e) => ({ n: navn(e), r: rekt(e) }));
  const uden = skilte.filter(({ r }) => r.x < sc.x - 2 || r.y < sc.y - 2 || r.r > sc.r + 2 || r.u > sc.u + 2).map((s) => s.n);
  const iLinje = lr ? skilte.filter(({ r }) => r.x < lr.r && r.r > lr.x && r.y < lr.u && r.u > lr.y).map((s) => s.n) : [];
  const overlap = [];
  for (let i = 0; i < skilte.length; i++) for (let j = i + 1; j < skilte.length; j++) {
    const a = skilte[i].r, c = skilte[j].r;
    if (a.x < c.r && a.r > c.x && a.y < c.u && a.u > c.y) overlap.push(`${skilte[i].n} / ${skilte[j].n}`);
  }
  const fort = [...skærm.querySelectorAll('.fortaeller, .fortæller, .undertekst')].filter(synlig).map((e) => navn(e));
  return {
    scene: `${sc.b}×${sc.h}`, linje: lr ? `${lr.b}×${lr.h}${linje.scrollHeight > linje.clientHeight + 1 ? ' RULLER' : ''}` : '-',
    små, uden, iLinje, overlap, fort, kort: kort ? `side ${kort.side}, midt ${kort.midt}, inden ${kort.inden}, ruller ${kort.rulles}` : null, tekst: lr ? linje.innerText.replace(/\s+/g, ' ').slice(0, 260) : '',
  };
}
const vis = (navn, e) => {
  const linjer = [`${navn}: scene ${e.scene}, linje ${e.linje}`];
  if (e.små.length) linjer.push(`  under 44 px: ${e.små.join(' | ')}`);
  if (e.uden.length) linjer.push(`  skilte uden for scenen: ${e.uden.join(' | ')}`);
  if (e.iLinje.length) linjer.push(`  skilte oven i linjen: ${e.iLinje.join(' | ')}`);
  if (e.overlap.length) linjer.push(`  skilte oven i hinanden: ${e.overlap.join(' | ')}`);
  if (e.fort.length) linjer.push(`  fortælleren: ${e.fort.join(' | ')}`);
  if (e.kort) linjer.push(`  kortet: ${e.kort}`);
  if (e.tekst) linjer.push(`  » ${e.tekst}`);
  console.log(linjer.join('\n'));
};

for (const str of STR) {
  const [B, H] = str.split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: B, height: H }, hasTouch: B < 1100, isMobile: B < 1100 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fejl.push(`${str} pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') fejl.push(`${str} ${m.text()}`); });
  const ft = (kode, a) => p.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const fvent = (kode, a, ms = 300000) => p.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 200 });
  const fase = () => p.evaluate(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase ?? null);
  const billede = async (navn) => { await p.waitForTimeout(700); await p.screenshot({ path: `${UD}/${navn}-${B}x${H}.png` }); vis(`${str} ${navn}`, await p.evaluate(eftersyn)); };
  console.log(`\n===== ${str} =====`);
  await p.goto(`${ADRESSE}?test&forloeb=staa-paa-maanerne#solsystem`);
  await p.waitForFunction(() => document.querySelector('#solsystem.i-forløb > .forløb-linje'), null, { timeout: 60000 });
  await fvent((t) => t?.vist?.());
  for (let n = 1; n <= 6; n++) {
    await fvent((t) => { t.hop(); return t.klar() && !t.scenen().flyver && !t.scenen().rejse; });
    await p.waitForTimeout(2600);
    await billede(`${n}-gaet`);
    // det rigtige gæt er det sidste i trin 1-3, 5 og 6 og det andet i trin 4
    await p.click(`#solsystem .fl-gæt >> nth=${n === 4 ? 1 : 2}`);
    await p.waitForTimeout(500);
    await ft((t) => t.visMigNu());
    for (let i = 0; i < 300 && (await fase()) !== 'så'; i++) { await ft((t) => { t.hop(); if (!t.viser()) t.visMigNu(); }); await p.waitForTimeout(300); }
    await p.waitForTimeout(3000);
    await billede(`${n}-saa`);
    await p.click('#solsystem .fl-næste');
  }
  await p.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'slut', null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await billede('slut-1');
  const videre = await p.$('#solsystem .fk-næste');
  if (videre) { await videre.click(); await p.waitForTimeout(800); await billede('slut-2'); }
  // Laboratoriet: "Leg frit", og så de tre måner stående
  const leg = p.getByRole('button', { name: 'Leg frit' });
  if (await leg.isVisible().catch(() => false)) await leg.click();
  else await p.goto(`${ADRESSE}?test#solsystem`).then(() => p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner')));
  await fvent((t) => t?.vist?.());
  await p.waitForTimeout(3500);
  await billede(`lab-${await ft((t) => t.måne())}-${await ft((t) => t.tilstand())}`);
  for (const m of ['europa', 'enceladus', 'titan']) {
    if ((await ft((t) => t.måne())) !== m) {
      await ft((t, m) => t.rejsTil(m), m);
      await fvent((t, m) => { t.hop(); return t.måne() === m && t.tilstand() === 'kredsløb' && t.klar() && t.vist(); }, m);
      await p.waitForTimeout(1500);
      await billede(`lab-${m}-kredsloeb`);
    }
    if ((await ft((t) => t.tilstand())) === 'kredsløb') await ft((t) => t.land1());
    await fvent((t) => { t.hop(); return t.stillet(); });
    await p.waitForTimeout(3500);
    await billede(`lab-${m}-staar`);
  }
  await ctx.close();
}
console.log('\n' + (fejl.slice(0, 20).join('\n') || 'ingen fejl i konsollen'));
await b.close();
