// Ild, turen "Sluk den!" (Ild 3, PR 1 og 2, docs/plan-ild-3.md): teksterne holder skabelonens grænser og fælderne (intet tal for
// oxygenet under glasset, ikke "al slukning"), turen starter af sig selv, når Ild 2 er taget, og fra ?forloeb=ild3, trin 1
// (glasset står ved siden af lyset, et tryk på det sætter det over, lyset går ud, og "Prøv med CO₂" tænder og slukker igen),
// trin 2 (et tryk på gashanen lukker for gassen, kontakten "Gas" følger med, og flammen går ud), trin 3 (tændstikken trukket
// ned i vandet går ud med damp), trin 4 (gryden: vandets tre dele efter gættet, låget, rådene, intet ✓), trekanten (skjult i fasen gæt, én side pr. trin, hel med navnet i trin 3), "Det så du" med
// opsamlingen, Ild 2's vej til turen og "▶ Tur" med fire ture, "Næste ›" før handlingen og et skærmskift, der rydder op.
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI } from './hjaelp.mjs';
import { ILD_2, ILD_3 } from '../js/data/forloeb/ild.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { ORDBOG } from '../js/data/ordbog.js';
import { GRYDE_RÅD, ILD_KORT } from '../js/data/ild.js';
import { HVORFOR } from '../js/data/hvorfor.js';
const b = await chromium.launch({ args: ARGS });
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Teksterne (Node) ----------
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const lange = ILD_3.trin.filter((t) => antalOrd(t.spørg) > 16 || antalOrd(t.så) > 22 || (t.ord ?? []).length > 2);
const mangler = ILD_3.trin.flatMap((t) => t.ord ?? []).filter((id) => !ider.has(id));
const b20 = ILD_3.trin.filter((t) => t.gæt?.valg.some((v) => !v.svar || v.efter !== 'Se først, hvad vand gør.') || (t.mere && (!t.mereSpørg || sætningerI(t.mere) > 3)));
// Fælderne (docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md): et tal for oxygenet under glasset, "al ilten", "al
// slukning", brandtæppe og "næsten med det samme" om gassen (ikke slået op, faktatjek-forloeb3.md)
// (og i gryden: ingen mængder, ingen batterier, og rådene siger "låg", aldrig brandtæppe, fakta-ild.md afsnit 13)
const alt = JSON.stringify(ILD_3) + ORDBOG.find((o) => o.id === 'ildtrekant')?.tekst + GRYDE_RÅD + JSON.stringify(HVORFOR.ildVand);
const fælder = [/\d+\s*%/, /al(?:t)? (?:ilten|oxygenet)/i, /al slukning/i, /brandtæppe/i, /næsten med det samme/i, /\d\s*(?:dl|ml)\b/i, /batteri/i].filter((r) => r.test(alt)).map(String);
tjek('teksterne: 4 trin, Spørg ≤ 16 ord, Så ≤ 22 ord, "ildtrekant" i Ordbogen, ét gæt (gryden, "Se først, hvad vand gør.") med ét rigtigt svar (B4), rådene med låg og 112, kortet ildVand i laboratoriet, og ingen af fælderne',
  ILD_3.trin.map((t) => t.id).join() === 'glas,gas,vand,gryde' && /låg/.test(GRYDE_RÅD) && /112/.test(GRYDE_RÅD) && /aldrig vand/.test(GRYDE_RÅD) && ILD_KORT.includes('ildVand') && ILD_KORT.length <= 4 && !lange.length && !mangler.length && !b20.length && !fælder.length
  && ILD_3.trin.filter((t) => t.gæt).map((t) => t.id).join() === 'gryde' && ILD_3.trin.every((t) => !t.gæt || t.gæt.valg.filter((v) => /^Ja/.test(v.svar)).length === 1)
  && ILD_3.trin[2].ord.includes('ildtrekant') && FORLØB.includes(ILD_3) && ILD_3.før?.id === 'ild' && /ildtrekanten/i.test(ILD_3.trin[2].så),
  JSON.stringify({ lange: lange.map((t) => t.id), mangler, b20: b20.map((t) => t.id), fælder }));

