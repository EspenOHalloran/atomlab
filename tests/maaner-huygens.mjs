// "Land med Huygens" (spor Måner, M5a og M5b, docs/drejebog-maaner.md afsnit 7-8): tidsplanen, billederne, uret og
// teksterne i Node, og i browseren forløbets trin 1 (slip Huygens: Cassini, turen ind og faldskærmen), trin 2 (turen ned
// gennem disen med ⏩, højdemåleren, uret, der skifter til Jorden, og Huygens' kamera, der først ser jorden ca. 30 km
// oppe), trin 3 (lampen 700 m oppe, landingen, billedet fra jorden og stenene med linealen), trin 4 (modtagerne A og B og
// de 350 billeder), "Det så du" med kernesætning A og vejene, og "Leg frit" (laboratoriets bladring med etapen "Landet" og
// kontakten "Huygens' kamera"), lyset under turen (scenens fælles lys slukket) og konsollen er uden fejl.
import { statSync, readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort } from './hjaelp.mjs';
import { FALDSKÆRM_KM, NED_S, LYSTID_S, SE_JORDEN_KM, VENT_KM, LAMPE_KM, BILLEDER, KREDIT, ETAPER, SIDE, JORDEN, KANALER, STRIMMEL, højdeVed, tidVed, billedeVed, urTekst, skærmVed } from '../js/data/maaner/landhuygens.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { SIDER as SATURN } from '../js/data/sider/saturn.js';
import { LAND_MED_HUYGENS } from '../js/data/forloeb/land-med-huygens.js';
import { FÆNOMEN_IDER } from '../js/data/faenomener.js';
import { forløbMed } from '../js/data/forloeb/liste.js';
const UD = billedmappe('maaner');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const SONDE = process.env.HUYGENS === 'gammel' ? '&huygens=gammel' : ''; // HUYGENS=gammel: den samme test med de enkle former (nødløsningen)

