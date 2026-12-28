// Bordet, stativet og apparaterne om Millers glas fra Blender (docs/kode/begyndelsen.md): bytter holder i js/liv/opstilling.js ud med formerne
// fra billeder/miller/opstilling.glb (billeder/miller/lav_opstilling.py). Alle får det. ?miller=gammel viser det enkle bord. Glasset, vandet,
// dampen og gnisten er kodens egne, og målene er de samme.
//
// Lyset: Intet på bordet flytter sig, så lampens lys på træet er bagt med skyggerne (lys.webp). På tingene regnes lampen her (en fast retning),
// og udsynet (AO) er bagt i hvert punkt. Gnistens og varmens lys regnes her, for de tændes og slukkes. Ingen rigtige lamper i scenen, for de
// ville lave alle de andre shadere om. Metal, lak og glas spejler rummet fra Ørsteds bord, og træet er også hans.

import * as THREE from 'three';
import { bagt, lavMappe, tekstur, rummet, former, sætForm } from '../blender/bagt.js';
import { S, LILLE, BUND, GNIST, lavGlasMateriale } from './opstilling.js';

const MAPPE = lavMappe('miller');
const TRÆ = lavMappe('strom');
const NAVN = 'miller-blender';
const TRAE_V = 0.75; // så meget af træets billede bruges på tværs (TRAE_V i lav_opstilling.py)
const LYS_BORD = 1.2; // lysets tal er delt med det (LYS_BORD i lav_opstilling.py)
const LØFT = 2.0; // så meget løftes det bagte lys på bordet
const LYS = { rumlys: [1, 1, 1], bund: [0.05, 0.05, 0.06], loft: 1.0 };
const LAMPE = new THREE.Vector3(-0.44, 0.78, 0.44).normalize(); // retningen mod lampen (LAMPEN i lav_opstilling.py)
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys;',
  kode: /* glsl */ `
        bagtLys = texture2D( tLys, vec2( vMapUv.x, vMapUv.y / ${TRAE_V.toFixed(4)} ) ).rgb * ${(LYS_BORD * LØFT).toFixed(3)} + BUND;
        seGlans = clamp( dot( bagtLys, vec3( 0.9 ) ), 0.15, 1.0 );`,
};
const FELTER = /* glsl */ `
  varying vec3 vVerden;
  uniform vec3 uGnistSted;
  uniform vec3 uVarmeSted;
  uniform float uGnist;
  uniform float uVarme;
  uniform float uLampeStyrke;`;
// Lyset fra lampen, gnisten (koldt og langt) og varmen (varmt og kort) på det punkt, der tegnes
const LYSKODE = (metal) => /* glsl */ `
  {
    vec3 nV = inverseTransformDirection( normal, viewMatrix );
    vec3 tilG = uGnistSted - vVerden;
    vec3 tilV = uVarmeSted - vVerden;
    float dG = dot( tilG, tilG ), dV = dot( tilV, tilV );
    vec3 gnistLys = vec3( 0.42, 0.60, 1.0 ) * uGnist / ( 1.0 + dG / 26.0 );
    vec3 varmLys = vec3( 1.0, 0.34, 0.09 ) * uVarme / ( 1.0 + dV * 1.1 );
    vec3 lampe = vec3( 1.0, 0.80, 0.58 ) * uLampeStyrke;
    vec3 lG = tilG / sqrt( dG ), lV = tilV / sqrt( max( dV, 1e-3 ) );
    vec3 L = vec3( ${LAMPE.toArray().map((x) => x.toFixed(4)).join(', ')} );
    ${metal ? /* glsl */ `
    vec3 spejling = inverseTransformDirection( reflect( - geometryViewDir, normal ), viewMatrix );
    vec3 g = lampe * pow( max( 0.0, dot( spejling, L ) ), 18.0 ) + gnistLys * 2.0 * ( pow( max( 0.0, dot( spejling, lG ) ), 14.0 ) + 0.18 ) + varmLys * 1.6 * ( pow( max( 0.0, dot( spejling, lV ) ), 6.0 ) + 0.15 );
    reflectedLight.indirectSpecular += diffuseColor.rgb * g * seGlans;`
    : /* glsl */ `
    vec3 g = lampe * max( 0.0, dot( nV, L ) ) * seRum * seRum + ( gnistLys * 0.9 * max( 0.0, dot( nV, lG ) * 0.8 + 0.2 ) + varmLys * 1.5 * max( 0.0, dot( nV, lV ) * 0.7 + 0.3 ) ) * seRum;
    reflectedLight.indirectDiffuse += diffuseColor.rgb * g;`}
  }`;

