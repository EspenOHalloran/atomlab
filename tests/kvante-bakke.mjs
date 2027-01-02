// Kvantefysik, scenen "Bakken" (forløb 3 "Gennem bakken", B1 i docs/plan-kvante-forloeb-2-3.md, 2. december 2026):
// modellen (protonen ca. 1 ud af 20, dobbelt så tyk bakke ca. 1 ud af 400, elektronen næsten altid, kuglen aldrig) og
// teksterne i Node, listen øverst i venstre panel skifter til bakken og tilbage, tællerne og chancen, "Skyd" holdt nede,
// bølgen deler sig (√chancen efter bakken) og giver én prik, kuglen vender ved linjen, mærkerne står inden for scenen, og
// et skærmskift rydder op.
import { chromium, ADRESSE, ARGS, billedmappe, sætningerI } from './hjaelp.mjs';
import { PANEL, BAKKE_KORT, chance, chanceTekst, STANDARD, svækkelse, vendepunkt, pakkeTider, PAKKE, MÆRKER, skiltTekst } from '../js/data/kvante-bakke.js';
import { HVORFOR } from '../js/data/hvorfor.js';
const UD = billedmappe('kvante-bakke');
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Modellen og teksterne (Node) ----------
const dobbelt = { tykkelse: 2, højde: STANDARD.højde };
const lav = { tykkelse: 1, højde: 0.7 };
const x1 = vendepunkt(STANDARD);
const m = {
  proton: chance('proton', STANDARD), tyk: chance('proton', dobbelt), elektron: chance('elektron', STANDARD), kugle: chance('kugle', STANDARD),
  lav: ['kugle', 'proton', 'elektron'].map((s) => chance(s, lav)), tekst: [chanceTekst(chance('proton', STANDARD)), chanceTekst(chance('proton', dobbelt))],
  // Bølgen efter bakken er √chancen af den før (e^-θ ved det andet vendepunkt)
  efter: Math.exp(-svækkelse(-x1, STANDARD)), rod: Math.sqrt(chance('proton', STANDARD)),
};
tjek('modellen: protonen ca. 1 ud af 20, dobbelt så tyk bakke ca. 1 ud af 400, elektronen over 90 %, kuglen aldrig, og over toppen kommer alle',
  Math.abs(m.proton - 1 / 20) < 0.005 && Math.abs(m.tyk - Math.exp(-6)) < 3e-4 && m.elektron > 0.9 && m.kugle === 0 && m.lav.every((c) => c === 1)
  && m.tekst.join() === 'ca. 1 ud af 20,ca. 1 ud af 400' && Math.abs(m.efter - m.rod) < 0.002, JSON.stringify(m));

// Elektronens panel (jeres go 7. december 2026): ved dobbelt så tyk bakke kommer de fleste elektroner igennem (ca. 87 ud af
// 100), men næsten ingen protoner, også når bakken samtidig er gjort højest
const tykkest = [STANDARD.højde, 2.2].map((højde) => ['elektron', 'proton'].map((x) => chance(x, { tykkelse: 2, højde })));
tjek('elektronens panel siger det samme som modellen: dobbelt så tyk bakke, de fleste elektroner og næsten ingen protoner igennem',
  /dobbelt så tyk: De fleste elektroner/.test(PANEL.elektron.tekst) && /næsten ingen protoner/.test(PANEL.elektron.tekst) && tykkest.every(([e, p]) => e > 0.75 && p < 0.01), JSON.stringify(tykkest));

