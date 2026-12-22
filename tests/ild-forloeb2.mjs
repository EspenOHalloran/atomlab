// Ild, turen "Flammens form og farve" (Ild 2, PR 1 og 2, docs/plan-ild-2.md): teksterne holder skabelonens grænser og
// fælderne (halvkugle, ikke kugle), turen starter fra ?forloeb=ild2 og af sig selv, når Ild 1 er taget, trin 1 (skeen i
// den gule del bliver sort og glider ud af flammen), trin 2 (gasbrænderen, et tryk på luftringen og "Mere luft" tre gange
// giver en blå flamme, teksten øverst følger ringen), trin 3 (luftens prikker kommer først efter et tryk på flammen,
// bevæger sig, står stille under pause og inden for scenen), trin 4 (rumstationen: tyngden glider langsomt, prikkerne står
// næsten stille, og NASA's foto åbner og lukker), "Det så du" med kortet om kulilte, Ild 1's vej til den nye tur, "Næste ›"
// før handlingen og et skærmskift, der rydder op.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { ILD_1, ILD_2 } from '../js/data/forloeb/ild.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const lange = ILD_2.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || (t.ord ?? []).length > 2);
const mangler = ILD_2.trin.flatMap((t) => t.ord ?? []).filter((id) => !ider.has(id));
const b20 = ILD_2.trin.filter((t) => t.gæt?.valg.some((v) => !v.svar || v.efter !== 'Prøv det!') || !t.mere || !t.mereSpørg || sætningerI(t.mere) > 3);
// Fælderne (docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md): en kugle uden "halv", "varmest" om det gule, "blå, fordi
// den er varm" og "mindre" om gasbrænderen (står ikke i kilderne, faktatjek-forloeb2.md)
const alt = JSON.stringify(ILD_2);
const fælder = [/(?<!halv)kugle/i, /gul\w* del\w* er varmest/i, /blå, fordi den er varm/i, /bliver mindre/i].filter((r) => r.test(alt)).map(String);
tjek('teksterne: 4 trin, Spørg ≤ 16 ord, Så ≤ 22 ord, "sod" i Ordbogen, to gæt (trin 2 og 4) med ét rigtigt svar (B4) og "Prøv det!", et "Hvorfor …?" i hvert trin, og ingen af fælderne',
  ILD_2.trin.map((t) => t.id).join() === 'gul,luft,op,rum' && !lange.length && !mangler.length && !b20.length && !fælder.length
  && ILD_2.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'luft,rum' && ILD_2.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^(Ja|Rigtigt)/.test(v.svar)).length === 1)
  && ILD_2.trin[0].ord.includes('sod') && FORLØB.includes(ILD_2) && ILD_2.før?.id === ILD_1.id && /halvkugle/.test(ILD_2.kernesætning),
  JSON.stringify({ lange: lange.map((t) => t.id), mangler, b20: b20.map((t) => t.id), fælder }));

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, x) => page.evaluate(f, x);
const fase = (f) => page.waitForFunction((x) => atomlabTest.ild.forløb.fase() === x, f, { timeout: 20000, polling: 100 });
const spol = (sek) => T((x) => atomlabTest.ild.spol(x), sek);
const næste = () => page.click('#ild .fl-næste');
const kører = (id) => page.waitForFunction((x) => atomlabTest.ild?.forløb.kører() === x, id, { timeout: 20000, polling: 100 });

// Er "Hvad brænder egentlig?" taget, starter "Flammens form og farve" af sig selv (og uden linket til Ild 1)
await page.goto(`${ADRESSE}/?test&forloebstart#ild`);
await T(async () => { localStorage.clear(); (await import('./js/fremgang.js')).markérForløb('ild', 'taget'); });
await page.reload();
await kører('ild2');
const selv = await T(() => ({ før: Boolean(document.querySelector('#ild .fl-før')), intro: atomlabTest.ild.forløb.intro() }));
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });

// Fra adressen ?forloeb=ild2 (Din fremgang og links bruger den samme vej)
await page.goto(`${ADRESSE}/?test&forloeb=ild2#ild`);
await kører('ild2');
await page.waitForFunction(() => atomlabTest.ild.forløb.skilte().length === 2, null, { timeout: 10000, polling: 100 });
const skilte1 = await T(() => atomlabTest.ild.forløb.skilte());
tjek('turen starter af sig selv, når Ild 1 er taget, og fra ?forloeb=ild2. Trin 1 har skiltene "Skeen" og "Den gule del" inden for scenen og ikke oven i hinanden',
  !selv.før && /En tur i 4 trin/.test(selv.intro ?? '') && skilte1.map((x) => x.tekst).join() === 'Skeen,Den gule del' && skilte1.every((x) => x.inden && x.fri),
  JSON.stringify({ selv, skilte1 }));

