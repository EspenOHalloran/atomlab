// Kvantefysik, scenen "Strengen og trappen" (forløb 2 "Atomets toner", T1 i docs/plan-kvante-forloeb-2-3.md, 3. december
// 2026): modellen og teksterne i Node (strengens resonanser, hydrogens trin og bølgelængder, den fælles farvefunktion),
// listen skifter til scenen, strengen svinger kraftigt kun ved de rigtige toner, lyset løfter kun med den rigtige farve
// (ultraviolet fra trin 1, rødt fra trin 2), elektronen falder af sig selv og sender lys ud, et tryk på atomet, mærkerne
// står inden for scenen, og et skærmskift rydder op.
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI } from './hjaelp.mjs';
import { forstærkning, tone, toneSkyder, springNm, LINJER, løfterTil, farve, lysSkyder, panelTekst, faldTekst, TONER_KORT, MÆRKER } from '../js/data/kvante-toner.js';
import { lysFarve, farveNavn } from '../js/data/lysfarve.js';
import { HVORFOR } from '../js/data/hvorfor.js';
const UD = billedmappe('kvante-trappe');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Modellen og teksterne (Node) ----------
const rydberg = (a, c) => 1 / (1.09678e-2 * (1 / (a * a) - 1 / (c * c))); // nm i vakuum
const m = {
  res: [1, 2, 3].map((t) => forstærkning(t)), mellem: [1.5, 2.5].map((t) => forstærkning(t)),
  snap: [tone(toneSkyder(2) + 2), tone(toneSkyder(1.5))],
  // De målte bølgelængder passer med Rydbergs formel (Balmer i luft er ca. 0,2 nm kortere end i vakuum)
  linjer: Object.entries(LINJER).every(([k, nm]) => { const [a, c] = k.split('-').map(Number); return Math.abs(rydberg(a, c) - nm) < 0.3; }),
  løft: [løfterTil(1, 121.6), løfterTil(1, 102.6), løfterTil(1, 656.3), løfterTil(2, 656.3), løfterTil(2, 486.1), løfterTil(1, 540)],
  farve: [farve(lysSkyder(656.3) + 10), farve(lysSkyder(121.6) - 12), farve(250)],
  navne: [410.2, 434.0, 486.1, 656.3, 121.6].map(farveNavn),
  rød: lysFarve(656.3), uv: lysFarve(121.6), grøn: lysFarve(530),
};
tjek('modellen: strengen svinger over 5 gange så meget ved 1, 2 og 3 buer og højst lidt over motoren imellem, tonen falder på plads, bølgelængderne passer med Rydbergs formel, og kun de rigtige farver løfter',
  m.res.every((x) => x > 5) && m.mellem.every((x) => x < 1.1) && m.snap[0] === 2 && m.snap[1] !== 2
  && m.linjer && springNm(3, 2) === 656.3 && m.løft.join() === '2,3,0,3,4,0' && m.farve[0] === 656.3 && m.farve[1] === 121.6 && !LINJER[m.farve[2]],
  JSON.stringify(m));
// Den fælles farvefunktion: bænkens farver fra 450 til 680 nm er de samme som før (stoppene fra 20. november 2026)
const gammel = (nm) => {
  const stop = [[450, [0.35, 0.45, 1]], [490, [0.2, 0.85, 1]], [530, [0.35, 1, 0.4]], [580, [1, 0.95, 0.25]], [620, [1, 0.55, 0.15]], [680, [1, 0.2, 0.15]]];
  for (let i = 1; i < stop.length; i++) if (nm <= stop[i][0]) { const [n0, c0] = stop[i - 1]; const [n1, c1] = stop[i]; const t = Math.max(0, (nm - n0) / (n1 - n0)); return c0.map((c, j) => c + (c1[j] - c) * t); }
  return stop[stop.length - 1][1];
};
const ens = [450, 480, 530, 600, 656, 680].every((nm) => lysFarve(nm).every((c, j) => Math.abs(c - gammel(nm)[j]) < 1e-9));
tjek('farverne: violet, blå, blågrøn, rød og ultraviolet (lilla), rødt er rødest, og bænkens lys ser ud som før',
  m.navne.join() === 'violet,blå,blågrøn,rød,ultraviolet' && m.rød[0] > 0.9 && m.rød[2] < 0.3 && m.uv[0] > 0.7 && m.uv[2] > 0.9 && m.grøn[1] > 0.9 && ens,
  JSON.stringify({ navne: m.navne, ens }));

