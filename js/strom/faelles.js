// Fælles for bordene i Strøm og magneter: en vej til en ledning (vej), en hel kreds med elektroner (lavKreds) og ting, der rejser sig
// fra bordet og lægger sig ned igen (lavRejsning). Den gule ring (lavGulRing) viser, hvor man
// trykker. Bruges af bord.js, kilde.js, spole.js, elektromagnet.js og lampe.js. 1 i scenen er 1 cm.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';

export const mat = (color, roughness = 0.6, metalness = 0, ekstra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...ekstra });
export function net(geo, materiale, forælder, x = 0, y = 0, z = 0, skygge = true) {
  const m = new THREE.Mesh(geo, materiale);
  m.position.set(x, y, z);
  m.castShadow = skygge;
  m.receiveShadow = true;
  forælder.add(m);
  return m;
}
export const bløde = (t) => t * t * (3 - 2 * t);

// En vej af lige stykker med runde hjørner
export function vej(punkter, runding = 0.55) {
  const v = new THREE.CurvePath();
  let fra = punkter[0];
  for (let i = 1; i < punkter.length; i++) {
    const p = punkter[i];
    if (i === punkter.length - 1) v.add(new THREE.LineCurve3(fra, p));
    else {
      const ind = fra.clone().sub(p);
      const ud = punkter[i + 1].clone().sub(p);
      const r = Math.min(runding, punkter[i - 1].distanceTo(p) * 0.45, ud.length() * 0.45);
      const a = p.clone().addScaledVector(ind.normalize(), r);
      const b = p.clone().addScaledVector(ud.normalize(), r);
      v.add(new THREE.LineCurve3(fra, a));
      v.add(new THREE.QuadraticBezierCurve3(a, p, b));
      fra = b;
    }
  }
  return v;
}

// En kreds af ledning med elektroner, der skubbes frem og tilbage. punkter: en tæt række punkter hele vejen rundt (enderne gemmer sig
// i lampens fod). skub(cm) flytter hele rækken langs ledningen (med punkternes retning). hul: to numre i punkter. Mellem dem er der ingen
// ledning (afbryderen), og elektronerne dér ses kun, mens den er lukket (åben(til)).
class Tabel extends THREE.Curve {
  constructor(p) { super(); this.p = p; }
  getPoint(t, v = new THREE.Vector3()) {
    const s = THREE.MathUtils.clamp(t, 0, 1) * (this.p.length - 1);
    const i = Math.min(this.p.length - 2, Math.floor(s));
    return v.lerpVectors(this.p[i], this.p[i + 1], s - i);
  }
  getPointAt(t, v) { return this.getPoint(t, v); }
  getTangentAt(t, v) { return this.getTangent(t, v); }
}
export function lavKreds(gruppe, punkter, { tyk = 0.15, afstand = 0.56, kugle = 0.1, hul = null } = {}) {
  // Lige lange stykker, så elektronerne står lige tæt overalt
  const længder = [0];
  for (let i = 1; i < punkter.length; i++) længder.push(længder[i - 1] + punkter[i].distanceTo(punkter[i - 1]));
  const hel = længder.at(-1);
  const n = Math.ceil(hel / 0.08);
  const tabel = [];
  for (let i = 0, j = 0; i <= n; i++) {
    const s = (i / n) * hel;
    while (j < længder.length - 2 && længder[j + 1] < s) j++;
    tabel.push(new THREE.Vector3().lerpVectors(punkter[j], punkter[j + 1], (s - længder[j]) / Math.max(1e-6, længder[j + 1] - længder[j])));
  }
  const vejen = new Tabel(tabel);
  const ledning = new THREE.MeshStandardMaterial({ color: 0xe0803c, metalness: 0.5, roughness: 0.32, transparent: true, opacity: 0.55, depthWrite: false, emissive: 0x2a8cff, emissiveIntensity: 0 });
  const hulCm = hul?.map((i) => længder[i]);
  const nr = (s) => Math.round((s / hel) * n);
  for (const [a, b] of hul ? [[0, nr(hulCm[0])], [nr(hulCm[1]), n]] : [[0, n]]) {
    const cm = ((b - a) / n) * hel;
    const rør = net(new THREE.TubeGeometry(new Tabel(tabel.slice(a, b + 1)), Math.ceil(cm / (LAV_KVALITET ? 0.34 : 0.22)), tyk, LAV_KVALITET ? 6 : 9, false), ledning, gruppe);
    rør.renderOrder = 2;
  }
  const antal = Math.round(hel / afstand);
  const elektroner = new THREE.InstancedMesh(new THREE.SphereGeometry(kugle, 10, 7), new THREE.MeshBasicMaterial({ color: 0x86ecff }), antal);
  elektroner.frustumCulled = false;
  gruppe.add(elektroner);
  const M = new THREE.Matrix4();
  const P = new THREE.Vector3();
  let kæde = 0;
  let lagt = null;
  let brudt = false;
  function læg() {
    if (lagt === kæde) return;
    lagt = kæde;
    for (let i = 0; i < antal; i++) {
      const s = ((((i * hel) / antal + kæde) % hel) + hel) % hel;
      vejen.getPoint(s / hel, P);
      const k = brudt && s > hulCm[0] && s < hulCm[1] ? 0 : 1; // der er ingen elektroner i luften i en åben afbryder
      elektroner.setMatrixAt(i, M.makeScale(k, k, k).setPosition(P));
    }
    elektroner.instanceMatrix.needsUpdate = true;
  }
  læg();
  return {
    skub(cm) { kæde += cm; læg(); },
    kæde: () => kæde,
    åben(til) { if (brudt !== til) { brudt = til; lagt = null; læg(); } },
    skær(k) { ledning.emissiveIntensity = k; elektroner.material.color.setRGB(0.24 + 0.5 * k, 0.84 + 0.5 * k, 1 + 0.6 * k); },
  };
}

