// Strøm og magneter (#strom, docs/plan-strom.md): en del i verdenen Elektricitet. Turen "Nålen og spolen" (fem trin) og et
// laboratorium med to borde: "Nålen" (Ørsteds bord med en ledning over en kompasnål, et batteri, man kan vende, og en afbryder) og
// "Dynamoen" (spolen fra trin 4 og vindmøllen fra trin 5, med et skift mellem dem).
// Bordet i 3D står i js/strom/bord.js, de små nåle i js/strom/felt.js, spolen (trin 4) i js/strom/spole.js, vindmøllen (trin 5) i
// js/strom/moelle.js, fysikken og panelets tekster i js/data/strom.js og turens
// tekster i js/data/forloeb/strom.js. Man trykker på afbryderen og batteriet og trækker nålen rundt om ledningen (trin 3) eller
// ledningen op og ned (laboratoriet). Et tryk på nålen puffer til den (det står ingen steder, stilguiden C3).

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, lavTurKnap } from './forloeb.js';
import { NÅLEN } from './data/forloeb/strom.js';
import { PANEL, DYNAMO, KORT, MERE, ÆRLIGT, STRØM, AFSTANDE, MØLLE, udslag, panelFor, spolePanel, møllePanel, lampeVolt, omgange } from './data/strom.js';
import { lavRytme, fastTal, sætLevende } from './data/levende-tal.js';
import { lavNålebord, NÅL, FRI_HØJDE } from './strom/bord.js';
import { YDRE } from './strom/felt.js';
import { lavSpole, AKSE } from './strom/spole.js';
import { lavMoelle, NAV, VINGE, GEN_X, MØLLELAMPE } from './strom/moelle.js';
import { lavKontakt } from './kontakt.js';
import { visSti } from './sti.js';

const BORDE = { naal: 'Nålen', dynamo: 'Dynamoen' };
const $ = (id) => document.getElementById(id);
const FANG = 56; // px: så tæt på en ting skal fingeren være for at tage fat
const NAVN = { afbryder: 'Afbryder', batteri: 'Batteri', naal: 'Kompasnål', ledning: 'Ledning af kobber', nord: 'Nord', magnet: 'Magnet', spole: 'Spole', lampe: 'Lampe', vinger: 'Vinger', drejemagnet: 'Magnet', spoler: 'Spoler', moellelampe: 'Lampe' };

let bord = null;
let spole = null; // spolen, magneten og lampen (trin 4), på det samme bord
let mølle = null; // vindmøllen og lampen (trin 5)
let aktiv = false;
let trin = null; // turens trin, mens den kører
let lab = 'bord'; // det, der står på bordet i laboratoriet: Ørsteds ting ('bord'), 'spole' eller 'moelle'
let maskine = 'spole'; // det, "Dynamoen" viste sidst
const prøvet = new Set(); // det, man har rørt i laboratoriet. Indtil da viser en gul ring, hvor man tager fat
const rytme = lavRytme();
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
  verden.scene.add(bord.gruppe);
  for (const id of Object.keys(NAVN)) {
    const m = Object.assign(document.createElement('p'), { className: `strom-mærke strom-${id}`, textContent: NAVN[id], hidden: true });
    $('stromVindue').append(m);
    mærker.set(id, m);
  }
  kontakter = { felt: lavKontakt($('stromFelt')), vind: lavKontakt($('stromVind')) };
  $('stromVind').addEventListener('click', () => { lyd.klik(); blæs(!kontakter.vind.til); });
  for (const b of document.querySelectorAll('[data-strom-bord]')) b.addEventListener('click', () => { lyd.klik(); vælg(b.dataset.stromBord === 'dynamo' ? maskine : 'bord'); });
  for (const b of document.querySelectorAll('[data-strom-maskine]')) b.addEventListener('click', () => { lyd.klik(); vælg(b.dataset.stromMaskine); });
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
  sætVindue($('stromVindue'));
  verden.styring.autoRotate = false;
  verden.opdateringer.add(opdater);
  bord.gruppe.visible = true;
  lab = 'bord';
  visBord(lab, true);
  bord.lampe.tænd();
  tegnValg();
  forfra();
  kamera();
  if (tagVentForløb([NÅLEN.id]) || starterSelv(NÅLEN)) startTur();
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  aktiv = false;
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
  bord.ring(ringVed());
  const frit = !trin && !træk && !kørerForløb();
  spole.vink((trin === 'spole' && forløbVenter() && !slutMod && !spole.viser() && !træk) || (frit && lab === 'spole' && !prøvet.has('magnet')));
  mølle.vink((trin === 'moelle' && forløbVenter() && !slutMod && !mølle.viser() && !træk && Math.abs(mølle.fart()) < 1) || (frit && lab === 'moelle' && !prøvet.has('vinger') && !mølle.blæser()));
  const rørt = spole.opdater(dt, verden.kamera);
  bord.opdater(dt, verden.kamera, mølle.opdater(dt, verden.kamera) || rørt);
  tegnMærker();
  panel(dt);
}

