// Ild (#ild): en egen del i verdenen Kemi (docs/drejebog-ild.md med rettelserne i docs/fable/E17-ild-noter.md).
// Laboratoriet "Bordet": et stearinlys eller en gasbrænder, luften (gasbrænderen), vægtløshed (stearinlyset),
// værktøjerne (tændstik, ske og lup) og det, man slukker med (pust, glas, lysslukker, CO₂ og vand).
// Tegningen står i js/ild/bord.js, luppens atomer i js/ild/atomer.js, flammen i js/flamme.js og teksterne i js/data/ild.js.
// Et værktøj følger fingeren eller musen i 3D-billedet (det kan også flyttes, mens tiden står stille). Uden værktøj
// drejer et træk kameraet lidt.

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, fokusPå, fokusKører, stopKamera, begrænsDrejning, LAV_KVALITET, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder, bundIVindue } from './beskeder.js';
import { lukHvorfor } from './lag.js';
import { lavKontakt } from './kontakt.js';
import { øvelse } from './paneler.js';
import { lavTidsknap } from './pause.js';
import { tagVentForløb, tagVentIld } from './gaa.js';
import { lavKnaldgas, startKnaldgas, stopKnaldgas, tagKnaldTur, testAdgang as knaldTest } from './knaldgas.js';
import { KNALDGAS_1 } from './data/forloeb/knaldgas.js';
import { startForløb, stopForløb, starterSelv, forløbVenter, forløbRørt, forløbVink, forløbFokus, forløbFase, forløbTest, lavTurKnap, tegnForløb } from './forloeb.js';
import { ILD_1, ILD_2, ILD_3 } from './data/forloeb/ild.js';
import { HVORFOR } from './data/hvorfor.js';
import { PANEL, ZONER, ILD_KORT, ATOM_GØR, TÆLLER, RUMFOTO, GRYDE_RÅD, VAND_DELE, skeZone, skeSkridt } from './data/ild.js';
import { lavBord, lavVisning, VÆGE, FOD, LYS_TOP, LYS_FLAMME, BRÆNDER_TOP, BRÆNDER_FLAMME, HVILE, HVILE_VAND, VAND_X, VAND_Y, VAND_R } from './ild/bord.js';
import { lavAtomScene, ATOM_KASSE } from './ild/atomer.js';
import { lavGryde } from './ild/gryde.js';
import { lavFlamme } from './flamme.js';
import { visSti } from './sti.js';
import { visStorFoto, lukStorFoto, storFotoÅben, storFotoTest } from './gaader/storfoto.js';

const $ = (id) => document.getElementById(id);
const TONING = 260; // ms for hver halvdel af toningen mellem bordet og atomerne (stilguiden A10)
const BORD_KASSE = [5.4, 4.9];
const BORD_MIDT = new THREE.Vector3(0, 0.9, 0);
// Turens fokus pr. trin (F3 i docs/plan-mindre-paa-skaermen.md, jeres fund 28. november 2026: "Vi kunne ikke se dampen på
// skeen"): mål og halv bredde og højde af det, kameraet skal vise. vaege: vægen, røgen og tændstikken. ske: flammens top og
// skeen (både over flammen og der, hvor den ligger klar). flamme: flammen, vægen og kredsløbets prikker. hele: hele bordet.
const FOKUS = {
  vaege: { mål: [1.1, 2.1, 0], kasse: [2.6, 2.5] },
  ske: { mål: [2.3, 2.45, 0], kasse: [3.4, 1.9] },
  flamme: { mål: [0, 1.3, 0], kasse: [1.9, 1.9] },
  // Ild 2, trin 2: hele gasbrænderen fra luftringen (y ca. −2,8) til flammens spids (ca. 5,0 med lukket luftring) og
  // plads over den til teksten øverst (#ildSkift)
  braender: { mål: [0, 1.3, 0], kasse: [2.2, 4.6] },
  // Ild 2, trin 3 og 4: luftens prikker fra lysets side (y ca. −0,75) til over spidsen (ca. 4,3, LUFT_BANE i
  // js/ild/bord.js) og plads til teksten øverst (#ildSkift). Samme i begge trin, så prikkerne står samme sted
  luft: { mål: [0, 1.75, 0], kasse: [2.0, 2.65] },
  // Ild 3, trin 1: lyset og hele glasset, også når det står på bordet ved siden af (x op til ca. 4,6), og plads til
  // teksten øverst (#ildSkift)
  glas: { mål: [1.6, 0.15, 0], kasse: [3.2, 3.6] },
  // Ild 3, trin 2: hele gasbrænderen med den blå flamme (op til ca. 3,6) og gashanen på slangen nede ved bordet
  hane: { mål: [-0.25, 0.4, 0], kasse: [2.4, 4.2] },
  // Ild 3, trin 3: lyset, tændstikken og glasset med vand (VAND_X ± VAND_R i js/ild/bord.js)
  vand: { mål: [1.2, 0.15, 0], kasse: [2.8, 3.6] },
  // Ild 3, trin 4: kogepladen, gryden, låget ved siden af (x op til ca. 4,5, js/ild/gryde.js) og plads over flammerne til
  // ildkuglen, koppen og teksten øverst (#ildSkift)
  gryde: { mål: [1.3, -1.3, 0.4], kasse: [3.3, 2.65] },
  hele: { mål: BORD_MIDT, kasse: BORD_KASSE },
};
const LØB_TID = ROLIG ? 0.3 : 0.55; // sekunder om at løbe ned gennem røgen
const FINGER_OP = 70; // px: med en finger står værktøjets spids så meget over fingeren, så den kan ses
const PUST_EFTER = 1800; // ms: i turens trin 1 brænder lyset så længe, før det bliver pustet ud
const VIS_O2 = ROLIG ? 300 : 800; // ms mellem O₂, når "Næste ›" viser trin 3
// Ild 2 (stilguiden B10, prøven 1. december 2026: et skift, trinet handler om, skal kunne følges)
const LUFT_FART = ROLIG ? 12 : 2.6; // pr. sekund: luftringen drejer, og gasbrænderens flamme bliver kortere (ca. 1 s pr. tryk)
const RUM_FART = ROLIG ? 6 : 0.8; // pr. sekund: tyngden glider fra 1 til 0 (under 0,08 efter ca. 3,2 s)
const LUFT_TRIN = ['lukket', 'lidt åben', 'mere åben', 'helt åben']; // luftringen i trin 2 (tre tryk)
// Ild 3 (B10: skiftet skal kunne følges): gasbrænderens flamme går ud over ca. 2,3 s, når gashanen lukkes (i virkeligheden
// hurtigere, "Ærligt talt"), og tændstikkens flamme over ca. 1 s i vandet, mens dampen stiger i ca. 1,4 s
const GAS_FART = ROLIG ? 12 : 1.1;
const GLAS_SLUK = ROLIG ? 3 : 0.7; // lyset under glasset går ud over ca. 3,3 s (slukningen)
const DYP_FART = ROLIG ? 12 : 2.5;
const TREKANT = ['glas', 'gas', 'vand']; // Ild 3: trinet, der giver ildtrekantens side nr. 1, 2 og 3
const BILLEDER = new URL('../billeder/', import.meta.url); // NASA's foto (billeder/ild/KILDER.md)

let bord = null;
let gryde = null; // Ild 3, trin 4 (js/ild/gryde.js): findes kun i turen
let visning = null; // viser og skjuler bordet, og henter modellen fra Blender (js/ild/bord.js)
let atomScene = null;
let løberFlamme = null;
let aktiv = false;
let scene = 'bord'; // 'bord', 'atomer' eller 'knaldgas' (boksen med 4 H₂ og 2 O₂, js/knaldgas.js)
let flamme = 'lys'; // 'lys' eller 'brænder'
let værktøj = null; // null, 'tændstik' eller 'ske'
let tyngde = 1; // 1 Jorden, 0 rumstationen
let luft = 0; // gasbrænderens luftring 0-1 (målet)
let luftVist = 0; // luftringen og flammens længde, som de står nu (glider mod luft med dt, står stille under pause)
let luftTrin = 0; // Ild 2, trin 2: antal tryk på "Mere luft" (0-3)
let skiftTegnet = ''; // teksten øverst i scenen i Ild 2 (luftringen og "Ingen op og ned …")
let gas = true;
let tændstikTændt = true;
let hændelse = null; // den sidste ting, der skete (en nøgle i PANEL), til noget andet sker
let løber = null; // { fra, t }: flammen løber ned gennem røgen
let slukning = null; // { slags, t, sket }
let autoTænd = false; // "Tænd lyset": tændstikken går selv hen til vægen
let pause = null;
let rumKontakt = null;
let gasKontakt = null;
let panelTegnet = '';
let styringTegnet = '';
let toningTimer = null;
let skiftNr = 0;
let træk = null; // { id, finger }
let trin = null; // turens trin, mens den kører
let timere = [];
let genTimer = false; // trin 1: lyset tændes og pustes ud igen, når røgen er væk
let sodVinket = false;
let skeUd = false; // Ild 2, trin 1: skeen er glidet ud af flammen, så soden kan ses
let tur3 = false; // Ild 3 "Sluk den!" kører (trekanten i scenen)
let co2Prøvet = false; // Ild 3, trin 1: CO₂-skyen er kommet efter "Prøv med CO₂"
let co2Venter = false; // … og imens glasset løftes, og lyset tænder igen
let trekantTegnet = '';
let rådTegnet = false; // Ild 3, trin 4: kortet med rådene står i scenen under Så
let vandKlar = false; // … vandets tre dele er vist, og linjen er tegnet om (knappen "Læg låget på")
let lågEfterVand = false; // … "Næste ›" før vandet: Låget lægges på, når vandet er vist
const SKE_SET = new THREE.Vector3(1.2, FOD + 1.25, 0.4); // ved siden af flammen, foran den mørke himmel
let tællerTegnet = '';
const ske = { varme: 0, dug: 0, sod: 0, zone: 'ingen' };
const værktøjMål = new THREE.Vector3();
const stråle = new THREE.Raycaster();
const plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.4); // værktøjerne flyttes i planet z = 0,4
const atomPlan = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const tV = new THREE.Vector3();
const tV2 = new THREE.Vector3();

const vent = (ms, f) => timere.push(setTimeout(() => { if (aktiv) f(); }, ms));
// Det, turen selv gør på bordet, venter, til bordet kan ses (på et langsomt net med bordet fra Blender), så intet sker uset
const nårKlar = (f) => (visning.klar() ? f() : vent(150, () => nårKlar(f)));
let flammeToning = false; // Ild 2: lyset og gasbrænderen bytter plads bag en kort toning
function rydTimere() {
  for (const t of timere) clearTimeout(t);
  timere = [];
  genTimer = false;
  if (flammeToning) {
    flammeToning = false;
    $('ildToning').classList.remove('mørk');
  }
}
const lysBrænder = () => bord.lysFlamme.brænder();
// Er lyset slukket, ved at gå ud eller ved at blive pustet på? (lysBrænder er sand, til flammen er helt væk)
const lysGårUd = () => { const m = bord.lysFlamme.mål(); return m.lys < 1 || m.bøj > 0; };
const brænderBrænder = () => bord.brænderFlamme.brænder();

