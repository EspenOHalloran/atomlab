// Stå på Mars på tablet (G1 trin 3, forslag H i docs/plan-grafik.md): Kun de stykker af landskabets net, der ses, tegnes,
// og mens dagen går, regnes skyggerne groft (halv opløsning), og skarpt igen, når tiden står stille. Ved randen ved
// Jezero (intet foto). Pc'en tjekkes i landskab.mjs.
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const b = await chromium.launch({ args: ARGS });
const s = await (await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true })).newPage();
s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error') fejl.push(m.type() + ': ' + m.text()); });
await s.goto(`${ADRESSE}/?test#solsystem`);
await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await s.evaluate(() => document.querySelector('#solsystem .kosmos-valg[data-id="mars"]').click());
await s.waitForFunction(() => atomlabTest.solsystem.valgt() === 'mars' && atomlabTest.solsystem.fænomen()?.billeder?.().hentet.kort, null, { timeout: 60000, polling: 200 });
const fm = (f, a) => s.evaluate(f, a);
const stå = () => fm(() => atomlabTest.solsystem.fænomen().stå());
const hop = async () => { await fm(() => atomlabTest.solsystem.fænomen().hop()); await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().tur().flyver, null, { polling: 100 }); };

await fm(() => atomlabTest.solsystem.fænomen().ståPå('randen'));
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander && atomlabTest.solsystem.fænomen().stå().skygger === 1, null, { timeout: 30000, polling: 100 }).catch(() => {});
let t = await stå();
tjek('tablet: står ved randen, og nettet er delt i 16 stykker (testene har et mindre net)', t.står && t.sted === 'randen' && t.stykker?.[1] === 16, JSON.stringify({ sted: t.sted, net: t.net, stykker: t.stykker }));

// Kun de stykker, der ses
// (der ventes på et billede, der er tegnet efter kig, for under belastning kan der gå et stykke tid)
const tegnet = async (k, v, alle) => {
  await fm(([k, v]) => atomlabTest.solsystem.fænomen().kig(k, v), [k, v]);
  await s.waitForFunction((alle) => (atomlabTest.solsystem.fænomen().stå().stykker[0] === 16) === alle, alle, { timeout: 10000, polling: 100 }).catch(() => {});
  return (await stå()).stykker[0];
};
const vandret = await tegnet(90, 0, false);
tjek('kigger man vandret, tegnes kun nogle af stykkerne (3-7 af 16)', vandret >= 3 && vandret <= 7, String(vandret));
const andenVej = await tegnet(270, 5, false);
tjek('også den anden vej', andenVej >= 3 && andenVej <= 7, String(andenVej));
const ned = await tegnet(90, -85, true);
tjek('kigger man lodret ned, tegnes alle 16', ned === 16, String(ned));

// Skyggerne, mens dagen går
await fm(() => atomlabTest.solsystem.fænomen().kig(90, 0));
tjek('før ▶: skyggerne er skarpe', (await stå()).groveSkygger === false);
await s.click('#solsystemTid button[data-tid="spil"]');
const grove = await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().groveSkygger, null, { timeout: 20000, polling: 100 }).then(() => true).catch(() => false);
tjek('▶ (dagen går): skyggerne regnes groft', grove);
await s.click('#solsystemTid button[data-tid="pause"]');
const skarpe = await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().groveSkygger, null, { timeout: 20000, polling: 100 }).then(() => true).catch(() => false);
t = await stå();
tjek('⏸: skyggerne regnes skarpt igen', skarpe && t.skygger === 1, JSON.stringify({ grove: t.groveSkygger, skygger: t.skygger }));
// G1 trin 3, del 3: skyggerne regnes i strimler (et lag over flere billeder), når Solen har flyttet sig
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().regner, null, { timeout: 30000, polling: 100 }).catch(() => {});
t = await stå();
tjek('de skarpe skygger er regnet i strimler (flere billeder pr. lag)', !t.regner && t.strimler > 1, JSON.stringify({ regner: t.regner, strimler: t.strimler }));

// Hakkene på Mars (28. december 2026, målingen 26. december på Tab A11): Der laves ingen nye shadere, mens kameraet
// flyver ned, eller efter at tæppet er begyndt at tone ud, og hjalp den lave skarphed før, er den der fra tæppet og ned
// (som i maaner-tablet.mjs: lad som om browseren kan oversætte shadere i baggrunden, som Chrome på Tab A11)
await s.addInitScript(() => {
  const org = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) {
    const gl = org.call(this, t, ...a);
    if (gl && t === 'webgl2' && !gl.prøveBaggrund) {
      gl.prøveBaggrund = true;
      const ext = gl.getExtension.bind(gl), param = gl.getProgramParameter.bind(gl);
      gl.getExtension = (n) => (n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91b1 } : ext(n));
      gl.getProgramParameter = (p, n) => (n === 0x91b1 ? true : param(p, n));
    }
    return gl;
  };
});
await s.evaluate(() => localStorage.setItem('atomlabSkarphedLav', '["Stå på Mars"]'));
await s.reload();
await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await s.evaluate(() => atomlabTest.solsystem.vælg('mars'));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen()?.stå, null, { timeout: 60000, polling: 100 });
await s.waitForTimeout(1500); // (Mars' egne shadere er lavet)
await s.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  const f = atomlabTest.solsystem.fænomen(), l = globalThis.hakLog = { ned: 0, ventede: 0, lander: 0, skarp: null };
  const antal = () => verden.renderer.info.programs.length;
  let før = antal(), rum = null;
  const kig = () => {
    const nu = f.stå(), n = antal(), p = verden.kamera.position.clone().sub(verden.styring.target);
    const flyver = rum && p.distanceTo(rum) > 1e-6 * p.length();
    rum = p;
    if (n > før) l[nu.står ? 'lander' : flyver ? 'ned' : 'ventede'] += n - før;
    før = n;
    if (nu.lander && l.skarp === null) l.skarp = f.skarphed().test().tilstand;
    if (!l.slut) requestAnimationFrame(kig);
  };
  kig();
  f.ståPå('naukluft');
});
await s.waitForFunction(() => { const x = atomlabTest.solsystem.fænomen().stå(); return x.står && !x.lander; }, null, { timeout: 60000, polling: 100 });
await s.waitForTimeout(1500);
const hak = await s.evaluate(() => { hakLog.slut = true; return hakLog; });
tjek('Mars, Naukluft: ingen nye shadere, mens kameraet flyver ned, de laves, når det står stille, og ingen efter det første billede af landskabet', hak.ned === 0 && hak.ventede >= 3 && hak.lander === 0, JSON.stringify(hak));
tjek('Mars: den lave skarphed, der hjalp før, er der fra landingens start', hak.skarp === 'lav', JSON.stringify(hak));

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig ? 1 : 0);
