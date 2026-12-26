// Væsken bag alle skærme i Liv i stedet for stjernerne (docs/kode/liv-cellen.md): Man er inde i en celle og ikke i rummet.
// Der er fire steder. 'ude': uden om cellen med naboceller, der er ude af fokus. 'celle': inde i cellen, uden om cellekernen.
// 'kerne': inde i cellekernen, violet og uden celler. 'plade': den mørke, rolige væske bag pladen med bakterier.
// Hvert sted tegnes én gang til et lille billede (det er sløret alligevel) og ligger på en kugle om kameraet, som himlen. Den er mørk, så DNA'et
// og bogstaverne har lyset. Foran den svæver nogle få slørede klatter, og de ligger altid bag det, man ser på.
// Så længe væsken er fremme, er stjernehimlen og rumstøvet slukket: De kostede mere end væsken.

import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { verden, LAV_KVALITET, ROLIG, visRumstøv } from '../scene3d.js';
import { visHimmel } from '../stjernehimmel.js';

const STEDER = ['ude', 'celle', 'kerne', 'plade'];
const SKIFT = 0.8; // sekunder om at glide fra et sted til et andet
const DRIV = 0.004; // radianer i sekundet: væsken driver langsomt

// Fast tilfældighed, så billedet ser ens ud hver gang
export function lavTilfældig(frø) {
  let f = frø;
  return () => { f = (f * 16807) % 2147483647; return f / 2147483647; };
}

// Støjen: tilfældige tal i et gitter på 32 × 32 × 32, der gentager sig. Grafikkortet blander selv de otte nærmeste tal, så den koster ét opslag
const GITTER = 32;
let støj = null;
export function hentStøj() {
  if (støj) return støj;
  const tilfældig = lavTilfældig(29);
  støj = new THREE.Data3DTexture(Uint8Array.from({ length: GITTER ** 3 }, () => Math.floor(tilfældig() * 256)), GITTER, GITTER, GITTER);
  støj.format = THREE.RedFormat;
  støj.minFilter = støj.magFilter = THREE.LinearFilter;
  støj.wrapS = støj.wrapT = støj.wrapR = THREE.RepeatWrapping;
  støj.unpackAlignment = 1;
  støj.needsUpdate = true;
  return støj;
}
export const GLSL_STØJ = /* glsl */ `
  uniform highp sampler3D uStoj;
  float stoj(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    return texture(uStoj, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${GITTER.toFixed(1)}).r;
  }`;
// Vådt, blødt lys: lampen går lidt rundt om kanten, himlen er kølig, og kanten lyser svagt (cellen og cellekernen)
export const GLSL_LYS = /* glsl */ `
  uniform vec3 uLys;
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
export const SLUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
// Lyset kommer altid fra øverst til venstre for den, der ser. Her i tingens egne retninger
const q1 = new THREE.Quaternion();
export const lysFor = (ud, ting) => ud.set(-0.42, 0.68, 0.60).normalize().applyQuaternion(verden.kamera.quaternion).applyQuaternion(ting.getWorldQuaternion(q1).invert());

// De fire billeder
function malSteder() {
  const { renderer } = verden, før = renderer.getRenderTarget();
  const mal = new FullScreenQuad(new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    uniforms: { uStoj: { value: hentStøj() }, uSted: { value: 0 } },
    fragmentShader: /* glsl */ `
      ${GLSL_STØJ}
      uniform int uSted;
      varying vec2 vUv;
      // En sløret klat: i er dens nummer, r dens størrelse
      float klat(vec3 d, float f, float r, float slor) {
        float a = f * 2.3999632 + 0.55, h = 0.75 * sin(f * 1.9 + 0.4);
        float e = acos(clamp(dot(d, normalize(vec3(cos(a), h, sin(a)))), -1.0, 1.0)) * (1.0 + 0.5 * (stoj(d * 4.0 + f) - 0.5));
        return smoothstep(r + slor, r - slor, e);
      }
      // Slørede tråde: smalle bånd, hvor støjen er midt imellem
      float traade(vec3 p) { return smoothstep(0.16, 0.0, abs(stoj(p) * 0.7 + stoj(p * 2.1) * 0.3 - 0.5)); }
      void main() {
        float la = (vUv.y - 0.5) * 3.14159265, lo = (vUv.x - 0.5) * 6.28318531;
        vec3 d = vec3(cos(la) * sin(lo), sin(la), cos(la) * cos(lo));
        float s = stoj(d * 2.2) * 0.6 + stoj(d * 5.0) * 0.4;
        float op = clamp(0.5 + 0.55 * d.y, 0.0, 1.0);
        vec3 c;
        if (uSted == 0) { // uden om cellen
          c = mix(vec3(0.0018, 0.009, 0.017), vec3(0.008, 0.042, 0.056), op) * (0.55 + 0.9 * s);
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
        } else if (uSted == 1) { // inde i cellen: netværket og mitokondrierne langt ude af fokus
          c = mix(vec3(0.0018, 0.010, 0.015), vec3(0.007, 0.040, 0.048), op) * (0.5 + 1.0 * s);
          c += vec3(0.003, 0.020, 0.026) * traade(d * 3.1) * s;
          for (int i = 0; i < 22; i++) {
            float f = float(i);
            c += vec3(0.034, 0.011, 0.003) * klat(d, f, 0.05 + 0.05 * fract(f * 0.618), 0.045) * (0.35 + 0.65 * fract(f * 0.77));
          }
        } else if (uSted == 2) { // inde i cellekernen: DNA'et langt ude af fokus
          c = mix(vec3(0.0045, 0.0025, 0.014), vec3(0.018, 0.009, 0.046), op) * (0.5 + 1.0 * s);
          c += vec3(0.012, 0.005, 0.030) * traade(d * 2.7 + 5.0) * (0.3 + s) + vec3(0.003, 0.004, 0.018) * traade(d * 4.3 + 11.0) * s;
        } else { // bag pladen
          c = mix(vec3(0.0020, 0.007, 0.013), vec3(0.007, 0.027, 0.037), op) * (0.6 + 0.8 * s);
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  }));
  const billeder = STEDER.map((_, i) => {
    const b = new THREE.WebGLRenderTarget(512, 256, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping });
    mal.material.uniforms.uSted.value = i;
    renderer.setRenderTarget(b);
    mal.render(renderer);
    return b.texture;
  });
  renderer.setRenderTarget(før);
  mal.material.dispose();
  mal.dispose();
  return billeder;
}

