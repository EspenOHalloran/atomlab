// Batteriet på et bord fra Blender, som alle får (docs/kode/batteri.md): bordet, bakken, pladerne af kobber og aluminium, klemmerne, broen med
// afbryderen og lampen, og laderen, fra billeder/batteri/batteri.glb (billeder/batteri/lav_batteri.py). Krystallerne, ionerne, elektrolytten,
// skillevæggen, ledningen, elektronerne og skiltene er js/batteri.js' egne, og de får præcis det samme lys som før.
//
// Lyset: Der er ingen ny lampe i scenen. Rummets og bordlampens lys er bagt på bordet (lys.webp), og pærens skær har sit eget billede
// (paere.webp), som følger, hvor kraftigt pæren lyser. På tingene regnes pærens skær i shaderen. Metal og lak spejler rummet (rum.webp).
//
// Afbryderen og lampen sidder begge i kredsen hele tiden (i koden bytter de plads): Armen lukker, og pæren lyser. Laderen tager deres plads.

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { bagt, lavMappe, tekstur, rummet, former, fjern, sætForm } from '../blender/bagt.js';

const MAPPE = lavMappe('batteri');
const TRÆ = lavMappe('strom'); // træet er Ørsteds bords
const NAVN = 'batteri-blender';
// Målene i lav_batteri.py
const TRAE_V = 0.75;
const LYS_BORD = 1.6, LYS_PAERE = 0.25;
const LEDNING = 9, ENDE = 1.8, HÆNGSEL = 1.8, KÆBE = 0.35;
const PÆRE = new THREE.Vector3(-1.15, 10.02, 0);
const ÅBEN = 0.72; // armens vinkel, når der er slukket
const FORAN = 0.5; // elektronerne løber så langt foran armen og fatningen, så man kan følge dem gennem afbryderen og lampen
const LYS = { rumlys: [1, 1, 1], bund: [0.034, 0.031, 0.032], loft: 0.7 };

