// Tegningen i bogen om H.C. Ørsted (Opdagelserne, docs/drejebog-oersted.md, afsnit 3 og 5): turen "Den urolige nål" i et lærred i 2D.
// Bordet er set lige oppefra som et kobberstik: nord er op, vest til venstre, og tråden ligger over nålen med minus i den nordlige
// ende. Kun nålens røde ende, den glødende tråd og det, man kan trække i eller stryge over (lyseblå), har farve.
//
// lavFortælling(felt, { rolig, tekster, påIgen }) giver forløbDel(data), fri(kapitel), fjern() og test som de andre bøger.
//
// Trinene (Ø2, 23. december 2026):
//   kreds   Trådens løse ende trækkes hen til batteriets plus. Nålen ryster ca. 5° og falder til ro. Tilhørerne rører sig ikke
//   kasser  Tyve kasser i to rækker fyldes ved at stryge hen over dem. Hver kasse sender et lys gennem tråden og giver 1/20 af strømmen
//   imellem Fem ting (glas, træ, metal, vand og sten) trækkes ind mellem tråden og nålen. Nålen bliver stående på 45° (Ø3)
//   under   Tråden trækkes ud over kompassets kant, falder ned og ind under nålen, som svinger over til 45° mod øst (Ø3)
// Laboratoriet (Ø3b) har tre kapitler:
//   traad   (trinet kasser) Kasserne, den løse ende og fire knapper til trådens plads: over, under, til siden og på tværs
//   imellem Som trin 3 og med en jernplade, der gør nålen urolig
//   naale   En nål af magnet, messing eller glas, som man selv kan dreje. Kun magneten drejer tilbage
//
// Nålen svinger med fysikken fra Strøm og magneter (js/data/strom.js). Lyset er dæmpet i trin 2, så gløden kan ses på papiret.
// Der må ikke tegnes ringe om tråden: Ørsted så dem ikke, og de er gådens svar (Ø4).
//
// Det, tegningen snyder med: De tyve kasser virker én for én (i virkeligheden skal alle være fyldt, før der løber strøm), og et
// rigtigt batteri fra 1820 blev hurtigt svagere. I trin 3 og 4 står batteriet uden for billedet.
// Hvor nålen peger hen med jern imellem, er valgt og ikke regnet ud (jernFelt). Tegner kun, når noget bevæger sig.

import { forløbRørt, forløbVenter, forløbVink } from '../forloeb.js';
import { lavKontakt } from '../kontakt.js';
import { lyd } from '../lyd.js';
import { feltVedNål, udslag, svingNål } from '../data/strom.js';
import { KASSER, TING, LAB_TING, PLADSER, NÅLE, JERN_URO, jernFelt, trådCm, strømMed, SVAG_STRØM, gradVest, trådTemperatur, VARMEST, SYNLIG } from '../data/opdagelser/oersted.js';

const BLÆK = [27, 22, 18], PAPIR = [239, 228, 207], NAT = [24, 18, 14], LYSBLÆK = [226, 212, 184];
const RØD = '#c2281e', BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const FANG = 42; // px fra den løse ende, hvor fingeren får fat
const PÅ = 34, AF = 50; // px fra plus: her falder enden på plads, og her slipper den igen
const KANT = 1.12; // kompassets radier fra midten: her kan tråden komme ned forbi kanten (eller op igen)
const FYLD_TID = 2; // sekunder, "Næste ›" er om at fylde resten
// Trådens farve efter temperaturen i kelvin (mørkerød, orange, gul og hvidgul)
const VARME = [[SYNLIG, [70, 6, 2]], [980, [176, 26, 8]], [1250, [246, 92, 14]], [1550, [255, 176, 60]], [VARMEST, [255, 240, 196]]];

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const RAD = Math.PI / 180;
const omgang = (v) => Math.atan2(Math.sin(v), Math.cos(v)); // samme retning mellem -180° og 180°
const SKÆVT = 50 * RAD; // sådan ligger en ny nål, når den kommer på kompasset

function varmeFarve(T) {
  let i = 1;
  while (i < VARME.length - 1 && T > VARME[i][0]) i++;
  const [a, fa] = VARME[i - 1], [b, fb] = VARME[i];
  return bland(fa, fb, klem((T - a) / (b - a), 0, 1));
}
// Punktet stykket t (0-1) af vejen langs en brudt linje
function langs(vej, t) {
  const l = vej.slice(1).map((p, i) => Math.hypot(p[0] - vej[i][0], p[1] - vej[i][1]));
  let rest = klem(t, 0, 1) * l.reduce((a, b) => a + b, 0);
  for (let i = 0; i < l.length; i++) {
    if (rest <= l[i] || i === l.length - 1) { const u = l[i] ? rest / l[i] : 0; return [vej[i][0] + (vej[i + 1][0] - vej[i][0]) * u, vej[i][1] + (vej[i + 1][1] - vej[i][1]) * u]; }
    rest -= l[i];
  }
  return vej[0];
}

