// Sværmen i dykket ("Elektronens trin", js/lys/trin.js): Kameraet flyver gennem røret, og de andre hydrogenatomer suser forbi, til det
// når frem til ét atom. Atomerne er lyserøde skyer med en kerne og glimter i hydrogens fire farver: Mange på én gang giver rørets lys.
// Alt er ét net (én tegning): Hvert atom er en flade, shaderen vender mod kameraet og strækker lidt i fartens retning. De tones ned helt
// tæt på kameraet, så ingen flade fylder hele skærmen. gassen er en kugle om kameraet, der dækker bordet, til man er fremme.
// Gruppen står i atomet, og dens z-akse peger mod kameraet. Bruges ikke med "reducer bevægelse". Navnene i shaderne er kun ASCII.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { lysFarve } from '../data/lysfarve.js';
import { STREGKODER } from '../data/lys.js';

const ANTAL = LAV_KVALITET ? 80 : 170;
const LANGT = 17; // så langt fra atomet begynder turen …
const BAGVED = 9; // … og så langt bag atomet er der også atomer
const FRI = 0.75; // så langt fra kameraets vej holder de sig (så intet dækker atomet, man er på vej til)
const BREDT = 5;
const ANDEL = [0.5, 0.78, 0.92, 1]; // hvor tit de glimter rødt, blågrønt, blåt og violet (samme rækkefølge som STREGKODER.hydrogen)

