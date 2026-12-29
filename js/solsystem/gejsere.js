// Tritons to gejsere, som Voyager 2 så dem i 1989 (js/data/maaner-neptun.js): en tynd, mørk søjle, der stiger lodret op,
// og en mørk, halvgennemsigtig sky, der driver mod vest i toppens højde og toner ud. Højden og længden er de målte, i den
// rigtige størrelse. Hvor brede de er, og hvordan de bølger, er tegnet. Bevægelsen følger uret, der gives med (står stille
// i pause). Ikke bygget i Blender: Det er tynde, gennemsigtige flader, der følger målte tal og bevæger sig i en shader.

import * as THREE from 'three';
import { skilt } from '../kosmos/faelles.js';

const GRAD = Math.PI / 180;
const SØJLE = 1.1; // søjlens radius (km, tegnet)
const SKY_BRED = [2.5, 6]; // skyens halve bredde ved søjlen og ved enden (km, tegnet)
const SKY_TYK = [0.8, 1.8]; // skyens halve tykkelse (km, tegnet)

const VERTEX = /* glsl */ `
  attribute vec3 aOp;
  varying vec2 vUv; varying vec3 vOp; varying vec3 vVerden;
  void main() {
    vUv = uv;
    vOp = normalize(mat3(modelMatrix) * aOp);
    vVerden = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vVerden, 1.0);
  }`;
// uv.x: langs røgen (0 ved starten), uv.y: på tværs (0 til 1). uSky: 1 for skyen, 0 for søjlen.
const FRAGMENT = /* glsl */ `
  uniform float uTid, uStyrke, uSky, uFroe;
  uniform vec3 uSol;
  varying vec2 vUv; varying vec3 vOp; varying vec3 vVerden;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    float x = vUv.x, y = abs(vUv.y - 0.5) * 2.0;
    float n = stoej(vec2(x * mix(5.0, 22.0, uSky) - uTid * mix(1.1, 0.5, uSky) + uFroe, vUv.y * 3.0 + uFroe));
    float kant = 1.0 - smoothstep(mix(0.55, 0.45, uSky), 1.0, y + (n - 0.5) * 0.5);
    float langs = uSky > 0.5 ? (1.0 - smoothstep(0.45, 1.0, x)) * mix(0.55, 1.0, n) : 1.0;
    float a = kant * langs * mix(0.95, 0.9, uSky) * uStyrke;
    // Et bånd, der ses fra kanten, toner ud (ellers står det som en tynd, mørk streg midt i skyen)
    vec3 N = normalize(cross(dFdx(vVerden), dFdy(vVerden)));
    a *= smoothstep(0.1, 0.6, abs(dot(N, normalize(cameraPosition - vVerden))));
    if (a < 0.004) discard;
    float dag = max(dot(normalize(vOp), uSol), 0.0);
    gl_FragColor = vec4(vec3(0.075, 0.062, 0.055) * (0.1 + dag), a);
  }`;

