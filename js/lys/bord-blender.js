// Bordet i Lys og farver fra Blender (docs/kode/lys.md): bytter bordet, pladen med sprækken, prismets fod, væggens fod, kilderne, skålene og
// skeerne i bord.js ud med formerne fra billeder/lys/lysbord.glb (billeder/lys/lav_lysbord.py). Alle får det. Med
// ?lysbord=gammel hentes det ikke. Lyset, viften, regnbuen, væggens flade, flammen, glasset og saltet er bord.js' egne, og målene er de samme.
//
// Lyset: Lampen (js/kvante/lampe.js) regnes her med ægte skygger. Rummets bløde lys er bagt for det tomme bord, og mørket fra det, der kan
// skjules, har hver sit lag: pladen og prismets fod (uDele.x), og væggen (uDele.y). Kilderne og skålene kan flytte sig eller være væk, så de har
// en blød plet, der følger med (pletter). Det bagte ganges med uLampe (lampens styrke nu), så bordet er mørkt, når regnbuen står på væggen.
// De to farvede lamper (ved kilden og væggen) giver et bredt genskær i metal og lak (GENSKÆR), for flammen og væggen er store lyskilder.

import * as THREE from 'three';
import { bagt, lavMappe, filAdresse, tekstur, rummet, former, sætForm, LYS_MAKS } from '../blender/bagt.js';

const MAPPE = lavMappe('lys');
const TRÆ = lavMappe('strom'); // træet er Ørsteds bords
const NAVN = 'lysbord-blender';
const TRAE_U = 0.9271; // så meget af træets billede bruges i bredden (TRAE_U i lav_lysbord.py)
const DÆKKER = 19.2; // bordets enheder: så bredt er lampens skyggekort nede ved bordet
const LYS = { rumlys: [3.7, 3.4, 3.0], bund: [0.27, 0.235, 0.21], loft: 1.1 };
const BUND_MØRKT = 0.6; // så meget er der tilbage af bordets bund-lys, når lampen er dæmpet helt: Kanten skal kunne ses, mens regnbuen står på væggen
const BORD = {
  felter: 'uniform sampler2D tFlade, tLys, tKontakt; uniform vec2 uDele;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( ( vMapUv.x - 0.5 ) / ${TRAE_U.toFixed(4)} + 0.5, vMapUv.y );
        vec2 kont = mix( vec2( 1.0 ), texture2D( tKontakt, uvLys ).rg, uDele );
        seGlans = kont.r * kont.g;
        bagtLys = ( texture2D( tLys, uvLys ).rgb * ${LYS_MAKS.toFixed(2)} * RUMLYS * uLampe + BUND * mix( ${BUND_MØRKT.toFixed(2)}, 1.0, uLampe ) ) * seGlans;`,
};
// Det brede genskær af de farvede lamper: Punktlyset alene giver kun en lille prik på et rundt stykke metal
const GENSKÆR = /* glsl */ `
  #if NUM_POINT_LIGHTS > 0
  {
    vec3 spejling = reflect( - geometryViewDir, geometryNormal );
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
      vec3 til = pointLights[ i ].position - geometryPosition;
      float d2 = dot( til, til );
      float ret = 0.5 + 0.5 * dot( spejling, til ) / sqrt( max( d2, 1e-4 ) );
      ret *= ret;
      reflectedLight.indirectSpecular += min( pointLights[ i ].color * ( ret * ret * seGlans * 0.27 / ( 1.0 + 0.30 * d2 ) ), vec3( 1.0 ) ) * max( material.specularColorBlended, vec3( 0.05 ) );
    }
  }
  #endif`;
const PLET = { flamme: 1.05, lampe: 1.0, roer: 1.1, helium: 1.1, neon: 1.1, solen: 0.98 }; // de bløde pletters radius …
const PLET_SKÅL = 0.78;

// Filerne, hentPynt henter (til introturens hentning på forhånd, js/lys.js)
export const pyntFiler = () => [filAdresse(MAPPE, 'lysbord', 'glb'), ...['lys', 'kontakt'].map((n) => filAdresse(MAPPE, n)), ...['trae', 'trae-flade', 'rum'].map((n) => filAdresse(TRÆ, n))];

