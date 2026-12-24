// Årstiderne (Kosmos): formlerne for Solens bane mod kendte værdier, og fænomenet i browseren (trin, kortet med datoen, lysbundtet,
// de fire kloder og pladsen på telefon og tablet)
import { chromium, ADRESSE, ARGS, billedmappe } from './hjaelp.mjs';
import { dagIÅret, dagslængde, middagshøjde, afstand, deklination, timerTekst, MÅNEDER } from '../js/data/solbane.js';
const UD = billedmappe('aarstider');
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Uden browser: formlerne mod kendte værdier (oktober 2026) ----------
const KBH = 55.68, SYDNEY = -33.87, SINGAPORE = 1.35, ILULISSAT = 69.22;
const minutter = (b, m, d) => Math.round(dagslængde(b, dagIÅret(m, d)) * 60);
const omkring = (navn, b, m, d, t, min, kilde) => {
  const v = minutter(b, m, d);
  tjek(`${navn} ${d}/${m}: ${timerTekst(v / 60)} (kilde: ${t} t ${min} min, ${kilde})`, Math.abs(v - (t * 60 + min)) <= 3, v);
};
omkring('København', KBH, 3, 20, 12, 11, 'sunrisesunsettime.org 06:11-18:22');
omkring('København', KBH, 6, 21, 17, 32, 'timeanddate.com: 10 t 31 min længere end 21/12');
omkring('København', KBH, 12, 21, 7, 1, 'sunrisesunsettime.org 08:38-15:39');
omkring('Sydney', SYDNEY, 12, 22, 14, 24, 'sunrisesunset.io');
omkring('Singapore', SINGAPORE, 6, 21, 12, 12, 'sunrisesunset.io');
// Midnatssol og mørketid i Ilulissat (WeatherSpark: 19. maj-24. juli og 29. november-12. januar, andre kilder 1-3 dage senere)
const dage = Array.from({ length: 365 }, (_, i) => i + 1);
const sol = dage.filter((n) => dagslængde(ILULISSAT, n) >= 24);
const mørke = dage.filter((n) => dagslængde(ILULISSAT, n) <= 0);
tjek('Ilulissat: midnatssol starter 19.-22. maj', sol[0] >= dagIÅret(5, 19) && sol[0] <= dagIÅret(5, 22), sol[0]);
tjek('Ilulissat: midnatssol slutter 22.-25. juli', sol.at(-1) >= dagIÅret(7, 22) && sol.at(-1) <= dagIÅret(7, 25), sol.at(-1));
const mørkeSlut = Math.max(...mørke.filter((n) => n < 100)), mørkeStart = Math.min(...mørke.filter((n) => n > 300));
tjek('Ilulissat: mørketid starter 28. november-1. december', mørkeStart >= dagIÅret(11, 28) && mørkeStart <= dagIÅret(12, 1), mørkeStart);
tjek('Ilulissat: mørketid slutter 10.-14. januar', mørkeSlut >= 10 && mørkeSlut <= 14, mørkeSlut);
// Solens højde ved middag i København (90° - 55,68° ± 23,44°) og Jordens afstand (thesuntoday.org: 3/1 147,1 og 6/7 152,09 mio. km)
const hSommer = middagshøjde(KBH, dagIÅret(6, 21)), hVinter = middagshøjde(KBH, dagIÅret(12, 21));
tjek(`København: Solen ved middag ${hSommer.toFixed(1)}° om sommeren og ${hVinter.toFixed(1)}° om vinteren`, Math.abs(hSommer - 57.8) < 0.3 && Math.abs(hVinter - 10.9) < 0.3);
const afst = dage.map(afstand);
const nær = afst.indexOf(Math.min(...afst)) + 1, fjern = afst.indexOf(Math.max(...afst)) + 1;
tjek('Tættest på Solen 2.-4. januar, ca. 147,1 mio. km', nær >= 2 && nær <= 4 && Math.abs(Math.min(...afst) - 147.1) < 0.1, `${nær} ${Math.min(...afst)}`);
tjek('Længst væk 4.-7. juli, ca. 152,1 mio. km', fjern >= dagIÅret(7, 4) && fjern <= dagIÅret(7, 7) && Math.abs(Math.max(...afst) - 152.1) < 0.1, `${fjern} ${Math.max(...afst)}`);
const maksDekl = Math.max(...dage.map(deklination));
tjek('Solen står højst 23,4° nord for ækvator', Math.abs(maksDekl - 23.44) < 0.02, maksDekl);

// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
const side = async (opsætning) => {
  const page = await (await b.newContext(opsætning)).newPage();
  page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await page.goto(`${ADRESSE}/?test#solsystem`);
  await page.waitForFunction(() => window.atomlabTest && document.querySelector('#solsystem:not(.skjult)'), null, { timeout: 20000 });
  await page.evaluate(() => atomlabTest.solsystem.vælg('aarstider'));
  await page.waitForTimeout(300);
  return page;
};
const page = await side({ viewport: { width: 1280, height: 800 } });
const T = (f, a) => page.evaluate(f, a);
const kort = () => T(() => document.querySelector('#solsystemToplag .aarstid-kort')?.textContent ?? '');
// Danmark og Australien står i kortet i scenen, og alle fire steder i højre panel
const række = (sted) => T((sted) => document.querySelector(`#solsystemToplag [data-sted="${sted}"], #solsystemForklaring [data-sted="${sted}"]`)?.textContent ?? '', sted);
const panelet = (sted) => T((sted) => document.querySelector(`#solsystemForklaring [data-sted="${sted}"]`)?.textContent ?? '', sted);
const dato = () => T(() => document.querySelector('#solsystemToplag .ak-dato')?.textContent ?? '');
const F = (navn) => T((navn) => atomlabTest.solsystem.fænomen()[navn](), navn);
const sætDato = (n, sek = 3) => T(([n, sek]) => { const i = document.querySelector('#solsystemToplag input[type=range]'); i.value = n; i.dispatchEvent(new Event('input')); atomlabTest.solsystem.spol(sek); }, [n, sek]);
const undertekst = () => T(() => document.querySelector('#solsystemVindue .undertekst')?.textContent ?? '');
const næste = () => T(() => { const k = atomlabTest.solsystem; k.trykPå('Næste'); k.spol(2); });
const bjælke = () => T(() => atomlabTest.solsystem.bjælke().map((k) => k.tekst));

