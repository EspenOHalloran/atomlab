// Lampen i turens trin 4 og 5: en glaskugle på en fod med to lysdioder, der vender hver sin vej. Den røde lyser, når strømmen løber den ene
// vej, og den grønne, når den løber den anden ("Ærligt talt"). På skærmen hedder den bare "lampen". Lyset falder også på bordet og
// tingene (ét PointLight, der altid er der, så shaderne kun laves én gang).

import * as THREE from 'three';
import { glød } from '../kosmos/faelles.js';
import { mat, net } from './faelles.js';

const RØD = new THREE.Color(1, 0.03, 0.03);
const GRØN = new THREE.Color(0.08, 1, 0.24);
const HØJDE = 4.2; // cm: kuglens midte over bordet

export function lavStrømLampe(alt, forælder) {
  const gruppe = new THREE.Group();
  forælder.add(gruppe);
  const messing = mat(0xd2a24c, 0.27, 0.9);
  net(new THREE.CylinderGeometry(1.35, 1.5, 0.42, 40), mat(0x2a1a12, 0.55, 0.05), gruppe, 0, 0.21, 0);
  net(new THREE.CylinderGeometry(0.15, 0.2, 2.4, 20), messing, gruppe, 0, 1.6, 0);
  net(new THREE.CylinderGeometry(0.62, 0.42, 0.5, 32), messing, gruppe, 0, 2.95, 0);
  const dioder = [RØD, GRØN].map((farve, i) => {
    const m = new THREE.MeshStandardMaterial({ color: farve.clone().multiplyScalar(0.32), roughness: 0.25, transparent: true, opacity: 0.92, emissive: farve, emissiveIntensity: 0.05 });
    const x = i ? 0.42 : -0.42;
    net(new THREE.CapsuleGeometry(0.31, 0.62, 8, 20), m, gruppe, x, 3.75, 0, false);
    const kerne = glød(farve, 1.9, 0);
    kerne.position.set(x, 3.95, 0);
    kerne.renderOrder = 6;
    gruppe.add(kerne);
    return { m, kerne };
  });
  // Glasset: næsten usynligt på midten og lysest i kanten, og det farves, når lampen lyser
  const glas = new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 28), new THREE.ShaderMaterial({
    uniforms: { uFarve: { value: new THREE.Color() }, uLys: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      varying float vMod;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vMod = dot(normalize(normalMatrix * normal), normalize(-p.xyz));
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying float vMod;
      uniform vec3 uFarve;
      uniform float uLys;
      void main() {
        float kant = pow(1.0 - clamp(vMod, 0.0, 1.0), 2.4);
        gl_FragColor = vec4(vec3(0.42, 0.52, 0.66) * (0.05 + 0.75 * kant) + uFarve * uLys * (0.32 + 0.9 * kant), 1.0);
      }`,
  }));
  glas.position.y = HØJDE;
  glas.renderOrder = 5;
  gruppe.add(glas);
  const skær = glød(0xffffff, 8.5, 0);
  skær.position.y = HØJDE - 0.2;
  skær.renderOrder = 7;
  gruppe.add(skær);
  const lys = (alt.userData.lampeLys ??= new THREE.PointLight(0xffffff, 0, 0, 1.6)); // spolens og vindmøllens lampe deles om ét lys (kun den ene står på bordet)
  alt.add(lys);
  const farve = new THREE.Color();
  const P = new THREE.Vector3();

  return {
    gruppe,
    // rød og grøn: 0-1
    vis(rød, grøn) {
      dioder.forEach(({ m, kerne }, i) => {
        const b = i ? grøn : rød;
        m.emissiveIntensity = 0.05 + 1.5 * b;
        kerne.material.opacity = 0.8 * b;
      });
      const b = Math.max(rød, grøn);
      const sum = Math.max(0.001, rød + grøn);
      farve.setRGB((RØD.r * rød + GRØN.r * grøn) / sum, (RØD.g * rød + GRØN.g * grøn) / sum, (RØD.b * rød + GRØN.b * grøn) / sum);
      glas.material.uniforms.uFarve.value.copy(farve);
      glas.material.uniforms.uLys.value = b;
      skær.material.color.copy(farve);
      skær.material.opacity = 0.62 * b;
      lys.color.copy(farve);
      lys.intensity = 62 * b;
      lys.position.copy(gruppe.localToWorld(P.set(0, HØJDE - 1, 2.6)));
      alt.worldToLocal(lys.position);
    },
    lys: () => lys.intensity,
    top: (v) => gruppe.localToWorld(v.set(0, HØJDE + 1.3, 0)),
  };
}
