// Gåden i bogen om H.C. Ørsted: "Fire svar" (Opdagelserne, docs/drejebog-oersted.md, afsnit 6, Ø4 23. december 2026), bogens wow.
// Del 1 "Sæt pilene": Man ser først lige oppefra, som i turen. Nålen glider ud på fire pladser om tråden (over, under, øst og vest),
// og så drejer billedet i én bevægelse, til man ser lige ind langs tråden mod nord (en rund prik midt i, øst til højre og minus i den
// fjerne ende). Et tryk på en nål drejer den røde ende et kvart hak. Står den stille et øjeblik, bliver den bedømt: Den rigtige
// får et ✓, og en forkert ryster og bliver stående. Man kan også trække i nålen eller bruge piletasterne.
// Del 2 "Find formen": tre former lægges over de fire pile. Kun "Rundt om tråden" passer med alle fire: Linjen løber gennem dem én
// for én, lukker sig, lyser op og løber rundt, flere ringe breder sig ud, og billedet drejer, så man ser ringene langs hele tråden.
// Bagefter kan man selv dreje billedet med fingeren.
//
// lavGåde(felt, _, { rolig, tekster, løst, påLøst, påVidere, medForord }) som i de andre bøger. Teksterne er GÅDE og facit SVAR og
// FORMER i js/data/opdagelser/oersted.js. Tegner kun, når noget bevæger sig (ringene løber, så længe siden er fremme).
//
// Tegningen er et lærred i 2D, men alt har en plads i rummet: e mod øst, n mod nord og u op, målt i afstanden fra tråden ud til
// nålene. P() er kameraet: højde er 90°, når man ser lige ned, og 0°, når man ser langs tråden. Derfor passer pilene sammen hele vejen.
// Til ringen er fundet, må intet rundt tegnes om tråden (heller ikke et skær), for det er svaret.
//
// Det, tegningen snyder med: Én nål er vist fire steder på samme tid. Den drejer 45° i alle fire svar (Ørsted skrev kun et tal for
// de to vandrette), og Jordens eget felt er ikke med i ringene. Kraften er lige stærk på hele ringen og svagere længere ude.

import { lavKontakt } from '../kontakt.js';
import { lyd } from '../lyd.js';
import { FORMER, KERNESÆTNING, RETNINGER, SVAR, VARMEST, passer, retningMed } from '../data/opdagelser/oersted.js';
import { BLÅ, BLÅ_KANT, LYSBLÆK, NAT, RØD, glat, klem, rgb, varmeFarve } from './oersted-streger.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RAD = Math.PI / 180, OPPE = 90 * RAD;
const VÆK = 20; // kameraets afstand. Så langt væk, at pilene peger lige, når man ser langs tråden
const TRÅD = [-2.2, 7], TYK = 0.05; // tråden fra syd til nord, og dens halve tykkelse
const NÅL = 0.6, BRED = 0.075, SKÆV = 45 * RAD; // nålens halve længde og bredde, og så langt den drejer
const PLADS = 0.47; // pladsens radius
const UD = [0.5, 1.5], DREJ = [2.4, 5.2]; // sekunder: nålen glider ud på de fire pladser, og billedet drejer
const STILLE = 0.65; // sekunder, en nål står stille, før den bliver bedømt
const RUNDT = 1.9; // sekunder, linjen er om at nå hele vejen rundt
const FRA = -28 * RAD; // her begynder linjen: lige før nålen over tråden
const SIDE = { højde: 20 * RAD, drej: 47 * RAD }; // sådan ses ringene langs tråden
const TOP = { højde: OPPE, drej: 0 }, LANGS = { højde: 0, drej: 0 };
const GULD = [255, 196, 92], HVID = [255, 240, 205], LYSRØD = [255, 96, 74];
// De andre ringe: radius, plads langs tråden, og sekunder efter, at den første lukkede sig. Først breder de sig ud, og når billedet drejer,
// toner de store ned, og ringene langs tråden kommer frem én for én
const RINGE = [[1.55, 0, 0.25], [2.15, 0, 0.5], [2.9, 0, 0.8], [1, 1.5, 1.7], [1, -1.5, 1.95], [1, 3, 2.2], [1, 4.5, 2.45], [1, 6, 2.7]];
const IKON = {
  ind: '<path d="M4 4l7 7M11 6v5H6M28 4l-7 7M21 6v5h5M4 28l7-7M11 26v-5H6M28 28l-7-7M21 26v-5h5"/>',
  samme: '<path d="M4 8h22M22 4l4 4-4 4M4 16h22M22 12l4 4-4 4M4 24h22M22 20l4 4-4 4"/>',
  rundt: '<circle cx="16" cy="16" r="10"/><path d="M13 2l4 4-4 4M19 22l-4 4 4 4"/>',
};