// ---------- I browseren ----------
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const fejl = [];
page.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
const T = (f, x) => page.evaluate(f, x);
const fase = (f) => page.waitForFunction((x) => atomlabTest.ild.forløb.fase() === x, f, { timeout: 20000, polling: 100 });
const spol = (sek) => T((x) => atomlabTest.ild.spol(x), sek);
const næste = () => page.click('#ild .fl-næste');
const kører = (id) => page.waitForFunction((x) => atomlabTest.ild?.forløb.kører() === x, id, { timeout: 20000, polling: 100 });
const klar = (id, flamme) => page.waitForFunction(([i, f]) => atomlabTest.ild.trin() === i && atomlabTest.ild.tilstand().flamme === f && !document.querySelector('#ildToning').classList.contains('mørk') && !atomlabTest.ild.fokusKører(), [id, flamme], { timeout: 10000, polling: 100 });
// Spoler, til fasen er Så (klodsen tjekker færdig hver 0,15 s i rigtig tid)
const tilSå = () => page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || (atomlabTest.ild.spol(0.2), false), null, { timeout: 15000, polling: 150 });

// Er "Flammens form og farve" taget, starter "Sluk den!" af sig selv
await page.goto(`${ADRESSE}/?test&forloebstart#ild`);
await T(async () => { localStorage.clear(); const f = await import('./js/fremgang.js'); f.markérForløb('ild', 'taget'); f.markérForløb('ild2', 'taget'); });
await page.reload();
await kører('ild3');
const selv = await T(() => ({ før: Boolean(document.querySelector('#ild .fl-før')), intro: atomlabTest.ild.forløb.intro() }));
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });

// Fra adressen ?forloeb=ild3. Trin 1: Glasset står ved siden af lyset, og trekanten er skjult før handlingen
await page.goto(`${ADRESSE}/?test&forloeb=ild3#ild`);
await kører('ild3');
await klar('glas', 'lys');
const før1 = await T(() => ({ skilte: atomlabTest.ild.forløb.skilte(), tre: atomlabTest.ild.trekant(), lys: atomlabTest.ild.tilstand().lysBrænder, glas: atomlabTest.ild.tilstand().glasNu, skift: atomlabTest.ild.skift() }));
tjek('turen starter af sig selv, når Ild 2 er taget, og fra ?forloeb=ild3. Trin 1: lyset brænder, glasset står ved siden af med skiltet "Glasset", og hverken trekanten eller teksten øverst afslører svaret',
  !selv.før && /En tur i 4 trin/.test(selv.intro ?? '') && før1.skilte.map((x) => x.tekst).join() === 'Glasset' && før1.skilte.every((x) => x.inden)
  && !før1.tre.vist && før1.lys && før1.glas === 0 && !før1.skift,
  JSON.stringify({ selv, før1 }));

