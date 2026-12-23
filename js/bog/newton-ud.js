// "Ud til Månen" i Newtons bog (turens trin 3 og et kapitel i laboratoriet, docs/drejebog-newton.md afsnit 5, N3): Stenen
// flyver i en cirkel om Jorden, og ringen (banen) trækkes ud ved den lyseblå ring. Billedet zoomer ud imens: Jorden skrumper
// fra en kugle til en prik (56 gange), og stenen går langsommere og langsommere. Ude ved Månen glider den selv på plads i den.
//
// lavUd({ felt, g, rolig, tekster, mål, klods, tegnIgen, rørt, vink, sig }) bruges af js/bog/newton.js, når s.trin er 'ud':
//   start(fra, lab)  begynder ved bjerget og glider fra billedet fra ({ x, y, R }) til sit eget
//   glid(dt)         flytter alt (sand, så længe noget bevæger sig), tegn() tegner, vis() er billedet { x, y, R } nu
//   ned, flyt, op, afbryd   fingeren,  visMig() trækker selv,  tyngde(til)  kontakten i laboratoriet
//
// Ringens plads på skærmen er lige så langt fra start til slut, som u går fra 0 til 1 (udTil i js/data/opdagelser/newton.js),
// så hver fordobling af afstanden er det samme stykke for fingeren. Zoomet følger af det: Jordens radius er ringens i px delt
// med afstanden. Ringen følger fingeren, men højst TEMPO, så turen ud tager mindst 1½ sekund.
//
// Det, tegningen snyder med: Månen står i den rigtige afstand, men er i den rigtige størrelse kun en prik på 1-2 px, så den ses
// i et forstørrelsesglas (det siger skiltet). En omgang tager 4 sekunder ved bjerget og 60 ved Månen (det er ikke 417 gange så
// længe, men langsommere hele vejen). Månen venter, til stenen er nået derud første gang.

import { lyd } from '../lyd.js';
import { lavRytme, sætLevende } from '../data/levende-tal.js';
import { MÅNE_AFSTAND, TOP_R, cirkelTid, fartTal, omløbDele, udFra, udTil } from '../data/opdagelser/newton.js';

const OMGANG = 4; // sekunder, en omgang ved bjerget
const NEWTONS = [1.55, 2.1]; // de to yderste ringe på stikket fra 1728 (målt på billedet, jordradier)
const SPOR = [4, 8, 16, 32]; // ringe, stenen efterlader, hver gang afstanden er fordoblet
const TEMPO = 0.62; // så meget kan u højst flytte sig på et sekund
const NÆR = 0.93; // herfra (ca. 45 jordradier) glider stenen selv ind i Månen
const VIS_TID = 4.6; // sekunder, når den trækkes af sig selv
const FANG = 36, RING = 17;
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a + (b - a) * t;
const TAU = 2 * Math.PI;
// Vinklen, stenen flytter sig på et sekund på skærmen
const tempo = (r) => TAU / (OMGANG * (cirkelTid(r) / cirkelTid(TOP_R)) ** 0.45);

// Små trykte stjerner, som i et gammelt stjernekort: [x, y, størrelse] fra midten (-1 til 1), altid de samme
const STJERNER = (() => {
  let n = 1728;
  const t = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 64 }, () => [t() * 2 - 1, t() * 2 - 1, 0.6 + 0.8 * t() ** 2]);
})();