// gejsere: [{ navn, længde, bredde }]. radius: månens radius i scenens enheder, km: enheder pr. km, højde og sky i km.
// Gruppen lægges i månens krop (længde 0° mod +x, 90° Ø mod −z og nordpolen mod +y, som kortet i maane.js).
export function lavGejsere({ gejsere, radius, km, højde, sky }) {
  const gruppe = new THREE.Group();
  const retning = (længde, bredde) => new THREE.Vector3(Math.cos(længde * GRAD) * Math.cos(bredde * GRAD), Math.sin(bredde * GRAD), -Math.sin(længde * GRAD) * Math.cos(bredde * GRAD));
  const top = radius + højde * km;
  const materiale = (erSky, frø) => new THREE.ShaderMaterial({
    uniforms: { uTid: { value: 0 }, uStyrke: { value: 0 }, uSky: { value: erSky }, uFroe: { value: frø }, uSol: { value: new THREE.Vector3(1, 0, 0) } },
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  // Et bånd: rækker af to punkter ({ a, b, op }), hvor x går fra 0 til 1 langs båndet
  function bånd(rækker) {
    const pos = [], uv = [], op = [], idx = [];
    rækker.forEach((r, i) => {
      const x = i / (rækker.length - 1);
      pos.push(...r.a.toArray(), ...r.b.toArray());
      uv.push(x, 0, x, 1);
      op.push(...r.op.toArray(), ...r.op.toArray());
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aOp', new THREE.Float32BufferAttribute(op, 3));
    g.setIndex(idx);
    return g;
  }
  const alle = gejsere.map((q, nr) => {
    const op = retning(q.længde, q.bredde);
    const øst = new THREE.Vector3(-Math.sin(q.længde * GRAD), 0, -Math.cos(q.længde * GRAD));
    const nord = new THREE.Vector3().crossVectors(op, øst);
    const mSøjle = materiale(0, nr * 7.3), mSky = materiale(1, nr * 7.3 + 3);
    // Søjlen: to bånd på tværs af hinanden fra jorden (lidt under, så der ikke er en sprække) til toppen
    const geo = [øst, nord].map((side) => bånd(Array.from({ length: 9 }, (_, i) => {
      const h = radius + (i / 8) * højde * km - (i ? 0 : 1.5 * km);
      const b = SØJLE * km * (0.7 + 0.5 * (i / 8));
      return { a: op.clone().multiplyScalar(h).addScaledVector(side, -b), b: op.clone().multiplyScalar(h).addScaledVector(side, b), op };
    })));
    const dele = geo.map((g) => new THREE.Mesh(g, mSøjle));
    // Skyen: langs breddegraden mod vest i toppens højde, et vandret og et lodret bånd
    const grader = (sky * km) / (top * Math.cos(q.bredde * GRAD)) / GRAD;
    const række = (lodret) => Array.from({ length: 41 }, (_, i) => {
      const x = i / 40, u = retning(q.længde - grader * x, q.bredde);
      const [f, t] = lodret ? SKY_TYK : SKY_BRED, b = (f + (t - f) * Math.sqrt(x)) * km;
      const ø = new THREE.Vector3(-Math.sin((q.længde - grader * x) * GRAD), 0, -Math.cos((q.længde - grader * x) * GRAD));
      const side = lodret ? u : new THREE.Vector3().crossVectors(u, ø);
      const p = u.clone().multiplyScalar(top);
      return { a: p.clone().addScaledVector(side, -b), b: p.clone().addScaledVector(side, b), op: u };
    });
    for (const lodret of [false, true]) dele.push(new THREE.Mesh(bånd(række(lodret)), mSky));
    const etiket = skilt(`Gejser: ${q.navn}`, '#ffe2c0', 1);
    etiket.visible = false;
    etiket.material.depthTest = false; // (ellers skærer månens runding skiltet over; bag horisonten gemmes det)
    etiket.renderOrder = 5;
    gruppe.add(...dele, etiket);
    return { ...q, op, dele, mat: [mSøjle, mSky], etiket, forhold: etiket.scale.x / etiket.scale.y, foran: false, ned: nr % 2 ? -1 : 1 };
  });
  gruppe.visible = false;
  const p = new THREE.Vector3(), n = new THREE.Vector3(), s = new THREE.Vector3();
  let styrkeNu = 0;
  return {
    gruppe,
    // styrke 0 til 1. navne: om skiltene må ses. De gemmes, når gejseren er bag horisonten.
    opdater({ tid, styrke, navne, sol, kamera, kamOp }) {
      styrkeNu = styrke;
      gruppe.visible = styrke > 0.005;
      if (!gruppe.visible) return;
      gruppe.updateWorldMatrix(true, false);
      const k = gruppe.getWorldScale(s).x;
      for (const q of alle) {
        for (const m of q.mat) { m.uniforms.uTid.value = tid; m.uniforms.uStyrke.value = styrke; m.uniforms.uSol.value.copy(sol); }
        gruppe.localToWorld(p.copy(q.op).multiplyScalar(radius));
        n.copy(q.op).transformDirection(gruppe.matrixWorld);
        s.copy(kamera.position).sub(p);
        const afstand = s.length();
        q.foran = n.dot(s) / afstand > 0.12;
        q.etiket.visible = navne && q.foran && styrke > 0.5;
        if (!q.etiket.visible) continue;
        // Det ene navn over sin gejser og det andet under, så de ikke rammer hinanden på en smal skærm
        const str = afstand * 0.02;
        p.addScaledVector(kamOp, q.ned * str * 1.5);
        gruppe.worldToLocal(q.etiket.position.copy(p));
        q.etiket.scale.set((q.forhold * str) / k, str / k, 1);
      }
    },
    stop() {
      for (const q of alle) {
        for (const d of q.dele) d.geometry.dispose();
        for (const m of q.mat) m.dispose();
        q.etiket.material.map?.dispose();
        q.etiket.material.dispose();
      }
    },
    // Til tests: om de ses, højden og skyens længde målt i geometrien (km), og hvilken vej skyen driver
    test() {
      return { ses: gruppe.visible, styrke: styrkeNu, gejsere: alle.map((q) => {
        const pos = q.dele[2].geometry.attributes.position, N = pos.count;
        const m = (i) => new THREE.Vector3().fromBufferAttribute(pos, i).add(new THREE.Vector3().fromBufferAttribute(pos, i + 1)).multiplyScalar(0.5);
        const a = m(0), b = m(N - 2);
        let l = 0;
        for (let i = 0; i < N - 2; i += 2) l += m(i).distanceTo(m(i + 2));
        return { navn: q.navn, højde: (a.length() - radius) / km, sky: l / km, vest: Math.atan2(-a.z, a.x) > Math.atan2(-b.z, b.x), foran: q.foran, skilt: q.etiket.visible };
      }) };
    },
  };
}
