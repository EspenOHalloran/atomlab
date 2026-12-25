// Kvantefysik (#kvante): en egen del i verdenen Atomer (docs/drejebog-kvantefysik.md med rettelserne i
// docs/fable/E7-kvantefysik-noter.md). Laboratoriet er bænken med dobbeltspalten: Skyd med kugler, bølger i vand,
// elektroner eller lys mod en væg med to sprækker, luk en sprække, og tænd måleren. Tegningen står i js/kvante/baenk.js,
// modellen og teksterne i js/data/kvante.js.
// "Skyd" virker, mens knappen holdes nede, og det går hurtigere og hurtigere. Et tryk på en sprække i billedet lukker
// eller åbner den. Turen "Prikker bliver til striber" (Forløb-klodsen, teksterne i js/data/forloeb/kvante.js) starter
// af sig selv første gang.
// Scenen "Bakken" (forløb 3 "Gennem bakken", js/kvante-bakke.js) står i samme del: Listen øverst i venstre panel skifter
// mellem bænken og bakken (en toning, stilguiden A10), og så får bakken opdateringen, skiltet og panelerne. Scenen
// "Strengen og trappen" (forløb 2 "Atomets toner", js/kvante-toner.js, T1) skiftes til på samme måde. Scenen "Kuglen"
// (forløb 4 "Pilen på kuglen", js/kvante-kugle.js) hentes først med import(), når den skal bruges.
// Scenen "Låsen" (forløb 5, js/kvante-laas.js) hentes på samme måde og ses kun med ?laas i adressen, til turen er hel (L2, stilguiden A9).

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { lavKontakt } from './kontakt.js';
import { HVORFOR } from './data/hvorfor.js';
import { tagVentForløb, tagVentKvante } from './gaa.js';
import { startForløb, stopForløb, starterSelv, forløbVenter, forløbRørt, forløbFokus, forløbTest, lavTurKnap, kørerForløb } from './forloeb.js';
import { sætOrdTilOrdbog } from './ordforklaring.js';
import { lukHvorfor } from './lag.js';
import { øvelse } from './paneler.js';
import { STRIBER } from './data/forloeb/kvante.js';
import { BAKKEN } from './data/forloeb/kvante-bakken.js';
import { TONER } from './data/forloeb/kvante-toner.js';
import { KUGLEN } from './data/forloeb/kvante-kuglen.js';
import { LÅSEN } from './data/forloeb/kvante-laasen.js';
import {
  STANDARD, GRÆNSER, SLAGS, SPRÆKKER, STRIBE_Y, SPRÆKKE_HØJDE, kugleForstørrelse, PANEL, PRIKKER, SKYDER, KVANTE_KORT,
  bølgelængde, nanometer, lysFarve, åbneSprækker, lavFordeling, tilfældig, histogram, toppe, mørkeStriber, panelNøgle, talTekst,
  mørktSted, RING_HALV, STØRRE, kugleSlags, kvanteSlags, pulsTid, målerTekst, skiltTekst, tælTekst, ringTekst, stilleSted, FORKLAR, visning, L, BAG_HALV,
} from './data/kvante.js';
import { lavBænk, KILDE_Y, VÆG_HØJDE } from './kvante/baenk.js';
import { lavSkilt } from './kvante/skilt.js';
import { lavBakkeDel } from './kvante-bakke.js';
import { lavTonerDel } from './kvante-toner.js';
import * as fremgang from './fremgang.js';
import { visSti } from './sti.js';

const $ = (id) => document.getElementById(id);
const FARVE = { elektroner: [0.45, 0.9, 1.4], kugler: [1.1, 1.1, 1.15], molekyle: [1.4, 0.75, 0.3], klump: [1.45, 1.2, 0.35], fodbold: [1.15, 1.15, 1.15] };
const SET_FARVE = [1.55, 1.2, 0.42]; // "Målerens lys" skruet ned: prikkerne, måleren så, får lampens farve
const BØLGE_SKÆR = [0.3, 0.75, 1.0]; // "Vis bølgen": bølgepakkens farve for elektroner, molekyler og klumper (lys har sin egen farve)
const HØJST_PR_SEK = 450; // elektroner pr. sekund, når knappen har været holdt nede længe
const FLYVETID = 0.12; // s fra kilden blinker, til prikken tændes (elektronen tegnes ikke på vej)

let bænk = null;
let skilt = null; // skiltet øverst i midten af scenen: hvad der sendes nu, og hvor mange der er landet
let aktiv = false;
const v = { slags: 'elektroner', sprækker: 'begge', måler: false, d: STANDARD.d, a: STANDARD.a, fart: STANDARD.fart, farve: STANDARD.farve, bølgen: false, syn: STANDARD.syn };
let fordeling = null; // tabellen, prikkerne trækkes fra uden måler (laves igen, når noget ændres)
let fordelingSet = null; // og for elektroner, måleren så (ingen striber)
let rng = tilfældig(1);
let holder = false; // "Skyd" holdes nede
let holdTid = 0;
let rest = 0; // brøkdelen af et skud, der er til gode
let kø = 0; // skud, programmet selv skyder (fx i turen)
let køFart = 60;
let selvMål = 0; // programmet holder selv "Skyd" nede, til så mange er landet (turen og "Vis mig")
let fingerHolder = false; // "Skyd" i turens linje holdes nede med en finger eller musen
let påVej = []; // { tid, z, y, lampe }: elektroner, der lander om lidt
let målerKontakt = null;
let bølgeKontakt = null;
let panelTegnet = '';
let panelTid = 0;
let størrelse = '';
let lysNu = [1, 1, 1]; // fotonernes farve (regnes, når farven ændres)
let størst = 'molekyle'; // den sidste valgte under "Større …" (knappen vælger den igen)
let målt = [0, 0]; // elektroner, måleren fandt ved den venstre og den højre sprække (tælleren over væggen)
let ikkeSet = 0; // elektroner, måleren ikke så (når "Målerens lys" er skruet ned)
let sete = []; // for hver landet prik: så måleren den? (til testen, i samme rækkefølge som bænk.zer())
let serie = 0; // skud, der venter på, at bølgepakken foran er nået forbi bagvæggen ("Skyd én" i turens trin 6)
const stråle = new THREE.Raycaster();
// Scenerne i delen: bænken (forløb 1), strengen og trappen (forløb 2) og bakken (forløb 3). Listen øverst i venstre panel
// skifter mellem dem.
const VIS_LÅSEN = new URLSearchParams(location.search).has('laas');
const SCENER = ['baenk', 'toner', 'bakke', 'kugle', ...(VIS_LÅSEN ? ['laas'] : [])];
const STI = { baenk: 'Prikker bliver til striber', toner: 'Atomets toner', bakke: 'Gennem bakken', kugle: 'Pilen på kuglen', laas: 'Låsen, alle kan smække' };
const TITLER = { baenk: 'Bænken med de to sprækker', toner: 'Strengen og trappen: hvorfor atomet har trin', bakke: 'Bakken: kan en partikel komme om på den anden side?', kugle: 'Kuglen: hvad er en qubit?', laas: 'Låsen: hvordan sender man en hemmelighed?' };
const TONING = 260; // ms for hver halvdel af toningen mellem scenerne (som i Ild)
let scene = 'baenk';
let bakkeDel = null;
let tonerDel = null;
let kugleDel = null; // hentes af HENT
let låsDel = null;
// Den scenes del, der ikke er bænken (bakken, strengen og trappen, kuglen eller låsen), ellers null
const andenDel = (id) => (id === 'bakke' ? bakkeDel : id === 'toner' ? tonerDel : id === 'kugle' ? kugleDel : id === 'laas' ? låsDel : null);
// De scener, hvis fil hentes første gang, de skal bruges
const HENT = {
  kugle: async () => { const { lavKugleDel } = await import('./kvante-kugle.js'); kugleDel ??= lavKugleDel({ vindue: $('kvanteVindue'), skilt, efterTur: () => visTure() }); },
  laas: async () => { const { lavLåsDel } = await import('./kvante-laas.js'); låsDel ??= lavLåsDel({ vindue: $('kvanteVindue'), skilt, efterTur: () => visTure() }); },
};
let skiftNr = 0;
let toningTimer = null;

