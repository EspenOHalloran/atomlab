// Små galakser, der glider fra hinanden (gåden om mørk energi: scenen moerkenergi.js og lyset i lys.js).
// Grafikkortet regner pladserne ud: Hver galakse står i sin retning × uA (afstanden i forhold til i dag), så der er intet
// at flytte i JS. Størrelsen er FAST (uStr): Det er afstanden, der vokser, ikke galakserne.
// Navnene i shaderne har kun ASCII-tegn.

import * as THREE from 'three';

// Et fast frø, så billedet er ens hver gang
export function lavTal(frø) {
  let f = frø;
  return () => (f = (f * 16807) % 2147483647) / 2147483647;
}

// Fire felter ved siden af hinanden: tre tegnede spiraler og en blød prik
let atlas = null;
function lavAtlas() {
  if (atlas) return atlas;
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = S * 4;
  cv.height = S;
  const g = cv.getContext('2d');
  const tal = lavTal(11);
  const skær = (x, r, styrke) => {
    const s = g.createRadialGradient(x, S / 2, 0, x, S / 2, r);
    s.addColorStop(0, `rgba(255,255,255,${styrke})`);
    s.addColorStop(0.35, `rgba(255,255,255,${styrke * 0.3})`);
    s.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = s;
    g.fillRect(x - r, S / 2 - r, 2 * r, 2 * r);
  };
  [[2, 2.6], [3, 2.0], [2, 3.6]].forEach(([arme, snoet], k) => {
    const x0 = S * (k + 0.5);
    skær(x0, 118, 0.3);
    for (let i = 0; i < 1500; i++) {
      const r = 8 + tal() ** 0.8 * 104;
      const v = ((i % arme) / arme) * Math.PI * 2 + Math.log(r / 8) * snoet * 0.8 + (tal() - 0.5) * 0.75;
      g.fillStyle = `rgba(255,255,255,${0.35 * (1 - r / 125) + 0.05})`;
      g.beginPath();
      g.arc(x0 + Math.cos(v) * r, S / 2 + Math.sin(v) * r, 1.2 + tal() * 2.4, 0, 7);
      g.fill();
    }
    skær(x0, 40, 1);
  });
  skær(S * 3.5, 124, 1);
  atlas = new THREE.CanvasTexture(cv);
  atlas.anisotropy = 4;
  return atlas;
}

const FARVER = [[1.0, 0.72, 0.42], [0.5, 0.72, 1.2], [1.0, 0.86, 0.66], [0.72, 0.62, 1.15], [0.45, 0.95, 1.05]];
export const PRIK = 3; // feltet med den bløde prik

