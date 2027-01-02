// Liv (verdenen "Liv", docs/plan-liv.md), fanen Opskriften (L1):
// - Zoom-rejsen i fem trin: cellen, kernen, kromosomet, stigen og atomerne. Man hopper med knapperne eller zoomer:
//   Zoomer man langt nok ind, kommer næste trin, og zoomer man ud, kommer det forrige. Stigen og atomerne er den
//   samme tegning (js/liv/stige.js), der toner over i hinanden efter kameraets afstand.
// - "Byg stigen": streng I er givet, og man vælger partneren til hver base. Et forkert par vises rødt med grunden.
// - Opgaverne liv-rejse, liv-forkert og liv-byg (js/data/liv/opskriften.js).
// - L2, fra opskrift til protein (js/liv-protein.js): "Se genet blive læst", "Læs selv" og "Skift et bogstav".
//   Tegningen (js/liv/protein.js) er trinet 'protein', der ikke er en del af zoom-rejsen.
// - Forløbet "Opskriften i dig" (js/forloeb.js, teksterne i js/data/forloeb/opskriften.js) starter første gang. Imens kan
//   man trykke i 3D (cellekernen, en tråd og et trin), og zoom-rejsen springer kromosomet over.
// - Forløbet "Hvad står der i opskriften?" (js/liv-ordene.js, teksterne i js/data/forloeb/ordene.js) bruger tegningen fra
//   L2 i tilstanden 'ord' (DNA'et lige ud og kæden over det). Tryk i 3D vælger et ord.

import * as THREE from 'three';
import { verden, sætVindue, stopKamera, centrerVindue, fokusKører, ROLIG } from './scene3d.js';
import { lavKontakt } from './kontakt.js';
import { lyd } from './lyd.js';
import { visBesked, rydBeskeder } from './beskeder.js';
import { lavNæsteSkridt, lavNæsteSkridtKort, lukHvorfor } from './lag.js';
import { forfraKnap } from './forfra.js';
import * as fremgang from './fremgang.js';
import { DnaStige, S } from './liv/stige.js';
import { lavKerne, lavKromosom } from './liv/celle.js';
import { lavCellen } from './liv/cellen.js';
import { lavVæske } from './liv/vaeske.js';
import { lavNavneskilt } from './liv/navneskilt.js';
import { CELLE_TING } from './data/liv/cellen.js';
import { ProteinTegning } from './liv/protein.js';
import { lavLivProtein } from './liv-protein.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbVenter, forløbRørt, forløbVink, forløbTest, lavTurKnap } from './forloeb.js';
import { OPSKRIFTEN } from './data/forloeb/opskriften.js';
import { ORDENE } from './data/forloeb/ordene.js';
import { lavOrdeneDel } from './liv-ordene.js';
import { KOPIEN } from './data/forloeb/kopien.js';
import { lavKopienDel } from './liv-kopien.js';
import { FEJLEN } from './data/forloeb/fejlen.js';
import { lavFejlenDel } from './liv-fejlen.js';
import { lavPladeTegning } from './liv/plade.js';
import { PLADE_PANEL } from './data/liv/plade.js';
import { HVORFOR } from './data/hvorfor.js';
import { tagVentLiv, tagVentForløb } from './gaa.js';
import { SKRIDT } from './data/liv/stige.js';
import { NIVEAUER, NIVEAU_IDER, OPGAVER_LIV, HBB_START, BYG_TRIN, nyByggestreng, parGrund, PAR_TEKST } from './data/liv/opskriften.js';
import { visSti } from './sti.js';
import { introKører } from './introflag.js';

export { OPGAVER_LIV };

const $ = (id) => document.getElementById(id);
const SYNSVINKEL = 40; // som i scene3d.js
const IND = 0.55; // zoomer man tættere end så mange gange trinets afstand, kommer næste trin
const UD = 1.9; // og længere væk end så mange gange, kommer det forrige
const OVERGANG = 0.6; // sekunder om at tone fra et trin til det næste
const ZOOM_KERNE = 0.9; // sekunder om at zoome mellem cellen og cellekernen
const FARVER = {
  atomer: [['C', '#5a6070'], ['H', '#b8bcc8'], ['N', '#3d63e0'], ['O', '#d8392b'], ['P', '#f59a23']],
  stige: [['A', '#3ddc84'], ['T', '#ff5a5f'], ['G', '#ffc93c'], ['C', '#4ea8ff']],
};

let aktiv = false;
let stige = null;
let tegninger = {}; // id → { gruppe, radius, sætSynlighed, opdater }
let niveau = 'celle';
let vist = null; // den tegning, der står fremme
let overgang = null; // { fra, til, t, retning, zoom }
let væske = null; // væsken bag alle skærmene (js/liv/vaeske.js)
let besøgt = new Set();
let byg = null; // { streng, bygget } mens man bygger stigen
let visH = null;
let mission = null;
let panelNøgle = '';
let protein = null; // tegningen til L2
let lp = null; // knapperne og panelet til L2 (js/liv-protein.js)
let o2 = null; // forløbet "Hvad står der i opskriften?" (js/liv-ordene.js)
let o3 = null; // turen "Kopien" og "Leg frit: Kopien" (js/liv-kopien.js, L3)
let o4 = null; // turen "Fejlen, der hjalp" og "Leg frit: pladen" (js/liv-fejlen.js, L4)
let plade = null; // tegningen af pladen (js/liv/plade.js)
let navneskilt = null; // navnet på det, man har trykket på i cellen (js/liv/navneskilt.js)
const DREJ = 0.35; // kameraets egen fart rundt om tegningen
let stårFast = false; // cellen er åbnet mod kameraet, så dér drejer det ikke af sig selv
// Forløbet "Opskriften i dig": det trin, der kører (id fra js/data/forloeb/opskriften.js, eller null), det trin, man må
// zoome ind til (eller null), og om man har trykket på et trin med A
let flTrin = null;
let flZoom = null;
let flFundetA = false;
const FL_BYGGET = 5; // byggestigen i forløbet: de første 5 af 8 trin er bygget, så der er 3 tilbage
const stråle = new THREE.Raycaster();
const tV = new THREE.Vector3();

// Kameraets afstand, så en kasse (halv bredde og højde) passer i 3D-vinduet (som passerTilBoks, uden at zoome)
function afstandTilBoks(halvB, halvH) {
  const { hul } = verden;
  const t = Math.tan(THREE.MathUtils.degToRad(SYNSVINKEL / 2));
  const H = innerHeight;
  return Math.max(halvB / ((t * hul.width) / H), halvH / ((t * hul.height) / H)) * 1.06;
}
const afstandTilKugle = (r) => afstandTilBoks(r * 1.1, r * 1.1);

