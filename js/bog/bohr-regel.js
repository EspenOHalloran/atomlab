// "Reglen" i bogen om Niels Bohr (turens trin 3 og laboratoriets kapitel "Reglerne", docs/drejebog-bohr.md afsnit 5, B3): Tre kort
// ligger under tegningen. Et kort lægges på atomet (træk eller tryk), og dets lys kommer på et bånd lige under de rigtige streger.
//   alle      Elektronen falder som i trin 1, bare hurtigere, og lyset er en regnbue igen
//   en        Den bliver på sin ring, og båndet er mørkt
//   bestemte  Billedet zoomer ud til seks ringe, og fire hop ind til ring 2 giver fire streger, der falder på plads én for én
// Hvilket lys en regel giver, og om det passer, står i js/data/opdagelser/bohr.js (lysFor og passer), så Node kan regne efter.
//
// lavRegel({ felt, under, g, s, rolig, tekster, ur, W, H, klods, slip, nulstilFald, rørt, vink, sig, tegnIgen }) bruges af
// js/bog/bohr.js, når s.trin er 'regel':
//   start()          ingen regel er lagt,  læg(regel)  lægger en på atomet,  hop(i)  viser ét af de fire hop igen (laboratoriet)
//   glid(dt)         flytter alt (sand, så længe noget bevæger sig),  figur(p) og bånd(p) tegner
//   lavKort()        de tre knapper i under,  lavHop()  de fire hop under båndet (laboratoriet)
//
// To mål (det siger "Bohr-radier" i js/data): Reglerne "alle" og "en" har trin 1's mål, hvor 7 Bohr-radier er atomets kant. De seks
// ringe går ud til 36, så i "bestemte" er billedet zoomet ca. 3 gange ud, og kernen er flyttet mod venstre. Så er ring 2 stor nok
// til, at hoppene kan ses, og ring 5 og 6 går ud over kanten. Afstandene mellem ringene er rigtige (1, 4, 9, 16, 25, 36).
//
// Det, tegningen snyder med: Den samme elektron tager alle fire hop efter hinanden. I røret er det mange atomer på én gang. Hop i
// virkeligheden kan ikke følges med øjet, og kernen er tegnet alt for stor.

import { lyd } from '../lyd.js';
import { farveNavn } from '../data/lysfarve.js';
import { START, STREGER, RINGE, HOP, ringVed, lysFor, passer } from '../data/opdagelser/bohr.js';

const FALD = 3; // sekunder: hurtigere end i trin 1, for faldet er set før
const ZOOM = 0.9, HVERT = 0.95; // sekunder: zoomet, og hvert af de fire hop
const OP = 0.28, UD = 0.5, IND = 0.66; // dele af et hop: løftet ud, venter på ringen, og inde på ring 2 igen
const MØRKT = 1; // sekunder, før der står "intet lys"
const EN_RING = 5; // Bohr-radier: ringen i reglen "en"
const TAU = 2 * Math.PI;
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Kortenes små tegninger (48 × 48): en spiral, én ring og flere ringe med et hop
const prik = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const TEGNING = {
  alle: () => {
    const p = Array.from({ length: 61 }, (_, i) => { const r = 20 * Math.cbrt(1 - i / 62), v = (i / 60) * 3.2 * TAU; return `${(24 + r * Math.cos(v)).toFixed(1)} ${(24 + r * Math.sin(v)).toFixed(1)}`; });
    return `<path d="M${p.join('L')}"/>${prik(44, 24)}`;
  },
  en: () => `<circle cx="24" cy="24" r="17"/>${prik(24, 24)}${prik(36, 12)}`,
  bestemte: () => `<circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="21"/>${prik(24, 24, 2.4)}${prik(39, 9)}<path d="M36.500 11.500L30.500 17.500M35 17.500h-4.700v-4.700" stroke-width="2"/>`,
};

