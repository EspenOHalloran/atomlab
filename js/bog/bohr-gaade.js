// Gåden i bogen om Niels Bohr: "Stjernens streger" (Opdagelserne, docs/drejebog-bohr.md, afsnit 6, B4 24. december 2026).
// Del 1: Hydrogens bånd trækkes op på stjernens (eller et tryk, eller Enter). Hver anden streg passer (✓), og to får et "?".
// Del 2: Tre atomer på kort. Et kort trækkes hen på billedet, eller man trykker på det, og atomets bånd lægger sig på stjernens.
// Kun helium, der mangler en elektron, giver alle fem. Så tændes stjernen, og atomet viser et hop for hver streg.
// Bagefter kan man se den røde streg i en lup: Stjernens og hydrogens står 0,3 nm fra hinanden, under en pixel på båndet.
//
// lavGåde(felt, _, { rolig, tekster, løst, påLøst, påVidere, medForord }) som i de andre bøger. Teksterne er GÅDE, og stregerne
// STJERNE og ATOMER i js/data/opdagelser/bohr.js. Lærredet er 2D og tegner kun, når noget bevæger sig.
//
// Det, tegningen snyder med: I stjernens lys er de fleste af stregerne mørke, og her er alle lyse og lige stærke (teksten siger det).
// Fotografiet fra 1896 viste kun de blå og violette streger. Den samme elektron tager alle fem hop, og kernen er tegnet alt for stor.

import { lyd } from '../lyd.js';
import { lysFarve } from '../data/lysfarve.js';
import { ATOMER, STJERNE, STJERNEHOP, UDSNIT, atomMed, passerMed } from '../data/opdagelser/bohr.js';

const NAT = [19, 20, 27], LYSBLÆK = [224, 221, 210], GUL = [255, 208, 84], STJERNELYS = [205, 222, 255];
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const TÆT = 0.6; // så langt op skal båndet være trukket (0-1), før det selv falder på plads
const HVER = 0.34, FØRST = 0.25; // sekunder mellem stregerne, der bliver sammenlignet, og før den første
const HOP_FØRST = 0.9, HOP_HVER = 0.6; // sekunder: stjernen tændes, og så kommer hoppene ét for ét
// Små stjerner på himlen: [x, y, størrelse], x og y fra 0 til 1
const HIMMEL = Array.from({ length: 46 }, (_, i) => [(i * 0.6180340) % 1, (i * 0.7548777 + 0.13) % 1, 0.5 + ((i * 7) % 5) * 0.16]);

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const farve = (nm) => lysFarve(nm).map((x) => Math.round(x * 255));
const lysere = (c, t) => c.map((x) => Math.round(x + (255 - x) * t));
// Atomets tegning på kortet: kernen (større for helium) og elektronerne på en ring. En stiplet plads viser den, der mangler
const ikon = ({ elektroner, kerne }) => `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><circle cx="16" cy="16" r="12"/><circle class="fyldt" cx="16" cy="16" r="${kerne === 2 ? 4.4 : 3}"/><circle class="fyldt" cx="28" cy="16" r="2.6"/>${elektroner === 2 ? '<circle class="fyldt" cx="4" cy="16" r="2.6"/>' : kerne === 2 ? '<circle class="mangler" cx="4.6" cy="16" r="3.4"/>' : ''}</svg>`;

