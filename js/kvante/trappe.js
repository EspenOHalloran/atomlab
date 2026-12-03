// Trappen: hydrogenatomet som en sky af prikker og ved siden af en trappe med elektronens energitrin i de rigtige forhold
// (−13,6 eV/n², så trinene ligger tættere og tættere foroven). Bygget af Kvantefysik forløb 2 (PR T1) og selvstændig, så
// Lys og farvers "Hvorfor?"-kort kan genbruge den (drejebog-lys.md afsnit 6): Modulet ved intet om Kvantefysiks tilstand.
// Den, der bruger trappen, bestemmer, hvornår elektronen løftes og falder (løft og fald), og trappen tegner det:
// Elektronen hopper ikke som en kugle. Skyen skifter form og størrelse (1s, 2s, 3s … fra js/data/orbitaler.js), en
// lysende markør viser trinet, en lodret streg i lysets farve viser springet, og et fald sender en ring af lys ud fra
// atomet i springets farve (lysFarve fra js/data/lysfarve.js, ultraviolet tegnet lilla).
// Gruppens egne enheder: bordet er y = 0, atomets midte står i (0, ATOM_Y, 0), og trappen står fra x = TRAPPE.x0 til
// TRAPPE.x1 (trin 1 i højden TRAPPE.bund, "fri" i TRAPPE.bund + TRAPPE.højde).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { blødTekstur, prikTekstur } from '../kosmos/faelles.js';
import { kvantilRadius } from '../data/orbitaler.js';
import { lysFarve } from '../data/lysfarve.js';

export const ATOM_Y = 1.2;
export const TRAPPE = { x0: 2.45, x1: 4.05, bund: 0.3, højde: 2.4, dybde: 0.34, indryk: 0.24 };
export const TRIN_HØJST = 6;
const PRIKKER = LAV_KVALITET ? 1800 : 3600;
const SKY = 0.23; // skyens radius i scenen = SKY · ∛(r i Bohr-radier), så de store skyer kan være her (Ærligt talt)
const HALE = 0.95; // de 5 % længst ude kommer ikke med
const SKIFT = 0.75; // s, skyen skifter form
const STREG_TID = 1.4; // s, springets streg på trappen toner ud
const RING_TID = 1.1; // s, ringen af lys fra et fald
const MARKØR_X = 0.13; // markøren står så langt inde på trinet

// Trinets højde på trappen: 1 − 1/n² (0 ved trin 1, 1 ved "fri")
export const trinY = (n) => TRAPPE.bund + TRAPPE.højde * (n >= 99 ? 1 : 1 - 1 / (n * n));
const trinX = (n) => TRAPPE.x0 + TRAPPE.indryk * (n - 1); // trinets venstre kant

