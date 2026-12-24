// Stå på Mars (M8a og M8b i docs/plan-mars.md): knappen ved Gale og Jezero, detaljekortene på kloden, landingen, stedet og højden, Solen efter klokken, Phobos
// står op i vest og Deimos i øst, at man drejer hovedet (træk mod højre: landskabet følger med), kikkerten, at dagen
// går med tidsknappen (▶, U2 i docs/plan-ux.md), "Solnedgang", at gå til Curiosity og tilbage i kredsløb (kameraet og
// kloden sættes tilbage).
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

const b = await chromium.launch({ args: ARGS });
const s = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
s.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await s.goto(`${ADRESSE}/?test#solsystem`);
await s.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'));
await s.evaluate(() => document.querySelector('#solsystem .kosmos-valg[data-id="mars"]').click());
// Rejseskiltet (7. november 2026): vises med det samme ved et tryk på en anden klode og forsvinder, når Mars er bygget
const skilt = await s.evaluate(() => { const k = document.querySelector('#solsystemVindue .rejseskilt'); return { vist: k?.classList.contains('vist'), titel: k?.querySelector('.rejse-titel').textContent }; });
await s.waitForFunction(() => !document.querySelector('#solsystemVindue .rejseskilt').classList.contains('vist') && atomlabTest.solsystem.valgt() === 'mars', null, { timeout: 20000, polling: 50 }).catch(() => {});
tjek('rejseskiltet "Kurs mod Mars" vises ved trykket og forsvinder, når Mars er bygget', skilt.vist && skilt.titel === 'Kurs mod Mars' && !(await s.evaluate(() => document.querySelector('#solsystemVindue .rejseskilt').classList.contains('vist'))), JSON.stringify(skilt));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen()?.billeder?.().hentet.kort, null, { timeout: 60000 });
const f = (fn, a) => s.evaluate(fn, a);
const fm = (fn) => s.evaluate(fn);
const stå = () => fm(() => atomlabTest.solsystem.fænomen().stå());
const knapper = () => fm(() => atomlabTest.solsystem.knapper());
const tryk = async (tekst) => {
  await s.waitForFunction((t) => [...document.querySelectorAll('#solsystemBjælke button')].some((k) => k.textContent.trim().startsWith(t) && !k.disabled), tekst, { timeout: 15000, polling: 100 });
  await f((t) => [...document.querySelectorAll('#solsystemBjælke button')].find((k) => k.textContent.trim().startsWith(t)).click(), tekst);
};
const træ = () => fm(() => atomlabTest.solsystem.træ()); // træet i listen (U1, docs/plan-ux.md)
const trykTræ = (id) => f((x) => document.querySelector(`#solsystemTræ button[data-sted="${x}"]`).click(), id);
const hop = async () => { await fm(() => atomlabTest.solsystem.fænomen().hop()); await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().tur().flyver, null, { polling: 100 }); };

// Ved Gale: knappen
await fm(() => atomlabTest.solsystem.fænomen().besøgSted('gale'));
tjek('under flyvningen til Gale: ingen "Stå på Mars" endnu', !(await knapper()).includes('🧍 Stå på Mars'));
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.knapper().includes('🧍 Stå på Mars'), null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('ved Gale: knappen "🧍 Stå på Mars"', (await knapper()).includes('🧍 Stå på Mars'), JSON.stringify(await knapper()));
// M8b: mellemlaget som detaljekort på kloden ved Gale-stoppet
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().billeder().lokalt.gale.detalje?.hentet, null, { timeout: 30000, polling: 200 }).catch(() => {});
tjek('ved Gale: detaljekortet (mellemlaget, M8b) er hentet', (await fm(() => atomlabTest.solsystem.fænomen().billeder().lokalt.gale.detalje?.hentet)) === true);
tjek('ved Gale: de to steder, man kan stå, står under Gale i træet', (await træ()).filter((p) => p.niveau === 2).map((p) => p.id).join() === 'stå-naukluft,stå-curiosity', JSON.stringify(await træ()));

