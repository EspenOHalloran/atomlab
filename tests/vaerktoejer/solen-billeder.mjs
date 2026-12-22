// Solen: billeder med fuld grafik og en fast tid, så før og efter kan sammenlignes, og tiden pr. billede tæt på Solen
// (3D-reviewets nr. 2, 22. december 2026).
// Brug: node tests/vaerktoejer/solen-billeder.mjs <navn> [størrelser, fx pc,tablet] [billeder, fx hele,rand,korn,jorden] [tider, fx 14]
// Billederne lægges i tests/billeder/solen/<navn>. "tid" i stedet for billeder måler kun, hvor længe et billede er om at blive tegnet
// (testbrowseren regner på processoren, så brug tallene til at sammenligne, ikke som tabletens).
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';

const navn = process.argv[2] ?? 'nu';
const STØRRELSER = { pc: [1280, 800, false], tablet: [1280, 700, true], 'tablet-hoejkant': [800, 1240, true], telefon: [390, 844, true], 'telefon-langs': [844, 390, true] };
const valgte = (process.argv[3] ?? 'pc,tablet').split(',');
const billeder = (process.argv[4] ?? 'hele,rand,korn').split(',');
const tider = (process.argv[5] ?? '14').split(',').map(Number);
// afstand: kameraets afstand til målet, mål: det, kameraet ser på (Solens radius er 5)
const STOP = {
  hele: {}, // som når man åbner Solen
  rand: { mål: [4.2, 2.6, 0], afstand: 8 }, // kanten tæt på
  korn: { mål: [0, 0, 4], afstand: 4.2 }, // overfladen tæt på (her hakkede tabletten)
  jorden: { jorden: true },
};
const UD = billedmappe(`solen/${navn}`);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
for (const s of valgte) {
  const [width, height, touch] = STØRRELSER[s];
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    let f = 12345; // fast tilfældighed (mulberry32)
    Math.random = () => { f = (f + 0x6d2b79f5) | 0; let t = Math.imul(f ^ (f >>> 15), 1 | f); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    localStorage.setItem('atomlabKosmosFaenomen', 'solen');
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (e) => console.log(`${s} pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`${s} ${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.goto(`${ADRESSE}/?test#solsystem`);
  for (const bil of billeder) {
    const stop = STOP[bil] ?? STOP.korn;
    for (const t of bil === 'tid' ? [tider[0]] : tider) {
      await page.evaluate(async ([stop, t]) => {
        const { verden } = await import('/js/scene3d.js');
        const S = atomlabTest.solsystem;
        S.vælg('solen'); // forfra, så tiden er den samme hver gang
        S.sætTid('spil');
        verden.styring.autoRotate = false;
        S.kameraFrem();
        if (stop.jorden) { S.trykPå('Jorden ved siden af'); S.kameraFrem(); verden.styring.autoRotate = false; }
        S.spol(t);
        S.sætTid('pause');
        if (stop.mål) {
          const k = verden.kamera, m = verden.styring.target;
          verden.målAfstand = null;
          m.set(...stop.mål);
          verden.styring.minDistance = 0.5;
          k.position.copy(m).add(k.position.clone().set(0.1, 0.12, 1).setLength(stop.afstand));
        }
      }, [stop, t]);
      if (bil === 'tid') {
        const ms = await page.evaluate(async () => {
          const { verden } = await import('/js/scene3d.js');
          const gl = verden.renderer.getContext(), px = new Uint8Array(4), liste = [];
          for (let i = 0; i < 9; i++) {
            const t0 = performance.now();
            verden.komponist.render();
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // (vent, til det er tegnet)
            liste.push(performance.now() - t0);
          }
          return liste.sort((a, b) => a - b)[4];
        });
        console.log(`${s}: ${ms.toFixed(0)} ms pr. billede tæt på overfladen (midten af 9)`);
        continue;
      }
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${UD}/${s}-${bil}${tider.length > 1 ? `-${t}` : ''}.png` });
    }
  }
  await ctx.close();
}
await b.close();
console.log('Færdig:', UD);
