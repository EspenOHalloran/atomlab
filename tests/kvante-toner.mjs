// Kvantefysik, turen "Atomets toner" (forløb 2, T3 i docs/plan-kvante-forloeb-2-3.md, 4. december 2026): teksterne i Node
// (højst to sætninger, fælderne, ordet energitrin og dets link), linket fra Værkstedets "Elektronsky" starter turen (og
// infopanelet får ingen scrollbar), de fire trin med rigtige træk og tryk med musen (tonen ved motoren, farven ved lampen
// med et vink før ultraviolet, et tryk på atomet, mens elektronen venter på trin 3, og skyen ned i bunden af dalen),
// "Det så du" og laboratoriet bagefter (✓ i listen, tre ture i "↻ Tur"), mærkerne og ringen inden for scenen på telefon og
// tablet, og turen starter selv første gang, man åbner scenen, men ikke efter "Udforsk selv", og Ordbogens link.
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI, læsSlutKort } from './hjaelp.mjs';
import { TONER } from '../js/data/forloeb/kvante-toner.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { LINKS } from '../js/data/ordbogliste.js';
import { toneSkyder, lysSkyder, skySkyder, springNm, TONE, LYS } from '../js/data/kvante-toner.js';
const UD = billedmappe('kvante-toner');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const gætSvar = TONER.trin.flatMap((t) => (t.gæt?.valg ?? []).map((v) => v.svar));
const tekster = [...TONER.trin.flatMap((t) => [t.spørg, t.gør, t.så, t.mere]), ...gætSvar, TONER.kernesætning, TONER.opsamling.hvorfor, TONER.opsamling.betydning].filter(Boolean);
const lange = TONER.trin.flatMap((t) => [t.så, t.gør, ...(t.gæt?.valg ?? []).map((v) => v.svar)]).filter((x) => sætningerI(x) > 2);
const langeMere = TONER.trin.flatMap((t) => [t.spørg, t.mere]).filter((x) => x && sætningerI(x) > 3);
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): "skaller" om natrium, "de mest præcise ure", "kredser" (kun i gættet om
// Månen), og at lys løfter elektronen fra det nederste trin uden at sige ultraviolet
const fælder = ['skal', 'mest præcise', 'mest nøjagtige', 'kredser', 'eV'].filter((o) => tekster.some((t) => t.includes(o)));
const ordMangler = TONER.trin.flatMap((t) => t.ord).filter((id) => !ORDBOG.some((o) => o.id === id));
const ord = ORDBOG.find((o) => o.id === 'energitrin');
tjek('teksterne: 4 trin, Så højst to sætninger (spørg og mere tre), opsamlingen med cæsium og sekundet, trin 2 siger ultraviolet, ingen fælder, ordene findes, og energitrin står i Ordbogen med "energiniveau" og et link til scenen',
  TONER.trin.length === 4 && !lange.length && !langeMere.length && sætningerI(TONER.opsamling.hvorfor) <= 2 && sætningerI(TONER.opsamling.betydning) <= 3
  && /Sekundet er bestemt af et spring mellem to trin/.test(TONER.opsamling.betydning) && /ultraviolet/.test(TONER.trin[1].så) && !fælder.length && !ordMangler.length
  && FORLØB.includes(TONER) && TONER.trin.every((t) => (t.mereSpørg ? t.mere : true)) && Boolean(ord) && /energiniveau/.test(ord.tekst) && LINKS.energitrin?.gaa?.[0] === 'kvante:toner',
  JSON.stringify({ lange, langeMere, fælder, ordMangler }));

// ---------- Linket fra Værkstedets "Elektronsky" (tablet på langs) ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 } });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
const T = (f, x) => page.evaluate(f, x);
const F = () => T(() => ({ trin: atomlabTest.kvante.forløb.trin(), fase: atomlabTest.kvante.forløb.fase(), tur: atomlabTest.kvante.toner.tur(), valg: atomlabTest.kvante.toner.valg(), vink: document.querySelector('#kvante .fl-vink')?.textContent ?? '' }));
const tilSå = () => page.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 30000, polling: 100 });
const næste = async (id) => {
  await page.click('#kvante .forløb-linje .fl-næste');
  await page.waitForFunction((id) => atomlabTest.kvante.forløb.trin() === id, id, { timeout: 20000, polling: 100 });
  await page.waitForTimeout(600);
};
// Træk med musen fra den gule ring dx px til siden i små skridt
const træk = async (dx) => {
  const g = await T(() => atomlabTest.kvante.toner.greb());
  await page.mouse.move(g.x, g.y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(g.x + (dx * i) / 10, g.y);
  const under = await T(() => atomlabTest.kvante.toner.tur());
  await page.mouse.up();
  await page.waitForTimeout(150);
  return under;
};
const bredde = () => T(() => document.getElementById('kvanteVindue').getBoundingClientRect().width);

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
const værksted = await T(() => { const i = document.getElementById('infopanel'); return { navn: document.getElementById('infoNavn')?.textContent, link: document.querySelector('#infoModel [data-gaa="kvante:toner"]')?.textContent ?? '', rul: i.scrollHeight > i.clientHeight + 1 }; });
await page.click('#infoModel [data-gaa="kvante:toner"]');
// (I testene starter en tur kun af sig selv med ?forloebstart: Det tjekkes nederst. Her åbner linket scenen.)
const åbnet = await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante?.scene?.() === 'toner', null, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const status = åbnet ? await T(() => document.querySelector('#kvante .system-status').textContent) : '';
// Turen fra et link (som "Din fremgang")
await page.goto(`${ADRESSE}/?test&forloeb=toner#kvante`);
await page.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'toner', null, { timeout: 30000, polling: 100 });
await page.waitForTimeout(800);
const s1 = await T(() => ({ scene: atomlabTest.kvante.scene(), intro: document.querySelector('#kvante .fl-intro')?.textContent ?? '' }));
tjek('Værkstedets link "Hvorfor har atomet trin? ›" står kun med Elektronsky tændt, infopanelet ruller ikke (uran), linket åbner strengen og trappen, og ?forloeb=toner starter turen med introduktionen',
  !førSky && /Hvorfor har atomet trin\?/.test(værksted.link) && !værksted.rul && åbnet && status === 'Atomer: Atomets toner' && s1.scene === 'toner' && s1.intro.startsWith('En tur i 4 trin om, hvorfor atomet har trin'),
  JSON.stringify({ førSky, værksted, åbnet, status, s1 }));

