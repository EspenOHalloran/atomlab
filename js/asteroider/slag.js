// Slaget på Vesta (docs/drejebog-asteroidebaeltet.md, afsnit 6 trin 4, A4): en klippe falder ned, et hvidt glimt og en sky
// af stumper, der flyver ud over krateret Rheasilvia. De langsomme falder tilbage, og de hurtigste flyver væk med en svag
// stribe efter sig. Slaget er tegnet: Ingen så det ske (skiltet siger det, TEKST.slagetTegnet).
//
// Alt er punkter i vertex-shaderen med startplads, fart og tid som attributter (mønstret fra js/solsystem/fontaener.js), så
// det koster intet pr. billede i JS. Gruppen hænger på klodens rod (km fra midten, systemets retninger).
// - start(rod, sted): sted er midten af krateret (km, systemets retninger). opdater(dt, kmPr): kmPr er en km i scenens enheder.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';

const ANTAL = TEST_HURTIG ? 800 : LAV_KVALITET ? 5000 : 14000; // stumper
const STRIBER = TEST_HURTIG ? 4 : 18, HALE = TEST_HURTIG ? 24 : 70; // de hurtigste stumper og prikkerne i deres stribe
const T_SLAG = ROLIG ? 0.1 : 0.9; // s: klippen er fremme
const T_SLUT = 7; // s
const TYNGDE = 80; // km pr. s²: spolet, så de langsomme stumper falder tilbage, mens man ser på

