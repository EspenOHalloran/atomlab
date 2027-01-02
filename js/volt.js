// Volt og ampere (#volt, docs/drejebog-volt.md og docs/arkiv/plan-volt.md): første del i verdenen Elektricitet. Turen "Skubbet, bremsen og
// watt" (trin 1-4 ved bordet og trin 5 med elkedlen og cyklisterne, js/volt/hjem.js) og et laboratorium med to borde: kredsløbet (med tre udfordringer, UDFORDRINGER i js/data/volt.js) og "Derhjemme" (elkedlen igen,
// en spilcomputer og en telefonoplader, js/volt/ting.js). Bordet i 3D står i js/volt/bord.js (de faste former fra
// Blender i js/volt/bord-blender.js, varmetråden i js/volt/traad.js, firkanten i js/volt/firkant.js, turen ind i ledningen i js/volt/inde.js og
// lyset i js/volt/lys.js), fysikken og panelets tekster i js/data/volt.js og turens tekster i
// js/data/forloeb/volt.js. Man trykker på et batteri eller trækker det hen i røret, og man trykker på ringene for at tænde og slukke dem.
// Et tryk på pæren får glødetråden til at dirre (det står ingen steder, stilguiden C3).

import * as THREE from 'three';
import { verden, sætVindue, centrerVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, visRumstøv, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder, visBesked } from './beskeder.js';
import { lukHvorfor, visHvorfor } from './lag.js';
import { tagVentForløb } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbFase, forløbRørt, forløbTest, forløbFokus, tegnForløb, lavTurKnap, visFærdig, lukFærdig, færdigInfo } from './forloeb.js';
import { løs, erLøst, antalLøste } from './fremgang.js';
import { SKUBBET } from './data/forloeb/volt.js';
import { BATTERIER, CYKLIST, HJEMME, STIKKONTAKT, OHM, SMELTER, SMELTET, PANEL, KORT, KORT_HJEM, MERE, ÆRLIGT, UDFORDRINGER, panelFor, volt, ohmsLov, trådGrader } from './data/volt.js';
import { lavRytme, fastTal, sætLevende } from './data/levende-tal.js';
import { lavBord, RØR, PLADS, HØJDE, RING } from './volt/bord.js';
import { TRÅD } from './volt/lys.js';
import { lavInde } from './volt/inde.js';
import { lavHentBord } from './volt/hent-bord.js';
import { lavHjem } from './volt/hjem.js';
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
let bordValg = 'kreds'; // laboratoriets bord: 'kreds' eller 'hjem' (derhjemme)
let hjemmeTing = 'elkedel'; // tingen på bordet derhjemme (HJEMME i js/data/volt.js)
let hjemRørt = false; // man har tændt noget derhjemme: Så er den gule ring væk
let tændt = null; // kontakten "Tændt" derhjemme
let flade = null; // kontakten "Firkanten"
let inde = null; // turen ind i ledningen
let hjem = null; // elkedlen og cyklisterne (trin 5)
let ro = 0; // sekunder i ro i trin 4, før elkedlens shadere laves
let kig = null; // { ur }: turen ind i ledningen starter af sig selv i trin 3, når varmetråden står der
let drej = null; // kameraets sving
let udf = null; // udfordringen, der er i gang: { u, tid, fundet, løst, ur, kort }
let advaret = false; // advarslen om kortslutning er fremme (laboratoriet)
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
    if (h === 'smelter') {
      // Klemmen slipper fingeren, mens tråden bliver hvid
      if (træk?.id === 'klemme') slip();
      lyd.sus(0.9, 0.12);
    }
    if (h === 'smeltet') {
      lyd.tik();
      lyd.fjern();
      advaret = true;
      visBesked({ ...SMELTET, type: 'advarsel', fast: true, forsinkelse: 1300 });
    }
  });
  verden.scene.add(bord.gruppe);
  hentBord = lavHentBord({ gruppe: bord.gruppe, aktiv: () => aktiv, klæd: (pynt) => bord.klæd(pynt), vis: () => { bord.gruppe.visible = true; } });
  inde = lavInde({ bord: bord.gruppe, tilbage: vedBordet });
  hjem = lavHjem({ bord: bord.gruppe, aktiv: () => aktiv, fremme: vedElkedlen });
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
  mærke('ny', '', 'Ny tråd <span>tryk</span>');
  mærke('klemme', 'volt-ring volt-ohm', '<small>Klemme</small><b></b>');
  mærke('fv', 'volt-side', '<b></b>');
  mærke('fa', 'volt-side volt-ampere', '<b></b>');
  mærke('fw', 'volt-watt', '<b></b>');
  mærke('inde', 'volt-inde', '<b></b>');
  mærke('cyklist', 'volt-side', `<b>${CYKLIST.watt} watt</b>`);
  mærke('taend', '', '<b></b> <span>tryk</span>');
  mærke('tael', 'volt-tael', '<b></b><i></i>·<b></b><i>watt</i>');
  tændt = lavKontakt($('voltTænd'));
  $('voltTænd').addEventListener('click', () => skiftTændt());
  $('voltTing').innerHTML = Object.entries(HJEMME).map(([id, t]) => `<button class="knap lille svag" data-volt-ting="${id}">${t.navn}</button>`).join('');
  $('voltTing').addEventListener('click', (h) => { const b = h.target.closest('[data-volt-ting]'); if (b) { lyd.klik(); vælgTing(b.dataset.voltTing); } });
  $('voltBord').addEventListener('click', (h) => { const b = h.target.closest('[data-volt-bord]'); if (b) { lyd.klik(); vælgBord(b.dataset.voltBord); } });
  flade = lavKontakt($('voltFlade'));
  $('voltFlade').addEventListener('click', () => { lyd.klik(); flade.sæt(!flade.til); bord.firkant.vis(flade.til); });
  $('voltDel').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-del]');
    if (!b) return;
    lyd.klik();
    vælgDel(b.dataset.voltDel);
  });
  $('voltUdfListe').innerHTML = UDFORDRINGER.map((u) => `<button class="knap lille svag" data-volt-udf="${u.id}">${u.navn}</button>`).join('');
  // (på tabletten på højkant bliver scenen lavere, når folden åbnes)
  $('voltUdfListe').closest('details').addEventListener('toggle', () => {
    const før = verden.hul?.height;
    centrerVindue();
    if (aktiv && !trin && !kørerForløb() && bordValg === 'kreds' && !inde.kører() && Math.abs(verden.hul.height - før) > 1) vedSted('hele');
  });
  $('voltUdfListe').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-udf]');
    if (!b) return;
    lyd.klik();
    if (udf?.u.id === b.dataset.voltUdf) slutUdf();
    else startUdf(b.dataset.voltUdf);
  });
  $('voltUdfLuk').addEventListener('click', () => { lyd.klik(); slutUdf(); });
  $('voltAntal').innerHTML = Array.from({ length: BATTERIER + 1 }, (_, i) => `<button class="knap lille svag" data-volt-antal="${i}">${i}</button>`).join('');
  $('voltAntal').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-antal]');
    if (!b) return;
    lyd.klik();
    prøvet = true;
    mål = Number(b.dataset.voltAntal);
  });
  $('voltForfra').addEventListener('click', () => {
    lyd.klik();
    if (udf) return startUdf(udf.u.id);
    if (bordValg === 'kreds') return forfra();
    hjem.forfra();
    hjemRørt = false;
    vedElkedlen();
  });
  $('voltHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpVolt').classList.remove('skjult'); });
  $('voltHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpVolt').classList.add('skjult');
    startTur();
  });
  $('voltHvorfor').addEventListener('click', (h) => {
    const b = h.target.closest('[data-volt-kort]');
    if (!b) return;
    lyd.klik();
    visHvorfor(kort([...KORT, ...KORT_HJEM].find((k) => k.id === b.dataset.voltKort)), b);
  });
  $('voltMere').innerHTML = MERE.map((t) => `<p>${t}</p>`).join('');
  $('voltErligt').innerHTML = ÆRLIGT.map((t) => `<p>${t}</p>`).join('');
  lavTræk();
}
const kort = (k) => ({ spørgsmål: k.spørgsmål, svar: k.svar, link: k.kig ? { tekst: k.kig, handling: kigFraKort } : k.link });