// Afstandene for hvert trin (de afhænger af vinduets størrelse og af stigens længde)
function afstand(id) {
  if (id === 'atomer') return afstandTilBoks(11 * S, 3 * SKRIDT * S);
  if (id === 'stige') return afstandTilBoks(14 * S, stige.halvHøjde() * 1.05);
  if (id === 'protein') return afstandTilBoks(...protein.halvMål());
  if (id === 'plade') return afstandTilPlade();
  return afstandTilKugle(tegninger[id].radius);
}
// Pladen fylder hele vinduet, så "Næste skridt" og farverne kan dække dens skilte. Så gøres den mindre og flyttes ned eller op mellem dem.
let pladeAfstand = 0; // den sidste, så den kun ændres, når der er grund til det
function afstandTilPlade() {
  centrerVindue(); // (panelernes tekst kan lige have ændret vinduets højde)
  const { hul } = verden;
  // Er pladen vippet, afhænger dens størrelse i billedet af afstanden, så den regnes et par gange
  const [m, f] = ['livMission', 'livFarver'].map((id) => $(id).getBoundingClientRect());
  let d = 40;
  for (let i = 0; i < 4; i++) d = passerPlade(hul, m, f, d);
  return (pladeAfstand = d);
}
function passerPlade(hul, m, f, d) {
  const [b, h, midt] = plade.halvMål(d);
  const venstre = hul.left + hul.width / 2 - ((b / Math.max(h, (b * hul.height) / hul.width)) * hul.height) / 2; // pladens kant uden luft
  const dækker = (r) => r.width > 0 && r.right > venstre;
  const op = dækker(m) ? (m.bottom - hul.top) / hul.height : 0; // så stor en del af højden er dækket øverst og nederst
  const ned = dækker(f) ? (hul.bottom - f.top) / hul.height : 0;
  const fri = Math.max(0.5, 1 - op - ned);
  plade.sætLuft(op, ned, Math.max(h / fri, (b * hul.height) / hul.width), midt);
  return afstandTilBoks(b, h / fri);
}
// Hvor atomerne begynder at tone over i stigen, og hvor kun stigen er tilbage
function blandGrænser() {
  const d = afstand('stige');
  return [Math.min(2 * afstand('atomer'), 0.45 * d), 0.82 * d];
}

const tegningFor = (id) => (id === 'stige' || id === 'atomer' ? stige : tegninger[id]);

export function lavLiv() {
  // "▶ Tur" i toplinjen (E20): en lille liste med de tre ture
  lavTurKnap($('liv'), [OPSKRIFTEN, ORDENE, KOPIEN, FEJLEN], (fl) => (fl.id === ORDENE.id ? startOrdene() : fl.id === KOPIEN.id ? startKopien() : fl.id === FEJLEN.id ? startFejlen() : startOpskriften()));
  stige = new DnaStige();
  stige.sætSekvens(HBB_START);
  protein = new ProteinTegning();
  væske = lavVæske();
  plade = lavPladeTegning();
  tegninger = { celle: lavCellen(), kerne: lavKerne(), kromosom: lavKromosom(), stige, protein, plade };
  for (const t of Object.values(tegninger)) {
    t.gruppe.visible = false;
    t.sætSynlighed(0);
    verden.scene.add(t.gruppe);
  }
  // Knapperne til trinene
  const liste = $('livNiveauer');
  for (const n of NIVEAUER) {
    const b = document.createElement('button');
    b.className = 'chip filter liv-niveau';
    b.dataset.livNiveau = n.id;
    b.textContent = n.knap;
    b.addEventListener('click', () => {
      lyd.klik();
      if (byg) stopByg();
      lp.stop(false);
      o3.stopLab(false);
      o4.stopLab(false);
      gåTil(n.id);
    });
    liste.append(b);
  }
  visH = lavKontakt($('livVisH'));
  visH.sæt(true);
  visH.knap.addEventListener('click', () => {
    visH.sæt(!visH.til);
    stige.sætVisH(visH.til);
    lyd.klik();
  });
  // Byg stigen
  $('livBygStart').addEventListener('click', () => { lyd.klik(); startByg(); });
  $('livBygNy').addEventListener('click', () => { lyd.klik(); startByg(); });
  $('livBygStop').addEventListener('click', () => { lyd.klik(); stopByg(); });
  for (const b of document.querySelectorAll('[data-liv-base]')) {
    b.addEventListener('click', () => vælgBase(b.dataset.livBase));
  }
  // Hjælpen
  $('livHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpLiv').classList.remove('skjult'); });
  $('hjælpLiv').addEventListener('click', (h) => {
    if (h.target.id === 'hjælpLiv' || h.target.closest('[data-luk]')) $('hjælpLiv').classList.add('skjult');
  });
  $('livForløbOpskriften').addEventListener('click', () => {
    lyd.klik();
    startOpskriften();
  });
  $('livHjælpForløb').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLiv').classList.add('skjult');
    startOpskriften();
  });
  $('livForløbOrdene').addEventListener('click', () => {
    lyd.klik();
    startOrdene();
  });
  $('livHjælpOrdene').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLiv').classList.add('skjult');
    startOrdene();
  });
  $('livForløbKopien').addEventListener('click', () => {
    lyd.klik();
    startKopien();
  });
  $('livHjælpKopien').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLiv').classList.add('skjult');
    startKopien();
  });
  $('livForløbFejlen').addEventListener('click', () => {
    lyd.klik();
    startFejlen();
  });
  $('livHjælpFejlen').addEventListener('click', () => {
    lyd.klik();
    $('hjælpLiv').classList.add('skjult');
    startFejlen();
  });
  lavTryk();
  mission = lavNæsteSkridt(lavNæsteSkridtKort($('livVindue'), 'livMission'), { visMig });
  navneskilt = lavNavneskilt($('livVindue'), $('livMission'));
  lp = lavLivProtein({
    tegning: protein,
    vindue: $('livVindue'),
    aktiv: () => aktiv,
    vis: () => {
      if (byg) stopByg();
      o3.stopLab(false);
      o4.stopLab(false);
      gåTil('protein');
      opdaterByg();
    },
    forlad: () => gåTil('stige'),
    stoppet: () => opdaterByg(),
    løs,
    panel: (kunTal) => opdaterPanel(kunTal),
    mission: () => opdaterMission(),
    kamera: () => {
      if (niveau !== 'protein') return;
      sætGrænser('protein');
      verden.målAfstand = afstand('protein');
    },
  });
  // Forløb 2 og kopien: tegningen fra L2, set forfra (bogstaverne skal kunne læses), og kameraet drejer ikke af sig selv
  const visForfra = (stopKopi = true) => {
    if (byg) stopByg();
    lp.stop(false);
    if (stopKopi) o3?.stopLab(false);
    o4?.stopLab(false);
    verden.styring.autoRotate = false;
    const k = verden.kamera;
    const d = k.position.distanceTo(verden.styring.target);
    if (niveau !== 'protein' || vist !== protein) {
      k.position.copy(verden.styring.target).add(tV.set(0, 0.12, 1).setLength(d));
      gåTil('protein');
    } else {
      sætGrænser('protein');
      verden.målAfstand = afstand('protein');
    }
  };
  const kameraTilProtein = () => {
    if (niveau !== 'protein') return;
    sætGrænser('protein');
    verden.målAfstand = afstand('protein');
  };
  // Efter en tur: kameraet drejer igen, og scenen går tilbage til stigen (medmindre L2 har taget over)
  // Tjekket venter to billeder, så en vej videre (fx "Leg frit" eller "Næste tur", der starter i et requestAnimationFrame)
  // når at starte først, og scenen ikke toner over i stigen og tilbage igen.
  const efterTur = () => {
    verden.styring.autoRotate = !ROLIG;
    panelNøgle = '';
    lavForløbListe();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!aktiv || kørerForløb()) return;
      if ((niveau === 'protein' || niveau === 'plade') && !lp.tilstand && !o3.lab() && !o4.lab()) gåTil('stige');
      else opdaterPanel();
    }));
  };
  o2 = lavOrdeneDel({
    tegning: protein,
    vis: () => visForfra(),
    kamera: kameraTilProtein,
    smal: () => verden.hul.width < verden.hul.height * 1.4,
    film: () => {
      centrerVindue();
      lp.start('genet');
    },
    næste: () => startKopien(),
    slut: efterTur,
  });
  o3 = lavKopienDel({
    tegning: protein,
    vis: () => visForfra(false),
    kamera: kameraTilProtein,
    stråleVed: (x, y) => {
      const r = verden.renderer.domElement.getBoundingClientRect();
      stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
      return stråle.ray;
    },
    løs,
    panel: () => { panelNøgle = ''; opdaterPanel(); opdaterByg(); },
    mission: () => opdaterMission(),
    stoppet: (tilbage) => {
      verden.styring.autoRotate = !ROLIG;
      panelNøgle = '';
      opdaterByg();
      if (tilbage && aktiv && !o3.kører()) gåTil('stige');
      else opdaterPanel();
    },
    næste: () => startFejlen(),
    slut: efterTur,
  });
  // Turen "Fejlen, der hjalp" og "Leg frit: pladen" (L4): pladen set forfra, og kameraet drejer ikke af sig selv
  const kameraTilPlade = () => {
    if (niveau !== 'plade') return;
    sætGrænser('plade');
    verden.målAfstand = afstand('plade');
  };
  plade.nårFremme(kameraTilPlade);
  // En anden tekst i "Næste skridt" og panelet kan give pladen mindre eller mere plads
  const tilpasPlade = () => {
    if (niveau !== 'plade') return;
    const før = pladeAfstand;
    if (Math.abs(afstandTilPlade() / før - 1) > 0.03) verden.målAfstand = pladeAfstand;
  };
  o4 = lavFejlenDel({
    tegning: plade,
    vis: () => {
      if (byg) stopByg();
      lp.stop(false);
      o3.stopLab(false);
      verden.styring.autoRotate = false;
      const k = verden.kamera;
      const d = k.position.distanceTo(verden.styring.target);
      if (niveau !== 'plade' || vist !== plade) {
        k.position.copy(verden.styring.target).add(tV.set(0, 0.05, 1).setLength(d));
        gåTil('plade');
      } else kameraTilPlade();
    },
    kamera: kameraTilPlade,
    løs,
    panel: () => { panelNøgle = ''; opdaterPanel(); opdaterByg(); tilpasPlade(); },
    mission: () => { opdaterMission(); tilpasPlade(); },
    stoppet: (tilbage) => {
      verden.styring.autoRotate = !ROLIG;
      panelNøgle = '';
      opdaterByg();
      if (tilbage && aktiv && !o4.kører()) gåTil('stige');
      else opdaterPanel();
    },
    slut: efterTur,
  });
}

