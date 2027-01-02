// Lys og farver (#lys, docs/plan-lys.md): teksterne og ordene, linjerne mod NIST, turen "Flammens stregkode" (trin 1-3) med
// træk med musen og med en finger, et træk uden for tingene, der drejer kameraet, regnbuen, tavlen, laboratoriet, og at et
// skærmskift midt i et træk rydder op. PR 3b: de mørke streger (lampen bag flammen og Solens lys) og "Sammenlign" med dem.
import { readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS, læsSlutKort, sætningerI, åbnTekst } from './hjaelp.mjs';
import { STREGKODE } from '../js/data/forloeb/lys.js';
import { FORLØB } from '../js/data/forloeb/liste.js';
import { STREGKODER, SALTE, FYRSALTE, PANEL, KORT, UDFORDRINGER, FALD, UV_FALD, sammenlign, mereOm, ærligtOm, SOLKANT, HELIUM_GUL, NATRIUM_TO, påSkala } from '../js/data/lys.js';
import { springNm } from '../js/data/kvante-toner.js';
import { LAG } from '../js/data/grundstoflag.js';
import { ORDBOG } from '../js/data/ordbog.js';
let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };

// ---------- Data (Node) ----------
const antalOrd = (s) => (s ?? '').split(/\s+/).filter(Boolean).length;
const ider = new Set(ORDBOG.map((o) => o.id));
const forkerte = STREGKODE.trin.filter((t) => antalOrd(t.så) > 24 || (t.ord ?? []).length > 2 || (t.ord ?? []).some((id) => !ider.has(id)) || (t.mere && (!t.mereSpørg || sætningerI(t.mere) > 3)) || t.gæt?.valg.some((v) => !v.svar));
tjek('turen: 4 trin, to gæt med svar, højst to fagord pr. trin (i Ordbogen), og "Hvorfor …?" er højst tre sætninger', STREGKODE.trin.length === 4 && STREGKODE.trin.filter((t) => t.gæt).length === 2 && FORLØB.includes(STREGKODE) && !forkerte.length, forkerte.map((t) => t.id).join());
// NIST ASD, luft (docs/fakta-strom-og-lys.md afsnit 7). Natrium og kalium er midten af to linjer
const NIST = { natrium: [(588.995 + 589.592) / 2], lithium: [670.78, 610.36], kalium: [(766.49 + 769.896) / 2, (404.414 + 404.721) / 2], hydrogen: [656.28, 486.14, 434.05, 410.17],
  helium: [667.815, 587.562, 501.568, 447.148, 706.519], neon: [640.225, 585.249, 650.653, 633.443, 614.306, 703.241, 626.650, 607.434, 621.728, 659.895, 692.947, 540.056] };
const linjefejl = Object.entries(NIST).filter(([id, l]) => STREGKODER[id].linjer.length !== l.length || l.some((nm, i) => Math.abs(STREGKODER[id].linjer[i][0] - nm) > 0.3));
tjek('stregkoderne passer med NIST (inden for 0,3 nm), og panelet siger det rigtige antal streger',
  !linjefejl.length && Object.keys(NIST).every((id) => PANEL[id].tal[1].startsWith(`${NIST[id].length} `)) && påSkala(380) === 0 && påSkala(780) === 1, JSON.stringify(linjefejl));

const iBånd = (id, fra, til) => STREGKODER[id].bånd.every(([a, b, s]) => a >= fra && b <= til && a < b && s <= 1);
tjek('fyrværkeriets salte har brede bånd (strontium 600-685 nm, barium 485-533, kobber 403-555), og atomernes egne streger er ved 460,7 og 553,5 nm',
  iBånd('strontium', 600, 685) && iBånd('barium', 485, 533) && iBånd('kobber', 403, 555) && STREGKODER.strontium.linjer[0][0] === 460.7 && STREGKODER.barium.linjer[0][0] === 553.5 && !STREGKODER.kobber.linjer.length);
tjek('"Sammenlign" siger det rigtige, panelet har højst fire spørgsmål og højst tre sætninger',
  sammenlign('helium', 'natrium').startsWith('To gule streger ligger tæt') && sammenlign('hydrogen', 'lithium').startsWith('Ingen af stregerne') && sammenlign('strontium', 'natrium').startsWith('Strontium har brede bånd') && KORT.length <= 4 && Object.values(PANEL).every((x) => sætningerI(x.tekst) <= 3));
// De mørke streger: kun linjer fra atomets laveste trin (og hydrogen i Solen), på samme plads som de lyse, og aldrig helium i sollyset
const medMørke = Object.entries(STREGKODER).filter(([, k]) => k.mørke);
const forkertMørk = medMørke.filter(([id, k]) => k.mørke.some(([nm]) => ![...(id === 'solen' ? [...STREGKODER.natrium.linjer, ...STREGKODER.hydrogen.linjer] : STREGKODER[k.salt].linjer)].some(([l]) => l === nm)));
tjek('de mørke streger ligger præcis, hvor natrium, lithium, kalium og hydrogen lyser, Solen har fem og ikke heliums, og "Sammenlign" siger, hvad der passer',
  medMørke.length === 4 && !forkertMørk.length && STREGKODER.solen.mørke.length === 5 && !STREGKODER.solen.mørke.some(([nm]) => Math.abs(nm - HELIUM_GUL) < 1)
  && sammenlign('solen', 'natrium') === 'Natrium passer med en af Solens mørke streger ✓' && sammenlign('hydrogen', 'solen') === 'Hydrogen: Alle fire streger passer ✓' && sammenlign('solen', 'helium').startsWith('Helium passer ikke her') && sammenlign('lithium', 'solen').startsWith('Ingen af de fem')
  && sammenlign('natrium', 'mørk-natrium').startsWith('Samme sted') && sammenlign('mørk-lithium', 'natrium').startsWith('Ingen af stregerne'), forkertMørk.map(([id]) => id).join());
tjek('Solens kant: hydrogens fire linjer og heliums gule ved 587,56 nm (NIST), 1,4 nm fra den nærmeste af natriums to',
  SOLKANT.length === 5 && STREGKODER.hydrogen.linjer.every((l) => SOLKANT.includes(l)) && HELIUM_GUL === 587.56 && Math.abs(Math.min(...NATRIUM_TO) - HELIUM_GUL - 1.43) < 0.01);
