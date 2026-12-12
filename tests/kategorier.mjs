// Kategorierne i Det periodiske system: kortet med "hvorfor", forsøget, medlemmerne og links, på pc og telefon
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { KATEGORI_INFO } from '../js/data/kategorier.js';
import { GRUNDSTOFFER } from '../js/data/grundstoffer.js';
const UD = billedmappe('kategorier');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Uden browser: dataene ----------
const kategorier = [...new Set(GRUNDSTOFFER.map((g) => g.kategori))];
tjek('alle kategorier har et kort', kategorier.every((k) => KATEGORI_INFO[k]), kategorier.filter((k) => !KATEGORI_INFO[k]));
for (const [k, info] of Object.entries(KATEGORI_INFO)) {
  const forkerte = info.medlemmer.filter((nr) => GRUNDSTOFFER[nr - 1].kategori !== k);
  tjek(`${k}: medlemmerne hører til kategorien, og eksemplet passer`, !forkerte.length && GRUNDSTOFFER[info.eksempel - 1].kategori === k, forkerte);
}

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const side = async (opsætning, hash = '#system') => {
  const page = await (await b.newContext(opsætning)).newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await page.goto(`${ADRESSE}/?test${hash}`);
  await page.waitForFunction(() => window.atomlabTest && document.querySelector('#system:not(.skjult)'), null, { timeout: 20000 });
  return page;
};
const page = await side({ viewport: { width: 1280, height: 800 } });
const T = (f, a) => page.evaluate(f, a);
const vælg = (k) => page.click(`#systemChips .filter[data-værdi="${k}"]`);
const kortVist = () => page.isVisible('#systemKategori');
// Er der tegnet noget på lærredet (ikke kun baggrund)?
const tegnet = (id) => T((id) => {
  const c = document.getElementById(id);
  // Læses fra en kopi, så browseren ikke advarer om mange aflæsninger fra det samme lærred
  const kopi = document.createElement('canvas');
  kopi.width = c.width;
  kopi.height = c.height;
  const g = kopi.getContext('2d');
  g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 16) if (d[i] > 0) n++;
  return n;
}, id);

const bredFør = await T(() => document.getElementById('systemVindue').getBoundingClientRect().width);
for (const k of kategorier) {
  await vælg(k);
  await T(() => atomlabTest.system.kategoriSpol(2));
  const navn = await page.textContent('#katNavn');
  tjek(`${k}: kortet vises med "${navn}", atom og forsøg`, (await kortVist()) && navn === KATEGORI_INFO[k].flertal && (await tegnet('katAtom')) > 50 && (await tegnet('katForsøg')) > 50);
}
await page.screenshot({ path: `${UD}/1-pc.png` });
tjek('væggen bliver smallere, så kortet er ved siden af', (await T(() => document.getElementById('systemVindue').getBoundingClientRect().width)) < bredFør - 200);

// Valg i forsøget (alkalimetal i vand)
await vælg('alkali');
await page.click('#katForsøgValg button:has-text("Cs")');
await T(() => atomlabTest.system.kategoriSpol(1));
tjek('forsøget kan skifte metal (cæsium)', await T(() => document.querySelector('#katForsøgValg .valgt')?.textContent === 'Cs'));
// Et medlem åbner grundstoffet, og kortet kommer igen, når det lukkes
await page.click('#katMedlemmer .kat-medlem:has-text("Na")');
await page.waitForTimeout(300);
tjek('et medlem åbner grundstoffet (natrium), og kategorikortet skjules', (await T(() => atomlabTest.system.valgt())) === 11 && !(await kortVist()));
await page.click('#system .sti-op');
await page.waitForFunction(() => !atomlabTest.system.valgt(), null, { timeout: 5000 });
tjek('kortet kommer igen, når grundstoffet lukkes', await kortVist());
// Søgning skjuler kortet
await page.fill('#systemSøg', 'jern');
await page.dispatchEvent('#systemSøg', 'input');
tjek('kortet skjules, mens man søger', !(await kortVist()));
await page.fill('#systemSøg', '');
await page.dispatchEvent('#systemSøg', 'input');
tjek('kortet kommer igen, når søgningen tømmes', await kortVist());
// Luk-knappen fjerner filteret
await page.click('#katLuk');
tjek('✕ lukker kortet og viser alle grundstoffer', !(await kortVist()) && !(await T(() => document.querySelector('#systemChips .filter.valgt'))));
// Ordforklaringer virker i kortet (fx "radioaktiv" hos actiniderne)
await vælg('actinid');
tjek('fagord kan trykkes på i kortet', await T(() => Boolean(document.querySelector('#systemKategori .fagord'))));
// Links: Reaktoren og Kosmos
await page.click('#katLinks button:has-text("Reaktoren")');
await page.waitForFunction(() => location.hash === '#reaktor', null, { timeout: 5000 }).catch(() => {});
tjek('link til Reaktoren', await T(() => location.hash === '#reaktor'));
await T(() => { location.hash = '#system'; });
await page.waitForFunction(() => document.querySelector('#system:not(.skjult)'), null, { timeout: 5000 });
await vælg('lanthanid');
await page.click('#katLinks button:has-text("Kosmos")');
await page.waitForFunction(() => location.hash === '#kosmos' && atomlabTest.kosmos.valgt() === 'kilonova', null, { timeout: 8000 }).then(() => true, () => false)
  .then((v) => tjek('link til Kosmos åbner kilonovaen', v));