export async function hentPynt() {
  const [form, trae, flade, lys, rum] = await Promise.all([former(MAPPE, 'opstilling'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'lys', true), rummet()]);
  const fælles = { uLampe: { value: 1 }, uBlod: { value: 0 }, uGnistSted: { value: new THREE.Vector3() }, uVarmeSted: { value: new THREE.Vector3() } };
  let dele = null;
  return {
    // d: dele fra lavOpstilling()
    klæd(d) {
      dele = d;
      const { cm, holder, glas, varmLys, uniforms } = d;
      const u = (mat, glans, lampe, ekstra = {}) => ({ ...fælles, uGnist: uniforms.uGnist, uVarme: uniforms.uVarme, uSelv: { value: 0 }, uRumMat: { value: mat }, uRumGlans: { value: glans }, uLampeStyrke: { value: lampe }, ...ekstra });
      const lav = (p, slags, uni, særlig = '') => {
        const m = bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uni, { navn: `${NAVN}${særlig}`, lys: LYS, bord: slags === 'bord' ? BORD : null });
        const før = m.onBeforeCompile;
        m.onBeforeCompile = (s) => {
          før(s);
          s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vVerden;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvVerden = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
          s.fragmentShader = s.fragmentShader.replace('void main() {', `${FELTER}\nvoid main() {`)
            .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LYSKODE(slags === 'metal')}`);
          // Glasvævet i skålen gløder rødt inde ved kolben, og den lille lampe lyser, når varmen er tændt
          if (særlig) {
            s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', /* glsl */ `
              vec2 q = vVerden.xz - uVarmeSted.xz;
              float rad = length( q ) * ${(1 / S).toFixed(4)};
              float traad = 0.5 + 0.5 * sin( atan( q.y, q.x ) * 72.0 + 1.6 * sin( rad * 9.0 ) );
              float inde = rad < 5.05 ? smoothstep( 5.1, 3.2, rad ) : 0.0;
              diffuseColor.rgb *= 0.8 + 0.2 * traad;
              totalEmissiveRadiance = uVarme * ( vec3( 2.6, 0.72, 0.13 ) * ( 0.55 + 0.75 * inde ) * ( 0.72 + 0.28 * traad ) * step( rad, 5.05 ) + vec3( 2.4, 0.42, 0.08 ) * step( 5.05, rad ) );`);
          }
        };
        return m;
      };
      // Formerne er i scenens enheder med midten af den store kolbe i (0, 0, 0)
      const model = new THREE.Group();
      model.name = 'miller';
      model.scale.setScalar(1 / S);
      sætForm(form, 'bord', lav({ map: trae, color: 0xb0a49c, roughness: 1 }, 'bord', u(0, 0.30, 0, { tFlade: { value: flade }, tLys: { value: lys } })), model);
      sætForm(form, 'ting_lak', lav({ roughness: 0.34 }, 'lak', u(1.0, 0.55, 1.3)), model);
      sætForm(form, 'ting_metal', lav({ metalness: 1, roughness: 0.25 }, 'metal', u(1, 0.75, 0.5)), model);
      sætForm(form, 'varme_vaev', lav({ roughness: 0.9 }, 'lak', u(0.7, 0.1, 0.8), '-varme'), model);
      holder.removeFromParent();
      holder.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      cm.add(model);
      cm.updateWorldMatrix(true, false);
      cm.localToWorld(fælles.uGnistSted.value.set(GNIST[0], GNIST[1], 0));
      cm.localToWorld(fælles.uVarmeSted.value.set(LILLE[0], BUND + 6.6, 0));
      // Skæret fra varmen kommer nu op fra skålen og ikke ud gennem kassen
      varmLys.position.set(LILLE[0], BUND + 7.2, 6.6); // (foran kassen: ellers skærer den en kant hen over den)
      varmLys.scale.set(17, 7, 1);
      glas.material.dispose();
      glas.material = lavGlasMateriale(uniforms, rum);
    },
    tilstand: () => ({ klædt: Boolean(dele), teksturer: [trae, flade, lys, rum] }),
  };
}
