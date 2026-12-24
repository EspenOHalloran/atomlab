// Huygens-sonden fra Blender (docs/kode/maaner-huygens.md): modulet, varmeskjoldet, bagdækslet og den gyldne folie i stedet for de enkle former i
// nedtur.js. Alle får den (?huygens=gammel viser de enkle former og henter intet). Formerne laves af billeder/huygens/lav_sonde.py (kilderne i KILDER.md der).
//
// Lyset: I hvert punkt er kun tonen og udsynet (AO) bagt. Solen, disen og lampen er nedturens egne, så farverne følger med turen. Metal er sort uden
// noget at spejle, så i disen spejler det en lille udgave af disen (DIS). Intet må lyse mere end LOFT, for sonden var engang kridhvid og glødende
// (brugerens skærmbilleder 22. november 2026).

import * as THREE from 'three';
import { verden } from '../scene3d.js';
import { lavMappe, former, sætForm } from '../blender/bagt.js';
import { lavHentModel } from '../blender/hent.js';

const R = 0.35; // huygens.r i nedtur.js og R i lav_sonde.py
const G = Math.PI / 180;
const LOFT = { rum: 0.72, dis: 0.55 }; // (gløden starter ved 0,82)
const DELE = { rum: ['skjold_lak', 'daeksel_lak', 'folie_metal', 'vindue_lak'], dis: ['modul_metal', 'modul_lak', 'bomme_metal'] };
const RÆKKE = 5; // sondens plads i tegnerækken i rummet (landhuygens.js sætter skæret lige før eller efter)
const FOLIE = ['folie_metal', 'vindue_lak'];
// Faldskærmens tre liner sidder i beslagene på toppladen (LINER i lav_sonde.py), og lampen sidder i kameraets hoved i ringens kant (DISR)
const BESLAG = [90, 210, 330].map((v) => new THREE.Vector3(Math.cos(v * G) * 0.755, 0.70, Math.sin(v * G) * 0.755).multiplyScalar(R));
export const LAMPE = new THREE.Vector3(Math.cos(12 * G) * 1.085, -0.09, Math.sin(12 * G) * 1.085).multiplyScalar(R);

// Det, metallet spejler i disen (lineært, som kuplen i nedtur.js): lysest mod Solen, mørkere ned mod jorden. (Billedet skal være mindst 64
// bredt. Med 32 giver PMREMGenerator en tom spejling, og siderne bliver sorte)
function disensSpejling(sol) {
  const B = 128, H = 64, d = new Float32Array(B * H * 4), n = new THREE.Vector3();
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const op = ((y + 0.5) / H - 0.5) * Math.PI, om = ((x + 0.5) / B - 0.5) * 2 * Math.PI;
    n.set(Math.cos(op) * Math.cos(om), Math.sin(op), Math.cos(op) * Math.sin(om));
    const ned = THREE.MathUtils.smoothstep(-n.y, -0.05, 0.55), s = 1 + 0.9 * Math.max(0, n.dot(sol)) ** 3;
    const k = THREE.MathUtils.lerp(0.95 + 0.35 * Math.max(0, n.y), 0.22, ned) * s;
    d.set([0.62 * k, 0.235 * k, 0.062 * k, 1], (y * B + x) * 4);
  }
  const t = new THREE.DataTexture(d, B, H, THREE.RGBAFormat, THREE.FloatType, THREE.EquirectangularReflectionMapping);
  t.needsUpdate = true;
  const pmrem = new THREE.PMREMGenerator(verden.renderer);
  const mål = pmrem.fromEquirectangular(t);
  pmrem.dispose();
  t.dispose();
  return mål;
}

