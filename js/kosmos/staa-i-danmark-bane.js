// Solens baner, Solen, strålen over barnets hoved og målebåndet langs skyggen til "Stå i Danmark" (PRØVE, se staa-i-danmark.js).
// Banerne regnes af breddegraden og deklinationen. Midten er barnets hoved, så strålen fra Solen over hovedet rammer skyggens spids.

import * as THREE from 'three';
import { lavSkilt } from './aarstider-dele.js';
import { middagshøjde, dagslængde } from '../data/solbane.js';
import { solRetning, skyggeLængde, BREDDE, HØJDE } from './staa-i-danmark.js';

const tal = (x) => x.toFixed(1).replace('.', ',');

export function lavBane(R = 13.4) {
  const gruppe = new THREE.Group(), midt = new THREE.Vector3(0, HØJDE, 0), v = new THREE.Vector3();
  const punkt = (dag, t) => solRetning(dag, t, new THREE.Vector3()).multiplyScalar(R).add(midt);
  const lys = (farve, o = 1) => new THREE.MeshBasicMaterial({ color: farve, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
  const GULD = new THREE.Color(1.0, 0.72, 0.26);

  function bue(dag, tyk, o) { // fra solopgang til solnedgang, med en prik for hver hele time fra middag
    const g = new THREE.Group(), H = (dagslængde(BREDDE, dag) / 2) * 15, p = [];
    for (let i = 0; i <= 90; i++) p.push(punkt(dag, -H + (2 * H * i) / 90));
    // Stærkest omkring middag, svagere mod solopgang og solnedgang
    const rør = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 140, tyk, 6), n0 = rør.attributes.position.count, farve = new Float32Array(n0 * 4);
    for (let i = 0; i < n0; i++) { const t = Math.abs((Math.floor(i / 7) / 140) * 2 - 1); farve.set([1, 1, 1, 1 - 0.86 * t ** 1.2], i * 4); }
    rør.setAttribute('color', new THREE.BufferAttribute(farve, 4));
    const mat = lys(GULD, o); mat.vertexColors = true;
    g.add(new THREE.Mesh(rør, mat));
    const n = Math.floor(H / 15), prik = new THREE.InstancedMesh(new THREE.SphereGeometry(tyk * 2.6, 10, 8), lys(GULD, Math.min(1, o * 1.4)), 2 * n + 1), M = new THREE.Matrix4();
    for (let i = -n; i <= n; i++) prik.setMatrixAt(i + n, M.setPosition(punkt(dag, i * 15)));
    g.add(prik);
    return g;
  }
  const kugle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,255,255,0.35)'); f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  const skær = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const bånd = new THREE.Group(), stråle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), lys(GULD, 0.75));
  const skygge = lavSkilt([], 0.5, 0), højde = lavSkilt([], 0.5, 0), nord = lavSkilt([{ tekst: 'nord', farve: '#cfe0ff' }]), syd = lavSkilt([{ tekst: 'syd', farve: '#cfe0ff' }]);
  nord.sprite.position.set(0, 0.5, -R - 0.2); syd.sprite.position.set(0, 0.5, R + 0.2);
  for (const q of [skygge, højde, nord, syd]) { q.sprite.renderOrder = 10; q.sprite.material.color.setScalar(0.72); }
  gruppe.add(kugle, skær, bånd, stråle, skygge.sprite, højde.sprite, nord.sprite, syd.sprite);
  let buer = [];
  const hvid = new THREE.MeshStandardMaterial({ color: 0xb4b0a4, roughness: 0.8, emissive: 0xf4efe0, emissiveIntensity: 0.12 }), gul = new THREE.MeshStandardMaterial({ color: 0xf2b01e, roughness: 0.7, emissive: 0xf2b01e, emissiveIntensity: 0.3 });

  function sæt(dag, { skrift = 0.62 } = {}) {
    gruppe.remove(...buer);
    const nær = Math.abs(dag - 172) < Math.abs(dag - 355) ? 355 : 172;
    buer = [bue(dag, 0.05, 0.95), bue(nær, 0.022, 0.38)];
    gruppe.add(...buer);
    const h = middagshøjde(BREDDE, dag), L = skyggeLængde(dag), s = punkt(dag, 0), spids = new THREE.Vector3(0, 0.02, -L);
    kugle.position.copy(s); skær.position.copy(s);
    const j = Math.min(1, Math.max(0, (h - 10.9) / 47));
    kugle.material.color.setRGB(1.35, 1.0 + 0.3 * j, 0.55 + 0.65 * j); skær.material.color.setRGB(1, 0.62 + 0.25 * j, 0.28 + 0.4 * j); skær.scale.setScalar(3.4 + 0.6 * j); skær.material.opacity = 0.55 + 0.3 * j;
    stråle.position.copy(s).add(spids).multiplyScalar(0.5); stråle.scale.y = s.distanceTo(spids);
    stråle.quaternion.setFromUnitVectors(v.set(0, 1, 0), s.clone().sub(spids).normalize());
    // Målebåndet ligger i græsset ved siden af skyggen: skiftevis hvidt og gult, 1 meter ad gangen
    bånd.clear();
    for (let m = 0; m < L; m++) {
      const l = Math.min(1, L - m), b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, l), m % 2 ? gul : hvid);
      b.position.set(-0.95, 0.10, -m - l / 2); b.castShadow = false; bånd.add(b);
    }
    skygge.sæt([{ tekst: `skyggen: ${tal(L)} m`, farve: '#ffffff' }]); skygge.sprite.position.set(-1.9, -0.05, -L / 2 - (L < 2 ? 0.2 : 0)); skygge.sprite.center.set(0.5, 1); skygge.størrelse(skrift);
    højde.sæt([{ tekst: `Solen: ${tal(h)}° oppe`, farve: '#ffe2a0' }]); højde.sprite.position.copy(s).add(v.set(0, 0.95 + 0.35 * (1 - j), 0)); højde.størrelse(skrift);
    nord.størrelse(skrift * 0.85); syd.størrelse(skrift * 0.85);
    return { h, L, spids };
  }
  return { gruppe, sæt };
}