// ---------- Trinene ----------
// Skifter til et trin. retning: 'ind' eller 'ud' (fra en zoom) giver en blød overgang, hvor kameraet fortsætter
// samme vej. Uden retning (en knap) flyver kameraet til trinets afstand.
function gåTil(id, retning = null) {
  if (!NIVEAU_IDER.includes(id) && id !== 'protein' && id !== 'plade') id = 'celle';
  const ny = tegningFor(id);
  const fraIndeks = NIVEAU_IDER.indexOf(niveau);
  niveau = id;
  navneskilt.skjul();
  if (NIVEAU_IDER.includes(id)) besøg(id);
  opdaterPanel(); // først, så 3D-vinduet har sin endelige størrelse (panelerne under det på højkant), før afstanden regnes
  const d = afstand(id);
  sætGrænser(id);
  if (ny !== vist) {
    slutOvergang(); // (et hurtigt tryk midt i en overgang: den tegning, der var på vej ud, må ikke blive stående)
    const zoom = [vist, ny].includes(tegninger.celle) && [vist, ny].includes(tegninger.kerne);
    overgang = { fra: vist, til: ny, t: 0, zoom, retning: retning ?? (id === 'protein' || id === 'plade' || NIVEAU_IDER.indexOf(id) > fraIndeks ? 'ind' : 'ud') };
    vist = ny;
    if (ny === tegninger.celle) ny.fra(overgang.retning);
    // Kameraet starter lidt længere væk (ind) eller tættere på (ud) og glider til trinets afstand
    // Mellem cellen og cellekernen bliver det stående, for dér er det tegningerne, der vokser (zoomKerne)
    if (zoom) {
      const s = verden.styring, nu = verden.kamera.position.distanceTo(s.target);
      s.maxDistance = Math.max(s.maxDistance, nu);
      s.minDistance = Math.min(s.minDistance, nu);
      if (ny === tegninger.kerne) tegninger.celle.mål.getWorldQuaternion(ny.gruppe.quaternion); // porerne på de samme steder
    } else if (!ROLIG) {
      const k = verden.kamera;
      const r = k.position.clone().sub(verden.styring.target);
      k.position.copy(verden.styring.target).add(r.setLength(d * (overgang.retning === 'ind' ? 1.7 : 0.6)));
    }
  }
  verden.målAfstand = d;
}

function sætGrænser(id) {
  const s = verden.styring;
  if (id === 'stige' || id === 'atomer') {
    s.minDistance = 4;
    s.maxDistance = afstand('stige') * (UD + 0.15);
  } else if (id === 'protein' || id === 'plade') {
    const d = afstand(id);
    s.minDistance = d * 0.3;
    s.maxDistance = d * 2.2;
  } else {
    const d = afstand(id);
    s.minDistance = d * (IND - 0.07);
    s.maxDistance = id === 'celle' ? d * 1.6 : d * (UD + 0.15);
  }
}

function besøg(id) {
  if (besøgt.has(id)) return;
  besøgt.add(id);
  if (NIVEAU_IDER.every((n) => besøgt.has(n))) løs('liv-rejse');
}

function næsteNiveau(retning) {
  const i = NIVEAU_IDER.indexOf(niveau) + (retning === 'ind' ? 1 : -1);
  return NIVEAU_IDER[i] ?? null;
}

// Tjekker kameraets afstand: zoomet langt nok ind eller ud giver næste eller forrige trin
function tjekZoom() {
  if (introKører() || overgang || verden.målAfstand != null || niveau === 'protein' || niveau === 'plade') return; // kun når man selv zoomer, og ikke i L2-L4
  if (kørerForløb()) {
    // I forløbet kan man kun zoome ind til det trin, forløbet venter på (og fra cellekernen direkte til stigen)
    const d = verden.kamera.position.distanceTo(verden.styring.target);
    // Også mens man gætter (stilguiden B4): Så toner gættet væk
    if (flZoom && vist !== stige && forløbVenter() && d < afstand(niveau) * IND) { forløbRørt(); gåTil(flZoom, 'ind'); }
    return;
  }
  const d = verden.kamera.position.distanceTo(verden.styring.target);
  if (vist === stige) {
    const nu = stige.blanding > 0.5 ? 'stige' : 'atomer';
    if (nu !== niveau && !byg) {
      niveau = nu;
      besøg(nu);
      opdaterPanel();
    }
    if (d > afstand('stige') * UD && !byg) gåTil('kromosom', 'ud');
    return;
  }
  const D = afstand(niveau);
  if (d < D * IND && næsteNiveau('ind')) gåTil(næsteNiveau('ind'), 'ind');
  else if (d > D * UD && næsteNiveau('ud')) gåTil(næsteNiveau('ud'), 'ud');
}

