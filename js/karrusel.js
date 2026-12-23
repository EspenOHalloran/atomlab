// Menuen som en karrusel (standard siden K3, 8. november 2026, se docs/plan-menu.md og docs/plan-verdener.md).
// Ringen har ét kort pr. verden (K4), og kortene kredser om menuens atom på en skrå elektronbane (en ellipse).
// Verdenen forrest står i #menu[data-midt]. Dens dele er knapper inde i kortet (de gamle menukort, flyttet ind),
// og en verden med kun én del åbner delen, når man trykker et sted på kortet.
// Ringen drejer med en fjeder: den følger fingeren, tager farten med og falder blødt på plads.
// Den sidste verden, Ture, har ingen dele, men sit eget kort (js/turekort.js).
// Under ringen står en dok med verdenerne, så man kan hoppe direkte, og turlinjen (js/turlinje.js): den næste tur i verdenen
// forrest, "Overrask mig" og "Alle ture" (med "Din fremgang" bag en fane).
// ✓ på delene og verdenerne sættes også her (startKarrusel).

import { lyd } from './lyd.js';
import { ROLIG, LAV_KVALITET, centrerVindue, passerTil } from './scene3d.js';
import { lavMenuBaggrund, startMenuBaggrund, stopMenuBaggrund, baggrundTest } from './menubaggrund.js';
import { VERDENER } from './skaerme.js';
import { lavGrafikvalg } from './grafikvalg.js';
import { alleTureTaget, lavTureKort, opdaterTureKort, overraskMig, startTureKort, tureKortTest } from './turekort.js';
import { lavTurlinje, startTurlinje, turlinjeVerden, ingenTureTaget, visTureDialog } from './turlinje.js';

// Verdenerne i ringens rækkefølge og deres dele står i skærmlisten (js/skaerme.js, 10a, og docs/plan-verdener.md).
// Biblioteket er et opslagsværk og står sidst.
export { VERDENER };
// SKITSE (kun på grenen claude/forsiden-b-skitse, merges ikke): ?skitse=b viser forslag B, runde vinduer på banen.
// &linje=0 uden den korte linje under navnet, &fem=1 med to vinduer mere længere bagude
const VALG = new URLSearchParams(location.search);
export const B = VALG.get('skitse') === 'b';
const SYNLIG_B = VALG.has('fem') ? 2.6 : 1.6;
const LINJE = { kerner: 'Smelt dem sammen, eller flæk dem', atomer: 'Byg dem selv, og mød de 118 grundstoffer', kemi: 'Atomer, der finder sammen, og ild', liv: 'Opskriften i dine celler', elektricitet: 'Batterier, farvet lys og magneter', rummet: 'Planeter, sorte huller og supernovaer', biblioteket: 'Ord, gåder og store opdagelser', ture: 'Bliv vist rundt, ét trin ad gangen' };
const OPSLAG = new Set(['biblioteket', 'ture']); // står uden for skalaen "atomkernen … universet"
const START = 'vaerksted';
const NØGLE = 'atomlabSidsteDel';
const NOK_TRÆK = 0.25; // så langt (i kort) skal et roligt træk nå, før ringen går videre til næste verden
const SYNLIG = 1.6; // kort længere end dette (i kort) fra forreste plads er skjult (de to bagerste står bag atomet)
const FJEDER = 120; // fjederens stivhed, og dæmpningen giver et ganske lille sving
const DÆMPNING = 2 * Math.sqrt(FJEDER) * 0.9;
const SNUR = FJEDER * 0.25; // blødere fjeder, når "Overrask mig" snurrer ringen hen til Ture (ca. 1,2 s for en hel omgang)
const TURE = VERDENER.findIndex((v) => v.id === 'ture');
const ATOM_OVER = 76; // så højt er atomet helst mindst, når det står over navnet "Ture" (px)
const PORTAL = 304; // portalens største diameter i px (mindre, hvor pladsen er lille, se læg)
const LUFT = 8; // mindst så meget luft mellem underteksten og kortene (px, kortene svæver 3,5 px op og ned)
const ELEKTRONER = [0, 2.3, 4.1]; // startvinkler for lysprikkerne på banen
const HALE = 9; // prikker i halen bag hver lysprik