// Kategorien under navnet: et "Hvorfor?"-kort og "Se hele kategorien ›" (i Det periodiske system og i værkstedet)
const hvorforVist = () => T(() => atomlabTest.hvorfor.vist());
await T(() => { location.hash = '#system'; });
await page.waitForFunction(() => document.querySelector('#system:not(.skjult)'), null, { timeout: 5000 });
await T(() => atomlabTest.system.åbn(26));
await page.click('#sysUndertitel .kategori-link');
tjek('jern: kategorien viser kortet "Overgangsmetaller" med det, de har til fælles, og hvorfor',
  (await hvorforVist()) === 'Overgangsmetaller' && (await page.textContent('#hvorforKort .hk-tekst')).includes(KATEGORI_INFO.overgang.hvorfor) && (await page.isVisible('#hvorforKort .hk-link')));
tjek('jern: kortet forklarer navnet "overgangsmetal"', (await page.textContent('#hvorforKort .hk-tekst')).includes('Navnet: ' + KATEGORI_INFO.overgang.navnet));
tjek('alle kategorier forklarer deres navn', Object.values(KATEGORI_INFO).every((k) => k.navnet?.length > 40));
await page.keyboard.press('Escape');
tjek('Esc lukker kortet, men grundstoffet er stadig åbent', (await hvorforVist()) === null && (await T(() => atomlabTest.system.valgt())) === 26);
await page.click('#sysUndertitel .kategori-link');
await page.click('#hvorforKort .hk-link');
await page.waitForFunction(() => !atomlabTest.system.valgt() && atomlabTest.system.kategori() === 'overgang', null, { timeout: 5000 }).then(() => true, () => false)
  .then((v) => tjek('"Se hele kategorien ›" lukker grundstoffet og viser kategorikortet', v));
tjek('kategorikortet viser navnet', (await page.textContent('#katNavnet')) === KATEGORI_INFO.overgang.navnet);
tjek('kortet er lukket bagefter', (await hvorforVist()) === null);
// Et grundstof uden linjerne "I din hverdag" osv. må ikke vise dem fra det forrige (plutonium ved copernicium, fundet 7. november 2026)
await T(() => atomlabTest.system.åbn(94));
const plutonium = await page.isVisible('#sysLag');
await T(() => atomlabTest.system.åbn(112));
const cn = await page.evaluate(() => ({ lag: getComputedStyle(document.getElementById('sysLag')).display, mere: getComputedStyle(document.getElementById('sysMere')).display }));
tjek('copernicium viser ikke plutoniums linjer', plutonium && cn.lag === 'none' && cn.mere === 'none', JSON.stringify(cn));
// A2 (12. december 2026): Stien er den ene vej tilbage. Kortet har ingen egen tilbage-knap, og stien siger, hvor man er
const sti = await page.evaluate(() => ({ tekst: document.querySelector('#system .topbjælke h2').textContent.replace(/\s+/g, ' ').trim(), op: document.querySelector('#system .sti-op')?.title, luk: !!document.getElementById('systemLuk') }));
tjek('stien siger "Det periodiske system › Copernicium", navnet fører tilbage til tabellen, og "‹ Tilbage" er væk', sti.tekst === 'Det periodiske system › Copernicium' && /tabellen/.test(sti.op) && !sti.luk, JSON.stringify(sti));
// Fra værkstedet (et andet grundstof er åbent i Det periodiske system, når man kommer tilbage)
await T(() => atomlabTest.system.åbn(10));
await page.click('#systemByg');
await page.waitForFunction(() => location.hash === '#vaerksted' && document.querySelector('#vaerksted:not(.skjult)'), null, { timeout: 8000 });
// Neon er ikke opdaget, så værkstedet er tomt: læg 10 protoner i kernen
for (let i = 0; i < 10; i++) await page.keyboard.press('p');
await page.waitForSelector('#infoKategori .kategori-link', { timeout: 5000 });
await page.click('#infoKategori .kategori-link');
const panel = await T(() => { const p = document.getElementById('infopanel'); return p ? p.scrollHeight - p.clientHeight : 0; });
tjek('værkstedet (neon): kategorien viser "Ædelgasser"', (await hvorforVist()) === 'Ædelgasser');
await page.click('#hvorforKort .hk-link');
await page.waitForFunction(() => location.hash === '#system' && !atomlabTest.system.valgt() && atomlabTest.system.kategori() === 'aedelgas', null, { timeout: 8000 }).then(() => true, () => false)
  .then((v) => tjek('værkstedet: "Se hele kategorien ›" åbner kategorien på væggen (ikke det gamle grundstof)', v));
tjek('værkstedet: knappen giver ikke infopanelet en rullebjælke', panel <= 1, panel);
await vælg('aedelgas');

const tlf = await side({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await tlf.click('#systemFilterKnap');
await tlf.click('#systemChips .filter[data-værdi="aedelgas"]');
await tlf.waitForTimeout(400);
const plads = await tlf.evaluate(() => ({ vindue: document.getElementById('systemVindue').getBoundingClientRect().height, foldet: !document.getElementById('systemFiltre').classList.contains('vis-filtre') }));
tjek(`telefon: filtrene folder sig sammen, og væggen har plads (${Math.round(plads.vindue)} px)`, plads.foldet && plads.vindue > 250 && (await tlf.isVisible('#systemKategori')), JSON.stringify(plads));
await tlf.screenshot({ path: `${UD}/2-telefon.png` });
await tlf.evaluate(() => atomlabTest.system.åbn(79));
await tlf.tap('#sysUndertitel .kategori-link');
const ark = await tlf.evaluate(() => ({ vist: atomlabTest.hvorfor.vist(), ark: document.getElementById('hvorforKort').classList.contains('ark') }));
tjek('telefon: kategorien viser kortet nedefra', ark.vist === 'Overgangsmetaller' && ark.ark, JSON.stringify(ark));

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
