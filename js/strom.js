// Strøm og magneter (#strom, docs/plan-strom.md): en del i verdenen Elektricitet. Turen "Nålen og spolen" (fem trin) og et
// laboratorium med tre borde: "Nålen" (Ørsteds bord med en ledning over en kompasnål, et batteri, man kan vende, og en afbryder),
// "Elektromagneten" (et søm med en spole om, der løfter clips, js/strom/elektromagnet.js) og "Dynamoen" (spolen fra trin 4 og vindmøllen
// fra trin 5, med et skift mellem dem). De tre udfordringer bor i en fold til venstre (UDFORDRINGER i js/data/strom.js).
// Bordet i 3D står i js/strom/bord.js, de små nåle i js/strom/felt.js, spolen (trin 4) i js/strom/spole.js, vindmøllen (trin 5) i
// js/strom/moelle.js, fysikken og panelets tekster i js/data/strom.js og turens
// tekster i js/data/forloeb/strom.js. Man trykker på afbryderen og batteriet og trækker nålen rundt om ledningen (trin 3) eller
// ledningen op og ned (laboratoriet). Et tryk på stativet drejer ledningen på tværs. Navnene i scenen siger, hvad man kan gøre ("tryk",
// "træk"), til man har gjort det. Et tryk på nålen puffer til den (det står ingen steder, stilguiden C3).

import * as THREE from 'three';
import { verden, sætVindue, centrerVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb, tagVentStrøm } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, lavTurKnap, visFærdig, lukFærdig, færdigInfo } from './forloeb.js';
import { NÅLEN } from './data/forloeb/strom.js';
import { PANEL, ELMAGNET, DYNAMO, KORT, MERE, ÆRLIGT, UDFORDRINGER, STRØM, AFSTANDE, MØLLE, udslag, panelFor, elmagnetPanel, spolePanel, møllePanel, lampeVolt, omgange } from './data/strom.js';
import { lavRytme, fastTal, sætLevende } from './data/levende-tal.js';
import { lavNålebord, NÅL, FRI_HØJDE } from './strom/bord.js';
import { lavHentBord } from './strom/hent-bord.js';
import { YDRE } from './strom/felt.js';
import { lavSpole, AKSE } from './strom/spole.js';
import { lavMoelle, NAV, VINGE, GEN_X, MØLLELAMPE } from './strom/moelle.js';
import { lavElektromagnet, LUP } from './strom/elektromagnet.js';
import { lavKontakt } from './kontakt.js';
import { visSti } from './sti.js';

const BORDE = { naal: 'Nålen', elmagnet: 'Elektromagneten', dynamo: 'Dynamoen' };
const $ = (id) => document.getElementById(id);
const FANG = 56; // px: så tæt på en ting skal fingeren være for at tage fat
const NAVN = { afbryder: 'Afbryder', batteri: 'Batteri', naal: 'Kompasnål', ledning: 'Ledning af kobber', nord: 'Nord', magnet: 'Magnet', spole: 'Spole', lampe: 'Lampe', vinger: 'Vinger', drejemagnet: 'Magnet', spoler: 'Spoler', moellelampe: 'Lampe', stativ: 'Stativ', soem: 'Søm af jern', clips: 'Clips', lup: 'Inde i jernet' };
// Det, man kan gøre med tingen, står ved navnet i laboratoriet, til man har gjort det
const GØR = { afbryder: 'tryk', batteri: 'tryk', ledning: 'træk op og ned', stativ: 'tryk', magnet: 'træk', vinger: 'stryg rundt' };
const TRÆKKES = ['ledning', 'magnet', 'vinger'];

let bord = null;
let hentBord = null; // henter bordet fra Blender. Til det er klar, står der ingenting på bordet (stårNu husker, hvad der skal op)
let stårNu = 'bord';
let spole = null; // spolen, magneten og lampen (trin 4), på det samme bord
let mølle = null; // vindmøllen og lampen (trin 5)
let elmagnet = null; // elektromagneten med clipsene (kun i laboratoriet)
let aktiv = false;
let trin = null; // turens trin, mens den kører
let lab = 'bord'; // det, der står på bordet i laboratoriet: Ørsteds ting ('bord'), 'elmagnet', 'spole' eller 'moelle'
let maskine = 'spole'; // det, "Dynamoen" viste sidst
const prøvet = new Set(); // det, man har rørt i laboratoriet. Indtil da viser en gul ring, hvor man tager fat
const rytme = lavRytme();
let udf = null; // udfordringen, der er i gang: { u, tid, mørkt, løst, ur, kort }
const klaret = new Set(); // … og dem, man har løst
let træk = null; // { id, finger, x, y, flyttet } mens en finger holder nålen eller ledningen
let viser = null; // { vinkel }: turen trækker selv nålen rundt ("Næste ›" før handlingen)
let timere = [];
let panelVist = '';
let drej = null; // { fra, til, tid } mens kameraet drejer
let vendteSig = false; // batteriet er vendt i trin 2, og nålen er på vej over
let slutMod = null; // { ur } når trinets mål er nået: ringene breder sig ud (trin 3), lampen har lyst i begge farver (trin 4), eller vinden tager over (trin 5)
let kontakter = {};
const mærker = new Map(); // id → et lille navn i scenen
const stråle = new THREE.Raycaster();
const tV = new THREE.Vector3();
const tV2 = new THREE.Vector3();
const tV3 = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);

const vent = (ms, f) => timere.push(setTimeout(f, ms));
function rydTimere() {
  for (const t of timere) clearTimeout(t);
  timere = [];
}

