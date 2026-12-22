// Solens korona og buerne af gas ved kanten (3D-reviewets nr. 2, 22. december 2026). Bruges af js/kosmos/solen.js.
// Begge dele er børn af Solens kugle, så de drejer med overfladen. Støjen regnes én gang til et lille billede (kort over
// kuglen), så hver pixel kun slår op i det. Lyset er sat, så koronaen ikke er lysere end Solens kant og ikke når grænsen
// for gløden (0,74). Med hvid: true er koronaen hvid, som man ser den under en formørkelse (js/lys/solkant.js). I virkeligheden er den ca. en million gange svagere end skiven (se "Ærligt talt" i solen.js).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';

const UD = 3.4; // koronaen tegnes ud til så mange solradier
const FART = ROLIG ? 0.25 : 1; // "reducer bevægelse"
export const BUE_SEKUNDER = Math.round(20 / FART); // hvor længe en bue lever (ca., til teksten)

// ---------- Støjen ----------
// Et kort over kuglen (længde × bredde) med fire slags støj, regnet i 3D, så der ingen samling er, heller ikke ved polerne:
// r og a er store områder (hvor strålerne er lange), g er stråler og b tynde stråler.
let støj = null;
function lavStøj() {
  if (støj) return støj;
  const B = LAV_KVALITET ? 256 : 640, H = B / 2, N = 32;
  let frø = 20261222;
  const tal = Float32Array.from({ length: N * N * N }, () => { // mulberry32, 0 til 1
    frø = (frø + 0x6d2b79f5) | 0;
    let t = Math.imul(frø ^ (frø >>> 15), 1 | frø);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  });
  const M = N - 1;
  const værdi = (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    let u = x - i, v = y - j, w = z - k;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const a = i & M, a1 = (i + 1) & M, b = (j & M) * N, b1 = ((j + 1) & M) * N, c = (k & M) * N * N, c1 = ((k + 1) & M) * N * N;
    const n00 = tal[a + b + c] + (tal[a1 + b + c] - tal[a + b + c]) * u, n10 = tal[a + b1 + c] + (tal[a1 + b1 + c] - tal[a + b1 + c]) * u;
    const n01 = tal[a + b + c1] + (tal[a1 + b + c1] - tal[a + b + c1]) * u, n11 = tal[a + b1 + c1] + (tal[a1 + b1 + c1] - tal[a + b1 + c1]) * u;
    const n0 = n00 + (n10 - n00) * v, n1 = n01 + (n11 - n01) * v;
    return n0 + (n1 - n0) * w;
  };
  // [frekvens, vægt] for hver kanal
  const LAG = [[[2.6, 0.65], [5.3, 0.35]], [[8, 0.6], [16.5, 0.4]], LAV_KVALITET ? [] : [[27, 0.6], [51, 0.4]], [[3.4, 0.65], [7.1, 0.35]]];
  const data = new Uint8Array(B * H * 4);
  for (let y = 0, p = 0; y < H; y++) {
    const b = ((y + 0.5) / H - 0.5) * Math.PI, cb = Math.cos(b), sb = Math.sin(b);
    for (let x = 0; x < B; x++) {
      const l = ((x + 0.5) / B) * 2 * Math.PI, X = cb * Math.cos(l), Z = cb * Math.sin(l);
      for (let k = 0; k < 4; k++, p++) {
        let s = 0;
        for (const [f, vægt] of LAG[k]) s += vægt * værdi(X * f + 40 + k * 7, sb * f + 40, Z * f + 40);
        data[p] = Math.max(0, Math.min(255, 127.5 + (s - 0.5) * 420)); // (mere kontrast)
      }
    }
  }
  støj = new THREE.DataTexture(data, B, H, THREE.RGBAFormat);
  støj.wrapS = THREE.RepeatWrapping;
  støj.minFilter = støj.magFilter = THREE.LinearFilter;
  støj.needsUpdate = true;
  return støj;
}

