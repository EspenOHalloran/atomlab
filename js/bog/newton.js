// Tegningen i bogen om Isaac Newton (Opdagelserne, docs/drejebog-newton.md, afsnit 5): turen "Stenen og Månen" i et lærred i
// 2D. Kobberstikket fra "A Treatise of the System of the World" (London 1728, "Page 6"), tegnet om af os: Jorden som en kugle
// af vandrette streger med en lys plet, bjerget med V, Jordens midte C og bogstaverne A, B, D, E, F og G. Kun stenen og dens
// spor (guld) og det, man kan trække i (lyseblå), har farve. Banerne står i js/data/opdagelser/newton.js.
//
// lavFortælling(felt, { rolig, tekster, påIgen }) giver forløbDel(data), fri(kapitel), fjern() og test som de andre bøger.
//
// Trinene (N2, N3 og N3b, 22.-23. december 2026):
//   bjerg  Stenen trækkes baglæns ad skinnen som i en slangebøsse (hele km i sekundet, 1-7) og flyver med et guldspor. Tallet
//          ved landingen er vejen langs jorden fra bjergets fod. Færdig efter tre kast med hver sin fart: Kravet i drejebogen
//          ("længere hver gang") kan ikke nås, hvis man kaster med 7 først
//   rundt  Farten er låst på 8. Stenen når hele vejen rundt på RUNDT_TID, flaget på bjerget vipper, og den bliver ved
//   ud     Ringen (banen) trækkes ud til Månen, og billedet zoomer ud. Står for sig i js/bog/newton-ud.js
//   ure    Stenen falder i ét sekund og Månen i ét minut, og de to faldstreger er lige lange. Står for sig i js/bog/newton-ure.js
// Laboratoriet: kapitlerne "Kast" (standard), "Ud til Månen" (med kontakten "Tyngde") og "To ure" (med knappen "Slip begge"). "Kast": 1-11 km/s. Billedet zoomer ud, når banen er lang. Hvad der sker ved 9-11, siges først bagefter.
//
// Det, tegningen snyder med: Stenen er tegnet alt for stor, et fald på 6-15 minutter tager 1-2 sekunder, og en omgang 5-11
// (inde i en bane er farten rigtig, Keplers ligning). Jorden drejer ikke, og der er ingen luft. Bjerget er 0,08 jordradier
// højt som i tallene (0,17 på stikket). Tegner kun, når noget bevæger sig, og Jorden tegnes én gang til et lærred for sig.

import { forløbRørt, forløbVenter, forløbVink } from '../forloeb.js';
import { lavKontakt } from '../kontakt.js';
import { lyd } from '../lyd.js';
import { JORD_R, BJERG_KM, kast, kastR, vinkelEfter, kmTekst, omgangTekst } from '../data/opdagelser/newton.js';
import { lavUd } from './newton-ud.js';
import { lavUre } from './newton-ure.js';

const BLÆK = '#17130e', PAPIR = '#f2e8cb';
const GULD = '#f0ab22', GULD_KANT = '#8a5204';
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const TOP = 1 + BJERG_KM / JORD_R; // bjergets top i jordradier
const BUND = kast(8).fjernest / JORD_R; // banen ved 8 km/s når 1,33 jordradier ud under Jorden, så den er med i billedet
const RUNDT_TID = 5; // sekunder, en omgang med 8 km i sekundet
const VÆK_TEMPO = 2700; // sekunder i banen pr. sekund, når stenen flyver væk
const VÆK_ZOOM = 7; // så mange gange zoomes der ud
const TRÆK_TID = 0.35; // sekunder, stenen trækkes tilbage af sig selv
const FANG = 36; // px fra ringens midte, hvor fingeren får fat
const RING = 17;
const VIS_FARTER = [4, 6, 7, 5]; // "Næste ›" kaster selv dem, der mangler
const BOGSTAVER = [['A', -52, 0.9], ['B', -139, 0.88], ['D', 19, 0.9], ['E', 33, 0.9], ['F', 82, 0.93], ['G', 174, 0.92]];
// Bjerget: vinklen fra toppen (i jordradier langs jorden) og højden. Højre side er stejl, så et kast på 1 km/s går fri af den
const BJERG = [[-0.2, 0], [-0.165, 0.02], [-0.142, 0.023], [-0.115, 0.047], [-0.09, 0.049], [-0.066, 0.07], [-0.046, 0.067], [-0.02, 0.08], [0.005, 0.08], [0.014, 0.066], [0.02, 0.042], [0.03, 0.03], [0.038, 0]];

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fartTekst = (v) => `${v} km i sekundet`;