// Trin 1: skeen i den gule del bliver sort, og bagefter glider den ud ved siden af flammen, så soden kan ses
await T(() => { const a = atomlabTest.ild; a.flytVærktøj(0, 0.42 + 2.5 * 0.6); a.spol(1.5); });
await fase('så');
await page.waitForFunction(() => atomlabTest.ild.tilstand().ske.zone === 'ingen' || (atomlabTest.ild.spol(0.1), false), null, { timeout: 10000, polling: 100 });
const ske = await T(() => ({ ske: atomlabTest.ild.tilstand().ske, skilte: atomlabTest.ild.forløb.skilte().map((x) => x.tekst), linje: document.querySelector('#ild .forløb-linje').textContent }));
tjek('trin 1: skeen i den gule del bliver sort af sod, Så siger det, og skeen glider ud af flammen med skiltet "Sod: korn af kulstof"',
  ske.ske.sod > 0.9 && ske.ske.zone === 'ingen' && ske.skilte.join() === 'Sod: korn af kulstof' && /Skeen blev sort af sod/.test(ske.linje),
  JSON.stringify(ske));

// Trin 2: gasbrænderen med lukket luftring. Et tryk på luftringen i scenen og så "Mere luft" to gange
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'luft' && atomlabTest.ild.tilstand().flamme === 'brænder', null, { timeout: 10000, polling: 100 });
await page.waitForFunction(() => !atomlabTest.ild.fokusKører(), null, { timeout: 5000, polling: 50 });
const før2 = await T(() => ({ skift: atomlabTest.ild.skift(), sod: atomlabTest.ild.brænderFlamme().sod, skilte: atomlabTest.ild.forløb.skilte(), mørk: document.querySelector('#ildToning').classList.contains('mørk') }));
const ring = await T(() => atomlabTest.ild.ringPåSkærm());
await page.touchscreen.tap(ring.x, ring.y);
await page.waitForFunction(() => atomlabTest.ild.luftTrin() === 1, null, { timeout: 5000, polling: 50 });
const tryk1 = await T(() => { atomlabTest.ild.spol(0.05); return { fase: atomlabTest.ild.forløb.fase(), skift: atomlabTest.ild.skift() }; }); // (teksten tegnes i næste billede)
await page.click('#ild .fl-handling[data-knap="luft"]');
await spol(1);
await page.click('#ild .fl-handling[data-knap="luft"]');
// Luftringen og flammens længde glider (står stille under pause)
await T(() => atomlabTest.ild.sætPause('pause'));
const iPause = await T(() => { const a = atomlabTest.ild; const f = a.luftVist(); a.spol(1); return [f, a.luftVist()]; });
await T(() => atomlabTest.ild.sætPause('spil'));
await spol(2);
await fase('så');
const så2 = await T(() => ({ sod: atomlabTest.ild.brænderFlamme().sod, skift: atomlabTest.ild.skift(), knapper: [...document.querySelectorAll('#ild .fl-handling')].map((x) => x.textContent), luft: atomlabTest.ild.luftVist() }));
tjek('trin 2: gasbrænderen står gul med "Luftringen: lukket" og skiltet "Luftringen", et tryk på ringen åbner den lidt, tre tryk giver en blå flamme uden sod, og ringen står stille under pause',
  før2.skift === 'Luftringen: lukket' && før2.sod > 0.95 && før2.skilte.map((x) => x.tekst).join() === 'Luftringen' && før2.skilte.every((x) => x.inden) && !før2.mørk
  && tryk1.fase === 'gør' && tryk1.skift === 'Luftringen: lidt åben' && iPause[0] === iPause[1] && iPause[0] < 1
  && så2.sod < 0.15 && så2.skift === 'Luftringen: helt åben' && !så2.knapper.includes('Mere luft') && så2.luft === 1,
  JSON.stringify({ før2, ring, tryk1, iPause, så2 }));

