// Gåden i bogen om Isaac Newton: "Månetesten" (Opdagelserne, docs/drejebog-newton.md, afsnit 6, N4 23. december 2026). Del 1
// "Find reglen": To streger hænger ned fra den samme linje. Den venstre er fast: så langt falder Månen på ét minut, regnet ud
// fra banen (baneFald). Den højre er så langt, som tyngden ville trække den, når den er 60, 60 · 60 eller 60 · 60 · 60 gange
// svagere end ved jorden (svagtFald). Man trækker en brik op på tegningen eller trykker på den:
//   60 gange            294 m: stregen ryger ud over kanten
//   60 · 60 gange       4,9 m: de to streger er lige lange, glider sammen og får seglet "=" som i turens trin 4
//   60 · 60 · 60 gange  8 cm: man kan næsten ikke se den
// En brik, der ikke passer, får ingen rød farve: Stregen viser det selv (stilguiden B5). Hele tegningen er mål for en brik.
// Så fører knappen "Hvor langt væk er Månen? ›" til del 2 (N4b): Månen trækkes langs en lineal, og stregerne mødes kun ved 60
// (js/bog/newton-lineal.js). Først da er gåden løst (påLøst), og boksen om de to kræfter og "Se regnestykket"
// (js/bog/newton-regn.js) kommer frem.
//
// lavGåde(felt, _, { rolig, tekster, løst, påLøst, medForord }) fylder opslagets felt (.bog-scene fra js/bog.js) med forordet
// og gåden og giver { fjern(), test }. Teksterne er GÅDE i js/data/opdagelser/newton.js. Tegner kun, når noget bevæger sig.
// Med ROLIG er stregen fremme med det samme.
//
// Det, tegningen snyder med: De to streger er i samme skala, men Månen (3.474 km bred) er tegnet meget for lille (skiltet).

import { BRIKKER, baneFald, langtTekst, svagtFald } from '../data/opdagelser/newton.js';
import { lyd } from '../lyd.js';
import { lavLineal } from './newton-lineal.js';
import { lavRegn } from './newton-regn.js';
import { lavMåne } from './newton-ud.js';
import { F, hop, lavFaldstreger, lavTekst, streger } from './newton-streger.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bland = (a, b, t) => a + (b - a) * t;
const MÅNE_M = baneFald(60);
const RIGTIG = BRIKKER.findIndex((n) => Math.abs(svagtFald(n) / MÅNE_M - 1) < 0.02); // 60 · 60
const VOKS = 0.9; // sekunder, stregen er om at nå sin længde
const MØDES_FRA = VOKS + 0.5, MØDES = MØDES_FRA + 1.1, RO = MØDES + 2; // som i "To ure"