export function lavRegel({ felt, under, g, s, rolig, tekster, ur, W, H, klods, slip, nulstilFald, rørt, vink, sig, tegnIgen }) {
  const { tekst, cirkel, ramme, regnbue, stråle, skær, atom, streg, xVed, farve, blæk, NAT, LYSBLÆK, BLÅ, BLÅ_KANT, rgb } = klods;
  const skilte = tekster.skilte ?? {}, regler = tekster.regler ?? {};
  const q = { regel: null, ved: 0, n: 0, prøvet: new Set(), klaret: false, enkelt: null };
  let timere = [], kort = [], hopRække = null, hopPlads = '';

  const tid = () => (q.regel ? ur() - q.ved : 0);
  const slutTid = ZOOM + HOP.length * HVERT;
  const færdigMed = () => (q.regel === 'alle' ? s.faldet : q.regel === 'en' ? rolig || tid() > MØRKT : q.regel === 'bestemte' && q.n === HOP.length);
  function ryd() {
    timere.forEach(clearTimeout);
    timere = [];
    Object.assign(q, { regel: null, n: 0, enkelt: null });
  }
  function start() {
    ryd();
    q.prøvet.clear();
    q.klaret = false;
    kort = [];
    hopRække?.remove();
    hopRække = null;
  }

  // ---------- Handlingerne ----------
  function læg(regel) {
    ryd();
    nulstilFald(regel === 'en' ? EN_RING : START);
    Object.assign(q, { regel, ved: ur() });
    if (regel === 'alle') slip(START, FALD);
    else lyd.klik();
    if (rolig && regel === 'bestemte') HOP.forEach((_, i) => timere.push(setTimeout(() => { q.n = i + 1; efter(); }, 300 + i * 450))); // uden bevægelse
    efter();
  }
  // Ét af de fire hop igen
  function hop(i) {
    if (q.regel !== 'bestemte' || q.n < HOP.length) return;
    q.enkelt = { i, ved: ur(), lød: rolig };
    efter();
  }
  function efter() {
    if (q.regel && færdigMed()) {
      q.prøvet.add(q.regel);
      if (q.regel === 'bestemte') q.klaret = true;
    }
    for (const k of kort) {
      k.setAttribute('aria-pressed', String(k.dataset.regel === q.regel));
      k.classList.toggle('prøvet', q.prøvet.has(k.dataset.regel));
    }
    if (hopRække) {
      hopRække.hidden = !(q.regel === 'bestemte' && q.n === HOP.length);
      [...hopRække.children].forEach((b, i) => b.setAttribute('aria-pressed', String(q.enkelt?.i === i)));
    }
    sig();
    tegnIgen();
  }
  const linje = () => {
    if (!q.regel || !færdigMed()) return null;
    if (!q.enkelt) return regler.linjer?.[q.regel];
    const [fra, til] = HOP[q.enkelt.i];
    return regler.hopLinje.replace('{fra}', fra).replace('{til}', til).replace('{farve}', farveNavn(STREGER[q.enkelt.i]));
  };

  // Sand, så længe noget bevæger sig. Faldet selv flyttes af js/bog/bohr.js
  let varFærdig = false;
  function glid() {
    let mere = false;
    if (q.regel === 'bestemte' && !rolig) {
      const n = klem(Math.floor((tid() - ZOOM) / HVERT - IND) + 1, 0, HOP.length);
      while (q.n < n) { lyd.klik(); lyd.streng(900 / STREGER[q.n]); q.n++; }
      if (tid() < slutTid + 0.4) mere = true;
      if (q.enkelt) {
        const t = ur() - q.enkelt.ved;
        if (!q.enkelt.lød && t > HVERT * IND) { q.enkelt.lød = true; lyd.streng(900 / STREGER[q.enkelt.i]); }
        if (t < HVERT + 0.4) mere = true;
      }
    }
    const nu = Boolean(q.regel) && færdigMed();
    if (nu !== varFærdig) { varFærdig = nu; efter(); }
    return mere || (q.regel === null && !rolig);
  }

  // ---------- Atomet ----------
  // De seks ringes plads: zoomet fra trin 1's mål (z = 0) til 36 Bohr-radier (z = 1)
  function plads(p, z) {
    const ud = p.R * (p.høj ? 2.3 : 1.7), x = p.høj ? W() / 2 - 0.375 * ud : p.cx + p.R - ud;
    const halv = (p.høj ? p.R + 12 : H() / 2) - 14; // så langt op og ned er der plads
    const vifte = Math.min(0.5, Math.asin(Math.min(1, halv / ud)) * 0.8);
    return { x: mix(p.cx, x, z), y: p.cy, a: Math.exp(mix(Math.log(p.R / START), Math.log(ud / 36), z)), halv, v: (i) => vifte * (1 - (2 * i) / (HOP.length - 1)) };
  }
  const på = (k, n, v) => [k.x + Math.cos(v) * ringVed(n) * k.a, k.y + Math.sin(v) * ringVed(n) * k.a];
  function ringene(p) {
    const T = rolig ? 99 : tid(), z = glat(0, ZOOM, T), k = plads(p, z);
    for (const n of RINGE) {
      const r = ringVed(n) * k.a, til = n === HOP[0][1];
      if (r < 4) continue;
      cirkel(k.x, k.y, r);
      g.strokeStyle = rgb(LYSBLÆK, (til ? 0.95 : 0.55) * glat(0, 0.6, z));
      g.lineWidth = til ? 2 : 1.1;
      g.stroke();
    }
    cirkel(k.x, k.y, mix(klem(p.R * 0.055, 5, 9), 4, z));
    g.fillStyle = blæk();
    g.fill();
    if (z < 1) return k;
    if (s.lab) for (const n of RINGE.slice(1)) { // ringens nummer, dér hvor der ikke er hop
      const r = ringVed(n) * k.a, v = n < 4 ? 2.3 : Math.min(1.2, Math.asin(Math.min(1, k.halv / r)));
      tekst(String(n), k.x + Math.cos(v) * r, k.y + Math.sin(v) * r, { str: 13 });
    }
    HOP.forEach(([fra, til], i) => {
      const e = q.enkelt, t = rolig ? 9 : e ? (ur() - e.ved) / HVERT : (T - ZOOM) / HVERT - i, nu = e ? e.i === i : t >= 0 && t < 1, v = k.v(i), c = farve(STREGER[i]);
      if (i < q.n) { // det farvede hop bliver stående
        const [x0, y0] = på(k, fra, v), [x1, y1] = på(k, til, v), frem = e && e.i === i && !rolig ? glat(UD, IND, t) : 1;
        const x = mix(x0, x1, frem), y = mix(y0, y1, frem), svag = e && e.i !== i ? 0.25 : 1;
        for (const [b, a] of [[7, 0.22], [2.4, 1]]) {
          g.strokeStyle = rgb(c, a * svag);
          g.lineWidth = b;
          g.beginPath();
          g.moveTo(x0, y0);
          g.lineTo(x, y);
          g.stroke();
        }
        if (frem === 1) {
          g.beginPath();
          g.moveTo(x1, y1);
          for (const o of [-0.45, 0.45]) g.lineTo(x1 + 9 * Math.cos(v + o), y1 + 9 * Math.sin(v + o));
          g.closePath();
          g.fillStyle = rgb(c, svag);
          g.fill();
        }
      }
      if (!nu || (rolig && !e)) return;
      // Elektronen: strømmen løfter den ud (gråt), og så hopper den ind og sender lys
      const ude = rolig ? 0 : t < UD ? glat(0, OP, t) : 1 - glat(UD, IND, t), [x0, y0] = på(k, til, v), [x1, y1] = på(k, fra, v), x = mix(x0, x1, ude), y = mix(y0, y1, ude);
      if (t < UD) {
        g.setLineDash([2, 4]);
        g.strokeStyle = rgb(LYSBLÆK, 0.5);
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x, y);
        g.stroke();
        g.setLineDash([]);
      } else skær(x, y, 26, c, 0.9 * (1 - glat(IND, 1.2, t)));
      const lys = t > UD ? 1 - glat(IND, 1.25, t) : 0;
      if (lys > 0 && !rolig) stråle([mix(x0, x1, 0.5), mix(y0, y1, 0.5)], [xVed(STREGER[i], p), p.høj ? p.y2 : p.y2 + p.bh / 2], c, 0.75 * lys);
      cirkel(x, y, 5);
      g.fillStyle = '#fff';
      g.fill();
    });
    return k;
  }
  function figur(p) {
    if (q.regel === 'bestemte') {
      ringene(p);
      if (!p.høj) return;
      const y = p.y - 26, f = g.createLinearGradient(0, y - 26, 0, y); // båndene under atomet står på en rolig bund
      f.addColorStop(0, rgb(NAT, 0));
      f.addColorStop(1, rgb(NAT));
      g.fillStyle = f;
      g.fillRect(0, y - 26, W(), H() - y + 26);
      return;
    }
    atom(p);
    if (q.regel) return;
    cirkel(p.cx, p.cy, p.R * (rolig ? 1 : 1 + 0.02 * Math.sin(ur() * 4))); // her skal kortet hen
    g.setLineDash([9, 7]);
    for (const [f, b] of [[BLÅ_KANT, 5], [BLÅ, 3]]) { g.strokeStyle = f; g.lineWidth = b; g.stroke(); }
    g.setLineDash([]);
    const ord = p.R < 80 ? skilte.lægKort : [skilte.læg]; // to linjer i et lille atom
    ord?.forEach((o, i) => tekst(o, p.cx, p.cy + p.R * 0.62 + (i - (ord.length - 1) / 2) * 17 - (ord.length - 1) * 2, { fed: true, str: 15 - (ord.length - 1) }));
  }

  // ---------- Båndene ----------
  function bånd(p) {
    const { y, y2, bh } = p, klar = q.regel && færdigMed();
    // De rigtige streger øverst. En streg, reglen lige har ramt, blinker med
    const alder = (i) => (rolig || q.n <= i ? 9 : q.enkelt ? 9 : tid() - ZOOM - (i + IND) * HVERT);
    ramme(p, y);
    STREGER.forEach((nm, i) => streg(p, y, nm, q.regel === 'bestemte' && q.n > i ? 1 - klem(alder(i) / 0.7, 0, 1) : 0));
    ramme(p, y2);
    if (q.regel === 'alle' && s.lysFra !== null) {
      regnbue(s.lysFra, s.lysTil, p.bx, y2, p.bb, bh, p);
      if (s.fald && s.lysTil >= 380 && s.lysTil <= 700) skær(xVed(s.lysTil, p), y2 + bh / 2, bh, farve(s.lysTil), 0.8);
    }
    if (q.regel === 'bestemte') STREGER.slice(0, q.n).forEach((nm, i) => {
      const x = xVed(nm, p), frisk = 1 - klem(alder(i) / 0.7, 0, 1), svag = q.enkelt && q.enkelt.i !== i ? 0.3 : 1;
      const ned = glat(0, 0.18, alder(i)); // stregen falder det sidste stykke ned fra den rigtige
      g.strokeStyle = rgb(farve(nm), 0.55 * svag); // de hører sammen
      g.lineWidth = 1.4;
      g.setLineDash([2, 4]);
      g.beginPath();
      g.moveTo(x, y + bh + 2);
      g.lineTo(x, y2 - 2);
      g.stroke();
      g.setLineDash([]);
      g.save();
      g.globalAlpha *= svag;
      streg(p, y2 - (1 - ned) * 16, nm, frisk, y2);
      g.restore();
      if (!s.lab) tekst(farveNavn(nm), x + (nm < 420 ? -3 : nm < 600 ? 3 : 0), y2 + bh + 14, { align: nm < 420 ? 'left' : nm < 600 ? 'right' : 'center', str: 14 });
    });
    if (q.regel === 'en' && klar) tekst(skilte.mørkt, p.bx + p.bb / 2, y2 + bh / 2, { str: 15, farve: rgb(LYSBLÆK, 0.75), kant: rgb([7, 7, 11]) });
    tekst(skilte.er, p.bx, y - 14, { align: 'left', str: 16, fed: true });
    tekst(skilte.regel, p.bx, y2 - 14, { align: 'left', str: 16, fed: true });
    if (klar) tekst(passer(lysFor(q.regel)) ? `${skilte.passer} ✓` : skilte.passerIkke, p.bx + p.bb, y2 - 14, { align: 'right', str: 15 });
    if (hopRække) { // knapperne står lige under båndet
      const ny = `${Math.round(p.bx)} ${Math.round(y2 + bh + 5)} ${Math.round(p.bb)}`;
      if (ny !== hopPlads) { hopPlads = ny; const [x, t, b] = ny.split(' '); Object.assign(hopRække.style, { left: `${x}px`, top: `${t}px`, width: `${b}px` }); }
    }
  }

  // ---------- Kortene ----------
  function lavKort(hvor = under) {
    const r = document.createElement('div');
    r.className = 'bo-kort-række';
    r.setAttribute('role', 'group');
    r.setAttribute('aria-label', regler.navn ?? '');
    kort = (regler.kort ?? []).map(({ id, tekst: t }) => {
      const b = document.createElement('button');
      b.className = 'bo-kort';
      b.dataset.regel = id;
      b.innerHTML = `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">${TEGNING[id]()}</svg><span></span><i aria-hidden="true"></i>`;
      b.querySelector('span').textContent = t;
      træk(b, id);
      r.append(b);
      return b;
    });
    hvor.append(r);
    efter();
  }
  // Kortet følger fingeren og lægges, når det slippes over tegningen. Et tryk (også med tastaturet) flytter det selv derhen
  function træk(b, id) {
    let fra = null, trukket = false;
    const lærred = g.canvas;
    const hjem = (x, y, lagt) => {
      b.classList.remove('holdt');
      b.style.transform = '';
      if (rolig) return;
      const k = b.getBoundingClientRect(), l = lærred.getBoundingClientRect(), p = klods.geo();
      const mål = `translate(${l.left + p.cx - k.left - k.width / 2}px, ${l.top + p.cy - k.top - k.height / 2}px) scale(0.4)`;
      if (lagt) b.animate([{ transform: `translate(${x}px, ${y}px)`, zIndex: 5 }, { transform: mål, opacity: 0, zIndex: 5, offset: 0.55 }, { transform: 'none', opacity: 0, offset: 0.56 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'ease-out' });
      else b.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
    };
    b.addEventListener('pointerdown', (h) => { if (h.isPrimary && !h.button) { fra = [h.clientX, h.clientY]; trukket = false; b.setPointerCapture(h.pointerId); } });
    b.addEventListener('pointermove', (h) => {
      if (!fra) return;
      const x = h.clientX - fra[0], y = h.clientY - fra[1];
      if (!trukket && Math.hypot(x, y) < 9) return;
      trukket = true;
      b.classList.add('holdt');
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    const slut = (h) => {
      if (!fra) return;
      const x = h.clientX - fra[0], y = h.clientY - fra[1], l = lærred.getBoundingClientRect();
      fra = null;
      if (!trukket) return; // et tryk: klikket klarer det
      setTimeout(() => { trukket = false; }, 0); // et klik kommer lige efter slippet, og det tæller ikke med
      const over = h.type === 'pointerup' && h.clientX > l.left && h.clientX < l.right && h.clientY > l.top && h.clientY < l.bottom;
      hjem(x, y, over);
      if (over) { rørt(); læg(id); } else vink('regel');
    };
    b.addEventListener('pointerup', slut);
    b.addEventListener('pointercancel', slut);
    b.addEventListener('click', () => { if (trukket) return; hjem(0, 0, true); rørt(); læg(id); });
  }
  // Laboratoriet: "3 → 2" … "6 → 2" under båndet, når de fire streger er der
  function lavHop() {
    hopRække = document.createElement('div');
    hopRække.className = 'bo-hop';
    hopRække.setAttribute('role', 'group');
    hopRække.setAttribute('aria-label', regler.hop ?? '');
    hopPlads = '';
    HOP.forEach(([fra, til], i) => {
      const b = document.createElement('button');
      b.textContent = `${fra} → ${til}`;
      b.setAttribute('aria-label', (regler.hopNavn ?? '').replace('{fra}', fra).replace('{til}', til));
      b.style.setProperty('--farve', rgb(farve(STREGER[i])));
      b.addEventListener('click', () => hop(i));
      hopRække.append(b);
    });
    felt.querySelector('.hs-lærred').append(hopRække);
    efter();
  }

  return {
    start, læg, hop, glid, figur, bånd, lavKort, lavHop, linje,
    fjern: ryd,
    regel: () => q.regel,
    fart: () => (q.regel === 'en' ? 0.4 : 0.13), // omgange i sekundet, når elektronen ikke falder
    slut: () => q.klaret && (rolig || q.regel !== 'bestemte' || tid() > slutTid + 0.3),
    tilstand: () => ({ regel: q.regel, klar: Boolean(q.regel) && færdigMed(), n: q.n, prøvet: [...q.prøvet], enkelt: q.enkelt?.i ?? null }),
  };
}
