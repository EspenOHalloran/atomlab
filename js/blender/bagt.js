// Det fælles for modellerne fra Blender (Ørsteds bord i js/strom/bord-blender.js og kvantebænken): shaderen med det bagte lys, glasset, rummet,
// metallet spejler, og hentningen af former og billeder. Modellerne laves af billeder/<sted>/lav_*.py med billeder/blender_faelles.py.
// Hvornår en model hentes, og hvad man ser imens, står i js/blender/hent.js. Erfaringerne står i docs/erfaringer/blender.md.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { hentBlob } from '../hentning.js';

export const LYS_MAKS = 0.4; // som i billeder/blender_faelles.py
const PRØVER = LAV_KVALITET ? 9 : 16; // så mange opslag i skyggekortet giver den bløde kant

// ---------- Shaderen: MeshStandardMaterial med det bagte lys ----------
// rumlys: Så meget løftes det bagte lys og gøres varmere eller køligere. bund: lidt lys overalt på bordet, så det, der ligger uden for
// lampens kegle, ikke bliver sort. loft: Så lyst et blink højst må være (ellers rammer det gløden)
const tal = (x) => x.map((q) => q.toFixed(3)).join(', ');
const fælles = ({ rumlys, bund, loft }) => /* glsl */ `
  uniform float uLampe;
  uniform float uBlod;
  uniform float uRumMat;
  uniform float uRumGlans;
  uniform float uSelv;
  const vec3 RUMLYS = vec3( ${tal(rumlys)} );
  const vec3 BUND = vec3( ${tal(bund)} );
  const float LOFT = ${loft.toFixed(2)};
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

// slags: 'bord' (lys fra billeder), 'bagt' (lys i hvert punkt), 'metal' og 'lak' (tone og AO i hvert punkt).
// lys: { rumlys, bund, loft } (se ovenfor). bord (kun til 'bord'): { felter, kode }, bordets egne billeder og det, der sætter bagtLys, bagtSkygge
// og seGlans ud fra dem. navn: modellens navn (så to modeller med hver sine tal ikke deler shader)
export function bagt(materiale, slags, uniforms, { navn, lys, bord = null }) {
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
      .replace('void main() {', `${fælles(lys)}
        ${bord ? bord.felter : ''}
        void main() {
        vec3 bagtLys = vec3( 0.0 );
        float bagtSkygge = 1.0, seRum = 1.0, seGlans = 1.0;`)
      .replace('#include <color_fragment>', bord ? bord.kode : `${farve}`)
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
  materiale.customProgramCacheKey = () => `${navn}-${slags}`;
  return materiale;
}

// Glasset: næsten kun spejlingen af rummet, stærkest i kanten
export function glasMateriale(envMap, uniforms, navn) {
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
  m.customProgramCacheKey = () => `${navn}-glas`;
  return m;
}

// ---------- Filerne ----------
export const ende = LAV_KVALITET ? '-lille' : ''; // tabletten henter de små udgaver
// mappe: billeder/<sted>/, fx lavMappe('strom')
export const lavMappe = (sted) => new URL(`../../billeder/${sted}/`, import.meta.url);
export const filAdresse = (mappe, navn, type = 'webp') => new URL(`${navn}${ende}.${type}`, mappe).href; // (til hentningen på forhånd, fx introturens introFiler)
async function billede(mappe, navn, vendt = false) {
  return createImageBitmap(await hentBlob(new URL(`${navn}${ende}.webp`, mappe).href), { imageOrientation: vendt ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}
export async function tekstur(mappe, navn, srgb = false) {
  const t = new THREE.Texture(await billede(mappe, navn));
  t.flipY = false; // (glTF tæller v oppefra)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.anisotropy = LAV_KVALITET ? 4 : 8;
  t.needsUpdate = true;
  return t;
}
// Rummet fra Ørsteds bord (billeder/strom/rum.webp), som alt metal, lak og glas spejler: gemt som (x / (1 + x)) opløftet til 1/2,2, så det lyse fra pæren og vinduet også er med
export async function rummet() {
  const b = await billede(lavMappe('strom'), 'rum', true); // (nederste række først)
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

// Formerne: .glb-filen fra billeder/blender_faelles.py. form(navn) i svaret er nettet med det navn (kun formen bruges)
export async function former(mappe, navn) {
  const gltf = await new GLTFLoader().parseAsync(await (await hentBlob(new URL(`${navn}${ende}.glb`, mappe).href)).arrayBuffer(), '');
  return (n) => gltf.scene.getObjectByName(n);
}
export const fjern = (net) => { for (const m of net) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
// Sætter formen navn ind i forælder med et af modellens materialer
export function sætForm(form, navn, materiale, forælder, kaster = false) {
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
