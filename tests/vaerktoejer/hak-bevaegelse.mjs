// Bevæger noget sig, mens et hak sker? Optager hvert billede: nye shadere, ventetiden på dem, kameraets flytning, hvor meget der tegnes, og hvilke
// animationer siden kører. Browseren lader, som om den oversætter i baggrunden (langsom-oversaettelse.mjs), som Chrome på Tab A11.
// Brug: node tests/vaerktoejer/hak-bevaegelse.mjs kasser|laasen|toner|bakken|toner-lab|bakken-lab|ild|supernova|neptun|neptun-rejse [ms pr. shader, 150]   (ADRESSE=… foran: en anden udgave)
// toner og bakken: åbner turen fra et link, tager den til ende og trykker så "Udforsk selv" i en ny omgang. "efter" er efter, at scenen kan ses (KORT=1: kun tallene). -lab: turene er taget, og scenen vælges i listen.
// Kig efter: et billede med "nye" eller "vent", hvor kamera > 0, eller hvor noget i scenen flytter sig. En tom, stille scene er i orden.
import { chromium, ADRESSE, ARGS } from '../hjaelp.mjs';
import { langsomOversættelse } from './langsom-oversaettelse.mjs';
const [hvad = 'kasser', ms = '150'] = process.argv.slice(2);
const b = await chromium.launch({ args: ARGS, fuldGrafik: true });
const c = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.3 });
const p = await c.newPage();
p.setDefaultTimeout(120000);
p.on('pageerror', (e) => console.log('pageerror', e.message));
await p.addInitScript(langsomOversættelse, { linse: Number(ms), andre: Number(ms) });
await p.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, { linkProgram, drawElements, drawArrays, drawElementsInstanced, drawArraysInstanced } = P;
  const O = (window.optag = { rk: [], nye: [], tegn: 0, vent: 0 });
  P.linkProgram = function (q) { linkProgram.call(this, q); O.nye.push((q.tekst.match(/#define SHADER_(?:NAME|TYPE) (\S+)/) ?? [0, '?'])[1] + ['OPAQUE', 'USE_SHADOWMAP', 'USE_INSTANCING', 'USE_MAP', 'USE_COLOR', 'DEPTH_PACKING', 'DOUBLE_SIDED', 'FLIP_SIDED'].filter((d) => q.tekst.includes(`#define ${d}`)).map((d) => `+${d.replace('USE_', '').toLowerCase()}`).join('') + ':' + (q.tekst.match(/uniform \w+ ([tu][A-Z]\w+)/g) ?? []).slice(0, 3).map((x) => x.split(' ')[2]).join(',')); };
  for (const [n, f] of Object.entries({ drawElements, drawArrays, drawElementsInstanced, drawArraysInstanced })) P[n] = function (...a) { O.tegn++; return f.apply(this, a); };
});
const optag = () => p.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js');
  while (!verden.kamera) await new Promise((f) => requestAnimationFrame(f));
  const O = window.optag, k = verden.kamera, før = k.position.clone(), nul = performance.now();
  let sidst = nul;
  O.rk = []; O.nye = []; O.tegn = 0; window.langsomHak.length = 0;
  O.kør = true;
  const trin = () => {
    const nu = performance.now();
    O.rk.push({ t: Math.round(nu - nul), ms: Math.round(nu - sidst), nye: O.nye.splice(0), vent: window.langsomHak.splice(0).reduce((s, h) => s + h.ms, 0), kamera: +k.position.distanceTo(før).toFixed(3), tegn: O.tegn, anim: [...new Set(document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName ?? a.transitionProperty))].slice(0, 5).join('+'), note: O.note ?? '', fremme: O.fremme?.() ?? true });
    O.note = ''; O.tegn = 0; sidst = nu; før.copy(k.position);
    if (O.kør) requestAnimationFrame(trin);
  };
  requestAnimationFrame(trin);
});
const vis = async (titel) => {
  const rk = await p.evaluate(() => { window.optag.kør = false; return window.optag.rk; });
  console.log(`\n== ${titel}: ${rk.length} billeder, ${rk.reduce((s, r) => s + r.nye.length, 0)} nye shadere, ${rk.filter((r) => r.nye.length && r.kamera > 0.001).reduce((s, r) => s + r.nye.length, 0)} af dem, mens kameraet flytter sig`);
  let skjult = 0;
  for (const [i, r] of rk.entries()) {
    const nær = rk.slice(Math.max(0, i - 1), i + 2).some((x) => x.nye.length || x.vent || x.note);
    if (!nær) { skjult++; continue; }
    if (skjult) { console.log(`   … ${skjult} billeder`); skjult = 0; }
    console.log(`${String(r.t).padStart(6)} ${String(r.ms).padStart(5)} ms  kamera ${r.kamera.toFixed(3)}  tegn ${String(r.tegn).padStart(3)}  vent ${r.vent}  ${r.note} ${r.nye.length ? `NYE ${r.nye.length}: ${r.nye.join(' | ')}` : ''}  ${r.anim}`);
  }
};
const K = (f, x) => p.evaluate(f, x);
const tur = async (id, stop) => {
  await p.goto(`${ADRESSE}/?test&forloeb=${id}#kvante`);
  await p.waitForFunction((id) => atomlabTest.kvante?.[id === 'kuglen' ? 'kugle' : 'laas'] && atomlabTest.kvante.forløb.trin(), id, { polling: 100 });
  const spol = (s) => K(([id, s]) => { const k = atomlabTest.kvante; (id === 'kuglen' ? k.kugle : k.laas).spol?.(s); }, [id, s]);
  await p.waitForTimeout(6000);
  let nu = await K(() => atomlabTest.kvante.forløb.trin());
  await optag();
  for (let i = 0; i < 60; i++) {
    await K(() => { const n = document.querySelector('#kvante .forløb-linje .fl-næste'); window.optag.note = `næste (${atomlabTest.kvante.forløb.trin()}/${atomlabTest.kvante.forløb.fase()})`; n?.click(); });
    await p.waitForTimeout(300);
    const ny = await K(() => atomlabTest.kvante.forløb.trin());
    if (ny !== nu) {
      await p.waitForTimeout(6000);
      await vis(`${nu} → ${ny}`);
      nu = ny;
      if (ny === stop || !ny) return;
      await optag();
    }
    await spol(12);
    await p.waitForTimeout(600);
  }
  await vis(`nåede ikke længere end ${nu}`);
};
// Atomets toner og Gennem bakken: nye shadere og ventetid, før og efter at scenen kan ses, ved "Udforsk selv" og ved hvert trin i turen
const scenen = async (id, lab) => {
  const del = id === 'bakken' ? 'bakke' : 'toner';
  const tal = async (titel) => {
    const rk = await p.evaluate(() => { window.optag.kør = false; return window.optag.rk; });
    const sum = (l) => `${l.reduce((s, r) => s + r.nye.length, 0)} nye shadere, ventet ${l.reduce((s, r) => s + r.vent, 0)} ms (det største ${Math.max(0, ...l.map((r) => r.vent))} ms), længste billede ${Math.max(0, ...l.map((r) => r.ms))} ms`;
    const før = rk.filter((r) => !r.fremme), efter = rk.filter((r) => r.fremme);
    console.log(`${titel}${før.length ? `\n   før:   ${sum(før)}` : ''}\n   efter: ${sum(efter)}${efter.length && før.length ? `, fremme efter ${efter[0].t} ms` : ''}`);
    if (!process.env.KORT) for (const r of efter) if (r.nye.length || r.vent) console.log(`     ${r.t} ms: ventet ${r.vent}, nye: ${r.nye.join(' | ')}`);
  };
  const åbn = async () => {
    await p.goto(`${ADRESSE}/?test${lab ? '' : `&forloeb=${id}`}#kvante`, { waitUntil: 'commit' });
    await p.evaluate((del) => { window.optag.fremme = () => Boolean(window.atomlabTest?.kvante?.[del]?.synlig()); }, del);
    await optag();
    await p.waitForFunction(() => window.optag.fremme(), null, { polling: 100, timeout: 40000 });
    await p.waitForTimeout(5000);
  };
  if (lab) {
    // Turene er taget: Bænken åbnes, og så vælges scenen i listen
    await p.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { striber: { taget: 1 }, toner: { taget: 1 }, bakken: { taget: 1 } } })));
    await p.goto(`${ADRESSE}/?test#kvante`);
    await p.waitForFunction(() => window.atomlabTest?.kvante?.synlig(), null, { polling: 100, timeout: 40000 });
    await p.waitForTimeout(3000);
    await p.evaluate((del) => { window.optag.fremme = () => Boolean(window.atomlabTest?.kvante?.[del]?.synlig()); }, del);
    const gør = async (titel, f) => { await optag(); await K(f, del); await p.waitForTimeout(5000); await tal(`== ${titel}`); };
    await gør(`${id} fra listen`, (del) => document.querySelector(`#kvante [data-kv-scene="${del}"]`).click());
    if (del === 'toner') {
      await gør('skyen klemmes (dalen)', () => atomlabTest.kvante.toner.sætSky(0.6));
      await gør('"Forfra"', () => document.getElementById('kvtForfra').click());
    } else {
      await gør('proton skydes', () => atomlabTest.kvante.bakke.skydÉn());
      await gør('kugle skydes', () => { atomlabTest.kvante.bakke.slags('kugle'); atomlabTest.kvante.bakke.skydÉn(); });
    }
    await gør('tilbage til bænken', () => document.querySelector('#kvante [data-kv-scene="baenk"]').click());
    await gør(`${id} igen`, (del) => document.querySelector(`#kvante [data-kv-scene="${del}"]`).click());
    return;
  }
  await åbn();
  await tal(`== ${id}: åbnet`);
  await optag();
  await K(() => document.querySelector('#kvante .forløb-linje [data-nav="spring"]').click());
  await p.waitForTimeout(5000);
  await tal('== "Udforsk selv" i trin 1');
  await åbn();
  let nu = await K(() => atomlabTest.kvante.forløb.trin());
  await optag();
  for (let i = 0; i < 40 && nu; i++) {
    await K((del) => { document.querySelector('#kvante .forløb-linje .fl-næste')?.click(); atomlabTest.kvante[del].spol?.(6); }, del);
    await p.waitForTimeout(700);
    const ny = await K(() => atomlabTest.kvante.forløb.trin());
    if (ny === nu) continue;
    await p.waitForTimeout(2500);
    await tal(`== ${nu} → ${ny}`);
    nu = ny;
    await optag();
  }
};
if (/^(toner|bakken)(-lab)?$/.test(hvad)) await scenen(hvad.split('-')[0], hvad.endsWith('-lab'));
else if (hvad === 'kasser') await tur('kuglen', 'kasser');
else if (hvad === 'laasen') await tur('laasen', 'skift');
else {
  const start = { ild: '#ild', supernova: '#kosmos:supernova', neptun: '#solsystem:neptun', 'neptun-rejse': '#solsystem:uranus' }[hvad];
  await p.goto(`${ADRESSE}/?test`);
  await p.waitForFunction(() => window.atomlabTest);
  await p.waitForTimeout(3000);
  if (hvad === 'neptun-rejse') { await K((h) => { location.hash = h; }, start); await p.waitForTimeout(15000); }
  await optag();
  await K(([h, hvad]) => { window.optag.note = 'åbner'; if (hvad === 'neptun-rejse') [...document.querySelectorAll('.sol-klode')].find((x) => x.dataset.id === 'neptun').click(); else location.hash = h; }, [start, hvad]);
  await p.waitForTimeout(15000);
  await vis(hvad);
}
await b.close();
