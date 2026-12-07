// Asteroidebæltet som prikker med rigtige baner (docs/drejebog-asteroidebaeltet.md, afsnit 10, A1).
//
// - Prikkerne er THREE.Points med JPL's elementer som attributter (el1 = a, e, i, Ω og el2 = ω, M, n, H), og
//   vertex-shaderen løser Keplers ligning for dagen (uDag, døgn efter epoken), så det koster intet at spole tiden.
//   KEPLER_GLSL bruges også af overblikket (js/kosmos/overblik.js) og testen (shaderens plads mod Node).
// - uSorter (0-1): hver prik glider fra sin plads i dag hen til en cirkel med banens størrelse a i Jordens baneplan, i
//   samme retning som nu. Så kommer Kirkwood-hullerne frem (de ses ikke på et billede af, hvor de er nu, fakta B13).
// - uSamle (0-1, "Saml dem alle"): prikkerne flyver i en spiral ind til kuglen (uKugle), de klareste først
//   (attributten samle: start og varighed, -1 for trojanerne, der ikke er en del af bæltet).
// - Størrelsen følger H (de klareste er lidt større, så bæltet glitrer) og afstanden, 1-3 pixel. Farven følger a som et
//   forsigtigt bud på de to slags: inderst lidt rødlige (S), yderst blågrå (C). Trojanerne er rødbrune og svagere.
// - Programmets retninger er (x, y, z) = (Y, Z, X) i ekliptikkens (som planeter.js).
// - Inde i bæltet (A2, js/asteroider/dyk.js): DYK_GLSL. uDyk (0-1) gør prikkerne lige så meget større, som kameraet er
//   langt fra sit mål (uDref), så prikker ved målet har samme størrelse i alle skalaer, og de fjerne toner ud under en
//   pixel. Så bliver prikkerne færre og færre, når man dykker ind. uOeje (0-1, "Som øjet ser") giver hver prik den
//   lysstyrke, den har på himlen (H, afstanden til Solen og til kameraet i AU = afstanden / uK og fasevinklen), og kun
//   det, øjet kan se (størrelsesklasse under ca. 6), lyser. uHimmel (> 0) lægger prikker, der er længere væk end uHimmel,
//   ind på en kugle med den radius i samme retning (ellers ville de være bag kameraets fjerneste grænse).

import * as THREE from 'three';
import { bevægelse, KENDTE } from '../data/asteroider/baner.js';

// Keplers ligning i shaderen: el1 = (a, e, i, Ω), el2 = (ω, M på epoken, n rad/døgn, H). Giver pladsen i AU i
// ekliptikkens retninger. Fire Newton-skridt fra Danbys start er nok til e op til 0,6 (fejlen under 1 km i 64 bit).
export const KEPLER_GLSL = /* glsl */ `
vec3 keplerPlads(vec4 el1, vec4 el2, float dag) {
  float a = el1.x, e = el1.y;
  float M = mod(el2.y + el2.z * dag, 6.2831853);
  float E = M + 0.85 * e * (M < 3.1415927 ? 1.0 : -1.0);
  for (int k = 0; k < 4; k++) E -= (E - e * sin(E) - M) / (1.0 - e * cos(E));
  float x = a * (cos(E) - e), y = a * sqrt(1.0 - e * e) * sin(E);
  float cO = cos(el1.w), sO = sin(el1.w), cw = cos(el2.x), sw = sin(el2.x), cI = cos(el1.z), sI = sin(el1.z);
  return vec3((cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y,
              (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y,
              sw * sI * x + cw * sI * y);
}`;

// Sortér: fra pladsen X (ekliptikken) mod en cirkel med radius a i baneplanet, samme retning som nu
export const SORTER_GLSL = /* glsl */ `
vec3 sorteret(vec3 X, float a, float s) {
  float l = atan(X.y, X.x);
  return mix(X, vec3(a * cos(l), a * sin(l), 0.0), s);
}`;

// Attributterne til de første antal i listerne b (fra js/data/asteroider/baner.js). n følger reglen i bevægelse()
// (trojanerne og Hilda-asteroiderne i takt med Jupiter). trojanere: med trojanerne (overblikket og bæltet: ja).
export function elementer(b, antal = b.antal) {
  const el1 = new Float32Array(antal * 4), el2 = new Float32Array(antal * 4);
  for (let k = 0; k < antal; k++) {
    el1[k * 4] = b.a[k]; el1[k * 4 + 1] = b.e[k]; el1[k * 4 + 2] = b.i[k]; el1[k * 4 + 3] = b.Ω[k];
    el2[k * 4] = b.ω[k]; el2[k * 4 + 1] = b.M[k]; el2[k * 4 + 2] = bevægelse(b, k); el2[k * 4 + 3] = b.H[k] + (b.trojaner[k] ? 32 : 0);
  }
  return { el1, el2 };
}

