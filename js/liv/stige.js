// DNA-stigen i 3D (Liv, fanen Opskriften). To udgaver, der toner over i hinanden, når man zoomer:
// - Tæt på: hvert atom som en kugle i kemikernes farver (som i "Del elektroner"), bindingerne som pinde og
//   hydrogenbindingerne mellem baserne som gule streger. Atomernes pladser er målt (1BNA, js/data/liv/dna-atomer.js).
// - Længere væk: rygraden som to bånd og trinene som pinde i basernes farver (A grøn, T rød, G gul og C blå).
//   De store baser (A og G, to ringe) fylder mere af trinet end de små (T og C, én ring).
// "Byg stigen": Kun de første `bygget` trin har streng II. Hullet, hvor næste base skal sidde, lyser, og et par,
// der ikke passer, vises som et rødt stykke (for langt, for kort eller med plus over for plus).
// Forløbet "Opskriften i dig" (js/liv.js): trinVed(stråle) finder det trin, man trykker på, og fremhæv(k) lyser det op
// med de to bogstaver ved siden af (skilte).
// Alle kugler er én InstancedMesh, alle pinde én, stregerne én, trinene én og markørerne én. Stigen står lodret (y).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { KERNE_FARVE } from '../molekyle3d.js';
import { lavStige, STOR, SKRIDT } from '../data/liv/stige.js';

export const S = 0.5; // enheder pr. Å
export const MAKS_ATOM_TRIN = LAV_KVALITET ? 12 : 24; // så mange basepar vises med atomer (på tabletten halvdelen)
const MAKS_TRIN = 400; // så mange basepar kan stigen have længere væk fra
const MAKS_ATOMER = MAKS_ATOM_TRIN * 64;
const MAKS_PINDE = MAKS_ATOM_TRIN * 70;
const STREG_DELE = 4; // hver hydrogenbinding er en stiplet streg med så mange stykker
const R_ATOM = { H: 0.27, C: 0.4, N: 0.38, O: 0.37, P: 0.5 }; // kuglernes radius i Å
const R_PIND = 0.11;
const R_STREG = 0.06;
const R_BÅND = 1.1; // rygradens bånd (Å)
const R_TRIN = 0.85;
export const STOR_ANDEL = 0.56; // så stor en del af trinet fylder en stor base (en lille fylder resten)
export const BASE_FARVE = { A: '#3ddc84', T: '#ff5a5f', G: '#ffc93c', C: '#4ea8ff' };
const PIND_FARVE = new THREE.Color(0.5, 0.56, 0.72);
const STREG_FARVE = new THREE.Color(2.2, 1.9, 0.5); // over 1, så de gløder lidt
const RYG_FARVE = [new THREE.Color(0.2, 0.27, 0.5), new THREE.Color(0.3, 0.22, 0.48)]; // mørke, så gløden ikke gør dem hvide
const TRIN_LYS = 0.62; // basernes farver dæmpes lidt af samme grund
const H_LYS = 0.8; // de mange små H-kugler gløder ellers som en hvid tåge
const HUL_FARVE = new THREE.Color(0.9, 0.95, 1.2);
const FEJL_FARVE = new THREE.Color(2.4, 0.25, 0.2);
const FEJL_TID = 2.2; // sekunder, det røde stykke bliver stående

const tM = new THREE.Matrix4();
const tQ = new THREE.Quaternion();
const tS = new THREE.Vector3();
const tA = new THREE.Vector3();
const tB = new THREE.Vector3();
const tD = new THREE.Vector3();
const OP = new THREE.Vector3(0, 1, 0);
const tF = new THREE.Color();
const tP = new THREE.Vector3();
const tP2 = new THREE.Vector3();
const VALGT_FARVE = new THREE.Color(1.6, 1.6, 1.7); // det trin, man har trykket på (over 1, så det gløder)
const TRYK_AFSTAND = 3.2 * S; // så tæt (i enheder) skal fingeren ramme et trin

