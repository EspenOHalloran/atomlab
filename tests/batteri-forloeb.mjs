// Batteriet: turen "Hvor kommer strømmen fra?" (PR 2 i docs/plan-batteri-tur.md, 3. december 2026). Turen starter første
// gang (og ikke efter "Udforsk selv"), guiden er væk, scenen står stille før handlingen, gæt kun i trin 2 og 4 (B4), hvert trins handling og "Næste ›"
// uden handling, køen i trin 3, spændingen kryber op i trin 4 (også efter et tomt batteri), "Det så du" med to sider og
// vejene, opgaverne b-lampe og b-sag, knapnavnene, "▶ Tur" og "Tag turen igen", og ionens størrelse i fokus "kø".
import { chromium, ADRESSE, ARGS, læsSlutKort } from './hjaelp.mjs';
import { BATTERI_1 } from '../js/data/forloeb/batteri.js';
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, a) => page.evaluate(f, a);
const B = () => T(() => { const a = atomlabTest.batteri; return { fase: a.forløb.fase(), trin: a.forløb.trin(), ...a.tur(), ...a.info() }; });
const fase = (f) => page.waitForFunction((x) => atomlabTest.batteri.forløb.fase() === x, f, { timeout: 30000, polling: 100 });
const trin = (t) => page.waitForFunction((x) => atomlabTest.batteri.forløb.trin() === x && ['gæt', 'gør'].includes(atomlabTest.batteri.forløb.fase()), t, { timeout: 20000, polling: 100 });
const opgaver = () => T(() => JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver || {});

// ---------- Første gang: turen starter af sig selv, og guiden er væk ----------
await page.goto(`${ADRESSE}/?test#menu`);
await T(() => localStorage.clear());
await page.goto(`${ADRESSE}/?test&forloebstart#batteri`);
const startede = await page.waitForFunction(() => atomlabTest.batteri?.forløb.kører() === 'batteri' && atomlabTest.batteri.blender()?.klar !== false, null, { timeout: 20000, polling: 100 }).then(() => true, () => false);
await page.waitForTimeout(600);
tjek('turen starter første gang, uden guiden, og med introduktionen ("En tur i 4 trin om, hvad der sker …")',
  startede && !(await T(() => document.querySelector('.guide-boble:not(.skjult)'))) && /^En tur i 4 trin om, hvad der sker inde i et batteri/.test(await T(() => atomlabTest.batteri.forløb.intro())),
  JSON.stringify({ startede, intro: await T(() => atomlabTest.batteri.forløb.intro?.()) }));

// Gæt kun i trin 2 og 4, og hvert har ét rigtigt svar (stilguiden B4, docs/plan-faerre-gaet.md PR 4)
const medGæt = BATTERI_1.trin.filter((t) => t.gæt);
tjek('turen har to gæt (trin 2 og 4) med to svar hver, og ingen svar begynder med "Delvist", "Kun" eller "Ikke helt"',
  medGæt.map((t) => t.id).join() === 'omvej,hvil' && medGæt.every((t) => t.gæt.valg.length === 2 && t.gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1)
  && !medGæt.some((t) => t.gæt.valg.some((v) => /^(Delvist|Kun|Ikke helt)/.test(v.svar))), JSON.stringify(medGæt.map((t) => t.gæt.valg)));

// ---------- Trin 1: scenen står stille før handlingen, og "Tænd lampen" ----------
let s = await B();
await T(() => atomlabTest.batteri.kør(2));
let s2 = await B();
tjek('trin 1 før handlingen: afbryderen er slukket, ringen står om den, og intet flytter sig (ca. 90 %)',
  s.trin === 'lampe' && s.fase === 'gør' && s.tilstand === 'pause' && s.ring && s2.andel === s.andel && Math.abs(s.andel - 22 / 24) < 0.01,
  JSON.stringify({ s, s2: s2.andel }));
