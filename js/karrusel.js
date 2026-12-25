// Menuen som en karrusel (docs/kode/menu.md, forslag B i docs/review-karrusel.md, jeres valg 23. december 2026).
// Hver verden er et rundt vindue med et billede, og vinduerne kredser om menuens atom på en skrå elektronbane (en ellipse).
// Verdenen forrest står i #menu[data-midt]. Kun den har et felt under ringen med navnet, en kort linje og delene som knapper
// (linkene i .menukort i index.html, flyttet ind). Naboerne viser kun billede og navn.
// Ringen drejer med en fjeder: den følger fingeren, tager farten med og falder blødt på plads.
// Den sidste verden, Ture, har ingen dele. Dens billede og knapper laves i js/turekort.js.
// Under ringen står en dok med verdenerne, så man kan hoppe direkte, og turlinjen (js/turlinje.js): den næste tur i verdenen
// forrest og "Alle ture" (med "Din fremgang" bag en fane).
// ✓ på delene og verdenerne sættes også her (startKarrusel).

import { lyd } from './lyd.js';
import { ROLIG, LAV_KVALITET, centrerVindue, passerTil } from './scene3d.js';
import { lavMenuBaggrund, startMenuBaggrund, stopMenuBaggrund, baggrundTest } from './menubaggrund.js';
import { VERDENER } from './skaerme.js';
import { givBoble, lavMenuboble, skjulBoble, skjulBobleI } from './menuboble.js';
import { lavGrafikvalg } from './grafikvalg.js';
import { alleTureTaget, lavTureBilleder, lavTureKnapper, opdaterTure, startTure, tureTest } from './turekort.js';
import { lavTurlinje, startTuren, startTurlinje, turlinjeVerden, ingenTureTaget, visTureDialog } from './turlinje.js';

// Verdenerne i ringens rækkefølge og deres dele står i skærmlisten (js/skaerme.js, 10a, og docs/plan-verdener.md).
// Biblioteket er et opslagsværk og står sidst.
export { VERDENER };
const START = 'vaerksted';
const NØGLE = 'atomlabSidsteDel';
const NOK_TRÆK = 0.25; // så langt (i kort) skal et roligt træk nå, før ringen går videre til næste verden
const SYNLIG = 1.6; // vinduer længere end dette (i kort) fra forreste plads er skjult: man ser tre
const SYNLIG_BRED = 2.6; // … og fem på en stor skærm (fra BRED px)
const BRED = 1600;
const FJEDER = 120; // fjederens stivhed, og dæmpningen giver et ganske lille sving
const DÆMPNING = 2 * Math.sqrt(FJEDER) * 0.9;
const TURE = VERDENER.findIndex((v) => v.id === 'ture');
const ELEKTRONER = [0, 2.3, 4.1]; // startvinkler for lysprikkerne på banen
const HALE = 9; // prikker i halen bag hver lysprik

let menu = null;
let ramme = null;
let kort = []; // verdenerne (.verden) i ringens rækkefølge
let vinduer = []; // … og deres dele i ringen: { vindue, rund, billede, navn, felt, ses, d }
let ikoner = [];
let dele = []; // delenes knapper (de gamle menukort) i verdenernes rækkefølge
let midt = -1;
let hentFremgang = () => ({});
let atomRadius = () => 1;
let svg = null;
let elektroner = [];
let geo = null; // banens mål: { cx, cy, rx, ry, D, bag, synlig } (i px inde i rammen, D er vinduet forrest)
let pos = 0; // ringens drejning (i kort), mål og fart
let mål = 0;
let fart = 0;
let træk = null; // et træk med finger eller mus i gang
let undertrykKlik = false;
let gikFra = -1; // verdenen, man gik fra menuen fra (-1: menuen har ikke været fremme, siden siden blev hentet)
let løkke = 0;
let sidstTid = 0;
let tid = 0;

// Husker den del, man sidst var i, så karrusellen starter dér
export function gemSidsteDel(id) {
  try { localStorage.setItem(NØGLE, id); } catch { /* ingen lagring */ }
}

function sidsteDel() {
  try { return localStorage.getItem(NØGLE); } catch { return null; }
}

