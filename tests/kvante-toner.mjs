// Kvantefysik, turen "Atomets toner" (forløb 2, lavet om fra bunden 6. december 2026 efter prøven på tabletten,
// docs/plan-kvante-forloeb-2-3.md "Omarbejdningen"): teksterne i Node (højst to sætninger, fælderne, ordet energitrin og
// dets link), linket fra Værkstedets "Elektronsky", de fem trin med rigtige træk og tryk med musen (knips på strengen,
// knoppen langs skinnen, elektronen op ad trappen, farverne fra faldene og skyen, der klemmes), at hvert trin kun viser
// sin ting, "Det så du" og laboratoriet bagefter (knips og træk i elektronen virker også dér), mærkerne og ringen inden for
// scenen på telefon og tablet på højkant, og at turen starter selv første gang, men ikke efter "Udforsk selv".
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI, læsSlutKort } from './hjaelp.mjs';
import { TONER } from '../js/data/forloeb/kvante-toner.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { LINKS } from '../js/data/ordbogliste.js';
import { toneSkyder } from '../js/data/kvante-toner.js';
const UD = billedmappe('kvante-toner');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const gætSvar = TONER.trin.flatMap((t) => (t.gæt?.valg ?? []).map((v) => v.svar));
const tekster = [...TONER.trin.flatMap((t) => [t.spørg, t.gør, t.så, t.mere]), ...gætSvar, TONER.kernesætning, TONER.opsamling.hvorfor, TONER.opsamling.betydning].filter(Boolean);
const lange = TONER.trin.flatMap((t) => [t.så, t.gør, ...(t.gæt?.valg ?? []).map((v) => v.svar)]).filter((x) => sætningerI(x) > 2);
const langeMere = TONER.trin.flatMap((t) => [t.spørg, t.mere]).filter((x) => x && sætningerI(x) > 3);
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): "skaller", "de mest præcise ure", "kredser",
// eV på skærmen og ultraviolet som "lilla" (ultraviolet er ikke en farve)
const fælder = ['skal', 'mest præcise', 'mest nøjagtige', 'kredser', 'eV', 'lilla'].filter((o) => tekster.some((t) => t.includes(o)));
const ordMangler = TONER.trin.flatMap((t) => t.ord).filter((id) => !ORDBOG.some((o) => o.id === id));
const ord = ORDBOG.find((o) => o.id === 'energitrin');
const trin = Object.fromEntries(TONER.trin.map((t) => [t.id, t]));
tjek('teksterne: 5 trin (knips, toner, trin, farver, bund), Så højst to sætninger, ingen fælder, trin 4 siger trin 4 og 5, gæt kun i trin 2 og 4 (B4), trin 5 forklarer med den samlede energi (ingen cirkelslutning), opsamlingen med cæsium, og energitrin står i Ordbogen med et link',
  TONER.trin.map((t) => t.id).join() === 'knips,toner,trin,farver,bund' && !lange.length && !langeMere.length && sætningerI(TONER.opsamling.hvorfor) <= 2 && sætningerI(TONER.opsamling.betydning) <= 3
  && /trin 4 og 5/.test(trin.farver.gør) && /samlede energi er lavest/.test(trin.bund.så) && /guitar/.test(trin.knips.spørg) && /guitarstreng/.test(TONER.kernesætning)
  && /Sekundet er bestemt af et spring mellem to trin/.test(TONER.opsamling.betydning) && !fælder.length && !ordMangler.length && TONER.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'toner,farver'
  && FORLØB.includes(TONER) && TONER.trin.every((t) => (t.mereSpørg ? t.mere : true)) && Boolean(ord) && /energiniveau/.test(ord.tekst) && LINKS.energitrin?.gaa?.[0] === 'kvante:toner',
  JSON.stringify({ lange, langeMere, fælder, ordMangler }));

