// Ture i menuens ring (forslag B i docs/review-karrusel.md, jeres valg 23. december 2026): Vinduet viser et billede fra den næste tur,
// og turen selv står på turlinjens knap (js/turlinje.js). Feltet under ringen har "Overrask mig", "Alle ture" og "Din fremgang".
// "Overrask mig": Billederne skifter og bremser og lander på en tur, man er klar til. Den starter aldrig af sig selv.
// Hvilken tur der foreslås, står i js/data/forloeb/liste.js. js/karrusel.js giver vinduet pladsen og hvert billede (opdaterTure).
// Billederne ligger i billeder/ture/<turens id>.jpg (KILDER.md) og hentes først, når de skal vises.

import { lyd } from './lyd.js';
import { ROLIG } from './scene3d.js';
import { forløbTaget, sidstTagetForløb } from './fremgang.js';
import { FORLØB, næsteTur, overraskBlandt } from './data/forloeb/liste.js';

const ANTAL = FORLØB.length;
const LØBETID = 3.4; // s. Billederne lander efter ca. tre fjerdedele, for de bremser hele vejen
const LANGSOMT = 7; // de sidste så mange skridt går så langsomt, at man kan nå at se turens eget billede
// Turenes billeder er lavet til den gamle portal, så disse seks er for lyse ved siden af de andre vinduer (rettes, når de beskæres igen)
const LYSE = new Set(['stenen-og-maanen', 'toner', 'ild3', 'land-med-huygens', 'staa-paa-maanerne', 'under-isen']);

let rude = null; // vinduets billede (.verden-billede)
let vist = null; // turen i vinduet
let slags = ''; // "Næste tur", "Start her", "Tag igen" eller "Overraskelse" (står på turlinjens knap)
let løb = null; // "Overrask mig" i gang: { fra, skridt, n, t, tur }
const billeder = new Map(); // turens id → <img> i vinduet

export function lavTureBilleder(el) {
  rude = el;
}

// Knapperne i feltet, i samme form som delene i de andre verdener. visDialog('ture' | 'fremgang') åbner listen (js/turlinje.js)
export function lavTureKnapper(visDialog) {
  const KNAPPER = [
    ['overrask', 'Overrask mig', overraskMig, 'M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c.8-1.5 1.7-2.5 3-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3'],
    ['ture', 'Alle ture', () => visDialog('ture'), 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01'],
    ['fremgang', 'Din fremgang', () => visDialog('fremgang'), 'M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z'],
  ];
  return KNAPPER.map(([id, navn, gør, streg]) => {
    const b = document.createElement('button');
    b.className = 'verden-knap';
    b.dataset.ture = id;
    b.innerHTML = `<span class="tk-ikon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${streg}"/></svg></span><span class="kort-tekst"><strong>${navn}</strong></span><span class="verden-pil" aria-hidden="true">›</span>`;
    b.addEventListener('click', () => { lyd.klik(); gør(); });
    return b;
  });
}

// Kaldes, når menuen vises: en tur kan være taget siden sidst. Et løb, man gik fra, er stoppet
export function startTure() {
  løb = null;
  rude.classList.remove('løber');
  const sidst = sidstTagetForløb(FORLØB.map((f) => f.id));
  vist = sidst ? næsteTur(sidst, forløbTaget) : FORLØB[0];
  slags = !sidst ? 'Start her' : alleTureTaget() ? 'Tag igen' : 'Næste tur';
  if (billeder.size) visBillede(vist.id);
}

export const alleTureTaget = () => FORLØB.every((f) => forløbTaget(f.id));

// Turen i vinduet til turlinjens knap. Mens billederne skifter, er det stadig den forrige
export const tureVist = () => ({ tur: vist, slags, løber: Boolean(løb) });

// ---------- Billederne ----------
function hentBillede(id) {
  let b = billeder.get(id);
  if (!b) {
    b = new Image();
    b.alt = '';
    b.draggable = false;
    b.classList.toggle('lys', LYSE.has(id));
    b.addEventListener('load', () => { if (!løb && vist.id === id) visBillede(id); });
    b.src = `billeder/ture/${id}.jpg`;
    billeder.set(id, b);
    rude.append(b);
  }
  return b;
}

const klar = (b) => b.complete && b.naturalWidth > 0;
const visKun = (b) => { for (const x of billeder.values()) x.classList.toggle('hentet', x === b); };

// Skifter kun til et billede, der er hentet, så vinduet aldrig er tomt undervejs
function visBillede(id) {
  const b = hentBillede(id);
  if (klar(b)) visKun(b);
}

// ---------- "Overrask mig" ----------
// Vælger en tur med det samme og lader billederne løbe hen til den
export function overraskMig() {
  if (løb) return;
  const alle = overraskBlandt(forløbTaget);
  const andre = alle.filter((f) => f !== vist); // ikke den, der allerede står i vinduet
  const valg = andre.length ? andre : alle;
  const tur = valg[Math.floor(Math.random() * valg.length)];
  if (ROLIG) { lander(tur); return; }
  const fra = FORLØB.indexOf(vist);
  const skridt = ((FORLØB.indexOf(tur) - fra + ANTAL) % ANTAL) + ANTAL; // en omgang gennem listen og hen til turen
  for (const [id, b] of billeder) if (id !== vist.id) { b.remove(); billeder.delete(id); } // dem fra sidste gang
  løb = { fra, skridt, n: 0, t: 0, tur };
  rude.classList.add('løber');
  for (let j = 0; j <= LANGSOMT; j++) hentBillede(FORLØB[(fra + skridt - j) % ANTAL].id);
}

// Hvert billede fra ringens løkke. afstand: vinduets afstand fra pladsen forrest (i kort). synlig: så langt væk kan det ses
export function opdaterTure(dt, afstand, synlig) {
  if (afstand < synlig + 0.1 && !billeder.has(vist.id)) visBillede(vist.id); // vinduet er på vej frem
  if (!løb || afstand > 0.6) return;
  løb.t += dt;
  const n = Math.round(løb.skridt * (1 - (1 - Math.min(1, løb.t / LØBETID)) ** 3)); // bremser hele vejen
  if (n === løb.n) return;
  løb.n = n;
  lyd.tik();
  if (n >= løb.skridt) {
    lander(løb.tur);
    lyd.tændes();
  } else if (løb.skridt - n <= LANGSOMT) {
    visBillede(FORLØB[(løb.fra + n) % ANTAL].id);
  } else {
    const andre = [...billeder.values()].filter((b) => klar(b) && !b.classList.contains('hentet'));
    if (andre.length && n % 2) visKun(andre[n % andre.length]);
  }
}

function lander(tur) {
  løb = null;
  rude.classList.remove('løber');
  vist = tur;
  slags = 'Overraskelse';
  visBillede(tur.id);
}

// Til testene (window.atomlabTest.karrusel.ture)
export const tureTest = () => ({ tur: vist.id, slags, løber: Boolean(løb), billede: rude.querySelector('.hentet')?.getAttribute('src') ?? null, hentet: billeder.size });