// Mellem cellen og cellekernen: De to tegninger af kernen ligger oven i hinanden hele vejen, så det er én kerne, der vokser og glider ind på
// midten. n: 0 er cellen, 1 er kernen. Kernen ligger under cellens og er helt fremme, så cellen bare toner væk fra den
const kerneSted = new THREE.Vector3();
function zoomKerne(n) {
  const { celle, kerne } = tegninger;
  const gange = (kerne.radius / celle.målRadius) ** n; // så meget vokser cellen (jævnt for øjet)
  celle.gruppe.position.set(0, 0, 0);
  celle.gruppe.scale.setScalar(1);
  celle.mål.getWorldPosition(kerneSted);
  celle.gruppe.position.copy(kerneSted).multiplyScalar(1 - n - gange);
  celle.gruppe.scale.setScalar(gange);
  kerne.gruppe.position.copy(kerneSted).multiplyScalar(1 - n);
  kerne.gruppe.scale.setScalar((gange * celle.målRadius) / kerne.radius);
  const a = 1 - THREE.MathUtils.smoothstep(n, 0.3, 1);
  celle.sætSynlighed(Math.max(a, n < 1 ? 0.006 : 0));
  kerne.sætSynlighed(n > 0 && celle.ståFast() ? 1 : n);
}

// Overgangen er slut (eller afbrudt): den gamle tegning er væk, og de står begge på deres plads
function slutOvergang() {
  if (!overgang) return;
  const { fra, til } = overgang;
  fra?.sætSynlighed(0);
  for (const t of [fra, til]) if (t) { t.gruppe.scale.setScalar(1); t.gruppe.position.set(0, 0, 0); }
  til.sætSynlighed(1);
  overgang = null;
}

// Hvilken væske der er bag det, man ser: uden om cellen, inde i cellen, inde i cellekernen eller bag pladen. Fra opskrift til protein går
// RNA'et ud af cellekernen, så dér skifter den undervejs
function væskeSted() {
  if (niveau === 'celle') return 'ude';
  if (niveau === 'kerne') return 'celle';
  if (niveau === 'plade') return 'plade';
  if (niveau === 'protein' && protein.udeAfKernen()) return 'celle';
  return 'kerne';
}

function opdater(dt, tid) {
  // Overgangen mellem to tegninger: den gamle toner ud (og vokser, når man zoomer ind), den nye toner ind
  if (overgang) {
    overgang.t = ROLIG ? 1 : Math.min(1, overgang.t + dt / (overgang.zoom ? ZOOM_KERNE : OVERGANG));
    const t = overgang.t;
    const blød = t * t * (3 - 2 * t);
    if (overgang.zoom) zoomKerne(overgang.til === tegninger.kerne ? blød : 1 - blød);
    else {
      if (overgang.fra) {
        overgang.fra.sætSynlighed(1 - blød);
        overgang.fra.gruppe.scale.setScalar(overgang.retning === 'ind' ? 1 + blød * 1.5 : 1 - blød * 0.6);
      }
      overgang.til.sætSynlighed(blød);
      overgang.til.gruppe.scale.setScalar(1);
    }
    if (t >= 1) {
      const { zoom } = overgang;
      slutOvergang();
      if (zoom) sætGrænser(niveau);
    }
  }
  // Stigen: atomerne tæt på, båndene længere væk
  const d = verden.kamera.position.distanceTo(verden.styring.target);
  const [fra, til] = blandGrænser();
  // I forløbets trin 3 og 4 står kameraet tættere på, men atomerne skal ikke tone frem (kun trinene og bogstaverne)
  const b = introKører() ? 0 : flTrin === 'par' || flTrin === 'byg' ? 1 : THREE.MathUtils.clamp((d - fra) / (til - fra), 0, 1);
  stige.sætBlanding(b * b * (3 - 2 * b));
  stige.opdater(dt, tid);
  for (const t of Object.values(tegninger)) if (t !== stige && t.gruppe.visible) t.opdater(dt);
  // Den nye celle er åbnet mod kameraet, så dér står kameraet stille. På de andre trin drejer det igen. Farten ændres og ikke autoRotate, for
  // den slår turene selv fra, når tegningen skal ses forfra
  const fast = vist === tegninger.celle && tegninger.celle.ståFast();
  if (fast !== stårFast) {
    stårFast = fast;
    if (fast || verden.styring.autoRotateSpeed === 0) verden.styring.autoRotateSpeed = fast ? 0 : DREJ;
  }
  // (introturens DNA-scene har stjernerne)
  væske.vis(!introKører());
  væske.vælg(væskeSted(), niveau !== 'celle' && niveau !== 'kerne');
  væske.sidst(!overgang && (vist === tegninger.kerne || (vist === tegninger.celle && tegninger.celle.hel()) || (vist === plade && plade.dækker())));
  væske.opdater(dt);
  navneskilt.flyt();
  lp.opdater(dt);
  o2.opdater();
  o3.opdater(dt);
  o4.opdater(dt);
  tjekZoom();
}

// ---------- Byg stigen ----------
// iForløb: forløbets byggestige, hvor de første FL_BYGGET trin er bygget, og de sidste har både A/T og G/C
function startByg(iForløb = false) {
  lp.stop(false);
  o3.stopLab(false);
  o4.stopLab(false);
  rydBeskeder();
  lukHvorfor();
  let streng = nyByggestreng();
  while (iForløb && !(/[AT]/.test(streng.slice(FL_BYGGET)) && /[GC]/.test(streng.slice(FL_BYGGET)))) streng = nyByggestreng();
  byg = { streng, bygget: iForløb ? FL_BYGGET : 0, forløb: iForløb };
  stige.sætSekvens(byg.streng, byg.bygget);
  $('livByg').classList.add('i-gang');
  gåTil('stige');
  verden.styring.autoRotateSpeed = 0.2;
  opdaterByg();
}

function stopByg() {
  if (!byg) return;
  byg = null;
  stige.sætSekvens(HBB_START);
  $('livByg').classList.remove('i-gang');
  verden.styring.autoRotateSpeed = DREJ;
  if (vist === stige) gåTil(niveau === 'atomer' ? 'atomer' : 'stige');
  opdaterByg();
}