export function lav() {
  lavTurKnap($('strom'), [NÅLEN], () => startTur());
  bord = lavNålebord();
  bord.gruppe.visible = false;
  bord.vedKlik(() => { if (aktiv) lyd.tændes(); });
  spole = lavSpole(bord.gruppe);
  mølle = lavMoelle(bord.gruppe);
  elmagnet = lavElektromagnet(bord.gruppe);
  elmagnet.vedKlik(() => { if (aktiv) lyd.tændes(); });
  elmagnet.vedClips(() => { if (aktiv) lyd.tik(); });
  verden.scene.add(bord.gruppe);
  hentBord = lavHentBord({
    gruppe: bord.gruppe, aktiv: () => aktiv,
    klæd: (pynt) => bord.klæd(pynt, elmagnet.dele),
    vis: () => { bord.venter(false); visBord(stårNu); },
  });
  for (const id of Object.keys(NAVN)) {
    const m = Object.assign(document.createElement('p'), { className: `strom-mærke strom-${id}`, textContent: NAVN[id], hidden: true });
    if (GØR[id]) m.append(Object.assign(document.createElement('span'), { textContent: GØR[id], hidden: true }));
    $('stromVindue').append(m);
    mærker.set(id, m);
  }
  kontakter = { felt: lavKontakt($('stromFelt')), vind: lavKontakt($('stromVind')) };
  $('stromVind').addEventListener('click', () => { lyd.klik(); blæs(!kontakter.vind.til); });
  for (const b of document.querySelectorAll('[data-strom-bord]')) b.addEventListener('click', () => { lyd.klik(); vælg({ naal: 'bord', dynamo: maskine }[b.dataset.stromBord] ?? 'elmagnet'); });
  for (const b of document.querySelectorAll('[data-strom-maskine]')) b.addEventListener('click', () => { lyd.klik(); vælg(b.dataset.stromMaskine, { udf: true }); });
  for (const b of document.querySelectorAll('[data-strom-ringe]')) b.addEventListener('click', () => { lyd.klik(); sætRinge(Number(b.dataset.stromRinge)); });
  $('stromUdfListe').innerHTML = UDFORDRINGER.map((u) => `<button class="knap lille svag" data-strom-udf="${u.id}">${u.navn}</button>`).join('');
  // (på tabletten på højkant bliver scenen lavere, når folden åbnes)
  $('stromUdfListe').closest('details').addEventListener('toggle', () => {
    const før = verden.hul?.height;
    centrerVindue();
    if (aktiv && !trin && !kørerForløb() && Math.abs(verden.hul.height - før) > 1) tilLabSted();
  });
  $('stromUdfListe').addEventListener('click', (h) => {
    const b = h.target.closest('[data-strom-udf]');
    if (!b) return;
    lyd.klik();
    if (udf?.u.id === b.dataset.stromUdf) slutUdf();
    else startUdf(b.dataset.stromUdf);
  });
  $('stromUdfLuk').addEventListener('click', () => { lyd.klik(); slutUdf(); });
  $('stromFelt').addEventListener('click', () => { lyd.klik(); visFelt(!kontakter.felt.til); });
  $('stromStyrke').addEventListener('input', (h) => sætAmpere(Number(h.target.value)));
  $('stromForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  $('stromHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpStrom').classList.remove('skjult'); });
  $('stromHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpStrom').classList.add('skjult');
    startTur();
  });
  $('stromHvorfor').addEventListener('click', (h) => {
    const b = h.target.closest('[data-strom-kort]');
    if (!b) return;
    lyd.klik();
    visHvorfor(kort(KORT.find((k) => k.id === b.dataset.stromKort)), b);
  });
  lavTræk();
}

export function start() {
  aktiv = true;
  tegnUdf();
  sætVindue($('stromVindue'));
  verden.styring.autoRotate = false;
  verden.opdateringer.add(opdater);
  bord.gruppe.visible = true;
  lab = 'bord';
  bord.lampe.tænd();
  bord.venter(!hentBord.åbn());
  visBord(lab, true);
  tegnValg();
  forfra();
  kamera();
  const sted = tagVentStrøm();
  if (tagVentForløb([NÅLEN.id]) || (!sted && starterSelv(NÅLEN))) startTur();
  else if (sted) vis(sted);
}

// Et bord fra et link (data-gaa="strom:elmagnet", js/gaa.js). 'felt' er Nålen med strøm i ledningen og de små nåle
const LINKBORDE = { bord: 'bord', felt: 'bord', elmagnet: 'elmagnet', spole: 'spole', moelle: 'moelle' };
export function vis(id) {
  if (!aktiv || !LINKBORDE[id]) return;
  if (kørerForløb()) stopForløb();
  if (lab === LINKBORDE[id]) forfra();
  else vælg(LINKBORDE[id]);
  if (id !== 'felt') return;
  tænd(true);
  visFelt(true);
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  slutUdf();
  aktiv = false;
  hentBord.luk();
  slip();
  rydTimere();
  drej = null;
  stopKamera();
  begrænsDrejning(null);
  verden.opdateringer.delete(opdater);
  visBord(lab = 'bord', true); // (møllen og spolen står stille, og lampen er slukket, næste gang)
  bord.gruppe.visible = false;
  bord.lampe.sluk();
  bord.ring(null);
  $('hjælpStrom').classList.add('skjult');
}

function opdater(dt) {
  drejKamera(dt);
  if (viser && bord.klar()) flyt(viser.vinkel += dt * (ROLIG ? 12 : 2.6));
  if (viser && bord.felt.hel()) viser = null;
  if (trin === 'ringe' && bord.felt.hel() && !slutMod) {
    slutMod = { ur: 0 };
    bord.felt.skinne(false);
    bord.felt.blomst();
    lyd.klaret();
  }
  if (slutMod) slutMod.ur += dt;
  if (trin === 'spole' && !slutMod && spole.set.rød && spole.set.grøn) {
    slutMod = { ur: 0 };
    lyd.klaret();
  }
  if (trin === 'moelle' && !slutMod && mølle.klar()) {
    slutMod = { ur: 0 };
    mølle.blæs(true);
    lyd.klaret();
  }
  opdaterUdf(dt);
  const ved = ringVed();
  bord.ring(ved);
  elmagnet.ring(ved);
  const frit = !trin && !træk && !kørerForløb();
  const lysMangler = udf?.u.id === 'lys' && !udf.tid && !udf.løst;
  spole.vink((trin === 'spole' && forløbVenter() && !slutMod && !spole.viser() && !træk) || (frit && lab === 'spole' && (lysMangler || !prøvet.has('magnet'))));
  mølle.vink((trin === 'moelle' && forløbVenter() && !slutMod && !mølle.viser() && !træk && Math.abs(mølle.fart()) < 1) || (frit && lab === 'moelle' && (lysMangler || !prøvet.has('vinger')) && !mølle.blæser()));
  const rørt = [spole, mølle, elmagnet].map((x) => x.opdater(dt, verden.kamera)).includes(true);
  bord.opdater(dt, verden.kamera, rørt);
  tegnMærker();
  panel(dt);
}

