// Kloden til "Stå på månerne" (spor Måner L2, docs/drejebog-maaner-landing.md afsnit 6, trin 1): Europa set fra
// kredsløb og under flyvningen ned, med den gule ring over Conamara. Den står i stedets egne retninger (1 enhed = 1 km,
// x mod øst, y op og z mod syd på stedet, som landskabet i js/maaner/isverden.js), så kloden og landskabet ligger oven i
// hinanden, og kameraet kan flyve hele vejen fra kredsløb til isen uden at skifte verden.
//
// Isen tegnes som i isverden.js: samme lysstyrke (kortet ganges med 1,23, så det passer med lagenes foto, regnet i L2 ud
// fra europa-8k.jpg og europa-f3.jpg: korrelation 0,999), samme brune tone i det mørke og samme lys (Solen, Jupiters skær
// og ingen luft). Så kan man ikke se, hvor landskabet holder op, og kloden tager over (ca. 90 km fra stedet). Kloden står
// SÆNK under landskabet, så de ikke kæmper om de samme pixel.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { lokalt } from '../data/maaner/staamaaner.js';

const SÆNK = 0.25; // km: kloden ligger så meget under landskabet (lagenes højder er −69 til 121 m)
const KORT_SKALA = 1.23 * 2; // kortets grå (0-1) til isens "rel" (2 · lagenes foto, se isverden.js)

const VERTEX = /* glsl */ `
  varying vec3 vP;       // punktet i Europas retninger (x mod 0° længde, y mod 90° Ø, z mod nord)
  varying vec3 vN;       // normalen i verden
  varying vec3 vVerden;
  void main() {
    vP = position;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 v = modelMatrix * vec4(position, 1.0);
    vVerden = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D tKort;
  uniform float uHarKort, uSrgb;
  uniform vec3 uSol;          // mod Solen (verden)
  uniform float uSolLys;
  uniform vec4 uJup;          // mod Jupiter (xyz) og Jupiters lys (w)
  uniform vec3 uJupFarve;
  uniform vec3 uSted;         // stedet (Europas retninger)
  uniform float uRingR, uRingA, uTid;
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vVerden;
  const float PI = 3.14159265;
  void main() {
    vec3 p = normalize(vP);
    // Kortet: længde 0° i midten, øst til højre, nord øverst. Sømmen ved 180° (bag Jupiter-siden) får det mipmap-niveau,
    // der passer (to udgaver af u, den med mindst spring bruges).
    float u1 = 0.5 + atan(p.y, p.x) / (2.0 * PI);
    float u2 = fract(u1 + 0.5) - 0.5;
    float u = fwidth(u1) < fwidth(u2) + 1e-6 ? u1 : u2;
    float v = 0.5 + asin(clamp(p.z, -1.0, 1.0)) / PI;
    float g = 0.42;
    if (uHarKort > 0.5) {
      g = texture2D(tKort, vec2(u, v)).r;
      if (uSrgb > 0.5) g = g <= 0.0031308 ? g * 12.92 : 1.055 * pow(g, 1.0 / 2.4) - 0.055; // (kortet var hentet i farver)
    }
    float rel = ${KORT_SKALA.toFixed(3)} * g;
    float A = clamp(0.6 * rel, 0.1, 0.92);
    vec3 tone = mix(vec3(0.80, 0.64, 0.49), vec3(0.95, 0.96, 1.0), smoothstep(0.6, 1.25, rel));
    vec3 c = A * tone;
    vec3 n = normalize(vN);
    float i = max(dot(n, uSol), 0.0);
    vec3 V = normalize(cameraPosition - vVerden);
    float ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3);
    float jup = uJup.w * max(dot(n, uJup.xyz) + 0.08, 0.0) / 1.08;
    // (0,11 · i: lyset fra den solbeskinnede is omkring, som "omkring" i isverden.js på flad is)
    vec3 ud = c * (uSolLys * (lys + 0.11 * i) + uJupFarve * jup);
    // Den gule ring over Conamara (pulserer blødt, tegnes også på natsiden)
    if (uRingA > 0.0) {
      float vinkel = acos(clamp(dot(p, uSted), -1.0, 1.0));
      float b = max(fwidth(vinkel) * 1.4, uRingR * 0.06);
      float ring = smoothstep(uRingR - 2.0 * b, uRingR - b, vinkel) * (1.0 - smoothstep(uRingR + b, uRingR + 2.0 * b, vinkel));
      float puls = 0.75 + 0.25 * sin(uTid * 3.0);
      ud = mix(ud, vec3(1.0, 0.80, 0.22) * 1.8, ring * uRingA * puls);
    }
    gl_FragColor = vec4(ud, 1.0);
  }`;

// st: stedet (STEDER.europa). R: Europas radius (km). Giver gruppen (i stedets retninger) og det, staamaaner.js styrer.
export function lavMåneklode({ st, R }) {
  const seg = TEST_HURTIG ? 64 : LAV_KVALITET ? 112 : 192;
  const u = {
    tKort: { value: null }, uHarKort: { value: 0 }, uSrgb: { value: 0 },
    uSol: { value: new THREE.Vector3(1, 0, 0) }, uSolLys: { value: 3.2 },
    uJup: { value: new THREE.Vector4() }, uJupFarve: { value: new THREE.Vector3(1, 0.86, 0.68) },
    uSted: { value: new THREE.Vector3() }, uRingR: { value: 0.05 }, uRingA: { value: 0 }, uTid: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  mat.extensions = { derivatives: true };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R - SÆNK, seg, Math.round(seg * 0.6)), mat);
  const gruppe = new THREE.Group();
  gruppe.add(mesh);
  // Fra Europas retninger til stedets (øst, op, syd)
  const tilVerden = (v) => { const [ø, n, o] = lokalt(st, v); return new THREE.Vector3(ø, o, -n); };
  gruppe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tilVerden([1, 0, 0]), tilVerden([0, 1, 0]), tilVerden([0, 0, 1])));
  const φ = THREE.MathUtils.degToRad(st.bredde), λ = THREE.MathUtils.degToRad(st.længde);
  u.uSted.value.set(Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ));
  // Midten står R (og højden under stedet) under stedet
  const sætH0 = (h0km) => gruppe.position.set(0, -(R + h0km), 0);
  sætH0(0);

  return {
    gruppe,
    sætH0,
    // Kortet (en grå udgave: hent med farve: false; er det hentet i farver før, regnes det tilbage i shaderen)
    sætKort(t) {
      u.tKort.value = t;
      u.uHarKort.value = t ? 1 : 0;
      u.uSrgb.value = t?.colorSpace === THREE.SRGBColorSpace ? 1 : 0;
    },
    // Lyset som på isen: Solens retning og styrke og Jupiters retning og lys (fra isverden.js)
    lys(sol, solLys, jup) {
      u.uSol.value.copy(sol);
      u.uSolLys.value = solLys;
      u.uJup.value.copy(jup);
    },
    // Ringen: vinkelradius (radianer fra stedet), synlighed (0-1) og tiden (til pulsen)
    ring(r, a, tid) {
      u.uRingR.value = r;
      u.uRingA.value = a;
      u.uTid.value = tid;
    },
    get harKort() { return u.uHarKort.value > 0.5; },
    stop() {
      mesh.geometry.dispose();
      mat.dispose();
    },
  };
}
