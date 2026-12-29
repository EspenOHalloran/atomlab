// Gåden i bogen om Marie Curie: "Følg strålingen" (Opdagelserne, docs/drejebog-curie.md, afsnit 6, C4 24. december 2026).
// Del 1: Den opløste sten deles i to tre gange. Man måler begge glas og følger det, der stråler mest, til man har polonium (400).
// Del 2: Et af glassene på hylden stråler for meget. Det bliver til et hvidt salt (60) og renset, til der næsten intet er tilbage (900).
// Del 3: Barium trækkes op til lyset fra stoffet. Én streg har ingen makker: radium.
//
// Reglerne (hvad man kan gøre hvornår) er jagten i js/data/opdagelser/curie-gaade.js, som Node prøver alle veje i. Her er kun tegningen,
// knapperne og bevægelserne. Hver handling har en knap, og de fleste kan også gøres med et tryk på tegningen (den lyseblå kant).
//
// Lyspletten er den samme som i turen. Loddet er stillet efter det glas, man kom fra, så pletten løber mod højre, når det nye stråler
// stærkere, og mod venstre, når det stråler svagere. På hylden i del 2 er loddet væk, og så løber den kun, når der er stråling.
// Mellem 2,5, 400, 60 og 900 står der ingen tal, for dem skrev de ikke. Søjlen er i rigtigt mål: Rent uran er 1, så det er en tynd streg.
//
// lavGåde(felt, _, { rolig, tekster, løst, påLøst, påVidere, medForord }) som i de andre bøger. Tegner kun, når noget bevæger sig.
//
// Det, tegningen snyder med (til "Ærligt talt" i C8): De delte mange flere gange, og rækkefølgen er vores. Fra stenen skilte de også bl.a.
// bly, arsen og antimon. Uranet var væk, før de fandt barium. I røret varmede de stoffet som sulfid og ikke det hvide pulver, og de 400 gange
// kom efter flere delinger. Billedet af lyset havde også streger fra bly, platin og calcium.

import { BARIUM, OMGANGE, RADIUM_GLAS, RADIUM_NM, TAL, TRIN, UDSNIT, gør, muligt, nyJagt } from '../data/opdagelser/curie-gaade.js';
import { lyd } from '../lyd.js';

