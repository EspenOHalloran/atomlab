// Skuret i bogen om Marie Curie (Opdagelserne, docs/drejebog-curie.md afsnit 7, C5 24. december 2026).
// Del 1: Et ton rester tipper af på gården, og ved siden af står det, der er i det. Del 2: Krystallerne bliver færre, og atomvægten klatrer
// fra 138 til 226,45, til brikken falder på plads som nummer 88. Del 3 (wow 2): Lampen slukkes, og glassene lyser ét efter ét. Man kan
// føre en hånd hen foran dem. Del 4: "Det vidste de" og "Det ved vi nu" (almindelig HTML, .cs-par).
//
// Reglerne (hvad man kan gøre hvornår), tallene, glassene og teksterne står i js/data/opdagelser/curie-skur.js. lavSkur(felt, { rolig, lav,
// tekster, påVidere, medForord }) som i de andre bøger. Tegner kun, når noget bevæger sig.
//
// Sådan lyser glassene: Rummet tegnes én gang i tre farver (lampe, nat og "oplyst"). Hvert glas får sit eget lille billede (byg): det
// udsnit af det oplyste rum, som glassets lys når, og saltet ovenpå. De lægges til natten med 'lighter', så lyset falder på brædder, planker
// og bord, og to glas ved siden af hinanden lyser op sammen. Hvert billede tegner derfor kun ca. 20 små billeder og regnen.
//
// Det, tegningen snyder med (til "Ærligt talt" i C8): Lyset var svagere, og øjnene skulle vænne sig til mørket i længere tid. Hvor mange
// glas der var, og hvor de stod, er vores. Lampen, krystallernes antal og de fire omgange er også vores. Det grønne skær i del 2 er tegnet.

import { GAMMELT_LYS, GLAS, KRYSTALLER, RADIUMLYS, SØJLE, TAL, gør, muligt, nytSkur } from '../data/opdagelser/curie-skur.js';
import { lyd } from '../lyd.js';

