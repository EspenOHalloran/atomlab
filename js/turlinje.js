// Turlinjen under ringen i menuen (skitse B, jeres valg 22. december 2026): en smal knap med lyseblå kant med den næste tur i
// verdenen forrest og "Alle ture", listen efter verden (også med bøgerne), med "Din fremgang" bag en fane i samme dialog
// (#dinFremgang i index.html). Når Ture selv er forrest, står turen i vinduet på knappen, og "Alle ture" står i feltet under ringen.
// Hvilken tur der foreslås (rækkefølgen og kravene), står i js/data/forloeb/liste.js. Knappen viser ingen tal for fremgang
// (I fjernede "Næste eventyr" og de gule piller i K3). Ringen selv og fanen "Din fremgang" står i js/karrusel.js.

import { lyd } from './lyd.js';
import { VERDENER, skærmMed } from './skaerme.js';
import { byggede } from './data/opdagelser.js';
import { forløbTaget, nulstilAlt, nulstilTure } from './fremgang.js';
import { tureVist } from './turekort.js';
import { åbnForløb } from './gaa.js';
import { FORLØB, TUR_KRAV, forløbMed, tureIVerden, turKlar, turTilVerden, verdenFor } from './data/forloeb/liste.js';

const START = 'foerste-atom'; // en ny brugers tur ("Start her")

let linje = null;
let knap = null;
let del = null; // { ikon(i), visFremgang() } fra karrusel.js
let verden = null; // verdenen forrest (den, ringen er på vej til)
let ny = false;
let vist = null; // turen på knappen

export const ingenTureTaget = () => !FORLØB.some((f) => forløbTaget(f.id));

export function lavTurlinje(valg) {
  del = valg;
  linje = document.createElement('div');
  linje.className = 'turlinje';
  linje.innerHTML = `<button class="tur-start"><span aria-hidden="true">▶\uFE0E</span><span class="tl-tekst" aria-live="polite"><span class="tl-hvor"></span><span class="tl-navn"></span><span class="tl-trin"></span></span></button>
    <div class="tur-stille"><button class="alle-ture-knap">Alle ture</button></div>`;
  knap = linje.querySelector('.tur-start');
  knap.addEventListener('click', startTuren);
  linje.querySelector('.alle-ture-knap').addEventListener('click', () => { lyd.klik(); visTureDialog('ture'); });
  lavNulstil();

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

// Starter turen på knappen. Også et tryk i det runde vindue, når Ture er forrest (js/karrusel.js)
export function startTuren() {
  if (verden === 'ture' && tureVist().løber) return; // "Overrask mig" har ikke valgt endnu
  lyd.klik();
  åbnForløb(vist.del, vist.id);
}

// Kaldes, når menuen vises: en tur kan være taget siden sidst
export function startTurlinje(id, erNy) {
  ny = erNy;
  verden = id;
  tegn();
}

// Ringen er på vej til verdenen id (kaldes hvert billede). Ved Ture følger knappen turen i vinduet
export function turlinjeVerden(id) {
  if (id === verden && (id !== 'ture' || (vist === tureVist().tur && linje.classList.contains('løber') === tureVist().løber))) return;
  verden = id;
  tegn();
}

function tegn() {
  const ture = verden === 'ture' ? tureVist() : null;
  const { tur, igen } = turTilVerden(verden, forløbTaget);
  vist = ture?.tur ?? tur;
  linje.classList.toggle('ved-ture', Boolean(ture));
  linje.classList.toggle('løber', Boolean(ture?.løber));
  const hvor = ny && vist.id === START ? 'Start her' : ture?.slags ?? `${igen ? 'Tag igen' : 'Tur'} i ${verdenFor(vist).navn}`;
  knap.dataset.tur = vist.id;
  knap.querySelector('.tl-hvor').textContent = `${hvor}:`;
  knap.querySelector('.tl-navn').textContent = vist.titel;
  knap.querySelector('.tl-trin').textContent = `${vist.trin.length} trin`;
}

// ---------- Dialogen: "Alle ture" og "Din fremgang" ----------
export function visTureDialog(fane) {
  tegnAlleTure();
  del.visFremgang();
  vælgFane(fane);
  foldNulstil(false);
  const dialog = document.getElementById('dinFremgang');
  dialog.classList.remove('skjult');
  dialog.querySelector('.dialog').scrollTop = 0;
}

// "↺ Nulstil …" øverst i dialogen (i begge faner): to valg, der begge spørger først. Siden hentes igen bagefter, så alle
// skærme, der allerede er hentet, starter forfra med den nye fremgang.
const NULSTIL = {
  ture: ['Vil du nulstille turene? ✓ ved alle ture slettes. Stjerner og grundstoffer beholder du.', nulstilTure],
  alt: ['Vil du nulstille alt? Turene, stjernerne, de opdagede grundstoffer, ✓ i Gåderne og bøgerne, guiderne og beskederne slettes, og menuen starter forfra. Lyd, grafik og paneler bliver, som de er.', nulstilAlt],
};

function lavNulstil() {
  const [knap, valg] = [document.getElementById('nulstilKnap'), document.getElementById('nulstilValg')];
  knap.addEventListener('click', () => { lyd.klik(); foldNulstil(valg.hidden); });
  valg.addEventListener('click', (h) => {
    const n = NULSTIL[h.target.closest('[data-nulstil]')?.dataset.nulstil];
    if (!n || !confirm(n[0])) return;
    n[1]();
    location.reload();
  });
}

function foldNulstil(åben) {
  document.getElementById('nulstilValg').hidden = !åben;
  document.getElementById('nulstilKnap').setAttribute('aria-expanded', String(åben));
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
