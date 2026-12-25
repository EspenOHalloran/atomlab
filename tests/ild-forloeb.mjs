// Ild, turen "Hvad brænder egentlig?" (forløb 1, drejebogen i docs/drejebog-ild.md, afsnit 3): teksterne holder
// skabelonens grænser og ordene står i Ordbogen, turen starter første gang med linket til "Når atomer mødes", trin 1
// (lyset pustes ud, tændstikken i røgen tænder det gennem røgen, og et tryk på vægen giver et vink), trin 2 (skeen dugger),
// trin 3 (luppen: fire bytter ét ad gangen, "Se det igen", 12 atomer før og efter, tælleren), trin 4 (kredsløbet og pustet), "Det så du" med kernesætningen og
// tre veje, ✓ i "Din fremgang", "Næste ›" før handlingen fører hvert trin til Så, og et skærmskift rydder op.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { ILD_1 } from '../js/data/forloeb/ild.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { HVORFOR } from '../js/data/hvorfor.js';
const NAVN = { ethen: 'Stearin fra lyset', o2: 'O₂: oxygen (ilt)' }; // som i js/ild/atomer.js (der importerer Three.js)
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const lange = ILD_1.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || (t.ord ?? []).length > 2);
const ider = new Set(ORDBOG.map((o) => o.id));
const mangler = ILD_1.trin.flatMap((t) => t.ord ?? []).filter((id) => !ider.has(id));
tjek('teksterne: 4 trin og "Det så du", Spørg ≤ ca. 15 ord, Så ≤ ca. 20 ord, højst to fagord (i Ordbogen), ét gæt (trin 1) med ét rigtigt svar (B4), kernesætningen siger "bytter partnere", og kortet til vej 2 findes',
  ILD_1.trin.length === 4 && !lange.length && !mangler.length && ILD_1.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'roeg' && ILD_1.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^(Ja|Rigtigt)/.test(v.svar)).length === 1)
  && /bytter partnere/.test(ILD_1.kernesætning) && FORLØB.includes(ILD_1) && HVORFOR.ildGul?.svar && ILD_1.før?.id === 'molekyler',
  JSON.stringify({ lange: lange.map((t) => t.id), mangler }));

// B20 (29. november 2026): alle gæt har et svar, og byttet af partnere (trin 3) har "Hvorfor …?" med højst tre sætninger
const b20 = ILD_1.trin.filter((t) => t.gæt?.valg.some((v) => !v.svar) || (t.mere && (!t.mereSpørg || sætningerI(t.mere) > 3)));
tjek('B20: alle gæt har et svar, og trin 3 har sit "Hvorfor …?" (mereSpørg og højst tre sætninger i mere)',
  !b20.length && ILD_1.trin.find((t) => t.id === 'atomer').mere, b20.map((t) => t.id).join(', '));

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

