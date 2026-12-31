// Kosmos: alle fænomener kan vælges, alle knapper kan trykkes, og der kommer ingen fejl. Styringen står i 3D-billedet
// (U2 i docs/plan-ux.md): Styr-boksen har kun kontakter og skydere, og bjælken står der også med "Kun grafik".
// Siden i lag (U3): Kort, emner, "Vil du vide mere?" og Ærligt talt (altid sidst), knapperne i teksten virker, bjælkens linje
// står ikke på siden, og en kontakt folder sit emne ud.
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
const UD = billedmappe('kosmos');
const b = await chromium.launch({ args: ARGS });
const fejl = []; let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await page.goto(`${ADRESSE}/?test`);
await page.waitForTimeout(1200);
tjek('18 dele i menuen', (await page.$$('.menukort a.verden-knap')).length === 18);
await page.evaluate(() => { location.hash = '#kosmos'; });
await page.waitForTimeout(1500);
tjek('kosmos vises', await page.isVisible('#kosmos'));
const ids = await page.evaluate(() => window.atomlabTest.kosmos.fænomener);
tjek('14 fænomener i listen (forsiden "Kosmos" først, "Hvordan kan det ske?" hører til "Tid")', ids.length === 14 && ids[0] === 'oversigt', ids);
tjek('vores eget solsystem er flyttet', !ids.some((id) => ['aarstider', 'formoerkelser', 'solstorm', 'solensfremtid', 'mars', 'saturn'].includes(id)), ids);
// De fire grupper (Serie 1 nr. 4): et tryk på en gruppe åbner dens første punkt, og under rækken står gruppens punkter
const grupper = await page.$$eval('#kosmosListe .sol-klode', (b) => b.map((x) => x.textContent.trim()));
tjek('forsiden og fire grupper: Kosmos, Universet, Stjernernes liv, Tid og rum, Sorte huller', grupper.length === 5 && /Kosmos/.test(grupper[0]) && /Universet/.test(grupper[1]) && /Stjernernes liv/.test(grupper[2]) && /Tid og rum/.test(grupper[3]) && /Sorte huller/.test(grupper[4]), grupper);
tjek('Kosmos starter på forsiden med fire kort', (await page.textContent('#kosmosNavn')) === 'Kosmos' && (await page.$$('.kosmos-forside .kf-kort')).length === 4);
// Forsiden uden paneler (eftersynets fund 4, 22. december 2026): kortene alene over det sorte hul
{
  const T = (f, a) => page.evaluate(f, a);
  const forside = () => T(() => {
    const ses = (s) => Boolean(document.querySelector(s)?.offsetWidth);
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return {
      paneler: ['#kosmos .venstre-panel', '#kosmos .højre-panel', '#kosmosVindue .panel-fane.venstre', '#kosmosVindue .panel-fane.højre', '#kosmos .knap-kungrafik'].map(ses),
      bredde: r('#kosmosVindue').width, gemt: localStorage.getItem('atomlabPaneler'), trin: atomlabTest.kosmos.efterbehandling(),
    };
  });
  const f = await forside();
  tjek('forsiden: ingen paneler, faner eller "Kun grafik", og 3D-billedet er i fuld bredde', f.paneler.every((x) => !x) && f.bredde > 1240, JSON.stringify(f));
  await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.tilstand?.().klar, null, { timeout: 60000 }).catch(() => {});
  await T(() => { atomlabTest.kosmos.spol(4); atomlabTest.kosmos.kameraFrem(); });
  const hul = await T(() => { const h = document.querySelector('.kf-hul').getBoundingClientRect(); return { ...atomlabTest.kosmos.fænomen().tilstand(), v: h.left, h: h.right, o: h.top, n: h.bottom }; });
  tjek('forsiden: det sorte hul er tændt, og skyggen står midt i pladsen over kortene', hul.klar && hul.tændt === 1 && Math.abs(hul.skygge.x - (hul.v + hul.h) / 2) < 4 && hul.skygge.y - hul.skygge.r > hul.o && hul.skygge.y + hul.skygge.r < hul.n, JSON.stringify(hul));
  const kort = await T(() => ({ knapper: [...document.querySelectorAll('.kf-knap')].map((b) => [b.dataset.id, b.offsetHeight, b.classList.contains('ny')]), set: document.querySelector('.kf-set').textContent }));
  tjek('forsiden: 13 knapper på mindst 44 px med prikker ved dem, man ikke har set, og "1 af 14 set"', kort.knapper.map((k) => k[0]).join() === ids.slice(1).join() && kort.knapper.every((k) => k[1] >= 44 && k[2]) && kort.set === '1 af 14 set', JSON.stringify(kort));
  await page.keyboard.press('g');
  tjek('forsiden: G gør ingenting, og valget i atomlabPaneler er urørt', (await forside()).gemt === f.gemt && !(await T(() => atomlabTest.paneler.valg('kosmos').kunGrafik)));
  await page.click('.kf-knap[data-id="supernova"]');
  const s = await forside();
  tjek('et kort åbner fænomenet med begge paneler fremme, og de to ekstra trin i efterbehandlingen er væk', (await T(() => atomlabTest.kosmos.valgt())) === 'supernova' && s.paneler.every(Boolean) && s.bredde < 900 && s.trin === f.trin - 2, JSON.stringify(s));
  // Frem og tilbage med højre panel foldet: forsiden er alene igen, og fænomenet husker valget
  await page.click('#kosmosVindue .panel-fane.højre');
  const gemt = (await forside()).gemt;
  await page.click('#kosmosListe .sol-klode[data-id="oversigt"]');
  const igen = await forside();
  const set = await T(() => [document.querySelector('.kf-knap[data-id="supernova"]').classList.contains('ny'), document.querySelector('.kf-set').textContent]);
  await page.click('.kf-knap[data-id="pulsar"]');
  const efter = await forside();
  tjek('tilbage på forsiden er panelerne væk igen (uden prik ved Supernova), og et nyt fænomen husker, at højre panel var foldet',
    igen.paneler.every((x) => !x) && igen.gemt === gemt && !set[0] && set[1] === '2 af 14 set' && efter.paneler[0] && !efter.paneler[1] && efter.gemt === gemt && efter.trin === f.trin - 2, JSON.stringify({ igen, set, efter }));
  await page.click('#kosmosVindue .panel-fane.højre');
}
const træ = () => page.$$eval('#kosmosTræ button[data-id]', (b) => b.map((x) => x.dataset.id));
await page.click('#kosmosListe .sol-klode[data-gruppe="4"]');
await page.waitForTimeout(300);
tjek('Sorte huller åbner Sort hul og viser tre punkter', (await page.textContent('#kosmosNavn')) === 'Sort hul' && (await træ()).join() === 'sorthul,kvasar,ormehul', await træ());
await page.click('#kosmosTræ button[data-id="kvasar"]');
await page.click('#kosmosListe .sol-klode[data-gruppe="4"]');
await page.waitForTimeout(300);
tjek('et tryk på den åbne gruppe bliver ved punktet', (await page.textContent('#kosmosNavn')) === 'Kvasar');
await page.click('#kosmosListe .sol-klode[data-gruppe="3"]');
await page.waitForTimeout(300);
tjek('Tid og rum: Rumtid, Tid og Tyngdebølger uden "Hvordan kan det ske?" og uden overskriften "Forsøg"',
  (await træ()).join() === 'rumtid,tid,tyngdebolger' && !(await page.$('#kosmosTræ .sol-gruppe-navn')), await træ());
