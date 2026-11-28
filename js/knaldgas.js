// Knaldgassen (Molekyler M3, docs/plan-molekyler.md afsnit 4). Fra 19. november 2026 i Ild (js/ild.js er værten, før
// "Del elektroner" i Molekyler). Værtens skærm og 3D-vindue gives til lavKnaldgas.
// En lukket boks med 4 H₂ og 2 O₂, der flyver rundt. Uden gnist sker der ingenting (stødene er alt for svage).
// "Gnist" river et H₂ over, og en kæde af radikaler (H, O og OH) laver 4 H₂O. Måleren viser, hvad det har kostet at
// bryde bindingerne, og hvad man har fået for de nye. Forskellen bliver til fart (varme), og boksen gløder.
// Reglerne og energien står i js/data/knaldgas.js (uden Three.js). Tegningen er MolekyleTegning fra js/molekyle3d.js.
// M2 i docs/plan-mindre-paa-skaermen.md (28. november 2026): turen "Hvor kommer varmen fra?" i tre trin (teksterne i
// js/data/forloeb/knaldgas.js), et tydeligt slut (visFærdig: "4 vandmolekyler ✓" midt i scenen), én stemme (ingen besked
// siger det samme som panelet, og pillerne venter, mens kæden kører), højre panel foldet første gang på telefon på langs og
// tonet ned under kæden, og stien "Ild › Knaldgas" i toplinjen.

import * as THREE from 'three';
import { verden, sætVindue, passerTil, stopKamera, begrænsDrejning, ROLIG, lavPrikTekstur } from './scene3d.js';
import { startForløb, stopForløb, starterSelv, kørerForløb, forløbFase, forløbRørt } from './forloeb.js';
import { KNALDGAS_1 } from './data/forloeb/knaldgas.js';
import { foldFørsteGang } from './paneler.js';
import { MolekyleTegning } from './molekyle3d.js';
import * as K from './data/knaldgas.js';
import { OPGAVER_BYG, opgaveKlaret, KNALD_STØD } from './data/molekyler-byg.js';
import { lyd } from './lyd.js';
import { visBesked, bundIVindue, dæmpPiller } from './beskeder.js';
import { lavTidsknap } from './pause.js';
import { lavNæsteSkridt, lavNæsteSkridtKort } from './lag.js';
import * as fremgang from './fremgang.js';

