// Liv L2, fra opskrift til protein, i 3D. Alt er tegnet forenklet (se "Ærligt talt" i index.html):
// - 'aflæs': RNA-polymerasen (en violet sky) åbner et stykke af DNA'et og bygger en RNA-kopi af genet.
//   Polymerasen står stille i midten, og DNA'et glider igennem den (det er det samme som at den kører hen ad det).
//   Den grå del af DNA'et er uden for den del af genet, der bliver til protein.
// - 'ud': DNA'et og polymerasen toner ud, RNA'et toner ind mellem ribosomets to dele.
// - 'oversæt': Ribosomet læser tre bogstaver ad gangen. En budbringer (tRNA) med den rigtige aminosyre kommer ind på
//   pladsen til højre (A), kæden flytter over på den, og RNA'et rykker et ord til venstre. Den tomme budbringer
//   flyver væk. Kæden vokser ud af toppen af ribosomet.
// - 'fold': Ved stop slipper ribosomet kæden, og den folder sig til β-kædens målte form (js/liv/haemoglobin.js). Det første M
//   falder af. Kun HBB bliver foldet (begge kaldere giver HBB).
// - 'færdig': De tre andre kæder i hæmoglobin kommer til (samlet, 0-1), og molekylet drejer langsomt.
// - 'ret': "Skift et bogstav": begyndelsen af RNA'et ligger stille, og kæden står over den, én perle pr. ord.
// - 'ord', 'vokser' og så 'fold' og 'færdig' (enkel = true): forløbet "Hvad står der i opskriften?" (js/liv-ordene.js).
//   DNA'et (begge sider, lige ud, med bogstaverne på den side, man læser) og kæden over det, én perle pr. ord, der er
//   læst. Ingen RNA, ribosom eller budbringere. "Læs resten" (læsResten): kæden vokser til hele længden og folder sig.
// - 'kopi': turen "Kopien" og "Leg frit: Kopien" (js/liv-kopien.js, L3). Stigen med 12 trin lige ud, en lynlås, der
//   lyner den op (z), og de to halvdele, der får hver sin nye side. Gamle sider har den mørke rygrad, nye en lysere.
//   js/liv-kopien.js ejer tilstanden (kopiInfo) og ændrer den. Tegningen viser den hvert billede.
// fart (sættes af js/liv-protein.js fra tidsknappen): 0 = pause, 1 = normal, 4 = hurtigere.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { hindeMateriale } from './celle.js';
import { lavRibosom, lavBudbringer, vådtMateriale } from './ribosom.js';
import { Baand, Foldning, lavKvartet, FARVE_BETA, SKALA } from './haemoglobin.js';
import { BASE_FARVE } from './stige.js';
import { U_FARVE } from './kodehjul.js';
import { KODE, STOP, AMINOSYRER, SLAGS, tilRNA, kodoner, aminosyre } from '../data/liv/kode.js';

const D = 0.9; // afstand mellem to bogstaver
const R_RYG = 0.24; // rygradens kugler
const R_BASE = 0.17;
const L_BASE = 0.8;
const R_PERLE = 0.42; // aminosyrerne
const VINDUE = 20; // så mange bogstaver til hver side tegnes
const MAKS_DNA = 2 * (2 * VINDUE + 2);
const MAKS_RNA = 2 * VINDUE + 50;
const MAKS_AA = 160;
const HYBRID = 8; // så mange bogstaver af RNA'et sidder på DNA'et inde i polymerasen
const PR_OMGANG = 10.5;
const LYS = 0.72; // basernes farver dæmpes, så gløden ikke gør dem hvide
const GRÅ = new THREE.Color(0.32, 0.35, 0.45); // DNA uden for den kodende del
const RYG_DNA = new THREE.Color(0.25, 0.3, 0.55);
const RYG_RNA = new THREE.Color(0.55, 0.3, 0.5);
const KÆDE_PIND = new THREE.Color(0.3, 0.28, 0.44); // pindene mellem byggestenene er mørke, ellers gør gløden dem hvide
// Budbringernes arme mødes inde i ribosomet, hvor kæden bliver bygget: TOP i ribosom.js, drejet BUD_DREJ til hver sin side.
// Hænger sammen med TUNNEL i billeder/liv/lav_ribosom.py
const BUD_DREJ = 0.4645;
const A_TOP = new THREE.Vector3(0.45, 4.9, -1.8); // aminosyren på budbringeren i A-pladsen
const P_TOP = new THREE.Vector3(-0.45, 4.9, -1.8);
const STI_START = [[-0.35, 5.75, -1.65], [-0.5, 6.6, -1.4], [-0.6, 7.45, -1.2], [-0.6, 8.35, -1.1], [-0.6, 9.25, -1.0]]; // tunnelen op gennem ribosomet
const KÆDE_MIDT = new THREE.Vector3(-1.5, 12.8, -0.6);
const FOLD_MIDT = new THREE.Vector3(0, 7.5, 0);
const ANTAL_FOLDET = 146; // β-kæden uden det første M
const FOLD_TID = 5; // sekunder
const SAML = [1, 3]; // de tre andre kæder: ventetid og varighed i sekunder
const R_FOLDET = 0.25; // byggestenene er lidt mindre i den foldede kæde, så båndet kan ses
// Forløbet ('ord'): DNA'ets to sider lige ud, bogstaverne over den side, man læser, og kæden over dem
const ORD_RYG_I = 0; // rygraden på den side, der bliver læst
const ORD_RYG_II = -2.1; // den anden side
const ORD_BOGSTAV = 0.9;
const ORD_PERLE = 3.0;
const ORD_NAVN = 4.15;
const ORD_EKSTRA = 2; // grå ord efter de læste, så det ligner et stykke af en længere opskrift
const ORD_RÆKKE = 7.6; // afstanden mellem de to rækker, når 3D-vinduet er smalt (smal)
const ORD_HUL = 0.5; // ekstra plads mellem to ord, så man kan se, at der står tre bogstaver i hvert
// Kopien ('kopi'): trin k står i x = (k - 5,5) · KOPI_D. Lukket står side I i y = KOPI_Y og side II i -KOPI_Y, og baserne
// peger ind mod midten. Et åbent trin er rykket KOPI_DEL op og ned, og den nye side står 2 · KOPI_Y fra den gamle.
const KOPI_D = 1.0;
const KOPI_Y = 1.05;
const KOPI_DEL = 2.6;
const KOPI_BOGSTAV = 0.8; // bogstaverne uden for rygraden
const KOPI_BRED = 1.5; // så mange trin tager det et trin at åbne helt (lynlåsen er en blød gaffel)
export const KOPI_LUK = 12 + KOPI_BRED; // z, når alle 12 trin er helt åbne
const KOPI_SKILT_Y = 5.8; // skiltet går lige fri af bogstaverne, når stigen er helt åben
const GAMMEL_RYG = new THREE.Color(0.16, 0.2, 0.5); // de gamle sider er mørkeblå
const NY_RYG = new THREE.Color(0.27, 0.42, 0.68); // de nye sider er lysere (ikke mere, ellers gør gløden dem hvide)
const LYNLÅS_FORAN = 1.0; // lynlåsen står så langt foran det trin, der lige er begyndt at åbne
const kopiX = (k) => (k - 5.5) * KOPI_D;
const kopiÅben = (z, k) => glat(Math.min(1, Math.max(0, (z - k) / KOPI_BRED)));
// x for bogstav n af nMax i 'ord' (midten af rækken i x = 0)
const ordX = (n, nMax) => (n - (nMax - 1) / 2) * D + (Math.floor(n / 3) - (nMax / 3 - 1) / 2) * ORD_HUL;
const VOKS_MIDT = new THREE.Vector3(0, 9.5, 0); // kæden vokser ud mod det her punkt, før den folder sig
const VOKS_TID = 3; // sekunder
const BYGGESTEN = new THREE.Color('#b9a2ff').multiplyScalar(0.8); // alle perler har samme farve i forløbet
const ÆNDRET = new THREE.Color('#ff8a3d').multiplyScalar(0.9); // en byggesten, der er blevet en anden