export function lav() {
  bord = lavBord();
  bord.gruppe.visible = false;
  verden.scene.add(bord.gruppe);
  gryde = lavGryde();
  gryde.gruppe.visible = false;
  bord.gruppe.add(gryde.gruppe);
  visning = lavVisning(bord, gryde);
  løberFlamme = lavFlamme({ bredde: 0.16, højde: 0.6 });
  bord.gruppe.add(løberFlamme.gruppe);
  atomScene = lavAtomScene();
  atomScene.gruppe.visible = false;
  verden.scene.add(atomScene.gruppe);

  // Tre ture: "Hvad brænder egentlig?" og "Flammens form og farve" (Ild 2) ved bordet og "Hvor kommer varmen fra?" i
  // knaldgassen (M2)
  lavTurKnap($('ild'), [ILD_1, ILD_2, ILD_3, KNALDGAS_1], (t) => (t.id === KNALDGAS_1.id ? knaldTur() : t.id === ILD_3.id ? startTur3() : t.id === ILD_2.id ? startTur2() : startTur()));
  const vindue = $('ildVindue');
  const tæller = document.createElement('p');
  tæller.className = 'ild-tæller';
  tæller.id = 'ildTæller';
  tæller.hidden = true;
  vindue.append(tæller);
  // Ild 2: det, der skifter i trinet, øverst i midten af scenen (stilguiden B10 og B12): luftringen i trin 2 og
  // "Ingen op og ned …" på rumstationen
  const skift = document.createElement('p');
  skift.className = 'ild-skift';
  skift.id = 'ildSkift';
  skift.hidden = true;
  vindue.append(skift);
  // Ild 3, trin 4: rådene om brand i en gryde (et lille, roligt kort i scenen under Så, ikke oven i linjen, B18)
  const råd = document.createElement('p');
  råd.className = 'ild-råd';
  råd.id = 'ildRåd';
  råd.setAttribute('role', 'note');
  råd.hidden = true;
  råd.innerHTML = GRYDE_RÅD;
  vindue.append(råd);
  const toning = document.createElement('div');
  toning.className = 'fl-toning';
  toning.id = 'ildToning';
  vindue.append(toning);
  const række = document.createElement('div');
  række.className = 'bjælke-række ild-kun';
  bundIVindue(vindue).append(række);
  pause = lavTidsknap({ holder: række, aktiv: () => aktiv && scene !== 'knaldgas' });
  række.querySelector('.tidsknap').id = 'ildTid';

  for (const b of document.querySelectorAll('[data-ild-flamme]')) b.addEventListener('click', () => { lyd.klik(); vælgFlamme(b.dataset.ildFlamme); });
  for (const b of document.querySelectorAll('[data-ild-vaerktoej]')) b.addEventListener('click', () => { lyd.klik(); vælgVærktøj(b.dataset.ildVaerktoej); });
  for (const b of document.querySelectorAll('[data-ild-sluk]')) b.addEventListener('click', () => sluk(b.dataset.ildSluk));
  $('ildLuft').addEventListener('input', (h) => sætLuft(Number(h.target.value) / 100));
  rumKontakt = lavKontakt($('ildRum'));
  rumKontakt.knap.addEventListener('click', () => { lyd.klik(); sætTyngde(tyngde > 0.5 ? 0 : 1); });
  gasKontakt = lavKontakt($('ildGas'));
  gasKontakt.knap.addEventListener('click', () => { lyd.klik(); sætGas(!gas); });
  $('ildTænd').addEventListener('click', () => { lyd.klik(); tændSelv(); });
  $('ildKnaldgas').addEventListener('click', () => { lyd.klik(); vælgScene('knaldgas'); });
  // Knaldgassen (flyttet fra Molekyler): "Til bordet" i kortet, når kæden er færdig
  lavKnaldgas({ tilbage: () => vælgScene('bord'), vært: 'ild', vindue: 'ildVindue' });
  $('ildAtomIgen').addEventListener('click', () => { lyd.klik(); atomScene.igen(); visStyring(); });
  $('ildAtomForfra').addEventListener('click', () => { lyd.klik(); atomScene.nulstil(); visStyring(); });
  $('ildHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpIld').classList.remove('skjult'); });
  $('ildHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpIld').classList.add('skjult');
    startTur();
  });
  $('ildHjælpTur2').addEventListener('click', () => {
    lyd.klik();
    $('hjælpIld').classList.add('skjult');
    startTur2();
  });
  $('ildHjælpTur3').addEventListener('click', () => {
    lyd.klik();
    $('hjælpIld').classList.add('skjult');
    startTur3();
  });
  $('ildHvorfor').innerHTML = ILD_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
  lavTræk();
}

export function start() {
  aktiv = true;
  sætVindue($('ildVindue'));
  verden.styring.autoRotate = false;
  begrænsDrejning({ vandret: 0.6, lodret: 0.28 });
  verden.opdateringer.add(opdater);
  nulstilBord();
  vælgScene('bord', { straks: true });
  pause.sæt('spil');
  // Fra "Knaldgas i Ild ›" i Molekyler åbner knaldgassen. Ellers starter turen af sig selv første gang, og når man kommer
  // fra dens link eller "Din fremgang". Er "Hvad brænder egentlig?" taget, starter "Flammens form og farve" af sig selv
  // (til den er taget eller sprunget over, valgt af Opus 2. december 2026)
  if (tagVentIld() === 'knaldgas') vis('knaldgas');
  else {
    const vent = tagVentForløb([ILD_1.id, ILD_2.id, ILD_3.id, KNALDGAS_1.id]);
    if (vent === KNALDGAS_1.id) knaldTur(true);
    else if (vent === ILD_2.id) startTur2();
    else if (vent === ILD_3.id) startTur3();
    else if (vent || starterSelv(ILD_1)) startTur();
    else if (starterSelv(ILD_2)) startTur2();
    else if (starterSelv(ILD_3)) startTur3();
  }
}

export function stop() {
  lukStorFoto();
  stopForløb(); // kalder DEL.slut
  stopKnaldgas();
  øvelse('ild', false);
  scene = 'bord';
  visIldSti();
  $('ild').classList.remove('knaldgas');
  aktiv = false;
  rydTimere();
  slipTræk();
  clearTimeout(toningTimer);
  $('ildToning').classList.remove('mørk');
  verden.opdateringer.delete(opdater);
  visning.vis(false);
  atomScene.gruppe.visible = false;
  begrænsDrejning(null);
  $('hjælpIld').classList.add('skjult');
}

// Et link fra en anden skærm (js/gaa.js): 'knaldgas' åbner boksen med 4 H₂ og 2 O₂
export function vis(id) {
  if (!aktiv) return;
  if (id === 'knaldgas') {
    stopForløb();
    vælgScene('knaldgas', { straks: true });
  }
}

// Bordet som det står, når man kommer: et stearinlys, der brænder, og ingen værktøjer
function nulstilBord() {
  flamme = 'lys';
  værktøj = null;
  tyngde = 1;
  luft = luftVist = 0;
  luftTrin = 0;
  gas = true;
  tændstikTændt = true;
  hændelse = null;
  løber = null;
  slukning = null;
  autoTænd = false;
  Object.assign(ske, { varme: 0, dug: 0, sod: 0, zone: 'ingen' });
  bord.nulstil();
  bord.t.hane = bord.t.haneMål = 0;
  bord.visFlamme('lys');
  gryde.gruppe.visible = false;
  bord.t.tyngde = 1;
  bord.t.luft = 0;
  bord.lysFlamme.straks({ lys: 1, sod: 1, tyngde: 1, bøj: 0 });
  bord.brænderFlamme.straks({ lys: 1, sod: 1, tyngde: 1, bøj: 0 });
  bord.brænderFlamme.gruppe.scale.y = 1.45;
  bord.tændstikFlamme.straks({ lys: 1, sod: 1, tyngde: 1 });
  løberFlamme.straks({ lys: 0 });
  bord.tændstik.visible = false;
  bord.ske.visible = false;
  $('ildLuft').value = '0';
  atomScene.nulstil();
  visStyring();
  panel();
}

// ---------- Hvert billede ----------
function opdater(dt, tid) {
  // Værktøjet følger fingeren, også under pause
  const v = værktøj === 'tændstik' ? bord.tændstik : værktøj === 'ske' ? bord.ske : null;
  if (v) v.position.lerp(værktøjMål, 1 - Math.exp(-dt * (ROLIG ? 40 : 16)));
  const d = pause.til ? 0 : dt;
  if (scene === 'knaldgas') return; // knaldgassen har sin egen opdatering og sine egne paneler
  if (scene === 'atomer') {
    atomScene.opdater(d, verden.kamera);
  } else if (!visning.klar()) {
    return panel(); // (bordet fra Blender hentes)
  } else {
    // Glasset med vand står ved lyset i Ild 3's trin 3 og i laboratoriet, når tændstikken er fremme
    bord.t.vandglas = flamme === 'lys' && (trin === 'vand' || (trin === null && værktøj === 'tændstik'));
    luftenGlider(d);
    bord.opdater(d, verden.kamera);
    gryde.opdater(d, verden.kamera);
    if (trin === 'gryde') grydeTrin();
    visning.opdater();
    løberFlamme.opdater(d, verden.kamera);
    if (d > 0) {
      tændstik(d);
      skeen(d);
      røgLøb(d);
      slukningen(d);
    }
  }
  if (trin === 'roeg' && d > 0) røgIgen();
  // En øvelse kører i scenen (lyset slukkes, flammen løber ned gennem røgen, tændstikken tænder selv, eller atomerne
  // reagerer i luppen): Højre panel tones ned, til man rører det, eller den er færdig (F4, js/paneler.js)
  øvelse('ild', scene === 'atomer' ? atomScene.fase() === 'reagerer' : Boolean(slukning || løber || autoTænd));
  tegnTæller();
  tegnSkift();
  tegnTrekant();
  tegnRåd();
  const s = styringNøgle();
  if (s !== styringTegnet) visStyring();
  panel();
}