const delAf = (k) => k.getAttribute('href').slice(1);
const verdenAf = (k) => k.dataset.verden;
const N = () => kort.length;
// Afstand i kort fra a til b den korteste vej rundt om ringen (-N/2 … N/2)
const rundt = (d) => ((((d + N() / 2) % N()) + N()) % N()) - N() / 2;
const iMål = () => ((Math.round(mål) % N()) + N()) % N(); // kortet, ringen er på vej til
const forrest = () => ((Math.round(pos) % N()) + N()) % N();

// Et lille ikon: verdenens (docken og listerne) eller en dels, kopieret fra dens knap
function verdenIkon(i) {
  const ikon = document.createElement('span');
  ikon.className = `kort-ikon ikon-v-${VERDENER[i].id}`;
  ikon.setAttribute('aria-hidden', 'true');
  return ikon;
}

function delIkon(a) {
  const ikon = a.querySelector('.kort-ikon').cloneNode(true);
  ikon.setAttribute('aria-hidden', 'true');
  return ikon;
}

// En verden: det runde vindue i ringen (billede og navn, kun for øjet, for docken har de samme navne som knapper) og feltet
// under ringen med navnet, linjen og delene (linkene i .menukort i index.html) som knapper
function lavVerden(v, bane) {
  const el = document.createElement('div');
  el.className = 'verden';
  el.dataset.verden = v.id;
  el.innerHTML = `<div class="verden-vindue" aria-hidden="true"><span class="verden-rund"><span class="verden-billede"></span></span><strong class="verden-navn">${v.navn}</strong></div>
    <div class="vi" role="group" aria-label="${v.navn}"><strong class="vi-navn">${v.navn}</strong><small class="vi-linje">${v.tekst}</small><div class="verden-dele"></div></div>`;
  const find = (s) => el.querySelector(s);
  const knapper = find('.verden-dele');
  if (v.id === 'ture') {
    find('.verden-rund').classList.add('verden-ture');
    find('.verden-rund').addEventListener('click', trykIPortalen);
    lavTureBilleder(find('.verden-billede'));
    knapper.append(...lavTureKnapper(visTureDialog));
  }
  for (const a of v.dele.map((id) => bane.querySelector(`a[href="#${id}"]`))) {
    a.classList.add('verden-knap');
    a.draggable = false;
    const pil = document.createElement('span');
    pil.className = 'verden-pil';
    pil.setAttribute('aria-hidden', 'true');
    pil.textContent = '›';
    a.append(pil);
    const linje = a.querySelector('.kort-tekst small'); // skjult på knappen, men står i boblen og læses op
    linje.id = `linje-${delAf(a)}`;
    a.setAttribute('aria-describedby', linje.id);
    givBoble(a, linje.textContent);
    knapper.append(a);
    dele.push(a);
  }
  vinduer.push({ vindue: find('.verden-vindue'), rund: find('.verden-rund'), billede: find('.verden-billede'), navn: find('.verden-navn'), felt: find('.vi'), ses: false, d: null });
  return el;
}

// Et tryk i Tures vindue forrest starter turen på turlinjens knap (jeres ønske 24. december 2026). Står det til siden, eller var det
// et træk, har lytteren på ramme taget klikket. Det andet klik i et dobbeltklik og et tryk, mens ringen er på vej videre, tæller ikke
function trykIPortalen(h) {
  if (iMål() === TURE && h.detail < 2) startTuren();
}

// Billedet hentes, første gang vinduet skal ses, og toner ind. Vinduet har sin plads og størrelse fra starten, så intet flytter sig
function hentBillede(i) {
  if (i === TURE || vinduer[i].billede.firstChild) return; // turenes billeder henter js/turekort.js
  const b = new Image();
  b.alt = '';
  b.draggable = false;
  b.addEventListener('load', () => b.classList.add('hentet'));
  b.src = `billeder/verdener/${VERDENER[i].id}.webp`;
  vinduer[i].billede.append(b);
}