// Udfordringerne: linjerne mod NIST Handbook (rubidiums anden røde, 794,8 nm, er uden for skalaen), og svarene passer med stregkoderne
const RB = [780.027, (420.180 + 421.553) / 2], CS = [455.528, 459.317];
const nær = (id, l) => STREGKODER[id].linjer.length === l.length && l.every((nm, i) => Math.abs(STREGKODER[id].linjer[i][0] - nm) < 0.1);
const passerHelt = ['natrium', 'lithium', 'kalium', 'strontium', 'rubidium', 'cæsium', 'hydrogen'].map((id) => ['blandet', 'lilla'].map((g) => (sammenlign(id, g).endsWith('✓') ? 1 : 0)).join(''));
tjek('udfordringerne: rubidium og cæsium passer med NIST, kun natrium og lithium passer i blandingen, kun rubidium i det ukendte, og hver har tre svar og ét rigtigt',
  nær('rubidium', RB) && nær('lilla', RB) && nær('cæsium', CS) && passerHelt.join() === '10,10,00,00,01,00,00' && UDFORDRINGER.length === 3
  && UDFORDRINGER.every((u) => u.svar.length === 3 && u.svar.filter((s) => s.rigtig).length === 1 && u.svar.every((s) => s.rigtig || s.nej.startsWith('Nej')) && sætningerI(u.tekst) <= 3), passerHelt.join());
// "Vil du vide mere?" og "Ærligt talt": kun det, der står foran sprækken. Skalaen og stregernes bredde er altid med, og gåderne røber intet
const tekster = [...Object.keys(PANEL), 'trin'].map((id) => ({ id, m: mereOm(id), æ: ærligtOm(id) }));
const forLange = tekster.filter(({ m, æ }) => m.length > 2 || æ.length > 3 || antalOrd(m.join(' ')) > 100 || antalOrd(æ.join(' ')) > 150 || [...m, ...æ].some((t) => /undefined|null/.test(t)));
const alt = (id) => [...mereOm(id), ...ærligtOm(id)].join(' ');
tjek('"Vil du vide mere?" og "Ærligt talt" er korte ved hver ting, har altid skalaen og stregernes bredde, viser kun det valgte stofs tal, og det blandede salt røber ikke svaret',
  !forLange.length && tekster.every(({ m, æ }) => m[0].includes('380 nm') && æ.some((t) => t.includes('Stregerne er tegnet bredere')) && æ.some((t) => t.includes('skalaen jævn')))
  && alt('natrium').includes('589,0') && !alt('natrium').includes('670,8') && !/natrium|lithium/i.test(alt('blandet')) && FALD.every((f) => alt('trin').includes(`${String(f.nm.toFixed(1)).replace('.', ',')} nm fra trin ${f.fra}`)), forLange.map((x) => x.id).join());
// ---------- I browseren ----------
const b = await chromium.launch({ args: ARGS });
const fejl = [];
async function åbn(valg) {
  const side = await (await b.newContext({ deviceScaleFactor: 1, ...valg })).newPage();
  side.setDefaultTimeout(12000);
  side.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
  side.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
  await side.goto(`${ADRESSE}/?test&forloebstart#lys`);
  await side.waitForFunction(() => atomlabTest.lys?.forløb.kører() === 'stregkode', null, { timeout: 20000, polling: 100 });
  // Turen kører, før bordet er hentet. Først når det er klar, har tingene en plads (2. januar 2027: "reading 'punkt'")
  await side.waitForFunction(() => atomlabTest.lys.ting().length > 0, null, { timeout: 20000, polling: 100 });
  return side;
}
const vent = (side, f, x) => side.waitForFunction(f, x, { timeout: 15000, polling: 100 }).then(() => true, () => false);
const spol = (side, sek) => side.evaluate((s) => atomlabTest.lys.spol(s), sek);
const fase = (side, f) => vent(side, (x) => atomlabTest.lys.forløb.fase() === x, f);
// Kameraet skal stå stille, før pladser på skærmen læses
const stille = async (side) => { await side.evaluate(async () => { window.scene3d ??= await import('/js/scene3d.js'); }); await vent(side, () => !window.scene3d.fokusKører()); };
// (Kameraet driver ca. 0,002 rad det første sekund, fordi menuens drejning klinger af. Et træk på 100 px drejer over 0,2.)
const vinkel = (side) => side.evaluate(() => window.scene3d.verden.styring.getAzimuthalAngle());
const pladser = (side, id, slags) => side.evaluate(([i, s]) => [atomlabTest.lys.plads(i), atomlabTest.lys.mål(s)], [id, slags]);

// Pc med musen
let p = await åbn({ viewport: { width: 1280, height: 800 } });
await stille(p);
const før = await vinkel(p);
let [fra, til] = await pladser(p, 'lithium', 'salt');
await p.mouse.move(fra.x, fra.y);
await p.mouse.down();
await p.mouse.move(fra.x + 40, fra.y - 30, { steps: 3 });
const undervejs = await p.evaluate(() => atomlabTest.lys.trækker());
await p.mouse.move(til.x, til.y, { steps: 6 });
await p.mouse.up();
await spol(p, 2);
const efter = await p.evaluate(() => atomlabTest.lys.bord());
tjek('trin 1, musen: lithium trækkes hen i flammen, falder på plads, og kameraet drejer ikke med',
  undervejs === 'lithium' && efter.iFlammen === 'lithium' && Math.abs((await vinkel(p)) - før) < 0.01, JSON.stringify({ undervejs, iFlammen: efter.iFlammen, før, nu: await vinkel(p) }));
// Et slip midtvejs: skeen glider hjem, og der kommer et vink
[fra, til] = await pladser(p, 'kalium', 'salt');
await p.mouse.move(fra.x, fra.y);
await p.mouse.down();
await p.mouse.move(fra.x + 120, fra.y - 20, { steps: 4 });
await p.mouse.up();
await spol(p, 2);
const sluppet = await p.evaluate(() => ({ salt: atomlabTest.lys.bord().salt, trækker: atomlabTest.lys.trækker(), vink: document.querySelector('#lys .forløb-linje').textContent.includes('helt hen i flammen') }));
tjek('slippes saltet ved siden af flammen, glider det hjem, og linjen giver et vink', sluppet.salt === 'lithium' && !sluppet.trækker && sluppet.vink, JSON.stringify(sluppet));
// Et kort tryk gør det samme som et træk, og et træk ved siden af tingene drejer kameraet
[fra] = await pladser(p, 'kalium', 'salt');
await p.mouse.click(fra.x, fra.y);
await spol(p, 2);
const tryk = await p.evaluate(() => atomlabTest.lys.bord().iFlammen);
const v0 = await vinkel(p);
await p.mouse.move(1000, 420);
await p.mouse.down();
await p.mouse.move(1120, 420, { steps: 5 });
await p.mouse.up();
const drejet = await vent(p, (x) => Math.abs(window.scene3d.verden.styring.getAzimuthalAngle() - x) > 0.02, v0);
tjek('et tryk på kalium lægger det i flammen, og et træk ved siden af tingene drejer kameraet', tryk === 'kalium' && drejet, JSON.stringify({ tryk, drejet }));
await p.click('#lys .forløb-linje button:text-is("Natrium")');
await spol(p, 2);
tjek('tre salte i flammen giver "Så" i trin 1', await fase(p, 'så') && (await p.evaluate(() => atomlabTest.lys.prøvet().length)) === SALTE.length);