export function lavGåde(felt, _anagram, { rolig = false, tekster = {}, løst = false, påLøst = null, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, L = T.linjer, S = T.skilte;
  let levende = true, erLøst = løst;
  let W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, ur = 0;
  let del = 1; // 1: pilene, 2: formen, 3: ringen er fundet
  let intro = medForord ? 0 : 99; // sekunder siden gåden blev vist
  let højde = medForord ? OPPE : 0, drej = 0, set = null; // kameraet. set: { højde, drej }, når man selv har drejet det
  let oppe = false, kortValgt = null, kortVed = -9, tilDel2 = 0;
  let form = null, formVed = -9, lukket = false, spillet = 0, hånd = null, svunget = false;
  // v er nålens retning om tråden (med uret fra op), mål det, den er på vej til, og a hvor langt den er drejet ud (0-1)
  const nåle = Object.fromEntries(SVAR.map((x) => [x.id, { ...x, v: 0, vf: 0, mål: null, a: 0, af: 0, rigtig: false, bedøm: 0, ryst: -9, lys: -9 }]));
  const alle = Object.values(nåle);

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="tg oeg"><div class="oeg-kort"><canvas role="img" aria-label="${esc(T.alt)}"></canvas>`
    + SVAR.map((x) => `<button class="oeg-sted" data-id="${x.id}" hidden></button>`).join('')
    + `<button class="oeg-oppefra">${esc(T.oppefra)}</button></div>`
    + '<div class="tg-side"><p class="hs-linje tg-linje" aria-live="polite"></p>'
    + `<div class="oeg-svar" role="group" aria-label="${esc(T.kortTitel)}">${SVAR.map((x) => `<button class="oeg-svar-kort" data-kort="${x.id}"><span>${esc(x.kort[0])}</span> <b>${esc(x.kort[1])}</b></button>`).join('')}</div>`
    + `<div class="oeg-former" role="group" hidden>${FORMER.map((f) => `<button class="oeg-form" data-form="${f.id}" aria-pressed="false"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">${IKON[f.id]}</svg><span>${esc(T.former[f.id])}</span></button>`).join('')}</div>`
    + '<div class="tg-efter" hidden></div></div></div>';
  const $ = (s) => felt.querySelector(s), $$ = (s) => [...felt.querySelectorAll(s)];
  const boks = $('.oeg'), kort = $('.oeg-kort'), lærred = $('canvas'), linje = $('.tg-linje'), efter = $('.tg-efter');
  const steder = $$('.oeg-sted'), svarKort = $$('.oeg-svar-kort'), former = $$('.oeg-form');
  const kontakt = lavKontakt($('.oeg-oppefra'));
  const g = lærred.getContext('2d');
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif';
  const introSlut = () => (rolig ? 3.4 : DREJ[1]);

  // Forordet (som i de andre bøger): en side bogtekst med det store forbogstav
  if (medForord) {
    const O = T.forord;
    boks.hidden = true;
    boks.insertAdjacentHTML('beforebegin', `<div class="ag-forord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p>`
      + `<p class="ag-forord-lille">${esc(O.lille)}</p><button class="knap ag-forord-knap">${esc(O.knap)} ›</button></div>`);
  }
  function visGåden() {
    const forord = $('.ag-forord');
    if (!forord) return;
    forord.remove();
    boks.hidden = false;
    felt.scrollTop = 0;
    intro = 0;
    tilpas();
    if (!rolig && boks.animate) boks.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    tegnIgen();
  }

  // ---------- Rummet ----------
  function geo() {
    const lille = H < 280 || W < 420, str = lille ? 13 : 15, top = str * 2, bund = 10;
    const r = Math.max(20, Math.min((W / 2 - 2.5 * str) / 1.5, (H - top - bund) / 2 / (1 + PLADS), 170));
    return { str, r, zoom: 1 - 0.16 * Math.min(1, Math.abs(drej)), cx: W / 2, cy: top + (H - top - bund) / 2 };
  }
  let b = geo(), sh = 1, ch = 0, sd = 0, cd = 1;
  const kamera = () => { b = geo(); [sh, ch, sd, cd] = [Math.sin(højde), Math.cos(højde), Math.sin(drej), Math.cos(drej)]; };
  function P(e, n, u) {
    const x = e * cd - n * sd, m = e * sd + n * cd, dyb = m * ch - u * sh, k = (b.r * b.zoom * VÆK) / Math.max(1, VÆK + dyb);
    return [b.cx + x * k, b.cy - (m * sh + u * ch) * k, k, dyb];
  }
  const langs = () => højde < 0.03 && Math.abs(drej) < 0.03; // man ser lige ind langs tråden
  const klar = () => intro >= introSlut();

  // ---------- Tegningen ----------
  const lys = rgb(LYSBLÆK), nat = rgb(NAT);
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const sti = (pkt, luk) => { g.beginPath(); pkt.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (luk) g.closePath(); };
  function tekst(t, x, y, { align = 'center', str = b.str, a = 1, fed = false, bund = false } = {}) {
    if (a < 0.02) return;
    g.font = `${fed ? 'bold ' : ''}${str}px ${skrift}`;
    const l = g.measureText(t).width, vx = klem(align === 'center' ? x - l / 2 : align === 'right' ? x - l : x, 6, Math.max(6, W - l - 6));
    g.save();
    g.globalAlpha = a;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (bund) { g.beginPath(); g.roundRect(vx - 9, y - str * 0.8, l + 18, str * 1.6, 7); g.fillStyle = nat; g.fill(); }
    g.strokeStyle = nat;
    g.lineWidth = 4;
    g.strokeText(t, vx, y);
    g.fillStyle = lys;
    g.fillText(t, vx, y);
    g.restore();
  }
  function lyser(x, y, r, farve, a) {
    if (a < 0.01 || r < 1) return;
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, rgb(farve, a));
    l.addColorStop(0.4, rgb(farve, a * 0.32));
    l.addColorStop(1, rgb(farve, 0));
    g.fillStyle = l;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // Kompasskiven fra turen ligger på bordet under det hele. Den toner væk, når man ikke ser den oppefra
  function skive() {
    const a = glat(0.35, 0.95, sh) * (del === 3 ? 0.6 : 1);
    if (a < 0.02) return;
    g.save();
    g.globalAlpha = a * 0.6;
    g.strokeStyle = lys;
    for (const [r, tyk] of [[1.5, 2], [1.3, 0.9]]) { sti(Array.from({ length: 73 }, (_, i) => P(Math.sin(i * 5 * RAD) * r, Math.cos(i * 5 * RAD) * r, -1.6))); g.lineWidth = tyk; g.stroke(); }
    for (let v = 0; v < 360; v += 15) { const e = Math.sin(v * RAD), n = Math.cos(v * RAD); sti([P(e * 1.3, n * 1.3, -1.6), P(e * (v % 45 ? 1.37 : 1.46), n * (v % 45 ? 1.37 : 1.46), -1.6)]); g.lineWidth = v % 45 ? 0.9 : 2; g.stroke(); }
    g.restore();
    const [nx, ny] = P(0, 1.5, -1.6), [sx, sy] = P(0, -1.5, -1.6);
    tekst(S.nord, nx - 14, ny + 10, { align: 'right', a });
    tekst(S.syd, sx + 14, sy - 10, { align: 'left', a });
    tekst(S.minusOppe, nx + 14, ny + 10, { align: 'left', a });
  }
  function tråden() {
    const f = varmeFarve(VARMEST), [x0, y0, k0] = P(0, TRÅD[0], 0), [x1, y1, k1] = P(0, TRÅD[1], 0), l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const px = -(y1 - y0) / l, py = (x1 - x0) / l, r0 = TYK * k0, r1 = TYK * k1;
    // Skæret følger tråden og er væk, når man ser lige ind langs den: Et rundt skær ville røbe ringen
    const a = glat(0.05, 0.5, l / (b.r * 3));
    if (a > 0.01) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      const br = 0.42 * b.r * b.zoom, l1 = g.createLinearGradient(x0 - px * br, y0 - py * br, x0 + px * br, y0 + py * br);
      for (const [u, s] of [[0, 0], [0.25, 0.06], [0.4, 0.26], [0.5, 0.62], [0.6, 0.26], [0.75, 0.06], [1, 0]]) l1.addColorStop(u, rgb([255, 170, 80], s * a));
      g.fillStyle = l1;
      sti([[x0 + px * br, y0 + py * br], [x1 + px * br, y1 + py * br], [x1 - px * br, y1 - py * br], [x0 - px * br, y0 - py * br]], true);
      g.fill();
      g.restore();
    }
    g.fillStyle = rgb(f);
    if (l > 2) { sti([[x0 + px * r0, y0 + py * r0], [x1 + px * r1, y1 + py * r1], [x1 - px * r1, y1 - py * r1], [x0 - px * r0, y0 - py * r0]], true); g.fill(); }
    // Enden, der vender mod os: snittet gennem tråden
    g.beginPath();
    g.ellipse(x0, y0, Math.max(3, r0), Math.max(0.5, r0 * Math.max(0.05, ch)), 0, 0, 2 * Math.PI);
    g.fill();
    g.strokeStyle = nat;
    g.lineWidth = 1.5;
    g.stroke();
  }
  // Nålen i rummet: midten på sin plads, og den røde ende drejet v rundt og a ud fra nord
  function nål(x) {
    const ud = medForord && !rolig ? glat(UD[0], UD[1], intro) : 1, t = ur - x.ryst;
    const v = x.v + (t < 0.7 && !rolig ? 15 * RAD * Math.sin(t * 38) * Math.exp(-5 * t) : 0), a = SKÆV * x.a;
    const [e, n, u] = [Math.sin(v) * Math.sin(a) * NÅL, Math.cos(a) * NÅL, Math.cos(v) * Math.sin(a) * NÅL];
    // Alle fire begynder under tråden, hvor nålen lå i turen
    const ce = x.z * ud, cu = -1 + (x.y + 1) * ud;
    const c = P(ce, 0, cu), top = P(ce + e, n, cu + u), hale = P(ce - e, -n, cu - u);
    const dx = top[0] - hale[0], dy = top[1] - hale[1], l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l, w = BRED * c[2];
    const ved = (p, q, k, s) => [p[0] + (q[0] - p[0]) * k + px * w * s, p[1] + (q[1] - p[1]) * k + py * w * s];
    const bred = 0.6 + 1.15 * glat(0.08, 0.35, l / b.r), skær = klem(1 - (ur - x.lys) / 1.1, 0, ur >= x.lys ? 1 : 0), tændt = del === 3 ? Math.max(0.45, skær) : skær;
    if (tændt > 0.02) { g.save(); g.globalCompositeOperation = 'lighter'; lyser(...ved(c, top, 0.5, 0), b.r * 0.55, LYSRØD, 0.55 * tændt); g.restore(); }
    g.lineJoin = 'round';
    g.strokeStyle = lys;
    if (l > 0.08 * b.r) {
      sti([ved(c, top, 0, 0.6), ved(c, top, 0.45, 0.6), ved(c, top, 0.45, bred), top, ved(c, top, 0.45, -bred), ved(c, top, 0.45, -0.6), ved(c, top, 0, -0.6)], true);
      g.fillStyle = tændt > 0.3 ? rgb(LYSRØD) : RØD;
      g.fill();
      g.lineWidth = 1;
      g.stroke();
      sti([ved(c, hale, 0, 0.75), hale, ved(c, hale, 0, -0.75)], true);
      g.fillStyle = lys;
      g.fill();
      g.strokeStyle = nat;
      g.stroke();
    }
    // Set lige bagfra er nålen en lille firkant
    const bag = 1 - glat(0.12, 0.4, l / b.r);
    if (bag > 0.02) { g.globalAlpha = bag; const q = w * 1.25; sti([[c[0], c[1] - q], [c[0] + q, c[1]], [c[0], c[1] + q], [c[0] - q, c[1]]], true); g.fillStyle = lys; g.fill(); g.strokeStyle = nat; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1; }
    cirkel(c[0], c[1], Math.max(1.6, w * 0.32));
    g.fillStyle = nat;
    g.fill();
  }
  // Pladserne, man kan trykke på (lyseblå), og ✓, når nålen sidder rigtigt. Kun set langs tråden
  function pladser() {
    const a = (1 - glat(0.02, 0.4, højde + Math.abs(drej))) * (klar() ? 1 : 0) * (del === 1 ? 1 : del === 2 ? 0.5 : 0);
    if (a < 0.02) return;
    for (const x of alle) {
      const [px, py] = P(x.z, 0, x.y), valgt = kortValgt === x.id && !x.rigtig, puls = valgt && !rolig ? 1 + 0.1 * Math.sin(Math.max(0, 1.2 - (ur - kortVed)) * 16) * Math.max(0, 1.2 - (ur - kortVed)) : 1;
      const forkert = x.mål !== null && !x.rigtig && !x.bedøm;
      g.save();
      g.globalAlpha = a;
      cirkel(px, py, PLADS * b.r * puls);
      if (!x.rigtig) { g.strokeStyle = BLÅ_KANT; g.lineWidth = valgt ? 8 : 5; g.stroke(); }
      g.strokeStyle = x.rigtig ? rgb(LYSBLÆK, 0.45) : BLÅ;
      g.lineWidth = x.rigtig ? 1.2 : valgt ? 4.5 : 2.4;
      if (forkert) g.setLineDash([6, 5]);
      g.stroke();
      g.setLineDash([]);
      if (x.rigtig && del === 1) tekst('✓', px + PLADS * b.r * 0.76, py - PLADS * b.r * 0.76, { fed: true, str: b.str + 5 });
      g.restore();
    }
  }
  // De to former, der ikke passer: linjer med spidser. De vokser frem på et halvt sekund
  function linjer(id, t) {
    const n = rolig ? 1 : glat(0, 0.55, t), bort = 0.75;
    const streger = id === 'ind' ? Array.from({ length: 8 }, (_, i) => { const v = i * 45 * RAD; return [[Math.sin(v) * 2.1, Math.cos(v) * 2.1], [Math.sin(v) * 0.2, Math.cos(v) * 0.2], [0.15, 0.3, 0.86]]; })
      : [1.33, 1, 0.5, 0, -0.5, -1, -1.33].map((y) => [[-2, y], [2, y], [0.08, 0.5, 0.92]]);
    g.save();
    g.strokeStyle = rgb(GULD, bort);
    g.fillStyle = rgb(GULD, bort);
    g.lineWidth = 2;
    for (const [fra, til, spidser] of streger) {
      const p = (k) => P(fra[0] + (til[0] - fra[0]) * k, 0, fra[1] + (til[1] - fra[1]) * k), p0 = p(0), p1 = p(n);
      sti([p0, p1]);
      g.stroke();
      for (const k of spidser) if (k <= n) spids(p(k), p(k + 0.01), 7);
    }
    g.restore();
  }
  function spids(p, q, str) {
    const v = Math.atan2(q[1] - p[1], q[0] - p[0]);
    sti([[p[0] + Math.cos(v) * str, p[1] + Math.sin(v) * str], [p[0] + Math.cos(v + 2.4) * str, p[1] + Math.sin(v + 2.4) * str], [p[0] + Math.cos(v - 2.4) * str, p[1] + Math.sin(v - 2.4) * str]], true);
    g.fill();
  }
  const påRing = (r, n, v) => P(Math.sin(v) * r, n, Math.cos(v) * r);
  // En ring (eller et stykke af den) af lys. løb: sekunder, den har løbet (lysene løber med uret, som kraften gør)
  function ring(r, n, a, { fra = 0, til = 2 * Math.PI, løb = 0 } = {}) {
    if (a < 0.02) return;
    const antal = Math.max(2, Math.ceil((til - fra) / (6 * RAD))), k = b.r / 90;
    sti(Array.from({ length: antal + 1 }, (_, i) => påRing(r, n, fra + ((til - fra) * i) / antal)));
    g.lineCap = 'round';
    for (const [bred, s, f] of [[16, 0.07, GULD], [7, 0.2, GULD], [2.4, 0.85, HVID]]) { g.lineWidth = bred * k * (r === 1 ? (n ? 0.75 : 1) : 0.6); g.strokeStyle = rgb(f, s * a); g.stroke(); }
    if (!løb) return;
    // Tre lys med en hale. Med ROLIG står de stille og viser vejen
    for (let i = 0; i < 3; i++) {
      const v = (rolig ? 0.8 : (løb * 1.9) / r) + (i * 2 * Math.PI) / 3 + n;
      for (let j = rolig ? 0 : 7; j > 0; j--) { sti([påRing(r, n, v - j * 0.075), påRing(r, n, v - (j - 1) * 0.075)]); g.lineWidth = (5.4 - j * 0.55) * k; g.strokeStyle = rgb(HVID, a * (1 - j / 8)); g.stroke(); }
      const p = påRing(r, n, v);
      lyser(p[0], p[1], 15 * k, GULD, 0.6 * a);
      g.fillStyle = rgb(HVID, a);
      spids(p, påRing(r, n, v + 0.02), 6.5 * k);
    }
  }
  function rundt(t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (t < RUNDT) {
      const v = FRA + 2 * Math.PI * vejen(t), [x, y] = påRing(1, 0, v);
      ring(1, 0, 0.9, { fra: FRA, til: Math.max(FRA + 0.01, v) });
      lyser(x, y, b.r * 0.4, HVID, 0.95);
    } else {
      const s = t - RUNDT, glimt = rolig ? 0 : 1 - glat(0, 0.9, s);
      for (const [r, n, ved] of RINGE) {
        const k = rolig ? 1 : glat(ved, ved + 0.9, s), skrå = glat(0.1, 0.6, højde + Math.abs(drej)); // langs tråden ligger de bag hinanden
        ring(n ? r : 1 + (r - 1) * k, n, k * (n ? 0.7 * skrå * (1 - Math.abs(n) * 0.09) : (0.75 / r) * (1 - 0.8 * skrå)), { løb: s });
      }
      ring(1, 0, 1, { løb: s });
      if (glimt > 0.01) {
        g.lineCap = 'round';
        sti(Array.from({ length: 61 }, (_, i) => påRing(1 + 0.25 * (1 - glimt), 0, i * 6 * RAD)));
        for (let i = 1; i <= 9; i++) { g.lineWidth = 0.075 * i * b.r; g.strokeStyle = rgb(HVID, 0.13 * glimt); g.stroke(); }
        for (let i = 0; i < 44; i++) { // gnisterne flyver med ringen rundt og ud
          const q = 0.5 + 0.5 * Math.sin(i * 7.3), f = påRing(1 + (0.15 + 0.7 * q) * (1 - glimt), 0, (i / 44) * 2 * Math.PI + (0.5 + 0.5 * q) * (1 - glimt));
          cirkel(f[0], f[1], (1 + 2 * q) * glimt * (b.r / 80));
          g.fillStyle = rgb(i % 3 ? GULD : HVID, glimt);
          g.fill();
        }
      }
    }
    g.restore();
  }
  const vejen = (t) => (rolig ? 1 : 0.5 * klem(t / RUNDT, 0, 1) + 0.5 * glat(0, RUNDT, t));

  function tegn() {
    if (!W) return;
    kamera();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.roundRect(0, 0, W, H, 10);
    g.fillStyle = nat;
    g.fill();
    g.clip();
    skive();
    pladser();
    if (form && form !== 'rundt') linjer(form, ur - formVed);
    const rækken = alle.map((x) => [x, P(x.z, 0, x.y)[3]]).sort((p, q) => q[1] - p[1]);
    for (const [x, dyb] of rækken) if (dyb > 0.001) nål(x);
    if (form === 'rundt') rundt(ur - formVed);
    tråden();
    for (const [x, dyb] of rækken) if (dyb <= 0.001) nål(x);
    // Skiltene. Vest og øst står samme sted hele vejen, for billedet drejer om den linje
    const fast = 1 - glat(0.05, 0.3, Math.abs(drej)), inde = 1 - glat(0.05, 0.4, højde), y = b.cy;
    tekst(S.vest, b.cx - b.r * 1.5 - 4, y, { align: 'right', a: fast });
    tekst(S.øst, b.cx + b.r * 1.5 + 4, y, { align: 'left', a: fast });
    if (del < 3) tekst(S.tråd, b.cx, y + b.r * 0.12 + b.str, { a: inde * fast, str: b.str - 1 });
    tekst(S.minus, W - 8, H - b.str, { align: 'right', a: inde * fast, str: b.str - 1 });
    tekst(S.oppe, W / 2, b.str, { a: glat(0.75, 0.98, sh) * fast, fed: true, bund: true });
    tekst(S.langs, W / 2, b.str, { a: inde * fast, fed: true, bund: true });
    if (lukket && !set) tekst(S.træk, W / 2, b.str, { a: glat(0.5, 0.75, Math.abs(drej)), bund: true });
    g.restore();
  }

  // ---------- Tiden ----------
  const fjeder = (x, fart, mål, dt) => { const f = fart + ((mål - x) * 230 - fart * 19) * dt; return [x + f * dt, f]; };
  function glid(dt) {
    ur += dt;
    let mere = false;
    // Kameraet: først turen fra "set oppefra" til "set langs tråden" i én bevægelse
    if (!klar()) {
      intro += dt;
      mere = true;
      højde = rolig ? OPPE : OPPE * (1 - glat(DREJ[0], DREJ[1], intro));
      if (klar()) { højde = 0; skrivStart(); }
    } else {
      const sving = del === 3 && !rolig && (svunget ||= lukket && ur - formVed > RUNDT + 1), mål = oppe ? TOP : set ?? (sving ? SIDE : LANGS);
      const k = rolig ? 1 : 1 - Math.exp(-dt / (hånd ? 0.04 : sving && !set && !oppe ? 0.75 : 0.4)), nær = (x, m) => (Math.abs(m - x) < 0.002 ? m : x + (m - x) * k);
      [højde, drej] = [nær(højde, mål.højde), nær(drej, mål.drej)];
      if (højde !== mål.højde || drej !== mål.drej) mere = true;
    }
    for (const x of alle) {
      if (x.mål !== null && (x.v !== x.mål || x.a !== 1)) {
        if (rolig) Object.assign(x, { v: x.mål, a: 1 });
        else {
          for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.008)); i < n; i++) { [x.v, x.vf] = fjeder(x.v, x.vf, x.mål, dt / n); [x.a, x.af] = fjeder(x.a, x.af, 1, dt / n); }
          if (Math.abs(x.v - x.mål) + Math.abs(x.a - 1) + Math.abs(x.vf) + Math.abs(x.af) < 0.01) Object.assign(x, { v: x.mål, vf: 0, a: 1, af: 0 });
        }
        mere = true;
      }
      if (x.bedøm) { mere = true; if (ur >= x.bedøm) bedøm(x); }
      if (ur - x.ryst < 0.75 || ur - x.lys < 1.15) mere = true;
    }
    if (ur - kortVed < 1.3) mere = true;
    if (tilDel2) { mere = true; if (ur >= tilDel2) visFormer(); }
    if (form) {
      const t = ur - formVed;
      if (form !== 'rundt') { if (t < 1.4) mere = true; } else {
        mere = !rolig || !lukket || mere; // ringene løber, så længe siden er fremme
        // En nål lyser, når linjen når den, med en tone højere for hver
        while (spillet < 4 && (rolig || FRA + 2 * Math.PI * vejen(t) >= spillet * OPPE)) { const x = alle.find((q) => q.mål !== null && Math.round(Math.atan2(q.z, q.y) / OPPE + 4) % 4 === spillet); x.lys = ur; if (!rolig) lyd.streng(1.5 + 0.5 * spillet); spillet++; }
        if (!lukket && (rolig || t >= RUNDT)) luk();
      }
    }
    return mere;
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? Math.min(0.05, Math.max(0, nu - sidst) / 1000) : 0;
    sidst = nu;
    const mere = !boks.hidden && glid(dt);
    tegn();
    knapper();
    if (mere) ramme = requestAnimationFrame(billede);
    else sidst = 0;
  }
  const tegnIgen = () => { if (!ramme && levende) { sidst = 0; ramme = requestAnimationFrame(billede); } };
  function tilpas() {
    const r = kort.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    [W, H] = [r.width, r.height];
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    tegn();
    knapper(true);
  }
  // Knapperne på de fire pladser: kun i del 1, og når man ser langs tråden
  let fremme = null;
  function knapper(igen = false) {
    const nu = del === 1 && klar() && langs() && !oppe;
    if (nu === fremme && !igen) return;
    fremme = nu;
    b = geo();
    for (const k of steder) {
      const x = nåle[k.dataset.id], str = Math.max(44, 2 * PLADS * b.r);
      k.hidden = !nu;
      Object.assign(k.style, { left: `${b.cx + x.z * b.r}px`, top: `${b.cy - x.y * b.r}px`, width: `${str}px`, height: `${str}px` });
      navngiv(k, x);
    }
  }
  function navngiv(k, x) {
    k.setAttribute('aria-label', `${T.nål.navn(T.nål.sted[x.id], T.nål.vej[vejFor(x) ?? 'ingen'])}${x.rigtig ? ` ${T.nål.rigtig}` : ''}`);
    k.classList.toggle('rigtig', x.rigtig);
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Del 1: nålene ----------
  const vejFor = (x) => (x.mål === null ? null : RETNINGER[((Math.round(x.mål / OPPE) % 4) + 4) % 4].id);
  const antal = () => alle.filter((x) => x.rigtig).length;
  const skriv = (t, færdig = false) => { linje.textContent = t; linje.classList.toggle('løst', færdig); };
  function skrivStart() { if (del === 1) skriv(L.start + (erLøst ? ` ${L.løstFør}` : '')); }
  function vælgKort(id, ved = true) {
    kortValgt = id;
    if (ved) kortVed = ur;
    svarKort.forEach((k) => k.classList.toggle('valgt', k.dataset.kort === id && !nåle[id].rigtig));
    tegnIgen();
  }
  // Drejer nålen et kvart hak med uret, eller hen til vej ('op', 'højre', 'ned' eller 'venstre')
  function drejNål(id, vej = null) {
    const x = nåle[id];
    if (del !== 1 || x.rigtig || !klar()) return;
    if (vej) {
      const v = RETNINGER.indexOf(retningMed(vej)) * OPPE;
      x.mål = x.mål === null ? v : x.mål + Math.atan2(Math.sin(v - x.mål), Math.cos(v - x.mål));
      if (!x.a) x.v = v;
    } else if (x.mål === null) x.mål = x.v = 0;
    else x.mål += OPPE;
    x.bedøm = ur + STILLE;
    lyd.tik();
    vælgKort(id, false);
    navngiv(steder.find((k) => k.dataset.id === id), x);
    tegnIgen();
  }
  function bedøm(x) {
    x.bedøm = 0;
    if (vejFor(x) !== x.pil) {
      x.ryst = ur;
      lyd.nej();
      skriv(x.vink);
      return;
    }
    Object.assign(x, { rigtig: true, lys: ur });
    const n = antal();
    lyd.streng(1 + 0.25 * n);
    svarKort.find((k) => k.dataset.kort === x.id).classList.add('rigtig');
    vælgKort(null);
    navngiv(steder.find((k) => k.dataset.id === x.id), x);
    skriv(`${SVAR.find((q) => q.id === x.id).rigtig} ${L.antal(n)}`);
    if (n === 4) { lyd.opdaget(); tilDel2 = ur + (rolig ? 0.6 : 1.3); }
  }

  // ---------- Del 2: formerne ----------
  function visFormer() {
    tilDel2 = 0;
    del = 2;
    const fokus = felt.contains(document.activeElement);
    boks.classList.add('del2');
    $('.oeg-svar').hidden = true;
    $('.oeg-former').hidden = false;
    skriv(L.alle);
    knapper(true);
    if (fokus) former[0].focus({ preventScroll: true });
  }
  function vælgForm(id) {
    if (del !== 2 || form === 'rundt' || id === form) return;
    form = id;
    formVed = ur;
    if (oppe) sætOppe(false); // formen ses langs tråden
    former.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.form === id)));
    lyd.klik();
    if (id === 'rundt') { skriv(''); if (!rolig) lyd.sus(RUNDT); } else {
      const med = passer(id);
      for (const x of alle) { if (med.includes(x.id)) x.lys = ur + 0.4; else x.ryst = ur + 0.45; }
      skriv(L.former[id]);
    }
    tegnIgen();
  }
  function luk() {
    lukket = true;
    del = 3;
    skriv(L.former.rundt, true);
    boks.classList.add('fundet');
    $('.oeg-former').hidden = true;
    if (!erLøst) påLøst?.();
    else lyd.opdaget();
    erLøst = true;
    const E = T.efter;
    efter.innerHTML = `<div class="tg-idag oeg-ved"><p class="tg-idag-titel">${esc(T.ved)}</p><p>${esc(KERNESÆTNING)}</p></div>`
      + `<div class="tg-idag"><p class="tg-idag-titel">${esc(E.titel)}</p><p>${esc(E.tekst)}</p></div>${T.påVej ? `<p class="oeg-paa-vej">${esc(T.påVej)}</p>` : ''}`
      + `<div class="tg-videre-række">${påVidere && T.videre ? `<button class="knap tg-videre">${esc(T.videre)} ›</button>` : ''}<button class="knap tg-igen">${esc(T.igen)}</button></div>`;
    efter.hidden = false;
  }
  function sætOppe(til) {
    oppe = til;
    set = null;
    kontakt.sæt(til);
    tegnIgen();
  }

  // ---------- Fingeren og tasterne ----------
  let træk = null, slugt = false; // træk i en nål: { k, id, x, y }. slugt: klikket efter et træk tæller ikke
  const ned = (h) => {
    if (!h.isPrimary) return;
    const k = h.target.closest('.oeg-sted');
    slugt = false;
    if (k) { træk = { id: k.dataset.id, nr: h.pointerId, x: h.clientX, y: h.clientY }; return; }
    if (h.target !== lærred) return;
    if (!klar()) { intro = introSlut() - 0.001; tegnIgen(); return; } // et tryk på billedet springer drejningen over
    if (del !== 3 || !lukket) return;
    hånd = { nr: h.pointerId, x: h.clientX, y: h.clientY, højde, drej };
    if (oppe) sætOppe(false);
    set = { højde, drej };
    lærred.setPointerCapture?.(h.pointerId);
  };
  const flyt = (h) => {
    if (hånd?.nr !== h.pointerId) return;
    set = { højde: klem(hånd.højde + (h.clientY - hånd.y) / 160, 0, OPPE), drej: klem(hånd.drej - (h.clientX - hånd.x) / 200, -1.2, 1.2) };
    tegnIgen();
  };
  const op = (h) => {
    if (hånd?.nr === h.pointerId) hånd = null;
    if (træk?.nr !== h.pointerId) return;
    const dx = h.clientX - træk.x, dy = h.clientY - træk.y, { id } = træk;
    træk = null;
    if (h.type !== 'pointerup' || Math.hypot(dx, dy) < 18) return;
    slugt = true;
    drejNål(id, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'højre' : 'venstre') : dy > 0 ? 'ned' : 'op');
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (!k) return;
    if (k.classList.contains('oeg-sted')) { if (!slugt || h.detail === 0) drejNål(k.dataset.id); slugt = false; }
    else if (k.dataset.kort) { lyd.klik(); if (oppe) sætOppe(false); vælgKort(k.dataset.kort); }
    else if (k.dataset.form) vælgForm(k.dataset.form);
    else if (k === kontakt.knap) { if (klar()) { lyd.klik(); sætOppe(!oppe); } }
    else if (k.classList.contains('ag-forord-knap')) visGåden();
    else if (k.classList.contains('tg-videre')) påVidere?.();
    else if (k.classList.contains('tg-igen')) {
      fjern();
      lavGåde(felt, null, { rolig, tekster, løst: true, påLøst, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    }
  };
  // Piletasterne op og ned på en nål. Til siderne kommer de gennem tast (js/opdagelser.js), for ellers bladrer de
  const tasten = (h) => {
    const k = h.target.closest?.('.oeg-sted'), vej = { ArrowUp: 'op', ArrowDown: 'ned' }[h.key];
    if (k && vej) { h.preventDefault(); drejNål(k.dataset.id, vej); }
  };
  const tast = (retning, mål) => {
    const k = mål?.closest?.('.oeg-sted');
    if (k) drejNål(k.dataset.id, retning > 0 ? 'højre' : 'venstre');
    return Boolean(k);
  };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: op, click: klik, keydown: tasten };
  for (const [navn, f] of Object.entries(lyttere)) felt.addEventListener(navn, f);

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager.disconnect();
    for (const [navn, f] of Object.entries(lyttere)) felt.removeEventListener(navn, f);
    felt.classList.remove('tg-felt');
    felt.replaceChildren();
  }

  if (medForord) skriv(L.drejer);
  else skrivStart();
  tilpas();
  return Object.assign(api, {
    fjern,
    tast,
    test: {
      visGåden, drejNål, vælgForm, oppefra: sætOppe,
      // Spoler frem i små skridt og tegner én gang til sidst
      spol: (sek) => { for (let i = 0; i < sek / 0.02; i++) glid(0.02); tegn(); knapper(); tegnIgen(); },
      tilstand: () => {
        b = geo();
        return { forord: Boolean($('.ag-forord')), kører: Boolean(ramme), del, klar: klar(), højde: højde / RAD, drej: drej / RAD, oppe, antal: antal(), form, lukket, løst: erLøst, linje: linje.textContent, W, H, r: b.r,
          nåle: Object.fromEntries(alle.map((x) => [x.id, { vej: vejFor(x), rigtig: x.rigtig, venter: Boolean(x.bedøm), ryster: ur - x.ryst < 0.7 && ur >= x.ryst }])),
          sted: Object.fromEntries(alle.map((x) => [x.id, { x: b.cx + x.z * b.r, y: b.cy - x.y * b.r }])) };
      },
    },
  });
}