export function lavKarrusel({ fremgang, radius }) {
  hentFremgang = fremgang;
  atomRadius = radius;
  menu = document.getElementById('menu');
  menu.classList.add('karrusel-tilstand');
  if (!LAV_KVALITET) menu.classList.add('karrusel-glas');
  // PRØVE (trin 1, docs/prompt-dock-stille.md): ?dok=2 viser den stilleste grad. Fjernes, når I har valgt
  menu.classList.toggle('dok-2', new URLSearchParams(location.search).get('dok') === '2');
  const bane = menu.querySelector('.menukort');
  lavMenuboble(menu);
  kort = VERDENER.map((v) => lavVerden(v, bane));
  bane.prepend(...kort);

  // Scenen: elektronbanen (SVG) og verdenerne
  ramme = document.createElement('div');
  ramme.className = 'karrusel';
  bane.before(ramme);
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('karrusel-bane');
  svg.setAttribute('aria-hidden', 'true');
  ramme.append(svg, bane);

  // Docken: verdenerne efter størrelse, og Biblioteket og Ture for sig efter en streg
  const under = document.createElement('div');
  under.className = 'menu-under';
  const dok = document.createElement('div');
  dok.className = 'menu-dok';
  dok.innerHTML = '<div class="menu-ikoner"></div>';
  const række = dok.querySelector('.menu-ikoner');
  const skille = document.createElement('span');
  skille.className = 'dok-skille';
  ikoner = kort.map((k, i) => {
    const knap = document.createElement('button');
    knap.className = 'menu-ikon';
    const navn = VERDENER[i].navn;
    knap.setAttribute('aria-label', navn);
    givBoble(knap, navn, 10);
    knap.dataset.verden = verdenAf(k);
    knap.append(verdenIkon(i));
    knap.addEventListener('click', () => gåTil(i));
    if (verdenAf(k) === 'biblioteket') række.append(skille);
    række.append(knap);
    return knap;
  });
  under.append(dok, lavTurlinje({ ikon: verdenIkon, visFremgang: tegnDinFremgang }));
  ramme.after(under);

  lavTræk();
  lavMenuBaggrund(VERDENER.map((v) => v.motiv), () => pos); // baggrunden skifter med verdenen forrest (K2, K4)

  // Tryk på en verden til siden drejer den frem. I verdenen forrest åbner knapperne delene. Efter et træk tæller "klikket" ikke.
  // stopPropagation: Tures knapper er ikke links, så deres egne lyttere må slet ikke få klikket
  ramme.addEventListener('click', (h) => {
    const k = h.target.closest('.verden');
    if (undertrykKlik) {
      undertrykKlik = false;
      h.preventDefault();
      h.stopPropagation();
      return;
    }
    const i = kort.indexOf(k);
    if (i >= 0 && i !== forrest()) {
      h.preventDefault();
      h.stopPropagation();
      gåTil(i);
    }
  }, true);

  // Musehjulet drejer ét kort ad gangen
  let sum = 0;
  let låstTil = 0;
  ramme.addEventListener('wheel', (h) => {
    h.preventDefault();
    if (h.timeStamp < låstTil) return;
    sum += Math.abs(h.deltaX) > Math.abs(h.deltaY) ? h.deltaX : h.deltaY;
    if (Math.abs(sum) > 30) {
      mål = Math.round(mål) + Math.sign(sum);
      sum = 0;
      låstTil = h.timeStamp + 380;
    }
  }, { passive: false });

  // Piletasterne drejer, når menuen er fremme, og ingen dialog er åben
  addEventListener('keydown', (h) => {
    if (menu.classList.contains('skjult') || document.querySelector('.overlag:not(.skjult)')) return;
    if (h.target.closest?.('input, textarea, select')) return;
    if (h.key !== 'ArrowLeft' && h.key !== 'ArrowRight') return;
    h.preventDefault();
    mål = Math.round(mål) + (h.key === 'ArrowRight' ? 1 : -1);
  });

  // Ny størrelse (fx tabletten drejes): banen og atomets plads regnes forfra
  new ResizeObserver(() => { if (!menu.classList.contains('skjult')) læg(); }).observe(ramme);

  // Dialogen med "Alle ture" og "Din fremgang" lukkes med Luk, et tryk udenfor eller Esc (Esc lukker alle dialoger, main.js)
  const dialog = document.getElementById('dinFremgang');
  dialog.addEventListener('click', (h) => {
    if (h.target === dialog || h.target.closest('[data-luk]')) dialog.classList.add('skjult');
  });
  // Menuens hjælp (?) med "Din fremgang" og "Om AtomLab" (E20, svar 2: de tre ting, menuen ikke kunne finde)
  const hjælp = document.getElementById('menuHjælp');
  document.getElementById('menuHjælpKnap').addEventListener('click', () => { lyd.klik(); hjælp.classList.remove('skjult'); });
  hjælp.addEventListener('click', (h) => {
    if (h.target === hjælp || h.target.closest('[data-luk]')) hjælp.classList.add('skjult');
  });
  document.getElementById('menuHjælpFremgang').addEventListener('click', () => {
    hjælp.classList.add('skjult');
    visTureDialog('fremgang');
  });
  lavGrafikvalg(); // kontakten for grafiktrinnene (Automatisk, Tablet, Normal, Høj)
}