export function lav() {
  bænk = lavBænk();
  bænk.vis(false);
  verden.scene.add(bænk.gruppe);
  skilt = lavSkilt($('kvanteVindue'));
  // "Tryk på vandet" over ringen på vandet (bølger i vand, før bølgerne er startet)
  const peg = document.createElement('p');
  peg.className = 'kv-peg';
  peg.id = 'kvPeg';
  peg.hidden = true;
  peg.textContent = 'Tryk på vandet';
  $('kvanteVindue').append(peg);
  // Bølge eller prik: to mærker langs bænkens forkant, under vejen og under bagvæggen (rettelse 7 efter prøven)
  for (const hvor of ['vej', 'bag']) {
    const el = document.createElement('p');
    el.className = `kv-vis ${hvor}`;
    el.dataset.vis = hvor;
    el.hidden = true;
    el.innerHTML = '<i aria-hidden="true"></i><span></span>';
    $('kvanteVindue').append(el);
  }
  // De to skilte på vandet, når bølgerne er nået bagvæggen: "Top møder top" og "Top møder dal" (rettelse 3 efter prøven)
  for (const f of FORKLAR) {
    const el = document.createElement('p');
    el.className = `kv-forklar ${f.id}`;
    el.dataset.forklar = f.id;
    el.hidden = true;
    el.innerHTML = '<b></b><small></small>';
    el.querySelector('b').textContent = f.titel;
    el.querySelector('small').textContent = f.tekst;
    $('kvanteVindue').append(el);
  }
  const måltSkilt = document.createElement('p');
  måltSkilt.className = 'kv-målt';
  måltSkilt.id = 'kvMålt';
  måltSkilt.hidden = true;
  måltSkilt.innerHTML = '<span></span><strong></strong>';
  $('kvanteVindue').append(måltSkilt);
  // Toningen mellem bænken og bakken, og bakken selv (js/kvante-bakke.js)
  const toning = document.createElement('div');
  toning.className = 'fl-toning';
  toning.id = 'kvToning';
  $('kvanteVindue').append(toning);
  // Bakkens tur (B2) har sin egen DEL i js/kvante-bakke.js. Når den slutter, får listen ✓, og startStriber
  // er dens "Næste tur", når det er bænkens.
  bakkeDel = lavBakkeDel({
    vindue: $('kvanteVindue'), skilt, ikoner: IKON, efterTur: () => visTure(),
    startStriber: () => startTur(),
  });
  // Tonernes tur (T3) har også sin egen DEL (js/kvante-toner.js), og startBakken er dens "Næste tur"
  tonerDel = lavTonerDel({
    vindue: $('kvanteVindue'), skilt, efterTur: () => visTure(),
    startBakken: () => startAndenTur('bakke'),
  });
  for (const b of document.querySelectorAll('[data-kv-scene]')) {
    b.addEventListener('click', () => {
      if (b.dataset.kvScene === scene) return;
      lyd.klik();
      // En tur, der kører, slutter (hver scene har sin egen tur)
      if (kørerForløb()) stopForløb();
      vælgScene(b.dataset.kvScene);
    });
  }

  for (const b of document.querySelectorAll('[data-kv-slags]')) b.addEventListener('click', () => { lyd.klik(); vælgSlags(b.dataset.kvSlags); });
  $('kvStørre').addEventListener('click', () => { lyd.klik(); vælgSlags(størst); });
  for (const b of document.querySelectorAll('[data-kv-spraekker]')) b.addEventListener('click', () => { lyd.klik(); sætSprækker(b.dataset.kvSpraekker); });
  $('kvAfstand').addEventListener('input', (h) => sæt({ d: skala(h.target.value, GRÆNSER.d) }));
  $('kvBredde').addEventListener('input', (h) => sæt({ a: skala(h.target.value, GRÆNSER.a) }));
  $('kvFart').addEventListener('input', (h) => sæt(v.slags === 'lys' ? { farve: h.target.value / 100 } : { fart: h.target.value / 100 }));
  $('kvLys').addEventListener('input', (h) => sæt({ syn: h.target.value / 100 }));
  målerKontakt = lavKontakt($('kvMåler'));
  målerKontakt.knap.addEventListener('click', () => { lyd.klik(); sætMåler(!v.måler); });
  bølgeKontakt = lavKontakt($('kvBølgen'));
  bølgeKontakt.knap.addEventListener('click', () => {
    lyd.klik();
    sæt({ bølgen: !v.bølgen });
    if (v.bølgen) skud(); // man ser bølgen med det samme
  });
  $('kvForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  lavSkydKnap($('kvSkyd'));
  $('kvanteHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpKvante').classList.remove('skjult'); });
  hvorforBænk();
  lavTryk();
  lavTurSkyd();
  const TUR_SCENE = { [BAKKEN.id]: 'bakke', [TONER.id]: 'toner', [KUGLEN.id]: 'kugle', [LÅSEN.id]: 'laas' };
  lavTurKnap($('kvante'), [STRIBER, TONER, BAKKEN, KUGLEN, ...(VIS_LÅSEN ? [LÅSEN] : [])], (t) => (TUR_SCENE[t.id] ? startAndenTur(TUR_SCENE[t.id]) : startTur()));
  if (VIS_LÅSEN) document.querySelector('[data-kv-scene="laas"]').hidden = false;
  // Når 3D-billedet får en ny størrelse (fx tabletten vendes), stilles kameraet igen (for den scene, der er fremme)
  new ResizeObserver(() => {
    const r = $('kvanteVindue').getBoundingClientRect();
    const ny = `${Math.round(r.width / 40)}x${Math.round(r.height / 40)}`;
    if (!aktiv || ny === størrelse) return;
    størrelse = ny;
    requestAnimationFrame(() => aktiv && (andenDel(scene) ? andenDel(scene).kamera() : kamera()));
  }).observe($('kvanteVindue'));
}

const hvorforBænk = () => { $('kvHvorfor').innerHTML = KVANTE_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join(''); };

// Kameraets grænser på bænken: Det må ikke komme under bordet, men gerne se ned på vandet
function bænkStyring() {
  verden.styring.autoRotate = false;
  begrænsDrejning({ vandret: 0.7, lodret: 1 });
  verden.styring.minPolarAngle = 0.32;
  verden.styring.maxPolarAngle = Math.PI / 2 - 0.06;
}

// ---------- Scenerne: bænken og bakken ----------
// Skifter scene med en kort toning (straks: uden). efter() kaldes, når den nye scene er fremme (fx at starte turen).
// Første gang man kommer til bakken (ikke taget og ikke sprunget over), starter dens tur af sig selv (B2), som på bænken.
function vælgScene(id, { straks = false, efter = null } = {}) {
  if (!SCENER.includes(id)) id = 'baenk';
  const nr = ++skiftNr;
  clearTimeout(toningTimer);
  // Kuglens og låsens filer hentes første gang. Vælger man noget andet imens, eller mangler filen, bliver man, hvor man er.
  if (HENT[id] && !andenDel(id)) {
    HENT[id]().then(() => { if (nr === skiftNr && aktiv) vælgScene(id, { straks, efter }); }, (fejl) => console.warn(`${STI[id]} kunne ikke hentes`, fejl));
    return;
  }
  const toning = $('kvToning');
  const gør = () => {
    toning.classList.remove('mørk');
    if (id !== scene) {
      scene = id;
      stopKamera(); // (et fokus, der glider endnu, må ikke flytte den nye scenes kamera)
      lukHvorfor();
      holder = fingerHolder = false;
      $('kvante').classList.toggle('bakke', id === 'bakke');
      $('kvante').classList.toggle('toner', id === 'toner');
      $('kvante').classList.toggle('qubit', id === 'kugle');
      $('kvante').classList.toggle('laas', id === 'laas');
      for (const del of [bakkeDel, tonerDel, kugleDel, låsDel]) if (del && del !== andenDel(id) && del.aktiv()) del.stop();
      if (andenDel(id)) {
        selvMål = 0;
        kø = 0;
        bænk.vis(false);
        skjulBænkMærker();
        andenDel(id).start();
      } else {
        bænk.vis(true);
        bænkStyring();
        hvorforBænk();
        // Bænken står, som man forlod den (prikkerne bliver), og panelerne og skiltet skrives igen
        visStyring();
        panel(true);
        tegnSkilt();
        kamera({ straks: true });
      }
      visTure();
    }
    if (id === 'bakke' && !efter && !kørerForløb() && starterSelv(BAKKEN)) return bakkeDel.startTur();
    if (id === 'toner' && !efter && !kørerForløb() && starterSelv(TONER)) return tonerDel.startTur();
    if (id === 'kugle' && !efter && !kørerForløb() && starterSelv(KUGLEN)) return kugleDel.startTur();
    if (id === 'laas' && !efter && !kørerForløb() && starterSelv(LÅSEN)) return låsDel.startTur();
    efter?.();
  };
  if (straks || ROLIG || id === scene) return gør();
  toning.classList.add('mørk');
  toningTimer = setTimeout(() => { if (nr === skiftNr && aktiv) gør(); }, TONING);
}

