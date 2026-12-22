// Kvantefysik, turen "Prikker bliver til striber" (PR 2, drejebogen i docs/drejebog-kvantefysik.md afsnit 3 med
// rettelserne i docs/fable/E7-kvantefysik-noter.md afsnit 3): teksterne holder budgettet (højst to sætninger), turen
// starter af sig selv første gang, trin 1 (kuglerne i to bunker, "Skyd" holdes nede i linjen), trin 2 (vandets bølger når
// bagvæggen), trin 3 (1.000 elektroner giver striber), trin 4 (den gule ring ved det mørke sted med tallet på skiltet, en sprække lukkes
// med et tryk, og programmet skyder lige så mange igen, så der kommer mange flere), trin 5 (begge åbne igen, måleren
// tændes, tælleren siger "Begge på én gang: 0", og de mørke striber er væk), trin 6 "Bølgen og prikken" (22. november
// 2026: bølgen vises, "Skyd én" giver én bølgepakke ad gangen, og hver elektron lander ét sted, når pakken når frem),
// "Det så du" med tre veje (kortet "Er elektronen så to steder på én gang?" og fotonen i Ordbogen), ✓ som taget,
// "Næste ›" før handlingen fører hvert trin til Så, og et skærmskift rydder op. M3 (docs/plan-mindre-paa-skaermen.md,
// 28. november 2026): opsamlingen (højst to og tre sætninger), "✓" midt i scenen, når et trin er gjort, og "Det så du" som
// et kort midt i scenen i to sider, der kan læses uden at rulle på telefon på langs, tablet og pc.
import { chromium, ADRESSE, ARGS, billedmappe, toBilleder } from './hjaelp.mjs';
import { STRIBER } from '../js/data/forloeb/kvante.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { mørktSted, RING_HALV } from '../js/data/kvante.js';
const UD = billedmappe('kvante-forloeb');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const sætninger = (s) => (s ?? '').match(/[.!?](\s|$)/g)?.length ?? 0;
const instrukser = STRIBER.trin.flatMap((t) => (t.gæt?.valg ?? [{ efter: '' }]).map((v) => `${v.efter} ${t.gør}`));
const lange = [...STRIBER.trin.flatMap((t) => [t.spørg, t.så, t.gør, ...(t.gæt?.valg ?? []).map((v) => v.svar)]), ...instrukser].filter((x) => sætninger(x) > 2);
// Forklaringen under Så (mere, rettelserne efter prøven 28. november 2026: "skæres ud i pap") må have tre sætninger
const langeMere = STRIBER.trin.map((t) => t.mere).filter((x) => x && sætninger(x) > 3);
const ider = new Set(ORDBOG.map((o) => o.id));
const mangler = STRIBER.trin.flatMap((t) => t.ord ?? []).filter((id) => !ider.has(id));
const så5 = STRIBER.trin[4].så;
const trin6 = STRIBER.trin[5];
tjek('teksterne: 6 trin og "Det så du", højst to sætninger i hver tekst (også gættets "efter" med instruksen), ordene står i Ordbogen, trin 5 siger "de mørke striber er væk" og hvorfor (ingen anden bølge), ikke "som kuglerne", og mere siger "én bred bunke", og vejenes kort og ord findes',
  STRIBER.trin.length === 6 && !lange.length && !langeMere.length && !mangler.length && /mørke striber væk/.test(så5) && !/kugle/i.test(så5) && /ingen anden bølge/.test(så5) && /én bred bunke/.test(STRIBER.trin[4].mere ?? '')
  && sætninger(STRIBER.kernesætning) === 2 && FORLØB.includes(STRIBER) && HVORFOR.kvanteKigger?.svar && HVORFOR.kvanteToSteder?.svar && ider.has('foton'),
  JSON.stringify({ lange, mangler }));
