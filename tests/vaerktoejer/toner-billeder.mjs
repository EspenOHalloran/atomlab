// Atomets toner med de gamle former (?toner=gammel) og med apparaterne fra Blender, som alle får, ved siden af hinanden fra præcis samme vinkel: laboratoriet, dalen og turens
// fem trin. Måler også, hvor tydelige strengen, skyen og trappens trin er (lysstyrken 0-255 på dem og lige ved siden af), og med TAL=1 hvad det
// koster (hentning, tegnekald, trekanter og tid pr. billede).
// SCENE=1: kun 3D-billedet uden panelerne. KUN=1: kun Blender. GAMMEL=1: kun de gamle former. SKARP=2: dobbelt så skarpt. TID=1: tid pr. billede.
// Brug: node tests/vaerktoejer/toner-billeder.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/toner)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('toner');
const [enhed = 'pc', ...valgte] = process.argv.slice(2);
const MÅL = { pc: [1440, 900], tablet: [1024, 768], 'tablet-hoej': [768, 1024], telefon: [844, 390], 'telefon-hoej': [390, 844] }[enhed];
const touch = enhed !== 'pc';
// gør(l) stiller scenen op (l er atomlabTest.kvante.toner), og så spoles der s sekunder. trin: nummeret i turen. kamera: [plads, mål] tæt på
const SCENER = {
  lab: { gør: (l) => l.sætTone(2), s: 9 },
  lys: { gør: (l) => { l.sætTone(1); l.sætNm(656); l.løft(2); }, s: 0.9 },
  dal: { gør: (l) => l.sætSky(0.6), s: 3 },
  trin1: { trin: 1, gør: () => {}, s: 1 },
  trin2: { trin: 2, gør: (l) => l.sætTone(2), s: 9 },
  trin3: { trin: 3, gør: () => {}, s: 1.17 },
  trin4: { trin: 4, gør: () => {}, s: 1 },
  trin5: { trin: 5, gør: () => {}, s: 1 },
  taetmotor: { gør: (l) => l.sætTone(2), s: 9, kamera: [[-3.9, 4.9, 0.9], [-2.8, 4.05, -1.45]] },
  taetlampe: { gør: () => {}, s: 1, kamera: [[-4.9, 2.2, 3.7], [-2.7, 0.9, 1.1]] },
  taetskaerm: { gør: () => {}, s: 1, kamera: [[-0.6, 2.4, 3.0], [0.9, 0.8, -0.4]] },
  taetbag: { gør: () => {}, s: 1, kamera: [[3.6, 4.7, 1.0], [2.4, 4.0, -1.45]] },
};
const navne = valgte.length ? valgte : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
async function tag(ekstra, kameraer = {}) {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { toner: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)); });
  let bytes = 0;
  p.on('response', (r) => { if (/\/billeder\/(strom|kvante)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  const ud = {};
  for (const navn of navne) {
    const s = SCENER[navn];
    await p.goto(`${ADRESSE}/?test${ekstra}&s=${navn}${s.trin ? '&forloeb=toner' : ''}#kvante`);
    await p.waitForFunction(() => atomlabTest.kvante, null, { polling: 200 });
    if (!s.trin) await p.evaluate(() => { atomlabTest.kvante.forløb.kører() && document.querySelector('#kvante .fl-luk')?.click(); atomlabTest.kvante.vælgScene('toner'); });
    await p.waitForFunction((t) => atomlabTest.kvante.toner.synlig() && (!t || atomlabTest.kvante.forløb.kører() === 'toner'), Boolean(s.trin), { polling: 200 });
    if (s.trin > 1) await p.evaluate((n) => document.querySelectorAll('#kvante .fl-prik')[n - 1].click(), s.trin);
    await p.waitForTimeout(900);
    await p.evaluate(([gør, sek]) => { const l = atomlabTest.kvante.toner; (0, eval)(gør)(l); if (sek > 1.2) l.spol(sek); }, [s.gør.toString(), s.s]);
    await p.waitForTimeout(1500);
    await p.waitForFunction(async () => !(await import('/js/scene3d.js')).fokusKører(), null, { polling: 200, timeout: 20000 }).catch(() => {});
    const tal = await p.evaluate(async ({ sted, tæt, sek, tid }) => {
      const { verden } = await import('/js/scene3d.js');
      verden.renderer.setAnimationLoop(null);
      const l = atomlabTest.kvante.toner;
      if (sek <= 1.2) l.spol(sek); // (en kort tilstand spoles først, når løkken står stille)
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
      const f = c.width / r.width;
      const lys = (x, y) => { const d = g.getImageData(Math.round((x - r.left) * f), Math.round((y - r.top) * f), 1, 1).data; return 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]; };
      const mid = (a) => { const q = [...a].sort((m, n) => m - n); return Math.round(q[q.length >> 1] ?? 0); };
      const snit = (a) => Math.round(a.reduce((m, n) => m + n, 0) / Math.max(1, a.length));
      // Strengen: det lyseste på en lodret linje, og baggrunden 25-45 px over og under
      const st = [0.2, 0.35, 0.5, 0.65, 0.8].map((u) => l.strengPunkt(u));
      const streng = { på: mid(st.map((q) => Math.max(...Array.from({ length: 61 }, (_, i) => lys(q.x, q.y - 30 + i))))), ved: mid(st.flatMap((q) => [-60, -50, 50, 60].map((d) => lys(q.x, q.y + d)))) };
      const a = l.atomPunkt(); const R = l.skyPx(1.5);
      const om = (rr) => Array.from({ length: 48 }, (_, i) => lys(a.x + rr * Math.cos(i * Math.PI / 24), a.y + rr * Math.sin(i * Math.PI / 24)));
      const sky = { på: snit([0.4, 0.6, 0.8].flatMap((x) => om(R * x))), ved: snit(om(R * 2.2)) };
      // Trappen: en lodret linje lidt inde på det øverste trin. Hvert trins kant er en top, og imellem skal der være en dal
      const t = [1, 2, 3, 4, 5, 6].map((n) => l.trinPunkt(n));
      const x6 = t[5].x + (t[5].x - t[4].x) * 0.8;
      const linje = Array.from({ length: Math.round((t[2].y - t[5].y) * 2) + 24 }, (_, i) => Math.round(lys(x6, t[5].y - 4 + i / 2)));
      const kanter = t.map((q, i) => (i ? Math.round(lys((t[i - 1].x + q.x) / 2, (t[i - 1].y + q.y) / 2)) : 0)).slice(1);
      let ms = 0;
      if (tid) {
        const gl = verden.renderer.getContext();
        const pix = new Uint8Array(4);
        const tider = [];
        for (let i = 0; i < 14; i++) { const t0 = performance.now(); verden.komponist.render(0.016); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix); tider.push(performance.now() - t0); }
        ms = mid(tider);
      }
      return { kamera, streng, sky, kanter, linje, calls, triangles, ms, tekst: verden.renderer.info.memory.textures };
    }, { sted: kameraer[navn], tæt: s.kamera, sek: s.s, tid: Boolean(process.env.TID) });
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); globalThis.tegner = setInterval(() => verden.komponist.render(0), 300); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const q = document.getElementById('kvanteVindue').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: q.height }; });
    if (s.kamera || process.env.SKJUL) await p.addStyleTag({ content: '#kvanteVindue * { visibility: hidden !important; }' });
    const billede = await p.screenshot({ type: 'jpeg', quality: 90, ...(process.env.SCENE ? { clip: r } : {}) });
    ud[navn] = { tal, billede, mål: process.env.SCENE ? [Math.round(r.width), Math.round(r.height)] : MÅL };
    const { kamera, linje, ...kort } = tal;
    console.log(ekstra || '(Blender)', navn, JSON.stringify(kort), process.env.LINJE ? linje.join(' ') : '');
  }
  if (process.env.TAL) console.log('hentet:', (bytes / 1024 / navne.length).toFixed(0), 'KB pr. besøg');
  await ctx.close();
  return ud;
}
const gl = process.env.KUN ? null : await tag('&toner=gammel');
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