await page.goto(`${ADRESSE}/?test&forloebstart#ild`);
await T(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => atomlabTest.ild?.forløb.kører() === 'ild', null, { timeout: 20000 });
const førLink = await T(() => Boolean(document.querySelector('#ild .fl-før')));
const paneler = await T(() => [...document.querySelectorAll('#ild .side-panel')].every((e) => e.offsetParent === null || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden'));
tjek('turen starter af sig selv første gang, med linket til "Når atomer mødes" og uden panelerne', førLink && paneler, JSON.stringify({ førLink, paneler }));

// Trin 1: lyset pustes ud, et tryk på vægen giver et vink, og tændstikken i røgen tænder lyset gennem røgen
// Skiltene i scenen (B20) har samme ord som gør ("Før tændstikken ind i røgen, et stykke over vægen")
const skilte1 = await T(() => atomlabTest.ild.forløb.skilte());
tjek('trin 1: skiltene "Tændstikken" og "Vægen" står i scenen, inden for den og ikke oven i hinanden (B20, B18)',
  skilte1.map((x) => x.tekst).join() === 'Tændstikken,Vægen' && skilte1.every((x) => x.inden && x.fri), JSON.stringify(skilte1));
await page.click('#ild .fl-gæt >> nth=1');
// Lyset bliver pustet ud efter ca. 1,8 s (en timer), og pustet spoles frem
await page.waitForFunction(() => atomlabTest.ild.tilstand().hændelse === 'pust', null, { timeout: 10000, polling: 100 });
await spol(1);
const pustet = await T(() => atomlabTest.ild.tilstand());
await T(() => { const a = atomlabTest.ild; const v = a.vægen(); a.flytVærktøj(v[0], v[1] + 0.05); a.spol(0.3); a.flytVærktøj(2.7, 1.4); });
const vink = await T(() => document.querySelector('#ild .fl-vink')?.textContent ?? '');
// Lyset pustes ud igen efter 1,4 s
await page.waitForFunction(() => !atomlabTest.ild.tilstand().lysBrænder || (atomlabTest.ild.spol(0.1), false), null, { timeout: 10000, polling: 200 });
await spol(0.6);
await T(() => { const a = atomlabTest.ild; const v = a.vægen(); a.flytVærktøj(v[0], v[1] + 1.6); a.spol(1.2); });
await fase('så');
const så1 = await T(() => ({ t: atomlabTest.ild.tilstand(), linje: document.querySelector('#ild .forløb-linje').textContent }));
tjek('trin 1: lyset pustes ud med røg, et tryk på vægen giver vinket, og tændstikken i røgen tænder lyset gennem røgen',
  !pustet.lysBrænder && pustet.røg > 3 && pustet.værktøj === 'tændstik' && /uden at røre vægen/.test(vink) && så1.t.lysBrænder && så1.t.hændelse === 'gennemRøgen' && /dampen, der brænder/.test(så1.linje),
  JSON.stringify({ pustet, vink, hændelse: så1.t.hændelse }));

// Trin 2: skeen dugger over flammen
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'ske', null, { timeout: 10000 });
await T(() => { const a = atomlabTest.ild; a.flytVærktøj(0, 3.6); a.spol(2); });
await fase('så');
const ske = await T(() => atomlabTest.ild.tilstand().ske);
const skilte2 = await T(() => atomlabTest.ild.forløb.skilte());
tjek('trin 2: den kolde ske over flammen dugger, og under Så står skiltet "Dug: små dråber vand" ved skeen', ske.dug > 0.6 && ske.zone === 'over'
  && skilte2.length === 1 && skilte2[0].tekst === 'Dug: små dråber vand' && skilte2[0].inden, JSON.stringify({ ske, skilte2 }));

// Trin 3: luppen, tre O₂ og tælleren
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'atomer' && atomlabTest.ild.tilstand().scene === 'atomer', null, { timeout: 10000 });
const førTæller = await T(() => atomlabTest.ild.tæller());
const førNavne = await T(() => atomlabTest.ild.atomer.navne());
tjek('trin 3: navnene står på stearinen og de tre O₂, mens man trækker (prøven 28. november 2026)',
  førNavne.filter((n) => n === NAVN.o2).length === 3 && førNavne.includes(NAVN.ethen), JSON.stringify(førNavne));
for (let i = 0; i < 3; i++) await T(() => { atomlabTest.ild.atomer.lægNæste(); atomlabTest.ild.spol(1); });
// Partnerbyttet: fire bytter, ét ad gangen (prøven 1. december 2026: det gik for hurtigt). Hvert bytte: atomerne, der
// bytter, lyser op, flytter sammen, og det nye molekyle står stille med navnet og "Varme!". Står stille under pause
const A = () => T(() => ({ fase: atomlabTest.ild.atomer.fase(), byt: atomlabTest.ild.atomer.byt(), navne: atomlabTest.ild.atomer.navne() }));
// (spoles i ét kald til den ønskede del, så den rigtige tid mellem kaldene ikke tæller, når testene kører to ad gangen)
const spolTil = (nr, del, pause = false, ekstra = 0) => T(([nr, del, pause, ekstra]) => {
  const a = atomlabTest.ild;
  for (let i = 0; i < 400 && !(a.atomer.byt().nr === nr && a.atomer.byt().del === del); i++) a.spol(0.05);
  a.spol(ekstra);
  if (pause) a.sætPause('pause');
}, [nr, del, pause, ekstra]);
await spolTil(1, 'pause', false, 0.3); // (lyset er tændt efter 0,3 s, og pausen varer 0,8 s)
const byt1 = await A();
await spolTil(1, 'står');
const byt1Står = await A();
tjek('trin 3: ét bytte ad gangen: først lyser de tre atomer i det første nye molekyle op under "Bytte 1 af 4", og så står vandet stille med sit navn og "Varme!"',
  byt1.fase === 'reagerer' && byt1.byt.nr === 1 && byt1.byt.del === 'pause' && byt1.byt.lyser === 3 && byt1.navne.join() === 'Bytte 1 af 4'
  && byt1Står.byt.nr === 1 && byt1Står.byt.del === 'står' && byt1Står.navne.join() === 'Varme!,H₂O (vand)', JSON.stringify({ byt1, byt1Står }));
