// "Stå på månerne" (spor Måner, L1-L3, docs/drejebog-maaner-landing.md): himlen over Conamara i Node (Jupiter lavt mod
// vest og 12,2° bred, Solen bag Jupiter ved ca. kl. 17, Jupiters fase), lagene og puslespillets billede, teksterne, turen
// og knappen ved Europa, og i browseren: fænomenet åbner i kredsløb med den gule ring (Jupiter ses ikke), flyvningen ned
// og landingen på isen (near 0,3 m, gløden slået fra, Jupiter i billedet), knapperne, formørkelsen, Europas skygge på
// Jupiter før solopgang, kikkerten, puslespillet i laboratoriet (trækket med musen og "✓"), op i kredsløb igen, turen
// (trin 1-2, Så først ca. 2 s efter landingen, skiltet ved Jupiter, flagerne gule først efter gættet, "Det så du"), at
// kameraet sættes tilbage bagefter, og at konsollen er uden fejl.
// L3 (Enceladus): himlen over Damascus Sulcus i Node (Saturn ca. 15,5° oppe mod nordnordvest og 29,3° bred, Solen kl. 10
// mod nordøst, Solen bag Saturn ved ca. kl. 12,7, hoppet og fontænernes styrke efter banen), lagene og kilderne, teksterne og
// knappen ved Enceladus, og i browseren: rejsen fra Europa, kredsløbet, landingen ved kanten (Saturn med ringene, fontænerne
// og sneen), panelets side for Enceladus, hoppet, banetegningen og turens trin 3-4.
// L4 (Titan): Saturn under horisonten, Solen om sommeren (2017), disen (jorden ses svagt fra ca. 30 km og ikke fra
// rummet), metan, is og synkefarten i Node, lagene, teksterne, knappen ved Titan og vejen fra "Land med Huygens", og i
// browseren: rejsen, faldet gennem disen til kanten af kløften, stranden, isklumpen og lupen, regnen, knapperne og turens
// trin 5-6 med kernesætning A og vejene.
// Rettelsen 10. december 2026: under faldet mod Europa og Enceladus ses der aldrig gennem hullet i kloden under
// landskabet (pixlerne over hullet er ikke sorte).
import { statSync, readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort, sætningerI, åbnTekst } from './hjaelp.mjs';
import { STEDER, DØGN, EUROPA, ENCELADUS, SIDE, KNAP, TAL, PUSLE, HVORFOR, HVORFOR_ENCELADUS, SIDE_ENCELADUS, TAL_ENCELADUS, KNAP_ENCELADUS, HOP, solRetning, jupiterSet, planetSet, højdeOgKompas, dækket, formørkelsenStarter, jupiterFase, planetFase, klokken, døgnPå, fontæneStyrke, middelAnomali } from '../js/data/maaner/staamaaner.js';
import { STÅ_PÅ_MÅNERNE } from '../js/data/forloeb/staa-paa-maanerne.js';
import { forløbMed } from '../js/data/forloeb/liste.js';
import { FÆNOMEN_IDER } from '../js/data/faenomener.js';
import { SIDER } from '../js/data/sider/jupiter.js';
import { SIDER as SATURN_SIDER } from '../js/data/sider/saturn.js';
import { TITAN, STED_TITAN, DIS, TÆTHED, KLUMP, REGN, KNAP_TITAN, HVORFOR_TITAN, SIDE_TITAN, TAL_TITAN, TEKST_TITAN, disOver, jordenSesFra, saturnHøjde } from '../js/data/maaner/titan.js';
const UD = billedmappe('maaner');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ST = STEDER.europa;
const SE = STEDER.enceladus;
const HOP_TID = 60; // s: længere end hoppet (ca. 52 s)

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
  tjek('KILDER.md har rækkerne for lagene og puslespillet på Europa (Bland 2021, de to mosaikker og europa-pusle.jpg)', /maaner-landskab\/europa[\s\S]*Bland[\s\S]*12ESCHAOS_01[\s\S]*E6ESBRTPLN01/.test(kilder) && /europa-pusle\.jpg/.test(kilder));
  // Puslespillet (L2): billedet findes og er lille, flagerne, deres startpladser og hullernes fyld ligger inde i billedet,
  // og billedets kanter passer med 53 m pr. punkt
  const [B, H] = PUSLE.px;
  const inde = ([x, y]) => x >= 0 && y >= 0 && x <= B && y <= H;
  const fyldInde = PUSLE.flager.every((f) => f.poly.every(([x, y]) => inde([x + PUSLE.fyld[0], y + PUSLE.fyld[1]])));
  tjek('puslespillet: billedet (under 200 kB), tre flager, start og fyld inde i billedet, og kanterne passer med 640 × 53 m', statSync(new URL(PUSLE.fil, mappe)).size < 2e5 && PUSLE.flager.length === 3 && PUSLE.flager.every((f) => f.poly.every(inde) && inde(f.fra)) && fyldInde
    && Math.abs((PUSLE.øst[1] - PUSLE.øst[0]) / 1000 - B * PUSLE.km) < 0.05 && Math.abs((PUSLE.nord[1] - PUSLE.nord[0]) - H * 53) < 60);
  // Teksterne: Kort højst tre sætninger, fire spørgsmål (svarene står ét sted, HVORFOR), knappen "Solen bag Jupiter" i
  // "Vil du vide mere?", credit og Ærligt talt om højderne, puslespillet og strålingen
  tjek('siden: Kort højst tre sætninger, fire spørgsmål fra HVORFOR, knappen "Solen bag Jupiter" i nørd-teksten, fire tal, credit og Ærligt talt', sætningerI(SIDE.kort) <= 3 && SIDE.emner.length === 4 && SIDE.emner.every((e) => Object.values(HVORFOR).some((h) => h.spørg === e.titel && e.tekst.includes(h.svar))) && SIDE.nørd.includes(KNAP.formørkelse)
    && TAL.length === 4 && /NASA\/JPL\/USGS/.test(SIDE.billeder) && /tegnet af os/.test(SIDE.ærligt) && /puslespillet/i.test(SIDE.ærligt) && /Strålingen/.test(SIDE.ærligt) && SIDE.videre.length === 2);
  // Turen: i listen, seks trin med to gæt, Så under ca. 160 tegn og højst to sætninger, "Hvorfor …?" i trin 1 er det samme
  // som i panelet, opsamlingen er kort, og knappen "Stå på Europa" står ved Europa
  const f = STÅ_PÅ_MÅNERNE;
  tjek('turen: i listen, seks trin, kun trin 4 og 6 har et gæt med ét rigtigt svar, Så kort, trin 1s og 3s "Hvorfor …?" fra HVORFOR, kernesætning A og opsamlingen højst tre sætninger', forløbMed(f.id) === f && f.fænomen === 'staamaaner' && f.trin.map((t) => t.id).join() === 'land,pusle,revne,banen,disen,isklump' && f.trin[2].mere === HVORFOR_ENCELADUS.ringe.svar
    && /på Titan ligger der søer på overfladen, men af flydende metan/.test(f.kernesætning) && /kun landet en rumsonde på Titan/.test(f.slut)
    && f.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'banen,isklump' && f.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1) && f.trin.every((t) => t.så.length < 165 && sætningerI(t.så) <= 2 && t.mereSpørg && sætningerI(t.mere) <= 3) && f.trin[0].mere === HVORFOR.højkant.svar
    && sætningerI(f.opsamling.hvorfor) <= 2 && sætningerI(f.opsamling.betydning) <= 3);
  tjek('knappen "🧍 Stå på Europa" står ved Europa i Jupiters side', SIDER.europa.videre.some((v) => v.includes('data-gaa="solsystem:staamaaner"') && v.includes('Stå på Europa')));

  // ---------- Enceladus (L3) ----------
  // Saturn: ca. 15,5° oppe mod nordnordvest (kompas ca. 337°) og 29,3° bred set fra stedet (2 · asin, ikke 2 · atan)
  const s = planetSet(SE);
  const sh = højdeOgKompas(s.retning);
  const sb = (2 * s.halv * 180) / Math.PI;
  tjek('Enceladus: Saturn står ca. 15,5° oppe mod nordnordvest og er 29,3° bred (ca. 56 fuldmåner), et døgn er 1,37 jorddøgn', Math.abs(sh.højde - 15.5) < 0.3 && Math.abs(sh.kompas - 337.2) < 0.5 && Math.abs(sb - 29.3) < 0.05 && Math.abs(døgnPå(ENCELADUS) - 1.3704) < 0.001, JSON.stringify([sh, sb]));
  // Solen kl. 10: ca. 23° oppe mod nordøst, på tværs af revnen (112°/292°) og over 45° fra Saturn, og Saturn er en segl.
  // Solen går bag Saturn ved ca. kl. 12,7 over horisonten. Solen står syd for ringenes plan (deklination −8,8°).
  const so = (t) => højdeOgKompas(solRetning(SE, t));
  const fsE = formørkelsenStarter(SE);
  tjek('Enceladus: kl. 10 står Solen ca. 23° oppe mod nordøst (på tværs af revnen) og Saturn er en segl, og Solen går bag Saturn ved ca. kl. 12,7 over horisonten', Math.abs(so(10).højde - 23.2) < 0.5 && Math.abs(so(10).kompas - 32.5) < 2 && planetFase(SE, 10) > 0.15 && planetFase(SE, 10) < 0.25
    && fsE > 12.5 && fsE < 12.9 && so(fsE).højde > 20 && dækket(SE, fsE + 0.2) === 1 && ENCELADUS.deklination === -8.8, JSON.stringify([so(10), planetFase(SE, 10), fsE, so(fsE)]));
  tjek('hoppet: med farten fra et hop på 45 cm på Jorden ca. 39 m op og ca. 52 s i luften (g = 0,1135 m/s²)', Math.abs(HOP.højde - 38.9) < 0.2 && Math.abs(HOP.tid - 52.4) < 0.3 && ENCELADUS.g === 0.1135, JSON.stringify(HOP));
  tjek('fontænerne: kraftigst længst fra Saturn (styrke 1) og fire gange svagere tættest på, og ved ankomsten er Enceladus længst ude', fontæneStyrke(Math.PI) === 1 && Math.abs(fontæneStyrke(0) - 0.25) < 1e-9 && fontæneStyrke(Math.PI / 2) < fontæneStyrke(Math.PI) && Math.abs(middelAnomali(SE.klokke) - Math.PI) < 1e-9);
  const dataE = JSON.parse(readFileSync(new URL(SE.json, mappe), 'utf8'));
  let bytesE = 0, findesE = true;
  for (const L of Object.values(dataE.lag)) for (const fil of [L.højde, L.foto, L.højde.replace('.png', '-lille.png'), L.foto.replace('.jpg', '-lille.jpg')]) {
    try { const st = statSync(new URL(fil, mappe)).size; if (!fil.includes('-lille')) bytesE += st; } catch { findesE = false; }
  }
  tjek('Enceladus\' lag: fire lag (og -lille), stedet passer, under 8 MB, revnens midte 1 km fra stedet og over 100 kilder til fontænerne', Object.keys(dataE.lag).join() === '0,1,2,3' && findesE && bytesE < 8e6 && dataE.sted.bredde === SE.bredde && dataE.sted.længde === SE.længde
    && Math.abs(Math.hypot(...dataE.revne.midte) - 1000) < 2 && dataE.fontæner.length > 100 && dataE.fontæner.every((k) => k.length === 4), `${bytesE} ${findesE}`);
  tjek('KILDER.md har rækken for Enceladus\' lag (polkortet og Bland)', /maaner-landskab\/enceladus[\s\S]*SPole30S[\s\S]*Bland/.test(kilder));
  tjek('Enceladus\' side: Kort højst tre sætninger, fire spørgsmål fra HVORFOR_ENCELADUS, "Solen bag Saturn" og hoppet i nørd-teksten, fire tal, credit og Ærligt talt', sætningerI(SIDE_ENCELADUS.kort) <= 3 && SIDE_ENCELADUS.emner.length === 4
    && SIDE_ENCELADUS.emner.every((e) => Object.values(HVORFOR_ENCELADUS).some((h) => h.spørg === e.titel && e.tekst.includes(h.svar))) && SIDE_ENCELADUS.nørd.includes(KNAP_ENCELADUS.formørkelse) && SIDE_ENCELADUS.nørd.includes(KNAP_ENCELADUS.hop)
    && TAL_ENCELADUS.length === 4 && /Space Science Institute/.test(SIDE_ENCELADUS.billeder) && /Ingen har stået på Enceladus/.test(SIDE_ENCELADUS.ærligt) && /tættere, end den er/.test(SIDE_ENCELADUS.ærligt));
  // ---------- Titan (L4) ----------
  const STT = STEDER.titan;
  const sat = højdeOgKompas(planetSet(STT).retning);
  const satBredde = (2 * planetSet(STT).halv * 180) / Math.PI;
  tjek('Titan: Saturn står ca. 6,5° under horisonten (og selv toppen er under), Solen står kl. 18 ca. 26° oppe mod vest og går ikke ned om sommeren (2017)', STT === STED_TITAN && Math.abs(sat.højde + 6.5) < 0.3 && sat.højde + satBredde / 2 < -3 && Math.abs(saturnHøjde() - sat.højde) < 0.2
    && Math.abs(højdeOgKompas(solRetning(STT, 18)).højde - 25.6) < 0.5 && Math.abs(højdeOgKompas(solRetning(STT, 18)).kompas - 278) < 2 && højdeOgKompas(solRetning(STT, 0)).højde > 9 && Math.abs(højdeOgKompas(solRetning(STT, 12)).højde - 42.6) < 0.5
    && Math.abs(døgnPå(TITAN) - 15.97) < 0.02 && Math.abs(TITAN.g - 1.354) < 0.002, JSON.stringify([sat, satBredde]));
  tjek('disen: jorden ses svagt fra ca. 30 km (ca. 15 %), næsten ikke fra rummet (under 1 %) og klart under 5 km (over 65 %)', Math.abs(jordenSesFra(30) - 0.15) < 0.02 && jordenSesFra(2000) < 0.01 && jordenSesFra(5) > 0.65 && disOver(0) === DIS.tau && DIS.jordenSes === 30);
  tjek('isen synker: metan ca. 0,45 g/cm³ er lettere end vandis (ca. 0,92), og en klump på 20 cm synker ca. 0,6 m/s; regnen falder ca. 6 gange langsommere end hos os', TÆTHED.metan < TÆTHED.is && TÆTHED.is < TÆTHED.vand && Math.abs(TÆTHED.is / TÆTHED.metan - 2.04) < 0.05
    && Math.abs(KLUMP.synk - 0.61) < 0.03 && Math.abs(REGN.jordensFart / REGN.fart - 6) < 0.5 && REGN.dråbe <= 0.0095);
  const dataT = JSON.parse(readFileSync(new URL(STT.json, mappe), 'utf8'));
  let bytesT = 0, findesT = true;
  for (const L of Object.values(dataT.lag)) for (const f of [L.højde, L.foto, L.højde.replace('.png', '-lille.png'), L.foto.replace('.jpg', '-lille.jpg')]) {
    try { const s = statSync(new URL(f, mappe)).size; if (!f.includes('-lille')) bytesT += s; } catch { findesT = false; }
  }
  tjek('Titans lag: fire lag (og -lille), stedet passer, under 8 MB, kanten ca. 300 m over havet og stranden lige over havet', Object.keys(dataT.lag).join() === '0,1,2,3' && findesT && bytesT < 8e6 && dataT.sted.bredde === STT.bredde && dataT.sted.længde === STT.længde
    && dataT.kant.øst === STT.øst && dataT.kant.nord === STT.nord && dataT.kant.h > 240 && dataT.kant.h < 340 && dataT.strand.h > 0.3 && dataT.strand.h < 3 && dataT.hav === 0 && dataT.flod.linje.length > 30, `${bytesT} ${findesT}`);
  tjek('KILDER.md har rækken for Titans lag (radarkortet og Poggiali)', /maaner-landskab\/titan[\s\S]*Poggiali[\s\S]*HiSAR/.test(kilder));
  tjek('Titans side: Kort højst tre sætninger, fem spørgsmål fra HVORFOR_TITAN (også "Kan der være liv …?"), regnen og "Ned til søen" i nørd-teksten, fire tal, credit og Ærligt talt', sætningerI(SIDE_TITAN.kort) <= 3 && SIDE_TITAN.emner.length === 5 && SIDE_TITAN.emner.every((e) => Object.values(HVORFOR_TITAN).some((h) => h.spørg === e.titel && e.tekst.includes(h.svar)))
    && SIDE_TITAN.nørd.includes(KNAP_TITAN.regn) && SIDE_TITAN.nørd.includes(KNAP_TITAN.tilSøen) && TAL_TITAN.length === 4 && /Cassini RADAR/.test(SIDE_TITAN.billeder) && /tegnet af os/.test(SIDE_TITAN.ærligt) && /Huygens/.test(SIDE_TITAN.ærligt) && /2017/.test(SIDE_TITAN.ærligt));
  tjek('knappen "🧍 Stå ved Titans søer" står ved Titan i Saturns side og vælger månen (data-maane)', SATURN_SIDER.titan.videre.some((v) => v.includes('data-gaa="solsystem:staamaaner"') && v.includes('data-maane="titan"') && v.includes('Stå ved Titans søer')));
  tjek('vejen "Stå ved Titans søer" i "Det så du" i "Land med Huygens" vælger Titan', /tekst: 'Stå ved Titans søer', gør: \(\) => gåTil\('solsystem:staamaaner', 'titan'\)/.test(readFileSync(new URL('../js/maaner/landhuygens.js', import.meta.url), 'utf8')));
  tjek('knappen "🧍 Stå på Enceladus" står ved Enceladus i Saturns side og vælger månen (data-maane)', SATURN_SIDER.enceladus.videre.some((v) => v.includes('data-gaa="solsystem:staamaaner"') && v.includes('data-maane="enceladus"') && v.includes('Stå på Enceladus')));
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
  await åbnTekst(side); // skiftPrøve måler i punkter, der følger scenens bredde (grænserne er fundet med panelet fremme)
  const før = await side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { near: verden.kamera.near, glød: verden.glød?.enabled ?? null, up: verden.kamera.up.toArray() }; });
  await side.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
  const f = (kode, a) => side.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const vent = (kode, a, ms = 120000) => side.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 100 });
  await vent((t) => t.vist?.() && t.klar());

  // Kredsløbet: kloden med den gule ring (knappen er fremme), landskabet er skjult, og Jupiter ses ikke (svaret i trin 1)
  const kr = await f((t) => ({ tilstand: t.tilstand(), s: t.scenen(), k: t.kamera(), jup: t.jupiterSes(), ring: t.ringPå() }));
  tjek('kredsløb: kloden med ringen over Conamara (knappen mindst 56 px), landskabet skjult, Jupiter uden for billedet og gløden slået fra', kr.tilstand === 'kredsløb' && kr.s.ring && !kr.s.landskab && !kr.jup && kr.ring[2] >= 56 && kr.k.glød === false && kr.k.afstand > 2500, JSON.stringify(kr));
  await side.screenshot({ path: `${UD}/staa-kredsloeb.png` });

  // Landingen: et tryk på ringen, højden står øverst i midten, landskabet kommer frem undervejs, og kameraet ender på isen
  await side.mouse.click(kr.ring[0], kr.ring[1]);
  await vent((t) => t.scenen().flyver && t.scenen().højde);
  const undervejs = await f((t) => t.scenen());
  // Levende tal (stilguiden A10): enheden står samme sted, og teksten skifter højst ca. 4-5 gange i sekundet
  const højdeSkift = await side.evaluate(() => new Promise((ok) => {
    const e = document.querySelector('#solsystem .maane-hoejde'), ud = { skift: 0, tekster: new Set(), enhed: new Set() };
    let sidst = e.textContent;
    const t0 = performance.now();
    const se = () => {
      if (e.textContent !== sidst) { ud.skift++; sidst = e.textContent; }
      ud.tekster.add(e.textContent);
      const en = e.querySelector('.lt-enhed');
      if (en && !e.hidden && en.textContent === 'km') ud.enhed.add(Math.round(en.getBoundingClientRect().left));
      if (performance.now() - t0 < 1500) requestAnimationFrame(se);
      else ok({ skiftPrS: ud.skift / 1.5, tekster: ud.tekster.size, enhed: [...ud.enhed] });
    };
    se();
  }));
  tjek('landingen: højden skifter højst 5 gange i sekundet, og "km" står samme sted', højdeSkift.skiftPrS <= 5.4 && højdeSkift.enhed.length <= 1, JSON.stringify(højdeSkift));
  await f((t) => t.hop());
  await vent((t) => t.stillet() && t.land()?.skygger === 1 && !t.land().regner);
  const k = await f((t) => t.kamera());
  const l = await f((t) => t.land());
  const tid = await side.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  tjek('landingen: højden står øverst under flyvningen, og bagefter står man på isen i 1,7 m (near 0,3 m, k = 1), med klokken i pause og Jupiter i billedet', /km|m$/.test(undervejs.højde) && Math.abs(k.højde - 1.7) < 0.05 && Math.abs(k.near - 0.0003) < 1e-9 && k.k === 1 && k.glød === false && tid === 'pause' && Math.abs(k.vinkel - ST.vinkel) < 2 && await f((t) => t.jupiterSes()) && (await f((t) => t.scenen())).landskab, JSON.stringify([undervejs, k, tid]));
  tjek('himlen: kl. 6,6, Solen ca. 9° oppe i øst, Jupiter (kortet hentet) ca. 3,7° oppe mod vest og 12,2° bred og næsten fuld', Math.abs(l.klokke - ST.klokke) < 1e-6 && Math.abs(l.solHøjde - 8.9) < 1 && Math.abs(l.solKompas - 91.4) < 3 && l.jupiterKort
    && Math.abs(l.jupiterHøjde - 3.7) < 0.3 && Math.abs(l.jupiterKompas - 269.4) < 1 && Math.abs(l.jupiterBredde - 12.2) < 0.1 && l.fase > 0.95 && l.solSynlig === 1, JSON.stringify(l));
  await side.screenshot({ path: `${UD}/staa-europa.png` });
  // Jorden tæt på (11. december 2026): detaljerne er hentet, blokkene ligger om stedet med deres skyggekort, og månens
  // kort er pakket ud som et ImageBitmap (så kortkøen lægger det i grafikkortet i strimler, ikke i ét ryk)
  const nær = await side.evaluate(async () => {
    const { lager } = await import('/js/solsystem/hent.js');
    const kort = [...lager].find(([n]) => /^europa-\d+k\.jpg$/.test(n));
    return { navn: kort?.[0], bitmap: kort ? kort[1].tekstur?.image instanceof ImageBitmap : null };
  });
  tjek('jorden tæt på (Europa): detaljerne hentet, blokkene lagt om stedet med skyggekortet regnet, og månens kort som ImageBitmap', l.detalje === 1 && l.blokke?.antal > 50 && l.blokke.regnet && nær.bitmap === true, JSON.stringify({ d: l.detalje, b: l.blokke, nær }));
  // (Sten og blokke, 14. december 2026: mange former i brug, og en plet på jorden under hver blok)
  tjek('blokkene (Europa): mindst 6 forskellige former i brug og en mørk plet under hver', l.blokke?.former >= 6 && l.blokke.pletter === l.blokke.antal, JSON.stringify(l.blokke));
  // (Europas skygger, 21. december 2026: det nære felt slettede det store, så sten over ca. 10 m væk ingen skygge kastede)
  const felter = await f((t) => t.skyggeFelter());
  tjek('blokkenes skyggekort (Europa): både det store felt (±58 m) og det nære (±12 m) har skygger', felter?.length === 2 && felter.every((n) => n > 20), JSON.stringify(felter));
  tjek('"Ærligt talt" (Europa) siger, at skyggerne er tegnet lysere og blødere, end de er', /snyder vi/.test(SIDE.ærligt) && /lyse/.test(SIDE.ærligt) && /blødere kanter/.test(SIDE.ærligt));
  // (Rundere sten, 15. december 2026: hver form i flere opløsninger, og hver blok får sin efter størrelsen på skærmen.
  // Med kikkerten ×4 på den blok, der fylder mest, får den et finere niveau, og skyggekortet regnes med de nye net;
  // uden kikkerten et grovere igen. Alle blokke er på et niveau, og trekanterne holder sig under budgettet.)
  const lod1 = await f((t) => t.land().blokke);
  const nb = lod1.nærmest;
  await f((t, n) => t.kig(n.kompas, n.vinkel, 4), nb);
  await vent((t, px) => t.land().blokke.lodPx > 3 * px, lod1.lodPx);
  const lod4 = await f((t) => t.land().blokke);
  await f((t, n) => t.kig(n.kompas, n.vinkel, 1), nb);
  await vent((t, px) => t.land().blokke.lodPx < 1.1 * px, lod1.lodPx);
  const lodTil = await f((t) => t.land().blokke);
  const sum = (b) => b.niveauer.reduce((a, x) => a + x, 0);
  tjek('blokkene (Europa): alle på et niveau efter størrelsen på skærmen, den største får et finere med kikkerten ×4 (og skyggekortet regnes igen) og et grovere uden, og trekanterne under budgettet',
    nb && sum(lod1) === lod1.antal && sum(lod4) === lod1.antal && lod4.nærmest.niv > nb.niv && lod4.gange > lod1.gange && lodTil.nærmest.niv < lod4.nærmest.niv && lod1.trekanter < lod1.antal * 1000 && lod4.trekanter < lod1.antal * 1500,
    JSON.stringify({ lod1, lod4: { n: lod4.niveauer, t: lod4.trekanter, b: lod4.nærmest, g: lod4.gange }, lodTil: { n: lodTil.niveauer, b: lodTil.nærmest } }));

  // Knapperne: "↑ Op i kredsløb", "🧩 Puslespillet" og "🌑 Solen bag Jupiter" i bjælken, klokken og "Navne" i Indstillinger
  const knapper = await side.evaluate(() => window.atomlabTest.solsystem.knapper());
  const styr = await side.evaluate(() => window.atomlabTest.solsystem.styr());
  tjek('knapperne: op i kredsløb, puslespillet og "Solen bag Jupiter" i bjælken, klokken og Navne i Indstillinger', [KNAP.op, KNAP.pusle, KNAP.formørkelse].every((x) => knapper.includes(x)) && styr.some((s) => s.navn === KNAP.klokke) && styr.some((s) => s.navn === KNAP.navne), JSON.stringify([knapper, styr]));

  // Kikkerten: zoom 4 og blikket mod Jupiter
  await f((t) => t.kig(269.4, 3.7, 4));
  const kik = await f((t) => t.kamera());
  tjek('kikkerten: blikket mod Jupiter med zoom 4', Math.abs(kik.zoom - 4) < 0.01 && Math.abs(kik.kompas - 269.4) < 1, JSON.stringify(kik));
  await f((t) => t.kig(269.4, 3.7, 1));

  // Målepakken (L5): kontakterne i måleren slår skyggerne, Jupiter og blokkene fra og til igen, og bagefter er alt som før
  const førDele = await f((t) => ({ l: t.land(), d: t.målDel('planet', true) }));
  const fraDele = await f((t) => { for (const d of ['skygger', 'planet', 'blokke']) t.målDel(d, false); return t.land(); });
  await side.waitForTimeout(300);
  const fraEfter = await f((t) => t.land());
  const tilDele = await f((t) => { for (const d of ['skygger', 'planet', 'blokke']) t.målDel(d, true); return { l: t.land(), d: t.målDel('nær', true) }; });
  tjek('målepakken: "Skygger", "Jupiter på himlen" og "Blokke i 3D" kan slås fra (også efter nogle billeder) og til igen, og bagefter er de som før',
    førDele.l.skygger === 1 && førDele.l.planetVist && fraDele.skygger === 0 && !fraDele.planetVist && !fraDele.blokke.regnet && fraEfter.skygger === 0 && !fraEfter.planetVist
      && tilDele.l.skygger === 1 && tilDele.l.planetVist && tilDele.l.blokke.regnet === førDele.l.blokke.regnet && Object.values(tilDele.d).every(Boolean),
    JSON.stringify([førDele.d, fraEfter.skygger, tilDele.d]));

  // Detaljer længere ud på Normal (22. december 2026): kun støjen og kun på Normal, med et tal, kontakten i måleren kan
  // slå fra. Tablet får intet, Høj beholder sin egen udgave (flisen ud til 260 m, uden kontakt), og Titan har ingen støj
  const ude = await side.evaluate(async () => {
    const d = await import('/js/maaner/detalje.js');
    const t = (måne, trin) => { const x = d.DETALJE_FOR[trin]; const s = d.detaljeHoved(måne, x) + d.detaljeFragment(x); return [s.includes('#define D_TRE'), s.includes('uniform float uLangt'), s.includes('smoothstep(140.0, 260.0'), d.kunStoej(måne, x)].map(Number).join(''); };
    return Object.fromEntries(['europa', 'enceladus', 'titan'].map((m) => [m, ['tablet', 'normal', 'hoej'].map((x) => t(m, x)).join()]));
  });
  tjek('detaljer længere ud: Normal får støjen og kontakten, Tablet intet, Høj som før, og Titan ingen støj',
    ude.europa === '0010,1101,1010' && ude.enceladus === ude.europa && ude.titan === '0010,0000,0010', JSON.stringify(ude));
  const langt = await f((t) => [t.målDel('langt', false).langt, t.målDel('langt', true).langt]);
  tjek('detaljer længere ud: kontakten i måleren slår dem fra og til igen', langt.join() === 'false,true', langt.join());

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
  // Før solopgang (ca. kl. 5,75): Jupiter er fuld, og Europas skygge står midt på (sætMåner i gasplaneten)
  await f((t) => t.klokke(5.75));
  await vent((t) => !t.land().regner);
  const nat = await f((t) => t.land());
  tjek('før solopgang: Solen er under horisonten, og Jupiter er fuld', nat.solHøjde < 0 && nat.fase > 0.999, JSON.stringify(nat));

  // Skyggerne glider (Måner · Skyggerne glider, 13. december 2026): Solen flyttes et lille trin pr. billede i lav sol.
  // Vægten af hver kanal ændrer sig højst 1 / periode pr. billede (intet spring), kortene blandes undervejs, Solens højde
  // nu lægges til (højst 0,48), og skyggen halter ikke efter Solen: Den dækker næsten det samme som bagefter, når alt er
  // regnet færdigt (før glidningen ca. dobbelt så meget her). skyggeDække: pixel i skygge (billedet tegnes med og uden).
  const skyggeDække = () => side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const r = verden.renderer, org = r.render.bind(r);
    return await new Promise((ok) => {
      r.render = (sc, ka) => {
        org(sc, ka);
        if (r.getRenderTarget() !== null || sc !== verden.scene) return;
        const gl = r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
        const læs = () => { const p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
        const A = læs();
        const u = [];
        sc.traverse((o) => { if (o.material?.uniforms?.tS0 && o.material.uniforms.uSkygger) u.push(o.material.uniforms.uSkygger); });
        const gemt = u.map((x) => x.value);
        u.forEach((x) => { x.value = 0; });
        org(sc, ka);
        u.forEach((x, i) => { x.value = gemt[i]; });
        const B = læs();
        let n = 0;
        for (let i = 1; i < A.length; i += 16) if (B[i] - A[i] > 10) n++;
        r.render = org;
        ok(n);
      };
    });
  });
  await f((t) => { t.klokke(6.15); t.kig(180, -5, 1); });
  await vent((t) => !t.land().regner);
  const blokkeFør = await f((t) => t.land().blokke);
  // (Solen flyttes og aflæses én gang pr. skridt i spillet, ikke med requestAnimationFrame: Så passer tallene til skridtene,
  // også når maskinen er presset)
  const glid = await side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const t = window.atomlabTest.solsystem.fænomen();
    const ud = [];
    return new Promise((ok) => {
      const trin = () => {
        const l = t.land();
        ud.push({ ...l.glid, blokke: l.blokke.gange });
        if (ud.length < 48) t.klokke(l.klokke + 0.002);
        else { verden.opdateringer.delete(trin); ok(ud); }
      };
      verden.opdateringer.add(trin);
    });
  });
  const iBevægelse = await skyggeDække();
  await vent((t) => !t.land().regner && t.land().glid.lag.every((x) => x.f === 1));
  await side.waitForTimeout(500);
  const iRo = await skyggeDække();
  const ro = await f((t) => t.land().glid);
  let spring = 0, blandet = false, skiftOk = true;
  for (let i = 1; i < glid.length; i++) {
    for (let k = 0; k < 4; k++) {
      if (glid[i].lag[k].kort !== glid[i - 1].lag[k].kort) continue;
      spring = Math.max(spring, ...glid[i].vægte[k].map((v, j) => Math.abs(v - glid[i - 1].vægte[k][j]) - 1 / glid[i].periode));
      blandet ||= glid[i].vægte[k].some((v) => v > 0.2 && v < 0.8);
    }
    skiftOk &&= glid[i].skift.every((s) => Math.abs(s) <= 0.48 + 1e-9);
  }
  tjek('skyggerne glider: vægtene ændrer sig højst 1/periode pr. billede, to kort blandes undervejs, og Solens højde nu lægges til (højst 0,48)', spring < 1e-6 && blandet && skiftOk && glid.at(-1).skift.some((s) => Math.abs(s) > 0.005), JSON.stringify({ spring, blandet, sidst: glid.at(-1) }));
  // Skyggerne hopper (Måner · Skyggerne hopper, 14. december 2026): Blokkenes skyggekort regnes igen, hver gang Solen
  // har flyttet sig 0,0002 rad (her ca. 0,0005 rad pr. billede, så i hvert billede). Før kun ved 0,002 rad (ca. hvert
  // 4. billede her, ca. 5 gange i sekundet med ▶), og hver gang sprang kanterne i tilfældige retninger.
  const blokGange = glid.at(-1).blokke - glid[0].blokke;
  tjek('blokkenes skyggekort følger Solen i små skridt (regnet i mindst 90 % af billederne, mens Solen flytter sig)', blokkeFør.antal > 0 && blokGange >= 0.9 * (glid.length - 1), JSON.stringify({ blokGange, billeder: glid.length, blokkeFør }));
  tjek('skyggerne halter ikke efter Solen (det, der er i skygge, mens Solen flytter sig, er inden for 15 % af det bagefter), og i ro vises ét kort uden tillæg', iRo > 300 && Math.abs(iBevægelse - iRo) / iRo < 0.15 && ro.vægte.every((v) => v.filter((x) => x === 1).length === 1) && ro.skift.every((s) => Math.abs(s) < 1e-6), JSON.stringify({ iBevægelse, iRo, ro }));
  // Skyggerne glider jævnt (Måner · Skyggerne glider jævnt, 14. december 2026): Blokkenes skyggekort ligger på jorden
  // med et fast gitter, så en kant kun flytter sig, når skyggen gør. Før stod kortet vinkelret på Solen, jorden gled hen
  // over kortets pixel, og kanterne blinkede (pixel, der gik ind og ud af skygge igen). Om morgenen bliver skyggerne
  // kortere: Næsten alle pixel går ud af skygge, og næsten ingen vender inden for 12 billeder. Billedet tegnes med og
  // uden blokkenes skygger (stenenes egne skygger og landskabets slået fra), så forskellen er skyggerne på jorden.
  await f((t) => { t.klokke(7.2); t.kig(200, -25, 1); });
  await vent((t) => !t.land().regner);
  const jordSkygge = await side.evaluate(async () => {
    const { verden } = await import('/js/scene3d.js');
    const t = window.atomlabTest.solsystem.fænomen();
    const r = verden.renderer, gl = r.getContext(), org = r.render.bind(r);
    const mats = [];
    verden.scene.traverse((o) => { const u = o.material?.uniforms; if (u?.uSkygger || u?.uBlokke) mats.push(u); });
    const felterFør = t.land().blokke.felter;
    let kam = null;
    const tegn = (blokke) => {
      const gemt = mats.map((u) => [u.uSkygger?.value, u.uBlokke?.value, u.uBlokEgen?.value]);
      for (const u of mats) { if (u.uSkygger) u.uSkygger.value = 0; if (u.uBlokEgen) u.uBlokEgen.value = 0; if (u.uBlokke && !blokke) u.uBlokke.value = 0; }
      r.setRenderTarget(null);
      org(verden.scene, kam);
      mats.forEach((u, i) => { if (u.uSkygger) u.uSkygger.value = gemt[i][0]; if (u.uBlokke) u.uBlokke.value = gemt[i][1]; if (u.uBlokEgen) u.uBlokEgen.value = gemt[i][2]; });
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, p = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p);
      const L = new Uint8Array(w * h);
      for (let i = 0; i < L.length; i++) L[i] = Math.max(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]);
      return L;
    };
    return await new Promise((ok) => {
      r.render = (sc, ka) => { if (sc === verden.scene) kam = ka; org(sc, ka); };
      let før = null, ret = null, da = null, n = 0;
      const tæl = { ind: 0, ud: 0, vend: 0, pixel: 0 };
      const trin = () => {
        if (kam) {
          const A = tegn(true), C = tegn(false);
          const S = new Uint8Array(A.length);
          for (let i = 0; i < S.length; i++) { S[i] = C[i] > 40 ? Math.round(255 * Math.max(0, 1 - A[i] / C[i])) : 0; if (S[i] > 128) tæl.pixel++; }
          if (før) {
            ret ??= new Int8Array(S.length); da ??= new Int32Array(S.length);
            for (let j = 0; j < S.length; j++) {
              const d = S[j] - før[j];
              if (Math.abs(d) < 38) continue;
              const sg = d > 0 ? 1 : -1;
              if (sg > 0) tæl.ind++; else tæl.ud++;
              if (ret[j] && ret[j] !== sg && n - da[j] <= 12) tæl.vend++;
              ret[j] = sg; da[j] = n;
            }
          }
          før = S;
          n++;
        }
        if (n < 30) { t.klokke(t.land().klokke + 0.004); requestAnimationFrame(trin); } else { r.render = org; ok({ ...tæl, felterFør, felter: t.land().blokke.felter, kort: t.land().blokke.kort }); }
      };
      requestAnimationFrame(trin);
    });
  });
  const gitterFast = jordSkygge.felter.every((v, i) => v.every((x, j) => x === jordSkygge.felterFør[i][j]) && [0, 1].every((j) => Math.abs(v[j] * v[2] * jordSkygge.kort / 2 - Math.round(v[j] * v[2] * jordSkygge.kort / 2)) < 1e-6));
  tjek('blokkenes skygger på jorden glider kun én vej om morgenen (kortere, næsten ingen pixel vender), og kortets felter står fast på jorden i hele pixel', gitterFast && jordSkygge.pixel > 200 && jordSkygge.ud > 20 && jordSkygge.ud > 4 * jordSkygge.ind && jordSkygge.vend <= 0.05 * (jordSkygge.ind + jordSkygge.ud), JSON.stringify(jordSkygge));
  await f((t, a) => t.klokke(a), ST.klokke);
  await vent((t) => !t.land().regner);

  // Puslespillet i laboratoriet: kameraet stiger op og ser lige ned med nord opad, billedet står præcis over landskabet
  // (samme form som udsnittet), flagerne glider ud, en flage trækkes på plads med musen, resten med "løs", og kortet
  // "Puslespillet ✓" kommer
  await side.click(`#solsystem button:has-text("${KNAP.pusle}")`);
  await vent((t) => t.tilstand() === 'pusle' && t.pusle().fase === 'spil');
  const p0 = await f((t) => ({ k: t.kamera(), p: t.pusle() }));
  const form = (PUSLE.øst[1] - PUSLE.øst[0]) / (PUSLE.nord[1] - PUSLE.nord[0]);
  tjek('puslespillet: kameraet ser lige ned med nord opad over billedet, som har udsnittets form, og flagerne er ude og drejet', p0.k.vinkel < -89 && (p0.k.kompas < 1 || p0.k.kompas > 359) && Math.abs(p0.p.rect.width / p0.p.rect.height - form) < 0.03
    && p0.p.lagt.every((x) => !x) && p0.p.afstand.every((d) => d > 100) && p0.p.vinkel.every((v) => Math.abs(v) > 20), JSON.stringify(p0));
  await side.screenshot({ path: `${UD}/staa-pusle.png` });
  // Billedet står over teksten og bjælken, også på en lav skærm med kun grafikken fremme (23. december 2026)
  const størrelse = side.viewportSize();
  await side.setViewportSize({ width: 1280, height: 720 });
  await side.evaluate(() => window.atomlabTest.paneler.skiftKunGrafik('solsystem', true));
  const over = () => { const p = document.querySelector('#solsystem .maane-pusle').getBoundingClientRect(), b = document.querySelector('#solsystemVindue .vindue-bund').getBoundingClientRect(); return b.height > 20 && p.height > 200 && p.bottom <= b.top; };
  const fri = await side.waitForFunction(over, null, { timeout: 15000 }).then(() => true, () => false);
  tjek('puslespillet: billedet dækker ikke teksten under det (1280 × 720, kun grafikken)', fri);
  await side.evaluate(() => window.atomlabTest.paneler.skiftKunGrafik('solsystem', false));
  await side.setViewportSize(størrelse);
  await side.waitForTimeout(800);
  const s0 = await f((t) => t.pusleSkærm(0));
  await side.mouse.move(s0.ring[0], s0.ring[1]);
  await side.mouse.down();
  for (let i = 1; i <= 10; i++) await side.mouse.move(s0.ring[0] + ((s0.plads[0] - s0.ring[0] + 8) * i) / 10, s0.ring[1] + ((s0.plads[1] - s0.ring[1] - 6) * i) / 10);
  await side.mouse.up();
  await vent((t) => t.pusle().lagt[0]);
  await f((t) => t.pusleLøs());
  await vent(() => window.atomlabTest.solsystem.fænomen().pusle().fase === 'lagt' && document.querySelector('#solsystem .færdig-kort'), null, 30000);
  const kortTekst = await side.evaluate(() => document.querySelector('#solsystem .færdig-kort')?.textContent ?? '');
  tjek('puslespillet: en flage trukket med musen falder på plads, og når alle er lagt, lyser ryggene, og "Puslespillet ✓" kommer med vejen ned', /Puslespillet ✓/.test(kortTekst) && kortTekst.includes('Ned på isen'), kortTekst);
  await side.screenshot({ path: `${UD}/staa-pusle-lagt.png` });
  await side.click('#solsystem .færdig-kort button.primær');
  await vent((t) => t.stillet());

  // Op i kredsløb igen: kloden og ringen
  await side.click(`#solsystem button:has-text("${KNAP.op}")`);
  await vent((t) => t.scenen().flyver);
  await f((t) => t.hop());
  await vent((t) => t.tilstand() === 'kredsløb');
  const igen = await f((t) => ({ s: t.scenen(), k: t.kamera() }));
  tjek('"↑ Op i kredsløb": tilbage over kloden med ringen, landskabet skjult og near over 0,3 m', igen.s.ring && !igen.s.landskab && igen.k.near > 0.01, JSON.stringify(igen));
  // Hullet i kloden under landskabet (rettelsen 10. december 2026: på telefonen sås et sort felt over Damascus Sulcus ca.
  // 400 km oppe, for landskabets stykker blev sorteret fra, når kameraet ikke stod over stedet). Flyvningen ned stilles
  // på nogle steder, og pixlerne over hullet må ikke være sorte. Bagefter landes der, og man flyver op i kredsløb igen.
  // Og skiftet mellem kloden og landskabet (rettelsen 12. december 2026, brugerens fund: på Enceladus sprang landskabet
  // frem, når flyvningen startede, for kredsløbet ligger under grænsen på 900 km): Lige når landskabet slås til, ser det
  // ud som kloden (sSkift: Europa ca. 2.000 km oppe, Enceladus ved flyvningens start).
  // Klokken stilles som ved ankomsten: Dagen er gået siden puslespillet (knappen sætter tiden i gang), længere på en hurtig
  // maskine, og forskellen følger Solens højde (22. december 2026).
  const hulIFaldet = async (navn, sSkift, klokke, klokke2, grænse2) => {
    // Den gule ring toner blødt ud, når man flyver ned, også dér, hvor landskabet dækker kloden (Enceladus, 25. december
    // 2026). På den hvide is kan de svageste trin ikke ses, så dér er kun de første skridt med
    const billede = () => side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await billede();
    const ringe = [await f((t) => t.ringPrøve())];
    for (const s of [0, 0.05, 0.1, 0.15, 0.2, 0.25]) {
      await f((t, s) => t.flyvTil(s), s);
      await billede();
      ringe.push(await f((t) => t.ringPrøve()));
    }
    const styrke = ringe.map((r) => r.forskel);
    tjek(`den gule ring toner blødt ud på vejen ned mod ${navn}: samme størrelse, svagere for hvert skridt og væk efter en fjerdedel`, styrke[0] > 20 && styrke[1] > 0.8 * styrke[0] && styrke[2] > 0.5 * styrke[0] && styrke[3] > 0.2 * styrke[0] && styrke.every((x, i) => i < 2 || x <= styrke[i - 1] + 1) && ringe.at(-1).a === 0
      && ringe.slice(0, 4).every((r) => r.antal > 30) && ringe.every((r) => Math.abs(r.r - ringe[0].r) < 1e-9), JSON.stringify(ringe.map((r) => [r.forskel.toFixed(1), r.a.toFixed(2), r.antal, r.landskab])));
    await f((t, s) => t.flyvTil(s), sSkift);
    await f((t, a) => t.klokke(a), klokke);
    await side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await vent((t) => !t.land().regner);
    const skift = await f((t) => ({ med: t.skiftPrøve(), uden: t.skiftPrøve(0) }));
    // Og ved et andet klokkeslæt (dagen er gået, før man flyver igen): Landskabet ligger på klodens kugle, så kortets fine
    // streger ikke flytter sig (rettelsen 24. december 2026). Uden den: 0,9 (Europa) og p90 7 (Enceladus). maks er ikke en
    // grænse, for enkelte mørke prikker lige ved stedet er der stadig
    await f((t, a) => t.klokke(a), klokke2);
    await side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await vent((t) => !t.land().regner);
    const skift2 = await f((t) => t.skiftPrøve());
    await f((t, a) => t.klokke(a), klokke);
    tjek(`skiftet mod ${navn}: lige når landskabet slås til, ligner det kloden (intet synligt spring)`, skift.med.antal >= 5 && skift.med.p90 <= 5 && skift.med.forskel < 2.5 && skift.uden.p90 > skift.med.p90 * 2, JSON.stringify(skift));
    tjek(`skiftet mod ${navn} kl. ${klokke2}: landskabet ligger på klodens kugle, så de fine streger ikke flytter sig`, skift2.antal >= 5 && skift2.p90 <= 5 && skift2.forskel < grænse2, JSON.stringify(skift2));
    const prøver = [];
    for (const s of [0.05, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]) {
      await f((t, s) => t.flyvTil(s), s);
      await side.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // (et helt billede)
      prøver.push(await f((t) => ({ ...t.hulPrøve(), km: Math.round(t.kamera().højde / 1000) })));
    }
    tjek(`faldet mod ${navn}: hullet i kloden under landskabet er dækket hele vejen (pixlerne over det er ikke sorte)`, prøver.filter((p) => p.antal >= 5).length >= 2 && prøver.every((p) => p.antal === 0 || p.mørkest > 12), JSON.stringify(prøver));
    await f((t) => t.hop());
    await vent((t) => t.stillet());
    await f((t) => t.op1());
    await f((t) => t.hop());
    await vent((t) => t.tilstand() === 'kredsløb');
  };
  await hulIFaldet('Europa', 0.22, ST.klokke, 7.65, 0.5);

  // ---------- Enceladus i laboratoriet (L3) ----------
  // Rejsen: "Enceladus" i bjælken, kameraet trækker sig væk, tæppet toner ind, og Enceladus hentes. Bagefter står man i
  // kredsløb om Enceladus med ringen ved Damascus Sulcus, og panelet har Enceladus' side
  await f((t) => t.rejsTil('enceladus'));
  const rejse = await f((t) => t.scenen().rejse);
  await vent((t) => t.måne() === 'enceladus' && t.tilstand() === 'kredsløb' && t.vist() && t.klar(), null, 240000);
  const ek = await f((t) => ({ s: t.scenen(), r: t.ringPå(), k: t.kamera() }));
  const eside = await side.evaluate(() => window.atomlabTest.solsystem.side());
  tjek('rejsen til Enceladus: kameraet trækker sig væk, og bagefter står man i kredsløb om Enceladus med ringen, og panelet har Enceladus\' side', rejse === 'væk' && ek.s.ring && ek.r[2] >= 56 && !ek.s.landskab && ek.k.afstand < 2000
    && eside.kort.includes('tigerstriberne') && eside.tal.includes('Saturn på himlen') && eside.emner.length === 4, JSON.stringify([rejse, ek, eside.kort, eside.tal]));
  await side.screenshot({ path: `${UD}/staa-enceladus-kredsloeb.png` });
  await hulIFaldet('Enceladus', 0, SE.klokke, 8, 3);
  // Landingen på kanten af revnen: Saturn (29,3° bred, ca. 15,5° oppe mod 337°) med ringene, Solen ca. 23° oppe mod
  // nordøst, fontænerne og sneen ses, og Saturns midte står i hullet
  await f((t) => t.land1());
  await f((t) => t.hop());
  await vent((t) => t.stillet() && t.land()?.skygger === 1 && !t.land().regner);
  const el = await f((t) => ({ l: t.land(), k: t.kamera(), j: t.jupiterSes(), fo: t.fontæner() }));
  tjek('Enceladus: på kanten i 1,7 m med Saturn og ringene (29,3° bred, ca. 15,5° oppe mod 337°) i billedet, Solen ca. 23° oppe mod nordøst, og fontænerne og sneen ses', el.l.måne === 'enceladus' && el.l.planet === 'saturn' && el.l.ringe && Math.abs(el.k.højde - 1.7) < 0.05
    && Math.abs(el.l.jupiterBredde - 29.3) < 0.1 && Math.abs(el.l.jupiterHøjde - 15.5) < 0.4 && Math.abs(el.l.jupiterKompas - 337.2) < 1 && el.j && Math.abs(el.l.solHøjde - 23.2) < 0.6 && el.l.jupiterKort
    && el.fo.synlig.nær && el.fo.synlig.sne && !el.fo.synlig.fjern && el.fo.stråler >= 8 && el.fo.styrke > 0.99, JSON.stringify(el));
  // (Isblokkenes skygger, 23. december 2026: som på Europa var det store felt tomt, så blokke over ca. 10 m væk ingen skygge kastede)
  const felterE = await f((t) => t.skyggeFelter());
  tjek('blokkenes skyggekort (Enceladus): både det store felt (±58 m) og det nære (±12 m) har skygger', felterE?.length === 2 && felterE.every((n) => n > 20), JSON.stringify(felterE));
  await side.screenshot({ path: `${UD}/staa-enceladus.png` });
  tjek('jorden tæt på (Enceladus): detaljerne hentet og blokkene af sne lagt med skyggekortet regnet (alle på et niveau efter størrelsen på skærmen)', el.l.detalje === 1 && el.l.blokke?.antal > 20 && el.l.blokke.regnet && el.l.blokke.former >= 6 && el.l.blokke.niveauer.reduce((a, x) => a + x, 0) === el.l.blokke.antal, JSON.stringify({ d: el.l.detalje, b: el.l.blokke }));
  // Knapperne: hoppet i stedet for puslespillet, "Solen bag Saturn", Europa og Enceladus i bjælken, og "Fontæner" i
  // Indstillinger
  const eknap = await side.evaluate(() => window.atomlabTest.solsystem.knapper());
  const estyr = await side.evaluate(() => window.atomlabTest.solsystem.styr());
  tjek('knapperne ved Enceladus: op i kredsløb, hop, "Solen bag Saturn", Europa og Enceladus, klokken og "Fontæner"', [KNAP.op, KNAP_ENCELADUS.hop, KNAP_ENCELADUS.formørkelse, 'Europa', 'Enceladus'].every((x) => eknap.includes(x)) && !eknap.includes(KNAP.pusle)
    && estyr.some((x) => x.navn === KNAP_ENCELADUS.klokke) && estyr.some((x) => x.navn === KNAP_ENCELADUS.fontæner), JSON.stringify([eknap, estyr]));
  // Mellemrum hopper og rører ikke tiden (jeres fund 7. december 2026: den startede også tiden, og banetegningen kom frem)
  const tidFør = await side.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  await side.evaluate(() => document.activeElement?.blur?.());
  await side.keyboard.press(' ');
  await side.waitForTimeout(300);
  const mr = await f((t) => ({ hop: t.hopNu(), tid: window.atomlabTest.solsystem.tidsknap() }));
  tjek('mellemrum hopper, og tiden står stadig, som den stod', Boolean(mr.hop) && mr.tid === tidFør, JSON.stringify([tidFør, mr]));
  // Hoppet: efter 26 s er man ca. 40 m oppe (v · t − ½ g t²), og bagefter står man i 1,7 m igen
  const hoppet = await f((t) => t.hopTil(26));
  await side.waitForTimeout(200);
  const ihop = await f((t) => t.hopNu());
  const hopSkilt = await f((t) => t.scenen().højde);
  tjek('under hoppet siger skiltet øverst, hvor højt fødderne er over isen ("… m over isen")', /^(3[6-9]|4[0-2]) m over isen$/.test(hopSkilt ?? ''), hopSkilt);
  await f((t, a) => t.hopTil(a), HOP_TID);
  await vent((t) => !t.hopNu() && t.stillet(), null, 10000);
  const efterHop = await f((t) => t.kamera());
  tjek('hoppet: ca. 40 m op efter 26 s og ned igen til 1,7 m', ihop && Math.abs(ihop.højde - 40.5) < 1.5 && Math.abs(efterHop.højde - 1.7) < 0.05, JSON.stringify([hoppet, ihop, efterHop]));
  // Banetegningen i laboratoriet: kommer, når tiden går, og prikken bevæger sig
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('hurtig'));
  await vent((t) => t.bane().vist, null, 10000);
  const b1 = await f((t) => t.bane());
  await side.waitForTimeout(1500);
  const b2 = await f((t) => t.bane());
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('pause'));
  tjek('banetegningen: kommer, når tiden går (⏩), og prikken flytter sig', b1.vist && (b1.prik[0] !== b2.prik[0] || b1.prik[1] !== b2.prik[1]) && b2.måler >= 25 && b2.måler <= 100, JSON.stringify([b1, b2]));
  // I laboratoriet står den foldet sammen til en lille knap, og et tryk folder den ud (jeres fund 7. december 2026)
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('spil'));
  await vent((t) => t.bane().vist, null, 10000);
  const foldMål = await side.evaluate(() => { const e = document.querySelector('#solsystem .maane-bane'); return { h: e.getBoundingClientRect().height, b: e.getBoundingClientRect().width }; });
  await side.click('#solsystem .maane-bane-fold');
  const udfoldet = await f((t) => t.bane());
  const udMål = await side.evaluate(() => document.querySelector('#solsystem .maane-bane').getBoundingClientRect().height);
  tjek('banetegningen står foldet sammen i laboratoriet (kun knappen, 44 px høj med kant, stilguiden A4), og et tryk folder den ud', b1.foldet && foldMål.h >= 44 && foldMål.h < 52 && !udfoldet.foldet && udMål > 90 && udMål < 200, JSON.stringify([b1.foldet, foldMål, udfoldet.foldet, udMål]));
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('pause'));
  await side.screenshot({ path: `${UD}/staa-enceladus-bane.png` });

  // ---------- Titan i laboratoriet (L4) ----------
  // Rejsen og kredsløbet: en orange kugle med ringen ved Ligeia Mare, og panelet har Titans side
  await f((t) => t.rejsTil('titan'));
  await vent((t) => { t.hop(); return t.måne() === 'titan' && t.tilstand() === 'kredsløb' && t.vist() && t.klar(); }, null, 240000);
  const tk = await f((t) => ({ s: t.scenen(), r: t.ringPå(), k: t.kamera() }));
  const tside = await side.evaluate(() => window.atomlabTest.solsystem.side());
  tjek('rejsen til Titan: kredsløbet med ringen ved Ligeia Mare, landskabet skjult, og panelet har Titans side', tk.s.ring && tk.r[2] >= 56 && !tk.s.landskab && tside.kort.includes('Ligeia Mare') && tside.tal.includes('Kløften') && tside.emner.length === 5, JSON.stringify([tk, tside.kort]));
  // Disen følger kloden, mens man trækker i Titan udefra (jeres fund på Iris Xe 13. december 2026: disen kom ét billede
  // for sent, i testbrowseren 54-160 km bagud). Efter hvert billede er disens kamera det, der blev tegnet med.
  {
    const c = await side.evaluate(() => { const r = document.querySelector('#solsystemVindue canvas').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await side.mouse.move(c.x, c.y);
    await side.mouse.down();
    const måling = [];
    for (let i = 1; i <= 8; i++) {
      await side.mouse.move(c.x + i * 25, c.y + i * 6);
      await side.evaluate(() => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))));
      const d = await f((t) => t.disKamera());
      måling.push({ fejl: Math.hypot(...d.dis.map((x, j) => x - d.nu[j])), nu: d.nu });
    }
    await side.mouse.up();
    const flyttet = Math.hypot(...måling[0].nu.map((x, j) => x - måling.at(-1).nu[j]));
    tjek('Titan udefra: disen følger kloden, mens man trækker (disens kamera højst 0,5 km fra det tegnede, og kameraet flyttede sig over 500 km)', flyttet > 500 && måling.every((m) => m.fejl < 0.5), JSON.stringify({ flyttet, fejl: måling.map((m) => +m.fejl.toFixed(2)) }));
  }
  // Faldet gennem disen: højden står øverst, lagene af dis ses midt i disen, landskabet ses først langt nede, og man
  // står på kanten af kløften i 1,7 m, ca. 300 m over havet, med Solen ca. 26° oppe (kl. 18)
  await f((t) => t.flyvTil(0.3));
  await vent((t) => t.land()?.kamH < 200, null, 30000);
  const iDis = await f((t) => ({ l: t.land(), s: t.scenen(), k: t.kamera() }));
  await f((t) => t.flyvTil(0.62));
  await vent((t) => t.land()?.kamH < 25, null, 30000);
  const nede = await f((t) => ({ l: t.land(), s: t.scenen() }));
  await f((t) => t.hop());
  await vent((t) => t.stillet() && t.land()?.ao === 1);
  const tl = await f((t) => ({ l: t.land(), k: t.kamera(), s: t.scenen(), sted: t.sted() }));
  tjek('faldet: i disen (over 60 km) står højden øverst, lagene af dis ses, og landskabet er skjult; få km oppe ses landskabet', /km/.test(iDis.s.højde ?? '') && iDis.l.kamH > 60 && iDis.l.dislag > 0.3 && !iDis.s.landskab
    && nede.s.landskab && nede.l.kamH < 25, JSON.stringify([iDis, nede]));
  tjek('Titan: på kanten i 1,7 m (ca. 300 m over havet), Solen ca. 26° oppe mod vest, ingen skyggekort (kun AO), og Saturn er ikke med', tl.sted === 'kant' && Math.abs(tl.k.højde - 1.7) < 0.05 && tl.l.måne === 'titan' && Math.abs(tl.l.højde - 300) < 30
    && Math.abs(tl.l.solHøjde - 25.6) < 0.6 && Math.abs(tl.l.solKompas - 278) < 2 && tl.l.ao === 1 && !tl.l.ringe && tl.k.glød === false && !tl.s.modJupiter, JSON.stringify(tl));
  await side.screenshot({ path: `${UD}/staa-titan.png` });
  // (Rundere sten: alle sten på et niveau, og den, der fylder mest, på et, der er fint nok til dens størrelse på skærmen)
  const tb = tl.l.blokke, tg = tb?.grænser?.[tb.nærmest?.niv];
  tjek('jorden tæt på (Titan): detaljerne hentet og småstenene lagt ved kanten og stranden (den bløde skygge under dem regnet), og den største på skærmen har et niveau, der er fint nok', tl.l.detalje === 1 && tb?.antal > 30 && tb.regnet && tb.niveauer.reduce((a, x) => a + x, 0) === tb.antal && (tg === null || tb.nærmest.px <= tg), JSON.stringify({ d: tl.l.detalje, b: tb }));
  const tknap = await side.evaluate(() => window.atomlabTest.solsystem.knapper());
  const tstyr = await side.evaluate(() => window.atomlabTest.solsystem.styr());
  // (ingen tekst to gange: KNAP_TITAN flettes oven i KNAP, og en nøgle med samme navn gav engang to "↑ Op på kanten")
  tjek('knapperne ved Titan: op i kredsløb, "Ned til søen", "Kast en isklump", Europa, Enceladus og Titan, klokken og "Regn (sjælden)", og ingen knap to gange', [KNAP.op, KNAP_TITAN.tilSøen, KNAP_TITAN.kast, 'Europa', 'Enceladus', 'Titan'].every((x) => tknap.includes(x)) && !tknap.includes(KNAP.pusle) && !tknap.includes(KNAP.formørkelse) && new Set(tknap).size === tknap.length
    && tstyr.some((x) => x.navn === KNAP_TITAN.klokke) && tstyr.some((x) => x.navn === KNAP_TITAN.regn), JSON.stringify([tknap, tstyr]));
  // Ned til søen: kameraet går ned på stranden (ca. 300 m lavere) og ser ud over bugten. Et kast: klumpen flyver i en
  // langsom bue (flere sekunder), plasker og synker, og lupen viser den synke, til den ligger på bunden
  // Vejen ned til søen og op igen går over landskabet, ikke gennem klippen (jeres fund 8. december 2026): mindst 1 m over
  // jorden hele vejen (i enderne står man i øjenhøjde) og mindst 30 m midt på
  const vejS = await f((t) => t.strandVej());
  tjek('"Ned til søen" og "Op på kanten": kameraet er aldrig inde i landskabet (mindst 1 m over jorden, midt på mindst 30 m)', vejS && ['ned', 'op'].every((n) => vejS[n].min > 1 && vejS[n].midt > 30), JSON.stringify(vejS));
  await f((t) => t.tilStrand());
  await vent((t) => { t.hop(); return t.stillet() && t.sted() === 'strand'; });
  const strand = await f((t) => t.kamera());
  const kastet = await f((t) => t.kast());
  const iLuften = await f((t) => t.isklump());
  await vent((t) => t.isklump()?.fase === 'synker', null, 30000);
  const lupe = await side.evaluate(() => { const e = document.querySelector('#solsystem .maane-lupe'); const r = e.getBoundingClientRect(); const v = document.getElementById('solsystemVindue').getBoundingClientRect(); return { vist: !e.hidden, inden: r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom, b: r.width }; });
  await vent((t) => t.isklump()?.fase === 'bund', null, 30000);
  const bund = await f((t) => t.isklump());
  tjek('stranden: ca. 300 m lavere, og en isklump flyver i en langsom bue (over 3 s), plasker og synker til bunden, og lupen står inden for scenen', strand.højde < -250 && kastet && iLuften.fase === 'luft' && iLuften.buen > 3 && lupe.vist && lupe.inden && lupe.b >= 110 && lupe.b <= 170
    && bund.dybde > 0.6 && Math.abs(bund.synk - 0.61) < 0.03, JSON.stringify([strand.højde, kastet, iLuften, lupe, bund]));
  await side.screenshot({ path: `${UD}/staa-titan-strand.png` });
  // Stenene ligger på den jord, man ser (Titans sten, 23. december 2026: nettets midte lå på kanten 1.345 m væk, så jorden på
  // stranden lå op til 35 cm forkert, og stenene svævede). Nettet tegnes lige oppefra med højden som farve og holdes op mod
  // højden, hver sten er lagt på (aPlan), inden for 15 m af kameraet.
  const stenJord = await side.evaluate(async () => {
    const THREE = await import('three');
    const { verden } = await import('/js/scene3d.js');
    const r = verden.renderer, net = [], sten = [];
    verden.scene.traverse((o) => { if (o.geometry?.attributes?.polar && o.material.uniforms.uHav) net.push(o); else if (o.isInstancedMesh && o.geometry.attributes.aPlan && o.geometry.attributes.aInfo && o.material.uniforms.uHav) sten.push(o); });
    const mat = net[0].material, rod = net[0].parent, kam = mat.uniforms.uKam.value, N = 512, B = 16;
    const hMat = new THREE.ShaderMaterial({ uniforms: mat.uniforms, vertexShader: mat.vertexShader, fragmentShader: 'varying vec3 vRel; void main() { gl_FragColor = vec4(vRel.y, 1.0, 0.0, 1.0); }' });
    const mål = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const cam = new THREE.OrthographicCamera(-B / 1000, B / 1000, B / 1000, -B / 1000, 0.05, 3);
    cam.up.set(0, 0, -1);
    cam.position.set(kam.x / 1000, 1, kam.z / 1000).applyMatrix4(rod.matrixWorld);
    cam.lookAt(new THREE.Vector3(kam.x / 1000, 0, kam.z / 1000).applyMatrix4(rod.matrixWorld));
    const andre = rod.children.filter((o) => !net.includes(o) && o.visible), px = new Float32Array(N * N * 4), før = r.getRenderTarget();
    for (const o of andre) o.visible = false;
    for (const o of net) o.material = hMat;
    r.setRenderTarget(mål); r.clear(); r.render(rod, cam); r.readRenderTargetPixels(mål, 0, 0, N, N, px); r.setRenderTarget(før);
    for (const o of net) o.material = mat;
    for (const o of andre) o.visible = true;
    hMat.dispose(); mål.dispose();
    const ud = { øje: kam.y - px[((N / 2) * N + N / 2) * 4], sten: 0, størst: 0, svæver: 0, midt: mat.uniforms.uNetMidt?.value.toArray() };
    for (const o of sten) for (let i = 0; i < o.count; i++) {
      const M = o.instanceMatrix.array, k = i * 16, x = M[k + 12] - kam.x, z = M[k + 14] - kam.z;
      if (Math.hypot(x, z) > 15) continue;
      const j = (Math.floor(((B - z) / (2 * B)) * N) * N + Math.floor(((x + B) / (2 * B)) * N)) * 4;
      if (!px[j + 1]) continue;
      ud.sten++;
      ud.størst = Math.max(ud.størst, Math.abs(o.geometry.attributes.aPlan.array[i * 3] - px[j]));
      if (M[k + 13] > px[j]) ud.svæver++;
    }
    return ud;
  });
  tjek('Titans strand: stenene ligger på den jord, man ser (højst 3 cm fra nettet), ingen svæver, og øjnene er 1,7 m over den', stenJord.sten > 20 && stenJord.størst < 0.03 && stenJord.svæver === 0 && Math.abs(stenJord.øje - 1.7) < 0.1, JSON.stringify(stenJord));
  const felterT = await f((t) => t.skyggeFelter());
  tjek('stenenes skyggekort (Titan): både det store felt (±22 m) og det nære (±5 m) har den bløde skygge under stenene', felterT?.length === 2 && felterT.every((n) => n > 5), JSON.stringify(felterT));
  // Regnen (laboratoriet): kontakten "Regn (sjælden)" lader det regne, og det holder op igen
  await f((t) => t.regn(true));
  await vent((t) => t.regn() > 0.9 && t.land().regn > 0.9, null, 10000);
  await f((t) => t.regn(false));
  await vent((t) => t.regn() === 0, null, 10000);
  tjek('regnen: kontakten lader det regne (dråber og ringe på søen) og holde op igen', true);
  await f((t) => t.tilKant());
  await vent((t) => { t.hop(); return t.stillet() && t.sted() === 'kant'; });

  // Underteksterne ved hurtige skift mellem månerne (jeres fund 11. december 2026): Med køen efter læsetid (som uden ?test)
  // venter teksterne om Titan, når man går op i kredsløb. Rejsen til en ny måne vises med det samme, og intet om den
  // forrige måne står eller venter bagefter, heller ikke når man rejser videre lige efter ankomsten.
  {
    const ut = () => side.evaluate(() => window.atomlabTest.beskeder.undertekst());
    await side.evaluate(() => window.atomlabTest.beskeder.tændKø(true));
    await f((t) => t.op1());
    await f((t) => t.hop());
    await vent((t) => t.tilstand() === 'kredsløb');
    const før = await ut();
    await f((t) => t.rejsTil('enceladus'));
    const rejs1 = await ut();
    await vent((t) => { t.hop(); return t.måne() === 'enceladus' && t.tilstand() === 'kredsløb' && t.vist() && t.klar(); }, null, 240000);
    const frem1 = await ut();
    await f((t) => t.rejsTil('europa'));
    const rejs2 = await ut();
    await vent((t) => { t.hop(); return t.måne() === 'europa' && t.tilstand() === 'kredsløb' && t.vist() && t.klar(); }, null, 240000);
    const frem2 = await ut();
    await side.evaluate(() => window.atomlabTest.beskeder.tændKø(false));
    const om = (u, navn) => u && `${u.titel} ${u.tekst}`.includes(navn);
    tjek('underteksterne: rejsen til en ny måne vises med det samme (Titans tekster, der ventede, glemmes), og ved ankomsten og en ny rejse lige efter handler teksten om den nye måne', før?.ventende >= 1 && om(rejs1, 'Enceladus') && rejs1.ventende === 0
      && om(frem1, 'Enceladus') && !om(frem1, 'Titan') && om(rejs2, 'Europa') && rejs2.ventende === 0 && !om(rejs2, 'Enceladus') && om(frem2, 'Europa') && !om(frem2, 'Enceladus'), JSON.stringify({ før, rejs1, frem1, rejs2, frem2 }));
  }

  // Videre til et andet fænomen: kameraets near, "op", gløden og styringen er sat tilbage
  await side.evaluate(() => atomlabTest.solsystem.vælg('aarstider'));
  await side.waitForTimeout(800);
  const efter = await side.evaluate(async () => { const { verden } = await import('/js/scene3d.js'); return { near: verden.kamera.near, glød: verden.glød?.enabled ?? null, up: verden.kamera.up.toArray(), styring: verden.styring.enabled, drej: verden.styring.rotateSpeed, zoom: verden.kamera.zoom, pusle: Boolean(document.querySelector('.maane-pusle, .maane-ring')) }; });
  tjek('bagefter: near, "op", gløden, styringen, drejningen og zoom er sat tilbage, og lagene i scenen er væk', efter.near === før.near && efter.glød === før.glød && efter.up.join() === før.up.join() && efter.styring && efter.drej === 1 && efter.zoom === 1 && !efter.pusle, JSON.stringify([før, efter]));

  // ---------- Turen "Stå på månerne" (trin 1-2) ----------
  const tur = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  tur.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  tur.on('pageerror', (e) => konsol.push(e.message));
  await tur.goto(`${ADRESSE}?test&forloeb=${STÅ_PÅ_MÅNERNE.id}#solsystem`);
  await tur.waitForFunction(() => document.querySelector('#solsystem.i-forløb > .forløb-linje'), null, { timeout: 60000 });
  const ft = (kode, a) => tur.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const fvent = (kode, a, ms = 120000) => tur.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 100 });
  const fase = () => tur.evaluate(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase);
  await fvent((t) => t.vist() && t.klar());
  const t1 = await ft((t) => ({ trin: t.trin(), fase: t.fase(), ring: t.scenen().ring, jup: t.jupiterSes(), gæt: document.querySelectorAll('#solsystem .fl-gæt').length }));
  tjek('turen, trin 1: ringen er fremme, intet gæt, og Jupiter ses ikke før landingen', t1.trin === 'land' && t1.fase === 'gør' && t1.ring && !t1.jup && t1.gæt === 0, JSON.stringify(t1));
  await ft((t) => t.visMigNu()); // ("Næste ›" før handlingen lander)
  await fvent((t) => t.scenen().flyver);
  await ft((t) => t.hop());
  await fvent((t) => t.stillet());
  const lige = await fase();
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 30000 });
  const skilte = await ft((t) => t.skilte());
  tjek('turen, trin 1: Så kommer først et par sekunder efter landingen (billedet først), og skiltet ved Jupiter står inden for scenen', lige !== 'så' && skilte.some((s) => /Jupiter: ca\. 23/.test(s.tekst) && s.inden), JSON.stringify([lige, skilte]));
  await tur.click('#solsystem .fl-næste');
  await fvent((t) => t.trin() === 'pusle' && t.tilstand() === 'pusle');
  const t2 = await ft((t) => t.pusle());
  await fvent((t) => t.pusle().fase === 'spil');
  tjek('turen, trin 2: Galileos billede står helt et øjeblik, og så bliver flagerne gule og flyttes af sig selv', t2.fase === 'billede' && t2.lagt.every(Boolean), JSON.stringify(t2));
  await ft((t) => t.visMigNu());
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 30000 });
  await tur.click('#solsystem .fl-næste');
  // Trin 3: rejsen til Enceladus, kredsløbet med ringen, og fontænerne er slukket, til man flyver ned
  await fvent((t) => t.trin() === 'revne' && t.måne() === 'enceladus' && t.tilstand() === 'kredsløb' && t.klar(), null, 240000);
  const t3 = await ft((t) => ({ fase: t.fase(), ring: t.scenen().ring, fo: t.fontæner() }));
  tjek('turen, trin 3: rejsen til Enceladus, intet gæt, ringen er fremme, og fontænerne er slukket, til man flyver ned', t3.fase === 'gør' && t3.ring && !t3.fo.synlig.fjern && !t3.fo.synlig.nær, JSON.stringify(t3));
  await ft((t) => t.visMigNu());
  await fvent((t) => t.scenen().flyver);
  await ft((t) => t.hop());
  await fvent((t) => t.stillet());
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 30000 });
  const skilte3 = await ft((t) => ({ s: t.skilte(), fo: t.fontæner() }));
  tjek('turen, trin 3: efter landingen ses fontænerne, og skiltene ved Saturn ("ca. 56 × Månen") og fontænerne står inden for scenen', skilte3.fo.synlig.nær && skilte3.s.some((x) => /Saturn: ca\. 56/.test(x.tekst) && x.inden) && skilte3.s.some((x) => /Fontæner/.test(x.tekst)), JSON.stringify(skilte3));
  await tur.screenshot({ path: `${UD}/staa-tur-3.png` });
  // Trin 4: banetegningen kommer først efter gættet, ⏩ lader Enceladus kredse, og Så kommer efter en hel omgang
  await tur.click('#solsystem .fl-næste');
  await fvent((t) => t.trin() === 'banen');
  const b0 = await ft((t) => t.bane().vist);
  await tur.click('#solsystem .fl-gæt >> nth=1');
  await fvent((t) => t.bane().vist, null, 10000);
  const peg = await tur.evaluate(() => { const b = document.querySelector('#solsystemTid button[data-tid="hurtig"]'); const r = b.getBoundingClientRect(); return { ring: b.classList.contains('gul-ring'), synlig: r.width > 0 && r.height > 0 && getComputedStyle(b.closest('.bjælke-række')).display !== 'none', tekst: document.querySelector('#solsystem > .forløb-linje')?.textContent ?? '' }; });
  const bane4 = await ft((t) => t.bane());
  tjek('turen, trin 4: tidsknappen kan ses, ⏩ har den gule ring, teksten siger "ved den gule ring nederst til højre", og banetegningen er foldet ud', peg.ring && peg.synlig && /gule ring nederst til højre/.test(peg.tekst) && !bane4.foldet, JSON.stringify([peg, bane4]));
  await ft((t) => t.visMigNu());
  const tid4 = await tur.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 90000 });
  tjek('turen, trin 4: banetegningen kommer først efter gættet, "Vis mig" trykker ⏩, og Så kommer efter en omgang', !b0 && tid4 === 'hurtig', JSON.stringify([b0, tid4]));
  await tur.screenshot({ path: `${UD}/staa-tur-4.png` });
  await tur.evaluate(() => window.atomlabTest.solsystem.sætTid('pause'));
  // Trin 5: rejsen til Titan, kredsløbet med ringen (søerne ses ikke gennem disen), faldet og skiltene ved søen og floden
  await tur.click('#solsystem .fl-næste');
  await fvent((t) => { t.hop(); return t.trin() === 'disen' && t.måne() === 'titan' && t.tilstand() === 'kredsløb' && t.klar(); }, null, 240000);
  const t5 = await ft((t) => ({ fase: t.fase(), ring: t.scenen().ring, landskab: t.scenen().landskab }));
  tjek('turen, trin 5: rejsen til Titan, intet gæt, og ringen er fremme (landskabet og søerne er skjult)', t5.fase === 'gør' && t5.ring && !t5.landskab, JSON.stringify(t5));
  await ft((t) => t.visMigNu());
  await fvent((t) => t.scenen().flyver);
  await ft((t) => t.hop());
  await fvent((t) => t.stillet());
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 30000 });
  const skilte5 = await ft((t) => t.skilte());
  tjek('turen, trin 5: efter landingen står skiltene ved søen ("flydende metan") og floden inden for scenen', skilte5.some((x) => /flydende metan/.test(x.tekst) && x.inden) && skilte5.some((x) => /Floden/.test(x.tekst) && x.inden), JSON.stringify(skilte5));
  await tur.screenshot({ path: `${UD}/staa-tur-5.png` });
  // Trin 6: ned til søen, gættet, "Vis mig" kaster en isklump, lupen viser den synke, og Så kommer, når den ligger på bunden
  await tur.click('#solsystem .fl-næste');
  await fvent((t) => { t.hop(); return t.trin() === 'isklump' && t.sted() === 'strand' && t.stillet(); }, null, 60000);
  const t6 = await ft((t) => ({ fase: t.fase(), klump: t.isklump() }));
  await tur.click('#solsystem .fl-gæt >> nth=2');
  await ft((t) => t.visMigNu());
  await fvent((t) => t.isklump()?.fase === 'synker', null, 30000);
  const lupe6 = await tur.evaluate(() => !document.querySelector('#solsystem .maane-lupe').hidden);
  await tur.waitForFunction(() => document.querySelector('#solsystem > .forløb-linje')?.dataset.fase === 'så', null, { timeout: 60000 });
  const mærke6 = await ft((t) => t.færdigKort()?.titel ?? '');
  tjek('turen, trin 6: nede ved søen, gættet står, "Vis mig" kaster isklumpen, lupen viser den synke, og mærket "Isen synker ✓" kommer', t6.fase === 'gæt' && t6.klump.fase === 'klar' && lupe6 && /Isen synker/.test(mærke6), JSON.stringify([t6, lupe6, mærke6]));
  await tur.screenshot({ path: `${UD}/staa-tur-6.png` });
  await tur.click('#solsystem .fl-næste');
  await tur.waitForFunction(() => document.querySelector('#solsystem .tur-slut'), null, { timeout: 30000 });
  const kort = await læsSlutKort(tur, 'solsystem');
  tjek('turen: "Det så du" med kernesætning A og opsamlingen kan læses uden at rulle, og vejene er "Leg frit", "Næste tur: … ›", "Se Europa ved Jupiter" og "Tag turen igen"', kort.ok && kort.tekst.includes(STÅ_PÅ_MÅNERNE.kernesætning) && kort.lille.includes(STÅ_PÅ_MÅNERNE.slut)
    && kort.veje.join('|') === 'Leg frit|Se Europa ved Jupiter ›|Tag turen igen' && /^Næste tur: /.test(kort.næste?.tekst ?? ''), JSON.stringify(kort.veje));
  await fvent((t) => t.stillet(), null, 30000);
  tjek('turen: man står stadig ved Titans sø bag kortet', await ft((t) => t.tilstand()) === 'står' && await ft((t) => t.måne()) === 'titan');
  // "Reducer bevægelse" (ROLIG): Flyvningen ned er en toning (tæppet toner ind, kameraet hopper, og tæppet toner ud)
  {
    const rc = await browser.newContext({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
    const r = await rc.newPage();
    r.on('pageerror', (e) => konsol.push(e.message));
    await r.goto(`${ADRESSE}?test#solsystem`);
    await r.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 60000 });
    await r.evaluate(() => atomlabTest.solsystem.vælg('staamaaner'));
    await r.waitForFunction(() => { const t = atomlabTest.solsystem.fænomen(); return t.vist() && t.klar(); }, null, { timeout: 120000, polling: 100 });
    // Trykket og aflæsningen i samme kald: Toningen varer 0,33 s i rigtig tid, og fik testen ikke CPU imellem to kald, stod
    // man allerede på isen (genskabt 24. december 2026 ved at give testens proces lav prioritet)
    const ind = await r.evaluate(() => {
      const t = atomlabTest.solsystem.fænomen();
      t.trykRing();
      return { tæppe: document.querySelector('.maane-taeppe')?.style.opacity, tilstand: t.tilstand() };
    });
    await r.waitForFunction(() => atomlabTest.solsystem.fænomen().stillet() && document.querySelector('.maane-taeppe')?.style.opacity === '0', null, { timeout: 30000, polling: 50 });
    const ude = await r.evaluate(() => atomlabTest.solsystem.fænomen().kamera());
    tjek('"reducer bevægelse": flyvningen ned er en toning (tæppet toner ind, og bagefter står man på isen, og tæppet er væk)', ind.tæppe === '1' && ind.tilstand === 'ned' && Math.abs(ude.højde - 1.7) < 0.05, JSON.stringify([ind, ude]));
    await rc.close();
  }
  tjek('konsollen er uden fejl', konsol.length === 0, konsol.join(' | '));
  await browser.close();
}
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