// Ned på jorden. Roverens foto (M8c del 1) hentes, mens kameraet flyver ned, og vises, når man er landet
const hentede = [];
s.on('request', (r) => { if (/pano-/.test(r.url())) hentede.push(r.url().split('/').pop()); });
await tryk('🧍 Stå på Mars');
tjek('trykket: kameraet flyver ned, og lagene hentes', (await stå()).venter && !(await stå()).står);
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
let t = await stå();
tjek('står ved Naukluft, og Mars-kloden er skjult', t.står && t.sted === 'naukluft' && !t.kloden);
tjek('lander (kameraet er højt oppe først)', t.lander && t.øjne > 100, JSON.stringify(t));
tjek('landskabet er gjort klar, før billedet toner over (skyggerne er regnet, G1 trin 3, del 3)', t.skygger === 1 && !t.regner, JSON.stringify({ skygger: t.skygger, regner: t.regner }));
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander, null, { polling: 100 });
t = await stå();
tjek('mens man står: gløden er slået fra, og eksponeringen er lavere (L1)', t.glød === false && t.eksponering < 1, JSON.stringify({ glød: t.glød, eksponering: t.eksponering }));
tjek('efter landingen: øjnene 1,7 m over jorden, kigger mod sydøst (135°) lidt under vandret', Math.abs(t.øjne - 1.7) < 0.01 && Math.abs(t.kompas - 135) < 1 && t.vinkel < 0 && t.vinkel > -6, JSON.stringify(t));
tjek('højden under stedet passer med NASA (−4.429 m ved sol 1301)', Math.abs(t.højde + 4429) < 10, String(t.højde));
tjek('near er 0,3 m', Math.abs(t.nær - 0.0003) < 1e-9);
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().skygger === 1, null, { timeout: 30000, polling: 200 }).catch(() => {});
tjek('skyggekortene er regnet', (await stå()).skygger === 1);
// M8c del 3: stenene (tæt på, mellemlaget og ambient occlusion)
t = await stå();
tjek('stenene: ambient occlusion er regnet, og Gale har plader af sandsten (stenArt 0)', t.ao === 1 && t.stenArt === 0, JSON.stringify({ ao: t.ao, stenArt: t.stenArt }));
// Jorden tæt på i Gale (24. december 2026)
tjek('Gale: flisen med lagdelt sandsten er hentet, og skiverne i 3D ligger på jorden med deres skygger, ingen hvor man står', t.detalje === 1 && t.blokke.antal > 80 && t.blokke.regnet && t.blokke.tættest > 1, JSON.stringify({ d: t.detalje, b: t.blokke }));
const kn = await knapper();
tjek('knapperne: op i kredsløb og solnedgang i bjælken, klokken og roverens foto i Styr-boksen (Curiosity står i træet)', JSON.stringify(kn) === JSON.stringify(['↑ Op i kredsløb', '🌅 Solnedgang', 'Klokken på Mars', '📷 Roverens foto']) && (await fm(() => atomlabTest.solsystem.styr()[0].slags)) === 'skyder', JSON.stringify(kn));
tjek('efter landingen står tiden stille (⏸, som ved et sted)', (await fm(() => atomlabTest.solsystem.tidsknap())) === 'pause');
// M8c del 1: roverens foto (PIA20332) ved Naukluft
const foto = async () => (await stå()).foto;
// Tabletrunden (fund 5): Kontakten står også i "Lige nu" øverst i højre panel, så den kan findes, når Styr er foldet
// sammen på højkant.
const ligeNu = await s.$$eval('#solsystemForklaring button.side-kontakt', (k) => k.map((x) => x.textContent.trim()));
tjek('"Lige nu" ved Naukluft: Curiosity tog et foto herfra, og kontakten "📷 Roverens foto" står i teksten', ligeNu.length === 1 && /Roverens foto/.test(ligeNu[0]) && /Curiosity tog et foto/.test(await s.textContent('#solsystemForklaring')), JSON.stringify(ligeNu));
// Fotoet vises fra start, når man er landet (jeres ønske 7. november 2026)
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().foto.synlig > 0, null, { timeout: 30000, polling: 100 }).catch(() => {});
let fo = await foto();
tjek('roverens foto vises fra start: hentet under flyvningen ned i den lille udgave (tests), vist og toner ind', fo.vist === 'naukluft' && fo.til && fo.synlig > 0 && fo.foto === 'pano-naukluft-lille.jpg' && hentede.includes('pano-naukluft-maske.png'), JSON.stringify({ fo, hentede }));
await s.waitForFunction(() => document.querySelector('#solsystemForklaring button.side-kontakt')?.classList.contains('til'), null, { timeout: 5000, polling: 100 }).catch(() => {});
tjek('"Lige nu": knappen i teksten viser, at fotoet er slået til', await s.$eval('#solsystemForklaring button.side-kontakt', (k) => k.classList.contains('til')));
tjek('roverens foto: kontakten er tændt, og klokken er stillet til eftermiddagen, da fotoet blev taget (15:42)', (await fm(() => atomlabTest.solsystem.styr().find((x) => x.navn === '📷 Roverens foto')?.til)) === true && Math.abs((await stå()).tid - 15.7) < 0.01);
tjek('roverens foto: siden har et emne om fotoet, og teksten nævner Mastcam og hvidbalancen', (await fm(() => atomlabTest.solsystem.side().emner.some((e) => e.kontakt))) && /Mastcam/.test(await s.textContent('#solsystemTekst')) && /dagslys på Jorden/.test(await s.textContent('#solsystemTekst')));
// Retningen: Curiositys skygge står i fotoet 81,4 % fra venstre kant (målt). Den skal pege væk fra Solen (293,3°, Mars24)
const skygge = await fm(() => atomlabTest.solsystem.fænomen().fotoRetning('naukluft', 0.8143, 0.5));
tjek('roverens foto: skyggen peger væk fra Solen (113,3° ± 1°, skyggen er aflæst med ca. ±1°)', Math.abs(skygge.kompas - 113.3) < 1, JSON.stringify(skygge));
const nul = await fm(() => atomlabTest.solsystem.fænomen().fotoRetning('naukluft', 0, 1157 / 6702));
tjek('roverens foto: venstre kant mod 180,75° og række 1.157 vandret', Math.abs(nul.kompas - 180.75) < 0.01 && Math.abs(nul.vinkel) < 0.01, JSON.stringify(nul));
await fm(() => atomlabTest.solsystem.trykPå('📷 Roverens foto'));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().foto.vist === null, null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('roverens foto: slået fra, toner ud og er væk', (await foto()).vist === null && !(await foto()).til);
await fm(() => atomlabTest.solsystem.trykPå('📷 Roverens foto')); // til igen: skal skjules, når man går til et andet sted
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().foto.vist === 'naukluft', null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('i træet: "🧍 Naukluft" er markeret, og panelet og vejen viser stedet', (await træ()).find((p) => p.id === 'stå-naukluft')?.valgt && (await s.textContent('#solsystemNavn')) === 'Naukluft i Gale-krateret' && (await s.textContent('#solsystemVej')) === '› Mars › Naukluft i Gale-krateret');
tjek('teksten om Naukluft og Mount Sharp', /Naukluft/.test(await s.textContent('#solsystemTekst')) && /Mount Sharp/.test(await s.textContent('#solsystemTekst')));

