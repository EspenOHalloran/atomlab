// Kvantefysik, scenen "Kuglen" (forløb 4 "Pilen på kuglen", K1 i docs/drejebog-kvantecomputer.md): én qubit som en pil på en
// glaskugle. Man trækker i pilen eller drejer den med knapperne, og en måling giver altid 0 eller 1, som falder ned i to rør.
// Tegningen står i js/kvante/kugle.js, regnestykkerne og teksterne i js/data/kvantecomputer.js.
// js/kvante.js henter filen med import(), når scenen skal bruges (kun med ?kugle i adressen, til turen er hel i K3).
// "Mål" måler én gang, og pilen bliver ved svaret. "Mål 20 gange" stiller pilen igen før hver måling (20 ens qubits).
// Noget, man selv finder (stilguiden C3): kvart omgang, halv omgang rundt og kvart omgang giver altid 0 og ikke 1.

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { øvelse } from './paneler.js';
import { lavKugle } from './kvante/kugle.js';
import { lavNedtur } from './kvante/nedtur.js';
import { startForløb, forløbVenter, forløbRørt, forløbVink, kørerForløb } from './forloeb.js';
import { KUGLEN } from './data/forloeb/kvante-kuglen.js';
import {
  nyTilstand, drej, AKSE, KVART, pil, fraPil, mål, vinkelFraTop, erVandret, tilfældig, MÅL_TRIN2, MÅL_TRIN3, RØR_PLADS, TUR_FRØ,
  VANDRET_FANG, SKILT, tælTekst, MÆRKER, chanceTal, panelNøgle, PANEL,
} from './data/kvantecomputer.js';

const $ = (id) => document.getElementById(id);
const GREB_PX = 46; // så tæt på pilens spids (i px på skærmen) kan man tage fat
const DREJ_TID = ROLIG ? 0.35 : 0.95; // s for en kvart omgang (en halv tager lidt længere)
const KØ_HØJST = 4;
// Hvor længe der går mellem målingerne i en serie: langsomt først, så man ser pilen springe, og så hurtigere
const mellemrum = (nr) => Math.max(0.17, 0.85 * 0.8 ** nr);
const blød = (u) => u * u * (3 - 2 * u);
const HANDLING = { kvart: { akse: AKSE.op, vinkel: KVART, tid: DREJ_TID }, rundt: { akse: AKSE.rundt, vinkel: -Math.PI, tid: DREJ_TID * 1.4 } };