// Et tryk på glasset sætter det over lyset. Flammen bliver mindre og går ud (ca. 3 s), og trekanten får siden Oxygen
const g = await T(() => atomlabTest.ild.påSkærm('glas'));
await page.touchscreen.tap(g.x, g.y);
await page.waitForFunction(() => atomlabTest.ild.tilstand().glas === 1, null, { timeout: 5000, polling: 50 });
const glas = await T(() => {
  const a = atomlabTest.ild;
  a.spol(2.2); // glasset nede (1,6 s), og flammen er i gang med at gå ud
  const midt = { lys: a.lysFlamme().lys, brænder: a.tilstand().lysBrænder, skift: a.skift() };
  a.spol(3.5);
  return { midt, efter: { brænder: a.tilstand().lysBrænder, skift: a.skift() } };
});
await fase('så');
await page.waitForTimeout(300);
const så1 = await T(() => ({ tre: atomlabTest.ild.trekant(), linje: document.querySelector('#ild .forløb-linje').textContent, knapper: [...document.querySelectorAll('#ild .fl-handling')].map((x) => x.textContent) }));
tjek('trin 1: Flammen under glasset bliver mindre ("Ingen ny luft …") og går ud, Så har sit "Hvorfor …?" om oxygenet, der er tilbage, og trekanten står med siden Oxygen (gul et øjeblik)',
  glas.midt.brænder && glas.midt.lys < 0.95 && glas.midt.skift === 'Ingen ny luft …' && !glas.efter.brænder && glas.efter.skift === 'Under glasset: lyset gik ud'
  && så1.tre.vist && så1.tre.sider.join() === 'oxygen' && så1.tre.ny.join() === 'oxygen' && !så1.tre.hel
  && /Flammen blev mindre og gik ud/.test(så1.linje) && /stadig var oxygen tilbage/.test(så1.linje) && så1.knapper.includes('Prøv med CO₂'),
  JSON.stringify({ glas, så1 }));

// "Prøv med CO₂": glasset løftes, lyset tænder igen, og CO₂-skyen slukker det med skiltet "CO₂ (tegnet: den er usynlig)"
await page.click('#ild .fl-handling[data-knap="co2"]');
await page.waitForFunction(() => atomlabTest.ild.tilstand().lysBrænder || (atomlabTest.ild.spol(0.1), false), null, { timeout: 5000, polling: 100 });
const co2 = await T(() => {
  const a = atomlabTest.ild;
  const tændt = { glas: a.tilstand().glas, skift: a.skift(), skilte: a.forløb.skilte().map((x) => x.tekst), co2: a.tilstand().co2 };
  a.spol(2.5);
  return { tændt, efter: { lys: a.tilstand().lysBrænder, skift: a.skift() } };
});
tjek('trin 1: "Prøv med CO₂" løfter glasset, tænder lyset, og CO₂-skyen slukker det igen ("CO₂ skubber luften væk …" og skiltet)',
  co2.tændt.glas === 0 && co2.tændt.skift === 'CO₂ skubber luften væk …' && co2.tændt.skilte.includes('CO₂ (tegnet: den er usynlig)') && co2.tændt.co2 > 0
  && !co2.efter.lys && co2.efter.skift === 'CO₂: lyset gik ud',
  JSON.stringify(co2));

// Trin 2: gasbrænderen med en blå flamme. Et tryk på gashanen lukker for gassen, og kontakten "Gas" følger med
await næste();
await klar('gas', 'brænder');
const før2 = await T(() => ({ tre: atomlabTest.ild.trekant(), skift: atomlabTest.ild.skift(), skilte: atomlabTest.ild.forløb.skilte(), sod: atomlabTest.ild.brænderFlamme().sod, hane: atomlabTest.ild.hane() }));
const h = await T(() => atomlabTest.ild.påSkærm('hane'));
await page.touchscreen.tap(h.x, h.y);
await page.waitForFunction(() => !atomlabTest.ild.tilstand().gas, null, { timeout: 5000, polling: 50 });
const hane = await T(() => {
  const a = atomlabTest.ild;
  a.spol(0.5);
  const midt = { brænder: a.tilstand().brænderBrænder, skift: a.skift(), fase: a.forløb.fase(), hane: a.hane().hane };
  a.spol(1);
  const pause = a.brænderFlamme().lys;
  a.sætPause('pause');
  a.spol(1);
  const iPause = a.brænderFlamme().lys;
  a.sætPause('spil');
  a.spol(2);
  return { midt, pause, iPause, efter: { brænder: a.tilstand().brænderBrænder, skift: a.skift() } };
});
await fase('så');
await page.waitForTimeout(300);
const så2 = await T(() => ({ tre: atomlabTest.ild.trekant(), knapper: [...document.querySelectorAll('#ild .fl-handling')].map((x) => x.textContent) }));
tjek('trin 2: "Gashanen: åben" og skiltet "Gashanen" før handlingen (blå flamme, ingen trekant). Et tryk på hanen drejer den, flammen går langsomt ud ("Gassen lukkes …", står stille under pause), og trekanten får siden Brændstof',
  før2.skift === 'Gashanen: åben' && før2.skilte.map((x) => x.tekst).join() === 'Gashanen' && før2.skilte.every((x) => x.inden) && !før2.tre.vist && før2.sod < 0.1 && før2.hane.hane === 0
  && hane.midt.brænder && hane.midt.skift === 'Gassen lukkes …' && hane.midt.fase === 'gør' && hane.midt.hane > 0.5 && hane.pause === hane.iPause
  && !hane.efter.brænder && hane.efter.skift === 'Gashanen: lukket'
  && så2.tre.sider.join() === 'oxygen,brændstof' && så2.tre.ny.join() === 'brændstof' && så2.knapper.includes('Åbn gashanen'),
  JSON.stringify({ før2, h, hane, så2 }));
