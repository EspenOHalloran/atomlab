// Hopper skyggerne? (Måner · Skyggerne hopper, 14. december 2026.) Står på Europa (Conamara), lader dagen gå ét
// billede ad gangen, som ▶ gør ved en given billedtakt, og finder i hvert billede skyggerne for sig: billedet tegnes
// tre gange (med alle skygger, uden blokkenes og uden nogen), så forskellen er landskabets skygger og blokkenes skygger,
// uden sneens glimt og andet, der ændrer sig fra billede til billede. Om formiddagen bliver skyggerne kortere, så en
// skygge, der glider jævnt med Solen, gør kun pixel lysere ("ud": skyggen tager mindst 15 % mindre af lyset end i
// billedet før). Pixel, der bliver mørkere ("ind"), er skygger, der vokser, og pixel, der skifter retning inden for
// 0,4 s (ind og så ud igen eller omvendt, "vend"), er hop frem og tilbage. "størst": flest pixel, der skiftede på ét billede.
// Brug: [FULD_GRAFIK=1 GRAFIK=normal|hoej] node tests/vaerktoejer/maal-skyggehop.mjs [billeder/s, fx 100] [billeder] [klokke]
// (serveren startes ikke her, se tests/README.md). Testbrowseren tegner uden grafikkort, så kun forskellene tæller.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';

const HZ = process.argv[2] === "0" ? 0 : Number(process.argv[2]) || 100; // (0: Solen står stille, støjen i målingen)
const N = Number(process.argv[3]) || 60;
const KLOKKE = Number(process.argv[4]) || 7.5;
const DAG_TID = 600; // s for et døgn på Europa med ▶ (DAG_TIDER i js/maaner/staamaaner.js)
const b = await chromium.launch({ args: ARGS });
const p = await (await b.newContext({ viewport: { width: 960, height: 600 } })).newPage();
const GRAFIK = process.env.GRAFIK ?? 'normal'; // (med FULD_GRAFIK=1: trinnet, fx normal eller hoej)
await p.addInitScript((g) => localStorage.setItem('atomlabGrafik', g), GRAFIK);
p.setDefaultTimeout(600000);
p.on('pageerror', (e) => console.log('pageerror:', e.message));
await p.goto(`${ADRESSE}/?test#solsystem`);
await p.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await p.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
const vent = (f) => p.waitForFunction(f, null, { timeout: 600000, polling: 250 });
await vent(() => atomlabTest.solsystem.fænomen()?.klar?.());
await p.evaluate(() => atomlabTest.solsystem.fænomen().land1());
await vent(() => { const f = atomlabTest.solsystem.fænomen(); f.hop(); return f.stillet() && f.land() && !f.land().regner; });
// (KIG=kompas,vinkel,zoom: zoom 4 er som en skærm 4 gange så bred, fx 4300 px)
const KIG = (process.env.KIG ?? '300,-40,1').split(',').map(Number);
await p.evaluate(([k, kig]) => { const f = atomlabTest.solsystem.fænomen(); f.klokke(k); f.kig(...kig); }, [KLOKKE, KIG]);
await vent(() => !atomlabTest.solsystem.fænomen().land().regner);
await p.waitForTimeout(1500);