export function lavGåde(felt, _anagram, { rolig = false, tekster = {}, løst = false, påLøst = null, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, L = T.linjer, S = T.skilte;
  let levende = true, erLøst = løst;
  let W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, ur = 0;
  let del = 1; // 1: hydrogens bånd, 2: de tre atomer, 3: atomet er fundet
  let løstVed = 0, hoppet = 0, lup = false;
  // Båndet, der lægges på: k er pladsen (0 hjemme, 1 på stjernens bånd), mål det, den glider mod, og vist så mange streger, der er sammenlignet
  let bånd = { id: 'hydrogen', k: 0, mål: 0, lagt: false, lagtVed: 0, vist: 0, slut: false };
  let hånd = null, slugt = false; // et træk i båndet eller i et kort
  const prøvet = new Set();

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="tg oeg bog-bg"><div class="oeg-kort"><canvas role="img" aria-label="${esc(T.alt)}"></canvas><button class="bg-strimmel" aria-label="${esc(T.strimmel)}"></button></div>`
    + '<div class="tg-side"><p class="hs-linje tg-linje" aria-live="polite"></p>'
    + `<div class="oeg-former" role="group" aria-label="${esc(T.kortTitel)}" hidden>${ATOMER.map((a) => `<button class="oeg-form bg-atom" data-atom="${a.id}" aria-pressed="false">${ikon(a)}<span>${esc(T.atomer[a.id][0])}<small>${esc(T.atomer[a.id][1])}</small></span></button>`).join('')}</div>`
    + '<div class="tg-efter" hidden></div></div></div>';
  const $ = (s) => felt.querySelector(s), $$ = (s) => [...felt.querySelectorAll(s)];
  const boks = $('.bog-bg'), kort = $('.oeg-kort'), lærred = $('canvas'), strimmel = $('.bg-strimmel'), linje = $('.tg-linje'), efter = $('.tg-efter');
  const atomer = $$('.bg-atom');
  const g = lærred.getContext('2d');
  const skrift = getComputedStyle(felt).fontFamily || 'sans-serif';
  const skriv = (t, færdig = false) => { linje.textContent = t; linje.classList.toggle('løst', færdig); };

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
    tilpas();
    if (!rolig && boks.animate) boks.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    tegnIgen();
  }

  // ---------- Pladserne ----------
  // Stjernen står til venstre for båndet, eller over det, når billedet er smalt eller højt. Under båndet er båndets hjem, og når
  // gåden er løst, står atomet dér
  function geo() {
    const str = H < 280 || W < 420 ? 13 : 15, over = H > W * 0.95 || (W < 480 && H >= 270);
    const række = over ? klem(H * 0.17, 44, 120) : 0, side = over ? 0 : klem(W * 0.2, 66, 190);
    const bx = over ? 14 : side + 6, bb = W - bx - 14;
    const y = række + str * 3.3 + 6, rum = H - y - 10;
    const bh = klem(rum * 0.27, 34, 100), sh = bh * 0.62, yT = y + bh * 0.52;
    const yH = y + bh + (rum - bh - sh - str * 1.6) * 0.62;
    const nede = yT + sh + str * 1.9; // under det lagte bånd og dets navn: her står atomet eller luppen
    return { str, over, bx, bb, y, bh, sh, yT, yH, nede, h: H - nede - 8, stjerne: over ? [W / 2, række * 0.52 + 4] : [side / 2 + 2, y + bh * 0.5], stor: over ? klem(række * 0.3, 12, 30) : klem(side * 0.24, 14, 40) };
  }
  const xVed = (nm, p) => p.bx + p.bb * (UDSNIT[0] - nm) / (UDSNIT[0] - UDSNIT[1]);
  const båndY = (p) => p.yH + (p.yT - p.yH) * bånd.k;
  // Stregerne i den rækkefølge, de sammenlignes: først dem, der passer, og så dem, der er tilbage
  const orden = () => { const med = passerMed(bånd.id); return [...med, ...STJERNE.map((_, i) => i).filter((i) => !med.includes(i))]; };

  // ---------- Tegningen ----------
  function tekst(t, x, y, { align = 'center', str = geo().str, a = 1, fed = false, c = LYSBLÆK } = {}) {
    if (!t || a < 0.02) return;
    g.font = `${fed ? 'bold ' : ''}${str}px ${skrift}`;
    const l = g.measureText(t).width, vx = klem(align === 'center' ? x - l / 2 : align === 'right' ? x - l : x, 5, Math.max(5, W - l - 5));
    g.save();
    g.globalAlpha *= a;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = rgb(NAT);
    g.lineWidth = 4;
    g.strokeText(t, vx, y);
    g.fillStyle = rgb(c);
    g.fillText(t, vx, y);
    g.restore();
  }
  function skær(x, y, r, c, a) {
    if (a < 0.01) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, rgb(c, a));
    f.addColorStop(0.3, rgb(c, a * 0.35));
    f.addColorStop(1, rgb(c, 0));
    g.fillStyle = f;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  function himlen(p) {
    const tændt = del === 3 ? (rolig ? 1 : glat(0, 0.9, ur - løstVed)) : 0, [x, y] = p.stjerne, r = p.stor;
    for (const [a, b, s] of HIMMEL) { cirkel(a * W, b * H, s); g.fillStyle = rgb(STJERNELYS, 0.22 + 0.3 * tændt); g.fill(); }
    skær(x, y, r * (1.5 + 2.2 * tændt), STJERNELYS, 0.3 + 0.7 * tændt);
    g.strokeStyle = rgb(STJERNELYS, 0.35 + 0.6 * tændt);
    g.lineWidth = 1 + tændt;
    const l = r * (0.7 + 0.9 * tændt);
    for (const [dx, dy] of [[1, 0], [0, 1]]) { g.beginPath(); g.moveTo(x - dx * l, y - dy * l); g.lineTo(x + dx * l, y + dy * l); g.stroke(); }
    cirkel(x, y, r * (0.2 + 0.12 * tændt));
    g.fillStyle = rgb([240, 245, 255], 0.65 + 0.35 * tændt);
    g.fill();
    if (p.over) tekst(S.stjerne, x + r * 1.9, y, { align: 'left' });
    else tekst(S.stjerne, x, y + r * 1.75);
  }
  function kasse(x, y, b, h, c = LYSBLÆK) {
    g.fillStyle = 'rgb(7, 7, 11)';
    g.fillRect(x, y, b, h);
    g.strokeStyle = rgb(c, 0.75);
    g.lineWidth = 1.1;
    g.strokeRect(x - 0.5, y - 0.5, b + 1, h + 1);
  }
  function streg(x, y, h, nm, p, a = 1) {
    const c = farve(nm), bred = 9;
    const f = g.createLinearGradient(x - bred, 0, x + bred, 0);
    for (const [u, s] of [[0, 0], [0.5, 0.55 * a], [1, 0]]) f.addColorStop(u, rgb(c, s));
    g.fillStyle = f;
    g.fillRect(Math.max(p.bx, x - bred), y, Math.min(p.bx + p.bb, x + bred) - Math.max(p.bx, x - bred), h);
    g.fillStyle = rgb(lysere(c, 0.15), a);
    g.fillRect(x - 1.5, y, 3, h);
  }
  function båndene(p) {
    kasse(p.bx, p.y, p.bb, p.bh);
    tekst(S.lys, p.bx, p.y - p.str * 2.5, { align: 'left', str: p.str + 1, fed: true });
    STJERNE.forEach((nm) => streg(xVed(nm, p), p.y, p.bh, nm, p));
    // Atomets bånd ligger oven på den nederste del af stjernens
    const y = båndY(p), atom = atomMed(bånd.id), fri = del === 1 && !bånd.lagt;
    if (fri && !hånd?.trukket && bånd.mål === 0) { // pladsen, det skal op til
      g.setLineDash([5, 5]);
      g.strokeStyle = BLÅ;
      g.lineWidth = 1.5;
      g.strokeRect(p.bx - 3, p.y - 3, p.bb + 6, p.bh + 6);
      g.setLineDash([]);
    }
    kasse(p.bx, y, p.bb, p.sh);
    atom.streger.forEach((nm) => streg(xVed(nm, p), y, p.sh, nm, p));
    if (fri) { // lyseblå: det kan trækkes
      const k = rolig || hånd ? 1 : 1.5 + 0.8 * Math.sin(ur * 4);
      g.strokeStyle = BLÅ_KANT;
      g.lineWidth = 5;
      g.strokeRect(p.bx - 2, y - 2, p.bb + 4, p.sh + 4);
      g.strokeStyle = BLÅ;
      g.lineWidth = 2 + k * 0.6;
      g.strokeRect(p.bx - 2, y - 2, p.bb + 4, p.sh + 4);
      if (bånd.k < 0.3) tekst(`↑ ${S.træk}`, p.bx + p.bb / 2, y - p.str, { c: [140, 214, 247], fed: true });
    }
    tekst(T.bånd[bånd.id], p.bx, y + p.sh + p.str, { align: 'left' });
    // Mærkerne over stjernens bånd: ✓ ved en streg, der passer, og ? ved en, der er tilbage
    const med = passerMed(bånd.id);
    orden().slice(0, bånd.vist).forEach((i, nr) => {
      const x = xVed(STJERNE[i], p), ok = med.includes(i), ny = rolig ? 0 : 1 - glat(0, 0.5, ur - bånd.lagtVed - FØRST - nr * HVER), yy = p.y - p.str * 0.85;
      if (ny > 0) skær(x, p.y + p.bh / 2, p.bh * 0.8, farve(STJERNE[i]), 0.8 * ny);
      if (ok) { // et tegnet flueben, for skriften har det ikke altid
        g.strokeStyle = rgb(LYSBLÆK);
        g.lineWidth = 2.4;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(x - 5, yy);
        g.lineTo(x - 1.5, yy + 4);
        g.lineTo(x + 5.5, yy - 5);
        g.stroke();
        g.lineCap = 'butt';
      } else tekst('?', x, yy, { str: p.str + 5 + 6 * ny, fed: true, c: GUL });
    });
  }
  // Atomet med ringene 4 og 6-10 (afstandene passer: n² gange så langt ude) og et hop for hver streg op til dens plads på båndet
  function atomet(p, a) {
    const R = p.bb * 0.93, r = (n) => R * n * n / 100, x0 = p.bx + 8, y0 = p.nede + p.h * 0.56, høj = Math.max(12, p.h * 0.42);
    g.save();
    g.globalAlpha = a;
    g.beginPath();
    g.rect(p.bx - 8, p.nede, p.bb + 22, p.h + 8);
    g.clip();
    const nu = rolig ? 99 : ur - løstVed - HOP_FØRST;
    for (const n of [4, 6, 7, 8, 9, 10]) { cirkel(x0, y0, r(n)); g.strokeStyle = rgb(LYSBLÆK, n === 4 ? 0.85 : 0.4); g.lineWidth = n === 4 ? 1.8 : 1.1; g.stroke(); }
    skær(x0, y0, 20, [255, 190, 130], 0.5);
    cirkel(x0, y0, 5.5);
    g.fillStyle = 'rgb(255, 214, 170)';
    g.fill();
    g.restore();
    STJERNEHOP.forEach(([fra, til], i) => {
      const t = (nu - i * HOP_HVER) / 0.5;
      if (t <= 0) return;
      // Hoppene ligger over hinanden: det første øverst, så strålerne op til båndet ikke krydser ringenes tal
      const dy = -høj + 2 * høj * i / 4, c = farve(STJERNE[i]), xR = (n) => x0 + Math.sqrt(Math.max(0, r(n) ** 2 - Math.min(Math.abs(dy), r(n) * 0.9) ** 2)), yR = (n) => y0 + Math.sign(dy) * Math.min(Math.abs(dy), r(n) * 0.9);
      const A = [xR(fra), yR(fra)], B = [xR(til), yR(til)], k = glat(0, 1, t), D = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
      g.save();
      g.globalAlpha = a;
      const X = xVed(STJERNE[i], p); // strålen op til stregen
      g.strokeStyle = rgb(c, 0.2 + 0.6 * (rolig ? 0 : 1 - glat(0.8, 2.6, t)));
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(...A);
      g.lineTo(X, p.yT + p.sh + 2);
      g.stroke();
      g.strokeStyle = rgb(c);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(...A);
      g.lineTo(...D);
      g.stroke();
      if (k > 0.95) { const v = Math.atan2(B[1] - A[1], B[0] - A[0]); g.beginPath(); for (const w of [-0.45, 0.45]) { g.moveTo(...B); g.lineTo(B[0] - 9 * Math.cos(v + w), B[1] - 9 * Math.sin(v + w)); } g.stroke(); }
      cirkel(...D, 4);
      g.fillStyle = BLÅ;
      g.fill();
      g.restore();
      tekst(String(fra), A[0] + 9, A[1], { a, str: p.str - 1, align: 'left' });
    });
    tekst(r(4) > 56 ? `${S.ring} 4` : '4', x0 + r(4) - 9, y0, { a, str: p.str - 1, align: 'right' }); // ved det midterste hop
  }
  // Luppen: 0,3 nm er tydelige her. Rødt er til venstre, så hydrogens (656,3) står til venstre for stjernens (656,0)
  function luppen(p) {
    const r = Math.max(24, Math.min(p.h / 2 - 3, p.bb * 0.24, 92)), x = p.bx + r + 6, y = p.nede + p.h / 2, X = xVed(STJERNE[0], p), pr = r * 0.62 / 0.3;
    g.strokeStyle = rgb(LYSBLÆK, 0.55);
    g.lineWidth = 1;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + s * 3, p.yT + p.sh); g.lineTo(x + s * r * 0.8, y - r * 0.6); g.stroke(); }
    g.save();
    cirkel(x, y, r);
    g.fillStyle = 'rgb(7, 7, 11)';
    g.fill();
    g.clip();
    const midt = (STJERNE[0] + ATOMER[0].streger[0]) / 2;
    [[STJERNE[0], y - r], [ATOMER[0].streger[0], y]].forEach(([nm, top]) => { g.fillStyle = rgb(farve(nm)); g.fillRect(x + (midt - nm) * pr - r * 0.07, top, r * 0.14, r); });
    g.fillStyle = rgb(LYSBLÆK, 0.5);
    g.fillRect(x - r, y - 0.5, 2 * r, 1);
    g.restore();
    cirkel(x, y, r);
    g.strokeStyle = 'rgb(210, 179, 106)';
    g.lineWidth = 4;
    g.stroke();
    T.lup.skilte.forEach((t, i) => tekst(t, x + r + 12, y + (i ? 1 : -1) * r * 0.45, { align: 'left' }));
  }
  function tegn() {
    if (boks.hidden || !W) return;
    const p = geo();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    himlen(p);
    if (del === 3) { if (lup) luppen(p); else atomet(p, rolig ? 1 : glat(0.3, 0.9, ur - løstVed)); }
    båndene(p);
    const fri = del === 1 && !bånd.lagt && bånd.mål === 0, h = Math.max(48, p.sh + 8);
    strimmel.hidden = !fri;
    if (fri) Object.assign(strimmel.style, { left: `${p.bx - 4}px`, top: `${båndY(p) + p.sh / 2 - h / 2}px`, width: `${p.bb + 8}px`, height: `${h}px` });
  }

  // ---------- Tiden ----------
  function glid(dt) {
    ur += dt;
    let mere = del === 1 && !bånd.lagt && !rolig; // den lyseblå kant
    if (!hånd?.trukket && bånd.k !== bånd.mål) {
      const k = bånd.k + (bånd.mål - bånd.k) * (rolig ? 1 : 1 - Math.exp(-dt / 0.13));
      bånd.k = Math.abs(bånd.mål - k) < 0.004 ? bånd.mål : k;
      mere = true;
    }
    if (bånd.mål === 1 && bånd.k === 1 && !bånd.lagt) Object.assign(bånd, { lagt: true, lagtVed: ur });
    if (bånd.lagt && !bånd.slut) {
      mere = true;
      const t = ur - bånd.lagtVed, n = rolig ? 5 : klem(Math.floor((t - FØRST) / HVER) + 1, 0, 5), med = passerMed(bånd.id).length;
      while (bånd.vist < n) {
        if (!rolig) { if (bånd.vist < med) lyd.streng(900 / STJERNE[orden()[bånd.vist]]); else lyd.tik(); }
        bånd.vist++;
      }
      if (rolig || t > FØRST + 5 * HVER + 0.3) sammenlignet();
    } else if (bånd.lagt && ur - bånd.lagtVed < 3) mere = true;
    if (del === 3 && !rolig) {
      const t = ur - løstVed - HOP_FØRST;
      while (hoppet < 5 && t >= hoppet * HOP_HVER) { lyd.streng(900 / STJERNE[hoppet]); hoppet++; }
      if (t < 5 * HOP_HVER + 2) mere = true;
    }
    return mere;
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? klem((nu - sidst) / 1000, 0, 0.05) : 0;
    sidst = nu;
    const mere = !boks.hidden && glid(dt);
    tegn();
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
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Handlingerne ----------
  function lægHydrogen() {
    if (del !== 1 || bånd.mål === 1) return;
    bånd.mål = 1;
    lyd.klik();
    tegnIgen();
  }
  function vælgAtom(id) {
    if (del !== 2 || (id === bånd.id && prøvet.has(id))) return;
    bånd = { id, k: id === bånd.id ? 1 : 0, mål: 1, lagt: false, lagtVed: 0, vist: 0, slut: false };
    prøvet.add(id);
    atomer.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.atom === id)));
    lyd.klik();
    skriv('');
    tegnIgen();
  }
  function sammenlignet() {
    bånd.slut = true;
    if (del === 1) {
      del = 2;
      const fokus = felt.contains(document.activeElement);
      $('.oeg-former').hidden = false;
      skriv(L.første);
      if (fokus) atomer[0].focus({ preventScroll: true });
      return;
    }
    if (passerMed(bånd.id).length < STJERNE.length) { lyd.nej(); skriv(L.atomer[bånd.id]); return; }
    løs();
  }
  function løs() {
    del = 3;
    løstVed = ur;
    skriv(L.atomer.heliumEn, true);
    boks.classList.add('fundet');
    $('.oeg-former').hidden = true;
    if (!erLøst) påLøst?.();
    else lyd.opdaget();
    erLøst = true;
    const U = T.lup;
    efter.innerHTML = T.efter.map((x) => `<div class="tg-idag"><p class="tg-idag-titel">${esc(x.titel)}</p><p>${esc(x.tekst)}</p></div>`).join('')
      + `<div class="tg-idag bg-lup"><button class="knap bg-lup-knap" aria-pressed="false">${esc(U.knap)}</button><div class="bg-lup-tekst" hidden><p>${esc(U.tekst)}</p><button class="hvorfor bg-spørg" aria-expanded="false">${esc(U.spørg)}</button><p class="bg-svar" hidden>${esc(U.svar)}</p></div></div>`
      + `<p class="oeg-paa-vej">${esc(T.ærligt)}</p>`
      + `<div class="tg-videre-række">${påVidere && T.videre ? `<button class="knap tg-videre">${esc(T.videre)} ›</button>` : ''}<button class="knap tg-igen">${esc(T.igen)}</button></div>`;
    efter.hidden = false;
  }
  function sætLup(til) {
    lup = til;
    boks.classList.toggle('med-lup', til); // på et smalt felt bliver billedet stående øverst, mens man læser
    $('.bg-lup-knap')?.setAttribute('aria-pressed', String(til));
    const t = $('.bg-lup-tekst');
    if (t) t.hidden = !til;
    tegnIgen();
  }

  // ---------- Fingeren og tasterne ----------
  const ned = (h) => {
    if (!h.isPrimary || h.button) return;
    slugt = false;
    const k = h.target.closest('.bg-strimmel, .bg-atom');
    if (!k || (k === strimmel && bånd.mål === 1)) return;
    hånd = { nr: h.pointerId, k, x: h.clientX, y: h.clientY, fra: bånd.k, trukket: false };
    k.setPointerCapture?.(h.pointerId);
  };
  const flyt = (h) => {
    if (hånd?.nr !== h.pointerId) return;
    const dx = h.clientX - hånd.x, dy = h.clientY - hånd.y;
    if (!hånd.trukket && Math.hypot(dx, dy) < 8) return;
    hånd.trukket = true;
    if (hånd.k === strimmel) { const p = geo(); bånd.k = klem(hånd.fra - dy / (p.yH - p.yT), -0.15, 1.2); } else {
      hånd.k.classList.add('holdt');
      hånd.k.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    tegnIgen();
  };
  const op = (h) => {
    if (hånd?.nr !== h.pointerId) return;
    const { k, trukket } = hånd;
    hånd = null;
    if (!trukket) return; // et tryk: klikket klarer det
    slugt = true;
    if (k === strimmel) {
      if (h.type === 'pointerup' && bånd.k >= TÆT) lægHydrogen();
      else { bånd.mål = 0; skriv(L.vink); }
    } else {
      k.classList.remove('holdt');
      k.style.transform = '';
      const l = lærred.getBoundingClientRect();
      if (h.type === 'pointerup' && h.clientX > l.left && h.clientX < l.right && h.clientY > l.top && h.clientY < l.bottom) vælgAtom(k.dataset.atom);
      else skriv(L.vinkKort);
    }
    tegnIgen();
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (!k) return;
    if (slugt && h.detail !== 0) { slugt = false; if (k === strimmel || k.dataset.atom) return; }
    if (k === strimmel) lægHydrogen();
    else if (k.dataset.atom) vælgAtom(k.dataset.atom);
    else if (k.classList.contains('ag-forord-knap')) visGåden();
    else if (k.classList.contains('bg-lup-knap')) { lyd.klik(); sætLup(!lup); }
    else if (k.classList.contains('bg-spørg')) { const s = $('.bg-svar'); s.hidden = !s.hidden; k.setAttribute('aria-expanded', String(!s.hidden)); lyd.klik(); }
    else if (k.classList.contains('tg-videre')) påVidere?.();
    else if (k.classList.contains('tg-igen')) {
      fjern();
      lavGåde(felt, null, { rolig, tekster, løst: true, påLøst, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    }
  };
  const tasten = (h) => { if (h.target === strimmel && h.key === 'ArrowUp') { h.preventDefault(); lægHydrogen(); } };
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

  skriv(L.start + (erLøst ? ` ${L.løstFør}` : ''));
  tilpas();
  tegnIgen();
  return Object.assign(api, {
    fjern,
    test: {
      visGåden, lægHydrogen, vælgAtom, lup: sætLup,
      // Spoler frem i små skridt og tegner én gang til sidst
      spol: (sek) => { for (let i = 0; i < sek / 0.02; i++) glid(0.02); tegn(); tegnIgen(); },
      tilstand: () => {
        const p = geo();
        return { forord: Boolean($('.ag-forord')), kører: Boolean(ramme), del, atom: bånd.id, k: bånd.k, lagt: bånd.lagt, vist: bånd.vist, passer: bånd.slut ? passerMed(bånd.id).length : null, hoppet, lup, løst: erLøst, linje: linje.textContent, W, H,
          bånd: { x: p.bx, b: p.bb, y: p.y, h: p.bh, hjem: p.yH, mål: p.yT }, plads: p.h };
      },
      // Farven i stjernens bånd (over det lagte bånd) ved en bølgelængde
      pixel: (nm) => { const p = geo(); return [...g.getImageData(Math.round(xVed(nm, p) * dpr), Math.round((p.y + p.bh * 0.2) * dpr), 1, 1).data]; },
    },
  });
}
