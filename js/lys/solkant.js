// Solens kant (turens trin 4 i Lys og farver, docs/plan-lys.md PR 2): Væggen glider op, og bag den er den totale solformørkelse
// 18. august 1868. Først det sidste glimt af Solen ved Månens kant, så koronaen (js/kosmos/korona.js, her hvid) og de røde flammer
// af gas på Solens kant. Solens streger og stregkoderne er HTML (js/lys.js), væggens halvdele flyttes i js/lys/bord.js.
// Navnene i shaderne er kun ASCII (CLAUDE.md).

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { lavKorona } from '../kosmos/korona.js';
import { VÆG, TIL } from './bord.js';

export const SOL_R = 2.2;
export const SOL_STED = VÆG.clone().addScaledVector(TIL, 1.6).setY(4.7);
const FÆRDIG = 3.8; // sekunder, til koronaen er helt fremme, og Solens streger tændes
const GLIMT_VED = 0.62; // vinklen på Månens kant, hvor det sidste sollys ses

// Flammerne: vinkel, halv bredde (radianer), højde (solradier) og slags (0 søjle, 1 bue). Den højeste er en af de store fra 1868
const FLAMMER = [[2.5, 0.1, 0.27, 0], [1.66, 0.15, 0.15, 1], [0.24, 0.13, 0.17, 1], [-0.42, 0.08, 0.18, 0], [3.42, 0.14, 0.13, 1], [-1.2, 0.1, 0.14, 0]];

// En flade gennem Solens midte, der altid vender mod kameraet (som koronaen)
const MOD_KAMERA = `
  varying vec2 vP;
  void main() {
    vP = position.xy;
    gl_Position = projectionMatrix * vec4(modelViewMatrix[3].xyz + vec3(position.xy * ${SOL_R.toFixed(2)}, 0.0), 1.0);
  }`;