// "To steder på én gang?" (22. november 2026): trin 5 har jeres gæt, og trin 6 siger, at bølgen går gennem begge, men
// elektronen findes ét sted. Ingen tekst siger, at elektronen er to steder.
const valg5 = STRIBER.trin[4].gæt.valg;
const alt = JSON.stringify(STRIBER);
tjek('trin 5 har gættet "En hel ved begge på én gang" (svaret: lamperne blinker aldrig begge), trin 6 "Bølgen og prikken" har tre gæt og siger "begge sprækker" og "fundet ét sted", og ingen tekst siger, at elektronen er to steder',
  valg5.length === 3 && /begge på én gang/.test(valg5[2].tekst) && /aldrig begge/.test(valg5[2].svar) && /aldrig ved begge/.test(så5)
  && trin6.id === 'boelgen' && trin6.gæt.valg.length === 3 && /begge sprækker/.test(trin6.så) && /fundet ét sted/.test(trin6.så)
  && !/(er|være) to steder/.test(alt), JSON.stringify({ valg5, trin6 }));

// Opsamlingen (M3, planen afsnit 3a): hvorfor højst to sætninger, betydning højst tre ("ca." er ikke et punktum)
const sætningerCa = (s) => sætninger((s ?? '').replace(/\bca\./g, 'ca'));
const o = STRIBER.opsamling;
tjek('opsamlingen: "Hvorfor er det spændende?" har højst to sætninger, "Hvad betød det?" højst tre, og den siger "I det små" og "I det store"',
  o && sætningerCa(o.hvorfor) <= 2 && sætningerCa(o.betydning) <= 3 && /I det små/.test(o.betydning) && /I det store/.test(o.betydning) && !/to steder/.test(o.hvorfor + o.betydning),
  JSON.stringify(o));

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, x) => page.evaluate(f, x);
const fase = (f) => page.waitForFunction((x) => atomlabTest.kvante.forløb.fase() === x, f, { timeout: 20000, polling: 100 });
const spol = (sek) => T((x) => atomlabTest.kvante.spol(x), sek);
const næste = () => page.click('#kvante .fl-næste');
const trin = (id) => page.waitForFunction((x) => atomlabTest.kvante.tur().trin === x, id, { timeout: 10000, polling: 100 });
// "Skyd" i turens linje holdes nede med musen, mens spillets tid spoles frem
async function holdSkyd(sek) {
  const r = await page.locator('#kvante .fl-handling[data-knap="skyd"]').boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await spol(sek);
  const holdt = await T(() => atomlabTest.kvante.holder());
  await page.mouse.up();
  return holdt;
}

await page.goto(`${ADRESSE}/?test&forloebstart#kvante`);
await T(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => atomlabTest.kvante?.forløb.kører() === 'striber', null, { timeout: 20000, polling: 100 });
const start = await T(() => ({
  paneler: [...document.querySelectorAll('#kvante .side-panel')].every((e) => getComputedStyle(e).display === 'none'),
  tur: Boolean(document.querySelector('#kvante .tur-knap')),
  trin: atomlabTest.kvante.tur().trin,
  slags: atomlabTest.kvante.valg().slags,
}));
tjek('turen starter af sig selv første gang uden panelerne, med "▶ Tur" i toplinjen og kuglerne i trin 1', start.paneler && start.tur && start.trin === 'kugler' && start.slags === 'kugler', JSON.stringify(start));

// Trin 1: "Skyd" holdes nede, til 40 kugler har ramt, og de lander i to bunker
await page.click('#kvante .fl-gæt >> nth=0');
const holdt1 = await holdSkyd(7);
await spol(2);
await fase('så');
const kug = await T(() => ({ n: atomlabTest.kvante.antal(), midt: atomlabTest.kvante.tæl(0, 0.3), holder: atomlabTest.kvante.holder(), linje: document.querySelector('#kvante .forløb-linje').textContent }));
const mærke1 = await T(() => atomlabTest.kvante.forløb.færdigKort());
tjek('trin 1: "Skyd" i linjen virker, mens den holdes nede, 40 kugler rammer i to bunker (ingen i midten), og slippet stopper skuddene',
  holdt1 && kug.n >= 40 && kug.midt === 0 && !kug.holder && /én bag hver sprække/.test(kug.linje), JSON.stringify({ holdt1, ...kug }));
tjek('trin 1: Når Så kommer, står et "✓" midt i scenen, som glider ned til trinets prik (F6)', mærke1?.mærke && mærke1.til && mærke1.titel === '✓', JSON.stringify(mærke1));