// ---------- Linket fra Værkstedets "Elektronsky" (tablet på langs) ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 } });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
const T = (f, x) => page.evaluate(f, x);
const tur = () => T(() => atomlabTest.kvante.toner.tur());
const F = () => T(() => ({ trin: atomlabTest.kvante.forløb.trin(), fase: atomlabTest.kvante.forløb.fase(), tur: atomlabTest.kvante.toner.tur(), valg: atomlabTest.kvante.toner.valg(), vink: document.querySelector('#kvante .fl-vink')?.textContent ?? '' }));
const tilSå = () => page.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 30000, polling: 100 });
const næste = async (id) => {
  await page.click('#kvante .forløb-linje .fl-næste');
  await page.waitForFunction((id) => atomlabTest.kvante.forløb.trin() === id, id, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(900); // kameraet og atomets størrelse er på plads
};
// Træk med musen fra a til b i små skridt. Svarer med turens tilstand, mens fingeren endnu er nede.
const træk = async (a, c, slip = true) => {
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(a.x + ((c.x - a.x) * i) / 12, a.y + ((c.y - a.y) * i) / 12);
  const under = await tur();
  if (slip) await page.mouse.up();
  await page.waitForTimeout(150);
  return under;
};

await page.goto(`${ADRESSE}/?test#vaerksted`);
await page.waitForFunction(() => atomlabTest.vaerksted, null, { timeout: 30000, polling: 100 });
await page.waitForTimeout(500);
// Uran (det længste i infopanelet), bygget med tastaturet som i testen vaerksted
await page.click('#knapRyd');
for (let i = 0; i < 92; i++) await page.keyboard.press('p');
await page.click('#knapStabil');
await page.click('#knapNeutral');
await page.waitForTimeout(8000);
const førSky = await T(() => Boolean(document.querySelector('#infoModel [data-gaa="kvante:toner"]')));
if ((await page.getAttribute('#knapVisning', 'aria-checked')) !== 'true') await page.click('#knapVisning');
await page.waitForTimeout(400);
const værksted = await T(() => { const i = document.getElementById('infopanel'); return { link: document.querySelector('#infoModel [data-gaa="kvante:toner"]')?.textContent ?? '', rul: i.scrollHeight > i.clientHeight + 1 }; });
await page.click('#infoModel [data-gaa="kvante:toner"]');
const åbnet = await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante?.scene?.() === 'toner', null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
// Turen fra et link (som "Din fremgang")
await page.goto(`${ADRESSE}/?test&forloeb=toner#kvante`);
await page.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'toner', null, { timeout: 30000, polling: 100 });
await page.waitForTimeout(1200);
const s1 = await T(() => ({ scene: atomlabTest.kvante.scene(), intro: document.querySelector('#kvante .fl-intro')?.textContent ?? '' }));
tjek('Værkstedets link "Hvorfor har atomet trin? ›" står kun med Elektronsky tændt, infopanelet ruller ikke (uran), linket åbner scenen, og ?forloeb=toner starter turen med introduktionen om guitarstrengen',
  !førSky && /Hvorfor har atomet trin\?/.test(værksted.link) && !værksted.rul && åbnet && s1.scene === 'toner' && s1.intro.startsWith('En tur i 5 trin om, hvad en guitarstreng og et atom har til fælles'),
  JSON.stringify({ førSky, værksted, åbnet, s1 }));

// ---------- Trin 1: knips på strengen ----------
const t1a = await tur();
const p1 = await T(() => atomlabTest.kvante.toner.strengPunkt(0.5));
await page.mouse.click(p1.x, p1.y);
await page.waitForTimeout(300);
const t1b = await T(() => ({ tur: atomlabTest.kvante.toner.tur(), udsving: atomlabTest.kvante.toner.streng().udsving }));
await tilSå();
await page.screenshot({ path: `${UD}/1-knips-så.png` });
tjek('trin 1: kun strengen mellem to stolper (ingen motor, intet atom, ingen trappe, lampen slukket), ringen midt på strengen, og et tryk på strengen giver et knips, der svinger, før Så kommer',
  t1a.ring === 'streng' && !t1a.motor && !t1a.lys && t1a.dele.atom === 0 && t1a.dele.trappe === 0 && t1a.dele.streng === 1 && t1b.tur.knips >= 0 && t1b.udsving > 1,
  JSON.stringify({ t1a, t1b }));