export function start() {
  aktiv = true;
  sætVindue($('voltVindue'));
  verden.styring.autoRotate = false;
  visRumstøv(false); // (støv fra rummet hører ikke til i et værelse)
  verden.opdateringer.add(opdater);
  bord.gruppe.visible = hentBord.åbn();
  bordValg = 'kreds';
  tegnValg();
  forfra();
  kamera();
  if (tagVentForløb([SKUBBET.id]) || starterSelv(SKUBBET)) startTur();
}

export function stop() {
  stopForløb(); // kalder DEL.slut
  slutUdf();
  inde.stop({ stille: true });
  hjem.luk({ stille: true });
  bordValg = 'kreds';
  kig = null;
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
  if (inde.kører()) {
    // Bordet står stille, mens man er inde i ledningen
    inde.opdater(dt);
    if (!inde.kører()) tegnForløb();
    return tegnMærker();
  }
  drejKamera(dt);
  hjem.opdater(dt);
  if (hjem.åben()) {
    // Bordet står stille, mens man er ved elkedlen
    if (!nået && hjem.færdig()) nået = { ur: 0 };
    if (nået) nået.ur += dt;
    hjem.vink(hjem.klar() && !hjem.tændt() && (forløbVenter() || (!trin && !hjemRørt)));
    tegnMærker();
    return panel(dt);
  }
  // Trin 4: Elkedlen gøres klar, mens intet bevæger sig
  ro = trin === 'watt' && !drej && !bord.tilstand().flyver ? ro + dt : 0;
  if (ro > 1) hjem.forbered();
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
  if (trin === 'ohm' && !nået && t.ohm > OHM.fuld - 0.01) nået = { ur: 0 };
  if (trin === 'watt' && !nået && t.antal === BATTERIER && t.ampere > 0.99) {
    nået = { ur: 0 };
    vedSted('firkant'); // (tættere på, så man ser de fire gamle firkanter lægge sig ind i den nye)
  }
  if (nået) nået.ur += dt;
  // Trin 3: Når varmetråden står der, flyver kameraet ind i ledningen, hvis man ikke selv er gået i gang (og i laboratoriet fra kortet)
  if (kig && !t.bytter && !bord.tråd.åben() && (forløbVenter() || !trin)) {
    kig.ur += dt;
    if (kig.ur > 0.9 && inde.klar()) kigInd();
  }
  if (trin === 'watt' && nået?.ur > 1.1) bord.firkant.fireGange(volt(2), ohmsLov(volt(2), OHM.start));
  const vink = vinkVed();
  bord.vink(vink, vink?.startsWith('batteri') || træk?.id.startsWith('batteri'), verden.kamera, trin === 'ohm' && forløbVenter() && !nået && !bord.bytter());
  opdaterUdf(dt);
  tegnMærker();
  panel(dt);
}