// ---------- Trin 1: træk i tonen ved den gule ring ----------
const t1a = await F();
const mærke1 = await T(() => atomlabTest.kvante.toner.mærker());
const W = await bredde();
const kort1 = await træk(((toneSkyder(1.75) - toneSkyder(TONE.start)) / 100) * 0.55 * W); // mellem to toner: et vink
const t1b = await F();
await træk(((toneSkyder(2) - toneSkyder(1.75)) / 100) * 0.55 * W); // 2 buer
await T(() => atomlabTest.kvante.toner.spol(3));
const t1c = await F();
const skilt1 = await T(() => document.querySelector('#kvanteVindue .kv-skilt').textContent);
await T(() => atomlabTest.kvante.forløb.visMigNu());
await tilSå();
const t1 = await F();
await page.screenshot({ path: `${UD}/1-streng-så.png` });
tjek('trin 1: lampen er slukket, ringen og "Tonen" står ved motoren, et træk mellem to toner giver et vink (kameraet drejer ikke imens), 2 buer bliver fundet, skiltet tæller, og "Næste ›" finder resten',
  t1a.tur.ring === 'tone' && !t1a.tur.lys && mærke1.greb === 'Tonen' && kort1.træk && !kort1.styring && /Træk videre/.test(t1b.vink) && t1c.tur.fundet.includes(2) && t1c.tur.styring
  && /1 af 3/.test(skilt1) && t1.tur.fundet.length === 3 && t1.tur.ring === null, JSON.stringify({ t1a: t1a.tur, mærke1, kort1, t1b: t1b.vink, t1c: t1c.tur, skilt1, t1: t1.tur }));

