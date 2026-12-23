// Ørsteds bord fra Blender (en prøve, vises kun med ?bord=blender, docs/arkiv/prompt-blender-1.md): bytter bordet, kompasset, stativerne,
// batteriet og afbryderen i bord.js ud med formerne fra billeder/strom/bord.glb og det lys, billeder/strom/lav_bord.py har bagt.
// Alt, der bevæger sig, sidder i de samme grupper som før, så fysikken, trækkene og målene er bord.js' egne. Hentes først, når den skal bruges.
//
// Lyset er delt i tre, så der ikke kommer dobbelte skygger:
// 1. Lampen (spotten fra lampe.js) regnes her og ganges med den bagte skygge fra det, der står stille. Kun det, der bevæger sig, kaster ægte
//    skygge. Batteriets og stativernes bagte skygger har hver sit lag og toner væk, når de løfter sig (så kaster de selv).
// 2. Resten af lyset er bagt: på bordet i billeder, på skiven og soklerne i hvert punkt. De fælles lamper (scene3d.js) tæller ikke med.
// 3. Metal, lak og glas spejler rummet fra Blender (rum.webp). Hvor meget af det et punkt kan se, er bagt i punktet.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { BATTERI } from './kilde.js';

const MAPPE = new URL('../../billeder/strom/', import.meta.url);
const LYS_MAKS = 0.4; // som i lav_bord.py
const PRØVER = LAV_KVALITET ? 9 : 16; // så mange opslag i skyggekortet giver den bløde kant
const DÆKKER = 29.6; // cm: så bredt er lampens skyggekort nede ved bordet

// ---------- Shaderen: MeshStandardMaterial med det bagte lys ----------
const FÆLLES = /* glsl */ `
  uniform float uLampe;
  uniform float uBlod;
  uniform float uRumMat;
  uniform float uRumGlans;
  uniform float uSelv;
  const vec3 RUMLYS = vec3( 3.7, 3.2, 2.5 ); // det bagte lys løftes og gøres varmere, så bordet kan ses helt ud til kanten
  const float LOFT = 2.0; // så lyst et blink højst må være (ellers rammer det gløden)
  #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
  float blodSkygge( sampler2DShadow kort, vec2 str, float styrke, float bias, float radius, vec4 c ) {
    c.xyz /= c.w;
    c.z += bias;
    if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0 ) return 1.0;
    float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
    float s = 0.0;
    for ( int k = 0; k < ${PRØVER}; k ++ ) s += texture( kort, vec3( c.xy + vogelDiskSample( k, ${PRØVER}, phi ) * uBlod, c.z ) );
    return s / ${PRØVER}.0;
  }
  #endif
`;
// Lampen ganges med den bagte skygge (bagtSkygge), og de fælles lamper (retningslys og almindeligt lys) er med i det bagte
const lysStart = (uden) => {
  let c = THREE.ShaderChunk.lights_fragment_begin
    .replace('#if ( NUM_DIR_LIGHTS > 0 ) &&', '#if 0 && ( NUM_DIR_LIGHTS > 0 ) &&')
    .replace('getAmbientLightIrradiance( ambientLightColor )', 'bagtLys * PI')
    .replace('getShadow( spotShadowMap[ i ]', 'bagtSkygge * blodSkygge( spotShadowMap[ i ]');
  if (uden) c = c.replace('#if ( NUM_SPOT_LIGHTS > 0 ) &&', '#if 0 && ( NUM_SPOT_LIGHTS > 0 ) &&');
  return c;
};
const LYS_KORT = THREE.ShaderChunk.lights_fragment_maps
  .replace('iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance += getIBLIrradiance( geometryNormal ) * uRumMat * seRum * uLampe;')
  .replace('radiance += iblRadiance;', 'radiance += min( iblRadiance, vec3( LOFT ) ) * uRumGlans * seGlans * uLampe;');

