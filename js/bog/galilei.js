// Tegningerne i bogen om Galileo Galilei (Opdagelserne, docs/drejebog-galilei.md, afsnit 5): turen "Tre små stjerner" i et
// lærred i 2D. Aftenhimlen over Padovas tage med Jupiter, kikkertens runde, mørke synsfelt og nætterne tegnet med blæk på
// papiret i stil med hans bog (Jupiter som en ring, stjernerne som små stjernetegn og "Ori." og "Occ." ved enderne, øst er
// til venstre). Tallene står i js/data/opdagelser/galilei.js (månernes pladser fra JPL Horizons og de syv nætter).
//
// lavFortælling(felt, { rolig, tekster, påIgen }) fylder opslagets felt (.bog-scene fra js/bog.js) og giver
//   forløbDel(data)  det, Forløb-klodsen (js/forloeb.js) skal bruge pr. trin-id (start, knapper, færdig, visMig)
//   fri(kapitel)     laboratoriet efter turen: de fire kapitler som valg (standard "Nætterne") og "Fortæl det igen"
//   fjern()          stopper tegningen, timerne og lytterne
//   test             til testadgangen (tilstanden og handlingerne)
//
// Trinene (G2, 20. december 2026). Målene er runde (stilguiden B5):
//   kikkert  Aftenhimlen. Kikkertens ring trækkes hen over Jupiter (tæt på tæller, så glider den selv det sidste stykke,
//            og et tryk på Jupiter sender den derhen). Så farer billedet ind (0,9 s): Ringen bliver til synsfeltet, Jupiter
//            til en lille skive, og de tre stjerner bliver skarpe én ad gangen. Et træk her lader gættet blive stående
//            (drejebogen: gættet stilles, når de tre stjerner er kommet), og den første række tegnes med blæk, når man
//            har gættet. Færdig, når rækken "7. jan." er tegnet
//   flytter  Synsfeltet den 8. januar med den 7. svagt bag (stiplede ringe). "7. jan." og "8. jan." (og et tryk i
//            synsfeltet) skifter nat. Stjernerne toner over i stedet for at glide: En glidning ville sige, hvilken prik der
//            blev til hvilken, og det vidste Galilei ikke (og gåden i G3 handler om det). Færdig efter to skift
//   skyer    Skyerne driver ind den 9. (rækken "Skyer"), og den 10. kommer af sig selv med to stjerner. Så står scenen
//            stille. "Næste nat" (eller et tryk) giver den 11. Færdig, når rækken "11. jan." er tegnet
//   fire     Den 12. og 13. ("For første gang fire") kommer af sig selv, så skyerne den 14. og den 15. Papiret bliver til
//            en strimmel, hvor tiden går nedad (rækkerne står allerede én dag fra hinanden, så den skal ikke strækkes).
//            Ringen på skinnen til højre trækkes ned (eller "Læg nætterne under hinanden"), og fire farvede spor vokser
//            frem gennem Galileis prikker. Til sidst vipper strimlen (3 s), og sporene bliver til fire ringe om Jupiter set
//            fra oven, hvor månerne bliver ved med at gå rundt. Færdig, når den har vippet
//
// Snyd (til "Ærligt talt" i "Om Galilei", G3): Jupiter og stjernerne er tegnet større end i virkeligheden. Synsfeltet er
// 19′ bredt (hans bevarede kikkerter ser 15′, men den 7. tegnede han Callisto 9,1′ ude). Sporene er regnet ud i dag
// (Horizons) og var ikke noget, Galilei kunne se. Ringene fra oven er drejet, så tiden bliver til dybde: Det er en tegning
// af tallene, ikke et billede. Efter den 15. januar går månerne videre i rene cirkler. Tegner kun, når noget bevæger sig.

import { forløbFase, forløbRørt, forløbVenter, forløbVink } from '../forloeb.js';
import {
  NÆTTER, NAVNE, FARVER, OMLØB_DØGN, SYNSFELT, JUPITER_RADIUS, SIDSTE_TIME, måneSted, nattensTimer, datoKort,
} from '../data/opdagelser/galilei.js';

const BLÆK = '#2a1c12';
const GULD = '#c9a24a';
const LYS = [243, 234, 215];
const NAT_MIDT = '#0b1220', NAT_KANT = '#03050a';
const MESSING = '#8a6a2e';
const GR = Math.PI / 180;
const BREDDE = 10.6; // bueminutter til hver side i rækkerne og strimlen (Callisto kommer højst 10,1′ ud)
const ZOOM_TID = 0.9; // sekunder, billedet farer ind i trin 1
const SKARP_TID = 0.35; // sekunder mellem stjernerne, når de bliver skarpe
const BLÆK_TID = 1.2; // sekunder, pennen tegner en række
const SKIFT_TID = 0.6; // sekunder, en nat toner over i den næste
const STRIMMEL_TID = 1.1; // sekunder, rækkerne bliver til strimlen
const VIP_TID = 3; // sekunder, strimlen vipper (drejebogen: 3 s)
const SPIL_FART = 0.4; // af strimlen pr. sekund, når tiden går af sig selv
const OMLØB_FART = 16; // timer pr. sekund i ringene fra oven
const T0 = nattensTimer(NÆTTER[0]); // 7. januar kl. 17 UT
const T_ALT = nattensTimer(NÆTTER[NÆTTER.length - 1]) - T0; // 194 timer til 15. januar kl. 19 UT
const nr = (dag) => NÆTTER.findIndex((n) => n.dag === dag);

const glat = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (f, a = 1) => `rgba(${f[0]}, ${f[1]}, ${f[2]}, ${a})`;

