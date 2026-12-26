// Apparaterne i "Gennem bakken" fra Blender (docs/kode/kvante-6.md): bordet, skinnen og de to fangere fra billeder/kvante/bakke.glb
// (billeder/kvante/lav_bakke.py). Alle får dem (?bakke=gammel viser de gamle former). Bølgen, kuglerne, prikkerne, linjen og alt lys er kodens egne, og målene er de samme.
// Bakken er af lys (bakke-lys.js). Lampen over bordet (lampe.js) regnes her med ægte skygger. Rummets bløde lys på bordet og mørket under apparaterne
// er bagt i bakke-lys.webp, og udsynet i hvert punkt. Træet og rummet er Ørsteds bords.
import * as THREE from 'three';
import { bagt, lavMappe, tekstur, rummet, former, sætForm, LYS_MAKS } from '../blender/bagt.js';
import { lavLysbakke } from './bakke-lys.js';

const MAPPE = lavMappe('kvante');
const TRÆ = lavMappe('strom');
const TRAE_V = 0.3291; // så meget af træets billede bruges på tværs (TRAE_V i lav_bakke.py)
const DÆKKER = 14; // scenens enheder: så bredt er lampens skyggekort nede ved bordet
const KUGLE = [0.36, 0.39, 0.45]; // kuglernes farve (lysere gør dem til pærer i gløden)
const LYS = { rumlys: [7.6, 6.6, 5.4], bund: [0.20, 0.18, 0.17], loft: 1.0 };
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys;',
  kode: /* glsl */ `
        vec3 rum = texture2D( tLys, vec2( vMapUv.x, ( vMapUv.y - 0.5 ) / ${TRAE_V.toFixed(4)} + 0.5 ) ).rgb * ${LYS_MAKS.toFixed(2)};
        float taet = clamp( dot( rum, vec3( 16.0 ) ), 0.12, 1.0 );
        bagtLys = ( rum * RUMLYS + BUND * taet ) * uLampe;
        seGlans = taet;`,
};

// Giver { sæt(gruppe), kugle, lysbakke(dybde), lys(k), lysNu, teksturer }: sæt sætter apparaterne ind i scenens gruppe, og kugle er kuglernes materiale
export async function hentPynt() {
  const [glb, trae, flade, lys, rum] = await Promise.all([
    former(MAPPE, 'bakke'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'bakke-lys', true), rummet(),
  ]);
  const uLampe = { value: 1 };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0.03 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const lav = (p, slags, uniforms) => bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms, { navn: 'kvante-bakke', lys: LYS, bord: slags === 'bord' ? BORD : null });
  return {
    sæt(gruppe) {
      sætForm(glb, 'bakke_bord', lav({ map: trae, color: 0x7a7672, roughness: 1 }, 'bord', u(0.09, 0, 0.35, { tFlade: { value: flade }, tLys: { value: lys } })), gruppe);
      sætForm(glb, 'skinne', lav({ roughness: 0.62 }, 'lak', u(0.06, 1.0, 0.45)), gruppe, true);
      sætForm(glb, 'apparat_lak', lav({ roughness: 0.32 }, 'lak', u(0.05, 1.2, 0.85)), gruppe, true);
      sætForm(glb, 'apparat_metal', lav({ metalness: 1, roughness: 0.25 }, 'metal', u(0.05, 1, 0.9)), gruppe, true);
    },
    // Kuglerne er kodens egne (InstancedMesh). De er lyse og blanke som billardkugler: Rent stål spejlede kun det mørke rum og var svære at se på en
    // telefon. Tonen og udsynet i hvert punkt er ens overalt
    kugle(geometri) {
      const n = geometri.attributes.position.count;
      geometri.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => [...KUGLE, 1][i % 4]), 4));
      return lav({ roughness: 0.25 }, 'lak', { ...u(0.05, 1.6, 0.8), uSelv: { value: 0.12 } });
    },
    lysbakke: lavLysbakke,
    lys(k) { uLampe.value = k; },
    lysNu: () => uLampe.value,
    teksturer: () => [trae, flade, lys, rum],
  };
}