// "Saml dem alle" i tre dele (drejebogens trin 2): 1. Ceres, 2. Vesta, Pallas og Hygiea, 3. alle de andre i en strøm
// (de klareste først). [start, varighed] i uSamle (0-1). Trojanerne er ikke med (-1).
export const SAML_DELE = { ceres: [0.02, 0.2], tre: [0.27, 0.2], andre: [0.52, 0.44] };
export function samleTider(b, antal = b.antal) {
  const tider = new Float32Array(antal * 2);
  const tre = [KENDTE.vesta.indeks, KENDTE.pallas.indeks, KENDTE.hygiea.indeks];
  let andre = 0;
  for (let k = 0; k < antal; k++) if (!b.trojaner[k] && k !== KENDTE.ceres.indeks && !tre.includes(k)) andre++;
  let n = 0;
  for (let k = 0; k < antal; k++) {
    let t;
    if (b.trojaner[k]) t = [-1, 1];
    else if (k === KENDTE.ceres.indeks) t = [SAML_DELE.ceres[0], SAML_DELE.ceres[1]];
    else if (tre.includes(k)) t = [SAML_DELE.tre[0] + tre.indexOf(k) * 0.04, SAML_DELE.tre[1] - 0.08];
    else {
      // Strømmen: starten fordelt over den første halvdel af delen, hver prik flyver i resten
      const [s, v] = SAML_DELE.andre;
      t = [s + (n++ / Math.max(1, andre)) ** 0.8 * v * 0.55, v * 0.45];
    }
    tider[k * 2] = t[0];
    tider[k * 2 + 1] = t[1];
  }
  return tider;
}

// Prikkernes størrelse og lys inde i bæltet (A2): bruges af bæltet og de nære klipper (js/asteroider/dyk.js).
// base: størrelsen efter H (pixel), lys: lysstyrken efter H, f1: A1's faktor efter afstanden, r: AU fra Solen,
// d: afstanden fra kameraet (scenens enheder), mvp: pladsen i kameraets retninger, solV: Solen i kameraets retninger.
// Giver (størrelse i pixel, lysstyrke). Kun ASCII.
export const DYK_GLSL = /* glsl */ `
uniform float uDyk, uOeje, uK, uDref, uHimmel;
vec2 dykPrik(float base, float lys, float f1, float H, float r, float d, vec3 mvp, vec3 solV) {
  // dive: q > 1 nearer than the target (larger and up to 2x brighter, so they rush past), q < 1 farther away
  // (smaller, and under 0.75 px fainter instead of smaller, so the far dots fade out)
  float q = uDref / max(d, 1e-12);
  float s2 = max(base, 1.2) * min(pow(q, 0.85), 5.0);
  float l2 = max(lys, 0.45) * min(1.0, s2 * s2 / 0.5625) * clamp(q, 1.0, 2.0);
  float s = mix(base * f1, s2, uDyk);
  lys = mix(lys, l2, uDyk);
  if (uOeje > 0.0) {
    float D = d / uK;
    float ca = dot(normalize(solV - mvp), normalize(-mvp));
    float t = max(tan(0.5 * acos(clamp(ca, -1.0, 1.0))), 1e-4);
    float phi = 0.85 * exp(-3.33 * pow(t, 0.63)) + 0.15 * exp(-1.87 * pow(t, 1.22));
    float m = H + 2.1715 * log(max(r * D, 1e-20)) - 1.0857 * log(max(phi, 1e-6));
    float lo = clamp(exp(-0.921 * (m - 3.5)), 0.0, 1.6) * smoothstep(6.6, 5.6, m);
    float so = mix(1.3, 2.6, smoothstep(5.0, 0.0, m));
    s = mix(s, so, uOeje);
    lys = mix(lys, lo, uOeje);
  }
  return vec2(s, lys);
}
// far away: onto a sphere with radius uHimmel in the same direction (inside the camera's far limit)
vec4 himmel(vec4 mv) {
  float d = length(mv.xyz);
  if (uHimmel > 0.0 && d > uHimmel) mv.xyz *= uHimmel / d;
  return mv;
}`;

