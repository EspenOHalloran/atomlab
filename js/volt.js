// Volt og ampere (#volt, docs/drejebog-volt.md og docs/plan-volt.md): første del i verdenen Elektricitet. Turen "Skubbet og strømmen" (PR 1:
// trin 1 og 2) og et lille laboratorium med det samme bord. Bordet i 3D står i js/volt/bord.js (de faste former fra Blender i
// js/volt/bord-blender.js, lyset i js/volt/lys.js), fysikken og panelets tekster i js/data/volt.js og turens tekster i
// js/data/forloeb/volt.js. Man trykker på et batteri eller trækker det hen i røret, og man trykker på ringene for at tænde og slukke dem.
// Et tryk på pæren får glødetråden til at dirre (det står ingen steder, stilguiden C3).

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, visRumstøv, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbFase, forløbRørt, forløbTest, lavTurKnap } from './forloeb.js';
import { SKUBBET } from './data/forloeb/volt.js';
import { BATTERIER, PANEL, KORT, MERE, ÆRLIGT, panelFor } from './data/volt.js';
import { lavRytme, fastTal, sætLevende } from './data/levende-tal.js';
import { lavBord, RØR, PLADS, HØJDE, RING } from './volt/bord.js';
import { TRÅD } from './volt/lys.js';
import { lavHentBord } from './volt/hent-bord.js';
import { lavKontakt } from './kontakt.js';
import { visSti } from './sti.js';

const $ = (id) => document.getElementById(id);
const FANG = 48; // px: så tæt på en ting skal fingeren være
const LØFT = 2.6; // cm: så højt over bordet holdes et batteri, man trækker

let bord = null;
let hentBord = null;
let aktiv = false;
let trin = null;
let træk = null; // { id, finger, x, y, flyttet }
let mål = null; // antal batterier, der skal i røret (knapperne og "Næste ›"). De lægger sig ét ad gangen
let målUr = 0;
let nået = null; // { ur } når trinets mål er nået
let prøvet = false; // man har rørt et batteri i laboratoriet: Så er den gule ring væk
let tæt = null; // kontakten "Tæt på ringene"
let drej = null; // kameraets sving
let timere = [];
let panelVist = '';
const rytme = lavRytme();
const mærker = new Map();
const stråle = new THREE.Raycaster();
const [tV, tV2] = [new THREE.Vector3(), new THREE.Vector3()];

function rydTimere() {
  for (const t of timere) clearTimeout(t);
  timere = [];
}

export function lav() {
  lavTurKnap($('volt'), [SKUBBET], () => startTur());
  bord = lavBord();
  bord.gruppe.visible = false;
  bord.vedHændelse((h) => {
    if (!aktiv) return;
    if (h === 'landet' || h === 'lagt') lyd.klik();
    if (h === 'lukket') lyd.tændes();
  });
  verden.scene.add(bord.gruppe);
  hentBord = lavHentBord({ gruppe: bord.gruppe, aktiv: () => aktiv, klæd: (pynt) => bord.klæd(pynt), vis: () => { bord.gruppe.visible = true; } });
  const mærke = (id, klasse, html) => {
    const m = Object.assign(document.createElement('p'), { className: `volt-mærke ${klasse}`, innerHTML: html, hidden: true });
    $('voltVindue').append(m);
    mærker.set(id, m);
  };
  mærke('pil', 'volt-stort', '<b></b>');
  mærke('før', 'volt-ring', '<small>Før lampen</small><b></b>');
  mærke('efter', 'volt-ring', '<small>Efter lampen</small><b></b>');
  mærke('batteri', '', 'Batteri <span>tryk eller træk</span>');
  mærke('lampe', '', 'Lampe');
  tæt = lavKontakt($('voltTæt'));
  $('voltTæt').addEventListener('click', () => { lyd.klik(); tæt.sæt(!tæt.til); tilSted(labSted()); });
  $('voltAntal').innerHTML = Array.from({ length: BATTERIER + 1 }, (_, i) => `<button class="knap lille svag" data-volt-antal="${i}">${i}</button>`).join('');
  $('voltAntal').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-antal]');
    if (!b) return;
    lyd.klik();
    prøvet = true;
    mål = Number(b.dataset.voltAntal);
  });
  $('voltForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  $('voltHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpVolt').classList.remove('skjult'); });
  $('voltHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpVolt').classList.add('skjult');
    startTur();
  });
  $('voltHvorfor').innerHTML = KORT.map((k) => `<button class="hvorfor" data-volt-kort="${k.id}">${k.spørgsmål}</button>`).join('');
  $('voltHvorfor').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-kort]');
    if (!b) return;
    lyd.klik();
    visHvorfor(kort(KORT.find((k) => k.id === b.dataset.voltKort)), b);
  });
  $('voltMere').innerHTML = MERE.map((t) => `<p>${t}</p>`).join('');
  $('voltErligt').innerHTML = ÆRLIGT.map((t) => `<p>${t}</p>`).join('');
  lavTræk();
}
const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar, link: k.link });

