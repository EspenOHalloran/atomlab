// "To ure" i Newtons bog (turens trin 4 og et kapitel i laboratoriet, docs/drejebog-newton.md afsnit 5, N3b): To billeder ved
// siden af hinanden. Til venstre falder en sten ned fra et lille tårn, mens et ur går ét sekund. Til højre farer Månen frem,
// mens et ur går ét minut, og falder væk fra den stiplede linje. De to guldstreger er faldene. De stopper i samme højde,
// glider sammen midt i billedet og passer: 4,9 m = 4,9 m.
//
// lavUre({ felt, g, rolig, tekster, mål, klods, tegnIgen, rørt, sig }) bruges af js/bog/newton.js, når s.trin er 'ure', efter
// samme mønster som js/bog/newton-ud.js: start(lab), slut(), glid(dt) (sand, så længe noget bevæger sig), tegn(), slip()
// (trinets knap), visMig(), klar(), færdig(), spol() og tilstand().
//
// Længderne kommer fra stenFald og måneFald i js/data/opdagelser/newton.js, og Månens er regnet ud fra banen og ikke fra tyngden.
//
// Det, tegningen snyder med: De to faldstreger er i samme skala, men Månen (3.474 km bred) og dens vej på ét minut (61 km) er
// tegnet meget for små, ellers kunne et fald på 4,9 m ikke ses (det siger skiltet). Begge ure er 3 sekunder om det, så stenen
// er vist langsomt og Månen hurtigt (det står ved urene). Under gættet står alt stille, og højre side har et "?" og ingen bane,
// for banens ende ville vise svaret.

import { lyd } from '../lyd.js';
import { faldTekst, måneFald, stenFald } from '../data/opdagelser/newton.js';
import { lavMåne } from './newton-ud.js';

const FALD_TID = 3; // sekunder på skærmen, begge ure er om det
const MØDES_FRA = FALD_TID + 0.9; // stregerne står lidt i samme højde, før de glider sammen
const MØDES = MØDES_FRA + 1.3; // her passer de
const FÆRDIG = MØDES + 0.5;
const RO = MØDES + 2.2; // herefter står billedet stille
const TIK = 6; // så mange tik på urene
const STEN_M = stenFald(1), MÅNE_M = måneFald(60);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a + (b - a) * t;
const hop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2); // lidt for stort og så på plads
const TAU = 2 * Math.PI;

