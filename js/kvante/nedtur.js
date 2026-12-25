// Turen ned gennem kvantecomputeren (Kvantefysik, turen "Pilen på kuglen", trin 1): Man trækker en ring ned langs en gul pil (eller trækker nedad
// i scenen), og kameraet kører ned gennem de gyldne plader, mens skiltet viser kulden. Nederst går kameraet ind i den midterste qubit, et skær
// vokser frem, og kuglen med pilen kommer ud af det. Tallene og kameraets vej er js/data/kvantemaskine.js, maskinen js/kvante/maskine.js.
import * as THREE from 'three';
import { verden, begrænsDrejning, stopKamera, ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { lavRytme } from '../data/levende-tal.js';
import { STEDER, VED, KULDE, kuldeVed, kameraVed, stedVed } from '../data/kvantemaskine.js';
import { lavHentModel } from '../blender/hent.js';

const SELV_TID = 6.5; // s, når "Næste ›" viser turen ned
const FART = 0.6; // så hurtigt kan kameraet højst køre (hele vejen er 1), så et hurtigt træk stadig er en tur
const IND = ROLIG ? 0.01 : 1.9; // s: fra chippen ind i den midterste qubit
const UD = ROLIG ? 0.3 : 1.3; // s: kuglen kommer ud af skæret
const blød = (x) => x * x * (3 - 2 * x);
const TOMT = { gammel: new URLSearchParams(location.search).has('simpel') }; // ?simpel: nødløsningen (til at se den)

// Nødløsningen, hvis filen fra Blender ikke kan hentes: plader, stænger, ledninger og chip som simple former
function lavSimpel(SKALA) {
  const gruppe = new THREE.Group();
  gruppe.scale.setScalar(SKALA);
  const mat = (color, ekstra) => new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.4, ...ekstra });
  const guld = mat(0xd9a441);
  const stål = mat(0xb8bcc6);
  const kobber = mat(0xb8683a);
  const sæt = (form, m, x, y, z) => { const n = new THREE.Mesh(form, m); n.position.set(x, y, z); gruppe.add(n); return n; };
  const plader = STEDER.slice(0, 6);
  plader.forEach((p, i) => {
    sæt(new THREE.CylinderGeometry(p.r, p.r, 0.13, 64), i ? guld : stål, 0, p.y - 0.065, 0);
    const næste = plader[i + 1];
    if (!næste) return;
    const h = p.y - næste.y - 0.13;
    const stang = new THREE.CylinderGeometry(0.05, 0.05, h, 12);
    const tråd = new THREE.CylinderGeometry(0.03, 0.03, h, 8);
    for (let k = 0; k < 6; k++) sæt(stang, stål, Math.cos((k * Math.PI) / 3) * (næste.r - 0.2), næste.y + h / 2, Math.sin((k * Math.PI) / 3) * (næste.r - 0.2));
    for (const z of [0.98, -0.98]) for (let k = 0; k < 8; k++) sæt(tråd, k % 2 ? kobber : stål, (k - 3.5) * 0.18, næste.y + h / 2, z);
  });
  const y = STEDER[6].y;
  sæt(new THREE.BoxGeometry(1.1, 1.9, 0.12), kobber, 0, y + 0.3, -0.08);
  sæt(new THREE.BoxGeometry(0.84, 0.84, 0.1), guld, 0, y, 0);
  sæt(new THREE.BoxGeometry(0.5, 0.5, 0.03), mat(0x123a66, { metalness: 0.1 }), 0, y, 0.06);
  const lys = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.MeshBasicMaterial({ color: 0x9fd0ff });
    sæt(new THREE.PlaneGeometry(0.06, 0.06), m, ((i % 3) - 1) * 0.15, y + (Math.floor(i / 3) - 1) * 0.15, 0.08);
    lys.push(m);
  }
  return { gruppe, sætQubits: (x) => lys[4].color.setRGB(0.42 + 0.9 * x, 0.68 + 0.9 * x, 0.92 + 0.9 * x) };
}
const SKALA = 3; // som i maskine.js

