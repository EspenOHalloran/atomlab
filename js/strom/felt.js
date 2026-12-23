// De små nåle i Strøm og magneter: De viser ledningens eget magnetfelt som ringe om ledningen (uden Jordens træk, "Ærligt talt").
// Hver lille nål er en fri magnetnål, der svinger på plads langs ringen. De står i flader på tværs af ledningen (x er pladsen
// langs ledningen), på ringe med to afstande. I turens trin 3 sætter man selv den første ring, én nål ad gangen, og når den er
// hel, breder ringene sig ud langs ledningen (blomst). I laboratoriet tænder kontakten "Magnetfelt" dem (lab).
// Vinklen på en ring: 0 er mod øst (+z), 90 grader er op.

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { trådFelt } from '../data/strom.js';

export const RING = 1.9; // cm: ringen, man selv trækker nålen rundt på …
export const YDRE = 3.2; // … og den næste
export const PLADSER = 12; // små nåle på den inderste ring
const YDRE_PLADSER = 20;
const TURENS_X = [0, -2.4, 2.4, -4.8, 4.8];
const LAB_X = [0, -4.4, 4.4];
const MAX = TURENS_X.length * (PLADSER + YDRE_PLADSER);
const BREDER = ROLIG ? 0 : 0.42; // sekunder pr. cm, mens ringene breder sig ud langs ledningen
const RØD = new THREE.Color(0xf0301f);
const HVID = new THREE.Color(0xa9b8d6);

// En lille nål langs x: rød spids mod +x, hvid mod −x (også i luppen ved elektromagneten)
export function lilleNål(L = 0.4, tyk = 0.13) {
  const dele = [[1, RØD], [-1, HVID]].map(([s, farve]) => {
    const g = new THREE.ConeGeometry(tyk, L, 6).translate(0, L / 2, 0).rotateZ((-s * Math.PI) / 2).toNonIndexed();
    const n = g.attributes.position.count;
    const f = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) farve.toArray(f, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(f, 3));
    return g;
  });
  const geo = new THREE.BufferGeometry();
  for (const navn of ['position', 'color']) {
    const [a, b] = dele.map((g) => g.attributes[navn].array);
    const alle = new Float32Array(a.length + b.length);
    alle.set(a);
    alle.set(b, a.length);
    geo.setAttribute(navn, new THREE.BufferAttribute(alle, 3));
  }
  return geo;
}

