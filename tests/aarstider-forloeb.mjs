// Turen "Sommer til jul" i Årstiderne (js/kosmos/aarstider-forloeb.js): teksterne, starten første gang, gættet, der ikke
// afsløres, hvert trins handling med skyderen og med "Næste ›", datoen, der er let at ramme, og legetøjet bagefter.
// Trinenes antal og rækkefølge læses fra data, så et nyt trin ikke vælter testen.
import { chromium, ADRESSE, ARGS, billedmappe, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { ÅRSTIDER } from '../js/data/forloeb/aarstider.js';
import { dagIÅret, dagslængde } from '../js/data/solbane.js';
const UD = billedmappe('aarstider-forloeb');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne ----------
const gæt = ÅRSTIDER.trin.filter((t) => t.gæt);
tjek('ét gæt med præcis ét rigtigt svar', gæt.length === 1 && gæt[0].gæt.valg.filter((v) => /^(Ja|Rigtigt)/.test(v.svar)).length === 1 && gæt[0].gæt.valg.every((v) => v.svar));
tjek('højst seks trin, korte tekster, og intet trin siger, hvor mange der er', ÅRSTIDER.trin.length <= 6 && ÅRSTIDER.trin.every((t) => t.så.split(' ').length <= 22 && sætningerI(t.mere) <= 3)
  && !/\b(fem|sidste) trin\b/i.test(JSON.stringify(ÅRSTIDER)));
const forskel = (m, d) => Math.abs(dagslængde(55.68, dagIÅret(m, d)) - dagslængde(-33.87, dagIÅret(m, d))) * 60;
tjek('trin "lige": dagene i Danmark og Australien er næsten lige lange ved jævndøgn', forskel(3, 20) < 10 && forskel(9, 23) < 10, [forskel(3, 20), forskel(9, 23)]);

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, a) => page.evaluate(f, a);
const åbn = async (adresse) => {
  await page.goto('about:blank');
  await page.goto(`${ADRESSE}/${adresse}`);
  await page.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 20000 });
};
const tur = (navn) => T((navn) => atomlabTest.solsystem.fænomen().tur[navn](), navn);
const F = (navn) => T((navn) => atomlabTest.solsystem.fænomen()[navn](), navn);
const spol = (s) => T((s) => atomlabTest.solsystem.spol(s), s);
// Venter, til kameraet er tegnet efter en spoling. Ellers regnes pladsen på skærmen med det forrige billedes kamera, og et
// tryk rammer ved siden af, når maskinen er presset (genskabt 24. december 2026)
const tegnet = () => T(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(() => f()))));
// Trækker i datoen, som en finger gør: et skridt ad gangen, og så står den stille
const træk = (fra, til) => T(([fra, til]) => {
  const i = document.querySelector('#solsystemToplag input[type=range]');
  for (let n = 0; n <= 20; n++) { i.value = Math.round(fra + ((til - fra) * n) / 20); i.dispatchEvent(new Event('input')); atomlabTest.solsystem.spol(0.1); }
  atomlabTest.solsystem.spol(1.5);
}, [fra, til]);
// Spoler, til Så er kommet (klodsen ser efter i rigtig tid)
const tilSå = async (højst = 30) => {
  for (let i = 0; i < højst; i++) { if ((await tur('fase')) === 'så') return true; await spol(0.5); await page.waitForTimeout(120); }
  return false;
};
const næste = () => page.click('#solsystem .fl-næste');
const skilte = async () => (await F('skilte')).flat().join(' ');
const vink = () => T(() => document.querySelector('#solsystem .fl-vink')?.textContent ?? '');

await åbn('?test&forloeb=aarstider#solsystem');
await page.waitForFunction(() => document.querySelector('#solsystem .forløb-linje'), null, { timeout: 20000 });
await spol(1);
tjek('turen starter ved trin 1 med gættet', (await tur('trin')) === ÅRSTIDER.trin[0].id && (await tur('fase')) === 'gæt');
tjek('gættet: afstanden står ingen steder, og kortet viser kun datoen', !/mio/.test(await skilte()) && (await F('afstand')) === null
  && !/mio/.test(await T(() => document.querySelector('#solsystem .vindue').innerText)) && (await tur('vist')) === 'dato'
  && await T(() => [...document.querySelectorAll('#solsystemToplag .ak-sted')].every((e) => !e.offsetHeight)), await skilte());
