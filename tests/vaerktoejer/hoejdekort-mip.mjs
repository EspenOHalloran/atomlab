// Prikker i lyset fra højdekortene (spor Solsystemet, 23. december 2026, docs/erfaringer/rodaarsager-grafik.md): samme
// billede med tre slags formindskede udgaver (mipmaps) af højdekortene i to bytes, taget i samme kørsel (ikke en test):
//   byte (grafikkortets egne: hver byte afrundet for sig), uden (ingen) og hoejde (regnet af højden selv).
// Kør: node tests/vaerktoejer/hoejdekort-mip.mjs <planet> <sted ...>, fx merkur stop1 pol. STR=1180x820 TOUCH=1 som tablet.
// Stederne står i STEDER. FLIMMER=1 flytter også kameraet i små skridt og skriver, hvor meget billedet ændrer sig pr. skridt.
// Billederne lægges i tests/billeder/hoejdekort/ som <planet>-<sted>-<udgave>.png og <planet>-<sted>-x3.png: det sted, hvor
// "byte" og "hoejde" er mest forskellige, forstørret tre gange (byte, uden, hoejde fra venstre). Tal: gråtoner af 255.
import { chromium, ADRESSE, ARGS, billedmappe } from '../hjaelp.mjs';
const UD = billedmappe('hoejdekort');
const [planet, ...steder] = process.argv.slice(2);
const [B, H] = (process.env.STR ?? '1280x800').split('x').map(Number), touch = process.env.TOUCH === '1';
const UDGAVER = ['byte', 'uden', 'hoejde'];
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const s = await (await b.newContext({ viewport: { width: B, height: H }, hasTouch: touch, isMobile: touch })).newPage();
s.setDefaultTimeout(600000);
const fejl = [];
s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.text().slice(0, 300)); });
// Alle teksturer i RG8 med mipmaps (højdekortene) findes ved at lytte på texStorage2D
await s.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, storage = P.texStorage2D, slet = P.deleteTexture;
  const kort = new Map(); // tekstur → { gl, w, h }
  P.texStorage2D = function (mål, n, f, w, h) {
    storage.call(this, mål, n, f, w, h);
    if (f === this.RG8 && mål === this.TEXTURE_2D && n > 1) kort.set(this.getParameter(this.TEXTURE_BINDING_2D), { gl: this, w, h });
  };
  P.deleteTexture = function (t) { kort.delete(t); slet.call(this, t); };
  // Sæt udgaven på alle højdekort, der ligger i grafikkortet
  window.mipUdgave = async (ny) => {
    const { højdeMips } = await import('/js/solsystem/hoejdemips.js');
    for (const [t, { gl, w, h }] of kort) {
      const før = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, ny === 'uden' ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
      if (ny === 'byte') gl.generateMipmap(gl.TEXTURE_2D);
      if (ny === 'hoejde' && !højdeMips(gl, t, w, h)) console.error('højdeMips kunne ikke');
      gl.bindTexture(gl.TEXTURE_2D, før);
      const e = gl.getError(); if (e) console.error('GL-fejl ' + e);
    }
    return [...kort.values()].map((k) => `${k.w}×${k.h}`).join(' ');
  };
  const alm = window.requestAnimationFrame.bind(window);
  window.billeder = (n) => new Promise((ok) => { const f = () => (n-- > 0 ? alm(f) : ok()); alm(f); });
});
await s.goto(`${ADRESSE}/?test#solsystem`);
await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
const f = (fn, a) => s.evaluate(fn, a);
const F = (n, ...a) => f(([n, a]) => atomlabTest.solsystem.fænomen()[n](...a), [n, a]);
const vent = (fn, a) => s.waitForFunction(fn, a, { polling: 250 });
await f((p) => atomlabTest.solsystem.vælg(p), planet);
await vent((p) => { const t = atomlabTest.solsystem; const f = t.valgt() === p && t.fænomen(); return f && (!f.billeder || Object.values(f.billeder().hentet ?? {}).every(Boolean)); }, planet);
await f(() => atomlabTest.paneler.skiftKunGrafik('solsystem', true));
await f(() => atomlabTest.solsystem.sætTid('pause'));
// Kameraet må ikke dreje af sig selv, ellers er de tre billeder ikke ens
await f(async () => { const { verden } = await import('/js/scene3d.js'); Object.defineProperty(verden.styring, 'autoRotate', { get: () => false, set() {} }); });