// Bænkens mærker i scenen (skiltet deles, og bakken skriver selv på det)
function skjulBænkMærker() {
  $('kvPeg').hidden = true;
  $('kvMålt').hidden = true;
  måltTegnet = '';
  bænk.mærke(false);
  for (const el of document.querySelectorAll('#kvanteVindue .kv-forklar, #kvanteVindue .kv-vis')) el.hidden = true;
  for (const k of Object.keys(visTegnet)) delete visTegnet[k];
}

// Listen øverst i venstre panel: den scene, man er i, er markeret, og en tur, man har taget, har ✓ (ellers ▶). Hver
// scene har sin tur: bænken "Prikker bliver til striber" og bakken "Gennem bakken" (B2).
function visTure() {
  for (const b of document.querySelectorAll('[data-kv-scene]')) {
    const her = b.dataset.kvScene === scene;
    b.classList.toggle('her', her);
    if (her) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
    const tur = { baenk: STRIBER.id, toner: TONER.id, bakke: BAKKEN.id, kugle: KUGLEN.id, laas: LÅSEN.id }[b.dataset.kvScene];
    const taget = Boolean(tur) && fremgang.forløbTaget(tur);
    b.classList.toggle('løst', taget);
    b.querySelector('.flueben').textContent = taget ? '✓' : '▶';
    b.title = her ? 'Her er du nu' : TITLER[b.dataset.kvScene];
  }
  // Stien i toplinjen (js/sti.js): "Kvantefysik › Gennem bakken", også på telefonen og med foldede paneler
  visSti('kvante', [{ tekst: STI[scene], titel: TITLER[scene] }]);
}

export function start() {
  aktiv = true;
  sætVindue($('kvanteVindue'));
  bænkStyring();
  verden.opdateringer.add(opdater);
  // Delen starter altid ved bænken (et link med 'bakke' skifter bagefter)
  scene = 'baenk';
  $('kvante').classList.remove('bakke', 'toner', 'qubit', 'laas');
  $('kvToning').classList.remove('mørk');
  bakkeDel.nulstil();
  tonerDel.nulstil();
  hvorforBænk();
  visTure();
  bænk.vis(true);
  Object.assign(v, { slags: 'elektroner', sprækker: 'begge', måler: false, d: STANDARD.d, a: STANDARD.a, fart: STANDARD.fart, farve: STANDARD.farve, bølgen: false, syn: STANDARD.syn });
  forfra({ straks: true });
  kamera({ straks: true });
  // Et link med en slags (fx "Se det selv" i Gåderne eller fotonen i Ordbogen) åbner bænken med den, uden turen.
  // Ellers starter turen af sig selv første gang, og når man kommer fra "Din fremgang" eller turens link.
  // Bakkens tur fra et link (?forloeb=bakken, "Din fremgang" eller kortet i Stjerneovnen) skifter først til bakken.
  const slags = tagVentKvante();
  const vent = tagVentForløb([STRIBER.id, TONER.id, BAKKEN.id, KUGLEN.id]);
  if (vent === BAKKEN.id) vælgScene('bakke', { straks: true, efter: () => bakkeDel.startTur() });
  else if (vent === TONER.id) vælgScene('toner', { straks: true, efter: () => tonerDel.startTur() });
  else if (vent === KUGLEN.id) vælgScene('kugle', { straks: true, efter: () => kugleDel.startTur() });
  else if (VIS_LÅSEN && !vent && !slags) vælgScene('laas', { straks: true }); // ?laas: lige til låsen (L1, til L2)
  else if (vent || (!slags && starterSelv(STRIBER))) startTur();
  else if (slags) vis(slags, { straks: true });
}

// Bænken med en slags fra et link (data-gaa="kvante:lys" eller "kvante:stor", js/gaa.js): 'stor' er "Større …".
// 'bakke' (data-gaa="kvante:bakke") åbner bakken og 'toner' strengen og trappen.
export function vis(slags, { straks = false } = {}) {
  if (!aktiv) return;
  if (kørerForløb()) stopForløb();
  if (slags !== 'baenk' && SCENER.includes(slags)) return vælgScene(slags, { straks });
  vælgScene('baenk', { straks, efter: () => vælgSlags(slags === 'stor' ? størst : slags) });
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  clearTimeout(toningTimer);
  skiftNr++;
  andenDel(scene)?.stop();
  scene = 'baenk';
  $('kvante').classList.remove('bakke', 'toner', 'qubit', 'laas');
  $('kvToning').classList.remove('mørk');
  aktiv = false;
  holder = false;
  fingerHolder = false;
  selvMål = 0;
  kø = 0;
  serie = 0;
  påVej = [];
  øvelse('kvante', false);
  verden.opdateringer.delete(opdater);
  bænk.vis(false);
  bænk.vand(false);
  skilt.stop();
  $('kvPeg').hidden = true;
  for (const el of document.querySelectorAll('#kvanteVindue .kv-forklar, #kvanteVindue .kv-vis')) el.hidden = true;
  begrænsDrejning(null);
  $('hjælpKvante').classList.add('skjult');
}

// En skyder fra 0 til 100 over grænserne [lav, høj]
const skala = (x, [lav, høj]) => lav + ((høj - lav) * Number(x)) / 100;
const tilSkyder = (x, [lav, høj]) => Math.round(((x - lav) / (høj - lav)) * 100);
const bredde = () => Math.min(v.a, 0.6 * v.d);
const λ = () => bølgelængde(v.slags, v);
const kvanteNu = () => kvanteSlags(v.slags); // striber, måler og "Vis bølgen"

// ---------- Valgene ----------
function vælgSlags(slags) {
  if (!SLAGS.includes(slags) || slags === v.slags) return;
  v.slags = slags;
  if (STØRRE.includes(slags)) størst = slags;
  if (!kvanteNu()) { v.måler = false; v.bølgen = false; }
  forfra();
  kamera();
}

function sætSprækker(s) {
  if (!SPRÆKKER.includes(s) || s === v.sprækker) return;
  v.sprækker = s;
  ændret();
}

function sætMåler(til) {
  if (!kvanteNu()) return;
  v.måler = Boolean(til);
  if (v.måler) v.bølgen = false;
  ændret();
}

function sæt(nyt) {
  Object.assign(v, nyt);
  if (v.måler) v.bølgen = false;
  ændret();
}

// Noget er ændret: Bagvæggen ryddes, så mønstret passer til det nye (og vandet starter forfra)
function ændret({ straks = false } = {}) {
  fordeling = null;
  fordelingSet = null;
  påVej = [];
  bænk.ryd();
  bænk.kar(v.slags === 'boelger');
  bænk.prikStørrelse(kugleSlags(v.slags) ? 0.13 : 0.05);
  bænk.bold(v.slags === 'fodbold');
  lysNu = lysFarve(nanometer(v.farve)).map((c) => c * 1.35);
  rng = tilfældig(1);
  ringTal = 0;
  målt = [0, 0];
  ikkeSet = 0;
  sete = [];
  serie = 0;
  bænk.sæt({ d: v.d, a: bredde(), sprækker: v.sprækker, λ: λ(), måler: v.måler, kuvert: kvanteNu() ? bredde() : 0, straks });
  // Vandet starter forfra med de nye sprækker. Bølgepakkerne ("Vis bølgen") kommer først med det næste skud.
  const kører = bænk.vandTændt() && !bænk.pulsKører();
  bænk.vand(false);
  if (v.slags === 'boelger' && kører) startBølger();
  visStyring();
  panel(true);
  tegnSkilt(); // med det samme, ikke først i næste billede (tjekliste E)
  tegnPeg();
  tegnVisning();
}

function forfra({ straks = false } = {}) {
  holder = false;
  selvMål = 0;
  kø = 0;
  serie = 0;
  bænk.vand(false);
  ændret({ straks });
}

// ---------- Skuddene ----------
function lavSkydKnap(knap) {
  let fraFinger = false;
  knap.addEventListener('pointerdown', (h) => {
    if (h.button > 0) return;
    fraFinger = true;
    try { knap.setPointerCapture(h.pointerId); } catch { /* fx et kunstigt tryk */ }
    trykSkyd();
  });
  const slip = () => { holder = false; };
  for (const navn of ['pointerup', 'pointercancel', 'lostpointercapture']) knap.addEventListener(navn, slip);
  // Tastaturet (Enter og mellemrum) giver et klik uden finger: et lille salvo
  knap.addEventListener('click', () => {
    if (fraFinger) { fraFinger = false; return; }
    trykSkyd();
    holder = false;
    if (v.slags !== 'boelger') kø += 5;
  });
}