const lange = Object.entries(PANEL).filter(([, p]) => sætningerI(p.tekst) > 3).map(([k]) => k);
const kort = BAKKE_KORT.filter((id) => !HVORFOR[id]?.svar || sætningerI(HVORFOR[id].svar) > 6);
const alt = [...Object.values(PANEL).map((p) => p.tekst), ...BAKKE_KORT.map((id) => `${HVORFOR[id].svar} ${HVORFOR[id].nørd ?? ''}`)].join(' ');
// Fælderne (docs/erfaringer/fakta-faelder/tid.md): Partiklen låner ikke energi og graver sig ikke igennem
const fælder = ['låner', 'graver', 'for langsom'].filter((o) => alt.includes(o));
tjek('teksterne: panelet højst tre sætninger, de fire kort findes (højst seks sætninger), og ingen fælder ("låner energi", "graver sig igennem")',
  !lange.length && !kort.length && BAKKE_KORT.length === 4 && !fælder.length && Object.values(MÆRKER).every(Boolean) && skiltTekst({ slags: 'proton', ...lav }).ekstra,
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
// Et rigtigt tryk på "Gennem bakken" i listen øverst i venstre panel (efter toningen er bakken fremme)
await page.click('#kvante [data-kv-scene="bakke"]');
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'bakke', null, { timeout: 10000, polling: 100 });
await page.waitForFunction(() => atomlabTest.kvante.bakke.synlig() && !atomlabTest.kvante.synlig(), null, { timeout: 10000, polling: 100 }).catch(() => {});
await page.waitForTimeout(400);
const s1 = await T(() => {
  const k = atomlabTest.kvante;
  return {
    klasse: document.getElementById('kvante').classList.contains('bakke'), status: document.getElementById('kvanteVej').textContent,
    bænk: k.synlig(), bakke: k.bakke.synlig(), ture: k.ture(), skilt: k.skilt(), panel: k.panel(),
    kort: [...document.querySelectorAll('#kvHvorfor button')].map((x) => x.dataset.hvorfor),
  };
});
const styr = { bakke: await vist('#kvbSkyd'), bænk: await vist('#kvSkyd'), lag: await vist('[data-lag="kvb-ærligt"]'), bænkLag: await vist('[data-lag="kv-ærligt"]') };
await page.screenshot({ path: `${UD}/1-bakken.png` });
tjek('listen: "Gennem bakken" skifter til bakken (status, bakkens styring og lag, panelet med "?" og de fire kort, skiltet), og bænken er skjult',
  s1.klasse && s1.status === '› Gennem bakken' && !s1.bænk && s1.bakke && s1.ture.find((t) => t.scene === 'bakke')?.her
  && styr.bakke && !styr.bænk && styr.lag && !styr.bænkLag && s1.panel.titel === 'En proton' && s1.panel.tal.endsWith('?')
  && s1.kort.join() === BAKKE_KORT.join() && s1.skilt.titel === 'Protoner, én ad gangen' && s1.skilt.tal === '0 tilbage' && s1.skilt.tal2 === '0 igennem',
  JSON.stringify({ s1, styr }));

// Tællerne: 400 protoner, så elektroner, en dobbelt så tyk bakke og en bakke under linjen
const s2 = await T(() => {
  const k = atomlabTest.kvante;
  const r = { p: k.bakke.skyd(400), skilt: k.skilt(), panel: k.panel() };
  k.bakke.slags('elektron');
  r.e = k.bakke.skyd(400);
  k.bakke.slags('kugle');
  r.k = k.bakke.skyd(100);
  k.bakke.slags('proton');
  k.bakke.sæt({ tykkelse: 2 });
  r.tyk = k.bakke.skyd(400);
  r.tykPanel = k.panel();
  k.bakke.sæt({ tykkelse: 1, højde: 0.7 });
  r.lav = k.bakke.skyd(100);
  r.lavSkilt = k.skilt();
  r.lavPanel = k.panel();
  k.bakke.sæt({ højde: 1.45 });
  return r;
});
tjek('tællerne: ca. 1 ud af 20 protoner kommer igennem, næsten alle elektroner, ingen kugler, næsten ingen ved dobbelt tyk bakke, og alle, når bakken er under linjen',
  s2.p.igennem >= 8 && s2.p.igennem <= 40 && s2.skilt.tal === `${s2.p.tilbage} tilbage` && s2.skilt.tal2 === `${s2.p.igennem} igennem` && s2.panel.tal.endsWith('ca. 1 ud af 20')
  && s2.e.igennem > 340 && s2.k.igennem === 0 && s2.tyk.igennem <= 3 && s2.tykPanel.tal.endsWith('ca. 1 ud af 400')
  && s2.lav.igennem === 100 && s2.lavSkilt.ekstra === 'Bakken er lavere end linjen' && s2.lavPanel.titel === 'Over toppen',
  JSON.stringify(s2));

