// Lys og farver (#lys, docs/plan-lys.md): en del i verdenen Elektricitet. Turen "Flammens stregkode" (fire trin) og et
// lille laboratorium: tre salte i en flamme, en lampe og et rør med hydrogen foran en sprække og et prisme.
// Trin 4 viser Solens kant under formørkelsen i 1868 (js/lys/solkant.js), og man lægger sine stregkoder under Solens streger.
// Bordet i 3D står i js/lys/bord.js, linjerne og panelets tekster i js/data/lys.js, turens tekster i js/data/forloeb/lys.js.
// Man trækker en ske med salt hen i flammen eller en lyskilde hen foran sprækken, eller trykker på den. Hver stregkode, man
// har set, gemmes på tavlen øverst til venstre (kun så længe man er i delen).

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbFase, forløbTest, lavTurKnap } from './forloeb.js';
import { STREGKODE } from './data/forloeb/lys.js';
import { SALTE, STREGKODER, PANEL, KORT, SOLKANT, SOLSVAR, HELIUM_GUL, NATRIUM_TO, LUP, påSkala } from './data/lys.js';
import { lysFarve } from './data/lysfarve.js';
import { lavLysbord, KILDE, TIL, vægPunkt } from './lys/bord.js';
import { lavSolkant, SOL_R, SOL_STED } from './lys/solkant.js';
import { visSti } from './sti.js';

const $ = (id) => document.getElementById(id);
const FANG = 52; // px: så tæt på en ting skal fingeren være for at tage fat …
const MÅL = 74; // … og så tæt på målet falder den selv på plads (stilguiden B5)
const NAVN = { natrium: 'Salt med natrium', lithium: 'Salt med lithium', kalium: 'Salt med kalium', lampe: 'Lampe', flamme: 'Den gule flamme', roer: 'Rør med hydrogen' };

let bord = null;
let aktiv = false;
let trin = null; // turens trin, mens den kører
let prøvet = new Set(); // saltene, der har været i flammen i dette trin
let koder = []; // stregkoderne på tavlen, i den rækkefølge man så dem
let træk = null; // { ting, id, plan } mens en finger holder noget
let timere = [];
let panelVist = '';
let lysFør = null; // det, der gik gennem prismet i sidste billede (til lyden, når lampen tændes)
let nyKode = null; // stregkoden, der lige er kommet på tavlen (toner ind)
let solkant = null; // formørkelsen (laves først, når turen er nået til trin 3)
let vedSolen = false; // kameraet ser på Solens kant (trin 4)
let drej = null; // { fra, til, tid } mens kameraet drejer mellem bordet og Solen
const sol = { valgt: null, lagt: new Set(), ur: 0, løs: null }; // trin 4: stregkoden under Solens streger, og dem, man har prøvet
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
  lavTurKnap($('lys'), [STREGKODE], () => startTur());
  bord = lavLysbord();
  bord.gruppe.visible = false;
  verden.scene.add(bord.gruppe);
  for (const id of Object.keys(NAVN)) {
    const m = document.createElement('p');
    m.className = 'lys-mærke';
    m.innerHTML = NAVN[id].replace('Salt med ', '<span>Salt med </span>'); // (på lave skærme kun "Natrium", style.css)
    m.hidden = true;
    $('lysVindue').append(m);
    mærker.set(id, m);
  }
  for (const b of document.querySelectorAll('[data-lys-kilde]')) b.addEventListener('click', () => { lyd.klik(); vælgKilde(b.dataset.lysKilde); });
  for (const b of document.querySelectorAll('[data-lys-salt]')) b.addEventListener('click', () => { lyd.klik(); vælgSalt(b.dataset.lysSalt); });
  $('lysForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  $('lysHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpLys').classList.remove('skjult'); });
  $('lysHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLys').classList.add('skjult');
    startTur();
  });
  $('lysHvorfor').innerHTML = KORT.map((k) => `<button class="hvorfor" data-lys-kort="${k.id}">${k.spørgsmål}</button>`).join('');
  $('lysHvorfor').addEventListener('click', (h) => {
    const b = h.target.closest('[data-lys-kort]');
    if (b) visKort(b.dataset.lysKort, b);
  });
  lavTræk();
  lavSolTræk();
}

