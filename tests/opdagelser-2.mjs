// Opdagelserne (#opdagelser, docs/plan-videnskabsfolk.md, afsnit 7), del 2: bøgerne om Ørsted, Curie, Einstein og Bohr. Listen, hylden,
// bladringen og de fem første bøger står i opdagelser.mjs, og det fælles i opdagelser-faelles.mjs (delt 25. december 2026).
// Først det, der kan tjekkes i Node (tekster, tal, kilder og fælder), og så i browseren: forsiderne, turene, gåderne, bøgerne selv,
// "Om …" og linkene begge veje. Budgettet for "Om …" og siderne tjekkes for alle bøger øverst i opdagelser.mjs.
import { læsSlutKort } from './hjaelp.mjs';
import { tjek, PROJEKT, læsSlutBog, åbnBrowser, nySide, toBilleder, vent, ståStille, påHylden, slut } from './opdagelser-faelles.mjs';
import { bogMed, byggede } from '../js/data/opdagelser.js';
import { existsSync, readFileSync } from 'node:fs';
import { forløbMed, forløbI } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { CITATER } from '../js/data/citater.js';

// ---------- Uden browser ----------
// "Om Einstein" og links begge veje (E5, drejebogen afsnit 10 og 12): bogens sidste opslag, Gør det selv i Rejsen i tid
// (dér er det "du", der flyver, og tvillingen bliver hjemme), Mileva Marić-linjen og turens snyd i Ærligt talt, og
// citatet og Stjerneovnen linker til opslaget om energien
{
  const t = await bogMed('einstein').tekster();
  const ærligt = t.OM.ærligt.punkter.join(' ');
  const html = readFileSync(PROJEKT + 'index.html', 'utf8');
  tjek('"Om Einstein": sidste opslag efter tyngden, 26 år og 38 milliontedele sekund, Rejsen i tid med dig og tvillingen, Mileva Marić og turens snyd i Ærligt talt, og citatet og Stjerneovnen linker til energien',
    t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,tiden,energien,tyngden,om' && t.LIGNINGER.tyngden.videre === 'Havde han ret?'
    && t.OM.tal[0].tal === '26 år' && /^38 /.test(t.OM.tal[1].tal) && t.OM.knap.gaa === 'kosmos:tid' && /dig/.test(t.OM.knap.linje) && /tvilling/.test(t.OM.knap.linje) && /904/.test(t.OM.knap.linje)
    && /Mileva Marić/.test(ærligt) && /målte ikke selv/.test(ærligt) && /10 millioner/.test(ærligt) && /6 millioner km/.test(ærligt) && !/fysikeren Mileva/.test(ærligt)
    && CITATER.einsteinEnergi?.bog?.id === 'einstein:energien' && html.includes('data-gaa="opdagelser:einstein:energien"'));
}
// Einsteins forside (E1, docs/drejebog-einstein.md afsnit 3, 4 og 11): spørgsmålet er bogens røde tråd, introduktionen
// (Bern 1905, 26 år, de to regler, højst fem sætninger og et spørgsmål til sidst), vignetten (uret viser 7 som Einsteins
// tog på s. 893, bogstaverne t og V), portrættet og skriften med licensen og kilden
{
  const e = bogMed('einstein');
  const t = await e.tekster();
  const i = t.FORSIDE.intro;
  const sætninger = (i?.tekst.match(/[.!?](\s|$)/g) ?? []).length;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  tjek('Einsteins forside: spørgsmålet "Hvad sker der, når lyset er lige hurtigt for alle?", introduktionen (Bern 1905, 26 år, de to regler, højst fem sætninger, slutter med et spørgsmål) og vignetten med uret på 7, t og V',
    e.spørgsmål === 'Hvad sker der, når lyset er lige hurtigt for alle?' && t.FORSIDE.spørgsmål === e.spørgsmål && /Bern/.test(i?.sted) && /1905/.test(i?.sted)
    && /\b26\b/.test(i?.tekst) && /Albert Einstein/.test(i?.tekst) && /tomme rum/.test(i?.tekst) && /jævnt/.test(i?.tekst) && sætninger <= 5 && i.tekst.endsWith('?')
    && t.FORSIDE.vignet?.klokken === 7 && t.FORSIDE.vignet.tid === 't' && t.FORSIDE.vignet.lys === 'V' && t.FORSIDE.vignet.alt && /omkring 42/.test(t.FORSIDE.portrætTekst)
    && t.OPSLAG[0].slags === 'forside',
    JSON.stringify({ sætninger }));
  tjek('Einsteins bog: ryggen er bordeaux med sølv, skriften er Old Standard (almindelig og kursiv, OFL), og portrættet og skriften står i KILDER.md',
    e.stil.ryg === '#4a1f2a' && e.stil.rygKant === '#b8b8b8' && /AtomLab Old Standard/.test(e.stil.skrift)
    && ['fonts/atomlab-oldstandard.woff2', 'fonts/atomlab-oldstandard-kursiv.woff2'].every((f) => existsSync(PROJEKT + f))
    && /Old Standard Project Authors/.test(læs('fonts/OFL.txt')) && /atomlab-oldstandard\.woff2/.test(læs('fonts/KILDER.md'))
    && /`einstein\.webp`.*Schmutzer/.test(læs('billeder/biblioteket/KILDER.md')));
}

// Einsteins tur (E2, drejebogen afsnit 5, test 4): fire trin med kapitel, to gæt (rundturen og batteriet, ét rigtigt hver), højst to
// sætninger i Så, ordene i Ordbogen (kun i forløbets linje), og regnestykkerne bag turen: 9,9 af 20 sekunder ved 87 %,
// 4 milliardtedele gram, over 4 millioner ton i sekundet for Solen, +45 − 7 = 38 ved GPS-højden (bagud ved rumstationen)
// og ca. 10 km fejl i afstanden til satellitterne efter en dag. "Det så du" har ligningerne som den vigtige vej (vises først, når E3 har bygget opslaget)
{
  const e = bogMed('einstein');
  const t = await e.tekster();
  const fl = forløbMed(e.forløb);
  const fejlE = [];
  if (!fl || fl.del !== 'opdagelser' || !forløbI('opdagelser').includes(fl)) fejlE.push('forløbet');
  if (fl?.trin.map((x) => x.id).join() !== 'toget,rundtur,vaegten,gps') fejlE.push('trinene');
  // Lysuret i rundturens forklaring er prikket (brugerens fund 8. december 2026)
  if (!fl?.trin[1]?.ord.includes('lysur') || !/lysur/.test(fl?.trin[1]?.mere ?? '')) fejlE.push('lysuret i trin 2');
  for (const x of fl?.trin ?? []) {
    if (!x.kapitel || !x.spørg || !x.gør || !x.så) fejlE.push(`${x.id}: teksterne`);
    if ((x.så.replace(/\bca\. /g, 'ca ').match(/[.!?](\s|$)/g) ?? []).length > 2) fejlE.push(`${x.id}: Så er over to sætninger`);
    if (x.gæt && (x.gæt.valg.length < 2 || x.gæt.valg.filter((v) => v.svar === 'Rigtigt gættet!').length !== 1 || x.gæt.valg.some((v) => v.tekst.length > 22))) fejlE.push(`${x.id}: gættet`);
    for (const o of x.ord) {
      const ord = ORDBOG.find((y) => y.id === o);
      if (!ord || (ord.kunI && !ord.kunI.split(',').map((y) => y.trim()).includes('.fl-tekst')) || ord.tekst.length > 260 || !ord.former.some((f) => `${x.spørg} ${x.så} ${x.mere ?? ''}`.toLowerCase().includes(f))) fejlE.push(`${x.id}: ordet ${o}`); // (mere: lysuret, 8. december 2026)
    }
  }
  if (fl?.trin.filter((x) => x.gæt).map((x) => x.id).join() !== 'rundtur,vaegten') fejlE.push('gæt i trin 2 og 3 (B4)');
  // B20 (30. november 2026): korte Spørg, et "Hvorfor …?" i trin 1-3 (højst tre sætninger) og hvorfor i Så i trin 4 (med
  // knappen blev lærredet for lille på telefonen), og E = mc² er delt i Så og "Hvad betyder E = mc²?" med energien i noget,
  // der ligger stille. Opsamlingen siger ikke, at massen "bliver til" energi
  const ordE = (y) => (y ?? '').split(/\s+/).filter(Boolean).length;
  for (const x of fl?.trin ?? []) {
    if (ordE(x.spørg) > 28 || (x.id !== 'gps' && (!x.mereSpørg || !x.mere)) || (x.mere?.replace(/\bca\. /g, 'ca ').match(/[.!?](\s|$)/g) ?? []).length > 3) fejlE.push(`${x.id}: B20`);
  }
  if (!/højden mere end farten/.test(fl?.trin[3].så)) fejlE.push('gps: hvorfor i Så');
  if (!/E = mc²/.test(fl?.trin[2].så) || !/E = mc²/.test(fl?.trin[2].mereSpørg) || !/ligger stille/.test(fl?.trin[2].mere) || /blevet til energi|bliver til energi/.test(JSON.stringify(fl?.opsamling))) fejlE.push('E = mc²');
  if (!/GPS/.test(fl?.kernesætning) || !/E = mc²/.test(fl?.kernesætning) || /intet kan/i.test(fl?.kernesætning)) fejlE.push('kernesætningen');
  if (/stikkontakt/.test(fl?.trin[2].spørg) || !/Lys og varme/.test(fl?.trin[2].spørg) || !/batteri/i.test(fl?.trin[2].spørg)) fejlE.push('batteriet (fælden med lampen i stikkontakten)');
  const tal = {
    lys: t.dansk(t.LYSETS_FART_KMT / 1e6), ur: t.dansk(t.egentid(t.HJEMME, 0.87), 1), gram: t.småGram(t.massetab() * 1000),
    sol: t.solensTabTon() / 1e6, gps: t.gpsTal(t.GPS_HØJDE), lav: t.gpsTal(t.RUMSTATIONEN).iAlt, km: t.gpsFejlKm(),
    lige: Math.abs(t.gpsUr(3200).iAlt) < 0.5,
  };
  if (tal.lys !== '1.079' || tal.ur !== '9,9' || tal.gram !== '0,000 000 004' || !(tal.sol > 4 && tal.sol < 4.4)) fejlE.push('turens tal');
  if (tal.gps.højde !== 45 || tal.gps.fart !== 7 || tal.gps.iAlt !== 38 || tal.lav >= 0 || !(tal.km > 10 && tal.km < 12) || !tal.lige) fejlE.push('GPS-tallene');
  if (t.OPSLAG.map((o) => o.id).join() !== 'forside,fortaelling,tiden,energien,tyngden,om' || t.OPSLAG[1].slags !== 'scene') fejlE.push('opslagene');
  if (t.VEJE.veje[0].opslag !== 'tiden' || !t.VEJE.veje[0].primær || t.VEJE.veje.length !== 3 || t.VEJE.veje[1].fænomen?.join() !== 'kosmos,tid') fejlE.push('vejene');
  if (t.FRI.kapitler.map((k) => k.id).join() !== 'toget,rundtur,vaegten,gps') fejlE.push('laboratoriet');
  tjek('Einsteins tur: fire trin (toget, rundturen, batteriet og GPS-uret) med kapitel og to gæt, ordene i Ordbogen, og tallene: 9,9 af 20 sekunder, 4 milliardtedele gram, +45 − 7 = 38 og ca. 10 km',
    !fejlE.length, `${fejlE.join('; ')} ${JSON.stringify(tal)}`);
}

