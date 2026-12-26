// Begyndelsen (#begyndelsen, L5): en egen del i verdenen Liv. Turen "Begyndelsen" (forløb 5, drejebogen i
// docs/drejebog-liv.md, afsnit 4) og laboratoriet "Leg frit: kolben og trappen". Teksterne står i
// js/data/forloeb/begyndelsen.js og js/data/liv/begyndelsen.js, tegningerne i js/liv/begyndelsen.js.
// Fem scener: Forsøget (Millers hele opstilling, hvor man tænder varmen og gnisten og spoler en uge, i laboratoriet og som turens indgang), Millers kolbe (lyn i tre gasser over vand, og den nye luft med kalk), boblerne af fedtstof (hinden), et RNA,
// der næsten kopierer sig selv, og trappen med fem trin, hvor det øverste ikke kan nås.
// Efter turen er laboratoriet altid fremme: Venstre panel vælger scenen og styrer den, højre panel viser forsøget bag.
// Et kort tryk i scenen gør scenens handling (et lyn, et dryp, kopiér) eller vælger et trin på trappen.

import * as THREE from 'three';
import { verden, sætVindue, passerTilBoks, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { rydBeskeder } from './beskeder.js';
import { lukHvorfor } from './lag.js';
import { lavKontakt } from './kontakt.js';
import { øvelse, skiftPanel } from './paneler.js';
import { tagVentForløb } from './gaa.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, lavTurKnap, tegnForløb, visFærdig, lukFærdig, færdigInfo } from './forloeb.js';
import { HVORFOR } from './data/hvorfor.js';
import { BEGYNDELSEN } from './data/forloeb/begyndelsen.js';
import { LYN_FULD, kolbeFarve, aminosyrer, RNA_START, RNA_FEJL_TUR, RNA_PAR, lavRnaKopi, TRAPPEN, KOLBE_PANEL, BOBLE_PANEL, RNA_PANEL, TRAPPE_PANEL, BEG_KORT, GAS_NAVN, LYN_SKILT, OPSTILLING_NAVN, OPSTILLING_PANEL, OPSTILLING_ÅR, UGE_DAGE, UGE_MÆRKE, UGE_SLUT } from './data/liv/begyndelsen.js';
import { lavBegyndelsenTegning } from './liv/begyndelsen.js';
import { lavHentModel } from './blender/hent.js';
import { visSti } from './sti.js';

const $ = (id) => document.getElementById(id);
const SCENER = ['opstilling', 'kolbe', 'hinde', 'rna', 'trappe'];
// Bordet, stativet og apparaterne i Forsøget fra Blender (js/liv/opstilling-blender.js): kun med ?miller=blender, til I har set det
const VIL_HAVE = new URLSearchParams(location.search).get('miller') === 'blender';
const TONING = 260; // ms for hver halvdel af toningen mellem to scener (stilguiden A10)
// Turens indgang (sekunder på scenens ur, dt): Hele opstillingen står stille til glid, så glider billedet ind i den store kolbe til fremme.
// Fra mørk toner det ud, og ved skift er scenen Kolben (og toner ind igen). Næsten fire sekunder i alt
const INDGANG = { glid: 1.1, fremme: 3.9, mørk: 3.5, skift: 3.8 };
const VIS_LYN = ROLIG ? 120 : 380; // ms mellem lynene, når "Næste ›" viser handlingen
// Nøglen midt under tegningen: hvad prikkerne og kuglerne er. I kolben står den kun i laboratoriet (i turen har gasserne
// skilte, plan-begyndelsen-lyn.md afsnit 2)
const NØGLE = {
  opstilling: '',
  miller: 'Metan (CH₄) · ammoniak (NH₃) · hydrogen (H₂) · og damp fra vandet',
  co2: 'Kuldioxid (CO₂) · nitrogen (N₂) · og damp fra vandet',
  hinde: 'Blå hoveder kan lide vand · gule haler skyr det',
  rna: 'Øverst RNA\'et · nederst kopien · orange ring: en fejl',
  trappe: '✓ nået · ½ halvvejs · ? ingen har nået det',
};

let tegning = null;
let aktiv = false;
let scene = 'kolbe';
let trin = null; // turens trin, mens den kører
let indgang = null; // turens indgang, mens den kører: { t, ud } (ud: sprunget over, billedet toner over til Kolben)
let lysnOm = 0; // billeder, til toningen må gå væk efter indgangen (Kolbens første billede laver shaderne og kan tage tid)
let skalIndgang = false; // turen er lige startet: Trin 1 begynder med indgangen ("‹" og prikkerne viser den ikke igen)
let timere = [];
let toningTimer = null;
let skiftNr = 0;
const kolbe = { luft: 'miller', kalk: false, lyn: 0, skiftet: false };
let kalkKontakt = null;
let varmeKontakt = null;
let gnistKontakt = null;
let model = null; // hentningen af det, der kommer fra Blender (js/blender/hent.js)
let del = null; // den del af opstillingen, panelet fortæller om (hav, luft, lyn, regn, eller efter og uden, når ugen er gået)
const skilte = new Map(); // id → skiltet (en knap) i scenen
let skilteUr = 0;
let vindueMål = null; // scenens plads på skærmen (måles fire gange i sekundet)
const stråle = new THREE.Raycaster();

const vent = (ms, f) => timere.push(setTimeout(f, ms));
function rydTimere() {
  for (const t of timere) clearTimeout(t);
  timere = [];
}

export function lav() {
  lavTurKnap($('begyndelsen'), [BEGYNDELSEN], () => startTur());
  tegning = lavBegyndelsenTegning();
  tegning.gruppe.visible = false;
  verden.scene.add(tegning.gruppe);
  const toning = document.createElement('div');
  toning.className = 'fl-toning';
  toning.id = 'begToning';
  $('begyndelsenVindue').append(toning);

  for (const b of document.querySelectorAll('[data-beg-scene]')) {
    b.addEventListener('click', () => { lyd.klik(); vælgScene(b.dataset.begScene); });
  }
  $('begLyn').addEventListener('click', () => lyn());
  for (const b of document.querySelectorAll('[data-beg-luft]')) {
    b.addEventListener('click', () => { lyd.klik(); nyKolbe(b.dataset.begLuft, kolbe.kalk); });
  }
  lavOpstillingen();
  kalkKontakt = lavKontakt($('begKalk'));
  kalkKontakt.knap.addEventListener('click', () => {
    if (kolbe.luft !== 'co2') return;
    lyd.klik();
    nyKolbe('co2', !kolbe.kalk);
  });
  $('begKolbeForfra').addEventListener('click', () => { lyd.klik(); nyKolbe(kolbe.luft, kolbe.kalk); });
  $('begDryp').addEventListener('click', () => dryp());
  $('begHindeForfra').addEventListener('click', () => { lyd.klik(); tegning.hinde.nulstil(); visStyring(); });
  $('begKopier').addEventListener('click', () => kopiér());
  $('begRnaForfra').addEventListener('click', () => { lyd.klik(); tegning.rna.nulstil(); visStyring(); panel(); });
  $('begyndelsenHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpBegyndelsen').classList.remove('skjult'); });
  // Et tryk i turens linje under indgangen (før klodsen får det): "Næste ›" springer kun indgangen over, så gættet stadig venter. Et gæt
  // tæller og springer også over. Lyn klarer lyn() selv
  $('begyndelsen').addEventListener('click', (h) => {
    if (!indgang) return;
    const b = h.target.closest?.('.fl-næste, .fl-gæt');
    if (!b) return;
    if (b.matches('.fl-næste')) { h.stopPropagation(); lyd.klik(); }
    springIndgang();
  }, true);
  $('begHjælpTur').addEventListener('click', () => {
    lyd.klik();
    $('hjælpBegyndelsen').classList.add('skjult');
    startTur();
  });
  lavTryk();
}

