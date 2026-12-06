// "Stå på månerne" (spor Måner, L1, docs/drejebog-maaner-landing.md): himlen over Conamara i Node (Jupiter lavt mod vest
// og 12,2° bred, Solen bag Jupiter ved ca. kl. 17, Jupiters fase), lagene (findes og er små), teksterne og listen, og i
// browseren: fænomenet åbner på isen (near 0,3 m, gløden slået fra, Jupiters kort hentet), knapperne (klokken og "Solen
// bag Jupiter"), formørkelsen, Europas skygge på Jupiter før solopgang, kikkerten, at kameraet sættes tilbage bagefter,
// og at konsollen er uden fejl.
import { statSync, readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { STEDER, DØGN, EUROPA, SIDE, KNAP, TAL, solRetning, jupiterSet, højdeOgKompas, dækket, formørkelsenStarter, jupiterFase, klokken } from '../js/data/maaner/staamaaner.js';
import { FÆNOMEN_IDER } from '../js/data/faenomener.js';
const UD = billedmappe('maaner');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ST = STEDER.europa;

// ---------- Uden browser ----------
{
  const ids = FÆNOMEN_IDER.solsystem;
  tjek('staamaaner står lige efter landhuygens i FÆNOMEN_IDER', ids[ids.indexOf('landhuygens') + 1] === 'staamaaner', ids.join());
  // Jupiter: ca. 3,7° over horisonten mod vest (kompas ca. 269°) og 12,2° bred
  const j = jupiterSet(ST);
  const jh = højdeOgKompas(j.retning);
  const bredde = (2 * j.halv * 180) / Math.PI;
  tjek('Jupiter står ca. 3,7° over horisonten mod vest og er 12,2° bred', jh.højde > 3 && jh.højde < 4.5 && Math.abs(jh.kompas - 269.4) < 1 && Math.abs(bredde - 12.2) < 0.1, JSON.stringify([jh, bredde]));
  // Solen: op i øst ved ca. kl. 6, højest ved kl. 12, og et døgn er ca. 3,55 jorddøgn
  const sol = (t) => højdeOgKompas(solRetning(ST, t));
  tjek('Solen står op i øst ved ca. kl. 6, står højest kl. 12 (ca. 81°), og et døgn er ca. 3,55 jorddøgn', Math.abs(sol(6).højde) < 1.5 && Math.abs(sol(6).kompas - 90) < 3 && sol(12).højde > 80 && sol(7).højde > 13 && sol(7).højde < 16
    && Math.abs(DØGN - 3.554) < 0.002 && Math.abs(EUROPA.omløb - 3.551) < 0.001, JSON.stringify([sol(6), sol(7), sol(12), DØGN]));
  // Formørkelsen: Solen rører Jupiter ved ca. kl. 17,3 ca. 10° oppe, er helt dækket lidt senere og kommer ikke frem igen
  // over horisonten
  const fs = formørkelsenStarter(ST);
  let fremIgen = false;
  for (let t = fs + 0.3; t < 18.5; t += 0.01) if (dækket(ST, t) < 1 && sol(t).højde > 0) fremIgen = true;
  tjek('Solen går bag Jupiter ved ca. kl. 17,3 ca. 10° oppe, er helt væk lidt efter og kommer ikke frem igen, før den er gået ned', fs > 17 && fs < 17.6 && sol(fs).højde > 8 && sol(fs).højde < 12 && dækket(ST, fs + 0.1) === 1 && !fremIgen, JSON.stringify([fs, sol(fs)]));
  // Jupiters fase: næsten fuld om morgenen (Solen bag os), en tynd segl lige før formørkelsen, fuld lige før solopgang
  tjek('Jupiters fase: næsten fuld kl. 7, tynd før formørkelsen og fuld ved ca. kl. 5,75 (Europas skygge midt på)', jupiterFase(ST, 7) > 0.95 && jupiterFase(ST, fs - 0.2) < 0.05 && jupiterFase(ST, 5.75) > 0.999, [7, fs - 0.2, 5.75].map((t) => jupiterFase(ST, t).toFixed(4)).join());
  tjek('klokken som tekst: 07:00, 17:30 og 05:45', klokken(7) === '07:00' && klokken(17.5) === '17:30' && klokken(5.75) === '05:45');
  // Lagene: findes, JSON'en passer, og alle fire lag (uden -lille) fylder under 6 MB (højst ca. 15 MB pr. måne)
  const mappe = new URL('../billeder/solsystem/maaner-landskab/', import.meta.url);
  const data = JSON.parse(readFileSync(new URL(ST.json, mappe), 'utf8'));
  let bytes = 0, findes = true;
  for (const L of Object.values(data.lag)) for (const f of [L.højde, L.foto, L.højde.replace('.png', '-lille.png'), L.foto.replace('.jpg', '-lille.jpg')]) {
    try { const s = statSync(new URL(f, mappe)).size; if (!f.includes('-lille')) bytes += s; } catch { findes = false; }
  }
  tjek('lagene: fire lag med højder og fotos (og -lille), stedet er Conamara, og de fylder under 6 MB', Object.keys(data.lag).join() === '0,1,2,3' && findes && bytes < 6e6 && data.sted.bredde === ST.bredde && data.sted.længde === ST.længde && data.hMaks > 50 && data.hMaks < 200, `${bytes} ${findes}`);
  const kilder = readFileSync(new URL('../billeder/solsystem/KILDER.md', import.meta.url), 'utf8');
  tjek('KILDER.md har rækken for lagene på Europa (Bland 2021 og de to mosaikker)', /maaner-landskab\/europa[\s\S]*Bland[\s\S]*12ESCHAOS_01[\s\S]*E6ESBRTPLN01/.test(kilder));
  // Teksterne: Kort højst tre sætninger, fire spørgsmål, knappen i spørgsmålet om formørkelsen og Ærligt talt om tegningen
  tjek('siden: Kort højst tre sætninger, fire spørgsmål (et med knappen "Solen bag Jupiter"), fire tal, credit og Ærligt talt om højderne og strålingen', SIDE.kort.split(/\.\s/).length <= 3 && SIDE.emner.length === 4 && SIDE.emner.some((e) => e.tekst.includes(KNAP.formørkelse))
    && TAL.length === 4 && /NASA\/JPL\/USGS/.test(SIDE.billeder) && /tegnet af os/.test(SIDE.ærligt) && /Strålingen/.test(SIDE.ærligt) && SIDE.videre.length === 2);
}

// ---------- I browseren ----------
if (!process.argv.includes('--uden-browser')) {
  const browser = await chromium.launch({ args: ARGS });
  const side = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const konsol = [];
  side.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  side.on('pageerror', (e) => konsol.push(e.message));
  await side.goto(`${ADRESSE}?test#solsystem`);
  await side.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
  const før = await side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { near: verden.kamera.near, glød: verden.glød?.enabled ?? null }; });
  await side.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
  const f = (kode, a) => side.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const vent = (kode, a, ms = 60000) => side.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 100 });
  await vent((t) => t.vist?.() && t.land()?.skygger === 1 && !t.land().regner, null, 120000);

  // Ankomsten: på isen i øjenhøjde, near 0,3 m, gløden slået fra, klokken står stille (kl. 6,6), Jupiters kort er hentet
  const k = await f((t) => t.kamera());
  const l = await f((t) => t.land());
  const tid = await side.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  tjek('ankomsten: på isen i 1,7 m, near 0,3 m, gløden slået fra, eksponeringen tilpasset, og klokken står stille', t0(k) && Math.abs(k.near - 0.0003) < 1e-9 && k.glød === false && k.eksponering > 0.3 && k.eksponering < 1.5 && tid === 'pause', JSON.stringify([k, tid]));
  function t0(k) { return Math.abs(k.højde - 1.7) < 0.05 && Math.abs(k.kompas - ST.blik) < 3 && Math.abs(k.vinkel - ST.vinkel) < 2; }
  tjek('himlen: kl. 6,6, Solen ca. 9° oppe i øst, Jupiter (kortet hentet) ca. 3,7° oppe mod vest og 12,2° bred og næsten fuld', Math.abs(l.klokke - ST.klokke) < 1e-6 && Math.abs(l.solHøjde - 8.9) < 1 && Math.abs(l.solKompas - 91.4) < 3 && l.jupiterKort
    && Math.abs(l.jupiterHøjde - 3.7) < 0.3 && Math.abs(l.jupiterKompas - 269.4) < 1 && Math.abs(l.jupiterBredde - 12.2) < 0.1 && l.fase > 0.95 && l.solSynlig === 1, JSON.stringify(l));
  await side.screenshot({ path: `${UD}/staa-europa.png` });

  // Knapperne: klokken i Styr-boksen og "Solen bag Jupiter" i bjælken
  const knapper = await side.evaluate(() => window.atomlabTest.solsystem.knapper());
  const styr = await side.evaluate(() => window.atomlabTest.solsystem.styr());
  tjek('knapperne: "🌑 Solen bag Jupiter" i bjælken og skyderen "Klokken på Europa" i Styr-boksen', knapper.includes(KNAP.formørkelse) && styr.some((s) => s.navn === KNAP.klokke), JSON.stringify([knapper, styr]));

  // Kikkerten: zoom 4 gør Jupiter større på skærmen (zoom), og blikket kan drejes mod Jupiter
  await f((t) => t.kig(269.4, 3.7, 4));
  const kik = await f((t) => t.kamera());
  tjek('kikkerten: blikket mod Jupiter med zoom 4', Math.abs(kik.zoom - 4) < 0.01 && Math.abs(kik.kompas - 269.4) < 1, JSON.stringify(kik));
  await f((t) => t.kig(269.4, 3.7, 1));

  // Formørkelsen: knappen stiller klokken lidt før og lader dagen gå (▶). Lidt efter starten er Solen dækket, og
  // eksponeringen går op (isen lyses kun af stjernerne og Jupiters kant)
  await side.click(`#solsystem .ui-knap:has-text("${KNAP.formørkelse}"), #solsystem button:has-text("${KNAP.formørkelse}")`);
  const ved = await f((t) => ({ klokke: t.land().klokke, start: t.formørkelse() }));
  const tid2 = await side.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  tjek('"Solen bag Jupiter": klokken stilles lidt før formørkelsen, og dagen går (▶)', ved.klokke < ved.start && ved.start - ved.klokke < 0.35 && tid2 === 'spil' && /Solen glider ind bag Jupiter/.test((await side.evaluate(() => window.atomlabTest.solsystem.fase()))?.tekst), JSON.stringify([ved, tid2]));
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('pause'));
  await f((t, a) => t.klokke(a), ved.start + 0.15);
  await vent((t) => !t.land().regner);
  await side.waitForTimeout(800);
  const mørk = await f((t) => ({ l: t.land(), k: t.kamera() }));
  tjek('under formørkelsen: Solen er dækket og stadig over horisonten, og eksponeringen er gået op', mørk.l.solSynlig === 0 && mørk.l.solHøjde > 5 && mørk.k.eksponering > k.eksponering * 2, JSON.stringify(mørk));
  await side.screenshot({ path: `${UD}/staa-formoerkelse.png` });

  // Før solopgang (ca. kl. 5,75): Jupiter er fuld, og Europas skygge står midt på (sætMåner i gasplaneten)
  await f((t) => t.klokke(5.75));
  await vent((t) => !t.land().regner);
  const nat = await f((t) => t.land());
  tjek('før solopgang: Solen er under horisonten, og Jupiter er fuld', nat.solHøjde < 0 && nat.fase > 0.999, JSON.stringify(nat));
  await f((t) => t.kig(269.4, 3.7, 6));
  await side.waitForTimeout(600);
  await side.screenshot({ path: `${UD}/staa-skyggen.png` });

  // Videre til et andet fænomen: kameraets near, gløden og styringen er sat tilbage
  await side.evaluate(() => atomlabTest.solsystem.vælg('aarstider'));
  await side.waitForTimeout(800);
  const efter = await side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { near: verden.kamera.near, glød: verden.glød?.enabled ?? null, styring: verden.styring.enabled, drej: verden.styring.rotateSpeed, zoom: verden.kamera.zoom }; });
  tjek('bagefter: near, gløden, styringen, drejningen og zoom er sat tilbage', efter.near === før.near && efter.glød === før.glød && efter.styring && efter.drej === 1 && efter.zoom === 1, JSON.stringify([før, efter]));
  tjek('konsollen er uden fejl', konsol.length === 0, konsol.join(' | '));
  await browser.close();
}
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
