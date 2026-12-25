// Cellen i Liv (docs/review-liv.md). Den er åbnet, så man ser ind i den som i en geode. Hentes af js/liv/cellen.js, der også har den gamle
// celle som nødløsning.
// Fra Blender (billeder/liv/lav_celle.py): netværket om kernen (ER), Golgi og mitokondrierne med deres folder.
// Her: hinden, væsken (lyset bliver svagere, jo længere det går gennem væsken), cellekernen med porer, de tynde rør, trådene med pakkerne,
// ribosomerne og baggrunden. Snittet er et plan (uSnit), så cellen kan åbne sig. Alt er i cellens egne koordinater, radius R.
// Målestok: 1 µm = 2,35 enheder (cellen er 17 µm og kernen 6 µm). Porerne er tegnet ca. 1½ gange for store, ribosomerne 2½, netværkets lag 3
// og cellens hinde ca. 30 gange for tyk (0,23 µm mod 5-10 nm).
// Let nok til en tablet (målt med tests/vaerktoejer/liv-tid.mjs): Støjen er ét opslag i et lille 3D-billede i stedet for at blive regnet i
// hver pixel, det, der ligger under snittet, har ingen discard og ingen bagsider, og trekanter over snittet tegnes ikke, når cellen er åben.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { verden, LAV_KVALITET, ROLIG } from '../scene3d.js';
import { hentBlob } from '../hentning.js';
import { visHimmel } from '../stjernehimmel.js';

const R = 20;
const KERNE = new THREE.Vector3(-2, 1, 0);
const R_KERNE = 7;
const SNIT = 4; // som SNIT i lav_celle.py
const HÆLD = 0.30, DREJ = -0.34; // cellen hælder lidt, så man ser, at den er en kugle og ikke en skive
const PAKKEFART = [1.9, 3.3]; // enheder i sekundet = 0,8-1,4 µm/s, som i en levende celle (docs/fakta-liv/cellen.md)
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

