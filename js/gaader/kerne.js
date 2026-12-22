// Atomkerner af kugler til gåden "Hvor stopper det periodiske system?" (scenen i grundstof119.js og lyset på skinnen i lys.js).
// Samme farver, lys og pakning som i Værkstedet (js/atom.js): Hver kugle trækkes mod midten af sin kerne, og kugler, der
// rører hinanden, skubbes fra hinanden. Her kan der være flere kerner på én gang (klumper), så to kerner kan støde sammen,
// smelte sammen og dele sig. Alle kugler tegnes af to InstancedMesh med fast plads, og intet nyt laves i løkkerne.

import * as THREE from 'three';
import { tilføjKantlys, kerneRadius } from '../atom.js';
import { LAV_KVALITET } from '../scene3d.js';

const TRÆK = 34; // som i Værkstedet (dér er kuglernes radius 0,5)
const DÆMP = 5;
const m4 = new THREE.Matrix4();
const farve = new THREE.Color();

// Kernens radius med a kugler, når en kugle har radius r
export const radiusFor = (a, r) => kerneRadius(a) * (r / 0.5);

// protoner og neutroner: så mange kugler er der i alt. klumper: så mange kerner kan der være på én gang. r: kuglens radius.
export function lavKugler({ protoner, neutroner, klumper = 1, r = 0.5, frø = 7 }) {
  const N = protoner + neutroner;
  const pos = new Float32Array(N * 3);
  const fart = new Float32Array(N * 3);
  const klump = new Uint8Array(N); // hvilken klump kuglen hører til
  const synlig = new Uint8Array(N).fill(1);
  // Klumperne: midten, midten i sidste billede og strækket (1 = rund, over 1 = lang i x)
  const midt = Array.from({ length: klumper }, () => ({ x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, stræk: 1, ryst: 0, størrelse: 1, antal: 0, radius: 1 }));
  let tal = frø;
  const tilfældig = () => (tal = (tal * 16807) % 2147483647) / 2147483647;

  const kugle = new THREE.SphereGeometry(r, LAV_KVALITET ? 16 : 26, LAV_KVALITET ? 12 : 18);
  const tid = { value: 0 };
  const blød = { value: 1 };
  const pMat = new THREE.MeshStandardMaterial({ color: 0xd81414, roughness: 0.44, metalness: 0.05, emissive: 0x4a0303 });
  const nMat = new THREE.MeshStandardMaterial({ color: 0x98a8c8, roughness: 0.48, metalness: 0.05, emissive: 0x0c1424 });
  tilføjKantlys(pMat, new THREE.Color(1.1, 0.12, 0.08), new THREE.Color(0.28, 0.02, 0.01), tid, null,
    { spredning: new THREE.Color(0.24, 0.035, 0.012), glans: new THREE.Color(0.09, 0.018, 0.012), styrke: blød });
  tilføjKantlys(nMat, new THREE.Color(0.16, 0.3, 0.85), new THREE.Color(0, 0, 0), tid, null,
    { spredning: new THREE.Color(0.05, 0.075, 0.15), glans: new THREE.Color(0.035, 0.06, 0.13), styrke: blød });
  const gruppe = new THREE.Group();
  const mesh = [[pMat, protoner], [nMat, neutroner]].map(([mat, antal]) => {
    const m = new THREE.InstancedMesh(kugle, mat, antal);
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < antal; i++) m.setColorAt(i, farve.setRGB(1, 1, 1));
    gruppe.add(m);
    return m;
  });

  const erProton = (i) => i < protoner;
  function tæl() {
    for (const k of midt) k.antal = 0;
    for (let i = 0; i < N; i++) midt[klump[i]].antal++;
    for (const k of midt) k.radius = radiusFor(Math.max(1, k.antal), r);
  }

  // Skubber kugler, der rører hinanden, fra hinanden (som i Værkstedet). Kun kugler i billedet
  function skub(gange) {
    const d = 2 * r * 0.97;
    const d2 = d * d;
    for (let g = 0; g < gange; g++) {
      for (let i = 0; i < N; i++) {
        if (!synlig[i]) continue;
        const a = i * 3;
        for (let j = i + 1; j < N; j++) {
          const b = j * 3;
          const dx = pos[a] - pos[b];
          if (dx > d || dx < -d) continue;
          const dy = pos[a + 1] - pos[b + 1];
          if (dy > d || dy < -d || !synlig[j]) continue;
          const dz = pos[a + 2] - pos[b + 2];
          const l2 = dx * dx + dy * dy + dz * dz;
          if (l2 >= d2) continue;
          if (l2 < 1e-9) { pos[a] += 0.05 * r; continue; }
          const l = Math.sqrt(l2);
          const s = ((d - l) / l) * 0.4;
          pos[a] += dx * s; pos[a + 1] += dy * s; pos[a + 2] += dz * s;
          pos[b] -= dx * s; pos[b + 1] -= dy * s; pos[b + 2] -= dz * s;
        }
      }
    }
  }

  // Et skridt: klumpens midte har flyttet sig (dens kugler følger med), og kuglerne falder ind mod midten
  function fysik(dt) {
    const dæmp = Math.exp(-dt * DÆMP);
    const træk = TRÆK * (r / 0.5) * dt;
    for (let i = 0; i < N; i++) {
      const k = midt[klump[i]];
      const a = i * 3;
      pos[a] += k.x - k.fx; pos[a + 1] += k.y - k.fy; pos[a + 2] += k.z - k.fz;
      // Strakt: midten er en linje i stedet for et punkt, så kernen bliver lang
      const halv = (k.stræk - 1) * k.radius;
      let dx = pos[a] - k.x;
      dx = dx > halv ? dx - halv : dx < -halv ? dx + halv : 0;
      const dy = pos[a + 1] - k.y, dz = pos[a + 2] - k.z;
      const l = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (l > 1e-4) { fart[a] -= (dx / l) * træk; fart[a + 1] -= (dy / l) * træk; fart[a + 2] -= (dz / l) * træk; }
      fart[a] *= dæmp; fart[a + 1] *= dæmp; fart[a + 2] *= dæmp;
      pos[a] += fart[a] * dt; pos[a + 1] += fart[a + 1] * dt; pos[a + 2] += fart[a + 2] * dt;
    }
    for (const k of midt) { k.fx = k.x; k.fy = k.y; k.fz = k.z; }
    skub(2);
  }

  // Lægger alle kugler tilfældigt om deres klumps midte og lader dem pakke sig
  function pak() {
    tæl();
    for (const k of midt) { k.fx = k.x; k.fy = k.y; k.fz = k.z; }
    for (let i = 0; i < N; i++) {
      const k = midt[klump[i]];
      const a = i * 3;
      const z = tilfældig() * 2 - 1, v = tilfældig() * Math.PI * 2, l = k.radius * Math.cbrt(tilfældig());
      const q = Math.sqrt(1 - z * z);
      pos[a] = k.x + Math.cos(v) * q * l; pos[a + 1] = k.y + Math.sin(v) * q * l; pos[a + 2] = k.z + z * l;
      fart[a] = fart[a + 1] = fart[a + 2] = 0;
    }
    for (let n = 0; n < 45; n++) fysik(1 / 60);
  }

  // Kuglerne lægges i de to meshes. Kugler dybt inde i kernen er mørkere (skygge), og ustabile kerner ryster
  function tegn(nu) {
    tid.value = nu;
    for (let i = 0; i < N; i++) {
      const k = midt[klump[i]];
      const a = i * 3;
      const m = i < protoner ? mesh[0] : mesh[1];
      const nr = i < protoner ? i : i - protoner;
      const s = synlig[i] ? k.størrelse : 0;
      const dx = pos[a] - k.x, dy = pos[a + 1] - k.y, dz = pos[a + 2] - k.z;
      const y = k.ryst * r * 2;
      m4.makeScale(s, s, s);
      m4.setPosition(
        k.x + dx * s + (y ? (Math.random() - 0.5) * y : 0),
        k.y + dy * s + (y ? (Math.random() - 0.5) * y : 0),
        k.z + dz * s + (y ? (Math.random() - 0.5) * y : 0),
      );
      m.setMatrixAt(nr, m4);
      const dyb = k.stræk > 1.05 || k.antal < 8 ? 1 : Math.sqrt(dx * dx + dy * dy + dz * dz) / k.radius;
      const lys = 0.25 + 0.75 * Math.min(1, Math.max(0, (dyb - 0.45) / 0.4));
      m.setColorAt(nr, farve.setRGB(lys, lys, lys));
    }
    for (const m of mesh) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }

  return { gruppe, N, pos, fart, klump, synlig, midt, erProton, tæl, fysik, pak, tegn };
}