export function lavUre({ felt, g, rolig, tekster, mål, klods, tegnIgen, rørt, sig }) {
  const { streger, tekst, sten, skær, pk, F } = klods;
  const a = { t: null, ind: 0, nået: false, lab: false }; // t: sekunder siden "Slip begge" (null: venter), ind: billedet toner frem
  const lærred = felt.querySelector('canvas');
  let navn = null; // lærredets gamle aria-label
  let måne = null;

  // ---------- Billedet ----------
  // L er 4,9 m i px, ens i begge sider. Alt måles fra samme øverste linje (y0)
  function geo() {
    const { W, H } = mål(), k = pk();
    const B = Math.min(W, 860), v = (W - B) / 2, h = v + B, midt = W / 2;
    // lav: Under gættet kan billedet være helt lavt på en lille telefon (121 px). Så er kun det vigtigste med
    const lav = H < 190, ur = lav ? 15 : klem(Math.min(W / 13, H / 9), 20, 40), str = klem(15 * k, 13.5, 19);
    const mr = Math.round(klem(Math.min(B / 24, H / 17), lav ? 9 : 13, 30));
    const y0 = (lav ? 1 : 5) + 2 * ur + Math.max(mr, 12) + (lav ? 0 : 6);
    const L = Math.min(H - y0 - (lav ? 14 : mr + 2.4 * str + 6), 400);
    const plads = 3.5 * str * 1.3; // til "4,9 m" ved siden af stregen
    const tårn = klem(B * 0.13, 38, 92), tx = v + 6 + klem(B * 0.02, 0, 18);
    const xs = Math.min(tx + tårn + plads + 12, midt - 26);
    const x1 = h - plads - 10, x0 = Math.max(midt + mr + 8, x1 - B * 0.34);
    return { lav, W, H, B, v, h, midt, ur, str, mr, y0, L, tårn, tx, xs, x0, x1, bred: 5.5 * k };
  }
  const fald = () => (a.t == null ? 0 : klem(a.t / FALD_TID, 0, 1)); // hvor langt urene er (0-1)
  const sammen = () => (a.t == null ? 0 : glat(MØDES_FRA, MØDES, a.t));
  // Faldstregerne lige nu: x og længden i px
  function linjer(b) {
    const p = fald(), m = sammen();
    return {
      sten: { x: bland(b.xs, b.midt - b.bred / 2, m), l: b.L * stenFald(p) / STEN_M },
      måne: { x: bland(bland(b.x0, b.x1, p), b.midt + b.bred / 2, m), l: b.L * måneFald(60 * p) / STEN_M },
    };
  }

  // ---------- Forløbet ----------
  function start(lab) {
    Object.assign(a, { t: null, ind: rolig ? 1 : 0, nået: false, lab });
    navn ??= lærred.getAttribute('aria-label');
    lærred.setAttribute('aria-label', tekster().alt ?? navn);
  }
  function slut() {
    if (navn != null) lærred.setAttribute('aria-label', navn);
    navn = null;
  }
  const klar = () => a.t == null || a.t >= FÆRDIG;
  function passer() {
    if (a.nået && !a.lab) return;
    a.nået = true;
    if (a.lab) sig(tekster().nået);
  }
  function slip() {
    if (!klar()) return;
    rørt();
    a.t = 0;
    sig(tekster().linje);
    if (rolig) { a.t = RO; lyd.opdaget(); passer(); } else lyd.spring(false);
    tegnIgen();
  }
  function glid(dt) {
    a.ind = Math.min(1, a.ind + dt / 0.6);
    if (a.t == null || a.t >= RO) return a.ind < 1;
    const før = a.t;
    a.t = Math.min(RO, a.t + dt);
    const forbi = (x) => før < x && a.t >= x;
    if (a.t < FALD_TID && Math.floor(før / FALD_TID * TIK) !== Math.floor(a.t / FALD_TID * TIK)) lyd.klik();
    if (forbi(FALD_TID)) lyd.neutron();
    if (forbi(MØDES_FRA)) lyd.sus(1.1);
    if (forbi(MØDES)) lyd.opdaget();
    if (forbi(FÆRDIG)) passer();
    return true;
  }

  // ---------- Tegningen ----------
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); };
  const linje = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  function pil(x, y, v, l = 9) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - Math.cos(v - 0.45) * l, y - Math.sin(v - 0.45) * l);
    g.lineTo(x - Math.cos(v + 0.45) * l, y - Math.sin(v + 0.45) * l);
    g.closePath();
    g.fill();
  }
  // Et lommeur: Viseren går én gang rundt, og det, den har passeret, bliver gyldent. mærker: streger på skiven
  function ur(x, y, r, mærker) {
    const p = fald(), nu = -Math.PI / 2 + p * TAU;
    g.lineCap = 'butt';
    g.strokeStyle = g.fillStyle = F.BLÆK;
    cirkel(x, y, r);
    g.fillStyle = F.PAPIR;
    g.fill();
    if (p > 0) {
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, r - 3, -Math.PI / 2, nu);
      g.closePath();
      g.fillStyle = p >= 1 ? 'rgba(240, 171, 34, 0.62)' : 'rgba(240, 171, 34, 0.42)';
      g.fill();
    }
    cirkel(x, y, r);
    g.lineWidth = 2.4;
    g.stroke();
    cirkel(x, y, r - 3.2);
    g.lineWidth = 0.8;
    g.stroke();
    for (let i = 0; i < mærker; i++) {
      const v = i / mærker * TAU, stor = i % (mærker / 4) === 0, d = r - 4 - r * (stor ? 0.22 : 0.12);
      g.lineWidth = stor ? 1.6 : 0.8;
      linje(x + Math.sin(v) * (r - 4), y - Math.cos(v) * (r - 4), x + Math.sin(v) * d, y - Math.cos(v) * d);
    }
    g.lineWidth = klem(r / 11, 2, 3.4);
    g.lineCap = 'round';
    linje(x - Math.cos(nu) * r * 0.16, y - Math.sin(nu) * r * 0.16, x + Math.cos(nu) * r * 0.7, y + Math.sin(nu) * r * 0.7);
    cirkel(x, y, klem(r / 9, 2.2, 4));
    g.fillStyle = F.BLÆK;
    g.fill();
  }
  function ure(b) {
    const t = tekster().ure ?? {}, y = (b.lav ? 1 : 4) + b.ur, luft = b.str * 1.1;
    const skriv = (d, x, align) => {
      tekst(d.navn, x, y - (b.lav ? luft / 2 : luft), { str: b.str * 1.1, align, fed: true });
      tekst(d.tid, x, y + (b.lav ? luft / 2 : 1), { str: b.str * 1.04, align });
      if (!b.lav) tekst(d.vist, x, y + luft + 1, { str: b.str * 0.94, align, kursiv: true });
    };
    ur(b.v + 6 + b.ur, y, b.ur, 20);
    ur(b.h - 6 - b.ur, y, b.ur, 60);
    skriv(t.sten ?? {}, b.v + 12 + 2 * b.ur, 'left');
    skriv(t.måne ?? {}, b.h - 12 - 2 * b.ur, 'right');
  }
  // Tårnet er 4,9 m højt som faldet (døren er 2 m), så stenen rammer jorden, netop når uret har gået ét sekund
  function tårn(b) {
    const { tx, tårn: w, y0, L, xs } = b, bund = y0 + L + 5.6 * pk(), høj = bund - y0, m = L / STEN_M;
    const top = y0 + 7; // stenen hænger ud for toppen af bjælken
    g.strokeStyle = g.fillStyle = F.BLÆK;
    g.lineCap = 'butt';
    g.lineJoin = 'round';
    // Muren: smallere foroven
    const kant = (y) => w * 0.07 * (1 - (y - top) / høj);
    g.beginPath();
    g.moveTo(tx, bund);
    g.lineTo(tx + kant(top), top);
    g.lineTo(tx + w - kant(top), top);
    g.lineTo(tx + w, bund);
    g.closePath();
    g.fillStyle = F.PAPIR;
    g.fill();
    g.save();
    g.clip();
    // Skyggen i højre side med vandrette streger, og stenene i muren
    const tæt = klem(w / 18, 2.6, 4.2);
    g.lineWidth = 0.9;
    g.beginPath();
    for (let y = top + tæt, i = 0; y < bund; y += tæt, i++) {
      const fra = tx + w * (0.58 + 0.07 * Math.sin(i * 2.3));
      g.moveTo(fra, y);
      g.lineTo(tx + w, y);
      if (i % 2) { g.moveTo(tx + w * 0.8, y + tæt / 2); g.lineTo(tx + w, y + tæt / 2); }
    }
    g.stroke();
    const række = klem(høj / 11, 11, 24), bredSten = w / 3.4;
    g.globalAlpha = 0.75;
    g.beginPath();
    for (let y = top + række, i = 0; y < bund; y += række, i++) {
      g.moveTo(tx, y);
      g.lineTo(tx + w, y);
      for (let x = tx + (i % 2 ? 0.5 : 1) * bredSten; x < tx + w; x += bredSten) { g.moveTo(x, y); g.lineTo(x, y + række); }
    }
    g.stroke();
    g.globalAlpha = 1;
    g.restore();
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(tx, bund);
    g.lineTo(tx + kant(top), top);
    g.moveTo(tx + w - kant(top), top);
    g.lineTo(tx + w, bund);
    g.stroke();
    // Døren
    const db = Math.min(0.95 * m, w * 0.42), dh = 2 * m, dx = tx + w * 0.36;
    g.beginPath();
    g.moveTo(dx - db / 2, bund);
    g.lineTo(dx - db / 2, bund - dh + db / 2);
    g.arc(dx, bund - dh + db / 2, db / 2, Math.PI, 0);
    g.lineTo(dx + db / 2, bund);
    g.closePath();
    g.fillStyle = F.BLÆK;
    g.fill();
    // Tinderne
    const tak = (w * 1.08) / 5, tv = tx - w * 0.04;
    g.fillStyle = F.PAPIR;
    g.lineWidth = 1.5;
    g.beginPath();
    g.rect(tv, top - 3, w * 1.08, 7);
    for (let i = 0; i < 5; i += 2) g.rect(tv + i * tak, top - 3 - tak * 0.75, tak, tak * 0.75);
    g.fill();
    g.stroke();
    // Bjælken, stenen hænger ved
    g.beginPath();
    g.rect(tx + w * 0.8, top - 11, xs - tx - w * 0.8 + 5, 4);
    g.fill();
    g.stroke();
    // Jorden: en streg med korte skrå streger under
    const jv = b.v + 2, jh = Math.min(b.midt - 14, xs + 60 * pk());
    g.lineWidth = 1.8;
    linje(jv, bund, jh, bund);
    g.lineWidth = 0.9;
    g.beginPath();
    for (let x = jv + 5, i = 0; x < jh; x += 5, i++) { g.moveTo(x, bund + 1); g.lineTo(x - 5, bund + 6 + 2.5 * Math.sin(i * 1.9)); }
    g.stroke();
  }
  // Månens vej: den stiplede lige linje (uden tyngde), og banen, den virkelig følger, tegnet, efterhånden som den kommer frem
  function vej(b) {
    const { x0, x1, y0, L } = b, p = fald(), ende = Math.min(x1 + 30 * pk(), b.h - 8);
    g.strokeStyle = g.fillStyle = F.BLÆK;
    g.lineWidth = 1.5;
    g.lineCap = 'butt';
    g.setLineDash([6, 5]);
    linje(x0, y0, ende - 7, y0);
    g.setLineDash([]);
    pil(ende, y0, 0, 10);
    if (p > 0) {
      g.beginPath();
      for (let i = 0; i <= 40; i++) { const q = p * i / 40; g.lineTo(bland(x0, x1, q), y0 + L * måneFald(60 * q) / STEN_M); }
      g.lineWidth = 1.8;
      g.stroke();
    }
    if (b.lav) return;
    const t = tekster().skilte ?? {}, jx = x0 + (x1 - x0) * 0.3, jy = y0 + L * 0.7;
    tekst(t.uden, (x0 + b.mr + ende) / 2, y0 - b.str * 0.8, { str: b.str * 0.95, kursiv: true });
    g.globalAlpha *= 1 - sammen(); // tallet ved Månens streg skal stå her om lidt
    tekst(t.ned, jx, jy, { str: b.str * 0.95, kursiv: true });
    const l = klem(L * 0.13, 14, 34);
    g.strokeStyle = g.fillStyle = F.BLÆK;
    g.lineWidth = 1.5;
    linje(jx, jy + b.str * 0.8, jx, jy + b.str * 0.8 + l - 6);
    pil(jx, jy + b.str * 0.8 + l, Math.PI / 2, 9);
  }
  function månen(b) {
    const { dpr } = mål(), p = fald();
    if (måne?.r !== b.mr || måne.dpr !== dpr) måne = lavMåne(b.mr, dpr, { streger, F });
    const x = bland(b.x0, b.x1, p), y = b.y0 + b.L * måneFald(60 * p) / STEN_M;
    g.drawImage(måne.c, x - 1.05 * b.mr, y - 1.05 * b.mr, 2.1 * b.mr, 2.1 * b.mr);
  }
  // En faldstreg i guld fra den fælles øverste linje, med en lille tværstreg for enden, når uret er stoppet
  function streg(b, { x, l }, ender, lys = 0) {
    if (l < 0.5) return;
    g.lineCap = 'butt';
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = b.bred + 2.4;
    linje(x, b.y0 - 1.2, x, b.y0 + l + 1.2);
    g.strokeStyle = F.GULD;
    g.lineWidth = b.bred;
    linje(x, b.y0, x, b.y0 + l);
    if (lys > 0) {
      g.strokeStyle = `rgba(255, 246, 214, ${lys})`;
      linje(x, b.y0, x, b.y0 + l);
    }
    if (ender > 0) {
      g.strokeStyle = F.GULD_KANT;
      g.lineWidth = 2.6;
      for (const y of [b.y0, b.y0 + l]) linje(x - 8 * pk() * ender, y, x + 8 * pk() * ender, y);
    }
  }
  function tegn() {
    const b = geo(), p = fald(), m = sammen(), l = linjer(b), t = tekster().skilte ?? {};
    const stoppet = a.t != null && a.t >= FALD_TID, mødt = a.t == null ? -1 : a.t - MØDES;
    g.save();
    g.globalAlpha = glat(0, 1, a.ind);
    ure(b);
    // De to billeder toner ned, mens stregerne glider sammen, så de er alene om opmærksomheden
    const alfa = glat(0, 1, a.ind) * (1 - 0.68 * m);
    g.globalAlpha = alfa;
    tårn(b);
    vej(b);
    if (p === 0) { // under gættet: målet ved stenen og et spørgsmålstegn ved Månen
      g.strokeStyle = F.BLÆK;
      g.lineWidth = 1.2;
      g.lineCap = 'butt';
      g.setLineDash([2, 4]);
      linje(b.xs, b.y0 + 9, b.xs, b.y0 + b.L);
      g.setLineDash([]);
      tekst('?', b.x1 + 6, b.y0 + b.L * 0.42, { str: klem(b.L * 0.3, 34, 74), fed: true, farve: F.GULD_KANT });
    }
    const dt = 0.8 * (1 - m);
    if (stoppet && dt > 0) { // begge ender er i samme højde
      g.globalAlpha = dt * glat(0, 0.35, a.t - FALD_TID);
      g.strokeStyle = F.GULD_KANT;
      g.lineWidth = 1.4;
      g.setLineDash([3, 5]);
      linje(b.xs, b.y0 + b.L, b.x1, b.y0 + b.L);
      g.setLineDash([]);
    }
    g.globalAlpha = alfa;
    månen(b);
    if (m === 0) { // stregerne står på deres plads i billederne
      streg(b, l.måne, stoppet ? 1 : 0);
      streg(b, l.sten, stoppet ? 1 : 0);
      const [mx, my] = [l.måne.x, b.y0 + l.måne.l];
      if (p > 0) { cirkel(mx, my, 3.4 * pk()); g.fillStyle = F.GULD; g.fill(); g.strokeStyle = F.GULD_KANT; g.lineWidth = 1.2; g.stroke(); }
    }
    const sy = b.y0 + b.L * stenFald(p) / STEN_M;
    if (p > 0 && p < 1) skær(b.xs, sy);
    sten(b.xs, sy);
    if (stoppet && a.t < FALD_TID + 0.7) { // støv, hvor stenen lander
      const s = (a.t - FALD_TID) / 0.7;
      for (let i = 0; i < 8; i++) {
        cirkel(b.xs + (i - 3.5) * (3 + 7 * s) * pk(), sy + (4 - 12 * s * (1 - 0.6 * s) * (1 + 0.5 * Math.sin(i * 2.4))) * pk(), (1.4 + 2.4 * s) * pk());
        g.fillStyle = `rgba(90, 72, 44, ${0.5 * (1 - s)})`;
        g.fill();
      }
    }
    // Skiltet om det, tegningen snyder med
    g.globalAlpha = glat(0, 1, a.ind);
    if (!b.lav) (t.snyd ?? []).forEach((x, i, alle) => tekst(x, b.h - 4, b.H - (alle.length - i - 0.5) * b.str * 1.12 - 1, { str: b.str * 0.92, align: 'right', kursiv: true }));

    // Tallene: ved stenen hele vejen (det siger spørgsmålet), ved Månen først, når uret er stoppet
    const ty = b.y0 + b.L * 0.5, stor = b.str * (1.3 + 0.35 * m), ved = (b.bred + 9) * (1 + 0.5 * m);
    const [vh, hh] = [l.sten.x - ved, l.måne.x + ved];
    if (m > 0) {
      if (mødt >= 0) glød(b, mødt);
      const lys = mødt >= 0 ? 0.9 * (1 - glat(0, 0.8, mødt)) : 0;
      streg(b, l.måne, 1 - m, lys);
      streg(b, l.sten, 1 - m, lys);
      g.globalAlpha = m;
      tekst(t.sten, vh, ty + stor * 1.02, { str: b.str * 1.02, align: 'right' });
      tekst(t.måne, hh, ty + stor * 1.02, { str: b.str * 1.02, align: 'left' });
      g.globalAlpha = 1;
    }
    tekst(faldTekst(STEN_M), vh, ty, { str: stor, align: 'right', fed: true });
    if (stoppet) {
      const n = rolig ? 1 : hop((a.t - FALD_TID) / 0.35);
      tekst(faldTekst(MÅNE_M), hh, ty, { str: stor * Math.max(0.2, n), align: 'left', fed: true });
    }
    if (mødt >= 0) segl(b, ty, mødt);
    g.restore();
  }
  // Et varmt skær bag de to streger, når de passer, en ring af lys og gnister
  function glød(b, t) {
    const x = b.midt, y = b.y0 + b.L / 2, r = b.L * 0.62, styrke = rolig ? 0.4 : 0.4 + 0.5 * (1 - glat(0, 1.2, t));
    g.save();
    g.translate(x, y);
    g.scale(0.55, 1);
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r);
    l.addColorStop(0, `rgba(255, 196, 64, ${styrke})`);
    l.addColorStop(1, 'rgba(255, 196, 64, 0)');
    g.fillStyle = l;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
    if (t > 1.1 || rolig) return;
    const n = t / 1.1, ud = 1 - (1 - n) ** 3;
    cirkel(x, y, (16 + 70 * ud) * pk());
    g.strokeStyle = `rgba(214, 140, 16, ${0.85 * (1 - n)})`;
    g.lineWidth = 5 * (1 - n) + 0.5;
    g.stroke();
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, s = 0.5 + 0.5 * Math.sin(i * 5.1), op = (i / 25 - 0.5) * b.L;
      cirkel(x + side * (6 + (24 + 60 * s) * ud) * pk(), y + op * (1 + 0.12 * ud) + 22 * n * n, 2.8 * pk() * (1 - n));
      g.fillStyle = i % 3 ? F.GULD : F.GULD_KANT;
      g.fill();
    }
  }
  // "=" i et segl midt på de to streger
  function segl(b, y, t) {
    const n = rolig ? 1 : hop((t - 0.08) / 0.4), r = 13.5 * pk() * n;
    if (r < 1) return;
    cirkel(b.midt, y, r);
    g.fillStyle = '#ffe9b4';
    g.fill();
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = 2.4;
    g.stroke();
    g.strokeStyle = F.BLÆK;
    g.lineCap = 'round';
    g.lineWidth = 2.8 * pk();
    for (const d of [-0.25, 0.25]) linje(b.midt - r * 0.45, y + d * r, b.midt + r * 0.45, y + d * r);
  }

  return {
    start, slut, glid, tegn, slip, klar, visMig: slip,
    færdig: () => a.nået,
    // Til testene: urene er gået, og stregerne er mødt. til: sekunder efter "Slip begge" (fx midt i faldet), hvis man vil se et øjeblik
    spol(til = RO) { a.ind = 1; if (a.t == null && til < RO) a.t = 0; if (a.t != null) a.t = til; if (til >= FÆRDIG && a.t != null) passer(); tegnIgen(); },
    tilstand: () => {
      const b = geo(), l = linjer(b);
      return {
        t: a.t, ur: fald(), sammen: sammen(), klar: klar(), nået: a.nået, top: b.y0, L: b.L, midt: b.midt, bred: b.bred, ind: a.ind,
        sten: { x: l.sten.x, l: l.sten.l, tal: faldTekst(STEN_M) }, måne: { x: l.måne.x, l: l.måne.l, tal: fald() >= 1 ? faldTekst(MÅNE_M) : '?' },
        inde: b.xs + b.bred < b.midt && b.x0 > b.midt && b.x0 < b.x1 - 30 && b.y0 + b.L + b.mr < b.H,
      };
    },
  };
}