// Kontakten "Gas" i laboratoriet bruger samme sætGas (slukket nu)
const kontakt = await T(() => document.querySelector('#ildGas').getAttribute('aria-checked') === 'true');

// Trin 3: Tændstikken trukket ned i glasset med vand går ud med damp. Trekanten bliver hel med navnet
await næste();
await klar('vand', 'lys');
await spol(0.8); // tændstikken glider på plads
const før3 = await T(() => ({ tre: atomlabTest.ild.trekant(), vandglas: atomlabTest.ild.vandglas(), skilte: atomlabTest.ild.forløb.skilte(), tændt: atomlabTest.ild.tilstand().tændstikTændt }));
const t = await T(() => atomlabTest.ild.påSkærm('tændstik'));
const v = await T(() => atomlabTest.ild.påSkærm('vandglas'));
await page.mouse.move(t.x, t.y);
await page.mouse.down();
for (let i = 1; i <= 10; i++) {
  await page.mouse.move(t.x + (v.x - t.x) * i / 10, t.y + (v.y + 10 - t.y) * i / 10);
  await spol(0.1);
}
await page.mouse.up();
await spol(0.3);
const dyp = await T(() => ({ tændt: atomlabTest.ild.tilstand().tændstikTændt, hændelse: atomlabTest.ild.tilstand().hændelse, damp: atomlabTest.ild.damp(), skift: atomlabTest.ild.skift() }));
await tilSå();
await page.waitForTimeout(300);
const så3 = await T(() => ({ tre: atomlabTest.ild.trekant(), linje: document.querySelector('#ild .forløb-linje').textContent, ord: [...document.querySelectorAll('#ild .forløb-linje .fagord')].map((x) => x.textContent.toLowerCase()) }));
tjek('trin 3: glasset med vand og skiltene "Tændstikken" og "Vand", ingen trekant før handlingen. Tændstikken i vandet går ud med damp ("Vandet tager varmen …"), og trekanten er hel med "Ildtrekanten" og ordet i Ordbogen',
  før3.vandglas && før3.tændt && !før3.tre.vist && før3.skilte.map((x) => x.tekst).join() === 'Tændstikken,Vand' && før3.skilte.every((x) => x.inden && x.fri)
  && !dyp.tændt && dyp.hændelse === 'vandTændstik' && dyp.damp > 0 && dyp.skift === 'Vandet tager varmen …'
  && så3.tre.hel && så3.tre.sider.join() === 'oxygen,brændstof,varme' && /Ildtrekanten/.test(så3.tre.tekst) && /Det hedder ildtrekanten/.test(så3.linje) && så3.ord.includes('ildtrekanten'),
  JSON.stringify({ før3, t, v, dyp, så3 }));