// ---------- Kameraet ----------
// Bordet ses forfra og lidt oppefra. I trin 3 går kameraet rundt og ser langs ledningen, lidt fra siden, så ringene ses som ringe.
// På en høj og smal skærm står kameraet højere oppe.
const VINKEL = { hele: [0.05, 0.66], lab: [0.05, 0.62], felt: [-0.62, 0.42], ringe: [-1.0, 0.24], spole: [-0.36, 0.46], moelle: [0.68, 0.2], tvaers: [0.36, 0.62], elmagnet: [0.06, 0.3] };
const HELE = [[-8.4, 0, -1], [8.4, 0, -1], [-7, 3.9, -1.4], [7, 3.9, -1.4], [-7.4, 0, 5.8], [8.2, 0, 5.8]];
// Ringenes yderste punkter i hver ende af ledningen (r: den yderste ring og en halv lille nål)
const R = YDRE + 0.3;
const RINGE = [-4.8, 0, 4.8].flatMap((x) => [[x, FRI_HØJDE - R, NÅL.z], [x, FRI_HØJDE + R, NÅL.z], [x, FRI_HØJDE, NÅL.z - R], [x, FRI_HØJDE, NÅL.z + R]]);
const STEDER = { hele: HELE, lab: HELE, felt: [...HELE, [-4.4, 6.2, -1], [4.4, 6.2, -1]], ringe: RINGE,
  // Skinnen i begge ender (og magneten, når den er trukket helt ud), foden og lampens top
  spole: [[-8.3, 1.4, 0.8], [-8.3, 2.9, 0], [8.3, 1.4, 0.8], [8.3, 2.9, 0], [-3, 0, 1.8], [3, 0, 1.8], [-2, 5.9, -5.2], [1, 5.9, -5.2]],
  // Ledningen på tværs: begge stativer med
  tvaers: [...HELE, [0, 6.9, 8.2], [0, 0, 9.4], [0, 6.9, -7.3]],
  // Luppen, stativets top, batteriet og afbryderen
  elmagnet: [[LUP.x - 2.4, LUP.y, -1], [LUP.x, LUP.y + 2.4, -1], [3.9, 13.8, -2], [0, 13.4, -1], [-7.6, 0, 5.8], [8.2, 0, 5.8], [8.2, 0, -1]],
  // Vingernes cirkel, tårnets fod og lampen
  moelle: [...Array.from({ length: 12 }, (_, i) => [NAV.x, NAV.y + (VINGE + 0.2) * Math.cos((i * Math.PI) / 6), (VINGE + 0.2) * Math.sin((i * Math.PI) / 6)]), [0.5, 0, 2.6], [MØLLELAMPE[0] + 1.6, 0, MØLLELAMPE[2]], [MØLLELAMPE[0] + 1.4, 6.2, MØLLELAMPE[2]]] };
const retning = (om, op, v = new THREE.Vector3()) => v.set(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));

// Et sted som kassen fokusPå bruger: midten og de halve mål set fra kameraets retning (med perspektivet, som i js/lys.js)
function sted(navn) {
  const smal = THREE.MathUtils.clamp((1.2 - verden.hul.width / Math.max(1, verden.hul.height)) / 0.7, 0, 1);
  const [om, op0] = VINKEL[navn];
  const op = op0 + (navn === 'ringe' ? 0 : 0.22 * smal);
  const ret0 = retning(om, op);
  const højre = new THREE.Vector3(Math.cos(om), 0, Math.sin(om));
  const opad = new THREE.Vector3().crossVectors(ret0, højre);
  const p = STEDER[navn].map((x) => new THREE.Vector3(...x));
  const mål = p.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(p.length);
  const kasse = [8, 5];
  const t = Math.tan(THREE.MathUtils.degToRad(verden.kamera.fov / 2));
  for (let i = 0; i < 6; i++) {
    const { width: b, height: h } = verden.hul;
    const d = Math.max((kasse[0] * innerHeight) / (t * b), (kasse[1] * innerHeight) / (t * h)) * 1.06;
    const q = p.map((v) => {
      const w = v.clone().sub(mål);
      const k = d / Math.max(2, d - w.dot(ret0));
      return [w.dot(højre) * k, w.dot(opad) * k];
    });
    const [x0, x1] = [Math.min(...q.map((a) => a[0])), Math.max(...q.map((a) => a[0]))];
    const [y0, y1] = [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))];
    kasse[0] = (x1 - x0) / 2;
    kasse[1] = (y1 - y0) / 2;
    mål.addScaledVector(højre, (x0 + x1) / 2).addScaledVector(opad, (y0 + y1) / 2);
  }
  // Under en udfordring står opgaven øverst i scenen, så tingene får plads under den
  const bjælke = udfBund();
  if (bjælke) {
    const h = kasse[1] / Math.max(0.5, 1 - bjælke / Math.max(1, verden.hul.height));
    mål.addScaledVector(opad, h - kasse[1]);
    kasse[1] = h;
  }
  return { ret: ret0, om, op, mål, kasse: [kasse[0] * 1.03, kasse[1] * 1.03] };
}

