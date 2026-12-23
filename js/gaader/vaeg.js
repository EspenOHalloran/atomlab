// Himlen i gåden "Hvad var der før Big Bang?" (scenen foerbigbang.js, teleskopet og lyset i lys.js): en kugle set indefra,
// der kan være sort, have svag gas, gløde som væggen (det ældste lys) og være en lys tåge. Farven følger temperaturen, og
// pletterne er tegnet og gjort meget tydeligere end de rigtige. Navnene i shaderne har kun ASCII-tegn.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';

// Blød støj i rummet (så mønstret hænger sammen hele vejen rundt om kuglen)
const hash = (x, y, z) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
export function støj3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = x - i, g = y - j, h = z - k;
  const u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10), w = h * h * h * (h * (h * 6 - 15) + 10);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}

// Et lag støj, hvor nettet er drejet skævt og lagt to gange oven i hinanden, så man ikke ser firkanterne
const VEND = [[0.36, 0.48, -0.8, -0.8, 0.6, 0, 0.48, 0.64, 0.6], [0.77, -0.3, 0.56, 0.6, 0.65, -0.47, -0.22, 0.7, 0.68], [0.5, -0.71, 0.5, 0.71, 0, -0.71, 0.5, 0.71, 0.5]];
const lag = (x, y, z, f, v) => {
  const m = VEND[v];
  const a = (m[0] * x + m[1] * y + m[2] * z) * f, b = (m[3] * x + m[4] * y + m[5] * z) * f, c = (m[6] * x + m[7] * y + m[8] * z) * f;
  return 0.5 + 0.62 * (støj3(a + 9.3, b + 5.1, c + 40.7) + støj3(c * 0.93 + 70.5, a * 0.93 + 31.2, b * 0.93 + 3.9) - 1);
};

// Kortet laves én gang: pletterne i rød og store, bløde skyer i grøn (gassen og tågen). Det tager op til et halvt sekund at
// regne, så det laves i små bidder på højst BID ms, mens resten kører. Til det er færdigt, er himlen jævn (uden pletter).
const BID = 7;
let kort = null;
export function vægKort() {
  if (kort) return kort;
  const B = LAV_KVALITET ? 512 : 1024, H = B / 2;
  const d = new Uint8Array(B * H * 4).fill(128);
  const række = (y) => {
    const b = (0.5 - (y + 0.5) / H) * Math.PI;
    const cb = Math.cos(b), Y = -Math.sin(b);
    for (let x = 0; x < B; x++) {
      const l = (x / B) * Math.PI * 2;
      const X = -Math.cos(l) * cb, Z = Math.sin(l) * cb;
      const p = 0.42 * lag(X, Y, Z, 17, 0) + 0.34 * lag(X, Y, Z, 34, 1) + 0.24 * lag(X, Y, Z, 8, 2);
      const s = 0.4 * lag(X, Y, Z, 3.2, 1) + 0.3 * lag(X, Y, Z, 6.5, 2) + 0.18 * lag(X, Y, Z, 13, 0) + 0.12 * lag(X, Y, Z, 27, 1);
      const n = (y * B + x) * 4;
      d[n] = 255 * Math.min(1, Math.max(0, (p - 0.5) * 2.6 + 0.5));
      d[n + 1] = 255 * Math.min(1, Math.max(0, (s - 0.5) * 2.1 + 0.5));
      d[n + 3] = 255;
    }
  };
  let y = 0;
  const videre = () => {
    const start = performance.now();
    while (y < H && performance.now() - start < BID) række(y++);
    if (y < H) setTimeout(videre, 4);
    else kort.needsUpdate = true;
  };
  kort = new THREE.DataTexture(d, B, H);
  kort.wrapS = THREE.RepeatWrapping;
  kort.magFilter = kort.minFilter = THREE.LinearFilter;
  kort.needsUpdate = true;
  setTimeout(videre, 0);
  return kort;
}

// Farven af noget, der gløder ved t tusind grader (kunstnerisk styrke: øjet ser det første røde skær ved ca. 800 K)
export const GLOED = /* glsl */ `
  vec3 gloed(float t) {
    vec3 f = mix(vec3(1.0, 0.07, 0.01), vec3(1.0, 0.2, 0.03), smoothstep(0.7, 1.6, t));
    f = mix(f, vec3(1.0, 0.33, 0.05), smoothstep(1.6, 2.9, t));
    f = mix(f, vec3(1.0, 0.52, 0.16), smoothstep(2.9, 3.7, t));
    return f * pow(smoothstep(0.62, 3.3, t), 1.35);
  }
`;

export function lavHimmel() {
  const uniforms = {
    uKort: { value: vægKort() }, uT: { value: 0 }, uPletter: { value: 1 }, uGas: { value: 0 }, uTaage: { value: 0 }, uHvid: { value: 0 },
    uTid: { value: 0 }, uFarve: { value: 1 }, uLys: { value: 1 }, uAlfa: { value: 1 },
  };
  const m = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 32), new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uKort; uniform float uT, uPletter, uGas, uTaage, uHvid, uTid, uFarve, uLys, uAlfa;
      varying vec2 vUv; varying vec3 vP;
      ${GLOED}
      void main() {
        vec2 k = texture2D(uKort, vUv).rg;
        float plet = (k.r - 0.5) * 2.0;
        vec3 c = vec3(0.0012, 0.0016, 0.004);
        // Tynd gas mellem de foerste stjerner
        c += mix(vec3(0.012, 0.022, 0.075), vec3(0.06, 0.04, 0.1), k.r) * pow(k.g, 2.6) * uGas;
        // Det aeldste lys: lidt varmere og koldere pletter
        c += gloed(uT * (1.0 + 0.2 * plet * uPletter)) * 0.62;
        // Taagen bag vaeggen: lysere, hvidere og i langsom bevaegelse
        float a = texture2D(uKort, vUv * vec2(1.0, 0.9) + vec2(uTid * 0.006, 0.04)).g;
        float b = texture2D(uKort, vUv * vec2(2.0, 1.7) - vec2(uTid * 0.009, 0.1)).g;
        vec3 t = mix(vec3(0.95, 0.47, 0.13), vec3(1.0, 0.7, 0.36), uHvid) * (0.13 + 1.25 * a * b + 0.22 * a) * (1.0 - 0.12 * uHvid);
        c = mix(c, t, uTaage);
        c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, uFarve);
        // Lidt moerkere ud mod kanten, saa man foeler, at man staar inde i det
        c *= mix(0.45, 1.0, smoothstep(0.7, 1.0, -normalize(vP).z));
        gl_FragColor = vec4(c * uLys, uAlfa);
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 0.5; // efter stjernehimlen, som den dækker, og før scenens egne ting
  return { m, u: uniforms };
}
