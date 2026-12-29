// "Find splinten" i bogen om Marie Curie (Opdagelserne, docs/drejebog-curie.md afsnit 8, C6 25. december 2026).
// Først fotoet af røntgenvognen og introduktionen. Så spillet: Røret tager et billede fra sted 1 og et fra sted 2, man trækker en snor fra
// hvert sted til den skygge, det gav, og dér, hvor snorene krydser, er splinten. Tre splinter i forskellig dybde, og til sidst alle tre.
//
// Reglerne og teksterne står i js/data/opdagelser/curie-splint.js og geometrien i js/data/splint.js. lavSplint(felt, { rolig, lav, tekster,
// påVidere, medForord }) som i de andre bøger. Tegner kun, når noget bevæger sig.
//
// Tegningen er i centimeter: x langs pladen, y op fra den (X og Y laver det om til skærmen). kam er zoomet: 0 er røret og hele benet, 1 er
// benet og 2 er tæt på snorene. Pladen set ovenfra (filmen) ligger nederst med de samme x'er, så en skygge på filmen er lige under snoren.
//
// Det, tegningen snyder med (til "Ærligt talt" i C8): Flytningen er tegnet 3 gange så stor (det siger siden). Røret i 60 cm højde, de tre
// splinter og deres pladser er vores. Marie skrev, at man kan bruge én snor og en lineal og læse dybden uden at regne. De to snore, der
// krydser, er den samme trekant, tegnet hvor den er. Strålerne kan ikke ses, og røret og benet er tegnet forenklet.

import { SPLINTER, STEDER, gør, muligt, nytSpil } from '../data/opdagelser/curie-splint.js';
import { D, H as RØR_H, flytning, kryds, skygge, snorX } from '../data/splint.js';
import { lyd } from '../lyd.js';