export function lavFortælling(felt, { rolig = false, tekster = {}, påIgen = null } = {}) {
  let fl = null; // forløbets data (vinkene), når forløbet kører
  felt.innerHTML = '<div class="hs-lærred"><canvas role="img"></canvas></div><div class="hs-under"></div>';
  const lærred = felt.querySelector('canvas');
  const under = felt.querySelector('.hs-under');
  const g = lærred.getContext('2d');
  const kapitel = felt.closest('.bog-opslag')?.querySelector('.bog-kapitel');
  const titel = kapitel?.textContent ?? '';
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif'; // skiltene er programmets skrift (drejebogen afsnit 3)
  const skilte = tekster.skilte ?? {};
  lærred.setAttribute('aria-label', tekster.alt ?? '');

  const s = {
    trin: 'kreds', lab: false, rørt: false,
    lukket: false, harLukket: false, lukketVed: -9, åbnetVed: -9,
    ende: null, // den løse ende i px, mens den ikke ligger på sin plads
    fyldt: Array(KASSER).fill(null), // tidspunktet, kassen blev fyldt (null: tom)
    fuldVed: -9,
    n: { v: 0, fart: 0 }, T: 293, lys: 0, ind: 1,
    pulser: [], // { fra (kassens nr., -1: hele vejen rundt), ved }
    auto: null, // { slags: 'ende' | 'fyld' | 'ting' | 'under', ... }
    på: [], prøvet: new Set(), lagtVed: -9, // tingene mellem tråden og nålen (nederst først), og dem, der har ligget der
    sted: {}, // en ting i hånden eller på vej: { id: [x, y] } i px
    side: 0, under: false, klar: true, underVed: -9, højde: 1, // tråden: til siden i kompassets radier, og 1 (over) til -1 (under)
    plads: 'over', drejet: 0, sving: null, // laboratoriets "Tråden": den valgte plads, trådens drejning nu og turen ud forbi kanten
    materiale: 'magnet', jernNr: -1, jernVed: -9,
    fra: null, // geometrien fra trinet før, mens billedet glider på plads
  };
  let W = 0, H = 0, dpr = 1;
  let aktiv = true;
  let ramme1 = 0, sidst = 0, ur = 0;
  let timere = [];
  let finger = null; // { id, slags: 'ende' | 'stryg' | 'ting' | 'tråd' | 'nål', x, y, dx, dy, kasse, fyldte, flyttet }
  let fyldKnap = null; // "Fyld alle", og "Tøm alle", når alle er fyldt
  let linje = null, kontakt = null, kontaktTil = () => s.lukket;

  const rydTimere = () => { timere.forEach(clearTimeout); timere = []; };
  const vink = (id) => { if (fl && !s.lab && forløbVenter()) forløbVink(fl.vink[id]); };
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
    if (finger) finger.dx = finger.dy = 0; // gættet er væk, og tegningen er vokset under fingeren: Det, man holder i, følger med den
    cancelAnimationFrame(ramme1);
    ramme1 = 0;
    sidst = 0;
    billede(performance.now());
  }
  const ro = new ResizeObserver(tilpas);
  ro.observe(lærred);

  // ---------- Fysikken ----------
  const antal = () => s.fyldt.reduce((a, x) => a + (x === null ? 0 : 1), 0);
  const strøm = () => (!s.lukket ? 0 : s.trin === 'kreds' ? SVAG_STRØM : strømMed(antal()));
  const felt0 = () => ({ strøm: strøm(), cm: trådCm(s.side, s.højde), drejet: s.drejet });
  const ting = () => (s.lab ? LAB_TING : TING);
  const jern = () => s.trin === 'imellem' && s.på.includes('jern');
  const magnetisk = () => NÅLE.find((x) => x.id === s.materiale).magnetisk;
  const feltNu = () => (jern() ? jernFelt(s.jernNr, ur - s.jernVed) : feltVedNål(felt0()));
  // Den retning, nålen ender i (radianer). En nål af messing eller glas bliver, hvor den er
  const ender = () => { if (!magnetisk()) return s.n.v; const f = jern() ? jernFelt(s.jernNr) : feltVedNål(felt0()); return Math.atan2(f.øst, f.nord); };
  const flytbar = () => s.lab && s.trin === 'kasser'; // tråden har fire pladser
  const plads = () => (flytbar() ? PLADSER[s.plads] : PLADSER.over);
  const trådStille = () => Math.abs(s.højde) === 1 && !s.sving && s.side === plads().side && s.drejet === plads().drejet;
  const varme = () => (s.lukket && s.trin !== 'kreds' ? trådTemperatur(antal()) : 293);
  const nåleRo = () => !(jern() && ur - s.jernVed < JERN_URO) && Math.abs(omgang(s.n.v - ender())) < 0.006 && Math.abs(s.n.fart) < 0.012;

  // ---------- Pladserne på bordet ----------
  // Kompasset til venstre, batteriet til højre. Tråden går fra minus øverst hen over nålen fra nord til syd og videre til plus
  // Er lærredet højere end bredt (telefonen på højkant), ligger de tyve kasser under kompasset
  function geoHøj() {
    const ting = s.trin === 'imellem'; // tingene ligger i én række og fylder mindre end kasserne, så kompasset bliver større
    const R = Math.max(30, Math.min((W - 96) / 2, ting ? (H - 144) / 2 : Math.min((H - 72) * 0.29, (H - 218) / 2), 200)), blok = 2 * R + (ting ? 68 : 84);
    const bh = ting ? klem(H - blok, 74, 124) : klem(H - blok - 24, 110, 260), y0 = Math.max(16, (H - blok - bh) / 2 + 6);
    const cx = W / 2, cy = y0 + 14 + R, yN = y0, yS = cy + R + 14, top = yS + 24, bb = Math.min(W - 12, 420), bx = (W - bb) / 2;
    const xm = Math.min(cx + R + 40, bx + bb - 12), minus = [xm, top], plus = [cx, top];
    const { tx, nord, start, ned } = trådEnder(cx, cy, R);
    // (på tværs går tråden rundt om kompasset til venstre, så den løse ende hviler til højre)
    const hvile = [cx + (s.drejet > 45 ? klem(R * 0.5, 40, 70) : -klem(R * 0.8, 58, 90)), yS - 2];
    return { kreds: false, høj: true, pub: 0, R, cx, cy, yN, yS, tx, start, ned, bat: { x: bx, y: top, b: bb, h: bh }, minus, plus, op: [minus, [xm, nord[1]], nord], hvile };
  }
  // Trådens to ender, også når den er til siden (mod øst, så den ikke dækker gradtallet) eller drejet på tværs. nord er enden mod minus. Fra den
  // anden går en ledning (ned) til start, hvor den løse ende begynder
  function trådEnder(cx, cy, R) {
    const tx = cx + s.side * R, r = R + 14, sin = Math.sin(s.drejet * RAD), cos = Math.cos(s.drejet * RAD);
    const syd = [tx - sin * r, cy + cos * r], start = [tx, cy + r + 8 * sin];
    return { tx, nord: [tx + sin * r, cy - cos * r], start, ned: [syd, [syd[0], start[1]], start] };
  }
  // Trin 4: kun kompasset, med plads til at trække tråden ud forbi kanten og til vejen og skiltet under det
  function geoUnder() {
    const nede = s.trin === 'naale' ? 14 : klem(H * 0.2, 28, 56); // mindre på den lille telefon, mens man gætter
    const R = Math.max(30, Math.min((W - 128) / 2, (H - 46 - nede) / 2, 200)), top = Math.max(18, (H - 2 * R - 28 - nede) / 2);
    return { kreds: false, pub: 0, nede, R, cx: W / 2, cy: top + 14 + R, yN: top, yS: top + 28 + 2 * R };
  }
  function geo() {
    if (s.trin !== 'under' && s.trin !== 'naale') return geoBord();
    const p = geoUnder(), a = s.fra;
    if (a && s.ind < 1) for (const k of ['R', 'cx', 'cy', 'yN', 'yS']) p[k] = a[k] + (p[k] - a[k]) * s.ind;
    p.tx = p.cx + s.side * p.R;
    return p;
  }
  function geoBord() {
    if (s.trin !== 'imellem') return s.trin !== 'kreds' && H > W * 1.02 ? geoHøj() : geoBred();
    const høj = geoHøj(), bred = geoBred(); // trin 3: den plads, der giver det største kompas
    return høj.R > bred.R ? høj : bred;
  }
  function geoBred() {
    const kreds = s.trin === 'kreds';
    const pub = kreds ? klem(H * 0.21, 40, 120) : 0; // tilhørerne nederst i trin 1
    const lille = !kreds && W < 380; // den lille telefon: smallere batteri og margen, så kompasset får pladsen
    const bb = kreds ? klem(W * 0.17, 62, 120) : klem(W * 0.3, lille ? 104 : 112, 230);
    const luft = klem(W * 0.1, lille ? 26 : 34, 100), ord = lille ? 34 : 38, h = H - pub;
    const R = Math.max(30, Math.min((W - bb - luft - 2 * ord - 12) / 2, (h - 58) / 2, 200));
    const bred = 2 * (R + ord) + luft + bb, x0 = Math.max(4, (W - bred) / 2);
    const cx = x0 + ord + R, cy = h / 2 + (kreds ? 4 : 0);
    const yN = cy - R - 14, yS = cy + R + 14, bx = x0 + bred - bb;
    if (kreds) {
      const bh = R * 1.1, bm = bx + bb / 2;
      const plus = [bm, cy + bh / 2 + 9], minus = [bm, cy - bh / 2 - 9];
      return { kreds, pub, R, cx, cy, yN, yS, start: [cx, yS], bat: { x: bx, y: cy - bh / 2, b: bb, h: bh }, minus, plus, op: [[...minus], [bm, yN], [cx, yN]], hvile: [cx + (bm - cx) * 0.46, Math.min(h - 18, yS + 6)] };
    }
    const top = Math.max(6, yN - 16), bund = Math.min(H - 28, yS + 10), bh = bund - top;
    const minus = [bx, yN], plus = [bx, Math.min(yS, bund - 8)];
    const { tx, nord, start, ned } = trådEnder(cx, cy, R);
    return { kreds, pub: 0, R, cx, cy, yN, yS, tx, start, ned, bat: { x: bx, y: top, b: bb, h: bh }, minus, plus, op: [[...minus], [nord[0], yN], nord], hvile: [tx + (bx - tx) * 0.42, Math.min(H - 18, yS - 2)] };
  }
  // Kasse nr. i: to rækker ved siden af hinanden, tyve i alt, aflange som Ørsteds (12 tommer lange og 2½ brede, set oppefra)
  function kasse(i, b) {
    const ræk = i % 2, nr = i >> 1, bx = (b.b - 18) / 2, bh = (b.h - 10) / (KASSER / 2);
    return { x: b.x + 6 + ræk * (bx + 6), y: b.y + 5 + nr * bh + bh * 0.1, b: bx, h: bh * 0.8 };
  }
  const kasseVed = (x, y, b) => {
    for (let i = 0; i < KASSER; i++) { const k = kasse(i, b); if (x > k.x - 4 && x < k.x + k.b + 4 && y >= k.y - k.h * 0.14 && y <= k.y + k.h * 1.14) return i; }
    return -1;
  };
  // Tingene (trin 3): fem pladser ved kanten, og midt på kompasset, lidt forskudt, så man kan se, at de ligger i en bunke
  function hylde(i, { bat: b, høj }) {
    const n = ting().length, kol = høj ? n : 2, ræk = Math.ceil(n / kol), cb = b.b / kol, ch = b.h / ræk, r = Math.floor(i / kol);
    const antalHer = Math.min(kol, n - r * kol); // den sidste alene står midt for
    return { x: b.x + ((kol - antalHer) / 2 + (i % kol) + 0.5) * cb, y: b.y + (r + 0.5) * ch - 9, b: cb - 10, h: ch - 28 };
  }
  function tingPlads(id, p) {
    const h = hylde(ting().findIndex((x) => x.id === id), p), nr = s.på.indexOf(id), forskudt = ((nr % 2 ? 1 : -1) * Math.ceil(nr / 2)) * p.R * 0.09;
    const mål = nr < 0 ? [h.x, h.y] : [p.cx + forskudt, p.cy + forskudt * 0.8], [x, y] = s.sted[id] ?? mål;
    // Større, jo tættere på kompasset
    const k = klem(1 - (Math.hypot(x - p.cx, y - p.cy) - p.R * 0.3) / Math.max(1, Math.hypot(h.x - p.cx, h.y - p.cy) - p.R * 0.3), 0, 1);
    const hb = Math.min(h.b, h.h * 1.35), hh = Math.min(h.h, h.b);
    return { x, y, mål, hylde: h, b: hb + (p.R * 1.5 - hb) * k, h: hh + (p.R * 1.2 - hh) * k };
  }
  const kanLøsnes = () => s.trin === 'kreds' || s.lab;

  // ---------- Handlingerne ----------
  function luk() {
    if (s.lukket) return;
    Object.assign(s, { lukket: true, harLukket: true, lukketVed: ur, ende: null });
    s.pulser.push({ fra: -1, ved: ur });
    lyd.tik();
    lyd.elektron();
    efter();
  }
  function åbn() {
    if (!s.lukket) return;
    Object.assign(s, { lukket: false, åbnetVed: ur });
    lyd.tik();
    efter();
  }
  function fyld(i, stille = false) {
    if (s.fyldt[i] !== null) return false;
    s.fyldt[i] = ur;
    const n = antal();
    if (s.lukket) s.pulser.push({ fra: i, ved: ur });
    if (!stille) lyd.streng(1 + n * 0.1); // en tone højere for hver kasse
    if (n === KASSER) {
      s.fuldVed = ur;
      if (s.lukket) lyd.opdaget();
    }
    efter();
    return true;
  }
  function tøm(i) {
    s.fyldt[i] = null;
    lyd.fjern();
    efter();
  }
  function efter() {
    if (rolig) stilStraks();
    if (s.lab && linje) linje.textContent = labLinje();
    kontakt?.sæt(kontaktTil());
    if (fyldKnap) fyldKnap.textContent = (antal() < KASSER ? tekster.knapper?.fyld : tekster.knapper?.tøm) ?? '';
    tegnIgen();
  }
  function stilStraks() {
    if (flytbar()) s.under = plads().under;
    s.højde = s.under ? -1 : 1;
    if (!finger) { s.side = plads().side; s.sted = {}; }
    s.drejet = plads().drejet;
    s.sving = null;
    s.n = { v: finger?.slags === 'nål' ? s.n.v : ender(), fart: 0 };
    s.T = varme();
    s.lys = s.trin === 'kreds' ? 0 : 1;
    s.ind = 1;
  }
  const kapitelLinje = (id) => tekster.kapitler?.find((x) => x.id === id)?.linje ?? '';
  function labLinje() {
    const svar = tekster.svar ?? {};
    if (s.trin === 'imellem') return (jern() ? svar.jern : s.på.length ? svar.ting : kapitelLinje('imellem')) ?? '';
    if (s.trin === 'naale') return (s.valgt ? svar.nåle?.[s.materiale](s.lukket) : kapitelLinje('naale')) ?? '';
    return (!s.lukket ? svar.åben : antal() ? svar.kasser?.(antal(), s.plads) : kapitelLinje('traad')) ?? '';
  }
  // "Næste ›" og "Fyld alle": resten fyldes på 2 s. Med ROLIG i fire trin uden bevægelse
  function fyldResten() {
    if (s.auto) return;
    const mangler = s.fyldt.map((x, i) => (x === null ? i : -1)).filter((i) => i >= 0);
    if (!mangler.length) return;
    if (!rolig) { s.auto = { slags: 'fyld', mangler, fra: ur, hver: FYLD_TID / mangler.length }; tegnIgen(); return; }
    s.auto = { slags: 'rolig' };
    const del = Math.ceil(mangler.length / 4);
    for (let i = 0; i < 4; i++) {
      timere.push(setTimeout(() => {
        if (!aktiv) return;
        mangler.slice(i * del, (i + 1) * del).forEach((k, j) => fyld(k, j > 0));
        if (i === 3) s.auto = null;
      }, 100 + i * 450));
    }
  }
  function lukSelv() {
    if (s.auto || s.lukket) return;
    if (rolig) { luk(); return; }
    s.auto = { slags: 'ende', fra: ur, sted: s.ende ?? geo().hvile };
    tegnIgen();
  }

  // Trin 3: en ting lægges mellem tråden og nålen eller tilbage på sin plads
  function læg(id) {
    if (!s.på.includes(id)) {
      s.på.push(id);
      if (id === 'jern') Object.assign(s, { jernNr: s.jernNr + 1, jernVed: ur });
    }
    s.prøvet.add(id);
    s.lagtVed = ur;
    lyd.tik();
    efter();
  }
  function tagVæk(id) {
    s.på = s.på.filter((x) => x !== id);
    lyd.fjern();
    efter();
  }
  // "Næste ›": glasset, metallet og stenen, én ad gangen
  function lægSelv() {
    if (s.auto) return;
    const mangler = ['glas', 'metal', 'sten'].filter((id) => !s.på.includes(id));
    const ind = (id) => { if (!rolig) { const { x, y } = tingPlads(id, geo()); s.sted[id] = [x, y]; } læg(id); };
    if (rolig) { mangler.forEach(ind); return; }
    s.auto = { slags: 'ting', mangler, fra: ur, hver: 0.7, ind };
    tegnIgen();
  }
  // Laboratoriet: trådens plads (glid flytter den) og nålens materiale
  function sætPlads(id) {
    Object.assign(s, { plads: id, rørt: true });
    lyd.klik();
    efter();
  }
  function sætNål(id) {
    Object.assign(s, { materiale: id, valgt: true, rørt: true, n: { v: SKÆVT, fart: 0 } });
    lyd.tik();
    efter();
  }
  // Trin 4: tråden flyttes til siden. Ud over kanten falder den ned under kompasset (og næste gang op igen)
  function flytTråd(side) {
    s.side = side;
    if (Math.abs(side) < 1) s.klar = true;
    if (Math.abs(side) < KANT || !s.klar) return;
    Object.assign(s, { under: !s.under, klar: false, underVed: ur });
    lyd.elektron();
    efter();
  }
  function underSelv() {
    if (s.auto || s.under) return;
    if (rolig) { Object.assign(s, { under: true, underVed: ur }); efter(); return; }
    s.auto = { slags: 'under', fra: ur };
    tegnIgen();
  }

  // Tråden på vej til sin plads i laboratoriet. Skal den fra over til under (eller op igen), går den ud forbi kompassets kant som i trin 4
  function glidTråd(dt) {
    const mål = plads();
    if (!s.sving && mål.under !== s.under) s.sving = { fra: ur, side: s.side };
    const mod = (x, y, nær) => (Math.abs(x - y) < nær ? y : x + (y - x) * (1 - Math.exp(-dt / 0.16)));
    s.drejet = mod(s.drejet, s.sving ? 0 : mål.drejet, 0.3);
    if (!s.sving) s.side = mod(s.side, mål.side, 0.004);
    else {
      const t = klem((ur - s.sving.fra) / 1.3, 0, 1), ud = KANT + 0.08;
      flytTråd(t < 0.5 ? s.sving.side + (ud - s.sving.side) * glat(0, 0.45, t) : ud * (1 - glat(0.55, 1, t)));
      if (t >= 1) s.sving = null;
    }
    return !trådStille();
  }

  function glid(dt) {
    let mere = false;
    const p = geo();
    if (s.auto?.slags === 'ende') {
      const t = klem((ur - s.auto.fra) / 0.9, 0, 1), u = glat(0, 1, t);
      s.ende = [s.auto.sted[0] + (p.plus[0] - s.auto.sted[0]) * u, s.auto.sted[1] + (p.plus[1] - s.auto.sted[1]) * u];
      if (t >= 1) { s.auto = null; luk(); }
      mere = true;
    } else if (s.auto?.slags === 'fyld') {
      while (s.auto?.mangler.length && ur >= s.auto.fra) { s.auto.fra += s.auto.hver; fyld(s.auto.mangler.shift()); }
      if (!s.auto.mangler.length) s.auto = null;
      mere = true;
    } else if (s.auto?.slags === 'ting') {
      while (s.auto.mangler.length && ur >= s.auto.fra) { s.auto.fra += s.auto.hver; s.auto.ind(s.auto.mangler.shift()); }
      if (!s.auto.mangler.length) s.auto = null;
      mere = true;
    } else if (s.auto?.slags === 'under') {
      const t = klem((ur - s.auto.fra) / 1.8, 0, 1), ud = KANT + 0.08;
      flytTråd(ud * (t < 0.5 ? glat(0, 0.45, t) : 1 - glat(0.55, 1, t)));
      if (t >= 1) { s.auto = null; s.side = 0; }
      mere = true;
    } else if (!flytbar() && s.side && !finger) { // sluppet: Tråden glider ind over (eller under) nålen
      s.side = rolig || Math.abs(s.side) < 0.004 ? 0 : s.side * Math.exp(-dt * 7);
      mere = true;
    } else if (s.ende && !finger) { // sluppet for tidligt: Enden glider tilbage på sin plads
      const k = rolig ? 1 : 1 - Math.exp(-dt * 9), dx = p.hvile[0] - s.ende[0], dy = p.hvile[1] - s.ende[1];
      s.ende = Math.hypot(dx, dy) < 1 ? null : [s.ende[0] + dx * k, s.ende[1] + dy * k];
      mere = true;
    }
    for (const id of Object.keys(s.sted)) {
      if (finger?.ting === id) continue;
      const { x, y, mål } = tingPlads(id, p), k = 1 - Math.exp(-dt * 10);
      if (rolig || Math.hypot(mål[0] - x, mål[1] - y) < 1) delete s.sted[id];
      else s.sted[id] = [x + (mål[0] - x) * k, y + (mål[1] - y) * k];
      mere = true;
    }
    if (rolig) { stilStraks(); return Boolean(s.ende && !finger); }
    if (flytbar()) mere = glidTråd(dt) || mere;
    s.højde = ((h) => { const mål = s.under ? -1 : 1; if (Math.abs(h - mål) < 0.01) return mål; mere = true; return h + (mål - h) * (1 - Math.exp(-dt / 0.12)); })(s.højde);
    if (finger?.slags === 'nål') s.n.fart = 0; // den følger fingeren
    else if (!nåleRo()) {
      svingNål(s.n, feltNu(), dt);
      s.n.v = omgang(s.n.v);
      mere = true;
    } else s.n = { v: ender(), fart: 0 };
    const mod = (x, mål, tid, nær) => { if (Math.abs(x - mål) < nær) return mål; mere = true; return x + (mål - x) * (1 - Math.exp(-dt / tid)); };
    s.T = mod(s.T, varme(), 0.3, 2);
    s.lys = mod(s.lys, s.trin === 'kreds' ? 0 : 1, 0.35, 0.004);
    s.ind = mod(s.ind, 1, 0.18, 0.004);
    s.pulser = s.pulser.filter((x) => ur - x.ved < 1);
    if (s.pulser.length || ur - s.fuldVed < 1.8 || ur - s.åbnetVed < 0.5 || ur - s.lukketVed < 2.6 || ur - s.lagtVed < 1.2 || ur - s.underVed < 3.4 || s.fyldt.some((x) => x !== null && ur - x < 0.6)) mere = true;
    if (!s.rørt) mere = true; // prikken løber, til man har rørt det
    return mere;
  }

  // ---------- Tegningen ----------
  let blæk = '', papir = '';
  const linjeTil = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  function tekst(t, x, y, { str = 15, align = 'center', fed = false, farve = blæk } = {}) {
    if (!t) return;
    g.font = `${fed ? 'bold ' : ''}${str}px ${skrift}`;
    const b = g.measureText(t).width;
    const vx = klem(align === 'center' ? x - b / 2 : align === 'right' ? x - b : x, 3, Math.max(3, W - b - 3));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.strokeStyle = papir;
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeText(t, vx, y);
    g.fillStyle = farve;
    g.fillText(t, vx, y);
  }
  // Skrå, parallelle streger i et rektangel, som en gravstikke laver skygge
  function skraver(x, y, b, h, tæt, a = 0.5, bredde = 1) {
    g.save();
    g.beginPath();
    g.rect(x, y, b, h);
    g.clip();
    g.beginPath();
    for (let t = -h; t < b; t += tæt) { g.moveTo(x + t, y + h); g.lineTo(x + t + h, y); }
    g.globalAlpha *= a;
    g.strokeStyle = blæk;
    g.lineWidth = bredde;
    g.stroke();
    g.restore();
  }
  function publikum(p) {
    if (!p.pub) return;
    const rk = p.pub / 4.1, afst = rk * 3.4;
    g.save();
    for (let ræk = 0; ræk < 3; ræk++) {
      const y = H - p.pub + rk * 1.4 + ræk * rk * 1.35, a = 0.4 + ræk * 0.2;
      for (let x = -afst / 2 + (ræk % 2) * afst / 2, nr = 0; x < W + afst; x += afst, nr++) {
        const px = x + Math.sin(nr * 4.3 + ræk) * rk * 0.35, py = y + Math.cos(nr * 2.9 + ræk * 2) * rk * 0.14;
        g.beginPath();
        g.ellipse(px, py + rk * 0.45, rk * 1.45, rk * 0.62, 0, 0, 2 * Math.PI);
        g.fillStyle = rgb(bland(PAPIR, BLÆK, a));
        g.fill();
        cirkel(px, py, rk * 0.72);
        g.fillStyle = rgb(bland(PAPIR, BLÆK, a + 0.2));
        g.fill();
        g.strokeStyle = rgb(PAPIR, 0.55);
        g.lineWidth = 0.9;
        g.stroke();
      }
    }
    g.restore();
  }
  function kompas(p) {
    const { cx, cy, R } = p;
    cirkel(cx, cy, R);
    g.fillStyle = rgb(bland(PAPIR, NAT, s.lys * 0.88), 0.9);
    g.fill();
    g.strokeStyle = blæk;
    for (const [r, b] of [[R, 2.4], [R * 0.955, 0.9], [R * 0.85, 0.9]]) { cirkel(cx, cy, r); g.lineWidth = b; g.stroke(); }
    for (let v = 0; v < 360; v += 5) {
      const lang = v % 45 === 0, a = v * RAD, r1 = R * 0.85, r2 = R * (lang ? 0.95 : v % 15 ? 0.885 : 0.915);
      linjeTil([cx + Math.sin(a) * r1, cy - Math.cos(a) * r1], [cx + Math.sin(a) * r2, cy - Math.cos(a) * r2]);
      g.lineWidth = lang ? 2 : 0.9;
      g.stroke();
    }
    // Rosen: otte takker, hvor den ene side er skraveret
    g.save();
    g.globalAlpha = 0.42;
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 + 45) * RAD, l = R * (i % 2 ? 0.66 : 0.44), t = (d, r) => [cx + Math.sin(a + d) * r, cy - Math.cos(a + d) * r];
      for (const side of [-1, 1]) {
        linjeTil([cx, cy], t(side * 0.39, R * 0.17), t(0, l));
        g.closePath();
        if (side > 0) { g.fillStyle = blæk; g.fill(); }
        g.lineWidth = 0.9;
        g.stroke();
      }
    }
    g.restore();
    const u = 17 * Math.sin(s.drejet * RAD); // på tværs går ledningen ud her, så skiltene flytter sig
    tekst(skilte.vest, cx - R - 6, cy - u, { align: 'right' });
    tekst(skilte.øst, cx + R + 6, cy + (p.høj ? -u : u), { align: 'left' });
    if (s.under) { g.save(); g.beginPath(); g.rect(0, p.yN + 14, W, 2 * R); g.clip(); skjult(p); g.restore(); }
    tekst(skilte.nord, cx - 12, p.yN + 2, { align: 'right' });
    const venstre = !p.høj || s.drejet > 45 || s.side > 0.2;
    tekst(skilte.syd, cx + (!venstre ? 12 : s.trin === 'under' ? -18 : -12), p.yS - 2 - 0.15 * u, { align: venstre ? 'right' : 'left' }); // (på højkant ligger den løse ende til venstre)
  }
  // Tråden under kompasset: stiplet, som man tegner det, der er skjult
  function skjult({ tx, cy, R }) {
    const d = R * Math.sqrt(Math.max(0, 1 - s.side ** 2));
    if (!d) return;
    linjeTil([tx, cy - d], [tx, cy + d]);
    g.setLineDash([7, 7]);
    g.strokeStyle = rgb(varmeFarve(s.T), 0.75);
    g.lineWidth = 3;
    g.stroke();
    g.setLineDash([]);
  }
  // En nål af messing (skraveret) eller glas (gennemsigtig med blanke streger). Ingen af dem har en rød nordende
  function andenNål(L, b) {
    const form = () => { linjeTil([0, -L], [b, 0], [0, L], [-b, 0]); g.closePath(); };
    g.save();
    form();
    g.fillStyle = s.materiale === 'glas' ? rgb(LYSBLÆK, 0.22) : papir;
    g.fill();
    g.clip();
    if (s.materiale === 'messing') skraver(-b, -L, 2 * b, 2 * L, 5, 0.9, 1.4);
    else { linjeTil([-b * 0.3, -L * 0.6], [-b * 0.3, L * 0.1]); g.strokeStyle = blæk; g.lineWidth = 2; g.stroke(); linjeTil([b * 0.25, L * 0.1], [b * 0.25, L * 0.45]); g.stroke(); }
    g.restore();
  }
  function nål(p) {
    const { cx, cy, R } = p, L = R * 0.8, b = Math.max(5, R * 0.085);
    if (s.trin === 'under' && s.under) { // der, hvor nålen stod, da tråden var over den
      const a = udslag({ strøm: strøm() }) * RAD;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      linjeTil([0, -L], [b, 0], [0, L], [-b, 0]);
      g.closePath();
      g.globalAlpha = 0.6;
      g.strokeStyle = blæk;
      g.lineWidth = 1.2;
      g.setLineDash([4, 4]);
      g.stroke();
      g.restore();
      if (R > 64) tekst(skilte.før, cx + Math.sin(a - 0.24) * R * 0.66, cy - Math.cos(a - 0.24) * R * 0.66);
    }
    g.save();
    g.translate(cx, cy);
    // Skyggen på skiven
    g.save();
    g.translate(2.5, 3.5);
    g.rotate(s.n.v);
    linjeTil([0, -L], [b, 0], [0, L], [-b, 0]);
    g.fillStyle = 'rgba(0, 0, 0, 0.28)';
    g.fill();
    g.restore();
    g.rotate(s.n.v);
    if (!magnetisk()) andenNål(L, b);
    else {
      linjeTil([0, L], [b, 0], [-b, 0]);
      g.closePath();
      g.fillStyle = blæk;
      g.fill();
      linjeTil([0, -L], [b, 0], [-b, 0]);
      g.closePath();
      g.fillStyle = RØD;
      g.fill();
      linjeTil([0, -L], [b, 0], [0, 0]);
      g.closePath();
      g.fillStyle = 'rgba(70, 0, 0, 0.35)';
      g.fill();
    }
    linjeTil([0, -L], [b, 0], [0, L], [-b, 0]);
    g.closePath();
    g.strokeStyle = s.trin === 'naale' ? BLÅ : blæk; // den kan drejes med fingeren
    g.lineWidth = s.trin === 'naale' ? 2.2 : 1.1;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
  }
  // Hvor langt nålen er drejet: en bue fra nord hen til nålen. Tallet er det, nålen ender på, så det står stille
  function vinkel(p) {
    if (jern() || !magnetisk() || finger?.slags === 'nål') return; // med jern imellem kan retningen ikke regnes ud, så der står intet tal
    const { cx, cy, R } = p, v = s.n.v, m = s.lukket && s.trin !== 'kreds' ? udslag(felt0()) : 0, mål = Math.round(Math.abs(m)), vej = Math.sign(m);
    if (s.trin !== 'kreds' && Math.abs(v) > 0.03) {
      g.beginPath();
      g.arc(cx, cy, R * 0.72, Math.min(0, v) - Math.PI / 2, Math.max(0, v) - Math.PI / 2);
      g.strokeStyle = blæk;
      g.lineWidth = 1.6;
      g.setLineDash([3, 3]);
      g.stroke();
      g.setLineDash([]);
      const fri = mål + klem(24 + (80 - R) * 0.6, 24, 44); // i et lille kompas længere fra nålen, så tallet ikke dækker den røde ende
      // Mens tråden flyttes, står tallet der ikke (det ville løbe). Når en ting lander, bliver det kort lidt større
      const stød = rolig ? 0 : Math.max(0, 1 - Math.abs(ur - s.lagtVed - 0.35) / 0.35);
      if (mål >= 12 && trådStille()) tekst(`${mål}°`, cx + vej * Math.sin(fri * RAD) * R * 0.62, cy - Math.cos(fri * RAD) * R * 0.62, { str: Math.round(klem(R * 0.14, 15, 22) * (1 + 0.35 * stød)), fed: true });
    }
    // Trin 1: små streger på hver side af spidsen, mens nålen ryster
    const t = ur - s.lukketVed;
    if (s.trin === 'kreds' && s.lukket && t < 2.4 && !rolig) {
      g.save();
      g.globalAlpha = 1 - t / 2.4;
      g.strokeStyle = RØD;
      g.lineWidth = 2;
      for (const side of [-1, 1]) for (const k of [0, 1]) {
        const a = v + side * (0.13 + 0.07 * k) - Math.PI / 2, r = R * 0.74;
        g.beginPath();
        g.arc(cx, cy, r, a - 0.001, a + 0.001);
        g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        g.lineTo(cx + Math.cos(a) * (r - R * (0.16 - 0.05 * k)), cy + Math.sin(a) * (r - R * (0.16 - 0.05 * k)));
        g.stroke();
      }
      g.restore();
    }
  }
  // En tyk ledning af kobber (blæk med en lys streg i)
  function ledning(...pkt) {
    g.lineCap = g.lineJoin = 'round';
    linjeTil(...pkt);
    g.strokeStyle = blæk;
    g.lineWidth = 5.5;
    g.stroke();
    g.strokeStyle = papir;
    g.lineWidth = 1.4;
    g.stroke();
  }
  const pol = (x, y) => { cirkel(x, y, 6); g.fillStyle = papir; g.fill(); g.strokeStyle = blæk; g.lineWidth = 2; g.stroke(); cirkel(x, y, 2); g.fillStyle = blæk; g.fill(); };
  // Lyset fra tråden, lige stærkt hele vejen langs den og aldrig som en ring. bund: skæret på bordet (under nålen, så den røde ende
  // bliver ved med at være rød), ellers det smalle skær oven på nålen
  function skær(p, bund, styrke = 1) {
    if (s.T < SYNLIG) return;
    const { tx: cx = p.cx, R, yN, yS } = p, f = varmeFarve(s.T), b = klem((s.T - SYNLIG) / (VARMEST - SYNLIG), 0, 1);
    const stød = rolig ? 0 : klem(1 - (ur - s.fuldVed) / 1.2, 0, 1), st = styrke * (0.25 + 0.75 * b) * (1 + 0.45 * stød);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const [bred, a] of bund ? [[R * 1.55, 0.3], [R * 0.7, 0.32]] : [[R * 0.24, 0.42], [R * 0.09, 0.6]]) {
      const l = g.createLinearGradient(cx - bred, 0, cx + bred, 0), op = Math.min(bred, 46);
      for (const [u, k] of [[0, 0], [0.25, 0.1], [0.4, 0.42], [0.5, 1], [0.6, 0.42], [0.75, 0.1], [1, 0]]) l.addColorStop(u, rgb(f, Math.min(1, a * st * k)));
      g.fillStyle = l;
      // Toner ud over og under tråden i små skridt
      const n = 12, trin = op / n;
      for (let i = 0; i < n; i++) { g.globalAlpha = glat(0, 1, (i + 0.5) / n); for (const y of [yN - op + i * trin, yS + op - (i + 1) * trin]) g.fillRect(cx - bred, y, 2 * bred, trin); }
      g.globalAlpha = 1;
      g.fillRect(cx - bred, yN, 2 * bred, yS - yN);
    }
    g.restore();
  }
  // Tegner noget langs tråden, også når den ligger på tværs: papiret drejes om kompassets midte (nordenden går mod øst)
  function langsTråd(p, tegn) {
    if (!s.drejet) { tegn(); return; }
    g.save();
    g.translate(p.cx, p.cy);
    g.rotate(s.drejet * RAD);
    g.translate(-p.cx, -p.cy);
    tegn();
    g.restore();
  }
  function fnug(p) {
    if (s.T < SYNLIG) return;
    const { tx: cx = p.cx, R, yN, yS } = p, f = varmeFarve(s.T);
    // Når alle tyve er fyldt: lysende fnug, der driver ud fra tråden
    const t = (ur - s.fuldVed) / 1.8;
    if (t < 1 && !rolig && s.lukket) {
      for (let i = 0; i < 34; i++) {
        const u = 0.5 + 0.5 * Math.sin(i * 7.7), side = i % 2 ? 1 : -1, ud = 1 - (1 - t) ** 2;
        cirkel(cx + side * (3 + (18 + 0.55 * R * u) * ud), yN + (yS - yN) * ((i + 0.5) / 34) - 26 * t * u, 2.3 * (1 - t));
        g.fillStyle = rgb(f, 0.9 * (1 - t));
        g.fill();
      }
    }
  }
  function tråden(p) {
    const { tx: cx = p.cx, yN, yS } = p;
    g.lineCap = 'round';
    linjeTil([cx, yN], [cx, yS]);
    g.strokeStyle = s.T < SYNLIG ? blæk : rgb(varmeFarve(s.T));
    g.lineWidth = s.T < SYNLIG ? 3.4 : 4.2;
    g.stroke();
    if (s.T < SYNLIG) { g.strokeStyle = papir; g.lineWidth = 0.9; g.stroke(); }
    pol(cx, yN);
    pol(cx, yS);
  }
  function lilleBatteri({ bat: b }) {
    g.fillStyle = papir;
    g.fillRect(b.x, b.y, b.b, b.h);
    skraver(b.x, b.y, b.b, b.h, 5, 0.32);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const y = b.y + (b.h * (i + 0.5)) / n;
      g.fillStyle = papir;
      g.fillRect(b.x + 7, y - b.h * 0.07, b.b - 14, b.h * 0.14);
      g.strokeStyle = blæk;
      g.lineWidth = 1.2;
      g.strokeRect(b.x + 7, y - b.h * 0.07, b.b - 14, b.h * 0.14);
      linjeTil([b.x + 11, y], [b.x + b.b - 11, y]);
      g.stroke();
    }
    g.lineWidth = 2.4;
    g.strokeRect(b.x, b.y, b.b, b.h);
    tekst(skilte.batteri, b.x + b.b / 2, b.y + b.h / 2, { fed: true });
  }
  function kasserne({ bat: b }) {
    g.fillStyle = papir;
    g.fillRect(b.x, b.y, b.b, b.h);
    g.strokeStyle = blæk;
    g.lineWidth = 2;
    g.strokeRect(b.x, b.y, b.b, b.h);
    for (let i = 0; i < KASSER; i++) {
      const k = kasse(i, b), fyldt = s.fyldt[i] !== null, t = fyldt ? ur - s.fyldt[i] : 9, midt = k.y + k.h / 2;
      if (fyldt) {
        // Væsken stiger på 0,25 s, og zinkpladen står som en mørk streg i den
        const u = rolig ? 1 : glat(0, 0.25, t);
        g.fillStyle = blæk;
        g.globalAlpha = 0.86;
        g.fillRect(k.x, k.y + (k.h * (1 - u)) / 2, k.b, k.h * u);
        g.globalAlpha = 1;
        g.strokeStyle = papir;
        g.lineWidth = Math.max(1.6, k.h * 0.14);
        linjeTil([k.x + 6, midt], [k.x + k.b - 6, midt]);
        g.stroke();
      } else {
        g.globalAlpha = 0.6;
        g.strokeStyle = blæk;
        g.lineWidth = 1;
        linjeTil([k.x + 6, midt], [k.x + k.b - 6, midt]);
        g.stroke();
        g.globalAlpha = 1;
      }
      g.strokeStyle = fyldt ? blæk : BLÅ; // de tomme kan man stryge over
      g.lineWidth = fyldt ? 1.4 : 1.8;
      g.strokeRect(k.x, k.y, k.b, k.h);
      if (t < 0.6 && !rolig) { // plasket
        const n = t / 0.6;
        g.fillStyle = `rgba(200, 236, 252, ${1 - n})`;
        for (let d = 0; d < 9; d++) {
          const a = (d / 9) * 2 * Math.PI + i, r = 5 + 22 * (1 - (1 - n) ** 2) * (0.6 + 0.4 * Math.sin(d * 3.1));
          cirkel(k.x + k.b / 2 + Math.cos(a) * r * 1.5, midt + Math.sin(a) * r, 2.6 * (1 - n));
          g.fill();
        }
      }
    }
    tekst(skilte.tæller?.(antal()), b.x + b.b / 2, b.y + b.h + 14, { fed: true });
    if (!s.rørt && !rolig) { // en prik løber ned over kasserne: her skal man stryge
      const t = (ur * 0.42) % 1, ræk = Math.floor(ur * 0.42) % 2, k = kasse(ræk, b);
      cirkel(k.x + k.b / 2, b.y + 8 + (b.h - 16) * t, 7);
      g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`;
      g.fill();
    }
  }
  function gnist(x, y, t) {
    if (t < 0 || t > 0.45 || rolig) return;
    const n = t / 0.45;
    g.strokeStyle = s.lys > 0.5 ? `rgba(255, 244, 210, ${1 - n})` : `rgba(170, 96, 10, ${1 - n})`;
    g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 0.3, r = 8 + 22 * n * (0.6 + 0.4 * Math.sin(i * 5));
      linjeTil([x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r]);
      g.stroke();
    }
  }
  // En ting af glas, træ, metal, vand eller sten, halvt gennemsigtig og tegnet med streger som resten af stikket
  function plade(id, x, y, b, h) {
    const x0 = x - b / 2, y0 = y - h / 2, runde = { vand: h * 0.24, glas: 2 }[id] ?? 3;
    const kant = () => {
      g.beginPath();
      if (id === 'sten') { [[0.1, 0.06], [0.52, 0], [0.9, 0.09], [1, 0.46], [0.93, 0.9], [0.56, 1], [0.12, 0.94], [0, 0.5]].forEach(([u, v], i) => (i ? g.lineTo(x0 + u * b, y0 + v * h) : g.moveTo(x0 + u * b, y0 + v * h))); g.closePath(); } else g.roundRect(x0, y0, b, h, runde);
    };
    g.save();
    kant();
    g.fillStyle = rgb(LYSBLÆK, { glas: 0.1, træ: 0.2, metal: 0.26, vand: 0.12, sten: 0.24, jern: 0.42 }[id]);
    g.fill();
    g.clip();
    g.strokeStyle = blæk;
    g.lineWidth = 1;
    g.globalAlpha = 0.6;
    const streg = (...pkt) => { linjeTil(...pkt.map(([u, v]) => [x0 + u * b, y0 + v * h])); g.stroke(); };
    if (id === 'glas') { streg([0.12, 0.62], [0.42, 0.1]); streg([0.2, 0.7], [0.56, 0.1]); streg([0.62, 0.94], [0.9, 0.46]); }
    if (id === 'træ') {
      for (let i = 1; i < 9; i++) { g.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(x0 + u * b, y0 + h * (i / 9 + 0.03 * Math.sin(u * 7 + i * 1.3))); g.stroke(); }
    }
    if (id === 'metal') { for (let v = 0.04; v < 1; v += Math.max(0.045, 4 / h)) streg([0, v], [1, v]); for (const [u, v] of [[0.08, 0.1], [0.92, 0.1], [0.08, 0.9], [0.92, 0.9]]) { cirkel(x0 + u * b, y0 + v * h, Math.max(1.6, b * 0.022)); g.fillStyle = blæk; g.fill(); } }
    if (id === 'jern') { g.globalAlpha = 0.45; for (let v = -1; v < 1; v += Math.max(0.09, 6 / h)) { streg([0, v], [1, v + 1]); streg([1, v], [0, v + 1]); } g.globalAlpha = 0.6; }
    if (id === 'vand') {
      g.beginPath(); g.roundRect(x0 + b * 0.06, y0 + h * 0.08, b * 0.88, h * 0.84, runde * 0.8); g.stroke();
      for (let i = 1; i < 5; i++) { g.beginPath(); for (let u = 0.16; u <= 0.841; u += 0.02) g.lineTo(x0 + u * b, y0 + h * (0.1 + i * 0.16 + 0.025 * Math.sin(u * 32 + i * 2))); g.stroke(); }
    }
    if (id === 'sten') { g.fillStyle = blæk; for (let i = 0; i < 46; i++) { cirkel(x0 + b * (0.5 + 0.5 * Math.sin(i * 12.9)), y0 + h * (0.5 + 0.5 * Math.sin(i * 78.2 + 1)), 0.7 + b * 0.006 * (1 + Math.sin(i * 5))); g.fill(); } }
    g.restore();
    kant();
    g.strokeStyle = BLÅ; // den kan trækkes
    g.lineWidth = 1.8;
    g.stroke();
  }
  // De ting, der ligger på kompasset (inde: true), eller dem på hylden og den, der er på vej
  function tingene(p, inde) {
    for (const id of inde ? s.på : ting().map((t) => t.id).filter((x) => !s.på.includes(x))) {
      const t = tingPlads(id, p);
      plade(id, t.x, t.y, t.b, t.h);
    }
  }
  function hylden(p) {
    const { bat: b } = p;
    g.fillStyle = papir;
    g.fillRect(b.x, b.y, b.b, b.h);
    ting().forEach((t, i) => {
      const h = hylde(i, p), væk = s.på.includes(t.id) || s.sted[t.id];
      if (væk) { g.globalAlpha = 0.5; g.setLineDash([4, 4]); g.strokeStyle = blæk; g.lineWidth = 1; const q = Math.min(h.b, h.h * 1.35), v = Math.min(h.h, h.b); g.strokeRect(h.x - q / 2, h.y - v / 2, q, v); g.setLineDash([]); }
      tekst(t.navn, h.x, h.y + Math.min(h.h, h.b) / 2 + 13);
      g.globalAlpha = 1;
    });
    if (!s.rørt && !rolig) { // en prik løber fra den første ting ind over nålen
      const t = (ur * 0.5) % 1, h = hylde(0, p);
      cirkel(h.x + (p.cx - h.x) * t, h.y + (p.cy - h.y) * t, 6);
      g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`;
      g.fill();
    }
  }
  // Trin 4: vejen ud forbi kanten og ind under (en stiplet pil), ringen at trække i, og hvor tråden er nu
  function vejen(p) {
    const { cx, tx, R, yS } = p, ud = cx + R * KANT + 14, y2 = yS + (p.nede ?? 56) * 0.46, fremme = s.under && !s.side && !finger;
    if (!fremme && !s.lab) {
      const vej = [...(s.under ? [] : [[cx + 18, yS], [ud - 10, yS]]), [ud, yS + 5], [ud + 2, yS + 13], [ud, y2 - 5], [ud - 10, y2], [cx + 20, y2]];
      linjeTil(...vej);
      g.strokeStyle = BLÅ;
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.stroke();
      g.setLineDash([]);
      linjeTil([cx + 28, y2 - 6], [cx + 18, y2], [cx + 28, y2 + 6]);
      g.stroke();
      if (!s.rørt && !rolig) { const t = (ur * 0.4) % 1, [x, y] = langs(vej, t); cirkel(x, y, 5); g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`; g.fill(); }
    }
    cirkel(tx, yS, 11 * (rolig || s.rørt ? 1 : 1 + 0.09 * Math.sin(ur * 4)));
    g.fillStyle = BLÅ;
    g.fill();
    g.strokeStyle = BLÅ_KANT;
    g.lineWidth = 2.4;
    g.stroke();
    tekst(s.under ? skilte.under : skilte.over, Math.min(tx, cx) - 18, yS + (p.nede ?? 56) * 0.36, { align: 'right' });
  }
  function løsEnde(p) {
    const { start } = p;
    if (p.ned && (s.side || s.drejet)) ledning(...p.ned);
    if (!kanLøsnes()) { ledning(start, p.plus); pol(...start); pol(...p.plus); return; }
    const e = s.lukket ? p.plus : s.ende ?? p.hvile;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(...start);
    g.bezierCurveTo(start[0] + (e[0] - start[0]) * 0.4, Math.max(start[1], e[1]) + 8, start[0] + (e[0] - start[0]) * 0.75, Math.max(start[1], e[1]) + 4, ...e);
    g.strokeStyle = blæk;
    g.lineWidth = 5.5;
    g.stroke();
    g.strokeStyle = papir;
    g.lineWidth = 1.4;
    g.stroke();
    pol(...start);
    pol(...p.plus);
    const puls = rolig || s.rørt ? 1 : 1 + 0.09 * Math.sin(ur * 4);
    const ring = (x, y, r, fyld) => {
      cirkel(x, y, r);
      if (fyld) { g.fillStyle = BLÅ; g.fill(); }
      g.strokeStyle = BLÅ_KANT;
      g.lineWidth = fyld ? 2.4 : 5.4;
      g.stroke();
      if (!fyld) { g.strokeStyle = BLÅ; g.lineWidth = 3.2; g.stroke(); }
    };
    if (s.lukket) { ring(...p.plus, 13, false); return; }
    if (!s.rørt && !rolig) { // en prik løber fra den løse ende hen til ringen
      const t = (ur * 0.6) % 1;
      cirkel(e[0] + (p.plus[0] - e[0]) * t, e[1] + (p.plus[1] - e[1]) * t, 4.5);
      g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`;
      g.fill();
    }
    ring(...p.plus, 18 * puls, false);
    ring(...e, 11, true);
    if (!finger && !s.auto && !s.lab) tekst(skilte.løs, e[0], e[1] + (e[1] + 26 < H - p.pub ? 24 : -24));
  }
  // Lyset, der løber fra en ny kasse (eller hele vejen rundt) hen gennem tråden
  function pulser(p) {
    if (rolig) return;
    for (const x of s.pulser) {
      const t = (ur - x.ved) / (x.fra < 0 ? 0.9 : 0.5);
      if (t > 1.15) continue;
      const k = x.fra >= 0 ? kasse(x.fra, p.bat) : null;
      const vej = [...(k ? [[k.x + k.b / 2, k.y + k.h / 2]] : []), ...(p.op ?? [[p.cx, -8]]), ...(p.ned ?? [p.start ?? [p.cx, H + 8]]), ...(k || !p.plus ? [] : [p.plus])];
      for (let i = 0; i < 7; i++) {
        const u = t - i * 0.022;
        if (u < 0 || u > 1) continue;
        const [px, py] = langs(vej, u);
        cirkel(px, py, 5.2 - i * 0.6);
        g.fillStyle = s.lys > 0.5 ? `rgba(255, 238, 190, ${0.95 - i * 0.13})` : `rgba(27, 22, 18, ${0.9 - i * 0.12})`;
        g.fill();
      }
    }
  }

  function billede(nu) {
    ramme1 = 0;
    if (!aktiv) return;
    const dt = sidst ? Math.min(0.1, (nu - sidst) / 1000) : 0;
    sidst = nu;
    ur += dt;
    const mere = glid(dt), p = geo();
    blæk = rgb(bland(BLÆK, LYSBLÆK, s.lys));
    papir = rgb(bland(PAPIR, NAT, s.lys));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (s.lys > 0.003) { // lyset er dæmpet
      g.beginPath();
      g.roundRect(0, 0, W, H, 10);
      g.fillStyle = rgb(NAT, s.lys);
      g.fill();
    }
    publikum(p);
    const frit = s.trin === 'imellem' || s.trin === 'under' || s.trin === 'naale', x = p.tx ?? p.cx; // batteriet er uden for billedet
    if (frit) { ledning([x, -8], [x, p.yN]); ledning([x, p.yS], [x, p.høj ? p.bat.y : H + 8]); }
    if (s.under) langsTråd(p, () => { skær(p, true); skær(p, false); tråden(p); });
    kompas(p);
    langsTråd(p, () => skær(p, true, s.under ? 0.3 : 1));
    nål(p);
    if (s.trin === 'imellem') tingene(p, true);
    vinkel(p);
    g.save();
    if (s.ind < 1) { g.globalAlpha = s.ind; g.translate((1 - s.ind) * 40, 0); }
    if (s.trin === 'imellem') hylden(p);
    else if (!frit) (p.kreds ? lilleBatteri : kasserne)(p);
    g.restore();
    if (!frit) {
      ledning(...p.op);
      løsEnde(p);
      pol(...p.minus);
    }
    if (!s.under) langsTråd(p, () => { skær(p, false); fnug(p); tråden(p); });
    pulser(p);
    if (s.trin === 'imellem') {
      tingene(p, false);
      if (s.på.length) tekst(s.på.map((id) => ting().find((t) => t.id === id).navn).join(' + '), p.cx, p.cy + p.R * 0.7, { fed: true });
    }
    if (s.trin === 'under') vejen(p);
    if (s.trin === 'naale') tekst(NÅLE.find((n) => n.id === s.materiale).navn, p.cx, p.cy + p.R * 0.7, { fed: true });
    if (frit) {
      tekst(skilte.minus, x + 12, p.yN + 2, { align: 'left' });
      if (s.trin === 'under') { if (p.nede > 40) tekst(skilte.plus, x + 18, Math.min(H - 10, p.yS + 44), { align: 'left' }); }
      else tekst(skilte.plus, x + (p.høj ? -12 : 12), p.yS - 2, { align: p.høj ? 'right' : 'left' });
      if (mere) ramme1 = requestAnimationFrame(billede);
      else sidst = 0;
      return;
    }
    if (s.lukket) gnist(...p.plus, ur - s.lukketVed);
    else if (s.åbnetVed > 0) gnist(...p.plus, ur - s.åbnetVed);
    if (p.kreds) {
      tekst(skilte.minus, p.minus[0] - 12, p.minus[1] - 6, { align: 'right' });
      tekst(skilte.plus, p.plus[0], p.plus[1] + 30);
    } else if (p.høj) {
      tekst(skilte.minus, p.minus[0] - 11, p.minus[1] - 14, { align: 'right' });
      tekst(skilte.plus, p.plus[0] + 26, p.plus[1] - 11, { align: 'left' });
    } else {
      tekst(skilte.minus, p.minus[0] - 14, p.minus[1] + 16, { align: 'right' });
      tekst(skilte.plus, p.plus[0] - (kanLøsnes() ? 26 : 14), p.plus[1] - 16, { align: 'right' });
    }
    if (mere) ramme1 = requestAnimationFrame(billede);
    else sidst = 0;
  }

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  // Alle kasser på vejen fra det sidste punkt til det nye bliver fyldt, også når fingeren går hurtigt
  function stryg(x0, y0, x1, y1, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5));
    for (let i = 0; i <= n; i++) {
      const k = kasseVed(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, b);
      if (k >= 0 && fyld(k)) finger.fyldte = true;
    }
  }
  const ned = (h) => {
    if (!h.isPrimary || s.auto) return;
    const [x, y] = lokal(h), p = geo();
    const e = s.lukket ? p.plus : s.ende ?? p.hvile;
    if (s.trin === 'imellem') {
      // Den øverste ting på kompasset, ellers den på hylden
      const inde = (id) => { const t = tingPlads(id, p); return Math.abs(x - t.x) < t.b / 2 && Math.abs(y - t.y) < t.h / 2; };
      const nr = ting().findIndex((t, i) => { const h = hylde(i, p); return Math.abs(x - h.x) < h.b / 2 + 5 && Math.abs(y - h.y - 9) < h.h / 2 + 14; });
      const id = [...s.på].reverse().find(inde) ?? (nr >= 0 && !s.på.includes(ting()[nr].id) ? ting()[nr].id : null);
      if (!id) return;
      const t = tingPlads(id, p);
      finger = { id: h.pointerId, slags: 'ting', ting: id, var: s.på.includes(id), dx: t.x - x, dy: t.y - y, x, y, flyttet: false };
      s.sted[id] = [t.x, t.y];
    } else if (s.trin === 'naale') {
      if (Math.hypot(x - p.cx, y - p.cy) > p.R) return;
      finger = { id: h.pointerId, slags: 'nål', dv: s.n.v - Math.atan2(x - p.cx, p.cy - y) };
    } else if (s.trin === 'under') {
      if (Math.abs(x - p.tx) > FANG || y < p.yN - 20) return;
      finger = { id: h.pointerId, slags: 'tråd', dx: p.tx - x };
    } else if (kanLøsnes() && Math.hypot(x - e[0], y - e[1]) < FANG && !(s.trin === 'kasser' && kasseVed(x, y, p.bat) >= 0)) {
      finger = { id: h.pointerId, slags: 'ende', dx: e[0] - x, dy: e[1] - y };
      if (!s.lukket) s.ende = [...e];
    } else if (s.trin === 'kasser' && x > p.bat.x - 24 && y > p.bat.y - (p.høj ? 8 : 24) && y < p.bat.y + p.bat.h + 24) {
      finger = { id: h.pointerId, slags: 'stryg', x, y, x0: x, y0: y, kasse: kasseVed(x, y, p.bat), fyldte: false };
      stryg(x, y, x, y, p.bat);
    } else return;
    rørt();
    lærred.setPointerCapture?.(h.pointerId);
    tegnIgen();
  };
  const flyt = (h) => {
    if (!finger || h.pointerId !== finger.id) return;
    const [x, y] = lokal(h), p = geo();
    if (finger.slags === 'stryg') {
      stryg(finger.x, finger.y, x, y, p.bat);
      Object.assign(finger, { x, y });
    } else if (finger.slags === 'ting') {
      if (Math.hypot(x - finger.x, y - finger.y) > 8) finger.flyttet = true;
      s.sted[finger.ting] = [x + finger.dx, y + finger.dy];
    }
    else if (finger.slags === 'nål') s.n = { v: omgang(Math.atan2(x - p.cx, p.cy - y) + finger.dv), fart: 0 };
    else if (finger.slags === 'tråd') {
      const mest = (W / 2 - 12) / p.R;
      flytTråd(klem((x + finger.dx - p.cx) / p.R, -mest, mest));
    } else {
      const e = [klem(x + finger.dx, 8, W - 8), klem(y + finger.dy, 8, H - 8)], d = Math.hypot(e[0] - p.plus[0], e[1] - p.plus[1]);
      if (s.lukket && d > AF) åbn();
      if (!s.lukket) { if (d < PÅ) luk(); else s.ende = e; }
    }
    tegnIgen();
  };
  const op = (h) => {
    if (!finger || h.pointerId !== finger.id) return;
    const f = finger;
    finger = null;
    if (f.slags === 'stryg') {
      if (s.lab && !f.fyldte && f.kasse >= 0 && Math.hypot(f.x - f.x0, f.y - f.y0) < 8) tøm(f.kasse);
      if (antal() < KASSER) vink('kasser');
    } else if (f.slags === 'ting') {
      // Et tryk uden at trække flytter også tingen (ind eller ud)
      const p = geo(), [x, y] = s.sted[f.ting];
      if (!f.flyttet ? !f.var : Math.hypot(x - p.cx, y - p.cy) < p.R * 1.1) læg(f.ting);
      else {
        if (f.var) tagVæk(f.ting);
        vink('ting');
      }
    } else if (f.slags === 'nål') {
      s.valgt = true;
      efter();
    } else if (f.slags === 'tråd') {
      if (!s.under) vink('under');
    } else if (!s.lukket) {
      const p = geo();
      if (s.ende && Math.hypot(s.ende[0] - p.plus[0], s.ende[1] - p.plus[1]) < 60) luk(); // tæt på tæller (stilguiden B5)
      else vink('ende');
    }
    tegnIgen();
  };
  const afbryd = (h) => { if (h.pointerId === finger?.id) finger = null; tegnIgen(); };
  lærred.addEventListener('pointerdown', ned);
  lærred.addEventListener('pointermove', flyt);
  lærred.addEventListener('pointerup', op);
  lærred.addEventListener('pointercancel', afbryd);

  // ---------- Trinene ----------
  function sætTrin(trin, { lab = false, lukket = false, fuld = false } = {}) {
    rydTimere();
    const fra = W ? geo() : null;
    finger = null;
    linje = kontakt = fyldKnap = null;
    felt.dataset.oeTrin = lab ? 'lab' : trin;
    under.replaceChildren();
    const ny = trin !== s.trin;
    Object.assign(s, { trin, lab, lukket, harLukket: lukket, lukketVed: -9, åbnetVed: -9, rørt: false, ende: null, fyldt: Array(KASSER).fill(fuld ? -9 : null), fuldVed: -9, pulser: [], auto: null,
      på: [], prøvet: new Set(), lagtVed: -9, sted: {}, side: 0, under: false, klar: true, underVed: -9, højde: 1, fra, plads: 'over', drejet: 0, sving: null, materiale: 'magnet', valgt: false });
    if (rolig || fuld) stilStraks(); // trin 3 og 4 begynder der, hvor trin 2 slutter, også når man vælger dem alene
    if (ny && !rolig) s.ind = 0;
    tegnIgen();
  }
  const sætKapitel = (t) => { if (kapitel) kapitel.textContent = t ?? titel; };

  function forløbDel(data) {
    fl = data;
    const trin = {
      kreds: {
        start: () => sætTrin('kreds'),
        færdig: () => s.harLukket && (nåleRo() || ur - s.lukketVed > 2.2),
        mærke: 'Hele vejen rundt',
        visMig: () => { s.rørt = true; lukSelv(); },
      },
      kasser: {
        start: () => sætTrin('kasser', { lukket: true }),
        færdig: () => antal() === KASSER && (nåleRo() || ur - s.fuldVed > 2.6),
        mærke: '45° mod vest',
        visMig: () => { s.rørt = true; fyldResten(); },
      },
      imellem: {
        start: () => sætTrin('imellem', { lukket: true, fuld: true }),
        færdig: () => (s.prøvet.size >= 3 || s.på.length >= 2) && (rolig || ur - s.lagtVed > 1) && !s.auto,
        mærke: 'Stadig 45°',
        visMig: () => { s.rørt = true; lægSelv(); },
      },
      under: {
        start: () => sætTrin('under', { lukket: true, fuld: true }),
        færdig: () => s.under && !s.side && !finger && (nåleRo() || ur - s.underVed > 3.2),
        mærke: '45° mod øst',
        visMig: () => { s.rørt = true; underSelv(); },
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

  // Laboratoriet: tre kapitler som valg (stilguiden B7). Et tryk på det valgte starter det forfra
  function fri(kap = 'traad') {
    sætKapitel(titel);
    if (kap === 'traad') sætTrin('kasser', { lab: true, lukket: true });
    else sætTrin(kap, { lab: true, lukket: true, fuld: true });
    const k = tekster.knapper ?? {}, svar = tekster.svar ?? {};
    const boks = (klasse, navn) => {
      const d = document.createElement('div');
      d.className = klasse;
      if (navn) { d.setAttribute('role', 'group'); d.setAttribute('aria-label', navn); }
      return d;
    };
    const knap = (i, t, f) => {
      const b = document.createElement('button');
      b.className = 'hs-kapitel';
      b.textContent = t;
      b.addEventListener('click', f);
      i.append(b);
      return b;
    };
    // Et valg, hvor netop én er valgt (trådens plads og nålen)
    const vælg = (i, { valg = [] } = {}, nu, f) => {
      const alle = valg.map((v) => { const b = knap(i, v.tekst, () => { alle.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); f(v.id); }); b.setAttribute('aria-pressed', String(v.id === nu)); return b; });
    };
    const kontaktKnap = (i, t, f, til) => { kontaktTil = til; kontakt = lavKontakt(knap(i, t, () => { s.rørt = true; f(); })); kontakt.knap.classList.add('nw-tyngde'); kontakt.sæt(til()); };
    const strømKontakt = (i, t) => kontaktKnap(i, t, () => { if (s.lukket) åbn(); else luk(); }, () => s.lukket);
    const kapitler = boks('hs-kapitler', tekster.vælg), r = boks('ts-knapper');
    for (const x of tekster.kapitler ?? []) knap(kapitler, x.tekst, () => fri(x.id)).setAttribute('aria-pressed', String(x.id === kap));
    let valg = null, linjer = [];
    if (kap === 'traad') {
      valg = boks('ts-knapper oe-valg', tekster.pladser?.navn);
      vælg(valg, tekster.pladser, 'over', sætPlads);
      fyldKnap = knap(r, k.fyld, () => {
        s.rørt = true;
        if (antal() < KASSER) { fyldResten(); return; }
        rydTimere(); s.auto = null; s.fyldt.fill(null); lyd.fjern(); efter();
      });
      fyldKnap.style.minWidth = '6em'; // samme bredde med begge tekster
      strømKontakt(r, k.kreds);
      linjer = [svar.åben, ...Object.keys(PLADSER).map((id) => svar.kasser?.(KASSER, id))];
    } else if (kap === 'imellem') {
      kontaktKnap(r, k.jern, () => { if (jern()) tagVæk('jern'); else læg('jern'); }, jern);
      knap(r, k.ryd, () => { if (s.på.length) { s.på = []; lyd.fjern(); efter(); } });
      linjer = [svar.ting, svar.jern];
    } else {
      valg = boks('ts-knapper oe-valg', tekster.nåle?.navn);
      vælg(valg, tekster.nåle, 'magnet', sætNål);
      strømKontakt(r, k.strøm);
      linjer = NÅLE.flatMap((x) => [true, false].map((til) => svar.nåle?.[x.id](til)));
    }
    linje = document.createElement('p');
    linje.className = 'hs-linje';
    linje.setAttribute('aria-live', 'polite');
    const igen = document.createElement('button');
    igen.className = 'knap hs-igen';
    igen.textContent = `${tekster.igen ?? 'Fortæl det igen'} ›`;
    igen.addEventListener('click', () => påIgen?.());
    const rækker = boks('oe-raekker'); // ved siden af hinanden, når der er plads
    rækker.append(...(valg ? [valg] : []), r);
    under.append(kapitler, rækker, linje, igen);
    // Pladsen er den længste af linjerne, så tegningen ikke skifter højde
    let højst = 0;
    for (const t of [kapitelLinje(kap), ...linjer]) { linje.textContent = t ?? ''; højst = Math.max(højst, linje.offsetHeight); }
    linje.style.minHeight = `${højst}px`;
    linje.textContent = labLinje();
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
      delete felt.dataset.oeTrin;
    },
    test: {
      tilstand: () => {
        const p = geo();
        return {
          trin: s.trin, lab: s.lab, lukket: s.lukket, antal: antal(), grader: s.n.v / RAD, mål: ender() / RAD, plads: s.plads, drejet: s.drejet, materiale: s.materiale, stille: trådStille(), T: s.T, lys: s.lys, iRo: nåleRo(), kører: Boolean(ramme1), auto: Boolean(s.auto),
          ende: s.lukket ? p.plus : s.ende ?? p.hvile, plus: p.plus, R: p.R, kasser: p.bat ? Array.from({ length: KASSER }, (_, i) => { const k = kasse(i, p.bat); return [k.x + k.b / 2, k.y + k.h / 2, k.b, k.h]; }) : [],
          kompas: [p.cx, p.cy], på: [...s.på], under: s.under, side: s.side, greb: s.trin === 'under' ? [p.tx, p.yS] : null, // (Ø3)
          ting: s.trin === 'imellem' ? ting().map(({ id }, i) => { const t = tingPlads(id, p), h = hylde(i, p); return { id, x: t.x, y: t.y, b: t.b, h: t.h, felt: [h.b + 10, h.h + 28] }; }) : [],
        };
      },
      lærred: () => { const r = lærred.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      // Tiden går med det samme (sekunder), i små skridt
      spol: (sek = 5) => { for (let t = 0; t < sek; t += 0.02) { ur += 0.02; glid(0.02); } tegnIgen(); },
      lab: (kap) => fri(kap),
    },
  };
}
