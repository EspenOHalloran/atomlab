// Ture-kortet i menuens ring (udkastet "Portalen", jeres valg 22. december 2026): en rund portal med et billede fra den næste
// tur, ét lys pr. tur rundt på kanten (guld: taget, hvidt: turen i portalen) og navnet "Ture" i ringens åbning øverst.
// "Overrask mig" er en roulette: et lys løber rundt, billederne skifter, og det lander på en tur, man er klar til.
// Hvilken tur der foreslås, står i js/data/forloeb/liste.js. js/karrusel.js giver kortet pladsen (læg) og hvert billede (opdater).
// Billederne ligger i billeder/ture/<turens id>.jpg (KILDER.md) og hentes først, når de skal vises.

import { lyd } from './lyd.js';
import { ROLIG } from './scene3d.js';
import { forløbTaget, sidstTagetForløb } from './fremgang.js';
import { åbnForløb } from './gaa.js';
import { FORLØB, næsteTur, overraskBlandt, verdenFor } from './data/forloeb/liste.js';

export const BLAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c.8-1.5 1.7-2.5 3-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
const ANTAL = FORLØB.length;
const ÅBNING = 44; // grader øverst i ringen uden lys, hvor navnet står (svarer til .tk-ring i style.css)
const LØBETID = 3.4; // s. Lyset lander efter ca. tre fjerdedele, for det bremser hele vejen
const LANGSOMT = 7; // de sidste så mange lys går så langsomt, at man kan nå at se turens eget billede og navn
const ÅBNER = 420; // ms, turen flyver gennem portalen (som tk-ind i style.css)

let el = null;
let lys = []; // de 26 lys i FORLØB's rækkefølge
let vist = null; // turen i portalen
let løb = null; // rouletten: { fra, skridt, n, t, tur, fokus }
let åbner = false; // man flyver ind gennem portalen: 'flyver', og 'henter', når delen er kaldt
const billeder = new Map(); // turens id → <img> i portalen

const find = (s) => el.querySelector(s);

export function lavTureKort(v, skitse) {
  el = document.createElement('div');
  el.className = 'verden ture-kort';
  el.dataset.verden = v.id;
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', v.navn);
  el.innerHTML = `<span class="kort-ikon verden-ikon ikon-v-ture" aria-hidden="true"></span>
    <div class="tk-portal"><i class="tk-halo"></i><i class="tk-ring"></i>
      <div class="tk-rude"><div class="tk-billeder"></div><i class="tk-strøm"></i><i class="tk-skygge"></i></div>
      <div class="tk-lys" aria-hidden="true"></div><strong class="verden-navn">${v.navn}</strong>
      <div class="tk-tekst" aria-live="polite"><span class="tk-lille"></span><strong class="tk-navn"></strong><small class="tk-om"></small></div></div>
    <div class="tk-knapper"><button class="tk-start"><span aria-hidden="true">▶\uFE0E</span>Start</button><button class="tk-bland" title="Find en tur, jeg ikke har taget">${BLAND}Overrask mig</button></div>`;
  if (skitse) {
    // Skitserne: samme opbygning som de andre kort (ikon eller vindue, navn, linje og knapper), med portalen i lille
    el.className = `verden ture-sk ${skitse === 'b' ? '' : 'ture-sk-a'}`;
    el.innerHTML = `<span class="tk-portal"><i class="tk-ring"></i><span class="tk-rude"><span class="tk-billeder"></span></span><span class="tk-lys" hidden></span></span>
      <span class="kort-ikon verden-ikon ikon-v-ture" aria-hidden="true"></span>
      <span class="verden-tekst"><strong class="verden-navn">${v.navn}</strong><small>Bliv vist rundt, ét trin ad gangen</small></span>
      <div class="verden-dele tk-tekst"><button class="verden-knap tk-start"><span class="sk-ikon" aria-hidden="true">▶\uFE0E</span><span class="kort-tekst"><strong class="tk-navn"></strong><small><span class="tk-lille"></span> · <span class="tk-om"></span></small></span><span class="verden-pil" aria-hidden="true">›</span></button>
      <button class="verden-knap tk-bland"><span class="sk-ikon">${BLAND}</span><span class="kort-tekst"><strong>Overrask mig</strong></span><span class="verden-pil" aria-hidden="true">›</span></button>
      <button class="verden-knap sk-alle"><span class="sk-ikon"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></span><span class="kort-tekst"><strong>Alle ${ANTAL} ture</strong></span><span class="verden-pil" aria-hidden="true">›</span></button></div>`;
    find('.sk-alle').addEventListener('click', () => document.querySelector('.tl-alle').click());
  }
  lys = FORLØB.map((f, i) => {
    const p = document.createElement('i');
    const a = ((ÅBNING / 2 + (i / (ANTAL - 1)) * (360 - ÅBNING)) * Math.PI) / 180;
    p.style.left = `${(50 + 47.7 * Math.sin(a)).toFixed(2)}%`;
    p.style.top = `${(50 - 47.7 * Math.cos(a)).toFixed(2)}%`;
    return p;
  });
  find('.tk-lys').append(...lys);
  find('.tk-start').addEventListener('click', start);
  find('.tk-bland').addEventListener('click', () => { lyd.klik(); overraskMig(); });
  return el;
}

// Kaldes, når menuen vises: en tur kan være taget siden sidst
export function startTureKort() {
  løb = null;
  åbner = false;
  // Også det, der stod tilbage, hvis man gik fra menuen, mens lyset løb
  el.classList.remove('løber', 'næsten', 'landet', 'åbner');
  find('.tk-tekst').removeAttribute('aria-busy');
  FORLØB.forEach((f, i) => lys[i].classList.toggle('taget', forløbTaget(f.id)));
  const sidst = sidstTagetForløb(FORLØB.map((f) => f.id));
  vis(sidst ? næsteTur(sidst, forløbTaget) : FORLØB[0], !sidst ? 'Start her' : alleTureTaget() ? 'Tag igen' : 'Næste tur');
}