function trykSkyd() {
  if (!aktiv) return;
  if (v.slags === 'boelger') {
    lyd.klik();
    startBølger();
    return;
  }
  holder = true;
  holdTid = 0;
  rest = 0;
  skud();
}

function startBølger() {
  bænk.vand(false);
  bænk.vand(true, 1, [0.25, 0.55, 0.95]);
  visStyring();
  tegnPeg(); // ringen og "Tryk på vandet" forsvinder med det samme (tjekliste E)
}

// Ét skud. instant: prikken lander straks (testene og "Vis mig"), ellers flyver kuglen, og elektronen lander om lidt.
function skud(instant = false) {
  if (v.slags === 'boelger') return;
  if (kugleSlags(v.slags)) return kugle(instant);
  // Måleren ser elektronen (med svagt lys kun med chancen v.syn, Feynmans tankeforsøg). En elektron, den så, lander uden
  // striber, en, den ikke så, med striber. Med fuldt lys trækkes der ikke et ekstra tal (testene bruger det faste frø).
  const set = v.måler && (v.syn >= 1 || rng() < v.syn);
  const valg = { slags: v.slags, sprækker: v.sprækker, d: v.d, a: bredde(), λ: λ() };
  const f = set ? (fordelingSet ??= lavFordeling({ ...valg, måler: true })) : (fordeling ??= lavFordeling({ ...valg, måler: false }));
  const z = f.træk(rng());
  const y = STRIBE_Y[0] + rng() * (STRIBE_Y[1] - STRIBE_Y[0]);
  // Måleren finder elektronen ved én sprække (med kun én åben altid den)
  const åbne = åbneSprækker(v.sprækker, v.d);
  const lampe = !set ? -1 : åbne.length === 1 ? (åbne[0] < 0 ? 0 : 1) : rng() < 0.5 ? 0 : 1;
  if (instant) return land({ z, y, lampe, ikke: v.måler && !set });
  bænk.blink();
  // "Vis bølgen": Elektronen lander, når dens bølgepakke når stedet. Der tegnes én pakke ad gangen (skydes der flere,
  // mens en pakke er på vej, lander de også først, når deres egen, usynlige pakke når frem).
  if (bølgeNu()) {
    const tegnet = !bænk.pulsOptaget(); // denne elektron får den tegnede pakke (og et glimt, når den lander)
    if (tegnet) bænk.puls(v.slags === 'lys' ? lysFarve(nanometer(v.farve)) : BØLGE_SKÆR);
    påVej.push({ tid: pulsTid(z, { sprækker: v.sprækker, d: v.d }), z, y, lampe, glimt: tegnet });
    return;
  }
  påVej.push({ tid: FLYVETID, z, y, lampe, ikke: v.måler && !set });
}

// Bølgepakkerne vises for elektroner og lys uden måler (hvad en måling gør ved bølgen, er fortolkning)
const bølgeNu = () => v.bølgen && kvanteNu() && !v.måler;

// "Skyd én" (turens trin 6): Er en bølgepakke på vej, venter skuddet, til den er forbi, så hver elektron ses for sig
function skydÉn() {
  if (!aktiv) return;
  if (bølgeNu() && (bænk.pulsOptaget() || serie > 0)) serie++;
  else skud();
}

function land({ z, y, lampe, glimt = false, ikke = false }) {
  if (ringZ != null && Math.abs(z - ringZ) < RING_HALV) ringTal++;
  if (glimt) bænk.glimt(z, y);
  if (lampe >= 0) {
    bænk.lampe(lampe);
    målt[lampe]++;
  }
  if (ikke) ikkeSet++;
  sete.push(lampe >= 0);
  // Med svagt lys får prikkerne, måleren så, lampens farve, så man kan se de to mønstre hver for sig
  const egen = v.slags === 'lys' ? lysNu : FARVE[v.slags] ?? FARVE.elektroner;
  bænk.prik(z, y, lampe >= 0 && v.syn < 1 ? SET_FARVE : egen, 1, true);
}

// En kugle sigter mest mod en åben sprække, ellers et sted på væggen. Den flyver lige: gennem en åben sprække lander
// den på bagvæggen på linjen fra kilden, ellers rammer den væggen og falder ned.
function kugle(instant) {
  const a = bredde();
  const åbne = åbneSprækker(v.sprækker, v.d);
  let z, y;
  if (rng() < 0.8) {
    z = åbne[Math.floor(rng() * åbne.length)] + (rng() - 0.5) * a * 0.96;
    y = 0.62 + rng() * 0.56;
  } else {
    z = (rng() * 2 - 1) * 1.8;
    y = 0.4 + rng();
  }
  const gennem = åbne.some((zs) => Math.abs(z - zs) < a / 2) && y > 0.2 && y < 0.2 + SPRÆKKE_HØJDE;
  const f = kugleForstørrelse();
  const mål = { z: z * f, y: KILDE_Y + (y - KILDE_Y) * f };
  if (gennem && (mål.y < 0.05 || mål.y > 1.75)) return; // går over eller under bagvæggens kant
  if (instant) {
    if (gennem) bænk.prik(mål.z, mål.y, FARVE[v.slags]);
    return;
  }
  lyd.klik();
  const farve = FARVE[v.slags];
  bænk.kast({ z, y, gennem, land: mål }, (m) => { if (aktiv) bænk.prik(m.z, m.y, farve); });
}

// ---------- Hvert billede ----------
function opdater(dt, tid) {
  if (andenDel(scene)) return andenDel(scene).opdater(dt, tid);
  // Mens bænken hentes, venter det hele, så intet lander, uden at man ser det. Skuddene flyver, når den er fremme
  if (!bænk.klar()) return tegnSkilt();
  // Holdes knappen nede, går det hurtigere og hurtigere (kuglerne flyver, så de går langsommere)
  if (holder && v.slags !== 'boelger') {
    holdTid += dt;
    const pr = kugleSlags(v.slags) ? Math.min(14, 4 + holdTid * 2.5) : Math.min(HØJST_PR_SEK, 3 * 2 ** (holdTid / 0.75));
    rest += pr * dt;
  }
  // Programmet holder selv knappen nede, til målet er nået
  if (selvMål && bænk.antal() + påVej.length >= selvMål) {
    selvMål = 0;
    if (!fingerHolder) holder = false;
  }
  if (kø > 0) {
    const n = Math.min(kø, køFart * dt + 0.5);
    rest += n;
    kø = Math.max(0, kø - n);
  }
  let n = Math.floor(rest);
  rest -= n;
  if (kugleSlags(v.slags)) n = Math.min(n, 4);
  while (n-- > 0) skud();
  if (serie > 0 && (!bølgeNu() || !bænk.pulsOptaget())) {
    serie--;
    skud();
  }
  // Med bølgepakker lander de ikke i den rækkefølge, de blev skudt (kanten af bagvæggen er længere væk end midten)
  let landet = false;
  for (const p of påVej) {
    p.tid -= dt;
    if (p.tid <= 0) landet = true;
  }
  if (landet) {
    const nu = påVej.filter((p) => p.tid <= 0);
    påVej = påVej.filter((p) => p.tid > 0);
    for (const p of nu) land(p);
  }
  bænk.opdater(dt, tid);
  // Mens der skydes, og prikkerne er på vej, står højre panel tonet ned, til man rører det (F4, js/paneler.js)
  øvelse('kvante', holder || kø > 0 || serie > 0 || påVej.length > 0);
  tegnSkilt();
  tegnPeg();
  tegnForklar();
  tegnVisning();
  tegnMålt();
  panelTid += dt;
  if (panelTid > 0.25) { panelTid = 0; panel(); }
}

// Skiltet øverst i midten af scenen: hvad der sendes nu, hvor mange der er landet, og i turens trin 4 tallet i den gule
// ring (før og efter lukningen). Skiltet skriver selv kun det, der er ændret.
function tegnSkilt() {
  if (!aktiv) return;
  if (scene === 'baenk' && !bænk.klar()) return skilt.stop(); // (bænken hentes: ellers står skiltet bag "Henter bænken …")
  skilt.sæt({
    ...skiltTekst(v),
    tal: tælTekst(v.slags, bænk.antal()),
    ring: ringZ == null ? null : ringTekst(ringTal, ringFør),
  });
}

