// Puslespillet i "Stå på månerne" (spor Måner L2, docs/drejebog-maaner-landing.md afsnit 5-7, trin 2): Galileos billede
// af Conamara (europa-pusle.jpg, data i PUSLE i js/data/maaner/staamaaner.js) ligger som et lag over scenen, præcis over
// landskabet, som kameraet ser lige ned på (js/maaner/staamaaner.js giver laget dets plads på skærmen hvert billede).
//
// Faserne: 'billede' (Galileos billede, som det blev taget) → 'ud' (tre stykker af den stribede flage bliver gule, løfter
// sig og glider ud i det rodede felt, hvor de drejer, ca. 1,4 s) → 'spil' (man trækker dem tilbage: en gul ring på
// flagen, man tager fat i, og en stiplet kant, hvor den skal hen. Inden for PUSLE.fang px falder den selv på plads, og jo
// tættere den kommer, jo mere drejer den tilbage) → 'lagt' (de gamle dobbeltrygge lyser op hen over flagerne).
// Tastatur: hver flage har en knap (Tab), pilene flytter den, og Enter lægger den på plads, når den er tæt på.
// Hullerne efter flagerne er fyldt med det rodede felt længere mod øst (PUSLE.fyld), og flagerne kaster en skygge mod
// vest (Solen stod lavt i øst, da billedet blev taget). Det er tegnet af os, og det står i laget.

import { PUSLE, TEKST } from '../data/maaner/staamaaner.js';

const UD_TID = 1.4; // s: flagerne glider ud
const PÅ_TID = 0.28; // s: en flage falder på plads
const RYG_TID = 1.6; // s: ryggene lyser op
const GUL = '255, 214, 74';

// Midten (tyngdepunktet) af en polygon
function midten(p) {
  let a = 0, x = 0, y = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
    const k = x0 * y1 - x1 * y0;
    a += k;
    x += (x0 + x1) * k;
    y += (y0 + y1) * k;
  }
  return [x / (3 * a), y / (3 * a)];
}
function inde(p, x, y) {
  let ja = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ja = !ja;
  }
  return ja;
}
const glat = (t) => t * t * (3 - 2 * t);
const klem = (x) => Math.min(1, Math.max(0, x));

