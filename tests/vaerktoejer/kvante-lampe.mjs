// Lampen og skyggerne på kvantebænken (3D-reviewets nr. 5): billeder af hvert trin i turen og af laboratoriet, hvor tydelige
// striberne er på detektoren, og hvad skyggen koster. Med FOER=<adresse> (fx main i et git worktree på en anden port) kommer
// billederne før og efter ved siden af hinanden.
// SCENE=1: kun 3D-billedet uden panelerne. BLENDER=1: "efter" er bænken fra Blender (?baenk=blender), og "før" er den i dag.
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
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`trin${n}`, { trin: n, gør: (k) => k.spol(4) }])),
};
const navne = valgte.length ? valgte : Object.keys(SCENER);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
async function tag(adresse, ekstra = '') {
  const ctx = await b.newContext({ viewport: { width: MÅL[0], height: MÅL[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { striber: { taget: 1 }, toner: { taget: 1 }, bakken: { taget: 1 } } })));
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  const ud = {};
  for (const navn of navne) {
    const s = SCENER[navn];
    await p.goto(`${adresse}/?test${ekstra}&scene=${navn}${s.trin ? '&forloeb=striber' : ''}#kvante`);
    if (s.trin) await p.evaluate((n) => document.querySelector(`.forløb-linje [data-nav="trin"][data-nr="${n}"]`)?.click(), s.trin - 1);
    await p.waitForFunction(() => atomlabTest.kvante?.synlig(), null, { polling: 200 });
    await p.waitForTimeout(2500);
    await p.waitForFunction(async () => { const m = await import('/js/scene3d.js'); return !m.fokusKører() && m.verden.målAfstand == null; }, null, { polling: 200 }).catch(() => {});
    await p.evaluate(`globalThis.gør = ${s.gør.toString()}`);
    const tal = await p.evaluate(async () => {
      const { verden } = await import('/js/scene3d.js');
      const { mørktSted, stilleSted } = await import('/js/data/kvante.js');
      const THREE = await import('three');
      verden.renderer.setAnimationLoop(null);
      globalThis.gør(atomlabTest.kvante);
      verden.styring.update();
      const c = verden.renderer.domElement;
      const før = verden.renderer.info.programs.length;
      verden.komponist.render(0);
      const url = c.toDataURL('image/jpeg', 0.92);
      const kort = document.createElement('canvas');
      kort.width = c.width; kort.height = c.height;
      const g = kort.getContext('2d', { willReadFrequently: true });
      g.drawImage(c, 0, 0);
      // Lysstyrken (0-255) langs detektoren ved den midterste stribe og ved det første mørke sted
      let ramme = null;
      verden.scene.traverseVisible((o) => { if (o.isLineLoop) ramme ??= o; });
      const lys = (z) => {
        let sum = 0, n = 0;
        for (let y = 0.5; y < 1.3; y += 0.05) for (let dz = -0.03; dz <= 0.031; dz += 0.015) {
          const v = new THREE.Vector3(3.49, y, z + dz);
          ramme.parent.localToWorld(v).project(verden.kamera);
          const d = g.getImageData(Math.round((v.x + 1) / 2 * c.width), Math.round((1 - v.y) / 2 * c.height), 1, 1).data;
          sum += 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]; n++;
        }
        return sum / n;
      };
      const top = lys(0), mørk = lys(mørktSted());
      return { top: Math.round(top), mørk: Math.round(mørk), forskel: Math.round(top - mørk), forhold: +(top / Math.max(1, mørk)).toFixed(1), shadere: før, lampe: atomlabTest.kvante.lampe?.() , url };
    });
    // Siden, som man ser den (med skilte og paneler), tegnet én gang til
    await p.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); globalThis.tegner = setInterval(() => verden.komponist.render(0), 300); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const r = document.getElementById('kvanteVindue').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    const billede = await p.screenshot({ type: 'jpeg', quality: 90, ...(process.env.SCENE ? { clip: r } : {}) });
    const mål = process.env.SCENE ? [Math.round(r.width), Math.round(r.height)] : MÅL;
    ud[navn] = { tal, billede, mål };
    delete tal.url;
  }
  await ctx.close();
  return ud;
}
const [efter, før] = await Promise.all(process.env.BLENDER ? [tag(ADRESSE, '&baenk=blender'), tag(ADRESSE)] : [tag(ADRESSE), process.env.FOER ? tag(process.env.FOER) : null]);
const lim = await b.newPage();
for (const navn of navne) {
  if (før) console.log(navn.padEnd(8), 'før  ', JSON.stringify(før[navn].tal));
  console.log(navn.padEnd(8), 'efter', JSON.stringify(efter[navn].tal));
  const to = [før?.[navn], efter[navn]].filter(Boolean).map((x) => `<img src="data:image/jpeg;base64,${x.billede.toString('base64')}" style="display:block">`);
  await lim.setViewportSize({ width: efter[navn].mål[0] * to.length, height: efter[navn].mål[1] });
  await lim.setContent(`<body style="margin:0;display:flex">${to.join('')}</body>`);
  writeFileSync(`${UD}/${enhed}-${navn}.jpg`, await lim.screenshot({ type: 'jpeg', quality: 88 }));
}
await b.close();