// Trin 2: Vandet står stille i karret med den gule ring og "Tryk på vandet" (rettelse 2 efter prøven 28. november 2026), et
// rigtigt tryk på vandet starter bølgerne, ringen forsvinder, og bølgerne når bagvæggen
await næste();
await trin('boelger');
await spol(0.3);
const førVand = await T(() => atomlabTest.kvante.vand());
const vp = await T(() => atomlabTest.kvante.vandPunkt());
await page.mouse.click(vp.x, vp.y);
const trykket = await T(() => atomlabTest.kvante.vand());
await spol(7);
await fase('så');
const vand = await T(() => ({ ...atomlabTest.kvante.vand(), linje: document.querySelector('#kvante .forløb-linje').innerHTML }));
await T(() => atomlabTest.kvante.slags('elektroner'));
const udenKar = await T(() => atomlabTest.kvante.vand());
await T(() => atomlabTest.kvante.slags('boelger'));
tjek('trin 2: Karret med det stille vand, den gule ring og "Tryk på vandet" står der, før bølgerne starter, et tryk på ringen starter dem (ringen og teksten forsvinder), bølgerne når bagvæggen, og så kommer de stiplede linjer og de to skilte "Top møder top" og "Top møder dal", Så har ordet interferens og forklaringen med vejen, og med elektroner er karret væk',
  førVand.kar && førVand.mærke && førVand.peg && !førVand.tændt && trykket.tændt && !trykket.mærke && !trykket.peg
  && vand.tændt && vand.front > 8 && vand.forklaret > 0.5 && vand.skilte.length === 2 && /Top møder top/.test(vand.skilte.join()) && /Top møder dal/.test(vand.skilte.join())
  && /data-ord="interferens"/.test(vand.linje) && /fl-mere/.test(vand.linje) && /halv bølge længere/.test(vand.linje) && !udenKar.kar && !udenKar.mærke,
  JSON.stringify({ førVand, trykket, tændt: vand.tændt, front: vand.front, udenKar }));

// Trin 3: 1.000 elektroner giver mange striber
await næste();
await trin('elektroner');
await page.click('#kvante .fl-gæt >> nth=1');
await holdSkyd(7);
await spol(0.5);
await fase('så');
const m3 = await T(() => ({ n: atomlabTest.kvante.antal(), m: atomlabTest.kvante.mønster() }));
tjek('trin 3: Efter ca. 1.000 elektroner, holdt nede, står der mindst fem striber', m3.n >= 1000 && m3.m.toppe >= 5, JSON.stringify({ n: m3.n, toppe: m3.m.toppe }));

// Trin 4: ringen ved det mørke sted, et tryk på en sprække lukker den, og programmet skyder lige så mange igen
await næste();
await trin('luk');
await page.waitForTimeout(300);
const r4 = await T((h) => ({ tur: atomlabTest.kvante.tur(), top: atomlabTest.kvante.tæl(0, h), her: atomlabTest.kvante.herTekst(), linje: document.querySelector('#kvante .forløb-linje').textContent }), RING_HALV);
await page.click('#kvante .fl-gæt >> nth=1');
const p = await T(() => atomlabTest.kvante.sprækkePunkt(0));
await page.mouse.click(p.x, p.y);
let lukket = await T(() => atomlabTest.kvante.valg().sprækker);
if (lukket === 'begge') { await page.waitForTimeout(300); await page.mouse.click(p.x, p.y); lukket = await T(() => atomlabTest.kvante.valg().sprækker); }
await spol(5);
await fase('så');
const e4 = await T(() => ({ tur: atomlabTest.kvante.tur(), n: atomlabTest.kvante.antal(), her: atomlabTest.kvante.herTekst(), linje: document.querySelector('#kvante .forløb-linje').textContent, igen: atomlabTest.kvante.trykSprække(0) }));
tjek('trin 4: spørgsmålet siger "den gule ring på bagvæggen", ringen står ved det mørke sted, skiltet øverst i midten siger "I den gule ring: n", og n er under 15 % af toppen, Så forklarer med en halv bølge og bølgetop mod bølgedal, et tryk lukker en sprække, programmet skyder lige så mange igen, og nu lander mange flere i ringen (sprækken kan ikke åbnes igen i trinet)',
  r4.tur.vist && Math.abs(r4.tur.ring - mørktSted()) < 1e-9 && /^I den gule ring: \d+$/.test(r4.her) && r4.tur.her < 0.15 * r4.top
  && lukket === 'højre' && e4.n >= 1000 && e4.tur.før === r4.tur.her && e4.tur.her >= 4 * Math.max(1, e4.tur.før) && /før:/.test(e4.her) && e4.igen === undefined
  && /den gule ring på bagvæggen/.test(r4.linje) && /halv bølge længere/.test(e4.linje) && /bølgetoppen/.test(e4.linje),
  JSON.stringify({ r4, lukket, e4 }));