// Trin 2: regnbuen først, så natriums ene streg
await p.click('#lys .fl-næste');
await vent(p, () => atomlabTest.lys.trin() === 'prisme');
const mørke = await p.evaluate(() => { const x = atomlabTest.lys.bord(); atomlabTest.lys.spol(6); const y = atomlabTest.lys.bord(); return { start: x.front, vist: y.vist, væg: y.væg, flader: y.flader, koder: atomlabTest.lys.koder().length }; });
await stille(p);
[fra, til] = await pladser(p, 'flamme', 'kilde');
await p.mouse.move(fra.x, fra.y);
await p.mouse.down();
await p.mouse.move((fra.x + til.x) / 2, (fra.y + til.y) / 2, { steps: 4 });
await p.mouse.move(til.x, til.y, { steps: 4 });
await p.mouse.up();
await spol(p, 4);
const streg = await p.evaluate(() => ({ bord: atomlabTest.lys.bord(), koder: atomlabTest.lys.koder(), tavle: document.querySelectorAll('#lysTavle [data-kode="natrium"] i').length }));
tjek('trin 2: lampen folder hele regnbuen ud, og flammen trukket hen foran sprækken giver natriums ene streg på tavlen og "Så"',
  mørke.start < 0.9 && mørke.vist === 'lampe' && mørke.væg > 0.9 && mørke.flader > 30 && !mørke.koder && streg.bord.vist === 'natrium' && streg.koder.join() === 'natrium' && streg.tavle === 1 && await fase(p, 'så'), JSON.stringify({ mørke, streg: { ...streg, bord: streg.bord.vist } }));

