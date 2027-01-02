// Cyklisterne i turens trin 5 (Volt og ampere, js/volt/hjem.js): optrækkeligt legetøj af messing, der kører i ring på skinnen. Alle 20 er ét
// tegnekald: Cyklistens dele fra Blender (billeder/volt/lav_hjem.py) samles til én form, hvor hvert punkt ved, hvilken del det hører til, og
// shaderen drejer hjulene, kranken, lårene, benene og nøglen ud fra, hvor langt han har kørt (uVej). Skyggen er den samme form trykt flad ned på
// bordet fra lampen, så benene og hjulene også bevæger sig dér.

import * as THREE from 'three';
import { lavMateriale, medTone } from './lys.js';

export const BANE = 13; // cm: skinnens midte
const HJUL = 0.7; // hjulets radius
const GEAR = 2.6; // så mange gange hurtigere drejer hjulet end kranken
const FARVER = [[0.50, 0.03, 0.02], [0.03, 0.16, 0.42], [0.62, 0.36, 0.05], [0.04, 0.26, 0.12], [0.55, 0.52, 0.46]]; // trøjerne, som i lav_hjem.py
// De ti stykker i shaderens rækkefølge (to hjul, to lår og to ben)
const STYKKER = ['krop', 'troeje', 'hjul', 'hjul', 'krank', 'laar', 'laar', 'ben', 'ben', 'noegle'];

// Delen, punktet hører til, drejet om sit led. Tallene er LED, KRANK, LAAR, BEN og SIDE i lav_hjem.py, og regningen er knae() samme sted
const LED = /* glsl */ `
  attribute float aDel;
  attribute float iFase;
  attribute float iSyn;
  attribute vec3 iFarve;
  uniform float uVej;
  varying float vSyn;
  void drej( inout vec3 p, inout vec3 n, float a, vec3 led ) {
    float c = cos( a ), s = sin( a );
    p = vec3( c * p.x - s * p.y, s * p.x + c * p.y, p.z ) + led;
    n = vec3( c * n.x - s * n.y, s * n.x + c * n.y, n.z );
  }
  void cyklist( inout vec3 p, inout vec3 n ) {
    vSyn = iSyn;
    float rul = - uVej / ${HJUL.toFixed(3)} + iFase * ${GEAR.toFixed(2)};
    float th = rul / ${GEAR.toFixed(2)};
    if ( aDel < 1.5 ) return;
    if ( aDel < 3.5 ) drej( p, n, rul, vec3( aDel < 2.5 ? -1.0 : 1.0, 0.70, 0.0 ) );
    else if ( aDel < 4.5 ) drej( p, n, th, vec3( -0.12, 0.62, 0.0 ) );
    else if ( aDel < 8.5 ) {
      float side = ( aDel < 5.5 || ( aDel > 6.5 && aDel < 7.5 ) ) ? -1.0 : 1.0;
      vec2 hofte = vec2( -0.46, 2.08 );
      vec2 pedal = vec2( -0.12, 0.68 ) + side * 0.34 * vec2( cos( th ), sin( th ) );
      vec2 d = pedal - hofte;
      float l = min( length( d ), 1.879 );
      float w = atan( d.x, - d.y ) + acos( clamp( l / 1.88, -1.0, 1.0 ) );
      vec2 knae = hofte + 0.94 * vec2( sin( w ), - cos( w ) );
      if ( aDel < 6.5 ) drej( p, n, w, vec3( hofte, side * 0.2 ) );
      else drej( p, n, atan( pedal.x - knae.x, knae.y - pedal.y ), vec3( knae, side * 0.2 ) );
    } else {
      float a = uVej * 0.35 + iFase; // (fjederen løber ud)
      p.xz = vec2( cos( a ) * p.x + sin( a ) * p.z, cos( a ) * p.z - sin( a ) * p.x );
      n.xz = vec2( cos( a ) * n.x + sin( a ) * n.z, cos( a ) * n.z - sin( a ) * n.x );
      drej( p, n, 0.9273, vec3( -0.36, 2.66, 0.0 ) );
    }
  }`;