const TEMPO = ROLIG ? 0.5 : 1; // "reducer bevægelse": alt flyver halvt så hurtigt
const LANGSOM = 0.25; // tidsknappens ▷: så man kan følge kæden
const GLIMT = 10; // så mange lysglimt på én gang (gnisten og reaktionerne)
const GLIMT_TID = 0.45; // sekunder
const MÅLER_MAKS = 40; // eV: så meget kan bjælkerne vise (de vokser, hvis der bliver brudt og dannet mere)
const fmt = (x, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−');
const KÆDE_TUR = ROLIG ? 1 : 0.5; // i turen går kæden halvt så hurtigt, så man kan følge den (stilguiden B10)
const HURTIG = 4; // "Næste ›" i trin 1, før der har været nok stød: tiden går 4 gange så hurtigt
const REGNSKAB_TID = 2.4; // sekunder: måleren fyldes i turens trin 3 (først brudt, så dannet, så forskellen)
const LAV = matchMedia('(max-height: 500px) and (orientation: landscape)'); // telefon på langs
// Kameraet i turen (F3): hele boksen, og i trin 3 lidt højere, så måleren nederst ikke dækker den
const FOKUS = {
  hele: { mål: [0, 0, 0], kasse: [10.5, 10.5] },
  maaler: { mål: [0, -3.2, 0], kasse: [9.5, 12.5] },
};

let aktiv = false;
let rod = null;
let tegning = null;
let boksLinjer = null;
let boksFlader = null;
let pause = null;
let næste = null;
let boks = null;
let tid = 0;
let panelTid = 1;
let panelTekst = '';
let målerTekst = '';
let frø = null; // kun i testene: samme tilfældighed hver gang
let tilbage = () => {};
let vært = 'ild'; // skærmens id (klassen knaldgas sættes på den)
let vinduesId = 'ildVindue';
let turVenter = false; // turen skal starte, når boksen åbner (fra "↻ Tur" eller ?forloeb=knaldgas)
let hurtig = false;
let regnskab = null; // turens trin 3: { t: 0..1, kører }. null: måleren viser tallene, som de er
let panelRørt = false; // højre panel står helt frem igen, når man har rørt det under kæden
let færdigKort = null;
let stiTekst = '';
const glimt = [];
const tegneAtomer = [];
const tegneBånd = [];
const tegneRet = [];
const retVektorer = [];
const tQ = new THREE.Quaternion();
const tA = new THREE.Vector3();
const tV = new THREE.Vector3();
const KANT_KOLD = new THREE.Color(0.25, 0.45, 0.95);
const KANT_VARM = new THREE.Color(2.4, 1.0, 0.3);
const FLADE_KOLD = new THREE.Color(0.02, 0.04, 0.1);
const FLADE_VARM = new THREE.Color(0.42, 0.15, 0.04);

const $ = (id) => document.getElementById(id);

// tilbage: "Tilbage til bordet". vært og vindue: skærmens id og 3D-vinduets id.
export function lavKnaldgas({ tilbage: t, vært: v = 'ild', vindue: vi = 'ildVindue' }) {
  tilbage = t;
  vært = v;
  vinduesId = vi;
  rod = new THREE.Group();
  rod.visible = false;
  verden.scene.add(rod);
  tegning = new MolekyleTegning();
  rod.add(tegning.gruppe);
  for (let i = 0; i < 12; i++) tegneAtomer.push({ symbol: 'H', p: new THREE.Vector3(), lys: 0, stor: false, q: 0 });
  for (let i = 0; i < 40; i++) retVektorer.push([0, 0, 0]);
  // Boksen: kanter og svage vægge, der gløder, når gassen bliver varm
  const B = K.BOKS;
  const geo = new THREE.BoxGeometry(2 * B, 2 * B, 2 * B);
  boksLinjer = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: KANT_KOLD.clone(), transparent: true, opacity: 0.85 }));
  boksFlader = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: FLADE_KOLD.clone(), transparent: true, opacity: 0.6, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  rod.add(boksFlader, boksLinjer);
  // Lysglimt (gnisten og hver reaktion)
  const tekstur = lavPrikTekstur(true);
  for (let i = 0; i < GLIMT; i++) {
    const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s2.visible = false;
    s2.renderOrder = 9;
    rod.add(s2);
    glimt.push({ s: s2, tid: 0, liv: 0, stor: 1 });
  }
  lavPanel();
  nyBoks();
  opdaterStjerner();
  // Et tryk i scenen, mens man gætter, er "jeg vil prøve selv" (stilguiden B4)
  verden.renderer.domElement.addEventListener('pointerdown', () => {
    if (aktiv && iTur() && forløbFase() === 'gæt') forløbRørt();
  });
  for (const type of ['pointerdown', 'focusin']) {
    $('knaldInfo').addEventListener(type, () => {
      if (panelRørt) return;
      panelRørt = true;
      $('knaldInfo').classList.remove('tonet');
    });
  }
}