// Trin 4: gryden. Mens man gætter, brænder olien, og låget står ved siden af (ingen trekant, ingen tekst øverst). Efter
// gættet viser scenen vandets tre dele én gang uden en knap til det (står stille under pause), og så kan låget lægges på
await næste();
await page.waitForFunction(() => atomlabTest.ild.trin() === 'gryde' && atomlabTest.ild.tilstand().flamme === 'gryde' && !document.querySelector('#ildToning').classList.contains('mørk') && !atomlabTest.ild.fokusKører(), null, { timeout: 10000, polling: 100 });
const før4 = await T(() => ({ g: atomlabTest.ild.gryde(), tre: atomlabTest.ild.trekant().vist, skift: atomlabTest.ild.skift(), råd: atomlabTest.ild.råd(), lys: atomlabTest.ild.tilstand().synlig, skilte: atomlabTest.ild.forløb.skilte().map((x) => x.tekst) }));
await T(() => atomlabTest.ild.sætPause('pause'));
await page.click('#ild .fl-gæt >> nth=0');
const vandet = await T(() => {
  const a = atomlabTest.ild;
  const knapper = () => [...document.querySelectorAll('#ild .fl-handling')].map((x) => x.textContent + (x.disabled ? ' (grå)' : ''));
  a.spol(0.5);
  const iPause = a.gryde().vand;
  a.sætPause('spil');
  const dele = [];
  let kugle = 0;
  for (let i = 0; i < 100 && a.gryde().del < 4; i++) {
    a.spol(0.1);
    const g = a.gryde();
    if (dele.at(-1)?.del !== g.del) dele.push({ del: g.del, skift: a.skift() });
    kugle = Math.max(kugle, g.kugle);
  }
  return { iPause, dele, kugle, knapper: knapper(), skift: a.skift(), brænder: a.gryde().brænder };
});
await page.waitForFunction(() => !document.querySelector('#ild .fl-handling[data-knap="låg"]')?.disabled, null, { timeout: 5000, polling: 100 });
const l = await T(() => atomlabTest.ild.påSkærm('låg'));
await page.touchscreen.tap(l.x, l.y);
const låg = await T(() => {
  const a = atomlabTest.ild;
  a.spol(1.2);
  const midt = { skift: a.skift(), låg: a.gryde().låg };
  a.spol(1.5);
  return { midt, brænder: a.gryde().brænder };
});
await page.waitForFunction(() => atomlabTest.ild.forløb.fase() === 'så' || (atomlabTest.ild.spol(0.2), false), null, { timeout: 15000, polling: 150 });
const mærke4 = await T(() => atomlabTest.ild.forløb.færdigKort());
await T(() => atomlabTest.ild.spol(3));
await page.waitForTimeout(300);
const så4 = await T(() => ({ g: atomlabTest.ild.gryde(), tre: atomlabTest.ild.trekant(), skift: atomlabTest.ild.skift(), råd: atomlabTest.ild.råd(), knapper: document.querySelectorAll('#ild .fl-handling').length, linje: document.querySelector('#ild .forløb-linje').textContent, stjerne: /★|✓/.test(document.querySelector('#ild .forløb-linje').textContent) }));
tjek('trin 4: Olien brænder, og låget står ved siden af (ingen trekant, tekst eller råd, mens man gætter). Efter gættet viser scenen vandets tre dele i rækkefølge med en lille ildkugle (står stille under pause, ingen knap til vandet), så "Nu med et låg"',
  før4.g.synlig && før4.g.brænder && før4.g.låg === 0 && !før4.tre && !før4.skift && !før4.råd && før4.skilte.join() === 'Låget'
  && vandet.iPause === 0 && vandet.dele.map((x) => x.del).join() === '1,2,3,4' && /^1 · Vandet synker/.test(vandet.dele[0].skift) && /^3 · Dampen/.test(vandet.dele[2].skift) && vandet.kugle > 0
  && vandet.skift === 'Nu med et låg' && vandet.brænder && !vandet.knapper.some((x) => /vand/i.test(x)) && vandet.knapper.length === 1,
  JSON.stringify({ før4, vandet }));
