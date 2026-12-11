// Regnestykket i ligningen (jeres ønske 8. december 2026, docs/prompt-ligningerne-med-tal.md): Ligningen bliver selv til
// regnestykket, trin for trin. Hver linje er HTML fra matte() i js/bog-ligning.js, hvor leddene står som \l{nøgle}{…}
// (<span data-k>). Når en linje skifter til den næste (morf):
//   - et led med samme nøgle og samme tekst glider fra sin gamle plads til den nye (FLIP),
//   - et led, der er nyt eller har fået en ny tekst, toner ind nedefra, og det gamle toner væk opad,
//   - resten af den gamle linje (rodtegnet, parenteserne) ligger som en kopi ovenpå og toner væk.
// Kun transform og opacity, så det kører glat på tabletten. Med ROLIG skifter det med det samme (stilguiden A10).
//
// pasInd(el) gør skriften mindre, til linjen kan være i sin kasse (de lange tal i E = mc² på telefonen).
// lavAfspiller({ antal, vis, tid, først, svar }) kører trinene af sig selv (ca. 2,5 s hver, bogstaverne 2 s, og svaret står
// 4 s, før afspilningen er slut) eller ét ad gangen med næste() og forrige().
// Tempoet er jeres valg 11. december 2026 ("når du udfylder tallene i Einsteins ligninger, så går du for hurtigt frem").

const TID = 600; // ms for ét skift (450 før 11. december 2026)
export const TRIN_TID = 2500; // ms hvert trin står, når regnestykket kører af sig selv (1200 før)
export const BOGSTAV_TID = 2000; // bogstaverne (trin 0) står lidt kortere: dem har man lige set (900 før)
export const SVAR_TID = 4000; // svaret står 4 s, før afspilningen er slut (så kommer "Se det igen" frem som slut)
const STRÆK = '0.45em'; // så langt et nyt tal glider ind nedefra

// Et leds "tekst" til sammenligning: det, der står, uden mellemrum
const tekstAf = (e) => e.textContent.replace(/\s+/g, '');

export function pasInd(el, mindst = 13) {
  el.style.fontSize = '';
  const bred = el.clientWidth;
  if (!bred || el.scrollWidth <= bred + 1) return;
  const nu = parseFloat(getComputedStyle(el).fontSize);
  el.style.fontSize = `${Math.max(mindst, Math.floor(nu * (bred / el.scrollWidth) * 0.97))}px`;
}