export async function hentPynt() {
  const [form, trae, flade, lys, kontakt, rum] = await Promise.all([
    former(MAPPE, 'lysbord'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'lys', true), tekstur(MAPPE, 'kontakt'), rummet(),
  ]);
  const uLampe = { value: 0 };
  const uDele = { value: new THREE.Vector2(1, 1) };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const lav = (p, slags, uniforms) => {
    const m = bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms, { navn: NAVN, lys: LYS, bord: slags === 'bord' ? BORD : null });
    if (slags === 'bord') return m;
    const før = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      før(s);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${GENSKÆR}`);
    };
    return m;
  };
  const M = {
    bord: lav({ map: trae, color: 0xd2ccca, roughness: 1 }, 'bord', u(0.18, 0, 0.4, { tFlade: { value: flade }, tLys: { value: lys }, tKontakt: { value: kontakt }, uDele })),
    metal: lav({ metalness: 1, roughness: 0.26 }, 'metal', u(0.1, 1, 0.9)),
    lak: lav({ roughness: 0.32 }, 'lak', u(0.1, 1.0, 0.8)),
    // Skålene er hvide og må ikke blive brune af det varme rum: mere og køligere lys og en anelse, der ikke dæmpes med lampen
    skål: lav({ roughness: 0.3, color: 0xe4eeff }, 'lak', { ...u(0.1, 2.2, 0.8), uSelv: { value: 0.022 } }),
  };
  // Mørket under det, der kan flyttes: ét net med en plet for hver ting
  const PLETTER = 32;
  const pletter = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); }',
    fragmentShader: 'varying vec2 vP; void main() { gl_FragColor = vec4( 0.0, 0.0, 0.0, 0.62 * ( 1.0 - smoothstep( 0.3, 1.0, length( vP ) ) ) ); }',
  }), PLETTER);
  pletter.name = 'pletter';
  pletter.frustumCulled = false;
  const ting = []; // [gruppe eller net, radius]
  const sted = new THREE.Matrix4();

  return {
    // d: nettene og grupperne fra bord.js
    klæd({ gruppe, skift, bordplade, prisme, halvdele, kilder, skive, skåle, skeer }) {
      const sæt = (navn, forælder = gruppe) => ['lak', 'metal'].map((slags) => form(`${navn}_${slags}`) && sætForm(form, `${navn}_${slags}`, M[slags], forælder, true));
      // Et net, bord.js selv viser og skjuler, beholdes og får bare en ny form
      const klædOm = (net, navn, materiale) => {
        const f = form(navn);
        net.geometry.dispose();
        net.geometry = f.geometry;
        net.material = materiale;
        net.name = navn;
        net.scale.copy(f.scale);
        return f.position;
      };
      for (const m of Object.values(skift).flat()) {
        m.removeFromParent();
        m.geometry.dispose();
      }
      bordplade.position.copy(klædOm(bordplade, 'bord', M.bord));
      sæt('spraekke');
      sæt('prisme', prisme);
      halvdele.forEach((h, i) => sæt(i ? 'vaegh' : 'vaegv', h));
      const FORM = { flamme: 'braender', lampe: 'lampe', roer: 'roer', helium: 'roer', neon: 'roer', solen: 'spejl' };
      for (const [id, k] of Object.entries(kilder)) {
        sæt(FORM[id], k.gruppe);
        ting.push([k.gruppe, PLET[id]]);
      }
      sæt('ramme', skive);
      for (const [id, net] of Object.entries(skåle)) {
        net.position.add(klædOm(net, 'skaal_lak', M.skål));
        ting.push([net, PLET_SKÅL]);
        sæt('ske', skeer[id].gruppe);
      }
      pletter.count = ting.length;
      gruppe.add(pletter);
    },
    // En ting er flyttet, eller noget er kommet frem eller væk
    flyttet() {
      ting.forEach(([g, r], i) => {
        const k = g.visible ? r : 0;
        pletter.setMatrixAt(i, sted.makeScale(k, 1, k).setPosition(g.position.x, 0.006, g.position.z));
      });
      pletter.instanceMatrix.needsUpdate = true;
    },
    // Hvert billede, efter lampen. lampe: dens styrke nu, delt med fuld styrke. midt: pladen og prismet er fremme. væg: væggen er lukket (0-1)
    opdater({ lampe, midt, væg }) {
      uLampe.value = lampe;
      uDele.value.set(midt, væg);
    },
    tilstand: () => ({ lys: uLampe.value, dele: uDele.value.toArray(), pletter: ting.filter(([g]) => g.visible).length, teksturer: [trae, flade, lys, kontakt, rum] }),
  };
}
