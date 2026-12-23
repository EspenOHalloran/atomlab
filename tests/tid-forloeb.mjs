// Kosmos: forløbet "Rejsen i tid" (Serie 1 nr. 4, forløb A, drejebogen i docs/fable/E4-tid.md, afsnit 4): tallene i teksterne
// passer med regningen, det starter første gang med kun scenen, urene og linjen, figurerne følger alderen, A1 ender med 14 og
// 94, "Dit ur" i A2 holder rejsen stille, A3 kræver begge farter, Så kommer før "Det så du", vejene virker, og forløbet kan
// startes igen fra hjælpen og fra linket ?forloeb=rejsen-i-tid#kosmos.
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { REJSEN_I_TID } from '../js/data/forloeb/tid.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import * as T from '../js/data/tid.js';
const UD = billedmappe('tid-forloeb');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne og tallene (uden browser) ----------
const ord = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const [A1, A2, A3] = REJSEN_I_TID.trin;
const ordbog = new Set(ORDBOG.map((o) => o.id));
tjek('teksterne: 3 trin, kun A1 har et gæt med ét rigtigt svar, Spørg ≤ 30 ord (A1, jeres tekst 8. december 2026) og ellers ≤ 20, Så ≤ 23, fagordene i Ordbogen, kortet "Er det målt?" findes',
  REJSEN_I_TID.trin.length === 3 && REJSEN_I_TID.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'flyv' && A1.gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1 && REJSEN_I_TID.trin.every((t) => ord(t.så) <= 23 && ord(t.spørg) <= (t === A1 ? 30 : 20))
  && REJSEN_I_TID.trin.flatMap((t) => t.ord).every((id) => ordbog.has(id)) && Boolean(HVORFOR.tidMaalt));
const alder = (lysår, n) => { const r = T.rejse(lysår, n); return [Math.floor(T.START_ALDER + r.skibÅr), T.tvillingAlder(r.jordÅr)]; };
tjek('tallene: TRAPPIST-1 ved 99,99 % giver 14 og 94, Alpha Centauri ved 50 % 28 og 30 og ved 99,99 % 13 og 21',
  alder(T.MÅL.trappist.lysår, 4).join() === '14,94' && /14.*94/.test(A1.så) && alder(T.MÅL.alpha.lysår, 0).join() === '28,30' && alder(T.MÅL.alpha.lysår, 4).join() === '13,21' && /28.*30.*13.*21/.test(A3.så) && /41 lysår/.test(A1.spørg) && Math.round(T.MÅL.trappist.lysår) === 41,
  JSON.stringify([alder(T.MÅL.trappist.lysår, 4), alder(T.MÅL.alpha.lysår, 0), alder(T.MÅL.alpha.lysår, 4)]));
tjek('figurerne: 13 og 19 er unge, 20 og 59 voksne, 60 og 94 gamle, over 100 ingen', T.figurSlags(13) === 'ung' && T.figurSlags(19) === 'ung' && T.figurSlags(20) === 'voksen' && T.figurSlags(59) === 'voksen' && T.figurSlags(60) === 'gammel' && T.figurSlags(94) === 'gammel' && T.figurSlags(null) === null && T.figurSlags(101) === null);

