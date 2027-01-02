// Forløb-klodsen (js/forloeb.js) med "Dit første atom" i Værkstedet: starter første gang og ikke anden gang, panelerne er
// skjult imens, hvert trins handling, helium med to protoner uden neutroner, H og He opdaget, kernesætningen til sidst,
// "Udforsk selv ›", "‹", "Næste ›" før handlingen (viser den), ✓ i "Din fremgang", forløbets eget link, hydrogen, der flyver hjem, og stien
// (stilguiden B, E20): handling uden gæt, prikkerne, når turen er taget, knapperne under Så og toningen bagefter.
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { FØRSTE_ATOM } from '../js/data/forloeb/foerste-atom.js';
import { FORLØB, forløbMed, næsteTur } from '../js/data/forloeb/liste.js';
const UD = billedmappe('forloeb');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// Teksterne holder skabelonens grænser (docs/fable/E3-forloeb.md)
const ord = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const forLange = FØRSTE_ATOM.trin.filter((t) => ord(t.spørg) > 16 || ord(t.så) > 22 || (t.ord ?? []).length > 2);
tjek('teksterne: 3-6 trin, Spørg ≤ ca. 15 ord, Så ≤ ca. 20 ord, højst to fagord, og højst to gæt med præcis ét rigtigt svar (B4)',
  FØRSTE_ATOM.trin.length >= 3 && FØRSTE_ATOM.trin.length <= 6 && !forLange.length && FØRSTE_ATOM.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'proton2'
  && FØRSTE_ATOM.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1),
  forLange.map((t) => t.id).join(', '));
// Opsamlingen (nr. 16, M3, M7 og M8 i docs/plan-mindre-paa-skaermen.md afsnit 3): Alle ture har den, "Hvorfor er det
// spændende?" har højst to sætninger og "Hvad betød det?" højst tre, og ingen sætning står i to ture
const opsamlinger = FORLØB;
const opsFejl = opsamlinger.filter((f) => !f.opsamling || sætningerI(f.opsamling.hvorfor) > 2 || sætningerI(f.opsamling.betydning) > 3
  || f.opsamling.hvorfor.length > 220 || f.opsamling.betydning.length > 400).map((f) => f.id);
const alleSætninger = opsamlinger.flatMap((f) => `${f.opsamling?.hvorfor ?? ''} ${f.opsamling?.betydning ?? ''}`.split(/(?<=[.!?])\s+/).filter((x) => x.length > 25));
const toGange = alleSætninger.filter((x, i) => alleSætninger.indexOf(x) !== i);
tjek(`opsamlingen: alle ${FORLØB.length} ture har den, højst to og tre sætninger, og ingen sætning står to steder`,
  !opsFejl.length && !toGange.length, JSON.stringify({ opsFejl, toGange }));
// Ingen ladning, før ordet er forklaret (prøven 28. november 2026): Trin 1-3 siger ikke "plus", "minus" eller "ladet"
const medLadning = FØRSTE_ATOM.trin.slice(0, 3).filter((t) => /plus|minus|ladet|ladning/i.test(`${t.spørg} ${t.så}`));
tjek('trin 1-3 siger ikke plus, minus eller ladning (det kommer i ordenes bobler og i "Hvorfor?"-kortet)', !medLadning.length, medLadning.map((t) => t.id).join(', '));

