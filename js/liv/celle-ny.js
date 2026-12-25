// SKITSE af en ny celle (vises kun med ?celle=ny, docs/review-liv.md). Cellen er åbnet, så man ser ind i den som i en geode.
// Fra Blender (billeder/liv/lav_celle.py): netværket om kernen (ER), Golgi og mitokondrierne med deres folder.
// Her: hinden, væsken (lyset bliver svagere, jo længere det går gennem væsken), cellekernen med porer, de tynde rør, trådene med pakkerne,
// ribosomerne og baggrunden. Snittet er et plan (uSnit), så cellen kan åbne sig. Alt er i cellens egne koordinater, radius R.
// Målestok: 1 µm = 2,35 enheder (cellen er 17 µm og kernen 6 µm). Porerne er tegnet ca. 1½ gange for store, ribosomerne 2½, netværkets lag 3
// og cellens hinde ca. 30 gange for tyk (0,23 µm mod 5-10 nm).

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { verden, LAV_KVALITET, ROLIG } from '../scene3d.js';

const R = 20;
const KERNE = new THREE.Vector3(-2, 1, 0);
const R_KERNE = 7;
const SNIT = 4; // som SNIT i lav_celle.py
const HÆLD = 0.30, DREJ = -0.34; // cellen hælder lidt, så man ser, at den er en kugle og ikke en skive
const ÅBN = 2.6; // sekunder om at åbne cellen
const FARVE = {
  væske: 0x14606b, dyb: 0x062c3d, hinde: 0xff7f9c, hindeInde: 0xa83a5e, kerne: 0x8a4dff,
  net: 0x2f93b0, netSnit: 0x86d3e4, golgi: 0xf0961e, golgiSnit: 0xe8bd62, mito: 0xf2571c, folder: 0xb8330e, mitoSnit: 0xf0a566,
  rør: 0x2c86a0, tråd: 0x5fae92, pakke: 0xffc84a, lyso: 0x69c23c, ribosom: 0xc4e9f5,
};
const lin = (f) => new THREE.Color(f);

// Fast tilfældighed, så cellen ser ens ud hver gang
function lavTilfældig(frø) {
  let f = frø;
  return () => { f = (f * 16807) % 2147483647; return f / 2147483647; };
}

const GLSL_STØJ = /* glsl */ `
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float stoj(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }`;
// Hinden bølger langsomt (den samme formel bruges af kanten)
const GLSL_BØLGE = /* glsl */ `
  float bolge(vec3 d, float t) {
    return 0.34 * sin(d.x * 3.1 + d.y * 2.3 + t * 0.35) + 0.26 * sin(d.y * 4.7 - d.z * 3.3 + t * 0.27 + 1.7) + 0.12 * sin(d.z * 9.0 + d.x * 7.0 - t * 0.4);
  }`;
// Det fælles: snittet, væsken og lyset
const GLSL_FÆLLES = /* glsl */ `
  uniform vec3 uKam;
  uniform float uSnit;
  uniform float uOpacitet;
  uniform vec3 uVaeske;
  uniform vec3 uDyb;
  uniform float uTaethed;
  uniform vec3 uLys;
  varying vec3 vLok;
  varying vec3 vN;
  void snit() { if (vLok.z > uSnit) discard; }
  // Hvor langt lyset går gennem væsken: ud til snittet eller hinden, det nærmeste
  float vej(vec3 p, vec3 v) {
    float b = dot(p, v);
    float kugle = -b + sqrt(max(b * b - dot(p, p) + ${(R * R).toFixed(1)}, 0.0));
    float plan = v.z > 0.001 ? max(uSnit - p.z, 0.0) / v.z : 1000.0;
    return min(kugle, plan);
  }
  vec3 vaeske(vec3 farve, vec3 p, vec3 v) {
    float s = 1.0 - exp(-vej(p, v) * uTaethed);
    vec3 tone = mix(uDyb, uVaeske, clamp(0.62 + 0.45 * dot(normalize(p + vec3(0.0, 0.0, 6.0)), uLys) - 0.012 * (uSnit - p.z), 0.0, 1.0));
    return mix(farve, tone, s);
  }
  // Vådt, blødt lys: lampen går lidt rundt om kanten, himlen er kølig, og kanten lyser svagt
  vec3 belys(vec3 farve, vec3 n, vec3 v, float ao, float tynd) {
    float d = dot(n, uLys);
    float lampe = max((d + 0.35) / 1.35, 0.0);
    float igennem = tynd * max((-d + 0.6) / 1.6, 0.0);
    float kant = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 h = normalize(uLys + v);
    float glans = pow(max(dot(n, h), 0.0), 60.0) * 0.55 + pow(max(dot(n, h), 0.0), 12.0) * 0.10;
    vec3 himmel = mix(vec3(0.10, 0.16, 0.26), vec3(0.34, 0.46, 0.52), n.y * 0.5 + 0.5);
    return farve * (lampe * vec3(1.55, 1.42, 1.28) * mix(0.35, 1.0, ao) + himmel * ao + igennem * 0.75) + farve * kant * 0.55 * ao + vec3(1.0, 0.97, 0.92) * glans * ao;
  }`;
const SLUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

export function lavCelleNy() {
  const g = new THREE.Group();
  const tilfældig = lavTilfældig(7);
  const iMellem = (a, b) => a + (b - a) * tilfældig();
  const retning = () => {
    const z = iMellem(-1, 1), a = iMellem(0, Math.PI * 2), r = Math.sqrt(1 - z * z);
    return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), z);
  };
  const U = { // fælles for alle materialerne
    uKam: { value: new THREE.Vector3(0, 0, 60) }, uSnit: { value: SNIT }, uOpacitet: { value: 1 }, uTid: { value: 0 },
    uVaeske: { value: lin(FARVE.væske) }, uDyb: { value: lin(FARVE.dyb) }, uTaethed: { value: 0.095 },
    uLys: { value: new THREE.Vector3(-0.42, 0.68, 0.60).normalize() }, uPix: { value: 900 },
  };
  const mater = [];
  const materiale = (v, f, ekstra = {}, valg = {}) => {
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...ekstra }, vertexShader: v, fragmentShader: f, ...valg });
    m.userData.fast = !valg.transparent;
    mater.push(m);
    return m;
  };

  // ---------- Formerne (Blender og kode) ----------
  // farve: ydersiden, inde: folderne (g i punktets farve), snitfarve: der, hvor formen er skåret over
  const formMat = (farve, inde, snitfarve, { bagt = true, puls = 0 } = {}) => materiale(/* glsl */ `
      uniform float uTid;
      ${bagt ? 'attribute vec4 color;' : ''}
      varying vec3 vLok; varying vec3 vN; varying vec3 vAo;
      void main() {
        vec4 p = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          n = mat3(instanceMatrix) * n;
          ${puls ? `vec3 o = instanceMatrix[3].xyz; p.xyz += ${puls.toFixed(2)} * vec3(sin(uTid * 0.5 + o.x * 3.0), sin(uTid * 0.43 + o.y * 4.0), sin(uTid * 0.37 + o.z * 5.0));` : ''}
        #endif
        vLok = p.xyz; vN = normalize(n);
        vAo = ${bagt ? 'color.rgb' : 'vec3(1.0, 0.0, 0.3)'};
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }`, /* glsl */ `
      ${GLSL_FÆLLES}
      uniform vec3 uFarve; uniform vec3 uInde; uniform vec3 uSnitfarve;
      varying vec3 vAo;
      void main() {
        snit();
        vec3 v = normalize(uKam - vLok);
        vec3 c;
        if (gl_FrontFacing) {
          c = belys(mix(uFarve, uInde, vAo.g), normalize(vN), v, clamp(vAo.r * 1.5, 0.0, 1.0), vAo.b);
          c = vaeske(c, vLok, v);
        } else c = uSnitfarve * 0.72; // skåret over: man ser ind i formen, og den tegnes som en flad snitflade
        gl_FragColor = vec4(c, uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(farve) }, uInde: { value: lin(inde ?? farve) }, uSnitfarve: { value: lin(snitfarve) } }, { side: THREE.DoubleSide });
  const netMat = formMat(FARVE.net, null, FARVE.netSnit);
  const golgiMat = formMat(FARVE.golgi, null, FARVE.golgiSnit);
  const mitoMat = formMat(FARVE.mito, FARVE.folder, FARVE.mitoSnit);
  const beanMat = formMat(FARVE.mito, FARVE.folder, FARVE.mitoSnit, { puls: 0.12 });

  // ---------- Cellekernen: porer (ca. 2.000 på hele kuglen), DNA'et som en tåge og kernelegemet inde i den ----------
  const kerne = new THREE.Group();
  kerne.position.copy(KERNE);
  const kerneMat = materiale(/* glsl */ `
      varying vec3 vLok; varying vec3 vN;
      void main() {
        vN = normalize(normal);
        vLok = position + vec3(${KERNE.toArray().map((x) => x.toFixed(1)).join(', ')});
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`, /* glsl */ `
      ${GLSL_FÆLLES}
      ${GLSL_STØJ}
      uniform float uTid;
      uniform vec3 uFarve;
      // Den nærmeste af N punkter, der ligger jævnt på en kugle (Keinert m.fl. 2015). Giver afstanden og punktets nummer
      const float N_PORER = 2600.0;
      const float FI = 1.61803398875;
      vec4 pore(vec3 p) {
        float k = max(2.0, floor(log2(N_PORER * 6.28318531 * 0.5 * sqrt(5.0) * (1.0 - p.z * p.z)) / log2(FI + 1.0)));
        float Fk = pow(FI, k) / sqrt(5.0);
        vec2 F = vec2(floor(Fk + 0.5), floor(Fk * FI + 0.5));
        vec2 ka = 2.0 * F / N_PORER;
        vec2 kb = 6.28318531 * (fract((F + 1.0) * FI) - (FI - 1.0));
        mat2 iB = mat2(ka.y, -ka.x, kb.y, -kb.x) / (ka.y * kb.x - ka.x * kb.y);
        vec2 c = floor(iB * vec2(atan(p.y, p.x), p.z - 1.0 + 1.0 / N_PORER));
        vec4 bedst = vec4(0.0, 0.0, 0.0, 9.0);
        for (int s = 0; s < 4; s++) {
          vec2 uv = vec2(float(s - 2 * (s / 2)), float(s / 2));
          float id = clamp(dot(F, uv + c), 0.0, N_PORER - 1.0);
          if (fract(sin(id * 12.9898) * 4375.85) < 0.24) continue; // de mangler nogle steder, så de ikke står på rad og række
          float fi = 6.28318531 * fract(id * FI);
          float z = 1.0 - (2.0 * id + 1.0) / N_PORER;
          float r = sqrt(1.0 - z * z);
          vec3 q = vec3(cos(fi) * r, sin(fi) * r, z) - p;
          float d = dot(q, q);
          if (d < bedst.w) bedst = vec4(q, d);
        }
        return bedst;
      }
      void main() {
        vec3 n = normalize(vN);
        vec3 v = normalize(uKam - vLok);
        float set = max(dot(n, v), 0.0);
        // Overfladen: små fordybninger med en ring om
        vec4 q = pore(n.xzy); // (mønstrets poler, hvor porerne står på rækker, vender op og ned)
        q.xyz = q.xzy;
        float d = sqrt(q.w) * ${R_KERNE.toFixed(1)};
        float ring = smoothstep(0.23, 0.17, d) - smoothstep(0.13, 0.07, d);
        float hul = smoothstep(0.13, 0.06, d);
        float bul = stoj(n * 9.0) + 0.5 * stoj(n * 23.0);
        vec3 n2 = normalize(n - normalize(q.xyz + 1e-5) * (smoothstep(0.24, 0.15, d) - smoothstep(0.15, 0.05, d) * 2.0) * 0.35 * step(d, 0.24));
        // Indeni: strålen går ind i kernen, og DNA'et ses som lyse og mørke skyer i tre dybder
        vec3 ind = normalize(-v - n * 0.55);
        vec3 p = n * ${R_KERNE.toFixed(1)};
        float sky = 0.0;
        for (int i = 0; i < 4; i++) {
          vec3 a = p + ind * (0.8 + 1.5 * float(i));
          float s = stoj(a * 0.85 + vec3(0.0, uTid * 0.03, 0.0)) * 0.65 + stoj(a * 2.1) * 0.35;
          sky += smoothstep(0.42, 0.72, s) * (1.0 - 0.2 * float(i));
        }
        sky /= 2.8;
        vec3 inde = mix(uFarve * 0.10, uFarve * vec3(0.95, 0.72, 1.05) * 1.05, sky);
        // Kernelegemet
        vec3 oc = p - vec3(1.6, 1.2, 2.4);
        float b = dot(oc, ind), disk = b * b - dot(oc, oc) + 5.3;
        if (disk > 0.0) {
          float t = -b - sqrt(disk);
          vec3 kn = normalize(oc + ind * t);
          float s = smoothstep(0.0, 1.6, disk);
          vec3 kf = vec3(0.62, 0.10, 0.62) * (0.35 + 0.65 * max(dot(kn, uLys), 0.0)) * (0.8 + 0.4 * stoj(kn * 5.0));
          inde = mix(inde, kf, s * 0.82);
        }
        vec3 skal = belys(uFarve * (0.55 + 0.25 * bul), n2, v, 1.0, 0.0);
        float daek = clamp(0.30 + 0.55 * pow(1.0 - set, 1.6) + ring * 0.30, 0.0, 1.0);
        vec3 c = mix(inde, skal, daek);
        c = mix(c, uFarve * 0.05, hul * 0.75);
        c += uFarve * pow(1.0 - set, 2.6) * 0.95;
        // Kernen er midtpunktet: Den del af den, der stikker op af snittet, er ikke dækket af væske
        c = mix(vaeske(c, vLok, v), c, 0.45);
        gl_FragColor = vec4(c, uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.kerne) } });
  kerne.add(new THREE.Mesh(new THREE.SphereGeometry(R_KERNE, LAV_KVALITET ? 56 : 88, LAV_KVALITET ? 40 : 64), kerneMat));
  g.add(kerne);

  // ---------- Hinden: indersiden som en skål, ydersiden gennemsigtig og kanten med de to lag ----------
  const hindeV = /* glsl */ `
      uniform float uTid;
      varying vec3 vLok; varying vec3 vN; varying float vKant;
      ${GLSL_BØLGE}
      void main() {
        vec3 d = normalize(position);
        float h = bolge(d, uTid);
        vec3 t = normalize(cross(d, abs(d.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0))), b = cross(d, t);
        float ha = bolge(normalize(d + t * 0.02), uTid), hb = bolge(normalize(d + b * 0.02), uTid);
        vec3 p = d * (${R.toFixed(1)} + h);
        vLok = p; vKant = 0.0;
        vN = normalize(d - (t * (ha - h) + b * (hb - h)) / (0.02 * ${R.toFixed(1)}));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`;
  const kugleGeo = new THREE.SphereGeometry(R, LAV_KVALITET ? 72 : 120, LAV_KVALITET ? 48 : 80);
  const skål = new THREE.Mesh(kugleGeo, materiale(hindeV, /* glsl */ `
      ${GLSL_FÆLLES}
      ${GLSL_STØJ}
      uniform vec3 uFarve;
      void main() {
        snit();
        vec3 v = normalize(uKam - vLok);
        vec3 n = -normalize(vN);
        float s = stoj(vLok * 1.1) * 0.6 + stoj(vLok * 3.7) * 0.4;
        vec3 c = belys(uFarve * (0.55 + 0.75 * s), n, v, 0.8, 0.5);
        gl_FragColor = vec4(vaeske(c, vLok, v), uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.hindeInde) } }, { side: THREE.BackSide }));
  g.add(skål);
  const ydre = new THREE.Mesh(kugleGeo, materiale(hindeV, /* glsl */ `
      ${GLSL_FÆLLES}
      ${GLSL_STØJ}
      uniform vec3 uFarve;
      uniform float uAaben;
      void main() {
        float over = vLok.z - uSnit;
        if (over > 0.0) discard;
        vec3 v = normalize(uKam - vLok);
        vec3 n = normalize(vN);
        float set = max(dot(n, v), 0.0);
        float kant = pow(1.0 - set, 2.0);
        float s = stoj(vLok * 1.3) * 0.6 + stoj(vLok * 4.1) * 0.4;
        vec3 c = belys(uFarve * (0.65 + 0.5 * s), n, v, 1.0, 0.4) * (1.0 - 0.35 * kant) + uFarve * kant * 0.22;
        c = min(c, vec3(0.86)); // (en lys kant på én pixel bliver til prikker, der flimrer, med gløden)
        // Mens cellen åbner sig, lyser kanten af hullet
        float glimt = smoothstep(-0.7, 0.0, over) * uAaben;
        c += vec3(1.0, 0.75, 0.6) * glimt * 1.1;
        gl_FragColor = vec4(c, clamp(0.16 + 0.72 * kant + 0.10 * s + glimt, 0.0, 1.0) * uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.hinde) }, uAaben: { value: 0 } }, { transparent: true, depthWrite: false }));
  ydre.renderOrder = 5;
  g.add(ydre);
  // Kanten: et bånd i snittets plan, 0,55 bredt
  const N_K = LAV_KVALITET ? 180 : 320;
  const kp = [], kk = [], ki = [];
  for (let i = 0; i <= N_K; i++) for (let j = 0; j < 2; j++) { const a = (i / N_K) * Math.PI * 2; kp.push(Math.cos(a), Math.sin(a), 0); kk.push(j); }
  for (let i = 0; i < N_K; i++) ki.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const kantGeo = new THREE.BufferGeometry();
  kantGeo.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3));
  kantGeo.setAttribute('kant', new THREE.Float32BufferAttribute(kk, 1));
  kantGeo.setIndex(ki);
  const kant = new THREE.Mesh(kantGeo, materiale(/* glsl */ `
      attribute float kant;
      uniform float uTid; uniform float uSnit;
      varying vec3 vLok; varying vec3 vN; varying float vKant;
      ${GLSL_BØLGE}
      void main() {
        // Hvor hinden skærer planet: tre runder er nok, for bølgerne er små
        float r = sqrt(max(${(R * R).toFixed(1)} - uSnit * uSnit, 0.01));
        for (int i = 0; i < 3; i++) { vec3 d = normalize(vec3(position.xy * r, uSnit)); float k = ${R.toFixed(1)} + bolge(d, uTid); r = sqrt(max(k * k - uSnit * uSnit, 0.01)); }
        vKant = kant;
        vec3 p = vec3(position.xy * (r - 0.55 + 0.62 * kant), uSnit + 0.01);
        vLok = p; vN = vec3(0.0, 0.0, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`, /* glsl */ `
      uniform vec3 uFarve; uniform float uOpacitet;
      varying float vKant; varying vec3 vLok; varying vec3 vN;
      void main() {
        float to = smoothstep(0.0, 0.10, vKant) * smoothstep(0.42, 0.32, vKant) + smoothstep(0.58, 0.68, vKant) * smoothstep(1.0, 0.90, vKant);
        gl_FragColor = vec4(mix(uFarve * 0.42, uFarve * 1.05 + 0.10, to), uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(0xff9db2) } }, { side: THREE.DoubleSide }));
  g.add(kant);

  // ---------- De tynde rør (netværket ude i cellen), trådene og pakkerne ----------
  function rør(kurver, radius, sider, stykker) {
    const pos = [], nor = [], ix = [];
    const p = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
    for (const k of kurver) {
      const start = pos.length / 3;
      for (let i = 0; i <= stykker; i++) {
        k.getPoint(i / stykker, p);
        k.getTangent(i / stykker, t);
        u.set(0.31, 0.87, 0.38).cross(t).normalize();
        w.crossVectors(t, u);
        for (let j = 0; j < sider; j++) {
          const a = (j / sider) * Math.PI * 2;
          const n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
          nor.push(n.x, n.y, n.z);
          pos.push(p.x + n.x * radius, p.y + n.y * radius, p.z + n.z * radius);
        }
      }
      for (let i = 0; i < stykker; i++) for (let j = 0; j < sider; j++) {
        const a = start + i * sider + j, b = start + i * sider + ((j + 1) % sider);
        ix.push(a, b, a + sider, b, b + sider, a + sider);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setIndex(ix);
    return geo;
  }
  const knuder = [];
  for (let i = 0; i < 6000 && knuder.length < (LAV_KVALITET ? 130 : 230); i++) {
    const p = retning().multiplyScalar(iMellem(11.5, 18.7));
    if (p.z > SNIT + 0.5 || p.distanceTo(KERNE) < 9.6 || knuder.some((q) => q.distanceTo(p) < 1.75)) continue;
    knuder.push(p);
  }
  const net = [];
  knuder.forEach((a, i) => {
    const nære = knuder.map((b, j) => [a.distanceTo(b), j]).filter(([d, j]) => j > i && d < 3.5).sort((x, y) => x[0] - y[0]).slice(0, 3);
    for (const [, j] of nære) net.push(new THREE.QuadraticBezierCurve3(a, a.clone().lerp(knuder[j], 0.5).addScaledVector(retning(), 0.75), knuder[j]));
  });
  g.add(new THREE.Mesh(rør(net, 0.17, LAV_KVALITET ? 5 : 6, LAV_KVALITET ? 5 : 7), formMat(FARVE.rør, null, FARVE.netSnit, { bagt: false })));
  const centrum = new THREE.Vector3(3.6, 7.6, 1.2);
  const tråde = [];
  for (let i = 0; i < 400 && tråde.length < (LAV_KVALITET ? 26 : 42); i++) {
    const slut = retning().multiplyScalar(18.9);
    if (slut.z > SNIT - 0.4) continue;
    const midt = centrum.clone().lerp(slut, 0.5);
    const ud = midt.clone().sub(KERNE);
    if (ud.length() < 11) midt.copy(KERNE).addScaledVector(ud.normalize(), 11 + iMellem(0, 2));
    midt.z = Math.min(midt.z, SNIT - 0.6);
    tråde.push(new THREE.QuadraticBezierCurve3(centrum, midt, slut));
  }
  g.add(new THREE.Mesh(rør(tråde, 0.04, 4, 14), formMat(FARVE.tråd, null, FARVE.tråd, { bagt: false })));

  const kugle = new THREE.IcosahedronGeometry(1, LAV_KVALITET ? 2 : 3);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), s3 = new THREE.Vector3();
  function kugler(steder, mat) {
    const m = new THREE.InstancedMesh(kugle, mat, steder.length);
    steder.forEach(([p, r], i) => m.setMatrixAt(i, m4.compose(p, q0, s3.setScalar(r))));
    m.frustumCulled = false;
    g.add(m);
    return m;
  }
  // Pakkerne går ud ad trådene fra Golgi, og lysosomerne (affald og genbrug) ligger spredt
  const pakker = Array.from({ length: LAV_KVALITET ? 34 : 60 }, () => ({ k: tråde[Math.floor(tilfældig() * tråde.length)], t: tilfældig(), v: iMellem(0.02, 0.05) * (tilfældig() < 0.75 ? 1 : -1), r: iMellem(0.17, 0.30) }));
  const pakkeMesh = kugler(pakker.map((p) => [p.k.getPoint(p.t), p.r]), formMat(FARVE.pakke, null, 0xfff3c4, { bagt: false }));
  const lyso = [];
  for (let i = 0; i < 900 && lyso.length < 17; i++) {
    const p = retning().multiplyScalar(iMellem(9, 18));
    if (p.z > SNIT + 0.1 || p.distanceTo(KERNE) < 12 || lyso.some(([q]) => q.distanceTo(p) < 3.4)) continue;
    lyso.push([p, iMellem(0.45, 0.8)]);
  }
  kugler(lyso, formMat(FARVE.lyso, null, 0xd8ffb0, { bagt: false, puls: 0.15 }));

  // ---------- Ribosomerne: små kugler, tegnet som punkter ----------
  const punktMat = materiale(/* glsl */ `
      attribute float r;
      uniform float uPix; uniform float uTid;
      varying vec3 vLok; varying vec3 vN; varying float vLille;
      void main() {
        float ryst = step(0.0, -r);
        vec3 p = position + ryst * 0.10 * vec3(sin(uTid * 1.9 + position.y * 9.0), sin(uTid * 1.6 + position.z * 8.0), sin(uTid * 1.7 + position.x * 7.0));
        vLok = p; vN = vec3(0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float px = 2.0 * abs(r) * uPix / -mv.z;
        vLille = min(px / 1.6, 1.0);
        gl_PointSize = max(px, 1.6);
      }`, /* glsl */ `
      ${GLSL_FÆLLES}
      uniform vec3 uFarve;
      varying float vLille;
      void main() {
        snit();
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        q.y = -q.y;
        float k = dot(q, q);
        if (k > 1.0) discard;
        vec3 v = normalize(uKam - vLok);
        float lys = 0.45 + 0.75 * max(dot(vec3(q, sqrt(1.0 - k)), uLys), 0.0);
        gl_FragColor = vec4(vaeske(uFarve * lys, vLok, v), vLille * uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.ribosom) } }, { transparent: true, depthWrite: false });
  function punkter(steder) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(steder.flatMap(([p]) => [p.x, p.y, p.z]), 3));
    geo.setAttribute('r', new THREE.Float32BufferAttribute(steder.map(([, r]) => r), 1));
    const m = new THREE.Points(geo, punktMat);
    m.frustumCulled = false;
    m.renderOrder = 2;
    g.add(m);
  }
  const frie = [];
  for (let i = 0; i < 20000 && frie.length < (LAV_KVALITET ? 1500 : 3600); i++) {
    const p = retning().multiplyScalar(19 * Math.cbrt(tilfældig()));
    if (p.z < SNIT && p.distanceTo(KERNE) > R_KERNE + 0.3) frie.push([p, -0.085]); // (minus: de ryster)
  }
  punkter(frie);

  // ---------- Baggrunden: væsken uden om cellen med naboceller, der er ude af fokus (i stedet for stjernehimlen) ----------
  // Den tegnes én gang til et lille billede (den er sløret alligevel). Regnet i hver pixel var den det dyreste i hele scenen
  const bagBillede = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping });
  const mal = new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
      ${GLSL_STØJ}
      varying vec2 vUv;
      void main() {
        float la = (vUv.y - 0.5) * 3.14159265, lo = (vUv.x - 0.5) * 6.28318531;
        vec3 d = vec3(cos(la) * sin(lo), sin(la), cos(la) * cos(lo));
        float s = stoj(d * 2.2) * 0.6 + stoj(d * 5.0) * 0.4;
        vec3 c = mix(vec3(0.0018, 0.009, 0.017), vec3(0.008, 0.042, 0.056), clamp(0.5 + 0.55 * d.y, 0.0, 1.0)) * (0.55 + 0.9 * s);
        for (int i = 0; i < 16; i++) {
          float f = float(i);
          float a = f * 2.3999632 + 0.55, h = 0.62 * sin(f * 1.9 + 0.4);
          vec3 m = normalize(vec3(cos(a), h, sin(a)));
          float r = 0.085 + 0.10 * fract(f * 0.618);
          float slor = 0.035 + 0.03 * fract(f * 0.37);
          float e = acos(clamp(dot(d, m), -1.0, 1.0)) * (1.0 + 0.10 * (stoj(d * 7.0 + f) - 0.5));
          float skive = smoothstep(r + slor, r - slor, e);
          float kant = skive * smoothstep(r - slor * 2.6, r, e);
          float ker = smoothstep(r * 0.62, r * 0.12, acos(clamp(dot(d, normalize(m + r * 0.3 * vec3(sin(f * 3.0), cos(f * 5.0), 0.0))), -1.0, 1.0)));
          c += (vec3(0.060, 0.018, 0.030) * kant + vec3(0.004, 0.018, 0.022) * skive + vec3(0.026, 0.012, 0.070) * ker) * (0.55 + 0.45 * fract(f * 0.77));
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  }));
  {
    const { renderer } = verden, før = renderer.getRenderTarget();
    renderer.setRenderTarget(bagBillede);
    mal.render(renderer);
    renderer.setRenderTarget(før);
    mal.material.dispose();
    mal.dispose();
  }
  const bag = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uOpacitet: U.uOpacitet, uBillede: { value: bagBillede.texture } },
    vertexShader: 'varying vec3 vR; void main() { vR = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uOpacitet; uniform sampler2D uBillede;
      varying vec3 vR;
      void main() {
        vec3 d = normalize(vR);
        vec2 uv = vec2(atan(d.x, d.z) / 6.28318531 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        gl_FragColor = vec4(textureLod(uBillede, uv, 0.0).rgb, uOpacitet);
        ${SLUT}
      }`,
    side: THREE.BackSide, depthFunc: THREE.AlwaysDepth, // (dybden skrives, så stjernerne bagved ikke tegnes)
  }));
  bag.renderOrder = -10;
  bag.frustumCulled = false;
  mater.push(bag.material);
  bag.material.userData.fast = true;
  const ude = new THREE.Group();
  ude.add(g, bag);

  // ---------- Hent formerne ----------
  const tilstand = { klar: false, åbnet: 0, trekanter: 0 };
  const mappe = 'billeder/liv/';
  Promise.all([
    new GLTFLoader().loadAsync(`${mappe}celle${LAV_KVALITET ? '-lille' : ''}.glb`),
    fetch(`${mappe}celle.json`).then((s) => s.json()),
  ]).then(([glb, pladser]) => {
    const form = {};
    glb.scene.updateMatrixWorld(true);
    glb.scene.traverse((o) => {
      if (!o.isMesh) return;
      // Punkterne er pakket i 16 bit: gør dem til kommatal, før de flyttes på plads
      const kilde = o.geometry.attributes.position, pos = new Float32Array(kilde.count * 3), p = new THREE.Vector3();
      for (let i = 0; i < kilde.count; i++) p.fromBufferAttribute(kilde, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3);
      o.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      o.geometry.boundingBox = o.geometry.boundingSphere = null;
      form[o.name.replace(/-?lille$/, '')] = o.geometry;
    });
    g.add(new THREE.Mesh(form.net, netMat), new THREE.Mesh(form.golgi, golgiMat));
    for (const navn of ['mito0', 'mito1', 'mito2', 'bean0', 'bean1']) {
      const steder = pladser.mito.filter((x) => x[0] === navn);
      if (!steder.length) continue;
      const m = new THREE.InstancedMesh(form[navn], navn.startsWith('mito') ? mitoMat : beanMat, steder.length);
      steder.forEach(([, x, y, z, a, b, c, d, s], i) => m.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(a, b, c, d), s3.setScalar(s))));
      m.frustumCulled = false;
      g.add(m);
    }
    // Ribosomerne på netværket: tilfældige punkter på overfladen
    const pos = form.net.attributes.position, nor = form.net.attributes.normal, faste = [];
    for (let i = 0; i < (LAV_KVALITET ? 1800 : 4200); i++) {
      const k = Math.floor(tilfældig() * pos.count);
      const n = new THREE.Vector3().fromBufferAttribute(nor, k);
      faste.push([new THREE.Vector3().fromBufferAttribute(pos, k).addScaledVector(n, 0.05), 0.085]);
    }
    punkter(faste);
    sæt(sidst);
    tilstand.klar = true;
  }).catch((fejl) => console.warn('Skitsen af cellen kunne ikke hentes:', fejl));

  let sidst = 0;
  function sæt(a) {
    sidst = a;
    if (a <= 0.005) tilstand.åbnet = ROLIG ? 1 : 0; // næste gang åbner den sig igen
    ude.visible = a > 0.005;
    U.uOpacitet.value = a;
    for (const m of mater) if (m.userData.fast) m.transparent = a < 0.995;
  }
  // Cellen vender åbningen mod kameraet, når den kommer frem, og svajer lidt. Man kan selv gå rundt om den
  let vender = false;
  g.onBeforeRender = () => {};
  kerne.children[0].onBeforeRender = (renderer, _s, kamera) => {
    U.uKam.value.copy(kamera.position);
    g.worldToLocal(U.uKam.value);
    U.uPix.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
  };
  const q1 = new THREE.Quaternion();
  const lys = new THREE.Vector3();
  return {
    gruppe: ude, radius: R, mål: kerne, målRadius: R_KERNE,
    sætSynlighed(a) {
      if (sidst <= 0.005 && a > 0.005) vender = true;
      sæt(a);
    },
    opdater(dt) {
      const tid = (U.uTid.value += dt);
      if (vender) {
        vender = false;
        const k = verden.kamera.position;
        g.userData.grund = Math.atan2(k.x, k.z);
      }
      g.rotation.set(HÆLD, (g.userData.grund ?? 0) + DREJ + 0.16 * Math.sin(tid * 0.16), 0, 'YXZ');
      g.updateMatrixWorld();
      // Lyset kommer altid fra øverst til venstre for den, der ser
      U.uLys.value.copy(lys.set(-0.42, 0.68, 0.60).normalize().applyQuaternion(verden.kamera.quaternion).applyQuaternion(q1.setFromRotationMatrix(g.matrixWorld).invert()));
      if (tilstand.klar && !tilstand.hold) tilstand.åbnet = Math.min(1, tilstand.åbnet + dt / ÅBN);
      const t = tilstand.åbnet, blød = t * t * (3 - 2 * t);
      U.uSnit.value = R + 1 + (SNIT - R - 1) * blød;
      ydre.material.uniforms.uAaben.value = t > 0 && t < 1 ? Math.min(1, (1 - t) * 4) : 0;
      kant.visible = blød > 0.12;
      pakker.forEach((p, i) => {
        p.t = (p.t + p.v * dt + 1) % 1;
        pakkeMesh.setMatrixAt(i, m4.compose(p.k.getPoint(p.t, s3), q0, new THREE.Vector3().setScalar(p.r)));
      });
      pakkeMesh.instanceMatrix.needsUpdate = true;
    },
    tilstand: () => ({ ...tilstand }),
    åbn: (t, hold = false) => { tilstand.åbnet = t; tilstand.hold = hold; }, // (hold: bliv stående, til billeder)
    U, dele: { g, bag, kerne, ydre, skål },
  };
}