// ---------- Trin 2: træk i farven ved den gule ring, ud i ultraviolet ----------
await næste('loeft');
const t2a = await F();
const W2 = await bredde();
await træk(((lysSkyder(420) - lysSkyder(LYS.start)) / 1000) * 0.6 * W2); // stadig synligt: et vink
const t2b = await F();
await træk(((lysSkyder(springNm(1, 2)) - lysSkyder(420)) / 1000) * 0.6 * W2); // 121,6 nm
await T(() => atomlabTest.kvante.toner.spol(1));
await tilSå();
const t2 = await F();
const lampe2 = await T(() => atomlabTest.kvante.toner.mærker().lampe);
await page.screenshot({ path: `${UD}/2-loeft-så.png` });
tjek('trin 2: lampen er tændt med grønt lys og ringen ved lampen, violet giver vinket "forbi violet", og ultraviolet 121,6 nm løfter elektronen (mærket siger "kan ikke ses")',
  t2a.tur.ring === 'farve' && t2a.tur.lys && t2a.valg.trin === 1 && /forbi violet/.test(t2b.vink) && Math.abs(t2.valg.nm - 121.6) < 0.2 && t2.tur.løftetUv && /kan ikke ses/.test(lampe2),
  JSON.stringify({ t2a: t2a.tur, t2b: [t2b.valg.nm, t2b.vink], t2: [t2.valg, t2.tur], lampe2 }));

// ---------- Trin 3: elektronen venter på trin 3, til man trykker på atomet ----------
await næste('fald');
await T(() => atomlabTest.kvante.toner.spol(4));
const t3a = await F();
const stråle3 = await T(() => atomlabTest.kvante.toner.stråle());
const a = await T(() => atomlabTest.kvante.toner.atomPunkt());
await page.mouse.click(a.x, a.y);
await page.waitForTimeout(300);
const fald3 = await T(() => ({ fald: atomlabTest.kvante.toner.fald(), atom: atomlabTest.kvante.toner.mærker().atom }));
await tilSå();
const t3 = await F();
const så3 = await T(() => ({ trin: atomlabTest.kvante.toner.valg().trin, atom: atomlabTest.kvante.toner.mærker().atom }));
await page.screenshot({ path: `${UD}/3-fald-så.png` });
tjek('trin 3: elektronen står stille på trin 3 med lampen slukket og ringen om atomet, et tryk på atomet giver 3 → 2 med rødt lys, og det røde mærke står endnu, når Så kommer',
  t3a.valg.trin === 3 && t3a.tur.venter && t3a.tur.ring === 'atom' && !t3a.tur.lys && !stråle3.plet && fald3.fald?.[0] === 3 && fald3.fald?.[1] === 2 && Math.abs(fald3.fald[2] - 656.3) < 0.5
  && /3 → 2: rødt lys/.test(fald3.atom) && t3.tur.faldet && så3.trin === 2 && /rødt/.test(så3.atom), JSON.stringify({ t3a: [t3a.valg.trin, t3a.tur], stråle3, fald3, så3 }));

// ---------- Trin 4: træk i skyen ned i bunden af dalen ----------
await næste('bund');
await page.waitForTimeout(800);
const t4a = await F();
const dal4 = await T(() => atomlabTest.kvante.toner.dal());
const W4 = await bredde();
await træk(((skySkyder(1) - skySkyder(0.45)) / 100) * 0.5 * W4);
await T(() => atomlabTest.kvante.toner.spol(0.5));
await tilSå();
const t4 = await F();
await page.screenshot({ path: `${UD}/4-bund-så.png` });
tjek('trin 4: skyen starter klemt med måleren fremme og ringen og "Skyen" ved skyen, og et træk til bunden af dalen klarer trinet',
  t4a.tur.ring === 'sky' && Math.abs(t4a.valg.k - 0.45) < 0.01 && dal4.dal && dal4.måler && t4.valg.k === 1 && t4.tur.skyRørt && t4.tur.ring === null, JSON.stringify({ t4a: [t4a.valg.k, t4a.tur], dal4: dal4.dal, t4: [t4.valg.k, t4.tur] }));

// ---------- "Det så du" og laboratoriet bagefter ----------
await page.click('#kvante .forløb-linje .fl-næste');
await page.waitForTimeout(800);
const slut = await læsSlutKort(page, 'kvante');
await page.click('#kvante .tur-slut .fl-vej >> text=Leg frit med strengen og trappen');
await page.waitForTimeout(1500);
const lab = await T(() => ({ kører: atomlabTest.kvante.forløb.kører(), valg: atomlabTest.kvante.toner.valg(), tur: atomlabTest.kvante.toner.tur(), dal: atomlabTest.kvante.toner.dal().dal, ture: atomlabTest.kvante.ture(),
  tone: getComputedStyle(document.getElementById('kvtTone')).display !== 'none' }));