export function start() {
  aktiv = true;
  sætVindue($('voltVindue'));
  visSti('volt');
  verden.styring.autoRotate = false;
  visRumstøv(false); // (støv fra rummet hører ikke til i et værelse)
  verden.opdateringer.add(opdater);
  bord.gruppe.visible = hentBord.åbn();
  forfra();
  kamera();
  if (tagVentForløb([SKUBBET.id]) || starterSelv(SKUBBET)) startTur();
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  aktiv = false;
  hentBord.luk();
  slip();
  rydTimere();
  mål = null;
  drej = null;
  stopKamera();
  begrænsDrejning(null);
  visRumstøv(true);
  verden.opdateringer.delete(opdater);
  bord.gruppe.visible = false;
  $('hjælpVolt').classList.add('skjult');
}

function opdater(dt) {
  if (!hentBord.klar()) return tegnMærker(); // (intet sker, før bordet kan ses)
  drejKamera(dt);
  // Batterierne lægger sig ét ad gangen, til der er så mange, som man har valgt
  if (mål !== null && !træk) {
    målUr -= dt;
    if (mål === bord.antal()) mål = null;
    else if (målUr <= 0) {
      målUr = ROLIG ? 0.05 : trin === 'volt' ? 0.95 : 0.26;
      if (mål > bord.antal()) {
        if (bord.næste() >= 0) bord.lægI(bord.næste());
      } else bord.tagUd();
    }
  }
  bord.opdater(dt);
  const t = bord.tilstand();
  if (trin === 'volt' && !nået && t.antal === BATTERIER && t.lukket) nået = { ur: 0 };
  if (nået) nået.ur += dt;
  const vink = vinkVed();
  bord.vink(vink, vink?.startsWith('batteri') || træk?.id.startsWith('batteri'), verden.kamera);
  tegnMærker();
  panel(dt);
}

// ---------- Kameraet ----------
// Bordet ses forfra og lidt oppefra. "Ringe" går tættere på ledningen og lampen. På en høj og smal skærm står kameraet højere oppe
const VINKEL = { hele: [0.04, 0.4], ringe: [0.02, 0.2] };
const STEDER = {
  hele: [[-13.3, 0, 5], [13.3, 0, 5], [-13.3, HØJDE, RING.z], [13.3, HØJDE, RING.z], [0, 12.2, RING.z], [-8.4, 0, 11.4], [9, 0, 11.4]],
  ringe: [[-RING.x - 2.4, 1.4, RING.z], [RING.x + 2.4, 1.4, RING.z], [-RING.x - 2, 6.6, RING.z], [RING.x + 2, 6.6, RING.z], [0, 11.6, RING.z]],
};
const retning = (om, op, v = new THREE.Vector3()) => v.set(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));