// ---------- Koronaen ----------
// En flade gennem Solens midte, der altid vender mod kameraet. Kuglen dækker for den inde på skiven. For hver pixel
// findes det punkt på synslinjen, der er tættest på Solens midte. Retningen dertil bestemmer strålen, så strålerne sidder
// fast på Solen og skifter, når man drejer.
const KORONA_VERTEX = `
  varying vec3 vP;
  varying vec3 vKam;
  void main() {
    vec3 midt = modelViewMatrix[3].xyz;
    vec3 ud = vec3(position.xy, 0.0);
    mat3 m = mat3(modelViewMatrix);
    vP = ud * m;       // (ganget fra venstre: den omvendte drejning) i Solens egne retninger
    vKam = -midt * m;
    gl_Position = projectionMatrix * vec4(midt + ud, 1.0);
  }`;
const KORONA_FRAGMENT = `
  uniform sampler2D uStoej;
  uniform float uTid, uR, uStyrke;
  varying vec3 vP;
  varying vec3 vKam;

  // Lyset fra et punkt i retningen n, x solradier over kanten. x: det brede lys, y: strålerne
  vec2 straale(vec3 n, float x) {
    vec2 u = vec2(atan(n.z, n.x) * 0.15915494, asin(clamp(n.y, -1.0, 1.0)) * 0.31830989 + 0.5);
    float r = texture2D(uStoej, u + vec2(uTid * 0.0011, 0.0)).r;
    vec4 b = texture2D(uStoej, u + vec2(0.31 - uTid * 0.0017 + 0.02 * x * (r - 0.5), 0.0));
    float stor = smoothstep(0.25, 0.95, 0.5 * (r + b.a));
    // Længden: korte ved polerne og længst i bælterne nær ækvator
    float lang = mix(0.12, 0.85, stor * stor) * mix(1.0, 0.6, n.y * n.y);
    float fin = b.g;
    #ifdef FIN
      fin = 0.6 * fin + 0.4 * texture2D(uStoej, u + vec2(uTid * 0.0006, 0.0)).b;
    #endif
    // Gas, der strømmer udad: svage bølger langs strålen
    float puls = texture2D(uStoej, vec2(u.x * 2.0 + x * 0.05, 0.5 + 0.35 * sin(x * 2.2 - uTid * 0.16 + r * 6.0))).g;
    float skarp = smoothstep(0.0, 0.5, x); // strålerne skiller sig ud længere fra kanten
    float s = exp(-x / lang) * mix(0.7 + 0.6 * fin, 0.08 + 2.3 * fin * fin, skarp) * (0.8 + 0.4 * puls);
    return vec2(exp(-x / 0.10), s);
  }

  void main() {
    vec3 rd = normalize(vP - vKam);
    vec3 P = vKam - rd * dot(vKam, rd);
    float b = length(P);
    float x = max(b / uR - 1.0, 0.0);
    vec3 n = P / b;
    vec2 l = straale(n, x);
    #ifdef DYB
      // To punkter mere på synslinjen, foran og bagved: Strålerne overlapper, og billedet får dybde, når man drejer
      float x2 = (x + 1.0) * 1.2207 - 1.0;
      l.y = 0.62 * l.y + 0.7 * (straale(normalize(n + rd * 0.7), x2).y + straale(normalize(n - rd * 0.7), x2).y);
    #endif
    float kant = 1.0 - smoothstep(1.3, UDE - 1.0, x);
    vec3 c = vec3(0.30, 0.105, 0.018) * l.x + mix(vec3(0.20, 0.095, 0.032), vec3(0.17, 0.125, 0.082), smoothstep(0.0, 0.45, x)) * l.y;
    #ifdef HVID
      c = vec3(0.80, 0.88, 1.0) * dot(c, vec3(0.62)) * mix(0.34, 1.0, smoothstep(0.0, 0.3, x)); // (svagere helt inde, så de røde flammer ses)
    #endif
    // Lidt korn, så de svage overgange ikke bliver til striber
    float korn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor = vec4(c * kant * uStyrke * (0.96 + 0.08 * korn), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Koronaen om en kugle med denne radius. Læg net ind i kuglen. */
export function lavKorona(radius, { hvid = false } = {}) {
  const uniforms = { uStoej: { value: lavStøj() }, uTid: { value: 0 }, uR: { value: radius }, uStyrke: { value: 1 } };
  const net = new THREE.Mesh(new THREE.PlaneGeometry(2 * UD * radius, 2 * UD * radius), new THREE.ShaderMaterial({
    name: 'korona', uniforms, vertexShader: KORONA_VERTEX, fragmentShader: KORONA_FRAGMENT,
    defines: { UDE: UD.toFixed(2), ...(LAV_KVALITET ? {} : { FIN: '', DYB: '' }), ...(hvid ? { HVID: '' } : {}) },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  net.frustumCulled = false; // (fladen drejes i shaderen)
  return {
    net,
    sætTid(t) { uniforms.uTid.value = t * FART; },
    styrke(s) { uniforms.uStyrke.value = s; },
    tilstand: () => ({ vist: net.visible, lag: LAV_KVALITET ? 1 : 3, tid: uniforms.uTid.value, styrke: uniforms.uStyrke.value }),
  };
}

// ---------- Buerne ----------
// Hver bue er et reb af glødende tråde, der snor sig om hinanden og står med begge fødder på Solen. Trådene er smalle
// bånd, der vender mod kameraet. Et liv: Gassen skyder op fra den ene fod og over til den anden, buen vokser, svajer lidt,
// og til sidst brister den på toppen, og gassen falder ned i begge fødder.
const TRÅDE = 26;
const LED = 56;
const BUE_VERTEX = `
  attribute vec4 aTal; // fire tilfældige tal for hver tråd
  uniform vec3 uOp, uLangs, uTvaers;
  uniform float uR, uHalv, uHoejde, uTyk, uVrid, uHaeld, uTid;
  varying float vS, vSide, vB, vBred;
  varying vec4 vTal;
  vec3 sted(float s) {
    float v = s * 3.14159265;
    float si = sin(v), co = cos(v);
    float ude = step(0.88, aTal.w); // et par løse tråde går uden om rebet
    float x = -uHalv * (0.82 + 0.36 * aTal.x) * co * (1.0 + 0.22 * si * si) + uHaeld * uHoejde * si * si;
    float y = uHoejde * (0.74 + 0.26 * aTal.y + 0.2 * ude) * pow(si, 0.9);
    float om = aTal.z * 6.2831853 + uVrid * v + uTid * 0.35;
    float tyk = uTyk * (0.4 + 0.6 * si) * (0.25 + 0.75 * aTal.y + 0.5 * ude);
    x += sin(om) * tyk * 0.55 * co;
    y += sin(om) * tyk * 0.8 * si;
    float z = cos(om) * tyk + uHoejde * 0.06 * sin(uTid * 0.7 + aTal.x * 2.0) * si;
    return uOp * (sqrt(max(uR * uR - x * x - z * z, 0.0)) + y) + uLangs * x + uTvaers * z;
  }
  void main() {
    vS = position.x;
    vSide = position.y;
    vTal = aTal;
    vec3 a = sted(vS);
    vec3 p = (modelViewMatrix * vec4(a, 1.0)).xyz;
    vec3 q = (modelViewMatrix * vec4(sted(vS + 0.01), 1.0)).xyz;
    vec3 side = normalize(cross(q - p, p));
    vBred = 1.0 - step(0.3, aTal.w); // hver tredje tråd er bred og svag, så rebet får en blød krop
    float bred = uTyk * mix(0.09 + 0.1 * aTal.x, 0.75, vBred) * (0.6 + 0.4 * sin(vS * 3.14159265));
    bred = max(bred, -p.z * 0.004 / projectionMatrix[1][1]); // aldrig under ca. et par pixel, så trådene ikke flimrer
    // Synslinjens mindste afstand til Solens midte: Under radius er buen foran skiven
    vec3 kam = -modelViewMatrix[3].xyz * mat3(modelViewMatrix);
    vec3 rd = normalize(a - kam);
    vB = length(kam - rd * dot(kam, rd)) / uR;
    gl_Position = projectionMatrix * vec4(p + side * vSide * bred, 1.0);
  }`;
const BUE_FRAGMENT = `
  uniform sampler2D uStoej;
  uniform float uTid, uFyld, uToem, uFald, uLys;
  varying float vS, vSide, vB, vBred;
  varying vec4 vTal;
  void main() {
    float midt = abs(vS - 0.5) * 2.0; // 0 på toppen, 1 ved fødderne
    float r = 0.3 + 0.4 * vTal.x;
    // Klumper af gas: Først løber de fra den ene fod til den anden, og til sidst falder de fra toppen ned i begge
    float op = texture2D(uStoej, vec2(vS * 0.3 - uTid * 0.035 + vTal.y, r)).g;
    float ned = texture2D(uStoej, vec2(midt * 0.17 - uFald * 0.3 + vTal.y, r)).g;
    float n = smoothstep(0.25, 0.8, mix(op, ned, smoothstep(0.0, 0.08, uFald)));
    float vis = smoothstep(0.0, 0.14, uFyld * 1.2 - vS - 0.06 * vTal.z) * smoothstep(-0.12, 0.12, midt - uToem - 0.25 * (vTal.z - 0.5) * step(0.001, uFald));
    float tvaers = exp(-vSide * vSide * 3.5) * (1.0 - vSide * vSide);
    float lys = tvaers * mix(0.12 + 0.8 * n * n, 0.05 + 0.13 * n, vBred) * vis * (0.65 + 0.35 * midt) * uLys;
    lys *= smoothstep(0.985, 1.004, vB); // foran skiven ses de ikke (dér er Solen meget lysere)
    vec3 c = mix(vec3(0.85, 0.12, 0.02), vec3(1.1, 0.36, 0.08), n * tvaers);
    gl_FragColor = vec4(c * lys, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const blød = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);

/** Buerne om en kugle med denne radius. Læg gruppe ind i kuglen, og kald opdater hvert billede. */
export function lavBuer(kugle, radius, antal = 3) {
  const plads = new Float32Array(TRÅDE * (LED + 1) * 2 * 3), tal = new Float32Array(TRÅDE * (LED + 1) * 2 * 4), index = [];
  let i = 0;
  for (let t = 0; t < TRÅDE; t++) {
    const fire = [Math.random(), Math.random(), (t + Math.random() * 0.6) / TRÅDE, (t * 0.618) % 1];
    for (let l = 0; l <= LED; l++) for (const side of [-1, 1]) {
      plads.set([l / LED, side, 0], i * 3);
      tal.set(fire, i * 4);
      if (l < LED && side < 0) index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
      i++;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(plads, 3));
  geo.setAttribute('aTal', new THREE.BufferAttribute(tal, 4));
  geo.setIndex(index);

  const gruppe = new THREE.Group();
  const buer = Array.from({ length: antal }, (_, nr) => {
    const uniforms = {
      uStoej: { value: lavStøj() }, uR: { value: radius }, uOp: { value: new THREE.Vector3(1, 0, 0) },
      uLangs: { value: new THREE.Vector3(0, 1, 0) }, uTvaers: { value: new THREE.Vector3(0, 0, 1) },
    };
    for (const u of ['uHalv', 'uHoejde', 'uTyk', 'uVrid', 'uHaeld', 'uTid', 'uFyld', 'uToem', 'uFald', 'uLys']) uniforms[u] = { value: 0 };
    const net = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      name: 'solbue', uniforms, vertexShader: BUE_VERTEX, fragmentShader: BUE_FRAGMENT,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }));
    net.frustumCulled = false;
    gruppe.add(net);
    return { net, u: uniforms, t: 0, liv: 0, vent: 0.4 + nr * 4.5, højde: 0 };
  });

  // Retningen til kameraet i Solens egne retninger, og hvor hurtigt den drejer (kameraet og Solen drejer begge)
  const mod = new THREE.Vector3(0, 0, 1), fart = new THREE.Vector3();
  let kendt = false;
  let fri = null; // et sted i rummet, buerne holder sig fra (den lille Jord)
  const frit = new THREE.Vector3();

  // En ny bue: Den vælger et sted, der er ved kanten midt i dens liv, og som er langt fra de andre (og fra Jorden)
  function start(b) {
    b.t = 0;
    b.liv = 17 + Math.random() * 7;
    b.højde = radius * (0.2 + 0.16 * Math.random());
    const drej = Math.min(0.6, fart.length() * b.liv * 0.45);
    _v.copy(mod);
    if (fart.lengthSq() > 1e-8) _v.applyAxisAngle(_w.copy(fart).normalize(), drej);
    _e1.crossVectors(_y, _v).normalize();
    _e2.crossVectors(_v, _e1);
    let bedst = -2;
    for (let k = 0; k < 10; k++) {
      const ψ = Math.random() * 2 * Math.PI;
      _w.copy(_e1).multiplyScalar(Math.cos(ψ)).addScaledVector(_e2, Math.sin(ψ));
      const nærmest = Math.max(fri ? frit.dot(_w) : -1, ...buer.filter((a) => a !== b && a.liv).map((a) => a.u.uOp.value.dot(_w)));
      if (-nærmest > bedst) { bedst = -nærmest; b.u.uOp.value.copy(_w); }
    }
    // Fødderne står langs kanten, drejet lidt, så buen ses skråt og får dybde
    const op = b.u.uOp.value;
    b.u.uLangs.value.crossVectors(_v, op).applyAxisAngle(op, (Math.random() < 0.5 ? -1 : 1) * (0.25 + 0.5 * Math.random())).normalize();
    b.u.uTvaers.value.crossVectors(b.u.uLangs.value, op);
    b.u.uHalv.value = b.højde * (0.55 + 0.35 * Math.random());
    b.u.uTyk.value = b.højde * (0.14 + 0.07 * Math.random());
    b.u.uVrid.value = (Math.random() < 0.5 ? -1 : 1) * (0.9 + 1.1 * Math.random());
    b.u.uHaeld.value = Math.random() - 0.5; // hælder lidt til den ene side
  }

  function tegn(b, tid) {
    const k = b.liv ? b.t / b.liv : 0, u = b.u;
    const vokser = 1 - (1 - blød(0, 0.45, k)) ** 1.6;
    const fald = Math.max(0, (k - 0.62) / 0.38);
    u.uTid.value = tid + b.liv * 10;
    u.uHoejde.value = b.højde * (0.12 + 0.88 * vokser) * (1 - 0.3 * fald * fald);
    u.uFyld.value = blød(0, 0.3, k) * 1.1;
    u.uFald.value = fald * (0.6 + 1.6 * fald); // hurtigere og hurtigere, som noget, der falder
    u.uToem.value = -0.35 + 1.5 * fald ** 1.4;
    u.uLys.value = blød(0, 0.06, k) * (1 - blød(0.93, 1, k));
    b.net.visible = b.liv > 0;
  }

  return {
    gruppe,
    /** Buerne holder sig fra dette sted i rummet (null = intet sted) */
    holdFri(sted) { fri = sted; },
    opdater(dt, tid, kamera) {
      dt *= FART;
      if (kamera && dt > 0) {
        kugle.worldToLocal(_v.copy(kamera.position)).normalize();
        // (et spring, eller når man selv trækker, tæller ikke med i farten)
        if (kendt) { _w.crossVectors(mod, _v).divideScalar(dt); if (_w.length() < 0.15) fart.lerp(_w, Math.min(1, dt * 2)); }
        mod.copy(_v);
        kendt = true;
      }
      if (fri) kugle.worldToLocal(frit.copy(fri)).normalize();
      for (const b of buer) {
        if (!b.liv) {
          b.vent -= dt;
          if (b.vent <= 0) start(b);
        } else {
          // Er buen drejet langt væk fra kanten (eller hen til Jorden), skynder den sig at blive færdig
          b.t += dt * (Math.abs(b.u.uOp.value.dot(mod)) > 0.62 || (fri && frit.dot(b.u.uOp.value) > 0.8) ? 4 : 1);
          if (b.t >= b.liv) { b.liv = 0; b.vent = 0.5 + Math.random() * 2; }
        }
        tegn(b, tid * FART);
      }
    },
    // Kun til tests: hvor langt hver bue er i sit liv, højden i solradier og vinklen til kanten (grader)
    tilstand: () => buer.filter((b) => b.liv).map((b) => ({ k: b.t / b.liv, højde: b.u.uHoejde.value / radius, fraKanten: 90 - (Math.acos(b.u.uOp.value.dot(mod)) * 180) / Math.PI })),
    // Kun til tests: foden af den højeste bue i verdens retninger
    sted: () => { const b = buer.filter((x) => x.liv).sort((x, y) => y.u.uHoejde.value - x.u.uHoejde.value)[0]; return b ? kugle.localToWorld(b.u.uOp.value.clone().multiplyScalar(radius)).toArray() : null; },
  };
}
