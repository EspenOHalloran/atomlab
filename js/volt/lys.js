// Lyset i Volt og ampere: Pæren er scenens eneste stærke lys. Der er ingen lampe i three.js' forstand (en ny lampe ville give alle dele nye
// shadere). Pærens lys på bordet er bagt i Blender (paere.webp), og på tingene regnes det her i shaderen (SKÆR). Begge dele ganges med
// uPaere: farven og styrken af glødetråden lige nu (js/data/volt.js). uNat er det svage, kolde lys fra vinduet, som altid er der.
// Det bygger på det fælles for modellerne fra Blender (js/blender/bagt.js).

import * as THREE from 'three';
import { bagt } from '../blender/bagt.js';

export const TRÅD = new THREE.Vector3(0, 9, -4.5); // glødetrådens midte (LAMPE og TRAAD i billeder/volt/lav_bord.py)
const NAT = 5; // nattelyset: næsten sort, men bordets former kan anes
export const FULD = 2.6; // pærens styrke på bordet med fire batterier
const NAVN = 'volt';
const LYS = { rumlys: [1, 1, 1], bund: [0, 0, 0], loft: 1.1 };

export const U = {
  uPaere: { value: new THREE.Vector3() }, // pærens lys (farve og styrke)
  uLampe: { value: new THREE.Vector3() }, // det, metal og glas spejler: rummet i pærens lys og lidt af natten
  uNat: { value: new THREE.Vector3(0.5, 0.78, 1.45).multiplyScalar(NAT) },
  uStreg: { value: new THREE.Vector4(TRÅD.x, TRÅD.x, TRÅD.y, TRÅD.z) }, // der lyset kommer fra: fra x til x i højden z i dybden w (pæren er et punkt, varmetråden en streg)
  uTraad: { value: 0 }, // 1: Varmetråden står på bordet i stedet for lampen (bordets bagte lys)
};
// skær: 0-1, så kraftigt lyser pæren eller tråden. farve: dens. nat: så meget har øjet vænnet sig til mørket (med varmetråden er der næsten
// intet lys). nær: så meget svagere er lyset på tingene, fordi tråden er tæt på dem
export function sætLys(skær, [r, g, b], { nat = 1, nær = 1 } = {}) {
  const N = NAT * nat;
  U.uPaere.value.set(r, g, b).multiplyScalar(FULD * skær * nær);
  U.uLampe.value.set(r, g, b).multiplyScalar(0.95 * skær ** 0.8);
  U.uLampe.value.x += 0.021 * N;
  U.uLampe.value.y += 0.028 * N;
  U.uLampe.value.z += 0.045 * N;
  U.uNat.value.set(0.5, 0.78, 1.45).multiplyScalar(N);
}

// Pærens skær på ting: et punktlys, der passer med det bagte lys på bordet (80 / afstanden²), en smal og en bred spejling
const SKÆR = (slags) => /* glsl */ `
  {
    vec3 strA = ( viewMatrix * vec4( uStreg.x, uStreg.z, uStreg.w, 1.0 ) ).xyz;
    vec3 strB = ( viewMatrix * vec4( uStreg.y, uStreg.z, uStreg.w, 1.0 ) ).xyz - strA;
    vec3 til = strA + strB * clamp( dot( geometryPosition - strA, strB ) / max( dot( strB, strB ), 1e-4 ), 0.0, 1.0 ) - geometryPosition;
    float d2 = dot( til, til );
    til /= sqrt( max( d2, 1e-4 ) );
    vec3 lys = uPaere * ( 80.0 / ( d2 + 9.0 ) );
    ${slags === 'bord' ? /* glsl */ `
    float nl = max( 0.0, dot( normal, til ) );
    vec3 g = lys * ( nl * bagtSkygge ) * BRDF_GGX( til, geometryViewDir, normal, material ) * 1.6;
    reflectedLight.directSpecular += g / ( 1.0 + 0.7 * max( g.r, max( g.g, g.b ) ) );` : /* glsl */ `
    float nl = max( 0.0, dot( geometryNormal, til ) * 0.86 + 0.14 );
    reflectedLight.directDiffuse += lys * ( nl * mix( 0.45, 1.0, seGlans ) * PI ) * BRDF_Lambert( material.diffuseContribution );
    float ret = max( 0.0, dot( reflect( - geometryViewDir, geometryNormal ), til ) );
    vec3 g = lys * seGlans * material.specularColorBlended * ( 1.5 * pow( ret, 60.0 ) + 0.34 * pow( ret, 6.0 ) );
    reflectedLight.directSpecular += g / ( 1.0 + 0.55 * max( g.r, max( g.g, g.b ) ) );`}
  }`;

// Et materiale med lyset ovenfor. slags: 'bord', 'metal' eller 'lak' (js/blender/bagt.js). mat og glans: så meget af rummet kommer med.
// ekstra: egne uniforms, også andre tal for lyset end U (trin 5, js/volt/hjem.js). navn: et andet navn, når shaderen ændres (så den ikke deles)
export function lavMateriale(p, slags, { mat = 0.5, glans = 0.8, selv = 0, bord = null, ekstra = {}, navn = NAVN } = {}) {
  const m = new THREE.MeshStandardMaterial(p);
  bagt(m, slags, { ...U, uBlod: { value: 0 }, uSelv: { value: selv }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra }, { navn, lys: LYS, bord });
  const før = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    før(s);
    s.fragmentShader = s.fragmentShader
      .replace('uniform float uLampe;', 'uniform vec3 uLampe;\n uniform vec3 uPaere;\n uniform vec3 uNat;\n uniform vec4 uStreg;\n uniform float uTraad;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${SKÆR(slags)}`);
  };
  return m;
}

// Tonen i hvert punkt (rgb) og udsynet (1), som formerne fra Blender har dem. Til de former, der laves i koden
export function medTone(geo, farve = 0xffffff) {
  const c = new THREE.Color(farve);
  const n = geo.attributes.position.count;
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b, 1], i * 4);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 4));
  return geo;
}
