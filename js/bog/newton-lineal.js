// "Hvor langt væk er Månen?", del 2 af gåden i Newtons bog (docs/drejebog-newton.md afsnit 6, N4b 23. december 2026). Månen
// trækkes langs en lineal med de fem afstande fra s. 406, og de to faldstreger ændrer sig hver sin vej (baneFald og
// tyngdeFald i js/data/opdagelser/newton.js). Kun ved 60 jordradier er de lige lange, glider sammen og får seglet "=".
//
// lavLineal({ kort, g, rolig, tekster, størrelse, start, klods, tegnIgen, vedSkift, vedFundet, vedRo }) bruges af
// js/bog/newton-gaade.js, som har lærredet. Månen glider fra stregens ende op på linealen, og billedet zoomer ind på
// stregernes ender (z fra 0 til 1). glid(dt) er sand, så længe noget bevæger sig. vedSkift(nøgle) kommer, når Månen ligger
// stille et nyt sted: nummeret på mærket, 'før' (under 60), 'efter' eller 'mødes'.
//
// Det, tegningen snyder med: Kun de nederste ca. 1,3 meter af stregerne er vist (skiltet siger det), for ved 60⅓ er
// forskellen kun 6 cm. Ved 60 er de 4,88 og 4,90 m med Newtons tal, og de tegnes ens, når de er mødt (regnestykket siger det).
// Linealen er i det rigtige forhold fra 56 til 63, men vejen fra Jorden og hertil er klippet ud (de to skrå streger).

import { baneFald, langtTekst, STEDER, tyngdeFald } from '../data/opdagelser/newton.js';
import { lyd } from '../lyd.js';
import { F, streger } from './newton-streger.js';

const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a + (b - a) * t;
const FRA = 56.2, TIL = 62.9; // linealens ender i jordradier
const RIGTIG = STEDER.findIndex((s) => s.r === 60);
const MIDT_M = (baneFald(60) + tyngdeFald(60)) / 2; // 4,89 m: her mødes de
const TOP_M = 4.3, VIST_M = 1.35; // det stykke af stregerne, der kan ses
const IND = 1.5; // sekunder, Månen er om at komme op på linealen
const RO = 2.1; // sekunder efter at stregerne er mødt, til resten kommer frem

