// Ture i menuens ring (forslag B i docs/review-karrusel.md, jeres valg 23. december 2026): Vinduet viser et billede fra den næste tur,
// og turen selv står på turlinjens knap (js/turlinje.js). Feltet under ringen har "Overrask mig", "Alle ture" og "Din fremgang".
// "Overrask mig": Turenes billeder glider forbi vinduet, bremser og lander på en tur, man er klar til. Den starter aldrig af sig selv.
// Hvilken tur der foreslås, står i js/data/forloeb/liste.js. js/karrusel.js giver vinduet pladsen og hvert billede (opdaterTure).
// Billederne ligger i billeder/ture/<turens id>.jpg (KILDER.md) og hentes først, når de skal vises.

import { lyd } from './lyd.js';
import { ROLIG } from './scene3d.js';
import { forløbTaget, sidstTagetForløb } from './fremgang.js';
import { FORLØB, næsteTur, overraskBlandt } from './data/forloeb/liste.js';

const LØBETID = 3.6; // s fra trykket, til billedet står i midten
const SKRIDT = 18; // så mange billeder glider forbi. De bremser hele vejen, så de sidste kan ses hver for sig
const BREMS = 2.2; // 2 er en jævn bremse, og 3 kryber for længe til sidst
const FORSKELLIGE = 6; // så mange andre ture er med i løbet (de går igen), så der højst hentes syv billeder ad gangen
const GLIMT = 650; // ms. Kanten lyser kort op, når billedet står stille (.landet i style.css)

let rude = null; // vinduets billede (.verden-billede)
let vist = null; // turen i vinduet
let slags = ''; // "Næste tur", "Start her", "Tag igen" eller "Overraskelse" (står på turlinjens knap)
let løb = null; // "Overrask mig" i gang: { bånd (turenes id i den rækkefølge, de glider forbi), n, t, tur }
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
  stopLøb();
  const sidst = sidstTagetForløb(FORLØB.map((f) => f.id));
  vist = sidst ? næsteTur(sidst, forløbTaget) : FORLØB[0];
  slags = !sidst ? 'Start her' : alleTureTaget() ? 'Tag igen' : 'Næste tur';
  if (billeder.size) visBillede(vist.id);
}

export const alleTureTaget = () => FORLØB.every((f) => forløbTaget(f.id));

// Turen i vinduet til turlinjens knap. Mens billederne glider, er det stadig den forrige
export const tureVist = () => ({ tur: vist, slags, løber: Boolean(løb) });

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
    rude.append(b);
  }
  return b;
}

const klar = (b) => b.complete && b.naturalWidth > 0;
const visKun = (...b) => { for (const x of billeder.values()) x.classList.toggle('hentet', b.includes(x)); };

// Skifter kun til et billede, der er hentet, så vinduet aldrig er tomt undervejs
function visBillede(id) {
  const b = hentBillede(id);
  b.style.transform = '';
  if (klar(b)) visKun(b);
}

// ---------- "Overrask mig" ----------
// Vælger en tur med det samme og lader billederne glide hen til den
export function overraskMig() {
  if (løb) return;
  const alle = overraskBlandt(forløbTaget);
  const andre = alle.filter((f) => f !== vist); // ikke den, der allerede står i vinduet
  const valg = andre.length ? andre : alle;
  const tur = valg[Math.floor(Math.random() * valg.length)];
  if (ROLIG) { lander(tur); return; }
  for (const [id, b] of billeder) if (id !== vist.id) { b.remove(); billeder.delete(id); } // dem fra sidste gang
  const med = FORLØB.filter((f) => f !== tur && f !== vist).map((f) => [Math.random(), f.id]).sort((a, b) => a[0] - b[0]).slice(0, FORSKELLIGE).map((x) => x[1]);
  const bånd = [vist.id, ...Array.from({ length: SKRIDT - 1 }, (_, i) => med[i % FORSKELLIGE]), tur.id];
  løb = { bånd, n: 0, t: 0, tur };
  rude.classList.add('løber');
  rude.parentElement.classList.remove('landet');
  for (const id of [tur.id, ...med]) hentBillede(id);
}

// Hvert billede fra ringens løkke. afstand: vinduets afstand fra pladsen forrest (i kort). synlig: så langt væk kan det ses
export function opdaterTure(dt, afstand, synlig) {
  if (afstand < synlig + 0.1 && !billeder.has(vist.id)) visBillede(vist.id); // vinduet er på vej frem
  if (!løb || afstand > 0.6) return;
  løb.t += Math.max(0, dt); // browserens tidsstempel kan være lidt ældre end det forrige billedes
  const x = SKRIDT * (1 - (1 - Math.min(1, løb.t / LØBETID)) ** BREMS); // så mange billeder er båndet rykket
  if (løb.t >= LØBETID) {
    lander(løb.tur);
    lyd.tændes();
    rude.parentElement.classList.add('landet');
    setTimeout(() => rude.parentElement.classList.remove('landet'), GLIMT);
    return;
  }
  if (Math.round(x) !== løb.n) {
    løb.n = Math.round(x);
    lyd.tik();
  }
  // De to billeder, der er i vinduet nu: det ene er på vej ud til venstre, det næste kommer ind fra højre
  // (lige før slutningen bliver x afrundet til SKRIDT, men der er ikke noget billede efter det sidste)
  const i = Math.min(SKRIDT - 1, Math.floor(x));
  const [ud, ind] = [påBåndet(i), påBåndet(i + 1)];
  visKun(ud, ind);
  if (ud) ud.style.transform = ud === ind ? '' : `translateX(${((i - x) * 100).toFixed(2)}%)`;
  if (ind && ind !== ud) ind.style.transform = `translateX(${((i + 1 - x) * 100).toFixed(2)}%)`;
}

// Billedet på plads i på båndet. Er det ikke hentet, når det skal ind, får et andet pladsen, så vinduet ikke er tomt undervejs
function påBåndet(i) {
  const b = billeder.get(løb.bånd[i]);
  if (i === SKRIDT || i === 0 || klar(b)) return b;
  const andre = [...billeder.keys()].filter((id) => klar(billeder.get(id)));
  if (andre.length) løb.bånd[i] = andre[i % andre.length];
  return billeder.get(løb.bånd[i]);
}

// De andre billeder bliver, hvor de er (uden for vinduet), ellers står det forrige midt i vinduet, mens det toner ud
function stopLøb() {
  løb = null;
  rude.classList.remove('løber');
}

function lander(tur) {
  stopLøb();
  vist = tur;
  slags = 'Overraskelse';
  visBillede(tur.id);
}

// Til testene (window.atomlabTest.karrusel.ture)
export const tureTest = () => ({ tur: vist.id, slags, løber: Boolean(løb), billede: rude.querySelector('.hentet')?.getAttribute('src') ?? null, hentet: billeder.size });
