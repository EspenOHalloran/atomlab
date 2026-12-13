// Kloden til "Stå på månerne" (spor Måner L2 og L3, docs/drejebog-maaner-landing.md afsnit 6, trin 1 og 3): månen set
// fra kredsløb og under flyvningen ned, med den gule ring over stedet (Conamara på Europa, Damascus Sulcus på Enceladus). Den står i stedets egne retninger (1 enhed = 1 km,
// x mod øst, y op og z mod syd på stedet, som landskabet i js/maaner/isverden.js), så kloden og landskabet ligger oven i
// hinanden, og kameraet kan flyve hele vejen fra kredsløb til isen uden at skifte verden.
//
// Isen tegnes som i isverden.js: samme lysstyrke (kortet ganges med 1,23, så det passer med lagenes foto, regnet i L2 ud
// fra europa-8k.jpg og europa-f3.jpg: korrelation 0,999), samme brune tone i det mørke og samme lys (Solen, Jupiters skær
// og ingen luft). Så kan man ikke se, hvor landskabet holder op, og kloden tager over (ca. 90 km fra stedet). Kloden står
// SÆNK under landskabet, så de ikke kæmper om de samme pixel.
// Enceladus (L3): kortet ganges med 2,29 (kortets middel er 0,436 inden for 60 km af stedet), sneen er hvid med et strejf
// af blåt, og revnen er 500 m dyb, altså dybere end SÆNK. Derfor har kloden et hul under landskabet (kappen, et net for
// sig), som skjules, mens landskabet vises.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { lokalt } from '../data/maaner/staamaaner.js';
import { LUFT_GLSL } from './titanverden.js';

const SÆNK = 0.25; // km: kloden ligger så meget under landskabet (Europas lag har højderne −69 til 121 m)
// Pr. måne: kortets grå (0-1) til isens "rel" (2 · lagenes foto, se isverden.js), isens lysstyrke (som uIs i isverden.js)
// og kappens vinkel (hullet under landskabet, lidt mindre end nettets rækkevidde)
export const MÅNE_KLODE = {
  europa: { kortSkala: 1.23 * 2, is: 0.6, kappe: 75 / 1560.8 },
  enceladus: { kortSkala: 2.29, is: 0.82, kappe: 48 / 252.1 },
  // Titan (L4): Jorden ses aldrig gennem disen herfra, så kloden har intet kort. Kappen er lidt mindre end nettets 130 km.
  titan: { kortSkala: 1, is: 0.2, kappe: 125 / 2574.73 },
};

