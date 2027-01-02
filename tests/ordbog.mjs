// Ordbogen (#ordbog): dansk sortering, søgning, links til steder, hvor ordene bruges, Biblioteket i menuen, hjælpen og layoutet
import { readFileSync } from 'fs';
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { ORDBOG } from '../js/data/ordbog.js';
import { HVORFOR } from '../js/data/hvorfor.js';
import { PANEL, mereOm } from '../js/data/lys.js';
import { MERE as STRØM_MERE, ÆRLIGT as STRØM_ÆRLIGT } from '../js/data/strom.js';
import { ORDNE, LINKS, søgOrd, sorterOrd } from '../js/data/ordbogliste.js';
const UD = billedmappe('ordbog');
// Ventetiden på en skærm eller en rulning (ms). Der tjekkes hvert 0,1 s: Med Playwrights standard (ét tjek pr. tegnet
// billede) kom der under belastning intet tjek i over 5 s, selv om Ordbogen var vist (16. november 2026).
const VENT = 30000;
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Uden browser: sortering, søgning og links ----------
const navne = (l) => l.map((o) => o.ord);
const prøve = sorterOrd(['Åkande', 'Zebra', 'Ørn', 'Ære', 'abe', 'Den stærke kernekraft', 'Stjerne'].map((ord) => ({ ord })));
tjek('dansk sortering: æ, ø og å til sidst (også inde i ordet), "Den …" står under ordet efter', navne(prøve).join() === 'abe,Stjerne,Den stærke kernekraft,Zebra,Ære,Ørn,Åkande', navne(prøve).join());
tjek(`alle ${ORDBOG.length} fagord er med én gang`, ORDNE.length === ORDBOG.length && new Set(ORDNE.map((o) => o.id)).size === ORDBOG.length);
tjek('ordbogens egne ord står i rækkefølge ("Tunneleffekt" før "Tøris", "Moderator" før "Mørk energi")',
  navne(ORDNE).indexOf('Tunneleffekt') < navne(ORDNE).indexOf('Tøris') && navne(ORDNE).indexOf('Moderator') < navne(ORDNE).indexOf('Mørk energi'));