function lavPanel() {
  const vindue = $(vinduesId);
  const kort = lavNæsteSkridtKort(vindue, 'knaldMission');
  kort.classList.add('knald-kun');
  næste = lavNæsteSkridt(kort, { visMig: () => tænd() });
  // Måleren og tidsknappen nederst i 3D-billedet
  const række = document.createElement('div');
  række.className = 'bjælke-række knald-kun';
  række.id = 'knaldBund';
  række.innerHTML = `<div class="knald-måler" id="knaldMåler" role="group" aria-label="Energien i eV">
      <div class="km-top"><span class="km-navn">Energien</span><span class="km-sum">Forskel: <strong id="knaldForskel">0,0 eV</strong></span></div>
      <div class="km-række"><span class="km-navn">Brudt (koster)</span><span class="km-spor"><span class="km-fyld brudt" id="knaldBrudtFyld"></span></span><strong id="knaldBrudt">0,0</strong></div>
      <div class="km-række"><span class="km-navn">Dannet (får)</span><span class="km-spor"><span class="km-fyld dannet" id="knaldDannetFyld"></span></span><strong id="knaldDannet">0,0</strong></div>
    </div>`;
  bundIVindue(vindue).append(række);
  pause = lavTidsknap({ holder: række, aktiv: () => aktiv });
  // Tælleren øverst i midten (stilguiden B12): stødene og bindingerne før gnisten, vandet under kæden
  const tæller = document.createElement('p');
  tæller.className = 'ild-tæller knald-tæller knald-kun';
  tæller.id = 'knaldTæller';
  tæller.setAttribute('aria-live', 'polite');
  tæller.hidden = true;
  vindue.append(tæller);
  pause.langsom('4 gange langsommere, så du kan følge kæden');
  række.querySelector('.tidsknap').id = 'knaldTid';

  $('knaldGnist').addEventListener('click', () => tænd());
  $('knaldForfra').addEventListener('click', () => {
    lyd.klik();
    nyBoks();
  });
  // Opgaverne (★, data i OPGAVER_BYG med knaldgas, gemt under de samme id'er som før flytningen)
  const liste = $('knaldOpgaver');
  for (const o of OPGAVER_BYG.filter((x) => x.knaldgas)) {
    const b = document.createElement('button');
    b.className = 'chip byg-opgave';
    b.dataset.bygOpgave = o.id;
    b.innerHTML = '<span class="bo-stjerne" aria-hidden="true"></span> <span class="bo-navn"></span>';
    b.querySelector('.bo-navn').textContent = o.kort;
    b.addEventListener('click', () => {
      lyd.klik();
      const løst = fremgang.erLøst(o.id);
      visBesked({ titel: `${løst ? '★ ' : ''}${o.titel.replace('Del elektroner: ', '')}`, tekst: løst ? o.fakta : `Tip: ${o.tip}`, type: 'info', varighed: 9000 });
    });
    liste.append(b);
  }
}

function nyBoks() {
  boks = K.lavBoks(frø == null ? Math.random : K.lavTilfældig(frø));
  for (const g of glimt) {
    g.liv = 0;
    g.s.visible = false;
  }
  panelTekst = '';
  målerTekst = '';
  hurtig = false;
  panelRørt = false;
  lukFærdig();
  if (!kørerForløb()) dæmpPiller(false);
  if (aktiv) {
    opdaterPanel();
    tegn();
  }
}

const iTur = () => kørerForløb() === KNALDGAS_1.id;

// Gnisten (knappen og "Vis mig")
function tænd() {
  if (!aktiv || boks.tændt || boks.færdig) return;
  lyd.klik();
  const e = K.gnist(boks);
  if (!e) return;
  lyd.spaltning();
  // (Ingen besked: Panelet siger, hvad gnisten gjorde. Pillerne venter, til kæden er færdig, F5)
  if (!kørerForløb()) dæmpPiller(true);
  panelTekst = '';
  opdaterPanel();
}

// ---------- Opgaverne ----------
// Giver de opgaver, der lige er klaret (færdigkortet viser dem, F6)
function tjekOpgaver() {
  const knald = { stød: boks.tændt ? 0 : boks.stød, vand: K.tæl(boks).H2O };
  let besked = false;
  const klaret = [];
  for (const o of OPGAVER_BYG) {
    if (!o.knaldgas || fremgang.erLøst(o.id) || !opgaveKlaret(o, { knald })) continue;
    fremgang.løs(o.id);
    klaret.push(o);
    if (!besked) {
      lyd.klaret();
      visBesked({ titel: `Opgave klaret: ${o.kort} ★`, tekst: o.fakta, type: 'klaret', varighed: 9000 });
      besked = true;
    }
  }
  if (besked) opdaterStjerner();
  return klaret;
}