const BOGSTAV_FARVE = { ...BASE_FARVE, U: U_FARVE };
const FARVE = {};
for (const [b, f] of Object.entries({ ...BASE_FARVE, U: U_FARVE })) FARVE[b] = new THREE.Color(f).multiplyScalar(LYS);
const AA_FARVE = {};
for (const [aa, a] of Object.entries(AMINOSYRER)) AA_FARVE[aa] = new THREE.Color(SLAGS[a.slags].farve).multiplyScalar(0.8);
const PARTNER_RNA = { A: 'U', U: 'A', G: 'C', C: 'G' };

const glat = (t) => {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const tM = new THREE.Matrix4();
const tQ = new THREE.Quaternion();
const tS = new THREE.Vector3();
const tA = new THREE.Vector3();
const tB = new THREE.Vector3();
const tD = new THREE.Vector3();
const tP = new THREE.Vector3(); // kun til pindMellem: Med tA blev den, der kaldte, ved med at regne fra pindens midte (rygraden gik uden om kuglerne)
const OP = new THREE.Vector3(0, 1, 0);

function instanser(geo, mat, antal) {
  const m = new THREE.InstancedMesh(geo, mat, antal);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0;
  m.frustumCulled = false;
  return m;
}
function pindMellem(mesh, i, a, b, r) {
  tD.subVectors(b, a);
  const l = tD.length();
  tQ.setFromUnitVectors(OP, tD.divideScalar(l || 1));
  tM.compose(tP.addVectors(a, b).multiplyScalar(0.5), tQ, tS.set(r, l, r));
  mesh.setMatrixAt(i, tM);
}
function kugleVed(mesh, i, p, r) {
  tM.compose(p, tQ.identity(), tS.set(r, r, r));
  mesh.setMatrixAt(i, tM);
}
function færdig(...meshes) {
  for (const m of meshes) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

// En lille tilfældighed, der giver det samme hver gang (så kæden og foldningen ser ens ud)
function frø(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Bogstaver som små skilte (kanvas). Én tekstur pr. tegn, to materialer (lys og svag). base: bogstavet har basens farve (A, T, G, C og U), og 'rna' gør de svage lysere.
// Aminosyrernes bogstaver er de samme tegn (A er også alanin) og er derfor grå. Ingen af dem er hvide: Hvidt gløder til en tåge.
const SKRIFT = '#c4cee6';
const skilte = {};
function skiltMat(tegn, lys, base = false) {
  const nøgle = `${tegn}|${lys}|${base}`;
  if (skilte[nøgle]) return skilte[nøgle];
  const bred = tegn.length > 1;
  const lang = tegn.length > 4; // navnet på en byggesten, fx "histidin"
  const c = document.createElement('canvas');
  c.width = lang ? 640 : bred ? 256 : 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.scale(2, 2); // målene herunder er i halve punkter
  g.font = `800 ${lang ? 40 : bred ? 38 : 46}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 8;
  g.strokeStyle = 'rgba(6, 10, 26, 0.9)';
  g.strokeText(tegn, c.width / 4, 34);
  g.fillStyle = tegn === 'STOP' ? '#ff6b6b' : base ? BOGSTAV_FARVE[tegn] : SKRIFT;
  g.fillText(tegn, c.width / 4, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false });
  m.userData.fuld = lys ? 1 : base === 'rna' ? 0.85 : 0.6;
  skilte[nøgle] = m;
  return m;
}

// Skiltet i kopien (fra trin 3 i turen og i "Leg frit"): to linjer på ét kanvas. kort: kun den første linje (turen
// indtil Så i trin 4, for den anden linje er svaret på gættet "Hvor tit slipper en fejl igennem?", stilguiden B13)
function lavKopiSkilt(kort = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = kort ? 126 : 196;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(10, 16, 40, 0.82)';
  g.strokeStyle = 'rgba(200, 104, 44, 0.9)';
  g.lineWidth = 5;
  g.beginPath();
  if (g.roundRect) g.roundRect(6, 6, c.width - 12, c.height - 12, 34);
  else g.rect(6, 6, c.width - 12, c.height - 12);
  g.fill();
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = SKRIFT;
  g.font = '700 56px system-ui, sans-serif';
  g.fillText('Her: ca. 1 fejl pr. 30 bogstaver.', c.width / 2, kort ? c.height / 2 : 66);
  if (!kort) {
    g.fillStyle = '#e0b08c';
    g.fillText('I dig: under 1 pr. milliard.', c.width / 2, 136);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false });
  m.userData.højde = 1.6 * (c.height / 196); // samme skrift i begge
  return m;
}

export class ProteinTegning {
  constructor() {
    this.gruppe = new THREE.Group();
    this.indhold = new THREE.Group();
    this.gruppe.add(this.indhold);
    this.synlighed = 1;
    this.radius = 14;
    const kugle = new THREE.SphereGeometry(1, LAV_KVALITET ? 8 : 12, LAV_KVALITET ? 6 : 8);
    const cyl = new THREE.CylinderGeometry(1, 1, 1, LAV_KVALITET ? 5 : 8, 1);
    const mat = () => new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05, transparent: true });
    this.dnaMat = mat();
    this.rnaMat = vådtMateriale();
    this.kædeMat = vådtMateriale();
    this.dnaKugler = instanser(kugle, this.dnaMat, MAKS_DNA);
    this.dnaPinde = instanser(cyl, this.dnaMat, MAKS_DNA * 2);
    this.rnaKugler = instanser(kugle, this.rnaMat, MAKS_RNA);
    this.rnaPinde = instanser(cyl, this.rnaMat, MAKS_RNA * 2);
    this.perler = instanser(new THREE.SphereGeometry(1, LAV_KVALITET ? 10 : 16, LAV_KVALITET ? 8 : 12), this.kædeMat, MAKS_AA);
    this.kædePinde = instanser(cyl, this.kædeMat, MAKS_AA);
    for (const m of [this.dnaKugler, this.dnaPinde, this.rnaKugler, this.rnaPinde, this.perler, this.kædePinde]) {
      for (let i = 0; i < m.instanceMatrix.count; i++) m.setColorAt(i, GRÅ);
    }
    this.polymerase = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), hindeMateriale(0xc59cff, 1.3));
    this.polymerase.scale.set(5.6, 3.1, 3.1);
    this.polymerase.position.set(-3.1, 0.4, 0);
    this.ribosom = lavRibosom();
    this.bånd = null; // ryggen i den foldede kæde og de tre andre kæder (laves i lavHæm, når en kæde skal bygges)
    this.kvartet = null;
    this.budbringere = [0, 1, 2].map(() => lavBudbringer(D, R_BASE, R_PERLE)); // P-pladsen (flyver væk fra E), A-pladsen og starten
    // Kopien: to ringe (hullet, hvor et bogstav skal sættes, og en fejl), lynlåsen og skiltet med fejlene
    const ringGeo = new THREE.TorusGeometry(1, 0.06, 8, LAV_KVALITET ? 32 : 48);
    this.kopiRinge = [0x5fe3ff, 0xff8a3d].map((f) => {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: f, transparent: true, depthTest: false }));
      m.renderOrder = 6;
      m.visible = false;
      return m;
    });
    this.lynlås = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), hindeMateriale(0xc59cff, 1.4));
    this.lynlås.scale.set(0.85, 1.3, 0.85);
    this.lynlås.visible = false;
    this.kopiSkiltMat = { hel: lavKopiSkilt(), kort: lavKopiSkilt(true) };
    this.kopiSkilt = new THREE.Sprite(this.kopiSkiltMat.hel);
    this.kopiSkilt.renderOrder = 5;
    this.kopiSkilt.scale.set(8.4, 1.6, 1);
    this.kopiSkilt.visible = false;
    this.tid = 0;
    this.skiltPulje = [];
    this.indhold.add(this.dnaKugler, this.dnaPinde, this.rnaKugler, this.rnaPinde, this.perler, this.kædePinde,
      this.polymerase, this.ribosom.gruppe, ...this.budbringere.map((b) => b.gruppe), ...this.kopiRinge, this.lynlås, this.kopiSkilt);
    this.lavSti();
    this.fart = 1;
    this.påSkift = null; // kaldes, når tilstanden, ordet eller kæden skifter
    this.flyt = new THREE.Vector2(); // plads til kodehjulet (sættes af js/liv-protein.js)
    this.tøm();
  }

  // ---------- Tilstandene ----------
  tøm() {
    this.tilstand = 'tom';
    this.dna = '';
    this.rna = '';
    this.kæde = '';
    this.manuel = false;
    this.godkendt = new Set();
    this.venter = false;
    this.p = 0;
    this.t = 0;
    this.s = 0;
    this.foldning = null;
    this.k = 0;
    this.u = 0;
    this.f = 3;
    this.ret = null;
    this.enkel = false;
    this.ordInfo = null;
    this.kopiInfo = null;
    for (const b of this.budbringere) this.skjulBudbringer(b);
    this.tegn();
  }

  // Aflæsningen af et gen (DNA, streng I) fra starten
  startAflæs(dna) {
    this.tøm();
    this.sætGen(dna);
    this.lavHæm();
    this.ribosom.hent(() => this.tilstand !== 'tom');
    this.tilstand = 'aflæs';
    this.tegn();
  }

  // Ribosomet med RNA'et fra genet. manuel: venter på godkend() ved hvert ord ("Læs selv").
  startOversæt(dna, { manuel = false } = {}) {
    this.tøm();
    this.sætGen(dna);
    this.manuel = manuel;
    this.lavHæm();
    this.ribosom.hent(() => this.tilstand !== 'tom');
    this.tilstand = 'oversæt';
    this.k = 0;
    this.u = 0;
    this.tegn();
  }

  // "Skift et bogstav": RNA'et og kæden ligger stille. dna: stykket (fx 30 bogstaver), original: genet, valgt: kodonet
  visRet(dna, original, valgt = -1) {
    if (this.tilstand !== 'ret') {
      this.tøm();
      this.tilstand = 'ret';
    }
    this.sætGen(dna);
    this.ret = { original, valgt, ekstra: 1 };
    this.tegn();
  }

  // Forløbet "Hvad står der i opskriften?": DNA'et (begge sider) og kæden for de læste ord. dna: stykket (30 bogstaver),
  // original: som i genet, læst: så mange ord har en perle, lys: ordet, der lyser (-1: ingen), plads: bogstavet i det, der
  // er valgt (-1: ingen), navn: ordet, hvis byggesten får sit navn over perlen (-1: intet navn)
  visOrd(dna, original, { læst = 0, lys = -1, plads = -1, navn = -1 } = {}) {
    if (this.tilstand !== 'ord') {
      this.tøm();
      this.tilstand = 'ord';
    }
    this.enkel = true;
    this.sætGen(dna);
    this.ordInfo = { original, læst, lys, plads, navn };
    this.tegn();
  }

  // Kopien (js/liv-kopien.js): info er et objekt, som delen selv ændrer undervejs: { dna (side I, 12 bogstaver),
  // z (lynlåsen, 0 = lukket, KOPI_LUK = helt åben), ny: [halvdel 0 (får ny side II), halvdel 1 (får ny side I)], hver en
  // liste med 12 pladser (null eller { base, v }, hvor v 0-1 er, hvor langt bogstavet er kommet på), hul: { h, k } (ringen,
  // hvor et bogstav skal sættes), fejl: { h, k } (den orange ring), lynlås (vises håndtaget?), skilt (vises skiltet?), skiltNede (står det under stigen?) }
  visKopi(info) {
    if (this.tilstand !== 'kopi') {
      this.tøm();
      this.tilstand = 'kopi';
    }
    this.kopiInfo = info;
    this.dna = info.dna;
    this.tegn();
  }

  // Hvor de fire sider står ved trin k, når stigen er åbnet a (0-1): [gammel I, gammel II, ny i halvdel 0, ny i halvdel 1]
  kopiY(a) {
    const yI = KOPI_Y + KOPI_DEL * a;
    const yII = -KOPI_Y - KOPI_DEL * a;
    return [yI, yII, yI - 2 * KOPI_Y, yII + 2 * KOPI_Y];
  }

  // Midten af parret med den nye base på plads k i halvdel h (lokale koordinater)
  kopiMidt(h, k, ud = new THREE.Vector3()) {
    const [yI, yII, y0, y1] = this.kopiY(kopiÅben(this.kopiInfo?.z ?? 0, k));
    return ud.set(kopiX(k), h === 0 ? (yI + y0) / 2 : (yII + y1) / 2, 0);
  }

  // Parret (en ny base og den gamle over for den), en stråle rammer i 'kopi', eller null
  kopiVed(stråle) {
    const info = this.kopiInfo;
    if (this.tilstand !== 'kopi' || !info) return null;
    let bedst = null;
    let afstand = 1.3 * this.gruppe.scale.x;
    for (let h = 0; h < 2; h++) {
      for (let k = 0; k < info.ny[h].length; k++) {
        if (!info.ny[h][k] || info.ny[h][k].v < 0.5) continue;
        const d = stråle.distanceToPoint(this.indhold.localToWorld(this.kopiMidt(h, k, tA)));
        if (d < afstand) {
          afstand = d;
          bedst = { h, k };
        }
      }
    }
    return bedst;
  }

  // Midten af et par i verdens koordinater (til tests)
  kopiPunkt(h, k, ud = new THREE.Vector3()) {
    return this.indhold.localToWorld(this.kopiMidt(h, k, ud));
  }

  // Lynlåsens håndtag: lokalt x for z, og z for et punkt i verden (når man trækker i den)
  lynlåsX(z) {
    return kopiX(Math.min(12, z)) - LYNLÅS_FORAN;
  }
  lynlåsPunkt(ud = new THREE.Vector3()) {
    return this.indhold.localToWorld(ud.set(this.lynlåsX(this.kopiInfo?.z ?? 0), 0, 0));
  }
  zVed(punkt) {
    const p = this.indhold.worldToLocal(tB.copy(punkt));
    return (p.x + LYNLÅS_FORAN) / KOPI_D + 5.5;
  }

  // "Læs resten": kæden vokser fra de læste ord til hele proteinet (fx 147 byggesten) og folder sig bagefter
  læsResten(protein) {
    if (this.tilstand !== 'ord') return;
    this.lavHæm();
    this.kæde = protein;
    this.t = 0;
    this.voksFra = this.ordPerler().length;
    this.foldFra = this.ordPerler(this.ord.length); // rækken fyldes først
    // Resten vokser ud fra enden af rækken mod VOKS_MIDT (samme kurve hver gang)
    const r = frø(23);
    const ret = new THREE.Vector3(0.3, 1, 0.2).normalize();
    const p = this.foldFra.at(-1).clone();
    while (this.foldFra.length < protein.length) {
      ret.x += (r() - 0.5) * 0.9;
      ret.y += (r() - 0.5) * 0.9;
      ret.z += (r() - 0.5) * 0.9;
      tD.subVectors(VOKS_MIDT, p);
      if (tD.length() > 4.8) ret.addScaledVector(tD.normalize(), 0.45);
      ret.normalize();
      p.addScaledVector(ret, 0.88);
      this.foldFra.push(p.clone());
    }
    this.foldning = new Foldning(this.foldFra, FOLD_MIDT);
    this.tilstand = 'vokser';
    this.skift();
  }

  // Perlernes pladser i 'ord' (én over hvert ord, der er læst, til første stop)
  ordPerler(antal = this.ordInfo?.læst ?? 0) {
    const ud = [];
    for (let i = 0; i < Math.min(antal, this.ord.length); i++) {
      if (KODE[this.ord[i]] === STOP) break;
      const [x, dy] = this.ordSted(3 * i + 1);
      ud.push(new THREE.Vector3(x, ORD_PERLE + dy, 0));
    }
    return ud;
  }

  // Så mange bogstaver tegnes i 'ord' (de grå ord efter genet kun på én række)
  get ordAntal() {
    return this.dna.length + (this.smal ? 0 : 3 * ORD_EKSTRA);
  }

  // Hvor bogstav n står i 'ord': [x, rækkens y]. smal (sættes af js/liv-ordene.js): to rækker med 5 ord hver, så
  // bogstaverne kan læses og rammes på tablet på højkant
  ordSted(n) {
    if (!this.smal) return [ordX(n, this.ordAntal), 0];
    const pr = this.dna.length / 2;
    const r = Math.floor(n / pr);
    return [ordX(n - r * pr, pr), (0.5 - r) * ORD_RÆKKE];
  }

  // Ordet (0-baseret), en stråle rammer i 'ord' (bogstaverne eller stigen under dem), eller -1
  ordVed(stråle) {
    if (this.tilstand !== 'ord') return -1;
    let bedst = -1;
    let afstand = 1.6 * this.gruppe.scale.x;
    for (let i = 0; i < this.ord.length; i++) {
      for (const y of [ORD_BOGSTAV, (ORD_RYG_I + ORD_RYG_II) / 2]) {
        const d = stråle.distanceToPoint(this.ordPunkt(i, tA, y));
        if (d < afstand) {
          afstand = d;
          bedst = i;
        }
      }
    }
    return bedst;
  }

  // Punktet midt på ord i i verdens koordinater (til tryk og tests)
  ordPunkt(i, ud = new THREE.Vector3(), y = ORD_BOGSTAV) {
    const [x, dy] = this.ordSted(3 * i + 1);
    ud.set(x, y + dy, 0);
    return this.indhold.localToWorld(ud);
  }

  sætGen(dna) {
    this.dna = dna;
    this.rna = tilRNA(dna);
    this.ord = kodoner(this.rna);
  }

  // Godkender ordet, ribosomet venter på ("Læs selv")
  godkend() {
    if (!this.venter) return;
    this.godkendt.add(this.k);
    this.venter = false;
  }

  // Ordet i A-pladsen (eller P-pladsen ved starten), som ribosomet læser lige nu
  get ordNu() {
    return this.tilstand === 'oversæt' ? this.ord[this.k] ?? null : null;
  }

  skift() {
    this.påSkift?.(this.tilstand);
  }

  // ---------- Tiden ----------
  opdater(dt) {
    this.dt = dt;
    this.tid += dt;
    const d = dt * this.fart;
    if (this.tilstand === 'aflæs') this.kørAflæs(d);
    else if (this.tilstand === 'ud') this.kørUd(d);
    else if (this.tilstand === 'oversæt') this.kørOversæt(d);
    else if (this.tilstand === 'fold') this.kørFold(d);
    else if (this.tilstand === 'vokser') this.kørVokser(d);
    else if (this.tilstand === 'færdig') {
      this.indhold.rotation.y += ROLIG ? 0 : d * 0.15;
      this.s = ROLIG ? 1 : Math.min(1, this.s + d / (SAML[0] + SAML[1]));
    }
    this.ribosom.opdater(dt, ['ud', 'oversæt'].includes(this.tilstand), this.tilstand === 'oversæt' || this.tilstand === 'fold');
    if (this.tilstand !== 'tom') this.tegn();
  }

  kørAflæs(d) {
    const L = this.rna.length;
    const v = this.p < 30 ? 5 : Math.min(45, 5 + (this.p - 30) * 0.6); // de første 10 ord langsomt, så hurtigere
    this.p = Math.min(L, this.p + v * d);
    if (this.p >= L) {
      this.tilstand = 'ud';
      this.t = 0;
      this.skift();
    }
  }

  kørUd(d) {
    this.t = Math.min(1, this.t + d / 2.6);
    if (this.t >= 1) {
      this.tilstand = 'oversæt';
      this.k = 0;
      this.u = 0;
      this.skift();
    }
  }

  // Et ord pr. omgang. De første 10 langsomt, så hurtigere.
  omgangTid() {
    return this.k < 10 ? 1.7 : Math.max(0.24, 1.7 - (this.k - 10) * 0.07);
  }

  kørOversæt(d) {
    if (this.u === 0) {
      if (this.ord[this.k] == null || KODE[this.ord[this.k]] === STOP) {
        this.tilstand = 'fold';
        this.t = 0;
        this.foldning = new Foldning(this.kædePladser(), FOLD_MIDT);
        this.skift();
        return;
      }
      if (this.manuel && !this.godkendt.has(this.k)) {
        if (!this.venter) {
          this.venter = true;
          this.skift();
        }
        return;
      }
    }
    const førBinding = this.u < 0.42;
    this.u = Math.min(1, this.u + d / this.omgangTid());
    if (this.k === 0) {
      // Starten: budbringeren med methionin kommer ind på P-pladsen
      if (this.u >= 1) {
        this.kæde = KODE[this.ord[0]];
        this.k = 1;
        this.u = 0;
        this.skift();
      }
      return;
    }
    if (førBinding && this.u >= 0.42) {
      this.kæde += KODE[this.ord[this.k]];
      this.skift();
    }
    if (this.u >= 1) {
      this.k++;
      this.u = 0;
      this.skift();
    }
  }

  kørVokser(d) {
    this.t = Math.min(1, this.t + d / VOKS_TID);
    if (this.t >= 1) {
      this.tilstand = 'fold';
      this.t = 0;
      this.skift();
    }
  }

  // Så mange perler er fremme, mens kæden vokser (rækken fyldes først, så resten)
  get vokset() {
    const t = this.t;
    return Math.round(this.voksFra + (this.kæde.length - this.voksFra) * t * t);
  }

  kørFold(d) {
    this.t = Math.min(1, this.t + d / FOLD_TID);
    if (this.t >= 1) {
      this.tilstand = 'færdig';
      this.skift();
    }
  }

  // Hvor langt kæden er nået (til tests og panelet)
  get antal() {
    return this.kæde.length;
  }

  // ---------- Kæden ----------
  // Stien, kæden vokser ud ad: alder 0 er A-pladsen, 1 er P-pladsen, så tunnelen og en løs kurve over ribosomet
  lavSti() {
    const r = frø(7);
    const sti = [A_TOP.clone(), P_TOP.clone(), ...STI_START.map((p) => new THREE.Vector3(...p))];
    const ret = new THREE.Vector3(-0.3, 1, 0.25).normalize();
    const p = sti.at(-1).clone();
    while (sti.length < MAKS_AA + 4) {
      ret.x += (r() - 0.5) * 0.9;
      ret.y += (r() - 0.5) * 0.9;
      ret.z += (r() - 0.5) * 0.9;
      tD.subVectors(KÆDE_MIDT, p);
      if (tD.length() > 3.6) ret.addScaledVector(tD.normalize(), 0.4);
      if (p.y < 10) ret.y += 0.4;
      ret.normalize();
      p.addScaledVector(ret, 0.88);
      sti.push(p.clone());
    }
    this.sti = sti;
  }

  // Båndet og de tre andre kæder laves, når man trykker på noget, der bygger en kæde (ikke, når Liv åbnes)
  lavHæm() {
    if (this.kvartet) return;
    this.båndMat = vådtMateriale();
    this.bånd = new Baand(ANTAL_FOLDET, this.båndMat);
    this.kvartet = lavKvartet();
    this.kvartet.gruppe.position.copy(FOLD_MIDT);
    this.indhold.add(this.bånd.mesh, this.kvartet.gruppe);
  }

  // Hvor langt de tre andre kæder er kommet (0-1)
  get samlet() {
    return THREE.MathUtils.clamp((this.s * (SAML[0] + SAML[1]) - SAML[0]) / SAML[1], 0, 1);
  }

  // Til tests (i Å): afstanden mellem naboerne på ryggen, hvor langt den er fra den målte form, og hvad der er fremme
  hæmTal() {
    const f = this.foldning;
    if (!f) return null;
    const nabo = f.P.slice(2).map((p, i) => p.distanceTo(f.P[i + 1]) / SKALA);
    return {
      samlet: this.samlet, klippet: f.klippet(this.tilstand === 'fold' ? this.t : 1), kæderne: this.kvartet.gruppe.visible, bånd: this.bånd.mesh.visible,
      nabo: [Math.min(...nabo), Math.max(...nabo)], skævt: Math.max(...f.P.slice(1).map((p, i) => p.distanceTo(f.N[i + 1]))) / SKALA,
      bredde: Math.max(...f.P.map((p) => p.distanceTo(FOLD_MIDT))),
    };
  }

  // Den foldede kæde: kuglerne (giver antallet) og båndet gennem ryggen
  tegnFoldet(enkel) {
    const f = this.foldning;
    const t = this.tilstand === 'fold' ? this.t : 1;
    if (f.tegnet !== t) {
      f.tegnet = t;
      f.samlet = f.sæt(t);
      this.bånd.sæt(f.P.slice(1), f.fladt, glat((t - 0.1) / 0.5));
      this.båndMat.uniforms.uFarve.value.lerpColors(KÆDE_PIND, FARVE_BETA, glat((t - 0.1) / 0.5));
    }
    // Når de tre andre kommer til, glider kæden hen på sin plads i molekylet
    tD.copy(f.centrum).multiplyScalar(glat(this.samlet));
    this.bånd.mesh.position.copy(tD);
    const r = R_PERLE + (R_FOLDET - R_PERLE) * f.samlet;
    const af = f.klippet(t);
    for (let i = 0; i < f.antal; i++) {
      kugleVed(this.perler, i, tA.addVectors(f.B[i], tD), i ? r : r * (1 - af));
      this.perler.setColorAt(i, enkel ? BYGGESTEN : AA_FARVE[this.kæde[i]]);
    }
    return f.antal;
  }

  // Punktet på stien ved en alder (med brøkdele)
  påSti(alder, ud) {
    const i = Math.floor(alder);
    const a = this.sti[Math.min(i, this.sti.length - 1)];
    const b = this.sti[Math.min(i + 1, this.sti.length - 1)];
    return ud.lerpVectors(a, b, alder - i);
  }

  // Alderen af den nyeste perle i kæden (0 = A-pladsen, 1 = P-pladsen)
  nyesteAlder() {
    if (this.k === 0 || this.u < 0.42) return 1;
    if (this.u < 0.55) return 0;
    return glat((this.u - 0.55) / 0.4);
  }

  kædePladser() {
    const n = this.kæde.length;
    const a0 = this.nyesteAlder();
    const ud = [];
    for (let m = 0; m < n; m++) ud[n - 1 - m] = this.påSti(a0 + m, new THREE.Vector3());
    return ud;
  }

  // ---------- Tegningen ----------
  tegn() {
    let nd = 0, ndp = 0, nr = 0, nrp = 0, np = 0, nkp = 0;
    const skilte = [];
    const s = this.tilstand;
    const dnaA = s === 'aflæs' ? 1 : s === 'ud' ? 1 - glat(this.t * 2) : 0;
    const polA = dnaA;
    const enkel = this.enkel;
    const riboA = enkel ? 0 : s === 'oversæt' ? 1 : s === 'ud' ? glat(this.t * 2 - 1) : s === 'fold' ? 1 - glat(this.t * 1.6) : 0;
    let rnaA = enkel ? 0 : s === 'aflæs' || s === 'oversæt' || s === 'ret' ? 1 : s === 'ud' ? Math.abs(1 - 2 * this.t) : s === 'fold' ? 1 - glat(this.t * 1.6) : 0;
    const kædeA = s === 'oversæt' || s === 'fold' || s === 'færdig' || s === 'ret' || s === 'ord' || s === 'vokser' ? 1 : 0;
    // I forløbet er DNA'et fremme, til kæden folder sig
    const ordA = !enkel ? 0 : s === 'ord' || s === 'vokser' ? 1 : s === 'fold' ? 1 - glat(this.t * 1.6) : 0;
    const iUd = s === 'ud' && this.t > 0.5; // anden halvdel: RNA'et ligger i ribosomet

    // DNA'et og RNA'et under aflæsningen
    if (s === 'aflæs' || (s === 'ud' && !iUd)) {
      const p = s === 'aflæs' ? this.p : this.rna.length;
      const L = this.rna.length;
      const ryg = [{ p: new THREE.Vector3(), n: -1e9 }, { p: new THREE.Vector3(), n: -1e9 }];
      for (let n = Math.ceil(p) - VINDUE; n <= p + VINDUE; n++) {
        const x = (n - p) * D;
        const åben = glat((n - p + 11) / 2.5) * (1 - glat((n - p - 1) / 2.5)); // boblen fra ca. -10 til +2
        const θ = (n * 2 * Math.PI) / PR_OMGANG;
        const iGen = n >= 0 && n < L;
        const bI = iGen ? this.dna[n] : 'ATGC'[(n * 7 + 3) & 3];
        const bII = { A: 'T', T: 'A', G: 'C', C: 'G' }[bI];
        for (const [streng, base, vinkel, åbenY] of [[0, bI, θ, 2.5], [1, bII, θ + Math.PI, -1.3]]) {
          const forrige = ryg[streng];
          const cy = 1.05 * Math.cos(vinkel), cz = 1.05 * Math.sin(vinkel);
          tA.set(x, cy + (åbenY - cy) * åben, cz * (1 - åben));
          tD.set(0, -cy, -cz).normalize().lerp(tB.set(0, streng === 0 ? -1 : 1, 0), åben).normalize();
          tB.copy(tA).addScaledVector(tD, L_BASE);
          kugleVed(this.dnaKugler, nd, tA, R_RYG);
          this.dnaKugler.setColorAt(nd++, RYG_DNA);
          pindMellem(this.dnaPinde, ndp, tA, tB, R_BASE);
          this.dnaPinde.setColorAt(ndp++, iGen ? FARVE[base] : GRÅ);
          if (forrige.n === n - 1) {
            pindMellem(this.dnaPinde, ndp, forrige.p, tA, R_BASE * 0.7);
            this.dnaPinde.setColorAt(ndp++, RYG_DNA);
          }
          forrige.p.copy(tA);
          forrige.n = n;
        }
      }
      // RNA'et: de nyeste sidder på DNA'et, de ældre hænger ud af polymerasen
      const nyeste = Math.floor(p) - 1;
      let før = null;
      for (let n = nyeste; n >= Math.max(0, nyeste - 2 * VINDUE - 30); n--) {
        const a = p - 1 - n;
        this.rnaPose(n, a, p, tA, tD);
        tB.copy(tA).addScaledVector(tD, L_BASE);
        kugleVed(this.rnaKugler, nr, tA, R_RYG);
        this.rnaKugler.setColorAt(nr++, RYG_RNA);
        pindMellem(this.rnaPinde, nrp, tA, tB, R_BASE);
        this.rnaPinde.setColorAt(nrp++, FARVE[this.rna[n]]);
        if (før) {
          pindMellem(this.rnaPinde, nrp, før, tA, R_BASE * 0.7);
          this.rnaPinde.setColorAt(nrp++, RYG_RNA);
        }
        før = (før ?? new THREE.Vector3()).copy(tA);
        if (a < HYBRID && s === 'aflæs') skilte.push([this.rna[n], tA.x, tA.y + 0.72, 0.3, true, 1, true]); // over RNA'et, i mellemrummet op til den anden side
        if (nr >= MAKS_RNA - 1) break;
      }
    }

    // Forløbet: DNA'et lige ud, begge sider, med bogstaverne over den side, der bliver læst
    if (enkel && ordA > 0) {
      const info = this.ordInfo;
      const nMax = this.ordAntal;
      const før = [null, null];
      for (let n = 0; n < nMax; n++) {
        const [x, dy] = this.ordSted(n);
        const ekstra = n >= this.dna.length;
        const b = ekstra ? 'ATGC'[(n * 5 + 1) & 3] : this.dna[n];
        const bII = { A: 'T', T: 'A', G: 'C', C: 'G' }[b];
        for (const [side, base, yR, yB] of [[0, b, ORD_RYG_I, ORD_RYG_I - 0.95], [1, bII, ORD_RYG_II, ORD_RYG_II + 0.95]]) {
          tA.set(x, yR + dy, 0);
          tB.set(x, yB + dy, 0);
          kugleVed(this.dnaKugler, nd, tA, R_RYG);
          this.dnaKugler.setColorAt(nd++, RYG_DNA);
          pindMellem(this.dnaPinde, ndp, tA, tB, R_BASE);
          this.dnaPinde.setColorAt(ndp++, ekstra ? GRÅ : FARVE[base]);
          if (før[side] && før[side].y === tA.y) { // ikke fra den ene række til den næste
            pindMellem(this.dnaPinde, ndp, før[side], tA, R_BASE * 0.7);
            this.dnaPinde.setColorAt(ndp++, RYG_DNA);
          }
          før[side] = (før[side] ?? new THREE.Vector3()).copy(tA);
        }
        if (!ekstra && s === 'ord') {
          const k = Math.floor(n / 3);
          const ændret = info.original[n] !== b;
          const valgt = k === info.lys && n % 3 === info.plads;
          skilte.push([b, x, ORD_BOGSTAV + dy, 0.3, k === info.lys || ændret, valgt ? 1.45 : 1, true]);
        }
      }
    }

    // RNA'et i ribosomet (og i "Skift et bogstav")
    if (!enkel && (s === 'oversæt' || iUd || s === 'fold' || s === 'ret')) {
      const ret = s === 'ret';
      let f = 3;
      if (s === 'oversæt' && this.k > 0) f = 3 * this.k + (this.u > 0.55 ? 3 * glat((this.u - 0.55) / 0.4) : 0);
      if (s === 'fold') f = 3 * this.k;
      const nMax = ret ? this.rna.length + 3 * this.ret.ekstra : this.rna.length;
      const fra = ret ? 0 : Math.max(0, Math.floor(f) - VINDUE);
      const til = ret ? nMax - 1 : Math.min(nMax - 1, Math.ceil(f) + VINDUE);
      let før = null;
      for (let n = fra; n <= til; n++) {
        const x = ret ? (n - (nMax - 1) / 2) * D : (n - f + 0.5) * D;
        const bølge = ret ? 0 : 0.5 * Math.sin(x * 0.3) * glat((Math.abs(x) - 6) / 5);
        tA.set(x, -0.6 + bølge, 0);
        tB.set(x, -0.6 + bølge + L_BASE, 0);
        const ekstra = n >= this.rna.length;
        const b = ekstra ? 'UCAG'[(n * 5 + 1) & 3] : this.rna[n];
        kugleVed(this.rnaKugler, nr, tA, R_RYG);
        this.rnaKugler.setColorAt(nr++, RYG_RNA);
        pindMellem(this.rnaPinde, nrp, tA, tB, R_BASE);
        this.rnaPinde.setColorAt(nrp++, ekstra ? GRÅ : FARVE[b]);
        if (før) {
          pindMellem(this.rnaPinde, nrp, før, tA, R_BASE * 0.7);
          this.rnaPinde.setColorAt(nrp++, RYG_RNA);
        }
        før = (før ?? new THREE.Vector3()).copy(tA);
        // Bogstaverne: lyse i ordet, der læses (eller er valgt), svage ellers
        const kodon = Math.floor(n / 3);
        if (ret) {
          const ændret = !ekstra && this.ret.original[n] !== this.dna[n];
          const valgt = kodon === this.ret.valgt;
          if (!ekstra) skilte.push([b, x, -1.6, 0.6, valgt || ændret, valgt ? 1.5 : 1.15, true]);
        } else if (Math.abs(x) < 9.5 && s === 'oversæt') {
          const læses = kodon === this.k || (this.k === 0 && kodon === 0);
          skilte.push([b, x, -1.55, 0.6, læses, læses ? 1.25 : 1, 'rna']); // (lysere, så de kan læses foran ribosomet)
        }
      }
      if (iUd) rnaA = glat(this.t * 2 - 1);
    }

    // Kopien: fire sider (to gamle, to nye), bogstaverne, ringene, lynlåsen og skiltet
    const kopi = s === 'kopi' ? this.kopiInfo : null;
    if (kopi) {
      const n = kopi.dna.length;
      const før = [null, null, null, null];
      for (let k = 0; k < n; k++) {
        const a = kopiÅben(kopi.z, k);
        const [yI, yII, y0, y1] = this.kopiY(a);
        const x = kopiX(k);
        const bI = kopi.dna[k];
        const bII = { A: 'T', T: 'A', G: 'C', C: 'G' }[bI];
        // [side, base, rygradens y, retning ind mod midten, vækst, ny?]
        const sider = [[0, bI, yI, -1, 1, false], [1, bII, yII, 1, 1, false]];
        const n0 = kopi.ny[0][k], n1 = kopi.ny[1][k];
        if (n0 && n0.v > 0) sider.push([2, n0.base, y0, 1, n0.v, true]);
        if (n1 && n1.v > 0) sider.push([3, n1.base, y1, -1, n1.v, true]);
        for (const [side, base, y, ind, v, ny] of sider) {
          tA.set(x, y, 0);
          tB.set(x, y + ind * L_BASE * 1.19 * v, 0);
          kugleVed(this.dnaKugler, nd, tA, R_RYG * (ny ? Math.min(1, 0.4 + v) : 1));
          this.dnaKugler.setColorAt(nd++, ny ? NY_RYG : GAMMEL_RYG);
          pindMellem(this.dnaPinde, ndp, tA, tB, R_BASE);
          this.dnaPinde.setColorAt(ndp++, FARVE[base]);
          if (før[side] && (!ny || v > 0.5)) {
            pindMellem(this.dnaPinde, ndp, før[side], tA, R_BASE * 0.7);
            this.dnaPinde.setColorAt(ndp++, ny ? NY_RYG : GAMMEL_RYG);
          }
          før[side] = ny && v <= 0.5 ? null : (før[side] ?? new THREE.Vector3()).copy(tA);
          if (!ny || v > 0.6) skilte.push([base, x, y - ind * KOPI_BOGSTAV, 0.3, true, 0.95, true]);
        }
        if (!n0) før[2] = null;
        if (!n1) før[3] = null;
      }
    }
    for (const [i, r] of this.kopiRinge.entries()) {
      const mål = kopi ? (i === 0 ? kopi.hul : kopi.fejl) : null;
      r.visible = Boolean(mål) && this.synlighed > 0.05;
      if (!r.visible) continue;
      this.kopiMidt(mål.h, mål.k, r.position);
      r.position.z = 0.4;
      const puls = ROLIG ? 1 : 0.75 + 0.25 * Math.sin(this.tid * 5);
      r.scale.set(0.62 * (i === 0 ? puls : 1), 1.3 * (i === 0 ? puls : 1), 1);
      r.material.opacity = this.synlighed * (i === 0 ? 0.6 + 0.4 * puls : 1);
    }
    this.lynlås.visible = Boolean(kopi?.lynlås) && kopi.z < KOPI_LUK && this.synlighed > 0.05;
    if (this.lynlås.visible) {
      this.lynlås.position.set(this.lynlåsX(kopi.z), 0, 0);
      this.lynlås.material.uniforms.uOpacitet.value = this.synlighed;
    }
    this.kopiSkilt.visible = Boolean(kopi?.skilt) && this.synlighed > 0.05;
    this.kopiSkilt.material = this.kopiSkiltMat[kopi?.skilt === 'kort' ? 'kort' : 'hel'];
    this.kopiSkilt.scale.y = this.kopiSkilt.material.userData.højde;
    // Øverst i turen, for dér er linjen nederst. Nederst i "Leg frit", for dér står "Næste skridt" øverst
    this.kopiSkilt.position.set(0, kopi?.skiltNede ? -KOPI_SKILT_Y : KOPI_SKILT_Y, 0);
    this.kopiSkilt.material.opacity = this.synlighed;

    // Kæden
    if (s === 'ord') {
      // Én perle over hvert ord, der er læst (alle med samme farve, og orange, hvis byggestenen er blevet en anden)
      const info = this.ordInfo;
      const orig = kodoner(info.original);
      let før = null;
      for (let i = 0; i < Math.min(info.læst, this.ord.length); i++) {
        const [x, dy] = this.ordSted(3 * i + 1);
        const aa = KODE[this.ord[i]];
        if (aa === STOP) {
          skilte.push(['STOP', x, ORD_PERLE + dy, 0.6, true]);
          break;
        }
        tA.set(x, ORD_PERLE + dy, 0);
        kugleVed(this.perler, np, tA, R_PERLE * 1.15);
        const ændret = aminosyre(orig[i]) !== aa;
        this.perler.setColorAt(np++, ændret ? ÆNDRET : BYGGESTEN);
        if (før && før.y === tA.y) { // på to rækker: ingen pind fra den ene række til den næste
          pindMellem(this.kædePinde, nkp, før, tA, 0.12);
          this.kædePinde.setColorAt(nkp++, KÆDE_PIND);
        }
        før = (før ?? new THREE.Vector3()).copy(tA);
        if (i === info.navn) skilte.push([AMINOSYRER[aa].navn, x, ORD_NAVN + dy, 0.6, true]);
      }
    } else if (s === 'fold' || s === 'færdig') {
      np = this.tegnFoldet(enkel);
      if (this.foldning.klippet(s === 'fold' ? this.t : 1) === 0) { // det første M sidder stadig fast
        pindMellem(this.kædePinde, 0, this.foldning.B[0], this.foldning.P[1], 0.12);
        this.kædePinde.setColorAt(nkp++, KÆDE_PIND);
      }
    } else if (s === 'oversæt' || s === 'vokser') {
      const pladser = s === 'oversæt' ? this.kædePladser() : this.foldFra;
      const antal = s === 'vokser' ? this.vokset : this.kæde.length;
      const brud = enkel && this.smal && s === 'vokser' ? this.ord.length / 2 : -1; // ingen pind mellem de to rækker
      let før = null;
      for (let i = 0; i < antal; i++) {
        tA.copy(pladser[i]);
        kugleVed(this.perler, np, tA, R_PERLE);
        this.perler.setColorAt(np++, enkel ? BYGGESTEN : AA_FARVE[this.kæde[i]]);
        if (før && i !== brud) {
          pindMellem(this.kædePinde, nkp, før, tA, 0.12);
          this.kædePinde.setColorAt(nkp++, KÆDE_PIND);
        }
        før = (før ?? new THREE.Vector3()).copy(tA);
        if (s === 'oversæt' && i >= this.kæde.length - 6) skilte.push([this.kæde[i], tA.x, tA.y, tA.z + 0.9, i === this.kæde.length - 1]);
      }
    } else if (s === 'ret') {
      const ord = this.ord;
      const nMax = this.rna.length + 3 * this.ret.ekstra;
      let før = null;
      for (let i = 0; i < ord.length; i++) {
        const x = (3 * i + 1 - (nMax - 1) / 2) * D;
        const aa = KODE[ord[i]];
        if (aa === STOP) {
          skilte.push(['STOP', x, 3.3, 0.6, true]);
          break;
        }
        tA.set(x, 3.3, 0);
        kugleVed(this.perler, np, tA, R_PERLE * 1.15);
        this.perler.setColorAt(np++, AA_FARVE[aa]);
        if (før) {
          pindMellem(this.kædePinde, nkp, før, tA, 0.12);
          this.kædePinde.setColorAt(nkp++, KÆDE_PIND);
        }
        før = (før ?? new THREE.Vector3()).copy(tA);
        const ændret = KODE[tilRNA(this.ret.original.slice(3 * i, 3 * i + 3))] !== aa;
        skilte.push([aa, x, 4.5, 0.6, i === this.ret.valgt || ændret, i === this.ret.valgt ? 1.5 : 1.15]);
      }
    }

    for (const [m, n] of [[this.dnaKugler, nd], [this.dnaPinde, ndp], [this.rnaKugler, nr], [this.rnaPinde, nrp], [this.perler, np], [this.kædePinde, nkp]]) {
      m.count = n;
      færdig(m);
    }
    this.tegnBudbringere(riboA);
    this.tegnSkilte(skilte);

    // Polymerasen og ribosomet
    const syn = this.synlighed;
    this.polymerase.visible = polA * syn > 0.01;
    this.polymerase.material.uniforms.uOpacitet.value = polA * syn;
    const åbn = s === 'fold' ? glat(this.t * 1.6) * 4 : s === 'ud' ? (1 - riboA) * 5 : 0;
    this.ribosom.sæt(riboA * syn, åbn);
    this.sætAlpha(this.dnaMat, enkel ? ordA : s === 'kopi' ? 1 : dnaA);
    this.sætAlpha(this.rnaMat, rnaA);
    this.sætAlpha(this.kædeMat, kædeA);
    if (this.kvartet) {
      const foldet = s === 'fold' || s === 'færdig';
      this.bånd.mesh.visible = foldet;
      this.sætAlpha(this.båndMat, foldet ? 1 : 0);
      this.kvartet.sæt(s === 'færdig' ? this.samlet : 0, syn);
    }
    // Billedet flytter sig, så kæden over ribosomet kan ses
    const k = ROLIG || s === 'ret' || s === 'ord' || s === 'kopi' || s === 'aflæs' || s === 'tom' ? 1 : 1 - Math.exp(-(this.dt ?? 0) * 2.5);
    const k0 = ROLIG || s === 'tom' ? 1 : 1 - Math.exp(-(this.dt ?? 0.05) * 4);
    // Står kodehjulet fremme (øverst til højre), rykker tegningen lidt ned og til venstre
    this.indhold.position.x += (this.flyt.x - this.indhold.position.x) * k0;
    const mål = this.flyt.y + (s === 'oversæt' ? -2.6 - 4.2 * glat(this.kæde.length / 40) : s === 'fold' ? 1 - this.foldning.højde : s === 'færdig' ? -6.5 - glat(this.samlet) : s === 'ret' ? -1.4 : s === 'ord' ? -1 : s === 'kopi' ? (this.kopiInfo.skiltNede ? 0.85 : -0.5) : s === 'vokser' ? -5.5 : iUd ? -2 : 0);
    this.indhold.position.y += (mål - this.indhold.position.y) * k;
    if (s !== 'færdig') this.indhold.rotation.y = 0;
  }

  // Et bogstav i RNA'et under aflæsningen. a: alder (0 = det nyeste). p: hvor langt polymerasen er nået.
  rnaPose(n, a, p, pos, ret) {
    const x0 = (n - p) * D;
    if (a < HYBRID) {
      pos.set(x0, 0.45, 0);
      ret.set(0, -1, 0);
      return;
    }
    // Ud af polymerasen: skråt op og så i en bue tilbage over DNA'et
    const s = a - HYBRID;
    const xH = -HYBRID * D;
    if (s < 6) {
      pos.set(xH - s * D * 0.5, 0.45 + s * D * 0.85, 0.25 * s);
    } else {
      const t = s - 6;
      pos.set(xH - 3 * D - t * D * 0.92, 0.45 + 6 * D * 0.85 + 0.7 * Math.sin(t * 0.33), 1.5 + 0.9 * Math.sin(t * 0.21));
    }
    ret.set(0.3, -1, 0).normalize();
  }

  tegnBudbringere(riboA) {
    const [pB, aB, ind] = this.budbringere;
    for (const b of this.budbringere) b.ønsket = false;
    if (this.tilstand === 'oversæt' && riboA > 0.01) {
      const u = this.u;
      const flyt = this.k > 0 && u > 0.55 ? glat((u - 0.55) / 0.4) : 0; // translokationen
      const ankomst = ROLIG ? 1 : glat(u / 0.42);
      if (this.k === 0) {
        // Starten: methionin flyver ind på P-pladsen (i "Læs selv" først, når ordet er læst)
        if (!this.venter && u > 0) this.visBudbringer(ind, this.ord[0], -1.5 * D, ankomst, true, glat(u / 0.3));
      } else {
        // Den tomme på P-pladsen glider til E og flyver væk
        const væk = ROLIG ? 0 : glat((flyt - 0.5) / 0.5);
        this.visBudbringer(pB, this.ord[this.k - 1], -1.5 * D - 3 * D * flyt - væk * 4, 1, false, 1 - glat((flyt - 0.4) / 0.6), væk * 5);
        // Den nye kommer ind på A-pladsen og glider til P
        if (!this.venter && u > 0) {
          const x = 1.5 * D - 3 * D * flyt;
          this.visBudbringer(aB, this.ord[this.k], x, ankomst, u < 0.42, glat(u / 0.25));
        }
      }
    }
    for (const b of this.budbringere) if (!b.ønsket) this.skjulBudbringer(b);
  }

  // x: hvor budbringeren står. ankomst: 0 = langt væk, 1 = på plads. medPerle: bærer den stadig aminosyren?
  visBudbringer(b, kodon, x, ankomst, medPerle, alpha, op = 0) {
    b.ønsket = true;
    const g = b.gruppe;
    g.visible = alpha * this.synlighed > 0.01;
    const fraX = x + 7, fraY = 9, fraZ = 4;
    g.position.set(fraX + (x - fraX) * ankomst, fraY * (1 - ankomst) + op, fraZ * (1 - ankomst));
    // Armen peger ind mod midten fra begge pladser. På vej ind og ud drejer budbringeren om sig selv
    b.drej(THREE.MathUtils.clamp((x / (1.5 * D)) * BUD_DREJ, -0.9, 0.9) + (1 - ankomst) * 1.6 - op * 0.2);
    for (let i = 0; i < 3; i++) b.baseMats[i].uniforms.uFarve.value.copy(FARVE[PARTNER_RNA[kodon[i]]]);
    b.perle.visible = medPerle;
    b.perleMat.uniforms.uFarve.value.copy(AA_FARVE[KODE[kodon]] ?? GRÅ);
    for (const m of b.mats) this.sætAlpha(m, alpha);
  }

  skjulBudbringer(b) {
    b.gruppe.visible = false;
  }

  tegnSkilte(liste) {
    while (this.skiltPulje.length < liste.length) {
      const sp = new THREE.Sprite(skiltMat('A', true));
      sp.renderOrder = 5;
      this.indhold.add(sp);
      this.skiltPulje.push(sp);
    }
    this.skiltPulje.forEach((sp, i) => {
      const s = liste[i];
      sp.visible = Boolean(s) && this.synlighed > 0.05;
      if (!s) return;
      const [tegn, x, y, z, lys, stor = 1, base = false] = s;
      sp.material = skiltMat(tegn, lys, base);
      sp.position.set(x, y, z);
      const str = (tegn.length > 1 ? 1.1 : 0.85) * stor;
      sp.scale.set(str * (tegn.length > 4 ? 5 : tegn.length > 1 ? 2 : 1), str, 1);
    });
    for (const m of Object.values(skilte)) m.opacity = m.userData.fuld * this.synlighed;
  }

  sætAlpha(m, a) {
    const v = a * this.synlighed;
    if (m.uniforms) { // det våde lys (js/liv/ribosom.js) er altid transparent, ellers bliver shaderen lavet to gange
      m.uniforms.uOpacitet.value = v;
      m.depthWrite = v > 0.5;
      return;
    }
    m.opacity = v;
    m.transparent = v < 0.99;
    m.depthWrite = v > 0.5;
  }

  sætSynlighed(a) {
    this.synlighed = a;
    this.gruppe.visible = a > 0.005;
    this.tegn();
  }

  // Er vi ude af cellekernen? DNA'et bliver inde i den, og ribosomet er udenfor. RNA'et er halvvejs ude midt i 'ud' (til væsken bagved)
  udeAfKernen() {
    return ['oversæt', 'fold', 'færdig', 'ret'].includes(this.tilstand) || (this.tilstand === 'ud' && this.t > 0.4);
  }

  // Kassen, kameraet skal se (halv bredde og højde), for hver tilstand
  halvMål() {
    if (this.tilstand === 'aflæs' || this.tilstand === 'ud') return [11, 5.5];
    if (this.tilstand === 'ret') return [14.8, 4.5];
    if (this.tilstand === 'ord') return this.smal ? [9.2, 7.4] : [19.2, 3.6];
    if (this.tilstand === 'kopi') return [7.5, 6.1]; // åben, med lynlåsen til venstre, bogstaverne og skiltet
    if (this.tilstand === 'vokser') return this.smal ? [9.2, 11] : [19.2, 9.5];
    if (this.tilstand === 'fold') return [6.5, 6.5];
    if (this.tilstand === 'færdig') return [8.2, 9.4]; // hele hæmoglobinet, også mens det drejer, med luft til "Næste skridt" og farverne
    return [11, 10.4];
  }
}
