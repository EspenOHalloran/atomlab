// Gåden i bogen om Galileo Galilei: "Hvem er hvem?" (Opdagelserne, docs/drejebog-galilei.md, afsnit 6, G3 21. december
// 2026). Øverst Galileis egen tegning af natten (klippet ud af siden), under den himlen samme nat med Jupiter i midten og
// prikkerne, hvor månerne virkelig stod (JPL Horizons), og nederst de fire måner som brikker. Hver måne hænger i en
// elastisk snor fra Jupiter, der er så lang, som månens bane når ud. Man trækker en måne hen på en prik (eller trykker på
// månen og så på prikken). Er prikken for langt væk, strammes snoren, dirrer og trækker månen tilbage (B5, intet rødt).
// To måner må dele en prik, og en måne kan lægges på Jupiter selv. Tre nætter, fra let til svær:
//   15. januar  fire prikker, alle mod vest: reglen læres, den yderste kan kun være Callisto
//   7. januar   tre prikker, men fire måner: to deler en prik (det, man selv finder, C3). Når natten er løst, springer en lup
//               frem, og prikken bliver til to måner
//   10. januar  kun to prikker: Io kan ikke nå nogen af dem og må være ved Jupiter
// Snorene og reglen "hver prik skal have mindst én måne" giver næsten svaret alene. Ligger en måne forkert ved Jupiter,
// siger linjen, at den ikke var dér den nat (tjekNat i js/data/opdagelser/galilei.js, facit fra Horizons).
// Slutningen (wow): "Slip dem løs ›", og alle fire går rundt: himlen vipper lidt, og de går rundt om Jupiter i hver sin farve, så man
// ser, at snoren er banens radius. Så kommer "Kan man se det i dag?" og "Se nætterne i bogen fra 1610 ›".
//
// Snyd, der skal stå i "Ærligt talt": Prikkerne er større end i virkeligheden (i luppen er afstanden rigtig), snorene
// findes ikke, og efter 15. januar går månerne i runde cirkler.
//
// lavGåde(felt, _, { rolig, tekster, løst, påLøst, påVidere, medForord }) fylder opslagets felt (.bog-scene fra js/bog.js)
// med forordet og gåden og giver { fjern(), test }. Teksterne er GÅDE samme sted. Himlen, snorene og månerne tegnes på ét
// lærred oven på himlen og brikkerne (det fanger ingen tryk). Brikkerne og stederne er rigtige knapper, så gåden også kan
// løses med tastaturet. Tegner kun, når noget bevæger sig. Med ROLIG flytter månerne sig med det samme, og slutningen står
// stille med ringene.

import {
  NÆTTER, NAVNE, FARVER, OMLØB, JUPITER_RADIUS, RÆKKEVIDDE, GÅDE_NÆTTER, kanNå, tjekNat, månePlads, nattensTimer, datoKort,
} from '../data/opdagelser/galilei.js';
import { lyd } from '../lyd.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// De samme fire farver som sporene i turen (FARVER er til papiret), lysere, så de kan ses på nattehimlen
const LYSE = { Io: '#ff9a5e', Europa: '#8fc7ff', Ganymedes: '#a2e08c', Callisto: '#dba6f0' };
const LYS = '243, 234, 215';
const BREDDE = 10.9; // bueminutter fra Jupiter til himlens kant (Callistos snor er 10,1)
const RAM = 40; // px: så tæt på et sted tæller et slip eller et tryk (mindst, B5)
const FJEDER = 210, DÆMP = 19; // månernes flugt til en prik eller tilbage til brikken
const KORT_TID = 0.75; // sekunder, en for kort snor dirrer ved Jupiter, før månen ryger hjem
const LUP_FRA = 0.55, LUP_TID = 0.8; // sekunder efter løsningen, før luppen vokser frem, og hvor længe det tager
const FRI_FART = 10; // timer pr. sekund, når månerne går rundt til sidst
const VIP_TID = 2.6; // sekunder, himlen vipper
// Stjernerne på himlen: faste tilfældige pladser
const STJERNER = (() => {
  let s = 77;
  const t = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 90 }, () => ({ x: t(), y: t(), r: 0.4 + t() * 0.8, a: 0.12 + 0.4 * t() ** 2, f: t() * 6.28 }));
})();