// Træk med finger eller mus: ringen følger, og når man slipper, fortsætter den med farten og falder på plads
function lavTræk() {
  ramme.addEventListener('pointerdown', (h) => {
    undertrykKlik = false;
    if (h.button !== 0 || !geo) return;
    træk = { id: h.pointerId, x0: h.clientX, y0: h.clientY, pos0: pos, flyttet: false, prøver: [{ t: h.timeStamp, pos }] };
  });
  ramme.addEventListener('pointermove', (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    const dx = h.clientX - træk.x0;
    if (!træk.flyttet && Math.abs(dx) < 8) return;
    if (!træk.flyttet) {
      træk.flyttet = true;
      try { ramme.setPointerCapture(h.pointerId); } catch { /* fx et kunstigt træk i testene */ }
      ramme.classList.add('trækkes');
    }
    pos = træk.pos0 - dx / (geo.rx * 0.75);
    mål = pos;
    fart = 0;
    træk.prøver.push({ t: h.timeStamp, pos });
    while (træk.prøver.length > 2 && h.timeStamp - træk.prøver[0].t > 100) træk.prøver.shift();
  });
  const slip = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    if (træk.flyttet) {
      // Farten fra de sidste 100 ms. Holdt man stille før man slap, er der ingen fart.
      const nye = træk.prøver.filter((p) => h.timeStamp - p.t <= 100);
      const [a, b] = [nye[0], nye[nye.length - 1]];
      const v = nye.length > 1 && b.t > a.t ? ((b.pos - a.pos) / (b.t - a.t)) * 1000 : 0; // kort pr. sekund
      fart = Math.max(-12, Math.min(12, v));
      const kast = Math.max(-3, Math.min(3, fart * 0.2));
      // Et træk på en fjerdedel kort er nok til at gå ét kort videre. Trækker man længere, vinder det nærmeste kort
      const fra = Math.round(træk.pos0);
      const vej = pos + kast - fra;
      mål = fra + (Math.abs(vej) < NOK_TRÆK ? 0 : Math.sign(vej) * Math.max(1, Math.round(Math.abs(vej))));
      undertrykKlik = h.type === 'pointerup';
      ramme.classList.remove('trækkes');
    } else if (Math.abs(h.clientY - træk.y0) > 30) undertrykKlik = h.type === 'pointerup'; // et træk op eller ned er heller ikke et tryk
    træk = null;
  };
  ramme.addEventListener('pointerup', slip);
  ramme.addEventListener('pointercancel', slip);
}

// Kaldes fra startMenu (før atomet zoomes ind): banen lægges, og ringen starter på den verden, man gik fra (også Ture),
// og ellers på verdenen for den del, man sidst var i. Den dels knap har en svag glød og en lille prik.
export function startKarrusel() {
  const sidst = sidsteDel();
  let i = gikFra;
  if (i < 0) i = VERDENER.findIndex((v) => v.dele.includes(sidst));
  if (i < 0) i = VERDENER.findIndex((v) => v.dele.includes(START));
  // ✓ (klassen "klaret") på en del, der er klaret, og på en verden, når alle dens dele er klaret.
  const data = hentFremgang();
  const klaret = (id) => Boolean(data[id]) && data[id].løst === data[id].ialt;
  // En helt ny bruger (ingen opgaver, intet grundstof og ingen tur) får "Start her" på turlinjen
  const ny = ingenTureTaget() && Object.values(data).every((f) => f.slags === 'set' || f.løst === 0);
  for (const a of dele) {
    a.classList.toggle('sidst', delAf(a) === sidst);
    a.classList.toggle('klaret', klaret(delAf(a)));
  }
  VERDENER.forEach((v, j) => {
    const færdig = j === TURE ? alleTureTaget() : v.dele.every(klaret);
    kort[j].classList.toggle('klaret', færdig);
    ikoner[j].classList.toggle('klaret', færdig);
  });
  pos = mål = i;
  fart = 0;
  træk = null;
  midt = -1;
  startTure();
  startTurlinje(VERDENER[i].id, ny);
  læg();
  cancelAnimationFrame(løkke);
  sidstTid = 0;
  løkke = requestAnimationFrame(trin);
  startMenuBaggrund();
}

