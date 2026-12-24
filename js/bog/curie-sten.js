// Trin 3 i Curies tur (C3): stenen. En grøn sten fra et bjerg lægges på pladen, og dens søjle bryder gennem stregen ved rent uran (24)
// og ender på 52. Så laver man den samme slags sten selv: Glasset varmes, krystallerne vokser, og de lægges på pladen. Søjlen stopper
// ved 9. Til sidst toner måleren væk, og de to sten står side om side, tegnet med præcis den samme tegning (krystaller), så kun
// skiltene og tallene er forskellige. Bruges af js/bog/curie.js, som giver klodserne (ctx).
//
// Faserne: sten (måles af sig selv) → glas (venter på varmen) → varm → krystal (venter på hånden) → maal → par (side om side).
//
// Loddet er stillet på forhånd (skiltet siger det), så her er søjlens højde ikke loddets dybde, og aksen må skifte undervejs.
// Det, tegningen snyder med: Krystallerne voksede længe (i en opløsning på 50-60 grader), ikke fire sekunder, og de to sten lignede
// næppe hinanden så præcist. Farven på Maries krystaller er den samme, fordi det er det samme stof (faktafilen afsnit 2).

import { lyd } from '../lyd.js';
import { RENT_URAN, STEN_BJERG, STEN_EGEN } from '../data/opdagelser/curie.js';

const LÆG = 0.8, OP = 1.2, PRES = 0.5, IGENNEM = 1.3, STÅR = 0.7, HJEM = 0.7; // sekunder: stenen lægges, søjlen stiger, presser på stregen, bryder igennem, står, og stenen flyttes hen til sin søjle
const BRUD = LÆG + OP + PRES;
const AKSE = 0.4; // aksen glider sammen, når søjlen bryder igennem
const TAL = 1.5; // sekunder, søjlen er om at stige til 9
const HÆLD = 1.7; // de rene stoffer kommer i glasset
const TID = { sten: BRUD + IGENNEM + STÅR + HJEM, varm: 4, maal: 0.6 + TAL + 0.9 + HJEM, par: 1.1 };
const EFTER = { sten: 'glas', varm: 'krystal', maal: 'par' };
const VISER = 2.2; // "Vis mig" går så mange gange hurtigere
const GRØN = [34, 146, 92], MØRK = [10, 66, 48], LYSGRØN = [150, 226, 172], OPLØSNING = [92, 176, 164];
const HÆLDES = [{ id: 'kobber', farve: [66, 132, 186] }, { id: 'uran', farve: [226, 200, 62] }, { id: 'fosfat', farve: [236, 236, 230] }];