// Einsteins ligning om tiden (E3, drejebogen afsnit 7): "Regn selv" giver 4,32 s pr. døgn ved 1 % (den lette udgave, og
// 4,3201 med den rigtige), 0,38 mod 0,51 ved 87 %, og 0,000 000 000 37 s ved 100 km/t. Svaret blandt valgene er det
// regnede. Siden er sat linje for linje (33 linjer og tre formler), stederne er linje 9-12 og 27-33, og "Det så du"
// spørger "Men hvordan skrev han det?"
{
  const t = await bogMed('einstein').tekster();
  const L = t.LIGNINGER.tiden;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejlL = [];
  const døgn = t.bagudPrDøgn(L.regn.β), rigtig = t.bagudPrDøgn(L.regn.β, false);
  if (Math.abs(døgn - 4.32) > 0.0005 || Math.abs(rigtig - 4.3201) > 0.0001) fejlL.push(`døgnet: ${døgn} og ${rigtig}`);
  if (t.dansk(t.bagudLet(0.87), 2) !== '0,38' || t.dansk(t.bagudRigtig(0.87), 2) !== '0,51') fejlL.push('87 %');
  if (t.småGram(t.bagudPrDøgn(100 / 3.6 / t.LYSETS_FART), 11) !== '0,000 000 000 37') fejlL.push('100 km/t');
  if (L.regn.valg.find((v) => v.rigtig)?.tekst !== `${t.dansk(døgn, 1)} sekunder` || !L.regn.nørd.tekst.includes('0,38') || !L.regn.nørd.tekst.includes('0,51')) fejlL.push('svaret og nørd-teksten');
  // Regnestykket i ligningen (8. december 2026): svaret passer med uret "Fløjet" i turen ved alle fire farter, og tallene
  // på skærmen regner rigtigt (t · den afrundede rod giver det samme svar med én decimal)
  for (const β of t.URETS_FARTER) {
    const r = t.tidRegnestykke(β), ur = t.dansk(t.egentid(t.HJEMME, β), 1);
    const rod = Number(r.tekster[4].match(/Ca\. ([\d,]+)/)[1].replace(',', '.'));
    if (r.linjer.length !== 6 || r.svar !== ur || t.dansk(t.HJEMME * rod, 1) !== ur || !r.linjer[5].includes(`${ur} s`)) fejlL.push(`regnestykket ved ${β}: ${r.svar}, ${ur}, ${rod}`);
  }
  const r99 = t.tidRegnestykke(0.99);
  if (!r99.tekster[2].endsWith('= 0,9801') || !r99.tekster[3].endsWith('= 0,0199') || !/0,141/.test(r99.tekster[4]) || r99.svar !== '2,8' || !/afrundet/.test(r99.tekster[4])) fejlL.push('regnestykket ved 99 %');
  if (!L.regn.formelStart || L.regn.trin.some((x) => !x.formel) || !/4,3 s/.test(L.regn.formelSvar) || !/0,0001/.test(L.regn.trin[1].formel)) fejlL.push('formlen i "Regn selv"');
  const tekst = L.side.linjer.filter((l) => !l.f);
  const linjeNr = (id) => tekst.map((l, i) => (l.sted === id ? i + 1 : 0)).filter(Boolean);
  if (tekst.length !== 33 || L.side.linjer.filter((l) => l.f).length !== 3) fejlL.push('linjerne på s. 904');
  if (linjeNr('formlen').join() !== '9,10,11,12' || linjeNr('rundturen').join() !== '27,28,29,30,31,32,33') fejlL.push('stedernes linjer');
  if (L.ligning.led.map((x) => x.id).join() !== 't,tau,v,V,brok,kvadrat,enminus,rod' || !L.ligning.led.find((x) => x.id === 'V').idag) fejlL.push('led for led');
  if (t.VEJE.sætning !== 'Men hvordan skrev han det?' || t.VEJE.veje[0].opslag !== 'tiden') fejlL.push('"Det så du"');
  if (!/`einstein-s904\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !/`einstein-s641\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !existsSync(PROJEKT + 'billeder/biblioteket/einstein-s641.webp')) fejlL.push('KILDER.md og s. 641');
  tjek('Einsteins ligning om tiden: 4,32 s om dagen ved 1 % af lysets fart, 0,38 mod 0,51 ved 87 %, s. 904 sat linje for linje med stederne i linje 9-12 og 27-33, led for led i drejebogens orden, og "Men hvordan skrev han det?"',
    !fejlL.length, fejlL.join('; '));
}
// Einsteins energi og tyngde (E4, drejebogen afsnit 8 og 9): "Regn selv" 2 giver 4,0 · 10⁻¹² kg for lampens time (og 4 · 10⁻⁹ g
// med Einsteins egne tal) og 4,3 · 10⁹ kg/s for Solen, "Regn selv" 3 giver 16, 6 og 10. Siderne er sat linje for linje (s. 641:
// 29 linjer og fire formler, stederne i linje 12-21 og 22-24, s. 845: 21 linjer og ti formler, stederne i linje 1-2 og 9-10),
// led for led i drejebogens orden, s. 845 står i KILDER.md, ordene masse og feltligning er i Ordbogen, og kernesætningen har
// fået sin sidste sætning
{
  const t = await bogMed('einstein').tekster();
  const E = t.LIGNINGER.energien, G = t.LIGNINGER.tyngden;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const fejl4 = [];
  if (Math.abs(t.massetab() - 4.0e-12) > 0.01e-12) fejl4.push(`lampen: ${t.massetab()}`);
  if (Math.abs(t.einsteinsGram(t.massetab() * t.LYSETS_FART ** 2 * t.ERG_PR_JOULE) - 4.0e-9) > 0.01e-9 || t.einsteinsGram(3.6e12) !== 4e-9) fejl4.push('Einsteins egne tal');
  const sol = t.SOLEN_W / t.LYSETS_FART ** 2;
  if (Math.abs(sol - 4.26e9) > 0.01e9 || !/4,3 milliarder kg/.test(E.regn.efter.res) || !/over 4 millioner ton/.test(E.regn.efter.res)) fejl4.push(`Solen: ${sol}`);
  if (E.regn.valg.find((v) => v.rigtig)?.tekst !== '4 milliardtedele gram' || !E.regn.trin[1].res.endsWith('0,000 000 000 004 kg')) fejl4.push('svaret i "Hvor meget lettere?"');
  if (!/28\.500 år/.test(t.energiEksempel(0.001)) || !/28,5 millioner år/.test(t.energiEksempel(1)) || !/28,5 år/.test(t.energiEksempel(1e-6)) || !/i en time/.test(t.energiEksempel(t.massetab()))) fejl4.push('E = mc² med de tre masser');
  // Regnestykket i E = mc² (8. december 2026): c afrundet til 300.000.000, så E = m · 9 · 10¹⁶ passer med tallene på skærmen,
  // og batteriets masse er ikke et af valgene (det er svaret i "Regn selv" regnet baglæns)
  const e1 = t.energiRegnestykke(0.001);
  if (e1.linjer.length !== 4 || e1.svar !== '90.000.000.000.000' || !/28\.500 år/.test(e1.tekster[3]) || !/afrundet/.test(e1.tekster[1])) fejl4.push('regnestykket i E = mc²');
  if (E.ligning.slut.valg.map((x) => x.v).join() !== '0.000001,0.001,1' || !E.regn.formelStart || E.regn.trin.some((x) => !x.formel) || !/0,000 000 004 g/.test(E.regn.formelSvar)) fejl4.push('valgene og formlen i energien');
  if (t.felterIAlt() !== 16 || t.dobbelte() !== 6 || t.forskellige() !== 10 || G.regn.valg.find((v) => v.rigtig)?.tekst !== '10' || !/zehn Gleichungen/.test(G.regn.svar) || G.regn.skema?.n !== 4) fejl4.push('16, 6 og 10');
  const nr = (L, id) => L.side.linjer.filter((l) => !l.f).map((l, i) => (l.sted === id ? i + 1 : 0)).filter(Boolean).join();
  if (E.side.linjer.filter((l) => !l.f).length !== 29 || E.side.linjer.filter((l) => l.f).length !== 4 || nr(E, 'massen') !== '12,13,14,15,16,17,18,19,20,21' || nr(E, 'radium') !== '22,23,24') fejl4.push('linjerne på s. 641');
  if (G.side.linjer.filter((l) => !l.f).length !== 21 || G.side.linjer.filter((l) => l.f).length !== 10 || nr(G, 'ti') !== '1,2' || nr(G, 'stof') !== '9,10'
    || G.side.linjer.filter((l) => l.f).map((l) => l.nr).join() !== '(2),(3),(3a),(4),(2a),(5),(6),(3a),(7),(7a)') fejl4.push('linjerne på s. 845');
  if (E.ligning.led.map((x) => x.id).join() !== 'L,V2,brok,masse,tal' || G.ligning.led.map((x) => x.id).join() !== 'g,G,im,kappa,T,halv,lig') fejl4.push('led for led');
  if (!/`einstein-s845\.webp`/.test(læs('billeder/biblioteket/KILDER.md')) || !/SitzungsberichtePreussAkad19152/.test(læs('billeder/biblioteket/KILDER.md'))) fejl4.push('KILDER.md');
  if (!ORDBOG.some((o) => o.id === 'masse' && /træg|sætte i gang/.test(o.tekst)) || !ORDBOG.some((o) => o.id === 'feltligning') || ORDBOG.some((o) => ['masse', 'feltligning'].includes(o.id) && o.tekst.length > 260)) fejl4.push('Ordbogen');
  if (!/På de næste sider kan du læse de tre ligninger, som han selv skrev dem\.$/.test(forløbMed('lige-hurtigt')?.kernesætning ?? '')) fejl4.push('kernesætningen');
  if (/stikkontakt/.test(E.regn.intro) || !/batteri/i.test(E.regn.intro) || !/lys og varme/.test(E.regn.intro)) fejl4.push('fælden med lampen');
  // Tempoet i regnestykkerne (jeres ønske 11. december 2026): bogstaverne 2 s, hvert trin 2,5 s, svaret står 4 s, og så er
  // afspilningen slut. forrige() og næste() går ét trin og stopper kørslen. Tjekket med falske timere (ingen ventetid)
  {
    const { lavAfspiller, TRIN_TID, BOGSTAV_TID, SVAR_TID } = await import('../js/bog-regnestykke.js');
    const ægte = globalThis.setTimeout, ventetider = [], kø = [];
    globalThis.setTimeout = (f, ms) => { ventetider.push(ms); kø.push(f); return kø.length; };
    const vist = [];
    let slut = 0;
    const a = lavAfspiller({ antal: 6, vis: (i) => vist.push(i), vedSkift: () => { slut++; } });
    a.start();
    while (kø.length) kø.shift()();
    const kørerEfter = a.kører();
    a.forrige(); a.forrige();
    const tilbage = [a.nr(), a.kører()];
    a.start({ fra: 2 });
    a.næste();
    const frem = [a.nr(), a.kører(), kø.length];
    kø.length = 0;
    globalThis.setTimeout = ægte;
    const tempo = TRIN_TID === 2500 && BOGSTAV_TID === 2000 && SVAR_TID === 4000 && ventetider.slice(0, 6).join() === '2000,2500,2500,2500,2500,4000';
    if (!tempo || vist.slice(0, 6).join() !== '0,1,2,3,4,5' || kørerEfter || slut !== 1 || tilbage.join() !== '3,false' || frem.join() !== '3,false,1') fejl4.push(`afspilleren: ${JSON.stringify({ ventetider, vist, kørerEfter, slut, tilbage, frem })}`);
  }
  tjek('Einsteins energi og tyngde: 4,0 · 10⁻¹² kg for lampens time (4 · 10⁻⁹ g med Einsteins tal), 4,3 milliarder kg i sekundet for Solen, 16, 6 og 10, s. 641 og s. 845 sat linje for linje med stederne, led for led, KILDER.md, Ordbogen og kernesætningen, og regnestykkernes tempo (bogstaverne 2 s, trinene 2,5 s, svaret 4 s, frem og tilbage stopper kørslen)',
    !fejl4.length, fejl4.join('; '));
}
// Ørsteds forside (Ø1, docs/drejebog-oersted.md afsnit 3, 4 og 11): spørgsmålet, introduktionen (1820 uden en dag, 42 år), og
// forsiden røber ikke svaret (ringen og magnetfeltet). En bog, der kun har forsiden, siger, at resten er på vej
{
  const b = bogMed('oersted');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.kompas.tekst, F.kompas.alt, F.portrætTekst].join(' ');
  tjek('Ørsteds forside: spørgsmålet "Hvorfor drejede kompasnålen?", introduktionen (København 1820 uden en dag, 42 år, højst fem sætninger), årene 1777-1851, og svaret (ringen og magnetfeltet) står der ikke',
    b.spørgsmål === 'Hvorfor drejede kompasnålen?' && F.spørgsmål === b.spørgsmål && i.sted === 'København, 1820' && /\b42 år/.test(i.tekst) && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1777-1851' && /Eckersberg i 1822/.test(F.portrætTekst) && !/april|juli| ring|magnetfelt|tilfælde/i.test(alt), alt);
  tjek('Ørsteds bog: ryggen er blågrå med kobber, titlen røber ikke svaret, skriften er Bodoni (OFL, almindelig og kursiv), og Eckersbergs portræt og skriften står i KILDER.md',
    b.stil.ryg === '#2f3a44' && b.stil.rygKant === '#c98a5a' && b.titel === 'Den urolige nål' && /AtomLab Bodoni/.test(b.stil.skrift) && b.stil.skriftfiler.length === 2 && b.stil.skriftfiler.every(([, f]) => existsSync(PROJEKT + f))
    && /Bodoni Moda Project Authors/.test(læs('fonts/OFL.txt')) && /atomlab-bodoni\.woff2/.test(læs('fonts/KILDER.md')) && /`oersted\.webp`.*Eckersberg.*1822/.test(læs('billeder/biblioteket/KILDER.md')) && /'oersted':/.test(læs('billeder/biblioteket/lav_portraet.py')));
  const alene = [];
  for (const x of byggede()) { const y = await x.tekster(); if (y.OPSLAG.length === 1 && !/på vej/.test(y.FORSIDE.påVej ?? '')) alene.push(x.id); }
  tjek('en bog, der kun har forsiden, har linjen om, at resten er på vej', !alene.length, alene.join());
}
// Bohrs forside (B1, docs/drejebog-bohr.md afsnit 3, 4 og 15): introduktionen passer med faktafilen (27 år i 1913 og Rutherfords
// kerne to år før), og hverken titlen, teksten eller vignetten røber reglen (bestemte ringe og hop) eller faldet (spiralen)
{
  const b = bogMed('bohr');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.atom.tekst, F.atom.alt, F.portrætTekst].join(' ');
  tjek('Bohrs forside: spørgsmålet "Hvorfor falder elektronen ikke ind i kernen?", introduktionen (Danmark 1913, 27 år, Rutherford to år før, højst fem sætninger), årene 1885-1962, og reglen og spiralen står der ikke',
    b.spørgsmål === 'Hvorfor falder elektronen ikke ind i kernen?' && F.spørgsmål === b.spørgsmål && i.sted === 'Danmark, 1913' && /\b27 år/.test(i.tekst) && /To år før har Ernest Rutherford/.test(i.tekst) && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1885-1962' && /omkring 1922/.test(F.portrætTekst) && /alt for stor/.test(F.atom.tekst) && !/ringe\b|bestemte|hop|spring|trin|spiral|bane|forklare/i.test(alt), alt);
  tjek('Bohrs bog: titlen er "Det umulige atom", ryggen er petroleum med messing, skriften er Old Standard, og portrættet står i KILDER.md med licensen',
    b.titel === 'Det umulige atom' && b.stil.ryg === '#12444a' && b.stil.rygKant === '#d2b36a' && /AtomLab Old Standard/.test(b.stil.skrift)
    && /`bohr\.webp`.*Lagrelius.*Public domain/.test(læs('billeder/biblioteket/KILDER.md')) && /'bohr':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Curies forside (C1, docs/drejebog-curie.md afsnit 3, 4 og 15): introduktionen passer med faktafilen (30 år i april 1898, og
// Becquerel opdagede strålingen), og hverken titlen, teksten eller vignetten røber svaret (et skjult stof og hendes egen sten)
{
  const b = bogMed('curie');
  const t = await b.tekster();
  const F = t.FORSIDE, i = F.intro;
  const læs = (f) => (existsSync(PROJEKT + f) ? readFileSync(PROJEKT + f, 'utf8') : '');
  const alt = [b.titel, F.spørgsmål, i.sted, i.tekst, F.krystal.tekst, F.krystal.alt, F.portrætTekst].join(' ');
  tjek('Curies forside: spørgsmålet "Hvorfor strålede stenen mere end rent uran?", introduktionen (Paris 1898, højst fem sætninger), 30 år i april 1898, årene 1867-1934, og hverken svaret, polonium og radium eller at hun opdagede strålingen står der',
    b.spørgsmål === 'Hvorfor strålede stenen mere end rent uran?' && F.spørgsmål === b.spørgsmål && i.sted === 'Paris, 1898' && (i.tekst.match(/[.!?](\s|$)/g) ?? []).length <= 5
    && F.liv === '1867-1934' && /april 1898 var hun 30 år/.test(F.portrætTekst) && /omkring 1920/.test(F.portrætTekst) && /så anderledes ud/.test(F.krystal.tekst)
    && !/polonium|radium|radioaktiv|opdage|gemme|skjult|ukendt|nyt stof|grundstof|selv lave|lyser|glød/i.test(alt), alt);
  tjek('Curies bog: ryggen er næsten sort med sølv, skriften er Bodoni og hentes med bogen, titlen står kun ét sted, og portrættet står i KILDER.md med fotografen og hans dødsår',
    b.stil.ryg === '#17191f' && b.stil.rygKant === '#b9c6c4' && /AtomLab Bodoni/.test(b.stil.skrift) && b.stil.skriftfiler.length === 2 && b.stil.skriftfiler.every(([, f]) => existsSync(PROJEKT + f))
    && !JSON.stringify([t.FORSIDE, t.OPSLAG[0]]).includes(b.titel) && /`curie\.webp`.*Henri Manuel.*1947.*Public domain/.test(læs('billeder/biblioteket/KILDER.md')) && /'curie':/.test(læs('billeder/biblioteket/lav_portraet.py')));
}
// Curies tur, trin 1-2 (C2, docs/drejebog-curie.md afsnit 5): tallene er dem fra hendes tabel (faktafilen afsnit 1), uranets del er
// regnet af formlen, alle hænder får det rigtige tal, og teksterne røber hverken stenens tal, hendes egen sten eller svaret
{
  const b = bogMed('curie'), t = await b.tekster(), fl = forløbMed(b.forløb), fejlC = [];
  if (t.TURENS.map((p) => p.tal).join() !== '7,18,24' || t.RENT_URAN !== 24) fejlC.push('tallene');
  // Laboratoriet (C3 del 2): de 12 tal fra tabellen
  const tabel = { uransalt: 7, uransyre: 6, uranoxid: 18, sortoxid: 27, uran: 24, 'thorium-tyndt': 22, 'thorium-tykt': 53, 'begblende-de': 83, 'begblende-cz': 67, 'begblende-en': 16, 'sten-bjerg': t.STEN_BJERG, 'sten-egen': t.STEN_EGEN };
  if (JSON.stringify(Object.fromEntries(t.PRØVER.map((p) => [p.id, p.tal]))) !== JSON.stringify(tabel)) fejlC.push('de 12 tal');
  const vægt = { U: 238.03, N: 14.007, O: 15.999, H: 1.008, Th: 232.04, Cu: 63.546, P: 30.974 };
  for (const p of t.PRØVER) {
    if (!p.formel) { if (p.uran !== null) fejlC.push(`${p.id}: en cirkel uden en formel`); continue; }
    const del = p.formel.U * vægt.U / Object.entries(p.formel).reduce((n, [s, a]) => n + a * vægt[s], 0);
    if (Math.abs(del - p.uran) > 0.002) fejlC.push(`${p.id}: ${del.toFixed(3)} uran`);
  }
  // En hånd ser på pletten (m) og giver loddets dybde. Ingen hånd: Der sker ingenting
  let frø = 7;
  const tilf = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
  const hænder = {
    rolig: (m) => m.d + 0.02 * (t.pletFart(m.tal) + 2 * m.x), langsom: (m, s) => 1.6 * s, hurtig: (m, s) => 14 * s, 'ryk til bunden': () => 40,
    rystende: (m) => m.d + 0.02 * (t.pletFart(m.tal) + 2 * m.x) + 1.2 * (tilf() - 0.5), 'små hop': (m, s) => (s % 0.6 < 0.25 ? m.d + 0.25 : null), knappen: (m) => t.roligHånd(m, 0.02),
  };
  const tider = [];
  for (const p of t.PRØVER) {
    for (const [navn, hånd] of Object.entries(hænder)) {
      const v = t.lodVægt(p.tal), m = t.nyMåling(p.tal, v);
      let s = 0;
      for (; s < 20 && !m.låst; s += 0.02) t.målSkridt(m, 0.02, hånd(m, s));
      tider.push(s);
      if (!m.låst || m.d * v !== p.tal || m.d > 27 || s > 9) fejlC.push(`${navn}, ${p.id}: ${m.låst ? s.toFixed(1) : 'aldrig'}`);
    }
    const m = t.nyMåling(p.tal, t.lodVægt(p.tal));
    for (let s = 0; s < 20; s += 0.02) t.målSkridt(m, 0.02, null);
    if (m.låst || Math.abs(m.x - t.KANT) > 0.01) fejlC.push(`${p.id}: låser uden en hånd`);
  }
  tjek('Curies måler: turens tal (7, 18 og 24) og laboratoriets 12 er tabellens, uranets del er regnet af formlen, og syv slags hænder får alle det rigtige tal på højst 9 sekunder, også med det tunge lod, men uden en hånd bliver pletten ude ved kanten', !fejlC.length, fejlC.join('; ') || `${Math.min(...tider).toFixed(1)}-${Math.max(...tider).toFixed(1)} s`);
  // Trin 3 (C3): 52 og 9 fra den samme tabel. Trin 1 og 2 røber dem ikke, og ordene fra afsnit 12 siges ingen steder
  const før = JSON.stringify([fl.om, fl.trin.slice(0, 2), t.TURENS, t.OPSLAG, t.FORSIDE]), alt = JSON.stringify([fl, t.FRI, t.VEJE, t.OPSLAG, t.PRØVER.map((p) => [p.navn, p.linje])]), tre = fl.trin[2];
  tjek('Curies tur: tre trin med to gæt, turen hedder det samme som bogen, Becquerel fandt strålingen, "radioaktive" kommer først i opsamlingen, strålingen er tegnet, og trin 1 og 2 røber hverken 52, 9 eller svaret',
    fl.titel === b.titel && fl.trin.map((x) => x.id).join() === 'skuffe,maaler,sten' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '2,0,2' && /Becquerel/.test(fl.trin[0].spørg) && /Becquerel, der opdagede|ham, der opdagede/.test(fl.trin[0].mere)
    && !/radioaktiv/i.test(JSON.stringify([fl.trin, fl.kernesætning, fl.vink])) && /radioaktive/.test(fl.opsamling.betydning) && !/på vej/.test(alt) && /tegnet/.test(t.FRI.skilte.tegnet)
    && !/\b52\b|\b9\b|radium\b|selv lave|gemme[rt]? sig (?!.{0,20}skuffe)/i.test(før), før.match(/\b52\b|\b9\b|radium\b|selv lave|gemme[rt]? sig/i)?.[0]);
  tjek('Curies sten: 52 og 9 er tabellens, teksten og skiltene siger, at de to sten er de samme stoffer (kobber, uran og fosfat), svaret står ikke i spørgsmålet, og ingen siger chalcolit, elektrometer, polonium eller piezo',
    t.STEN_BJERG === 52 && t.STEN_EGEN === 9 && /\b52\b/.test(tre.spørg) && !/\b9\b/.test(tre.spørg + tre.gør + JSON.stringify(tre.gæt)) && /\b9\b/.test(tre.så) && /de samme stoffer/.test(tre.så) && /kobber, uran og fosfat/.test(t.FRI.skilte.samme)
    && !/chalcolit|torbernit|elektrometer|piezo|polonium/i.test(alt), JSON.stringify(tre));
}
// Curies gåde (C4, docs/drejebog-curie.md afsnit 6): alle veje gennem jagten prøves, og tallene er faktafilens (afsnit 3)
{
  const { GÅDE: G, TAL, TRIN, BARIUM, RADIUM_NM, UDSNIT, nyJagt, muligt, gør } = await import('../js/data/opdagelser/curie-gaade.js');
  const kendt = new Map(), kø = [nyJagt()], nøgle = (j) => JSON.stringify(j);
  while (kø.length) { const j = kø.pop(); if (kendt.has(nøgle(j))) continue; const n = muligt(j).map(([a, i]) => gør(j, a, i)); kendt.set(nøgle(j), { j, n: n.map(nøgle) }); kø.push(...n); }
  // Baglæns fra radium: Kan man nå det derfra?
  const når = new Set([...kendt].filter(([, v]) => v.j.fase === 'radium').map(([k]) => k));
  for (let før = -1; før !== når.size;) { før = når.size; for (const [k, v] of kendt) if (v.n.some((x) => når.has(x))) når.add(k); }
  const faser = new Set([...kendt.values()].map((v) => v.j.fase)), svagt = [...kendt.values()].filter((v) => v.j.fase === 'blind');
  tjek('Curies gåde: fra alle steder i jagten er der en vej til radium og over polonium, hver deling har præcis ét stærkt glas, det svage har en vej tilbage, og man kan ikke vælge, før begge er målt',
    kendt.size > 40 && når.size === kendt.size && faser.has('navn') && svagt.length === 3 && svagt.every((v) => muligt(v.j).join() === 'tilbage') && TRIN.every((t) => t.del.filter((d) => d.stærk).length === 1)
    && new Set(TRIN.map((t) => t.del.findIndex((d) => d.stærk) ^ (t.byt ? 1 : 0))).size === 2 // det stærke står ikke i den samme side alle gange
    && nøgle(gør(gør(nyJagt(), 'del'), 'følg', 1)) === nøgle(gør(nyJagt(), 'del')), `${kendt.size} steder, ${når.size} når frem`);
  const fakta = readFileSync(new URL('../docs/fakta-videnskabsfolk/curie.md', import.meta.url), 'utf8'), alt = JSON.stringify(G), tal = [...new Set((alt.replace(/Del \d af \d|før60|nu900/g, '').match(/\d+(,\d+)?/g) ?? []))].sort().join();
  tjek('Curies gåde: tallene er kun 2,5, 400, 60 og 900 (og 1898), de står i faktafilen, og teksten siger, at det er Demarçays streg, at polonium ikke gav en ny streg, og aldrig "forkert"',
    Object.values(TAL).join() === '2.5,400,60,900' && tal === '1898,2,5,400,60,900' && /2,5 gange så stærk/.test(fakta) && /400 gange/.test(fakta) && /60 gange, så \*\*900 gange/.test(fakta)
    && /Demarçay/.test(G.foto) && /polonium.*ingen ny streg/.test(G.efter.tekst) && !/forkert|opdagede (stråling|radioaktiv)/i.test(alt), tal);
  tjek('Curies stregkode: radiums streg er 381,48 nm uden for det synlige, ingen af bariums streger er tæt på, og alle er inden for billedet. Begblende står i Ordbogen med laboratoriets ord',
    RADIUM_NM === 381.48 && /381,48 nm/.test(fakta) && BARIUM.every(([nm]) => Math.abs(nm - RADIUM_NM) > 5 && nm > UDSNIT[0] && nm < UDSNIT[1] && fakta.includes(String(nm).replace('.', ','))) && RADIUM_NM > UDSNIT[0]
    && /sort, tung malm med uran i/i.test(ORDBOG.find((o) => o.id === 'begblende')?.tekst ?? '') && /sort, tung malm med uran i/.test(G.forord.tekst));
}
// Curies skur (C5, docs/drejebog-curie.md afsnit 7): tallet, der klatrede, alle veje til slutningen, og teksterne om faren ord for ord
{
  const { SKUR: S, TAL, KRYSTALLER, SØJLE, GLAS, RADIUMLYS, GAMMELT_LYS, nytSkur, muligt, gør } = await import('../js/data/opdagelser/curie-skur.js');
  const læs = (f) => readFileSync(PROJEKT + f, 'utf8'), bog = læs('docs/drejebog-curie.md'), syv = bog.slice(bog.indexOf('## 7. Opslag 4'), bog.indexOf('## 8. Opslag 5')), fakta = læs('docs/fakta-videnskabsfolk/curie.md');
  // Alle veje fra start, og om slutningen kan nås derfra
  const kendt = new Map(), kø = [nytSkur()], nøgle = (s) => JSON.stringify(s);
  while (kø.length) { const s = kø.pop(); if (kendt.has(nøgle(s))) continue; const n = muligt(s).map(([a, i]) => gør(s, a, i)); kendt.set(nøgle(s), { s, n: n.map(nøgle) }); kø.push(...n); }
  const når = new Set([...kendt].filter(([, v]) => v.s.fase === 'slut').map(([k]) => k));
  for (let før = -1; før !== når.size;) { før = når.size; for (const [k, v] of kendt) if (v.n.some((x) => når.has(x))) når.add(k); }
  tjek('Curies skur: tallet klatrer 138, 146, 174, 225 og 226,45 (faktafilens), krystallerne bliver færre, brikken er nummer 88 under barium, og fra alle steder kan man nå slutningen, men ikke de to spalter, før lampen har været slukket',
    TAL.join() === '138,146,174,225,226.45' && /138 \(som barium\), så \*\*146, 174, 225 og 226,45/.test(fakta) && S.tal.length === TAL.length && KRYSTALLER.length === TAL.length && KRYSTALLER.every((x, i) => !i || x < KRYSTALLER[i - 1])
    && SØJLE.map(([nr, t]) => nr + t).join() === '20Ca,38Sr,56Ba,88Ra' && kendt.size === når.size && gør(nytSkur(), 'sluk').fase === 'læs' && gør({ ...nytSkur(), fase: 'lampe' }, 'se', 0).fase === 'lampe', `${kendt.size} steder, ${når.size} når frem`);
  const alt = JSON.stringify(S);
  tjek('Curies skur: de to spalter og linjen under dem er ord for ord drejebogens, Maries ord fra 1908 er dem fra faktafilen, og ingen tekst siger "dødelig" eller har radium ved sengen',
    S.fare.par.length === 3 && S.fare.par.every(([før, nu]) => syv.includes(`| ${før} | ${nu} |`)) && syv.includes(`"${S.fare.slut}"`) && syv.includes(S.forord.tekst) && syv.includes('"de svagt lysende omrids af det, vi havde arbejdet med"') && S.mørke.includes('"de svagt lysende omrids af det, vi havde arbejdet med"')
    && !/dødelig|sengen/i.test(alt), alt.slice(0, 300));
  tjek('Curies skur: radiums lys er blåligt og ikke grønt (faktafilen afsnit 4), de gamle salte er svagere og mere violette, og ét glas kommer først, så to, så resten, også på et smalt billede',
    RADIUMLYS[2] > RADIUMLYS[1] && RADIUMLYS[1] > RADIUMLYS[0] && GAMMELT_LYS[0] > GAMMELT_LYS[1] && /Farven på lyset: svagt blåligt/.test(fakta) && Math.max(...GLAS.filter((g) => g.gammel).map((g) => g.lys)) < 0.6
    && GLAS.filter((g) => g.nr === 1 && !g.bred).length === 1 && GLAS.filter((g) => g.nr === 2 && !g.bred).length === 2 && GLAS.filter((g) => !g.nr).length > 10 && /blåligt/.test(S.alt.mørke));
}
// Curies splint (C6, docs/drejebog-curie.md afsnit 8): formlen og krydset, alle veje gennem spillet, og teksterne og tallene fra kilderne
{
  const { SPLINT: S, SPLINTER, STEDER, nytSpil, muligt, gør } = await import('../js/data/opdagelser/curie-splint.js'), G = await import('../js/data/splint.js');
  const læs = (f) => readFileSync(PROJEKT + f, 'utf8'), bog = læs('docs/drejebog-curie.md'), otte = bog.slice(bog.indexOf('## 8. Opslag 5'), bog.indexOf('## 9. Opslag 6')), fakta = læs('docs/fakta-videnskabsfolk/curie.md');
  const x = SPLINTER.map((p) => { const [a, b] = STEDER.map((r) => G.skygge(r, p)); return { h: p.h, d: (a - b) / G.GANGE, k: G.kryds(STEDER[0], a, STEDER[1], b), x: p.x, i: p.h < p.tyk }; });
  tjek('Curies splint: 2, 5 og 10 cm flytter skyggen 0,34, 0,91 og 2 cm (faktafilen), de to snore krydser præcis dér, hvor splinten sidder, også når flytningen er tegnet 3 gange så stor, og dybden kan regnes tilbage',
    [2, 5, 10].map((h) => G.flytning(h).toFixed(2)).join() === '0.34,0.91,2.00' && /2 cm giver 0,34 cm, 5 cm giver 0,91 cm, og 10 cm giver 2 cm/.test(fakta) && G.GANGE === 3 && STEDER[1] - STEDER[0] === 30
    && x.every((p) => p.i && Math.abs(p.k.x - p.x) < 1e-9 && Math.abs(p.k.h - p.h) < 1e-9 && Math.abs(p.d - G.flytning(p.h)) < 1e-9 && Math.abs(G.dybde(p.d) - p.h) < 1e-9) && G.kryds(-15, 1, 15, 1) === null && new Set(x.map((p) => p.h)).size === 3, JSON.stringify(x));
  let s = nytSpil(), skridt = 0; // den sidste mulighed hver gang: snor 2 før snor 1
  while (s.fase !== 'slut' && skridt < 40) { s = gør(s, ...muligt(s).at(-1)); skridt++; }
  const alt = JSON.stringify(S);
  tjek('Curies splint: tre splinter fører til slutningen, og man kan ikke sætte krydset før begge snore. Forordet er drejebogens, og tallene (18 vogne, ca. 150 kvinder, 10.000 og over en million i hele hæren) står i faktafilen',
    s.fase === 'slut' && skridt === 16 && gør({ nr: 0, fase: 'snore', snore: [true, false] }, 'kryds').fase === 'snore' && S.forord.tekst.split('. ').every((l) => otte.includes(l.replace(/^Der er krig/, 'Der er krig'))) && /3 gange så stor/.test(S.note)
    && /18 vogne/.test(S.slut) && /ca\. 150 kvinder/.test(S.slut) && /Hele den franske hær lavede over en million/.test(S.bokse[0][1]) && /\*\*18\*\* de ces voitures/.test(fakta) && !/blod|dødelig/i.test(alt), `${skridt} skridt`);
  tjek('Curies røntgenvogn: fotoet er under 125 KB, og kilden og BnF\'s linje står ved billedet og i KILDER.md',
    readFileSync(PROJEKT + S.foto.fil).length < 125 * 1024 && /Source gallica\.bnf\.fr \/ Bibliothèque nationale de France/.test(S.foto.kilde) && /`curie-vogn\.webp`.*1921.*planche IV.*Source gallica\.bnf\.fr/.test(læs('billeder/biblioteket/KILDER.md')) && /'vogn':/.test(læs('billeder/biblioteket/lav_bogsider.py')));
}
// Curies sider (C7, docs/drejebog-curie.md afsnit 9): stederne står ordret i "Linje for linje", tallene er PRØVER fra turen, BnF's linje og
// billederne med kilde og størrelse, og vejen fra splinten
{
  const t = await bogMed('curie').tekster(), B = t.BOGEN, læs = (f) => readFileSync(PROJEKT + f, 'utf8'), kilder = læs('billeder/biblioteket/KILDER.md').split('\n');
  const steder = B.sider.flatMap((x) => x.steder.map((y) => ({ ...y, side: x.id }))), fransk = (side) => B.linjer.rækker.filter((q) => q.side === side).map((q) => q.latin).join(' '), sted = (id) => steder.find((x) => x.id === id), tal = (id) => t.PRØVER.find((p) => p.id === id).tal;
  const bog = læs('docs/drejebog-curie.md'), ni = bog.slice(bog.indexOf('## 9. Opslag 6'), bog.indexOf('## 10. Opslag 7')).replaceAll('*', '');
  tjek('Curies sider: fire sider med elleve steder, og hvert stykke fransk står ordret i "Linje for linje" på den samme side, alle linjer har fransk og dansk, og de tre citater, der står helt i drejebogen, er oversat som dér',
    B.sider.map((x) => `${x.id}:${x.steder.length}`).join() === 's1101:3,s1102:4,s177:2,s1217:2' && steder.every((x) => x.latin.split(' … ').every((d) => fransk(x.side).includes(d))) && B.sider.every((x) => fransk(x.id).length > 900) && B.sprog === 'fr'
    && B.linjer.rækker.every((q) => q.latin && q.dansk && q.linjer && B.sider.some((x) => x.id === q.side)) && [sted('fund'), sted('polonium')].every((x) => ni.includes(x.latin) && ni.includes(x.dansk)) && /at give navnet radium/.test(sted('radium').dansk), JSON.stringify(steder.map((x) => x.id)));
  tjek('Curies sider: tallene er dem fra turen (24, 27, 9, 83 og 52), "jeg har undersøgt" står ved side 1101 og "vi" ved side 177, og splinten fører til siderne',
    [['uran', 'uran'], ['oxid', 'sortoxid'], ['egen', 'sten-egen'], ['begblende', 'begblende-de'], ['bjerget', 'sten-bjerg']].every(([id, p]) => sted(id).navn.endsWith(`: ${tal(p)}`) && sted(id).dansk.endsWith(`: ${tal(p)}.`) && sted(id).latin.includes(`… ${tal(p)} `))
    && /"jeg har undersøgt"/.test(B.sider[0].om) && /Maries alene/.test(B.sider[0].om) && /"vi"/.test(B.sider[2].om) && t.SPLINT.videre === 'Læs siderne fra 1898' && t.OPSLAG[t.OPSLAG.findIndex((o) => o.id === 'splinten') + 1]?.id === 'bogen');
  const linje = 'Source gallica.bnf.fr / Bibliothèque nationale de France';
  tjek('Curies sider: BnF\'s linje står i bogen og ved hver side i KILDER.md, og siderne er under 150 KB hver',
    B.kilde === linje && B.sider.every((x) => kilder.find((l) => l.startsWith(`| \`curie-${x.id}.webp\``))?.includes(linje) && readFileSync(PROJEKT + x.fil).length < 150 * 1024));
}
// "Om Curie" (C8, docs/drejebog-curie.md afsnit 10): vejene, fælderne fra faktafilens afsnit 10, "Ærligt talt" og linkene begge veje
{
  const t = await bogMed('curie').tekster(), O = t.OM;
  const ærligt = O.ærligt.punkter.join(' '), nørd = O.nørd.punkter, alt = JSON.stringify(O);
  const { FAKTA } = await import('../js/data/fakta.js'), { HVORFOR } = await import('../js/data/hvorfor.js'), { mereOm } = await import('../js/data/lys.js');
  const gaaer = (x) => JSON.stringify(x).match(/opdagelser:curie(:\w+)?/)?.[0];
  tjek('"Om Curie": det første spørgsmål svarer på sidens "Men hvad gjorde Marie selv?", Becquerel, Pierre og Bémont er med, tallene er turens, og fire spørgsmål og otte ting for nørder',
    t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,skuret,splinten,bogen,om' && t.BOGEN.sidst === `Men ${O.hvorfor[0].spørgsmål.replace(/^H/, 'h')}` && O.hvorfor.length === 4
    && O.tal[0].tal === `${t.STEN_BJERG} og ${t.STEN_EGEN}` && ['Henri Becquerel, der havde opdaget strålingen', 'hun og Pierre sammen', 'Gustave Bémont'].every((x) => O.hvorfor[0].svar.includes(x)), alt.slice(0, 600));
  tjek('"Om Curie" går uden om fælderne: Hun opdagede ikke strålingen, dødsårsagen er ikke sikker, ingen million soldater, og hun vidste noget om faren',
    !/(Curie|Marie|hun) opdagede (strålingen|radioaktivitet)/i.test(alt) && /^Måske\./.test(O.hvorfor[2].svar) && /Ingen kan vide det helt sikkert/.test(O.hvorfor[2].svar) && /blodsygdom/.test(O.hvorfor[2].svar)
    && !/leukæmi|million soldater|slog hende ihjel|blykasse|hjælper|7\.000/i.test(alt) && /flere franske/.test(O.hvorfor[1].svar) && !/fire (franske|medlemmer)/.test(alt) && !/vidste Marie Curie ikke/.test(HVORFOR.farligt.link.tekst));
  tjek('Curies "Ærligt talt" har det, C2-C7 snyder med: skæret, skuffen, loddet, det sorte pulver, stenene, jagten, fotografiet, tallet, glassene, splinten og siderne',
    [/skær er tegnet/, /Becquerels billeder/, /2 og 4 gange/, /27 mod 24/, /fint pulver/, /flere gange, og i røret/, /bly og platin/, /138 til 226.*flere tusind/, /"svagt"/, /3 gange for langt/, /artiklerne fortsætter.*Oversættelserne/].every((x) => x.test(ærligt)));
  tjek('linkene ind i Curies bog: polonium, radium, curium, "Er det farligt?", barium i Lys og farver, citatet, Tycho og Einstein, og ud til radium, Reaktoren og Einstein',
    gaaer(FAKTA.Po) && gaaer(FAKTA.Ra) && gaaer(FAKTA.Cm) && HVORFOR.farligt.link.gaa === 'opdagelser:curie:skuret' && gaaer(mereOm('barium')) === 'opdagelser:curie:gaaden' && CITATER.curie.bog.id === 'curie' && CITATER.curie.oversat !== 'fransk'
    && gaaer((await bogMed('tycho').tekster()).OM.nørd) === 'opdagelser:curie:splinten' && gaaer((await bogMed('einstein').tekster()).LIGNINGER.energien.nørd)
    && O.knap.gaa === 'vaerksted:88:vis' && nørd.map((n) => n.gaa).filter(Boolean).join() === 'reaktor,opdagelser:einstein:energien');
}
// Bohrs tur (B2, docs/drejebog-bohr.md afsnit 5): lysets farve ved hver afstand regnet fra naturens konstanter, faldet, stregerne og
// teksterne, der hverken må røbe reglen (B3) eller sige, at Bohr forklarede noget
{
  const b = bogMed('bohr'), t = await b.tekster(), fl = forløbMed(b.forløb);
  const { synlig, SYNLIG, farveNavn } = await import('../js/data/lysfarve.js');
  // Omløbstiden i en cirkel om en proton (Coulombs lov) gange lysets fart
  const facit = (r) => { const e = 1.602177e-19, m = 9.109384e-31, k = 8.987552e9, R = r * 5.291772e-11; return 2 * Math.PI * Math.sqrt((m * R ** 3) / (k * e * e)) * 2.997925e8 * 1e9; };
  tjek('Bohrs fald: lysets bølgelængde ved 1-7 a₀ passer med omløbstiden (45,6 nm ved a₀), elektronen begynder usynligt (844 nm), rødt (700) er ved 6,2 a₀ og violet (400) ved 4,3 a₀',
    [1, 2, 3, 4.3, 5, 6.2, 7].every((r) => Math.abs(t.lysVed(r) / facit(r) - 1) < 0.003) && Math.round(t.lysVed(t.START)) === 845 && t.lysVed(t.START) > SYNLIG[1] && Math.abs(t.afstandVed(700) - 6.2) < 0.05 && Math.abs(t.afstandVed(400) - 4.3) < 0.06
    && [[6, 'rød'], [5, 'grøn'], [4.5, 'blå'], [4.25, 'violet']].every(([r, n]) => farveNavn(t.lysVed(r)) === n) && !synlig(t.lysVed(3)), JSON.stringify({ start: t.lysVed(7), facit: facit(7), rød: t.afstandVed(700), violet: t.afstandVed(400), navne: [6, 5, 4.5, 4.25].map((r) => farveNavn(t.lysVed(r))) }));
  const vej = Array.from({ length: 21 }, (_, i) => t.faldRadius(7, i / 20)), skridt = vej.slice(1).map((r, i) => vej[i] - r);
  tjek('Bohrs fald: afstanden aftager hele vejen og hurtigere og hurtigere (r³ jævnt), den ender i kernen, og faldet fra start tager 5 s og tættere på mindre',
    vej[0] === 7 && vej[20] === 0 && skridt.every((x, i) => x > 0 && (!i || x > skridt[i - 1])) && t.faldTid(7) === 5 && t.faldTid(3) < t.faldTid(5) && t.faldTid(5) < 5 && t.faldTid(1.2) > 1, JSON.stringify(vej));
  const rydberg = (n) => 1e7 / (109677.6 * (1 / 4 - 1 / n ** 2)) / 1.00028; // nm i luft
  tjek('Bohrs fire streger er hydrogens (656, 486, 434 og 410 nm), regnet med Rydbergs formel, og de hedder rød, blågrøn, blå og violet',
    t.STREGER.length === 4 && t.STREGER.every((nm, i) => Math.abs(nm - rydberg(i + 3)) < 0.6) && t.STREGER.map((nm) => farveNavn(nm)).join() === 'rød,blågrøn,blå,violet', JSON.stringify([3, 4, 5, 6].map(rydberg)));
  // Trin 1-2 og forsiden må ikke røbe reglen (trin 3)
  const alt = JSON.stringify([fl, t.VEJE, t.FRI, t.OPSLAG]), før = JSON.stringify([t.FORSIDE, fl.om, fl.trin.slice(0, 2)]);
  tjek('Bohrs tur: tre trin og to gæt (to og tre svar), intet i forsiden og trin 1-2 røber reglen, ingen tekst siger, at Bohr forklarede den, og intet er "på vej" længere',
    fl.id === 'det-umulige-atom' && fl.trin.map((x) => x.id).join() === 'fald,roer,regel' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '2,0,3' && fl.trin.every((x) => x.mereSpørg && x.mere) && !/på vej\./.test(alt) && !t.FORSIDE.påVej
    && t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,vennen,sedlerne,papirerne,om' && !/bestemte|\bhop|\bspring|\bregel\b/i.test(før) && !/Bohr forklar/i.test(alt) && /hafnium/.test(fl.opsamling.betydning) && t.FRI.skilte.burde === 'Sådan burde det være' && t.FRI.skilte.er === 'Sådan er det', alt);
  // De tre regler (B3): lyset fra hver regnet i js/data, og kun én passer. Hoppene mod Rydbergs formel
  const lys = Object.fromEntries(t.REGLER.map((x) => [x, t.lysFor(x)]));
  tjek('Bohrs tre regler: "alle steder" giver en regnbue gennem alt synligt lys, "én ring" giver intet, og kun "bestemte ringe" giver de fire streger (hop til ring 2, n² Bohr-radier), og hop til ring 1 er ultraviolette',
    t.REGLER.filter((x) => t.passer(lys[x])).join() === 'bestemte' && lys.alle.bånd[0] > SYNLIG[1] && lys.alle.bånd[1] < SYNLIG[0] && !lys.en.bånd && !lys.en.streger.length && !lys.bestemte.bånd && lys.bestemte.streger.every((nm, i) => Math.abs(nm - rydberg(i + 3)) < 0.1)
    && t.RINGE.map(t.ringVed).join() === '1,4,9,16,25,36' && [2, 3, 4, 5, 6].every((n) => !synlig(t.hopLys(n, 1))) && t.FRI.regler.kort.map((k) => k.id).join() === t.REGLER.join() && t.FRI.kapitler.map((k) => k.id).join() === 'fald,regel', JSON.stringify(lys));
  // Noget, man selv finder (stilguiden C3): lyset begynder et andet sted, når man slipper tættere på
  // Gåden "Stjernens streger" (B4): stregerne mod Rydbergs formel med kernens masse, og de tre atomer mod stjernens fem
  const Ry = (masse) => 10973731.568 / (1 + 1 / (1822.888 * masse)), luft = (Z, m, fra, til) => 1e9 / (Ry(m) * Z * Z * (1 / til ** 2 - 1 / fra ** 2)) / 1.00028;
  const antal = Object.fromEntries(t.ATOMER.map((x) => [x.id, t.passerMed(x.id).join('')])), G = t.GÅDE, gåde = JSON.stringify(G);
  tjek('Bohrs gåde: stjernens fem streger er heliums med én elektron (hop til ring 4), hver anden passer med hydrogen (0,1-0,4 nm fra), helium med to elektroner passer med ingen, og kun ét atom giver alle fem',
    t.STJERNE.map((x) => x.toFixed(1)).join() === '656.0,541.2,485.9,454.2,433.9' && t.STJERNEHOP.every(([fra, til], i) => til === 4 && Math.abs(luft(2, 4.0015, fra, til) - t.STJERNE[i]) < 0.1)
    && antal.hydrogen === '024' && antal.helium === '' && antal.heliumEn === '01234' && t.atomMed('hydrogen').streger.every((nm, i) => { const d = nm - t.STJERNE[2 * i]; return d > 0.1 && d < 0.4 && Math.abs(nm - luft(1, 1.00728, i + 3, 2)) < 0.15; }), JSON.stringify([t.STJERNE, antal]));
  tjek('Bohrs gåde: teksterne passer med faktafilen (Fleming og Pickering 1896, Evans 1913 med "en streg"), røber ikke svaret før tid, siger ikke, at Bohr så stjernen, eller at stjernen er grøn, og siger ærligt, at stregerne er mørke i virkeligheden',
    /Fleming/.test(G.forord.tekst) && /Pickering/.test(G.forord.tekst) && G.forord.sted === 'USA, 1896' && !/helium/i.test(JSON.stringify([G.forord, G.linjer.start, G.linjer.første])) && /1913.*Evans.*en streg/.test(gåde) && !/Bohr (så|kiggede)|grøn stjerne|stjernen er grøn/i.test(gåde) && /mørke/.test(G.ærligt)
    && t.VEJE.veje[0].opslag === 'gaaden' && t.VEJE.veje.filter((x) => x.primær).length === 1, gåde);
  // "Vennen, der sagde nej" (B5): fælderne i faktafilen (ingen vandt, intet citat, Bohrs egen fortælling), ordet kvantefysik og fotoets kilde
  const V = t.VEN, ven = JSON.stringify(V);
  tjek('Bohr og Einstein: de fire årstal, kvantefysik er forklaret i introduktionen, brevet er omtalt og ikke citeret, historien om kassen er Bohrs egen, ingen af dem "vandt", valget har intet facit, og gåden fører hertil',
    V.år.map((a) => a.id).join() === '1920,1927,1930,1935' && /det allermindste.*kvantefysik/.test(V.intro) && !/[»«“”„]|vandt|tog fejl|havde ret|Læs brevet/i.test(ven) && /ikke i de trykte referater/.test(V.år[1].lille) && /Bohr fortalte senere/.test(V.år[2].efter)
    && /noget andet/.test(V.år[2].lille) && /vores ord/.test(V.år[3].efter) && V.valg.svar.map((x) => x.id).join() === 'einstein,bohr,vedikke' && V.valg.lille === 'Der er ikke noget rigtigt svar her.' && t.GÅDE.videre === 'Men én var ikke tilfreds', ven);
  tjek('Bohr og Einstein: fotoet findes, fylder under 160 KB, og KILDER.md har Ehrenfest og licensen',
    readFileSync(PROJEKT + V.foto.fil).length < 160000 && /`bohr-einstein\.webp`.*Ehrenfest.*Public domain/.test(readFileSync(PROJEKT + 'billeder/biblioteket/KILDER.md', 'utf8')));
  // "Svarsedlerne" (B6): Bells tal i js/data/bell.js og teksternes fælder (ingen "vandt", ingen beskeder, betingelsen om målingen)
  const B = await import('../js/data/bell.js'), { tilfældighed } = await import('../js/data/liv/plade.js');
  const ens8 = B.SEDLER.map(B.ensPåSeddel);
  tjek('Bells sedler: der er otte forskellige, to giver samme svar i 3 ud af 3 og seks i 1 ud af 3, så ingen er under grænsen, og lyspartiklerne svarer ens i 1 ud af 4 ved alle tre par af spørgsmål',
    new Set(B.SEDLER.map(B.nøgle)).size === 8 && ens8.filter((n) => n === 3).length === 2 && ens8.filter((n) => n === 1).length === 6 && Math.min(...ens8) / 3 === B.GRÆNSE && B.PAR.every(([a, b]) => Math.abs(B.ensChance(a, b) - 0.25) < 1e-9) && [0, 1, 2].every((i) => B.ensChance(i, i) === 1), JSON.stringify(ens8));
  const rnd = tilfældighed(1964), måling = [];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { let ens = 0, ja = 0; for (let i = 0; i < 20000; i++) { const [x, y] = B.spørgPar(a, b, rnd); ens += x === y; ja += y; } måling.push({ a, b, ens: ens / 20000, ja: ja / 20000 }); }
  tjek('Bells lyspartikler: det samme spørgsmål giver altid det samme svar, to forskellige giver det i 25 % (20.000 par), og hver for sig er svarene tilfældige (så man ikke kan sende noget), også når testen styrer tilfældet',
    måling.every((m) => (m.a === m.b ? m.ens === 1 : Math.abs(m.ens - 0.25) < 0.015) && Math.abs(m.ja - 0.5) < 0.015) && B.spørgPar(0, 1, () => 0.2499).join() === 'true,true' && B.spørgPar(0, 1, () => 0.2501).join() === 'true,false', JSON.stringify(måling));
  const slut = [];
  for (let i = 0; i < 300; i++) { const f = B.lavForsøg(rnd), start = f.bud(); while (!f.slut()) f.næste(); slut.push({ start, n: f.tal.forskellige, top: f.bud() + f.usikkerhed(), regel1: f.tal.samme === f.tal.sammeEns && f.tal.samme > 100 }); }
  tjek('Bells forsøg: 300 forsøg begynder alle midt på måleren, tager mindst 400 par (ni ud af ti netop 400) og ender med hele usikkerheden under stregen, og regel 1 holder hver gang',
    slut.every((x) => x.start === 0.5 && x.n >= 400 && x.top < 1 / 3 && x.regel1) && slut.filter((x) => x.n === 400).length > 270, JSON.stringify(slut.filter((x) => x.n > 400).map((x) => x.n)));
  const P = t.SPIL, spil = JSON.stringify(P);
  tjek('Svarsedlernes tekster: 1964, 1972 og 2022, betingelsen om, at den ene måling ikke påvirker den anden, står der, ingen af dem "vandt" eller "tog fejl", ordet sammenfiltrede kommer først efter forsøget, og computeren nævnes ærligt',
    P.forord.sted === '1964' && /hvis den ene måling ikke påvirker den anden/.test(P.slut.betyder) && /siden 1972.*Nobelprisen i 2022/.test(P.slut.forsøg) && !/vandt|tog fejl|[»«]/i.test(spil) && !/sammenfilt/i.test(JSON.stringify([P.forord, P.del1, P.del2])) && /sammenfiltrede/.test(P.slut.navn)
    && /computeren/.test(P.slut.ærligt) && /ikke.*sende en besked/.test(P.slut.hvorfor.svar) && !/1 ud af 4/.test(JSON.stringify([P.forord, P.del1, P.del2])) && Object.keys(P.slut.holdt).join() === t.VEN.valg.svar.map((x) => x.id).join(), spil);
  // "Artiklen fra 1913" (B7): skemaet og citaterne er skrevet af efter siderne 4, 7, 10 og 497 (set som billeder 24. december 2026)
  const A13 = t.BOGEN, skema = '1(1) 2(2) 3(2,1) 4(2,2) 5(2,3) 6(2,4) 7(4,3) 8(4,2,2) 9(4,4,1) 10(8,2) 11(8,2,1)';
  tjek('Bohrs artikel: skemaet er det fra s. 497, hver række har lige så mange elektroner som nummeret, og kun de seks første passer med i dag (og neon er (8, 2))',
    t.RINGE_1913.map((r, i) => `${i + 1}(${r})`).join(' ') === skema && t.RINGE_1913.every((r, i) => r.reduce((a, x) => a + x, 0) === i + 1) && t.RINGE_1913.map((_, i) => t.passerIDag(i + 1)).join() === [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0].map(Boolean).join());
  tjek('Bohrs artikel: de tre citater har ordlyden fra s. 4, 7 og 10, der er intet foto, arkene siger "Vores opsætning, ikke et foto", og brevene (som mangler originalen) er ikke med',
    A13.sider[0].steder.map((x) => `${x.hvor}: ${x.latin}`).join('|') === 's. 4: the electron will approach the nucleus describing orbits of smaller and smaller dimensions|s. 7: The second assumption is in obvious contrast to the ordinary ideas of electrodynamics, but appears to be necessary in order to account for experimental facts.|s. 10: Every second of the lines in this series is identical with a line in the Balmer series of the hydrogen spectrum'
    && A13.mærke === 'Vores opsætning, ikke et foto' && A13.sider.length === 2 && A13.sider.every((x) => x.ark && !x.fil) && !/brev|terning/i.test(JSON.stringify(A13)));
  // "Om Bohr" (B8): faktafilens fælder (afsnit 7), sporvognen er Bohrs egen fortælling, og linkene begge veje står i data
  {
    const O = t.OM, ærligt = O.ærligt.punkter.join(' '), alt8 = JSON.stringify(O);
    const { HVORFOR } = await import('../js/data/hvorfor.js'), { FAKTA } = await import('../js/data/fakta.js'), { mereOm } = await import('../js/data/lys.js');
    const einstein = await bogMed('einstein').tekster(), til = einstein.OM.nørd.punkter.find((x) => x.gaa)?.gaa ?? '';
    tjek('"Om Bohr": "Hvem fik så ret?" er det første spørgsmål, ingen af dem "vandt", Bohr forklarede ikke trinene, sporvognen er hans egen fortælling, bogens spørgsmål får sit svar, og intet står to gange (neon og hafniums navn)',
      A13.sidst === 'Hvem fik så ret?' && /^Hvem fik så ret/.test(O.hvorfor[0].spørgsmål) && /Ingen af dem fik ret i det hele/.test(O.hvorfor[0].svar) && /viser heller ikke/.test(O.hvorfor[0].svar) && O.hvorfor[1].spørgsmål === 'Hvorfor falder elektronen så ikke ind i kernen?' && /1925 og 1926/.test(O.hvorfor[1].svar)
      && /fortalte Bohr/.test(O.hvorfor[2].svar) && /Bohr vidste det ikke/.test(O.knap.linje) && !/vandt|tog fejl|Bohr forklar|neon|latin/i.test(alt8), alt8);
    tjek('"Om Bohr", "Ærligt talt": alt det, turen, gåden, årstallene, spillet og arkene snyder med, og 1,9 eV og 85 % er regnet rigtigt',
      ['længere ude', 'langsommere', 'alt for store', 'den samme elektron', 'svagt i andre farver', 'lige stærke', 'Kassens hop', 'regnet, ikke målt', 'drejer filtrene ikke', 'lige langt fra hinanden', 'Bohr selv og hans venner', 'vores egne'].every((x) => ærligt.includes(x))
      && (13.6 * (1 / 4 - 1 / 9)).toFixed(1) === '1.9' && Math.round(100 * Math.cos(Math.PI / 8) ** 2) === 85 && /1,9 eV/.test(alt8) && /75 %.*85 %/.test(alt8), ærligt);
    tjek('Bohrs links begge veje: ud til Atomets toner, Elektronens trin, hafnium, neon og Einsteins bog, og ind fra Kvantefysik, Lys og farver, bohrium, de to citater og Einsteins bog, og opslagene findes',
      [O.knap.gaa, O.ekstra.gaa, O.hvorfor[3].link.gaa, A13.sider[1].byg.gaa, t.VEN.valg.hvorfor.link.gaa].join() === 'kvante:toner,lys:trin,system:72,vaerksted:10,opdagelser:einstein'
      && HVORFOR.tonerHvordan.link.gaa === 'opdagelser:bohr' && mereOm('trin').join().includes('data-gaa="opdagelser:bohr"') && FAKTA.Bh.navn.includes('data-gaa="opdagelser:bohr"') && CITATER.bohr.bog.id === 'bohr'
      && [CITATER.einsteinTerninger.bog.id, til.replace('opdagelser:', '')].every((x) => x === 'bohr:vennen') && t.OPSLAG.some((o) => o.id === 'vennen'), JSON.stringify([O.knap, O.ekstra, til]));
  }
  tjek('Bohrs laboratorium: ingen tekst siger, at lyset begynder et andet sted, og de tre knapper slipper langt ude (844 nm), i grønt og usynligt', !/begynd|starter|farve/i.test(JSON.stringify([t.FRI.svar, t.FRI.kapitler, t.FRI.slip]))
    && t.FRI.slip.valg.map((v) => farveNavn(t.lysVed(v.r))).join() === 'rød,grøn,ultraviolet', JSON.stringify(t.FRI.slip));
}
// Ørsteds tur (Ø2, docs/drejebog-oersted.md afsnit 5): udslaget følger kasserne og er 45° mod vest med tyve, gløden begynder først efter
// et par kasser og er under platins smeltepunkt, og teksterne lover kun det, turen har vist (ikke ringen).
// Ø3: over nålen drejer den mod vest og under den lige så meget mod øst, og ingen af de fem ting er af jern
{
  const b = bogMed('oersted'), t = await b.tekster(), fl = forløbMed(b.forløb);
  const { udslag, feltVedNål, svingNål } = await import('../js/data/strom.js');
  const g = Array.from({ length: 21 }, (_, n) => udslag({ strøm: t.strømMed(n) }));
  const n = { v: 0, fart: 0 };
  let størst = 0;
  for (let i = 0; i < 400; i++) { svingNål(n, feltVedNål({ strøm: t.SVAG_STRØM }), 0.02); størst = Math.min(størst, n.v); }
  const T = g.map((_, i) => t.trådTemperatur(i));
  tjek('Ørsteds kasser: tyve giver 45° mod vest (minus mod nord), hver kasse giver mere end den forrige, og ingen giver 0. Det lille batteri ryster nålen ca. 5° mod vest, og så falder den til ro på under 4°',
    t.KASSER === 20 && Math.abs(g[20] + 45) < 0.6 && t.gradVest(20) === 45 && t.gradVest(10) === 27 && Math.abs(g[0]) < 1e-9 && g.every((x, i) => !i || x < g[i - 1])
    && Math.abs(størst * 180 / Math.PI + 5) < 0.3 && n.v < 0 && Math.abs(n.v * 180 / Math.PI) < 4, JSON.stringify({ g20: g[20], størst: størst * 180 / Math.PI, ro: n.v * 180 / Math.PI }));
  tjek('Ørsteds tråd: den lyser fra 4 kasser, bliver varmere for hver kasse og er under platins smeltepunkt (2.041 K) med tyve', T[3] < t.SYNLIG && T[4] > t.SYNLIG && T.every((x, i) => i < 2 || x > T[i - 1]) && T[20] === t.VARMEST && t.VARMEST < 2041, JSON.stringify(T));
  // Tråden til siden (i kompassets radier) og over (1) eller under (-1) nålen, med fuld strøm. h/(h² + x²) er facit
  const ved = (side, højde) => udslag({ strøm: t.strømMed(20), cm: t.trådCm(side, højde) });
  const facit = (x, h) => Math.atan2((-20 * 1.7 * h) / (h * h + x * x), 16.8) * 180 / Math.PI;
  tjek('Ørsteds tråd under nålen: 45° mod vest over nålen, 45° mod øst under den, svagere jo længere til siden, og lige ved siden af står nålen mod nord',
    Math.abs(ved(0, 1) + 45.3) < 0.1 && Math.abs(ved(0, -1) - 45.3) < 0.1 && Math.abs(ved(1.12, 0)) < 1e-9 && ved(0.5, 1) < ved(1, 1) && ved(1, 1) < 0
    && [[0.4, 1], [1, 1], [0.7, -1]].every(([s, h]) => Math.abs(ved(s, h) - facit(5 * s, 2 * h)) < 1e-6), JSON.stringify([ved(0, 1), ved(0, -1), ved(0.5, 1), ved(1, 1)]));
  const alt = JSON.stringify([fl, t.VEJE, t.FRI]), [t3, t4] = fl.trin.slice(2);
  // Laboratoriet (Ø3b): på tværs med minus mod øst peger trådens kraft som Jordens, så nålen står helt stille med alle antal kasser
  const { PLADSER: plads, NÅLE, LAB_TING, jernFelt, JERN_PEGER, FRI } = t;
  const tvaers = g.map((_, i) => feltVedNål({ strøm: t.strømMed(i), drejet: plads.tvaers.drejet })), stille = { v: 0, fart: 0 };
  for (let i = 0; i < 500; i++) svingNål(stille, tvaers[20], 0.02);
  const jernV = JERN_PEGER.map((_, i) => { const f = jernFelt(i); return Math.atan2(f.øst, f.nord) * 180 / Math.PI; });
  tjek('Ørsteds laboratorium: på tværs (minus mod øst) står nålen helt stille med 0-20 kasser, ingen tekst siger det, til siden drejer den 22° mod vest, og under nålen lige så meget mod øst som over den mod vest',
    tvaers.every((f, i) => Math.abs(f.øst) < 1e-9 && (!i || f.nord > tvaers[i - 1].nord)) && Math.abs(stille.v) < 1e-9 && FRI.svar.kasser(20, 'tvaers') === '20 af 20 kasser: Tråden ligger på tværs af nålen, med minus mod øst.' && !/stille|rører sig ikke/.test(JSON.stringify([FRI, FRI.svar.åben]))
    && /minus mod nord .*22° mod vest/.test(FRI.svar.kasser(20, 'siden')) && Math.abs(ved(plads.siden.side, 1) + 21.5) < 0.2 && /minus mod nord .*45° mod øst/.test(FRI.svar.kasser(20, 'under')) && FRI.pladser.valg.map((v) => v.id).join() === Object.keys(plads).join(), JSON.stringify({ stille, siden: ved(plads.siden.side, 1) }));
  tjek('Ørsteds laboratorium: kun magnetnålen er magnetisk, jernpladen er den eneste nye ting (metallet hedder kobber), nålen ender hverken mod nord eller på 45° med jern imellem, og teksten om jern har intet gradtal',
    NÅLE.filter((n) => n.magnetisk).map((n) => n.id).join() === 'magnet' && NÅLE.map((n) => n.id).join() === 'magnet,messing,glas' && FRI.kapitler.map((k) => k.tekst).join() === 'Tråden,Ting imellem,Andre nåle' && LAB_TING.map((x) => x.navn).join() === 'glas,træ,kobber,vand,sten,jern'
    && jernV.every((v) => Math.abs(v) > 20 && Math.abs(v + 45) > 20 && Math.abs(v - 45) > 5) && !/\d/.test(FRI.svar.jern) && /minus/.test(FRI.svar.nåle.magnet(true)), JSON.stringify(jernV));
  tjek('Ørsteds tur: fire trin og to gæt med tre svar hver (trin 3 og 4), minus står, når nålen drejer, de fem ting er dem, Ørsted prøvede, og det siges ærligt, at jern kan ændre kraften, og at pladen er af kobber',
    fl.id === 'den-urolige-naal' && fl.trin.map((x) => x.id).join() === 'kreds,kasser,imellem,under' && fl.trin.map((x) => x.gæt?.valg.length ?? 0).join() === '0,0,3,3' && fl.trin.every((x) => x.mereSpørg && x.mere) && [t3, t4].every((x) => x.gæt.valg.every((v) => v.svar))
    && /minus mod nord .*45° mod vest/.test(fl.trin[1].så) && /45° mod øst, og minus er stadig mod nord/.test(t4.så) && /minus mod nord .*27° mod vest/.test(t.FRI.svar.kasser(10))
    && t.TING.map((x) => x.navn).join() === 'glas,træ,metal,vand,sten' && t.TING.every((x) => t3.spørg.includes(x.navn)) && /jern kan ændre/.test(t3.mere) && /kobber/.test(t3.mere));
  tjek('Ørsteds tur: intet røber ringen (gådens svar) eller nævner magnetfeltet, spørgsmålene røber ikke svaret, og fra "Det så du" er gåden den vigtige vej',
    !/magnetfelt|i ring(?!e)|rundt om tråden/i.test(alt) && !/øst|begge|igennem/.test(t4.spørg + t3.spørg + t3.gør + t4.gør) && !/på vej/.test(JSON.stringify(t.VEJE)) && !t.FORSIDE.påVej && t.VEJE.veje.filter((v) => v.opslag).map((v) => `${v.tekst}:${v.opslag}:${v.primær}`).join() === 'Find formen:gaaden:true' && t.OPSLAG.map((o) => o.id).join() === 'forside,fortaelling,gaaden,bogen,om', alt);
  // Gåden "Fire svar" (Ø4, drejebogen afsnit 6): facit fra Ørsteds tekst holdt op mod fysikken på to måder (ringRetning og strøm × retning
  // med strømmen mod nord), og kun ringen passer til alle fire pile
  const { ringRetning } = await import('../js/data/strom.js');
  const { SVAR, FORMER, GÅDE, KERNESÆTNING, retningMed, passer } = t;
  const facitFejl = SVAR.filter((x) => { const p = retningMed(x.pil), f = ringRetning(x.y, x.z, t.strømMed(20)); return Math.hypot(p.y - f.y, p.z - f.z) > 1e-9 || Math.hypot(p.y + x.z, p.z - x.y) > 1e-9; }).map((x) => x.id);
  tjek('Ørsteds gåde: de fire pile fra hans egne linjer passer med feltet om tråden (minus mod nord): under mod vest, over mod øst, øst for den ned og vest for den op, og kun ringen passer til alle fire (lige ind til ingen, samme vej til én)',
    !facitFejl.length && SVAR.map((x) => `${x.id}:${x.pil}`).join() === 'under:venstre,over:højre,øst:ned,vest:op' && FORMER.map((f) => `${f.id}:${passer(f.id).join('+')}`).join() === 'ind:,samme:over,rundt:under+over+øst+vest', JSON.stringify({ facitFejl, passer: FORMER.map((f) => passer(f.id)) }));
  const kort = Object.fromEntries(SVAR.map((x) => [x.id, x.kort.join(' ')])), før = JSON.stringify([GÅDE.forord, GÅDE.alt, GÅDE.skilte, GÅDE.linjer.start, GÅDE.linjer.drejer, GÅDE.linjer.alle, SVAR]);
  tjek('Ørsteds gåde: "Tråden er på vestsiden" hører til nålen øst for den, teksterne før svaret røber ikke ringen, magnetfeltet nævnes ikke, minus står i billedet, og kernesætningen er den fra drejebogen ("passede med")',
    /vestsiden af nålen: .*trykket ned/.test(kort.øst) && /østsiden af nålen: .*løftet/.test(kort.vest) && /under tråden: .*mod vest/.test(kort.under) && /over tråden: .*mod øst/.test(kort.over) && !/\bring|rundt|cirkel/i.test(før) && !/magnetfelt/i.test(JSON.stringify(GÅDE) + KERNESÆTNING)
    && /minus/.test(GÅDE.skilte.minus) && readFileSync(PROJEKT + 'docs/drejebog-oersted.md', 'utf8').includes(`"${KERNESÆTNING}"`) && /i ring om tråden/.test(GÅDE.linjer.former.rundt) && GÅDE.videre === 'Se det i bogen fra 1820' && !GÅDE.påVej, før);
  // De fire sider (Ø5, drejebogen afsnit 7): ni steder, der står ordret i "Linje for linje", latin og dansk til hver side og ingen ord fra i dag
  const B = t.BOGEN, stederØ = B.sider.flatMap((x) => x.steder.map((y) => ({ ...y, side: x.id }))), rækker = B.linjer.rækker, latinØ = (side) => rækker.filter((q) => q.side === side).map((q) => q.latin).join(' ');
  tjek('Ørsteds bog: hele skriftet på fire sider med ni steder, hvert stykke latin står ordret i "Linje for linje" på den samme side, alle linjer har latin og dansk, ringen fører til Strøm og magneter, og magnetfeltet nævnes ikke',
    B.sider.map((x) => `${x.id}:${x.steder.length}`).join() === 's1:3,s2:3,s3:1,s4:2' && stederØ.every((x) => x.latin.split(' … ').every((d) => latinØ(x.side).includes(d.replace(/[.,]$/, '')))) && B.sider.every((x) => latinØ(x.id).length > 500)
    && rækker.every((q) => q.latin && q.dansk && q.linjer && B.sider.some((x) => x.id === q.side)) && stederØ.filter((x) => x.gaa).map((x) => `${x.id}:${x.gaa}`).join() === 'ringen:strom:felt' && /gyros peragere/.test(latinØ('s4')) && /21\. juli 1820/.test(stederØ.at(-1).dansk)
    && /men kun når kredsen er lukket/.test(stederØ.find((x) => x.id === 'kredsen').dansk) && /minus/.test(stederØ.find((x) => x.id === 'reglen').dansk) && !/magnetfelt/i.test(JSON.stringify(B)) && /Experimentacirc00Orst/.test(readFileSync(PROJEKT + 'billeder/biblioteket/KILDER.md', 'utf8')), JSON.stringify(stederØ.map((x) => x.id)));
  // "Om Ørsted" (Ø6): budgettet tjekkes for alle bøger ovenfor. Her vejene ud, linkene tilbage, fælderne og det, turen og gåden snyder med
  const omØ = t.OM, ærligØ = omØ.ærligt.punkter.join(' '), nørdØ = omØ.nørd.punkter.map((x) => x.tekst ?? x).join(' '), svarØ = omØ.hvorfor.map((x) => x.svar);
  const { KORT } = await import('../js/data/strom.js'), { opdagetTekst } = await import('../js/data/fakta.js');
  tjek('"Om Ørsted": den sidste side fører derhen, Gør det selv er de små nåle i Strøm og magneter, Newtons bog og aluminium er linket, og kortet i Strøm og aluminium fører tilbage',
    B.sidst === 'Men var det et tilfælde?' && omØ.hvorfor[0].spørgsmål === 'Var det et tilfælde?' && omØ.knap.gaa === 'strom:felt' && /batteriet/.test(omØ.knap.linje) && omØ.nørd.punkter.filter((x) => x.gaa).map((x) => x.gaa).join() === 'opdagelser:newton,system:13'
    && KORT.find((k) => k.id === 'orsted').link?.gaa === 'opdagelser:oersted' && /^1825 af danskeren H\.C\. Ørsted .*data-gaa="opdagelser:oersted"/.test(opdagetTekst('Al')), JSON.stringify([omØ.knap, opdagetTekst('Al')]));
  tjek('"Om Ørsted": tilfældet er "Ikke helt", Romagnosi havde ingen strøm rundt, de gamle ord er surstof og vandstof, lyset er elektromagnetiske bølger, tallene er turens, og der står ingen præcis dag for det første forsøg',
    /^Ikke helt\./.test(svarØ[0]) && /redaktør skrev i 1820/.test(svarØ[0]) && /nordmanden Christopher Hansteen .*Norge/.test(svarØ[0]) && /^Ja, så vidt vi ved/.test(svarØ[1]) && /ingen strøm rundt/.test(svarØ[1]) && /surstof og vandstof/.test(svarØ[3]) && /1814/.test(svarØ[3]) && /elektromagnetiske bølger/.test(nørdØ)
    && nørdØ.includes('1,7 ampere') && omØ.tal[1].tal === `${t.gradVest(20)}°` && omØ.tal[0].tal === `${B.sider.length} sider` && !/april/i.test(JSON.stringify(omØ)), JSON.stringify(svarØ));
  tjek('"Ærligt talt" hos Ørsted siger, at tegningerne er vores, pladen er kobber og jern er anderledes, nålens retning med jern er valgt, de fire nåle var én, 45° kun er skrevet for tråden over nålen, og at ingen latinkyndig har læst oversættelsen',
    /ingen tegninger i skriftet/.test(ærligØ) && /valgt kobber.*[Jj]ern/.test(ærligØ) && /selv valgt, hvor nålen ender med jern/.test(ærligØ) && /fire nåle .* på samme tid.*én nål/.test(ærligØ) && /45° i alle fire svar.*over nålen/.test(ærligØ)
    && /uddannet i latin/.test(ærligØ) && /præcise dag .*ikke sikkert/.test(ærligØ) && /blev hurtigt svagere/.test(ærligØ), ærligØ);
}
// ---------- I browseren ----------
await åbnBrowser();
// Bohrs tur (B2): et tryk slipper elektronen, regnbuen bliver stående, røret giver fire streger, og i laboratoriet slipper man selv
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred(), fase: atomlabTest.opdagelser.forløb.fase() }));
  const spol = (s) => O((s) => { atomlabTest.opdagelser.scene().spol(s); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  const lys = (nm, nr) => O(([nm, nr]) => { const [r, g, b] = atomlabTest.opdagelser.scene().pixel(nm, nr); return Math.max(r, g, b); }, [nm, nr]);
  const klik = async ([x, y]) => { const { l } = await T(); await page.mouse.click(l.x + x, l.y + y); };
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'det-umulige-atom' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'fald');
  await ståStille(page);
  const a = await T();
  const gæt = await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length);
  await page.click('.forløb-linje .fl-gæt >> nth=0');
  await ståStille(page);
  await klik([(await T()).bånd.x + 20, (await T()).bånd.y + 5]); // ved siden af atomet: et vink, og elektronen løber videre
  const vedSiden = { ...(await T()), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  await klik((await T()).elektron);
  const midt = await spol(2.2);
  await toBilleder(page);
  const halv = { rød: await lys(640, 1), blå: await lys(450, 1) };
  const ude = await spol(4);
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await toBilleder(page);
  const hel = [await lys(660, 1), await lys(580, 1), await lys(530, 1), await lys(450, 1)];
  const svar = await O(() => document.querySelector('.forløb-linje').textContent);
  tjek('Bohrs tur: "Begynd" starter "Faldet" med to gæt, et tryk ved siden af giver et vink, og et tryk på elektronen giver spiralen: halvvejs er kun den røde del af båndet malet, og til sidst hele regnbuen',
    startet && gæt === 2 && !a.falder && a.lysFra === null && !vedSiden.falder && /lyseblå ring om sig/.test(vedSiden.linje) && midt.falder && midt.r < 7 && midt.lysTil < 640 && midt.lysTil > 450 && halv.rød > 120 && halv.blå < 40
    && ude.faldet && !ude.falder && ude.r === 0 && ude.omgange > 3 && så1 && hel.every((x) => x > 120) && /Dit gæt: Den bliver ved med at løbe rundt\..*Månen/.test(svar), JSON.stringify({ a, vedSiden: vedSiden.linje, midt, halv, ude, hel, svar }));
  await page.click('.forløb-linje [data-knap="igen"]');
  const igen = { straks: await T(), efter: await spol(6) };
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'roer');
  await spol(3);
  await ståStille(page);
  const r0 = { ...(await T()), burde: await lys(580, 1), er: await lys(656, 2) };
  await klik(r0.kerne);
  const to = await spol(1.7);
  await spol(4);
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await toBilleder(page);
  const streger = []; for (const nm of [656, 486, 434, 410, 580, 530]) streger.push(await lys(nm, 2));
  tjek('Bohrs tur: "Prøv igen" lader den falde igen, og i trin 2 bliver regnbuen stående, røret er slukket, til man trykker, og så kommer fire streger én for én med mørke imellem',
    igen.straks.falder && igen.efter.faldet && r0.burde > 120 && r0.er < 40 && !r0.tændt && r0.bånd.y2 > r0.bånd.y + r0.bånd.h && to.streger === 2 && så2 && streger.slice(0, 4).every((x) => x > 120) && streger.slice(4).every((x) => x < 40), JSON.stringify({ igen: igen.efter, r0, to: to.streger, streger }));
  // Trin 3 (B3): kortene trækkes og trykkes på. Kun den tredje regel giver de fire streger, og først da er trinet færdigt
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'regel');
  await spol(3);
  await ståStille(page);
  const kort = (id) => `#opdBog .bo-kort[data-regel="${id}"]`;
  const midten = (id) => O((v) => { const k = document.querySelector(v).getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height / 2]; }, kort(id));
  const bånd2 = async () => { await toBilleder(page); const ud = []; for (const nm of [656, 486, 434, 410, 580, 530]) ud.push(await lys(nm, 2)); return ud; };
  const tom = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length), lys: await bånd2(), ægte: await lys(656, 1) };
  const trækTil = async (id, x, y) => { await ståStille(page); const [a, b] = await midten(id); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move((a + x) / 2, (b + y) / 2, { steps: 3 }); await page.mouse.move(x, y, { steps: 3 }); await page.mouse.up(); };
  await trækTil('alle', 512, 60); // forbi tegningen: kortet kommer tilbage, og der kommer et vink
  const forbi = { ...(await T()), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  await trækTil('alle', tom.l.x + tom.kerne[0] + 20, tom.l.y + tom.kerne[1]);
  const alle = { ...(await spol(4)), lys: await bånd2() };
  await page.click(kort('en'));
  const en = { ...(await spol(2)), lys: await bånd2(), fase: (await T()).fase };
  await page.focus(kort('bestemte'));
  await page.keyboard.press('Enter');
  const halvt = await spol(2.7), tre = { ...(await spol(3)), lys: await bånd2() };
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Bohrs tur, trin 3: et kort trækkes hen på atomet (forbi giver et vink), "alle steder" giver en regnbue, "én ring" mørke, og først "bestemte ringe" (med tastaturet) giver de fire streger én for én og gør trinet færdigt',
    tom.gæt === 3 && tom.regel.regel === null && tom.lys.every((x) => x < 40) && tom.ægte > 120 && forbi.regel.regel === null && /tre kort/.test(forbi.linje) && alle.regel.regel === 'alle' && alle.faldet && alle.lys.every((x) => x > 100)
    && en.regel.klar && !en.falder && en.lys.every((x) => x < 40) && en.fase !== 'så' && halvt.regel.n === 2 && tre.regel.n === 4 && tre.lys.slice(0, 4).every((x) => x > 120) && tre.lys.slice(4).every((x) => x < 40) && tre.regel.prøvet.length === 3 && så3, JSON.stringify({ tom, forbi: forbi.linje, alle, en, halvt: halvt.regel, tre }));
  await page.click('.forløb-linje .fl-næste');
  await page.click('.færdig-lag [data-nav="side"]');
  const slut = await O(() => ({ lille: document.querySelector('.færdig-lag .fk-lille').textContent, veje: [...document.querySelectorAll('.færdig-lag .fk-veje button')].map((x) => x.textContent.trim()) }));
  await page.click('.færdig-lag button:has-text("Leg med reglerne")');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().lab);
  await ståStille(page);
  const lab = { ...(await T()), hop: await O(() => document.querySelector('#opdBog .bo-hop').hidden) };
  await page.click(kort('bestemte'));
  await spol(6);
  await page.click('#opdBog .bo-hop button >> nth=2');
  const hop = { ...(await spol(2)), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent) };
  tjek('Bohrs laboratorium, "Reglerne": det åbner efter turen, de fire hop kommer med den tredje regel, og "5 → 2" viser hoppet fra ring 5 med blåt lys',
    lab.trin === 'regel' && lab.regel.regel === null && lab.hop && hop.regel.enkelt === 2 && hop.linje === 'Fra ring 5 til ring 2: blå lys.', JSON.stringify({ lab: lab.regel, hop }));
  await page.click('#opdBog .hs-kapitler button >> text="Faldet"');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'fald');
  await ståStille(page);
  // Slip selv: midt inde, og så tæt på (usynligt fra starten)
  const slipVed = async (r) => {
    const a = await T(), x = a.l.x + a.kerne[0], y = a.l.y + a.kerne[1];
    await page.mouse.move(x + a.R * 0.9, y);
    await page.mouse.down();
    await page.mouse.move(x + (a.R * r) / 7, y, { steps: 4 });
    const holdt = await T();
    await page.mouse.up();
    return { holdt, efter: await spol(6) };
  };
  const midte = await slipVed(5), tæt = await slipVed(3);
  await toBilleder(page);
  const mørkt = [await lys(640, 1), await lys(530, 1), await lys(450, 1)];
  await page.click('#opdBog .bog-scene button >> text="Slip langt ude"');
  const knap = await spol(6);
  tjek('Bohrs laboratorium: elektronen slippes, hvor man vil. Fra 5 a₀ begynder lyset ved grønt, fra 3 a₀ kan det ikke ses, båndet venter, til man slipper, knappen gør det samme, og de forrige fald står under',
    /vidste Bohr ikke/.test(slut.lille) && slut.veje.some((x) => /Tag turen igen/.test(x)) && midte.holdt.lysFra === null && !midte.holdt.falder && Math.abs(midte.holdt.r - 5) < 0.1 && Math.abs(midte.efter.lysFra - 510) < 15 && midte.efter.faldet
    && tæt.efter.lysFra < 380 && tæt.efter.faldet && mørkt.every((x) => x < 40) && knap.faldet && Math.round(knap.lysFra) === 845 && knap.før.length === 2 && knap.før[0][0] < 380, JSON.stringify({ slut, midte: midte.efter, tæt: tæt.efter, mørkt, knap }));
  await ctx.close();
}
// Bohrs gåde "Stjernens streger" (B4): forordet, et slip for tidligt giver et vink, båndet trækkes op med musen, to streger er tilbage, et kort trækkes
// hen på billedet, tastaturet vælger det rigtige atom, løsningen gemmes, og luppen skiller den røde streg i to
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const spol = (s) => O((s) => { const x = atomlabTest.opdagelser.scene(); x.spol(s); return x.tilstand(); }, s);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.click('#opdBog .ag-forord-knap');
  await vent(page, () => { const s = atomlabTest.opdagelser.scene().tilstand(); return !s.forord && s.W > 100 && document.querySelector('#opdBog .bg-strimmel').offsetWidth > 100; });
  await ståStille(page);
  const start = await spol(0.1);
  const træk = async (vælger, dx, dy) => { const b = await page.locator(vælger).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 3 }); await page.mouse.move(x + dx, y + dy, { steps: 3 }); await page.mouse.up(); };
  const vej = start.bånd.mål - start.bånd.hjem;
  await træk('#opdBog .bg-strimmel', 0, vej * 0.35);
  const forKort = await spol(1.5);
  await træk('#opdBog .bg-strimmel', 12, vej * 0.8); // "tæt på" tæller (stilguiden B5)
  const lagt = await spol(3);
  const pix = await O(() => [656, 541, 600].map((nm) => Math.max(...atomlabTest.opdagelser.scene().pixel(nm).slice(0, 3))));
  tjek('Bohrs gåde: forordet fører til stjernens lys, et slip for tidligt giver et vink og går hjem, og et træk næsten derop lægger båndet på plads, så tre streger passer og to er tilbage',
    start.del === 1 && start.k === 0 && !start.lagt && forKort.k === 0 && !forKort.lagt && /helt op/.test(forKort.linje) && lagt.lagt && lagt.k === 1 && lagt.del === 2 && lagt.passer === 3 && lagt.vist === 5 && /Hver anden streg passer/.test(lagt.linje) && pix[0] > 150 && pix[1] > 150 && pix[2] < 40, JSON.stringify({ start, forKort, lagt, pix }));
  const vindue = await page.locator('#opdBog .oeg-kort').boundingBox(), kortet = await page.locator('#opdBog [data-atom="helium"]').boundingBox();
  await træk('#opdBog [data-atom="helium"]', 0, 90);
  const forbi = await spol(0.5);
  await træk('#opdBog [data-atom="helium"]', vindue.x + vindue.width / 2 - kortet.x - kortet.width / 2, vindue.y + vindue.height / 2 - kortet.y - kortet.height / 2);
  const helium = await spol(4);
  await page.locator('#opdBog [data-atom="heliumEn"]').focus();
  await page.keyboard.press('Enter');
  const undervejs = await spol(1.2), fundet = await spol(8);
  const gemt = await O(() => Boolean(JSON.parse(localStorage.getItem('atomlabOpdagelserGaader') ?? '{}').bohr));
  tjek('Bohrs gåde: et kort ved siden af giver et vink, helium trukket hen på billedet passer med ingen, og helium, der mangler en elektron (med Enter), giver alle fem og et hop for hver, og løsningen gemmes',
    forbi.atom === 'hydrogen' && /Slip kortet/.test(forbi.linje) && helium.atom === 'helium' && helium.passer === 0 && helium.del === 2 && undervejs.del === 2 && undervejs.vist > 0 && undervejs.vist < 5 && fundet.del === 3 && fundet.passer === 5 && fundet.hoppet === 5 && fundet.løst && /Alle fem passer/.test(fundet.linje) && gemt && !fundet.forord, JSON.stringify({ forbi, helium, undervejs, fundet, gemt }));
  await page.click('#opdBog .bg-lup-knap');
  await page.click('#opdBog .bg-spørg');
  const lup = await O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), svar: !document.querySelector('#opdBog .bg-svar').hidden, tekst: document.querySelector('#opdBog .tg-efter').textContent, hylde: Boolean(document.querySelector('#opdBog .bog-næste')?.offsetWidth), videre: Boolean(document.querySelector('#opdBog .tg-videre')) }));
  await page.click('#opdBog .tg-igen');
  await vent(page, () => document.querySelector('#opdBog .bg-strimmel')?.offsetWidth > 100);
  await page.locator('#opdBog .bg-strimmel').focus();
  await page.keyboard.press('ArrowUp');
  const igen = await spol(3);
  tjek('Bohrs gåde: luppen og "Hvorfor ikke helt samme sted?" åbner, der er ingen knap til en side, der ikke er bygget, og "Prøv igen" starter forfra, hvor pil op lægger båndet',
    lup.lup && lup.svar && /Evans/.test(lup.tekst) && /mørke/.test(lup.tekst) && (lup.videre !== lup.hylde) && igen.del === 2 && igen.passer === 3 && igen.løst && !igen.lup, JSON.stringify({ lup, igen }));
  await ctx.close();
}
// Bohrs gåde på telefonen med "reducer bevægelse": alt i del 1 og 2 kan ses uden at rulle, og båndet er på plads med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => document.querySelector('#opdBog .bg-strimmel')?.offsetWidth > 100);
  await ståStille(page);
  const plads = () => page.evaluate(() => {
    const ramme = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)').getBoundingClientRect(), side = document.querySelector('#opdBog .tg-side'), felt = document.querySelector('#opdBog .bog-scene');
    const k = [...document.querySelectorAll('#opdBog .bog-bg :is(button, .tg-linje)')].filter((e) => e.offsetWidth);
    return { antal: k.length, ude: k.filter((e) => { const r = e.getBoundingClientRect(); return r.left < ramme.left || r.right > ramme.right + 0.5 || r.top < ramme.top || r.bottom > ramme.bottom + 0.5 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.textContent || e.className), ruller: Math.max(side.scrollHeight - side.clientHeight, felt.scrollHeight - felt.clientHeight), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const del1 = await plads();
  const stilleFør = await vent(page, () => !atomlabTest.opdagelser.scene().tilstand().kører, null, 8000);
  await page.tap('#opdBog .bg-strimmel');
  const lagt = await vent(page, () => atomlabTest.opdagelser.scene().tilstand().del === 2, null, 8000);
  const del2 = await plads();
  await page.tap('#opdBog [data-atom="heliumEn"]');
  const løst = await vent(page, () => { const s = atomlabTest.opdagelser.scene().tilstand(); return s.del === 3 && !s.kører; }, null, 8000);
  const slut = await page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  tjek(`Bohrs gåde på ${width}×${height} med "reducer bevægelse": båndet, linjen og de tre atomer kan ses uden at rulle og er mindst 44 px høje, og båndene og hoppene er der med det samme og står stille`,
    stilleFør && lagt && løst && del1.antal === 2 && del2.antal === 4 && [del1, del2].every((x) => !x.ude.length && x.ruller <= 1 && !x.bred) && slut.passer === 5 && slut.plads >= 60 && slut.bånd.b >= 200, JSON.stringify({ stilleFør, lagt, løst, del1, del2, slut }));
  await ctx.close();
}
// "Vennen, der sagde nej" (B5): fotoet hentes først her, hvert årstal gør noget, valget gemmes ikke, og man kan gå videre uden at vælge
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  const hentet = [];
  page.on('request', (q) => { if (q.url().includes('bohr-einstein')) hentet.push(q.url()); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden);
  const før = hentet.length;
  await O(() => atomlabTest.opdagelser.bladr(1));
  await vent(page, () => atomlabTest.opdagelser.scene()?.visArk && atomlabTest.opdagelser.scene().tilstand().foto && !document.querySelector('#opdBog .bog-blad'));
  const start = await O(() => ({ faner: [...document.querySelectorAll('#opdBog .bv-fane')].map((e) => e.textContent).join(), videre: Boolean(document.querySelector('#opdBog .bog-næste-knap')?.offsetWidth), gemt: JSON.stringify(localStorage) }));
  tjek('Bohr og Einstein: fotoet hentes først, når opslaget åbnes, de fire årstal og "Og du?" står der, og man kan gå videre med det samme',
    før === 0 && hentet.length === 1 && start.faner === '1920,1927,1930,1935,Og du?' && start.videre && (await T()).her === null, JSON.stringify({ før, hentet, start }));
  const ord = () => page.textContent('#opdBog .bv-ord');
  await page.click('#opdBog .bv-fane[data-aar="1920"]');
  await page.click('#opdBog .bv-tegning svg'); // et tryk på selve kuverten
  const brev = await ord();
  await page.click('#opdBog .bv-videre');
  await page.click('#opdBog .bv-boble[data-tanke="to"]');
  const morgen = await ord();
  await page.focus('#opdBog .bv-fane[data-aar="1927"]');
  await page.keyboard.press('ArrowRight');
  const pil = await T(), y0 = await O(() => document.querySelector('#opdBog .bv-kasse').getBoundingClientRect().top);
  await page.focus('#opdBog [data-gør]');
  await page.keyboard.press('Enter');
  const hop = await vent(page, (y) => document.querySelector('#opdBog .bv-kasse').getAnimations().every((a) => a.playState === 'finished') && document.querySelector('#opdBog .bv-kasse').getBoundingClientRect().top < y - 5, y0, 6000);
  const kasse = await ord();
  // Rettet 24. december 2026: Tanken fra 1927 blev hængende på tegningen og tog trykket på kassen
  await page.click('#opdBog .bv-fane[data-aar="1927"]');
  await page.click('#opdBog .bv-boble[data-tanke="et"]');
  await page.click('#opdBog .bv-fane[data-aar="1930"]');
  await page.click('#opdBog .bv-tegning svg');
  const trykket = { ...await T(), ord: await ord() };
  await page.click('#opdBog .bv-fane[data-aar="1927"]');
  const forfra = await O(() => document.querySelector('#opdBog .bv-tegning').dataset.tanke ?? null);
  tjek('Bohr og Einstein: efter en tanke i 1927 slipper et tryk på selve kassen stadig lyset ud, og 1927 begynder forfra med de to bobler',
    trykket.her === '1930' && trykket.gjort.includes('1930') && /blev lettere/.test(trykket.ord) && forfra === null, JSON.stringify({ trykket, forfra }));
  await page.click('#opdBog .bv-fane[data-aar="1935"]');
  for (const id of ['einstein', 'bohr']) await page.click(`#opdBog [data-ark="${id}"]`);
  const svar = await O(() => [...document.querySelectorAll('#opdBog .bv-svar:not([hidden]) b')].map((e) => e.textContent).join());
  tjek('Bohr og Einstein: et tryk på kuverten åbner brevet, en tankeboble giver Bohrs svar, pil til højre går til 1930, Enter slipper lyset ud, så kassen hopper op, og de to ark svarer "Nej" og "Ja"',
    /sjældent/.test(brev) && /striberne visket ud/.test(morgen) && pil.her === '1930' && hop && /blev lettere/.test(kasse) && svar === 'Nej,Ja', JSON.stringify({ brev, morgen, pil, hop, kasse, svar }));
  await page.click('#opdBog .bv-videre');
  await page.click('#opdBog [data-valg="bohr"]');
  const valgt = await T(), linje = await ord();
  await page.click('#opdBog .bv-spørg');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => { atomlabTest.opdagelser.bladr(-1); atomlabTest.opdagelser.bladr(1); });
  const husket = await T(), gemt = await O(() => JSON.stringify(localStorage)), kortVæk = await O(() => !document.querySelector('.hvorfor-kort:not(.skjult)'));
  await page.reload();
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  const ny = await T();
  tjek('Bohr og Einstein: valget giver én linje og intet facit, huskes, når man bladrer, men gemmes ikke, og "Troede Einstein ikke på kvantefysikken?" åbner og lukker med siden',
    valgt.valg === 'bohr' && /Du holder med Bohr/.test(linje) && /ikke noget rigtigt svar/.test(linje) && /Nobelprisen/.test(kort) && kortVæk && husket.valg === 'bohr' && gemt === start.gemt && ny.valg === null, JSON.stringify({ valgt, linje, kort, kortVæk, husket, ny, gemt, før: start.gemt }));
  await ctx.close();
}
// Det samme på telefonen med "reducer bevægelse": Tegningen står på fotoets plads og er færdig med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().foto);
  const set = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), felt = document.querySelector('#opdBog .bog-scene'), ud = [];
    for (const [id, gør] of [['1920', () => s.gør()], ['1927', () => s.visTanke('to')], ['1930', () => s.gør()], ['1935', () => { s.visArk('einstein'); s.visArk('bohr'); }], ['valg', () => s.vælg('vedikke')]]) {
      s.vis(id);
      gør();
      const f = felt.getBoundingClientRect(), t = document.querySelector('#opdBog .bv-tegning').getBoundingClientRect();
      ud.push({ id, bevæger: document.querySelector('#opdBog .bv').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length, bred: felt.scrollWidth - felt.clientWidth, foto: document.querySelector('#opdBog .bv-foto').offsetWidth > 0,
        tegning: id === 'valg' || (t.height >= 100 && t.top >= f.top - 1 && t.bottom <= f.bottom + 1), små: [...felt.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 44 || r.right > f.right + 0.5; }).map((e) => e.textContent), ruller: felt.scrollHeight - felt.clientHeight });
    }
    return ud;
  });
  tjek(`Bohr og Einstein på ${width}×${height} med "reducer bevægelse": hver tegning står på fotoets plads og kan ses hel, intet bevæger sig, knapperne er mindst 44 px, og intet går ud til siden`,
    set.every((x) => !x.bevæger && x.bred <= 1 && x.tegning && !x.små.length && x.foto === (x.id === 'valg')) && (height > 500 || set.slice(0, 4).every((x) => x.ruller <= 1)), JSON.stringify(set));
  await ctx.close();
}