// Tælleren i luppen: atomerne før, og efter reaktionen de samme igen
function tegnTæller() {
  const el = $('ildTæller');
  const f = scene === 'atomer' ? atomScene.fase() : '';
  if (f === tællerTegnet) return;
  tællerTegnet = f;
  el.hidden = scene !== 'atomer';
  if (el.hidden) return;
  const t = TÆLLER(atomScene.tal());
  el.innerHTML = `<span>Før: ${t}</span>${f === 'færdig' ? `<span>Efter: ${t}</span>` : ''}`;
}

// Ild 2: luftringen drejer, og gasbrænderens flamme bliver kortere, med dt (ca. 1 s pr. tryk, står stille under pause)
function luftenGlider(d) {
  if (luftVist !== luft && d > 0) {
    luftVist += (luft - luftVist) * (1 - Math.exp(-d * LUFT_FART));
    if (Math.abs(luft - luftVist) < 0.002) luftVist = luft;
  }
  bord.t.luft = luftVist;
  bord.brænderFlamme.gruppe.scale.y = 1.45 - 0.45 * luftVist;
}

// Ild 2: teksten øverst i midten af scenen. Den siger, hvad der skifter i trinet, og "…", mens det sker (B10)
function skiftTekst() {
  if (scene !== 'bord' || forløbFase() === 'slut') return ''; // (kortet "Det så du" taler alene)
  if (trin === 'luft') return `Luftringen: ${LUFT_TRIN[luftTrin]}`;
  if (trin === 'rum') {
    const nu = bord.lysFlamme.nu.tyngde;
    if (tyngde < 0.5) return nu > 0.08 ? 'Ingen op og ned …' : 'Rumstation: ingen op og ned';
    return nu < 0.92 ? 'Op og ned igen …' : 'På Jorden';
  }
  // Ild 3: intet før handlingen (scenen afslører ikke svaret), og "…", mens ilden går ud
  if (trin === 'glas' && co2Prøvet) return co2Venter || slukning?.slags === 'co2' ? 'CO₂ skubber luften væk …' : lysBrænder() ? '' : 'CO₂: lyset gik ud';
  if (trin === 'glas' && bord.t.glasMål > 0) return lysBrænder() ? 'Ingen ny luft …' : 'Under glasset: lyset gik ud';
  if (trin === 'gas') return gas ? 'Gashanen: åben' : brænderBrænder() ? 'Gassen lukkes …' : 'Gashanen: lukket';
  if (trin === 'gryde') return grydeSkift();
  if (trin === 'vand' && hændelse === 'vandTændstik') return bord.t.dampKilde > 0 || bord.tændstikFlamme.brænder() ? 'Vandet tager varmen …' : 'Tændstikken: slukket';
  return '';
}

// Ild 3: ildtrekanten øverst til venstre i scenen. Kun i fasen Så og i "Det så du" (før handlingen ville et tomt hul
// sige svaret): én side pr. trin (Oxygen, Brændstof, Varme), og navnet, når den er hel. Den nye side lyser gult et øjeblik
function tegnTrekant() {
  const f = tur3 && scene === 'bord' ? forløbFase() : null;
  // (trin 4: hel under Så, og siden Oxygen lyser op, for låget lukkede for oxygenet)
  const n = f === 'slut' || (f === 'så' && trin === 'gryde') ? 3 : f === 'så' ? TREKANT.indexOf(trin) + 1 : 0;
  const ny = trin === 'gryde' && f === 'så' ? 1 : n;
  const nøgle = `${n}${ny}`;
  if (nøgle === trekantTegnet) return;
  const før = Number(trekantTegnet[0] || 0);
  trekantTegnet = nøgle;
  const el = $('ildTrekant');
  el.toggleAttribute('hidden', n < 1); // (et SVG-element har ikke egenskaben hidden)
  el.classList.toggle('hel', n >= 3);
  for (const side of el.querySelectorAll('[data-nr]')) {
    const nr = Number(side.dataset.nr);
    side.classList.toggle('vist', nr <= n);
    side.classList.toggle('ny', nr === ny && (n > før || ny !== n) && f === 'så');
  }
  // Den nye side bliver hvid igen (en blød overgang i style.css)
  if (el.querySelector('.ny')) vent(1400, () => { for (const x of el.querySelectorAll('.ny')) x.classList.remove('ny'); });
}
function tegnSkift() {
  const t = skiftTekst();
  if (t === skiftTegnet) return;
  skiftTegnet = t;
  const el = $('ildSkift');
  el.hidden = !t;
  el.textContent = t;
  // Et nyt skift kommer frem og glider på plads (stilguiden B12, uden bevægelse med "reducer bevægelse", style.css)
  el.classList.remove('ny');
  if (t) {
    void el.offsetWidth;
    el.classList.add('ny');
  }
}

// Trin 1: Er røgen væk, før tændstikken nåede den, tændes lyset og pustes ud igen
function røgIgen() {
  if (genTimer || lysBrænder() || løber || slukning || bord.t.røgKilde > 0 || bord.røg.levende() > 2) return;
  genTimer = true;
  vent(600, () => {
    if (trin !== 'roeg' || lysBrænder()) { genTimer = false; return; }
    bord.lysFlamme.sæt({ lys: 1 }, { lys: 3 });
    vent(PUST_EFTER * 0.8, () => { genTimer = false; if (trin === 'roeg') blæsUd(); });
  });
}

// Lyset bliver pustet ud (med lyd og et vindstød). Ikke når flammen er løbet ned gennem røgen (trin 1 er klaret): Et ur
// fra før (PUST_EFTER) kan være sat endnu, når man trykker "Næste ›" tidligt, og så gik lyset ud under Så
function blæsUd() {
  if (!lysBrænder() || hændelse === 'gennemRøgen') return;
  sluk('pust');
}

// Tændstikken tænder lyset ved vægen eller gennem røgen, og den tændes igen i en flamme
// Tændstikkens plads, når den tages frem: et andet sted, når glasset med vand står der
const tændstikHvile = () => (flamme === 'lys' && (trin === 'vand' || trin === null) ? HVILE_VAND : HVILE.tændstik);

function tændstik(d) {
  if (værktøj !== 'tændstik') return;
  if (autoTænd && lysBrænder()) {
    autoTænd = false;
    værktøjMål.copy(tændstikHvile());
  }
  const H = bord.tændstik.position;
  if (tændstikTændt) {
    // Ild 3: hovedet nede i glasset med vand
    if (bord.t.vandglas && Math.abs(H.x - VAND_X) < VAND_R - 0.1 && H.y < VAND_Y + 0.1) return dyp();
    if (flamme !== 'lys' || lysBrænder() || løber || bord.t.glas > 0.1) return;
    if (H.distanceTo(VÆGE) < 0.6) tænd('tændstik');
    else if (H.y > VÆGE.y + 0.35 && bord.røgVed(H, 0.3) >= 2) {
      løber = { fra: H.clone(), t: 0 };
      løberFlamme.straks({ lys: 1, tyngde: tyngde });
    }
  } else {
    // En slukket tændstik i en flamme tændes igen
    const f = flamme === 'lys' ? bord.lysFlamme : bord.brænderFlamme;
    const fod = flamme === 'lys' ? FOD : BRÆNDER_TOP;
    const h = (flamme === 'lys' ? LYS_FLAMME.højde : BRÆNDER_FLAMME.højde * bord.brænderFlamme.gruppe.scale.y) * (tyngde > 0.5 ? 1 : 0.25);
    if (f.brænder() && Math.abs(H.x) < 0.5 && H.y > fod && H.y < fod + h) {
      tændstikTændt = true;
      bord.tændstikFlamme.sæt({ lys: 1 });
      lyd.tændes();
    }
  }
}

// Flammen løber ned gennem røgen til vægen
function røgLøb(d) {
  if (!løber) return;
  løber.t = Math.min(1, løber.t + d / LØB_TID);
  løberFlamme.gruppe.position.lerpVectors(løber.fra, VÆGE, løber.t);
  if (løber.t >= 1) {
    løber = null;
    løberFlamme.straks({ lys: 0 });
    bord.røg.ryd();
    tænd('gennemRøgen');
  }
}

function tænd(hvorfor) {
  bord.lysFlamme.sæt({ lys: 1, bøj: 0 }, { lys: 2.5 });
  bord.t.røgKilde = 0;
  slukning = null;
  hændelse = hvorfor;
  lyd.tændes();
  // Trin 1: Tændstikken rørte vægen. Lyset pustes ud igen, så man kan prøve røgen.
  if (trin === 'roeg' && hvorfor === 'tændstik') {
    forløbVink('Prøv igen, uden at røre vægen.');
    vent(1400, () => { if (trin === 'roeg') blæsUd(); });
  }
  if (trin === 'roeg' && hvorfor === 'gennemRøgen') forløbVink('');
}

// Skeens skål i forhold til flammen: dug over flammen, sod i den gule del
function skeen(d) {
  if (værktøj !== 'ske') return;
  const B = bord.ske.position;
  let zone = 'ingen';
  let sodNu = 1;
  if (flamme === 'lys' && lysBrænder()) {
    const f = bord.lysFlamme.nu;
    sodNu = f.sod;
    zone = skeZone(B.x / LYS_FLAMME.bredde, (B.y - FOD) / LYS_FLAMME.højde, { sod: f.sod, tyngde: f.tyngde, højdeForhold: LYS_FLAMME.højde / LYS_FLAMME.bredde });
  } else if (flamme === 'brænder' && brænderBrænder()) {
    const f = bord.brænderFlamme.nu;
    sodNu = f.sod;
    const h = BRÆNDER_FLAMME.højde * bord.brænderFlamme.gruppe.scale.y;
    zone = skeZone(B.x / BRÆNDER_FLAMME.bredde, (B.y - BRÆNDER_TOP) / h, { sod: f.sod, tyngde: 1, højdeForhold: h / BRÆNDER_FLAMME.bredde });
  }
  ske.zone = zone;
  // I turen køler skeen hurtigt igen, så dugget kan komme, selv om man først har holdt den i flammen
  skeSkridt(ske, zone, d, sodNu, trin === 'ske' ? 0.35 : 0.1);
  if (trin === 'ske' && ske.sod > 0.3 && !sodVinket) {
    sodVinket = true;
    forløbVink('Det er sod. Det vender vi tilbage til. Hold skeen over flammen.');
  }
  // Ild 2, trin 1: Skeen over flammen dugger (det var Ild 1), men det gule er længere nede
  if (trin === 'gul' && ske.dug > 0.3 && ske.sod < 0.2 && !sodVinket) {
    sodVinket = true;
    forløbVink('Det er dug: vand fra flammen. Hold skeen længere nede, i den gule del.');
  }
  // Ild 2, trin 1: Inde i flammen kan man ikke se, at skeen er sort. Når den er sodet, glider den ud ved siden af
  // flammen (som når man tager skeen ud og kigger på den), medmindre man selv holder den
  if (trin === 'gul' && ske.sod > 0.9 && !skeUd) {
    skeUd = true;
    vent(ROLIG ? 0 : 500, () => { if (trin === 'gul' && værktøj === 'ske' && !træk) værktøjMål.copy(SKE_SET); });
  }
  bord.t.dug = ske.dug;
  bord.t.sod = ske.sod;
}