const SYN = /* glsl */ 'if ( vSyn < 0.99 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) >= vSyn ) discard;'; // (toner frem med "reducer bevægelse")

// dele: { krop, troeje, hjul, krank, laar, ben, noegle }: net fra Blender eller de simple former nedenfor
function saml(dele) {
  const ud = { position: [], normal: [], color: [], aDel: [] };
  const index = [];
  const v = new THREE.Vector3();
  STYKKER.forEach((navn, nr) => {
    const { geometry: g, position, scale } = dele[navn];
    const { position: P, normal: N, color: C } = g.attributes;
    const fra = ud.aDel.length;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).multiply(scale).add(position);
      ud.position.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).normalize();
      ud.normal.push(v.x, v.y, v.z);
      ud.color.push(C.getX(i), C.getY(i), C.getZ(i), C.getW(i));
      ud.aDel.push(nr);
    }
    for (let i = 0; i < (g.index?.count ?? P.count); i++) index.push(fra + (g.index ? g.index.getX(i) : i));
  });
  const geo = new THREE.BufferGeometry();
  for (const [navn, n] of [['position', 3], ['normal', 3], ['color', 4], ['aDel', 1]]) geo.setAttribute(navn, new THREE.Float32BufferAttribute(ud[navn], n));
  geo.setIndex(index);
  return geo;
}

// Nødløsningen: de samme dele af simple former
export function simpleDele() {
  const [MESSING, MØRK, HVID] = [0xb98a3c, 0x2a2a30, 0xffffff];
  const net = (geo, farve) => ({ geometry: medTone(geo, farve), position: new THREE.Vector3(), scale: new THREE.Vector3(1, 1, 1) });
  const stang = (l, r) => new THREE.CylinderGeometry(r, r, l, 8).translate(0, -l / 2, 0);
  return {
    krop: net(new THREE.SphereGeometry(0.27, 12, 8).translate(0.55, 3.26, 0), MESSING),
    troeje: net(new THREE.CapsuleGeometry(0.27, 0.8, 4, 10).rotateZ(-0.75).translate(-0.08, 2.5, 0), HVID),
    hjul: net(new THREE.TorusGeometry(0.645, 0.055, 6, 24), MØRK),
    krank: net(new THREE.BoxGeometry(0.68, 0.07, 0.3), MESSING),
    laar: net(stang(0.94, 0.12), MØRK),
    ben: net(stang(0.94, 0.09), MESSING),
    noegle: net(new THREE.BoxGeometry(0.5, 0.3, 0.08).translate(0, 0.4, 0), MESSING),
  };
}

