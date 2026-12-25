// Kvantefysik, scenen "Låsen" (forløb 5 "Låsen, alle kan smække", L1 i docs/drejebog-kvantecomputer.md): Man smækker en lås, som kun vennen
// kan åbne, ganger to primtal til låsens tal og prøver at finde to primtal igen. Tegningen står i js/kvante/laas.js, regnestykkerne og
// teksterne i js/data/laas.js. js/kvante.js henter filen med import(), når scenen skal bruges.
// Scenen har seks måder (MÅDER): kassen, blokkene, hjulet, rytmen og skiftet, som er turens trin 1-5, og laboratoriets "Din egen lås" (egen,
// js/kvante/laas-egen.js og js/data/laas-egen.js). Beskeden, man skriver, bliver kun på skærmen: Den gemmes ikke og sendes ingen steder.
import * as THREE from 'three';
import { verden, centrerVindue, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { øvelse } from './paneler.js';
import { lavLås } from './kvante/laas.js';
import { startForløb, forløbVenter, forløbRørt, kørerForløb, tegnForløb } from './forloeb.js';
import { LÅSEN } from './data/forloeb/kvante-laasen.js';
import { GANGE, LÅS_3, HJUL, MÅDER, MÆRKER, KASSEN, SKIFTET, SKILT, PANEL, LÅS_4, RYTME, NØGLE_4, rytmeSkilt, forsøg, forsøgTekst, forsøgTal } from './data/laas.js';
import { rens, skiftPrimtal, KNAP, FASE_SKILT, PANEL as PANEL_EGEN, rytmeSkilt as egenSkilt } from './data/laas-egen.js';
import { HVORFOR } from './data/hvorfor.js';

const $ = (id) => document.getElementById(id);
const TRÆK_PX = 34; // så langt trækkes hjulet for én flade
const KORT = ['laasHvem', 'laasIkke', 'laasNye', 'laasLangt']; // spørgsmålene i højre panel (js/data/hvorfor.js)
const TRIN_MÅDE = { smaek: 'kasse', gange: 'gange', tilbage: 'hjul', rytme: 'rytme', skift: 'skift' };

// vindue: #kvanteVindue. skilt: skiltet øverst i midten. efterTur: kaldes, når turen slutter.
export function lavLåsDel({ vindue, skilt, efterTur = () => {}, startStriber, startKuglen }) {
  let aktiv = false;
  let måde = 'kasse';
  let turTrin = null;
  let antal = 0; // forsøg med hjulet, til nøglen er fundet
  let sidste = null; // det sidste forsøgs primtal
  let fundet = false;
  let selv = 0; // "Vis mig": sekunder til næste skridt (0: ikke i gang)
  let træk = null; // { id, hvad: 'hjul' | 0 | 1, y, dx }
  let panelTegnet = '';
  const scene = lavLås({
    aktiv: () => aktiv,
    klar: () => { if (aktiv) { kamera({ straks: true }); tegnAlt(); } },
    påFase: (f) => {
      if (['lukket', 'åbner', 'sender'].includes(f)) kamera({ blødt: true });
      nyKnap();
      panel();
    },
    påGanget: () => { visTal(); nyKnap(); panel(); },
  });
  verden.scene.add(scene.gruppe);

  // ---------- Måderne ----------
  function sætMåde(ny) {
    slip();
    måde = ny;
    antal = 0;
    sidste = null;
    fundet = false;
    selv = 0;
    scene.sætMåde(ny);
    if (ny === 'hjul') prøv(); // 2 er prøvet fra starten, så man ser, hvad et forsøg er
    visTal();
    for (const el of document.querySelectorAll('[data-kvl-kun]')) el.hidden = (el.dataset.kvlKun === 'egen') !== (måde === 'egen');
    for (const b of document.querySelectorAll('[data-kvl-maade]')) {
      b.classList.toggle('valgt', b.dataset.kvlMaade === måde);
      b.setAttribute('aria-pressed', String(b.dataset.kvlMaade === måde));
    }
    tegnAlt();
  }
  const forfra = () => { sætMåde(måde); kamera({ blødt: true }); };
  function visTal() {
    if (måde === 'egen') { const e = scene.egen.nu(); return scene.skriv(String(e.n), e.vis ? String(e.p) : '?', e.vis ? String(e.q) : '?'); }
    if (måde === 'kasse' || måde === 'skift') scene.skriv('', '', '');
    else if (måde === 'gange') scene.skriv(scene.ganget() ? String(GANGE[0] * GANGE[1]) : '?', String(GANGE[0]), String(GANGE[1]));
    else if (måde === 'rytme') scene.skriv(String(LÅS_4), scene.erÅben() ? String(NØGLE_4.p) : '?', scene.erÅben() ? String(NØGLE_4.q) : '?');
    else scene.skriv(String(LÅS_3), fundet ? String(fundet) : '?', fundet ? String(LÅS_3 / fundet) : '?');
  }

  // Hjulet: Den flade, der står i vinduet, prøves med det samme
  function prøv() {
    sidste = HJUL[scene.flade()];
    if (!fundet) antal++;
    if (!fundet && forsøg(LÅS_3, sidste).op) {
      fundet = sidste;
      scene.åbn();
      visTal();
      nyKnap();
    }
    panel();
  }
  function drej(n) {
    if (måde !== 'hjul' || !scene.klar()) return;
    scene.drej(n);
    prøv();
  }

  // Det, knappen gør nu (i turen og i venstre panel): { tekst, gør } eller null, mens noget hentes, kører eller er færdigt
  function handling() {
    if (!scene.klar()) return null; // (låsen hentes endnu)
    if (måde === 'kasse' || måde === 'skift') { const t = (måde === 'skift' ? SKIFTET : KASSEN)[scene.fase()].knap; return t ? { tekst: t, gør: () => scene.skridt() } : null; }
    if (måde === 'egen') {
      const { fase, besked } = scene.egen.nu();
      const gør = { åben: besked && (() => scene.egen.lås()), låst: () => scene.egen.åbn(), åbnet: () => scene.egen.forfra() }[fase];
      return gør ? { tekst: KNAP[fase], gør } : null;
    }
    if (måde === 'gange') return scene.kører() || scene.ganget() ? null : { tekst: 'Gang dem', gør: () => scene.saml() };
    if (måde === 'rytme') return scene.tal() > RYTME.length ? null : { tekst: 'Næste tal', gør: () => scene.næste() };
    return fundet ? null : { tekst: 'Næste primtal', gør: () => drej(1) };
  }
  function tryk() {
    if (!aktiv || !scene.klar()) return;
    const h = handling();
    if (!h) return;
    lyd.klik();
    h.gør();
    nyKnap();
  }
  function nyKnap() {
    const h = aktiv && handling();
    const b = $('kvlGør');
    b.disabled = !h;
    if (h) b.textContent = h.tekst;
    else if (måde === 'egen' && scene.klar() && scene.egen.nu().fase === 'åben') b.textContent = KNAP.åben; // (ingen besked at låse)
    tegnEgen();
    if (turTrin) tegnForløb();
  }
  // Laboratoriets egen lås: de to primtal, beskeden og "Find rytmen". Mens låsen er lukket, er primtallene og beskeden gemt væk
  function tegnEgen() {
    if (måde !== 'egen') return;
    const e = scene.egen.nu();
    $('kvlP').textContent = e.vis ? e.p : '?';
    $('kvlQ').textContent = e.vis ? e.q : '?';
    const felt = $('kvlBesked');
    if (felt.value !== e.besked) felt.value = e.besked;
    felt.classList.toggle('gemt', e.fase !== 'åben' && e.fase !== 'åbnet'); // (til brikkerne er vendt tilbage)
    $('kvlFind').disabled = !scene.klar() || e.fase !== 'låst';
  }
  function nyEgen(ny) {
    if (!aktiv || måde !== 'egen') return;
    scene.egen.sæt(ny);
    visTal();
    nyKnap();
    panel();
  }
  for (const b of document.querySelectorAll('[data-kvl-skift]')) {
    b.addEventListener('click', () => {
      lyd.tik();
      const { p, q } = scene.egen.nu();
      const n = Number(b.dataset.kvlSkift);
      nyEgen(b.dataset.kvlTal === 'p' ? { p: skiftPrimtal(p, n, q) } : { q: skiftPrimtal(q, n, p) });
    });
  }
  $('kvlBesked').addEventListener('input', (h) => { if (!h.isComposing) nyEgen({ besked: rens(h.target.value) }); });
  $('kvlBesked').addEventListener('compositionend', (h) => nyEgen({ besked: rens(h.target.value) }));
  $('kvlBesked').addEventListener('keydown', (h) => { if (h.key === 'Enter') h.target.blur(); });
  $('kvlFind').addEventListener('click', () => { if (!aktiv || måde !== 'egen' || !scene.klar()) return; lyd.klik(); scene.egen.find(); nyKnap(); });
  $('kvlGør').addEventListener('click', tryk);
  $('kvlForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  for (const b of document.querySelectorAll('[data-kvl-maade]')) {
    b.addEventListener('click', () => { if (!aktiv || måde === b.dataset.kvlMaade) return; lyd.klik(); sætMåde(b.dataset.kvlMaade); kamera({ straks: true }); });
  }

  function start() {
    aktiv = true;
    panelTegnet = '';
    $('kvHvorfor').innerHTML = KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.7, lodret: 0.5 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.06; // ikke under bordet
    sætMåde('egen');
    scene.start();
    kamera({ straks: true });
  }
  function stop() {
    slip();
    aktiv = false;
    turTrin = null;
    selv = 0;
    scene.stop();
    for (const el of mærker.values()) el.hidden = true;
    øvelse('kvante', false);
  }

  // ---------- Hvert billede ----------
  let panelTid = 0;
  function opdater(dt) {
    if (!aktiv) return;
    const { hul } = verden;
    const før = scene.testAdgang().smal;
    const smal = hul.width < hul.height * 1.55;
    if (smal !== før) { scene.sætSmal(smal); if (måde === 'hjul' || ['rytme', 'skift', 'egen'].includes(måde)) kamera({ blødt: true }); }
    // Et langt billede deles, så ingen fase bliver sprunget over
    for (let rest = dt; rest > 1e-6; rest -= 0.05) scene.opdater(Math.min(0.05, rest));
    if (selv > 0 && scene.klar()) {
      selv -= dt;
      if (selv <= 0 && !scene.kører()) { const h = handling(); if (h) { h.gør(); nyKnap(); } selv = handling() || scene.kører() ? 0.45 : 0; } else if (selv <= 0) selv = 0.2;
    }
    if (måde === 'rytme' && scene.erÅben()) visTal(); // (skriver kun, når tallene er nye)
    if (måde === 'egen') { visTal(); if ($('kvlP').textContent === '?' ? scene.egen.nu().vis : !scene.egen.nu().vis) tegnEgen(); }
    øvelse('kvante', scene.kører());
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
    tegnSkilt();
    tegnMærker(); // (til sidst, så mærkerne står rigtigt, hvis teksterne har ændret scenens størrelse)
  }
  function tegnAlt() { nyKnap(); tegnSkilt(); tegnMærker(); panel(); }

  function tegnSkilt() {
    if (!aktiv) return;
    if (måde === 'kasse') return skilt.sæt({ titel: KASSEN[scene.fase()].skilt, stille: true });
    if (måde === 'skift') return skilt.sæt({ titel: SKIFTET[scene.fase()].skilt, stille: true });
    if (måde === 'egen') {
      const e = scene.egen.nu();
      const hvad = e.fase === 'åbnet' && e.måde === 'rytme' ? 'fundet' : e.fase;
      return skilt.sæt({ ...(FASE_SKILT[hvad] ? { titel: FASE_SKILT[hvad] } : egenSkilt(e.n, e.forsøg, e.næste, e.talt, hvad)), stille: true });
    }
    if (måde === 'gange') return skilt.sæt({ titel: scene.ganget() ? SKILT.ganget : SKILT.gange, stille: true });
    if (måde === 'rytme') return skilt.sæt({ ...rytmeSkilt(scene.tal(), scene.lukket(), scene.erÅben()), stille: true });
    skilt.sæt({ titel: SKILT.hjul(LÅS_3), ekstra: sidste ? forsøgTekst(LÅS_3, sidste) : '', tal: forsøgTal(antal), stille: true });
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18)
  const mærker = new Map();
  const tV = new THREE.Vector3();
  const tilPx = (v) => {
    const c = verden.renderer.domElement.getBoundingClientRect();
    v.project(verden.kamera);
    return { x: c.left + ((v.x + 1) / 2) * c.width, y: c.top + ((1 - v.y) / 2) * c.height };
  };
  function mærkerNu() {
    if (!scene.klar()) return [];
    if (måde === 'gange') return scene.kører() || scene.ganget() ? [] : [['træk', 'midt', 'under']];
    if (måde === 'rytme') return scene.erÅben() ? [['rekord', 'krans', 'under']] : [];
    if (måde === 'hjul') return antal < 2 ? [['hjul', 'hjul', 'over']] : [];
    const f = scene.fase();
    if (måde === 'egen') return f === 'nøgle' ? [['nøgle', 'nøgle', 'under']] : [];
    if (måde === 'skift') return f === 'gammel' ? [['gammel', 'gammel', 'under'], ['ny', 'ny', 'under']] : f === 'år' ? [['kopi', 'kopi', 'under']] : [];
    if (f === 'hent') return [['tegning', 'tegning', 'over'], ['lås', 'lås', 'under']];
    if (f === 'fast' || f === 'trækker') return [['fast', 'lås', 'under']];
    if (f === 'rejse') return [['vej', 'kasse', 'under']];
    if (f === 'nøgle') return [['nøgle', 'nøgle', 'under']];
    return [];
  }
  function tegnMærker() {
    if (!aktiv) return;
    const med = new Set();
    const r = vindue.getBoundingClientRect();
    for (const [navn, sted, hvor] of mærkerNu()) {
      let el = mærker.get(navn);
      if (!el) {
        el = document.createElement('p');
        el.className = `kvb-mærke kvl ${navn}`;
        el.dataset.mærke = navn;
        el.textContent = MÆRKER[navn];
        vindue.append(el);
        mærker.set(navn, el);
      }
      med.add(navn);
      el.hidden = false;
      if (sted === 'midt') { scene.sted('blokA', tV); tV.set(0, 0, tV.z); } else scene.sted(sted, tV);
      const p = tilPx(tV);
      const [b, h] = [el.offsetWidth, el.offsetHeight];
      el.style.left = `${Math.min(r.width - b - 6, Math.max(6, p.x - r.left - b / 2))}px`;
      el.style.top = `${Math.min(r.height - h - 6, Math.max(4, p.y - r.top + (hvor === 'over' ? -h - 4 : 6)))}px`;
    }
    for (const [navn, el] of mærker) if (!med.has(navn)) el.hidden = true;
  }

  // ---------- Kameraet: forfra og lidt oppefra ----------
  const VINKEL = THREE.MathUtils.degToRad(17);
  const ret = new THREE.Vector3(0, Math.sin(VINKEL), Math.cos(VINKEL));
  const op = new THREE.Vector3(0, Math.cos(VINKEL), -Math.sin(VINKEL));
  function udsnit() {
    const { mål, kasse: [b, h] } = scene.udsnit();
    const luft = måde === 'hjul' ? 0.32 : måde === 'rytme' ? 0.24 : måde === 'egen' ? 0.26 : måde === 'skift' ? 0.18 : 0.14; // plads øverst til skiltet
    return { mål: new THREE.Vector3(...mål).addScaledVector(op, h * luft), kasse: [b, h * (1 + luft)] };
  }
  function kamera({ straks = false, blødt = false } = {}) {
    if (!aktiv) return;
    centrerVindue(); // (linjen kan være vokset, siden hullet blev målt)
    const { kamera: k, styring } = verden;
    const { mål: m, kasse } = udsnit();
    if (blødt && !straks) return fokusPå({ mål: m, kasse });
    stopKamera();
    styring.target.copy(m);
    const afstand = straks ? 10 : Math.max(k.position.distanceTo(m), 6);
    k.position.copy(m).addScaledVector(ret, afstand);
    styring.update();
    passerTilBoks(...kasse);
    if (straks || ROLIG) {
      k.position.copy(m).addScaledVector(ret, verden.målAfstand ?? afstand);
      verden.målAfstand = null;
      styring.update();
    }
  }

  // ---------- Træk i blokkene og hjulet (fanges med capture, så kameraet ikke drejer imens, tjekliste D) ----------
  const stråle = new THREE.Raycaster();
  const plan = new THREE.Plane(new THREE.Vector3(0, 0, 1));
  const lærred = verden.renderer.domElement;
  let markør = false;
  // Afstanden i px fra et punkt i scenen, og hvor mange px én enhed fylder dér
  function nær(h, navn, halv) {
    scene.sted(navn, tV);
    if (navn === 'hjul') tV.y -= 0.7;
    const kant = tV.clone().add(new THREE.Vector3(halv, 0, 0));
    const [p, q] = [tilPx(tV), tilPx(kant)];
    return Math.max(Math.abs(h.clientX - p.x), Math.abs(h.clientY - p.y)) <= Math.max(24, Math.abs(q.x - p.x));
  }
  function ved(h) {
    if (!aktiv || !scene.klar() || scene.kører()) return null;
    if (måde === 'gange' && !scene.ganget()) return nær(h, 'blokA', 0.55) ? 0 : nær(h, 'blokB', 0.55) ? 1 : null;
    return måde === 'hjul' && nær(h, 'hjul', 0.75) ? 'hjul' : null;
  }
  function påPlan(h) {
    scene.sted('blokA', tV);
    plan.constant = -tV.z;
    const c = lærred.getBoundingClientRect();
    stråle.setFromCamera({ x: ((h.clientX - c.left) / c.width) * 2 - 1, y: 1 - ((h.clientY - c.top) / c.height) * 2 }, verden.kamera);
    return stråle.ray.intersectPlane(plan, tV)?.x ?? 0;
  }
  lærred.addEventListener('pointerdown', (h) => {
    if (træk || h.button > 0) return;
    const hvad = ved(h);
    if (hvad == null) return;
    træk = { id: h.pointerId, hvad, y: h.clientY, dx: hvad === 'hjul' ? 0 : scene.blokke()[hvad] - påPlan(h) };
    verden.styring.enabled = false;
    lærred.setPointerCapture?.(h.pointerId);
    h.stopImmediatePropagation();
    h.preventDefault();
    if (turTrin && forløbVenter()) forløbRørt();
  }, { capture: true });
  lærred.addEventListener('pointermove', (h) => {
    if (træk && h.pointerId === træk.id) {
      if (træk.hvad !== 'hjul') {
        scene.blok(træk.hvad, påPlan(h) + træk.dx);
        if (scene.kører()) { slip(); nyKnap(); }
        return;
      }
      // Ned: det næste primtal kommer frem oppefra
      const n = Math.trunc((h.clientY - træk.y) / TRÆK_PX);
      if (n) { træk.y += n * TRÆK_PX; for (let i = 0; i < Math.abs(n); i++) drej(Math.sign(n)); }
      return;
    }
    if (!aktiv || træk || h.pointerType !== 'mouse') return;
    const over = ved(h) != null;
    if (over || markør) lærred.style.cursor = over ? 'grab' : '';
    markør = over;
  });
  for (const navn of ['pointerup', 'pointercancel']) lærred.addEventListener(navn, (h) => { if (træk && h.pointerId === træk.id) slip(); });
  function slip() {
    if (!træk) return;
    træk = null;
    verden.styring.enabled = true;
    if (markør) { lærred.style.cursor = ''; markør = false; }
  }

  // ---------- Turen (Forløb-klodsen, teksterne i js/data/forloeb/kvante-laasen.js) ----------
  const trin = (id, færdig, mærke) => ({
    start: () => { turTrin = id; sætMåde(TRIN_MÅDE[id]); },
    get knapper() { const h = handling(); return h ? [{ id: 'goer', tekst: h.tekst, gør: tryk }] : []; },
    færdig: () => scene.klar() && færdig(),
    mærke,
    visMig: () => { selv = 0.05; },
  });
  const DEL = {
    trin: {
      smaek: trin('smaek', () => scene.fase() === 'åbnet'),
      gange: trin('gange', () => scene.ganget(), '143'),
      tilbage: trin('tilbage', () => fundet && scene.erÅben(), '17 og 23'),
      rytme: trin('rytme', () => scene.erÅben(), 'Rytmen er 6'),
      skift: trin('skift', () => scene.fase() === 'åbne', 'Låsen er skiftet'),
    },
    fokus: () => udsnit(), // (så stiller klodsen kameraet igen, når Så gør linjen højere)
    layout: () => kamera({ blødt: true }),
    veje: [
      { tekst: 'Byg din egen lås', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) },
      { tur: 'kuglen', tekst: 'Pilen på kuglen', gør: startKuglen },
      { tur: 'striber', gør: startStriber },
    ],
    slut: () => {
      turTrin = null;
      selv = 0;
      if (aktiv) sætMåde('egen');
      efterTur();
    },
  };

  // ---------- Højre panel ----------
  function panel() {
    if (!aktiv) return;
    const e = måde === 'egen' ? scene.egen.nu() : null;
    const { titel, tekst } = e ? PANEL_EGEN[e.fase === 'åbnet' ? e.måde : e.fase === 'åben' || e.fase === 'låser' ? 'åben' : 'låst'] : PANEL[måde === 'gange' && scene.ganget() ? 'ganget' : måde === 'hjul' && fundet ? 'åbnet' : måde === 'rytme' && scene.erÅben() ? 'rytmeÅben' : måde === 'skift' && scene.fase() === 'åbne' ? 'skiftÅben' : måde];
    // Låsens tal og rytmens længde (først, når den er talt)
    const tal = e ? [['Tallet på låsen', String(e.n)], ['Rytmens længde', e.måde === 'rytme' ? String(e.forsøg.rytme) : '?']] : [];
    const tegn = JSON.stringify([titel, tekst, tal]);
    if (panelTegnet === tegn) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = titel;
    $('kvTekst').textContent = tekst;
    const dl = $('kvTal');
    dl.hidden = !tal.length;
    dl.innerHTML = tal.map(() => '<div><dt></dt><dd></dd></div>').join('');
    dl.querySelectorAll('dt').forEach((dt, i) => { dt.textContent = tal[i][0]; });
    dl.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = tal[i][1]; });
  }

  return {
    start,
    stop,
    opdater,
    kamera,
    aktiv: () => aktiv,
    startTur: () => { if (aktiv) startForløb(LÅSEN, DEL); },
    turKører: () => kørerForløb() === LÅSEN.id,
    // Til tests (?test): atomlabTest.kvante.laas
    testAdgang: () => ({
      scene: () => scene.testAdgang(),
      tal: () => ({ måde, antal, sidste, fundet, knap: handling()?.tekst ?? null, trin: turTrin, styring: verden.styring.enabled }),
      sted: (navn) => { scene.sted(navn, tV); if (navn === 'hjul') tV.y -= 0.7; return tilPx(tV); },
      tryk,
      startTur: () => { if (aktiv) startForløb(LÅSEN, DEL); },
      vælg: (m) => { if (MÅDER.includes(m)) { sætMåde(m); kamera({ straks: true }); } },
      // Hvor meget af scenen (px) delene fylder lodret: øverst på låsen og nederst på blokkene
      rammer: () => { scene.sted('låsTop', tV); const top = tilPx(tV).y; scene.sted('blokB', tV); tV.y = 0; return { top, bund: tilPx(tV).y, afstand: verden.kamera.position.distanceTo(verden.styring.target) }; },
      mærkeKasser: () => [...mærker.values()].filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      spol(sek) { for (let t = 0; t < sek; t += 0.05) opdater(0.05); },
    }),
  };
}