export function stopKarrusel() {
  gikFra = iMål();
  skjulBoble();
  cancelAnimationFrame(løkke);
  stopMenuBaggrund();
}

function gåTil(i) {
  mål = Math.round(pos) + rundt(i - Math.round(pos));
}

// Banens mål og atomets plads. Vinduet forrest står lige over sit navn, banen går op rundt om atomet, og atomet får et kvadratisk
// "vindue" (menuVindue) mellem toppen og vinduet forrest. På telefonen på langs er ringen i venstre halvdel, og feltet med navnet
// og delene er en kolonne til højre (stilguiden B15).
function læg() {
  const { width: W, height: H, left, top } = ramme.getBoundingClientRect();
  if (W < 10 || H < 10) return;
  const lav = innerHeight < 500;
  const højkant = innerHeight > innerWidth * 1.05;
  const lille = lav || (højkant && innerWidth <= 560); // telefonen
  // Alle felterne begynder i samme højde (det højestes), så navnet ikke hopper, når ringen drejer
  const felt = Math.max(...vinduer.map((v) => v.felt.offsetHeight));
  const bund = H - (lav ? 12 : felt + 8); // vinduets underkant
  const D = Math.round(Math.max(104, Math.min(bund * (højkant ? 0.44 : 0.47), højkant ? W * (lille ? 0.44 : 0.385) : W * 0.2, 340)));
  const cx = lav ? W * 0.27 : W / 2;
  const yF = bund - D / 2;
  const rx = lav ? W * 0.225 : højkant ? W * (lille ? 0.5 : 0.46) : Math.min(W * 0.36, bund * 1.05, 700);
  const ry = Math.max(24, Math.min(rx * (højkant ? 0.88 : 0.62), (yF - 8) / 2));
  const cy = yF - ry;
  ramme.style.setProperty('--D', `${D}px`);
  menu.style.setProperty('--felt', `${lav ? 0 : felt}px`); // også til skyggen bag feltet (style.css)
  geo = { cx, cy, rx, ry, D, bag: lille ? 5.5 : 4, synlig: innerWidth >= BRED ? SYNLIG_BRED : SYNLIG };

  // Atomet: så stort, der er plads til mellem toppen og vinduet, og lidt over banens midte
  const fri = yF - D / 2;
  const ay = cy - Math.min(D * 0.12, Math.max(0, cy - fri / 2));
  const A = Math.max(56, Math.min(2 * (ay - 2), 2.3 * (fri - ay), 1.7 * rx));
  const M = menu.getBoundingClientRect();
  Object.assign(document.getElementById('menuVindue').style, { left: `${left - M.left + cx - A / 2}px`, top: `${top - M.top + ay - A / 2}px`, width: `${A}px`, height: `${A}px` });
  centrerVindue();
  passerTil(atomRadius());

  tegnBanen(W, H);
  for (const v of vinduer) v.d = null; // alle vinduer tegnes forfra
  tegn(0);
}