export function start() {
  aktiv = true;
  sætVindue($('begyndelsenVindue'));
  verden.styring.autoRotate = false;
  begrænsDrejning({ vandret: 0.55, lodret: 0.3 });
  verden.opdateringer.add(opdater);
  tegning.gruppe.visible = true;
  nyKolbe('miller', false, true);
  tegning.opstilling.nulstil();
  vælgDel(null);
  tegning.hinde.nulstil();
  tegning.rna.nulstil();
  tegning.trappe.nulstil();
  // Turen starter af sig selv første gang, og når man kommer fra dens link, "Din fremgang" eller tur 4 i Liv
  const tur = tagVentForløb([BEGYNDELSEN.id]) || starterSelv(BEGYNDELSEN);
  if (tur) trin = 'kolbe'; // (så scenen ikke når at vise laboratoriets skilte eller hente bordet)
  vælgScene(tur && ROLIG ? 'kolbe' : 'opstilling', { straks: true });
  if (tur) startTur();
}

export function stop() {
  slutIndgang(); // før klodsen stopper, så DEL.slut ikke åbner Forsøget
  lysIgen();
  stopForløb(); // kalder DEL.slut
  aktiv = false;
  model?.luk();
  rydTimere();
  clearTimeout(toningTimer);
  $('begToning').classList.remove('mørk');
  verden.opdateringer.delete(opdater);
  tegning.gruppe.visible = false;
  begrænsDrejning(null);
  $('hjælpBegyndelsen').classList.add('skjult');
  øvelse('begyndelsen', false);
  lukFærdig();
}

function opdater(dt, tid) {
  // Mens Forsøgets bord hentes, står tiden stille, så dampen og ugen først går, når de kan ses
  if (scene === 'opstilling' && !fremme()) dt = 0;
  const spolte = tegning.opstilling.spoler();
  tegning.opdater(dt, tid);
  if (lysnOm && !--lysnOm) lysIgen();
  if (indgang && scene === 'opstilling') kørIndgang(dt);
  if (scene === 'opstilling') {
    if (spolte && !tegning.opstilling.spoler()) ugeSlut();
    tegnDag();
    tegnSkilte(dt);
  }
  øvelse('begyndelsen', scene === 'opstilling' && tegning.opstilling.spoler());
  // Skiltet ved lynets stykker og det nye stof skifter: Klodsen tegner skiltene om
  const lynSkilt = tegning.kolbe.skilt()?.slags ?? '';
  if (lynSkilt !== sidsteLynSkilt) {
    sidsteLynSkilt = lynSkilt;
    if (kørerForløb()) tegnForløb();
  }
  // Kopien er færdig, eller boblerne har samlet sig: knapperne til venstre skifter
  const nu = `${scene}${tegning.hinde.fase()}${tegning.rna.kopierer()}${tegning.rna.færdig()}${tegning.opstilling.spoler()}`;
  if (nu !== styret) visStyring();
}
let styret = ''; // det, venstre panel sidst blev tegnet efter
let sidsteLynSkilt = '';

