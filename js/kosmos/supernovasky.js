// Supernovaens sky: gassen, der bliver kastet ud, som et net af tynde, lysende tråde i flere skaller uden på hinanden
// (24. december 2026, løft nr. 1 i docs/drejebog-introtur.md). Vurderet til Blender: nej, gas laves i en shader.
//
// Sådan virker det: Trådene tegnes én gang i et kort hele vejen rundt (en terning med seks sider, MØNSTER herunder), mens
// stjernen stadig lever, én side pr. billede. Bagefter er skyen kun nogle få kugler, der bliver større og slår op i kortet én gang
// pr. pixel, så den er billig nok til en tablet. Gas, der flyver lige ud, beholder sin form og bliver bare større, så det
// samme kort passer hele tiden. Hver skal er ét af stjernens lag og har lagets farve.
// Skallerne tegnes bagfra: den fjerne halvdel udefra og ind, så den nære indefra og ud. Tæt gas dæmper det, der er bagved.

import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { verden } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { lavShadereFørst } from '../solsystem/shadere.js';

// Kortets fire kanaler: r = de store tråde, g = de fine tråde, b = blød gas, a = hvor der er mest gas
const MØNSTER = `
  uniform mat3 uSide;
  uniform vec3 uFroe;
  varying vec2 vUv;
  vec3 h33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
  }
  float gn(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(mix(dot(h33(i), f), dot(h33(i + vec3(1, 0, 0)), f - vec3(1, 0, 0)), u.x),
                   mix(dot(h33(i + vec3(0, 1, 0)), f - vec3(0, 1, 0)), dot(h33(i + vec3(1, 1, 0)), f - vec3(1, 1, 0)), u.x), u.y),
               mix(mix(dot(h33(i + vec3(0, 0, 1)), f - vec3(0, 0, 1)), dot(h33(i + vec3(1, 0, 1)), f - vec3(1, 0, 1)), u.x),
                   mix(dot(h33(i + vec3(0, 1, 1)), f - vec3(0, 1, 1)), dot(h33(i + vec3(1, 1, 1)), f - vec3(1, 1, 1)), u.x), u.y), u.z);
  }
  vec3 gn3(vec3 p) { return vec3(gn(p + 7.1), gn(p.yzx + 23.7), gn(p.zxy + 51.3)); }
  // Tråde: der, hvor støjen går gennem nul. Hver finere runde sidder på den forrige, så de små tråde gror ud af de store
  float traade(vec3 q, float f, float smal) {
    float sum = 0.0;
    float a = 1.0;
    float for_ = 1.0;
    for (int i = 0; i < 6; i++) {
      float n = exp(-abs(gn(q * f + float(i) * 13.7)) * smal);
      n *= n;
      sum += a * n * for_;
      for_ = clamp(n * 1.5 + 0.12, 0.0, 1.0);
      f *= 2.03;
      a *= 0.72;
    }
    return sum;
  }
  void main() {
    vec3 d = normalize(uSide * vec3(vUv * 2.0 - 1.0, 1.0));
    vec3 p = d * 1.5 + uFroe;
    vec3 q = p + 0.85 * gn3(p * 1.15);
    q += 0.30 * gn3(q * 2.9);
    q += 0.10 * gn3(q * 7.3);
    float gas = 0.5 + 0.9 * gn(p * 1.2 + 3.1) + 0.45 * gn(q * 2.6 + 9.2);
    float bloed = 0.5 + 0.7 * gn(q * 1.7) + 0.4 * gn(q * 3.6 + 4.4) + 0.24 * gn(q * 7.7 + 8.8) + 0.14 * gn(q * 16.0);
    float store = traade(q, 1.35, 5.5) / 1.9;
    float fine = traade(q + 31.7, 3.4, 4.2) / 1.7;
    gl_FragColor = clamp(vec4(store, fine, bloed, gas), 0.0, 1.0);
  }`;