let menu = null;
let ramme = null;
let kort = []; // verdenernes kort i ringen
let ikoner = [];
let dele = []; // delenes knapper (de gamle menukort) i verdenernes rækkefølge
let midt = -1;
let hentFremgang = () => ({});
let atomRadius = () => 1;
let svg = null;
let gulv = null;
let info = null; // B: navnet, linjen og delene for verdenen forrest (ét felt pr. verden oven i hinanden)
let elektroner = [];
let geo = null; // banens mål: { cx, cy, rx, ry, b, anker, løft, skub, top } (i px inde i rammen)
let atomPlads = null; // atomets vindue: midten og størrelsen, og det samme, når Ture står forrest (y2, D2)
let pos = 0; // ringens drejning (i kort), mål og fart
let mål = 0;
let fart = 0;
let snur = null; // målet, mens "Overrask mig" snurrer ringen
let træk = null; // et træk med finger eller mus i gang
let undertrykKlik = false;
let gikFra = -1; // kortet, man gik fra menuen fra (-1: menuen har ikke været fremme, siden siden blev hentet)
let løkke = 0;
let sidstTid = 0;
let tid = 0;
const sidsteFilter = new Map();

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

// Et lille ikon (det samme som på kortet, skaleret ned)
function lilleIkon(k) {
  const ikon = k.querySelector('.kort-ikon').cloneNode(true);
  ikon.setAttribute('aria-hidden', 'true');
  return ikon;
}

// Et verdenskort: ikon, navn og en linje, og delene (linkene i .menukort i index.html) som knapper. Har verdenen kun én del, dækker delens link hele kortet.
function lavVerden(v, bane) {
  const el = document.createElement('div');
  el.className = 'verden';
  el.dataset.verden = v.id;
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', v.navn);
  const links = v.dele.map((id) => bane.querySelector(`a[href="#${id}"]`)).filter(Boolean);
  const én = links.length === 1;
  el.classList.toggle('én-del', én);
  const ikon = document.createElement('span');
  ikon.className = `kort-ikon verden-ikon ikon-v-${v.id}`;
  ikon.setAttribute('aria-hidden', 'true');
  const tekst = document.createElement('span');
  tekst.className = 'verden-tekst';
  const navn = document.createElement('strong');
  navn.className = 'verden-navn';
  navn.textContent = v.navn;
  const linje = document.createElement('small');
  linje.textContent = én ? links[0].querySelector('.kort-tekst small').textContent : v.tekst;
  tekst.append(navn, linje);
  el.append(ikon, tekst);
  if (én) {
    // Hele kortet er et link til delen. Delens navn står nederst, så man kan se, hvad man åbner.
    const del = document.createElement('span');
    del.className = 'verden-del';
    del.setAttribute('aria-hidden', 'true');
    del.textContent = `${links[0].querySelector('.kort-tekst strong').textContent} ›`;
    el.append(del);
  }
  const knapper = document.createElement('div');
  knapper.className = 'verden-dele';
  for (const a of links) {
    a.classList.add('verden-knap');
    a.classList.toggle('verden-hel', én);
    a.draggable = false;
    const pil = document.createElement('span');
    pil.className = 'verden-pil';
    pil.setAttribute('aria-hidden', 'true');
    pil.textContent = '›';
    a.append(pil);
    knapper.append(a);
    dele.push(a);
  }
  el.append(knapper);
  return el;
}