// Titan (L4): kloden set gennem disen. Punktet og normalen regnes i stedets retninger (km), og tågen langs synslinjen
// fra kameraet er den samme som i landskabet og himlen (LUFT_GLSL i js/maaner/titanverden.js). Fra rummet er hele
// kloden dis (toppen af disen set udefra, lys på dagsiden, en blød grænse til natten), og ringen ved Ligeia Mare
// tegnes oven på.
const TITAN_VERTEX = /* glsl */ `
  uniform mat4 uTilSted;
  varying vec3 vP;
  varying vec3 vSted;
  varying vec3 vNs;
  void main() {
    vP = position;
    vSted = (uTilSted * vec4(position, 1.0)).xyz;
    vNs = mat3(uTilSted) * normal;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;
const TITAN_FRAGMENT = /* glsl */ `
  ${LUFT_GLSL}
  uniform vec3 uKamKm;     // kameraet (stedets retninger, km)
  uniform float uKamH;     // kameraets højde over havet (km)
  uniform vec3 uOpKam;     // lodret op ved kameraet
  uniform vec3 uSted;      // stedet (Titans retninger)
  uniform float uRingR, uRingA, uTid;
  varying vec3 vP;
  varying vec3 vSted;
  varying vec3 vNs;
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float stoej3(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 p = normalize(vP);
    vec3 n = normalize(vNs);
    vec3 dir = normalize(vSted - uKamKm);
    float L = length(vSted - uKamKm);
    // Jorden under disen (ses ikke herfra): mørk
    vec3 jord = vec3(0.05, 0.028, 0.014) * uLys;
    float T = exp(-disVej(uKamH, 0.0, L));
    vec3 dis = disFarve(dir, uOpKam, uKamH, n);
    // Toppen af disen er ikke helt ens: svage bånd efter bredden og lidt pletter (kun set udefra)
    float baand = 0.94 + 0.06 * sin(asin(clamp(p.z, -1.0, 1.0)) * 9.0) + 0.05 * (stoej3(p * 5.0) - 0.5);
    dis *= mix(1.0, baand, smoothstep(150.0, 600.0, uKamH));
    vec3 ud = jord * T + dis * (1.0 - T);
    // Den gule ring over stedet (pulserer blødt)
    if (uRingA > 0.0) {
      float vinkel = acos(clamp(dot(p, uSted), -1.0, 1.0));
      float b = min(max(fwidth(vinkel) * 1.4, uRingR * 0.06), uRingR * 0.35);
      float ring = smoothstep(uRingR - 2.0 * b, uRingR - b, vinkel) * (1.0 - smoothstep(uRingR + b, uRingR + 2.0 * b, vinkel));
      float puls = 0.75 + 0.25 * sin(uTid * 3.0);
      ud = mix(ud, vec3(1.0, 0.80, 0.22) * 1.8, ring * uRingA * puls);
    }
    gl_FragColor = vec4(ud, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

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

const fragment = (sne, kortSkala) => /* glsl */ `
  ${sne ? '#define SNE' : ''}
  uniform sampler2D tKort;
  uniform float uHarKort, uSrgb;
  uniform vec3 uSol;          // mod Solen (verden)
  uniform float uSolLys;
  uniform vec4 uJup;          // mod Jupiter (xyz) og Jupiters lys (w)
  uniform vec3 uJupFarve;
  uniform vec3 uSted;         // stedet (Europas retninger)
  uniform float uRingR, uRingA, uTid, uIs;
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
    float rel = ${kortSkala.toFixed(3)} * g;
    #ifdef SNE
    float A = clamp(uIs * rel, 0.1, 0.97);
    vec3 tone = mix(vec3(0.84, 0.9, 0.98), vec3(0.97, 0.98, 1.0), smoothstep(0.8, 1.1, rel));
    #else
    float A = clamp(uIs * rel, 0.1, 0.92);
    vec3 tone = mix(vec3(0.80, 0.64, 0.49), vec3(0.95, 0.96, 1.0), smoothstep(0.6, 1.25, rel));
    #endif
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
      float b = min(max(fwidth(vinkel) * 1.4, uRingR * 0.06), uRingR * 0.35); // (loft: ved klodens kant springer vinklen)
      float ring = smoothstep(uRingR - 2.0 * b, uRingR - b, vinkel) * (1.0 - smoothstep(uRingR + b, uRingR + 2.0 * b, vinkel));
      float puls = 0.75 + 0.25 * sin(uTid * 3.0);
      ud = mix(ud, vec3(1.0, 0.80, 0.22) * 1.8, ring * uRingA * puls);
    }
    gl_FragColor = vec4(ud, 1.0);
  }`;

// st: stedet (fra STEDER). R: månens radius (km). Giver gruppen (i stedets retninger) og det, staamaaner.js styrer.
export function lavMåneklode({ st, R }) {
  const seg = TEST_HURTIG ? 64 : LAV_KVALITET ? 112 : 192;
  const MK = MÅNE_KLODE[st.måne];
  const u = {
    tKort: { value: null }, uHarKort: { value: 0 }, uSrgb: { value: 0 },
    uSol: { value: new THREE.Vector3(1, 0, 0) }, uSolLys: { value: 3.2 },
    uJup: { value: new THREE.Vector4() }, uJupFarve: { value: new THREE.Vector3(1, 0.86, 0.68) },
    uSted: { value: new THREE.Vector3() }, uRingR: { value: 0.05 }, uRingA: { value: 0 }, uTid: { value: 0 }, uIs: { value: MK.is },
  };
  const titan = st.måne === 'titan';
  if (titan) Object.assign(u, { uTilSted: { value: new THREE.Matrix4() }, uKamKm: { value: new THREE.Vector3() }, uKamH: { value: 1e4 }, uOpKam: { value: new THREE.Vector3(0, 1, 0) }, uLys: { value: 1 } });
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: titan ? TITAN_VERTEX : VERTEX, fragmentShader: titan ? TITAN_FRAGMENT : fragment(st.måne === 'enceladus', MK.kortSkala) });
  mat.extensions = { derivatives: true };
  // Kuglen delt i to net: kappen (trekanterne inden for MK.kappe fra stedet, under landskabet) og resten
  const φ = THREE.MathUtils.degToRad(st.bredde), λ = THREE.MathUtils.degToRad(st.længde);
  u.uSted.value.set(Math.cos(φ) * Math.cos(λ), Math.cos(φ) * Math.sin(λ), Math.sin(φ));
  const kugle = new THREE.SphereGeometry(R - SÆNK, seg, Math.round(seg * 0.6));
  const pos = kugle.attributes.position;
  const ind = kugle.index.array;
  const cosK = Math.cos(MK.kappe);
  const inde = (i) => (pos.getX(i) * u.uSted.value.x + pos.getY(i) * u.uSted.value.y + pos.getZ(i) * u.uSted.value.z) / (R - SÆNK) > cosK;
  const iKappe = [], iRest = [];
  for (let i = 0; i < ind.length; i += 3) (inde(ind[i]) && inde(ind[i + 1]) && inde(ind[i + 2]) ? iKappe : iRest).push(ind[i], ind[i + 1], ind[i + 2]);
  const geoRest = kugle.clone().setIndex(iRest);
  const geoKappe = kugle.clone().setIndex(iKappe);
  kugle.dispose();
  const mesh = new THREE.Mesh(geoRest, mat);
  const kappe = new THREE.Mesh(geoKappe, mat);
  const gruppe = new THREE.Group();
  gruppe.add(mesh, kappe);
  // Fra Europas retninger til stedets (øst, op, syd)
  const tilVerden = (v) => { const [ø, n, o] = lokalt(st, v); return new THREE.Vector3(ø, o, -n); };
  gruppe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tilVerden([1, 0, 0]), tilVerden([0, 1, 0]), tilVerden([0, 0, 1])));
  // Midten står R (og højden under stedet) under stedet
  const sætH0 = (h0km) => gruppe.position.set(0, -(R + h0km), 0);
  sætH0(0);
  // Titan: Disen skal følge kameraet, som det tegnes. luft() kaldes fra månens billede (staamaaner.js), før styringen
  // flytter kameraet (styring.update i scene3d.js, med efterløb), så disen kom ét billede for sent, når man trak i Titan
  // udefra (jeres fund på Iris Xe, 13. december 2026). Lige før tegningen regnes kameraets sted igen fra det rigtige
  // kamera, og højden og "op" rettes med forskellen.
  const luftKam = new THREE.Vector3(), kamNu = new THREE.Vector3();
  let luftH = 0, harLuft = false;
  const rettiKamera = (r, sc, kam) => {
    if (!harLuft || !gruppe.parent) return;
    kamNu.setFromMatrixPosition(kam.matrixWorld);
    gruppe.parent.worldToLocal(kamNu); // (månens gruppe: stedets retninger i km)
    const før = luftKam.distanceTo(gruppe.position);
    const nu = kamNu.distanceTo(gruppe.position);
    u.uKamKm.value.copy(kamNu);
    u.uKamH.value = luftH + (nu - før);
    u.uOpKam.value.copy(kamNu).sub(gruppe.position).normalize();
  };
  if (titan) mesh.onBeforeRender = kappe.onBeforeRender = rettiKamera;

  return {
    gruppe,
    sætH0,
    kappe: MK.kappe, // kappens vinkel (radianer fra stedet, til testen af hullet)
    // Fra stedets retninger til månens (til landskabets overgang ved kanten, isverden.js)
    tilMåne: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(gruppe.quaternion)).transpose(),
    get kort() { return u.tKort.value; },
    get kortSrgb() { return u.uSrgb.value > 0.5; },
    // Kortet (en grå udgave: hent med farve: false; er det hentet i farver før, regnes det tilbage i shaderen)
    sætKort(t) {
      u.tKort.value = t;
      u.uHarKort.value = t ? 1 : 0;
      u.uSrgb.value = t?.colorSpace === THREE.SRGBColorSpace ? 1 : 0;
    },
    // Lyset som på isen: Solens retning og styrke og planetens retning, lys og farve (fra isverden.js)
    lys(sol, solLys, jup, farve) {
      u.uSol.value.copy(sol);
      u.uSolLys.value = solLys;
      u.uJup.value.copy(jup);
      if (farve) u.uJupFarve.value.copy(farve);
    },
    // Kappen under landskabet vises kun, når landskabet ikke vises
    visKappe(til) { if (kappe.visible !== til) kappe.visible = til; },
    // Titan (L4): de fælles uniforms for disen (uSol og uLys fra titanverden.js), kameraet i stedets retninger (km), dets
    // højde over havet (km) og lodret op ved det. Kameraet rettes lige før tegningen (rettiKamera).
    luft(lu, kamKm, kamH, op) {
      if (!titan) return;
      u.uSol.value.copy(lu.uSol.value);
      u.uLys.value = lu.uLys.value;
      gruppe.updateMatrix();
      u.uTilSted.value.copy(gruppe.matrix);
      u.uKamKm.value.copy(kamKm);
      u.uKamH.value = kamH;
      u.uOpKam.value.copy(op);
      luftKam.copy(kamKm);
      luftH = kamH;
      harLuft = true;
    },
    // Ringen: vinkelradius (radianer fra stedet), synlighed (0-1) og tiden (til pulsen)
    ring(r, a, tid) {
      u.uRingR.value = r;
      u.uRingA.value = a;
      u.uTid.value = tid;
    },
    get harKort() { return u.uHarKort.value > 0.5; },
    // (til testene) Titan: kameraet, som disen sidst blev tegnet med (km, stedets retninger)
    luftKamera: () => (titan ? u.uKamKm.value.toArray() : null),
    stop() {
      geoRest.dispose();
      geoKappe.dispose();
      mat.dispose();
    },
  };
}
