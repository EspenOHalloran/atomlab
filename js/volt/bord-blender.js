// Bordet i Volt og ampere fra Blender (billeder/volt/lav_bord.py): bordet, batterirøret, de fire AA-batterier, kontakten på skinnen, lampens
// stel og glas, ringene og værelset bagved. klæd(dele) bytter de simple former i js/volt/bord.js ud i de samme grupper, så alt, der
// bevæger sig, og alle mål er bord.js' egne. Hvornår det hentes, står i js/volt/hent-bord.js. Lyset står i js/volt/lys.js.

import * as THREE from 'three';
import { glasMateriale, lavMappe, tekstur as hentTekstur, rummet, former, fjern, sætForm } from '../blender/bagt.js';
import { lavMateriale, U, FULD } from './lys.js';

const MAPPE = lavMappe('volt');
const TRÆ = lavMappe('strom'); // træet og det, metallet spejler, er Ørsteds bords
const TRAE_V = 0.95, LYS_BORD = 1.0, LYS_NAT = 0.12; // som i lav_bord.py
const LYS_TRÅD = 4.2; // så lyst er bordet tæt på den glødende tråd
const RUM_PÆRE = 0.17 / FULD, RUM_NAT = 0.03; // så lyst er værelset bagved

const BORD = {
  felter: 'uniform sampler2D tFlade, tPaere, tNat, tTraad, tNatTraad, tLoese, tRoer; uniform vec4 uLoese, uRoer;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( vMapUv.x, vMapUv.y / ${TRAE_V.toFixed(4)} );
        // Hvert batteri har sin skygge i sit eget lag: på bordet og i røret (uLoese og uRoer: 1, når det ligger der)
        vec4 s1 = mix( vec4( 1.0 ), texture2D( tLoese, uvLys ), uLoese );
        vec4 s2 = mix( vec4( 1.0 ), texture2D( tRoer, uvLys ), uRoer );
        bagtSkygge = s1.x * s1.y * s1.z * s1.w * s2.x * s2.y * s2.z * s2.w;
        bagtSkygge = mix( bagtSkygge, 1.0, uTraad ); // (batteriernes skygger fra den glødende tråd er bagt med i tTraad)
        vec3 paere = mix( texture2D( tPaere, uvLys ).rgb * ${LYS_BORD.toFixed(3)}, texture2D( tTraad, uvLys ).rgb * ${LYS_TRÅD.toFixed(3)}, uTraad );
        bagtLys = paere * uPaere * mix( 0.07, 1.0, bagtSkygge ) + mix( texture2D( tNat, uvLys ).rgb, texture2D( tNatTraad, uvLys ).rgb, uTraad ) * uNat * ${LYS_NAT.toFixed(3)};
        bagtSkygge *= smoothstep( 0.0, 0.05, paere.g );
        seGlans = 0.35 + 0.65 * bagtSkygge;`,
};

async function tekstur4(navn) {
  const t = await hentTekstur(MAPPE, navn);
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

// Træet og det, metallet spejler, bruges også af bordet i trin 5 (js/volt/hjem-blender.js), så de kun ligger i grafikkortet én gang
let fælles = null;
export const hentFælles = () => (fælles ??= Promise.all([hentTekstur(TRÆ, 'trae', true), hentTekstur(TRÆ, 'trae-flade'), rummet()]));

export async function hentPynt() {
  const [form, [trae, flade, rum], paere, nat, loese, roer, papir, rumPaere, rumNat, traad, natTraad] = await Promise.all([
    former(MAPPE, 'bord'), hentFælles(),
    hentTekstur(MAPPE, 'paere', true), hentTekstur(MAPPE, 'nat', true), tekstur4('skygger-loese'), tekstur4('skygger-roer'),
    hentTekstur(MAPPE, 'batteri', true), hentTekstur(MAPPE, 'rum-paere', true), hentTekstur(MAPPE, 'rum-nat', true), hentTekstur(MAPPE, 'traad', true), hentTekstur(MAPPE, 'nat-traad', true),
  ]);
  for (const t of [rumPaere, rumNat]) t.wrapS = THREE.RepeatWrapping;
  const uLoese = { value: new THREE.Vector4() };
  const uRoer = { value: new THREE.Vector4() };
  const M = {
    bord: lavMateriale({ envMap: rum, map: trae, roughness: 1 }, 'bord', { mat: 0, glans: 0.34, bord: BORD, ekstra: { tFlade: { value: flade }, tPaere: { value: paere }, tNat: { value: nat }, tTraad: { value: traad }, tNatTraad: { value: natTraad }, tLoese: { value: loese }, tRoer: { value: roer }, uLoese, uRoer } }),
    metal: lavMateriale({ envMap: rum, metalness: 1, roughness: 0.22 }, 'metal', { mat: 1, glans: 0.95 }),
    lak: lavMateriale({ envMap: rum, roughness: 0.3 }, 'lak', { mat: 0.45, glans: 0.8 }),
    papir: lavMateriale({ envMap: rum, map: papir, roughness: 0.38 }, 'lak', { mat: 0.75, glans: 0.7 }),
  };
  const glas = glasMateriale(rum, U, 'volt');
  const før = glas.onBeforeCompile;
  glas.onBeforeCompile = (s) => {
    før(s);
    s.fragmentShader = s.fragmentShader.replace('uniform float uLampe;', 'uniform vec3 uLampe;');
  };
  // Værelset bagved: et billede hele vejen rundt om bordet (vandret i midten, 60° op og ned), sløret som baggrunden i et foto
  const værelse = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { ...U, tPaere: { value: rumPaere }, tNat: { value: rumNat } },
    vertexShader: 'varying vec3 vRet; void main() { vRet = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D tPaere, tNat;
      uniform vec3 uPaere, uNat;
      varying vec3 vRet;
      void main() {
        vec3 r = normalize( vRet );
        vec2 uv = vec2( 0.5 + atan( r.x, - r.z ) / 6.2831853, clamp( 0.5 - asin( r.y ) / 2.0943951, 0.002, 0.998 ) );
        gl_FragColor = vec4( textureLod( tPaere, uv, 0.0 ).rgb * uPaere * ${RUM_PÆRE.toFixed(4)} + textureLod( tNat, uv, 0.0 ).rgb * uNat * ${RUM_NAT.toFixed(4)}, 1.0 );
      }`,
  }));
  værelse.position.set(0, 12, 6);
  værelse.name = 'vaerelse';

  const sæt = (navn, materiale, forælder) => sætForm(form, navn, materiale, forælder);
  const sætGlas = (navn, forælder, orden) => {
    const m = sæt(navn, glas, forælder);
    m.renderOrder = orden;
    return m;
  };
  return {
    // dele: { rod, faste: [net], ringe: [gruppe], batterier: [gruppe], kontakt, lampe, holder, klemme: gruppe } fra lavBord()
    klæd({ rod, faste, ringe, batterier, kontakt, lampe, holder, klemme }) {
      fjern(faste);
      for (const g of [...ringe, ...batterier, kontakt, klemme]) fjern(g.children.filter((m) => m.userData.simpel));
      rod.add(værelse);
      sæt('bord', M.bord, rod);
      sæt('fast_metal', M.metal, rod);
      sæt('fast_lak', M.lak, rod);
      for (const [navn, g] of [['lampe', lampe], ['holder', holder], ['klemme', klemme]]) {
        sæt(`${navn}_metal`, M.metal, g);
        sæt(`${navn}_lak`, M.lak, g);
      }
      sæt('baerer_metal', M.metal, lampe);
      sætGlas('stilk_glas', lampe, 4);
      sætGlas('paere_glas', lampe, 6);
      sætGlas('roer_glas', rod, 5);
      for (const g of ringe) sæt('ring_metal', M.metal, g);
      for (const g of batterier) {
        sæt('batteri_papir', M.papir, g);
        sæt('batteri_metal', M.metal, g);
      }
      sæt('kontakt_metal', M.metal, kontakt);
      sæt('kontakt_lak', M.lak, kontakt);
    },
    // Hvor meget af hvert batteris skygge der ligger på bordet (0-1): på sin plads på bordet og på pladserne i røret
    skygger(påBordet, iRøret) {
      uLoese.value.fromArray(påBordet);
      uRoer.value.fromArray(iRøret);
    },
    teksturer: () => [trae, flade, paere, nat, loese, roer, papir, rumPaere, rumNat, traad, natTraad, rum],
  };
}