// ---------- Slukke ----------
function sluk(slags) {
  if (flamme !== 'lys') return;
  if (slags === 'vand') {
    if (værktøj === 'tændstik' && tændstikTændt) {
      // Tændstikken går ned i glasset med vand (dyp, når hovedet er nede)
      dypNed();
    } else {
      hændelse = 'vandLys';
      lyd.nej();
    }
    return;
  }
  if (slags === 'glas' && bord.t.glasMål > 0) {
    // Glasset løftes igen
    lyd.klik();
    bord.t.glasMål = 0;
    if (slukning?.slags === 'glas') slukning = null;
    return;
  }
  if (!lysBrænder() && slags !== 'glas') return;
  lyd.klik();
  autoTænd = false;
  slukning = { slags, t: 0, sket: false };
  if (slags === 'glas') bord.t.glasMål = 1;
  else if (slags === 'slukker') bord.t.slukkerMål = 1;
  else if (slags === 'co2') bord.co2Sky(1.1);
  else if (slags === 'pust') bord.lysFlamme.sæt({ bøj: 1 }, { bøj: 10 });
  hændelse = slags === 'slukker' ? 'slukker' : slags;
}

function slukningen(d) {
  if (!slukning) return;
  const s = slukning;
  s.t += d;
  const f = bord.lysFlamme;
  const ud = (fart, røg) => {
    s.sket = true;
    f.sæt({ lys: 0, bøj: 0 }, { lys: fart, bøj: 4 });
    if (røg) bord.røgFra(røg);
  };
  if (s.slags === 'pust') {
    if (!s.sket && s.t > 0.3) { ud(14, 3.4); lyd.fjern(); }
    if (s.t > 0.8) slukning = null;
  } else if (s.slags === 'glas') {
    // Under glasset bliver flammen mindre og går ud, når oxygenet ikke kan komme ind (tiden er valgt, se "Ærligt talt"):
    // ca. 3,3 s fra glasset er nede (GLAS_SLUK, ln(10) / 0,7). Før 0,32 og 0,05, som gav ca. 9 s (målt i Ild 3)
    if (!s.sket && lysBrænder() && bord.t.glas > 0.95) { s.sket = true; f.sæt({ lys: 0 }, { lys: GLAS_SLUK }); }
    if (s.sket && f.nu.lys < 0.1 && !s.røg) { s.røg = true; f.straks({ lys: 0 }); bord.røgFra(2.2); }
    if (s.røg) slukning = null;
  } else if (s.slags === 'slukker') {
    if (!s.sket && bord.t.slukker > 0.9) ud(16, 1.2);
    if (s.t > 1.4) { bord.t.slukkerMål = 0; slukning = null; }
  } else if (s.slags === 'co2') {
    if (!s.sket && s.t > 0.9) ud(6, 2);
    if (s.t > 1.5) slukning = null;
  }
}

// Ild 3: Tændstikken dyppes i vandet. Det syder, lidt damp stiger op, og flammen går ud (vandet tager varmen)
function dyp() {
  if (!tændstikTændt) return;
  tændstikTændt = false;
  bord.tændstikFlamme.sæt({ lys: 0 }, { lys: DYP_FART });
  bord.dampFra(bord.tændstik.position.x, ROLIG ? 0.6 : 1.4);
  hændelse = 'vandTændstik';
  lyd.fjern();
}

// Tændstikken går selv ned i glasset med vand ("Vand" i laboratoriet, "Dyp i vandet" og "Næste ›" i Ild 3's trin 3)
function dypNed() {
  autoTænd = false;
  værktøjMål.set(VAND_X - 0.15, VAND_Y - 0.45, 0.4);
}

// "Tænd lyset": en ny tændstik, der selv går hen til vægen (også for tastatur og "reducer bevægelse")
function tændSelv() {
  if (flamme !== 'lys' || lysBrænder()) return;
  if (bord.t.glasMål > 0) bord.t.glasMål = 0;
  if (værktøj !== 'tændstik') vælgVærktøj('tændstik');
  if (!tændstikTændt) { tændstikTændt = true; bord.tændstikFlamme.straks({ lys: 1 }); }
  autoTænd = true;
  værktøjMål.copy(VÆGE).add(tV.set(0.12, 0.1, 0));
}

// ---------- Valgene til venstre ----------
function vælgFlamme(id) {
  if (id === flamme || !['lys', 'brænder', 'gryde'].includes(id)) return;
  flamme = id;
  hændelse = null;
  slukning = null;
  løber = null;
  løberFlamme.straks({ lys: 0 });
  bord.nulstil();
  bord.t.tyngde = tyngde = 1;
  bord.t.luft = luftVist = luft;
  bord.lysFlamme.straks({ tyngde: 1, lys: 1, bøj: 0 });
  bord.tændstikFlamme.straks({ tyngde: 1 });
  rumKontakt.sæt(false);
  bord.visFlamme(id);
  gryde.gruppe.visible = id === 'gryde';
  if (id === 'gryde') gryde.nulstil();
  Object.assign(ske, { varme: 0, dug: 0, sod: 0, zone: 'ingen' });
  visStyring();
}

function vælgVærktøj(id) {
  if (id === 'lup') return vælgScene('atomer');
  if (id === værktøj) {
    // Et tryk igen lægger værktøjet væk
    værktøj = null;
    bord.tændstik.visible = bord.ske.visible = false;
    autoTænd = false;
    visStyring();
    return;
  }
  værktøj = id;
  bord.tændstik.visible = id === 'tændstik';
  bord.ske.visible = id === 'ske';
  // Værktøjet kommer frem fra højre (en ny tændstik er tændt, en ny ske er ren og kold)
  const v = id === 'tændstik' ? bord.tændstik : bord.ske;
  værktøjMål.copy(id === 'tændstik' ? tændstikHvile() : HVILE[id]);
  v.position.copy(værktøjMål).add(tV.set(3, -1, 0));
  if (id === 'tændstik') {
    tændstikTændt = true;
    bord.tændstikFlamme.straks({ lys: 1, tyngde });
  } else Object.assign(ske, { varme: 0, dug: 0, sod: 0, zone: 'ingen' });
  visStyring();
}

function sætLuft(x) {
  luft = Math.min(1, Math.max(0, x));
  // Med luft nok bliver der ingen sod: Flammen bliver blå (sod glider i js/flamme.js), og luftringen og flammens længde
  // glider i luftenGlider
  const sod = Math.min(1, Math.max(0, 1 - luft * 1.25));
  bord.brænderFlamme.sæt({ sod });
  if (hændelse) hændelse = null;
}

// Straks, uden at glide (når et trin i Ild 2 starter)
function sætLuftStraks(x) {
  sætLuft(x);
  luftVist = luft;
  bord.brænderFlamme.straks({ sod: Math.min(1, Math.max(0, 1 - luft * 1.25)) });
  luftenGlider(0);
  $('ildLuft').value = String(Math.round(luft * 100));
}

// Ild 2, trin 2: "Mere luft" (eller et tryk på luftringen) åbner ringen et trin mere: lidt, mere og helt åben
function mereLuft() {
  if (flamme !== 'brænder' || luftTrin >= 3) return;
  luftTrin++;
  lyd.klik();
  sætLuft(luftTrin / 3);
  $('ildLuft').value = String(Math.round(luft * 100));
}

// langsomt: Ild 2's rumtrin, hvor skiftet skal kunne følges (ca. 3-4 s, stilguiden B10)
function sætTyngde(t, langsomt = false) {
  if (flamme !== 'lys') return;
  tyngde = t;
  bord.t.tyngde = t;
  bord.lysFlamme.sæt({ tyngde: t }, langsomt ? { tyngde: RUM_FART } : {});
  bord.tændstikFlamme.sæt({ tyngde: t });
  hændelse = null;
  rumKontakt.sæt(t < 0.5);
}

// Gashanen på slangen drejer, og flammen går ud over ca. 2,3 s (Ild 3, B10). Kontakten "Gas", et tryk på hanen og trin 2
// bruger den samme
function sætGas(til) {
  gas = til;
  bord.t.haneMål = til ? 0 : 1;
  bord.brænderFlamme.sæt({ lys: til ? 1 : 0 }, { lys: til ? 3 : GAS_FART });
  if (til) lyd.tændes();
  else lyd.klik();
  gasKontakt.sæt(til);
  hændelse = null;
}

// ---------- Bordet og atomerne ----------
function vælgScene(id, { straks = false } = {}) {
  const nr = ++skiftNr;
  clearTimeout(toningTimer);
  const toning = $('ildToning');
  slipTræk();
  const gør = () => {
    const fra = scene;
    scene = id;
    stopKamera(); // (et fokus, der glider endnu, må ikke flytte den nye scenes kamera)
    visning.vis(id === 'bord');
    atomScene.gruppe.visible = id === 'atomer';
    if (id === 'atomer') atomScene.nulstil();
    rydBeskeder();
    lukHvorfor();
    if (id === 'knaldgas') startKnaldgas(); // sætter selv kameraet og klassen knaldgas
    else {
      if (fra === 'knaldgas') {
        stopKnaldgas();
        begrænsDrejning({ vandret: 0.6, lodret: 0.28 });
        verden.styring.autoRotate = false;
      }
      kamera();
    }
    visStyring();
    visIldSti();
    toning.classList.remove('mørk');
  };
  if (straks || ROLIG || id === scene) return gør();
  // Til atomerne dykker kameraet først ind i flammens kant
  if (id === 'atomer') {
    verden.styring.target.set(0.35, FOD + 1, 0);
    verden.målAfstand = 6;
  }
  toning.classList.add('mørk');
  toningTimer = setTimeout(() => { if (nr === skiftNr && aktiv) gør(); }, id === 'atomer' ? TONING + 200 : TONING);
}

// Stien i toplinjen (js/sti.js, stilguiden A2): "Ild › Bordet", "Ild › Atomerne" og "Ild › Knaldgas". Ved bordet er "Ild"
// almindelig tekst, og den faste undertekst ("Kemi: Hvad brænder egentlig?") er skjult (har-sti). Ellers går et tryk på
// "Ild" til bordet (panelets "‹ Tilbage til bordet" er væk, A2 12. december 2026)
const STI = { bord: 'Bordet', atomer: 'Atomerne', knaldgas: 'Knaldgas' };
function visIldSti() {
  const op = scene === 'bord' ? null : () => { lyd.klik(); vælgScene('bord'); };
  visSti('ild', [{ tekst: STI[scene] ?? 'Bordet' }], { op, opTitel: 'Tilbage til bordet' });
}

