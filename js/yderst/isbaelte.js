// Iskloderne uden for Neptun som prikker (docs/drejebog-ud-af-solsystemet.md, U1): THREE.Points, hvor vertex-shaderen
// løser Keplers ligning for dagen (KEPLER_GLSL fra asteroidebæltet), så det koster intet at spole tiden.
// - Uniforms: uDag (døgn efter epoken), uFront (AU: bølgen, der tænder kloderne indefra og ud. Stor: alle er tændt),
//   uHimmel (længere væk end det lægges prikken ind på en kugle i samme retning), uD0 (den afstand, prikkerne har deres
//   normale størrelse i), uLys, uPx, uMaksPx, uTid (de klareste glimter svagt) og uGlimt
//   (styrken af bølgens glimt: mindre, når bæltet er lille på skærmen, ellers bliver telefonen hvid).
// - Farven er isblå til hvid. De flade, rolige baner (a 42-47,5 AU, under 5°) er lidt varmere. Ukendte er grå.
// - Kun ASCII i shaderkoden.
import * as THREE from 'three';
import { KEPLER_GLSL, elementer } from '../asteroider/baelte.js';

const VERTEX = /* glsl */ `
attribute vec4 el1; attribute vec4 el2;
uniform float uDag, uFront, uHimmel, uD0, uLys, uPx, uMaksPx, uTid, uGraa, uGlimt;
varying vec3 vFarve; varying float vStr;
${KEPLER_GLSL}
void main() {
  vec3 X = keplerPlads(el1, el2, uDag);
  float r = length(X), H = el2.w;
  vec4 mv = modelViewMatrix * vec4(X.yzx, 1.0);
  float d = length(mv.xyz);
  if (d > uHimmel) mv.xyz *= uHimmel / d;
  gl_Position = projectionMatrix * mv;
  float klar = smoothstep(8.0, 0.0, H);
  float s = mix(1.9, 4.2, klar) * clamp(uD0 / max(d, 1e-5), 0.7, 1.8);
  float lys = mix(0.55, 1.1, klar);
  float f = fract(sin(el2.y * 91.7 + el1.x * 437.3) * 43758.5);
  lys *= 0.86 + 0.14 * sin(uTid * (0.6 + 1.4 * f) + f * 6.2832);
  // the wave: dark outside the front, a flash as it passes, and a long afterglow behind it
  float taendt = smoothstep(uFront, uFront - 2.0, r + 1.5 * (f - 0.5));
  float bag = uFront - 1.5 - r;
  float glimt = uGlimt * exp(-pow(bag / (bag > 0.0 ? 9.0 : 3.0), 2.0));
  s *= 1.0 + 0.9 * glimt;
  lys *= taendt * (1.0 + 1.6 * glimt);
  float rolig = smoothstep(0.10, 0.07, el1.z) * smoothstep(41.5, 42.5, el1.x) * smoothstep(48.0, 47.0, el1.x);
  vec3 farve = mix(vec3(0.62, 0.80, 1.0), vec3(1.0, 0.80, 0.66), 0.75 * rolig);
  farve = mix(farve, vec3(1.0), 0.45 * klar);
  farve = mix(farve, vec3(0.50, 0.78, 1.0), 0.6 * glimt);
  farve = mix(farve, vec3(0.55, 0.58, 0.64), uGraa);
  vStr = clamp(s, 1.0, uMaksPx) * uPx;
  gl_PointSize = vStr;
  vFarve = farve * lys * uLys;
}`;
const FRAGMENT = /* glsl */ `
varying vec3 vFarve; varying float vStr;
void main() {
  float a = 1.0;
  if (vStr > 2.2) {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    a = 1.0 - d * 2.8;
  }
  gl_FragColor = vec4(vFarve * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// b: listerne fra js/data/yderst/baner.js. ukendt: de grå, opdigtede prikker. skjul: index på kloder, der tegnes for sig.
export function lavIsbælte(b, { ukendt = false, maksPx = 5, skjul = [] } = {}) {
  const { el1, el2 } = elementer(b, b.antal);
  for (const k of skjul) if (k < b.antal) el1[k * 4] = 1e7; // (langt væk og mørk: uden for bølgen)
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.antal * 3), 3));
  geo.setAttribute('el1', new THREE.BufferAttribute(el1, 4));
  geo.setAttribute('el2', new THREE.BufferAttribute(el2, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uDag: { value: 0 }, uFront: { value: 1e4 }, uHimmel: { value: 1500 }, uD0: { value: 25 }, uLys: { value: 1 },
      uPx: { value: 1 }, uMaksPx: { value: maksPx }, uTid: { value: 0 }, uGraa: { value: ukendt ? 1 : 0 }, uGlimt: { value: ukendt ? 0 : 1 },
    },
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const punkter = new THREE.Points(geo, mat);
  punkter.frustumCulled = false;
  return { punkter, u: mat.uniforms, antal: b.antal };
}
