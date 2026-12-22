// Levende plasma som baggrund (3D-reviewets nr. 3, 22. december 2026): glødende tråde, der bølger, fylder hele billedet
// bag det, delen viser. Bruges af Stjerneovnen (js/fusion.js).
// Støjen regnes én gang til et billede, der kan lægges i fliser (lavStøj), så hver pixel kun slår op i det 2 gange (3 på
// pc) i stedet for at regne støj. Farverne og trådene er tegnet: Se "Ærligt talt" i Stjerneovnens hjælp.

import * as THREE from 'three';

const BAG = 300; // så langt væk ligger plasmaet i dybden: bag alt i ovnen og foran stjernerne (fra 700), som det dækker

// ---------- Støjen ----------
// Støj i et gitter på n × n felter, der gentager sig i kanten, lagt til i kanal k af data (størrelse s × s)
function lægTil(data, s, k, n, styrke, tal) {
  const gitter = Float32Array.from({ length: n * n }, tal);
  const felt = new Uint16Array(s), næste = new Uint16Array(s), vægt = new Float32Array(s);
  for (let i = 0; i < s; i++) {
    const u = (i / s) * n, f = u - Math.floor(u);
    felt[i] = Math.floor(u);
    næste[i] = (felt[i] + 1) % n;
    vægt[i] = f * f * f * (f * (f * 6 - 15) + 10);
  }
  for (let y = 0; y < s; y++) {
    const r0 = felt[y] * n, r1 = næste[y] * n, vy = vægt[y];
    for (let x = 0; x < s; x++) {
      const a = felt[x], b = næste[x], vx = vægt[x];
      const top = gitter[r0 + a] + (gitter[r0 + b] - gitter[r0 + a]) * vx;
      const bund = gitter[r1 + a] + (gitter[r1 + b] - gitter[r1 + a]) * vx;
      data[(y * s + x) * 4 + k] += styrke * (top + (bund - top) * vy);
    }
  }
}