function vælgBase(b) {
  if (!byg || byg.bygget >= BYG_TRIN) return;
  const a = byg.streng[byg.bygget];
  const grund = parGrund(a, b);
  const { titel, tekst } = PAR_TEKST[grund](a, b);
  if (grund === 'passer') {
    lyd.proton();
    byg.bygget++;
    stige.sætBygget(byg.bygget);
    if (byg.forløb) forløbVink(''); // et vink om det forkerte bogstav gælder ikke længere
    if (byg.bygget >= BYG_TRIN && !byg.forløb) { // udfordringen "Byg en stige med 8 trin" er ikke en del af forløbet
      løs('liv-byg');
      visBesked({ titel: 'Stigen er færdig', tekst: 'Zoom ind, og se atomerne og de gule hydrogenbindinger mellem baserne.', varighed: 7000 });
    }
  } else {
    lyd.nej();
    stige.visForkert(b);
    // I forløbet et kort vink i linjen, ikke laboratoriets ⚠-boks med δ+ og δ− (Fable E14, mønster A)
    if (byg.forløb) forløbVink(`${a} passer ikke til ${b}. A hører sammen med T, og G med C.`);
    else visBesked({ titel, tekst, type: 'advarsel', varighed: 9000 });
    løs('liv-forkert');
  }
  opdaterByg();
}

function opdaterByg() {
  $('livBygStart').hidden = Boolean(byg);
  $('livBygIGang').hidden = !byg;
  const iLab = o3.lab() || o4.lab();
  $('livByg').hidden = Boolean(lp.tilstand) || iLab; // mens L2, kopien eller pladen kører, står kun deres knapper fremme
  $('livProtein').hidden = Boolean(byg) || iLab;
  $('livKopi').hidden = Boolean(byg) || Boolean(lp.tilstand) || o4.lab();
  $('livPlade').hidden = Boolean(byg) || Boolean(lp.tilstand) || o3.lab();
  // Turene står ikke fremme, mens L2, kopien eller pladen kører (ellers får venstre panel en rullebjælke ved 1150 px). "Stop" viser dem igen.
  document.querySelector('#liv .liv-forløb-liste').hidden = Boolean(lp.tilstand) || iLab;
  if (!byg) return;
  const færdig = byg.bygget >= BYG_TRIN;
  $('livBygTekst').innerHTML = færdig
    ? `Færdig: ${BYG_TRIN} trin ★`
    : `Trin ${byg.bygget + 1} af ${BYG_TRIN}. Hvem passer til <strong class="liv-bogstav" style="--farve:var(--base-${byg.streng[byg.bygget]})">${byg.streng[byg.bygget]}</strong>?`;
  for (const k of document.querySelectorAll('[data-liv-base]')) k.disabled = færdig;
  opdaterMission();
}

// ---------- Panelet ----------
// kunTal: kun tallene har ændret sig (L2 opdaterer dem undervejs)
function opdaterPanel(kunTal = false) {
  const iProtein = niveau === 'protein' && lp?.tilstand;
  const iKopi = niveau === 'protein' && o3?.lab();
  const iPlade = niveau === 'plade';
  const n = iProtein ? lp.tekster() : iKopi ? o3.tekster() : iPlade ? PLADE_PANEL : NIVEAUER.find((x) => x.id === niveau) ?? NIVEAUER[0];
  const nøgle = iProtein ? `protein|${lp.tilstand}|${lp.trin()}` : iKopi ? 'kopi' : iPlade ? 'plade' : `${niveau}|${Boolean(byg)}`;
  const tal = () => n.tal.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  if (nøgle === panelNøgle && iProtein) {
    const html = tal();
    if ($('livTal').innerHTML !== html) $('livTal').innerHTML = html;
    if (kunTal) return;
  }
  for (const b of document.querySelectorAll('[data-liv-niveau]')) b.classList.toggle('valgt', b.dataset.livNiveau === niveau);
  $('livVisH').hidden = niveau !== 'atomer' && niveau !== 'stige';
  if (nøgle !== panelNøgle) {
    panelNøgle = nøgle;
    $('livTitel').textContent = n.titel;
    // Stien i toplinjen (js/sti.js): "Liv › Stigen" (knappens korte navn) eller panelets titel (fx "Kopien")
    visSti('liv', [{ tekst: n.knap ?? n.titel, titel: n.titel }]);
    $('livTekst').textContent = n.tekst;
    $('livTal').innerHTML = tal();
    $('livEkstra').textContent = n.ekstra ?? '';
    // Det, der ikke er plads til fremme (budgettet: højst to tal og tre sætninger), står øverst i "Vil du vide mere?"
    const nørd = $('livNørdTrin');
    nørd.hidden = !n.nørd;
    nørd.querySelector('dl').innerHTML = (n.nørd?.tal ?? []).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    nørd.querySelector('p').textContent = n.nørd?.tekst ?? '';
    // "Hvorfor?"-kortene ved trinet (et id eller en liste, fx Stigen: hvad holder den sammen, og hvem fandt den)
    const kort = [n.hvorfor ?? []].flat();
    $('livHvorfor').hidden = !kort.length;
    $('livHvorfor').innerHTML = kort.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    // Et link til en gåde (Gåderne G2: ved Ribosomet)
    $('livGaade').hidden = !n.gåde;
    if (n.gåde) {
      const k = $('livGaade').firstElementChild;
      k.dataset.gaa = n.gåde[0];
      k.textContent = `${n.gåde[1]} ›`;
    }
    const farver = iPlade ? o4.farver() : o3?.kører() || iKopi ? o3.farver() : o2?.kører() ? o2.farver() : iProtein ? lp.farver() : FARVER[niveau === 'atomer' ? 'atomer' : niveau === 'stige' ? 'stige' : ''] ?? [];
    $('livFarver').innerHTML = farver.map(([t, f]) => `<li><span class="farveprik" style="background:${f}"></span>${t}</li>`).join('');
    $('livFarver').hidden = !farver.length;
    centrerVindue(); // på højkant ændrer panelernes tekst 3D-vinduets højde
  }
  opdaterMission();
}

const MISSION = {
  celle: 'Zoom ind mod cellekernen (den violette kugle).',
  kerne: 'Zoom ind på de farvede tråde: kromosomerne.',
  kromosom: 'Zoom ind på tråden, der er viklet om perlerne.',
  stige: 'Zoom helt ind til atomerne.',
  atomer: 'Find de gule hydrogenbindinger: to i A–T og tre i G–C.',
};

function opdaterMission() {
  if (!mission) return;
  let tekst;
  let kanVise = false;
  if (lp?.tilstand) tekst = lp.mission();
  else if (o3?.lab()) tekst = o3.mission();
  else if (o4?.lab()) tekst = o4.mission();
  else if (byg) tekst = byg.bygget >= BYG_TRIN ? 'Zoom ind og se atomerne, eller byg en ny stige.' : 'Vælg den base, der passer til den, der lyser.';
  else if (!fremgang.erLøst('liv-rejse')) {
    tekst = MISSION[niveau] ?? MISSION.celle;
    kanVise = niveau !== 'atomer';
  } else if (!fremgang.erLøst('liv-byg') || !fremgang.erLøst('liv-forkert')) tekst = 'Tryk "Byg stigen", og byg den anden halvdel.';
  else if (!fremgang.erLøst('liv-protein')) tekst = 'Tryk "Se genet blive læst", og se et gen blive til et protein.';
  else if (!fremgang.erLøst('liv-læs')) tekst = 'Tryk "Læs selv", og læs genet som et ribosom.';
  else if (OPGAVER_LIV.some((o) => !fremgang.erLøst(o.id))) tekst = 'Tryk "Skift et bogstav", og lav en mutation.';
  else tekst = 'Du har klaret opgaverne her ★. Zoom rundt, og se det hele igen.';
  mission.sæt({ tekst, kanVise });
}