await spolTil(2, 'flyt', true);
const iByt = await A();
await page.waitForTimeout(1500);
const iPause = await A();
await T(() => atomlabTest.ild.sætPause('spil'));
tjek('trin 3: bytte 2 kommer efter det første (vandet har stadig sit navn), og byttet står stille under pause',
  iByt.fase === 'reagerer' && iByt.byt.nr === 2 && iByt.byt.del === 'flyt' && iByt.navne.join() === 'Bytte 2 af 4,H₂O (vand)' && JSON.stringify(iPause) === JSON.stringify(iByt), JSON.stringify({ iByt, iPause }));
await spol(10);
await fase('så');
// "Se det igen" står i linjen under Så (én knap, ikke én pr. bytte) og viser byttene forfra
const igenKnap = await page.$$eval('#ild .fl-handling', (l) => l.map((x) => x.textContent));
await page.click('#ild .fl-handling[data-knap="igen"]');
const igen = await A();
await spol(14);
const igenSlut = await T(() => ({ fase: atomlabTest.ild.atomer.fase(), m: atomlabTest.ild.atomer.molekyler(), forløb: atomlabTest.ild.forløb.fase() }));
tjek('trin 3: "Se det igen" står alene i linjen under Så, viser byttene forfra fra bytte 1 og ender igen med 2 CO₂ og 2 H₂O',
  igenKnap.join() === 'Se det igen' && igen.fase === 'reagerer' && igen.byt.nr === 1 && igenSlut.fase === 'færdig' && igenSlut.m.sort().join() === 'co2,co2,vand,vand' && igenSlut.forløb === 'så',
  JSON.stringify({ igenKnap, igen, igenSlut }));
const efter = await T(() => ({ m: atomlabTest.ild.atomer.molekyler(), tæller: atomlabTest.ild.tæller(), ord: [...document.querySelectorAll('#ild .forløb-linje [data-ord], #ild .forløb-linje .ord')].length }));
tjek('trin 3: i luppen bliver det til 2 CO₂ og 2 H₂O, og tælleren viser 2 kulstof, 4 hydrogen og 6 oxygen før og efter',
  /Før: 2 kulstof · 4 hydrogen · 6 oxygen/.test(førTæller) && !/Efter/.test(førTæller) && efter.m.sort().join() === 'co2,co2,vand,vand' && (efter.tæller.match(/2 kulstof · 4 hydrogen · 6 oxygen/g) ?? []).length === 2,
  JSON.stringify({ førTæller, efter }));

// Trin 4: tilbage ved bordet med kredsløbet, og pustet slukker lyset
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'pust' && atomlabTest.ild.tilstand().scene === 'bord', null, { timeout: 10000 });
await page.waitForTimeout(400);
const kreds = await T(() => ({ k: atomlabTest.ild.kredsløb(), lys: atomlabTest.ild.tilstand().lysBrænder }));
await page.click('#ild .fl-handling[data-knap="pust"]');
await spol(1);
await fase('så');
const pust = await T(() => atomlabTest.ild.tilstand());
tjek('trin 4: kredsløbet vises ved et tændt lys, og pustet slukker lyset med røg', kreds.k && kreds.lys && !pust.lysBrænder && pust.røg > 3, JSON.stringify({ kreds, pust: { lys: pust.lysBrænder, røg: pust.røg } }));

// "Det så du"
await næste();
await fase('slut');
await page.waitForTimeout(400);
const slut = await læsSlutKort(page, 'ild'); // kortet midt i scenen (M7)
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
const fremgang = await T(async () => (await import('./js/fremgang.js')).forløbTaget('ild'));
tjek('"Det så du" er kortet midt i scenen med kernesætningen og opsamlingen, regnskabet, to veje og "Næste tur" på side 2, og turen er husket som taget (✓ i "Din fremgang")',
  slut.ok && slut.side1.tekst.includes('bytter partnere') && slut.side1.tekst.includes(ILD_1.opsamling.hvorfor) && slut.side2.tekst.includes(ILD_1.opsamling.betydning)
  && /300 gram CO₂/.test(slut.lille) && slut.veje.length === 2 && slut.næste?.tekst === 'Næste tur: Flammens form og farve ›' && fremgang, JSON.stringify({ slut, fremgang }));