// ---------- Hvert billede ----------
function opdater(dt) {
  if (!aktiv) return;
  // I turen står boksen stille, mens man gætter (stilguiden B13), og kæden går halvt så hurtigt (B10)
  const frys = iTur() && forløbFase() === 'gæt';
  const fart = (pause.tilstand === 'langsom' ? LANGSOM : 1) * TEMPO * (iTur() && boks.tændt ? KÆDE_TUR : 1) * (hurtig && !boks.tændt ? HURTIG : 1);
  const tiden = pause.til || frys ? 0 : Math.min(dt, 0.05) * fart;
  if (regnskab?.kører && !pause.til) {
    regnskab.t = Math.min(1, regnskab.t + dt / REGNSKAB_TID);
    if (regnskab.t >= 1) regnskab.kører = false;
    panelTid = 1;
  }
  if (tiden > 0) {
    tid += tiden;
    const varFærdig = boks.færdig;
    K.skridt(boks, tiden);
    for (const h of boks.hændelser) nytGlimt(h);
    if (boks.hændelser.length) {
      panelTid = 1; // panelet skal følge med med det samme
      if (!varFærdig && boks.færdig) færdig();
    }
    boks.hændelser.length = 0;
    for (const g of glimt) {
      if (g.liv <= 0) continue;
      g.liv -= tiden;
      const t = Math.max(0, g.liv / GLIMT_TID);
      g.s.visible = g.liv > 0;
      g.s.material.opacity = (ROLIG ? 0.4 : 1) * t;
      g.s.scale.setScalar(g.stor * (ROLIG ? 1 : 0.6 + 0.8 * (1 - t)));
    }
  }
  tegn();
  panelTid += dt;
  if (panelTid > 0.25) {
    panelTid = 0;
    tjekOpgaver();
    opdaterPanel();
  }
}

function nytGlimt(h) {
  const g = glimt.find((x) => x.liv <= 0) ?? glimt[0];
  g.liv = GLIMT_TID * (h.slags === 'gnist' ? 2 : 1);
  g.stor = h.slags === 'gnist' ? 9 : 3 + Math.min(4, Math.abs(h.energi ?? 0));
  g.s.position.set(h.p[0], h.p[1], h.p[2]);
  g.s.material.color.setRGB(...(h.slags === 'gnist' ? [2.2, 2.0, 1.4] : (h.energi ?? 0) > 0 ? [0.6, 0.9, 2.0] : [2.2, 1.2, 0.4]));
  g.s.visible = true;
}

// Kæden er færdig: Et tydeligt slut midt i scenen (F6). I turen et kort mærke (linjen fører videre), i laboratoriet
// kortet med "Forfra" og "Til bordet". En opgave, der lige er klaret, står i kortet (pillen står kun i loggen).
function færdig() {
  lyd.opdaget();
  const klaret = tjekOpgaver(); // (mens pillerne stadig venter)
  if (iTur()) visFærdig($(vært), { titel: '4 vandmolekyler' });
  else {
    visFærdig($(vært), {
      titel: '4 vandmolekyler',
      tekst: 'Øvelsen er færdig: Alt blev til vand, og der er intet H₂ eller O₂ tilbage.',
      stjerne: klaret.map((o) => `★ Opgave klaret: ${o.kort}`).join(' '),
      veje: [
        { tekst: 'Forfra', primær: true, gør: () => nyBoks() },
        { tekst: 'Til bordet ›', gør: () => tilbage() },
      ],
    });
    dæmpPiller(false);
  }
}

// ---------- Et tydeligt slut (F6) ----------
// visFærdig(skærm, { titel, tekst, stjerne, veje }): et kort midt i scenen. Uden veje er det et mærke ("4 vandmolekyler ✓"),
// der kommer stort frem og glider op (stilguiden B12), fx når et trin i turen er gjort. Med veje står det, til man vælger
// en vej eller trykker i scenen, og scenen tones lidt ned bagved (den er færdig). Den første vej er den fyldte knap (A3).
// Formen er den, planen giver den fælles visFærdig i js/forloeb.js (M3), så M3 kan flytte den derover.
export function visFærdig(skærm, { titel, tekst = '', stjerne = '', veje = [] }) {
  lukFærdig();
  const lag = document.createElement('div');
  lag.className = `færdig-lag${veje.length ? '' : ' mærke'}`;
  const kort = document.createElement('div');
  kort.className = 'færdig-kort';
  kort.setAttribute('role', 'status');
  kort.innerHTML = `<p class="fk-titel"></p>${tekst ? '<p class="fk-tekst"></p>' : ''}${stjerne ? '<p class="fk-stjerne"></p>' : ''}${veje.length ? '<div class="fk-veje"></div>' : ''}`;
  kort.querySelector('.fk-titel').textContent = `${titel} ✓`;
  if (tekst) kort.querySelector('.fk-tekst').textContent = tekst;
  if (stjerne) kort.querySelector('.fk-stjerne').textContent = stjerne;
  veje.forEach((v, i) => {
    const b = document.createElement('button');
    b.className = `knap${v.primær || i === 0 ? ' primær' : ' svag'}`;
    b.textContent = v.tekst;
    b.addEventListener('click', () => { lyd.klik(); lukFærdig(); v.gør?.(); });
    kort.querySelector('.fk-veje').append(b);
  });
  lag.append(kort);
  (skærm.querySelector('.vindue') ?? skærm).append(lag);
  const luk = () => { if (færdigKort?.lag === lag) lukFærdig(); };
  // Et tryk ved siden af kortet lukker det, så man kan se boksen igen
  if (veje.length) lag.addEventListener('pointerdown', (h) => { if (h.target === lag) luk(); });
  færdigKort = { lag, timer: veje.length ? null : setTimeout(luk, ROLIG ? 2000 : 2300) };
  if (veje.length) kort.querySelector('.knap.primær')?.focus({ preventScroll: true });
  return { luk };
}