tjek('trin 4: Et tryk på låget lægger det på, ilden går ud ("Låget lukker for luften …"), og Så har intet "✓" eller ★, ingen knapper (låget bliver på), kogepladen slukker, trekanten er hel, og kortet med rådene står i scenen',
  låg.midt.låg > 0.9 && låg.midt.skift === 'Låget lukker for luften …' && !låg.brænder && mærke4 === null
  && !så4.stjerne && så4.knapper === 0 && så4.g.plade < 0.1 && så4.skift === 'Kogepladen: slukket' && så4.tre.hel && så4.tre.ny.join() === 'oxygen'
  && /Brand i en gryde/.test(så4.råd) && /Læg et låg på/.test(så4.råd) && /ring 112/.test(så4.råd) && /Låget lukkede for oxygenet/.test(så4.linje),
  JSON.stringify({ låg, mærke4, så4 }));

// "Det så du": kortet med kernesætningen og opsamlingen, trekanten hel, og turen husket som taget
await næste();
await fase('slut');
await page.waitForTimeout(400);
const slut = await læsSlutKort(page, 'ild');
const efterSlut = await T(async () => ({ tre: atomlabTest.ild.trekant(), skift: atomlabTest.ild.skift(), råd: atomlabTest.ild.råd(), taget: (await import('./js/fremgang.js')).forløbTaget('ild3') }));
await page.click('#ild .tur-slut .fl-vej.primær');
await page.waitForFunction(() => !atomlabTest.ild.forløb.kører(), null, { timeout: 5000, polling: 100 });
const lab = await T(() => ({ tre: atomlabTest.ild.trekant().vist, trin: atomlabTest.ild.trin(), flamme: atomlabTest.ild.tilstand().flamme, gryde: atomlabTest.ild.gryde().synlig }));
tjek('"Det så du" er kortet med kernesætningen og opsamlingen og vejene "Leg med flammen" og "Hvad må man ikke slukke med vand?", trekanten er hel, teksten øverst og rådene væk, turen er taget, og i laboratoriet er trekanten og gryden væk (stearinlyset igen)',
  slut.ok && slut.side1.tekst.includes(ILD_3.kernesætning) && slut.side1.tekst.includes(ILD_3.opsamling.hvorfor) && slut.side2.tekst.includes(ILD_3.opsamling.betydning)
  && slut.veje.join() === 'Leg med flammen,Hvad må man ikke slukke med vand?' && efterSlut.tre.hel && !efterSlut.skift && !efterSlut.råd && efterSlut.taget && !lab.tre && lab.trin === null && lab.flamme === 'lys' && !lab.gryde && !kontakt,
  JSON.stringify({ slut: { ok: slut.ok, veje: slut.veje, rulles: slut.rulles }, efterSlut, lab, kontakt }));

// Laboratoriet: Kontakten "Gas" drejer gashanen, og "Vand" med tændstikken fremme gør det samme som i turen
const labVand = await T(() => {
  const a = atomlabTest.ild;
  a.vælgFlamme('brænder');
  a.sætGas(true);
  a.spol(1.5);
  document.querySelector('#ildGas').click();
  a.spol(1);
  const hane = a.hane().hane;
  a.vælgFlamme('lys');
  if (a.tilstand().værktøj === 'tændstik') a.vælgVærktøj('tændstik'); // (et tryk igen lægger den væk)
  a.vælgVærktøj('tændstik');
  a.spol(1);
  const glasVed = a.vandglas();
  a.sluk('vand');
  a.spol(1.5);
  return { hane, glasVed, tændt: a.tilstand().tændstikTændt, hændelse: a.tilstand().hændelse, panel: a.panel().titel };
});
tjek('laboratoriet: kontakten "Gas" drejer gashanen, og "Vand" sender tændstikken ned i glasset med vand, der slukker den',
  labVand.hane > 0.95 && labVand.glasVed && !labVand.tændt && labVand.hændelse === 'vandTændstik' && labVand.panel === 'Vand på tændstikken', JSON.stringify(labVand));