// B: et rundt vindue på banen (billede og navn), og verdenens navn, linje og dele i feltet under ringen
function lavVindue(v, bane) {
  let el;
  const dele_ = document.createElement('div');
  dele_.className = 'verden-dele';
  if (v.id === 'ture') {
    el = lavTureKort(v, true);
    const ikon = (d) => `<span class="sk-ikon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></span>`;
    dele_.innerHTML = [['overrask', 'M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c1.8 0 3-1.3 4-3M14 9.5c.8-1.5 1.7-2.5 3-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3', 'Overrask mig'], ['ture', 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01', 'Alle ture'], ['fremgang', 'M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z', 'Din fremgang']]
      .map(([id, d, navn]) => `<button class="verden-knap" data-tk="${id}">${ikon(d)}<span class="kort-tekst"><strong>${navn}</strong></span><span class="verden-pil" aria-hidden="true">›</span></button>`).join('');
    dele_.addEventListener('click', (h) => {
      const id = h.target.closest('[data-tk]')?.dataset.tk;
      if (!id) return;
      lyd.klik();
      if (id === 'overrask') overraskMig(); else visTureDialog(id);
    });
  } else {
    const gammelt = lavVerden(v, bane); // knapperne med delenes links
    dele_.append(...gammelt.querySelectorAll('.verden-knap'));
    for (const a of dele_.children) a.classList.remove('verden-hel');
    el = document.createElement('div');
    el.className = 'verden';
    el.dataset.verden = v.id;
    el.innerHTML = `<span class="kort-ikon verden-ikon ikon-v-${v.id}" aria-hidden="true"></span><span class="rund"><img src="billeder/verdener/${v.id}.webp" alt="" draggable="false"><i class="mørk"></i></span><strong class="verden-navn">${v.navn}</strong>`;
  }
  const felt = document.createElement('div');
  felt.className = 'vi';
  felt.dataset.verden = v.id;
  felt.setAttribute('role', 'group');
  felt.setAttribute('aria-label', v.navn);
  felt.innerHTML = `<strong class="vi-navn">${v.navn}</strong>${VALG.get('linje') === '0' ? '' : `<small class="vi-linje">${LINJE[v.id]}</small>`}`;
  felt.append(dele_);
  info.append(felt);
  return el;
}

export function lavKarrusel({ fremgang, radius }) {
  hentFremgang = fremgang;
  atomRadius = radius;
  menu = document.getElementById('menu');
  menu.classList.add('karrusel-tilstand');
  if (B) { menu.classList.add('skitse-b'); info = document.createElement('div'); info.className = 'verden-info'; }
  if (!LAV_KVALITET) menu.classList.add('karrusel-glas');
  const bane = menu.querySelector('.menukort');
  // Verdenernes kort, med delenes links flyttet ind som knapper
  kort = VERDENER.map((v) => B ? lavVindue(v, bane) : (v.id === 'ture' ? lavTureKort(v) : lavVerden(v, bane)));
  bane.prepend(...kort);

  // Scenen: elektronbanen (SVG), et lys under kortet forrest og kortene
  ramme = document.createElement('div');
  ramme.className = 'karrusel';
  bane.before(ramme);
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('karrusel-bane');
  svg.setAttribute('aria-hidden', 'true');
  gulv = document.createElement('div');
  gulv.className = 'karrusel-gulv';
  ramme.append(svg, gulv, bane);
  if (B) ramme.append(info);

  // Docken: "atomkernen … universet" over delene efter størrelse (E20: ord i enderne, ikke pile, der læses som knapper),
  // og Ordbogen for sig
  const under = document.createElement('div');
  under.className = 'menu-under';
  const dok = document.createElement('div');
  dok.className = 'menu-dok';
  dok.innerHTML = '<div class="skala-tekst"><span>atomkernen</span><span>universet</span></div><div class="menu-ikoner"></div>';
  const række = dok.querySelector('.menu-ikoner');
  const skille = document.createElement('span');
  skille.className = 'dok-skille';
  ikoner = kort.map((k, i) => {
    const knap = document.createElement('button');
    knap.className = 'menu-ikon';
    const navn = VERDENER[i].navn;
    knap.setAttribute('aria-label', navn);
    knap.title = navn;
    knap.dataset.verden = verdenAf(k);
    knap.append(lilleIkon(k));
    knap.addEventListener('click', () => gåTil(i));
    if (OPSLAG.has(verdenAf(k)) && !skille.parentNode) række.append(skille);
    række.append(knap);
    return knap;
  });
  under.append(dok, lavTurlinje({ overrask, ikon: (i) => lilleIkon(kort[i]), visFremgang: tegnDinFremgang }));
  ramme.after(under);

  lavTræk();
  lavMenuBaggrund(VERDENER.map((v) => v.motiv), () => pos); // baggrunden skifter med verdenen forrest (K2, K4)

  // Tryk på en verden til siden drejer den frem. I verdenen forrest åbner knapperne delene. Efter et træk tæller "klikket" ikke.
  // stopPropagation: knapperne på Ture-kortet er ikke links, så deres egne lyttere må slet ikke få klikket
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
    træk = { id: h.pointerId, x0: h.clientX, pos0: pos, flyttet: false, prøver: [{ t: h.timeStamp, pos }] };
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
    }
    træk = null;
  };
  ramme.addEventListener('pointerup', slip);
  ramme.addEventListener('pointercancel', slip);
}