// Trin 5: begge åbner igen, måleren tændes, og de mørke striber er væk
await næste();
await trin('maaler');
await spol(1);
const f5 = await T(() => ({
  sprækker: atomlabTest.kvante.valg().sprækker, ring: atomlabTest.kvante.tur().vist, her: atomlabTest.kvante.herTekst(),
  n: atomlabTest.kvante.antal(), kø: atomlabTest.kvante.tur().kø, målt: atomlabTest.kvante.målt(), måler: atomlabTest.kvante.valg().måler,
  handlinger: document.querySelectorAll('#kvante .forløb-linje .fl-handling').length, gæt: document.querySelectorAll('#kvante .forløb-linje .fl-gæt').length,
}));
// Rettelse 6 efter prøven: Scenen er stille (striberne fra trin 3 står der, intet skydes), målerens lamper står fremme med
// "Måleren er slukket", og gættene står alene (ingen "Tænd måleren" før gættet)
tjek('trin 5, før gættet: 1.000 elektroner står der allerede, og intet skydes, lamperne står fremme med "Måleren er slukket", og de tre gæt står alene',
  f5.n === 1000 && f5.kø === 0 && !f5.måler && f5.målt.lamper > 0.9 && f5.målt.tekst === 'Måleren er slukket' && f5.handlinger === 0 && f5.gæt === 3, JSON.stringify(f5));
await page.click('#kvante .fl-gæt >> nth=0');
await page.click('#kvante .fl-handling[data-knap="maaler"]');
const lamper = await T(() => { const a = atomlabTest.kvante; let blink = 0; for (let i = 0; i < 40; i++) { a.spol(0.05); if (a.lamper().some((l) => l > 0.5)) blink++; } return blink; });
await spol(8);
await fase('så');
const m5 = await T(() => ({ v: atomlabTest.kvante.valg(), n: atomlabTest.kvante.antal(), m: atomlabTest.kvante.mønster(), linje: document.querySelector('#kvante .forløb-linje').textContent, målt: atomlabTest.kvante.målt() }));
tjek('trin 5: begge sprækker åbner af sig selv (ringen er væk), måleren tændes og blinker, tælleren over væggen har fundet hver elektron ved én sprække ("Begge på én gang: 0"), og efter 1.000 elektroner er de mørke striber væk',
  f5.sprækker === 'begge' && !f5.ring && !f5.her && m5.v.måler && lamper > 0 && m5.n >= 1000 && m5.m.mørke === 0 && /de mørke striber væk/.test(m5.linje)
  && m5.målt.tal[0] + m5.målt.tal[1] === m5.n && m5.målt.tal[0] > 300 && m5.målt.tal[1] > 300 && /Begge på én gang: 0/.test(m5.målt.tekst),
  JSON.stringify({ f5, lamper, n: m5.n, mørke: m5.m.mørke, målt: m5.målt }));

