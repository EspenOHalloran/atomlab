// Kvantefysik, turen "Gennem bakken" (forløb 3, B2 i docs/plan-kvante-forloeb-2-3.md, 2. december 2026): teksterne og
// tallene i Node (ingen tal uden "i spillet", fælderne, frøet giver nogle få igennem i trin 2, ingen i trin 3 og mindst
// én sammensmeltning i trin 4), linket fra Stjerneovnens kort starter turen, de fire trin med rigtige tryk og træk med
// musen (Skyd holdt nede i linjen, kanten ved den gule ring med et vink før målet, linjen op til 15 mio. °C), mærkerne
// i Solens bakke inden for scenen på telefon og tablet, "Det så du" og laboratoriet bagefter (✓ i listen, standardbakken),
// turen starter selv første gang, man åbner bakken, og Ordbogens link og et skærmskift midt i et træk.
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI, læsSlutKort } from './hjaelp.mjs';
import { BAKKEN } from '../js/data/forloeb/kvante-bakken.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { LINKS } from '../js/data/ordbogliste.js';
import { chance, tilfældig, STANDARD, SOL, solValg, overToppen } from '../js/data/kvante-bakke.js';
const UD = billedmappe('kvante-bakken');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne og tallene (Node) ----------
const tekster = [
  ...BAKKEN.trin.flatMap((t) => [t.spørg, t.gør, t.så, t.mere, ...(t.gæt?.valg ?? []).map((v) => v.svar)]),
  BAKKEN.kernesætning, BAKKEN.opsamling.hvorfor, BAKKEN.opsamling.betydning,
].filter(Boolean);
// ("mio." midt i en sætning tæller ikke, som "ca.")
const sætninger = (t) => sætningerI((t ?? '').replace(/\bmio\./g, 'mio'));
const lange = BAKKEN.trin.flatMap((t) => [t.spørg, t.så, t.gør, ...(t.gæt?.valg ?? []).map((v) => v.svar)]).filter((x) => sætninger(x) > 2);
const langeMere = BAKKEN.trin.map((t) => t.mere).filter((x) => x && sætninger(x) > 3);
// Fælderne (docs/erfaringer/fakta-faelder/tid.md) og elektronen, som man selv finder i laboratoriet
const fælder = ['låner', 'graver', 'for langsom', 'hurtigere end lyset', '1.836', '1.800', 'næsten altid'].filter((o) => tekster.some((t) => t.includes(o)));
// Et tal for chancen står kun med "I spillet" (formlen er enkel, "Ærligt talt" siger det nøjagtige tal)
const talUdenSpil = tekster.filter((t) => /\d+ ud af/.test(t) && !/I spillet/.test(t));
const ordMangler = BAKKEN.trin.flatMap((t) => t.ord).filter((id) => !ORDBOG.some((o) => o.id === id));
tjek('teksterne: 4 trin, gæt kun i trin 2 og 3 (B4), højst to sætninger (mere tre), opsamlingen, ingen fælder eller elektronens tal, tal kun "i spillet", ordene findes',
  BAKKEN.trin.length === 4 && BAKKEN.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'proton,tyk' && !lange.length && !langeMere.length && sætningerI(BAKKEN.opsamling.hvorfor) <= 2 && sætningerI(BAKKEN.opsamling.betydning) <= 3
  && !fælder.length && !talUdenSpil.length && !ordMangler.length && FORLØB.includes(BAKKEN) && BAKKEN.trin.every((t) => t.mereSpørg ? t.mere : true),
  JSON.stringify({ lange, langeMere, fælder, talUdenSpil, ordMangler }));

// Frøet (frø 1 efter hver ændring, som i spillet): trin 2 giver nogle få igennem, trin 3 ingen af de første 400, trin 4
// mindst én sammensmeltning blandt de første 40 ved 15 mio. °C, og i Solens bakke kommer ingen over toppen
const kør = (valg, n) => { const rng = tilfældig(1); const c = chance('proton', valg); let ig = 0; for (let i = 0; i < n; i++) { rng(); rng(); if (rng() < c) ig++; } return ig; };
const frø = { trin2: kør(STANDARD, 100), trin3: kør({ tykkelse: 2, højde: STANDARD.højde }, 400), trin4: kør(solValg(15), 40),
  over: [2, 8, 15].some((T) => overToppen(solValg(T))), varmere: chance('proton', solValg(15)) > chance('proton', solValg(SOL.start)) };
tjek('frøet: nogle få igennem i trin 2 (1-19 af 100), ingen af de første 400 i trin 3, mindst én sammensmeltning af 40 i trin 4, ingen over Solens bakke, og varmere giver flere',
  frø.trin2 >= 1 && frø.trin2 <= 19 && frø.trin3 === 0 && frø.trin4 >= 1 && !frø.over && frø.varmere, JSON.stringify(frø));

