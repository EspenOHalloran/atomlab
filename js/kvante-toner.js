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

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { HVORFOR } from './data/hvorfor.js';
import { øvelse } from './paneler.js';
import { blødTekstur } from './kosmos/faelles.js';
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

export function lavTonerDel({ vindue, skilt }) {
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

  // ---------- Mærkerne i scenen ----------
  const mærker = {};
  for (const hvad of ['motor', 'lampe', 'atom', 'trappe', 'fri', 'trin1', 'trin2', 'trin3', 'trin4', 'trin5', 'trin6']) {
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
    if (sidst === 'trin') {
      fald = [n, m, nm];
      titel = skiltTekst({ sidst: 'trin', fald }).titel;
      stilleTitel = true;
    }
    pause = PAUSE;
    vent = m > 1 ? VENT_PÅ_2 : 0;
    faldNu = faldTekst(n, m);
    const [r, g, b] = lysFarve(nm).map((x) => Math.round(Math.min(1, 0.35 + 0.75 * x) * 255));
    faldFarve = `rgb(${r} ${g} ${b})`;
    faldTid = FALD_MÆRKE;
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
            if (sidst === 'lys') {
              løftetAfLys = op;
              løftetFra = n;
              titel = skiltTekst({ sidst: 'lys', løft: op, nm: v.nm }).titel;
            }
            panel(true);
          }
        }
      } else if (op && pause <= 0) {
        absorber = ABSORBER;
        trappe.absorber(v.nm);
      } else if (n > 1) {
        vent -= dt;
        if (vent <= 0) falder(faldTil(n));
      }
    }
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
    return !dal && !trappe.springer() && løfterTil(trappe.trin(), v.nm) > 0 && pause <= 0;
  }
  const strålTegnet = { nøgle: '' };
  function tegnStråle() {
    const iAtom = strålIAtom();
    const uv = !synlig(v.nm);
    const væk = dalStyrke >= 1;
    const nøgle = `${v.nm}|${iAtom}|${væk}`;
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
    skilt.sæt({ titel, stille: stilleTitel });
    stilleTitel = false;
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18). Trinenes numre står til venstre for hvert trin.
  const tV = new THREE.Vector3();
  const lampeTegnet = { tekst: '' };
  function tegnMærker() {
    if (!aktiv) return;
    const vis = { motor: !dal, lampe: !dal, atom: true, trappe: true, fri: true };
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
    for (const hvad of ['atom', 'trappe', 'lampe', 'motor', 'fri']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      let p;
      if (hvad === 'motor') p = påSkærm(streng.gruppe, streng.punkt('motor', tV));
      else if (hvad === 'lampe') p = påSkærm(gruppe, tV.copy(LAMPE).setY(0.02));
      else p = påSkærm(trappe.gruppe, trappe.punkt(hvad, tV));
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      // "Fri" står til højre for linjen, de andre under det, de hører til
      const ved = hvad === 'fri';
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
      if (el.hidden) el.hidden = false;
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
    const kasse = new THREE.Box3(new THREE.Vector3(-3.9, 0, -1.8), new THREE.Vector3(3.8, h + 0.5, 1.7));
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
    sidst = 'trin';
    falder(faldTil(n));
    tegnSkilt();
  }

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