export function lavSværm() {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  let frø = 11;
  const rnd = () => { frø = (frø * 16807) % 2147483647; return (frø - 1) / 2147483646; };
  const farver = STREGKODER.hydrogen.linjer.map(([nm]) => lysFarve(nm).map((x) => x ** 2.2));

  const plads = new Float32Array(ANTAL * 4); // x, y, z og størrelsen
  const glimt = new Float32Array(ANTAL * 4); // farven og hvornår den glimter
  for (let i = 0; i < ANTAL; i++) {
    const φ = 2 * Math.PI * rnd();
    const r = FRI + (BREDT - FRI) * Math.sqrt(rnd());
    plads.set([r * Math.cos(φ), r * Math.sin(φ), -BAGVED + (LANGT + BAGVED) * ((i + rnd()) / ANTAL), 0.42 + 0.2 * rnd()], i * 4);
    const valg = rnd();
    glimt.set([...farver[ANDEL.findIndex((a) => valg <= a)], rnd()], i * 4);
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('aPlads', new THREE.InstancedBufferAttribute(plads, 4));
  geo.setAttribute('aGlimt', new THREE.InstancedBufferAttribute(glimt, 4));
  geo.instanceCount = ANTAL;
  const fælles = { uTid: { value: 0 }, uFart: { value: 0 }, uStyrke: { value: 0 } };
  const atomer = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...fælles, tSky: { value: atomTekstur() } },
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aPlads;
      attribute vec4 aGlimt;
      uniform float uTid;
      uniform float uFart;
      varying vec2 vUv;
      varying vec3 vFarve;
      varying float vLys;
      varying float vGlimt;
      void main() {
        vec4 c = modelViewMatrix * vec4(aPlads.xyz, 1.0);
        float d = max(0.01, -c.z);
        // Fladen drejes, saa den ene side peger ud fra billedets midte. Den vej straekkes den af farten
        float ud = length(c.xy);
        vec2 langs = ud > 0.001 ? c.xy / ud : vec2(1.0, 0.0);
        float straek = 1.0 + min(2.2, uFart * 0.022 * ud / d / aPlads.w);
        vec2 q = position.xy * aPlads.w;
        c.xy += langs * q.x * straek + vec2(-langs.y, langs.x) * q.y;
        vUv = position.xy * 0.5 + 0.5;
        float f = fract(uTid * 0.55 + aGlimt.w);
        vGlimt = exp(-f * 7.0);
        vFarve = aGlimt.rgb;
        vLys = smoothstep(0.9, 3.4, d) * exp(-d * 0.055) / sqrt(straek);
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tSky;
      uniform float uStyrke;
      varying vec2 vUv;
      varying vec3 vFarve;
      varying float vLys;
      varying float vGlimt;
      void main() {
        vec4 t = texture2D(tSky, vUv);
        float r = length(vUv - 0.5) * 2.0;
        float skaer = max(0.0, 1.0 - r);
        skaer *= skaer;
        vec3 c = vec3(1.0, 0.26, 0.55) * (t.r * 0.95 + skaer * 0.16) + vec3(1.0, 0.6, 0.45) * t.g * 1.5;
        c += vFarve * vGlimt * (t.r * 1.6 + skaer * 1.5);
        gl_FragColor = vec4(c * vLys * uStyrke, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  atomer.frustumCulled = false;
  atomer.renderOrder = 10;

  // Gassen: en kugle om kameraet med lyset fra resten af røret forude. Den dækker alt, der har en lavere renderOrder
  const gas = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 20), new THREE.ShaderMaterial({
    uniforms: { uFrem: { value: new THREE.Vector3() }, uGas: { value: 0 } },
    transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vRet;
      void main() {
        vRet = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFrem;
      uniform float uGas;
      varying vec3 vRet;
      void main() {
        float g = max(0.0, dot(normalize(vRet), uFrem));
        vec3 c = mix(vec3(0.006, 0.001, 0.009), vec3(0.036, 0.005, 0.024), smoothstep(0.6, 1.0, g)) + vec3(0.1, 0.014, 0.05) * pow(g, 90.0);
        gl_FragColor = vec4(c, uGas);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  gas.frustumCulled = false;
  gas.renderOrder = 8;
  const skær = glød(0xff5c9e, 3.4, 0); // atomet, man er på vej til, lyser som de andre, til man er fremme
  skær.material.depthTest = false;
  skær.renderOrder = 9;
  gruppe.add(gas, atomer, skær);

  const z = new THREE.Vector3(0, 0, 1);
  let styrke = 0;
  let mål = 0;
  return {
    gruppe,
    ANTAL,
    LANGT,
    // Begynd i atomets midte med kameraet i retningen ret, og ret den igen, hvis skærmen drejes undervejs
    stil(midte, ret) {
      gruppe.position.copy(midte);
      gruppe.quaternion.setFromUnitVectors(z, ret);
      gas.material.uniforms.uFrem.value.copy(ret).negate();
    },
    vis(til) {
      gruppe.visible = til;
      styrke = mål = til ? 1 : 0;
      fælles.uTid.value = 0;
      tegn();
    },
    væk() { mål = 0; }, // (toner ud: bordet og trappen kommer frem)
    opdater(dt, fart) {
      if (!gruppe.visible) return;
      fælles.uTid.value += dt;
      fælles.uFart.value = fart;
      styrke = mål > styrke ? mål : Math.max(mål, styrke - dt / 0.85);
      tegn();
      if (styrke <= 0) gruppe.visible = false;
    },
    tilstand: () => ({ synlig: gruppe.visible, styrke, antal: ANTAL }),
  };
  function tegn() {
    const s = styrke * styrke * (3 - 2 * styrke);
    fælles.uStyrke.value = s;
    gas.material.uniforms.uGas.value = s;
    skær.material.opacity = 0.2 * s;
  }
}

// Et atom som billede: skyens prikker (rød kanal) og kernen (grøn kanal)
let tekstur = null;
function atomTekstur() {
  if (tekstur) return tekstur;
  const N = 128;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  g.globalCompositeOperation = 'lighter';
  let frø = 5;
  const rnd = () => { frø = (frø * 16807) % 2147483647; return (frø - 1) / 2147483646; };
  for (let i = 0; i < 520; i++) {
    const r = N * 0.4 * Math.cbrt(rnd()) * (0.45 + 0.55 * rnd());
    const φ = 2 * Math.PI * rnd();
    const x = N / 2 + r * Math.cos(φ), y = N / 2 + r * Math.sin(φ);
    const p = g.createRadialGradient(x, y, 0, x, y, 2.6);
    p.addColorStop(0, 'rgba(190, 0, 0, 1)');
    p.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = p;
    g.fillRect(x - 3, y - 3, 6, 6);
  }
  const k = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, 9);
  k.addColorStop(0, 'rgba(0, 255, 0, 1)');
  k.addColorStop(0.35, 'rgba(0, 190, 0, 1)');
  k.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = k;
  g.fillRect(N / 2 - 10, N / 2 - 10, 20, 20);
  tekstur = new THREE.CanvasTexture(c);
  return tekstur;
}