export function start() {
  aktiv = true;
  sætVindue($('lysVindue'));
  verden.styring.autoRotate = false;
  verden.opdateringer.add(opdater);
  bord.gruppe.visible = true;
  bord.lampe.tænd();
  visSti('lys');
  forfra();
  kamera();
  if (tagVentForløb([STREGKODE.id]) || starterSelv(STREGKODE)) startTur();
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  aktiv = false;
  slip();
  rydTimere();
  stopKamera();
  begrænsDrejning(null);
  verden.opdateringer.delete(opdater);
  bord.gruppe.visible = false;
  bord.lampe.sluk();
  bord.ring(false);
  visSolkant(false);
  $('hjælpLys').classList.add('skjult');
}

function opdater(dt) {
  bord.opdater(dt, verden.kamera);
  const s = bord.iFlammen();
  if (s) prøvet.add(s);
  const lys = bord.lyset();
  if (lys !== lysFør && lys === 'lampe') lyd.tændes();
  lysFør = lys;
  if (bord.fremme() && STREGKODER[lys] && !koder.includes(lys)) {
    koder.push(lys);
    lyd.proton();
    nyKode = lys;
    tegnTavle();
    nyKode = null;
  }
  bord.ring(ringVises());
  if (solkant) {
    solkant.opdater(dt);
    bord.åbnVæg(solkant.åben());
    if (trin === 'solkant') opdaterSol(dt);
  }
  drejKamera(dt);
  tegnMærker();
  panel();
}

// ---------- Kameraet ----------
// Kameraet står foran bordet og lidt oppe, så man ser viften fra siden og væggen skråt. Er billedet højt og smalt, går det længere om bag
// kilden, så bordet strækker sig væk fra en i stedet for på tværs.
function vinkler() {
  const f = verden.hul.width / Math.max(1, verden.hul.height);
  const t = THREE.MathUtils.clamp((1.35 - f) / 0.75, 0, 1); // 0 på en bred skærm, 1 på en telefon på højkant
  return { om: 0.08 + 0.55 * t, op: 0.42 + 0.18 * t };
}
const HELE = [[-7.5, 0, 3.6], [-4.6, 0, 3.9], [-3.6, 2.5, -3], [KILDE.x, 2.8, 0], ...[380, 780].flatMap((nm) => [0.1, 3.9].map((y) => vægPunkt(nm, y).toArray()))];
const STEDER = {
  hele: HELE,
  salte: [[-7.8, 0, 3.4], [-4.2, 0, 3.6], [-6.3, 2.9, 1.9], [-7.2, 1.6, 3], [-4.3, 1.6, 3.4]],
  lys: [[-6.9, 0, 2.2], [-6.3, 2.8, 1.9], [KILDE.x, 0, 0.6], ...HELE.slice(4)], // trin 2: flammen, der venter, og væggen
};

// Et sted som kassen fokusPå bruger: midten og de halve mål set fra kameraets retning
function sted(navn) {
  const { om, op } = vinkler();
  const ret = new THREE.Vector3(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));
  const højre = new THREE.Vector3(Math.cos(om), 0, Math.sin(om));
  const opad = new THREE.Vector3().crossVectors(ret, højre);
  const p = (STEDER[navn] ?? HELE).map((x) => new THREE.Vector3(...x));
  const mål = p.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(p.length);
  const kasse = [6, 3];
  // Det, der er tæt på kameraet, fylder mere: Midten og kassen regnes om med perspektivet et par gange
  const t = Math.tan(THREE.MathUtils.degToRad(verden.kamera.fov / 2));
  for (let i = 0; i < 6; i++) {
    const { width: b, height: h } = verden.hul;
    const d = Math.max((kasse[0] * innerHeight) / (t * b), (kasse[1] * innerHeight) / (t * h)) * 1.06;
    const q = p.map((v) => {
      const w = v.clone().sub(mål);
      const k = d / Math.max(2, d - w.dot(ret));
      return [w.dot(højre) * k, w.dot(opad) * k];
    });
    const [x0, x1] = [Math.min(...q.map((a) => a[0])), Math.max(...q.map((a) => a[0]))];
    const [y0, y1] = [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))];
    kasse[0] = (x1 - x0) / 2;
    kasse[1] = (y1 - y0) / 2;
    mål.addScaledVector(højre, (x0 + x1) / 2).addScaledVector(opad, (y0 + y1) / 2);
  }
  return { ret, om, op, mål, kasse: [kasse[0] * 1.03, kasse[1] * 1.03] };
}