// Trin 6: måleren slukkes, bagvæggen ryddes, og bølgen vises. Tre tryk på "Skyd én": Der tegnes én bølgepakke ad
// gangen (de to andre venter), og ingen prik lander, før pakken er nået frem.
await næste();
await trin('boelgen');
await toBilleder(page); // (målerens tekst skrives i det næste billede)
const f6 = await T(() => ({ v: atomlabTest.kvante.valg(), n: atomlabTest.kvante.antal(), målt: atomlabTest.kvante.målt().tekst }));
await page.click('#kvante .fl-gæt >> nth=1');
// (De tre tryk, spolingen og aflæsningen i ét kald: Kvantefysik har ingen pause, og mellem to kald går spillets tid i
// rigtig tid, så pakken kunne nå frem under belastning, før testen så efter. Åbne punkter, 29. november 2026)
const { kø6, midt6 } = await T(() => {
  const a = atomlabTest.kvante;
  for (let i = 0; i < 3; i++) document.querySelector('#kvante .fl-handling[data-knap="skydEn"]').click(); // (linjen tegnes igen efter hvert tryk)
  const kø6 = a.puls();
  a.spol(0.6);
  return { kø6, midt6: { n: a.antal(), puls: a.puls() } };
});
await page.screenshot({ path: `${UD}/6-boelgen.png` });
await spol(9);
await fase('så');
const s6 = await T(() => ({ n: atomlabTest.kvante.antal(), puls: atomlabTest.kvante.puls(), linje: document.querySelector('#kvante .forløb-linje').textContent }));
tjek('trin 6: måleren er slukket, bagvæggen ryddet og bølgen vist, tre tryk på "Skyd én" giver én bølgepakke ad gangen (to venter), ingen prik lander, før pakken er nået frem, og bagefter står der tre prikker og "fundet ét sted"',
  !f6.v.måler && f6.v.bølgen && f6.n === 0 && !f6.målt && kø6.kører && kø6.serie === 2 && kø6.påVej === 1
  && midt6.n === 0 && midt6.puls.front > 2 && s6.n === 3 && s6.puls.serie === 0 && /fundet ét sted/.test(s6.linje),
  JSON.stringify({ f6, kø6, midt6, s6: { n: s6.n, puls: s6.puls } }));

// "Det så du" som et kort midt i scenen i to sider (M3), og vejen til fotonen i Ordbogen
await næste();
await fase('slut');
await page.waitForTimeout(450);
const side1 = await T(() => ({ kort: atomlabTest.kvante.forløb.slutKort(), linje: getComputedStyle(document.querySelector('#kvante .forløb-linje')).display, fokus: document.activeElement?.className }));
await page.screenshot({ path: `${UD}/7-det-saa-du-1.png` });
await page.click('#kvante .tur-slut .fk-næste');
const side2 = await T(() => atomlabTest.kvante.forløb.slutKort());
await page.click('#kvante .tur-slut [data-side="1"]');
const tilbage1 = await T(() => atomlabTest.kvante.forløb.slutKort()?.side);
await page.click('#kvante .tur-slut .fk-næste');
await page.screenshot({ path: `${UD}/8-det-saa-du-2.png` });
tjek('"Det så du" er et kort midt i scenen: side 1 har "Turen er færdig ✓", kernesætningen og "Hvorfor er det spændende?" med "Næste ›" (ingen veje), og linjen er skjult imens',
  side1.kort?.side === 1 && side1.kort.midt && side1.kort.inden && !side1.kort.rulles && /Turen er færdig ✓/.test(side1.kort.tekst)
  && side1.kort.tekst.includes(STRIBER.kernesætning) && side1.kort.tekst.includes(STRIBER.opsamling.hvorfor) && !side1.kort.veje.length
  && side1.linje === 'none' && /fk-næste/.test(side1.fokus), JSON.stringify(side1));
tjek('side 2 har "Hvad betød det?", Hitachi i 1989 og de tre veje, og "‹" i kortet går til side 1',
  side2?.side === 2 && side2.midt && side2.inden && !side2.rulles && side2.tekst.includes(STRIBER.opsamling.betydning) && /1989/.test(side2.tekst)
  && side2.veje.length === 3 && tilbage1 === 1, JSON.stringify({ side2, tilbage1 }));
const slut = await T(() => ({ tekst: document.querySelector('#kvante .tur-slut').textContent, veje: [...document.querySelectorAll('#kvante .fl-vej:not(.fl-næste-tur)')].map((e) => e.textContent) }));
await page.click('#kvante .fl-vej >> text=to steder');
const kort = await page.waitForFunction(() => [...document.querySelectorAll('.hvorfor-kort')].some((k) => !k.classList.contains('skjult') && /to steder/.test(k.textContent)), null, { timeout: 5000, polling: 100 }).then(() => true, () => false);
await T(() => document.querySelector('.hvorfor-kort .hk-luk')?.click());
await page.waitForTimeout(300);
await page.click('#kvante .fl-vej >> text=Er lys en bølge');
await page.waitForFunction(() => atomlabTest.aktiv() === 'ordbog', null, { timeout: 20000, polling: 100 });
await page.waitForFunction(() => document.getElementById('ord-foton')?.classList.contains('fremhævet'), null, { timeout: 5000, polling: 100 }).catch(() => {});
const ordbog = await T(async () => ({ foton: document.getElementById('ord-foton')?.classList.contains('fremhævet'), taget: (await import('./js/fremgang.js')).forløbTaget('striber') }));
tjek('kortets side 2 har Hitachi i 1989 og tre veje, kortet "Er elektronen så to steder på én gang?" åbner, vejen "Er lys en bølge …" åbner fotonen i Ordbogen, og turen er husket som taget',
  /1989/.test(slut.tekst) && slut.veje.length === 3 && /Leg frit/.test(slut.veje[0])
  && /to steder på én gang/.test(slut.veje[1]) && kort && ordbog.foton && ordbog.taget,
  JSON.stringify({ slut, kort, ordbog }));