export function lavSmåNåle(gruppe, Z) {
  const net = new THREE.InstancedMesh(lilleNål(), new THREE.MeshBasicMaterial({ vertexColors: true }), MAX);
  net.frustumCulled = false;
  net.count = 0;
  gruppe.add(net);

  // Tynde, lysende ringe gennem nålene (feltlinjerne)
  const linjer = [];
  for (const x of TURENS_X) {
    for (const r of [RING, YDRE]) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 96).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4fb4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.position.set(x, 0, Z);
      m.renderOrder = 5;
      m.visible = false;
      gruppe.add(m);
      linjer.push({ m, x, r, vent: Infinity });
    }
  }
  // Skinnen: prikkerne, man trækker nålen ad i trin 3
  const skinne = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 48 }, (_, i) => [0, RING * Math.sin((i * Math.PI) / 24), RING * Math.cos((i * Math.PI) / 24)]).flat(), 3)),
    new THREE.PointsMaterial({ color: 0xffd34d, size: 0.1, transparent: true, opacity: 0, depthWrite: false }),
  );
  skinne.position.set(0, 0, Z);
  gruppe.add(skinne);

  let små = []; // { x, r, fi, a, fart, vent, alder }
  let slags = null; // 'tur' eller 'lab'
  let ur = 0;
  let visSkinne = false;
  const sat = new Set(); // pladserne på den første ring, nålen har været ved
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const P = new THREE.Vector3();
  const S = new THREE.Vector3();
  const V = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);
  const farve = new THREE.Color();

  // Retningen langs ringen ved vinklen fi (som vinkel i samme flade), eller null uden strøm. Under ledningen (−90°) peger den
  // mod øst (0°), når strømmen er +, som nålen i kompasset gør
  const retning = (fi, strøm) => (Math.abs(strøm) < 0.02 ? null : fi + (strøm > 0 ? Math.PI / 2 : -Math.PI / 2));
  const plads = (x, r, fi, h, v) => v.set(x, h + r * Math.sin(fi), Z + r * Math.cos(fi));
  const ny = (x, r, fi, vent, skæv) => små.push({ x, r, fi, a: fi + skæv, fart: 0, vent, alder: 0 });

  function linjeFrem(x, r, vent) {
    const l = linjer.find((q) => q.x === x && q.r === r);
    if (l) l.vent = vent;
  }

  return {
    retning, plads,
    antal: () => små.filter((s) => s.vent <= ur).length,
    sat: () => sat.size,
    skinne(til) { visSkinne = til; },
    ryd() {
      små = [];
      sat.clear();
      slags = null;
      visSkinne = false;
      net.count = 0;
      for (const l of linjer) { l.vent = Infinity; l.m.material.opacity = 0; l.m.visible = false; }
    },
    // Turen: nålen er ved vinklen fi. Er den tæt på en plads, der er tom, sættes en lille nål dér. Giver sand, når der kom en ny
    sæt(fi) {
      const nr = ((Math.round((fi / (2 * Math.PI)) * PLADSER) % PLADSER) + PLADSER) % PLADSER;
      if (sat.has(nr)) return false;
      slags = 'tur';
      sat.add(nr);
      ny(0, RING, (nr / PLADSER) * 2 * Math.PI, ur, 1.2);
      return true;
    },
    hel: () => sat.size >= PLADSER,
    // Ringene breder sig ud: først den yderste ring her, så langs ledningen til begge sider
    blomst() {
      if (små.length > PLADSER) return;
      linjeFrem(0, RING, ur);
      for (const x of TURENS_X) {
        for (const [r, antal] of [[RING, PLADSER], [YDRE, YDRE_PLADSER]]) {
          if (x === 0 && r === RING) continue;
          const t = ur + (Math.abs(x) + (r - RING) * 1.1) * BREDER;
          linjeFrem(x, r, t);
          for (let i = 0; i < antal; i++) ny(x, r, (i / antal) * 2 * Math.PI, t + (i / antal) * (ROLIG ? 0 : 0.45), 1.6 + ((i * 7) % 5) * 0.2);
        }
      }
    },
    lab(til) {
      if (til === (slags === 'lab')) return;
      this.ryd();
      if (!til) return;
      slags = 'lab';
      for (const x of LAB_X) for (const [r, antal] of [[RING, PLADSER], [YDRE, YDRE_PLADSER]]) for (let i = 0; i < antal; i++) ny(x, r, (i / antal) * 2 * Math.PI, ur + (Math.abs(x) + r) * 0.08, 1.4);
    },
    opdater(dt, { strøm, højde }) {
      ur += dt;
      skinne.position.y = højde;
      skinne.material.opacity += ((visSkinne ? 0.75 : 0) - skinne.material.opacity) * (1 - Math.exp(-dt / 0.25));
      skinne.visible = skinne.material.opacity > 0.01;
      for (const l of linjer) {
        const b = Math.min(1, trådFelt(Math.abs(strøm), l.r) / 18);
        const mål = ur >= l.vent ? 0.5 * b : 0;
        const m = l.m.material;
        m.opacity += (mål - m.opacity) * (1 - Math.exp(-dt / 0.35));
        l.m.visible = m.opacity > 0.01;
        l.m.position.y = højde;
      }
      net.count = små.length;
      if (!små.length) return;
      for (let i = 0; i < små.length; i++) {
        const s = små[i];
        plads(s.x, s.r, s.fi, højde, P);
        const mål = retning(s.fi, strøm);
        const b = Math.min(1.6, trådFelt(Math.abs(strøm), s.r) / 18);
        // I laboratoriet er bordet og kompasset i vejen for nogle af dem
        const skjult = s.vent > ur || P.y < 0.3 || (slags === 'lab' && Math.abs(s.x) < 3.7 && P.y < 2.1);
        const størrelse = skjult || mål === null ? 0 : 1;
        s.alder += ((størrelse ? 1 : 0) - s.alder) * (1 - Math.exp(-dt / 0.14));
        if (mål !== null && !skjult) {
          // Den svinger på plads som en rigtig kompasnål: hurtigere, jo stærkere feltet er
          const w2 = 70 * Math.max(0.15, b);
          const trin = Math.max(1, Math.ceil(dt / 0.012));
          for (let j = 0; j < trin; j++) {
            s.fart += (-w2 * Math.sin(s.a - mål) - 3.4 * s.fart) * (dt / trin);
            s.a += s.fart * (dt / trin);
          }
        }
        Q.setFromUnitVectors(X, V.set(0, Math.sin(s.a), Math.cos(s.a)));
        M.compose(P, Q, S.setScalar(Math.max(0.0001, s.alder)));
        net.setMatrixAt(i, M);
        net.setColorAt(i, farve.setScalar(0.4 + 0.5 * Math.min(1, b)));
      }
      net.instanceMatrix.needsUpdate = true;
      if (net.instanceColor) net.instanceColor.needsUpdate = true;
    },
  };
}