// Ild 2's slutkort har vejen til den nye tur, og "▶ Tur" har fire ture
// (Ild 3 er taget her i testen, så fremgangen sættes, som da man var færdig med Ild 1)
await T(async () => { const f = await import('./js/fremgang.js'); f.nulstilFremgang(); f.markérForløb('ild', 'taget'); atomlabTest.ild.startTur2(); atomlabTest.ild.forløb.tilSlutNu(); });
await page.click('#ild .tur-slut .fk-næste');
const veje2 = await T(() => [...document.querySelectorAll('#ild .tur-slut .fl-vej')].map((x) => x.textContent));
await page.click('#ild .tur-slut .fl-vej >> text=Næste tur');
await kører('ild3');
await T(() => atomlabTest.ild.forløb.tilSlutNu());
await page.click('#ild .tur-slut .fk-næste');
await page.click('#ild .tur-slut .fl-vej.primær');
await page.waitForFunction(() => !atomlabTest.ild.forløb.kører(), null, { timeout: 5000, polling: 100 });
await page.click('#ild .tur-knap');
const ture = await T(() => [...document.querySelectorAll('#ild .tur-liste button')].map((x) => x.textContent));
await page.keyboard.press('Escape');
tjek('Ild 2\'s slutkort fører til "Næste tur: Sluk den! ›", og "▶ Tur" har fire ture',
  veje2.includes('Næste tur: Sluk den! ›') && !veje2.includes('Er ild plasma?') && ture.length === 4 && ture.some((x) => /Sluk den!/.test(x)) && ILD_2.titel,
  JSON.stringify({ veje2, ture }));

// "Næste ›" før handlingen fører hvert trin til Så
await T(() => atomlabTest.ild.startTur3());
await kører('ild3');
const vist = [];
for (let i = 0; i < 4; i++) {
  await page.waitForFunction(() => ['gæt', 'gør'].includes(atomlabTest.ild.forløb.fase()) && !document.querySelector('#ildToning').classList.contains('mørk'), null, { timeout: 10000, polling: 100 });
  await T(() => atomlabTest.ild.forløb.visMigNu());
  for (let n = 0; n < 40 && (await T(() => atomlabTest.ild.forløb.fase())) !== 'så'; n++) {
    await spol(0.4);
    await page.waitForTimeout(150);
  }
  vist.push(await T(() => atomlabTest.ild.forløb.fase()));
  if (i < 3) await næste();
}
tjek('"Næste ›" før handlingen fører hvert af de fire trin helt til Så (gryden: vandet vises, og låget lægges på)', vist.length === 4 && vist.every((x) => x === 'så'), JSON.stringify(vist));

// Et skærmskift midt i turen rydder op (ingen linje, intet trin, ingen trekant, glasset ikke ved siden af)
await T(() => { atomlabTest.ild.startTur3(); });
await kører('ild3');
await T(() => atomlabTest.ild.forløb.visMigNu());
await T(() => { location.hash = '#'; });
await page.waitForFunction(() => atomlabTest.aktiv() === 'menu', null, { timeout: 20000, polling: 100 });
const ryddet = await T(() => ({ kører: atomlabTest.ild.forløb.kører(), trin: atomlabTest.ild.trin(), opdateres: atomlabTest.ild.opdateres(), linje: document.querySelectorAll('.forløb-linje').length, tre: atomlabTest.ild.trekant().vist }));
tjek('et skærmskift midt i turen rydder op (ingen linje, intet trin, ingen trekant, bordet ikke opdateret)', !ryddet.kører && !ryddet.trin && !ryddet.opdateres && !ryddet.linje && !ryddet.tre, JSON.stringify(ryddet));

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