// ---------- Linket fra Stjerneovnen: kortet "Er 15 mio. °C så nok?" starter turen (tablet på langs) ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 } });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
const T = (f, x) => page.evaluate(f, x);
const F = () => T(() => ({ trin: atomlabTest.kvante.forløb.trin(), fase: atomlabTest.kvante.forløb.fase(), tur: atomlabTest.kvante.bakke.tur(), tal: atomlabTest.kvante.bakke.tal(), vink: document.querySelector('#kvante .fl-vink')?.textContent ?? '' }));
const tilSå = () => page.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 60000, polling: 100 });
const næste = async (id) => {
  await page.click('#kvante .forløb-linje .fl-næste');
  await page.waitForFunction((id) => atomlabTest.kvante.forløb.trin() === id, id, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(400);
};
// Træk med musen fra grebet (den gule ring) dx, dy px i små skridt
const træk = async (dx, dy) => {
  const g = await T(() => atomlabTest.kvante.bakke.greb());
  await page.mouse.move(g.x, g.y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(g.x + (dx * i) / 8, g.y + (dy * i) / 8);
  const under = await T(() => atomlabTest.kvante.bakke.tur());
  await page.mouse.up();
  return under;
};

await page.goto(`${ADRESSE}/?test#fusion`);
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'fusion', null, { timeout: 30000, polling: 100 });
const kort = { link: HVORFOR.tunnel.link?.tekst, ordbog: LINKS.tunneleffekt };
await T(() => { const d = document.querySelector('#fusion [data-lag="fus-graf"]'); if (d) d.open = true; });
await page.click('#fusion button[data-hvorfor="tunnel"]');
await page.click('text=Prøv tunneleffekten selv ›');
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante?.forløb?.kører() === 'bakken', null, { timeout: 30000, polling: 100 });
await page.waitForTimeout(600);
const s1 = await T(() => ({ scene: atomlabTest.kvante.scene(), status: document.getElementById('kvanteVej').textContent, intro: document.querySelector('#kvante .fl-intro')?.textContent ?? '', ærligt: document.querySelector('#fusion [data-lag="fus-graf"] .ærligt').textContent }));
tjek('linket "Prøv tunneleffekten selv ›" i Stjerneovnens kort starter turen på bakken (med introduktionen), Ordbogen har et link til bakken, og Stjerneovnens "Ærligt talt" siger, at bakken er sat ned',
  kort.link && kort.ordbog?.gaa?.[0] === 'kvante:bakke' && s1.scene === 'bakke' && s1.status === '› Gennem bakken' && s1.intro.startsWith('En tur i 4 trin om, hvordan')
  && /sat langt ned/.test(s1.ærligt) && /igennem med/.test(s1.ærligt), JSON.stringify({ kort, s1 }));

// ---------- Trin 1 og 2: Skyd holdt nede i turens linje ----------
const skyd = await page.$('#kvante .forløb-linje [data-knap="skyd"]');
const kb = await skyd.boundingBox();
await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2);
await page.mouse.down();
// (ventes på den anden kugle og ikke på et ur: på en travl maskine nåede kun én ud på 1,5 s. Kommer den ikke, bliver tjekket rødt)
await page.waitForFunction(() => { const t = atomlabTest.kvante.bakke.tal(); return t.iLuften + t.tilbage >= 2; }, null, { timeout: 30000, polling: 100 }).catch(() => {});
const holdt = await F();
await page.mouse.up();
await page.waitForTimeout(200);
const sluppet = await T(() => ({ holder: atomlabTest.kvante.bakke.holder(), fase: atomlabTest.kvante.forløb.fase() }));
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t1 = await F();
await næste('proton');
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t2 = await F();
await page.screenshot({ path: `${UD}/2-proton-så.png` });
tjek('trin 1 og 2: Skyd i linjen skyder kugler, mens den holdes nede, og stopper, når den slippes; alle 10 kugler kom tilbage, og nogle få af 100 protoner kom igennem',
  holdt.trin === 'kugle' && holdt.tal.iLuften + holdt.tal.tilbage >= 2 && !sluppet.holder && sluppet.fase === 'gør' && t1.tal.tilbage >= 10 && t1.tal.igennem === 0
  && t2.tal.tilbage + t2.tal.igennem >= 100 && t2.tal.igennem >= 1 && t2.tal.igennem <= 19, JSON.stringify({ holdt, sluppet, t1: t1.tal, t2: t2.tal }));

