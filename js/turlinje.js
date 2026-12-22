// Turlinjen under ringen i menuen (skitse A i docs/eftersyn-ture-ux.md, 22. december 2026): én fyldt, lyseblå knap med den næste
// tur i verdenen forrest, "Overrask mig", der snurrer ringen hen til en tur, man er klar til, og "Alle ture", listen efter
// verden (også med de fem bøger), med "Din fremgang" bag en fane i samme dialog (#dinFremgang i index.html).
// Hvilken tur der foreslås (rækkefølgen og kravene), står i js/data/forloeb/liste.js. Knappen viser ingen tal for fremgang
// (I fjernede "Næste eventyr" og de gule piller i K3). Ringen selv og fanen "Din fremgang" står i js/karrusel.js.

import { lyd } from './lyd.js';
import { VERDENER, skærmMed } from './skaerme.js';
import { byggede } from './data/opdagelser.js';
import { forløbTaget } from './fremgang.js';
import { åbnForløb } from './gaa.js';
import { FORLØB, TUR_KRAV, forløbMed, overraskBlandt, tureIVerden, turKlar, turTilVerden, verdenFor } from './data/forloeb/liste.js';

const START = 'foerste-atom'; // en ny brugers tur ("Start her")
const BLAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c.8-1.5 1.7-2.5 3-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';

let linje = null;
let knap = null;
let del = null; // { snurTil(i), ikon(i), visFremgang() } fra karrusel.js
let verden = null; // verdenen forrest (den, ringen er på vej til)
let ny = false;
let vist = null; // turen på knappen
let overrasket = null; // turen fra "Overrask mig". Står, til man drejer til en anden verden

export const ingenTureTaget = () => !FORLØB.some((f) => forløbTaget(f.id));

export function lavTurlinje(valg) {
  del = valg;
  linje = document.createElement('div');
  linje.className = 'turlinje';
  linje.innerHTML = `<button class="tur-start"><span aria-hidden="true">▶\uFE0E</span><span class="tl-tekst" aria-live="polite"><span class="tl-hvor"></span><span class="tl-navn"></span><span class="tl-trin"></span></span></button>
    <div class="tur-stille"><button class="overrask-knap" title="Find en tur, jeg ikke har taget">${BLAND}Overrask mig</button><button class="alle-ture-knap">Alle ture</button></div>
    <button class="tl-alle">Alle ${FORLØB.length} ture <span aria-hidden="true">›</span></button><button class="tl-fremgang">Din fremgang</button>`;
  knap = linje.querySelector('.tur-start');
  knap.addEventListener('click', () => {
    if (linje.classList.contains('snurrer')) return; // turen er ikke vist endnu
    lyd.klik();
    åbnForløb(vist.del, vist.id);
  });
  linje.querySelector('.overrask-knap').addEventListener('click', overrask);
  linje.querySelector('.alle-ture-knap').addEventListener('click', () => { lyd.klik(); visTureDialog('ture'); });

  const faner = [...document.querySelectorAll('.ture-fane')];
  for (const f of faner) {
    f.addEventListener('click', () => { lyd.klik(); vælgFane(f.dataset.fane); });
    f.addEventListener('keydown', (h) => {
      if (h.key !== 'ArrowLeft' && h.key !== 'ArrowRight') return;
      const anden = faner.find((x) => x !== f);
      vælgFane(anden.dataset.fane);
      anden.focus();
    });
  }
  return linje;
}

// Kaldes, når menuen vises: en tur kan være taget siden sidst
export function startTurlinje(id, erNy) {
  ny = erNy;
  verden = id;
  overrasket = null;
  linje.classList.remove('snurrer', 'landet');
  tegn();
}

// Ringen er på vej til verdenen id (kaldes hvert billede)
export function turlinjeVerden(id) {
  if (id === verden) return;
  verden = id;
  if (overrasket && verdenFor(overrasket).id !== id) overrasket = null;
  tegn();
}