// slags: 'metal', 'lak' eller 'folie' (krøllet, og den kan brænde væk)
function materiale(slags, sted, u, envMap) {
  const folie = slags === 'folie';
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: slags === 'lak' ? 0 : 1, roughness: slags === 'lak' ? 0.62 : folie ? 0.30 : 0.36, envMap, side: folie ? THREE.DoubleSide : THREE.FrontSide });
  if (sted === 'rum') m.color.setScalar(folie ? 0.7 : 0.42); // (sollyset i rummet er stærkt: uden det rammer alt loftet, og formen forsvinder)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vSted;\nvoid main() {\nvSted = position;');
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', /* glsl */ `
        uniform float uLampe, uBraendt;
        varying vec3 vSted;
        ${folie ? /* glsl */ `
        uniform mat3 normalMatrix;
        float hash1( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
        // Blød støj med hældning: x er højden (0-1), yzw er hældningen
        vec4 stoej( vec3 p ) {
          vec3 i = floor( p ), w = fract( p );
          vec3 u = w * w * w * ( w * ( w * 6.0 - 15.0 ) + 10.0 ), du = 30.0 * w * w * ( w * ( w - 2.0 ) + 1.0 );
          float a = hash1( i ), b = hash1( i + vec3( 1, 0, 0 ) ), c = hash1( i + vec3( 0, 1, 0 ) ), d = hash1( i + vec3( 1, 1, 0 ) );
          float e = hash1( i + vec3( 0, 0, 1 ) ), f = hash1( i + vec3( 1, 0, 1 ) ), g = hash1( i + vec3( 0, 1, 1 ) ), h = hash1( i + 1.0 );
          float k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + g, k6 = a - b - e + f, k7 = - a + b + c - d + e - f - g + h;
          return vec4( a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z,
            du * vec3( k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y ) );
        }
        // Folder med en skarp ryg, hvor støjen går gennem midten. De toner ud, når de bliver mindre end et par pixel (ellers glimter de)
        vec3 folder( vec4 n, float fv ) { return n.yzw * clamp( ( n.x - 0.5 ) * 14.0, - 1.0, 1.0 ) * ( 1.0 - smoothstep( 0.15, 0.55, fv ) ); }` : ''}
        void main() {
        ${folie ? `vec4 kr1 = stoej( vSted * vec3( 5.0, 8.0, 5.0 ) ), kr2 = stoej( vSted * 15.0 + 7.0 + kr1.x * 2.0 ), kr3 = stoej( vSted * 37.0 + 3.0 );
        float fv = length( fwidth( vSted ) );
        float braend = 0.5 * kr1.x + 0.3 * kr2.x + 0.2 * kr3.x - ( uBraendt * 1.0 - 0.08 );
        if ( braend < 0.0 ) discard;` : ''}`)
      .replace('#include <normal_fragment_maps>', folie ? `vec3 fold = normalMatrix * ( 0.17 * folder( kr1, fv * 6.0 ) + 0.15 * folder( kr2, fv * 15.0 ) + 0.10 * folder( kr3, fv * 37.0 ) );
        normal = normalize( normal - ( fold - normal * dot( fold, normal ) ) );` : '#include <normal_fragment_maps>')
      .replace('#include <aomap_fragment>', /* glsl */ `
        float udsyn = vColor.a;
        reflectedLight.indirectDiffuse *= udsyn;
        reflectedLight.indirectSpecular *= mix( 0.12, 1.0, udsyn );
        reflectedLight.directDiffuse *= mix( 0.35, 1.0, udsyn );
        reflectedLight.directSpecular *= mix( 0.2, 1.0, udsyn );
        // Lampens varme skær fra jorden under sonden
        float nedad = max( 0.0, 0.35 - inverseTransformDirection( normal, viewMatrix ).y );
        totalEmissiveRadiance += diffuseColor.rgb * vec3( 0.30, 0.17, 0.06 ) * nedad * udsyn * uLampe;
        ${folie ? 'totalEmissiveRadiance += vec3( 1.0, 0.32, 0.05 ) * ( 1.0 - smoothstep( 0.0, 0.07, braend ) ) * step( 0.001, uBraendt );' : ''}`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        float lysest = max( 1e-4, max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ) );
        outgoingLight *= ${folie ? `( 1.0 - exp( - lysest / ${LOFT[sted].toFixed(2)} ) ) * ${LOFT[sted].toFixed(2)} / lysest` : `min( 1.0, ${LOFT[sted].toFixed(2)} / lysest )`}; // (farven holdes. På folien er loftet blødt, så folderne også ses i det lyse)
        diffuseColor.a = 1.0; // (alfa er udsynet og ikke gennemsigtighed, også når sonden tegnes efter disen)
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `huygens-${slags}-${sted}`;
  return m;
}

// Sonden ét sted. sted: 'rum' (skjoldet, dækslet og folien) eller 'dis' (modulet under faldskærmen). Giver det, nedtur.js og landhuygens.js bruger
function lavSonde(form, sted, gruppe, sol) {
  const u = { uLampe: { value: 0 }, uBraendt: { value: 0 } };
  const spejling = sted === 'dis' ? disensSpejling(sol) : null;
  const M = Object.fromEntries((sted === 'dis' ? ['metal', 'lak'] : ['lak', 'folie']).map((s) => [s, materiale(s, sted, u, spejling?.texture ?? null)]));
  const net = DELE[sted].map((navn) => sætForm(form, navn, M[navn === 'folie_metal' ? 'folie' : navn.split('_')[1]], gruppe));
  for (const m of net) m.receiveShadow = false;
  // I rummet tegnes sonden efter Titans dis. Ellers lægger hele disen sig oven på den fra ca. 400 km (helt under ca. 250), selv om den er tættest på kameraet
  if (sted === 'rum') {
    for (const m of net) m.renderOrder = RÆKKE;
    for (const m of Object.values(M)) m.transparent = m.forceSinglePass = true;
  }
  // Linerne fra de tre beslag op til faldskærmen (i sondens egne koordinater, så de drejer med)
  const punkter = new Float32Array(18);
  BESLAG.forEach((b, i) => b.toArray(punkter, i * 6));
  const liner = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(punkter, 3)), new THREE.LineBasicMaterial({ color: 0x8a6c52 }));
  liner.frustumCulled = false;
  if (sted === 'dis') gruppe.add(liner);
  const top = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return {
    række: RÆKKE,
    // Faldskærmens samlingspunkt (i den gruppe, sonden hænger i)
    linerTil(punkt) {
      top.copy(punkt).applyAxisAngle(Y, -gruppe.rotation.y);
      for (let i = 0; i < 3; i++) top.toArray(punkter, i * 6 + 3);
      liner.geometry.attributes.position.needsUpdate = true;
    },
    // dis: disens styrke i den højde. lampe: 0-1
    lys(dis, lampe) {
      for (const m of Object.values(M)) m.envMapIntensity = dis;
      u.uLampe.value = lampe;
    },
    // Folien brænder væk på vej ind (0: hel, 1: væk)
    brænd(x) {
      u.uBraendt.value = x;
      for (const m of net) if (FOLIE.includes(m.name)) m.visible = x < 1 && !(m.name === 'vindue_lak' && x > 0.4);
    },
    tilstand: () => ({ dele: net.filter((m) => m.visible).map((m) => m.name), brændt: u.uBraendt.value, lampe: u.uLampe.value }),
    stop() { spejling?.dispose(); },
  };
}

const hent = async () => {
  const form = await former(lavMappe('huygens'), 'huygens');
  return { sonde: (sted, gruppe, sol) => lavSonde(form, sted, gruppe, sol) };
};
export const lavHentHuygens = (valg) => lavHentModel({ ...valg, hent, navn: 'Huygens', tekst: 'Henter Huygens …' });