// ---------- Trin 3: træk i bakkens kant ved den gule ring ----------
await næste('tyk');
const t3a = await F();
const kant = await T(() => atomlabTest.kvante.bakke.mærker().kant);
const kort3 = await træk(30, 0); // for kort: et vink
await page.waitForTimeout(200);
const t3b = await F();
const under3 = await træk(400, 0); // helt ud: dobbelt så tyk, og 100 protoner skydes af sig selv
await page.waitForTimeout(200);
const t3c = await F();
await tilSå();
const t3 = await F();
await page.screenshot({ path: `${UD}/3-tyk-så.png` });
tjek('trin 3: ringen og "Bakkens kant" står ved kanten, et for kort træk giver et vink, et træk helt ud gør bakken dobbelt så tyk (kameraet drejer ikke imens), og ingen af de 100 kom igennem',
  t3a.tur.ring === 'kant' && kant === 'Bakkens kant' && kort3.træk && !kort3.styring && t3b.tur.tykkelse > 1 && t3b.tur.tykkelse < 1.8 && /Lidt længere/.test(t3b.vink)
  && under3.træk && t3c.tur.tykkelse === 2 && t3c.tur.ring === null && t3c.tur.styring && t3c.tur.selvMål === 100 && t3.tal.tilbage + t3.tal.igennem >= 100 && t3.tal.igennem === 0,
  JSON.stringify({ t3a: t3a.tur, kant, kort3, t3b: [t3b.tur, t3b.vink], t3c: t3c.tur, t3: t3.tal }));

// ---------- Trin 4: Solens bakke, linjen op til 15 mio. °C og Skyd ----------
await næste('solen');
await page.waitForTimeout(2500); // skiltet glider op
const t4a = await F();
const lav = await træk(0, -15); // for lidt: et vink
await page.waitForTimeout(200);
const t4b = await F();
await træk(0, -500); // helt op: 15 mio. °C
await page.waitForTimeout(200);
const t4c = await F();
const mærker4 = await T(() => atomlabTest.kvante.bakke.mærker());
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t4 = await F();
const så4 = await T(() => document.querySelector('#kvante .forløb-linje').textContent);
await page.screenshot({ path: `${UD}/4-solen-så.png` });
tjek('trin 4: Solens bakke ved 2 mio. °C med ringen på linjen, et for kort træk giver et vink, helt op giver 15 mio. °C, mærkerne siger frastødningen og "Smelter sammen her", og nogle smeltede sammen',
  t4a.tur.sol && t4a.tur.temp === SOL.start && t4a.tur.ring === 'linje' && t4b.tur.temp < 13 && /Højere op/.test(t4b.vink) && t4c.tur.temp === 15
  && /flere hundrede gange/.test(mærker4.bakke) && mærker4.igennem === 'Smelter sammen her' && /15 mio\. °C/.test(mærker4.linje)
  && t4.tal.igennem >= 1 && /Ingen kom over/.test(så4), JSON.stringify({ t4a: t4a.tur, t4b: [t4b.tur, t4b.vink], t4c: t4c.tur, mærker4, t4: t4.tal }));

// ---------- "Det så du" og laboratoriet bagefter ----------
await page.click('#kvante .forløb-linje .fl-næste');
await page.waitForTimeout(800);
const slut = await læsSlutKort(page, 'kvante');
await page.click('#kvante .tur-slut .fl-vej >> text=Leg frit med bakken');
await page.waitForTimeout(1500);
const lab = await T(() => ({ kører: atomlabTest.kvante.forløb.kører(), valg: atomlabTest.kvante.bakke.valg(), ture: atomlabTest.kvante.ture(), ring: atomlabTest.kvante.bakke.tur().ring,
  skyd: getComputedStyle(document.getElementById('kvbSkyd')).display !== 'none' }));
await page.click('#kvante .tur-knap');
const turListe = await T(() => [...document.querySelectorAll('.tur-liste button')].map((x) => x.textContent));
await page.keyboard.press('Escape');
tjek('"Det så du" står i scenen uden at rulle (Eddington på side 2), og bagefter er laboratoriet standardbakken med protoner, listen har ✓, og "▶ Tur" har alle fem ture (bænken, tonerne, bakken, kuglen og låsen)',
  slut.ok && /Eddington/.test(slut.lille) && slut.veje.length === 3 && lab.kører === null && lab.valg.slags === 'proton' && !lab.valg.sol && lab.valg.tykkelse === STANDARD.tykkelse
  && lab.valg.energi === 0.85 && lab.ring === null && lab.skyd && lab.ture.find((t) => t.scene === 'bakke')?.tekst.startsWith('✓') && turListe.length === 5,
  JSON.stringify({ slut: { ok: slut.ok, lille: slut.lille, veje: slut.veje }, lab, turListe }));