// "Tryk på vandet": ringen på vandet og teksten over den, så længe bølgerne ikke er startet (rettelse 2 efter prøven)
const tPeg = new THREE.Vector3();
function tegnPeg() {
  const el = $('kvPeg');
  const vis = aktiv && bænk.klar() && v.slags === 'boelger' && !bænk.vandTændt();
  if (bænk.mærkeVist() !== vis) bænk.mærke(vis);
  if (el.hidden === vis) el.hidden = !vis;
  if (!vis) return;
  bænk.mærkeTop(tPeg).project(verden.kamera);
  const r = $('kvanteVindue').getBoundingClientRect();
  const c = verden.renderer.domElement.getBoundingClientRect();
  el.style.left = `${c.left - r.left + ((tPeg.x + 1) / 2) * c.width}px`;
  el.style.top = `${c.top - r.top + ((1 - tPeg.y) / 2) * c.height}px`;
}

// "Top møder top" midt imellem og "Top møder dal" på den første stille linje: to skilte med en prik på vandet, når
// bølgerne er nået bagvæggen (bølger i vand med begge sprækker åbne)
const tForklar = new THREE.Vector3();
function tegnForklar() {
  const vis = aktiv && v.slags === 'boelger' && v.sprækker === 'begge' && bænk.forklaret() > 0.5;
  const r = vis ? $('kvanteVindue').getBoundingClientRect() : null;
  const c = vis ? verden.renderer.domElement.getBoundingClientRect() : null;
  for (const el of document.querySelectorAll('#kvanteVindue .kv-forklar')) {
    if (el.hidden === vis) el.hidden = !vis;
    if (!vis) continue;
    const x = el.dataset.forklar === 'høj' ? 1.0 : 3.0;
    const z = el.dataset.forklar === 'høj' ? 0 : stilleSted(x, { d: v.d, λ: λ() });
    bænk.gruppe.localToWorld(tForklar.set(x, 0.37, z)).project(verden.kamera);
    el.style.left = `${c.left - r.left + ((tForklar.x + 1) / 2) * c.width}px`;
    el.style.top = `${c.top - r.top + ((1 - tForklar.y) / 2) * c.height}px`;
  }
}

// Bølge eller prik: to mærker langs den kant af bordet, der vender mod kameraet. Under vejen (væggen med sprækkerne, x = 0)
// og under bagvæggen (x = L). Teksten og ikonet skrives kun, når de ændrer sig.
const IKON = {
  bølge: '<svg viewBox="0 0 26 12"><path d="M1 6 Q4.25 0 7.5 6 T14 6 T20.5 6 T27 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  prik: '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="3.6" fill="currentColor"/></svg>',
  kugle: '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="currentColor"/><circle cx="4.4" cy="4.2" r="1.6" fill="#fff" opacity="0.7"/></svg>',
};
const tVis = new THREE.Vector3();
const visTegnet = {};
function tegnVisning() {
  const tekster = aktiv && bænk.klar() ? visning({ ...v, bølgen: bølgeNu() }) : null;
  const r = $('kvanteVindue').getBoundingClientRect();
  const c = verden.renderer.domElement.getBoundingClientRect();
  // Den side af bordet (z), der vender mod kameraet. Ser kameraet på et fokus i turen (M4), står mærkerne ved fokussets
  // forkant, for bordets kant er så uden for billedet.
  const side = Math.sign(bænk.gruppe.worldToLocal(tVis.copy(verden.kamera.position)).z || 1);
  const nær = side * (kasseNu ? (side > 0 ? kasseNu.max.z : -kasseNu.min.z) : BAG_HALV + 0.62);
  const sat = [];
  for (const el of document.querySelectorAll('#kvanteVindue .kv-vis')) {
    const t = tekster?.[el.dataset.vis];
    if (el.hidden !== !t) el.hidden = !t;
    if (!t) continue;
    const nøgle = `${t.ikon}|${t.tekst}`;
    if (visTegnet[el.dataset.vis] !== nøgle) {
      visTegnet[el.dataset.vis] = nøgle;
      el.className = `kv-vis ${el.dataset.vis} ${t.ikon === 'bølge' ? 'bølge' : 'prik'}`;
      el.querySelector('i').innerHTML = IKON[t.ikon];
      el.querySelector('span').textContent = t.tekst;
    }
    bænk.gruppe.localToWorld(tVis.set(el.dataset.vis === 'vej' ? 0 : L, 0, nær)).project(verden.kamera);
    // Inden for scenen, både til siden og forneden (på tablet står linjen lige under scenen, og mærkerne må ikke ligge
    // oven i den, M4), og de to mærker må ikke dække hinanden: Så rykker det andet op over det første.
    const halv = el.offsetWidth / 2 + 6;
    const h = el.offsetHeight;
    const x = Math.min(r.width - halv, Math.max(halv, c.left - r.left + ((tVis.x + 1) / 2) * c.width));
    let y = Math.min(r.height - h - 14, c.top - r.top + ((1 - tVis.y) / 2) * c.height);
    for (const [x2, y2, halv2] of sat) {
      if (Math.abs(x - x2) < halv + halv2 - 12 && Math.abs(y - y2) < h + 4) y = y2 - h - 4;
    }
    sat.push([x, y, halv]);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }
}

// ---------- Kameraet ----------
// Bænken drejes, så kameraet ser den skråt fra siden (kilden til venstre, bagvæggen til højre). På et smalt billede
// ses den mere bagfra, så den fylder mindre i bredden. Vandet ses mere oppefra.
const tV = new THREE.Vector3();
function retning() {
  const r = $('kvanteVindue').getBoundingClientRect();
  størrelse = `${Math.round(r.width / 40)}x${Math.round(r.height / 40)}`;
  const forhold = r.height > 10 ? r.width / r.height : 1.5;
  const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1); // 0 smal, 1 bred
  // Bølger i vand ses mere fra siden og højt oppefra, så væggen med sprækkerne ikke skjuler ringene bagved (rettelse 3)
  const vand = v.slags === 'boelger';
  const φ = THREE.MathUtils.degToRad(vand ? 58 + 25 * t : 22 + 30 * t); // vinklen mellem strålen og retningen til kameraet
  const e = THREE.MathUtils.degToRad(vand ? 60 - 6 * t : 36 - 12 * t);
  bænk.gruppe.rotation.y = Math.PI / 2 - φ;
  bænk.gruppe.updateMatrixWorld(true);
  return { ret: new THREE.Vector3(0, Math.sin(e), Math.cos(e)), op: new THREE.Vector3(0, Math.cos(e), -Math.sin(e)) };
}

// Det, kameraet skal se: en kasse i bænkens koordinater (hele bænken, eller trinets fokus i turen). Giver målet (i
// verden) og den halve bredde og højde set fra kameraet, med plads øverst til skiltet (js/kvante/skilt.js). Tæt på er
// de nære hjørner større i billedet end de fjerne (perspektivet), så de regnes op med afstanden (tre gange er nok).
function udsnit(kasse, { ret, op }, y = null) {
  const midt = kasse.getCenter(new THREE.Vector3());
  if (y != null) midt.y = y;
  bænk.gruppe.localToWorld(midt);
  const hjørner = [];
  for (let i = 0; i < 8; i++) {
    tV.set(i & 1 ? kasse.max.x : kasse.min.x, i & 2 ? kasse.max.y : kasse.min.y, i & 4 ? kasse.max.z : kasse.min.z);
    bænk.gruppe.localToWorld(tV).sub(midt);
    hjørner.push([Math.abs(tV.x), Math.abs(tV.dot(op)), tV.dot(ret)]);
  }
  let hb = 0, hh = 0, d = 0;
  for (let gang = 0; gang < 3; gang++) {
    hb = hh = 0;
    for (const [x, y2, mod] of hjørner) {
      const f = d > 0 ? d / Math.max(d - mod, d * 0.4) : 1;
      hb = Math.max(hb, x * f);
      hh = Math.max(hh, y2 * f);
    }
    // Afstanden, den kasse giver (passerTilBoks regner den ud, og målAfstand stilles tilbage)
    const før = verden.målAfstand;
    passerTilBoks(hb * 1.04, hh * 1.22);
    d = verden.målAfstand;
    verden.målAfstand = før;
  }
  // Plads øverst til skiltet: Det, kameraet ser på, står lidt lavere i billedet
  midt.addScaledVector(op, hh * 0.1);
  return { mål: midt, kasse: [hb * 1.04, hh * 1.22] };
}

