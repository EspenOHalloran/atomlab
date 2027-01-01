// Billeder af alle skærme i Liv og Begyndelsen, sat sammen på ark af tests/vaerktoejer/ark.py eller set enkeltvis (docs/review-liv.md).
// Brug: node tests/vaerktoejer/liv-billeder.mjs [pc|tablet|tablet-hoej|telefon|telefon-langs] [celle kerne …]   (tests/billeder/liv, JPG)
// UDEN_UI=1 skjuler panelerne. GAMMEL=1 tager den gamle celle (?celle=gammel). PLADE=gammel tager den gamle plade (?plade=gammel).
// plade-ny, plade-vokser og plade-kant: tom, mens den første koloni vokser, og grenene ved båndene. EFTER=navn sætter et ord bag på filens navn.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('liv');
const STØRRELSER = {
  pc: { viewport: { width: 1440, height: 810 } },
  tablet: { viewport: { width: 1340, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, // Tab A11 på langs
  'tablet-hoej': { viewport: { width: 800, height: 1340 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  telefon: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
  'telefon-langs': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 },
};
// gør: det, der sker på siden (T er atomlabTest). vent: ms bagefter
const L = (kode, vent = 2500, del = 'liv') => ({ del, kode, vent });
const SCENER = {
  celle: L('T.liv.gåTil("celle")'),
  // celle-<ting>: et tryk på tingen, så dens navn står der (js/data/liv/cellen.js)
  ...Object.fromEntries(['mito', 'net', 'golgi', 'kerne', 'pakke', 'lysosom', 'ribosom', 'hinde'].map((id) => [`celle-${id}`, { ...L('T.liv.celleÅbn(1, true)', 700), tryk: `return T.liv.cellePunkt("${id}")`, bagefter: '' }])),
  kerne: L('T.liv.gåTil("kerne")', 5000),
  kromosom: L('T.liv.gåTil("kromosom")'),
  stige: L('T.liv.gåTil("stige")'),
  atomer: L('T.liv.gåTil("atomer")'),
  byg: L('T.liv.startByg()'),
  genet: L('T.liv.proteinStart("genet"); T.liv.proteinSpol(3)'),
  ribosom: L('T.liv.proteinStart("genet"); for (let i = 0; i < 80 && T.liv.tilstandProtein() !== "oversæt"; i++) T.liv.proteinSpol(1); T.liv.proteinSpol(16)'),
  protein: L('T.liv.proteinStart("genet"); for (let i = 0; i < 200 && T.liv.tilstandProtein() !== "færdig"; i++) T.liv.proteinSpol(1); T.liv.proteinSpol(6)'),
  // fold-<t>: β-kæden undervejs i foldningen (t i procent). så: kode, der køres, når overgangen er færdig
  ...Object.fromEntries([15, 30, 45, 60, 75, 99].map((t) => [`fold-${t}`, { ...L('T.liv.proteinStart("genet")', 1500), så: `for (let i = 0; i < 4000 && T.liv.tilstandProtein() !== "fold"; i++) T.liv.proteinSpol(0.05); T.liv.proteinSpol(${t / 20}); document.querySelector("#livTid button").click()` }])),
  // ordene: turen "Hvad står der i opskriften?", trin 3, når kæden er foldet og samlet
  ordene: { ...L('T.liv.startOrdene()', 2000), så: `return (async () => {
    const vent = (ms) => new Promise((r) => { setTimeout(r, ms); });
    for (let i = 0; i < 40 && T.liv.ordene()?.trin !== 'resten'; i++) {
      const s = T.liv.ordene();
      (s?.trin === 'ordbog' && s.opslag < 3 ? document.querySelector('#liv [data-knap="' + ['GTG', 'CAT', 'CTG'][s.opslag] + '"]') : document.querySelector('#liv .fl-næste'))?.click();
      await vent(400);
    }
    await vent(1500);
    document.querySelector('#liv .fl-handling').click();
    T.liv.proteinSpol(18);
  })()` },
  ret: L('T.liv.proteinStart("ret")'),
  kopien: L('T.liv.kopiLab(); T.liv.kopiSpol(4)', 3500),
  ...Object.fromEntries([['ny', null], ['vokser', 2.6], ['kant', 7.5]].map(([n, sek]) => [`plade-${n}`, { ...L('T.liv.pladeLab()', 2500), ...(sek ? { tryk: 'const p = T.liv.pladePunkt(4, 38); return p', bagefter: `T.liv.fejlenSpol(${sek})` } : {}) }])),
  plade: { ...L('T.liv.pladeLab()', 2500), tryk: 'const p = T.liv.pladePunkt(4, 8); return p', bagefter: 'T.liv.fejlenSpol(40)' },
  kolbe: L('T.begyndelsen.vælgScene("kolbe"); T.begyndelsen.spol(3)', 3000, 'begyndelsen'),
  hinde: L('T.begyndelsen.vælgScene("hinde"); [...document.querySelectorAll("button")].find((k) => k.offsetParent && k.textContent.trim() === "Dryp fedtstof").click(); T.begyndelsen.spol(9)', 2500, 'begyndelsen'),
  rna: L('T.begyndelsen.vælgScene("rna"); [...document.querySelectorAll("button")].find((k) => k.offsetParent && k.textContent.trim() === "Kopiér").click(); T.begyndelsen.spol(5)', 1500, 'begyndelsen'),
  trappe: L('T.begyndelsen.vælgScene("trappe"); T.begyndelsen.spol(2)', 3000, 'begyndelsen'),
};
const [størrelse = 'pc', ...valgt] = process.argv.slice(2);
const navne = valgt.length ? valgt : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });

async function tag(navn) {
  const S = SCENER[navn];
  const ctx = await b.newContext(STØRRELSER[størrelse]);
  // Reservens ur (6 s) får 60 s, så en travl maskine også når at hente pladen fra Blender
  if (process.env.PLADE !== 'gammel') await ctx.addInitScript(() => { const før = window.setTimeout; window.setTimeout = (f, ms, ...a) => før(f, ms === 6000 ? 60000 : ms, ...a); });
  await ctx.addInitScript(() => {
    const taget = { taget: 1 };
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { opskriften: taget, ordene: taget, kopien: taget, fejlen: taget, begyndelsen: taget } }));
    let frø = 7;
    Math.random = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror', (e) => console.log(navn, 'pageerror:', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently')) console.log(navn, m.type(), m.text().slice(0, 600)); });
  await p.goto(`${ADRESSE}/?test${process.env.GAMMEL ? '&celle=gammel' : ''}${process.env.PLADE ? `&plade=${process.env.PLADE}` : ''}#${S.del}`);
  await p.waitForFunction((d) => { const t = globalThis.atomlabTest?.[d]; return t && (d === 'liv' ? t.aktiv() : t.opdateres()); }, S.del, { polling: 200 });
  if (navn.startsWith('celle')) await p.waitForFunction(() => atomlabTest.liv.celleKlar(), null, { polling: 200 });
  if (process.env.UDEN_UI) await p.addStyleTag({ content: 'body > *:not(canvas), body > * > *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }' });
  await p.waitForTimeout(1500);
  await p.evaluate((kode) => { const T = atomlabTest; return new Function('T', kode)(T); }, S.kode); // eslint-disable-line no-new-func
  await p.waitForTimeout(S.vent * 2);
  if (S.så) {
    await p.evaluate((kode) => new Function('T', kode)(atomlabTest), S.så); // (må give et løfte)
    await p.waitForTimeout(2500);
  }
  // Er den nye plade ikke på (reserven efter 6 sekunder), så stop: Ellers viser "efter" den gamle
  if (process.env.PLADE !== 'gammel' && navn.startsWith('plade')) await p.waitForFunction(() => atomlabTest.liv.plade()?.på, null, { polling: 200, timeout: 30000 });
  if (S.tryk) { // et tryk i 3D, og så spoles tiden frem
    const pt = await p.evaluate((kode) => new Function('T', kode)(atomlabTest), S.tryk);
    await p.mouse.click(pt.x, pt.y);
    await p.waitForTimeout(500);
    await p.evaluate((kode) => new Function('T', kode)(atomlabTest), S.bagefter);
    await p.waitForTimeout(1500);
  }
  // GO: kode, der køres til sidst (fx "atomlabTest.liv.celleÅbn(0.4, true)"). DREJ=vinkel,op flytter kameraet rundt om cellen, TAET ganger afstanden
  if (process.env.GO) await p.evaluate(process.env.GO);
  if (process.env.DREJ || process.env.TAET) {
    await p.evaluate(async ([drej, tæt]) => {
      const { verden } = await import('/js/scene3d.js');
      const [om, op] = drej.split(',').map(Number);
      const k = verden.kamera, m = verden.styring.target, d = k.position.distanceTo(m) * tæt;
      const a = Math.atan2(k.position.x - m.x, k.position.z - m.z) + om;
      verden.styring.autoRotate = false;
      verden.styring.minDistance = 1;
      verden.målAfstand = null;
      k.position.set(m.x + d * Math.cos(op) * Math.sin(a), m.y + d * Math.sin(op), m.z + d * Math.cos(op) * Math.cos(a));
    }, [process.env.DREJ ?? '0,0.17', Number(process.env.TAET ?? 1)]);
  }
  if (process.env.GO || process.env.DREJ || process.env.TAET) await p.waitForTimeout(1500);
  const fil = `${UD}/${størrelse}-${navn}${process.env.EFTER ? `-${process.env.EFTER}` : ''}.jpg`;
  // UDSNIT=x,y,b,h tager kun en del af skærmen
  const [x, y, width, height] = (process.env.UDSNIT ?? '').split(',').map(Number);
  await p.screenshot({ path: fil, type: 'jpeg', quality: 90, ...(height ? { clip: { x, y, width, height } } : {}) });
  console.log(fil);
  await ctx.close();
}
// To ad gangen
const kø = [...navne];
await Promise.all([0, 1].map(async () => { while (kø.length) { const n = kø.shift(); try { await tag(n); } catch (e) { console.log(n, 'FEJL', e.message.slice(0, 300)); } } }));
await b.close();