// ---------- Telefon på langs og tablet på højkant: Solens bakke og mærkerne ----------
const pladsFejl = [];
for (const [w, h] of [[892, 412], [768, 1024]]) {
  const sctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const sp = await sctx.newPage();
  sp.on('pageerror', (e) => fejl.push(`pageerror ${w}×${h}: ${e.message}`));
  await sp.goto(`${ADRESSE}/?test&forloeb=bakken#kvante`);
  await sp.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'bakken', null, { timeout: 30000, polling: 100 });
  for (let i = 0; i < 3; i++) {
    await sp.evaluate(() => atomlabTest.kvante.forløb.visMigNu());
    await sp.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 60000, polling: 100 });
    await sp.click('#kvante .forløb-linje .fl-næste');
  }
  await sp.waitForFunction(() => atomlabTest.kvante.forløb.trin() === 'solen', null, { timeout: 20000, polling: 100 });
  await sp.waitForTimeout(2500);
  const m = await sp.evaluate(() => {
    const v = document.getElementById('kvanteVindue').getBoundingClientRect();
    const linje = document.querySelector('#kvante .forløb-linje').getBoundingClientRect();
    const s = document.querySelector('#kvanteVindue .kv-skilt').getBoundingClientRect();
    const kasser = atomlabTest.kvante.bakke.mærkeKasser();
    const over = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
    return {
      inden: kasser.every((k) => k.left >= v.left - 1 && k.right <= v.right + 1 && k.top >= v.top - 1 && k.bottom <= v.bottom + 1),
      hinanden: kasser.some((a, i) => kasser.some((c, j) => j > i && over(a, c))), linje: kasser.some((k) => over(k, linje)), skilt: kasser.some((k) => over(k, s)),
      ring: atomlabTest.kvante.bakke.greb(), antal: kasser.length,
    };
  });
  const ringInde = m.ring && m.ring.x > 0 && m.ring.x < w && m.ring.y > 0 && m.ring.y < h;
  if (!m.inden || m.hinanden || m.linje || m.skilt || !ringInde || m.antal < 5) pladsFejl.push(`${w}×${h}: ${JSON.stringify(m)}`);
  await sp.screenshot({ path: `${UD}/4-solen-${w}x${h}.png` });
  await sctx.close();
}
tjek('Solens bakke på 892×412 og 768×1024: mærkerne står inden for scenen og ikke oven i hinanden, linjen eller skiltet, og ringen kan ses', !pladsFejl.length, pladsFejl.join(' | '));

// ---------- Turen starter selv første gang, man åbner bakken, og Ordbogens link og et skærmskift midt i et træk ----------
await T(() => localStorage.clear());
await page.goto(`${ADRESSE}/?test&forloebstart#kvante`);
await page.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'striber', null, { timeout: 30000, polling: 100 });
await page.click('#kvante .fl-spring'); // "Udforsk selv ›" fra bænkens tur
await page.waitForTimeout(1200);
await page.click('#kvante [data-kv-scene="bakke"]');
const selv = await page.waitForFunction(() => atomlabTest.kvante.forløb.kører() === 'bakken', null, { timeout: 10000, polling: 100 }).then(() => true, () => false);
await page.click('#kvante .fl-spring');
await page.waitForTimeout(1200);
await page.click('#kvante [data-kv-scene="baenk"]');
await page.waitForTimeout(800);
await page.click('#kvante [data-kv-scene="bakke"]');
await page.waitForTimeout(1200);
const igen = await T(() => ({ kører: atomlabTest.kvante.forløb.kører(), scene: atomlabTest.kvante.scene() }));
// Et træk i kanten i laboratoriet, og så et skærmskift, før fingeren slipper: Kameraet kan drejes igen bagefter
const g = await T(() => atomlabTest.kvante.bakke.greb());
await page.mouse.move(g.x, g.y);
await page.mouse.down();
await page.mouse.move(g.x + 25, g.y);
const lab2 = await T(() => atomlabTest.kvante.bakke.tur());
await T(() => { location.hash = '#ordbog'; });
await page.mouse.up();
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'ordbog', null, { timeout: 20000, polling: 100 });
const efterSkift = await T(() => import('./js/scene3d.js').then((m) => m.verden.styring.enabled));
const link = await page.$('#ord-tunneleffekt [data-gaa="kvante:bakke"]');
if (link) await link.click();
const ordbogTil = link ? await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante.scene() === 'bakke', null, { timeout: 20000, polling: 100 }).then(() => true, () => false) : false;
tjek('turen starter selv første gang, man åbner bakken, men ikke efter "Udforsk selv"; kanten kan trækkes i laboratoriet, et skærmskift midt i trækket giver kameraet fri, og Ordbogens link åbner bakken',
  selv && igen.kører === null && igen.scene === 'bakke' && lab2.træk && lab2.tykkelse > 1 && efterSkift && ordbogTil, JSON.stringify({ selv, igen, lab2, efterSkift, link: Boolean(link), ordbogTil }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