// Kaldes fra startMenu (før atomet zoomes ind): banen lægges, og ringen starter på det kort, man gik fra (også Ture),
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
  // Fund 10 i docs/eftersyn-ture-ux.md: Underteksten går ud, når man kommer igen, så atomet kan stå over kortet.
  // Fortryd: slet denne linje og reglen #menu.kommer-igen i style.css
  menu.classList.toggle('kommer-igen', !ny);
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
  snur = null;
  midt = -1;
  startTureKort();
  startTurlinje(VERDENER[i].id, ny);
  læg();
  tegn(0);
  cancelAnimationFrame(løkke);
  sidstTid = 0;
  løkke = requestAnimationFrame(trin);
  startMenuBaggrund();
}

export function stopKarrusel() {
  gikFra = iMål();
  cancelAnimationFrame(løkke);
  stopMenuBaggrund();
}

function gåTil(i) {
  mål = Math.round(pos) + rundt(i - Math.round(pos));
}

// "Overrask mig" på turlinjen: ringen snurrer en omgang og hen til Ture, hvor lyset løber rundt og finder turen
// (js/turekort.js). Med "reducer bevægelse" uden snurren. Drejer man selv ringen imens, stopper snurren.
function overrask(fokus) {
  overraskMig(fokus);
  const d = rundt(TURE - Math.round(pos));
  mål = Math.round(pos) + d + (ROLIG ? 0 : d < 0 ? -N() : N());
  snur = mål;
}

// Hvor stort et kort er ved vinklen a på banen: 1 forrest, 0,5 bagest
const skalaVed = (a) => 0.5 + 0.5 * Math.pow((1 + Math.cos(a)) / 2, 1.3);

// Banens mål og atomets plads. Kortet forrest står nederst i scenen, banen går op rundt om atomet,
// og atomet får et kvadratisk "vindue" (menuVindue), så det står midt i ringen i passende størrelse.
// Rager kortene op i underteksten (en ny bruger på en lav skærm), går den ud, og banen lægges igen med mere plads (lidt-plads i style.css).
function læg() {
  menu.classList.remove('lidt-plads');
  lægBanen();
  const tekst = menu.querySelector('.undertitel').getBoundingClientRect(); // 0 høj, når den er skjult (kommer-igen)
  if (!geo || !tekst.height || ramme.getBoundingClientRect().top + geo.top >= tekst.bottom + LUFT) return;
  menu.classList.add('lidt-plads');
  lægBanen();
}