// Drejer kameraet hen i stedets retning (uden at zoome) og sætter grænserne for, hvor meget man kan dreje
function ret(s) {
  drej = null;
  const { kamera: k, styring } = verden;
  const d = Math.max(k.position.distanceTo(styring.target), 8);
  Object.assign(styring, { minAzimuthAngle: -s.om - 0.6, maxAzimuthAngle: -s.om + 0.5, minPolarAngle: Math.PI / 2 - s.op - 0.45, maxPolarAngle: Math.PI / 2 - 0.08 });
  k.position.copy(styring.target).addScaledVector(s.ret, d);
}
// … i en blød bue, når der er langt (fokusPå flytter målet og afstanden imens)
function retBlødt(s) {
  const { styring } = verden;
  const fra = { om: -styring.getAzimuthalAngle(), op: Math.PI / 2 - styring.getPolarAngle() };
  if (ROLIG || Math.abs(fra.om - s.om) + Math.abs(fra.op - s.op) < 0.02) return ret(s);
  Object.assign(styring, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0.1, maxPolarAngle: Math.PI / 2 });
  drej = { fra, til: s, tid: 0 };
}
function drejKamera(dt) {
  if (!drej) return;
  drej.tid += dt / 1.8;
  if (drej.tid >= 1) return ret(drej.til);
  const k = THREE.MathUtils.smootherstep(drej.tid, 0, 1);
  const { kamera: kam, styring } = verden;
  const d = kam.position.distanceTo(styring.target);
  kam.position.copy(styring.target).addScaledVector(retning(THREE.MathUtils.lerp(drej.fra.om, drej.til.om, k), THREE.MathUtils.lerp(drej.fra.op, drej.til.op, k), tV), d);
}
const labSted = () => sted(lab !== 'bord' ? lab : bord.påTværs() ? 'tvaers' : kontakter.felt.til ? 'felt' : 'lab');
function tilLabSted() {
  const s = labSted();
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}
function kamera() {
  const s = labSted();
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// ---------- Handlingerne ----------
// Hvad der står på bordet: Ørsteds ting ('bord'), elektromagneten ('elmagnet'), spolen ('spole') eller vindmøllen ('moelle'). Det ene lægger sig ned, og det andet rejser sig
function visBord(navn, straks = false) {
  stårNu = navn;
  if (aktiv && !hentBord.klar()) [navn, straks] = [null, true]; // (rejser sig, når bordet er hentet)
  bord.vis(navn === 'bord', straks);
  spole.vis(navn === 'spole', straks);
  mølle.vis(navn === 'moelle', straks);
  elmagnet.vis(navn === 'elmagnet', straks);
}
// Laboratoriet skifter til et andet bord. behold: tingene bliver, som turen slap dem.
// udf: udfordringen "Lys i ti sekunder" må gerne skifte mellem spolen og vindmøllen
function vælg(navn, { behold = false, udf: bliv = false } = {}) {
  if (navn === lab && !behold) return;
  if (!bliv || udf?.u.bord !== 'spole') slutUdf();
  slip();
  lukHvorfor();
  rydBeskeder();
  lab = navn;
  if (navn === 'spole' || navn === 'moelle') maskine = navn;
  visBord(navn);
  if (!behold) stilOp();
  tegnValg();
  if (!behold) tilLabSted();
}
const bordNu = () => ({ bord: 'naal', elmagnet: 'elmagnet' }[lab] ?? 'dynamo');
const kilde = () => (lab === 'elmagnet' && !trin ? elmagnet : bord); // batteriet og afbryderen på det bord, der er fremme
// Knapperne og teksterne, der hører til det bord, der er fremme
function tegnValg() {
  const id = bordNu();
  for (const b of document.querySelectorAll('[data-strom-bord]')) vælgKnap(b, b.dataset.stromBord === id);
  for (const b of document.querySelectorAll('[data-strom-maskine]')) vælgKnap(b, b.dataset.stromMaskine === lab);
  for (const e of document.querySelectorAll('[data-strom-ved]')) e.hidden = !e.dataset.stromVed.split(' ').includes(lab);
  $('stromHvorfor').innerHTML = KORT.filter((k) => k.bord === id).map((k) => `<button class="hvorfor" data-strom-kort="${k.id}">${k.spørgsmål}</button>`).join('');
  $('stromMere').innerHTML = MERE[id].map((t) => `<p>${t}</p>`).join('');
  $('stromErligt').innerHTML = ÆRLIGT[id].map((t) => `<p>${t}</p>`).join('');
  visSti('strom', [{ tekst: BORDE[id] }]);
  panelVist = '';
  rytme.nulstil();
  panel();
}
function vælgKnap(b, til) {
  b.classList.toggle('valgt', til);
  b.setAttribute('aria-pressed', String(til));
}
function blæs(til) {
  kontakter.vind.sæt(til);
  mølle.blæs(til);
}
function tænd(til) {
  if (til === kilde().tændt()) return;
  kilde().tænd(til);
  if (!til) lyd.fjern();
}
function vendBatteri() {
  if (kilde().vender()) return;
  lyd.elektron();
  kilde().vendBatteri();
  vendteSig = true;
}
// Et tryk på stativet: Ledningen drejer en kvart omgang om kompasset, og kameraet går lidt rundt, så det forreste stativ ikke står i vejen
function drejLedning() {
  if (bord.drejer()) return;
  lyd.elektron();
  bord.drejLedning();
  if (!trin) tilLabSted();
}
function sætAmpere(a) {
  bord.ampere(a);
  elmagnet.ampere(a);
  $('stromStyrke').value = String(a);
  $('stromStyrkeTal').textContent = tal(a);
}
function sætRinge(antal) {
  elmagnet.ringe(antal);
  for (const b of document.querySelectorAll('[data-strom-ringe]')) vælgKnap(b, Number(b.dataset.stromRinge) === antal);
}
function visFelt(til) {
  const skift = til !== kontakter.felt.til;
  kontakter.felt.sæt(til);
  bord.felt.lab(til && lab === 'bord');
  spole.visFelt(til && lab === 'spole');
  if (!skift || trin || kørerForløb() || lab !== 'bord') return;
  tilLabSted(); // Forfra ses ringene fra kanten, så kameraet går lidt rundt om bordet, mens de er tændt
}
// Nålen hen til en vinkel på ringen (trin 3). Den sætter en lille nål ved hver plads, den kommer forbi
function flyt(vinkel) {
  bord.flytNål(vinkel);
  if (bord.felt.sæt(vinkel)) lyd.proton();
}
function forfra() {
  slutUdf();
  const drejet = lab === 'bord' && bord.påTværs();
  stilOp();
  if (drejet) tilLabSted();
}
function stilOp() {
  slip();
  visFelt(false);
  blæs(false);
  if (lab === 'spole') spole.opstil();
  else if (lab === 'moelle') mølle.opstil();
  else {
    if (lab === 'elmagnet') elmagnet.opstil();
    else bord.opstil();
    sætRinge(20);
    sætAmpere(STRØM);
  }
  panelVist = '';
  rytme.nulstil();
  panel();
}

// ---------- Udfordringerne ----------
// Opgaven og det, der mangler, står øverst i scenen. Er den løst, kommer kortet med "✓" og vejen videre
function startUdf(id) {
  if (trin || kørerForløb()) return;
  slutUdf();
  const u = UDFORDRINGER.find((x) => x.id === id);
  if (lab === u.bord) forfra();
  else vælg(u.bord);
  if (u.strøm) {
    sætAmpere(u.strøm);
    tænd(true);
  }
  udf = { u, tid: 0, mørkt: Infinity, løst: false, ur: 0, kort: false };
  tegnUdf();
  $('stromUdfListe').closest('details').open = true;
  centrerVindue(); // (panelet er blevet højere)
  tilLabSted();
  $('strom').scrollTo({ top: 0, behavior: ROLIG ? 'auto' : 'smooth' }); // (på telefonen er folden længere nede end scenen)
}
function slutUdf() {
  if (!udf) return;
  udf = null;
  lukFærdig();
  tegnUdf();
}
function tegnUdf() {
  $('stromUdf').hidden = !udf;
  $('stromUdfOpgave').textContent = udf?.u.opgave ?? '';
  $('stromUdfAntal').textContent = klaret.size ? `${klaret.size} af ${UDFORDRINGER.length} ✓` : '';
  for (const b of $('stromUdfListe').children) {
    const u = UDFORDRINGER.find((x) => x.id === b.dataset.stromUdf);
    vælgKnap(b, u === udf?.u);
    b.textContent = `${u.navn}${klaret.has(u.id) ? ' ✓' : ''}`;
  }
}
// Så langt når opgaven ned i scenen (px)
function udfBund() {
  const b = $('stromUdf');
  return b.hidden ? 0 : b.offsetTop + b.offsetHeight;
}
// Hvor langt er man? Giver [teksten under opgaven, løst]
function udfStatus(dt) {
  const { u } = udf;
  if (u.id === 'clips') {
    const n = elmagnet.hænger();
    return [`${n} af ${u.antal} clips`, n >= u.antal];
  }
  if (u.id === 'nord') {
    const { strøm, grader: g, iRo } = bord.tilstand();
    const skæv = Math.round(Math.abs(Math.atan2(Math.sin((g * Math.PI) / 180), Math.cos((g * Math.PI) / 180)) * 180) / Math.PI);
    udf.tid = Math.abs(strøm) >= u.mindst - 0.01 && skæv <= u.grader && iRo && !bord.drejer() ? udf.tid + dt : 0;
    const tekst = !bord.tændt() ? 'Tænd for strømmen' : Math.abs(strøm) < u.mindst - 0.01 && !bord.vender() ? `Brug mindst ${u.mindst} ampere` : `Nålen er drejet ${skæv} grader væk fra nord`;
    return [tekst, udf.tid >= u.ro];
  }
  const { rød, grøn } = (lab === 'moelle' ? mølle : spole).tilstand();
  udf.mørkt = Math.max(rød, grøn) > 0.1 ? 0 : udf.mørkt + dt;
  udf.tid = udf.mørkt <= u.mørkt ? udf.tid + dt : 0;
  return [`${Math.min(u.sekunder, Math.floor(udf.tid))} af ${u.sekunder} sekunder`, udf.tid >= u.sekunder];
}
function opdaterUdf(dt) {
  if (!udf) return;
  if (udf.kort) {
    if (!færdigInfo()) slutUdf(); // (kortet er lukket ved siden af)
    return;
  }
  if (!udf.løst) {
    const [tekst, løst] = udfStatus(dt);
    if ($('stromUdfStatus').textContent !== tekst) $('stromUdfStatus').textContent = tekst;
    if (!løst) return;
    udf.løst = true;
    klaret.add(udf.u.id);
    lyd.klaret();
    tegnUdf();
  }
  udf.ur += dt;
  if (udf.ur < 1.1 || træk) return; // man skal lige nå at se det
  udf.kort = true;
  const videre = UDFORDRINGER.find((x) => !klaret.has(x.id));
  const leg = { tekst: 'Leg videre', gør: () => slutUdf() };
  visFærdig($('strom'), { titel: udf.u.titel, tekst: udf.u.tekst, veje: videre ? [{ tekst: 'Næste udfordring ›', primær: true, gør: () => startUdf(videre.id) }, leg] : [{ ...leg, primær: true }] });
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu
function ting() {
  if (!hentBord.klar()) return [];
  if (trin === 'taend') return ['afbryder', 'naal'];
  if (trin === 'vend') return ['batteri', 'afbryder', 'naal'];
  if (trin === 'ringe') return bord.klar() ? ['naal'] : [];
  if ((trin ?? lab) === 'spole') return ['magnet'];
  if ((trin ?? lab) === 'moelle') return ['vinger'];
  if (lab === 'elmagnet') return ['afbryder', 'batteri'];
  return ['afbryder', 'batteri', 'naal', 'ledning', 'stativ'];
}
function påSkærm(v) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  v.project(verden.kamera);
  return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
}
function sigt(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
}
// Stedet på spolens akse, der er tættest på fingerens stråle, så magneten følger fingeren præcist, også med perspektivet
function påAksen(x, y) {
  sigt(x, y);
  const { origin: o, direction: d } = stråle.ray;
  const [w, f] = [d.x * o.x + d.y * (o.y - AKSE) + d.z * o.z, 1 - d.x * d.x];
  return f < 1e-4 ? o.x : (o.x - d.x * w) / f;
}
// Fingerens sted på vingernes flade: vinklen om navet og afstanden til det
function påVingerne(x, y) {
  sigt(x, y);
  const { origin: o, direction: d } = stråle.ray;
  const k = (NAV.x - o.x) / d.x;
  if (!(k > 0)) return { vinkel: 0, r: Infinity };
  const [op, ud] = [o.y + d.y * k - NAV.y, o.z + d.z * k - NAV.z];
  return { vinkel: Math.atan2(ud, op), r: Math.hypot(op, ud) };
}
const punkt = (id, v) => (id === 'magnet' ? spole.punkt(id, v) : id === 'vinger' ? mølle.punkt(id, v) : bord.punkt(id, v));
// Så langt er fingeren fra tingen. Afbryderen, batteriet og ledningen er lange, så der måles til en streg gennem dem
function afstandTil(id, x, y) {
  if (id === 'vinger') return Math.max(0, påVingerne(x, y).r - VINGE) * 40; // (ca. 40 px pr. cm)
  const c = punkt(id, tV).clone();
  const halv = { afbryder: 1.8, batteri: 2.2, ledning: 1.8, magnet: 2.6 }[id] ?? 0;
  const langs = id === 'ledning' ? bord.langs(tV3) : X;
  let bedst = Infinity;
  for (const k of halv ? [-1, -0.5, 0, 0.5, 1] : [0]) {
    const p = påSkærm(tV2.copy(c).addScaledVector(langs, k * halv));
    bedst = Math.min(bedst, Math.hypot(p.x - x, p.y - y));
  }
  return bedst;
}

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (!aktiv || træk || (kørerForløb() && !forløbVenter() && !document.querySelector('#strom .forløb-linje[data-fase="så"]'))) return;
    let bedst = null;
    for (const id of ting()) {
      const a = afstandTil(id, h.clientX, h.clientY);
      if (a < FANG && (!bedst || a < bedst.a)) bedst = { id, a };
    }
    // Et tryk på selve navnet ("Batteri tryk") virker også, selv om det står et stykke fra tingen
    const navn = ting().find((id) => {
      const r = id !== 'vinger' && !mærker.get(id)?.hidden && mærker.get(id)?.getBoundingClientRect();
      return r && h.clientX > r.left - 4 && h.clientX < r.right + 4 && h.clientY > r.top - 4 && h.clientY < r.bottom + 4;
    });
    if (navn) bedst = { id: navn, a: 0 };
    if (!bedst) return;
    h.stopPropagation(); // (kameraet må ikke dreje med)
    verden.styring.enabled = false;
    træk = { id: bedst.id, finger: h.pointerId, x: h.clientX, y: h.clientY, cm: bord.cm(), flyttet: false };
    // Magneten følger fingeren fra den første pixel, så lampen svarer med det samme
    if (bedst.id === 'magnet') {
      træk.greb = spole.x() - påAksen(h.clientX, h.clientY);
      spole.hold(spole.x());
    }
    if (bedst.id === 'vinger') strygVinger(h);
  }, { capture: true });
  addEventListener('pointermove', (h) => {
    if (!træk || h.pointerId !== træk.finger) return;
    if (træk.id === 'magnet') spole.hold(påAksen(h.clientX, h.clientY) + træk.greb);
    if (træk.id === 'vinger') strygVinger(h);
    if (!træk.flyttet && Math.hypot(h.clientX - træk.x, h.clientY - træk.y) < 8) return;
    if (!træk.flyttet && kørerForløb()) forløbRørt();
    træk.flyttet = true;
    if (!trin && TRÆKKES.includes(træk.id)) prøvet.add(træk.id);
    if (træk.id === 'naal' && trin === 'ringe') {
      viser = null;
      // Fingeren styrer kun vinklen om ledningen: Nålen bliver på ringen
      const c = påSkærm(tV.set(0, bord.cm() + NÅL.y, NÅL.z));
      const øst = påSkærm(tV2.set(0, bord.cm() + NÅL.y, NÅL.z + 2));
      const op = påSkærm(tV.set(0, bord.cm() + NÅL.y + 2, NÅL.z));
      const [a, b, p, q] = [øst.x - c.x, op.x - c.x, øst.y - c.y, op.y - c.y];
      const [dx, dy] = [h.clientX - c.x, h.clientY - c.y];
      const det = a * q - b * p;
      if (Math.abs(det) < 1 || Math.hypot(dx, dy) < 12) return;
      flytTil(Math.atan2((a * dy - p * dx) / det, (dx * q - dy * b) / det));
    } else if (træk.id === 'ledning') {
      const px = Math.abs(påSkærm(tV.set(0, 3, NÅL.z)).y - påSkærm(tV2.set(0, 4, NÅL.z)).y);
      bord.højde(THREE.MathUtils.clamp(træk.cm + (træk.y - h.clientY) / Math.max(4, px), ...AFSTANDE));
    }
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      if (!træk || h.pointerId !== træk.finger) return;
      const { flyttet, id } = træk;
      slip();
      if (slags === 'pointercancel') return;
      if (flyttet) {
        if (id === 'magnet' && !slutMod && forløbVenter()) {
          const { rød, grøn } = spole.set;
          forløbVink(rød && grøn ? '' : rød || grøn ? 'Lampen lyste! Træk nu magneten den anden vej.' : 'Prøv at trække magneten hurtigere, helt ind og ud af spolen.');
        }
        if (id === 'vinger' && !slutMod && forløbVenter()) forløbVink('Godt! Stryg igen, så møllen får mere fart på.');
        if (trin === 'ringe' && !bord.felt.hel()) forløbVink('Godt på vej. Træk nålen videre, helt rundt om ledningen.');
        return;
      }
      if (kørerForløb()) forløbRørt();
      if (!trin && !TRÆKKES.includes(id)) prøvet.add(id);
      if (id === 'afbryder') { lyd.klik(); tænd(!kilde().tændt()); }
      else if (id === 'stativ') drejLedning();
      else if (id === 'batteri') vendBatteri();
      else if (id === 'naal' && trin !== 'ringe') { bord.puf(); lyd.tik(); }
      else if (id === 'vinger') { mølle.puf(); lyd.tik(); }
    });
  }
}

