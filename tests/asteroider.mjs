// Asteroidebæltet (docs/drejebog-asteroidebaeltet.md, A1: "Bæltet med rigtige baner").
// Uden browser: banefilerne (antal, sorteret efter H og delene), Ceres og Vesta under 0,01 AU fra JPL Horizons i 2026,
// Kirkwood-hullerne i data (3:1 under 5 % af naboerne), Jupiters takt (3,95 og 11,86 år, to møder pr. omgang),
// kuglen i "Saml dem alle" (ca. en tredjedel af Månen), trojanerne bliver ved Jupiter til 2100, og teksterne.
// I browseren: Asteroidebæltet står mellem Mars og Jupiter, shaderens plads passer med Node for 10 asteroider,
// sorteringen og skiltet ved 3:1, "Saml dem alle" med Månen i samme skala, "Drej med Jupiter" holder Jupiter stille,
// "Jupiters takt" (6 omgange mod 2 og de samme to mødesteder), stederne, overblikkets rigtige bælte og trykket ind,
// og ingen fejl i konsollen.
// Dykket (A2): nærfeltet (tætheden, fast frø, målets nabo 1,5-3 mio. km), afstandsteksterne, den gule ring, tælleren
// passer med afstanden, kameraet kommer aldrig ind i en klippe (vejen og zoom), den flydende midte (små tal tæt på),
// mærket for den næste klippe, "Som øjet ser", vejen ud, ROLIG (en toning) og oprydningen.
import { readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import * as B from '../js/data/asteroider/baner.js';
import { plads } from '../js/data/planeter.js';
import { SIDE, SIDER, TEKST } from '../js/data/sider/asteroider.js';
import * as K from '../js/data/asteroider/klipper.js';
import * as LT from '../js/data/levende-tal.js';

let ok = 0, dårlig = 0;
const tjek = (navn, bet, ekstra = '') => { if (bet) { ok++; console.log('OK  ', navn); } else { dårlig++; console.log('FEJL', navn, ekstra); } };
const GRAD = Math.PI / 180;
const mappe = new URL('../billeder/solsystem/asteroider/', import.meta.url);
const dele = B.DELE.map((d) => { const buf = readFileSync(new URL(d.fil, mappe)); return B.afkod(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), d.antal); });
const b = B.saml(dele);