tjek('Årstiderne står under Jorden i Solsystemet', (await T(() => atomlabTest.solsystem.fænomener)).join(',').includes('aarstider,formoerkelser'));
tjek('kortet står i 3D-billedet med datoen, Danmark og Australien, og panelet har fire steder', (await T(() => [document.querySelectorAll('#solsystemToplag .ak-sted').length, document.querySelectorAll('#solsystemForklaring .sted-liste li').length].join())) === '2,4', await kort());
// Overblikket: fire kloder, der svarer på spørgsmålet i trin 1 (afstanden er størst, når det er sommer i Danmark)
const skilte = (await F('skilte')).map((l) => l.join(' '));
tjek('overblikket: fire kloder med dato og årstid, og afstandene står ved juni og december', skilte.length === 4 && skilte[1] === '21. juni sommer i Danmark 152 mio. km' && skilte[3] === '21. december vinter i Danmark 147 mio. km' && skilte[0] === '20. marts forår i Danmark', JSON.stringify(skilte));
// Første trin: Jorden kører rundt om Solen, og datoen på skyderen følger med tabellen
// Spol og læs tabellen og skyderen i ét skridt: Jorden kører videre i rigtig tid mellem to evaluate, og krydses en uge
// imellem (tabellen og skyderen skrives om én gang om ugen), viser de to forskellige datoer (fejlede under belastning).
const datoFør = await dato();
const [datoEfter, skyderDato] = await T(() => {
  atomlabTest.solsystem.spol(3);
  return [document.querySelector('#solsystemToplag .ak-dato').textContent, Number(document.querySelector('#solsystemToplag input[type=range]').value)];
});
const dagAf = (t) => { const [d, m] = t.split('. '); return dagIÅret(MÅNEDER.indexOf(m) + 1, Number(d)); };
tjek(`første trin: Jorden kører rundt (${datoFør} → ${datoEfter}), og skyderen følger med`, datoFør !== datoEfter && Math.abs(dagAf(datoEfter) - skyderDato) <= 7, skyderDato);
tjek('bjælken: "‹" og "Næste: forår i nord ›"', JSON.stringify(await bjælke()) === JSON.stringify(['‹', 'Næste: forår i nord ›']), JSON.stringify(await bjælke()));
tjek('Indstillinger: kun kontakten "Tæt på Jorden" (datoen står i kortet)', JSON.stringify(await T(() => atomlabTest.solsystem.styr().map((x) => x.navn))) === JSON.stringify(['Tæt på Jorden']), JSON.stringify(await T(() => atomlabTest.solsystem.styr())));
// Tidsknappen: under pause står Jorden stille, men den følger stadig skyderen (altid() kører også under pause)
await T(() => atomlabTest.solsystem.sætTid('pause'));
const pauseFør = await T(() => [atomlabTest.solsystem.tid(), atomlabTest.solsystem.fænomen().jordPlads()]);
await sætDato(172);
const pauseEfter = await T(() => [atomlabTest.solsystem.tid(), atomlabTest.solsystem.fænomen().jordPlads()]);
tjek('under pause: uret står stille, men Jorden glider hen til datoen på skyderen', pauseFør[0] === pauseEfter[0] && Math.hypot(...pauseFør[1].map((v, i) => v - pauseEfter[1][i])) > 1, JSON.stringify([pauseFør, pauseEfter]));
await T(() => atomlabTest.solsystem.sætTid('spil'));
const højde = await T(() => { const r = document.querySelector('#solsystemToplag input[type=range]').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [r.height, e.type]; });
tjek('skyderen er mindst 44 px høj og kan rammes', højde[0] >= 44 && højde[1] === 'range', JSON.stringify(højde));
await næste();
tjek('trin 2: forår i nord', (await undertekst()).includes('Forår i nord'), await undertekst());
tjek('forår: 20. marts og ca. 12 timer i Danmark', (await dato()) === '20. marts' && (await række('Danmark')).includes('12 t 11 min'), await række('Danmark'));
tjek('ordet "jævndøgn" kan trykkes på', await T(() => Boolean(document.querySelector('.fagord[data-ord="jaevndoegn"]'))));
await næste();
tjek('sommer: Danmark 17 t 32 min', (await række('Danmark')).includes('17 t 32 min'), await række('Danmark'));
// Lysbundtet: Jorden holder middag i Danmark, og strålerne ender på overfladen
const holdMiddag = async () => { await T(() => { const k = atomlabTest.solsystem; for (let i = 0; i < 300 && !(k.fænomen().bundt().middag === 'står' && k.fænomen().bundt().lys === 1); i++) k.spol(0.1); k.spol(2.2); }); return F('bundt'); };
const juni = await holdMiddag();
const danmark = await F('danmark');
tjek('pausen: Danmark vender mod Solen (Danmarks prik står midt i lysbundtet)', danmark.reduce((x, v, i) => x + v * juni.normal[i], 0) > 0.9999, JSON.stringify([danmark, juni.normal]));
tjek('bundtet rammer i Solens rigtige højde (som middagshøjde())', Math.abs(juni.højde - hSommer) < 0.1, juni.højde);
tjek('strålerne ender på Jordens overflade', (await F('stråler')).every((r) => Math.abs(r - 1) < 0.001));
tjek('sommer: midnatssol i Nordgrønland', /midnatssol/i.test(await række('Nordgrønland')), await række('Nordgrønland'));
tjek('sommer: kort dag i Australien', (await række('Australien')).includes('9 t 54 min'), await række('Australien'));
tjek('årstiden: sommer i Danmark, vinter i Australien, ingen sommer og vinter ved ækvator',
  (await række('Danmark')).includes('sommer') && (await række('Australien')).includes('vinter') && (await række('Ækvator')).includes('ingen sommer og vinter'), await kort());
