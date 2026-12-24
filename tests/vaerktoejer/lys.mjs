// Skærmbilleder af Lys og farver: turens trin og laboratoriet (fuld grafik).
// GAMMEL=1: det gamle bord (?lysbord=gammel).
// Brug: node tests/vaerktoejer/lys.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/lys)
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('lys');
const STØRRELSER = { pc: [1440, 900, false], tablet: [1024, 768, true], 'tablet-hoej': [768, 1024, true], telefon: [844, 390, true], 'telefon-hoej': [390, 844, true] };
// trin: nummeret i turen. gør(l) stiller scenen op (l er atomlabTest.lys), og så spoles der s sekunder
const SCENER = {
  salte: { trin: 1, gør: (l) => l.vælgSalt('lithium'), s: 3 },
  lampe: { trin: 2, gør: () => {}, s: 4 },
  streg: { trin: 2, gør: (l) => l.vælgKilde('flamme'), s: 5 },
  koder: { trin: 3, gør: (l) => { l.vælgSalt('lithium'); l.spol(5); l.vælgKilde('roer'); }, s: 5 },
  sol: { trin: 4, gør: (l) => l.lægKode('hydrogen'), s: 6 },
  lup: { trin: 4, gør: (l) => { l.lægKode('hydrogen'); l.spol(5); l.lægKode('natrium'); }, s: 1 },
  glimt: { trin: 4, gør: () => {}, s: 0.4 },
  strontium: { gør: (l) => { l.vælgSalt('barium'); l.spol(5); l.vælgSalt('strontium'); l.spol(2.6); }, s: 0.1 },
  kobber: { gør: (l) => l.vælgSalt('kobber'), s: 6 },
  neon: { gør: (l) => l.vælgKilde('neon'), s: 5 },
  mørk: { gør: (l) => { l.vælgSalt('natrium'); l.spol(4); l.bagFlammen(); }, s: 7 },
  solen: { gør: (l) => l.vælgKilde('solen'), s: 6 },
  'sol-saml': { gør: (l) => { l.vælgKilde('roer'); l.spol(5); l.sammenlign(true); l.vælgKilde('solen'); }, s: 6 },
  saml: { gør: (l) => { l.vælgSalt('natrium'); l.spol(5); l.sammenlign(true); l.vælgKilde('helium'); }, s: 5 },
  // Udfordringerne: undervejs, med beviset og med kortet
  'udf-start': { gør: (l) => l.startUdf('blanding'), s: 4 },
  'udf-blandet': { gør: (l) => { l.vælgSalt('lithium'); l.spol(5); l.startUdf('blanding'); l.vælgSalt('blandet'); }, s: 5 },
  'udf-nej': { gør: (l) => { l.startUdf('lilla'); l.vælgSalt('lilla'); l.spol(5); l.svarUdf(0); }, s: 0.1 },
  'udf-lilla': { gør: (l) => { l.startUdf('lilla'); l.vælgSalt('lilla'); l.spol(5); l.svarUdf(2); }, s: 0.9 },
  'udf-sol': { gør: (l) => { l.vælgSalt('natrium'); l.spol(5); l.startUdf('sollys'); l.vælgKilde('solen'); l.spol(6); l.svarUdf(1); }, s: 0.9 },
  'udf-kort': { gør: (l) => { l.startUdf('blanding'); l.svarUdf(0); }, s: 11 },
  // "Elektronens trin": før dykket, midt i et fald, glimtet på vej, og med kortet
  'trin-vælg': { gør: (l) => l.startTrin(), s: 4 },
  'trin-dyk': { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(2); l.spol(1.1); }, s: 0.9, vent: 0 },
  'trin-violet': { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(0); l.spol(1.2); }, s: 4.2, vent: 1500 },
  'trin-op': { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(2); l.spol(1.2); }, s: 4.6 },
  'trin-glimt': { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(3); }, s: 6.65, vent: 0 },
  'trin-rød': { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(3); }, s: 7.5, vent: 0 },
  'trin-kort': { gør: (l) => { l.startTrin(); l.spol(4); for (const i of [3, 2, 1, 0]) { l.vælgFald(i); l.spol(7); } }, s: 0.1 },
  taetkilde: { gør: (l) => { l.vælgSalt('natrium'); l.spol(5); l.vælgKilde('lampe'); }, s: 5, kamera: [[-8.6, 4.6, 7.6], [-4.6, 0.9, 0.6]] },
  taetflamme: { gør: (l) => { l.vælgSalt('lithium'); l.vælgKilde('flamme'); }, s: 6, kamera: [[-7.6, 3.6, 4.4], [-3.4, 1.2, -0.4]] },
  taetprisme: { gør: (l) => l.vælgKilde('lampe'), s: 5, kamera: [[-2.6, 3.4, 5.2], [0.3, 1.2, -0.8]] },
  lab: { gør: (l) => { for (const x of ['natrium', 'lithium', 'kalium']) { l.vælgSalt(x); l.spol(5); } l.vælgKilde('lampe'); }, s: 5 },
};
const [størrelse = 'pc', ...navne] = process.argv.slice(2);
const [w, h, touch] = STØRRELSER[størrelse];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('pageerror:', e.message));
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
for (const navn of navne.length ? navne : Object.keys(SCENER)) {
  const s = SCENER[navn];
  await p.goto(`${ADRESSE}/?test${process.env.GAMMEL ? '&lysbord=gammel' : ''}&scene=${navn}#lys`);
  await p.waitForFunction(() => globalThis.atomlabTest?.lys?.synlig?.(), null, { timeout: 30000, polling: 100 });
  if (s.trin) {
    // Er turen taget før, er prikkerne knapper, så man kan gå direkte til et trin
    await p.evaluate(async (n) => {
      (await import('/js/fremgang.js')).markérForløb('stregkode', 'taget');
      atomlabTest.lys.startTur();
      if (n > 1) document.querySelectorAll('#lys .fl-prik')[n - 1].click();
    }, s.trin);
  }
  await p.waitForTimeout(1000);
  await p.evaluate(([gør, sek]) => { (0, eval)(gør)(atomlabTest.lys); atomlabTest.lys.spol(sek); }, [s.gør.toString(), s.s]);
  // kamera: [plads, mål] i bordets egne koordinater, tæt på (uden skilte og paneler)
  if (s.kamera) {
    await p.addStyleTag({ content: '#lys * { visibility: hidden !important; }' });
    await p.evaluate(async (k) => {
      const { verden } = await import('/js/scene3d.js');
      verden.renderer.setAnimationLoop(null);
      verden.kamera.clearViewOffset();
      verden.kamera.position.set(...k[0]);
      verden.kamera.lookAt(...k[1]);
      verden.kamera.updateMatrixWorld();
      verden.komponist.render(0);
      setInterval(() => verden.komponist.render(0), 400);
    }, s.kamera);
  }
  await p.waitForTimeout(s.vent ?? 1800);
  await p.screenshot({ path: `${UD}/${størrelse}-${navn}${process.env.GAMMEL ? '-gammel' : ''}.png` });
  console.log(`${UD}/${størrelse}-${navn}.png`, JSON.stringify(await p.evaluate(() => ({ ...atomlabTest.lys.bord(), flamme: undefined, blender: atomlabTest.lys.blender()?.på ?? false, trin: atomlabTest.lys.trin(), koder: atomlabTest.lys.koder() }))));
}
await b.close();