const BORD = {
  felter: 'uniform sampler2D tFlade, tLys, tPaere; uniform float uTaendt;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( vMapUv.x, vMapUv.y / ${TRAE_V.toFixed(4)} );
        bagtLys = texture2D( tLys, uvLys ).rgb * ${(LYS_BORD * 0.7).toFixed(3)} + texture2D( tPaere, uvLys ).rgb * vec3( 1.0, 0.72, 0.40 ) * ( ${(LYS_PAERE * 9).toFixed(3)} * uTaendt ) + BUND;
        seGlans = clamp( dot( bagtLys, vec3( 2.2 ) ), 0.15, 1.0 );`,
};
// Pærens skær på metal, lak og bakken: et blødt punktlys og en bred spejling
const SKÆR = /* glsl */ `
  {
    vec3 til = ( viewMatrix * vec4( ${PÆRE.toArray().map((q) => q.toFixed(3)).join(', ')}, 1.0 ) ).xyz - geometryPosition;
    float d2 = dot( til, til );
    til /= sqrt( max( d2, 1e-4 ) );
    vec3 lys = vec3( 1.0, 0.72, 0.40 ) * ( uTaendt * seGlans / ( 1.0 + 0.10 * d2 ) );
    reflectedLight.directDiffuse += lys * 7.0 * max( 0.0, dot( geometryNormal, til ) ) * BRDF_Lambert( material.diffuseContribution );
    float ret = max( 0.0, dot( reflect( - geometryViewDir, geometryNormal ), til ) );
    vec3 g = lys * material.specularColorBlended * ( 2.2 * pow( ret, 24.0 ) + 0.55 * ret * ret );
    reflectedLight.indirectSpecular += g / ( 1.0 + 1.2 * max( g.r, max( g.g, g.b ) ) );
  }`;

export async function hentPynt() {
  const [form, trae, flade, lys, paere, rum] = await Promise.all([former(MAPPE, 'batteri'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'lys', true), tekstur(MAPPE, 'paere', true), rummet()]);
  const uTaendt = { value: 0 };
  const lav = (p, slags, mat, glans, ekstra = {}) => {
    const m = new THREE.MeshStandardMaterial({ envMap: rum, ...p });
    bagt(m, slags, { uTaendt, uLampe: { value: 1 }, uBlod: { value: 0 }, uSelv: { value: 0 }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra }, { navn: NAVN, lys: LYS, bord: slags === 'bord' ? BORD : null });
    if (slags !== 'bord') {
      const før = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        før(s);
        s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uTaendt;\nvoid main() {').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${SKÆR}`);
      };
    }
    return m;
  };
  const M = {
    bord: lav({ map: trae, color: 0x9a8f8c, roughness: 1 }, 'bord', 0, 0.22, { tFlade: { value: flade }, tLys: { value: lys }, tPaere: { value: paere } }),
    metal: lav({ metalness: 1, roughness: 0.3 }, 'metal', 1, 0.7),
    kobber: lav({ metalness: 1, roughness: 0.42 }, 'metal', 1, 0.75),
    lak: lav({ roughness: 0.38 }, 'lak', 1.4, 0.45),
    // Aluminiumspladen: halvt metal med lys fra rummet, for blankt og lodret spejler den kun de varme vægge og bliver brun
    aluminium: lav({ color: 0xc4d2ea, metalness: 0.45, roughness: 0.5 }, 'lak', 1.6, 0.4, { uSelv: { value: 0.05 } }),
    lyn: lav({ color: 0xffd43b, roughness: 0.6, side: THREE.DoubleSide }, 'lak', 0, 0, { uSelv: { value: 0.9 } }), // (laderens skærm, samme gule som skiltet)
    bro: lav({ map: trae, color: 0xc89a86, roughness: 0.34 }, 'lak', 1.4, 0.5),
  };

  let d = null; // nettene og grupperne fra batteri.js
  let led = null; // afbryderen og lampen
  let vinkel = ÅBEN;
  const rør = (...p) => {
    const vej = new THREE.CurvePath();
    for (let i = 1; i < p.length; i++) vej.add(new THREE.LineCurve3(new THREE.Vector3(...p[i - 1]), new THREE.Vector3(...p[i])));
    return new THREE.TubeGeometry(vej, p.length > 2 ? 60 : 4, 0.2, 12, false);
  };
  const nyForm = (net, geometri) => { net.geometry.dispose(); net.geometry = geometri; };

  return {
    // Den gule ring i turens trin 1 og trykkene i scenen (STED i js/batteri.js): x, y og radius
    sted: { ring: [1.1, 9.55, 1.5], tænd: [0.4, 9.4, 2.5], sluk: [-0.3, 9.7, 2.5] },
    // dele: { rod, kobber, aluminium, kant, lader, lampe, lampeLys, afbryder, arm, rør: [venstre, midte, højre] } fra lavBatteri()
    klæd(dele) {
      d = dele;
      const sæt = (navn, slags, forælder) => sætForm(form, navn, M[slags], forælder);
      fjern([d.aluminium, d.kant, ...d.lader.children, ...d.afbryder.children.filter((m) => m.isMesh), ...d.arm.children]);
      sæt('bord', 'bord', d.rod);
      sæt('fast_lak', 'lak', d.rod);
      sæt('fast_metal', 'metal', d.rod);
      sæt('bro_trae', 'bro', d.rod);
      sæt('aluminium_lak', 'aluminium', d.rod);
      // Kobberet beholder sit net (det bliver mørkt efter en kortslutning)
      const f = form('kobber_metal');
      nyForm(d.kobber, f.geometry);
      d.kobber.material.dispose();
      d.kobber.material = M.kobber;
      d.kobber.position.copy(f.position);
      d.kobber.scale.copy(f.scale);
      sæt('lader_lak', 'lak', d.lader);
      sæt('lader_metal', 'metal', d.lader);
      sæt('lyn_lak', 'lyn', d.lader);
      led = new THREE.Group();
      sæt('led_lak', 'lak', led);
      sæt('led_metal', 'metal', led);
      d.arm.position.x = HÆNGSEL;
      sæt('arm_lak', 'lak', d.arm);
      sæt('arm_metal', 'metal', d.arm);
      led.add(d.arm);
      d.rod.add(led);
      // Ledningen slutter ved afbryderen og ved lampen, og et kort stykke går imellem dem
      const [venstre, midte, højre] = d.rør;
      nyForm(venstre, rør([-11, 5.8, 0], [-11, LEDNING, 0], [-ENDE, LEDNING, 0]));
      nyForm(højre, rør([ENDE, LEDNING, 0], [11, LEDNING, 0], [11, 5.8, 0]));
      midte.geometry.dispose();
      midte.removeFromParent();
      led.add(new THREE.Mesh(rør([PÆRE.x + 0.6, LEDNING, 0], [KÆBE - 0.15, LEDNING, 0]), venstre.material));
      const p = form('paere_lak');
      nyForm(d.lampe, p.geometry);
      d.lampe.position.copy(PÆRE).add(p.position);
      d.lampe.scale.copy(p.scale);
      d.lampe.material.color.set(0x6e6a63); // matteret glas, dæmpet, så den slukkede pære ikke tager blikket fra ionerne
      d.lampe.material.roughness = 0.5;
      d.lampeLys.position.copy(PÆRE);
      d.lampeLys.scale.setScalar(4.2);
    },
    // Hvert billede. lukket: strømmen kan løbe. lader: laderen sidder i kredsen. lys: 0-1, så kraftigt lyser pæren. død: kortsluttet
    opdater(dt, { lukket, lader, lys, død }) {
      led.visible = d.lampe.visible = !lader;
      vinkel += ((lukket ? 0 : ÅBEN) - vinkel) * (ROLIG ? 1 : 1 - Math.exp(-dt * 14));
      d.arm.rotation.z = -vinkel; // (armen peger mod venstre)
      uTaendt.value = lader ? 0 : lys;
      d.lampe.material.emissiveIntensity = 2.6 * lys;
      d.kobber.material.color.setHex(død ? 0x4a3a34 : 0xffffff);
    },
    // Elektronens plads i ledningen (v): foran armen og fatningen, og væk i hullet, når afbryderen er åben
    elektron(v, åben) {
      if (v.y < LEDNING - 0.5) return;
      if (åben && v.x > KÆBE + 0.2 && v.x < HÆNGSEL - 0.2) v.set(0, -9999, 0);
      else v.z = FORAN * (1 - THREE.MathUtils.smoothstep(Math.abs(v.x), ENDE, ENDE + 0.7));
    },
    tilstand: () => ({ klædt: Boolean(d), vinkel, tændt: uTaendt.value, teksturer: [trae, flade, lys, paere, rum] }),
  };
}