// Drejer kameraet hen i retningen for skærmens form (uden at zoome) og sætter grænserne for, hvor meget man kan dreje
function ret(s) {
  drej = null;
  const { kamera: k, styring } = verden;
  const d = Math.max(k.position.distanceTo(styring.target), 6);
  Object.assign(styring, { minAzimuthAngle: -s.om - 0.55, maxAzimuthAngle: -s.om + 0.55, minPolarAngle: Math.PI / 2 - s.op - 0.35, maxPolarAngle: Math.PI / 2 - Math.max(0.08, s.op - 0.3) });
  k.position.copy(styring.target).addScaledVector(s.ret, d);
}

// Fra bordet til Solens kant og tilbage drejer kameraet i en blød bue (fokusPå flytter målet og afstanden imens)
function retBlødt(s) {
  const { styring } = verden;
  const fra = { om: -styring.getAzimuthalAngle(), op: Math.PI / 2 - styring.getPolarAngle() };
  if (ROLIG) return ret(s);
  Object.assign(styring, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0.1, maxPolarAngle: Math.PI / 2 });
  drej = { fra, til: s, tid: 0 };
}
function drejKamera(dt) {
  if (!drej) return;
  drej.tid += dt / 1.7;
  if (drej.tid >= 1) return ret(drej.til);
  const k = THREE.MathUtils.smootherstep(drej.tid, 0, 1);
  const om = THREE.MathUtils.lerp(drej.fra.om, drej.til.om, k), op = THREE.MathUtils.lerp(drej.fra.op, drej.til.op, k);
  const { kamera: kam, styring } = verden;
  const d = kam.position.distanceTo(styring.target);
  kam.position.copy(styring.target).add(tV.set(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op)).multiplyScalar(d));
}

// Solens kant: Kameraet ser lige på væggens åbning, og Solen står midt i det, der er frit over Solens streger
function solSted() {
  const h = Math.max(1, verden.hul.height);
  const dæk = Math.min(0.6 * h, $('lysSol').offsetHeight + 12);
  const halv = (1.55 * SOL_R * h) / (h - dæk);
  const om = Math.atan2(TIL.x, -TIL.z), op = 0.2;
  const retning = new THREE.Vector3(-Math.sin(om) * Math.cos(op), Math.sin(op), Math.cos(om) * Math.cos(op));
  return { ret: retning, om, op, mål: SOL_STED.clone().setY(SOL_STED.y - (dæk / h) * halv), kasse: [1.5 * SOL_R, halv] };
}