// Fire slags støj i ét billede: r og g bøjer trådene, b bliver til trådene, og a er de store, bløde skyer.
// Eget frø (ikke Math.random), så plasmaet er det samme hver gang.
function lavStøj(s) {
  let frø = 20261222;
  const tal = () => { // mulberry32, fra -1 til 1
    frø = (frø + 0x6d2b79f5) | 0;
    let t = Math.imul(frø ^ (frø >>> 15), 1 | frø);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
  const tæt = new Float32Array(s * s * 4);
  const lag = [[0, [4, 8, 16]], [1, [4, 8, 16]], [2, [5, 10, 20, 40]], [3, [3, 6, 12]]];
  for (const [k, gitre] of lag) gitre.forEach((n, i) => lægTil(tæt, s, k, n, 0.62 * 0.5 ** i, tal));
  const data = new Uint8Array(tæt.length);
  for (let i = 0; i < tæt.length; i++) data[i] = Math.max(0, Math.min(255, 127.5 + 127.5 * tæt[i]));
  const t = new THREE.DataTexture(data, s, s, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// ---------- Plasmaet ----------
// vQ er stedet i billedet målt fra kameraets retning (tangens til vinklen), så midten af ovnen er (0, 0).
const VERTEX = `
  varying vec2 vQ;
  void main() {
    vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
    vQ = v.xy / -v.z;
    vec4 d = projectionMatrix * vec4(0.0, 0.0, -${BAG}.0, 1.0);
    gl_Position = vec4(position.xy, d.z / d.w, 1.0);
  }`;

const FRAGMENT = `
  uniform sampler2D uStoej;
  uniform vec3 uMoerk, uTraad, uKerne;
  uniform vec4 uFlyt;       // xy: det bageste lag, zw: det forreste
  uniform vec2 uDrej;       // cosinus og sinus til kameraets rulning
  uniform float uTid, uLys, uOvn, uNaer;
  uniform vec4 uRing[RINGE]; // midten (xy), radius og styrke
  uniform float uBredde[RINGE];
  varying vec2 vQ;

  // En tråd, hvor støjen krydser midten: 1 på tråden og 0 lidt væk fra den
  float traad(float n, float skarp) { return pow(1.0 - min(1.0, abs(n - 0.5) * 2.0), skarp); }

  void main() {
    vec2 q = vQ;
    // Hvor langt fra ovnens midte (1 = kanten af det område, kernerne er i)? Der er roligst og mørkest i midten.
    float r = length(q) / uOvn;
    float ude = smoothstep(0.35, 1.75, r);
    // En ring fra en fusion skubber trådene udad og lyser dem op
    float ring = 0.0;
    for (int i = 0; i < RINGE; i++) {
      vec2 d = q - uRing[i].xy;
      float l = length(d) + 1e-4;
      float x = (l - uRing[i].z) / uBredde[i];
      float b = uRing[i].w * exp(-x * x);
      ring += b;
      q -= d / l * b * uBredde[i] * 0.6;
    }
    mat2 drej = mat2(uDrej.x, uDrej.y, -uDrej.y, uDrej.x);
    vec2 p = drej * q + uFlyt.xy;
    vec4 blad = texture2D(uStoej, p * 0.42 + uTid * vec2(0.011, -0.008));
    vec2 boej = blad.rg - 0.5;
    float n = texture2D(uStoej, p * 0.95 + boej * 0.75 + uTid * vec2(-0.007, 0.012)).b;
    float t = 0.75 * traad(n, 14.0) + 0.38 * traad(n, 3.0);
    #ifdef TO_LAG
      // Det forreste lag: større og blødere tråde, der flytter sig mindre, når man drejer (det er tættere på ovnen)
      vec2 p2 = drej * q * uNaer + uFlyt.zw;
      float n2 = texture2D(uStoej, p2 * 0.55 - boej.yx * 0.7 + uTid * vec2(0.014, 0.009)).b;
      t = t * 0.8 + 0.5 * traad(n2, 8.0);
    #endif
    float sky = smoothstep(0.25, 0.8, blad.a);
    float kant = 1.0 - 0.45 * smoothstep(1.9, 3.6, r); // lidt mørkere yderst, så billedet samler sig om ovnen
    vec3 c = uMoerk * (0.55 + 0.9 * sky) * mix(0.75, 1.0, ude);
    // Trådens midte er varmest: Farven går fra uMoerk over uTraad til uKerne, som i en flamme
    float s = t * (0.4 + 0.75 * sky) * mix(0.2, 1.0, ude) * kant + ring * (0.12 + 0.75 * t);
    s = min(s, 1.2); // (ellers breder gløden sig som tåge over kernerne)
    c = c * kant + uTraad * s + uKerne * s * s * s;
    gl_FragColor = vec4(c * uLys, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const hjælpQ = new THREE.Quaternion();
const hjælpV = new THREE.Vector3();

/**
 * Plasmaet som en baggrund, der fylder billedet. ovn: radius på det, der skal være ro om i midten.
 * lag: 1 eller 2 (2 på pc). ringe: hvor mange ringe der kan løbe på én gang.
 */
export function lavPlasma({ ovn = 12, lag = 2, ringe = 3, størrelse = 512 } = {}) {
  const uniforms = {
    uStoej: { value: lavStøj(størrelse) },
    uMoerk: { value: new THREE.Color() }, uTraad: { value: new THREE.Color() }, uKerne: { value: new THREE.Color() },
    uFlyt: { value: new THREE.Vector4(0.13, 0.41, 0.67, 0.2) }, uDrej: { value: new THREE.Vector2(1, 0) },
    uTid: { value: 0 }, uLys: { value: 1 }, uOvn: { value: 0.3 }, uNaer: { value: 1 },
    uRing: { value: Array.from({ length: ringe }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uBredde: { value: new Array(ringe).fill(0.1) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, defines: { RINGE: ringe, ...(lag > 1 && { TO_LAG: '' }) },
    depthFunc: THREE.AlwaysDepth, // (dybden skrives, så stjernerne bagved ikke tegnes)
  });
  const geo = new THREE.BufferGeometry(); // én trekant, der dækker hele billedet
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const net = new THREE.Mesh(geo, mat);
  net.frustumCulled = false;
  net.renderOrder = -10; // først af alt

  const løb = Array.from({ length: ringe }, () => ({ pos: new THREE.Vector3(), t: 1, varighed: 1, radius: 0, styrke: 0 }));
  const forrige = new THREE.Quaternion();
  let kendt = false; // kender vi kameraets forrige retning?
  let rul = 0;

  // Kameraet har drejet siden sidst: Trådene står stille i rummet, så de flytter sig den anden vej i billedet
  function følg(kamera) {
    if (kendt) {
      hjælpQ.copy(forrige).invert().multiply(kamera.quaternion);
      const f = hjælpQ.w < 0 ? -2 : 2;
      const x = hjælpQ.x * f, y = hjælpQ.y * f, z = hjælpQ.z * f;
      if (Math.hypot(x, y, z) < 0.6) { // (et spring, fx når skærmen åbnes, tæller ikke)
        const c = Math.cos(rul), s = Math.sin(rul);
        const dx = -y * c - x * s, dy = -y * s + x * c;
        const u = uniforms.uFlyt.value;
        u.set(u.x + dx, u.y + dy, u.z + dx * 0.45, u.w + dy * 0.45);
        rul += z;
        uniforms.uDrej.value.set(Math.cos(rul), Math.sin(rul));
      }
    }
    forrige.copy(kamera.quaternion);
    kendt = true;
  }

  return {
    net,
    /** Skjult tegnes intet, men shaderen bliver lavet, så den er klar, når plasmaet vises (intet ryk) */
    vis(til) { geo.setDrawRange(0, til ? 3 : 0); },
    farver(mørk, tråd, kerne) { uniforms.uMoerk.value.copy(mørk); uniforms.uTraad.value.copy(tråd); uniforms.uKerne.value.copy(kerne); },
    /** Hele plasmaet lyser op (1 = som normalt) */
    lys(styrke) { uniforms.uLys.value = styrke; },
    /** En ring løber ud gennem plasmaet fra pos. radius og varighed: hvor langt og hvor længe (sekunder) */
    ring(pos, { styrke = 0.6, radius = 26, varighed = 1.6 } = {}) {
      // Er de alle i gang, tages den, der er længst fremme, men en svag ring afbryder ikke en kraftig, der lige er startet
      const r = løb.reduce((a, b) => (b.t / b.varighed > a.t / a.varighed ? b : a));
      if (r.t < r.varighed * 0.4 && styrke <= r.styrke) return;
      r.pos.copy(pos);
      Object.assign(r, { t: 0, styrke, radius, varighed });
    },
    /** dt: sekunder til ringene. spilTid: sekunder, trådene bevæger sig (0 = de står stille) */
    opdater(dt, spilTid, kamera) {
      uniforms.uTid.value += spilTid;
      følg(kamera);
      const afstand = Math.max(1, kamera.position.length());
      uniforms.uOvn.value = ovn / afstand;
      uniforms.uNaer.value = (afstand + 30) / 72; // (det forreste lag kommer nærmere, når man zoomer ind)
      løb.forEach((r, i) => {
        r.t = Math.min(r.varighed, r.t + dt);
        const v = uniforms.uRing.value[i];
        const k = r.t / r.varighed;
        if (k >= 1) { v.w = 0; return; }
        hjælpV.copy(r.pos).applyMatrix4(kamera.matrixWorldInverse);
        const z = Math.max(1, -hjælpV.z);
        const ud = 1 - (1 - k) * (1 - k); // hurtigst i starten
        v.set(hjælpV.x / z, hjælpV.y / z, (r.radius * ud) / z, r.styrke * (1 - k) * Math.min(1, k * 12));
        uniforms.uBredde.value[i] = (1.2 + r.radius * 0.11 * ud) / z;
      });
    },
    tilstand: () => ({ tid: uniforms.uTid.value, lys: uniforms.uLys.value, vist: geo.drawRange.count > 0, lag, traad: uniforms.uTraad.value.toArray(), ringe: løb.filter((r) => r.t < r.varighed).length }),
  };
}