// Trin 3: luftens prikker. De står ikke fremme før handlingen (scenen afslører ikke svaret). Et tryk på flammen viser dem
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'op' && atomlabTest.ild.tilstand().flamme === 'lys' && !document.querySelector('#ildToning').classList.contains('mørk'), null, { timeout: 10000, polling: 100 });
await page.waitForFunction(() => !atomlabTest.ild.fokusKører(), null, { timeout: 5000, polling: 50 });
const før4 = await T(() => ({ luft: atomlabTest.ild.luft(), skilte: atomlabTest.ild.forløb.skilte(), knap: document.querySelector('#ild .fl-handling[data-knap="vis-luft"]')?.textContent }));
const flamme = await T(() => atomlabTest.ild.flammePåSkærm());
await page.touchscreen.tap(flamme.x, flamme.y);
await page.waitForFunction(() => atomlabTest.ild.luft().vist, null, { timeout: 5000, polling: 50 });
// Prikkerne bevæger sig på Jorden og står stille under pause. Prikken med ringen står inden for scenen hele vejen rundt
const bevæg = await T(() => {
  const a = atomlabTest.ild;
  a.spol(0.6);
  const r0 = a.luft().ring;
  a.spol(0.6);
  const r1 = a.luft().ring;
  a.sætPause('pause');
  a.spol(1);
  const r2 = a.luft().ring;
  a.sætPause('spil');
  return { flyt: Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), iPause: Math.hypot(r2[0] - r1[0], r2[1] - r1[1]), fase: a.forløb.fase() };
});
const inden = await T(() => {
  const a = atomlabTest.ild;
  const c = document.querySelector('#ildVindue canvas, canvas').getBoundingClientRect();
  const v = document.querySelector('#ildVindue').getBoundingClientRect();
  let ude = 0;
  for (let i = 0; i < 40; i++) {
    a.spol(0.15);
    const p = a.prikPåSkærm();
    if (p.x < v.left || p.x > v.right || p.y < v.top || p.y > v.bottom) ude++;
  }
  return { ude, c: c.width > 0 };
});
await fase('så');
const så3 = await T(() => ({ luft: atomlabTest.ild.luft(), skilte: atomlabTest.ild.forløb.skilte(), linje: document.querySelector('#ild .forløb-linje').textContent }));
tjek('trin 3: ingen prikker og ingen skilte før handlingen. Et tryk på flammen viser prikkerne med skiltene "Kold luft" og "Varm gas", de bevæger sig, står stille under pause og inden for scenen, og Så kommer, når prikken med ringen er nået op',
  !før4.luft.vist && !før4.skilte.length && før4.knap === 'Vis luften' && bevæg.flyt > 0.2 && bevæg.iPause === 0 && bevæg.fase !== 'så' && !inden.ude
  && så3.skilte.map((x) => x.tekst).join() === 'Kold luft,Varm gas' && så3.skilte.every((x) => x.inden && x.fri) && /lettere end luft/.test(så3.linje),
  JSON.stringify({ før4, flamme, bevæg, inden, så3: { ...så3, linje: så3.linje.slice(0, 160) } }));

// Trin 4: rumstationen. Tyngden glider fra 1 til 0 over ca. 3 s med "Ingen op og ned …" øverst og står stille under pause
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'rum' && atomlabTest.ild.tilstand().flamme === 'lys', null, { timeout: 10000, polling: 100 });
const før3 = await T(() => atomlabTest.ild.skift());
// Prikkerne står fremme fra trin 3 og bevæger sig på Jorden
const jord = await T(() => { const a = atomlabTest.ild; const r0 = a.luft().ring; a.spol(0.6); const r1 = a.luft().ring; return { vist: a.luft().vist, flyt: Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) }; });
await page.click('#ild .fl-gæt >> nth=0');
const undervejs = await T(() => {
  const a = atomlabTest.ild;
  document.querySelector('#ild .fl-handling[data-knap="rum"]').click();
  a.spol(1.2);
  const r = { skift: a.skift(), tyngde: a.lysFlamme().tyngde, fase: a.forløb.fase() };
  a.sætPause('pause');
  a.spol(1);
  r.iPause = a.lysFlamme().tyngde;
  a.sætPause('spil');
  return r;
});
await spol(3);
await fase('så');
// (Farten afhænger af, hvor på banen prikken er: 0,55 i den kolde luft og 1,6 i den varme. Derfor faste grænser, når
// tyngden er helt nede: højst 1,6 · (0,03 + 0,97 · 0,01) · 0,6 ≈ 0,04 i vægtløshed, mindst 0,55 · 0,6 ≈ 0,33 på Jorden)
const så4 = await T(() => {
  const a = atomlabTest.ild;
  a.spol(2);
  const r0 = a.luft().ring;
  a.spol(0.6);
  const r1 = a.luft().ring;
  return { skift: a.skift(), tyngde: a.lysFlamme().tyngde, linje: document.querySelector('#ild .forløb-linje').textContent, valgt: document.querySelector('#ild .fl-handling[data-knap="rum"]')?.classList.contains('valgt'),
    flyt: Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), skilte: a.forløb.skilte().map((x) => x.tekst), foto: document.querySelector('#ild .fl-handling[data-knap="foto"]')?.textContent };
});
tjek('trin 4: prikkerne bevæger sig på Jorden, "På Jorden" før, "Ingen op og ned …" undervejs (stadig halvvejs efter 1,2 s og stille under pause), og så en halvkugle med Mir i svaret på gættet, prikkerne står næsten stille (under 0,06 enheder på 0,6 s mod mindst 0,33 på Jorden) med skiltet "Luften står næsten stille", og "Se NASA\'s foto ›" står under Så',
  jord.vist && jord.flyt > 0.2 && før3 === 'På Jorden' && undervejs.skift === 'Ingen op og ned …' && undervejs.tyngde > 0.15 && undervejs.tyngde < 0.6 && undervejs.fase !== 'så' && undervejs.iPause === undervejs.tyngde
  && så4.skift === 'Rumstation: ingen op og ned' && så4.tyngde < 0.08 && /blå halvkugle/.test(så4.linje) && /45 minutter/.test(så4.linje) && så4.valgt
  && så4.flyt < 0.06 && så4.skilte.join() === 'Luften står næsten stille' && så4.foto === 'Se NASA\'s foto ›',
  JSON.stringify({ jord, før3, undervejs, så4: { ...så4, linje: så4.linje.slice(0, 160) } }));