tjek('fotonen fra Stjerneovnen er med', navne(ORDNE).includes('Foton'));
const s1 = navne(søgOrd('neutr'));
tjek('søgning: ord, hvor navnet passer, kommer først', s1.slice(0, 4).join() === 'Antineutrino,Neutrino,Neutron,Neutronstjerne', s1.join());
tjek('søgning: store og små bogstaver er lige gode', navne(søgOrd('KVARK'))[0] === 'Kvark');
tjek('søgning: bøjninger findes ("fotonerne" → Foton)', navne(søgOrd('fotonerne'))[0] === 'Foton');
tjek('søgning: "betastråling" og "beta-plus-henfald" → Betahenfald, "alfastråling" → Alfapartikel', navne(søgOrd('betastråling'))[0] === 'Betahenfald' && navne(søgOrd('beta-plus-henfald'))[0] === 'Betahenfald' && navne(søgOrd('alfastråling'))[0] === 'Alfapartikel');
tjek('"Den svage kernekraft" står under S, lige efter den stærke', navne(ORDNE).indexOf('Den svage kernekraft') > navne(ORDNE).indexOf('Den stærke kernekraft') && ORDNE.find((o) => o.id === 'svagkernekraft').ord === 'Den svage kernekraft');
tjek('søgning: et ord, der ikke findes, giver ingenting', søgOrd('zzqx').length === 0);
tjek('tom søgning viser alle', søgOrd('  ').length === ORDBOG.length);
// Hvert link peger på et sted, hvor ordet faktisk står
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sektion = (id) => { const i = html.indexOf(`<section id="${id}"`); return html.slice(i, html.indexOf('</section>', i)); };
// Lys og farver skriver selv panelets tekster efter det, der står foran sprækken, så de står ikke i index.html (PR 4b)
// Det samme gælder Strøm og magneter ("Vil du vide mere?" og "Ærligt talt")
const EGNE = { lys: Object.keys(PANEL).flatMap((id) => [PANEL[id].tekst, ...mereOm(id)]).join(' '), strom: [...Object.values(STRØM_MERE), ...Object.values(STRØM_ÆRLIGT)].flat().join(' ') };
const kortTekst = (k) => [k.spørgsmål, k.svar, k.nørd ?? '', ...[...(k.rækker ?? []), ...(k.forveksles?.rækker ?? [])].flatMap((r) => [r.navn, r.tekst])].join(' ');
const forkerte = [];
for (const [id, l] of Object.entries(LINKS)) {
  const o = ORDBOG.find((x) => x.id === id);
  const har = (t) => Boolean(o) && o.former.some((f) => t.toLowerCase().includes(f));
  if (l.hvorfor && !(HVORFOR[l.hvorfor] && har(kortTekst(HVORFOR[l.hvorfor])))) forkerte.push(`${id} → ${l.hvorfor}`);
  if (l.skærm && !har(sektion(l.skærm[0]) + (EGNE[l.skærm[0]] ?? '') + html.slice(html.indexOf(`aria-label="Hjælp til`)))) forkerte.push(`${id} → #${l.skærm[0]}`);
  if (l.gaa) {
    // Teksten står i fænomenets fil eller (Mars, Saturn og Jorden) i js/data/sider/, og en gåde i js/data/gaader.js
    const navn = l.gaa[0].split(':')[1];
    let tekst = '';
    const stier = l.gaa[0].startsWith('gaader:') ? ['../js/data/gaader.js']
      : l.gaa[0].startsWith('opdagelser:') ? [`../js/data/opdagelser/${navn}.js`] // et opslag i en bog (Bohrs "Svarsedlerne", B6)
      : l.gaa[0] === 'kvante:bakke' ? ['../js/data/kvante-bakke.js'] // bakken i Kvantefysik (B2)
      : l.gaa[0] === 'kvante:toner' ? ['../js/data/kvante-toner.js', '../js/data/forloeb/kvante-toner.js'] // tonerne i Kvantefysik (T3)
      : l.gaa[0] === 'kvante:kugle' ? ['../js/data/kvantecomputer.js', '../js/data/forloeb/kvante-kuglen.js'] // kvantecomputeren (K3)
      : l.gaa[0] === 'kvante:laas' ? ['../js/data/laas.js', '../js/data/forloeb/kvante-laasen.js'] // låsen (L2b)
      : l.gaa[0].startsWith('kvante:') ? ['../js/data/kvante.js'] // bænken i Kvantefysik (fx kvante:lys)
      : [`../js/kosmos/${navn}.js`, `../js/data/sider/${navn === 'jordkloden' ? 'jorden' : navn}.js`];
    for (const sti of stier) {
      try { tekst += readFileSync(new URL(sti, import.meta.url), 'utf8'); } catch { /* mangler */ }
    }
    if (!har(tekst)) forkerte.push(`${id} → ${l.gaa[0]}`);
  }
}
tjek(`alle ${Object.keys(LINKS).length} links peger på et sted, hvor ordet står`, !forkerte.length, forkerte.join(', '));
// "Hvorfor?" og "Hvordan?" (mere) står kun i Ordbogen: spørgsmålene ender med "?", og boblernes tekst er stadig kort
const dårligeMere = ORDBOG.filter((o) => o.mere && !(Array.isArray(o.mere) && o.mere.every(([sp, svar]) => sp.endsWith('?') && svar.length > 40)));
tjek('alle "Hvorfor?"/"Hvordan?" er spørgsmål med et svar', !dårligeMere.length, dårligeMere.map((o) => o.id).join());
const medMere = ORDBOG.filter((o) => o.mere);
tjek(`mindst 15 ord har "Hvorfor?" og "Hvordan?" (${medMere.length})`, medMere.length >= 15);
// "Ikke det samme som …" (Mørkt stof MS1): kort, og kun i Ordbogen
const medIkke = ORDBOG.filter((o) => o.ikke);
tjek('syv ord har "Ikke det samme som …", højst 120 tegn', medIkke.map((o) => o.id).sort().join() === 'antistof,moerkenergi,moerketid,moerktstof,negativmasse,neutrino,sorthul' && medIkke.every((o) => o.ikke.length <= 120), medIkke.map((o) => `${o.id} (${o.ikke.length})`).join());
tjek('søgning: "sorte huller" → Sort hul, og "negativ masse" finder også antistof', navne(søgOrd('sorte huller'))[0] === 'Sort hul' && navne(søgOrd('negativ masse')).includes('Antistof'));
const lange = ORDBOG.filter((o) => o.tekst.length > 260);
tjek('boblernes tekst er højst 260 tegn', !lange.length, lange.map((o) => `${o.id} (${o.tekst.length})`).join());
tjek('søgning finder ord ud fra "Hvorfor?"-svarene ("plasmaskærm" → Plasma)', navne(søgOrd('plasmaskærm'))[0] === 'Plasma', navne(søgOrd('plasmaskærm')).join());

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const side = async (opsætning, hash = '') => {
  const page = await (await b.newContext(opsætning)).newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  // Venter på testadgangen, ikke på load-hændelsen (page.goto gav op efter 30 s under belastning, 16. november 2026)
  await page.goto(`${ADRESSE}/?test${hash}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.atomlabTest?.klar?.() ?? false, null, { timeout: 60000, polling: 100 });
  return page;
};
const page = await side({ viewport: { width: 1280, height: 800 } });
const T = (f, a) => page.evaluate(f, a);

// Menuen: Ordbogen er den første del i Biblioteket (Gåderne er den anden). Docken drejer Biblioteket frem, og et tryk på kortet åbner Ordbogen.
const menu = await T(() => ({ dele: atomlabTest.karrusel.verdener().find((v) => v.id === 'biblioteket')?.dele, navn: document.querySelector('.verden[data-verden="biblioteket"] .verden-knap strong')?.textContent }));
tjek(`pc: Biblioteket i menuen har Ordbogen, Gåderne og Opdagelserne ("${menu.navn}")`, menu.dele?.join() === 'ordbog,gaader,opdagelser' && menu.navn?.startsWith('Ordbogen'), JSON.stringify(menu));
await page.click('.menu-ikon[data-verden="biblioteket"]');
await page.waitForFunction(() => document.getElementById('menu').dataset.midt === 'biblioteket' && atomlabTest.karrusel.stille(), null, { timeout: 60000, polling: 100 }); // (fjederen tager ca. 20 billeder: under belastning over 6 s, se karrusel.mjs)
await page.click('.menukort a[href="#ordbog"]', { force: true });
await page.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'), null, { timeout: VENT, polling: 100 });
const start = await T(() => ({ ord: document.querySelectorAll('#ordbogListe li').length, fokus: document.activeElement?.id, første: document.querySelector('#ordbogListe h3')?.textContent }));
tjek('kortet åbner Ordbogen med alle ordene, og søgefeltet har fokus (pc)', start.ord === ORDBOG.length && start.fokus === 'ordbogSøg' && start.første === ORDNE[0].ord, JSON.stringify(start));
tjek('rækkefølgen på siden er den samme som i listen', JSON.stringify(await T(() => [...document.querySelectorAll('#ordbogListe h3')].map((h) => h.textContent))) === JSON.stringify(navne(ORDNE)));
const plasma = await T(() => { const li = document.getElementById('ord-plasma'); return { mere: li.querySelectorAll('.ordbog-mere').length, tegning: !!li.querySelector('.ordbog-tegning svg') }; });
tjek('plasma: "Hvorfor?"-afsnit og en tegning i Ordbogen', plasma.mere === ORDBOG.find((o) => o.id === 'plasma').mere.length && plasma.tegning, JSON.stringify(plasma));
const halv = await T(() => document.querySelectorAll('#ord-halveringstid .ordbog-tegning svg circle.t-kerne').length);
tjek(`halveringstid: tegningen har 64 + 32 + 16 + 8 + 4 kerner tilbage (${halv})`, halv === 124);
tjek('ingen ordforklaringer (prikkede ord) inde i Ordbogen', (await T(() => document.querySelectorAll('#ordbog .fagord').length)) === 0);

// Søgning med tastaturet, ingen resultater og Esc
await page.keyboard.type('neutr');
const søgt = await T(() => ({ h: [...document.querySelectorAll('#ordbogListe h3')].map((h) => h.textContent), antal: document.getElementById('ordbogAntal').textContent }));
tjek(`søgning "neutr" viser ${søgt.h.length} ord med Antineutrino, Neutrino, Neutron og Neutronstjerne først (${søgt.antal})`, søgt.h.slice(0, 4).join() === 'Antineutrino,Neutrino,Neutron,Neutronstjerne' && søgt.antal.startsWith(`${søgt.h.length} af`), søgt.h.join());
await page.fill('#ordbogSøg', 'zzqx');
tjek('ingen resultater: "Ingen fagord passer"', (await page.isVisible('#ordbogIngen')) && (await T(() => document.querySelectorAll('#ordbogListe li').length)) === 0);
await page.focus('#ordbogSøg');
await page.keyboard.press('Escape');
tjek('Esc tømmer søgningen, og alle ord er tilbage', (await page.inputValue('#ordbogSøg')) === '' && (await T(() => document.querySelectorAll('#ordbogListe li').length)) === ORDBOG.length && (await T(() => location.hash)) === '#ordbog');

// Bogstaverne hopper til det første ord med bogstavet (blød rulning: under belastning nåede den ikke frem inden for 5 s, 7. november 2026)
await page.click('#ordbogBogstaver button[data-bogstav="K"]');
await page.waitForFunction(() => {
  const li = document.querySelector('#ordbogListe li[data-bogstav="K"]');
  const liste = document.getElementById('ordbogListe');
  return Math.abs(li.getBoundingClientRect().top - liste.getBoundingClientRect().top) < 12;
}, null, { timeout: VENT, polling: 100 }).then(() => tjek('bogstavet K ruller til "Kerneskygge"', true), () => tjek('bogstavet K ruller til "Kerneskygge"', false));

// Kortet med rækker (Mørkt stof MS1): tre ting med mærke fremme og tre i den lukkede foldeboks
tjek('"Ikke det samme som …" står under forklaringen af antistof', (await T(() => document.querySelector('#ord-antistof .ordbog-ikke')?.textContent ?? '')).startsWith('Ikke det samme som negativ masse'));
await page.click('#ord-antistof button.hvorfor');
const mk = await T(() => {
  const k = document.getElementById('hvorforKort');
  const r = (sel) => [...k.querySelectorAll(`${sel} .hk-rækker li`)].map((li) => `${li.querySelector('strong').textContent}: ${li.querySelector('.vished').textContent}`).join();
  const boks = k.querySelector('.hk-forveksles');
  return { fremme: r('.hk-tekst'), gemt: r('.hk-forveksles'), lukket: !boks.open && !boks.hidden };
});
tjek('kortet: antistof, mørkt stof og mørk energi står fremme med mærke', mk.fremme === 'Antistof: Fundet,Mørkt stof: Virkningen er målt,Mørk energi: Virkningen er målt', mk.fremme);
tjek('kortet: "Forveksles ofte med" er lukket og har de tre andre', mk.lukket && mk.gemt === 'Sort hul: Fundet,Neutrino: Fundet,Negativ masse: Kun en idé', JSON.stringify(mk));
await page.click('.hk-forveksles summary');
await page.waitForTimeout(200);
tjek('kortet: foldet ud er det stadig inde på skærmen', await T(() => { const r = document.getElementById('hvorforKort').getBoundingClientRect(); return document.querySelector('.hk-forveksles').open && r.top >= 0 && r.bottom <= innerHeight; }));
await page.click('.hvorfor-kort .hk-næste');
tjek('kortet: "Og hvorfor det?" går til "opdaget" uden rækker', await T(() => !document.querySelector('#hvorforKort .hk-tekst .hk-rækker') && document.querySelector('.hk-forveksles').hidden) && (await T(() => atomlabTest.hvorfor.vist())) === HVORFOR.opdaget.spørgsmål);
await page.keyboard.press('Escape');

// Links: "Hvorfor?"-kort, en skærm og et fænomen
await page.click('#ord-tunneleffekt button.hvorfor');
tjek('tunneleffekt: "Hvorfor?"-kortet åbner', (await T(() => atomlabTest.hvorfor.vist())) === HVORFOR.tunnel.spørgsmål);
await page.keyboard.press('Escape');
tjek('Esc lukker kortet, og man er stadig i Ordbogen', (await T(() => atomlabTest.hvorfor.vist())) === null && (await T(() => location.hash)) === '#ordbog');
await page.click('#ord-elektrolyt a[href="#batteri"]');
await page.waitForFunction(() => location.hash === '#batteri' && document.querySelector('#batteri:not(.skjult)'), null, { timeout: VENT, polling: 100 }).then(() => true, () => false).then((v) => tjek('elektrolyt: linket åbner Batteriet', v));
await T(() => { location.hash = '#ordbog'; });
await page.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'), null, { timeout: VENT, polling: 100 });
await page.click('#ord-hviddvaerg [data-gaa]');
await page.waitForFunction(() => location.hash === '#kosmos' && atomlabTest.kosmos.valgt() === 'hviddvaerg', null, { timeout: VENT, polling: 100 }).then(() => true, () => false).then((v) => tjek('hvid dværg: linket åbner fænomenet i Kosmos', v));

// Boblen: kun den korte tekst, og "Mere i Ordbogen ›" ved ord med mere, som åbner Ordbogen på ordet
await T(() => { location.hash = '#vaerksted'; });
await page.waitForFunction(() => document.querySelector('#vaerksted:not(.skjult)'), null, { timeout: VENT, polling: 100 });
await page.click('#knapHjælp');
const medMereId = await T((ider) => [...document.querySelectorAll('#hjælp .fagord')].find((k) => ider.includes(k.dataset.ord))?.dataset.ord, medMere.map((o) => o.id));
const udenMereId = await T((ider) => [...document.querySelectorAll('#hjælp .fagord')].find((k) => !ider.includes(k.dataset.ord))?.dataset.ord, medMere.map((o) => o.id));
await T((id) => document.querySelector(`#hjælp .fagord[data-ord="${id}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), udenMereId); // rulning lukker boblen
await page.click(`#hjælp .fagord[data-ord="${udenMereId}"]`);
tjek(`boblen for "${udenMereId}" (uden mere) har intet link`, (await T(() => atomlabTest.ord.vist())) && !(await T(() => atomlabTest.ord.link())));
await T((id) => document.querySelector(`#hjælp .fagord[data-ord="${id}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), medMereId); // rulning lukker boblen
await page.click(`#hjælp .fagord[data-ord="${medMereId}"]`);
const boble = await T(() => document.getElementById('ordforklaring').textContent);
const o = ORDBOG.find((x) => x.id === medMereId);
tjek(`boblen for "${medMereId}" viser kun den korte tekst og linket, ikke "Hvorfor?"`, boble === o.ord + o.tekst + 'Mere i Ordbogen ›' && (await T(() => atomlabTest.ord.link())), boble);
await page.click('#ordforklaring .ordforklaring-mere');
await page.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'), null, { timeout: VENT, polling: 100 }).catch(() => {});
const åbnet = await T((id) => { const li = document.getElementById(`ord-${id}`); const liste = document.getElementById('ordbogListe').getBoundingClientRect(); return { hash: location.hash, fremhævet: li.classList.contains('fremhævet'), top: Math.round(li.getBoundingClientRect().top - liste.top), hjælp: document.getElementById('hjælp').classList.contains('skjult') }; }, medMereId);
tjek(`"Mere i Ordbogen ›" åbner Ordbogen på "${medMereId}"`, åbnet.hash === '#ordbog' && åbnet.fremhævet && Math.abs(åbnet.top) < 12 && åbnet.hjælp, JSON.stringify(åbnet));

// Hjælpen i værkstedet har et link, og hjælpen lukker, når Ordbogen åbner
await T(() => { location.hash = '#vaerksted'; });
await page.waitForFunction(() => document.querySelector('#vaerksted:not(.skjult)'), null, { timeout: VENT, polling: 100 });
await page.click('#knapHjælp');
await page.click('#hjælp a[href="#ordbog"]');
await page.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'), null, { timeout: VENT, polling: 100 }).catch(() => {});
tjek('hjælpen: linket åbner Ordbogen og lukker hjælpen', (await T(() => location.hash)) === '#ordbog' && (await T(() => document.getElementById('hjælp').classList.contains('skjult'))));

// Layout: listen kan ses og rulles, og siden ruller ikke til siden. Pc-siden lukkes først: Den tegnede menuens 3D videre,
// mens hver ny side blev åbnet (tjekliste F).
await page.context().close();
const størrelser = [
  ['tablet-langs', { viewport: { width: 1180, height: 820 }, hasTouch: true }],
  ['tablet-højkant', { viewport: { width: 820, height: 1180 }, hasTouch: true }],
  ['tlf-højkant', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ['tlf-langs', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }],
];
for (const [navn, opsætning] of størrelser) {
  const p = await side(opsætning);
  const m = await p.evaluate(() => { const menu = document.getElementById('menu'); return { verdener: menu.querySelectorAll('.verden').length, rul: menu.scrollHeight - menu.clientHeight }; });
  tjek(`${navn}: menuen er en ring med 8 verdener og skal ikke rulles`, m.verdener === 8 && m.rul <= 1, JSON.stringify(m));
  await p.evaluate(() => { location.hash = '#ordbog'; });
  await p.waitForFunction(() => document.querySelector('#ordbog:not(.skjult)'), null, { timeout: VENT, polling: 100 });
  const l = await p.evaluate(() => {
    const liste = document.getElementById('ordbogListe').getBoundingClientRect();
    return { højde: Math.round(liste.height), bund: Math.round(liste.bottom), vindue: innerHeight, bredde: document.documentElement.scrollWidth, ind: innerWidth, fokus: document.activeElement?.id ?? null };
  });
  tjek(`${navn}: listen kan ses (${l.højde} px), og intet stikker ud til siden`, l.højde > 150 && l.bund <= l.vindue + 1 && l.bredde <= l.ind, JSON.stringify(l));
  tjek(`${navn}: søgefeltet får ikke fokus (tastaturet dækker ikke skærmen)`, l.fokus !== 'ordbogSøg', l.fokus);
  await p.screenshot({ path: `${UD}/${navn}.png` });
  await p.context().close();
}

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
