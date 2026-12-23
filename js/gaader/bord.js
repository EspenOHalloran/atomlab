// Tingene på skrivebordet i gåden om tyngdekraften (js/gaader/tyngdekraft.js): træpladen, lampelyset, clipsene, magneten og
// de seks andre ting fra BORD i js/data/tyngdekraft.js. Alt er i cm: x til højre, y op, z mod den, der ser på, og (0, 0, 0)
// er stedet på bordet, hvor den midterste clips ligger. Alt tegnes i kode, og intet hentes.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { blødTekstur } from '../kosmos/faelles.js';
import { BORD } from '../data/tyngdekraft.js';

export const CLIPS_L = 3.2; // clipsens længde
export const NUL = BORD.find((t) => t.id === 'clips'); // pladserne i BORD regnes herfra
const N = LAV_KVALITET ? 20 : 32;
const metal = (farve, ru = 0.28) => new THREE.MeshStandardMaterial({ color: farve, metalness: 0.92, roughness: ru, envMapIntensity: 1.1 });
const mat = (farve, ru = 0.6) => new THREE.MeshStandardMaterial({ color: farve, roughness: ru, metalness: 0 });

// En kasse med runde kanter
function kasse(b, h, d, r, m) {
  const f = new THREE.Shape();
  const x = b / 2 - r, y = d / 2 - r;
  f.absarc(x, y, r, 0, Math.PI / 2).absarc(-x, y, r, Math.PI / 2, Math.PI).absarc(-x, -y, r, Math.PI, Math.PI * 1.5).absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const k = Math.min(r * 0.6, h * 0.3);
  const g = new THREE.ExtrudeGeometry(f, { depth: h - 2 * k, bevelThickness: k, bevelSize: k, bevelOffset: -k, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -(h - 2 * k) / 2).rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, m);
}

// Clipsen: en bøjet ståltråd langs x, med midten i (0, 0, 0)
function lavClipsGeo() {
  const p = [];
  const bue = (cx, r, fra, til) => { for (let i = 0; i <= 8; i++) { const v = fra + ((til - fra) * i) / 8; p.push([cx + Math.cos(v) * r, Math.sin(v) * r]); } };
  const H = Math.PI / 2;
  p.push([-0.75, 0.27]);
  bue(1.13, 0.27, H, -H); // den lille bue
  bue(-1.2, 0.4, -H, -3 * H); // den store bue i den anden ende
  bue(1.2, 0.4, H, -H);
  p.push([-0.55, -0.4]);
  // Buerne ligger ved siden af hinanden (forskudt i z), som i en rigtig clips
  const kurve = new THREE.CatmullRomCurve3(p.map(([x, z], i) => new THREE.Vector3(x, 0.035 * Math.sin(i * 0.4), z)), false, 'centripetal');
  return new THREE.TubeGeometry(kurve, LAV_KVALITET ? 90 : 160, 0.062, LAV_KVALITET ? 6 : 9);
}

function lavBlyant() {
  const g = new THREE.Group();
  const del = (geo, m, x) => { geo.rotateZ(-Math.PI / 2); const k = new THREE.Mesh(geo, m); k.position.x = x; g.add(k); };
  del(new THREE.CylinderGeometry(0.4, 0.4, 5, 6), new THREE.MeshStandardMaterial({ color: 0x1f8f5f, roughness: 0.42, flatShading: true }), 0);
  del(new THREE.CylinderGeometry(0.11, 0.39, 1.1, N), mat(0xd9ab72, 0.8), 3.05);
  del(new THREE.CylinderGeometry(0.015, 0.11, 0.38, N), mat(0x23252b, 0.4), 3.79);
  del(new THREE.CylinderGeometry(0.4, 0.4, 0.55, N), metal(0xc9b276, 0.35), -2.77);
  return g;
}

