// Tegningen i bogen om Marie Curie (Opdagelserne, docs/drejebog-curie.md, afsnit 3 og 5): turen "Stenen, der strålede for meget" i et
// lærred i 2D. Tynde, sorte streger som figurerne i hendes afhandling. Kun det, der stråler, får farve (sin egen, med et grønt
// skær, STRÅL, og et mærke om, at strålingen er tegnet), og først når pladen eller måleren har vist det. Lyseblå er det, man kan trykke på eller trække i.
//
// lavFortælling(felt, { rolig, tekster, påIgen }) giver forløbDel(data), fri(kapitel), fjern() og test som de andre bøger.
//
// Trinene (C2, 24. december 2026). Hvert trin er en scene for sig med start, glid, tegn, ned, flyt, op, visMig og tilstand:
//   skuffe  js/bog/curie-skuffe.js: skuffen, de tre nætter, mørkekammeret og billedet, der vokser frem (wow 1)
//   maaler  js/bog/curie-maaler.js: de tre pulvere, lyspletten, loddet og søjlerne
//   sten    js/bog/curie-sten.js (C3): stenen fra bjerget (52), Maries egen (9) og de to side om side
// Laboratoriet er de samme tre scener uden turens vink, og måleren har 12 af Maries prøver (C3 del 2). Tallene og målingen står i js/data/opdagelser/curie.js.
// Tegner kun, når noget bevæger sig.

import { forløbRørt, forløbVenter, forløbVink } from '../forloeb.js';
import { PRØVER } from '../data/opdagelser/curie.js';
import { lavSkuffe } from './curie-skuffe.js';
import { lavMåler } from './curie-maaler.js';
import { lavSten } from './curie-sten.js';

// Gåden "Følg strålingen" (C4) står i sin egen fil. js/opdagelser.js laver den for opslaget 'gaaden' med lavGåde
export { lavGåde } from './curie-gaade.js';
// Skuret (C5): opslaget 'skuret'
export { lavSkur } from './curie-skur.js';
// "Find splinten" (C6) for opslaget 'splinten' med lavSplint
export { lavSplint } from './curie-splint.js';

const BLÆK = [23, 21, 26], PAPIR = [241, 233, 216], STRÅL = [118, 186, 62];
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