const GEM = (process.env.GEM ?? '').split(',').filter(Boolean).map(Number); // billeder, der gemmes (fx GEM=5,19)
const PUNKT = process.env.PUNKT ? process.env.PUNKT.split(',').map(Number) : null; // (et punkt i billedet ovenfor, fx PUNKT=190,275: A, B og C pr. billede)
await p.evaluate(([g, pk]) => { globalThis.gemBillede = g; globalThis.punkt = pk; }, [GEM, PUNKT]);
const ud = await p.evaluate(({ dk, N, vindue }) => new Promise(async (ok) => {
  const { verden } = await import('/js/scene3d.js');
  const t = atomlabTest.solsystem.fænomen();
  const r = verden.renderer, gl = r.getContext();
  const org = r.render.bind(r);
  let kam = null;
  r.render = (sc, ka) => { if (sc === verden.scene) kam = ka; org(sc, ka); };
  const mats = [];
  verden.scene.traverse((o) => { const u = o.material?.uniforms; if (u?.uSkygger || u?.uBlokke) mats.push(u); });
  // Tegner scenen direkte på lærredet og giver lysstyrken (hver 4. pixel)
  const tegn = (skygger, blokke) => {
    const gemt = mats.map((u) => [u.uSkygger?.value, u.uBlokke?.value]);
    for (const u of mats) { if (!skygger && u.uSkygger) u.uSkygger.value = 0; if (!blokke && u.uBlokke) u.uBlokke.value = 0; }
    const tm = r.getRenderTarget();
    r.setRenderTarget(null);
    org(verden.scene, kam);
    mats.forEach((u, i) => { if (u.uSkygger) u.uSkygger.value = gemt[i][0]; if (u.uBlokke) u.uBlokke.value = gemt[i][1]; });
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    r.setRenderTarget(tm);
    const L = new Int16Array((w * h) >> 2);
    for (let i = 0, j = 0; j < L.length; i += 16, j++) L[j] = Math.max(px[i], px[i + 1], px[i + 2]);
    return L;
  };
  const tæl = (navn) => ({ navn, før: null, ret: null, ind: 0, ud: 0, vend: 0, linjer: [] });
  const grupper = [tæl('landskab'), tæl('blokke')];
  const sammenlign = (g, M) => {
    let ind = 0, udN = 0, v = 0;
    if (g.før) {
      g.ret ??= new Int8Array(M.length);
      g.da ??= new Int32Array(M.length); // (billedet, hvor pixlen sidst skiftede)
      for (let j = 0; j < M.length; j++) {
        const d = M[j] - g.før[j];
        if (Math.abs(d) < 0.15) continue;
        const s = d > 0 ? 1 : -1; // 1: mere i skygge
        if (s > 0) ind++; else udN++;
        if (g.ret[j] && g.ret[j] !== s && n - g.da[j] <= vindue) v++; // (vendt inden for 0,4 s: frem og tilbage)
        g.ret[j] = s;
        g.da[j] = n;
      }
      g.ind += ind; g.ud += udN; g.vend += v;
    }
    g.linjer.push([ind, udN, v, t.land().glid?.lag.map((x) => x.f.toFixed(2)).join(' ')]);
    g.før = M;
  };
  let n = 0;
  const trin = () => {
    if (n > 0 && kam) {
      const A = tegn(true, true), B = tegn(true, false), C = tegn(false, false);
      // (hvor meget af lyset skyggen tager, 0-1: landskabets og blokkenes for sig)
      const land = new Float32Array(A.length), blok = new Float32Array(A.length);
      for (let j = 0; j < A.length; j++) { land[j] = C[j] > 60 ? Math.max(0, C[j] - B[j]) / C[j] : 0; blok[j] = B[j] > 60 ? Math.max(0, B[j] - A[j]) / B[j] : 0; }
      if (globalThis.gemBillede?.includes(n - 1) && grupper[0].før) {
        // (billede til at se, hvor det sker: landskabet rødt mere skygge, grønt mindre, blokkene lilla mere, cyan mindre)
        const w = gl.drawingBufferWidth >> 2, h = gl.drawingBufferHeight;
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d'), im = x.createImageData(w, h);
        const sæt = (xx, yy, r, g, b) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const X = xx + a, Y = yy + c; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = (Y * w + X) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; } };
        for (let j = 0; j < A.length; j++) { const o = ((h - 1 - Math.floor(j / w)) * w + (j % w)) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = A[j] * 0.4; im.data[o + 3] = 255; }
        for (let j = 0; j < A.length; j++) {
          const yy = h - 1 - Math.floor(j / w), xx = j % w, d = land[j] - grupper[0].før[j], bd = blok[j] - grupper[1].før[j];
          if (d > 0.15) sæt(xx, yy, 255, 60, 60); else if (d < -0.15) sæt(xx, yy, 60, 255, 60);
          if (bd > 0.15) sæt(xx, yy, 255, 0, 255); else if (bd < -0.15) sæt(xx, yy, 0, 255, 255);
        }
        x.putImageData(im, 0, 0);
        (globalThis.billeder ??= []).push([n - 1, c.toDataURL()]);
      }
      if (globalThis.punkt) { const w4 = gl.drawingBufferWidth >> 2, j = (gl.drawingBufferHeight - 1 - globalThis.punkt[1]) * w4 + globalThis.punkt[0]; (globalThis.spor ??= []).push([n - 1, A[j], B[j], C[j], t.land().blokke.gange]); }
      sammenlign(grupper[0], land);
      sammenlign(grupper[1], blok);
    }
    const l = t.land();
    if (n++ < N) { t.klokke(l.klokke + dk); requestAnimationFrame(trin); } else { r.render = org; ok({ spor: globalThis.spor ?? [], billeder: globalThis.billeder ?? [], grupper: grupper.map(({ navn, ind, ud, vend, linjer }) => ({ navn, ind, ud, vend, linjer })), periode: l.glid?.periode, blokkeKort: l.blokke?.kort }); }
  };
  requestAnimationFrame(trin);
}), { dk: HZ ? 24 / DAG_TID / HZ : 0, N, vindue: Math.round(0.4 * (HZ || 100)) });
const fs = await import('node:fs');
for (const [i, url] of ud.billeder) { const f = `${process.env.UD ?? '.'}/skyggehop-${i}.png`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log('gemt', f); }
for (const x of ud.spor) console.log('punkt', x.join(' '));
const [L, B] = ud.grupper;
console.log('billede   landskab: ind  ud vend   blokke: ind  ud vend');
L.linjer.forEach((l, i) => console.log(`${String(i).padStart(4)}           ${l.slice(0, 3).map((x) => String(x).padStart(4)).join('')}           ${B.linjer[i].slice(0, 3).map((x) => String(x).padStart(4)).join('')}    f ${l[3]}`));
const størst = (g) => Math.max(...g.linjer.map((l) => l[0] + l[1]));
console.log(JSON.stringify({ HZ, N, GRAFIK, periode: ud.periode, blokkeKort: ud.blokkeKort, landskab: { ind: L.ind, ud: L.ud, vend: L.vend, størst: størst(L) }, blokke: { ind: B.ind, ud: B.ud, vend: B.vend, størst: størst(B) } }));
await b.close();