const BLÆK = [23, 21, 26], PAPIR = [241, 233, 216], STRÅL = [118, 186, 62], KLAR = [214, 222, 218], HVID = [250, 248, 240], GRUS = [128, 104, 82], LAMPE = [255, 206, 120], NAT = [9, 11, 19];
// Rummets farver: bag (væggen), streg, træ (planker og bord), gulv, rude (himlen gennem glastaget) og glas (kanten af glassene)
const FARVER = {
  lampe: { bag: PAPIR, streg: BLÆK, træ: [205, 190, 164], gulv: [214, 203, 182], rude: [120, 128, 146], glas: BLÆK, salt: HVID, a: 1 },
  nat: { bag: NAT, streg: [44, 50, 70], træ: [15, 17, 27], gulv: [7, 8, 14], rude: [19, 24, 40], glas: [50, 58, 82], salt: [30, 34, 48], a: 0.8 },
  lyst: { bag: [40, 56, 98], streg: [96, 124, 184], træ: [70, 92, 146], gulv: [34, 46, 80], rude: [30, 40, 70], glas: [120, 150, 214], salt: [120, 150, 214], a: 1 },
};
const VARER = { tip: 4.2, skift: 0.9, krystal: 3, brik: 1.5, sluk: 11.4, tænd: 1.3 };
const START = { 1: 2.7, 2: 4.9, 3: 6.7 }; // sekunder i mørke, før et glas begynder at kunne ses (efter dets nr)

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const bland = (a, b, t) => a.map((x, i) => Math.round(mix(x, b[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const fast = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }; // faste, tilfældige tal

export function lavSkur(felt, { rolig = false, lav = false, tekster = {}, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, S = T.skilte;
  let levende = true, W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, ur = 0;
  let s = nytSkur();
  let an = null; // bevægelsen lige nu: { slags, t, fra, bagefter }
  let mørke = 0; // sekunder i mørke (0: lampen er tændt)
  let hånd = null; // { x, y } på lærredet
  let rum = null; // de færdige billeder af skuret (byg), laves igen, når størrelsen skifter
  let regn = 0; // næste sus af regn

  felt.classList.add('tg-felt');
  const F = T.fare;
  felt.innerHTML = `<div class="tg cg cs"><div class="cg-kort"><canvas role="img"></canvas></div>`
    + '<div class="tg-side"><p class="cg-del"></p><p class="hs-linje tg-linje" aria-live="polite"></p>'
    + `<div class="cs-par" hidden><p class="cs-top">${esc(F.før)}</p><p class="cs-top">${esc(F.nu)}</p>${F.par.map(([før, nu], i) => `<button class="cs-før" data-goer="se" data-i="${i}" aria-expanded="false">${esc(før)}</button><p class="cs-nu" id="csNu${i}" aria-hidden="true">${esc(nu)}</p>`).join('')}</div>`
    + '<p class="cs-efter" aria-live="polite"></p><div class="cg-knapper" role="group"></div></div></div>';
  const $ = (q) => felt.querySelector(q);
  const boks = $('.cs'), kort = $('.cg-kort'), lærred = $('canvas'), linje = $('.tg-linje'), knapper = $('.cg-knapper'), delLinje = $('.cg-del'), par = $('.cs-par'), efter = $('.cs-efter');
  let g = lærred.getContext('2d');
  const hoved = g;
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif', bogSkrift = getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif';

  if (medForord) {
    const O = T.forord;
    boks.hidden = true;
    boks.insertAdjacentHTML('beforebegin', `<div class="ag-forord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p>`
      + `<p class="ag-forord-lille">${esc(O.lille)}</p><button class="knap ag-forord-knap">${esc(O.knap)} ›</button></div>`);
  }
  function visSkuret() {
    const forord = $('.ag-forord');
    if (!forord) return;
    forord.remove();
    boks.hidden = false;
    felt.scrollTop = 0;
    tilpas();
    if (!rolig && boks.animate) boks.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    tegnIgen();
  }

  // ---------- Klodserne ----------
  const str = () => klem(Math.min(W / 34, H / 22), 12.5, 17);
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const vej = (pkt, luk = false) => { g.beginPath(); pkt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (luk) g.closePath(); };
  const streg = (c = BLÆK, bred = 1.6, a = 1) => { g.strokeStyle = rgb(c, a); g.lineWidth = bred; g.stroke(); };
  const fyld = (c, a = 1) => { g.fillStyle = rgb(c, a); g.fill(); };
  function tekst(t, x, y, { px = str(), align = 'center', fed = false, farve = BLÆK, kant = PAPIR, a = 1, bog = false } = {}) {
    if (!t || a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    g.font = `${fed ? 'bold ' : ''}${px}px ${bog ? bogSkrift : skrift}`;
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
    if (r <= 0 || a <= 0.004) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(0.3, rgb(c, a * 0.5));
    f.addColorStop(0.62, rgb(c, a * 0.14));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // En bunke: b er halv bredde, h højden. Kanten er ujævn
  function bunke(x, y, b, h, nr = 0) {
    g.beginPath();
    g.moveTo(x - b, y);
    for (let i = 1; i < 22; i++) { const u = i / 22; g.lineTo(x - b + 2 * b * u, y - h * Math.sin(Math.PI * u) ** 1.15 * (0.93 + 0.12 * fast(i + nr))); }
    g.lineTo(x + b, y);
    g.closePath();
  }

  // ---------- Glassene i skuret ----------
  // Hver form tegner omridset (streg), væsken (svag) og saltet (stærk). x er midten, y bunden og h højden
  const TEGN = {
    skål: { bred: 1.25, salt: (x, y, h) => bunke(x, y - h * 0.1, h * 0.46, h * 0.34, 5), kant: (x, y, h) => { g.beginPath(); g.moveTo(x - h * 0.62, y - h * 0.34); g.quadraticCurveTo(x - h * 0.55, y, x - h * 0.3, y); g.lineTo(x + h * 0.3, y); g.quadraticCurveTo(x + h * 0.55, y, x + h * 0.62, y - h * 0.34); }, top: (x, y, h) => { g.beginPath(); g.ellipse(x, y - h * 0.34, h * 0.62, h * 0.07, 0, 0, 2 * Math.PI); } },
    flaske: { bred: 0.6, salt: (x, y, h) => { g.beginPath(); g.moveTo(x - h * 0.23, y - h * 0.02); g.lineTo(x - h * 0.23, y - h * 0.24); g.quadraticCurveTo(x - h * 0.05, y - h * 0.36, x + h * 0.23, y - h * 0.27); g.lineTo(x + h * 0.23, y - h * 0.02); g.closePath(); }, kant: (x, y, h) => { g.beginPath(); g.moveTo(x - h * 0.09, y - h * 0.86); g.lineTo(x - h * 0.09, y - h * 0.68); g.quadraticCurveTo(x - h * 0.26, y - h * 0.62, x - h * 0.26, y - h * 0.48); g.lineTo(x - h * 0.26, y); g.lineTo(x + h * 0.26, y); g.lineTo(x + h * 0.26, y - h * 0.48); g.quadraticCurveTo(x + h * 0.26, y - h * 0.62, x + h * 0.09, y - h * 0.68); g.lineTo(x + h * 0.09, y - h * 0.86); g.closePath(); }, top: (x, y, h) => { g.beginPath(); g.roundRect(x - h * 0.11, y - h, h * 0.22, h * 0.13, h * 0.03); } },
    rør: { bred: 0.9, salt: (x, y, h) => { g.beginPath(); for (const [d, n] of [[-0.24, 0.34], [0, 0.44], [0.24, 0.3]]) g.roundRect(x + h * (d - 0.055), y - h * (0.16 + n), h * 0.11, h * n, h * 0.05); }, kant: (x, y, h) => { g.beginPath(); for (const d of [-0.24, 0, 0.24]) g.roundRect(x + h * (d - 0.075), y - h * (0.88 + d * 0.2), h * 0.15, h * (0.74 + d * 0.2), h * 0.075); }, top: (x, y, h) => { g.beginPath(); g.roundRect(x - h * 0.42, y - h * 0.16, h * 0.84, h * 0.16, h * 0.02); } },
    kolbe: { bred: 0.85, væske: (x, y, h) => vej([[x - h * 0.4, y - h * 0.02], [x - h * 0.24, y - h * 0.36], [x + h * 0.24, y - h * 0.36], [x + h * 0.4, y - h * 0.02]], true), salt: (x, y, h) => bunke(x, y - h * 0.02, h * 0.36, h * 0.13, 9), kant: (x, y, h) => { g.beginPath(); g.moveTo(x - h * 0.1, y - h * 0.95); g.lineTo(x - h * 0.1, y - h * 0.68); g.lineTo(x - h * 0.42, y - h * 0.06); g.quadraticCurveTo(x - h * 0.44, y, x - h * 0.36, y); g.lineTo(x + h * 0.36, y); g.quadraticCurveTo(x + h * 0.44, y, x + h * 0.42, y - h * 0.06); g.lineTo(x + h * 0.1, y - h * 0.68); g.lineTo(x + h * 0.1, y - h * 0.95); }, top: (x, y, h) => { g.beginPath(); g.ellipse(x, y - h * 0.95, h * 0.12, h * 0.025, 0, 0, 2 * Math.PI); } },
    bæger: { bred: 0.75, væske: (x, y, h) => { g.beginPath(); g.rect(x - h * 0.33, y - h * 0.55, h * 0.66, h * 0.53); }, salt: (x, y, h) => bunke(x, y - h * 0.02, h * 0.32, h * 0.18, 14), kant: (x, y, h) => { g.beginPath(); g.moveTo(x - h * 0.38, y - h * 0.84); g.lineTo(x - h * 0.34, y - h * 0.8); g.lineTo(x - h * 0.34, y - h * 0.06); g.quadraticCurveTo(x - h * 0.34, y, x - h * 0.27, y); g.lineTo(x + h * 0.27, y); g.quadraticCurveTo(x + h * 0.34, y, x + h * 0.34, y - h * 0.06); g.lineTo(x + h * 0.34, y - h * 0.82); }, top: (x, y, h) => { g.beginPath(); g.ellipse(x, y - h * 0.82, h * 0.35, h * 0.04, 0, 0, 2 * Math.PI); } },
  };
  const skurGeo = () => {
    const smal = W < 520, lav2 = H < 260, h = Math.min(H * 0.165, W * (smal ? 0.13 : 0.112)), k = klem(Math.min(W / 700, H / 430), 0.5, 1.5);
    return { k, tag: H * 0.19, hylder: [H * 0.4, H * 0.605], bord: H * (lav2 ? 0.86 : 0.84), tyk: Math.max(4, H * 0.016), pyt: { x: W * 0.5, y: H * 0.945, b: W * 0.27, h: H * 0.036 },
      glas: GLAS.filter((q) => !q.bred || !smal).map((q) => { const ph = h * q.h * (q.hylde === 2 ? 1.16 : 1), halv = (ph * TEGN[q.form].bred) / 2 + W * 0.03; return { ...q, px: klem(W * q.x, halv, W - halv), py: [H * 0.4, H * 0.605, H * (lav2 ? 0.86 : 0.84)][q.hylde], ph }; }), lampe: { x: W * 0.5, y: H * 0.15, r: Math.max(9, 17 * k) } };
  };
  const ruder = (p) => Array.from({ length: 10 }, (_, i) => W * (-0.02 + i * 0.1155)).map((x) => [[x, p.tag], [W / 2 + (x - W / 2) * 1.55, 0]]);
  function tegnRum(farve, p) { // hele skuret i én farve, uden regn og lys
    const c = FARVER[farve], n = p.k;
    g.fillStyle = rgb(c.bag);
    g.fillRect(0, 0, W, H);
    for (let x = W * 0.035, i = 0; x < W; x += W * 0.0665, i++) { vej([[x, p.tag], [x, p.bord]]); streg(c.streg, 1, 0.16 * c.a + 0.05); if (i % 3 === 0) { cirkel(x + W * 0.03, mix(p.tag, p.bord, 0.2 + 0.6 * fast(i)), 1.6 * n); fyld(c.streg, 0.25); } }
    g.fillStyle = rgb(c.rude, farve === 'lampe' ? 0.55 : 1); // glastaget
    g.fillRect(0, 0, W, p.tag);
    for (const [a, b] of ruder(p)) { vej([a, b]); streg(c.streg, 2.2 * n, 0.9 * c.a); }
    for (const y of [0.45, 1]) { vej([[0, p.tag * y], [W, p.tag * y]]); streg(c.streg, y === 1 ? 4 * n : 1.6 * n, 0.9 * c.a); }
    g.fillStyle = rgb(c.gulv); // gulvet af asfalt og vandpytten
    g.fillRect(0, p.bord, W, H - p.bord);
    g.beginPath();
    g.ellipse(p.pyt.x, p.pyt.y, p.pyt.b, p.pyt.h, 0, 0, 2 * Math.PI);
    fyld(farve === 'lampe' ? [196, 196, 190] : bland(c.gulv, c.rude, 0.8));
    streg(c.streg, 1, 0.4);
    const planke = (x0, x1, y, h) => { g.fillStyle = rgb(c.træ); g.fillRect(x0, y, x1 - x0, h); g.strokeStyle = rgb(c.streg, c.a); g.lineWidth = 1.4; g.strokeRect(x0, y, x1 - x0, h); };
    for (const y of p.hylder) {
      planke(W * 0.02, W * 0.98, y, p.tyk);
      for (const x of [0.12, 0.5, 0.88]) { vej([[W * x, y + p.tyk], [W * x, y + p.tyk + 18 * n], [W * x + 14 * n, y + p.tyk]]); streg(c.streg, 1.4, 0.7 * c.a); }
    }
    for (const x of [0.05, 0.93]) planke(W * x, W * x + 9 * n, p.bord, H - p.bord);
    planke(-2, W + 2, p.bord, p.tyk * 1.7);
    for (const q of p.glas) {
      const f = TEGN[q.form], bred = Math.max(1, q.ph * 0.02);
      if (f.væske) { f.væske(q.px, q.py, q.ph); fyld(farve === 'lampe' ? KLAR : c.glas, farve === 'lampe' ? 0.7 : 0.12); }
      f.salt(q.px, q.py, q.ph);
      fyld(c.salt);
      if (farve === 'lampe') streg(c.streg, 0.9, 0.55);
      f.top(q.px, q.py, q.ph);
      if (q.form === 'rør') fyld(c.træ);
      streg(c.glas, bred, 0.75 * c.a);
      f.kant(q.px, q.py, q.ph);
      streg(c.glas, bred * 1.25, 0.95 * c.a);
    }
    // Lampen i loftet
    const l = p.lampe;
    vej([[l.x, 0], [l.x, l.y - l.r * 1.3]]);
    streg(c.streg, 1.6, c.a);
    vej([[l.x - l.r * 0.5, l.y - l.r * 1.3], [l.x + l.r * 0.5, l.y - l.r * 1.3], [l.x + l.r * 1.9, l.y - l.r * 0.2], [l.x - l.r * 1.9, l.y - l.r * 0.2]], true);
    fyld(farve === 'lampe' ? [92, 104, 88] : c.træ);
    streg(c.streg, 1.5, c.a);
    cirkel(l.x, l.y + l.r * 0.15, l.r * 0.62);
    fyld(farve === 'lampe' ? [255, 238, 186] : c.træ);
    streg(c.streg, 1.3, c.a);
  }
  // Et billede ved siden af skærmen (w × h px), tegnet med f
  function lag(w, h, f) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w * dpr));
    c.height = Math.max(1, Math.ceil(h * dpr));
    const før = g;
    g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineJoin = g.lineCap = 'round';
    f();
    g = før;
    return c;
  }
  function byg() {
    const p = skurGeo(), lampe = lag(W, H, () => tegnRum('lampe', p)), nat = lag(W, H, () => tegnRum('nat', p)), lyst = lag(W, H, () => tegnRum('lyst', p));
    const lys = p.glas.map((q) => {
      const r = q.ph * 2.3, c = q.gammel ? GAMMELT_LYS : RADIUMLYS, f = TEGN[q.form], my = q.py - q.ph * 0.25;
      return { x: q.px - r, y: my - r, r, c: lag(2 * r, 2 * r, () => {
        // Det, lyset når: rummet i lyse farver, tonet ud fra glasset
        g.drawImage(lyst, 0, 0, lyst.width, lyst.height, r - q.px, r - my, W, H);
        g.globalCompositeOperation = 'destination-in';
        const m = g.createRadialGradient(r, r, 0, r, r, r);
        [[0, 0.8], [0.2, 0.44], [0.45, 0.16], [0.72, 0.045], [1, 0]].forEach(([u, a]) => m.addColorStop(u, `rgba(0, 0, 0, ${a})`));
        g.fillStyle = m;
        g.fillRect(0, 0, 2 * r, 2 * r);
        g.globalCompositeOperation = 'lighter';
        skær(r, r, r * 0.85, c, 0.27);
        g.translate(r - q.px, r - my);
        if (f.væske) { f.væske(q.px, q.py, q.ph); fyld(c, 0.2); }
        g.save(); // saltet: hvidt inderst, farvet i kanten, og korn, så det ligner salt og ikke en lampe
        f.salt(q.px, q.py, q.ph);
        g.shadowColor = rgb(c, 0.9);
        g.shadowBlur = q.ph * 0.28 * dpr;
        fyld(bland(c, [255, 255, 255], 0.16), 0.74);
        g.shadowBlur = 0;
        g.clip();
        for (let i = 0; i < 70; i++) { cirkel(q.px + (fast(i) - 0.5) * q.ph * 1.1, q.py - q.ph * 0.5 * fast(i + 80), q.ph * (0.012 + 0.02 * fast(i + 9))); fyld(i % 3 ? [255, 255, 255] : bland(c, NAT, 0.6), i % 3 ? 0.26 : 0.4); }
        g.restore();
        f.kant(q.px, q.py, q.ph);
        streg(c, Math.max(1, q.ph * 0.02), 0.34);
        f.top(q.px, q.py, q.ph);
        streg(c, Math.max(1, q.ph * 0.016), 0.26);
      }) };
    });
    return { p, lampe, nat, lys };
  }
  // Hvor meget glas nr. i kan ses nu (0-1)
  function lysAf(q, i) {
    if (!mørke) return 0;
    const ud = an?.slags === 'tænd' ? 1 - glat(0, 0.6, t01()) : 1;
    if (rolig) return q.lys * glat(0.9, 2.8, mørke) * ud; // en blød toning, alle på samme tid
    const nr = q.nr ?? 3, fra = START[nr] + (nr === 1 ? 0 : (i % 9) * (nr === 2 ? 0.45 : 0.27));
    return q.lys * glat(fra, fra + 2.4, mørke) * (0.8 + 0.2 * glat(7, 13, mørke)) * ud; // øjnene vænner sig til mørket
  }
  function tegnRegn(p, nat) {
    const c = nat > 0.5 ? [120, 140, 190] : [250, 250, 250];
    g.save();
    g.beginPath();
    g.rect(0, 0, W, p.tag - 2 * p.k);
    g.clip();
    for (let i = 0; i < (lav ? 34 : 60); i++) { // dråberne løber ned ad glasset
      const u = rolig ? fast(i + 7) : (fast(i + 7) + ur * (0.35 + 0.5 * fast(i + 60))) % 1, x0 = W * fast(i), y = p.tag * u, x = W / 2 + (x0 - W / 2) * mix(1.55, 1, u), l = p.tag * (0.05 + 0.13 * fast(i + 30));
      vej([[x, y], [x - ((x0 - W / 2) * 0.55 * l) / p.tag, y + l]]);
      streg(c, 1.1, (nat > 0.5 ? 0.16 : 0.5) + 0.12 * fast(i + 3));
    }
    g.restore();
  }
  function tegnPyt(p, lysNu, nat) { // glassenes spejling, og en dråbe fra det utætte tag, der laver ringe
    const { x, y, b, h } = p.pyt, d = (ur / 2.3) % 1, dx = x - b * 0.28, slår = rolig ? 0 : klem((d - 0.32) / 0.68, 0, 1);
    g.save();
    g.beginPath();
    g.ellipse(x, y, b, h, 0, 0, 2 * Math.PI);
    g.clip();
    if (nat) {
      g.globalCompositeOperation = 'lighter';
      p.glas.forEach((q, i) => {
        if (Math.abs(q.px - x) > b * 1.1 || lysNu[i] < 0.01) return;
        const bølge = rolig ? 0 : Math.sin(ur * 2.1 + i) * 2 * p.k + (slår && slår < 1 ? Math.sin((q.px - dx) / (9 * p.k) - ur * 9) * 3 * p.k * (1 - slår) : 0);
        const c = q.gammel ? GAMMELT_LYS : RADIUMLYS, br = q.ph * (q.hylde === 2 ? 0.62 : 0.3);
        g.save();
        g.translate(q.px + bølge, y);
        g.scale(1, Math.max(0.35, (h * 2.2) / br));
        skær(0, 0, br, c, lysNu[i] * (q.hylde === 2 ? 0.55 : 0.2));
        g.restore();
      });
      g.globalCompositeOperation = 'source-over';
    }
    if (slår > 0 && slår < 1) for (const q of [1, 0.6]) { g.beginPath(); g.ellipse(dx, y, b * 0.42 * slår * q, h * 0.8 * slår * q, 0, 0, 2 * Math.PI); streg(nat ? RADIUMLYS : [90, 90, 96], 1.2, (nat ? 0.45 * Math.max(...lysNu, 0.1) : 0.5) * (1 - slår)); }
    g.restore();
    if (!rolig && d < 0.32) { const u = d / 0.32, dy = mix(p.tag, y, u * u); vej([[dx, dy - 7 * p.k], [dx, dy]]); streg(nat ? [130, 150, 200] : [90, 96, 110], 1.6, nat ? 0.4 : 0.6); }
  }
  function tegnHånd(nat) { // hånden er en skygge: Den lyser ikke selv, den dækker for glassene
    if (!hånd || nat < 0.5) return;
    const e = Math.min(W, H) * 0.115, { x, y } = hånd, P = (a, b) => [x + a * e, y + b * e];
    g.save();
    g.globalAlpha = 0.96;
    const del = (a, b, bred) => { vej([P(...a), P(...b)]); g.lineWidth = bred * e; g.stroke(); };
    for (const [c, m] of [[[30, 38, 62], 0.05], [[4, 5, 9], 0]]) { // en tynd, lidt lysere kant og så skyggen
      g.strokeStyle = g.fillStyle = rgb(c);
      del([0.05, 1.9], [0.75, 9], 0.86 + m);
      g.beginPath(); g.roundRect(x - (0.56 + m / 2) * e, y + (0.98 - m / 2) * e, (1.16 + m) * e, (1.24 + m) * e, 0.42 * e); g.fill();
      del([-0.4, 1.2], [-0.62, 0.24], 0.27 + m);
      del([-0.11, 1.1], [-0.15, 0.14], 0.28 + m);
      del([0.19, 1.15], [0.28, 0.26], 0.27 + m);
      del([0.46, 1.3], [0.68, 0.6], 0.23 + m);
      del([-0.36, 1.85], [-1.02, 1.22], 0.3 + m);
    }
    g.restore();
  }
  function tegnSkur() {
    rum ??= byg();
    const { p } = rum, nat = an?.slags === 'tænd' ? 1 - glat(0.1, 1, t01()) : mørke ? glat(0, rolig ? 1.4 : 1.1, mørke) : 0;
    if (nat < 1) {
      g.drawImage(rum.lampe, 0, 0, W, H);
      const l = p.lampe, m = g.createRadialGradient(l.x, l.y, H * 0.1, l.x, H * 0.45, Math.max(W, H) * 0.72); // aften: mørkt i krogene, varmt ved lampen
      m.addColorStop(0, rgb([90, 60, 30], 0));
      m.addColorStop(1, rgb([48, 34, 26], 0.5));
      g.fillStyle = m;
      g.fillRect(0, 0, W, H);
      skær(l.x, l.y + 4, H * 0.8, LAMPE, 0.62);
      skær(l.x, l.y + 4, H * 0.16, [255, 244, 206], 0.9);
    }
    if (nat > 0) {
      g.save();
      g.globalAlpha = nat;
      g.fillStyle = rgb(NAT);
      g.fillRect(0, 0, W, H);
      g.globalAlpha = nat * (0.1 + 0.9 * glat(1.8, 9, rolig ? 9 : mørke)); // først er der næsten helt sort
      g.drawImage(rum.nat, 0, 0, W, H);
      g.restore();
    }
    const lysNu = p.glas.map(lysAf);
    tegnRegn(p, nat);
    if (nat > 0) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      rum.lys.forEach((q, i) => { if (lysNu[i] > 0.004) { g.globalAlpha = lysNu[i]; g.drawImage(q.c, q.x, q.y, 2 * q.r, 2 * q.r); } });
      g.restore();
    }
    tegnPyt(p, lysNu, nat > 0.5);
    if (nat > 0) for (const [x0, y0, x1, y1] of [[0, 0, W * 0.07, 0], [W, 0, W * 0.93, 0], [0, 0, 0, H * 0.13], [0, H, 0, H * 0.92]]) { // kanten forsvinder i mørket
      const k = g.createLinearGradient(x0, y0, x1, y1);
      k.addColorStop(0, rgb(NAT, nat));
      k.addColorStop(1, rgb(NAT, 0));
      g.fillStyle = k;
      g.fillRect(0, 0, W, H);
    }
    tegnHånd(nat);
  }

  // ---------- Del 1: gården ----------
  function tegnGård() {
    const u = s.fase === 'læs' ? 0 : an?.slags === 'tip' ? t01() : 1, jord = H * 0.84, k = klem(Math.min(W / 640, H / 400), 0.5, 1.5);
    // Skuret bagved, svagt
    const sx = W * 0.5, sb = W * 0.42, st = H * 0.3;
    vej([[sx - sb, jord], [sx - sb, st + H * 0.1], [sx - sb * 0.8, st], [sx + sb * 0.8, st], [sx + sb, st + H * 0.1], [sx + sb, jord]]);
    streg(BLÆK, 1.4, 0.22);
    for (let i = 0; i <= 12; i++) { const x = sx - sb + (2 * sb * i) / 12, x2 = sx + (x - sx) * 0.8; vej([[x, st + H * 0.1], [x2, st]]); streg(BLÆK, 1, 0.16); }
    vej([[sx - sb, st + H * 0.1], [sx + sb, st + H * 0.1]]); streg(BLÆK, 1.2, 0.22);
    vej([[0, jord], [W, jord]]);
    streg(BLÆK, 1.6, 0.8);
    // Bunken vokser, mens vognen vipper
    const v = glat(0.06, 0.3, u) * 0.62, fyldt = glat(0.2, 0.86, u), px = W * 0.47, bb = W * 0.2, bh = Math.min(H * 0.4, W * 0.3);
    if (fyldt > 0) {
      bunke(px, jord, bb * (0.35 + 0.65 * fyldt), bh * fyldt, 3);
      fyld(GRUS);
      streg(BLÆK, 1.5);
      for (let i = 0; i < 150; i++) { // korn og grannåle
        const a = (fast(i) - 0.5) * 2, x = px + a * bb * (0.3 + 0.62 * fyldt), y = jord - bh * fyldt * Math.cos((a * Math.PI) / 2) ** 1.3 * fast(i + 200) * 0.92;
        if (i % 9 === 0) { vej([[x, y], [x + 7 * k * (fast(i + 5) - 0.5), y - 5 * k * fast(i + 6)]]); streg([74, 92, 52], 1.4, 0.8); } else { cirkel(x, y, (0.8 + 1.4 * fast(i + 90)) * k); fyld(i % 2 ? BLÆK : [196, 172, 142], 0.45); }
      }
    }
    // Vognen: kassen vipper om sit højre hjørne
    const cx = W * 0.3, cy = jord - H * 0.13, b = W * 0.25, h = H * 0.16;
    vej([[cx - b * 0.45, jord - H * 0.085], [cx - b * 1.22, jord - H * 0.03]]); streg(BLÆK, 3 * k);
    g.save();
    g.translate(cx, cy);
    g.rotate(v);
    if (fyldt < 1) { bunke(-b * 0.5, -h, b * 0.47, H * 0.075 * (1 - fyldt), 8); fyld(GRUS); streg(BLÆK, 1.3); g.fillStyle = rgb(GRUS); g.fillRect(-b * 0.97, -h, b * 0.94, h); }
    vej([[-b, -h], [-b, 0], [0, 0], [0, -h * (1 - 0.94 * glat(0.02, 0.1, u))]]);
    streg(BLÆK, 2.4);
    g.beginPath(); g.rect(-b, -h, b, h); fyld(bland(PAPIR, GRUS, 0.35), 0.75);
    for (const q of [0.33, 0.66]) { vej([[-b, -h * q], [0, -h * q]]); streg(BLÆK, 1, 0.5); }
    g.restore();
    const hj = H * 0.085, hx = cx - b * 0.45;
    cirkel(hx, jord - hj, hj); fyld(PAPIR); streg(BLÆK, 2.4);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; vej([[hx - hj * Math.cos(a), jord - hj - hj * Math.sin(a)], [hx + hj * Math.cos(a), jord - hj + hj * Math.sin(a)]]); streg(BLÆK, 1.1, 0.7); }
    if (an?.slags === 'tip' && !rolig && u > 0.16 && u < 0.86) for (let i = 0; i < 70; i++) { // gruset falder
      const f = (fast(i) + ur * 1.5) % 1, x = mix(cx + 4, px + (fast(i + 4) - 0.5) * bb * 0.7, f), y = mix(cy - 4 + 5 * v, jord - bh * fyldt * 0.8, f * f);
      cirkel(x, y, (1.2 + 1.8 * fast(i + 7)) * k); fyld(i % 3 ? GRUS : BLÆK, 0.9);
    }
    // Det, der er i det
    const a = s.fase === 'læs' ? 0 : an?.slags === 'tip' ? glat(0.84, 1, u) : 1, gx = W * 0.84, gh = Math.min(H * 0.2, W * 0.13), gy = jord - H * 0.13;
    if (a > 0) {
      g.save();
      g.globalAlpha *= a;
      g.beginPath(); g.rect(gx - gh * 0.62, gy, gh * 1.24, 5 * k); fyld(bland(PAPIR, BLÆK, 0.2)); streg(BLÆK, 1.4);
      for (const q of [-0.46, 0.46]) { vej([[gx + gh * q, gy + 5 * k], [gx + gh * q * 1.12, jord]]); streg(BLÆK, 1.8); }
      TEGN.bæger.kant(gx, gy, gh); fyld(HVID, 0.5); streg(BLÆK, 1.7);
      TEGN.bæger.top(gx, gy, gh); streg(BLÆK, 1.1, 0.7);
      bunke(gx, gy - 1.5, gh * 0.12, gh * 0.06, 2); fyld(HVID); streg(BLÆK, 1);
      tekst(S.gram, gx, gy - gh - str() * 0.9, { fed: true });
      g.restore();
    }
    if (u > 0.8 || !an) tekst(S.ton, s.fase === 'læs' ? cx - b * 0.5 : px, s.fase === 'læs' ? cy - h - H * 0.075 - str() : jord + str() * 1.1, { fed: true, a: s.fase === 'læs' ? 1 : glat(0.8, 1, u) });
  }

  // ---------- Del 2: tallet ----------
  const talGeo = () => { const b = klem(Math.min(H * 0.215, W * 0.19), 40, 104), x = W - b * 0.62 - 6, x0 = (W - b * 1.45) / 2; return { b, x, y: (i) => H / 2 + (i - 1.5) * b * 1.07, x0, bund: H * 0.83, h: Math.min(H * 0.34, W * 0.27) }; };
  function brik(x, y, b, [nr, tegn, navn], { a = 1, ny = 0, tom = false } = {}) {
    if (a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    if (ny) skær(x, y, b * 1.25, STRÅL, 0.5 * ny);
    g.beginPath();
    g.roundRect(x - b / 2, y - b / 2, b, b, b * 0.08);
    if (tom) { g.setLineDash([5, 5]); streg(BLÆK, 1.6, 0.6); g.setLineDash([]); tekst(S.plads, x, y, { px: Math.max(12, b * 0.2), a: 0.8 }); g.restore(); return; }
    fyld(ny ? bland(HVID, STRÅL, 0.22) : bland(PAPIR, HVID, 0.6));
    streg(BLÆK, ny ? 2.4 : 1.5);
    const kant = null, navnPx = b * 0.165;
    tekst(String(nr), x - b * 0.42, y - b * 0.33, { px: Math.max(11, b * 0.19), align: 'left', kant });
    tekst(tegn, x, y + (navnPx >= 11 ? 0 : b * 0.08), { px: b * 0.44, bog: true, kant });
    if (navnPx >= 11) tekst(navn, x, y + b * 0.36, { px: navnPx, kant });
    g.restore();
  }
  function krystallerI(x, y, b, n, voks, nr) { // plader af salt i en bunke, tegnet i dybden bagfra
    for (let i = 0; i < n; i++) {
      const v = klem(voks * 1.6 - 0.6 * fast(i + nr), 0, 1), e = b * (0.13 + 0.09 * fast(i + nr + 7)) * v, d = (fast(i * 3 + nr) - 0.5) * 2, lag2 = fast(i + nr + 40) * Math.min(1, n / 26);
      if (e < 0.5) continue;
      const cx = x + d * b * mix(0.8, 0.45, lag2), cy = y - e * 0.4 - b * 0.42 * lag2 * (1 - d * d * 0.6), r = fast(i + nr + 13) * Math.PI, q = (a, m) => [cx + e * m * Math.cos(a + r), cy + e * m * 0.72 * Math.sin(a + r)];
      vej([q(0, 1), q(1, 0.72), q(Math.PI, 1), q(Math.PI + 1, 0.72)], true); fyld(i % 3 ? HVID : bland(HVID, BLÆK, 0.1)); streg(BLÆK, 1, 0.75);
      vej([q(0, 1), q(Math.PI + 1, 0.2), q(1, 0.72)]); streg(BLÆK, 0.7, 0.3);
    }
  }
  function tegnTal() {
    const p = talGeo(), kører = an?.slags === 'krystal', u = kører ? t01() : 1, n = s.omgang, f = kører ? n - 1 : n, skift = glat(0.5, 0.92, u), b = p.h * 0.95;
    const styrke = [0.1, 0.2, 0.36, 0.55, 0.7], væske = kører ? glat(0.02, 0.2, u) * (1 - glat(0.84, 1, u)) : 0;
    skær(p.x0, p.bund - p.h * 0.2, p.h * 1.5, STRÅL, mix(styrke[f], styrke[n], skift));
    // Skålen med vand og krystaller
    const y = p.bund, kant = () => { g.beginPath(); g.moveTo(p.x0 - b * 1.12, y - p.h * 0.5); g.quadraticCurveTo(p.x0 - b * 1.05, y, p.x0 - b * 0.7, y); g.lineTo(p.x0 + b * 0.7, y); g.quadraticCurveTo(p.x0 + b * 1.05, y, p.x0 + b * 1.12, y - p.h * 0.5); };
    kant(); g.closePath(); fyld(HVID, 0.45);
    if (væske > 0) { g.save(); kant(); g.closePath(); g.clip(); g.fillStyle = rgb([176, 200, 206], 0.6); g.fillRect(p.x0 - b * 1.2, y - p.h * 0.4 * væske, b * 2.4, p.h); g.restore(); }
    if (kører && f >= 0 && u < 0.4) krystallerI(p.x0, y - 3, b * 0.86, KRYSTALLER[f], 1 - glat(0.12, 0.38, u), f * 60);
    krystallerI(p.x0, y - 3, b * 0.86, KRYSTALLER[n], kører ? glat(0.45, 0.86, u) : 1, n * 60);
    kant(); streg(BLÆK, 2);
    g.beginPath(); g.ellipse(p.x0, y - p.h * 0.5, b * 1.12, p.h * 0.07, 0, 0, 2 * Math.PI); streg(BLÆK, 1.3, 0.8);
    if (kører && !rolig) for (let i = 0; i < 4; i++) { const m = (ur * 0.5 + i / 4) % 1, x = p.x0 + (i - 1.5) * b * 0.4, a = 0.35 * Math.sin(Math.PI * m) * glat(0.05, 0.2, u) * (1 - glat(0.5, 0.65, u)), yy = y - p.h * (0.58 + 0.35 * m); if (a > 0.01) { g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x - 7, yy - 8, x + 7, yy - 16, x, yy - 24); streg(BLÆK, 1.8, a); } }
    // Tallet: cifrene har hver sin faste plads
    const tal = mix(TAL[f], TAL[n], skift), t = (n === 4 && skift >= 1 ? TAL[4].toFixed(2) : String(Math.round(tal))).replace('.', ','), px = Math.min(H * 0.2, W * 0.17), top = H * 0.05 + px * 0.55;
    g.font = `${px}px ${bogSkrift}`;
    const c0 = g.measureText('0').width, br = [...t].map((q) => (q === ',' ? c0 * 0.5 : c0)), hel = br.reduce((a, q) => a + q, 0);
    [...t].reduce((x, q, i) => { tekst(q, x + br[i] / 2, top, { px, bog: true, kant: null }); return x + br[i]; }, p.x0 - hel / 2);
    tekst(`${S.vægt} ${S.hydrogen}`, p.x0, top + px * 0.55 + str() * 0.6, { a: 0.85 });
    // Søjlen i det periodiske system
    const nyt = s.fase === 'plads' && !kører, w = nyt ? (an?.slags === 'brik' ? t01() : 1) : 0;
    SØJLE.forEach((q, i) => { if (i < 3) brik(p.x, p.y(i), p.b, q); else if (w < 1) brik(p.x, p.y(3), p.b, q, { tom: true }); });
    if (nyt) { const m = glat(0.1, 0.9, w); brik(mix(p.x0, p.x, m), mix(y - p.h * 0.4, p.y(3), m) - Math.sin(Math.PI * m) * H * 0.12, p.b * mix(0.7, 1, m), SØJLE[3], { a: glat(0, 0.2, w), ny: 1 }); }
    const linjer = [S.omgang, S.tegnet].slice(0, H > 300 ? 2 : 1), lp = str() * 0.92;
    linjer.forEach((q, i) => tekst(q, p.x0, H - 9 - (linjer.length - 1 - i) * lp * 1.35, { px: lp, a: 0.8 }));
  }

  const t01 = () => (an ? klem(an.t / (rolig && an.slags === 'sluk' ? 3 : VARER[an.slags]), 0, 1) : 1);
  const billedet = (fase) => (['læs', 'glas'].includes(fase) ? tegnGård : ['tal', 'plads'].includes(fase) ? tegnTal : tegnSkur);
  function tegn() {
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    if (an?.slags !== 'skift') { billedet(s.fase)(); return; }
    const u = t01(), nu = s, a = an; // det ene billede toner ud, og det næste toner ind
    an = null;
    if (u < 0.5) s = a.fra;
    billedet(s.fase)();
    s = nu;
    an = a;
    g.globalCompositeOperation = 'destination-in'; // skuret er flere billeder oven på hinanden, så det tones til sidst og som ét
    g.fillStyle = `rgba(0, 0, 0, ${Math.abs(1 - 2 * u)})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }

  // ---------- Tiden ----------
  function glid(dt) {
    ur += dt;
    let mere = false;
    if (an) {
      an.t = rolig && !['sluk', 'tænd'].includes(an.slags) ? 99 : an.t + dt;
      if (t01() >= 1) slutAn();
      mere = true;
    }
    if (mørke && an?.slags !== 'tænd') {
      const før = mørke;
      mørke += dt;
      if (før < 1.3 && mørke >= 1.3 || rolig && før < 1) felt.classList.add('cs-bred'); // nu er der sort, så ingen ser scenen vokse
      if (!rolig && før < 4.2 && mørke >= 4.2) skriv(T.første); // det første glas er til at se, så man ved, at der sker noget
      if (før < 3 && mørke >= 3) visKnapper(); // et dobbelttryk på "Sluk lampen" tænder den ikke igen
      if ((regn -= dt) <= 0) { regn = 3; lyd.sus(5.5, 0.035); } // regnen på glastaget
    }
    return mere || (!rolig && billedet(s.fase) === tegnSkur && !boks.classList.contains('cs-fare')) || (rolig && mørke > 0 && mørke < 3);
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
    dpr = Math.min(devicePixelRatio || 1, lav ? 1.5 : 2);
    [W, H] = [r.width, r.height];
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    rum = null;
    tegn();
    tegnIgen();
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Handlingerne ----------
  const skriv = (t) => { linje.textContent = t; };
  function slutAn() {
    const a = an;
    if (!a) return;
    an = null;
    a.bagefter?.();
    if (!an) visKnapper();
  }
  const start = (slags, fra = s, bagefter = null) => { an = { slags, t: 0, fra, bagefter }; tegnIgen(); };
  function udfør(navn, i = 0) {
    if (an && an.slags !== 'sluk') while (an) { an.t = 99; slutAn(); } // et tryk midt i en bevægelse gør den færdig
    const fra = s;
    s = gør(s, navn, i);
    if (s === fra) return;
    lyd.klik();
    if (navn === 'tip') { skriv(T.tipper); if (!rolig) lyd.sus(3.2, 0.12); start('tip', fra, () => skriv(T.glas)); }
    else if (navn === 'begynd') { skriv(T.tal[0]); start('skift', fra); }
    else if (navn === 'krystal') start('krystal', fra, () => { if (s.fase !== 'plads') { skriv(T.tal[s.omgang]); lyd.streng(1 + s.omgang * 0.25); return; } start('brik', s, () => { skriv(T.tal[4]); lyd.opdaget(); }); });
    else if (navn === 'aften') { skriv(T.lampe); start('skift', fra); }
    else if (navn === 'sluk') { mørke = 0.001; regn = 0.6; hånd = null; visFare(false); skriv(T.slukker); start('sluk', fra, () => skriv(T.mørke)); }
    else if (navn === 'tænd') { an = null; skriv(''); start('tænd', fra, () => { mørke = 0; hånd = null; visFare(true); skriv(s.fase === 'slut' ? F.lys : `${F.lys} ${F.start}`); }); }
    else if (navn === 'se') skriv(s.fase === 'slut' ? F.lys : `${F.lys} ${F.videre}`);
    visKnapper();
    tegnIgen();
  }
  function visFare(til) {
    boks.classList.toggle('cs-fare', til);
    if (til) felt.classList.remove('cs-bred');
    par.hidden = !til;
    if (til && !rolig && boks.animate) boks.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
  }

  // ---------- Knapperne ----------
  function visKnapper() {
    const nat = s.fase === 'mørke', slut = s.fase === 'slut' && !an;
    delLinje.textContent = T.dele[['læs', 'glas'].includes(s.fase) ? 0 : ['tal', 'plads'].includes(s.fase) ? 1 : ['lampe', 'mørke'].includes(s.fase) ? 2 : 3];
    lærred.setAttribute('aria-label', T.alt[{ læs: 'læs', glas: 'læs', tal: 'tal', plads: 'tal', mørke: 'mørke' }[s.fase] ?? 'lampe']);
    lærred.style.touchAction = nat ? 'none' : 'manipulation';
    felt.classList.toggle('cs-nat', nat); // hele bogen bliver mørk (style.css)
    boks.classList.toggle('cs-slut', slut);
    if (efter.textContent !== (slut ? F.slut : '')) efter.textContent = slut ? F.slut : '';
    const venter = an ? an.slags !== 'sluk' || mørke < 3 : false, fokus = knapper.contains(document.activeElement);
    knapper.classList.toggle('venter', venter);
    knapper.inert = venter;
    par.querySelectorAll('.cs-før').forEach((b, i) => { b.setAttribute('aria-expanded', String(s.set[i])); b.classList.toggle('set', s.set[i]); par.querySelector(`#csNu${i}`).setAttribute('aria-hidden', String(!s.set[i])); });
    const K = T.knapper, navne = slut ? [['sluk', K.slukIgen]] : muligt(s).filter(([n]) => n !== 'se').map(([n]) => [n, n === 'krystal' && !s.omgang ? K.krystal.replace(' igen', '') : K[n]]);
    const liste = (slut && påVidere && T.videre ? `<button class="knap cg-knap cg-vigtig tg-videre">${esc(T.videre)} ›</button>` : '')
      + navne.map(([n, t]) => `<button class="knap cg-knap${slut ? ' cs-stille' : ' cg-vigtig'}" data-goer="${n}" data-i="0">${esc(t)} ›</button>`).join('') + (slut ? `<button class="knap cg-knap cs-stille tg-igen">${esc(T.igen)}</button>` : '');
    if (knapper.innerHTML !== liste) knapper.innerHTML = liste;
    if (fokus && !venter) knapper.querySelector('button')?.focus({ preventScroll: true });
  }

  // ---------- Fingeren ----------
  const flyt = (h) => {
    if (h.target !== lærred || s.fase !== 'mørke') return;
    const r = lærred.getBoundingClientRect(), finger = h.pointerType !== 'mouse';
    hånd = { x: h.clientX - r.left, y: h.clientY - r.top - (finger ? Math.min(W, H) * 0.17 : 0) }; // under en finger ses håndfladen, og skyggens fingre når længere op
    tegnIgen();
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (k?.classList.contains('ag-forord-knap')) { lyd.klik(); visSkuret(); } else if (k?.dataset.goer) udfør(k.dataset.goer, Number(k.dataset.i));
    else if (k?.classList.contains('tg-videre')) påVidere?.();
    else if (k?.classList.contains('tg-igen')) {
      lyd.klik();
      fjern();
      lavSkur(felt, { rolig, lav, tekster, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    } else if (h.target === lærred && an && !['sluk', 'tænd'].includes(an.slags)) { an.t = 99; tegnIgen(); } // et tryk springer over, men ikke mørket
  };
  const lyttere = { pointerdown: flyt, pointermove: flyt, click: klik };
  for (const [navn, f] of Object.entries(lyttere)) felt.addEventListener(navn, f);
  const væk = () => { if (hånd) { hånd = null; tegnIgen(); } };
  lærred.addEventListener('pointerleave', væk);

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager.disconnect();
    for (const [navn, f] of Object.entries(lyttere)) felt.removeEventListener(navn, f);
    felt.classList.remove('tg-felt', 'cs-nat', 'cs-bred');
    felt.replaceChildren();
  }

  skriv(T.læs);
  visKnapper();
  tilpas();
  return Object.assign(api, {
    fjern,
    test: {
      visSkuret, udfør,
      spol: (sek = 1) => { for (let t = 0; t < sek; t += 0.02) glid(0.02); tegn(); tegnIgen(); },
      hånd: (x, y) => { hånd = { x: x * W, y: y * H }; tegn(); },
      tilstand: () => ({ ...s, an: an?.slags ?? null, mørke, linje: linje.textContent, efter: efter.textContent, hånd: Boolean(hånd), kører: Boolean(ramme), W, H, lys: rum && mørke ? rum.p.glas.map((q, i) => +lysAf(q, i).toFixed(2)) : [], forord: Boolean($('.ag-forord')) }),
      // Den gennemsnitlige farve i et felt af tegningen (0-1), så testen kan se, om det er mørkt og blåligt
      farve: (x, y, b = 0.02) => { const d = hoved.getImageData(Math.round(x * lærred.width), Math.round(y * lærred.height), Math.max(1, Math.round(b * lærred.width)), Math.max(1, Math.round(b * lærred.width))).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) m[k] += d[i + k]; return m.map((q) => Math.round(q / (d.length / 4))); },
      glas: () => (rum ? rum.p.glas.map((q) => ({ x: q.px / W, y: (q.py - q.ph * 0.18) / H, form: q.form, gammel: Boolean(q.gammel) })) : []),
    },
  });
}