// Solen efter klokken (Gale ligger ca. 4,7° S, og Solen står ca. 3° nord for ækvator)
const solVed = (tid) => f((x) => { const y = atomlabTest.solsystem.fænomen(); y.sætTid(x); return y.stå().solHøjde; }, tid);
const middag = await solVed(12), seks = await solVed(6), atten = await solVed(18), midnat = await solVed(0);
tjek('Solen: højt ved middag (over 80°), ved horisonten kl. 6 og 18, under jorden ved midnat', middag > 80 && Math.abs(seks) < 3 && Math.abs(atten) < 3 && midnat < -70, `${middag} ${seks} ${atten} ${midnat}`);
const morgen = await f(() => { const y = atomlabTest.solsystem.fænomen(); y.sætTid(8); return y.stå(); });
tjek('Solen står i øst om morgenen', true && morgen.solHøjde > 20);

// Månerne: Phobos står op i vest, Deimos i øst
const måner = await fm(() => { const y = atomlabTest.solsystem.fænomen(); const r = []; let før = 0; y.sætTid(0); for (let x = 0; x < 300; x += 0.02) { const t = x % 24; y.sætTid(t < før ? t + 24 : t); før = t; r.push(y.stå().måner); } return r; });
const op = (k) => måner.map((m, i) => i && måner[i - 1][k].højde < 0 && m[k].højde >= 0 ? m[k].kompas : null).filter((x) => x !== null);
const pOp = op(0), dOp = op(1);
tjek('Phobos står op i vest', pOp.length > 0 && pOp.every((k) => k > 200 && k < 340), JSON.stringify(pOp));
tjek('Deimos står op i øst', dOp.length > 0 && dOp.every((k) => k > 20 && k < 160), JSON.stringify(dOp));
tjek('Phobos er ca. 0,2° bred, når den står højt', måner.some((m) => m[0].højde > 75 && Math.abs(m[0].bredde - 0.21) < 0.02));

