// En buet pil i en bane, som viser, hvilken vej noget drejer eller kredser, med et lille skilt (Neptun og Triton,
// js/solsystem/isgigant.js). Pilen ligger i gruppens xz-plan med y mod polen, og retningen er et tal (+1: mod uret set
// fra polen, −1: med uret), så den altid følger de samme tal som det, den viser.

import * as THREE from 'three';
import { skilt } from '../kosmos/faelles.js';

const GRAD = Math.PI / 180;

// radius: buens radius. grader: hvor lang pilen er. start: hvor langt fra gruppens x-akse den begynder (grader i pilens
// retning). Uden start ligger midten af pilen på x-aksen. tyk: stregens radius. over: skiltet står så højt over gruppens midte
// (ellers under pilen). farve: '#rrggbb'. tekst: skiltet.
export function lavRetningspil({ radius, grader, start = -grader / 2, retning, tyk, over = 0, farve, tekst }) {
  const gruppe = new THREE.Group();
  const punkt = (g, ud = new THREE.Vector3()) => ud.set(Math.cos(retning * g * GRAD), 0, -Math.sin(retning * g * GRAD)).multiplyScalar(radius);
  const slut = start + grader;
  const hoved = tyk * 10; // spidsens længde
  const kurve = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => punkt(start + ((grader - (hoved / radius) / GRAD) * i) / 48)));
  const mat = new THREE.MeshBasicMaterial({ color: farve, transparent: true, opacity: 0, depthWrite: false });
  const streg = new THREE.Mesh(new THREE.TubeGeometry(kurve, 96, tyk, 8), mat);
  const spids = new THREE.Mesh(new THREE.ConeGeometry(tyk * 3.4, hoved, 24), mat);
  const fra = kurve.getPoint(1), til = punkt(slut);
  spids.position.copy(fra).add(til).multiplyScalar(0.5);
  spids.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), til.clone().sub(fra).normalize());
  const etiket = skilt(tekst, farve, 1);
  const forhold = etiket.scale.x / etiket.scale.y;
  const midt = over ? new THREE.Vector3() : punkt(start + grader / 2);
  gruppe.add(streg, spids, etiket);
  gruppe.visible = false;
  const p = new THREE.Vector3(), ndc = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    gruppe,
    // styrke 0 til 1. Skiltet står lige under pilen på skærmen (navnene på månerne står over dem) eller over midten.
    opdater(styrke, kamera, kamOp) {
      gruppe.visible = styrke > 0.01;
      if (!gruppe.visible) return;
      mat.opacity = 0.85 * styrke;
      etiket.material.opacity = styrke;
      gruppe.updateWorldMatrix(true, false);
      gruppe.localToWorld(p.copy(midt));
      const k = gruppe.getWorldScale(s).x;
      const str = p.distanceTo(kamera.position) * 0.022;
      p.addScaledVector(kamOp, over ? over * k + str * 0.8 : -(tyk * k + str * 0.8));
      // Uden for midten rykker skiltet indad, så det ikke rammer pilens spids eller bliver skåret af ved kanten
      etiket.center.x = 0.5 + 0.65 * THREE.MathUtils.clamp(ndc.copy(p).project(kamera).x * 1.6, -1, 1);
      gruppe.worldToLocal(etiket.position.copy(p));
      etiket.scale.set((forhold * str) / k, str / k, 1);
    },
    stop() {
      streg.geometry.dispose();
      spids.geometry.dispose();
      mat.dispose();
      etiket.material.map?.dispose();
      etiket.material.dispose();
    },
    // Til tests: om pilen ses, og hvilken vej den går om polen (målt i geometrien: + er mod uret)
    test() {
      const a = kurve.getPoint(0.4), b = kurve.getPoint(0.6);
      return { tekst, ses: gruppe.visible, retning: Math.sign(a.z * b.x - a.x * b.z), spids: Math.sign(fra.z * til.x - fra.x * til.z) };
    },
  };
}