// Fingeren stryger hen over vingerne. Uden for dem slipper den, og kommer den ind igen, tager den fat igen
function strygVinger(h) {
  const { vinkel, r } = påVingerne(h.clientX, h.clientY);
  if (r < VINGE + 1.2) mølle.hold(vinkel, r);
  else mølle.slip();
}

// Fra den vinkel, nålen har, til fingerens ad den korteste vej, så ingen plads bliver sprunget over ved et hurtigt træk
function flytTil(vinkel) {
  const fra = bord.vinkel();
  const d = Math.atan2(Math.sin(vinkel - fra), Math.cos(vinkel - fra));
  const n = Math.max(1, Math.ceil(Math.abs(d) / 0.2));
  for (let i = 1; i <= n; i++) flyt(fra + (d * i) / n);
}

function slip() {
  if (!træk) return;
  træk = null;
  spole.slip();
  mølle.slip();
  verden.styring.enabled = true;
}

// ---------- Mærkerne i scenen ----------
function navneNu() {
  if (!hentBord.klar()) return [];
  if (trin === 'taend') return bord.tændt() ? ['nord', 'naal'] : ['nord', 'naal', 'ledning', 'afbryder'];
  if (trin === 'vend') return ['nord', 'batteri'];
  if (trin === 'ringe') return [];
  if ((trin ?? lab) === 'spole') return ['magnet', 'spole', 'lampe'];
  if ((trin ?? lab) === 'moelle') return ['vinger', 'drejemagnet', 'spoler', 'moellelampe'];
  if (lab === 'elmagnet') return ['soem', 'afbryder', 'batteri', 'clips', 'lup'];
  return ['nord', 'afbryder', 'batteri', 'ledning', 'stativ'];
}
// Hvor navnet står: over tingen (−1) eller under den (1)
const PLADS = { afbryder: [1, 0, 0.1, 6.0], batteri: [1, -3.6, 0.1, 6.0], naal: [1, -4.9, 0.4, 0.4], ledning: [-1, 4.4, 0.5, NÅL.z], nord: [1, 3.9, 0.5, NÅL.z + 0.4], magnet: [1, 0, AKSE - 1.9, 0], spole: [1, 0, 0.1, 1.9], lampe: [-1, -0.6, 5.7, -5.2],
  vinger: [1, NAV.x, NAV.y - VINGE - 0.3, 0], drejemagnet: [1, GEN_X + 2.1, NAV.y + 0.4, 1.4], spoler: [1, GEN_X, NAV.y - 2.9, 1], moellelampe: [-1, MØLLELAMPE[0], 5.7, MØLLELAMPE[2]],
  stativ: [1, 0, -1.2, 1.3], soem: [1, 2.1, 7.6, -1], clips: [-1, -3.9, 0.4, -1], lup: [-1, LUP.x, LUP.y + 2.4, LUP.z] };