// Kameraet står forfra og lidt over, og bordet (eller atomerne) passer i billedet. Under turen ser det på trinets fokus
// (forløbFokus), fx efter toningen tilbage fra atomerne. blødt: Bordet glider på plads (efter turen), i stedet for at hoppe.
function kamera({ blødt = false } = {}) {
  if (scene === 'bord' && forløbFokus(false)) return;
  if (blødt && scene === 'bord') return fokusPå({ ...FOKUS.hele });
  stopKamera();
  const { kamera: k, styring } = verden;
  const [b, h] = scene === 'atomer' ? ATOM_KASSE : BORD_KASSE;
  const d = Math.max(k.position.distanceTo(styring.target), 18);
  styring.target.copy(scene === 'atomer' ? tV.set(0, 0, 0) : BORD_MIDT);
  k.position.set(0, styring.target.y + d * 0.12, d);
  passerTilBoks(b, h);
}

// ---------- Træk i 3D ----------
function punktI(x, y, p, ud) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  return stråle.ray.intersectPlane(p, ud);
}

function lavTræk() {
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => {
    if (!aktiv || træk) return;
    const finger = h.pointerType === 'touch' || (h.pointerType !== 'mouse' && LAV_KVALITET);
    if (scene === 'atomer') {
      if (!punktI(h.clientX, h.clientY, atomPlan, tV)) return;
      if (!atomScene.tagFat(h.clientX, h.clientY, verden.kamera, lærred.getBoundingClientRect(), finger, tV)) return;
    } else if (scene !== 'bord' || !værktøj) return;
    træk = { id: h.pointerId, finger };
    verden.styring.enabled = false;
    lærred.setPointerCapture?.(h.pointerId);
    h.stopImmediatePropagation();
    h.preventDefault();
    flytTil(h.clientX, h.clientY);
  }, { capture: true });
  lærred.addEventListener('pointermove', (h) => {
    if (træk && h.pointerId === træk.id) flytTil(h.clientX, h.clientY);
  });
  const slip = (h) => {
    if (!træk || h.pointerId !== træk.id) return;
    if (scene === 'atomer' && atomScene.slip()) lyd.proton();
    slipTræk();
  };
  lærred.addEventListener('pointerup', slip);
  lærred.addEventListener('pointercancel', slip);
  // Trin 4: et kort tryk i scenen puster også til flammen. Ild 2, trin 2: et kort tryk på luftringen lukker mere luft ind,
  // og trin 3: et kort tryk på flammen viser luften
  let ned = null;
  // Ild 3: et tryk på glasset (trin 1) eller gashanen (trin 2, og i laboratoriet)
  lærred.addEventListener('pointerdown', (h) => { ned = aktiv && scene === 'bord' && (['pust', 'luft', 'op', 'glas', 'gas', 'gryde'].includes(trin) || (!trin && flamme === 'brænder')) ? { id: h.pointerId, x: h.clientX, y: h.clientY, t: performance.now() } : null; });
  lærred.addEventListener('pointerup', (h) => {
    if (!ned || h.pointerId !== ned.id) return;
    const kort = performance.now() - ned.t < 600 && Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 12;
    ned = null;
    if (kort && trin === 'pust' && forløbVenter() && lysBrænder()) {
      forløbRørt();
      sluk('pust');
    } else if (kort && trin === 'luft' && luftTrin < 3 && rammerRingen(h.clientX, h.clientY)) {
      forløbRørt();
      mereLuft();
      tegnForløb();
    } else if (kort && trin === 'op' && !bord.t.luftstrøm && rammerFlammen(h.clientX, h.clientY)) {
      forløbRørt();
      visLuften();
      tegnForløb();
    } else if (kort && trin === 'glas' && bord.t.glasMål === 0 && lysBrænder() && rammer(bord.glas, h.clientX, h.clientY, 1.6, 1.5)) {
      forløbRørt();
      sluk('glas');
      tegnForløb();
    } else if (kort && trin === 'gryde' && gryde.t.lågMål === 0 && rammer(gryde.låg, h.clientX, h.clientY, 1.5)) {
      // Trin 4: Et tryk på låget, mens man gætter, starter vandets tre dele (de vises altid først). Bagefter lægger det låget på
      if (forløbFase() === 'gæt') { forløbRørt(); return; }
      if (!gryde.t.vandSet) return;
      lægLåg();
      tegnForløb();
    } else if (kort && (trin === 'gas' || !trin) && flamme === 'brænder' && rammer(bord.hane, h.clientX, h.clientY, 0.85)) {
      if (trin === 'gas') {
        if (!gas || !forløbVenter()) return; // (under Så: knappen "Åbn gashanen")
        forløbRørt();
      }
      sætGas(!gas);
      if (trin) tegnForløb();
    }
  });
}

// Rammer et tryk stearinlysets flamme (Ild 2, trin 3)? Målet er rundt og stort (stilguiden B5): tæt på tæller også
function rammerFlammen(x, y) {
  if (scene !== 'bord' || flamme !== 'lys') return false;
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  return stråle.ray.distanceToPoint(bord.gruppe.localToWorld(tV2.set(0, FOD + 1.1, 0))) < 1.4;
}

// Rammer et tryk en ting i bordet (glasset eller gashanen)? Inden for r af tingens midte (op: så langt over dens plads)
function rammer(ting, x, y, r, op = 0) {
  const rect = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - rect.left) / rect.width) * 2 - 1, y: -((y - rect.top) / rect.height) * 2 + 1 }, verden.kamera);
  ting.getWorldPosition(tV2);
  tV2.y += op;
  return stråle.ray.distanceToPoint(tV2) < r;
}

// Rammer et tryk luftringen? Målet er rundt (stilguiden B5): tæt på ringen tæller også
function rammerRingen(x, y) {
  if (scene !== 'bord' || flamme !== 'brænder') return false;
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  return stråle.ray.distanceToPoint(bord.luftring.getWorldPosition(tV2)) < 0.75;
}

function flytTil(x, y) {
  if (scene === 'atomer') {
    if (punktI(x, y, atomPlan, tV)) atomScene.trækTil(tV);
    return;
  }
  if (punktI(x, træk.finger ? y - FINGER_OP : y, plan, tV2)) {
    autoTænd = false;
    værktøjMål.copy(tV2);
    // Ikke ned i bordet og ikke langt ud til siden
    værktøjMål.x = THREE.MathUtils.clamp(værktøjMål.x, -6, 7);
    // (ned i glasset med vand, når det står der: Ild 3)
    const ned = bord.t.vandglas && værktøj === 'tændstik' && Math.abs(værktøjMål.x - VAND_X) < VAND_R + 0.2 ? VAND_Y - 0.9 : FOD - 0.4;
    værktøjMål.y = THREE.MathUtils.clamp(værktøjMål.y, ned, 8);
  }
}

function slipTræk() {
  if (!træk) return;
  træk = null;
  verden.styring.enabled = true;
  if (atomScene.trækker()) atomScene.slip();
}

// ---------- Panelerne ----------
const styringNøgle = () => `${scene}${flamme}${værktøj}${lysBrænder()}${bord.t.glasMål}${tyngde}${gas}${atomScene.fase()}`;

function visStyring() {
  styringTegnet = styringNøgle();
  $('ild-bord').hidden = scene !== 'bord';
  $('ild-atomer').hidden = scene !== 'atomer';
  const valgt = (b, ja) => { b.classList.toggle('valgt', ja); b.setAttribute('aria-pressed', String(ja)); };
  for (const b of document.querySelectorAll('[data-ild-flamme]')) valgt(b, b.dataset.ildFlamme === flamme);
  for (const b of document.querySelectorAll('[data-ild-vaerktoej]')) valgt(b, b.dataset.ildVaerktoej === værktøj);
  const lys = flamme === 'lys';
  $('ildLuftGruppe').hidden = lys;
  $('ildRumGruppe').hidden = !lys;
  $('ildSlukLys').hidden = !lys;
  $('ildSlukBrænder').hidden = lys;
  rumKontakt.sæt(tyngde < 0.5);
  gasKontakt.sæt(gas);
  const brænder = lysBrænder();
  for (const b of document.querySelectorAll('[data-ild-sluk]')) {
    const s = b.dataset.ildSluk;
    b.disabled = s === 'glas' ? !brænder && bord.t.glasMål === 0 : s !== 'vand' && !brænder;
  }
  $('ildGlasTekst').textContent = bord.t.glasMål > 0 ? 'Løft glasset' : 'Glas';
  $('ildTænd').hidden = !lys || brænder;
  $('ildAtomTekst').textContent = atomScene.fase() === 'færdig' ? ATOM_GØR.færdig : ATOM_GØR.klar;
  $('ildAtomIgen').hidden = atomScene.fase() !== 'færdig';
  $('ildAtomForfra').hidden = atomScene.fase() !== 'færdig';
}

// Hvad højre panel skal vise lige nu
function panelIndhold() {
  if (scene === 'atomer') return PANEL[atomScene.fase() === 'færdig' ? 'atomerFærdig' : 'atomer'];
  // Skeen i eller over flammen
  if (værktøj === 'ske' && ske.zone !== 'ingen') {
    const z = ZONER[ske.zone];
    const tal = [['Skeen er', z.navn]];
    if (z.temp) tal.push(['Temperaturen dér', z.temp]);
    let nøgle = ske.zone === 'blå' ? 'blåSke' : ske.zone === 'kuppel' ? 'rum' : ske.zone;
    if (ske.zone === 'over') nøgle = ske.dug > 0.15 || ske.varme < 0.5 ? 'dug' : hændelse ?? (flamme === 'lys' ? 'lys' : 'brænderLidt');
    if (ske.zone === 'gul' && ske.sod > 0.3) nøgle = 'sod';
    return { ...PANEL[nøgle], tal };
  }
  if (hændelse) return PANEL[hændelse];
  if (flamme === 'brænder') return PANEL[!gas ? 'brænderLukket' : luft < 0.35 ? 'brænderLidt' : luft < 0.75 ? 'brænderNoget' : 'brænderMeget'];
  if (!lysBrænder()) return PANEL.slukket;
  return PANEL[tyngde < 0.5 ? 'rum' : 'lys'];
}

function panel() {
  const p = panelIndhold();
  const tal = p.tal ?? [];
  const nøgle = `${p.titel}|${tal.map((t) => t.join(':')).join(';')}`;
  if (nøgle === panelTegnet) return;
  panelTegnet = nøgle;
  $('ildTitel').textContent = p.titel;
  $('ildTekst').textContent = p.tekst;
  const dl = $('ildTal');
  dl.innerHTML = '';
  for (const [navn, værdi] of tal) {
    const d = document.createElement('div');
    d.innerHTML = '<dt></dt><dd></dd>';
    d.querySelector('dt').textContent = navn;
    d.querySelector('dd').textContent = værdi;
    dl.append(d);
  }
  dl.hidden = !tal.length;
}

