// Et lille fyrværkeri over bordet i Lys og farver (docs/plan-lys.md, PR 3): Første gang man finder stregkoden for et af
// fyrværkeriets salte, stiger en raket op bag bordet og springer ud i flammens farve. Ét sæt punkter, der genbruges.
// Kuglen er tegnet, ikke regnet: Gnisterne bremses af luften (1 - e^-t) og falder langsomt. Navnene i shaderen er kun ASCII.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, verden } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';

const ANTAL = LAV_KVALITET ? 160 : 320;
const HALE = 5; // så mange punkter har hver gnist efter sig
const STIG = ROLIG ? 0 : 0.75; // sekunder, raketten er om at nå op
const VARER = 2.6; // … og så længe lyser gnisterne
// Hvor raketten springer: over væggen, eller lavere og til venstre, når "Sammenlign" dækker det øverste
const TOP = new THREE.Vector3();
const OPPE = [3.2, 6.4, -9.5], NEDE = [-3.6, 3.1, -8.5];

export function lavFyrværkeri() {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  const n = ANTAL * HALE;
  const ret = new Float32Array(n * 3), tal = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < ANTAL; i++) {
    v.randomDirection().multiplyScalar(0.72 + 0.28 * Math.random() ** 2);
    const tilfældig = Math.random();
    for (let j = 0; j < HALE; j++) {
      ret.set([v.x, v.y, v.z], (i * HALE + j) * 3);
      tal.set([j / HALE, tilfældig, i / ANTAL], (i * HALE + j) * 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(ret, 3));
  geo.setAttribute('aTal', new THREE.BufferAttribute(tal, 3));
  const u = { uT: { value: 0 }, uFarve: { value: new THREE.Vector3(1, 1, 1) }, uH: { value: 400 } };
  const punkter = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aTal;
      varying vec3 vFarve;
      uniform float uT, uH;
      uniform vec3 uFarve;
      void main() {
        float t = max(0.0, uT - aTal.x * 0.22);
        vec3 p = position * 2.3 * (1.0 - exp(-t * 2.6));
        p.y -= 0.34 * t * t;
        float slut = 1.0 - smoothstep(1.1 + 1.1 * aTal.y, 1.5 + 1.1 * aTal.y, uT);
        float glimt = mix(1.0, 0.45 + 0.55 * sin(uT * 38.0 + aTal.y * 60.0), smoothstep(0.9, 1.6, uT));
        // Lige i springet er alt hvidt, og så kommer farven
        vFarve = mix(vec3(1.0, 0.95, 0.85), uFarve, smoothstep(0.02, 0.3, uT)) * slut * glimt * (1.0 - aTal.x) * 2.4;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.5, 0.085 * (1.0 - 0.6 * aTal.x) * projectionMatrix[1][1] * uH / -mv.z);
      }`,
    fragmentShader: `
      varying vec3 vFarve;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(max(vFarve, 0.0) * (1.0 - smoothstep(0.2, 1.0, d)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  punkter.frustumCulled = false;
  const raket = glød(0xffe2b0, 0.5, 0.9);
  const skær = glød(0xffffff, 7, 0);
  gruppe.add(punkter, raket, skær);

  let ur = -1; // sekunder, siden raketten startede (-1: intet fyrværkeri)
  function tegn() {
    gruppe.visible = ur >= 0;
    if (ur < 0) return;
    const t = ur - STIG;
    raket.visible = t < 0;
    const k = STIG ? Math.min(1, ur / STIG) : 1;
    raket.position.set(TOP.x + 0.5 * (1 - k), TOP.y * (1 - (1 - k) ** 2), TOP.z);
    punkter.visible = t >= 0;
    // Med "reducer bevægelse" står kuglen stille og toner ud
    u.uT.value = ROLIG ? 0.75 : Math.max(0, t);
    u.uH.value = verden.renderer.domElement.height / 2;
    skær.material.opacity = t < 0 ? 0 : 0.3 * Math.exp(-t * 2.4);
  }
  return {
    gruppe,
    affyr(farve, nede = false) {
      ur = 0;
      TOP.fromArray(nede ? NEDE : OPPE);
      punkter.position.copy(TOP);
      skær.position.copy(TOP);
      u.uFarve.value.fromArray(farve);
      skær.material.color.setRGB(...farve);
      tegn();
    },
    stop() { ur = -1; tegn(); },
    // Giver sand i det billede, hvor raketten springer (til lyden)
    opdater(dt) {
      if (ur < 0) return false;
      const før = ur;
      ur += dt;
      if (ur > STIG + VARER) ur = -1;
      tegn();
      return før <= STIG && ur > STIG;
    },
    tilstand: () => ({ kører: ur >= 0, ur }),
  };
}