// B20 (plan-b20-ture.md, 30. november 2026): alle gæt har et svar og "Prøv det!" som efter, og det svære (A2 og A3) har
// "Hvorfor …?" (mereSpørg og mere, højst tre sætninger)
const b20 = REJSEN_I_TID.trin.filter((t) => t.gæt?.valg.some((v) => !v.svar || v.efter !== 'Prøv det!') || (t.mere && (!t.mereSpørg || sætningerI(t.mere) > 3)));
tjek('B20: alle gæt har et svar og "Prøv det!", og hvert "Hvorfor …?" har sit spørgsmål og højst tre sætninger (A2 og A3)',
  b20.length === 0 && REJSEN_I_TID.trin.filter((t) => t.mere).map((t) => t.id).join() === 'maerke,farten', JSON.stringify(b20.map((t) => t.id)));

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const page = await b.newPage({ viewport: { width: 1366, height: 768 } });
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
const E = (f, a) => page.evaluate(f, a);
const F = () => E(() => { const f = atomlabTest.kosmos.fænomen(); return { kører: f.kørerForløb(), trin: f.forløb.trin(), fase: f.forløb.fase(), tilstand: f.tilstand(), figurer: f.figurer(), mitUr: f.mitUr(), mål: f.mål(), ni: f.ni() }; });
const fase = (x) => page.waitForFunction((x) => atomlabTest.kosmos.fænomen()?.forløb?.fase() === x, x, { timeout: 20000, polling: 100 });
const synlig = (sel) => E((s) => { const e = document.querySelector(s); return Boolean(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none'); }, sel);
const knap = (id) => page.click(`#kosmos .forløb-linje [data-knap="${id}"]`);
const spol = (s) => E((s) => atomlabTest.kosmos.spol(s), s);
const tekst = () => page.textContent('#kosmos .forløb-linje .fl-tekst');

// Første gang: Rejsen i tid åbnes, og forløbet starter af sig selv
await page.goto(`${ADRESSE}/?test&forloebstart#kosmos`);
await E(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => window.atomlabTest?.kosmos);
await E(() => atomlabTest.kosmos.vælg('tid'));
await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.kørerForløb?.() === 'rejsen-i-tid', null, { timeout: 15000 });
let f = await F();
const vist = { styr: await synlig('#kosmosStyr'), venstre: await synlig('#kosmos .venstre-panel'), højre: await synlig('#kosmos .højre-panel'), linje: await synlig('#kosmos .forløb-linje'), ure: await synlig('#kosmos .tid-ure') };
tjek('starter første gang: kun scenen, urene og linjen, TRAPPIST-1 ved 99,99 %, to 13-årige figurer, og A1 spørger først',
  !vist.styr && !vist.venstre && !vist.højre && vist.linje && vist.ure && f.mål === 'trappist' && f.ni === 4 && f.figurer.dig === 'ung' && f.figurer.tvilling === 'ung' && f.trin === 'flyv' && f.fase === 'gæt', JSON.stringify({ vist, f }));
await page.screenshot({ path: `${UD}/a1-gaet.png` });

// A1: gæt, flyv og land (spolet frem)
await page.click('#kosmos .forløb-linje .fl-gæt >> nth=2');
await knap('flyv');
await spol(8);
f = await F();
tjek('A1 undervejs: tvillingen bliver ældre (figuren skifter), du er den samme', f.tilstand !== 'hjemme' && f.figurer.dig === 'ung' && f.figurer.tvilling !== 'ung', JSON.stringify(f));
await spol(20);
await fase('så');
f = await F();
tjek('A1 hjemme: du er 14 (ung), tvillingen 94 (gammel), Så siger 14 og 94', f.tilstand === 'færdig' && f.figurer.dig === 'ung' && f.figurer.tvilling === 'gammel' && /14.*94/.test(await tekst()), JSON.stringify(f));
await page.screenshot({ path: `${UD}/a1-saa.png` });

// A2: flyv igen og se "Dit ur" undervejs: rejsen holder pause imens
await page.click('#kosmos .forløb-linje [data-nav="næste"]');
// Først en tur uden "Dit ur": ved landingen kommer et vink (Fable E14), og ⏩ hedder "Spol frem"
await knap('flyv');
const spolTekst = await page.textContent('#kosmos .forløb-linje [data-knap="hurtig"]');
await spol(32);
await page.waitForFunction(() => atomlabTest.kosmos.fænomen().tilstand() === 'færdig', null, { timeout: 20000, polling: 100 });
const vinkUden = (await page.textContent('#kosmos .forløb-linje .fl-vink').catch(() => '')) ?? '';
f = await F();
tjek('A2 uden "Dit ur": landet, stadig i gør, vinket siger "Flyv igen, og tryk på "Dit ur"", og ⏩ hedder "Spol frem"',
  f.fase === 'gør' && /Flyv igen, og tryk på "Dit ur"/.test(vinkUden) && /Spol frem/.test(spolTekst) && !/Hurtigere/.test(spolTekst), JSON.stringify({ vinkUden, spolTekst, f }));
await page.screenshot({ path: `${UD}/a2-vink.png` });
await knap('flyv');
await spol(3);
await knap('mitur');
const før = await E(() => atomlabTest.kosmos.fænomen().fart().pos);
await spol(3);
const efter = await E(() => atomlabTest.kosmos.fænomen().fart().pos);
f = await F();
tjek('A2: "Dit ur" vises stort, og rejsen står stille imens', f.mitUr.vist && f.mitUr.sek > 2.5 && før === efter && (await synlig('#kosmos .tid-mit-ur')), JSON.stringify({ før, efter, f }));
await page.screenshot({ path: `${UD}/a2-mit-ur.png` });
await knap('mitur');
await spol(28);
await fase('så');
tjek('A2: hjemme igen, og Så nævner tidsforlængelse', /tidsforlængelse/.test(await tekst()));

// A3: først 50 %, så 99,99 % til Alpha Centauri
await page.click('#kosmos .forløb-linje [data-nav="næste"]');
f = await F();
const låst = await page.isDisabled('#kosmos .forløb-linje [data-knap="naesten"]');
tjek('A3: Alpha Centauri ved 50 %, og 99,99 % er låst, til man har fløjet med 50 %', f.mål === 'alpha' && f.ni === 0 && låst, JSON.stringify(f));
await knap('halv');
tjek('A3: turen starter med ⏩', await E(() => atomlabTest.kosmos.fænomen().hurtig()));
await spol(15);
const halv = await E(() => atomlabTest.kosmos.fænomen().ure());
await page.waitForFunction(() => !document.querySelector('#kosmos .forløb-linje [data-knap="naesten"]')?.disabled);
await knap('naesten');
await spol(8);
await fase('så');
const næsten = await E(() => atomlabTest.kosmos.fænomen().ure());
tjek('A3: 50 % giver 28 og 30, 99,99 % giver 13 år og 45 dage og 21, og Så kommer før "Det så du"',
  halv.skibAlder.startsWith('Du: 28 år') && halv.jordAlder === 'Tvillingen: 30 år' && næsten.skibAlder === 'Du: 13 år og 45 dage' && næsten.jordAlder === 'Tvillingen: 21 år' && /28.*30.*13.*21/.test(await tekst()), JSON.stringify({ halv, næsten }));
await page.screenshot({ path: `${UD}/a3-saa.png` });

// "Det så du": kernesætningen, de tre veje, ✓ i fremgangen, "Er det målt?" og "Leg frit"
await page.click('#kosmos .forløb-linje [data-nav="næste"]');
await fase('slut');
// "Det så du" er kortet midt i scenen i to sider (opsamlingen, M8), og vejene står på side 2
await page.waitForTimeout(400);
const kort = await læsSlutKort(page, 'kosmos');
const veje = kort.veje.map((x) => x.replace(/ ›$/, '')); // "›" sættes på af klodsen
const taget = await E(() => Boolean(JSON.parse(localStorage.getItem('atomlabFremgang') || '{}').forløb?.['rejsen-i-tid']?.taget));
tjek('"Det så du": kernesætningen, vejene "Leg frit", "Næste tur: Hvordan kan det ske?" og "Er det målt?", og forløbet er taget',
  kort.ok && kort.side1.tekst.includes('Flyver man næsten med lysets fart') && veje.join('|') === 'Leg frit|Er det målt?' && kort.næste?.tekst === 'Næste tur: Hvordan kan det ske? ›' && taget, JSON.stringify({ veje, taget, ok: kort.ok }));
await page.screenshot({ path: `${UD}/slut.png` });
await page.click('#kosmos .tur-slut .fl-vej >> nth=2');
tjek('"Er det målt?" viser kortet', (await E(() => atomlabTest.hvorfor.vist())) === HVORFOR.tidMaalt.spørgsmål);
// Vejen "Hvordan kan det ske?" starter forløb 2 (jeres valg 13. november 2026). Springes det over, er Styr og
// panelerne tilbage (som efter "Leg frit")
await page.keyboard.press('Escape'); // (kortet med svaret står oven i "Det så du")
await page.waitForTimeout(200);
await page.click('#kosmos .tur-slut .fl-næste-tur');
await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.kørerForløb?.() === 'hvordan-kan-det-ske', null, { timeout: 10000 });
tjek('"Hvordan kan det ske?" starter forløb 2 i fænomenet af samme navn', (await page.textContent('#kosmosNavn')) === 'Hvordan kan det ske?' && (await E(() => atomlabTest.kosmos.fænomen().forløb.trin())) === 'kast');
await page.click('#kosmos .forløb-linje [data-nav="spring"]');
await page.waitForTimeout(300);
tjek('sprunget over: linjen er væk, og Styr og panelerne er tilbage', !(await synlig('#kosmos .forløb-linje')) && (await synlig('#kosmosStyr')) && (await synlig('#kosmos .højre-panel')) && !(await E(() => atomlabTest.kosmos.fænomen().kørerForløb())));

// Turene i listen til venstre og prikken på "▶ Tur" (jeres valg 17. november 2026): Tur 1 er taget (✓), tur 2 er
// sprunget over og stadig ny. Et tryk på tur 2 i listen starter den.
await page.waitForTimeout(400); // træet tegnes igen fire gange i sekundet
const listeTure = (await E(() => atomlabTest.kosmos.træ())).filter((p) => p.id.startsWith('tur:'));
const turKnap = await E(() => { const k = document.querySelector('#kosmos .tur-knap'); return { ny: k.classList.contains('ny'), titel: k.title }; });
await page.click('#kosmos .tur-knap');
const turListe = await E(() => [...document.querySelectorAll('#kosmos .tur-liste button')].map((b) => b.textContent));
await page.keyboard.press('Escape');
tjek('listen: "Tur: Rejsen i tid" med ✓ og "Tur: Hvordan kan det ske?" med prikken under Tid, og "▶ Tur" har prikken og "Ny" ved tur 2',
  listeTure.map((p) => p.id).join() === 'tur:rejsen-i-tid,tur:hvordan-kan-det-ske' && listeTure[0].niveau === 2 && /✓/.test(listeTure[0].navn) && !listeTure[0].ny && listeTure[1].ny
  && turKnap.ny && /1 ny/.test(turKnap.titel) && turListe[0].startsWith('✓') && turListe[1].endsWith('Ny'), JSON.stringify({ listeTure, turKnap, turListe }));
await page.click('#kosmosTræ [data-forloeb="hvordan-kan-det-ske"]');
await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.kørerForløb?.() === 'hvordan-kan-det-ske', null, { timeout: 10000 });
tjek('et tryk på "Tur: Hvordan kan det ske?" i listen starter tur 2 fra første trin', (await E(() => atomlabTest.kosmos.fænomen().forløb.trin())) === 'kast');
await page.click('#kosmos .forløb-linje [data-nav="spring"]');

// Fra hjælpen
await E(() => atomlabTest.kosmos.vælg('bigbang'));
await page.click('#kosmosHjælp');
await page.click('#hjælpKosmos [data-forloeb="rejsen-i-tid"]');
await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.kørerForløb?.() === 'rejsen-i-tid', null, { timeout: 10000 });
tjek('hjælpen starter forløbet igen i Tid', (await page.textContent('#kosmosNavn')) === 'Tid' && (await F()).trin === 'flyv');
await page.click('#kosmos .forløb-linje [data-nav="spring"]');

// Linket ?forloeb=rejsen-i-tid#kosmos vælger Rejsen i tid, også når et andet fænomen var valgt
await page.goto(`${ADRESSE}/?test&forloeb=rejsen-i-tid#kosmos`);
await page.waitForFunction(() => atomlabTest.kosmos?.fænomen()?.kørerForløb?.() === 'rejsen-i-tid', null, { timeout: 15000 });
tjek('linket starter forløbet i Tid og fjernes fra adressen', (await page.textContent('#kosmosNavn')) === 'Tid' && !page.url().includes('forloeb='), page.url());

tjek('ingen fejl i konsollen', fejl.length === 0, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig ? 1 : 0);