// ---------- Scenerne ----------
// Skifter scene. Billedet toner kort ud og ind, og scenen sættes op, når det er mørkt (straks: uden toning).
// hop: Kameraet står på plads med det samme i stedet for at zoome derhen
function vælgScene(id, { straks = false, opsæt = null, hop = false } = {}) {
  if (!SCENER.includes(id)) return;
  const nr = ++skiftNr;
  clearTimeout(toningTimer);
  const toning = $('begToning');
  const gør = () => {
    scene = id;
    tegning.vis(id);
    hentBordet();
    if (id === 'trappe' && !trin) tegning.trappe.vælg(-1);
    lukFærdig();
    visOpstillingen();
    opsæt?.();
    kamera();
    if (hop) stilKamera([0, 0, 0], afstandTil(...tegning.kasse(id)));
    visStyring();
    panel();
    toning.classList.remove('mørk');
  };
  if (straks || ROLIG || id === scene) return gør();
  toning.classList.add('mørk');
  toningTimer = setTimeout(() => { if (nr === skiftNr && aktiv) gør(); }, TONING);
}

// Kameraet står forfra og lidt over, og scenens kasse passer i billedet
function kamera() {
  if (indgang && scene === 'opstilling') return tegnIndgang(); // (også når linjen giver scenen en ny størrelse)
  const { kamera: k, styring } = verden;
  const [b, h] = scene === 'opstilling' && verden.hul?.height < 430 ? tegning.opstilling.kasseLav : tegning.kasse(scene);
  const d = Math.max(k.position.distanceTo(styring.target), 10);
  styring.target.set(0, 0, 0);
  k.position.set(0, d * 0.16, d);
  passerTilBoks(b, h);
}

// Den afstand, hvor en kasse passer i scenen (passerTilBoks uden zoomet), og kameraet lige dér, forfra og lidt over som i kamera()
function afstandTil(b, h) {
  passerTilBoks(b, h);
  const d = verden.målAfstand;
  verden.målAfstand = null;
  return d;
}
function stilKamera([x, y, z], afstand) {
  const { kamera: k, styring } = verden;
  verden.målAfstand = null;
  styring.target.set(x, y, z);
  k.position.set(0, 0.16, 1).setLength(afstand).add(styring.target);
}

// ---------- Turens indgang (Miller PR 3) ----------
// Trin 1 begynder med hele opstillingen i gang, og så glider billedet ind i den store kolbe. Til sidst står kolben præcis, hvor Kolbens
// kolbe står bagefter (de er lige store), så toningen skifter indholdet og ikke stedet. Uret er dt: Pause virker, og et langsomt billede
// springer intet over. Med "reducer bevægelse" begynder turen i Kolben.
// Bordet er det, der er på (det enkle, eller Blenders, hvis laboratoriet har hentet det): Turen venter ikke på en hentning.
function startIndgang() {
  indgang = { t: 0, ud: false };
  verden.styring.enabled = false; // (et træk drejer ikke kameraet, mens det glider)
  $('begyndelsen').classList.add('indgang'); // (style.css skjuler Kolbens skilte så længe)
  nyKolbe('miller', false);
  vælgScene('opstilling', { opsæt: () => tegning.opstilling.iGang() });
}
function kørIndgang(dt) {
  if (indgang.ud) return;
  indgang.t += dt;
  if (indgang.t >= INDGANG.skift) {
    $('begToning').style.opacity = '1';
    tilKolben(true);
    lysnOm = 2;
    return;
  }
  tegnIndgang();
}
function tegnIndgang() {
  const { t, ud } = indgang;
  const o = tegning.opstilling;
  const fra = afstandTil(...(verden.hul?.height < 430 ? o.kasseLav : o.kasse));
  const til = afstandTil(...tegning.kasse('kolbe'));
  const s = THREE.MathUtils.smootherstep(t, INDGANG.glid, INDGANG.fremme);
  const d = fra * (til / fra) ** s;
  // Målet følger afstanden, så kolben glider lige ind mod sin plads
  const k = fra === til ? s : (fra - d) / (fra - til);
  const [x, y] = o.kolbeMidte;
  stilKamera([x * k, (y - tegning.kolbe.gruppe.position.y) * k, 0], d);
  if (ud) return;
  const toning = $('begToning');
  toning.style.transition = 'none';
  toning.style.opacity = String(THREE.MathUtils.clamp((t - INDGANG.mørk) / (INDGANG.skift - INDGANG.mørk), 0, 1));
}
// Rydder op efter indgangen (også midt i den: "Udforsk selv ›", en anden skærm eller et andet trin)
function slutIndgang() {
  if (!indgang) return;
  indgang = null;
  verden.styring.enabled = true;
  $('begyndelsen').classList.remove('indgang');
  tegning.opstilling.nulstil();
}
// Toningen er CSS'ens igen (den toner blødt videre fra det, den nåede til)
function lysIgen() {
  lysnOm = 0;
  $('begToning').style.transition = $('begToning').style.opacity = '';
}
const tilKolben = (straks) => vælgScene('kolbe', { straks, hop: true, opsæt: slutIndgang });
function springStraks() {
  lysIgen();
  tilKolben(true);
}
// "Næste ›", et gæt eller et tryk i scenen
function springIndgang() {
  if (!indgang || indgang.ud) return;
  indgang.ud = true;
  lysIgen();
  tilKolben(false);
}

