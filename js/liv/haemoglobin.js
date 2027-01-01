// Hæmoglobinets rigtige form (Liv PR 3a): β-kæden, der bliver bygget, folder sig til den form, den er målt til
// (js/data/liv/haemoglobin.js, lavet af 2DN2 fra Protein Data Bank), og de tre andre kæder samler sig om den.
// - Baand: kædens ryg som et bånd gennem de målte punkter (Cα). Fladt i spiralerne og en tynd tråd imellem dem.
// - Foldning: vejen fra den løse kæde til den målte form. Vejen er en forenkling, men formen til sidst er målt:
//   Først snor spiralerne sig hver for sig, så samler de sig. Hver byggesten ender ved midten af sin egen gruppe.
// - lavKvartet: de tre andre kæder (kun båndene) og de fire hæm med jern.
// Alt regnes ud fra t (0-1), ikke fra dt, så det er det samme ved pause, spoling og 4 gange fart.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { vådtMateriale } from './ribosom.js';
import { KÆDER, SIDE, HÆM } from '../data/liv/haemoglobin.js';

const AFSTAND = 0.88; // mellem to byggesten på den løse kæde (js/liv/protein.js)
export const SKALA = AFSTAND / 3.8; // enheder pr. Å: De målte naboer står 3,8 Å fra hinanden, så kæden bliver ikke strakt
const DEL = LAV_KVALITET ? 3 : 4; // ringe i båndet pr. byggesten
const RUNDT = LAV_KVALITET ? 6 : 8;
const TRÅD = 0.12; // som pindene mellem byggestenene
const BRED = 0.34;
const TYK = 0.075;
const KLIP = [0.5, 0.9]; // mellem disse t falder det første M af
export const FARVE_BETA = new THREE.Color(0.52, 0.46, 0.74);
const FARVE_ALFA = new THREE.Color(0.3, 0.5, 0.62);
const FARVE_HÆM = new THREE.Color(0.72, 0.05, 0.1);
const FARVE_JERN = new THREE.Color(1, 0.5, 0.16);