// Månen: en kugle af streger med de mørke have, tegnet én gang til sit eget lærred (midten er 1,05 r). Bruges i
// forstørrelsesglasset og i "To ure" (js/bog/newton-ure.js)
const HAVE = [[-0.3, -0.34, 0.34, 0.3], [0.2, -0.3, 0.26, 0.22], [0.42, 0.02, 0.24, 0.3], [-0.46, 0.12, 0.26, 0.36], [0.62, -0.32, 0.12, 0.14]];
const hav = (x, y) => HAVE.reduce((m, [hx, hy, b, h]) => Math.max(m, 1 - Math.hypot((x - hx) / b, (y - hy) / h)), 0);
export function lavMåne(r, dpr, { streger, F }) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(2.1 * r * dpr);
  const m = c.getContext('2d');
  m.setTransform(dpr, 0, 0, dpr, 1.05 * r * dpr, 1.05 * r * dpr);
  m.beginPath();
  m.arc(0, 0, r, 0, TAU);
  m.fillStyle = F.PAPIR;
  m.fill();
  m.fillStyle = F.BLÆK;
  const skygge = (x, y) => glat(0.35, 1.15, Math.hypot(x + 0.35, y + 0.4) * 0.72);
  streger(m, r, 0, 2, (x, y) => 0.1 + 0.55 * skygge(x, y), 0);
  streger(m, r, 0.9, 1.9, (x, y) => 0.75 * glat(0, 0.4, hav(x, y)) + 0.3 * glat(0.55, 1, skygge(x, y)), 0);
  m.beginPath();
  m.arc(0, 0, r, 0, TAU);
  m.strokeStyle = F.BLÆK;
  m.lineWidth = 1.1;
  m.stroke();
  return { c, r, dpr };
}