// ---------- Forsøget: Millers opstilling ----------
// Bordet fra Blender hentes, første gang scenen åbnes. Imens står der ingenting. Kommer det ikke, står det enkle bord der i stedet
const fremme = () => !model || trin || scene !== 'opstilling' || model.klar();
function hentBordet() {
  if (!VIL_HAVE) return;
  model?.luk();
  if (scene !== 'opstilling' || trin) return;
  model ??= lavHentModel({
    hent: () => import('./liv/opstilling-blender.js').then((m) => m.hentPynt()),
    klæd: (p) => p.klæd(tegning.opstilling.dele),
    vis: () => visOpstillingen(),
    gruppe: tegning.opstilling.gruppe,
    aktiv: () => aktiv && scene === 'opstilling' && !trin,
    tekst: 'Henter forsøget …',
    navn: 'Opstillingen',
  });
  model.åbn();
}

function lavOpstillingen() {
  varmeKontakt = lavKontakt($('begVarme'));
  gnistKontakt = lavKontakt($('begGnist'));
  varmeKontakt.knap.addEventListener('click', () => { lyd.klik(); tegning.opstilling.sætVarme(!varmeKontakt.til); visStyring(); });
  gnistKontakt.knap.addEventListener('click', () => {
    if (gnistKontakt.til) lyd.klik();
    else lyd.elektron();
    tegning.opstilling.sætGnist(!gnistKontakt.til);
    visStyring();
  });
  $('begUge').addEventListener('click', () => spolUge());
  $('begUgeForfra').addEventListener('click', () => {
    lyd.klik();
    lukFærdig();
    tegning.opstilling.forfra();
    vælgDel(null);
    visStyring();
  });
  $('begKig').addEventListener('click', () => {
    lyd.klik();
    vælgScene('kolbe');
  });
  for (const id of tegning.opstilling.skilte) {
    const b = document.createElement('button');
    b.className = `beg-skilt${tegning.opstilling.side(id) < 0 ? ' til-venstre' : ''}`;
    b.dataset.begDel = id;
    b.textContent = OPSTILLING_NAVN[id];
    b.addEventListener('click', () => { lyd.klik(); vælgDel(id, true); });
    $('begSkilte').append(b);
    skilte.set(id, b);
  }
}

function spolUge() {
  if (tegning.opstilling.spoler()) return;
  lyd.klik();
  lukFærdig();
  tegning.opstilling.spolUge();
  if (del === 'efter' || del === 'uden') del = null;
  visStyring();
  panel();
}

// Ugen er gået: Med gnist er der aminosyrer, uden er vandet klart (et kontrolforsøg, man selv har lavet)
function ugeSlut() {
  const gnist = tegning.opstilling.tilstand().gnistDage > 0;
  if (gnist) {
    lyd.proton();
    visFærdig($('begyndelsen'), { titel: UGE_MÆRKE });
  }
  vælgDel(gnist ? 'efter' : 'uden');
  visStyring();
}

// Panelet fortæller om en del. Er panelet foldet, når man selv trykker på et skilt eller glasset, kommer det frem
function vælgDel(id, trykket = false) {
  del = id;
  for (const [k, b] of skilte) {
    b.classList.toggle('valgt', k === id);
    b.setAttribute('aria-pressed', String(k === id));
  }
  panel();
  const s = $('begyndelsen').classList;
  if (trykket && s.contains('skjul-højre') && !s.contains('kun-grafik')) skiftPanel('begyndelsen', 'højre');
}

// Skiltene og dagene ses kun i Forsøget
function visOpstillingen() {
  const ses = scene === 'opstilling' && !trin && fremme();
  tegning.opstilling.vis(fremme());
  $('begSkilte').hidden = $('begDag').hidden = !ses;
  vindueMål = null;
  if (ses) {
    tegnDag();
    tegnSkilte(0);
  }
}

// Dagene øverst i scenen: står der fra ugen begynder, og bliver stående med det, der kom ud af den
let vistDag = '';
function tegnDag() {
  const o = tegning.opstilling;
  const dag = Math.min(UGE_DAGE, Math.floor(o.dag() + 1e-6));
  const slut = !o.spoler() && dag === UGE_DAGE;
  const nu = `${dag}${o.spoler()}${slut}`;
  if (nu === vistDag) return;
  vistDag = nu;
  $('begDag').classList.toggle('tom', !o.spoler() && dag === 0);
  $('begDagNr').textContent = `Dag ${dag} af ${UGE_DAGE}`;
  $('begDagSlut').textContent = slut ? (o.tilstand().gnistDage > 0 ? UGE_SLUT.efter : UGE_SLUT.uden) : '';
  [...$('begDagPrikker').children].forEach((p, i) => p.classList.toggle('til', i < dag));
}

