// Skærmbilleder af Strøm og magneter: turens trin og laboratoriet (fuld grafik).
// Brug: node tests/vaerktoejer/strom.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/strom)
// BORD=blender viser bordet fra Blender (?bord=blender), og filerne ender på -blender
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('strom');
const BORD = process.env.BORD;
const STØRRELSER = { pc: [1440, 900, false], tablet: [1024, 768, true], 'tablet-hoej': [768, 1024, true], telefon: [844, 390, true], 'telefon-hoej': [390, 844, true] };
// trin: nummeret i turen. gør(l) stiller scenen op (l er atomlabTest.strom), og så spoles der s sekunder
const SCENER = {
  start: { trin: 1, gør: () => {}, s: 1 },
  sving: { trin: 1, gør: (l) => l.tænd(true), s: 1.05, vent: 0 },
  taendt: { trin: 1, gør: (l) => l.tænd(true), s: 6 },
  vend: { trin: 2, gør: () => {}, s: 1 },
  vender: { trin: 2, gør: (l) => l.vendBatteri(), s: 0.45, vent: 0 },
  vendt: { trin: 2, gør: (l) => l.vendBatteri(), s: 6 },
  fri: { trin: 3, gør: () => {}, s: 4 },
  halv: { trin: 3, gør: (l) => { l.spol(4); for (let i = 0; i < 7; i++) { l.flytTil(-Math.PI / 2 + i * 0.5); l.spol(0.3); } }, s: 0.4, vent: 0 },
  blomst: { trin: 3, gør: (l) => { l.spol(4); for (let i = 0; i < 14; i++) { l.flytTil(-Math.PI / 2 + i * 0.5); l.spol(0.2); } }, s: 1.0, vent: 0 },
  ringe: { trin: 3, gør: (l) => { l.spol(4); for (let i = 0; i < 14; i++) { l.flytTil(-Math.PI / 2 + i * 0.5); l.spol(0.2); } }, s: 5 },
  // Kortet "Det så du" efter en hel tur
  slut: { trin: 3, gør: (l) => { l.spol(4); for (let i = 0; i < 14; i++) { l.flytTil(-Math.PI / 2 + i * 0.5); l.spol(0.2); } l.spol(6); setTimeout(() => document.querySelector('#strom .fl-næste').click(), 2500); }, s: 1, vent: 4500 },
  spole: { trin: 4, gør: () => {}, s: 3 },
  ind: { trin: 4, gør: (l) => { l.spol(3); l.hold(5.2); l.spol(0.5); for (let x = 5.2; x > 2.4; x -= 1.1) { l.hold(x); l.spol(0.05); } }, s: 0.05, vent: -1 },
  ud: { trin: 4, gør: (l) => { l.spol(3); l.hold(0.4); l.spol(0.5); for (let x = 0.4; x < 3.4; x += 1.1) { l.hold(x); l.spol(0.05); } }, s: 0.05, vent: -1 },
  spolesaa: { trin: 4, gør: (l) => { l.spol(3); l.hold(5); l.spol(0.3); l.hold(1); l.spol(0.3); l.hold(4.5); l.spol(0.3); l.slipMagnet(); }, s: 3 },
  moelle: { trin: 5, gør: () => {}, s: 3 },
  stryger: { trin: 5, gør: (l) => { l.spol(3); for (let i = 0; i < 24; i++) { l.stryg(-0.6 + i * 0.36); l.spol(0.05); } }, s: 0.05, vent: -1 },
  vinden: { trin: 5, gør: (l) => { l.spol(3); for (let i = 0; i < 40; i++) { l.stryg(-0.6 + i * 0.36); l.spol(0.05); } l.slipVinger(); }, s: 6, vent: -1 },
  lab: { gør: (l) => l.tænd(true), s: 5 },
  felt: { gør: (l) => { l.tænd(true); l.visFelt(true); }, s: 5 },
  tæt: { gør: (l) => { l.tænd(true); l.ampere(5); l.højde(1); }, s: 5 },
  tvaers: { gør: (l) => { l.tænd(true); l.drejLedning(); }, s: 7 },
  elmagnet: { gør: (l) => l.vælg('elmagnet'), s: 3 },
  spring: { gør: (l) => { l.vælg('elmagnet'); l.spol(2); l.sætRinge(40); l.ampere(4); l.tænd(true); }, s: 1.1, vent: -1 },
  clips: { gør: (l) => { l.vælg('elmagnet'); l.spol(2); l.sætRinge(40); l.ampere(4); l.tænd(true); }, s: 6 },
  faa: { gør: (l) => { l.vælg('elmagnet'); l.spol(2); l.tænd(true); }, s: 5 },
  udfclips: { gør: (l) => { l.startUdf('clips'); l.spol(1); l.tænd(true); }, s: 4 },
  udfnord: { gør: (l) => l.startUdf('nord'), s: 5 },
  udfkort: { gør: (l) => { l.startUdf('clips'); l.sætRinge(40); l.ampere(3); l.tænd(true); }, s: 6 },
  labspole: { gør: (l) => l.vælg('spole'), s: 3 },
  labtraek: { gør: (l) => { l.vælg('spole'); l.visFelt(true); l.spol(3); l.hold(5.2); l.spol(0.5); for (let x = 5.2; x > 2.4; x -= 1.1) { l.hold(x); l.spol(0.05); } }, s: 0.05, vent: -1 },
  labmoelle: { gør: (l) => l.vælg('moelle'), s: 3 },
  labvind: { gør: (l) => { l.vælg('moelle'); l.spol(3); l.blæs(true); }, s: 6 },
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
  await p.goto(`${ADRESSE}/?test&scene=${navn}${BORD ? `&bord=${BORD}` : ''}#strom`);
  await p.waitForFunction(() => globalThis.atomlabTest?.strom?.synlig?.(), null, { timeout: 30000, polling: 100 });
  if (BORD) await p.waitForFunction(() => atomlabTest.strom.blender(), null, { timeout: 30000, polling: 100 });
  if (s.trin) {
    // Er turen taget før, er prikkerne knapper, så man kan gå direkte til et trin
    await p.evaluate(async (n) => {
      (await import('/js/fremgang.js')).markérForløb('naalen', 'taget');
      atomlabTest.strom.startTur();
      if (n > 1) document.querySelectorAll('#strom .fl-prik')[n - 1].click();
    }, s.trin);
  }
  await p.waitForTimeout(1000);
  await p.evaluate(async ([gør, sek, frys]) => {
    const { verden } = await import('/js/scene3d.js');
    (0, eval)(gør)(atomlabTest.strom);
    atomlabTest.strom.spol(sek);
    if (frys) verden.opdateringer.clear(); // (vent: -1: scenen står stille, så man ser lampen midt i et træk)
  }, [s.gør.toString(), s.s, s.vent === -1]);
  await p.waitForTimeout(s.vent === -1 ? 700 : s.vent ?? 1800);
  await p.screenshot({ path: `${UD}/${størrelse}-${navn}${BORD ? `-${BORD}` : ''}.png` });
  console.log(`${UD}/${størrelse}-${navn}${BORD ? `-${BORD}` : ''}.png`, JSON.stringify(await p.evaluate(() => ({ ...atomlabTest.strom.tilstand(), trin: atomlabTest.strom.trin() }))));
}
await b.close();