// ---------- Trin 2: knoppen langs skinnen ----------
await næste('toner');
const t2a = await tur();
const mærke2 = await T(() => atomlabTest.kvante.toner.mærker());
const knop = await T(() => atomlabTest.kvante.toner.greb());
const ved = (s) => T((s) => atomlabTest.kvante.toner.skinnePunkt(s / 100), s);
const under2 = await træk(knop, await ved(toneSkyder(1.5))); // mellem to toner: et vink
const t2b = await F();
await træk(await ved(toneSkyder(1.5)), await ved(toneSkyder(2))); // 2 buer
await T(() => atomlabTest.kvante.toner.spol(3));
const t2c = await F();
const mærke2c = await T(() => atomlabTest.kvante.toner.mærker());
const skilt2 = await T(() => document.querySelector('#kvanteVindue .kv-skilt').textContent);
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t2 = await tur();
await page.screenshot({ path: `${UD}/2-toner-så.png` });
tjek('trin 2: motoren og skinnen med "Langsomt" og "Hurtigt", knoppen i ringen og pilen mod enden, et træk mellem to toner giver et vink (kameraet drejer ikke imens), 2 buer findes og får et mærke, skiltet tæller, og "Næste ›" finder resten',
  t2a.ring === 'knop' && t2a.pil === 'skinneSlut' && t2a.motor && t2a.skinne && mærke2.langsomt === 'Langsomt' && mærke2.hurtigt === 'Hurtigt' && mærke2.greb === 'Knoppen'
  && under2.træk && !under2.styring && /Træk videre/.test(t2b.vink) && t2c.tur.fundet.includes(2) && mærke2c.bue2 === '2 buer' && /1 af 3/.test(skilt2) && t2.fundet.length === 3 && t2.ring === null,
  JSON.stringify({ t2a, mærke2: [mærke2.langsomt, mærke2.hurtigt, mærke2.greb], under2: [under2.træk, under2.styring], t2b: t2b.vink, t2c: t2c.tur.fundet, mærke2c: mærke2c.bue2, skilt2, t2: t2.fundet }));

// ---------- Trin 3: elektronen op ad trappen til trin 3 ----------
await næste('trin');
const t3a = await tur();
const mærke3 = await T(() => atomlabTest.kvante.toner.mærker());
const pkt = (n) => T((n) => atomlabTest.kvante.toner.trinPunkt(n), n);
await træk(await pkt(1), await pkt(2)); // kun til trin 2: et vink, og den bliver dér
await page.waitForTimeout(900); // (skyen og markøren er på plads på trin 2)
const t3b = await F();
await træk(await pkt(2), await pkt(3));
await T(() => atomlabTest.kvante.toner.spol(1));
await tilSå();
const t3 = await F();
const mærke3c = await T(() => atomlabTest.kvante.toner.mærker());
await page.screenshot({ path: `${UD}/3-trin-så.png` });
tjek('trin 3: atomet (som et snit med lag), trappen og den lille streng, ringen om elektronen, målet på trin 3 og pilen imellem. Sluppet på trin 2 bliver den dér med et vink (strengen har 2 buer), på trin 3 er trinet gjort, og mærkerne siger "3 buer", "3 lag" og 50-100 mio. gange',
  t3a.ring === 'markør' && t3a.mål === 'mål3' && t3a.pil === 'mål3' && t3a.dele.atom === 1 && t3a.dele.trappe === 1 && t3a.buer === 1 && !t3a.motor && /50-100 mio\. gange større/.test(mærke3.atom)
  && t3b.valg.trin === 2 && t3b.tur.buer === 2 && /Helt op/.test(t3b.vink) && !t3b.tur.nåetTrin && t3.valg.trin === 3 && t3.tur.nåetTrin && t3.tur.venter
  && mærke3c.form === 'Strengen: 3 buer' && mærke3c.lag === 'Skyen: 3 lag' && await T(() => atomlabTest.kvante.toner.snit()),
  JSON.stringify({ t3a, mærke3: mærke3.atom, t3b: [t3b.valg.trin, t3b.tur.buer, t3b.vink], t3: [t3.valg.trin, t3.tur.nåetTrin], mærke3c: [mærke3c.form, mærke3c.lag] }));