function lægBanen() {
  if (B) return lægVinduer();
  const S = ramme.getBoundingClientRect();
  if (S.width < 10 || S.height < 10) return;
  const højkant = innerHeight > innerWidth * 1.05;
  const lav = innerHeight < 500;
  const b = kort[0].offsetWidth;
  // Alle verdenerne er lige høje (dem med knapper er højest), og en verden med én del står i midten af sit kort.
  // Ture-kortet har sin egen højde og må ikke gøre de andre højere
  const ture = kort[TURE];
  const andre = kort.filter((k) => k !== ture);
  for (const k of andre) k.style.minHeight = '';
  const h = Math.max(...andre.map((k) => k.offsetHeight));
  for (const k of andre) k.style.minHeight = `${h}px`;
  const rx = højkant ? Math.max(S.width * 0.45, b * 1.05) : Math.min(S.width * 0.34, 520);
  const anker = Math.min(40, h * 0.3); // kortet hænger i banen så langt under sin overkant
  const forTop = S.height - 14 - h; // kortets overkant forrest
  const yF = forTop + anker;
  // På højkant går banen højere op, så der ikke er tom plads mellem titlen og ringen (jeres runde på tabletten)
  const ry = Math.max(24, Math.min(rx * (højkant ? 0.88 : lav ? 0.22 : 0.3), (yF - S.height * 0.03) / 2));
  const cx = S.width / 2;
  const cy = yF - ry;
  // Portalen: så stor, der er plads til over knapperne. På tablet dækker den ikke kortene ved siden af, som glider lidt ud
  // mod kanten, når den er forrest (skub). På telefonen ligger de altid delvist bag kortet forrest, så dér følger den kortets bredde.
  const v1 = (2 * Math.PI) / N();
  const [sx, sb] = [rx * Math.sin(v1), (b / 2) * skalaVed(v1)];
  const skub = Math.max(0, Math.min(24, S.width / 2 - sx - sb - 4));
  const fri = 2 * (sx - sb + skub) - 6;
  const knapper = ture.querySelector('.tk-knapper').offsetHeight;
  // Over portalen er der plads til atomet (ATOM_OVER), undtagen på telefonen på langs. Er der lidt plads (en ny bruger på
  // tabletten på langs, hvor underteksten er fremme), bliver portalen ikke under 210 px, og atomet bliver mindre
  const højde = S.height - 14 - knapper;
  const portal = Math.min(PORTAL, fri >= b * 0.85 ? fri : b * 1.1, lav ? højde - 14 : Math.max(Math.min(210, højde - 26), højde - 21 - ATOM_OVER));
  ture.style.setProperty('--pd', `${Math.round(portal)}px`);
  const løft = ture.offsetHeight - h; // Ture-kortet står på samme bund som de andre, men når højere op (eller mindre højt)
  // Den øverste kant af kortene, når ringen står stille: kortet forrest eller dem ved siden af (inde i rammen)
  const top = Math.min(forTop, cy + ry * Math.cos(v1) - anker * skalaVed(v1));
  geo = { cx, cy, rx, ry, b, anker, løft, skub, top };
  for (const k of kort) k.style.transformOrigin = `50% ${anker + (k === ture ? løft : 0)}px`;

  // Atomet: lidt over banens midte på højkant, ellers i midten
  const ay = cy - (højkant ? 0.2 * ry : 0);
  let D = 2 * ry * (højkant ? 1.0 : 1.2);
  D = Math.min(D, 2 * (ay - 4), 1.8 * rx);
  D = Math.max(D, 60);
  // Når Ture står forrest, står atomet oven over navnet "Ture" (mindre, hvis der er lidt plads), så elektronerne ikke rammer
  // bogstaverne. Er der slet ikke plads (telefonen på langs), bliver det stående, og navnets mørke bund dækker (style.css)
  const plads = forTop - løft - 5;
  const D2 = lav ? D : Math.min(D, Math.max(24, plads - 2));
  const M = menu.getBoundingClientRect();
  atomPlads = { x: S.left - M.left + cx, y: S.top - M.top + ay, D, y2: S.top - M.top + (lav ? ay : Math.min(ay, plads - D2 / 2)), D2, nær: -1 };

  tegnBanen(S.width, S.height, cx, cy, rx, ry);
  Object.assign(gulv.style, { left: `${cx}px`, top: `${forTop + h + 4}px`, width: `${b * 1.3}px` });
  sidsteFilter.clear();
  tegn(0);
}

