// Huygens-sonden fra Blender (docs/kode/maaner-huygens.md): modulet, varmeskjoldet, bagdækslet og den gyldne folie i stedet for de enkle former i
// nedtur.js. Hentes og vises kun med ?huygens=blender, til det er valgt. Formerne laves af billeder/huygens/lav_sonde.py (kilderne i KILDER.md der).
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
        vec3 hash3( vec3 p ) { return fract( sin( vec3( dot( p, vec3( 127.1, 311.7, 74.7 ) ), dot( p, vec3( 269.5, 183.3, 246.1 ) ), dot( p, vec3( 113.5, 271.9, 124.6 ) ) ) ) * 43758.5453 ); }
        // Krøllet folie: små flader, der hver vender lidt sin egen vej
        vec4 krolle( vec3 p ) {
          vec3 i = floor( p ), f = fract( p );
          float d = 9.0;
          vec3 bedst = vec3( 0.0 );
          for ( int k = 0; k < 8; k ++ ) {
            vec3 g = vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( k >> 2 ) );
            vec3 h = hash3( i + g );
            vec3 q = g + ( h - 0.5 ) * 0.9 - f;
            float dd = dot( q, q );
            if ( dd < d ) { d = dd; bedst = h; }
          }
          return vec4( bedst - 0.5, bedst.x );
        }
        void main() {
        ${folie ? `vec4 kr1 = krolle( vSted * 9.0 ), kr2 = krolle( vSted * 23.0 + 7.0 );
        float braend = 0.55 * kr1.w + 0.45 * kr2.w - ( uBraendt * 1.25 - 0.12 );
        if ( braend < 0.0 ) discard;` : ''}`)
      .replace('#include <normal_fragment_maps>', folie ? 'normal = normalize( normal + 0.26 * kr1.xyz + 0.20 * kr2.xyz );' : '#include <normal_fragment_maps>')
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
      .replace('#include <opaque_fragment>', `outgoingLight *= min( 1.0, ${LOFT[sted].toFixed(2)} / max( 1e-4, max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ) ) ); // (farven holdes)\n#include <opaque_fragment>`);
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
  // Linerne fra de tre beslag op til faldskærmen (i sondens egne koordinater, så de drejer med)
  const punkter = new Float32Array(18);
  BESLAG.forEach((b, i) => b.toArray(punkter, i * 6));
  const liner = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(punkter, 3)), new THREE.LineBasicMaterial({ color: 0x8a6c52 }));
  liner.frustumCulled = false;
  if (sted === 'dis') gruppe.add(liner);
  const top = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return {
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