await page.click('#kvante .tur-knap');
const turListe = await T(() => [...document.querySelectorAll('.tur-liste button')].map((x) => x.textContent));
await page.keyboard.press('Escape');
tjek('"Det så du" står i scenen uden at rulle (Bohr på side 2, tre veje), og bagefter er laboratoriet som efter "Forfra" (lampen tændt, trin 1, ingen ring), listen har ✓, og "↻ Tur" har tre ture',
  slut.ok && /Bohr/.test(slut.lille) && slut.veje.length === 3 && lab.kører === null && lab.tur.lys && lab.tur.ring === null && lab.valg.trin === 1 && !lab.dal && lab.tone
  && lab.ture.find((t) => t.scene === 'toner')?.tekst.startsWith('✓') && turListe.length === 3,
  JSON.stringify({ slut: { ok: slut.ok, lille: slut.lille, veje: slut.veje }, lab, turListe }));

// ---------- Telefon på langs og tablet på højkant: ringen og mærkerne i trin 1 og 4 ----------
const pladsFejl = [];
for (const [w, h] of [[892, 412], [768, 1024]]) {
  const sctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const sp = await sctx.newPage();
  sp.on('pageerror', (e) => fejl.push(`pageerror ${w}×${h}: ${e.message}`));
  await sp.goto(`${ADRESSE}/?test&forloeb=toner#kvante`);
  await sp.waitForFunction(() => atomlabTest.kvante?.forløb?.kører() === 'toner', null, { timeout: 30000, polling: 100 });
  for (const id of ['streng', 'bund']) {
    if (id === 'bund') {
      for (let i = 0; i < 3; i++) {
        await sp.evaluate(() => atomlabTest.kvante.forløb.visMigNu());
        await sp.waitForFunction(() => atomlabTest.kvante.forløb.fase() === 'så', null, { timeout: 30000, polling: 100 });
        await sp.click('#kvante .forløb-linje .fl-næste');
      }
      await sp.waitForFunction(() => atomlabTest.kvante.forløb.trin() === 'bund', null, { timeout: 20000, polling: 100 });
    }
    await sp.waitForTimeout(2500); // kameraet og skiltet er på plads
    const m = await sp.evaluate(() => {
      const v = document.getElementById('kvanteVindue').getBoundingClientRect();
      const linje = document.querySelector('#kvante .forløb-linje').getBoundingClientRect();
      const kasser = atomlabTest.kvante.toner.mærkeKasser().filter((k) => !k.hvad.startsWith('trin'));
      const over = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
      const g = atomlabTest.kvante.toner.greb();
      return {
        inden: kasser.every((k) => k.left >= v.left - 1 && k.right <= v.right + 1 && k.top >= v.top - 1 && k.bottom <= v.bottom + 1),
        hinanden: kasser.filter((a, i) => kasser.some((c, j) => j > i && over(a, c))).map((k) => k.hvad), linje: kasser.some((k) => over(k, linje)),
        ring: g && g.x > v.left && g.x < v.right && g.y > v.top && g.y < v.bottom, greb: kasser.some((k) => k.hvad === 'greb'),
      };
    });
    if (!m.inden || m.hinanden.length || m.linje || !m.ring || !m.greb) pladsFejl.push(`${w}×${h} ${id}: ${JSON.stringify(m)}`);
    await sp.screenshot({ path: `${UD}/${id}-${w}x${h}.png` });
  }
  await sctx.close();
}
tjek('trin 1 og 4 på 892×412 og 768×1024: ringen og dens mærke står i scenen, og mærkerne står inden for scenen og ikke oven i hinanden eller linjen', !pladsFejl.length, pladsFejl.join(' | '));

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
const efterSpring = await T(() => ({ ring: atomlabTest.kvante.toner.tur().ring, lys: atomlabTest.kvante.toner.tur().lys }));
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
tjek('turen starter selv første gang, man åbner scenen, men ikke efter "Udforsk selv" (ringen er væk og lampen tændt), og Ordbogens link til energitrin åbner scenen',
  selv && efterSpring.ring === null && efterSpring.lys && igen.kører === null && igen.scene === 'toner' && ordbogTil, JSON.stringify({ selv, efterSpring, igen, link: Boolean(link), ordbogTil }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