// ---------- Turen "Hvad brænder egentlig?" ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(ILD_1, DEL);
}

// Turen "Flammens form og farve" (Ild 2, docs/plan-ild-2.md)
function startTur2() {
  if (!aktiv) return;
  lukHvorfor();
  startForløb(ILD_2, DEL_2);
}

// Turen "Sluk den!" (Ild 3, docs/plan-ild-3.md)
function startTur3() {
  if (!aktiv) return;
  lukHvorfor();
  tur3 = true;
  startForløb(ILD_3, DEL_3);
}

// Turen i knaldgassen (js/knaldgas.js): den starter, når boksen er åben
function knaldTur(straks = false) {
  if (!aktiv) return;
  tagKnaldTur();
  if (scene !== 'knaldgas') vælgScene('knaldgas', { straks });
}

// Et trin starter: rydder vink og timere fra det forrige og stiller bordet op med et stearinlys, der brænder (eller
// gasbrænderen, hvilken: 'brænder', Ild 2 trin 2)
function trinStart(id, opsæt, hvilken = 'lys') {
  rydTimere();
  rydBeskeder();
  lukStorFoto();
  trin = id;
  sodVinket = false;
  skeUd = false;
  co2Prøvet = co2Venter = false;
  const gør = () => {
    if (tyngde < 0.5) sætTyngde(1);
    if (flamme !== hvilken) vælgFlamme(hvilken);
    bord.t.glasMål = bord.t.slukkerMål = 0;
    bord.t.glas = 0;
    bord.t.glasVed = false;
    bord.t.co2Kilde = bord.t.dampKilde = 0;
    bord.co2.ryd();
    bord.damp.ryd();
    bord.t.kredsløb = false;
    bord.t.luftstrøm = false;
    slukning = null;
    løber = null;
    løberFlamme.straks({ lys: 0 });
    hændelse = null;
    if (lysGårUd()) bord.lysFlamme.straks({ lys: 1, bøj: 0 }); // (også midt i et pust, ellers gik det ud i det nye trin)
    opsæt();
  };
  if (scene !== 'bord' && id !== 'atomer') {
    vælgScene('bord');
    vent(ROLIG ? 0 : TONING + 20, gør);
  } else if (flamme !== hvilken && !ROLIG) {
    // Lyset og gasbrænderen bytter plads bag en kort toning, mens kameraet glider til trinets fokus (stilguiden A10)
    flammeToning = true;
    $('ildToning').classList.add('mørk');
    vent(TONING + 20, () => {
      gør();
      flammeToning = false;
      $('ildToning').classList.remove('mørk');
    });
  } else gør();
}

// Værktøjet til trinet (eller intet), frisk fra højre
function tagVærktøj(id) {
  if (værktøj === id) værktøj = null;
  if (id) vælgVærktøj(id);
  else if (værktøj) vælgVærktøj(værktøj);
}

// Skiltene i scenen (stilguiden B20): samme ord som trinets gør ("Før tændstikken ind i røgen, et stykke over vægen")
const vedTændstikken = (v) => bord.tændstik.getWorldPosition(v);
const vedVægen = (v) => bord.gruppe.localToWorld(v.copy(VÆGE));
// Lidt over skålen (0,5 bred), så skiltet ikke dækker duggen under den
const vedSkeen = (v) => { bord.ske.getWorldPosition(v); v.y += 0.25; return v; };
// De orange prikker (varmen) i kredsløbet ved flammens højre side (KREDS i js/ild/bord.js)
const vedVarmen = (v) => bord.gruppe.localToWorld(v.set(0.62, LYS_TOP + 0.35, 0));