const tS = new THREE.Vector3();
function tegnSkilte(dt) {
  if ($('begSkilte').hidden) return;
  skilteUr -= dt;
  if (!vindueMål || skilteUr <= 0) {
    skilteUr = 0.25;
    const v = $('begyndelsenVindue').getBoundingClientRect();
    const l = verden.renderer.domElement.getBoundingClientRect();
    vindueMål = { x: v.left - l.left, y: v.top - l.top, b: v.width, h: v.height, lb: l.width, lh: l.height };
    for (const s of skilte.values()) s.mål = [s.offsetWidth, s.offsetHeight];
  }
  const m = vindueMål;
  verden.kamera.updateMatrixWorld();
  for (const [id, s] of skilte) {
    tegning.opstilling.punkt(id, tS).project(verden.kamera);
    const [b, h] = s.mål;
    const px = ((tS.x + 1) / 2) * m.lb - m.x;
    const py = ((1 - tS.y) / 2) * m.lh - m.y;
    const x = Math.round(THREE.MathUtils.clamp(tegning.opstilling.side(id) > 0 ? px : px - b, 6, Math.max(6, m.b - b - 6)));
    const y = Math.round(THREE.MathUtils.clamp(py - h / 2, 6, Math.max(6, m.h - h - 6)));
    const til = `translate(${x}px, ${y}px)`;
    if (s.style.transform !== til) s.style.transform = til;
  }
}

// ---------- Kolben ----------
function nyKolbe(luft, kalk, straks = false) {
  kolbe.luft = luft;
  kolbe.kalk = luft === 'co2' && kalk;
  kolbe.lyn = 0;
  tegning.kolbe.sætLuft(luft);
  tegning.kolbe.sætKalk(kolbe.kalk);
  tegning.kolbe.sætFarve(0, true);
  visStyring();
  panel();
  if (!straks) nøgle();
}

function lyn() {
  if (indgang) springStraks(); // (knappen i linjen under indgangen: Lynet kommer med det samme)
  if (scene !== 'kolbe') return;
  kolbe.lyn++;
  lyd.elektron();
  // Rammer lynet et molekyle metan og et ammoniak, farves vandet først, når det nye stof når ned i det
  tegning.kolbe.lyn(kolbeFarve(kolbe.luft, kolbe.kalk, kolbe.lyn));
  panel();
}

// ---------- Hinden og RNA'et ----------
function dryp() {
  if (scene !== 'hinde' || !tegning.hinde.dryp()) return;
  lyd.proton();
  visStyring();
}

// I turen bliver bogstav 8 forkert (fast), i laboratoriet tilfældigt med QT45's 94,1 % rigtige
function kopiér(hurtig = 1) {
  if (scene !== 'rna' || tegning.rna.kopierer() || tegning.rna.færdig()) return;
  lyd.proton();
  tegning.rna.kopiér(lavRnaKopi(RNA_START, trin ? { fejl: RNA_FEJL_TUR } : {}), hurtig);
  visStyring();
}

// ---------- Trappen ----------
function prøvTop() {
  if (!tegning.trappe.prøvTop()) return;
  lyd.nej();
  tegning.trappe.vælg(TRAPPEN.length - 1);
  panel();
}

function vælgTrin(i) {
  if (i < 0) return;
  if (TRAPPEN[i].top) return prøvTop();
  lyd.klik();
  tegning.trappe.vælg(i);
  panel();
  if (trin === 'trappen') forløbVink(`${TRAPPEN[i].navn}: ${TRAPPEN[i].nået >= 1 ? 'nået' : 'halvvejs'}. Prøv det øverste trin.`);
}

// ---------- Tryk i 3D ----------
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
  if (!aktiv || (kørerForløb() && !forløbVenter())) return;
  if (indgang) return springIndgang();
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  if (kørerForløb()) forløbRørt(); // et tryk i scenen, mens man gætter, lader gættet tone væk
  if (scene === 'opstilling') {
    const d = tegning.opstilling.delVed(stråle.ray);
    if (d && !trin) { lyd.klik(); vælgDel(d, true); }
  } else if (scene === 'trappe') vælgTrin(tegning.trappe.trinVed(stråle.ray));
  else if (scene === 'kolbe') {
    if (trin === 'luften' && !kolbe.skiftet) forløbVink('Skift først luften.');
    else if (!trin || kolbe.lyn < LYN_FULD) lyn(); // i turen er tre lyn nok (så de molekyler, der har skilte, bliver)
  } else if (scene === 'hinde') dryp();
  else if (scene === 'rna') kopiér();
}