// ---------- Kameraet ----------
// Bordet ses forfra og lidt oppefra. "Ringe" går tættere på ledningen og lampen. På en høj og smal skærm står kameraet højere oppe
const VINKEL = { hele: [0.04, 0.4], ringe: [0.02, 0.2], traad: [0.03, 0.3], firkant: [0.03, 0.26], watt: [0.04, 0.36], hjem: [0.03, 0.36] };
const STEDER = {
  hele: [[-13.3, 0, 5], [13.3, 0, 5], [-13.3, HØJDE, RING.z], [13.3, HØJDE, RING.z], [0, 12.2, RING.z], [-8.4, 0, 11.4], [9, 0, 11.4]],
  traad: [[-12.4, 0.6, RING.z + 3], [12.4, 0.6, RING.z + 3], [-12, 7.6, RING.z], [12, 7.6, RING.z]],
  watt: [[-13.3, 0, 5], [13.3, 0, 5], [0, 13, RING.z], [-8.4, 0, 11.4], [9, 0, 11.4]],
  hjem: [[-14.6, 0, 0], [14.6, 0, 0], [0, 0, 15], [-9, 0, 12.6], [9, 0, 12.6], [0, 17.2, 0], [9.5, 18, 0]],
  firkant: [[-9.5, 1.6, RING.z], [9.5, 1.6, RING.z], [-6, 13.2, RING.z], [6, 13.2, RING.z]],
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
  // Under en udfordring står opgaven øverst i scenen, så tingene får plads under den (som i js/strom.js)
  const bjælke = udfBund();
  if (bjælke) {
    const h = kasse[1] / Math.max(0.5, 1 - bjælke / Math.max(1, verden.hul.height));
    midt.addScaledVector(opad, h - kasse[1]);
    kasse[1] = h;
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
function vedSted(navn) {
  const s = sted(navn);
  retBlødt(s);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}
const labSted = () => sted('hele');
function kamera() {
  const s = labSted();
  bord.tætPå(false);
  verden.styring.target.copy(s.mål);
  ret(s);
  passerTilBoks(...s.kasse);
}

// Kameraet kommer ud af ledningen og stiller sig ved bordet igen: lidt tæt på, og så glider det tilbage
function vedBordet() {
  if (!aktiv) return;
  const s = trin ? sted('traad') : labSted();
  verden.styring.target.copy(s.mål);
  ret(s);
  if (!ROLIG) verden.kamera.position.lerp(s.mål, 0.45);
  fokusPå({ mål: s.mål, kasse: s.kasse });
}

// Tæppet er gået op, og elkedlen er fremme: Kameraet stiller sig lidt længere væk og glider ind
function vedElkedlen() {
  if (!aktiv) return;
  const s = sted('hjem');
  verden.styring.target.copy(s.mål);
  ret(s);
  fokusPå({ mål: s.mål, kasse: s.kasse, blødt: false });
  if (!ROLIG) {
    verden.kamera.position.lerp(s.mål, -0.14);
    fokusPå({ mål: s.mål, kasse: s.kasse });
  }
  if (kørerForløb()) tegnForløb();
}

// ---------- Handlingerne ----------
function tændElkedlen() {
  if (hjem.tænd()) lyd.tændes();
}
// Laboratoriet: tingen derhjemme tændes eller slukkes
function skiftTændt() {
  hjemRørt = true;
  if (hjem.tændt()) { if (hjem.sluk()) lyd.fjern(); } else tændElkedlen();
  tændt.sæt(hjem.tændt());
}
function vælgTing(id) {
  hjemmeTing = id;
  hjem.vælg(id);
  tegnValg();
}
// De to borde i laboratoriet. Skiftet går gennem det mørke tæppe i js/volt/hjem.js
function vælgBord(id) {
  if (id === bordValg || trin || !hentBord.klar()) return;
  slutUdf();
  lukHvorfor();
  glemAdvarsel();
  slip();
  mål = kig = drej = null;
  inde.stop({ stille: true });
  stopKamera();
  bordValg = id;
  hjemRørt = false;
  if (id === 'hjem') hjem.åbn({ iLab: true, id: hjemmeTing });
  else {
    hjem.luk();
    bord.gruppe.visible = true;
    kamera();
  }
  tegnValg();
}
// Knapperne og kortene, der hører til det bord, der er fremme
function tegnValg() {
  const vælg = (b, til) => { b.classList.toggle('valgt', til); b.setAttribute('aria-pressed', String(til)); };
  for (const b of $('voltBord').children) vælg(b, b.dataset.voltBord === bordValg);
  for (const b of $('voltTing').children) vælg(b, b.dataset.voltTing === hjemmeTing);
  for (const e of document.querySelectorAll('#volt [data-volt-ved]')) e.hidden = e.dataset.voltVed !== bordValg;
  tændt.sæt(hjem.tændt());
  $('voltHvorfor').innerHTML = (bordValg === 'hjem' ? KORT_HJEM : KORT).map((k) => `<button class="hvorfor" data-volt-kort="${k.id}">${k.spørgsmål}</button>`).join('');
  tegnSti();
  panelVist = '';
  rytme.nulstil();
  panel();
}
// Trin 5 står også ved bordet derhjemme
function tegnSti() {
  visSti('volt', [{ tekst: bordValg === 'hjem' || trin === 'hverdag' ? 'Derhjemme' : 'Kredsløbet' }]);
}
function kigInd() {
  kig = null;
  if (inde.kører() || bord.element() !== 'tråd' || bord.bytter() || bord.tilstand().smelter || bord.tråd.åben()) return;
  slip();
  drej = null;
  stopKamera();
  inde.start(new THREE.Vector3(-8.6, HØJDE, RING.z));
  tegnForløb();
}
// Linket i kortet om gløden: Sidder lampen der, eller er tråden smeltet, kommer der først en hel varmetråd i
function kigFraKort() {
  if (trin || bordValg !== 'kreds' || inde.kører()) return;
  if (bord.element() !== 'tråd') vælgDel('tråd');
  else if (bord.tilstand().smelter || bord.tråd.brudt()) {
    glemAdvarsel();
    bord.tråd.ny({ glid: true });
  }
  kig = { ur: 0 };
}
// Ud af ledningen igen, hvis man er derinde (et tryk i scenen eller på en af trinets knapper)
function udIgen() {
  kig = null;
  inde.stop();
}
function glidTil(ohm) {
  udIgen();
  bord.tråd.glidTil(ohm);
  lyd.elektron();
}
// Laboratoriet: Er tråden smeltet over, sættes der en ny i, og advarslen er væk
function glemAdvarsel() {
  if (advaret) rydBeskeder();
  advaret = false;
}
function nyTråd() {
  if (!bord.tråd.klarTilNy()) return;
  glemAdvarsel();
  bord.tråd.ny({ glid: true });
  lyd.klik();
}
// Laboratoriet: lampen eller varmetråden i kredsen
function vælgDel(id) {
  if (id === bord.element()) return;
  udIgen();
  glemAdvarsel();
  bord.byt(id);
  for (const nr of [0, 1]) bord.tændRing(nr, true);
  if (id === 'tråd') inde.forbered(() => aktiv);
  lyd.klik();
  panelVist = '';
}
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
  udIgen();
  glemAdvarsel();
  bord.tråd.lås(false);
  bord.opstil(1, { som: 'lampe', ohm: OHM.start });
  flade.sæt(false);
  bord.firkant.vis(false, true);
  bord.dæk(false);
  bord.tændRing(0, true);
  bord.tændRing(1, true);
  panelVist = '';
  rytme.nulstil();
  panel();
}

// ---------- Udfordringerne ----------
// Samme slags som i js/strom.js: Opgaven og det, der mangler, står øverst i scenen. Er den løst, kommer kortet med "✓", ★ og vejen videre
function startUdf(id) {
  if (trin || kørerForløb() || bordValg !== 'kreds') return;
  slutUdf();
  lukHvorfor();
  const u = UDFORDRINGER.find((x) => x.id === id);
  inde.stop({ stille: true });
  bord.gruppe.visible = hentBord.klar();
  forfra();
  bord.opstil(u.antal, { som: 'tråd', ohm: u.ohm });
  inde.forbered(() => aktiv);
  if (u.firkant) {
    flade.sæt(true);
    bord.firkant.vis(true);
  }
  udf = { u, tid: 0, fundet: [], løst: false, ur: 0, kort: false };
  tegnUdf();
  $('voltUdfStatus').textContent = udfStatus()[0]; // (så kameraet kender opgavens højde)
  $('voltUdfListe').closest('details').open = true;
  centrerVindue(); // (panelet er blevet højere)
  bord.tætPå(false);
  vedSted('hele');
  $('volt').scrollTo({ top: 0, behavior: ROLIG ? 'auto' : 'smooth' }); // (på telefonen er folden længere nede end scenen)
}
function slutUdf() {
  if (!udf) return;
  udf = null;
  lukFærdig();
  tegnUdf();
}
const udfKlaret = () => antalLøste(UDFORDRINGER.map((u) => u.nøgle));
function tegnUdf() {
  $('voltUdf').hidden = !udf;
  $('voltUdfOpgave').textContent = udf?.u.opgave ?? '';
  $('voltUdfAntal').textContent = udfKlaret() ? `${udfKlaret()} af ${UDFORDRINGER.length} ✓` : '';
  for (const b of $('voltUdfListe').children) {
    const u = UDFORDRINGER.find((x) => x.id === b.dataset.voltUdf);
    b.classList.toggle('valgt', u === udf?.u);
    b.setAttribute('aria-pressed', String(u === udf?.u));
    b.textContent = `${u.navn}${erLøst(u.nøgle) ? ' ✓' : ''}`;
  }
}
// Så langt når opgaven ned i scenen (px)
function udfBund() {
  const b = $('voltUdf');
  return b.hidden ? 0 : b.offsetTop + b.offsetHeight;
}
// Hvor langt er man? Giver [teksten under opgaven, løst]. Tallene tæller først, når alt har været i ro i et halvt sekund
function udfStatus(dt = 0) {
  const { u, fundet } = udf;
  const t = bord.tilstand();
  const iRo = t.lukket && t.element === 'tråd' && !t.bytter && !t.flyver && !t.smelter && !t.brudt && mål === null && !træk && !bord.tråd.glider();
  const holdt = (rigtig) => { udf.tid = iRo && rigtig ? udf.tid + dt : 0; return udf.tid > 0.5; };
  if (t.element !== 'tråd') return ['Sæt varmetråden i igen', holdt(false)];
  if (t.brudt) return ['Tråden smeltede. Sæt en ny i', holdt(false)];
  if (u.måder) {
    const ny = Math.abs(t.ampere - u.ampere) <= u.slør && !fundet.some((f) => f.antal === t.antal);
    if (holdt(ny)) {
      fundet.push({ antal: t.antal, ohm: Math.round(t.ohm * 2) / 2 });
      udf.tid = 0;
      if (fundet.length < u.måder) lyd.klik();
    }
    const [f] = fundet;
    return [`${fundet.length} af ${u.måder}${fundet.length === 1 ? `: ${kort2(volt(f.antal), 1)} volt og ${kort2(f.ohm, 1)} ohm. Nu med et andet antal batterier` : ''}`, fundet.length >= u.måder];
  }
  if (u.watt) {
    const løst = holdt(Math.abs(t.watt - u.watt) <= u.slør);
    if (løst) fundet.push({ antal: t.antal, ohm: Math.round(t.ohm * 2) / 2 });
    return [`Nu: ${kort2(t.watt, 1)} watt`, løst];
  }
  const grader = t.trådKelvin - 273;
  // (den skal også blive ved med at være varm: Lige efter et batteri er taget ud, gløder den stadig)
  const løst = holdt(t.antal <= u.højst && Math.min(grader, trådGrader(t.ampere)) > u.grader);
  return [t.antal > u.højst ? 'Højst to batterier. Tag et ud' : `Tråden er ${Math.round(grader / 10) * 10} grader. Den skal over ${u.grader}`, løst];
}
function opdaterUdf(dt) {
  if (!udf) return;
  if (udf.kort) {
    if (!færdigInfo()) slutUdf(); // (kortet er lukket ved siden af)
    return;
  }
  if (!udf.løst) {
    const [tekst, løst] = udfStatus(dt);
    if ($('voltUdfStatus').textContent !== tekst) $('voltUdfStatus').textContent = tekst;
    if (!løst) return;
    udf.løst = true;
    løs(udf.u.nøgle);
    lyd.klaret();
    tegnUdf();
  }
  udf.ur += dt;
  if (udf.ur < 1.1 || træk) return; // man skal lige nå at se det
  udf.kort = true;
  const { u, fundet } = udf;
  const videre = UDFORDRINGER.find((x) => !erLøst(x.nøgle));
  const leg = { tekst: 'Leg videre', gør: () => slutUdf() };
  visFærdig($('volt'), {
    titel: u.titel, tekst: u.tekst(fundet),
    stjerne: videre ? `★ ${udfKlaret()} af ${UDFORDRINGER.length} udfordringer klaret` : '★ Alle tre udfordringer er klaret',
    veje: videre ? [{ tekst: 'Næste udfordring ›', primær: true, gør: () => startUdf(videre.id) }, leg] : [{ ...leg, primær: true }],
  });
}

// ---------- Træk og tryk i 3D ----------
// Det, man kan tage fat i lige nu
function ting() {
  if (trin === 'hverdag') return hjem.klar() && !hjem.tændt() ? ['taend'] : [];
  if (!trin && hjem.åben()) return !hjem.klar() ? [] : hjem.valgt() === 'spil' ? ['taend', 'skaerm'] : ['taend'];
  if (!hentBord.klar() || mål !== null || inde.kører() || bord.bytter()) return [];
  const { sted: st, smelter, brudt } = bord.tilstand();
  const løse = st.map((s, i) => (s === 'bord' ? `batteri${i}` : null)).filter(Boolean);
  const iRøret = st.map((s, i) => (s === 'rør' ? `batteri${i}` : null)).filter(Boolean);
  if (trin === 'volt') return forløbFase() === 'så' ? [...løse, ...iRøret, 'lampe'] : [...løse, 'lampe'];
  if (trin === 'ampere') return ['efter', 'lampe', ...(nået ? ['før'] : [])];
  if (trin === 'ohm') return ['klemme'];
  if (trin === 'watt') return [...løse, ...(forløbFase() === 'så' ? [...iRøret, 'klemme'] : [])];
  return [...løse, ...iRøret, 'før', 'efter', ...(bord.element() === 'lampe' ? ['lampe'] : brudt ? (bord.tråd.klarTilNy() ? ['ny'] : []) : smelter ? [] : ['klemme'])];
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
  const c = (id === 'taend' || id === 'skaerm' ? hjem : bord).punkt(id, tV).clone();
  let bedst = Infinity;
  for (const k of id.startsWith('batteri') ? [-2.2, -1.1, 0, 1.1, 2.2] : [0]) {
    const p = påSkærm(tV2.copy(c).setX(c.x + k));
    bedst = Math.min(bedst, Math.hypot(p.x - x, p.y - y));
  }
  return bedst;
}
// Klemmens ohm, når fingeren er her: Strålen skærer den lodrette flade, tråden ligger i
function ohmUnder(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  const { origin: o, direction: d } = stråle.ray;
  return bord.tråd.ohmVed(o.x + (d.x * (RING.z - o.z)) / Math.min(-0.05, d.z));
}
const iMærke = (m, h) => {
  const r = !m.hidden && m.getBoundingClientRect();
  return r && h.clientX > r.left - 4 && h.clientX < r.right + 4 && h.clientY > r.top - 4 && h.clientY < r.bottom + 4;
};

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (aktiv && inde.kører()) { h.stopPropagation(); udIgen(); return; }
    if (!aktiv || træk || (kørerForløb() && !forløbVenter() && forløbFase() !== 'så')) return;
    let bedst = null;
    for (const id of ting()) {
      const a = afstandTil(id, h.clientX, h.clientY);
      if (a < FANG && (!bedst || a < bedst.a)) bedst = { id, a };
    }
    // Et tryk på ringens tal eller på batteriets navn tæller som et tryk på tingen
    for (const id of ['før', 'efter', 'klemme', 'ny', 'taend']) if (ting().includes(id) && iMærke(mærker.get(id), h)) bedst = { id, a: 0 };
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
    if (træk.id === 'klemme') {
      kig = null;
      if (kørerForløb()) forløbRørt();
      const t = bord.tilstand();
      bord.tråd.sætOhm(ohmUnder(h.clientX, h.clientY), t.lukket ? t.volt : 0);
      return;
    }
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
      if (id === 'klemme') {
        // "Tæt på" tæller (stilguiden B5): Slippes klemmen nær et helt eller halvt tal eller enden, glider den selv det sidste stykke (men ikke
        // ned, hvor tråden smelter)
        træk = null;
        verden.styring.enabled = true;
        const o = bord.tråd.ohm();
        if (kørerForløb()) forløbRørt();
        if (!flyttet) glidTil(o < 9 ? OHM.fuld : OHM.start);
        else if (slags === 'pointerup') bord.tråd.glidTil(o > OHM.fuld - 1.2 ? OHM.fuld : trin ? Math.round(o) : hvil(o));
        return;
      }
      slip(slags === 'pointerup');
      if (slags === 'pointercancel' || flyttet) return;
      if (kørerForløb()) forløbRørt();
      if (id === 'taend') return trin ? tændElkedlen() : skiftTændt();
      if (id === 'skaerm') { if (hjem.hop()) lyd.tik(); return; }
      if (id === 'ny') return nyTråd();
      if (id === 'lampe') { bord.ryst(); lyd.tik(); return; }
      if (id === 'før' || id === 'efter') return trykRing(id);
      prøvet = true;
      if (bord.tilstand().sted[Number(id.slice(7))] === 'rør') tagUd();
      else lægI(Number(id.slice(7)));
    });
  }
}
// Den halve ohm, klemmen falder i hak ved
function hvil(o) {
  const r = Math.round(o * 2) / 2;
  return ohmsLov(bord.tilstand().volt, r) > SMELTER ? Math.ceil(o * 2) / 2 : r;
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
  if (inde.kører() || bord.bytter()) return null;
  if (trin === 'ohm') return forløbVenter() && !nået && !bord.tråd.glider() ? 'klemme' : null;
  if (trin === 'volt' || trin === 'watt') return forløbVenter() && næste >= 0 && !bord.tilstand().flyver ? `batteri${næste}` : null;
  if (trin === 'ampere') return forløbVenter() && !nået ? 'efter' : null;
  if (!trin && bord.element() === 'tråd' && bord.tråd.brudt()) return bord.tråd.klarTilNy() ? 'ny' : null;
  return !udf && !kørerForløb() && !prøvet && næste >= 0 ? `batteri${næste}` : null;
}