tjek('panelet siger vinter i Australien', (await page.textContent('#solsystemForklaring')).includes('Australien (Sydney) · vinter'));
await page.waitForTimeout(400);
await page.screenshot({ path: `${UD}/1-sommer.png` });
await næste();
await næste();
const december = await holdMiddag();
tjek(`vinter: pletten er 4½ gange så lang som i juni (${(december.vist / juni.vist).toFixed(2)})`, december.vist / juni.vist > 4.4 && december.vist / juni.vist < 4.6 && december.vist === december.længde, JSON.stringify(december));
tjek('vinter: Danmark 7 t 01 min', (await række('Danmark')).includes('7 t 01 min'), await række('Danmark'));
tjek('vinter: mørketid i Nordgrønland', /mørketid/i.test(await række('Nordgrønland')), await række('Nordgrønland'));
tjek('vinter: ca. 12 timer ved ækvator', /12 t 0\d min/.test(await række('Ækvator')), await række('Ækvator'));
await page.screenshot({ path: `${UD}/2-vinter.png` });
await næste();
tjek('sidste trin: prøv selv, og bjælken har "↺ Forfra" i stedet for "Næste"', (await undertekst()).includes('Prøv selv') && JSON.stringify(await bjælke()) === JSON.stringify(['‹', '↺ Forfra']), JSON.stringify(await bjælke()));
// "‹" og prikkerne: et trin tilbage og et spring til sommer
await page.click('#solsystemBjælke button:has-text("‹")');
tjek('"‹" går tilbage til vinter', (await undertekst()).includes('Vinter i nord'), await undertekst());
await page.click('#solsystemVindue .ut-trin button:nth-child(3)');
tjek('et tryk på den tredje prik går til sommer', (await undertekst()).includes('Sommer i nord') && (await række('Danmark')).includes('17 t 32 min'), await undertekst());
await page.click('#solsystemVindue .ut-trin button:last-child');
// Skyderen: vælg selv datoen
await sætDato(172, 2);
tjek('skyderen: 21. juni giver 17 t 32 min', (await dato()) === '21. juni' && (await række('Danmark')).includes('17 t 32 min'), await kort());
tjek('skyderen: underteksten beder om at trække i datoen', (await undertekst()).includes('Træk i datoen'), await undertekst());
// Til/fra-knapperne og Forfra
await page.click('#solsystemStyr > summary'); // foldet sammen fra start (22. december 2026)
await page.click('#solsystemStyr .kontakt:has-text("Tæt på Jorden")');
tjek('kontakten "Tæt på Jorden" er tændt', (await T(() => atomlabTest.solsystem.styr())).find((x) => x.navn === 'Tæt på Jorden')?.til === true);
// Trækker man datoen til december tæt på, vokser pletten, og kameraet ser stadig lyset fra siden
await sætDato(355);
const trukket = await F('bundt');
const vinkel = await T(async () => { const { verden } = await import('/js/scene3d.js'); const d = verden.kamera.position.clone().sub(verden.styring.target).setY(0).normalize(); const j = atomlabTest.solsystem.fænomen().jordPlads(); const r = Math.hypot(...j); return Math.abs(d.x * j[0] / r + d.z * j[2] / r); });
tjek('tæt på: datoen trukket til december giver den lange plet, set fra siden', trukket.længde / juni.længde > 4.4 && trukket.middag === 'står' && vinkel < 0.1, JSON.stringify([trukket, vinkel]));
// Aksen hælder til en anden side i billedet i oktober, så billedet passes ind igen, når man har trukket (N stod bag kortet)
await sætDato(290, 4);
const [n, k] = await T(() => { const r = document.querySelector('#solsystemToplag .aarstid-kort').getBoundingClientRect(); return [atomlabTest.solsystem.fænomen().nord(), [r.right, r.bottom]]; });
tjek('tæt på: efter et træk til oktober er N fri af kortet', n[0] > k[0] || n[1] > k[1], JSON.stringify([n, k]));
await page.click('#solsystemBjælke button:has-text("Forfra")');
tjek('Forfra går tilbage til første trin', (await undertekst()).includes('Jorden og Solen'), await undertekst());
await page.screenshot({ path: `${UD}/3-oversigt.png` });

// Jorden og Månen: NASA-billederne er hentet (2k i tests), og dagbilledet følger årstiden
const kloder = await T(async () => {
  const m = await import('/js/kosmos/jorden.js');
  await m.billederHentet();
  await new Promise((r) => setTimeout(r, 0));
  const { verden } = await import('/js/scene3d.js');
  const fil = (t) => t?.image?.dataset?.fil ?? t?.image?.src?.split('/').pop() ?? 'tegnet'; // (hentBillede: src er en blob-adresse)
  let u = null;
  verden.scene.traverse((o) => { if (!u && o.material?.uniforms?.dagA) u = o.material.uniforms; });
  const iBrug = { dag: fil(u.dagA.value), nat: u.harNat.value, skyer: u.harSkyer.value, højde: u.harHoejde.value, hav: u.harHav.value };
  // Dagbilledet glider mellem januar (dag 15), april (105), juli (196) og oktober (288)
  const jorden = m.lavJorden(1);
  await m.billederHentet();
  await new Promise((r) => setTimeout(r, 0));
  const blanding = [15, 60, 300, 5].map((d) => { jorden.sætDato(d); const v = jorden.materiale.uniforms; return [fil(v.dagA.value), fil(v.dagB.value), Math.round(v.dagMix.value * 1000) / 1000]; });
  const måne = m.lavMånen(0.3);
  await m.billederHentet();
  await new Promise((r) => setTimeout(r, 0));
  const mu = måne.materiale.uniforms;
  jorden.materiale.dispose();
  måne.materiale.dispose();
  return { iBrug, blanding, måne: [fil(mu.kort.value), mu.forskydU.value, mu.harHoejde.value] };
});
tjek('Jorden bruger NASA-billederne (dag, byernes lys, skyer, bjerge og hav)', kloder.iBrug.dag.includes('jorden-dag-') && kloder.iBrug.dag.endsWith('-2k.jpg') && kloder.iBrug.nat && kloder.iBrug.skyer && kloder.iBrug.højde && kloder.iBrug.hav, JSON.stringify(kloder.iBrug));
const [jan, feb, okt, nyår] = kloder.blanding;
tjek('dag 15: kun januar', jan[0] === 'jorden-dag-01-2k.jpg' && jan[2] === 0, JSON.stringify(jan));
tjek('dag 60: halvvejs mellem januar og april', feb[0] === 'jorden-dag-01-2k.jpg' && feb[1] === 'jorden-dag-04-2k.jpg' && feb[2] === 0.5, JSON.stringify(feb));
tjek('dag 300: lidt efter oktober, på vej mod januar', okt[0] === 'jorden-dag-10-2k.jpg' && okt[1] === 'jorden-dag-01-2k.jpg' && Math.abs(okt[2] - 12 / 92) < 0.002, JSON.stringify(okt));
tjek('dag 5: næsten januar (hen over nytår)', nyår[0] === 'jorden-dag-10-2k.jpg' && nyår[1] === 'jorden-dag-01-2k.jpg' && Math.abs(nyår[2] - 82 / 92) < 0.002, JSON.stringify(nyår));
tjek('Månen bruger LRO-kortet med forsiden mod Jorden og bjerge', kloder.måne[0] === 'maanen-2k.jpg' && kloder.måne[1] === 0.25 && kloder.måne[2] === 1, JSON.stringify(kloder.måne));
// Skift fænomen: tabellen forsvinder
await T(() => atomlabTest.solsystem.vælg('solstorm'));
tjek('kortet forsvinder, når man skifter fænomen', !(await T(() => document.querySelector('#solsystemToplag').children.length)));