tjek('intet rejseskilt i Kosmos', !(await page.$('#kosmos .rejseskilt')));
const K = () => page.evaluate(() => window.atomlabTest.kosmos);
const objekter = {};
for (const id of ids.filter((x) => x !== 'oversigt')) { // forsiden har ingen emner (kortene står i 3D-billedet)
  await page.evaluate((x) => window.atomlabTest.kosmos.vælg(x), id);
  await page.waitForTimeout(400);
  const navn = await page.textContent('#kosmosNavn');
  const side = await page.evaluate(() => window.atomlabTest.kosmos.side());
  tjek(`${id}: navn, Kort og emner`, navn.length > 2 && side.kort.length > 40 && side.emner.length >= 2, `${navn} ${side.kort} ${side.emner.length}`);
  tjek(`${id}: "Ærligt talt" står sidst i sin egen boks, og der er "Vil du vide mere?"`, side.sidst === 'Ærligt talt' && side.bokse.includes('Vil du vide mere?'), JSON.stringify(side.bokse));
  tjek(`${id}: emnerne er foldet sammen fra start`, side.emner.every((e) => !e.åben), JSON.stringify(side.emner));
  tjek(`${id}: der står ikke "Tryk" eller "i listen" i teksten`, !/\bTryk "|i listen/.test(side.tekst), side.tekst.match(/.{30}(Tryk "|i listen).{30}/)?.[0]);
  if (id === 'rumtid') { // E19: det fjerde spørgsmål, og "Vil du vide mere?" siger, at tiden er et hvordan, og at buddene er bud
    tjek('rumtid: fire spørgsmål (budgettet), "Men hvorfor krummer stof rumtiden?" sidst', side.emner.length === 4 && side.emner[3].titel === 'Men hvorfor krummer stof rumtiden?', JSON.stringify(side.emner.map((e) => e.titel)));
    tjek('rumtid: "Vil du vide mere?" har skridtet om tiden (hvordan, ikke hvorfor) og buddene', /falder den vej, tiden går langsomst/.test(side.tekst) && /hvordan[\s\S]{0,40}hvorfor/.test(side.tekst) && /Det er bud/.test(side.tekst));
  }
  tjek(`${id}: alle knapper i teksten virker`, side.knapper.length > 0 && side.knapper.every((k) => k.findes), JSON.stringify(side.knapper.filter((k) => !k.findes)));
  const knapper = await page.evaluate(() => window.atomlabTest.kosmos.knapper());
  const styr = await page.evaluate(() => window.atomlabTest.kosmos.styr());
  tjek(`${id}: Styr-boksen har kun kontakter og skydere`, styr.every((x) => x.slags === 'kontakt' || x.slags === 'skyder'), JSON.stringify(styr));
  const bjælke = await page.evaluate(() => window.atomlabTest.kosmos.bjælke());
  tjek(`${id}: bjælken har en handling (fx "Start") eller "Næste"`, bjælke.some((k) => !k.slået), JSON.stringify(bjælke));
  // tryk på alle knapper (efter teksten), og spol lidt frem efter hver
  for (const tekst of knapper) {
    await page.evaluate((t) => { const k = window.atomlabTest.kosmos; k.trykPå(t); k.spol(3); }, tekst);
  }
  await page.evaluate(() => window.atomlabTest.kosmos.spol(12));
  await page.evaluate(() => window.atomlabTest.kosmos.kameraFrem());
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${UD}/k7-${id}.png` });
  // Bjælkens linje (underteksten) står ikke igen på siden
  const fase = await page.evaluate(() => window.atomlabTest.kosmos.fase());
  const sideTekst = (await page.evaluate(() => window.atomlabTest.kosmos.side())).tekst;
  tjek(`${id}: underteksten står ikke på siden`, !fase || !sideTekst.includes(fase.tekst.replace(/\s+/g, ' ')), fase?.tekst);
  objekter[id] = await page.evaluate(() => window.atomlabTest.kosmos.antalObjekter());
}
tjek('"Prøv selv" og pauseknappen i panelet er væk', !(await page.$('#kosmosStyring')) && !(await page.$('#kosmosPause')));
// "Kun grafik": bjælken og tidsknappen står stadig i billedet (før stod "Næste ›" kun der i "Kun grafik")
await page.evaluate(() => window.atomlabTest.kosmos.vælg('supernova'));
await page.click('#kosmos .knap-kungrafik');
tjek('"Kun grafik": bjælken og tidsknappen ses', await page.isVisible('#kosmosBjælke button:has-text("eksplodere")') && await page.isVisible('#kosmosTid'));
await page.click('#kosmosBjælke button:has-text("eksplodere")');
tjek('"Kun grafik": et tryk i bjælken virker', (await page.evaluate(() => window.atomlabTest.kosmos.bjælke())).some((x) => x.tekst.includes('Ny stjerne')));
await page.click('#kosmos .knap-kungrafik');
// Supernovaens sky (24. december 2026, js/kosmos/supernovasky.js): kortet med trådene tegnes, mens stjernen lever, skyen vokser,
// står stille på pause, farverne er forklaret, og kortet frigives, når man går videre
{
  const ev = (f) => page.evaluate(f);
  await ev(() => atomlabTest.kosmos.vælg('pulsar'));
  // Teksturerne kommer først på kortet, når fænomenet er tegnet: Tæl, når tallet har været det samme i fem tegnede billeder i træk
  const teksturer = () => ev(async () => {
    const { info } = (await import('/js/scene3d.js')).verden.renderer;
    let antal = -1, ens = 0, billede = info.render.frame;
    for (const frist = performance.now() + 20000; ens < 5 && performance.now() < frist;) {
      await new Promise(requestAnimationFrame);
      if (info.render.frame === billede) continue;
      billede = info.render.frame;
      ens = info.memory.textures === antal ? ens + 1 : 0;
      antal = info.memory.textures;
    }
    return ens < 5 ? NaN : antal; // (NaN: tallet blev aldrig roligt, så tjekket fejler)
  });
  const før = await teksturer();
  await ev(() => atomlabTest.kosmos.vælg('supernova'));
  await page.waitForFunction(() => atomlabTest.kosmos.fænomen()?.sky().klar, null, { timeout: 30000, polling: 100 }).catch(() => {});
  const levende = await ev(() => atomlabTest.kosmos.fænomen().sky());
  tjek('supernova: trådene er tegnet, før stjernen eksploderer, og skyen er skjult', levende.klar && !levende.synlig, JSON.stringify(levende));
  // Stjernens overflade (25. december 2026, js/kosmos/kaempestjerne.js): boblerne skifter, står stille på pause, og stjernen lyser
  // først op, når chokbølgen når overfladen
  const [o1, o2, o3] = await ev(async () => {
    const k = atomlabTest.kosmos, o = () => k.fænomen().overflade();
    const a = o(); k.spol(2); const b = o(); k.sætTid('pause');
    await new Promise((f) => { let n = 0; const g = () => (++n > 4 ? f() : requestAnimationFrame(g)); g(); });
    const c = o(); k.sætTid('spil');
    return [a, b, c];
  });
  tjek('supernova: stjernens bobler skifter med tiden og står stille på pause', o2.tid > o1.tid && o3.tid === o2.tid, JSON.stringify([o1, o2, o3]));
  const chok = await ev(() => { const k = atomlabTest.kosmos, o = () => k.fænomen().overflade().chok; k.trykPå('eksplodere'); const r = [o()]; k.spol(1.5); r.push(o()); k.spol(1.3); r.push(o()); k.trykPå('Ny stjerne'); r.push(o()); return r; });
  tjek('supernova: stjernen lyser op, når chokbølgen når overfladen, og en ny stjerne er almindelig igen', chok[0] === 0 && chok[1] === 0 && chok[2] > 0.3 && chok[3] === 0, JSON.stringify(chok));
  const [tidlig, sen, liste] = await ev(() => { const k = atomlabTest.kosmos; k.trykPå('eksplodere'); k.spol(4); const a = k.fænomen().sky(); k.spol(6); return [a, k.fænomen().sky(), document.querySelector('#kosmos').textContent]; });
  tjek('supernova: skyen vokser efter eksplosionen', tidlig.synlig && sen.strakt > tidlig.strakt * 2, JSON.stringify([tidlig, sen]));
  tjek('supernova: panelet forklarer farverne i skyen med alle syv lag', /hvilket lag gassen kommer fra/.test(liste) && /gassen kommer fra:\s*Hydrogen\s*Helium\s*Carbon\s*Neon\s*Oxygen\s*Silicium\s*Jern/.test(liste));
  await ev(() => atomlabTest.kosmos.sætTid('pause'));
  const p1 = await ev(() => atomlabTest.kosmos.fænomen().sky().strakt);
  await ev(() => new Promise((f) => { let n = 0; const b = () => (++n > 4 ? f() : requestAnimationFrame(b)); b(); }));
  tjek('supernova: skyen står stille på pause', p1 === (await ev(() => atomlabTest.kosmos.fænomen().sky().strakt)));
  const ny = await ev(() => { const k = atomlabTest.kosmos; k.sætTid('spil'); k.trykPå('Ny stjerne'); return k.fænomen().sky(); });
  tjek('supernova: "Ny stjerne" skjuler skyen', !ny.synlig && ny.klar, JSON.stringify(ny));
  await ev(() => atomlabTest.kosmos.vælg('pulsar'));
  const efter = await teksturer();
  tjek('supernova: kortet med trådene frigives, når man går videre', efter <= før + 2, `${før} → ${efter}`);
}
// Betelgeuse eksploderer (et fænomen for sig fra 20. november 2026, før en kontakt i Supernova): adressen åbner det,
// stjernens plads på himlen, lyskurven, Supernova har ingen kontakt men et link, og kameraet er tilbage bagefter
await page.evaluate(() => { location.hash = '#kosmos:betelgeuse'; });
await page.waitForFunction(() => window.atomlabTest.kosmos.valgt() === 'betelgeuse' && window.atomlabTest.kosmos.fænomen()?.set?.(), null, { timeout: 10000 }).catch(() => {});
const J = (f) => page.evaluate(`(() => { const j = window.atomlabTest.kosmos.fænomen(); return (${f})(j); })()`);
tjek('Betelgeuse: adressen #kosmos:betelgeuse åbner fænomenet, og himlen fra Jorden vises', await page.evaluate(() => window.atomlabTest.kosmos.valgt() === 'betelgeuse' && window.atomlabTest.kosmos.fænomen().set()));
const bgSted = await J('(j) => j.betelgeuse()');
const bgBlik = await J('(j) => j.blik()');
tjek('Betelgeuse står 30-45° over horisonten mod sydøst (Danmark, Orion lidt øst for syd), og man kigger mod syd fra jorden', bgSted.højde > 30 && bgSted.højde < 45 && bgSted.kompas > 135 && bgSted.kompas < 170 && Math.abs(bgBlik[0] - 166) < 3, JSON.stringify({ bgSted, bgBlik }));
const bgBjælke = (await page.evaluate(() => window.atomlabTest.kosmos.bjælke())).map((x) => x.tekst).join(' | ');
const bgStyr = (await page.evaluate(() => window.atomlabTest.kosmos.styr())).map((x) => x.navn).join(' | ');
tjek('Betelgeuse: bjælken har "Lad Betelgeuse eksplodere" og "Vend dig om", og Indstillinger har ingen kontakt tilbage til Supernova', bgBjælke.includes('Lad Betelgeuse eksplodere') && bgBjælke.includes('Vend dig om') && !bgStyr.includes('set fra Jorden') && bgStyr.includes('Om dagen'), JSON.stringify({ bgBjælke, bgStyr }));
await page.evaluate(() => { const k = window.atomlabTest.kosmos; k.trykPå('Lad Betelgeuse eksplodere'); k.spol(4); });
const bgSpillet = await J('(j) => ({ dage: j.dage(), spiller: j.afspiller() })');
tjek('Betelgeuse: eksplosionen spiller (neutrinoerne er kommet, lyset er på vej)', bgSpillet.dage > 0 && bgSpillet.spiller, JSON.stringify(bgSpillet));
const bgLys = await J('(j) => { j.sæt(30); const før = j.størrelse(); j.sæt(330); const top = j.størrelse(); j.sæt(1000); return { før, top, slut: j.størrelse() }; }');
tjek('Betelgeuse: lyskurven (før ca. 0,5, toppen som en halvmåne, til sidst usynlig)', bgLys.før > 0 && bgLys.top < -10 && bgLys.slut > 6, JSON.stringify(bgLys));
await page.evaluate(() => window.atomlabTest.kosmos.vælg('supernova'));
await page.evaluate(() => window.atomlabTest.kosmos.kameraFrem());
const bgTilbage = await page.evaluate(() => ({ afstand: Math.hypot(...window.atomlabTest.kosmos.kamera()), bjælke: window.atomlabTest.kosmos.bjælke().map((x) => x.tekst).join(' | '), styr: window.atomlabTest.kosmos.styr().map((x) => x.navn).join(' | '), link: !!document.querySelector('#kosmosTekst [data-gaa="kosmos:betelgeuse"]') }));
tjek('Betelgeuse: i Supernova står stjernen og kameraet som før, uden kontakten, men med et link til Betelgeuse', bgTilbage.afstand > 5 && bgTilbage.bjælke.includes('Lad stjernen eksplodere') && !bgTilbage.styr.includes('Betelgeuse') && bgTilbage.link, JSON.stringify(bgTilbage));
// Styr-boksen: åben på pc, og en kontakt er fyldt med ✓, når den er tændt
await page.evaluate(() => window.atomlabTest.kosmos.vælg('kvasar'));
tjek('Styr-boksen er åben på pc', await page.evaluate(() => window.atomlabTest.kosmos.styrÅben()));
await page.click('#kosmosStyr .kontakt:has-text("Zoom ind")');
const kontakt = await page.evaluate(() => { const k = [...document.querySelectorAll('#kosmosStyr .kontakt')].find((x) => x.textContent.includes('Zoom ind')); return { til: k.getAttribute('aria-checked'), flueben: getComputedStyle(k.querySelector('.kontakt-boks'), '::after').content }; });
tjek('en tændt kontakt har ✓ og aria-checked', kontakt.til === 'true' && kontakt.flueben.includes('✓'), JSON.stringify(kontakt));
// En kontakt folder sit emne ud (regel 3 i docs/plan-lag.md): Magnetfeltet ved pulsaren
await page.evaluate(() => window.atomlabTest.kosmos.vælg('pulsar'));
const emne = (titel) => page.evaluate((t) => window.atomlabTest.kosmos.side().emner.find((e) => e.titel.startsWith(t))?.åben, titel);
await page.evaluate(() => window.atomlabTest.kosmos.trykPå('Vis magnetfeltet')); // slukket
tjek('pulsar: emnet om blinkene er foldet sammen, når magnetfeltet slukkes', (await emne('Hvorfor blinker')) === false);
await page.click('#kosmosStyr .kontakt:has-text("Vis magnetfeltet")'); // tændt igen
tjek('pulsar: kontakten "Vis magnetfeltet" folder emnet "Hvorfor blinker den?" ud', (await emne('Hvorfor blinker')) === true);
// Knappen i teksten slår den samme kontakt til og fra og viser, om den er tændt
await page.evaluate(() => { for (const d of document.querySelectorAll('#kosmosTekst details')) d.open = true; });
const iTeksten = () => page.evaluate(() => window.atomlabTest.kosmos.side().knapper.find((k) => k.slags === 'kontakt'));
tjek('knappen i teksten viser, at kontakten er tændt', (await iTeksten()).til === true);
await page.click('#kosmosTekst .side-kontakt');
tjek('knappen i teksten slukker kontakten i Styr-boksen', (await iTeksten()).til === false && !(await page.evaluate(() => window.atomlabTest.kosmos.styr().find((x) => x.navn.includes('magnetfeltet')).til)));
// En handling i teksten virker som i bjælken: "Send en astronaut ind" ved det sorte hul
await page.evaluate(() => window.atomlabTest.kosmos.vælg('sorthul'));
const før = await page.evaluate(() => window.atomlabTest.kosmos.bjælke().find((x) => x.tekst.includes('astronaut')).slået);
tjek('sort hul: "Send en astronaut ind" i teksten virker', !før && await page.evaluate(() => window.atomlabTest.kosmos.trykISide('astronaut')) && await page.evaluate(() => window.atomlabTest.kosmos.bjælke().find((x) => x.tekst.includes('astronaut')).slået));
await page.evaluate(() => window.atomlabTest.kosmos.vælg('supernova'));
// Et link til et andet fænomen på samme skærm skifter fænomen
await page.evaluate(() => { for (const d of document.querySelectorAll('#kosmosTekst details')) d.open = true; });
await page.click('#kosmosTekst [data-gaa="kosmos:pulsar"]');
tjek('et link i teksten åbner Pulsar', (await page.evaluate(() => window.atomlabTest.kosmos.valgt())) === 'pulsar');
// Et nyt fænomen starter med emnerne foldet sammen ("Vil du vide mere?" og Ærligt talt huskes)
tjek('nyt fænomen: emnerne er foldet sammen', (await page.evaluate(() => window.atomlabTest.kosmos.side().emner)).every((e) => !e.åben));
// Skift frem og tilbage: antallet af objekter må ikke vokse (ingen rester)
await page.evaluate(() => { const k = window.atomlabTest.kosmos; k.vælg('pulsar'); k.vælg('supernova'); k.vælg('pulsar'); });
const igen = await page.evaluate(() => window.atomlabTest.kosmos.antalObjekter());
tjek('ingen rester efter skift', igen <= 30, igen);
// Det valgte fænomen huskes
await page.click('#kosmosListe .sol-klode[data-gruppe="2"]');
await page.click('#kosmosTræ button[data-id="pulsar"]');
await page.goto(`${ADRESSE}/?test#kosmos`);
await page.waitForTimeout(1500);
tjek('husker sidste fænomen', (await page.textContent('#kosmosNavn')) === 'Pulsar');
// Hjælp
await page.click('#kosmosHjælp');
await page.waitForTimeout(300);
tjek('hjælp vises', await page.isVisible('#hjælpKosmos'));
await page.keyboard.press('Escape');
// Tilbage til menuen rydder op
await page.click('#kosmos a[href="#"]');
await page.waitForTimeout(800);
tjek('menu igen', await page.isVisible('#menu'));
tjek('kosmos ryddet', (await page.evaluate(() => window.atomlabTest.kosmos.antalObjekter())) === 1);
// Tablet og telefon på højkant: siden står over citatet, og Kort står fremme
for (const [navn, vp] of [['tablet', { width: 800, height: 1280 }], ['telefon', { width: 390, height: 844 }]]) {
  const side = await (await b.newContext({ viewport: vp, hasTouch: true, isMobile: true })).newPage();
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  await side.goto(`${ADRESSE}/?test#kosmos`);
  await side.waitForFunction(() => window.atomlabTest && document.querySelector('#kosmos:not(.skjult)'));
  await side.evaluate(() => window.atomlabTest.kosmos.vælg('sorthul'));
  const y = await side.evaluate(() => ['#kosmosTal', '#kosmosTekst', '#kosmosCitat'].map((v) => document.querySelector(v).getBoundingClientRect().top));
  tjek(`${navn} på højkant: tallene, siden og citatet står i rækkefølge`, y[0] < y[1] && y[1] < y[2] && await side.isVisible('#kosmosTekst .side-kort'), JSON.stringify(y));
  // Styr-boksen er foldet sammen til "Styr", og et tryk folder den ud
  const foldet = !(await side.evaluate(() => window.atomlabTest.kosmos.styrÅben()));
  await side.click('#kosmosStyr > summary');
  tjek(`${navn} på højkant: Styr-boksen er foldet sammen og kan foldes ud`, foldet && await side.evaluate(() => window.atomlabTest.kosmos.styrÅben()));
  // Tyngdebølger: på telefonen står den lave graf øverst i billedet og ikke oven på dugen og underteksten; på tabletten står den nederst som før
  await side.evaluate(() => { window.atomlabTest.kosmos.vælg('tyngdebolger'); window.atomlabTest.kosmos.trykPå('Lad dem smelte sammen'); });
  await side.waitForFunction(() => document.querySelector('#kosmos .undertekst'), null, { timeout: 10000 }).catch(() => {});
  const tbGraf = await side.evaluate(() => {
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    const v = r('#kosmosVindue') ?? r('#kosmos .vindue'), g = r('#kosmos .tb-graf'), u = r('#kosmos .undertekst');
    return { øverst: (g.top - v.top) / v.height, højde: g.height, overUndertekst: !u || g.bottom <= u.top };
  });
  tjek(`${navn} på højkant: tyngdebølgernes graf`, navn === 'telefon' ? tbGraf.øverst < 0.2 && tbGraf.højde < 50 && tbGraf.overUndertekst : tbGraf.øverst > 0.6 && tbGraf.højde > 90, JSON.stringify(tbGraf));
  await side.context().close();
}
// Tyngdebølger (W1 i docs/plan-wow.md): bølgetoppene lyser, ringen fra sammensmeltningen rammer detektoren, og "Forfra" nulstiller
await page.evaluate(() => { window.atomlabTest.kosmos.vælg('tyngdebolger'); window.atomlabTest.kosmos.sætTid('pause'); });
const tb = (kode) => page.evaluate(kode);
const lysFør = await tb(() => window.atomlabTest.kosmos.fænomen().lysMaks());
await tb(() => { window.atomlabTest.kosmos.trykPå('Lad dem smelte sammen'); window.atomlabTest.kosmos.sætTid('pause'); });
const tbFør = await tb(() => { const f = window.atomlabTest.kosmos.fænomen(); f.spol(f.tilstand().tilSammen - 0.3); return { ...f.tilstand(), lys: f.lysMaks() }; });
tjek('tyngdebølger: bølgetoppene lyser lidt før starten og mere lige før sammensmeltningen', lysFør > 0.1 && tbFør.lys > lysFør && tbFør.trin === 1, JSON.stringify([lysFør, tbFør]));
const tbEfter = await tb(() => { const f = window.atomlabTest.kosmos.fænomen(); f.spol(0.3 + f.tilstand().tilDetektor / 2); return { ...f.tilstand(), lys: f.lysMaks() }; });
tjek('tyngdebølger: efter sammensmeltningen lyser ringen helt, og den har ikke nået detektoren endnu', tbEfter.trin === 2 && tbEfter.lys > 0.9 && !tbEfter.ramt, JSON.stringify(tbEfter));
const tbRamt = await tb(() => { const f = window.atomlabTest.kosmos.fænomen(); f.spol(f.tilstand().tilDetektor / 2 + 0.1); return f.tilstand().ramt; });
tjek("tyngdebølger: ringen rammer detektoren", tbRamt === true);
await tb(() => { window.atomlabTest.kosmos.trykPå('Forfra'); window.atomlabTest.kosmos.sætTid('pause'); });
const tbForfra = await tb(() => window.atomlabTest.kosmos.fænomen().tilstand());
tjek('tyngdebølger: "Forfra" starter forfra', tbForfra.trin === 0 && !tbForfra.ramt && tbForfra.tilSammen === null, JSON.stringify(tbForfra));
tjek('tyngdebølger: "Ærligt talt" siger, at bølgerne er tegnet store, og at sammensmeltningen ikke lyser',
  await tb(() => { const t = document.querySelector('#kosmosTekst')?.textContent ?? ''; return /tegnet enormt store/.test(t) && /intet lys/.test(t); }));