function lukFærdig() {
  if (!færdigKort) return;
  clearTimeout(færdigKort.timer);
  færdigKort.lag.remove();
  færdigKort = null;
}

function tegn() {
  let ai = 0;
  tegneBånd.length = 0;
  tegneRet.length = 0;
  let ri = 0;
  for (const p of boks.partikler) {
    const st = K.STOFFER[p.art];
    tQ.setFromAxisAngle(tA.set(p.akse[0], p.akse[1], p.akse[2]), p.vinkel);
    const start = ai;
    // Et nyt molekyle med indre rysten (fra en ny binding) ryster og lyser lidt
    const ryst = p.indre > 0 && !ROLIG ? 1 + 0.12 * Math.sin(tid * 55 + p.id) : 1;
    for (const [symbol, x, y, z] of st.atomer) {
      if (ai >= tegneAtomer.length) break;
      const a = tegneAtomer[ai++];
      a.symbol = symbol;
      a.p.set(x * ryst, y * ryst, z * ryst).applyQuaternion(tQ).add(tV.set(p.p[0], p.p[1], p.p[2]));
      a.lys = Math.min(1, p.indre / 3);
      a.q = 0;
    }
    for (const [x, y, orden] of st.bånd) tegneBånd.push({ a: start + x, b: start + y, orden, strakt: false, skæv: st.atomer[y][0] === 'O' && st.atomer[x][0] === 'H' ? 1 : 0 });
    for (const [atom, x, y, z, slags] of st.retninger) {
      if (ri >= retVektorer.length) break;
      tV.set(x, y, z).normalize().applyQuaternion(tQ);
      const v = retVektorer[ri++];
      v[0] = tV.x;
      v[1] = tV.y;
      v[2] = tV.z;
      tegneRet.push({ atom: start + atom, v, slags });
    }
  }
  tegning.tegn({ atomer: tegneAtomer.slice(0, ai), bånd: tegneBånd, retninger: tegneRet, kamera: verden.kamera, tid });
  // Boksen gløder, når gassen bliver varm (1 = stuetemperatur, ca. 100 når alt er vand)
  const v = Math.min(1, Math.log(Math.max(1, K.varme(boks))) / Math.log(110));
  boksLinjer.material.color.copy(KANT_KOLD).lerp(KANT_VARM, v);
  boksFlader.material.color.copy(FLADE_KOLD).lerp(FLADE_VARM, v);
}

// ---------- Panelet ----------
function iBoksen(t) {
  const dele = [];
  for (const art of ['H2', 'O2', 'H2O', 'H', 'O', 'OH']) if (t[art]) dele.push(`${t[art]} ${K.STOFFER[art].navn}`);
  return dele.join(', ');
}

