// Kvantefysik, scenen "Strengen og trappen" (forløb 2 "Atomets toner", PR T1 i docs/plan-kvante-forloeb-2-3.md):
// laboratoriet med den drevne streng bagerst (js/kvante/streng.js) og forrest en lampe, der sender lys gennem et
// hydrogenatom mod en skærm, og trappen med elektronens trin (js/kvante/trappe.js, som Lys og farver kan genbruge).
// Modellen og teksterne står i js/data/kvante-toner.js. js/kvante.js skifter mellem scenerne og giver skiltet øverst i
// midten (js/kvante/skilt.js). Turen (T3) kommer senere.
// Lyset: Passer farven præcis til et spring fra elektronens trin, stopper strålen i atomet, og elektronen løftes. Ellers går
// lyset lige igennem og rammer skærmen. Elektronen falder af sig selv igen (via trin 2, en forenkling) og sender lys ud i
// springets farve. Knapperne "Løft elektronen til trin" giver den energi uden lys (som et stød i en varm gas).
// Dalen (PR T2): Skyderen "Skyens størrelse" klemmer skyen på det nederste trin eller breder den ud, og måleren
// "Elektronens energi" viser kurven E(a) med bunden ved det nederste trin og de to søjler (bevægelse og kernens træk).
// Mens man arbejder med skyen, er strengen, lyset og lampen væk, og kameraet ser tæt på atomet og trappen ved siden af
// måleren (mindre på skærmen ad gangen). Rører man ved noget andet, glider skyen tilbage til bunden.
// Turen "Atomets toner" (T3, teksterne i js/data/forloeb/kvante-toner.js) står her med sin egen DEL, som bakkens: Venstre
// panel er skjult i turen, så man trækker i tonen ved motoren, i farven ved lampen og i skyen ved den gule ring, og i
// trin 3 trykker man på atomet (elektronen venter på trin 3, til man trykker).

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { HVORFOR } from './data/hvorfor.js';
import { øvelse } from './paneler.js';
import { blødTekstur } from './kosmos/faelles.js';
import { gemVisning } from './atom.js';
import { startForløb, forløbVenter, forløbRørt, forløbVink, kørerForløb } from './forloeb.js';
import { TONER } from './data/forloeb/kvante-toner.js';
import { lavStreng, LÆNGDE, HØJDE } from './kvante/streng.js';
import { lavTrappe, ATOM_Y } from './kvante/trappe.js';
import {
  TONE, tone, toneSkyder, buer, svingninger, LYS, lysNm, lysSkyder, farve, løfterTil, springNm, faldTil, VENT, VENT_PÅ_2, PAUSE,
  lysFarve, synlig, erLinje, skiltTekst, panelTekst, panelTal, MÆRKER, lampeTekst, faldTekst, nmTekst, TONER_KORT, TRIN_HØJST,
  skyStørrelse, skySkyder, dalSted, dalEnergi, dalX, dalY, dalKurve, søjler, DAL_TEKST,
} from './data/kvante-toner.js';

const $ = (id) => document.getElementById(id);
// Scenens plan (i gruppens enheder, bordet er y = 0): strengen bagerst og højt, atomet med trappen forrest, og lampen
// skråt foran til venstre, så strålen går gennem atomet mod skærmen bag det.
const ATOM = new THREE.Vector3(-1.0, 0, 0.45); // trappens gruppe (atomet står i ATOM_Y over den)
const STRENG_START = new THREE.Vector3(-2.6, HØJDE, -1.45);
const LAMPE = new THREE.Vector3(-3.1, ATOM_Y, 1.4);
const SKÆRM_AFSTAND = 2.0; // fra atomets midte langs strålen
const ABSORBER = 0.35; // s, strålen er inde i atomet, før elektronen løftes
const FALD_MÆRKE = 1.8; // s, mærket "3 → 2: rødt lys" står ved atomet
const TRYK_PX = 60; // et tryk så tæt på atomet får elektronen til at falde
const SKY_TID = 0.35; // s, skyen glider til den nye størrelse (eller tilbage til bunden)
const DAL_TONING = 0.4; // s, strengen og lyset toner ud og ind, når dalen kommer frem og går væk
// Turen: Ringen står ved motorens hjul (i strengens gruppe), ved lampen eller om atomet. Så tæt på (px) kan man tage fat.
const HJUL = new THREE.Vector3(-0.42, -0.3, 0.3);
const GREB_PX = 46;
const FUNDET_UDSVING = 3.5; // strengen svinger så kraftigt (gange motoren) ved en resonans, før tonen tæller som fundet
const TRÆK_BREDDE = { tone: 0.55, farve: 0.6, sky: 0.5 }; // så stor en del af scenens bredde er hele skyderen
const KLEMT = 0.45; // skyens størrelse, når trin 4 starter
const TUR_FALD_VENT = 3.5; // s, turens trin 3: så længe står elektronen på trin 2 efter det røde fald
const VIS_MIG_TONE = 1.2; // s mellem tonerne, når "Næste ›" viser trin 1
const GREB_MÆRKE = { tone: 'Tonen', farve: 'Farven', sky: 'Skyen' }; // mærket ved ringen (samme ord som turens tekst)

