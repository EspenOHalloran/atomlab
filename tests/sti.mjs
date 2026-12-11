// Stien i toplinjen (js/sti.js, stilguiden A2 "Man kan altid se, hvor man er", jeres ønske 8. december 2026): Med begge
// paneler foldet sammen og på telefon på langs (844×390) viser stien delen og stedet i én skærm pr. del, i Kosmos også
// emnet og scenen ("Kosmos › Tid og rum › Hvordan kan det ske?" og "Scene 1 af 5: Den mærkelige regel"). Stien skubber
// ikke knapperne i toplinjen og gør den ikke højere, og stedet står helt. Under en tur står stien, men scenelinjen er væk
// (turens linje siger trinet). Et tryk på delens navn går ét niveau op (Solsystemet og Gåderne). På telefon på højkant
// skubber "Opdagelserne › Einstein" ikke knapperne ned (bogen blev lavere).
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';

const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const fejl = [];

// Alle ture er sprunget over, så delene står frit (ellers starter turen af sig selv)
async function nySide(width, height) {
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') fejl.push(m.text()); });
  await page.goto(`${ADRESSE}/?test#menu`);
  await page.evaluate(async () => {
    const { FORLØB } = await import('/js/data/forloeb/liste.js');
    const forløb = {};
    for (const f of FORLØB) forløb[f.id] = { sprunget: 1 };
    localStorage.setItem('atomlabFremgang', JSON.stringify({ opgaver: {}, opdaget: [], forløb }));
  });
  await page.reload();
  return page;
}

// Gå til en del, fold begge paneler sammen, og læs stien: teksten, linjen, og om den står inden for toplinjen
async function til(page, hash, gør) {
  await page.evaluate((h) => { location.hash = h; }, `#${hash}`);
  await page.waitForFunction(() => window.atomlabTest?.klar?.());
  const skærm = hash.split(':')[0];
  if (gør) await page.evaluate(gør);
  await page.evaluate((id) => {
    if (!['vaerksted', 'fusion', 'reaktor', 'batteri', 'ild', 'liv', 'begyndelsen', 'kvante', 'molekyler', 'solsystem', 'kosmos'].includes(id)) return; // uden paneler
    const p = window.atomlabTest.paneler;
    if (p.valg(id)?.venstre) p.skiftPanel(id, 'venstre');
    if (p.valg(id)?.højre) p.skiftPanel(id, 'højre');
  }, skærm);
  await page.waitForTimeout(400);
  return læs(page, skærm);
}

const læs = (page, skærm) => page.evaluate((id) => {
  const top = document.querySelector(`#${id} .topbjælke`);
  const h2 = top.querySelector('h2');
  const knapper = top.querySelector('.topknapper').getBoundingClientRect();
  const r = h2.getBoundingClientRect();
  const her = h2.querySelector('.sti-her');
  const linje = h2.querySelector('.sti-linje');
  return {
    vej: h2.querySelector('.sti-vej')?.textContent ?? h2.textContent,
    linje: linje && getComputedStyle(linje).display !== 'none' ? linje.textContent : '',
    synlig: r.width > 0 && r.height > 0 && r.left >= 0,
    // Stien står til venstre for knapperne og inden for deres højde (toplinjen bliver ikke højere)
    plads: r.right <= knapper.left + 1 && r.height <= knapper.height + 1,
    helt: !her || her.scrollWidth <= her.clientWidth + 1,
  };
}, skærm);

// ---------- Telefon på langs (844×390): én skærm pr. del ----------
let page = await nySide(844, 390);
const DELE = [
  ['kosmos:tidhvorfor', null, 'Kosmos › Tid og rum › Hvordan kan det ske?'],
  ['solsystem:saturn', null, 'Solsystemet › Saturn'],
  ['kvante', () => document.querySelector('[data-kv-scene="bakke"]').click(), 'Kvantefysik › Gennem bakken'],
  ['molekyler', () => document.querySelector('[data-molekyle-maade="bytte"]').click(), 'Molekyler › Giv elektroner'],
  ['liv', () => window.atomlabTest.liv.gåTil('stige'), 'Liv › Stigen'],
  ['begyndelsen', () => window.atomlabTest.begyndelsen.vælgScene('rna'), "Begyndelsen › RNA'et"],
  ['ild', () => document.getElementById('ildKnaldgas').click(), 'Ild › Knaldgas'],
  ['gaader', () => document.getElementById('gaaderInd').click(), 'Gåderne › Antistof'],
  ['opdagelser', () => window.atomlabTest.opdagelser.åbn('einstein'), 'Opdagelserne › Einstein'],
];
const målt = [];
for (const [hash, gør, vej] of DELE) {
  let s = await til(page, hash, gør);
  // Nogle steder kommer efter en toning eller en flyvning (Ild, Gåderne, bogen)
  for (let i = 0; i < 20 && s.vej !== vej; i++) { await page.waitForTimeout(250); s = await læs(page, hash.split(':')[0]); }
  målt.push([hash, s]);
  tjek(`844×390, paneler foldet: ${vej}`, s.vej === vej && s.synlig, JSON.stringify(s));
}
const dårligPlads = målt.filter(([, s]) => !s.plads || !s.helt);
tjek('stien står til venstre for knapperne, toplinjen bliver ikke højere, og stedet står helt (alle ni)', !dårligPlads.length, JSON.stringify(dårligPlads));