// Faste tilfældige tal (stjernerne på himlen, i synsfeltet og tagene)
function frø(n) {
  let s = n;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const HIMMEL = (() => { const t = frø(11); return Array.from({ length: 46 }, () => ({ x: t(), y: t() * 0.62, a: 0.2 + 0.6 * t(), r: 0.5 + t() * 0.9 })); })();
const SVAGE = (() => {
  const t = frø(5), ud = [];
  while (ud.length < 22) { const x = t() * 2 - 1, y = t() * 2 - 1; if (x * x + y * y < 0.9 && Math.abs(y) > 0.14) ud.push({ x, y, a: 0.12 + 0.3 * t() }); }
  return ud;
})();
// Padovas tage set mod øst: huse med tegltag, et klokketårn og kuplerne på Il Santo (højder i lærredets højde)
const TAGE = (() => {
  const t = frø(23), ud = [];
  let x = -0.02;
  while (x < 1.02) {
    const b = 0.05 + t() * 0.07, h = 0.13 + t() * 0.08;
    ud.push({ x, b, h, tag: 0.03 + t() * 0.03 });
    x += b * (0.8 + t() * 0.25);
  }
  return ud;
})();
// Månernes radius og retning til ringene fra oven, når tallene slipper op (efter 15. januar kl. 23 UT): cirkler med
// den største afstand i tallene og vinklen, der passer med den sidste plads
const OMLØB = Object.fromEntries(NAVNE.map((navn) => {
  let r = 0;
  for (let h = 1; h <= SIDSTE_TIME; h += 2) { const p = måneSted(navn, h); r = Math.max(r, Math.hypot(p.x, p.z)); }
  const a = måneSted(navn, SIDSTE_TIME - 2), b = måneSted(navn, SIDSTE_TIME);
  const θa = Math.atan2(a.z, a.x), θb = Math.atan2(b.z, b.x);
  const retning = Math.sign(Math.atan2(Math.sin(θb - θa), Math.cos(θb - θa)));
  return [navn, { r, θ: θb, retning, timer: OMLØB_DØGN[navn] * 24 }];
}));
function månePlads(navn, h) {
  if (h <= SIDSTE_TIME) return måneSted(navn, h);
  const o = OMLØB[navn], θ = o.θ + o.retning * 2 * Math.PI * (h - SIDSTE_TIME) / o.timer;
  return { x: o.r * Math.cos(θ), z: o.r * Math.sin(θ) };
}

export function lavFortælling(felt, { rolig = false, tekster = {}, påIgen = null } = {}) {
  let fl = null; // forløbets data (vinkene), når forløbet kører
  felt.innerHTML = '<div class="hs-lærred"><canvas role="img"></canvas></div><div class="hs-under"></div>';
  const lærred = felt.querySelector('canvas');
  const under = felt.querySelector('.hs-under');
  const g = lærred.getContext('2d');
  const kapitel = felt.closest('.bog-opslag')?.querySelector('.bog-kapitel');
  const titel = kapitel?.textContent ?? '';
  const skrift = getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif';

  // Tilstanden. vis… glider mod målet
  const s = {
    trin: 'kikkert', lab: null,
    ring: { x: 0.25, y: 0.38 }, glider: null, trukket: false, zoom: 0, zoomFra: null, skarpFra: null, // trin 1
    nat: 0, fraNat: 0, skiftFra: -9, spøgelse: null, skift: 0, // synsfeltet
    sky: 0, visSky: 0, skyTrin: 0, // trin 3
    rækker: [], // [{ i, fra }]: rækkerne på papiret (i er nummeret i NÆTTER)
    strimmel: 0, visStrimmel: 0, tid: 0, visTid: 0, spiller: false, nået: false, vip: 0, visVip: 0, omløb: 0, // trin 4
  };
  let W = 0, H = 0, dpr = 1;
  let aktiv = true;
  let ramme1 = 0;
  let sidst = 0;
  let ur = 0; // sekunder, tegningen har kørt
  let timere = [];
  let vagt = null; // trin 1: venter på, at gættet er gjort
  let træk = null; // { id, hvad, sx, sy, flyttet }

  const vent = (ms, f) => timere.push(setTimeout(() => { if (aktiv) f(); }, rolig ? Math.min(ms, 150) : ms));
  const rydTimere = () => { timere.forEach(clearTimeout); timere = []; clearInterval(vagt); vagt = null; };
  const vink = (tekst) => { if (fl && !s.lab && forløbVenter() && tekst) forløbVink(tekst); };
  const rørt = () => { if (fl && !s.lab) forløbRørt(); };
  const tegnIgen = () => {
    if (!ramme1 && aktiv) {
      sidst = 0;
      ramme1 = requestAnimationFrame(billede);
    }
  };

  function tilpas() {
    const r = lærred.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    lærred.width = Math.round(W * dpr);
    lærred.height = Math.round(H * dpr);
    cancelAnimationFrame(ramme1);
    ramme1 = 0;
    sidst = 0;
    billede(performance.now());
  }
  const ro = new ResizeObserver(tilpas);
  ro.observe(lærred);

  // Skalaen for prikker og tekst (lidt mindre på en telefon)
  const pk = () => klem(Math.min(W, H) / 380, 0.75, 1.35);

  function tekst(t, x, y, { str = 15, farve = BLÆK, align = 'center', base = 'middle', kursiv = false, fed = false } = {}) {
    g.font = `${kursiv ? 'italic ' : ''}${fed ? 'bold ' : ''}${Math.round(str)}px ${skrift}`;
    g.fillStyle = farve;
    g.textAlign = align;
    g.textBaseline = base;
    g.fillText(t, x, y);
  }

  // ---------- Pladsen ----------
  // Synsfeltet og papiret: på et bredt lærred står papiret til højre, ellers under
  function plads() {
    if (W / H > 1.15) {
      const kw = W * 0.54;
      const rc = Math.max(40, Math.min(kw / 2 - 12, H / 2 - 12));
      return { cx: kw / 2, cy: H / 2, rc, p: { x: kw + 4, y: 10, w: W - kw - 10, h: H - 20 } };
    }
    const rc = Math.max(40, Math.min(W / 2 - 12, H * 0.31));
    const top = 2 * rc + 22;
    return { cx: W / 2, cy: rc + 10, rc, p: { x: 8, y: top, w: W - 16, h: H - top - 6 } };
  }
  // Rækkerne på papiret (trin 1-3 og begyndelsen af trin 4): én linje pr. nat, øverst den 7.
  // Plads til fem rækker (ni i trin 4), og blokken står midt på papiret, så rækkerne ikke hopper, når der kommer flere
  function rækkeSted(j, n, pl) {
    const { p } = pl;
    const pladser = n > 5 ? 9 : 5;
    const rh = Math.min(46 * pk(), p.h / pladser);
    const top = p.y + Math.max(0, (p.h - rh * pladser) / 2);
    return { x0: p.x, y: top + rh * (j + 0.5), w: p.w, h: rh };
  }
  // Strimlen (trin 4): rækkerne står efter tiden, øverst 7. januar kl. 17, nederst 15. januar kl. 19
  function strimmelMål() {
    const top = 34 * pk(), bund = 14, skinne = 40 * pk();
    return { top, hs: Math.max(40, H - top - bund), x0: 4, w: W - 8 - skinne, skinneX: W - skinne / 2 - 4 };
  }
  const tidY = (m, h) => m.top + (h - T0) / T_ALT * m.hs;
  // En rækkes indre mål: datoen til venstre, så "Ori.", tegningen (±BREDDE bueminutter) og "Occ.". Bredderne er målt med
  // skriften, så intet går ind over hinanden på en telefon
  const rækkeStr = (r) => klem(Math.min(r.h * 0.42, r.w * 0.05), 10, 17);
  function indre(r) {
    g.font = `italic ${Math.round(rækkeStr(r))}px ${skrift}`;
    const dw = g.measureText('10. jan.').width + 6, ow = g.measureText('Occ.').width + 6;
    const tw = Math.max(30, r.w - dw - 2 * ow);
    return { dw, ow, jx: r.x0 + dw + ow + tw / 2, k: tw / (2 * BREDDE) };
  }
  const strimmelRække = (m) => ({ x0: m.x0, w: m.w, h: Math.min(30 * pk(), m.hs / 9) });

  // ---------- Små tegninger ----------
  function stjernetegn(x, y, r, farve = BLÆK, a = 1) {
    g.strokeStyle = farve;
    g.globalAlpha = a;
    g.lineWidth = Math.max(1.1, r * 0.34);
    g.lineCap = 'round';
    g.beginPath();
    for (const v of [0, 60, 120]) {
      const dx = r * Math.sin(v * GR), dy = r * Math.cos(v * GR);
      g.moveTo(x - dx, y - dy);
      g.lineTo(x + dx, y + dy);
    }
    g.stroke();
    g.lineCap = 'butt';
    g.globalAlpha = 1;
  }
  function jupiterRing(x, y, r, a = 1) {
    g.globalAlpha = a;
    g.strokeStyle = BLÆK;
    g.lineWidth = Math.max(1.3, r * 0.28);
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.stroke();
    g.globalAlpha = 1;
  }
  // En stjerne i synsfeltet: a er lysstyrken, uskarp (0-1) gør gløden større
  function lysprik(x, y, r, a, uskarp = 0) {
    if (a <= 0) return;
    const gr = r * (3 + 5 * uskarp);
    const glød = g.createRadialGradient(x, y, 0, x, y, gr);
    glød.addColorStop(0, rgb(LYS, (0.35 + 0.25 * uskarp) * a));
    glød.addColorStop(1, rgb(LYS, 0));
    g.fillStyle = glød;
    g.beginPath();
    g.arc(x, y, gr, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = rgb(LYS, a * (1 - 0.7 * uskarp));
    g.beginPath();
    g.arc(x, y, r * (1 + uskarp), 0, 2 * Math.PI);
    g.fill();
  }
  function jupiterSkive(x, y, r, a = 1) {
    const v = g.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
    v.addColorStop(0, `rgba(250, 240, 214, ${a})`);
    v.addColorStop(1, `rgba(214, 190, 146, ${a})`);
    const glød = g.createRadialGradient(x, y, r, x, y, r * 3);
    glød.addColorStop(0, `rgba(250, 236, 200, ${0.3 * a})`);
    glød.addColorStop(1, 'rgba(250, 236, 200, 0)');
    g.fillStyle = glød;
    g.beginPath();
    g.arc(x, y, r * 3, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = v;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
  }
  const prikR = (p) => (p.stor ? 3.8 : p.lille ? 1.7 : 2.7) * pk();

  // ---------- Aftenhimlen (trin 1, før billedet farer ind) ----------
  const jupiterSted = () => ({ x: W * 0.64, y: H * (W / H > 1.15 ? 0.46 : 0.5) });
  const ringR = () => klem(Math.min(W, H) * 0.11, 26, 48);
  function himmel(a) {
    if (a <= 0) return;
    g.globalAlpha = a;
    const v = g.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, '#081129');
    v.addColorStop(0.75, '#22335c');
    v.addColorStop(1, '#3a4670');
    g.fillStyle = v;
    g.beginPath();
    g.roundRect(0, 0, W, H, 8);
    g.fill();
    for (const st of HIMMEL) {
      g.fillStyle = rgb(LYS, st.a * a);
      g.beginPath();
      g.arc(st.x * W, st.y * H, st.r * pk(), 0, 2 * Math.PI);
      g.fill();
    }
    // Tagene, klokketårnet og kuplerne
    g.fillStyle = '#04060c';
    g.beginPath();
    g.moveTo(0, H);
    for (const h of TAGE) {
      const y = H * (1 - h.h);
      g.lineTo(h.x * W, y);
      g.lineTo((h.x + h.b / 2) * W, y - h.tag * H);
      g.lineTo((h.x + h.b) * W, y);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    const tx = W * 0.16, tb = Math.max(10, W * 0.028), ty = H * 0.5;
    g.fillRect(tx, ty, tb, H - ty);
    g.beginPath();
    g.moveTo(tx - 2, ty);
    g.lineTo(tx + tb / 2, ty - H * 0.1);
    g.lineTo(tx + tb + 2, ty);
    g.fill();
    for (const [kx, kr] of [[0.84, 0.05], [0.92, 0.04], [0.77, 0.035]]) {
      g.beginPath();
      g.arc(kx * W, H * 0.76, kr * Math.min(W, H * 1.6), Math.PI, 0);
      g.fill();
      g.fillRect(kx * W - 1.5, H * 0.76 - kr * Math.min(W, H * 1.6) - 10, 3, 10);
    }
    g.globalAlpha = 1;
  }

  // ---------- Synsfeltet ----------
  // Et rundt, mørkt felt med en messingring. k er px pr. bueminut (SYNSFELT bueminutter til kanten)
  function synsfelt(cx, cy, rc, a = 1) {
    g.globalAlpha = a;
    const v = g.createRadialGradient(cx, cy, rc * 0.1, cx, cy, rc);
    v.addColorStop(0, NAT_MIDT);
    v.addColorStop(1, NAT_KANT);
    g.fillStyle = v;
    g.beginPath();
    g.arc(cx, cy, rc, 0, 2 * Math.PI);
    g.fill();
    for (const st of SVAGE) {
      g.fillStyle = rgb(LYS, st.a);
      g.beginPath();
      g.arc(cx + st.x * rc, cy + st.y * rc, 0.8 * pk(), 0, 2 * Math.PI);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function messing(cx, cy, rc, a = 1) {
    g.globalAlpha = a;
    g.strokeStyle = MESSING;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, rc + 2, 0, 2 * Math.PI);
    g.stroke();
    g.strokeStyle = BLÆK;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, rc + 4.5, 0, 2 * Math.PI);
    g.stroke();
    g.globalAlpha = 1;
  }
  const jupiterR = (k, rc) => Math.max(JUPITER_RADIUS * k, rc * 0.05);
  // Nattens stjerner i synsfeltet (øst til venstre). skarp(i) giver hver stjernes skarphed 0-1 (trin 1)
  function stjerner(cx, cy, k, nat, a = 1, skarp = null) {
    if (!nat || nat.skyer) return;
    nat.prikker.forEach((p, i) => {
      const t = skarp ? skarp(i) : 1;
      lysprik(cx - p.øst * k, cy, prikR(p), a * t, 1 - t);
    });
  }
  // Den anden nat som stiplede ringe (trin 2), så forskellen kan ses
  function spøgelse(cx, cy, k, nat, a) {
    if (!nat || nat.skyer || a <= 0) return;
    g.strokeStyle = rgb(LYS, 0.45 * a);
    g.lineWidth = 1;
    g.setLineDash([2, 3]);
    for (const p of nat.prikker) {
      g.beginPath();
      g.arc(cx - p.øst * k, cy, 5 * pk(), 0, 2 * Math.PI);
      g.stroke();
    }
    g.setLineDash([]);
  }
  // Skyerne (trin 3): grå klatter, der driver mod højre hen over synsfeltet
  function skyer(cx, cy, rc, a) {
    if (a <= 0.01) return;
    g.fillStyle = `rgba(52, 56, 66, ${0.7 * a})`;
    g.fillRect(cx - rc, cy - rc, 2 * rc, 2 * rc);
    for (let i = 0; i < 6; i++) {
      const fx = ((i * 0.37 + ur * 0.05) % 1.4) - 0.7, fy = ((i * 0.53) % 1) - 0.5;
      const x = cx + fx * 2 * rc, y = cy + fy * 1.4 * rc, r = rc * (0.45 + 0.1 * (i % 3));
      const v = g.createRadialGradient(x, y, r * 0.1, x, y, r);
      v.addColorStop(0, `rgba(120, 124, 136, ${0.85 * a})`);
      v.addColorStop(1, 'rgba(120, 124, 136, 0)');
      g.fillStyle = v;
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fill();
    }
  }
  // Hele kikkerten: synsfeltet, Jupiter, nattens stjerner (tonet over fra den forrige), skyerne, datoen og Ori./Occ.
  function kikkert(cx, cy, rc, a = 1) {
    const k = rc / SYNSFELT;
    synsfelt(cx, cy, rc, a);
    g.save();
    g.beginPath();
    g.arc(cx, cy, rc, 0, 2 * Math.PI);
    g.clip();
    const c = rolig ? 1 : glat(s.skiftFra, s.skiftFra + SKIFT_TID, ur);
    if (s.spøgelse != null) spøgelse(cx, cy, k, NÆTTER[s.spøgelse], a);
    jupiterSkive(cx, cy, jupiterR(k, rc), a);
    if (c < 1) stjerner(cx, cy, k, NÆTTER[s.fraNat], a * (1 - c));
    const skarp = s.trin === 'kikkert' && s.skarpFra != null && !rolig ? (i) => glat(s.skarpFra + i * SKARP_TID, s.skarpFra + i * SKARP_TID + 0.5, ur) : null;
    stjerner(cx, cy, k, NÆTTER[s.nat], a * c, skarp);
    skyer(cx, cy, rc, s.visSky * a);
    const nat = NÆTTER[s.nat];
    const ts = klem(13 * pk(), 11, 16);
    tekst(`${nat.dag}. januar 1610`, cx, cy + rc * 0.8, { str: ts, farve: rgb(LYS, 0.7 * a), kursiv: true });
    if (nat.fire) tekst('For første gang fire', cx, cy + rc * 0.42, { str: ts + 1, farve: `rgba(243, 223, 166, ${a * c})`, kursiv: true });
    if (nat.skyer && s.visSky > 0.5) tekst('Skyer', cx, cy - rc * 0.45, { str: ts + 2, farve: rgb(LYS, 0.8 * a), kursiv: true });
    // Ori. = øst og Occ. = vest ved kanten (drejebogen afsnit 3)
    const ra = s.trin === 'kikkert' && s.skarpFra != null && !rolig ? glat(s.skarpFra + 1.1, s.skarpFra + 1.6, ur) : 1;
    tekst('Ori. = øst', cx - rc * 0.92, cy - rc * 0.3, { str: ts, farve: `rgba(243, 223, 166, ${0.85 * a * ra})`, align: 'left', kursiv: true });
    tekst('Occ. = vest', cx + rc * 0.92, cy - rc * 0.3, { str: ts, farve: `rgba(243, 223, 166, ${0.85 * a * ra})`, align: 'right', kursiv: true });
    g.restore();
    messing(cx, cy, rc, a);
  }

  // ---------- Rækkerne på papiret ----------
  // En nat som i hans bog: datoen, "Ori.", Jupiter som en ring, stjernetegnene og "Occ.". p er pennens fremgang (0-1)
  function række(i, r, p = 1, a = 1) {
    if (p <= 0 || a <= 0) return;
    const nat = NÆTTER[i];
    const { ow, jx, k } = indre(r);
    const str = rækkeStr(r);
    g.save();
    g.beginPath();
    g.rect(r.x0 - 2, r.y - r.h, (r.w + 4) * p, 2 * r.h);
    g.clip();
    g.globalAlpha = a;
    tekst(datoKort(nat), r.x0, r.y, { str, align: 'left', kursiv: true });
    if (nat.skyer) {
      tekst('Skyer', jx, r.y, { str, kursiv: true, farve: '#6b5a48' });
    } else {
      tekst('Ori.', jx - BREDDE * k - ow * 0.5, r.y, { str, kursiv: true });
      tekst('Occ.', jx + BREDDE * k + ow * 0.5, r.y, { str, kursiv: true });
      // Ringen og stjernetegnene efter rækkens højde, men ikke større end afstandene (smalt papir på en telefon)
      const rj = klem(Math.min(r.h * 0.15, k * 0.75), 3, 6.5);
      jupiterRing(jx, r.y, rj, a);
      for (const pr of nat.prikker) stjernetegn(jx - pr.øst * k, r.y, klem(Math.min(r.h, k * 3.4) * (pr.stor ? 0.18 : pr.lille ? 0.09 : 0.13), 2, 7), BLÆK, a);
    }
    g.restore();
    g.globalAlpha = 1;
  }
  const pen = (fra) => (rolig || fra == null ? 1 : glat(fra, fra + BLÆK_TID, ur));
  function rækker(pl, a = 1) {
    const n = s.rækker.length;
    s.rækker.forEach((rk, j) => række(rk.i, rækkeSted(j, n, pl), pen(rk.fra), a));
  }
  function nyRække(i) {
    if (s.rækker.some((r) => r.i === i)) return;
    s.rækker.push({ i, fra: ur });
    s.rækker.sort((a, b) => a.i - b.i);
    tegnIgen();
  }
  const harRække = (dag) => s.rækker.some((r) => NÆTTER[r.i].dag === dag);
  const rækkeFærdig = (dag) => { const r = s.rækker.find((x) => NÆTTER[x.i].dag === dag); return Boolean(r) && pen(r.fra) >= 1; };

  // ---------- Strimlen og ringene fra oven (trin 4) ----------
  // Et punkt (x, h, z) i bueminutter og timer til skærmen. Strimlen vipper om den vandrette akse (vip 0-1): Tiden bliver til
  // dybde, og afstanden bag Jupiter (z) til højden, så den fjerne side står øverst og Jorden nederst (set fra nord, så
  // månerne går mod uret). Lidt perspektiv, så det ses som en drejning
  function projektion() {
    const m = strimmelMål();
    const ri = indre(strimmelRække(m));
    const v = glat(0, 1, s.visVip), φ = v * Math.PI / 2;
    const k = projektionK();
    const jx = lerp(ri.jx, W / 2, v);
    const cyS = m.top + m.hs / 2, cyR = (H + 20 * pk()) / 2;
    const cy = lerp(cyS, cyR, v);
    // Perspektivet er størst midt i drejningen og væk i begge ender, så ringene fra oven er rigtige cirkler
    const P = 3.2 * Math.max(W, H), cos = Math.cos(φ), sin = Math.sin(φ), per = Math.sin(2 * φ);
    return (x, h, z) => {
      const Y = tidY(m, h) - cyS, d = z * k;
      const y2 = Y * cos - d * sin, d2 = (Y * sin + d * cos) * per;
      const f = P / (P + d2);
      return [jx - x * k * f, cy + y2 * f];
    };
  }
  function projektionK() {
    const m = strimmelMål(), ri = indre(strimmelRække(m));
    return lerp(ri.k, Math.min(W - 24, H - 60 * pk()) / (2 * BREDDE), glat(0, 1, s.visVip));
  }
  function strimmel() {
    const m = strimmelMål();
    const e = rolig ? (s.strimmel ? 1 : 0) : s.visStrimmel;
    const v = s.visVip;
    const pl = plads();
    const n = s.rækker.length;
    const ra = 1 - glat(0, 0.5, v);
    // Rækkerne glider fra papiret ned i strimlen (e), og toner ud, når den vipper
    const tegnRækker = () => s.rækker.forEach((rk, j) => {
      const fra = rækkeSted(j, n, pl), h = nattensTimer(NÆTTER[rk.i]);
      const r = { x0: lerp(fra.x0, m.x0, e), y: lerp(fra.y, tidY(m, h), e), w: lerp(fra.w, m.w, e), h: lerp(fra.h, strimmelRække(m).h, e) };
      række(rk.i, r, pen(rk.fra), ra);
    });
    if (e < 1) { tegnRækker(); return; }
    const pr = projektion();
    const kr = projektionK();
    const hNu = T0 + T_ALT * s.visTid;
    const [mx, my] = pr(0, T0 + T_ALT, 0);
    // Jupiters lodrette linje i strimlen
    if (ra > 0) {
      const [jx0, jy0] = pr(0, T0, 0);
      g.strokeStyle = `rgba(42, 28, 18, ${0.25 * ra})`;
      g.setLineDash([3, 4]);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(jx0, jy0);
      g.lineTo(mx, my);
      g.stroke();
      g.setLineDash([]);
    }
    // Sporene: fra 7. januar kl. 17 til nu (hver time). Når strimlen har vippet, også hele banen svagt (Callisto når kun en
    // halv omgang på de otte dage)
    g.lineJoin = 'round';
    for (const navn of NAVNE) {
      g.strokeStyle = FARVER[navn];
      g.lineWidth = lerp(2.2, 2.8, v) * pk();
      g.beginPath();
      const timer = Math.floor(hNu - T0);
      for (let i = 0; i <= timer + 1; i++) {
        const h = Math.min(T0 + i, hNu), p = måneSted(navn, h), [x, y] = pr(p.x, h, p.z);
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      if (v > 0.6) {
        const o = OMLØB[navn];
        g.globalAlpha = glat(0.6, 1, v) * 0.35;
        g.beginPath();
        g.arc(mx, my, o.r * kr, 0, 2 * Math.PI);
        g.stroke();
        // En lille pil på banen viser vejen rundt (mod uret set fra nord, tjekket med tallene i testen)
        g.globalAlpha = glat(0.8, 1, v) * 0.8;
        const θ = 0.6 + NAVNE.indexOf(navn) * 1.3;
        const [ax, ay] = pr(o.r * Math.cos(θ), T0 + T_ALT, o.r * Math.sin(θ));
        const [bx, by] = pr(o.r * Math.cos(θ + o.retning * 0.08), T0 + T_ALT, o.r * Math.sin(θ + o.retning * 0.08));
        const vv = Math.atan2(by - ay, bx - ax), l = 7 * pk();
        g.fillStyle = FARVER[navn];
        g.beginPath();
        g.moveTo(bx + Math.cos(vv) * l * 0.6, by + Math.sin(vv) * l * 0.6);
        g.lineTo(bx + Math.cos(vv + 2.5) * l, by + Math.sin(vv + 2.5) * l);
        g.lineTo(bx + Math.cos(vv - 2.5) * l, by + Math.sin(vv - 2.5) * l);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    if (v > 0.05) jupiterSkive(mx, my, Math.max(7 * pk(), JUPITER_RADIUS * kr), glat(0.05, 0.6, v));
    tegnRækker();
    // Galileis prikker får en guldring, når tiden er gået forbi dem (de ligger på sporene)
    if (ra > 0) {
      g.strokeStyle = `rgba(201, 162, 74, ${0.9 * ra})`;
      g.lineWidth = 1.6;
      for (const rk of s.rækker) {
        const nat = NÆTTER[rk.i];
        if (nat.skyer || nattensTimer(nat) > hNu + 0.01) continue;
        // (på strimlens sted, ikke drejet: prikkerne er papirets og toner ud, mens strimlen vipper)
        const ri = indre(strimmelRække(m));
        for (const p of nat.prikker) {
          const x = ri.jx - p.øst * ri.k, y = tidY(m, nattensTimer(nat));
          g.beginPath();
          g.arc(x, y, 6.5 * pk(), 0, 2 * Math.PI);
          g.stroke();
        }
      }
    }
    // Månerne nu: farvede prikker ved tidslinjen, og i ringene fra oven bliver de ved med at gå rundt
    for (const navn of NAVNE) {
      const p = v >= 1 ? månePlads(navn, T0 + T_ALT + s.omløb) : måneSted(navn, hNu);
      const [x, y] = pr(p.x, v >= 1 ? T0 + T_ALT : hNu, p.z);
      const r = lerp(3.6, 5, v) * pk();
      // En svag glorie, så månerne ses som dem, der bevæger sig
      const glo = g.createRadialGradient(x, y, r, x, y, r * 3);
      glo.addColorStop(0, `${FARVER[navn]}55`);
      glo.addColorStop(1, `${FARVER[navn]}00`);
      g.fillStyle = glo;
      g.beginPath();
      g.arc(x, y, r * 3, 0, 2 * Math.PI);
      g.fill();
      g.fillStyle = FARVER[navn];
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fill();
      g.strokeStyle = 'rgba(241, 227, 194, 0.9)';
      g.lineWidth = 1;
      g.stroke();
    }
    // Tidslinjen og ringen på skinnen med pilen nederst (D9: en ring at tage fat i og en pil, der viser hvorhen)
    if (v < 0.02 && !s.nået) {
      const yNu = tidY(m, hNu);
      g.strokeStyle = 'rgba(42, 28, 18, 0.35)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(m.x0, yNu);
      g.lineTo(m.skinneX, yNu);
      g.stroke();
      g.strokeStyle = 'rgba(42, 28, 18, 0.4)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(m.skinneX, m.top);
      g.lineTo(m.skinneX, m.top + m.hs);
      g.stroke();
      g.fillStyle = 'rgba(42, 28, 18, 0.55)';
      g.beginPath();
      g.moveTo(m.skinneX - 6, m.top + m.hs - 8);
      g.lineTo(m.skinneX + 6, m.top + m.hs - 8);
      g.lineTo(m.skinneX, m.top + m.hs + 2);
      g.fill();
      const puls = s.tid === 0 && !rolig ? 0.5 + 0.5 * Math.sin(ur * 4) : 0;
      g.fillStyle = 'rgba(241, 227, 194, 0.95)';
      g.strokeStyle = GULD;
      g.lineWidth = 3 + puls * 1.5;
      g.beginPath();
      g.arc(m.skinneX, yNu, 13 * pk(), 0, 2 * Math.PI);
      g.fill();
      g.stroke();
    }
    // Mærkerne (B14)
    const ts = klem(12 * pk(), 11, 14);
    if (ra > 0) {
      g.globalAlpha = ra;
      const lang = 'Prikkerne: Galileis tegninger. Sporene: regnet ud i dag.';
      g.font = `italic ${Math.round(ts)}px ${skrift}`;
      if (g.measureText(lang).width < W - 16) tekst(lang, 8, 12 * pk(), { str: ts, align: 'left', kursiv: true });
      else {
        tekst('Prikkerne: Galileis tegninger.', 8, 9 * pk(), { str: ts, align: 'left', kursiv: true });
        tekst('Sporene: regnet ud i dag.', 8, 9 * pk() + ts * 1.25, { str: ts, align: 'left', kursiv: true });
      }
      g.globalAlpha = 1;
    }
    if (v > 0.5) {
      const a = glat(0.5, 1, v);
      tekst('Set fra oven', 10, 12 * pk(), { str: ts + 1, align: 'left', kursiv: true, farve: `rgba(42, 28, 18, ${a})` });
      tekst('Sporene: regnet ud i dag', 10, 12 * pk() + ts * 1.4, { str: ts, align: 'left', kursiv: true, farve: `rgba(42, 28, 18, ${0.8 * a})` });
      tekst('↓ mod Jorden', W / 2, H - 9, { str: ts, base: 'bottom', kursiv: true, farve: `rgba(42, 28, 18, ${a})` });
    }
  }

  // ---------- Billedet ----------
  function glid(dt) {
    let bevæger = false;
    const k = rolig ? 1 : 1 - Math.exp(-dt * 6);
    // Ringen glider selv det sidste stykke (B5)
    if (s.glider) {
      const j = jupiterSted();
      const mx = j.x / W, my = j.y / H;
      s.ring.x += (mx - s.ring.x) * (rolig ? 1 : 1 - Math.exp(-dt * 9));
      s.ring.y += (my - s.ring.y) * (rolig ? 1 : 1 - Math.exp(-dt * 9));
      if (Math.hypot((s.ring.x - mx) * W, (s.ring.y - my) * H) < 1) { s.ring.x = mx; s.ring.y = my; s.glider = false; startZoom(); }
      bevæger = true;
    }
    if (s.zoomFra != null && s.zoom < 1) {
      s.zoom = rolig ? 1 : Math.min(1, (ur - s.zoomFra) / ZOOM_TID);
      if (s.zoom >= 1) s.skarpFra = ur;
      bevæger = true;
    }
    if (s.skarpFra != null && ur - s.skarpFra < 2) bevæger = true;
    if (ur - s.skiftFra < SKIFT_TID + 0.05) bevæger = true;
    if (s.rækker.some((r) => pen(r.fra) < 1)) bevæger = true;
    // Skyerne
    s.visSky += (s.sky - s.visSky) * (rolig ? 1 : 1 - Math.exp(-dt * 2.2));
    if (Math.abs(s.sky - s.visSky) < 0.01) s.visSky = s.sky;
    if (s.visSky > 0.01) bevæger = true;
    // Strimlen
    if (s.visStrimmel !== s.strimmel) {
      s.visStrimmel = rolig ? s.strimmel : klem(s.visStrimmel + Math.sign(s.strimmel - s.visStrimmel) * dt / STRIMMEL_TID, 0, 1);
      bevæger = true;
    }
    if (s.spiller && s.tid < 1) {
      s.tid = rolig ? 1 : Math.min(1, s.tid + dt * SPIL_FART);
      s.visTid = s.tid;
      bevæger = true;
    }
    s.visTid += (s.tid - s.visTid) * k;
    if (Math.abs(s.tid - s.visTid) < 0.001) s.visTid = s.tid;
    else bevæger = true;
    if (s.tid >= 0.999 && s.visTid >= 0.999 && !s.nået && s.visStrimmel >= 1) {
      s.nået = true;
      vent(600, () => { s.vip = 1; tegnIgen(); opdaterLabKnapper(); });
    }
    if (s.visVip !== s.vip) {
      s.visVip = rolig ? s.vip : klem(s.visVip + Math.sign(s.vip - s.visVip) * dt / VIP_TID, 0, 1);
      bevæger = true; // (blødt i begge ender: projektion() bruger glat)
    }
    if (s.visVip >= 1 && s.trin === 'fire') {
      s.omløb += dt * OMLØB_FART;
      if (!rolig) bevæger = true;
    }
    if (s.trin === 'fire' && s.visStrimmel >= 1 && s.tid === 0 && !s.nået && !rolig) bevæger = true; // ringen pulserer
    return bevæger;
  }

  function billede(nu) {
    ramme1 = 0;
    if (!aktiv) return;
    const dt = sidst ? Math.min(0.1, (nu - sidst) / 1000) : 0;
    sidst = nu;
    ur += dt;
    const mere = glid(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (s.trin === 'kikkert' && s.zoom < 1) tegnHimmel();
    else if (s.trin === 'fire' && s.strimmel) tegnStrimmel();
    else tegnKikkert();
    if (mere) ramme1 = requestAnimationFrame(billede);
    else sidst = 0;
  }

  // Trin 1: aftenhimlen, ringen og billedet, der farer ind
  function tegnHimmel() {
    const j = jupiterSted();
    const z = glat(0, 1, s.zoom);
    const pl = plads();
    const rr = ringR();
    const rx = s.ring.x * W, ry = s.ring.y * H;
    // Himlen forstørres om Jupiter og glider hen til synsfeltets midte
    g.save();
    if (z > 0) {
      const S = 1 + z * 7;
      g.translate(lerp(j.x, pl.cx, z), lerp(j.y, pl.cy, z));
      g.scale(S, S);
      g.translate(-j.x, -j.y);
    }
    himmel(1 - z);
    g.restore();
    if (z <= 0) {
      // Jupiter med navnet (B9) og vinket om vejen derhen, til ringen er trukket
      jupiterSkive(j.x, j.y, 2.6 * pk());
      tekst('Jupiter', j.x, j.y + 14 * pk(), { str: klem(14 * pk(), 12, 17), farve: rgb(LYS, 0.85), base: 'top', kursiv: true });
      if (!s.trukket && !s.glider) {
        g.strokeStyle = `rgba(243, 223, 166, ${rolig ? 0.4 : 0.25 + 0.2 * Math.sin(ur * 3)})`;
        g.setLineDash([3, 6]);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(rx + (j.x - rx) * rr / Math.hypot(j.x - rx, j.y - ry), ry + (j.y - ry) * rr / Math.hypot(j.x - rx, j.y - ry));
        g.lineTo(j.x, j.y);
        g.stroke();
        g.setLineDash([]);
        g.strokeStyle = 'rgba(243, 223, 166, 0.5)';
        g.beginPath();
        g.arc(j.x, j.y, rr * 0.55, 0, 2 * Math.PI);
        g.stroke();
      }
      g.strokeStyle = rgb(LYS, 0.95);
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(rx, ry, rr, 0, 2 * Math.PI);
      g.stroke();
      g.strokeStyle = rgb(LYS, 0.35);
      g.lineWidth = 6;
      g.beginPath();
      g.arc(rx, ry, rr + 4, 0, 2 * Math.PI);
      g.stroke();
      lærred.setAttribute('aria-label', 'Aftenhimlen over Padovas tage. Lavt i øst står Jupiter som en lysende prik. Kikkertens ring kan trækkes hen over den.');
      if (!s.trukket && !s.glider && !rolig) tegnIgenSnart();
      return;
    }
    // Ringen bliver til synsfeltet
    const cx = lerp(rx, pl.cx, z), cy = lerp(ry, pl.cy, z), rc = lerp(rr, pl.rc, z);
    g.save();
    g.beginPath();
    g.arc(cx, cy, rc, 0, 2 * Math.PI);
    g.clip();
    synsfelt(cx, cy, rc, z);
    jupiterSkive(cx, cy, lerp(2.6 * pk(), jupiterR(pl.rc / SYNSFELT, pl.rc), z));
    g.restore();
    messing(cx, cy, rc, z);
  }
  // Vinket på himlen pulserer: et billede ca. 12 gange i sekundet er nok
  let snart = 0;
  function tegnIgenSnart() {
    if (snart) return;
    snart = setTimeout(() => { snart = 0; tegnIgen(); }, 80);
  }

  function tegnKikkert() {
    const pl = plads();
    kikkert(pl.cx, pl.cy, pl.rc);
    rækker(pl);
    const nat = NÆTTER[s.nat];
    lærred.setAttribute('aria-label', nat.skyer
      ? `Kikkerten den ${nat.dag}. januar 1610: Himlen er dækket af skyer.`
      : `Kikkerten den ${nat.dag}. januar 1610: Jupiter i midten og ${nat.prikker.length} små stjerner på en linje, ${nat.prikker.filter((p) => p.øst > 0).length} mod øst (venstre). Under står nætterne tegnet som i Galileis bog.`);
  }

  function tegnStrimmel() {
    const e = rolig ? 1 : s.visStrimmel;
    if (e < 1) {
      const pl = plads();
      kikkert(pl.cx, pl.cy, pl.rc * (1 - 0.3 * e), 1 - e);
    }
    strimmel();
    lærred.setAttribute('aria-label', s.visVip >= 1
      ? 'Set fra oven: fire ringe om Jupiter, og de fire måner går rundt på dem. Jorden er nedad.'
      : 'Galileis nætter under hinanden fra 7. til 15. januar 1610. Fire farvede spor svinger frem og tilbage om Jupiter og går gennem hans prikker.');
  }

  // ---------- Det, man gør ----------
  // Trin 1: ringen
  function startZoom() {
    if (s.zoomFra != null) return;
    s.zoomFra = ur;
    s.trukket = true;
    tegnIgen();
  }
  function tilJupiter() {
    if (s.trin !== 'kikkert' || s.zoomFra != null) return;
    s.glider = true;
    s.trukket = true;
    tegnIgen();
  }
  const stjernerKlar = () => s.skarpFra != null && (rolig || ur - s.skarpFra > (NÆTTER[0].prikker.length - 1) * SKARP_TID + 0.5);
  // Den første række tegnes, når stjernerne er skarpe, og man har gættet (eller i laboratoriet)
  function vagtKikkert() {
    clearInterval(vagt);
    vagt = setInterval(() => {
      if (!aktiv || s.trin !== 'kikkert') return;
      if (stjernerKlar() && (s.lab || !fl || forløbFase() !== 'gæt')) {
        clearInterval(vagt);
        vagt = null;
        nyRække(0);
      }
    }, 150);
  }

  // Trin 2: skift nat (toner over)
  function visNat(i, { spøg = null } = {}) {
    if (i === s.nat) return;
    s.fraNat = s.nat;
    s.nat = i;
    s.skiftFra = ur;
    if (spøg !== null) s.spøgelse = spøg;
    tegnIgen();
  }
  function dato(dag) {
    if (s.trin !== 'flytter') return;
    rørt();
    const i = nr(dag);
    if (i === s.nat) return;
    visNat(i, { spøg: s.nat });
    s.skift++;
    if (!s.lab && s.skift >= 2) vent(SKIFT_TID * 1000, () => nyRække(1));
  }

  // Trin 3: nætterne den 9., 10. og 11.
  const SKY_TRIN = [
    () => { s.sky = 1; vent(1300, () => { visNat(nr(9)); nyRække(nr(9)); }); },
    () => { s.sky = 0; visNat(nr(10)); nyRække(nr(9)); nyRække(nr(10)); },
    () => { s.sky = 0; visNat(nr(11)); nyRække(nr(9)); nyRække(nr(10)); nyRække(nr(11)); },
  ];
  function skyTrin(j) {
    rydTimere();
    s.skyTrin = j + 1;
    SKY_TRIN[j]();
    if (j === 0) vent(3000, () => skyTrin(1));
    tegnIgen();
  }
  function næsteNat() {
    if (s.lab === 'skyer') return nætterLab(1);
    if (s.trin !== 'skyer') return;
    rørt();
    if (s.skyTrin < 3) skyTrin(s.skyTrin < 2 ? Math.max(1, s.skyTrin) : 2);
  }
  // Laboratoriet "Nat for nat": alle ni nætter frem og tilbage
  function nætterLab(skridt) {
    const i = klem(s.nat + skridt, 0, NÆTTER.length - 1);
    s.sky = NÆTTER[i].skyer ? 1 : 0;
    visNat(i);
    for (let j = 0; j <= i; j++) nyRække(j);
    s.rækker = s.rækker.filter((r) => r.i <= i);
    tegnIgen();
  }

  // Trin 4: nætterne 12.-15., strimlen, tiden og vippet
  function fireAuto() {
    vent(700, () => { visNat(nr(12)); nyRække(nr(12)); });
    vent(2500, () => { visNat(nr(13)); nyRække(nr(13)); });
    vent(4900, () => nyRække(nr(14)));
    vent(5600, () => { visNat(nr(15)); nyRække(nr(15)); });
    vent(7400, tilStrimmel);
  }
  function tilStrimmel() {
    rydTimere();
    for (let i = 0; i < NÆTTER.length; i++) nyRække(i);
    s.rækker.forEach((r) => { if (r.i >= nr(12)) r.fra = Math.min(r.fra, ur - (rolig ? 0 : BLÆK_TID * 0.6)); });
    s.nat = s.fraNat = nr(15);
    s.strimmel = 1;
    tegnIgen();
  }
  const strimmelKlar = () => s.strimmel === 1 && (rolig || s.visStrimmel >= 1);
  function sætTid(t) {
    if (!strimmelKlar() || s.nået) return;
    s.spiller = false;
    s.tid = klem(t, 0, 1);
    rørt();
    tegnIgen();
  }
  function spil() {
    if (s.trin !== 'fire') return;
    rørt();
    if (!s.strimmel) tilStrimmel();
    // I laboratoriet starter "Lad tiden gå" forfra
    if (s.nået && s.lab) Object.assign(s, { nået: false, vip: 0, visVip: 0, tid: 0, visTid: 0, omløb: 0 });
    if (s.nået) return;
    s.spiller = true;
    opdaterLabKnapper();
    tegnIgen();
  }
  function vip(til = 1) {
    if (s.trin !== 'fire') return;
    if (til && !s.strimmel) tilStrimmel();
    if (til && s.tid < 1) { s.tid = 1; s.visTid = Math.max(s.visTid, 0.999); }
    s.nået = true;
    s.vip = til ? 1 : 0;
    tegnIgen();
    opdaterLabKnapper();
  }

  // ---------- Fingeren ----------
  const lokal = (h) => { const r = lærred.getBoundingClientRect(); return [h.clientX - r.left, h.clientY - r.top]; };
  const ned = (h) => {
    if (!h.isPrimary) return;
    const [x, y] = lokal(h);
    let hvad = 'tryk';
    if (s.trin === 'kikkert' && s.zoomFra == null && !s.glider && Math.hypot(x - s.ring.x * W, y - s.ring.y * H) < ringR() * 1.7) hvad = 'ring';
    else if (s.trin === 'fire' && strimmelKlar() && !s.nået) { hvad = 'tid'; sætTid((y - strimmelMål().top) / strimmelMål().hs); }
    træk = { id: h.pointerId, hvad, sx: x, sy: y, dx: x - s.ring.x * W, dy: y - s.ring.y * H, flyttet: false };
    lærred.setPointerCapture?.(h.pointerId);
  };
  const flyt = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    const [x, y] = lokal(h);
    if (Math.hypot(x - træk.sx, y - træk.sy) > 6) træk.flyttet = true;
    if (træk.hvad === 'ring' && s.zoomFra == null && !s.glider) {
      s.trukket = true;
      s.ring.x = klem((x - træk.dx) / W, 0.04, 0.96);
      s.ring.y = klem((y - træk.dy) / H, 0.06, 0.94);
      const j = jupiterSted();
      if (Math.hypot(s.ring.x * W - j.x, s.ring.y * H - j.y) < ringR() * 0.6) { træk = null; tilJupiter(); }
      tegnIgen();
    } else if (træk.hvad === 'tid') sætTid((y - strimmelMål().top) / strimmelMål().hs);
  };
  const op = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    const t = træk;
    træk = null;
    if (s.trin === 'kikkert' && s.zoomFra == null && !s.glider) {
      const j = jupiterSted();
      const nær = Math.hypot(s.ring.x * W - j.x, s.ring.y * H - j.y);
      // Tæt på tæller (B5), og et tryk på Jupiter sender ringen derhen
      if ((t.hvad === 'ring' && nær < ringR() * 1.8) || (!t.flyttet && Math.hypot(t.sx - j.x, t.sy - j.y) < 34)) tilJupiter();
      else if (t.hvad === 'ring' && t.flyttet) vink(fl?.vink.ring);
    } else if (!t.flyttet) {
      if (s.trin === 'flytter') dato(NÆTTER[s.nat].dag === 7 ? 8 : 7);
      else if (s.trin === 'skyer') næsteNat();
      else if (s.trin === 'fire' && !s.strimmel) { rørt(); tilStrimmel(); }
    }
    tegnIgen();
  };
  lærred.addEventListener('pointerdown', ned);
  lærred.addEventListener('pointermove', flyt);
  lærred.addEventListener('pointerup', op);
  const afbryd = () => { træk = null; };
  lærred.addEventListener('pointercancel', afbryd);

  // ---------- Trinene ----------
  function sætTrin(trin) {
    rydTimere();
    s.trin = trin;
    s.lab = null;
    felt.dataset.gsTrin = trin;
    under.replaceChildren();
    Object.assign(s, {
      glider: false, trukket: false, zoom: 0, zoomFra: null, skarpFra: null, spøgelse: null, skift: 0, skiftFra: -9,
      sky: 0, visSky: 0, skyTrin: 0, strimmel: 0, visStrimmel: 0, tid: 0, visTid: 0, spiller: false, nået: false, vip: 0, visVip: 0, omløb: 0,
    });
    s.ring = { x: 0.25, y: 0.38 };
    tegnIgen();
  }
  // Rækkerne, der allerede er tegnet, når et trin starter (også når man går tilbage)
  const færdigeRækker = (dage) => { s.rækker = dage.map((d) => ({ i: nr(d), fra: null })); };
  const start = {
    kikkert(lab = false) {
      sætTrin('kikkert');
      s.nat = s.fraNat = 0;
      færdigeRækker([]);
      if (!lab) vagtKikkert();
    },
    flytter() {
      sætTrin('flytter');
      s.zoom = 1;
      s.nat = s.fraNat = nr(8);
      s.spøgelse = nr(7);
      færdigeRækker([7]);
    },
    skyer(lab = false) {
      sætTrin('skyer');
      s.zoom = 1;
      s.nat = s.fraNat = nr(8);
      færdigeRækker([7, 8]);
      if (!lab) vent(600, () => skyTrin(0));
    },
    fire(lab = false) {
      sætTrin('fire');
      s.zoom = 1;
      s.nat = s.fraNat = nr(11);
      færdigeRækker([7, 8, 9, 10, 11]);
      if (lab) { færdigeRækker(NÆTTER.map((n) => n.dag)); s.nat = s.fraNat = nr(15); s.strimmel = 1; s.visStrimmel = 1; }
      else fireAuto();
    },
  };

  function sætKapitel(t) {
    if (kapitel) kapitel.textContent = t ?? titel;
  }

  function forløbDel(data) {
    fl = data;
    const trin = {
      kikkert: {
        start: () => start.kikkert(),
        færdig: () => rækkeFærdig(7),
        visMig: () => { tilJupiter(); if (s.zoomFra != null && stjernerKlar()) nyRække(0); },
      },
      flytter: {
        start: () => start.flytter(),
        get knapper() {
          return [
            { id: '7', tekst: '7. jan.', gør: () => dato(7), valgt: () => NÆTTER[s.nat].dag === 7 },
            { id: '8', tekst: '8. jan.', gør: () => dato(8), valgt: () => NÆTTER[s.nat].dag === 8 },
          ];
        },
        færdig: () => rækkeFærdig(8),
        visMig() {
          dato(7);
          vent(1100, () => dato(8));
        },
      },
      skyer: {
        start: () => start.skyer(),
        knapper: [{ id: 'nat', tekst: 'Næste nat', gør: () => næsteNat(), aktiv: () => !harRække(11) }],
        færdig: () => rækkeFærdig(11),
        visMig: () => skyTrin(2),
      },
      fire: {
        start: () => start.fire(),
        knapper: [{ id: 'læg', tekst: 'Læg nætterne under hinanden', gør: () => spil(), aktiv: () => !s.nået }],
        færdig: () => s.visVip >= 1,
        visMig: () => spil(),
      },
    };
    for (const t of data.trin) {
      const d = trin[t.id];
      if (!d) continue;
      const st = d.start;
      d.start = () => { sætKapitel(t.kapitel); st(); };
    }
    return { trin };
  }

  // Laboratoriet: de fire kapitler som valg (stilguiden B7). Et tryk på det valgte starter det forfra.
  let labKnapper = null;
  function opdaterLabKnapper() {
    if (!labKnapper || s.lab !== 'fire') return;
    const [, side] = labKnapper.children;
    if (side) side.textContent = s.vip ? 'Fra siden' : 'Fra oven';
  }
  function fri(kap = 'fire') {
    sætKapitel(titel);
    if (kap === 'kikkert') start.kikkert(true);
    else if (kap === 'flytter') start.flytter();
    else if (kap === 'skyer') { start.skyer(true); s.nat = s.fraNat = 0; færdigeRækker([7]); }
    else { kap = 'fire'; start.fire(true); }
    s.lab = kap;
    if (kap === 'kikkert') vagtKikkert();
    const kapitler = tekster.kapitler ?? [];
    const valg = document.createElement('div');
    valg.className = 'hs-kapitler';
    valg.setAttribute('role', 'group');
    valg.setAttribute('aria-label', 'Prøv et kapitel');
    for (const k of kapitler) {
      const b = document.createElement('button');
      b.className = 'hs-kapitel';
      b.textContent = k.tekst;
      b.setAttribute('aria-pressed', String(k.id === kap));
      b.addEventListener('click', () => fri(k.id));
      valg.append(b);
    }
    const p = document.createElement('p');
    p.className = 'hs-linje';
    p.textContent = kapitler.find((k) => k.id === kap)?.linje ?? '';
    const igen = document.createElement('button');
    igen.className = 'knap hs-igen';
    igen.textContent = `${tekster.igen ?? 'Fortæl det igen'} ›`;
    igen.addEventListener('click', () => påIgen?.());
    // I laboratoriet står kapitlets knapper her (i turen står de i forløbets linje)
    const knapper = kap === 'flytter' ? [['7. jan.', () => dato(7)], ['8. jan.', () => dato(8)]]
      : kap === 'skyer' ? [['‹ Natten før', () => nætterLab(-1)], ['Næste nat ›', () => nætterLab(1)]]
        : kap === 'fire' ? [['Lad tiden gå', () => spil()], ['Fra oven', () => vip(s.vip ? 0 : 1)]] : [];
    labKnapper = null;
    if (knapper.length) {
      const r = document.createElement('div');
      r.className = 'ts-knapper';
      for (const [t, f] of knapper) {
        const b = document.createElement('button');
        b.className = 'hs-kapitel';
        b.textContent = t;
        b.addEventListener('click', f);
        r.append(b);
      }
      under.prepend(r);
      labKnapper = r;
    }
    under.prepend(valg);
    under.append(p, igen);
    tegnIgen();
  }

  return {
    forløbDel,
    fri,
    fjern() {
      aktiv = false;
      rydTimere();
      clearTimeout(snart);
      cancelAnimationFrame(ramme1);
      ramme1 = 0;
      ro.disconnect();
      lærred.removeEventListener('pointerdown', ned);
      lærred.removeEventListener('pointermove', flyt);
      lærred.removeEventListener('pointerup', op);
      lærred.removeEventListener('pointercancel', afbryd);
      felt.replaceChildren();
      delete felt.dataset.gsTrin;
    },
    test: {
      tilstand: () => {
        const j = jupiterSted();
        const nat = NÆTTER[s.nat];
        return {
          trin: s.trin, lab: s.lab,
          ring: { x: s.ring.x * W, y: s.ring.y * H }, jupiter: j, zoom: s.zoom, stjerner: stjernerKlar(),
          nat: nat.dag, prikker: nat.skyer ? 0 : nat.prikker.length, øst: nat.skyer ? 0 : nat.prikker.filter((p) => p.øst > 0).length,
          rækker: s.rækker.map((r) => NÆTTER[r.i].dag), skift: s.skift, sky: s.sky,
          strimmel: s.visStrimmel, tid: s.visTid, nået: s.nået, vip: s.visVip,
        };
      },
      // Lærredets størrelse og stedet, hvor ringen og Jupiter står (til et rigtigt træk med musen)
      lærred: () => { const r = lærred.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      tilJupiter,
      dato,
      næsteNat,
      // Trin 4: spring nætterne 12.-15. over, så testene ikke venter
      spol: () => { if (s.trin === 'fire' && !s.strimmel) tilStrimmel(); },
      tid: (t) => sætTid(t),
      spil,
      vip,
      lab: (kap) => fri(kap),
    },
  };
}
