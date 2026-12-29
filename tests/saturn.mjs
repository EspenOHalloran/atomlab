// Prototypen til Solsystemet: Saturns ringe (grænser, mellemrum og tæthed), og at Saturn og månerne kan vises i Solsystemet
// uden fejl, med flybyen hele vejen rundt.
// Himlen er svagere end i Kosmos ved Saturn og i de andre fænomener i vores solsystem.
import { chromium, ADRESSE, ARGS, billedmappe, åbnTekst } from './hjaelp.mjs';
import { readdirSync } from 'node:fs';
import { ringVed, ringProfil, RINGE, MELLEMRUM } from '../js/data/ringe.js';
const UD = billedmappe('saturn');
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// Ringene (km fra Saturns centrum, docs/fakta-solsystemet.md)
const tau = (r) => ringVed(r).tau;
tjek('B-ringen er tættest (τ over 1 midt i)', tau(105000) > 1 && tau(105000) > tau(128000) && tau(105000) > tau(85000), tau(105000));
tjek('C-ringen og Cassini-delingen er tynde, men ikke tomme', tau(80000) > 0 && tau(80000) < 0.3 && tau(119800) > 0 && tau(119800) < 0.3, [tau(80000), tau(119800)]);
tjek('Encke- og Keeler-mellemrummet er tomme', tau(133584) === 0 && tau(136506) === 0);
tjek('mellem A- og F-ringen og uden for F-ringen er der intet', tau(138500) === 0 && tau(141500) === 0 && tau(66000) === 0);
tjek('D-ringen er næsten gennemsigtig', tau(70000) > 0 && tau(70000) < 0.02, tau(70000));
tjek('ringene ligger i rækkefølge uden overlap', RINGE.every((r, i) => r.ind < r.ud && (i === 0 || RINGE[i - 1].ud <= r.ind)) && MELLEMRUM.every((m) => m.ind > 122170 && m.ud < 136775));
// 8k-kort kun til de måner, hvor originalen er skarp nok (Saturns kilde er kun 4k)
const otteK = readdirSync(new URL('../billeder/solsystem/', import.meta.url)).filter((f) => f.endsWith('-8k.jpg') && !/^(mars|io|europa|ganymedes|callisto|maanen|venus|merkur|pluto)-/.test(f)).sort(); // (Mars, Merkur, Venus, Pluto, Jupiters måner og Månen har deres egne)
tjek('8k-kort til Enceladus, Tethys, Dione, Rhea og Iapetus (ikke Saturn, Mimas og Titan)', otteK.join() === 'dione-8k.jpg,enceladus-8k.jpg,iapetus-8k.jpg,rhea-8k.jpg,tethys-8k.jpg', otteK.join());
tjek('Cassini-delingen er ca. 4.600 km bred', Math.abs(RINGE.find((r) => r.navn === 'Cassini-delingen').ud - RINGE.find((r) => r.navn === 'Cassini-delingen').ind - 4600) < 50);
// Tætheden fra Cassinis måling (β Centauri, UVIS 2008, js/data/ringe-tau.js): kanterne og de skarpe træk ligger, hvor de skal
tjek('8.192 målte punkter fra D-ringen til F-ringen', ringProfil().length === 8192);
let bMaks = 0, bSum = 0, bN = 0;
for (let r = 99000; r < 108000; r += 10) { const t = tau(r); bMaks = Math.max(bMaks, t); bSum += t; bN++; }
tjek('midt i B-ringen er τ over 5 mange steder (i snit over 3)', bMaks > 5 && bSum / bN > 3, [bMaks, bSum / bN]);
tjek('B-ringens yderkant er skarp ved ca. 117.570 km', tau(117500) > 0.8 && tau(117680) < 0.02, [tau(117500), tau(117680)]);
tjek('Huygens-mellemrummet er tomt, og Huygens-ringen ved ca. 117.810 km er tæt', tau(117700) < 0.02 && tau(117810) > 0.5, [tau(117700), tau(117810)]);
tjek('A-ringens inderkant ved ca. 122.170 km', tau(122000) < 0.3 && tau(122350) > 0.5, [tau(122000), tau(122350)]);
tjek('C-ringen begynder ved ca. 74.490 km', tau(74300) < 0.01 && tau(75000) > 0.03, [tau(74300), tau(75000)]);
tjek('F-ringen står ved sin middelafstand (ca. 140.200 km), og uden for den er der intet', tau(140200) > 0.1 && tau(140350) === 0 && tau(140050) === 0, [tau(140200), tau(140350)]);