// "Næste ›" før handlingen fører hvert trin til Så
await T(() => { location.hash = '#ild'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'ild', null, { timeout: 20000 });
await T(() => atomlabTest.ild.startTur());
const vist = [];
for (let i = 0; i < 4; i++) {
  await page.waitForFunction(() => ['gæt', 'gør'].includes(atomlabTest.ild.forløb.fase()), null, { timeout: 10000 });
  await page.waitForTimeout(TONING_MS(i));
  await T(() => atomlabTest.ild.forløb.visMigNu());
  for (let t = 0; t < 30 && (await T(() => atomlabTest.ild.forløb.fase())) !== 'så'; t++) {
    await spol(0.5);
    await page.waitForTimeout(200);
  }
  vist.push(await T(() => atomlabTest.ild.forløb.fase()));
  if (i < 3) await næste();
}
function TONING_MS(i) { return i === 0 ? 2400 : 700; } // trin 1: lyset skal først pustes ud
tjek('"Næste ›" før handlingen fører hvert af de fire trin helt til Så', vist.every((x) => x === 'så'), JSON.stringify(vist));

// "Næste ›" før lyset er pustet ud (25. december 2026): Uret, der skulle puste det ud efter 1,8 s, kørte videre og slukkede
// lyset under Så. Og skiftede man trin, mens flammen døde, var lyset slukket i trin 2, og skeen duggede aldrig
await T(() => atomlabTest.ild.startTur());
await page.waitForFunction(() => atomlabTest.ild.trin() === 'roeg' && atomlabTest.ild.tilstand().lysBrænder, null, { timeout: 10000, polling: 50 });
const uret = await T(async () => {
  const a = atomlabTest.ild, vent = (ms) => new Promise((r) => setTimeout(r, ms));
  a.forløb.visMigNu();
  const t0 = performance.now();
  await vent(600); // (tændstikken føres ind i røgen efter 500 ms)
  for (let i = 0; i < 100 && a.tilstand().hændelse !== 'gennemRøgen'; i++) a.spol(0.05);
  const tændt = a.tilstand().hændelse, efter = performance.now() - t0;
  let slukket = 0;
  for (let i = 0; i < 30; i++) { await vent(100); a.spol(0.1); if (!a.tilstand().lysBrænder) slukket++; }
  return { tændt, efter, slukket, fase: a.forløb.fase() };
});
tjek('trin 1: "Næste ›", før lyset er pustet ud, og lyset bliver ved med at brænde under Så (3 s)', uret.tændt === 'gennemRøgen' && uret.efter < 1800 && uret.fase === 'så' && uret.slukket === 0, JSON.stringify(uret));
const døende = await T(() => {
  const a = atomlabTest.ild;
  a.sluk('pust');
  a.spol(0.35); // (pustet har slukket, men flammen er der stadig lidt)
  const før = a.tilstand().lysBrænder;
  document.querySelector('#ild .fl-næste').click();
  a.spol(1);
  const lys = a.tilstand().lysBrænder;
  a.flytVærktøj(0, 3.6);
  a.spol(2);
  return { før, trin: a.trin(), lys, dug: a.tilstand().ske.dug };
});
tjek('trin 2: skifter man trin, mens flammen er ved at gå ud, brænder lyset, og skeen dugger', døende.før && døende.trin === 'ske' && døende.lys && døende.dug > 0.6, JSON.stringify(døende));

// Et skærmskift midt i turen rydder op
await T(() => atomlabTest.ild.startTur());
await page.waitForFunction(() => atomlabTest.ild.forløb.kører() === 'ild', null, { timeout: 10000 });
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000 });
const ryddet = await T(() => ({ kører: atomlabTest.ild.forløb.kører(), trin: atomlabTest.ild.trin(), synlig: atomlabTest.ild.tilstand().synlig, opdateres: atomlabTest.ild.opdateres(), linje: document.querySelectorAll('.forløb-linje').length }));
tjek('et skærmskift midt i turen rydder op (ingen linje, intet trin, bordet skjult og ikke opdateret)', !ryddet.kører && !ryddet.trin && !ryddet.synlig && !ryddet.opdateres && !ryddet.linje, JSON.stringify(ryddet));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