function panelIndhold() {
  const t = K.tæl(boks);
  const r = K.regnskab(boks);
  if (boks.færdig) {
    return {
      titel: 'Varmen kommer fra bindingerne',
      tekst: `Bindingerne i vand er stærkere end dem i H₂ og O₂, så man fik ${fmt(r.varme)} eV mere, end det kostede. Det blev til fart (varme). Sådan virker en raketmotor med hydrogen.`,
      næste: 'Se måleren: Brudt er det, det kostede, og dannet er det, man fik. Tryk "Forfra" for at prøve igen.',
      kanVise: false,
    };
  }
  if (boks.tændt) {
    return {
      titel: 'Kæden er i gang',
      tekst: `Gnisten rev et H₂ over. De frie atomer og OH er radikaler (de har en blinkende elektron uden partner). De river nye molekyler over, og der bliver dannet vand.`,
      næste: `Se kæden: ${t.H2O} af 4 vandmolekyler er dannet. Hvert lysglimt er en reaktion.`,
      kanVise: false,
    };
  }
  if (boks.stød < KNALD_STØD) {
    return {
      titel: 'Knaldgas: 4 H₂ + 2 O₂',
      tekst: 'Hydrogen og oxygen flyver rundt i en lukket boks og støder ind i hinanden. Se efter: Går der nogen bindinger i stykker?',
      næste: `Se molekylerne støde sammen (${boks.stød} af ${KNALD_STØD} stød). Sker der noget?`,
      kanVise: false,
    };
  }
  return {
    titel: 'Der sker ingenting',
    tekst: `Ingen binding gik i stykker. Det hårdeste stød havde kun ${fmt(boks.hårdeste, 2)} eV, men det koster ${fmt(K.BINDING.HH, 2)} eV at bryde et H₂. Stødene er alt for svage. Giv blandingen en gnist.`,
    næste: 'Ingen bindinger går i stykker af sig selv. Tryk "Gnist".',
    kanVise: true,
  };
}

function opdaterPanel() {
  if (!aktiv) return;
  const p = panelIndhold();
  const t = K.tæl(boks);
  // Højst to tal (F5): hvad der er i boksen, og det, der hører til spørgsmålet lige nu
  const tal = [
    ['I boksen', iBoksen(t)],
    boks.tændt ? ['Gnisten gav', `${fmt(boks.gnist)} eV`] : ['Hårdeste stød', `${fmt(boks.hårdeste, 2)} eV`],
  ];
  const nøgle = JSON.stringify([p, tal]);
  if (nøgle !== panelTekst) {
    panelTekst = nøgle;
    $('knaldTitel').textContent = p.titel;
    $('knaldTekst').textContent = p.tekst;
    $('knaldTal').innerHTML = tal.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    næste.sæt({ tekst: p.næste, kanVise: p.kanVise });
    $('knaldGnist').disabled = boks.tændt || boks.færdig;
    // M4: når alt er vand, kommer "Hvor kom Jordens vand fra?" i stedet for "Hvorfor sker der ingenting?"
    $('knaldJordensVand').hidden = !boks.færdig;
    document.querySelector('#knaldInfo [data-hvorfor="knaldBakke"]').hidden = boks.færdig;
  }
  // Højre panel tones ned, mens kæden kører (F4), til man rører det, eller kæden er færdig
  $('knaldInfo').classList.toggle('tonet', boks.tændt && !boks.færdig && !panelRørt);
  opdaterTæller(t);
  // Måleren. I turens trin 3 fyldes den, når man trykker "Vis regnskabet": først brudt, så dannet, så forskellen
  const r = { ...K.regnskab(boks) };
  if (regnskab) {
    const del = (a, b) => Math.max(0, Math.min(1, (regnskab.t - a) / (b - a)));
    r.brudt *= del(0, 0.42);
    r.dannet *= del(0.46, 0.88);
    r.varme = regnskab.t >= 0.95 ? r.varme : 0;
  }
  const m = `${fmt(r.brudt)}|${fmt(r.dannet)}|${fmt(r.varme)}`;
  if (m === målerTekst) return;
  målerTekst = m;
  const maks = Math.max(MÅLER_MAKS, r.brudt, r.dannet);
  $('knaldBrudt').textContent = fmt(r.brudt);
  $('knaldDannet').textContent = fmt(r.dannet);
  $('knaldBrudtFyld').style.width = `${(100 * r.brudt) / maks}%`;
  $('knaldDannetFyld').style.width = `${(100 * r.dannet) / maks}%`;
  $('knaldForskel').textContent = `${r.varme > 0.05 ? '+' : ''}${fmt(r.varme)} eV`;
  $('knaldMåler').classList.toggle('varm', r.varme > 0.05);
}

// Tælleren øverst i midten (kun i turen, hvor "Næste skridt" ikke står): i trin 1 stødene og bindingerne, der er brudt
// (ingen), og under kæden vandet
function opdaterTæller(t = K.tæl(boks)) {
  const el = $('knaldTæller');
  const trin = iTur() ? turTrin : null;
  let html = '';
  if (boks.tændt && !boks.færdig && trin === 'gnist') html = `<span>Vand: ${t.H2O} af 4</span>`;
  else if (!boks.tændt && trin === 'stoed') html = `<span>Stød: ${boks.stød}</span><span>Bindinger brudt: 0</span>`;
  el.hidden = !html;
  if (el.innerHTML !== html) el.innerHTML = html;
}

