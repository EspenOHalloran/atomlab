// Introturens hylde uden hak (js/bog/intro-hylde.js, docs/maalinger/introtur-iris-xe-2026-12-24.md): Alle shadere og billeder er i
// grafikkortet, før hylden vises, så der ikke kommer nye midt i scenen. Og FXAA er klar fra startkortet, så værnets skift fra SMAA
// ikke laver en shader midt i filmen, men kun i turen.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const fejl = [];
async function åbn(browser, hash, viewport) {
  const side = await (await browser.newContext({ viewport })).newPage();
  side.setDefaultTimeout(90000);
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fejl.push(`${m.type()}: ${m.text()}`); });
  await side.goto(`${ADRESSE}/?test#${hash}`);
  return side;
}

// 1: hele scenen med hylden, spolet i skridt på 1 sekund
async function hylden(browser) {
  const side = await åbn(browser, 'introtur', { width: 640, height: 360 });
  await side.waitForFunction(() => atomlabTest.introtur);
  await side.evaluate(async () => { const { LISTER } = await import('/js/data/introtur.js'); atomlabTest.introtur.begynd(LISTER.hel.findIndex((s) => s.id === 'boegerne')); });
  await side.waitForFunction(() => { const t = atomlabTest.introtur.tilstand(); return t.fase === 'kører' && t.id === 'boegerne'; }, null, { polling: 30 });
  const r = await side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const { info } = verden.renderer, i = atomlabTest.introtur;
    const billede = () => new Promise((v) => requestAnimationFrame(v));
    i.pause(true);
    const før = new Set(info.programs.map((p) => p.id)), billeder = info.memory.textures, tid0 = i.tilstand().tid;
    const nye = [];
    for (let t = 1; t <= 16; t++) {
      i.pause(false); i.tilTid(t); i.pause(true);
      await billede(); await billede();
      for (const p of info.programs) if (!før.has(p.id)) { før.add(p.id); nye.push(`${t} s: ${p.type}`); }
    }
    // (Saturn er helt fremme til sidst, så det, der kom for sent før, er tegnet)
    let saturn = 0;
    verden.scene.getObjectByName('introHylde').traverse((o) => { if (o.material?.uniforms?.uSynlig) saturn = o.material.uniforms.uSynlig.value; });
    return { tid0, id: i.tilstand().id, nye, billeder: [billeder, info.memory.textures], saturn };
  });
  tjek('ingen nye shadere, mens hylden vises', r.id === 'boegerne' && r.tid0 < 1 && r.saturn === 1 && r.nye.length === 0, JSON.stringify(r));
  tjek('ingen billeder kommer først i grafikkortet midt i scenen', r.billeder[0] > 40 && r.billeder[1] === r.billeder[0], JSON.stringify(r.billeder));
}

// 2: FXAA (kun med fuld grafik, for ellers bruges komponisten ikke)
const fxaa = (side) => side.evaluate(async () => {
  const s = await import('/js/scene3d.js');
  return { kanter: s.kanterSlags(), id: s.verden.renderer.info.programs.filter((p) => p.name === 'FXAAShader').map((p) => p.id).join() };
});
async function skiftet(browser) {
  const [tur, menu] = await Promise.all(['introtur:kort', 'menu'].map((h) => åbn(browser, h, { width: 320, height: 180 })));
  await tur.waitForFunction(() => atomlabTest.introtur);
  await tur.waitForTimeout(3000);
  const før = await fxaa(tur), uden = await fxaa(menu);
  const bredde = await tur.evaluate(async () => {
    const s = await import('/js/scene3d.js');
    s.skiftKanter('FXAA');
    for (let i = 0; i < 3; i++) await new Promise((v) => requestAnimationFrame(v));
    return s.verden.kanter.material.uniforms.resolution.value.x * s.verden.renderer.domElement.width;
  });
  const efter = await fxaa(tur);
  tjek('i turen er FXAA klar på forhånd, og skiftet bruger den samme shader i skærmens størrelse', før.kanter === 'SMAA' && før.id !== '' && efter.kanter === 'FXAA' && efter.id === før.id && Math.abs(bredde - 1) < 0.01, JSON.stringify([før, efter, bredde]));
  tjek('uden for turen laves FXAA ikke', uden.kanter === 'SMAA' && uden.id === '', JSON.stringify(uden));
}
const [hurtig, fuld] = await Promise.all([chromium.launch({ args: ARGS }), chromium.launch({ args: ARGS, fuldGrafik: true })]);
await Promise.all([hylden(hurtig), skiftet(fuld)]);
tjek('ingen fejl i konsollen', !fejl.length, fejl.slice(0, 5).join(' | '));
await Promise.all([hurtig.close(), fuld.close()]);
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