const FLAMME_FRAGMENT = `
  uniform float uTid, uStyrke;
  uniform vec4 uFlammer[${FLAMMER.length}];
  varying vec2 vP;
  float kast(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(kast(i), kast(i + vec2(1.0, 0.0)), f.x), mix(kast(i + vec2(0.0, 1.0)), kast(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float traade(vec2 p) { return 0.55 * stoej(p) + 0.3 * stoej(p * 2.1 + 7.0) + 0.15 * stoej(p * 4.3 + 3.0); }
  void main() {
    float h = length(vP) - 1.0;
    float v = atan(vP.y, vP.x);
    float lys = 0.0;
    if (h > -0.03 && h < 0.36) {
      // Den tynde, røde kant hele vejen rundt
      lys = 0.75 * (1.0 - smoothstep(0.004, 0.016 + 0.016 * traade(vec2(v * 34.0, h * 30.0 - uTid * 0.05)), h));
      for (int i = 0; i < ${FLAMMER.length}; i++) {
        vec4 f = uFlammer[i];
        float d = v - f.x;
        d -= 6.2831853 * floor(d / 6.2831853 + 0.5);
        float y = h / f.z;
        float x = d / f.y + (traade(vec2(y * 1.7 + f.x * 9.0, uTid * 0.05)) - 0.5) * 1.3 * y;
        if (abs(x) > 1.8 || y > 1.3) continue;
        float soejle = exp(-pow(x / (0.62 - 0.26 * y), 2.0)) * (1.0 - smoothstep(0.7, 1.12, y));
        float bue = exp(-pow((length(vec2(x, y)) - 0.8) / 0.17, 2.0));
        lys += mix(soejle, bue, f.w) * (0.2 + 1.5 * smoothstep(0.3, 0.72, traade(vec2(d * 95.0 + f.x * 5.0, h * 46.0 - uTid * 0.14))));
      }
    }
    vec3 c = mix(vec3(0.9, 0.025, 0.06), vec3(1.25, 0.2, 0.2), clamp(lys * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(c * lys * uStyrke, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// Himlen under formørkelsen: mørkeblå, og hele vejen rundt langs horisonten er der et svagt, gult skær som en solnedgang.
// Den vokser ud fra sprækken i væggen (uBred: hvor langt ud den er nået)
const HIMMEL_VERTEX = `
  varying vec2 vP;
  void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const HIMMEL_FRAGMENT = `
  uniform float uBred;
  varying vec2 vP;
  void main() {
    float y = vP.y + ${SOL_STED.y.toFixed(2)}; // over bordet
    vec3 c = mix(vec3(0.016, 0.026, 0.062), vec3(0.004, 0.007, 0.02), smoothstep(0.0, 15.0, y));
    c += vec3(0.2, 0.085, 0.026) * exp(-max(y, 0.0) * 0.62) * smoothstep(-0.6, 0.2, y);
    c *= mix(0.12, 1.0, smoothstep(-0.7, 0.0, y)); // under horisonten er der mørk jord
    float ud = length(vec2(vP.x, (vP.y + 2.6) * 1.5));
    gl_FragColor = vec4(c, 1.0 - smoothstep(uBred * 0.72, uBred, ud));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const blød = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);

export function lavSolkant() {
  const gruppe = new THREE.Group();
  gruppe.position.copy(SOL_STED);
  gruppe.rotation.y = Math.atan2(-TIL.x, -TIL.z); // vender mod bordet, ligesom væggen
  gruppe.visible = false;

  const himmelU = { uBred: { value: 0 } };
  const himmel = new THREE.Mesh(new THREE.PlaneGeometry(150, 80), new THREE.ShaderMaterial({ name: 'solkant-himmel', uniforms: himmelU, vertexShader: HIMMEL_VERTEX, fragmentShader: HIMMEL_FRAGMENT, transparent: true }));
  himmel.position.z = -SOL_R * 1.2;
  himmel.renderOrder = -1;
  const måne = new THREE.Mesh(new THREE.SphereGeometry(SOL_R * 0.99, 96, 48), new THREE.MeshBasicMaterial({ color: 0x010206 }));
  const korona = lavKorona(SOL_R, { hvid: true });
  const flammeU = { uTid: { value: 0 }, uStyrke: { value: 0 }, uFlammer: { value: FLAMMER.map((f) => new THREE.Vector4(...f)) } };
  const flammer = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.ShaderMaterial({
    name: 'solkant-flammer', uniforms: flammeU, vertexShader: MOD_KAMERA, fragmentShader: FLAMME_FRAGMENT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  flammer.frustumCulled = false;
  flammer.renderOrder = 2;
  // Det sidste glimt af Solen ("diamantringen"): en lille, skarp kerne og et stort, svagt skær, så Månen stadig er mørk
  const glimt = [[0.95, 5], [2.4, 0.45], [6.5, 0.06]].map(([str, styrke]) => {
    const g = glød(new THREE.Color(1, 0.95, 0.86).multiplyScalar(styrke), str * SOL_R * 0.5, 0);
    g.material.depthTest = false;
    g.position.set(Math.cos(GLIMT_VED) * SOL_R, Math.sin(GLIMT_VED) * SOL_R, 0.2);
    g.renderOrder = 6;
    return g;
  });
  gruppe.add(himmel, korona.net, måne, flammer, ...glimt);

  let ur = -1; // sekunder, siden væggen begyndte at åbne sig (-1: lukket)
  let tid = 0;
  function tegn() {
    gruppe.visible = ur >= 0;
    himmelU.uBred.value = 0.4 + 90 * blød(0.2, 2.6, ur) ** 2;
    // Koronaen tæt på kanten er ringen om glimtet. Strålerne længere ude kommer først, når Solen er helt dækket
    korona.styrke(0.5 * blød(0.7, 1.4, ur) + 1.25 * blød(1.9, FÆRDIG, ur));
    flammeU.uStyrke.value = 1.5 * blød(2.1, 3.3, ur);
    const g = blød(0.5, 1.3, ur) * (1 - blød(2.0, 3.1, ur));
    for (const x of glimt) x.material.opacity = g;
  }
  return {
    gruppe,
    åbn(til) {
      if (til !== ur >= 0) ur = til ? (ROLIG ? FÆRDIG : 0) : -1;
      tegn();
    },
    åben: () => (ur < 0 ? 0 : blød(0, 1.7, ur)), // så langt er væggens halvdele gledet fra hinanden (0-1)
    fremme: () => ur >= FÆRDIG,
    // Et punkt på Solens kant i verden (til skiltene): vinklen og højden over kanten i solradier
    punkt: (v, vinkel, h = 0) => gruppe.localToWorld(v.set(Math.cos(vinkel) * SOL_R * (1 + h), Math.sin(vinkel) * SOL_R * (1 + h), 0)),
    opdater(dt) {
      if (ur < 0) return;
      ur += dt;
      tid += dt;
      korona.sætTid(tid);
      if (!ROLIG) flammeU.uTid.value = tid;
      tegn();
    },
    tilstand: () => ({ ur, åben: ur >= 0, korona: korona.tilstand().styrke, flammer: flammeU.uStyrke.value }),
  };
}