// B: Vinduet forrest står lige over navnet, banen går op rundt om atomet, og atomet får pladsen mellem toppen og vinduet.
// På telefonen på langs er ringen i venstre halvdel, og navnet og delene står i en kolonne til højre (stilguiden B15).
function lægVinduer() {
  const S = ramme.getBoundingClientRect();
  if (S.width < 10 || S.height < 10) return;
  const [W, H] = [S.width, S.height];
  const lav = innerHeight < 500;
  const højkant = innerHeight > innerWidth * 1.05;
  const lille = lav || (højkant && innerWidth <= 560);
  const bund = H - (lav ? 12 : info.offsetHeight + 8); // vinduets underkant
  const D = Math.round(Math.max(104, Math.min(bund * (højkant ? 0.44 : 0.47), højkant ? W * (lille ? 0.44 : 0.385) : W * 0.2, 340)));
  const cx = lav ? W * 0.27 : W / 2;
  const yF = bund - D / 2;
  const rx = lav ? W * 0.225 : højkant ? W * (lille ? 0.5 : 0.46) : Math.min(W * 0.36, bund * 1.05, 700);
  const ry = Math.max(24, Math.min(rx * (højkant ? 0.88 : 0.62), (yF - 8) / 2));
  const cy = yF - ry;
  const fri = yF - D / 2; // atomets plads: fra toppen til vinduets overkant
  const ay = cy - Math.min(D * 0.12, Math.max(0, cy - fri / 2));
  const A = Math.max(56, Math.min(2 * (ay - 2), 2.3 * (fri - ay), 1.7 * rx));
  ramme.style.setProperty('--D', `${D}px`);
  geo = { cx, cy, rx, ry, b: D, anker: 0, løft: 0, skub: 0, top: 0, D, bag: lille ? 5.5 : 4 };
  const M = menu.getBoundingClientRect();
  const y = S.top - M.top + ay;
  atomPlads = { x: S.left - M.left + cx, y, D: A, y2: y, D2: A, nær: -1 };
  tegnBanen(W, H, cx, cy, rx, ry);
  sidsteFilter.clear();
  tegn(0);
}

function tegnBanen(W, H, cx, cy, rx, ry) {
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

// Atomets vindue: glider mellem sin plads i ringen (nær = 0) og pladsen over navnet "Ture" (nær = 1)
function sætAtom(nær) {
  if (!atomPlads || atomPlads.nær === nær) return;
  const { x, y, D, y2, D2 } = atomPlads;
  atomPlads.nær = nær;
  const d = D + (D2 - D) * nær;
  Object.assign(document.getElementById('menuVindue').style, { left: `${x - d / 2}px`, top: `${y + (y2 - y) * nær - d / 2}px`, width: `${d}px`, height: `${d}px` });
  centrerVindue();
  passerTil(atomRadius());
}

// Hvert billede: fjederen, kortenes plads og lysprikkerne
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
    const [stiv, dæmp] = snur === mål ? [SNUR, DÆMPNING / 2] : [FJEDER, DÆMPNING];
    for (let s = 0; s < 4; s++) {
      const a = stiv * (mål - pos) - dæmp * fart;
      fart += a * (dt / 4);
      pos += fart * (dt / 4);
    }
    if (Math.abs(mål - pos) < 1e-4 && Math.abs(fart) < 1e-3) { pos = mål; fart = 0; }
  }
  if (snur != null && (snur !== mål || Math.abs(mål - pos) < 0.05)) snur = null; // fremme, eller man drejede selv
  opdaterTureKort(dt, rundt(TURE - pos));
  // Turlinjen følger den verden, ringen er på vej til (ikke dem, der suser forbi)
  turlinjeVerden(VERDENER[iMål()].id);
  tegn(dt);
}