// ---------- Trin 4: farverne fra faldene ----------
await næste('farver');
const t4a = await F();
const linje4a = await T(() => atomlabTest.kvante.toner.farvelinje());
const p3 = await pkt(3);
await page.mouse.click(p3.x, p3.y); // et tryk på elektronen: den falder (rødt)
await page.waitForTimeout(300);
const fald4 = await T(() => ({ fald: atomlabTest.kvante.toner.fald(), atom: atomlabTest.kvante.toner.mærker().atom, tur: atomlabTest.kvante.toner.tur() }));
await T(() => atomlabTest.kvante.toner.spol(2.5));
const uv4 = await T(() => ({ tur: atomlabTest.kvante.toner.tur(), linje: atomlabTest.kvante.toner.farvelinje(), trin: atomlabTest.kvante.toner.valg().trin }));
await page.waitForTimeout(300);
await træk(await pkt(1), await pkt(4)); // op på trin 4 og slip: blågrønt
await T(() => atomlabTest.kvante.toner.spol(1.5));
const t4b = await tur();
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t4 = await T(() => ({ tur: atomlabTest.kvante.toner.tur(), linje: atomlabTest.kvante.toner.farvelinje(), skilt: document.querySelector('#kvanteVindue .kv-skilt').textContent }));
await page.screenshot({ path: `${UD}/4-farver-så.png` });
tjek('trin 4: elektronen venter på trin 3 under en tom farvelinje, og strengen er væk. Et tryk giver 3 → 2 med rødt lys (målet flytter til trin 5), faldet til trin 1 står som "ultraviolet, kan ikke ses" uden for linjen, trin 4 giver blågrønt, og "Næste ›" finder den tredje',
  t4a.valg.trin === 3 && t4a.tur.venter && t4a.tur.dele.streng === 0 && linje4a.synlig && !linje4a.linjer.length && !linje4a.uv
  && fald4.fald?.[0] === 3 && fald4.fald?.[1] === 2 && /3 → 2: rødt lys/.test(fald4.atom) && fald4.tur.farver.includes(3) && fald4.tur.mål === 'mål5'
  && uv4.trin === 1 && uv4.tur.uv && uv4.linje.uv && uv4.linje.linjer.join() === '3' && t4b.farver.includes(4)
  && t4.tur.farver.length >= 3 && t4.linje.linjer.length >= 3 && /3 af 3/.test(t4.skilt) && t4.linje.left > 0,
  JSON.stringify({ t4a: [t4a.valg.trin, t4a.tur.venter, t4a.tur.dele], linje4a, fald4: [fald4.fald, fald4.atom, fald4.tur.farver, fald4.tur.mål], uv4: [uv4.trin, uv4.tur.uv, uv4.linje], t4b: t4b.farver, t4 }));

// ---------- Trin 5: skyen klemmes og breder sig ud igen ----------
await næste('bund');
const t5a = await tur();
const g5 = await T(() => atomlabTest.kvante.toner.greb());
const a5 = await T(() => atomlabTest.kvante.toner.atomPunkt());
const r5 = { x: g5.x + g5.r * 0.95, y: g5.y };
const under5 = await træk(r5, { x: a5.x + (r5.x - a5.x) * 0.35, y: a5.y }, false); // ind mod kernen, fingeren er nede
await T(() => atomlabTest.kvante.toner.spol(0.4));
const klemt5 = await tur();
await page.mouse.up();
await T(() => atomlabTest.kvante.toner.spol(2));
await tilSå();
const t5 = await tur();
await page.screenshot({ path: `${UD}/5-bund-så.png` });
tjek('trin 5: kun skyen og kernen (trappen og strengen er væk), ringen om skyen, målet om kernen og pilen imellem. Klemt ryster prikkerne, og sluppet breder skyen sig ud igen, og trinet er gjort',
  t5a.ring === 'sky' && t5a.mål === 'kerne' && t5a.pil === 'kerne' && t5a.dele.trappe === 0 && t5a.dele.streng === 0 && t5a.dele.atom === 1 && under5.træk
  && klemt5.klemtMin <= 0.65 && klemt5.uro > 0.1 && t5.slippet && t5.kVis > 0.97 && t5.uro === 0 && t5.ring === null,
  JSON.stringify({ t5a, under5: under5.træk, klemt5: [klemt5.klemtMin, klemt5.uro, klemt5.kVis], t5: [t5.slippet, t5.kVis, t5.uro] }));

