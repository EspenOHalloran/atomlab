// Cellekernens hinde med porerne: den samme kerne som i cellen (js/liv/celle-blender.js), bare tættere på, så zoomet passer sammen.
// Porerne ligger på de samme steder i de to tegninger (GLSL_PORE). Her fylder kernen hele billedet, så stedet for den nærmeste pore er regnet ud én
// gang og gemt i et terningkort: Hver pixel slår det op i stedet for at regne.
// Bagsiden er mørk og ligger bag trådene. Forsiden er næsten gennemsigtig på midten, så man ser ind på trådene.

import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { hentStøj, lysFor, GLSL_STØJ, GLSL_LYS, SLUT } from './vaeske.js';

export const KERNE_FARVE = 0x8a4dff;
export const R_KERNE = 7; // kernens radius i cellen. Porernes mål herunder er i den målestok

export const GLSL_PORE = /* glsl */ `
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
  }`;

// Terningkortet: rgb er vejen til den nærmeste pore og a afstanden (på en kugle med radius 1)
const VEJ = 0.036, LANGT = 0.05;
function malPorer() {
  const { renderer } = verden, før = renderer.getRenderTarget();
  const kort = new THREE.WebGLCubeRenderTarget(512, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const mal = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { uSide: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
      ${GLSL_PORE}
      uniform int uSide;
      varying vec2 vUv;
      void main() {
        vec2 s = vUv * 2.0 - 1.0;
        vec3 n = normalize(uSide == 0 ? vec3(1.0, -s.y, -s.x) : uSide == 1 ? vec3(-1.0, -s.y, s.x) : uSide == 2 ? vec3(s.x, 1.0, s.y)
          : uSide == 3 ? vec3(s.x, -1.0, -s.y) : uSide == 4 ? vec3(s.x, -s.y, 1.0) : vec3(-s.x, -s.y, -1.0));
        vec4 q = pore(n.xzy); // (mønstrets poler, hvor porerne står på rækker, vender op og ned)
        float d = sqrt(q.w);
        gl_FragColor = vec4(q.xzy * min(1.0, ${VEJ} / max(d, 1e-5)) / ${(2 * VEJ).toFixed(3)} + 0.5, min(d / ${LANGT}, 1.0));
      }`,
    blending: THREE.NoBlending, depthTest: false, depthWrite: false,
  }));
  kort.texture.generateMipmaps = false;
  for (let i = 0; i < 6; i++) {
    kort.texture.generateMipmaps = i === 5; // (de små udgaver laves, når alle seks sider er der)
    mal.material.uniforms.uSide.value = i;
    renderer.setRenderTarget(kort, i);
    mal.render(renderer);
  }
  renderer.setRenderTarget(før);
  mal.material.dispose();
  mal.dispose();
  return kort.texture;
}

// To kugler om trådene: { bag, foran, mal(), sæt(a) }. mal() laver terningkortet, første gang kernen vises, og sæt(a) toner dem.
// Kernen fylder det meste af billedet, så lyset og de store skyer regnes i punkterne. Hver pixel på forsiden slår kun poren op, og kun i ét lag af kortet
export function lavKernehinde(radius) {
  const U = { uOpacitet: { value: 1 }, uKam: { value: new THREE.Vector3(0, 0, 60) }, uLys: { value: new THREE.Vector3(0, 1, 0) }, uStoj: { value: hentStøj() }, uPorer: { value: null }, uLag: { value: 0 }, uFarve: { value: new THREE.Color(KERNE_FARVE) } };
  const materiale = (punkt, pixel, side) => new THREE.ShaderMaterial({
    uniforms: U, side, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      ${GLSL_STØJ}
      ${GLSL_LYS}
      uniform vec3 uKam; uniform vec3 uFarve;
      varying vec3 vN; varying vec3 vFarve; varying float vKant;
      void main() {
        vec3 n = normalize(position), v = normalize(uKam - position);
        vN = n;
        ${punkt}
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFarve; uniform vec3 uLys; uniform float uOpacitet; uniform float uLag; uniform samplerCube uPorer;
      varying vec3 vN; varying vec3 vFarve; varying float vKant;
      void main() {
        ${pixel}
        ${SLUT}
      }`,
  });
  const form = new THREE.SphereGeometry(radius, LAV_KVALITET ? 64 : 88, LAV_KVALITET ? 44 : 60);
  // Bagsiden: hindens inderside, mørk og uden porer, for forsidens porer ligger alligevel foran
  const bag = new THREE.Mesh(form, materiale(/* glsl */ `
        float s = stoj(n * 3.4);
        vKant = 0.0;
        vFarve = uFarve * (0.014 + 0.050 * s * s + 0.18 * pow(1.0 - max(-dot(n, v), 0.0), 2.5));`, /* glsl */ `
        gl_FragColor = vec4(vFarve, uOpacitet);`, THREE.BackSide));
  // Forsiden: tydelig i kanten og næsten væk på midten
  const foran = new THREE.Mesh(form, materiale(/* glsl */ `
        vKant = 1.0 - max(dot(n, v), 0.0);
        vFarve = belys(uFarve * (0.55 + 0.35 * stoj(n * 6.0)), n, v, 1.0, 0.0) + uFarve * pow(vKant, 2.6) * 0.95;`, /* glsl */ `
        vec4 t = textureLod(uPorer, vN, uLag);
        float d = t.a * ${(LANGT * R_KERNE).toFixed(3)};
        float hul = smoothstep(0.13, 0.06, d);
        float ring = max(smoothstep(0.23, 0.17, d) - hul, 0.0);
        // Kanten af poren hælder: lys på den side, der vender mod lampen, og mørk på den anden
        float haeld = dot(t.rgb - 0.5, uLys) * 2.0;
        vec3 c = min(vFarve * (1.0 + 0.9 * haeld * ring), vec3(1.0)); // (en meget lys kant bliver til prikker, der flimrer, med gløden)
        float daek = 0.03 + 0.87 * vKant * vKant + ring * (0.11 + 0.40 * vKant);
        gl_FragColor = vec4(c, min(daek, 1.0) * (1.0 - 0.75 * hul) * uOpacitet);`, THREE.FrontSide));
  foran.renderOrder = 0.5;
  const størrelse = new THREE.Vector2();
  bag.onBeforeRender = (renderer, _s, kamera) => {
    bag.worldToLocal(U.uKam.value.copy(kamera.position));
    lysFor(U.uLys.value, bag);
    // Det lag af kortet, der har omtrent så mange pixel som skærmen (midt på kernen: 326 punkter pr. radian i det største)
    const pixel = (renderer.getDrawingBufferSize(størrelse).y / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)))) * (radius / Math.max(1, U.uKam.value.length() - radius * 0.6));
    U.uLag.value = THREE.MathUtils.clamp(Math.round(Math.log2(326 / pixel)), 0, 4);
  };
  return {
    bag, foran,
    mal() { U.uPorer.value ??= malPorer(); },
    // Helt fremme er bagsiden tæt og tegnes efter trådene, så det skjulte ikke regnes. Mens kernen toner, tegnes den først
    sæt(a) {
      const hel = a >= 0.995;
      bag.renderOrder = hel ? 0.2 : -2;
      bag.material.blending = hel ? THREE.NoBlending : THREE.NormalBlending;
      bag.material.depthWrite = hel;
    },
  };
}