const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, a) => page.evaluate(f, a);
const F = () => T(() => { const v = atomlabTest.vaerksted; return { kører: v.forløb.kører(), trin: v.forløb.trin(), fase: v.forløb.fase(), ...v.tilstand() }; });
const fase = (f) => page.waitForFunction((x) => atomlabTest.vaerksted.forløb.fase() === x, f, { timeout: 20000, polling: 100 });
const synlig = (sel) => T((s) => { const e = document.querySelector(s); return Boolean(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none'); }, sel);

// ---------- Første gang: forløbet starter af sig selv ----------
await page.goto(`${ADRESSE}/?test&forloebstart#vaerksted`);
await T(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => atomlabTest.vaerksted?.forløb.kører() === 'foerste-atom', null, { timeout: 20000 });
const skjult = { bygge: await synlig('#byggepanel'), info: await synlig('#infopanel'), opgave: await synlig('#opgavePille'), sky: await synlig('#knapVisning'), linje: await synlig('.forløb-linje') };
tjek('starter første gang, og kun scenen og linjen er fremme (paneler, opgaven og "Elektronsky" er skjult)',
  !skjult.bygge && !skjult.info && !skjult.opgave && !skjult.sky && skjult.linje, JSON.stringify(skjult));
// Introduktionen (jeres ønske 29. november 2026, docs/plan-b20-ture.md afsnit 1): første gang én linje over trin 1
const intro = { før: await T(() => document.querySelector('.fl-intro')?.textContent ?? null) };

// ---------- Trinene ----------
await page.click('.fl-handling'); // trin 1: + Proton
await fase('så');
let f = await F();
const trin1 = f.p === 1 && f.e === 0;
// "Næste ›" står der hele tiden: stille, før handlingen er gjort, og lyseblå under Så
const næsteStille = await T(() => document.querySelector('.fl-næste')?.classList.contains('stille') === false);
intro.underSå = await T(() => Boolean(document.querySelector('.fl-intro')));
// Skiltet i scenen (stilguiden B20, skilte i js/forloeb.js): "Kernen" over kernen under Så, inden for scenen
const skilte1 = await T(() => import('./js/forloeb.js').then((m) => m.forløbTest().skilte()));
tjek('trin 1 under Så: skiltet "Kernen" står i scenen inden for den (B20)', skilte1.length === 1 && skilte1[0].tekst === 'Kernen' && skilte1[0].inden, JSON.stringify(skilte1));
tjek('introduktionen står over spørgsmålet i trin 1 første gang ("En tur i 5 trin om at bygge dit første atom. Bagefter leger du frit.") og er væk under Så',
  intro.før === 'En tur i 5 trin om at bygge dit første atom. Bagefter leger du frit.' && !intro.underSå, JSON.stringify(intro));
// Under Så står kun knapper, der stadig kan bruges (protonen er brugt: ingen døde knapper)
const knapUnderSå = await T(() => !document.querySelector('.fl-handling:disabled'));
// M3 (F6): Et "✓" midt i scenen, der glider ned til trinets prik i linjen (pletten står midt i 3D-vinduet)
const mærke1 = await T(() => {
  const m = atomlabTest.vaerksted.forløb.færdigKort();
  const lag = document.querySelector('#vaerksted .vindue > .færdig-lag.mærke');
  const v = document.querySelector('#vaerksted .vindue').getBoundingClientRect();
  const r = lag?.querySelector('.færdig-kort').getBoundingClientRect();
  const prik = document.querySelector('.fl-prikker i.ja').getBoundingClientRect();
  const kort = lag?.querySelector('.færdig-kort');
  return { ...m, midt: Boolean(r) && Math.abs((r.left + r.right) / 2 - (v.left + v.right) / 2) < 20, mod: kort ? [parseFloat(kort.style.getPropertyValue('--til-x')), parseFloat(kort.style.getPropertyValue('--til-y'))] : null, prikUnder: prik.top > v.top + v.height / 2 };
});
tjek('trin 1: Når Så kommer, står et "✓" midt i scenen, der glider ned mod trinets prik i linjen (F6)',
  mærke1.mærke && mærke1.til && mærke1.titel === '✓' && mærke1.midt && mærke1.mod?.[1] > 0 && mærke1.prikUnder, JSON.stringify(mærke1));
await page.screenshot({ path: `${UD}/trin-mærke.png` });
await page.waitForTimeout(2600);
tjek('mærket forsvinder af sig selv igen (efter ca. 2 s)', !(await T(() => atomlabTest.vaerksted.forløb.færdigKort())) && !(await T(() => document.querySelector('.færdig-lag'))));
await page.click('.fl-næste');
f = await F();
// Trin 2 har intet gæt (B4, docs/plan-faerre-gaet.md): Instruksen står hvidt med det samme, og spørgsmålet er tonet ned
const udenSvar = f.trin === 'elektron' && f.fase === 'gør' && !(await synlig('.fl-gæt')) && await synlig('.fl-handling');
const hvidt = await T(() => ({ spurgt: Boolean(document.querySelector('.fl-spurgt')), gør: document.querySelector('.fl-gør')?.textContent ?? '' }));
await page.click('.fl-handling'); // trin 2: + Elektron
// "Grundstoffet flyver hjem" (E20): Under turen er tabellen skjult, så lyset flyver til et mærke øverst i scenen. Mærket ligger i scenens lag,
// så Forløb-linjen ikke flytter sig, og det tager ikke fokus
const hjemFør = await T(() => ({ h: atomlabTest.vaerksted.hjem.sidste(), m: atomlabTest.vaerksted.hjem.mærke() }));
await page.waitForFunction(() => atomlabTest.vaerksted.hjem.sidste()?.landet, null, { timeout: 5000, polling: 100 });
await fase('så');
const hjem = await T(() => { const m = document.querySelector('.hjem-mærke'); return { m: atomlabTest.vaerksted.hjem.mærke(), iScenen: Boolean(m?.closest('#vaerkstedVindue .vindue-lag')),
  iMærket: Boolean(m?.contains(document.activeElement)), knapper: m?.querySelectorAll('button, a, [tabindex]').length ?? -1,
  linje: (() => { const l = () => JSON.stringify(document.querySelector('.forløb-linje').getBoundingClientRect()); const med = l(); m.style.display = 'none'; const uden = l(); m.style.display = ''; return med === uden; })() }; });
await page.screenshot({ path: `${UD}/trin2-mærke.png` });
tjek('under turen flyver hydrogen hjem til et mærke i scenen ("Nyt grundstof: Hydrogen", 0 → 1 af 118), linjen står stille, og fokus bliver',
  hjemFør.h?.nr === 1 && hjemFør.h.mål === 'mærke' && /0 af 118/.test(hjemFør.m?.tekst) && /Hydrogen/.test(hjem.m?.tekst) && /1 af 118/.test(hjem.m?.tekst)
  && hjem.iScenen && !hjem.iMærket && hjem.knapper === 0 && hjem.linje, JSON.stringify({ hjemFør, hjem }));
const fagord = await T(() => [...document.querySelectorAll('.fl-tekst .fagord')].map((k) => k.dataset.ord).join(' '));
f = await F();
const hydrogen = f.p === 1 && f.e === 1;
// "‹" fra trin 3 går tilbage til trin 2, og atomet er igen, som det var, da trin 2 begyndte
await page.click('.fl-næste');
// Trin 3: Gættet er en invitation: Trinets knap står der også, og "Næste ›" er stille
f = await F();
const gætFørst = f.trin === 'proton2' && f.fase === 'gæt' && await synlig('.fl-gæt') && await synlig('.fl-handling')
  && await T(() => document.querySelector('.fl-næste')?.classList.contains('stille'));
tjek('"Næste ›" står der i alle faser (stille før handlingen), under Så ingen døde knapper, trin 2 har intet gæt og instruksen hvidt, og i trin 3 står gæt og knap samtidig',
  næsteStille && knapUnderSå && udenSvar && gætFørst && hvidt.spurgt && /elektron/i.test(hvidt.gør), JSON.stringify({ næsteStille, knapUnderSå, udenSvar, gætFørst, hvidt }));
await page.click('.fl-tilbage');
f = await F();
const tilbage = f.trin === 'elektron' && f.p === 1 && f.e === 0;
await page.click('.fl-handling');
await fase('så');
await page.click('.fl-næste');
// Trin 3 uden at gætte: Et tryk på handlingen lader gættet tone væk (fasen gør), og Så kommer som før
await page.click('.fl-handling'); // trin 3: + Proton
const udenGæt = { fase: (await F()).fase, gæt: await synlig('.fl-gæt') };
await fase('så');
f = await F();
const toProtoner = f.p === 2 && f.n === 0 && await T(() => JSON.parse(localStorage.getItem('atomlabFremgang')).opgaver['uden-lim'] > 0);
await page.screenshot({ path: `${UD}/trin3.png` });
tjek('hvert trin: handling → Så, man kan handle uden at gætte, "‹" sætter atomet tilbage, og trinets fagord har prikker',
  trin1 && hydrogen && tilbage && fagord === 'elektron grundstof' && (udenGæt.fase === 'gør' || udenGæt.fase === 'så') && !udenGæt.gæt, JSON.stringify({ trin1, hydrogen, tilbage, fagord, udenGæt }));

// Trin 4 med "Vis mig": Værkstedet bygger selv helium
await page.click('.fl-næste');
const knapper = await T(() => [...document.querySelectorAll('.fl-handling')].map((k) => k.textContent.trim()).join(' | '));
// To neutroner før elektronen: vinket siger, hvorfor elektronen skal med
await page.click('.fl-handling >> nth=0');
await page.click('.fl-handling >> nth=0');
const vink = await T(() => document.querySelector('.fl-vink')?.textContent ?? '');
// "Næste ›" før handlingen er gjort: Værkstedet bygger selv helium, og Så kommer, før man går videre (trinet skifter ikke)
await page.click('.fl-næste');
const viser = { trin: (await F()).trin, viser: await T(() => atomlabTest.vaerksted.forløb.viser()) };
await page.click('.fl-næste'); // et tryk mere, mens den viser: ingenting
await fase('så');
viser.efter = (await F()).trin;
f = await F();
const opdaget = await T(() => JSON.parse(localStorage.getItem('atomlabFremgang')).opdaget.sort().join(','));
tjek('trin 3 er helium uden neutroner ("to protoner" løst), trin 4 giver et vink efter to neutroner, og "Næste ›" før handlingen viser den og bliver på trinet til Så (hydrogen og helium er opdaget)',
  toProtoner && f.p === 2 && f.n === 2 && f.e === 2 && opdaget === '1,2' && /Neutron 0\/2/.test(knapper) && /elektron mere/.test(vink)
  && viser.trin === 'neutroner' && viser.viser && viser.efter === 'neutroner', JSON.stringify({ toProtoner, f, opdaget, knapper, vink, viser }));

// Trin 5: det lille periodiske system med H og He, og til sidst kernesætningen
// "Kun grafik" huskes for hver skærm (atomlabPaneler), og knappen er skjult under turen. Tabellen skal stadig stå (jeres prøve på
// tabletten 6. december 2026: sønnen gik i stå, fordi #vaerksted.kun-grafik > .panel skjulte den)
await T(() => document.getElementById('vaerksted').classList.add('kun-grafik'));
await page.click('.fl-næste');
const tabel = await synlig('#minitabelPanel') && await T(() => document.querySelectorAll('#minitabel .forløb-mål').length === 2);
await T(() => document.getElementById('vaerksted').classList.remove('kun-grafik'));
await page.click('#minitabel .felt[data-nr="1"]');
await fase('slut');
await page.waitForTimeout(400); // kortet glider ind
await page.screenshot({ path: `${UD}/slut.png` });
const slut = await læsSlutKort(page, 'vaerksted');
await page.screenshot({ path: `${UD}/slut-2.png` });
const vejKnapper = await T(() => ({ spm: document.querySelector('#vaerksted .tur-slut .fl-vej.hvorfor')?.textContent ?? '',
  pil: [...document.querySelectorAll('#vaerksted .tur-slut .fl-vej')].filter((v) => v.textContent.includes('›')).length }));
tjek('trin 5 viser det periodiske system med H og He lyst op (også med "Kun grafik" gemt), og "Det så du" er kortet midt i scenen i to sider: kernesætningen og "Hvorfor er det spændende?", så "Hvad betød det?", antallet af opdagede og tre veje (spørgsmålet er en gul pille, vejen til Solen og "Næste tur" har "›")',
  tabel && slut.ok && slut.side1.tekst.includes(FØRSTE_ATOM.kernesætning) && slut.side1.tekst.includes(FØRSTE_ATOM.opsamling.hvorfor)
  && slut.side2.tekst.includes(FØRSTE_ATOM.opsamling.betydning) && /Opdaget: 2 af 118/.test(slut.lille) && slut.veje.length === 3
  && /kernen/.test(vejKnapper.spm) && vejKnapper.pil === 2 && slut.næste.tekst === 'Næste tur: Når atomer mødes ›', JSON.stringify({ tabel, slut, vejKnapper }));
await page.click('.fl-vej.primær');
const toning = await T(() => document.getElementById('vaerksted').classList.contains('fra-forløb'));
const efter = { kører: (await F()).kører, bygge: await synlig('#byggepanel'), info: await synlig('#infopanel'), opgave: await T(() => document.getElementById('opgaveTekst').textContent) };

// ---------- Anden gang: starter ikke af sig selv. ✓ i "Din fremgang" ----------
await page.reload();
await page.waitForFunction(() => atomlabTest.vaerksted, null, { timeout: 20000 });
await page.waitForTimeout(500);
const anden = (await F()).kører;
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
await page.click('.alle-ture-knap');
const flueben = await T(() => document.querySelector('.fremgang-forløb[data-forloeb="foerste-atom"]')?.classList.contains('færdig') ?? null);
// Menuens "?" (E20): hjælpen med "Om AtomLab", og "Din fremgang ›" åbner fremgangen
await T(() => document.getElementById('dinFremgang').classList.add('skjult'));
await page.click('#menuHjælpKnap');
const menuHjælp = { vist: await synlig('#menuHjælp .dialog'), om: /Three\.js/.test(await page.textContent('#menuHjælp')) };
const omTekst = await page.textContent('#menuHjælp');
const fejlLink = await T(() => { const a = document.getElementById('omFejlKnap'); return { href: a?.href ?? '', høj: a?.getBoundingClientRect().height ?? 0 }; });
tjek('"Om AtomLab" siger hvem, AI og data (GitHub gemmer IP-adressen), og "Meld en fejl" kan trykkes', /13-årige søn/.test(omTekst) && /hjælp fra AI/.test(omTekst) && /IP-adresse/.test(omTekst) && fejlLink.href.includes('/issues/new') && fejlLink.høj >= 44, JSON.stringify(fejlLink));
await page.click('#menuHjælpFremgang');
menuHjælp.fremgang = await synlig('#dinFremgang .dialog') && !(await synlig('#menuHjælp .dialog'));
await T(() => document.getElementById('dinFremgang').classList.add('skjult'));
tjek('menuens "?" viser hjælpen med "Om AtomLab", og "Din fremgang ›" åbner fremgangen', menuHjælp.vist && menuHjælp.om && menuHjælp.fremgang, JSON.stringify(menuHjælp));
// "▶ Tur" i toplinjen: fremme i delen, skjult under turen, og et tryk starter turen igen
await T(() => { location.hash = '#vaerksted'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'vaerksted', null, { timeout: 20000, polling: 100 });
const tur = { før: await synlig('#vaerksted .tur-knap'), tegn: await T(() => document.querySelector('#vaerksted .tur-knap').textContent.startsWith('▶')) };
await page.click('#vaerksted .tur-knap');
await page.waitForFunction(() => atomlabTest.vaerksted.forløb.kører() === 'foerste-atom', null, { timeout: 10000, polling: 100 });
tur.under = await synlig('#vaerksted .tur-knap');
tur.prikker = await T(() => document.querySelectorAll('.fl-prik').length);
await page.click('.fl-spring');
tur.besked = await T(() => [...document.querySelectorAll('.pille, .undertekst')].map((e) => e.textContent).join(' '));
tjek('"▶ Tur" står i Værkstedets toplinje, starter turen igen (prikkerne kan trykkes) og er skjult imens',
  tur.før && tur.tegn && !tur.under && tur.prikker === FØRSTE_ATOM.trin.length, JSON.stringify(tur));
tjek('efter forløbet: panelerne toner ind og er tilbage, næste opgave er carbon (isotoperne kommer senere), det starter ikke igen, og ✓ i "Din fremgang"',
  toning && efter.kører === null && efter.bygge && efter.info && /carbon/i.test(efter.opgave) && anden === null && flueben === true, JSON.stringify({ toning, efter, anden, flueben }));

// ---------- Linket starter forløbet, også når det er taget, og forsvinder fra adressen ----------
await page.goto(`${ADRESSE}/?test&forloeb=foerste-atom#vaerksted`);
await page.waitForFunction(() => atomlabTest.vaerksted?.forløb.kører() === 'foerste-atom', null, { timeout: 20000 }).catch(() => {});
const link = { kører: (await F()).kører, adresse: await T(() => location.search) };
// Turen er taget før: Prikkerne kan trykkes, og et tryk på den tredje går direkte til trin 3 (stilguiden B7)
link.prikker = await T(() => document.querySelectorAll('.fl-prik').length);
link.intro = await T(() => Boolean(document.querySelector('.fl-intro'))); // taget før: ingen introduktion
await page.click('.fl-prik >> nth=2');
link.trin = (await F()).trin;
// "Spring over": panelerne er tilbage, og forløbet starter ikke af sig selv igen (her med ?forloebstart og ikke taget)
await T(() => localStorage.clear());
await page.goto(`${ADRESSE}/?test&forloebstart#vaerksted`);
await page.waitForFunction(() => atomlabTest.vaerksted?.forløb.kører() === 'foerste-atom', null, { timeout: 20000 });
const ingenPrikker = await T(() => document.querySelectorAll('.fl-prik').length === 0); // ikke taget: prikkerne er pynt
const udforsk = await T(() => document.querySelector('.fl-spring')?.textContent ?? '');
await page.click('.fl-spring');
const sprunget = { kører: (await F()).kører, bygge: await synlig('#byggepanel'), ingenPrikker, udforsk };
await page.reload();
await page.waitForFunction(() => atomlabTest.vaerksted, null, { timeout: 20000 });
await page.waitForTimeout(500);
sprunget.igen = (await F()).kører;
tjek('linket starter forløbet og fjernes fra adressen, og prikkerne vælger trin og ingen introduktion, når turen er taget; "Udforsk selv ›" viser panelerne, og forløbet starter ikke igen',
  link.kører === 'foerste-atom' && !/forloeb/.test(link.adresse) && link.prikker === FØRSTE_ATOM.trin.length && link.trin === FØRSTE_ATOM.trin[2].id && !link.intro
  && sprunget.ingenPrikker && /Udforsk selv/.test(sprunget.udforsk) && sprunget.kører === null && sprunget.bygge && sprunget.igen === null, JSON.stringify({ link, sprunget }));

// Kortet "Det så du" i turene fra M7 og M8 (afsnit 3e og 3g i planen) på telefon på langs og tablet på højkant: begge sider
// står midt i scenen og inden for den uden at rulle, og linjen er skjult imens (tilSlutNu springer turen over).
// I Opdagelserne står kortet i bogen (.opd-rum). "Næste tur: … ›" (22. december 2026) står præcis én gang, stille, lige efter
// den fyldte vej og peger på det, næsteTur siger. Side 2 tjekkes også på 892×380 og 412×780
const TURE_M7 = FORLØB.map((f) => [f.id, f.del]);
const næsteFejl = [];
const introFejl = [];
const introVist = {};
for (const [w, h] of [[844, 390], [768, 1024]]) {
  const sctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const sp = await sctx.newPage();
  sp.on('pageerror', (e) => fejl.push(`pageerror ${w}×${h}: ${e.message}`));
  const dårlige = [];
  for (const [id, del] of TURE_M7) {
    await sp.goto(`${ADRESSE}/?test&forloeb=${id}#${del}`);
    const kører = await sp.waitForFunction(() => document.querySelector('.skærm.i-forløb > .forløb-linje'), null, { timeout: 30000, polling: 200 }).then(() => true, () => false)
      && (await sp.evaluate(() => import('./js/forloeb.js').then((m) => m.forløbTest().kører()))) === id;
    if (!kører) { dårlige.push(`${id}: startede ikke`); continue; }
    await sp.waitForTimeout(300);
    // Introduktionen i trin 1 (ikke taget): på tablet hele linjen med antallet af trin og emnet, på telefonen hel, kort
    // (uden emnet) eller væk, men aldrig så linjen ruller
    const i = await sp.evaluate(() => { const l = document.querySelector('.skærm.i-forløb > .forløb-linje'); return { tekst: l.querySelector('.fl-intro')?.textContent ?? null, rulles: l.scrollHeight > l.clientHeight + 1 }; });
    const f = FORLØB.find((x) => x.id === id);
    const slutning = f.bagefter ?? 'Bagefter leger du frit.';
    const hel = `En tur i ${f.trin.length} trin om${/^hv/i.test(f.om) ? ',' : ''} ${f.om}. ${slutning}`;
    const kortIntro = `En tur i ${f.trin.length} trin. ${slutning}`;
    if (w === 768 ? i.tekst !== hel : (i.tekst && (i.rulles || ![hel, kortIntro].includes(i.tekst)))) introFejl.push(`${w}: ${id} ${JSON.stringify(i)}`);
    if (i.tekst) introVist[w] = (introVist[w] ?? 0) + 1;
    await sp.evaluate(() => import('./js/forloeb.js').then((m) => m.forløbTest().tilSlutNu()));
    await sp.waitForTimeout(500);
    if (w === 844) await sp.screenshot({ path: `${UD}/m7-${id}-${w}-1.png` });
    const kort = await læsSlutKort(sp, del);
    if (w === 844) await sp.screenshot({ path: `${UD}/m7-${id}-${w}-2.png` });
    if (!kort.ok || kort.veje.length < 2) dårlige.push(`${id}: ${JSON.stringify({ s1: kort.side1 && { ...kort.side1, tekst: undefined }, s2: kort.side2 && { ...kort.side2, tekst: undefined }, veje: kort.veje.length })}`);
    const tagne = await sp.evaluate(() => Object.entries(JSON.parse(localStorage.getItem('atomlabFremgang')).forløb).filter(([, v]) => v.taget).map(([x]) => x));
    const venter = næsteTur(id, (x) => tagne.includes(x));
    const n = kort.næste;
    if (!n || n.antal !== 1 || !n.stille || !n.efterPrimær || kort.primære !== 1 || n.tur !== venter.id || n.tekst !== `Næste tur: ${venter.titel} ›`
      || kort.veje.some((v) => v.includes('Næste') || v.replace(/ ›$/, '') === venter.titel)) næsteFejl.push(`${w}: ${id} ${JSON.stringify({ n, veje: kort.veje, venter: venter.id })}`);
    if (w === 844) {
      for (const [w2, h2] of [[892, 380], [412, 780]]) {
        await sp.setViewportSize({ width: w2, height: h2 });
        await sp.waitForTimeout(200);
        const k2 = await sp.evaluate(() => import('./js/forloeb.js').then((m) => m.forløbTest().slutKort()));
        if (k2?.side !== 2 || k2.rulles || !k2.inden) dårlige.push(`${id} ${w2}×${h2}: ${JSON.stringify({ ...k2, tekst: undefined })}`);
      }
      await sp.setViewportSize({ width: w, height: h });
    }
  }
  tjek(`${w}×${h}: kortet "Det så du" står midt i scenen og inden for den uden at rulle i alle ${TURE_M7.length} ture (begge sider, linjen skjult)`, !dårlige.length, dårlige.join(' | '));
  await sctx.close();
}

tjek(`introduktionen i trin 1 i alle ${TURE_M7.length} ture: hel på 768×1024, og på 844×390 hel, kort eller væk, så linjen ikke ruller (vist i ${introVist[844] ?? 0} ture)`,
  !introFejl.length && introVist[768] === TURE_M7.length && (introVist[844] ?? 0) >= TURE_M7.length / 2, introFejl.join(' | '));
tjek(`"Næste tur: … ›" i alle ${FORLØB.length} ture: præcis én, stille, lige efter den fyldte vej, og den tur, næsteTur siger`, !næsteFejl.length, næsteFejl.join(' | '));
// Et tryk på "Næste tur" starter den: inden for Solsystemet og Opdagelserne (delen startes forfra) og fra Værkstedet til Molekyler
{
  const nctx = await b.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
  const np = await nctx.newPage();
  np.on('pageerror', (e) => fejl.push(`pageerror næste tur: ${e.message}`));
  // (modulet hentes først: et løfte i waitForFunction tæller som sandt)
  const kører = async (id) => {
    await np.evaluate(async () => { window.flTest = (await import('./js/forloeb.js')).forløbTest(); });
    return np.waitForFunction((x) => flTest.kører() === x && flTest.nr() === 0, id, { timeout: 30000, polling: 200 }).then(() => true, () => false);
  };
  // Sløret bag slutkortet går helt ud til skærmens kant (24. december 2026: det lå inden for skærmens padding, så en lys jord
  // gav en ramme). Alt under kortet gøres hvidt, og så skal de yderste pixel være lige så mørke som dem længere inde.
  const sløret = async () => {
    await np.waitForTimeout(500); // (det toner ind på 0,3 s)
    const hvid = await np.addStyleTag({ content: 'html, body, .skærm, .skærm .vindue, .opd-rum { background: #fff !important; } canvas, .opd-rum > :not(.færdig-lag) { visibility: hidden !important; }' });
    const billede = (await np.screenshot()).toString('base64');
    await hvid.evaluate((e) => e.remove());
    return np.evaluate(async (data) => {
      const i = new Image();
      i.src = `data:image/png;base64,${data}`;
      await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d');
      g.drawImage(i, 0, 0);
      const y = i.height - 60;
      return [[1, y], [40, y], [i.width - 2, y], [i.width - 40, y], [40, i.height - 2]].map(([x, y]) => g.getImageData(x, y, 1, 1).data[0]);
    }, billede);
  };
  const skift = {}, slør = {};
  for (const fra of ['foerste-atom', 'overblik', 'den-nye-stjerne']) {
    const f1 = forløbMed(fra);
    const til = næsteTur(fra, (x) => x === fra);
    await np.goto(`${ADRESSE}/?test`);
    await np.evaluate(() => localStorage.clear());
    await np.goto(`${ADRESSE}/?test&forloeb=${fra}#${f1.del}`);
    const startet = await kører(fra);
    await np.evaluate(() => flTest.tilSlutNu());
    slør[f1.del] = await sløret();
    await np.click(`#${f1.del} .tur-slut .fk-næste`);
    await np.click(`#${f1.del} .fl-næste-tur`);
    skift[`${fra} → ${til.id}`] = startet && await kører(til.id)
      && await np.evaluate((del) => location.hash === `#${del}` && document.querySelectorAll('.forløb-linje').length === 1 && !document.querySelector('.tur-slut'), til.del);
  }
  tjek('et tryk på "Næste tur" starter turen ved trin 1 i samme del (Solsystemet og Opdagelserne) og i en anden del (Værkstedet → Molekyler)', Object.values(skift).every(Boolean), JSON.stringify(skift));
  tjek('sløret bag slutkortet går helt ud til skærmens kant (Værkstedet, Solsystemet og en bog)', Object.keys(slør).length === 3 && Object.values(slør).every((v) => v.every((x) => x === v[1]) && v[1] > 100 && v[1] < 200), JSON.stringify(slør));
  await nctx.close();
}
tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