// Støjen: tilfældige tal i et gitter på 32 × 32 × 32, der gentager sig. Grafikkortet blander selv de otte nærmeste tal, så den koster ét opslag
const GITTER = 32;
function lavStøj() {
  const tilfældig = lavTilfældig(29);
  const t = new THREE.Data3DTexture(Uint8Array.from({ length: GITTER ** 3 }, () => Math.floor(tilfældig() * 256)), GITTER, GITTER, GITTER);
  t.format = THREE.RedFormat;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
const GLSL_STØJ = /* glsl */ `
  uniform highp sampler3D uStoj;
  float stoj(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    return texture(uStoj, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${GITTER.toFixed(1)}).r;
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
    float kant = 1.0 - max(dot(n, v), 0.0);
    kant *= kant * kant;
    vec3 h = normalize(uLys + v);
    float glans = pow(max(dot(n, h), 0.0), 60.0) * 0.55 + pow(max(dot(n, h), 0.0), 12.0) * 0.10;
    vec3 himmel = mix(vec3(0.10, 0.16, 0.26), vec3(0.34, 0.46, 0.52), n.y * 0.5 + 0.5);
    return farve * (lampe * vec3(1.55, 1.42, 1.28) * mix(0.35, 1.0, ao) + himmel * ao + igennem * 0.75) + farve * kant * 0.55 * ao + vec3(1.0, 0.97, 0.92) * glans * ao;
  }`;
const SLUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

// Henter formerne og bygger cellen. Den svarer med en tegning som de andre i Liv ({ gruppe, radius, sætSynlighed, opdater … })
export async function hentCelle() {
  const mappe = 'billeder/liv/';
  const [glb, pladser] = await Promise.all([
    hentBlob(`${mappe}celle${LAV_KVALITET ? '-lille' : ''}.glb`).then((b) => b.arrayBuffer()).then((b) => new GLTFLoader().parseAsync(b, mappe)),
    hentBlob(`${mappe}celle.json`).then((b) => b.text()).then(JSON.parse),
  ]);
  return lavCelle(glb, pladser);
}

function lavCelle(glb, pladser) {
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
    uLys: { value: new THREE.Vector3(-0.42, 0.68, 0.60).normalize() }, uPix: { value: 900 }, uStoj: { value: lavStøj() },
  };
  const mater = [];
  const materiale = (v, f, ekstra = {}, valg = {}) => {
    // Alt står i den gennemsigtige liste hele tiden og skifter kun blanding (sæt). Skiftede transparent, skulle hver shader laves to gange
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...ekstra }, vertexShader: v, fragmentShader: f, ...valg, transparent: true });
    m.userData.fast = !valg.transparent;
    mater.push(m);
    return m;
  };

  // ---------- Formerne (Blender og kode) ----------
  // farve: ydersiden, inde: folderne (g i punktets farve), snitfarve: der, hvor formen er skåret over
  // skåret: falsk til det, der ligger helt under snittet (det har hverken discard eller bagsider)
  const formMat = (farve, inde, snitfarve, { bagt = true, puls = 0, skåret = true } = {}) => materiale(/* glsl */ `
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
        ${skåret ? 'snit();' : ''}
        vec3 v = normalize(uKam - vLok);
        vec3 c;
        if (${skåret ? 'gl_FrontFacing' : 'true'}) {
          c = belys(mix(uFarve, uInde, vAo.g), normalize(vN), v, clamp(vAo.r * 1.5, 0.0, 1.0), vAo.b);
          c = vaeske(c, vLok, v);
        } else c = uSnitfarve * 0.72; // skåret over: man ser ind i formen, og den tegnes som en flad snitflade
        gl_FragColor = vec4(c, uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(farve) }, uInde: { value: lin(inde ?? farve) }, uSnitfarve: { value: lin(snitfarve) } }, { side: skåret ? THREE.DoubleSide : THREE.FrontSide });
  const netMat = formMat(FARVE.net, null, FARVE.netSnit);
  const golgiMat = formMat(FARVE.golgi, null, FARVE.golgiSnit);
  const mitoMat = formMat(FARVE.mito, FARVE.folder, FARVE.mitoSnit);
  const beanMat = formMat(FARVE.mito, FARVE.folder, FARVE.mitoSnit, { puls: 0.12, skåret: false });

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
        const int DYBDER = ${LAV_KVALITET ? 3 : 4};
        for (int i = 0; i < DYBDER; i++) {
          vec3 a = p + ind * (0.8 + ${LAV_KVALITET ? '2.0' : '1.5'} * float(i));
          float s = stoj(a * 0.85 + vec3(0.0, uTid * 0.03, 0.0)) * 0.65 + stoj(a * 2.1) * 0.35;
          sky += smoothstep(0.42, 0.72, s) * (1.0 - 0.2 * float(i));
        }
        sky /= ${LAV_KVALITET ? '2.4' : '2.8'};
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
  const kerneMesh = new THREE.Mesh(new THREE.SphereGeometry(R_KERNE, LAV_KVALITET ? 56 : 88, LAV_KVALITET ? 40 : 64), kerneMat);
  kerneMesh.renderOrder = 1; // (det forreste tegnes først, så det bagved ikke bliver regnet)
  kerne.add(kerneMesh);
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
  // (kuglens pol vender op mod snittet, så rækkerne over snittet kan springes over)
  const HB = LAV_KVALITET ? 72 : 120, HH = LAV_KVALITET ? 48 : 80;
  const kugleGeo = new THREE.SphereGeometry(R, HB, HH).rotateX(Math.PI / 2);
  function under(snit) {
    let i = 0;
    while (i < HH && Math.cos(((i + 1) / HH) * Math.PI) * (R - 0.8) > snit) i++;
    kugleGeo.setDrawRange(i ? (HB * 3) + (i - 1) * HB * 6 : 0, Infinity);
  }
  // Den er stor og jævn, så lyset og væsken regnes i punkterne: farven = uFarve * mønster * vGang + vPlus
  const skål = new THREE.Mesh(kugleGeo, materiale(hindeV.replace('varying vec3 vLok; varying vec3 vN;', `${GLSL_FÆLLES}\nuniform vec3 uFarve; varying vec3 vGang; varying vec3 vPlus;`)
    .replace(/}\s*$/, `  vec3 v = normalize(uKam - vLok);
        vec3 nul = belys(vec3(0.0), -vN, v, 0.8, 0.5);
        vPlus = vaeske(nul, vLok, v);
        vGang = vaeske(belys(vec3(1.0), -vN, v, 0.8, 0.5), vLok, v) - vPlus;
      }`).replace('void snit() { if (vLok.z > uSnit) discard; }', ''), /* glsl */ `
      ${GLSL_STØJ}
      uniform vec3 uFarve; uniform float uSnit; uniform float uOpacitet;
      varying vec3 vLok; varying vec3 vGang; varying vec3 vPlus;
      void main() {
        if (vLok.z > uSnit) discard;
        float s = stoj(vLok * 1.1) * 0.6 + stoj(vLok * 3.7) * 0.4;
        gl_FragColor = vec4(uFarve * (0.55 + 0.75 * s) * vGang + vPlus, uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.hindeInde) } }, { side: THREE.BackSide }));
  skål.renderOrder = 4;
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
  ydre.renderOrder = 6;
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
  kant.renderOrder = 3;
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
  const rørnet = new THREE.Mesh(rør(net, 0.17, LAV_KVALITET ? 5 : 6, LAV_KVALITET ? 5 : 7), formMat(FARVE.rør, null, FARVE.netSnit, { bagt: false }));
  const læg = (m, orden = 2) => { m.renderOrder = orden; g.add(m); return m; };
  læg(rørnet);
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
  læg(new THREE.Mesh(rør(tråde, 0.04, 4, 14), formMat(FARVE.tråd, null, FARVE.tråd, { bagt: false, skåret: false })));

  const kugle = new THREE.IcosahedronGeometry(1, LAV_KVALITET ? 2 : 3);
  const lilleKugle = new THREE.IcosahedronGeometry(1, LAV_KVALITET ? 1 : 2); // (pakkerne er kun 4-8 pixel brede)
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), s3 = new THREE.Vector3();
  function kugler(steder, mat, form = kugle) {
    const m = new THREE.InstancedMesh(form, mat, steder.length);
    steder.forEach(([p, r], i) => m.setMatrixAt(i, m4.compose(p, q0, s3.setScalar(r))));
    m.frustumCulled = false;
    return læg(m);
  }
  // Pakkerne går ud ad trådene fra Golgi, og lysosomerne (affald og genbrug) ligger spredt
  const pakker = Array.from({ length: LAV_KVALITET ? 34 : 60 }, () => ({ k: tråde[Math.floor(tilfældig() * tråde.length)], t: tilfældig(), v: iMellem(...PAKKEFART) * (tilfældig() < 0.75 ? 1 : -1), r: iMellem(0.17, 0.30) }));
  for (const p of pakker) p.v /= p.k.getLength(); // (fra enheder i sekundet til andel af tråden)
  const pakkeMesh = kugler(pakker.map((p) => [p.k.getPoint(p.t), p.r]), formMat(FARVE.pakke, null, 0xfff3c4, { bagt: false, skåret: false }), lilleKugle);
  const lyso = [];
  for (let i = 0; i < 900 && lyso.length < 17; i++) {
    const p = retning().multiplyScalar(iMellem(9, 18));
    if (p.z > SNIT + 0.1 || p.distanceTo(KERNE) < 12 || lyso.some(([q]) => q.distanceTo(p) < 3.4)) continue;
    lyso.push([p, iMellem(0.45, 0.8)]);
  }
  kugler(lyso, formMat(FARVE.lyso, null, 0xd8ffb0, { bagt: false, puls: 0.15 }));

  // ---------- Ribosomerne: små kugler, tegnet som punkter ----------
  // (væsken regnes pr. punkt og ikke pr. pixel, og punkter over snittet flyttes ud af billedet)
  const punktMat = materiale(/* glsl */ `
      ${GLSL_FÆLLES}
      attribute float r;
      uniform float uPix; uniform float uTid; uniform vec3 uFarve;
      varying float vLille; varying vec3 vFarve; varying vec3 vTone;
      void main() {
        float ryst = step(0.0, -r);
        vec3 p = position + ryst * 0.10 * vec3(sin(uTid * 1.9 + position.y * 9.0), sin(uTid * 1.6 + position.z * 8.0), sin(uTid * 1.7 + position.x * 7.0));
        vec3 v = normalize(uKam - p);
        vTone = vaeske(vec3(0.0), p, v);
        vFarve = vaeske(uFarve, p, v) - vTone;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = p.z > uSnit ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
        float px = 2.0 * abs(r) * uPix / -mv.z;
        vLille = min(px / 1.6, 1.0);
        gl_PointSize = max(px, 1.6);
      }`.replace('void snit() { if (vLok.z > uSnit) discard; }', '').replace(/varying vec3 v(Lok|N);/g, ''), /* glsl */ `
      uniform float uOpacitet;
      varying float vLille; varying vec3 vFarve; varying vec3 vTone;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float k = dot(q, q);
        // Lyset kommer fra øverst til venstre, som på resten
        float lys = 0.45 + 0.75 * max(dot(vec3(q.x, -q.y, sqrt(max(1.0 - k, 0.0))), vec3(-0.42, 0.68, 0.60)), 0.0);
        gl_FragColor = vec4(vFarve * lys + vTone, step(k, 1.0) * vLille * uOpacitet);
        ${SLUT}
      }`, { uFarve: { value: lin(FARVE.ribosom) } }, { transparent: true, depthWrite: false });
  function punkter(steder) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(steder.flatMap(([p]) => [p.x, p.y, p.z]), 3));
    geo.setAttribute('r', new THREE.Float32BufferAttribute(steder.map(([, r]) => r), 1));
    const m = new THREE.Points(geo, punktMat);
    m.frustumCulled = false;
    læg(m, 5);
  }
  const frie = [];
  for (let i = 0; i < 20000 && frie.length < (LAV_KVALITET ? 1500 : 3600); i++) {
    const p = retning().multiplyScalar(19 * Math.cbrt(tilfældig()));
    if (p.z < SNIT && p.distanceTo(KERNE) > R_KERNE + 0.3) frie.push([p, -0.085]); // (minus: de ryster)
  }
  punkter(frie);

  // ---------- Baggrunden: væsken uden om cellen med naboceller, der er ude af fokus (i stedet for stjernehimlen) ----------
  // Den tegnes én gang til et lille billede (den er sløret alligevel). Regnet i hver pixel var den det dyreste i hele scenen
  const bagBillede = new THREE.WebGLRenderTarget(512, 256, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping });
  const mal = new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    uniforms: { uStoj: U.uStoj },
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
  const bag = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 24), new THREE.ShaderMaterial({
    uniforms: { uOpacitet: U.uOpacitet, uBillede: { value: bagBillede.texture } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv + vec2(0.25, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uOpacitet; uniform sampler2D uBillede;
      varying vec2 vUv;
      void main() {
        gl_FragColor = vec4(textureLod(uBillede, vUv, 0.0).rgb, uOpacitet);
        ${SLUT}
      }`,
    transparent: true, side: THREE.BackSide,
  }));
  bag.frustumCulled = false;
  mater.push(bag.material);
  bag.material.userData.fast = true;
  const ude = new THREE.Group();
  ude.add(g, bag);

  // ---------- Formerne fra Blender på plads ----------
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
  // Trekanter, der ligger helt over snittet på alle pladserne, flyttes sidst i listen, så de kan springes over, når cellen er åben
  const beskårne = [];
  function beskær(geo, steder = [new THREE.Matrix4()]) {
    const pos = geo.attributes.position, ix = geo.index.array, under = new Uint8Array(pos.count), først = [], sidst = [];
    for (const { elements: e } of steder) {
      for (let i = 0; i < pos.count; i++) if (e[2] * pos.getX(i) + e[6] * pos.getY(i) + e[10] * pos.getZ(i) + e[14] < SNIT + 0.02) under[i] = 1;
    }
    for (let i = 0; i < ix.length; i += 3) (under[ix[i]] || under[ix[i + 1]] || under[ix[i + 2]] ? først : sidst).push(ix[i], ix[i + 1], ix[i + 2]);
    geo.setIndex([...først, ...sidst]);
    beskårne.push([geo, først.length]);
  }
  beskær(rørnet.geometry);
  beskær(form.net);
  beskær(form.golgi);
  const former = [['kerne', kerneMesh], ['net', rørnet], ['net', læg(new THREE.Mesh(form.net, netMat))], ['golgi', læg(new THREE.Mesh(form.golgi, golgiMat))]]; // (til tryk)
  for (const navn of ['mito0', 'mito1', 'mito2', 'bean0', 'bean1']) {
    const steder = pladser.mito.filter((x) => x[0] === navn).map(([, x, y, z, a, b, c, d, s]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(a, b, c, d), s3.setScalar(s)));
    if (!steder.length) continue;
    const åben = navn.startsWith('mito');
    if (åben) beskær(form[navn], steder);
    const m = new THREE.InstancedMesh(form[navn], åben ? mitoMat : beanMat, steder.length);
    steder.forEach((sted, i) => m.setMatrixAt(i, sted));
    m.frustumCulled = false;
    former.push(['mito', læg(m)]);
  }
  // Ribosomerne på netværket: tilfældige punkter på overfladen
  const nPos = form.net.attributes.position, nNor = form.net.attributes.normal, faste = [];
  for (let i = 0; i < (LAV_KVALITET ? 1800 : 4200); i++) {
    const k = Math.floor(tilfældig() * nPos.count);
    const n = new THREE.Vector3().fromBufferAttribute(nNor, k);
    faste.push([new THREE.Vector3().fromBufferAttribute(nPos, k).addScaledVector(n, 0.05), 0.085]);
  }
  punkter(faste);

  // ---------- Synligheden, snittet og bevægelsen ----------
  let åbnet = 0, hold = false; // åbnet: 0 er hel, 1 er åben. hold: bliv stående (til billeder)
  let grund = null; // den vej, cellen vender: mod kameraet, da den kom frem
  let beskåret = null;
  function snitVed(t) {
    const blød = t * t * (3 - 2 * t);
    U.uSnit.value = R + 1 + (SNIT - R - 1) * blød;
    ydre.material.uniforms.uAaben.value = t > 0 && t < 1 ? Math.min(1, (1 - t) * 4) : 0;
    kant.visible = blød > 0.12;
    under(U.uSnit.value);
    if (beskåret !== t >= 1) {
      beskåret = t >= 1;
      for (const [geo, antal] of beskårne) geo.setDrawRange(0, beskåret ? antal : Infinity);
    }
  }
  snitVed(0);
  const størrelse = new THREE.Vector2(), sted = new THREE.Vector3();
  kerneMesh.onBeforeRender = (renderer, _s, kamera) => {
    U.uKam.value.copy(kamera.position);
    g.worldToLocal(U.uKam.value);
    U.uPix.value = renderer.getDrawingBufferSize(størrelse).y / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
  };
  const q1 = new THREE.Quaternion();
  const pakkeSted = (p, ud) => p.k.getPoint(p.t, ud);

  // ---------- Det, man trykker på ----------
  const kaster = new THREE.Raycaster(), invers = new THREE.Matrix4(), lokal = new THREE.Ray(), tV = new THREE.Vector3();
  const synligt = (p) => p.z <= U.uSnit.value + 0.02;
  // Tingen ved en stråle (i verdens koordinater): { id, punkt(v) }, hvor punkt giver stedet nu. finger: så mange pixel må man ramme ved siden af
  function ved(stråle, finger = 4) {
    g.updateWorldMatrix(true, true);
    lokal.copy(stråle).applyMatrix4(invers.copy(g.matrixWorld).invert());
    const prPixel = (2 * Math.tan(THREE.MathUtils.degToRad(verden.kamera.fov / 2))) / innerHeight; // (en pixels bredde i afstanden 1)
    let ramt = null, nær = null;
    const prøv = (id, d, punkt) => { if (!ramt || d < ramt.d) ramt = { id, d, punkt }; };
    const fast = (p) => { const q = p.clone(); return (v) => g.localToWorld(v.copy(q)); };
    kaster.ray.copy(stråle);
    for (const [id, m] of former) {
      const h = kaster.intersectObject(m, false).find((x) => id === 'kerne' || synligt(g.worldToLocal(tV.copy(x.point))));
      if (h) prøv(id, h.distance, fast(g.worldToLocal(h.point)));
    }
    // De små ting: rammer man dem ikke helt, gælder den nærmeste, hvis fingeren ikke er på noget andet
    const små = (id, p, r, luft, punkt) => {
      const d = lokal.direction.dot(tV.subVectors(p, lokal.origin)), ved = lokal.distanceToPoint(p);
      if (d < 0 || !synligt(p)) return;
      if (ved < r) prøv(id, d, punkt ?? fast(p));
      else if (ved - r < luft * d * prPixel && (!nær || ved - r < nær.ved)) nær = { id, d, ved: ved - r, punkt: punkt ?? fast(p) };
    };
    for (const [p, r] of lyso) små('lysosom', p, r, finger);
    for (const p of pakker) små('pakke', pakkeSted(p, sted), Math.max(p.r, finger * 0.5 * 60 * prPixel), finger, (v) => g.localToWorld(pakkeSted(p, v)));
    if (!ramt) for (const [p] of frie) små('ribosom', p, 0.09, finger * 0.4);
    if (ramt || nær) return ramt ?? nær;
    // Hinden: ind gennem hullet rammer man indersiden, ellers ydersiden
    const b = lokal.origin.dot(lokal.direction), under0 = b * b - lokal.origin.lengthSq() + R * R;
    if (under0 < 0) return null;
    for (const t of [-b - Math.sqrt(under0), -b + Math.sqrt(under0)]) if (synligt(lokal.at(t, tV))) return { id: 'hinde', d: t, punkt: fast(tV) };
    return null;
  }

  return {
    gruppe: ude, radius: R, mål: kerne, målRadius: R_KERNE,
    sætSynlighed(a) {
      if (a <= 0.005) grund = null;
      ude.visible = a > 0.005;
      U.uOpacitet.value = a;
      const hel = a >= 0.995;
      for (const m of mater) if (m.userData.fast) m.blending = hel ? THREE.NoBlending : THREE.NormalBlending;
      // Mens cellen toner, ligger væsken over stjernerne og bag cellen. Når den er helt fremme, tegnes væsken efter cellen, kun hvor den ses,
      // og stjernehimlen bagved er slukket
      bag.renderOrder = hel ? 4.5 : 0.5;
      visHimmel(!hel);
    },
    opdater(dt) {
      const tid = (U.uTid.value += dt);
      // Cellen vender åbningen mod kameraet, når den kommer frem, og svajer lidt. Man kan selv gå rundt om den
      grund ??= Math.atan2(verden.kamera.position.x, verden.kamera.position.z);
      g.rotation.set(HÆLD, grund + DREJ + 0.16 * Math.sin(tid * 0.16), 0, 'YXZ');
      g.updateMatrixWorld();
      // Lyset kommer altid fra øverst til venstre for den, der ser
      U.uLys.value.set(-0.42, 0.68, 0.60).normalize().applyQuaternion(verden.kamera.quaternion).applyQuaternion(q1.setFromRotationMatrix(g.matrixWorld).invert());
      if (!hold) åbnet = ROLIG ? 1 : Math.min(1, åbnet + dt / ÅBN);
      snitVed(åbnet);
      pakker.forEach((p, i) => {
        p.t = (p.t + p.v * dt + 1) % 1;
        pakkeMesh.setMatrixAt(i, m4.compose(pakkeSted(p, sted), q0, s3.setScalar(p.r)));
      });
      pakkeMesh.instanceMatrix.needsUpdate = true;
    },
    åbn(t, bliv = false) { åbnet = t; hold = bliv; },
    ved,
    åbnet: () => åbnet,
    tid: () => U.uTid.value,
    dele: { g, pakker, former },
  };
}
