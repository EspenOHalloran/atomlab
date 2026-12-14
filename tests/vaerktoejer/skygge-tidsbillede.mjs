// Skyggerne over tid som ét billede (Måner · Skyggerne glider jævnt, 14. december 2026). Står på en måne, lader dagen gå
// ét billede ad gangen (som ▶ ved en given billedtakt) og gemmer skyggen (1 − billedet med / uden skygger) i nogle rækker
// af skærmen, en række pr. billede under hinanden: "tid-<række>.png". En skygge, der glider jævnt, er en glat, skrå
// kant. Hop, blink og klatter er lodrette brud og prikker. Gemmer også hele skyggen i første og sidste billede.
// Brug: [FULD_GRAFIK=1 GRAFIK=normal|hoej MAANE=europa|enceladus UD=mappe] node tests/vaerktoejer/skygge-tidsbillede.mjs
//        [billeder/s] [billeder] [klokke] [kompas] [vinkel] [rækker, fx 300,400,500]
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import fs from 'node:fs';

const HZ = Number(process.argv[2] ?? 60);
const N = Number(process.argv[3]) || 120;
const KLOKKE = Number(process.argv[4]) || 8;
const KOMPAS = Number(process.argv[5] ?? 300), VINKEL = Number(process.argv[6] ?? -25);
const RÆKKER = (process.argv[7] ?? '300,380,460,540').split(',').map(Number);
const MÅNE = process.env.MAANE ?? 'europa';
const DAG_TID = Number(process.env.DAG_TID ?? ({ europa: 600, enceladus: 240 }[process.env.MAANE ?? 'europa'])); // s for et døgn med ▶ (DAG_TIDER i staamaaner.js; ⏩: 100 og 20)
const UD = process.env.UD ?? '.';
const B = 960, H = 600;
const b = await chromium.launch({ args: ARGS });
const p = await (await b.newContext({ viewport: { width: B, height: H } })).newPage();
await p.addInitScript((g) => localStorage.setItem('atomlabGrafik', g), process.env.GRAFIK ?? 'normal');
p.setDefaultTimeout(900000);
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f, a) => p.waitForFunction(f, a, { timeout: 900000, polling: 250 });
await vent(() => atomlabTest.solsystem.fænomen()?.klar?.());
if (MÅNE !== 'europa') {
  await p.evaluate((m) => atomlabTest.solsystem.fænomen().rejsTil(m), MÅNE);
  await vent((m) => { const t = atomlabTest.solsystem.fænomen(); t.hop(); return t.måne() === m && t.tilstand() === 'kredsløb' && t.vist() && t.klar(); }, MÅNE);
}
await p.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.land() && !f.land().regner; });
await p.evaluate(([k, ko, v, z]) => { const f = atomlabTest.solsystem.fænomen(); f.klokke(k); f.kig(ko, v, z); }, [KLOKKE, KOMPAS, VINKEL, Number(process.env.ZOOM ?? 1)]);
await vent(() => !atomlabTest.solsystem.fænomen().land().regner);
await p.waitForTimeout(1500);
const ud = await p.evaluate(({ dk, N, rækker, hvilke, gem }) => new Promise(async (ok) => {
  const { verden } = await import('/js/scene3d.js');
  const t = atomlabTest.solsystem.fænomen();
  const r = verden.renderer, gl = r.getContext();
  const org = r.render.bind(r);
  let kam = null;
  r.render = (sc, ka) => { if (sc === verden.scene) kam = ka; org(sc, ka); };
  const mats = [];
  verden.scene.traverse((o) => { const u = o.material?.uniforms; if (u?.uSkygger || u?.uBlokke) mats.push(u); });
  // hvilke: 'alle', 'land' (kun landskabets skygger) eller 'blok' (kun blokkenes) eller 'ingen'
  const tegn = (hvilke) => {
    const gemt = mats.map((u) => [u.uSkygger?.value, u.uBlokke?.value]);
    for (const u of mats) {
      if (u.uSkygger && (hvilke === 'ingen' || hvilke === 'blok')) u.uSkygger.value = 0;
      if (u.uBlokke && (hvilke === 'ingen' || hvilke === 'land')) u.uBlokke.value = 0;
    }
    const tm = r.getRenderTarget();
    r.setRenderTarget(null);
    org(verden.scene, kam);
    mats.forEach((u, i) => { if (u.uSkygger) u.uSkygger.value = gemt[i][0]; if (u.uBlokke) u.uBlokke.value = gemt[i][1]; });
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    r.setRenderTarget(tm);
    const L = new Uint8Array(w * h);
    for (let i = 0, j = 0; j < L.length; i += 4, j++) L[j] = Math.max(px[i], px[i + 1], px[i + 2]);
    return { L, w, h };
  };
  const tid = rækker.map(() => []);
  const log = [];
  const hele = [];
  let n = 0;
  const trin = () => {
    if (n > 0 && kam) {
      const A = tegn(hvilke), C = tegn('ingen');
      const { w, h } = A;
      const S = new Uint8Array(w * h); // skyggen 0-255 (255: helt i skygge), billedet med nord op
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const j = (h - 1 - y) * w + x, c = C.L[j];
        S[y * w + x] = c > 20 ? Math.round(255 * Math.max(0, Math.min(1, 1 - A.L[j] / c))) : 0;
      }
      rækker.forEach((y, i) => tid[i].push(Array.from(S.subarray(y * w, y * w + w))));
      const l = t.land();
      log.push([n, l.glid?.lag.map((x) => `${x.ny}${x.gl}:${x.f.toFixed(2)}`).join(' '), l.glid?.skift.map((x) => x.toFixed(3)).join(' '), l.blokke?.gange]);
      if (n === 1 || n === N || gem.includes(n)) hele.push({ n, w, h, S: Array.from(S), A: Array.from(A.L) });
    }
    const l = t.land();
    if (n++ < N) { t.klokke(l.klokke + dk); requestAnimationFrame(trin); } else { r.render = org; ok({ tid, hele, log, glid: l.glid?.periode }); }
  };
  requestAnimationFrame(trin);
}), { dk: HZ ? 24 / DAG_TID / HZ : 0, N, rækker: RÆKKER, gem: (process.env.GEM ?? '').split(',').filter(Boolean).map(Number), hvilke: process.env.HVILKE ?? 'alle' });
// PNG uden pakker: gråtoner, ukomprimeret zlib (deflate "stored")
import zlib from 'node:zlib';
function png(w, h, g) {
  const rå = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) { rå[y * (w + 1)] = 0; for (let x = 0; x < w; x++) rå[y * (w + 1) + 1 + x] = g[y * w + x]; }
  const crc = (buf) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const v of buf) x = t[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(rå)), chunk('IEND', Buffer.alloc(0))]);
}
ud.tid.forEach((rk, i) => { const w = rk[0].length; fs.writeFileSync(`${UD}/tid-${RÆKKER[i]}.png`, png(w, rk.length, rk.flat())); });
for (const x of ud.hele) {
  fs.writeFileSync(`${UD}/skygge-${x.n}.png`, png(x.w, x.h, x.S));
  const A = new Array(x.w * x.h); for (let y = 0; y < x.h; y++) for (let k = 0; k < x.w; k++) A[y * x.w + k] = x.A[(x.h - 1 - y) * x.w + k];
  fs.writeFileSync(`${UD}/billede-${x.n}.png`, png(x.w, x.h, A));
}
for (const x of ud.log) console.log(x.join(' | '));
console.log('periode', ud.glid, 'gemt i', UD);
await b.close();