// Et sted som kassen fokusPå bruger: midten og de halve mål set fra kameraets retning (med perspektivet, som i js/strom.js)
function sted(navn) {
  const smal = THREE.MathUtils.clamp((1.2 - verden.hul.width / Math.max(1, verden.hul.height)) / 0.7, 0, 1);
  const [om, op0] = VINKEL[navn];
  const op = op0 + (navn === 'ringe' ? 0 : 0.2 * smal);
  const ret0 = retning(om, op);
  const højre = new THREE.Vector3(Math.cos(om), 0, Math.sin(om));
  const opad = new THREE.Vector3().crossVectors(ret0, højre);
  const p = STEDER[navn].map((x) => new THREE.Vector3(...x));
  const midt = p.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(p.length);
  const kasse = [12, 8];
  const t = Math.tan(THREE.MathUtils.degToRad(verden.kamera.fov / 2));
  for (let i = 0; i < 6; i++) {
    const { width: b, height: h } = verden.hul;
    const d = Math.max((kasse[0] * innerHeight) / (t * b), (kasse[1] * innerHeight) / (t * h)) * 1.06;
    const q = p.map((v) => {
      const w = v.clone().sub(midt);
      const k = d / Math.max(2, d - w.dot(ret0));
      return [w.dot(højre) * k, w.dot(opad) * k];
    });
    const [x0, x1] = [Math.min(...q.map((a) => a[0])), Math.max(...q.map((a) => a[0]))];
    const [y0, y1] = [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))];
    kasse[0] = (x1 - x0) / 2;
    kasse[1] = (y1 - y0) / 2;
    midt.addScaledVector(højre, (x0 + x1) / 2).addScaledVector(opad, (y0 + y1) / 2);
  }
  return { ret: ret0, om, op, mål: midt, kasse: [kasse[0] * 1.03, kasse[1] * 1.04] };
}
// Drejer kameraet hen i stedets retning (uden at zoome) og sætter grænserne for, hvor meget man kan dreje
function ret(s) {
  drej = null;
  const { kamera: k, styring } = verden;
  const d = Math.max(k.position.distanceTo(styring.target), 8);
  Object.assign(styring, { minAzimuthAngle: -s.om - 0.75, maxAzimuthAngle: -s.om + 0.75, minPolarAngle: Math.PI / 2 - s.op - 0.5, maxPolarAngle: Math.PI / 2 - 0.06 });
  k.position.copy(styring.target).addScaledVector(s.ret, d);
}
function retBlødt(s) {
  const { styring } = verden;
  const fra = { om: -styring.getAzimuthalAngle(), op: Math.PI / 2 - styring.getPolarAngle() };
  if (ROLIG || Math.abs(fra.om - s.om) + Math.abs(fra.op - s.op) < 0.02) return ret(s);
  Object.assign(styring, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0.1, maxPolarAngle: Math.PI / 2 });
  drej = { fra, til: s, tid: 0 };
}
function drejKamera(dt) {
  if (!drej) return;
  drej.tid += dt / 1.6;
  if (drej.tid >= 1) return ret(drej.til);
  const k = THREE.MathUtils.smootherstep(drej.tid, 0, 1);
  const { kamera: kam, styring } = verden;
  const d = kam.position.distanceTo(styring.target);
  kam.position.copy(styring.target).addScaledVector(retning(THREE.MathUtils.lerp(drej.fra.om, drej.til.om, k), THREE.MathUtils.lerp(drej.fra.op, drej.til.op, k), tV), d);
}
const labSted = () => sted(tæt.til ? 'ringe' : 'hele');
function tilSted(s) {
  bord.tætPå(tæt.til);
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}
function kamera() {
  const s = labSted();
  bord.tætPå(tæt.til);
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// ---------- Handlingerne ----------
function lægI(i = bord.næste()) {
  if (i < 0 || !bord.lægI(i)) return;
  lyd.elektron();
}
function tagUd() {
  if (bord.tagUd()) lyd.fjern();
}
function trykRing(id) {
  const nr = id === 'før' ? 0 : 1;
  // I turen kan ringen efter lampen kun tændes (ikke slukkes igen), til svaret er set
  const til = trin === 'ampere' && !nået ? true : !bord.ringTændt(nr);
  bord.tændRing(nr, til);
  if (nr === 1) bord.dæk(trin === 'ampere' && !til);
  if (til) lyd.tændes();
  else lyd.fjern();
  if (trin === 'ampere' && nr === 1 && til && !nået) nået = { ur: 0 };
}
function forfra() {
  slip();
  mål = null;
  bord.opstil(1);
  bord.dæk(false);
  bord.tændRing(0, true);
  bord.tændRing(1, true);
  panelVist = '';
  rytme.nulstil();
  panel();
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu
function ting() {
  if (!hentBord.klar() || mål !== null) return [];
  const { sted: st } = bord.tilstand();
  const løse = st.map((s, i) => (s === 'bord' ? `batteri${i}` : null)).filter(Boolean);
  const iRøret = st.map((s, i) => (s === 'rør' ? `batteri${i}` : null)).filter(Boolean);
  if (trin === 'volt') return forløbFase() === 'så' ? [...løse, ...iRøret, 'lampe'] : [...løse, 'lampe'];
  if (trin === 'ampere') return ['efter', 'lampe', ...(nået ? ['før'] : [])];
  return [...løse, ...iRøret, 'før', 'efter', 'lampe'];
}
function påSkærm(v) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  v.project(verden.kamera);
  return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
}
// Fingerens sted i den vandrette flade, batteriet holdes i
function påFladen(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  const { origin: o, direction: d } = stråle.ray;
  const k = d.y < -0.02 ? (LØFT - o.y) / d.y : 0;
  return [THREE.MathUtils.clamp(o.x + d.x * k, -15, 15), THREE.MathUtils.clamp(o.z + d.z * k, -3, 13)];
}
function afstandTil(id, x, y) {
  const c = bord.punkt(id, tV).clone();
  let bedst = Infinity;
  for (const k of id.startsWith('batteri') ? [-2.2, -1.1, 0, 1.1, 2.2] : [0]) {
    const p = påSkærm(tV2.copy(c).setX(c.x + k));
    bedst = Math.min(bedst, Math.hypot(p.x - x, p.y - y));
  }
  return bedst;
}
const iMærke = (m, h) => {
  const r = !m.hidden && m.getBoundingClientRect();
  return r && h.clientX > r.left - 4 && h.clientX < r.right + 4 && h.clientY > r.top - 4 && h.clientY < r.bottom + 4;
};

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (!aktiv || træk || (kørerForløb() && !forløbVenter() && forløbFase() !== 'så')) return;
    let bedst = null;
    for (const id of ting()) {
      const a = afstandTil(id, h.clientX, h.clientY);
      if (a < FANG && (!bedst || a < bedst.a)) bedst = { id, a };
    }
    // Et tryk på ringens tal eller på batteriets navn tæller som et tryk på tingen
    for (const id of ['før', 'efter']) if (ting().includes(id) && iMærke(mærker.get(id), h)) bedst = { id, a: 0 };
    if (bord.næste() >= 0 && ting().includes(`batteri${bord.næste()}`) && iMærke(mærker.get('batteri'), h)) bedst = { id: `batteri${bord.næste()}`, a: 0 };
    if (!bedst) return;
    h.stopPropagation(); // (kameraet må ikke dreje med)
    verden.styring.enabled = false;
    træk = { id: bedst.id, finger: h.pointerId, x: h.clientX, y: h.clientY, flyttet: false };
  }, { capture: true });
  addEventListener('pointermove', (h) => {
    if (!træk || h.pointerId !== træk.finger) return;
    if (!træk.flyttet && Math.hypot(h.clientX - træk.x, h.clientY - træk.y) < 8) return;
    træk.flyttet = true;
    if (!træk.id.startsWith('batteri')) return;
    // I røret er det kun det sidste batteri, man kan tage ud
    if (træk.nr === undefined) {
      const nr = Number(træk.id.slice(7));
      træk.nr = bord.tilstand().sted[nr] === 'rør' ? bord.sidste() : nr;
      træk.id = `batteri${træk.nr}`;
      lyd.elektron();
      if (kørerForløb()) forløbRørt();
    }
    prøvet = true;
    const [x, z] = påFladen(h.clientX, h.clientY);
    bord.hold(træk.nr, x, LØFT, z);
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      if (!træk || h.pointerId !== træk.finger) return;
      const { flyttet, id } = træk;
      slip(slags === 'pointerup');
      if (slags === 'pointercancel' || flyttet) return;
      if (kørerForløb()) forløbRørt();
      if (id === 'lampe') { bord.ryst(); lyd.tik(); return; }
      if (id === 'før' || id === 'efter') return trykRing(id);
      prøvet = true;
      if (bord.tilstand().sted[Number(id.slice(7))] === 'rør') tagUd();
      else lægI(Number(id.slice(7)));
    });
  }
}
// Slippes et batteri i nærheden af røret, falder det selv på plads (stilguiden B5). Ellers lægger det sig tilbage på bordet
function slip(iRøret = false) {
  if (!træk) return;
  if (træk.nr !== undefined && bord.holdt() === træk.nr) {
    const p = bord.punkt(`batteri${træk.nr}`, tV);
    bord.slip(træk.nr, iRøret && Math.abs(p.z - RØR.z) < 3.4 && Math.abs(p.x) < 14);
  }
  træk = null;
  verden.styring.enabled = true;
}

