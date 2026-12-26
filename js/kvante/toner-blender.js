// Apparaterne i Atomets toner fra Blender (docs/kode/kvante-3.md): bordet, stolperne, motoren, lampen og skærmen fra billeder/kvante/toner.glb
// (billeder/kvante/lav_toner.py). Alle får dem (?toner=gammel viser de gamle former). Strengen, strålen, atomet, trappen og alt lys er kodens egne, og målene er de samme.
// Lampen over bordet (lampe.js) regnes her med ægte skygger. Rummets bløde lys på bordet er bagt i toner-lys.webp, mørket under fødderne i
// toner-kontakt.webp (rød: lampen og skærmen, grøn: stolperne, så det går væk sammen med dem), og udsynet i hvert punkt. Træet og rummet er Ørsteds bords.
import * as THREE from 'three';
import { bagt, lavMappe, tekstur, rummet, former, LYS_MAKS } from '../blender/bagt.js';

const MAPPE = lavMappe('kvante');
const TRÆ = lavMappe('strom');
const TRAE_V = 0.6572; // så meget af træets billede bruges på tværs (TRAE_V i lav_toner.py)
const DÆKKER = 11; // scenens enheder: så bredt er lampens skyggekort nede ved bordet
const LYS = { rumlys: [7.6, 6.6, 5.4], bund: [0.20, 0.18, 0.17], loft: 1.0 };
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys, tKontakt; uniform vec2 uStaar;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( vMapUv.x, ( vMapUv.y - 0.5 ) / ${TRAE_V.toFixed(4)} + 0.5 );
        vec2 kont = mix( vec2( 1.0 ), texture2D( tKontakt, uvLys ).rg, uStaar );
        float taet = kont.r * kont.g;
        bagtLys = ( texture2D( tLys, uvLys ).rgb * ( ${LYS_MAKS.toFixed(2)} * uLampe ) * RUMLYS + BUND * uLampe ) * taet;
        seGlans = taet;`,
};

// Giver { form(navn), M, staar, lys(k), teksturer }: form giver formen som almindelige tal om delens eget nulpunkt, så den kan sættes på et net, koden har
export async function hentPynt() {
  const [glb, trae, flade, lys, kontakt, rum] = await Promise.all([
    former(MAPPE, 'toner'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'toner-lys', true), tekstur(MAPPE, 'toner-kontakt'), rummet(),
  ]);
  const uLampe = { value: 1 };
  const uStaar = { value: new THREE.Vector2(1, 1) }; // lampen og skærmen, og stolperne: 1 står på bordet, 0 er væk
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0.03 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const lav = (p, slags, uniforms) => bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms, { navn: 'kvante-toner', lys: LYS, bord: slags === 'bord' ? BORD : null });
  const metal = () => lav({ metalness: 1, roughness: 0.25 }, 'metal', u(0.05, 1, 0.9));
  const lak = () => lav({ roughness: 0.32 }, 'lak', u(0.05, 1.2, 0.85));
  return {
    // Strengens og lysets dele toner hver for sig, så de har hver deres materialer (shaderen er den samme)
    M: {
      bord: lav({ map: trae, color: 0x7a7672, roughness: 1 }, 'bord', u(0.09, 0, 0.35, { tFlade: { value: flade }, tLys: { value: lys }, tKontakt: { value: kontakt }, uStaar })),
      streng: { metal: metal(), lak: lak() },
      lys: { metal: metal(), lak: lak() },
    },
    form(navn) {
      const f = glb(navn);
      const g = f.geometry;
      const p = g.attributes.position;
      const ny = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) ny[i * 3 + k] = p.getComponent(i, k) * f.scale.getComponent(k) + f.position.getComponent(k);
      g.setAttribute('position', new THREE.BufferAttribute(ny, 3));
      g.boundingBox = null; // (filens kasse er i de pakkede tal)
      g.computeBoundingSphere();
      return g;
    },
    lys(k) { uLampe.value = k; },
    står(lampen, stolperne) { uStaar.value.set(lampen, stolperne); },
    lysNu: () => uLampe.value,
    teksturer: () => [trae, flade, lys, kontakt, rum],
  };
}