await page.click('#batteri [data-knap="tænd"]');
await page.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.3), false), null, { timeout: 20000, polling: 200 });
s = await B();
const skilte1 = await T(() => atomlabTest.batteri.forløb.skilte());
tjek('trin 1: "Tænd lampen" tænder lampen, to ioner lander i metaloxidet, Så siger det, og skiltene står inden for scenen',
  s.tilstand === 'aflad' && s.landet >= 2 && s.lampeLys > 0.2 && /fra grafitten over til metaloxidet/.test(await T(() => document.querySelector('#batteri .fl-så')?.textContent ?? ''))
  && skilte1.length === 2 && skilte1.every((x) => x.inden && x.fri), JSON.stringify({ s, skilte1 }));

// ---------- Trin 2: "Næste ›" uden handling viser den (Følg én ion), og ringen følger ionen ----------
await page.click('#batteri .fl-næste');
await trin('omvej');
const førFølg = await T(() => atomlabTest.batteri.forløb.skilte().length);
await page.click('#batteri .fl-næste'); // før handlingen: delens visMig
await page.waitForFunction(() => atomlabTest.batteri.tur().følg === 'rejser', null, { timeout: 10000, polling: 100 });
s = await B();
const skilte2 = await T(() => atomlabTest.batteri.forløb.skilte().map((x) => x.tekst));
await page.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.3), false), null, { timeout: 20000, polling: 200 });
tjek('trin 2: ingen skilte under gættet, "Næste ›" følger én ion i slowmotion med ringen og skiltene, og Så kommer, når den er landet',
  førFølg === 0 && s.ring && s.tilstand === 'aflad' && skilte2.join('|') === 'Li⁺: den korte vej|e⁻: den lange vej →' && (await B()).følg === 'katode',
  JSON.stringify({ førFølg, s, skilte2 }));
// Et svar står under sit spørgsmål (jeres pc-prøve 4. december 2026: "Nej." stod alene, stilguiden B20)
const mere2 = await T(() => ({ hoved: document.querySelector('#batteri .fl-mere .fl-mere-hoved')?.textContent ?? '', mere: document.querySelector('#batteri .fl-mere')?.textContent ?? '' }));
tjek('trin 2: forklaringen står under sit spørgsmål ("Er det den samme elektron, der kommer frem?") og starter ikke med "Nej"',
  mere2.hoved === 'Er det den samme elektron, der kommer frem?' && /^Er det den samme elektron, der kommer frem\? Det er en anden\./.test(mere2.mere), JSON.stringify(mere2));

// ---------- Trin 3: grafen er fremme, og køen bygges op på Hurtig ----------
await page.click('#batteri .fl-næste');
await trin('haardt');
await page.waitForTimeout(800); // (ionerne glider på plads på 0,5 s)
s = await B();
const graf3 = await T(() => { const g = document.getElementById('batteriGraf'); return { vis: g.classList.contains('fl-vis') && !g.classList.contains('væk'), forælder: g.parentElement.id, tekst: document.getElementById('batteriGrafFald').textContent }; });
tjek('trin 3 før handlingen: ca. 75 %, lampen slukket, og grafen står som trinets vis med spændingen (ikke "Faldet")',
  Math.abs(s.andel - 0.75) < 0.01 && s.tilstand === 'pause' && graf3.vis && graf3.forælder === 'batteri' && /^\d,\d\d V$/.test(graf3.tekst), JSON.stringify({ andel: s.andel, graf3 }));
const v3før = s.spænding;
await page.click('#batteri [data-knap="hurtig"]');
await page.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.25), false), null, { timeout: 20000, polling: 200 });
s = await B();
const søjle = s.søjler.katode;
const ionPx = await T(() => atomlabTest.batteri.ionPx());
tjek('trin 3: på Hurtig falder spændingen, og metaloxidets kant har mindst to ioner mere end gennemsnittet af de andre søjler (køen)',
  s.spænding < v3før - 0.2 && søjle[0] >= (søjle[1] + søjle[2] + søjle[3]) / 3 + 2 && s.skilt && (await T(() => atomlabTest.batteri.forløb.fokus())) === 'kø',
  JSON.stringify({ v3før, s: s.spænding, søjle, skilt: s.skilt, ionPx }));