// ---------- Panelerne ----------
// Venstre panel: scenens knapper (kun dem, der hører til scenen)
function visStyring() {
  styret = `${scene}${tegning.hinde.fase()}${tegning.rna.kopierer()}${tegning.rna.færdig()}${tegning.opstilling.spoler()}`;
  for (const b of document.querySelectorAll('[data-beg-scene]')) {
    b.classList.toggle('valgt', b.dataset.begScene === scene);
    b.setAttribute('aria-pressed', String(b.dataset.begScene === scene));
  }
  for (const id of SCENER) $(`beg-${id}`).hidden = id !== scene;
  // Stien i toplinjen (js/sti.js): "Begyndelsen › RNA'et" med scenens navn fra knappen i venstre panel
  visSti('begyndelsen', [{ tekst: document.querySelector(`[data-beg-scene="${scene}"]`)?.textContent ?? '' }]);
  for (const b of document.querySelectorAll('[data-beg-luft]')) {
    b.classList.toggle('valgt', b.dataset.begLuft === kolbe.luft);
    b.setAttribute('aria-pressed', String(b.dataset.begLuft === kolbe.luft));
  }
  kalkKontakt.sæt(kolbe.kalk);
  kalkKontakt.knap.disabled = kolbe.luft !== 'co2';
  // Forsøget: Kontakterne er grå, mens ugen spoles, så den er enten med eller uden gnist
  const o = tegning.opstilling.tilstand();
  varmeKontakt.sæt(o.varme);
  gnistKontakt.sæt(o.gnist);
  varmeKontakt.knap.disabled = gnistKontakt.knap.disabled = $('begUge').disabled = o.spoler;
  $('begUgeForfra').hidden = !(o.spoler || o.dag > 0);
  const h = tegning.hinde.fase();
  $('begDryp').disabled = h !== 'tom';
  $('begHindeForfra').hidden = h === 'tom';
  const kopierer = tegning.rna.kopierer();
  const færdig = tegning.rna.færdig();
  $('begKopier').disabled = kopierer || færdig;
  $('begRnaForfra').hidden = !færdig;
  if (scene === 'rna') {
    const f = tegning.rna.fejl();
    $('begRnaTekst').textContent = !kopierer && !færdig ? 'Tryk "Kopiér", og se RNA\'et bygge en kopi af sig selv.'
      : kopierer ? 'RNA\'et bygger kopien et bogstav ad gangen …'
        : f ? `Færdig, med ${f} fejl. Ved QT45 var ca. 94 af 100 bogstaver rigtige.` : 'Færdig, helt uden fejl. Det skete kun for ca. hver femtende kopi.';
  }
}

function tegnTal(tal) {
  $('begTal').innerHTML = '';
  for (const t of tal) {
    const d = document.createElement('div');
    d.innerHTML = '<dt></dt><dd></dd>';
    d.querySelector('dt').textContent = t.navn;
    d.querySelector('dd').textContent = t.værdi;
    $('begTal').append(d);
  }
}

// Højre panel: titel, højst tre sætninger, højst to tal og de fire kort
function panel() {
  let p;
  $('begKig').hidden = !(scene === 'opstilling' && del === 'luft');
  if (scene === 'opstilling') {
    const o = tegning.opstilling.tilstand();
    p = { ...OPSTILLING_PANEL[del ?? 'start'], tal: [{ navn: 'Forsøget', værdi: OPSTILLING_ÅR }, { navn: 'Aminosyrer', værdi: !o.spoler && o.gnistDage > 0 ? '5 slags' : !o.spoler && o.dag > 0 ? 'Ingen' : 'Ingen endnu' }] };
  } else if (scene === 'kolbe') {
    const k = KOLBE_PANEL[kolbe.luft === 'co2' ? (kolbe.kalk ? 'kalk' : 'co2') : 'miller'];
    p = { titel: k.titel, tekst: k.tekst, tal: [{ navn: 'Forsøget', værdi: k.forsøg }, { navn: 'Aminosyrer', værdi: aminosyrer(kolbe.luft, kolbe.kalk, kolbe.lyn) }] };
  } else if (scene === 'hinde') p = BOBLE_PANEL;
  else if (scene === 'rna') p = RNA_PANEL;
  else {
    const i = tegning.trappe.valgt();
    p = i >= 0 ? { titel: TRAPPEN[i].navn, tekst: TRAPPEN[i].tekst, tal: TRAPPEN[i].tal } : TRAPPE_PANEL;
  }
  $('begTitel').textContent = p.titel;
  $('begTekst').textContent = p.tekst;
  tegnTal(p.tal);
  $('begHvorfor').innerHTML = BEG_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
  nøgle();
}

function nøgle() {
  const tekst = scene !== 'kolbe' ? NØGLE[scene] : kørerForløb() ? '' : NØGLE[kolbe.luft];
  if ($('begNøgle').textContent !== tekst) $('begNøgle').textContent = tekst;
}

// ---------- Turen ----------
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  skalIndgang = !ROLIG;
  startForløb(BEGYNDELSEN, DEL);
}

// Et trin starter: rydder vink og timere fra det forrige og stiller scenen op
function trinStart(id, sceneId, opsæt) {
  rydTimere();
  rydBeskeder();
  slutIndgang();
  lysIgen();
  skalIndgang = false;
  trin = id;
  if (sceneId) vælgScene(sceneId, { opsæt });
}

// Åbner en knap med data-gaa et andet sted (js/gaa.js lytter på klik i hele dokumentet)
function gåTil(gaa) {
  const b = document.createElement('button');
  b.dataset.gaa = gaa;
  b.hidden = true;
  document.body.append(b);
  b.click();
  b.remove();
}