function kamera() {
  const s = sted('hele');
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// ---------- Handlingerne ----------
function vælgSalt(id) {
  if (!SALTE.includes(id)) return;
  bord.holdSalt(id);
  // I laboratoriet hører flammen til foran sprækken, når man vælger et salt
  if (!trin) bord.stil('flamme');
  lyd.elektron();
}

function vælgKilde(id) {
  bord.stil(id);
  lyd.elektron();
  if (id === 'flamme' && !bord.salt()) bord.holdSalt('natrium');
}

function forfra() {
  koder = [];
  prøvet.clear();
  bord.opstil({ kilde: 'lampe' });
  tegnTavle();
  panel();
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu, med punktet, fingeren skal ramme
function ting() {
  if (trin === 'solkant') return [];
  const ud = SALTE.map((id) => ({ id, slags: 'salt', punkt: (v) => v.copy(bord.skeer[id].gruppe.position).setY(bord.skeer[id].gruppe.position.y + 0.15) }));
  if (trin !== 'salte') for (const id of Object.keys(bord.kilder)) ud.push({ id, slags: 'kilde', punkt: (v) => v.copy(bord.kilder[id].gruppe.position).setY(id === 'flamme' ? 0.75 : 1.2) });
  return ud;
}
const målPunkt = (slags, v) => (slags === 'salt' ? bord.flammePunkt(v) : v.copy(KILDE).setY(1.2));

function påSkærm(v) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  v.project(verden.kamera);
  return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
}
const afstand = (p, x, y) => Math.hypot(p.x - x, p.y - y);
function sigt(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
}

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (!aktiv || træk || (kørerForløb() && !forløbVenter() && !document.querySelector('#lys .forløb-linje[data-fase="så"]'))) return;
    let bedst = null;
    for (const t of ting()) {
      const a = afstand(påSkærm(t.punkt(tV)), h.clientX, h.clientY);
      if (a < FANG && (!bedst || a < bedst.a)) bedst = { ...t, a };
    }
    if (!bedst) return;
    h.stopPropagation(); // (kameraet må ikke dreje med)
    verden.styring.enabled = false;
    const gr = (bedst.slags === 'salt' ? bord.skeer : bord.kilder)[bedst.id];
    // Et salt følger fingeren i en flade mod kameraet, en kilde glider på bordet
    const plan = new THREE.Plane();
    if (bedst.slags === 'salt') plan.setFromNormalAndCoplanarPoint(verden.kamera.getWorldDirection(tV).negate(), bord.flammePunkt(tV2));
    else plan.set(new THREE.Vector3(0, 1, 0), -1.2);
    træk = { ...bedst, gr, plan, finger: h.pointerId, x: h.clientX, y: h.clientY, flyttet: false };
  }, { capture: true });
  addEventListener('pointermove', (h) => {
    if (!træk || h.pointerId !== træk.finger) return;
    if (!træk.flyttet && Math.hypot(h.clientX - træk.x, h.clientY - træk.y) < 8) return;
    if (!træk.flyttet && kørerForløb()) forløbRørt();
    træk.flyttet = true;
    træk.gr.trukket = true;
    if (afstand(påSkærm(målPunkt(træk.slags, tV)), h.clientX, h.clientY) < MÅL) return læg();
    sigt(h.clientX, h.clientY);
    if (!stråle.ray.intersectPlane(træk.plan, tV)) return;
    if (træk.slags === 'salt') træk.gr.gruppe.position.set(tV.x, Math.max(0.35, tV.y), tV.z);
    else træk.gr.gruppe.position.set(THREE.MathUtils.clamp(tV.x, -8, 5), 0, THREE.MathUtils.clamp(tV.z, -5, 4));
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      if (!træk || h.pointerId !== træk.finger) return;
      const { flyttet, slags: hvad } = træk;
      if (!flyttet && slags === 'pointerup') {
        if (kørerForløb()) forløbRørt();
        return læg();
      }
      slip();
      if (kørerForløb()) forløbVink(hvad === 'salt' ? 'Træk det helt hen i flammen.' : 'Træk den helt hen til den gule ring.');
    });
  }
}

// Tingen falder på plads: saltet i flammen, kilden foran sprækken
function læg() {
  const { slags, id } = træk;
  slip();
  if (kørerForløb()) forløbVink('');
  if (slags === 'salt') vælgSalt(id);
  else vælgKilde(id);
}

function slip() {
  if (!træk) return;
  træk.gr.trukket = false;
  træk = null;
  verden.styring.enabled = true;
}