const flyvFærdig = async () => { await s.waitForTimeout(400); await F('hop'); await vent(() => !atomlabTest.solsystem.fænomen().tur().flyver); };
// Et sted: 'stop3' (flybyens stop), 'gå:<id>' (stedet fra træet), eller et af planetens egne i EGNE
const EGNE = {
  merkur: {
    hel: async () => {},
    caloris: async () => { await F('solOver', 31.6, 162, 12, 270); await F('kigPå', 31.6, 162, 1400, 50, 180); },
    nord: async () => { await F('solOver', 85.8, 62.9, 12, 200); await F('kigPå', 85.8, 62.9, 500, 30, 180); },
    polen: async () => { await F('solOver', 89, 60, 15, 200); await F('kigPå', 89.5, 60, 900, 45, 180); },
    sydpol: async () => { await F('solOver', -86, 0, 12, 30); await F('kigPå', -86, 0, 900, 40, 0); },
    slette: async () => { await F('solOver', 40, 162, 8, 270); await F('kigPå', 40, 162, 900, 40, 180); },
  },
  mars: { hel: async () => {}, kant: async () => { await F('vend', -160); } },
  pluto: {
    hel: async () => {},
    hjertet: async () => F('kigPå', 19.5, 178.7, 1500, 40, 180),
    bjerge: async () => F('kigPå', -15.6, 177.4, 400, 20, 0),
    slette: async () => F('kigPå', 25, 175, 700, 35, 180),
  },
  jorden: {
    hel: async () => {},
    // Månen ved første kvarter: skyggegrænsen går midt over forsiden (det store højdekort hentes først dér)
    maanen: async () => {
      await F('sætTid', Date.parse('2026-11-17T18:00Z')); await f(() => atomlabTest.solsystem.sætTid('pause'));
      await f(() => atomlabTest.solsystem.gåTil('månen')); await s.waitForTimeout(400); await F('hop');
      await vent(() => atomlabTest.solsystem.fænomen().ditLys().højde >= 4096);
    },
  },
};
// Mars, stående: 'stå:<sted>:<kompas>:<vinkel>:<tid>'. Månerne, stående (planet staamaaner): '<måne>:<kompas>:<vinkel>'.
// Skyggerne og de lukkede dale (AO) er regnet én gang, så dem viser billedet ikke forskellen på.
async function stå(sted, kompas, vinkel, tid) {
  if (!(await F('stå'))?.står) {
    await F('ståPå', sted); await s.waitForTimeout(500); await F('hop');
    await vent(() => atomlabTest.solsystem.fænomen().stå().står); await F('hop');
    await vent(() => !atomlabTest.solsystem.fænomen().stå().lander);
    await f(() => atomlabTest.solsystem.trykPå('Roverens foto')); // (fotoet dækker ellers landskabet)
  }
  await F('sætTid', +tid); await F('kig', +kompas, +vinkel);
  await vent(() => atomlabTest.solsystem.fænomen().stå().skygger === 1);
}
let påMåne = null;
async function ståMåne(måne, kompas, vinkel) {
  if (påMåne !== måne) {
    await vent(() => atomlabTest.solsystem.fænomen().klar?.() ?? true);
    if (måne !== 'europa' || påMåne) {
      await f((m) => atomlabTest.solsystem.fænomen().rejsTil(m), måne);
      await vent((m) => { const x = atomlabTest.solsystem.fænomen(); x.hop(); return x.måne() === m && x.tilstand() === 'kredsløb' && x.klar(); }, måne);
    }
    await F('land1');
    await vent(() => { const x = atomlabTest.solsystem.fænomen(); x.hop(); return x.stillet(); });
    await F('målDel', 'fontæner', false); // (de bevæger sig og ville tælle med)
    påMåne = måne;
  }
  await F('kig', +kompas, +vinkel, 1);
  await vent(() => { const l = atomlabTest.solsystem.fænomen().land(); return l?.skygger === 1 && !l.regner; });
}
// Vesta og Ceres (planet asteroider): '<sted>', fx vesta, ceres
async function klode(sted) {
  await F('gå', sted);
  for (let i = 0; i < 3; i++) { await f(() => atomlabTest.solsystem.fænomen().dyk.hop()); await s.waitForTimeout(200); }
  await vent(() => { const t = atomlabTest.solsystem.fænomen().klode.tilstand(); return t.tabel && t.kort && t.net === 2; });
}
async function gåTil(sted) {
  if (sted.startsWith('stå:')) { await stå(...sted.split(':').slice(1)); return; }
  if (planet === 'staamaaner') { await ståMåne(...sted.split(':')); return; }
  if (planet === 'asteroider') { await klode(sted); return; }
  if (EGNE[planet]?.[sted]) { await EGNE[planet][sted](); return; }
  if (/^stop\d+$/.test(sted) && planet !== 'mars') await F('flybyTil', Number(sted.slice(4)) - 1);
  else await f((id) => atomlabTest.solsystem.gåTil(id), sted.replace('gå:', ''));
  await flyvFærdig();
  await vent(() => Object.values(atomlabTest.solsystem.fænomen().lokalt?.() ?? atomlabTest.solsystem.fænomen().billeder().lokalt ?? {}).every((l) => !l.aktiv || Object.values(l.hentet ?? { a: l.højde !== false }).every(Boolean)));
}
// To billeder sammenlignet: middel, procent over 4 og stedet (x, y), hvor de er mest forskellige i et felt på 200 × 130
const forskel = (a, b2) => f(async ([a, b]) => {
  const læs = async (x) => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
  const [X, Y] = [await læs(a), await læs(b)], x = X.data, y = Y.data, w = X.width, h = X.height;
  let sum = 0, over = 0, maks = 0;
  const FB = 200, FH = 130, felt = new Map();
  for (let i = 0; i < x.length; i += 4) {
    const d = (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2])) / 3; sum += d; if (d > 4) over++; if (d > maks) maks = d;
    const p = i / 4, n = Math.floor((p % w) / (FB / 2)) + 1000 * Math.floor(Math.floor(p / w) / (FH / 2));
    felt.set(n, (felt.get(n) ?? 0) + d * d);
  }
  let bedst = 0, sted = [0, 0];
  for (const [n, v] of felt) { const v4 = v + (felt.get(n + 1) ?? 0) + (felt.get(n + 1000) ?? 0) + (felt.get(n + 1001) ?? 0); if (v4 > bedst) { bedst = v4; sted = [Math.min(w - FB, (n % 1000) * FB / 2), Math.min(h - FH, Math.floor(n / 1000) * FH / 2)]; } }
  return { middel: +(sum / (w * h)).toFixed(2), procent: +(100 * over / (w * h)).toFixed(1), maks: Math.round(maks), sted };
}, [a, b2]);
for (const sted of steder) {
  await gåTil(sted);
  // Vent, til billedet står stille (ankomsten, kameraet, skyggerne og kortene er færdige)
  for (let i = 0, før = null; i < 40; i++) {
    await s.waitForTimeout(1500);
    const nu = (await s.screenshot()).toString('base64');
    if (før && (await forskel(før, nu)).middel < 0.03) break;
    før = nu;
  }
  const bil = {};
  for (const u of UDGAVER) {
    const kortene = await f((u) => mipUdgave(u), u);
    if (u === 'byte') console.log(planet, sted, 'højdekort:', kortene || 'INGEN');
    await f(() => billeder(4));
    bil[u] = (await s.screenshot({ path: `${UD}/${planet}-${sted.replaceAll(':', '-')}-${u}.png` })).toString('base64');
  }
  await f((u) => mipUdgave(u), 'byte'); await f(() => billeder(4));
  const igen = (await s.screenshot()).toString('base64');
  const støj = await forskel(bil.byte, igen), bh = await forskel(bil.byte, bil.hoejde), uh = await forskel(bil.uden, bil.hoejde);
  console.log(planet, sted, 'støj', støj.middel, '| byte→højde', JSON.stringify(bh), '| uden→højde', JSON.stringify(uh));
  const [x, y] = process.env.UDSNIT ? process.env.UDSNIT.split(',').map(Number) : bh.sted;
  const x3 = await f(async ([liste, x, y]) => {
    const c = new OffscreenCanvas(200 * 3 * 3 + 20, 130 * 3), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, c.height);
    for (const [n, d] of liste.entries()) { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); g.drawImage(i, x, y, 200, 130, n * 610, 0, 600, 390); }
    const bl = await c.convertToBlob(); const u = new Uint8Array(await bl.arrayBuffer()); let t = ''; for (const v of u) t += String.fromCharCode(v); return btoa(t);
  }, [UDGAVER.map((u) => bil[u]), x, y]);
  (await import('node:fs')).writeFileSync(`${UD}/${planet}-${sted.replaceAll(':', '-')}-x3.png`, Buffer.from(x3, 'base64'));
  if (process.env.FLIMMER === '1') {
    // Kameraet drejer 0,1° pr. skridt om målet: hvor meget ændrer billedet sig fra det ene skridt til det næste?
    for (const u of UDGAVER) {
      await f((u) => mipUdgave(u), u);
      let før = null, sum = 0, over = 0; const N = 6;
      for (let i = 0; i <= N; i++) {
        await f(async (g) => { const { verden } = await import('/js/scene3d.js'); const k = verden.kamera, m = verden.styring.target; k.position.sub(m).applyAxisAngle(k.up, g).add(m); }, i ? 0.1 * Math.PI / 180 : 0);
        await f(() => billeder(3));
        const nu = (await s.screenshot()).toString('base64');
        if (før) { const d = await forskel(før, nu); sum += d.middel; over += d.procent; }
        før = nu;
      }
      await f(async (g) => { const { verden } = await import('/js/scene3d.js'); const k = verden.kamera, m = verden.styring.target; k.position.sub(m).applyAxisAngle(k.up, g).add(m); }, -N * 0.1 * Math.PI / 180);
      console.log(' ', 'flimmer', u, (sum / N).toFixed(3), `${(over / N).toFixed(2)} %`);
    }
  }
}
console.log(fejl.length ? fejl.slice(0, 5).join('\n') : 'ingen fejl i konsollen');
await b.close();