// "Skyd" holdt nede med musen: Det skyder flere og flere, til knappen slippes. "Forfra" tømmer fangerne.
await T(() => atomlabTest.kvante.bakke.sæt({ bølgen: false }));
await page.hover('#kvbSkyd');
await page.mouse.down();
// (Skuddene følger billederne: Med 4 billeder i sekundet kom der kun to på 2,5 s, 2. januar 2027. Derfor ventes der på det tredje)
await page.waitForFunction(() => { const t = atomlabTest.kvante.bakke.tal(); return t.tilbage + t.igennem + t.påVej > 2; }, null, { timeout: 15000, polling: 100 }).catch(() => {});
const holdt = await T(() => ({ holder: atomlabTest.kvante.bakke.holder(), tal: atomlabTest.kvante.bakke.tal() }));
await page.mouse.up();
await page.waitForTimeout(300);
const sluppet = await T(() => atomlabTest.kvante.bakke.holder());
await page.click('#kvbForfra');
const tømt = await T(() => atomlabTest.kvante.bakke.tal());
const skudt = (x) => x.tilbage + x.igennem + x.påVej;
tjek('"Skyd" virker, mens knappen holdes nede (flere end to skud), stopper, når den slippes, og "Forfra" tømmer fangerne',
  holdt.holder && skudt(holdt.tal) > 2 && !sluppet && tømt.tilbage + tømt.igennem + tømt.påVej + tømt.prikker === 0, JSON.stringify({ holdt, sluppet, tømt }));

// Bølgen: Den deler sig ved bakken, er √chancen efter bakken og ca. √(1 - chancen) på vej tilbage, og der tændes én prik
const s3 = await T(([c, x1, start, fart]) => {
  const k = atomlabTest.kvante.bakke;
  k.sæt({ bølgen: true });
  k.skydÉn();
  // Når bølgens midte er nået 2,0 (efter bakken), er pakken tilbage ved det spejlede sted (2·x1 - 2,0)
  const tid = (2.0 - start) / fart;
  k.spol(tid - 0.05);
  const r = { igennem: k.pakke(2.0).ved, tilbage: k.pakke(2 * x1 - 2.0).ved, mærker: k.mærker(), kører: k.pakke().kører };
  k.spol(1.6);
  r.efter = { ...k.pakke(), tal: k.tal() };
  return r;
}, [m.proton, x1, PAKKE.start, PAKKE.fart]);
tjek('bølgen: efter bakken er den √chancen (ca. 0,22) og på vej tilbage ca. 0,97, og så tændes én prik, og bølgen er væk',
  s3.kører && Math.abs(s3.igennem - Math.sqrt(m.proton)) < 0.03 && Math.abs(s3.tilbage - Math.sqrt(1 - m.proton)) < 0.05
  && !s3.efter.kører && s3.efter.tal.tilbage + s3.efter.tal.igennem === 1 && s3.mærker.vej === 'På vejen: en bølge (tegnet)',
  JSON.stringify(s3));
const bakkeMærke = await T(([start, fart, x1]) => {
  const k = atomlabTest.kvante.bakke;
  k.forfra();
  k.skydÉn();
  k.spol((x1 - start) / fart);
  return k.mærker().bakke;
}, [PAKKE.start, PAKKE.fart, x1]);
await page.waitForTimeout(200);
await page.screenshot({ path: `${UD}/2-boelgen.png` });

// Kuglen triller op til linjen og vender (vendepunktet er ved x1), og en kugle over en lav bakke kommer igennem
const s4 = await T((x1) => {
  const k = atomlabTest.kvante.bakke;
  k.slags('kugle');
  k.skydÉn();
  let højst = -9;
  for (let i = 0; i < 60; i++) { k.spol(0.05); højst = Math.max(højst, ...k.kugleX()); }
  const r = { højst, tal: k.tal() };
  k.sæt({ højde: 0.7 });
  k.skydÉn();
  k.spol(4);
  r.lav = k.tal();
  k.sæt({ højde: 1.45 });
  return r;
}, x1);
tjek('kuglen vender før toppen (lige før vendepunktet ved linjen) og kommer tilbage, og over en lav bakke kommer den igennem',
  s4.højst > x1 - 0.35 && s4.højst < x1 + 0.05 && s4.tal.tilbage === 1 && s4.tal.iLuften === 0 && s4.lav.igennem === 1,
  JSON.stringify({ ...s4, x1 }));