// vindue: #kvanteVindue. skilt: skiltet øverst i midten. efterTur: kaldes, når turen slutter.
export function lavKugleDel({ vindue, skilt, efterTur = () => {} }) {
  const kugle = lavKugle();
  kugle.gruppe.visible = false;
  verden.scene.add(kugle.gruppe);
  let aktiv = false;
  let tilstand = nyTilstand();
  let svaret = null; // det sidste svar, hvis pilen ikke er flyttet siden (til panelet)
  let antal = [0, 0];
  let rng = tilfældig(1);
  let kø = []; // 'kvart', 'rundt' eller { mål: n }
  let nu = null; // { hvad, tid, fra } mens pilen drejer
  let serie = null; // { mangler, nr, tid, før } mens der måles
  let træk = null; // { id, bag }
  let trukket = false; // har man trukket i pilen (så går mærket "Træk i pilen" væk)
  let turTrin = null;
  let omgange = 0; // kvarte omgange i turens trin 3
  let panelTegnet = '';

  const mærker = {};
  for (const hvad of ['nul', 'en', 'rør0', 'rør1', 'vandret', 'spids']) {
    const el = document.createElement('p');
    el.className = `kvb-mærke kvk ${hvad}`;
    el.dataset.mærke = hvad;
    el.hidden = true;
    el.textContent = hvad === 'spids' ? MÆRKER.pil : MÆRKER[hvad];
    vindue.append(el);
    mærker[hvad] = el;
  }

  // Turens trin 1: ned gennem maskinen, og så kommer kuglen ud af den midterste qubit (js/kvante/nedtur.js)
  const nedtur = lavNedtur({
    vindue,
    skilt,
    visKugle(x) {
      if (!x) {
        kugle.gruppe.visible = true;
        grænser();
        kamera({ straks: true });
        tegnAlt();
      }
      kugle.gruppe.scale.setScalar(0.4 + 0.6 * blød(x));
    },
    rørt: () => { if (forløbVenter()) forløbRørt(); },
  });
  const iMaskinen = () => turTrin === 'maskine' && nedtur.fremme();

  // ---------- Venstre panel ----------
  const knap = (id, gør) => $(id).addEventListener('click', () => { lyd.klik(); gør(); });
  knap('kvkKvart', () => gør('kvart'));
  knap('kvkRundt', () => gør('rundt'));
  knap('kvkMål', () => gør({ mål: 1 }));
  knap('kvkMål20', () => gør({ mål: MÅL_TRIN2 }));
  knap('kvkForfra', () => forfra());
  lavTræk();

  function start() {
    aktiv = true;
    kugle.gruppe.visible = true;
    grænser();
    $('kvHvorfor').innerHTML = ''; // spørgsmålene med dato kommer i K3
    rng = tilfældig(nytFrø());
    trukket = false;
    forfra();
    kamera({ straks: true });
  }
  function grænser() {
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.8, lodret: 0.5 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.03; // ikke under foden
  }
  // I testen er svarene de samme hver gang, ellers er de nye
  const nytFrø = () => (new URLSearchParams(location.search).has('test') ? 1 : Math.floor(Math.random() * 2 ** 31) + 1);

  function stop() {
    aktiv = false;
    slipTræk();
    stands();
    turTrin = null;
    udAfMaskinen();
    kugle.ryd();
    kugle.visMål(false);
    kugle.visGreb(false);
    kugle.gruppe.visible = false;
    for (const el of Object.values(mærker)) el.hidden = true;
    øvelse('kvante', false);
  }

  // Maskinen væk og kuglen frem (et andet trin, turen slut eller scenen lukket)
  function udAfMaskinen() {
    nedtur.stop();
    kugle.gruppe.scale.setScalar(1);
    if (!aktiv) return;
    kugle.gruppe.visible = true;
    grænser();
  }

  function stands() {
    kø = [];
    nu = null;
    serie = null;
  }
  function rydSvar() {
    antal = [0, 0];
    kugle.ryd();
  }
  function forfra() {
    stands();
    rydSvar();
    tilstand = nyTilstand();
    svaret = null;
    visPil();
    tegnAlt();
  }
  function tegnAlt() {
    tegnSkilt();
    tegnMærker();
    panel(true);
  }
  const visPil = (medSpor = false) => kugle.sætPil(pil(tilstand), { medSpor });

  // ---------- Handlingerne kommer i kø, så to hurtige tryk giver to omgange ----------
  function gør(hvad) {
    if (!aktiv || træk || kø.length >= KØ_HØJST) return false;
    kø.push(hvad);
    return true;
  }
  const iGang = () => Boolean(nu || serie || kø.length || kugle.falder());

  function næste() {
    const hvad = kø.shift();
    if (!hvad) return;
    if (hvad.mål) {
      // En ny serie begynder med tomme rør, og det gør en enkelt måling også, når et rør er fuldt
      if (hvad.mål > 1 || kugle.fuldt()) rydSvar();
      serie = { mangler: hvad.mål, nr: 0, tid: 0, før: tilstand };
      return;
    }
    nyRetning();
    nu = { ...HANDLING[hvad], hvad, t: 0, fra: tilstand };
    lyd.spring(true);
  }
  // Pilen flyttes: De gamle svar passer ikke til den mere
  function nyRetning() {
    if (antal[0] + antal[1]) rydSvar();
    svaret = null;
  }

  function målEn() {
    const m = mål(serie.før, 0, rng);
    tilstand = m.tilstand;
    svaret = m.svar;
    antal[m.svar]++;
    visPil();
    kugle.svar(m.svar);
    if (serie.nr < 6 || serie.nr % 2 === 0) lyd.streng(m.svar ? 2 : 3);
  }

  function skridt(dt) {
    if (!nu && !serie) næste();
    if (nu) {
      nu.t = Math.min(1, nu.t + dt / nu.tid);
      tilstand = drej(nu.fra, 0, nu.akse, nu.vinkel * blød(nu.t));
      visPil(true);
      if (nu.t < 1) return;
      const { hvad } = nu;
      nu = null;
      panel();
      if (turTrin === 'kvart' && hvad === 'kvart' && ++omgange === 2) kø.push({ mål: MÅL_TRIN3 });
      return;
    }
    if (!serie) return;
    serie.tid -= dt;
    // Før den næste måling stilles pilen igen: en ny qubit, der er drejet på samme måde
    if (serie.nr && serie.mangler && svaret != null && serie.tid < mellemrum(serie.nr - 1) * 0.45) {
      tilstand = serie.før;
      svaret = null;
      visPil();
    }
    if (serie.tid > 0) return;
    if (!serie.mangler) { serie = null; panel(); return; }
    målEn();
    serie.mangler--;
    serie.tid = serie.mangler ? mellemrum(serie.nr) : 0.3;
    serie.nr++;
  }

  // ---------- Hvert billede (kaldes af js/kvante.js, når Kuglen er fremme) ----------
  let panelTid = 0;
  function opdater(dt, tid) {
    if (!aktiv) return;
    nedtur.opdater(dt);
    if (iMaskinen()) return;
    // Et langt billede (en langsom enhed) deles, så ingen måling bliver sprunget over
    for (let rest = dt; rest > 1e-6; rest -= 0.05) skridt(Math.min(0.05, rest));
    // Den gule ring og grebet: kun til pilen er lagt vandret, og ikke igen, når svaret er kommet
    const skalTrækkes = turTrin === 'maal' && forløbVenter() && !serie && !nu && antal[0] + antal[1] === 0 && !erVandret(pil(tilstand));
    kugle.visMål(skalTrækkes);
    kugle.visGreb(skalTrækkes);
    kugle.opdater(dt, tid, verden.kamera);
    øvelse('kvante', iGang());
    tegnSkilt();
    tegnMærker();
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  function tegnSkilt() {
    if (aktiv && !iMaskinen()) skilt.sæt({ titel: SKILT, tal: tælTekst(antal), stille: turTrin === 'maskine' });
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18). 0 står over kuglen og 1 under den.
  const tV = new THREE.Vector3();
  function tegnMærker() {
    if (!aktiv || iMaskinen()) return;
    const iMål = turTrin === 'maal' && kugle.ringe().mål;
    const vis = { nul: true, en: true, rør0: true, rør1: true, vandret: iMål, spids: turTrin ? kugle.ringe().greb && !træk : !trukket && !iGang() };
    const r = vindue.getBoundingClientRect();
    const c = verden.renderer.domElement.getBoundingClientRect();
    const sat = [];
    for (const hvad of ['nul', 'en', 'rør0', 'rør1', 'spids', 'vandret']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      kugle.punkt(hvad, tV).project(verden.kamera);
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      const ved = hvad === 'spids'; // til højre for spidsen
      let x = c.left - r.left + ((tV.x + 1) / 2) * c.width + (ved ? 26 : -b / 2);
      let y = c.top - r.top + ((1 - tV.y) / 2) * c.height + (ved ? -h / 2 : hvad === 'nul' ? -h - 5 : hvad === 'vandret' ? 9 : 5);
      x = Math.min(r.width - b - 6, Math.max(6, x));
      y = Math.min(r.height - h - 6, Math.max(4, y));
      for (const [x2, y2, b2, h2] of sat) {
        if (x < x2 + b2 + 4 && x + b + 4 > x2 && Math.abs(y - y2) < Math.max(h, h2) + 2) x = x2 + b2 + 8;
      }
      sat.push([x, y, b, h]);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
  }

  // ---------- Kameraet: lige forfra og lidt oppefra, så ringen på midten ses som en ellipse ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const e = THREE.MathUtils.degToRad(15);
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    const k = kugle.kasse();
    const midt = k.getCenter(new THREE.Vector3());
    const str = k.getSize(new THREE.Vector3());
    const hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    kugle.gruppe.localToWorld(midt);
    midt.addScaledVector(op, hh * 0.13); // plads øverst til skiltet
    return { mål: midt, kasse: [(str.x / 2) * 1.06, hh * 1.17] };
  }
  function kamera({ straks = false, blødt = false } = {}) {
    if (!aktiv) return;
    if (iMaskinen()) return nedtur.stil();
    const { kamera: k, styring } = verden;
    const { mål: m, kasse } = udsnit();
    if (blødt && !straks) {
      k.position.copy(styring.target).addScaledVector(ret, Math.max(k.position.distanceTo(styring.target), 6));
      styring.update();
      return fokusPå({ mål: m, kasse });
    }
    stopKamera();
    styring.target.copy(m);
    const afstand = straks ? 14 : Math.max(k.position.distanceTo(m), 6);
    k.position.copy(m).addScaledVector(ret, afstand);
    styring.update();
    passerTilBoks(kasse[0], kasse[1]);
    if (straks || ROLIG) {
      k.position.copy(m).addScaledVector(ret, verden.målAfstand ?? afstand);
      verden.målAfstand = null;
      styring.update();
    }
  }

  // ---------- Træk i pilen (fanges med capture, så kameraet ikke drejer imens, tjekliste D) ----------
  const stråle = new THREE.Raycaster();
  let markør = false;
  function grebPå() {
    kugle.punkt('spids', tV).project(verden.kamera);
    const c = verden.renderer.domElement.getBoundingClientRect();
    return { x: c.left + ((tV.x + 1) / 2) * c.width, y: c.top + ((1 - tV.y) / 2) * c.height };
  }
  function peg(x, y, bag) {
    const c = verden.renderer.domElement.getBoundingClientRect();
    stråle.setFromCamera({ x: ((x - c.left) / c.width) * 2 - 1, y: -((y - c.top) / c.height) * 2 + 1 }, verden.kamera);
    return kugle.retningFra(stråle.ray, bag);
  }
  // I turens trin 3 drejes pilen kun med knappen, til svaret er kommet (ellers passer "to kvarte omgange" ikke)
  const måTrække = () => aktiv && !iMaskinen() && !(turTrin === 'kvart' && forløbVenter());
  const nær = (h) => { const g = grebPå(); return Math.hypot(h.clientX - g.x, h.clientY - g.y) <= GREB_PX; };
  function lavTræk() {
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('pointerdown', (h) => {
      if (!måTrække() || træk || h.button > 0 || !nær(h)) return;
      stands();
      // Pilen kan stå bag på kuglen: Så følger den fingeren dér
      const p = pil(tilstand);
      const foran = peg(h.clientX, h.clientY, false);
      const bagved = peg(h.clientX, h.clientY, true);
      const ens = (a) => a[0] * p[0] + a[1] * p[1] + a[2] * p[2];
      træk = { id: h.pointerId, bag: ens(bagved) > ens(foran) + 0.02 };
      trukket = true;
      verden.styring.enabled = false;
      lærred.setPointerCapture?.(h.pointerId);
      h.stopImmediatePropagation();
      h.preventDefault();
      if (turTrin) {
        forløbVink('');
        if (forløbVenter()) forløbRørt();
      }
    }, { capture: true });
    lærred.addEventListener('pointermove', (h) => {
      if (træk && h.pointerId === træk.id) {
        nyRetning();
        tilstand = fraPil(peg(h.clientX, h.clientY, træk.bag));
        return visPil(true);
      }
      if (!aktiv || træk || h.pointerType !== 'mouse') return;
      const over = måTrække() && nær(h);
      if (over || markør) lærred.style.cursor = over ? 'grab' : '';
      markør = over;
    });
    const slip = (h) => { if (træk && h.pointerId === træk.id) slipTræk(true); };
    lærred.addEventListener('pointerup', slip);
    lærred.addEventListener('pointercancel', slip);
  }
  // Fingeren slipper. Er pilen næsten vandret (eller næsten ved en pol), falder den selv på plads (stilguiden B5).
  function slipTræk(fang = false) {
    if (!træk) return;
    træk = null;
    verden.styring.enabled = true;
    if (markør) { verden.renderer.domElement.style.cursor = ''; markør = false; }
    if (!fang || !aktiv) return;
    const p = pil(tilstand);
    const v = vinkelFraTop(p);
    if (Math.abs(v - 90) <= VANDRET_FANG) { tilstand = fraPil([p[0], p[1], 0]); lyd.klik(); }
    else if (v < 7) tilstand = nyTilstand();
    else if (v > 173) tilstand = fraPil([0, 0, -1]);
    else if (turTrin === 'maal' && forløbVenter()) forløbVink(v < 90 ? 'Lidt længere ned: til den gule ring.' : 'Lidt højere op: til den gule ring.');
    visPil();
    panel(true);
  }

  // ---------- Turen "Pilen på kuglen" (Forløb-klodsen, teksterne i js/data/forloeb/kvante-kuglen.js) ----------
  function startTur() {
    if (aktiv) startForløb(KUGLEN, DEL);
  }
  function trinStart(id) {
    turTrin = id;
    udAfMaskinen();
    omgange = 0;
    slipTræk();
    rng = tilfældig(TUR_FRØ);
    forfra();
  }
  const målt = (n) => antal[0] + antal[1] >= n && !iGang();
  // Trin 2: "Mål" virker, når pilen er vandret (ellers et vink)
  function turMål() {
    if (serie || kø.length) return;
    if (!erVandret(pil(tilstand))) return forløbVink('Træk først pilen til den gule ring, så den er vandret.');
    forløbVink('');
    lyd.klik();
    gør({ mål: MÅL_TRIN2 });
  }
  const DEL = {
    trin: {
      maskine: {
        start: () => {
          trinStart('maskine');
          kugle.gruppe.visible = false;
          for (const el of Object.values(mærker)) el.hidden = true;
          nedtur.start();
        },
        færdig: () => nedtur.færdig(),
        visMig: () => nedtur.selv(),
      },
      maal: {
        start: () => trinStart('maal'),
        knapper: [{ id: 'maal', tekst: 'Mål', gør: turMål }],
        færdig: () => målt(MÅL_TRIN2),
        visMig: () => {
          if (serie || kø.length) return;
          if (!erVandret(pil(tilstand))) {
            if (vinkelFraTop(pil(tilstand)) > 1) forfra();
            gør('kvart');
          }
          gør({ mål: MÅL_TRIN2 });
        },
      },
      kvart: {
        start: () => trinStart('kvart'),
        knapper: [{
          id: 'kvart', tekst: 'Kvart omgang', aktiv: () => omgange + kø.length + (nu ? 1 : 0) < 2,
          gør: () => { lyd.klik(); if (omgange + kø.length + (nu ? 1 : 0) < 2) gør('kvart'); },
        }],
        færdig: () => omgange >= 2 && målt(MÅL_TRIN3),
        visMig: () => { for (let i = omgange + kø.length + (nu ? 1 : 0); i < 2; i++) gør('kvart'); },
      },
    },
    layout: () => kamera({ blødt: true }),
    veje: [{ tekst: 'Leg frit med kuglen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) }],
    slut: () => {
      turTrin = null;
      udAfMaskinen();
      slipTræk();
      rng = tilfældig(nytFrø());
      if (aktiv) forfra();
      efterTur();
    },
  };

  // ---------- Højre panel: titel, tekst og chancen for 0 og 1 ----------
  function panel(straks = false) {
    if (!aktiv || (serie && !straks)) return; // (det skifter ikke for hver måling i en serie)
    const p = PANEL[panelNøgle(pil(tilstand), svaret)];
    const tal = chanceTal(tilstand);
    const tegn = `${p.titel}|${tal}`;
    if (tegn === panelTegnet && !straks) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = p.titel;
    $('kvTekst').textContent = p.tekst;
    const dl = $('kvTal');
    dl.hidden = false;
    dl.innerHTML = '<div><dt>Chancen for 0</dt><dd></dd></div><div><dt>Chancen for 1</dt><dd></dd></div>';
    dl.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = tal[i]; });
  }

  return {
    start,
    stop,
    opdater,
    kamera,
    aktiv: () => aktiv,
    startTur,
    turKører: () => kørerForløb() === KUGLEN.id,
    // Til tests (?test): atomlabTest.kvante.kugle
    testAdgang: () => ({
      synlig: () => kugle.gruppe.visible,
      pil: () => pil(tilstand).map((x) => Math.round(x * 1000) / 1000),
      tal: () => ({ svar: [...antal], svaret, iGang: iGang(), omgange, trin: turTrin }),
      gør: (hvad) => gør(hvad),
      forfra: () => forfra(),
      greb: () => grebPå(),
      ringe: () => kugle.ringe(),
      nedtur: nedtur.testAdgang(),
      styring: () => verden.styring.enabled,
      mærkeKasser: () => Object.values(mærker).filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      spol(sek) { for (let t = 0; t < sek; t += 0.05) opdater(0.05, t); },
    }),
  };
}