// ---------- Kobberstikket ----------
// Et sæt parallelle streger i kuglen, hvor hver streg er tyk i skyggen og tynd i lyset, som en gravstikke laver dem.
// tyk(x, y) giver stregens tykkelse som del af afstanden (x og y i jordradier, y nedad)
function streger(g, R, vinkel, afstand, tyk, bølge) {
  const c = Math.cos(vinkel), n = Math.sin(vinkel), da = afstand / R, skridt = 3 / R;
  g.beginPath();
  for (let s = -1 + da / 2, nr = 0; s < 1; s += da, nr++) {
    const halv = Math.sqrt(1 - s * s);
    let over = [], under = [];
    const luk = () => {
      if (over.length > 1) {
        over.concat(under.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x * R, y * R) : g.moveTo(x * R, y * R)));
        g.closePath();
      }
      over = [];
      under = [];
    };
    for (let t = -halv; t < halv + skridt; t += skridt) {
      const u = Math.min(t, halv), w = s + bølge * Math.sin(u * 9 + nr * 1.7) * da;
      const x = u * c - w * n, y = u * n + w * c;
      const d = tyk(x, y) * da * (0.92 + 0.16 * Math.sin(u * 31 + nr * 5.3)) / 2;
      if (d * R < 0.09) { luk(); continue; }
      over.push([x + n * d, y - c * d]);
      under.push([x - n * d, y + c * d]);
    }
    luk();
  }
  g.fill();
}
// Lyset kommer fra oven til venstre som på stikket. mørk: 0 i lyset og 1 i skyggen
const LYS = [-0.27, -0.46, 0.85];
const mørk = (x, y) => 1 - Math.max(0, x * LYS[0] + y * LYS[1] + Math.sqrt(Math.max(0, 1 - x * x - y * y)) * LYS[2]);
// De svage "lande" på stikket: [x, y, bredde, højde, drejning]
const LANDE = [[0.42, -0.42, 0.14, 0.3, -0.25], [-0.6, -0.42, 0.1, 0.24, 0.3], [0.3, 0.02, 0.34, 0.15, -0.6], [-0.36, 0.16, 0.42, 0.13, 0.32], [0.02, 0.32, 0.5, 0.11, 0.1]];
function land(x, y) {
  let m = 0;
  for (const [lx, ly, b, h, v] of LANDE) {
    const dx = x - lx, dy = y - ly, c = Math.cos(v), n = Math.sin(v);
    const u = (dx * c + dy * n) / b, w = (dy * c - dx * n) / h;
    m = Math.max(m, 1 - Math.hypot(u, w) + 0.16 * Math.sin(x * 23 + y * 17) + 0.1 * Math.sin(y * 41));
  }
  return glat(0, 0.55, m);
}