const DEL = {
  trin: {
    roeg: {
      skilte: [{ tekst: 'Tændstikken', punkt: vedTændstikken, når: 'gør' }, { tekst: 'Vægen', punkt: vedVægen, når: 'gør' }],
      // Lyset brænder i to sekunder og bliver pustet ud. Tændstikken ligger klar.
      start: () => trinStart('roeg', () => {
        tagVærktøj('tændstik');
        nårKlar(() => vent(PUST_EFTER, () => blæsUd()));
      }),
      færdig: () => hændelse === 'gennemRøgen' && lysBrænder(),
      visMig: () => nårKlar(() => {
        autoTænd = false;
        const ind = () => værktøjMål.copy(VÆGE).add(tV.set(0, 1.5, 0.4 - VÆGE.z));
        if (værktøj !== 'tændstik') tagVærktøj('tændstik');
        if (lysBrænder()) { blæsUd(); vent(500, ind); } else ind();
      }),
    },
    ske: {
      start: () => trinStart('ske', () => tagVærktøj('ske')),
      skilte: [{ tekst: 'Skeen', punkt: vedSkeen, når: 'gør' }, { tekst: 'Dug: små dråber vand', punkt: vedSkeen }],
      færdig: () => ske.dug > 0.6,
      // En ny, kold ske over flammen
      visMig: () => {
        tagVærktøj('ske');
        værktøjMål.set(0, FOD + LYS_FLAMME.højde * 1.35, 0.4);
      },
    },
    atomer: {
      start: () => trinStart('atomer', () => {
        tagVærktøj(null);
        if (scene === 'atomer') atomScene.nulstil();
        else vælgScene('atomer');
      }),
      færdig: () => scene === 'atomer' && atomScene.fase() === 'færdig',
      // "Se det igen" (prøven 1. december 2026): byttene forfra, når de er set. Én knap, ikke én pr. bytte
      get knapper() {
        return scene === 'atomer' && atomScene.fase() !== 'klar' ? [{ id: 'igen', tekst: 'Se det igen', gør: () => { lyd.klik(); atomScene.igen(); } }] : [];
      },
      visMig: () => {
        for (let i = 0; i < 3; i++) vent(i * VIS_O2, () => { if (atomScene.lægNæste()) lyd.proton(); });
      },
    },
    pust: {
      // Prikkerne viser kredsløbet, til man puster: varmen ned, stearinen op i vægen og dampen ind i flammen
      start: () => trinStart('pust', () => {
        tagVærktøj(null);
        bord.t.kredsløb = true;
      }),
      skilte: [{ tekst: 'Orange: varme', punkt: vedVarmen, når: 'gør' }],
      get knapper() {
        return [{ id: 'pust', tekst: 'Pust', gør: () => sluk('pust'), aktiv: () => lysBrænder() && !slukning }];
      },
      færdig: () => {
        const ok = hændelse === 'pust' && !lysBrænder();
        if (ok) bord.t.kredsløb = false;
        return ok;
      },
      visMig: () => sluk('pust'),
    },
  },
  // Kameraet pr. trin (F3): Navnene står i turens data (fokus: 'ske'). Ikke i luppen, og ikke mens scenen skifter
  fokus: (navn) => (scene === 'bord' && trin !== 'atomer' ? FOKUS[navn] : null) ?? null,
  layout: () => kamera({ blødt: true }),
  // Stearinsyre: 100 g giver ca. 280 g CO₂ og 115 g vand, paraffin ca. 310 g og 135 g (docs/fakta-ild.md, afsnit 3)
  slutTekst: () => 'Et lys på 100 gram bliver til ca. 300 gram CO₂ og over 100 gram vand. Resten af vægten kom fra oxygenet i luften.',
  veje: [
    { tekst: 'Leg med flammen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    // Ild 2 siger det samme som kortet ildGul og mere (plan-ild-2.md afsnit 1, B17)
    { tur: 'ild2', gør: () => startTur2() },
    { tur: 'ild3', gør: () => startTur3() },
    // Knaldgassens tur med måleren (brudt og dannet)
    { tekst: 'Se, hvor varmen kommer fra', tur: 'knaldgas', gør: () => knaldTur() },
  ],
  slut: () => {
    trin = null;
    rydTimere();
    bord.t.kredsløb = false;
    visStyring();
    panelTegnet = '';
    panel();
  },
};

// ---------- Turen "Flammens form og farve" (Ild 2) ----------
// Skiltene: samme ord som trinets gør ("Hold skeen ind i den gule del", "Mere luft" ved luftringen)
const vedGul = (v) => bord.gruppe.localToWorld(v.set(0, FOD + LYS_FLAMME.højde * 0.62, 0));
const vedRingen = (v) => bord.luftring.getWorldPosition(v);
// Luftens prikker (Ild 2, trin 3 og 4, LUFT_BANE i js/ild/bord.js): den kolde luft ude til venstre for lyset og den varme
// gas over flammens spids
const vedKoldLuft = (v) => bord.gruppe.localToWorld(v.set(-1.5, -0.35, 0));
const vedVarmGas = (v) => bord.gruppe.localToWorld(v.set(0.3, FOD + 3.05, 0));

// Ild 2, trin 3: luftens prikker kommer frem (en knap i linjen eller et tryk på flammen)
function visLuften() {
  if (flamme !== 'lys' || bord.t.luftstrøm) return;
  lyd.klik();
  bord.t.luftstrøm = true;
}

// Ild 2, trin 4: NASA's foto af en flamme på Jorden og i vægtløshed, stort (Gådernes fotovisning, man kan zoome)
function visFoto() {
  lyd.klik();
  visStorFoto({
    lille: new URL('ild/rumflamme-lille.jpg', BILLEDER).href,
    stor: new URL('ild/rumflamme.jpg', BILLEDER).href,
    ...RUMFOTO,
    vært: 'ild',
  });
}

const DEL_2 = {
  trin: {
    gul: {
      // Et gult stearinlys, og skeen ligger klar
      start: () => trinStart('gul', () => tagVærktøj('ske')),
      skilte: [
        { tekst: 'Skeen', punkt: vedSkeen, når: 'gør' },
        { tekst: 'Den gule del', punkt: vedGul, når: 'gør' },
        { tekst: 'Sod: korn af kulstof', punkt: vedSkeen },
      ],
      // Skeen bliver sort over ca. 1,2 s i den gule del (skeSkridt i js/data/ild.js)
      færdig: () => ske.sod > 0.9,
      visMig: () => {
        if (værktøj !== 'ske') tagVærktøj('ske');
        værktøjMål.set(0, FOD + LYS_FLAMME.højde * 0.6, 0.4);
      },
    },
    luft: {
      // Gasbrænderen med lukket luftring: en gul flamme med sod
      start: () => trinStart('luft', () => {
        tagVærktøj(null);
        luftTrin = 0;
        if (!gas) sætGas(true);
        sætLuftStraks(0);
      }, 'brænder'),
      skilte: [{ tekst: 'Luftringen', punkt: vedRingen, når: 'gør' }],
      get knapper() {
        return [{ id: 'luft', tekst: 'Mere luft', gør: () => mereLuft(), aktiv: () => luftTrin < 3 && gas }];
      },
      // Tre tryk, og flammen er blå (soden glider væk på ca. 1 s, js/flamme.js)
      færdig: () => flamme === 'brænder' && luftTrin >= 3 && bord.brænderFlamme.nu.sod < 0.15,
      visMig: () => nårKlar(() => {
        const fra = luftTrin;
        for (let i = fra; i < 3; i++) {
          vent((i - fra) * (ROLIG ? 300 : 1100), () => {
            if (trin !== 'luft') return;
            mereLuft();
            tegnForløb();
          });
        }
      }),
    },
    op: {
      // Et gult stearinlys på Jorden. Luftens prikker kommer først, når man trykker (scenen afslører ikke svaret)
      start: () => trinStart('op', () => tagVærktøj(null)),
      skilte: () => (bord.t.luftstrøm ? [{ tekst: 'Kold luft', punkt: vedKoldLuft, når: 'altid' }, { tekst: 'Varm gas', punkt: vedVarmGas, når: 'altid' }] : []),
      knapper: [{ id: 'vis-luft', tekst: 'Vis luften', gør: () => visLuften(), aktiv: () => !bord.t.luftstrøm && lysBrænder() }],
      // Prikken med ringen er nået op over spidsen (ca. 5 s efter tryk, js/ild/bord.js)
      færdig: () => bord.t.luftstrøm && (bord.luft.fulgt() >= 1 || bord.luft.ringU() > 0.86),
      visMig: () => { visLuften(); tegnForløb(); },
    },
    rum: {
      // Et gult stearinlys på Jorden med luftens prikker fra trin 3. "Rumstation" slår op og ned fra (og til igen), og
      // under Så kommer "Se NASA's foto ›"
      start: () => trinStart('rum', () => {
        tagVærktøj(null);
        bord.t.luftstrøm = true;
      }),
      skilte: () => (tyngde < 0.5 ? [{ tekst: 'Luften står næsten stille', punkt: vedKoldLuft }] : []),
      get knapper() {
        const k = [{
          id: 'rum',
          tekst: 'Rumstation',
          gør: () => { lyd.klik(); sætTyngde(tyngde > 0.5 ? 0 : 1, true); },
          aktiv: () => lysBrænder(),
          valgt: () => tyngde < 0.5,
        }];
        if (forløbFase() === 'så') k.push({ id: 'foto', tekst: 'Se NASA\'s foto ›', gør: () => visFoto() });
        return k;
      },
      // Halvkuglen er (næsten) færdig efter ca. 3,2 s, og Så kommer 0,7 s efter
      færdig: () => flamme === 'lys' && tyngde < 0.5 && bord.lysFlamme.nu.tyngde < 0.08,
      visMig: () => { if (tyngde > 0.5) sætTyngde(0, true); },
    },
  },
  fokus: DEL.fokus,
  layout: DEL.layout,
  // Vej 2: ionerne kommer fra kemien, som det blå lys (trin 2). Vej 3: luft og kulilte (plan-ild-2.md spørgsmål 4, med
  // et link til kulilte i Molekyler)
  veje: [
    { tekst: 'Leg med flammen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    // Ild 3 (plan-ild-3.md afsnit 4, nr. 9): kortet "Er ild plasma?" står stadig i laboratoriets panel
    { tur: 'ild3', gør: () => startTur3() },
    { tekst: 'Hvorfor skal en gasflamme have luft nok?', hvorfor: 'ildLuftNok' },
  ],
  slut: () => {
    trin = null;
    rydTimere();
    lukStorFoto();
    bord.t.luftstrøm = false;
    visStyring();
    panelTegnet = '';
    panel();
  },
};

// ---------- Turen "Sluk den!" (Ild 3) ----------
// Skiltene: samme ord som trinets gør ("Sæt glasset over lyset", "Luk gashanen på slangen", "Dyp tændstikken i vandet")
const vedGlasset = (v) => { bord.glas.getWorldPosition(v); v.y += 2.2; return v; };
const vedCO2 = (v) => bord.gruppe.localToWorld(v.set(-1.9, 0.4, 0)); // skyen kommer ind fra venstre og synker
const vedHanen = (v) => { bord.hane.getWorldPosition(v); v.y += 0.35; return v; };
const vedVandet = (v) => bord.gruppe.localToWorld(v.set(VAND_X + 0.35, VAND_Y + 0.85, 0.4));

// Ild 3, trin 1: "Prøv med CO₂". Glasset løftes tilbage ved siden af lyset, en sky af CO₂ strømmer ind fra venstre, og
// lyset tænder igen, før skyen når det. Klodsen tegner kun linjen om ved et tryk, så skiltet og knappen afhænger ikke af
// noget, der først sker bagefter
function prøvCO2() {
  if (co2Venter || slukning) return;
  lyd.klik();
  co2Venter = co2Prøvet = true;
  bord.t.glasMål = 0;
  bord.co2Sky(1.1);
  vent(ROLIG ? 0 : 450, () => {
    if (trin !== 'glas') return;
    if (!lysBrænder()) { bord.lysFlamme.straks({ lys: 1, bøj: 0 }); lyd.tændes(); }
    // (som sluk('co2'), men skyen er allerede på vej)
    slukning = { slags: 'co2', t: 0, sket: false };
    hændelse = 'co2';
    co2Venter = false;
  });
}

// Ild 3, trin 4: gryden (js/ild/gryde.js, plan-ild-3.md afsnit 3b). Vandets tre dele starter én gang, når gættet er
// givet (eller man er gået i gang), for alle og uden en knap til det. Så kan låget lægges på. Under Så slukker kogepladen
function grydeTrin() {
  const f = forløbFase();
  if (f && f !== 'gæt' && gryde.vandDel() === 0) gryde.startVand();
  if (gryde.t.vandSet && !vandKlar) {
    vandKlar = true;
    if (lågEfterVand) lægLåg();
    tegnForløb(); // (knappen "Læg låget på" kan bruges nu)
  }
  if (f === 'så' && gryde.t.pladeMål > 0) gryde.t.pladeMål = 0;
}
function grydeSkift() {
  const del = gryde.vandDel();
  if (del === 0) return '';
  if (del < 4) return VAND_DELE[del - 1];
  if (gryde.t.lågMål === 0) return 'Nu med et låg';
  if (gryde.brænder()) return 'Låget lukker for luften …';
  if (gryde.t.pladeMål > 0) return 'Ilden gik ud';
  return gryde.t.plade > 0.05 ? 'Kogepladen slukkes …' : 'Kogepladen: slukket';
}
function lægLåg() {
  if (!gryde.t.vandSet || gryde.t.lågMål > 0) return;
  lyd.klik();
  gryde.lægLåg();
}
// Kortet med rådene: under Så i trin 4, til man går videre
function tegnRåd() {
  const vis = trin === 'gryde' && scene === 'bord' && forløbFase() === 'så';
  if (vis === rådTegnet) return;
  rådTegnet = vis;
  const el = $('ildRåd');
  el.hidden = !vis;
  el.classList.remove('ny');
  if (vis) {
    void el.offsetWidth;
    el.classList.add('ny');
  }
}
const vedLåget = (v) => { gryde.låg.getWorldPosition(v); v.y += 1.45; return v; };

const DEL_3 = {
  trin: {
    glas: {
      // Et tændt stearinlys, og glasset står på bordet ved siden af (scenen afslører ikke svaret)
      start: () => trinStart('glas', () => {
        tagVærktøj(null);
        bord.t.glasVed = true;
      }),
      skilte: () => [
        { tekst: 'Glasset', punkt: vedGlasset, når: 'gør' },
        ...(co2Prøvet ? [{ tekst: 'CO₂ (tegnet: den er usynlig)', punkt: vedCO2 }] : []),
      ],
      get knapper() {
        const k = [{ id: 'glas', tekst: 'Glas', gør: () => sluk('glas'), aktiv: () => bord.t.glasMål === 0 && lysBrænder() }];
        if (forløbFase() === 'så') k.push({ id: 'co2', tekst: 'Prøv med CO₂', gør: () => prøvCO2() });
        return k;
      },
      // Flammen er gået ud under glasset (ca. 3,3 s, GLAS_SLUK i slukningen)
      færdig: () => bord.t.glasMål > 0 && !co2Prøvet && !lysBrænder(),
      visMig: () => { if (bord.t.glasMål === 0) sluk('glas'); },
    },
    gas: {
      // Gasbrænderen med en blå flamme (luftringen helt åben) og gashanen åben
      start: () => trinStart('gas', () => {
        tagVærktøj(null);
        sætLuftStraks(1);
        luftTrin = 3;
        if (!gas) {
          gas = true;
          bord.t.hane = bord.t.haneMål = 0;
          bord.brænderFlamme.straks({ lys: 1 });
          gasKontakt.sæt(true);
        }
      }, 'brænder'),
      skilte: [{ tekst: 'Gashanen', punkt: vedHanen, når: 'gør' }],
      // Under Så kan hanen åbnes igen (og lukkes igen), så man kan se det en gang til
      get knapper() {
        if (forløbFase() === 'så') return [{ id: 'hane', tekst: gas ? 'Luk gashanen' : 'Åbn gashanen', gør: () => sætGas(!gas) }];
        return [{ id: 'hane', tekst: 'Luk gashanen', gør: () => sætGas(false), aktiv: () => gas }];
      },
      færdig: () => flamme === 'brænder' && !gas && !brænderBrænder(),
      visMig: () => { if (gas) sætGas(false); },
    },
    vand: {
      // Et tændt stearinlys, glasset med vand ved siden af og en tændt tændstik
      start: () => trinStart('vand', () => tagVærktøj('tændstik')),
      skilte: [{ tekst: 'Tændstikken', punkt: vedTændstikken, når: 'gør' }, { tekst: 'Vand', punkt: vedVandet, når: 'altid' }],
      get knapper() {
        // (klodsen tegner kun linjen om ved et tryk: Knapperne er aktive, også før tændstikken er taget frem)
        if (forløbFase() === 'så') return [{ id: 'ny', tekst: 'Ny tændstik', gør: () => { lyd.klik(); tagVærktøj('tændstik'); } }];
        return [{ id: 'dyp', tekst: 'Dyp i vandet', gør: () => { if (værktøj !== 'tændstik') tagVærktøj('tændstik'); dypNed(); }, aktiv: () => !(værktøj === 'tændstik' && !tændstikTændt) }];
      },
      færdig: () => hændelse === 'vandTændstik' && !tændstikTændt && !bord.tændstikFlamme.brænder(),
      visMig: () => {
        if (værktøj !== 'tændstik') tagVærktøj('tændstik');
        dypNed();
      },
    },
    gryde: {
      // Kogepladen, gryden med olie, der brænder, og låget ved siden af (scenen afslører ikke svaret)
      start: () => trinStart('gryde', () => {
        tagVærktøj(null);
        gryde.nulstil();
        vandKlar = lågEfterVand = false;
      }, 'gryde'),
      skilte: [{ tekst: 'Låget', punkt: vedLåget, når: 'gør' }],
      // Ingen knap til vandet (det vises, det trykkes ikke frem), og intet "Løft låget" under Så (låget bliver på)
      get knapper() {
        if (forløbFase() === 'så') return [];
        return [{ id: 'låg', tekst: 'Læg låget på', gør: () => lægLåg(), aktiv: () => gryde.t.vandSet && gryde.t.lågMål === 0 }];
      },
      mærke: false, // roligt: intet "✓" i trinet (fakta-ild.md afsnit 13)
      færdig: () => gryde.t.lågMål > 0 && !gryde.brænder(),
      // "Næste ›": Er vandet ikke vist, vises det først, og så lægges låget på. Under vandet springer det til låget
      visMig: () => {
        if (gryde.vandDel() === 0) { lågEfterVand = true; gryde.startVand(); return; }
        if (!gryde.t.vandSet) { gryde.springVand(); vent(ROLIG ? 0 : 450, () => lægLåg()); return; }
        lægLåg();
      },
    },
  },
  fokus: DEL.fokus,
  layout: DEL.layout,
  // Vej 2: kortet "Hvad må man ikke slukke med vand?" (plan-ild-3.md afsnit 4, nr. 8)
  veje: [
    { tekst: 'Leg med flammen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    { tur: 'knaldgas', gør: () => knaldTur() },
    { tekst: 'Hvad må man ikke slukke med vand?', hvorfor: 'ildVand' },
  ],
  slut: () => {
    trin = null;
    tur3 = false;
    co2Prøvet = co2Venter = false;
    trekantTegnet = '';
    $('ildTrekant').setAttribute('hidden', '');
    rådTegnet = vandKlar = lågEfterVand = false;
    $('ildRåd').hidden = true;
    if (flamme === 'gryde') vælgFlamme('lys');
    rydTimere();
    bord.t.glasVed = false;
    bord.t.glas = bord.t.glasMål = 0;
    visStyring();
    panelTegnet = '';
    panel();
  },
};

// ---------- Introturens dør (js/introtur.js, docs/kode/introtur.md) ----------
// Mørkt, og så tændes stearinlysets flamme (tændes: sekunder inde i scenen). Rummets faste lys er skruet ned til RUM_INTRO, så det er flammen,
// der lyser på bordet. Bordet fra Blender regner selv sit rum og er mørkt i forvejen. Begge borde har de samme mål, så kameraets vej passer til dem
const RUM_INTRO = 0.12;
export function tilIntro({ tændes = 1 } = {}) {
  const { scene: rum } = verden;
  const før = { miljø: rum.environmentIntensity, lamper: rum.children.filter((o) => o.isLight).map((o) => [o, o.intensity]) };
  rum.environmentIntensity *= RUM_INTRO;
  for (const [o, styrke] of før.lamper) o.intensity = styrke * RUM_INTRO;
  bord.lysFlamme.straks({ lys: 0 });
  let tændt = false;
  return {
    klar: () => new Promise((klar) => { const se = () => (!aktiv || visning.klar() ? klar() : setTimeout(se, 80)); se(); }), // (bordet fra Blender hentes)
    opdater(dt, t) {
      if (tændt || t < tændes) return;
      tændt = true;
      bord.lysFlamme.sæt({ lys: 1 }, { lys: 2.2 });
      lyd.tændes();
    },
    slut() {
      rum.environmentIntensity = før.miljø;
      for (const [o, styrke] of før.lamper) o.intensity = styrke;
    },
  };
}

// ---------- Til tests (?test) ----------
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    startTur2: () => startTur2(),
    startTur3: () => startTur3(),
    // Ild 3: trekanten ({ vist, sider, ny, hel }), gashanen (0 åben … 1 lukket) og pladserne på skærmen til et tryk
    trekant: () => {
      const el = $('ildTrekant');
      const sider = [...el.querySelectorAll('[data-nr].vist')];
      return { vist: !el.hasAttribute('hidden'), sider: sider.map((x) => x.dataset.side), ny: [...el.querySelectorAll('[data-nr].ny')].map((x) => x.dataset.side), hel: el.classList.contains('hel'), tekst: el.hasAttribute('hidden') ? '' : el.textContent.replace(/\s+/g, ' ').trim() };
    },
    hane: () => ({ hane: bord.t.hane, mål: bord.t.haneMål }),
    // Ild 3, trin 4: gryden (låget, vandets dele, flammerne og kogepladen) og kortet med rådene
    gryde: () => ({ ...gryde.tilstand(), synlig: gryde.gruppe.visible, del: gryde.vandDel(), brænder: gryde.brænder() }),
    blender: () => visning.blender(),
    låg: () => gryde.lægLåg(), // (til billederne: låget på og vandet i gryden, også uden for turen)
    vandIGryden: () => gryde.startVand(),
    råd: () => ($('ildRåd').hidden ? '' : $('ildRåd').textContent),
    vandglas: () => bord.t.vandglas,
    damp: () => bord.damp.levende(),
    påSkærm(hvad) {
      const ting = { glas: bord.glas, hane: bord.hane, tændstik: bord.tændstik, vandglas: bord.vandglas, låg: gryde.låg }[hvad];
      ting.getWorldPosition(tV);
      if (hvad === 'glas') tV.y += 1.5;
      tV.project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (tV.x + 1) / 2 * r.width, y: r.top + (1 - tV.y) / 2 * r.height };
    },
    luftTrin: () => luftTrin,
    luftVist: () => luftVist,
    skift: () => ($('ildSkift').hidden ? '' : $('ildSkift').textContent),
    // Luftens prikker (Ild 2, trin 3 og 4): vist, hvor tit prikken med ringen er nået op, og dens plads i verden
    luft: () => ({ vist: bord.t.luftstrøm, synlig: bord.t.luftstrøm && flamme === 'lys', fulgt: bord.luft.fulgt(), u: bord.luft.ringU(), ring: bord.luft.ringPrik(new THREE.Vector3()).toArray() }),
    visLuften: () => visLuften(),
    // Luftens prik med ringen på skærmen i px (står den inden for scenen hele vejen rundt?)
    prikPåSkærm() {
      bord.luft.ringPrik(tV).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (tV.x + 1) / 2 * r.width, y: r.top + (1 - tV.y) / 2 * r.height };
    },
    // Flammens midte på skærmen i px (et tryk på flammen i Ild 2, trin 3)
    flammePåSkærm() {
      bord.gruppe.localToWorld(tV.set(0, FOD + 1.1, 0)).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (tV.x + 1) / 2 * r.width, y: r.top + (1 - tV.y) / 2 * r.height };
    },
    foto: () => (storFotoÅben() ? { ...storFotoTest(), tekst: document.querySelector('#ild .gaade-storfoto-tekst')?.textContent ?? '' } : null),
    // Luftringens plads på skærmen i px (et tryk på den i Ild 2, trin 2)
    ringPåSkærm() {
      bord.luftring.getWorldPosition(tV).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + (tV.x + 1) / 2 * r.width, y: r.top + (1 - tV.y) / 2 * r.height };
    },
    knaldgas: knaldTest(),
    vis: (id) => vis(id),
    scene: () => scene,
    trin: () => trin,
    kredsløb: () => bord.t.kredsløb,
    tæller: () => ($('ildTæller').hidden ? '' : $('ildTæller').textContent),
    tilstand: () => ({
      scene, flamme, værktøj, tyngde, luft, gas, tændstikTændt, hændelse,
      lysBrænder: lysBrænder(), brænderBrænder: brænderBrænder(), løber: Boolean(løber), glas: bord.t.glasMål, glasNu: bord.t.glas,
      ske: { ...ske }, røg: bord.røg.levende(), co2: bord.co2.levende(), synlig: bord.gruppe.visible,
    }),
    lysFlamme: () => bord.lysFlamme.tilstand(),
    brænderFlamme: () => bord.brænderFlamme.tilstand(),
    panel: () => ({ titel: $('ildTitel').textContent, tekst: $('ildTekst').textContent, tal: [...$('ildTal').querySelectorAll('div')].map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]) }),
    vælgFlamme: (id) => vælgFlamme(id),
    vælgVærktøj: (id) => vælgVærktøj(id),
    vælgScene: (id) => vælgScene(id, { straks: true }),
    sluk: (s) => sluk(s),
    tændSelv: () => tændSelv(),
    sætLuft: (x) => sætLuft(x),
    sætTyngde: (t) => sætTyngde(t),
    sætGas: (g) => sætGas(g),
    // Flytter værktøjet straks (uden at glide)
    flytVærktøj(x, y, z = 0.4) {
      værktøjMål.set(x, y, z);
      (værktøj === 'tændstik' ? bord.tændstik : bord.ske).position.copy(værktøjMål);
    },
    vægen: () => VÆGE.toArray(),
    // Skeens kasse på skærmen i px (forloeb-plads: Skeen skal fylde mindst en tredjedel af scenens højde i trin 2)
    skePåSkærm() {
      const kasse = new THREE.Box3().setFromObject(bord.ske);
      const xs = [], ys = [];
      for (let i = 0; i < 8; i++) {
        tV.set(i & 1 ? kasse.max.x : kasse.min.x, i & 2 ? kasse.max.y : kasse.min.y, i & 4 ? kasse.max.z : kasse.min.z).project(verden.kamera);
        xs.push((tV.x + 1) / 2 * innerWidth);
        ys.push((1 - tV.y) / 2 * innerHeight);
      }
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), synlig: bord.ske.visible };
    },
    fokusKører: () => fokusKører(),
    atomer: {
      lægNæste: () => atomScene.lægNæste(),
      fase: () => atomScene.fase(),
      lagt: () => atomScene.lagt(),
      tal: () => atomScene.tal(),
      molekyler: () => atomScene.molekyler(),
      navne: () => atomScene.navne(),
      byt: () => atomScene.byt(),
      igen: () => atomScene.igen(),
    },
    pause: () => pause.tilstand,
    sætPause: (t) => pause.sæt(t),
    opdateres: () => verden.opdateringer.has(opdater),
    // Spoler tiden frem i små skridt (som på en skærm med 20 billeder i sekundet)
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05, 0);
    },
  };
}
