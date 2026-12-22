// Lampen ved glimtene (3D-reviewets nr. 6): billeder med og uden lampen i Reaktoren (del 1 og 2), Stjerneovnen og Værkstedet,
// lige når glimtet er kraftigst, og hvor mange nye shadere det første glimt laver (skal være 0).
// Brug: node tests/vaerktoejer/glimt-billeder.mjs [pc|tablet]   (billederne lægges i tests/billeder/glimt)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('glimt');
const enhed = process.argv[2] ?? 'pc';
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const touch = enhed === 'tablet';
const scener = {
  spaltning: { hash: 'reaktor', gør: () => { const r = atomlabTest.reaktor; for (let i = 0; i < 12 && r.visning; i++) { document.getElementById('reaktorSkyd').click(); for (let j = 0; j < 200 && !(r.lampe().styrke > 30 && document.getElementById('reaktorForklaringTitel').textContent.includes('→ ')); j++) r.spol(0.05); if (/ n$/.test(document.getElementById('reaktorForklaringTitel').textContent)) break; r.spol(4); } } },
  kæde: { hash: 'reaktor', før: () => { atomlabTest.reaktor.tilstand('kæde'); atomlabTest.reaktor.start(); atomlabTest.reaktor.spol(6); }, gør: () => { for (let j = 0; j < 300; j++) { atomlabTest.reaktor.spol(0.05); if (atomlabTest.reaktor.lampe().styrke > 12) break; } } },
  fusion: { hash: 'fusion', før: () => atomlabTest.fusion.tilføj('p', 60), gør: () => { const f = atomlabTest.fusion; f.temperatur(15); for (let i = 0; i < 4000; i++) { f.spolAlt(0.05); if (f.lampe().styrke > 90 && !f.øjeblik()) break; } } },
  vaerksted: { hash: 'vaerksted', før: () => {}, gør: async () => { const v = await import('/js/vaerksted.js'); v.åbnGrundstof(26); document.body.offsetWidth; for (const [id, n] of [['p', 26], ['n', 30], ['e', 26]]) for (let i = 0; i < n; i++) dispatchEvent(new KeyboardEvent('keydown', { key: id, bubbles: true })); const { verden } = await import('/js/scene3d.js'); atomlabTest.vaerksted.spol(0.12); for (const f of verden.opdateringer) f(0.05, 0); } },
};
await Promise.all(Object.entries(scener).map(async ([navn, s]) => {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 700 }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => localStorage.setItem('atomlabGuide', JSON.stringify({ fusion: 1, 'fusion-rejse': 1, 'reaktor-kerne': 1, 'reaktor-kæde': 1 })));
  await ctx.addInitScript(() => localStorage.setItem('atomlabForloeb', JSON.stringify({ 'foerste-atom': { set: 1 } })));
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  page.on('pageerror', (e) => console.log(`${navn} pageerror: ${e.message}`));
  await page.goto(`${ADRESSE}/?test#${s.hash}`);
  await page.waitForTimeout(5000);
  if (s.før) await page.evaluate(s.før);
  await page.waitForTimeout(1500);
  // Alt sker i ét kald, og billedet tegnes selv, så lampen ikke når at gå ud, før billedet er taget
  await page.evaluate(`globalThis.gør = ${s.gør.toString()}`);
  const svar = await page.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const antal = () => verden.renderer.info.programs.map((p) => p.id);
    const før = antal();
    await globalThis.gør();
    const lys = [];
    verden.scene.traverseVisible((o) => { if (o.isPointLight) lys.push(o); });
    verden.renderer.setAnimationLoop(null);
    const tegn = () => { verden.komponist.render(0); return verden.renderer.domElement.toDataURL('image/jpeg', 0.9); };
    const med = tegn();
    const nye = verden.renderer.info.programs.filter((p) => !før.includes(p.id)).map((p) => `${p.name} ${p.cacheKey.length}`);
    const efter = antal();
    const styrke = lys.map((l) => Math.round(l.intensity));
    for (const l of lys) l.intensity = 0;
    const uden = tegn();
    return { før: før.length, efter: efter.length, nye, styrke, med, uden };
  });
  const { writeFileSync } = await import('node:fs');
  for (const k of ['med', 'uden']) writeFileSync(`${UD}/${enhed}-${navn}-${k}.jpg`, Buffer.from(svar[k].split(',')[1], 'base64'));
  console.log(navn, `shadere før ${svar.før}, efter ${svar.efter}`, svar.nye.join(', '), 'lampe', JSON.stringify(svar.styrke));
  await ctx.close();
}));
await b.close();