// ---------- Uden browser ----------
{
  tjek(`banefilerne: ${b.antal} asteroider (${B.ANTAL.bælte} i bæltet og ${B.ANTAL.trojanere} trojanere), 13 byte hver`,
    b.antal === B.ANTAL.bælte + B.ANTAL.trojanere && b.antal > 75000 && B.DELE.every((d) => readFileSync(new URL(d.fil, mappe)).length === 13 * d.antal));
  let sorteret = true;
  for (let k = 1; k < b.antal; k++) if (b.H[k] < b.H[k - 1]) sorteret = false;
  tjek('sorteret efter H (de klareste først), og alle har H under 15 (gemt med 1/8)', sorteret && b.H[b.antal - 1] <= 15);
  const del01 = B.DELE[0].antal + B.DELE[1].antal;
  // (H er gemt med 1/8 i nøjagtighed, så 13,99 kan stå som 14)
  tjek('del 0 er de første 5.000, del 0 og 1 har H under 14 (tablet), del 2 H fra 14', B.DELE[0].antal === 5000 && b.H[del01 - 1] <= 14 && b.H[del01] >= 13.9 && b.H[del01 - 2000] < 14);
  tjek('Ceres, Vesta, Pallas og Hygiea står på deres plads i listen', ['ceres', 'vesta', 'pallas', 'hygiea'].every((id) => Math.abs(b.H[B.KENDTE[id].indeks] - B.KENDTE[id].H) < 0.07 && Math.abs(b.a[B.KENDTE[id].indeks] - B.KENDTE[id].a) < 1e-4));

  // JPL Horizons (500@10, ekliptikken J2000, AU), hentet 6. december 2026: 1. januar, 1. april, 1. juli, 1. oktober og 31. december 2026
  const JD = [2461041.5, 2461131.5, 2461222.5, 2461314.5, 2461405.5];
  const HORIZONS = {
    ceres: [[2.547982816654031, 1.287973113680162, -0.4286307219181571], [1.988854624028864, 1.978532129712638, -0.3037609505526122], [1.210535204990355, 2.462672831179135, -0.1450445109567379], [0.2813725133838046, 2.658391605875493, 0.03232486013678105], [-0.6725000555191889, 2.512991384515021, 0.2034302357064121]],
    vesta: [[1.100732664743188, -1.905243132346087, -0.07747073586010435], [1.904574619276218, -1.236036896469707, -0.1952225525324037], [2.333927918905410, -0.3068018792408029, -0.2750911065695052], [2.337998653116361, 0.6920728015208821, -0.3052379855356014], [1.957280553943640, 1.569465274256213, -0.2849217410188871]],
  };
  for (const id of ['ceres', 'vesta']) {
    const fejl = JD.map((j, n) => { const p = B.pladsAf(b, B.KENDTE[id].indeks, j - B.EPOKE); const h = HORIZONS[id][n]; return Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]); });
    tjek(`${id} passer med Horizons hele 2026 (under 0,01 AU, med 16 bit)`, Math.max(...fejl) < 0.01, fejl.map((x) => x.toFixed(5)).join(' '));
  }

  // Kirkwood-hullerne: antal i 0,01 AU om resonansen mod middel pr. 0,01 AU 0,03-0,08 AU på hver side (som lav_asteroider.py)
  const bælte = [];
  for (let k = 0; k < b.antal; k++) if (!b.trojaner[k]) bælte.push(b.a[k]);
  const tæl = (fra, til) => bælte.filter((a) => a >= fra && a < til).length;
  const hul = (ar) => ({ hul: tæl(ar - 0.005, ar + 0.005), ind: tæl(ar - 0.08, ar - 0.03) / 5, ud: tæl(ar + 0.03, ar + 0.08) / 5 });
  const [r31, r52, r73, r21] = B.RESONANSER.map((r) => hul(r.a));
  tjek(`3:1-hullet ved ${B.RESONANSER[0].a.toFixed(2)} AU: under 5 % af naboerne`, r31.hul < 0.05 * Math.min(r31.ind, r31.ud), JSON.stringify(r31));
  tjek('5:2 under 10 % af naboerne og 2:1 under 5 % af dem indenfor', r52.hul < 0.1 * Math.min(r52.ind, r52.ud) && r21.hul < 0.05 * r21.ind, JSON.stringify([r52, r21]));
  tjek('7:3 er et svagere hul (færre end naboerne, men over 20 %)', r73.hul < Math.max(r73.ind, r73.ud) && r73.hul > 0.2 * Math.min(r73.ind, r73.ud), JSON.stringify(r73));

  // Jupiters takt (B11)
  const t = B.takt();
  tjek('Jupiters takt: klippen i 3:1-hullet 3,95 år, Jupiter 11,86 år, to møder pr. Jupiter-omgang', Math.abs(t.klippe - 3.95) < 0.02 && Math.abs(t.jupiter - 11.86) < 0.01 && Math.abs(t.mødePrJupiter - 2) < 0.01, JSON.stringify(t));

  // Kuglen (faktagrundlagets afsnit 6): ca. 1.200-1.300 km, ca. en tredjedel af Månen, Ceres ca. 940 km
  tjek('"Saml dem alle": Ceres ca. 940 km, alle ca. 1.200-1.300 km = ca. en tredjedel af Månen', Math.abs(B.KUGLE.ceres - 939) < 15 && B.KUGLE.alle > 1200 && B.KUGLE.alle < 1300 && B.KUGLE.alle / B.MÅNEN_KM > 0.3 && B.KUGLE.alle / B.MÅNEN_KM < 0.4, JSON.stringify(B.KUGLE));

  // Trojanerne bliver 30-90° fra Jupiter (i takt med Jupiter), også i 2100
  for (const år of [2026, 2100]) {
    const ms = Date.UTC(år, 5, 9), dag = B.dagFraEpoke(ms);
    const J = plads('jupiter', new Date(ms)), lJ = Math.atan2(J[1], J[0]);
    let ved = 0, n = 0;
    for (let k = 0; k < b.antal; k++) {
      if (!b.trojaner[k]) continue;
      const p = B.pladsAf(b, k, dag);
      const d = Math.abs((((Math.atan2(p[1], p[0]) - lJ) / GRAD) % 360 + 540) % 360 - 180);
      n++;
      if (d > 25 && d < 95) ved++;
    }
    tjek(`trojanerne står 25-95° foran eller bagved Jupiter i ${år} (over 95 %)`, ved / n > 0.95, `${(ved / n * 100).toFixed(1)} %`);
  }

  // Teksterne: panelets budget, og trojanerne nævnes kun ved deres eget sted (det, man selv finder)
  const sætninger = (s) => (s.match(/[.!?](\s+[A-ZÆØÅ"]|\s*$)/g) ?? []).length;
  tjek('panelet: kort tekst på højst tre sætninger, højst fire spørgsmål, "Vil du vide mere?" og "Ærligt talt"', sætninger(SIDE.kort) <= 3 && SIDE.emner.length <= 4 && SIDE.nørd && SIDE.ærligt && Object.values(SIDER).every((x) => sætninger(x.kort) <= 3 && x.emner.length <= 4));
  const rodTekst = [SIDE.kort, ...SIDE.emner.map((e) => e.titel + e.tekst), SIDE.nørd, SIDE.ærligt].join(' ');
  tjek('trojanerne nævnes ikke ved hele bæltet (kun ved Jupiters følge)', !/trojan/i.test(rodTekst) && /trojan/i.test(SIDER.trojanerne.kort));
  tjek('tællerne i "Jupiters takt" bøjer omgang og omgange', TEKST.klippen(1) === 'Klippen: 1 omgang' && TEKST.jupiter(3) === 'Jupiter: 3 omgange');

  // Dykket (A2): nærfeltet med den rigtige tæthed og fast frø
  const felt = K.lavNærfelt(), felt2 = K.lavNærfelt();
  const forventet = 1 + Math.round(K.TÆTHED * (4 / 3) * Math.PI * K.FELT_MKM ** 3);
  tjek(`nærfeltet: ${felt.antal} klipper over 1 km (0,03 pr. (mio. km)³ i en kugle på ${K.FELT_MKM} mio. km), det samme hver gang`,
    felt.antal === forventet && felt.x[100] === felt2.x[100] && felt.D[200] === felt2.D[200] && felt.D.every((d) => d >= 1 && d <= K.MAKS_D));
  const nn = K.nærmeste(felt, 0).km / 1e6, middel = K.middelNabo(felt) / 1e6;
  tjek('målets nærmeste nabo i feltet er 1,5-3 mio. km væk, og middelafstanden er ca. 1,6-2,0 mio. km (fakta B6)', nn >= 1.5 && nn <= 3 && middel > 1.6 && middel < 2.0, `${nn.toFixed(2)} og ${middel.toFixed(2)}`);
  const halv = [...felt.D].sort((a, c) => a - c)[felt.antal >> 1];
  tjek('størrelserne: de fleste 1-3 km (medianen ca. 1,4 km), få over 10 km', halv > 1.2 && halv < 1.6 && felt.D.filter((d) => d > 10).length < felt.antal * 0.02, halv.toFixed(2));
  tjek('afstandene som tekst: 12 km, 48.000 km, 2,1 mio. km, 1,9 mia. km', K.afstandTekst(12.3) === '12 km' && K.afstandTekst(48123) === '48.000 km' && K.afstandTekst(2.13e6) === '2,1 mio. km' && K.afstandTekst(1.94e9) === '1,9 mia. km', [12.3, 48123, 2.13e6, 1.94e9].map(K.afstandTekst).join(' / '));
  // Levende tal (stilguiden A10): fast form inden for en enhed, og enheden skifter med hysterese
  const h = [K.afstandDele(12e6), K.afstandDele(0.95e6, 1), K.afstandDele(0.85e6, 1), K.afstandDele(0.995e6)];
  tjek('mio. km altid med én decimal (12,0), km-enheden holder til under 0,9 mio. km, og højst 990.000 km', h[0].tal === '12,0' && h[1].enhed === 'mio. km' && h[2].enhed === 'km' && h[3].tal === '990.000', JSON.stringify(h));
  const rytme = LT.lavRytme(4), skift = Array.from({ length: 60 }, () => rytme(1 / 60)).filter(Boolean).length;
  tjek('et levende tal skifter højst 4 gange i sekundet (60 billeder)', skift === 4, skift);
  // B17: en klippe på 1 km 1 mio. km væk har lysstyrke ca. 9-11 (øjet ser ned til ca. 6)
  const m1 = K.lysstyrke(K.hFraD(1), 2.8, 1e6 / K.AU_KM, 0), m60 = K.lysstyrke(K.hFraD(1), 2.8, 1e6 / K.AU_KM, Math.PI / 3);
  tjek('en klippe på 1 km 1 mio. km væk har lysstyrke ca. 9-11 (kan ikke ses med øjet)', m1 > 8.5 && m60 < 11.5 && m1 > K.ØJETS_GRÆNSE, `${m1.toFixed(1)}-${m60.toFixed(1)}`);
}

// ---------- I browseren ----------
if (!process.argv.includes('--uden-browser')) {
  const browser = await chromium.launch({ args: ARGS });
  const side = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const konsol = [];
  side.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text()); });
  side.on('pageerror', (e) => konsol.push(e.message));
  await side.goto(`${ADRESSE}?test#solsystem`);
  await side.waitForFunction(() => window.atomlabTest?.solsystem?.valgt?.(), null, { timeout: 60000 });
  const f = (kode, arg) => side.evaluate(([k, a]) => new Function('t', 's', 'a', `return (${k})(t, s, a)`)(window.atomlabTest.solsystem.fænomen(), window.atomlabTest.solsystem, a), [kode.toString(), arg]);

  // Overblikket: de rigtige asteroider og trykket ind i bæltet
  await side.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'overblik' && window.atomlabTest.solsystem.fænomen()?.bælte?.().antal > 0, null, { timeout: 30000, polling: 100 });
  tjek('overblikket har de 2.000 klareste rigtige asteroider (testene og tablet)', (await f((t) => t.bælte().antal)) === 2000);
  await side.waitForFunction(() => !window.atomlabTest.solsystem.fænomen().flyver(), null, { timeout: 30000, polling: 100 });
  const p = await f((t) => t.bæltePunkt());
  const ved = await f((t, s, a) => ({ inde: t.iBæltet(a.x, a.y), solen: t.iBæltet(a.sx, a.sy) }), { ...p, sx: p.x, sy: p.y - 1000 });
  tjek('et tryk i bæltets ring rammer bæltet (ingen klode), et tryk langt væk gør ikke', p.iBæltet && !p.klode && ved.inde && !ved.solen, JSON.stringify(p));
  await side.mouse.click(p.x, p.y);
  await side.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'asteroider', null, { timeout: 60000, polling: 100 });
  tjek('trykket flyver ind og toner over til Asteroidebæltet', true);

  await side.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.hentet?.(), null, { timeout: 30000, polling: 100 });
  const liste = await side.evaluate(() => [...document.querySelectorAll('#solsystemListe .sol-klode')].map((b) => b.dataset.id));
  tjek('Asteroidebæltet står i listen mellem Mars og Jupiter', liste.indexOf('asteroider') === liste.indexOf('mars') + 1 && liste.indexOf('jupiter') === liste.indexOf('asteroider') + 1, liste.join(','));
  // Navnet "Asteroidebæltet" går ikke ind over nabofelterne i "Vælg et sted" (jeres fund 7. december 2026), også i et smalt panel
  await side.setViewportSize({ width: 1024, height: 768 });
  await side.waitForTimeout(300);
  const felt = await side.evaluate(() => { const b = document.querySelector('#solsystem .sol-klode[data-id="asteroider"]'); const r = document.createRange(); r.selectNodeContents(b); return { tekst: Math.round(r.getBoundingClientRect().width), felt: Math.round(b.getBoundingClientRect().width) }; });
  tjek('"Asteroidebæltet" kan være i sit felt på en tablet (1024 × 768) i "Vælg et sted"', felt.tekst <= felt.felt - 4, JSON.stringify(felt));
  await side.setViewportSize({ width: 1280, height: 800 });
  await side.waitForTimeout(300);
  tjek('bæltet har de 5.000 klareste i testene', (await f((t) => t.antal())) === 5000);
  await f((t, s) => { t.hop(); s.spol(0.1); });
  const navne = await f((t) => t.navne());
  tjek('navnene Solen, Mars, Jupiter og Asteroidebæltet står ved tingene', ['solen', 'mars', 'jupiter', 'bæltet'].every((n) => navne.includes(n)), navne.join(','));

  // Shaderens plads mod Node: Ceres, Vesta, Pallas, en trojaner, en Hilda, den mest aflange og nogle tilfældige.
  // Grænsen er 0,005 AU: Testbrowserens grafik (SwiftShader) regner sin og cos af tal, der først kendes, mens shaderen
  // kører, med ca. 2 · 10⁻⁴ i fejl (7. december 2026), så pladserne afviger op til ca. 0,002 AU. En forkert formel
  // (fx Ω og ω byttet om) giver over 0,1 AU.
  const ider = [B.KENDTE.ceres.indeks, B.KENDTE.vesta.indeks, B.KENDTE.pallas.indeks];
  for (let k = 0; k < 5000 && ider.length < 5; k++) if (b.trojaner[k] && ider.length === 3) ider.push(k); else if (B.erHilda(b, k) && ider.length === 4) ider.push(k);
  let mest = 0; for (let k = 0; k < 5000; k++) if (b.e[k] > b.e[mest]) mest = k;
  ider.push(mest, 17, 444, 1234, 2718, 4999);
  for (const dag of [0, 400, 12000]) {
    const gpu = await f((t, s, a) => t.shaderPladser(a.ider, a.dag), { ider, dag });
    const fejl = gpu ? ider.map((k, n) => { const q = B.pladsAf(b, k, dag); return Math.hypot(q[0] - gpu[n][0], q[1] - gpu[n][1], q[2] - gpu[n][2]); }) : [Infinity];
    tjek(`shaderens plads passer med Node for 10 asteroider (dag ${dag}, under 0,005 AU)`, Math.max(...fejl) < 5e-3, fejl.map((x) => x.toExponential(1)).join(' '));
  }

  // Sorteringen: skiltet ved 3:1-hullet kommer først, når klipperne er sorteret
  const før = await f((t) => { t.sorter(0.5); return t.hulMærke(); });
  const efter = await f((t) => { t.sorter(1); return t.hulMærke(); });
  tjek('skiltet ved 3:1 står kun, når klipperne er sorteret', !før && efter);
  await f((t) => t.sorter(0));

  // Saml dem alle: rammen, kuglen ca. en tredjedel af Månen, og tilbage igen
  const samlet = await f((t) => { t.samle(1); return t.samle(); });
  tjek('"Saml dem alle": rammen med Månen, kuglen ca. 1.230 km, og den sidste linje', samlet.ramme && Math.abs(samlet.kugle - B.KUGLE.alle) < 1 && samlet.del === TEKST.samletSlut, JSON.stringify(samlet));
  // (samlet.kugle er bredden i km fra samle(), rammeMål() giver bredderne i pixel)
  const px = await f((t) => t.rammeMål());
  tjek('Månen og kuglen i samme skala på skærmen (kuglen ca. 35 % af Månens bredde)', px.måne > 50 && Math.abs(px.kugle / px.måne - B.KUGLE.alle / B.MÅNEN_KM) < 0.01, JSON.stringify(px));
  const midt = await f((t) => { t.samle(0.15); return t.samle(); });
  tjek('undervejs: først Ceres (1.), så de tre næste', midt.del === TEKST.samleDele[0] && (await f((t) => { t.samle(0.4); return t.samle().del; })) === TEKST.samleDele[1]);
  tjek('tilbage igen: rammen går væk', !(await f((t) => { t.samle(0); return t.samle().ramme; })));

  // Drej med Jupiter: Jupiter står stille på skærmen, når tiden går (og flytter sig uden)
  const flyt = async (til) => f(async (t, s, a) => {
    const k = [...document.querySelectorAll('#solsystemStyr .kontakt')].find((x) => x.textContent.includes('Drej med Jupiter'));
    if (t.drej() !== a) k.click();
    s.sætTid('hurtig'); // ⏩ et år i sekundet
    s.spol(0.2);
    const j0 = t.jupiterSkærm();
    s.spol(1.5);
    const j1 = t.jupiterSkærm();
    return Math.hypot(j1.x - j0.x, j1.y - j0.y);
  }, til);
  const medDrej = await flyt(true), udenDrej = await flyt(false);
  // (Jupiters bane er lidt aflang, så afstanden til Solen ændrer sig lidt: op til ca. 0,2 AU på 1,5 år)
  tjek('"Drej med Jupiter": Jupiter flytter sig under 8 pixel på 1,5 år (uden: over 30 pixel)', medDrej < 8 && udenDrej > 30, `${medDrej.toFixed(1)} og ${udenDrej.toFixed(1)} px`);

  // Jupiters takt i fem dele, der hver står stille til "Næste ›" (jeres fund 7. december 2026)
  await f((t, s) => s.sætTid('spil'));
  const næste = () => side.evaluate(() => document.querySelector('#solsystemBjælke .bjælke-næste')?.click());
  // Farten (jeres fund 8. december 2026): ▶ et halvt år i sekundet, ⏩ et år, og pillen siger det
  const del1 = await f((t, s) => {
    t.startTakt(); const d0 = t.dato(); s.spol(2); const d1 = t.dato(); const pille = document.querySelector('#solsystem .ab-tid')?.textContent;
    s.sætTid('hurtig'); s.spol(2); const d2 = t.dato(); const pilleH = document.querySelector('#solsystem .ab-tid')?.textContent; s.sætTid('spil');
    s.spol(4); const midt = t.takt(); s.spol(30); return { år: (d1 - d0) / 31557600000, årH: (d2 - d1) / 31557600000, pille, pilleH, midt, slut: t.takt(), tid: s.tidsknap(), trin: s.trin() };
  });
  tjek('takten går et halvt år i sekundet med ▶ og et år med ⏩, og pillen siger farten', Math.abs(del1.år - 1) < 0.1 && Math.abs(del1.årH - 2) < 0.15 && del1.pille?.includes(TEKST.taktFart[0]) && del1.pilleH?.includes(TEKST.taktFart[1]), JSON.stringify([del1.år, del1.årH, del1.pille, del1.pilleH]));
  tjek('del 1 går langsomt (efter 8 s: klippen 1-2 omgange, Jupiter 0)', del1.midt.omgangeK >= 1 && del1.midt.omgangeK <= 2 && del1.midt.omgangeJ === 0 && del1.midt.løber, JSON.stringify(del1.midt));
  tjek('del 1 står stille efter 3 omgange for klippen og 1 for Jupiter, tiden er sat på pause', del1.slut.omgangeK === 3 && del1.slut.omgangeJ === 1 && !del1.slut.løber && del1.tid === 'pause' && del1.trin?.nr === 0 && del1.trin.ialt === 5, JSON.stringify(del1));
  const bjælke = await side.evaluate(() => [...document.querySelectorAll('#solsystemBjælke button')].map((b) => b.textContent));
  tjek('bjælken har "Næste ›" og ✕, og "Jupiters takt" og "Saml dem alle" er væk imens', bjælke.includes('Næste ›') && bjælke.includes('✕') && !bjælke.some((x) => /takt|Saml/.test(x)), bjælke.join(' | '));
  await næste();
  const del2 = await f((t, s) => { const start = t.takt(); s.spol(40); return { start, slut: t.takt(), tid: s.tidsknap() }; });
  const mf = (a, c) => Math.abs((((a - c) / GRAD) % 360 + 540) % 360 - 180);
  const m = del2.slut.møder;
  tjek('del 2: tre møder, de samme to steder (under 10°), ca. 180° fra hinanden (Jupiters bane er lidt aflang), og så står den stille', del2.start.del === 1 && m.length === 3 && mf(m[0], m[2]) < 10 && Math.abs(mf(m[0], m[1]) - 180) < 15 && !del2.slut.løber && del2.tid === 'pause', `${m.map((x) => (x / GRAD).toFixed(1)).join(' ')} ${JSON.stringify(del2.start)}`);
  // ▶ går også videre
  await f((t, s) => s.sætTid('spil'));
  const del3 = await f((t, s) => { s.spol(5); return t.takt(); });
  tjek('▶ går videre til del 3: banen strækkes (e over 0,4)', del3.del === 2 && del3.e > 0.4 && !del3.løber, JSON.stringify(del3));
  await næste();
  const del4 = await f((t, s) => { s.spol(4); return t.takt(); });
  tjek('del 4: klippen slynges ud (e over 0,9)', del4.del === 3 && del4.e > 0.9, JSON.stringify(del4));
  await næste();
  await f((t, s) => s.spol(1));
  const del5 = await f((t, s) => ({ takt: t.takt(), hul: t.hulMærke(), trin: s.trin(), fase: s.fase() }));
  const bjælke5 = await side.evaluate(() => [...document.querySelectorAll('#solsystemBjælke button')].map((b) => b.textContent));
  tjek('del 5: hullet med den gule ring og skiltet, "↺ Forfra" i stedet for "Næste ›"', del5.takt.del === 4 && del5.hul && del5.fase?.titel === TEKST.taktDele[4][0] && bjælke5.includes('↺ Forfra') && !bjælke5.includes('Næste ›'), JSON.stringify([del5, bjælke5]));
  await side.evaluate(() => document.querySelector('#solsystemBjælke .bjælke-stop')?.click());
  const stoppet = await f((t, s) => ({ kører: t.takt().kører, tid: s.tidsknap(), fase: s.fase() }));
  tjek('✕ stopper takten, og tiden går igen', !stoppet.kører && stoppet.tid === 'spil' && !stoppet.fase, JSON.stringify(stoppet));

  // Stederne
  await f((t, s) => { s.gåTil('hullerne'); t.hop(); s.spol(2.5); });
  tjek('Hullerne: oppefra og sorteret', (await f((t) => t.sorter())) === 1 && (await f((t) => t.kameraMål().retning[1])) > 0.99);
  await f((t, s) => { s.gåTil('trojanerne'); t.hop(); s.spol(2.5); });
  const troj = await f((t) => ({ sorter: t.sorter(), lys: t.bælteLys() }));
  tjek('Jupiters følge: usorteret, og bæltet er tonet ned', troj.sorter === 0 && troj.lys < 0.5, JSON.stringify(troj));
  const panel = await side.evaluate(() => document.querySelector('#solsystemTekst')?.textContent ?? '');
  tjek('panelet ved Jupiters følge nævner trojanerne', /trojan/i.test(panel));

  // Tiden: ▶ en måned i sekundet, ⏩ et år (jeres fund 7. december 2026)
  const år = await f((t, s) => { s.sætTid('spil'); const d0 = t.dato(); s.spol(1.2); const a = (t.dato() - d0) / (365.25 * 864e5); s.sætTid('hurtig'); const d1 = t.dato(); s.spol(1.2); const b = (t.dato() - d1) / (365.25 * 864e5); s.sætTid('spil'); return [a, b]; });
  tjek('▶ en måned i sekundet og ⏩ et år', Math.abs(år[0] - 0.1) < 0.01 && Math.abs(år[1] - 1.2) < 0.1, år);
  // Datoboksen har fast bredde: den skifter ikke, når måneden skifter (jeres fund 7. december 2026)
  const bredder = await f((t) => [Date.UTC(2059, 4, 15), Date.UTC(2059, 8, 15)].map((d) => { t.sætDato(d); const e = document.querySelector('#solsystem .ab-tid'); return [e.getBoundingClientRect().width, e.querySelector('.ab-dato span:last-child').getBoundingClientRect().left]; }));
  tjek('datoboksen og " · …" står stille fra maj til september', Math.abs(bredder[0][0] - bredder[1][0]) < 0.5 && Math.abs(bredder[0][1] - bredder[1][1]) < 0.5, JSON.stringify(bredder));

  // ---------- Dykket (A2) ----------
  await f((t, s) => { s.gåTil('asteroider'); t.hop(); s.spol(0.5); });
  const ring = await f((t) => t.dyk.ring());
  const ringKnap = await side.evaluate(() => { const b = document.querySelector('#solsystem .ab-dyk'); return b && !b.hidden ? { tag: b.tagName, bredde: b.getBoundingClientRect().width, tekst: b.textContent } : null; });
  tjek('den gule ring står i bæltet som en knap (mindst 44 px) med navnet "Dyk ind her"', ring && ringKnap?.tag === 'BUTTON' && ringKnap.bredde >= 44 && ringKnap.tekst === TEKST.dykRing, JSON.stringify([ring, ringKnap]));
  await side.mouse.click(ring.x, ring.y);
  const ned = await f((t) => { t.dyk.frys(true); return { tilstand: t.dyk.tilstand(), sted: t.sted() }; });
  tjek('et tryk på ringen starter dykket (stedet Inde i bæltet)', ned.tilstand === 'ned' && ned.sted === 'inde', JSON.stringify(ned));
  // Tælleren passer med afstanden til den nærmeste klippe (de samme tal, som tegnes), midt i dykket
  const midt2 = await f((t, s) => { t.dyk.sætTid(4.2); s.spol(0.05); return { tæller: t.dyk.tæller(), km: t.dyk.nærmesteKm() }; });
  tjek('tælleren øverst viser afstanden til den nærmeste klippe (midt i dykket)', midt2.tæller === `${TEKST.nærmeste} ${K.afstandTekst(midt2.km)}`, JSON.stringify(midt2));
  // Levende tal (stilguiden A10): Boksen står stille, mens tallet skifter mellem 1 og 6 cifre og mellem km og mio. km
  const stille = await f((t, s) => {
    const e = document.querySelector('#solsystem .ab-afstand'), ud = [];
    for (let tid = 0; tid <= 10.6; tid += 0.4) {
      t.dyk.sætTid(tid); s.spol(0.05);
      if (e.hidden) continue;
      const r = e.getBoundingClientRect(), en = e.querySelector('.lt-enhed').getBoundingClientRect();
      ud.push({ tal: e.querySelector('.lt-tal').textContent, enhed: e.querySelector('.lt-enhed').textContent, v: Math.round(r.left), b: Math.round(r.width), en: Math.round(en.right) });
    }
    return ud;
  });
  const former = new Set(stille.map((x) => `${x.tal.replace(/\d/g, '0')} ${x.enhed}`));
  tjek('tællerens venstre kant, bredde og enhedens højre kant står stille, mens tallet skifter (1-6 cifre, km og mio. km)',
    stille.length > 5 && former.size >= 3 && new Set(stille.map((x) => `${x.v} ${x.b} ${x.en}`)).size === 1, JSON.stringify([...former, stille[0], stille.at(-1)]));
  const bane = await f((t) => t.dyk.bane(1500));
  tjek('kameraet kommer aldrig ind i en klippe på vejen ned (mindst 5 km fra overfladen)', bane.fri > 5, JSON.stringify(bane));
  // Ved klippen: den næste klippe 1,5-3 mio. km væk (alt, der tegnes: feltet og bæltets prikker)
  await f((t, s) => { t.dyk.sætTid(30); t.dyk.frys(false); s.spol(1.2); });
  const mål = await f((t) => t.dyk.mål());
  tjek('ved målet er den nærmeste anden klippe 1,5-3 mio. km væk', mål.næste.km > 1.5e6 && mål.næste.km < 3e6 && Math.abs(mål.fraSolen - 2.8) < 0.05, JSON.stringify(mål));
  const inde = await f((t) => ({ tilstand: t.dyk.tilstand(), kamera: t.dyk.kamera(), klippe: t.dyk.klippe(), mærke: t.dyk.mærke() }));
  tjek('den flydende midte: ved klippen står kameraet højst 4 enheder fra midten, og klippen er ca. en halv enhed (32 bit er nok)',
    inde.tilstand === 'inde' && Math.hypot(...inde.kamera.verden) <= 4.001 && inde.klippe.synlig && inde.klippe.verdenR > 0.05 && inde.klippe.verdenR < 2 && inde.kamera.fraMål > 8 && inde.kamera.fraMål < 30, JSON.stringify(inde.kamera));
  tjek('mærket for den næste klippe står i billedet: "Næste klippe: … mio. km (kan ikke ses)"', inde.mærke?.inde && inde.mærke.tekst.includes(TEKST.næste(K.afstandTekst(mål.næste.km))) && inde.mærke.tekst.includes(TEKST.kanIkkeSes), JSON.stringify(inde.mærke));
  // Zoomer man helt ind, holder kameraet sig uden for klippen
  const tæt = await side.evaluate(async () => {
    const t = window.atomlabTest.solsystem.fænomen();
    for (let i = 0; i < 60; i++) { await new Promise((r) => requestAnimationFrame(r)); document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel', { deltaY: -400, bubbles: true, cancelable: true, clientX: innerWidth / 2, clientY: innerHeight / 2 })); }
    await new Promise((r) => setTimeout(r, 400));
    return { fri: t.dyk.fri(), km: t.dyk.kamera().fraMål };
  });
  tjek('zoomer man helt ind, er kameraet stadig uden for klippen (2,8 km fra midten)', tæt.fri > 0.5 && tæt.km < 4, JSON.stringify(tæt));
  // Som øjet ser
  const øje = await f(async (t, s) => {
    const k = [...document.querySelectorAll('#solsystemStyr .kontakt')].find((x) => x.textContent.includes('Som øjet ser'));
    k.click();
    s.spol(1);
    const ud = { u: t.dyk.uniforms().uOeje, note: document.querySelector('#solsystem .ab-note')?.textContent };
    k.click();
    s.spol(1);
    ud.efter = t.dyk.uniforms().uOeje;
    return ud;
  });
  tjek('"Som øjet ser" tænder lysstyrken, som øjet ser den, og slukker igen', øje.u === 1 && øje.note === TEKST.noteØje && øje.efter === 0, JSON.stringify(øje));
  const styrInde = await f((t, s) => s.styr().map((x) => x.navn));
  tjek('inde i bæltet: kun "Navne" og "Som øjet ser" i Styr-boksen og "↩ Ud af bæltet" i bjælken', styrInde.join() === 'Navne,Som øjet ser' && (await f((t, s) => s.knapper())).includes(TEKST.udAf), styrInde.join());
  // Vejen ud
  await f((t, s) => s.trykPå('Ud af bæltet'));
  await f((t, s) => { t.dyk.hop(); s.spol(0.3); });
  const ude = await f((t) => ({ tilstand: t.dyk.tilstand(), sted: t.sted(), kamera: t.dyk.kamera(), u: t.dyk.uniforms(), ring: Boolean(t.dyk.ring()), tæller: t.dyk.tæller(), mærke: t.dyk.mærke() }));
  tjek('"↩ Ud af bæltet" flyver ud til hele bæltet: skala 1, Solen i midten, prikkerne som i A1, ringen tilbage', ude.tilstand === 'ude' && ude.sted === 'asteroider' && ude.kamera.k === 1 && ude.kamera.F.every((x) => x === 0) && ude.u.uDyk === 0 && ude.u.uHimmel === 0 && ude.ring && !ude.tæller && !ude.mærke, JSON.stringify(ude));
  tjek('ude igen: "Sortér efter banens størrelse" og "Drej med Jupiter" er tilbage', (await f((t, s) => s.styr().map((x) => x.navn))).includes('Drej med Jupiter'));

  // Tilbage til overblikket, og alt er ryddet
  await side.click('#solsystem .topbjælke .sti-op');
  await side.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'overblik', null, { timeout: 30000, polling: 100 });
  tjek('tilbage til overblikket, og Asteroidebæltets navne, ramme, tæller, mærke og ring er væk', await side.evaluate(() => !document.querySelector('#solsystem .ab-ramme, #solsystem .ab-navne, #solsystem .ab-taeller, #solsystem .ab-afstand, #solsystem .ab-naeste, #solsystem .ab-dyk')));
  tjek('ingen fejl i konsollen', konsol.length === 0, konsol.join('\n'));

  // ROLIG ("reducer bevægelse"): dykket er en toning, ikke en flyvning på 11 s
  const rolig = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
  await rolig.goto(`${ADRESSE}?test#solsystem`);
  await rolig.waitForFunction(() => window.atomlabTest?.solsystem?.valgt?.(), null, { timeout: 60000 });
  await rolig.evaluate(() => window.atomlabTest.solsystem.vælg('asteroider'));
  await rolig.waitForFunction(() => window.atomlabTest.solsystem.fænomen()?.hentet?.(), null, { timeout: 60000, polling: 100 });
  const r = await rolig.evaluate(() => { const s = window.atomlabTest.solsystem, t = s.fænomen(); t.hop(); s.spol(0.3); s.gåTil('inde'); s.spol(0.6); return t.dyk.tilstand(); });
  tjek('med "reducer bevægelse" er man ved klippen efter en toning på under 1 s', r === 'inde', r);
  await browser.close();
}

console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