PLADS.afbryder[1] = 4.2;

function tegnMærker() {
  const nu = $('strom').classList.contains('fl-slut-kort') ? [] : navneNu();
  const r = $('stromVindue').getBoundingClientRect();
  const brugt = [];
  const øverst = udfBund() + 6;
  for (const [id, m] of mærker) {
    const vis = nu.includes(id) && træk?.id !== id;
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    const [side, x0, y0, z0] = PLADS[id];
    const gør = m.querySelector('span');
    if (gør) gør.hidden = Boolean(trin) || kørerForløb() || (prøvet.has(id) && !(udf && !udf.løst && id !== 'afbryder'));
    // Ledningen og stativet flytter sig. Ligger ledningen på tværs, står dens navn ved det bageste stativ, så det ikke dækker nålen
    if (id === 'ledning' || id === 'stativ') tV.copy(tV2.set(0, y0, id === 'stativ' ? z0 : 0).add(bord.punkt(id, tV3, bord.påTværs())));
    else tV.set(id === 'magnet' ? spole.x() + 1.9 : x0, y0, z0);
    const p = påSkærm(tV);
    const [b, h] = [m.offsetWidth, m.offsetHeight];
    const x = THREE.MathUtils.clamp(p.x - r.left - b / 2, 6, r.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - r.top - (side < 0 ? h : 0), øverst, r.height - h - 6);
    for (const q of brugt) if (x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + h + 3 && y + h + 3 > q.y) y = Math.max(øverst, q.y - h - 3); // aldrig oven i hinanden (stilguiden B18)
    brugt.push({ x, y, b });
    m.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}

// Den gule ring om det, man skal trykke på eller tage fat i
function ringVed() {
  if (!hentBord.klar()) return null;
  if (trin === 'taend') return bord.tændt() ? null : 'afbryder';
  if (trin === 'vend') return vendteSig || bord.vender() ? null : 'batteri';
  if (trin === 'ringe') return bord.klar() && !viser && !bord.felt.hel() && træk?.id !== 'naal' ? 'naal' : null;
  if (trin || kørerForløb() || (lab !== 'bord' && lab !== 'elmagnet') || kilde().tændt()) return null;
  return udf || !prøvet.has('afbryder') ? 'afbryder' : null;
}

// ---------- Panelerne ----------
const tal = (a, d = 1) => `${a.toFixed(d).replace('.', ',')} A`;
// To tal i panelet: navnet til venstre og tal og enhed i faste felter til højre (stilguiden A10)
function visTal(rækker) {
  const dl = $('stromTal');
  if (dl.children.length !== rækker.length) dl.innerHTML = rækker.map(() => '<div><dt></dt><dd></dd></div>').join('');
  rækker.forEach(([navn, værdi, enhed], i) => {
    const [dt, dd] = dl.children[i].children;
    if (dt.textContent !== navn) dt.textContent = navn;
    sætLevende(dd, '', værdi, enhed);
  });
}
function visPanel(p, rækker) {
  if ($('stromTitel').textContent !== p.titel) {
    $('stromTitel').textContent = p.titel;
    $('stromTekst').textContent = p.tekst;
  }
  visTal(rækker);
}
function panel(dt = 0) {
  if (kørerForløb() && trin) return;
  if (lab !== 'bord') {
    if (!rytme(dt)) return; // højst fire gange i sekundet
    if (lab === 'elmagnet') {
      const { tændt, ampere, ringe, clips } = elmagnet.tilstand();
      return visPanel(ELMAGNET[elmagnetPanel(tændt ? ampere : 0, ringe)], [['Strømmen', fastTal(tændt ? ampere : 0, 1), 'A'], ['Løfter', String(clips), 'clips']]);
    }
    if (lab === 'spole') {
      const { fart, u } = spole.top;
      return visPanel(DYNAMO[spolePanel(u)], [['Magnetens fart, højst', fastTal(fart), 'cm/s'], ['Spændingen, højst', fastTal(lampeVolt(u), 1), 'V']]);
    }
    const fart = mølle.fart();
    return visPanel(DYNAMO[møllePanel(fart)], [['Omgange i sekundet', fastTal(omgange(fart), 1), ''], ['Spændingen, højst', fastTal(lampeVolt(fart * MØLLE.styrke), 1), 'V']]);
  }
  if (bord.drejer()) return; // (teksten skifter, når ledningen ligger stille)
  const { ampere, vendt, tændt } = bord.tilstand();
  const strøm = tændt ? ampere * (vendt ? -1 : 1) : 0;
  const cm = Math.round(bord.cm() * 10) / 10;
  const tværs = bord.påTværs();
  const g = Math.round(udslag({ strøm, cm, drejet: bord.drejet() }));
  const nøgle = [strøm, cm, g].join();
  if (nøgle === panelVist) return;
  panelVist = nøgle;
  visPanel(PANEL[panelFor(strøm, g, tværs)], [['Strømmen', fastTal(Math.abs(strøm), 1), 'A'], ['Nålen drejer', String(Math.abs(g)), 'grader']]);
}

const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar, link: k.link });

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  slutUdf();
  lukHvorfor();
  startForløb(NÅLEN, DEL);
}
function trinStart(id, opsæt) {
  slutUdf();
  rydTimere();
  rydBeskeder();
  slip();
  trin = id;
  viser = null;
  slutMod = null;
  vendteSig = false;
  visFelt(false);
  bord.felt.skinne(false);
  visBord(id === 'spole' || id === 'moelle' ? id : 'bord');
  opsæt();
  visSti('strom', [{ tekst: BORDE[id === 'spole' || id === 'moelle' ? 'dynamo' : 'naal'] }]);
}
const grader = () => bord.tilstand().grader;

