// Bordet i Ild fra Blender (docs/kode/ild.md): bytter bordpladen, stagen, stearinlyset, gasbrænderen, hanen, værktøjerne, kogepladen, gryden
// og låget i bord.js og gryde.js ud med formerne fra billeder/ild/ildbord.glb (billeder/ild/lav_ildbord.py). Vises kun med ?ildbord=blender,
// til det er valgt. Flammerne, røgen, vægen, søen, duggen, glas, vand og olie er bord.js' og gryde.js' egne, og målene er de samme.
//
// Lyset: Flammen er lampen. Dens lys regnes her, og det gør dens genskær i metal, lak og stearin også (en lodret streg af lys, så den spejles
// som en flamme og ikke som en prik) og skyggen fra lysets eller grydens kant (kantSkygge: hvor stor en del af flammen et punkt kan se).
// Bagt er kun udsynet (AO) og rummets svage lys på det tomme bord, så bordet også kan ses, når flammen er slukket.
// Det, der kan skjules eller flyttes, har en blød, mørk plet på bordet, der følger med (pletter).

import * as THREE from 'three';
import { bagt, lavMappe, tekstur, rummet, former, sætForm } from '../blender/bagt.js';
import { lavHentModel } from '../blender/hent.js';

const MAPPE = lavMappe('ild');
const TRÆ = lavMappe('strom'); // træet er Ørsteds bords
const NAVN = 'ildbord-blender';
const TRAE_U = 26 / 27, TRAE_V = 0.75; // så meget af træets billede bruges (som i lav_ildbord.py)
const LYS_BORD = 0.05; // lysets tal er delt med det (LYS_BORD i lav_ildbord.py)
const RUM = 15; // så meget løftes rummets svage lys på bordet
const LYS = { rumlys: [1, 1, 1], bund: [0.045, 0.040, 0.040], loft: 0.8 };
const FLAMMELYS = 4.6; // flammens lys på tingene i forhold til lampen i js/flamme.js
const GENSKÆR = 0.5; // … og dens genskær
// Flammen og den kant, der skygger for den: kantens radius og højde, og flammens lysende del fra og til (verdens koordinater)
const KANTER = { lys: [0.85, 0.24, 0.7, 2.7], brænder: [0.31, 0.6, 0.75, 3.3], gryde: [1.25, -1.72, -2.2, -0.1] };

const BORD = {
  felter: 'uniform sampler2D tFlade, tLys;',
  kode: /* glsl */ `
        vec2 uvLys = vec2( ( vMapUv.x - 0.5 ) / ${TRAE_U.toFixed(4)} + 0.5, vMapUv.y / ${TRAE_V.toFixed(4)} );
        bagtLys = texture2D( tLys, uvLys ).rgb * ${(LYS_BORD * RUM).toFixed(3)} + BUND;`,
};
const VERTEX = ['#include <project_vertex>', '#include <project_vertex>\nvVerden = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;'];
const FÆLLES = /* glsl */ `
  varying vec3 vVerden;
  uniform vec4 uKant; // kantens radius og højde, flammens bund og top
  uniform vec3 uFlammeLys; // flammens styrke og tone (den blå giver næsten intet)
  uniform float uAaben; // 1: kanten er kun bagved (gryden er åben foran)
  uniform float uGloed; // stearinen gløder indefra
  uniform float uSod; // skeens skål er sort af sod
  // Hvor stor en del af flammen punktet kan se hen over kanten (flammen er en lodret streg i x = z = 0)
  float kantSkygge( vec3 p ) {
    float d = length( p.xz );
    if ( p.y > uKant.y - 0.01 || d < uKant.x + 0.02 ) return 1.0;
    float yk = p.y + ( uKant.y - p.y ) * d / ( d - uKant.x );
    float ses = smoothstep( 0.0, 1.0, ( uKant.w - yk ) / ( uKant.w - uKant.z ) );
    return mix( ses, 1.0, uAaben * smoothstep( -0.15, 0.35, p.z / d ) );
  }`;
// Genskæret af flammen: det sted på stregen, spejlingen kommer nærmest. En skarp del (en lille, aflang flamme) og en bred
const GENSKÆR_KODE = /* glsl */ `
  #if NUM_POINT_LIGHTS > 0
  {
    vec3 spejling = reflect( - geometryViewDir, geometryNormal );
    vec3 op = ( viewMatrix * vec4( 0.0, uKant.w - uKant.z, 0.0, 0.0 ) ).xyz;
    vec3 fod = ( viewMatrix * vec4( 0.0, uKant.z, 0.0, 1.0 ) ).xyz - geometryPosition;
    float so = dot( spejling, op );
    float t = clamp( ( dot( spejling, fod ) * so - dot( fod, op ) ) / max( dot( op, op ) - so * so, 1e-3 ), 0.0, 1.0 );
    vec3 til = fod + t * op;
    float d2 = dot( til, til );
    float ret = max( 0.0, 0.5 + 0.5 * dot( spejling, til ) / sqrt( max( d2, 1e-4 ) ) );
    float bred = ret * ret * ret * ret;
    float smal = pow( ret, mix( 260.0, 24.0, clamp( material.roughness * 1.6, 0.0, 1.0 ) ) );
    vec3 farve = mix( pointLights[ 0 ].color, vec3( dot( pointLights[ 0 ].color, vec3( 0.3, 0.55, 0.15 ) ) ), 0.35 ); // (ellers bliver stål orange)
    vec3 g = farve * uFlammeLys * ( ( 0.45 * bred + 1.6 * smal ) * seGlans * ${GENSKÆR.toFixed(2)} * flammeSes / ( 1.0 + 0.16 * d2 ) );
    g *= mix( material.specularColorBlended, vec3( 1.0 ), 0.02 );
    float top = max( g.r, max( g.g, g.b ) );
    reflectedLight.indirectSpecular += g * ( 1.0 / ( 1.0 + top * 0.9 ) ); // (et blødt loft, der holder farven)
  }
  #endif`;