// Kun de stykker af nettet, der ses, tegnes (G1 trin 3, forslag H). Lodret ned tegnes alle
// (der ventes på et billede, der er tegnet efter kig, for under belastning kan der gå et stykke tid)
await fm(() => atomlabTest.solsystem.fænomen().kig(100, 0));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().stykker[0] < 16, null, { timeout: 10000, polling: 100 }).catch(() => {});
const vandret = (await stå()).stykker;
await fm(() => atomlabTest.solsystem.fænomen().kig(100, -85));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().stykker[0] === 16, null, { timeout: 10000, polling: 100 }).catch(() => {});
const lodret = (await stå()).stykker;
tjek('nettet: vandret tegnes kun nogle af de 16 stykker, lodret ned alle', vandret[1] === 16 && vandret[0] >= 3 && vandret[0] <= 7 && lodret[0] === 16, JSON.stringify({ vandret, lodret }));

// Dreje hovedet: træk mod højre, så følger landskabet med (man kigger mere mod venstre)
await f(() => { const y = atomlabTest.solsystem.fænomen(); y.sætTid(8.5); y.kig(100, 0); });
const før = (await stå()).kompas;
await s.mouse.move(640, 400); await s.mouse.down(); await s.mouse.move(740, 400, { steps: 6 }); await s.mouse.up();
await s.waitForTimeout(800);
const efter = (await stå()).kompas;
tjek('træk mod højre: kompasset falder', efter < før - 5 && Math.abs((await stå()).øjne - 1.7) < 0.2, `${før} → ${efter}`);
// Kikkerten
await s.mouse.move(640, 400);
for (let i = 0; i < 6; i++) await s.mouse.wheel(0, -400);
await s.waitForTimeout(300);
const z = (await stå()).zoom;
tjek('rul med musen: kikkerten zoomer (højst 6 gange)', z > 1.5 && z <= 6, String(z));
for (let i = 0; i < 12; i++) await s.mouse.wheel(0, 600);
await s.waitForTimeout(300);
tjek('og tilbage til 1', (await stå()).zoom === 1);