// Skilte i scenen (klodsens skilte, stilguiden B20): et punkt i scenens egen gruppe, regnet om til verden
const iScene = (id, x, y, z) => (v) => tegning[id].gruppe.localToWorld(v.set(x, y, z));
// Skiltene i kolben, mens man gætter og prøver (plan-begyndelsen-lyn.md afsnit 2, B9 og B14): navnene på ét molekyle af
// hver slags (lidt over det) og "Stykker" eller "Nyt stof" ved det, det seneste lyn laver
function kolbeSkilte() {
  const k = tegning.kolbe;
  const ud = k.navne().map(({ navn, punkt }) => ({ tekst: GAS_NAVN[navn], når: 'gør', punkt: (v) => k.gruppe.localToWorld(v.copy(punkt).setY(punkt.y + 0.3)) }));
  const s = k.skilt();
  if (s) ud.push({ tekst: LYN_SKILT[s.slags], når: 'gør', punkt: (v) => k.gruppe.localToWorld(v.copy(s.punkt).setY(s.punkt.y + 0.3)) });
  return ud;
}

const lynKnap = { id: 'lyn', tekst: 'Lyn', kugle: 'beg-lyn', gør: () => lyn(), tæller: () => `${Math.min(kolbe.lyn, LYN_FULD)}/${LYN_FULD}` };
// "Næste ›" før handlingen: lynene en ad gangen, så man ser vandet skifte farve
function visLyn() {
  if (indgang) springStraks();
  for (let i = kolbe.lyn; i < LYN_FULD; i++) vent((i - kolbe.lyn) * VIS_LYN, () => lyn());
}