// ---------- Uden browser ----------
{
  const ids = FÆNOMEN_IDER.solsystem;
  tjek('landhuygens står lige efter underisen i FÆNOMEN_IDER, og forløbet findes i listen', ids[ids.indexOf('underisen') + 1] === 'landhuygens' && forløbMed('land-med-huygens') === LAND_MED_HUYGENS && LAND_MED_HUYGENS.fænomen === 'landhuygens');
  // Tidsplanen: 160 km ved faldskærmen, jorden efter 2 t 27 min 50 s, altid nedad, og tidVed er det omvendte
  let nedad = true, før = Infinity;
  for (let s = 0; s <= NED_S; s += 30) { const h = højdeVed(s); if (h > før) nedad = false; før = h; }
  const rundt = [150, 125, 80, 50, 30, 10, 1, 0.3].every((h) => Math.abs(højdeVed(tidVed(h)) - h) < 1e-6);
  tjek('tidsplanen: 160 km ved faldskærmen, jorden efter 2 t 27 min 50 s, altid nedad, og tidVed er det omvendte', højdeVed(0) === FALDSKÆRM_KM && højdeVed(NED_S) === 0 && NED_S === 8870 && nedad && rundt
    && tidVed(SE_JORDEN_KM) > 50 * 60 && tidVed(SE_JORDEN_KM) < 70 * 60 && skærmVed(14 * 60) === 'stor' && skærmVed(16 * 60) === 'lille', String(tidVed(SE_JORDEN_KM) / 60));
  // Billederne: højden fra filmen, faldende, filerne findes, og de fylder under 1 MB tilsammen
  let bytes = 0, findes = true;
  for (const b of BILLEDER) { try { bytes += statSync(new URL(`../billeder/solsystem/${b.fil}`, import.meta.url)).size; } catch { findes = false; } }
  tjek('billederne fra luften: 15 med faldende højde fra 147,7 til 0,7 km, filerne findes og fylder under 1 MB', BILLEDER.length === 15 && BILLEDER.every((b, i) => i === 0 || b.km < BILLEDER[i - 1].km)
    && BILLEDER[0].km === 147.7 && BILLEDER.at(-1).km === 0.7 && findes && bytes < 1e6, `${bytes} ${findes}`);
  tjek('billedeVed: intet over det første billede, ellers det seneste (ved 26 km billedet fra 30,8 km)', billedeVed(150) === null && billedeVed(26).km === 30.8 && billedeVed(25.4).km === 25.4 && billedeVed(0.5).km === 0.7);
  // Uret: Jorden har intet hørt den første time (signalet er 67 min om det), og bagefter ligger det over en time bagud
  const u1 = urTekst(30 * 60, true), u2 = urTekst(100 * 60, true), u3 = urTekst(100 * 60);
  tjek('uret: Jorden har intet hørt efter 30 min, efter 100 min har Jorden hørt 0 t 33 min, ved Titan 1 t 40 min', LYSTID_S > 3600 && u1.tal === 'intet endnu' && u2.tal === '0 t 33 min' && u3.tal === '1 t 40 min', JSON.stringify([u1, u2, u3]));
  // Teksterne: to trin, gæt med svar, Så under 160 tegn, og fælden "kom ud af disen" står ingen steder
  const alt = JSON.stringify([LAND_MED_HUYGENS, SIDE, ETAPER]);
  tjek('forløbet: fire trin (slip, disen, landet, tabt), kun trin 4 har et gæt med ét rigtigt svar, Så under 160 tegn, og ingen siger "ud af disen"', LAND_MED_HUYGENS.trin.map((t) => t.id).join() === 'slip,disen,landet,tabt'
    && LAND_MED_HUYGENS.trin.every((t) => t.så.length <= 160) && LAND_MED_HUYGENS.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'tabt' && LAND_MED_HUYGENS.trin[3].gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1 && !/ud af disen/i.test(alt) && /30 km/.test(LAND_MED_HUYGENS.trin[1].så), LAND_MED_HUYGENS.trin.map((t) => t.så.length).join());
  tjek('siden: Kort højst tre sætninger, højst fire spørgsmål, ESA\'s credit under Billeder, Ærligt talt om spoling, tegning og sondens fliser, og folien under For nørder', SIDE.kort.split(/\.\s/).length <= 3 && SIDE.emner.length <= 4 && SIDE.billeder.includes(KREDIT) && /spolet/.test(SIDE.ærligt) && /tegnet af os/.test(SIDE.ærligt)
    && /ikke fundet, hvor mange fliser/.test(SIDE.ærligt) && /folie[^<]*brændte/.test(SIDE.nørd));
  const kilder = readFileSync(new URL('../billeder/solsystem/KILDER.md', import.meta.url), 'utf8');
  tjek('KILDER.md har rækkerne for Huygens\' billeder (luften og jorden) med ESA\'s standardlicens', /huygens\/luft-1477\.webp[\s\S]*PIA07234[\s\S]*standardlicens/.test(kilder) && /huygens\/jorden\.webp[^\n]*PIA07232[^\n]*standardlicens/.test(kilder));
  // M5b: kernesætning A, stenene (15 og 4 cm, 85 cm væk, inde i billedet), kanalerne, ordet metan og linket ved Titan
  const k = LAND_MED_HUYGENS.kernesætning;
  let jordFil = 0; try { jordFil = statSync(new URL(`../billeder/solsystem/${JORDEN.fil}`, import.meta.url)).size; } catch {}
  tjek('M5b: kernesætning A, stenene på 15 og 4 cm inde i billedet, 350 af 700 billeder, strimlen og billedet fra jorden findes', /floder og sten af is/.test(k) && /halvdelen af billederne gik tabt/.test(k)
    && JORDEN.sten.map((st) => st.cm).join() === '15,4' && JORDEN.afstandCm === 85 && JORDEN.sten.every((st) => st.x >= 0 && st.x + st.b <= 100 && st.y + st.h <= 100) && KANALER.planlagt === 700 && KANALER.kom === 350
    && STRIMMEL.length === 8 && jordFil > 2000 && jordFil < 300000 && LAMPE_KM < VENT_KM && VENT_KM < 1, String(jordFil));
  const metan = ORDBOG.find((o) => o.id === 'metan');
  tjek('M5b: ordet metan står i Ordbogen og i trin 3, og "Land med Huygens ›" står ved Titan', metan && metan.tekst.length < 260 && LAND_MED_HUYGENS.trin[2].ord.includes('metan') && /metan/.test(LAND_MED_HUYGENS.trin[2].så)
    && SATURN.titan.emner.some((e) => e.tekst.includes('data-gaa="solsystem:landhuygens"')), metan?.tekst.length);
}