export function lavGåde(felt, _anagram, { rolig = false, tekster = {}, løst = false, påLøst = null, påVidere = null, medForord = true, api = {} } = {}) {
  const T = tekster, L = T.linjer ?? {}, S = T.skilte ?? {};
  let levende = true, erLøst = løst;
  let valgt = -1; // brikken på tegningen
  let t = 0, fra = 0; // sekunder siden brikken blev valgt, og stregens længde i meter dengang
  let færdig = false; // stregerne er mødt
  let træk = null; // { id, nr, x, y, flyttet }
  let del2 = null, regn = null; // linealen (del 2) og regnestykket, når de er fremme
  let W = 0, H = 0, dpr = 1, ramme = 0, sidst = 0, måne = null;

  felt.classList.add('tg-felt');
  felt.innerHTML = `<div class="tg ng"><div class="ng-kort"><canvas role="img" aria-label="${esc(T.alt ?? '')}"></canvas></div>`
    + `<div class="ng-brikker" role="group">${(T.brikker ?? []).map((b, i) => `<button class="ng-brik" data-nr="${i}" aria-pressed="false">${esc(b)}</button>`).join('')}</div>`
    + '<div class="tg-side"><p class="hs-linje tg-linje" aria-live="polite"></p><div class="tg-efter" hidden></div></div></div>';
  const ng = felt.querySelector('.ng'), kort = felt.querySelector('.ng-kort'), lærred = felt.querySelector('canvas');
  const linje = felt.querySelector('.tg-linje'), efter = felt.querySelector('.tg-efter'), brikker = [...felt.querySelectorAll('.ng-brik')];
  const g = lærred.getContext('2d');
  const pk = () => klem(Math.min(W / 620, H / 330), 0.8, 1.35);
  const tekst = lavTekst(g, { skrift: getComputedStyle(felt).getPropertyValue('--bog-skrift').trim() || 'Georgia, serif', bred: () => W });
  const { streg, glød, segl } = lavFaldstreger(g, { pk, rolig });

  // Forordet (som i de andre bøger): en side bogtekst med det store forbogstav
  const O = T.forord;
  if (O && medForord) {
    ng.hidden = true;
    ng.insertAdjacentHTML('beforebegin', `<div class="ag-forord"><p class="ag-sted">${esc(O.sted)}</p><p class="ag-forord-tekst">${esc(O.tekst)}</p>`
      + `<p class="ag-forord-lille">${esc(O.lille)}</p><button class="knap ag-forord-knap">${esc(O.knap)} ›</button></div>`);
    felt.querySelector('.ag-forord-knap').addEventListener('click', visGåden);
  }
  function visGåden() {
    const forord = felt.querySelector('.ag-forord');
    if (!forord) return;
    forord.remove();
    ng.hidden = false;
    felt.scrollTop = 0;
    tilpas();
    if (!rolig && ng.animate) ng.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }

  // ---------- Tegningen ----------
  // L er Månens fald (4,9 m) i px, og alt hænger fra den samme linje (y0)
  function geo() {
    const k = pk(), str = klem(16 * k, 14, 20), mr = Math.round(klem(H / 15, 10, 24));
    const y0 = 2.5 * str + 8, d = klem(W * 0.2, 62, 170);
    return { k, str, mr, y0, L: Math.max(30, H - y0 - mr - 1.5 * str - 6), midt: W / 2, d, bred: 5.5 * k };
  }
  // Månen i kobberstik (tegnes én gang i den størrelse, den har på stregerne)
  function tegnMåne(x, y, r = geo().mr, a = 1) {
    const mr = geo().mr;
    if (måne?.r !== mr || måne.dpr !== dpr) måne = lavMåne(mr, dpr, { streger, F });
    g.save();
    g.globalAlpha *= a;
    g.drawImage(måne.c, x - 1.05 * r, y - 1.05 * r, 2.1 * r, 2.1 * r);
    g.restore();
  }
  const længde = () => (valgt < 0 ? 0 : bland(fra, svagtFald(BRIKKER[valgt]), glat(0, VOKS, t))); // meter
  const sammen = () => (valgt === RIGTIG ? glat(MØDES_FRA, MØDES, t) : 0);
  function tegn() {
    if (!W) return;
    if (del2) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      del2.tegn();
      return;
    }
    const b = geo(), m = sammen(), mødt = valgt === RIGTIG ? t - MØDES : -1, { y0, str } = b;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const xv = bland(b.midt - b.d, b.midt - b.bred / 2, m), xh = bland(b.midt + b.d, b.midt + b.bred / 2, m);
    const l = længde() / MÅNE_M * b.L, ude = y0 + l > H - 2, slut = Math.min(l, H - y0 + 6); // ude: stregen er røget ud over kanten
    // Den fælles linje og skiltene over stregerne
    g.strokeStyle = F.BLÆK;
    g.lineWidth = 1.6;
    g.lineCap = 'butt';
    g.beginPath();
    g.moveTo(b.midt - b.d - 60, y0);
    g.lineTo(b.midt + b.d + 60, y0);
    g.stroke();
    g.globalAlpha = 1 - m;
    for (const [rækker, x] of [[S.måne, b.midt - b.d], [S.tyngde, b.midt + b.d]]) (rækker ?? []).forEach((r, i) => tekst(r, x, 0.8 * str + i * 1.1 * str, { str: str * 0.95 }));
    // En stiplet linje ved Månen: hertil skal den anden streg nå
    g.strokeStyle = F.GULD_KANT;
    g.lineWidth = 1.3;
    g.setLineDash([3, 5]);
    g.beginPath();
    g.moveTo(xv, y0 + b.L);
    g.lineTo(b.midt + b.d + 34, y0 + b.L);
    if (valgt < 0) { g.moveTo(xh, y0 + 4); g.lineTo(xh, y0 + b.L); }
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    if (mødt >= 0) glød(b, mødt);
    const lys = mødt >= 0 ? 0.9 * (1 - glat(0, 0.8, mødt)) : 0;
    streg(b, { x: xv, l: b.L }, 1 - m, lys);
    if (valgt >= 0) streg(b, { x: xh, l: slut }, ude || t < VOKS ? 0 : 1 - m, lys);
    tegnMåne(xv, y0 + b.L);
    if (valgt >= 0 && !ude && m < 1) tegnMåne(xh, y0 + l, b.mr, 0.55 * (1 - m));
    // Tallene ved siden af stregerne
    const ty = y0 + b.L * 0.45, ved = (b.bred + 9) * (1 + 0.5 * m), stor = str * (1.3 + 0.35 * m);
    tekst(langtTekst(MÅNE_M), xv - ved, ty, { str: stor, align: 'right', fed: true });
    if (valgt < 0) tekst('?', xh + ved, ty, { str: klem(b.L * 0.3, 30, 64), align: 'left', fed: true, farve: F.GULD_KANT });
    else if (t >= VOKS * 0.8) tekst(langtTekst(svagtFald(BRIKKER[valgt])) + (ude ? ' ↓' : ''), xh + ved, ty, { str: stor * Math.max(0.2, rolig ? 1 : hop((t - VOKS * 0.8) / 0.35)), align: 'left', fed: true });
    if (mødt >= 0) segl(b, ty, mødt);
    tekst(S.snyd ?? '', b.midt, H - 0.65 * str, { str: str * 0.88, kursiv: true });
  }
  function billede(nu) {
    ramme = 0;
    if (!levende) return;
    const dt = sidst ? Math.min(0.05, Math.max(0, nu - sidst) / 1000) : 0;
    sidst = nu;
    if (del2) {
      const videre = del2.glid(dt || 1 / 60);
      tegn();
      if (videre) ramme = requestAnimationFrame(billede);
      else sidst = 0;
      return;
    }
    const slut = valgt === RIGTIG ? RO : VOKS + 0.4;
    if (valgt >= 0 && t < slut) {
      const før = t;
      t = Math.min(slut, t + dt);
      if (valgt === RIGTIG && før < MØDES_FRA && t >= MØDES_FRA) lyd.sus(1);
      if (valgt === RIGTIG && t >= MØDES) løs();
      if (valgt === RIGTIG && t >= RO) visBro();
    }
    tegn();
    if (valgt >= 0 && t < slut) ramme = requestAnimationFrame(billede);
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
    del2?.placér();
    tegn();
  }
  const iagttager = new ResizeObserver(tilpas);
  iagttager.observe(kort);

  // ---------- Brikkerne ----------
  function vælg(nr) {
    if (valgt === RIGTIG || nr === valgt) return; // den rigtige bliver liggende
    fra = længde();
    valgt = nr;
    t = 0;
    brikker.forEach((b, i) => b.setAttribute('aria-pressed', String(i === nr)));
    linje.textContent = nr === RIGTIG ? '' : L.svar?.[nr] ?? '';
    lyd.klik();
    if (rolig) t = RO;
    if (rolig && nr === RIGTIG) løs();
    tegnIgen();
  }
  function løs() {
    if (færdig) return;
    færdig = true;
    linje.textContent = L.svar?.[RIGTIG] ?? '';
    linje.classList.add('løst');
    ng.classList.add('fundet');
    lyd.opdaget();
    if (rolig) visBro();
  }
  // Efter del 1: kun linjen, broen og knappen til del 2
  function visBro() {
    if (!efter.hidden || del2) return;
    efter.innerHTML = `<p class="ng-bro">${esc(T.bro?.tekst ?? '')}</p><div class="tg-videre-række"><button class="knap tg-videre ng-til-del2">${esc(T.bro?.knap ?? '')} ›</button></div>`;
    efter.hidden = false;
    ng.classList.add('bro'); // brikken har gjort sit
  }
  function startDel2() {
    if (del2 || !færdig) return;
    const fraDel1 = geo(), D = T.del2;
    lyd.klik();
    efter.hidden = true;
    efter.replaceChildren();
    ng.classList.add('del2');
    lærred.setAttribute('aria-label', D.alt);
    const skriv = (nøgle) => {
      linje.textContent = D.svar[nøgle] ?? D.start;
      linje.classList.toggle('løst', nøgle === 'mødes');
    };
    del2 = lavLineal({
      kort, g, rolig, tekster: D, størrelse: () => ({ W, H }), start: fraDel1, klods: { tekst, streg, glød, segl, pk, tegnMåne }, tegnIgen,
      vedSkift: skriv,
      vedFundet() { if (!erLøst) påLøst?.(); erLøst = true; },
      vedRo: visEfter,
    });
    skriv('start');
    felt.scrollTop = 0;
    tilpas();
    tegnIgen();
  }
  // Boksen om de to kræfter og regnestykket kommer til sidst, når glimtet er ovre
  function visEfter() {
    if (!efter.hidden) return;
    const E = T.efter ?? {};
    efter.innerHTML = `<div class="tg-idag"><p class="tg-idag-titel">${esc(E.titel ?? '')}</p><p>${esc(E.tekst ?? '')}</p></div>`
      + `<div class="tg-videre-række">${påVidere && T.videre ? `<button class="knap tg-videre">${esc(T.videre)} ›</button>` : ''}<button class="knap tg-igen">${esc(T.igen ?? 'Prøv igen')}</button></div>`;
    if (T.regn) {
      regn = lavRegn(T.regn, { rolig });
      efter.querySelector('.tg-videre-række').before(regn.el);
    }
    efter.hidden = false;
  }
  const inde = (h) => { const r = kort.getBoundingClientRect(); return h.clientX > r.left - 20 && h.clientX < r.right + 20 && h.clientY > r.top - 20 && h.clientY < r.bottom + 12; };
  const ned = (h) => {
    const b = h.target.closest('.ng-brik');
    if (!b || !h.isPrimary || valgt === RIGTIG) return;
    træk = { id: h.pointerId, b, nr: Number(b.dataset.nr), x: h.clientX, y: h.clientY, flyttet: false };
    b.setPointerCapture?.(h.pointerId);
  };
  const flyt = (h) => {
    if (træk?.id !== h.pointerId) return;
    const dx = h.clientX - træk.x, dy = h.clientY - træk.y;
    if (Math.hypot(dx, dy) > 6) træk.flyttet = true;
    if (!træk.flyttet) return;
    træk.b.style.transform = `translate(${dx}px, ${dy}px)`;
    træk.b.classList.add('trækkes');
    kort.classList.toggle('modtager', inde(h));
  };
  const op = (h) => {
    if (træk?.id !== h.pointerId) return;
    const { b, nr, flyttet } = træk, fraT = b.style.transform;
    træk = null;
    b.style.transform = '';
    b.classList.remove('trækkes');
    kort.classList.remove('modtager');
    if (flyttet && !rolig) b.animate?.([{ transform: fraT }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); // brikken glider hjem i rækken
    if (h.type === 'pointerup' && (!flyttet || inde(h))) vælg(nr);
  };
  const klik = (h) => {
    const k = h.target.closest('button');
    if (k?.classList.contains('ng-brik')) { if (h.detail === 0) vælg(Number(k.dataset.nr)); } // tastaturet
    else if (k?.classList.contains('ng-til-del2')) startDel2();
    else if (k?.classList.contains('tg-videre')) påVidere?.();
    else if (k?.classList.contains('tg-igen')) {
      fjern();
      lavGåde(felt, null, { rolig, tekster, løst: true, påLøst, påVidere, medForord: false, api }); // (det samme api hver gang, så bogen rydder den nyeste op)
    }
  };
  const lyttere = { pointerdown: ned, pointermove: flyt, pointerup: op, pointercancel: op, click: klik };
  for (const [navn, f] of Object.entries(lyttere)) felt.addEventListener(navn, f);

  function fjern() {
    levende = false;
    cancelAnimationFrame(ramme);
    iagttager.disconnect();
    del2?.fjern();
    for (const [navn, f] of Object.entries(lyttere)) felt.removeEventListener(navn, f);
    felt.classList.remove('tg-felt');
    felt.replaceChildren();
  }

  linje.textContent = (L.start ?? '') + (erLøst && T.løstFør ? ` · ${T.løstFør}` : '');
  tilpas();
  return Object.assign(api, {
    fjern,
    tast: (retning, mål) => del2?.tast(retning, mål) ?? false, // piletasterne (js/opdagelser.js)
    test: {
      visGåden, vælg, startDel2, sæt: (r) => del2?.sæt(r),
      tilstand: () => {
        const b = geo();
        return { valgt, færdig, løst: erLøst, længde: længde(), px: længde() / MÅNE_M * b.L, L: b.L, sammen: sammen(), ude: b.y0 + længde() / MÅNE_M * b.L > H, W, H, linje: linje.textContent, forord: Boolean(felt.querySelector('.ag-forord')), del2: del2?.tilstand() ?? null, regn: regn?.tilstand() ?? null };
      },
    },
  });
}