// ---------- Krystallerne: flade, firkantede plader (torbernits form), regnet i 3D én gang og tegnet som flader ----------
const PLADER = [
  { p: [0, 0.07, 0], w: 0.36, h: 0.07, yaw: 0.3, tx: 0, tz: 0 },
  { p: [-0.2, 0.3, -0.1], w: 0.25, h: 0.055, yaw: 0.45, tx: 1.25, tz: 0.18 },
  { p: [0.2, 0.33, -0.08], w: 0.27, h: 0.06, yaw: -0.5, tx: 1.2, tz: -0.2 },
  { p: [-0.02, 0.27, 0.08], w: 0.2, h: 0.055, yaw: 0.05, tx: 1.0, tz: 0.6 },
  { p: [0.3, 0.13, 0.2], w: 0.15, h: 0.05, yaw: 0.7, tx: 0.35, tz: 0.15 },
  { p: [-0.3, 0.13, 0.2], w: 0.16, h: 0.05, yaw: -0.25, tx: 0.5, tz: -0.2 },
];
const FLADER = (() => {
  const c = Math.cos(0.42), n = Math.sin(0.42);
  const alle = PLADER.map((q, nr) => {
    const drej = ([x, y, z]) => { // tx om x, tz om z og yaw om y
      [y, z] = [y * Math.cos(q.tx) - z * Math.sin(q.tx), y * Math.sin(q.tx) + z * Math.cos(q.tx)];
      [x, y] = [x * Math.cos(q.tz) - y * Math.sin(q.tz), x * Math.sin(q.tz) + y * Math.cos(q.tz)];
      return [x * Math.cos(q.yaw) + z * Math.sin(q.yaw), y, -x * Math.sin(q.yaw) + z * Math.cos(q.yaw)];
    };
    const skærm = ([x, y, z]) => [x, -(y * c - z * n)], dybde = ([, y, z]) => y * n + z * c;
    const flader = [];
    for (const [akse, u, v] of [[1, 0, 2], [0, 1, 2], [2, 0, 1]]) {
      for (const tegn of [-1, 1]) {
        const mål = [q.w, q.h, q.w], normal = [0, 0, 0];
        normal[akse] = tegn;
        const N = drej(normal);
        if (dybde(N) <= 0) continue; // vender væk
        const hj = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const r = [0, 0, 0]; r[akse] = tegn * mål[akse]; r[u] = a * mål[u]; r[v] = b * mål[v]; return skærm(drej(r).map((x, i) => x + q.p[i])); });
        flader.push({ hj, lys: Math.max(0, Math.min(1, 0.36 + 0.34 * N[1] - 0.36 * N[0] + 0.2 * N[2])), stor: akse === 1 });
      }
    }
    return { nr, flader, rod: skærm([q.p[0], Math.max(0, q.p[1] - q.w * 0.8), q.p[2]]), z: dybde(q.p) };
  }).sort((a, b) => a.z - b.z);
  const px = alle.flatMap((p) => p.flader.flatMap((f) => f.hj)), xs = px.map((p) => p[0]), bund = Math.max(...px.map((p) => p[1]));
  const b = Math.max(...xs) - Math.min(...xs), midt = (Math.max(...xs) + Math.min(...xs)) / 2, norm = ([x, y]) => [(x - midt) / b, (y - bund) / b];
  return { høj: (bund - Math.min(...px.map((p) => p[1]))) / b, plader: alle.map((p) => ({ nr: p.nr, rod: norm(p.rod), flader: p.flader.map((f) => ({ ...f, hj: f.hj.map(norm) })) })) };
})();