export function lavLineal({ kort, g, rolig, tekster: T, størrelse, start, klods, tegnIgen, vedSkift, vedFundet, vedRo }) {
  const { tekst, streg, glød, segl, pk, tegnMåne } = klods;
  let z = rolig ? 1 : 0;
  let r = rolig ? STEDER[0].r : 60, mål = STEDER[0].r; // Månens afstand lige nu, og hvor den er på vej hen
  let hvile = 0, m = rolig ? 0 : 1, mødt = -1; // hvile: sekunder i ro, m: hvor meget stregerne er gledet sammen
  let nøgle = null, fundet = false, ro = false, rørt = false, træk = null;

  kort.insertAdjacentHTML('beforeend', `<div class="ng-lineal">${STEDER.map((s, i) => `<button class="ng-sted" data-sted="${i}" aria-pressed="false"><span>${s.navn} <b>${s.tal}</b></span></button>`).join('')}`
    + `<div class="ng-greb" role="slider" tabindex="0" aria-label="${T.greb}" aria-valuemin="${FRA}" aria-valuemax="${TIL}" aria-valuenow="${STEDER[0].r}" aria-valuetext="${STEDER[0].tal} ${T.enhed}"></div></div>`);
  const lineal = kort.querySelector('.ng-lineal'), greb = lineal.querySelector('.ng-greb'), steder = [...lineal.querySelectorAll('.ng-sted')];

  // ---------- Mål ----------
  // Navnene står skiftevis over og under linealen, for på en telefon er der kun 14 px mellem 60 og 60⅓
  function geo() {
    const { W, H } = størrelse(), k = pk(), B = Math.min(W, 920), v = (W - B) / 2;
    const mr = Math.round(klem(H / 20, 11, 19)), yL = 40 + mr, bund = yL + mr + 42;
    const str = klem(15 * k, 13.5, 19), top = bund + (H < 240 ? 2 : 6), S = Math.max(50, H - 1.5 * str - 4 - top);
    return { W, H, k, v, mr, yL, bund, str, top, S, midt: W / 2, x0: v + 52, x1: v + B - 24, bred: 10 * k, jord: v + 16 };
  }
  const prR = (b) => (b.x1 - b.x0) / (TIL - FRA);
  const xAf = (b, afstand) => b.x0 + (afstand - FRA) * prR(b);
  function placér() {
    const b = geo();
    if (!b.W) return;
    lineal.style.height = `${b.bund}px`;
    // Fra højre mod venstre, så et navn kan rykke lidt til side for det næste i samme række (telefonen på langs)
    const næste = { true: Infinity, false: Infinity };
    for (let i = STEDER.length - 1; i >= 0; i--) {
      const s = STEDER[i], e = steder[i], x = xAf(b, s.r), br = e.offsetWidth, række = Boolean(s.under);
      // skub: navnet står midt for mærket (0), til venstre (-1) eller til højre for det (1), så to naboer ikke rammer hinanden
      const venstre = Math.max(0, Math.min(klem(x - br / 2 + (s.skub ?? 0) * (br / 2 - 12), 0, b.W - br), næste[række] - br - 4));
      næste[række] = venstre;
      e.style.left = `${venstre}px`;
      e.style.top = s.under ? `${b.bund - 42}px` : '-3px';
    }
  }

  // ---------- Tegningen ----------
  function tegn() {
    const { W, H, midt, str, k, top, S, ...b } = geo();
    if (!W) return;
    const e = glat(0, IND, z * IND), frem = glat(0.45, 1, z);
    // Fra hele stregen (del 1) til enderne: meter bliver til px, og stedet, hvor 4,89 m er, glider på plads
    const pr0 = start.L / MIDT_M, pr1 = S / VIST_M, pr = pr0 * (pr1 / pr0) ** e;
    const y5 = bland(start.y0 + start.L, top + (MIDT_M - TOP_M) * pr1, e), y = (meter) => y5 + (meter - MIDT_M) * pr;
    const kant = bland(-12, top, glat(0, 0.7, z)), d = klem(W * 0.05, 19, 34), bred = bland(5.5 * k, b.bred, e);
    const xv = bland(midt - d, midt - bred / 2, m), xh = bland(midt + d, midt + bred / 2, m);
    const yv = y(bland(baneFald(r), MIDT_M, m)), yh = y(bland(tyngdeFald(r), MIDT_M, m));
    lineal.style.opacity = frem;

    // De to streger og forskellen imellem dem: et bånd i guld, der bliver smallere, jo tættere Månen er på 60
    g.save();
    g.beginPath();
    g.rect(0, kant, W, H - kant);
    g.clip();
    const lys = mødt >= 0 ? 0.9 * (1 - glat(0, 0.8, mødt)) : 0;
    if (mødt >= 0) glød({ y0: top, L: S, midt }, mødt);
    if (m < 1) {
      g.globalAlpha = 1 - m;
      g.fillStyle = 'rgba(240, 171, 34, 0.3)';
      g.fillRect(xv - d, Math.min(yv, yh), xh - xv + 2 * d, Math.abs(yh - yv));
      g.strokeStyle = F.GULD_KANT;
      g.lineWidth = 1.3;
      g.setLineDash([3, 5]);
      g.beginPath();
      for (const yy of [yv, yh]) { g.moveTo(xv - d, yy); g.lineTo(xh + d, yy); }
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 1;
    }
    streg({ y0: y(0), bred }, { x: xv, l: yv - y(0) }, 1 - m, lys);
    streg({ y0: y(0), bred }, { x: xh, l: yh - y(0) }, 1 - m, lys);
    g.restore();
    // Stregerne er klippet over foroven: en bølget kant, som når et stykke papir er revet af
    if (frem > 0) {
      g.globalAlpha = frem;
      const bølge = (yy) => { for (let x = midt - 1.45 * d; x <= midt + 1.45 * d; x += 3) g.lineTo(x, yy + 2.4 * Math.sin((x - midt) * 0.42)); };
      g.beginPath();
      g.moveTo(midt - 1.45 * d, top - 8);
      g.lineTo(midt + 1.45 * d, top - 8);
      g.lineTo(midt + 1.45 * d, top + 5);
      for (let x = midt + 1.45 * d; x >= midt - 1.45 * d; x -= 3) g.lineTo(x, top + 5 + 2.4 * Math.sin((x - midt) * 0.42));
      g.fillStyle = F.PAPIR;
      g.fill();
      g.beginPath();
      bølge(top + 5);
      g.strokeStyle = F.BLÆK;
      g.lineWidth = 1.2;
      g.stroke();
      // Skiltene og tallene står stille ved siden af stregerne, også når de glider sammen
      const ud = d + b.bred / 2 + 12, yTal = top + 0.8 * str + 2.35 * str + 0.3 * str;
      for (const [rækker, tal, x, align] of [[T.skilte.måne, baneFald(r), midt - ud, 'right'], [T.skilte.tyngde, tyngdeFald(r), midt + ud, 'left']]) {
        rækker.forEach((t, i) => tekst(t, x, top + 0.8 * str + i * 1.12 * str, { str: str * 0.93, align }));
        tekst(langtTekst(tal), x, yTal, { str: str * 1.5, align, fed: true });
      }
      if (mødt >= 0) segl({ midt }, Math.min(yTal, top + S * 0.5), mødt);
      tekst(T.skilte.snyd, midt, H - 0.65 * str, { str: str * 0.88, kursiv: true });
      tegnLineal(b, frem);
      g.globalAlpha = 1;
    }
    // Månen: glider fra stregens ende op på linealen
    const x = bland(midt, xAf(b, r), e), yM = bland(y5, b.yL, e) - 26 * Math.sin(Math.PI * e), rm = bland(start.mr, b.mr, e);
    if (mødt >= 0) {
      const l = g.createRadialGradient(x, yM, rm * 0.6, x, yM, rm * 2.3);
      l.addColorStop(0, `rgba(255, 190, 60, ${0.55 + 0.4 * Math.max(0, 1 - mødt)})`);
      l.addColorStop(1, 'rgba(255, 190, 60, 0)');
      g.fillStyle = l;
      g.fillRect(x - 2.4 * rm, yM - 2.4 * rm, 4.8 * rm, 4.8 * rm);
    }
    tegnMåne(x, yM, rm);
    greb.style.transform = `translate(${xAf(b, r)}px, ${b.yL}px)`;
  }
  function tegnLineal(b) {
    g.strokeStyle = F.BLÆK;
    g.lineCap = 'butt';
    const linje = (x1, y1, x2, y2, bredde) => { g.lineWidth = bredde; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const brud = b.x0 - 13;
    linje(b.jord, b.yL, brud - 3, b.yL, 1.6);
    linje(brud + 3, b.yL, b.x1 + 8, b.yL, 1.6);
    for (const s of [-3, 3]) linje(brud + s - 3, b.yL + 7, brud + s + 3, b.yL - 7, 1.4);
    for (let i = Math.ceil(FRA * 2); i <= TIL * 2; i++) linje(xAf(b, i / 2), b.yL, xAf(b, i / 2), b.yL + (i % 2 ? 4 : 7), 1);
    for (const s of STEDER) linje(xAf(b, s.r), b.yL, xAf(b, s.r), b.yL + (s.under ? 1 : -1) * (b.mr + 5), 2);
    g.save(); // Jorden, meget for stor
    g.translate(b.jord, b.yL);
    g.beginPath();
    g.arc(0, 0, 11, 0, 2 * Math.PI);
    g.fillStyle = F.PAPIR;
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = F.BLÆK;
    streger(g, 11, 0.6, 2.4, (x, y) => 0.15 + 0.4 * klem(Math.hypot(x + 0.4, y + 0.4) - 0.3, 0, 1), 0);
    g.restore();
    tekst(T.skilte.jord, b.jord, b.yL + 21, { str: 13 });
  }

  // ---------- Bevægelsen ----------
  function glid(dt) {
    const før = mødt;
    z = Math.min(1, z + dt / IND);
    if (z < 0.3) return true;
    if (r !== mål) {
      r = rolig ? mål : r + (mål - r) * (1 - Math.exp(-(træk ? 20 : 6) * dt));
      if (Math.abs(r - mål) < 0.004) r = mål;
      if (r !== mål) hvile = 0;
    }
    if (r === mål) hvile += dt;
    // Stregerne glider sammen, når Månen ligger ved 60 (holder man stadig fast, skal den ligge stille et øjeblik)
    const passer = z === 1 && r === 60 && mål === 60 && (!træk || hvile > 0.45);
    if (passer && m === 0 && !rolig) lyd.sus(1);
    m = rolig ? Number(passer) : klem(m + dt * (passer ? 1.1 : -3.5), 0, 1);
    mødt = passer && m === 1 ? Math.max(0, mødt) + dt : -1;
    if (rolig && passer) mødt = RO;
    if (mødt >= 0 && før < 0) mødes();
    if (mødt >= RO && !ro) { ro = true; vedRo(); }
    if (rørt && r === mål && hvile > 0.2 && !passer) skift(STEDER.findIndex((s) => s.r === r));
    return z < 1 || r !== mål || (passer ? mødt < RO : m > 0 || hvile < 0.5 || Boolean(træk && mål === 60));
  }
  function skift(nr) {
    const ny = nr === RIGTIG ? nøgle : nr >= 0 ? nr : r < 60 ? 'før' : 'efter';
    if (ny !== nøgle) vedSkift(nøgle = ny);
  }
  function mødes() {
    vedSkift(nøgle = 'mødes');
    if (!fundet) { fundet = true; lyd.opdaget(); vedFundet(); }
  }
  function sæt(ny) {
    rørt = true;
    if (ny !== mål) {
      const nr = STEDER.findIndex((s) => s.r === ny);
      if (nr >= 0) lyd.klik();
      mål = ny;
      hvile = 0;
      steder.forEach((e, i) => e.setAttribute('aria-pressed', String(i === nr)));
      greb.setAttribute('aria-valuenow', String(Math.round(ny * 10) / 10));
      greb.setAttribute('aria-valuetext', `${nr >= 0 ? STEDER[nr].tal : String(Math.round(ny * 10) / 10).replace('.', ',')} ${T.enhed}`);
    }
    lineal.classList.add('rørt');
    tegnIgen();
  }

  // ---------- Fingeren ----------
  // Månen klikker på plads ved mærkerne: inden for 9 px, mens man trækker, og inden for en halv jordradius, når man slipper
  const nærmest = (afstand, grænse) => {
    const s = STEDER.reduce((a, c) => (Math.abs(c.r - afstand) < Math.abs(a.r - afstand) ? c : a));
    return Math.abs(s.r - afstand) <= grænse ? s.r : klem(afstand, FRA, TIL);
  };
  const rVed = (h) => { const b = geo(); return FRA + (h.clientX - kort.getBoundingClientRect().left - træk.skub - b.x0) / prR(b); };
  const ned = (h) => {
    if (!h.isPrimary || h.target.closest('.ng-sted') || z < 1) return;
    const b = geo(), dx = h.clientX - kort.getBoundingClientRect().left - xAf(b, r);
    træk = { id: h.pointerId, skub: Math.abs(dx) < 34 ? dx : 0 }; // tager man fat i Månen, hopper den ikke
    lineal.setPointerCapture?.(h.pointerId);
    lineal.classList.add('trækkes');
    if (!træk.skub) flyt(h);
  };
  const flyt = (h) => { if (træk?.id === h.pointerId) sæt(nærmest(rVed(h), 9 / prR(geo()))); };
  const op = (h) => {
    if (træk?.id !== h.pointerId) return;
    const slut = nærmest(h.type === 'pointerup' ? rVed(h) : mål, 0.5);
    træk = null;
    lineal.classList.remove('trækkes');
    if (slut !== mål) sæt(slut); else tegnIgen();
  };
  const klik = (h) => { const k = h.target.closest('.ng-sted'); if (k) sæt(STEDER[k.dataset.sted].r); };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: op, click: klik };
  for (const [navn, f] of Object.entries(lyttere)) lineal.addEventListener(navn, f);

  return {
    glid, tegn, placér, sæt,
    // Piletasterne flytter Månen til det næste mærke, når den har fokus
    tast(retning, element) {
      if (element !== greb) return false;
      const næste = retning > 0 ? STEDER.find((s) => s.r > mål) : STEDER.findLast((s) => s.r < mål);
      if (næste) sæt(næste.r);
      return true;
    },
    fjern() { for (const [navn, f] of Object.entries(lyttere)) lineal.removeEventListener(navn, f); lineal.remove(); },
    tilstand: () => { const b = geo(); return { r, mål, z, sammen: m, fundet, bane: baneFald(r), tyngde: tyngdeFald(r), forskel: Math.abs(baneFald(r) - tyngdeFald(r)) * b.S / VIST_M, S: b.S, prR: prR(b), månen: { x: xAf(b, r), y: b.yL } }; },
  };
}