// ---------- Mærkerne i scenen ----------
const [mPil, mFør, mEfter, mBat, mLampe, mKlem, mFv, mFa, mFw, mCyk, mTænd, mNy] = Array.from({ length: 12 }, () => new THREE.Vector3()); // mærkernes steder (genbruges hvert billede)
const kort2 = (x, d) => String(Number(x.toFixed(d))).replace('.', ',');
const STEDNAVN = ['', '1 Kobber: atomer i orden', '2 Varmetråd: atomer i uorden'];
const voltTekst = (v) => `${String(v).replace('.', ',')} volt`;
function tegnMærker() {
  const vindue = $('voltVindue').getBoundingClientRect();
  const slut = $('volt').classList.contains('fl-slut-kort');
  const t = bord.tilstand();
  const iLedning = inde.kører();
  const klar = hentBord.klar() && !slut && !iLedning && !hjem.åben();
  const ved = hjem.klar() && !slut && hjem.tilstand().tæppe < 0.5; // (ved elkedlen)
  const tråd = t.element === 'tråd' && !t.bytter;
  const fk = t.firkant.syn > 0.6 && t.firkant.h > 0.5 && t.firkant.b > 0.3;
  const fo = bord.firkant;
  const lab = !trin && !kørerForløb();
  const øverst = udfBund() + 6; // (mærkerne står under udfordringens opgave)
  const brugt = [];
  const op = tV2.setFromMatrixColumn(verden.kamera.matrixWorld, 1); // (batteriets navn står under den gule oval)
  // [id, vises, sted, side (−1 over, 0 til højre, 1 under, 2 til venstre)]
  const liste = [
    ['pil', klar && trin !== 'ampere' && trin !== 'ohm' && !fk && !t.brudt && t.pil[0] > 0.5, bord.punkt('pil', mPil).setY(5.6), -1],
    ['før', klar && !t.bytter && (lab || trin === 'ampere' || trin === 'ohm'), bord.punkt('før', mFør).setY(HØJDE + 2), -1],
    ['efter', klar && !t.bytter && (lab || trin === 'ampere'), bord.punkt('efter', mEfter).setY(HØJDE + 2), -1],
    ['ny', klar && tråd && lab && bord.tråd.klarTilNy(), bord.punkt('ny', mNy).setY(HØJDE + 2), -1],
    ['klemme', klar && tråd && !t.brudt && (lab || trin === 'ohm'), bord.punkt('klemme', mKlem).setY(HØJDE + (trin === 'ohm' ? 2.9 : fk ? -0.9 : 2)), fk ? 1 : -1], // (under klemmen, så firkanten er fri)
    ['fv', klar && fk, fo.punkt(0, 0.5, mFv).setX(mFv.x - 0.5), 2],
    ['fa', klar && fk, fo.punkt(0.5, 0, mFa).setY(mFa.y - 0.35), 1],
    ['fw', klar && fk, fo.punkt(0.5, 1, mFw).setY(mFw.y + 0.25), -1],
    ['batteri', klar && !træk && (trin === 'volt' || trin === 'watt' || lab) && bord.næste() >= 0 && !t.flyver, bord.næste() >= 0 ? bord.punkt(`batteri${bord.næste()}`, mBat).addScaledVector(op, -1.62) : mBat, 1],
    ['cyklist', ved && !hjem.tændt() && hjem.tilstand().cyklister === 1 && hjem.tilstand().fart === 0, hjem.punkt('cyklist', mCyk), -1],
    ['taend', ved && !hjem.tændt() && (forløbVenter() || lab), hjem.punkt('taend', mTænd).setY(mTænd.y + 2.3), -1],
    ['lampe', klar && trin === 'volt', mLampe.set(TRÅD.x + 3.4, TRÅD.y + 1.6, TRÅD.z), 0],
  ];
  const skriv = (id, tekst) => { const b = mærker.get(id).querySelector('b'); if (b.textContent !== tekst) b.textContent = tekst; };
  skriv('taend', HJEMME[hjem.valgt()].navn);
  skriv('pil', voltTekst(t.volt));
  for (const [nr, id] of ['før', 'efter'].entries()) {
    skriv(id, t.tændt[nr] ? `${fastTal(t.ampere, 1)} ampere` : trin === 'ampere' ? '?' : 'slukket');
    mærker.get(id).classList.toggle('slukket', !t.tændt[nr]);
  }
  mærker.get('før').querySelector('small').textContent = t.element === 'tråd' ? 'Før tråden' : 'Før lampen';
  mærker.get('efter').querySelector('small').textContent = t.element === 'tråd' ? 'Efter tråden' : 'Efter lampen';
  mærker.get('klemme').classList.toggle('volt-linje', fk);
  skriv('klemme', `${fastTal(t.ohm, 1)} ohm`);
  skriv('fv', voltTekst(t.volt));
  skriv('fa', `${kort2(t.ampere, 2)} ampere`);
  skriv('fw', `${kort2(t.watt, 1)} watt`);
  // Inde i ledningen siger et skilt øverst i midten, hvor man er (stilguiden B12)
  const mi = mærker.get('inde'), hvor = iLedning ? inde.hvor() : 0;
  mi.hidden = !hvor;
  if (hvor) {
    skriv('inde', STEDNAVN[hvor]);
    mi.style.transform = `translate(${Math.round((vindue.width - mi.offsetWidth) / 2)}px, ${øverst + 4}px)`;
  }
  // Ved elkedlen tæller skiltet cyklisterne (kun cifrene skifter, stilguiden A10)
  const mt = mærker.get('tael');
  mt.hidden = !(ved && hjem.tændt());
  if (!mt.hidden) {
    const { cyklister, watt, andel } = hjem.tilstand();
    [andel < 1 ? 'En tiendedel' : cyklister, cyklister === 1 ? 'cyklist' : 'cyklister', watt.toLocaleString('da-DK')].forEach((x, i) => { const e = mt.children[i]; if (e.textContent !== String(x)) e.textContent = x; });
    mt.style.transform = `translate(${Math.round((vindue.width - mt.offsetWidth) / 2)}px, 10px)`;
  }
  mærker.get('batteri').querySelector('span').hidden = lab && (prøvet || Boolean(udf));
  for (const [id, vis, p3, side] of liste) {
    const m = mærker.get(id);
    if (m.hidden === vis) m.hidden = !vis;
    if (!vis) continue;
    const p = påSkærm(p3);
    const [b, h] = [m.offsetWidth, m.offsetHeight];
    let x = THREE.MathUtils.clamp(p.x - vindue.left - (side === 2 ? b : side ? b / 2 : 0), 6, vindue.width - b - 6);
    let y = THREE.MathUtils.clamp(p.y - vindue.top - (side < 0 ? h : side === 1 ? 0 : h / 2), øverst, vindue.height - h - 6);
    const ovenI = (q) => x < q.x + q.b + 4 && x + b + 4 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y;
    for (const q of brugt) {
      if (ovenI(q)) y = Math.max(øverst, q.y - h - 3); // aldrig oven i hinanden (stilguiden B18)
      if (ovenI(q)) x = x + b / 2 < q.x + q.b / 2 ? q.x - b - 4 : q.x + q.b + 4; // (ingen plads ovenover: ved siden af)
    }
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
  if (bordValg === 'hjem') {
    const id = hjem.valgt(), til = hjem.tændt(), h = HJEMME[id];
    if (panelVist === `${id}${til}`) return;
    panelVist = `${id}${til}`;
    tændt.sæt(til);
    $('voltTitel').textContent = h.titel;
    $('voltTekst').textContent = til ? h.tekst : h.slukket;
    const w = til ? h.watt : 0, a = w / STIKKONTAKT;
    visTal([['Strømmen', kort2(a, a < 1 ? 2 : 1), 'ampere'], ['Energien', w.toLocaleString('da-DK'), 'watt']]);
    return;
  }
  const { antal, ampere, watt, ohm, element, brudt } = bord.tilstand();
  const nøgle = [antal, ampere, element, ohm, brudt].join();
  if (nøgle === panelVist) return;
  panelVist = nøgle;
  const p = PANEL[element === 'tråd' && brudt ? 'smeltet' : panelFor(antal, element, ampere)];
  $('voltTitel').textContent = p.titel;
  $('voltTekst').textContent = p.tekst;
  visTal([['Strømmen', fastTal(ampere, 1), 'ampere'], ['Energien', fastTal(watt, 1), 'watt']]);
  for (const b of $('voltDel').children) {
    b.classList.toggle('valgt', b.dataset.voltDel === element);
    b.setAttribute('aria-pressed', String(b.dataset.voltDel === element));
  }
  for (const b of $('voltAntal').children) {
    const valgt = Number(b.dataset.voltAntal) === antal;
    b.classList.toggle('valgt', valgt);
    b.setAttribute('aria-pressed', String(valgt));
  }
}

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  slutUdf();
  lukHvorfor();
  bordValg = 'kreds';
  tegnValg();
  startForløb(SKUBBET, DEL);
}
function trinStart(id, opsæt) {
  rydTimere();
  rydBeskeder();
  slip();
  inde.stop({ stille: true });
  if (id !== 'hverdag') hjem.luk();
  bord.gruppe.visible = hentBord.klar() && !hjem.klar();
  kig = null;
  mål = null;
  målUr = 0;
  nået = null;
  trin = id;
  tegnSti();
  advaret = false;
  bord.tråd.lås(true); // (i turen stopper klemmen ved 4 ohm)
  bord.firkant.vis(id === 'watt', id !== 'watt');
  if (id !== 'volt') inde.forbered(() => aktiv); // (i ro og i god tid før trin 3)
  if (id === 'ohm' || id === 'watt') hjem.hent(); // (i god tid før trin 5)
  opsæt();
}

