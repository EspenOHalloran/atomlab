// "Se regnestykket" i Newtons gåde (docs/drejebog-newton.md afsnit 6, N4b 23. december 2026): en foldeboks med to regnestykker,
// Newtons tal fra s. 406 og tal fra i dag. Man går selv frem, ét trin ad gangen (lavAfspiller i js/bog-regnestykke.js uden at
// den kører af sig selv, for hvert trin har en tekst, der skal læses), og tallene glider fra trin til trin (morf).
//
// lavRegn(T, { rolig }) giver { el, tilstand }. T er GÅDE.regn i js/data/opdagelser/newton.js, og linjerne er skrevet i
// opmærkningen til matte() i js/bog-ligning.js.

import { matte } from '../bog-ligning.js';
import { lavAfspiller, lysSvar, morf, pasInd } from '../bog-regnestykke.js';
import { lyd } from '../lyd.js';

export function lavRegn(T, { rolig = false } = {}) {
  const el = document.createElement('details');
  el.className = 'lag-boks lg-regn ng-regn';
  el.innerHTML = `<summary><strong>${T.titel}</strong></summary><div class="lg-regn-krop"><div class="ng-regn-valg" role="group">`
    + T.valg.map((v, i) => `<button class="ng-regn-tal" data-valg="${i}" aria-pressed="${i === 0}">${v.navn}</button>`).join('')
    + '</div><div class="lg-stor ng-regn-linje"></div>'
    + `<div class="ng-regn-knapper"><button class="knap ng-regn-forrige" aria-label="${T.forrige}">‹</button><span class="ng-regn-nr"></span><button class="knap ng-regn-næste"></button></div>`
    + '<p class="ng-regn-tekst" aria-live="polite"></p><p class="ng-regn-note" hidden></p></div>'; // knapperne står over teksten, så de bliver på deres plads
  const $ = (s) => el.querySelector(s), linje = $('.ng-regn-linje');
  let valg = 0, afspiller = null;

  function vis(i) {
    const v = T.valg[valg], sidste = i === v.trin.length - 1;
    morf(linje, matte(v.trin[i].linje), { rolig });
    if (sidste) lysSvar(linje, rolig);
    $('.ng-regn-tekst').textContent = v.trin[i].tekst;
    $('.ng-regn-nr').textContent = `${i + 1} af ${v.trin.length}`;
    $('.ng-regn-forrige').disabled = i === 0;
    $('.ng-regn-næste').textContent = `${sidste ? T.forfra : T.næste} ›`;
    $('.ng-regn-note').hidden = !sidste;
    $('.ng-regn-note').textContent = v.note;
  }
  function vælg(nr) {
    valg = nr;
    el.querySelectorAll('.ng-regn-tal').forEach((b, i) => b.setAttribute('aria-pressed', String(i === nr)));
    afspiller = lavAfspiller({ antal: T.valg[nr].trin.length, vis });
    afspiller.start({ af: false });
  }
  el.addEventListener('click', (h) => {
    const k = h.target.closest('button');
    if (!k) return;
    lyd.klik();
    if (k.dataset.valg) vælg(Number(k.dataset.valg));
    else if (k.classList.contains('ng-regn-forrige')) afspiller.forrige();
    else if (afspiller.færdig()) afspiller.start({ af: false });
    else afspiller.næste();
  });
  el.addEventListener('toggle', () => {
    if (!el.open) return;
    pasInd(linje);
    el.scrollIntoView({ block: 'nearest', behavior: rolig ? 'auto' : 'smooth' });
  });
  vælg(0);
  return { el, tilstand: () => ({ valg, trin: afspiller.nr(), antal: afspiller.antal(), linje: linje.querySelector(':scope > .lg-morf-kopi') ? null : linje.textContent, åben: el.open }) };
}