function lavTerning() {
  const g = new THREE.Group();
  g.add(kasse(1.6, 1.6, 1.6, 0.26, mat(0xb5ad9b, 0.4)));
  const øje = new THREE.InstancedMesh(new THREE.CircleGeometry(0.15, 16), mat(0x1b2036, 0.5), 21);
  const m = new THREE.Object3D();
  const a = 0.42;
  const mønstre = [[[0, 0]], [[-a, a], [a, -a]], [[-a, a], [0, 0], [a, -a]], [[-a, a], [a, -a], [a, a], [-a, -a]], [[-a, a], [a, -a], [a, a], [-a, -a], [0, 0]], [[-a, a], [a, -a], [a, a], [-a, -a], [-a, 0], [a, 0]]];
  const sider = [[0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]]; // 1 over for 6, 2 over for 5, 3 over for 4
  const n = new THREE.Vector3(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
  let i = 0;
  sider.forEach((s, k) => {
    q.setFromUnitVectors(z, n.set(...s));
    if (k === 5) q.set(1, 0, 0, 1).normalize();
    for (const [x, y] of mønstre[k]) {
      m.position.set(x, y, 0.805).applyQuaternion(q);
      m.quaternion.copy(q);
      m.updateMatrix();
      øje.setMatrixAt(i++, m.matrix);
    }
  });
  g.add(øje);
  return g;
}

function lavMønt() {
  const p = [[0.16, -0.07], [0.2, -0.085], [0.86, -0.085], [0.9, -0.1], [0.99, -0.1], [1.01, -0.08], [1.01, 0.08], [0.99, 0.1], [0.9, 0.1], [0.86, 0.085], [0.2, 0.085], [0.16, 0.07], [0.16, -0.07]];
  return new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 40), metal(0xb9bec8, 0.33)); // (en krone har hul i midten)
}

function lavGlaskugle() {
  const g = new THREE.Group();
  const p = [];
  for (let i = 0; i <= 24; i++) { const f = i / 24 - 0.5; p.push(new THREE.Vector3(Math.cos(f * 7) * 0.26 * Math.cos(f * 3), f * 1.1, Math.sin(f * 7) * 0.26 * Math.cos(f * 3))); }
  const snor = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.17, 8), new THREE.MeshStandardMaterial({ color: 0xff8a2a, emissive: 0x7a2c05, roughness: 0.4 }));
  const ude = new THREE.Mesh(new THREE.SphereGeometry(0.8, N, N), new THREE.MeshStandardMaterial({ color: 0x7fd6e8, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.42, envMapIntensity: 3, depthWrite: false }));
  g.add(snor, ude);
  g.rotation.z = 0.5;
  const y = new THREE.Group();
  y.add(g);
  return y;
}

function lavViskelæder() {
  const g = new THREE.Group();
  g.add(kasse(4, 1.25, 2, 0.22, mat(0xada89e, 0.8)), kasse(2.5, 1.3, 2.06, 0.2, mat(0x2459b0, 0.55)));
  g.children[1].position.x = -0.5;
  return g;
}

// h: tingens højde over bordet, når den ligger. d: drejet på bordet. skygge: [bredde, dybde]
const FORM = {
  viskelæder: { lav: lavViskelæder, h: 0.63, d: 0.35, skygge: [6.4, 4] },
  blyant: { lav: lavBlyant, h: 0.37, d: 0.62, skygge: [10, 1.9] },
  glaskugle: { lav: lavGlaskugle, h: 0.8, d: 0, skygge: [2.6, 2.2] },
  terning: { lav: lavTerning, h: 0.8, d: 0.5, skygge: [3.4, 3.2] },
  mønt: { lav: lavMønt, h: 0.1, d: 0, skygge: [3, 3] },
  guldkugle: { lav: () => new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), metal(0xffc24a, 0.2)), h: 0.13, d: 0, skygge: [0.5, 0.45] },
  clips: { h: 0.07, d: 0.12, skygge: [4.2, 1.7] },
  clips2: { h: 0.07, d: 1.0, skygge: [4.2, 1.7] },
  clips3: { h: 0.07, d: -0.95, skygge: [4.2, 1.7] },
};