const BLÆK = [23, 21, 26], PAPIR = [241, 233, 216], STRÅL = [118, 186, 62], LYS = [255, 243, 196], NAT = [24, 23, 30], KLAR = [214, 222, 218];
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const MÆNGDE = [1, 0.62, 0.36, 0.17]; // det hvide salt efter hver omgang
const VINK = 8; // sekunder, før det rigtige glas på hylden får skær, hvis man ikke har målt et forkert
const VARER = { del: 2.8, mål: 1.7, følg: 1, blind: 0.7, tilbage: 0.5, navngiv: 0.9, hylden: 0.9, find: 1.7, tag: 1.8, rens: 2.4, soejle: 1.9, lys: 0.7, læg: 0.9, streg: 1.2 };

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const bland = (a, b, t) => a.map((x, i) => Math.round(mix(x, b[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const fast = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }; // faste, tilfældige tal

export function lavGåde(felt, _anagram, { rolig = false, tekster = {}, løst = false, påLøst = null, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, S = T.skilte;
  let levende = true, erLøst = løst;
  let W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, ur = 0;
  let j = nyJagt();
  let an = null; // bevægelsen lige nu: { slags, i, t, fra } (fra: jagten før)
  let plet = 0, pletMål = 0, pletFart = 0; // lyspletten på skalaen, -1 til 1
  let søjle = 0, søjleFra = 0, søjleTil = 0; // gange uran
  let b2 = { x: 0.13, y: 1, tag: null, retur: 0 }; // bariums strimmel: x i bredder fra sin plads, y 1 nederst og 0 ved den øverste
  let vinkVed = 1e9; // hvornår glasset på hylden begynder at lyse (ur)
  let harSkær = false; // er der tegnet stråling i billedet? Så står skiltet "Strålingen er tegnet" der også
  let ryst = { i: -1, ved: -9 }; // en streg, der har en makker

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="tg cg"><div class="cg-kort"><canvas role="img" aria-label="${esc(T.alt)}"></canvas></div>`
    + '<div class="tg-side"><p class="cg-del"></p><p class="hs-linje tg-linje" aria-live="polite"></p><div class="cg-knapper" role="group"></div><div class="tg-efter" hidden></div></div></div>';
  const $ = (s) => felt.querySelector(s);
  const boks = $('.cg'), kort = $('.cg-kort'), lærred = $('canvas'), linje = $('.tg-linje'), knapper = $('.cg-knapper'), efter = $('.tg-efter'), delLinje = $('.cg-del');
  const g = lærred.getContext('2d');
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif', bogSkrift = getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif';

  if (medForord) {
    const O = T.forord;
    boks.hidden = true;
    boks.insertAdjacentHTML('beforebegin', `<div class="ag-forord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p>`
      + `<p class="ag-forord-lille">${esc(O.lille)}</p><button class="knap ag-forord-knap">${esc(O.knap)} ›</button></div>`);
  }
  function visGåden() {
    const forord = $('.ag-forord');
    if (!forord) return;
    forord.remove();
    boks.hidden = false;
    felt.scrollTop = 0;
    tilpas();
    if (!rolig && boks.animate) boks.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    tegnIgen();
  }

  // ---------- Pladserne ----------
  function geo() {
    const k = klem(Math.min(W / 520, H / 330), 0.58, 1.3), ys = 14 + 10 * k, yh = H - 7, plads = 64 * k + 6, yb = yh - plads;
    const str = klem(15 * k, 12.5, 17), gh = klem(yb - ys - 9 * k - 9 - 2.8 * str, 46, Math.min(170 * k, W * 0.24)), rum = (plads - 8 * k - 6) / gh;
    // lille og mellem: hvor store glassene på hylden er i del 1 og i del 2
    return { k, str, ys, hx: Math.min(W * 0.31, 210 * k), yh, yb, gh, lille: Math.min(0.44, 0.85 * rum), mellem: Math.min(0.62, rum), midt: W / 2, side: [W * 0.23, W * 0.77], sx: W - Math.max(24, W * 0.1) };
  }
  let p = geo();
  const sideX = (t, i) => p.side[t.byt ? 1 - i : i]; // de to glas efter en deling
  const hyldeX = (i, stor) => (stor ? W * [0.2, 0.5, 0.8][i] : W * 0.5 + (i - 1) * 50 * p.k);

  // ---------- Klodserne ----------
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const vej = (pkt, luk = false) => { g.beginPath(); pkt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (luk) g.closePath(); };
  const blæk = (bred = 1.6, a = 1) => { g.strokeStyle = rgb(BLÆK, a); g.lineWidth = bred; g.stroke(); };
  function tekst(t, x, y, { str = p.str, align = 'center', fed = false, farve = BLÆK, kant = PAPIR, a = 1, bog = false } = {}) {
    if (!t || a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    g.font = `${fed ? 'bold ' : ''}${str}px ${bog ? bogSkrift : skrift}`;
    const l = g.measureText(t).width, vx = klem(align === 'center' ? x - l / 2 : align === 'right' ? x - l : x, 3, Math.max(3, W - l - 3));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (kant) { g.strokeStyle = rgb(kant); g.lineWidth = 4; g.strokeText(t, vx, y); }
    g.fillStyle = rgb(farve);
    g.fillText(t, vx, y);
    g.restore();
  }
  function skær(x, y, r, c, a) {
    if (r <= 0 || a <= 0.01) return;
    if (c === STRÅL && a > 0.05) harSkær = true;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(0.45, rgb(c, a * 0.4));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    cirkel(x, y, r);
    g.fill();
  }
  function blå(x, y, br, h) { // kanten om det, man kan trykke på
    const u = rolig ? 0 : 1.5 + 1.5 * Math.sin(ur * 4);
    g.beginPath();
    g.roundRect(x - br / 2 - 5 - u, y - h - 5 - u, br + 10 + 2 * u, h + 12 + 2 * u, 12);
    g.strokeStyle = BLÅ_KANT;
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = BLÅ;
    g.lineWidth = 2.8;
    g.stroke();
  }
  // Et bægerglas. x er midten, y bunden, h højden. bund: bundfaldets farve, og bundH hvor meget (0-1)
  function glas(x, y, h, { farve, bund = null, bundH = 0, niveau = 0.68, stråle = 0 }) {
    const br = h * 0.72, v = x - br / 2, r = h * 0.1, top = y - h * niveau;
    skær(x, y - h * 0.4, h * 1.05, STRÅL, stråle);
    g.save();
    g.beginPath();
    g.roundRect(v, y - h, br, h, [0, 0, r, r]);
    g.clip();
    g.fillStyle = rgb(farve, 0.8);
    g.fillRect(v, top, br, y - top);
    if (bund && bundH > 0) {
      g.fillStyle = rgb(bund);
      vej([[v, y], [v, y - h * 0.16 * bundH], ...Array.from({ length: 9 }, (_, i) => [v + (br * (i + 0.5)) / 9, y - h * (0.17 + 0.05 * fast(i)) * bundH]), [v + br, y - h * 0.16 * bundH], [v + br, y]], true);
      g.fill();
    }
    if (stråle > 0) skær(x, y - h * 0.3, h * 0.55, STRÅL, stråle * 0.9);
    g.restore();
    g.beginPath();
    g.ellipse(x, top, br / 2, h * 0.055, 0, 0, 2 * Math.PI);
    g.fillStyle = rgb(bland(farve, PAPIR, 0.35), 0.8);
    g.fill();
    blæk(1, 0.6);
    // Glasset: siderne, bunden og den lille læbe
    g.beginPath();
    g.moveTo(v - h * 0.06, y - h);
    g.lineTo(v, y - h * 0.95);
    g.lineTo(v, y - r);
    g.quadraticCurveTo(v, y, v + r, y);
    g.lineTo(v + br - r, y);
    g.quadraticCurveTo(v + br, y, v + br, y - r);
    g.lineTo(v + br, y - h * 0.97);
    blæk(1.8);
    g.beginPath();
    g.ellipse(x, y - h * 0.97, br / 2, h * 0.05, 0, 0, 2 * Math.PI);
    blæk(1.2, 0.7);
    vej([[v + br * 0.14, y - h * 0.84], [v + br * 0.14, y - h * 0.24]]);
    g.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    g.lineWidth = Math.max(1.5, h * 0.03);
    g.stroke();
  }
  // En flad skål med et pulver. mængde: bunkens størrelse (0-1)
  function skål(x, y, h, { farve, mængde = 1, stråle = 0 }) {
    const br = h * 0.5, s = 0.45 + 0.55 * mængde, bh = h * 0.42 * s, bb = br * 0.8 * s, bund = y - h * 0.12;
    skær(x, bund - bh * 0.5, h * 0.95, STRÅL, stråle);
    g.beginPath();
    g.ellipse(x, bund, br, h * 0.12, 0, 0, 2 * Math.PI);
    g.fillStyle = rgb(bland(PAPIR, BLÆK, 0.06));
    g.fill();
    blæk(1.7);
    g.beginPath();
    g.moveTo(x - bb, bund + 1);
    for (let i = 1; i < 12; i++) { const u = i / 12; g.lineTo(x - bb + 2 * bb * u, bund - bh * Math.sin(Math.PI * u) ** 0.8 * (0.9 + 0.16 * fast(i + 20))); }
    g.lineTo(x + bb, bund + 1);
    g.quadraticCurveTo(x, bund + h * 0.09 * s, x - bb, bund + 1);
    g.fillStyle = rgb(farve);
    g.fill();
    blæk(1.2, 0.75);
    if (stråle > 0) skær(x, bund - bh * 0.4, bb * 1.1, STRÅL, stråle * 0.8);
    for (let i = 0; i < 9 * s; i++) { cirkel(x + (fast(i) - 0.5) * bb * 1.2, bund - bh * 0.5 * fast(i + 40), 0.9); g.fillStyle = rgb(BLÆK, 0.35); g.fill(); }
  }
  // Glasrøret: pulveret ligger i den varme ende (venstre), og det sorte sætter sig i den kølige. varme og sort går fra 0 til 1
  function rør(x, y, h, { farve, varme = 0, sort = 0 }) {
    const l = Math.min(W * 0.56, h * 2.7), v = x - l / 2, r = h * 0.17, ym = y - h * 0.6;
    const flamme = varme * (rolig ? 1 : 0.92 + 0.08 * Math.sin(ur * 21));
    vej([[v + l * 0.12, y], [v + l * 0.28, y], [v + l * 0.24, y - h * 0.16], [v + l * 0.16, y - h * 0.16]], true);
    g.fillStyle = rgb(bland(PAPIR, BLÆK, 0.16));
    g.fill();
    blæk(1.5);
    if (varme > 0.02) {
      skær(v + l * 0.2, y - h * 0.36, h * 0.6 * flamme, [240, 150, 50], 0.55 * varme);
      g.beginPath();
      g.moveTo(v + l * 0.17, y - h * 0.17);
      g.quadraticCurveTo(v + l * 0.15, y - h * 0.32 * flamme, v + l * 0.2, y - h * (0.17 + 0.27 * flamme));
      g.quadraticCurveTo(v + l * 0.25, y - h * 0.32 * flamme, v + l * 0.23, y - h * 0.17);
      g.fillStyle = rgb([244, 168, 60], 0.9);
      g.fill();
    }
    g.save();
    g.beginPath();
    g.roundRect(v, ym - r, l, 2 * r, r);
    g.fillStyle = rgb(KLAR, 0.4);
    g.fill();
    g.clip();
    g.fillStyle = rgb(bland(farve, [226, 110, 50], 0.45 * varme));
    vej([[v + l * 0.05, ym + r], [v + l * 0.1, ym + r * 0.1], [v + l * 0.22, ym - r * 0.1], [v + l * 0.33, ym + r * 0.2], [v + l * 0.38, ym + r]], true);
    g.fill();
    if (sort > 0) for (let i = 0; i < 90 * sort; i++) { const op = i % 2 ? 1 : -1; cirkel(v + l * (0.68 + 0.24 * fast(i)), ym + op * r * (0.98 - 0.35 * fast(i + 50) ** 2), h * 0.024); g.fillStyle = rgb([30, 28, 32], 0.85); g.fill(); }
    if (varme > 0.3 && sort < 1 && !rolig) for (let i = 0; i < 14; i++) { const u = (fast(i) + ur * 0.55) % 1; cirkel(v + l * (0.25 + 0.55 * u), ym - r * 0.55 + r * 0.9 * (fast(i + 9) - 0.5), 1.4); g.fillStyle = rgb([30, 28, 32], 0.6 * Math.sin(Math.PI * u)); g.fill(); }
    g.restore();
    g.beginPath();
    g.roundRect(v, ym - r, l, 2 * r, r);
    blæk(1.8);
    tekst(S.varm, v + l * 0.2, ym - r - p.str * 0.8, { a: varme, str: p.str * 0.92 });
    tekst(S.kølig, v + l * 0.8, ym - r - p.str * 0.8, { a: varme, str: p.str * 0.92 });
  }
  // En ting (glas eller skål) efter id. s er størrelsen, og stråle hvor meget skær den har fået
  const udseende = Object.fromEntries(TRIN.flatMap((t) => t.del.map((d) => [d.id, d])));
  function ting(id, x, y, s, { a = 1, stråle = 0, mængde = 1 } = {}) {
    if (a < 0.02) return;
    const d = udseende[id];
    g.save();
    g.globalAlpha *= a;
    (d.form === 'glas' ? glas : skål)(x, y, p.gh * s, { farve: d.farve, stråle, mængde });
    g.restore();
  }

  // ---------- Skalaen, pladen og søjlen ----------
  function måler() {
    const { ys, hx, midt, k, yb } = p, uden = ['hylde', 'fundet'].includes(j.fase);
    // Pladen under glasset og ledningen op til skalaen
    g.beginPath();
    g.ellipse(midt, yb + 3, p.gh * 0.56, 5 * k + 1, 0, 0, 2 * Math.PI);
    g.fillStyle = rgb(bland(PAPIR, BLÆK, 0.12));
    g.fill();
    blæk(1.5);
    g.beginPath();
    g.moveTo(midt - p.gh * 0.56, yb + 3);
    g.bezierCurveTo(midt - p.gh * 1.05, yb, midt - p.gh * 0.95, ys + 40 * k, midt - hx * 0.5, ys + 9 * k);
    blæk(1.2, 0.7);
    // Skalaen: en mørk strimmel, hvor pletten kan ses
    g.beginPath();
    g.roundRect(midt - hx, ys - 9 * k, 2 * hx, 18 * k, 5);
    g.fillStyle = rgb(NAT);
    g.fill();
    for (let i = -10; i <= 10; i++) { const x = midt + (i / 10) * hx * 0.94; vej([[x, ys + 9 * k], [x, ys + (i % 5 ? 5 : i ? 2 : -9) * k]]); g.strokeStyle = rgb(PAPIR, i ? 0.55 : 0.9); g.lineWidth = i ? 1 : 1.6; g.stroke(); }
    const x = midt + klem(plet, -1, 1) * hx * 0.94;
    g.save();
    g.beginPath();
    g.roundRect(midt - hx, ys - 9 * k, 2 * hx, 18 * k, 5);
    g.clip();
    skær(x, ys, 24 * k, LYS, 0.7);
    g.restore();
    cirkel(x, ys, 5.2 * k + 0.8);
    g.fillStyle = rgb(LYS);
    g.fill();
    const y = ys + 9 * k + p.str * 0.85, str = p.str * 0.95;
    if (uden) {
      tekst(S.ingen, midt, y, { str });
      tekst(`${S.stråler} →`, midt + hx, y, { str, align: 'right' });
    } else {
      tekst(`← ${S.svagere}`, midt - hx, y, { str, align: 'left', fed: plet < -0.3 });
      tekst(S.før, midt, y, { str, a: 0.8 });
      tekst(`${S.stærkere} →`, midt + hx, y, { str, align: 'right', fed: plet > 0.3 });
    }
  }
  // Søjlen er i rigtigt mål. Skalaen går til 900, så rent uran er en streg, man næsten ikke kan se
  function tegnSøjle(a) {
    if (a < 0.02) return;
    const x = p.sx, br = klem(30 * p.k, 18, 40), bund = p.yb + 4, højst = bund - p.ys - 32 * p.k - p.str, h = (søjle / TAL.radium) * højst;
    g.save();
    g.globalAlpha *= a;
    skær(x, bund - h * 0.6, br * 0.9 + h * 0.4, STRÅL, 0.35 * klem(søjle / TAL.polonium, 0, 1));
    if (h > 0.5) {
      const f = g.createLinearGradient(0, bund, 0, bund - h);
      f.addColorStop(0, rgb(bland(STRÅL, BLÆK, 0.35)));
      f.addColorStop(1, rgb(STRÅL));
      g.fillStyle = f;
      g.fillRect(x - br / 2, bund - h, br, h);
      g.strokeStyle = rgb(BLÆK);
      g.lineWidth = 1.5;
      g.strokeRect(x - br / 2, bund - h, br, h);
    }
    vej([[x - br * 0.9, bund], [x + br * 0.9, bund]]);
    blæk(1.6);
    tekst(S.uran, x, bund + p.str * 0.95, { str: p.str * 0.9 });
    const [tal, resten] = [String(Math.round(søjle)), S.gange('').trim()];
    if (søjle >= 1) { tekst(tal, x, bund - h - p.str * 1.75, { fed: true, str: p.str * 1.35 }); tekst(resten, x, bund - h - p.str * 0.65, { str: p.str * 0.9 }); }
    g.restore();
  }
  function hylden(a) {
    if (a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    const br = Math.min(W * 0.92, 520 * p.k);
    g.fillStyle = rgb(bland(PAPIR, BLÆK, 0.2));
    g.fillRect(p.midt - br / 2, p.yh, br, 5);
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.3;
    g.strokeRect(p.midt - br / 2, p.yh, br, 5);
    if (!['hylde', 'fundet'].includes(j.fase)) tekst(S.hylde, p.midt - br / 2 + 4, p.yh - p.str * 0.8, { align: 'left', str: p.str * 0.92 });
    g.restore();
  }

  // ---------- Del 1 og 2 ----------
  const t01 = () => (an ? klem(an.t / VARER[an.slags], 0, 1) : 1);
  const strålerNu = (i) => (j.målt[i] ? (TRIN[j.trin].del[i].stærk ? 0.6 : 0.1) : 0);
  const pladser = () => {
    // Alt, man kan trykke på nu: { x, y, br, h, gør, i }
    const m = muligt(j), h = p.gh;
    if (an) return [];
    if (j.fase === 'gaffel') return m.map(([n, i]) => ({ x: sideX(TRIN[j.trin], i), y: p.yb, br: h * 0.86, h, gør: n, i }));
    if (j.fase === 'hylde') return m.map(([n, i]) => ({ x: hyldeX(i, true), y: p.yh - 1, br: h * 0.8 * p.mellem, h: h * p.mellem, gør: n, i }));
    if (['klar', 'fundet', 'rens'].includes(j.fase)) return [{ x: p.midt, y: p.yb, br: h * 0.95, h: h * (j.fase === 'klar' && j.trin || j.fase === 'rens' ? 0.62 : 1), gør: m[0][0], i: 0 }];
    return [];
  };
  function drys(x, y, h, u, farve) { // korn, der falder gennem væsken
    if (rolig || u <= 0 || u >= 1) return;
    for (let i = 0; i < 26; i++) {
      const v = (fast(i) * 0.7 + u * 1.5) % 1;
      cirkel(x + (fast(i + 30) - 0.5) * h * 0.6, y - h * 0.64 * (1 - v), h * 0.016 + 0.6);
      g.fillStyle = rgb(farve, 0.9);
      g.fill();
    }
  }
  function delingen(t, u) { // u: 0-1
    const h = p.gh, { midt, yb, side } = p, ind = glat(0, 0.2, u), sker = glat(0.25, 0.68, u), ud = glat(0.74, 1, u);
    if (t.form === 'rør') {
      ting(TRIN[1].del[1].id, midt, yb, 1, { a: 1 - ind, stråle: 0.5 });
      g.save(); g.globalAlpha *= ind * (1 - ud); rør(midt, yb, h, { farve: t.farve, varme: glat(0.15, 0.3, u), sort: sker }); g.restore();
      ting(t.del[0].id, mix(midt - h * 0.8, side[0], ud), yb, 1, { a: ud });
      ting(t.del[1].id, mix(midt + h * 0.8, side[1], ud), yb, 1, { a: ud });
      return;
    }
    if (j.trin) ting(TRIN[j.trin - 1].del[1].id, midt, yb, 1, { a: 1 - ind, stråle: 0.5 });
    const x = mix(midt, sideX(t, 0), ud), farve = bland(j.trin ? KLAR : t.farve, t.del[0].farve, sker);
    g.save();
    g.globalAlpha *= j.trin ? ind : 1;
    if (j.trin === 0 && sker < 1 && !rolig) { // gassen bobler gennem et tyndt rør
      vej([[x + h * 0.5, yb - h * 1.25], [x + h * 0.12, yb - h * 1.25], [x + h * 0.12, yb - h * 0.2]]);
      blæk(3.4, 0.75 * (1 - ud));
    }
    glas(x, yb, h, { farve, bund: t.bund, bundH: sker * (1 - ud) });
    if (sker < 1 && !rolig) {
      if (j.trin === 0) for (let i = 0; i < 12; i++) { const v = (fast(i) + ur * 1.3) % 1; cirkel(x + h * 0.12 + (fast(i + 5) - 0.5) * h * 0.3 * v, yb - h * (0.2 + 0.46 * v), 1 + 2 * v); blæk(1, 0.7 * ind); }
      else for (let i = 0; i < 4; i++) { const v = (i / 4 + ur * 1.6) % 1; cirkel(x + (fast(i) - 0.5) * 6, yb - h * (1.35 - 0.65 * v), h * 0.028); g.fillStyle = rgb([120, 150, 190], ind); g.fill(); }
    }
    drys(x, yb, h, sker, t.bund);
    g.restore();
    ting(t.del[1].id, mix(midt, sideX(t, 1), ud), yb, mix(0.7, 1, ud), { a: ud });
  }
  function navnSkilt(id, x, i) {
    const y = p.yb + 13 + p.str * 0.7, målt = j.målt[i], str = p.str;
    if (!målt) { tekst(T.glas[id].skilt, x, y, { fed: true, str }); return; }
    const st = TRIN[j.trin].del[i].stærk;
    tekst(T.glas[id].skilt, x, y, { fed: true, str });
    tekst(st ? `▲ ${S.stærkere}` : `▼ ${S.svagere}`, x, p.yb - p.gh - 9 - p.str * 0.6, { str, fed: st });
  }
  function tegnKemi() {
    const u = t01(), t = TRIN[j.trin], { midt, yb } = p, slags = an?.slags;
    harSkær = false;
    const iHylde = j.fase === 'hylde', antal = j.hylde.length;
    // Hylden og det, der står på den. Under 'følg' er det sidste glas på vej derned
    hylden(antal ? (antal === 1 && slags === 'følg' ? u : 1) : 0);
    måler();
    const stor = iHylde || j.fase === 'fundet' ? 1 : 0, s = slags === 'hylden' ? glat(0, 1, u) : stor;
    j.hylde.forEach((id, i) => {
      if (slags === 'følg' && i === antal - 1) return;
      if (id === RADIUM_GLAS && ['fundet', 'rens', 'rest'].includes(j.fase)) return;
      if (slags === 'find' && an.i === i) return;
      const x = mix(hyldeX(i, false), hyldeX(i, true), s), puls = iHylde && id === RADIUM_GLAS ? glat(vinkVed, vinkVed + 1, ur) * (rolig ? 0.4 : 0.28 + 0.22 * Math.sin(ur * 3)) : 0;
      ting(id, x, p.yh - 1, mix(p.lille, p.mellem, s), { stråle: puls * s, a: j.prøvet.includes(i) ? 0.55 : 1 });
    });
    if (slags === 'del') delingen(t, u);
    else if (j.fase === 'klar' || j.fase === 'fund' || j.fase === 'navn') {
      const fra = slags === 'følg' ? TRIN[an.fra.trin] : j.fase === 'klar' ? TRIN[j.trin - 1] : t; // delingen, man kom fra
      const q = slags === 'følg' ? glat(0, 1, u) : 1;
      if (!fra) glas(midt, yb, p.gh, { farve: t.farve, stråle: 0.35 });
      else {
        ting(fra.del[1].id, mix(sideX(fra, 1), midt, q), yb, 1, { stråle: j.fase === 'klar' ? 0.6 : 0.9 });
        if (q < 1) ting(fra.del[0].id, mix(sideX(fra, 0), hyldeX(antal - 1, false), q), mix(yb, p.yh - 1, q), mix(1, p.lille, q));
        else if (slags === 'følg') ting(fra.del[0].id, hyldeX(antal - 1, false), p.yh - 1, p.lille);
      }
      if (!fra) tekst(S.gange(TAL.sten), midt, yb + 13 + p.str * 0.7, { fed: true });
      if (j.fase === 'navn') navnet(S.polonium, W * 0.2, yb - p.gh * 0.45, u);
    } else if (j.fase === 'gaffel' || j.fase === 'blind') {
      const blind = j.fase === 'blind' ? glat(0, 1, slags === 'følg' ? u : 1) : slags === 'tilbage' ? 1 - glat(0, 1, u) : 0, valgt = j.fulgt ?? an?.fra.fulgt;
      t.del.forEach((d, i) => {
        let x = sideX(t, i), vist = true;
        if (slags === 'mål' && an.i === i) { const q = glat(0, 0.2, u) - glat(0.82, 1, u); x = mix(x, midt, q); vist = q < 0.05; }
        if (blind && i === valgt) { x = mix(x, midt, blind); vist = blind < 0.05; }
        ting(d.id, x, yb, 1, { stråle: slags === 'mål' && an.i === i ? strålerNu(i) * glat(0.3, 0.6, u) : strålerNu(i), a: blind && i !== valgt ? mix(1, 0.35, blind) : 1 });
        if (vist) navnSkilt(d.id, x, i);
      });
    } else if (iHylde && slags === 'hylden') ting('sort', midt, yb, 1, { a: 1 - u, stråle: 0.9 * (1 - u) });
    else if (iHylde && slags === 'find') {
      const q = glat(0, 0.25, u) - glat(0.78, 1, u);
      ting(j.hylde[an.i], mix(hyldeX(an.i, true), midt, q), mix(p.yh - 1, yb, q), mix(p.mellem, 1, q), { stråle: 0.08 * q });
    } else if (j.fase === 'fundet') {
      const q = slags === 'find' ? glat(0, 0.3, u) : 1;
      ting(RADIUM_GLAS, mix(hyldeX(0, true), midt, q), mix(p.yh - 1, yb, q), mix(p.mellem, 1, q), { stråle: 0.4 + 0.25 * q });
    } else if (j.fase === 'rens' || j.fase === 'rest') salt(slags, u);
    tegnSøjle(['fund', 'navn', 'rens', 'rest'].includes(j.fase) ? (slags === 'følg' || slags === 'tag' ? glat(0.6, 1, u) : 1) : 0);
    if (harSkær) { // skæret er ikke noget, man kan se i virkeligheden. På hylden i del 2 er der kun plads ved siden af pladen
      const str = Math.max(11, p.str * 0.85), vedPladen = iHylde || j.fase === 'fundet';
      tekst(S.tegnet, vedPladen ? W - 6 : midt + Math.min(W * 0.46, 260 * p.k) - 4, vedPladen ? yb - p.gh * 0.5 : p.yh - p.str * 0.8, { str, align: 'right' });
    }
    for (const q of pladser()) blå(q.x, q.y, q.br, q.h);
  }
  function salt(slags, u) {
    const { midt, yb } = p, h = p.gh, hvid = [244, 242, 236], n = j.omgang, lys = [0.45, 0.6, 0.75, 1];
    if (slags === 'tag') {
      const q = glat(0.1, 0.75, u);
      g.save(); g.globalAlpha *= 1 - glat(0.6, 0.9, u); glas(midt, yb, h, { farve: bland([222, 200, 84], KLAR, q), bund: hvid, bundH: q, stråle: 0.5 }); drys(midt, yb, h, q, hvid); g.restore();
      g.save(); g.globalAlpha *= glat(0.6, 0.95, u); skål(midt, yb, h, { farve: hvid, stråle: lys[0] }); g.restore();
    } else if (slags === 'rens') {
      const ind = glat(0, 0.18, u), q = glat(0.25, 0.7, u), ud = glat(0.75, 1, u);
      g.save(); g.globalAlpha *= 1 - ind; skål(midt, yb, h, { farve: hvid, mængde: MÆNGDE[n - 1], stråle: lys[n - 1] }); g.restore();
      g.save(); g.globalAlpha *= ind * (1 - ud); glas(midt, yb, h, { farve: KLAR, bund: hvid, bundH: q * MÆNGDE[n], stråle: lys[n] * 0.7 }); drys(midt, yb, h, q, hvid); g.restore();
      g.save(); g.globalAlpha *= ud; skål(midt, yb, h, { farve: hvid, mængde: MÆNGDE[n], stråle: lys[n] }); g.restore();
    } else skål(midt, yb, h, { farve: hvid, mængde: MÆNGDE[n], stråle: lys[n] });
  }
  function navnet(t, x, y, u) {
    const a = glat(0, 0.6, u), str = Math.min(46 * p.k, W * 0.082) * (rolig ? 1 : 1 + 0.35 * (1 - glat(0, 0.7, u)));
    skær(x, y, str * 2.6, STRÅL, 0.28 * a);
    tekst(t, x, y, { a, str: Math.max(25, str), bog: true });
  }

  // ---------- Del 3: stregerne ----------
  const foto = () => { const sh = klem(H * 0.25, 42, 110), m = 10, y1 = p.str * 1.7; return { m, br: W - 2 * m, sh, y1, y2: y1 + sh, yn: Math.max(y1 + sh + 20, H - sh - p.str * 1.5) }; };
  const nmX = (nm) => { const f = foto(); return f.m + ((nm - UDSNIT[0]) / (UDSNIT[1] - UDSNIT[0])) * f.br; };
  function strimmel(x0, y, h, streger, { løft = 0 } = {}) {
    const f = foto();
    if (løft) { g.fillStyle = rgb(BLÆK, 0.18); g.fillRect(x0 + 5, y + 7, f.br, h); }
    g.fillStyle = rgb(NAT);
    g.fillRect(x0, y, f.br, h);
    g.save();
    g.beginPath();
    g.rect(x0, y, f.br, h);
    g.clip();
    for (const [nm, s, i] of streger) {
      const x = nmX(nm) - f.m + x0 + (i === ryst.i && ur - ryst.ved < 0.5 && !rolig ? 3 * Math.sin((ur - ryst.ved) * 40) : 0), br = 1.4 + 1.8 * s;
      const l = g.createLinearGradient(x - br * 3, 0, x + br * 3, 0);
      l.addColorStop(0, rgb([235, 232, 222], 0));
      l.addColorStop(0.5, rgb([235, 232, 222], 0.35 * s));
      l.addColorStop(1, rgb([235, 232, 222], 0));
      g.fillStyle = l;
      g.fillRect(x - br * 3, y, br * 6, h);
      g.fillStyle = rgb([242, 239, 230], 0.3 + 0.7 * s);
      g.fillRect(x - br / 2, y, br, h);
    }
    g.restore();
  }
  const FÆLLES = BARIUM.map(([nm, s], i) => [nm, s, i]);
  function tegnFoto() {
    const f = foto(), u = t01(), fundet = j.fase === 'radium', v = fundet ? (an?.slags === 'streg' ? u : 1) : 0, xr = nmX(RADIUM_NM);
    strimmel(f.m, f.y1, f.sh, [...FÆLLES, [RADIUM_NM, 0.5]]);
    tekst(S.stof, f.m, f.y1 - p.str * 0.8, { align: 'left', fed: true });
    const lagt = j.fase !== 'foto', by = mix(f.y2, f.yn, lagt ? 0 : b2.y), bx = f.m + (lagt ? 0 : b2.x * f.br);
    if (fundet) { // radiums streg lyser op, og der er intet under den
      g.save();
      g.globalCompositeOperation = 'lighter';
      skær(xr, f.y1 + f.sh / 2, f.sh * (0.5 + 0.5 * v), STRÅL, 0.75 * v);
      g.restore();
      g.fillStyle = rgb(bland([242, 239, 230], [196, 255, 150], v));
      g.fillRect(xr - 1.2 - v, f.y1, 2.4 + 2 * v, f.sh);
    }
    strimmel(bx, by, f.sh, FÆLLES, { løft: lagt ? 0 : b2.y > 0.02 });
    if (!lagt && !an) { g.beginPath(); g.rect(Math.max(4, bx), by, Math.min(f.br, W - bx - 4), f.sh); g.strokeStyle = BLÅ_KANT; g.lineWidth = 5; g.stroke(); g.strokeStyle = BLÅ; g.lineWidth = 2.8; g.stroke(); }
    const ty = by + f.sh + p.str * 0.85;
    tekst(S.barium, lagt ? f.m : Math.max(f.m, bx), lagt ? ty : by - p.str * 0.8, { align: 'left', fed: true });
    if (lagt && !fundet) { tekst(S.blåt, W - f.m, ty, { align: 'right', a: 0.85 }); tekst(`← ${S.uv}`, f.m, ty + p.str * 1.4, { align: 'left', a: 0.85 }); }
    if (lagt && !fundet && !an) { // hver streg med en makker får en lille hage, så øjet kan følge dem
      for (const [nm] of BARIUM) { const x = nmX(nm); vej([[x, f.y2 - 5], [x, f.y2 + 5]]); g.strokeStyle = rgb(LYS, 0.9); g.lineWidth = 2; g.stroke(); }
    }
    if (!fundet) return;
    // Under strimlerne: navnet og stregen ved 60 og ved 900
    const y0 = ty + p.str * 1.1, rum = H - y0, str = klem(rum * 0.42, 24, 50);
    navnetVed(str, y0, rum, v);
  }
  function navnetVed(str, y0, rum, v) {
    const y = y0 + rum * 0.45;
    skær(W * 0.24, y, str * 2.4, STRÅL, 0.26 * v);
    tekst(S.radium, W * 0.24, y, { a: v, str, bog: true });
    if (rum < 44) return;
    const h = Math.min(rum - p.str * 1.7, 60), br = W * 0.2;
    [[S.før60, 0.09, 0.58], [S.nu900, 0.75, 0.83]].forEach(([t, s, x]) => {
      g.save();
      g.globalAlpha *= v;
      g.fillStyle = rgb(NAT);
      g.fillRect(W * x - br / 2, y0 + 4, br, h);
      g.fillStyle = rgb(bland([242, 239, 230], [196, 255, 150], 0.7), s);
      g.fillRect(W * x - 1.6, y0 + 4, 3.2, h);
      g.restore();
      tekst(t.replace(' gange uran', '×'), W * x, y0 + h + 4 + p.str * 0.8, { a: v, str: p.str * 0.95 });
    });
  }

  function tegn() {
    if (!W) return;
    p = geo();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    const iFoto = ['foto', 'lagt', 'radium'].includes(j.fase);
    if (an?.slags === 'lys') { // glassene toner ud, og fotografiet toner ind
      const u = t01(), nu = j;
      if (u < 0.5) { j = an.fra; const a = an; an = null; g.globalAlpha = 1 - 2 * u; tegnKemi(); an = a; j = nu; } else { g.globalAlpha = 2 * u - 1; tegnFoto(); }
      g.globalAlpha = 1;
    } else if (iFoto) tegnFoto();
    else tegnKemi();
  }

  // ---------- Tiden ----------
  function glid(dt) {
    ur += dt;
    let mere = false;
    if (an) {
      an.t = rolig ? 99 : an.t + dt;
      const u = t01();
      an.glid?.(u);
      if (u >= an.ved) sker(an);
      if (an.slags === 'soejle') søjle = mix(søjleFra, søjleTil, glat(0.05, 0.9, u) ** 1.4);
      if (u >= 1) slutAn();
      mere = true;
    }
    if (plet !== pletMål || pletFart) {
      if (rolig) { plet = pletMål; pletFart = 0; } else {
        for (let i = 0; i < 4; i++) { pletFart += ((pletMål - plet) * 90 - pletFart * 11) * (dt / 4); plet += pletFart * (dt / 4); }
        if (Math.abs(plet - pletMål) + Math.abs(pletFart) < 0.004) { plet = pletMål; pletFart = 0; }
      }
      mere = true;
    }
    if (b2.retur > 0) { b2.retur = Math.max(0, b2.retur - dt); const q = rolig ? 1 : 1 - Math.exp(-dt / 0.06); b2.y += ((b2.y < 0.55 ? 0 : 1) - b2.y) * q; if (!b2.retur) b2.y = Math.round(b2.y); mere = true; }
    if (ur - ryst.ved < 0.55) mere = true;
    // De lyseblå kanter og glasset, der stråler for meget, pulser blødt. Med ROLIG løber uret kun, til glasset har fået sit skær
    return mere || (!an && j.fase === 'hylde' && ur < vinkVed + 1) || (!rolig && !an && (pladser().length > 0 || j.fase === 'hylde'));
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? Math.min(0.05, Math.max(0, nu - sidst) / 1000) : 0;
    sidst = nu;
    const mere = !boks.hidden && glid(dt);
    tegn();
    if (mere) ramme = requestAnimationFrame(billede);
    else sidst = 0;
  }
  const tegnIgen = () => { if (!ramme && levende) { sidst = 0; ramme = requestAnimationFrame(billede); } };
  function tilpas() {
    const r = kort.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    [W, H] = [r.width, r.height];
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    tegn();
    tegnIgen();
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Handlingerne ----------
  const skriv = (t, færdig = false) => { linje.textContent = t; linje.classList.toggle('løst', færdig); };
  const sker = (a) => { if (!a.sket) { a.sket = true; a.sker?.(); } }; // det, der sker undervejs (ved), sker præcis én gang
  function slutAn() {
    const a = an;
    if (!a) return;
    an = null;
    sker(a);
    if (a.slags === 'soejle') søjle = søjleTil;
    a.bagefter?.();
    if (!an) visKnapper();
  }
  function start(slags, { i = 0, fra = j, ved = 1, sker: det = null, bagefter = null } = {}) {
    an = { slags, i, t: 0, fra, ved, sker: det, sket: false, bagefter };
    tegnIgen();
  }
  const voks = (til, bagefter) => { søjleFra = søjle; søjleTil = til; if (!rolig) lyd.sus(VARER.soejle); start('soejle', { bagefter }); };
  const sætPlet = (x) => { pletMål = x; if (!rolig) lyd.streng(x > 0.3 ? 1.7 : 0.8); };
  function udfør(navn, i = 0) {
    while (an) { an.t = 99; slutAn(); } // et tryk midt i en bevægelse gør den færdig
    const fra = j, t = TRIN[j.trin];
    j = gør(j, navn, i);
    if (j === fra) return;
    if (navn !== 'streg') lyd.klik();
    // 'mål' lader den anden knap stå, så man kan gå videre med det samme. Ellers venter knapperne, til bevægelsen er færdig
    if (navn === 'del') { skriv(T.trin[j.trin].sker); pletMål = 0; start('del', { fra, bagefter: () => skriv(T.gaffel) }); }
    else if (navn === 'mål') {
      const st = t.del[i].stærk;
      pletMål = 0;
      start('mål', { i, fra, ved: 0.28, sker: () => { sætPlet(st ? 0.78 : -0.72); skriv(j.målt.every(Boolean) ? T.vælg : st ? T.stærkere : T.svagere); } });
    } else if (navn === 'følg' && j.fase === 'blind') { start('følg', { i, fra, ved: 0.5, sker: () => { sætPlet(-0.94); skriv(T.trin[j.trin].blind); } }); }
    else if (navn === 'tilbage') { pletMål = 0; skriv(T.vælg); start('tilbage', { fra }); }
    else if (navn === 'følg' && j.fase === 'klar') { pletMål = 0; skriv(T.trin[j.trin].start); start('følg', { i, fra }); }
    else if (navn === 'følg') { søjle = 0; skriv(''); start('følg', { i, fra, bagefter: () => { sætPlet(1); voks(TAL.polonium, () => { skriv(T.fund); lyd.opdaget(); }); } }); }
    else if (navn === 'navngiv') { skriv(T.navn); start('navngiv', { fra }); }
    else if (navn === 'hylden') { pletMål = 0; vinkVed = ur + VINK; skriv(T.hylde); start('hylden', { fra }); }
    else if (navn === 'find') {
      const id = j.hylde[i], ja = j.fase === 'fundet';
      pletMål = 0;
      start('find', { i, fra, ved: 0.35, sker: () => { sætPlet(ja ? 0.7 : 0.05); skriv(ja ? T.fundet : T.hyldeSvar[id]); }, bagefter: () => { vinkVed = Math.min(vinkVed, ur); } });
    } else if (navn === 'tag') { søjle = 0; pletMål = 0; start('tag', { fra, bagefter: () => { skriv(T.rens[0]); sætPlet(0.7); voks(TAL.barium); } }); }
    else if (navn === 'rens') {
      pletMål = 0;
      start('rens', { fra, ved: 0.8, sker: () => { sætPlet(j.omgang === OMGANGE ? 1 : 0.7); skriv(T.rens[j.omgang]); }, bagefter: j.omgang === OMGANGE ? () => voks(TAL.radium, () => lyd.opdaget()) : null });
    } else if (navn === 'lys') { skriv(T.foto); lærred.setAttribute('aria-label', T.altFoto); start('lys', { fra }); }
    else if (navn === 'læg') { Object.assign(b2, { x: 0, y: 0, tag: null, retur: 0 }); skriv(T.lagt); lyd.streng(1.4); }
    else if (navn === 'streg') løs();
    visKnapper();
    tegnIgen();
  }
  // Barium lægges til med knappen: strimlen glider først på plads
  function lægSelv() {
    if (rolig) return udfør('læg');
    const [x, y] = [b2.x, b2.y];
    start('læg', { bagefter: () => udfør('læg') });
    an.glid = (u) => { b2.x = mix(x, 0, glat(0, 1, u)); b2.y = mix(y, 0, glat(0, 1, u)); };
    return visKnapper();
  }
  function løs() {
    skriv(T.radium, true);
    boks.classList.add('fundet');
    start('streg');
    if (!erLøst) påLøst?.();
    else lyd.opdaget();
    erLøst = true;
    const E = T.efter;
    efter.innerHTML = `<div class="tg-idag oeg-ved"><p class="tg-idag-titel">${esc(T.ved)}</p><p>${esc(T.kerne)}</p></div>`
      + `<div class="tg-idag"><p class="tg-idag-titel">${esc(E.titel)}</p><p>${esc(E.tekst)}</p></div>`
      + `<div class="tg-videre-række">${påVidere && T.videre ? `<button class="knap tg-videre">${esc(T.videre)} ›</button>` : ''}<button class="knap cg-link" data-gaa="${esc(T.link.gaa)}">${esc(T.link.tekst)} ›</button><button class="knap tg-igen">${esc(T.igen)}</button></div>`;
    efter.hidden = false;
  }

  // ---------- Knapperne ----------
  const KNAP = { del: () => T.trin[j.trin].knap, tilbage: () => `‹ ${T.tilbage}`, navngiv: () => T.fundKnap, hylden: () => T.navnKnap, tag: () => T.fundetKnap, rens: () => T.rensKnap, lys: () => T.lysKnap, læg: () => T.fotoKnap, streg: () => T.lagtKnap };
  function visKnapper() {
    delLinje.textContent = T.dele[['klar', 'gaffel', 'blind', 'fund', 'navn'].includes(j.fase) ? 0 : ['foto', 'lagt', 'radium'].includes(j.fase) ? 2 : 1];
    lærred.style.touchAction = j.fase === 'foto' ? 'none' : 'manipulation';
    const venter = Boolean(an) && !['mål', 'find'].includes(an.slags), fokus = knapper.contains(document.activeElement);
    knapper.classList.toggle('venter', venter);
    knapper.inert = venter;
    const m = muligt(j), side = $('.tg-side');
    if (j.fase === 'gaffel' && TRIN[j.trin].byt) m.reverse(); // knapperne står som glassene på tegningen
    side.classList.toggle('cg-to', m.length > 1); // mindre plads til linjen på en telefon på langs
    side.classList.toggle('cg-tre', m.length > 2);
    const liste = m.map(([n, i = 0]) => {
      const id = n === 'find' ? j.hylde[i] : TRIN[j.trin].del[i]?.id;
      const t = n === 'mål' || n === 'følg' ? T.glas[id][n] : n === 'find' ? T.glas[id].hylde : KNAP[n]();
      const stille = n === 'mål' || n === 'find' || n === 'følg' || n === 'tilbage' || n === 'læg' || n === 'streg';
      return `<button class="knap cg-knap${stille ? '' : ' cg-vigtig'}" data-goer="${n}" data-i="${i}">${esc(t)}${n === 'mål' || n === 'find' || n === 'tilbage' ? '' : ' ›'}</button>`;
    }).join('');
    if (knapper.innerHTML !== liste) knapper.innerHTML = liste;
    if (fokus && !venter) knapper.querySelector('button')?.focus({ preventScroll: true });
  }

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  const under = (x, y) => pladser().find((q) => Math.abs(x - q.x) <= Math.max(26, q.br / 2 + 8) && y <= q.y + 14 && y >= q.y - Math.max(44, q.h + 8));
  function trykStreg(x, y) {
    const f = foto();
    if (y < f.y1 - 8 || y > f.y2 + f.sh + 8) return;
    const alle = [...BARIUM.map(([nm], i) => [nm, i]), [RADIUM_NM, -1]], [nm, i] = alle.reduce((a, c) => (Math.abs(nmX(c[0]) - x) < Math.abs(nmX(a[0]) - x) ? c : a));
    if (Math.abs(nmX(nm) - x) > 26) return;
    if (i < 0) { udfør('streg'); return; }
    ryst = { i, ved: ur };
    skriv(T.makker);
    lyd.tik();
    tegnIgen();
  }
  const ned = (h) => {
    if (!h.isPrimary || h.target !== lærred) return;
    const [x, y] = lokal(h);
    if (j.fase === 'foto' && !an) {
      const f = foto();
      if (y < mix(f.y2, f.yn, b2.y) - 14) return;
      b2.tag = { nr: h.pointerId, x, y, x0: b2.x, y0: b2.y };
      b2.retur = 0;
      lærred.setPointerCapture?.(h.pointerId);
    }
  };
  const flyt = (h) => {
    if (b2.tag?.nr === h.pointerId) {
      const [x, y] = lokal(h), f = foto();
      b2.x = klem(b2.tag.x0 + (x - b2.tag.x) / f.br, -0.5, 0.5);
      b2.y = klem(b2.tag.y0 + (y - b2.tag.y) / Math.max(30, f.yn - f.y2), 0, 1.05);
      tegnIgen();
    } else if (h.pointerType === 'mouse' && h.target === lærred) { const [x, y] = lokal(h); lærred.style.cursor = j.fase === 'foto' ? 'grab' : j.fase === 'lagt' || under(x, y) ? 'pointer' : ''; }
  };
  const op = (h) => {
    if (b2.tag?.nr !== h.pointerId) return;
    const rørt = Math.abs(b2.x - b2.tag.x0) + Math.abs(b2.y - b2.tag.y0) > 0.02;
    b2.tag = null;
    if (!rørt) return;
    if (b2.y < 0.55 && Math.abs(b2.x) < 0.055) { udfør('læg'); return; } // tæt på tæller (stilguiden B5)
    b2.retur = 0.35;
    if (b2.y < 0.55) skriv(T.skæv);
    tegnIgen();
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (k?.classList.contains('ag-forord-knap')) { lyd.klik(); visGåden(); } else if (k?.dataset.goer) { if (k.dataset.goer === 'læg') lægSelv(); else udfør(k.dataset.goer, Number(k.dataset.i)); }
    else if (k?.classList.contains('tg-videre')) påVidere?.();
    else if (k?.classList.contains('tg-igen')) {
      lyd.klik();
      fjern();
      lavGåde(felt, null, { rolig, tekster, løst: true, påLøst, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    } else if (h.target === lærred) {
      const [x, y] = lokal(h);
      if (j.fase === 'lagt') trykStreg(x, y);
      else if (an && !['lys', 'læg'].includes(an.slags)) { an.t = 99; tegnIgen(); } // et tryk springer bevægelsen over
      else { const q = under(x, y); if (q) udfør(q.gør, q.i); }
    }
  };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: op, click: klik };
  for (const [navn, f] of Object.entries(lyttere)) felt.addEventListener(navn, f);

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager.disconnect();
    for (const [navn, f] of Object.entries(lyttere)) felt.removeEventListener(navn, f);
    felt.classList.remove('tg-felt');
    felt.replaceChildren();
  }

  skriv(T.trin[0].start + (erLøst ? ` ${T.løstFør}` : ''));
  visKnapper();
  tilpas();
  return Object.assign(api, {
    fjern,
    test: {
      visGåden, udfør, lægSelv,
      spol: (sek = 1) => { for (let t = 0; t < sek; t += 0.02) glid(0.02); tegn(); tegnIgen(); },
      tilstand: () => ({ ...j, an: an?.slags ?? null, plet, pletMål, søjle, b2: { x: b2.x, y: b2.y }, linje: linje.textContent, løst: erLøst, vink: glat(vinkVed, vinkVed + 1, ur), harSkær, kører: Boolean(ramme), W, H, forord: Boolean($('.ag-forord')) }),
      // Midten af det, man kan trykke på (px på lærredet), og stregernes plads
      steder: () => pladser().map((q) => ({ x: q.x, y: q.y - q.h / 2, gør: q.gør, i: q.i })),
      foto: () => { const f = foto(); return { ...f, nu: mix(f.y2, f.yn, b2.y), radium: nmX(RADIUM_NM), barium: BARIUM.map(([nm]) => nmX(nm)) }; },
    },
  });
}