// "Vis mig" zoomer ind til næste trin
function visMig() {
  const næste = næsteNiveau('ind');
  if (næste) gåTil(næste, 'ind');
}

// ---------- Forløbet "Opskriften i dig" (js/forloeb.js, drejebogen i docs/fable/E3-liv-drejebog.md) ----------
// Teksterne står i js/data/forloeb/opskriften.js. Her står det, der rører scenen i hvert trin. Hvert trins start sætter
// scenen, som den skal være (så "‹" virker).
// Stigen i trin 3 og 4 står tættere på end i laboratoriet, så trinene er store nok at ramme med en finger
const FL_TÆT = 0.62;
const flAfstand = () => afstand(niveau === 'atomer' ? 'stige' : niveau) * (flTrin === 'par' || flTrin === 'byg' ? FL_TÆT : 1);

function flStart(id, niveauId, zoom) {
  flTrin = id;
  flZoom = zoom;
  if (byg) stopByg();
  lp.stop(false);
  o3.stopLab(false);
  o4.stopLab(false);
  stige.fremhæv(-1);
  if (niveau !== niveauId || vist !== tegningFor(niveauId)) gåTil(niveauId);
  verden.målAfstand = flAfstand();
}

// Lyser et trin op (et tryk eller "Vis mig"). Er der et A, er trinet gjort, ellers siger en besked, hvad det var.
function flVælgTrin(k) {
  if (k < 0) return;
  const t = stige.stige.trin[k];
  stige.fremhæv(k);
  if (t.base === 'A' || t.partner === 'A') {
    flFundetA = true;
    lyd.proton();
  } else {
    lyd.klik();
    visBesked({ titel: `${t.base} og ${t.partner}`, tekst: 'Det trin har ikke et A. Find et grønt.', varighed: 4000 });
  }
}

// "Vis mig": et trin med A tæt på midten af stigen, helst et andet end det, der lyser
function flTrinMedA() {
  const trin = stige.stige.trin;
  const midt = (trin.length - 1) / 2;
  const med = trin.map((t, k) => k).filter((k) => trin[k].base === 'A' || trin[k].partner === 'A');
  med.sort((a, b) => Math.abs(a - midt) - Math.abs(b - midt));
  return med.find((k) => k !== stige.valgt) ?? med[0] ?? -1;
}

// Skiltene i scenen (stilguiden B20): over cellekernen (dens top), over stigen (det øverste trin), ved et A og ved hullet
const vedKernen = (v) => tegninger.kerne.gruppe.localToWorld(v.set(0, tegninger.kerne.radius, 0));
const vedStigensTop = (v) => {
  const n = stige.stige?.trin.length ?? 0;
  const a = stige.trinPunkt(0, 0.5, v);
  const b = stige.trinPunkt(n - 1, 0.5, tSkilt);
  return b.y > a.y ? v.copy(b) : v;
};
const tSkilt = new THREE.Vector3();
let flSkiltA = -1; // trinet med A, skiltet "Grønt: A" peger på (trin 3)
const vedA = (v) => {
  const t = stige.stige?.trin[flSkiltA];
  return stige.trinPunkt(flSkiltA, t?.base === 'A' ? 0.25 : 0.75, v);
};
const vedHullet = (v) => stige.trinPunkt(stige.bygget, 0.8, v);

const baseKnap = (b) => ({ id: b, tekst: b, kugle: `liv-base-kugle base-${b}`, gør: () => vælgBase(b), aktiv: () => Boolean(byg) && byg.bygget < BYG_TRIN });

const OPSKRIFT_DEL = {
  trin: {
    celle: {
      start: () => flStart('celle', 'celle', 'kerne'),
      skilte: [{ tekst: 'Cellekernen', punkt: vedKernen }],
      knapper: [{ id: 'ind', tekst: 'Zoom ind ›', gør: () => gåTil('kerne', 'ind'), aktiv: () => niveau === 'celle' }],
      færdig: () => niveau === 'kerne',
      visMig: () => gåTil('kerne', 'ind'),
    },
    traade: {
      start: () => flStart('traade', 'kerne', 'stige'),
      skilte: [{ tekst: 'Helt tæt på en tråd', punkt: vedStigensTop }],
      knapper: [{ id: 'ind', tekst: 'Kom helt tæt på ›', gør: () => gåTil('stige', 'ind'), aktiv: () => niveau === 'kerne' }],
      færdig: () => vist === stige,
      visMig: () => gåTil('stige', 'ind'),
    },
    par: {
      start: () => {
        flStart('par', 'stige', null);
        flFundetA = false;
        flSkiltA = flTrinMedA();
      },
      skilte: [{ tekst: 'Grønt: A', punkt: vedA, når: 'gør' }],
      // Basernes farver stort i linjen (Fable E14: nøglen til venstre var 12 px, og bogstaverne står kun på det trin, der lyser)
      nøgle: ['A', 'T', 'G', 'C'].map((b) => ({ tekst: b, klasse: `base-${b}` })),
      færdig: () => flFundetA,
      visMig: () => flVælgTrin(flTrinMedA()),
    },
    byg: {
      start: () => {
        flStart('byg', 'stige', null);
        startByg(true);
        verden.målAfstand = flAfstand(); // startByg flyver til stigens afstand
      },
      skilte: [{ tekst: 'Hullet', punkt: vedHullet, når: 'gør' }],
      knapper: ['A', 'T', 'G', 'C'].map(baseKnap),
      færdig: () => Boolean(byg) && byg.bygget >= BYG_TRIN,
      visMig: () => vælgBase(PARTNER_AF[byg.streng[byg.bygget]]),
    },
  },
  layout: () => {
    sætGrænser(niveau === 'atomer' ? 'stige' : niveau);
    verden.målAfstand = flAfstand();
  },
  slutTekst: () => 'Du kendte kun den ene side, og så kendte du den anden. Sådan kopierer cellen sit DNA, hver gang den deler sig.',
  veje: [
    { tekst: 'Leg frit', primær: true },
    { tur: 'ordene', gør: () => requestAnimationFrame(startOrdene) },
    { tekst: 'Zoom helt ind til atomerne', gør: () => requestAnimationFrame(() => { centrerVindue(); gåTil('atomer', 'ind'); }) },
  ],
  slut: () => {
    flTrin = null;
    flZoom = null;
    if (byg) stopByg(); // byggestigen bliver til HBB-stigen igen
    stige.fremhæv(-1);
    panelNøgle = '';
    opdaterPanel();
    lavForløbListe();
  },
};
const PARTNER_AF = { A: 'T', T: 'A', G: 'C', C: 'G' };

function startOpskriften() {
  if (!aktiv) return;
  startForløb(OPSKRIFTEN, OPSKRIFT_DEL);
}

function startOrdene() {
  if (!aktiv) return;
  startForløb(ORDENE, o2.del);
}

function startKopien() {
  if (!aktiv) return;
  o3.stopLab(false);
  o4.stopLab(false);
  startForløb(KOPIEN, o3.del);
}

function startFejlen() {
  if (!aktiv) return;
  o3.stopLab(false);
  o4.stopLab(false);
  startForløb(FEJLEN, o4.del);
}

