// Dampen fra elkedlens tud (Volt og ampere, turens trin 5): én flade, der vender mod kameraet, med blød støj, der driver opad. Lampen lyser på den
// fra venstre, så den kan ses mod det mørke rum.
import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';

const [BRED, HØJ] = [13, 17]; // cm

export function lavDamp({ x, y, z }) {
  const U = { uTid: { value: 0 }, uMaengde: { value: 0 } };
  const net = new THREE.Mesh(new THREE.PlaneGeometry(BRED, HØJ).translate(0, HØJ / 2, 0), new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */ `
      uniform float uTid, uMaengde;
      varying vec2 vP;
      float tal( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float stoej( vec2 p ) {
        vec2 i = floor( p ), f = fract( p );
        f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( tal( i ), tal( i + vec2( 1.0, 0.0 ) ), f.x ), mix( tal( i + vec2( 0.0, 1.0 ) ), tal( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
      }
      float lag( vec2 p ) {
        float s = 0.0, a = 0.55;
        for ( int k = 0; k < ${LAV_KVALITET ? 2 : 4}; k ++ ) { s += a * stoej( p ); p = p * 2.07 + vec2( 3.1, 1.7 ); a *= 0.5; }
        return s;
      }
      float taethed( vec2 p ) {
        float h = max( 0.0, p.y );
        // Den kommer ud i tudens retning, bøjer opad og bliver bredere. Støjen skubber den til siden, mest foroven
        float midt = 1.9 * ( 1.0 - exp( - h * 0.55 ) ) + ( stoej( vec2( 1.7, h * 0.22 - uTid * 0.55 ) ) - 0.5 ) * min( 4.0, h * 0.42 );
        float bred = 0.42 + 0.17 * h;
        float d = ( p.x - midt ) / bred;
        float n = lag( vec2( p.x * 0.62 - midt * 0.3, h * 0.42 - uTid * 1.9 ) );
        return exp( - d * d * 1.5 ) * smoothstep( 0.22, 0.85, n + 0.34 * exp( - h * 0.35 ) ) * smoothstep( 0.0, 0.5, p.y );
      }
      void main() {
        float top = ${HØJ.toFixed(1)} * ( 0.35 + 0.65 * uMaengde );
        float a = taethed( vP ) * uMaengde * ( 1.0 - smoothstep( top * 0.25, top, vP.y ) );
        if ( a < 0.004 ) discard;
        float mod = ${LAV_KVALITET ? '0.5' : 'taethed( vP + vec2( -0.9, 0.5 ) )'}; // (så meget damp er der mellem punktet og lampen)
        vec3 farve = vec3( 1.0, 0.83, 0.64 ) * mix( 0.72, 0.3, clamp( mod, 0.0, 1.0 ) ) + vec3( 0.02, 0.03, 0.05 );
        gl_FragColor = vec4( farve, min( 0.78, a * 0.95 ) );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  net.position.set(x, y, z);
  net.renderOrder = 8;
  net.frustumCulled = false;
  net.name = 'damp';
  return {
    net,
    opdater(dt, mængde, kamera) {
      U.uTid.value += dt;
      U.uMaengde.value = mængde;
      net.visible = mængde > 0.01;
      net.rotation.y = Math.atan2(kamera.position.x - x, kamera.position.z - z);
    },
  };
}