export function lavGåde(felt, _anagram, { rolig = false, tekster = {}, løst = false, påLøst = null, påVidere = null, medForord = true } = {}) {
  const T = tekster;
  const L = T.linjer ?? {};
  let levende = true;
  let erLøst = løst;
  let nr = 0; // nattens nummer i GÅDE_NÆTTER
  let fase = 'spil'; // 'spil', 'løst' (natten) og 'fri' (månerne går rundt til sidst)
  let valg = {}; // { navn: nummeret på prikken eller 'jupiter' }
  let valgt = null; // månen, der er valgt med et tryk
  let træk = null; // { id, navn, x, y, flyttet, løft }
  let jupiterVink = 0; // hvor mange gange en måne, der ikke kan nå nogen prik, har prøvet
  let ur = 0, sidst = 0, ramme = 0;
  let løstVed = -99, friVed = -99, natVed = -99;
  let friTimer = 0;
  let mål = null; // lærredets mål i px (måltagning)
  let glimt = []; // [{ s (stedet), farve, fra, stor }]: gnisterne, når en måne sidder på plads
  // Månerne: sted er 'brik' (ligger i rækken), 'træk', 'kort' (for kort snor), 'hjem' (på vej tilbage) eller 'plads'
  const måner = Object.fromEntries(NAVNE.map((navn) => [navn, { navn, sted: 'brik', x: 0, y: 0, vx: 0, vy: 0, dirr: -9 }]));

  const punkt = () => GÅDE_NÆTTER[nr];
  const nat = () => NÆTTER.find((n) => n.dag === punkt().dag);
  const retning = (øst) => (øst > 0 ? T.øst : T.vest);

  felt.classList.add('tg-felt');
  felt.innerHTML = '<div class="tg gg">'
    + '<figure class="gg-tegning"><img alt=""><figcaption></figcaption></figure>'
    + '<div class="gg-spil">'
    + `<div class="gg-himmel" role="group" aria-label="${esc(T.alt ?? '')}"></div>`
    + `<div class="gg-brikker" role="group">${NAVNE.map((n) => `<button class="gg-brik" data-maane="${n}" aria-pressed="false" style="--måne:${FARVER[n]}"><i aria-hidden="true"></i><span>${n}</span></button>`).join('')}</div>`
    + '<button class="knap gg-næste" hidden></button>'
    + '<canvas class="gg-lærred" aria-hidden="true"></canvas></div>'
    + '<div class="tg-side"><p class="gg-nat"></p><p class="hs-linje tg-linje" aria-live="polite"></p>'
    + '<div class="tg-efter" hidden></div></div></div>';
  const gg = felt.querySelector('.gg');
  const spil = felt.querySelector('.gg-spil');
  const himmel = felt.querySelector('.gg-himmel');
  const lærred = felt.querySelector('canvas');
  const g = lærred.getContext('2d');
  const linje = felt.querySelector('.tg-linje');
  const næste = felt.querySelector('.gg-næste');
  const efter = felt.querySelector('.tg-efter');
  const brikker = felt.querySelector('.gg-brikker');
  const brik = (navn) => felt.querySelector(`.gg-brik[data-maane="${navn}"]`);
  const skrift = getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif';

  // Introduktionen før gåden (som Tychos og Rømers): en side bogtekst med det store forbogstav og "Prøv gåden ›"
  const F = T.forord;
  if (F && medForord) {
    gg.hidden = true;
    gg.insertAdjacentHTML('beforebegin', '<div class="ag-forord">'
      + `<p class="ag-sted">${esc(F.sted)}</p><p class="ag-forord-tekst">${esc(F.tekst)}</p>`
      + `<p class="ag-forord-lille">${esc(F.lille)}</p><button class="knap ag-forord-knap">${esc(F.knap)} ›</button></div>`);
    felt.querySelector('.ag-forord-knap').addEventListener('click', visGåden);
  }
  function visGåden() {
    const forord = felt.querySelector('.ag-forord');
    if (!forord) return;
    forord.remove();
    gg.hidden = false;
    felt.scrollTop = 0;
    tilpas();
    if (!rolig && gg.animate) gg.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }

  // ---------- Pladsen ----------
  function måltagning() {
    const r = spil.getBoundingClientRect(), h = himmel.getBoundingClientRect();
    if (r.width < 10 || h.width < 10) return null;
    const x = h.left - r.left, y = h.top - r.top;
    const m = { b: r.width, h: r.height, hx: x, hy: y, hb: h.width, hh: h.height };
    m.k = h.width / (2 * BREDDE); // px pr. bueminut
    m.jx = x + h.width / 2;
    m.jy = y + h.height * 0.5;
    m.rj = Math.max(JUPITER_RADIUS * m.k, 7);
    m.p = klem(h.width / 620, 0.8, 1.35); // skalaen for prikker og tekst
    return m;
  }
  function tilpas() {
    mål = måltagning();
    if (!mål) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    lærred.width = Math.round(mål.b * dpr);
    lærred.height = Math.round(mål.h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const m of Object.values(måner)) if (m.sted === 'plads') Object.assign(m, sted(valg[m.navn]), { vx: 0, vy: 0 });
    placerMål();
    cancelAnimationFrame(ramme);
    ramme = 0;
    sidst = 0;
    billede(performance.now());
  }
  // Et sted (nummeret på en prik eller 'jupiter') i px på lærredet
  const sted = (s) => ({ x: s === 'jupiter' ? mål.jx : mål.jx - nat().prikker[s].øst * mål.k, y: mål.jy });
  const stedTal = () => [...nat().prikker.keys(), 'jupiter'];
  const østFor = (s) => (s === 'jupiter' ? 0 : nat().prikker[s].øst);
  function hjemme(navn) {
    const b = brik(navn).querySelector('i').getBoundingClientRect(), r = spil.getBoundingClientRect();
    return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
  }
  // Knapperne til stederne (tastaturet og skærmlæsere). Tryk med mus og finger går til himlen, som vælger det nærmeste sted
  function lavMål() {
    const antal = { [T.øst]: 0, [T.vest]: 0 };
    himmel.innerHTML = stedTal().map((s) => {
      const r = s === 'jupiter' ? null : retning(østFor(s));
      const navn = r ? T.prik(++antal[r], r) : 'Jupiter';
      return `<button class="gg-mål" data-sted="${s}" aria-label="${esc(navn)}"></button>`;
    }).join('');
    placerMål();
  }
  function placerMål() {
    if (!mål) return;
    for (const k of himmel.children) {
      const s = k.dataset.sted === 'jupiter' ? 'jupiter' : Number(k.dataset.sted);
      k.style.left = `${sted(s).x - mål.hx}px`;
    }
  }

  // ---------- Tegningen ----------
  function lysprik(x, y, r, farve, a = 1) {
    const v = g.createRadialGradient(x, y, 0, x, y, r * 4);
    v.addColorStop(0, farve);
    v.addColorStop(0.25, farve);
    v.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.globalAlpha = 0.38 * a;
    g.fillStyle = v;
    g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill();
    g.globalAlpha = a;
    g.fillStyle = farve;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, 0.75)';
    g.beginPath(); g.arc(x - r * 0.2, y - r * 0.2, r * 0.45, 0, 7); g.fill();
    g.globalAlpha = 1;
  }
  function tegnHimmel() {
    const { hx, hy, hb, hh, jx, jy } = mål;
    g.beginPath();
    g.roundRect(hx, hy, hb, hh, 10);
    const v = g.createRadialGradient(jx, jy, 10, jx, jy, hb * 0.6);
    v.addColorStop(0, '#16213c');
    v.addColorStop(0.5, '#0a1122');
    v.addColorStop(1, '#04070f');
    g.fillStyle = v;
    g.fill();
    g.save();
    g.clip();
    for (const s of STJERNER) {
      // Et svagt blink, men kun mens der alligevel tegnes
      const a = s.a * (rolig ? 1 : 0.8 + 0.2 * Math.sin(ur * 1.7 + s.f));
      g.fillStyle = `rgba(${LYS}, ${a})`;
      g.beginPath(); g.arc(hx + s.x * hb, hy + s.y * hh, s.r, 0, 7); g.fill();
    }
    g.restore();
    // Øst og vest ved kanten, som i turen
    g.font = `italic ${Math.round(13 * mål.p)}px ${skrift}`;
    g.fillStyle = `rgba(243, 223, 166, 0.8)`;
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    g.fillText(T.øst, hx + 12, hy + hh - 11);
    g.textAlign = 'right';
    g.fillText(T.vest, hx + hb - 12, hy + hh - 11);
    // Hvad himlen viser (stilguiden B14), til luppen skal bruge pladsen
    if (fase === 'spil') {
      g.textAlign = 'center';
      g.globalAlpha = 0.75;
      g.fillText(T.målt, jx, hy + hh - 11);
      g.globalAlpha = 1;
    }
  }
  function tegnJupiter() {
    const { jx, jy, rj } = mål;
    const skær = g.createRadialGradient(jx, jy, rj * 0.8, jx, jy, rj * 4.2);
    skær.addColorStop(0, 'rgba(255, 226, 168, 0.4)');
    skær.addColorStop(0.3, 'rgba(255, 214, 150, 0.13)');
    skær.addColorStop(0.65, 'rgba(255, 206, 140, 0.035)');
    skær.addColorStop(1, 'rgba(255, 226, 168, 0)');
    g.fillStyle = skær;
    g.beginPath(); g.arc(jx, jy, rj * 4.2, 0, 7); g.fill();
    g.save();
    g.beginPath(); g.ellipse(jx, jy, rj, rj * 0.94, 0, 0, 7); g.clip();
    const v = g.createLinearGradient(jx, jy - rj, jx, jy + rj);
    for (const [t, f] of [[0, '#cbb48d'], [0.24, '#f0dfba'], [0.34, '#a9744b'], [0.43, '#f7ead0'], [0.56, '#f1dcb4'], [0.63, '#b07f56'], [0.74, '#ecd8b0'], [1, '#bfa57c']]) v.addColorStop(t, f);
    g.fillStyle = v;
    g.fillRect(jx - rj, jy - rj, 2 * rj, 2 * rj);
    const kant = g.createRadialGradient(jx, jy, rj * 0.45, jx, jy, rj);
    kant.addColorStop(0, 'rgba(30, 16, 6, 0)');
    kant.addColorStop(1, 'rgba(30, 16, 6, 0.45)');
    g.fillStyle = kant;
    g.fillRect(jx - rj, jy - rj, 2 * rj, 2 * rj);
    g.restore();
  }
  // Snoren fra Jupiter til månen: slap, når månen er tættere på, end snoren er lang, stram og dirrende, når den er trukket ud
  function snor(m, a = 1) {
    const { jx, jy, k, hh } = mål;
    const R = RÆKKEVIDDE[m.navn] * k;
    const dx = m.x - jx, dy = m.y - jy, d = Math.hypot(dx, dy);
    if (d < 2) return;
    const stram = klem(d / R, 0, 1.6);
    g.globalAlpha = a * (stram > 1 ? 1 : 0.85);
    g.strokeStyle = LYSE[m.navn];
    g.lineWidth = klem(2.2 / Math.max(1, stram), 1.2, 2.2);
    g.beginPath();
    g.moveTo(jx, jy);
    const nx = -dy / d, ny = dx / d;
    const dirr = rolig ? 0 : 7 * Math.exp(-(ur - m.dirr) * 4.5) * Math.sin((ur - m.dirr) * 46) + (stram > 1.02 && m.sted === 'træk' ? 1.6 * Math.sin(ur * 60) : 0);
    if (stram < 1) {
      const hæng = Math.min(Math.sqrt(R * R - d * d) * 0.62, hh * 0.42);
      g.quadraticCurveTo(jx + dx / 2 + nx * dirr, jy + dy / 2 + hæng + ny * dirr, m.x, m.y);
    } else g.quadraticCurveTo(jx + dx / 2 + nx * dirr * 2, jy + dy / 2 + ny * dirr * 2, m.x, m.y);
    g.stroke();
    g.globalAlpha = 1;
  }
  // Så langt når den valgte månes snor: et bånd på linjen med en ende i hver side
  function bånd(navn) {
    const { jx, jy, k, p } = mål;
    const R = RÆKKEVIDDE[navn] * k;
    const v = g.createLinearGradient(jx - R, 0, jx + R, 0);
    v.addColorStop(0, `${LYSE[navn]}66`);
    v.addColorStop(0.5, `${LYSE[navn]}1c`);
    v.addColorStop(1, `${LYSE[navn]}66`);
    g.fillStyle = v;
    g.fillRect(jx - R, jy - 6 * p, 2 * R, 12 * p);
    g.strokeStyle = LYSE[navn];
    g.lineWidth = 2;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(jx + s * R, jy - 12 * p); g.lineTo(jx + s * R, jy + 12 * p); g.stroke();
    }
  }
  // Månens navn som en lille vimpel over prikken. Hver måne har sin egen højde, så navnene ikke rammer hinanden
  function navneskilt(navn, x, y, a) {
    const { p, jy, hy } = mål;
    const str = Math.round(14 * p), trin = Math.min(17 * p, (jy - hy - 24 * p) / 4);
    const top = y - 16 * p - NAVNE.indexOf(navn) * trin;
    g.globalAlpha = a * 0.55;
    g.strokeStyle = LYSE[navn];
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y - 6 * p); g.lineTo(x, top + 3); g.stroke();
    g.globalAlpha = a;
    skriv(navn, x, top, str, LYSE[navn]);
    g.globalAlpha = 1;
  }
  function skriv(t, x, y, str, farve, align = 'center') {
    g.font = `${str}px ${skrift}`;
    const b = g.measureText(t).width / 2 + 4;
    if (align === 'center') x = klem(x, mål.hx + b, mål.hx + mål.hb - b);
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(5, 9, 18, 0.85)';
    g.lineWidth = 3.5;
    g.strokeText(t, x, y);
    g.fillStyle = farve;
    g.fillText(t, x, y);
  }
  // Gnisterne og ringen, når en måne sidder på plads
  function tegnGlimt() {
    glimt = glimt.filter((x) => ur - x.fra < 0.9);
    for (const x of glimt) {
      if (ur < x.fra) continue;
      const t = (ur - x.fra) / 0.9, e = 1 - (1 - t) ** 3, q = sted(x.s);
      g.globalAlpha = 1 - t;
      g.strokeStyle = x.farve;
      g.lineWidth = 2 * (1 - t) + 0.4;
      g.beginPath(); g.arc(q.x, q.y, 5 + 26 * e * mål.p * x.stor, 0, 7); g.stroke();
      g.fillStyle = x.farve;
      for (let i = 0; i < 12; i++) {
        const v = i * 0.5236 + x.fra, r = (8 + (18 + (i % 3) * 9) * e) * mål.p * x.stor;
        g.beginPath(); g.arc(q.x + Math.cos(v) * r, q.y + Math.sin(v) * r, 1.7 * (1 - t) + 0.3, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    }
  }
  // Luppen (7. og 10. januar): Prikken vokser til et rundt felt, hvor de to måner står hver for sig i den rigtige afstand
  function tegnLup(t) {
    const l = punkt().lup;
    if (!l || t <= 0) return;
    const e = rolig ? 1 : 1 - (1 - t) ** 3;
    const i = nat().prikker.findIndex((p) => p.facit.length > 1);
    const fra = sted(i);
    const R = Math.min(mål.hh * 0.235, mål.hb * 0.13, 92);
    const cx = fra.x + (mål.hx + mål.hb * 0.24 - fra.x) * e, cy = fra.y + (mål.hy + mål.hh - R - 8 - fra.y) * e, r = Math.max(1, R * e);
    // To streger fra prikken til luppens kant
    const d = Math.hypot(cx - fra.x, cy - fra.y);
    if (d > r) {
      const v = Math.atan2(fra.y - cy, fra.x - cx), w = Math.acos(r / d);
      g.strokeStyle = 'rgba(201, 162, 74, 0.6)';
      g.lineWidth = 1;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fra.x, fra.y); g.lineTo(cx + Math.cos(v + s * w) * r, cy + Math.sin(v + s * w) * r); g.stroke(); }
    }
    g.fillStyle = '#03060d';
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    const mx = l.måner.reduce((a, m) => a + m.x, 0) / 2, my = l.måner.reduce((a, m) => a + m.y, 0) / 2, s = r / l.vidde;
    for (const m of l.måner) {
      const x = cx - (m.x - mx) * s, y = cy - (m.y - my) * s;
      lysprik(x, y, Math.max(2.4 * e, m.d / 2 * s), LYSE[m.navn]);
      if (e > 0.6) {
        g.globalAlpha = glat(0.6, 1, e);
        const over = m.y > my;
        skriv(m.navn, x + (cx - x) * 0.45, y + (over ? -11 : 20) * mål.p, Math.round(13 * mål.p), LYSE[m.navn]);
        g.globalAlpha = 1;
      }
    }
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  }
  const prikR = () => 3.1 * mål.p;

  function tegnSpil() {
    const n = nat();
    tegnHimmel();
    const aktiv = træk?.navn ?? valgt;
    if (aktiv && fase === 'spil') bånd(aktiv);
    // Snorene bag Jupiter og prikkerne
    for (const m of Object.values(måner)) if (m.sted !== 'brik' && !(m.sted === 'hjem' && m.løs)) snor(m);
    tegnJupiter();
    const ind = rolig ? 1 : glat(0, 0.5, ur - natVed);
    n.prikker.forEach((p, i) => {
      const { x, y } = sted(i);
      const ejere = NAVNE.filter((navn) => valg[navn] === i && måner[navn].sted === 'plads');
      if (!ejere.length) {
        lysprik(x, y, prikR(), `rgb(${LYS})`, ind);
        // En blid puls om de ledige prikker, mens man holder en måne
        if (aktiv && fase === 'spil') {
          g.strokeStyle = `rgba(${LYS}, ${rolig ? 0.6 : 0.45 + 0.25 * Math.sin(ur * 5)})`;
          g.lineWidth = 1.2;
          g.beginPath(); g.arc(x, y, 10 * mål.p, 0, 7); g.stroke();
        }
      } else if (ejere.length === 1) lysprik(x, y, prikR() * 1.25, LYSE[ejere[0]]);
      else {
        // To måner i én prik: halvt af hver farve
        lysprik(x, y, prikR() * 1.25, LYSE[ejere[0]]);
        g.fillStyle = LYSE[ejere[1]];
        g.beginPath(); g.arc(x, y, prikR() * 1.25, -Math.PI / 2, Math.PI / 2); g.fill();
      }
    });
    // Det sted, månen vil falde på, hvis man slipper nu
    if (træk?.flyttet) {
      const s = nærmest(træk.x, træk.y);
      if (s != null && kanNå(træk.navn, østFor(s))) {
        const { x, y } = sted(s);
        g.strokeStyle = LYSE[træk.navn];
        g.lineWidth = 2.4;
        g.beginPath(); g.arc(x, y, (s === 'jupiter' ? mål.rj + 7 : 14 * mål.p), 0, 7); g.stroke();
      }
    }
    // En måne ved Jupiter står lige ved kanten, som Io den 10. januar (0,46′ mod vest)
    for (const m of Object.values(måner)) {
      if (m.sted === 'plads') {
        const vedJ = valg[m.navn] === 'jupiter';
        if (vedJ) lysprik(vedJupiterX(m.navn), mål.jy, prikR(), LYSE[m.navn]);
        navneskilt(m.navn, vedJ ? vedJupiterX(m.navn) : m.x, m.y, 1);
      }
    }
    tegnGlimt();
    if (fase === 'løst') tegnLup(rolig ? 1 : klem((ur - løstVed - LUP_FRA) / LUP_TID, 0, 1));
    // Månerne i luften øverst
    for (const m of Object.values(måner)) {
      if (m.sted === 'brik' || m.sted === 'plads') continue;
      lysprik(m.x, m.y, 8 * mål.p, LYSE[m.navn]);
      if (m.sted === 'træk') skriv(m.navn, m.x, m.y - 14 * mål.p, Math.round(15 * mål.p), LYSE[m.navn]);
    }
  }
  const vedJupiterX = (navn) => mål.jx + Math.max(mål.rj + 3 * mål.p, 0.49 * mål.k) + 9 * mål.p * NAVNE.filter((n) => valg[n] === 'jupiter').indexOf(navn);

  // Slutningen: månerne slippes løs. Himlen vipper, så banerne bliver til ellipser (set lidt fra nord, den fjerne side
  // øverst), og snorene er banernes radius. Tiden går fra den 10. januar
  function tegnFri() {
    tegnHimmel();
    const { jx, jy, k, hh, p } = mål;
    const v = rolig ? 1 : glat(0, VIP_TID, ur - friVed);
    const vip = v * klem((hh * 0.37) / (OMLØB.Callisto.r * k), 0.12, 0.42);
    const start = nattensTimer(nat());
    const nu = NAVNE.map((navn) => {
      const q = månePlads(navn, start + friTimer);
      return { navn, x: jx - q.x * k, y: jy - q.z * k * vip, z: q.z };
    });
    for (const navn of NAVNE) {
      const r = OMLØB[navn].r * k;
      g.globalAlpha = 0.55 * v;
      g.strokeStyle = LYSE[navn];
      g.lineWidth = 1.3;
      g.beginPath(); g.ellipse(jx, jy, r, r * vip, 0, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    const tegnMåne = (m) => {
      g.globalAlpha = 0.6;
      g.strokeStyle = LYSE[m.navn];
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(jx, jy); g.lineTo(m.x, m.y); g.stroke();
      // Et spor bag månen, så man ser, hvor hurtigt den går
      for (let i = 14; i > 0; i--) {
        const q = månePlads(m.navn, start + Math.max(0, friTimer - i * 0.55));
        g.globalAlpha = 0.32 * (1 - i / 15);
        g.fillStyle = LYSE[m.navn];
        g.beginPath(); g.arc(jx - q.x * k, jy - q.z * k * vip, prikR() * (1.25 - i * 0.05), 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      lysprik(m.x, m.y, prikR() * (1.45 - 0.03 * m.z), LYSE[m.navn]);
    };
    // Dem bag Jupiter først, så Jupiter dækker for dem
    nu.filter((m) => m.z > 0).forEach(tegnMåne);
    tegnJupiter();
    nu.filter((m) => m.z <= 0).forEach(tegnMåne);
    for (const m of nu) {
      const i = NAVNE.indexOf(m.navn);
      if (v < 1) { g.globalAlpha = 1 - v; navneskilt(m.navn, m.x, m.y, 1 - v); }
      g.globalAlpha = v;
      if (!(m.z > 0 && Math.abs(m.x - jx) < mål.rj)) skriv(m.navn, m.x, m.y + (m.z > 0 ? -9 : 19) * p, Math.round((12 + i * 0.6) * p), LYSE[m.navn]);
      g.globalAlpha = 1;
    }
    // Datoen øverst: fast plads, så den ikke hopper
    const døgn = nat().dag + Math.floor((friTimer + (nat().time ?? 17)) / 24);
    g.font = `italic ${Math.round(14 * p)}px ${skrift}`;
    g.textAlign = 'left';
    g.fillStyle = 'rgba(243, 223, 166, 0.85)';
    g.fillText(døgn <= 31 ? datoKort({ dag: døgn }) : `${døgn - 31}. feb.`, mål.hx + 12, mål.hy + 21 * p);
  }

  function skridt(dt) {
    let bevæger = Boolean(træk) || Boolean(valgt) || glimt.length > 0 || ur - natVed < 0.6;
    for (const m of Object.values(måner)) {
      if (m.sted === 'brik' || m.sted === 'træk') continue;
      if (m.sted === 'plads' && ur - m.dirr > 1.2) continue;
      bevæger = true;
      let til;
      if (m.sted === 'plads') til = sted(valg[m.navn]);
      else if (m.sted === 'kort') {
        // Snoren trækker månen ind mod Jupiter, hvor den dirrer lidt, før den ryger hjem
        const R = RÆKKEVIDDE[m.navn] * mål.k, d = Math.hypot(m.fx - mål.jx, m.fy - mål.jy) || 1;
        til = { x: mål.jx + (m.fx - mål.jx) / d * R * 0.55, y: mål.jy + (m.fy - mål.jy) / d * R * 0.55 };
        if (ur - m.kortVed > KORT_TID) { m.sted = 'hjem'; m.løs = true; }
      } else til = hjemme(m.navn);
      if (rolig) { Object.assign(m, til, { vx: 0, vy: 0 }); if (m.sted === 'kort') m.sted = 'hjem'; } else {
        // Små skridt (højst 1/100 s), så fjederen er rolig også ved et langsomt billede
        const antal = Math.max(1, Math.ceil(dt * 100)), h = dt / antal;
        for (let i = 0; i < antal; i++) {
          m.vx += ((til.x - m.x) * FJEDER - m.vx * DÆMP) * h;
          m.vy += ((til.y - m.y) * FJEDER - m.vy * DÆMP) * h;
          m.x += m.vx * h;
          m.y += m.vy * h;
        }
      }
      if (m.sted === 'hjem' && Math.hypot(m.x - til.x, m.y - til.y) < 5) { m.sted = 'brik'; m.løs = false; opdaterBrikker(); }
    }
    if (træk?.flyttet) følgFinger();
    return bevæger;
  }
  function billede(t) {
    ramme = 0;
    if (!levende || !mål || gg.hidden) return;
    const dt = sidst ? Math.min(0.25, Math.max(0, t - sidst) / 1000) : 0;
    sidst = t;
    ur += dt;
    let igen = skridt(dt);
    if (fase === 'løst') {
      if (!rolig && ur - løstVed < LUP_FRA + LUP_TID + 0.1) igen = true;
    }
    if (fase === 'fri') { if (!rolig) { friTimer += dt * FRI_FART; igen = true; } else igen = false; }
    g.clearRect(0, 0, mål.b, mål.h);
    if (fase === 'fri') tegnFri(); else tegnSpil();
    if (igen) ramme = requestAnimationFrame(billede); else sidst = 0;
  }
  const tegnIgen = () => { if (!ramme && levende) { sidst = 0; ramme = requestAnimationFrame(billede); } };

  // ---------- Reglerne ----------
  const sætLinje = (t) => {
    if (linje.textContent !== t) linje.textContent = t;
    linje.classList.toggle('løst', fase !== 'spil');
  };
  function opdaterBrikker() {
    for (const navn of NAVNE) {
      const b = brik(navn);
      b.setAttribute('aria-pressed', String(valgt === navn));
      b.classList.toggle('ude', måner[navn].sted !== 'brik');
      b.disabled = fase !== 'spil';
    }
    gg.classList.toggle('vælger', Boolean(valgt));
  }
  // Det nærmeste sted (prik eller Jupiter), hvis det er tæt nok på
  function nærmest(x, y) {
    if (!mål) return null;
    let bedst = null, afst = Math.max(RAM, 0.8 * mål.k);
    for (const s of stedTal()) {
      const p = sted(s), d = Math.hypot(p.x - x, (p.y - y) * 0.7); // lidt mere plads lodret end vandret
      if (d < afst) { afst = d; bedst = s; }
    }
    return bedst;
  }
  // Månen følger fingeren, men snoren holder igen, når den er strakt helt ud
  function følgFinger() {
    const m = måner[træk.navn];
    const R = RÆKKEVIDDE[træk.navn] * mål.k;
    const dx = træk.x - mål.jx, dy = træk.y - mål.jy, d = Math.hypot(dx, dy) || 1;
    const nyD = d <= R ? d : R + (d - R) * 0.28;
    const tx = mål.jx + dx / d * nyD, ty = mål.jy + dy / d * nyD;
    const e = rolig ? 1 : 0.4;
    m.x += (tx - m.x) * e;
    m.y += (ty - m.y) * e;
    m.vx = m.vy = 0;
  }
  function læg(navn, s) {
    const m = måner[navn];
    valgt = null;
    if (!kanNå(navn, østFor(s))) {
      forKort(navn, sted(s));
      return false;
    }
    valg[navn] = s;
    m.sted = 'plads';
    m.løs = false;
    m.dirr = ur;
    if (rolig) Object.assign(m, sted(s));
    glimt.push({ s, farve: LYSE[navn], fra: ur, stor: 1 });
    lyd.streng(1 + NAVNE.length - NAVNE.indexOf(navn)); // den korteste snor klinger højest
    opdaterBrikker();
    bedøm();
    tegnIgen();
    return true;
  }
  function forKort(navn, mod) {
    const m = måner[navn];
    delete valg[navn];
    m.sted = 'kort';
    m.kortVed = m.dirr = ur;
    m.løs = false;
    // Kom månen fra et tryk, flyver den ud, så langt snoren når, og bliver holdt tilbage
    m.fx = mod.x;
    m.fy = mod.y;
    const R = RÆKKEVIDDE[navn] * mål.k, d = Math.hypot(mod.x - mål.jx, mod.y - mål.jy) || 1;
    m.x = mål.jx + (mod.x - mål.jx) / d * R * 1.12;
    m.y = mål.jy + (mod.y - mål.jy) / d * R * 1.12;
    m.vx = m.vy = 0;
    lyd.spring(false);
    // Kan den ikke nå nogen af nattens prikker, siger linjen det anden gang
    const ingen = nat().prikker.every((p) => !kanNå(navn, p.øst));
    if (ingen) jupiterVink++;
    sætLinje(ingen && jupiterVink > 1 ? T.jupiter(navn) : T.kort(T.navne[navn]));
    opdaterBrikker();
    tegnIgen();
  }
  function hjem(navn) {
    const m = måner[navn];
    delete valg[navn];
    if (m.sted === 'brik') return;
    m.sted = 'hjem';
    m.løs = true;
    opdaterBrikker();
    tegnIgen();
  }
  function bedøm() {
    if (Object.keys(valg).length < NAVNE.length) { sætLinje(L[punkt().dag]); return; }
    const r = tjekNat(nat(), valg);
    if (r.rigtigt) { natLøst(); return; }
    if (r.tom) { sætLinje(T.tom); return; }
    sætLinje(T.vedJupiter(r.vedJupiter[0]));
    r.vedJupiter.forEach(hjem);
  }
  function natLøst() {
    fase = 'løst';
    løstVed = ur;
    // Prikkerne lyser op én efter én
    nat().prikker.forEach((_, i) => glimt.push({ s: i, farve: '#ffe2a0', fra: ur + 0.1 + 0.12 * i, stor: 1.5 }));
    sætLinje(T.løst[punkt().dag]);
    opdaterBrikker();
    const sidste = nr === GÅDE_NÆTTER.length - 1;
    // Knappen overtager brikkernes plads, så himlen ikke skifter højde
    brikker.hidden = true;
    næste.hidden = false;
    næste.textContent = `${sidste ? T.slip : T.næste} ›`;
    if (sidste) {
      if (!erLøst) påLøst?.(); else lyd.klik();
      erLøst = true;
    } else {
      lyd.opdaget();
    }
    næste.focus({ preventScroll: true });
    tegnIgen();
  }
  function slipLøs() {
    fase = 'fri';
    gg.classList.add('fundet');
    næste.hidden = true;
    lyd.sus(1.4);
    friVed = ur;
    friTimer = 0;
    sætLinje(T.fri);
    visEfter();
    tegnIgen();
  }
  function startNat(ny) {
    nr = ny;
    fase = 'spil';
    valgt = null;
    træk = null;
    jupiterVink = 0;
    glimt = []; // stederne hører til natten før
    natVed = ur;
    const d = punkt().dag;
    const hvilken = T.nat(nr + 1);
    felt.querySelector('.gg-nat').textContent = `${hvilken}: ${d}. januar`; // kun på en lav skærm på langs, hvor billedteksten er væk
    const img = felt.querySelector('.gg-tegning img');
    img.src = punkt().billede;
    img.alt = T.tegningAlt(d);
    if (!rolig && img.animate) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    felt.querySelector('.gg-tegning figcaption').textContent = `${hvilken} · ${T.tegning(d)}${erLøst && nr === 0 ? ` · ${T.løstFør}` : ''}`;
    for (const navn of NAVNE) hjem(navn);
    valg = {};
    næste.hidden = true;
    brikker.hidden = false;
    lavMål();
    sætLinje(L[d]);
    opdaterBrikker();
    tegnIgen();
  }
  function visEfter() {
    const D = T.iDag ?? {};
    efter.innerHTML = `<div class="tg-idag"><p class="tg-idag-titel">${esc(D.titel)}</p><p>${esc(D.tekst)}</p></div>`
      + `<div class="tg-videre-række">${påVidere && T.videre ? `<button class="knap tg-videre">${esc(T.videre)} ›</button>` : ''}`
      + `<button class="knap tg-igen">${esc(T.igen)}</button></div>`;
    // Rulles ikke frem: Månerne, der går rundt, skal kunne ses, og rullebjælken viser, at der er mere
    efter.hidden = false;
  }

  // ---------- Træk, tryk og tastatur ----------
  const iSpil = (h) => { const r = spil.getBoundingClientRect(); return { x: h.clientX - r.left, y: h.clientY - r.top }; };
  function vælg(navn) {
    valgt = valgt === navn ? null : navn;
    lyd.klik();
    sætLinje(valgt ? T.tryk(valgt) : L[punkt().dag]);
    opdaterBrikker();
    tegnIgen();
  }
  const ned = (h) => {
    if (fase !== 'spil' || !mål || !h.isPrimary) return;
    const b = h.target.closest('.gg-brik');
    const p = iSpil(h);
    let navn = b?.dataset.maane;
    if (!navn) {
      // En måne, der allerede sidder på en prik, kan tages igen (den sidst lagte), når ingen måne er valgt
      if (valgt || !h.target.closest('.gg-himmel')) return;
      const s = nærmest(p.x, p.y);
      navn = NAVNE.filter((n) => valg[n] === s && s != null).pop();
      if (!navn) return;
    }
    // Med en finger svæver månen lidt over fingeren, så man kan se den
    træk = { id: h.pointerId, navn, x: p.x, y: p.y, x0: p.x, y0: p.y, flyttet: false, løft: h.pointerType === 'touch' ? 34 : 0, fraBrik: Boolean(b) };
    spil.setPointerCapture?.(h.pointerId);
  };
  const flyt = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    const p = iSpil(h);
    if (!træk.flyttet && Math.hypot(p.x - træk.x0, p.y - træk.y0) > 6) {
      træk.flyttet = true;
      valgt = null;
      const m = måner[træk.navn];
      if (m.sted === 'brik') Object.assign(m, hjemme(træk.navn));
      m.sted = 'træk';
      delete valg[træk.navn];
      sætLinje(L[punkt().dag]);
      opdaterBrikker();
      gg.classList.add('trækker');
    }
    træk.x = p.x;
    træk.y = p.y - træk.løft;
    tegnIgen();
  };
  const slip = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    const { navn, flyttet, x, y, fraBrik } = træk;
    træk = null;
    gg.classList.remove('trækker');
    if (h.type === 'pointercancel') { if (flyttet) hjem(navn); return; }
    if (!flyttet) { if (fraBrik) vælg(navn); tegnIgen(); return; }
    const s = nærmest(x, y);
    if (s == null) hjem(navn); else læg(navn, s);
    tegnIgen();
  };
  spil.addEventListener('pointerdown', ned);
  spil.addEventListener('pointermove', flyt);
  spil.addEventListener('pointerup', slip);
  spil.addEventListener('pointercancel', slip);
  // Et tryk på himlen, når en måne er valgt
  himmel.addEventListener('pointerup', (h) => {
    if (træk || !valgt || fase !== 'spil') return;
    const p = iSpil(h), s = nærmest(p.x, p.y);
    if (s != null) læg(valgt, s);
  });
  const klik = (h) => {
    const k = h.target.closest('button');
    if (!k) return;
    // Tastaturet: Enter og mellemrum giver et klik uden pointerdown (detail 0)
    if (k.classList.contains('gg-brik')) { if (h.detail === 0 && fase === 'spil') vælg(k.dataset.maane); }
    else if (k.classList.contains('gg-mål')) { if (h.detail === 0 && valgt && fase === 'spil') læg(valgt, k.dataset.sted === 'jupiter' ? 'jupiter' : Number(k.dataset.sted)); }
    else if (k.classList.contains('gg-næste')) {
      if (fase !== 'løst') return;
      if (nr === GÅDE_NÆTTER.length - 1) slipLøs();
      else { lyd.klik(); startNat(nr + 1); brik('Io').focus({ preventScroll: true }); }
    }
    else if (k.classList.contains('tg-videre')) påVidere?.();
    else if (k.classList.contains('tg-igen')) {
      fjern();
      felt.classList.remove('tg-felt');
      Object.assign(api, lavGåde(felt, null, { rolig, tekster, løst: true, påLøst, påVidere, medForord: false }));
    }
  };
  felt.addEventListener('click', klik);

  const iagttager = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (levende && !gg.hidden) tilpas(); }) : null;
  iagttager?.observe(spil);
  iagttager?.observe(himmel); // himlen vokser, når knappen forsvinder til sidst

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager?.disconnect();
    felt.removeEventListener('click', klik);
    felt.replaceChildren();
  }

  startNat(0);
  if (!gg.hidden) tilpas();

  const api = {
    fjern,
    test: {
      tilstand: () => ({
        nr, dag: punkt().dag, fase, valg: { ...valg }, valgt, løst: erLøst, linje: linje.textContent,
        steder: Object.fromEntries(NAVNE.map((n) => [n, måner[n].sted])), forord: Boolean(felt.querySelector('.ag-forord')), timer: Math.round(friTimer),
      }),
      visGåden,
      // Lægger en måne på et sted (nummeret på prikken fra øst eller 'jupiter'), som om man havde trukket den
      læg: (navn, s) => fase === 'spil' && læg(navn, s),
      næste: () => næste.click(),
      // Stedet i vinduets px, så en test kan trække med musen
      sted: (s) => { const r = spil.getBoundingClientRect(), p = sted(s); return { x: r.left + p.x, y: r.top + p.y }; },
    },
  };
  return api;
}