// ---------- Kameraet ----------
// Bordet ses forfra og lidt oppefra. I trin 3 går kameraet rundt og ser langs ledningen, lidt fra siden, så ringene ses som ringe.
// På en høj og smal skærm står kameraet højere oppe.
const VINKEL = { hele: [0.05, 0.66], lab: [0.05, 0.62], felt: [-0.62, 0.42], ringe: [-1.0, 0.24], spole: [-0.36, 0.46], moelle: [0.68, 0.2] };
const HELE = [[-8.4, 0, -1], [8.4, 0, -1], [-7, 3.9, -1.4], [7, 3.9, -1.4], [-7.4, 0, 5.8], [8.2, 0, 5.8]];
// Ringenes yderste punkter i hver ende af ledningen (r: den yderste ring og en halv lille nål)
const R = YDRE + 0.3;
const RINGE = [-4.8, 0, 4.8].flatMap((x) => [[x, FRI_HØJDE - R, NÅL.z], [x, FRI_HØJDE + R, NÅL.z], [x, FRI_HØJDE, NÅL.z - R], [x, FRI_HØJDE, NÅL.z + R]]);
const STEDER = { hele: HELE, lab: HELE, felt: [...HELE, [-4.4, 6.2, -1], [4.4, 6.2, -1]], ringe: RINGE,
  // Skinnen i begge ender (og magneten, når den er trukket helt ud), foden og lampens top
  spole: [[-8.3, 1.4, 0.8], [-8.3, 2.9, 0], [8.3, 1.4, 0.8], [8.3, 2.9, 0], [-3, 0, 1.8], [3, 0, 1.8], [-2, 5.9, -5.2], [1, 5.9, -5.2]],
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
const labSted = () => sted(lab !== 'bord' ? lab : kontakter.felt.til ? 'felt' : 'lab');
function kamera() {
  const s = labSted();
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// ---------- Handlingerne ----------
// Hvad der står på bordet: Ørsteds ting ('bord'), spolen ('spole') eller vindmøllen ('moelle'). Det ene lægger sig ned, og det andet rejser sig
function visBord(navn, straks = false) {
  bord.vis(navn === 'bord', straks);
  spole.vis(navn === 'spole', straks);
  mølle.vis(navn === 'moelle', straks);
}
// Laboratoriet skifter til et andet bord. behold: tingene bliver, som turen slap dem
function vælg(navn, { behold = false } = {}) {
  if (navn === lab && !behold) return;
  slip();
  lukHvorfor();
  rydBeskeder();
  lab = navn;
  if (navn !== 'bord') maskine = navn;
  visBord(navn);
  if (!behold) forfra();
  tegnValg();
  if (behold) return;
  const s = labSted();
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}
const bordNu = () => (lab === 'bord' ? 'naal' : 'dynamo');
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
  if (til === bord.tændt()) return;
  bord.tænd(til);
  if (!til) lyd.fjern();
}
function vendBatteri() {
  if (bord.vender()) return;
  lyd.elektron();
  bord.vendBatteri();
  vendteSig = true;
}
function sætAmpere(a) {
  bord.ampere(a);
  $('stromStyrkeTal').textContent = tal(a);
}
function visFelt(til) {
  const skift = til !== kontakter.felt.til;
  kontakter.felt.sæt(til);
  bord.felt.lab(til && lab === 'bord');
  spole.visFelt(til && lab === 'spole');
  if (!skift || trin || kørerForløb() || lab !== 'bord') return;
  // Forfra ses ringene fra kanten, så kameraet går lidt rundt om bordet, mens de er tændt
  const s = sted(til ? 'felt' : 'lab');
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}
// Nålen hen til en vinkel på ringen (trin 3). Den sætter en lille nål ved hver plads, den kommer forbi
function flyt(vinkel) {
  bord.flytNål(vinkel);
  if (bord.felt.sæt(vinkel)) lyd.proton();
}
function forfra() {
  slip();
  visFelt(false);
  blæs(false);
  if (lab === 'spole') spole.opstil();
  else if (lab === 'moelle') mølle.opstil();
  else {
    bord.opstil();
    $('stromStyrke').value = String(STRØM);
    sætAmpere(STRØM);
  }
  panelVist = '';
  rytme.nulstil();
  panel();
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu
function ting() {
  if (trin === 'taend') return ['afbryder', 'naal'];
  if (trin === 'vend') return ['batteri', 'afbryder', 'naal'];
  if (trin === 'ringe') return bord.klar() ? ['naal'] : [];
  if ((trin ?? lab) === 'spole') return ['magnet'];
  if ((trin ?? lab) === 'moelle') return ['vinger'];
  return ['afbryder', 'batteri', 'naal', 'ledning'];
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
  let bedst = Infinity;
  for (const k of halv ? [-1, -0.5, 0, 0.5, 1] : [0]) {
    const p = påSkærm(tV2.copy(c).setX(c.x + k * halv));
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
    if (!bedst) return;
    h.stopPropagation(); // (kameraet må ikke dreje med)
    verden.styring.enabled = false;
    if (!trin) prøvet.add(bedst.id);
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
      if (id === 'afbryder') { lyd.klik(); tænd(!bord.tændt()); }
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
  if (trin === 'taend') return bord.tændt() ? ['nord', 'naal'] : ['nord', 'naal', 'ledning', 'afbryder'];
  if (trin === 'vend') return ['nord', 'batteri'];
  if (trin === 'ringe') return [];
  if ((trin ?? lab) === 'spole') return ['magnet', 'spole', 'lampe'];
  if ((trin ?? lab) === 'moelle') return ['vinger', 'drejemagnet', 'spoler', 'moellelampe'];
  return ['nord', 'afbryder', 'batteri', 'ledning'];
}
// Hvor navnet står: over tingen (−1) eller under den (1)
const PLADS = { afbryder: [1, 0, 0.1, 6.0], batteri: [1, -3.6, 0.1, 6.0], naal: [1, -4.9, 0.4, 0.4], ledning: [-1, 4.4, 0.5, NÅL.z], nord: [1, 3.9, 0.5, NÅL.z + 0.4], magnet: [1, 0, AKSE - 1.9, 0], spole: [1, 0, 0.1, 1.9], lampe: [-1, -0.6, 5.7, -5.2],
  vinger: [1, NAV.x, NAV.y - VINGE - 0.3, 0], drejemagnet: [1, GEN_X + 2.1, NAV.y + 0.4, 1.4], spoler: [1, GEN_X, NAV.y - 2.9, 1], moellelampe: [-1, MØLLELAMPE[0], 5.7, MØLLELAMPE[2]] };
PLADS.afbryder[1] = 4.2;

function tegnMærker() {
  const nu = $('strom').classList.contains('fl-slut-kort') ? [] : navneNu();
  const r = $('stromVindue').getBoundingClientRect();
  const brugt = [];
  for (const [id, m] of mærker) {
    const vis = nu.includes(id) && træk?.id !== id;
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    const [side, x0, y0, z0] = PLADS[id];
    const p = påSkærm(tV.set(id === 'magnet' ? spole.x() + 1.9 : x0, id === 'ledning' ? bord.cm() + NÅL.y + y0 : y0, z0));
    const [b, h] = [m.offsetWidth, m.offsetHeight];
    const x = THREE.MathUtils.clamp(p.x - r.left - b / 2, 6, r.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - r.top - (side < 0 ? h : 0), 6, r.height - h - 6);
    for (const q of brugt) if (x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + h + 3 && y + h + 3 > q.y) y = Math.max(6, q.y - h - 3); // aldrig oven i hinanden (stilguiden B18)
    brugt.push({ x, y, b });
    m.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}

// Den gule ring om det, man skal trykke på eller tage fat i
function ringVed() {
  if (trin === 'taend') return bord.tændt() ? null : 'afbryder';
  if (trin === 'vend') return vendteSig || bord.vender() ? null : 'batteri';
  if (trin === 'ringe') return bord.klar() && !viser && !bord.felt.hel() && træk?.id !== 'naal' ? 'naal' : null;
  return !trin && !kørerForløb() && lab === 'bord' && !bord.tændt() && !prøvet.has('afbryder') ? 'afbryder' : null;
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
    if (lab === 'spole') {
      const { fart, u } = spole.top;
      return visPanel(DYNAMO[spolePanel(u)], [['Magnetens fart, højst', fastTal(fart), 'cm/s'], ['Spændingen, højst', fastTal(lampeVolt(u), 1), 'V']]);
    }
    const fart = mølle.fart();
    return visPanel(DYNAMO[møllePanel(fart)], [['Omgange i sekundet', fastTal(omgange(fart), 1), ''], ['Spændingen, højst', fastTal(lampeVolt(fart * MØLLE.styrke), 1), 'V']]);
  }
  const { ampere, vendt, tændt } = bord.tilstand();
  const strøm = tændt ? ampere * (vendt ? -1 : 1) : 0;
  const cm = Math.round(bord.cm() * 10) / 10;
  const g = Math.round(udslag({ strøm, cm }));
  const nøgle = [strøm, cm].join();
  if (nøgle === panelVist) return;
  panelVist = nøgle;
  visPanel(PANEL[panelFor(strøm, g)], [['Strømmen', fastTal(Math.abs(strøm), 1), 'A'], ['Nålen drejer', String(Math.abs(g)), 'grader']]);
}

const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar });

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(NÅLEN, DEL);
}
function trinStart(id, opsæt) {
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
    if (['ringe', 'spole', 'moelle'].includes(sidst)) requestAnimationFrame(() => aktiv && !kørerForløb() && kamera());
  },
};

// ---------- Til tests (?test) ----------
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    trin: () => trin,
    synlig: () => bord.gruppe.visible,
    opdateres: () => verden.opdateringer.has(opdater),
    tilstand: () => ({ ...bord.tilstand(), hel: bord.felt.hel(), sat: bord.felt.sat(), klar: bord.klar(), drejer: Boolean(drej), felt: kontakter.felt.til }),
    tænd, vendBatteri, visFelt, flytTil, vælg, blæs, ting,
    lab: () => lab,
    prøvet: () => [...prøvet],
    ampere(a) { $('stromStyrke').value = String(a); sætAmpere(a); },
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