// "Svarsedlerne" (B6): fra "Og du?" uden et valg, sedlen med mus og tastatur, alle otte sedler, og lyspartiklerne falder gennem stregen
const FRØ = (n) => { let a = n >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().tilstand()), spol = (s) => O((x) => atomlabTest.opdagelser.scene().spol(x), s);
  const ord = () => page.textContent('#opdBog .sl-ord');
  // Hvor sedlerne står i forhold til stregen, og hvor tågen er (px, positiv er over stregen)
  const mål = () => O(() => { const r = (v) => document.querySelector(`#opdBog ${v}`).getBoundingClientRect(), y = r('.sl-streg').top; return { sedler: [...document.querySelectorAll('#opdBog .sl-lille')].map((k) => y - k.getBoundingClientRect().bottom), tåge: r('.sl-taage').height ? y - r('.sl-taage').top : null }; });
  const roligt = () => vent(page, () => document.querySelector('#opdBog .sl').getAnimations({ subtree: true }).every((a) => a.playState === 'finished'), null, 8000);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'vennen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visArk && !document.querySelector('#opdBog .bog-blad'));
  await page.click('#opdBog .bv-fane[data-aar="valg"]');
  await page.click('#opdBog [data-videre]');
  await vent(page, () => atomlabTest.opdagelser.scene()?.visAlle && !document.querySelector('#opdBog .bog-blad'));
  const forord = await page.textContent('#opdBog .ag-forord');
  await page.click('#opdBog .ag-forord-knap');
  const gemt = await O(() => JSON.stringify(localStorage));
  for (let i = 0; i < 3; i++) await page.click(`#opdBog [data-felt="${i}"]`);
  await spol(1);
  const regel1 = await O(() => ({ dom: document.querySelector('#opdBog .sl-dom').textContent, svar: [...document.querySelectorAll('#opdBog .sl-svar-ven')].map((e) => e.textContent).join() }));
  await spol(9);
  const tre = { ...await T(), ord: await ord() };
  await page.focus('#opdBog [data-felt="2"]');
  await page.keyboard.press('Enter');
  await spol(4);
  const en = { ...await T(), ord: await ord() };
  tjek('Svarsedlerne: "Kan man afgøre det?" fører hertil uden et valg, forordet er fra 1964, tre tryk udfylder sedlen, vennerne svarer det samme på det samme spørgsmål, "ja, ja, ja" giver 3 ud af 3, og Enter på firkanten giver 1 ud af 3',
    /^1964/.test(forord) && regel1.dom === 'samme svar' && regel1.svar === 'ja,ja' && tre.prøvet.join() === 'jjj' && /3 ud af 3/.test(tre.ord) && tre.hylder[3].join() === 'jjj' && en.prøvet.join() === 'jjj,jjn' && /1 ud af 3/.test(en.ord) && en.hylder[1].join() === 'jjn', JSON.stringify({ forord, regel1, tre, en }));
  await page.click('#opdBog [data-gør="alle"]');
  await roligt();
  const alle = await T(), pladser = await mål();
  await page.click('#opdBog [data-pille]');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  tjek('Svarsedlerne: alle otte sedler står på måleren uden dubletter, seks på stregen og ingen under den, og "Hvad hvis I skifter seddel hver gang?" åbner',
    pladser.sedler.length === 8 && pladser.sedler.every((y) => y >= -1) && alle.hylder[1].length === 6 && alle.hylder[3].length === 2 && new Set([...alle.hylder[1], ...alle.hylder[3]]).size === 8 && /en blanding af sedler/.test(kort), JSON.stringify({ alle, pladser, kort }));
  await page.keyboard.press('Escape');
  await page.click('#opdBog [data-gør="lys"]');
  await O((f) => atomlabTest.opdagelser.scene().sætTilfældig((0, eval)(`(${f})`)(1964)), FRØ.toString());
  await page.click('#opdBog [data-gør="send"]');
  await spol(3.4);
  const få = { ...await T(), tekst: await page.textContent('#opdBog .sl-tal-forskellige') };
  await roligt();
  const tågeFør = (await mål()).tåge;
  await spol(14);
  await roligt();
  const færdig = { ...await T(), ord: await ord(), tåge: (await mål()).tåge, stempel: await page.isVisible('#opdBog .sl-stempel'), tekst: await page.textContent('#opdBog .sl-tal-samme') };
  tjek('Svarsedlerne, lyset: parrene flyver ét ad gangen først, der står ingen tal før 50 par, tågen dækker stregen, og efter 400 par er hele tågen under den, stregen knækker, og stemplet siger "Ingen seddel kan det her"',
    få.tal.samme + få.tal.forskellige < 6 && !/samme svar/.test(få.tekst) && tågeFør > 0 && !få.knækket && færdig.færdig && færdig.knækket && færdig.stempel && færdig.tåge < 0 && færdig.tal.forskellige >= 400 && Math.abs(færdig.tal.ens / færdig.tal.forskellige - 0.25) < 0.05
    && færdig.tal.samme === færdig.tal.sammeEns && /altid samme svar ✓/.test(færdig.tekst) && færdig.ord.includes(`${færdig.tal.ens} af ${færdig.tal.forskellige} par`) && !færdig.iLuften, JSON.stringify({ få, tågeFør, færdig }));
  await page.click('#opdBog [data-gør="betyder"]');
  const uden = await ord();
  await page.click('#opdBog [data-pille]');
  const besked = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => { atomlabTest.opdagelser.bladr(-1); const s = atomlabTest.opdagelser.scene(); s.vis('valg'); s.vælg('einstein'); atomlabTest.opdagelser.bladr(1); });
  const holdt = await O(() => { const s = atomlabTest.opdagelser.scene(); s.tilLyset(); s.send(); s.spol(25); s.betyder(); return { ord: document.querySelector('#opdBog .sl-ord').textContent, kort: document.querySelector('.hvorfor-kort:not(.skjult)') !== null, forord: s.tilstand().forord }; });
  await page.click('#opdBog [data-gør="forfra"]');
  const igen = await T();
  tjek('Svarsedlerne: uden et valg er der ingen linje om, hvem man holdt med, "Taler partiklerne sammen?" åbner og lukker med siden, med Einstein kommer hans linje, "Prøv sedlerne igen" starter forfra, og intet gemmes',
    /ikke være aftalt/.test(uden) && !/holdt med/.test(uden) && /sende en besked/.test(besked) && /Du holdt med Einstein.*hans spørgsmål/.test(holdt.ord) && !holdt.kort && !holdt.forord && igen.del === 1 && !igen.prøvet.length && !igen.udfyldt && (await O(() => JSON.stringify(localStorage))) === gemt, JSON.stringify({ uden, besked, holdt, igen }));
  // Rettet 24. december 2026: "Hvad betyder det?" lige efter det sidste par frøs strålen fast. Alt sker i ét kald, så intet tegnes imellem
  const lys = await O(() => {
    const s = atomlabTest.opdagelser.scene(), stråle = () => +document.querySelector('#opdBog .sl-straale').getAttribute('opacity');
    const hurtig = () => { s.send(); for (let i = 0; i < 400 && !s.tilstand().færdig; i++) s.spol(0.1); s.betyder(); return stråle(); };
    s.tilLyset();
    const før = hurtig();
    s.spol(3);
    const ud = { før, efter: stråle(), fotoner: document.querySelectorAll('#opdBog .sl-foton[visibility="visible"]').length, del: s.tilstand().del };
    hurtig();
    s.forfra();
    ud.forfra = stråle();
    return ud;
  });
  tjek('Svarsedlerne: går man videre, mens strålen lyser, toner den ud, og "Prøv sedlerne igen" slukker den',
    lys.før > 0.3 && lys.efter < 0.02 && !lys.fotoner && lys.del === 3 && lys.forfra === 0, JSON.stringify(lys));
  // Linket til Kvantecomputeren på kortet "Taler partiklerne sammen?" (Curie C8, 25. december 2026)
  await O(() => { const s = atomlabTest.opdagelser.scene(); s.tilLyset(); s.send(); s.spol(25); s.betyder(); });
  await page.click('#opdBog [data-pille]');
  const link = await page.textContent('.hvorfor-kort:not(.skjult) .hk-link');
  await page.click('.hvorfor-kort:not(.skjult) .hk-link');
  tjek('Svarsedlerne: "Se to sammenfiltrede qubits" på kortet åbner "Pilen på kuglen" i Kvantefysik', /^Se to sammenfiltrede qubits/.test(link)
    && await vent(page, () => location.hash === '#kvante' && atomlabTest.kvante?.scene() === 'kugle', null, 30000), link);
  await ctx.close();
}
// Det samme på telefonen med "reducer bevægelse": måleren går ned i fire trin, intet bevæger sig, og rummene, sedlen og måleren kan ses på én gang
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'sedlerne' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visAlle);
  await page.tap('#opdBog .ag-forord-knap');
  const se = () => O(() => {
    const felt = document.querySelector('#opdBog .bog-scene'), f = felt.getBoundingClientRect(), inde = (v) => { const e = document.querySelector(`#opdBog ${v}`), r = e.getBoundingClientRect(); return !r.width || (r.top >= f.top - 1 && r.bottom <= f.bottom + 1 && r.left >= f.left - 1 && r.right <= f.right + 1); };
    return { inde: ['.sl-scene svg', '.sl-seddel', '.sl-tal', '.sl-maaler'].filter((v) => !inde(v)), bred: felt.scrollWidth - felt.clientWidth, bevæger: document.querySelector('#opdBog .sl').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      små: [...felt.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 44); }).map((e) => e.textContent) };
  });
  const set = [await se()];
  for (let i = 0; i < 3; i++) await page.tap(`#opdBog [data-felt="${i}"]`);
  const spil = await O(() => {
    const s = atomlabTest.opdagelser.scene(), ud = [];
    s.spol(5);
    const prøvet = s.tilstand().prøvet.join();
    s.visAlle(); s.tilLyset(); s.send();
    for (let i = 0; i < 4; i++) { s.spol(0.8); const t = s.tilstand(); ud.push({ n: t.tal.forskellige, top: t.målt.p + t.målt.u, færdig: t.færdig, iLuften: t.iLuften }); }
    return { prøvet, trin: ud };
  });
  set.push(await se());
  tjek(`Svarsedlerne på ${width}×${height} med "reducer bevægelse": rummene, sedlen (tællerne) og måleren kan ses på én gang, knapperne er mindst 44 px, intet bevæger sig, og måleren går ned i fire trin (100, 200, 300 og mindst 400 par) til under stregen`,
    set.every((x) => !x.inde.length && x.bred <= 1 && !x.bevæger && !x.små.length) && spil.prøvet === 'jjj' && spil.trin.slice(0, 3).map((x) => x.n).join() === '100,200,300' && spil.trin[3].n >= 400 && spil.trin[3].top < 1 / 3 && spil.trin.map((x) => x.færdig).join() === 'false,false,false,true' && spil.trin.every((x) => !x.iLuften), JSON.stringify({ set, spil }));
  await ctx.close();
}
// "Artiklen fra 1913" (B7): vejen fra Svarsedlerne, et citat, fejlen i neon og de andre grundstoffer med mus og tastatur
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a), T = () => O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  const tekst = (v) => O((x) => document.querySelector(`#opdBog ${x}`)?.textContent ?? '', v);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'sedlerne' && atomlabTest.opdagelser.bladr(1)); const s = atomlabTest.opdagelser.scene(); s.begynd(); s.tilLyset(); s.send(); s.spol(25); s.betyder(); });
  await vent(page, () => !document.querySelector('#opdBog .bog-blad'));
  const vigtige = await O(() => [...document.querySelectorAll('#opdBog .sl-ord .vigtig')].map((k) => k.textContent).concat(getComputedStyle(document.querySelector('#opdBog .bog-næste')).display));
  await page.click('#opdBog [data-gør="videre"]');
  await vent(page, () => atomlabTest.opdagelser.vist().opslag === 'papirerne' && !document.querySelector('#opdBog .bog-blad'));
  const mærke1 = await tekst('.bp-maerke');
  await page.click('#opdBog .bp-citat[data-sted="stjernen"]');
  const forklaret = await tekst('.bs-forklaring');
  tjek('Bohrs artikel: "Se Bohrs egne ord" er den eneste vej videre på Svarsedlernes sidste side og bladrer hertil, arket siger "Vores opsætning", og et tryk på et citat giver oversættelsen',
    vigtige.join() === 'Se Bohrs egne ord ›,none' && mærke1 === 'Vores opsætning, ikke et foto' && /Hver anden af linjerne/.test(forklaret) && !/Every second/.test(forklaret) && (await O(() => document.querySelectorAll('#opdBog .bp-citat').length)) === 3, JSON.stringify({ vigtige, mærke1, forklaret }));
  await page.click('#opdBog .bs-videre');
  const start = await T(), opgave = await tekst('.bs-forklaring'), mærke2 = await tekst('.bp-maerke');
  // Et tryk på en ring: midt mellem kernen og ringens kant, målt på tegningen
  const ring = async (r) => { const [x, y] = await O((q) => { const s = document.querySelector('#opdBog [data-figur="bohr"] svg'), m = s.getScreenCTM(); return [m.a * 100 + m.e, m.d * (100 + q) + m.f]; }, r); await page.mouse.click(x, y); };
  await ring(61);
  const vink = await tekst('.bp-vink'), efterVink = await T();
  await ring(31);
  const løst = await T();
  await O(() => atomlabTest.opdagelser.scene().ark().spol(3));
  const fundet = await T(), svar = await tekst('.bs-forklaring');
  tjek('Bohrs ringe: neon står som (8, 2) med "I dag" skjult, den yderste ring giver et vink, og den inderste løser den: elektronerne begynder som hos Bohr og glider ud til 2 og 8',
    mærke2 === mærke1 && start.nr === 10 && start.bohr.join() === '8,2' && !start.idag.length && /Find fejlen/.test(opgave) && /plads til 8/.test(vink) && !efterVink.løst && løst.løst && løst.u < 1 && fundet.u === 1 && fundet.idag.join() === '2,8' && fundet.bohr.join() === '8,2' && /Bohr satte 8 inderst/.test(svar), JSON.stringify({ start, vink, løst, fundet, svar }));
  await page.click('#opdBog [data-nr="1"]');
  const set = [];
  for (let i = 1; i <= 11; i++) { await O(() => atomlabTest.opdagelser.scene().ark().spol(3)); const s = await T(); set.push(`${s.nr}(${s.bohr})(${s.idag})`); if (i < 11) await page.keyboard.press('ArrowRight'); }
  const alle = await tekst('.bs-forklaring'), mærker = await O(() => [...document.querySelectorAll('#opdBog .bp-stof i')].map((e) => e.textContent).join(''));
  await page.click('#opdBog [data-pille]');
  const kort = await O(() => document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? '');
  await O(() => atomlabTest.opdagelser.bladr(-1));
  const væk = await O(() => !document.querySelector('.hvorfor-kort:not(.skjult)'));
  tjek('Bohrs ringe: pil til højre går gennem alle 11 med de rigtige ringe fra 1913 og i dag, de seks første får ✓, slutningen siger det, og "Hvorfor satte han 8 inderst?" åbner og lukker med siden',
    set.join(' ') === '1(1)(1) 2(2)(2) 3(2,1)(2,1) 4(2,2)(2,2) 5(2,3)(2,3) 6(2,4)(2,4) 7(4,3)(2,5) 8(4,2,2)(2,6) 9(4,4,1)(2,7) 10(8,2)(2,8) 11(8,2,1)(2,8,1)' && mærker === '✓✓✓✓✓✓≠≠≠≠≠' && /de seks første/.test(alle) && /possible/.test(kort) && væk, JSON.stringify({ set, mærker, alle, kort, væk }));
  await ctx.close();
}
// Det samme med fingeren og "reducer bevægelse": arkene er ikke klippet af, og elektronerne står på plads med det samme.
// På 740×360 er der ikke plads til alle tre citater, så dér ruller arket for sig selv med "mere ↓"
await Promise.all([[844, 390], [360, 640], [740, 360]].map(async ([width, height]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'papirerne' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.ark);
  const se = () => O(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme'), a = document.querySelector('#opdBog .bs-ark'), r = a.getBoundingClientRect(), f = ramme.getBoundingClientRect();
    const t = document.querySelector('#opdBog .bs-tekst');
    return { mærke: a.querySelector('.bp-maerke').textContent, klippet: a.scrollHeight - a.clientHeight, ruller: atomlabTest.opdagelser.rulning().some((x) => x.hvor === 'bs-billede' && x.ned), bred: Math.max(...[ramme, a, t].map((e) => e.scrollWidth - e.clientWidth)), top: r.top >= f.top - 1, hel: r.bottom <= f.bottom + 1,
      små: [...document.querySelectorAll('#opdBog .bog-sider-opslag button')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.height < 43.5 || q.width < 43.5); }).map((e) => e.textContent) };
  });
  await toBilleder(page);
  const ordene = await se();
  await page.tap('#opdBog .bp-citat[data-sted="faldet"]');
  const dansk = await O(() => document.querySelector('#opdBog .bs-dansk').textContent);
  await page.tap('#opdBog .bs-videre');
  const ringene = await se();
  const [x, y] = await O(() => { const m = document.querySelector('#opdBog [data-figur="bohr"] svg').getScreenCTM(); return [m.a * 100 + m.e, m.d * 131 + m.f]; });
  await page.touchscreen.tap(x, y);
  const efter = await O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  await page.tap('#opdBog [data-nr="8"]');
  const ilt = await O(() => atomlabTest.opdagelser.scene().ark().tilstand());
  tjek(`Bohrs artikel på ${width}×${height} med "reducer bevægelse": begge ark siger "Vores opsætning", er ikke klippet af eller for brede, begynder øverst, ringene ses hele, knapperne er mindst 44 px, og et tryk på den inderste ring giver 2 og 8 med det samme`,
    [ordene, ringene].every((s) => s.mærke === 'Vores opsætning, ikke et foto' && (s.klippet <= 1 || (width === 740 && s.ruller)) && s.bred <= 1 && s.top && !s.små.length) && ringene.hel && /mindre og mindre baner/.test(dansk) && efter.løst && efter.u === 1 && efter.idag.join() === '2,8' && ilt.idag.join() === '2,6' && ilt.bohr.join() === '4,2,2', JSON.stringify({ ordene, ringene, dansk, efter, ilt }));
  await ctx.close();
}));
// "Om Bohr" (B8): fra neon til den sidste side, og linkene ud og ind. Med ?forloebstart starter delene ellers deres tur selv, men "lys:trin"
// går lige til Elektronens trin
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const gå = (g) => O((x) => { const k = document.createElement('button'); k.dataset.gaa = x; document.body.append(k); k.click(); k.remove(); }, g);
  const vedOpslag = (bog, opslag) => vent(page, ([x, y]) => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === x && atomlabTest.opdagelser.vist().opslag === y && !document.querySelector('#opdBog .bog-blad'), [bog, opslag], 20000);
  await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
  await gå('opdagelser:bohr:papirerne');
  await vedOpslag('bohr', 'papirerne');
  await O(() => atomlabTest.opdagelser.scene().visSide(1));
  const byg = () => O(() => document.querySelector('#opdBog [data-gaa="vaerksted:10"]')?.textContent ?? '');
  const før = await byg();
  await O(() => atomlabTest.opdagelser.scene().ark().trykRing(0));
  const efter = await byg(), sidst = await O(() => document.querySelector('#opdBog .bs-sidst').textContent);
  await page.click('#opdBog .bs-sidste-side .bog-næste-knap');
  const om = await vedOpslag('bohr', 'om');
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=0');
  const svar = await vent(page, () => /Ingen af dem fik ret/.test(document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? ''));
  await page.keyboard.press('Escape');
  tjek('Bohrs bog: "Byg neon, som vi gør i dag" kommer først, når fejlen er fundet, og siden slutter med "Hvem fik så ret?" og "Om Bohr", hvor det første spørgsmål svarer',
    !før && efter === 'Byg neon, som vi gør i dag ›' && sidst === 'Hvem fik så ret?' && Boolean(om) && Boolean(svar), JSON.stringify({ før, efter, sidst, om: Boolean(om), svar: Boolean(svar) }));
  await page.click('#opdBog .bo-ekstra');
  const trin = await vent(page, () => location.hash === '#lys' && document.getElementById('lysTrin')?.hidden === false, null, 30000);
  await page.waitForTimeout(1000); // (turen ville starte i det næste billede)
  const tur = await O(() => [...document.querySelectorAll('.fl-tekst')].some((e) => e.offsetParent));
  await gå('opdagelser:bohr:om');
  await vedOpslag('bohr', 'om');
  await page.click('#opdBog .bo-knap');
  const toner = await vent(page, () => location.hash === '#kvante' && /Atomets toner/.test(document.querySelector('#kvante .topbar, #kvante header')?.textContent ?? document.getElementById('kvante').textContent), null, 30000);
  tjek('"Se hoppet i 3D" går lige til Elektronens trin uden at starte turen i Lys og farver, og "Hvorfor er der trin?" åbner Atomets toner', Boolean(trin) && !tur && Boolean(toner), JSON.stringify({ trin: Boolean(trin), tur, toner: Boolean(toner) }));
  await gå('opdagelser:einstein:tiden');
  await vedOpslag('einstein', 'tiden');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'om' && atomlabTest.opdagelser.bladr(1)); });
  await vedOpslag('einstein', 'om');
  await O(() => document.querySelector('#opdBog [data-gaa="opdagelser:bohr:vennen"]').click());
  const ven = await vedOpslag('bohr', 'vennen');
  await page.click('#opdBog [data-aar="valg"]');
  await page.click('#opdBog .bv-spørg');
  await page.click('.hvorfor-kort .hk-link');
  const hosEinstein = await vedOpslag('einstein', 'forside');
  await gå('system:107');
  const bh = await vent(page, () => location.hash === '#system' && document.querySelector('#sysTal [data-gaa="opdagelser:bohr"]'), null, 30000);
  await O(() => document.querySelector('#sysTal [data-gaa="opdagelser:bohr"]').click());
  const fraBh = await vedOpslag('bohr', 'forside');
  tjek('Einsteins bog fører til "Vennen, der sagde nej" og tilbage igen, og bohrium fører til Bohrs bog', Boolean(ven) && Boolean(hosEinstein) && Boolean(bh) && Boolean(fraBh), JSON.stringify([ven, hosEinstein, bh, fraBh].map(Boolean)));
  await ctx.close();
}
// "Om Bohr" på telefonen: intet går ud til siden, knapperne er mindst 44 px, og siden kan rulles til "Tilbage til hylden"
await Promise.all([[844, 390], [360, 640]].map(async ([width, height]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'om' && atomlabTest.opdagelser.bladr(1)); for (const d of document.querySelectorAll('#opdBog details.bo-lag')) d.open = true; });
  await toBilleder(page);
  const s = await page.evaluate(() => {
    const f = document.querySelector('#opdBog .bog-ramme'), r = f.getBoundingClientRect();
    const små = [...f.querySelectorAll('.bo-knap, .bo-ekstra, .hvorfor')].filter((k) => k.getBoundingClientRect().height < 43.5).map((k) => k.textContent);
    f.scrollTop = f.scrollHeight;
    const hyl = [...f.querySelectorAll('button')].at(-1), q = hyl.getBoundingClientRect();
    return { bred: f.scrollWidth - f.clientWidth, små, sidste: hyl.textContent, ses: q.bottom <= r.bottom + 1 && q.top >= r.top };
  });
  tjek(`"Om Bohr" på ${width}×${height}: intet går ud til siden, knapperne er mindst 44 px, og siden ruller helt ned til "Tilbage til hylden"`, s.bred <= 1 && !s.små.length && /Tilbage til hylden/.test(s.sidste) && s.ses, JSON.stringify(s));
  await ctx.close();
}));
// Bohrs tur med ROLIG på en telefon på langs: "Næste ›" viser alle tre trin uden bevægelse, og båndene og stregernes navne er i billedet
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=det-umulige-atom#opdagelser');
  const T = () => page.evaluate(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred() }));
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand().trin === 'fald', null, 20000);
  await ståStille(page);
  const før = await T();
  await page.waitForTimeout(400);
  const stille = await T();
  await page.click('.forløb-linje .fl-næste');
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const faldet = await T();
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'roer');
  await page.click('.forløb-linje .fl-næste');
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await ståStille(page);
  const r = await T();
  // Trin 3: "Næste ›" lægger den rigtige regel, og linjen, kortene og båndene er helt fremme
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'regel');
  await ståStille(page);
  const plads = () => page.evaluate(() => { const l = document.querySelector('.forløb-linje'), b = document.querySelector('#opdBog .bog-ark, #opdBog'), k = [...document.querySelectorAll('#opdBog .bo-kort')].map((x) => x.getBoundingClientRect()); return { rul: l.scrollHeight - l.clientHeight, kort: k.every((x) => x.height >= 44 && x.bottom <= innerHeight && x.left >= 0), bog: b.scrollHeight - b.clientHeight }; });
  const gætPlads = await plads();
  await page.click('.forløb-linje .fl-næste');
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  await ståStille(page);
  const q = { ...(await T()), plads: await plads() };
  tjek('Bohrs tur med ROLIG (844×390), trin 3: "Næste ›" viser den tredje regel uden bevægelse, de tre kort (mindst 44 px) og begge bånd er i billedet, og linjen ruller ikke',
    så3 && q.regel.n === 4 && !q.kører && q.bånd.y2 + q.bånd.h + 20 <= q.l.h && q.bånd.y - 20 >= 0 && q.bånd.b >= 150 && gætPlads.kort && q.plads.kort && gætPlads.rul <= 1 && q.plads.rul <= 1, JSON.stringify({ gætPlads, q }));
  const inde = (b, l) => b.x >= 0 && b.x + b.b <= l.w && b.y - 20 >= 0 && b.b >= 150;
  tjek('Bohrs tur med ROLIG (844×390): elektronen står stille, "Næste ›" viser faldet uden bølger og glimt og bagefter de fire streger, og båndene er inde i billedet og mindst 150 px brede',
    før.elektron.join() === stille.elektron.join() && !stille.kører && så1 && faldet.faldet && faldet.bølger === 0 && faldet.omgange > 3 && så2 && r.streger === 4 && inde(før.bånd, før.l) && inde(r.bånd, r.l) && r.bånd.y2 + r.bånd.h + 22 <= r.l.h, JSON.stringify({ før, stille: stille.kører, faldet, r }));
  await ctx.close();
}
// Ørsteds tur (Ø2): den løse ende trækkes med musen, kasserne stryges, og laboratoriet kan det samme
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const T = () => O(() => ({ ...atomlabTest.opdagelser.scene().tilstand(), l: atomlabTest.opdagelser.scene().lærred(), fase: atomlabTest.opdagelser.forløb.fase() }));
  const spol = (s) => O((s) => { atomlabTest.opdagelser.scene().spol(s); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  const træk = async (fra, til) => { const { l } = await T(); await page.mouse.move(l.x + fra[0], l.y + fra[1]); await page.mouse.down(); await page.mouse.move(l.x + til[0], l.y + til[1], { steps: 5 }); await page.mouse.up(); };
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'den-urolige-naal' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'kreds');
  await page.waitForTimeout(500); // linjen under scenen er på plads
  const a = await T();
  await træk(a.ende, [a.ende[0] + 15, a.ende[1] - 5]); // for kort: et vink, og ingen strøm
  const kort = { ...(await spol(2)), linje: await O(() => document.querySelector('.forløb-linje')?.textContent) };
  await træk(a.ende, a.plus);
  const lukket = await T();
  const så1 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const ro1 = await spol(6);
  tjek('Ørsteds tur: "Begynd" starter "Midt i undervisningen", et for kort træk giver et vink og ingen strøm, og når enden ligger på batteriet, drejer nålen en smule mod vest',
    startet && !a.lukket && a.grader === 0 && !kort.lukket && kort.grader === 0 && /lyseblå ring på batteriet/.test(kort.linje) && lukket.lukket && så1 && ro1.grader < -3 && ro1.grader > -4, JSON.stringify({ a, kort, ro1 }));
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'kasser');
  await page.waitForTimeout(400);
  const k = await T();
  await træk(k.kasser[0], k.kasser[18]); // ned ad den ene række
  const ti = { ...(await spol(8)), fase: await O(() => atomlabTest.opdagelser.forløb.fase()) };
  const k2 = await T();
  await træk(k2.kasser[1], k2.kasser[19]);
  const tyve = await spol(8);
  const så2 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Ørsteds tur: et strøg ned ad den ene række fylder ti kasser (nålen 27° mod vest, tråden orange), og den anden række giver tyve, 45° mod vest og en hvidgul tråd',
    k.antal === 0 && k.lukket && k.T === 293 && ti.antal === 10 && ti.fase === 'gør' && Math.abs(ti.grader + 26.8) < 1 && Math.abs(ti.T - 1308) < 10 && tyve.antal === 20 && Math.abs(tyve.grader + 45.3) < 1 && Math.abs(tyve.T - 1850) < 10 && så2, JSON.stringify({ ti, tyve }));
  // Trin 3 (Ø3): et for kort træk lægger tingen tilbage, to ting oven på hinanden er nok, og nålen rører sig ikke
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'imellem');
  await spol(2);
  const i0 = { ...(await T()), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length) };
  await page.click('.forløb-linje .fl-gæt >> nth=0');
  await page.waitForTimeout(400);
  // Tegningen kan vokse, når gættet er væk, så målet læses, efter fingeren har fat
  const flytTing = async (id, til) => {
    const a = await T(), t = a.ting.find((x) => x.id === id);
    await page.mouse.move(a.l.x + t.x, a.l.y + t.y);
    await page.mouse.down();
    await page.mouse.move(a.l.x + t.x - 12, a.l.y + t.y, { steps: 2 });
    const [x, y] = til(await T());
    await page.mouse.move(a.l.x + x, a.l.y + y, { steps: 6 });
    await page.mouse.up();
    return spol(2);
  };
  const forKort = { ...(await flytTing('glas', (t) => [t.kompas[0] + t.R * 1.4, t.kompas[1]])), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  const en = await flytTing('glas', (t) => t.kompas);
  const enFase = await O(() => atomlabTest.opdagelser.forløb.fase());
  const to = await flytTing('metal', (t) => t.kompas);
  const så3 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  const svar3 = await O(() => document.querySelector('.forløb-linje').textContent);
  tjek('Ørsteds tur: tingene ligger på hylden med gættet fremme, en ting ved siden af går tilbage med et vink, og med glas og metal oven på hinanden står nålen stadig på 45° mod vest',
    i0.gæt === 3 && i0.på.length === 0 && Math.abs(i0.grader + 45.3) < 0.1 && i0.ting.length === 5 && i0.ting.every((x) => x.felt.every((m) => m >= 44)) && forKort.på.length === 0 && /mellem tråden og nålen/.test(forKort.linje)
    && en.på.join() === 'glas' && enFase === 'gør' && to.på.join() === 'glas,metal' && [en, to].every((x) => Math.abs(x.grader + 45.3) < 0.1) && så3 && /Dit gæt: Ja, metallet\..*blev stående skævt/.test(svar3), JSON.stringify({ i0, forKort, en: en.på, to: to.på, enFase, svar3 }));
  // Trin 4 (Ø3): lige ned hjælper ikke, men ud forbi kanten falder tråden ned, og sluppet glider den ind under nålen
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene()?.tilstand().trin === 'under');
  await spol(2);
  const u0 = await T();
  const flytTråd = async (til) => {
    const a = await T();
    await page.mouse.move(a.l.x + a.greb[0], a.l.y + a.greb[1]);
    await page.mouse.down();
    await page.mouse.move(a.l.x + a.greb[0] + 5, a.l.y + a.greb[1], { steps: 2 });
    await page.waitForTimeout(300);
    const [x, y] = til(await T());
    await page.mouse.move(a.l.x + x, a.l.y + y, { steps: 6 });
    const ude = await spol(3);
    await page.mouse.up();
    return { ude, inde: await spol(8) };
  };
  const nedad = { ...(await flytTråd((t) => [t.greb[0], t.greb[1] + 30])), linje: await O(() => document.querySelector('.forløb-linje').textContent) };
  const ud = await flytTråd((t) => [t.kompas[0] + t.R * 1.2, t.greb[1]]);
  const så4 = await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 20000);
  tjek('Ørsteds tur: tråden trukket lige ned giver et vink og bliver over nålen, ud forbi kanten falder den ned (nålen næsten mod nord), og sluppet glider den ind under, og nålen svinger til 45° mod øst',
    !u0.under && Math.abs(u0.grader + 45.3) < 0.1 && !nedad.inde.under && Math.abs(nedad.inde.grader + 45.3) < 1 && /forbi kompassets kant/.test(nedad.linje) && ud.ude.under && Math.abs(ud.ude.grader) < 12 && ud.inde.under && ud.inde.side === 0 && Math.abs(ud.inde.grader - 45.3) < 1 && så4, JSON.stringify({ u0: u0.grader, nedad, ud }));
  await page.click('.forløb-linje .fl-næste');
  const slut = await læsSlutKort(page, 'opdagelser');
  tjek('Ørsteds tur: "Det så du" samler op uden ringen, siger, at bogen har tre sider mere, og kan læses uden at rulle', /Fem ting kunne ikke stoppe kraften/.test(JSON.stringify(slut)) && /telegrafer/.test(JSON.stringify(slut)) && /Bogen har 3 sider mere/.test(JSON.stringify(slut)) && !/på vej/.test(JSON.stringify(slut)) && !/"rulles":true/.test(JSON.stringify(slut)), JSON.stringify(slut));
  await page.click('.færdig-kort button >> text=Leg med tråden og nålen');
  const iLab = await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  await page.waitForTimeout(300);
  await page.click('#opdBog .ts-knapper >> text=Fyld alle');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().antal === 20, null, 15000);
  const L = await T();
  await page.mouse.click(L.l.x + L.kasser[7][0], L.l.y + L.kasser[7][1]); // et tryk på en fyldt kasse tømmer den
  const nitten = { ...(await T()), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent) };
  const L2 = await T();
  await træk(L2.plus, [L2.plus[0] - 90, L2.plus[1] - 40]);
  const løs = { ...(await spol(8)), linje: await O(() => document.querySelector('#opdBog .hs-linje').textContent), kontakt: await O(() => document.querySelector('#opdBog .nw-tyngde').getAttribute('aria-checked')) };
  tjek('Ørsteds laboratorium: "Fyld alle" giver tyve, et tryk på en kasse tømmer den (43-44° med nitten), og trækkes tråden af batteriet, slukker den, nålen går tilbage til nord, og kontakten følger med',
    iLab && L.antal === 20 && nitten.antal === 19 && /19 af 20 kasser: .* 44° mod vest/.test(nitten.linje) && !løs.lukket && Math.abs(løs.grader) < 1 && løs.T === 293 && /Tråden er løs/.test(løs.linje) && løs.kontakt === 'false', JSON.stringify({ nitten, løs }));
  // Ø3b: trådens fire pladser med knapperne (tråden er løs endnu, så den sættes på igen)
  const knap = (navn) => page.click(`#opdBog .bog-scene button >> text="${navn}"`);
  const lin = () => O(() => document.querySelector('#opdBog .hs-linje').textContent);
  await knap('Tråden på batteriet');
  await knap('Fyld alle');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().antal === 20 && !atomlabTest.opdagelser.scene().tilstand().auto, null, 15000);
  const pl = {};
  for (const [id, navn] of [['tvaers', 'På tværs'], ['under', 'Under'], ['siden', 'Til siden'], ['over', 'Over']]) { await knap(navn); pl[id] = { ...(await spol(12)), linje: await lin() }; }
  tjek('Ørsteds laboratorium, "Tråden": på tværs peger nålen mod nord, selv om tråden gløder, under nålen 45° mod øst, til siden 22° mod vest, og over den 45° mod vest igen',
    Object.values(pl).every((x) => x.stille && x.antal === 20 && x.T > 1800) && pl.tvaers.drejet === 90 && Math.abs(pl.tvaers.grader) < 0.5 && /på tværs af nålen, med minus mod øst/.test(pl.tvaers.linje) && pl.under.under && Math.abs(pl.under.grader - 45.3) < 0.5 && !pl.siden.under && Math.abs(pl.siden.grader + 21.5) < 0.5 && Math.abs(pl.over.grader + 45.3) < 0.5 && pl.over.drejet === 0,
    JSON.stringify(Object.entries(pl).map(([k, x]) => [k, x.grader, x.drejet, x.under, x.side, x.stille, x.linje])));
  await knap('Ting imellem');
  await spol(3);
  const sten = { ...(await flytTing('sten', (t) => t.kompas)), linje: await lin() };
  const jern = { ...(await flytTing('jern', (t) => t.kompas)), linje: await lin(), til: await O(() => document.querySelector('#opdBog .nw-tyngde').getAttribute('aria-checked')) };
  const jernRo = await spol(16);
  await knap('Tag alt væk');
  const ryddet = { ...(await spol(12)), linje: await lin() };
  tjek('Ørsteds laboratorium, "Ting imellem": med sten står nålen på 45° mod vest, med jern bliver den urolig og ender et andet sted, og når alt er væk, er den tilbage på 45°',
    sten.på.join() === 'sten' && sten.ting.length === 6 && Math.abs(sten.grader + 45.3) < 0.1 && /stadig 45° mod vest/.test(sten.linje) && jern.på.join() === 'sten,jern' && !jern.iRo && jern.til === 'true' && /bliver urolig/.test(jern.linje) && jernRo.iRo && Math.abs(jernRo.grader + 45) > 20 && Math.abs(jernRo.grader) > 20 && !ryddet.på.length && Math.abs(ryddet.grader + 45.3) < 0.5 && /Prøv også jern/.test(ryddet.linje),
    JSON.stringify({ sten: [sten.grader, sten.linje], jern: [jern.grader, jern.iRo, jern.linje], jernRo: jernRo.grader, ryddet: ryddet.grader }));
  await knap('Andre nåle');
  const drej = async () => { const a = await T(); await træk([a.kompas[0], a.kompas[1] - a.R * 0.6], [a.kompas[0] + a.R * 0.6, a.kompas[1]]); }; // en kvart omgang med uret
  const nå = {};
  for (const [id, navn] of [['messing', 'Messing'], ['glas', 'Glas'], ['magnet', 'Magnet']]) {
    await knap(navn);
    const lagt = await spol(8);
    await drej();
    nå[id] = { lagt: lagt.grader, drejet: (await spol(10)).grader, linje: await lin() };
  }
  await knap('Strøm');
  const uden = await spol(12);
  tjek('Ørsteds laboratorium, "Andre nåle": nåle af messing og glas bliver liggende, også når man drejer dem, men magnetnålen svinger tilbage til 45° mod vest og til nord uden strøm',
    ['messing', 'glas'].every((id) => Math.abs(nå[id].lagt - 50) < 0.1 && Math.abs(nå[id].drejet - 140) < 2 && /ikke magnetisk/.test(nå[id].linje)) && Math.abs(nå.magnet.lagt + 45.3) < 0.5 && Math.abs(nå.magnet.drejet + 45.3) < 0.5 && !uden.lukket && Math.abs(uden.grader) < 0.5, JSON.stringify({ nå, uden: uden.grader }));
  await ctx.close();
}
// Ørsteds gåde "Fire svar" (Ø4): fra "Det så du" til forordet, billedet drejer i én bevægelse fra "set oppefra" til "set langs tråden",
// nålene drejes med tryk, træk og piletaster, to former passer ikke, og ringen lukker sig, løber og kan drejes med fingeren
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloeb=den-urolige-naal#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'kreds', null, 20000);
  await page.evaluate(() => atomlabTest.opdagelser.forløb.tilSlutNu());
  await læsSlutKort(page, 'opdagelser');
  await page.click('.færdig-kort button >> text=Bladr videre: Side 3, Fire svar'); // klodsen skriver selv vejen til næste side (stilguiden B21)
  const iGåden = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'gaaden' && atomlabTest.opdagelser.scene()?.tilstand().forord, null, 15000);
  const g = () => page.evaluate(() => atomlabTest.opdagelser.scene().tilstand());
  const spol = (s) => page.evaluate((x) => { atomlabTest.opdagelser.scene().spol(x); return atomlabTest.opdagelser.scene().tilstand(); }, s);
  await page.click('#opdBog .ag-forord-knap');
  const drejning = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), h = [s.tilstand().højde]; for (let i = 0; i < 56; i++) { s.spol(0.1); h.push(s.tilstand().højde); } return h; });
  const langs = await g();
  tjek('Ørsteds gåde: vejen fra "Det så du" åbner forordet, og billedet drejer i én bevægelse fra "set oppefra" (90°) til "set langs tråden" (0°) uden at hoppe, og så er de fire nåle klar',
    iGåden && drejning[0] === 90 && drejning.at(-1) === 0 && drejning.every((x, i) => !i || (x <= drejning[i - 1] && drejning[i - 1] - x < 6)) && langs.klar && langs.antal === 0 && await page.locator('#opdBog .oeg-sted:visible').count() === 4, JSON.stringify(drejning.map(Math.round)));
  // Under: ét tryk (op) er forkert og bliver stående, og tre tryk mere er mod vest. Over: et træk mod højre. Øst og vest: tastaturet
  const under = page.locator('#opdBog .oeg-sted[data-id="under"]');
  await under.click();
  const forkert = await spol(0.8), senere = await spol(1);
  for (let i = 0; i < 3; i++) await under.click();
  const rigtig = await spol(0.8);
  const o = langs.sted.over, c = await page.locator('#opdBog .oeg-kort canvas').boundingBox();
  await page.mouse.move(c.x + o.x, c.y + o.y);
  await page.mouse.down();
  await page.mouse.move(c.x + o.x + 30, c.y + o.y + 4, { steps: 3 });
  await page.mouse.up();
  const trukket = await spol(0.8);
  await page.focus('#opdBog .oeg-sted[data-id="øst"]');
  await page.keyboard.press('ArrowDown');
  await page.focus('#opdBog .oeg-sted[data-id="vest"]');
  await page.keyboard.press('ArrowRight'); // drejer nålen og bladrer ikke
  const piletast = await g();
  await page.keyboard.press('ArrowUp');
  const fire = await spol(0.8);
  tjek('Ørsteds gåde: et tryk drejer nålen, en forkert ryster, bliver stående og får et vink, tre tryk mere er rigtigt, og et træk og piletasterne drejer også nålen (og bladrer ikke)',
    forkert.nåle.under.vej === 'op' && !forkert.nåle.under.rigtig && forkert.nåle.under.ryster && /under tråden\. Den går mod vest/.test(forkert.linje) && senere.nåle.under.vej === 'op' && !senere.nåle.under.ryster && rigtig.nåle.under.vej === 'venstre' && rigtig.antal === 1 && /1\saf\s4/.test(rigtig.linje)
    && trukket.nåle.over.vej === 'højre' && trukket.antal === 2 && piletast.nåle.vest.vej === 'højre' && await page.evaluate(() => atomlabTest.opdagelser.vist().opslag) === 'gaaden' && fire.antal === 4 && fire.del === 1, JSON.stringify({ forkert, senere, rigtig, trukket, piletast, fire }));
  const former = await spol(1.5);
  const førRing = await page.evaluate(() => document.querySelector('#opdBog .bog-scene').textContent);
  await page.click('#opdBog .oeg-form[data-form="ind"]');
  const ind = await spol(1);
  await page.click('#opdBog .oeg-form[data-form="samme"]');
  const samme = await spol(1);
  await page.focus('#opdBog .oeg-form[data-form="rundt"]');
  await page.keyboard.press('Enter');
  const [halv, hel] = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(1); const a = s.tilstand(); s.spol(1.2); return [a, s.tilstand()]; });
  const slut = await page.evaluate(() => ({ gemt: localStorage.getItem('atomlabOpdagelserGaader') ?? '', ved: document.querySelector('#opdBog .oeg-ved')?.textContent ?? '', næste: document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.offsetWidth > 0, videre: document.querySelector('#opdBog .tg-videre')?.textContent }));
  tjek('Ørsteds gåde: "Lige ind" passer til ingen og "Den samme vej" til én, "Rundt om tråden" lukker sig først, når linjen er hele vejen rundt, og så er gåden løst, og kernesætningen kommer frem (og ikke før)',
    former.del === 2 && /Ingen af dem passer/.test(ind.linje) && !ind.løst && /Kun nålen over tråden/.test(samme.linje) && !samme.løst && !halv.lukket && hel.lukket && hel.del === 3 && hel.løst && /Kraften går i ring om tråden/.test(hel.linje) && /oersted/.test(slut.gemt) && /kraften går i ring om tråden/.test(slut.ved) && !/i ring/.test(førRing) && !slut.næste && slut.videre === 'Se det i bogen fra 1820 ›', JSON.stringify({ former, ind, samme, halv, hel, slut }));
  const svunget = await spol(6);
  await page.mouse.move(c.x + c.width * 0.6, c.y + c.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width * 0.6 - 80, c.y + c.height * 0.5 + 40, { steps: 4 });
  await page.mouse.up();
  const drejet = await spol(1);
  await page.click('#opdBog .oeg-oppefra');
  const oppe = await spol(4);
  await page.click('#opdBog .tg-igen');
  const igen = await g();
  tjek('Ørsteds gåde: bagefter drejer billedet, så ringene langs tråden kan ses, man kan selv dreje det med musen og se det oppefra, ringene løber, og "Prøv igen" begynder forfra uden forordet',
    svunget.drej > 40 && svunget.højde > 15 && svunget.kører && drejet.drej > svunget.drej + 10 && drejet.højde > svunget.højde + 8 && Math.round(oppe.højde) === 90 && Math.abs(oppe.drej) < 1 && igen.del === 1 && igen.antal === 0 && !igen.forord && igen.klar && /løst den før/.test(igen.linje), JSON.stringify({ svunget, drejet, oppe, igen }));
  // Fra gåden til de fire sider (Ø5): intet er hentet før, fanerne og et tryk på siden, og linket til ringen i 3D
  const sidefiler = () => page.evaluate(() => performance.getEntriesByType('resource').filter((x) => /oersted-s\d/.test(x.name)).length);
  const førBog = await sidefiler();
  await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); for (const [id, vej] of [['under', 'venstre'], ['over', 'højre'], ['øst', 'ned'], ['vest', 'op']]) s.drejNål(id, vej); s.spol(3); s.vælgForm('rundt'); s.spol(3); });
  await page.click('#opdBog .tg-videre');
  const sideKlar = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000);
  const faner = await page.evaluate(() => [...document.querySelectorAll('#opdBog .bs-fane')].map((f) => f.textContent).join('|'));
  await page.click('#opdBog .bs-fane >> nth=3');
  await vent(page, () => atomlabTest.opdagelser.scene().side() === 's4' && atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await page.click('#opdBog .bs-glød[data-sted="ringen"] >> nth=0');
  const ringSted = await page.evaluate(() => ({ latin: document.querySelector('#opdBog .bs-forklaring .bs-latin').textContent, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk').textContent, rækker: document.querySelectorAll('#opdBog .bs-række').length }));
  await page.click('#opdBog .bs-forklaring [data-gaa="strom:felt"]');
  const hosStrøm = await vent(page, () => location.hash === '#strom', null, 15000);
  tjek('Ørsteds gåde fører til de fire sider, som først hentes dér, et tryk på siden viser "Rundt i ring" på latin og dansk, og "Se ringen i 3D" åbner Strøm og magneter',
    førBog === 0 && sideKlar && faner === 'Midt i undervisningen|Glas, træ og sten|Reglen|Ringen' && /gyros peragere/.test(ringSted.latin) && /rundt i ring/.test(ringSted.dansk) && ringSted.rækker > 8 && hosStrøm, JSON.stringify({ førBog, sideKlar, faner, ringSted, hosStrøm }));
  await ctx.close();
}
// "Om Ørsted" (Ø6): fra den sidste side, Gør det selv til de små nåle (uden at turen "Nålen og spolen" starter, selvom delene
// ellers starter dem selv: ?forloebstart), og linkene tilbage fra kortet i Strøm og magneter og fra aluminium
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const iBogen = () => vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'oersted', null, 15000);
  await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'bogen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visSide);
  await O(() => atomlabTest.opdagelser.scene().visSide(3));
  await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
  const sidst = await O(() => document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidst')?.textContent);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  const om = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad') && document.querySelector('#opdBog .bo-knap[data-gaa="strom:felt"]'));
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=0');
  const svar = await vent(page, () => /Hansteen/.test(document.querySelector('.hvorfor-kort')?.textContent ?? ''));
  await page.keyboard.press('Escape');
  tjek('Ørsteds bog slutter med "Men var det et tilfælde?" og "Om Ørsted", og det første spørgsmål svarer på det', sidst === 'Men var det et tilfælde?' && Boolean(om) && svar, JSON.stringify({ sidst, om: Boolean(om), svar }));
  await page.click('#opdBog .bo-knap');
  const iStrøm = await vent(page, () => location.hash === '#strom' && atomlabTest.strom?.tilstand?.().felt && atomlabTest.strom.tilstand().tændt, null, 30000);
  await page.waitForTimeout(1200); // (turen ville starte i det næste billede)
  const tur = await O(() => [...document.querySelectorAll('.fl-tekst')].some((e) => e.offsetParent));
  await O(() => document.querySelector('[data-strom-kort="orsted"]').click());
  await vent(page, () => document.querySelector('.hk-link'));
  await page.click('.hk-link');
  const fraKort = await iBogen();
  await O(() => { const b = document.createElement('button'); b.dataset.gaa = 'system:13'; document.body.append(b); b.click(); b.remove(); });
  const vedAl = await vent(page, () => location.hash === '#system' && document.querySelector('#sysTal [data-gaa="opdagelser:oersted"]'), null, 30000);
  await O(() => document.querySelector('#sysTal [data-gaa="opdagelser:oersted"]').click());
  const fraAl = await iBogen();
  tjek('"Se ringen, Ørsted aldrig så" tænder strømmen og de små nåle uden at starte turen, og kortet "Hvordan ved vi det?" og aluminium fører tilbage til Ørsteds bog',
    iStrøm && !tur && fraKort && Boolean(vedAl) && fraAl, JSON.stringify({ iStrøm, tur, fraKort, vedAl: Boolean(vedAl), fraAl }));
  await ctx.close();
}
// Gåden på telefonen med "reducer bevægelse": alt i del 1 og 2 kan ses uden at rulle, nålen og ringen er på plads med det samme
for (const [width, height] of [[844, 390], [360, 640]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'gaaden' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visGåden && !document.querySelector('#opdBog .bog-blad'));
  await page.tap('#opdBog .ag-forord-knap');
  const oppe = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(1); const h = s.tilstand().højde; s.spol(3); return [h, s.tilstand().højde]; });
  const plads = () => page.evaluate(() => {
    const ramme = document.querySelector('#opdBog > .bog-ramme:not(.bog-blad)').getBoundingClientRect(), side = document.querySelector('#opdBog .tg-side'), felt = document.querySelector('#opdBog .bog-scene');
    const k = [...document.querySelectorAll('#opdBog .oeg :is(button, .tg-linje)')].filter((e) => e.offsetWidth);
    return { antal: k.length, ude: k.filter((e) => { const r = e.getBoundingClientRect(); return r.left < ramme.left || r.right > ramme.right + 0.5 || r.top < ramme.top || r.bottom > ramme.bottom + 0.5 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.textContent || e.dataset.id), ruller: Math.max(side.scrollHeight - side.clientHeight, felt.scrollHeight - felt.clientHeight), bred: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const del1 = await plads();
  await page.tap('#opdBog .oeg-sted[data-id="vest"]');
  const tryk = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(0.8); const a = s.tilstand(); for (const [id, vej] of [['under', 'venstre'], ['over', 'højre'], ['øst', 'ned']]) s.drejNål(id, vej); s.spol(2); return a; });
  const del2 = await plads();
  await page.tap('#opdBog .oeg-form[data-form="rundt"]');
  const ring = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(3); return s.tilstand(); });
  const stille = await vent(page, () => !atomlabTest.opdagelser.scene().tilstand().kører, null, 8000);
  tjek(`Ørsteds gåde på ${width}×${height} med "reducer bevægelse": de fire kort, de fire nåle og de tre former kan ses uden at rulle og er mindst 44 px høje, billedet skifter uden at dreje, og ringen er der med det samme og står stille`,
    oppe.join() === '90,0' && del1.antal === 10 && del2.antal === 5 && [del1, del2].every((x) => !x.ude.length && x.ruller <= 1 && !x.bred) && tryk.nåle.vest.rigtig && ring.lukket && ring.drej === 0 && ring.højde === 0 && stille, JSON.stringify({ oppe, del1, del2, tryk: tryk.nåle, ring, stille }));
  await ctx.close();
}
// Den lille telefon på langs: Batteriet i trin 1 var skåret af i højre side (26. december 2026)
{
  const { page, ctx } = await nySide({ viewport: { width: 640, height: 360 }, hasTouch: true, isMobile: true }, '&forloeb=den-urolige-naal#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'kreds', null, 20000);
  await toBilleder(page); // Lærredet er målt. Før det er dets bredde 0, og batteriet står 220 px uden for (2. januar 2027)
  const fri = await page.evaluate(() => atomlabTest.opdagelser.scene().tilstand().fri);
  tjek('Ørsteds tur, trin 1 på 640×360: hele batteriet er inden for siden', fri >= 0, `${fri} px`);
  await ctx.close();
}
// Med "reducer bevægelse" på telefon på langs: "Næste ›" lukker kredsen og fylder kasserne i fire trin, og alt er på plads med det samme
{
  const { page, ctx } = await nySide({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=den-urolige-naal#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'kreds', null, 20000);
  const mål = [];
  for (const trin of ['kreds', 'kasser', 'imellem', 'under']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'kasser') await page.evaluate(() => { window.antal = []; window.holdØje = setInterval(() => { const n = atomlabTest.opdagelser.scene().tilstand().antal; if (window.antal.at(-1) !== n) window.antal.push(n); }, 20); });
    await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 15000);
    mål.push(await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(), l = document.querySelector('.forløb-linje'), c = document.querySelector('#opdBog canvas').getBoundingClientRect(); return { grader: t.grader, på: t.på.join(), under: t.under, R: t.R, kører: t.kører, rulles: l.scrollHeight > l.clientHeight + 1, lærred: Math.round(Math.min(c.width, c.height)), inde: c.bottom <= innerHeight + 0.5, inden: t.kasser.every(([x, y, b, h]) => x - b / 2 >= 0 && x + b / 2 <= c.width && y - h / 2 >= 0 && y + h / 2 <= c.height) }; }));
    if (trin !== 'under') await page.click('.forløb-linje .fl-næste');
  }
  const trin = await page.evaluate(() => { clearInterval(window.holdØje); return window.antal; });
  tjek('Ørsteds tur på 844×390 med "reducer bevægelse": "Næste ›" lukker kredsen, fylder i fire trin (5, 10, 15 og 20), nålen står med det samme på 45° mod vest, også med tre ting imellem, og på 45° mod øst med tråden under, og linjen ruller ikke',
    trin.slice(0, 5).join() === '0,5,10,15,20' && mål[2].på === 'glas,metal,sten' && Math.abs(mål[2].grader + 45.3) < 0.1 && mål[3].under && Math.abs(mål[3].grader - 45.3) < 0.1 && Math.abs(mål[0].grader + 3.5) < 0.2 && Math.abs(mål[1].grader + 45.3) < 0.1 && mål.every((m) => !m.rulles && !m.kører && m.lærred >= 200 && m.R >= 60 && m.inde) && mål[1].inden, JSON.stringify({ trin, mål }));
  // Laboratoriets kapitler (Ø3b): alle knapper og linjen kan ses og trykkes på, på telefonen på langs og på den lille på højkant
  await page.evaluate(() => atomlabTest.opdagelser.forløb.tilSlutNu());
  await læsSlutKort(page, 'opdagelser'); // vejene står på kortets side 2
  await page.click('.færdig-kort button >> text=Leg med tråden og nålen');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  for (const [width, height] of [[844, 390], [360, 640]]) {
    await page.setViewportSize({ width, height });
    const p = [];
    for (const kap of ['traad', 'imellem', 'naale']) {
      await page.evaluate((k) => atomlabTest.opdagelser.scene().lab(k), kap);
      await page.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
      p.push(await page.evaluate(() => {
        const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), under = document.querySelector('#opdBog .hs-under'), c = document.querySelector('#opdBog .bog-scene canvas').getBoundingClientRect();
        const inde = (r) => r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= ramme.top - 0.5 && r.bottom <= ramme.bottom + 0.5;
        const k = [...under.querySelectorAll('button')].filter((b) => b.offsetWidth), l = under.querySelector('.hs-linje').getBoundingClientRect();
        const dækket = (r) => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1;
        return { antal: k.length, ude: k.filter((b) => { const r = b.getBoundingClientRect(); return !inde(r) || dækket(r) || r.height < 43.5; }).map((b) => b.textContent), linje: inde(l) && !dækket(l), R: atomlabTest.opdagelser.scene().tilstand().R };
      }));
    }
    tjek(`Ørsteds laboratorium på ${width}×${height}: alle knapper og linjen i de tre kapitler er inden for bogen og ikke dækket af tegningen, og kompasset er mindst 90 px bredt`, p.map((x) => x.antal).join() === '9,5,7' && p.every((x) => !x.ude.length && x.linje && x.R >= 45), JSON.stringify(p));
  }
  await ctx.close();
}