// Tingene rejser sig fra bordet som i en pop op-bog og lægger sig ned igen. opdater giver sand, mens noget bevæger sig
export function lavRejsning(gruppe, oppe = false) {
  let k = oppe ? 1 : 0;
  let til = oppe;
  const stil = () => {
    gruppe.visible = k > 0;
    const s = k >= 1 ? 1 : Math.max(0.001, bløde(k) * (1 + 0.5 * Math.sin(Math.PI * k) * k));
    gruppe.scale.set(1, s, 1);
  };
  stil();
  return {
    sæt(nyt, straks = false) {
      til = nyt;
      if (straks || ROLIG) { k = til ? 1 : 0; stil(); }
    },
    oppe: () => k >= 1,
    opdater(dt) {
      if (k === (til ? 1 : 0)) return false;
      k = THREE.MathUtils.clamp(k + (til ? dt / 0.6 : -dt / 0.3), 0, 1);
      stil();
      return true;
    },
  };
}

// Den gule ring om det, man skal trykke på eller tage fat i. hvor: { sted, r, mod } eller null. Den ligger vandret om midten af tingen (lå den
// på bordet, så den ud til at stå under tingen), eller vender mod kameraet (mod)
export function lavGulRing(gruppe) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  ring.renderOrder = 7;
  gruppe.add(ring);
  let ur = 0;
  return {
    opdater(dt, hvor) {
      ur += dt;
      const puls = Math.sin(ur * 4.2);
      ring.material.opacity += ((hvor ? 0.7 + 0.3 * puls : 0) - ring.material.opacity) * (1 - Math.exp(-dt / 0.12));
      ring.visible = ring.material.opacity > 0.01;
      if (!hvor) return;
      ring.scale.setScalar(hvor.r * (1 + 0.04 * puls));
      ring.position.copy(hvor.sted);
      if (hvor.mod) ring.quaternion.copy(hvor.mod.quaternion);
      else ring.rotation.set(-Math.PI / 2, 0, 0);
    },
  };
}