// Kosmos: scenen står under stien og følger "Næste"
await til(page, 'kosmos:tidhvorfor');
let s = await læs(page, 'kosmos');
tjek('Kosmos: "Scene 1 af 5: Den mærkelige regel" under stien', s.linje === 'Scene 1 af 5: Den mærkelige regel', JSON.stringify(s));
await page.click('#kosmosBjælke .bjælke-næste');
await page.waitForFunction(() => document.querySelector('#kosmos .sti-linje')?.textContent.startsWith('Scene 2 af 5'));
s = await læs(page, 'kosmos');
tjek('Kosmos: "Næste" giver "Scene 2 af 5: Lysuret …"', /^Scene 2 af 5: Lysuret/.test(s.linje), s.linje);

// Under turen står stien (h2), men scenelinjen er væk, for turens linje siger "Trin 1 af 5"
await page.evaluate(() => document.querySelector('#kosmosTræ [data-forloeb="hvordan-kan-det-ske"]')?.click());
await page.waitForFunction(() => document.getElementById('kosmos').classList.contains('i-forløb'));
await page.waitForTimeout(300);
s = await læs(page, 'kosmos');
tjek('under turen: stien står, og scenelinjen er skjult', s.vej === 'Kosmos › Tid og rum › Hvordan kan det ske?' && s.synlig && s.linje === '', JSON.stringify(s));

// Et tryk på delens navn går ét niveau op: Solsystemet til overblikket, Gåderne til skinnen
await til(page, 'solsystem:saturn');
await page.click('#solsystem .topbjælke .sti-op');
await page.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'overblik', null, { timeout: 15000 });
s = await læs(page, 'solsystem');
tjek('"Solsystemet" i stien fører til overblikket, og stien siger kun "Solsystemet"', s.vej === 'Solsystemet', JSON.stringify(s));
await til(page, 'gaader', () => document.getElementById('gaaderInd').click());
await page.waitForFunction(() => document.querySelector('#gaader .sti-op'));
await page.click('#gaader .topbjælke .sti-op');
await page.waitForFunction(() => document.querySelector('#gaader .topbjælke h2').textContent === 'Gåderne');
tjek('"Gåderne" i stien fører til skinnen (som "‹ Alle gåder")', await page.isHidden('#gaadeKort'));
await page.context().close();

// ---------- Tablet og pc: Kosmos' sti og scene ----------
for (const [w, h] of [[1024, 768], [1920, 1080]]) {
  page = await nySide(w, h);
  s = await til(page, 'kosmos:tidhvorfor');
  tjek(`${w}×${h}: Kosmos-stien og scenen, og "Vilde fænomener i rummet" er væk`, s.vej === 'Kosmos › Tid og rum › Hvordan kan det ske?' && s.linje.startsWith('Scene 1 af 5') && s.plads
    && await page.isHidden('#kosmos .topbjælke .system-status'), JSON.stringify(s));
  await page.context().close();
}

// ---------- Telefon på højkant (375×667): stien skubber ikke knapperne ned i bogen (stedet står under delens navn) ----------
page = await nySide(375, 667);
s = await til(page, 'opdagelser', () => window.atomlabTest.opdagelser.åbn('einstein'));
for (let i = 0; i < 20 && s.vej !== 'Opdagelserne › Einstein'; i++) { await page.waitForTimeout(250); s = await læs(page, 'opdagelser'); }
const høj = await page.evaluate(() => Math.round(document.querySelector('#opdagelser .topbjælke').getBoundingClientRect().height));
tjek('375×667: "Opdagelserne › Einstein" står ved siden af knapperne, og toplinjen er én række (højst 48 px)', s.vej === 'Opdagelserne › Einstein' && s.plads && høj <= 48, `${høj} px ${JSON.stringify(s)}`);
await page.context().close();

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