const DEL = {
  trin: {
    taend: {
      start: () => trinStart('taend', () => bord.opstil()),
      knapper: [{ id: 'taend', tekst: 'Tænd for strømmen', gør: () => tænd(true), valgt: () => bord.tændt() }],
      færdig: () => bord.tændt() && grader() > 40,
      visMig: () => tænd(true),
    },
    vend: {
      start: () => trinStart('vend', () => bord.opstil({ til: true })),
      knapper: [{ id: 'vend', tekst: 'Vend batteriet', gør: () => vendBatteri() }],
      færdig: () => vendteSig && !bord.vender() && Math.abs(grader()) > 40 && Math.sign(grader()) === (bord.vendt() ? -1 : 1),
      visMig: () => { tænd(true); vendBatteri(); },
    },
    ringe: {
      start: () => trinStart('ringe', () => {
        bord.opstil({ til: true });
        bord.frigør(true);
        bord.felt.skinne(true);
      }),
      mærke: 'Et magnetfelt',
      færdig: () => Boolean(slutMod) && slutMod.ur > (ROLIG ? 0.2 : 3.2),
      visMig: () => { viser = { vinkel: bord.vinkel() }; },
    },
    spole: {
      start: () => trinStart('spole', () => spole.opstil()),
      mærke: 'Du laver strøm',
      færdig: () => Boolean(slutMod) && slutMod.ur > 0.7,
      visMig: () => spole.visMig(),
    },
    moelle: {
      start: () => trinStart('moelle', () => mølle.opstil()),
      mærke: 'En generator',
      færdig: () => Boolean(slutMod) && slutMod.ur > (ROLIG ? 1 : 3),
      visMig: () => mølle.visMig(),
    },
  },
  fokus: (navn) => {
    // Turens sidste kort har intet fokus: Så bliver kameraet ved det, der står på bordet
    const s = sted(navn ? navn : ['ringe', 'spole', 'moelle'].includes(trin) ? trin : 'hele');
    retBlødt(s);
    return { mål: s.mål, kasse: s.kasse };
  },
  veje: [
    { tekst: 'Leg med strømmen', primær: true, her: true, gør: () => requestAnimationFrame(() => aktiv && kamera()) },
    { tekst: KORT[0].spørgsmål, hvorfor: kort(KORT[0]) },
    { tekst: 'Kig ind i batteriet', gør: () => { location.hash = '#batteri'; } },
  ],
  slut: () => {
    // Laboratoriet åbner det bord, turen slap (stilguiden B7), og møllen drejer videre, hvis vinden blæser
    const sidst = trin;
    trin = null;
    viser = null;
    slutMod = null;
    rydTimere();
    bord.ring(null);
    bord.felt.skinne(false);
    if (sidst) vælg(sidst === 'spole' || sidst === 'moelle' ? sidst : 'bord', { behold: true });
    if (sidst === 'ringe') {
      bord.opstil({ til: true });
      visFelt(true);
    }
    kontakter.vind.sæt(mølle.blæser());
    sætAmpere(STRØM); // (skyderen kan stå et andet sted fra før turen)
    if (['ringe', 'spole', 'moelle'].includes(sidst)) requestAnimationFrame(() => aktiv && !kørerForløb() && kamera());
  },
};

