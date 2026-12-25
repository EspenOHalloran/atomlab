// Det, pladerne i kvantecomputeren spejler (js/kvante/maskine.js, docs/kode/kvante-4.md). Et billede af studiet alene gjorde guldet mat og fladt,
// for i virkeligheden ser en plade mest ledningerne, stængerne og pladen lige ved siden af. Her spejles synsstrålen i pladen, og så regnes det ud,
// hvad den rammer i mellemrummet mellem to plader: en række ledninger (et lille billede), seks stænger, beholderen i midten eller den næste plade.
// Rammer den intet, ser den studiet. Spejlingen følger derfor med, når kameraet kører ned. Jo længere væk noget er, jo mere sløret er det.
import * as THREE from 'three';

const KAM = { z: 1.08, halv: 0.82 }; // rækkerne af ledninger foran og bagved midten (KAMME i lav_maskine.py)

// Billedet af én række ledninger mellem to plader: otte af stål og otte af kobber med en bue på midten og guld i enderne
export function lavTrådBillede() {
  const [b, h] = [256, 128];
  const lærred = document.createElement('canvas');
  lærred.width = b;
  lærred.height = h;
  const c = lærred.getContext('2d');
  const px = b / (2 * KAM.halv);
  c.lineJoin = 'round';
  for (const [farve, skub] of [['#8d5231', 3], ['#a9adb6', 0]]) {
    for (let i = 0; i < 8; i++) {
      const x = b / 2 + (i - 3.5) * 0.18 * px + skub;
      c.strokeStyle = farve;
      c.lineWidth = 0.075 * px;
      c.beginPath();
      c.moveTo(x, h);
      c.lineTo(x, h * 0.66);
      c.quadraticCurveTo(x - 9, h * 0.5, x, h * 0.34);
      c.lineTo(x, 0);
      c.stroke();
      c.strokeStyle = '#d9a03c';
      c.lineWidth = 0.1 * px;
      for (const [fra, til] of [[0, 0.24], [0.8, 0.96]]) {
        c.beginPath();
        c.moveTo(x, h * fra);
        c.lineTo(x, h * til);
        c.stroke();
      }
    }
  }
  c.fillStyle = '#7a4526';
  c.fillRect(6, h * 0.96, b - 12, h * 0.04);
  const t = new THREE.CanvasTexture(lærred);
  t.colorSpace = THREE.SRGBColorSpace;
  t.premultiplyAlpha = true;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

const FÆLLES = /* glsl */ `
  varying vec3 vMaskine;
  uniform mat4 uTilMaskine;
  uniform sampler2D tTraade;
  uniform vec4 uOver;      // mellemrummet over pladen: den næste plades højde og radius, stængernes kreds og hvor lys den næste plade er
  uniform vec4 uUnder;     // det samme for mellemrummet under pladen
  uniform vec4 uMidt;      // beholderen i midten: radius og højde over pladen, og radius og højde under den
  uniform vec3 uToneOver;
  uniform vec3 uToneUnder;
  const vec3 GULDSKAER = vec3( 1.0, 0.72, 0.36 );
  vec3 spejlRum( vec3 d, float ru ) {
    return textureCubeUV( envMap, envMapRotation * normalize( d ), ru ).rgb;
  }
  vec4 traade( vec3 p, vec3 d, float z, float y0, float h, float bred, float tPlade ) {
    float t = ( z - p.z ) / d.z;
    if ( t <= 0.0 || t >= tPlade ) return vec4( 0.0 );
    vec2 uv = vec2( ( p.x + d.x * t ) / ${(2 * KAM.halv).toFixed(2)} + 0.5, ( p.y + d.y * t - y0 ) / h );
    if ( abs( uv.x - 0.5 ) > 0.5 ) return vec4( 0.0 );
    return textureLod( tTraade, uv, log2( max( 1.0, bred * t * ${(256 / (2 * KAM.halv)).toFixed(1)} ) ) );
  }
  // rum: det, studiet alene ville give. p, d: punktet og den spejlede retning i maskinens egne mål. s: 1 på oversiden, -1 på undersiden
  vec3 spejling( vec3 rum, vec3 p, vec3 d, float s, float ru ) {
    vec4 m = s > 0.0 ? uOver : uUnder;
    if ( m.y <= 0.0 || abs( d.y ) < 0.001 ) return rum;
    float h = abs( m.x - p.y );
    float bred = 0.02 + 0.6 * ru * ru; // så meget breder lyset sig pr. enhed på vejen
    float tPlade = h / abs( d.y );
    // Den næste plade: Den spejler selv lyset ned igen, så den ser ud som studiet i den gamle retning, men varmere og mere sløret
    vec3 q = p + d * tPlade;
    float inde = 1.0 - smoothstep( - 0.04 - bred * tPlade * 0.5, 0.04 + bred * tPlade * 0.5, length( q.xz ) - m.y );
    vec3 ud = rum;
    if ( inde > 0.0 ) {
      vec3 tone = s > 0.0 ? uToneOver : uToneUnder;
      float kant = smoothstep( 0.2, 1.0, length( q.xz ) / m.y );
      ud = mix( rum, spejlRum( vec3( d.x, - d.y, d.z ), 0.42 ) * tone * m.w * ( 0.35 + 0.65 * kant ), inde );
    }
    #ifndef LET
    vec2 dv = normalize( d.xz );
    float vandret = length( d.xz );
    // Stængerne: hvor tæt strålen går forbi hver af dem, set ovenfra
    for ( int i = 0; i < 6; i ++ ) {
      float g = i == 0 ? 0.0 : i == 1 ? 0.8727 : i == 2 ? 2.2689 : i == 3 ? 3.1416 : i == 4 ? 4.0143 : 5.4105;
      vec2 til = vec2( cos( g ), sin( g ) ) * m.z - p.xz;
      float langs = dot( til, dv );
      float t = langs / vandret;
      if ( langs <= 0.0 || t >= tPlade ) continue;
      float forbi = abs( til.x * dv.y - til.y * dv.x );
      float w = 0.5 * bred * t;
      ud = mix( ud, vec3( 0.50, 0.50, 0.53 ), ( 1.0 - smoothstep( max( 0.0, 0.05 - w ), 0.05 + w, forbi ) ) * min( 1.0, 0.10 / ( 0.05 + w ) ) );
    }
    #endif
    // Ledningerne, den fjerneste række først
    float y0 = min( p.y, m.x );
    vec4 a = traade( p, d, ${KAM.z.toFixed(2)}, y0, h, bred, tPlade );
    vec4 b = traade( p, d, -${KAM.z.toFixed(2)}, y0, h, bred, tPlade );
    vec4 fjern = d.z > 0.0 ? a : b;
    vec4 taet = d.z > 0.0 ? b : a;
    ud = ud * ( 1.0 - fjern.a ) + fjern.rgb;
    #ifndef LET
    // Beholderen i midten er en blank cylinder
    vec2 midt = s > 0.0 ? uMidt.xy : uMidt.zw;
    if ( midt.x > 0.0 ) {
      float langs = dot( - p.xz, dv );
      vec2 naer = p.xz + dv * langs;
      float afst = length( naer );
      float ind = sqrt( max( 0.0, midt.x * midt.x - afst * afst ) );
      float t = ( langs - ind ) / vandret;
      if ( t > 0.0 && afst < midt.x + 0.1 ) {
        float w = 0.02 + 0.5 * bred * t;
        float daek = ( 1.0 - smoothstep( midt.x - w, midt.x + w, afst ) ) * ( 1.0 - smoothstep( midt.y - w, midt.y + w, abs( d.y ) * t ) );
        vec2 n = ( p.xz + dv * ( langs - ind ) ) / midt.x;
        ud = mix( ud, spejlRum( reflect( d, vec3( n.x, 0.0, n.y ) ), 0.35 ) * GULDSKAER * 0.8, daek );
      }
    }
    #endif
    return ud * ( 1.0 - taet.a ) + taet.rgb;
  }
`;

// let_: uden stængerne og beholderen i midten. uSpejl 0 slår det hele fra (til målingen).
// Lægger spejlingen i et materiale fra js/blender/bagt.js. uniforms: se lavPladeUniforms
export function medSpejling(materiale, uniforms, navn, let_ = false) {
  const før = materiale.onBeforeCompile;
  materiale.onBeforeCompile = (s) => {
    før(s);
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vMaskine;\nuniform mat4 uTilMaskine;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMaskine = ( uTilMaskine * modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `${let_ ? '#define LET\n' : ''}uniform float uSpejl;\n${FÆLLES}\nvoid main() {`)
      .replace('radiance += min( iblRadiance', /* glsl */ `
        vec3 nM = transformDirectionByInverseViewMatrix( normal, viewMatrix );
        if ( uSpejl > 0.5 && abs( nM.y ) > 0.9 ) {
          vec3 dM = normalize( mat3( uTilMaskine ) * reflect( - transformDirectionByInverseViewMatrix( geometryViewDir, viewMatrix ), vec3( 0.0, sign( nM.y ), 0.0 ) ) );
          iblRadiance = spejling( iblRadiance, vMaskine, dM, sign( nM.y ), material.roughness );
        }
        radiance += min( iblRadiance`);
  };
  materiale.customProgramCacheKey = () => `${navn}-spejling${let_ ? '-let' : ''}`;
  return materiale;
}

// Tallene for plade nr. i: mellemrummet over og under den. plader: [navn, y, radius] oppefra, stænger: kredsens radius i hvert mellemrum
const STÅL = new THREE.Vector3(0.74, 0.74, 0.78);
const GULD = new THREE.Vector3(1.0, 0.74, 0.42);
const TYK = 0.13;
const MIDT = { still: [0.56, 0.47], kold: [0.5, 1], bund: [0.42, 0.5] }; // det, der står på pladen (beholderen, den store spiral og kammeret)
export function pladeTal(plader, stænger, i) {
  const [navn] = plader[i];
  const op = plader[i - 1];
  const ned = plader[i + 1];
  return {
    uOver: { value: op ? new THREE.Vector4(op[1] - TYK, op[2], stænger[i - 1], 0.85) : new THREE.Vector4() },
    uUnder: { value: ned ? new THREE.Vector4(ned[1], ned[2], stænger[i], 0.9) : new THREE.Vector4() },
    uMidt: { value: new THREE.Vector4(...(MIDT[navn] ?? [0, 0]), 0, 0) },
    uToneOver: { value: i === 1 ? STÅL : GULD },
    uToneUnder: { value: GULD },
  };
}