const tekster = ['streng', 'resonans', 'igennem', 'løfterUv', 'løfter', 'fald'].map((k) => panelTekst(k, { t: 2, løft: 2, fra: 2, fald: [3, 2, 656.3] }));
const lange = tekster.filter((p) => sætningerI(p.tekst) > 3).map((p) => p.titel);
const kort = TONER_KORT.filter((id) => !HVORFOR[id]?.svar || sætningerI(HVORFOR[id].svar) > 6);
const alt = [...tekster.map((p) => p.tekst), ...TONER_KORT.map((id) => `${HVORFOR[id].svar} ${HVORFOR[id].nørd ?? ''}`)].join(' ');
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): natriums gule lys er ikke et hop mellem skaller, elektronen kredser
// ikke som en planet, og springet sker ikke øjeblikkeligt
const fælder = [/kredser/, /øjeblikkelig/, /mellem (to )?skaller/, /hopper mellem skal/].filter((r) => r.test(alt)).map(String);
tjek('teksterne: panelet højst tre sætninger, de fire kort findes (højst seks sætninger), ingen fælder, og faldene siger farven',
  !lange.length && !kort.length && TONER_KORT.length === 4 && !fælder.length && Object.values(MÆRKER).every(Boolean)
  && faldTekst(3, 2) === '3 → 2: rødt lys' && faldTekst(4, 2) === '4 → 2: blågrønt lys' && faldTekst(2, 1) === '2 → 1: ultraviolet, kan ikke ses',
  JSON.stringify({ lange, kort, fælder }));

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (x) => { if (x.type() === 'error' || x.type() === 'warning') fejl.push(x.type() + ': ' + x.text()); });
const T = (f, x) => page.evaluate(f, x);
const vist = (sel) => T((s) => { const e = document.querySelector(s); return Boolean(e) && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; }, sel);

await page.goto(`${ADRESSE}/?test#kvante`);
await page.waitForFunction(() => atomlabTest.aktiv?.() === 'kvante' && atomlabTest.kvante?.synlig(), null, { timeout: 30000, polling: 100 });
// Et rigtigt tryk på "Atomets toner" i listen øverst i venstre panel (en tur, der kører, slutter)
await page.click('#kvante [data-kv-scene="toner"]');
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'toner', null, { timeout: 10000, polling: 100 });
// (vent på scenen selv, ikke en fast tid: Sammen med andre tests var strengen ikke vist efter 400 ms)
await page.waitForFunction(() => { const k = atomlabTest.kvante; return k.toner.synlig() && !k.synlig() && k.skilt().titel === 'Strengen rokker kun lidt'; }, null, { timeout: 20000, polling: 100 }).catch(() => {});
const s1 = await T(() => {
  const k = atomlabTest.kvante;
  return {
    klasse: document.getElementById('kvante').classList.contains('toner'), status: document.getElementById('kvanteVej').textContent,
    bænk: k.synlig(), toner: k.toner.synlig(), tur: k.forløb?.kører?.() ?? null, ture: k.ture(), panel: k.panel(), skilt: k.skilt().titel,
    kort: [...document.querySelectorAll('#kvHvorfor button')].map((x) => x.dataset.hvorfor), trin: k.toner.trappe().trin,
  };
});
const styr = { toner: await vist('#kvtFarve'), bænk: await vist('#kvSkyd'), bakke: await vist('#kvbSkyd'), lag: await vist('[data-lag="kvt-ærligt"]'), bænkLag: await vist('[data-lag="kv-ærligt"]') };
await page.screenshot({ path: `${UD}/1-scenen.png` });
tjek('listen: "Atomets toner" skifter til strengen og trappen (status, styringen og lagene, panelet og de fire kort), bænken er skjult, og elektronen er på trin 1',
  s1.klasse && s1.status === '› Atomets toner' && !s1.bænk && s1.toner && s1.ture.find((t) => t.scene === 'toner')?.her
  && styr.toner && !styr.bænk && !styr.bakke && styr.lag && !styr.bænkLag && s1.panel.titel === 'Strengen og trappen' && s1.kort.join() === TONER_KORT.join() && s1.trin === 1
  && s1.skilt === 'Strengen rokker kun lidt',
  JSON.stringify({ s1, styr }));