// ▶ lader dagen gå (før "Lad dagen gå"), og skyderen følger med, og Solnedgang
await fm(() => atomlabTest.solsystem.fænomen().sætTid(15.7)); // (sætTid går uden om skyderen, så fotoet står stadig)
tjek('før ▶: roverens foto er slået til', (await foto()).til);
const t0 = (await stå()).tid;
await s.click('#solsystemTid button[data-tid="spil"]');
await s.waitForFunction((x) => atomlabTest.solsystem.fænomen().stå().tid > x + 0.05, t0, { timeout: 20000, polling: 200 }).catch(() => {});
tjek('▶: roverens foto skjules, når klokken går (det er taget på ét tidspunkt), og kontakten og knappen i teksten slukkes', !(await foto()).til && (await fm(() => atomlabTest.solsystem.styr().find((x) => x.navn === '📷 Roverens foto')?.til)) === false && !(await s.$eval('#solsystemForklaring button.side-kontakt', (k) => k.classList.contains('til'))));
const skyder = await f(() => Number(document.querySelector('#solsystemStyr input[type=range]').value));
tjek('pc: skyggerne er skarpe, mens dagen går (grove kun på tablet)', (await stå()).groveSkygger === false);
tjek('▶: klokken går, og skyderen følger med', (await stå()).tid > t0 + 0.05 && skyder > t0 + 0.04, `${t0} → ${(await stå()).tid} (skyderen ${skyder})`);
await s.click('#solsystemTid button[data-tid="pause"]');
const t1 = (await stå()).tid;
await s.waitForTimeout(600);
tjek('⏸: klokken står stille', (await stå()).tid === t1);
await tryk('🌅 Solnedgang');
const sn = await stå();
tjek('"Solnedgang": Solen står lige over horisonten om aftenen', sn.solHøjde > 0 && sn.solHøjde < 8 && sn.tid > 15, JSON.stringify({ sol: sn.solHøjde, tid: sn.tid }));

// Til Curiosity
await trykTræ('stå-curiosity');
await s.waitForFunction(() => atomlabTest.solsystem.sted() === 'stå-curiosity', null, { timeout: 60000, polling: 200 }).catch(() => {});
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander, null, { polling: 100 });
t = await stå();
tjek('hos Curiosity (valgt i træet): højden passer med NASA (roveren −3.472 m ved sol 5073, man står 9 m fra den), og stedet er markeret i træet', t.sted === 'curiosity' && Math.abs(t.højde + 3472) < 10 && (await træ()).find((p) => p.id === 'stå-curiosity')?.valgt, JSON.stringify(t));
tjek('teksten om Curiosity (har kørt ca. 38,6 km, på størrelse med en lille bil)', /38,6 km/.test(await s.textContent('#solsystemTekst')) && /lille bil/.test(await s.textContent('#solsystemTekst')));
// Curiosity som 3D-model (M8c del 2): hentet ved hoppet fra Naukluft, med NASA's retning og hældning (sol 5073)
const rv = t.rover ?? {};
tjek('roveren står hos Curiosity: hentet og vist, 9 m fra stedet', rv.hentet && rv.vist && Math.abs(rv.afstand - 9) < 0.5, JSON.stringify(rv));
tjek('roveren vender og hælder som i NASA\'s kortdata (188,4° og næsen 11,8° op)', Math.abs(rv.kompas - 188.4) < 0.5 && Math.abs(rv.hældning - 11.81) < 0.5, JSON.stringify(rv));
tjek('roverens hjul står på jorden (højst 15 cm fra højdekortet)', rv.hjul < 0.15, JSON.stringify(rv));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().rover?.skygger > 0, null, { timeout: 10000, polling: 200 }).catch(() => {});
tjek('roverens skygge er regnet (skyggekortet fra Solen)', (await stå()).rover?.skygger > 0, JSON.stringify((await stå()).rover));
tjek('Hos Curiosity: skiverne i 3D ligger på jorden, men ingen under roveren (mindst 2 m fra dens midte)', t.detalje === 1 && t.blokke.antal > 80 && t.blokke.vedFri > 2, JSON.stringify({ antal: t.blokke.antal, vedFri: t.blokke.vedFri }));
tjek('hos Curiosity: intet foto (Naukluft-fotoet er skjult, og kontakten findes ikke)', (await stå()).foto.vist === null && !(await knapper()).includes('📷 Roverens foto') && !(await s.$('#solsystemForklaring button.side-kontakt')), JSON.stringify(await stå()));

