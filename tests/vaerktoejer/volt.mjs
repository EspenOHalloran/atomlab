// Skærmbilleder af Volt og ampere: turens trin og laboratoriet (fuld grafik).
// Brug: node tests/vaerktoejer/volt.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/volt). BORD=gammel viser de simple former
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('volt');
const BORD = process.env.BORD;
const STØRRELSER = { pc: [1280, 800, false], tablet: [1340, 800, true], 'tablet-hoej': [800, 1340, true], telefon: [844, 390, true], 'telefon-hoej': [390, 844, true] };
// trin: nummeret i turen. gør(l) stiller scenen op (l er atomlabTest.volt), og så spoles der s sekunder
const fyld = (n) => `for (let i = 1; i < ${n}; i++) { l.lægI(); l.spol(1.6); }`;
const SCENER = {
  et: { trin: 1, gør: '', s: 2 },
  to: { trin: 1, gør: fyld(2), s: 2 },
  tre: { trin: 1, gør: fyld(3), s: 2 },
  fire: { trin: 1, gør: fyld(4), s: 1.2 },
  flyver: { trin: 1, gør: 'l.lægI();', s: 0.35, vent: 0 },
  gaet: { trin: 2, gør: '', s: 3 },
  tryk: { trin: 2, gør: 'l.spol(3); l.trykRing("efter");', s: 3 },
  // trin 3 og 4: l.spol(2) er tiden, til varmetråden står der. ind1 og ind2 er inde i ledningen
  bytter: { trin: 3, gør: '', s: 0.75, vent: 0 },
  ohm6: { trin: 3, gør: 'l.spol(2); l.udIgen();', s: 2 },
  dyk: { trin: 3, gør: 'l.spol(2); l.kigInd();', s: 0.7, vent: 0 },
  ind1: { trin: 3, gør: 'l.spol(2); l.kigInd();', s: 2.6, vent: 0 },
  ind2: { trin: 3, gør: 'l.spol(2); l.kigInd();', s: 5.6, vent: 0 },
  ohm12: { trin: 3, gør: 'l.spol(2); l.udIgen(); l.glidTil(12);', s: 5 },
  watt2: { trin: 4, gør: '', s: 2 },
  watt4: { trin: 4, gør: 'l.spol(1); l.antal(4);', s: 7 },
  // trin 5: l.spol(1) er tæppet. hjem0 før svaret, hjem1 midt i, hjem2 med alle 20 og damp, slut er kortet "Det så du"
  hjem0: { trin: 5, gør: 'l.spol(2);', s: 1 },
  hjem1: { trin: 5, gør: 'l.spol(1); l.tændElkedlen();', s: 2.6, vent: 0 },
  hjem2: { trin: 5, gør: 'l.spol(1); l.tændElkedlen();', s: 11, vent: 0 },
  slut: { trin: 5, gør: 'l.spol(1); l.tændElkedlen(); l.spol(12); setTimeout(() => l.forløb.tilSlutNu(), 300);', s: 1 },
  labtraad: { gør: 'l.antal(4); l.spol(3); l.vælgDel("tråd"); l.spol(2); l.glidTil(4);', s: 4 },
  lab: { gør: 'l.antal(3);', s: 5 },
  // kortslutningen: lige før tråden går over, glimtet, gnisterne, og advarslen med "Ny tråd"
  smelt1: { gør: 'l.antal(4); l.spol(3); l.vælgDel("tråd"); l.spol(2); l.glidTil(2.5); while (!l.tilstand().smelter) l.spol(0.05);', s: 0.7, vent: 0 },
  smelt2: { gør: 'l.antal(4); l.spol(3); l.vælgDel("tråd"); l.spol(2); l.glidTil(2.5); while (!l.tilstand().brudt) l.spol(0.05);', s: 0.05, vent: 0 },
  smelt3: { gør: 'l.antal(4); l.spol(3); l.vælgDel("tråd"); l.spol(2); l.glidTil(2.5); while (!l.tilstand().brudt) l.spol(0.05);', s: 0.35, vent: 0 },
  smelt4: { gør: 'l.antal(4); l.spol(3); l.vælgDel("tråd"); l.spol(2); l.glidTil(2.5); while (!l.tilstand().brudt) l.spol(0.05);', s: 3, vent: 2200 },
  // udfordringerne: lige startet, én måde fundet, watt med firkanten, kortet, og når tråden smelter undervejs
  udfampere: { gør: 'l.startUdf("ampere");', s: 2 },
  udfampere1: { gør: 'l.startUdf("ampere"); l.spol(1); l.glidTil(6);', s: 5 },
  udfwatt: { gør: 'l.startUdf("watt"); l.spol(1); l.glidTil(3);', s: 5 },
  udfgloed: { gør: 'l.startUdf("gloed"); l.spol(1); l.glidTil(3.5);', s: 5 },
  udfkort: { gør: 'l.startUdf("ampere"); l.spol(1); l.glidTil(6); l.spol(4); l.antal(2); l.spol(3); l.glidTil(3);', s: 6 },
  udfkort2: { gør: 'l.startUdf("watt"); l.spol(1); l.glidTil(1.5);', s: 6 },
  udfsmelt: { gør: 'l.startUdf("gloed"); l.spol(1); l.glidTil(1);', s: 7, vent: 2200 },
  // laboratoriets andet bord: slukket, tændt, og midt i at blive slukket (åben venter på tæppet og filerne)
  labkedel: { gør: 'l.vælgBord("hjem");', åben: 'l.spol(1); l.skiftTændt(); l.spol(12); l.skiftTændt();', s: 2, vent: 0 },
  labspil0: { gør: 'l.vælgTing("spil"); l.vælgBord("hjem");', åben: '', s: 2 },
  labspil: { gør: 'l.vælgTing("spil"); l.vælgBord("hjem");', åben: 'l.spol(1); l.skiftTændt();', s: 7, vent: 0 },
  laboplader: { gør: 'l.vælgTing("oplader"); l.vælgBord("hjem");', åben: 'l.spol(1); l.skiftTændt();', s: 5, vent: 0 },
};
const [størrelse = 'pc', ...navne] = process.argv.slice(2);
const [w, h, touch] = STØRRELSER[størrelse];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
await Promise.all((navne.length ? navne : Object.keys(SCENER)).map(async (navn) => {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 1500)); });
  const s = SCENER[navn];
  await p.goto(`${ADRESSE}/?test&scene=${navn}${BORD ? `&bord=${BORD}` : ''}#volt`);
  await p.waitForFunction(() => globalThis.atomlabTest?.volt?.synlig?.(), null, { timeout: 60000, polling: 100 });
  if (s.trin) {
    await p.evaluate(async (n) => {
      (await import('/js/fremgang.js')).markérForløb('volt', 'taget');
      atomlabTest.volt.startTur();
      document.querySelectorAll('#volt .fl-prik')[n - 1]?.click();
    }, s.trin);
  }
  await p.waitForTimeout(1500);
  if (s.trin === 5) await p.waitForFunction(() => { atomlabTest.volt.spol(0.05); return atomlabTest.volt.hjem().tilst === 'åben'; }, null, { timeout: 60000, polling: 100 });
  await p.evaluate(([kode, sek]) => { const l = atomlabTest.volt; new Function('l', kode)(l); l.spol(sek); }, [s.gør, s.åben === undefined ? s.s : 0.1]);
  if (s.åben !== undefined) {
    await p.waitForFunction(() => { const l = atomlabTest.volt; l.spol(0.1); const h = l.hjem(); return h.tilst === 'åben' && h.tæppe === 0 && !['mangler', 'hentes'].includes(h.tingene); }, null, { timeout: 60000, polling: 100 });
    await p.evaluate(([kode, sek]) => { const l = atomlabTest.volt; new Function('l', kode)(l); l.spol(sek); }, [s.åben, s.s]);
  }
  if (s.vent !== 0) await p.waitForTimeout(s.trin ? 2500 : 800);
  await p.screenshot({ path: `${UD}/${størrelse}-${navn}${BORD ? `-${BORD}` : ''}.png` });
  await p.close();
}));
await b.close();
console.log('færdig', størrelse);