// Mærkerne står inden for scenen og ikke oven i hinanden (stilguiden B18) på telefon på langs og tablet
const mærkerOk = [];
for (const [w, h] of [[892, 412], [1024, 768]]) {
  await page.setViewportSize({ width: w, height: h });
  await T(() => atomlabTest.kvante.bakke.slags('proton'));
  await page.waitForTimeout(1800); // skiltet er gledet op på sin plads
  const r = await T(() => {
    const k = atomlabTest.kvante.bakke;
    k.forfra(); // (en bølge fra den forrige størrelse kan stadig være på vej, og så får det nye skud ikke den tegnede)
    k.skydÉn();
    k.spol(1.2); // bølgen er ved bakken, så mærket "Inde i bakken" står fremme
    const v = document.getElementById('kvanteVindue').getBoundingClientRect();
    const sk = document.getElementById('kvSkilt').getBoundingClientRect();
    return { v: { left: v.left, right: v.right, top: v.top, bottom: v.bottom }, m: [...k.mærkeKasser(), { hvad: 'skilt', left: sk.left, right: sk.right, top: sk.top, bottom: sk.bottom }] };
  });
  await page.screenshot({ path: `${UD}/3-maerker-${w}x${h}.png` });
  const inden = r.m.every((x) => x.left >= r.v.left - 1 && x.right <= r.v.right + 1 && x.top >= r.v.top - 1 && x.bottom <= r.v.bottom + 1);
  const over = r.m.some((a, i) => r.m.some((c, j) => j > i && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom));
  mærkerOk.push({ w, inden, over, antal: r.m.length });
}
tjek('mærkerne (fangerne, linjen, bakken og vejen) og skiltet står inden for scenen og ikke oven i hinanden på 892×412 og 1024×768, og "Inde i bakken" står fremme, når bølgen er ved bakken',
  mærkerOk.every((x) => x.inden && !x.over && x.antal === 6) && bakkeMærke === MÆRKER.bakke, JSON.stringify({ mærkerOk, bakkeMærke }));

// Tilbage til bænken: Den virker igen, og et skærmskift fra bakken rydder op. Delen starter ved bænken næste gang.
await page.setViewportSize({ width: 1280, height: 800 });
await page.click('#kvante [data-kv-scene="baenk"]');
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'baenk', null, { timeout: 10000, polling: 100 });
const s5 = await T(() => {
  const k = atomlabTest.kvante;
  return { bænk: k.synlig(), bakke: k.bakke.synlig(), skyd: k.skyd(100), skilt: k.skilt().titel, status: document.getElementById('kvanteVej').textContent };
});
s5.styr = await vist('#kvSkyd');
await T(() => atomlabTest.kvante.vis('bakke')); // som et link (data-gaa="kvante:bakke")
await page.waitForFunction(() => atomlabTest.kvante.scene() === 'bakke', null, { timeout: 10000, polling: 100 });
await T(() => atomlabTest.kvante.bakke.skydÉn());
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ bakke: atomlabTest.kvante.bakke.synlig(), opdateres: atomlabTest.kvante.opdateres(), mærker: Object.values(atomlabTest.kvante.bakke.mærker()).filter(Boolean).length, klasse: document.getElementById('kvante').classList.contains('bakke') }));
await T(() => { location.hash = '#kvante'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'kvante', null, { timeout: 20000, polling: 100 });
const igen = await T(() => atomlabTest.kvante.scene());
tjek('tilbage til bænken virker (100 prikker, skiltet og styringen), linket åbner bakken, og et skærmskift rydder op, så delen starter ved bænken igen',
  s5.bænk && !s5.bakke && s5.skyd === 100 && s5.skilt === 'Elektroner, én ad gangen' && s5.status === '› Prikker bliver til striber' && s5.styr
  && !ryddet.bakke && !ryddet.opdateres && !ryddet.mærker && !ryddet.klasse && igen === 'baenk', JSON.stringify({ s5, ryddet, igen }));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