// Træet og lampens lys: ét lærred på 512 × 512 (tegnes én gang)
function træTekstur() {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  let f = 5;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#8b6038';
  g.fillRect(0, 0, S, S);
  for (let b = 0; b < 4; b++) { // fire brædder
    g.fillStyle = `rgba(${b % 2 ? '255,190,120' : '30,12,0'},${0.05 + tal() * 0.08})`;
    g.fillRect(0, b * 128, S, 128);
    const knast = tal() * S, ky = b * 128 + 30 + tal() * 60;
    for (let i = 0; i < 46; i++) { // årerne bøjer uden om en knast
      const y0 = b * 128 + (i / 46) * 128;
      g.strokeStyle = `rgba(${tal() < 0.3 ? '225,160,95' : '45,20,5'},${0.08 + tal() * 0.2})`;
      g.lineWidth = 0.6 + tal() * 1.5;
      g.beginPath();
      for (let x = 0; x <= S; x += 16) {
        const d = (y0 - ky) / 26, k = Math.exp(-(((x - knast) / 60) ** 2) - d * d * 0.5) * 13 * Math.sign(d || 1);
        g.lineTo(x, y0 + k + Math.sin(x * 0.012 + b * 2 + i * 0.05) * 2.5);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(15,5,0,0.75)';
    g.fillRect(0, b * 128, S, 1.6);
  }
  // Lampen: en varm pøl af lys, mørkt ud mod kanten
  g.globalCompositeOperation = 'multiply';
  const l = g.createRadialGradient(S * 0.48, S * 0.6, 20, S * 0.48, S * 0.58, S * 0.52);
  for (const [s, c] of [[0, '#fff6e2'], [0.22, '#ffe2b4'], [0.5, '#a67c52'], [0.8, '#3d2a1e'], [1, '#1a110d']]) l.addColorStop(s, c);
  g.fillStyle = l;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Bordet med alle ting. ting: [{ id, mesh, hvile, drejet, skygge, ligger(quaternion) }] i samme rækkefølge som BORD
export function lavBord() {
  const g = new THREE.Group();
  const plade = new THREE.Group();
  const D = 30, B = 46, FOR = 9; // dybde, bredde og hvor langt pladen går foran clipsen
  const top = new THREE.Mesh(new THREE.PlaneGeometry(B, D).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: træTekstur(), transparent: true }));
  top.position.set(0, 0, FOR - D / 2);
  const kant = new THREE.Mesh(new THREE.PlaneGeometry(B, 1.5), new THREE.MeshBasicMaterial({ color: 0x3a1f0f, transparent: true }));
  kant.position.set(0, -0.75, FOR);
  top.renderOrder = kant.renderOrder = 1;
  plade.add(top, kant);
  g.add(plade);

  const skyggeMat = new THREE.MeshBasicMaterial({ map: blødTekstur(), color: 0x000000, transparent: true, opacity: 0.8, depthWrite: false });
  const skyggeGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const clipsGeo = lavClipsGeo();
  const clipsMat = metal(0x8f97a3, 0.36);
  const ting = BORD.map((t) => {
    const f = FORM[t.id];
    const mesh = f.lav ? f.lav() : new THREE.Mesh(clipsGeo, clipsMat);
    mesh.traverse((o) => { o.renderOrder = o.material?.transparent ? 4 : 3; });
    const hvile = new THREE.Vector3(t.x - NUL.x, f.h, t.y - NUL.y);
    const drejet = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), f.d);
    mesh.position.copy(hvile);
    mesh.quaternion.copy(drejet);
    const skygge = new THREE.Mesh(skyggeGeo, skyggeMat.clone());
    skygge.scale.set(f.skygge[0], 1, f.skygge[1]);
    skygge.quaternion.copy(drejet);
    skygge.position.set(hvile.x + 0.25, 0.015, hvile.z - 0.1);
    skygge.renderOrder = 2;
    g.add(mesh, skygge);
    return { id: t.id, mesh, hvile, drejet, skygge };
  });

  return {
    g, ting,
    // alfa: 1 = bordet er der, 0 = væk. Skyggen er svagere, jo højere tingen er over bordet
    tegn(alfa) {
      plade.visible = alfa > 0.005;
      top.material.opacity = kant.material.opacity = alfa;
      for (const t of ting) {
        const op = Math.max(0, t.mesh.position.y - t.hvile.y);
        t.skygge.visible = plade.visible;
        t.skygge.material.opacity = (0.8 * alfa) / (1 + op * 0.9);
        t.skygge.position.x = t.mesh.position.x + 0.25;
        t.skygge.position.z = t.mesh.position.z - 0.1;
      }
    },
  };
}

// Magneten: en lille rund skive med en gul ring at tage fat i. Undersiden er i (0, 0, 0)
export const MAGNET_H = 0.62;
export function lavMagnet() {
  const g = new THREE.Group();
  const p = [[0, 0], [0.66, 0], [0.75, 0.07], [0.75, 0.55], [0.66, MAGNET_H], [0, MAGNET_H]].map(([x, y]) => new THREE.Vector2(x, y));
  const krop = new THREE.Mesh(new THREE.LatheGeometry(p, 48), metal(0x9ea6b2, 0.32));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.13, 12, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe0a812, roughness: 0.5, emissive: 0x2e1e00 }));
  ring.position.y = MAGNET_H * 0.55;
  krop.renderOrder = ring.renderOrder = 3;
  g.add(krop, ring);
  return g;
}
