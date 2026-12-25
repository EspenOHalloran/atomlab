// Rå billeder til forsidens runde vinduer (forslag B): ét motiv pr. verden, taget i programmets egne scener uden knapper og stjerner.
//   UD=mappe node tests/vaerktoejer/verden-billeder.mjs [verden …]     (uden navne: alle syv, ca. 1 minut)
//   python3 billeder/verdener/lav_vinduer.py <mappe> [kontaktark.jpg]   beskærer dem ens til billeder/verdener/<verden>.webp
// Kameraet holdes hvert billede (hold), for delene flytter selv kameraet, og Molekyler og Liv skifter tegning efter afstanden.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
const UD = process.env.UD ?? '.';
const HOLD = `
  const V = (await import('/js/scene3d.js')).verden, T = window.atomlabTest;
  const vent = (ms) => new Promise((r) => setTimeout(r, ms));
  const hold = (x, y, z, tx, ty, tz, fov) => {
    const himmel = V.scene.children[V.scene.children.findIndex((c) => c.type === 'AmbientLight') + 1];
    Object.assign(V.styring, { autoRotate: false, enableDamping: false, minDistance: 0, maxDistance: 1e9 });
    V.opdateringer.add(() => {
      V.målAfstand = null;
      himmel.visible = false;
      for (const c of V.scene.children) if (c.type === 'Points') c.visible = false;
      V.kamera.clearViewOffset();
      Object.assign(V.kamera, { aspect: innerWidth / innerHeight, fov });
      V.kamera.position.set(x, y, z);
      V.styring.target.set(tx, ty, tz);
      V.kamera.updateProjectionMatrix();
      V.styring.update();
    });
  };`;
const BILLEDER = {
  kerner: ['reaktor', 'hold(3.8, 5, 15.8, 0, 0, 0, 30)'], // urankernen
  atomer: ['vaerksted', "const K = document.getElementById('knapVisning'); (await import('/js/vaerksted.js')).åbnGrundstof(10); T.vaerksted.spol(6); K.click(); T.vaerksted.spol(4); hold(15, 9, 27, 0, 0, 0, 29)"], // neon som elektronsky (med ringe lignede det atomet midt på forsiden)
  kemi: ['ild', 'hold(0, 1.7, 13, 0, 0.55, 0, 30)'], // stearinlyset
  liv: ['liv', "T.liv.gåTil('stige'); await vent(3000); hold(0, 0, 110, 0, 0, 0, 31)"], // DNA-stigen (tættere på end ca. 100 bliver den til atomer)
  elektricitet: ['strom', 'await vent(4000); T.strom.tænd(true); T.strom.visFelt(false); T.strom.spol(3); hold(8, 11.5, 16, 0.2, 2, 0.4, 30)'], // Ørsteds nål
  rummet: ['solsystem', "T.solsystem.vælg('saturn'); await vent(4500); const v = 20 * Math.PI / 180; hold(64 * Math.cos(v), 0, 64 * Math.sin(v), 0, 0, 0, 34)"], // Saturn, så ringene er hele (planetens skygge ligger bag den)
  biblioteket: ['opdagelser', `const s = document.createElement('style'); s.textContent = 'body * { visibility: hidden } canvas { display: none } body { background: #04060f !important } #opdHylde, #opdHylde * { visibility: visible } #opdHylde { transform: perspective(900px) translate3d(150px, 100px, 90px) rotateY(20deg) }'; document.head.append(s)`, { width: 1300, height: 800 }, 2], // Galileis bog på hylden, set lidt fra siden
};
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const kø = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BILLEDER);
const arbejder = async () => {
  for (let v; (v = kø.shift());) {
    const [del, js, viewport = { width: 1000, height: 1000 }, deviceScaleFactor = 1] = BILLEDER[v];
    const ctx = await b.newContext({ viewport, deviceScaleFactor });
    const p = await ctx.newPage();
    p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => console.log(v, 'pageerror', e.message));
    // Et grundstof skal være opdaget, før man kan hoppe til det
    await p.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: Array.from({ length: 118 }, (_, i) => i + 1), forløb: {} })));
    try {
      await p.goto(`${ADRESSE}/?test#${del}`);
      await p.waitForTimeout(2500);
      await p.evaluate(`(async () => { ${HOLD} ${js} })()`);
      await p.waitForTimeout(4500);
      if (del !== 'opdagelser') await p.addStyleTag({ content: 'body > *:not(canvas), body > * * { visibility: hidden !important; }' });
      await p.screenshot({ path: `${UD}/${v}.png` });
      console.log(v, 'færdig');
    } catch (e) { console.log(v, 'fejl', e.message.split('\n')[0]); }
    await ctx.close();
  }
};
await Promise.all([arbejder(), arbejder(), arbejder()]);
await b.close();
