// Stangmagneten i turens trin 4 og 5 (spole.js og moelle.js): den røde ende (N) og den hvide (S) med bogstaver og magnetens felt som
// blå linjer. Den ligger langs x med den røde ende mod −x og er MAGNET.længde lang. linjer.material.opacity styrer feltet (0 fra start).

import * as THREE from 'three';
import { MAGNET } from '../data/strom.js';
import { mat, net } from './faelles.js';

// Magnetens ene halvdel, med N eller S på siden og oven på
function bogstav(tekst, farve) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = farve;
  g.font = '700 104px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(tekst, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function stang(længde) {
  const [b, h, r] = [0.62, 0.42, 0.13]; // halv bredde, halv højde og runde kanter
  const s = new THREE.Shape();
  s.moveTo(-b + r, -h).lineTo(b - r, -h).quadraticCurveTo(b, -h, b, -h + r).lineTo(b, h - r).quadraticCurveTo(b, h, b - r, h);
  s.lineTo(-b + r, h).quadraticCurveTo(-b, h, -b, h - r).lineTo(-b, -h + r).quadraticCurveTo(-b, -h, -b + r, -h);
  return new THREE.ExtrudeGeometry(s, { depth: længde - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 5 }).translate(0, 0, 0.06 - længde / 2).rotateY(Math.PI / 2);
}

// Magnetens felt som linjer fra den røde ende til den hvide, i otte flader rundt om magneten (to poler)
function feltlinjer() {
  const p = MAGNET.pol;
  const ud = [];
  for (const start of [38, 58, 78]) {
    let [x, r] = [-p + 0.12 * Math.cos((start * Math.PI) / 180), 0.12 * Math.sin((start * Math.PI) / 180)];
    const linje = [[x, r]];
    for (let i = 0; i < 900 && Math.hypot(x - p, r) > 0.13; i++) {
      const [a, b] = [Math.hypot(x + p, r) ** 3, Math.hypot(x - p, r) ** 3];
      const [fx, fr] = [(x + p) / a - (x - p) / b, r / a - r / b];
      const l = Math.hypot(fx, fr);
      x += (fx / l) * 0.03;
      r += (fr / l) * 0.03;
      if (i % 6 === 5) linje.push([x, r]);
    }
    for (let k = 0; k < 8; k++) {
      const v = ((k + 0.5) * Math.PI) / 4;
      for (let i = 1; i < linje.length; i++) for (const [q, s] of [linje[i - 1], linje[i]]) ud.push(q, s * Math.cos(v), s * Math.sin(v));
    }
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ud, 3));
}

export function lavMagnet() {
  const magnet = new THREE.Group();
  const del = MAGNET.længde / 2;
  for (const [s, farve, skin, tekst, blæk] of [[-1, 0xe23025, 0x5a0a06, 'N', '#ffe9e4'], [1, 0xeef2fa, 0x1f2530, 'S', '#24304a']]) {
    net(stang(del), mat(farve, 0.32, 0.2, { emissive: skin, emissiveIntensity: 0.6 }), magnet, (s * del) / 2, 0, 0);
    const bm = new THREE.MeshBasicMaterial({ map: bogstav(tekst, blæk), transparent: true, depthWrite: false });
    for (const op of [false, true]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), bm);
      if (op) b.rotation.x = -Math.PI / 2;
      b.position.set(s * (del - 0.62), op ? 0.485 : 0, op ? 0 : 0.685);
      b.renderOrder = 1;
      magnet.add(b);
    }
  }
  const linjer = new THREE.LineSegments(feltlinjer(), new THREE.LineBasicMaterial({ color: 0x4fb4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  linjer.renderOrder = 3;
  magnet.add(linjer);
  return { gruppe: magnet, linjer };
}
