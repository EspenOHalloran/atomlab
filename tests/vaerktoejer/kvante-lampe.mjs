// Lampen og skyggerne på kvantebænken (3D-reviewets nr. 5): billeder af hvert trin i turen og af laboratoriet, hvor tydelige
// striberne er på detektoren, og hvad skyggen koster. Med FOER=<adresse> (fx main i et git worktree på en anden port) kommer
// billederne før og efter ved siden af hinanden.
// TAL=1: skriver også tegnekald, trekanter, hukommelse og hvor meget der er hentet. SCENE=1: kun 3D-billedet uden panelerne (SKJUL=1: også uden skilte, SKARP=2: dobbelt så skarpt). BLENDER=1: "efter" er bænken fra Blender (?baenk=blender), og "før" er den i dag.
// Brug: [FOER=http://localhost:8766] node tests/vaerktoejer/kvante-lampe.mjs [pc|tablet|telefon] [scene …]   (tests/billeder/kvante-lampe)
import { writeFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('kvante-lampe');
const [enhed = 'pc', ...valgte] = process.argv.slice(2);
const MÅL = { pc: [1440, 900], tablet: [1024, 768], telefon: [390, 844] }[enhed];
const touch = enhed !== 'pc';
// Hver scene: gør(k) stiller den op (k er atomlabTest.kvante). trin: nummeret i turen i stedet for laboratoriet
const SCENER = {
  tom: { gør: (k) => k.spol(3) },
  skyder: { gør: (k) => { k.skyd(1500); k.spol(0.5); } }, // lampen er på vej ned
  striber: { gør: (k) => { k.skyd(3000); k.spol(8); }, striber: true },
  faa: { gør: (k) => { k.skyd(120); k.spol(8); } },
  lys: { gør: (k) => { k.slags('lys'); k.skyd(3000); k.spol(8); }, striber: true },
  en: { gør: (k) => { k.sprækker('venstre'); k.skyd(3000); k.spol(8); } },
  maaler: { gør: (k) => { k.måler(true); k.skyd(3000); k.spol(8); } },
  kugler: { gør: (k) => { k.slags('kugler'); k.skyd(60); for (let i = 0; i < 5; i++) { document.getElementById('kvSkyd').click(); k.spol(0.15); } } },
  fodbold: { gør: (k) => { k.slags('fodbold'); k.skyd(60); for (let i = 0; i < 5; i++) { document.getElementById('kvSkyd').click(); k.spol(0.15); } } },
  vand: { gør: (k) => { k.slags('boelger'); document.getElementById('kvSkyd').click(); k.spol(9); } },
  boelgen: { gør: (k) => { k.bølgeKnap(); k.spol(1.0); } },
  // Tæt på (kamera: plads og mål i bænkens egne koordinater, og uden skilte)
  taetkilde: { gør: (k) => k.spol(3), kamera: [[-6.3, 2.3, 2.3], [-4.0, 0.75, 0]] },
  taetvaeg: { gør: (k) => k.spol(3), kamera: [[-3.4, 2.5, 2.5], [0, 1.0, 0.1]] },
  taetbag: { gør: (k) => { k.skyd(3000); k.spol(8); }, kamera: [[0.6, 2.5, 3.6], [3.5, 0.9, 0.2]] },
  taetlukker: { gør: (k) => { k.sprækker('venstre'); k.spol(3); }, kamera: [[-2.6, 2.2, 1.7], [0, 1.1, 0.1]] },
  taetmaaler: { gør: (k) => { k.måler(true); k.skyd(3000); k.spol(8); }, kamera: [[-2.6, 2.6, 1.7], [0, 1.4, 0.1]] },
  taetkar: { gør: (k) => { k.slags('boelger'); k.spol(3); }, kamera: [[-6.0, 2.6, 3.2], [-2.6, 0.5, 0]] },
  smalt: { gør: (k) => { k.sæt({ d: 0.6, a: 0.45 }); k.spol(3); }, kamera: [[-3.4, 2.2, 1.7], [0, 1.0, 0]] },
  bredt: { gør: (k) => { k.sæt({ d: 1.6, a: 0.1 }); k.sprækker('venstre'); k.spol(3); }, kamera: [[-3.4, 2.2, 1.7], [0, 1.0, 0]] },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`trin${n}`, { trin: n, gør: (k) => k.spol(4) }])),
};
const navne = valgte.length ? valgte : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
// kameraer: scenen → kameraets plads fra den første udgave, så begge billeder er fra præcis samme vinkel
async function tag(adresse, ekstra = '', kameraer = {}) {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: Number(process.env.SKARP ?? 1) });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { striber: { taget: 1 }, toner: { taget: 1 }, bakken: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  let bytes = 0;
  p.on('response', (r) => { if (/\/billeder\/(strom|kvante)\//.test(r.url())) bytes += Number(r.headers()['content-length'] ?? 0); });
  const ud = {};
  for (const navn of navne) {
    const s = SCENER[navn];
    await p.goto(`${adresse}/?test${ekstra}&scene=${navn}${s.trin ? '&forloeb=striber' : ''}#kvante`);
    if (s.trin) await p.evaluate((n) => document.querySelector(`.forløb-linje [data-nav="trin"][data-nr="${n}"]`)?.click(), s.trin - 1);
    await p.waitForFunction(() => atomlabTest.kvante?.synlig(), null, { polling: 200 });
    await p.waitForTimeout(2500);
    await p.waitForFunction(async () => { const m = await import('/js/scene3d.js'); return !m.fokusKører() && m.verden.målAfstand == null; }, null, { polling: 200 }).catch(() => {});
    await p.evaluate(`globalThis.gør = ${s.gør.toString()}`);
    const tal = await p.evaluate(async ({ sted, tæt }) => {
      const { verden } = await import('/js/scene3d.js');
      const { mørktSted, stilleSted } = await import('/js/data/kvante.js');
      const THREE = await import('three');
      verden.renderer.setAnimationLoop(null);
      globalThis.gør(atomlabTest.kvante);
      verden.styring.update();
      let ramme = null;
      verden.scene.traverseVisible((o) => { if (o.isLineLoop) ramme ??= o; });
      const bænk = ramme.parent;
      if (tæt) {
        verden.kamera.clearViewOffset();
        verden.kamera.position.copy(bænk.localToWorld(new THREE.Vector3(...tæt[0])));
        verden.kamera.lookAt(bænk.localToWorld(new THREE.Vector3(...tæt[1])));
        verden.kamera.updateMatrixWorld();
      }
      if (sted) {
        verden.kamera.position.fromArray(sted.p);
        verden.kamera.quaternion.fromArray(sted.q);
        verden.kamera.projectionMatrix.fromArray(sted.m);
        verden.kamera.projectionMatrixInverse.copy(verden.kamera.projectionMatrix).invert();
        verden.kamera.updateMatrixWorld();
      }
      const kamera = { p: verden.kamera.position.toArray(), q: verden.kamera.quaternion.toArray(), m: verden.kamera.projectionMatrix.toArray() };
      const c = verden.renderer.domElement;
      const før = verden.renderer.info.programs.length;
      verden.komponist.render(0);
      const url = c.toDataURL('image/jpeg', 0.92);
      const kort = document.createElement('canvas');
      kort.width = c.width; kort.height = c.height;
      const g = kort.getContext('2d', { willReadFrequently: true });
      g.drawImage(c, 0, 0);
      // Lysstyrken (0-255) som middel over et stykke af bænken: [x, y fra, y til, z, halv bredde]
      const måling = (x, y0, y1, z, dz) => {
        let sum = 0, n = 0;
        for (let i = 0; i <= 80; i++) for (let j = -6; j <= 6; j++) {
          const v = new THREE.Vector3(x, y0 + (y1 - y0) * i / 80, z + dz * j / 6);
          bænk.localToWorld(v).project(verden.kamera);
          const d = g.getImageData(Math.round((v.x + 1) / 2 * c.width), Math.round((1 - v.y) / 2 * c.height), 1, 1).data;
          sum += 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]; n++;
        }
        return Math.round(sum / n);
      };
      // Detektoren ved den midterste stribe og ved det første mørke sted
      const lys = (z) => måling(3.49, 0.5, 1.3, z, 0.03);
      // Gennem en sprække, væggen midt imellem sprækkerne, og bordet mellem kilden og væggen
      const { d } = atomlabTest.kvante.valg();
      const resten = { sprække: måling(0, 0.6, 1.2, d / 2, 0.03), væg: måling(-0.05, 0.4, 1.4, 0, 0.1), bord: [-2.6, -2, -1.4].map((x) => måling(x, 0, 0, 0, 1.5)).reduce((a, x) => a + x) / 3 | 0 };
      const top = lys(0), mørk = lys(mørktSted());
      return { kamera, top, mørk, forskel: top - mørk, forhold: +(top / Math.max(1, mørk)).toFixed(1), ...resten, shadere: før, lampe: atomlabTest.kvante.lampe?.() , url };
    }, { sted: kameraer[navn], tæt: s.kamera });
    // Siden, som man ser den (med skilte og paneler), tegnet én gang til
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); globalThis.tegner = setInterval(() => verden.komponist.render(0), 300); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const r = document.getElementById('kvanteVindue').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    if (s.kamera || process.env.SKJUL) await p.addStyleTag({ content: '#kvanteVindue * { visibility: hidden !important; }' });
    const billede = await p.screenshot({ type: 'jpeg', quality: 90, ...(process.env.SCENE ? { clip: r } : {}) });
    const mål = process.env.SCENE ? [Math.round(r.width), Math.round(r.height)] : MÅL;
    ud[navn] = { tal, billede, mål };
    delete tal.url;
  }
  if (process.env.TAL) console.log(ekstra ? 'Blender' : 'I dag  ', JSON.stringify(await p.evaluate(async () => {
    const { renderer: r, scene, kamera } = (await import('/js/scene3d.js')).verden;
    clearInterval(globalThis.tegner);
    r.info.autoReset = false;
    r.info.reset();
    r.render(scene, kamera);
    const { calls, triangles } = r.info.render;
    r.info.autoReset = true;
    // Bænkens billeder (bredde × højde × 4 byte og de formindskede udgaver) og former
    const sete = new Set();
    let mb = 0, geo = 0;
    const tæl = (t) => {
      if (!t?.isTexture || !t.image || sete.has(t)) return;
      sete.add(t);
      mb += (t.image.width * t.image.height * (t.type === 1016 ? 8 : 4) * (t.generateMipmaps ? 1.333 : 1)) / 1e6; // (1016: 16 bit pr. farve)
    };
    let ramme = null;
    scene.traverseVisible((o) => { if (o.isLineLoop) ramme ??= o; });
    ramme.parent.traverse((o) => {
      if (o.geometry && !sete.has(o.geometry)) {
        sete.add(o.geometry);
        for (const a of [...Object.values(o.geometry.attributes), o.geometry.index]) if (a) geo += (a.array ?? a.data.array).byteLength;
      }
      for (const m of [o.material].flat()) if (m) for (const t of Object.values(m)) tæl(t);
    });
    for (const t of atomlabTest.kvante.blender()?.teksturer ?? []) tæl(t);
    return { tegnekald: calls, trekanter: triangles, billederMB: +mb.toFixed(1), formerMB: +(geo / 1e6).toFixed(2), shadere: r.info.programs.length };
  })), `hentet: ${(bytes / navne.length / 1e6).toFixed(2)} MB`);
  await ctx.close();
  return ud;
}
const før = process.env.BLENDER ? await tag(ADRESSE) : process.env.FOER ? await tag(process.env.FOER) : null;
const efter = await tag(ADRESSE, process.env.BLENDER ? '&baenk=blender' : '', Object.fromEntries(navne.map((n) => [n, før?.[n].tal.kamera])));
const lim = await b.newPage();
for (const navn of navne) {
  for (const x of [før, efter]) if (x) delete x[navn].tal.kamera;
  if (før) console.log(navn.padEnd(8), 'før  ', JSON.stringify(før[navn].tal));
  console.log(navn.padEnd(8), 'efter', JSON.stringify(efter[navn].tal));
  const to = [før?.[navn], efter[navn]].filter(Boolean).map((x) => `<img src="data:image/jpeg;base64,${x.billede.toString('base64')}" style="display:block">`);
  await lim.setViewportSize({ width: efter[navn].mål[0] * to.length, height: efter[navn].mål[1] });
  if (process.env.SKARP) { writeFileSync(`${UD}/${enhed}-${navn}-efter.jpg`, efter[navn].billede); if (før) writeFileSync(`${UD}/${enhed}-${navn}-foer.jpg`, før[navn].billede); }
  await lim.setContent(`<body style="margin:0;display:flex">${to.join('')}</body>`);
  writeFileSync(`${UD}/${enhed}-${navn}.jpg`, await lim.screenshot({ type: 'jpeg', quality: 88 }));
}
await b.close();