const så3 = await T(() => { const f = atomlabTest.batteri.info().andel; atomlabTest.batteri.kør(8); return { før: f, efter: atomlabTest.batteri.info().andel, tom: JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').opgaver?.['b-tom'] ?? false }; });
tjek('trin 3 under Så: tiden står stille, så køen bliver fremme (og beskyttelsen slukker ikke lampen midt i forklaringen)', så3.før === så3.efter && !så3.tom, JSON.stringify(så3));

// ---------- Trin 4: tiden står stille, til man gætter, og spændingen kryber op efter "Sluk" ----------
await page.click('#batteri .fl-næste');
await trin('hvil');
await page.waitForTimeout(400);
s = await B();
await T(() => atomlabTest.batteri.kør(2));
s2 = await B();
tjek('trin 4 under gættet: 50 %, lampen tændt på Hurtig, køen fremme, og tiden står stille',
  s.frys && s.tilstand === 'aflad' && Math.abs(s.andel - 0.5) < 0.01 && s.tæthed > 0.7 && s2.andel === s.andel && s2.kø === s.kø, JSON.stringify({ s, s2 }));
await page.click('#batteri .fl-gæt:has-text("Den stiger igen")');
const v4 = [];
v4.push((await B()).spænding);
await page.click('#batteri [data-knap="sluk"]');
for (let i = 0; i < 6; i++) v4.push(await T(() => (atomlabTest.batteri.kør(0.5), atomlabTest.batteri.info().spænding)));
await page.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.3), false), null, { timeout: 20000, polling: 200 });
tjek('trin 4: efter "Sluk" springer spændingen lidt op med det samme og kryber så videre op',
  v4[1] - v4[0] > 0.15 && v4[6] > v4[1] + 0.03 && v4.every((v, i) => i === 0 || v >= v4[i - 1] - 0.005), v4.map((v) => v.toFixed(3)).join(' '));
tjek('trin 4: gættet står foran sit svar ("Dit gæt: Den stiger igen.")', (await T(() => document.querySelector('#batteri .fl-dit-gæt')?.textContent)) === 'Dit gæt: Den stiger igen.');
const o = await opgaver();
tjek('turen tæller for opgaverne "Få lampen til at lyse" og "Se spændingen komme igen" (ingen andre)', o['b-lampe'] && o['b-sag'] && !o['b-tom'] && !o['b-fuld'], JSON.stringify(o));

// ---------- "Det så du": to sider og vejene ----------
await page.click('#batteri .fl-næste');
await fase('slut');
await page.waitForTimeout(600);
const kort = await læsSlutKort(page, 'batteri');
tjek('"Det så du": kortet midt i scenen i to sider med kernesætningen og vejene "Leg frit", "Hvorfor falder spændingen?" og "Byg lithium i Værkstedet ›"',
  kort.ok && /ionerne i kø ved kanten/.test(kort.side1?.tekst ?? '') && /Nobelprisen i kemi i 2019/.test(kort.side2?.tekst ?? '')
  && kort.veje.join('|') === 'Leg frit|Hvorfor falder spændingen?|Byg lithium i Værkstedet ›', JSON.stringify({ ok: kort.ok, veje: kort.veje }));
await page.click('#batteri .tur-slut .fl-vej >> nth=0');
await page.waitForFunction(() => !atomlabTest.batteri.forløb.kører(), null, { timeout: 10000, polling: 100 });
await page.waitForTimeout(300);
const lab = await T(() => ({
  tilstand: [...document.querySelectorAll('#batteri [data-batteri-tilstand]')].map((x) => x.textContent.trim()),
  graf: document.getElementById('batteriGraf').parentElement.id, tur: Boolean(document.querySelector('#batteri .tur-knap')),
  ring: atomlabTest.batteri.tur().ring, trin: atomlabTest.batteri.tur().trin,
}));
tjek('efter turen: laboratoriet med knapperne "Oplad", "Tænd lampen" og "Sluk", grafen i "Næste skridt" igen, "▶ Tur" og ingen ring',
  lab.tilstand.join('|') === 'Oplad|Tænd lampen|Sluk' && lab.graf === 'batteriMission' && lab.tur && !lab.ring && lab.trin === null, JSON.stringify(lab));