const VERTEX = /* glsl */ `
attribute vec4 el1; attribute vec4 el2; attribute vec2 samle;
uniform float uDag, uSorter, uSamle, uSving, uPx, uMaksPx, uAfstand0, uTid, uLys, uBaelteLys, uTrojanLys;
uniform vec3 uKugle, uAkse;
varying vec3 vFarve; varying float vStr;
${KEPLER_GLSL}
${SORTER_GLSL}
${DYK_GLSL}
vec3 drej(vec3 v, vec3 k, float t) { float c = cos(t), s = sin(t); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
void main() {
  float H = el2.w;
  float troj = 0.0;
  if (H >= 32.0) { troj = 1.0; H -= 32.0; }
  vec3 X = sorteret(keplerPlads(el1, el2, uDag), el1.x, uSorter);
  vec3 P = X.yzx;
  float synlig = 1.0;
  if (samle.x >= 0.0 && uSamle > samle.x) {
    float u = clamp((uSamle - samle.x) / samle.y, 0.0, 1.0);
    float e = u * u;
    P = uKugle + drej(P - uKugle, uAkse, uSving * u) * (1.0 - e);
    if (u >= 1.0) synlig = 0.0;
  }
  vec4 mv = modelViewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * himmel(mv);
  // brightest (low H) a little larger and brighter, a faint twinkle
  vec2 sl = dykPrik(mix(2.8, 1.0, smoothstep(4.0, 12.0, H)), mix(1.0, 0.3, smoothstep(5.0, 13.5, H)),
    clamp(uAfstand0 / max(-mv.z, 1e-4), 0.75, 1.5), H, length(X), length(mv.xyz), mv.xyz, modelViewMatrix[3].xyz);
  float s = sl.x, lys = sl.y;
  float f = fract(sin(el2.y * 91.7 + el1.x * 437.3) * 43758.5);
  float glimt = mix(0.4, 0.12, smoothstep(6.0, 12.0, H));
  lys *= 1.0 - glimt + glimt * sin(uTid * (0.7 + 1.6 * f) + f * 6.2832);
  vec3 farve = mix(mix(vec3(1.0, 0.76, 0.56), vec3(0.6, 0.72, 1.0), smoothstep(2.3, 3.2, el1.x)), vec3(1.0), 0.5 * uOeje);
  if (troj > 0.5) { farve = vec3(0.95, 0.62, 0.48); lys *= uTrojanLys; } else lys *= uBaelteLys;
  vStr = clamp(s, 1.0, uMaksPx) * uPx * synlig;
  gl_PointSize = vStr;
  vFarve = farve * lys * uLys * synlig;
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

// Uniforms til DYK_GLSL (0 = som i A1)
export const dykUniforms = () => ({ uDyk: { value: 0 }, uOeje: { value: 0 }, uK: { value: 1 }, uDref: { value: 1 }, uHimmel: { value: 0 } });

// I shaderen: De klareste (lav H) er lidt større og lysere, så bæltet glitrer, og de blinker svagt (de er kantede og
// drejer). Kun ASCII i shaderkoden (også kommentarerne).
// Bæltet med de første antal asteroider i b. maksPx: den største prik i CSS-pixel (pc 3, tablet 2,5).
export function lavBælte(b, { antal = b.antal, maksPx = 3, lys = 0.4 } = {}) {
  const { el1, el2 } = elementer(b, antal);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(antal * 3), 3));
  geo.setAttribute('el1', new THREE.BufferAttribute(el1, 4));
  geo.setAttribute('el2', new THREE.BufferAttribute(el2, 4));
  geo.setAttribute('samle', new THREE.BufferAttribute(samleTider(b, antal), 2));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uDag: { value: 0 }, uSorter: { value: 0 }, uSamle: { value: 0 }, uSving: { value: 2.4 * Math.PI },
      uPx: { value: 1 }, uMaksPx: { value: maksPx }, uAfstand0: { value: 15 }, uTid: { value: 0 },
      uLys: { value: lys }, uBaelteLys: { value: 1 }, uTrojanLys: { value: 0.8 },
      uKugle: { value: new THREE.Vector3() }, uAkse: { value: new THREE.Vector3(0, 0, 1) },
      ...dykUniforms(),
    },
    vertexShader: VERTEX, fragmentShader: FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const punkter = new THREE.Points(geo, mat);
  punkter.frustumCulled = false;
  return { punkter, u: mat.uniforms, antal };
}
