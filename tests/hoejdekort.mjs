// Højdekort i to bytes (23. december 2026): De formindskede udgaver (mipmaps) regnes af højden selv (js/solsystem/
// hoejdemips.js) og ikke af hver byte for sig, som gav riller i lyset (Olympus Mons, Mount Sharp). Testen laver et glat
// landskab, hvor den øverste byte skifter mange gange, lægger det ind gennem kortkøen (både på én gang og i strimler), og
// sammenligner niveau 1-4 i grafikkortet med det rigtige middel. Så tjekkes, at Three.js' tilstand i gl er uændret, og at
// Mars' eget højdekort har fået de rigtige niveauer.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const b = await chromium.launch({ args: ARGS });
const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const fejl = [];
s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error') fejl.push(m.type() + ': ' + m.text()); });
await s.goto(`${ADRESSE}/?test#solsystem`);
await s.waitForFunction(() => window.atomlabTest?.solsystem);
await s.evaluate(() => atomlabTest.solsystem.vælg('mars'));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen()?.billeder?.().hentet?.højde, null, { timeout: 120000 });

const r = await s.evaluate(async () => {
  const THREE = await import('three');
  const { verden } = await import('/js/scene3d.js');
  const { iGrafikkort } = await import('/js/solsystem/kortkoe.js');
  const { højdeMips } = await import('/js/solsystem/hoejdemips.js');
  const { lager } = await import('/js/solsystem/hent.js');
  const renderer = verden.renderer, gl = renderer.getContext();
  async function kort(B, H, vendt) {
    const c = new OffscreenCanvas(B, H), g = c.getContext('2d'), d = g.createImageData(B, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const h = Math.round(32768 + 9000 * Math.sin(x / 90) * Math.cos(y / 70) + 6 * x), i = 4 * (y * B + x);
      d.data[i] = h >> 8; d.data[i + 1] = h & 255; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    const bm = await createImageBitmap(c, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    bm.vendt = vendt;
    const t = new THREE.Texture(bm);
    t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.format = THREE.RGFormat; t.needsUpdate = true;
    await new Promise((f) => iGrafikkort(t, f));
    return t;
  }
  function læs(tex, i, b2, h2) {
    const fb = gl.createFramebuffer(), p = new Uint8Array(4 * b2 * h2), før = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, i);
    gl.readPixels(0, 0, b2, h2, gl.RGBA, gl.UNSIGNED_BYTE, p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, før); gl.deleteFramebuffer(fb);
    return Float64Array.from({ length: b2 * h2 }, (_, k) => p[4 * k] * 256 + p[4 * k + 1]);
  }
  // Den største forskel (trin af 65.535) mellem niveau 1-4 og det rigtige middel af niveau 0
  function størsteFejl(tex, B, H) {
    let sand = læs(tex, 0, B, H), b2 = B, h2 = H; const ud = [];
    for (let i = 1; i <= 4; i++) {
      const bn = b2 >> 1, hn = h2 >> 1, n = new Float64Array(bn * hn);
      for (let y = 0; y < hn; y++) for (let x = 0; x < bn; x++) { const k = 2 * y * b2 + 2 * x; n[y * bn + x] = (sand[k] + sand[k + 1] + sand[k + b2] + sand[k + b2 + 1]) / 4; }
      const m = læs(tex, i, bn, hn); let e = 0;
      for (let k = 0; k < n.length; k++) e = Math.max(e, Math.abs(m[k] - n[k]));
      ud.push(e); sand = n; b2 = bn; h2 = hn;
    }
    return ud;
  }
  const gltex = (t) => renderer.properties.get(t).__webglTexture;
  const ud = {};
  const lille = await kort(1024, 512, false);
  ud.lille = størsteFejl(gltex(lille), 1024, 512);
  const stort = await kort(4096, 2048, true);
  ud.stort = størsteFejl(gltex(stort), 4096, 2048);
  // Kontrol: grafikkortets egne niveauer har fejlen (ellers tester testen ingenting)
  const bundet = gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D, gltex(lille)); gl.generateMipmap(gl.TEXTURE_2D); gl.bindTexture(gl.TEXTURE_2D, bundet);
  ud.byte = størsteFejl(gltex(lille), 1024, 512);
  // Tilstanden i gl er den samme bagefter
  const tilstand = () => [gl.CURRENT_PROGRAM, gl.DRAW_FRAMEBUFFER_BINDING, gl.READ_FRAMEBUFFER_BINDING, gl.VERTEX_ARRAY_BINDING, gl.ACTIVE_TEXTURE, gl.TEXTURE_BINDING_2D, gl.SAMPLER_BINDING, gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.CULL_FACE, gl.VIEWPORT, gl.COLOR_WRITEMASK].map((x) => gl.getParameter(x));
  const før = tilstand(); gl.getError();
  ud.kunne = højdeMips(gl, gltex(lille), 1024, 512);
  const efter = tilstand();
  ud.ens = før.every((x, i) => (x?.length ? String(x) === String(efter[i]) : x === efter[i]));
  ud.glFejl = gl.getError();
  lille.dispose(); stort.dispose();
  // Mars' eget højdekort (2k i testene)
  const m = [...lager].find(([n]) => /^mars-hoejde-/.test(n))[1].tekstur;
  ud.mars = størsteFejl(gltex(m), m.image.width, m.image.height);
  return ud;
});
tjek('et almindeligt højdekort: niveau 1-4 er højst 2 trin fra det rigtige middel', Math.max(...r.lille) <= 2, r.lille.join());
tjek('et stort højdekort i strimler: det samme', Math.max(...r.stort) <= 2, r.stort.join());
tjek('kontrol: grafikkortets egne niveauer er over 60 trin forkerte', Math.max(...r.byte) > 60, r.byte.join());
tjek('gl er uændret bagefter, og der er ingen fejl', r.kunne && r.ens && r.glFejl === 0, JSON.stringify(r));
tjek('Mars\' højdekort har de rigtige niveauer', Math.max(...r.mars) <= 2, r.mars.join());
tjek('ingen fejl i konsollen', fejl.length === 0, fejl.slice(0, 3).join(' | '));
console.log(`\n${ok} OK, ${dårlig} fejl`);
await b.close();
process.exit(dårlig ? 1 : 0);