// ---------- "Det så du" og laboratoriet bagefter ----------
await page.click('#kvante .forløb-linje .fl-næste');
await page.waitForTimeout(800);
const slut = await læsSlutKort(page, 'kvante');
await page.click('#kvante .tur-slut .fl-vej >> text=Leg frit med strengen og trappen');
await page.waitForTimeout(1500);
const lab = await T(() => ({ kører: atomlabTest.kvante.forløb.kører(), valg: atomlabTest.kvante.toner.valg(), tur: atomlabTest.kvante.toner.tur(), snit: atomlabTest.kvante.toner.snit(), ture: atomlabTest.kvante.ture(),
  tone: getComputedStyle(document.getElementById('kvtTone')).display !== 'none', linje: atomlabTest.kvante.toner.farvelinje().synlig }));
// I laboratoriet: et knips på strengen og elektronen trukket op til trin 4 (den falder af sig selv, når man slipper)
const lp = await T(() => atomlabTest.kvante.toner.strengPunkt(0.3));
await page.mouse.click(lp.x, lp.y);
await page.waitForTimeout(200);
const labKnips = await T(() => atomlabTest.kvante.toner.streng().udsving);
await træk(await pkt(1), await pkt(4));
const labLøft = await T(() => atomlabTest.kvante.toner.valg().trin);
await T(() => atomlabTest.kvante.toner.spol(2.5));
const labFald = await T(() => atomlabTest.kvante.toner.fald());
await page.click('#kvante .tur-knap');
const turListe = await T(() => [...document.querySelectorAll('.tur-liste button')].map((x) => x.textContent));
await page.keyboard.press('Escape');
tjek('"Det så du" står uden at rulle (Bohr på side 2, tre veje), og bagefter er laboratoriet som efter "Forfra" (lampen, motoren, alle dele, 3D-skyen, ingen farvelinje), et knips og et træk i elektronen virker dér, listen har ✓, og "▶ Tur" har fire ture',
  slut.ok && /Bohr/.test(slut.lille) && slut.veje.length === 3 && lab.kører === null && lab.tur.lys && lab.tur.motor && !lab.tur.skinne && lab.tur.ring === null && lab.valg.trin === 1
  && lab.tur.dele.streng === 1 && lab.tur.dele.trappe === 1 && lab.tur.dele.atom === 1 && !lab.snit && !lab.linje && lab.tone && labKnips > 0.5 && labLøft === 4 && labFald?.[0] === 4
  && lab.ture.find((t) => t.scene === 'toner')?.tekst.startsWith('✓') && turListe.length === 4,
  JSON.stringify({ slut: { ok: slut.ok, lille: slut.lille, veje: slut.veje }, lab, labKnips, labLøft, labFald, turListe }));