// Kortet og scenen på alle størrelser: Kortet ses, skyderen er høj nok, og hverken kortet, linjen eller Indstillinger
// dækker hinanden eller kloderne
for (const [navn, w, h, touch] of [['telefon-højkant', 412, 800, true], ['telefon-langs', 892, 412, true], ['tablet-højkant', 800, 1160, true], ['tablet-langs', 1280, 700, false]]) {
  const s = await side({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const mål = () => s.evaluate(async () => {
    const k = atomlabTest.solsystem;
    k.spol(4);
    for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); // (kameraet vendes mod målet, når billedet tegnes)
    const r = (v) => { const e = document.querySelector(v)?.getBoundingClientRect(); return e?.height ? [e.left, e.top, e.right, e.bottom] : null; };
    const kort = r('#solsystemToplag .aarstid-kort'), linje = r('#solsystemVindue .undertekst'), styr = r('#solsystemStyr'), v = r('#solsystemVindue');
    const over = (a, b) => a && b && a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1;
    const kloder = k.fænomen().påSkærmen().map((p) => [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r]);
    return {
      kort, skyder: document.querySelector('#solsystemToplag input[type=range]').offsetHeight, fri: Boolean(kort && linje) && !over(kort, linje) && !over(kort, styr),
      kloder: kloder.every((q) => !over(q, kort) && !over(q, linje) && q[0] > v[0] && q[2] < v[2] && q[1] > v[1]), px: kloder,
      synlige: [...document.querySelectorAll('#solsystemToplag .ak-sted')].filter((e) => e.offsetHeight).length, plads: k.fænomen().plads(),
    };
  });
  const et = await mål();
  tjek(`${navn}: kortet ses fri af linjen og Indstillinger, og skyderen er 44 px høj`, et.fri && et.skyder >= 44 && et.synlige === (navn.startsWith('telefon') ? 1 : 2), JSON.stringify(et));
  tjek(`${navn}: de fire kloder er i billedet og fri af kortet og linjen`, et.kloder && et.px.length === 4, JSON.stringify(et));
  for (const nr of [3, 5]) {
    await s.evaluate((nr) => document.querySelector(`#solsystemVindue .ut-trin button:nth-child(${nr})`).click(), nr); // (uden at rulle siden)
    const m = await mål();
    tjek(`${navn}, trin ${nr}: Jorden er i billedet og fri af kortet og linjen`, m.kloder && m.fri, JSON.stringify(m));
  }
  if (navn === 'telefon-højkant') {
    tjek('telefon: panelet viser de fire steder', (await s.$$('#solsystemForklaring .sted-liste li')).length === 4);
    await s.screenshot({ path: `${UD}/4-telefon.png`, fullPage: true });
  }
  await s.context().close();
}

await b.close();
console.log('\nKonsol:', fejl.length ? fejl.join('\n') : 'ingen fejl');
console.log(`${ok} OK, ${dårlig} FEJL`);
process.exit(dårlig || fejl.length ? 1 : 0); // konsolfejl tæller også som fejl