// ---------- Trin 4 efter et tomt batteri (turen er taget, så prikkerne kan trykkes) ----------
await page.click('#batteri [data-batteri-tilstand="aflad"]');
await page.click('#batteri [data-batteri-fart="2"]');
await T(() => atomlabTest.batteri.kør(25));
const tomt = await B();
await page.click('#batteriHjælp');
await page.click('#batteriHjælpTur');
await page.waitForFunction(() => atomlabTest.batteri.forløb.kører() === 'batteri', null, { timeout: 10000, polling: 100 });
await page.click('#batteri .fl-prik[data-nr="3"]');
await trin('hvil');
await page.waitForTimeout(400);
s = await B();
await page.click('#batteri .fl-gæt:has-text("Den bliver nede")'); // (gættene står alene, så "Sluk" kommer efter gættet)
await page.click('#batteri [data-knap="sluk"]');
const efter = await T(() => { atomlabTest.batteri.kør(6); return atomlabTest.batteri.info(); });
await page.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.3), false), null, { timeout: 20000, polling: 200 });
tjek('"Tag turen igen" i hjælpen og trin 4 efter et tomt batteri: samme start (50 %, køen fremme), og spændingen kommer igen',
  tomt.tilstand === 'pause' && tomt.andel < 0.2 && s.frys && Math.abs(s.andel - 0.5) < 0.01 && s.tæthed > 0.7 && efter.spænding > s.spænding + 0.2,
  JSON.stringify({ tomt: [tomt.andel, tomt.tilstand], s: [s.andel, s.tæthed, s.spænding], efter: efter.spænding }));

// ---------- Anden gang: turen starter ikke efter "Udforsk selv" ----------
// (En ny adresse, ikke kun et nyt #, så siden læser det gemte igen)
await page.click('#batteri .fl-spring');
await T(() => { const f = JSON.parse(localStorage.getItem('atomlabFremgang') || '{}'); delete f.forløb?.batteri; localStorage.setItem('atomlabFremgang', JSON.stringify(f)); });
await page.goto(`${ADRESSE}/?test&forloebstart&igen=1#batteri`);
await page.waitForFunction(() => atomlabTest.batteri?.forløb.kører() === 'batteri' && atomlabTest.batteri.blender()?.klar !== false, null, { timeout: 20000, polling: 100 });
await page.click('#batteri .fl-spring');
await page.goto(`${ADRESSE}/?test&forloebstart&igen=2#batteri`);
await page.waitForFunction(() => window.atomlabTest?.batteri && atomlabTest.batteri.blender()?.klar !== false && document.querySelector('#batteri:not(.skjult)'), null, { timeout: 20000, polling: 100 });
await page.waitForTimeout(1200);
// ("▶ Tur" har stadig sin lyseblå prik: Turen er sprunget over, ikke taget)
tjek('anden gang (efter "Udforsk selv") starter turen ikke af sig selv, og "▶ Tur" står i toplinjen', !(await T(() => atomlabTest.batteri.forløb.kører())) && (await T(() => Boolean(document.querySelector('#batteri .tur-knap')?.offsetParent))));

