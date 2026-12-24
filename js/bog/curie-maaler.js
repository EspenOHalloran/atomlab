// Trin 2 i Curies tur (C2): Maries måler. Et pulver på den nederste plade gør, at luften leder lidt strøm, og så løber lyspletten på
// skalaen. Loddet skubber den tilbage. Når uret er gået én omgang, er loddets dybde tallet, og søjlen er lige så høj, som loddet er
// sunket. Tre pulvere: 7, 18 og 24. Bruges af js/bog/curie.js, som giver klodserne (ctx). Målingen selv (nyMåling og målSkridt) står
// uden DOM i js/data/opdagelser/curie.js.
//
// Laboratoriet (C3 del 2) har 12 af Maries prøver. De stærke får et lod, der er 2 eller 4 gange så tungt (lodVægt), så målingen føles som i
// turen, og søjlerne har deres egen akse (ub), hvor der er plads til 83.
//
// Man trækker i loddet (hele søjlen om snoren tæller) eller holder på knappen "Sænk loddet" (mus, finger, Enter eller mellemrum).
//
// Det, tegningen snyder med: Hos Marie sank loddet næsten ikke. Det tyngede bare mere og mere på en tynd skive kvarts, mens hun tog
// tid. Hos os venter uret, når pletten er løbet helt ud, og en omgang er 4 sekunder. (Til "Ærligt talt" i C8.)

import { lyd } from '../lyd.js';
import { PRØVER, TURENS, RENT_URAN, LANGT, lodVægt, UR, KANT, nyMåling, målSkridt, roligHånd } from '../data/opdagelser/curie.js';

const TOP = LANGT; // søjlerne og loddet har plads til så meget
const MEST = Math.max(...PRØVER.map((p) => p.tal)); // den højeste søjle i laboratoriet
const TOP_LAB = Math.max(...PRØVER.map((p) => p.tal / lodVægt(p.tal))); // og så dybt synker loddet højst der (53 med det dobbelte lod)
const HÆLDES = 0.45; // sekunder, pulveret drysser ned
const VISER = 3; // "Vis mig" går så mange gange hurtigere
const NAT = [24, 23, 30], LYS = [255, 243, 196];