// Tryk i 3D-billedet (kun i forløbet, når trinet venter på en handling): et kort tryk uden at trække
function lavTryk() {
  const lærred = verden.renderer.domElement;
  let ned = null;
  lærred.addEventListener('pointerdown', (h) => {
    ned = aktiv && (flTrin || kanNavne() || o2.kører() || o3.vilTryk() || o4.vilTryk()) ? { id: h.pointerId, x: h.clientX, y: h.clientY, t: performance.now() } : null;
  });
  lærred.addEventListener('pointerup', (h) => {
    if (!ned || h.pointerId !== ned.id) return;
    const kort = performance.now() - ned.t < 600 && Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 12;
    ned = null;
    if (kort) tryk(h.clientX, h.clientY, h.pointerType === 'mouse' ? 4 : 12);
  });
}

function sætStråle(x, y) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
}

// Tryk på en ting i cellen giver dens navn (kun når man leger frit: på turen er det cellekernen, det handler om)
const kanNavne = () => niveau === 'celle' && vist === tegninger.celle && !kørerForløb() && !introKører();

function tryk(x, y, finger = 4) {
  if (!aktiv || overgang) return;
  if (kanNavne()) {
    sætStråle(x, y);
    const ting = tegninger.celle.ved(stråle.ray, finger);
    if (!ting || !CELLE_TING[ting.id]) return navneskilt.skjul();
    lyd.klik();
    return navneskilt.vis(ting.id, CELLE_TING[ting.id], ting.punkt);
  }
  const iLab = (o3.lab() || o4.lab()) && !kørerForløb();
  // Også mens man gætter (stilguiden B4): Så toner gættet væk
  if (!iLab && ((!flTrin && !o2.kører() && !o3.kører() && !o4.kører()) || !forløbVenter())) return;
  sætStråle(x, y);
  const rammer = (t) => {
    t.mål.getWorldPosition(tV);
    return stråle.ray.distanceToPoint(tV) < t.målRadius * t.gruppe.scale.x;
  };
  if (!iLab) forløbRørt(); // et tryk i scenen, mens man gætter, lader gættet tone væk
  if (o2.kører()) o2.tryk(stråle.ray);
  else if (o4.kører() || (iLab && o4.lab())) o4.tryk(stråle.ray);
  else if (o3.kører() || iLab) o3.tryk(stråle.ray);
  else if (flTrin === 'celle' && niveau === 'celle' && tegninger.celle.klar() && rammer(tegninger.celle)) gåTil('kerne', 'ind');
  else if (flTrin === 'traade' && niveau === 'kerne' && rammer(tegninger.kerne)) gåTil('stige', 'ind');
  else if (flTrin === 'par' && vist === stige) flVælgTrin(stige.trinVed(stråle.ray));
}

// De tre ture øverst i venstre panel (✓, når den er taget): et tryk tager den (igen)
function lavForløbListe() {
  for (const [data, id, om] of [[OPSKRIFTEN, 'livForløbOpskriften', 'Fire korte trin: Hvad er DNA?'], [ORDENE, 'livForløbOrdene', 'Fem korte trin: Hvordan bliver bogstaverne til et protein?'], [KOPIEN, 'livForløbKopien', 'Fire korte trin: Hvordan kopierer cellen sit DNA?'], [FEJLEN, 'livForløbFejlen', 'Fire korte trin: Hvordan kan en fejl hjælpe?']]) {
    const taget = fremgang.forløbTaget(data.id);
    const b = $(id);
    b.classList.toggle('løst', taget);
    b.querySelector('.flueben').textContent = taget ? '✓' : '▶';
    b.title = taget ? 'Taget. Tryk for at tage den igen.' : om;
  }
}

// ---------- Opgaverne ----------
function lavOpgaveliste() {
  const liste = $('livOpgaver');
  liste.innerHTML = '';
  $('livOpgaveTal').textContent = `${fremgang.antalLøste(OPGAVER_LIV.map((o) => o.id))} af ${OPGAVER_LIV.length} ★`;
  for (const o of OPGAVER_LIV) {
    const li = document.createElement('li');
    const løst = fremgang.erLøst(o.id);
    li.className = løst ? 'løst' : '';
    li.innerHTML = `<span class="flueben">${løst ? '★' : '☆'}</span><span class="opgave-titel"></span>`;
    li.querySelector('.opgave-titel').textContent = o.titel;
    li.title = løst ? o.fakta : o.tip;
    li.addEventListener('click', () => visBesked({ titel: o.titel, tekst: løst ? o.fakta : `Tip: ${o.tip}`, varighed: 8000 }));
    liste.append(li);
  }
  forfraKnap(liste, { ider: OPGAVER_LIV.map((o) => o.id), del: 'Liv', efter: () => { besøgt = new Set(NIVEAU_IDER.includes(niveau) ? [niveau] : []); lavOpgaveliste(); opdaterMission(); } });
}

function løs(id) {
  const o = OPGAVER_LIV.find((x) => x.id === id);
  if (!o || !fremgang.løs(id)) return;
  lyd.klaret();
  visBesked({ titel: `Opgave klaret: ${o.titel} ★`, tekst: o.fakta, type: 'klaret', varighed: 8000 });
  lavOpgaveliste();
  opdaterMission();
}

// ---------- Start og stop ----------
export function startLiv() {
  aktiv = true;
  sætVindue($('livVindue'));
  verden.styring.autoRotate = true;
  verden.styring.autoRotateSpeed = DREJ;
  verden.opdateringer.add(opdater);
  besøgt = new Set();
  lavOpgaveliste();
  vist = null;
  niveau = 'celle';
  panelNøgle = '';
  gåTil('celle', 'ind');
  opdaterByg();
  lavForløbListe();
  // Fra Gåderne (data-gaa="liv:protein") åbnes den del, man kom for. Ellers starter forløbet af sig selv første gang,
  // og når man kommer fra dets link eller "Din fremgang".
  const del = tagVentLiv();
  if (del) visDel(del);
  else {
    const fl = tagVentForløb([OPSKRIFTEN.id, ORDENE.id, KOPIEN.id, FEJLEN.id]) ?? (starterSelv(OPSKRIFTEN) ? OPSKRIFTEN.id : null);
    if (fl === ORDENE.id) startOrdene();
    else if (fl === KOPIEN.id) startKopien();
    else if (fl === FEJLEN.id) startFejlen();
    else if (fl) startOpskriften();
  }
}

// Åbner en del af Liv fra en knap data-gaa="liv:protein" (js/gaa.js): 'protein' starter "Se genet blive læst"
export function visDel(id) {
  if (id !== 'protein') return;
  stopForløb(); // et forløb, der står åbent, giver plads
  o3.stopLab(false);
  o4.stopLab(false);
  lp.start('genet');
}

// Introturens dør (js/introtur.js): DNA'ets atomer med det samme, uden toning. Kameraet er turens.
export function tilIntro() {
  gåTil('atomer', 'ind');
  overgang = null;
  for (const t of Object.values(tegninger)) { t.sætSynlighed(t === stige ? 1 : 0); t.gruppe.scale.setScalar(1); }
  væske.vis(false);
  return {};
}