// slags: 'bord' (lys fra billeder), 'bagt' (lys i hvert punkt), 'metal' og 'lak' (tone og AO i hvert punkt)
function bagt(materiale, slags, uniforms) {
  const farve = {
    bord: '',
    bagt: `bagtLys = vColor.rgb * vColor.rgb * ${LYS_MAKS.toFixed(2)} * uLampe * RUMLYS; bagtSkygge = vColor.a; seGlans = clamp( dot( bagtLys, vec3( 9.0 ) ), 0.12, 1.0 );`,
    metal: 'diffuseColor.rgb *= vColor.rgb * mix( 0.85, 1.0, vColor.a ); seGlans = mix( 0.35, 1.0, smoothstep( 0.0, 0.7, vColor.a ) );',
    lak: 'diffuseColor.rgb *= vColor.rgb; seRum = vColor.a; seGlans = vColor.a; totalEmissiveRadiance += diffuseColor.rgb * uSelv;',
  }[slags];
  materiale.vertexColors = slags !== 'bord';
  materiale.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `${FÆLLES}
        ${slags === 'bord' ? 'uniform sampler2D tFlade, tLys, tLysTom, tSkygger, tKontakt; uniform vec3 uLag;' : ''}
        void main() {
        vec3 bagtLys = vec3( 0.0 );
        float bagtSkygge = 1.0, seRum = 1.0, seGlans = 1.0;`)
      .replace('#include <color_fragment>', slags === 'bord' ? /* glsl */ `
        vec3 skyg = texture2D( tSkygger, vMapUv ).rgb;
        vec3 kont = texture2D( tKontakt, vMapUv ).rgb;
        // uLag: hvor meget af det faste, batteriet og stativerne der står på bordet
        bagtSkygge = mix( 1.0, skyg.r, uLag.x ) * mix( 1.0, skyg.g, uLag.y ) * mix( 1.0, skyg.b, uLag.z );
        float taet = mix( 1.0, kont.r, uLag.y ) * mix( 1.0, kont.g, uLag.z );
        bagtLys = mix( texture2D( tLysTom, vMapUv ).rgb, texture2D( tLys, vMapUv ).rgb, uLag.x ) * ( ${LYS_MAKS.toFixed(2)} * uLampe * taet ) * RUMLYS;
        seGlans = mix( 1.0, kont.b, uLag.x ) * taet;` : `${farve}`)
      .replace('#include <lights_fragment_begin>', lysStart(slags === 'metal'))
      .replace('#include <lights_fragment_maps>', LYS_KORT);
    if (slags === 'metal') s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( roughness + 0.3 * ( 1.0 - vColor.a ), 0.0, 1.0 );');
    if (slags === 'bord') {
      s.fragmentShader = s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'vec3 flade = texture2D( tFlade, vMapUv ).rgb; float roughnessFactor = clamp( flade.b * roughness, 0.05, 1.0 );')
        .replace('#include <normal_fragment_maps>', /* glsl */ `
          vec2 bump = ( flade.rg * 2.0 - 1.0 ) * 1.0;
          normal = normalize( normal + ( viewMatrix * vec4( bump.x, 0.0, - bump.y, 0.0 ) ).xyz );`);
    }
  };
  materiale.customProgramCacheKey = () => `bord-blender-${slags}`;
  return materiale;
}

// Glasset: næsten kun spejlingen af rummet, stærkest i kanten
function glasMateriale(envMap, uniforms) {
  const m = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, envMap, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'uniform float uLampe;\nvoid main() {')
      .replace('#include <lights_fragment_begin>', lysStart(true).replace('bagtLys * PI', 'vec3( 0.0 )'))
      .replace('#include <opaque_fragment>', /* glsl */ `
        float kant = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 3.0 );
        gl_FragColor = vec4( reflectedLight.indirectSpecular * uLampe * 0.6, 0.02 + 0.10 * kant );`);
  };
  m.customProgramCacheKey = () => 'bord-blender-glas';
  return m;
}