const V = /* glsl */ `
attribute vec3 fart; attribute vec4 liv; attribute float tung;
uniform float uT; uniform float uPx; uniform float uKm; uniform vec3 uNed;
varying float vA; varying float vVarm;
void main() {
  float t = uT - liv.x;
  vec3 p = position + fart * t + 0.5 * tung * uNed * t * t;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float px = uPx * liv.z * uKm / max(1e-9, -mv.z);
  float paa = step(0.0, t) * step(t, liv.y);
  vA = paa * liv.w * smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(liv.y * 0.55, liv.y, t)) * min(1.0, px);
  vVarm = exp(-1.6 * t);
  gl_PointSize = paa * clamp(px, 1.0, 40.0);
}`;
const F = /* glsl */ `
varying float vA; varying float vVarm;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0 || vA < 0.01) discard;
  vec3 c = mix(vec3(0.52, 0.49, 0.45), vec3(1.0, 0.98, 0.93), vVarm);
  gl_FragColor = vec4(c, vA * (1.0 - r * r));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Små faste tilfældige tal (det samme slag hver gang)
function tilfældig(frø) {
  let a = frø;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function lavSlag(verden) {
  let gruppe = null, u = null, t = -1, blink = [], op = null;

  function byg(sted) {
    const r = tilfældig(7);
    op = sted.clone().normalize();
    const x = new THREE.Vector3(1, 0, 0).cross(op).normalize(), y = op.clone().cross(x);
    const N = ANTAL + STRIBER * HALE + HALE;
    const pos = new Float32Array(N * 3), fart = new Float32Array(N * 3), liv = new Float32Array(N * 4), tung = new Float32Array(N);
    const p = new THREE.Vector3(), v = new THREE.Vector3();
    let i = 0;
    const sæt = (t0, levetid, km, lys, g) => {
      pos.set([p.x, p.y, p.z], i * 3); fart.set([v.x, v.y, v.z], i * 3); liv.set([t0, levetid, km, lys], i * 4); tung[i] = g; i++;
    };
    // Stumperne: et tæppe, der rejser sig skråt ud fra krateret (45-65° over jorden)
    const retning = (az, el, ud) => ud.copy(x).multiplyScalar(Math.cos(az) * Math.cos(el)).addScaledVector(y, Math.sin(az) * Math.cos(el)).addScaledVector(op, Math.sin(el));
    for (let n = 0; n < ANTAL; n++) {
      const az = r() * 2 * Math.PI, el = (42 + 24 * r()) * Math.PI / 180, s = 50 + 330 * r() ** 2.4;
      retning(az, el, v);
      p.copy(sted).addScaledVector(x, Math.cos(az) * 45 * r()).addScaledVector(y, Math.sin(az) * 45 * r());
      v.multiplyScalar(s);
      sæt(T_SLAG + 0.35 * r(), 2.2 + 3 * r(), 1.1 + 4.4 * r() ** 6, 0.5 + 0.5 * r(), TYNGDE);
    }
    // De hurtigste: hver med en stribe af prikker efter sig
    for (let n = 0; n < STRIBER; n++) {
      const az = (n + 0.7 * r()) / STRIBER * 2 * Math.PI, el = (38 + 34 * r()) * Math.PI / 180, s = 330 + 260 * r();
      retning(az, el, v).multiplyScalar(s);
      p.copy(sted);
      for (let j = 0; j < HALE; j++) sæt(T_SLAG + 0.12 + j * 0.4 / HALE, 4.2, 5 * (1 - 0.75 * j / HALE), 0.8 * (1 - j / HALE) ** 1.6, 0);
    }
    // Klippen, der falder ned, med sin egen stribe (ikke med ROLIG)
    const fra = retning(2.2, 55 * Math.PI / 180, new THREE.Vector3());
    p.copy(sted).addScaledVector(fra, 1000);
    v.copy(fra).multiplyScalar(-1000 / T_SLAG);
    for (let j = 0; j < HALE; j++) sæt(j * 0.28 / HALE, ROLIG ? 0 : T_SLAG * 1.8, 26 * (1 - 0.75 * j / HALE), (1 - j / HALE) ** 1.5, 0);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('fart', new THREE.BufferAttribute(fart, 3));
    geo.setAttribute('liv', new THREE.BufferAttribute(liv, 4));
    geo.setAttribute('tung', new THREE.BufferAttribute(tung, 1));
    u = { uT: { value: 0 }, uPx: { value: 1 }, uKm: { value: 1 }, uNed: { value: op.clone().negate() } };
    const punkter = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false }));
    punkter.frustumCulled = false;
    gruppe = new THREE.Group();
    gruppe.add(punkter);
    // Glimtet: en skarp kerne og et stort skær (hvidt, stilguiden A7: rød og orange er kun fare og varme)
    blink = [[0xffffff, 420, 0.5], [0xeaf2ff, 1300, 0.95]].map(([farve, km, s]) => {
      const e = glød(farve, 1, 0);
      e.position.copy(sted).addScaledVector(op, 12);
      e.material.depthTest = false;
      e.renderOrder = 6;
      gruppe.add(e);
      return { e, km, s };
    });
  }

  function slut() {
    if (!gruppe) return;
    gruppe.removeFromParent();
    gruppe.traverse((o) => { if (o.isPoints) o.geometry.dispose(); o.material?.dispose(); });
    gruppe = u = null;
    blink = [];
    t = -1;
  }
  return {
    start(rod, sted) { slut(); byg(sted); rod.add(gruppe); t = 0; },
    slut,
    kører: () => t >= 0,
    tid: () => t,
    T_SLAG,
    sætTid: (x) => { t = x; }, // (til billeder)
    // kmPr: en km i scenens enheder. Falsk, når det er forbi
    opdater(dt, kmPr) {
      if (t < 0) return false;
      t += dt;
      if (t > T_SLUT) { slut(); return false; }
      const { renderer, kamera } = verden;
      u.uT.value = t;
      u.uKm.value = kmPr;
      u.uPx.value = renderer.domElement.height / (2 * Math.tan((kamera.fov / 2) * Math.PI / 180));
      for (const { e, km, s } of blink) {
        const f = (t - T_SLAG) / s;
        e.visible = f > 0 && f < 1;
        e.scale.setScalar(km * (0.25 + 0.75 * Math.sqrt(Math.max(0, f))));
        e.material.opacity = (ROLIG ? 0.3 : 1) * (1 - f) ** 1.6;
      }
      return true;
    },
  };
}