const b = await chromium.launch({ args: ARGS });
const side = async (adresse) => {
  const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await s.goto(adresse);
  await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
  return s;
};

// Saturn står i Solsystemets liste efter Jupiter
{
  const s = await side(`${ADRESSE}/?test#solsystem`);
  const ids = await s.evaluate(() => atomlabTest.solsystem.fænomener);
  tjek('Saturn står i listen efter Jupiter', ids.indexOf('saturn') === ids.indexOf('jupiter') + 1 && Boolean(await s.$('#solsystem .kosmos-valg[data-id="saturn"]')), JSON.stringify(ids));
  // Citatet af Huygens (med den latinske ordlyd, når musen holdes over)
  await s.click('#solsystem .kosmos-valg[data-id="saturn"]');
  // (rejseskiltet bygger Saturn først, når det er tegnet, så citatet kommer lidt efter trykket: vent på det)
  await s.waitForFunction(() => { const c = document.getElementById('solsystemCitat'); return c && !c.hidden && c.textContent.includes('Huygens'); }, null, { timeout: 15000 }).catch(() => {});
  const citat =await s.evaluate(() => { const c = document.getElementById('solsystemCitat'); return { vist: c && !c.hidden, tekst: c?.textContent ?? '', latin: c?.querySelector('.citat-tekst')?.title ?? '' }; });
  tjek('Saturn viser citatet af Huygens med den latinske ordlyd', citat.vist && citat.tekst.includes('Christiaan Huygens') && citat.latin.startsWith('Annulo cingitur'), JSON.stringify(citat));
  // Tågeskyerne: væk i vores solsystem (fx Årstiderne), med i fx Big Bang og igen uden for Kosmos
  await s.click('#solsystem .sol-klode[data-id="jorden"]');
  await s.click('#solsystemTræ button[data-id="aarstider"]');
  const iÅrstiderne = await s.evaluate(() => atomlabTest.solsystem.tåger());
  const støvÅrstider = await s.evaluate(() => atomlabTest.solsystem.rumstøv());
  await s.evaluate(() => { location.hash = '#kosmos'; });
  await s.waitForFunction(() => document.querySelector('#kosmos:not(.skjult)'));
  await s.evaluate(() => atomlabTest.kosmos.vælg('bigbang'));
  const iBigBang = await s.evaluate(() => atomlabTest.kosmos.tåger());
  tjek('himlen: svagere i Årstiderne, fuld i Big Bang', !iÅrstiderne && iBigBang, JSON.stringify([iÅrstiderne, iBigBang]));
  const støvBigBang = await s.evaluate(() => atomlabTest.kosmos.rumstøv());
  tjek('rumstøvet: væk i Årstiderne, med i Big Bang', !støvÅrstider && støvBigBang, JSON.stringify([støvÅrstider, støvBigBang]));
  await s.context().close();
}