const BLÆK = [23, 21, 26], PAPIR = [241, 233, 216], HUD = [226, 197, 168], TØJ = [120, 132, 142], TRÆ = [196, 172, 138], METAL = [70, 76, 88], KNOGLE = [250, 246, 234], FILM = [30, 30, 37], STRÅLE = [126, 108, 200];
const SNOR = [[24, 82, 128], [150, 84, 22]]; // snoren og tallet for hvert sted
const BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const VARER = { billede: 1.7, rør: 1, snor: 0.7, afslør: 1.3, skift: 0.9 };

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const bland = (a, b, t) => a.map((x, i) => Math.round(mix(x, b[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const komma = (x) => String(Math.round(x * 10) / 10).replace('.', ',');

// Skyggerne af de tre splinter og krydset (cm på tegningen)
const PLADSER = SPLINTER.map((p) => { const sk = STEDER.map((r) => skygge(r, p)); return { ...p, sk, kryds: kryds(STEDER[0], sk[0], STEDER[1], sk[1]) }; });

// Kroppens dele set fra siden (cm). form: punkter, der bliver til en blød kurve. ærme: til hvilket x tøjet går. knogler: [x0, y0, x1, y1, bredde]
const KROP = {
  underben: { ærme: -19, form: [[-75, 15], [-30, 13], [-18, 11.8], [-4, 11.2], [6, 9.4], [15, 8.2], [18, 13], [19.5, 22], [22.5, 24.6], [25, 21], [25.4, 10], [25.6, 3], [23, 0], [19, 0.2], [14, 1.6], [4, 0.6], [-6, 0], [-18, 1], [-30, 2], [-75, 2]], knogler: [[-75, 9, 15, 6, 2.6], [-75, 5.2, 14, 3.4, 1.2], [17, 4, 22, 2.4, 3.2], [20, 8, 22, 21, 1.8]] },
  underarm: { ærme: -18, form: [[-75, 11], [-28, 9.6], [-14, 8.6], [-2, 7.8], [8, 5.8], [15, 5.6], [22, 4.4], [30, 2.6], [32, 1.2], [30, 0], [18, 0], [9, 0.8], [-2, 0], [-16, 0.3], [-30, 1], [-75, 1]], knogler: [[-75, 6.6, 9, 4, 1.5], [-75, 3.2, 9, 2.4, 1.3], [11, 3.2, 20, 2.5, 1.3], [21, 2.3, 29, 1.4, 1]] },
  lår: { ærme: -17, form: [[-75, 20], [-28, 19], [-10, 17.8], [4, 16], [13, 14.2], [19, 15.6], [25, 14.6], [30, 12], [75, 11], [75, 2.6], [32, 2], [22, 1.6], [12, 0.8], [0, 0], [-20, 0], [-75, 0]], knogler: [[-75, 7.4, 17, 7, 3.2], [23, 7.4, 75, 7, 3], [20, 13, 22.5, 12.4, 2.4]] },
};
const SPLINTFORM = [[-0.75, 0.1], [-0.3, 0.42], [0.1, 0.28], [0.5, 0.5], [0.8, -0.05], [0.25, -0.4], [-0.2, -0.24], [-0.55, -0.42]];

export function lavSplint(felt, { rolig = false, lav = false, tekster = {}, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, S = T.skilte;
  let levende = true, W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, ur = 0;
  let s = nytSpil();
  let an = null; // bevægelsen lige nu: { slags, t, i, midt, bagefter }
  let nr = 0, slut = false; // den splint, der er tegnet nu (skifter midt i 'skift'), og om det er billedet med alle tre
  let rør = 0, kam = 0; // røret fra sted 1 (0) til sted 2 (1), og zoomet
  let eks = [0, 0], ender = [null, null], åben = 0; // de to billeder på pladen, snorenes ender [x, y], og hvor gennemsigtigt benet er
  let tag = null; // det, fingeren trækker i: { nr, hvad, i, dx, dy }
  let tryk = null; // et tryk på tegningen, når krydset skal sættes: { nr, x, y }
  let vist = [0, 0], prøvet = null; // et forkert kryds: { x, h, ved }

  felt.classList.add('tg-felt');
  const F = T.foto, O = T.forord;
  felt.innerHTML = '<div class="tg cg ct"><div class="cg-kort"><canvas role="img"></canvas></div>'
    + `<div class="tg-side"><p class="cg-del"></p><p class="hs-linje tg-linje" aria-live="polite"></p><div class="ct-slut" hidden>${T.bokse.map(([q, svar]) => `<details class="ct-boks" name="ct"><summary>${esc(q)}</summary><p>${esc(svar)}</p></details>`).join('')}`
    + `<p class="ct-link">${esc(T.link.før)}</p></div><div class="cg-knapper" role="group"></div><p class="ct-note">${esc(T.note)}</p></div></div>`;
  const $ = (q) => felt.querySelector(q);
  const boks = $('.ct'), kort = $('.cg-kort'), lærred = $('canvas'), linje = $('.tg-linje'), knapper = $('.cg-knapper'), delLinje = $('.cg-del'), slutBoks = $('.ct-slut'), note = $('.ct-note');
  const g = lærred.getContext('2d'), skrift = getComputedStyle(felt).fontFamily || 'sans-serif';

  if (medForord) { // fotoet hentes først her, når siden vises
    boks.hidden = true;
    boks.insertAdjacentHTML('beforebegin', `<div class="ag-forord ct-forord"><figure class="ct-foto"><img src="${esc(F.fil)}" alt="${esc(F.alt)}" width="900" height="640"><figcaption>${esc(F.tekst)} <small>${esc(F.kilde)}</small></figcaption></figure>`
      + `<div class="ct-ord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p><button class="knap ag-forord-knap">${esc(O.knap)} ›</button></div></div>`);
  }
  function visSpillet() {
    const forord = $('.ag-forord');
    if (!forord) return;
    forord.remove();
    boks.hidden = false;
    felt.scrollTop = 0;
    tilpas();
    if (!rolig && boks.animate) boks.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    tegnIgen();
  }

  // ---------- Pladserne ----------
  const P = () => PLADSER[nr];
  function geo() {
    const fh = klem(H * 0.2, 42, 104), yF = H - fh - 5, yP = yF - klem(H * 0.11, 25, 48), p = P(), str = klem(Math.min(W / 34, H / 22), 12.5, 17);
    const over = Math.min((yP - 4) / 70, W / 84), nær = Math.max(over, Math.min((yP - 8) / (p.tyk + 6), W / 37)), tæt = Math.max(nær, Math.min((yP - 8) / (p.h * 2 + 3.5), W / Math.max(13, (p.sk[0] - p.sk[1]) * 2.6)));
    const m = kam <= 1 ? [over, nær, kam] : [nær, tæt, kam - 1], z = Math.exp(mix(Math.log(m[0]), Math.log(m[1]), m[2])), cx = mix(0, p.kryds.x, klem(kam - 1, 0, 1));
    return { fh, yF, yP, str, z, X: (x) => W / 2 + (x - cx) * z, Y: (y) => yP - y * z, ix: (px) => cx + (px - W / 2) / z, iy: (py) => (yP - py) / z };
  }
  const rørX = () => mix(STEDER[0], STEDER[1], rør);
  // Snorens anden ende: trukket hen til skyggen, i fingeren, eller lodret ned med et lille lod
  const ende = (i) => (s.snore[i] && an?.i !== i ? [P().sk[i], 0] : ender[i] ?? [STEDER[i], 0.6]);

  // ---------- Klodserne ----------
  const cirkel = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); };
  const vej = (pkt, luk = false) => { g.beginPath(); pkt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (luk) g.closePath(); };
  const streg = (c = BLÆK, bred = 1.6, a = 1) => { g.strokeStyle = rgb(c, a); g.lineWidth = bred; g.stroke(); };
  const fyld = (c, a = 1) => { g.fillStyle = rgb(c, a); g.fill(); };
  const stiplet = (d, f) => { g.setLineDash(d); f(); g.setLineDash([]); };
  function blød(pkt) { // en blød, lukket kurve gennem midten af kanterne
    const n = pkt.length, m = (i) => [(pkt[i % n][0] + pkt[(i + 1) % n][0]) / 2, (pkt[i % n][1] + pkt[(i + 1) % n][1]) / 2];
    g.beginPath();
    g.moveTo(...m(n - 1));
    for (let i = 0; i < n; i++) g.quadraticCurveTo(...pkt[i], ...m(i));
    g.closePath();
  }
  function tekst(t, x, y, { px = 13, align = 'center', fed = false, farve = BLÆK, kant = PAPIR, a = 1 } = {}) {
    if (!t || a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    g.font = `${fed ? 'bold ' : ''}${px}px ${skrift}`;
    const l = g.measureText(t).width, vx = klem(align === 'center' ? x - l / 2 : align === 'right' ? x - l : x, 3, Math.max(3, W - l - 3));
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (kant) { g.strokeStyle = rgb(kant); g.lineWidth = 4; g.strokeText(t, vx, y); }
    g.fillStyle = rgb(farve);
    g.fillText(t, vx, y);
    g.restore();
  }
  function mærke(t, x, y, farve, r = 9, a = 1) { // et tal i en cirkel
    g.save();
    g.globalAlpha *= a;
    cirkel(x, y, r);
    fyld(farve);
    streg(PAPIR, 1.5);
    tekst(t, x, y + 0.5, { px: r * 1.45, fed: true, farve: [255, 255, 255], kant: null });
    g.restore();
  }
  function ring(x, y, r) { // den lyseblå kant om det, man kan trække i
    const u = rolig ? 0 : 1.5 + 1.5 * Math.sin(ur * 4);
    for (const [c, b] of [[BLÅ_KANT, 5], [BLÅ, 2.8]]) { cirkel(x, y, r + u); g.strokeStyle = c; g.lineWidth = b; g.stroke(); }
  }
  const splint = (x, y, z, farve, kant = null) => { vej(SPLINTFORM.map(([a, b]) => [x + a * z, y - b * z]), true); fyld(farve); if (kant) streg(kant, 1.2); };
  function sætKryds(x, y, r, c = BLÆK, hul = 0) { // hul: åbent i midten, så splinten under krydset kan ses
    for (const [f, b] of [[PAPIR, 7], [c, 3.4]]) for (const q of [-1, 1]) for (const d of [-1, 1]) { vej([[x + d * hul, y + d * hul * q], [x + d * r, y + d * r * q]]); streg(f, b); }
  }

  // ---------- Benet, pladen og røret ----------
  function tegnKrop(q) {
    const k = KROP[P().id], til = (pkt) => pkt.map(([x, y]) => [q.X(x), q.Y(y)]);
    if (åben > 0.02) { // gennemlyst: knoglerne og splinten kan ses
      g.save();
      g.globalAlpha *= åben;
      g.lineCap = 'round';
      for (const [x0, y0, x1, y1, b] of k.knogler) for (const [c, e] of [[BLÆK, 2.4], [KNOGLE, 0]]) { vej(til([[x0, y0], [x1, y1]])); streg(c, b * q.z + e, c === BLÆK ? 0.5 : 1); }
      g.restore();
    }
    const a = mix(1, 0.24, åben);
    blød(til(k.form));
    fyld(HUD, a);
    g.save(); // skygge langs undersiden og tøjet
    blød(til(k.form));
    g.clip();
    const f = g.createLinearGradient(0, q.Y(P().tyk), 0, q.Y(0));
    f.addColorStop(0, rgb([255, 240, 220], 0.35 * a));
    f.addColorStop(0.45, rgb([255, 240, 220], 0));
    f.addColorStop(1, rgb([120, 74, 48], 0.4 * a));
    g.fillStyle = f;
    g.fillRect(0, 0, W, H);
    if (a > 0.3) for (let i = 0; i < 90; i++) { // skravering langs undersiden og oversiden, som i et gammelt stik
      const x = -20 + i * 0.62, l = 0.7 + 1.5 * Math.abs(Math.sin(i * 1.7)) + 0.9 * Math.sin(i * 0.31) ** 2;
      vej([[q.X(x), q.Y(0.15)], [q.X(x + 0.5), q.Y(0.15 + l)]]); streg([96, 58, 38], Math.max(0.8, q.z * 0.05), 0.42 * (1 - åben));
      if (i % 2) { vej([[q.X(x), q.Y(P().tyk * 0.86)], [q.X(x + 0.9), q.Y(P().tyk * 0.86 + 0.5 + l * 0.3)]]); streg([96, 58, 38], Math.max(0.7, q.z * 0.04), 0.16 * (1 - åben)); }
    }
    vej([[-9, -9], [q.X(k.ærme), -9], [q.X(k.ærme - 0.8), H], [-9, H]], true);
    fyld(TØJ);
    for (let i = 1; i < 5; i++) { vej([[q.X(k.ærme - i * 4.4), q.Y(26)], [q.X(k.ærme - i * 5.2), q.Y(-2)]]); streg(BLÆK, 1, 0.22); }
    for (const d of [0, 1.6]) { vej([[q.X(k.ærme - d), q.Y(26)], [q.X(k.ærme - 0.8 - d), q.Y(-2)]]); streg(BLÆK, d ? 1 : 2, d ? 0.4 : 0.9); }
    g.restore();
    blød(til(k.form));
    streg(BLÆK, 1.8);
  }
  function tegnBord(q) {
    const bund = q.yF - 13 - q.str * 0.5, top = q.yP + 5;
    g.beginPath(); g.rect(q.X(-80), top, (P().id === 'lår' ? 160 : 114) * q.z, Math.max(3, Math.min(7, bund - top))); fyld(TRÆ); streg(BLÆK, 1.4);
    g.beginPath(); g.rect(q.X(-24), q.yP, 48 * q.z, 5); fyld(FILM); streg(BLÆK, 1.2);
  }
  function tegnFilm(q) { // pladen set ovenfra: hvert billede lægger bløddele, knogler og splint oven i det forrige
    const x0 = Math.max(4, q.X(-24)), x1 = Math.min(W - 4, q.X(24)), my = q.yF + q.fh * 0.58, br = q.fh * (P().id === 'lår' ? 0.34 : 0.27), nyest = eks[1] > 0 ? 1 : 0;
    g.save();
    g.beginPath();
    g.roundRect(x0, q.yF, x1 - x0, q.fh, 4);
    fyld(FILM);
    streg(BLÆK, 1.6);
    g.clip();
    const lys = eks[0] * 0.6 + eks[1] * 0.4;
    if (lys > 0) {
      g.fillStyle = rgb([128, 130, 140], 0.42 * lys);
      g.beginPath(); g.roundRect(x0 - 9, my - br, x1 - x0 + 18, 2 * br, br * 0.3); g.fill();
      for (const o of P().id === 'lår' ? [0] : [-0.42, 0.46]) { const b = br * (P().id === 'lår' ? 0.56 : o < 0 ? 0.42 : 0.28); g.beginPath(); g.rect(x0 - 9, my + o * br - b / 2, x1 - x0 + 18, b); fyld([190, 192, 198], 0.55 * lys); streg([225, 226, 230], 1, 0.4 * lys); }
      const f = g.createLinearGradient(x0, 0, x1, 0); // mørkere ude ved kanten
      f.addColorStop(0, rgb(FILM, 0.85)); f.addColorStop(0.2, rgb(FILM, 0)); f.addColorStop(0.8, rgb(FILM, 0)); f.addColorStop(1, rgb(FILM, 0.85));
      g.fillStyle = f;
      g.fillRect(x0, q.yF, x1 - x0, q.fh);
    }
    const z = klem(Math.min(q.z, (q.X(P().sk[0]) - q.X(P().sk[1])) * 0.62), 6, 22), y = my + br * 0.05;
    for (const i of [0, 1]) if (eks[i] > 0) {
      g.save();
      g.globalAlpha *= eks[i] * (nyest && !i ? 0.85 : 1);
      g.shadowColor = 'rgba(255, 255, 255, 0.9)'; g.shadowBlur = 9 * dpr * (rolig ? 0.6 : 0.5 + 0.5 * glat(1, 0.4, vist[i]));
      splint(q.X(P().sk[i]), y, z, [255, 255, 255]);
      g.restore();
    }
    g.restore();
    // Tallene står på hver sin side (skygge 2 er til venstre), så de kan læses, når skyggerne er tæt på hinanden
    const [a, b] = P().sk.map(q.X), luft = Math.max(0, 25 - (a - b)) / 2;
    [a + luft, b - luft].forEach((x, i) => { if (eks[i] > 0.5) { if (Math.abs(luft) > 1) { vej([[x, q.yF + 13], [i ? b : a, y - z * 0.5]]); streg(SNOR[i], 1.6); } mærke(String(i + 1), x, q.yF + 11, SNOR[i], 9, glat(0.5, 1, eks[i])); } });
    const px = Math.min(q.str, 14.5) * 0.93;
    tekst(S.film, 6, q.yF - q.str * 0.62, { px, align: 'left', a: 0.9 });
    tekst(S.lyse, x0 + 7, q.yF + q.fh - px * 0.75, { px, align: 'left', kant: null, farve: [226, 226, 232], a: glat(0.5, 0.9, kam) * eks[0] });
  }
  function tegnStang(q) { // stativet står bag benet: en stang med en arm, røret kan skubbes på, som på fotoet i Maries bog
    const a = 1 - glat(0.35, 0.9, kam), pol = q.X(-33);
    if (a < 0.02) return;
    vej([[pol, q.yP + 5], [pol, q.Y(66) - 6]]); streg(BLÆK, Math.max(4, q.z * 1.2), a); streg([150, 154, 160], Math.max(2, q.z * 0.7), a);
  }
  function tegnRør(q) {
    const a = 1 - glat(0.35, 0.9, kam);
    if (a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    const y = q.Y(RØR_H), r = 3.5 * q.z, sk = q.Y(66), pol = q.X(-33), x = q.X(rørX());
    vej([[pol - 5, sk], [q.X(24), sk]]); streg(BLÆK, Math.max(5, q.z * 1.3)); streg([176, 180, 186], Math.max(2.4, q.z * 0.8));
    STEDER.forEach((q0, i) => { // de to steder på armen
      const xs = q.X(q0);
      if (Math.abs(xs - x) > r) { cirkel(xs, y, r); g.setLineDash([4, 4]); streg(BLÆK, 1.3, 0.5); g.setLineDash([]); }
      vej([[xs, sk - 5], [xs, sk + 5]]); streg(BLÆK, 1.6);
    });
    vej([[x, sk], [x, y - r]]); streg(BLÆK, Math.max(3, q.z * 0.8));
    g.beginPath(); g.roundRect(x - q.z * 1.6, sk - q.z * 1.1, q.z * 3.2, q.z * 2.2, 3); fyld(METAL); streg(BLÆK, 1.2);
    for (const d of [-1, 1]) { g.beginPath(); g.rect(x + d * r * 0.8 - (d < 0 ? r * 1.1 : 0), y - r * 0.24, r * 1.1, r * 0.48); fyld([206, 216, 218]); streg(BLÆK, 1.3); cirkel(x + d * r * 1.95, y, r * 0.2); fyld(METAL); }
    cirkel(x, y, r);
    fyld([222, 232, 232], 0.95);
    streg(BLÆK, 1.8);
    const tændt = an?.slags === 'billede' ? glat(0, 0.12, t01()) * (1 - glat(0.62, 0.8, t01())) : 0;
    if (tændt) { const l = g.createRadialGradient(x, y, 0, x, y, r * 2.6); l.addColorStop(0, rgb([190, 240, 170], 0.95 * tændt)); l.addColorStop(0.4, rgb([150, 220, 150], 0.5 * tændt)); l.addColorStop(1, rgb([150, 220, 150], 0)); g.fillStyle = l; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } // glasset lyser grønligt
    vej([[x - r * 0.75, y - r * 0.1], [x - r * 0.1, y - r * 0.1]]); streg(METAL, 2);
    vej([[x + r * 0.75, y + r * 0.05], [x + r * 0.08, y - r * 0.32], [x + r * 0.08, y + r * 0.42]], true); fyld(METAL);
    g.beginPath(); g.roundRect(x - r * 0.62, y + r * 0.82, r * 1.24, r * 0.5, 2); fyld(METAL); streg(BLÆK, 1.2);
    if (an?.slags === 'billede') {
      const u = t01(), ned = glat(0.04, 0.3, u), væk = 1 - glat(0.62, 0.82, u), y0 = y + r * 1.3, yb = mix(y0, q.yP, ned), v = (yy) => ((yy - y) / (q.yP - y)) * 15 * q.z;
      if (væk > 0) {
        vej([[x - v(y0), y0], [x + v(y0), y0], [x + v(yb), yb], [x - v(yb), yb]], true);
        const l = g.createLinearGradient(0, y, 0, q.yP); l.addColorStop(0, rgb(STRÅLE, 0.5 * væk)); l.addColorStop(1, rgb(STRÅLE, 0.16 * væk)); g.fillStyle = l; g.fill();
        for (let i = -4; i <= 4; i++) { const f = i / 4.3; vej([[x + f * v(y0), y0], [x + f * v(yb), yb]]); g.setLineDash([7, 8]); g.lineDashOffset = -ur * 90; streg(STRÅLE, 1.4, 0.75 * væk); g.setLineDash([]); g.lineDashOffset = 0; }
        tekst(S.stråler, x + v(q.Y(30)) + 8, q.Y(34), { px: q.str * 0.92, align: 'left', a: væk * ned });
      }
    }
    STEDER.forEach((q0, i) => mærke(String(i + 1), q.X(q0), sk - klem(q.z * 1.6, 9, 16) - 4 < 11 ? 11 : sk - klem(q.z * 1.6, 9, 16) - 4, SNOR[i], 9));
    if (!an && s.fase === 'et') { if (30 * q.z > 72) tekst(S.flyt, q.X(0), Math.max(11, sk - klem(q.z * 1.6, 9, 16) - 4), { px: q.str * 0.95, fed: true }); ring(x, y, r + 5); if (rør < 0.95) { const px = x + r * 2.6, l = 13; vej([[px, y], [px + l, y]]); g.strokeStyle = BLÅ_KANT; g.lineWidth = 3; g.stroke(); vej([[px + l - 6, y - 6], [px + l + 1, y], [px + l - 6, y + 6]]); g.stroke(); } }
    if (s.fase === 'klar') { tekst(S.rør, x + r * 2.3, y + r * 1.5, { px: q.str, align: 'left', fed: true }); tekst(S.plade, q.X(26), q.yP - q.str * 0.7, { px: q.str, align: 'left', fed: true }); }
    g.restore();
  }
  // Ét billede: splinten kan være hvor som helst på linjen fra røret til skyggen
  function tegnMåske(q) {
    const p = P(), x = (y) => snorX(STEDER[0], p.sk[0], y), a = 1 - glat(0.1, 0.5, kam);
    if (a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    stiplet([5, 5], () => { vej([[q.X(x(RØR_H - 5)), q.Y(RØR_H - 5)], [q.X(p.sk[0]), q.yP]]); streg(SNOR[0], 2); });
    const n = klem(Math.floor((p.tyk * q.z) / 15), 1, 3);
    for (let i = 0; i < n; i++) { const y = (p.tyk * (i + 0.6)) / (n + 0.2), r = Math.min(8.5, (p.tyk * q.z) / n / 2 - 0.5); cirkel(q.X(x(y)), q.Y(y), r); fyld(PAPIR); streg(SNOR[0], 1.4); tekst('?', q.X(x(y)), q.Y(y) + 0.5, { px: r * 1.6, fed: true, kant: null, farve: SNOR[0] }); }
    g.restore();
  }
  function tegnSnore(q) {
    const p = P(), a = glat(0.2, 0.7, kam);
    if (a < 0.02) return;
    g.save();
    g.globalAlpha *= a;
    p.sk.forEach((x, i) => { // hakket på pladen og linjen ned til filmen
      stiplet([3, 4], () => { vej([[q.X(x), q.yP + 5], [q.X(x), q.yF + q.fh * 0.5]]); streg(SNOR[i], 1.4, 0.8); });
      cirkel(q.X(x), q.yP + 2.5, 4.5); fyld([255, 255, 255]); streg(SNOR[i], 2);
    });
    for (const i of [0, 1]) {
      const [x, y] = ende(i), på = s.snore[i] && an?.i !== i, løs = !på && s.fase === 'snore', ex = q.X(x), ey = q.Y(y);
      vej([[q.X(STEDER[i]), q.Y(RØR_H)], [ex, ey]]);
      streg(PAPIR, 4.6, 0.8);
      vej([[q.X(STEDER[i]), q.Y(RØR_H)], [ex, ey]]);
      streg(SNOR[i], 2.4);
      if (løs) { // loddet for enden, som man trækker i
        cirkel(ex, ey, 9); fyld(SNOR[i]); streg(PAPIR, 1.6);
        if (!an || an.i !== i) ring(ex, ey, 14);
        tekst(String(i + 1), ex, ey + 0.5, { px: 12.5, fed: true, farve: [255, 255, 255], kant: null });
      }
      const top = q.iy(16), tx = snorX(STEDER[i], x, top) , yy = y > top ? y : top; // tallet øverst: hvilket sted snoren kommer fra
      mærke(String(i + 1), klem(q.X(løs && !tag && !an ? STEDER[i] : tx), 13, W - 13), q.Y(yy), SNOR[i], 9);
    }
    g.restore();
  }
  function tegnFund(q) { // splinten under krydset og målestokken
    const p = P(), x = q.X(p.kryds.x), y = q.Y(p.kryds.h), a = glat(0.3, 0.9, åben), lx = q.X(p.kryds.x - Math.max(3.4, 30 / q.z + 1));
    g.save();
    g.globalAlpha *= åben;
    if (a) { const l = g.createRadialGradient(x, y, 0, x, y, 3.2 * q.z); l.addColorStop(0, `rgba(255, 246, 200, ${0.95 * a})`); l.addColorStop(1, 'rgba(255, 246, 200, 0)'); g.fillStyle = l; g.fillRect(x - 4 * q.z, y - 4 * q.z, 8 * q.z, 8 * q.z); }
    splint(x, y, Math.max(q.z, 11) * 1.15, METAL, BLÆK);
    vej([[lx, q.yP], [lx, y]]); streg(PAPIR, 6); vej([[lx, q.yP], [lx, y]]); streg(BLÆK, 2.2);
    for (let i = 0; i <= p.h; i++) { const b = i === 0 || i === p.h ? 7 : 4; vej([[lx - b, q.Y(i)], [lx + b, q.Y(i)]]); streg(BLÆK, i % p.h ? 1.2 : 2.2); }
    stiplet([3, 4], () => { vej([[lx + 8, y], [x - q.z * 1.4, y]]); streg(BLÆK, 1.2); });
    tekst(S.dybt(p.h), lx - 12, (y + q.yP) / 2, { px: q.str * 1.35, align: 'right', fed: true });
    g.restore();
  }
  function tegnSpil() {
    const q = geo(), et = s.fase === 'et' && !an;
    tegnStang(q);
    tegnBord(q);
    tegnKrop(q);
    if (et || (an?.slags === 'rør')) tegnMåske(q);
    tegnRør(q);
    tegnFilm(q);
    if (['snore', 'kryds', 'fundet'].includes(s.fase) || an?.slags === 'skift') tegnSnore(q);
    if (åben > 0) tegnFund(q);
    if (['fundet'].includes(s.fase) || (an?.slags === 'skift' && s.nr !== nr)) sætKryds(q.X(P().kryds.x), q.Y(P().kryds.h), klem(q.z * 0.7, 8, 13) + åben * Math.max(8, q.z * 0.6), BLÆK, åben * klem(q.z * 0.95, 10, 20));
    if (prøvet && ur - prøvet.ved < 1.4) { g.save(); g.globalAlpha *= 1 - glat(0.8, 1.4, ur - prøvet.ved); sætKryds(q.X(prøvet.x), q.Y(prøvet.h), 8, [120, 112, 104]); g.restore(); }
  }
  // Til sidst: de tre kryds ved siden af hinanden, i samme mål
  function tegnAlle() {
    const str = klem(Math.min(W / 34, H / 20), 12.5, 17), b = W / 3, yb = H - str * 4.6, z = Math.min((yb - str * 1.6) / 14, (b - 14) / 8.6);
    PLADSER.forEach((p, i) => {
      const cx = b * (i + 0.5), X = (x) => cx + (x - p.kryds.x) * z, Y = (y) => yb - y * z, top = 13.5;
      g.fillStyle = rgb(HUD, 0.55); g.fillRect(cx - b / 2 + 5, Y(Math.min(top, p.tyk)), b - 10, Math.min(top, p.tyk) * z);
      vej([[cx - b / 2 + 5, Y(Math.min(top, p.tyk))], [cx + b / 2 - 5, Y(Math.min(top, p.tyk))]]); streg(BLÆK, 1.4, p.tyk > top ? 0 : 0.8);
      g.beginPath(); g.rect(cx - b / 2 + 5, yb, b - 10, 5); fyld(FILM);
      for (const k of [0, 1]) { vej([[X(snorX(STEDER[k], p.sk[k], top)), Y(top)], [X(p.sk[k]), yb]]); streg(SNOR[k], 2.2); }
      splint(X(p.kryds.x), Y(p.h), Math.max(z, 10), METAL, BLÆK);
      const lx = cx - Math.min(b * 0.34, 3.3 * z);
      vej([[lx, yb], [lx, Y(p.h)]]); streg(BLÆK, 2);
      for (const y of [0, p.h]) { vej([[lx - 5, Y(y)], [lx + 5, Y(y)]]); streg(BLÆK, 2); }
      tekst(S.dybt(p.h), lx, Y(p.h) - str * 0.9, { px: str * 1.15, fed: true });
      for (const k of [0, 1]) { cirkel(X(p.sk[k]), yb + 2.5, 4.2); fyld([255, 255, 255]); streg(SNOR[k], 2); }
      vej([[X(p.sk[1]), yb + 13], [X(p.sk[0]), yb + 13]]); streg(BLÆK, 2.6);
      tekst(`${komma(flytning(p.h))} cm`, cx, yb + 13 + str, { px: str * 1.1, fed: true });
    });
    tekst(S.skygger, W / 2, H - str * 1.1, { px: str });
  }

  const t01 = () => (an ? klem(an.t / VARER[an.slags], 0, 1) : 1);
  function tegn() {
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = an?.slags === 'skift' ? Math.abs(1 - 2 * t01()) : 1; // det ene billede toner ud, og det næste toner ind
    g.clearRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    (slut ? tegnAlle : tegnSpil)();
  }

  // ---------- Tiden ----------
  const zoom = () => (an?.slags === 'billede' || an?.slags === 'rør' || an?.slags === 'skift' ? 0 : { klar: 0, et: 0, snore: 1, kryds: 2, fundet: 1 }[s.fase] ?? 0);
  function glid(dt) {
    ur += dt;
    let mere = false;
    if (an) {
      an.t = rolig ? 99 : an.t + dt;
      const u = t01();
      if (an.slags === 'billede') { eks[an.i] = glat(0.3, 0.9, u); vist[an.i] = u; }
      else if (an.slags === 'rør') rør = mix(an.fra, 1, glat(0, 1, u));
      else if (an.slags === 'snor') ender[an.i] = [mix(an.fra[0], P().sk[an.i], glat(0, 1, u)), mix(an.fra[1], 0, glat(0, 1, u))];
      else if (an.slags === 'afslør') åben = glat(0.15, 0.85, u);
      else if (an.slags === 'skift' && u >= 0.5 && an.midt) { const m = an.midt; an.midt = null; m(); }
      if (u >= 1) slutAn();
      mere = true;
    }
    const mål = zoom();
    if (an?.slags !== 'skift' && Math.abs(kam - mål) > 0.002) { kam = rolig ? mål : kam + (mål - kam) * (1 - Math.exp(-dt / 0.24)); mere = true; } else if (an?.slags !== 'skift') kam = mål;
    if (prøvet) { if (ur - prøvet.ved > 1.5) prøvet = null; mere = true; }
    return mere || (!rolig && !boks.hidden && ['et', 'snore'].includes(s.fase)); // den lyseblå ring
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? Math.min(0.05, Math.max(0, nu - sidst) / 1000) : 0;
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
    dpr = Math.min(devicePixelRatio || 1, lav ? 1.5 : 2);
    [W, H] = [r.width, r.height];
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    tegn();
    tegnIgen();
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Handlingerne ----------
  const skriv = (t) => { linje.textContent = t; };
  function slutAn() {
    const a = an;
    if (!a) return;
    an = null;
    a.midt?.();
    a.bagefter?.();
    if (!an) visKnapper();
  }
  const start = (slags, mere = {}) => { an = { slags, t: 0, ...mere }; visKnapper(); tegnIgen(); };
  const færdig = () => { while (an) { an.t = 99; glid(0); } }; // et tryk midt i en bevægelse gør den færdig
  const fotografér = (i, bagefter) => { if (!rolig) lyd.sus(1.2, 0.08); start('billede', { i, bagefter: () => { lyd.tik(); bagefter(); } }); };
  function udfør(navn, i = 0) {
    færdig();
    const n = s;
    s = gør(s, navn, i);
    if (s === n) return;
    lyd.klik();
    if (navn === 'tag') { skriv(''); fotografér(0, () => skriv(T.et[0])); }
    else if (navn === 'flyt') { rør = 1; fotografér(1, () => skriv(T.snore[s.nr])); }
    else if (navn === 'snor') { ender[i] = null; lyd.streng(1.2 + i * 0.4); skriv(s.fase === 'kryds' ? T.kryds : T.enSnor); }
    else if (navn === 'kryds') { prøvet = null; lyd.opdaget(); skriv(T.fundet[s.nr]); start('afslør'); }
    else if (s.fase === 'slut') { skriv(''); start('skift', { midt: () => { slut = true; visSlut(); } }); }
    else {
      skriv('');
      start('skift', { midt: () => { nr = s.nr; rør = 0; kam = 0; eks = [0, 0]; ender = [null, null]; åben = 0; visKnapper(); }, bagefter: () => fotografér(0, () => skriv(T.et[s.nr])) });
    }
    visKnapper();
    tegnIgen();
  }
  // Knapperne gør det samme som fingeren: røret og snoren glider selv hen
  function selv(navn, i) {
    færdig();
    if (navn === 'flyt') start('rør', { fra: rør, bagefter: () => udfør('flyt') });
    else if (navn === 'snor' && !s.snore[i]) start('snor', { i, fra: ende(i), bagefter: () => udfør('snor', i) });
    else udfør(navn, i);
  }
  function visSlut() {
    skriv(T.slut);
    boks.classList.add('ct-færdig');
    slutBoks.hidden = false;
    note.hidden = true;
    lyd.klaret();
    visKnapper();
  }

  // ---------- Knapperne ----------
  function visKnapper() {
    delLinje.textContent = T.dele[slut ? 3 : nr];
    lærred.setAttribute('aria-label', slut ? T.alt.slut : T.alt.spil(T.navne[nr]));
    lærred.style.touchAction = ['et', 'snore'].includes(s.fase) ? 'none' : 'manipulation';
    const venter = Boolean(an), fokus = knapper.contains(document.activeElement), K = T.knapper;
    knapper.classList.toggle('venter', venter);
    knapper.inert = venter;
    const liste = slut ? `${påVidere && T.videre ? `<button class="knap cg-knap cg-vigtig tg-videre">${esc(T.videre)} ›</button>` : ''}<button class="knap cg-knap ct-stille" data-gaa="${esc(T.link.gaa)}">${esc(T.link.tekst)} ›</button><button class="knap cg-knap ct-stille tg-igen">${esc(T.igen)}</button>`
      : muligt(s).map(([n, i = 0]) => `<button class="knap cg-knap${n === 'tag' || n === 'næste' ? ' cg-vigtig' : ''}" data-goer="${n}" data-i="${i}">${esc(n === 'snor' ? K.snor[i] : n === 'næste' ? K.næste[s.nr] : K[n])}${n === 'næste' ? ' ›' : ''}</button>`).join('');
    if (knapper.innerHTML !== liste) knapper.innerHTML = liste;
    if (fokus && !venter) knapper.querySelector('button')?.focus({ preventScroll: true });
  }

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  const ved = (x, y) => { // det, fingeren rammer
    if (an) return null;
    const q = geo();
    if (s.fase === 'et') return Math.hypot(x - q.X(rørX()), y - q.Y(RØR_H)) < Math.max(40, 7 * q.z) ? { hvad: 'rør', x0: q.X(rørX()), y0: q.Y(RØR_H) } : null;
    if (s.fase !== 'snore') return null;
    const f = [0, 1].filter((i) => !s.snore[i]).map((i) => { const [a, b] = ende(i); return { hvad: 'snor', i, x0: q.X(a), y0: q.Y(b), væk: Math.hypot(x - q.X(a), y - q.Y(b)) }; }).sort((a, b) => a.væk - b.væk)[0];
    return f?.væk < 44 ? f : null;
  };
  const ned = (h) => {
    if (!h.isPrimary || h.target !== lærred) return;
    const [x, y] = lokal(h), v = ved(x, y);
    tryk = s.fase === 'kryds' && !an ? { nr: h.pointerId, x, y } : null;
    if (!v) return;
    tag = { nr: h.pointerId, ...v, dx: v.x0 - x, dy: v.y0 - y };
    lærred.setPointerCapture?.(h.pointerId);
    h.preventDefault();
  };
  const flyt = (h) => {
    if (tag?.nr !== h.pointerId) { if (h.pointerType === 'mouse' && h.target === lærred) lærred.style.cursor = ved(...lokal(h)) ? 'grab' : s.fase === 'kryds' ? 'crosshair' : ''; return; }
    const [x, y] = lokal(h), q = geo();
    if (tag.hvad === 'rør') rør = klem((q.ix(x + tag.dx) - STEDER[0]) / (STEDER[1] - STEDER[0]), 0, 1);
    else ender[tag.i] = [klem(q.ix(x + tag.dx), q.ix(10), q.ix(W - 10)), klem(q.iy(y + tag.dy), 0, q.iy(20))];
    tegnIgen();
  };
  // Krydset sættes, når fingeren slipper, og ikke ved 'click': Den kommer ikke altid, når trykket er lige efter et hurtigt træk
  function sætVed(x, y) {
    const q = geo(), p = P().kryds;
    if (Math.hypot(x - q.X(p.x), y - q.Y(p.h)) < Math.max(28, 1.1 * q.z)) { udfør('kryds'); return; }
    prøvet = { x: q.ix(x), h: q.iy(y), ved: ur };
    skriv(T.vink.kryds);
    tegnIgen();
  }
  const op = (h) => {
    if (tryk?.nr === h.pointerId) {
      const [x, y] = lokal(h), t = tryk;
      tryk = null;
      if (h.type === 'pointerup' && s.fase === 'kryds' && !an && Math.hypot(x - t.x, y - t.y) < 16) sætVed(x, y);
      return;
    }
    if (tag?.nr !== h.pointerId) return;
    const t = tag, q = geo();
    tag = null;
    if (t.hvad === 'rør') { // tæt på tæller (stilguiden B5)
      if (rør > 0.75) selv('flyt');
      else if (rør > 0.05) skriv(T.vink.rør);
    } else if (ender[t.i]) {
      const p = P(), væk = p.sk.map((x) => Math.hypot(ender[t.i][0] - x, ender[t.i][1] * 0.6) * q.z), nær = Math.max(26, 2 * q.z);
      if (væk[t.i] < nær) selv('snor', t.i);
      else { skriv(væk[1 - t.i] < nær ? T.vink.bytte(t.i) : T.vink.snor(t.i)); ender[t.i] = null; }
    }
    tegnIgen();
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (k?.classList.contains('ag-forord-knap')) { lyd.klik(); visSpillet(); } else if (k?.dataset.goer) selv(k.dataset.goer, Number(k.dataset.i));
    else if (k?.classList.contains('tg-videre')) påVidere?.();
    else if (k?.classList.contains('tg-igen')) {
      lyd.klik();
      fjern();
      lavSplint(felt, { rolig, lav, tekster, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    }
  };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: op, click: klik };
  for (const [navn, f] of Object.entries(lyttere)) felt.addEventListener(navn, f);

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager.disconnect();
    for (const [navn, f] of Object.entries(lyttere)) felt.removeEventListener(navn, f);
    felt.classList.remove('tg-felt');
    felt.replaceChildren();
  }

  skriv(T.klar);
  visKnapper();
  tilpas();
  return Object.assign(api, {
    fjern,
    test: {
      visSpillet, udfør, selv,
      spol: (sek = 1) => { for (let t = 0; t < sek; t += 0.02) glid(0.02); tegn(); tegnIgen(); },
      tilstand: () => ({ ...s, an: an?.slags ?? null, vistNr: nr, slut, rør, kam, eks: [...eks], åben, linje: linje.textContent, kører: Boolean(ramme), W, H, D, forord: Boolean($('.ag-forord')) }),
      // Pladserne på lærredet (px): røret, sted 2, snorenes ender, skyggerne og krydset
      steder: () => { const q = geo(), p = P(); return { rør: [q.X(rørX()), q.Y(RØR_H)], sted2: [q.X(STEDER[1]), q.Y(RØR_H)], ender: [0, 1].map((i) => { const [x, y] = ende(i); return [q.X(x), q.Y(y)]; }), skygger: p.sk.map((x) => [q.X(x), q.Y(0)]), kryds: [q.X(p.kryds.x), q.Y(p.kryds.h)] }; },
    },
  });
}
