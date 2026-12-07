// Asteroidebæltet (docs/drejebog-asteroidebaeltet.md, A1: "Bæltet med rigtige baner").
// Uden browser: banefilerne (antal, sorteret efter H og delene), Ceres og Vesta under 0,01 AU fra JPL Horizons i 2026,
// Kirkwood-hullerne i data (3:1 under 5 % af naboerne), Jupiters takt (3,95 og 11,86 år, to møder pr. omgang),
// kuglen i "Saml dem alle" (ca. en tredjedel af Månen), trojanerne bliver ved Jupiter til 2100, og teksterne.
// I browseren: Asteroidebæltet står mellem Mars og Jupiter, shaderens plads passer med Node for 10 asteroider,
// sorteringen og skiltet ved 3:1, "Saml dem alle" med Månen i samme skala, "Drej med Jupiter" holder Jupiter stille,
// "Jupiters takt" (6 omgange mod 2 og de samme to mødesteder), stederne, overblikkets rigtige bælte og trykket ind,
// og ingen fejl i konsollen.
import { readFileSync } from 'node:fs';
import { chromium, ADRESSE, ARGS } from './hjaelp.mjs';
import * as B from '../js/data/asteroider/baner.js';
import { plads } from '../js/data/planeter.js';
import { SIDE, SIDER, TEKST } from '../js/data/sider/asteroider.js';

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
    s.spol(0.2);
    const j0 = t.jupiterSkærm();
    s.spol(1.5);
    const j1 = t.jupiterSkærm();
    return Math.hypot(j1.x - j0.x, j1.y - j0.y);
  }, til);
  const medDrej = await flyt(true), udenDrej = await flyt(false);
  tjek('"Drej med Jupiter": Jupiter flytter sig under 3 pixel på 1,5 år (uden: over 30 pixel)', medDrej < 3 && udenDrej > 30, `${medDrej.toFixed(1)} og ${udenDrej.toFixed(1)} px`);

  // Jupiters takt: 6 omgange mod 2, fire møder de samme to steder (180° fra hinanden)
  const takt = await f((t, s) => { t.startTakt(); s.spol(6.1); return t.takt(); });
  const mf = (a, c) => Math.abs((((a - c) / GRAD) % 360 + 540) % 360 - 180);
  tjek('"Jupiters takt": klippen 6 omgange, mens Jupiter tager 2', takt.omgangeK === 6 && takt.omgangeJ === 2, JSON.stringify(takt));
  tjek('fire møder med Jupiter, de samme to steder (under 10°), 180° fra hinanden', takt.møder.length === 4 && mf(takt.møder[0], takt.møder[2]) < 10 && mf(takt.møder[1], takt.møder[3]) < 10 && Math.abs(mf(takt.møder[0], takt.møder[1]) - 180) < 10, takt.møder.map((x) => (x / GRAD).toFixed(1)).join(' '));
  const slut = await f((t, s) => { s.spol(3.5); const e = t.takt().e; s.spol(4); return { e, kører: t.takt().kører }; });
  tjek('banen strækkes (e over 0,4), og takten slutter af sig selv', slut.e > 0.4 && !slut.kører, JSON.stringify(slut));

  // Stederne
  await f((t, s) => { s.gåTil('hullerne'); t.hop(); s.spol(2.5); });
  tjek('Hullerne: oppefra og sorteret', (await f((t) => t.sorter())) === 1 && (await f((t) => t.kameraMål().retning[1])) > 0.99);
  await f((t, s) => { s.gåTil('trojanerne'); t.hop(); s.spol(2.5); });
  const troj = await f((t) => ({ sorter: t.sorter(), lys: t.bælteLys() }));
  tjek('Jupiters følge: usorteret, og bæltet er tonet ned', troj.sorter === 0 && troj.lys < 0.5, JSON.stringify(troj));
  const panel = await side.evaluate(() => document.querySelector('#solsystemTekst')?.textContent ?? '');
  tjek('panelet ved Jupiters følge nævner trojanerne', /trojan/i.test(panel));

  // Tiden: ▶ et år i sekundet, ⏩ ti år
  const år = await f((t, s) => { const d0 = t.dato(); s.spol(1); return (t.dato() - d0) / (365.25 * 864e5); });
  tjek('▶ et år i sekundet', Math.abs(år - 1) < 0.08, år);

  // Tilbage til overblikket, og alt er ryddet
  await side.click('#solsystem .sol-hjem');
  await side.waitForFunction(() => window.atomlabTest.solsystem.valgt() === 'overblik', null, { timeout: 30000, polling: 100 });
  tjek('tilbage til overblikket, og Asteroidebæltets navne og ramme er væk', await side.evaluate(() => !document.querySelector('#solsystem .ab-ramme, #solsystem .ab-navne, #solsystem .ab-taeller')));
  tjek('ingen fejl i konsollen', konsol.length === 0, konsol.join('\n'));
  await browser.close();
}

console.log(`\n${ok} OK, ${dårlig} fejl`);
process.exit(dårlig ? 1 : 0);