// Den gule ring om det, man skal trykke på eller tage fat i
function vinkVed() {
  if (!hentBord.klar() || mål !== null || træk) return null;
  const næste = bord.næste();
  if (trin === 'volt') return forløbVenter() && næste >= 0 && !bord.tilstand().flyver ? `batteri${næste}` : null;
  if (trin === 'ampere') return forløbVenter() && !nået ? 'efter' : null;
  return !kørerForløb() && !prøvet && næste >= 0 ? `batteri${næste}` : null;
}

// ---------- Mærkerne i scenen ----------
const [mPil, mFør, mEfter, mBat, mLampe] = Array.from({ length: 5 }, () => new THREE.Vector3()); // mærkernes steder (genbruges hvert billede)
const voltTekst = (v) => `${String(v).replace('.', ',')} volt`;
function tegnMærker() {
  const vindue = $('voltVindue').getBoundingClientRect();
  const slut = $('volt').classList.contains('fl-slut-kort');
  const t = bord.tilstand();
  const klar = hentBord.klar() && !slut;
  const lab = !trin && !kørerForløb();
  const brugt = [];
  const op = tV2.setFromMatrixColumn(verden.kamera.matrixWorld, 1); // (batteriets navn står under den gule oval)
  // [id, vises, sted, side (−1 over, 1 under)]
  const liste = [
    ['pil', klar && trin !== 'ampere' && !(lab && tæt.til) && t.pil[0] > 0.5, bord.punkt('pil', mPil).setY(5.6), -1],
    ['før', klar && (lab || trin === 'ampere'), mFør.set(-RING.x, HØJDE + 2, RING.z), -1],
    ['efter', klar && (lab || trin === 'ampere'), mEfter.set(RING.x, HØJDE + 2, RING.z), -1],
    ['batteri', klar && !træk && !(lab && tæt.til) && (trin === 'volt' || lab) && bord.næste() >= 0 && !t.flyver, bord.næste() >= 0 ? bord.punkt(`batteri${bord.næste()}`, mBat).addScaledVector(op, -1.62) : mBat, 1],
    ['lampe', klar && trin === 'volt', mLampe.set(TRÅD.x + 3.4, TRÅD.y + 1.6, TRÅD.z), 0],
  ];
  const skriv = (id, tekst) => { const b = mærker.get(id).querySelector('b'); if (b.textContent !== tekst) b.textContent = tekst; };
  skriv('pil', voltTekst(t.volt));
  for (const [nr, id] of ['før', 'efter'].entries()) {
    skriv(id, t.tændt[nr] ? `${fastTal(t.ampere, 1)} ampere` : trin === 'ampere' ? '?' : 'slukket');
    mærker.get(id).classList.toggle('slukket', !t.tændt[nr]);
  }
  mærker.get('batteri').querySelector('span').hidden = lab && prøvet;
  for (const [id, vis, p3, side] of liste) {
    const m = mærker.get(id);
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    const p = påSkærm(p3);
    const [b, h] = [m.offsetWidth, m.offsetHeight];
    const x = THREE.MathUtils.clamp(p.x - vindue.left - (side ? b / 2 : 0), 6, vindue.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - vindue.top - (side < 0 ? h : side ? 0 : h / 2), 6, vindue.height - h - 6);
    for (const q of brugt) if (x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y) y = Math.max(6, q.y - h - 3); // aldrig oven i hinanden (stilguiden B18)
    brugt.push({ x, y, b, h });
    m.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}

// ---------- Panelet ----------
function visTal(rækker) {
  const dl = $('voltTal');
  if (dl.children.length !== rækker.length) dl.innerHTML = rækker.map(() => '<div><dt></dt><dd></dd></div>').join('');
  rækker.forEach(([navn, værdi, enhed], i) => {
    const [dt, dd] = dl.children[i].children;
    if (dt.textContent !== navn) dt.textContent = navn;
    sætLevende(dd, '', værdi, enhed);
  });
}
function panel(dt = 0) {
  if (kørerForløb() && trin) return;
  if (!rytme(dt)) return; // højst fire gange i sekundet
  const { antal, ampere, volt: v } = bord.tilstand();
  const nøgle = [antal, ampere].join();
  if (nøgle === panelVist) return;
  panelVist = nøgle;
  const p = PANEL[panelFor(antal)];
  $('voltTitel').textContent = p.titel;
  $('voltTekst').textContent = p.tekst;
  visTal([['Skubbet', fastTal(v, 1), 'volt'], ['Strømmen', fastTal(ampere, 1), 'ampere']]);
  for (const b of $('voltAntal').children) {
    const valgt = Number(b.dataset.voltAntal) === antal;
    b.classList.toggle('valgt', valgt);
    b.setAttribute('aria-pressed', String(valgt));
  }
}

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(SKUBBET, DEL);
}
function trinStart(id, opsæt) {
  rydTimere();
  rydBeskeder();
  slip();
  mål = null;
  målUr = 0;
  nået = null;
  trin = id;
  opsæt();
}