// "Næste ›" før handlingen fører hvert trin til Så
await T(() => { location.hash = '#kvante'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'kvante', null, { timeout: 20000, polling: 100 });
await T(() => atomlabTest.kvante.startTur());
const vist = [];
for (let i = 0; i < 6; i++) {
  await page.waitForFunction(() => ['gæt', 'gør'].includes(atomlabTest.kvante.forløb.fase()), null, { timeout: 10000, polling: 100 });
  await T(() => atomlabTest.kvante.forløb.visMigNu());
  for (let t = 0; t < 30 && (await T(() => atomlabTest.kvante.forløb.fase())) !== 'så'; t++) {
    await spol(0.5);
    await page.waitForTimeout(150);
  }
  vist.push(await T(() => atomlabTest.kvante.forløb.fase()));
  if (i < 5) await næste();
}
tjek('"Næste ›" før handlingen fører hvert af de seks trin helt til Så', vist.length === 6 && vist.every((x) => x === 'så'), JSON.stringify(vist));

// Et skærmskift midt i turen rydder op
await T(() => atomlabTest.kvante.startTur());
await page.waitForFunction(() => atomlabTest.kvante.forløb.kører() === 'striber', null, { timeout: 10000, polling: 100 });
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ tur: atomlabTest.kvante.tur(), synlig: atomlabTest.kvante.synlig(), opdateres: atomlabTest.kvante.opdateres(), linje: document.querySelectorAll('.forløb-linje').length }));
tjek('et skærmskift midt i turen rydder op (ingen linje, intet trin, ingen ring, bænken skjult og ikke opdateret)',
  !ryddet.tur.kører && !ryddet.tur.trin && !ryddet.tur.vist && !ryddet.tur.kø && !ryddet.synlig && !ryddet.opdateres && !ryddet.linje, JSON.stringify(ryddet));