const VERTEX = `
  attribute vec4 aSkal;   // startradius, fart, bule, drejning
  attribute vec4 aSlags;  // traade, bloed gas, kant (chokfronten), taethed
  attribute vec3 aFarve1;
  attribute vec3 aFarve2;
  uniform samplerCube uMoenster;
  uniform float uS;
  uniform float uBule;
  uniform float uTid;
  varying vec3 vRet;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec4 vSlags;
  varying vec3 vFarve1;
  varying vec3 vFarve2;
  varying float vDyb;
  vec3 drej(vec3 d) {
    float v = aSkal.w + uTid * 0.004 * (1.0 + aSkal.w);
    float c = cos(v), s = sin(v);
    d = vec3(c * d.x + s * d.z, d.y, c * d.z - s * d.x);
    return vec3(d.x, 0.878 * d.y - 0.479 * d.z, 0.479 * d.y + 0.878 * d.z);
  }
  float radius(vec3 d) {
    vec4 m = textureLod(uMoenster, drej(d), 4.0);
    return 1.0 + uBule * aSkal.z * ((m.a - 0.5) * 1.1 + (m.b - 0.5) * 0.7 - (m.r - 0.35) * 0.5);
  }
  void main() {
    vec3 d = normalize(position);
    vec3 t1 = normalize(abs(d.y) < 0.9 ? cross(d, vec3(0, 1, 0)) : cross(d, vec3(1, 0, 0)));
    vec3 t2 = cross(d, t1);
    float r = radius(d);
    float e = 0.06;
    vec3 a = normalize(d + e * t1);
    vec3 b = normalize(d + e * t2);
    vec3 n = normalize(cross(a * radius(a) - d * r, b * radius(b) - d * r));
    if (dot(n, d) < 0.0) n = -n;
    float R = aSkal.x + aSkal.y * uS;
    vec4 mv = modelViewMatrix * vec4(d * r * R, 1.0);
    vRet = drej(d);
    vNormal = normalMatrix * n;
    vView = -mv.xyz;
    vSlags = aSlags;
    vFarve1 = aFarve1;
    vFarve2 = aFarve2;
    vDyb = dot(normalize(normalMatrix * d), normalize(vView));
    gl_Position = projectionMatrix * mv;
  }`;

const FRAGMENT = `
  uniform samplerCube uMoenster;
  uniform float uTraad;
  uniform float uVarm;
  uniform float uLys;
  varying vec3 vRet;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec4 vSlags;
  varying vec3 vFarve1;
  varying vec3 vFarve2;
  varying float vDyb;
  void main() {
    vec4 m = textureCube(uMoenster, normalize(vRet));
    float ndv = abs(dot(normalize(vNormal), normalize(vView)));
    // En tynd skal ses tykkest i kanten, hvor man kigger langs med den
    float kant = 1.0 / (ndv + 0.22);
    float gas = smoothstep(0.22, 0.85, m.a);
    float store = smoothstep(0.16, 0.95, m.r);
    float fine = smoothstep(0.22, 1.0, m.g);
    float traad = (store * store * 1.5 + fine * (0.25 + store) * 0.75) * (0.18 + 1.1 * gas);
    float taage = m.b * m.b * (0.25 + 0.75 * gas);
    float glat = 0.35 + 0.55 * m.b + 0.5 * store;
    float lys = mix(glat, vSlags.x * traad + vSlags.y * taage, uTraad) * mix(1.0, kant * 0.55, vSlags.z < 0.5 ? 0.75 : 1.0);
    // Chokfronten ses kun i kanten
    lys = mix(lys, vSlags.z * kant * kant * kant * 0.02 * (0.35 + fine + store), step(0.5, vSlags.z));
    vec3 farve = mix(vFarve1, vFarve2, smoothstep(0.38, 0.62, m.b + (m.a - 0.5) * 0.4));
    // De taetteste tråde er lysest og lidt hvidere
    farve = mix(farve, vec3(1.0, 0.95, 0.88), 0.35 * smoothstep(0.5, 1.4, traad));
    farve = mix(farve, vec3(1.0, 0.86, 0.68) * 1.5, uVarm);
    float fjern = mix(0.62, 1.0, smoothstep(-0.4, 0.4, vDyb));
    float daek = clamp(vSlags.w * (0.2 * taage + traad) * mix(2.5, 1.0, uTraad), 0.0, 0.75);
    gl_FragColor = vec4(farve * lys * uLys * fjern, daek);
  }`.replace('tråde er', 'traade er');

// Terningens seks sider (OpenGL's rækkefølge): kolonnerne er hen ad siden, op ad siden og lige ud
const SIDER = [
  [0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0],
  [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1],
].map((s) => new THREE.Matrix3().fromArray(s));

const STØRST = 23; // hvor stor den yderste skal af gas bliver (chokfronten er lidt foran)
export const GASFART = { bremse: 0.28 }; // strækning = fart · (1 - e^(-bremse·t)) / bremse
const strækning = (t) => (1 - Math.exp(-GASFART.bremse * t)) / GASFART.bremse;