// Kilonova (W4 i docs/plan-wow.md): blåt stof mod polerne, rødt i et bælte om ækvator, guldglimt og hvert navn én gang
await tb(() => { window.atomlabTest.kosmos.vælg('kilonova'); window.atomlabTest.kosmos.trykPå('Lad dem støde sammen'); window.atomlabTest.kosmos.sætTid('pause'); });
const kn = await tb(() => { const f = window.atomlabTest.kosmos.fænomen(); f.spol(7 + 4); return f.tilstand(); });
tjek('kilonova: efter sammenstødet ligger det blå stof mod polerne og det røde om ækvator', kn.fase >= 3 && kn.blåt.y > 2 * kn.rødt.y, JSON.stringify(kn));
const mættet = ([r, g, b]) => Math.min(r, g, b) < 0.5 * Math.max(r, g, b);
tjek('kilonova: det blå er blåt og det røde rødt (ikke hvidt)', kn.blåt.farve[2] > kn.blåt.farve[0] && kn.rødt.farve[0] > kn.rødt.farve[2] && mættet(kn.blåt.farve) && mættet(kn.rødt.farve), JSON.stringify([kn.blåt.farve, kn.rødt.farve]));
tjek('kilonova: guldglimtene funkler', kn.glimt && kn.guldMaks > 1.5, kn.guldMaks);
const kn2 = await tb(() => { const f = window.atomlabTest.kosmos.fænomen(); f.spol(8); return f.tilstand(); });
tjek('kilonova: hvert grundstof får sit navn én gang, og det blå bliver rødere', kn2.navne === 6 && kn2.blåt.farve[0] / kn2.blåt.farve[2] > kn.blåt.farve[0] / kn.blåt.farve[2], JSON.stringify(kn2));
await tb(() => { window.atomlabTest.kosmos.trykPå('Forfra'); window.atomlabTest.kosmos.sætTid('pause'); });
const knForfra = await tb(() => window.atomlabTest.kosmos.fænomen().tilstand());
tjek('kilonova: "Forfra" starter forfra', knForfra.fase === 0 && !knForfra.sky && !knForfra.glimt, JSON.stringify(knForfra));
tjek('kilonova: "Ærligt talt" siger, at farverne er tegnet tydeligere og forklaringen diskuteres',
  await tb(() => { const t = document.querySelector('#kosmosTekst')?.textContent ?? ''; return /tegnet tydeligere/.test(t) && /mest udbredte forklaring/.test(t); }));
await tb(() => window.atomlabTest.kosmos.sætTid('spil'));
console.log('objekter pr. fænomen', JSON.stringify(objekter));
console.log(fejl.length ? 'Konsol: ' + fejl.join(' | ') : 'Konsol: ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
await b.close();
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