// "Det så du" på telefon på langs og tablet på højkant (M3): Kortet står midt i scenen, inden for den, og begge sider kan
// læses uden at rulle. Turen er taget, så prikkerne kan trykkes: sidste trin, "Næste ›" før handlingen, og videre.
const ctx2 = await b.newContext({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const p2 = await ctx2.newPage();
p2.on('pageerror', (e) => fejl.push('pageerror (telefon): ' + e.message));
await p2.goto(`${ADRESSE}/?test#kvante`);
await p2.waitForFunction(() => window.atomlabTest?.kvante, null, { timeout: 20000, polling: 100 });
await p2.evaluate(async () => { (await import('./js/fremgang.js')).markérForløb('striber', 'taget'); atomlabTest.kvante.startTur(); });
await p2.click('#kvante .fl-prik[data-nr="5"]');
await p2.evaluate(() => atomlabTest.kvante.forløb.visMigNu());
for (let t = 0; t < 40 && (await p2.evaluate(() => atomlabTest.kvante.forløb.fase())) !== 'så'; t++) {
  await p2.evaluate(() => atomlabTest.kvante.spol(0.5));
  await p2.waitForTimeout(100);
}
await p2.click('#kvante .fl-næste');
await p2.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'slut', null, { timeout: 10000, polling: 100 });
const størrelser = [];
for (const [w, h] of [[892, 412], [844, 390], [768, 1024], [1024, 768]]) {
  await p2.setViewportSize({ width: w, height: h });
  await p2.waitForTimeout(400);
  const r = { str: `${w}×${h}` };
  await p2.click('#kvante .tur-slut [data-side="1"]').catch(() => {}); // (side 1, hvis vi står på side 2)
  r.s1 = await p2.evaluate(() => atomlabTest.kvante.forløb.slutKort());
  if (w === 892) await p2.screenshot({ path: `${UD}/9-det-saa-du-telefon-1.png` });
  await p2.click('#kvante .tur-slut .fk-næste');
  r.s2 = await p2.evaluate(() => atomlabTest.kvante.forløb.slutKort());
  if (w === 892) await p2.screenshot({ path: `${UD}/9-det-saa-du-telefon-2.png` });
  størrelser.push(r);
}
const galt = størrelser.filter((r) => ![r.s1, r.s2].every((s) => s && s.midt && s.inden && !s.rulles));
tjek('"Det så du" på 892×412, 844×390, 768×1024 og 1024×768: begge sider står midt i scenen og inden for den, uden at skulle rulles',
  !galt.length && størrelser.length === 4, JSON.stringify(galt.map((r) => ({ str: r.str, s1: r.s1 && { ...r.s1, tekst: undefined }, s2: r.s2 && { ...r.s2, tekst: undefined } }))));
// "‹" på kortets side 1 går et trin tilbage: kortet er væk, og linjen står igen
await p2.click('#kvante .tur-slut [data-side="1"]');
await p2.click('#kvante .tur-slut [data-nav="tilbage"]');
await p2.waitForTimeout(300);
const tilbage = await p2.evaluate(() => ({ trin: atomlabTest.kvante.forløb.trin(), fase: atomlabTest.kvante.forløb.fase(), kort: atomlabTest.kvante.forløb.slutKort(), linje: getComputedStyle(document.querySelector('#kvante .forløb-linje')).display, klasse: document.getElementById('kvante').classList.contains('fl-slut-kort') }));
tjek('"‹" på kortets side 1 går tilbage til trin 6: kortet er væk, og linjen står igen', tilbage.trin === 'boelgen' && tilbage.fase !== 'slut' && !tilbage.kort && tilbage.linje !== 'none' && !tilbage.klasse, JSON.stringify(tilbage));
await ctx2.close();

// M4 (docs/plan-mindre-paa-skaermen.md afsnit 4 punkt 3, F2 og F3): På telefon på langs ser kameraet på karret i trin 2
// og på væggene i trin 3-6, bagvæggen fylder mindst en tredjedel af scenens højde i trin 4, forklaringen (mere) står bag
// sit spørgsmål med pæren, og mærkerne "bølge eller prik" står inden for scenen, også på tablet, hvor linjen står under.
const ctx3 = await b.newContext({ viewport: { width: 892, height: 412 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const p3 = await ctx3.newPage();
p3.on('pageerror', (e) => fejl.push('pageerror (M4): ' + e.message));
await p3.goto(`${ADRESSE}/?test#kvante`);
await p3.waitForFunction(() => window.atomlabTest?.kvante, null, { timeout: 20000, polling: 100 });
await p3.evaluate(async () => { (await import('./js/fremgang.js')).markérForløb('striber', 'taget'); atomlabTest.kvante.startTur(); });
const tilSå = async () => {
  await p3.evaluate(() => atomlabTest.kvante.forløb.visMigNu());
  for (let t = 0; t < 60 && (await p3.evaluate(() => atomlabTest.kvante.forløb.fase())) !== 'så'; t++) {
    await p3.evaluate(() => atomlabTest.kvante.spol(0.5));
    await p3.waitForTimeout(100);
  }
  await p3.waitForTimeout(700); // (kameraet glider 0,4 s)
};
// Mærkerne og linjen, som de står på skærmen
const mærker = () => p3.evaluate(() => {
  const v = document.getElementById('kvanteVindue').getBoundingClientRect();
  const l = document.querySelector('#kvante .forløb-linje').getBoundingClientRect();
  const m = [...document.querySelectorAll('#kvanteVindue .kv-vis')].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect());
  const ind = (a, b2) => a.left < b2.right && a.right > b2.left && a.top < b2.bottom && a.bottom > b2.top;
  return {
    antal: m.length,
    inden: m.every((r) => r.left >= v.left - 1 && r.right <= v.right + 1 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1),
    linje: m.some((r) => ind(r, l)),
    hinanden: m.length === 2 && ind(m[0], m[1]),
  };
});
const fokusser = [];
for (let i = 0; i < 6; i++) {
  await p3.click(`#kvante .fl-prik[data-nr="${i}"]`);
  fokusser.push(await p3.evaluate(() => atomlabTest.kvante.forløb.fokus()));
}
tjek('M4: kameraet ser på hele bænken i trin 1, på karret i trin 2 og på væggene i trin 3-6',
  JSON.stringify(fokusser) === JSON.stringify(['hele', 'kar', 'vaegge', 'vaegge', 'vaegge', 'vaegge']), JSON.stringify(fokusser));
await p3.click('#kvante .fl-prik[data-nr="1"]');
await tilSå();
const mere2 = await p3.evaluate(() => ({ spørg: document.querySelector('#kvante .fl-mere-spørg')?.textContent, mere: Boolean(document.querySelector('#kvante .fl-mere')) }));
await p3.click('#kvante .fl-mere-spørg');
const mere2b = await p3.evaluate(() => ({ spørg: Boolean(document.querySelector('#kvante .fl-mere-spørg')), mere: document.querySelector('#kvante .fl-mere')?.textContent ?? '' }));
const m2 = await mærker();
await p3.screenshot({ path: `${UD}/10-m4-trin2-telefon.png` });
tjek('M4, trin 2 på 892×412: Under Så står "Hvorfor bliver det til striber?" (med pæren) i stedet for forklaringen, et tryk viser den, og de to mærker står inden for scenen uden at dække hinanden',
  mere2.spørg === 'Hvorfor bliver det til striber?' && !mere2.mere && !mere2b.spørg && /halv bølge/.test(mere2b.mere) && m2.antal === 2 && m2.inden && !m2.linje && !m2.hinanden,
  JSON.stringify({ mere2, mere2b, m2 }));
await p3.click('#kvante .fl-prik[data-nr="3"]');
await p3.waitForTimeout(700);
const v4 = await p3.evaluate(() => ({ bag: atomlabTest.kvante.bagvæg(), v: document.getElementById('kvanteVindue').getBoundingClientRect().toJSON() }));
await tilSå();
const mere4 = await p3.evaluate(() => ({ spørg: document.querySelector('#kvante .fl-mere-spørg')?.textContent, mere: Boolean(document.querySelector('#kvante .fl-mere')) }));
const m4 = await mærker();
await p3.screenshot({ path: `${UD}/10-m4-trin4-telefon.png` });
const bagH = v4.bag.bottom - v4.bag.top;
tjek('M4, trin 4 på 892×412: bagvæggen fylder mindst en tredjedel af scenens højde og står inden for scenen, Så har "Hvorfor slukker de hinanden?", og mærkerne står inden for scenen',
  bagH >= v4.v.height / 3 && v4.bag.left >= v4.v.left - 2 && v4.bag.right <= v4.v.right + 2 && v4.bag.top >= v4.v.top - 2 && v4.bag.bottom <= v4.v.bottom + 2
  && mere4.spørg === 'Hvorfor slukker de hinanden?' && !mere4.mere && m4.inden && !m4.linje,
  JSON.stringify({ bagH: Math.round(bagH), vh: Math.round(v4.v.height), bag: v4.bag, mere4, m4 }));
// Tablet på langs: Linjen står under scenen, og mærkerne må ikke ligge oven i den (de lå under scenen før M4)
await p3.setViewportSize({ width: 1024, height: 768 });
await p3.click('#kvante .fl-prik[data-nr="1"]');
await tilSå();
const mt = await mærker();
const mereT = await p3.evaluate(() => ({ spørg: Boolean(document.querySelector('#kvante .fl-mere-spørg')), mere: Boolean(document.querySelector('#kvante .fl-mere')), hoved: document.querySelector('#kvante .fl-mere-hoved')?.textContent ?? '' }));
await p3.screenshot({ path: `${UD}/10-m4-trin2-tablet.png` });
tjek('M4, trin 2 på 1024×768: mærkerne står inden for scenen og ikke oven i linjen, og forklaringen står fremme med sit spørgsmål forrest (ingen pille på tablet, B20 4. december 2026)',
  mt.antal === 2 && mt.inden && !mt.linje && !mt.hinanden && mereT.mere && !mereT.spørg && mereT.hoved === 'Hvorfor bliver det til striber?', JSON.stringify({ mt, mereT }));
await ctx3.close();

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