export function lavUd({ felt, g, rolig, tekster, mål, klods, tegnIgen, rørt, vink, sig }) {
  const { lavStik, streger, tekst, sten, skær, pk, F } = klods;
  const a = {
    u: 0, mål: 0, // hvor langt ringen er trukket (0-1), og hvor den er på vej hen
    auto: null, ind: null, // { fra, t, varighed }: trækkes af sig selv, og stenen glider ind i Månen
    v: 0, måne: Math.PI / 2, ruller: false, // stenens og Månens vinkel (med uret fra toppen), og går Månen rundt
    sammen: false, nået: false, glimt: -9, rørt: false, lab: false,
    tyngde: true, fri: null, // { x, y, vx, vy, x0, y0, måne }: farer lige ud uden tyngde (jordradier)
    fra: null, // billedet, der glides fra
    trin: -1, passer: {}, // enheden for en omgang, og hvornår stenen passerede hvert spor
  };
  let finger = null; // { id, x, y, nx, ny, u, px }
  let stikker = null; // Jorden i tre størrelser, så stregerne er skarpe hele vejen: { nøgle, R: [], billeder: [] }
  let måne = null;
  const rytme = lavRytme();

  const tal = document.createElement('div');
  tal.className = 'nw-tal';
  tal.innerHTML = '<p class="lt-hoejre"></p><p class="lt-hoejre"></p>';
  tal.hidden = true;
  felt.querySelector('.hs-lærred').append(tal);

  // ---------- Billedet ----------
  function geo(u = a.u) {
    const { W, H } = mål();
    const lup = klem(Math.min(W, H) * 0.085, 22, 34);
    // På en smal skærm står tallene i en række øverst, ellers i hjørnet ved siden af ringene
    const smal = W < 400, øverst = smal ? 22 : 0, h = (H - øverst) / 2;
    const q1 = Math.max(40, Math.min(h - lup - 4, W / 2 - lup - 6)), q0 = Math.min(q1 * 0.5, (h - (smal ? 6 : 48)) * TOP_R / NEWTONS[1]);
    const flyt = Math.max(0, klem(W * 0.42, 140, 380) - (q1 - q0));
    const x1 = Math.min(W / 2 + flyt * 0.4, W - q1 - lup - 5), x0 = Math.max(q0 * NEWTONS[1] / TOP_R + 4, x1 - flyt);
    const r = udTil(u), q = bland(q0, q1, u);
    return { r, q, x: bland(x0, x1, u), y: øverst + h, R: q / r, R0: q0 / TOP_R, lup, start: x0 + q0, slut: x1 + q1 };
  }
  function vis() {
    const m = geo();
    if (!a.fra) return m;
    const t = glat(0, 1, (mål().ur - a.fra.ur) / 0.9);
    if (t >= 1) { a.fra = null; return m; }
    const R = a.fra.R * (m.R / a.fra.R) ** t;
    return { ...m, x: bland(a.fra.x, m.x, t), y: bland(a.fra.y, m.y, t), R, q: R * m.r };
  }
  const på = (b, v, r) => [b.x + Math.sin(v) * r * b.R, b.y - Math.cos(v) * r * b.R];
  const greb = (b) => [b.x + b.q, b.y];

  function start(fra, lab) {
    finger = null;
    Object.assign(a, { u: 0, mål: 0, auto: null, ind: null, v: 0, måne: Math.PI / 2, ruller: false, sammen: false, nået: false, glimt: -9, rørt: false, lab, tyngde: true, fri: null, trin: -1, passer: {} });
    a.fra = fra && !rolig ? { ...fra, ur: mål().ur } : null;
    tal.hidden = false;
    rytme.nulstil();
    skrivTal();
  }
  function slut() {
    finger = null;
    tal.hidden = true;
  }
  function skrivTal() {
    const r = udTil(a.u), d = omløbDele(cirkelTid(r), a.trin), [fart, om] = tal.children;
    a.trin = d.trin;
    sætLevende(fart, 'Fart', fartTal(r), 'km i sekundet');
    sætLevende(om, 'En omgang', d.tal, d.enhed);
    om.classList.toggle('guld', a.sammen);
    tal.classList.toggle('raekke', mål().W < 400);
  }

  // ---------- Bevægelsen ----------
  function ankomst() {
    a.ind = null;
    a.auto = null;
    a.u = a.mål = 1;
    a.v = a.måne;
    a.sammen = a.nået = a.ruller = true;
    a.glimt = mål().ur;
    rytme.nulstil();
    skrivTal();
    lyd.opdaget();
    if (a.lab) sig(tekster().nået);
  }
  function gliderInd() {
    finger = null;
    a.auto = null;
    if (rolig) { ankomst(); return; }
    let vej = (a.måne - a.v) % TAU;
    if (vej < 0) vej += TAU;
    if (vej < 0.7) vej += TAU;
    a.ind = { u: a.u, v: a.v, vej, t: 0, varighed: 0.75 + vej * 0.13 };
    lyd.sus(0.9);
  }
  function glid(dt) {
    const { ur } = mål();
    const før = udTil(a.u);
    if (a.auto) {
      a.auto.t += dt;
      const t = klem(a.auto.t / a.auto.varighed, 0, 1);
      a.u = a.mål = bland(a.auto.fra, 1, t * t * t * (t * (6 * t - 15) + 10));
      if (t >= 1) a.auto = null;
    } else if (!a.ind) {
      const d = a.mål - a.u;
      a.u += rolig ? d : klem(d * (1 - Math.exp(-dt * 11)), -TEMPO * dt, TEMPO * dt);
      if (Math.abs(a.mål - a.u) < 1e-4) a.u = a.mål;
    }
    const r = udTil(a.u);
    for (const s of SPOR) if (før < s && r >= s) { a.passer[s] = ur; if (!rolig) lyd.klik(); }
    if (a.sammen && a.mål < 0.9) { // ringen trækkes ind igen, og stenen slipper Månen
      a.sammen = false;
      a.v = a.måne;
      if (a.lab) sig(tekster().linje);
    }
    if (!a.sammen && !a.ind && a.tyngde && a.u > NÆR && a.mål > NÆR) gliderInd();
    if (a.ind) {
      const i = a.ind;
      i.t += dt;
      const t = glat(0, 1, i.t / i.varighed);
      a.u = a.mål = bland(i.u, 1, t);
      a.v = i.v + i.vej * t;
      if (i.t >= i.varighed) ankomst();
    }
    if (!rolig) {
      if (!a.sammen && !a.ind && a.tyngde) a.v = (a.v + tempo(r) * dt) % TAU;
      if (a.ruller && !a.fri?.måne) a.måne = (a.måne + tempo(MÅNE_AFSTAND) * dt) % TAU;
      if (a.sammen) a.v = a.måne;
      if (a.fri) { a.fri.x += a.fri.vx * dt; a.fri.y += a.fri.vy * dt; }
    }
    if (rolig || rytme(dt)) skrivTal();
    return !rolig || a.fra != null;
  }
  function visMig() {
    if (a.auto || a.ind || a.sammen) return;
    a.rørt = true;
    if (!a.tyngde) tyngde(true);
    finger = null;
    if (rolig) ankomst();
    else a.auto = { fra: a.u, t: 0, varighed: 0.8 + VIS_TID * (1 - a.u) };
    tegnIgen();
  }
  // Kontakten i laboratoriet: Uden tyngde farer stenen (eller Månen, når den er nået derud) lige ud ad tangenten med den fart,
  // den har på skærmen, dog mindst 60 px i sekundet. Med tyngde igen er der en ny sten i ringen
  function tyngde(til) {
    a.tyngde = til;
    a.auto = null;
    if (a.ind) ankomst();
    if (til) {
      if (a.fri) { a.fri = null; if (!a.sammen) a.v = 0; }
      sig(a.sammen ? tekster().nået : tekster().linje);
    } else {
      const b = vis(), r = a.sammen ? MÅNE_AFSTAND : b.r, v = a.sammen ? a.måne : a.v;
      const fart = Math.max(tempo(r) * r, 60 / b.R), x = Math.sin(v) * r, y = -Math.cos(v) * r;
      a.fri = { x, y, x0: x, y0: y, vx: Math.cos(v) * fart, vy: Math.sin(v) * fart, måne: a.sammen };
      if (rolig) { a.fri.x += Math.cos(v) * r * 0.8; a.fri.y += Math.sin(v) * r * 0.8; }
      lyd.spring(true);
      sig(a.sammen ? tekster().uden.måne : tekster().uden.sten);
    }
    tegnIgen();
  }

  // ---------- Fingeren ----------
  // Fingeren tager fat i den lyseblå ring eller et andet sted på banen, og det tæller, hvor langt den trækkes udad
  function ned(h, x, y) {
    if (a.ind) return false;
    const b = vis(), [gx, gy] = greb(b), d = Math.hypot(x - b.x, y - b.y);
    if (Math.hypot(x - gx, y - gy) > FANG && Math.abs(d - b.q) > 20) return false;
    a.auto = null;
    a.rørt = true;
    a.mål = a.u;
    const nær = Math.hypot(x - gx, y - gy) <= FANG;
    finger = { id: h.pointerId, x, y, nx: nær ? 1 : (x - b.x) / d, ny: nær ? 0 : (y - b.y) / d, u: a.u, px: b.slut - b.start, nu: [x, y] };
    return true;
  }
  function flyt(x, y) {
    if (!finger) return;
    finger.nu = [x, y];
    a.mål = klem(finger.u + ((x - finger.x) * finger.nx + (y - finger.y) * finger.ny) / finger.px, 0, 1);
  }
  function op() {
    if (!finger) return;
    finger = null;
    if (a.mål <= NÆR && !a.nået) vink('ud');
  }

  // ---------- Tegningen ----------
  function cirkel(x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); }
  function jord(b) {
    const { dpr, skrift } = mål();
    const nøgle = `${Math.round(b.R0)}|${dpr}`;
    if (stikker?.nøgle !== nøgle) {
      const R = [b.R0, b.R0 * 0.42, b.R0 * 0.18];
      stikker = { nøgle, R, billeder: R.map((x, i) => lavStik(x, dpr, skrift, i === 0 && x >= 64)) };
    }
    const lag = (i, alfa) => {
      if (alfa <= 0) return;
      g.globalAlpha = alfa;
      g.drawImage(stikker.billeder[i], b.x - 1.15 * b.R, b.y - 1.15 * b.R, 2.3 * b.R, 2.3 * b.R);
    };
    const [, mellem, lille] = stikker.R;
    if (b.R > mellem) lag(0, 1);
    if (b.R > lille) lag(1, 1 - glat(mellem, mellem * 1.5, b.R));
    lag(2, 1 - glat(lille, lille * 1.5, b.R));
    const prik = 1 - glat(5, 9, b.R);
    if (prik > 0) { // Jorden er en lille kugle med en lys side
      g.globalAlpha = prik;
      const l = g.createRadialGradient(b.x - b.R * 0.35, b.y - b.R * 0.4, 0, b.x, b.y, b.R);
      l.addColorStop(0, F.PAPIR);
      l.addColorStop(0.35, '#a89a78');
      l.addColorStop(1, F.BLÆK);
      cirkel(b.x, b.y, b.R);
      g.fillStyle = l;
      g.fill();
      g.strokeStyle = F.BLÆK;
      g.lineWidth = 0.9;
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  function glas(b, x, y) {
    const { ur, dpr } = mål(), r = Math.round(b.lup * 0.7), t = ur - a.glimt;
    if (måne?.r !== r || måne.dpr !== dpr) måne = lavMåne(r, dpr, { streger, F });
    const puls = t < 1.2 && !rolig ? 1 + 0.22 * Math.sin(Math.min(1, t / 0.5) * Math.PI) * (1 - t / 1.2) : 1;
    g.save();
    g.translate(x, y);
    g.scale(puls, puls);
    if (a.sammen) {
      const l = g.createRadialGradient(0, 0, b.lup * 0.5, 0, 0, b.lup * 1.9);
      l.addColorStop(0, `rgba(255, 190, 60, ${0.55 + 0.4 * Math.max(0, 1 - t)})`);
      l.addColorStop(1, 'rgba(255, 190, 60, 0)');
      g.fillStyle = l;
      g.fillRect(-2 * b.lup, -2 * b.lup, 4 * b.lup, 4 * b.lup);
    }
    cirkel(0, 0, b.lup);
    g.fillStyle = a.sammen ? '#ffe9b4' : F.PAPIR;
    g.fill();
    g.drawImage(måne.c, -1.05 * r, -1.05 * r, 2.1 * r, 2.1 * r);
    if (a.sammen) { // stenen er blevet til Månen: et gyldent skær hen over den
      cirkel(0, 0, r);
      g.fillStyle = 'rgba(240, 171, 34, 0.3)';
      g.fill();
    }
    cirkel(0, 0, b.lup);
    g.strokeStyle = a.sammen ? F.GULD_KANT : F.BLÆK;
    g.lineWidth = 2.6;
    g.stroke();
    cirkel(0, 0, b.lup - 3.4);
    g.lineWidth = 0.8;
    g.stroke();
    g.restore();
  }
  function stjernehimmel(b) {
    const { W, H } = mål(), alfa = 0.6 * glat(0.12, 0.7, a.u);
    if (alfa <= 0) return;
    const f = 1.75 - 0.7 * a.u; // de glider indad, når billedet zoomer ud, men langsommere end resten
    g.strokeStyle = F.BLÆK;
    g.lineWidth = 0.8;
    g.beginPath();
    for (const [sx, sy, st] of STJERNER) {
      const x = W / 2 + sx * W * 0.52 * f, y = H / 2 + sy * H * 0.52 * f, r = 4.2 * st;
      if (x < 4 || x > W - 4 || y < 4 || y > H - 4 || (y < 56 && (x < 250 || (W < 400 && y < 26)))) continue; // ikke oven i tallene
      for (let i = 0; i < 3; i++) {
        const v = i * Math.PI / 3 + 0.5;
        g.moveTo(x - Math.cos(v) * r, y - Math.sin(v) * r);
        g.lineTo(x + Math.cos(v) * r, y + Math.sin(v) * r);
      }
    }
    g.globalAlpha = alfa;
    g.stroke();
    g.globalAlpha = 1;
  }
  function pil(x, y, v, l = 9) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - Math.cos(v - 0.45) * l, y - Math.sin(v - 0.45) * l);
    g.lineTo(x - Math.cos(v + 0.45) * l, y - Math.sin(v + 0.45) * l);
    g.closePath();
    g.fill();
  }
  function ringe(b) {
    const { ur } = mål();
    g.strokeStyle = F.BLÆK;
    for (const r of NEWTONS) {
      cirkel(b.x, b.y, r * b.R);
      g.globalAlpha = 0.8 * glat(3, 14, r * b.R);
      g.lineWidth = 1.1;
      g.stroke();
    }
    for (const r of SPOR) {
      if (b.r < r) continue;
      const ny = rolig || a.passer[r] == null ? 0 : 1 - glat(0, 0.9, ur - a.passer[r]);
      cirkel(b.x, b.y, r * b.R);
      g.strokeStyle = F.GULD_KANT;
      g.globalAlpha = 0.5 + 0.5 * ny;
      g.lineWidth = 1 + 2.4 * ny;
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  // Stenens bane: en tynd guldring, der bliver tyk, når stenen er nået ud til Månen, og et lys, der løber hele vejen rundt
  function bane(b) {
    const t = mål().ur - a.glimt, guld = a.sammen ? 1 : 0;
    g.globalAlpha = a.fri ? 0.35 : 1;
    cirkel(b.x, b.y, b.q);
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = (2.6 + 1.6 * guld) * pk();
    g.stroke();
    g.strokeStyle = F.GULD;
    g.lineWidth = (1.3 + 1.3 * guld) * pk();
    g.stroke();
    if (guld && t < 1.9 && !rolig) {
      const n = glat(0, 1, t / 1.7), bred = 0.5 * Math.sin(Math.PI * n) + 0.05;
      for (const vej of [-1, 1]) {
        const v = a.måne + vej * n * Math.PI - Math.PI / 2;
        for (const [lw, al] of [[16, 0.22], [9, 0.4], [4, 0.95]]) {
          g.beginPath();
          g.arc(b.x, b.y, b.q, v - bred / 2, v + bred / 2);
          g.strokeStyle = `rgba(255, 206, 92, ${al * (1 - 0.6 * n)})`;
          g.lineWidth = lw * pk();
          g.stroke();
        }
      }
    }
    g.globalAlpha = 1;
  }
  // Stenen med en hale, der er lang, når den går hurtigt
  function stenen(b) {
    const fart = a.ind ? 5 : tempo(b.r), hale = klem(fart * 0.85, 0.1, 2.4), n = 14;
    g.lineCap = 'butt';
    for (let i = 0; i < n && !rolig; i++) {
      const v = a.v - hale * (1 - i / n) - Math.PI / 2;
      g.beginPath();
      g.arc(b.x, b.y, b.q, v, v + hale / n + 0.012);
      g.strokeStyle = `rgba(232, 150, 20, ${0.8 * ((i + 1) / n) ** 1.6})`;
      g.lineWidth = (1.5 + 4.5 * i / n) * pk();
      g.stroke();
    }
    const [x, y] = på(b, a.v, b.r);
    skær(x, y);
    sten(x, y);
  }
  // Ringen, man trækker i, og vejen ud til Månen
  function styring(b, mx) {
    const { W, ur } = mål(), [x, y] = greb(b), [gx, gy] = på(b, a.måne, MÅNE_AFSTAND);
    if (a.ind || (a.sammen && !finger && Math.hypot(x - gx, y - gy) < b.lup + RING + 46)) return; // (skiltet over Månen skal kunne læses)
    const slut = Math.min(b.slut, W - 12) - (mx < W + b.lup ? b.lup + 6 : 0);
    if (!a.sammen && slut > x + RING + 14) {
      g.strokeStyle = g.fillStyle = F.BLÅ_KANT;
      g.globalAlpha = 0.6;
      g.lineWidth = 1.6;
      g.setLineDash([2, 6]);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + RING + 3, y);
      g.lineTo(slut - 8, y);
      g.stroke();
      g.setLineDash([]);
      pil(slut, y, 0, 10);
      g.globalAlpha = 1;
      if (!a.rørt && !rolig) { // en prik løber den vej, man skal trække
        const t = (ur * 0.5) % 1;
        cirkel(x + RING + t * (slut - x - RING - 10), y, 4.5);
        g.fillStyle = `rgba(92, 196, 242, ${Math.sin(t * Math.PI)})`;
        g.fill();
      }
      const ud = glat(W + b.lup * 2, W + b.lup * 6, mx); // Månen er uden for billedet endnu
      if (ud > 0 && slut - x > 90) {
        g.globalAlpha = ud;
        tekst('Månen', slut, y - 18 * pk(), { str: 16 * pk(), align: 'right', farve: F.BLÅ_KANT, fed: true });
        g.globalAlpha = 1;
      }
    }
    if (finger && finger.nx === 1 && finger.nu[0] > x + RING) { // snoren til fingeren, når ringen er bagefter
      g.beginPath();
      g.moveTo(x + RING, y);
      g.lineTo(finger.nu[0], y);
      g.strokeStyle = F.BLÅ_KANT;
      g.lineWidth = 2;
      g.stroke();
    }
    const puls = !a.rørt && !rolig ? 1 + 0.08 * Math.sin(ur * 4) : 1;
    cirkel(x, y, RING * puls);
    g.fillStyle = 'rgba(92, 196, 242, 0.16)';
    g.fill();
    g.strokeStyle = F.BLÅ_KANT;
    g.lineWidth = 5.4;
    g.stroke();
    g.strokeStyle = F.BLÅ;
    g.lineWidth = 3.2;
    g.stroke();
  }
  // Den vej, Månen ville fare uden tyngde: en stiplet linje, der vokser frem, når stenen er nået derud
  function ligeUd(b, x, y) {
    const t = rolig ? 1 : glat(1, 2.2, mål().ur - a.glimt);
    if (t <= 0 || a.fri) return;
    const { W, H } = mål(), c = Math.cos(a.måne), s = Math.sin(a.måne);
    let l = b.q * 0.95;
    if (c) l = Math.min(l, ((c > 0 ? W - 10 : 10) - x) / c);
    if (s) l = Math.min(l, ((s > 0 ? H - 10 : 10) - y) / s);
    l *= t;
    if (l < b.lup + 16) return;
    g.strokeStyle = g.fillStyle = F.BLÆK;
    g.lineWidth = 1.5;
    g.setLineDash([6, 5]);
    g.lineCap = 'butt';
    g.beginPath();
    g.moveTo(x + c * (b.lup + 3), y + s * (b.lup + 3));
    g.lineTo(x + c * (l - 7), y + s * (l - 7));
    g.stroke();
    g.setLineDash([]);
    pil(x + c * l, y + s * l, a.måne, 10);
    if (t >= 1) { // ved siden af linjen: uden for ringen, hvis der er plads, ellers inden for
      const str = 14 * pk(), k = b.lup + (l - b.lup) * 0.7, bred = str * 5.2;
      let ud = 1;
      if (s > 0.4 && x + c * k + 10 + bred > W) ud = -1;
      if (s < -0.4 && x + c * k - 10 - bred < 0) ud = -1;
      const px = x + c * k + ud * s * 10, py = y + s * k - ud * c * 12;
      tekst('uden tyngde', px, py, { str, align: Math.abs(s) < 0.4 ? 'center' : s * ud > 0 ? 'left' : 'right', kursiv: true });
    }
  }
  function tegn() {
    const { W, H, ur } = mål(), b = vis(), [mx, my] = på(b, a.måne, MÅNE_AFSTAND);
    stjernehimmel(b);
    ringe(b);
    bane(b);
    if (a.nået && a.sammen) ligeUd(b, mx, my);
    jord(b);
    if (b.R < 22) {
      g.globalAlpha = 1 - glat(13, 22, b.R);
      tekst('Jorden', b.x, b.y + b.R + 13 * pk(), { str: 15 * pk() });
      g.globalAlpha = 1;
    }
    styring(b, mx);
    const fri = a.fri && på(b, 0, 0).map((m, i) => m + [a.fri.x, a.fri.y][i] * b.R);
    if (a.fri) { // sporet lige ud
      g.beginPath();
      g.moveTo(b.x + a.fri.x0 * b.R, b.y + a.fri.y0 * b.R);
      g.lineTo(...fri);
      g.strokeStyle = F.GULD_KANT;
      g.lineWidth = 2.4 * pk();
      g.stroke();
    }
    if (!a.sammen && !a.fri) stenen(b);
    const [gx, gy] = a.fri?.måne ? fri : [mx, my];
    if (gx < W + b.lup * 2 && gx > -b.lup * 2 && gy > -b.lup * 2 && gy < H + b.lup * 2) {
      glas(b, gx, gy);
      if (!a.fri?.måne) {
        const under = gy - b.lup < 40, str = 15 * pk();
        tekst('Månen', gx, under ? gy + b.lup + str * 0.8 : gy - b.lup - str * 1.75, { str, fed: true });
        tekst('forstørret', gx, under ? gy + b.lup + str * 1.8 : gy - b.lup - str * 0.75, { str: str * 0.82, kursiv: true });
      }
    }
    if (a.ind || (a.fri && !a.fri.måne)) {
      const [x, y] = a.fri ? fri : på(b, a.v, b.r);
      if (a.ind) stenen(b);
      else { skær(x, y); sten(x, y); }
    }
    const t = ur - a.glimt;
    if (t < 1.1 && !rolig) { // stenen er blevet til Månen: gnister og en ring af lys
      cirkel(mx, my, b.lup * (1 + 1.6 * glat(0, 1.1, t)));
      g.strokeStyle = `rgba(214, 140, 16, ${0.9 * (1 - t / 1.1)})`;
      g.lineWidth = 5 * (1 - t / 1.1) + 0.5;
      g.stroke();
      for (let i = 0; i < 18; i++) {
        const v = i * 2.399, l = b.lup * (1 + (1.1 + 0.9 * Math.sin(i * 5.1)) * (1 - (1 - t / 1.1) ** 3));
        cirkel(mx + Math.cos(v) * l, my + Math.sin(v) * l, 2.6 * pk() * (1 - t / 1.1));
        g.fillStyle = i % 3 ? F.GULD : F.GULD_KANT;
        g.fill();
      }
    }
  }

  return {
    start, slut, vis, glid, tegn, ned, flyt, op, visMig, tyngde,
    afbryd: () => { finger = null; a.mål = a.u; },
    finger: () => finger,
    nået: () => a.nået,
    // Til testene: træk ringen til afstanden r (jordradier), eller vær ude ved Månen med det samme
    træk: (r) => { a.auto = null; a.rørt = true; a.mål = klem(udFra(r), 0, 1); tegnIgen(); },
    spol: () => { if (a.auto || a.ind || a.mål > NÆR) ankomst(); else a.u = a.mål; rytme.nulstil(); tegnIgen(); },
    tilstand: () => {
      const b = vis(), [x, y] = greb(b), [mx, my] = på(b, a.måne, MÅNE_AFSTAND);
      return {
        u: a.u, r: b.r, jord: b.R, ring: { x, y }, start: b.start, slut: b.slut, måne: { x: mx, y: my }, bane: b.q, midt: { x: b.x, y: b.y },
        sammen: a.sammen, nået: a.nået, venter: !a.auto && !a.ind && !a.fra, tyngde: a.tyngde, fri: a.fri && Math.hypot(a.fri.x, a.fri.y), vinkel: a.v,
        tal: [...tal.children].map((p) => p.textContent), guld: tal.children[1].classList.contains('guld'), fart: tempo(b.r),
      };
    },
  };
}
