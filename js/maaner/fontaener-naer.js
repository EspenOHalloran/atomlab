// Fontænerne og sneen på Enceladus (spor Måner L3, docs/drejebog-maaner-landing.md afsnit 6, trin 3-4, og afsnit 11).
//
// Lagene regnes i shaderne (JS rører dem ikke hvert billede):
// - Søjlerne (fontænerne): smalle stråler fra revnens bund, tegnet som lodrette flader, der altid vender mod kameraet
//   (som en cylinder set fra siden). De bliver bredere og svagere opad (kornene breder sig), og striber glider opad.
// - Gardinet: et lysende tæppe langs hele revnen (meget af sprøjtet kommer som gardiner langs revnerne, Spitale m.fl.
//   2015), pletvis og svagest mod revnens ende.
// - Kornene: små punkter, der flyver op i søjlerne og gardinet (startpladsen, retningen, farten og tiden er attributter,
//   tyngden 0,1135 m/s²), så man ser bevægelsen.
// - Sneen: langsomme korn i en kasse om kameraet (tegnet større og tættere, end den er).
// Fra kredsløb: søjler op til ca. 250 km fra alle fire revner (tegnet).
//
// Cassini fandt over 100 fontæner langs de fire revner (Porco m.fl. 2014), ca. én for hver 5 km. Tabellen over kildernes
// plads kunne ikke læses (robotkontrol hos iopscience), så her står strålerne jævnt langs revnen, ca. én pr. 1,2 km
// (tættere end i virkeligheden, så der står nogle i billedet), og ikke præcis dér, hvor Cassini fandt dem ("Ærligt talt").
//
// Lyset: Iskornene er små og spreder lyset fremad (Henyey-Greensteins formel, g = 0,6), så fontænerne lyser stærkest i
// modlys. Det, der er under revnens kant, ligger i skygge, når Solen står lavere end ca. 27° (500 m dyb, 2 km bred), og
// efter solnedgang lyser kun toppen af fontænerne (Enceladus' skygge: et punkt h km oppe er i sol, til Solen står
// acos(R / (R + h)) under horisonten). Styrken (0,25-1) følger banen (fontæneStyrke i js/data/maaner/staamaaner.js).
// Med ROLIG glider striberne langsommere.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { lokalt } from '../data/maaner/staamaaner.js';

const GRAD = Math.PI / 180;
// Antal korn (drejebogens afsnit 11: højst ca. 12.000 punkter på tablet i alt)
// Efter grafiktrinnet, når fontænerne bygges (Høj: tre gange så mange som Normal, Højs løft 11. december 2026)
export const ANTAL = () => (TEST_HURTIG ? { korn: 600, sne: 300 } : efterTrin({ korn: 2500, sne: 1000 }, { korn: 6000, sne: 3000 }, { korn: 18000, sne: 9000 }));
const MAKS_PX = LAV_KVALITET ? 2.2 : 2.8; // kornene er små gnister på skærmen

// Fælles GLSL: lyset på et punkt i fontænerne (fremadspredning, skyggen i revnen og Enceladus' skygge)
const LYS_GLSL = /* glsl */ `
  uniform vec3 uSol;
  uniform float uSolH, uSkyggeH, uR, uLys, uStyrke, uVis, uTid;
  float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); }
  float lysVed(vec3 p, vec3 V) {
    float fase = 0.88 * hg(dot(V, uSol), 0.62) + 0.12;
    float hoejde = length(p + vec3(0.0, uR, 0.0)) - uR; // km over kuglen
    float sol = smoothstep(-0.02, 0.02, uSolH + acos(clamp(uR / (uR + max(hoejde, 0.0)), 0.0, 1.0)));
    sol *= smoothstep(uSkyggeH - 0.05, uSkyggeH + 0.08, p.y);
    return fase * sol + 0.05; // (lidt lys fra isen omkring, også i skygge)
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
`;

