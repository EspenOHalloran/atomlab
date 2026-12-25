// Supernovaens stjerne (Kosmos): billeder af kæmpestjernen hel, skåret op, tæt på og under sammenfaldet, af stjernen i introturen
// og af Solen til at sammenligne med, og tid pr. billede. Fuld grafik, uden paneler, fast tilfældighed og fast tid (25. december 2026).
// Brug: ADRESSE=http://localhost:8765 node tests/vaerktoejer/supernova-stjerne.mjs <navn> [pc,tablet] [hel,snit,taet,fald,intro,solen]
// MAAL=1 foran måler også tiden pr. billede. TID=20 er sekunderne, stjernen har levet, når billedet tages.
// Billederne lægges i tests/billeder/supernova-stjerne/<navn>/<størrelse>-<hvad>.png.
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const navn = process.argv[2] ?? 'nu';
const STØRRELSER = { pc: [1280, 720, false], tablet: [1340, 800, true], hoejkant: [800, 1240, true] };
const valgte = (process.argv[3] ?? 'pc,tablet').split(',');
const hvad = (process.argv[4] ?? 'hel,snit,taet,fald,intro,solen').split(',');
const LEV = Number(process.env.TID ?? 20);
const UD = billedmappe(`supernova-stjerne/${navn}`);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const tal = {};

for (const s of valgte) {
  const [width, height, touch] = STØRRELSER[s];
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    let f = 12345; // fast tilfældighed (mulberry32)
    Math.random = () => { f = (f + 0x6d2b79f5) | 0; let t = Math.imul(f ^ (f >>> 15), 1 | f); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  });
  const nySide = async (adresse) => {
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    page.on('pageerror', (e) => console.log(`${s} pageerror: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`${s} ${m.type()}: ${m.text().slice(0, 1500)}`); });
    await page.goto(`${ADRESSE}/?test${adresse}`);
    return page;
  };
  const tag = (page, hv) => page.screenshot({ path: `${UD}/${s}-${hv}.png`, timeout: 180000 });
  // Åbner et sted i Kosmos eller Solsystemet uden paneler, spoler `lev` sekunder og sætter på pause
  const sted = async (del, id, lev) => {
    const page = await nySide(`#${del}:${id}`);
    await page.waitForFunction(([d, i]) => window.atomlabTest?.[d]?.valgt() === i, [del, id], { polling: 100 });
    await page.addStyleTag({ content: 'body > *:not(#lærred), .skærm > *, #kosmos > * { visibility: hidden !important; } #lærred { visibility: visible !important; }' });
    await page.evaluate(async ([d, l]) => {
      window.v = (await import('/js/scene3d.js')).verden;
      v.styring.autoRotate = false;
      v.vindue = null;
      window.k = atomlabTest[d];
      k.kameraFrem();
      k.spol(l);
      k.sætTid('pause');
    }, [del, lev]);
    await page.waitForTimeout(1500);
    return page;
  };
  const mål = (page) => page.evaluate(async () => {
    const { renderer, komponist } = v;
    const gl = renderer.getContext(), pix = new Uint8Array(4), tid = [];
    for (let i = 0; i < 9; i++) {
      const a = performance.now();
      komponist.render(0);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix); // (venter, til billedet er tegnet)
      tid.push(performance.now() - a);
      await new Promise((f) => setTimeout(f, 30));
    }
    tid.sort((x, y) => x - y);
    return { mindst: Math.round(tid[0]), midt: Math.round(tid[4]), skarphed: renderer.getPixelRatio() };
  });
  tal[s] = {};
  const kosmos = hvad.filter((h) => !['intro', 'solen'].includes(h));
  if (kosmos.length) {
    const page = await sted('kosmos', 'supernova', LEV);
    for (const h of kosmos) {
      await page.evaluate((x) => {
        const lag = k.styr().find((p) => /lagene/i.test(p.navn));
        if (x === 'snit' && !lag.til) k.trykPå('vis lagene');
        if (x !== 'snit' && lag.til && x !== 'fald') k.trykPå('vis lagene');
        if (x === 'taet') { v.gemt = v.kamera.position.clone(); v.kamera.position.multiplyScalar(0.55); }
        else if (v.gemt) { v.kamera.position.copy(v.gemt); v.gemt = null; }
        if (x === 'fald') { k.trykPå('eksplodere'); k.sætTid('spil'); k.spol(1.6); k.sætTid('pause'); k.kameraFrem(); }
      }, h);
      await page.waitForTimeout(1200);
      await tag(page, h);
      if (process.env.MAAL) tal[s][h] = await mål(page);
    }
    await page.close();
  }
  if (hvad.includes('solen')) {
    const page = await sted('solsystem', 'solen', LEV);
    await tag(page, 'solen');
    if (process.env.MAAL) tal[s].solen = await mål(page);
    await page.close();
  }
  if (hvad.includes('intro')) {
    const page = await nySide('#introtur');
    await page.waitForFunction(() => window.atomlabTest?.introtur, null, { polling: 100 });
    await page.evaluate(async () => {
      window.v = (await import('/js/scene3d.js')).verden;
      const { LISTER } = await import('/js/data/introtur.js');
      atomlabTest.introtur.begynd(LISTER.hel.findIndex((x) => x.id === 'supernova'));
    });
    await page.waitForFunction(() => atomlabTest.introtur.tilstand().fase === 'kører', null, { polling: 50 });
    for (const t of (process.env.INTRO ?? "1.5,3.8").split(",").map(Number)) {
      await page.evaluate((x) => { atomlabTest.introtur.pause(false); atomlabTest.introtur.tilTid(x); atomlabTest.introtur.pause(true); }, t);
      await page.waitForTimeout(1500);
      await tag(page, `intro-${t}`);
    }
    if (process.env.MAAL) tal[s].intro = await mål(page);
    tal[s].introLog = await page.evaluate(() => atomlabTest.introtur.log());
    await page.close();
  }
  console.log(s, JSON.stringify(tal[s]));
  await ctx.close();
}
writeFileSync(`${UD}/tal.json`, JSON.stringify(tal, null, 1));
await b.close();
console.log('Færdig:', UD);