// lag: [navn, ydre radius, farve] udefra og ind (stjernens lag). Uden for trinnet Normal deler to lag en skal.
export function lavSupernovaSky(lag) {
  const farve = (i) => new THREE.Color(lag[i][2]);
  const slut = [1, 0.88, 0.77, 0.66, 0.56, 0.45, 0.32]; // hvor langt hvert lag når, når det yderste er nået til 1
  const skal = (a, b, i, tråde = 1, blød = 0.5) => ({ start: lag[a][1], slut: slut[a], c1: farve(a), c2: farve(b), bule: 0.42 + 0.05 * i, drej: 0.17 * i, slags: [tråde, blød, 0, 0.5] });
  const skaller = efterTrin(
    [skal(0, 1, 0, 1.25), skal(2, 3, 1, 1.2), skal(4, 5, 2, 1.2), skal(6, 5, 3)],
    [skal(0, 1, 0), skal(1, 0, 1), skal(2, 1, 2), skal(3, 2, 3), skal(4, 3, 4), skal(5, 4, 5), skal(6, 5, 6)],
  );
  const chok = { start: lag[0][1], slut: 1.13, c1: new THREE.Color(0.75, 0.85, 1.1), c2: new THREE.Color(1.1, 0.7, 0.8), bule: 0.2, drej: 0.5, slags: [0, 0, 1, 0] };
  const alle = [chok, ...skaller];

  const uniforms = {
    uMoenster: { value: null }, uS: { value: 0 }, uBule: { value: 0 }, uTid: { value: 0 },
    uTraad: { value: 0 }, uVarm: { value: 1 }, uLys: { value: 1 },
  };
  const materiale = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
  });
  // To halvdele med den samme shader. Den fjerne har trekanterne vendt om, så det er indersiden, der ses
  const kugle = new THREE.SphereGeometry(1, efterTrin(64, 96, 128), efterTrin(40, 64, 84));
  const halvdel = (nær) => {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', kugle.attributes.position);
    const i = kugle.index.array.slice();
    if (!nær) for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]];
    geo.setIndex(new THREE.BufferAttribute(i, 1));
    const r = nær ? [...alle].reverse() : alle;
    const sæt = (navn, n, f) => geo.setAttribute(navn, new THREE.InstancedBufferAttribute(new Float32Array(r.flatMap(f)), n));
    sæt('aSkal', 4, (x) => [x.start, (x.slut * STØRST - x.start) * GASFART.bremse, x.bule, x.drej]);
    sæt('aSlags', 4, (x) => x.slags);
    sæt('aFarve1', 3, (x) => x.c1.toArray());
    sæt('aFarve2', 3, (x) => x.c2.toArray());
    geo.instanceCount = r.length;
    const net = new THREE.Mesh(geo, materiale);
    net.frustumCulled = false;
    net.renderOrder = nær ? 1 : -1; // neutronstjernen (0) står inde i skyen
    return net;
  };
  const gruppe = new THREE.Group();
  gruppe.add(halvdel(false), halvdel(true));
  gruppe.visible = false;

  // Kortet med trådene
  const mål = new THREE.WebGLCubeRenderTarget(efterTrin(512, 1024), {
    generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
  });
  uniforms.uMoenster.value = mål.texture;
  const tegner = new THREE.ShaderMaterial({
    uniforms: { uSide: { value: new THREE.Matrix3() }, uFroe: { value: new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(40) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: MØNSTER, depthTest: false, depthWrite: false,
  });
  const flade = new FullScreenQuad(tegner);
  let side = 0; // den næste side, der skal tegnes
  let må = false; // shaderen til kortet er klar
  let væk = false;
  function tegnSide() {
    const { renderer } = verden;
    const før = renderer.getRenderTarget();
    tegner.uniforms.uSide.value.copy(SIDER[side]);
    mål.texture.generateMipmaps = side === 5; // (de mindre udgaver laves, når hele terningen er tegnet)
    renderer.setRenderTarget(mål, side);
    flade.render(renderer);
    renderer.setRenderTarget(før);
    side++;
  }
  lavShadereFørst(flade._mesh ?? gruppe, () => !væk, { mål, færdig: () => { må = true; } });

  return {
    gruppe,
    // Kortet tegnes en side ad gangen, mens stjernen lever. alt: resten med det samme (man trykkede, før det var færdigt)
    forbered(alt = false) {
      while (side < 6 && (må || alt)) { tegnSide(); if (!alt) break; }
    },
    klar: () => side >= 6,
    // et: sekunder siden eksplosionen
    opdater(et) {
      uniforms.uS.value = strækning(et);
      uniforms.uTid.value = et;
      uniforms.uBule.value = 1 - Math.exp(-et * 0.8);
      uniforms.uTraad.value = THREE.MathUtils.smoothstep(et, 0.3, 2.6);
      uniforms.uVarm.value = Math.max(0, 1 - et / 2.6) ** 1.3;
      uniforms.uLys.value = 0.85 + 1.1 * Math.exp(-et * 1.1);
    },
    ryd() { væk = true; mål.dispose(); tegner.dispose(); flade.dispose(); kugle.dispose(); },
  };
}