export const alleTureTaget = () => FORLØB.every((f) => forløbTaget(f.id));

function vis(tur, lille) {
  vist = tur;
  skriv(tur, lille);
  lys.forEach((p, i) => { p.classList.toggle('nu', FORLØB[i] === tur); p.classList.remove('løb'); });
}

function skriv(tur, lille) {
  find('.tk-lille').textContent = lille;
  find('.tk-navn').textContent = tur.titel;
  find('.tk-om').textContent = `${verdenFor(tur).navn} · ${tur.trin.length} trin`;
}

// ---------- Billederne ----------
function hentBillede(id) {
  let b = billeder.get(id);
  if (!b) {
    b = new Image();
    b.alt = '';
    b.draggable = false;
    b.addEventListener('load', () => { if (!løb && vist.id === id) visBillede(id); });
    b.src = `billeder/ture/${id}.jpg`;
    billeder.set(id, b);
    find('.tk-billeder').append(b);
  }
  return b;
}

// Skifter kun til et billede, der er hentet, så portalen aldrig er tom undervejs
function visBillede(id) {
  const b = hentBillede(id);
  if (!b.complete || !b.naturalWidth) return;
  for (const x of billeder.values()) x.classList.toggle('vist', x === b);
}

// ---------- Start: man flyver ind gennem portalen ----------
function start() {
  if (løb || åbner) return; // turen er ikke valgt endnu
  lyd.klik();
  const { del, id } = vist;
  if (ROLIG) { åbnForløb(del, id); return; }
  åbner = 'flyver';
  el.classList.add('åbner');
  setTimeout(() => {
    if (!åbner) return;
    åbnForløb(del, id);
    åbner = 'henter';
  }, ÅBNER);
}

// ---------- "Overrask mig" ----------
// Vælger en tur med det samme og lader lyset løbe hen til den. fokus: flyt tastaturets fokus til Start bagefter
export function overraskMig(fokus = false) {
  if (løb || åbner) return;
  const alle = overraskBlandt(forløbTaget);
  const andre = alle.filter((f) => f !== vist); // ikke den, der allerede står i portalen
  const valg = andre.length ? andre : alle;
  const tur = valg[Math.floor(Math.random() * valg.length)];
  el.classList.remove('landet');
  if (ROLIG) { vis(tur, 'Overraskelse'); if (fokus) find('.tk-start').focus({ preventScroll: true }); return; }
  const fra = FORLØB.indexOf(vist);
  const skridt = ((FORLØB.indexOf(tur) - fra + ANTAL) % ANTAL) + ANTAL; // en omgang og hen til turen
  løb = { fra, skridt, n: 0, t: 0, tur, fokus };
  el.classList.add('løber');
  find('.tk-tekst').setAttribute('aria-busy', 'true'); // skærmlæseren får kun turen, lyset lander på
  lys[fra].classList.remove('nu');
  for (let j = 0; j <= LANGSOMT; j++) hentBillede(FORLØB[(fra + skridt - j) % ANTAL].id);
}

// Hvert billede fra ringens løkke. afstand: kortets afstand fra pladsen forrest (i kort)
export function opdaterTureKort(dt, afstand) {
  if (Math.abs(afstand) < 1.7 && !billeder.has(vist.id)) visBillede(vist.id); // kortet er på vej frem
  // Menuen står der stadig, og adressen er tom igen: man gik tilbage, før delen var hentet, eller den kunne ikke hentes
  if (åbner === 'henter' && !location.hash.slice(1)) {
    åbner = false;
    el.classList.remove('åbner');
  }
  if (!løb || Math.abs(afstand) > 0.6) return; // rouletten venter, til ringen er fremme
  løb.t += dt;
  const n = Math.round(løb.skridt * (1 - (1 - Math.min(1, løb.t / LØBETID)) ** 3)); // bremser hele vejen
  if (n === løb.n) return;
  lys[(løb.fra + løb.n) % ANTAL].classList.remove('løb');
  løb.n = n;
  const tur = FORLØB[(løb.fra + n) % ANTAL];
  lys[FORLØB.indexOf(tur)].classList.add('løb');
  lyd.tik();
  if (n >= løb.skridt) return lander();
  if (løb.skridt - n <= LANGSOMT) {
    el.classList.add('næsten');
    skriv(tur, 'Overrask mig');
    visBillede(tur.id);
  } else {
    const klar = [...billeder.values()].filter((b) => b.complete && b.naturalWidth && !b.classList.contains('vist'));
    if (klar.length && n % 2) for (const x of billeder.values()) x.classList.toggle('vist', x === klar[n % klar.length]);
  }
}

function lander() {
  const { tur, fokus } = løb;
  løb = null;
  el.classList.remove('løber', 'næsten');
  el.classList.add('landet');
  vis(tur, 'Overraskelse');
  visBillede(tur.id);
  find('.tk-tekst').removeAttribute('aria-busy');
  lyd.tændes();
  if (fokus) find('.tk-start').focus({ preventScroll: true });
  for (const [id, b] of billeder) if (id !== tur.id && !b.classList.contains('vist')) { b.remove(); billeder.delete(id); }
}

// Til testene (window.atomlabTest.karrusel.ture)
export const tureKortTest = () => ({ tur: vist.id, løber: Boolean(løb), billede: find('.tk-billeder .vist')?.getAttribute('src') ?? null, hentet: billeder.size });