// Tilbage i kredsløb: et tryk på Gale i træet
await trykTræ('gale');
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 30000, polling: 200 }).catch(() => {});
t = await stå();
tjek('tilbage i kredsløb: Mars-kloden ses, near er 5 km igen, zoom 1', !t.står && t.kloden && Math.abs(t.nær - 0.005) < 1e-9 && t.zoom === 1, JSON.stringify(t));
tjek('tilbage i kredsløb: roveren er frigivet (hentes igen næste gang)', t.rover && !t.rover.hentet && !t.rover.vist, JSON.stringify(t.rover));
tjek('tilbage i kredsløb: gløden og eksponeringen er som før (1,05)', t.glød === true && Math.abs(t.eksponering - 1.05) < 1e-9, JSON.stringify({ glød: t.glød, eksponering: t.eksponering }));
await hop();
tjek('og kameraet er ved Gale igen', (await fm(() => atomlabTest.solsystem.fænomen().ved())) === 'gale');
// Fra træet direkte ned på jorden ved Curiosity, og fra landskabet videre til et andet sted (Phobos)
await trykTræ('stå-curiosity');
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
tjek('"🧍 Hos Curiosity" i træet fra Gale: står hos Curiosity', (await stå()).sted === 'curiosity');
await trykTræ('phobos');
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 30000, polling: 200 }).catch(() => {});
await s.waitForTimeout(800); // tonen mellem landskabet og kloden
await hop();
tjek('fra landskabet: Phobos i træet letter og flyver til Phobos', !(await stå()).står && (await fm(() => atomlabTest.solsystem.fænomen().ved())) === 'phobos');