const FAELLES = /* glsl */ `
  attribute vec3 plads; attribute vec4 slags; attribute vec3 farve;
  uniform float uA, uStr, uLys, uHvid, uSpor;
  varying vec2 vUv; varying vec3 vFarve;
  // Toner ud helt taet paa kameraet og meget langt vaek
  float synlig(vec3 p, float dybde) {
    return uLys * smoothstep(0.6, 3.0, dybde) * (1.0 - smoothstep(13.0, 34.0, length(p)));
  }
`;
const GALAKSE = /* glsl */ `${FAELLES}
  void main() {
    vec3 p = plads * uA;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec2 q = position.xy * vec2(1.0, slags.z);
    float c = cos(slags.y), s = sin(slags.y);
    mv.xy += vec2(c * q.x - s * q.y, s * q.x + c * q.y) * uStr * length(modelMatrix[0].xyz);
    vUv = vec2((uv.x + slags.x) / 4.0, uv.y);
    vFarve = mix(farve, vec3(0.85, 0.9, 1.0), uHvid) * synlig(p, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
// Sporet: en smal stribe bag galaksen, så lang som den er kommet på en fast tid (uSpor). Et langt spor er en stor fart
const SPOR = /* glsl */ `${FAELLES}
  uniform float uBred;
  void main() {
    vec3 p = plads * uA;
    vec4 h = modelViewMatrix * vec4(p, 1.0);
    vec4 t = modelViewMatrix * vec4(plads * max(0.0, uA - uSpor), 1.0);
    vec2 d = h.xy / min(-0.3, h.z) - t.xy / min(-0.3, t.z);
    float l = length(d);
    vec2 n = l > 1e-5 ? vec2(-d.y, d.x) / l : vec2(0.0, 1.0);
    float f = position.x + 0.5;
    vec4 mv = mix(t, h, f);
    mv.xy += n * position.y * uBred;
    vUv = vec2(f, uv.y);
    vFarve = mix(farve, vec3(0.85, 0.9, 1.0), uHvid) * synlig(p, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const FRAG_GALAKSE = /* glsl */ `
  uniform sampler2D uAtlas; varying vec2 vUv; varying vec3 vFarve;
  void main() { gl_FragColor = vec4(vFarve * texture2D(uAtlas, vUv).a * 1.25, 1.0); }
`;
const FRAG_SPOR = /* glsl */ `
  varying vec2 vUv; varying vec3 vFarve;
  void main() { float k = 1.0 - abs(vUv.y * 2.0 - 1.0); gl_FragColor = vec4(vFarve * k * vUv.x * vUv.x * 0.6, 1.0); }
`;

// pladser: [[x, y, z], ...] i dag (uA = 1). hvid: bløde hvide prikker i stedet for galakser. Giver { g, sæt, antal }
export function lavGalakser(pladser, { størrelse = 0.6, hvid = false, spor = false, bred = 0.09, frø = 5 } = {}) {
  const tal = lavTal(frø);
  const n = pladser.length;
  const slags = new Float32Array(n * 4);
  const farve = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    slags.set(hvid ? [PRIK, 0, 1, 0] : [i % 3, tal() * Math.PI * 2, 0.4 + tal() * 0.6, 0], i * 4);
    farve.set(hvid ? [0.85, 0.9, 1.0] : FARVER[Math.floor(tal() * FARVER.length)], i * 3);
  }
  const uniforms = {
    uAtlas: { value: lavAtlas() }, uA: { value: 1 }, uStr: { value: størrelse }, uLys: { value: 1 }, uHvid: { value: 0 },
    uSpor: { value: 0 }, uBred: { value: bred },
  };
  const g = new THREE.Group();
  const lav = (vertexShader, fragmentShader) => {
    const flade = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = flade.index;
    geo.setAttribute('position', flade.attributes.position);
    geo.setAttribute('uv', flade.attributes.uv);
    geo.setAttribute('plads', new THREE.InstancedBufferAttribute(new Float32Array(pladser.flat()), 3));
    geo.setAttribute('slags', new THREE.InstancedBufferAttribute(slags, 4));
    geo.setAttribute('farve', new THREE.InstancedBufferAttribute(farve, 3));
    geo.instanceCount = n;
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }));
    m.frustumCulled = false; // pladserne regnes i shaderen
    g.add(m);
  };
  if (spor) lav(SPOR, FRAG_SPOR);
  lav(GALAKSE, FRAG_GALAKSE);
  return {
    g,
    antal: n,
    // a: afstanden i forhold til i dag, lys 0-1, hvid 0-1 (ikke målt), sporLængde i samme mål som a, str: en anden størrelse
    // (kun før Big Bang, hvor de helt unge galakser var mindre)
    sæt(a, lys = 1, tilHvid = 0, sporLængde = 0, str = størrelse) {
      uniforms.uStr.value = str;
      uniforms.uA.value = a;
      uniforms.uLys.value = lys;
      uniforms.uHvid.value = tilHvid;
      uniforms.uSpor.value = sporLængde;
      g.visible = lys > 0.001;
    },
    test: () => ({ a: uniforms.uA.value, størrelse: uniforms.uStr.value, lys: uniforms.uLys.value, hvid: uniforms.uHvid.value, spor: uniforms.uSpor.value }),
  };
}