// ---------- Mærkerne i scenen og tavlen ----------
// Hvad har et navn lige nu: det, trinet handler om, og i laboratoriet det hele
function navneNu() {
  if (trin === 'solkant') return [];
  if (trin === 'salte') return SALTE;
  if (trin === 'prisme') return bord.plads() === 'flamme' ? [] : ['lampe', 'flamme'];
  if (trin === 'koder') return [...SALTE.slice(1, 2), 'roer'].filter((id) => !koder.includes(id === 'roer' ? 'hydrogen' : id));
  return ['natrium', 'lithium', 'kalium', 'roer', 'lampe'];
}
const HØJDE = { lampe: 2.55, flamme: 2.95, roer: 3.45 };

function tegnMærker() {
  const nu = navneNu();
  const r = $('lysVindue').getBoundingClientRect();
  const brugt = [];
  for (const [id, m] of mærker) {
    const vis = nu.includes(id) && træk?.id !== id && bord.salt() !== id && !$('lys').classList.contains('fl-slut-kort');
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    if (SALTE.includes(id)) tV.copy(bord.skeer[id].hjem).setY(-0.25);
    else tV.copy(bord.kilder[id].gruppe.position).setY(HØJDE[id]);
    const p = påSkærm(tV);
    const b = m.offsetWidth;
    const h = m.offsetHeight;
    let x = THREE.MathUtils.clamp(p.x - r.left - b / 2, 6, r.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - r.top - (SALTE.includes(id) ? 0 : h), 6, r.height - h - 6);
    // To mærker står aldrig oven i hinanden (stilguiden B18): under det andet, ellers til højre for det (lave skærme) eller over
    for (const q of brugt) {
      if (x >= q.x + q.b + 4 || x + b + 4 <= q.x || y >= q.y + h + 3 || y + h + 3 <= q.y) continue;
      if (q.y + h + 3 <= r.height - h - 4) y = q.y + h + 3;
      else if (q.x + q.b + 4 + b <= r.width - 6) x = q.x + q.b + 4;
      else y = q.y - h - 3;
    }
    brugt.push({ x, y, b });
    m.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}

// En streg på en skala fra a til b (nm), i stregens egen farve
function stregHtml(nm, klasse = '', [a, b] = [380, 780]) {
  const f = lysFarve(nm).map((x) => Math.round(255 * Math.min(1, x))).join(', ');
  return `<i class="${klasse}" style="left:${(((nm - a) / (b - a)) * 100).toFixed(2)}%;--farve:rgb(${f})"></i>`;
}

function tegnTavle() {
  const t = $('lysTavle');
  t.hidden = koder.length === 0 || trin === 'solkant';
  t.innerHTML = koder.map((id) => `<div class="lys-kode${id === nyKode ? ' ny' : ''}" data-kode="${id}"><span>${STREGKODER[id].navn}</span><b>${STREGKODER[id].linjer.map(([nm, s]) => {
    const f = lysFarve(nm).map((x) => Math.round(255 * Math.min(1, x))).join(', ');
    return `<i style="left:${(påSkala(nm) * 100).toFixed(1)}%;--farve:rgb(${f});opacity:${(0.45 + 0.55 * s).toFixed(2)}"></i>`;
  }).join('')}</b></div>`).join('');
}

// Ringen på bordet viser, hvor kilden skal hen (stilguiden: et træk har en start og et slut)
function ringVises() {
  if (træk?.slags === 'kilde') return true;
  if (trin === 'prisme') return bord.plads() !== 'flamme';
  return trin === 'koder' && koder.includes('lithium') && bord.plads() !== 'roer';
}

// ---------- Trin 4: Solens streger, stregkoderne og luppen ----------
const SOLKODER = ['hydrogen', 'natrium', 'lithium'];
function visSolkant(til) {
  Object.assign(sol, { valgt: null, ur: 0 });
  sol.lagt.clear();
  slipKode();
  solkant?.åbn(til);
  bord.åbnVæg(solkant?.åben() ?? 0);
  $('lysSol').hidden = !til;
  $('lysSolStreger').classList.remove('fremme');
  if (til) tegnSol();
}

function tegnSol() {
  const { valgt } = sol;
  const helium = trin === 'solkant' && ['så', 'slut'].includes(forløbFase());
  const navne = sol.lagt.has('hydrogen') ? STREGKODER.hydrogen.linjer.map(([nm]) => `<em${nm < 420 ? ' class="før"' : ''} style="left:${(påSkala(nm) * 100).toFixed(2)}%">H</em>`).join('') : '';
  $('lysSolStreger').innerHTML = SOLKANT.map(([nm]) => stregHtml(nm)).join('') + navne
    + `<em class="gul" style="left:${(påSkala(HELIUM_GUL) * 100).toFixed(2)}%">${helium ? 'Helium' : '?'}</em>`;
  $('lysSolLæg').innerHTML = valgt ? STREGKODER[valgt].linjer.map(([nm]) => stregHtml(nm)).join('') : 'Læg en stregkode her';
  $('lysSolSvar').textContent = valgt ? SOLSVAR[valgt] : '';
  $('lysSol').classList.toggle('svaret', Boolean(valgt)); // (på små skærme får svaret hele linjen, style.css)
  $('lysSolKort').innerHTML = SOLKODER.map((id) => `<button class="lys-sol-kode${id === valgt ? ' valgt' : ''}" data-lys-kode="${id}">${STREGKODER[id].navn}<b>${STREGKODER[id].linjer.map(([nm]) => stregHtml(nm)).join('')}</b></button>`).join('');
  const lup = $('lysLup');
  lup.hidden = valgt !== 'natrium';
  if (lup.hidden) return;
  lup.style.left = `${(påSkala((LUP[0] + LUP[1]) / 2) * 100).toFixed(2)}%`;
  lup.innerHTML = `${stregHtml(HELIUM_GUL, 'sol', LUP)}${NATRIUM_TO.map((nm) => stregHtml(nm, 'salt', LUP)).join('')}<span>Solen</span><span>Natrium</span>`;
}

let solFase = '';
function opdaterSol(dt) {
  const fremme = solkant.fremme();
  if (fremme) sol.ur += dt;
  $('lysSolStreger').classList.toggle('fremme', fremme);
  $('lys').classList.toggle('sol-venter', !fremme); // (skiltene ved flammerne venter, til de kan ses)
  if (forløbFase() === solFase) return;
  solFase = forløbFase();
  tegnSol();
}

function lægKode(id) {
  if (trin !== 'solkant' || !SOLKODER.includes(id)) return;
  forløbVink('');
  sol.valgt = id;
  sol.lagt.add(id);
  sol.ur = Math.min(sol.ur, 0); // tid til at se på den, før trinet er færdigt
  (id === 'hydrogen' ? lyd.proton : lyd.elektron)();
  tegnSol();
}

function slipKode() {
  sol.løs?.el.remove();
  sol.løs = null;
  $('lysSolFelt').classList.remove('mål');
}

// Kortet følger fingeren og får samme bredde som Solens streger, så de kan lægges lige under dem
function lavSolTræk() {
  $('lysSolKort').addEventListener('pointerdown', (h) => {
    const b = h.target.closest('[data-lys-kode]');
    if (b && !sol.løs) sol.løs = { id: b.dataset.lysKode, finger: h.pointerId, x: h.clientX, y: h.clientY, el: document.createElement('div'), flyttet: false };
  });
  $('lysSolKort').addEventListener('click', (h) => {
    const b = h.target.closest('[data-lys-kode]');
    if (!b) return;
    forløbRørt();
    lægKode(b.dataset.lysKode);
  });
  const oveni = (h) => {
    const r = $('lysSolFelt').getBoundingClientRect();
    return h.clientX > r.left - 30 && h.clientX < r.right + 30 && h.clientY > r.top - 40 && h.clientY < r.bottom + 6;
  };
  addEventListener('pointermove', (h) => {
    const l = sol.løs;
    if (!l || h.pointerId !== l.finger || (!l.flyttet && Math.hypot(h.clientX - l.x, h.clientY - l.y) < 8)) return;
    const r = $('lysSolLæg').getBoundingClientRect();
    if (!l.flyttet) {
      l.flyttet = true;
      forløbRørt();
      l.el.className = 'lys-sol-kode løs';
      l.el.innerHTML = STREGKODER[l.id].linjer.map(([nm]) => stregHtml(nm)).join('');
      document.body.append(l.el);
    }
    // Tæt på falder den selv på plads (stilguiden B5)
    const inde = oveni(h);
    $('lysSolFelt').classList.toggle('mål', inde);
    Object.assign(l.el.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${inde ? r.left : h.clientX - r.width / 2}px`, top: `${inde ? r.top : h.clientY - r.height - 14}px` });
  });
  for (const slags of ['pointerup', 'pointercancel']) {
    addEventListener(slags, (h) => {
      const l = sol.løs;
      if (!l || h.pointerId !== l.finger) return;
      slipKode();
      if (!l.flyttet || slags === 'pointercancel') return; // (et tryk klares af click)
      if (oveni(h)) lægKode(l.id);
      else forløbVink('Træk den helt op under Solens streger.');
    });
  }
}

// ---------- Panelerne ----------
function panel() {
  const id = bord.plads() === 'flamme' ? bord.salt() ?? 'tom' : bord.plads() === 'roer' ? 'hydrogen' : 'lampe';
  if (id === panelVist) return;
  panelVist = id;
  const p = PANEL[id];
  $('lysTitel').textContent = p.titel;
  $('lysTekst').textContent = p.tekst;
  $('lysTal').innerHTML = `<div><dt>${p.tal[0]}</dt><dd>${p.tal[1]}</dd></div>`;
  for (const b of document.querySelectorAll('[data-lys-kilde], [data-lys-salt]')) {
    const valgt = b.dataset.lysKilde ? b.dataset.lysKilde === bord.plads() : bord.plads() === 'flamme' && b.dataset.lysSalt === bord.salt();
    b.classList.toggle('valgt', valgt);
    b.setAttribute('aria-pressed', String(valgt));
  }
}

const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar, ...(k.gaa ? { link: { tekst: k.gaa[1], handling: () => gåTil(k.gaa[0]) } } : {}) });
function visKort(id, knap) {
  lyd.klik();
  visHvorfor(kort(KORT.find((x) => x.id === id)), knap);
}

// En knap med data-gaa et andet sted (js/gaa.js lytter på klik i hele dokumentet)
function gåTil(gaa) {
  const b = document.createElement('button');
  b.dataset.gaa = gaa;
  b.hidden = true;
  document.body.append(b);
  b.click();
  b.remove();
}

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(STREGKODE, DEL);
}

function lavFormørkelse() {
  if (solkant) return;
  solkant = lavSolkant();
  bord.gruppe.add(solkant.gruppe);
}

function trinStart(id, opsæt) {
  rydTimere();
  rydBeskeder();
  slip();
  trin = id;
  prøvet.clear();
  if (id !== 'solkant') visSolkant(false);
  opsæt();
  tegnTavle();
  panel();
}

const saltKnap = (id) => ({ id, tekst: STREGKODER[id].navn, gør: () => vælgSalt(id), valgt: () => bord.salt() === id });

const DEL = {
  trin: {
    salte: {
      start: () => trinStart('salte', () => { koder = []; bord.opstil(); }),
      knapper: SALTE.map(saltKnap),
      færdig: () => SALTE.every((id) => prøvet.has(id)),
      // "Næste ›" før handlingen: de tre salte ét ad gangen
      visMig: () => SALTE.filter((id) => !prøvet.has(id)).forEach((id, i) => vent(i * 1700, () => vælgSalt(id))),
    },
    prisme: {
      // Rummet bliver mørkt, mens kameraet flytter sig. Så tændes lampen, og dens regnbue folder sig ud (wow-øjeblikket).
      // Flammen venter med natrium i.
      start: () => trinStart('prisme', () => { koder = []; bord.opstil({ salt: 'natrium', kilde: 'lampe', vent: 1.3 }); }),
      knapper: [{ id: 'flamme', tekst: 'Den gule flamme', gør: () => vælgKilde('flamme'), valgt: () => bord.plads() === 'flamme' }],
      færdig: () => bord.lyset() === 'natrium' && bord.fremme(),
      visMig: () => { bord.holdSalt('natrium'); vælgKilde('flamme'); },
    },
    koder: {
      start: () => trinStart('koder', () => { koder = ['natrium']; bord.opstil({ salt: 'natrium', kilde: 'flamme' }); vent(900, lavFormørkelse); }),
      knapper: [saltKnap('lithium'), { id: 'roer', tekst: 'Rør med hydrogen', gør: () => vælgKilde('roer'), valgt: () => bord.plads() === 'roer' }],
      færdig: () => koder.includes('lithium') && koder.includes('hydrogen') && bord.fremme(),
      visMig: () => {
        if (!koder.includes('lithium')) {
          vælgKilde('flamme');
          vælgSalt('lithium');
        }
        vent(koder.includes('lithium') ? 0 : 3200, () => vælgKilde('roer'));
      },
    },
    // Væggen glider op til formørkelsen. Kortene med stregkoderne er trinets knapper
    solkant: {
      start: () => trinStart('solkant', () => { koder = ['natrium', 'lithium', 'hydrogen']; solFase = ''; bord.opstil(); lavFormørkelse(); visSolkant(true); }),
      færdig: () => sol.lagt.has('hydrogen') && sol.lagt.has('natrium') && sol.ur > 2.2,
      visMig: () => ['hydrogen', 'natrium'].filter((x) => !sol.lagt.has(x)).forEach((x, i) => vent(i * 2400, () => lægKode(x))),
      skilte: [
        { tekst: 'Månen foran Solen', når: 'altid', punkt: (v) => solkant.punkt(v, Math.PI / 2, -0.45) },
        { tekst: 'Røde flammer af gas', når: 'altid', punkt: (v) => solkant.punkt(v, 2.5, 0.2) },
      ],
    },
  },
  // Trin 1 ser på skålene og flammen, resten på hele bordet. Kameraet drejes efter skærmens form.
  fokus: (navn) => {
    const s = trin === 'solkant' ? solSted() : sted(navn ?? 'hele'); // ("Det så du" bliver ved Solen)
    const nu = trin === 'solkant';
    if (nu !== vedSolen) retBlødt(s);
    else if (drej) drej.til = s; // (en ny størrelse midt i drejningen)
    else ret(s);
    vedSolen = nu;
    return { mål: s.mål, kasse: s.kasse };
  },
  veje: [
    { tekst: 'Leg med stregkoderne', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    { tekst: KORT[1].spørgsmål, hvorfor: kort(KORT[1]) },
    { tekst: KORT[0].spørgsmål, hvorfor: kort(KORT[0]) },
  ],
  slut: () => {
    const varVedSolen = vedSolen;
    trin = null;
    vedSolen = false;
    visSolkant(false);
    tegnTavle();
    if (varVedSolen) requestAnimationFrame(() => aktiv && !kørerForløb() && kamera());
    rydTimere();
    bord.ring(false);
    panelVist = '';
    panel();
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
    bord: () => bord.tilstand(),
    koder: () => [...koder],
    fremme: () => bord.fremme(),
    prøvet: () => [...prøvet],
    vælgSalt,
    vælgKilde,
    lægKode,
    sol: () => ({ valgt: sol.valgt, lagt: [...sol.lagt], ur: sol.ur, løs: sol.løs?.id ?? null, ...(solkant?.tilstand() ?? { åben: false }) }),
    // Hvor en ting og dens mål står på skærmen (til at trække med musen)
    plads: (id) => påSkærm(ting().find((t) => t.id === id).punkt(new THREE.Vector3())),
    mål: (slags) => påSkærm(målPunkt(slags, new THREE.Vector3())),
    streg: (nm) => påSkærm(vægPunkt(nm)),
    trækker: () => træk?.id ?? null,
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05);
    },
  };
}