export function morf(el, html, { rolig = false, tid = TID, pas = true } = {}) {
  el.querySelector(':scope > .lg-morf-kopi')?.remove();
  if (rolig || !el.animate || !el.isConnected) {
    el.innerHTML = html;
    if (pas) pasInd(el);
    return;
  }
  const før = new Map();
  for (const e of el.querySelectorAll('[data-k]')) før.set(e.dataset.k, { r: e.getBoundingClientRect(), tekst: tekstAf(e) });
  const gammel = el.innerHTML;
  const gammelStr = el.style.fontSize;
  el.innerHTML = html;
  if (pas) pasInd(el);
  // Kopien af den gamle linje ligger oven på den nye (i den gamle skriftstørrelse) og flyttes, så dens led står præcis,
  // hvor de stod før
  const kopi = document.createElement('div');
  kopi.className = 'lg-morf-kopi';
  kopi.setAttribute('aria-hidden', 'true');
  kopi.innerHTML = gammel;
  kopi.style.fontSize = gammelStr || getComputedStyle(el).fontSize;
  el.append(kopi);
  const enLed = kopi.querySelector('[data-k]');
  if (enLed && før.has(enLed.dataset.k)) {
    const r = enLed.getBoundingClientRect(), f = før.get(enLed.dataset.k).r;
    kopi.style.transform = `translate(${f.left - r.left}px, ${f.top - r.top}px)`;
  }
  const blivende = new Set();
  for (const e of el.querySelectorAll(':scope > :not(.lg-morf-kopi) [data-k], :scope > [data-k]')) {
    const f = før.get(e.dataset.k);
    if (f && f.tekst === tekstAf(e)) {
      // Samme led: glider fra den gamle plads
      blivende.add(e.dataset.k);
      const r = e.getBoundingClientRect();
      const dx = f.r.left - r.left, dy = f.r.top - r.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: tid, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
      }
    } else {
      // Nyt eller nyt tal: toner ind nedefra, lidt efter at det gamle er begyndt at tone væk
      e.animate([{ opacity: 0, transform: `translateY(${STRÆK})` }, { opacity: 1, transform: 'none' }],
        { duration: tid, delay: tid * 0.3, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' });
    }
  }
  for (const e of kopi.querySelectorAll('[data-k]')) {
    if (blivende.has(e.dataset.k)) e.style.visibility = 'hidden';
    else e.animate([{ transform: 'none' }, { transform: `translateY(-${STRÆK})` }], { duration: tid * 0.7, easing: 'ease-in', fill: 'forwards' });
  }
  const væk = kopi.animate([{ opacity: 1 }, { opacity: 0 }], { duration: tid * 0.7, easing: 'ease-in', fill: 'forwards' });
  væk.onfinish = væk.oncancel = () => kopi.remove();
}

// Svaret lyser op (guld som urets visere), når det glider ind. Med element.animate, så CSS'en kun har den faste glød
export function lysSvar(el, rolig = false) {
  const s = el.querySelector(':scope > :not(.lg-morf-kopi) .lg-f-svar, :scope > .lg-f-svar');
  if (rolig || !s?.animate) return;
  s.animate([
    { boxShadow: '0 0 0 2px transparent, 0 0 0 transparent', backgroundColor: 'transparent' },
    { boxShadow: '0 0 0 3px #c9a24a, 0 0 32px rgba(240, 180, 50, 0.95)', backgroundColor: 'rgba(255, 196, 70, 0.55)', offset: 0.45 },
    { boxShadow: '0 0 0 2px #c9a24a, 0 0 18px rgba(240, 180, 50, 0.7)', backgroundColor: 'rgba(255, 196, 70, 0.4)' },
  ], { duration: 1400, delay: TID * 0.5, easing: 'ease-out', fill: 'backwards' });
}

// Kører trinene 0 … antal − 1. vis(i) viser trin i. Af sig selv står hvert trin tid ms og svaret (det sidste) svar ms, før
// kørslen er slut (vedSkift kaldes, når den er slut, så knapperne kan følge med). næste() og forrige() går ét trin frem
// eller tilbage med det samme og stopper den automatiske kørsel (man trykker sig igennem i sit eget tempo)
export function lavAfspiller({ antal, vis, tid = TRIN_TID, først = BOGSTAV_TID, svar = SVAR_TID, vedSkift = null }) {
  let nr = -1, timer = null, auto = false;
  const stop = () => { clearTimeout(timer); timer = null; auto = false; };
  function gå(i) {
    nr = Math.max(0, Math.min(i, antal - 1));
    vis(nr);
    if (!auto) return;
    // Bogstaverne (trin 0) står lidt kortere, så man ser, hvad tallene glider ind i. Svaret står længst
    if (nr < antal - 1) timer = setTimeout(() => gå(nr + 1), nr === 0 ? først : tid);
    else timer = setTimeout(() => { timer = null; auto = false; vedSkift?.(); }, svar);
  }
  return {
    // Fra trin fra (standard 0, bogstaverne). Med af kører den selv videre
    start({ af = true, fra = 0 } = {}) {
      stop();
      auto = af;
      gå(fra);
    },
    næste() { stop(); if (nr < antal - 1) gå(nr + 1); else vedSkift?.(); },
    forrige() { stop(); if (nr > 0) gå(nr - 1); else vedSkift?.(); },
    alle() { stop(); gå(antal - 1); },
    stop,
    nr: () => nr,
    antal: () => antal,
    kører: () => auto,
    færdig: () => nr === antal - 1,
  };
}