const DEL = {
  trin: {
    volt: {
      start: () => trinStart('volt', () => {
        bord.opstil(1, { som: 'lampe' });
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
        bord.opstil(BATTERIER, { som: 'lampe' });
        bord.dæk(true);
        bord.tændRing(0, true);
        bord.tændRing(1, false);
      }),
      mærke: 'Det samme',
      færdig: () => Boolean(nået) && nået.ur > 2.2,
      visMig: () => { if (!nået) trykRing('efter'); }, // (er ringen lige tændt, må et hurtigt "Næste ›" ikke slukke den igen)
    },
    ohm: {
      start: () => trinStart('ohm', () => {
        const fra = bord.element();
        bord.opstil(BATTERIER, { som: fra, ohm: OHM.start });
        bord.byt('tråd'); // (kommer man fra lampen, løftes den væk, og varmetråden sænkes ned)
        bord.dæk(false);
        bord.tændRing(0, true);
        bord.tændRing(1, true);
        kig = { ur: 0 };
      }),
      knapper: [
        { id: 'laengere', tekst: 'Gør tråden længere', gør: () => glidTil(OHM.fuld), aktiv: () => bord.tråd.ohm() < OHM.fuld - 0.01 },
        { id: 'kig', tekst: 'Kig ind i tråden', gør: () => kigInd(), aktiv: () => !inde.kører() },
      ],
      mærke: '12 ohm',
      færdig: () => Boolean(nået) && nået.ur > 1.8 && !inde.kører(),
      visMig: () => glidTil(OHM.fuld),
    },
    watt: {
      start: () => trinStart('watt', () => {
        bord.opstil(2, { som: 'tråd', ohm: OHM.start });
        bord.dæk(false);
        bord.tændRing(0, true);
        bord.tændRing(1, true);
        bord.firkant.sæt(volt(2), ohmsLov(volt(2), OHM.start));
      }),
      knapper: [{ id: 'laeg', tekst: 'Læg et batteri i', gør: () => lægI(), aktiv: () => bord.næste() >= 0, tæller: () => `${bord.antal()} af ${BATTERIER}` }],
      mærke: '6 watt',
      færdig: () => Boolean(nået) && nået.ur > 3.6,
      visMig: () => { mål = BATTERIER; },
    },
    hverdag: {
      start: () => trinStart('hverdag', () => hjem.åbn()),
      knapper: [{ id: 'taend', tekst: 'Tænd elkedlen', gør: () => tændElkedlen(), aktiv: () => !hjem.tændt() }],
      mærke: '2.000 watt',
      færdig: () => Boolean(nået) && nået.ur > 0.6,
      visMig: () => tændElkedlen(),
    },
  },
  fokus: (navn) => {
    if (inde.kører()) return null; // (kameraet er inde i ledningen)
    if (hjem.åben() && !hjem.klar()) return null; // (tæppet er på vej op)
    const s = sted(hjem.klar() ? 'hjem' : navn && STEDER[navn] ? navn : 'hele');
    bord.tætPå(navn === 'ringe' || navn === 'traad');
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
    inde.stop({ stille: true });
    hjem.luk({ stille: !aktiv });
    bord.gruppe.visible = aktiv && hentBord.klar();
    kig = null;
    bord.dæk(false);
    bord.tændRing(0, true);
    bord.tændRing(1, true);
    flade.sæt(bord.element() === 'tråd');
    bord.firkant.vis(flade.til);
    bord.firkant.glemGange();
    bord.tråd.lås(false);
    bordValg = 'kreds';
    tegnValg();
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
    vælgDel, kigInd, udIgen, glidTil, vælgBord, vælgTing, skiftTændt, nyTråd,
    hjem: () => hjem.tilstand(),
    startUdf,
    udf: () => ({ id: udf?.u.id ?? null, løst: udf?.løst ?? false, fundet: udf?.fundet.length ?? 0, klaret: udfKlaret(), kort: færdigInfo(), status: $('voltUdf').hidden ? '' : $('voltUdfStatus').textContent }),
    tændElkedlen,
    inde: () => ({ ...inde.tilstand(), kører: inde.kører(), hvor: inde.hvor() }),
    blender: () => bord.blender(), // teksturerne fra Blender, eller null, når det er de simple former
    // Hvor en ting står på skærmen ('batteri0'-'batteri3', 'plads', 'før', 'efter', 'lampe', 'pil')
    plads: (id) => påSkærm((['taend', 'cyklist', 'skaerm'].includes(id) ? hjem : bord).punkt(id, new THREE.Vector3())),
    rørPlads: (i) => påSkærm(new THREE.Vector3(PLADS[i], RØR.y, RØR.z)),
    trækker: () => træk?.id ?? null,
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05);
    },
  };
}