// Skiltene med bogstaverne til det fremhævede trin (ét kanvas pr. bogstav, laves første gang)
const bogstavTeksturer = {};
function bogstavTekstur(b) {
  if (bogstavTeksturer[b]) return bogstavTeksturer[b];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(8, 12, 30, 0.82)';
  g.beginPath();
  g.arc(64, 64, 58, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 8;
  g.strokeStyle = BASE_FARVE[b];
  g.stroke();
  g.fillStyle = BASE_FARVE[b];
  g.font = 'bold 76px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(b, 64, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (bogstavTeksturer[b] = t);
}

// Sætter en cylinder (højde 1 langs y) mellem to punkter
function pindMellem(mesh, i, a, b, r) {
  tD.subVectors(b, a);
  const l = tD.length();
  tQ.setFromUnitVectors(OP, tD.divideScalar(l || 1));
  tM.compose(tA.addVectors(a, b).multiplyScalar(0.5), tQ, tS.set(r, l, r));
  mesh.setMatrixAt(i, tM);
}

// Fra stigens Å-koordinater (z er aksen) til enheder i gruppen (y er aksen)
const iVerden = (p, ud = new THREE.Vector3()) => ud.set(p[0] * S, p[2] * S, -p[1] * S);

function instanser(geo, mat, antal) {
  const m = new THREE.InstancedMesh(geo, mat, antal);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  return m;
}

// Et trin går fra sukkeret i streng I gennem midten (aksen) til sukkeret i streng II. stykker(fra, til) giver de
// (højst to) lige stykker mellem to brøkdele af vejen, fx 0 til 0,56 for en stor base i streng I.
function trinVej(t) {
  const a = iVerden(t.sukkerI);
  const m = iVerden(t.midt);
  const b = iVerden(t.sukkerII);
  const l1 = a.distanceTo(m);
  const knæk = l1 / (l1 + m.distanceTo(b));
  const punkt = (f) => (f <= knæk ? a.clone().lerp(m, f / knæk) : m.clone().lerp(b, (f - knæk) / (1 - knæk)));
  return {
    stykker(fra, til) {
      if (fra < knæk && til > knæk) return [[punkt(fra), m.clone()], [m.clone(), punkt(til)]];
      return [[punkt(fra), punkt(til)]];
    },
  };
}

export class DnaStige {
  constructor() {
    this.gruppe = new THREE.Group();
    this.visH = true;
    this.blanding = 0; // 0 = atomerne, 1 = stigen længere væk fra
    this.synlighed = 1; // hele stigen (overgangen til kromosomet)
    this.fejl = null; // { base, tid } for et par, der ikke passer
    // Tæt på
    const kugle = new THREE.SphereGeometry(1, LAV_KVALITET ? 8 : 14, LAV_KVALITET ? 6 : 10);
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, LAV_KVALITET ? 5 : 8, 1);
    this.atomMat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05, transparent: true });
    this.pindMat = new THREE.MeshStandardMaterial({ color: PIND_FARVE, roughness: 0.5, transparent: true });
    this.stregMat = new THREE.MeshBasicMaterial({ color: STREG_FARVE, transparent: true });
    this.kugler = instanser(kugle, this.atomMat, MAKS_ATOMER);
    this.pinde = instanser(cylinder, this.pindMat, MAKS_PINDE);
    this.streger = instanser(cylinder, this.stregMat, MAKS_ATOM_TRIN * 3 * STREG_DELE);
    for (let i = 0; i < MAKS_ATOMER; i++) this.kugler.setColorAt(i, KERNE_FARVE.C);
    this.nær = new THREE.Group();
    this.nær.add(this.kugler, this.pinde, this.streger);
    // Længere væk
    const trinGeo = new THREE.CylinderGeometry(1, 1, 1, LAV_KVALITET ? 6 : 10, 1);
    this.trinMat = new THREE.MeshStandardMaterial({ roughness: 0.45, transparent: true });
    this.trinene = instanser(trinGeo, this.trinMat, MAKS_TRIN * 4);
    for (let i = 0; i < MAKS_TRIN * 4; i++) this.trinene.setColorAt(i, PIND_FARVE);
    this.båndMat = RYG_FARVE.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.05, transparent: true }));
    this.bånd = [null, null];
    // Markørerne: hullet, hvor næste base skal sidde, og det røde stykke (ses også midt i overtoningen)
    this.markørMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
    this.markører = instanser(trinGeo, this.markørMat, 4);
    for (let i = 0; i < 4; i++) this.markører.setColorAt(i, HUL_FARVE);
    this.fjern = new THREE.Group();
    this.fjern.add(this.trinene);
    // Skiltene ved det fremhævede trin (forløbet)
    this.skilte = [0, 1].map(() => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false }));
      sp.scale.setScalar(3.4);
      sp.renderOrder = 10;
      sp.visible = false;
      return sp;
    });
    this.gruppe.add(this.nær, this.fjern, this.markører, ...this.skilte);
    this.sekvens = '';
    this.bygget = 0;
    this.valgt = -1; // det fremhævede trin (eller -1)
  }

  // sekvens: streng I (fx 'ATGC…'). bygget: så mange trin har streng II (resten venter på at blive bygget).
  // Atomerne vises for de midterste MAKS_ATOM_TRIN trin, stigen for dem alle.
  sætSekvens(sekvens, bygget = sekvens.length) {
    this.sekvens = sekvens.slice(0, MAKS_TRIN);
    this.stige = lavStige(this.sekvens);
    const n = this.sekvens.length;
    const fra = Math.max(0, Math.floor((n - MAKS_ATOM_TRIN) / 2));
    this.atomTrin = [fra, Math.min(n, fra + MAKS_ATOM_TRIN)];
    this.sætBygget(bygget);
  }

  sætBygget(bygget) {
    this.bygget = Math.max(0, Math.min(bygget, this.sekvens.length));
    this.fejl = null;
    this.valgt = -1;
    for (const sp of this.skilte) sp.visible = false;
    this.byggAtomer();
    this.byggStige();
    this.byggMarkører();
  }

  sætVisH(til) {
    this.visH = til;
    this.byggAtomer();
  }

  byggAtomer() {
    const { atomer, bånd, hbånd } = this.stige;
    const [fra, til] = this.atomTrin;
    const med = (a) => a.trin >= fra && a.trin < til && (a.streng === 0 || a.trin < this.bygget) && (this.visH || a.symbol !== 'H');
    const pos = atomer.map((a) => iVerden(a.p));
    let i = 0;
    atomer.forEach((a, k) => {
      if (!med(a)) return;
      tM.compose(pos[k], tQ.identity(), tS.setScalar(R_ATOM[a.symbol] * S));
      this.kugler.setMatrixAt(i, tM);
      this.kugler.setColorAt(i, a.symbol === 'H' ? tF.copy(KERNE_FARVE.H).multiplyScalar(H_LYS) : KERNE_FARVE[a.symbol]);
      i++;
    });
    this.kugler.count = i;
    i = 0;
    for (const [a, b] of bånd) {
      if (!med(atomer[a]) || !med(atomer[b])) continue;
      pindMellem(this.pinde, i++, pos[a], pos[b], R_PIND * S);
    }
    this.pinde.count = i;
    // Hydrogenbindingerne: stiplet fra H'et til atomet i den anden base (uden H fra atomet, H'et sidder på)
    i = 0;
    for (const [h, m, k] of hbånd) {
      if (k < fra || k >= til || k >= this.bygget) continue;
      let start = pos[h];
      if (!this.visH) {
        const donor = bånd.find(([x, y]) => x === h || y === h);
        start = pos[donor[0] === h ? donor[1] : donor[0]];
      }
      const slut = pos[m];
      for (let d = 0; d < STREG_DELE; d++) {
        const p0 = tB.lerpVectors(start, slut, (d + 0.2) / STREG_DELE).clone();
        const p1 = tB.lerpVectors(start, slut, (d + 0.8) / STREG_DELE).clone();
        pindMellem(this.streger, i++, p0, p1, R_STREG * S);
      }
    }
    this.streger.count = i;
    for (const m of [this.kugler, this.pinde, this.streger]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  byggStige() {
    const { trin, ryg } = this.stige;
    let i = 0;
    const tilføj = (stykker, farve) => {
      for (const [a, b] of stykker) {
        pindMellem(this.trinene, i, a, b, R_TRIN * S);
        this.trinene.setColorAt(i++, farve);
      }
    };
    trin.forEach((t, k) => {
      const vej = trinVej(t);
      const f = STOR[t.base] ? STOR_ANDEL : 1 - STOR_ANDEL;
      tilføj(vej.stykker(0, f), tF.set(BASE_FARVE[t.base]).multiplyScalar(TRIN_LYS));
      if (k < this.bygget) tilføj(vej.stykker(f, 1), tF.set(BASE_FARVE[t.partner]).multiplyScalar(TRIN_LYS));
    });
    this.trinene.count = i;
    this.trinene.instanceMatrix.needsUpdate = true;
    this.trinene.instanceColor.needsUpdate = true;
    // Rygraden: et rør gennem fosfaterne og sukkerringene (skiftevis) for hver streng. Streng II kun, hvor den er bygget.
    for (const s of [0, 1]) {
      if (this.bånd[s]) {
        this.fjern.remove(this.bånd[s]);
        this.bånd[s].geometry.dispose();
        this.bånd[s] = null;
      }
      const punkter = s === 0 ? ryg[0] : ryg[1].slice(0, 2 * this.bygget);
      if (punkter.length < 2) continue;
      const kurve = new THREE.CatmullRomCurve3(punkter.map((p) => iVerden(p)));
      const geo = new THREE.TubeGeometry(kurve, punkter.length * (LAV_KVALITET ? 3 : 5), R_BÅND * S, LAV_KVALITET ? 6 : 10, false);
      this.bånd[s] = new THREE.Mesh(geo, this.båndMat[s]);
      this.fjern.add(this.bånd[s]);
    }
  }

  // Hullet ved det næste trin, der skal bygges, og det røde stykke for et par, der ikke passer.
  // Eller det fremhævede trin (forløbet), der lyser i hele sin længde.
  byggMarkører() {
    let i = 0;
    const k = this.bygget;
    if (this.valgt >= 0) {
      for (const [a, b] of trinVej(this.stige.trin[this.valgt]).stykker(0, 1)) {
        pindMellem(this.markører, i, a, b, R_TRIN * S * 1.25);
        this.markører.setColorAt(i++, VALGT_FARVE);
      }
    } else if (k < this.sekvens.length) {
      const t = this.stige.trin[k];
      const vej = trinVej(t);
      const f = STOR[t.base] ? STOR_ANDEL : 1 - STOR_ANDEL;
      for (const [a, b] of vej.stykker(f, 1)) {
        pindMellem(this.markører, i, a, b, R_TRIN * S * 0.7);
        this.markører.setColorAt(i++, HUL_FARVE);
      }
      if (this.fejl) {
        // Det forkerte stykke vokser ind fra streng II: en stor base er for lang, en lille for kort
        const fe = STOR[this.fejl.base] ? STOR_ANDEL : 1 - STOR_ANDEL;
        for (const [a, b] of vej.stykker(1 - fe, 1)) {
          pindMellem(this.markører, i, a, b, R_TRIN * S * 1.15);
          this.markører.setColorAt(i++, FEJL_FARVE);
        }
      }
    }
    this.markører.count = i;
    this.markører.instanceMatrix.needsUpdate = true;
    this.markører.instanceColor.needsUpdate = true;
  }

  // Det trin, en stråle fra kameraet (i verdens koordinater) rammer nærmest, eller -1. Kun trin med begge baser.
  trinVed(stråle) {
    if (!this.stige || !this.gruppe.visible) return -1;
    this.gruppe.updateMatrixWorld();
    let bedst = -1;
    let min = TRYK_AFSTAND * this.gruppe.getWorldScale(tP).x;
    min *= min;
    this.stige.trin.forEach((t, k) => {
      if (k >= this.bygget) return;
      this.gruppe.localToWorld(iVerden(t.sukkerI, tP));
      this.gruppe.localToWorld(iVerden(t.sukkerII, tP2));
      const d = stråle.distanceSqToSegment(tP, tP2);
      if (d < min) {
        min = d;
        bedst = k;
      }
    });
    return bedst;
  }

  // Et punkt på trin k i verdens koordinater (skiltene i forløbet): f = 0 ved sukkeret i streng I, 1 ved streng II
  trinPunkt(k, f, ud = new THREE.Vector3()) {
    const t = this.stige?.trin[k];
    if (!t) return this.gruppe.localToWorld(ud.set(0, 0, 0));
    iVerden(t.sukkerI, ud).lerp(iVerden(t.sukkerII, tP2), f);
    return this.gruppe.localToWorld(ud);
  }

  // Lyser trin k op med bogstaverne ved siden af (k = -1 slukker)
  fremhæv(k) {
    this.valgt = k >= 0 && k < this.bygget ? k : -1;
    const t = this.stige?.trin[this.valgt];
    this.skilte.forEach((sp, s) => {
      sp.visible = Boolean(t);
      if (!t) return;
      const b = s === 0 ? t.base : t.partner;
      sp.material.map = bogstavTekstur(b);
      sp.material.needsUpdate = true;
      // Lidt uden for rygraden, på linjen fra midten gennem sukkeret
      const sukker = iVerden(s === 0 ? t.sukkerI : t.sukkerII, tP);
      const m = iVerden(t.midt, tP2);
      sp.position.copy(sukker).sub(m).multiplyScalar(1.45).add(m);
    });
    this.byggMarkører();
  }

  visForkert(base) {
    this.fejl = { base, tid: 0 };
    this.byggMarkører();
  }

  // Kaldes hvert billede: hullet blinker blødt, og det røde stykke forsvinder igen
  opdater(dt, tid) {
    if (this.fejl) {
      this.fejl.tid += dt;
      if (this.fejl.tid > FEJL_TID) {
        this.fejl = null;
        this.byggMarkører();
      }
    }
    const puls = ROLIG ? 0.7 : 0.55 + 0.35 * Math.sin(tid * 4);
    this.markørMat.opacity = (this.fejl ? 0.95 : this.valgt >= 0 ? 0.3 + 0.12 * puls : puls * Math.max(0.35, this.blanding)) * this.synlighed;
    for (const sp of this.skilte) sp.material.opacity = this.synlighed;
  }

  // Stigens halve højde i enheder (til kameraet)
  halvHøjde() {
    return ((this.sekvens.length - 1) * SKRIDT * S) / 2 + 10 * S;
  }

  // blanding: 0 = kun atomerne, 1 = kun stigen. Imellem toner de over i hinanden.
  sætBlanding(b) {
    this.blanding = THREE.MathUtils.clamp(b, 0, 1);
    const syn = this.synlighed;
    const nær = (1 - this.blanding) * syn;
    const fjern = this.blanding * syn;
    this.nær.visible = nær > 0.01;
    this.fjern.visible = fjern > 0.01;
    for (const m of [this.atomMat, this.pindMat, this.stregMat]) {
      m.opacity = nær;
      m.transparent = nær < 0.99;
      m.depthWrite = nær > 0.5;
    }
    for (const m of [this.trinMat, ...this.båndMat]) {
      m.opacity = fjern;
      m.transparent = fjern < 0.99;
      m.depthWrite = fjern > 0.5;
    }
  }

  // Hele stigen tones ind og ud (overgangen til kromosomet)
  sætSynlighed(a) {
    this.synlighed = a;
    this.gruppe.visible = a > 0.005;
    this.sætBlanding(this.blanding);
  }
}