// ---------- Filerne ----------
const ende = LAV_KVALITET ? '-lille' : '';
async function billede(navn, vendt = false) {
  const svar = await fetch(new URL(`${navn}${ende}.webp`, MAPPE));
  if (!svar.ok) throw new Error(`${navn}: ${svar.status}`);
  return createImageBitmap(await svar.blob(), { imageOrientation: vendt ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}
async function tekstur(navn, srgb = false) {
  const t = new THREE.Texture(await billede(navn));
  t.flipY = false; // (glTF tæller v oppefra)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.anisotropy = LAV_KVALITET ? 4 : 8;
  t.needsUpdate = true;
  return t;
}
// Rummet: gemt som (x / (1 + x)) opløftet til 1/2,2, så det lyse fra pæren og vinduet også er med
async function rummet() {
  const b = await billede('rum', true); // (nederste række først)
  const c = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true });
  c.drawImage(b, 0, 0);
  const d = c.getImageData(0, 0, b.width, b.height).data;
  const tal = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    const y = Math.min(0.985, (i / 255) ** 2.2);
    tal[i] = THREE.DataUtils.toHalfFloat(y / (1 - y));
  }
  const ud = new Uint16Array(d.length);
  for (let i = 0; i < d.length; i++) ud[i] = i % 4 === 3 ? 15360 : tal[d[i]]; // (15360 er 1 i 16 bit)
  const t = new THREE.DataTexture(ud, b.width, b.height, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  const pmrem = new THREE.PMREMGenerator(verden.renderer);
  const mål = pmrem.fromEquirectangular(t);
  pmrem.dispose();
  t.dispose();
  b.close();
  return mål.texture;
}