export function lavSten(k) {
  const { g, rolig, skilte, BLÆK, PAPIR, STRÅL, klem, glat, bland, rgb, cirkel, vej, tekst, skær, blå } = k;
  const s = { fase: 'sten', t: 0, vent: 0, auto: false, hold: null, x: 0, y: 0, fra: null, lyd: 0 };
  let knappen = null;
  const mix = (a, b, t) => a + (b - a) * t;
  const efter = (...f) => f.includes(s.fase);

  // ---------- Handlingerne ----------
  function gå(fase) {
    Object.assign(s, { fase, t: 0, vent: 0.55, lyd: 0 });
    if (rolig && fase in TID) s.t = TID[fase]; // med "reducer bevægelse": stille billeder
    if (rolig && fase === 'glas') s.t = HÆLD;
    opdater();
    k.tegnIgen();
  }
  function start() {
    Object.assign(s, { auto: false, hold: null, fra: null });
    knappen = k.lab() ? k.knap(k.række('ts-knapper', ''), '', () => { if (s.fase === 'glas') varm(); else if (s.fase === 'krystal') læg(); else if (s.fase === 'par') gå('sten'); }) : null;
    gå('sten');
  }
  function opdater() {
    if (!knappen) return;
    const t = k.tekster.sten ?? {};
    knappen.textContent = efter('sten', 'glas', 'varm') ? t.varm : s.fase === 'par' ? t.igen : t.læg;
    knappen.setAttribute('aria-disabled', String(!efter('glas', 'krystal', 'par')));
    k.sig(t.linje?.[s.fase]);
  }
  function varm() { lyd.klik(); k.rørt(); gå('varm'); }
  function læg() {
    lyd.klik();
    k.rørt();
    s.fra = s.hold ? [s.x, s.y] : null;
    s.hold = null;
    gå('maal');
  }
  function glid(dt) {
    const hurtig = s.auto ? VISER : 1;
    if (rolig) {
      s.vent -= dt;
      if (s.fase in TID && s.vent <= 0 && EFTER[s.fase]) gå(EFTER[s.fase]);
    } else {
      s.t += dt * hurtig;
      if (s.fase in TID && s.t >= TID[s.fase] && EFTER[s.fase]) gå(EFTER[s.fase]);
    }
    // Lydene: gennembruddet, og når søjlen står stille
    const nu = s.fase === 'sten' ? (s.t > BRUD ? 1 : 0) + (s.t > BRUD + IGENNEM ? 1 : 0) : s.fase === 'maal' && s.t > 0.6 + TAL ? 1 : 0;
    if (nu > s.lyd) { s.lyd = nu; if (s.fase === 'sten' && nu === 1) lyd.opbygning(); else lyd.tændes(); }
    if (s.auto && s.fase === 'glas' && s.t > HÆLD * 0.6) varm();
    if (s.auto && s.fase === 'krystal' && !s.hold && (rolig || s.t > 0.3)) læg();
    if (rolig) return s.fase in TID && s.vent > 0;
    return s.fase !== 'par' || s.t < TID.par + 1.4;
  }

  // ---------- Tallene lige nu ----------
  function talNu() {
    const t = s.t;
    let a = STEN_BJERG, b = null, akse = 1, pres = 0;
    if (s.fase === 'sten') {
      a = t < LÆG ? 0 : t < BRUD ? (RENT_URAN - 0.4) * glat(0, 1, (t - LÆG) / OP) : mix(RENT_URAN - 0.4, STEN_BJERG, 1 - (1 - klem((t - BRUD) / IGENNEM, 0, 1)) ** 3);
      akse = glat(0, 1, (t - BRUD) / AKSE);
      pres = t < BRUD ? glat(0, 1, (t - LÆG - OP * 0.85) / PRES) : 0;
    }
    if (s.fase === 'maal') b = STEN_EGEN * (1 - (1 - klem((t - 0.6) / TAL, 0, 1)) ** 2.2);
    if (s.fase === 'par') b = STEN_EGEN;
    return { a, b, akse, pres, ryst: s.fase === 'sten' && t > BRUD && !rolig ? Math.exp(-(t - BRUD) * 2.4) : 0 };
  }

  // ---------- Pladserne ----------
  function geo() {
    const W = k.W(), Hh = k.H(), H = Math.min(Hh, W * 0.8, 560), top = (Hh - H) / 2, smal = W < 640, stor = H > 330;
    const f = s.fase === 'par' ? glat(0, 1, s.t / TID.par) : 0, bund = top + H - (stor ? 66 : mix(46, 54, f)), A = W * 0.51;
    const x0 = mix(W * 0.525, W * 0.02, f), cw = (W * 0.985 - x0) / 2;
    const r = klem(A * 0.2, 26, 92), gb = klem(A * 0.3, 40, 120), lampe = klem(H * 0.17, 32, 66);
    const kol = [0, 1].map((i) => ({ x0: x0 + cw * i, midt: x0 + cw * (i + 0.5), sten: x0 + cw * (i + 0.36), søjle: x0 + cw * (i + 0.8), b: Math.min(cw * 0.28, 96) }));
    const gh = Math.min(gb * 1.05, H * 0.33);
    return {
      W, H, top, smal, stor, bund, A, f, cw, kol, str: smal ? 13 : stor ? 17 : 15,
      højde: bund - top - (stor ? 44 : 30), // søjlernes plads
      stenB: Math.min(cw * 0.6, (bund - top) * 0.66 / FLADER.høj, 260),
      plade: { x: A * 0.245, y: bund - 20, r, gab: Math.min(r * 1.35, (bund - top) * 0.42) },
      glas: { x: A * 0.78, b: gb, h: gh, y: bund - lampe }, lampe,
      skala: { x: A * 0.76, y: top + 13, b: A * 0.2 },
    };
  }
  const påPlade = (p) => Math.min(p.plade.r * 1.4, (p.plade.gab - 10) / FLADER.høj); // stenens bredde på pladen
  const iGlas = (p) => Math.min(p.glas.b * 0.72, p.glas.h * 0.72 / FLADER.høj);

  // ---------- Tegningen ----------
  // Den samme tegning til begge sten: x er midten, y er bunden, b er bredden, vokset er 0-1
  function krystaller(x, y, b, vokset = 1) {
    if (vokset <= 0) return;
    g.lineWidth = klem(b / 90, 0.8, 1.7);
    for (const p of FLADER.plader) {
      const v = glat(0, 1, vokset * 1.9 - p.nr * 0.18);
      if (v <= 0) continue;
      for (const f of p.flader) {
        const hj = f.hj.map(([a, c]) => [x + b * (p.rod[0] * vokset ** 0.5 + (a - p.rod[0]) * v), y + b * (p.rod[1] + (c - p.rod[1]) * v)]);
        vej(hj, true);
        g.fillStyle = rgb(f.lys < 0.5 ? bland(MØRK, GRØN, f.lys * 2) : bland(GRØN, LYSGRØN, f.lys * 2 - 1));
        g.fill();
        g.strokeStyle = rgb(BLÆK);
        g.stroke();
        if (f.stor) { // et genskin langs den ene kant
          const m = (i, j, t) => [mix(hj[i][0], hj[j][0], t), mix(hj[i][1], hj[j][1], t)], [a, c] = [m(0, 2, 0.14), m(3, 1, 0.14)];
          vej([a, c]);
          g.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          g.stroke();
        }
      }
    }
  }
  function stråling(x, y, b, tal, a) { // skæret om en sten følger dens tal
    const st = klem(tal / STEN_BJERG, 0, 1);
    skær(x, y - b * 0.42, b * (0.54 + 0.32 * st), STRÅL, a * (0.14 + 0.72 * st));
  }

  function måleren(p, n) {
    const { plade: q, skala: a, glas: o, bund, top } = p, blæk = rgb(BLÆK), yo = q.y - q.gab;
    g.save();
    g.globalAlpha = 1 - glat(0, 0.6, p.f);
    g.translate(-p.A * 0.3 * p.f, 0);
    g.strokeStyle = blæk;
    g.lineWidth = 1.8;
    vej([[p.W * 0.015, bund], [p.A * 0.985, bund]]);
    g.stroke();
    // Ledningen fra den øverste plade til lyspletten, og pladernes fødder
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(q.x, yo);
    g.arcTo(q.x, a.y, a.x - a.b, a.y, 10);
    g.lineTo(a.x - a.b - 6, a.y);
    g.moveTo(q.x, bund);
    g.lineTo(q.x, q.y);
    g.moveTo(q.x - q.r - 7, bund);
    g.lineTo(q.x - q.r - 7, yo);
    g.lineTo(q.x - q.r, yo);
    g.stroke();
    // Lyspletten, som loddet holder på nul
    const måler = (s.fase === 'sten' && s.t > LÆG && s.t < BRUD + IGENNEM) || (s.fase === 'maal' && s.t > 0.6 && s.t < 0.6 + TAL);
    const px = a.x + (måler && !rolig ? a.b * (0.12 + 0.22 * n.ryst) * Math.sin(k.ur() * 21) : 0);
    g.beginPath();
    g.roundRect(a.x - a.b - 6, a.y - 9, 2 * a.b + 12, 18, 4);
    g.fillStyle = rgb([24, 23, 30]);
    g.fill();
    vej([[a.x, a.y - 8], [a.x, a.y + 8]]);
    g.strokeStyle = rgb([200, 194, 178], 0.8);
    g.lineWidth = 2;
    g.stroke();
    skær(px, a.y, 20, [255, 243, 196], 0.7);
    g.beginPath();
    g.ellipse(px, a.y, 4, 7, 0, 0, 2 * Math.PI);
    g.fillStyle = '#fffbe6';
    g.fill();
    if (p.H > 215) tekst(skilte.stillet, a.x, a.y + 21, { str: p.smal ? 13 : p.str - 1 });
    // Pladerne, og det, der ligger på dem
    const skive = (y) => { g.beginPath(); g.ellipse(q.x, y, q.r, q.r * 0.15, 0, 0, 2 * Math.PI); g.fillStyle = rgb(PAPIR); g.fill(); g.strokeStyle = blæk; g.lineWidth = 1.7; g.stroke(); };
    skive(q.y);
    const vist = måler ? 1 : 0, tal = s.fase === 'maal' ? n.b : n.a;
    if (vist) {
      stråling(q.x, q.y, påPlade(p), tal, 1);
      const antal = Math.round(3 + tal * 0.6);
      for (let i = 0; i < antal; i++) {
        const t = (i * 0.37 + k.ur() * 0.55) % 1, xx = q.x + q.r * 0.86 * Math.sin(i * 2.4 + 0.5);
        cirkel(xx, q.y - 6 - (q.gab - 12) * t, p.smal ? 1.6 : 2.3);
        g.fillStyle = rgb(bland(STRÅL, BLÆK, 0.25), Math.sin(Math.PI * t));
        g.fill();
      }
    }
    glasset(p, o);
    g.restore();
    return () => { g.save(); g.globalAlpha = 1 - glat(0, 0.6, p.f); g.translate(-p.A * 0.3 * p.f, 0); skive(yo); g.restore(); }; // den øverste plade ligger over stenen
  }

  function glasset(p, o) {
    if (s.fase === 'sten') return;
    const inde = s.fase === 'glas' ? glat(0, 0.35, s.t) : 1, blæk = rgb(BLÆK), str = p.smal ? 13 : p.str - 1;
    const fyldt = s.fase === 'glas' ? glat(0.45, HÆLD, s.t) : 1, flamme = s.fase === 'varm' ? glat(0, 0.4, s.t) * (rolig ? 0 : 1) : 0;
    g.save();
    g.globalAlpha *= inde;
    const v = o.x - o.b / 2, h = o.x + o.b / 2, y1 = o.y - o.h, vand = o.y - o.h * 0.78 * fyldt;
    // Væsken
    if (fyldt > 0) {
      g.beginPath();
      g.roundRect(v + 2, vand, o.b - 4, o.y - vand - 1, [0, 0, 7, 7]);
      g.fillStyle = rgb(OPLØSNING, efter('maal', 'par') ? 0.3 : 0.62);
      g.fill();
    }
    if (flamme > 0) for (let i = 0; i < 9; i++) { // bobler
      const t = (i * 0.29 + k.ur() * 0.6) % 1;
      cirkel(v + o.b * (0.14 + 0.72 * ((i * 0.618) % 1)), o.y - 6 - (o.y - vand - 10) * t, 1.4 + (i % 3) * 0.7);
      g.strokeStyle = rgb([255, 255, 255], 0.75 * flamme);
      g.lineWidth = 1.2;
      g.stroke();
    }
    // Krystallerne vokser i bunden af glasset
    if (s.fase === 'varm') krystaller(o.x, o.y - 5, iGlas(p), klem((s.t - 0.4) / (TID.varm - 0.8), 0, 1));
    // Glasset
    g.beginPath();
    g.moveTo(v - 4, y1 - 2);
    g.lineTo(v, y1 + 3);
    g.arcTo(v, o.y, v + 9, o.y, 9);
    g.arcTo(h, o.y, h, o.y - 9, 9);
    g.lineTo(h, y1 + 3);
    g.lineTo(h + 4, y1 - 2);
    g.strokeStyle = blæk;
    g.lineWidth = 1.7;
    g.stroke();
    vej([[v + o.b * 0.12, y1 + o.h * 0.2], [v + o.b * 0.12, o.y - o.h * 0.25]]);
    g.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    g.lineWidth = 2.4;
    g.stroke();
    // Trefoden og lampen
    g.strokeStyle = blæk;
    g.lineWidth = 1.7;
    vej([[v - 5, o.y + 2], [h + 5, o.y + 2]]);
    g.stroke();
    vej([[v + 1, o.y + 2], [v - 4, p.bund]]);
    g.stroke();
    vej([[h - 1, o.y + 2], [h + 4, p.bund]]);
    g.stroke();
    const lb = p.lampe * 0.46, ly = p.bund - p.lampe * 0.4;
    g.beginPath();
    g.moveTo(o.x - 3, ly);
    g.quadraticCurveTo(o.x - lb, ly + 3, o.x - lb * 0.8, p.bund);
    g.lineTo(o.x + lb * 0.8, p.bund);
    g.quadraticCurveTo(o.x + lb, ly + 3, o.x + 3, ly);
    g.closePath();
    g.fillStyle = rgb(bland(PAPIR, OPLØSNING, 0.25));
    g.fill();
    g.stroke();
    g.fillStyle = blæk; // hals og væge
    g.fillRect(o.x - lb * 0.32, ly - 3, lb * 0.64, 4);
    g.fillRect(o.x - 1.5, ly - 8, 3, 6);
    if (flamme > 0 || (rolig && s.fase === 'varm')) {
      const fh = p.lampe * 0.5 * (1 + 0.1 * Math.sin(k.ur() * 17));
      for (const [d, c] of [[1, [238, 128, 40]], [0.55, [255, 222, 120]]]) {
        g.beginPath();
        g.moveTo(o.x, ly - fh * d - 1);
        g.quadraticCurveTo(o.x + p.lampe * 0.2 * d, ly - fh * 0.3 * d, o.x, ly);
        g.quadraticCurveTo(o.x - p.lampe * 0.2 * d, ly - fh * 0.3 * d, o.x, ly - fh * d - 1);
        g.fillStyle = rgb(c);
        g.fill();
      }
    }
    // De rene stoffer drysser ned i glasset, og navnene bliver stående
    const ny = y1 - (p.smal ? 13 : 17);
    if (s.fase === 'glas' && !rolig) HÆLDES.forEach((x, i) => {
      for (let j = 0; j < 9; j++) {
        const t = (s.t - 0.35 - i * 0.3 - j * 0.045) / 0.45;
        if (t <= 0 || t >= 1) continue;
        cirkel(o.x + o.b * (0.26 * (i - 1) + 0.05 * Math.sin(j * 7)), ny + 6 + (o.y - ny - 12) * t * t, p.smal ? 2 : 3);
        g.fillStyle = rgb(x.farve);
        g.fill();
        g.strokeStyle = rgb(BLÆK, 0.6);
        g.lineWidth = 0.7;
        g.stroke();
      }
    });
    if (efter('glas', 'varm')) {
      tekst(skilte.rene, o.x, ny - str * 1.25, { str, fed: true });
      tekst(skilte.stoffer, o.x, ny, { str });
    }
    g.restore();
    if (s.fase === 'glas' && s.t >= HÆLD * 0.8 && !s.auto) blå((e) => cirkel(o.x, ly + 1, Math.max(20, p.lampe * 0.5) + e));
  }

  function søjlerne(p, n) {
    const { bund, kol, W } = p, u = p.højde / mix(29, 56, n.akse), str = p.str;
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.8;
    vej([[kol[0].x0, bund], [W * 0.985, bund]]);
    g.stroke();
    // Stregen ved rent uran: Søjlen presser den op, og den ryster, når søjlen bryder igennem
    const y = bund - RENT_URAN * u, sx = kol[0].søjle, bue = 7 * n.pres;
    const streg = () => {
      g.save();
      g.setLineDash([7, 5]);
      g.lineWidth = 1.7;
      g.strokeStyle = rgb(BLÆK);
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const x = mix(kol[0].x0, W * 0.985, i / 40), d = (x - sx) / p.cw;
        g[i ? 'lineTo' : 'moveTo'](x, y - bue * Math.exp(-d * d * 9) + 7 * n.ryst * Math.sin(k.ur() * 46 + d * 9) * Math.exp(-Math.abs(d) * 1.2));
      }
      g.stroke();
      g.restore();
    };
    streg();
    [[n.a, STEN_BJERG], [n.b, STEN_EGEN]].forEach(([tal, slut], i) => {
      const c = kol[i], h = (tal ?? 0) * u, færdig = tal !== null && tal >= slut - 0.01;
      if (h > 0.5) {
        if (n.ryst > 0.05 && !i) skær(c.søjle, bund - h, c.b * 1.2, STRÅL, 0.9 * n.ryst);
        const f = g.createLinearGradient(0, bund - h, 0, bund);
        f.addColorStop(0, rgb(bland(STRÅL, [255, 255, 255], 0.45 * (i ? 0 : n.ryst))));
        f.addColorStop(1, rgb(bland(STRÅL, PAPIR, 0.35)));
        g.fillStyle = f;
        g.fillRect(c.søjle - c.b / 2, bund - h, c.b, h);
        g.strokeStyle = rgb(BLÆK);
        g.lineWidth = 1.6;
        g.strokeRect(c.søjle - c.b / 2, bund - h, c.b, h);
      }
      if (færdig) tekst(String(slut), c.søjle, bund - h - klem(p.højde * 0.09, 13, 24), { str: klem(p.højde * 0.17, 22, 46), fed: true });
      else if (i && tal === null && s.fase !== 'sten') tekst('?', c.søjle, bund - klem(p.højde * 0.13, 14, 34), { str: klem(p.højde * 0.17, 22, 44), fed: true, a: 0.55 });
      tekst(i ? skilte.egen : skilte.bjerg, mix(c.midt, c.sten, p.f), bund + (p.stor ? 20 : 15), { str: mix(str, str + 2, p.f), fed: true, a: i && s.fase === 'sten' ? 0.5 : 1 });
    });
    if (n.ryst > 0 || s.fase !== 'sten') streg(); // foran søjlen, så man ser, at den er brudt
    tekst(skilte.rent, W * 0.985, y - (p.smal ? 10 : 13), { str, align: 'right', fed: true });
  }

  function tegn() {
    const p = geo(), n = talNu(), { plade: q, kol, bund } = p, t = s.t;
    const låg = måleren(p, n);
    // Strålingen om de to sten, når de står ved deres søjler
    if (p.f > 0) { stråling(kol[0].sten, bund, p.stenB, STEN_BJERG, p.f); stråling(kol[1].sten, bund, p.stenB, STEN_EGEN, p.f); }
    søjlerne(p, n);
    const flyt = (fra, til, a) => { const e = glat(0, 1, a); return [mix(fra[0], til[0], e), mix(fra[1], til[1], e) - (rolig ? 0 : Math.sin(Math.PI * e) * p.H * 0.14), mix(fra[2], til[2], e)]; };
    const plads = (i) => [kol[i].sten, bund - 1, p.stenB], pladen = [q.x, q.y + 1, påPlade(p)];
    // Stenen fra bjerget
    const hjemme = s.fase === 'sten' ? (t - (TID.sten - HJEM)) / HJEM : 1;
    const nede = s.fase === 'sten' ? glat(0, 1, t / LÆG) : 1;
    const bjerg = s.fase === 'sten' ? flyt([q.x - q.r * 0.4 * (1 - nede), q.y + 1 - (1 - nede) * q.gab * 0.3, pladen[2]], plads(0), hjemme) : plads(0);
    if (hjemme <= 0) krystaller(...bjerg);
    // Maries egen
    let egen = null;
    const glas = [p.glas.x, p.glas.y - 5, iGlas(p)];
    if (s.fase === 'krystal') egen = s.hold ? [s.x, s.y, pladen[2]] : glas;
    if (s.fase === 'maal') { const h = (t - (TID.maal - HJEM)) / HJEM; egen = h > 0 ? flyt(pladen, plads(1), h) : flyt(s.fra ? [...s.fra, pladen[2]] : glas, pladen, t / 0.5); }
    if (s.fase === 'par') egen = plads(1);
    if (egen && s.fase === 'maal' && t < TID.maal - HJEM) krystaller(...egen);
    låg();
    if (hjemme > 0) krystaller(...bjerg);
    if (egen && !(s.fase === 'maal' && t < TID.maal - HJEM)) krystaller(...egen);
    if (s.fase === 'krystal' && !s.auto) {
      if (!s.hold) blå((e) => cirkel(glas[0], glas[1] - glas[2] * FLADER.høj * 0.5, Math.max(24, glas[2] * 0.66) + e));
      blå((e) => { g.beginPath(); g.ellipse(q.x, q.y - 2, q.r + 7 + e, q.r * 0.3 + 6 + e, 0, 0, 2 * Math.PI); }, { stiplet: true });
    }
    // Mærket, der siger, at strålingen er tegnet, og til sidst det, de to sten har til fælles
    const lille = p.smal ? 13 : p.str - 1, vist = s.fase === 'sten' ? glat(LÆG, LÆG + 0.4, t) : 1;
    tekst(p.smal ? skilte.tegnetKort : skilte.tegnet, p.W * 0.015, bund + (p.stor ? 46 : 33), { str: lille, align: 'left', a: vist * (1 - glat(0, 0.5, p.f)) });
    if (p.f > 0.5) {
      const a = glat(0.5, 1, p.f), y = bund + (p.stor ? 47 : 39), str = p.str + (p.smal ? 1 : 2);
      tekst(skilte.tegnetKort, p.W * 0.985, p.top + 9, { str: lille, align: 'right', a });
      g.save();
      g.globalAlpha = a;
      g.font = `bold ${str}px ${k.skrift}`;
      const mb = Math.min(g.measureText(skilte.samme).width / 2 + 9, p.W * 0.48), mx = (kol[0].midt + kol[1].midt) / 2;
      g.strokeStyle = rgb(BLÆK);
      g.lineWidth = 1.7;
      for (const [x, r] of [[kol[0].x0 + 4, -1], [p.W * 0.985 - 4, 1]]) if ((x - mx) * r > mb + 4) { vej([[x, y - 13], [x, y], [mx + mb * r, y]]); g.stroke(); }
      g.restore();
      tekst(skilte.samme, mx, y, { str, fed: true, a });
    }
  }

  // ---------- Fingeren ----------
  const iNærheden = (x, y, p) => Math.abs(x - p.glas.x) < p.glas.b / 2 + 18 && y > p.glas.y - p.glas.h - 20;
  const over = (x, y) => efter('glas', 'krystal') && iNærheden(x, y, geo());
  function ned(x, y) {
    if (!efter('glas', 'krystal')) return false;
    if (!iNærheden(x, y, geo())) { k.vink(s.fase === 'glas' ? 'glas' : 'krystal'); return false; }
    s.auto = false;
    if (s.fase === 'glas') { varm(); return false; }
    const p = geo(), b = påPlade(p);
    Object.assign(s, { hold: [x - p.glas.x, y - (p.glas.y - b * FLADER.høj * 0.5)], x: p.glas.x, y: p.glas.y });
    flyt(x, y);
    k.rørt();
    return true;
  }
  const flyt = (x, y) => { if (s.hold) { const p = geo(); s.x = klem(x, 10, p.W - 10); s.y = klem(y + påPlade(p) * FLADER.høj * 0.5, p.top + 20, p.bund); } };
  const op = () => { if (s.hold) læg(); }; // hvor man end slipper, glider de selv på plads (stilguiden B5)

  return {
    start, glid, tegn, over, ned, flyt, op,
    slut() { s.hold = null; s.auto = false; knappen = null; },
    knapper: () => [],
    færdig: () => s.fase === 'par' && (rolig || s.t > TID.par + 0.5),
    mærke: 'Den samme slags sten',
    visMig: () => { s.auto = true; },
    tilstand: () => {
      const p = geo(), n = talNu();
      return { fase: s.fase, t: s.t, tal: [n.a, n.b], side: p.f, lampe: [p.glas.x, p.bund - p.lampe * 0.4], krystal: [p.glas.x, p.glas.y - 5 - iGlas(p) * 0.4], plade: [p.plade.x, p.plade.y], sten: p.kol.map((c) => [c.sten, p.bund - p.stenB * FLADER.høj * 0.4]), stenB: p.stenB, stenH: p.stenB * FLADER.høj, bund: p.bund, søjler: p.kol.map((c) => c.søjle) };
    },
  };
}
