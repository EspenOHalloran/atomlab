// Låsens scene fra Blender (billeder/kvante/laas.glb, lavet af billeder/kvante/lav_laas.py): materialerne, lyset og træet. Scenen selv står i
// js/kvante/laas.js, som sætter formerne ind. Lampen (lampe.js) regnes her med ægte skygger. Rummets bløde lys på det tomme bord er bagt i
// laas-lys.webp, og hvor meget et punkt på formerne kan se af rummet, er bagt i punktet. Træet og rummet er Ørsteds bords.
import * as THREE from 'three';
import { bagt, lavMappe, tekstur, rummet, former, sætForm, LYS_MAKS } from '../blender/bagt.js';

const MAPPE = lavMappe('kvante');
const TRÆ = lavMappe('strom');
const TRAE_V = 0.8745; // så meget af træets billede bruges på tværs (TRAE_V i lav_laas.py)
const DÆKKER = 9; // scenens enheder: så bredt er lampens skyggekort nede ved bordet
const LYS = { rumlys: [7.6, 6.6, 5.4], bund: [0.26, 0.24, 0.23], loft: 1.1 };
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys;',
  kode: /* glsl */ `
        bagtLys = texture2D( tLys, vec2( vMapUv.x, ( vMapUv.y - 0.5 ) / ${TRAE_V.toFixed(4)} + 0.5 ) ).rgb * ( ${LYS_MAKS.toFixed(2)} * uLampe ) * RUMLYS + BUND * uLampe;`,
};

// Giver { sæt(navn, forælder), lys(k) }: sæt sætter en form ind med sit materiale, og lys dæmper rummets lys på det hele (1 er fuldt, trin 5)
export async function hentPynt() {
  const [form, trae, flade, lys, rum] = await Promise.all([former(MAPPE, 'laas'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'laas-lys', true), rummet()]);
  const rumlys = { value: 1 };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe: rumlys, uSelv: { value: 0.04 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const lav = (p, slags, uniforms) => bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms, { navn: 'kvante-laas', lys: LYS, bord: slags === 'bord' ? BORD : null });
  const M = {
    bord: lav({ map: trae, color: 0x8a8480, roughness: 1 }, 'bord', u(0.09, 0, 0.35, { tFlade: { value: flade }, tLys: { value: lys } })),
    metal: lav({ metalness: 1, roughness: 0.24 }, 'metal', u(0.05, 1, 0.95)),
    lak: lav({ roughness: 0.3 }, 'lak', u(0.05, 1.3, 0.85)),
    fod: lav({ roughness: 0.75 }, 'lak', u(0.05, 1.3, 0.5)), // (mat, ellers blinker lampen i den)
    // Hjulets lyse flader peger op mod lampen, så de er mørkere, ellers brænder de ud
    hjul: lav({ color: 0x8c8c8c, roughness: 0.5 }, 'lak', u(0.05, 1.3, 0.5)),
  };
  return {
    lys(k) { rumlys.value = k; },
    sæt(navn, forælder) {
      const slags = navn === 'bord' ? 'bord' : navn === 'hjul_lak' ? 'hjul' : navn === 'hjul_fod_lak' || navn === 'hylde_lak' || navn === 'stativ_lak' ? 'fod' : navn.endsWith('lak') ? 'lak' : 'metal';
      return sætForm(form, navn, M[slags], forælder, slags !== 'bord');
    },
  };
}