// Strengen: ved 2 buer (skyderen tæt på) svinger den sig op, mellem tonerne kun lidt
const s2 = await T(() => {
  const t = atomlabTest.kvante.toner;
  t.forfra();
  t.spol(8);
  const r = { mellem: t.streng().udsving };
  t.sætTone(2);
  r.lige = t.streng().udsving;
  t.spol(8);
  r.to = t.streng();
  r.skilt = atomlabTest.kvante.skilt().titel;
  r.panel = atomlabTest.kvante.panel().titel;
  t.toneSkyder(Math.round(((3 - 0.55) / 2.9) * 100) + 2); // tæt på 3 buer: falder på plads
  t.spol(8);
  r.tre = t.streng();
  return r;
});
tjek('strengen: mellem tonerne rokker den kun lidt, ved 2 buer svinger den sig op (én knude), og tæt på 3 buer falder skyderen på plads (to knuder)',
  s2.mellem < 1.8 && s2.to.udsving > 4 && s2.to.knuder === 1 && s2.to.buer === 2 && s2.skilt === 'Strengen svinger med 2 buer' && s2.panel === 'Strengen svinger kraftigt'
  && s2.tre.buer === 3 && s2.tre.udsving > 4 && s2.tre.knuder === 2, JSON.stringify(s2));

// Lyset: grønt og rødt går lige igennem fra trin 1, ultraviolet 121,6 nm stopper i atomet og løfter elektronen til trin 2
const s3 = await T(() => {
  const k = atomlabTest.kvante;
  const t = k.toner;
  t.forfra();
  t.sætNm(540);
  t.spol(2);
  const r = { grøn: { ...t.stråle(), trin: t.trappe().trin, skilt: k.skilt().titel } };
  t.sætNm(656.3);
  t.spol(2);
  r.rød = { ...t.stråle(), trin: t.trappe().trin };
  t.farveSkyder(869); // tæt på 121,6 nm (879 på skyderen): falder på plads
  r.uv = { ...t.stråle(), skyder: Number(document.getElementById('kvtFarve').value) };
  t.spol(0.6);
  r.efter = { trin: t.trappe().trin, skilt: k.skilt().titel, panel: k.panel(), lampe: t.mærker().lampe };
  return r;
});
await page.screenshot({ path: `${UD}/2-ultraviolet.png` });
tjek('lyset: grønt og rødt går lige igennem (pletten på skærmen), ultraviolet 121,6 nm falder på plads, er lilla med "kan ikke ses", stopper i atomet og løfter elektronen til trin 2',
  !s3.grøn.iAtom && s3.grøn.plet && s3.grøn.trin === 1 && s3.grøn.skilt === 'Lyset går lige igennem' && !s3.rød.iAtom && s3.rød.trin === 1
  && s3.uv.nm === 121.6 && s3.uv.uv && s3.uv.iAtom && !s3.uv.plet && s3.efter.lampe.includes('kan ikke ses') && s3.efter.trin === 2
  && s3.efter.skilt === 'Lyset løfter elektronen til trin 2' && s3.efter.panel.tal.includes('121,6 nm'), JSON.stringify(s3));

// Elektronen falder af sig selv via trin 2 og sender lys ud: fra trin 3 først rødt, så ultraviolet. Rødt lys løfter fra trin 2.
const s4 = await T(() => {
  const k = atomlabTest.kvante;
  const t = k.toner;
  t.forfra();
  t.løft(3);
  const r = { løftet: { trin: t.trappe().trin, skilt: k.skilt().titel } };
  t.spol(2.5);
  r.første = { fald: t.fald(), trin: t.trappe().trin, ringe: t.trappe().ringe, atom: t.mærker().atom, panel: k.panel(), skilt: k.skilt().titel };
  t.spol(4);
  r.bund = { trin: t.trappe().trin, fald: t.fald() };
  t.løft(2);
  t.sætNm(656.3);
  t.spol(1.6);
  r.rødOp = t.trappe().trin;
  return r;
});
tjek('faldet: fra trin 3 falder elektronen af sig selv til trin 2 (rødt lys, 656,3 nm, en ring af lys), så til trin 1 (ultraviolet), og rødt lys løfter den fra trin 2 til 3',
  s4.løftet.trin === 3 && s4.løftet.skilt === 'Elektronen er løftet til trin 3' && s4.første.fald?.join() === '3,2,656.3' && s4.første.trin === 2 && s4.første.ringe >= 1
  && s4.første.atom === '3 → 2: rødt lys' && s4.første.panel.tal.includes('656,3 nm') && s4.første.skilt === 'Elektronen falder fra trin 3 til 2'
  && s4.bund.trin === 1 && s4.bund.fald?.join() === '2,1,121.6' && s4.rødOp === 3, JSON.stringify(s4));