// Trin 3: "Næste ›" før handlingen viser det hele, og tavlen får tre stregkoder
await p.click('#lys .fl-næste');
await vent(p, () => atomlabTest.lys.trin() === 'koder');
await p.click('#lys .forløb-linje button:text-is("Lithium")');
await spol(p, 4);
await p.click('#lys .forløb-linje button:text-is("Rør med hydrogen")');
await spol(p, 4);
const koder = await p.evaluate(() => [...document.querySelectorAll('#lysTavle .lys-kode')].map((k) => `${k.dataset.kode} ${k.querySelectorAll('i').length}`));
tjek('trin 3: natrium, lithium og hydrogen står på tavlen med 1, 2 og 4 streger, og trinet er i "Så"', koder.join() === 'natrium 1,lithium 2,hydrogen 4' && await fase(p, 'så'), koder.join());
// Trin 4: Solens kant. Et slip ved siden af giver et vink, hydrogen trækkes op under Solens streger, og natrium lægges med et tryk
await p.click('#lys .fl-næste');
await vent(p, () => atomlabTest.lys.trin() === 'solkant');
await spol(p, 6);
const kasse = (sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const trækKode = async (id, x, y) => {
  const k = await kasse(`[data-lys-kode="${id}"]`);
  await p.mouse.move(k.x, k.y);
  await p.mouse.down();
  await p.mouse.move((k.x + x) / 2, (k.y + y) / 2, { steps: 3 });
  await p.mouse.move(x, y, { steps: 3 });
  await p.mouse.up();
};
const felt = await kasse('#lysSolFelt');
await trækKode('hydrogen', felt.x, felt.y - 200);
const forbi = await p.evaluate(() => ({ ...atomlabTest.lys.sol(), vink: document.querySelector('#lys .forløb-linje').textContent.includes('helt op under Solens streger') }));
await trækKode('hydrogen', felt.x, felt.y);
const brint = await p.evaluate(() => ({ ...atomlabTest.lys.sol(), H: document.querySelectorAll('#lysSolStreger em').length, bord: atomlabTest.lys.bord().åben }));
await p.click('[data-lys-kode="natrium"]');
const salt = await p.evaluate(() => { const lup = document.getElementById('lysLup'); const x = [...lup.querySelectorAll('i')].map((i) => parseFloat(i.style.left)); const ud = { lup: !lup.hidden, x, helium: document.getElementById('lysSolStreger').textContent.includes('Helium') }; atomlabTest.lys.spol(3); return ud; });
tjek('trin 4: væggen er åben, et slip ved siden af giver et vink, og hydrogens fire streger passer med Solens',
  !forbi.valgt && forbi.vink && brint.valgt === 'hydrogen' && brint.H === 5 && brint.bord === 1 && brint.korona > 1, JSON.stringify({ forbi, brint }));
tjek('trin 4: luppen viser natriums to streger ved siden af Solens gule, og først i "Så" står der helium ved den',
  salt.lup && salt.x.length === 3 && salt.x[1] - salt.x[0] > 20 && !salt.helium && await fase(p, 'så') && await vent(p, () => { atomlabTest.lys.spol(0.1); return document.getElementById('lysSolStreger').textContent.includes('Helium'); }), JSON.stringify(salt));
await p.click('#lys .fl-næste');
const slut = await fase(p, 'slut');
const kort = await læsSlutKort(p, 'lys');
await p.click('#lys .tur-slut .fl-vej.primær');
tjek('"Det så du" viser kernesætningen og tre veje, og "Leg med stregkoderne" giver laboratoriet med tavlen',
  slut && kort.ok && kort.tekst.includes('sender sine egne farver ud, som en stregkode') && kort.veje.length === 3 && kort.veje.includes('Prøv en udfordring: Det blandede salt ›')
  && await vent(p, () => !atomlabTest.lys.forløb.kører() && document.getElementById('lysSol').hidden && atomlabTest.lys.bord().åben === 0 && !atomlabTest.lys.sol().åben && !document.getElementById('lysTavle').hidden && document.querySelector('#lys .venstre-panel').offsetWidth > 0), JSON.stringify(kort));
// Laboratoriet: hele bordet, fyrværkeriet, og "Sammenlign" med knapperne
const lab = await p.evaluate(() => {
  const l = atomlabTest.lys, ud = { ting: l.ting().length };
  l.vælgSalt('strontium');
  l.spol(4);
  Object.assign(ud, { vist: l.bord().vist, flader: l.bord().flader, raket: l.fyrværkeri().kører, bånd: document.querySelectorAll('#lysTavle [data-kode="strontium"] u').length, titel: document.getElementById('lysTitel').textContent, tavle: document.querySelectorAll('#lysTavle .lys-kode').length });
  l.spol(4);
  return { ...ud, slukket: !l.fyrværkeri().kører };
});
tjek('laboratoriet: seks salte og seks kilder på bordet, strontium giver sine bånd på væggen og tavlen, og raketten slukker igen',
  lab.ting === 12 && lab.vist === 'strontium' && lab.flader > 30 && lab.raket && lab.slukket && lab.bånd === 5 && lab.titel === 'Strontium' && lab.tavle === 4, JSON.stringify(lab));
await p.click('#lysSamlKnap');
await p.click('#lys .lys-stoffer summary');
await p.click('[data-lys-gas="helium"]');
await spol(p, 4);
await stille(p);
const saml = await p.evaluate(() => {
  const l = atomlabTest.lys, s = document.getElementById('lysSaml').getBoundingClientRect();
  return { ...l.saml(), tavle: document.getElementById('lysTavle').hidden, rør: document.querySelector('[data-lys-kilde="roer"]').classList.contains('valgt'), gemt: [...document.querySelectorAll('.lys-mærke:not([hidden])')].filter((m) => m.getBoundingClientRect().top < s.bottom - 1).map((m) => m.textContent) };
});
await p.click('[data-saml="1"]');
const næste = await p.evaluate(() => { const l = atomlabTest.lys, a = l.saml(); l.vælgSalt('natrium'); l.spol(4); return { a, b: l.saml() }; });
tjek('"Sammenlign": helium øverst og strontium (det forrige) nederst, › bladrer, det nye lys rykker det gamle ned, og intet navn er gemt bag feltet',
  saml.til && saml.over === 'helium' && saml.under === 'strontium' && saml.tavle && saml.rør && !saml.gemt.length && næste.a.over === 'helium' && næste.a.under !== 'strontium' && næste.b.over === 'natrium' && næste.b.under === 'helium' && næste.b.svar.startsWith('To gule'), JSON.stringify({ saml, næste }));
// De mørke streger: lampen trækkes hen bag natriumflammen, regnbuen kommer først, og så den mørke streg og mærket
await p.click('#lysSamlKnap');
await stille(p);
[fra, til] = await p.evaluate(() => [atomlabTest.lys.plads('lampe'), atomlabTest.lys.mål('kilde', 'lampe')]);
await p.mouse.move(fra.x, fra.y);
await p.mouse.down();
await p.mouse.move((fra.x + til.x) / 2, (fra.y + til.y) / 2, { steps: 4 });
await p.mouse.move(til.x, til.y, { steps: 4 });
await p.mouse.up();
const mørk = await p.evaluate(() => {
  const l = atomlabTest.lys, nu = () => { const { vist, mørk, bag, plads, iFlammen } = l.bord(); return [vist, mørk, bag, plads, iFlammen].join(); };
  l.spol(2.2);
  const først = [l.bord().vist, l.bord().mørk ?? 'hel'].join();
  l.spol(4);
  const ud = { først, nu: nu(), koder: l.koder().slice(-2).join(), hul: l.hul(), titel: document.getElementById('lysTitel').textContent, streger: document.querySelectorAll('#lysTavle [data-kode="mørk-natrium"] i.mørk').length };
  l.vælgSalt('lithium');
  l.spol(4);
  Object.assign(ud, { lithium: nu(), hul2: l.hul() });
  l.vælgSalt('strontium');
  l.spol(5);
  ud.strontium = nu();
  return ud;
});
tjek('lampen trækkes hen bag den gule flamme: først hele regnbuen, så natriums mørke streg med et mærke, lithium flytter den, og strontium sender lampen væk',
  mørk.først === 'lampe,hel' && mørk.nu === 'lampe,mørk-natrium,true,flamme,natrium' && mørk.koder.endsWith(',mørk-natrium') && mørk.hul === 'Her mangler natriums farve' && mørk.titel === 'Lampen bag flammen' && mørk.streger === 1
  && mørk.lithium === 'lampe,mørk-lithium,true,flamme,lithium' && mørk.hul2.includes('lithiums') && mørk.strontium.startsWith('strontium,,false'), JSON.stringify(mørk));
// Kortet kan gøre det for én, og et tryk på "Lampen" giver den hele regnbue igen
await p.click('[data-lys-kort="lysMørke"]');
await p.click('.hk-link:visible');
const viaKort = await p.evaluate(() => { const l = atomlabTest.lys; l.spol(6); const a = l.bord().mørk; document.querySelector('[data-lys-kilde="lampe"]').click(); l.spol(4); return [a, l.bord().vist, l.bord().mørk, l.hul()].join(); });
tjek('"Hvorfor er der mørke linjer i sollyset?" har "Se det ske", som stiller lampen bag flammen, og "Lampen" giver hele regnbuen igen', viaKort === 'mørk-natrium,lampe,,', viaKort);
// Solens lys: strålen, de fem mørke streger, og "Sammenlign" med natrium og hydrogen. Ingen mærker røber, hvad stregerne er
await p.click('#lysSamlKnap');
const solen = await p.evaluate(() => {
  const l = atomlabTest.lys, ud = {};
  l.vælgSalt('natrium');
  l.spol(5);
  document.querySelector('[data-lys-kilde="solen"]').click();
  l.spol(5);
  Object.assign(ud, { vist: l.bord().vist, stråle: l.bord().solstråle, natrium: l.saml().svar, mørke: document.querySelectorAll('.lys-saml-over i.mørk').length, hul: l.hul(), titel: document.getElementById('lysTitel').textContent, valgt: document.querySelector('[data-lys-kilde="solen"]').classList.contains('valgt') });
  l.vælgKilde('roer');
  l.spol(5);
  l.vælgKilde('solen');
  l.spol(5);
  return { ...ud, hydrogen: l.saml().svar };
});
tjek('Solens lys: strålen tændes, fem mørke streger, og natrium og hydrogen passer i "Sammenlign"',
  solen.vist === 'solen' && solen.stråle === 1 && solen.mørke === 5 && !solen.hul && solen.titel === 'Solens lys' && solen.valgt && solen.natrium.startsWith('Natrium passer') && solen.hydrogen.startsWith('Hydrogen: Alle fire'), JSON.stringify(solen));
// Udfordringerne: musen trækker det blandede salt hen i flammen, og resten går med knapperne
const udf = () => p.evaluate(() => ({ ...atomlabTest.lys.udf(), til: atomlabTest.lys.saml().til, svar: atomlabTest.lys.saml().svar, ting: atomlabTest.lys.ting().length, koder: atomlabTest.lys.koder(), spørg: document.getElementById('lysUdfTop').hidden ? '' : document.getElementById('lysUdfSpørg').textContent }));
const spolFrem = (s) => p.evaluate((x) => atomlabTest.lys.spol(x), s);
const svarNr = (i) => p.evaluate((n) => document.querySelectorAll('#lysUdfSvar button')[n].click(), i);
await p.click('#lysSamlKnap');
await p.evaluate(() => { document.getElementById('lysUdfListe').closest('details').open = true; });
await p.click('[data-lys-udf="blanding"]');
await stille(p);
await spolFrem(1);
const u0 = await udf();
{
  const [fra, til] = await p.evaluate(() => [atomlabTest.lys.plads('blandet'), atomlabTest.lys.mål('salt')]);
  await p.mouse.move(fra.x, fra.y);
  await p.mouse.down();
  await p.mouse.move((fra.x + til.x) / 2, (fra.y + til.y) / 2, { steps: 4 });
  await p.mouse.move(til.x, til.y, { steps: 4 });
  await p.mouse.up();
}
await spolFrem(5);
await svarNr(1);
const u1 = await udf();
await p.evaluate(() => atomlabTest.lys.vælgSalt('lithium'));
await spolFrem(5);
const u2 = await udf();
await svarNr(0);
await spolFrem(12);
const u3 = await udf();
tjek('det blandede salt: skålen kommer på bordet, trækkes hen i flammen, et forkert svar siger hvorfor, lithium passer, og det rigtige svar giver kortet',
  u0.skål.join() === 'blandet' && u0.til && u0.spørg.includes('to grundstoffer') && u0.svar.startsWith('Træk det blandede') && u1.koder.includes('blandet') && u1.svar.startsWith('Nej') && !u1.løst && u2.svar === 'Lithium: Begge streger passer ✓'
  && u3.klaret.join() === 'blanding' && u3.kort?.titel === 'Natrium og lithium ✓' && u3.kort.veje.join() === 'Næste udfordring ›,Leg videre', JSON.stringify([u0, u1, u2, u3]));
await p.click('.færdig-kort .knap.primær');
await p.evaluate(() => atomlabTest.lys.vælgSalt('lilla'));
await spolFrem(5);
await svarNr(0);
const l1 = await udf();
await svarNr(2);
await spolFrem(6);
const l2 = await udf();
await p.click('.færdig-kort .knap.primær');
await spolFrem(1);
const s1 = await udf();
await svarNr(1);
await spolFrem(14);
const s2 = { ...(await udf()), hul: await p.evaluate(() => atomlabTest.lys.hul()) };
tjek('den lilla flamme og natrium i sollyset: "Næste udfordring" skifter skålen ud, svaret stiller selv sollyset frem og viser stregen, og den sidste har kun "Leg videre"',
  l1.skål.join() === 'lilla' && l1.svar.startsWith('Nej. Kalium') && l2.kort?.titel === 'Rubidium ✓' && s1.id === 'sollys' && !s1.skål.length && !s1.koder.includes('lilla') && !s1.svar.includes('gul')
  && s2.kort?.titel === 'Der er natrium i Solen ✓' && s2.kort.veje.join() === 'Leg videre' && s2.hul === 'Her mangler natriums farve' && s2.klaret.length === 3, JSON.stringify([l1, l2, s1, s2]));
await p.click('.færdig-kort .knap.primær');
const u4 = await udf();
await p.click('[data-lys-udf="lilla"]');
await p.evaluate(() => atomlabTest.lys.vælgSalt('lilla'));
await spolFrem(5);
await p.click('#lysUdfLuk');
await spolFrem(1);
const u5 = { ...(await udf()), salt: await p.evaluate(() => atomlabTest.lys.bord().salt) };
tjek('"Leg videre" og × rydder udfordringen: ingen skål, intet salt i flammen, og bordet har sine 12 ting igen',
  !u4.id && !u4.kort && !u4.til && !u5.id && !u5.skål.length && !u5.salt && u5.ting === 12 && !u5.koder.includes('lilla') && !u5.spørg, JSON.stringify([u4, u5]));
await p.evaluate(() => { atomlabTest.lys.startUdf('blanding'); atomlabTest.lys.vælgSalt('blandet'); atomlabTest.lys.spol(4); });
const forfra = await p.evaluate(() => { document.getElementById('lysForfra').click(); const l = atomlabTest.lys, a = { ...l.saml(), koder: l.koder().length, skjult: document.getElementById('lysSaml').hidden }; l.startTur(); const t = l.ting(); document.querySelector('#lys .forløb-linje'); return { a, tur: [t.length, l.trin()] }; });
tjek('"Forfra" rydder stregkoderne og "Sammenlign", og i turen står kun de tre salte på bordet', !forfra.a.til && forfra.a.skjult && !forfra.a.over && !forfra.a.koder && !(await udf()).skål.length && !(await udf()).klaret.length && forfra.tur.join() === '3,salte', JSON.stringify(forfra));
await p.context().close();
p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
await p.goto(`${ADRESSE}/?test#lys`);
await vent(p, () => atomlabTest.lys?.synlig());
const skygger = await p.evaluate(() => {
  const l = atomlabTest.lys, antal = () => l.bord().skygger;
  l.spol(4);
  const tal = [antal()];
  l.spol(1);
  tal.push(antal());
  l.vælgSalt('kalium');
  l.spol(1);
  return [...tal, antal()];
});
tjek('lampens skygger regnes kun igen, når noget flytter sig på bordet', skygger[0] === skygger[1] && skygger[2] > skygger[1], skygger.join());
await p.context().close();

// Tablet med en finger: et træk, og et skærmskift midt i et træk
p = await åbn({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
await stille(p);
const cdp = await p.context().newCDPSession(p);
const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const v1 = await vinkel(p);
[fra, til] = await pladser(p, 'natrium', 'salt');
await finger('touchStart', fra.x, fra.y);
for (const k of [0.25, 0.5, 0.75, 1]) await finger('touchMove', fra.x + (til.x - fra.x) * k, fra.y + (til.y - fra.y) * k);
await finger('touchEnd');
await spol(p, 2);
const medFinger = await p.evaluate(() => atomlabTest.lys.bord().iFlammen);
tjek('tablet, en finger: natrium trækkes hen i flammen, og kameraet drejer ikke med', medFinger === 'natrium' && Math.abs((await vinkel(p)) - v1) < 0.01, JSON.stringify({ medFinger, v1, nu: await vinkel(p) }));
[fra] = await pladser(p, 'kalium', 'salt');
await finger('touchStart', fra.x, fra.y);
await finger('touchMove', fra.x + 60, fra.y - 40);
const midt = await p.evaluate(() => ({ id: atomlabTest.lys.trækker(), styring: window.scene3d.verden.styring.enabled }));
await p.evaluate(() => { location.hash = '#'; });
await vent(p, () => atomlabTest.aktiv() === 'menu');
const ryddet = await p.evaluate(() => { const l = atomlabTest.lys; return { trækker: l.trækker(), styring: window.scene3d.verden.styring.enabled, trin: l.trin(), kører: l.forløb.kører(), synlig: l.synlig(), opdateres: l.opdateres(), linjer: document.querySelectorAll('.forløb-linje').length }; });
await finger('touchEnd');
tjek('et skærmskift midt i et træk slipper tingen, slår styringen til igen og rydder turen og bordet op',
  midt.id === 'kalium' && !midt.styring && !ryddet.trækker && ryddet.styring && !ryddet.trin && !ryddet.kører && !ryddet.synlig && !ryddet.opdateres && !ryddet.linjer, JSON.stringify({ midt, ryddet }));

// Linket fra Solen starter turen (også når den er taget før). Så trin 4 med en finger, "‹" og et skærmskift midt i et træk
await p.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('stregkode', 'taget'); (await import('/js/gaa.js')).åbnFænomen('solsystem', 'solen'); });
await vent(p, () => document.querySelector('#solsystemTekst .side-videre [data-forloeb="stregkode"]'));
await åbnTekst(p);
await p.click('#solsystemTekst .side-videre [data-forloeb="stregkode"]');
const fraSolen = await vent(p, () => atomlabTest.aktiv() === 'lys' && atomlabTest.lys.forløb.kører() === 'stregkode');
const kilde = (f) => readFileSync(new URL(`../js/kosmos/${f}.js`, import.meta.url), 'utf8');
tjek('"Hvordan ved vi, hvad Solen er lavet af?" ved Solen starter turen, Formørkelser har det samme link, og helium linker til delen',
  fraSolen && kilde('formoerkelser').includes("forløb('lys', 'stregkode'") && LAG.He.se.includes('lys'), String(fraSolen));
await p.evaluate(() => document.querySelectorAll('#lys .fl-prik')[3].click());
await vent(p, () => atomlabTest.lys.trin() === 'solkant');
await spol(p, 6);
await stille(p);
const midten = (sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const mål4 = await midten('#lysSolFelt');
const trækFinger = async (id, k1) => {
  const k = await midten(`[data-lys-kode="${id}"]`);
  await finger('touchStart', k.x, k.y);
  for (const t of [0.3, 0.6, 1].filter((x) => x <= k1)) await finger('touchMove', k.x + (mål4.x - k.x) * t, k.y + (mål4.y - k.y) * t);
};
const v4 = await vinkel(p);
await trækFinger('hydrogen', 1);
await finger('touchEnd');
const lagt = await p.evaluate(() => atomlabTest.lys.sol());
tjek('trin 4 med en finger: hydrogens kort trækkes op under Solens streger, og kameraet drejer ikke med', lagt.valgt === 'hydrogen' && !lagt.løs && Math.abs((await vinkel(p)) - v4) < 0.01, JSON.stringify(lagt));
await p.click('#lys .forløb-linje .fl-tilbage');
await vent(p, () => atomlabTest.lys.trin() === 'koder');
const tilbage = await p.evaluate(() => { atomlabTest.lys.spol(4); return { sol: atomlabTest.lys.sol(), væg: atomlabTest.lys.bord().åben, skjult: document.getElementById('lysSol').hidden, vist: atomlabTest.lys.bord().vist }; });
tjek('"‹" fra trin 4 lukker væggen, og natriums streg står på den igen', !tilbage.sol.åben && !tilbage.sol.valgt && tilbage.væg === 0 && tilbage.skjult && tilbage.vist === 'natrium', JSON.stringify(tilbage));
await p.evaluate(() => document.querySelectorAll('#lys .fl-prik')[3].click());
await vent(p, () => atomlabTest.lys.trin() === 'solkant');
await spol(p, 5);
await trækFinger('natrium', 0.6);
const holdt = await p.evaluate(() => ({ løs: atomlabTest.lys.sol().løs, kort: document.querySelectorAll('.lys-sol-kode.løs').length }));
await p.evaluate(() => { location.hash = '#'; });
await vent(p, () => atomlabTest.aktiv() === 'menu');
await finger('touchEnd');
const væk = await p.evaluate(() => { const l = atomlabTest.lys; return { ...l.sol(), kort: document.querySelectorAll('.lys-sol-kode.løs').length, væg: l.bord().åben, trin: l.trin(), skjult: document.getElementById('lysSol').hidden, styring: window.scene3d.verden.styring.enabled }; });
tjek('et skærmskift midt i trin 4 fjerner kortet under fingeren og lukker væggen', holdt.løs === 'natrium' && holdt.kort === 1 && !væk.løs && !væk.kort && !væk.åben && !væk.væg && !væk.trin && væk.skjult && væk.styring, JSON.stringify({ holdt, væk }));
await p.context().close();

// Telefon på langs: højre panel starter foldet i laboratoriet, og navnene i scenen står ikke oven i hinanden
p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
await p.goto(`${ADRESSE}/?test#lys`);
await vent(p, () => atomlabTest.lys?.synlig());
await stille(p);
const lav = await p.evaluate(() => {
  const ud = { foldet: document.getElementById('lys').classList.contains('skjul-højre'), oveni: [], antal: 0 };
  const ALLE = ['natrium', 'lithium', 'kalium', 'strontium', 'barium', 'kobber'];
  for (const [salt, kilde] of [['natrium', 'lampe'], ['natrium', 'roer'], ['lithium', 'flamme'], ['kalium', 'helium'], ['strontium', 'neon'], ['barium', 'flamme'], ['kobber', 'lampe'], ['kobber', 'flamme'], ['natrium', 'solen'], ['natrium', 'bag']]) {
    atomlabTest.lys.vælgSalt(salt);
    if (kilde === 'bag') atomlabTest.lys.bagFlammen(salt);
    else atomlabTest.lys.vælgKilde(kilde);
    atomlabTest.lys.spol(kilde === 'bag' ? 7 : 3);
    const vindue = document.getElementById('lysVindue').getBoundingClientRect();
    const m = [...document.querySelectorAll('.lys-mærke:not([hidden])')].map((x) => ({ navn: x.textContent, r: x.getBoundingClientRect() }));
    ud.antal = Math.max(ud.antal, m.length);
    for (const x of m) {
      const id = ALLE.find((s) => x.navn.endsWith(s));
      if (!id) continue;
      const midt = (x.r.left + x.r.right) / 2, skål = (s) => Math.abs(atomlabTest.lys.plads(s).x - midt);
      if (ALLE.some((s) => s !== id && s !== salt && skål(s) < skål(id))) ud.oveni.push(`${salt} ${kilde}: ${x.navn} står under en anden skål`);
    }
    m.forEach((x, i) => {
      const tavle = document.getElementById('lysTavle').getBoundingClientRect();
      if (x.r.left < tavle.right && x.r.top < tavle.bottom) ud.oveni.push(`${salt} ${kilde}: ${x.navn} dækker tavlen`);
      if (x.r.bottom > vindue.bottom || x.r.right > vindue.right || x.r.left < vindue.left) ud.oveni.push(`${salt} ${kilde}: ${x.navn} uden for`);
      for (const y of m.slice(i + 1)) if (x.r.left < y.r.right && y.r.left < x.r.right && x.r.top < y.r.bottom && y.r.top < x.r.bottom) ud.oveni.push(`${salt} ${kilde}: ${x.navn} og ${y.navn}`);
    });
  }
  return ud;
});
const lavUdf = await p.evaluate(() => {
  const l = atomlabTest.lys, fejl = [];
  for (const id of ['blanding', 'lilla', 'sollys']) {
    l.startUdf(id);
    l.spol(2);
    const v = document.getElementById('lysVindue').getBoundingClientRect(), felt = document.getElementById('lysSaml').getBoundingClientRect();
    if (felt.right > v.right || felt.bottom > v.top + 0.62 * v.height) fejl.push(`${id}: feltet fylder for meget`);
    for (const k of document.querySelectorAll('#lysUdfSvar button, #lysUdfLuk')) {
      const r = k.getBoundingClientRect();
      if (r.height < 43.5 || k.scrollWidth > k.clientWidth + 1) fejl.push(`${id}: ${k.textContent} er for lille`);
      for (const x of [r.left + 3, r.right - 3]) if (document.elementFromPoint(x, r.top + r.height / 2) !== k) fejl.push(`${id}: ${k.textContent} er dækket`);
    }
  }
  return fejl;
});
tjek('telefon på langs: spørgsmålet og svarene står inden for scenen, kan trykkes på og er ikke dækket af fanerne', !lavUdf.length, lavUdf.join(' | '));
tjek('telefon på langs: højre panel starter foldet, og navnene i scenen står hver for sig og ved deres egen skål', lav.foldet && lav.antal >= 4 && !lav.oveni.length, JSON.stringify(lav));

// "Elektronens trin" (PR 4): fra kortet, et tryk på stregen på væggen, faldet, alle fire, kortet og tilbage
const fald = FALD.map((f) => [f.nm, STREGKODER.hydrogen.linjer[f.streg][0], springNm(2, f.fra)]);
tjek('trinene: de fire fald har hydrogens fire streger og de samme bølgelængder som trappen i Kvantefysik', fald.every(([x, y, z]) => x === y && x === z) && UV_FALD === springNm(1, 2), JSON.stringify(fald));
p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })).newPage();
p.setDefaultTimeout(12000);
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fejl.push(m.type() + ': ' + m.text()); });
await p.goto(`${ADRESSE}/?test#lys`);
await vent(p, () => globalThis.atomlabTest?.lys?.synlig?.());
await p.click('[data-lys-kort="lysHvorfor"]');
await p.click('.hvorfor-kort .hk-link');
await spol(p, 5);
const valg = await p.evaluate(() => ({ ...atomlabTest.lys.dyk(), plads: atomlabTest.lys.bord().plads, felt: !document.getElementById('lysTrin').hidden, titel: document.getElementById('lysTitel').textContent, toner: !document.getElementById('lysToner').hidden, mere: document.getElementById('lysMere').textContent }));
tjek('trinene: kortet stiller røret med hydrogen frem og beder om at trykke på en streg', valg.fase === 'vælg' && valg.felt && valg.plads === 'roer' && valg.tekst.includes('Tryk på en af hydrogens fire streger')
  && valg.titel === 'Hydrogen' && !valg.toner && valg.mere.includes('Hydrogens streger'), JSON.stringify(valg));