const glat = (t) => {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const punkt = (liste, i) => new THREE.Vector3(liste[3 * i], liste[3 * i + 1], liste[3 * i + 2]).multiplyScalar(SKALA);
const midte = (punkter) => punkter.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(punkter.length);
const a = new THREE.Vector3();
const b = new THREE.Vector3();
const c = new THREE.Vector3();
const Q = new THREE.Quaternion();
const INGEN = new THREE.Quaternion();
const M = new THREE.Matrix4();
const OP = new THREE.Vector3(0, 1, 0);

// Hvor fladt båndet er ved hver aminosyre: 1 i spiralerne og 0 imellem, med en blød overgang
function fladhed(helix, n) {
  const i = new Array(n).fill(0);
  for (const [fra, til] of helix) for (let k = fra; k <= til; k++) i[k] = 1;
  return i.map((v, k) => 0.25 * (i[k - 1] ?? v) + 0.5 * v + 0.25 * (i[k + 1] ?? v));
}

export class Baand {
  constructor(antal, mat) {
    this.antal = antal;
    const ringe = (antal - 1) * DEL + 1;
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(ringe * RUNDT * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.nor = new THREE.BufferAttribute(new Float32Array(ringe * RUNDT * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.pos);
    geo.setAttribute('normal', this.nor);
    const indeks = [];
    for (let r = 0; r < ringe - 1; r++) {
      for (let j = 0; j < RUNDT; j++) {
        const A = r * RUNDT + j, B = r * RUNDT + ((j + 1) % RUNDT);
        indeks.push(A, B, A + RUNDT, B, B + RUNDT, A + RUNDT);
      }
    }
    geo.setIndex(indeks);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.side = Array.from({ length: antal }, () => new THREE.Vector3()); // båndets brede retning ved hver aminosyre
    this.tangent = Array.from({ length: antal }, () => new THREE.Vector3());
  }

  // p: Vector3 pr. aminosyre. fladt: 0 (tråd) til 1 (bånd) pr. aminosyre, ganget med grad
  sæt(p, fladt, grad = 1) {
    const n = this.antal;
    for (let i = 0; i < n; i++) {
      const før = p[Math.max(0, i - 1)], efter = p[Math.min(n - 1, i + 1)];
      // I spiralen drejer kæden 100° for hver aminosyre. Med 1,85 gange så lange tangenter bliver kurven rund og ikke kantet
      this.tangent[i].subVectors(efter, før).multiplyScalar((i === 0 || i === n - 1 ? 1 : 0.5) * (1 + 0.85 * fladt[i] * grad));
      // Den brede retning: på tværs af svinget, altså langs spiralens akse. Samme side som ved den forrige
      b.subVectors(p[i], før).cross(a.subVectors(efter, p[i]));
      if (b.lengthSq() < 1e-6) b.copy(i ? this.side[i - 1] : OP);
      b.normalize();
      if (i && b.dot(this.side[i - 1]) < 0) b.negate();
      this.side[i].copy(b);
    }
    c.copy(this.side[0]);
    for (let i = 1; i < n - 1; i++) { // jævn den ud, så båndet ikke vrider sig i ryk
      a.copy(this.side[i]);
      this.side[i].multiplyScalar(2).add(c).add(this.side[i + 1]).normalize();
      c.copy(a);
    }
    const P = this.pos.array, N = this.nor.array;
    let o = 0;
    for (let r = 0; r <= (n - 1) * DEL; r++) {
      const i = Math.min(n - 2, Math.floor(r / DEL));
      const t = r / DEL - i, t2 = t * t, t3 = t2 * t;
      const p0 = p[i], p1 = p[i + 1], m0 = this.tangent[i], m1 = this.tangent[i + 1];
      a.set(0, 0, 0).addScaledVector(p0, 6 * t2 - 6 * t).addScaledVector(m0, 3 * t2 - 4 * t + 1).addScaledVector(p1, 6 * t - 6 * t2).addScaledVector(m1, 3 * t2 - 2 * t).normalize();
      b.lerpVectors(this.side[i], this.side[i + 1], t);
      b.addScaledVector(a, -b.dot(a)).normalize();
      c.crossVectors(a, b); // ud fra båndets flade side
      const v = (fladt[i] + (fladt[i + 1] - fladt[i]) * t) * grad;
      const ende = r === 0 || r === (n - 1) * DEL ? 0.15 : 1;
      const w = (TRÅD + (BRED - TRÅD) * v) * ende, h = (TRÅD + (TYK - TRÅD) * v) * ende;
      const x = p0.x * (2 * t3 - 3 * t2 + 1) + m0.x * (t3 - 2 * t2 + t) + p1.x * (3 * t2 - 2 * t3) + m1.x * (t3 - t2);
      const y = p0.y * (2 * t3 - 3 * t2 + 1) + m0.y * (t3 - 2 * t2 + t) + p1.y * (3 * t2 - 2 * t3) + m1.y * (t3 - t2);
      const z = p0.z * (2 * t3 - 3 * t2 + 1) + m0.z * (t3 - 2 * t2 + t) + p1.z * (3 * t2 - 2 * t3) + m1.z * (t3 - t2);
      for (let j = 0; j < RUNDT; j++, o += 3) {
        const u = (j / RUNDT) * 2 * Math.PI, cu = Math.cos(u), su = Math.sin(u);
        const nb = cu * h, nc = su * w, l = 1 / Math.hypot(nb, nc);
        P[o] = x + b.x * w * cu + c.x * h * su;
        P[o + 1] = y + b.y * w * cu + c.y * h * su;
        P[o + 2] = z + b.z * w * cu + c.z * h * su;
        N[o] = (b.x * nb + c.x * nc) * l;
        N[o + 1] = (b.y * nb + c.y * nc) * l;
        N[o + 2] = (b.z * nb + c.z * nc) * l;
      }
    }
    this.pos.needsUpdate = true;
    this.nor.needsUpdate = true;
  }
}

// β-kæden med det første M (nummer 0). M er ikke målt, for cellen klipper det af: Det falder af undervejs
export class Foldning {
  constructor(fra, midt) {
    this.fra = fra;
    this.midt = midt;
    const n = (this.antal = fra.length);
    const { ryg, helix } = KÆDER[0];
    const ca = SIDE.length / 3;
    if (n !== ca + 1) throw new Error('kæden er ikke β-kæden med M foran');
    const målt = Array.from({ length: ca }, (_, i) => punkt(ryg, i));
    this.centrum = midte(målt); // β-kædens plads i hele molekylet, fra dets midte
    this.N = [new THREE.Vector3(), ...målt.map((p) => p.clone().sub(this.centrum).add(midt))];
    this.N[0].copy(this.N[1]).multiplyScalar(2).sub(this.N[2]);
    this.S = [new THREE.Vector3(), ...målt.map((p, i) => punkt(SIDE, i).sub(p))];
    this.fladt = fladhed(helix, ca);
    this.P = fra.map((p) => p.clone()); // ryggen
    this.B = fra.map((p) => p.clone()); // kuglerne
    // Mellemformen: Kæden går samme vej som den løse, men spiralerne er snoet. Byggestenene står stadig AFSTAND fra hinanden
    this.spiral = new Array(n).fill(null);
    this.spiraler = [];
    let sidst = 0;
    for (const [f, t] of helix) {
      const h = { fra: Math.max(f + 1, sidst + 1), til: t + 1, q: new THREE.Quaternion() };
      sidst = h.til;
      h.N = midte(this.N.slice(h.fra, h.til + 1));
      for (let i = h.fra; i <= h.til; i++) this.spiral[i] = h;
      this.spiraler.push(h);
    }
    this.I = [fra[0].clone()];
    const ret = new THREE.Vector3(0, 1, 0);
    const mod = (p, q) => ret.subVectors(q, p).normalize().addScaledVector(a.subVectors(midt, this.I.at(-1)), 0.12).normalize(); // (trækkes ind mod midten)
    for (let i = 1; i < n; i++) {
      const h = this.spiral[i];
      if (!h) {
        mod(fra[i - 1], fra[Math.min(n - 1, i + 1)]);
        this.I.push(this.I[i - 1].clone().addScaledVector(ret, AFSTAND));
        continue;
      }
      mod(fra[h.fra], fra[h.til]);
      const start = this.I[i - 1].clone().addScaledVector(ret, AFSTAND);
      h.q0 = new THREE.Quaternion().setFromUnitVectors(a.subVectors(this.N[h.til], this.N[h.fra]).normalize(), ret);
      for (; i <= h.til; i++) this.I.push(new THREE.Vector3().subVectors(this.N[i], this.N[h.fra]).applyQuaternion(h.q0).add(start));
      i--;
    }
    const flyt = midt.clone().sub(midte(this.I));
    for (const p of this.I) p.add(flyt);
    for (const h of this.spiraler) h.I = new THREE.Vector3().subVectors(h.N, this.N[h.fra]).applyQuaternion(h.q0).add(this.I[h.fra]);
  }

  // Regner ryggen (P) og kuglerne (B) ud ved t. Giver, hvor langt den er samlet (0-1)
  sæt(t) {
    const n = this.antal;
    const samlet = glat((t - 0.35) / 0.6);
    for (const h of this.spiraler) {
      h.q.copy(h.q0).slerp(INGEN, samlet);
      h.c = (h.c ?? new THREE.Vector3()).lerpVectors(h.I, h.N, samlet);
    }
    for (let i = 0; i < n; i++) {
      const h = this.spiral[i];
      if (h) a.subVectors(this.N[i], h.N).applyQuaternion(h.q).add(h.c);
      else a.lerpVectors(this.I[i], this.N[i], samlet);
      this.P[i].lerpVectors(this.fra[i], a, this.snoet(i, t));
    }
    // Hold afstanden mellem naboerne, mens de flytter sig (i begge ender passer den i forvejen)
    const hold = glat(t / 0.15) * glat((1 - t) / 0.15);
    if (hold > 0) {
      for (let k = 0; k < 8; k++) {
        for (let i = 0; i < n - 1; i++) {
          a.subVectors(this.P[i + 1], this.P[i]);
          const l = a.length() || 1;
          a.multiplyScalar((0.5 * hold * (l - AFSTAND)) / l);
          this.P[i].add(a);
          this.P[i + 1].sub(a);
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const h = this.spiral[i];
      this.B[i].copy(this.S[i]);
      if (h) this.B[i].applyQuaternion(h.q);
      this.B[i].multiplyScalar(h ? this.snoet(i, t) : samlet).add(this.P[i]);
    }
    this.højde = this.P.reduce((sum, p) => sum + p.y, 0) / n; // billedet følger kædens midte
    const af = this.klippet(t);
    if (af > 0) this.B[0].addScaledVector(a.subVectors(this.P[0], this.midt).normalize(), 4 * af * af);
    return samlet;
  }

  // Hvor langt spiralen er snoet ved aminosyre i: begynder ved den ende, der blev bygget først
  snoet(i, t) {
    return glat((t - (0.14 * i) / this.antal) / 0.34);
  }

  klippet(t) {
    return glat((t - KLIP[0]) / (KLIP[1] - KLIP[0]));
  }
}

// De tre andre kæder og de fire hæm. Hver kæde er en gruppe, der glider ind på plads, når sæt(s) går fra 0 til 1
export function lavKvartet() {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  const mats = [];
  const materiale = (farve) => {
    const m = vådtMateriale();
    m.uniforms.uFarve.value.copy(farve);
    mats.push(m);
    return m;
  };
  const beta = materiale(FARVE_BETA.clone().multiplyScalar(0.9));
  const alfa = materiale(FARVE_ALFA);
  const hæmMat = materiale(new THREE.Color(1, 1, 1));
  const kugle = new THREE.SphereGeometry(1, LAV_KVALITET ? 8 : 10, LAV_KVALITET ? 6 : 8);
  const pind = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
  const dele = KÆDER.map((k, nr) => {
    const g = new THREE.Group();
    const n = k.ryg.length / 3;
    const ryg = Array.from({ length: n }, (_, i) => punkt(k.ryg, i));
    if (nr > 0) {
      const bånd = new Baand(n, k.slags === 'β' ? beta : alfa);
      bånd.sæt(ryg, fladhed(k.helix, n));
      g.add(bånd.mesh);
    }
    const atomer = Array.from({ length: HÆM.plader[nr].length / 3 }, (_, i) => punkt(HÆM.plader[nr], i));
    const kugler = new THREE.InstancedMesh(kugle, hæmMat, atomer.length);
    const pinde = new THREE.InstancedMesh(pind, hæmMat, HÆM.bånd.length);
    atomer.forEach((p, i) => {
      const jern = i === HÆM.jern;
      kugler.setMatrixAt(i, M.compose(p, INGEN, a.setScalar(jern ? 0.3 : 0.13)));
      kugler.setColorAt(i, jern ? FARVE_JERN : FARVE_HÆM);
    });
    HÆM.bånd.forEach(([i, j], m) => {
      a.subVectors(atomer[j], atomer[i]);
      const l = a.length();
      pinde.setMatrixAt(m, M.compose(b.addVectors(atomer[i], atomer[j]).multiplyScalar(0.5), Q.setFromUnitVectors(OP, a.divideScalar(l)), c.set(0.13, l, 0.13)));
      pinde.setColorAt(m, FARVE_HÆM);
    });
    for (const m of [kugler, pinde]) m.frustumCulled = false;
    g.add(kugler, pinde);
    gruppe.add(g);
    return { g, ud: midte(ryg).normalize() };
  });
  return {
    gruppe,
    // s: 0 = langt ude og usynlige, 1 = samlet
    sæt(s, alfa) {
      const v = glat(s * 2) * alfa;
      gruppe.visible = v > 0.005;
      for (const { g, ud } of dele) g.position.copy(ud).multiplyScalar(6 * (1 - glat(s)));
      for (const m of mats) {
        m.uniforms.uOpacitet.value = v;
        m.depthWrite = v > 0.5;
      }
    },
  };
}