// NASA's foto: åbner stort over scenen med billedteksten, det store foto bliver hentet, og "Luk" og Esc lukker det
const hentet = [];
page.on('request', (r) => { if (/billeder\/ild\//.test(r.url())) hentet.push(r.url().split('/').pop()); });
await page.click('#ild .fl-handling[data-knap="foto"]');
await page.waitForFunction(() => atomlabTest.ild.foto()?.stor, null, { timeout: 15000, polling: 100 });
const foto = await T(() => atomlabTest.ild.foto());
await page.click('#ild .gaade-storfoto-luk');
const lukket = await T(() => atomlabTest.ild.foto());
await page.click('#ild .fl-handling[data-knap="foto"]');
await page.waitForFunction(() => atomlabTest.ild.foto(), null, { timeout: 5000, polling: 100 });
await page.keyboard.press('Escape');
const esc = await T(() => ({ foto: atomlabTest.ild.foto(), fase: atomlabTest.ild.forløb.fase(), kører: atomlabTest.ild.forløb.kører() }));
tjek('NASA\'s foto åbner med billedteksten (NASA, halvkugle), det store foto (1041 punkter bredt) bliver hentet, og "Luk" og Esc lukker det uden at lukke turen',
  foto.tekst.startsWith('NASA:') && /halvkugle/.test(foto.tekst) && foto.bredde === 1041 && hentet.includes('rumflamme.jpg') && lukket === null && esc.foto === null && esc.fase === 'så' && esc.kører === 'ild2',
  JSON.stringify({ foto, hentet, lukket, esc }));

// "Det så du": kortet midt i scenen med opsamlingen og to veje. Teksten øverst er væk
await næste();
await fase('slut');
await page.waitForTimeout(400);
const slut = await læsSlutKort(page, 'ild');
const skiftSlut = await T(() => atomlabTest.ild.skift());
const taget = await T(async () => (await import('./js/fremgang.js')).forløbTaget('ild2'));
// Vej 3: kortet om luft og kulilte med linket til Molekyler
await page.click('#ild .tur-slut .fl-vej >> text=luft nok');
await page.waitForFunction(() => !document.querySelector('.hvorfor-kort')?.classList.contains('skjult'), null, { timeout: 5000, polling: 100 });
const kort = await T(() => ({ titel: document.querySelector('.hvorfor-kort h3, .hvorfor-kort .hk-titel')?.textContent ?? '', link: document.querySelector('.hvorfor-kort .hk-link')?.textContent ?? '', luft: atomlabTest.ild.luft().synlig }));
await page.keyboard.press('Escape');
tjek('"Det så du" er kortet med kernesætningen og opsamlingen og vejene "Leg med flammen", "Næste tur: … ›" og "Hvorfor skal en gasflamme have luft nok?" (kortet med linket "Byg kulilte i Molekyler ›"), teksten øverst og prikkerne er væk, og turen er husket som taget',
  slut.ok && slut.side1.tekst.includes(ILD_2.kernesætning) && slut.side1.tekst.includes(ILD_2.opsamling.hvorfor) && slut.side2.tekst.includes(ILD_2.opsamling.betydning)
  && slut.veje.join() === 'Leg med flammen,Hvorfor skal en gasflamme have luft nok?' && /^Næste tur: /.test(slut.næste?.tekst ?? '') && /Byg kulilte i Molekyler/.test(kort.link) && !skiftSlut && taget,
  JSON.stringify({ slut: { ok: slut.ok, veje: slut.veje, rulles: slut.rulles }, kort, skiftSlut, taget }));
await page.click('#ild .tur-slut .fl-vej.primær');
await page.waitForFunction(() => !atomlabTest.ild.forløb.kører(), null, { timeout: 5000, polling: 100 });

// Ild 1's "Næste tur" er Ild 3 (Ild 2 er taget nu) og starter på stedet (ikke kortet "Hvorfor er flammen gul?")
await T(() => { atomlabTest.ild.startTur(); atomlabTest.ild.forløb.tilSlutNu(); });
await page.click('#ild .tur-slut .fk-næste');
const veje1 = await T(() => [...document.querySelectorAll('#ild .tur-slut .fl-vej')].map((x) => x.textContent));
await page.click('#ild .tur-slut .fl-vej >> text=Næste tur');
await kører('ild3');
await T(() => atomlabTest.ild.forløb.tilSlutNu());
await page.click('#ild .tur-slut .fk-næste');
await page.click('#ild .tur-slut .fl-vej.primær');
await page.waitForFunction(() => !atomlabTest.ild.forløb.kører(), null, { timeout: 5000, polling: 100 });
await page.click('#ild .tur-knap');
const ture = await T(() => [...document.querySelectorAll('#ild .tur-liste button')].map((x) => x.textContent));
await page.keyboard.press('Escape');
tjek('Ild 1\'s slutkort fører til "Næste tur: Sluk den! ›", når Ild 2 er taget, og "▶ Tur" har fire ture (Ild 3 fra 3. december 2026)',
  veje1.includes('Næste tur: Sluk den! ›') && !veje1.some((v) => /gul\?/.test(v)) && ture.length === 4 && ture.some((t) => /Flammens form og farve/.test(t)),
  JSON.stringify({ veje1, ture }));

// "Næste ›" før handlingen fører hvert trin til Så
await T(() => atomlabTest.ild.startTur2());
await kører('ild2');
const vist = [];
for (let i = 0; i < 4; i++) {
  await page.waitForFunction(() => ['gæt', 'gør'].includes(atomlabTest.ild.forløb.fase()) && !document.querySelector('#ildToning').classList.contains('mørk'), null, { timeout: 10000, polling: 100 });
  await T(() => atomlabTest.ild.forløb.visMigNu());
  for (let t = 0; t < 40 && (await T(() => atomlabTest.ild.forløb.fase())) !== 'så'; t++) {
    await spol(0.4);
    await page.waitForTimeout(150);
  }
  vist.push(await T(() => atomlabTest.ild.forløb.fase()));
  if (i < 3) await næste();
}
tjek('"Næste ›" før handlingen fører hvert af de fire trin helt til Så', vist.length === 4 && vist.every((x) => x === 'så'), JSON.stringify(vist));

// Et skærmskift midt i toningen fra lyset til gasbrænderen rydder op (ingen linje, intet trin, ingen toning)
await T(() => atomlabTest.ild.startTur2());
await kører('ild2');
await T(() => atomlabTest.ild.forløb.visMigNu());
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || (atomlabTest.ild.spol(0.2), false), null, { timeout: 15000, polling: 100 });
await T(() => { document.querySelector('#ild .fl-næste').click(); location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ kører: atomlabTest.ild.forløb.kører(), trin: atomlabTest.ild.trin(), opdateres: atomlabTest.ild.opdateres(), linje: document.querySelectorAll('.forløb-linje').length, mørk: document.querySelector('#ildToning').classList.contains('mørk') }));
tjek('et skærmskift midt i turen rydder op (ingen linje, intet trin, ingen toning, bordet ikke opdateret)', !ryddet.kører && !ryddet.trin && !ryddet.opdateres && !ryddet.linje && !ryddet.mørk, JSON.stringify(ryddet));

// Linket i kortet om kulilte åbner "Del elektroner" i Molekyler (åbnMolekyler i js/gaa.js, som data-gaa="molekyler:byg")
await T(async () => (await import('./js/gaa.js')).åbnMolekyler('byg'));
await page.waitForFunction(() => atomlabTest.aktiv() === 'molekyler', null, { timeout: 20000, polling: 100 });
const mol = await T(() => document.querySelector('#molekyler').classList.contains('del-elektroner'));
tjek('linket "Byg kulilte i Molekyler ›" åbner Molekyler i "Del elektroner"', mol, String(mol));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
