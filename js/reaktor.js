// Reaktoren: fission.
// Del 1: Skyd en neutron mod én urankerne og se den spalte.
// Del 2: En kædereaktion med brændsel, vand (moderator) og kontrolstave, der skal holdes stabil.

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, begrænsDrejning, kameraSving, stopKamera, LAV_KVALITET, ROLIG, lavPrikTekstur } from './scene3d.js';
import { brugKrogskygge, KERNE_SKYGGE } from './krogskygge.js';
import { Atom } from './atom.js';
import { Effekter } from './effekter.js';
import { grundstof } from './data/grundstoffer.js';
import * as fremgang from './fremgang.js';
import { lyd } from './lyd.js';
import { visBesked, bundIVindue } from './beskeder.js';
import { forfraKnap } from './forfra.js';
import { startGuide, stopGuide } from './guide.js';
import { lavTidsknap } from './pause.js';
import { lavKontakt } from './kontakt.js';
import { visLag, lavNæsteSkridt } from './lag.js';
import { OPGAVER_REAKTOR } from './data/opgaver.js';
import { sætLevende } from './data/levende-tal.js';

// De tre måder, uran-235 spaltes på her (rigtige par; tæl efter: protoner 92, nukleoner 236)
const PAR = [
  { a: [56, 85], b: [36, 56], neutroner: 3 }, // barium-141 + krypton-92
  { a: [54, 86], b: [38, 56], neutroner: 2 }, // xenon-140 + strontium-94
  { a: [52, 85], b: [40, 57], neutroner: 2 }, // tellur-137 + zirconium-97
];


// ---------- Tilstand ----------
let tilstand = 'kerne'; // 'kerne' (spalt én) eller 'kæde' (kædereaktion)
let guideTimer = null;
let aktiv = false;
let rodKerne = null;
let rodKæde = null;
let rodEffekt = null;
let effekter = null;
let stumpAtomer = []; // to atomer, der genbruges til stumperne
let tid = 0;

// Del 1
let mål = null; // atomet, der skydes på
let stumper = []; // { atom, fart, etiket }
let neutron = null; // { mesh, fart, langsom }
let neutronMesh = null; // samme kugle bruges til alle skud
let valgtKerne = 'u235';
let langsom = true;
let forløb = null; // { fase, tid, par }
let sete = new Set(); // hvilke par man har set
const LAMPE_FREM = 5; // lampen ved et glimt står foran kernen (radius ca. 3,5), så man ser den lyse på den

// Del 2
const KOLONNER = 14;
const RÆKKER = 8;
const AFSTAND = 1.6;
const KERNE_B = (KOLONNER - 1) * AFSTAND;
const KERNE_H = (RÆKKER - 1) * AFSTAND;
const STAVE_X = [1, 3, 5, 7, 9, 11].map((k) => -KERNE_B / 2 + (k + 0.5) * AFSTAND);
const MAX_NEUTRONER = 420;
const HURTIG = 9;
const BRUGT_TID = 1.5; // sekunder, før en spaltet plads har frisk brændsel igen
const SPALT_LANGSOM = 0.7; // chancen for spaltning, når en langsom neutron rammer frisk uran-235
let spaltningerIalt = 0;
const FELT = [6, 16]; // det grønne felt (spaltninger pr. sekund)
const NØDSTOP_GRÆNSE = 28;
const MÅLER_MAX = 32;
const LANGSOM = 2.6;
let brændsel = []; // { x, y, brugt }
let neutroner = []; // { x, y, vx, vy, sidst }
let stavDybde = 0.5; // 0 = trukket op, 1 = helt nede. Omkring 50 % er reaktoren stabil.
let stavVist = 0.5;
let vand = true;
let startet = false;
let nødstop = false;
let effekt = 0; // spaltninger pr. sekund (glidende gennemsnit)
let forHøjTid = 0;
// Neutronkilden sender neutroner ind i de første sekunder efter start. Med kun de første 8 gik kædereaktionen
// af sig selv i stå i ca. 1,6 % af gangene inden for 4 sekunder (8 af 500, 8. november 2026).
const KILDE_TID = 3; // sekunder
const KILDE_HYPPIGHED = 2.5; // neutroner i sekundet
let kildeTid = 0;
let kildeRest = 0;
let stabilTid = 0;
let spaltningerDetteBillede = 0;
let brændselMesh = null;
let neutronPunkter = null;
let staveMesh = [];
let tjerenkov = null;
let vandMesh = null;
// Wow W5: haler på neutronerne, brudstykkerne fra hver spaltning og det blå lys omkring de kerner, der spalter
let halerMesh = null; // tynde trekanter (en hale pr. neutron og pr. brudstykke)
let blåPunkter = null; // et blødt blåt skær ved hver urankerne
const MAX_STUMPER = LAV_KVALITET ? 40 : 80;
const stumpPulje = Array.from({ length: MAX_STUMPER }, () => ({ x: 0, y: 0, vx: 0, vy: 0, liv: 0, løb: 0 }));
const STUMP_LIV = 0.45; // sekunder
let blåNiveau = 0; // det blå lys i hele tanken (følger effekten blødt)
const VAND_MØRK = new THREE.Color(0x0b3a6e);
const VAND_LYS = new THREE.Color(0x0f4fd0); // mættet blåt, ikke blegt
let tikTæller = 0;

// Næste skridt, "Vis mig" og guiden
let tidsFaktor = 1; // under 1 = slowmotion
let pause = null; // tidsknappen ⏸ ▶ (pause.til er true, mens tiden står stille)
let vandKontakt = null; // kontakten "Vand (moderator)"
let visDel1 = null; // "Vis mig" i del 1: { t }
let visKæde = null; // "Vis mig" i del 2: { t, generationer }
let sikkerSpaltning = false; // guiden: det første skud spalter altid
let missionTid = 0;
const effektHistorie = []; // effekten de sidste ca. 20 sekunder (til den lille graf)

function $(id) {
  return document.getElementById(id);
}

// Er et forsøg midt i gang (neutronen flyver, eller kernen vrider sig)?
function optaget() {
  return Boolean(forløb && (forløb.fase === 'flyver' || forløb.fase === 'vrider'));
}

function forsøgFærdigt(fase = 'færdig') {
  forløb = { fase, tid: 0 };
  $('reaktorSkyd').disabled = false;
}

