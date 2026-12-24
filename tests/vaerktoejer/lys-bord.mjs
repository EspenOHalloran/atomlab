// Bordet i Lys og farver, det gamle (?lysbord=gammel) og det fra Blender, som alle får, ved siden af hinanden fra præcis samme vinkel, og hvor tydelige
// regnbuen og stregerne er på væggen, hvor lyst bordet er, og hvad det koster. Mønstret er kvante-lampe.mjs.
// SCENE=1: kun 3D-billedet uden panelerne (SKJUL=1: også uden skilte, SKARP=2: dobbelt så skarpt). TAL=1: også tegnekald, trekanter,
// hukommelse og hvor meget der er hentet. KUN=1: kun Blender (hurtigere, mens der bygges).
// Brug: node tests/vaerktoejer/lys-bord.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [scene …]   (tests/billeder/lys-bord)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('lys-bord');
const [enhed = 'pc', ...valgte] = process.argv.slice(2);
const MÅL = { pc: [1440, 900], tablet: [1024, 768], 'tablet-hoej': [768, 1024], telefon: [844, 390], 'telefon-hoej': [390, 844] }[enhed];
const touch = enhed !== 'pc';
// gør(l) stiller scenen op (l er atomlabTest.lys), og så spoles der s sekunder. trin: nummeret i turen i stedet for laboratoriet.
// kamera: [plads, mål] i bordets egne koordinater. nm: stregen, der måles (ellers måles regnbuen)
const NATRIUM = (l) => { l.vælgSalt('natrium'); l.vælgKilde('flamme'); };
const LAMPE = (l) => l.vælgKilde('lampe');
const SCENER = {
  lampe: { gør: LAMPE, s: 6 },
  natrium: { gør: NATRIUM, s: 6, nm: 589 },
  lithium: { gør: (l) => { l.vælgSalt('lithium'); l.vælgKilde('flamme'); }, s: 6, nm: 670 },
  hydrogen: { gør: (l) => l.vælgKilde('roer'), s: 6, nm: 656 },
  neon: { gør: (l) => l.vælgKilde('neon'), s: 6, nm: 640 },
  mørk: { gør: (l) => { l.vælgSalt('natrium'); l.spol(4); l.bagFlammen(); }, s: 7 },
  solen: { gør: (l) => l.vælgKilde('solen'), s: 6 },
  taetkilde: { gør: NATRIUM, s: 6, kamera: [[-7.6, 3.6, 4.4], [-3.4, 1.2, -0.4]] },
  taetprisme: { gør: LAMPE, s: 6, kamera: [[-2.6, 3.4, 5.2], [0.3, 1.2, -0.8]] },
  taetskaale: { gør: (l) => { l.vælgSalt('lithium'); l.vælgKilde('flamme'); }, s: 6, kamera: [[-4.4, 3.2, 7.4], [-4.6, 0.3, 3.0]] },
  taetroer: { gør: (l) => l.vælgKilde('roer'), s: 6, kamera: [[-6.6, 3.2, 3.6], [-3.6, 1.6, -0.6]] },
  trin1: { trin: 1, gør: (l) => l.vælgSalt('lithium'), s: 4 },
  trin2: { trin: 2, gør: () => {}, s: 6 },
  trin3: { trin: 3, gør: (l) => { l.vælgSalt('lithium'); l.spol(5); l.vælgKilde('roer'); }, s: 6, nm: 656 },
  aaben: { trin: 4, frys: true, gør: () => {}, s: 0.6, kamera: [[-3.4, 5.6, 7.5], [2.6, 1.4, -3.4]] }, // væggen er på vej fra hinanden (frys: uret står stille)
  sol: { trin: 4, gør: (l) => l.lægKode('hydrogen'), s: 6 },
  udf: { gør: (l) => { l.vælgSalt('lithium'); l.spol(5); l.startUdf('blanding'); l.vælgSalt('blandet'); }, s: 6 },
  trappe: { gør: (l) => { l.startTrin(); l.spol(4); l.vælgFald(3); }, s: 7.5 },
};
const navne = valgte.length ? valgte : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
// kameraer: scenen → kameraets plads fra den første udgave, så begge billeder er fra præcis samme vinkel
async function tag(ekstra, kameraer = {}) {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { stregkode: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  let bytes = 0;
  p.on('response', (r) => { if (/\/billeder\/(strom|lys)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  const ud = {};
  for (const navn of navne) {
    const s = SCENER[navn];
    await p.goto(`${ADRESSE}/?test${ekstra}&scene=${navn}#lys`);
    await p.waitForFunction(() => atomlabTest.lys?.synlig(), null, { polling: 200 });
    if (s.trin) await p.evaluate((n) => { atomlabTest.lys.startTur(); if (n > 1) document.querySelectorAll('#lys .fl-prik')[n - 1].click(); }, s.trin);
    if (s.frys) await p.evaluate(async () => (await import('/js/scene3d.js')).verden.renderer.setAnimationLoop(null));
    await p.waitForTimeout(800);
    await p.evaluate(([gør, sek]) => { (0, eval)(gør)(atomlabTest.lys); atomlabTest.lys.spol(sek); }, [s.gør.toString(), s.s]);
    if (!s.frys) await p.waitForTimeout(1500);
    if (!s.frys) await p.waitForFunction(async () => !(await import('/js/scene3d.js')).fokusKører(), null, { polling: 200, timeout: 20000 }).catch(() => {});
    const tal = await p.evaluate(async ({ sted, tæt, nm }) => {
      const { verden } = await import('/js/scene3d.js');
      const { vægPunkt } = await import('/js/lys/bord.js');
      const THREE = await import('three');
      verden.renderer.setAnimationLoop(null);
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
      verden.komponist.render(0);
      const kort = document.createElement('canvas');
      kort.width = c.width; kort.height = c.height;
      const g = kort.getContext('2d', { willReadFrequently: true });
      g.drawImage(c, 0, 0);
      // Lysstyrken (0-255) i et punkt på bordet eller væggen
      const lys = (v) => {
        const q = v.clone().project(k);
        const d = g.getImageData(Math.round((q.x + 1) / 2 * c.width), Math.round((1 - q.y) / 2 * c.height), 1, 1).data;
        return 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2];
      };
      const middel = (l) => Math.round(l.reduce((a, x) => a + x, 0) / Math.max(1, l.length));
      const HØJDER = [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((x) => 1.9 + x);
      const top = nm
        // Stregen: det lyseste inden for 4 nm. Ved siden af: 35-45 nm derfra
        ? middel(HØJDER.map((y) => Math.max(...Array.from({ length: 41 }, (_, i) => lys(vægPunkt(nm - 4 + i * 0.2, y))))))
        : middel([450, 490, 530, 570, 610, 650].flatMap((n) => HØJDER.map((y) => lys(vægPunkt(n, y)))));
      const ved = nm
        ? middel(HØJDER.flatMap((y) => [-45, -40, -35].map((d) => lys(vægPunkt(nm + d, y)))))
        : middel([450, 530, 610].flatMap((n) => [3.35, 3.5, 3.65].map((y) => lys(vægPunkt(n, y)))));
      const flade = (x0, x1, z0, z1) => middel(Array.from({ length: 81 }, (_, i) => lys(new THREE.Vector3(x0 + (x1 - x0) * (i % 9) / 8, 0, z0 + (z1 - z0) * Math.floor(i / 9) / 8))));
      return { kamera, top, ved, forhold: +(top / Math.max(1, ved)).toFixed(1), bordViften: flade(1.6, 3.4, -2.6, -0.6), bordForan: flade(-0.5, 3.5, 1.2, 2.2), bordVenstre: flade(-7.6, -5.6, -1.6, 0.6) };
    }, { sted: kameraer[navn], tæt: s.kamera, nm: s.nm });
    // Siden, som man ser den (med skilte og paneler), tegnet én gang til
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); globalThis.tegner = setInterval(() => verden.komponist.render(0), 300); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const r = document.getElementById('lysVindue').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    if (s.kamera || process.env.SKJUL) await p.addStyleTag({ content: '#lysVindue * { visibility: hidden !important; }' });
    const billede = await p.screenshot({ type: 'jpeg', quality: 90, ...(process.env.SCENE ? { clip: r } : {}) });
    ud[navn] = { tal, billede, mål: process.env.SCENE ? [Math.round(r.width), Math.round(r.height)] : MÅL };
  }
  if (process.env.TAL) console.log(ekstra ? 'Gammel ' : 'Blender', JSON.stringify(await p.evaluate(async () => {
    const { renderer: r, scene, kamera } = (await import('/js/scene3d.js')).verden;
    clearInterval(globalThis.tegner);
    r.info.autoReset = false;
    const tegn = () => { r.info.reset(); r.render(scene, kamera); return [r.info.render.calls, r.info.render.triangles]; };
    const [kald, trekanter] = tegn();
    // … og et billede, hvor lampens skygger regnes igen (mens noget trækkes)
    scene.traverse((o) => { if (o.isSpotLight && o.castShadow) o.shadow.needsUpdate = true; });
    const [kaldSkygge, trekanterSkygge] = tegn();
    r.info.autoReset = true;
    // Bordets billeder (bredde × højde × 4 byte og de formindskede udgaver) og former
    const sete = new Set();
    let mb = 0, geo = 0, gruppe = null;
    const tæl = (t) => {
      if (!t?.isTexture || !t.image || sete.has(t)) return;
      sete.add(t);
      mb += (t.image.width * t.image.height * (t.type === 1016 ? 8 : 4) * (t.generateMipmaps ? 1.333 : 1)) / 1e6; // (1016: 16 bit pr. farve)
    };
    scene.traverseVisible((o) => { if (o.isSpotLight && o.castShadow) gruppe ??= o.parent; });
    gruppe.traverse((o) => {
      if (o.geometry && !sete.has(o.geometry)) {
        sete.add(o.geometry);
        for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) if (a) geo += (a.array ?? a.data.array).byteLength;
      }
      for (const m of [o.material].flat()) if (m) for (const t of Object.values(m)) tæl(t);
    });
    for (const t of atomlabTest.lys.blender?.()?.teksturer ?? []) tæl(t);
    return { kald, trekanter, kaldSkygge, trekanterSkygge, billederMB: +mb.toFixed(1), formerMB: +(geo / 1e6).toFixed(2), shadere: r.info.programs.length };
  })), `hentet: ${(bytes / navne.length / 1e6).toFixed(2)} MB`);
  await ctx.close();
  return ud;
}
const før = process.env.KUN ? null : await tag('&lysbord=gammel');
const efter = await tag('', Object.fromEntries(navne.map((n) => [n, før?.[n].tal.kamera])));
const lim = await b.newPage();
for (const navn of navne) {
  for (const x of [før, efter]) if (x) delete x[navn].tal.kamera;
  if (før) console.log(navn.padEnd(10), 'gammel ', JSON.stringify(før[navn].tal));
  console.log(navn.padEnd(10), 'Blender', JSON.stringify(efter[navn].tal));
  const to = [før?.[navn], efter[navn]].filter(Boolean);
  if (process.env.SKARP) to.forEach((x, i) => writeFileSync(`${UD}/${enhed}-${navn}-${før && !i ? 'foer' : 'efter'}.jpg`, x.billede));
  const under = efter[navn].mål[0] > efter[navn].mål[1] * 1.6; // brede billeder står under hinanden
  await lim.setViewportSize({ width: efter[navn].mål[0] * (under ? 1 : to.length), height: efter[navn].mål[1] * (under ? to.length : 1) });
  await lim.setContent(`<body style="margin:0;display:flex;flex-direction:${under ? 'column' : 'row'}">${to.map((x) => `<img src="data:image/jpeg;base64,${x.billede.toString('base64')}" style="display:block;width:${x.mål[0]}px">`).join('')}</body>`);
  writeFileSync(`${UD}/${enhed}-${navn}.jpg`, await lim.screenshot({ type: 'jpeg', quality: 88 }));
}
await b.close();