function tegn() {
  if (linje.classList.contains('snurrer')) return;
  linje.classList.toggle('ved-ture', verden === 'ture');
  const { tur, igen } = turTilVerden(verden, forløbTaget);
  vist = overrasket ?? tur;
  const hvor = ny && vist.id === START ? 'Start her:' : `${igen ? 'Tag igen' : 'Tur'} i ${verdenFor(vist).navn}:`;
  knap.dataset.tur = vist.id;
  knap.querySelector('.tl-hvor').textContent = hvor;
  knap.querySelector('.tl-navn').textContent = vist.titel;
  knap.querySelector('.tl-trin').textContent = `${vist.trin.length} trin`;
}

// "Overrask mig": ringen snurrer hen til verdenen, og knappen viser turen. Man starter den selv.
function overrask() {
  if (linje.classList.contains('snurrer')) return;
  lyd.klik();
  const alle = overraskBlandt(forløbTaget);
  const andre = alle.filter((f) => f !== vist); // ikke den, der allerede står på knappen
  const valg = andre.length ? andre : alle;
  overrasket = valg[Math.floor(Math.random() * valg.length)];
  linje.classList.remove('landet');
  linje.classList.add('snurrer');
  del.snurTil(VERDENER.indexOf(verdenFor(overrasket)));
}

export function turlinjeLandet() {
  linje.classList.remove('snurrer');
  linje.classList.add('landet');
  tegn();
}

// ---------- Dialogen: "Alle ture" og "Din fremgang" ----------
export function visTureDialog(fane) {
  tegnAlleTure();
  del.visFremgang();
  vælgFane(fane);
  const dialog = document.getElementById('dinFremgang');
  dialog.classList.remove('skjult');
  dialog.querySelector('.dialog').scrollTop = 0;
}

function vælgFane(fane) {
  for (const f of document.querySelectorAll('.ture-fane')) {
    const valgt = f.dataset.fane === fane;
    f.setAttribute('aria-selected', String(valgt));
    f.tabIndex = valgt ? 0 : -1;
  }
  document.getElementById('tureDel').hidden = fane !== 'ture';
  document.getElementById('fremgangDel').hidden = fane !== 'fremgang';
}

// Hvor turen er: delen, eller bogen i Opdagelserne ("Tycho Brahes bog")
function sted(tur) {
  const bog = byggede().find((b) => b.forløb === tur.id);
  return bog ? `${bog.ejefald} bog i Opdagelserne` : skærmMed(tur.del).titel;
}

function tegnAlleTure() {
  const liste = document.getElementById('tureListe');
  liste.replaceChildren();
  VERDENER.forEach((v, i) => {
    const ture = tureIVerden(v.id);
    if (!ture.length) return; // Kernerne har ingen ture (vis kun det, der findes, stilguiden A9)
    const hoved = document.createElement('li');
    hoved.className = 'fremgang-verden';
    hoved.dataset.verden = v.id;
    hoved.classList.toggle('færdig', ture.every((t) => forløbTaget(t.id)));
    const ikon = document.createElement('span');
    ikon.className = 'fremgang-ikon';
    ikon.append(del.ikon(i));
    hoved.append(ikon, v.navn);
    liste.append(hoved);
    for (const t of ture) {
      const taget = forløbTaget(t.id);
      const li = document.createElement('li');
      li.className = 'fremgang-forløb';
      li.classList.toggle('færdig', taget);
      li.dataset.forloeb = t.id;
      const b = document.createElement('button');
      b.innerHTML = '<span class="ff-mærke"></span><span class="ff-tekst"><span class="ff-navn"></span><span class="ff-om"></span></span><span class="ff-tal"></span>';
      b.querySelector('.ff-mærke').textContent = taget ? '✓' : '▶\uFE0E';
      b.querySelector('.ff-navn').textContent = t.titel;
      // En tur, der bygger på en anden, siger det, til den anden er taget. Den kan stadig startes (stilguiden B)
      const før = taget || turKlar(t, forløbTaget) ? '' : `. Bedst efter "${forløbMed(TUR_KRAV[t.id]).titel}"`;
      b.querySelector('.ff-om').textContent = `${sted(t)}, ${t.trin.length} trin${før}`;
      b.querySelector('.ff-tal').textContent = taget ? 'taget' : 'Ny';
      b.addEventListener('click', () => {
        lyd.klik();
        document.getElementById('dinFremgang').classList.add('skjult');
        åbnForløb(t.del, t.id);
      });
      li.append(b);
      liste.append(li);
    }
  });
}