async function hentPynt() {
  const [form, trae, flade, lys, rum] = await Promise.all([former(MAPPE, 'ildbord'), tekstur(TRÆ, 'trae', true), tekstur(TRÆ, 'trae-flade'), tekstur(MAPPE, 'lys', true), rummet()]);
  const fælles = { uKant: { value: new THREE.Vector4(...KANTER.lys) }, uFlammeLys: { value: new THREE.Vector3(1, 1, 1) }, uAaben: { value: 0 }, uLampe: { value: 1 }, uBlod: { value: 0 } };
  const u = (mat, glans, ekstra = {}) => ({ ...fælles, uSelv: { value: 0 }, uGloed: { value: 0 }, uSod: { value: 0 }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  // Et materiale: det fælles (js/blender/bagt.js) med flammens lys, skygge og genskær lagt til. m kan være et materiale, bord.js selv ændrer farven på
  // særlig: 'stearin' (gløder indefra) eller 'skål' (kan ses mod mørket, når den er sort af sod)
  const lav = (m, slags, uniforms, særlig = '') => {
    m.envMap = rum;
    bagt(m, slags, uniforms, { navn: `${NAVN}${særlig}`, lys: LYS, bord: slags === 'bord' ? BORD : null });
    const før = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      før(s);
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vVerden;\nvoid main() {').replace(...VERTEX);
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', `${FÆLLES}\nvoid main() {\nfloat flammeSes = kantSkygge( vVerden );`)
        .replace('getPointLightInfo( pointLight, geometryPosition, directLight );', `getPointLightInfo( pointLight, geometryPosition, directLight );\ndirectLight.color *= uFlammeLys * ( ${FLAMMELYS.toFixed(2)} * flammeSes * mix( 0.45, 1.0, seRum ) );`);
      if (slags !== 'bord') s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${GENSKÆR_KODE}`);
      // Stearinen er lidt gennemskinnelig: Den gløder varmt øverst og toner ud nedad. Kanten er tæt på flammen, så dens lys har et blødt loft
      if (særlig === 'stearin') {
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `
        float ned = max( 0.0, 0.2 - vVerden.y );
        totalEmissiveRadiance = vec3( 0.62, 0.235, 0.060 ) * uGloed * ( 0.85 * exp( - ned * 1.5 ) + 0.16 * exp( - ned * 0.45 ) );`)
          .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse /= 1.0 + 1.3 * max( reflectedLight.directDiffuse.r, max( reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b ) );`);
      }
      // En sort skål foran en mørk himmel: et svagt skær i kanten, så man kan se, at den er sort og ikke væk
      if (særlig === 'skål') s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance = vec3( 0.21, 0.165, 0.125 ) * uSod * pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 );`);
    };
    m.needsUpdate = true;
    return m;
  };
  const std = (p) => new THREE.MeshStandardMaterial(p);
  const M = {
    bord: lav(std({ map: trae, color: 0xb4a69e, roughness: 1 }), 'bord', u(0, 0.32, { tFlade: { value: flade }, tLys: { value: lys } })),
    metal: lav(std({ metalness: 1, roughness: 0.27 }), 'metal', u(1, 0.62)),
    lak: lav(std({ roughness: 0.36 }), 'lak', u(1.5, 0.65)),
    glas: lav(std({ roughness: 0.1 }), 'lak', u(0.8, 0.75)),
    skaft: lav(std({ metalness: 0.7, roughness: 0.4, color: 0xd6dbe2 }), 'metal', u(4, 1)), // (skeens tynde skaft foran den mørke himmel)
  };
  const uStearin = u(1.55, 0.35);
  const uSkål = u(1, 0.75);

  // De bløde pletter under tingene: ét net. form: hvor stor en del af pletten der er helt mørk (en kasse får bløde hjørner)
  const PLETTER = { stage: [0, 0, 2.35, 2.35, 0.45], brænder: [0, 0, 1.75, 1.75, 0.35], plade: [0, 0, 2.5, 2.45, 0.6], låg: [3.15, -0.45, 1.75, 1.5, 0.1], vandglas: [3, 0.4, 1.15, 1.15, 0.4] };
  const plet = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  plet.setAttribute('aForm', new THREE.InstancedBufferAttribute(new Float32Array(Object.values(PLETTER).map((p) => p[4])), 1));
  const pletter = new THREE.InstancedMesh(plet, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'attribute float aForm; varying vec2 vP; varying float vF; void main() { vP = position.xz; vF = aForm; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); }',
    fragmentShader: 'varying vec2 vP; varying float vF; void main() { float d = length( max( abs( vP ) - vF * 0.7, 0.0 ) ) / ( 1.0 - vF * 0.7 ); d = max( d, length( vP ) * 0.72 ); gl_FragColor = vec4( 0.0, 0.0, 0.0, 0.72 * pow( 1.0 - smoothstep( 0.0, 1.0, d ), 1.4 ) ); }',
  }), Object.keys(PLETTER).length);
  pletter.name = 'pletter';
  pletter.frustumCulled = false;
  const sted = new THREE.Matrix4();
  let vist = '';
  let dele = null; // nettene og grupperne fra bord.js og gryde.js

  return {
    // d: dele fra lavBord() og lavGryde()
    klæd(d) {
      dele = d;
      const { bordY } = d;
      const sæt = (navn, forælder) => ['lak', 'metal', 'glas'].map((slags) => form(`${navn}_${slags}`) && sætForm(form, `${navn}_${slags}`, M[slags], forælder));
      // Et net, koden selv viser, skjuler eller farver, beholdes og får bare en ny form
      const klædOm = (net, navn, materiale) => {
        const f = form(navn);
        net.geometry.dispose();
        net.geometry = f.geometry;
        net.material = materiale;
        net.name = navn;
        net.scale.copy(f.scale);
        net.position.copy(f.position);
        net.rotation.set(0, 0, 0);
      };
      for (const m of d.væk) {
        m.removeFromParent();
        m.geometry.dispose();
      }
      klædOm(d.bordplade, 'bord', M.bord);
      // Stearinen og skeens skål beholder deres egne materialer, for bord.js ændrer dem (gløden, duggen og soden)
      d.stearin.color.set(0xffffff);
      d.stearin.roughness = 0.42;
      klædOm(d.krop, 'stearin_lak', lav(d.stearin, 'lak', uStearin, 'stearin'));
      klædOm(d.skål, 'skaal_metal', lav(d.skeMat, 'metal', uSkål, 'skål'));
      sæt('stage', d.lys);
      sæt('braender', d.brænder);
      sæt('slange', d.brænder);
      sæt('luftring', d.luftring);
      sæt('hane', d.hane);
      sæt('greb', d.håndtag);
      sæt('pind', d.pindGruppe);
      sætForm(form, 'skaft_metal', M.skaft, d.ske);
      sæt('slukker', d.slukker);
      sæt('plade', d.gryde);
      sæt('gryde', d.gryde);
      sæt('laag', d.låg);
      d.lampe.position.set(1.35, bordY + 0.115, 1.76); // (kogepladens lampe: på den nye forkant)
      pletter.position.y = bordY + 0.006;
      d.gruppe.add(pletter);
    },
    // Hvert billede. flamme: 'lys', 'brænder' eller 'gryde'. sod: 1 gul … 0 blå. glød: hvor meget stearinen lyser (0-1).
    // skeSod: hvor sort skeen er (0-1)
    opdater({ flamme, sod, glød, låg, vandglas, skeSod }) {
      fælles.uKant.value.set(...KANTER[flamme]);
      fælles.uAaben.value = flamme === 'gryde' ? 1 : 0;
      fælles.uFlammeLys.value.set(0.16 + 0.84 * sod, 0.30 + 0.70 * sod, 1.1 - 0.1 * sod);
      if (flamme === 'gryde') fælles.uFlammeLys.value.multiplyScalar(0.6); // (flammerne er tæt på bordet, som ellers blev lysere end i dag)
      uStearin.uGloed.value = glød;
      uSkål.uSod.value = skeSod;
      // Pletterne flyttes kun, når noget har ændret sig
      const nu = `${flamme}${låg.toFixed(2)}${vandglas}`;
      if (nu === vist) return;
      vist = nu;
      const k = { stage: flamme === 'lys', brænder: flamme === 'brænder', plade: flamme === 'gryde', låg: flamme === 'gryde' ? Math.max(0, 1 - låg * 4) : 0, vandglas };
      Object.entries(PLETTER).forEach(([navn, [x, z, bx, bz]], i) => {
        const s = Number(k[navn]);
        pletter.setMatrixAt(i, sted.makeScale(bx * s, 1, bz * s).setPosition(x, 0, z));
      });
      pletter.instanceMatrix.needsUpdate = true;
    },
    tilstand: () => ({ klædt: Boolean(dele), pletter: vist, teksturer: [trae, flade, lys, rum] }),
  };
}

// Hentningen (js/blender/hent.js): Bordet er skjult, til modellen er der, og kommer den ikke, vises det gamle
export const lavHentBord = (valg) => lavHentModel({ ...valg, hent: hentPynt, navn: 'Bordet', tekst: 'Henter bordet …' });