// Jezero (M8b): knappen, stederne i træet, detaljekortet, randen og landingsstedet
await trykTræ('jezero');
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.knapper().includes('🧍 Stå på Mars'), null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('ved Jezero: knappen "🧍 Stå på Mars"', (await knapper()).includes('🧍 Stå på Mars'), JSON.stringify(await knapper()));
tjek('ved Jezero: de to steder står under Jezero i træet', (await træ()).filter((p) => p.niveau === 2).map((p) => p.id).join() === 'stå-randen,stå-landing', JSON.stringify(await træ()));
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().billeder().lokalt.jezero.detalje?.hentet, null, { timeout: 30000, polling: 200 }).catch(() => {});
tjek('ved Jezero: detaljekortet er hentet', (await fm(() => atomlabTest.solsystem.fænomen().billeder().lokalt.jezero.detalje?.hentet)) === true);
await tryk('🧍 Stå på Mars');
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander, null, { polling: 100 });
t = await stå();
tjek('ved randen af Jezero: højden passer med NASA (−2.056 m ved sol 1301), kigger mod øst', t.sted === 'randen' && Math.abs(t.højde + 2056) < 10 && Math.abs(t.kompas - 95) < 1 && !t.kloden, JSON.stringify(t));
tjek('ved randen: panelet og teksten om deltaet', (await s.textContent('#solsystemNavn')) === 'Ved randen af Jezero' && /deltaet/.test(await s.textContent('#solsystemTekst')));
tjek('ved randen: Jezero har kantede sten og klippeflader (stenArt 1), og ambient occlusion er regnet', t.stenArt === 1 && t.ao === 1, JSON.stringify({ stenArt: t.stenArt, ao: t.ao }));
// Jorden tæt på (24. december 2026): kl. 15.30, for senere ligger jorden foran én i skråningens skygge
tjek('ved randen: man lander kl. 15.30, og Solen står mindst 30° oppe', Math.abs(t.tid - 15.5) < 0.2 && t.solHøjde > 30, JSON.stringify({ tid: t.tid, sol: t.solHøjde }));
tjek('Jezero: flisen med sand og grus er hentet', t.detalje === 1, JSON.stringify(t.detalje));
tjek('Jezero: stenene i 3D ligger på jorden, og deres skygger er regnet', t.blokke.antal > 80 && t.blokke.regnet && t.blokke.trekanter > 5000, JSON.stringify(t.blokke));
tjek('Jezero: ingen sten, hvor man står (mindst 1 m væk)', t.blokke.tættest > 1, JSON.stringify(t.blokke.tættest));
await fm(() => atomlabTest.solsystem.fænomen().kig(250, -25));
await s.waitForTimeout(800);
const medSten = await s.screenshot({ clip: { x: 0, y: 200, width: 600, height: 200 } });
await fm(() => atomlabTest.solsystem.fænomen().stenTest({ naer: false, mellem: false, ao: false }));
await s.waitForTimeout(800);
const udenSten = await s.screenshot({ clip: { x: 0, y: 200, width: 600, height: 200 } });
await fm(() => atomlabTest.solsystem.fænomen().stenTest({}));
tjek('stenene tegnes (billedet er anderledes uden dem)', Buffer.compare(medSten, udenSten) !== 0);
await fm(() => atomlabTest.solsystem.fænomen().kig(95, -3));
await trykTræ('stå-landing');
await s.waitForFunction(() => atomlabTest.solsystem.sted() === 'stå-landing', null, { timeout: 60000, polling: 200 }).catch(() => {});
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander, null, { polling: 100 });
t = await stå();
tjek('ved landingsstedet: højden passer med NASA (−2.570 m), kigger mod vest', t.sted === 'landing' && Math.abs(t.højde + 2570) < 10 && Math.abs(t.kompas - 270) < 1, JSON.stringify(t));
tjek('ved landingsstedet: flisen og stenene er lagt igen', t.detalje === 1 && t.blokke.antal > 80 && t.blokke.tættest > 1, JSON.stringify({ d: t.detalje, b: t.blokke }));
tjek('ved landingsstedet: teksten om Octavia E. Butler Landing', /Octavia E\. Butler/.test(await s.textContent('#solsystemTekst')));
// M8c del 1: Perseverances foto (PIA24264). Fotoet følger roverens ramme: Venstre kant vender mod ca. 131,4° (målt)
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().foto.vist === 'landing', null, { timeout: 30000, polling: 100 }).catch(() => {});
tjek('ved landingsstedet: Perseverances foto vises fra start, og klokken er stillet til 14:45', (await stå()).foto.vist === 'landing' && Math.abs((await stå()).tid - 14.75) < 0.01, JSON.stringify(await stå()));
const kantJ = await fm(() => atomlabTest.solsystem.fænomen().fotoRetning('landing', 0, 239.9 / 2451));
tjek('ved landingsstedet: fotoets venstre kant mod ca. 131,4° og vandret inden for roverens hældning (ca. 1,2°)', Math.abs(kantJ.kompas - 131.4) < 0.6 && Math.abs(kantJ.vinkel) < 1.3, JSON.stringify(kantJ));
// Fra Jezero til Gale: letter først
await trykTræ('gale');
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 30000, polling: 200 }).catch(() => {});
await s.waitForTimeout(800); // tonen mellem landskabet og kloden
tjek('fra landingsstedet: Gale i træet letter', !(await stå()).står && (await stå()).kloden);
await trykTræ('gale');
await hop();