export function lavFortælling(felt, { rolig = false, tekster = {}, påIgen = null } = {}) {
  let fl = null; // forløbets data (vinkene), når forløbet kører
  felt.innerHTML = '<div class="hs-lærred"><canvas role="img"></canvas></div><div class="hs-under"></div>';
  const lærred = felt.querySelector('canvas');
  const under = felt.querySelector('.hs-under');
  const g = lærred.getContext('2d');
  const kapitel = felt.closest('.bog-opslag')?.querySelector('.bog-kapitel');
  const titel = kapitel?.textContent ?? '';
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif';

  let W = 1, H = 1, dpr = 1, ur = 0, sidst = 0, ramme = 0;
  let aktiv = true, lab = false, trin = 'skuffe', finger = null, linje = null, linjer = [], bredde = 0;

  const tegnIgen = () => { if (!ramme && aktiv) { sidst = 0; ramme = requestAnimationFrame(billede); } };
  function tilpas() {
    if (linje && felt.clientWidth !== bredde) linjePlads();
    const r = lærred.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    cancelAnimationFrame(ramme);
    ramme = 0;
    sidst = 0;
    billede(performance.now());
  }

  // ---------- Klodserne, som begge scener bruger ----------
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const vej = (p, luk = false) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (luk) g.closePath(); };
  function tekst(t, x, y, { str = 15, align = 'center', fed = false, farve = BLÆK, kant = PAPIR, a = 1 } = {}) { // giver tekstens venstre kant
    if (!t || a <= 0) return x;
    g.save();
    g.globalAlpha *= a;
    g.font = `${fed ? 'bold ' : ''}${str}px ${skrift}`;
    const b = g.measureText(t).width;
    const vx = klem(align === 'center' ? x - b / 2 : align === 'right' ? x - b : x, 4, Math.max(4, W - b - 4));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (kant) { g.strokeStyle = rgb(kant); g.lineWidth = 5; g.strokeText(t, vx, y); }
    g.fillStyle = rgb(farve);
    g.fillText(t, vx, y);
    g.restore();
    return vx;
  }
  function skær(x, y, r, c, a) { // et blødt skær
    if (r <= 0 || a <= 0) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(0.4, rgb(c, a * 0.4));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    cirkel(x, y, r);
    g.fill();
  }
  // Den lyseblå kant om det, man kan tage fat i. form tegner stien, og stor er, hvor meget den er udvidet lige nu (px)
  function blå(form, { stiplet = false, a = 1 } = {}) {
    g.save();
    g.globalAlpha *= a;
    if (stiplet) g.setLineDash([7, 6]);
    form(rolig ? 0 : 1.6 + 1.6 * Math.sin(ur * 4));
    g.strokeStyle = BLÅ_KANT;
    g.lineWidth = 5.4;
    g.stroke();
    g.strokeStyle = BLÅ;
    g.lineWidth = 3;
    g.stroke();
    g.restore();
  }
  const knap = (i, t, f, klasse = 'hs-kapitel') => {
    const b = document.createElement('button');
    b.className = klasse;
    b.textContent = t;
    if (f) b.addEventListener('click', f);
    i.append(b);
    return b;
  };
  const række = (klasse, navn) => {
    const d = document.createElement('div');
    d.className = klasse;
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', navn ?? '');
    under.append(d);
    return d;
  };
  const sig = (t) => { if (linje && linje.textContent !== t) linje.textContent = t ?? ''; };
  const ctx = {
    g, rolig, tekster, skilte: tekster.skilte ?? {}, BLÆK, PAPIR, STRÅL, skrift, klem, glat, bland, rgb, cirkel, vej, tekst, skær, blå, knap, række, sig, tegnIgen,
    W: () => W, H: () => H, ur: () => ur, lab: () => lab, aktiv: () => aktiv,
    vink: (id) => { if (fl && !lab && forløbVenter()) forløbVink(fl.vink[id]); },
    rørt: () => { if (!lab) forløbRørt(); },
  };
  const scener = { skuffe: lavSkuffe(ctx), maaler: lavMåler(ctx), sten: lavSten(ctx) };
  const nu = () => scener[trin];

  function billede(tid) {
    ramme = 0;
    if (!aktiv) return;
    const dt = sidst ? Math.min(0.1, Math.max(0, tid - sidst) / 1000) : 0;
    sidst = tid;
    ur += dt;
    const mere = nu().glid(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    nu().tegn();
    if (mere) ramme = requestAnimationFrame(billede);
    else sidst = 0;
  }
  const ro = new ResizeObserver(tilpas);
  ro.observe(lærred);

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  const lyttere = {
    pointerdown: (h) => {
      if (!h.isPrimary || finger !== null) return;
      if (nu().ned(...lokal(h))) { finger = h.pointerId; lærred.setPointerCapture?.(h.pointerId); }
      tegnIgen();
    },
    pointermove: (h) => {
      if (h.pointerId === finger) { nu().flyt(...lokal(h)); tegnIgen(); } else if (finger === null && h.pointerType === 'mouse') lærred.style.cursor = nu().over(...lokal(h)) ? 'grab' : '';
    },
    pointerup: (h) => { if (h.pointerId === finger) { finger = null; nu().op(...lokal(h)); tegnIgen(); } },
    pointercancel: (h) => { if (h.pointerId === finger) { finger = null; nu().op(null); tegnIgen(); } },
  };
  for (const [n, f] of Object.entries(lyttere)) lærred.addEventListener(n, f);

  // ---------- Trinene ----------
  function sætTrin(t, { fri = false } = {}) {
    nu().slut();
    finger = linje = null;
    lab = fri;
    trin = t;
    felt.dataset.cuTrin = t;
    felt.toggleAttribute('data-cu-lab', fri);
    under.replaceChildren();
    lærred.style.cursor = '';
    lærred.setAttribute('aria-label', ({ maaler: tekster.altMåler, sten: tekster.altSten }[t] ?? tekster.altSkuffe) ?? '');
    if (!fri) nu().start();
    tegnIgen();
  }
  // Pladsen er den længste af linjerne, så tegningen ikke skifter højde. Måles igen, når bredden skifter (telefonen drejes)
  function linjePlads() {
    if (!linje) return;
    const nu = linje.textContent;
    let højst = 0;
    linje.style.minHeight = '';
    for (const t of linjer) { linje.textContent = t; højst = Math.max(højst, linje.offsetHeight); }
    linje.style.minHeight = `${højst}px`;
    linje.textContent = nu;
    bredde = felt.clientWidth;
  }
  const sætKapitel = (t) => { if (kapitel) kapitel.textContent = t ?? titel; };

  function forløbDel(data) {
    fl = data;
    const trinene = {};
    for (const t of data.trin) {
      const scene = scener[t.id];
      if (!scene) continue;
      trinene[t.id] = {
        start: () => { sætKapitel(t.kapitel); sætTrin(t.id); },
        get knapper() { return scene.knapper(); },
        færdig: () => scene.færdig(),
        mærke: scene.mærke,
        visMig: () => { scene.visMig(); tegnIgen(); },
      };
    }
    return { trin: trinene };
  }

  // Laboratoriet: alle tre scener. Efter turen begynder det med måleren
  function fri(kap = 'maaler') {
    sætKapitel(titel);
    sætTrin(kap, { fri: true });
    const kapitler = tekster.kapitler ?? [];
    const r = række('hs-kapitler', tekster.vælg);
    for (const x of kapitler) knap(r, x.tekst, () => fri(x.id)).setAttribute('aria-pressed', String(x.id === kap));
    nu().start();
    linje = document.createElement('p');
    linje.className = 'hs-linje';
    linje.setAttribute('aria-live', 'polite');
    const igen = knap(under, `${tekster.igen ?? 'Fortæl det igen'} ›`, () => påIgen?.(), 'knap hs-igen');
    igen.before(linje);
    linjer = [...kapitler.map((x) => x.linje), ...Object.values(tekster.svar ?? {}), ...(kap === 'maaler' ? PRØVER.map((x) => x.linje) : []), ...(kap === 'sten' ? Object.values(tekster.sten?.linje ?? {}) : [])];
    linjePlads();
    linje.textContent = kapitler.find((x) => x.id === kap)?.linje ?? '';
    tegnIgen();
  }

  return {
    forløbDel,
    fri,
    fjern() {
      nu().slut();
      aktiv = false;
      cancelAnimationFrame(ramme);
      ramme = 0;
      ro.disconnect();
      for (const [n, f] of Object.entries(lyttere)) lærred.removeEventListener(n, f);
      felt.replaceChildren();
      delete felt.dataset.cuTrin;
      felt.removeAttribute('data-cu-lab');
    },
    test: {
      tilstand: () => ({ trin, lab, kører: Boolean(ramme), ...nu().tilstand() }),
      lærred: () => { const r = lærred.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      // Farven i et punkt på lærredet (px fra lærredets hjørne)
      pixel: (x, y) => [...g.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data],
      // Tiden går med det samme (sekunder), i små skridt
      spol: (sek = 5) => { for (let t = 0; t < sek; t += 0.02) { ur += 0.02; nu().glid(0.02); } tegnIgen(); },
      lab: (kap) => fri(kap),
    },
  };
}