function tegn(dt) {
  if (!geo) return;
  const { cx, cy, rx, ry, b, anker, løft, skub } = geo;
  const skridt = (2 * Math.PI) / N();
  const svæv = !ROLIG;
  const nær = Math.max(0, 1 - Math.abs(rundt(TURE - pos))); // 1, når Ture står forrest
  sætAtom(nær);
  if (B) tegnVinduer(svæv); else kort.forEach((k, i) => {
    const d = rundt(i - pos);
    const ad = Math.abs(d);
    if (ad > SYNLIG) {
      if (k.style.visibility !== 'hidden') k.style.visibility = 'hidden';
      return;
    }
    if (k.style.visibility === 'hidden') k.style.visibility = '';
    const a = d * skridt;
    const dybde = (1 + Math.cos(a)) / 2; // 1 forrest, 0 bagest
    const skala = skalaVed(a);
    const x = cx + rx * Math.sin(a) + (i === TURE ? 0 : Math.sign(d) * skub * nær);
    const y = cy + ry * Math.cos(a) - (i === TURE ? løft : 0) + (svæv ? Math.sin(tid * 0.9 + i * 1.7) * 3.5 : 0);
    k.style.transform = `translate3d(${(x - b / 2).toFixed(1)}px, ${(y - anker).toFixed(1)}px, 0) scale(${skala.toFixed(4)})`;
    k.style.zIndex = String(Math.round(dybde * 100));
    k.style.opacity = ad > SYNLIG - 0.6 ? ((SYNLIG - ad) / 0.6).toFixed(3) : '';
    // Kortene til siden er mørkere (og slørede på pc). Filteret skiftes kun, når det ændrer sig synligt.
    const lys = Math.round((0.35 + 0.65 * Math.pow(dybde, 1.4)) * 50) / 50;
    const slør = !LAV_KVALITET && dybde < 0.8 ? Math.round((0.8 - dybde) * 1.6 * 10) / 10 : 0;
    const filter = lys >= 1 ? '' : `brightness(${lys})${slør ? ` blur(${slør}px)` : ''}`;
    if (sidsteFilter.get(k) !== filter) {
      sidsteFilter.set(k, filter);
      k.style.filter = filter;
    }
  });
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

// B: vinduernes plads, størrelse og lys. Kun billede og navn; vinduet forrest har sit navn i feltet under ringen
function tegnVinduer(svæv) {
  const { cx, cy, rx, ry, D, bag } = geo;
  const mellem = (x) => Math.max(0, Math.min(1, x));
  kort.forEach((k, i) => {
    const d = rundt(i - pos);
    const ad = Math.abs(d);
    k.style.visibility = ad > SYNLIG_B ? 'hidden' : '';
    if (ad > SYNLIG_B) return;
    const a = (d * 2 * Math.PI) / N();
    const dybde = (1 + Math.cos(a)) / 2;
    const s = 0.44 + 0.56 * dybde ** bag;
    const y = cy + ry * Math.cos(a) + (svæv ? Math.sin(tid * 0.9 + i * 1.7) * 2.5 : 0);
    k.style.transform = `translate3d(${(cx + rx * Math.sin(a)).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    k.style.zIndex = String(Math.round(dybde * 100));
    k.style.opacity = mellem((SYNLIG_B - ad) / 0.5).toFixed(3);
    k.style.setProperty('--s', s.toFixed(4));
    k.style.setProperty('--ned', `${((D / 2) * s + 7).toFixed(1)}px`);
    k.style.setProperty('--navn', (mellem((ad - 0.4) / 0.4) * mellem((1.6 - ad) / 0.4)).toFixed(3));
    k.style.setProperty('--mørk', (0.62 * (1 - dybde ** 2.2)).toFixed(3));
  });
}

function sætMidt(i) {
  midt = i;
  kort.forEach((k, j) => {
    k.classList.toggle('midt', j === i);
    // Kun delene (og knapperne på Ture-kortet) i verdenen forrest kan nås med tabulatortasten
    for (const a of k.querySelectorAll('.verden-knap, .tk-knapper button')) {
      if (j === i) a.removeAttribute('tabindex');
      else a.tabIndex = -1;
    }
  });
  if (B) [...info.children].forEach((f, j) => {
    f.classList.toggle('midt', j === i);
    f.inert = j !== i;
  });
  ikoner.forEach((b, j) => b.classList.toggle('valgt', j === i));
  menu.dataset.midt = verdenAf(kort[i]);
}

// Adgang for testene (?test, docs/kode/testadgang.md)
export function testAdgang() {
  return { geo: () => geo, pos: () => pos, ture: tureKortTest, stille: () => pos === mål && fart === 0 && !træk, baggrund: baggrundTest, verdener: () => VERDENER.map((v) => ({ id: v.id, dele: [...v.dele] })) };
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
    vIkon.append(lilleIkon(kort[i]));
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
      ikon.append(lilleIkon(k));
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