// vindue: #kvanteVindue. skilt: skiltet øverst i midten. visKugle(x): kuglen kommer ud af skæret (0-1), og første gang stilles kameraet på den
// rørt(): man har taget fat (til turens klods)
// fremme(): turen er slut, og kuglen står der
export function lavNedtur({ vindue, skilt, visKugle, rørt = () => {}, fremme = () => {} }) {
  let aktiv = false;
  let fase = 'venter'; // venter (på filen), ned, ind, ud, færdig
  let mål = 0; // hvor ringen er (0-1)
  let nu = 0; // hvor kameraet er
  let ur = 0;
  let selv = false; // "Næste ›": turen kører selv
  let træk = null; // { id, fra, y, px }
  let maskine = null; // den, der er fremme (fra Blender eller den simple)
  let blender = null;
  const holder = new THREE.Group();
  holder.visible = false;
  verden.scene.add(holder);
  const rytme = lavRytme();

  // ---------- Den gule pil ----------
  const pil = document.createElement('div');
  pil.className = 'kvm-pil';
  pil.hidden = true;
  pil.innerHTML = `<div class="kvm-bane">${STEDER.map((s) => `<i style="top:${s.u * 100}%"></i>`).join('')}<svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M2 2h20L12 15z" fill="currentColor"/></svg>`
    + '<div class="kvm-ring" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Turen ned gennem kvantecomputeren" aria-valuemin="0" aria-valuemax="100"></div></div><p class="kvm-tip">Træk ned</p>';
  const skær = document.createElement('div');
  skær.className = 'kvm-skaer';
  skær.hidden = true;
  const top = document.createElement('div'); // mørkt bag stien, så den kan læses over guldet
  top.className = 'kvm-top';
  top.hidden = true;
  vindue.append(pil);
  document.getElementById('kvante').prepend(top, skær); // (under turens linje og mærkerne)
  const bane = pil.querySelector('.kvm-bane');
  const ring = pil.querySelector('.kvm-ring');

  function sæt(u) {
    mål = Math.min(1, Math.max(0, u));
    ring.style.top = `${mål * 100}%`;
    const k = kuldeVed(mål);
    ring.setAttribute('aria-valuenow', Math.round(mål * 100));
    ring.setAttribute('aria-valuetext', `${k.tal} ${KULDE.enhed}. ${k.som}`);
  }
  const kanTrækkes = () => aktiv && fase === 'ned';
  function tagFat(h, el, px) {
    if (!kanTrækkes() || træk || h.button > 0) return;
    træk = { id: h.pointerId, el, fra: mål, y: h.clientY, px };
    selv = false;
    pil.classList.add('rørt');
    verden.styring.enabled = false;
    el.setPointerCapture?.(h.pointerId);
    h.stopImmediatePropagation();
    h.preventDefault();
    rørt();
  }
  function flyt(h) {
    if (træk && h.pointerId === træk.id) sæt(træk.fra + (h.clientY - træk.y) / træk.px);
  }
  // Fingeren slipper: Tæt på et sted falder ringen på plads (stilguiden B5), og næsten nede er nede
  function slip(h) {
    if (!træk || (h && h.pointerId !== træk.id)) return;
    træk = null;
    if (!h || fase !== 'ned') return;
    const s = mål > 0.93 ? STEDER.at(-1) : STEDER.find((q) => Math.abs(q.u - mål) <= VED);
    if (s && s.u !== mål) { sæt(s.u); lyd.klik(); }
  }
  // Ringen følger fingeren præcis. Et tryk et andet sted på pilen flytter den derhen.
  pil.addEventListener('pointerdown', (h) => {
    if (!kanTrækkes() || træk) return;
    const r = bane.getBoundingClientRect();
    const v = ring.getBoundingClientRect();
    if (h.clientY < v.top || h.clientY > v.bottom) sæt((h.clientY - r.top) / r.height);
    tagFat(h, pil, r.height);
  });
  // Et lodret træk i scenen gør det samme: Godt halvdelen af scenens højde er hele vejen ned
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => tagFat(h, lærred, verden.hul.height * 0.55), { capture: true });
  for (const el of [pil, lærred]) {
    el.addEventListener('pointermove', flyt);
    el.addEventListener('pointerup', slip);
    el.addEventListener('pointercancel', slip);
  }
  lærred.addEventListener('wheel', (h) => {
    if (!kanTrækkes()) return;
    h.preventDefault();
    h.stopImmediatePropagation();
    selv = false;
    pil.classList.add('rørt');
    rørt();
    sæt(mål + Math.max(-60, Math.min(60, h.deltaY)) * 0.0008);
  }, { capture: true, passive: false });
  ring.addEventListener('keydown', (h) => {
    if (!kanTrækkes()) return;
    const næste = STEDER.find((s) => s.u > mål + 0.001)?.u ?? 1;
    const forrige = [...STEDER].reverse().find((s) => s.u < mål - 0.001)?.u ?? 0;
    const til = { ArrowDown: mål + 0.03, ArrowRight: mål + 0.03, ArrowUp: mål - 0.03, ArrowLeft: mål - 0.03, PageDown: næste, PageUp: forrige, End: 1, Home: 0 }[h.key];
    if (til == null) return;
    h.preventDefault();
    h.stopPropagation();
    selv = false;
    pil.classList.add('rørt');
    rørt();
    sæt(til);
  });

  // ---------- Maskinen hentes, når trinet starter første gang ----------
  function vis(m) {
    if (maskine !== m) {
      if (maskine) holder.remove(maskine.gruppe);
      maskine = m;
      holder.add(m.gruppe);
    }
  }
  let hentning = null;
  const lavHentning = () => lavHentModel({
    hent: () => import('./maskine.js').then((m) => m.hentMaskine()),
    klæd: (m) => { blender = m; vis(m); },
    vis: () => {
      if (!blender) vis(lavSimpel(SKALA));
      frem();
    },
    gruppe: holder,
    aktiv: () => aktiv && fase === 'venter',
    tekst: 'Henter kvantecomputeren …',
    navn: 'Kvantecomputeren',
    gammel: TOMT.gammel,
  });
  function frem() {
    fase = 'ned';
    holder.visible = true;
    pil.hidden = top.hidden = false;
    maskine.sætQubits(0);
    blender?.sætSpejling(true);
    // Måleren (?maal): slå spejlingen fra og til, og se, hvad den koster på tabletten
    globalThis.atomlabMålerKontakter?.('Kvantecomputeren', [{ navn: 'Spejlingen', til: true, skift: (til) => blender?.sætSpejling(til) }]);
    rytme.nulstil();
    tegnSkilt(1);
    målSkilt();
    stil();
  }

  function start() {
    aktiv = true;
    fase = 'venter';
    ur = 0;
    selv = false;
    nu = 0;
    slip();
    sæt(0);
    pil.classList.remove('rørt');
    pil.hidden = true;
    skær.hidden = true;
    stopKamera();
    fri();
    skilt.el.hidden = true;
    hentning ??= lavHentning();
    if (hentning.åbn()) {
      if (!maskine) vis(blender ?? lavSimpel(SKALA));
      frem();
    }
  }
  // Kameraet styres helt af pilen: ingen drejning, og grænserne for zoom må ikke holde det væk fra chippen
  function fri() {
    const s = verden.styring;
    begrænsDrejning(null);
    s.enabled = false;
    s.autoRotate = false;
    s.minDistance = 0.1;
  }
  function stop() {
    if (!aktiv) return;
    aktiv = false;
    globalThis.atomlabMålerKontakter?.('', null);
    slip();
    selv = false;
    hentning?.luk();
    holder.visible = false;
    pil.hidden = top.hidden = true;
    skær.hidden = true;
    skilt.el.classList.remove('kulde');
    verden.styring.enabled = true;
    verden.styring.minDistance = 4;
  }

  // ---------- Kameraet ----------
  // Så stor en del af scenens højde fylder skiltet øverst. På en bred skærm står det til venstre (style.css) og fylder ingenting.
  let optaget = 0;
  function målSkilt() {
    const { hul } = verden;
    const r = skilt.el.getBoundingClientRect();
    const iMidten = r.left < hul.left + hul.width * 0.45 && r.right > hul.left + hul.width * 0.55;
    optaget = iMidten ? Math.min(0.45, Math.max(0, (r.bottom - hul.top) / hul.height)) : 0;
  }
  const til = new THREE.Vector3();
  const fra = new THREE.Vector3();
  function stil() {
    const { kamera, styring, hul } = verden;
    const v = kameraVed(nu);
    const ind = fase === 'ind' ? blød(Math.min(1, ur / IND)) : 0;
    // Hele maskinen står under skiltet. Længere nede må pladerne gerne gå om bag det.
    const plads = 1 - (0.05 + (optaget - 0.05 * (optaget > 0)) * Math.max(0, 1 - nu / 0.25)) * (1 - ind);
    const midt = v.y + (v.halv[1] * (1 - plads)) / plads;
    const y = midt + (STEDER.at(-1).y - midt) * ind;
    const krymp = (1 - ind) ** 2 + 0.09 * ind;
    const op = THREE.MathUtils.degToRad(v.op * (1 - ind));
    const rundt = THREE.MathUtils.degToRad(v.rundt * (1 - ind));
    const pr = Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) / (kamera.view?.fullHeight ?? innerHeight) * 2;
    const d = Math.max((v.halv[0] * krymp) / ((pr * hul.width) / 2), (v.halv[1] * krymp) / plads / ((pr * hul.height) / 2));
    til.set(0, y, 0.06 * ind);
    fra.set(Math.sin(rundt) * Math.cos(op), Math.sin(op), Math.cos(rundt) * Math.cos(op)).multiplyScalar(d).add(til);
    verden.målAfstand = null;
    styring.target.copy(til).multiplyScalar(SKALA);
    kamera.position.copy(fra).multiplyScalar(SKALA);
    kamera.lookAt(styring.target);
  }

  // ---------- Skiltet: kulden og ét sammenligningspunkt ad gangen (levende tal, stilguiden A10) ----------
  function tegnSkilt(dt) {
    if (!rytme(dt)) return;
    const k = kuldeVed(nu);
    skilt.el.classList.add('kulde');
    skilt.sæt({ titel: KULDE.titel, ekstra: k.som || '\u00a0', tal: { tal: k.tal, enhed: KULDE.enhed }, stille: true });
  }

  let sidsteSted = null;
  function opdater(dt) {
    if (!aktiv || fase === 'venter' || fase === 'færdig') return;
    if (fase === 'ned') {
      if (selv) sæt(mål + dt / SELV_TID);
      const mere = ROLIG && !selv ? mål - nu : (mål - nu) * (1 - Math.exp(-dt * 9));
      nu += ROLIG ? mere : Math.max(-FART * dt, Math.min(FART * dt, mere));
      if (Math.abs(mål - nu) < 0.0015) nu = mål;
      const her = stedVed(nu)?.id ?? null;
      if (her && her !== sidsteSted) { rytme.nulstil(); if (sidsteSted !== null || nu > 0.2) lyd.klik(); }
      if (her) sidsteSted = her;
      if (nu >= 1) {
        fase = 'ind';
        ur = 0;
        slip();
        pil.hidden = true;
        lyd.spring(true);
      }
      tegnSkilt(dt);
      stil();
      return;
    }
    ur += dt;
    if (fase === 'ind') {
      const x = Math.min(1, ur / IND);
      maskine.sætQubits(x);
      if (skær.hidden) {
        const { hul } = verden;
        skær.style.setProperty('--x', `${hul.left + hul.width / 2}px`);
        skær.style.setProperty('--y', `${hul.top + hul.height / 2}px`);
        skær.hidden = false;
      }
      skær.style.opacity = blød(Math.max(0, (x - 0.35) / 0.65));
      stil();
      if (x < 1) return;
      fase = 'ud';
      ur = 0;
      holder.visible = false;
      top.hidden = true;
      skilt.el.classList.remove('kulde');
      verden.styring.enabled = true;
      verden.styring.minDistance = 4;
      visKugle(0);
      return;
    }
    const x = Math.min(1, ur / UD);
    visKugle(x);
    skær.style.opacity = 1 - blød(x);
    if (x < 1) return;
    skær.hidden = true;
    fase = 'færdig';
    fremme();
  }

  return {
    start,
    stop,
    opdater,
    stil: () => { if (aktiv && (fase === 'ned' || fase === 'ind')) { målSkilt(); stil(); } },
    fremme: () => aktiv && fase !== 'ud' && fase !== 'færdig', // maskinen (og ikke kuglen) er scenen nu
    færdig: () => fase === 'færdig',
    selv: () => { selv = true; pil.classList.add('rørt'); },
    testAdgang: () => ({
      fase: () => fase,
      klædt: () => Boolean(blender) && maskine === blender,
      sted: () => ({ mål, nu, sted: stedVed(nu)?.id ?? null, tal: kuldeVed(nu).tal }),
      sæt,
      ring: () => { const r = ring.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, hidden: pil.hidden }; },
      bane: () => { const r = bane.getBoundingClientRect(); return { top: r.top, height: r.height }; },
      lag: () => ({ skær: skær.offsetWidth > 0 ? Number(skær.style.opacity || 0) : 0, top: top.offsetWidth > 0 }), // (det, der ses)
      teksturer: () => blender?.teksturer() ?? [],
    }),
  };
}