// Jorden med bjerget i sit eget lærred: midten er (1,15 R, 1,15 R)
function lavStik(R, dpr, skrift, bogstaver = true) {
  const c = document.createElement('canvas');
  const side = Math.ceil(2.3 * R * dpr);
  c.width = c.height = Math.max(1, side);
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 1.15 * R * dpr, 1.15 * R * dpr);
  const afstand = klem(R / 46, 2.5, 4.6);
  g.beginPath();
  g.arc(0, 0, R, 0, 2 * Math.PI);
  g.fillStyle = PAPIR;
  g.fill();
  g.fillStyle = BLÆK;
  // Vandrette streger overalt undtagen i den lyse plet, så skrå i skyggen og til sidst landene
  streger(g, R, 0, afstand, (x, y) => (0.2 + 0.42 * mørk(x, y)) * glat(0.05, 0.24, Math.hypot(x + 0.2, y + 0.44)), 0.1);
  streger(g, R, 0.42, afstand, (x, y) => 0.42 * glat(0.42, 0.86, mørk(x, y) + 0.16 * y), 0.2);
  streger(g, R, -0.5, afstand * 1.1, (x, y) => 0.36 * glat(0.66, 1.02, mørk(x, y) + 0.2 * y), 0.2);
  streger(g, R, 1.15, afstand * 1.05, (x, y) => 0.24 * land(x, y), 0.3);
  g.beginPath();
  g.arc(0, 0, R, 0, 2 * Math.PI);
  g.strokeStyle = BLÆK;
  g.lineWidth = klem(R / 130, 0.9, 1.6);
  g.stroke();
  // Bjerget: en bunke klipper med streger, der følger siden ned
  const sted = ([v, h]) => [Math.sin(v) * (1 + h) * R, -Math.cos(v) * (1 + h) * R];
  g.beginPath();
  BJERG.map(sted).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = PAPIR;
  g.fill();
  g.save();
  g.clip();
  g.beginPath();
  const tæt = klem(R / 70, 1.6, 2.8);
  for (let x = -0.24 * R; x < 0.08 * R; x += tæt) {
    const m = glat(-0.2, 0.05, x / R);
    for (let y = -TOP * R - 2; y < -0.96 * R; y += tæt * 2.4) {
      const j = Math.sin(x * 3.1 + y * 1.7);
      if (j < -0.55 + 0.5 * (1 - m)) continue;
      g.moveTo(x + j, y);
      g.lineTo(x + tæt * (1.3 + j * 0.6), y + tæt * 2.2);
    }
  }
  g.lineWidth = klem(R / 210, 0.6, 1.1);
  g.stroke();
  g.restore();
  g.beginPath();
  BJERG.map(sted).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineWidth = klem(R / 120, 1, 1.7);
  g.lineJoin = 'round';
  g.stroke();
  if (!bogstaver) return c;
  // Bogstaverne med en lys kant, så de kan læses oven på stregerne
  const str = klem(R * 0.11, 12, 20);
  g.font = `${Math.round(str)}px ${skrift}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.strokeStyle = PAPIR;
  g.lineWidth = str * 0.32;
  g.fillStyle = BLÆK;
  const skriv = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
  for (const [t, v, r] of BOGSTAVER) skriv(t, Math.sin(v * Math.PI / 180) * r * R, -Math.cos(v * Math.PI / 180) * r * R);
  skriv('C', 0, 0);
  return c;
}

export function lavFortælling(felt, { rolig = false, tekster = {}, påIgen = null } = {}) {
  let fl = null; // forløbets data (vinkene), når forløbet kører
  felt.innerHTML = '<div class="hs-lærred"><canvas role="img"></canvas></div><div class="hs-under"></div>';
  const lærred = felt.querySelector('canvas');
  const under = felt.querySelector('.hs-under');
  const g = lærred.getContext('2d');
  const kapitel = felt.closest('.bog-opslag')?.querySelector('.bog-kapitel');
  const titel = kapitel?.textContent ?? '';
  const skrift = getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif';
  lærred.setAttribute('aria-label', 'Et gammelt kobberstik: Jorden med et højt bjerg på toppen. En sten på bjerget kan kastes, så den flyver rundt om Jorden.');

  const s = {
    trin: 'bjerg', lab: null,
    maks: 7, låst: null, fart: 5, // den valgte fart (km/s)
    træk: 0, auto: null, rørt: false, // px, stenen er trukket tilbage, og { fart, fra }: den trækkes af sig selv
    fly: null, // { k, t, varighed, omgange }: stenen i luften (t i sekunder på skærmen)
    spor: [], // [{ k, tal, fra }]: de gamle spor
    landet: [], sidste: null, rundet: 0, borte: false, kø: [],
    støv: null, glimtFra: -9,
    vis: null, // billedet lige nu: { x, y, R } (Jordens midte og radius i px)
  };
  let W = 0, H = 0, dpr = 1;
  let aktiv = true;
  let ramme1 = 0, sidst = 0, ur = 0;
  let timere = [];
  let finger = null; // { id, x, y, træk, flyttet }
  let stik = null, stikR = 0;
  let linje = null; // laboratoriets linje under tegningen
  let kastKnap = null;

  const vent = (ms, f) => timere.push(setTimeout(() => { if (aktiv) f(); }, rolig ? Math.min(ms, 150) : ms));
  const rydTimere = () => { timere.forEach(clearTimeout); timere = []; };
  const vink = (tekst) => { if (fl && !s.lab && forløbVenter() && tekst) forløbVink(tekst); };
  const rørt = () => { s.rørt = true; if (fl && !s.lab) forløbRørt(); };
  const tegnIgen = () => {
    if (!ramme1 && aktiv) {
      sidst = 0;
      ramme1 = requestAnimationFrame(billede);
    }
  };

  function tilpas() {
    const r = lærred.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    s.vis ??= målVis(); // (ellers glider billedet derhen, også når linjen under scenen skifter højde)
    cancelAnimationFrame(ramme1);
    ramme1 = 0;
    sidst = 0;
    billede(performance.now());
  }
  const ro = new ResizeObserver(tilpas);
  ro.observe(lærred);

  // ---------- Billedet: hvor er Jorden, og hvor stor er den ----------
  const LUFT = 46; // px over bjerget til V og farten
  // Trin 1 ser tæt på bjerget (stenen lander højst 56° rundt), og trin 2 zoomer ud til hele Jorden
  function normalVis() {
    if (s.trin === 'bjerg') {
      const R = Math.max(20, Math.min((H - LUFT) / (TOP + 0.45), (W - 24) / 2.1));
      return { x: W / 2, y: LUFT + TOP * R, R };
    }
    const R = Math.max(20, Math.min((H - LUFT - 12) / (TOP + BUND), (W - 24) / 2.46));
    return { x: W / 2, y: LUFT + TOP * R + Math.max(0, H - LUFT - 12 - (TOP + BUND) * R) / 2, R };
  }
  // Det billede, der glides hen til: En lang bane (kun i laboratoriet) kræver, at der zoomes ud
  function målVis() {
    if (s.trin === 'ud') return ud.vis();
    const n = normalVis(), k = s.fly?.k;
    if (!k || finger || s.auto) return n;
    if (k.slags === 'væk') return { x: W * 0.42, y: H * 0.3, R: n.R / VÆK_ZOOM };
    const fjern = k.fjernest / JORD_R;
    // Når stenen er kommet rundt, glider billedet tilbage, så man kan kaste igen, og stenen kommer forbi en gang imellem
    if (k.slags !== 'bane' || fjern <= BUND + 0.01 || (s.rundet && ur - s.glimtFra > 2)) return n;
    const bred = 2 * k.p / Math.sqrt(1 - k.q * k.q) / JORD_R;
    const R = Math.min((H - LUFT - 16) / (TOP + fjern), (W - 24) / bred);
    return { x: W / 2, y: LUFT + TOP * R, R };
  }
  const punkt = (v, r) => { const b = s.vis ?? målVis(); return [b.x + Math.sin(v) * r * b.R, b.y - Math.cos(v) * r * b.R]; };
  const banePunkt = (k, v) => punkt(v, kastR(k, v) / JORD_R);
  const top = () => punkt(0, TOP);
  const pk = () => klem(Math.min(W, H) / 380, 0.8, 1.3);
  // Skinnen, stenen trækkes baglæns ad: længden og afstanden pr. km i sekundet
  const skinne = () => Math.min(W / 2 - 22, 260);
  const hak = () => skinne() / s.maks;
  const nær = () => s.vis && Math.abs(s.vis.R / normalVis().R - 1) < 0.02;
  // Kan man tage fat i stenen? Ikke mens den er på vej (den første omgang i en bane tæller med)
  const klar = () => !s.auto && !s.kø.length && (!s.fly || (s.rundet > 0 && nær()));
  const valgtFart = () => s.låst ?? klem(Math.round(s.træk / hak()), 0, s.maks);

  // ---------- Kastet ----------
  const varighed = (k) => (k.slags === 'lander' ? 0.9 + 1.15 * Math.min(1, k.vinkel)
    : k.slags === 'bane' ? RUNDT_TID * (k.tid / kast(8).tid) ** 0.45 : Infinity);
  const baneTid = (f) => (f.k.slags === 'væk' ? f.t * VÆK_TEMPO : f.t / f.varighed * f.k.tid);
  function gemSpor(k, tal) {
    s.spor = s.spor.filter((x) => x.k.fart !== k.fart);
    s.spor.push({ k, tal, fra: ur });
  }
  function afsted(fart) {
    if (s.fly) gemSpor(s.fly.k, false);
    const k = kast(fart);
    s.fly = { k, t: 0, varighed: varighed(k) };
    s.fart = fart;
    s.træk = 0;
    s.auto = null;
    s.rundet = 0;
    s.borte = false;
    lyd.spring(true);
    sigResultat(tekster.kapitler?.find((x) => x.id === 'kast')?.linje ?? ''); // det gamle svar væk, mens stenen flyver
    if (rolig) færdigFlyv();
    skrivKnap();
    tegnIgen();
  }
  // Trækker selv stenen tilbage og slipper (knappen "Kast" og "Næste ›")
  function kastSelv(fart) {
    if (!aktiv) return;
    s.auto = { fart, fra: ur };
    if (rolig) afsted(fart);
    tegnIgen();
  }
  // Stenen når frem med det samme (ROLIG og testene)
  function færdigFlyv() {
    const f = s.fly;
    if (!f) return;
    if (f.k.slags === 'væk') { f.t = 40; borte(); }
    else { f.t = f.varighed; if (f.k.slags === 'lander') landet(); else rundt(1); }
  }
  function landet() {
    const { k } = s.fly;
    const igen = s.landet.includes(k.fart);
    s.fly = null;
    gemSpor(k, true);
    if (!igen) s.landet.push(k.fart);
    s.sidste = k;
    s.støv = { v: k.vinkel, fra: ur };
    lyd.neutron();
    sigResultat(`Stenen landede ${kmTekst(k.km)} fra bjerget.`);
    if (igen && s.landet.length < 3) vink(fl?.vink.samme);
    if (s.kø.length) { const næste = s.kø.shift(); vent(250, () => kastSelv(næste)); }
  }
  function rundt(antal) {
    if (!s.rundet) {
      lyd.opdaget();
      sigResultat(`Stenen kom hele vejen rundt. En omgang tager ${omgangTekst(s.fly.k.tid)}.`);
    }
    s.rundet = antal;
    s.sidste = s.fly.k;
    s.glimtFra = ur;
  }
  function borte() {
    const { k } = s.fly;
    s.fly = null;
    s.borte = true;
    s.sidste = k;
    gemSpor(k, false);
    lyd.sus(1.2);
    sigResultat('Stenen er væk. Den kommer aldrig tilbage.');
  }
  const sigResultat = (t) => { if (s.lab && linje) linje.textContent = t; };

  function glid(dt) {
    if (s.trin === 'ud') { const b = ud.glid(dt); s.vis = ud.vis(); return b; }
    if (s.trin === 'ure') return ure.glid(dt);
    let bevæger = false;
    if (s.auto) {
      const t = klem((ur - s.auto.fra) / TRÆK_TID, 0, 1);
      s.træk = glat(0, 1, t) * s.auto.fart * hak();
      if (t >= 1) afsted(s.auto.fart);
      bevæger = true;
    }
    const f = s.fly;
    if (f && !rolig) {
      f.t += dt;
      if (f.k.slags === 'lander') { if (f.t >= f.varighed) landet(); }
      else if (f.k.slags === 'bane') { const n = Math.floor(f.t / f.varighed); if (n > s.rundet) rundt(n); }
      else {
        const [x, y] = banePunkt(f.k, vinkelEfter(f.k, baneTid(f)));
        if (x < -20 || x > W + 20 || y > H + 20 || f.t > 20) borte();
      }
      bevæger = true;
    }
    // Billedet glider (zoomer) mod målet
    const m = målVis(), k = rolig ? 1 : 1 - Math.exp(-dt * (m.R < s.vis.R ? 2.4 : 7));
    if (Math.abs(m.R - s.vis.R) + Math.abs(m.x - s.vis.x) + Math.abs(m.y - s.vis.y) > 0.3) {
      s.vis = { x: s.vis.x + (m.x - s.vis.x) * k, y: s.vis.y + (m.y - s.vis.y) * k, R: s.vis.R * (m.R / s.vis.R) ** k };
      bevæger = true;
    } else s.vis = m;
    if (s.støv && ur - s.støv.fra > 0.7) s.støv = null;
    if (s.støv || ur - s.glimtFra < 2.6) bevæger = true;
    if (!rolig && !s.rørt && klar()) bevæger = true; // prikken på skinnen løber, til man har rørt stenen
    return bevæger;
  }

  // ---------- Tegningen ----------
  function tekst(t, x, y, { str = 15, farve = BLÆK, align = 'center', fed = false, kursiv = false, kant = true } = {}) {
    g.font = `${kursiv ? 'italic ' : ''}${fed ? 'bold ' : ''}${Math.round(str)}px ${skrift}`;
    const b = g.measureText(t).width;
    const vx = klem(align === 'center' ? x - b / 2 : align === 'right' ? x - b : x, 3, Math.max(3, W - b - 3));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    if (kant) {
      g.strokeStyle = PAPIR;
      g.lineWidth = str * 0.3;
      g.lineJoin = 'round';
      g.strokeText(t, vx, y);
    }
    g.fillStyle = farve;
    g.fillText(t, vx, y);
  }
  function banen(k, fra, til) {
    const n = Math.max(8, Math.ceil(Math.abs(til - fra) * 28));
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = banePunkt(k, fra + (til - fra) * i / n);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
  }
  const VÆK_TIL = (k) => Math.acos(-1 / k.q) - 0.03; // så langt når sporet rundt, før det er lige
  const fuldt = (k) => (k.slags === 'lander' ? k.vinkel : k.slags === 'bane' ? 2 * Math.PI : VÆK_TIL(k));
  function guldspor(k, fra, til, a = 1) {
    g.save();
    g.globalAlpha = a;
    g.lineCap = 'round';
    banen(k, fra, til);
    g.strokeStyle = GULD_KANT;
    g.lineWidth = 4.4 * pk();
    g.stroke();
    g.strokeStyle = GULD;
    g.lineWidth = 2.4 * pk();
    g.stroke();
    g.restore();
  }
  function sten(x, y) {
    const r = 5.6 * pk();
    const l = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    l.addColorStop(0, '#fff0c0');
    l.addColorStop(0.5, GULD);
    l.addColorStop(1, '#b06a08');
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = BLÆK;
    g.lineWidth = 1.2;
    g.stroke();
  }
  // Skæret om en sten i fart
  function skær(x, y, a = 1) {
    const r = 20 * pk(), l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, `rgba(255, 196, 64, ${0.75 * a})`);
    l.addColorStop(1, 'rgba(255, 196, 64, 0)');
    g.fillStyle = l;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function flag(tx, ty) {
    if (s.trin === 'bjerg' && !s.lab) return;
    const t = ur - s.glimtFra, vaj = t < 1.6 && !rolig ? Math.sin(t * 16) * (1.6 - t) * 0.5 : 0;
    const h = 36 * pk(), b = 17 * pk(), x = tx - 0.05 * s.vis.R, y = ty + 0.012 * s.vis.R;
    g.save();
    g.translate(x, y);
    g.rotate(-0.06 + vaj * 0.25);
    g.strokeStyle = BLÆK;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -h);
    g.stroke();
    g.beginPath();
    g.moveTo(0, -h);
    g.quadraticCurveTo(-b * 0.5, -h + 2 + vaj * 9, -b, -h + 5 * pk());
    g.quadraticCurveTo(-b * 0.5, -h + 8 * pk() + vaj * 7, 0, -h + 10 * pk());
    g.closePath();
    g.fillStyle = s.rundet ? GULD : PAPIR;
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  // Tallene ved landingerne: uden for Jorden i højre side, i en søjle, så to tæt på hinanden ikke dækker hinanden
  function landingstal() {
    const str = 15 * pk(), luft = str * 1.25;
    let y = -Infinity;
    for (const sp of s.spor.filter((x) => x.tal).sort((a, b) => a.k.vinkel - b.k.vinkel)) {
      const [lx, ly] = punkt(sp.k.vinkel, 1);
      y = Math.max(y + luft, ly - 4);
      const dy = klem((y - s.vis.y) / s.vis.R, -1.2, 1.2);
      const x = Math.max(lx, s.vis.x + Math.sqrt(Math.max(0, 1.25 * 1.25 - dy * dy)) * s.vis.R) + 14;
      const ny = sp.k === s.sidste;
      g.strokeStyle = BLÆK;
      g.globalAlpha = ny ? 0.9 : 0.5;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(x - 4, y);
      g.stroke();
      g.beginPath();
      g.arc(lx, ly, 2.4, 0, 2 * Math.PI);
      g.fillStyle = BLÆK;
      g.fill();
      g.globalAlpha = ny ? 1 : 0.85;
      tekst(kmTekst(sp.k.km), x, y, { str: ny ? str * 1.12 : str, align: 'left', fed: ny });
      g.globalAlpha = 1;
    }
  }
  // Skinnen, slangebøssens snore, ringen og pilen den vej, stenen skal flyve
  function styring(tx, ty) {
    const L = skinne(), rx = tx - s.træk, fart = valgtFart();
    g.lineCap = 'round';
    g.strokeStyle = BLÅ_KANT;
    g.globalAlpha = 0.55;
    g.lineWidth = 1.4;
    g.setLineDash([2, 5]);
    g.beginPath();
    g.moveTo(tx - RING, ty);
    g.lineTo(tx - L, ty);
    g.stroke();
    g.setLineDash([]);
    if (!s.låst) {
      for (let i = 1; i <= s.maks; i++) {
        g.beginPath();
        g.moveTo(tx - i * hak(), ty - 4);
        g.lineTo(tx - i * hak(), ty + 4);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    if (!s.rørt && !rolig && s.træk < 1) { // en prik løber den vej, man skal trække
      const t = (ur * 0.55) % 1;
      g.beginPath();
      g.arc(tx - RING - t * (L * 0.7), ty, 4, 0, 2 * Math.PI);
      g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`;
      g.fill();
    }
    if (s.træk > 3) {
      g.strokeStyle = BLÅ_KANT;
      g.lineWidth = 2;
      for (const side of [-1, 1]) {
        g.beginPath();
        g.moveTo(tx, ty + side * 5);
        g.lineTo(rx, ty + side * 5 * pk());
        g.stroke();
      }
      // Pilen frem vokser med farten
      const p = 14 + (s.låst ? 8 : fart) * 6 * pk();
      g.strokeStyle = BLÅ_KANT;
      g.fillStyle = BLÅ_KANT;
      g.beginPath();
      g.moveTo(tx + 8, ty);
      g.lineTo(tx + p, ty);
      g.stroke();
      g.beginPath();
      g.moveTo(tx + p + 8, ty);
      g.lineTo(tx + p - 2, ty - 5);
      g.lineTo(tx + p - 2, ty + 5);
      g.closePath();
      g.fill();
    }
    if (!s.fly) sten(rx, ty);
    const puls = !s.rørt && !rolig ? 1 + 0.08 * Math.sin(ur * 4) : 1;
    g.beginPath();
    g.arc(rx, ty, RING * puls, 0, 2 * Math.PI);
    g.strokeStyle = BLÅ_KANT;
    g.lineWidth = 5.4;
    g.stroke();
    g.strokeStyle = BLÅ;
    g.lineWidth = 3.2;
    g.stroke();
    const vis = s.låst ?? (s.træk > 3 ? fart : 0);
    if (vis) tekst(fartTekst(vis), rx - (s.træk > 3 ? RING + 4 : RING + 26 * pk()), ty - RING - 10, { str: 17 * pk(), fed: true, farve: BLÅ_KANT, align: s.træk > 3 ? 'center' : 'right' });
  }

  function billede(nu) {
    ramme1 = 0;
    if (!aktiv) return;
    const dt = sidst ? Math.min(0.1, (nu - sidst) / 1000) : 0;
    sidst = nu;
    ur += dt;
    if (!s.vis) s.vis = målVis();
    const mere = glid(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (s.trin === 'ud' || s.trin === 'ure') {
      (s.trin === 'ud' ? ud : ure).tegn();
      if (mere) ramme1 = requestAnimationFrame(billede);
      else sidst = 0;
      return;
    }
    const { x, y, R } = s.vis, nR = normalVis().R;
    const bund = y + R > H - 6; // trin 1: Jorden går ud over kanten og toner ud
    if (!stik || Math.abs(stikR - nR) > 0.5) { stikR = nR; stik = lavStik(nR, dpr, skrift); }
    g.imageSmoothingQuality = 'high';
    g.drawImage(stik, x - 1.15 * R, y - 1.15 * R, 2.3 * R, 2.3 * R);
    if (bund) {
      const h = Math.min(70, H * 0.2), l = g.createLinearGradient(0, H - h, 0, H);
      l.addColorStop(0, 'rgba(0, 0, 0, 0)');
      l.addColorStop(1, '#000');
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = l;
      g.fillRect(0, H - h, W, h);
      g.globalCompositeOperation = 'source-over';
    }
    const [tx, ty] = top();
    if (nær()) tekst('V', tx + 0.02 * R, ty - RING - 14, { str: klem(R * 0.12, 13, 21) });
    // De gamle spor svagt, så sporet lige nu
    for (const sp of s.spor) {
      if (sp.k === s.sidste && !s.fly && (sp.tal || s.borte)) continue;
      banen(sp.k, 0, fuldt(sp.k));
      g.strokeStyle = GULD_KANT;
      g.globalAlpha = 0.5;
      g.lineWidth = 1.5 * pk();
      g.stroke();
      g.globalAlpha = 1;
    }
    if (!s.fly && s.sidste && s.spor.some((sp) => sp.k === s.sidste)) guldspor(s.sidste, 0, fuldt(s.sidste));
    flag(tx, ty);
    // Lige efter at stenen er kommet rundt, er flaget og stenen alene
    if (nær() && (klar() || s.auto) && !(s.rundet && ur - s.glimtFra < 2.5)) styring(tx, ty);
    if (s.fly) {
      const k = s.fly.k, v = vinkelEfter(k, baneTid(s.fly));
      if (s.rundet) {
        guldspor(k, 0, 2 * Math.PI, 0.55);
        guldspor(k, v - 0.9, v);
      } else guldspor(k, 0, v);
      const [px, py] = banePunkt(k, v);
      skær(px, py);
      sten(px, py);
    }
    if (s.støv) {
      const t = (ur - s.støv.fra) / 0.7;
      for (let i = 0; i < 9; i++) {
        const v = s.støv.v + (i - 4) * 0.018 * (0.4 + 2.2 * t) * (110 / R), r = 1 + (0.02 + 0.075 * t * (1 - 0.6 * t) * (1 + Math.sin(i * 2.4) * 0.4)) * (110 / R);
        const [px, py] = punkt(v, r);
        g.beginPath();
        g.arc(px, py, (1.6 + 3 * t) * pk(), 0, 2 * Math.PI);
        g.fillStyle = `rgba(90, 72, 44, ${0.55 * (1 - t)})`;
        g.fill();
      }
    }
    if (ur - s.glimtFra < 0.9 && !rolig) { // stenen er forbi bjerget: en ring af lys
      const t = (ur - s.glimtFra) / 0.9;
      skær(tx, ty, 1 - t);
      g.beginPath();
      g.arc(tx, ty, 10 + 46 * pk() * glat(0, 1, t), 0, 2 * Math.PI);
      g.strokeStyle = `rgba(214, 140, 16, ${0.9 * (1 - t)})`;
      g.lineWidth = 4 * (1 - t) + 0.5;
      g.stroke();
    }
    if (nær()) landingstal();
    if (mere) ramme1 = requestAnimationFrame(billede);
    else sidst = 0;
  }

  // "Ud til Månen" (N3) og "To ure" (N3b) tegner og flytter sig selv med de samme klodser
  const fælles = {
    felt, g, rolig, tegnIgen, rørt,
    mål: () => ({ W, H, dpr, ur, skrift }),
    klods: { lavStik, streger, tekst, sten, skær, pk, F: { BLÆK, PAPIR, GULD, GULD_KANT, BLÅ, BLÅ_KANT } },
    vink: (id) => vink(fl?.vink[id]),
    sig: (t) => sigResultat(t ?? ''),
  };
  const kapitelData = (id) => tekster.kapitler?.find((k) => k.id === id) ?? {};
  const ud = lavUd({ ...fælles, tekster: () => kapitelData('ud') });
  const ure = lavUre({ ...fælles, tekster: () => kapitelData('ure') });

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  const ned = (h) => {
    if (!h.isPrimary || !klar() || !s.vis || s.trin === 'ure') return;
    const [x, y] = lokal(h), [tx, ty] = top();
    if (s.trin === 'ud') {
      if (!ud.ned(h, x, y)) return;
      rørt();
      lærred.setPointerCapture?.(h.pointerId);
      tegnIgen();
      return;
    }
    if (Math.hypot(x - (tx - s.træk), y - ty) > FANG) return;
    finger = { id: h.pointerId, x, y, træk: s.træk, flyttet: false };
    rørt();
    lærred.setPointerCapture?.(h.pointerId);
    tegnIgen();
  };
  const flyt = (h) => {
    if (ud.finger()?.id === h.pointerId) { ud.flyt(...lokal(h)); tegnIgen(); return; }
    if (!finger || h.pointerId !== finger.id) return;
    const [x, y] = lokal(h), dx = finger.x - x, dy = finger.y - y;
    if (Math.hypot(dx, dy) > 6) finger.flyttet = true;
    // Baglæns, men også skråt og nedad tæller (stilguiden B5). Mod højre, hvor stenen skal hen, tæller ikke
    s.træk = klem(finger.træk + (dx > -12 ? Math.max(dx, Math.hypot(dx, dy) * 0.92) : dx), 0, skinne());
    tegnIgen();
  };
  const op = (h) => {
    if (ud.finger()?.id === h.pointerId) { ud.op(); tegnIgen(); return; }
    if (!finger || h.pointerId !== finger.id) return;
    const { flyttet } = finger;
    finger = null;
    const fart = s.låst ? (s.træk > 10 || !flyttet ? s.låst : 0) : valgtFart();
    if (fart) afsted(fart);
    else { s.træk = 0; vink(fl?.vink.kort); }
    tegnIgen();
  };
  const afbryd = () => { if (ud.finger()) ud.afbryd(); if (finger) { finger = null; s.træk = 0; tegnIgen(); } };
  lærred.addEventListener('pointerdown', ned);
  lærred.addEventListener('pointermove', flyt);
  lærred.addEventListener('pointerup', op);
  lærred.addEventListener('pointercancel', afbryd);

  // ---------- Trinene ----------
  function sætTrin(trin, { maks, låst = null, spor = [] }) {
    rydTimere();
    finger = null;
    linje = kastKnap = null;
    ud.slut();
    ure.slut();
    felt.dataset.nwTrin = trin;
    under.replaceChildren();
    Object.assign(s, { trin, lab: null, maks, låst, træk: 0, auto: null, rørt: false, fly: null, landet: [], sidste: null, rundet: 0, borte: false, kø: [], støv: null, glimtFra: -9 });
    s.spor = spor.map((v) => ({ k: kast(v), tal: false, fra: -9 }));
    if (W && rolig) s.vis = målVis();
    tegnIgen();
  }
  const start = {
    bjerg: () => sætTrin('bjerg', { maks: 7 }),
    // De gamle spor ved 5, 6 og 7 står svagt, så man ser, hvor meget længere 8 når
    rundt: () => sætTrin('rundt', { maks: 8, låst: 8, spor: [5, 6, 7] }),
    ud(lab = false) {
      sætTrin('ud', { maks: 8 });
      ud.start(s.vis, lab);
    },
    ure(lab = false) {
      sætTrin('ure', { maks: 8 });
      s.vis = null; // (et andet kapitel begynder med sit eget billede)
      ure.start(lab);
    },
  };
  const sætKapitel = (t) => { if (kapitel) kapitel.textContent = t ?? titel; };

  function forløbDel(data) {
    fl = data;
    const trin = {
      bjerg: {
        start: start.bjerg,
        færdig: () => s.landet.length >= 3 && !s.fly,
        mærke: 'Tre kast',
        visMig() {
          if (s.auto || s.kø.length) return;
          s.rørt = true;
          const mangler = VIS_FARTER.filter((v) => !s.landet.includes(v) && v !== s.fly?.k.fart).slice(0, Math.max(0, 3 - s.landet.length - (s.fly ? 1 : 0)));
          if (s.fly) s.kø = mangler;
          else if (mangler.length) { s.kø = mangler.slice(1); kastSelv(mangler[0]); }
        },
      },
      rundt: {
        start: start.rundt,
        knapper: [{ id: 'kast', tekst: 'Kast', gør: () => { s.rørt = true; kastSelv(8); }, aktiv: () => klar() }],
        færdig: () => s.rundet > 0,
        mærke: 'Hele vejen rundt',
        visMig: () => { if (klar()) kastSelv(8); },
      },
      ud: { start: () => start.ud(), færdig: () => ud.nået(), mærke: '27 døgn', visMig: () => ud.visMig() },
      ure: {
        start: () => start.ure(),
        knapper: [{ id: 'slip', tekst: kapitelData('ure').knap ?? 'Slip begge', gør: () => ure.slip(), aktiv: () => ure.klar() }],
        færdig: () => ure.færdig(),
        mærke: 'Lige langt',
        visMig: () => ure.visMig(),
      },
    };
    for (const t of data.trin) {
      const d = trin[t.id];
      if (!d) continue;
      const st = d.start;
      d.start = () => { sætKapitel(t.kapitel); st(); };
    }
    return { trin };
  }

  // Laboratoriet: kapitlerne som valg (stilguiden B7). Et tryk på det valgte starter det forfra.
  function skrivKnap() {
    if (kastKnap) kastKnap.textContent = `${tekster.knapper?.kast ?? 'Kast'} med ${fartTekst(s.fart)}`;
  }
  function fri(kap = 'kast') {
    const data = kapitelData(kap);
    sætKapitel(titel);
    if (kap === 'ud') start.ud(true);
    else if (kap === 'ure') start.ure(true);
    else { kap = 'kast'; sætTrin('kast', { maks: 11 }); }
    s.lab = kap;
    s.fart = 5;
    const valg = document.createElement('div');
    valg.className = 'hs-kapitler';
    valg.setAttribute('role', 'group');
    valg.setAttribute('aria-label', 'Prøv et kapitel');
    const r = document.createElement('div');
    r.className = 'ts-knapper';
    const knap = (i, t, f, navn) => {
      const b = document.createElement('button');
      b.className = 'hs-kapitel';
      b.textContent = t;
      if (navn) b.setAttribute('aria-label', navn);
      b.addEventListener('click', f);
      i.append(b);
      return b;
    };
    for (const k of tekster.kapitler ?? []) knap(valg, k.tekst, () => fri(k.id)).setAttribute('aria-pressed', String(k.id === kap));
    if (kap === 'kast') { // 1-11 km i sekundet, med ringen eller med knapperne
      const skift = (d) => () => { if (s.auto) return; s.rørt = true; s.fart = klem(s.fart + d, 1, s.maks); if (klar()) s.træk = s.fart * hak(); skrivKnap(); tegnIgen(); };
      knap(r, '−', skift(-1), tekster.knapper?.ned);
      kastKnap = knap(r, '', () => { if (s.auto) return; s.rørt = true; if (s.træk > 3) afsted(s.fart); else kastSelv(s.fart); });
      kastKnap.classList.add('nw-kast'); // fast bredde, så den ikke skifter ved 10 og 11 (stilguiden A10)
      knap(r, '+', skift(1), tekster.knapper?.op);
    } else if (kap === 'ure') knap(r, data.knap, () => ure.slip());
    else {
      const k = lavKontakt(knap(r, data.kontakt, () => { k.sæt(!k.til); lyd.klik(); ud.tyngde(k.til); }));
      k.knap.classList.add('nw-tyngde');
      k.sæt(true);
    }
    linje = document.createElement('p');
    linje.className = 'hs-linje';
    linje.setAttribute('aria-live', 'polite');
    linje.textContent = data.linje ?? '';
    const igen = document.createElement('button');
    igen.className = 'knap hs-igen';
    igen.textContent = `${tekster.igen ?? 'Fortæl det igen'} ›`;
    igen.addEventListener('click', () => påIgen?.());
    under.append(valg, r, linje, igen);
    skrivKnap();
    linje.style.minHeight = `${linje.offsetHeight}px`; // et kort svar må ikke få tegningen til at skifte højde
    tegnIgen();
  }

  return {
    forløbDel,
    fri,
    fjern() {
      aktiv = false;
      rydTimere();
      cancelAnimationFrame(ramme1);
      ramme1 = 0;
      ro.disconnect();
      lærred.removeEventListener('pointerdown', ned);
      lærred.removeEventListener('pointermove', flyt);
      lærred.removeEventListener('pointerup', op);
      lærred.removeEventListener('pointercancel', afbryd);
      felt.replaceChildren();
      delete felt.dataset.nwTrin;
    },
    test: {
      tilstand: () => {
        const [x, y] = top();
        const v = s.fly ? vinkelEfter(s.fly.k, baneTid(s.fly)) : null;
        return {
          trin: s.trin, lab: s.lab, fart: s.fart, træk: s.træk, hak: hak(), maks: s.maks, klar: klar(), ring: { x: x - s.træk, y },
          flyver: Boolean(s.fly), vinkel: v, sten: v == null ? null : banePunkt(s.fly.k, v), landet: [...s.landet], ud: s.trin === 'ud' ? ud.tilstand() : null, ure: s.trin === 'ure' ? ure.tilstand() : null, rundet: s.rundet, borte: s.borte,
          spor: s.spor.map((sp) => sp.k.fart), tal: s.spor.filter((sp) => sp.tal).map((sp) => kmTekst(sp.k.km)), sidste: s.sidste?.slags ?? null, R: s.vis?.R, fuldR: normalVis().R,
        };
      },
      lærred: () => { const r = lærred.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      kast: (fart) => kastSelv(fart),
      // Stenen når frem med det samme (den lander, er kommet en omgang rundt eller er væk)
      spol: (til) => { if (s.trin === 'ud') { ud.spol(); return; } if (s.trin === 'ure') { ure.spol(til); return; } if (s.auto) afsted(s.auto.fart); færdigFlyv(); tegnIgen(); },
      træk: (r) => ud.træk(r), // "Ud til Månen": ringen trækkes til r jordradier
      lab: (kap) => fri(kap),
    },
  };
}