// Kameraet pr. trin i turen (F3 i docs/plan-mindre-paa-skaermen.md, M4): kasser i bænkens koordinater
// [x0, y0, z0, x1, y1, z1]. Karret i trin 2 og væggene (sprækkerne, bagvæggen med den gule ring og målerens lamper) i
// trin 3-6 (i trin 6 kommer bølgepakken ind fra venstre). Trin 1 og "Det så du" viser hele bænken. Navnene står i
// js/data/forloeb/kvante.js.
const FOKUS = {
  kar: [-3.55, 0, -2.4, L + 0.1, VÆG_HØJDE, 2.4],
  vaegge: [-0.25, 0, -BAG_HALV - 0.1, L + 0.15, VÆG_HØJDE + 0.15, BAG_HALV + 0.1],
};
let kasseNu = null; // trinets fokus (en Box3), mens kameraet ser på det (mærkerne "bølge eller prik" står ved dens forkant)
const fokusKasse = (navn) => (navn === 'hele' ? bænk.kasse() : FOKUS[navn] && new THREE.Box3().setFromArray(FOKUS[navn]));

// Til klodsen (DEL.fokus): bænken drejes til billedets form, kameraet stilles i den faste retning, og klodsen zoomer
// (fokusPå) ind på trinets del eller hele bænken ('hele', fx i "Det så du")
function fokus(navn) {
  const kasse = aktiv && fokusKasse(navn);
  if (!kasse) return null;
  const r = retning();
  const { kamera: k, styring } = verden;
  k.position.copy(styring.target).addScaledVector(r.ret, Math.max(k.position.distanceTo(styring.target), 6));
  styring.update();
  kasseNu = navn === 'hele' ? null : kasse;
  return udsnit(kasse, r, navn === 'hele' ? 0.75 : null);
}

// blødt: glider (0,4 s) i stedet for at hoppe (efter turen). I turen ser kameraet på trinets fokus (forløbFokus).
function kamera({ straks = false, blødt = false } = {}) {
  if (turTrin && forløbFokus(blødt && !straks)) return;
  const { kamera: k, styring } = verden;
  const r = retning();
  const { ret } = r;
  const { mål: midt, kasse } = udsnit(bænk.kasse(), r, 0.75);
  kasseNu = null;
  if (blødt && !straks) {
    k.position.copy(styring.target).addScaledVector(ret, Math.max(k.position.distanceTo(styring.target), 6));
    styring.update();
    return fokusPå({ mål: midt, kasse });
  }
  stopKamera(); // (et fokus fra turen, der glider endnu, må ikke trække i kameraet)
  styring.target.copy(midt);
  const afstand = straks ? 14 : Math.max(k.position.distanceTo(midt), 6);
  k.position.copy(midt).addScaledVector(ret, afstand);
  styring.update();
  passerTilBoks(kasse[0], kasse[1]);
  if (straks || ROLIG) {
    k.position.copy(midt).addScaledVector(ret, verden.målAfstand ?? afstand);
    verden.målAfstand = null;
    styring.update();
  }
}

// ---------- Tryk i 3D: en sprække lukker eller åbner, og i vandet starter bølgerne ----------
function lavTryk() {
  const lærred = verden.renderer.domElement;
  let ned = null;
  lærred.addEventListener('pointerdown', (h) => {
    ned = aktiv ? { id: h.pointerId, x: h.clientX, y: h.clientY, t: performance.now() } : null;
  });
  lærred.addEventListener('pointerup', (h) => {
    if (!ned || h.pointerId !== ned.id) return;
    const kort = performance.now() - ned.t < 600 && Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 12;
    ned = null;
    if (kort) tryk(h.clientX, h.clientY);
  });
}

function tryk(x, y) {
  if (!aktiv || (scene === 'baenk' && !bænk.klar())) return;
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  const ramt = stråle.intersectObjects(bænk.trykKasser, false)[0];
  if (ramt) return trykSprække(ramt.object.userData.sprække);
  if (v.slags === 'boelger') {
    lyd.klik();
    startBølger();
    if (turTrin === 'boelger' && forløbVenter()) forløbRørt();
  }
}

// Sprække 0 er den venstre (z < 0), 1 den højre. Den sidste åbne kan ikke lukkes.
// I turen kan sprækkerne kun trykkes i trin 4, og kun én gang: Så skyder programmet lige så mange elektroner som før.
function trykSprække(i) {
  const navn = i === 0 ? 'venstre' : 'højre';
  const anden = i === 0 ? 'højre' : 'venstre';
  if (turTrin && (turTrin !== 'luk' || v.sprækker !== 'begge')) return lyd.nej();
  const før = { antal: bænk.antal() + påVej.length + kø, ring: ringTal };
  if (v.sprækker === 'begge') sætSprækker(anden);
  else if (v.sprækker === anden) sætSprækker('begge');
  else return lyd.nej();
  lyd.klik();
  if (turTrin === 'luk') lukket(før);
  return navn;
}

// ---------- Panelerne ----------
function visStyring() {
  for (const b of document.querySelectorAll('[data-kv-slags]')) {
    b.classList.toggle('valgt', b.dataset.kvSlags === v.slags);
    b.setAttribute('aria-pressed', String(b.dataset.kvSlags === v.slags));
  }
  // "Større …" er valgt, når et af de tre er, og så står de tre under "Skyd med"
  const stor = STØRRE.includes(v.slags);
  $('kvStørre').classList.toggle('valgt', stor);
  $('kvStørre').setAttribute('aria-pressed', String(stor));
  $('kvStørreValg').hidden = !stor;
  for (const b of document.querySelectorAll('[data-kv-spraekker]')) {
    b.classList.toggle('valgt', b.dataset.kvSpraekker === v.sprækker);
    b.setAttribute('aria-pressed', String(b.dataset.kvSpraekker === v.sprækker));
  }
  $('kvAfstand').value = String(tilSkyder(v.d, GRÆNSER.d));
  $('kvBredde').value = String(tilSkyder(bredde(), GRÆNSER.a));
  const s = SKYDER[v.slags];
  $('kvFartGruppe').hidden = !s;
  if (s) {
    $('kvFartNavn').textContent = s.navn;
    $('kvFartEnder').innerHTML = s.ender.map((e) => `<span>${e}</span>`).join('');
    $('kvFart').setAttribute('aria-label', s.navn);
    $('kvFart').value = String(Math.round((v.slags === 'lys' ? v.farve : v.fart) * 100));
  }
  målerKontakt.sæt(v.måler);
  målerKontakt.knap.disabled = !kvanteNu();
  $('kvLys').value = String(Math.round(v.syn * 100));
  $('kvLys').disabled = !v.måler || !kvanteNu();
  bølgeKontakt.sæt(v.bølgen);
  bølgeKontakt.knap.disabled = !kvanteNu() || v.måler;
  $('kvSkyd').textContent = v.slags === 'boelger' ? 'Start bølgerne' : 'Skyd';
  $('kvSkyd').title = v.slags === 'boelger' ? '' : 'Hold knappen nede';
}

function panel(straks = false) {
  const nøgle = panelNøgle(v);
  const p = PANEL[nøgle];
  const tal = v.slags === 'boelger' ? [] : [{ navn: `${PRIKKER[v.slags]} landet`, værdi: talTekst(bænk.antal()) }];
  const tegn = `${nøgle}|${tal.map((t) => t.værdi).join()}`;
  if (tegn === panelTegnet && !straks) return;
  panelTegnet = tegn;
  $('kvTitel').textContent = p.titel;
  $('kvTekst').textContent = p.tekst;
  const dl = $('kvTal');
  dl.hidden = !tal.length;
  dl.innerHTML = '';
  for (const t of tal) {
    const d = document.createElement('div');
    d.innerHTML = '<dt></dt><dd></dd>';
    d.querySelector('dt').textContent = t.navn;
    d.querySelector('dd').textContent = t.værdi;
    dl.append(d);
  }
}

// ---------- Turen "Prikker bliver til striber" ----------
let turTrin = null; // trinet i turen, der kører (eller null)
let ringZ = null; // ringen om det mørke sted i trin 4 (z på bagvæggen), og hvor mange der er landet i den
let ringTal = 0;
let ringFør = null; // tallet i ringen, før sprækken blev lukket
const SKYD_MÅL = { kugler: 40, elektroner: 1000, maaler: 1000, boelgen: 3 };

function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  // Fra bakken: først tilbage til bænken (turen hører til den)
  if (scene !== 'baenk') return vælgScene('baenk', { efter: () => aktiv && startForløb(STRIBER, DEL) });
  startForløb(STRIBER, DEL);
}