// ★ og tælleren for knaldgassens to opgaver
export function opdaterStjerner() {
  const liste = OPGAVER_BYG.filter((o) => o.knaldgas);
  for (const b of document.querySelectorAll('#knaldOpgaver .byg-opgave')) {
    const o = liste.find((x) => x.id === b.dataset.bygOpgave);
    const løst = fremgang.erLøst(o.id);
    b.querySelector('.bo-stjerne').textContent = løst ? '★' : '☆';
    b.classList.toggle('klaret', løst);
    b.title = løst ? `${o.fakta} (klaret ★)` : o.tip;
  }
  $('knaldOpgaveTæller').textContent = `${liste.filter((o) => fremgang.erLøst(o.id)).length}/${liste.length}`;
}

// ---------- Start og stop (fra js/ild.js) ----------
export function startKnaldgas() {
  aktiv = true;
  rod.visible = true;
  verden.opdateringer.add(opdater);
  $(vært).classList.add('knaldgas');
  visSti(true);
  // Første gang på telefon på langs står højre panel foldet (F4). Fanen ved kanten henter det, og valget huskes
  if (LAV.matches) foldFørsteGang(vært, 'højre', 'knaldgas');
  opdaterStjerner();
  stopKamera();
  sætVindue($(vinduesId));
  verden.styring.autoRotate = false;
  begrænsDrejning(null);
  verden.styring.target.set(0, 0, 0);
  verden.kamera.position.set(13, 9, 40);
  passerTil(K.BOKS * 2);
  panelTekst = '';
  målerTekst = '';
  opdaterPanel();
  tegn();
  // Turen starter selv første gang (og fra "↻ Tur" og ?forloeb=knaldgas, tagKnaldTur)
  if (turVenter || starterSelv(KNALDGAS_1)) {
    turVenter = false;
    startTur();
  }
}

export function stopKnaldgas() {
  turVenter = false;
  if (!aktiv) return;
  if (iTur()) stopForløb(); // kalder DEL.slut
  aktiv = false;
  rod.visible = false;
  verden.opdateringer.delete(opdater);
  $(vært).classList.remove('knaldgas');
  visSti(false);
  lukFærdig();
  if (!kørerForløb()) dæmpPiller(false);
  pause.sæt('spil');
}

// Stien i toplinjen (stilguiden A2): "Ild › Knaldgas", og et tryk på "Ild" går til bordet. Undertitlen er turens spørgsmål.
function visSti(til) {
  const skærm = $(vært);
  const h2 = skærm.querySelector('.topbjælke h2');
  const status = skærm.querySelector('.topbjælke .system-status');
  if (til) {
    if (!stiTekst) stiTekst = h2.textContent;
    h2.replaceChildren(Object.assign(document.createElement('button'), { className: 'link-knap sti-op', textContent: stiTekst, title: 'Tilbage til bordet' }), Object.assign(document.createElement('span'), { className: 'sti-her', textContent: ' › Knaldgas' }));
    h2.firstChild.addEventListener('click', () => { lyd.klik(); tilbage(); });
    if (status) { status.dataset.før ??= status.textContent; status.textContent = `Kemi: ${KNALDGAS_1.titel}`; }
  } else if (stiTekst) {
    h2.textContent = stiTekst;
    if (status?.dataset.før) status.textContent = status.dataset.før;
  }
}

// ---------- Turen "Hvor kommer varmen fra?" (M2, js/data/forloeb/knaldgas.js) ----------
let turTrin = null;

// Turen skal starte (fra "↻ Tur" i Ild eller ?forloeb=knaldgas): med det samme, hvis boksen er åben, ellers når den åbner
export function tagKnaldTur() {
  if (aktiv) startTur();
  else turVenter = true;
}

function startTur() {
  if (!aktiv) return;
  startForløb(KNALDGAS_1, DEL);
}

function trinStart(id) {
  turTrin = id;
  hurtig = false;
  regnskab = null;
  lukFærdig();
  panelTekst = målerTekst = '';
}

