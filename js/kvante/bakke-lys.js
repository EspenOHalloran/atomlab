// Bakken af lys i "Gennem bakken" (ikke med ?bakke=gammel, docs/kode/kvante-6.md). Bakken er et billede på energi og ikke en ting, så den må ikke
// ligne glas, træ eller metal eller se ud, som om den er bygget fast på skinnen. Derfor: Den lyser selv (lampen rammer den ikke, og den kaster ingen
// skygge), den er stærkest øverst og toner ud nedad, før den når skinnen, og langs skinnen er der ingen streg. Formen er den samme som før.
import * as THREE from 'three';
import { blødTekstur } from '../kosmos/faelles.js';
import { BREDDE, KANT_X, bakkeHøjde, hældning } from '../data/kvante-bakke.js';

const M = 180; // punkter langs bakken
const STREGER = [[1, 1, 0.052], [-1, 0.5, 0.044], [0, 0.3, 0.036]]; // [z (gange halv dybde), styrke, halv bredde]: forrest, bagest og midt i, hvor bølgen løber
const FARVE = { flade: [0.055, 0.105, 0.34], streg: [0.36, 0.56, 1.05] };

const materiale = (vertex, fragment) => new THREE.ShaderMaterial({
  vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});

export function lavLysbakke(dybde) {
  const gruppe = new THREE.Group();
  gruppe.name = 'lysbakke';
  // Fladerne: for- og bagside (aH: 0 nederst til 1 ved kanten) og en svag overside. aS er styrken: 0, hvor bakken er flad
  const flade = new THREE.Mesh(new THREE.BufferGeometry(), materiale(
    `attribute vec2 aS; varying vec2 vS; varying float vY;
    void main() { vS = aS; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    `uniform float uTop; varying vec2 vS; varying float vY;
    void main() {
      float k = vS.y * mix( 0.3, 1.0, vS.x * vS.x ) * smoothstep( 0.03, uTop, vY );
      gl_FragColor = vec4( vec3( ${FARVE.flade.join(', ')} ) * k, 1.0 );
      #include <colorspace_fragment>
    }`,
  ));
  flade.material.uniforms.uTop = { value: 0.55 }; // fra den højde er fladen helt tændt
  // Stregerne langs kanten: et tyndt, lyst bånd med et blødt skær, der bliver svagere nedad og er væk ved skinnen
  const streg = new THREE.Mesh(new THREE.BufferGeometry(), materiale(
    `attribute vec2 aS; varying vec2 vS;
    void main() { vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    `varying vec2 vS;
    void main() {
      float d = abs( vS.x );
      float k = vS.y * ( smoothstep( 0.34, 0.12, d ) + 0.2 * ( 1.0 - d ) * ( 1.0 - d ) );
      gl_FragColor = vec4( vec3( ${FARVE.streg.join(', ')} ) * k, 1.0 );
      #include <colorspace_fragment>
    }`,
  ));
  // Lyset fra bakken på den mørke skinne under den
  const skær = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blødTekstur(), color: new THREE.Color(0.05, 0.09, 0.25), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  skær.position.y = 0.006;
  flade.renderOrder = streg.renderOrder = skær.renderOrder = 1;
  flade.name = 'lysbakke_flade';
  streg.name = 'lysbakke_streg';
  skær.name = 'lysbakke_skær';
  gruppe.add(flade, streg, skær);

  const net = (mesh, pos, s, idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2));
    g.setIndex(idx);
    mesh.geometry.dispose();
    mesh.geometry = g;
  };
  // To punkter for hvert x, bundet sammen til et bånd
  const bånd = (idx, start) => { for (let i = 0; i < M; i++) { const a = start + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } };

  return {
    gruppe,
    byg(valg) {
      const xMaks = Math.min(KANT_X, BREDDE * valg.tykkelse);
      const xs = Array.from({ length: M + 1 }, (_, i) => -xMaks + (2 * xMaks * i) / M);
      const z = dybde / 2;
      const blød = (y, til) => { const q = Math.min(1, Math.max(0, y / til)); return q * q * (3 - 2 * q); };
      let pos = [], s = [], idx = [];
      for (const [side, styrke] of [[z, 1], [-z, 0.45]]) {
        const start = pos.length / 3;
        for (const x of xs) {
          const y = bakkeHøjde(x, valg);
          pos.push(x, 0.002, side, x, y, side);
          s.push(0, styrke, 1, styrke);
        }
        bånd(idx, start);
      }
      const start = pos.length / 3;
      for (const x of xs) {
        const y = bakkeHøjde(x, valg);
        pos.push(x, y, z, x, y, -z);
        s.push(0.6, 0.42, 0.6, 0.42);
      }
      bånd(idx, start);
      net(flade, pos, s, idx);
      flade.material.uniforms.uTop.value = Math.min(0.55, valg.højde * 0.6); // (en lav bakke skal også kunne ses)

      pos = []; s = []; idx = [];
      for (const [zNr, styrke, halv] of STREGER) {
        const start = pos.length / 3;
        for (const x of xs) {
          const y = bakkeHøjde(x, valg);
          const f1 = hældning(x, valg);
          const l = Math.sqrt(1 + f1 * f1);
          const k = styrke * (0.18 * blød(y - 0.02, 0.1) + 0.82 * blød(y - 0.05, Math.min(0.75, valg.højde * 0.7)));
          pos.push(x - (halv * f1) / l, y + halv / l, zNr * z, x + (halv * f1) / l, y - halv / l, zNr * z);
          s.push(1, k, -1, k);
        }
        bånd(idx, start);
      }
      net(streg, pos, s, idx);
      skær.scale.set(BREDDE * valg.tykkelse * 1.9, 1, dybde * 1.05);
      for (const m of [flade, streg]) m.geometry.computeBoundingSphere();
    },
  };
}
