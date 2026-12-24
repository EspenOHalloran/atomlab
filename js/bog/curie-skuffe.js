// Trin 1 i Curies tur (C2): skuffen. En fotoplade i sort papir med uransalt på ligger i Becquerels skuffe i tre nætter (dag), så er
// man i mørkekammeret (mørke), pladen lægges i væsken (bad), og billedet vokser frem (WOW 1). Til sidst er lyset tændt (klar), og
// saltet og billedet står ved siden af hinanden med den samme form. Først nu får saltet farve: Pladen har vist, at det stråler.
// Bruges af js/bog/curie.js, som giver klodserne (ctx).
//
// Fakta (docs/fakta-videnskabsfolk/curie.md afsnit 1): Skuffen i Paris i februar 1896, fremkaldt den 1. marts. En fremkaldt plade er
// mørk der, hvor den har fået stråling. Tegningen snyder: Tre nætter tager tre sekunder, og Becquerels billeder var mere uskarpe.

import { lyd } from '../lyd.js';

const ÅBEN = 1.5, LUKKER = 0.7, NAT_TID = 1; // sekunder: skuffen står åben, den lukker, og hver nat
const DAG = ÅBEN + LUKKER + 3 * NAT_TID + 0.2; // så er det tid til mørkekammeret
const FREM = 4; // sekunder, billedet er om at vokse frem
const NÆR = 2.6; // sekunder, kameraet er om at gå tæt på pladen imens
const KORN = 6; // billedet kommer frem i så mange lag af korn
const NED_I = 0.7; // sekunder, pladen er om at glide ned i væsken
const RØD_NAT = [30, 7, 9], RØDT = [255, 74, 52], LYSRØD = [255, 196, 176], VÆSKE = [74, 14, 16];
const PLADE_RØD = [226, 128, 108], PLADE_LYS = [228, 222, 200], SØLV = [34, 27, 30], SALT = [222, 214, 88];
// Krystallerne på pladen (0-1 i bredden og højden). Den samme form er tegnet på papiret og kommer frem på pladen
const KRYSTALLER = [
  { p: [[0.14, 0.3], [0.27, 0.14], [0.41, 0.2], [0.45, 0.4], [0.31, 0.53], [0.17, 0.47]], f: [[[0.27, 0.14], [0.3, 0.33], [0.45, 0.4]], [[0.3, 0.33], [0.17, 0.47]]], s: 1 },
  { p: [[0.52, 0.24], [0.63, 0.13], [0.74, 0.21], [0.7, 0.37], [0.57, 0.39]], f: [[[0.63, 0.13], [0.62, 0.28], [0.7, 0.37]], [[0.62, 0.28], [0.52, 0.24]]], s: 0.86 },
  { p: [[0.5, 0.56], [0.66, 0.46], [0.85, 0.52], [0.89, 0.7], [0.73, 0.85], [0.55, 0.78]], f: [[[0.66, 0.46], [0.7, 0.66], [0.89, 0.7]], [[0.7, 0.66], [0.55, 0.78]]], s: 1 },
  { p: [[0.19, 0.66], [0.31, 0.61], [0.4, 0.7], [0.35, 0.85], [0.22, 0.83]], f: [[[0.31, 0.61], [0.29, 0.74], [0.35, 0.85]]], s: 0.8 },
  { p: [[0.81, 0.23], [0.89, 0.19], [0.93, 0.29], [0.86, 0.36]], f: [[[0.89, 0.19], [0.86, 0.36]]], s: 0.66 },
];

