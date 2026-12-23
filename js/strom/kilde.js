// Strømkilden på bordene i Strøm og magneter: batteriet, man kan vende, og afbryderen med det røde håndtag. Den står samme sted på Ørsteds
// bord (bord.js) og ved elektromagneten (elektromagnet.js), og hvert bord har sin egen. Et tryk på dem styres i js/strom.js.
// Strøm med fortegn: + når batteriets plus vender mod højre.

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { mat, net, bløde } from './faelles.js';

export const BATTERI = new THREE.Vector3(-3.6, 1.15, 4.7);
export const KONTAKT = [new THREE.Vector3(2.7, 0.75, 4.7), new THREE.Vector3(5.3, 0.75, 4.7)]; // afbryderens to ender: hængslet og den frie
const ÅBEN = 0.72; // radianer: armens vinkel, når der er slukket
const LUK_TID = ROLIG ? 0.01 : 0.17;
const VEND_TID = ROLIG ? 0.01 : 0.85;

// Batteriets side med + og − tre steder rundt (v = 1 er plus-enden)
let tekstur = null; // (de to batterier deles om billedet)
function batteriTekstur() {
  if (tekstur) return tekstur;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1f4f58';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#d9b04a';
  g.fillRect(0, 0, 512, 150);
  g.fillStyle = 'rgba(255, 255, 255, 0.5)';
  g.fillRect(0, 150, 512, 7);
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 128;
    g.fillStyle = '#2a1c08';
    g.fillRect(x - 32, 68, 64, 17);
    g.fillRect(x - 8.5, 40, 17, 73);
    g.fillStyle = '#f2f6ff';
    g.fillRect(x - 8, 398, 16, 66);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return (tekstur = t);
}

export function lavKilde(gruppe) {
  const mørk = mat(0x2a1a12, 0.55, 0.05);
  const stål = mat(0xcfd5df, 0.25, 0.9);
  const kobber = mat(0xd0703a, 0.3, 0.85);

  const faste = []; // soklerne og kontakterne, som bordet fra Blender bytter ud (bord-blender.js)
  const fast = (...a) => faste.push(net(...a));

  // ---------- Batteriet ----------
  fast(new THREE.BoxGeometry(6.2, 0.3, 2.2), mørk, gruppe, BATTERI.x, 0.15, BATTERI.z);
  for (const s of [-1, 1]) fast(new THREE.BoxGeometry(0.14, 1.75, 1.0), kobber, gruppe, BATTERI.x + s * 2.95, 0.95, BATTERI.z);
  const batteri = new THREE.Group();
  batteri.position.copy(BATTERI);
  gruppe.add(batteri);
  net(new THREE.CylinderGeometry(0.85, 0.85, 5.1, 48, 1, true).rotateZ(-Math.PI / 2), mat(0xffffff, 0.52, 0.12, { map: batteriTekstur() }), batteri, -0.1);
  net(new THREE.CylinderGeometry(0.83, 0.83, 5.08, 48).rotateZ(Math.PI / 2), stål, batteri, -0.1);
  net(new THREE.CylinderGeometry(0.3, 0.3, 0.36, 24).rotateZ(Math.PI / 2), stål, batteri, 2.62);

  // ---------- Afbryderen ----------
  fast(new THREE.BoxGeometry(4.6, 0.36, 2.2), mørk, gruppe, 4, 0.18, KONTAKT[0].z);
  for (const [i, k] of KONTAKT.entries()) {
    for (const s of [-1, 1]) fast(new THREE.BoxGeometry(0.42, 0.75, 0.1), kobber, gruppe, k.x, 0.7, k.z + s * 0.2);
    if (i === 0) fast(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 16).rotateX(Math.PI / 2), stål, gruppe, k.x, k.y + 0.1, k.z);
  }
  const arm = new THREE.Group();
  arm.position.copy(KONTAKT[0]).setY(KONTAKT[0].y + 0.1);
  net(new THREE.BoxGeometry(3.1, 0.3, 0.14).translate(1.45, 0, 0), kobber, arm);
  net(new THREE.CylinderGeometry(0.24, 0.3, 1.2, 24).rotateZ(Math.PI / 2), mat(0xb3261e, 0.35, 0.05), arm, 3.5);
  net(new THREE.SphereGeometry(0.3, 24, 16), mat(0xb3261e, 0.35, 0.05), arm, 4.1);
  arm.rotation.z = ÅBEN;
  gruppe.add(arm);
  const gnist = glød(0xbfe4ff, 2.6, 0);
  gnist.position.copy(KONTAKT[1]).setY(KONTAKT[1].y + 0.25);
  gnist.renderOrder = 6;
  gruppe.add(gnist);

  let tændt = false;
  let luk = 0; // 0 åben, 1 lukket
  let vendt = false; // plus til højre, når den er falsk
  let vend = 1; // 0-1 mens batteriet vender
  let vendFra = 0;
  let glimt = 0;
  let vedKlik = null;
  const fortegn = () => (vendt ? -1 : 1);

  return {
    dele: { batteri, arm, faste }, // (til bordet fra Blender, bord-blender.js)
    // Giver sand, mens noget bevæger sig (så skyggen skal regnes igen)
    opdater(dt) {
      let rørt = false;
      const før = luk;
      luk = THREE.MathUtils.clamp(luk + (tændt ? 1 : -1) * (dt / LUK_TID), 0, 1);
      if (luk !== før) {
        arm.rotation.z = ÅBEN * (1 - luk * luk);
        rørt = true;
        if (luk === 1) {
          glimt = 1;
          vedKlik?.();
        }
      }
      glimt = Math.max(0, glimt - dt * 3.2);
      gnist.material.opacity = glimt * glimt * 0.95;
      if (vend < 1) {
        vend = Math.min(1, vend + dt / VEND_TID);
        batteri.rotation.y = vendFra + Math.PI * bløde(vend);
        batteri.position.y = BATTERI.y + 2.1 * Math.sin(Math.PI * bløde(vend));
        rørt = true;
        if (vend === 1 && tændt) glimt = 0.7;
      }
      return rørt;
    },
    vedKlik(f) { vedKlik = f; },
    tænd(til) { tændt = Boolean(til); },
    tændt: () => tændt,
    vend() {
      if (vend < 1) return;
      vendt = !vendt;
      vendFra = batteri.rotation.y;
      vend = 0;
    },
    vendt: () => vendt,
    vender: () => vend < 1,
    lukket: () => luk >= 1,
    // Strømmens retning lige nu: 1 eller −1, og 0, når kredsen er åben
    retning: () => (tændt && luk >= 1 && vend >= 1 ? fortegn() : 0),
    fortegn,
    opstil({ til = false, omvendt = false } = {}) {
      tændt = til;
      luk = til ? 1 : 0;
      arm.rotation.z = til ? 0 : ÅBEN;
      vendt = omvendt;
      vend = 1;
      batteri.rotation.y = omvendt ? Math.PI : 0;
      batteri.position.y = BATTERI.y;
      glimt = 0;
    },
    punkt: (id, v) => (id === 'afbryder' ? v.set(4.4, 1.0, KONTAKT[0].z) : v.copy(BATTERI)),
  };
}