// lys: de uniforms, hjem.js styrer ({ uPaere, uLampe, uNat, uStreg }). lampe: hvor lampen står. antal: så mange er der plads til
export function lavCyklister({ antal, lys, lampe }) {
  const gruppe = new THREE.Group();
  const uVej = { value: 0 };
  const uTaet = { value: 0 }; // skyggens mørke (0-1)
  const fase = new Float32Array(antal), syn = new Float32Array(antal).fill(1), farve = new Float32Array(antal * 3);
  for (let i = 0; i < antal; i++) {
    fase[i] = (i * 1.9) % 6.2832;
    farve.set(FARVER[i % FARVER.length], i * 3);
  }
  const aSyn = new THREE.InstancedBufferAttribute(syn, 1);
  const skygge = new THREE.ShaderMaterial({
    uniforms: { uVej, uTaet, uLys: { value: lampe } },
    transparent: true,
    depthFunc: THREE.LessDepth, // (delene ligger oven i hinanden: Kun den første tegnes, så skyggen er lige mørk overalt)
    depthWrite: true,
    vertexShader: /* glsl */ `
      ${LED}
      uniform vec3 uLys;
      void main() {
        vec3 p = position, n = normal;
        cyklist( p, n );
        vec4 w = modelMatrix * instanceMatrix * vec4( p, 1.0 );
        w.xyz = uLys + ( w.xyz - uLys ) * ( uLys.y - 0.13 ) / ( uLys.y - w.y );
        gl_Position = projectionMatrix * viewMatrix * vec4( w.x, 0.13, w.z, 1.0 );
        gl_Position.z += 2e-6 * aDel * gl_Position.w;
      }`,
    fragmentShader: `uniform float uTaet; varying float vSyn; void main() { ${SYN} gl_FragColor = vec4( 0.0, 0.0, 0.0, uTaet ); }`,
  });
  let net = null, skyggeNet = null;
  const M = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);

  return {
    gruppe,
    // Delene på: fra Blender (med det, metallet spejler) eller de simple
    klæd(dele, rum = null) {
      const gammel = net;
      const geo = saml(dele);
      geo.setAttribute('iFase', new THREE.InstancedBufferAttribute(fase, 1));
      geo.setAttribute('iSyn', aSyn);
      geo.setAttribute('iFarve', new THREE.InstancedBufferAttribute(farve, 3));
      const m = lavMateriale({ envMap: rum, metalness: 1, roughness: 0.3 }, 'metal', { mat: 1, glans: 0.95, navn: 'volt-cyklist', ekstra: { ...lys, uVej } });
      const før = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        før(s);
        s.vertexShader = s.vertexShader
          .replace('void main() {', `${LED}\n varying float vSol;\n uniform vec4 uStreg;\n uniform vec3 uSkygge;\n void main() {\n vec3 ledP = position, ledN = normal;\n cyklist( ledP, ledN );`)
          .replace('#include <color_vertex>', '#include <color_vertex>\n if ( aDel > 0.5 && aDel < 1.5 ) vColor.rgb *= iFarve;')
          .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = ledN;')
          // Elkedlens skygge: Går linjen til lampen gennem elkedlen? (en keglestub, uSkygge i js/volt/ting.js)
          .replace('#include <begin_vertex>', /* glsl */ `vec3 transformed = ledP;
            vec3 pv = ( instanceMatrix * vec4( ledP, 1.0 ) ).xyz, tl = vec3( uStreg.x, uStreg.z, uStreg.w ) - pv;
            float kt = clamp( - dot( pv.xz, tl.xz ) / dot( tl.xz, tl.xz ), 0.0, 1.0 );
            vec3 kq = pv + tl * kt;
            float kr = mix( uSkygge.x, uSkygge.y, clamp( kq.y / uSkygge.z, 0.0, 1.0 ) );
            vSol = max( smoothstep( kr - 0.9, kr + 0.9, length( kq.xz ) ), smoothstep( uSkygge.z - 0.5, uSkygge.z + 2.0, kq.y ) );`);
        s.fragmentShader = s.fragmentShader
          .replace('void main() {', `varying float vSyn, vSol;\n void main() {\n ${SYN}`)
          .replace('vec3 lys = uPaere *', 'vec3 lys = mix( 0.06, 1.0, vSol ) * uPaere *');
      };
      net = new THREE.InstancedMesh(geo, m, antal);
      skyggeNet = new THREE.InstancedMesh(geo, skygge, antal);
      skyggeNet.instanceMatrix = net.instanceMatrix; // (samme pladser)
      net.name = 'cyklister';
      skyggeNet.renderOrder = 2;
      for (const n of [net, skyggeNet]) {
        n.frustumCulled = false;
        n.count = gammel?.count ?? 0;
        gruppe.add(n);
      }
      if (gammel) {
        net.instanceMatrix.copy(gammel.instanceMatrix);
        for (const n of [...gruppe.children]) if (n !== net && n !== skyggeNet) { n.removeFromParent(); n.geometry.dispose(); }
        gammel.material.dispose();
      }
    },
    // vinkler: én for hver cyklist (fra +z mod +x). syn: 0-1 for hver. vej: cm, de har kørt
    stil(vinkler, toner, vej, mørke) {
      uVej.value = vej;
      uTaet.value = mørke;
      vinkler.forEach((w, i) => {
        M.makeRotationAxis(Y, w).setPosition(BANE * Math.sin(w), 0.07, BANE * Math.cos(w));
        net.setMatrixAt(i, M);
        syn[i] = toner[i];
      });
      net.count = skyggeNet.count = vinkler.length;
      net.instanceMatrix.needsUpdate = aSyn.needsUpdate = true;
    },
  };
}