export function lavSkuffe(k) {
  const { g, rolig, skilte, BLÆK, PAPIR, STRÅL, klem, glat, bland, rgb, cirkel, vej, tekst, skær, blå } = k;
  const s = { fase: 'dag', t: 0, m: 0, l: 0, frem: 0, ned: 0, nær: 0, hold: null, x: 0, y: 0, fra: null, klarVed: 0, ringe: [] };
  let timere = [], knappen = null, billede = null;
  const ryd = () => { timere.forEach(clearTimeout); timere = []; };
  const senere = (f, ms) => timere.push(setTimeout(() => { if (k.aktiv()) { f(); k.tegnIgen(); } }, ms));

  // ---------- Billedet på pladen: en uskarp skygge og et skarpt billede i lag af korn, tegnet én gang ----------
  // Sølvet i en plade kommer frem korn for korn. Hvert korn hører til et af KORN lag, og lagene kommer frem efter hinanden
  function lavBillede() {
    let frø = 1896;
    const tilf = () => { frø = (frø * 16807) % 2147483647; return frø / 2147483647; };
    const lærred = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return [c, c.getContext('2d')]; };
    const form = (b, h) => {
      const [c, x] = lærred(b, h);
      for (const q of KRYSTALLER) {
        x.beginPath();
        q.p.forEach(([a, d], i) => (i ? x.lineTo(a * b, d * h) : x.moveTo(a * b, d * h)));
        x.closePath();
        const mx = q.p.reduce((n, p) => n + p[0], 0) / q.p.length * b, my = q.p.reduce((n, p) => n + p[1], 0) / q.p.length * h;
        const f = x.createRadialGradient(mx, my, 0, mx, my, b * 0.24); // tykkest på midten, så der er billedet mørkest
        f.addColorStop(0, `rgba(${SØLV}, ${q.s})`);
        f.addColorStop(1, `rgba(${SØLV}, ${q.s * 0.72})`);
        x.fillStyle = f;
        x.fill();
      }
      return c;
    };
    const B = 480, H = 360, [, x] = lærred(B, H);
    x.imageSmoothingQuality = 'high';
    x.drawImage(form(120, 90), 0, 0, B, H); // lidt bløde kanter, for strålingen spreder sig under krystallerne
    const alt = x.getImageData(0, 0, B, H), lag = Array.from({ length: KORN }, () => { const [c, y] = lærred(B, H); return { c, y, d: y.createImageData(B, H) }; });
    for (let j = 0; j < H; j += 2) {
      for (let i = 0; i < B; i += 2) { // et korn er 2 × 2 punkter
        const { d } = lag[Math.floor(tilf() * KORN)], tyk = 0.8 + 0.4 * tilf(), slør = tilf() < 0.012 ? 70 * tilf() : 0;
        for (const n of [j * B + i, j * B + i + 1, (j + 1) * B + i, (j + 1) * B + i + 1]) d.data.set([...SØLV, Math.min(255, alt.data[n * 4 + 3] * tyk + slør)], n * 4);
      }
    }
    for (const l of lag) l.y.putImageData(l.d, 0, 0);
    // Det færdige billede: jævnt, men lidt skyet, som sølvet i en gammel plade
    const [skyer, sx] = lærred(24, 18), sd = sx.createImageData(24, 18);
    for (let n = 0; n < 24 * 18; n++) sd.data.set([0, 0, 0, 200 + 55 * tilf()], n * 4);
    sx.putImageData(sd, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(skyer, 0, 0, B, H);
    return { skygge: form(20, 15), korn: lag.map((l) => l.c), færdig: x.canvas };
  }

  // ---------- Pladserne ----------
  function geo() {
    const W = k.W(), Hh = k.H(), H = Math.min(Hh, W * 0.8), top = (Hh - H) / 2, smal = W < 560;
    const bakkeB = Math.min(W * (smal ? 0.5 : 0.45), (H - 66) * 1.3, 430), bakkeH = bakkeB * 0.74;
    const pb = bakkeB * 0.74, ph = pb * 0.75; // pladen er 4:3
    const my = top + H * 0.55;
    const slutB = Math.min(W * 0.43, (H - 58) * 1.3, 400);
    return { W, H, top, smal, my, bakke: { x: W * (smal ? 0.71 : 0.68), y: my, b: bakkeB, h: bakkeH }, pb, ph, start: [W * (smal ? 0.225 : 0.23), my], slut: { b: slutB, h: slutB * 0.75, salt: [W * 0.26, top + H * 0.46], plade: [W * 0.74, top + H * 0.46] } };
  }
  // Kameraet går tæt på pladen, mens billedet vokser frem: målestokken og stedet, hvor bakkens midte nu står
  function kamera(p) {
    const t = glat(0, 1, s.nær), z = Math.max(1, Math.min(k.H() * 0.88 / p.ph, p.W * 0.86 / p.pb, 2.2));
    return { z: 1 + (z - 1) * t, x: p.bakke.x + (p.W / 2 - p.bakke.x) * t, y: p.bakke.y + (k.H() / 2 - p.bakke.y) * t };
  }
  // Pladens midte lige nu, før lyset er tændt
  function pladeSted(p) {
    if (s.fase === 'mørke') return s.hold ? [s.x, s.y] : s.fra ? s.fra.map((v, i) => v + (p.start[i] - v) * glat(0, 1, s.ned)) : p.start;
    const fra = s.fra ?? p.start, t = glat(0, 1, s.ned);
    const vug = rolig || s.fase !== 'bad' ? 0 : Math.sin(k.ur() * 2.4) * p.bakke.b * 0.012;
    return [fra[0] + (p.bakke.x - fra[0]) * t + vug * t, fra[1] + (p.bakke.y - fra[1]) * t - (rolig ? 0 : Math.sin(Math.PI * t) * 18)];
  }

  // ---------- Handlingerne ----------
  function start() {
    ryd();
    billede ??= lavBillede();
    Object.assign(s, { fase: 'dag', t: 0, m: 0, l: 0, frem: 0, ned: 0, nær: 0, hold: null, fra: null, klarVed: 0, ringe: [] });
    if (k.lab()) { // i laboratoriet begynder man i mørkekammeret
      tilMørke();
      s.m = 1;
      knappen = k.knap(k.række('ts-knapper', ''), k.tekster.læg, () => { if (s.fase === 'klar') { start2(); } else læg(); });
    } else if (rolig) senere(tilMørke, 2600); // første af de tre stille billeder
  }
  function start2() { // en ny plade
    Object.assign(s, { l: 0, frem: 0, ned: 0, fra: null });
    tilMørke();
    s.m = 1;
    if (knappen) knappen.textContent = k.tekster.læg;
    k.sig(k.tekster.kapitler?.find((x) => x.id === 'skuffe')?.linje);
    k.tegnIgen();
  }
  function tilMørke() {
    if (s.fase !== 'dag' && s.fase !== 'klar') return;
    Object.assign(s, { fase: 'mørke', ned: 0, nær: 0, fra: null });
    if (rolig) s.m = 1;
  }
  function læg() {
    if (s.fase === 'dag') { tilMørke(); s.m = Math.max(s.m, 0.7); }
    if (s.fase !== 'mørke') return;
    Object.assign(s, { fase: 'bad', fra: s.hold ? [s.x, s.y] : null, hold: null, ned: 0, frem: 0 });
    lyd.klik();
    k.sig(k.tekster.svar?.bad);
    if (rolig) senere(klar, 500);
    k.tegnIgen();
  }
  function klar() {
    Object.assign(s, { fase: 'klar', frem: 1, ned: 1, klarVed: k.ur() });
    if (rolig) s.l = 1;
    lyd.tændes();
    if (knappen) knappen.textContent = k.tekster.forfra;
    k.sig(k.tekster.svar?.klar);
  }

  function glid(dt) {
    let mere = false;
    const mod = (x, mål, fart) => { if (x === mål) return x; if (rolig) return mål; mere = true; const d = fart * dt; return Math.abs(mål - x) <= d ? mål : x + Math.sign(mål - x) * d; };
    if (s.fase === 'dag') {
      if (!rolig) { s.t += dt; mere = true; if (s.t >= DAG) tilMørke(); }
    } else {
      s.m = mod(s.m, 1, 1.6);
      s.l = mod(s.l, s.fase === 'klar' ? 1 : 0, 1.1);
    }
    if (s.fase === 'mørke') {
      if (s.fra && !s.hold) { s.ned = mod(s.ned, 1, 3.5); if (s.ned === 1) s.fra = null; }
      if (!rolig) mere = true; // væsken og den lyseblå kant
    }
    if (s.fase === 'bad' && !rolig) {
      mere = true;
      const før = s.ned;
      s.ned = Math.min(1, s.ned + dt / NED_I);
      if (før < 0.75 && s.ned >= 0.75) { s.ringe = [0, 0.22, 0.5].map((x) => k.ur() + x); lyd.sus(1.2, 0.1); }
      if (s.ned === 1) { s.frem = Math.min(1, s.frem + dt / FREM); s.nær = Math.min(1, s.nær + dt / NÆR); }
      if (s.frem === 1 && !s.klarVed) s.klarVed = k.ur() + 0.5;
      if (s.frem === 1 && k.ur() >= s.klarVed) klar();
    }
    if (s.fase === 'klar' && !rolig) mere = mere || k.ur() - s.klarVed < 12; // saltets skær ånder lidt
    return mere;
  }

  // ---------- Tegningen ----------
  const punkt = ([a, b], x, y, br, hø) => [x + (a - 0.5) * br, y + (b - 0.5) * hø];
  // Saltet: krystallerne i blæk. farve er, hvor meget strålingens farve er kommet på
  function salt(x, y, b, h, farve = 0) {
    if (farve > 0) skær(x, y, b * 0.62, STRÅL, 0.5 * farve * (rolig ? 1 : 0.86 + 0.14 * Math.sin(k.ur() * 1.8)));
    for (const q of KRYSTALLER) {
      vej(q.p.map((p) => punkt(p, x, y, b, h)), true);
      g.fillStyle = rgb(bland(PAPIR, SALT, farve));
      g.fill();
      g.strokeStyle = rgb(BLÆK);
      g.lineWidth = 1.5;
      g.stroke();
      g.lineWidth = 0.9;
      for (const l of q.f) { vej(l.map((p) => punkt(p, x, y, b, h))); g.stroke(); }
    }
  }
  function pakke(x, y, b, h, farve = 0) { // pladen i sort papir med saltet på
    g.beginPath();
    g.roundRect(x - b / 2, y - h / 2, b, h, 3);
    g.fillStyle = rgb([38, 35, 40]);
    g.fill();
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.4;
    g.stroke();
    vej([[x - b / 2, y - h / 2], [x - b * 0.36, y - h * 0.36], [x + b * 0.36, y - h * 0.36], [x + b / 2, y - h / 2]]); // foldet
    g.strokeStyle = rgb([120, 114, 120], 0.55);
    g.lineWidth = 1;
    g.stroke();
    salt(x, y, b, h, farve);
  }

  function dagen(p) {
    const { W, H, top, smal } = p, t = rolig ? 0 : s.t;
    const åben = 1 - glat(ÅBEN, ÅBEN + LUKKER, t);
    g.strokeStyle = rgb(BLÆK);
    // Kommoden: siden og den øverste skuffe
    const x0 = W * (smal ? 0.05 : 0.1), b = W * (smal ? 0.5 : 0.44), y0 = top + H * 0.13, bund = top + H * 0.95, hp = H * 0.15, y1 = y0 + H * 0.08;
    g.lineWidth = 1.6;
    vej([[x0 - 12, y0], [x0 + b + 12, y0], [x0 + b + 5, y0 + 9], [x0 - 5, y0 + 9]], true);
    g.stroke();
    vej([[x0, y0 + 9], [x0, bund], [x0 + b, bund], [x0 + b, y0 + 9]]);
    g.stroke();
    for (const y of [y1 + hp + H * 0.05, y1 + 2 * hp + H * 0.09, y1 + 3 * hp + H * 0.13]) {
      if (y + hp > bund - 4) break;
      g.lineWidth = 1;
      g.strokeRect(x0 + 12, y, b - 24, hp);
      cirkel(x0 + b / 2, y + hp / 2, 4);
      g.stroke();
    }
    // Skuffen set oppefra, trukket ud mod os. Inde under pladen er den skjult
    const dyb = H * 0.5 * åben, yF = y1 + dyb, ud = 0.06 * b * åben, pakkeB = Math.min(b * 0.66, H * 0.44 * 1.33);
    const pakken = [x0 + b / 2, yF - H * 0.25, pakkeB, pakkeB * 0.75];
    if (åben > 0.01) {
      g.save();
      const bunden = [[x0 + 12, y1], [x0 + b - 12, y1], [x0 + b - 12 + ud, yF], [x0 + 12 - ud, yF]];
      vej(bunden, true);
      g.fillStyle = rgb(bland(PAPIR, BLÆK, 0.13));
      g.fill();
      g.clip();
      pakke(...pakken);
      g.restore();
      vej(bunden, true);
      g.strokeStyle = rgb(BLÆK);
      g.lineWidth = 1.6;
      g.stroke();
    } else { g.fillStyle = rgb(BLÆK); g.fillRect(x0 + 12, y1, b - 24, 2); }
    vej([[x0 + 12 - ud, yF], [x0 + b - 12 + ud, yF], [x0 + b - 12 + ud, yF + hp], [x0 + 12 - ud, yF + hp]], true);
    g.fillStyle = rgb(PAPIR);
    g.fill();
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.6;
    g.stroke();
    cirkel(x0 + b / 2, yF + hp / 2, 5);
    g.fillStyle = rgb(BLÆK);
    g.fill();
    // Vinduet: skyer, der driver, og tre nætter
    const vx = W * (smal ? 0.63 : 0.64), vb = W * (smal ? 0.31 : 0.25), str = smal ? 14 : 16, vy = top + H * 0.12, vh = Math.min(H * 0.62, vb * 1.35, H * 0.88 - 36 - str * 1.35);
    const n = (t - ÅBEN - LUKKER) / NAT_TID, nat = n > 0 && n < 3 ? Math.sin(Math.PI * (n % 1)) ** 0.7 : 0;
    g.save();
    g.beginPath();
    g.rect(vx, vy, vb, vh);
    g.fillStyle = rgb(bland([232, 228, 218], [24, 26, 40], nat));
    g.fill();
    g.clip();
    for (let i = 0; i < 3; i++) {
      const cx = vx + ((i * 0.43 + 0.1 + t * 0.085 * (1 + i * 0.2)) % 1.5 - 0.25) * vb, cy = vy + vh * (0.2 + 0.27 * i), r = vb * (0.15 + 0.03 * (i % 2));
      g.beginPath();
      for (const [dx, dy, rr] of [[-1, 0.1, 0.62], [-0.25, -0.25, 0.85], [0.65, -0.05, 0.74], [1.3, 0.2, 0.5]]) { g.moveTo(cx + dx * r + rr * r, cy + dy * r); g.arc(cx + dx * r, cy + dy * r, rr * r, 0, 2 * Math.PI); }
      g.strokeStyle = rgb(bland([92, 90, 96], [120, 122, 146], nat));
      g.lineWidth = 2.4;
      g.stroke();
      g.fillStyle = rgb(bland([206, 202, 196], [52, 55, 74], nat));
      g.fill();
    }
    g.restore();
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 3;
    g.strokeRect(vx, vy, vb, vh);
    g.lineWidth = 2;
    vej([[vx + vb / 2, vy], [vx + vb / 2, vy + vh]]);
    g.stroke();
    vej([[vx, vy + vh * 0.42], [vx + vb, vy + vh * 0.42]]);
    g.stroke();
    vej([[vx - 9, vy + vh + 4], [vx + vb + 9, vy + vh + 4]]);
    g.lineWidth = 5;
    g.stroke();
    if (n > 0) tekst(`${skilte.nat} ${Math.min(3, Math.floor(n) + 1)}`, vx + vb / 2, vy + vh + 24, { str: str + 2, fed: true });
    else { // navnene på det i skuffen (stilguiden B9)
      const a = rolig ? 1 : glat(0.1, 0.4, t) * åben, y = vy + vh + 24, [px, py, pb, ph] = pakken;
      const navn = (t2, yy, fed, [mx, my]) => { // navnet og en streg hen til tingen
        const x = tekst(t2, vx - 6, yy, { str: fed || !smal ? str : 13, a, fed, align: 'left' });
        g.save();
        g.globalAlpha *= a;
        g.lineWidth = 1.1;
        vej([[x - 5, yy], [mx, my]]);
        g.stroke();
        cirkel(mx, my, 2.4);
        g.fillStyle = rgb(BLÆK);
        g.fill();
        g.restore();
      };
      navn(skilte.salt, y, true, punkt([0.8, 0.66], px, py, pb, ph));
      navn(skilte.plade, y + str * 1.35, false, punkt([1, 0.93], px, py, pb, ph));
    }
  }

  function mørket(p) {
    const { W, top, H, bakke: b } = p, Hh = k.H();
    g.beginPath();
    g.roundRect(0, 0, W, Hh, 10);
    g.save();
    g.clip();
    g.fillStyle = rgb(RØD_NAT);
    g.fill();
    // Den røde lampe
    const lx = W * 0.44, ly = top + 26, flak = rolig ? 1 : 0.95 + 0.05 * Math.sin(k.ur() * 3.1);
    const f = g.createRadialGradient(lx, ly, 4, lx, ly, Math.max(W * 0.62, H));
    f.addColorStop(0, rgb(RØDT, 0.5 * flak));
    f.addColorStop(0.25, rgb(RØDT, 0.24 * flak));
    f.addColorStop(1, rgb(RØDT, 0));
    g.fillStyle = f;
    g.fillRect(0, 0, W, Hh);
    const kam = kamera(p);
    g.translate(kam.x, kam.y);
    g.scale(kam.z, kam.z);
    g.translate(-b.x, -b.y);
    vej([[lx, 0], [lx, ly - 16]]);
    g.strokeStyle = rgb([10, 4, 5]);
    g.lineWidth = 3;
    g.stroke();
    vej([[lx - 9, ly - 14], [lx + 9, ly - 14], [lx + 17, ly + 3], [lx - 17, ly + 3]], true);
    g.fillStyle = rgb([12, 5, 6]);
    g.fill();
    g.beginPath();
    g.ellipse(lx, ly + 4, 13, 7, 0, 0, Math.PI);
    g.fillStyle = rgb([255, 130, 100]);
    g.fill();
    // Bakken med væsken
    g.beginPath();
    g.roundRect(b.x - b.b / 2 - 9, b.y - b.h / 2 - 9, b.b + 18, b.h + 18, 14);
    g.fillStyle = rgb([52, 14, 15]);
    g.fill();
    g.strokeStyle = rgb(LYSRØD, 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    g.beginPath();
    g.roundRect(b.x - b.b / 2, b.y - b.h / 2, b.b, b.h, 9);
    g.fillStyle = rgb(VÆSKE);
    g.fill();
    g.strokeStyle = rgb(LYSRØD, 0.35);
    g.lineWidth = 1;
    g.stroke();
    // Pladen
    const [x, y] = pladeSted(p), i = s.fase === 'bad' || s.fase === 'klar' ? glat(0.6, 1, s.ned) : 0;
    if (s.fase === 'mørke') { // en skygge under pladen, mens den er oppe
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      g.fillRect(x - p.pb / 2 + 7, y - p.ph / 2 + 9, p.pb, p.ph);
    }
    plade(x, y, p.pb, p.ph, bland(PLADE_RØD, VÆSKE, 0.16 * i), s.frem);
    // Væsken over pladen: krusninger og glimt
    g.save();
    g.beginPath();
    g.roundRect(b.x - b.b / 2, b.y - b.h / 2, b.b, b.h, 9);
    g.clip();
    const tid = rolig ? 0 : k.ur();
    for (let j = 0; j < 6; j++) {
      const yy = b.y - b.h / 2 + b.h * ((j + 0.5) / 6);
      g.beginPath();
      for (let xx = 0; xx <= b.b; xx += 8) g.lineTo(b.x - b.b / 2 + xx, yy + Math.sin(xx * 0.045 + tid * 1.7 + j * 2.1) * 3.2 + Math.sin(xx * 0.021 - tid * 1.1 + j) * 3);
      g.strokeStyle = rgb(LYSRØD, 0.13 + 0.05 * Math.sin(tid + j * 1.7));
      g.lineWidth = 2;
      g.stroke();
    }
    for (const r of s.ringe) { // ringene, da pladen ramte væsken
      const a = (k.ur() - r) / 1.5;
      if (a <= 0 || a >= 1) continue;
      g.beginPath();
      g.ellipse(b.x, b.y, b.b * (0.3 + 0.5 * a), b.h * (0.3 + 0.5 * a), 0, 0, 2 * Math.PI);
      g.strokeStyle = rgb(LYSRØD, 0.5 * (1 - a) ** 1.5);
      g.lineWidth = 2.5;
      g.stroke();
    }
    g.restore();
    const lys = { farve: LYSRØD, kant: RØD_NAT, str: p.smal ? 14 : 16 };
    tekst(skilte.bad, b.x, b.y - b.h / 2 - 25, lys);
    if (s.fase === 'mørke') {
      if (!s.hold) tekst(skilte.tag, x, y - p.ph / 2 - 25, lys);
      const synes = s.m >= 1 ? 1 : 0;
      // Målet: en stiplet kant i væsken, og prikker, der viser vejen
      blå((u) => { g.beginPath(); g.roundRect(b.x - p.pb / 2 - u, b.y - p.ph / 2 - u, p.pb + 2 * u, p.ph + 2 * u, 5); }, { stiplet: true, a: 0.75 * synes });
      if (!s.hold) {
        const fra = x + p.pb / 2 + 10, til = b.x - b.b / 2 - 16, antal = Math.max(2, Math.floor((til - fra) / 14));
        for (let j = 0; j < antal; j++) { cirkel(fra + (til - fra) * (j / (antal - 1)), y, 2.6); g.fillStyle = `rgba(92, 196, 242, ${synes * (rolig ? 0.8 : 0.25 + 0.75 * Math.max(0, Math.sin(tid * 4 - j * 0.9)))})`; g.fill(); }
      }
      blå((u) => { g.beginPath(); g.roundRect(x - p.pb / 2 - 4 - u, y - p.ph / 2 - 4 - u, p.pb + 8 + 2 * u, p.ph + 8 + 2 * u, 7); }, { a: synes });
    }
    g.restore();
  }
  function plade(x, y, b, h, farve, frem) {
    g.fillStyle = rgb(farve);
    g.fillRect(x - b / 2, y - h / 2, b, h);
    const f = g.createLinearGradient(x - b / 2, y - h / 2, x + b / 2, y + h / 2); // et svagt genskin i glasset
    f.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    f.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    g.fillStyle = f;
    g.fillRect(x - b / 2, y - h / 2, b, h);
    if (frem > 0) { // først en skygge, så et skarpt billede
      const skarp = glat(0.35, 1, frem);
      g.save();
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      const a = g.globalAlpha;
      g.globalAlpha = a * glat(0, 0.6, frem) * (0.8 - 0.55 * skarp);
      g.drawImage(billede.skygge, x - b / 2, y - h / 2, b, h);
      billede.korn.forEach((c, i) => { // lagene kommer frem efter hinanden
        g.globalAlpha = a * glat(0.12 + 0.1 * i, 0.4 + 0.1 * i, frem) * (1 - glat(0.88, 1, frem));
        if (g.globalAlpha > 0) g.drawImage(c, x - b / 2, y - h / 2, b, h);
      });
      g.globalAlpha = a * glat(0.72, 0.94, frem);
      g.drawImage(billede.færdig, x - b / 2, y - h / 2, b, h);
      g.restore();
    }
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.2;
    g.strokeRect(x - b / 2, y - h / 2, b, h);
  }

  // Lyset er tændt: saltet til venstre og pladen til højre, lige store
  function lyset(p) {
    const { slut: u } = p, l = glat(0, 1, s.l), str = p.smal ? 14 : 17;
    const kam = kamera(p), b0 = p.pb * kam.z, x = kam.x + (u.plade[0] - kam.x) * l, y = kam.y + (u.plade[1] - kam.y) * l, b = b0 + (u.b - b0) * l;
    pakke(...u.salt, u.b, u.h, glat(0.45, 1, s.l));
    g.fillStyle = rgb(BLÆK, 0.16);
    g.fillRect(x - b / 2 + 5, y - b * 0.375 + 7, b, b * 0.75);
    plade(x, y, b, b * 0.75, bland(PLADE_RØD, PLADE_LYS, l), 1);
    const yt = u.salt[1] + u.h / 2 + 20;
    // Det grønne skær er strålingen, og den er tegnet (drejebogen afsnit 3)
    tekst(p.smal ? skilte.saltet : `${skilte.saltet}. ${skilte.tegnetKort}`, u.salt[0], yt, { str });
    if (p.smal) tekst(skilte.tegnetKort, u.salt[0], yt + 18, { str: 13 });
    tekst(skilte.billedet, u.plade[0], yt, { str });
  }

  function tegn() {
    const p = geo();
    if (s.m < 1) dagen(p);
    if (s.m > 0 && s.l < 1) { g.save(); g.globalAlpha = glat(0, 1, s.m) * (1 - glat(0, 0.8, s.l)); mørket(p); g.restore(); }
    if (s.l > 0) { g.save(); g.globalAlpha = glat(0.15, 0.8, s.l); lyset(p); g.restore(); }
  }

  // ---------- Fingeren ----------
  const iKasse = (x, y, [cx, cy], b, h, ekstra) => Math.abs(x - cx) < b / 2 + ekstra && Math.abs(y - cy) < h / 2 + ekstra;
  function over(x, y) { const p = geo(); return s.fase === 'mørke' && iKasse(x, y, p.start, p.pb, p.ph, 16); }
  function ned(x, y) {
    const p = geo();
    if (s.fase === 'dag') { if (!rolig) s.t = Math.max(s.t, DAG - 0.3); else { ryd(); tilMørke(); } return false; } // et tryk springer nætterne over
    if (s.fase !== 'mørke') return false;
    if (iKasse(x, y, [p.bakke.x, p.bakke.y], p.bakke.b, p.bakke.h, 8)) { k.rørt(); læg(); return false; } // et tryk på væsken er nok
    const sted = pladeSted(p);
    if (!iKasse(x, y, sted, p.pb, p.ph, 18)) { k.vink('skuffe'); return false; }
    k.rørt();
    Object.assign(s, { hold: { dx: sted[0] - x, dy: sted[1] - y, x0: x, y0: y, flyttet: false }, x: sted[0], y: sted[1], fra: null });
    lyd.klik();
    return true;
  }
  function flyt(x, y) {
    if (!s.hold) return;
    s.x = x + s.hold.dx;
    s.y = y + s.hold.dy;
    if (Math.hypot(x - s.hold.x0, y - s.hold.y0) > 8) s.hold.flyttet = true;
  }
  function op(x) {
    if (!s.hold) return;
    const p = geo(), vej2 = p.bakke.x - p.start[0];
    // Et tryk er nok, og slipper man den mere end en tredjedel henne ad vejen, glider den selv i (stilguiden B5)
    if (x !== null && (!s.hold.flyttet || s.x - p.start[0] > vej2 * 0.34)) { læg(); return; }
    Object.assign(s, { hold: null, fra: [s.x, s.y], ned: 0 });
    if (x !== null) k.vink('skuffe');
  }

  return {
    start, glid, tegn, over, ned, flyt, op,
    slut() { ryd(); knappen = null; s.hold = null; },
    knapper: () => (s.fase === 'klar' ? [{ id: 'igen', tekst: k.tekster.forfra, gør: start2 }] : []),
    færdig: () => s.fase === 'klar' && (rolig || k.ur() - s.klarVed > 1.6),
    mærke: 'Et billede',
    visMig: () => læg(),
    tilstand: () => {
      const p = geo();
      return { fase: s.fase, frem: s.frem, lys: s.l, mørk: s.m, plade: pladeSted(p), bakke: [p.bakke.x, p.bakke.y], pladeB: p.pb, pladeH: p.ph, slut: p.slut, krystal: punkt([0.7, 0.64], ...p.slut.plade, p.slut.b, p.slut.h), tom: punkt([0.47, 0.47], ...p.slut.plade, p.slut.b, p.slut.h), saltFarve: punkt([0.68, 0.72], ...p.slut.salt, p.slut.b, p.slut.h) };
    },
  };
}