// Bakkens og tonernes tur ("▶ Tur" og vejene): først over til den scene, turen hører til
function startAndenTur(id) {
  if (!aktiv) return;
  lukHvorfor();
  if (kørerForløb()) stopForløb();
  if (scene !== id) return vælgScene(id, { efter: () => aktiv && andenDel(id).startTur() });
  andenDel(id).startTur();
}

// Bænken til et trin: slags, begge sprækker åbne, måleren slukket og standardmålene. Bagvæggen ryddes.
function opstil(slags, { måler = false, bølgen = false } = {}) {
  const ny = slags !== v.slags;
  Object.assign(v, { slags, sprækker: 'begge', måler, d: STANDARD.d, a: STANDARD.a, fart: STANDARD.fart, farve: STANDARD.farve, bølgen, syn: STANDARD.syn });
  forfra();
  if (ny) kamera();
}

// Et trin starter: ringen væk, og intet skydes, før trinet selv siger det
function trinStart(id) {
  turTrin = id;
  holder = fingerHolder = false;
  selvMål = 0;
  kø = 0;
  serie = 0;
  ringZ = null;
  ringFør = null;
  bænk.ring(null);
  bænk.lamperFremme(false);
}

// Programmet holder selv "Skyd" nede (det går hurtigere og hurtigere), til mål er landet
function holdSelv(mål) {
  if (!aktiv || v.slags === 'boelger') return;
  selvMål = mål;
  if (holder) return;
  holder = true;
  holdTid = 0;
  rest = 0;
  skud();
}

// Bagvæggen har ikke elektronernes striber (fx når man hopper direkte til trin 4): De skydes hurtigt frem igen
function sikrStriber(n) {
  const klar = v.slags === 'elektroner' && v.sprækker === 'begge' && !v.måler && v.d === STANDARD.d && v.a === STANDARD.a && v.fart === STANDARD.fart;
  if (klar && bænk.antal() + påVej.length >= n * 0.5) return;
  opstil('elektroner');
  kø = n;
  køFart = 500;
}

// Trin 4: En sprække er lukket, og bagvæggen er ryddet. Programmet skyder lige så mange elektroner som før (ca. 4 s).
function lukket(før) {
  ringFør = før.ring;
  kø = Math.max(200, før.antal);
  køFart = kø / 4;
  if (forløbVenter()) forløbRørt();
}

// Tælleren ved måleren: et skilt over midten af væggen, så længe måleren er tændt (lab og turens trin 5)
const tMålt = new THREE.Vector3();
let måltTegnet = '';
function tegnMålt() {
  const el = $('kvMålt');
  const vis = v.måler && kvanteNu();
  // Turens trin 5, før måleren tændes: skiltet siger, at måleren er der, men er slukket
  const t = vis ? målerTekst(målt, 0, v.syn < 1 ? ikkeSet : null) : turTrin === 'maaler' ? { linje: 'Måleren er slukket', begge: '' } : null;
  const tekst = t ? `${t.linje}|${t.begge}` : '';
  if (tekst !== måltTegnet) {
    måltTegnet = tekst;
    el.hidden = !t;
    if (t) {
      el.querySelector('span').textContent = t.linje;
      el.querySelector('strong').textContent = t.begge;
    }
  }
  if (!t) return;
  bænk.gruppe.localToWorld(tMålt.set(0, VÆG_HØJDE + 0.32, 0)).project(verden.kamera);
  const r = $('kvanteVindue').getBoundingClientRect();
  const c = verden.renderer.domElement.getBoundingClientRect();
  // Under skiltet øverst i midten, hvis væggen står så højt i billedet (fx på en telefon)
  const s = skilt.el.getBoundingClientRect();
  const under = s.height && !skilt.el.classList.contains('midt') ? s.bottom - r.top + 6 + el.offsetHeight : 0;
  el.style.left = `${c.left - r.left + ((tMålt.x + 1) / 2) * c.width}px`;
  el.style.top = `${Math.max(under, c.top - r.top + ((1 - tMålt.y) / 2) * c.height)}px`;
}

// "Skyd" i turens linje holdes nede som knappen i panelet. Linjen tegnes om efter hvert klik, så lytterne sidder på
// skærmen. Klikket fra en finger eller musen gør ingenting (trykket startede skuddene), men Enter og mellemrum (et klik
// uden finger) holder knappen nede for en, til trinets mål er nået.
let klikFraTastatur = false;
function lavTurSkyd() {
  const skærm = $('kvante');
  skærm.addEventListener('pointerdown', (h) => {
    const b = h.target.closest?.('.forløb-linje [data-knap="skyd"]');
    if (scene !== 'baenk' || !b || b.disabled || h.button > 0) return; // bakkens tur har sin egen (js/kvante-bakke.js)
    fingerHolder = true;
    trykSkyd();
  });
  skærm.addEventListener('click', (h) => {
    if (scene === 'baenk' && h.target.closest?.('.forløb-linje [data-knap="skyd"]')) klikFraTastatur = h.detail === 0;
  }, { capture: true });
  const slip = () => {
    if (!fingerHolder) return;
    fingerHolder = false;
    if (!selvMål) holder = false;
  };
  for (const navn of ['pointerup', 'pointercancel']) window.addEventListener(navn, slip);
}

const skydKnap = (mål) => ({
  id: 'skyd',
  tekst: 'Skyd',
  gør: () => {
    if (!klikFraTastatur) return;
    klikFraTastatur = false;
    holdSelv(mål);
  },
});

const DEL = {
  trin: {
    kugler: {
      start: () => { trinStart('kugler'); opstil('kugler'); },
      knapper: [skydKnap(SKYD_MÅL.kugler)],
      færdig: () => v.slags === 'kugler' && bænk.antal() >= SKYD_MÅL.kugler,
      visMig: () => holdSelv(SKYD_MÅL.kugler),
    },
    boelger: {
      start: () => { trinStart('boelger'); opstil('boelger'); },
      knapper: [{ id: 'boelger', tekst: 'Start bølgerne', gør: () => { lyd.klik(); startBølger(); } }],
      // Bølgerne er nået bagvæggen, og den lyser
      færdig: () => v.slags === 'boelger' && bænk.vandTændt() && bænk.vandFront() > 8,
      visMig: () => startBølger(),
    },
    elektroner: {
      start: () => { trinStart('elektroner'); opstil('elektroner'); },
      knapper: [skydKnap(SKYD_MÅL.elektroner)],
      færdig: () => v.slags === 'elektroner' && bænk.antal() >= SKYD_MÅL.elektroner,
      visMig: () => holdSelv(SKYD_MÅL.elektroner),
    },
    luk: {
      // Ringen om det første mørke sted til højre for midten. Elektronernes striber står der fra trin 3.
      start: () => {
        trinStart('luk');
        sikrStriber(SKYD_MÅL.elektroner);
        ringZ = mørktSted({ d: v.d, λ: λ() });
        ringTal = bænk.zer().filter((z) => Math.abs(z - ringZ) < RING_HALV).length;
        bænk.ring(ringZ);
      },
      færdig: () => v.sprækker !== 'begge' && ringFør != null && kø === 0 && !påVej.length,
      visMig: () => { if (v.sprækker === 'begge') trykSprække(0); },
    },
    maaler: {
      // Begge sprækker åbner af sig selv, og striberne fra trin 3 står der igen med det samme, så scenen er stille, til man
      // tænder måleren. Målerens lamper står fremme, men slukket (rettelse 6 efter prøven 28. november 2026: "spørgsmålet er for
      // nemt at overse").
      start: () => {
        trinStart('maaler');
        opstil('elektroner');
        for (let i = 0; i < SKYD_MÅL.elektroner; i++) skud(true);
        bænk.lamperFremme(true);
      },
      get knapper() {
        return [{ id: 'maaler', tekst: 'Tænd måleren', gør: () => tændMåler(), aktiv: () => !v.måler }];
      },
      færdig: () => v.måler && bænk.antal() >= SKYD_MÅL.maaler,
      visMig: () => tændMåler(),
    },
    boelgen: {
      // Trin 6 (22. november 2026, docs/plan-kvante-to-steder.md): Måleren slukkes, bagvæggen ryddes, og bølgen vises.
      // Hver elektron får sin bølgepakke, der går gennem begge sprækker, og så tændes én prik.
      start: () => {
        trinStart('boelgen');
        opstil('elektroner', { bølgen: true });
      },
      knapper: [{ id: 'skydEn', tekst: 'Skyd én', gør: () => { lyd.klik(); skydÉn(); } }],
      færdig: () => v.bølgen && !v.måler && bænk.antal() >= SKYD_MÅL.boelgen,
      // Skyder de manglende én ad gangen (hver venter på, at pakken foran er forbi)
      visMig: () => {
        const mangler = SKYD_MÅL.boelgen - bænk.antal() - påVej.length - serie;
        for (let i = 0; i < mangler; i++) skydÉn();
      },
    },
  },
  // Kameraet pr. trin (fokus i js/data/forloeb/kvante.js) og hele bænken i "Det så du"
  fokus: (navn) => fokus(navn),
  layout: () => kamera({ blødt: true }),
  // Tonomura m.fl. (Hitachi, 1989): én elektron ad gangen, ca. 20 minutter (docs/erfaringer/fakta-faelder.md)
  slutTekst: () => 'I 1989 så forskere hos Hitachi de samme striber komme frem af rigtige elektroner, én ad gangen. Det tog ca. 20 minutter.',
  veje: [
    { tur: 'toner', gør: () => startAndenTur('toner') },
    { tur: 'bakken', gør: () => startAndenTur('bakke') },
    { tekst: 'Leg frit med bænken', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) },
    { tekst: HVORFOR.kvanteToSteder.spørgsmål, hvorfor: 'kvanteToSteder' },
    { tekst: 'Er lys en bølge eller en partikel?', gør: () => { sætOrdTilOrdbog('foton'); location.hash = '#ordbog'; } },
  ],
  slut: () => {
    visTure(); // ✓ ved turen, når den er taget
    turTrin = null;
    ringZ = null;
    ringFør = null;
    selvMål = 0;
    bænk.ring(null);
    bænk.lamperFremme(false);
    tegnSkilt();
    tegnMålt();
    visStyring();
    panel(true);
  },
};