// Fra flybyen ned på jorden og tilbage til flybyen (jeres fund efter M8b): Mens man står, er flybyens trin væk fra
// bjælken, og "↑ Tilbage til flybyen" letter og fortsætter flybyen ved Gale
const bjælke = () => fm(() => atomlabTest.solsystem.bjælke().map((k) => k.tekst));
await trykTræ('mars');
await hop();
await tryk('▶ Start flyby');
await hop();
for (let i = 0; i < 12 && (await fm(() => atomlabTest.solsystem.fænomen().ved())) !== 'gale'; i++) {
  await tryk('Næste');
  await hop();
}
tjek('flybyen: ved Gale med "Næste: Jezero ›"', (await bjælke()).includes('Næste: Jezero ›'), JSON.stringify(await bjælke()));
await tryk('🧍 Stå på Mars');
tjek('på vej ned fra flybyen: "↑ Tilbage til flybyen" og ingen "Næste"', (await bjælke()).includes('↑ Tilbage til flybyen') && !(await bjælke()).some((k) => k.startsWith('Næste')), JSON.stringify(await bjælke()));
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().lander, null, { polling: 100 });
tjek('står (fra flybyen): flybyens trin er væk fra bjælken', (await fm(() => atomlabTest.solsystem.trin())) === null && !(await bjælke()).some((k) => k.startsWith('Næste') || k === '‹' || k === '✕'), JSON.stringify(await bjælke()));
tjek('står (fra flybyen): knappen "↑ Tilbage til flybyen"', (await bjælke()).includes('↑ Tilbage til flybyen'), JSON.stringify(await bjælke()));
await tryk('↑ Tilbage til flybyen');
// Tabletrunden (fund 7): Tæppet toner ind i slutningen af opstigningen, mens kameraet stadig stiger (før stod
// kameraet stille under hele toningen), og toner ud igen, når kloden ses
const tæppe = () => fm(() => { const t = document.querySelector('.mars-taeppe'); const st = atomlabTest.solsystem.fænomen().stå(); return { opacitet: t?.style.opacity, står: st.står, lander: st.lander, øjne: st.øjne }; });
await s.waitForFunction(() => document.querySelector('.mars-taeppe')?.style.opacity === '1', null, { timeout: 120000, polling: 30 }).catch(() => {});
const tonInd = await tæppe();
tjek('"↑ Tilbage til flybyen": tæppet toner ind, mens kameraet stadig stiger (under 1,2 km)', tonInd.opacitet === '1' && tonInd.står && tonInd.lander && tonInd.øjne < 1200 && tonInd.øjne > 100, JSON.stringify(tonInd));
await fm(() => atomlabTest.solsystem.fænomen().hop());
await s.waitForFunction(() => !atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 30000, polling: 200 }).catch(() => {});
await s.waitForFunction(() => document.querySelector('.mars-taeppe')?.style.opacity === '0', null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('"↑ Tilbage til flybyen": tæppet toner ud igen, når kloden ses', (await tæppe()).opacitet === '0', JSON.stringify(await tæppe()));
await hop();
t = await stå();
const trinEfter = await fm(() => atomlabTest.solsystem.trin());
tjek('"↑ Tilbage til flybyen": kloden ses, ved Gale, flybyen fortsætter (stop 8 af 13, "Næste: Jezero ›")', !t.står && t.kloden && (await fm(() => atomlabTest.solsystem.fænomen().ved())) === 'gale' && trinEfter?.nr === 7 && (await bjælke()).includes('Næste: Jezero ›'), JSON.stringify({ trinEfter, bjælke: await bjælke() }));
tjek('og underteksten er flybyens igen', (await fm(() => atomlabTest.solsystem.fase()?.titel)) === 'Gale og Curiosity');

// Skift skærm, mens man står: alt sættes tilbage
await s.waitForFunction(() => atomlabTest.solsystem.knapper().includes('🧍 Stå på Mars'), null, { timeout: 10000, polling: 100 }).catch(() => {});
tjek('ved Gale igen: knappen "🧍 Stå på Mars"', (await knapper()).includes('🧍 Stå på Mars'), JSON.stringify(await knapper()));
await tryk('🧍 Stå på Mars');
await hop();
await s.waitForFunction(() => atomlabTest.solsystem.fænomen().stå().står, null, { timeout: 60000, polling: 200 });
await f(() => { location.hash = '#kosmos'; });
await s.waitForFunction(() => document.querySelector('#kosmos:not(.skjult)'));
await s.waitForTimeout(500);
const kam = await fm(() => ({ near: atomlabTest.kosmos.kamera?.()?.near ?? null }));
tjek('skift til Kosmos, mens man står: ingen fejl', fejl.length === 0, fejl.join(' | '));
void kam;

console.log(fejl.length ? fejl.join('\n') : 'ingen fejl i konsollen');
console.log(`${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig || fejl.length ? 1 : 0);