// Et rigtigt tryk på atomet: Elektronen på trin 5 falder med det samme (til trin 2: blåt lys)
await T(() => { const t = atomlabTest.kvante.toner; t.forfra(); t.løft(5); t.spol(0.9); });
const p = await T(() => atomlabTest.kvante.toner.atomPunkt());
await page.mouse.click(p.x, p.y);
await page.waitForFunction(() => atomlabTest.kvante.toner.fald(), null, { timeout: 10000, polling: 50 }).catch(() => {});
const s5 = await T(() => ({ fald: atomlabTest.kvante.toner.fald(), trin: atomlabTest.kvante.toner.trappe().trin }));
tjek('et tryk på atomet: elektronen på trin 5 falder med det samme til trin 2 (434 nm, blåt)', s5.fald?.join() === '5,2,434' && s5.trin === 2, JSON.stringify(s5));

// Mærkerne står inden for scenen og ikke oven i hinanden (trinenes numre står ved trappen)
const mærkerOk = [];
for (const [w, h] of [[892, 412], [1024, 768]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(600);
  await T(() => { const t = atomlabTest.kvante.toner; t.forfra(); t.sætNm(121.6); t.spol(1); });
  await page.screenshot({ path: `${UD}/3-maerker-${w}x${h}.png` });
  mærkerOk.push(await T(() => {
    const r = document.getElementById('kvanteVindue').getBoundingClientRect();
    const k = atomlabTest.kvante.toner.mærkeKasser();
    const hoved = k.filter((x) => !x.hvad.startsWith('trin'));
    const inden = k.every((x) => x.left >= r.left - 1 && x.right <= r.right + 1 && x.top >= r.top - 1 && x.bottom <= r.bottom + 1);
    const over = hoved.some((a, i) => hoved.some((c, j) => j > i && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom));
    return { inden, over, antal: hoved.length };
  }));
}
tjek('mærkerne (motoren, lampen, atomet, trappen og "Fri") står inden for scenen og ikke oven i hinanden på 892×412 og 1024×768',
  mærkerOk.every((x) => x.inden && !x.over && x.antal === 5), JSON.stringify(mærkerOk));

// Tilbage til bænken og et skærmskift: Strengen og trappen er væk, og delen starter ved bænken næste gang
await page.setViewportSize({ width: 1280, height: 800 });
await page.click('#kvante [data-kv-scene="baenk"]');
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'baenk', null, { timeout: 10000, polling: 100 });
const s6 = await T(() => ({ bænk: atomlabTest.kvante.synlig(), toner: atomlabTest.kvante.toner.synlig(), styr: document.querySelector('#kvtFarve').getClientRects().length }));
await T(() => atomlabTest.kvante.vis('toner')); // som et link (data-gaa="kvante:toner")
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'toner', null, { timeout: 10000, polling: 100 });
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ toner: atomlabTest.kvante.toner.synlig(), opdateres: atomlabTest.kvante.opdateres(), mærker: Object.values(atomlabTest.kvante.toner.mærker()).filter(Boolean).length, klasse: document.getElementById('kvante').classList.contains('toner') }));
await T(() => { location.hash = '#kvante'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'kvante', null, { timeout: 20000, polling: 100 });
const igen = await T(() => atomlabTest.kvante.scene());
tjek('tilbage til bænken (strengen og trappen skjult), linket åbner scenen, og et skærmskift rydder op, så delen starter ved bænken igen',
  s6.bænk && !s6.toner && s6.styr === 0 && !ryddet.toner && !ryddet.opdateres && !ryddet.mærker && !ryddet.klasse && igen === 'baenk', JSON.stringify({ s6, ryddet, igen }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