export function stopLiv() {
  stopForløb();
  aktiv = false;
  if (byg) stopByg();
  lp.stop(false);
  o3.stopLab(false);
  o4.stopLab(false);
  verden.opdateringer.delete(opdater);
  slutOvergang();
  for (const t of Object.values(tegninger)) {
    t.sætSynlighed(0);
    t.gruppe.scale.setScalar(1);
  }
  væske.vis(false);
  vist = null;
  stårFast = false;
  navneskilt.skjul();
  stopKamera();
  $('hjælpLiv').classList.add('skjult');
}

// Til tests (med ?test i adressen)
export function testAdgang() {
  return {
    aktiv: () => aktiv,
    niveau: () => niveau,
    overgang: () => Boolean(overgang),
    blanding: () => stige.blanding,
    gåTil: (id) => gåTil(id),
    zoomTil: (faktor) => {
      // Sætter kameraet til faktor gange trinets afstand (som når man selv zoomer)
      verden.målAfstand = null;
      const k = verden.kamera;
      const r = k.position.clone().sub(verden.styring.target);
      k.position.copy(verden.styring.target).add(r.setLength(afstand(niveau === 'atomer' ? 'stige' : niveau) * faktor));
    },
    afstand: (id) => afstand(id),
    // Cellen fra Blender: { på, klar, åbnet, tid }. celleNavn: navnet på skiltet, der står fremme
    celle: () => { const c = tegninger.celle.blender(); return c && { på: c.på, klar: c.klar, åbnet: c.åbnet, tid: c.tid }; },
    celleKlar: () => tegninger.celle.klar(),
    celleÅbn: (t, hold) => tegninger.celle.blender()?.åbn(t, hold),
    celleNavn: () => navneskilt.id(),
    plade: () => plade.blender(), // pladen fra Blender: { på, klar, prik(i) }, eller null med ?plade=gammel
    væske: () => væske.test(), // { til, sted, vægte, tegnes }
    // Hvor cellens og cellekernens kerne er (midten og radius), til skiftet mellem dem
    kerner: () => {
      const { celle, kerne } = tegninger;
      return { celle: { midt: celle.mål.getWorldPosition(new THREE.Vector3()).toArray(), r: celle.målRadius * celle.gruppe.scale.x }, kerne: { midt: kerne.gruppe.position.toArray(), r: kerne.radius * kerne.gruppe.scale.x } };
    },
    // Et punkt på skærmen, hvor et tryk rammer en ting (id fra js/data/liv/cellen.js), fundet ved at prøve et gitter over cellen
    cellePunkt: (id) => {
      const h = verden.hul, n = 40;
      for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) {
        const x = h.left + (h.width * ((i * 17) % n)) / n, y = h.top + (h.height * ((j * 13) % n)) / n;
        if (document.elementFromPoint(x, y) !== verden.renderer.domElement) continue;
        sætStråle(x, y);
        if (tegninger.celle.ved(stråle.ray, 4)?.id === id) return { x, y };
      }
      return null;
    },
    antal: () => ({ kugler: stige.kugler.count, pinde: stige.pinde.count, streger: stige.streger.count, trin: stige.trinene.count }),
    sekvens: () => stige.sekvens,
    byg: () => (byg ? { ...byg } : null),
    startByg,
    stopByg,
    vælgBase,
    markører: () => stige.markører.count,
    synlige: () => Object.entries(tegninger).filter(([, t]) => t.gruppe.visible).map(([id]) => id),
    mission: () => document.querySelector('#livMission .mission-tekst').textContent,
    protein: () => lp.test(),
    proteinStart: (t) => lp.start(t),
    proteinStop: () => lp.stop(),
    proteinSpol: (sek) => lp.spol(sek),
    proteinSvar: (aa) => lp.svar(aa),
    proteinSkift: (i, pos, base) => lp.skiftBogstav(i, pos, base),
    proteinKodon: (i) => lp.vælgKodon(i),
    forløb: forløbTest(),
    startForløb: () => startOpskriften(),
    startOrdene: () => startOrdene(),
    ordene: () => o2.test(),
    // Et tryk midt på ord i (som en finger) i forløbet "Hvad står der i opskriften?"
    ordPunkt: (i) => {
      const p = protein.ordPunkt(i, new THREE.Vector3(), -0.6).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    tilstandProtein: () => protein.tilstand,
    hæm: () => protein.hæmTal(), // den foldede kæde i Å og de tre andre kæder
    ribosom: () => protein.ribosom.slags(), // 'blender', 'æg' (reserven) eller null (ikke hentet endnu)
    ribosomTal: () => ({ ...protein.ribosom.test(), bud: protein.budbringere.map((b) => ({ synlig: b.gruppe.visible, perle: b.perle.getWorldPosition(new THREE.Vector3()).toArray() })) }),
    fokusKører: () => fokusKører(), // kameraet glider endnu hen til trinets fokus (F3)
    // Turen "Kopien" og "Leg frit: Kopien" (L3)
    startKopien: () => startKopien(),
    kopien: () => o3.test(),
    kopiSpol: (sek) => o3.spol(sek),
    kopiLab: () => o3.startLab(),
    kopiIgen: () => o3.labIgen(),
    kopiLyn: () => o3.lynOp(),
    trækker: () => o3.trækker(),
    // Turen "Fejlen, der hjalp" og "Leg frit: pladen" (L4)
    startFejlen: () => startFejlen(),
    fejlen: () => o4.test(),
    fejlenSpol: (sek) => o4.spol(sek),
    fejlenKol: () => plade.kol,
    pladeLab: () => o4.startLab(),
    pladeIgen: () => o4.labIgen(),
    pladeSpring: (til) => o4.sætSpring(til),
    // Et punkt på skærmen midt på felt (k, j) på pladen, til et tryk i testen
    pladePunkt: (k, j) => {
      const p = plade.punkt(k, j).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    styring: () => verden.styring.enabled,
    // Et punkt på skærmen midt på et par (halvdel h, plads k) eller på lynlåsen (h udeladt)
    kopiPunkt: (h, k) => {
      const p = h == null ? protein.lynlåsPunkt() : protein.kopiPunkt(h, k);
      p.project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    // Hvor lynlåsen er, hvis den står i et punkt på skærmen (x, y), til et træk i testen
    kopiSkærm: (x) => {
      const p = new THREE.Vector3(x, 0, 0);
      protein.indhold.localToWorld(p).project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    // Et tryk i 3D-billedet midt på et trin (k) eller på midten af tegningen (k udeladt), som en finger ville gøre det
    trykPunkt: (k) => {
      const p = new THREE.Vector3();
      if (k == null) (vist === stige ? p.set(0, 0, 0) : tegningFor(niveau).mål.getWorldPosition(p));
      else {
        const t = stige.stige.trin[k];
        p.set(t.midt[0] * S, t.midt[2] * S, -t.midt[1] * S);
        stige.gruppe.localToWorld(p);
      }
      p.project(verden.kamera);
      const r = verden.renderer.domElement.getBoundingClientRect();
      return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
    },
    trinMedA: () => flTrinMedA(),
    stille: () => !overgang && verden.målAfstand == null, // overgangen og kameraets zoom er færdige
    valgtTrin: () => stige.valgt,
  };
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavLiv as lav, startLiv as start, stopLiv as stop };
