// Trin 3 og det sidste billede i gåden "Hvad var der før Big Bang?" (foerbigbang.js): et lille teleskop på Sydpolen, der
// måler, hvilken vej det ældste lys svinger (de små streger). Med støvet foran er mønstret snoet, og når man fjerner støvet,
// retter stregerne sig, så der intet snoet er tilbage. Ved siden af, stiplet: det snoede mønster, de leder efter.
// Stregerne er regnet som rigtige polarisationsmønstre: Ud fra en bølgeflade giver (Q, U) det mønster, der ikke er snoet
// (fysikerne kalder det E), og drejet 45° bliver det snoet (B). Støvet lægger et snoet mønster oven i. Alt er tegnet, ikke målt.

import * as THREE from 'three';
import { fuld, stiplet } from './streg.js';
import { lavTal } from './galakser.js';
import { vægKort, GLOED } from './vaeg.js';

const R = 3.25; // feltet på himlen
const FELT = [2.9, 1.35];
const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };

export function lavTeleskop(gruppe, T, { ROLIG, linje, knapper, skilt }) {
  const N = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const tal = lavTal(53);
  const kort = vægKort();

  // Sneen
  const sne = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vP;
      void main() {
        float kant = 25.0 - 0.12 - 0.09 * sin(vP.x * 0.55) - 0.05 * sin(vP.x * 1.7 + 1.0);
        float d = kant - vP.y;
        float driver = 0.5 + 0.5 * sin(vP.x * 0.9 + 6.0 * sin(d * 0.8) + d * 5.0);
        vec3 c = mix(vec3(0.17, 0.22, 0.33), vec3(0.03, 0.045, 0.085), smoothstep(0.0, 5.0, d)) * (0.86 + 0.14 * driver);
        gl_FragColor = vec4(c, smoothstep(0.0, 0.05, d));
      }`,
  }));
  sne.position.set(0, -3.6 - 25, -1);
  g.add(sne);

  // Teleskopet: et lille hus, skærmen (en stor kegle, der holder lyset fra jorden ude) og røret i midten
  const tele = new THREE.Group();
  tele.position.set(-5.3, -3.75, 0);
  const metal = new THREE.MeshStandardMaterial({ color: 0x8d9ab0, roughness: 0.55, metalness: 0.3, emissive: 0x141a26, side: THREE.DoubleSide, transparent: true });
  const mørk = new THREE.MeshStandardMaterial({ color: 0x2c3547, roughness: 0.8, emissive: 0x0a0e18, transparent: true });
  const del = (geo, mat, px, py, pz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); tele.add(m); return m; };
  del(new THREE.BoxGeometry(2.5, 0.85, 1.4), mørk, 0, 0.42);
  const vindue = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.5, 0.2), transparent: true });
  for (const px of [-0.8, -0.3]) del(new THREE.PlaneGeometry(0.24, 0.2), vindue, px, 0.48, 0.72);
  const rør = new THREE.Group();
  rør.position.set(0.1, 1.9, 0);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.9, 28), metal);
  cyl.position.y = 0.55;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 28), mørk);
  top.position.y = 1.5;
  rør.add(cyl, top);
  tele.add(rør);
  del(new THREE.CylinderGeometry(1.55, 0.8, 1.25, 40, 1, true), metal, 0, 1.5);
  g.add(tele);

  // Feltet på himlen: væggens mønster, og støvet foran
  const U = { uKort: { value: kort }, uStoev: { value: 1 }, uTid: { value: 0 } };
  const felt = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uKort; uniform float uStoev, uTid; varying vec2 vP;
      ${GLOED}
      void main() {
        float k = texture2D(uKort, vP * vec2(0.022, 0.044) + 0.35).r - 0.5;
        vec3 c = gloed(2.6 * (1.0 + 0.5 * k)) * 0.42;
        float a = texture2D(uKort, vP * vec2(0.035, 0.06) + vec2(0.1 + uTid * 0.0012, 0.55)).g;
        float b = texture2D(uKort, vP * vec2(0.075, 0.11) + vec2(0.6 - uTid * 0.0016, 0.3)).g;
        float s = uStoev * smoothstep(0.12, 0.75, 0.55 * a + 0.45 * b);
        c = mix(c, vec3(0.16, 0.115, 0.08) * (0.25 + 1.5 * b), 0.95 * s);
        gl_FragColor = vec4(c, smoothstep(${R.toFixed(2)}, ${(R - 1.1).toFixed(2)}, length(vP)));
      }`,
  }));
  felt.position.set(...FELT, -0.2);
  g.add(felt);

  // Stregerne: hvilken vej lyset svinger. Hver har sit eget (Q, U) uden støv og støvets bidrag
  const bølger = (n) => Array.from({ length: n }, () => { const v = tal() * Math.PI * 2, k = 1.25 + 0.9 * tal(); return [Math.cos(v) * k, Math.sin(v) * k, tal() * 6.28]; });
  const qu = (liste, x, y) => {
    let q = 0, u = 0;
    for (const [a, b, f] of liste) { const c = Math.cos(a * x + b * y + f); q -= (a * a - b * b) * c; u -= 2 * a * b * c; }
    return [q / (liste.length * 0.9), u / (liste.length * 0.9)];
  };
  const lyset = bølger(9), støvet = bølger(6);
  const plads = [], uden = [], med = [];
  const A = 0.46;
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * A, y = j * A * 0.9;
    if (Math.hypot(x, y) > R - 0.45) continue;
    const e = qu(lyset, x, y), [q, u] = qu(støvet, x, y);
    plads.push(x + FELT[0], y + FELT[1], 0);
    uden.push(...e);
    med.push(-u * 2.6, q * 2.6); // drejet 45°: snoet
  }
  const lavStreger = (steder, a, b, uniforms, farve, l = 0.4) => {
    const plan = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = plan.index;
    geo.setAttribute('position', plan.attributes.position);
    geo.setAttribute('sted', new THREE.InstancedBufferAttribute(new Float32Array(steder), 3));
    geo.setAttribute('uden', new THREE.InstancedBufferAttribute(new Float32Array(a), 2));
    geo.setAttribute('med', new THREE.InstancedBufferAttribute(new Float32Array(b), 2));
    geo.instanceCount = steder.length / 3;
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uFarve: { value: farve } }, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: /* glsl */ `
        attribute vec3 sted; attribute vec2 uden, med; uniform float uStoev; varying vec2 vP;
        void main() {
          vec2 q = uden + med * uStoev;
          float v = 0.5 * atan(q.y, q.x + 1e-5);
          float l = ${l.toFixed(2)} * (0.35 + 0.65 * smoothstep(0.0, 0.7, length(q)));
          vec2 p = vec2(position.x * l, position.y * 0.062);
          float c = cos(v), s = sin(v);
          vP = position.xy * 2.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(sted + vec3(c * p.x - s * p.y, s * p.x + c * p.y, 0.0), 1.0);
        }`,
      fragmentShader: 'uniform vec3 uFarve; varying vec2 vP; void main() { gl_FragColor = vec4(uFarve, (1.0 - smoothstep(0.35, 1.0, abs(vP.y))) * smoothstep(1.0, 0.88, abs(vP.x))); }',
    }));
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  lavStreger(plads, uden, med, { uStoev: U.uStoev }, new THREE.Color(0.8, 0.66, 0.45));

  // Det, de leder efter: en hvirvel (ikke fundet, så den er hvid, og ringen er stiplet)
  const S = [-5.0, 2.75];
  const RS = 1.35;
  const sPlads = [], sUden = [];
  for (const [n, r] of [[6, 0.42], [11, 0.78], [16, 1.1]]) for (let k = 0; k < n; k++) {
    const v = (k / n) * Math.PI * 2;
    sPlads.push(S[0] + Math.cos(v) * r, S[1] + Math.sin(v) * r, 0);
    const w = 2 * (v + Math.PI / 4); // 45° skævt for radius
    sUden.push(Math.cos(w), Math.sin(w));
  }
  lavStreger(sPlads, sUden, sUden.map(() => 0), { uStoev: { value: 0 } }, new THREE.Color(0.62, 0.66, 0.74), 0.32);
  const ring = [];
  for (let k = 0; k <= 64; k++) { const v = (k / 64) * Math.PI * 2; ring.push([S[0] + Math.cos(v) * RS, S[1] + Math.sin(v) * RS, 0]); }
  const sRing = stiplet(ring, { bredde: 2, streg: 0.2, mellem: 0.15 });
  sRing.material.opacity = 0.7;
  g.add(sRing);

  // Teleskopets synsfelt: to svage streger op til feltet
  const mund = [-5.3 + 0.75, -3.75 + 2.75];
  const v0 = Math.atan2(FELT[1] - mund[1], FELT[0] - mund[0]);
  for (const t of [1, -1]) {
    const til = [FELT[0] + Math.cos(v0 + t * 1.75) * R, FELT[1] + Math.sin(v0 + t * 1.75) * R, 0];
    g.add(fuld([[...mund, 0], til], new THREE.Color(0.24, 0.42, 0.6), { bredde: 1.6, lys: [0.9, 0.35] }));
  }
  rør.rotation.z = v0 - Math.PI / 2;

  const navn = (tekst, x, y, farve) => { const s = skilt(tekst, farve, 0.52); s.position.set(x, y, 0.4); g.add(s); return s; };
  navn(N.søger, S[0] + 0.3, S[1] - RS - 0.42, '#cdd8ee');
  navn(N.teleskop, -4.7, -4.25, '#bfe6ff');
  const lysNavn = navn(N.lys, FELT[0], FELT[1] - R - 0.4, '#ffc79a');
  const støvNavn = navn(N.støv, FELT[0], FELT[1] - R - 0.4, '#d9b48c');
  g.traverse((o) => { o.renderOrder = Math.max(1, o.renderOrder); });
  sne.renderOrder = 0.8;

  let væk = false; // er støvet fjernet?
  let f = 1;
  let ur = 0;
  let sidste = false;
  function sig() {
    if (sidste) return;
    linje(væk ? T.udenStøv : T.støv);
    knapper([{ tekst: væk ? T.knapMed : T.knapStøv, id: 'stoev', gør: () => { væk = !væk; sig(); } }]);
  }
  return {
    g,
    // Det sidste billede står uden støv (så det passer: mønstret er ikke fundet), og linjen er "Sig det til en ven"
    vis(erSidste) {
      if (sidste && !erSidste) væk = false;
      sidste = erSidste;
      if (sidste) væk = true;
      sig();
    },
    opdater(dt) {
      ur += dt;
      f = Math.min(1, Math.max(0, f + (væk ? -dt : dt) / (ROLIG ? 0.5 : 2.2)));
      U.uStoev.value = blød(f);
      if (!ROLIG) U.uTid.value = ur;
      støvNavn.material.opacity = blød(f * 2 - 1);
      lysNavn.material.opacity = blød(1 - f * 2);
    },
    test: () => ({ støv: U.uStoev.value, væk, streger: plads.length / 3 }),
  };
}
