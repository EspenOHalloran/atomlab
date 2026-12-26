// Gennem bakken med de gamle former (?bakke=gammel) og med apparaterne fra Blender, som alle får, ved siden af hinanden fra præcis samme vinkel: laboratoriet og turens fire
// trin. Måler også, hvor tydelige bølgen, bakken og kuglen er (lysstyrken 0-255 på dem og lige ved siden af), og med TAL=1 og TID=1 hvad det
// koster (hentning, tegnekald, trekanter og tid pr. billede).
// SCENE=1: kun 3D-billedet uden panelerne. KUN=1: kun Blender (mens der bygges). GAMMEL=1: kun de gamle former. SKARP=2: dobbelt så skarpt.
// Brug: node tests/vaerktoejer/bakke-billeder.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/bakke)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('bakke');
const [enhed = 'pc', ...valgte] = process.argv.slice(2);
const MÅL = { pc: [1440, 900], tablet: [1024, 768], 'tablet-hoej': [768, 1024], telefon: [844, 390], 'telefon-hoej': [390, 844] }[enhed];
const touch = enhed !== 'pc';
// gør(l) stiller scenen op (l er atomlabTest.kvante.bakke), når tegneløkken står stille, og så spoles der s sekunder. trin: nummeret i turen.
// kamera: [plads, mål] tæt på
const SCENER = {
  lab: { gør: (l) => { l.skyd(60); l.skydÉn(); }, s: 1.1 }, // bølgen er på vej mod bakken
  inde: { gør: (l) => l.skydÉn(), s: 1.45 }, // bølgen er ved og inde i bakken
  delt: { gør: (l) => { l.sæt({ tykkelse: 0.7 }); l.skyd(200); l.skydÉn(); }, s: 2.0 }, // en del tilbage og en del igennem
  elektron: { gør: (l) => { l.slags('elektron'); l.skyd(100); l.skydÉn(); }, s: 2.0 },
  kugler: { gør: (l) => { l.slags('kugle'); l.skydÉn(); }, s: 0.75 },
  lavbakke: { gør: (l) => { l.sæt({ højde: 0.6, tykkelse: 2 }); l.skydÉn(); }, s: 1.5 },
  hoejbakke: { gør: (l) => { l.sæt({ højde: 2.2, tykkelse: 2 }); l.skydÉn(); }, s: 1.2 },
  trin1: { trin: 1, gør: (l) => l.skydÉn(), s: 0.75 },
  trin2: { trin: 2, gør: (l) => { l.skyd(60); l.skydÉn(); }, s: 1.9 },
  trin3: { trin: 3, gør: () => {}, s: 1 },
  trin4: { trin: 4, gør: (l) => { l.sæt({ energi: 0.85 }); l.skydÉn(); }, s: 1.55 },
  taetvenstre: { gør: (l) => l.skyd(60), s: 0.1, kamera: [[-2.6, 1.9, 3.6], [-3.9, 0.35, 0]] },
  taethoejre: { gør: (l) => l.skyd(60), s: 0.1, kamera: [[2.4, 1.5, 3.2], [3.9, 0.35, 0]] },
  taetbakke: { gør: (l) => l.skydÉn(), s: 1.45, kamera: [[1.6, 1.7, 3.6], [0, 0.6, 0]] },
};
const navne = valgte.length ? valgte : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
async function tag(ekstra, kameraer = {}) {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { bakken: { taget: 1 } } })));
  // Modellen får et minut i stedet for 6 sekunder (js/blender/hent.js): Med SKARP=2 er maskinen for langsom, og så blev begge billeder den gamle
  await ctx.addInitScript(() => { const ur = window.setTimeout; window.setTimeout = (f, ms, ...r) => ur(f, ms === 6000 ? 60000 : ms, ...r); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)); });
  let bytes = 0;
  p.on('response', (r) => { if (/\/billeder\/(strom|kvante)\//.test(r.url()) && !/\/baenk|\/lys(-lille)?\.|\/kontakt/.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  const ud = {};
  for (const navn of navne) {
    const s = SCENER[navn];
    await p.goto(`${ADRESSE}/?test&baenk=gammel${ekstra}&s=${navn}${s.trin ? '&forloeb=bakken' : ''}#kvante`);
    await p.waitForFunction(() => atomlabTest.kvante?.bakke, null, { polling: 200 });
    if (!s.trin) await p.evaluate(() => { atomlabTest.kvante.forløb.kører() && document.querySelector('#kvante .fl-luk')?.click(); atomlabTest.kvante.vælgScene('bakke'); });
    await p.waitForFunction((t) => atomlabTest.kvante.bakke.synlig() && (!t || atomlabTest.kvante.forløb.kører() === 'bakken'), Boolean(s.trin), { polling: 200 });
    if (!ekstra && !await p.evaluate(() => atomlabTest.kvante.bakke.blender().på)) throw new Error(`${navn}: modellen fra Blender kom ikke frem`);
    if (s.trin > 1) await p.evaluate((n) => document.querySelectorAll('#kvante .fl-prik')[n - 1].click(), s.trin);
    await p.waitForTimeout(2400);
    await p.waitForFunction(async () => !(await import('/js/scene3d.js')).fokusKører(), null, { polling: 200, timeout: 20000 }).catch(() => {});
    const tal = await p.evaluate(async ({ sted, tæt, sek, tid, gør }) => {
      const { verden } = await import('/js/scene3d.js');
      const THREE = await import('three');
      verden.renderer.setAnimationLoop(null);
      const l = atomlabTest.kvante.bakke;
      (0, eval)(gør)(l);
      l.spol(sek);
      const k = verden.kamera;
      if (tæt) {
        k.clearViewOffset();
        k.position.set(...tæt[0]);
        k.lookAt(...tæt[1]);
        k.updateMatrixWorld();
      }
      if (sted) {
        k.position.fromArray(sted.p);
        k.quaternion.fromArray(sted.q);
        k.projectionMatrix.fromArray(sted.m);
        k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
        k.updateMatrixWorld();
      }
      const kamera = { p: k.position.toArray(), q: k.quaternion.toArray(), m: k.projectionMatrix.toArray() };
      const c = verden.renderer.domElement;
      verden.renderer.info.autoReset = false;
      verden.renderer.info.reset();
      verden.komponist.render(0);
      const { calls, triangles } = verden.renderer.info.render;
      const kort = document.createElement('canvas');
      kort.width = c.width; kort.height = c.height;
      const g = kort.getContext('2d', { willReadFrequently: true });
      g.drawImage(c, 0, 0);
      const r = c.getBoundingClientRect();
      const lys = (x, y) => { const d = g.getImageData(Math.round(x), Math.round(y), 1, 1).data; return 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]; };
      const mid = (a) => { const q = [...a].sort((m, n) => m - n); return Math.round(q[q.length >> 1] ?? 0); };
      const v = new THREE.Vector3();
      const px = (x, y, z) => { v.set(x, y, z).project(k); return [((v.x + 1) / 2) * c.width, ((1 - v.y) / 2) * c.height]; };
      const { energi, højde } = l.valg();
      // Bølgen: det lyseste i en lodret linje gennem den, hvor den er størst til venstre, i midten og til højre, og baggrunden 0,42 over linjen
      const størst = (fra, til) => { let bedst = [0, fra]; for (let x = fra; x <= til; x += 0.05) { const a = l.pakke(x).ved; if (a > bedst[0]) bedst = [a, x]; } return bedst; };
      const top = (x) => { let m = 0; for (let y = -0.26; y <= 0.26; y += 0.01) m = Math.max(m, lys(...px(x, energi + y, 0.02))); return Math.round(m); };
      const bølge = {};
      for (const [n, fra, til] of [['før', -3.4, -1], ['inde', -0.5, 0.5], ['efter', 1, 3.4]]) { const [a, x] = størst(fra, til); if (a > 0.01) bølge[n] = { a: +a.toFixed(2), på: top(x), ved: mid([-0.2, -0.1, 0, 0.1, 0.2].map((d) => lys(...px(x + d, energi + 0.44, 0.02)))) }; }
      // Bakkens kant forrest: det lyseste i 9 × 9 pixel på toppen, og lige over den
      const [bx, by] = px(0, højde, 0.7);
      let kant = 0;
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) kant = Math.max(kant, lys(bx + i, by + j));
      const flade = mid([-0.3, -0.15, 0.15, 0.3].map((d) => lys(...px(d, højde * 0.35, 0.7))));
      const bag = mid([-0.3, 0, 0.3].map((d) => lys(...px(d, højde + 0.35, 0))));
      // Bordet foran bakken og fangernes skærme (midterste værdi af et gitter)
      const bord = mid([-2.5, -1.5, 1.5, 2.5].map((x) => lys(...px(x, -0.14, 0.95))));
      const skærm = [-1, 1].map((s) => mid(Array.from({ length: 49 }, (_, i) => lys(...px(s * 4 + ((i % 7) - 3) * 0.09, 0.47 + (Math.floor(i / 7) - 3) * 0.09, 0.76)))));
      // Kuglen: midterste værdi inde på den, og bakken eller baggrunden lige ved siden af (over den)
      let kugle;
      verden.scene.traverseVisible((o) => {
        if (!o.isInstancedMesh || !o.count || o.geometry.parameters?.radius !== 0.15) return;
        const m = new THREE.Matrix4();
        o.getMatrixAt(0, m);
        const c0 = new THREE.Vector3().setFromMatrixPosition(m);
        const kreds = (r) => Array.from({ length: 12 }, (_, i) => lys(...px(c0.x + r * Math.cos(i / 1.9), c0.y + r * Math.sin(i / 1.9), c0.z)));
        kugle = { på: mid([...kreds(0.04), ...kreds(0.1)]), ved: mid(kreds(0.24)) };
      });
      let ms = 0;
      if (tid) {
        const gl = verden.renderer.getContext();
        const pix = new Uint8Array(4);
        const tider = [];
        for (let i = 0; i < 14; i++) { const t0 = performance.now(); verden.komponist.render(0.016); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix); tider.push(performance.now() - t0); }
        ms = mid(tider);
      }
      return { kamera, bølge, kugle, kant: Math.round(kant), flade, bag, bord, skærm, calls, triangles, ms };
    }, { sted: kameraer[navn], tæt: s.kamera, sek: s.s, tid: Boolean(process.env.TID), gør: s.gør.toString() });
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); globalThis.tegner = setInterval(() => verden.komponist.render(0), 300); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const q = document.getElementById('kvanteVindue').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: q.height }; });
    if (s.kamera || process.env.SKJUL) await p.addStyleTag({ content: '#kvanteVindue * { visibility: hidden !important; }' });
    const billede = await p.screenshot({ type: 'jpeg', quality: 90, ...(process.env.SCENE ? { clip: r } : {}) });
    ud[navn] = { tal, billede, mål: process.env.SCENE ? [Math.round(r.width), Math.round(r.height)] : MÅL };
    const { kamera, ...kort } = tal;
    console.log(ekstra || '(Blender)', navn, JSON.stringify(kort));
  }
  if (process.env.TAL) console.log('hentet:', (bytes / 1024 / navne.length).toFixed(0), 'KB pr. besøg');
  await ctx.close();
  return ud;
}
const gl = process.env.KUN ? null : await tag('&bakke=gammel');
const ny = process.env.GAMMEL ? null : await tag('', gl ? Object.fromEntries(Object.entries(gl).map(([n, q]) => [n, q.tal.kamera])) : {});
for (const n of navne) {
  const dele = [gl?.[n], ny?.[n]].filter(Boolean);
  const [w, h] = dele[0].mål;
  const p = await b.newPage({ viewport: { width: w * dele.length + 6 * (dele.length - 1), height: h }, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await p.setContent(`<body style="margin:0;display:flex;gap:6px;background:#fff">${dele.map((d) => `<img style="width:${w}px;height:${h}px" src="data:image/jpeg;base64,${d.billede.toString('base64')}">`).join('')}`);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete));
  writeFileSync(`${UD}/${enhed}-${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 }));
  await p.close();
}
await b.close();
console.log(UD);