// Trin 5: Måleren tændes, bagvæggen ryddes, og elektronerne fortsætter, langsomt først, så hver lampe kan ses blinke
function tændMåler() {
  if (v.måler) return;
  lyd.klik();
  kø = 0;
  sætMåler(true);
  holder = false;
  holdSelv(SKYD_MÅL.maaler);
}

// ---------- Til tests (?test) ----------
let bakkeTest = null;
let tonerTest = null;
let kugleTest = null;
let låsTest = null;
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    // Scenerne: hvilken er fremme, skift (straks: uden toning), listen øverst i venstre panel og bakkens egen adgang
    scene: () => scene,
    vælgScene: (id, straks = true) => vælgScene(id, { straks }),
    ture: () => [...document.querySelectorAll('[data-kv-scene]')].map((b) => ({ scene: b.dataset.kvScene, her: b.classList.contains('her'), tekst: b.textContent.trim() })),
    get bakke() { return (bakkeTest ??= bakkeDel?.testAdgang()); },
    get toner() { return (tonerTest ??= tonerDel?.testAdgang()); },
    get kugle() { return (kugleTest ??= kugleDel?.testAdgang()); },
    get laas() { return (låsTest ??= låsDel?.testAdgang()); },
    tur: () => ({ kører: kørerForløb(), trin: turTrin, ring: ringZ, her: ringTal, før: ringFør, kø, selvMål, vist: bænk.ringVist() }),
    // Skiltet øverst i midten: titlen, linjen om det ændrede, tallet og den gule ring (trin 4)
    skilt: () => skilt.læs(),
    herTekst: () => skilt.læs().ring,
    synlig: () => bænk.gruppe.visible,
    opdateres: () => verden.opdateringer.has(opdater),
    valg: () => ({ ...v, a: bredde(), λ: λ() }),
    slags: (s) => vælgSlags(s),
    vis: (s) => vis(s), // som et link (data-gaa="kvante:stor")
    større: () => ({ knap: $('kvStørre').classList.contains('valgt'), valg: !$('kvStørreValg').hidden, størst, bold: bænk.boldVist() }),
    sprækker: (s) => sætSprækker(s),
    måler: (til) => sætMåler(til),
    sæt: (nyt) => sæt(nyt),
    forfra: () => forfra(),
    trykSprække: (i) => trykSprække(i),
    // Skyder n med det samme (fast frø fra sidste ændring), så mønstret kan regnes på
    skyd(n) {
      for (let i = 0; i < n; i++) skud(true);
      bænk.opdater(0, 0);
      tegnSkilt();
      panel();
      return bænk.antal();
    },
    antal: () => bænk.antal(),
    // Detektorskærmen (Wow W2): glimt, der lyser lige nu, glødens styrke og antallet i hvert felt langs bagvæggen
    detektor: () => bænk.detektor(),
    // Lampen over bænken (js/kvante/lampe.js): tændt, dæmpet (0-1), styrken, og hvor mange gange skyggen er regnet
    lampe: () => bænk.lampeNu(),
    blender: () => bænk.blender(),
    iLuften: () => bænk.iLuften(),
    holder: () => holder,
    // Mønstret på bagvæggen: felterne, antal toppe og mørke striber
    mønster(felter = 60) {
      const h = histogram(bænk.zer(), felter);
      return { felter: h, toppe: toppe(h), mørke: mørkeStriber(h) };
    },
    // Prikker inden for ±r af z (fx ringen i turens trin 4)
    tæl: (z, r) => bænk.zer().filter((x) => Math.abs(x - z) < r).length,
    lamper: () => [...bænk.t.lampe],
    // Tælleren ved måleren ("Venstre: n · Højre: m" og "Begge på én gang: 0"), som den står på skærmen
    målt: () => ({ tal: [...målt], ikkeSet, tekst: $('kvMålt').hidden ? '' : $('kvMålt').textContent, lamper: bænk.t.måler }),
    // "Målerens lys": mønstret af de prikker, måleren så, og af dem, den ikke så
    delt(felter = 60) {
      const zer = bænk.zer();
      const del = (b) => { const h = histogram(zer.filter((_, i) => sete[i] === b), felter); return { antal: h.reduce((a, x) => a + x, 0), toppe: toppe(h), mørke: mørkeStriber(h) }; };
      return { set: del(true), ikke: del(false) };
    },
    lysSkyder: () => ({ værdi: Number($('kvLys').value), slået: $('kvLys').disabled }),
    // Bølgepakken ("Vis bølgen"): på vej, fronten, og elektroner, der venter på at lande eller blive skudt
    puls: () => ({ kører: bænk.pulsKører(), optaget: bænk.pulsOptaget(), front: bænk.vandFront(), påVej: påVej.length, serie }),
    skydÉn: () => skydÉn(),
    bølgeKnap: () => $('kvBølgen').click(),
    lukket: () => [...bænk.t.lukMål],
    // Bølge eller prik: de to mærker langs bordets forkant, som de står på skærmen
    visning: () => [...document.querySelectorAll('#kvanteVindue .kv-vis')].map((e) => (e.hidden ? '' : e.textContent)),
    vand: () => ({
      tændt: bænk.vandTændt(), front: bænk.vandFront(), kar: bænk.karVist(), mærke: bænk.mærkeVist(), peg: !$('kvPeg').hidden,
      forklaret: bænk.forklaret(), skilte: [...document.querySelectorAll('#kvanteVindue .kv-forklar')].filter((e) => !e.hidden).map((e) => e.textContent),
    }),
    // Skærmpunktet midt i ringen på vandet (til at trykke på vandet i testen)
    vandPunkt() {
      const p = bænk.mærkeTop(new THREE.Vector3()).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height + 4 };
    },
    panel: () => ({ titel: $('kvTitel').textContent, tekst: $('kvTekst').textContent, tal: $('kvTal').textContent }),
    tæller: () => skilt.læs().tal,
    kamera: () => ({ drejet: bænk.gruppe.rotation.y, mål: verden.styring.target.toArray() }),
    // Bagvæggen på skærmen (en kasse om de fire hjørner, i sidens koordinater), så testen kan se, hvor stor den er (M4)
    bagvæg() {
      const r = verden.renderer.domElement.getBoundingClientRect();
      const xs = [], ys = [];
      for (const y of [0, VÆG_HØJDE]) for (const z of [-BAG_HALV, BAG_HALV]) {
        const p = bænk.gruppe.localToWorld(new THREE.Vector3(L, y, z)).project(verden.kamera);
        xs.push(r.left + ((p.x + 1) / 2) * r.width);
        ys.push(r.top + ((1 - p.y) / 2) * r.height);
      }
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    },
    // Skærmpunktet for en sprække (til at trykke på den i testen)
    sprækkePunkt(i) {
      const p = bænk.trykKasser[i].getWorldPosition(new THREE.Vector3()).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
    },
  };
}