// En lille tekstskilt, der følger en stump
function lavEtiket(tekst, farve = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.font = '700 30px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.9)';
  g.shadowBlur = 8;
  g.fillStyle = farve;
  g.fillText(tekst, 128, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(6, 1.5, 1);
  s.renderOrder = 10;
  return s;
}

function navnPå(z, n) {
  return `${grundstof(z).navn}-${z + n}`;
}

// ---------- Opbygning ----------
export function lavReaktor() {
  rodKerne = new THREE.Group();
  rodKæde = new THREE.Group();
  rodEffekt = new THREE.Group();
  rodKerne.visible = false;
  rodKæde.visible = false;
  rodEffekt.visible = false;
  verden.scene.add(rodKerne, rodKæde, rodEffekt);
  effekter = new Effekter(rodEffekt, { lampe: 0.6 }); // (lampen lyser på kernerne omkring et glimt)

  // Del 1: målkernen
  mål = new Atom();
  rodKerne.add(mål.gruppe);
  stumpAtomer = [new Atom(), new Atom()];
  for (const a of stumpAtomer) {
    a.gruppe.visible = false;
    rodKerne.add(a.gruppe);
  }
  nulstilKerne();

  // Del 2: brændsel, stave, vand og neutroner
  const kugle = new THREE.SphereGeometry(0.34, LAV_KVALITET ? 10 : 16, LAV_KVALITET ? 8 : 12);
  const brændselMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 });
  // Glimtets farve er over 1. Three.js regner et metals genskin med 1 / (1 - Ems * farve), som så går gennem 0 ved kanten af
  // kuglen: Enkelte pixel blev over 1.000 i kun rød eller kun grøn, og gløden gjorde dem til et rødt eller grønt skær.
  // Derfor bliver overfladens farve højst 1, og resten er lys, kuglen selv sender ud.
  brændselMat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      totalEmissiveRadiance += max(diffuseColor.rgb - 1.0, 0.0) * 0.75;
      diffuseColor.rgb = min(diffuseColor.rgb, 1.0);`);
  };
  brændselMesh = new THREE.InstancedMesh(kugle, brændselMat, KOLONNER * RÆKKER);
  const m = new THREE.Matrix4();
  for (let r = 0; r < RÆKKER; r++) {
    for (let k = 0; k < KOLONNER; k++) {
      const x = -KERNE_B / 2 + k * AFSTAND;
      const y = -KERNE_H / 2 + r * AFSTAND;
      brændsel.push({ x, y, brugt: 0, blå: 0 });
      brændselMesh.setMatrixAt(brændsel.length - 1, m.makeTranslation(x, y, 0));
      brændselMesh.setColorAt(brændsel.length - 1, new THREE.Color(0x7fae22));
    }
  }
  rodKæde.add(brændselMesh);

  // Vandet: en blålig flade bag kernen, og et blåt skær (Tjerenkov-lys), når reaktoren kører
  vandMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(KERNE_B + 4, KERNE_H + 4),
    new THREE.MeshBasicMaterial({ color: 0x0b3a6e, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  vandMesh.position.z = -1;
  vandMesh.name = 'vand';
  tjerenkov = new THREE.Sprite(new THREE.SpriteMaterial({
    map: lavPrikTekstur(true), color: new THREE.Color(0.3, 0.6, 2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  tjerenkov.scale.set(KERNE_B * 1.6, KERNE_H * 1.9, 1);
  tjerenkov.position.z = -0.5;
  rodKæde.add(vandMesh, tjerenkov);

  const stavMat = new THREE.MeshStandardMaterial({ color: 0x2c3240, roughness: 0.45, metalness: 0.6 });
  for (const x of STAVE_X) {
    const stav = new THREE.Mesh(new THREE.BoxGeometry(0.42, KERNE_H + 2, 0.42), stavMat);
    stav.position.x = x;
    rodKæde.add(stav);
    staveMesh.push(stav);
  }
  // En ramme om kernen
  const ramme = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(KERNE_B + 2, KERNE_H + 2, 1.2)),
    new THREE.LineBasicMaterial({ color: 0x5fe3ff, transparent: true, opacity: 0.35 }),
  );
  rodKæde.add(ramme);

  const nGeo = new THREE.BufferGeometry();
  nGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_NEUTRONER * 3), 3));
  nGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAX_NEUTRONER * 3), 3));
  neutronPunkter = new THREE.Points(nGeo, new THREE.PointsMaterial({
    size: 0.45, map: lavPrikTekstur(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  neutronPunkter.frustumCulled = false;
  rodKæde.add(neutronPunkter);

  // Halerne: en trekant pr. neutron og brudstykke (bred ved hovedet, spids bagud). Farven går mod sort, og med
  // additiv blanding er sort usynligt, så halen falmer ud.
  const hGeo = new THREE.BufferGeometry();
  const hPladser = (MAX_NEUTRONER + MAX_STUMPER) * 3;
  hGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hPladser * 3), 3));
  hGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(hPladser * 3), 3));
  halerMesh = new THREE.Mesh(hGeo, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  halerMesh.frustumCulled = false;
  halerMesh.renderOrder = 2;
  // Det blå lys (Tjerenkov-lyset) samler sig om de kerner, der lige er spaltet, og falmer langsomt
  const bGeo = new THREE.BufferGeometry();
  const bPos = new Float32Array(brændsel.length * 3);
  brændsel.forEach((b, i) => { bPos[i * 3] = b.x; bPos[i * 3 + 1] = b.y; bPos[i * 3 + 2] = -0.3; });
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(brændsel.length * 3), 3));
  blåPunkter = new THREE.Points(bGeo, new THREE.PointsMaterial({
    size: AFSTAND * 2.4, map: lavPrikTekstur(true), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  blåPunkter.frustumCulled = false;
  rodKæde.add(halerMesh, blåPunkter);

  lavPanel();
}

// ---------- Skærmen ----------
export function startReaktor() {
  aktiv = true;
  rodEffekt.visible = true;
  // Opgaverne kan være startet forfra i værkstedet
  if (!fremgang.erLøst('r-tre')) sete = new Set();
  lavOpgaveliste();
  verden.opdateringer.add(opdater);
  verden.styring.autoRotate = false;
  pasNøgle = '';
  sætTilstand(tilstand, true);
  hulStørrelse.observe($('reaktorVindue'));
  hulStørrelse.observe($('reaktorMission'));
}

// Guiden første gang man ser en del (kaldes lidt efter, at delen er vist)
function startDelGuide() {
  if (!aktiv) return;
  if (tilstand === 'kerne') startGuide('reaktor-kerne', guideKerne());
  else startGuide('reaktor-kæde', guideKæde());
}

export function stopReaktor() {
  aktiv = false;
  hulStørrelse.disconnect();
  brugKrogskygge(null);
  clearTimeout(guideTimer);
  rodKerne.visible = false;
  rodKæde.visible = false;
  rodEffekt.visible = false;
  verden.opdateringer.delete(opdater);
  begrænsDrejning(null);
  verden.styring.autoRotate = true;
  slutVisning();
  pause.sæt('spil');
}

function sætTilstand(ny, første = false) {
  if (ny !== 'kerne' && ny !== 'kæde') ny = 'kerne';
  if (ny !== tilstand) {
    stopGuide();
    slutVisning();
    pause.sæt('spil');
  }
  tilstand = ny;
  // Skygge i krogene (G4) kun på urankernen i del 1: I kædereaktionen står brændslet så langt fra hinanden på en flad
  // plade, at den ikke kunne ses (målt 22. november 2026), men koster det samme
  effekter?.lampe.sluk();
  brugKrogskygge(ny === 'kerne' ? KERNE_SKYGGE : null);
  rodKerne.visible = ny === 'kerne';
  rodKæde.visible = ny === 'kæde';
  for (const el of document.querySelectorAll('[data-reaktor-del]')) el.classList.toggle('skjult', el.dataset.reaktorDel !== ny);
  for (const b of document.querySelectorAll('.del-knap[data-del]')) b.classList.toggle('valgt', b.dataset.del === ny);
  const k = verden.kamera;
  stopKamera(); // (svinget efter en spaltning må ikke fortsætte i kædereaktionen, så brændslet står på skrå)
  verden.styring.target.set(0, 0, 0);
  if (ny === 'kerne') {
    begrænsDrejning(null);
    verden.styring.autoRotate = true;
    if (første) k.position.setLength(Math.max(k.position.length(), 60));
  } else {
    begrænsDrejning({ vandret: 0.6, lodret: 0.45 });
    verden.styring.autoRotate = false;
    k.position.set(0, -2, Math.max(k.position.length(), 40));
  }
  pasNøgle = '';
  pasReaktor();
  opdaterMission();
  // Kun én ventende guide ad gangen, så den ikke starter to gange, hvis man skifter hurtigt
  clearTimeout(guideTimer);
  guideTimer = setTimeout(startDelGuide, første ? 1200 : 600);
}

// Reaktoren så stor som muligt (6. december 2026, som Batteriet i PR #620): Kameraet ser på hullet #reaktorHul (et tomt
// felt i scenen, sætVindue). Står kernen (del 1) eller brændslet (del 2) i hele scenen uden at nå op under "Næste skridt"
// (som på pc), fylder hullet hele scenen. Ellers står hullet under kortet eller til højre for det (klassen 'ved'), det
// der giver det største billede. Kortets plads står i CSS-variablerne --kort-b og --kort-h på hullet (målt i kortets
// højeste tilstand, med grafen), og hullet holder --side px fra siderne og --margen fra toppen og bunden. Er kortet
// foldet sammen, regnes med dets egen højde. Kameraet passes kun ind igen, når noget af det har ændret sig (pasNøgle),
// så man ikke mister sin egen zoom, når kortets tekst skifter.
const PAS_KERNE = [13, 8.2]; // (kernen og stumperne, der flyver ud til siderne, med skiltene over dem: den halve bredde og højde)
const PAS_KÆDE = [KERNE_B / 2 + 1.5, KERNE_H / 2 + 1.5]; // (rammen om brændslet med lidt luft)
const PAS_LUFT = 1.06; // (passerTilBoks' margen)
let pasNøgle = '';
const hulStørrelse = new ResizeObserver(() => { if (aktiv) pasReaktor(); });
function pasReaktor() {
  const hul = $('reaktorHul');
  const v = $('reaktorVindue').getBoundingClientRect();
  if (v.width < 10 || v.height < 10) return;
  hul.classList.toggle('kerne', tilstand === 'kerne'); // (før målene: kortet er lavere i del 1)
  const m = $('reaktorMission');
  const stil = getComputedStyle(hul);
  const tal = (navn) => parseFloat(stil.getPropertyValue(navn)) || 0;
  const side = tal('--side');
  const margen = tal('--margen');
  const foldet = m.classList.contains('foldet') || !m.offsetParent;
  const kortH = foldet ? (m.offsetParent ? m.getBoundingClientRect().bottom - v.top + 6 : 0) : tal('--kort-h');
  const kortB = tal('--kort-b');
  const [hb, hh] = tilstand === 'kæde' ? PAS_KÆDE : PAS_KERNE;
  const skala = (b, h) => Math.min(b / (2 * hb), h / (2 * hh)) / PAS_LUFT; // px pr. enhed
  // I hele scenen: Når kassens øverste venstre hjørne op under kortet?
  const helB = v.width - 2 * side, helH = v.height - 2 * margen;
  const hel = skala(helB, helH);
  const fri = (v.width - 2 * hb * hel) / 2 >= kortB || margen + (helH - 2 * hh * hel) / 2 >= kortH;
  const under = skala(helB, v.height - kortH - margen);
  const ved = foldet ? 0 : skala(v.width - kortB - side, helH);
  const plads = fri ? 'hel' : ved > under ? 'ved' : 'under';
  const nøgle = [tilstand, Math.round(v.width), Math.round(v.height), plads, Math.round(kortH)].join(':');
  if (nøgle === pasNøgle) return;
  pasNøgle = nøgle;
  hul.classList.toggle('ved', plads === 'ved');
  hul.style.setProperty('--top', `${Math.round(plads === 'under' ? Math.max(margen, kortH) : margen)}px`);
  sætVindue(hul);
  passerTilBoks(hb, hh);
}

// Skiltene på stumperne kan læses på tablet og telefon (6. december 2026): Er kernen lille på skærmen, vokser de, så
// skriften er mindst SKILT_PX høj, men højst SKILT_MAKS gange. På pc står de som før (faktoren er 1)
const SKILT_PX = 13;
const SKILT_MAKS = 2.2;
const SKILT_H = 1.5; // (skiltets højde, lavEtiket)
const SKRIFT_ANDEL = 30 / 64; // (fontens højde i lærredet, lavEtiket)
const skiltA = new THREE.Vector3();
const skiltB = new THREE.Vector3();
function skiltFaktor() {
  const k = verden.kamera;
  const h = verden.renderer?.domElement.clientHeight;
  if (!k || !h) return 1;
  skiltA.copy(verden.styring.target).project(k);
  skiltB.set(0, 1, 0).applyQuaternion(k.quaternion).add(verden.styring.target).project(k);
  const pr = (Math.abs(skiltA.y - skiltB.y) / 2) * h;
  return pr ? Math.min(SKILT_MAKS, Math.max(1, SKILT_PX / (SKILT_H * SKRIFT_ANDEL * pr))) : 1;
}

// ---------- Panel ----------
function lavPanel() {
  // Kun Reaktorens egne del-knapper (Kosmos har også knapper med klassen del-knap)
  for (const b of document.querySelectorAll('.del-knap[data-del]')) {
    b.addEventListener('click', () => {
      lyd.klik();
      sætTilstand(b.dataset.del);
    });
  }
  for (const b of document.querySelectorAll('[data-kerne-valg]')) {
    b.addEventListener('click', () => {
      if (optaget()) return;
      valgtKerne = b.dataset.kerneValg;
      lyd.klik();
      nulstilKerne();
      opdaterValg();
    });
  }
  for (const b of document.querySelectorAll('[data-fart-valg]')) {
    b.addEventListener('click', () => {
      langsom = b.dataset.fartValg === 'langsom';
      lyd.klik();
      opdaterValg();
    });
  }
  $('reaktorSkyd').addEventListener('click', skydNeutron);
  $('reaktorIgen').addEventListener('click', () => { lyd.klik(); nulstilKerne(); });
  $('reaktorStart').addEventListener('click', startKæde);
  $('reaktorStave').addEventListener('input', (h) => {
    if (nødstop) return;
    stavDybde = Number(h.target.value) / 100;
    opdaterKædePanel();
  });
  vandKontakt = lavKontakt($('reaktorVand'), 'Vand (moderator)');
  vandKontakt.sæt(vand);
  $('reaktorVand').addEventListener('click', () => {
    vand = !vand;
    lyd.klik();
    rodKæde.getObjectByName('vand').visible = vand;
    vandKontakt.sæt(vand);
    if (!vand) visBesked({ titel: 'Uden vand', tekst: 'Nu bliver neutronerne ikke bremset. Hurtige neutroner spalter sjældent uran-235, så kædereaktionen dør ud.', varighed: 7000 });
  });
  $('reaktorHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpReaktor').classList.remove('skjult'); });
  lavNæsteSkridt($('reaktorMission'), { visMig });
  // Tidsknappen nederst til højre i 3D-billedet (som i Kosmos). Mellemrum skifter pausen.
  const række = document.createElement('div');
  række.className = 'bjælke-række';
  bundIVindue($('reaktorVindue')).append(række);
  pause = lavTidsknap({ holder: række, aktiv: () => aktiv });
  række.querySelector('.tidsknap').id = 'reaktorTid';
  $('reaktorGuideIgen').addEventListener('click', () => {
    $('hjælpReaktor').classList.add('skjult');
    startGuide(tilstand === 'kerne' ? 'reaktor-kerne' : 'reaktor-kæde', tilstand === 'kerne' ? guideKerne() : guideKæde(), { igen: true });
  });
  opdaterValg();
  lavOpgaveliste();
  opdaterKædePanel();
}

function opdaterValg() {
  for (const b of document.querySelectorAll('[data-kerne-valg]')) b.classList.toggle('valgt', b.dataset.kerneValg === valgtKerne);
  for (const b of document.querySelectorAll('[data-fart-valg]')) b.classList.toggle('valgt', (b.dataset.fartValg === 'langsom') === langsom);
}

function lavOpgaveliste() {
  const liste = $('reaktorOpgaver');
  liste.innerHTML = '';
  $('reaktorOpgaveTal').textContent = `${OPGAVER_REAKTOR.filter((o) => fremgang.erLøst(o.id)).length} af ${OPGAVER_REAKTOR.length} ★`;
  for (const o of OPGAVER_REAKTOR) {
    const li = document.createElement('li');
    const løst = fremgang.erLøst(o.id);
    li.className = løst ? 'løst' : '';
    li.innerHTML = `<span class="flueben">${løst ? '★' : '☆'}</span><span class="opgave-titel"></span>`;
    li.querySelector('.opgave-titel').textContent = o.titel;
    li.title = løst ? o.fakta : o.tip;
    li.addEventListener('click', () => visBesked({ titel: o.titel, tekst: løst ? o.fakta : `Tip: ${o.tip}`, varighed: 8000 }));
    liste.append(li);
  }
  forfraKnap(liste, { ider: OPGAVER_REAKTOR.map((o) => o.id), del: 'Reaktoren', efter: () => { lavOpgaveliste(); opdaterMission(); } });
}

function løs(id) {
  if (visDel1 || visKæde) return; // "Vis mig" klarer ikke opgaverne for en
  const o = OPGAVER_REAKTOR.find((x) => x.id === id);
  if (!o || !fremgang.løs(id)) return;
  setTimeout(() => {
    if (!aktiv) return;
    lyd.klaret();
    visBesked({ titel: `Opgave klaret: ${o.titel} ★`, tekst: o.fakta, type: 'klaret', varighed: 8000 });
  }, 400);
  lavOpgaveliste();
  opdaterMission();
}

// ---------- Næste skridt og "Vis mig" ----------
function næsteSkridt() {
  const mangler = (id) => !fremgang.erLøst(id);
  if (tilstand === 'kerne') {
    if (mangler('r-spalt')) return { tekst: 'Skyd en langsom neutron mod uran-235', vis: 'spalt' };
    if (mangler('r-hurtig')) return { tekst: 'Skyd en hurtig neutron mod uran-235', vis: 'hurtig' };
    if (mangler('r-u238')) return { tekst: 'Skyd en neutron mod uran-238', vis: 'u238' };
    if (mangler('r-tre')) return { tekst: `Find alle tre måder at spalte på (${sete.size} af 3)`, vis: 'spalt' };
    return { tekst: 'Godt klaret! Prøv nu en kædereaktion', vis: 'kæde', knap: 'Gå til Kædereaktion ›' };
  }
  if (nødstop) return { tekst: 'Nødstop! Start reaktoren igen, og hold effekten i det grønne felt', vis: 'kæde', knap: '▶ Vis en kædereaktion' };
  if (!startet) return { tekst: 'Start reaktoren', vis: 'kæde', knap: '▶ Vis en kædereaktion' };
  if (mangler('r-stabil')) return { tekst: `Hold effekten i det grønne felt (${Math.floor(stabilTid)} af 30 s)`, vis: 'kæde', måler: true };
  if (mangler('r-nødstop')) return { tekst: 'Træk stavene helt op, og se hvad der sker', vis: 'kæde', måler: true };
  return { tekst: 'Alle opgaver er klaret ★ Prøv uden vand', vis: 'kæde', måler: true };
}

// Et levende tip om effekten
function effektTip() {
  if (!startet || nødstop) return '';
  if (effekt < FELT[0]) return 'For lav: træk stavene lidt op';
  if (effekt > FELT[1]) return effekt > NØDSTOP_GRÆNSE * 0.8 ? 'Alt for høj: sænk stavene nu!' : 'For høj: sænk stavene lidt';
  return 'Stabil. Hold den der!';
}

function opdaterMission() {
  const skridt = næsteSkridt();
  let tekst = skridt.tekst;
  if (visKæde) {
    const g = visKæde.generationer;
    tekst = 'Neutroner i hver generation: ' + g.slice(0, 6).join(' → ');
  } else if (visDel1) tekst = 'Se godt efter (slowmotion) …';
  sætTekst('reaktorMissionTekst', tekst);
  sætTekst('reaktorVisMig', skridt.knap ?? '▶ Vis mig');
  $('reaktorVisMig').hidden = tilstand === 'kæde' && startet && !nødstop;
  $('reaktorVisMig').disabled = Boolean(visDel1 || visKæde);
  const hud = tilstand === 'kæde' && startet;
  $('reaktorHud').classList.toggle('skjult', !hud);
  if (!hud) return;
  const del = Math.min(1, effekt / MÅLER_MAX);
  const måler = $('reaktorHudMåler');
  måler.style.setProperty('--niveau', `${del * 100}%`);
  måler.style.setProperty('--felt-fra', `${(FELT[0] / MÅLER_MAX) * 100}%`);
  måler.style.setProperty('--felt-bredde', `${((FELT[1] - FELT[0]) / MÅLER_MAX) * 100}%`);
  sætTekst('reaktorHudTip', effektTip());
  $('reaktorHudTip').className = `hud-tip ${effekt < FELT[0] ? 'lav' : effekt > FELT[1] ? 'høj' : 'god'}`;
  tegnHistorie();
}

// En lille graf over effekten med det grønne felt
function tegnHistorie() {
  const c = $('reaktorHudGraf');
  const g = c.getContext('2d');
  const B = c.width, H = c.height;
  g.clearRect(0, 0, B, H);
  const y = (v) => H - 2 - (Math.min(v, MÅLER_MAX) / MÅLER_MAX) * (H - 4);
  g.fillStyle = 'rgba(140, 233, 154, 0.18)';
  g.fillRect(0, y(FELT[1]), B, y(FELT[0]) - y(FELT[1]));
  if (effektHistorie.length < 2) return;
  g.strokeStyle = '#ffd43b';
  g.lineWidth = 2;
  g.beginPath();
  effektHistorie.forEach((v, i) => {
    const x = (i / 79) * B;
    if (i === 0) g.moveTo(x, y(v));
    else g.lineTo(x, y(v));
  });
  g.stroke();
}

function visMig() {
  const skridt = næsteSkridt();
  if (visDel1 || visKæde) return;
  pause.fortsæt();
  if (tilstand === 'kerne') {
    if (skridt.vis === 'kæde') {
      sætTilstand('kæde');
      return;
    }
    if (optaget()) return;
    valgtKerne = skridt.vis === 'u238' ? 'u238' : 'u235';
    langsom = skridt.vis !== 'hurtig';
    opdaterValg();
    nulstilKerne();
    tidsFaktor = 0.4;
    visDel1 = { t: 0 };
    visBesked({
      titel: 'Sådan gør du',
      tekst: `Vælg kernen (${valgtKerne === 'u235' ? 'uran-235' : 'uran-238'}) og neutronens fart (${langsom ? 'langsom' : 'hurtig'}) til venstre, og tryk "Skyd neutron". Her går det i slowmotion.`,
      log: false,
    });
    skydNeutron();
  } else {
    startVisKæde();
  }
  opdaterMission();
}

// "Vis mig" i del 2: én neutron i midten og en kædereaktion i slowmotion. Vi tæller neutronerne i hver generation.
function startVisKæde() {
  neutroner = [];
  for (const b of brændsel) b.brugt = 0;
  nødstop = false;
  forHøjTid = 0;
  kildeTid = 0; // "Vis mig" starter med én neutron
  $('reaktorStave').disabled = false;
  // Stavene trækkes et godt stykke op, så man kan se kædereaktionen vokse
  stavDybde = 0.25;
  stavVist = 0.25;
  $('reaktorStave').value = 25;
  if (!vand) $('reaktorVand').click();
  startet = true;
  $('reaktorStart').textContent = 'Genstart reaktoren';
  const midt = brændsel[Math.floor(RÆKKER / 2) * KOLONNER + Math.floor(KOLONNER / 2)];
  neutroner.push({ x: midt.x - 1.2, y: midt.y, vx: LANGSOM, vy: 0, sidst: -1, gen: 1, sikker: true });
  visKæde = { t: 0, generationer: [1] };
  tidsFaktor = 0.2;
  visBesked({
    titel: 'En kædereaktion i slowmotion',
    tekst: 'Én langsom neutron rammer en urankerne. Se i kortet øverst, hvor mange neutroner der kommer i hver generation.',
    log: false,
  });
}

// døde: kædereaktionen døde ud under visningen
function slutVisning(døde = false) {
  tidsFaktor = 1;
  if (visKæde) {
    visKæde = null;
    // Bagefter er alle neutroner almindelige igen (ellers kunne de sikre flyve rundt for evigt)
    for (const n of neutroner) { n.gen = 0; n.sikker = false; }
    // Stavene sænkes til omkring det stabile punkt, så reaktoren ikke løber løbsk bagefter
    if (!nødstop) {
      stavDybde = 0.5;
      $('reaktorStave').value = 50;
    }
    if (aktiv) {
      visBesked(døde ? {
        titel: 'Den døde ud denne gang',
        tekst: 'Neutronerne blev suget op eller slap ud, før de ramte en frisk urankerne. Det er tilfældigt. Prøv igen!',
      } : {
        titel: 'Sådan vokser en kædereaktion',
        tekst: 'Hver spaltning sender 2-3 nye neutroner ud, som kan spalte nye kerner. Derfor vokser det hurtigt. Nu er kontrolstavene sænket, så de suger nogle neutroner op, og hver spaltning i gennemsnit kun fører til én ny spaltning. Prøv selv med stavene!',
      });
    }
  }
  visDel1 = null;
  if (aktiv) opdaterMission();
}

// Guiden til del 1
function guideKerne() {
  return [
    {
      mål: () => midtPåSkærmen(5.5),
      titel: 'En uran-235-kerne',
      tekst: 'Den har 92 protoner og 143 neutroner og er så stor, at den næsten ikke kan holde sammen. Hvad sker der, hvis den får en neutron mere?',
      knap: 'Næste',
    },
    {
      mål: '#reaktorSkyd',
      titel: 'Skyd en neutron',
      tekst: 'Tryk "Skyd neutron". Den er langsom, fordi den er bremset af vand, og så er den let at fange.',
      start: () => {
        if (valgtKerne !== 'u235' || !langsom) {
          valgtKerne = 'u235';
          langsom = true;
          opdaterValg();
          nulstilKerne();
        }
        sikkerSpaltning = true;
      },
      vent: () => forløb !== null,
    },
    {
      titel: 'Se godt efter',
      tekst: 'Kernen vrider sig som en vanddråbe og flækker i to mindre kerner. Samtidig flyver 2-3 nye neutroner ud, og der bliver frigjort en masse energi.',
      vent: () => forløb?.fase === 'flyver ud' || forløb?.fase === 'færdig',
    },
    {
      mål: '.del-knap[data-del="kæde"]',
      titel: 'Kædereaktion',
      tekst: 'De nye neutroner kan spalte nye kerner, som giver endnu flere neutroner. Det er en kædereaktion. Prøv den her, når du er klar.',
      knap: 'Færdig',
    },
  ];
}

// Guiden til del 2
function guideKæde() {
  return [
    {
      mål: '#reaktorStart',
      titel: 'Start reaktoren',
      tekst: 'De gulgrønne kugler er uran-235, og de grå stænger er kontrolstave. Tryk "Start reaktoren".',
      vent: () => startet,
    },
    {
      mål: '#reaktorMission',
      titel: 'Effekten',
      tekst: 'Her ser du, hvor mange kerner der spalter hvert sekund. Hold effekten i det grønne felt, så er reaktoren stabil.',
      knap: 'Næste',
    },
    {
      mål: '[data-reaktor-del="kæde"] .skyder-boks',
      titel: 'Kontrolstavene',
      tekst: 'Stavene suger neutroner op. Er effekten for lav, så træk stavene op (mod venstre). Er den for høj, så sænk dem (mod højre).',
      knap: 'Færdig',
    },
  ];
}

// Midten af 3D-billedet med en radius (til guidens ring om urankernen)
function midtPåSkærmen(radius) {
  const v = new THREE.Vector3().project(verden.kamera);
  const afstand = verden.kamera.position.length();
  const pxPrEnhed = innerHeight / (2 * afstand * Math.tan(THREE.MathUtils.degToRad(20)));
  return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, r: Math.max(30, radius * pxPrEnhed) };
}

// Hvad der lige skete: overskriften står fremme, og forklaringen folder sig ud (lag 2).
// stille = fold ikke boksen ud (fx når kernen bare står klar, og guiden allerede siger det samme).
function visForklaring(titel, html, { kort = '', stille = false } = {}) {
  $('reaktorForklaringTitel').textContent = titel;
  $('reaktorForklaringKort').textContent = kort;
  $('reaktorForklaringTekst').innerHTML = html;
  if (!stille) visLag('reaktor-seneste');
}

// ---------- Del 1: spalt én kerne ----------
function nulstilKerne() {
  for (const s of stumper) {
    s.atom.gruppe.visible = false;
    rodKerne.remove(s.etiket);
    s.etiket.material.map.dispose();
    s.etiket.material.dispose();
  }
  stumper = [];
  if (neutron) {
    rodKerne.remove(neutron.mesh);
    neutron = null;
  }
  forløb = null;
  const n = valgtKerne === 'u235' ? 143 : 146;
  mål.sætStraks(92, n, 0);
  mål.sætStatus('næsten');
  mål.gruppe.visible = true;
  mål.gruppe.scale.set(1, 1, 1);
  mål.gruppe.position.set(0, 0, 0);
  $('reaktorSkyd').disabled = false;
  visForklaring(navnPå(92, n), valgtKerne === 'u235'
    ? 'Den er så stor, at den næsten ikke kan holde sammen. Skyd en neutron mod den!'
    : 'Det er langt det mest almindelige uran i naturen (over 99 %). Hvad sker der, når den rammes?',
  { kort: `92 protoner og ${n} neutroner`, stille: true });
}

function skydNeutron() {
  pause.fortsæt();
  if (optaget()) return;
  if (forløb) nulstilKerne(); // et nyt forsøg starter med en frisk kerne
  lyd.neutron();
  neutronMesh ??= new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0x98a8c8, emissive: 0x3060c0, emissiveIntensity: 0.6 }));
  const mesh = neutronMesh;
  const start = new THREE.Vector3(-18, 2, 0);
  mesh.position.copy(start);
  rodKerne.add(mesh);
  const fart = langsom ? 9 : 26;
  // Farten huskes, når neutronen skydes af (den kan ikke ændres undervejs)
  neutron = { mesh, fart: start.clone().negate().normalize().multiplyScalar(fart), langsom };
  forløb = { fase: 'flyver', tid: 0 };
  $('reaktorSkyd').disabled = true;
}

function rammer() {
  rodKerne.remove(neutron.mesh);
  const v = neutron.fart.clone();
  const langsomt = neutron.langsom;
  neutron = null;
  const u235 = valgtKerne === 'u235';
  const r = Math.random();
  // Hurtig neutron: preller af (mod uran-238 altid, mod uran-235 de fleste gange)
  if (!langsomt && (!u235 || r < 0.8)) {
    effekter.skyd(new THREE.Vector3(-1, 0.5, 0).multiplyScalar(4), new THREE.Vector3(-1, 1.2, 0.4), 'neutron', 16, 1.4);
    effekter.glimt(new THREE.Vector3(-3, 0.5, 0), 2, new THREE.Color(1, 1.4, 2.2), 0.4);
    lyd.fjern();
    forsøgFærdigt();
    if (u235) {
      visForklaring('Neutronen prellede af', 'Hurtige neutroner farer forbi, før kernen når at "gribe" dem. Langsomme neutroner har meget lettere ved at blive fanget. Derfor bremser man neutronerne med vand i en reaktor.');
      løs('r-hurtig');
    } else {
      visForklaring('Neutronen prellede af', 'Uran-238 kan kun spaltes af meget hurtige neutroner, og selv da sjældent. Prøv med en langsom neutron, og se hvad der så sker.');
    }
    return;
  }
  if (!u235) {
    // Uran-238 fanger neutronen og bliver til uran-239
    mål.sætStraks(92, 147, 0);
    mål.sætStatus('ustabil');
    effekter.glimt(new THREE.Vector3(), 6, new THREE.Color(3, 2.8, 1.6), 0.7, LAMPE_FREM);
    effekter.skyd(new THREE.Vector3(), new THREE.Vector3(0.3, 1, 0.2), 'gamma', 40);
    lyd.opdaget();
    forsøgFærdigt();
    visForklaring('Uran-238 + neutron → uran-239', 'Uran-238 spalter ikke med langsomme neutroner. Den fanger neutronen og sender lidt gammastråling ud. Uran-239 laver to betahenfald og bliver til <b>plutonium-239</b>, som kan spaltes ligesom uran-235. Sådan laves plutonium i reaktorer.');
    løs('r-u238');
    return;
  }
  if (langsomt && r > 0.86 && !sikkerSpaltning) {
    // Nogle gange bliver neutronen bare fanget
    mål.sætStraks(92, 144, 0);
    effekter.glimt(new THREE.Vector3(), 6, new THREE.Color(3, 2.8, 1.6), 0.7, LAMPE_FREM);
    effekter.skyd(new THREE.Vector3(), new THREE.Vector3(-0.2, 1, 0.3), 'gamma', 40);
    lyd.opdaget();
    forsøgFærdigt();
    visForklaring('Fanget uden at spalte', 'Ca. 1 ud af 7 gange bliver neutronen bare fanget, og kernen bliver til uran-236 og sender gammastråling ud i stedet for at spalte. Prøv igen!');
    return;
  }
  // Spaltning! Først vrider kernen sig som en dråbe
  const par = PAR[Math.floor(Math.random() * PAR.length)];
  mål.sætMål(92, 144, 0);
  mål.sætStatus('straks');
  forløb = { fase: 'vrider', tid: 0, par, retning: v.normalize() };
  sikkerSpaltning = false;
  lyd.opbygning();
  visForklaring('Uran-235 + neutron → uran-236', 'Neutronen er fanget, og kernen er nu uran-236. Den har fået så meget ekstra energi, at den begynder at vride sig som en vanddråbe …');
}

function spalt() {
  const { par } = forløb;
  mål.gruppe.visible = false;
  const lavStump = ([z, n], side) => {
    const a = stumpAtomer[side < 0 ? 0 : 1];
    a.sætStraks(z, n, 0);
    a.sætStatus('ustabil');
    a.gruppe.position.set(side * 1.8, 0, 0);
    a.gruppe.visible = true;
    const etiket = lavEtiket(navnPå(z, n), '#ffe8a3');
    rodKerne.add(etiket);
    stumper.push({ atom: a, fart: new THREE.Vector3(side * 6, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5), etiket });
  };
  lavStump(par.a, -1);
  lavStump(par.b, 1);
  for (let i = 0; i < par.neutroner; i++) {
    const retning = new THREE.Vector3().randomDirection();
    retning.x *= 0.4;
    effekter.skyd(new THREE.Vector3(), retning, 'neutron', 14, 1.6);
  }
  effekter.skyd(new THREE.Vector3(), new THREE.Vector3(0.2, 1, -0.3), 'gamma', 40);
  effekter.glimt(new THREE.Vector3(), 16, new THREE.Color(3.5, 3, 2), 0.9, LAMPE_FREM);
  effekter.bølge(new THREE.Vector3(), 30, new THREE.Color(2.6, 2.2, 1.5), 1.2);
  // Teksten står under kernen og stiger op mod midten. Over kernen gik den hen over skiltene på stumperne (y = 5,5) i ca. 1 s
  effekter.tekst(new THREE.Vector3(0, -6.5, 0), '+ ca. 200 MeV', '#ffd43b', 2.2, 2.5);
  kameraSving(0.35, 1.4);
  lyd.spaltning();
  const [za, na] = par.a;
  const [zb, nb] = par.b;
  visForklaring(`Uran-235 + n → ${navnPå(za, na)} + ${navnPå(zb, nb)} + ${par.neutroner} n`, `
    <span class="tæl">Protoner: ${za} + ${zb} = <b>92</b> ✓ · Nukleoner: ${za + na} + ${zb + nb} + ${par.neutroner} = <b>236</b> ✓</span>
    Kernen flækkede i to mellemstore kerner og ${par.neutroner} nye neutroner. Stumperne vejer tilsammen ca. 0,1 % mindre end uran-236. Den masse er blevet til ca. 180 MeV energi med det samme (E = mc²). Når de radioaktive stumper henfalder bagefter, kommer der ca. 20 MeV mere, så i alt bliver det ca. <b>200 MeV</b>.
    Stumperne har for mange neutroner, så de er radioaktive. Det er derfor, brugt brændsel er farligt.`);
  if (!visDel1) sete.add(PAR.indexOf(par));
  løs('r-spalt');
  if (sete.size === PAR.length) løs('r-tre');
  forsøgFærdigt('flyver ud');
}

function opdaterKerne(dt) {
  mål.opdater(dt);
  if (neutron) {
    neutron.mesh.position.addScaledVector(neutron.fart, dt);
    if (neutron.mesh.position.length() < 4.2) rammer();
  }
  if (forløb) {
    forløb.tid += dt;
    if (forløb.fase === 'vrider') {
      // Dråben strækker sig og vipper frem og tilbage, mere og mere
      const t = Math.min(1, forløb.tid / 1.3);
      const vrik = Math.sin(forløb.tid * 18) * 0.08 * t;
      mål.gruppe.scale.set(1 + 0.75 * t * t + vrik, 1 - 0.28 * t * t - vrik, 1 - 0.28 * t * t - vrik);
      if (forløb.tid >= 1.3) spalt();
    } else if (forløb.fase === 'flyver ud' && forløb.tid > 6) {
      forløb.fase = 'færdig';
    }
    if (visDel1 && (forløb.fase === 'færdig' || (forløb.fase === 'flyver ud' && forløb.tid > 2.5))) slutVisning();
  }
  const f = stumper.length ? skiltFaktor() : 1;
  for (const s of stumper) {
    s.atom.opdater(dt);
    s.fart.multiplyScalar(Math.exp(-dt * 0.9));
    s.atom.gruppe.position.addScaledVector(s.fart, dt);
    s.etiket.scale.set(6 * f, SKILT_H * f, 1);
    s.etiket.position.copy(s.atom.gruppe.position);
    s.etiket.position.y += 5.5 + ((f - 1) * SKILT_H) / 2; // (vokser opad, væk fra kernen)
  }
}

// ---------- Del 2: kædereaktion ----------
function startKæde() {
  lyd.klik();
  pause.fortsæt();
  nødstop = false;
  $('reaktorStave').disabled = false;
  if (stavDybde > 0.95) {
    stavDybde = 0.5;
    $('reaktorStave').value = 50;
  }
  startet = true;
  for (let i = 0; i < 8; i++) kildeNeutron();
  kildeTid = KILDE_TID;
  kildeRest = 0;
  løs('r-start');
  $('reaktorStart').textContent = 'Genstart reaktoren';
  visBesked({ titel: 'Reaktoren er startet', tekst: 'En neutronkilde sender de første neutroner ind. Det er en lille kapsel med fx californium-252, der hele tiden sender neutroner ud af sig selv. Hold effekten i det grønne felt med kontrolstavene.', varighed: 8000 });
}

// En langsom neutron fra neutronkilden i midten
function kildeNeutron() {
  const vinkel = Math.random() * Math.PI * 2;
  neutroner.push({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, vx: Math.cos(vinkel) * LANGSOM, vy: Math.sin(vinkel) * LANGSOM, sidst: -1 });
}

function lavNødstop(grund) {
  nødstop = true;
  kildeTid = 0;
  stavDybde = 1;
  $('reaktorStave').value = 100;
  $('reaktorStave').disabled = true;
  $('reaktorStart').textContent = 'Start reaktoren igen';
  lyd.alarm();
  visBesked({
    titel: 'NØDSTOP!', type: 'advarsel', fast: true, forsinkelse: 900,
    tekst: `${grund} Alle kontrolstave falder ned, og kædereaktionen stopper. En rigtig reaktor kan ikke eksplodere som en atombombe, men den skal køles, ellers kan brændslet smelte.`,
  });
  løs('r-nødstop');
}

function nyNeutron(x, y, gen = 0) {
  if (neutroner.length >= MAX_NEUTRONER) return;
  const vinkel = Math.random() * Math.PI * 2;
  neutroner.push({ x, y, vx: Math.cos(vinkel) * HURTIG, vy: Math.sin(vinkel) * HURTIG, sidst: -1, gen });
  // "Vis mig": tæl neutronerne i hver generation
  if (visKæde && gen > 0) visKæde.generationer[gen - 1] = (visKæde.generationer[gen - 1] || 0) + 1;
}

// To brudstykker farer ud til hver sin side og bremses næsten med det samme (deres fart bliver til varme)
function nyeStumper(x, y) {
  const vinkel = Math.random() * Math.PI * 2;
  for (const fortegn of [1, -1]) {
    const s = stumpPulje.find((p) => p.liv <= 0);
    if (!s) return; // puljen er fuld: spring over (kan ikke løbe over)
    s.x = x; s.y = y; s.løb = 0; s.liv = STUMP_LIV;
    s.vx = Math.cos(vinkel) * 11 * fortegn;
    s.vy = Math.sin(vinkel) * 11 * fortegn;
  }
}

// Kædereaktionen: En spaltning lyser på kernerne og stavene ved siden af. Der er én lampe, så den tager en spaltning ad
// gangen og højst en hvert LAMPE_PAUSE sekund. Oftere ville det blinke hurtigt, og det er ubehageligt for øjnene.
const LAMPE_PAUSE = 0.4;
let lampeRo = 0;
const lampeSted = new THREE.Vector3();
function lysVedSpaltning(b) {
  if (lampeRo > 0 || tilstand !== 'kæde' || !aktiv) return; // (kæden kører også videre, mens man ser på del 1)
  lampeRo = LAMPE_PAUSE;
  effekter.lampe.tænd(lampeSted.set(b.x, b.y, 0), 3, undefined, { frem: 1.1 });
}

// Simulerer kædereaktionen et lille skridt (h sekunder)
function kædeFysik(h) {
  stavVist += (stavDybde - stavVist) * Math.min(1, h * (nødstop ? 8 : 4));
  const stavBund = KERNE_H / 2 + 1 - stavVist * (KERNE_H + 2); // stavenes nederste kant
  const brugtTid = BRUGT_TID;
  for (const b of brændsel) if (b.brugt > 0) b.brugt = Math.max(0, b.brugt - h);
  for (const s of stumpPulje) {
    if (s.liv <= 0) continue;
    s.liv -= h;
    const bremse = Math.exp(-h * 10);
    s.vx *= bremse; s.vy *= bremse;
    s.x += s.vx * h; s.y += s.vy * h;
    s.løb += Math.hypot(s.vx, s.vy) * h;
  }

  const tilbage = [];
  for (const n of neutroner) {
    // Vandet bremser neutronerne (moderator)
    const fart = Math.hypot(n.vx, n.vy);
    if (vand && fart > LANGSOM) {
      const ny = Math.max(LANGSOM, fart * Math.exp(-h * 1.3));
      n.vx *= ny / fart;
      n.vy *= ny / fart;
    }
    n.x += n.vx * h;
    n.y += n.vy * h;
    n.løb = (n.løb || 0) + Math.hypot(n.vx, n.vy) * h; // vejen siden sidste retningsskift (halens længste længde)
    // Ud af kernen: nogle bliver kastet tilbage af beholderen, resten forsvinder ("Vis mig"s sikre neutroner kommer altid tilbage)
    if (Math.abs(n.x) > KERNE_B / 2 + 1 || Math.abs(n.y) > KERNE_H / 2 + 1) {
      if (n.sikker || Math.random() < 0.45) {
        if (Math.abs(n.x) > KERNE_B / 2 + 1) n.vx = -n.vx;
        if (Math.abs(n.y) > KERNE_H / 2 + 1) n.vy = -n.vy;
        n.x = THREE.MathUtils.clamp(n.x, -KERNE_B / 2 - 1, KERNE_B / 2 + 1);
        n.y = THREE.MathUtils.clamp(n.y, -KERNE_H / 2 - 1, KERNE_H / 2 + 1);
        n.løb = 0;
      } else continue;
    }
    // Kontrolstavene suger neutroner op (ikke "Vis mig"s sikre neutroner: Mistede den dem alle, døde demoen nu og da ud)
    let opsuget = false;
    if (!n.sikker) for (const sx of STAVE_X) {
      if (Math.abs(n.x - sx) < 0.3 && n.y > stavBund) { opsuget = true; break; }
    }
    if (opsuget) continue;
    // Vandet sluger nu og da en neutron (ikke "Vis mig"s sikre neutroner, ellers døde den første i ca. 1,5 % af gangene)
    if (vand && !n.sikker && Math.random() < h * 0.05) continue;
    // Rammer den en urankerne?
    const k = Math.round((n.x + KERNE_B / 2) / AFSTAND);
    const r = Math.round((n.y + KERNE_H / 2) / AFSTAND);
    let væk = false;
    if (k >= 0 && k < KOLONNER && r >= 0 && r < RÆKKER) {
      const i = r * KOLONNER + k;
      const b = brændsel[i];
      const tæt = (n.x - b.x) ** 2 + (n.y - b.y) ** 2 < 0.4 * 0.4;
      if (tæt && n.sidst !== i) {
        n.sidst = i;
        const langsomNu = Math.hypot(n.vx, n.vy) < LANGSOM * 1.6;
        if (b.brugt === 0 && (n.sikker || Math.random() < (langsomNu ? SPALT_LANGSOM : 0.07))) {
          b.brugt = brugtTid;
          b.blå = Math.min(1, b.blå + 0.8);
          nyeStumper(b.x, b.y);
          lysVedSpaltning(b);
          væk = true;
          spaltningerDetteBillede++;
          spaltningerIalt++;
          const gen = n.gen ? n.gen + 1 : 0;
          const før = neutroner.length;
          nyNeutron(b.x, b.y, gen);
          nyNeutron(b.x, b.y, gen);
          if (Math.random() < 0.43 || n.sikker) nyNeutron(b.x, b.y, gen);
          // "Vis mig": de første tre generationer spalter altid, når de rammer frisk brændsel. Med kun to døde
          // demoen nu og da ud, og bagefter gik reaktoren i stå i ca. 15 % af gangene (målt med 150 forsøg, nu ca. 1 %).
          if (visKæde && gen <= 3) for (let j = før; j < neutroner.length; j++) neutroner[j].sikker = true;
        } else if (Math.random() < 0.3) {
          const vinkel = Math.random() * Math.PI * 2;
          const f = Math.hypot(n.vx, n.vy);
          n.vx = Math.cos(vinkel) * f;
          n.vy = Math.sin(vinkel) * f;
          n.løb = 0;
        }
      } else if (!tæt && n.sidst === i) n.sidst = -1;
    }
    if (!væk) tilbage.push(n);
  }
  neutroner = tilbage;
}

function opdaterKæde(dt) {
  spaltningerDetteBillede = 0;
  lampeRo -= dt;
  if (startet && !nødstop && kildeTid > 0) {
    kildeTid -= dt;
    kildeRest += dt * KILDE_HYPPIGHED;
    for (; kildeRest >= 1 && neutroner.length < MAX_NEUTRONER; kildeRest--) kildeNeutron();
  }
  const skridt = Math.min(10, Math.ceil(dt / 0.01));
  for (let i = 0; i < skridt; i++) kædeFysik(dt / skridt);
  // Effekten = spaltninger pr. sekund, udglattet
  effekt += (spaltningerDetteBillede / Math.max(dt, 0.001) - effekt) * Math.min(1, dt * 1.5);
  if (spaltningerDetteBillede && aktiv) {
    tikTæller += spaltningerDetteBillede;
    if (tikTæller >= 1) { lyd.tik(); tikTæller = 0; }
  }

  if (startet && !nødstop) {
    if (effekt > NØDSTOP_GRÆNSE || neutroner.length >= MAX_NEUTRONER) forHøjTid += dt;
    else forHøjTid = 0;
    if (forHøjTid > 2) lavNødstop('Effekten blev for høj.');
    const iFeltet = effekt >= FELT[0] && effekt <= FELT[1];
    stabilTid = iFeltet ? stabilTid + dt : Math.max(0, stabilTid - dt * 2);
    if (stabilTid >= 30) løs('r-stabil');
    if (neutroner.length === 0 && visKæde) {
      startet = false;
      slutVisning(true);
    } else if (neutroner.length === 0 && kildeTid <= 0) {
      startet = false;
      visBesked({ titel: 'Kædereaktionen gik i stå', tekst: 'Der var ikke nok neutroner til at holde den i gang. Træk stavene lidt op, og start igen.', varighed: 6000 });
    }
  }
  if (nødstop && neutroner.length === 0) startet = false;
  tegnKæde(dt);
}

function tegnKæde(dt = 0) {
  // Brændsel: frisk uran er gulgrønt, brugt er gråt
  const frisk = new THREE.Color(0x7fae22);
  const brugt = new THREE.Color(0x3a4050);
  const c = new THREE.Color();
  brændsel.forEach((b, i) => {
    c.copy(brugt).lerp(frisk, 1 - b.brugt / BRUGT_TID);
    if (b.brugt > BRUGT_TID - 0.35) c.setRGB(3, 2.6, 1.4); // lige spaltet: et glimt
    brændselMesh.setColorAt(i, c);
  });
  brændselMesh.instanceColor.needsUpdate = true;

  const pos = neutronPunkter.geometry.attributes.position.array;
  const farve = neutronPunkter.geometry.attributes.color.array;
  neutroner.forEach((n, i) => {
    pos[i * 3] = n.x; pos[i * 3 + 1] = n.y; pos[i * 3 + 2] = 0.4;
    const hurtig = Math.min(1, (Math.hypot(n.vx, n.vy) - LANGSOM) / (HURTIG - LANGSOM));
    farve[i * 3] = 0.6 + 1.6 * hurtig; farve[i * 3 + 1] = 1.4 + 1.2 * hurtig; farve[i * 3 + 2] = 2.6;
  });
  neutronPunkter.geometry.setDrawRange(0, neutroner.length);
  neutronPunkter.geometry.attributes.position.needsUpdate = true;
  neutronPunkter.geometry.attributes.color.needsUpdate = true;
  tegnHaler(farve);

  const stavBund = KERNE_H / 2 + 1 - stavVist * (KERNE_H + 2);
  for (const s of staveMesh) s.position.y = stavBund + (KERNE_H + 2) / 2;
  tegnBlåtLys(dt);
}

// En hale: en trekant fra hovedet (bredde b) og bagud langs farten (længde l). Farven går fra (r, g, bl) til sort.
function hale(pos, farve, i, x, y, vx, vy, l, b, r, g, bl) {
  const f = Math.hypot(vx, vy) || 1;
  const ux = vx / f, uy = vy / f;
  const o = i * 9;
  pos[o] = x - uy * b; pos[o + 1] = y + ux * b; pos[o + 2] = 0.38;
  pos[o + 3] = x + uy * b; pos[o + 4] = y - ux * b; pos[o + 5] = 0.38;
  pos[o + 6] = x - ux * l; pos[o + 7] = y - uy * l; pos[o + 8] = 0.38;
  farve[o] = r; farve[o + 1] = g; farve[o + 2] = bl;
  farve[o + 3] = r; farve[o + 4] = g; farve[o + 5] = bl;
  farve[o + 6] = 0; farve[o + 7] = 0; farve[o + 8] = 0;
}

function tegnHaler(nFarve) {
  const pos = halerMesh.geometry.attributes.position.array;
  const farve = halerMesh.geometry.attributes.color.array;
  let i = 0;
  for (let j = 0; j < neutroner.length; j++) {
    const n = neutroner[j];
    const fart = Math.hypot(n.vx, n.vy);
    // Halen er højst så lang som vejen siden sidste retningsskift, så den starter i kernen, neutronen kom fra
    const l = Math.min(n.løb || 0, 0.5 + fart * 0.12);
    if (l < 0.05) continue;
    hale(pos, farve, i++, n.x, n.y, n.vx, n.vy, l, 0.09, nFarve[j * 3] * 0.55, nFarve[j * 3 + 1] * 0.55, nFarve[j * 3 + 2] * 0.55);
  }
  for (const s of stumpPulje) {
    if (s.liv <= 0) continue;
    const k = s.liv / STUMP_LIV; // falmer ud
    hale(pos, farve, i++, s.x, s.y, s.vx, s.vy, Math.min(s.løb, 1), 0.14, 1.7 * k, 1.3 * k, 0.6 * k);
  }
  halerMesh.geometry.setDrawRange(0, i * 3);
  halerMesh.geometry.attributes.position.needsUpdate = true;
  halerMesh.geometry.attributes.color.needsUpdate = true;
}

// Det blå lys: hele tanken lyser op, når effekten stiger, og mest omkring de kerner, der lige er spaltet
function tegnBlåtLys(dt) {
  const mål = Math.min(1, effekt / FELT[1]);
  blåNiveau += (mål - blåNiveau) * Math.min(1, dt * 1.2);
  vandMesh.material.color.copy(VAND_MØRK).lerp(VAND_LYS, blåNiveau);
  vandMesh.material.opacity = 0.45 + 0.15 * blåNiveau;
  tjerenkov.material.opacity = blåNiveau > 0.01 ? 0.1 + blåNiveau * 0.35 : 0;
  const farve = blåPunkter.geometry.attributes.color.array;
  const falm = Math.exp(-dt / 2);
  const top = ROLIG ? 0.6 : 1;
  brændsel.forEach((b, i) => {
    b.blå *= falm;
    const g = b.blå * top;
    farve[i * 3] = 0.06 * g; farve[i * 3 + 1] = 0.4 * g; farve[i * 3 + 2] = 2.2 * g;
  });
  blåPunkter.geometry.attributes.color.needsUpdate = true;
}

// Skriv kun i siden, når noget har ændret sig, så browseren ikke skal regne layoutet om hele tiden
function sætTekst(id, tekst) {
  const el = $(id);
  if (el.textContent !== tekst) el.textContent = tekst;
}
function sætStil(id, navn, værdi) {
  const el = $(id);
  if (el.style.getPropertyValue(navn) !== værdi) el.style.setProperty(navn, værdi);
}

// Panelet i kædereaktionen (opdateres fire gange i sekundet fra opdater og med det samme, når stavene flyttes)
function opdaterKædePanel() {
  sætTekst('reaktorStaveTal', `${Math.round(stavDybde * 100)} % nede`);
  const del = Math.min(1, effekt / MÅLER_MAX);
  sætStil('reaktorMåler', '--niveau', `${Math.round(del * 1000) / 10}%`);
  sætStil('reaktorMåler', '--felt-fra', `${(FELT[0] / MÅLER_MAX) * 100}%`);
  sætStil('reaktorMåler', '--felt-bredde', `${((FELT[1] - FELT[0]) / MÅLER_MAX) * 100}%`);
  let tekst = 'Slukket';
  if (startet) tekst = effekt < FELT[0] ? 'For lav' : effekt <= FELT[1] ? 'Stabil' : 'For høj!';
  if (nødstop) tekst = 'Nødstop';
  sætLevende($('reaktorEffektTekst'), '', String(Math.round(effekt)), `spaltninger pr. sekund · ${tekst}`); // (levende tal, stilguiden A10)
  sætTekst('reaktorNeutroner', String(neutroner.length));
  sætStil('reaktorStabil', '--niveau', `${Math.round(Math.min(100, (stabilTid / 30) * 100))}%`);
  sætTekst('reaktorStabilTekst', fremgang.erLøst('r-stabil') ? 'Klaret ★' : `${Math.floor(stabilTid)} af 30 sekunder i det grønne felt`);
}

// ---------- Hvert billede ----------
function opdater(dt) {
  tid += dt;
  if (pause.til) {
    // Tiden står stille, men stavene kan stadig flyttes
    if (tilstand === 'kæde') {
      stavVist += (stavDybde - stavVist) * Math.min(1, dt * 4);
      tegnKæde();
    }
    return;
  }
  const sim = dt * tidsFaktor; // slowmotion under "Vis mig"
  if (tilstand === 'kerne') opdaterKerne(sim);
  // Kædereaktionen kører videre i baggrunden, så den ikke "fryser", når man skifter
  opdaterKæde(sim);
  effekter.opdater(sim);
  if (visKæde) {
    visKæde.t += dt;
    if (visKæde.t > 10 || visKæde.generationer.length >= 6) slutVisning();
  }
  // Missionskortet og den lille graf opdateres fire gange i sekundet
  missionTid += dt;
  if (missionTid > 0.25) {
    missionTid = 0;
    if (startet) {
      effektHistorie.push(effekt);
      if (effektHistorie.length > 80) effektHistorie.shift();
    } else effektHistorie.length = 0;
    opdaterMission();
    if (tilstand === 'kæde') opdaterKædePanel();
  }
}

// Kun til automatiske tests
export function testAdgang() {
  return {
    kæde: (sek, dybde) => {
      if (dybde != null) { stavDybde = dybde; stavVist = dybde; }
      const før = spaltningerIalt;
      for (let t = 0; t < sek; t += 0.01) kædeFysik(0.01);
      return `${neutroner.length}n/${Math.round((spaltningerIalt - før) / sek)}s`;
    },
    start: () => startKæde(),
    lampe: () => effekter.lampe.tilstand(), // { styrke, pos }
    // Kør kædereaktionen som om der gik så mange sekunder (med effektmåler og nødstop)
    kør: (sek, dybde) => {
      if (dybde != null) stavDybde = dybde;
      for (let t = 0; t < sek; t += 0.05) opdaterKæde(0.05);
      return { effekt, nødstop, neutroner: neutroner.length };
    },
    nulstil: () => { neutroner = []; for (const b of brændsel) b.brugt = 0; nødstop = false; startet = false; kildeTid = 0; },
    vand: (til) => { vand = til; },
    visMig: () => visMig(),
    // Spol hele Reaktoren frem (testbrowseren tegner kun få billeder i sekundet)
    spol: (sek) => { for (let t = 0; t < sek; t += 0.05) opdater(0.05); },
    visning: () => ({ del1: Boolean(visDel1), kæde: visKæde ? [...visKæde.generationer] : null, tidsFaktor }),
    mission: () => $('reaktorMissionTekst').textContent,
    tilstand: (t) => sætTilstand(t),
    pause: () => pause.til,
    tidsknap: () => pause.tilstand,
    neutronPos: () => neutroner.slice(0, 5).map((n) => Math.round(n.x * 100) / 100),
    stavVist: () => stavVist,
    // Er kameraet færdigt med at zoome?
    kameraIRo: () => verden.målAfstand == null,
    // Pladsen på skærmen (6. december 2026): kassen om det vigtige (rammen om brændslet i del 2, pladsen til kernen og
    // stumperne i del 1) i px, kassen om de rigtige stumper og skilte (ting, kun efter en spaltning), hullet, skiltenes skrifthøjde i px og hvor meget "Næste skridt" og tidsknappen dækker kassen
    plads: () => {
      const k = verden.kamera;
      const lær = verden.renderer.domElement.getBoundingClientRect();
      const p = new THREE.Vector3();
      const skærm = (v) => { p.copy(v).project(k); return [lær.left + ((p.x + 1) / 2) * lær.width, lær.top + ((1 - p.y) / 2) * lær.height]; };
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      const med = (v) => { const [x, y] = skærm(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
      if (tilstand === 'kæde') {
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-0.6, 0.6]) med(new THREE.Vector3(x * (KERNE_B / 2 + 1), y * (KERNE_H / 2 + 1), z));
      } else {
        // Kassen vender mod kameraet, som passerTilBoks regner med. Stod den fast i rummet, blev dens nærmeste kant større i
        // perspektivet, når kameraet drejede om kernen, og så stak den ud, selv om stumperne ikke gjorde (22. december 2026)
        for (const x of [-1, 1]) for (const y of [-1, 1]) med(new THREE.Vector3(x * PAS_KERNE[0], y * PAS_KERNE[1], 0).applyQuaternion(k.quaternion));
      }
      let ting = null;
      if (tilstand === 'kerne' && stumper.length) {
        const kanter = [];
        const omkring = (pos, b, h) => { for (const x of [-1, 1]) for (const y of [-1, 1]) kanter.push(skærm(new THREE.Vector3(x * b, y * h, 0).applyQuaternion(k.quaternion).add(pos))); };
        for (const s of stumper) {
          omkring(s.atom.gruppe.position, 3.7, 3.7); // (de største stumpers radius er ca. 3,7)
          omkring(s.etiket.position, s.etiket.scale.x / 2, s.etiket.scale.y / 2);
        }
        const xs = kanter.map((q) => q[0]), ys = kanter.map((q) => q[1]);
        ting = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
      }
      const pxPrEnhed = (pos) => { const [, a] = skærm(pos); const [, b] = skærm(pos.clone().add(new THREE.Vector3(0, 1, 0))); return Math.abs(a - b); };
      // Skriftens højde: teksten er 30 px på et lærred, der er 64 px højt (lavEtiket)
      const skrift = tilstand === 'kerne' ? stumper.map((s) => s.etiket.scale.y * SKRIFT_ANDEL * pxPrEnhed(s.etiket.position)) : [];
      const kasse = [x0, y0, x1, y1];
      const dækker = (el) => {
        if (!el || !el.offsetParent) return 0;
        const r = el.getBoundingClientRect();
        const b = Math.max(0, Math.min(r.right, x1) - Math.max(r.left, x0));
        const h = Math.max(0, Math.min(r.bottom, y1) - Math.max(r.top, y0));
        return Math.round(((b * h) / ((x1 - x0) * (y1 - y0))) * 100) / 100;
      };
      const hul = verden.hul;
      const m = $('reaktorMission').getBoundingClientRect();
      return {
        del: tilstand, ting, kasse: kasse.map(Math.round), bredde: Math.round(x1 - x0), højde: Math.round(y1 - y0),
        hul: [hul.left, hul.top, hul.left + hul.width, hul.top + hul.height].map(Math.round),
        skrift: skrift.length ? Math.round(Math.min(...skrift) * 10) / 10 : null,
        missionDækker: dækker($('reaktorMission')), tidDækker: dækker($('reaktorTid')),
        mission: [m.left, m.top, m.right, m.bottom].map(Math.round),
      };
    },
    // Wow W5: antal haler (trekanter), brudstykker i luften, det blå lys i tanken og ved den mest lysende kerne
    wow: () => ({
      haler: halerMesh.geometry.drawRange.count / 3,
      pladser: MAX_NEUTRONER + MAX_STUMPER,
      stumper: stumpPulje.filter((p) => p.liv > 0).length,
      maxStumper: MAX_STUMPER,
      blå: blåNiveau,
      blåKerne: Math.max(...brændsel.map((b) => b.blå)),
    }),
  };
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavReaktor as lav, startReaktor as start, stopReaktor as stop };
