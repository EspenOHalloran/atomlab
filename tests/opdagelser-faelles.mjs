// Fælles for de to test af Opdagelserne, opdagelser.mjs og opdagelser-2.mjs (delt 25. december 2026, fordi den ene tog 781-805 s af de
// 900, en test må tage). Selve filen er ikke en test: Den tæller tjekkene, åbner browseren og slutter af.
import { chromium, ADRESSE, ARGS, læsSlutKort } from './hjaelp.mjs';
// "Det så du" er kortet midt i bogen i to sider (opsamlingen, M8): kernesætningen og "Hvorfor er det spændende?" på
// side 1, "Hvad betød det?", slutTekst og vejene på side 2. Bagefter står side 2 fremme, så vejene kan trykkes
export const læsSlutBog = async (page) => {
  await page.waitForTimeout(400);
  const k = await læsSlutKort(page, 'opdagelser');
  return { tekst: k.side1?.tekst, lille: k.lille, veje: k.veje, vej: k.veje.at(-1), ok: k.ok };
};
let ok = 0, dårlig = 0;
export const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
export const PROJEKT = new URL('../', import.meta.url).pathname;

let b = null;
const fejl = []; // fejl i konsollen
export const åbnBrowser = async () => { b = await chromium.launch({ args: ARGS }); };
export const nySide = async (opsætning, hash, ekstra = '') => {
  const ctx = await b.newContext(opsætning);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') fejl.push('error: ' + m.text()); });
  await page.goto(`${ADRESSE}/?test${ekstra}${hash}`);
  await page.waitForFunction(() => window.atomlabTest, null, { timeout: 20000 });
  return { page, ctx };
};
// To billeder er tegnet, så det, der først sættes i det næste billede, er på plads
export const toBilleder = (page) => page.evaluate(() => new Promise((klar) => requestAnimationFrame(() => requestAnimationFrame(klar))));
export const vent = (page, f, a, ms = 8000) => page.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
// Bogen står stille: bladet er vendt, og alt, der toner eller glider ind, er færdigt. Bruges før pladser og størrelser måles, i
// stedet for en fast pause: Under toningen (320 ms, længere når andre tests kører) måles en knap på 44 px til 43,99998, og
// ligningens gamle linje ligger som en kopi ovenpå og gør kassen for bred. Så ét billede mere, for resten sættes i det næste
export const ståStille = async (page) => {
  await page.waitForFunction(() => !document.querySelector('#opdBog :is(.bog-blad, .lg-morf-kopi)')
    && document.querySelector('#opdBog').getAnimations({ subtree: true }).every((x) => x.playState === 'finished' || x.playState === 'paused' || x.effect.getTiming().iterations === Infinity), null, { timeout: 20000, polling: 100 });
  await toBilleder(page);
};
export const påHylden = () => window.atomlabTest?.opdagelser && !document.getElementById('opdHyldeSide').hidden && document.querySelector('#opdagelser:not(.skjult)');

// Sidst i hver test: konsollen, tallene og browseren lukkes
export const slut = async () => {
  tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join('\n'));
  await b.close();
  console.log(`\n${ok} OK, ${dårlig} fejl`);
  process.exit(dårlig ? 1 : 0);
};