// Visningerne, månerne, modlys og flybyen
{
  const s = await side(`${ADRESSE}/?test#solsystem`);
  // "Start flyby" er grå, indtil månernes kort er hentet på forhånd (før gav det et hak, når flybyen startede)
  const vedÅbning = await s.evaluate(async () => {
    document.querySelector('#solsystem .kosmos-valg[data-id="saturn"]').click();
    while (atomlabTest.solsystem.valgt() !== 'saturn') await new Promise(requestAnimationFrame); // efter rejseskiltet
    const k = [...document.querySelectorAll('#solsystemBjælke button')].find((b) => b.textContent.includes('Start flyby'));
    return k && { tekst: k.textContent.trim(), grå: k.disabled };
  });
  tjek('lige efter åbning: "Start flyby" er grå med "henter kort"', vedÅbning?.grå && /henter kort/.test(vedÅbning.tekst), JSON.stringify(vedÅbning));
  const måneKort = ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus'].map((m) => `${m}-2k.jpg`);
  const klar = await s.waitForFunction(() => [...document.querySelectorAll('#solsystemBjælke button')].some((b) => b.textContent.trim() === '▶ Start flyby' && !b.disabled), null, { timeout: 30000, polling: 200 }).then(() => true, () => false);
  const hentetFør = await s.evaluate(() => atomlabTest.solsystem.fænomen().billeder());
  tjek('"Start flyby" bliver aktiv, når alle syv månekort er hentet på forhånd', klar && måneKort.every((n) => n in hentetFør), JSON.stringify(hentetFør));
  const knapper = async () => s.evaluate(() => atomlabTest.solsystem.knapper());
  const knapperNu = await knapper();
  tjek('bjælken: "▶ Start flyby", og Styr-boksen: kontakterne Modlys og Navne (stederne står i træet)', JSON.stringify(knapperNu) === JSON.stringify(['▶ Start flyby', 'Modlys', 'Navne']) && JSON.stringify(await s.evaluate(() => atomlabTest.solsystem.styr().map((x) => x.slags))) === '["kontakt","kontakt"]', JSON.stringify(knapperNu));
  const træ = await s.evaluate(() => atomlabTest.solsystem.træ());
  // (Under Saturns steder står forsøget "Under isen" og dens tur, spor Måner M2-M3)
  tjek('træet: "▶ Flyby · 10 stop" øverst, så Saturn, Ringene, Måner og alle syv måner', træ.map((p) => p.id).slice(0, 11).join() === 'tur,saturn,ringe,maaner,mimas,enceladus,tethys,dione,rhea,titan,iapetus' && træ[0].navn.includes('Flyby · 10 stop') && træ[1].valgt, JSON.stringify(træ.map((p) => p.id)));
  tjek('Saturn: teksten om skyggerne', /skygge/.test(await s.textContent('#solsystemTekst')));
  tjek('Saturn: svag himmel (som i Solsystemet)', !(await s.evaluate(() => atomlabTest.solsystem.tåger())));
  const satSide = await s.evaluate(() => atomlabTest.solsystem.side());
  tjek('Saturns side handler om Saturn og peger videre til ringene og månerne (de har deres egne sider)', /fladtrykt/.test(satSide.tekst) && !/Huygens|tigerstriber/.test(satSide.tekst) && ['ringe', 'enceladus', 'titan'].every((id) => satSide.knapper.some((k) => k.mål === id)) && satSide.sidst === 'Ærligt talt', JSON.stringify(satSide.bokse));
  await s.screenshot({ path: UD + '/1-saturn.png' });
  // Piletasterne drejer kameraet
  const før = await s.evaluate(() => atomlabTest.solsystem.kamera());
  await s.keyboard.down('ArrowLeft');
  await s.waitForTimeout(700);
  await s.keyboard.up('ArrowLeft');
  const efter = await s.evaluate(() => atomlabTest.solsystem.kamera());
  tjek('piletasterne drejer kameraet', Math.hypot(efter[0] - før[0], efter[2] - før[2]) > 0.5, JSON.stringify([før, efter]));
  // Månerne: de syv største, og et tryk på en måne
  const hop = async () => { await s.evaluate(() => atomlabTest.solsystem.fænomen().hop()); await s.waitForTimeout(300); };
  await s.click('#solsystemTræ button[data-sted="maaner"]');
  await hop();
  tjek('Månerne: teksten om de syv største og tallet "Kendte måner"', /Saturns syv største måner/.test(await s.textContent('#solsystemTekst')) && (await s.evaluate(() => atomlabTest.solsystem.side().tal[0])) === 'Kendte måner');
  await s.screenshot({ path: UD + '/2-maanerne.png' });
  // Iapetus: i den rigtige afstand, men stadig i billedet, når oversigten åbnes, og Titans bane fylder det samme som før
  const iap = await s.evaluate(() => { const f = atomlabTest.solsystem.fænomen(), r = document.querySelector('#solsystemVindue').getBoundingClientRect(); return { p: f.månePlads('Iapetus'), r: [r.left, r.top, r.right, r.bottom], navne: f.navne(), afstand: f.tur().afstand, bane: f.bane('iapetus') }; });
  tjek('Månerne: Iapetus er i billedet med navn, og overblikket står i samme afstand som før (380)', iap.p.x > iap.r[0] && iap.p.x < iap.r[2] && iap.p.y > iap.r[1] && iap.p.y < iap.r[3] && iap.navne.includes('iapetus') && Math.abs(iap.afstand - 380) < 1, JSON.stringify(iap));
  tjek('Iapetus: 3,56 mio. km fra Saturn, og banen hælder 15-16° mod ringene', Math.abs(iap.bane.km - 3561700) < 100 && iap.bane.hældning > 15 && iap.bane.hældning < 16, JSON.stringify(iap.bane));
  // Knappen "Navne" (js/solsystem/navne.js): slået fra skjules navnene, men man kan stadig trykke på månerne
  const navne = () => s.evaluate(() => atomlabTest.solsystem.fænomen().navne());
  const navneKnap = '#solsystemStyr .kontakt:has-text("Navne")';
  await s.click('#solsystemStyr > summary'); // foldet sammen fra start (22. december 2026)
  tjek('Månerne: "Navne" er slået til, og navnene står over månerne', (await s.$eval(navneKnap, (k) => k.classList.contains('til'))) && (await navne()).length >= 5, JSON.stringify(await navne()));
  await s.click(navneKnap);
  await s.waitForTimeout(200);
  tjek('"Navne" slået fra: navnene er væk, og valget er gemt', (await navne()).length === 0 && (await s.evaluate(() => localStorage.getItem('atomlabNavne'))) === 'fra', JSON.stringify(await navne()));
  let p = await s.evaluate(() => atomlabTest.solsystem.fænomen().månePlads('Dione'));
  await s.mouse.click(p.x, p.y);
  await s.waitForTimeout(400);
  tjek('et tryk på Dione flyver derhen og viser Diones side og underteksten', /Dione/.test(await s.textContent('#solsystemTekst')) && (await s.evaluate(() => atomlabTest.solsystem.fase()?.titel)) === 'Dione' && (await s.evaluate(() => atomlabTest.solsystem.fænomen().visning())) === 'dione', await s.textContent('#solsystemTekst'));
  await hop();
  await s.click('#solsystemTræ button[data-sted="maaner"]');
  await hop();
  p = await s.evaluate(() => atomlabTest.solsystem.fænomen().månePlads('Enceladus'));
  await s.mouse.click(p.x, p.y);
  await s.waitForTimeout(400);
  tjek('et tryk på Enceladus flyver derhen', (await s.evaluate(() => atomlabTest.solsystem.fænomen().visning())) === 'enceladus');
  await hop();
  // Tæt på Enceladus er hele systemet gjort større (rejsen), og kameraet er få måneradier væk (252 km = 0,0252 enheder)
  const tæt = await s.evaluate(() => atomlabTest.solsystem.fænomen().tur());
  tjek('ved Enceladus: systemet er skaleret, og kameraet er tæt på', tæt.skala > 5 && tæt.afstand > 0.0252 && tæt.afstand < 0.0252 * 12, JSON.stringify(tæt));
  // S3: Enceladus' rigtige form (Bland m.fl. 2019, ellipsoiden ca. 256,6 × 251,4 × 248,3 km), og fontænerne starter på overfladen
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().form('enceladus'), null, { timeout: 15000 }).catch(() => {});
  const form = await s.evaluate(() => atomlabTest.solsystem.fænomen().form('enceladus'));
  tjek('Enceladus har sin form: længst mod og væk fra Saturn, kortest mellem polerne', form && form.mod > 254 && form.væk > 254 && form.tværs > 249 && form.tværs < 254 && form.nord < 250.5 && form.syd < 250.5, JSON.stringify(form));
  tjek('Enceladus: fontænerne starter på overfladen ved sydpolen (247-251 km fra midten)', form?.kilder && form.kilder.lav > 247 && form.kilder.høj < 251, JSON.stringify(form?.kilder));
  await s.screenshot({ path: UD + '/3-enceladus.png' });
  // S3b: Mimas, Tethys, Dione og Rhea har deres form (Gaskell 2013 og SPC-modellen af Rhea): længst mod Saturn, kortest
  // mellem polerne. Retningen: Herschel (Mimas, 1,6° S, 112° V) og Odysseus (Tethys, 33° N, 129° V) er lavere end
  // stedet spejlet over til østsiden.
  const krater = { mimas: [[-1.6, -112.4], [-1.6, 112.4]], tethys: [[32.8, -128.9], [32.8, 128.9]], dione: [], rhea: [] };
  for (const id of Object.keys(krater)) {
    await s.click(`#solsystemTræ button[data-sted="${id}"]`);
    await hop();
    await s.waitForFunction((id) => atomlabTest.solsystem.fænomen().form(id), id, { timeout: 15000 }).catch(() => {});
    const f = await s.evaluate(([id, p]) => atomlabTest.solsystem.fænomen().form(id, p), [id, krater[id]]);
    tjek(`${id} har sin form: længst mod Saturn, kortest mellem polerne`, f && f.mod > f.tværs + 2 && f.væk > f.tværs && f.nord < f.mod - 2 && f.syd < f.mod - 2, JSON.stringify(f));
    if (krater[id].length) tjek(`${id}: det store krater ligger mod vest (lavere end stedet spejlet mod øst)`, f && f.punkter[0] < f.punkter[1] - 2, JSON.stringify(f?.punkter));
  }
  // Iapetus: fladtrykt, og bjergryggen ligger på ækvator i den mørke side (184° Ø), men ikke i den lyse (90° Ø)
  await s.click('#solsystemTræ button[data-sted="iapetus"]');
  await hop();
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().form('iapetus'), null, { timeout: 15000 }).catch(() => {});
  const iForm = await s.evaluate(() => atomlabTest.solsystem.fænomen().form('iapetus', [[0, -176], [6, -176], [0, 90], [6, 90]]));
  tjek('Iapetus: ca. 34 km kortere fra midten til polen end til ækvator', iForm && iForm.tværs - iForm.nord > 30 && iForm.tværs - iForm.nord < 37, JSON.stringify(iForm));
  tjek('Iapetus: ryggen er 15-20 km høj i den mørke side og er der ikke i den lyse', iForm && iForm.punkter[0] - iForm.punkter[1] > 15 && iForm.punkter[0] - iForm.punkter[1] < 21 && Math.abs(iForm.punkter[2] - iForm.punkter[3]) < 1, JSON.stringify(iForm?.punkter));
  tjek('Iapetus: siden siger, at ryggens oprindelse er ukendt', /Det ved man ikke/.test(await s.textContent('#solsystemTekst')) && /mest sandsynlige/.test(await s.textContent('#solsystemTekst')));
  await s.click('#solsystemTræ button[data-sted="saturn"]');
  await hop();
  const ude = await s.evaluate(() => atomlabTest.solsystem.fænomen().tur());
  tjek('tilbage ved Saturn: ingen skalering', ude.skala === 1, JSON.stringify(ude));
  // Ringene fra træet: som stoppet på flybyen (kameraet glider udad over ringene)
  await s.click('#solsystemTræ button[data-sted="ringe"]');
  await hop();
  tjek('Ringene i træet: kameraet flyver hen over ringene, og panelet og underteksten viser dem', (await s.evaluate(() => atomlabTest.solsystem.fænomen().visning())) === 'ringe' && (await s.textContent('#solsystemNavn')) === 'Ringene' && /Cassini-delingen/.test(await s.textContent('#solsystemTekst')));
  for (const [navn, ord] of [['Enceladus', /tigerstriber/], ['Titan', /dis/]]) {
    await s.click(`#solsystemTræ button[data-sted="${navn.toLowerCase()}"]`);
    await hop();
    tjek(`${navn}: teksten skifter`, ord.test(await s.textContent('#solsystemTekst')));
    if (navn === 'Titan') tjek('Titan: knappen "Under disen"', (await knapper()).some((k) => k.startsWith('Under disen')));
    // (Titans dis udefra, 15. december 2026: brugeren spurgte, hvad den blå ring er)
    if (navn === 'Titan') tjek('Titan: emnet "Hvad er den blå ring?" forklarer det løse lag ca. 500 km oppe', /Hvad er den blå ring\?[\s\S]*500 km/.test(await s.textContent('#solsystemTekst')));
    if (navn === 'Titan') {
      // Knappen i teksten slår kontakten til, og emnet om overfladen folder sig ud
      await åbnTekst(s);
      await s.evaluate(() => { for (const d of document.querySelectorAll('#solsystemTekst details')) d.open = false; });
      await s.evaluate(() => { const e = [...document.querySelectorAll('#solsystemTekst details.side-emne')].find((d) => d.dataset.kontakt === 'Under disen'); e.open = true; });
      await s.click('#solsystemTekst .side-kontakt[data-kontakt="Under disen"]');
      tjek('Titan: knappen "Under disen" i teksten slår kontakten til', (await s.evaluate(() => atomlabTest.solsystem.styr().find((x) => x.navn.startsWith('Under disen')).til)));
      await s.click('#solsystemTekst .side-kontakt[data-kontakt="Under disen"]');
    }
    await s.click('#solsystemStyr .kontakt:has-text("Modlys")');
    await s.waitForTimeout(800);
    await s.screenshot({ path: `${UD}/${navn.toLowerCase()}-modlys.png` });
    await s.click('#solsystemStyr .kontakt:has-text("Modlys")');
  }

  // Under pause flyver kameraet stadig (rejsen kører uden for fænomenets ur, U2): et tryk på Mimas i træet
  await s.click('#solsystemTid button[data-tid="pause"]');
  await s.click('#solsystemTræ button[data-sted="mimas"]');
  const fløj = await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().tur().flyver, null, { timeout: 30000, polling: 200 }).then(() => true, () => false);
  tjek('under pause flyver kameraet stadig hen til Mimas (uden at spole)', fløj && (await s.evaluate(() => atomlabTest.solsystem.fænomen().visning())) === 'mimas' && (await s.evaluate(() => atomlabTest.solsystem.pause())));
  await s.click('#solsystemTid button[data-tid="spil"]');

  // Flybyen: ti stop med en undertekst og prikker, og "Næste" hele vejen til Iapetus. Den startes fra træet.
  await s.click('#solsystemTræ button[data-sted="saturn"]');
  await hop();
  await s.click('#solsystemTræ button[data-tur]');
  tjek('flybyen startes fra træet, og punktet lyser', (await s.evaluate(() => atomlabTest.solsystem.træ()))[0].valgt && (await s.evaluate(() => atomlabTest.solsystem.fænomen().tur().trin)) === 0);
  const titler = [];
  for (let i = 0; i < 10; i++) {
    await hop();
    titler.push(await s.evaluate(() => [document.querySelector('.undertekst.fase')?.textContent ?? '', document.querySelectorAll('.undertekst.fase .ut-trin button').length, atomlabTest.solsystem.fænomen().tur().trin]));
    if (i === 2) await s.screenshot({ path: UD + '/4-flyby-ringene.png' });
    if (i === 3) {
      // "‹" går et stop tilbage (til ringene), og en prik springer frem igen
      await s.click('#solsystemBjælke button:has-text("‹")');
      await hop();
      tjek('flybyen: "‹" går tilbage til ringene', (await s.evaluate(() => [atomlabTest.solsystem.fænomen().visning(), atomlabTest.solsystem.fænomen().tur().trin].join())) === 'ringe,2');
      await s.click('#solsystemVindue .ut-trin button:nth-child(4)');
      await hop();
      tjek('flybyen: en prik springer til Mimas', (await s.evaluate(() => [atomlabTest.solsystem.fænomen().visning(), atomlabTest.solsystem.fænomen().tur().trin].join())) === 'mimas,3');
    }
    if (i < 9) await s.click('#solsystemBjælke button:has-text("Næste")');
  }
  const forventet = ['Saturn og de store måner', 'Saturn', 'Hen over ringene', 'Mimas', 'Enceladus', 'Tethys', 'Dione', 'Rhea', 'Titan', 'Iapetus'];
  tjek('flybyen: ti stop i rækkefølge med prikker', titler.every(([t, prikker], i) => t.includes(forventet[i]) && prikker === 10), JSON.stringify(titler.map((x) => [x[0].slice(0, 30), x[1], x[2]])));
  tjek('flybyen: knapperne under turen', titler.slice(0, 9).every(([, , trin]) => trin !== null) && titler[9][2] === null, JSON.stringify(titler.map((x) => x[2])));
  await s.screenshot({ path: UD + '/5-flyby-iapetus.png' });
  // Billederne (S1 i docs/plan-saturn-kvalitet.md): tests henter 2k, og månernes gråtonekort har kun én kanal
  await s.waitForFunction((navne) => navne.every((n) => n in atomlabTest.solsystem.fænomen().billeder()), måneKort, { timeout: 30000 }).catch(() => {});
  const hentet = await s.evaluate(() => atomlabTest.solsystem.fænomen().billeder());
  tjek('billederne: 2k i tests, månerne med én kanal og Saturn i farver', måneKort.every((n) => hentet[n] === 'én kanal') && hentet['saturn-2k.jpg'] === 'farver', JSON.stringify(hentet));
  const slut = await knapper();
  tjek('efter flybyen ved Iapetus: de almindelige knapper (uden "Under disen")', slut.includes('▶ Start flyby') && !slut.some((k) => k.startsWith('Under disen')) && /Turen er slut/.test(await s.textContent('#solsystemForklaring')), JSON.stringify(slut));
  // ✕ (stop flyby) midt i turen fjerner underteksten
  await s.click('#solsystemBjælke button:has-text("Start flyby")');
  await hop();
  await s.click('#solsystemBjælke button[aria-label="Stop flyby"]');
  await s.waitForTimeout(300);
  tjek('✕ stopper flybyen og fjerner underteksten', !(await s.evaluate(() => document.querySelector('.undertekst.fase'))) && (await knapper()).includes('▶ Start flyby'));
  tjek('"Navne" er stadig slået fra efter flybyen', (await navne()).length === 0);
  // Valget huskes efter genindlæsning, og navnene kommer igen, når knappen slås til
  await s.reload();
  await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)') && atomlabTest.solsystem.valgt() === 'overblik');
  await s.evaluate(() => atomlabTest.solsystem.vælg('saturn')); // Solsystemet åbner på overblikket (forsiden)
  await s.click('#solsystemTræ button[data-sted="maaner"]');
  await hop();
  tjek('efter genindlæsning: "Navne" er stadig slået fra', !(await s.$eval(navneKnap, (k) => k.classList.contains('til'))) && (await navne()).length === 0);
  await s.click('#solsystemStyr > summary'); // (lukket igen efter genindlæsningen)
  await s.click(navneKnap);
  await s.waitForFunction(() => atomlabTest.solsystem.fænomen().navne().length >= 5, null, { timeout: 10000, polling: 100 }).catch(() => {});
  tjek('"Navne" slået til igen: navnene kommer tilbage', (await navne()).length >= 5 && (await s.evaluate(() => localStorage.getItem('atomlabNavne'))) === 'til', JSON.stringify(await navne()));
  await s.context().close();
}

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0);