// Én kugle for hvert sted. Kun de steder, der har en vægt, tegnes: ét, og to oven i hinanden, mens væsken skifter
function lavBag(uMørk) {
  const form = new THREE.SphereGeometry(500, 32, 24), gruppe = new THREE.Group();
  for (const billede of malSteder()) {
    const m = new THREE.Mesh(form, new THREE.ShaderMaterial({
      uniforms: { uBillede: { value: billede }, uOpacitet: { value: 1 }, uMoerk: uMørk },
      vertexShader: 'varying vec2 vUv; varying vec3 vSyn; void main() { vUv = uv + vec2(0.25, 0.0); vSyn = mat3(modelViewMatrix) * position; gl_Position = projectionMatrix * vec4(vSyn, 1.0); vSyn.x /= min(1.0, projectionMatrix[1][1] / projectionMatrix[0][0]); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D uBillede; uniform float uOpacitet; uniform float uMoerk;
        varying vec2 vUv; varying vec3 vSyn;
        void main() {
          vec3 c = textureLod(uBillede, vUv, 0.0).rgb;
          // Mørkere midt i billedet, bag det, man ser på, så DNA'et og bogstaverne beholder kontrasten (en smal skærm får en smal plet)
          if (uMoerk > 0.0) c *= 1.0 - uMoerk * smoothstep(0.45, 0.10, length(vSyn.xy) / max(-vSyn.z, 1.0));
          gl_FragColor = vec4(c, uOpacitet);
          ${SLUT}
        }`,
      transparent: true, depthWrite: false, side: THREE.BackSide,
    }));
    m.name = 'væske';
    m.frustumCulled = false;
    gruppe.add(m);
  }
  return gruppe;
}

// Klatterne: store og svage, så de ikke ligner stjerner. De tones væk, når de er tættere på end det, kameraet ser på
function lavKlatter(uVægt) {
  const n = LAV_KVALITET ? 60 : 110, tilfældig = lavTilfældig(41), pos = [], data = [], v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const z = 2 * tilfældig() - 1, a = tilfældig() * Math.PI * 2, r = Math.sqrt(1 - z * z);
    v.set(r * Math.cos(a), z, r * Math.sin(a)).multiplyScalar(24 + 46 * tilfældig()).toArray(pos, i * 3);
    data.push(0.8 + 0.9 * tilfældig() ** 2, 0.25 + 0.55 * tilfældig(), tilfældig() * 6.283);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('klat', new THREE.Float32BufferAttribute(data, 3)); // størrelse, lys og fase
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { uVaegt: uVægt, uTid: { value: 0 }, uPix: { value: 900 }, uMidt: { value: 40 } },
    vertexShader: /* glsl */ `
      attribute vec3 klat;
      uniform float uTid; uniform float uPix; uniform float uMidt; uniform vec4 uVaegt;
      varying vec3 vFarve;
      void main() {
        vec3 p = position + 1.6 * vec3(sin(uTid * 0.11 + klat.z), sin(uTid * 0.09 + klat.z * 2.0), sin(uTid * 0.10 + klat.z * 3.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = min(2.0 * klat.x * uPix / max(-mv.z, 1.0), 0.05 * uPix);
        vFarve = (vec3(0.012, 0.048, 0.056) * (uVaegt[0] + uVaegt[1] + 0.5 * uVaegt[3]) + vec3(0.026, 0.014, 0.066) * uVaegt[2]) * klat.y * smoothstep(1.0, 1.3, -mv.z / uMidt);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vFarve;
      void main() {
        float r = length(gl_PointCoord * 2.0 - 1.0);
        gl_FragColor = vec4(vFarve * smoothstep(1.0, 0.55, r) * (0.7 + 0.3 * r), 1.0);
        ${SLUT}
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  m.frustumCulled = false;
  const størrelse = new THREE.Vector2();
  m.onBeforeRender = (renderer, _s, kamera) => {
    const u = m.material.uniforms;
    u.uPix.value = renderer.getDrawingBufferSize(størrelse).y / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
    u.uMidt.value = kamera.position.distanceTo(verden.styring.target);
  };
  return m;
}

// Væsken til Liv: { vis(til), vælg(sted, mørkMidt), sidst(ja), opdater(dt), vægte() }
export function lavVæske() {
  const uVægt = { value: new THREE.Vector4(1, 0, 0, 0) };
  let bag = null, klatter = null; // laves, første gang væsken vises
  let til = false, sted = 'ude';
  const uMørk = { value: 0 };
  const mål = [1, 0, 0, 0];
  let mørk = 0;
  const straks = () => { uVægt.value.fromArray(mål); uMørk.value = mørk; bland(); };
  // Stederne ligger oven i hinanden, så hvert får den andel, det har af summen indtil nu. Det første er tæt
  function bland() {
    let sum = 0;
    bag?.children.forEach((m, i) => {
      const v = uVægt.value.getComponent(i);
      sum += v;
      m.visible = v > 0;
      m.material.uniforms.uOpacitet.value = v / (sum || 1);
      m.material.blending = v === sum ? THREE.NoBlending : THREE.NormalBlending;
    });
  }
  function sidst(ja) {
    if (!bag) return;
    for (const m of bag.children) m.renderOrder = ja ? 4.5 : -950;
    klatter.renderOrder = ja ? 4.6 : -949;
  }
  return {
    vis(ja) {
      if (ja === til) return;
      til = ja;
      if (ja && !bag) {
        bag = lavBag(uMørk);
        klatter = lavKlatter(uVægt);
        sidst(false);
        verden.scene.add(bag, klatter);
      }
      if (bag) bag.visible = klatter.visible = ja;
      visHimmel(!ja);
      visRumstøv(!ja);
      straks();
    },
    // mørkMidt: væsken er mørkere midt i billedet (ikke ved cellen og cellekernen, der selv dækker midten)
    vælg(nyt, mørkMidt = true) {
      sted = nyt;
      mørk = mørkMidt ? 0.8 : 0;
      STEDER.forEach((s, i) => { mål[i] = s === nyt ? 1 : 0; });
    },
    // Dækker det, man ser på, en stor del af billedet (cellen og cellekernen), tegnes væsken efter det, kun hvor den ses. Ellers først
    sidst,
    opdater(dt) {
      if (!til) return;
      const v = uVægt.value, skridt = ROLIG ? 1 : dt / SKIFT;
      let sum = 0;
      for (let i = 0; i < 4; i++) {
        const x = v.getComponent(i);
        const ny = x + THREE.MathUtils.clamp(mål[i] - x, -skridt, skridt);
        v.setComponent(i, ny);
        sum += ny;
      }
      if (sum > 0) v.divideScalar(sum); // (to skift lige efter hinanden: tre steder på én gang)
      bland();
      uMørk.value += THREE.MathUtils.clamp(mørk - uMørk.value, -skridt, skridt);
      klatter.visible = v.x < 1; // (om cellen er der naboceller i stedet)
      klatter.material.uniforms.uTid.value += dt;
      if (!ROLIG) bag.rotation.y += dt * DRIV;
    },
    test: () => ({ til, sted, vægte: uVægt.value.toArray(), tegnes: bag?.visible ? bag.children.filter((m) => m.visible).length : 0 }),
  };
}