export function lavTrappe({ prikker = PRIKKER } = {}) {
  const gruppe = new THREE.Group();
  let n = 1; // trinet
  let fra = 1; // trinet, skyen kommer fra
  let skift = 1; // 0-1 under skiftet
  let skala = 1; // skyens størrelse ganges med skala (dalen i Kvantefysik: skyen klemmes eller bredes ud udefra)
  const varig = []; // ting, der toner ud: { obj, tid, længde, slags }

  // ---------- Skyen: de samme retninger og andele for alle trin, så den vokser og får sine ringe, når trinet skifter ----------
  const retning = new Float32Array(prikker * 3);
  const andel = new Float32Array(prikker);
  let frø = 7;
  const rnd = () => { frø = (frø * 16807) % 2147483647; return (frø - 1) / 2147483646; };
  for (let i = 0; i < prikker; i++) {
    const z = 2 * rnd() - 1;
    const φ = 2 * Math.PI * rnd();
    const s = Math.sqrt(1 - z * z);
    retning.set([s * Math.cos(φ), z, s * Math.sin(φ)], i * 3);
    andel[i] = rnd() * HALE;
  }
  const radier = new Map(); // trin → radius for hver prik (regnes første gang, trinet bruges)
  function radius(trin) {
    if (!radier.has(trin)) {
      const r = new Float32Array(prikker);
      for (let i = 0; i < prikker; i++) r[i] = SKY * Math.cbrt(kvantilRadius(trin, 0, andel[i]));
      radier.set(trin, r);
    }
    return radier.get(trin);
  }
  const skyPos = new Float32Array(prikker * 3);
  const skyGeo = new THREE.BufferGeometry();
  skyGeo.setAttribute('position', new THREE.BufferAttribute(skyPos, 3));
  const skyMat = new THREE.PointsMaterial({ size: 0.034, map: prikTekstur(), color: new THREE.Color(0.5, 0.78, 1.3), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending });
  const sky = new THREE.Points(skyGeo, skyMat);
  sky.position.set(0, ATOM_Y, 0);
  sky.frustumCulled = false;
  const kerne = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xff7a5c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  kerne.scale.setScalar(0.16);
  kerne.position.copy(sky.position);
  // Skæret i atomet, når det tager imod lys (absorber)
  const skær = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  skær.position.copy(sky.position);
  skær.scale.setScalar(1.4);
  gruppe.add(sky, kerne, skær);
  function tegnSky() {
    const a = radius(fra);
    const b = radius(n);
    const e = skift * skift * (3 - 2 * skift);
    for (let i = 0; i < prikker; i++) {
      const r = a[i] + (b[i] - a[i]) * e;
      skyPos[i * 3] = retning[i * 3] * r;
      skyPos[i * 3 + 1] = retning[i * 3 + 1] * r;
      skyPos[i * 3 + 2] = retning[i * 3 + 2] * r;
    }
    skyGeo.attributes.position.needsUpdate = true;
    tegnStyrke();
  }
  // En lille sky har prikkerne tæt: Den gøres svagere, så den ikke bliver en hvid klat
  function tegnStyrke() {
    const e = skift * skift * (3 - 2 * skift);
    skyMat.opacity = 0.6 * Math.min(1, Math.max(0.22, (skala * (gennemsnit(fra) + (gennemsnit(n) - gennemsnit(fra)) * e)) / 0.5));
  }
  const snit = new Map();
  function gennemsnit(trin) {
    if (!snit.has(trin)) snit.set(trin, radius(trin).reduce((a, x) => a + x, 0) / prikker);
    return snit.get(trin);
  }

  // ---------- Trappen: trin af glas fra bordet, en lysende kant på hvert trin og en stiplet linje for "fri" ----------
  const form = new THREE.Shape();
  form.moveTo(TRAPPE.x1, 0);
  form.lineTo(TRAPPE.x0, 0);
  for (let m = 1; m <= TRIN_HØJST; m++) {
    form.lineTo(trinX(m), trinY(m));
    form.lineTo(m < TRIN_HØJST ? trinX(m + 1) : TRAPPE.x1, trinY(m));
  }
  form.lineTo(TRAPPE.x1, 0);
  const glasGeo = new THREE.ExtrudeGeometry(form, { depth: TRAPPE.dybde, bevelEnabled: false });
  glasGeo.translate(0, 0, -TRAPPE.dybde / 2);
  const glas = new THREE.Mesh(glasGeo, new THREE.MeshStandardMaterial({ color: 0x86a2e6, emissive: 0x0e1834, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }));
  glas.renderOrder = 1;
  gruppe.add(glas);
  const kantMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.88, 1.25) });
  for (let m = 1; m <= TRIN_HØJST; m++) {
    const b = TRAPPE.x1 - trinX(m);
    const kant = new THREE.Mesh(new THREE.BoxGeometry(b, 0.022, TRAPPE.dybde + 0.02), kantMat);
    kant.position.set(trinX(m) + b / 2, trinY(m) + 0.011, 0);
    gruppe.add(kant);
  }
  // "Fri": så højt skal elektronen for at slippe helt væk fra atomet (stiplet, over det øverste trin)
  const fri = new THREE.Group();
  const friMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.9, 1.1), transparent: true, opacity: 0.75 });
  for (let x = trinX(TRIN_HØJST) - 0.1; x < TRAPPE.x1 + 0.05; x += 0.14) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.016), friMat);
    s.position.set(x + 0.04, trinY(99), TRAPPE.dybde / 2);
    fri.add(s);
  }
  gruppe.add(fri);

  // Markøren: elektronens trin (en lysende kugle på trinets forkant)
  const markør = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.1, 1.5) }));
  const markørGlød = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0x7cc7ff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  markørGlød.scale.setScalar(0.42);
  markør.add(markørGlød);
  markør.renderOrder = 3;
  gruppe.add(markør);
  function tegnMarkør() {
    const e = skift * skift * (3 - 2 * skift);
    markør.position.set(trinX(fra) + MARKØR_X + (trinX(n) - trinX(fra)) * e, trinY(fra) + (trinY(n) - trinY(fra)) * e + 0.07, TRAPPE.dybde / 2 + 0.02);
  }

  // ---------- Springene: en lodret streg på trappen og (ved et fald) en ring af lys fra atomet ----------
  const stregGeo = new THREE.BoxGeometry(0.035, 1, 0.035);
  function streg(a, b, farve) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...farve).multiplyScalar(1.4), transparent: true, opacity: 1, depthWrite: false });
    const m = new THREE.Mesh(stregGeo, mat);
    const x = Math.max(trinX(a), trinX(b)) - 0.08;
    m.scale.y = Math.abs(trinY(b) - trinY(a));
    m.position.set(x, (trinY(a) + trinY(b)) / 2 + 0.07, TRAPPE.dybde / 2 + 0.03);
    m.renderOrder = 3;
    gruppe.add(m);
    varig.push({ obj: m, tid: 0, længde: STREG_TID, slags: 'streg' });
  }
  const ringTekstur = lavRingTekstur();
  function ring(farve) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTekstur, color: new THREE.Color(...farve).multiplyScalar(1.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.copy(sky.position);
    gruppe.add(s);
    varig.push({ obj: s, tid: 0, længde: RING_TID, slags: 'ring' });
  }

  function skiftTil(m) {
    fra = n;
    n = m;
    skift = ROLIG ? 1 : 0;
    tegnSky();
    tegnMarkør();
  }

  function opdater(dt) {
    if (skift < 1) {
      skift = Math.min(1, skift + dt / SKIFT);
      tegnSky();
      tegnMarkør();
    }
    for (let i = varig.length - 1; i >= 0; i--) {
      const v = varig[i];
      v.tid += dt;
      const t = Math.min(1, v.tid / v.længde);
      if (v.slags === 'ring') {
        v.obj.scale.setScalar(ROLIG ? 1.6 : 0.4 + 2.6 * t); // (med "reducer bevægelse" toner ringen bare ud)
        v.obj.material.opacity = (1 - t) ** 1.5;
      } else v.obj.material.opacity = 1 - t * t;
      if (t >= 1) fjern(i);
    }
    if (skær.material.opacity > 0) skær.material.opacity = Math.max(0, skær.material.opacity - dt * 1.6);
  }
  function fjern(i) {
    const v = varig[i];
    gruppe.remove(v.obj);
    v.obj.material.dispose();
    varig.splice(i, 1);
  }

  tegnSky();
  tegnMarkør();
  return {
    gruppe,
    trin: () => n,
    springer: () => skift < 1,
    // Løft elektronen til trin m. nm: lyset, der løftede den (stregen får dens farve), eller null (et stød uden lys)
    løft(m, nm = null) {
      if (m <= n || m > TRIN_HØJST) return false;
      streg(n, m, nm == null ? [0.85, 0.92, 1.1] : lysFarve(nm));
      skiftTil(m);
      return true;
    },
    // Elektronen falder til trin m og sender lys ud (nm: springets bølgelængde, som den, der bruger trappen, kender)
    fald(m, nm) {
      if (m >= n || m < 1) return false;
      const farve = lysFarve(nm);
      streg(m, n, farve);
      ring(farve);
      skiftTil(m);
      return true;
    },
    // Atomet tager imod lys: et kort skær i lysets farve
    absorber(nm) {
      skær.material.color.setRGB(...lysFarve(nm));
      skær.material.opacity = 0.9;
    },
    // Tilbage til trin 1 uden spring (fx "Forfra")
    nulstil() {
      for (let i = varig.length - 1; i >= 0; i--) fjern(i);
      fra = n = 1;
      skift = 1;
      skær.material.opacity = 0;
      tegnSky();
      tegnMarkør();
    },
    opdater,
    // Skyens størrelse udefra: ganges med k (1 er skyen, som den er på trinet). Den, der bruger trappen, gør det blødt.
    sætSkala(k) {
      if (k === skala) return;
      skala = k;
      sky.scale.setScalar(k);
      tegnStyrke();
    },
    skala: () => skala,
    // Skyens radius lige nu (gennemsnittet af prikkernes afstand, med skalaen) og antal ringe af lys på vej (til testen)
    skyRadius() {
      const a = radius(fra);
      const b = radius(n);
      const e = skift * skift * (3 - 2 * skift);
      let s = 0;
      for (let i = 0; i < prikker; i++) s += a[i] + (b[i] - a[i]) * e;
      return (skala * s) / prikker;
    },
    ringe: () => varig.filter((v) => v.slags === 'ring').length,
    // Punkter til mærkerne (i gruppens koordinater): 'atom' (under skyen), 'kerne', 'trappe' (under trappen), 'fri',
    // 'trin1' … 'trin6' (til højre for trinet), 'kant1' … 'kant6' (trinets forkant til venstre) og 'markør'
    punkt(hvad, ud) {
      if (hvad === 'atom') return ud.set(0, ATOM_Y - Math.max(0.42, this.skyRadius() * 1.5), 0);
      if (hvad === 'kerne') return ud.copy(sky.position);
      if (hvad === 'trappe') return ud.set((TRAPPE.x0 + TRAPPE.x1) / 2, 0.02, TRAPPE.dybde / 2);
      if (hvad.startsWith('kant')) { const m = Number(hvad.slice(4)); return ud.set(trinX(m), trinY(m), TRAPPE.dybde / 2); }
      if (hvad === 'fri') return ud.set(TRAPPE.x1 + 0.08, trinY(99), TRAPPE.dybde / 2);
      if (hvad === 'markør') return ud.copy(markør.position);
      const m = Number(hvad.replace('trin', ''));
      return ud.set(TRAPPE.x1 + 0.08, trinY(m), TRAPPE.dybde / 2);
    },
    // Kassen om atomet (med den største sky) og trappen, til kameraet
    kasse: () => new THREE.Box3(new THREE.Vector3(-1.05, 0, -1.05), new THREE.Vector3(TRAPPE.x1 + 0.3, Math.max(trinY(99), ATOM_Y + 1.05) + 0.1, 1.05)),
  };
}

// En blød ring (til lyset, der sendes ud fra atomet)
let ringTeksturen = null;
function lavRingTekstur() {
  if (ringTeksturen) return ringTeksturen;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.82, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  ringTeksturen = new THREE.CanvasTexture(c);
  return ringTeksturen;
}