// dele: grupperne og nettene fra bord.js. Giver { opdater } , når alt er hentet og byttet
export async function lavPynt({ gruppe, plade, kompas, glas, stativer, klemmer, batteri, arm, nål, ledning, faste, lampe }) {
  const [gltf, trae, flade, lys, lysTom, skygger, kontakt, skive, papir, rum] = await Promise.all([
    new GLTFLoader().loadAsync(new URL(`bord${ende}.glb`, MAPPE).href),
    tekstur('trae', true), tekstur('trae-flade'), tekstur('lys', true), tekstur('lys-tom', true), tekstur('skygger', true), tekstur('kontakt'), tekstur('skive', true), tekstur('batteri', true),
    rummet(),
  ]);
  const uLampe = { value: 0 };
  const u = (blød, mat, glans, ekstra = {}) => ({ uLampe, uSelv: { value: 0 }, uBlod: { value: blød / DÆKKER }, uRumMat: { value: mat }, uRumGlans: { value: glans }, ...ekstra });
  const std = (p) => new THREE.MeshStandardMaterial({ envMap: rum, ...p });
  const uLag = { value: new THREE.Vector3(1, 1, 1) };
  const M = {
    bord: bagt(std({ map: trae, roughness: 1 }), 'bord', u(0.26, 0, 0.5, { tFlade: { value: flade }, tLys: { value: lys }, tLysTom: { value: lysTom }, tSkygger: { value: skygger }, tKontakt: { value: kontakt }, uLag })),
    mahogni: bagt(std({ map: trae, color: 0xe8b09a, roughness: 0.36 }), 'bagt', u(0.12, 0, 0.9)),
    skive: bagt(std({ map: skive, roughness: 0.42 }), 'bagt', u(0.07, 0, 0.4)),
    metal: bagt(std({ metalness: 1, roughness: 0.2 }), 'metal', u(0.1, 1, 1)),
    lak: bagt(std({ roughness: 0.26 }), 'lak', u(0.1, 0.35, 1)),
    nål: bagt(std({ color: 0xdcdcdc, roughness: 0.55 }), 'lak', u(0.05, 0.35, 0.7, { uSelv: { value: 0.2 } })), // (lyser lidt selv, så den er det klareste på skiven)
    papir: bagt(std({ map: papir, roughness: 0.4 }), 'lak', u(0.1, 0.35, 0.8)),
    glas: glasMateriale(rum, { uLampe }),
  };
  // Skivens alfa siger, hvor der er messing: Så spejler tallene og rosen rummet, når man drejer
  M.skive.metalness = 1;
  const før = M.skive.onBeforeCompile;
  M.skive.onBeforeCompile = (s, r) => {
    før(s, r);
    s.fragmentShader = s.fragmentShader
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.6 * diffuseColor.a; diffuseColor.a = 1.0;');
  };
  M.skive.customProgramCacheKey = () => 'bord-blender-skive';

  const form = (navn) => gltf.scene.getObjectByName(navn);
  const ryd = (o) => { for (const m of [...o.children]) if (m.isMesh) { o.remove(m); m.geometry.dispose(); m.material.dispose(); } };
  function sæt(navn, materiale, forælder, kaster = false) {
    const f = form(navn);
    const m = new THREE.Mesh(f.geometry, materiale);
    m.name = navn;
    m.position.copy(f.position);
    m.scale.copy(f.scale);
    m.castShadow = kaster;
    m.receiveShadow = true;
    forælder.add(m);
    return m;
  }
  // Glasset bliver det samme net (bord.js tænder og slukker det), men med en ny form
  kompas.remove(glas);
  ryd(kompas);
  for (const o of [plade, ...faste]) { o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); }
  for (const o of [batteri, arm, nål, ...stativer, ...klemmer]) ryd(o);
  glas.geometry.dispose();
  glas.material.dispose();
  const g = form('glas');
  glas.geometry = g.geometry;
  glas.material = M.glas;
  glas.position.copy(g.position);
  glas.scale.copy(g.scale);
  gruppe.add(glas);

  sæt('bord', M.bord, gruppe.parent);
  sæt('fast_metal', M.metal, gruppe);
  sæt('fast_trae', M.mahogni, gruppe);
  sæt('skive', M.skive, gruppe);
  const stativ = stativer.map((s) => sæt('stativ', M.metal, s));
  for (const k of klemmer) sæt('klemme', M.metal, k, true);
  const bat = [sæt('batteri_papir', M.papir, batteri), sæt('batteri_metal', M.metal, batteri)];
  sæt('arm_metal', M.metal, arm, true);
  sæt('arm_lak', M.lak, arm, true);
  sæt('naal_lak', M.nål, nål, true);
  sæt('naal_metal', M.metal, nål, true);
  Object.assign(ledning, { envMap: rum, envMapIntensity: 0.6, needsUpdate: true });

  let tændt = 0; // lampen tones op, når bordet er klar
  const fuld = lampe.tilstand().styrke || 1;
  return {
    // Kaldes hvert billede før skyggen regnes. drejet: 0-1, hvor langt stativerne er løftet og drejet. Giver sand, mens lampen tones op
    opdater(dt, drejet) {
      tændt = Math.min(1, tændt + dt / 0.9);
      uLampe.value = tændt * tændt * (3 - 2 * tændt) * (lampe.lys.intensity / fuld);
      const oppe = batteri.position.y - BATTERI.y;
      const fremme = gruppe.visible ? Math.min(1, gruppe.scale.y) : 0;
      uLag.value.set(fremme, fremme * (1 - THREE.MathUtils.smoothstep(oppe, 0, 1.4)), fremme * (1 - THREE.MathUtils.smoothstep(drejet, 0, 0.3)));
      for (const m of bat) m.castShadow = oppe > 0.02;
      for (const m of stativ) m.castShadow = drejet > 0;
    },
    lag: () => uLag.value.toArray(),
    teksturer: () => [trae, flade, lys, lysTom, skygger, kontakt, skive, papir, rum], // (til målingen i tests/vaerktoejer/bord-sammenlign.mjs)
  };
}