// ---------- Telefonen: skiltene om køen (fejlen fra 29. december 2026: de lå oven i hinanden, og det ene gik ud over kanten) ----------
await ctx.close();
const fri = (a, c) => Math.min(a[2], c[2]) <= Math.max(a[0], c[0]) || Math.min(a[3], c[3]) <= Math.max(a[1], c[1]);
for (const [width, height] of [[844, 390], [667, 375], [390, 844]]) {
  const c2 = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await c2.addInitScript(() => localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [1], forløb: { batteri: { taget: 1 } } })));
  const p = await c2.newPage();
  p.on('pageerror', (e) => fejl.push(`pageerror ${width}: ${e.message}`));
  await p.goto(`${ADRESSE}/?test#batteri`);
  await p.waitForFunction(() => atomlabTest.batteri?.blender()?.klar, null, { timeout: 60000, polling: 100 });
  // Skiltene, når kameraet står stille: inden for scenen, fri af hinanden og af grafen, og med en skrift, der kan læses
  const se = async () => {
    await p.waitForFunction(() => { const nu = JSON.stringify(atomlabTest.batteri.køSkilte()), ens = window.førSkilte === nu; window.førSkilte = nu; return ens; }, null, { timeout: 20000, polling: 250 });
    return p.evaluate(() => { const g = document.getElementById('batteriGraf').getBoundingClientRect(); return { skilte: atomlabTest.batteri.køSkilte(), hul: atomlabTest.batteri.plads().hul, graf: [g.left, g.top, g.right, g.bottom] }; });
  };
  const god = ({ skilte: [k, pl, ...flere], hul, graf }) => Boolean(k && pl && !flere.length) && k.tekst === 'kø' && pl.tekst === 'plads' && fri(k.kasse, pl.kasse)
    && [k, pl].every((x) => x.skrift >= 12.5 && fri(x.kasse, graf) && x.kasse[0] >= hul[0] && x.kasse[1] >= hul[1] && x.kasse[2] <= hul[2] && x.kasse[3] <= hul[3]);
  const lab = {};
  for (const [navn, til] of [['oplad', 'oplad'], ['aflad', 'aflad']]) {
    await p.evaluate((t) => { const B = atomlabTest.batteri; if (t === 'aflad') { B.tilstand('oplad'); B.kør(25); } B.hastighed(2); B.tilstand(t); B.kør(5); B.hastighed(0.001); }, til);
    lab[navn] = await se();
  }
  // Turen: trin 1 og 2 uden skiltene, trin 3 med dem, og væk igen, når man går tilbage til trin 2
  await p.evaluate(() => { atomlabTest.batteri.hastighed(1); atomlabTest.batteri.startTur(); });
  const tur = {};
  for (const [navn, i, knap] of [['lampe', 0, 'tænd'], ['haardt', 2, 'hurtig'], ['omvej', 1, null]]) {
    await p.evaluate((i) => document.querySelectorAll('#batteri .fl-prik')[i].click(), i);
    await p.waitForFunction((n) => atomlabTest.batteri.tur().trin === n, navn, { timeout: 20000, polling: 100 });
    if (knap) await p.evaluate((k) => document.querySelector(`#batteri [data-knap="${k}"]`).click(), knap);
    if (knap) await p.waitForFunction(() => atomlabTest.batteri.forløb.fase() === 'så' || (atomlabTest.batteri.kør(0.2), false), null, { timeout: 30000, polling: 100 });
    if (navn === 'lampe') await p.evaluate(() => atomlabTest.batteri.kør(2));
    tur[navn] = { ...(await se()), kø: await p.evaluate(() => atomlabTest.batteri.info().tæthed), streg: await p.evaluate(() => atomlabTest.batteri.info().kantStreg) };
  }
  tjek(`telefon ${width} × ${height}: "Kø ved kanten" og "Plads længere inde" står fri af hinanden, af grafen og inden for scenen i laboratoriet (begge veje) og i trin 3, og ikke i trin 1 og 2`,
    god(lab.oplad) && god(lab.aflad) && god(tur.haardt) && tur.lampe.kø > 0.4 && [tur.lampe, tur.omvej].every((x) => !x.skilte.length && !x.streg), JSON.stringify({ lab, tur }));
  await c2.close();
}

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
console.log(`\n${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig ? 1 : 0);