const dagFør = await F('dag');
await spol(2);
tjek('gættet: scenen står stille', (await F('dag')) === dagFør);
await page.screenshot({ path: `${UD}/1-gaet.png` });

// Trin for trin: først med skyderen
const PRØV = {
  afstand: async () => {
    await page.click('#solsystem .fl-gæt >> nth=0');
    await spol(0.2);
    tjek('afstand: efter gættet viser målebåndet afstanden, men skiltene ikke endnu', /mio\. km/.test(await F('afstand')) && !/mio/.test(await skilte()), await F('afstand'));
    await page.click('#solsystem .forløb-linje button:has-text("Kør Jorden rundt")');
    const så = await tilSå();
    const s = await skilte();
    tjek('afstand: Jorden ender 3. januar, 147 mio. km fra Solen, og begge skilte har tallet', så && Math.round(await F('dag')) === 3 && (await F('afstand')) === '147 mio. km' && s.includes('152 mio. km') && s.includes('147 mio. km'), [så, await F('dag'), s].join('|'));
    tjek('afstand: det forkerte gæt får sit svar', (await T(() => document.querySelector('#solsystem .fl-svar')?.textContent)) === ÅRSTIDER.trin[0].gæt.valg[0].svar);
  },
  akse: async () => {
    await træk(1, 200);
    tjek('akse: et halvt år er ikke nok', !(await tilSå(5)));
    await træk(200, 362);
    tjek('akse: hele året tæller, og en pil står, hvor Jorden har været', (await tilSå()) && (await F('pile')) === 8, await F('pile'));
  },
  sommer: async () => {
    await træk(79, 200);
    tjek('sommer: går man forbi, kommer et vink', (await vink()) === ÅRSTIDER.vink.forbi('21. juni') && (await tur('fase')) === 'gør', await vink());
    await træk(200, 166);
    tjek('sommer: 15. juni er tæt nok på, og Jorden glider selv til 21. juni', (await tilSå()) && (await F('dag')) === 172 && (await tur('skyder')) === 172, await F('dag'));
    tjek('sommer: lyset bliver stående på Danmark, mens man læser', (await T(() => { atomlabTest.solsystem.spol(12); return atomlabTest.solsystem.fænomen().bundt(); })).lys === 1);
  },
  vinter: async () => {
    const juni = await F('bundt');
    await træk(172, 260);
    const undervejs = await F('bundt');
    await træk(260, 350);
    const så = await tilSå();
    const dec = await F('bundt');
    tjek(`vinter: pletten vokser, mens man trækker, til 4½ gange (${(dec.vist / juni.vist).toFixed(2)})`, så && undervejs.vist > juni.vist * 1.2 && Math.abs(dec.vist / juni.vist - 4.5) < 0.1 && dec.lys === 1, JSON.stringify([juni.vist, undervejs.vist, dec.vist]));
    await page.screenshot({ path: `${UD}/2-vinter.png` });
  },
  lige: async () => {
    tjek('lige: kortet viser begge lande', await T(() => [...document.querySelectorAll('#solsystemToplag .ak-sted')].every((e) => e.offsetHeight > 0)));
    await træk(355, 172);
    tjek('lige: 21. juni tæller ikke, men giver et vink', (await vink()) === ÅRSTIDER.vink.dk && !(await tilSå(5)), await vink());
    await træk(172, 262);
    tjek('lige: 23. september tæller', (await tilSå()) && (await F('dag')) === 266, await F('dag'));
  },
  danmark: async () => {
    const landet = () => page.waitForFunction(() => { atomlabTest.solsystem.spol(0.1); const h = atomlabTest.solsystem.fænomen().haven(); return h.inde && !h.fase; }, null, { timeout: 30000, polling: 60 });
    // "‹" midt i dykket: tilbage til kloden, og man kan komme ned igen
    await spol(0.2);
    await page.click('#solsystem .forløb-linje [data-nav="tilbage"]');
    await spol(1);
    const oppe = await F('haven');
    tjek('danmark: "‹" midt i dykket giver kloden igen', (await tur('trin')) === 'lige' && !oppe.inde && !oppe.fase, JSON.stringify([oppe.inde, oppe.fase]));
    await næste(); await tilSå(); await næste();
    await landet();
    await spol(2);
    const juni = await F('haven');
    tjek('danmark: man står i haven den 21. juni, og skyggen er 1,0 m', (await F('dag')) === 172 && juni.skilte.skygge === 'skyggen: 1,0 m' && juni.uniforms.uLoev === 1 && !juni.biler, JSON.stringify(juni.skilte));
    await træk(172, 270);
    tjek('danmark: september er ikke nok', !(await tilSå(4)));
    await træk(270, 364);
    const så = await tilSå();
    await spol(2); await tegnet();
    const dec = await F('haven');
    tjek('danmark: helt ude i enden af skyderen tæller som 21. december: 8,3 m skygge, bare grene, rim og de to biler', så && (await F('dag')) === 355 && dec.skilte.skygge === 'skyggen: 8,3 m' && dec.uniforms.uLoev === 0 && dec.uniforms.uRim === 1 && dec.biler === 1, JSON.stringify([så, dec.skilte, dec.uniforms, dec.biler]));
    tjek('danmark: skiltene står inden for skærmen', Object.values(dec.kanter).every(([a, b]) => a >= 0 && b <= 1280), JSON.stringify(dec.kanter));
    const knap = '#solsystem .forløb-linje [data-knap="barn"]';
    await page.click(knap); await spol(2); await tegnet();
    const nær = await F('haven'), navn = await page.textContent(knap);
    await page.mouse.click(nær.barn[0], (nær.barn[1] + nær.barn[3]) / 2); await spol(2);
    const ude = await F('haven'), navnUde = await page.textContent(knap);
    tjek('danmark: knappen går tæt på barnet, og et tryk på barnet går ud igen', nær.nær && navn === 'Hele haven' && !ude.nær && navnUde === 'Tæt på barnet', JSON.stringify({ nær: nær.nær, navn, barn: nær.barn, udeNær: ude.nær, navnUde }));
    await page.screenshot({ path: `${UD}/3-danmark.png` });
  },
};
for (const [i, t] of ÅRSTIDER.trin.entries()) {
  if (i) await næste();
  tjek(`trin ${i + 1} er "${t.id}"`, (await tur('trin')) === t.id && (await tur('fase')) !== 'så');
  await PRØV[t.id]?.();
  if ((await tur('fase')) !== 'så') { await næste(); await tilSå(); }
}
await næste();
await page.waitForFunction(() => document.querySelector('.færdig-kort .fk-næste'), null, { timeout: 5000 });
const kort = await læsSlutKort(page, 'solsystem');
tjek('opsamlingen: kernesætningen og hvad det betød, uden at rulle', kort.ok && kort.side1.tekst.includes(ÅRSTIDER.kernesætning) && kort.side2.tekst.includes(ÅRSTIDER.opsamling.betydning), JSON.stringify(kort).slice(0, 400));
await page.click('.færdig-kort .fl-vej.primær');
await page.waitForFunction(() => !document.querySelector('#solsystem.i-forløb'));
await træk(100, 172);
tjek('bagefter: datoen virker frit, kortet viser det hele, og knapperne er fremme', (await F('dag')) > 171 && (await tur('vist')) === '' && /152 mio/.test(await skilte())
  && await T(() => atomlabTest.solsystem.bjælke().length === 3 && !document.querySelector('.ak-mærker .mål')), await F('dag'));

// Starter selv første gang, men ikke, når turen er taget
const starter = async () => {
  await åbn('?test&forloebstart#solsystem');
  await T(() => atomlabTest.solsystem.vælg('aarstider'));
  await page.waitForTimeout(700);
  return T(() => document.querySelector('#solsystem .forløb-linje')?.getAttribute('aria-label') ?? '');
};
tjek('anden gang starter turen ikke selv', (await starter()) === '');
await T(() => { const f = JSON.parse(localStorage.getItem('atomlabFremgang')); delete f.forløb.aarstider; f.forløb.overblik = { taget: 1 }; localStorage.setItem('atomlabFremgang', JSON.stringify(f)); });
tjek('første gang starter turen selv', (await starter()).includes(ÅRSTIDER.titel));

// Hele turen kun med "Næste ›" (Vis mig)
let alle = true;
for (let i = 0; i < ÅRSTIDER.trin.length; i++) { await næste(); alle = (await tilSå()) && (await tur('nr')) === i && alle; await næste(); }
tjek('hele turen kan tages kun med "Næste ›"', alle && (await tur('fase')) === 'slut', await tur('fase'));

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0);
