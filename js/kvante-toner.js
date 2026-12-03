// Kvantefysik, scenen "Strengen og trappen" (forløb 2 "Atomets toner", PR T1 i docs/plan-kvante-forloeb-2-3.md):
// laboratoriet med den drevne streng bagerst (js/kvante/streng.js) og forrest en lampe, der sender lys gennem et
// hydrogenatom mod en skærm, og trappen med elektronens trin (js/kvante/trappe.js, som Lys og farver kan genbruge).
// Modellen og teksterne står i js/data/kvante-toner.js. js/kvante.js skifter mellem scenerne og giver skiltet øverst i
// midten (js/kvante/skilt.js). Dalen (skyens størrelse, T2) og turen (T3) kommer senere.
// Lyset: Passer farven præcis til et spring fra elektronens trin, stopper strålen i atomet, og elektronen løftes. Ellers går
// lyset lige igennem og rammer skærmen. Elektronen falder af sig selv igen (via trin 2, en forenkling) og sender lys ud i
// springets farve. Knapperne "Løft elektronen til trin" giver den energi uden lys (som et stød i en varm gas).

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
  const v = { t: START.t, s: START.s, nm: farve(START.s) };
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
    streng.sætTone(v.t);
    streng.nulstil();
    trappe.nulstil();
  }

  function forfra() {
    nulstil();
    if (!aktiv) return;
    visStyring();
    tegnSkilt(true);
    panel(true);
    tegnStråle();
  }

  // ---------- Valgene ----------
  function sætTone(t) {
    if (t === v.t) return;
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
    if (!trappe.springer()) {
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
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  // Strålen går fra lampen til atomet (når farven passer til et spring fra elektronens trin) eller til skærmen
  function strålIAtom() {
    return !trappe.springer() && løfterTil(trappe.trin(), v.nm) > 0 && pause <= 0;
  }
  const strålTegnet = { nøgle: '' };
  function tegnStråle() {
    const iAtom = strålIAtom();
    const uv = !synlig(v.nm);
    const nøgle = `${v.nm}|${iAtom}`;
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
      plet.visible = !iAtom;
    }
  }

  // stille: Titlen skifter uden at komme frem midt i scenen (elektronens fald, der følger af sig selv)
  let stilleTitel = false;
  function tegnSkilt(nyt = false) {
    if (!aktiv) return;
    if (nyt || !titel) {
      const løftNu = sidst === 'lys' ? løfterTil(trappe.trin(), v.nm) : 0;
      if (sidst === 'tone' || sidst === 'lys' || !titel) titel = skiltTekst({ sidst, t: v.t, nm: v.nm, løft: løftNu }).titel;
    }
    skilt.sæt({ titel, stille: stilleTitel });
    stilleTitel = false;
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18). Trinenes numre står til venstre for hvert trin.
  const tV = new THREE.Vector3();
  const lampeTegnet = { tekst: '' };
  function tegnMærker() {
    if (!aktiv) return;
    const vis = { motor: true, lampe: true, atom: true, trappe: true, fri: true };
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

  // ---------- Kameraet: hele bordet set forfra, lidt oppefra (mere oppefra på et smalt billede) ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const r = vindue.getBoundingClientRect();
    const forhold = r.height > 10 ? r.width / r.height : 1.5;
    const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1);
    const e = THREE.MathUtils.degToRad(30 - 12 * t);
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
    if (n <= 1 || trappe.springer()) return;
    sidst = 'trin';
    falder(faldTil(n));
    tegnSkilt();
  }

  // ---------- Panelerne ----------
  function visStyring() {
    toneSkyderEl.value = String(toneSkyder(v.t));
    farveSkyderEl.value = String(v.s);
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