export function lavMåler(k) {
  const { g, rolig, skilte, BLÆK, PAPIR, STRÅL, klem, glat, bland, rgb, cirkel, vej, tekst, skær, blå } = k;
  const s = { valgt: null, m: null, hæld: 0, tal: {}, hånd: null, ønske: 0, knap: false, slipVed: 0, auto: false, låstVed: -9, x: 0, d: 0, ring: 0, ude: 0, inde: 0, venter: 0 };
  let knapper = null, sænk = null, forrige = 0;
  const prøve = (id) => PRØVER.find((p) => p.id === id);
  const mine = () => (k.lab() ? PRØVER : TURENS);
  const vægt = () => (s.valgt && k.lab() ? lodVægt(prøve(s.valgt).tal) : 1);
  const fri = () => Boolean(s.m && !s.m.låst && !s.m.hjælper && !s.hånd && !s.knap && !s.auto); // loddet venter på en hånd

  // ---------- Pladserne ----------
  function geo() {
    const W = k.W(), Hh = k.H(), H = Math.min(Hh, W * 0.8, 560), top = (Hh - H) / 2, smal = W < 640, stor = H > 360, lab = k.lab(), n = mine().length;
    // Et lod, der er 2 gange så tungt, er kun 1,26 gange så stort på hver led
    const bund = top + H - (stor ? 60 : 48), lh1 = klem(H * 0.11, 26, 42), lh = lh1 * Math.cbrt(vægt()), y0 = top + 46;
    const u = lab ? Math.min(13, (H - 54 - lh1 * Math.cbrt(2)) / TOP_LAB) : Math.min(13, (H - 54 - lh) / TOP, (bund - top - 30) / TOP);
    const graf = [W * (smal ? 0.705 : lab ? 0.718 : 0.695), W * (smal ? 0.995 : 0.99)], cb = (graf[1] - graf[0]) / n;
    const lod = W * 0.545, kasse = { x: W * 0.35, y: bund - 28, b: klem(W * 0.07, 32, 62), h: 56 };
    return {
      W, H, top, smal, stor, lab, bund, u, lh, y0, graf, cb, lod, kasse,
      ub: lab ? (bund - top - 26) / MEST : u, // søjlernes akse
      skala: { x: W * (smal ? 0.235 : 0.245), y: top + 26, b: W * 0.2 },
      plade: { x: W * (smal ? 0.145 : 0.13), y: bund - 26, r: klem(W * 0.085, 28, 84), gab: klem(H * 0.17, 34, 78) },
      lineal: lod - lh1 * 0.62 - 7, // til venstre for snoren, så loddets navn kan stå til højre
      tråd: kasse.x + kasse.b / 2 + (smal ? 8 : 22), // her går ledningen fra loddets kvarts ned bag skalaen
    };
  }

  // ---------- Handlingerne ----------
  function nulstil() {
    Object.assign(s, { valgt: null, m: null, hæld: 0, tal: {}, hånd: null, knap: false, auto: false, låstVed: -9, x: 0, d: 0, ude: 0, inde: 0, venter: 0 });
  }
  function start() {
    nulstil();
    const r = k.række('cu-raekke', k.lab() ? k.tekster.prøver : k.tekster.pulvere);
    knapper = mine().map((p) => {
      const b = k.knap(r, '', () => { s.auto = false; vælg(p.id); }, 'hs-kapitel cu-proeve');
      b.dataset.proeve = p.id;
      b.innerHTML = '<span></span> <b></b>';
      b.firstChild.textContent = p.navn;
      return b;
    });
    sænk = k.knap(r, k.tekster.sænk, (h) => { if (!h.detail && k.ur() - forrige > 0.05 && !s.knap) hold(true, 0.7); }, 'hs-kapitel cu-saenk'); // et klik uden finger eller tast (skærmlæser)
    // Et kort tryk tæller som mindst 0,35 s. Slip hører til hele siden, så knappen ikke kan hænge
    const slip = () => { if (s.knap) { s.slipVed = Math.max(k.ur(), s.holdFra + 0.35); k.tegnIgen(); } forrige = k.ur(); };
    sænk.addEventListener('pointerdown', (h) => { sænk.setPointerCapture?.(h.pointerId); hold(true); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) sænk.addEventListener(n, slip);
    sænk.addEventListener('keydown', (h) => { if (h.key !== 'Enter' && h.key !== ' ') return; h.preventDefault(); if (!h.repeat) hold(true); });
    sænk.addEventListener('keyup', (h) => { if (h.key === 'Enter' || h.key === ' ') { h.preventDefault(); slip(); } });
    sænk.addEventListener('contextmenu', (h) => h.preventDefault());
    opdater();
  }
  function hold(ja, højst = null) {
    if (!s.valgt) { k.vink('pulver'); return; }
    if (s.m.låst) return;
    s.auto = false;
    Object.assign(s, { knap: ja, holdFra: k.ur(), slipVed: højst ? k.ur() + højst : Infinity });
    k.tegnIgen();
  }
  function vælg(id) {
    if (s.valgt === id && k.lab()) id = null; // i laboratoriet tømmer det samme pulver pladen igen
    else if (s.valgt === id && !s.m.låst) return;
    Object.assign(s, { valgt: id, m: id ? nyMåling(prøve(id).tal, k.lab() ? lodVægt(prøve(id).tal) : 1) : null, hæld: 0, hånd: null, knap: false, ude: 0, inde: 0, venter: 0 });
    lyd.klik();
    k.sig(k.tekster.svar?.[!id ? 'tom' : vægt() > 1 ? vægt() : 'løber']);
    opdater();
    k.tegnIgen();
  }
  function opdater() {
    const næste = k.lab() ? null : TURENS.find((p) => !(p.id in s.tal));
    for (const b of knapper ?? []) {
      const id = b.dataset.proeve;
      b.setAttribute('aria-pressed', String(s.valgt === id));
      b.lastChild.textContent = s.tal[id] ?? '';
      b.classList.toggle('cu-naeste', id === næste?.id && (!s.valgt || s.m.låst));
    }
    sænk?.setAttribute('aria-disabled', String(!s.valgt || s.m.låst));
  }
  function lås() {
    s.tal[s.valgt] = s.m.tal * vægt();
    Object.assign(s, { låstVed: k.ur(), knap: false, hånd: null });
    lyd.tændes();
    k.sig(prøve(s.valgt).linje);
    opdater();
  }

  function glid(dt) {
    if (s.auto && (!s.valgt || (s.m.låst && k.ur() - s.låstVed > 0.3))) { // "Vis mig": det næste, der mangler
      const næste = TURENS.find((p) => !(p.id in s.tal));
      if (næste) vælg(næste.id);
      else s.auto = false;
    }
    if (s.knap && k.ur() >= s.slipVed) s.knap = false;
    const m = s.m, hurtig = s.auto ? VISER : 1;
    if (m && s.hæld < 1) s.hæld = rolig ? 1 : Math.min(1, s.hæld + dt * hurtig / HÆLDES);
    if (m && s.hæld === 1 && !m.låst) {
      for (let rest = dt * hurtig; rest > 1e-6; rest -= 0.02) {
        const d = Math.min(0.02, rest);
        målSkridt(m, d, s.hånd ? s.ønske : s.knap || s.auto ? roligHånd(m, d) : null);
      }
      if (m.låst) lås();
      else vinke(dt);
    }
    // Det, man ser: pletten er et lille spejls lys, så den svinger blødt på plads, og loddet glider op igen
    const xm = m ? m.x : 0, dm = m ? m.d : 0, blød = (a, b, tid) => (rolig || Math.abs(a - b) < 0.01 ? b : b + (a - b) * Math.exp(-dt / tid));
    s.x = blød(s.x, xm, 0.09);
    s.d = blød(s.d, dm, s.hånd || s.knap ? 0.03 : 0.12);
    s.ring = blød(s.ring, fri() ? 1 : 0, 0.07); // navnet "Loddet" gør plads til den lyseblå ring
    const løber = Boolean(m && !m.låst);
    if (rolig) return s.auto || (løber && (s.hånd !== null || s.knap || m.hjælper || m.x < KANT - 0.01));
    return løber || s.auto || s.x !== xm || s.d !== dm || k.ur() - s.låstVed < 1.6;
  }
  // Vink, når pletten har været helt ude i siden længe (stilguiden B5)
  function vinke(dt) {
    const m = s.m, holder = s.hånd !== null;
    s.ude = holder && m.x > KANT * 0.94 ? s.ude + dt : 0;
    s.inde = holder && m.x < -KANT * 0.94 ? s.inde + dt : 0;
    s.venter = holder || s.knap || s.auto || m.hjælper ? 0 : s.venter + dt;
    if (s.ude > 1.1) k.vink('langsom');
    else if (s.inde > 0.8) k.vink('hurtig');
    else if (s.venter > 4) k.vink('lod');
  }

  // ---------- Tegningen ----------
  function måleren(p) {
    const { skala: a, plade: q, kasse: c, bund, top, lod, tråd } = p, m = s.m, blæk = rgb(BLÆK);
    const pr = s.valgt ? prøve(s.valgt) : null;
    // Farven kommer først, når måleren har vist, at pulveret stråler
    const vist = pr ? (s.tal[pr.id] ? 1 : klem((m.x + m.d) / 5, 0, 1)) : 0, styrke = pr ? Math.min(1, 0.35 + 0.65 * pr.tal / RENT_URAN) : 0; // meget stærke prøver får flere prikker, men ikke et større skær
    g.strokeStyle = blæk;
    g.fillStyle = blæk;
    // Bordet
    g.lineWidth = 1.8;
    vej([[p.W * 0.015, bund], [p.lineal - 14, bund]]);
    g.stroke();
    // Ledningerne: fra den øverste plade til måleren og fra loddets kvarts bag om skalaen til måleren
    const yo = q.y - q.gab, spejl = [c.x, c.y - c.h * 0.36];
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(q.x + q.r, yo);
    g.bezierCurveTo(q.x + q.r + 26, yo, c.x - c.b, c.y + 4, c.x - c.b / 2, c.y + 4);
    g.moveTo(lod - 5, top + 22);
    g.arcTo(tråd, top + 22, tråd, top + 60, 10);
    g.arcTo(tråd, c.y + 4, c.x, c.y + 4, 8);
    g.lineTo(c.x + c.b / 2, c.y + 4);
    g.stroke();
    // Lyset fra det lille spejl til pletten
    const px = a.x + a.b * klem(s.x + (rolig || !m || m.låst ? 0 : 0.05 * Math.sin(k.ur() * 23)), -KANT, KANT) / KANT;
    const f = g.createLinearGradient(...spejl, px, a.y);
    f.addColorStop(0, 'rgba(214, 170, 60, 0.5)');
    f.addColorStop(1, 'rgba(214, 170, 60, 0.14)');
    vej([spejl, [px - 8, a.y + 12], [px + 8, a.y + 12]], true);
    g.fillStyle = f;
    g.fill();
    // Kassen med spejlet
    g.beginPath();
    g.roundRect(c.x - c.b / 2, c.y - c.h / 2, c.b, c.h, 4);
    g.fillStyle = rgb(PAPIR);
    g.fill();
    g.strokeStyle = blæk;
    g.lineWidth = 1.6;
    g.stroke();
    g.save();
    g.translate(...spejl);
    g.rotate(klem(s.x / KANT, -1, 1) * 0.35);
    g.beginPath();
    g.ellipse(0, 0, 9, 4, 0, 0, 2 * Math.PI);
    g.fillStyle = rgb([255, 250, 232]);
    g.fill();
    g.lineWidth = 1.3;
    g.stroke();
    g.restore();
    // Skalaen: en mørk strimmel med nul i midten
    g.beginPath();
    g.roundRect(a.x - a.b - 12, a.y - 12, 2 * a.b + 24, 24, 5);
    g.fillStyle = rgb(NAT);
    g.fill();
    g.strokeStyle = rgb([200, 194, 178], 0.7);
    for (let i = -KANT; i <= KANT; i++) { const x = a.x + a.b * i / KANT; g.lineWidth = i ? 1 : 2.4; vej([[x, a.y + (i ? 5 : -11)], [x, a.y + 11]]); g.stroke(); }
    g.save();
    g.beginPath();
    g.rect(a.x - a.b - 40, a.y - 30, 2 * a.b + 80, 60);
    g.clip();
    skær(px, a.y, 30, LYS, 0.85);
    g.restore();
    g.beginPath();
    g.ellipse(px, a.y, 5.5, 9, 0, 0, 2 * Math.PI);
    g.fillStyle = '#fffbe6';
    g.fill();
    const str = p.smal ? 14 : p.stor ? 18 : 16;
    tekst('0', a.x, a.y + 25, { str: str + 2, fed: true });
    tekst(skilte.plet, a.x - a.b - 8, a.y + 25, { str: p.smal ? 13 : str - 1, align: 'left' });
    // Pladerne på deres fod
    g.strokeStyle = blæk;
    g.lineWidth = 1.4;
    vej([[q.x, bund], [q.x, q.y]]);
    g.stroke();
    vej([[q.x - q.r - 12, bund], [q.x - q.r - 12, yo], [q.x - q.r, yo]]);
    g.stroke();
    if (vist > 0) skær(q.x, q.y - 6, q.r * (0.8 + 0.7 * styrke), STRÅL, 0.75 * vist * styrke);
    const skive = (y) => { g.beginPath(); g.ellipse(q.x, y, q.r, q.r * 0.15, 0, 0, 2 * Math.PI); g.fillStyle = rgb(PAPIR); g.fill(); g.lineWidth = 1.7; g.stroke(); };
    skive(q.y);
    if (pr) { // bunken, og korn, der drysser ned
      const h = glat(0.2, 1, s.hæld), b = q.r * 0.66 * h, ph = q.r * 0.24 * h * (pr.lag ?? 1);
      g.beginPath();
      g.moveTo(q.x - b, q.y);
      g.quadraticCurveTo(q.x - b * 0.35, q.y - ph, q.x, q.y - ph * 1.15);
      g.quadraticCurveTo(q.x + b * 0.35, q.y - ph, q.x + b, q.y);
      g.quadraticCurveTo(q.x, q.y + q.r * 0.1, q.x - b, q.y);
      g.fillStyle = rgb(bland([206, 198, 180], pr.farve, vist)); // pulverets egen farve. Det grønne skær er strålingen
      g.fill();
      g.lineWidth = 1.2;
      g.stroke();
      if (s.hæld < 1) for (let i = 0; i < 14; i++) { const t = (s.hæld * 1.5 + i * 0.071) % 1; cirkel(q.x + q.r * 0.5 * (1 - t) + Math.sin(i * 5) * 9, yo + 8 + (q.y - yo - 14) * t, 1.6); g.fillStyle = blæk; g.fill(); }
      // Det, der får luften til at lede: små prikker mellem pladerne, og mærket, der siger, at det er tegnet (drejebogen afsnit 3)
      if (vist > 0) {
        const antal = Math.round(3 + 15 * pr.tal / RENT_URAN);
        for (let i = 0; i < antal; i++) {
          const t = rolig ? (i * 0.37) % 1 : (i * 0.37 + k.ur() * 0.55) % 1, xx = q.x + q.r * 0.82 * Math.sin(i * 2.4 + 0.5);
          cirkel(xx, q.y - 9 - (q.gab - 16) * t, p.smal ? 1.6 : 2.3);
          g.fillStyle = rgb(bland(STRÅL, BLÆK, 0.25), vist * Math.sin(Math.PI * t));
          g.fill();
        }
        tekst(p.smal ? skilte.tegnetKort : skilte.tegnet, p.W * 0.015, bund + 37, { str: p.smal ? 13 : str - 2, align: 'left', a: vist });
      }
      tekst(pr.navn, q.x, bund + 17, { str, fed: true });
    }
    g.strokeStyle = blæk;
    skive(yo);
  }

  function loddet(p) {
    const { lod: x, top, y0, u, lh, lineal: rx } = p, y = y0 + s.d * u, m = s.m, blæk = rgb(BLÆK);
    // Linealen ved siden af snoren
    g.strokeStyle = rgb(BLÆK, 0.55);
    g.lineWidth = 1;
    vej([[rx, y0 + lh * 0.55], [rx, y0 + lh * 0.55 + RENT_URAN * u]]);
    g.stroke();
    for (let i = 0; i <= RENT_URAN; i += 2) { vej([[rx, y0 + lh * 0.55 + i * u], [rx - (i % 10 ? 4 : 9), y0 + lh * 0.55 + i * u]]); g.stroke(); }
    // Ophænget, skiven af kvarts og snoren
    g.strokeStyle = blæk;
    g.lineWidth = 2;
    vej([[x - 22, top + 9], [x + 22, top + 9]]);
    g.stroke();
    g.beginPath();
    g.rect(x - 5, top + 9, 10, 22);
    g.fillStyle = rgb([226, 230, 232]);
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
    vej([[x, top + 31], [x, y]]);
    g.stroke();
    // Loddet
    const b = lh * 0.46, form = (e = 0) => { g.beginPath(); g.moveTo(x - b * 0.7 - e, y + lh * 0.24 - e); g.lineTo(x + b * 0.7 + e, y + lh * 0.24 - e); g.lineTo(x + b + e, y + lh + e); g.lineTo(x - b - e, y + lh + e); g.closePath(); };
    cirkel(x, y + lh * 0.12, lh * 0.12);
    g.stroke();
    form();
    g.fillStyle = blæk;
    g.fill();
    if (vægt() === 1) { // et genskin. På de tunge lodder står vægten
      vej([[x - b * 0.45, y + lh * 0.38], [x - b * 0.6, y + lh * 0.86]]);
      g.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      g.lineWidth = 2;
      g.stroke();
    }
    if (fri()) {
      blå((e) => cirkel(x, y + lh * 0.55, lh * 0.86 + e));
      const v = rolig ? 0 : 3 * Math.sin(k.ur() * 4); // pilene ned
      for (const i of [0, 1]) { vej([[x - 7, y + lh * 1.62 + i * 8 + v], [x, y + lh * 1.62 + 6 + i * 8 + v], [x + 7, y + lh * 1.62 + i * 8 + v]]); g.strokeStyle = rgb([15, 86, 120]); g.lineWidth = 3; g.stroke(); }
    }
    if (vægt() > 1) tekst(`×${vægt()}`, x, y + lh * 0.65, { str: lh * 0.42, fed: true, farve: PAPIR, kant: null });
    tekst(p.smal || vægt() === 1 ? skilte.lod : `${skilte.lod} ×${vægt()}`, x + lh * (0.46 + 0.4 * s.ring) + 5 + 3 * s.ring, y + lh * 0.6, { str: p.smal ? 13 : p.stor ? 17 : 15, align: 'left', a: (p.smal ? 1 - glat(p.bund - 4, p.bund + 6, y + lh * 0.6) : 1) * (p.lab && p.cb < 21.5 ? glat(20, 32, Math.abs(y + lh * 0.6 - (p.bund - RENT_URAN * p.ub))) : 1) }); // helt i bund på telefonen står "Salt" der, og i laboratoriet viger det for "rent uran"
    // Uret: én omgang er én måling
    const ur = [x + (p.smal ? 34 : 46), top + 21], r = p.smal ? 13 : 17, t = m ? m.t / UR : 0;
    cirkel(...ur, r);
    g.fillStyle = rgb(PAPIR);
    g.fill();
    if (t > 0) { g.beginPath(); g.moveTo(...ur); g.arc(...ur, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * t); g.closePath(); g.fillStyle = rgb(BLÆK, 0.22); g.fill(); }
    cirkel(...ur, r);
    g.strokeStyle = blæk;
    g.lineWidth = 1.6;
    g.stroke();
    const v = -Math.PI / 2 + 2 * Math.PI * t;
    vej([ur, [ur[0] + Math.cos(v) * r * 0.78, ur[1] + Math.sin(v) * r * 0.78]]);
    g.stroke();
    vej([[ur[0], ur[1] - r], [ur[0], ur[1] - r - 4]]);
    g.lineWidth = 3;
    g.stroke();
  }

  // Så stor en del af prøvens vægt er uran
  function andel(q, x, y, r) {
    cirkel(x, y, r);
    g.fillStyle = rgb(PAPIR);
    g.fill();
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * q.uran);
    g.closePath();
    g.fillStyle = rgb(BLÆK);
    g.fill();
    cirkel(x, y, r);
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.3;
    g.stroke();
  }
  // I laboratoriet er der 12 smalle søjler uden navne (navnet og tallet står på knappen), og en lille pil peger på den valgte.
  // Er der ikke ca. 22 px til hver, har kun den valgte tal og cirkel
  function søjlerne(p) {
    const { graf: [x0, x1], bund, ub: u, cb, lab } = p, sb = cb * (lab ? 0.7 : 0.54), str = p.smal ? 13 : p.stor ? 17 : 15, alle = !lab || cb >= 21.5;
    const vis = (q) => q.id in s.tal && (alle || s.valgt === q.id);
    mine().forEach((q, i) => {
      const x = x0 + cb * (i + 0.5), nu = s.valgt === q.id && !s.m.låst, har = q.id in s.tal, h = (har ? q.tal : nu ? s.d * vægt() : 0) * u;
      if (har) {
        const frisk = s.valgt === q.id && !rolig ? 1 - klem((k.ur() - s.låstVed) / 0.9, 0, 1) : 0;
        if (frisk > 0) skær(x, bund - h, Math.max(26, cb * 0.9), STRÅL, 0.8 * frisk);
        const f = g.createLinearGradient(0, bund - h, 0, bund);
        f.addColorStop(0, rgb(bland(STRÅL, [255, 255, 255], 0.5 * frisk)));
        f.addColorStop(1, rgb(bland(STRÅL, PAPIR, 0.35)));
        g.fillStyle = f;
        g.fillRect(x - sb / 2, bund - h, sb, h);
      }
      if (h > 1) { g.strokeStyle = rgb(BLÆK); g.lineWidth = sb < 12 ? 1 : 1.5; if (!har) g.setLineDash([4, 4]); g.strokeRect(x - sb / 2, bund - h, sb, h); g.setLineDash([]); }
      if (!lab) tekst(p.smal ? q.mini : q.kort, x, bund + 16, { str, a: har || nu ? 1 : 0.55 });
      else if (s.valgt === q.id) { vej([[x, bund + 5], [x - 6, bund + 14], [x + 6, bund + 14]], true); g.fillStyle = rgb(BLÆK); g.fill(); }
      if (vis(q) && typeof q.uran === 'number') andel(q, x, bund + (lab ? 27 : 37), p.smal ? 7 : 9);
    });
    if (mine().some((q) => vis(q) && typeof q.uran === 'number')) tekst(skilte.andel, x0 - 4, bund + (lab ? 27 : 37), { str: p.smal ? 13 : str - 1, align: 'right' }); // cirklerne viser, hvor meget af prøven der er uran
    g.strokeStyle = rgb(BLÆK);
    g.lineWidth = 1.8;
    vej([[x0, bund], [x1, bund]]);
    g.stroke();
    if (lab || 'uran' in s.tal) {
      const y = bund - RENT_URAN * u;
      g.setLineDash([7, 5]);
      g.lineWidth = 1.5;
      vej([[x0, y], [x1, y]]);
      g.stroke();
      g.setLineDash([]);
      // I laboratoriet står navnet til venstre for søjlerne i to linjer, så det ikke dækker et tal eller en søjle, der går over stregen
      if (lab) skilte.rent.split(' ').forEach((o, i) => tekst(o, x0 - 5, y - 8 + 16 * i, { str: str - (p.smal ? 0 : 1), align: 'right', fed: true }));
      else tekst(skilte.rent, x0 + 2, y - 11, { str, align: 'left', fed: true });
    }
    // Tallene til sidst, så hverken en nabosøjle eller stregen går hen over dem
    mine().forEach((q, i) => { if (vis(q)) tekst(String(q.tal), x0 + cb * (i + 0.5), bund - q.tal * u - (lab ? 11 : klem(u * 1.6, 13, 20)), { str: lab ? (p.smal ? 16 : klem(cb * 0.72, 16, 20)) : klem(u * 2.7, 21, 32), fed: true }); });
  }
  function tegn() { const p = geo(); måleren(p); søjlerne(p); loddet(p); }

  // ---------- Fingeren ----------
  const vedLoddet = (x, p) => Math.abs(x - p.lod) < Math.max(44, p.W * 0.075);
  const over = (x) => Boolean(s.m && !s.m.låst && vedLoddet(x, geo()));
  function ned(x, y) {
    const p = geo();
    if (!s.valgt || s.m.låst) { if (!s.valgt) k.vink('pulver'); return false; }
    if (!vedLoddet(x, p)) { k.vink('lod'); return false; }
    s.auto = false;
    s.hånd = { y0: y, d0: s.m.d };
    s.ønske = s.m.d;
    return true;
  }
  const flyt = (x, y) => { if (s.hånd) s.ønske = s.hånd.d0 + (y - s.hånd.y0) / geo().u; };
  const op = () => { s.hånd = null; };

  return {
    start, glid, tegn, over, ned, flyt, op,
    slut() { s.hånd = null; s.knap = s.auto = false; knapper = sænk = null; },
    knapper: () => [],
    færdig: () => TURENS.every((p) => p.id in s.tal) && (rolig || k.ur() - s.låstVed > 1), // med rolig står uret stille bagefter
    mærke: 'Tre pulvere målt',
    visMig: () => { if (TURENS.some((p) => !(p.id in s.tal))) s.auto = true; },
    tilstand: () => {
      const p = geo();
      return { valgt: s.valgt, tal: { ...s.tal }, x: s.m?.x ?? 0, d: s.m?.d ?? 0, t: s.m?.t ?? 0, god: s.m?.god ?? 0, hjælper: Boolean(s.m?.hjælper), låst: Boolean(s.m?.låst), hæld: s.hæld, enhed: p.u, lod: [p.lod, p.y0 + s.d * p.u + p.lh * 0.6], lodH: p.lh, skala: { ...p.skala }, graf: p.graf, bund: p.bund, vægt: vægt(), akse: p.ub, søjler: mine().map((q, i) => p.graf[0] + p.cb * (i + 0.5)) };
    },
  };
}