await stille(p);
const rød = await p.evaluate(() => atomlabTest.lys.streg(656.3));
await p.mouse.click(rød.x, rød.y);
// Dykket: Sværmen er fremme, og kameraet kommer tættere på atomet hele vejen. Så toner den ud, og faldet begynder
const dyk = await p.evaluate(async () => {
  const { verden } = await import('/js/scene3d.js'), l = atomlabTest.lys;
  return [1.4, 0.7, 0.6].map((s) => { l.spol(s); return { ...l.dyk(), afstand: verden.kamera.position.distanceTo(verden.styring.target), mærker: document.querySelectorAll('.lys-trin-mærke:not([hidden])').length }; });
});
tjek('dykket: en sværm af atomer suser forbi, mens kameraet flyver hen til ét af dem', dyk.every((d) => d.fase === 'sværm' && d.sværm.synlig && d.sværm.antal >= 60 && d.mærker === 0 && d.tekst.startsWith('Ind i røret')) && dyk[0].afstand > dyk[1].afstand + 1 && dyk[1].afstand > dyk[2].afstand, JSON.stringify(dyk.map((d) => [d.fase, d.afstand, d.sværm, d.mærker])));
await spol(p, 1.9);
const løftet = await p.evaluate(() => ({ ...atomlabTest.lys.dyk(), toner: getComputedStyle(document.getElementById('lysToner')).visibility }));
await spol(p, 3);
const faldet = await p.evaluate(async () => ({ iKvante: (await import('/js/kvante/trappe.js')).lavTrappe({ prikker: 400 }).skyRadius(), ...atomlabTest.lys.dyk(), tal: document.getElementById('lysTal').textContent, prisme: atomlabTest.lys.ting().length, toner: document.getElementById('lysToner').offsetHeight >= 44 && getComputedStyle(document.getElementById('lysToner')).visibility === 'visible' && document.getElementById('lysTrin').contains(document.getElementById('lysToner')), ærligt: document.getElementById('lysErligt').textContent }));
tjek('trinene: et tryk på den røde streg på væggen dykker ind og løfter elektronen til trin 3', løftet.fase !== 'vælg' && løftet.synlig && løftet.trin === 3 && løftet.toner === 'hidden', JSON.stringify(løftet));
tjek('trinene: faldet til trin 2 tænder netop den røde streg, og panelet siger trinene og bølgelængden, og "Hvorfor er der trin?" kommer frem i feltet', faldet.trin === 2 && faldet.set.join() === '3' && faldet.styrke[3] > 0.9 && faldet.styrke.slice(0, 3).every((x) => x < 0.3) && faldet.tekst === 'Fra trin 3 til trin 2: rødt lys' && faldet.tal.includes('656,3 nm') && faldet.prisme === 0 && faldet.toner && faldet.ærligt.startsWith('Elektronens trin:'), JSON.stringify(faldet));
tjek('trinene: sværmen er væk, og atomet er tegnet mindst halvanden gang så stort som i Kvantefysik', !faldet.sværm.synlig && løftet.sværm.styrke === 0 && dyk[2].sky > 1.45 * faldet.iKvante, JSON.stringify([faldet.sværm, dyk[2].sky, faldet.iKvante]));
const alle = await p.evaluate(() => {
  for (const i of [2, 1, 0]) { document.querySelectorAll('#lysTrinValg button')[i].click(); atomlabTest.lys.spol(5.6); }
  return atomlabTest.lys.dyk();
});
tjek('trinene: når alle fire er set, kommer kortet med "✓" og vejen til Atomets toner', alle.set.length === 4 && alle.kort?.titel === 'Fire fald, fire farver ✓' && alle.kort.veje.some((x) => x.includes('Hvorfor er der trin?')), JSON.stringify(alle));
await p.click('.færdig-kort .knap.primær');
await spol(p, 2);
const hjemme = await p.evaluate(() => ({ dyk: atomlabTest.lys.dyk(), felt: document.getElementById('lysTrin').hidden, ting: atomlabTest.lys.ting().length, mærker: [...document.querySelectorAll('.lys-trin-mærke')].every((m) => m.hidden), skær: document.getElementById('lysDyk').classList.contains('til') }));
tjek('trinene: "Leg videre" går tilbage til hele bordet', !hjemme.dyk && hjemme.felt && hjemme.ting > 6 && hjemme.mærker && !hjemme.skær, JSON.stringify(hjemme));
// Midt i et fald: et andet valg i panelet og et skærmskift rydder op
const rydOp = await p.evaluate(async () => {
  const l = atomlabTest.lys, ud = {};
  l.startTrin(); l.spol(5); l.vælgFald(0); l.spol(2);
  ud.inde = [l.dyk().fase];
  document.querySelector('[data-lys-kilde="lampe"]').click();
  ud.lampe = [l.dyk(), l.bord().plads];
  l.startTrin(); l.spol(5); l.vælgFald(1); l.spol(5);
  ud.inde.push(l.dyk().fase, l.dyk().fald);
  // Den gamle skærm står, til den nye er hentet (visSkærm), så der ventes på skiftet og ikke en fast tid (900 ms var for
  // lidt under belastning, 24. december 2026). Lige efter skiftet skal der være ryddet op.
  location.hash = '#system';
  for (const t0 = performance.now(); atomlabTest.aktiv() !== 'system' && performance.now() - t0 < 60000;) await new Promise((f) => setTimeout(f, 20));
  ud.væk = [l.dyk(), l.synlig(), atomlabTest.aktiv()];
  return ud;
});
tjek('trinene: et valg i venstre panel eller et skærmskift midt i dykket eller et fald rydder op', rydOp.inde.join() === 'sværm,nær,løft' && rydOp.lampe[0] === null && rydOp.lampe[1] === 'lampe' && rydOp.væk[0] === null && !rydOp.væk[1] && rydOp.væk[2] === 'system', JSON.stringify(rydOp));
// Telefon på højkant: navnene og knapperne står inden for scenen og hver for sig
p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })).newPage();
p.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
await p.goto(`${ADRESSE}/?test#lys`);
await vent(p, () => globalThis.atomlabTest?.lys?.synlig?.());
await p.evaluate(() => { const l = atomlabTest.lys; l.startTrin(); l.spol(5); l.vælgFald(0); l.spol(5.5); });
await stille(p);
const smal = await p.evaluate(() => {
  atomlabTest.lys.spol(0.1);
  const v = document.getElementById('lysVindue').getBoundingClientRect(), fejl = [];
  const m = [...document.querySelectorAll('.lys-trin-mærke:not([hidden])'), document.getElementById('lysTrin')].map((x) => ({ navn: x.textContent.slice(0, 16), r: x.getBoundingClientRect() }));
  m.forEach((x, i) => {
    if (x.r.left < v.left || x.r.right > v.right || x.r.bottom > v.bottom + 1 || x.r.top < v.top) fejl.push(`${x.navn} uden for`);
    for (const y of m.slice(i + 1)) if (x.r.left < y.r.right && y.r.left < x.r.right && x.r.top < y.r.bottom && y.r.top < x.r.bottom) fejl.push(`${x.navn} og ${y.navn}`);
  });
  for (const k of document.querySelectorAll('#lysTrin button')) if (k.getBoundingClientRect().height < 43.5 || k.scrollWidth > k.clientWidth + 1) fejl.push(`${k.textContent} er for lille`);
  return { antal: m.length, fejl };
});
tjek('trinene, telefon på højkant: navnene, feltet og knapperne står inden for scenen og hver for sig', smal.antal === 5 && !smal.fejl.length, JSON.stringify(smal));