// ---------- Søjlerne ----------
// Hver søjle: 2 × (N + 1) punkter. aBund: kilden (km), aOp: lodret op dér, aV: (side −1/1, højde 0-1), aFroe: (tilfældigt,
// styrke). uH: højden (km), uB0: bredden ved bunden (km), uSpred: hvor meget den breder sig (bredde pr. højde).
const SØJLE_VERTEX = /* glsl */ `
  attribute vec3 aBund;
  attribute vec3 aOp;
  attribute vec2 aV;
  attribute vec2 aFroe;
  uniform float uH, uB0, uSpred;
  varying vec2 vV;
  varying vec3 vP, vW;
  varying float vB, vFroe, vStyrke;
  void main() {
    vec3 p = aBund + aOp * (aV.y * uH);
    vec4 v = modelMatrix * vec4(p, 1.0);
    vec3 side = normalize(cross(mat3(modelMatrix) * aOp, cameraPosition - v.xyz));
    float b = uB0 + uSpred * aV.y * uH;
    v.xyz += side * aV.x * b * 0.5 * length(modelMatrix[0].xyz);
    vW = v.xyz;
    vV = aV;
    vP = p;
    vB = b;
    vFroe = aFroe.x;
    vStyrke = aFroe.y;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;
const SØJLE_FRAGMENT = /* glsl */ `
  ${LYS_GLSL}
  uniform float uB0, uFart, uLysS;
  varying vec2 vV;
  varying vec3 vP, vW;
  varying float vB, vFroe, vStyrke;
  void main() {
    float x = vV.x, y = vV.y;
    // På tværs: tættest i midten (længere vej gennem søjlen). Opad: svagere, efterhånden som kornene breder sig og
    // falder tilbage, og bunden toner ind (den står i revnen)
    float tvaers = exp(-3.2 * x * x);
    float opad = pow(1.0 - y, 2.4) * smoothstep(0.0, 0.03, y) * pow(uB0 / vB, 0.5);
    // Striber, der glider opad (klumper af korn), og lidt uro på tværs
    float s = stoej(vec2(x * 2.5 + vFroe * 17.0, y * 22.0 - uTid * uFart + vFroe * 9.0)) * 0.65
            + stoej(vec2(x * 6.0 - vFroe * 5.0, y * 55.0 - uTid * uFart * 2.3)) * 0.35;
    float b = tvaers * opad * (0.45 + 1.1 * s) * vStyrke;
    vec3 V = normalize(vW - cameraPosition);
    float a = b * lysVed(vP, V) * uLysS * uLys * uVis * (0.3 + 0.7 * uStyrke);
    gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) * a, 1.0);
  }`;

function lavSøjler(kilder, { N = 24, H, B0, spred, fart, lys }, fælles) {
  const m = kilder.length * 2 * (N + 1);
  const bund = new Float32Array(m * 3), op = new Float32Array(m * 3), v = new Float32Array(m * 2), frø = new Float32Array(m * 2);
  const ind = [];
  let j = 0;
  for (const k of kilder) {
    const start = j;
    for (let a = 0; a <= N; a++) {
      const y = (a / N) ** 1.6; // tættere punkter forneden
      for (const sd of [-1, 1]) {
        bund.set(k.p, j * 3);
        op.set(k.op, j * 3);
        v.set([sd, y], j * 2);
        frø.set([k.frø, k.styrke], j * 2);
        j++;
      }
    }
    for (let a = 0; a < N; a++) {
      const q = start + a * 2;
      ind.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(bund.slice(), 3));
  geo.setAttribute('aBund', new THREE.BufferAttribute(bund, 3));
  geo.setAttribute('aOp', new THREE.BufferAttribute(op, 3));
  geo.setAttribute('aV', new THREE.BufferAttribute(v, 2));
  geo.setAttribute('aFroe', new THREE.BufferAttribute(frø, 2));
  geo.setIndex(ind);
  const u = { ...fælles, uH: { value: H }, uB0: { value: B0 }, uSpred: { value: spred }, uFart: { value: fart }, uLysS: { value: lys }, uSkyggeH: { value: -1e6 }, uVis: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: SØJLE_VERTEX, fragmentShader: SØJLE_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  return { mesh, u };
}

// ---------- Gardinet ----------
// Et bånd langs revnen: aV = (langs 0-1, højde 0-1), aN: båndets normal (vandret, på tværs af revnen), aD: revnens dybde
// ved punktet (0 ved enden).
const GARDIN_VERTEX = /* glsl */ `
  attribute vec2 aV;
  attribute vec3 aN;
  attribute float aD;
  uniform float uH;
  varying vec2 vV;
  varying vec3 vP, vN, vW;
  varying float vD;
  void main() {
    vec3 p = position + vec3(0.0, aV.y * uH, 0.0);
    vV = aV;
    vP = p;
    vW = (modelMatrix * vec4(p, 1.0)).xyz;
    vN = aN;
    vD = aD;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const GARDIN_FRAGMENT = /* glsl */ `
  ${LYS_GLSL}
  uniform float uFart, uLysS, uLaengde;
  varying vec2 vV;
  varying vec3 vP, vN, vW;
  varying float vD;
  void main() {
    float x = vV.x * uLaengde, y = vV.y; // x i km langs revnen
    // Pletvis langs revnen (gardinerne er stærkest nogle steder) og svagere opad
    float plet = smoothstep(0.25, 0.85, stoej(vec2(x * 0.9, 3.0)) * 0.7 + stoej(vec2(x * 3.1, 7.0)) * 0.3);
    float opad = pow(1.0 - y, 2.2) * smoothstep(0.0, 0.04, y);
    float s = stoej(vec2(x * 9.0, y * 18.0 - uTid * uFart)) * 0.6 + stoej(vec2(x * 23.0, y * 41.0 - uTid * uFart * 1.9)) * 0.4;
    vec3 V = normalize(vW - cameraPosition);
    // Set fra kanten er vejen gennem gardinet længere (det lyser mere)
    float skraa = 1.0 / max(abs(dot(V, normalize(vN))), 0.5);
    float b = plet * opad * (0.4 + 1.2 * s) * vD * skraa * smoothstep(0.0, 0.02, vV.x) * (1.0 - smoothstep(0.97, 1.0, vV.x));
    float a = b * lysVed(vP, V) * uLysS * uLys * uVis * (0.25 + 0.75 * uStyrke);
    gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) * a, 1.0);
  }`;

// ---------- Kornene ----------
const KORN_VERTEX = /* glsl */ `
  ${LYS_GLSL}
  attribute vec3 aKilde;    // startpladsen (km)
  attribute vec3 aRet;      // retningen (enhedsvektor)
  attribute vec4 aData;     // fart (km/s), livet (s), fasen (0-1) og et tilfældigt tal (0-1)
  uniform float uG, uMaksPx, uLysK;
  varying vec3 vFarve;
  void main() {
    float liv = aData.y;
    float alder = fract(uTid / liv + aData.z) * liv;
    float a = alder / liv;
    float taendt = step(aData.w, 0.35 + 0.65 * uStyrke); // svagere fontæner: færre korn
    vec3 op = normalize(aKilde + vec3(0.0, uR, 0.0));
    vec3 p = aKilde + aRet * aData.x * alder - op * (0.5 * uG * alder * alder);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = mix(1.2, uMaksPx, aData.w);
    vec3 V = normalize((modelMatrix * vec4(p, 1.0)).xyz - cameraPosition);
    float b = smoothstep(0.0, 0.05, a) * (1.0 - smoothstep(0.5, 1.0, a)) * taendt * uVis;
    vFarve = vec3(0.92, 0.96, 1.0) * uLysK * uLys * lysVed(p, V) * b;
    if (b <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;
const PUNKT_FRAGMENT = /* glsl */ `
  varying vec3 vFarve;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r2 = dot(d, d) * 4.0;
    if (r2 > 1.0) discard;
    gl_FragColor = vec4(vFarve * (1.0 - r2), 1.0);
  }`;

// Sneen: korn i en kasse (uKasse m) om kameraet, der falder langsomt og driver lidt. Positionen regnes i meter og
// gøres til km i shaderen.
const SNE_VERTEX = /* glsl */ `
  attribute vec3 aPos;      // 0-1 i kassen
  attribute vec4 aData;     // faldfart (m/s), drift øst og syd (m/s) og størrelsen (m)
  uniform float uTid, uKasse, uPx, uMaksPx, uLys, uVis, uSolH;
  uniform vec3 uKam;        // kameraet (m, stedets retninger)
  uniform vec3 uSol;
  varying vec3 vFarve;
  float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); }
  void main() {
    vec3 v = vec3(aData.y, -aData.x, aData.z) * uTid;
    vec3 p = mod(aPos * uKasse + v - uKam, uKasse) - 0.5 * uKasse + uKam; // m
    vec4 mv = modelViewMatrix * vec4(p * 0.001, 1.0);
    float afst = max(-mv.z * 1000.0, 1e-3); // m
    gl_Position = projectionMatrix * mv;
    float px = aData.w * uPx / afst;
    float pxK = clamp(px, 1.2, uMaksPx);
    gl_PointSize = pxK;
    vec3 V = normalize(p - uKam);
    float fase = 0.5 * hg(dot(V, uSol), 0.4) + 0.5;
    float sol = smoothstep(-0.02, 0.03, uSolH);
    // Toner ud ved kassens kant (ingen kant at se) og helt tæt på (ingen store klatter foran kameraet)
    float kant = 1.0 - smoothstep(0.3, 0.5, length(p - uKam) / uKasse);
    float naer = smoothstep(0.6, 2.0, afst);
    float b = min(1.0, (px * px) / (pxK * pxK)) * kant * naer * uVis;
    vFarve = vec3(0.95, 0.97, 1.0) * uLys * (fase * sol + 0.06) * b;
    if (b <= 0.0005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;

function lavPunkter(attr, n, vertexShader, uniforms) {
  const geo = new THREE.BufferGeometry();
  for (const [navn, [størrelse, data]] of Object.entries(attr)) geo.setAttribute(navn, new THREE.BufferAttribute(data, størrelse));
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); // (bruges ikke, men skal findes)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader: PUNKT_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = 13;
  return p;
}

// st: stedet (STEDER.enceladus), R: månens radius (km), kilder: [øst, nord, højde (m), dybde 0-1] fra JSON'en.
export function lavFontæner({ st, R, kilder }) {
  const rnd = (() => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const gruppe = new THREE.Group(); // i stedets retninger (km), som landskabet (skaleres med månen)
  const nærG = new THREE.Group(); // (flyttes med landskabets højde ved stedet, h0)
  gruppe.add(nærG);
  const fælles = {
    uTid: { value: 0 }, uR: { value: R }, uSolH: { value: 0.3 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uLys: { value: 1 },
    uStyrke: { value: 1 },
  };
  const K = kilder.length;
  // Kilderne i stedets retninger (km) med krumningen trukket fra og lodret op dér
  const P = kilder.map(([ø, no, h, dyb]) => {
    const x = ø / 1000, z = -no / 1000;
    const y = h / 1000 - (x * x + z * z) / (2 * R);
    const op = new THREE.Vector3(x, y + R, z).normalize();
    return { p: [x, y, z], op: op.toArray(), dyb };
  });
  const langs = (i) => {
    const a = P[Math.max(0, i - 1)].p, b = P[Math.min(K - 1, i + 1)].p;
    return new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize();
  };

  // Strålerne: ca. én pr. 1,2 km (hver 9.-15. kilde), styrken efter dybden og lidt forskellig
  const strålePladser = [];
  for (let i = 4 + Math.floor(rnd() * 4); i < K; i += 9 + Math.floor(rnd() * 7)) if (P[i].dyb > 0.3) strålePladser.push(i);
  const søjler = lavSøjler(strålePladser.map((i) => ({ p: P[i].p, op: P[i].op, frø: rnd(), styrke: (0.6 + 0.6 * rnd()) * Math.min(1, P[i].dyb * 1.3) })),
    { H: 6, B0: 0.06, spred: 0.11, fart: ROLIG ? 0.4 : 1.1, lys: 0.6 }, fælles);
  nærG.add(søjler.mesh);

  // Gardinet langs revnen
  const gPos = new Float32Array(K * 2 * 3), gV = new Float32Array(K * 2 * 2), gN = new Float32Array(K * 2 * 3), gD = new Float32Array(K * 2);
  let længde = 0;
  const gInd = [];
  for (let i = 0; i < K; i++) {
    if (i > 0) længde += Math.hypot(P[i].p[0] - P[i - 1].p[0], P[i].p[2] - P[i - 1].p[2]);
    const l = langs(i);
    const nrm = [-l.z, 0, l.x];
    for (let a = 0; a < 2; a++) {
      const j = i * 2 + a;
      gPos.set(P[i].p, j * 3);
      gV.set([længde, a], j * 2);
      gN.set(nrm, j * 3);
      gD[j] = Math.min(1, P[i].dyb * 1.2);
    }
    if (i < K - 1) gInd.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  for (let j = 0; j < K * 2; j++) gV[j * 2] /= længde;
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  gGeo.setAttribute('aV', new THREE.BufferAttribute(gV, 2));
  gGeo.setAttribute('aN', new THREE.BufferAttribute(gN, 3));
  gGeo.setAttribute('aD', new THREE.BufferAttribute(gD, 1));
  gGeo.setIndex(gInd);
  const uG = { ...fælles, uH: { value: 0.9 }, uFart: { value: ROLIG ? 0.3 : 0.8 }, uLysS: { value: 0.08 }, uLaengde: { value: længde }, uSkyggeH: { value: -1e6 }, uVis: { value: 1 } };
  const gardin = new THREE.Mesh(gGeo, new THREE.ShaderMaterial({
    uniforms: uG, vertexShader: GARDIN_VERTEX, fragmentShader: GARDIN_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  gardin.frustumCulled = false;
  gardin.renderOrder = 12;
  nærG.add(gardin);

  // Kornene: små gnister nederst i strålerne (smal kegle, ca. ±6°), der flyver op og toner ud efter 8-16 s (højst ca. 2 km
  // oppe), så man ser bevægelsen uden at himlen fyldes af prikker
  const n = ANTAL().korn;
  const kilde = new Float32Array(n * 3), ret = new Float32Array(n * 3), data = new Float32Array(n * 4);
  const op = new THREE.Vector3(), tværs = new THREE.Vector3(), l = new THREE.Vector3(), v = new THREE.Vector3();
  for (let j = 0; j < n; j++) {
    const stråle = strålePladser.length > 0;
    const i = stråle ? strålePladser[Math.floor(rnd() * strålePladser.length)] : Math.floor(rnd() * K);
    kilde.set(P[i].p, j * 3);
    op.fromArray(P[i].op);
    l.copy(langs(i));
    tværs.crossVectors(op, l).normalize();
    const a1 = (rnd() - 0.5) * 2, a2 = (rnd() - 0.5) * 2;
    v.copy(op).addScaledVector(l, a1 * (stråle ? 0.1 : 0.4)).addScaledVector(tværs, a2 * (stråle ? 0.1 : 0.08)).normalize();
    ret.set([v.x, v.y, v.z], j * 3);
    // Fart (km/s) og liv (s): langsomme nok til at kunne ses stige (0,06-0,2 km/s)
    data.set([0.06 + 0.14 * rnd(), 8 + 8 * rnd(), rnd(), rnd()], j * 4);
  }
  const uK = { ...fælles, uG: { value: 0.1135e-3 }, uMaksPx: { value: MAKS_PX }, uLysK: { value: 0.45 }, uSkyggeH: { value: -1e6 }, uVis: { value: 1 } };
  const korn = lavPunkter({ aKilde: [3, kilde], aRet: [3, ret], aData: [4, data] }, n, KORN_VERTEX, uK);
  nærG.add(korn);

  // ---------- Fra kredsløb: søjler fra alle fire revner ----------
  // Revnerne som lige linjer i et polart kort om sydpolen (km): Damascus fra enden ved ca. 72,6° S, 21° Ø til ca. 77° S,
  // 114° Ø, og de tre andre (Baghdad, Cairo og Alexandria) parallelt med ca. 35 km imellem på den anden side (tegnet efter
  // Porco m.fl. 2006: i gennemsnit 130 km lange og ca. 35 km imellem).
  const pk = (φ, λ) => { const ρ = (90 + φ) * GRAD * R; return [ρ * Math.sin(λ * GRAD), ρ * Math.cos(λ * GRAD)]; };
  const fraPk = ([x, y]) => [-90 + Math.hypot(x, y) / R / GRAD, Math.atan2(x, y) / GRAD];
  const A = pk(-72.6, 21), B = pk(-77, 114);
  const dL = [B[0] - A[0], B[1] - A[1]], lD = Math.hypot(...dL);
  const uL = [dL[0] / lD, dL[1] / lD];
  const nP = [-uL[1], uL[0]];
  const mod = (A[0] * nP[0] + A[1] * nP[1]) < 0 ? 1 : -1; // (mod polen)
  const iStedet = (φ, λ) => {
    const φr = φ * GRAD, λr = λ * GRAD;
    const [ø, no, o] = lokalt(st, [Math.cos(φr) * Math.cos(λr), Math.cos(φr) * Math.sin(λr), Math.sin(φr)]);
    return { p: [ø * R, o * R - R, -no * R], op: [ø, o, -no] };
  };
  const fjernKilder = [];
  for (let k = 0; k < 4; k++) {
    for (let a = 0; a < 7; a++) {
      const t = ((a + 0.3 + 0.4 * rnd()) / 7) * (k === 0 ? lD : 130) + (k === 0 ? 0 : lD / 2 - 65);
      const q = [A[0] + uL[0] * t + nP[0] * mod * k * 35, A[1] + uL[1] * t + nP[1] * mod * k * 35];
      fjernKilder.push({ ...iStedet(...fraPk(q)), frø: rnd(), styrke: 0.6 + 0.5 * rnd() });
    }
  }
  const fjern = lavSøjler(fjernKilder, { N: 16, H: 250, B0: 6, spred: 0.35, fart: ROLIG ? 0.2 : 0.5, lys: 0.06 }, fælles);
  fjern.u.uVis.value = 0;
  gruppe.add(fjern.mesh);

  // ---------- Sneen ----------
  const sn = ANTAL().sne;
  const sP = new Float32Array(sn * 3), sD = new Float32Array(sn * 4);
  for (let j = 0; j < sn; j++) {
    sP.set([rnd(), rnd(), rnd()], j * 3);
    sD.set([0.25 + 0.6 * rnd(), (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.25, 0.006 + 0.012 * rnd()], j * 4);
  }
  const uSne = {
    uTid: fælles.uTid, uKasse: { value: 40 }, uPx: { value: 800 }, uMaksPx: { value: 3.5 }, uLys: { value: 1 }, uVis: { value: 1 },
    uSolH: fælles.uSolH, uKam: { value: new THREE.Vector3() }, uSol: fælles.uSol,
  };
  const sne = lavPunkter({ aPos: [3, sP], aData: [4, sD] }, sn, SNE_VERTEX, uSne);
  gruppe.add(sne);

  let vis = true;
  return {
    gruppe,
    // Landskabets højde ved stedet (m): kilderne står i lagenes højder, og stedet er 0
    sætH0(h) { nærG.position.y = -h / 1000; },
    // Hvert billede: tiden (s), Solens retning (stedets retninger) og højde (radianer), lyset (ganges på), styrken (0-1),
    // hvor højt kameraet er (km), hvor mange skærmpixel en enhed fylder 1 enhed væk, kameraet (km) og k
    opdater({ tid, sol, solH, lys, styrke, højde, px, kamM, k }) {
      fælles.uTid.value = tid;
      fælles.uSol.value.copy(sol);
      fælles.uSolH.value = solH;
      fælles.uLys.value = lys;
      fælles.uStyrke.value = styrke;
      // Skyggen i revnen: I lav sol ligger revnen i skygge op til kanten (stedets højde, 0). Står Solen højere end ca.
      // 27° (tan = 0,5 km / 1 km), er bunden i sol. (I nærG's retninger, som er flyttet med h0)
      const sk = -0.5 * Math.min(1, Math.tan(Math.max(solH, 0)) * 2) - nærG.position.y;
      søjler.u.uSkyggeH.value = sk;
      uG.uSkyggeH.value = sk;
      uK.uSkyggeH.value = sk;
      // Nær ses under ca. 120 km, fjern over ca. 40 km (de glider over i hinanden), sneen kun helt nede
      const vN = vis ? 1 - THREE.MathUtils.smoothstep(højde, 40, 120) : 0;
      const vF = vis ? THREE.MathUtils.smoothstep(højde, 40, 160) : 0;
      søjler.u.uVis.value = uG.uVis.value = uK.uVis.value = vN;
      fjern.u.uVis.value = vF;
      nærG.visible = vN > 0.001;
      fjern.mesh.visible = vF > 0.001;
      uSne.uVis.value = vis ? 1 - THREE.MathUtils.smoothstep(højde, 0.05, 0.2) : 0;
      sne.visible = uSne.uVis.value > 0.001 && k > 0.999;
      uSne.uPx.value = px;
      uSne.uKam.value.set(kamM.x * 1000, kamM.y * 1000, kamM.z * 1000);
      uSne.uLys.value = lys * 0.3;
    },
    get vis() { return vis; },
    set vis(v) { vis = v; },
    test: () => ({ korn: n, sne: sn, stråler: strålePladser.length, fjern: fjernKilder.length, synlig: { nær: nærG.visible, fjern: fjern.mesh.visible, sne: sne.visible }, styrke: fælles.uStyrke.value }),
    stop() {
      for (const m of [søjler.mesh, gardin, korn, fjern.mesh, sne]) { m.geometry.dispose(); m.material.dispose(); }
    },
  };
}