function tegnBanen(W, H) {
  const { cx, cy, rx, ry } = geo;
  // Elektronbanen: en glødende ellipse, der er klar fortil og svag bagtil, og en svag stiplet ring udenom
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs>
    <linearGradient id="kbDybde" gradientUnits="userSpaceOnUse" x1="0" y1="${cy - ry}" x2="0" y2="${cy + ry}">
      <stop offset="0" stop-color="#7ff7ff" stop-opacity="0.06"/><stop offset="0.55" stop-color="#8fd8ff" stop-opacity="0.32"/><stop offset="1" stop-color="#c4f9ff" stop-opacity="0.95"/></linearGradient>
    <radialGradient id="kbGlimt"><stop offset="0" stop-color="#e6fdff" stop-opacity="0.95"/><stop offset="0.35" stop-color="#5fe3ff" stop-opacity="0.35"/><stop offset="1" stop-color="#5fe3ff" stop-opacity="0"/></radialGradient>
    <filter id="kbSlør" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#kbDybde)" stroke-width="7" filter="url(#kbSlør)" opacity="0.55"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#kbDybde)" stroke-width="1.3"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * 1.04}" ry="${ry * 1.04}" fill="none" stroke="url(#kbDybde)" stroke-width="0.6" opacity="0.35" stroke-dasharray="1 7"/>
    <g class="kb-elektroner"></g>`;
  const g = svg.querySelector('.kb-elektroner');
  const ns = 'http://www.w3.org/2000/svg';
  elektroner = ELEKTRONER.map((v0) => {
    const hale = [];
    for (let j = HALE; j >= 1; j--) {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('r', (1.6 * (1 - j / (HALE + 1)) + 0.4).toFixed(2));
      c.setAttribute('fill', '#bff8ff');
      g.append(c);
      hale.push({ c, j });
    }
    const glimt = document.createElementNS(ns, 'circle');
    glimt.setAttribute('r', '10');
    glimt.setAttribute('fill', 'url(#kbGlimt)');
    const kerne = document.createElementNS(ns, 'circle');
    kerne.setAttribute('r', '2.4');
    kerne.setAttribute('fill', '#fff');
    g.append(glimt, kerne);
    return { v: v0, hale, glimt, kerne };
  });
}

// Hvert billede: fjederen, vinduernes plads og lysprikkerne
function trin(t) {
  løkke = requestAnimationFrame(trin);
  const dt = sidstTid ? Math.min(0.05, (t - sidstTid) / 1000) : 0;
  sidstTid = t;
  tid += dt;
  if (!træk && ROLIG) {
    // "Reducer bevægelse": ringen står straks på plads uden fjeder
    pos = mål;
    fart = 0;
  } else if (!træk) {
    // Fjederen i små skridt, så den er stabil, også når et billede tager lang tid
    for (let s = 0; s < 4; s++) {
      const a = FJEDER * (mål - pos) - DÆMPNING * fart;
      fart += a * (dt / 4);
      pos += fart * (dt / 4);
    }
    if (Math.abs(mål - pos) < 1e-4 && Math.abs(fart) < 1e-3) { pos = mål; fart = 0; }
  }
  if (geo) opdaterTure(dt, Math.abs(rundt(TURE - pos)), geo.synlig);
  // Turlinjen følger den verden, ringen er på vej til (ikke dem, der suser forbi)
  turlinjeVerden(VERDENER[iMål()].id);
  tegn(dt);
}

function tegn(dt) {
  if (!geo) return;
  const { cx, cy, rx, ry } = geo;
  const svæv = !ROLIG;
  vinduer.forEach((v, i) => tegnVindue(v, i, svæv));
  const f = forrest();
  if (f !== midt) sætMidt(f);
  // Lysprikkerne glider langsomt rundt på banen (står stille ved "reducer bevægelse")
  for (const e of elektroner) {
    if (svæv) e.v += dt * 0.32;
    const sted = (v) => [cx + rx * Math.sin(v), cy + ry * Math.cos(v)];
    const [x, y] = sted(e.v);
    const dybde = (1 + Math.cos(e.v)) / 2;
    const lys = (0.3 + 0.7 * dybde).toFixed(3);
    for (const p of [e.glimt, e.kerne]) { p.setAttribute('cx', x.toFixed(1)); p.setAttribute('cy', y.toFixed(1)); p.setAttribute('opacity', lys); }
    for (const { c, j } of e.hale) {
      const [hx, hy] = sted(e.v - j * 0.035);
      c.setAttribute('cx', hx.toFixed(1));
      c.setAttribute('cy', hy.toFixed(1));
      c.setAttribute('opacity', (lys * 0.55 * (1 - j / (HALE + 1))).toFixed(3));
    }
  }
}

const mellem01 = (x) => Math.max(0, Math.min(1, x));

// Et vindues plads, størrelse og lys efter afstanden d (i kort) fra pladsen forrest. Står ringen stille, svæver det kun
function tegnVindue(v, i, svæv) {
  const { cx, cy, rx, ry, D, bag, synlig } = geo;
  const d = rundt(i - pos);
  const ad = Math.abs(d);
  const ses = ad <= synlig;
  if (ses !== v.ses) {
    v.ses = ses;
    v.vindue.style.visibility = ses ? 'visible' : 'hidden';
    if (ses) hentBillede(i);
  }
  if (!ses) return;
  const a = (d * 2 * Math.PI) / N();
  const y = cy + ry * Math.cos(a) + (svæv ? Math.sin(tid * 0.9 + i * 1.7) * 2.5 : 0);
  v.vindue.style.transform = `translate3d(${(cx + rx * Math.sin(a)).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  if (v.d === d) return;
  v.d = d;
  const dybde = (1 + Math.cos(a)) / 2; // 1 forrest, 0 bagest
  const s = 0.44 + 0.56 * dybde ** bag;
  v.vindue.style.zIndex = String(Math.round(dybde * 100));
  v.vindue.style.opacity = mellem01((synlig - ad) / 0.5).toFixed(3);
  v.rund.style.transform = `scale(${s.toFixed(4)})`;
  v.billede.style.opacity = (1 - 0.62 * (1 - dybde ** 2.2)).toFixed(3); // mørkere til siden og bagud
  // Navnet står under vinduet hos naboerne. Forrest står det i feltet, og de yderste af fem har intet
  v.navn.style.transform = `translate(-50%, ${((D / 2) * s + 7).toFixed(1)}px)`;
  v.navn.style.opacity = (mellem01((ad - 0.4) / 0.4) * mellem01((1.6 - ad) / 0.4)).toFixed(3);
}

function sætMidt(i) {
  if (midt >= 0) skjulBobleI(vinduer[midt].felt);
  midt = i;
  kort.forEach((k, j) => {
    k.classList.toggle('midt', j === i);
    vinduer[j].felt.inert = j !== i; // kun knapperne i feltet forrest kan nås med tabulatortasten og ses af en skærmlæser
  });
  ikoner.forEach((b, j) => b.classList.toggle('valgt', j === i));
  menu.dataset.midt = verdenAf(kort[i]);
}

// Adgang for testene (?test, docs/kode/testadgang.md)
export function testAdgang() {
  return { geo: () => geo, pos: () => pos, ture: tureTest, stille: () => pos === mål && fart === 0 && !træk, baggrund: baggrundTest, verdener: () => VERDENER.map((v) => ({ id: v.id, dele: [...v.dele] })) };
}

// "Din fremgang": tallene for hver del, som man selv åbner (i stedet for gule piller på alle kort). Fanen ved siden af
// "Alle ture" i dialogen #dinFremgang (js/turlinje.js), hvor turene står
const ENHED = { opgaver: 'opgaver', opdaget: 'opdaget', set: 'besøgt', ture: 'ture taget' };

function tegnDinFremgang() {
  const data = hentFremgang();
  const liste = document.getElementById('fremgangListe');
  liste.replaceChildren();
  let løste = 0;
  let opgaver = 0;
  VERDENER.forEach((v, i) => {
    const mine = v.dele.filter((id) => data[id]);
    if (!mine.length) return; // Biblioteket har ingen fremgang
    const hoved = document.createElement('li');
    hoved.className = 'fremgang-verden';
    hoved.dataset.verden = v.id;
    hoved.classList.toggle('færdig', kort[i].classList.contains('klaret'));
    const vIkon = document.createElement('span');
    vIkon.className = 'fremgang-ikon';
    vIkon.append(verdenIkon(i));
    const vNavn = document.createElement('span');
    vNavn.textContent = v.navn;
    hoved.append(vIkon, vNavn);
    liste.append(hoved);
    for (const id of mine) {
      const f = data[id];
      const k = dele.find((a) => delAf(a) === id);
      if (f.slags === 'opgaver') { løste += f.løst; opgaver += f.ialt; }
      const færdig = f.løst === f.ialt;
      const linje = document.createElement('li');
      linje.className = 'fremgang-linje';
      linje.classList.toggle('færdig', færdig);
      linje.dataset.del = id;
      const ikon = document.createElement('span');
      ikon.className = 'fremgang-ikon';
      ikon.append(delIkon(k));
      const navn = document.createElement('span');
      navn.className = 'fremgang-navn';
      navn.textContent = k.querySelector('.kort-tekst strong').textContent;
      const spor = document.createElement('span');
      spor.className = 'fremgang-spor';
      const fyld = document.createElement('span');
      fyld.className = 'fremgang-fyld';
      fyld.style.width = `${Math.round((100 * f.løst) / f.ialt)}%`;
      spor.append(fyld);
      const tal = document.createElement('span');
      tal.className = 'fremgang-tal';
      tal.textContent = `${færdig ? '✓ ' : ''}${f.løst} af ${f.ialt} ${ENHED[f.slags]}`;
      linje.append(ikon, navn, spor, tal);
      liste.append(linje);
    }
  });
  document.getElementById('fremgangIalt').textContent = `I alt ${løste} af ${opgaver} opgaver klaret ★`;
}