// forælder: det element, laget står i (scenens vindue). mappe: billedernes mappe (URL). rolig: "reducer bevægelse".
// vedLagt(nr): en flage er lagt på plads. vedForbi(): man slap en flage langt fra dens plads (et vink).
export function lavPuslespil({ forælder, mappe, rolig = false, vedLagt = () => {}, vedForbi = () => {} }) {
  const [B, H] = PUSLE.px;
  const el = document.createElement('div');
  el.className = 'maane-pusle';
  el.hidden = true;
  const lærred = document.createElement('canvas');
  lærred.setAttribute('aria-hidden', 'true');
  const skilt = document.createElement('p');
  skilt.className = 'maane-pusle-tekst';
  skilt.textContent = TEKST.billede;
  el.append(lærred, skilt);
  forælder.append(el);
  let g = lærred.getContext('2d');
  // Det, der står stille (billedet, hullerne og de stiplede kanter), og målestokken for sig: tegnes kun, når det ændrer
  // sig, og kopieres ind under og over flagerne. Før blev det hele med skygger tegnet i hvert billede, fordi ringene
  // pulserer, mens grafikkortet også tegnede isen (Tab A11, 28. december 2026).
  const lag = { bag: document.createElement('canvas'), skala: document.createElement('canvas'), nøgle: '', skalaNøgle: '' };

  const billede = new Image();
  let hentet = false;
  billede.onload = () => { hentet = true; snavset = true; };
  billede.src = new URL(PUSLE.fil, mappe).href;

  const flager = PUSLE.flager.map((f, nr) => {
    const c = midten(f.poly);
    const knap = document.createElement('button');
    knap.className = 'maane-pusle-flage';
    knap.type = 'button';
    knap.setAttribute('aria-label', `Gul flage ${nr + 1}. Flyt med pilene, Enter lægger den på plads.`);
    knap.tabIndex = -1;
    el.append(knap);
    return { nr, poly: f.poly, c, fra: f.fra, x: c[0], y: c[1], v: 0, lagt: true, glimt: 0, anim: null, knap };
  });
  let fase = 'billede';
  let udT = 0;
  let rygT = 0;
  let tid = 0;
  let snavset = true;
  let træk = null; // { f, dx, dy, id }
  let valgt = null; // flagen med fokus (tastaturet)
  const rect = { left: 0, top: 0, width: 0, height: 0 };

  // Skalaen fra billedets punkter til lærredets pixel (css-px)
  const sx = () => rect.width / B;
  const sy = () => rect.height / H;
  const css = (px) => px / ((sx() + sy()) / 2); // css-px til billedets punkter

  function sætPlads(r) {
    if (Math.abs(r.left - rect.left) < 0.25 && Math.abs(r.top - rect.top) < 0.25 && Math.abs(r.width - rect.width) < 0.25 && Math.abs(r.height - rect.height) < 0.25) return;
    Object.assign(rect, r);
    Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (lærred.width !== w || lærred.height !== h) { lærred.width = w; lærred.height = h; }
    snavset = true;
  }

  // Afstanden fra flagen til dens plads (css-px)
  const afstand = (f) => Math.hypot((f.x - f.c[0]) * sx(), (f.y - f.c[1]) * sy());
  // Jo tættere på pladsen, jo mere er flagen drejet tilbage (inden for ca. 170 px)
  const vinkelVed = (f) => f.fra[2] * glat(klem((afstand(f) - 20) / 150));

  function tegnPoly(p) {
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  }
  // Hullet efter en flage: det rodede felt, en mørk skygge langs kanten mod øst (flagen øst for hullet skygger ind i
  // det) og en lys kant mod vest (kanten af flagen vest for hullet vender mod Solen)
  function tegnHul(f, a) {
    g.save();
    tegnPoly(f.poly);
    g.clip();
    g.globalAlpha = a;
    g.drawImage(billede, -PUSLE.fyld[0], -PUSLE.fyld[1], B, H);
    g.fillStyle = 'rgba(0, 0, 0, 0.12)';
    g.fillRect(0, 0, B, H);
    const p = f.poly;
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
      const l = Math.hypot(x1 - x0, y1 - y0);
      const nx = (y1 - y0) / l; // (polygonerne går med uret i billedet, så (dy, -dx) peger ud af hullet)
      g.lineWidth = nx > 0.25 ? 7 : 2;
      g.strokeStyle = nx > 0.25 ? `rgba(0, 0, 0, ${0.55 * nx})` : nx < -0.25 ? `rgba(255, 255, 255, ${0.5 * -nx})` : 'rgba(0,0,0,0)';
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    g.restore();
  }
  function tegnFlage(f, gul) {
    // Skyggen mod vest (i billedets retninger, ikke drejet med flagen)
    g.save();
    g.translate(f.x - 6, f.y + 1.5);
    g.rotate((f.v * Math.PI) / 180);
    g.translate(-f.c[0], -f.c[1]);
    tegnPoly(f.poly);
    g.fillStyle = `rgba(0, 0, 0, ${0.5 * gul})`;
    g.fill();
    g.restore();
    g.save();
    g.translate(f.x, f.y);
    g.rotate((f.v * Math.PI) / 180);
    g.translate(-f.c[0], -f.c[1]);
    tegnPoly(f.poly);
    g.save();
    g.clip();
    g.drawImage(billede, 0, 0, B, H);
    g.fillStyle = `rgba(${GUL}, ${0.3 * gul})`;
    g.fill();
    g.restore();
    g.lineJoin = 'round';
    g.lineWidth = css(2.2);
    g.strokeStyle = `rgba(${GUL}, ${0.95 * gul})`;
    g.stroke();
    g.restore();
  }
  function tegnRing(f) {
    const puls = 0.5 + 0.5 * Math.sin(tid * 4 + f.nr);
    const r = css(15 + 2 * puls);
    g.beginPath();
    g.arc(f.x, f.y, r, 0, Math.PI * 2);
    g.lineWidth = css(5);
    g.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    g.stroke();
    g.lineWidth = css(3);
    g.strokeStyle = `rgba(${GUL}, ${f === valgt ? 1 : 0.92})`;
    g.stroke();
    if (f === valgt) {
      g.beginPath();
      g.arc(f.x, f.y, r + css(6), 0, Math.PI * 2);
      g.lineWidth = css(2);
      g.strokeStyle = 'rgba(160, 225, 255, 0.95)';
      g.stroke();
    }
  }
  function tegnRygge(t) {
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const r of PUSLE.rygge) {
      // Linjen tegnes frem fra den ene ende (t: 0-1)
      let l = 0;
      const dele = r.slice(1).map((p, i) => { const d = Math.hypot(p[0] - r[i][0], p[1] - r[i][1]); l += d; return d; });
      let rest = l * t;
      g.beginPath();
      g.moveTo(r[0][0], r[0][1]);
      for (let i = 1; i < r.length && rest > 0; i++) {
        const u = Math.min(1, rest / dele[i - 1]);
        g.lineTo(r[i - 1][0] + (r[i][0] - r[i - 1][0]) * u, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * u);
        rest -= dele[i - 1];
      }
      g.shadowColor = 'rgba(150, 230, 255, 0.95)';
      g.shadowBlur = 10;
      g.lineWidth = css(4);
      g.strokeStyle = 'rgba(190, 240, 255, 0.85)';
      g.stroke();
    }
    g.restore();
  }
  function tegnSkala() {
    // 5 km i billedets nederste venstre hjørne
    const l = 5 / PUSLE.km;
    const x = css(12), y = H - css(14);
    g.save();
    g.lineWidth = css(3);
    g.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    g.shadowColor = 'rgba(0, 0, 0, 0.9)';
    g.shadowBlur = 4;
    g.beginPath();
    g.moveTo(x, y - css(5));
    g.lineTo(x, y);
    g.lineTo(x + l, y);
    g.lineTo(x + l, y - css(5));
    g.stroke();
    g.font = `700 ${css(13)}px system-ui, sans-serif`;
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.fillText('5 km', x + l / 2, y - css(7));
    g.restore();
  }
  // Tegn med hvad() i lærredet c (samme størrelse og skala som det, der ses)
  function iLag(c, hvad) {
    const dpr = lærred.width / Math.max(1, rect.width);
    const før = g;
    if (c !== lærred && (c.width !== lærred.width || c.height !== lærred.height)) { c.width = lærred.width; c.height = lærred.height; }
    g = c.getContext('2d');
    g.setTransform(sx() * dpr, 0, 0, sy() * dpr, 0, 0);
    g.clearRect(0, 0, B, H);
    hvad();
    g = før;
  }
  function kopi(c) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c, 0, 0);
    g.restore();
  }
  function tegn() {
    snavset = false;
    if (!hentet) { iLag(lærred, () => {}); return; }
    const ude = fase === 'ud' ? glat(klem(udT / (UD_TID * 0.35))) : 1;
    const str = `${lærred.width}|${lærred.height}|${rect.width}|${rect.height}`;
    const nøgle = `${str}|${fase}|${ude}|${flager.map((f) => (!f.lagt || f.anim ? 1 : 0)).join('')}`;
    if (nøgle !== lag.nøgle) { lag.nøgle = nøgle; iLag(lag.bag, () => tegnBag(ude)); }
    if (str !== lag.skalaNøgle) { lag.skalaNøgle = str; iLag(lag.skala, tegnSkala); }
    iLag(lærred, tegnForan);
  }
  function tegnBag(ude) {
    g.drawImage(billede, 0, 0, B, H);
    for (const f of flager) if (!f.lagt || f.anim) tegnHul(f, fase === 'ud' ? ude : 1);
    if (fase === 'spil') {
      g.save();
      g.setLineDash([css(7), css(5)]);
      g.lineWidth = css(2);
      for (const f of flager) {
        if (f.lagt) continue;
        tegnPoly(f.poly);
        g.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        g.lineWidth = css(4);
        g.stroke();
        g.strokeStyle = `rgba(${GUL}, 0.95)`;
        g.lineWidth = css(2);
        g.stroke();
      }
      g.restore();
    }
  }
  function tegnForan() {
    kopi(lag.bag);
    for (const f of flager) if (!f.lagt || f.anim) tegnFlage(f, f.anim ? 1 - f.anim.t : fase === 'ud' ? glat(klem(udT / 0.4)) : 1);
    // Et glimt, når en flage falder på plads
    for (const f of flager) {
      if (f.glimt <= 0) continue;
      g.save();
      tegnPoly(f.poly);
      g.lineWidth = css(3);
      g.strokeStyle = `rgba(200, 245, 255, ${f.glimt})`;
      g.shadowColor = 'rgba(150, 230, 255, 1)';
      g.shadowBlur = 12;
      g.stroke();
      g.restore();
    }
    if (fase === 'spil') for (const f of flager) if (!f.lagt && !f.anim) tegnRing(f);
    if (fase === 'lagt') tegnRygge(glat(klem(rygT / RYG_TID)));
    kopi(lag.skala);
  }

  // ---------- Fingeren og musen ----------
  function iBilledet(h) {
    const r = lærred.getBoundingClientRect();
    return [((h.clientX - r.left) / r.width) * B, ((h.clientY - r.top) / r.height) * H];
  }
  // Flagen under punktet (ringen tæller lidt bredere, så den er let at ramme med en finger)
  function flageVed(x, y) {
    for (const f of [...flager].reverse()) {
      if (f.lagt || f.anim) continue;
      if (Math.hypot(x - f.x, y - f.y) < css(28)) return f;
      const a = (-f.v * Math.PI) / 180;
      const dx = x - f.x, dy = y - f.y;
      if (inde(f.poly, f.c[0] + dx * Math.cos(a) - dy * Math.sin(a), f.c[1] + dx * Math.sin(a) + dy * Math.cos(a))) return f;
    }
    return null;
  }
  function ned(h) {
    if (fase !== 'spil') return;
    const [x, y] = iBilledet(h);
    const f = flageVed(x, y);
    if (!f) return;
    h.preventDefault();
    h.stopPropagation();
    træk = { f, dx: f.x - x, dy: f.y - y, id: h.pointerId };
    lærred.setPointerCapture?.(h.pointerId);
    valgt = f;
    snavset = true;
  }
  function flyt(h) {
    if (!træk || h.pointerId !== træk.id) return;
    const [x, y] = iBilledet(h);
    const f = træk.f;
    f.x = Math.min(B, Math.max(0, x + træk.dx));
    f.y = Math.min(H, Math.max(0, y + træk.dy));
    f.v = vinkelVed(f);
    snavset = true;
  }
  function op(h) {
    if (!træk || h.pointerId !== træk.id) return;
    const f = træk.f;
    træk = null;
    if (!prøvLæg(f) && afstand(f) > 60) vedForbi();
  }
  // Tæt nok på: flagen glider på plads og drejer rigtigt
  function prøvLæg(f) {
    if (afstand(f) > PUSLE.fang) return false;
    f.anim = { t: 0, x: f.x, y: f.y, v: f.v };
    f.knap.tabIndex = -1;
    if (rolig) slutLæg(f);
    return true;
  }
  function slutLæg(f) {
    Object.assign(f, { x: f.c[0], y: f.c[1], v: 0, anim: null, lagt: true, glimt: 1 });
    if (valgt === f) valgt = null;
    snavset = true;
    vedLagt(f.nr);
    if (flager.every((x) => x.lagt)) {
      fase = 'lagt';
      rygT = rolig ? RYG_TID : 0;
      skilt.textContent = TEKST.billede;
      el.classList.remove('spiller');
    }
  }
  lærred.addEventListener('pointerdown', ned);
  lærred.addEventListener('pointermove', flyt);
  lærred.addEventListener('pointerup', op);
  lærred.addEventListener('pointercancel', op);
  // Tastaturet: pilene flytter den valgte flage 12 px (med Shift 3 px), Enter lægger den, hvis den er tæt på
  for (const f of flager) {
    f.knap.addEventListener('focus', () => { valgt = f; snavset = true; });
    f.knap.addEventListener('blur', () => { if (valgt === f) valgt = null; snavset = true; });
    f.knap.addEventListener('keydown', (h) => {
      const skridt = css(h.shiftKey ? 3 : 12);
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[h.key];
      if (d) {
        h.preventDefault();
        f.x = Math.min(B, Math.max(0, f.x + d[0] * skridt));
        f.y = Math.min(H, Math.max(0, f.y + d[1] * skridt));
        f.v = vinkelVed(f);
        snavset = true;
        prøvLæg(f);
      } else if (h.key === 'Enter' || h.key === ' ') {
        h.preventDefault();
        if (!prøvLæg(f)) vedForbi();
      }
    });
  }

  return {
    el,
    get fase() { return fase; },
    get hentet() { return hentet; },
    get lagt() { return flager.every((f) => f.lagt && !f.anim) && fase === 'lagt'; },
    get antalLagt() { return flager.filter((f) => f.lagt).length; },
    sætPlads,
    vis(til) {
      el.hidden = false;
      el.classList.toggle('vist', til);
      if (!til) el.classList.remove('spiller');
    },
    // Galileos billede, som det blev taget (alle flager hjemme)
    nulstil() {
      fase = 'billede';
      for (const f of flager) Object.assign(f, { x: f.c[0], y: f.c[1], v: 0, lagt: true, anim: null, glimt: 0 });
      for (const f of flager) f.knap.tabIndex = -1;
      træk = null;
      valgt = null;
      skilt.textContent = TEKST.billede;
      el.classList.remove('spiller');
      snavset = true;
    },
    // Flagerne bliver gule og glider ud i det rodede felt
    start() {
      if (fase !== 'billede') return;
      fase = 'ud';
      udT = rolig ? UD_TID : 0;
      for (const f of flager) f.lagt = false;
      skilt.textContent = TEKST.flyttet;
      snavset = true;
    },
    // "Vis mig": flagerne glider på plads én ad gangen
    løs() {
      if (fase === 'billede') this.start();
      if (fase === 'ud') udT = UD_TID;
      let forsinkelse = 0;
      for (const f of flager) {
        if (f.lagt) continue;
        f.anim = { t: -forsinkelse, x: f.x, y: f.y, v: f.v };
        forsinkelse += rolig ? 0 : 0.35;
        if (rolig) slutLæg(f);
      }
    },
    opdater(dt) {
      if (el.hidden) return;
      tid += dt;
      if (fase === 'ud') {
        udT += dt;
        const e = glat(klem((udT - 0.25) / (UD_TID - 0.25)));
        for (const f of flager) {
          f.x = f.c[0] + (f.fra[0] - f.c[0]) * e;
          f.y = f.c[1] + (f.fra[1] - f.c[1]) * e;
          f.v = f.fra[2] * e;
        }
        if (udT >= UD_TID) {
          fase = 'spil';
          el.classList.add('spiller');
          for (const f of flager) f.knap.tabIndex = 0;
        }
        snavset = true;
      }
      for (const f of flager) {
        if (f.anim) {
          f.anim.t += dt / PÅ_TID;
          const e = glat(klem(f.anim.t));
          f.x = f.anim.x + (f.c[0] - f.anim.x) * e;
          f.y = f.anim.y + (f.c[1] - f.anim.y) * e;
          f.v = f.anim.v * (1 - e);
          if (f.anim.t >= 1) slutLæg(f);
          snavset = true;
        }
        if (f.glimt > 0) { f.glimt = Math.max(0, f.glimt - dt * 1.6); snavset = true; }
      }
      if (fase === 'lagt' && rygT < RYG_TID + 0.1) { rygT += dt; snavset = true; }
      if (fase === 'spil') snavset = true; // (ringene pulserer)
      if (snavset) tegn();
    },
    // Kun til tests: flagernes afstand til pladsen (css-px) og flyt en flage (billedets punkter)
    test: () => ({ fase, lagt: flager.map((f) => f.lagt), afstand: flager.map((f) => Math.round(afstand(f))), vinkel: flager.map((f) => Math.round(f.v)), hentet, rect: { ...rect }, ryg: rygT }),
    flytTil(nr, x, y) {
      const f = flager[nr];
      f.x = x; f.y = y; f.v = vinkelVed(f);
      snavset = true;
      return prøvLæg(f);
    },
    // Flagens plads og dens ring på skærmen (til tests, der trækker med musen)
    påSkærm(nr) {
      const f = flager[nr];
      const r = lærred.getBoundingClientRect();
      const p = (x, y) => [r.left + (x / B) * r.width, r.top + (y / H) * r.height];
      return { ring: p(f.x, f.y), plads: p(f.c[0], f.c[1]) };
    },
    stop() {
      el.remove();
      billede.onload = null;
      for (const c of [lag.bag, lag.skala]) c.width = c.height = 0; // (hukommelsen med det samme)
    },
  };
}