// Curies tur (C2): pladen trækkes i væsken, og billedet har krystallernes form. Loddet trækkes med musen og styres med tasten på
// knappen, og "Næste ›" måler resten selv. Laboratoriet har måleren og skuffen
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 } }, '&forloeb=stenen-der-straalede#opdagelser');
  const T = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const fase = (f) => page.waitForFunction((x) => atomlabTest.opdagelser.forløb.fase() === x, f, { timeout: 20000, polling: 100 }).then(() => true, () => false);
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, 20000);
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(6.5));
  await page.click('.fl-gæt >> nth=0');
  await ståStille(page);
  const q = await T();
  await page.mouse.move(q.l.x + q.plade[0], q.l.y + q.plade[1]);
  await page.mouse.down();
  await page.mouse.move(q.l.x + (q.plade[0] + q.bakke[0]) / 2, q.l.y + q.plade[1], { steps: 4 });
  await page.mouse.up();
  const midt = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); s.spol(3); const t = s.tilstand(); return { fase: t.fase, frem: t.frem }; });
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  const så1 = await fase('så');
  await toBilleder(page);
  const klar = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), t = s.tilstand(), lys = (p) => s.pixel(...p).slice(0, 3); return { krystal: lys(t.krystal), tom: lys(t.tom), salt: lys(t.saltFarve) }; });
  const sum = (c) => c.reduce((a, x) => a + x, 0);
  tjek('Curies skuffe: pladen trækkes halvvejs og glider selv i væsken, billedet vokser frem, og bagefter er pladen mørk under krystallerne og lys ved siden af, og saltet har fået farve',
    q.fase === 'mørke' && midt.fase === 'bad' && midt.frem > 0.2 && midt.frem < 0.9 && så1 && sum(klar.krystal) < 300 && sum(klar.tom) > 560 && klar.salt[0] - klar.salt[2] > 60, JSON.stringify({ midt, så1, klar }));
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await ståStille(page);
  // Musen: rykket helt i bund med det samme. Loddet holder igen, der kommer et vink, og tallet er stadig 7
  await page.click('#opdBog [data-proeve="uransalt"]');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().hæld === 1);
  const m = await T();
  await page.mouse.move(m.l.x + m.lod[0], m.l.y + m.lod[1]);
  await page.mouse.down();
  await page.mouse.move(m.l.x + m.lod[0] + 5, m.l.y + m.lod[1] + 24 * m.enhed, { steps: 5 });
  const vink = await page.waitForFunction(() => /holdt? loddet lidt igen/i.test(document.querySelector('.forløb-linje').textContent), null, { timeout: 6000, polling: 50 }).then(() => true, () => false);
  const låst = () => page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  const mus = await låst();
  await page.mouse.up();
  // Tastaturet: Enter holdes nede på "Sænk loddet"
  await page.click('#opdBog [data-proeve="uranoxid"]');
  await page.focus('#opdBog .cu-saenk');
  await page.keyboard.down('Enter');
  const tast = await låst();
  await page.keyboard.up('Enter');
  const to = await T();
  // "Vis mig" måler det, der mangler
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så2 = await fase('så');
  const tre = await T();
  tjek('Curies måler: loddet rykket i bund med musen giver et vink og stadig 7, Enter på "Sænk loddet" giver 18, "Vis mig" måler det sidste (24), og intet bliver til 52 eller 9',
    vink && mus && tast && så2 && JSON.stringify(to.tal) === '{"uransalt":7,"uranoxid":18}' && JSON.stringify(tre.tal) === '{"uransalt":7,"uranoxid":18,"uran":24}', JSON.stringify({ vink, mus, tast, så2, tal: tre.tal }));
  // Trin 3 (C3): stenen bryder gennem stregen, og under gættet står kun 52. Lampen trykkes, og krystallerne trækkes halvvejs hen på
  // pladen med musen og glider selv resten. Til sidst står de to sten side om side, tegnet helt ens: Farverne i dem er de samme
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'sten');
  const brud = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), t = []; for (let i = 0; i < 60; i++) { s.spol(0.1); t.push(s.tilstand().tal[0]); } return { stiger: t.every((x, i) => !i || x >= t[i - 1] - 0.001), presser: t.filter((x) => x > 23 && x <= 24).length }; });
  await ståStille(page);
  const g3 = await T();
  await page.mouse.click(g3.l.x + g3.lampe[0], g3.l.y + g3.lampe[1]);
  const vokser = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), f = s.tilstand().fase; s.spol(4.2); return [f, s.tilstand().fase].join(); });
  await ståStille(page);
  const k3 = await T();
  await page.mouse.move(k3.l.x + k3.krystal[0], k3.l.y + k3.krystal[1]);
  await page.mouse.down();
  await page.mouse.move(k3.l.x + (k3.krystal[0] + k3.plade[0]) / 2, k3.l.y + k3.krystal[1] - 10, { steps: 4 });
  await page.mouse.up();
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  const så3 = await fase('så');
  await toBilleder(page);
  const par = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), q = s.tilstand(), [a, b] = q.sten, dx = [-0.3, -0.1, 0.1, 0.3], dy = [-0.15, 0.05, 0.2];
    const grøn = (c) => c[1] > c[0] + 25, farver = dx.flatMap((x) => dy.map((y) => [a, b].map((p) => s.pixel(p[0] + x * q.stenB, p[1] + y * q.stenH))));
    return { fase: q.fase, tal: q.tal, side: q.side, ens: farver.filter(([m, n]) => grøn(m) && grøn(n) && Math.abs(m[1] - n[1]) < 30).length, antal: farver.length };
  });
  tjek('Curies sten: søjlen presser på stregen ved 24 og bryder igennem til 52, "Maries egen" har intet tal under gættet, lampen får krystallerne til at vokse, og trukket halvvejs glider de selv på pladen: 9. Til sidst står de to sten side om side og ligner hinanden',
    brud.stiger && brud.presser >= 3 && g3.fase === 'glas' && g3.tal[0] === 52 && g3.tal[1] === null && vokser === 'varm,krystal' && så3 && par.tal.join() === '52,9' && par.side === 1 && par.ens >= par.antal - 3, JSON.stringify({ brud, fase: g3.fase, tal: g3.tal, vokser, så3, par }));
  await page.click('.forløb-linje .fl-næste');
  const kort = await læsSlutKort(page, 'opdagelser');
  const ruller = await page.evaluate(() => { const k = document.querySelector('.færdig-lag .færdig-kort'); return k.scrollHeight > k.clientHeight + 1; });
  await page.click('.færdig-kort button >> text=Leg med måleren');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører() && atomlabTest.opdagelser.scene()?.tilstand().lab, null, 15000);
  const først = (await T()).trin;
  await page.click('#opdBog .hs-kapitler button >> text=Stenen');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(8));
  await page.click('#opdBog .hs-under button >> text=Varm glasset');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(4.5));
  await page.click('#opdBog .hs-under button >> text=Læg krystallerne');
  await page.evaluate(() => atomlabTest.opdagelser.scene().spol(6));
  const labSten = await T();
  await page.click('#opdBog .hs-kapitler button >> text=Skuffen');
  const skuffe = await T();
  tjek('Curies "Det så du" siger 52, 9 og hvorfor, uden "undefined" og uden at rulle, og laboratoriet begynder med måleren og har stenen (med knapper) og skuffen',
    /52.*9/.test(JSON.stringify(kort)) && !/undefined|på vej/.test(JSON.stringify(kort)) && !ruller && først === 'maaler' && labSten.lab && labSten.fase === 'par' && skuffe.trin === 'skuffe' && skuffe.fase === 'mørke', JSON.stringify({ kort, ruller, først, sten: labSten.fase, skuffe: skuffe.fase }).slice(0, 700));
  await ctx.close();
}
// Curies laboratorium (C3 del 2): de 12 prøver på begge telefoner. Den stærkeste (83) måles med fingeren på højkant og får et lod, der er
// fire gange så tungt, og resten måles med knappen. Det sorte oxid går over stregen, og ingen tekst siger det
{
  const { page, ctx } = await nySide({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.tilstand().lab, null, 15000);
  const T = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const mål = () => page.evaluate(() => {
    const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(), linje = document.querySelector('#opdBog .hs-linje').getBoundingClientRect();
    const b = [...document.querySelectorAll('#opdBog .hs-under button')].map((e) => ({ n: e.textContent, x: e.getBoundingClientRect(), klip: e.scrollWidth > e.clientWidth + 1 })).filter((e) => e.x.width);
    return { prøver: document.querySelectorAll('#opdBog [data-proeve]').length, h: Math.round(c.height), linje: linje.bottom <= r.bottom + 0.5,
      ude: b.filter(({ x, klip }) => klip || x.left < 0 || x.right > r.right + 0.5 || x.bottom > r.bottom + 0.5 || x.height < 43.5 || (x.top < c.bottom - 1 && x.right > c.left && x.left < c.right)).map((e) => e.n) };
  });
  await ståStille(page);
  const plads = [await mål()];
  await page.tap('#opdBog [data-proeve="begblende-de"]');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().hæld === 1);
  const q = await T(), cdp = await ctx.newCDPSession(page);
  const finger = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q.l.x + q.lod[0], y }] });
  let y = q.l.y + q.lod[1];
  await finger('touchStart', y);
  for (let i = 0; i < 60; i++) {
    y += 2;
    await finger('touchMove', y);
    await page.waitForTimeout(50);
    if (await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.låst || t.hjælper; })) break;
  }
  await finger('touchEnd');
  const låst = await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  const stærk = { ...(await T()), linje: await page.evaluate(() => document.querySelector('#opdBog .hs-linje').textContent) };
  await page.setViewportSize({ width: 844, height: 390 });
  await toBilleder(page);
  plads.push(await mål());
  const alle = await page.evaluate(() => {
    const s = atomlabTest.opdagelser.scene(), knap = document.querySelector('#opdBog .cu-saenk'), tast = (n) => knap.dispatchEvent(new KeyboardEvent(n, { key: 'Enter', bubbles: true })), linjer = [];
    for (const b of document.querySelectorAll('#opdBog [data-proeve]')) {
      b.click(); s.spol(0.6); tast('keydown'); s.spol(9); tast('keyup'); s.spol(0.5);
      linjer.push(document.querySelector('#opdBog .hs-linje').textContent);
    }
    const t = s.tilstand();
    return { tal: t.tal, linjer, top: t.bund - 83 * t.akse, knapper: [...document.querySelectorAll('#opdBog .cu-proeve b')].map((b) => b.textContent).join() };
  });
  await toBilleder(page);
  plads.push(await mål());
  tjek('Curies laboratorium: de 12 prøver, "Sænk loddet" og linjen kan ses på 375×667 og 844×390, en finger måler den stærkeste begblende til 83 med loddet ×4, hver prøve får tabellens tal og sin linje, og ingen linje siger, at det sorte oxid slår rent uran',
    plads.every((p) => p.prøver === 12 && !p.ude.length && p.linje && p.h >= 180) && q.vægt === 4 && låst && stærk.tal['begblende-de'] === 83 && Math.abs(stærk.d - 20.75) < 0.01 && /sort, tung malm med uran i/.test(stærk.linje)
    && alle.knapper === '7,6,18,27,24,22,53,83,67,16,52,9' && new Set(alle.linjer).size === 12 && alle.top > 0 && !/mere end|slår|højere|over stregen/i.test(alle.linjer.join()), JSON.stringify({ plads, vægt: q.vægt, låst, d: stærk.d, linje: stærk.linje, alle }));
  await ctx.close();
}
// Curies tur på telefonen: loddet trækkes med fingeren på den lille på højkant, og på langs med "reducer bevægelse" kan alt ses
{
  const { page, ctx } = await nySide({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, '&forloeb=stenen-der-straalede#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.scene?.()?.tilstand?.().trin === 'skuffe', null, 20000);
  const mål = async (navn) => ({ navn, ...(await page.evaluate(() => {
    const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(), l = document.querySelector('.forløb-linje');
    const ude = [...document.querySelectorAll('#opdBog .hs-under button')].filter((b) => { const x = b.getBoundingClientRect(); return x.left < 0 || x.right > r.right + 0.5 || x.bottom > r.bottom + 0.5 || x.height < 43.5 || (x.top < c.bottom - 1 && x.right > c.left && x.left < c.right); }).map((b) => b.textContent);
    return { b: Math.round(c.width), h: Math.round(c.height), inde: c.bottom <= r.bottom + 0.5 && c.right <= innerWidth, ude, rulles: l.scrollHeight > l.clientHeight + 1 };
  })) });
  const plads = [await mål('skuffe')];
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så1 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  await page.click('.forløb-linje .fl-næste');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await ståStille(page);
  plads.push(await mål('måler'));
  await page.click('#opdBog [data-proeve="uransalt"]');
  const q = await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  const cdp = await ctx.newCDPSession(page), finger = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: q.l.x + q.lod[0] + 12, y }] });
  let y = q.l.y + q.lod[1];
  await finger('touchStart', y);
  for (let i = 0; i < 60; i++) { // en finger, der bare trækker jævnt nedad
    y += 2;
    await finger('touchMove', y);
    await page.waitForTimeout(50);
    if (await page.evaluate(() => { const t = atomlabTest.opdagelser.scene().tilstand(); return t.låst || t.hjælper; })) break;
  }
  await finger('touchEnd');
  const låst = await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().låst, null, { timeout: 8000, polling: 50 }).then(() => true, () => false);
  const rullet = await page.evaluate(() => scrollY + document.querySelector('#opdBog .bog-ramme').scrollTop);
  await page.setViewportSize({ width: 844, height: 390 });
  await toBilleder(page);
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så2 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  plads.push(await mål('måler på langs'));
  const stille = await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false);
  // Trin 3 på begge telefoner: stille billeder, "Næste ›" hele vejen på langs, og en finger på lampen og krystallerne på højkant
  await page.click('.forløb-linje .fl-næste');
  await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().fase === 'glas', null, { timeout: 8000 });
  plads.push(await mål('sten på langs'));
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  const så3 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 15000, polling: 100 }).then(() => true, () => false);
  plads.push(await mål('to sten på langs'));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.click('.forløb-linje .fl-tilbage'); // trin 2 igen: "Vis mig" måler de tre, og så er man i trin 3 på højkant
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().trin === 'maaler');
  await page.evaluate(() => atomlabTest.opdagelser.forløb.visMigNu());
  await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så', null, { timeout: 20000, polling: 100 }).catch(() => {});
  await page.click('.forløb-linje .fl-næste');
  const st3 = () => page.evaluate(() => { const s = atomlabTest.opdagelser.scene(); return { ...s.tilstand(), l: s.lærred() }; });
  let finger3 = false;
  if (await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().trin === 'sten' && atomlabTest.opdagelser.scene().tilstand().fase === 'glas', null, { timeout: 8000 }).then(() => true, () => false)) {
    plads.push(await mål('sten'));
    let z = await st3();
    await page.touchscreen.tap(z.l.x + z.lampe[0], z.l.y + z.lampe[1]);
    await page.waitForFunction(() => atomlabTest.opdagelser.scene().tilstand().fase === 'krystal', null, { timeout: 8000 });
    await ståStille(page);
    z = await st3();
    const f3 = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: z.l.x + x, y: z.l.y + z.krystal[1] }] });
    await f3('touchStart', z.krystal[0]);
    for (let i = 1; i <= 5; i++) await f3('touchMove', z.krystal[0] + (z.plade[0] - z.krystal[0]) * i / 5);
    await f3('touchEnd');
    finger3 = await page.waitForFunction(() => atomlabTest.opdagelser.forløb.fase() === 'så' && atomlabTest.opdagelser.scene().tilstand().tal[1] === 9, null, { timeout: 8000, polling: 100 }).then(() => true, () => false);
    plads.push(await mål('to sten'));
  }
  tjek('Curies tredje trin med "reducer bevægelse": "Næste ›" gør det hele på 844×390, og på 375×667 tænder en finger lampen og trækker krystallerne over på pladen. Tegningen er stor nok, og linjen ruller ikke',
    så3 && finger3 && plads.length === 7 && plads.slice(3).every((p) => p.inde && !p.ude.length && !p.rulles && p.h >= 150), JSON.stringify({ så3, finger3, plads: plads.slice(3) }));
  tjek('Curies tur på telefonen med "reducer bevægelse": en finger trækker loddet jævnt ned, og siden ruller ikke, begge trin kan gøres færdige, tegningen står stille bagefter, og alle knapper og hele tegningen kan ses på 375×667 og 844×390',
    så1 && låst && rullet === 0 && så2 && stille && plads.slice(0, 3).every((p) => p.inde && !p.ude.length && !p.rulles) && plads[0].h >= 150 && plads[1].h >= 180 && plads[2].h >= 200, JSON.stringify({ så1, låst, rullet, så2, stille, plads }));
  await ctx.close();
}
// Curies gåde (C4): hele jagten med fingeren på tegningen på 375×667 (det svage glas giver et vink og en vej tilbage, og barium lagt skævt
// giver et vink), og med knapperne på 844×390 med "reducer bevægelse". Alle knapper kan ses undervejs
for (const [width, height, rolig] of [[375, 667, false], [844, 390, true]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); atomlabTest.opdagelser.bladr(1); atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visGåden, null, 15000);
  await ståStille(page);
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  await ståStille(page);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]);
  const T = () => S('tilstand'), ude = [], fejlG = [];
  const spol = async () => { // spoler, til bevægelsen er slut, og ser efter, at knapperne kan ses og trykkes på
    for (let i = 0; i < 12; i++) { await S('spol', 1); if (!(await T()).an) break; }
    await ståStille(page); // med "reducer bevægelse" har alt en overgang på 0,01 ms, så målene passer først, når den er slut
    ude.push(...await page.evaluate(() => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), c = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [...document.querySelectorAll('#opdBog .cg-knap')].filter((b) => { const x = b.getBoundingClientRect(); return x.height < 43.5 || x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.left < 0 || b.scrollWidth > b.clientWidth + 1 || (x.top < c.bottom - 1 && x.left < c.right - 1); }).map((b) => b.textContent); }));
  };
  // Et tryk: på glasset i tegningen, når det kan trykkes på, og ellers på knappen
  const gør = async (n, i = 0) => {
    const q = rolig ? null : (await S('steder')).find((x) => x.gør === n && x.i === i);
    if (q) { const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; }); await page.touchscreen.tap(l[0] + q.x, l[1] + q.y); }
    else await page.tap(`#opdBog .cg-knap[data-goer="${n}"][data-i="${i}"]`);
    await spol();
    return T();
  };
  const krav = (navn, ok, t) => { if (!ok) fejlG.push(`${navn}: ${JSON.stringify(t).slice(0, 260)}`); };
  let t = await gør('del');
  krav('deling', t.fase === 'gaffel' && !t.målt.some(Boolean), t);
  t = await gør('mål', 0); krav('svagere', t.plet < -0.5 && /Svagere/.test(t.linje), t);
  t = await gør('mål', 1); krav('stærkere', t.plet > 0.5 && /Hvilket/.test(t.linje), t);
  t = await gør('følg', 0); krav('det svage glas', t.fase === 'blind' && t.plet < -0.8 && /Gå tilbage/.test(t.linje), t);
  t = await gør('tilbage'); krav('tilbage', t.fase === 'gaffel' && t.målt.every(Boolean), t);
  t = await gør('følg', 1); krav('trin 2', t.trin === 1 && t.hylde.join() === 'uran' && /ikke uranet, der er stærkest/.test(t.linje), t);
  for (const nr of [2, 3]) { await gør('del'); if (nr === 2) { const k = await page.evaluate(() => [...document.querySelectorAll('#opdBog .cg-knap')].map((b) => b.dataset.i).join()), s = await S('steder'); krav('det stærke til venstre i trin 2', k === '1,0' && s.find((q) => q.i === 1).x < s.find((q) => q.i === 0).x, { k, s }); } await gør('mål', 1); await gør('mål', 0); t = await gør('følg', 1); if (nr === 2) krav('trin 3', t.trin === 2, t); }
  krav('polonium', t.fase === 'fund' && t.søjle === 400, t);
  await gør('navngiv'); t = await gør('hylden'); krav('intet glas lyser, før man har målt', t.vink === 0 && !t.harSkær, t);
  t = await gør('find', 1); await S('spol', 1.2); t = await T(); krav('det blå glas, og så lyser det gule', t.fase === 'hylde' && Math.abs(t.plet) < 0.15 && t.vink === 1, t);
  t = await gør('find', 0); krav('det gule glas', t.fase === 'fundet' && t.plet > 0.5, t);
  t = await gør('tag'); krav('60 og skiltet om, at strålingen er tegnet', t.søjle === 60 && t.harSkær, t);
  await gør('rens'); t = await gør('rens'); krav('ingen tal imellem', t.søjle === 60, t);
  t = await gør('rens'); krav('900', t.fase === 'rest' && t.søjle === 900, t);
  t = await gør('lys'); krav('fotografiet', t.fase === 'foto', t);
  const lær = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
  if (rolig) t = await gør('læg');
  else { // fingeren: først skævt, så næsten på plads
    const cdp = await ctx.newCDPSession(page), træk = async (dx) => {
      const f = await S('foto'), b = (await T()).b2, x = lær[0] + f.m + f.br * 0.5, y = lær[1] + f.nu + f.sh / 2, til = [x + dx * f.br - b.x * f.br, y - (f.nu - f.y2) + 6];
      const p = (type, u) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + (til[0] - x) * u, y: y + (til[1] - y) * u }] });
      await p('touchStart', 0);
      for (let i = 1; i <= 5; i++) await p('touchMove', i / 5);
      await p('touchEnd');
      await spol();
      return T();
    };
    t = await træk(0.12); krav('skævt', t.fase === 'foto' && t.b2.y === 0 && /mødes ikke/.test(t.linje), t);
    t = await træk(0.03);
  }
  krav('barium på plads', t.fase === 'lagt' && t.b2.x === 0, t);
  if (rolig) t = await gør('streg');
  else {
    const f = await S('foto'), tryk = async (x) => { await page.touchscreen.tap(lær[0] + x, lær[1] + f.y1 + f.sh * 0.6); await spol(); return T(); };
    t = await tryk(f.barium[5]); krav('en streg med en makker', t.fase === 'lagt' && /går igen i barium/.test(t.linje), t);
    t = await tryk(f.radium);
  }
  await toBilleder(page);
  const slut = await page.evaluate(() => ({ løst: JSON.parse(localStorage.getItem('atomlabOpdagelserGaader') ?? '{}').curie > 0, link: document.querySelector('#opdBog .cg-link')?.dataset.gaa, videre: /^Men kunne nogen se det\?/.test(document.querySelector('#opdBog .tg-videre')?.textContent ?? ''), hylden: Boolean(document.querySelector('#opdBog .bog-næste')?.offsetParent) }));
  krav('radium', t.fase === 'radium' && t.løst && slut.løst && slut.link === 'lys' && slut.videre && !slut.hylden, { ...t, ...slut });
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  // Vejen videre (C5) åbner skuret
  await page.tap('#opdBog .tg-videre');
  krav('vejen til skuret', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'skuret' && atomlabTest.opdagelser.scene?.()?.visSkuret), slut);
  tjek(`Curies gåde ${rolig ? 'med knapperne og "reducer bevægelse"' : 'med fingeren på tegningen'} på ${width}×${height}: det svage glas giver et vink og en vej tilbage, 400, 60 og 900 kommer, det gule glas stråler for meget (og lyser først, når man har målt), og stregen uden makker er radium. Alle knapper kan ses hele vejen`,
    !fejlG.length && !ude.length, JSON.stringify({ fejlG, ude: [...new Set(ude)] }));
  await ctx.close();
}
// Curies skur (C5): på telefonen med fingeren (ét glas, så tre, så alle, og hånden dækker for et glas), på langs med "reducer bevægelse"
// (alle glas toner frem på samme tid) og på 1280×800 og 1280×700, hvor del 4 lå under kanten (fundet 24. december 2026)
for (const [width, height, rolig, touch] of [[375, 667, false, true], [844, 390, true, true], [1280, 800, true, false], [1280, 700, true, false]]) {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 3; i++) atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSkuret, null, 15000);
  await ståStille(page);
  await page.click('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]), T = () => S('tilstand');
  const fejlS = [], ude = [], krav = (navn, ok, t) => { if (!ok) fejlS.push(`${navn}: ${JSON.stringify(t).slice(0, 300)}`); };
  const plads = async (hvor) => { // alt, man skal læse eller trykke på, kan ses uden at rulle
    await ståStille(page);
    ude.push(...await page.evaluate((hvor) => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = [document.querySelector('#opdBog .bog-scene'), document.querySelector('#opdBog .tg-side')], s = f[0].getBoundingClientRect();
      return [...f.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${hvor}: ${e.className} ruller`), ...[...document.querySelectorAll('#opdBog .cs :is(button, .tg-linje, .cs-nu, .cs-efter)')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.bottom > Math.min(r.bottom, s.bottom) + 0.5 || x.right > r.right + 0.5 || x.left < 0 || (e.tagName === 'BUTTON' && x.height < 43.5) || e.scrollWidth > e.clientWidth + 1); }).map((e) => `${hvor}: ${e.textContent.slice(0, 20)}`)]; }, hvor));
  };
  const gør = async (n, i = 0, sek = 6) => { await page.click(`#opdBog .cs [data-goer="${n}"][data-i="${i}"]`); await S('spol', sek); return T(); };
  await plads('start');
  let t = await gør('tip'); krav('læsset', t.fase === 'glas' && /nogle tiendedele gram/.test(t.linje), t); await plads('glas');
  await gør('begynd');
  for (let i = 0; i < 4; i++) t = await gør('krystal');
  krav('nummer 88', t.fase === 'plads' && t.omgang === 4 && /sin egen plads/.test(t.linje), t); await plads('plads');
  await gør('aften', 0, 2);
  const lyst = await S('farve', 0.5, 0.5);
  // Lampen slukkes. Trykket og spolingen sker i samme kald, så tiden er den samme på en langsom maskine
  const mørket = await page.evaluate((rolig) => { const s = atomlabTest.opdagelser.scene(), ud = []; document.querySelector('#opdBog .cs [data-goer="sluk"]').click(); for (const sek of rolig ? [1, 4] : [1.5, 3.4, 2, 8]) { s.spol(sek); const t = s.tilstand(); ud.push({ tændt: t.lys.filter((x) => x > 0.1).length, alle: t.lys.length, linje: t.linje, farve: s.farve(0.5, 0.5) }); } return ud; }, rolig);
  const alle = mørket.at(-1);
  krav('mørket', Math.min(...lyst) > 90 && Math.max(...mørket[0].farve) < Math.min(...lyst) / (rolig ? 2 : 4) && mørket[0].tændt === 0 && /Vent lidt/.test(mørket[0].linje), { lyst, mørket });
  if (!rolig) krav('ét glas, så tre', mørket[1].tændt === 1 && /første glas/.test(mørket[1].linje) && mørket[2].tændt === 3, mørket);
  krav('alle glas', alle.tændt === alle.alle && alle.alle >= 16 && /lyser af sig selv/.test(alle.linje), alle);
  await plads('mørke');
  krav('bogen er mørk, og knapperne kan læses', await page.evaluate(() => { const lys = (e) => e && Math.max(...getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number)); return document.querySelector('#opdBog .cs-nat') && [...document.querySelectorAll('#opdBog .cs .tg-linje, #opdBog .cg-knap, #opdBog .bog-næste-knap')].every((e) => !e.offsetParent || lys(e) > 150); }), {});
  // Hånden dækker for det første glas, og lyset er blåligt
  const g = (await S('glas')).find((x, i) => i === 0), uden = await S('farve', g.x - 0.01, g.y);
  if (touch) { // en finger på tegningen. Skyggen står over fingeren, så den kan ses
    const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), cdp = await ctx.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: l[0] + l[2] * 0.4, y: l[1] + l[3] * 0.8 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: l[0] + l[2] * 0.5, y: l[1] + l[3] * 0.85 }] });
    krav('fingeren er en hånd', (await T()).hånd, await T());
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const med = await page.evaluate(([x, y]) => { const s = atomlabTest.opdagelser.scene(); s.hånd(x, y - 0.1); return s.farve(x - 0.01, y); }, [g.x, g.y]);
  krav('hånden dækker', uden[2] > 120 && uden[2] >= uden[0] && med[2] < 40, { uden, med });
  t = await gør('tænd', 0, 2); krav('lampen er tændt', t.fase === 'fare' && !t.lys.length && /kan man ikke mærke/.test(t.linje), t); await plads('fare');
  const skjult = await page.evaluate(() => [...document.querySelectorAll('#opdBog .cs-nu')].map((e) => e.getAttribute('aria-hidden')).join());
  for (const i of [1, 0, 2]) { t = await gør('se', i, 0.1); krav(`par ${i}`, await page.evaluate((i) => document.getElementById(`csNu${i}`).getAttribute('aria-hidden') === 'false', i), t); }
  krav('slutningen og vejen videre (C6)', skjult === 'true,true,true' && t.fase === 'slut' && /^De var ikke dumme/.test(t.efter) && await page.evaluate(() => /^Så kom krigen/.test(document.querySelector('#opdBog .tg-videre')?.textContent)), { skjult, ...t }); await plads('slut');
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  t = await gør('sluk', 0, 13); krav('lampen kan slukkes igen', t.fase === 'mørke' && t.lys.every((x) => x > 0.1), t);
  t = await gør('tænd', 0, 2); krav('og tændes uden at begynde forfra', t.fase === 'slut' && t.set.every(Boolean), t);
  await page.click('#opdBog .tg-videre'); krav('vejen til "Find splinten"', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'splinten' && atomlabTest.opdagelser.scene?.()?.visSpillet), t);
  tjek(`Curies skur på ${width}×${height}${rolig ? ' med "reducer bevægelse"' : ''}: læsset og tallet, bogen bliver mørk, ${rolig ? 'alle glas toner frem' : 'først ét glas, så tre og så alle lyser'} blåligt, hånden dækker for et glas, og de tre par og slutlinjen kommer. Alt kan ses uden at rulle`,
    !fejlS.length && !ude.length, JSON.stringify({ fejlS, ude: [...new Set(ude)] }));
  await ctx.close();
}
// Curies splint (C6): med fingeren på 375×667 (røret slippes for tidligt, snoren lægges på den forkerte skygge, og krydset sættes forkert,
// og hver gang kommer et vink) og med tastaturet på 844×390 med "reducer bevægelse". Fotoet hentes først på siden
await Promise.all([[375, 667, false], [844, 390, true]].map(async ([width, height, rolig]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: rolig ? 'reduce' : 'no-preference' }, '#opdagelser');
  const hentet = [];
  page.on('request', (r) => { if (r.url().includes('curie-vogn')) hentet.push(r.url()); });
  await vent(page, () => atomlabTest.opdagelser?.åbn, null, 20000);
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); for (let i = 0; i < 3; i++) atomlabTest.opdagelser.bladr(1); });
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSkuret, null, 15000);
  await ståStille(page);
  const før = hentet.length;
  await page.evaluate(() => atomlabTest.opdagelser.bladr(1));
  await vent(page, () => atomlabTest.opdagelser.scene?.()?.visSpillet && document.querySelector('#opdBog .ct-foto img')?.naturalWidth === 900, null, 15000);
  const S = (f, ...a) => page.evaluate(([f, a]) => atomlabTest.opdagelser.scene()[f](...a), [f, a]), T = () => S('tilstand');
  const fejlS = [], ude = [], krav = (navn, ok, t) => { if (!ok) fejlS.push(`${navn}: ${JSON.stringify(t).slice(0, 300)}`); };
  const plads = async (hvor) => { // alt, man skal læse eller trykke på, kan ses uden at rulle
    await ståStille(page);
    ude.push(...await page.evaluate((hvor) => { const r = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect(), f = [document.querySelector('#opdBog .bog-scene'), document.querySelector('#opdBog .tg-side')].filter((e) => e?.offsetParent);
      return [...f.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${hvor}: ${e.className} ruller`), ...[...document.querySelectorAll('#opdBog .bog-scene :is(button, summary, .tg-linje, .ct-note, .ct-boks p, figcaption)')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.left < 0 || (/BUTTON|SUMMARY/.test(e.tagName) && x.height < 43.5) || e.scrollWidth > e.clientWidth + 1); }).map((e) => `${hvor}: ${e.textContent.slice(0, 20)}`)]; }, hvor));
  };
  krav('fotoet hentes først her', før === 0 && hentet.length === 1, { før, hentet }); await plads('forord');
  await page.tap('#opdBog .ag-forord-knap');
  await vent(page, () => atomlabTest.opdagelser.scene().tilstand().W > 0);
  const cdp = await ctx.newCDPSession(page);
  const spol = async () => { for (let i = 0; i < 8; i++) { await S('spol', 1); if (!(await T()).an) break; } await S('spol', 2); return T(); };
  const træk = async (fra, til) => {
    await ståStille(page);
    const l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
    const p = (type, u) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: l[0] + fra[0] + (til[0] - fra[0]) * u, y: l[1] + fra[1] + (til[1] - fra[1]) * u }] });
    await p('touchStart', 0);
    for (let i = 1; i <= 5; i++) await p('touchMove', i / 5);
    await p('touchEnd');
    return spol();
  };
  const tast = async (n, i = 0) => { await page.focus(`#opdBog .cg-knap[data-goer="${n}"][data-i="${i}"]`); await page.keyboard.press('Enter'); return spol(); };
  let t = await T(); krav('begyndelsen', t.fase === 'klar' && t.eks.join() === '0,0', t); await plads('klar');
  t = await tast('tag'); krav('ét billede siger ikke hvor dybt', t.fase === 'et' && t.eks.join() === '1,0' && /hvor dybt/.test(t.linje), t); await plads('et');
  for (let nr = 0; nr < 3; nr++) {
    if (rolig) t = await tast('flyt');
    else {
      let p = await S('steder');
      if (!nr) { t = await træk(p.rør, [(p.rør[0] + p.sted2[0]) / 2, p.rør[1]]); krav('røret halvvejs', t.fase === 'et' && /helt hen til 2/.test(t.linje), t); p = await S('steder'); }
      t = await træk(p.rør, [p.sted2[0] - 3, p.sted2[1] + 8]);
    }
    krav(`to billeder ${nr}`, t.fase === 'snore' && t.eks.join() === '1,1' && Math.abs(t.kam - 1) < 0.05, t); await plads(`snore ${nr}`);
    for (const i of [1, 0]) {
      if (rolig) { t = await tast('snor', i); continue; }
      let p = await S('steder');
      if (!nr && i) { t = await træk(p.ender[1], [p.skygger[0][0] + 14, p.skygger[0][1]]); krav('den forkerte skygge', t.fase === 'snore' && !t.snore[1] && /det andet sted/.test(t.linje), t); p = await S('steder'); }
      t = await træk(p.ender[i], [p.skygger[i][0] + (i ? -5 : 5), p.skygger[i][1] - 4]);
    }
    krav(`begge snore ${nr}`, t.fase === 'kryds', t); await plads(`kryds ${nr}`);
    if (rolig) t = await tast('kryds');
    else {
      await ståStille(page);
      const p = await S('steder'), l = await page.evaluate(() => { const r = document.querySelector('#opdBog canvas').getBoundingClientRect(); return [r.left, r.top]; });
      if (!nr) { await page.touchscreen.tap(l[0] + p.kryds[0] + 80, l[1] + p.kryds[1]); t = await T(); krav('et forkert kryds', t.fase === 'kryds' && /begge snore/.test(t.linje), t); }
      await page.touchscreen.tap(l[0] + p.kryds[0] + 6, l[1] + p.kryds[1] - 6); t = await spol();
    }
    krav(`fundet ${nr}`, t.fase === 'fundet' && t.åben === 1 && t.linje.includes(`${[5, 2, 10][nr]} cm`), t); await plads(`fundet ${nr}`);
    t = await tast('næste');
    if (nr < 2) krav(`næste ${nr}`, t.fase === 'et' && t.vistNr === nr + 1 && t.eks.join() === '1,0' && t.rør === 0 && t.åben === 0, t);
  }
  const slut = await page.evaluate(() => ({ link: document.querySelector('#opdBog .ct [data-gaa]')?.dataset.gaa, bokse: [...document.querySelectorAll('#opdBog .ct-boks summary')].filter((e) => e.offsetParent).length }));
  krav('slutningen', t.slut && /18 vogne/.test(t.linje) && slut.link === 'opdagelser:tycho' && slut.bokse === 2, { ...t, ...slut }); await plads('slut');
  await page.tap('#opdBog .ct-boks:nth-of-type(2) summary'); await plads('boks 2');
  if (rolig) krav('tegningen står stille', await page.waitForFunction(() => !atomlabTest.opdagelser.scene().tilstand().kører, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), t);
  const sider = () => page.evaluate(() => performance.getEntriesByType('resource').filter((x) => /curie-s\d/.test(x.name)).length);
  krav('siderne er ikke hentet endnu', await sider() === 0, slut);
  await page.tap('#opdBog .ct [data-gaa]'); krav('Tychos bog', await vent(page, () => atomlabTest.opdagelser.vist()?.bog === 'tycho'), slut);
  // Vejen videre til siderne fra 1898 (C7): BnF's linje står ved hver side, og et tryk på siden viser fransken og oversættelsen
  await page.evaluate(async () => { await atomlabTest.opdagelser.åbn('curie'); while (atomlabTest.opdagelser.vist().opslag !== 'splinten' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'splinten' && atomlabTest.opdagelser.scene?.()?.visSpillet && !document.querySelector('#opdBog .bog-blad'));
  await page.evaluate(() => { const s = atomlabTest.opdagelser.scene(), g = (n, i) => { s.selv(n, i); s.spol(5); }; s.visSpillet(); g('tag'); for (let k = 0; k < 3; k++) { g('flyt'); g('snor', 0); g('snor', 1); g('kryds'); g('næste'); } });
  krav('vejen videre', await vent(page, () => document.querySelector('#opdBog .ct .tg-videre')?.textContent.startsWith('Læs siderne fra 1898')), slut); await plads('slut med vejen videre');
  await page.tap('#opdBog .ct .tg-videre');
  krav('siderne er åbnet', await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'bogen' && atomlabTest.opdagelser.scene?.()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000), slut);
  const lys = []; let kilde = 0;
  for (let k = 0; k < 4; k++) {
    await page.tap(`#opdBog .bs-fane >> nth=${k}`);
    await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
    lys.push(await page.evaluate(() => document.querySelectorAll('#opdBog .bs-glød').length));
    kilde += await page.evaluate(() => { const e = document.querySelector('#opdBog .bs-kilde'); return Number(e?.offsetHeight > 0 && e.textContent === 'Source gallica.bnf.fr / Bibliothèque nationale de France'); });
  }
  // Et tryk midt på en linje vælger den, også når nabolinjens trykfelt ligger over (tabellen på side 1101)
  const trykSted = async (nr, id) => {
    await page.tap(`#opdBog .bs-fane >> nth=${nr}`); await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
    const p = await page.evaluate((id) => { const e = document.querySelector(`#opdBog .bs-glød[data-sted="${id}"]`); e.scrollIntoView({ block: 'center' }); const f = e.getBoundingClientRect(); return [f.left + f.width / 2, f.top + f.height / 2]; }, id);
    await page.touchscreen.tap(...p);
    return vent(page, (id) => atomlabTest.opdagelser.scene().sted() === id, id, 4000);
  };
  krav('et tryk på uran i tabellen', await trykSted(0, 'uran'), await page.evaluate(() => atomlabTest.opdagelser.scene().sted()));
  krav('et tryk på radium', await trykSted(3, 'radium'), await page.evaluate(() => atomlabTest.opdagelser.scene().sted()));
  const radium = await page.evaluate(() => ({ f: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent, sprog: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.lang, d: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent }));
  krav('de fire sider', lys.join() === '3,8,5,6' && kilde === 4 && radium.sprog === 'fr' && /le nom de radium/.test(radium.f) && /navnet radium/.test(radium.d), { lys, kilde, radium });
  tjek(`Curies splint ${rolig ? 'med tastaturet og "reducer bevægelse"' : 'med fingeren'} på ${width}×${height}: fotoet hentes først her, ét billede siger ikke hvor dybt, og efter to billeder krydser snorene ved 5, 2 og 10 cm. Alt kan ses uden at rulle, linket går til Tychos bog, og vejen videre til de fire sider fra 1898, som først hentes dér, med BnF's linje ved hver`,
    !fejlS.length && !ude.length, JSON.stringify({ fejlS, ude: [...new Set(ude)] }));
  await ctx.close();
}));

// "Om Curie" (C8): fra den sidste side til "Om Curie", radium stilles frem i Værkstedet uden at turen starter eller radium bliver opdaget
// (?forloebstart), og henfaldet, "Er det farligt?", Det periodiske system og Lys og farver fører tilbage til bogen
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser', '&forloebstart');
  const O = (f, a) => page.evaluate(f, a);
  const iBogen = (opslag) => vent(page, (o) => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'curie' && (!o || atomlabTest.opdagelser.vist().opslag === o), opslag, 20000);
  const gå = (gaa) => O((g) => { const b = document.createElement('button'); b.dataset.gaa = g; document.body.append(b); b.click(); b.remove(); }, gaa);
  await vent(page, () => window.atomlabTest?.opdagelser?.åbn, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('curie'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { while (atomlabTest.opdagelser.vist().opslag !== 'bogen' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.visSide);
  await O(() => atomlabTest.opdagelser.scene().visSide(3));
  await vent(page, () => atomlabTest.opdagelser.scene().hentet(), null, 15000);
  await ståStille(page);
  const sidst = await O(() => document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidst')?.textContent);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bs-sidste-side .bog-næste-knap');
  const om = Boolean(await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad') && document.querySelector('#opdBog .bo-knap[data-gaa="vaerksted:88:vis"]')));
  await page.click('#opdBog .bo-hvorfor .hvorfor >> nth=0');
  const svar = await vent(page, () => /Gustave Bémont/.test(document.querySelector('.hvorfor-kort')?.textContent ?? ''));
  await page.keyboard.press('Escape');
  tjek('Curies bog slutter med "Men hvad gjorde Marie selv?" og "Om Curie", og det første spørgsmål svarer på det', sidst === 'Men hvad gjorde Marie selv?' && om && svar, JSON.stringify({ sidst, om, svar }));
  await page.click('#opdBog .bo-knap');
  const radium = await vent(page, () => location.hash === '#vaerksted' && /Radium/.test(document.getElementById('vaerksted').textContent) && document.querySelector('#statusLinje .henfald-knap'), null, 30000);
  await page.waitForTimeout(1200); // (turen "Dit første atom" ville starte i det næste billede)
  const før = await O(() => ({ tur: [...document.querySelectorAll('.fl-tekst')].some((e) => e.offsetParent), opdaget: JSON.parse(localStorage.getItem('atomlabFremgang') ?? '{}').opdaget ?? [] }));
  await page.keyboard.press('h');
  const henfald = await vent(page, () => /Radium-226 → Radon-222/.test(document.getElementById('sidsteHenfald').textContent) && document.querySelector('#sidsteHenfald [data-gaa="opdagelser:curie"]'), null, 30000);
  await page.click('#sidsteHenfald [data-gaa="opdagelser:curie"]');
  const fraRadium = await iBogen();
  tjek('"Se en radiumkerne henfalde" stiller radium frem uden turen og uden at det tæller som opdaget, tasten H giver radon, og derfra kommer man tilbage til Curies bog',
    radium && !før.tur && !før.opdaget.includes(88) && henfald && fraRadium, JSON.stringify({ radium, før, henfald, fraRadium }));
  const fra = {};
  await gå('system:88');
  await vent(page, () => location.hash === '#system' && document.querySelector('#sysTal [data-gaa="opdagelser:curie"]'), null, 30000);
  await O(() => document.querySelector('#sysTal [data-gaa="opdagelser:curie"]').click());
  fra.system = await iBogen();
  await gå('lys');
  await vent(page, () => location.hash === '#lys' && document.querySelector('#lys:not(.skjult)'), null, 30000);
  await gå('opdagelser:curie:gaaden');
  fra.lys = await iBogen('gaaden');
  await gå('opdagelser:einstein:energien');
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'energien', null, 15000);
  await O(() => document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) [data-gaa="opdagelser:curie"]').click());
  fra.einstein = await iBogen();
  await gå('opdagelser:curie:skuret');
  fra.skuret = await iBogen('skuret');
  tjek('radium i Det periodiske system, Lys og farver (gåden), Einsteins energi og "Er det farligt?" (skuret) fører til Curies bog', Object.values(fra).every(Boolean) && Object.keys(fra).length === 4, JSON.stringify(fra));
  await ctx.close();
}
// "Om Curie" på telefonen: intet går ud til siden, knapperne er mindst 44 px, og siden kan rulles til "Tilbage til hylden"
await Promise.all([[844, 390], [667, 375], [375, 667]].map(async ([width, height]) => {
  const { page, ctx } = await nySide({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('curie'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { while (atomlabTest.opdagelser.vist().opslag !== 'om' && atomlabTest.opdagelser.bladr(1)); });
  await vent(page, () => document.querySelector('#opdBog .bo-knap'));
  await ståStille(page);
  const m = await page.evaluate(() => {
    const knapper = [...document.querySelectorAll('#opdBog .bog-om-opslag :is(.bo-knap, .hvorfor)')].map((e) => e.getBoundingClientRect());
    const tilbage = [...document.querySelectorAll('#opdBog > .bog-ramme:not(.bog-blad) button')].find((e) => /Tilbage til hylden/.test(e.textContent));
    tilbage?.scrollIntoView({ block: 'end' });
    const r = tilbage?.getBoundingClientRect();
    return { høj: Math.min(...knapper.map((k) => Math.round(k.height * 10) / 10)), side: knapper.every((k) => k.left >= 0 && k.right <= innerWidth + 0.5), bred: document.documentElement.scrollWidth > innerWidth + 1, tilbage: r ? r.bottom <= innerHeight + 0.5 && r.top >= 0 : false };
  });
  tjek(`"Om Curie" på ${width}×${height}: knapperne er mindst 44 px og inden for skærmen, og man kan rulle til "Tilbage til hylden"`, m.høj >= 43.9 && m.side && !m.bred && m.tilbage, JSON.stringify(m));
  await ctx.close();
}));

// Einsteins tur (E2, test 5): starter efter "Begynd" med "Bern, 1905". Lygterne tænder, når de står ud for hinanden, og
// glimtene når målet samtidig. Fartknapperne kommer først bagefter. Rundturen ved 87 % giver 9,9 af 20 sekunder, timen
// giver 0,000 000 004 g, og GPS-uret er bagud ved rumstationen og 38 foran ved GPS-højden. "Det så du" har kun de veje, der
// findes, og laboratoriet har fire kapitler med "Uret flyver en tur" som standard
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const fase = (f) => vent(page, (f) => atomlabTest.opdagelser.forløb.fase() === f, f, 15000);
  const T = () => O(() => atomlabTest.opdagelser.scene().tilstand());
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const begynd = await O(() => !!document.querySelector('#opdBog .bog-begynd'));
  await page.click('#opdBog .bog-begynd');
  const startet = await vent(page, () => atomlabTest.opdagelser.forløb.kører() === 'lige-hurtigt' && atomlabTest.opdagelser.scene()?.tilstand().trin === 'toget');
  const kapitel = await O(() => document.querySelector('#opdBog .bog-kapitel')?.textContent);
  // Trin 1: ingen gæt, "Tænd begge", og farterne først bagefter
  const før = { ...(await T()), knapper: await O(() => [...document.querySelectorAll('.forløb-linje .fl-handling')].map((x) => x.textContent)), gæt: await O(() => document.querySelectorAll('.forløb-linje .fl-gæt').length) };
  await page.click('.forløb-linje .fl-handling >> text=Tænd begge');
  const trin1 = (await fase('så')) && (await T()).mål;
  const efter = await T();
  await page.click('.forløb-linje .fl-næste');
  // Trin 2: tre gæt, "Mindre tid" er rigtigt, 87 % giver 9,9 af 20 sekunder
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'rundtur');
  const gæt2 = await O(() => [...document.querySelectorAll('.forløb-linje .fl-gæt')].map((x) => x.textContent));
  await page.click('.forløb-linje .fl-gæt >> text=Mindre tid');
  await O(() => atomlabTest.opdagelser.scene().urFart(0.87));
  await page.click('.forløb-linje .fl-handling >> text=Send af sted');
  const rejser = (await T()).rejser;
  const trin2 = (await fase('så')) && rejser;
  const rund = { ...(await T()), svar: await O(() => document.querySelector('.forløb-linje .fl-svar')?.textContent), så: await O(() => document.querySelector('.forløb-linje .fl-så')?.textContent) };
  await page.click('.forløb-linje .fl-næste');
  // Trin 3: en time giver 4 milliardtedele gram
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'vaegten');
  await page.click('.forløb-linje .fl-gæt >> nth=1');
  await page.click('.forløb-linje .fl-handling >> text=Spol en time');
  const trin3 = await fase('så');
  const vægt = await T();
  await page.click('.forløb-linje .fl-næste');
  // Trin 4: bagud ved rumstationen, et vink halvvejs, og 38 foran ved GPS-højden. "Uden rettelse" kommer først øverst
  await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'gps');
  const lav = await T();
  await O(() => atomlabTest.opdagelser.scene().højde(5000));
  await O(() => document.querySelector('#opdBog .es-hoejde input').dispatchEvent(new Event('change')));
  await page.waitForTimeout(700);
  const midt = { ...(await T()), fase: await O(() => atomlabTest.opdagelser.forløb.fase()), vink: await O(() => document.querySelector('.forløb-linje .fl-vink')?.textContent ?? ''), uden: await O(() => !document.querySelector('#opdBog .es-uden')?.hidden) };
  await O(() => atomlabTest.opdagelser.scene().højde(20200));
  const trin4 = await fase('så');
  const høj = await T();
  await page.click('#opdBog .es-uden');
  const uden = (await T()).uden;
  await page.click('.forløb-linje .fl-næste');
  await fase('slut');
  const slut = await læsSlutBog(page);
  tjek('Einsteins tur starter efter "Begynd" med "Bern, 1905: Toget og lyset", "Tænd begge" uden gæt, og glimtene når målet samtidig, før farterne kommer frem',
    begynd && startet && kapitel === 'Bern, 1905: Toget og lyset' && før.knapper.join() === 'Tænd begge' && !før.gæt && !før.valg.length && trin1 && efter.valg.join('|') === '100 km/t|Halvdelen af lysets fart',
    JSON.stringify({ kapitel, før, efter }));
  tjek('Einsteins tur: uret, der fløj med 87 %, viser 9,9 af 20 sekunder, "Mindre tid" er rigtigt, og Så nævner relativitetsteorien',
    trin2 && gæt2.join('|') === 'Det samme|Mere tid|Mindre tid' && Math.abs(rund.hjemme - 20) < 0.01 && Math.abs(rund.fløjet - 9.86) < 0.02 && rund.svar === 'Rigtigt gættet!' && /relativitetsteori/.test(rund.så),
    JSON.stringify(rund));
  tjek('Einsteins tur: en time med lampen gør batteriet og lampen 0,000 000 004 g lettere, og GPS-uret er bagud ved rumstationen, et vink halvvejs, og 38 foran ved GPS-højden (+45 − 7)',
    trin3 && Math.abs(vægt.lettere - 4.0e-9) < 1e-10 && /0,000 000 004 g/.test(vægt.tekst) && lav.gps.iAlt < 0 && /bagud/.test(lav.tekst)
    && midt.fase !== 'så' && /helt op/.test(midt.vink) && !midt.uden && trin4 && høj.gps.iAlt === 38 && /38 milliontedele sekund foran/.test(høj.tekst) && uden,
    JSON.stringify({ vægt: vægt.lettere, lav: lav.gps, midt: { fase: midt.fase, vink: midt.vink, uden: midt.uden }, høj: høj.gps, uden }));
  tjek('Einsteins tur: "Det så du" har kernesætningen med GPS, "Men hvordan skrev han det?" og ligningerne som den første vej (E3), Rejsen i tid og turen igen',
    /GPS/.test(slut.tekst) && /hvordan skrev han det/.test(slut.lille) && slut.veje.join('|') === 'Bladr videre: Side 3, 1905: Tiden ›|Send et ur på rejse ›|Tag turen igen ›' && /Bogen har 4 sider mere\./.test(slut.lille), JSON.stringify(slut));
  // "Tag turen igen" starter forfra, og "Udforsk selv" giver laboratoriet med de fire kapitler
  await page.click('#opdagelser .tur-slut .fl-vej >> text=Tag turen igen');
  const igen = await vent(page, () => atomlabTest.opdagelser.forløb.trin() === 'toget');
  await page.click('.forløb-linje .fl-spring');
  await vent(page, () => !atomlabTest.opdagelser.forløb.kører());
  const lab = await O(() => ({ kapitler: [...document.querySelectorAll('#opdBog .hs-kapitler .hs-kapitel')].map((k) => k.textContent), t: atomlabTest.opdagelser.scene().tilstand(), låst: atomlabTest.opdagelser.låst(), send: !!document.querySelector('#opdBog .es-send') }));
  await page.click('#opdBog .hs-kapitler .hs-kapitel >> text=Toget og lyset');
  const labTog = await O(() => ({ t: atomlabTest.opdagelser.scene().tilstand(), tænd: !!document.querySelector('#opdBog .es-taend') }));
  tjek('Einsteins tur: "Tag turen igen" starter forfra, og laboratoriet har fire kapitler med "Uret flyver en tur" som standard (med "Send af sted") og "Toget og lyset" med farterne og "Tænd begge"',
    igen && lab.kapitler.join('|') === 'Toget og lyset|Uret flyver en tur|Batteriet på vægten|Uret højt oppe' && lab.t.lab === 'rundtur' && lab.send && !lab.låst
    && labTog.t.lab === 'toget' && labTog.tænd && labTog.t.valg.length === 2, JSON.stringify({ lab, labTog }));
  await ctx.close();
}

// Telefon på højkant og på langs i Einsteins tur: lærredet, knapperne, skyderen og tallene er inden for skærmen
for (const [navn, opsætning] of [
  ['telefon', { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['telefon på langs', { viewport: { width: 812, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
]) {
  const { page, ctx } = await nySide(opsætning, '&forloebstart#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, påHylden, null, 15000);
  // Einsteins tur (E2): i alle fire trin har lærredet plads, og knapperne, skyderen og tallene er inden for skærmen
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.click('#opdBog .bog-begynd');
  const målE = [];
  for (const trin of ['toget', 'rundtur', 'vaegten', 'gps']) {
    await vent(page, (t) => atomlabTest.opdagelser.forløb.trin() === t, trin);
    if (trin === 'rundtur' || trin === 'vaegten') await page.click('.forløb-linje .fl-gæt >> nth=0');
    await O(() => atomlabTest.opdagelser.forløb.visMigNu());
    await vent(page, () => atomlabTest.opdagelser.forløb.fase() === 'så', null, 15000);
    await page.waitForTimeout(300);
    målE.push(await O(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5 && x.top >= -0.5 && x.bottom <= innerHeight + 0.5;
      const c = document.querySelector('#opdBog canvas').getBoundingClientRect();
      const ting = [...document.querySelectorAll('#opdBog .hs-under button, #opdBog .hs-under input, #opdBog .es-maal, .forløb-linje button')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
      const kap = document.querySelector('#opdBog .bog-kapitel'), hylde = document.querySelector('#opdagelser .topbjælke .sti-op').getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(kap);
      const tk = r.getBoundingClientRect();
      const dækker = tk.left < hylde.right && tk.right > hylde.left && tk.top < hylde.bottom && tk.bottom > hylde.top;
      return { trin: atomlabTest.opdagelser.forløb.trin(), lærred: Math.round(Math.min(c.width, c.height)), inde: inde(c) && ting.every(inde), bred: document.documentElement.scrollWidth > innerWidth + 1, dækker };
    }));
    if (trin !== 'gps') await page.click('.forløb-linje .fl-næste');
  }
  tjek(`${navn}: i Einsteins tur har lærredet plads (mindst 140 px) i alle fire trin, knapperne, skyderen og tallene er inden for skærmen, og vejen op ("Opdagelserne" i stien) er fremme og dækker ikke kapitlets titel`,
    målE.length === 4 && målE.every((m) => m.lærred >= 140 && m.inde && !m.bred && !m.dækker), JSON.stringify(målE));
  // En lille telefon på langs: skyderen står under tegningen i trin 4 (ved siden af blev lærredet 22 px bredt, 25. december 2026)
  const størrelse = page.viewportSize();
  if (størrelse.width > størrelse.height && størrelse.height < 500) {
    await page.setViewportSize({ width: 667, height: 375 });
    const bredt = await vent(page, () => document.querySelector('#opdBog canvas').getBoundingClientRect().width >= 200, null, 5000);
    tjek(`${navn}: tegningen med GPS-uret er mindst 200 px bred på en lille telefon på langs (667×375)`, bredt, String(await O(() => document.querySelector('#opdBog canvas').getBoundingClientRect().width)));
    await page.setViewportSize(størrelse);
  }
}

// Einsteins ligning om tiden (E3, test 7): Skanningen af s. 904 hentes først dér, et glødende sted viser tysk og dansk, kontakten "Sat tekst" viser de samme linjer
// med de samme steder og huskes, når bogen åbnes igen, "Led for led" går gennem de otte led til uret fra turen (9,9), et tryk
// på V i ligningen vælger lysets fart, og "Regn selv" ryster ved et forkert svar og giver 4,3 sekunder ved det rigtige
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const sider = [];
  page.on('request', (r) => { const m = r.url().match(/einstein-(s\d+)\.webp/); if (m) sider.push(m[1]); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  const førSiden = sider.length;
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  const hentet = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tiden' && atomlabTest.opdagelser.scene()?.hentet?.(), null, 15000);
  const glød = await O(() => [...document.querySelectorAll('#opdBog .bs-glød')].map((g) => g.dataset.sted));
  await page.click('#opdBog .bs-glød[data-sted="rundturen"] >> nth=1');
  const forklaring = await O(() => ({
    sted: atomlabTest.opdagelser.scene().sted(),
    tysk: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent,
    dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent,
    lukket: [...document.querySelectorAll('#opdBog .bog-ligning-opslag details')].every((d) => !d.open),
    forord: document.querySelector('#opdBog .lg-forord-tekst')?.textContent,
  }));
  tjek('Einsteins ligning: s. 904 hentes først ved opslaget "1905: Tiden", og et glødende sted viser tysk og dansk med lagene lukkede',
    hentet && førSiden === 0 && sider[0] === 's904' && glød.filter((g, i, a) => a.indexOf(g) === i).join() === 'formlen,rundturen' && forklaring.sted === 'rundturen'
    && forklaring.tysk?.includes('zurückkommt') && forklaring.dansk?.includes('bagud') && forklaring.lukket && /side 904/.test(forklaring.forord), JSON.stringify({ førSiden, sider, glød, forklaring }));
  // Kontakten: den sætte tekst har de samme linjer og steder, og valget huskes for bogen
  await page.click('#opdBog .lg-valg[data-visning="sat"]');
  const sat = await O(() => ({
    vist: getComputedStyle(document.querySelector('#opdBog .lg-sat')).display !== 'none' && getComputedStyle(document.querySelector('#opdBog .lg-skanning')).display === 'none',
    linjer: document.querySelectorAll('#opdBog .lg-sat .lg-linje').length,
    formler: document.querySelectorAll('#opdBog .lg-sat .lg-formel').length,
    steder: [...document.querySelectorAll('#opdBog .lg-sat-sted')].map((k) => k.dataset.sted),
    valgt: document.querySelector('#opdBog .lg-sat-sted[data-sted="rundturen"]')?.getAttribute('aria-pressed'),
    gemt: localStorage.getItem('atomlabBogSide'),
  }));
  await page.click('#opdBog .lg-sat-sted[data-sted="formlen"]');
  const satSted = await O(() => atomlabTest.opdagelser.scene().sted());
  await O(() => atomlabTest.opdagelser.hylden());
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  const igen = await O(() => atomlabTest.opdagelser.scene()?.visning());
  tjek('Einsteins ligning: "Sat tekst" viser s. 904 med 33 linjer, tre formler og de samme to steder (et tryk vælger stedet), og valget huskes, når bogen åbnes igen',
    sat.vist && sat.linjer === 33 && sat.formler === 3 && sat.steder.join() === 'formlen,rundturen' && sat.valgt === 'true' && satSted === 'formlen'
    && JSON.parse(sat.gemt ?? '{}').einstein === 'sat' && igen === 'sat', JSON.stringify({ sat, satSted, igen }));
  // Led for led, så regnestykket (8. december 2026): Ligningen bliver selv til regnestykket med 87 % (standard). Det kører af
  // sig selv, og "Næste trin ›" går ét trin frem. Trinene kommer i rækkefølge, og svaret passer med uret "Fløjet" (9,9 s)
  const led = [];
  for (let i = 0; i < 9; i++) { await page.click('#opdBog .lg-led-næste'); led.push(await O(() => atomlabTest.opdagelser.scene().led())); }
  const r0 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const kørteSelv = await vent(page, () => atomlabTest.opdagelser.scene().regnestykke()?.nr >= 1, null, 4000);
  const linjer = [];
  for (let i = 0; i < 6 && !(await O(() => atomlabTest.opdagelser.scene().regnestykke().nr === 5)); i++) {
    linjer.push(await O(() => atomlabTest.opdagelser.scene().regnestykke()));
    await page.click('#opdBog .lg-led-næste');
  }
  const r5 = await O(() => ({ ...atomlabTest.opdagelser.scene().regnestykke(), knap: document.querySelector('#opdBog .lg-led-næste').textContent, lyser: !!document.querySelector('#opdBog .lg-stor.lg-svaret .lg-f-svar'), farver: [document.querySelector('#opdBog .lg-stor .lg-f-t'), document.querySelector('#opdBog .lg-stor .lg-f-svar')].map((e) => e && getComputedStyle(e).color) }));
  const iRækkefølge = linjer.map((x) => x.nr).every((n, i, a) => i === 0 || n === a[i - 1] + 1);
  tjek('Einsteins ligning: "Led for led" går gennem t, τ, v, V, v/V, (v/V)², 1 − (v/V)² og √, og så bliver ligningen selv til regnestykket: det kører af sig selv, "Næste trin ›" går frem i rækkefølge, og svaret 9,9 s lyser op og passer med uret fra turen',
    led.join() === 't,tau,v,V,brok,kvadrat,enminus,rod,slut' && r0?.nr === 0 && r0.antal === 6 && r0.kører && kørteSelv && iRækkefølge
    && r5.nr === 5 && /9,9 s/.test(r5.linje) && /Fløjet/.test(r5.tekst) && r5.knap === 'Forfra ›' && r5.lyser && r5.farver[0] !== r5.farver[1], JSON.stringify({ led, r0, linjer, r5 }));
  // Frem og tilbage (jeres ønske 11. december 2026): "‹ Forrige trin" viser trinet før igen og stopper kørslen, piletasterne
  // går et trin frem eller tilbage uden at bladre, "‹ Forrige trin" er grå ved bogstaverne, og "↻ Se det igen" kører
  // regnestykket af sig selv fra bogstaverne igen. Knapperne er mindst 44 px høje
  const knapper = await O(() => ['.lg-trin-forrige', '.lg-led-næste', '.lg-trin-igen'].map((k) => { const e = document.querySelector(`#opdBog ${k}`); return e && !e.hidden ? Math.round(e.getBoundingClientRect().height) : 0; }));
  await page.click('#opdBog .lg-trin-forrige');
  const før4 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.keyboard.press('ArrowLeft');
  const pilV = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, side: atomlabTest.opdagelser.vist().opslag }));
  await page.keyboard.press('ArrowRight');
  const pilH = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, side: atomlabTest.opdagelser.vist().opslag }));
  for (let i = 0; i < 4; i++) await O(() => atomlabTest.opdagelser.scene().forrigeTrin());
  const ved0 = await O(() => ({ nr: atomlabTest.opdagelser.scene().regnestykke().nr, grå: document.querySelector('#opdBog .lg-trin-forrige').disabled }));
  await page.click('#opdBog .lg-trin-igen');
  const igenStart = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const igenKører = await vent(page, () => atomlabTest.opdagelser.scene().regnestykke()?.nr >= 1, null, 4000);
  // Kun til fejlbeskeden (set rød én gang 24. december 2026, ikke genskabt): nr 0 og kører = timeren var sen, nr 1 = testen så
  // det for sent, kører ikke = programmet stoppede
  const igenEfter = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  const ens4 = linjer.find((x) => x.nr === 4)?.linje;
  tjek('Einsteins ligning: "‹ Forrige trin" viser trin 4 igen og stopper kørslen, ← og → går et trin uden at bladre, "‹ Forrige trin" er grå ved bogstaverne, "↻ Se det igen" kører fra bogstaverne af sig selv, og knapperne er mindst 44 px',
    knapper.every((h) => h >= 44) && før4.nr === 4 && før4.linje === ens4 && !før4.kører && pilV.nr === 3 && pilV.side === 'tiden' && pilH.nr === 4 && pilH.side === 'tiden'
    && ved0.nr === 0 && ved0.grå && igenStart.nr === 0 && igenStart.kører && igenKører, JSON.stringify({ knapper, før4, ens4, pilV, pilH, ved0, igenStart, igenKører, igenEfter }));
  // En anden fart (50 %), trin for trin: 0,25, 0,75, 0,866 og 17,3 s
  await page.click('#opdBog .lg-fart[data-fart="0.5"]');
  const halv = [];
  for (let i = 0; i < 5; i++) { await O(() => atomlabTest.opdagelser.scene().næsteTrin()); halv.push(await O(() => atomlabTest.opdagelser.scene().regnestykke().linje)); }
  await ståStille(page);
  const storMål = await O(() => { const s = document.querySelector('#opdBog .lg-stor'); return [s.scrollWidth, s.clientWidth, document.querySelectorAll('#opdBog .lg-stor').length]; });
  const overKant = storMål[0] > storMål[1] + 1;
  // Forfra: tilbage til bogstaverne og Led for led, og et tryk på V lyser V op med "I dag skriver man c"
  await page.click('#opdBog .lg-led-næste');
  await ståStille(page);
  await page.click('#opdBog .lg-stor [data-led="V"]');
  const v = await O(() => ({ led: atomlabTest.opdagelser.scene().led(), regn: atomlabTest.opdagelser.scene().regnestykke(), lyser: [...document.querySelectorAll('#opdBog .lg-stor .lg-lyser')].map((e) => e.dataset.led), tekst: document.querySelector('#opdBog .lg-led')?.textContent }));
  tjek('Einsteins ligning: 50 % giver 0,5 i ligningen, så 0,25, 0,75, ca. 0,866 og 17,3 s, linjen går ikke ud over kassen, og "Forfra ›" giver bogstaverne igen, hvor et tryk på V lyser V op med "I dag skriver man c"',
    /0,5\)/.test(halv[0]) && /0,25/.test(halv[1]) && /0,75/.test(halv[2]) && /≈.*0,866/.test(halv[3]) && /≈ ?17,3 s/.test(halv[4]) && !overKant
    && v.led === 'V' && v.regn === null && v.lyser.join() === 'V' && /Lysets fart/.test(v.tekst) && /skriver man c/.test(v.tekst), JSON.stringify({ halv, overKant, storMål, v }));
  // Regn selv: tallene står inde i formlen og skifter, når man trykker
  await page.click('#opdBog .lg-regn > summary');
  const åbnetRegn = Date.now();
  await vent(page, () => /0,01/.test(atomlabTest.opdagelser.scene().regnFormel()), null, 6000);
  const bogstavTid = Date.now() - åbnetRegn;
  const f0 = await O(() => atomlabTest.opdagelser.scene().regnFormel());
  await page.click('#opdBog .lg-regn-knap');
  const f1 = await O(() => atomlabTest.opdagelser.scene().regnFormel());
  await page.click('#opdBog .lg-regn-knap');
  const f2 = await O(() => ({ formel: atomlabTest.opdagelser.scene().regnFormel(), under: document.querySelector('#opdBog .lg-regn-tekst')?.textContent }));
  // "‹ Forrige trin" i Regn selv: formlen fra trinet før står igen, og "Næste" fører frem til spørgsmålet igen
  await page.click('#opdBog .lg-regn-forrige');
  const fTilbage = await O(() => ({ formel: atomlabTest.opdagelser.scene().regnFormel(), trin: atomlabTest.opdagelser.scene().regn().trin }));
  await page.click('#opdBog .lg-regn-knap');
  tjek('Einsteins ligning: "Regn selv" viser bogstaverne ca. 2 s, før tallene glider ind (før 0,7 s), og "‹ Forrige trin" viser formlen fra trinet før (½ · 0,0001)',
    bogstavTid > 1700 && fTilbage.trin === 1 && /½·0,0001/.test(fTilbage.formel.replace(/\s/g, '')) && await O(() => atomlabTest.opdagelser.scene().regn().trin === 2), JSON.stringify({ bogstavTid, fTilbage }));
  await page.click('#opdBog .lg-svar >> text=43 sekunder');
  const forkert = await O(() => ({ vink: document.querySelector('#opdBog .lg-regn-svar')?.textContent, trin: document.querySelectorAll('#opdBog .lg-regn-trin li').length }));
  await page.click('#opdBog .lg-svar >> text=4,3 sekunder');
  const rigtigt = await O(() => ({ svar: document.querySelector('#opdBog .lg-regn-svar')?.textContent, låst: [...document.querySelectorAll('#opdBog .lg-svar')].every((k) => k.disabled), formel: atomlabTest.opdagelser.scene().regnFormel() }));
  tjek('Einsteins ligning: "Regn selv" har tallene inde i formlen (½ · (0,01)² → ½ · 0,0001 → 0,00005 · 86.400 s = ?), "43 sekunder" giver "For meget" og et vink, og "4,3 sekunder" sætter ≈ 4,3 s ind i formlen og giver svaret med 100 km/t',
    /½·\(0,01\)2/.test(f0.replace(/\s/g, '')) && /½·0,0001/.test(f1.replace(/\s/g, '')) && /0,00005·86\.400s=\?/.test(f2.formel.replace(/\s/g, '')) && /0,00005/.test(f2.under)
    && forkert.trin === 1 && /For meget/.test(forkert.vink) && /86\.400/.test(forkert.vink) && /4,3 sekunder om dagen/.test(rigtigt.svar) && /0,000 000 000 37/.test(rigtigt.svar) && rigtigt.låst && /≈4,3s/.test(rigtigt.formel.replace(/\s/g, '')),
    JSON.stringify({ f0, f1, f2, forkert, rigtigt }));
  await ctx.close();
}

// Einsteins energi og tyngde (E4, test 7): Knappen videre i "1905: Tiden" fører til "1905: Energien", hvor s. 641 hentes først.
// Radium-stedet viser tysk og dansk, Led for led ender med E = mc² og tre masser, og "Regn selv" ryster ved "4 gram", giver
// 4 milliardtedele gram og Solen som del to. I "1915: Tyngden" (sidste opslag, ingen knap videre endnu) har den sætte s. 845
// 21 linjer og ti formler, skemaet har 16 felter, et felt på den skrå linje giver et vink, de seks dobbelte foldes, "16"
// ryster, og "10" giver "zehn Gleichungen". Linjen om, hvad man ikke kan, står fremme
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#opdagelser');
  const O = (f, a) => page.evaluate(f, a);
  const sider = [];
  page.on('request', (r) => { const m = r.url().match(/einstein-(s\d+)\.webp/); if (m) sider.push(m[1]); });
  await vent(page, påHylden, null, 15000);
  await O(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await O(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  await vent(page, () => atomlabTest.opdagelser.scene()?.hentet?.(), null, 15000);
  const videreTekst = await O(() => `${document.querySelector('#opdBog .lg-videre')?.textContent} ${document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.textContent}`);
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  const energi = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'energien' && atomlabTest.opdagelser.scene()?.hentet?.() && !document.querySelector('#opdBog .bog-blad'), null, 15000);
  await page.click('#opdBog .bs-glød[data-sted="radium"]');
  const radium = await O(() => ({ tysk: document.querySelector('#opdBog .bs-forklaring .bs-latin')?.textContent, dansk: document.querySelector('#opdBog .bs-forklaring .bs-dansk')?.textContent, fagord: [...document.querySelectorAll('#opdBog .lg-forord-tekst .fagord')].map((f) => f.dataset.ord) }));
  tjek('Einsteins energi: "Tre måneder senere … Hvad med massen?" og "Næste side: 1905: Energien ›" i "1905: Tiden" fører til "1905: Energien", hvor s. 641 hentes, radium-stedet viser tysk og dansk, og forordet forklarer ordet masse',
    /Hvad med massen\?/.test(videreTekst) && /Næste side 1905: Energien ›/.test(videreTekst) && energi && sider.includes('s641') && sider.indexOf('s641') > sider.indexOf('s904') && /Radiumsalzen/.test(radium.tysk) && /radiumsalte/.test(radium.dansk) && radium.fagord.join() === 'masse',
    JSON.stringify({ videreTekst, sider, radium }));
  const led = [];
  for (let i = 0; i < 6; i++) { await page.click('#opdBog .lg-led-næste'); led.push(await O(() => atomlabTest.opdagelser.scene().led())); }
  const intro = await O(() => document.querySelector('#opdBog .lg-led')?.textContent);
  for (let i = 0; i < 3; i++) await O(() => atomlabTest.opdagelser.scene().næsteTrin());
  const slut1 = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.click('#opdBog .lg-fart[data-valg="2"]');
  for (let i = 0; i < 3; i++) await O(() => atomlabTest.opdagelser.scene().næsteTrin());
  const slutKg = await O(() => atomlabTest.opdagelser.scene().regnestykke());
  await page.click('#opdBog .lg-led-næste'); // Forfra: bogstaverne igen
  await page.waitForTimeout(500);
  await page.click('#opdBog .lg-stor [data-led="L"]');
  const l = await O(() => ({ led: atomlabTest.opdagelser.scene().led(), lyser: [...document.querySelectorAll('#opdBog .lg-stor .lg-lyser')].map((e) => e.dataset.led) }));
  tjek('Einsteins energi: "Led for led" går gennem L, V², L/V², Masse og 9 · 10²⁰ til E = mc², der bliver til regnestykket med 1 gram (90.000.000.000.000 J, ca. 28.500 år for lampen), 1 kg giver 28,5 millioner år, og efter "Forfra" lyser et tryk på L op',
    led.join() === 'L,V2,brok,masse,tal,slut' && /E = mc/.test(intro) && slut1.nr === 3 && /90\.000\.000\.000\.000 J/.test(slut1.linje) && /28\.500 år/.test(slut1.tekst) && /28,5 millioner år/.test(slutKg.tekst) && l.led === 'L' && l.lyser.join() === 'L', JSON.stringify({ led, intro, slut1, slutKg, l }));
  await page.click('#opdBog .lg-regn > summary');
  await page.click('#opdBog .lg-regn-knap');
  await page.click('#opdBog .lg-regn-knap');
  const under = await O(() => ({ tekst: document.querySelector('#opdBog .lg-regn-tekst')?.textContent, formel: atomlabTest.opdagelser.scene().regnFormel() }));
  await page.click('#opdBog .lg-svar >> text=4 gram');
  const forkert = { vink: await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent), res: [under.tekst, under.formel] };
  await page.click('#opdBog .lg-svar >> text=4 milliardtedele gram');
  const rigtigt = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-regn-del2');
  const sol = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  tjek('Einsteins energi: "Regn selv" giver 360.000 joule og 0,000 000 000 004 kg, "4 gram" er for meget, "4 milliardtedele gram" giver radium, og del to giver Solens 4,3 milliarder kg i sekundet',
    /360\.000 ÷ 90/.test(forkert.res[0]) && /0,000 000 000 004 kg/.test(forkert.res[1]) && /For meget/.test(forkert.vink) && /4 milliardtedele gram/.test(rigtigt) && /radium/.test(rigtigt) && /4,3 milliarder kg/.test(sol),
    JSON.stringify({ forkert, rigtigt, sol }));
  // Tyngden: den sætte side, skemaet og svaret
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tyngden' && atomlabTest.opdagelser.scene()?.sætVisning && !document.querySelector('#opdBog .bog-blad'), null, 5000);
  await O(() => atomlabTest.opdagelser.scene().sætVisning('sat'));
  const sat = await O(() => ({
    linjer: document.querySelectorAll('#opdBog .lg-sat .lg-linje').length,
    formler: document.querySelectorAll('#opdBog .lg-sat .lg-formel').length,
    numre: [...document.querySelectorAll('#opdBog .lg-sat .lg-fnr')].map((e) => e.textContent).join(),
    steder: [...document.querySelectorAll('#opdBog .lg-sat-sted')].map((k) => k.dataset.sted).join(),
    videre: `${document.querySelector('#opdBog .lg-videre')?.textContent} ${document.querySelector('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap')?.textContent}`,
    ikke: getComputedStyle(document.querySelector('#opdBog .lg-ikke')).display !== 'none' && /universitetet/.test(document.querySelector('#opdBog .lg-ikke').textContent),
    fagord: [...document.querySelectorAll('#opdBog .lg-forord-tekst .fagord')].map((f) => f.dataset.ord).join(),
  }));
  tjek('Einsteins tyngde: "Sat tekst" viser s. 845 med 21 linjer, ti formler med Einsteins numre og stederne "ti" og "stof", spørgsmålet videre er "Havde han ret?" med "Næste side: Om Einstein ›" (E5), linjen om universitetsmatematikken står fremme, og forordet forklarer feltligningen',
    sat.linjer === 21 && sat.formler === 10 && sat.numre === '(2),(3),(3a),(4),(2a),(5),(6),(3a),(7),(7a)' && sat.steder === 'ti,stof' && sat.videre === 'Havde han ret? Næste side Om Einstein ›' && sat.ikke && sat.fagord === 'feltligning', JSON.stringify(sat));
  await page.click('#opdBog .lg-regn > summary');
  const felter = await O(() => document.querySelectorAll('#opdBog .lg-felt').length);
  await page.click('#opdBog .lg-regn-knap');
  await page.click('#opdBog .lg-felt[data-i="3"][data-m="3"]');
  const skrå = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-felt[data-i="1"][data-m="2"]');
  await page.click('#opdBog .lg-felt[data-i="4"][data-m="1"]'); // makkeren under den skrå linje virker også
  for (const [i, m] of [[1, 3], [2, 3], [2, 4], [3, 4]]) await page.click(`#opdBog .lg-felt[data-i="${i}"][data-m="${m}"]`);
  const foldet = await O(() => ({ regn: atomlabTest.opdagelser.scene().regn(), væk: document.querySelectorAll('#opdBog .lg-felt.lg-foldet').length, dobbelt: document.querySelectorAll('#opdBog .lg-felt.lg-dobbelt').length }));
  await page.click('#opdBog .lg-svar >> text=16');
  const for16 = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  await page.click('#opdBog .lg-svar >> text=10');
  const svar = await O(() => document.querySelector('#opdBog .lg-regn-svar')?.textContent);
  tjek('Einsteins tyngde: skemaet har 16 felter, G₃₃ på den skrå linje giver et vink, de seks dobbelte foldes oven på deres makker, "16" er for mange, og "10" giver "zehn Gleichungen"',
    felter === 16 && /skrå linje/.test(skrå) && foldet.regn.foldet === 6 && foldet.regn.trin === 2 && foldet.væk === 6 && foldet.dobbelt === 6 && /For mange/.test(for16) && /zehn Gleichungen/.test(svar),
    JSON.stringify({ felter, skrå, foldet, for16, svar }));
  // "Om Einstein" (E5, test 7): "Havde han ret? ›" fører til bogens sidste opslag med to tal, de fire spørgsmål, Gør det
  // selv (Rejsen i tid) og det stille link til Sort hul. Et "Hvorfor?" åbner sit kort, og den vigtige knap åbner Rejsen i tid
  await page.click('#opdBog > .bog-ramme:not(.bog-blad) .bog-næste-knap');
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'om' && !document.querySelector('#opdBog .bog-blad'), null, 5000);
  const om = await O(() => ({
    nr: atomlabTest.opdagelser.vist().nr, antal: atomlabTest.opdagelser.vist().antal, sidste: document.querySelector('#opdBog .bog-pil[data-bladr="1"]').disabled,
    navn: document.querySelector('#opdBog .bo-navn')?.textContent, tal: document.querySelectorAll('#opdBog .bo-tal p').length,
    knap: document.querySelector('#opdBog .bo-knap')?.dataset.gaa, ekstra: document.querySelector('#opdBog .bo-ekstra')?.dataset.gaa,
    hvorfor: document.querySelectorAll('#opdBog button[data-bo-hvorfor]').length, lag: atomlabTest.opdagelser.scene()?.lag?.() ?? [],
  }));
  await page.click('#opdBog button[data-bo-hvorfor="2"]');
  const kort = await vent(page, () => /uendelig meget/.test(document.querySelector('.hvorfor-kort:not(.skjult)')?.textContent ?? ''), null, 3000);
  tjek('"Om Einstein": "Havde han ret? ›" fører til det sidste opslag med navnet, to tal, fire spørgsmål (lysets fart åbner sit kort), Rejsen i tid og Sort hul, og de to lag er lukkede',
    om.nr === om.antal - 1 && om.sidste && /1879-1955/.test(om.navn) && om.tal === 2 && om.knap === 'kosmos:tid' && om.ekstra === 'kosmos:sorthul' && om.hvorfor === 4
    && om.lag.length === 2 && om.lag.every((l) => !l.åben) && kort, JSON.stringify({ om, kort }));
  await page.click('#opdBog .bo-knap');
  const tid = await vent(page, () => location.hash === '#kosmos' && /Flyv/.test(document.querySelector('#kosmos')?.textContent ?? '') && /Tvillingen/.test(document.querySelector('#kosmos')?.textContent ?? ''), null, 20000);
  tjek('Gør det selv: "Send et ur på rejse ›" åbner Rejsen i tid med "Flyv" og tvillingen, som linjen siger', tid);
  await ctx.close();
}

// Links begge veje til Einsteins bog (E5, test 6): "Se Einsteins egen side fra 1905 ›" i Stjerneovnens foldeboks og
// citatet einsteinEnergi i Reaktoren åbner bogen ved opslaget "1905: Energien" (data-gaa="opdagelser:einstein:energien")
{
  const { page, ctx } = await nySide({ viewport: { width: 1280, height: 800 } }, '#fusion');
  const O = (f, a) => page.evaluate(f, a);
  await vent(page, () => !!document.querySelector('#fusion [data-gaa="opdagelser:einstein:energien"]'), null, 15000);
  await O(() => { document.querySelector('[data-lag="fus-energi"]').open = true; });
  await page.click('#fusion [data-gaa="opdagelser:einstein:energien"]');
  const fraOvnen = await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser?.vist()?.bog === 'einstein' && atomlabTest.opdagelser.vist().opslag === 'energien', null, 15000);
  tjek('Stjerneovnen: "Se Einsteins egen side fra 1905 ›" åbner Einsteins bog ved "1905: Energien"', fraOvnen);
  // Bogen er åben: Et link med et andet opslag bladrer i den åbne bog
  await O(() => { const k = document.createElement('button'); k.dataset.gaa = 'opdagelser:einstein:tiden'; k.id = 'tmpLink'; document.body.append(k); });
  await O(() => document.getElementById('tmpLink').click()); // knappen ligger under lærredet, så klikket sendes direkte
  const iBogen = await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'tiden', null, 5000);
  tjek('et link med et opslag åbner også det opslag, når Opdagelserne allerede er fremme', iBogen);
  // Rumtid i Kosmos: "Einsteins egen side fra 1915 ›" under "Gå videre" åbner "1915: Tyngden"
  await O(() => { location.hash = '#kosmos:rumtid'; });
  const rumtid = await vent(page, () => !!document.querySelector('#kosmos [data-gaa="opdagelser:einstein:tyngden"]'), null, 15000);
  if (rumtid) await O(() => document.querySelector('#kosmos [data-gaa="opdagelser:einstein:tyngden"]').click());
  const fraRumtid = rumtid && await vent(page, () => location.hash === '#opdagelser' && atomlabTest.opdagelser.vist()?.opslag === 'tyngden', null, 15000);
  tjek('Rumtid: "Einsteins egen side fra 1915 ›" åbner Einsteins bog ved "1915: Tyngden"', fraRumtid);
  await ctx.close();
}