// efterTur: kaldes, når turen slutter (listen får ✓). bakken: { taget(), start() } til vejen "Gennem bakken".
export function lavTonerDel({ vindue, skilt, efterTur = () => {}, bakken = null }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  verden.scene.add(gruppe);
  const streng = lavStreng();
  streng.gruppe.position.copy(STRENG_START);
  const trappe = lavTrappe();
  trappe.gruppe.position.copy(ATOM);
  gruppe.add(streng.gruppe, trappe.gruppe);

  const START = { t: TONE.start, s: lysSkyder(LYS.start) };
  const v = { t: START.t, s: START.s, nm: farve(START.s), k: 1 }; // k: skyens størrelse i forhold til bunden (a/a₀)
  let aktiv = false;
  let sidst = 'tone'; // det, man sidst rørte ved: 'tone', 'lys' eller 'trin'
  let titel = '';
  let fald = null; // [fra, til, nm]: det seneste fald, efter man løftede elektronen med en knap
  let løftetAfLys = 0; // trinet, lyset sidst løftede elektronen til (til skiltet og panelet)
  let løftetFra = 1;
  let vent = 0; // s, før elektronen falder
  let pause = 0; // s, før lyset kan løfte den igen
  let absorber = 0; // s, strålen er på vej ind i atomet (0: nej)
  let faldTid = 0;
  let faldFarve = '';
  let faldNu = ''; // "4 → 2: blågrønt lys" (mærket under atomet, mens faldet står der)
  let panelTegnet = '';
  let panelTid = 0;
  let resonansFør = 0;
  let dal = false; // man arbejder med skyens størrelse (måleren er fremme, strengen og lyset er væk)
  let dalStyrke = 0; // 0-1: hvor meget dalen er fremme (strengen og lyset toner modsat)
  let kVis = 1; // skyens størrelse, som den er tegnet (glider mod v.k)
  // Turen
  let turTrin = null; // trinet i turen, der kører (eller null)
  let lysTil = true; // lampen er tændt (slukket i turens trin 1, 3 og 4)
  const fundet = new Set(); // trin 1: tonerne (1, 2 og 3 buer), hvor strengen har svunget kraftigt
  let løftetUv = false; // trin 2: lyset har løftet elektronen fra det nederste trin
  let faldet = false; // trin 3: elektronen er faldet fra trin 3 til 2
  let skyRørt = false; // trin 4: man har trukket i skyen
  let venter = false; // trin 3: elektronen venter på trin 3, til man trykker
  let trykSnart = false; // trin 3: "Næste ›" trykker på atomet, så snart elektronen står stille
  let visMigToner = null; // trin 1: { kø: [1, 2, 3], tid } mens "Næste ›" viser tonerne
  let træk = null; // { id, hvor, x0, s0 } mens man trækker
  let markør = false;

  // ---------- Bordet, lampen, strålen og skærmen ----------
  const bord = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.16, 3.7), new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: 0.85, metalness: 0.1 }));
  bord.position.set(-0.25, -0.08, -0.15);
  const bordKant = new THREE.LineSegments(new THREE.EdgesGeometry(bord.geometry), new THREE.LineBasicMaterial({ color: 0x4f6aa8, transparent: true, opacity: 0.5 }));
  bordKant.position.copy(bord.position);
  gruppe.add(bord, bordKant);

  const atomMidt = ATOM.clone().setY(ATOM_Y);
  const retning = atomMidt.clone().sub(LAMPE).normalize();
  const skærmPunkt = atomMidt.clone().addScaledVector(retning, SKÆRM_AFSTAND);
  const metal = new THREE.MeshStandardMaterial({ color: 0x5a6789, roughness: 0.55, metalness: 0.3 });
  const lampe = new THREE.Group();
  const hus = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.5, 20), metal);
  hus.rotation.z = -Math.PI / 2; // langs x, så drejes gruppen mod atomet
  const fod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, ATOM_Y, 12), metal);
  fod.position.set(0, -ATOM_Y / 2, 0);
  const linse = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  linse.scale.setScalar(0.5);
  linse.position.set(0.27, 0, 0);
  lampe.add(hus, fod, linse);
  lampe.position.copy(LAMPE);
  lampe.rotation.y = Math.atan2(-retning.z, retning.x);
  gruppe.add(lampe);
  // Strålen: en tynd, lysende kerne og en blød glød. Ultraviolet tegnes lilla med streger, der løber (den kan ikke ses).
  const stribe = lavStriber();
  const strålMat = {
    kerne: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }),
    glød: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }),
    uvKerne: new THREE.MeshBasicMaterial({ color: 0xffffff, map: stribe, transparent: true, opacity: 0.95, depthWrite: false }),
    uvGlød: new THREE.MeshBasicMaterial({ color: 0xffffff, map: stribe, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }),
  };
  const strålGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
  strålGeo.translate(0, 0.5, 0);
  strålGeo.rotateZ(-Math.PI / 2); // fra x = 0 til x = 1
  const kerne = new THREE.Mesh(strålGeo, strålMat.kerne);
  const glød = new THREE.Mesh(strålGeo, strålMat.glød);
  const stråle = new THREE.Group();
  stråle.add(glød, kerne);
  stråle.position.copy(LAMPE).addScaledVector(retning, 0.3);
  stråle.rotation.y = lampe.rotation.y;
  kerne.renderOrder = 4;
  glød.renderOrder = 4;
  gruppe.add(stråle);
  // Skærmen bag atomet (vendt lidt mod kameraet, så pletten kan ses) og pletten, hvor lyset rammer
  const skærm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c1226, roughness: 0.9 }));
  skærm.position.copy(skærmPunkt);
  skærm.rotation.y = -0.6;
  const skærmFod = new THREE.Mesh(new THREE.BoxGeometry(0.5, ATOM_Y - 0.67, 0.18), metal);
  skærmFod.position.set(skærmPunkt.x, (ATOM_Y - 0.67) / 2, skærmPunkt.z);
  skærmFod.rotation.y = -0.6;
  const plet = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  plet.scale.setScalar(0.55);
  plet.position.copy(skærmPunkt).addScaledVector(new THREE.Vector3(Math.sin(-0.6), 0, Math.cos(-0.6)), 0.05); // skærmens forside
  plet.renderOrder = 5;
  gruppe.add(skærm, skærmFod, plet);
  // I dalen toner strengen og hele lyset (lampen, strålen og skærmen) ud
  const toning = lavToning([streng.gruppe, lampe, skærm, skærmFod], [strålMat.kerne, strålMat.glød, strålMat.uvKerne, strålMat.uvGlød, plet.material]);
  // Turens gule ring ved det, man skal trække i eller trykke på (stilguiden B9). Den vender mod kameraet og pulserer tre
  // gange, når den kommer frem (som bakkens ring i js/kvante/bakke.js).
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.215, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.05, 0.35), transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  ring.renderOrder = 7;
  ring.visible = false;
  gruppe.add(ring);
  let ringHvor = null; // 'tone', 'farve', 'atom', 'sky' eller null
  let ringPuls = 0;

  // ---------- Mærkerne i scenen ----------
  const mærker = {};
  for (const hvad of ['motor', 'lampe', 'atom', 'trappe', 'fri', 'greb', 'trin1', 'trin2', 'trin3', 'trin4', 'trin5', 'trin6']) {
    const el = document.createElement('p');
    el.className = `kvt-mærke ${hvad.startsWith('trin') ? 'trin' : hvad}`;
    el.dataset.mærke = hvad;
    el.hidden = true;
    if (hvad === 'lampe') el.innerHTML = '<b></b><small></small>';
    else el.textContent = MÆRKER[hvad] ?? (hvad.startsWith('trin') ? hvad.slice(4) : '');
    vindue.append(el);
    mærker[hvad] = el;
  }

  // ---------- Venstre panel ----------
  const toneSkyderEl = $('kvtTone');
  const farveSkyderEl = $('kvtFarve');
  toneSkyderEl.addEventListener('input', () => sætTone(tone(toneSkyderEl.value)));
  farveSkyderEl.addEventListener('input', () => sætLys(Number(farveSkyderEl.value)));
  for (const b of document.querySelectorAll('[data-kvt-trin]')) b.addEventListener('click', () => { lyd.klik(); løft(Number(b.dataset.kvtTrin)); });
  $('kvtForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  const skySkyderEl = $('kvtSky');
  skySkyderEl.addEventListener('input', () => sætSky(skyStørrelse(skySkyderEl.value)));
  const måler = lavMåler();
  // Regnbuen under farveskyderen (fra rødt over violet til ultraviolet, tegnet lilla)
  const regnbue = [];
  for (let i = 0; i <= 20; i++) {
    const nm = lysNm(i * 50);
    const [r, g, b] = lysFarve(nm).map((c) => Math.round(Math.min(1, c) * 255));
    regnbue.push(`rgb(${r} ${g} ${b}) ${i * 5}%`);
  }
  $('kvtRegnbue').style.background = `linear-gradient(to right, ${regnbue.join(', ')})`;
  lavTryk();
  lavTræk();

  function start() {
    aktiv = true;
    gruppe.visible = true;
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.6, lodret: 0.7 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.04;
    $('kvHvorfor').innerHTML = TONER_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    visStyring();
    tegnSkilt(true);
    panel(true);
    tegnStråle();
    kamera({ straks: true });
  }

  function stop() {
    aktiv = false;
    absorber = 0;
    slipTræk();
    turTrin = null;
    visRing(null);
    gruppe.visible = false;
    for (const el of Object.values(mærker)) el.hidden = true;
    måler.el.hidden = true;
    øvelse('kvante', false);
  }

  // Til start: tonen mellem 1 og 2 buer, grønt lys, elektronen på trin 1 og strengen i ro
  function nulstil() {
    Object.assign(v, { t: START.t, s: START.s, nm: farve(START.s) });
    sidst = 'tone';
    titel = '';
    fald = null;
    løftetAfLys = 0;
    vent = pause = absorber = faldTid = 0;
    resonansFør = 0;
    lysTil = true;
    venter = trykSnart = false;
    visMigToner = null;
    dal = false;
    dalStyrke = 0;
    v.k = kVis = 1;
    trappe.sætSkala(1);
    tegnDalStyrke();
    måler.el.hidden = true;
    streng.sætTone(v.t);
    streng.nulstil();
    trappe.nulstil();
  }

  function forfra() {
    const varDal = dal;
    nulstil();
    if (!aktiv) return;
    visStyring();
    tegnSkilt(true);
    panel(true);
    tegnStråle();
    if (varDal) kamera({ blødt: true });
  }

  // ---------- Valgene ----------
  function sætTone(t) {
    if (t === v.t) return;
    forladDal();
    v.t = t;
    sidst = 'tone';
    streng.sætTone(t);
    const n = buer(t);
    if (n && n !== resonansFør) lyd.streng(n);
    resonansFør = n;
    if (String(toneSkyder(t)) !== toneSkyderEl.value && n) toneSkyderEl.value = String(toneSkyder(t));
    tegnSkilt(true);
    panel(true);
  }

  function sætLys(s) {
    forladDal();
    const nm = farve(s);
    v.s = s;
    if (nm !== v.nm) {
      v.nm = nm;
      absorber = 0;
      løftetAfLys = 0;
    }
    sidst = 'lys';
    // Tæt på et spring falder skyderen på plads
    farveSkyderEl.value = String(erLinje(nm) ? lysSkyder(nm) : s);
    tegnStråle();
    tegnSkilt(true);
    panel(true);
  }

  // Knapperne: løft elektronen til trin m (uden lys). Står den højere, falder den derned.
  function løft(m) {
    if (!aktiv || m < 1 || m > TRIN_HØJST) return;
    forladDal();
    const n = trappe.trin();
    sidst = 'trin';
    fald = null;
    absorber = 0;
    if (m > n) {
      trappe.løft(m, null);
      lyd.spring(true);
      vent = VENT;
      pause = 0;
      titel = skiltTekst({ sidst: 'trin', løftTil: m }).titel;
    } else if (m < n) {
      falder(m);
      titel = skiltTekst({ sidst: 'trin', fald }).titel;
    }
    tegnSkilt();
    panel(true);
  }

  // Dalen: skyens størrelse (k = a/a₀). Elektronen står altid på det nederste trin, mens man klemmer skyen.
  function sætSky(k) {
    if (!aktiv) return;
    if (trappe.trin() > 1 || trappe.springer()) {
      trappe.nulstil();
      trappe.sætSkala(kVis);
    }
    fald = null;
    løftetAfLys = 0;
    absorber = vent = 0;
    const bundFør = v.k === 1; // (uden for dalen står skyen altid ved bunden)
    v.k = k;
    // Kun første gang kommer skiltet frem midt i scenen, ellers hopper det, hver gang skyen trækkes forbi bunden
    if (dal && sidst === 'sky') stilleTitel = true;
    sidst = 'sky';
    if (!dal) gåIDal();
    // Tæt på bunden falder skyderen på plads (og der lyder atomets dybeste tone)
    if (k === 1) {
      skySkyderEl.value = String(skySkyder(1));
      if (!bundFør) lyd.streng(1);
    }
    tegnSkilt(true);
    panel(true);
    tegnMåler();
  }

  function gåIDal() {
    dal = true;
    måler.el.hidden = false;
    tegnMåler();
    kamera({ blødt: true });
  }

  // Rører man ved noget andet end skyen, glider den tilbage til bunden, og strengen og lyset kommer igen
  function forladDal() {
    if (!dal) return;
    dal = false;
    v.k = 1;
    skySkyderEl.value = String(skySkyder(1));
    kamera({ blødt: true });
  }

  // Elektronen falder til trin m og sender lys ud
  function falder(m) {
    const n = trappe.trin();
    const nm = springNm(n, m);
    if (!trappe.fald(m, nm)) return;
    lyd.spring(false);
    if (turTrin === 'fald' && n === 3 && m === 2) faldet = true;
    if (sidst === 'trin') {
      fald = [n, m, nm];
      titel = skiltTekst({ sidst: 'trin', fald }).titel;
      stilleTitel = true;
    }
    pause = PAUSE;
    vent = m > 1 ? VENT_PÅ_2 : 0;
    // Turens trin 3: Det røde fald (og mærket "3 → 2: rødt lys") står længe nok til, at Så kommer, før den falder videre
    const turFald = turTrin === 'fald' && n === 3;
    if (turFald) vent = TUR_FALD_VENT;
    faldNu = faldTekst(n, m);
    const [r, g, b] = lysFarve(nm).map((x) => Math.round(Math.min(1, 0.35 + 0.75 * x) * 255));
    faldFarve = `rgb(${r} ${g} ${b})`;
    faldTid = turFald ? TUR_FALD_VENT : FALD_MÆRKE;
    panel(true);
  }

  // ---------- Hvert billede (kaldes af js/kvante.js, når scenen er fremme) ----------
  function opdater(dt, tid) {
    if (!aktiv) return;
    streng.opdater(dt);
    const n = trappe.trin();
    pause = Math.max(0, pause - dt);
    // Skyen glider mod den størrelse, skyderen siger, og strengen og lyset toner ud, mens dalen er fremme
    if (kVis !== v.k) {
      const e = Math.min(1, dt / SKY_TID * 3);
      kVis = Math.abs(v.k - kVis) < 0.002 || ROLIG ? v.k : kVis + (v.k - kVis) * e;
      trappe.sætSkala(kVis);
    }
    const mål = dal ? 1 : 0;
    if (dalStyrke !== mål) {
      dalStyrke = ROLIG ? mål : mål > dalStyrke ? Math.min(1, dalStyrke + dt / DAL_TONING) : Math.max(0, dalStyrke - dt / DAL_TONING);
      tegnDalStyrke();
      if (!dal && dalStyrke === 0) måler.el.hidden = true;
    }
    if (dal) absorber = 0;
    else if (!trappe.springer()) {
      const op = løfterTil(n, v.nm);
      if (absorber > 0) {
        absorber -= dt;
        if (absorber <= 0) {
          absorber = 0;
          if (op && trappe.løft(op, v.nm)) {
            lyd.spring(true);
            vent = VENT;
            if (turTrin === 'loeft' && n === 1) løftetUv = true;
            if (sidst === 'lys') {
              løftetAfLys = op;
              løftetFra = n;
              titel = skiltTekst({ sidst: 'lys', løft: op, nm: v.nm }).titel;
            }
            panel(true);
          }
        }
      } else if (op && pause <= 0 && lysTil) {
        absorber = ABSORBER;
        trappe.absorber(v.nm);
      } else if (trykSnart) {
        trykSnart = false;
        trykAtom();
      } else if (n > 1 && !venter) {
        vent -= dt;
        if (vent <= 0) falder(faldTil(n));
      }
    }
    if (turTrin) opdaterTur(dt);
    trappe.opdater(dt);
    // Stribernes løb i ultraviolet
    stribe.offset.y = -(tid * 1.4) % 1;
    faldTid = Math.max(0, faldTid - dt);
    tegnStråle();
    tegnSkilt();
    tegnMærker();
    tegnMåler();
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  // Strålen går fra lampen til atomet (når farven passer til et spring fra elektronens trin) eller til skærmen
  function strålIAtom() {
    return lysTil && !dal && !trappe.springer() && løfterTil(trappe.trin(), v.nm) > 0 && pause <= 0;
  }
  const strålTegnet = { nøgle: '' };
  function tegnStråle() {
    const iAtom = strålIAtom();
    const uv = !synlig(v.nm);
    const væk = dalStyrke >= 1 || !lysTil;
    const nøgle = `${v.nm}|${iAtom}|${væk}|${lysTil}`;
    if (strålTegnet.nøgle !== nøgle) {
      strålTegnet.nøgle = nøgle;
      const c = new THREE.Color(...lysFarve(v.nm));
      kerne.material = uv ? strålMat.uvKerne : strålMat.kerne;
      glød.material = uv ? strålMat.uvGlød : strålMat.glød;
      kerne.material.color.copy(c);
      glød.material.color.copy(c);
      linse.material.color.copy(c);
      plet.material.color.copy(c);
      const længde = (iAtom ? LAMPE.distanceTo(atomMidt) : LAMPE.distanceTo(skærmPunkt) - 0.06) - 0.3;
      kerne.scale.set(længde, 0.022, 0.022);
      glød.scale.set(længde, 0.075, 0.075);
      stribe.repeat.set(1, længde / 0.22);
      plet.visible = !iAtom && !væk;
      stråle.visible = !væk;
      linse.visible = lysTil;
    }
  }

  // stille: Titlen skifter uden at komme frem midt i scenen (elektronens fald, der følger af sig selv)
  let stilleTitel = false;
  function tegnSkilt(nyt = false) {
    if (!aktiv) return;
    if (nyt || !titel) {
      const løftNu = sidst === 'lys' ? løfterTil(trappe.trin(), v.nm) : 0;
      if (sidst === 'tone' || sidst === 'lys' || sidst === 'sky' || !titel) titel = skiltTekst({ sidst, t: v.t, nm: v.nm, løft: løftNu, k: v.k }).titel;
    }
    // Turens trin 1 tæller tonerne, man har fundet
    const tal = turTrin === 'streng' ? { tal: `${fundet.size} af 3`, enhed: 'toner fundet' } : null;
    skilt.sæt({ titel, tal, stille: stilleTitel });
    stilleTitel = false;
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18). Trinenes numre står til venstre for hvert trin.
  const tV = new THREE.Vector3();
  const lampeTegnet = { tekst: '' };
  function tegnMærker() {
    if (!aktiv) return;
    // (I turens trin 1 ser kameraet tæt på strengen, og atomets og trappens mærker er væk)
    const atomet = turTrin !== 'streng';
    const vis = { motor: !dal, lampe: !dal && lysTil, atom: atomet, trappe: atomet, fri: atomet, greb: Boolean(GREB_MÆRKE[ringHvor]) };
    if (vis.greb && mærker.greb.textContent !== GREB_MÆRKE[ringHvor]) mærker.greb.textContent = GREB_MÆRKE[ringHvor];
    // Under et fald siger mærket under atomet springet og farven ("4 → 2: blågrønt lys")
    const atomTekst = faldTid > 0 ? faldNu : MÆRKER.atom;
    if (mærker.atom.textContent !== atomTekst) mærker.atom.textContent = atomTekst;
    mærker.atom.style.color = faldTid > 0 ? faldFarve : '';
    const lt = lampeTekst(v.nm);
    if (lampeTegnet.tekst !== lt) {
      lampeTegnet.tekst = lt;
      const [øverst, under] = synlig(v.nm) ? [lt, ''] : [`Ultraviolet: ${nmTekst(v.nm)}`, 'kan ikke ses (tegnet lilla)'];
      mærker.lampe.querySelector('b').textContent = øverst;
      mærker.lampe.querySelector('small').textContent = under;
      mærker.lampe.classList.toggle('uv', !synlig(v.nm));
    }
    const r = vindue.getBoundingClientRect();
    const c = verden.renderer.domElement.getBoundingClientRect();
    // Et punkt i obj's koordinater til en plads i scenen (px fra scenens hjørne)
    const påSkærm = (obj, punkt) => {
      obj.localToWorld(punkt).project(verden.kamera);
      return { x: c.left - r.left + ((punkt.x + 1) / 2) * c.width, y: c.top - r.top + ((1 - punkt.y) / 2) * c.height };
    };
    const sat = [];
    for (const hvad of ['greb', 'atom', 'trappe', 'lampe', 'motor', 'fri']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      let p;
      if (hvad === 'greb') p = påSkærm(gruppe, ringPunkt(ringHvor, tV));
      else if (hvad === 'motor') p = påSkærm(streng.gruppe, streng.punkt('motor', tV));
      else if (hvad === 'lampe') p = påSkærm(gruppe, tV.copy(LAMPE).setY(0.02));
      else p = påSkærm(trappe.gruppe, trappe.punkt(hvad, tV));
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      // "Fri" og ringens mærke står til højre for det, de hører til, de andre under det
      const ved = hvad === 'fri' || hvad === 'greb';
      if (hvad === 'greb') p.x += grebSkærm(ringHvor).r + 6;
      let x = p.x - (ved ? 0 : b / 2);
      let y = p.y + (ved ? -h / 2 : 6);
      x = Math.min(r.width - b - 6, Math.max(6, x));
      y = Math.min(r.height - h - 14, Math.max(4, y));
      for (const [x2, y2, b2, h2] of sat) {
        if (x < x2 + b2 + 4 && x + b + 4 > x2 && Math.abs(y - y2) < Math.max(h, h2) + 4) y = y2 + h2 + 4;
      }
      sat.push([x, y, b, h]);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
    // Trinenes numre: til venstre for trinets forkant (de øverste ligger tæt, men står forskudt som trappen)
    const her = trappe.trin();
    for (let m = 1; m <= TRIN_HØJST; m++) {
      const el = mærker[`trin${m}`];
      if (el.hidden === atomet) el.hidden = !atomet;
      if (!atomet) continue;
      const p = påSkærm(trappe.gruppe, trappe.punkt(`kant${m}`, tV));
      el.style.left = `${p.x - el.offsetWidth - 3}px`;
      el.style.top = `${p.y - el.offsetHeight + 3}px`;
      el.classList.toggle('her', m === her);
      // 5 og 6 ligger så tæt på 4, at deres numre kun står der, når elektronen er på dem
      if (m >= 5) el.style.visibility = m === her ? '' : 'hidden';
    }
  }

  // ---------- Dalen: toningen og måleren "Elektronens energi" ----------
  function tegnDalStyrke() {
    const a = 1 - dalStyrke * dalStyrke * (3 - 2 * dalStyrke);
    toning(a);
    tegnStråle();
    måler.el.style.opacity = String(1 - a);
  }

  // Måleren: kurven E(a) i sin egen skala med bunden ved trin 1, en prik for skyen lige nu, og to søjler fra en nullinje
  // (bevægelse op og kernens træk ned, i deres egen skala). Linjerne er en SVG, der strækkes, teksterne er HTML.
  function lavMåler() {
    const el = document.createElement('div');
    el.className = 'kvt-dal';
    el.hidden = true;
    const sti = dalKurve().map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 100).toFixed(2)} ${(y * 100).toFixed(2)}`).join(' ');
    const yFri = (dalY(0) * 100).toFixed(2);
    const yBund = (dalY(dalEnergi(1)) * 100).toFixed(2);
    el.innerHTML = `<p class="kvt-dal-titel">${DAL_TEKST.titel}</p>
      <div class="kvt-dal-graf">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line class="fri" x1="0" x2="100" y1="${yFri}" y2="${yFri}"/>
          <line class="bund" x1="0" x2="100" y1="${yBund}" y2="${yBund}"/>
          <path class="kurve" d="${sti}"/>
        </svg>
        <span class="kvt-dal-linje fri" style="top: ${yFri}%">${DAL_TEKST.fri}</span>
        <span class="kvt-dal-linje bund" style="top: ${yBund}%">${DAL_TEKST.bund}</span>
        <span class="kvt-dal-prik"></span>
      </div>
      <div class="kvt-dal-søjler" aria-hidden="true">
        <span class="kvt-søjle bevægelse"><i></i></span><span class="kvt-søjle træk"><i></i></span>
      </div>
      <p class="kvt-dal-akse"><span>${DAL_TEKST.lille}</span><span>${DAL_TEKST.stor}</span></p>
      <p class="kvt-dal-navne"><span class="bevægelse">${DAL_TEKST.bevægelse}</span><span class="træk">${DAL_TEKST.træk}</span></p>`;
    // Under skiltet, så skiltet står øverst, når det kommer frem midt i scenen
    vindue.insertBefore(el, $('kvSkilt'));
    return { el, prik: el.querySelector('.kvt-dal-prik'), bevægelse: el.querySelector('.bevægelse i'), træk: el.querySelector('.træk i'), tegnet: null };
  }
  function tegnMåler() {
    if (måler.el.hidden || måler.tegnet === kVis) return;
    måler.tegnet = kVis;
    const y = dalY(dalEnergi(kVis));
    måler.prik.style.left = `${(dalX(kVis) * 100).toFixed(2)}%`;
    måler.prik.style.top = `${(Math.max(0, y) * 100).toFixed(2)}%`;
    måler.prik.classList.toggle('over', y < 0);
    måler.prik.classList.toggle('bund', kVis === 1);
    const h = søjler(kVis);
    måler.bevægelse.style.height = `${(h.bevægelse * 50).toFixed(2)}%`;
    måler.træk.style.height = `${(h.træk * 50).toFixed(2)}%`;
    måler.bevægelse.classList.toggle('over', h.bevægelseOver);
    måler.træk.classList.toggle('over', h.trækOver);
  }
  // Målerens plads: til venstre i scenen på et bredt billede, øverst på et smalt (under skiltet). Svarer med den del af
  // scenen, måleren dækker, så kameraet kan stille atomet og trappen ved siden af.
  function placérMåler() {
    const r = vindue.getBoundingClientRect();
    const bred = r.width / Math.max(1, r.height) >= 1.15;
    const top = 18 + Math.max(30, $('kvSkilt')?.offsetHeight || 0);
    const b = bred ? THREE.MathUtils.clamp(r.width * 0.38, 220, 300) : Math.min(r.width - 20, 360);
    const venstre = bred ? 32 : (r.width - b) / 2; // (fri af knappen, der folder panelet)
    måler.el.classList.toggle('smal', !bred);
    måler.el.style.left = `${venstre}px`;
    måler.el.style.top = `${top}px`;
    måler.el.style.width = `${b}px`;
    const h = måler.el.offsetHeight;
    return bred ? { side: 'venstre', del: (venstre + b + 10) / r.width } : { side: 'top', del: (top + h + 6) / r.height };
  }

  // ---------- Kameraet: hele bordet set forfra, lidt oppefra (mere oppefra på et smalt billede) ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const r = vindue.getBoundingClientRect();
    const forhold = r.height > 10 ? r.width / r.height : 1.5;
    const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1);
    const e = THREE.MathUtils.degToRad(30 - 12 * t);
    if (dal) return dalUdsnit(e);
    // På et smalt billede står strengen højere, så scenen fylder mere af højden (fra 3 op til 4,6 over bordet)
    const h = HØJDE + 1.6 * (1 - t);
    streng.sætHøjde(h);
    streng.gruppe.position.y = h;
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    // Turens trin 1 handler om strengen: Kameraet ser tæt på strengen og motoren (stilguiden B15, wow-runden C1)
    const kasse = turTrin === 'streng'
      ? new THREE.Box3(new THREE.Vector3(-0.9, -0.8, -0.3), new THREE.Vector3(LÆNGDE + 0.2, 0.65, 0.3)).translate(streng.gruppe.position)
      : new THREE.Box3(new THREE.Vector3(-3.9, 0, -1.8), new THREE.Vector3(3.8, h + 0.5, 1.7));
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    const hb = (str.x / 2) * 1.06;
    const hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    gruppe.localToWorld(midt);
    midt.addScaledVector(op, hh * 0.1); // plads øverst til skiltet
    return { mål: midt, kasse: [hb * 1.02, hh * 1.22] };
  }
  // I dalen: atomet (med plads til den største sky) og trappen tæt på, ved siden af eller under måleren
  function dalUdsnit(e) {
    const plads = placérMåler();
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    const kasse = trappe.kasse().translate(ATOM);
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    let hb = (str.x / 2) * 1.04;
    let hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    gruppe.localToWorld(midt);
    hh *= 1.1;
    midt.addScaledVector(op, hh * 0.08); // plads øverst til skiltet
    if (plads.side === 'venstre') {
      const ny = hb / (1 - plads.del);
      midt.x -= ny - hb;
      hb = ny;
    } else {
      const ny = hh / (1 - plads.del);
      midt.addScaledVector(op, ny - hh);
      hh = ny;
    }
    return { mål: midt, kasse: [hb, hh] };
  }
  function kamera({ straks = false, blødt = false } = {}) {
    if (!aktiv) return;
    const { kamera: k, styring } = verden;
    const { mål, kasse } = udsnit();
    if (blødt && !straks) {
      k.position.copy(styring.target).addScaledVector(ret, Math.max(k.position.distanceTo(styring.target), 6));
      styring.update();
      return fokusPå({ mål, kasse });
    }
    stopKamera();
    styring.target.copy(mål);
    const afstand = straks ? 16 : Math.max(k.position.distanceTo(mål), 6);
    k.position.copy(mål).addScaledVector(ret, afstand);
    styring.update();
    passerTilBoks(kasse[0], kasse[1]);
    if (straks || ROLIG) {
      k.position.copy(mål).addScaledVector(ret, verden.målAfstand ?? afstand);
      verden.målAfstand = null;
      styring.update();
    }
  }

  // ---------- Et tryk på atomet: Står elektronen højere end trin 1, falder den med det samme ----------
  function atomPåSkærm() {
    tV.copy(atomMidt);
    gruppe.localToWorld(tV).project(verden.kamera);
    const c = verden.renderer.domElement.getBoundingClientRect();
    return { x: c.left + ((tV.x + 1) / 2) * c.width, y: c.top + ((1 - tV.y) / 2) * c.height };
  }
  function lavTryk() {
    const lærred = verden.renderer.domElement;
    let ned = null;
    lærred.addEventListener('pointerdown', (h) => { if (aktiv && h.button <= 0) ned = { x: h.clientX, y: h.clientY, t: performance.now() }; });
    lærred.addEventListener('pointerup', (h) => {
      if (!aktiv || !ned) return;
      const kort = Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 8 && performance.now() - ned.t < 500;
      ned = null;
      const a = atomPåSkærm();
      if (kort && Math.hypot(h.clientX - a.x, h.clientY - a.y) < TRYK_PX) trykAtom();
    });
  }
  function trykAtom() {
    const n = trappe.trin();
    if (n <= 1 || trappe.springer() || dal) return;
    if (turTrin) {
      forløbVink('');
      if (forløbVenter()) forløbRørt();
    }
    venter = false;
    sidst = 'trin';
    falder(faldTil(n));
    tegnSkilt();
  }

  // ---------- Turen "Atomets toner" (Forløb-klodsen, teksterne i js/data/forloeb/kvante-toner.js) ----------
  // Ringens plads (i gruppens koordinater) og størrelse: motorens hjul, lampen eller om skyen
  function ringPunkt(hvor, ud) {
    if (hvor === 'tone') return ud.copy(streng.gruppe.position).add(HJUL);
    if (hvor === 'farve') return ud.copy(LAMPE);
    return ud.copy(atomMidt);
  }
  const ringRadius = (hvor) => (hvor === 'tone' ? 0.32 : hvor === 'farve' ? 0.36 : trappe.skyRadius() * 1.25 + 0.15);
  function visRing(hvor) {
    if (hvor && hvor !== ringHvor) ringPuls = 1;
    ringHvor = hvor ?? null;
    ring.visible = Boolean(ringHvor);
    if (!ringHvor && markør) {
      verden.renderer.domElement.style.cursor = '';
      markør = false;
    }
    if (aktiv) tegnRing(0);
  }
  function tegnRing(dt) {
    if (!ring.visible) return;
    ringPunkt(ringHvor, ring.position);
    ring.quaternion.copy(verden.kamera.quaternion);
    ringPuls = Math.max(0, ringPuls - dt / 2.4);
    const puls = ROLIG || !ringPuls ? 0 : Math.max(0, Math.sin(ringPuls * Math.PI * 6)) * ringPuls;
    ring.scale.setScalar((ringRadius(ringHvor) / 0.215) * (1 + 0.45 * puls));
  }
  // Ringens midte og radius på skærmen (px fra sidens hjørne)
  const tA = new THREE.Vector3();
  const tB = new THREE.Vector3();
  function grebSkærm(hvor) {
    const c = verden.renderer.domElement.getBoundingClientRect();
    gruppe.localToWorld(ringPunkt(hvor, tA));
    tB.setFromMatrixColumn(verden.kamera.matrixWorld, 0).multiplyScalar(ringRadius(hvor)).add(tA);
    tA.project(verden.kamera);
    tB.project(verden.kamera);
    const x = c.left + ((tA.x + 1) / 2) * c.width;
    const y = c.top + ((1 - tA.y) / 2) * c.height;
    return { x, y, r: Math.abs(tB.x - tA.x) * c.width / 2 };
  }
  const kanTrække = () => ['tone', 'farve', 'sky'].includes(ringHvor);
  const nærGreb = (x, y) => { const g = grebSkærm(ringHvor); return Math.hypot(x - g.x, y - g.y) <= Math.max(GREB_PX, g.r + 14); };

  // Træk til siden ved ringen: tonen, farven eller skyens størrelse (højre er højere tone, mod ultraviolet og større sky)
  function lavTræk() {
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('pointerdown', (h) => {
      if (!aktiv || !turTrin || træk || h.button > 0 || !kanTrække() || !nærGreb(h.clientX, h.clientY)) return;
      const s0 = ringHvor === 'tone' ? toneSkyder(v.t) : ringHvor === 'farve' ? v.s : skySkyder(v.k);
      træk = { id: h.pointerId, hvor: ringHvor, x0: h.clientX, s0 };
      verden.styring.enabled = false;
      lærred.setPointerCapture?.(h.pointerId);
      h.stopImmediatePropagation();
      h.preventDefault();
      forløbVink('');
      if (forløbVenter()) forløbRørt();
    }, { capture: true });
    lærred.addEventListener('pointermove', (h) => {
      if (træk && h.pointerId === træk.id) return flytTræk(h.clientX);
      // Musen over ringen: markøren viser, at man kan trække (kun på pc)
      if (!aktiv || træk || h.pointerType !== 'mouse') return;
      const nær = Boolean(turTrin && kanTrække()) && nærGreb(h.clientX, h.clientY);
      if (nær || markør) lærred.style.cursor = nær ? 'ew-resize' : '';
      markør = nær;
    });
    const slip = (h) => { if (træk && h.pointerId === træk.id) slipTræk(true); };
    lærred.addEventListener('pointerup', slip);
    lærred.addEventListener('pointercancel', slip);
  }
  function flytTræk(x) {
    const d = (x - træk.x0) / (TRÆK_BREDDE[træk.hvor] * Math.max(200, vindue.getBoundingClientRect().width));
    if (træk.hvor === 'tone') {
      const s = THREE.MathUtils.clamp(træk.s0 + d * 100, 0, 100);
      toneSkyderEl.value = String(s);
      sætTone(tone(s));
    } else if (træk.hvor === 'farve') {
      sætLys(Math.round(THREE.MathUtils.clamp(træk.s0 + d * 1000, 0, 1000)));
    } else {
      const s = THREE.MathUtils.clamp(træk.s0 + d * 100, 0, 100);
      skySkyderEl.value = String(s);
      skyRørt = true;
      sætSky(skyStørrelse(s));
    }
  }
  // Fingeren slipper. fang: Er man ikke nået målet, kommer et vink med det samme (stilguiden B5)
  function slipTræk(fang = false) {
    if (!træk) return;
    const { hvor } = træk;
    træk = null;
    verden.styring.enabled = true;
    if (!fang || !aktiv || !turTrin) return;
    if (hvor === 'tone' && fundet.size < 3 && !buer(v.t)) forløbVink('Træk videre, til strengen svinger kraftigt.');
    else if (hvor === 'farve' && !løftetUv && løfterTil(trappe.trin(), v.nm) === 0) {
      forløbVink(synlig(v.nm) ? 'Længere ud: forbi violet.' : 'Lyset går igennem. Træk lidt frem eller tilbage.');
    } else if (hvor === 'sky' && v.k !== 1) forløbVink(`Lidt ${v.k < 1 ? 'større' : 'mindre'}: Find bunden af kurven.`);
  }

  // Hvert billede, mens turen kører: ringen, tonerne, man finder, og "Næste ›" i trin 1
  function opdaterTur(dt) {
    if (ring.visible && DEL.trin[turTrin]?.færdig()) visRing(null); // (som bakkens ring: væk, når trinet er gjort)
    tegnRing(dt);
    if (turTrin !== 'streng') return;
    if (visMigToner) {
      visMigToner.tid -= dt;
      if (visMigToner.tid <= 0) {
        const n = visMigToner.kø.shift();
        if (n == null) visMigToner = null;
        else {
          sætTone(n);
          fundetTone(n);
          visMigToner.tid = VIS_MIG_TONE;
        }
      }
    }
    const n = buer(v.t);
    if (n && !fundet.has(n) && streng.udsving() >= FUNDET_UDSVING) fundetTone(n);
  }
  function fundetTone(n) {
    if (fundet.has(n)) return;
    fundet.add(n);
    streng.blink?.();
    if (fundet.size >= 3) visRing(null);
    tegnSkilt();
  }

  function startTur() {
    if (!aktiv) return;
    startForløb(TONER, DEL);
  }
  // Et trin starter: Ringen er væk, intet trækkes, og lampen er kun tændt i trin 2
  function trinStart(id) {
    turTrin = id;
    slipTræk();
    visRing(null);
    fundet.clear();
    løftetUv = faldet = skyRørt = false;
    venter = trykSnart = false;
    visMigToner = null;
    if (id !== 'bund') forladDal();
    lysTil = id === 'loeft';
    if (id !== 'streng' && v.t !== START.t) sætTone(START.t); // (strengen falder til ro, mens trinet handler om atomet)
    trappe.nulstil();
    fald = null;
    løftetAfLys = 0;
    vent = pause = absorber = faldTid = 0; // (også mærket fra det forrige trins fald, fx "3 → 2: rødt lys")
  }
  function visAlt() {
    visStyring();
    tegnStråle();
    tegnSkilt(true);
    panel(true);
  }

  const DEL = {
    trin: {
      streng: {
        start: () => {
          trinStart('streng');
          if (v.t !== START.t) sætTone(START.t);
          sidst = 'tone';
          visRing('tone');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => fundet.size >= 3,
        mærke: '3 toner',
        visMig: () => { visMigToner = { kø: [1, 2, 3].filter((n) => !fundet.has(n)), tid: 0 }; },
      },
      loeft: {
        // Grønt lys, der går lige igennem, og elektronen på det nederste trin
        start: () => {
          trinStart('loeft');
          sætLys(START.s);
          visRing('farve');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => løftetUv,
        mærke: 'Elektronen løftet',
        visMig: () => sætLys(lysSkyder(springNm(1, 2))),
      },
      fald: {
        // Elektronen løftes til trin 3 (uden lys) og venter der, til man trykker på atomet
        start: () => {
          trinStart('fald');
          trappe.løft(3, null);
          venter = true;
          sidst = 'trin';
          titel = skiltTekst({ sidst: 'trin', løftTil: 3 }).titel;
          visRing('atom');
          visAlt();
        },
        færdig: () => faldet,
        mærke: 'Rødt lys',
        visMig: () => { trykSnart = true; },
      },
      bund: {
        // Skyen starter klemt, og måleren er fremme
        start: () => {
          trinStart('bund');
          v.k = 1;
          sætSky(KLEMT);
          visRing('sky');
          visAlt();
        },
        færdig: () => skyRørt && dal && v.k === 1,
        mærke: 'Det nederste trin',
        visMig: () => { skyRørt = true; sætSky(1); },
      },
    },
    layout: () => kamera({ blødt: true }),
    // Faktagrundlaget afsnit 2 (Wikipedia "Bohr model"): Bohr satte trinene som en regel i 1913. Schrödingers bølgeligning (1926)
    // viste hvorfor (Heisenbergs matrixmekanik fra 1925 bruger ingen bølger, så han er ikke nævnt her)
    slutTekst: () => 'I 1913 bestemte Niels Bohr, at elektronen kun kan have bestemte energier, uden at kunne sige hvorfor. Forklaringen kom i 1926, da Erwin Schrödinger viste, at elektronens bølge kun kan have bestemte former.',
    // Højst tre veje (A9): "Gennem bakken", hvis den ikke er taget, ellers kortet "Sker springet på ingen tid?"
    get veje() {
      const tredje = bakken && !bakken.taget()
        ? { tekst: 'Gennem bakken', gør: () => bakken.start() }
        : { tekst: HVORFOR.tonerTid.spørgsmål, hvorfor: 'tonerTid' };
      return [
        { tekst: 'Leg frit med strengen og trappen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) },
        // Værkstedet med "Elektronsky" slået til (den gemte visning, js/atom.js)
        { tekst: 'Se skyerne i 3D', gør: () => { gemVisning('sky'); location.hash = '#vaerksted'; } },
        tredje,
      ];
    },
    // Laboratoriet bagefter: som efter "Forfra" (lampen tændt, elektronen på trin 1, skyen ved bunden)
    slut: () => {
      turTrin = null;
      slipTræk();
      visRing(null);
      if (aktiv) {
        forfra();
        kamera({ blødt: true });
      } else nulstil();
      efterTur();
    },
  };

  // ---------- Panelerne ----------
  function visStyring() {
    toneSkyderEl.value = String(toneSkyder(v.t));
    farveSkyderEl.value = String(v.s);
    skySkyderEl.value = String(skySkyder(v.k));
  }

  // Højre panel: titel, tekst og ét tal (strengens svingninger, lysets bølgelængde eller lyset fra faldet)
  function panel(straks = false) {
    if (!aktiv) return;
    const n = trappe.trin();
    let nøgle = 'streng';
    let tal = { navn: 'Svingninger i sekundet', værdi: svingninger(v.t).toFixed(1).replace('.', ',') };
    if (sidst === 'tone' && buer(v.t)) nøgle = 'resonans';
    else if (sidst === 'lys') {
      nøgle = løftetAfLys ? (løftetFra === 1 ? 'løfterUv' : 'løfter') : 'igennem';
      tal = panelTal({ nm: v.nm });
    } else if (sidst === 'sky') {
      nøgle = dalSted(v.k);
      tal = panelTal({ k: v.k });
    } else if (sidst === 'trin') {
      nøgle = fald ? 'fald' : 'løftet';
      tal = fald ? panelTal({ fald }) : { navn: 'Elektronens trin', værdi: String(n) };
    }
    const p = nøgle === 'løftet'
      ? { titel: 'Elektronen er løftet', tekst: 'Den har fået energi og står på et højere trin. Om lidt falder den af sig selv ned igen og sender lys ud.' }
      : panelTekst(nøgle, { t: v.t, løft: løftetAfLys, fra: løftetFra, fald });
    const tegn = `${nøgle}|${p.titel}|${p.tekst}|${tal.navn}|${tal.værdi}`;
    if (tegn === panelTegnet && !straks) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = p.titel;
    $('kvTekst').textContent = p.tekst;
    const dl = $('kvTal');
    dl.hidden = false;
    dl.innerHTML = '<div><dt></dt><dd></dd></div>';
    dl.querySelector('dt').textContent = tal.navn;
    dl.querySelector('dd').textContent = tal.værdi;
  }

  return {
    gruppe,
    start,
    stop,
    nulstil,
    opdater,
    kamera,
    aktiv: () => aktiv,
    startTur,
    turKører: () => kørerForløb() === TONER.id,
    // Til tests (?test): atomlabTest.kvante.toner
    testAdgang: () => ({
      synlig: () => gruppe.visible,
      valg: () => ({ ...v, trin: trappe.trin(), sidst }),
      // Som skyderne (tonen fra 0-100 og farven fra 0-1000), og direkte med en tone eller en bølgelængde
      toneSkyder: (x) => { toneSkyderEl.value = String(x); toneSkyderEl.dispatchEvent(new Event('input')); },
      farveSkyder: (x) => { farveSkyderEl.value = String(x); farveSkyderEl.dispatchEvent(new Event('input')); },
      sætTone: (t) => sætTone(t),
      sætNm: (nm) => sætLys(lysSkyder(nm)),
      løft: (m) => løft(m),
      trykAtom: () => trykAtom(),
      atomPunkt: () => atomPåSkærm(),
      forfra: () => forfra(),
      streng: () => ({ udsving: streng.udsving(), knuder: streng.knuder(), buer: buer(v.t), tone: streng.tone() }),
      trappe: () => ({ trin: trappe.trin(), springer: trappe.springer(), ringe: trappe.ringe(), sky: trappe.skyRadius(), vent, pause, absorber }),
      stråle: () => ({ iAtom: strålIAtom(), uv: !synlig(v.nm), nm: v.nm, plet: plet.visible, farve: kerne.material.color.toArray() }),
      fald: () => fald && [...fald],
      // Dalen: skyderen for skyens størrelse (0-100) og direkte med k = a/a₀
      skySkyder: (x) => { skySkyderEl.value = String(x); skySkyderEl.dispatchEvent(new Event('input')); },
      sætSky: (k) => sætSky(k),
      dal: () => {
        const b = måler.el.getBoundingClientRect();
        const p = måler.prik.getBoundingClientRect();
        return {
          dal, k: v.k, kVis, styrke: dalStyrke, sky: trappe.skyRadius(), skyder: Number(skySkyderEl.value), streng: streng.gruppe.visible, stråle: stråle.visible,
          måler: måler.el.hidden ? null : { left: b.left, right: b.right, top: b.top, bottom: b.bottom, opacity: Number(måler.el.style.opacity) },
          prik: { x: (p.left + p.right) / 2 - b.left, y: (p.top + p.bottom) / 2 - b.top, over: måler.prik.classList.contains('over') },
          søjler: { bevægelse: parseFloat(måler.bevægelse.style.height), træk: parseFloat(måler.træk.style.height) },
        };
      },
      // Turen: trinet, ringen og grebets plads på skærmen (til et rigtigt træk med musen), og det, trinet tæller
      tur: () => ({ trin: turTrin, ring: ringHvor, lys: lysTil, fundet: [...fundet].sort(), løftetUv, faldet, skyRørt, venter, træk: Boolean(træk), styring: verden.styring.enabled }),
      greb: () => (ringHvor ? grebSkærm(ringHvor) : null),
      mærker: () => Object.fromEntries(Object.entries(mærker).map(([k, el]) => [k, el.hidden ? '' : el.textContent])),
      mærkeKasser: () => Object.values(mærker).filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      spol(sek) {
        for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
      },
    }),
  };
}

// Striber på tværs af strålen (til ultraviolet: lilla streger, der løber, fordi lyset ikke kan ses)
function lavStriber() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,1)';
  g.fillRect(0, 0, 4, 18);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(0, 18, 4, 14);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Toner nogle ting ud og ind (a: 0 væk, 1 som før): materialernes gennemsigtighed ganges med a, og under 0,001 er de væk
function lavToning(objekter, ekstra = []) {
  const mats = new Map();
  const tag = (m) => { if (m && !mats.has(m)) mats.set(m, { opacity: m.opacity, transparent: m.transparent }); };
  for (const o of objekter) o.traverse((x) => { for (const m of [].concat(x.material ?? [])) tag(m); });
  for (const m of ekstra) tag(m);
  let før = 1;
  return (a) => {
    if (a === før) return;
    før = a;
    for (const [m, f] of mats) {
      const gennemsigtig = f.transparent || a < 1;
      if (m.transparent !== gennemsigtig) { m.transparent = gennemsigtig; m.needsUpdate = true; }
      m.opacity = f.opacity * a;
    }
    for (const o of objekter) o.visible = a > 0.001;
  };
}