const DEL = {
  trin: {
    volt: {
      start: () => trinStart('volt', () => {
        bord.opstil(1);
        bord.dæk(false);
        bord.tændRing(0, false);
        bord.tændRing(1, false);
      }),
      knapper: [{ id: 'laeg', tekst: 'Læg et batteri i', gør: () => lægI(), aktiv: () => bord.næste() >= 0, tæller: () => `${bord.antal()} af ${BATTERIER}` }],
      mærke: '6 volt',
      færdig: () => Boolean(nået) && nået.ur > 1.4,
      visMig: () => { mål = BATTERIER; },
    },
    ampere: {
      start: () => trinStart('ampere', () => {
        bord.opstil(BATTERIER);
        bord.dæk(true);
        bord.tændRing(0, true);
        bord.tændRing(1, false);
      }),
      mærke: 'Det samme',
      færdig: () => Boolean(nået) && nået.ur > 2.2,
      visMig: () => trykRing('efter'),
    },
  },
  fokus: (navn) => {
    const s = sted(navn && STEDER[navn] ? navn : 'hele');
    bord.tætPå(navn === 'ringe');
    retBlødt(s);
    return { mål: s.mål, kasse: s.kasse };
  },
  veje: [
    { tekst: 'Leg med kredsløbet', primær: true, her: true, gør: () => requestAnimationFrame(() => aktiv && kamera()) },
    { tekst: 'Hvor kommer skubbet fra?', gør: () => { location.hash = '#batteri'; } },
    { tekst: 'Hvad kan strømmen ellers?', gør: () => { location.hash = '#strom'; } },
  ],
  slut: () => {
    trin = null;
    nået = null;
    mål = null;
    rydTimere();
    bord.dæk(false);
    bord.tændRing(0, true);
    bord.tændRing(1, true);
    tæt.sæt(false);
    panelVist = '';
    rytme.nulstil();
    panel();
    if (aktiv) requestAnimationFrame(() => aktiv && !kørerForløb() && kamera());
  },
};

// ---------- Til tests (?test) ----------
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    trin: () => trin,
    synlig: () => bord.gruppe.visible && hentBord.klar(), // (sand, når bordet er hentet og fremme)
    opdateres: () => verden.opdateringer.has(opdater),
    tilstand: () => ({ ...bord.tilstand(), nået: Boolean(nået), drejer: Boolean(drej) }),
    ting, lægI, tagUd, trykRing, forfra,
    antal: (n) => { mål = n; },
    tæt: (til) => { tæt.sæt(til); tilSted(labSted()); },
    blender: () => bord.blender(), // teksturerne fra Blender, eller null, når det er de simple former
    // Hvor en ting står på skærmen ('batteri0'-'batteri3', 'plads', 'før', 'efter', 'lampe', 'pil')
    plads: (id) => påSkærm(bord.punkt(id, new THREE.Vector3())),
    rørPlads: (i) => påSkærm(new THREE.Vector3(PLADS[i], RØR.y, RØR.z)),
    trækker: () => træk?.id ?? null,
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05);
    },
  };
}