const DEL = {
  trin: {
    kolbe: {
      start: () => {
        const ind = skalIndgang;
        trinStart('kolbe', ind ? null : 'kolbe', () => nyKolbe('miller', false));
        if (ind) startIndgang();
      },
      knapper: [lynKnap],
      // De gule prikker i vandet (aminosyrerne, PRIKKER i js/liv/begyndelsen.js) i Så, gassernes navne og lynets stykker før
      skilte: () => [...kolbeSkilte(), { tekst: 'Aminosyrer', punkt: iScene('kolbe', 0.9, -1.7, 1.1) }],
      // Så kommer, når det sidste nye stof er nået ned i vandet (B10: forvandlingen kan følges)
      færdig: () => scene === 'kolbe' && kolbe.luft === 'miller' && kolbe.lyn >= LYN_FULD && !tegning.kolbe.arbejder(),
      visMig: () => visLyn(),
    },
    luften: {
      // Kolben fra trin 1 står der, til man skifter luften. Den nye luft får kalk i vandet (Cleaves m.fl. 2008).
      start: () => trinStart('luften', 'kolbe', () => {
        kolbe.skiftet = false;
        nyKolbe('miller', false);
        kolbe.lyn = LYN_FULD;
        tegning.kolbe.sætFarve(kolbeFarve('miller', false, LYN_FULD), true);
        panel();
      }),
      get knapper() {
        return [
          { id: 'luft', tekst: 'Skift luften', gør: () => skiftLuften(), aktiv: () => !kolbe.skiftet },
          { ...lynKnap, aktiv: () => kolbe.skiftet },
        ];
      },
      // Kalken på bunden (inden for de 1,6, hvor kalken ligger) i Så, gassernes navne før (Millers, til luften er skiftet)
      skilte: () => [...kolbeSkilte(), { tekst: 'Kalk', punkt: iScene('kolbe', 0.2, -2.55, 0.9) }],
      færdig: () => kolbe.skiftet && kolbe.luft === 'co2' && kolbe.lyn >= LYN_FULD && !tegning.kolbe.arbejder(),
      visMig: () => {
        if (!kolbe.skiftet) skiftLuften();
        vent(VIS_LYN, () => visLyn());
      },
    },
    hinde: {
      start: () => trinStart('hinde', 'hinde', () => tegning.hinde.nulstil()),
      get knapper() {
        return [{ id: 'dryp', tekst: 'Dryp fedtstof', gør: () => dryp(), aktiv: () => tegning.hinde.fase() === 'tom' }];
      },
      // Midt i den største boble (BOBLER[0] i js/liv/begyndelsen.js)
      skilte: [{ tekst: 'Vand indeni', punkt: iScene('hinde', -2.2, 0.7, 0) }],
      færdig: () => tegning.hinde.fase() === 'samlet',
      visMig: () => dryp(),
    },
    rna: {
      start: () => trinStart('rna', 'rna', () => tegning.rna.nulstil()),
      get knapper() {
        return [{ id: 'kopier', tekst: 'Kopiér', gør: () => kopiér(), aktiv: () => !tegning.rna.kopierer() && !tegning.rna.færdig() }];
      },
      færdig: () => {
        // Når fejlen kommer på, siger linjen det
        const f = tegning.rna.fejlNr();
        if (f >= 0 && trin === 'rna') forløbVink(`Bogstav ${f + 1} er forkert: Over for ${RNA_START[f]} skulle der stå ${RNA_PAR[RNA_START[f]]}.`);
        return tegning.rna.færdig();
      },
      visMig: () => {
        if (!tegning.rna.kopierer()) kopiér(2);
        else tegning.rna.sætFart(2);
      },
    },
    trappen: {
      start: () => trinStart('trappen', 'trappe', () => {
        tegning.trappe.nulstil();
        tegning.trappe.lysOp();
      }),
      knapper: [{ id: 'top', tekst: 'Prøv det øverste trin', gør: () => prøvTop(), aktiv: () => !tegning.trappe.prøver() }],
      // Gjort, når man har prøvet, og trinet er løbet tomt igen (det bliver aldrig nået)
      færdig: () => tegning.trappe.forsøg() > 0 && !tegning.trappe.prøver(),
      visMig: () => prøvTop(),
    },
  },
  layout: () => kamera(),
  slutTekst: () => 'Det er en af de største gåder, forskerne arbejder på i dag.',
  veje: [
    { tekst: 'Leg frit: kolben og trappen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera()) },
    { tekst: 'Hvornår skete det?', hvorfor: 'begHvornaar' },
    { tekst: 'Er der liv andre steder?', gør: () => gåTil('gaader:liv') },
  ],
  slut: () => {
    trin = null;
    rydTimere();
    kolbe.skiftet = false;
    // Ud af turen midt i indgangen: Laboratoriet åbner med hele Forsøget, slukket og klar til at prøve
    if (indgang) {
      slutIndgang();
      lysIgen();
      vælgScene('opstilling', { straks: true });
    }
    visStyring();
    visOpstillingen();
    panel();
  },
};

function skiftLuften() {
  if (kolbe.skiftet) return;
  lyd.klik();
  kolbe.skiftet = true;
  nyKolbe('co2', true);
  forløbVink('');
  tegnForløb(); // de nye gassers skilte
}

// ---------- Til tests (?test) ----------
export function testAdgang() {
  return {
    forløb: forløbTest(),
    startTur: () => startTur(),
    scene: () => scene,
    trin: () => trin,
    // Turens indgang: uret, om den er sprunget over, hvor mørkt der er, og hvor den store kolbe står på skærmen (midten og radius i px)
    indgang: () => (indgang ? { t: indgang.t, ud: indgang.ud, mørkt: Number(getComputedStyle($('begToning')).opacity) } : null),
    kolbePlads: () => {
      const r = verden.renderer.domElement.getBoundingClientRect();
      const m = scene === 'opstilling' ? tegning.opstilling.kolbeMidte : tegning.kolbe.gruppe.position.toArray();
      verden.kamera.updateMatrixWorld();
      const p = [0, 3].map((dx) => new THREE.Vector3(m[0] + dx, m[1], 0).project(verden.kamera));
      return { x: ((p[0].x + 1) / 2) * r.width, y: ((1 - p[0].y) / 2) * r.height, r: ((p[1].x - p[0].x) / 2) * r.width };
    },
    styringTil: () => verden.styring.enabled,
    vælgScene: (id) => vælgScene(id, { straks: true }),
    kolbe: () => ({ ...kolbe, farve: tegning.kolbe.farve(), mål: tegning.kolbe.mål(), kalkVist: tegning.kolbe.kalk(), lyser: tegning.kolbe.lyser(),
      arbejder: tegning.kolbe.arbejder(), bånd: tegning.kolbe.bånd(), nåetVand: tegning.kolbe.nåetVand(), prikker: tegning.kolbe.prikker(), antal: tegning.kolbe.antal(),
      skilt: tegning.kolbe.skilt()?.slags ?? null, nøgle: $('begNøgle').textContent, nøgleVist: $('begNøgle').offsetParent !== null }),
    hinde: () => ({ fase: tegning.hinde.fase(), antal: tegning.hinde.antal }),
    rna: () => ({ bygget: tegning.rna.bygget(), fejl: tegning.rna.fejl(), færdig: tegning.rna.færdig(), kopierer: tegning.rna.kopierer() }),
    opstilling: () => ({ ...tegning.opstilling.tilstand(), del, synlig: tegning.opstilling.synlig(), blender: VIL_HAVE ? { på: Boolean(model?.klædt() && model.klar()), klar: Boolean(model?.klar()) } : null, dagTekst: $('begDagNr').textContent, slut: $('begDagSlut').textContent, dagVist: !$('begDag').hidden && !$('begDag').classList.contains('tom'), færdig: færdigInfo()?.titel ?? null,
      skilte: [...skilte].map(([id, s]) => { const r = s.getBoundingClientRect(); return { id, x: r.x, y: r.y, b: r.width, h: r.height }; }) }),
    sted: (x, y, z = 0) => tegning.opstilling.sted(x, y, z), // (cm i opstillingen til scenens koordinater)
    delVed: (x, y, z) => tegning.opstilling.delVed(new THREE.Ray(new THREE.Vector3(x, y, z ?? 20), new THREE.Vector3(0, 0, -1))),
    trappe: () => ({ valgt: tegning.trappe.valgt(), forsøg: tegning.trappe.forsøg(), prøver: tegning.trappe.prøver(), topNået: tegning.trappe.topNået() }),
    synlig: () => tegning.gruppe.visible,
    vist: () => tegning.vist(),
    lyn: () => lyn(),
    vælgTrin: (i) => vælgTrin(i),
    opdateres: () => verden.opdateringer.has(opdater),
    // Spoler tiden frem i små skridt
    spol(sek) {
      for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
      visStyring();
    },
  };
}