// ---------- I browseren ----------
if (!process.argv.includes('--uden-browser')) {
  const browser = await chromium.launch({ args: ARGS });
  const side = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const konsol = [];
  side.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  side.on('pageerror', (e) => konsol.push(e.message));
  await side.addInitScript(() => { try { localStorage.clear(); } catch {} });
  await side.goto(`${ADRESSE}?test${SONDE}&forloeb=land-med-huygens#solsystem`);
  await side.waitForFunction(() => window.atomlabTest?.solsystem?.fænomen?.()?.kører?.() === 'land-med-huygens', null, { timeout: 60000 });
  const f = (kode, a) => side.evaluate(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a]);
  const vent = (kode, a, ms = 30000) => side.waitForFunction(([k, a]) => { const t = window.atomlabTest.solsystem.fænomen(); return new Function('t', 'a', `return (${k})(t, a)`)(t, a); }, [kode.toString(), a], { timeout: ms, polling: 100 });
  const klik = (sel) => side.click(`#solsystem .forløb-linje ${sel}`);
  const spol = (s) => side.evaluate((s) => window.atomlabTest.solsystem.spol(s), s);

  const træ = await side.evaluate(() => window.atomlabTest.solsystem.træ().map((b) => b.id));
  tjek('trin 1: forløbet starter ved Cassini 25. december 2004, og "Land med Huygens" står i listen lige efter "Under isen"', (await f((t) => t.trin() === 'slip' && t.scenen() === 'cassini' && t.huygens().vist && /25\. december 2004/.test(t.ned().dato) && !t.ned().måler))
    && træ.indexOf('landhuygens') > træ.indexOf('underisen') && træ.slice(træ.indexOf('underisen') + 1, træ.indexOf('landhuygens')).every((id) => id.startsWith('tur:')), træ.join());
  await spol(0.5);
  await side.screenshot({ path: `${UD}/huygens-cassini.png` });
  const skilte = () => side.evaluate(() => import('./js/forloeb.js').then((m) => m.forløbTest().skilte()));
  const sk1 = await skilte();
  tjek('trin 1 (B20): skiltene "Cassini" og "Huygens" står inden for scenen', sk1.map((s) => s.tekst).join() === 'Cassini,Huygens' && sk1.every((s) => s.inden), JSON.stringify(sk1));
  // Trin 1: "Slip Huygens" i linjen. Huygens glider fri, "Tre uger senere", turen ind med skæret, og faldskærmen
  await klik('.fl-handling[data-knap="slip"]');
  await spol(3.5);
  const ind = await f((t) => ({ fase: t.scenen(), skær: t.skær(), h: t.huygens().hIndgang }));
  await spol(2);
  const indMidt = await f((t) => ({ fase: t.scenen(), skær: t.skær(), h: t.huygens().hIndgang, dato: t.ned().dato }));
  await side.screenshot({ path: `${UD}/huygens-ind.png` });
  await spol(4);
  await vent((t) => t.fase() === 'så');
  const ned = await f((t) => ({ fase: t.scenen(), ...t.ned() }));
  tjek('trin 1: Huygens glider fri og suser ind i luften med et skær, datoen bliver 14. januar 2005, og faldskærmen kommer ud ved 160 km', ['rejse', 'ind'].includes(ind.fase) && indMidt.fase === 'ind' && indMidt.skær && indMidt.h < 1270 && /14\. januar 2005/.test(indMidt.dato)
    && ned.fase === 'ned' && ned.vist && ned.måler && ned.h > 150 && ned.h <= 160 && ned.skærm === 'stor' && !(await f((t) => t.rumVist())), JSON.stringify([ind, indMidt, ned]));

  // Trin 2: ⏩ slås til, og turen spoles. Højt oppe ser kameraet kun dis, og uret viser, at Jorden intet har hørt
  await klik('.fl-næste');
  await vent((t) => t.trin() === 'disen');
  const h0 = (await f((t) => t.ned())).h;
  await spol(2);
  const h1 = (await f((t) => t.ned())).h;
  tjek('trin 2: turen ned starter med trinet (intet gæt)', h1 < h0, `${h0} ${h1}`);
  tjek('trin 2: tidsknappen står på ⏩, og Huygens\' kamera viser billedet fra 147,7 km under 150 km', (await side.evaluate(() => window.atomlabTest.solsystem.tidsknap())) === 'hurtig' && (await f((t) => t.hurtig())));
  await spol(1); // (ca. 450 s i faldskærmen med de 2 s ovenfor: under 147,7 km)
  const højt = await f((t) => t.ned());
  await f((t) => t.skiftUr());
  const urJ = await f((t) => t.ned().ur);
  await f((t) => t.skiftUr());
  tjek('trin 2: højt oppe viser kameraet billedet fra 147,7 km, og et tryk på uret viser, at Jorden intet har hørt endnu', højt.kamera && højt.billede === 147.7 && /Hørt på Jorden\s*intet endnu/.test(urJ), JSON.stringify([højt.billede, urJ]));
  // Ned til ca. 28 km: Billedet fra 30,8 km, hvor jorden kan ses, lyser op (spolingen kan gå lidt for langt under
  // belastning, så der er god plads til billedet fra 25,4 km)
  await spol((tidVed(28) - højt.s) / 150);
  const lavt = await f((t) => ({ ...t.ned(), jordenKlasse: document.querySelector('#solsystem .ui-huygens-kamera').classList.contains('jorden') }));
  await side.screenshot({ path: `${UD}/huygens-30km.png` });
  tjek('trin 2: ca. 28 km oppe viser kameraet billedet fra 30,8 km, som lyser op, og den lille faldskærm er ude', lavt.h < 30.8 && lavt.h > 25.4 && lavt.billede === 30.8 && lavt.jordenKlasse && lavt.skærm === 'lille' && lavt.set.includes(53.4), JSON.stringify(lavt));
  // Et tryk på kameraet gør det større, og et til gør det lille igen
  await side.click('#solsystem .lh-billede');
  const stor = await f((t) => t.ned().stor);
  await side.click('#solsystem .lh-billede');
  tjek('Huygens\' kamera: et tryk gør billedet større, et til gør det lille igen', stor && !(await f((t) => t.ned().stor)));
  await spol((tidVed(0.9) - lavt.s) / 150 + 0.5);
  await vent((t) => t.fase() === 'så');
  await spol(1);
  const bund = await f((t) => t.ned());
  tjek('trin 2: under 1 km er trinet færdigt, kameraet har vist billederne undervejs, og turen holder ved 800 m (før lampen)', bund.h <= 1 && Math.abs(bund.h - VENT_KM) < 1e-3 && bund.set.length >= 10 && bund.højdeTekst === '800 m' && !bund.lampe && !bund.landet, JSON.stringify(bund));
  await side.screenshot({ path: `${UD}/huygens-nede.png` });

  // Trin 3: "Land". Tiden går ▶, lampen tændes 700 m oppe, Huygens lander, og billedet fra jorden fylder scenen
  await klik('.fl-næste');
  await vent((t) => t.trin() === 'landet');
  const før3 = await f((t) => ({ ...t.ned(), jorden: t.jorden() }));
  await klik('.fl-handling[data-knap="land"]');
  const tid3 = await side.evaluate(() => window.atomlabTest.solsystem.tidsknap());
  await spol(1.6);
  const lampe = await f((t) => t.ned());
  await side.screenshot({ path: `${UD}/huygens-lampe.png` });
  await spol(6.5);
  const stød = await f((t) => t.ned());
  await side.screenshot({ path: `${UD}/huygens-landet.png` });
  await vent((t) => t.jorden().vist);
  const landet = await f((t) => ({ ...t.ned(), jorden: t.jorden() }));
  tjek('trin 3: før "Land" holder Huygens i 800 m uden lampe, ▶ går, lampen tændes under 700 m, Huygens lander i et hul, og billedet fra jorden kommer frem uden Huygens\' kamera', !før3.lampe && !før3.jorden.vist && tid3 === 'spil'
    && lampe.lampe && lampe.h < LAMPE_KM && lampe.h > 0 && stød.landet && stød.hul && stød.jord && stød.højdeTekst === '0 m' && landet.stille && landet.jorden.vist && !landet.kamera && !landet.jorden.luk, JSON.stringify([før3.h, tid3, lampe.h, stød, landet.jorden]));
  await spol(1);
  await side.screenshot({ path: `${UD}/huygens-jorden.png` });
  // Stenene: et tryk viser linealen med størrelsen. Først når begge er målt, er trinet færdigt
  await side.click('#solsystem .lh-sten[data-sten="stor"]');
  const lineal = await side.textContent('#solsystem .lh-lineal[data-sten="stor"]');
  const efterEn = await f((t) => t.fase());
  // Luppen "Tæt på stenene" (22. november 2026): Ved siden af billedet på en bred skærm, med de samme ringe (tal 1 og 2)
  // og den lille sten mindst 40 px bred. Et tryk på den lille sten i luppen måler den
  const lup = await side.evaluate(() => {
    const r = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const l = r('#solsystem .lh-lup'), lilleLup = r('#solsystem .lh-lup .lh-sten[data-sten="lille"]'), lilleFoto = r('#solsystem .lh-foto .lh-sten[data-sten="lille"]');
    const nr = [...document.querySelectorAll('#solsystem .lh-foto .lh-sten')].map((b) => b.dataset.nr).join();
    return { vist: Boolean(l?.width), b: Math.round(lilleLup?.width ?? 0), foto: Math.round(lilleFoto?.width ?? 0), nr, storMålt: document.querySelector('#solsystem .lh-lup .lh-sten[data-sten="stor"]')?.classList.contains('målt') };
  });
  await side.click('#solsystem .lh-lup .lh-sten[data-sten="lille"]');
  tjek('luppen: står ved siden af billedet med ringene 1 og 2, den lille sten er mindst 40 px og større end på billedet, og målingen følger med', lup.vist && lup.nr === '1,2' && lup.b >= 40 && lup.b > lup.foto && lup.storMålt
    && (await side.isVisible('#solsystem .lh-lup .lh-lineal[data-sten="lille"]')), JSON.stringify(lup));
  await vent((t) => t.fase() === 'så');
  await side.screenshot({ path: `${UD}/huygens-sten.png` });
  tjek('trin 3: et tryk på den venstre sten viser "ca. 15 cm", og trinet er først færdigt, når begge sten er målt', /ca\. 15 cm/.test(lineal) && efterEn !== 'så' && (await side.isVisible('#solsystem .lh-lineal[data-sten="lille"]'))
    && /metan/.test(await side.textContent('#solsystem .forløb-linje .fl-så')), JSON.stringify([lineal, efterEn]));

  // Trin 4: Cassinis modtagere. B tæller op til 350, A bliver mørk ("Ingen lyttede"), og hvert andet felt er tomt
  await klik('.fl-næste');
  await vent((t) => t.trin() === 'tabt');
  await side.click('#solsystem .lh-modtager[data-kanal="B"]');
  await spol(1);
  const halvvejs = await f((t) => t.kanaler());
  await spol(2);
  const b = await f((t) => t.kanaler());
  const ikkeEndnu = await f((t) => t.fase());
  await side.click('#solsystem .lh-modtager[data-kanal="A"]');
  await spol(1.2);
  await vent((t) => t.fase() === 'så');
  const ab = await f((t) => t.kanaler());
  await side.screenshot({ path: `${UD}/huygens-kanaler.png` });
  tjek('trin 4: B tæller op til 350 og fylder strimlen, A siger "Ingen lyttede", og først da er trinet færdigt', halvvejs.antal > 0 && halvvejs.antal < 350 && b.antal === 350 && b.fyldt === 8 && b.felter === 16
    && ikkeEndnu !== 'så' && /Ingen lyttede/.test(ab.a) && ab.færdig, JSON.stringify([halvvejs, b, ab]));

  // "Det så du": kernesætning A, linjen om Christiaan Huygens og vejene (bogen er primær, og "Under isen" står, når den
  // tur ikke er taget)
  await klik('.fl-næste');
  await vent((t) => t.fase() === 'slut');
  // "Det så du" er kortet midt i scenen i to sider (opsamlingen, M8), og vejene og slutTekst står på side 2
  await side.waitForTimeout(400);
  const kort = await læsSlutKort(side, 'solsystem');
  const veje = await side.$$eval('#solsystem .tur-slut .fl-vej', (v) => v.map((b) => ({ t: b.textContent, p: b.classList.contains('primær') })));
  const slutTekst = kort.lille;
  tjek('"Det så du": kortet med kernesætning A og opsamlingen, Christiaan Huygens fandt Titan i 1655, og vejene (bogen primær, Titan, Leg frit og "Næste tur")', kort.ok && kort.side1.tekst.includes(LAND_MED_HUYGENS.kernesætning)
    && /1655 af Christiaan Huygens/.test(slutTekst) && veje.length === 4 && veje[0].p && /fandt Titan/.test(veje[0].t) && veje.some((v) => v.t.startsWith('Leg frit')) && kort.næste?.stille, JSON.stringify(veje));

  // Laboratoriet: billedet fra jorden med ✕, bladring mellem etaperne med "Landet", kontakten "Huygens' kamera" og
  // "Slip Huygens" ved Cassini
  await side.click('#solsystem .tur-slut .fl-vej:has-text("Leg frit")');
  await vent((t) => !t.kører());
  await spol(0.5);
  const lab = await f((t) => ({ jorden: t.jorden(), etape: t.etape(), kanaler: t.kanaler().vist }));
  await side.click('#solsystem .lh-luk');
  const lukket = await f((t) => t.jorden().vist);
  const fotoKnap = (await side.evaluate(() => window.atomlabTest.solsystem.knapper())).some((k) => k.includes('Billedet fra jorden'));
  const styr = await side.evaluate(() => window.atomlabTest.solsystem.styr().map((s) => s.navn));
  await side.click('#solsystem .bjælke-tilbage');
  await spol(0.3);
  const tilbage = await f((t) => ({ etape: t.etape(), h: t.ned().h, landet: t.ned().landet, jorden: t.jorden().vist, lys: t.ned().fællesLys }));
  const skjult = (sel) => side.evaluate((sel) => [...document.querySelectorAll(sel)].every((e) => !e.offsetWidth), sel);
  const iFald = { falder: await f((t) => t.falder()), faner: await skjult('#solsystemVindue .panel-fane'), styr: await skjult('#solsystemStyr'), paneler: !(await skjult('#solsystem > .side-panel')) };
  await f((t) => t.gåEtape(4));
  await spol(0.3);
  const igen = await f((t) => ({ etape: t.etape(), jorden: t.jorden(), stille: t.ned().stille }));
  const landetIgen = { falder: await f((t) => t.falder()), styr: !(await skjult('#solsystemStyr')) };
  await f((t) => t.gåEtape(0));
  await spol(0.3);
  const knapper = await side.evaluate(() => window.atomlabTest.solsystem.knapper());
  // Lyset (22. november 2026): Scenens fælles lys (hvidt, blåt og spejlingen) er slukket under turen ned, så Huygens kun
  // lyses af disen, og tændt igen ved Cassini. Kuplens højde (jorden gennem disen) følger med, også på pause
  const lysCassini = await f((t) => t.ned().fællesLys);
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('pause'));
  await f((t) => t.gåEtape(2));
  const påPause = await f((t) => t.ned());
  await f((t) => t.gåEtape(0));
  await side.evaluate(() => window.atomlabTest.solsystem.sætTid('spil'));
  tjek('lyset: under turen ned er scenens fælles lys slukket, ved Cassini er det tændt igen, og kuplens højde følger med på pause', tilbage.lys === 0 && lysCassini > 1 && påPause.h > 25 && Math.abs(påPause.uH - påPause.h) < 1e-6, JSON.stringify([tilbage.lys, lysCassini, påPause.h, påPause.uH]));
  tjek('laboratoriet: billedet fra jorden har ✕ og kan åbnes igen, "‹" går fra "Landet" til Sletten, etapen "Landet" viser billedet, og ved Cassini står "Slip Huygens"', lab.jorden.vist && lab.jorden.luk && lab.etape === 4 && !lab.kanaler && !lukket && fotoKnap
    && styr.some((s) => s?.startsWith('Huygens')) && tilbage.etape === 3 && !tilbage.landet && !tilbage.jorden && tilbage.h <= 9.01 && igen.etape === 4 && igen.jorden.vist && igen.jorden.målt.length === 0 && igen.stille
    && knapper.some((k) => k.includes('Slip Huygens')) && knapper.some((k) => k.includes('Næste: Faldskærmen')) && (await f((t) => t.scenen() === 'cassini')), JSON.stringify([lab, lukket, fotoKnap, styr, tilbage, igen, knapper]));
  tjek('laboratoriet på pc: mens Huygens falder, er sidefanerne og Indstillinger skjult (panelerne står), og når den er landet, kommer de igen', iFald.falder && iFald.faner && iFald.styr && iFald.paneler
    && !landetIgen.falder && landetIgen.styr && !(await f((t) => t.falder())), JSON.stringify([iFald, landetIgen]));

  // "Se Titan ved Saturn" (vejen og knappen i panelet) går til Titan med kontakten "Under disen" slået til (29. november 2026)
  await side.evaluate(() => document.querySelector('#solsystem .højre-panel [data-gaa="solsystem:saturn:titan-ir"]').click());
  const titanIR = await side.waitForFunction(() => window.atomlabTest.solsystem.sted() === 'titan'
    && window.atomlabTest.solsystem.styr().find((x) => x.navn?.startsWith('Under disen'))?.til, null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
  tjek('"Se Titan ved Saturn" går til Titan med "Under disen" slået til', titanIR, JSON.stringify(await side.evaluate(() => [window.atomlabTest.solsystem.sted(), window.atomlabTest.solsystem.styr()])));

  // Telefon på langs (892 × 412): forløbets linje står i en kolonne til højre for scenen, og "Næste ›" kan nås uden at rulle.
  // I laboratoriet er panelerne også væk, mens Huygens falder.
  const tlf = await browser.newPage({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true });
  tlf.on('pageerror', (e) => konsol.push(e.message));
  await tlf.goto(`${ADRESSE}?test${SONDE}&forloeb=land-med-huygens#solsystem`);
  await tlf.waitForFunction(() => window.atomlabTest?.solsystem?.fænomen?.()?.kører?.() === 'land-med-huygens', null, { timeout: 60000 });
  const kolonne = await tlf.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); const l = r('#solsystem .forløb-linje'), v = r('#solsystemVindue'), n = r('#solsystem .fl-næste');
    return { linje: [Math.round(l.left), Math.round(l.width)], vindue: [Math.round(v.right), Math.round(v.height)], næste: Math.round(n.bottom), rul: document.querySelector('#solsystem .forløb-linje').scrollHeight > document.querySelector('#solsystem .forløb-linje').clientHeight + 1 }; });
  await tlf.click('#solsystem .forløb-linje .fl-vej, #solsystem .forløb-linje .fl-spring');
  await tlf.waitForFunction(() => !window.atomlabTest.solsystem.fænomen().kører());
  await tlf.evaluate(() => window.atomlabTest.solsystem.fænomen().tilNed(100));
  await tlf.waitForFunction(() => window.atomlabTest.solsystem.fænomen().falder());
  const tlfFald = await tlf.evaluate(() => ({ paneler: [...document.querySelectorAll('#solsystem > .side-panel')].every((e) => !e.offsetWidth), vindue: Math.round(document.getElementById('solsystemVindue').getBoundingClientRect().width) }));
  tjek('telefon på langs: linjen står i en kolonne til højre (højst 300 px), scenen er fuld højde, "Næste ›" kan nås uden at rulle, og i laboratoriet fylder faldet hele bredden', kolonne.linje[0] >= kolonne.vindue[0] && kolonne.linje[1] <= 300 && kolonne.vindue[1] > 330
    && kolonne.næste <= 412 && !kolonne.rul && tlfFald.paneler && tlfFald.vindue > 860, JSON.stringify([kolonne, tlfFald]));
  tjek('konsollen er uden fejl', konsol.length === 0, konsol.join(' | '));
  await browser.close();
}
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