// "Reducer bevægelse": Ingen sværm, kun skæret og så atomet
const ro = await (await b.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
ro.on('pageerror', (e) => fejl.push('pageerror: ' + e.message));
await ro.goto(`${ADRESSE}/?test#lys`);
await vent(ro, () => globalThis.atomlabTest?.lys?.synlig?.());
const rolig = await ro.evaluate(() => {
  const l = atomlabTest.lys, set = new Set();
  l.startTrin(); l.spol(5); l.vælgFald(3);
  for (let i = 0; i < 40; i++) { l.spol(0.1); set.add(`${l.dyk().fase} ${l.dyk().sværm.synlig}`); }
  return { set: [...set], fald: l.dyk().set };
});
tjek('dykket med "reducer bevægelse": ingen sværm, og faldet virker som før', !rolig.set.some((x) => x.includes('sværm') || x.includes('true')) && rolig.set.some((x) => x.startsWith('nær')) && rolig.fald.includes(3), JSON.stringify(rolig));
await ro.close();

// Slutkortets vej "Prøv en udfordring" (telefon på højkant): Turen slutter, folden åbner, og kameraet er ved bordet og ikke ved Solen
await p.evaluate(async () => { (await import('/js/fremgang.js')).markérForløb('stregkode', 'taget'); atomlabTest.lys.startTur(); document.querySelectorAll('#lys .fl-prik')[3].click(); });
await vent(p, () => atomlabTest.lys.trin() === 'solkant');
await p.evaluate(() => { const l = atomlabTest.lys; l.spol(5); l.lægKode('hydrogen'); l.spol(3); l.lægKode('natrium'); l.spol(5); });
await fase(p, 'så');
await p.click('#lys .fl-næste');
await læsSlutKort(p, 'lys');
await p.click('#lys .tur-slut .fl-vej:has-text("Prøv en udfordring")');
tjek('slutkortet: "Prøv en udfordring" slutter turen og starter det blandede salt med folden åben og væggen lukket',
  await vent(p, () => { const l = atomlabTest.lys; l.spol(0.5); return l.udf().id === 'blanding' && l.udf().skål.join() === 'blandet' && l.saml().til && !l.forløb.kører() && document.getElementById('lysUdfListe').closest('details').open && l.bord().åben === 0 && document.getElementById('lys').scrollTop === 0; }));
// Værkstedet, fanen Fakta: "Dets lys" ved de fem på bordet, men ikke ved rubidium og cæsium (det ville røbe "Den lilla flamme")
const dets = await p.evaluate(async () => {
  const v = await (await import('/js/skaerme.js')).hentSkærm('vaerksted'), f = await import('/js/fremgang.js');
  return [1, 2, 3, 11, 19, 10, 37, 55].filter((nr) => { f.opdag(nr); v.åbnGrundstof(nr); return document.querySelector('#infoOm [data-gaa="lys"]'); });
});
tjek('Værkstedet: hydrogen, helium, lithium, natrium og kalium har linket "Find dets stregkode ›", og rubidium og cæsium har det ikke', dets.join() === '1,2,3,11,19', dets.join());
tjek('Hvordan fandt man ud af det?: kortet har vejen til Stjerneovnen', KORT[0].prøv?.[0] === 'stjerneovn');

tjek('ingen fejl i konsollen', !fejl.length, fejl.join(' | '));
await b.close();
console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