// Telefon og tablet på højkant: forsiderne kan ses uden at rulle, og intet ligger uden for skærmen
for (const [navn, opsætning] of [
  ['telefon', { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['tablet på højkant', { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
  ['telefon på langs', { viewport: { width: 812, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }],
]) {
  const { page, ctx } = await nySide(opsætning, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  // Ørsteds forside (Ø1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('oersted'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'oersted');
  const øf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-kompas'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-kompas'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Ørsteds forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, øf.portræt && øf.titel && øf.intro && øf.vignet && øf.påVej && !øf.bred, JSON.stringify(øf));
  // Bohrs forside (B1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('bohr'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'bohr');
  const bf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-atom'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-atom'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Bohrs forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, bf.portræt && bf.titel && bf.intro && bf.vignet && bf.påVej && !bf.bred, JSON.stringify(bf));
  // Curies forside (C1): det samme, og linjen "på vej" (så længe bogen kun har forsiden) er helt inden for skærmen under bogen
  await page.evaluate(() => atomlabTest.opdagelser.åbn('curie'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'curie');
  const cf = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.bottom <= ramme.bottom + 0.5 && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-krystal'), p = document.querySelector('#opdBog .bog-paa-vej')?.getBoundingClientRect();
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v.offsetWidth || ses('#opdBog .bog-krystal'), bred: document.documentElement.scrollWidth > innerWidth + 1,
      påVej: atomlabTest.opdagelser.vist().antal > 1 || (!!p && p.height > 0 && p.top >= ramme.bottom && p.bottom <= innerHeight + 0.5 && p.left >= 0 && p.right <= innerWidth + 0.5) };
  });
  tjek(`${navn}: Curies forside har portrættet, spørgsmålet, hele introduktionen og linjen "på vej" fremme uden at rulle, og intet går ud til siden`, cf.portræt && cf.titel && cf.intro && cf.vignet && cf.påVej && !cf.bred, JSON.stringify(cf));
  // Einsteins forside (E1): portrættet, spørgsmålet og introduktionens første linje ses uden at rulle, vignetten er inden for
  // skærmen (eller skjult på en lille telefon), og intet går ud til siden
  await page.evaluate(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside' && document.getElementById('opdBog').dataset.bog === 'einstein');
  const ef = await page.evaluate(() => {
    const ramme = document.querySelector('#opdBog .bog-ramme').getBoundingClientRect();
    const ses = (s) => { const x = document.querySelector(s)?.getBoundingClientRect(); return !!x && x.top >= ramme.top - 0.5 && x.top < ramme.bottom && x.left >= 0 && x.right <= innerWidth + 0.5; };
    const v = document.querySelector('#opdBog .bog-vignet');
    // "Begynd" (E2) ses uden at rulle: i rækken under bogen (22. december 2026) og helt inden for skærmen
    const k = document.querySelector('#opdBog .bog-begynd')?.getBoundingClientRect();
    const begynd = !!k && k.top >= ramme.bottom && k.bottom <= innerHeight + 0.5 && k.left >= 0 && k.right <= innerWidth + 0.5 && k.height >= 44;
    return { portræt: ses('#opdBog .bog-portræt img'), titel: ses('#opdBog .bog-titel'), intro: ses('#opdBog .bog-intro-tekst'), vignet: !v?.offsetWidth || (v.getBoundingClientRect().right <= innerWidth + 0.5 && v.getBoundingClientRect().left >= 0), bred: document.documentElement.scrollWidth > innerWidth + 1, begynd };
  });
  tjek(`${navn}: Einsteins forside har portrættet, spørgsmålet, introduktionen og "Begynd" fremme uden at rulle, vignetten er inden for skærmen, og intet går ud til siden`, ef.portræt && ef.titel && ef.intro && ef.vignet && !ef.bred && ef.begynd, JSON.stringify(ef));
  // Einsteins ligning (E3): forordet, siden og ligningen er inden for skærmen, kontakten og stederne er mindst 44 px, og
  // intet går ud til siden, både med skanningen og den sætte tekst
  for (const [opslag, visning] of ['tiden', 'energien', 'tyngden'].flatMap((o) => [[o, 'skanning'], [o, 'sat']])) {
    await page.evaluate((o) => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== o && v.bladr(1)); }, opslag);
    await vent(page, () => atomlabTest.opdagelser.scene()?.sætVisning);
    await page.evaluate((x) => atomlabTest.opdagelser.scene().sætVisning(x), visning);
    await page.waitForTimeout(700);
    await vent(page, () => !document.querySelector('#opdBog .bog-blad')); // (bladet er en kopi af det gamle opslag med de samme knapper)
    const lg = await page.evaluate(() => {
      const inde = (x) => x.left >= -0.5 && x.right <= innerWidth + 0.5;
      const side = document.querySelector(`#opdBog ${document.querySelector('#opdBog .bog-ligning-opslag').dataset.visning === 'sat' ? '.lg-sat' : '.lg-skanning'}`).getBoundingClientRect();
      const storEl = document.querySelector('#opdBog .lg-stor');
      const stor = storEl.getBoundingClientRect();
      const storPasser = storEl.scrollWidth <= storEl.clientWidth + 1; // ligningen går ikke ud over sin kasse (tyngden er den bredeste)
      const knapper = [...document.querySelectorAll('#opdBog :is(.lg-valg, .bs-sted-knap, .lg-led-næste)')].map((e) => e.getBoundingClientRect());
      return { side: inde(side) && side.width >= 120, stor: inde(stor) && stor.width >= 150 && storPasser, knapper: knapper.length === 5 && knapper.every((k) => inde(k) && k.height >= 40), bred: document.documentElement.scrollWidth > innerWidth + 1, mål: [side.width, stor.width].map(Math.round),
        // (til fejlfinding, når den er rød på GitHub: knappernes mål, ligningens overskud og de skrifttyper, siden har hentet)
        knapMål: knapper.map((k) => [k.left, k.right, k.height].map(Math.round).join()), over: storEl.scrollWidth - storEl.clientWidth, skrifter: [...document.fonts].map((x) => `${x.family} ${x.style} ${x.status}`) };
    });
    tjek(`${navn}: Einsteins ligning om ${opslag} (${visning}) har siden og ligningen inden for skærmen, kontakten og knapperne er mindst 40 px, og intet går ud til siden`, lg.side && lg.stor && lg.knapper && !lg.bred, JSON.stringify(lg));
  }
  await page.evaluate(() => atomlabTest.opdagelser.scene().sætVisning('skanning'));
  await ctx.close();
}

// Regnestykket med reduceret bevægelse (ROLIG, 8. december 2026): alle trin står på én gang uden bevægelse, og svaret lyser
{
  const { page, ctx } = await nySide({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }, '#opdagelser');
  await vent(page, påHylden, null, 15000);
  await page.evaluate(() => atomlabTest.opdagelser.åbn('einstein'));
  await vent(page, () => atomlabTest.opdagelser.vist()?.opslag === 'forside');
  await page.evaluate(() => { const v = atomlabTest.opdagelser; while (v.vist().opslag !== 'tiden' && v.bladr(1)); });
  await page.click('#opdBog .lg-tal-knap');
  const r = await page.evaluate(() => ({
    regn: atomlabTest.opdagelser.scene().regnestykke(),
    linjer: [...document.querySelectorAll('#opdBog .lg-stor .lg-trinlinje')].map((e) => e.textContent.replace(/\s+/g, ' ')),
    kopi: !!document.querySelector('#opdBog .lg-morf-kopi'), knap: document.querySelector('#opdBog .lg-led-næste').textContent,
    trinknapper: ['.lg-trin-forrige', '.lg-trin-igen'].map((k) => document.querySelector(`#opdBog ${k}`)?.hidden),
  }));
  tjek('regnestykket med reduceret bevægelse: alle fem trin står på én gang (ingen kopi, der toner), med svaret 9,9 s og "Forfra ›" (og uden "‹ Forrige trin" og "↻ Se det igen")',
    r.linjer.length === 5 && /9,9 s/.test(r.linjer[4]) && /0,7569/.test(r.linjer[1]) && !r.kopi && !r.regn.kører && r.knap === 'Forfra ›' && r.trinknapper.join() === 'true,true', JSON.stringify(r));
  await ctx.close();
}

await slut();