// Spol kæden færdig med det samme (trin 3, hvis man er gået videre, før den var færdig)
function spolFærdig() {
  if (!boks.tændt) K.gnist(boks);
  for (let i = 0; i < 60 * 120 && !boks.færdig; i++) K.skridt(boks, 1 / 60);
  boks.hændelser.length = 0;
  tjekOpgaver();
}

const DEL = {
  trin: {
    stoed: {
      start: () => { trinStart('stoed'); nyBoks(); },
      færdig: () => !boks.tændt && boks.stød >= KNALD_STØD,
      visMig: () => { hurtig = true; },
    },
    gnist: {
      start: () => { trinStart('gnist'); if (boks.tændt) nyBoks(); else { opdaterPanel(); } },
      get knapper() {
        return [{ id: 'gnist', tekst: 'Gnist', gør: () => tænd(), aktiv: () => !boks.tændt }];
      },
      færdig: () => boks.færdig,
      visMig: () => tænd(),
    },
    varme: {
      start: () => { trinStart('varme'); if (!boks.færdig) spolFærdig(); regnskab = { t: 0, kører: false }; opdaterPanel(); tegn(); },
      vis: ['#knaldBund'],
      get knapper() {
        return [{ id: 'regnskab', tekst: 'Vis regnskabet', gør: () => visRegnskab(), aktiv: () => Boolean(regnskab) && !regnskab.kører && regnskab.t < 1 }];
      },
      færdig: () => Boolean(regnskab) && regnskab.t >= 1,
      visMig: () => visRegnskab(),
    },
  },
  fokus: FOKUS,
  layout: () => {
    verden.styring.target.set(0, 0, 0);
    passerTil(K.BOKS * 2);
  },
  slutTekst: () => KNALDGAS_1.opsamling.hvorfor,
  veje: [
    { tekst: 'Leg frit', primær: true, her: true },
    { tekst: 'Hvad betød det?', hvorfor: { spørgsmål: 'Hvad betød det?', svar: KNALDGAS_1.opsamling.betydning } },
    { tekst: 'Til bordet', gør: () => tilbage() },
  ],
  slut: () => {
    turTrin = null;
    hurtig = false;
    regnskab = null;
    panelTekst = målerTekst = '';
    if (aktiv) opdaterPanel();
  },
};

function visRegnskab() {
  if (!regnskab || regnskab.kører || regnskab.t >= 1) return;
  lyd.klik();
  regnskab.kører = true;
}

export const knaldgasAktiv = () => aktiv;

// ---------- Kun til automatiske tests ----------
export function testAdgang() {
  return {
    aktiv: () => aktiv,
    boks: () => {
      const r = K.regnskab(boks);
      return {
        tæl: K.tæl(boks), atomer: K.atomTal(boks), radikaler: K.radikaler(boks), stød: boks.stød, hårdeste: boks.hårdeste,
        tændt: boks.tændt, færdig: boks.færdig, reaktioner: boks.reaktioner, brudt: r.brudt, dannet: r.dannet, forskel: r.varme,
        energi: K.energi(boks), forventet: boks.energiStart + boks.gnist, varme: K.varme(boks),
      };
    },
    gnist: () => tænd(),
    forfra: (n = null) => { frø = n; nyBoks(); },
    tidsknap: () => pause.tilstand,
    // Spol frem i små skridt (som på en skærm med 60 billeder i sekundet)
    spol: (sek) => { for (let t = 0; t < sek; t += 1 / 60) opdater(1 / 60); },
    tid: () => tid,
    // Turen og sluttet (M2)
    startTur: () => tagKnaldTur(),
    regnskab: () => (regnskab ? { ...regnskab } : null),
    tæller: () => ($('knaldTæller').hidden ? '' : $('knaldTæller').textContent),
    færdigKort: () => {
      const l = færdigKort?.lag;
      return l ? { mærke: l.classList.contains('mærke'), titel: l.querySelector('.fk-titel').textContent, tekst: l.querySelector('.fk-tekst')?.textContent ?? '', stjerne: l.querySelector('.fk-stjerne')?.textContent ?? '', veje: [...l.querySelectorAll('.fk-veje button')].map((b) => b.textContent) } : null;
    },
    panelTonet: () => $('knaldInfo').classList.contains('tonet'),
  };
}