// ---------- Til tests (?test) ----------
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    trin: () => trin,
    synlig: () => bord.gruppe.visible && hentBord.klar(), // (sand, når bordet er hentet og fremme)
    henter: () => aktiv && !hentBord.klar(),
    opdateres: () => verden.opdateringer.has(opdater),
    tilstand: () => ({ ...bord.tilstand(), hel: bord.felt.hel(), sat: bord.felt.sat(), klar: bord.klar(), drejer: Boolean(drej), felt: kontakter.felt.til }),
    tænd, vendBatteri, drejLedning, visFelt, flytTil, vælg, blæs, ting, sætRinge, startUdf, slutUdf,
    elmagnet: () => ({ ...elmagnet.tilstand(), synlig: elmagnet.synlig() }),
    udf: () => ({ id: udf?.u.id ?? null, løst: udf?.løst ?? false, tid: udf?.tid ?? 0, klaret: [...klaret], kort: færdigInfo(), status: $('stromUdf').hidden ? '' : $('stromUdfStatus').textContent }),
    lab: () => lab,
    blender: () => bord.blender(), // bordet fra Blender, eller null, når det er det gamle
    prøvet: () => [...prøvet],
    ampere: sætAmpere,
    højde: (cm) => bord.højde(cm, true),
    // Hvor en ting står på skærmen, og et sted på ringen om ledningen (til at trække med musen)
    plads: (id) => påSkærm(punkt(id, new THREE.Vector3())),
    ringPlads: (vinkel) => påSkærm(bord.ringPlads(vinkel, new THREE.Vector3())),
    trækker: () => træk?.id ?? null,
    spole: () => ({ ...spole.tilstand(), synlig: spole.synlig(), viser: spole.viser() }),
    magnetPlads: (x) => påSkærm(new THREE.Vector3(x, AKSE, 0)),
    hold: (x) => spole.hold(x),
    slipMagnet: () => spole.slip(),
    mølle: () => ({ ...mølle.tilstand(), synlig: mølle.synlig(), viser: mølle.viser() }),
    // Et sted på vingernes cirkel på skærmen (vinklen går fra op med uret set forfra), og et strøg uden finger (til billeder)
    vingePlads: (v, r = 3) => påSkærm(new THREE.Vector3(NAV.x, NAV.y + r * Math.cos(v), r * Math.sin(v))),
    stryg(v) { mølle.hold(v, 3); },
    slipVinger: () => mølle.slip(),
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05);
    },
  };
}