// ---------- Telefon på langs og tablet på højkant: ringen og mærkerne i trinene ----------
const pladsFejl = [];
for (const [w, h] of [[892, 412], [768, 1024]]) {
  const sctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const sp = await sctx.newPage();
  sp.on('pageerror', (e) => fejl.push(`pageerror ${w}×${h}: ${e.message}`));
  await sp.goto(`${ADRESSE}/?test&forloeb=toner#kvante`);
  await sp.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'toner', null, { timeout: 30000, polling: 100 });
  for (const id of ['knips', 'toner', 'trin', 'farver', 'bund']) {
    if (id !== 'knips') {
      await sp.evaluate(() => atomlabTest.kvante.forløb.visMigNu());
      await sp.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 30000, polling: 100 });
      await sp.click('#kvante .forløb-linje .fl-næste');
      await sp.waitForFunction((id) => atomlabTest.kvante.forløb.trin() === id, id, { timeout: 20000, polling: 100 });
    }
    await sp.waitForTimeout(2500); // kameraet og skiltet er på plads
    const m = await sp.evaluate(() => {
      const v = document.getElementById('kvanteVindue').getBoundingClientRect();
      const linje = document.querySelector('#kvante .forløb-linje').getBoundingClientRect();
      const kasser = atomlabTest.kvante.toner.mærkeKasser().filter((k) => !k.hvad.startsWith('trin'));
      const over = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
      const g = atomlabTest.kvante.toner.greb();
      const fl = atomlabTest.kvante.toner.farvelinje();
      return {
        inden: kasser.filter((k) => !(k.left >= v.left - 1 && k.right <= v.right + 1 && k.top >= v.top - 1 && k.bottom <= v.bottom + 1)).map((k) => k.hvad),
        hinanden: kasser.filter((a, i) => kasser.some((c, j) => j > i && over(a, c))).map((k) => k.hvad), linje: kasser.filter((k) => over(k, linje)).map((k) => k.hvad),
        ring: g && g.x > v.left && g.x < v.right && g.y > v.top && g.y < v.bottom, greb: kasser.some((k) => k.hvad === 'greb'),
        farvelinje: fl.synlig ? fl.left >= v.left && fl.right <= v.right && !over(fl, linje) : true,
      };
    });
    if (m.inden.length || m.hinanden.length || m.linje.length || !m.ring || !m.greb || !m.farvelinje) pladsFejl.push(`${w}×${h} ${id}: ${JSON.stringify(m)}`);
    await sp.screenshot({ path: `${UD}/${id}-${w}x${h}.png` });
  }
  await sctx.close();
}
tjek('alle fem trin på 892×412 og 768×1024: ringen og dens mærke står i scenen, mærkerne og farvelinjen står inden for scenen og ikke oven i hinanden eller linjen', !pladsFejl.length, pladsFejl.join(' | '));

// ---------- Turen starter selv første gang, man åbner scenen, og Ordbogens link ----------
await T(() => localStorage.clear());
await page.goto(`${ADRESSE}/?test&forloebstart#kvante`);
await page.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'striber', null, { timeout: 30000, polling: 100 });
await page.click('#kvante .fl-spring'); // "Udforsk selv ›" fra bænkens tur
await page.waitForTimeout(1200);
await page.click('#kvante [data-kv-scene="toner"]');
const selv = await page.waitForFunction(() => atomlabTest.kvante.forløb.kører() === 'toner', null, { timeout: 10000, polling: 100 }).then(() => true, () => false);
await page.click('#kvante .fl-spring');
await page.waitForTimeout(1200);
const efterSpring = await tur();
await page.click('#kvante [data-kv-scene="baenk"]');
await page.waitForTimeout(800);
await page.click('#kvante [data-kv-scene="toner"]');
await page.waitForTimeout(1200);
const igen = await T(() => ({ kører: atomlabTest.kvante.forløb.kører(), scene: atomlabTest.kvante.scene() }));
await T(() => { location.hash = '#ordbog'; });
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'ordbog', null, { timeout: 20000, polling: 100 });
const link = await page.$('#ord-energitrin [data-gaa="kvante:toner"]');
if (link) await link.click();
const ordbogTil = link ? await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante.scene() === 'toner', null, { timeout: 20000, polling: 100 }).then(() => true, () => false) : false;
tjek('turen starter selv første gang, man åbner scenen, men ikke efter "Udforsk selv" (ringen er væk, lampen og motoren er tilbage), og Ordbogens link til energitrin åbner scenen',
  selv && efterSpring.ring === null && efterSpring.lys && efterSpring.motor && igen.kører === null && igen.scene === 'toner' && ordbogTil, JSON.stringify({ selv, efterSpring, igen, link: Boolean(link), ordbogTil }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
