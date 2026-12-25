// Låsens trin 5 "skift" (Kvantefysik, forløb 5): Den gamle lås på kassen skiftes med en ny, og kassen sendes. På vejen gemmer nogen en kopi på
// en hylde sammen med fem kasser med gamle låse. Årene går, og så springer de gamle låse op én efter én. Den nye bliver siddende (ingen tekst må
// sige, at den aldrig kan åbnes). De seks kasser på hylden er kassens egne former igen (InstancedMesh), så både kassen, låget, låsen og bøjlen
// kan bevæge sig for sig. Formerne (hylde_*, nylaas_*) er fra lav_laas.py. Kassen, låsene, lampen og lyspunkterne lånes af js/kvante/laas.js.
import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { glød } from '../kosmos/faelles.js';

// Målene fra lav_laas.py
const HYLDER = [0.22, 1.52], TOP = 2.86, HYLDE_Z = -0.6;
const SKALA = 0.44, LÅS = 0.86; // kassen på hylden, og låsens størrelse i forhold til kassen
const ÅBENT = 1.05; // lågets vinkel (mere, og det rammer hylden over)
const PLADSER = [[-1.28, 1], [0, 1], [1.28, 1], [-1.28, 0], [0, 0], [1.28, 0]]; // [x, hylde]
const NY = 4; // den tomme plads, hvor kopien kommer til at stå
const RÆKKEFØLGE = [3, 1, 5, 0, 2]; // sådan springer de gamle låse op
const SPIDS = 0.13; // så meget længere når den nye lås ned end den gamle
const FREM = 1.15; // så langt frem svæver kassen, så hylden kan komme ind bag den
const DØGN = ROLIG ? 1 : 3; // så mange gange går lyset ned og op, mens årene går

const TID = ROLIG ? { skifter: 0.9, sender: 2, år: 1.8, springer: 1.6 } : { skifter: 2.8, sender: 6, år: 5.4, springer: 4.2 };
const EFTER = { skifter: 'skiftet', sender: 'år', år: 'springer', springer: 'åbne' };
const NATTEN = new THREE.Color(0.03, 0.05, 0.1);
const klem = (u) => Math.max(0, Math.min(1, u));
const blød = (u) => u * u * (3 - 2 * u);
const del = (u, a, b) => blød(klem((u - a) / (b - a)));
const mellem = (a, b, u) => a + (b - a) * u;

// rumLys(k): rummets lys på det hele. D: delene i scenen (kasse, låg, lås, bøjle, nylås, nybøjle, hylde). mål: { KASSE, ØSKEN, PÅ, VEJ } fra laas.js. påFase(): fasen er skiftet
export function lavSkift({ gruppe, D, mål: { KASSE, ØSKEN, PÅ, VEJ }, stilLås, stårPå, net, lampe, skat, lavSkrift, sætPlet, rumLys, påFase }) {
  const LAMPE = { farve: lampe.lys.color.clone(), x: lampe.lys.position.x };
  const kopier = new THREE.Group(); // de seks kasser på hylden
  gruppe.add(kopier);
  const skilt = lavSkrift(0.96, 0.15, new THREE.Color(0.9, 0.74, 0.44), 512);
  skilt.skriv('Gemte kasser');
  skilt.net.position.set(0, TOP + 0.05, 0.575);
  D.hylde.add(skilt.net);
  const skær = PLADSER.map(() => { const s = glød(new THREE.Color(1.0, 0.68, 0.28), 1.5, 0); kopier.add(s); return s; });

  // ---------- De seks kasser: hver del er ét net, tegnet flere gange ----------
  let dele = []; // { net, del: 'kasse' | 'låg' | 'lås' | 'bøjle' | 'nylås', lokal }
  function byg() {
    for (const { net: n } of dele) { n.removeFromParent(); n.material.dispose(); n.dispose(); }
    dele = [];
    const mat = new Map();
    // Sit eget materiale (med den samme shader), så de store og de små kasser ikke skifter shader frem og tilbage i hvert billede
    const M = (m) => { if (!mat.has(m)) { const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.customProgramCacheKey = m.customProgramCacheKey; mat.set(m, k); } return mat.get(m); };
    for (const [navn, antal] of [['kasse', 6], ['låg', 6], ['lås', 5], ['bøjle', 6], ['nylås', 1]]) for (const m of D[navn].children) {
      if (!m.isMesh || m.userData.skrift) continue;
      const n = new THREE.InstancedMesh(m.geometry, M(m.material), antal);
      n.castShadow = n.receiveShadow = true;
      n.frustumCulled = false;
      m.updateMatrix();
      kopier.add(n);
      dele.push({ net: n, del: navn, lokal: m.matrix.clone() });
    }
  }
  const T = { kasse: new THREE.Object3D(), låg: new THREE.Object3D(), lås: new THREE.Object3D(), bøjle: new THREE.Object3D() };
  T.lås.add(T.bøjle);
  const m4 = new THREE.Matrix4();
  const pivot = new THREE.Vector3();
  // Kasse nummer i: hvor den står, hvor stor den er, og hvor åben (0-1). ls: låsens størrelse i forhold til kassen
  function stilKopi(i, x, y, z, s, åben, svaj, ls) {
    T.kasse.position.set(x, y, z);
    T.kasse.scale.setScalar(s);
    T.låg.position.set(x, y + KASSE.h * s, z - (KASSE.d / 2) * s);
    T.låg.scale.setScalar(s);
    T.låg.rotation.x = -ÅBENT * del(åben, 0.35, 1);
    const løft = del(åben, 0, 0.3);
    pivot.set(x, y + (ØSKEN.y - KASSE.y) * s, z + (ØSKEN.z - KASSE.z) * s);
    stilLås({ lås: T.lås, bøjle: T.bøjle, pivot, s: ls * s, ry: -0.5 * løft, rz: svaj, løft, svaj: 0.75 * løft });
    for (const o of [T.kasse, T.låg, T.lås]) o.updateMatrixWorld(true);
    for (const { net: n, del: navn, lokal } of dele) {
      const nr = navn === 'lås' ? (i === NY ? -1 : i > NY ? i - 1 : i) : navn === 'nylås' ? (i === NY ? 0 : -1) : i;
      if (nr < 0) continue;
      n.setMatrixAt(nr, m4.multiplyMatrices(T[navn === 'nylås' ? 'lås' : navn].matrixWorld, lokal));
      n.instanceMatrix.needsUpdate = true;
    }
  }

  // ---------- Tilstanden ----------
  let fase = 'gammel';
  let u = 0;
  let tid = 0;
  let åbne = 0; // så mange gamle låse er sprunget op
  let smal = false;
  const kør = () => Boolean(EFTER[fase]);
  function sætFase(ny) {
    fase = ny;
    u = 0;
    if (ny === 'skiftet') lyd.klik();
    if (ny === 'sender' && !ROLIG) lyd.sus(TID.sender * 0.6, 0.1);
    if (ny === 'åbne') lyd.klaret();
    påFase(ny);
  }
  const nr = { gammel: 0, skifter: 1, skiftet: 2, sender: 3, år: 4, springer: 5, åbne: 6 };
  const i = (f, a = 0, b = 1) => (fase === f ? del(u, a, b) : nr[fase] > nr[f] ? 1 : 0);

  function stil() {
    // Kassen: på bordet, op at svæve og lidt frem, og så videre til højre, når kopien er lavet
    const op = i('sender', 0, 0.14), kør = i('sender', 0.07, 0.6), væk = i('sender', 0.62, 0.92), delt = i('sender', 0.58, 0.82), ind = i('sender', 0.8, 1);
    const svæv = 0.42 + 0.05 * Math.sin(tid * 2.1);
    const [kx, ky, kz] = [9 * væk, KASSE.y + op * svæv, KASSE.z + FREM * op];
    const synlig = fase !== 'sender' ? nr[fase] < 3 : væk < 1;
    D.kasse.visible = D.låg.visible = D.nylås.visible = synlig;
    D.kasse.position.set(kx, ky, kz);
    D.låg.position.set(kx, ky + KASSE.h, kz - KASSE.d / 2);
    D.låg.rotation.x = 0;
    const vej = VEJ * kør, bx = vej < VEJ / 2 ? -vej : VEJ - vej;
    D.bord.position.x = bx;
    net.sæt(op * (1 - i('sender', 0.72, 0.95)), mellem(VEJ * 0.5, -VEJ * 0.5, kør));

    // Låsene: den gamle af kassen og ned på bordet, og den nye op i øskenen, hvor den smækker
    const X = smal ? 1.12 : 1.85, Z = smal ? 1.5 : 1.0, S = smal ? 0.62 : 0.72;
    const af = i('skifter', 0, 0.45), på = i('skifter', 0.36, 0.84), smæk = i('skifter', 0.88, 1);
    pivot.copy(ØSKEN).lerp(stårPå(-X, Z, S, 1), af);
    pivot.y += 0.6 * Math.sin(Math.PI * af);
    pivot.x += bx;
    D.lås.visible = vej < VEJ / 2 && nr[fase] < 4;
    stilLås({ pivot, s: mellem(PÅ, S, af), ry: mellem(-0.6, 0.35, af), løft: 1, svaj: mellem(0.75, 2.2, af) });
    pivot.copy(stårPå(X, Z, S, 1));
    pivot.y += SPIDS * S;
    pivot.lerp(ØSKEN, på);
    pivot.y += 0.6 * Math.sin(Math.PI * på) + (ky - KASSE.y);
    pivot.x += kx;
    pivot.z += kz - KASSE.z;
    stilLås({ lås: D.nylås, bøjle: D.nybøjle, pivot, s: mellem(S, PÅ, på), ry: mellem(-0.35, -0.6, på) * (1 - smæk), løft: 1 - smæk, svaj: mellem(2.2, 0.75, på) * (1 - smæk) });
    sætPlet(0, kx, KASSE.z, synlig ? 3.4 * (1 - op) : 0, synlig ? 2.5 * (1 - op) : 0);
    sætPlet(1, -X + bx, Z, D.lås.visible ? 1.3 * af : 0, 0.8 * af);
    sætPlet(2, X, Z, 1.3 * (1 - på), 0.8 * (1 - på));

    // Hylden kommer med bordet på den anden halvdel af vejen
    const frem = nr[fase] > 3 || (fase === 'sender' && vej >= VEJ / 2);
    D.hylde.visible = kopier.visible = frem;
    D.hylde.position.set(bx, 0, HYLDE_Z);
    sætPlet(3, bx, HYLDE_Z + 0.1, frem ? 5.4 : 0, frem ? 2.2 : 0);
    sætPlet(4, 0, 0, 0, 0);
    sætPlet(5, 0, 0, 0, 0);
    åbne = 0;
    let lys = 0;
    if (frem) PLADSER.forEach(([x, h], k) => {
      const y = HYLDER[h] + 0.05, z = HYLDE_Z + 0.02;
      if (k === NY) {
        // Kopien: først oven i kassen, så ned foran hylden, og så ind på pladsen
        const s = mellem(1, SKALA, delt);
        const vis = fase !== 'sender' || u > 0.58;
        stilKopi(k, 0, mellem(ky, y + 0.03 * (1 - ind), delt), mellem(mellem(KASSE.z + FREM, 0.75, delt), z, ind), vis ? s : 0.0001, 0, 0, mellem(PÅ, LÅS, delt));
        return;
      }
      const n = RÆKKEFØLGE.indexOf(k);
      const start = (n / RÆKKEFØLGE.length) * 0.86;
      const åben = fase === 'springer' ? klem((u - start) / 0.19) : i('springer');
      if (åben > 0) åbne++;
      const ryst = fase === 'springer' && !ROLIG ? 0.32 * Math.exp(-9 * Math.max(0, u - start)) * Math.sin((u - start) * 60) * (åben > 0 ? 1 : 0) : 0;
      stilKopi(k, x + bx, y, z, SKALA, åben, 0.2 * del(åben, 0, 0.5) + ryst, LÅS);
      const ud = del(åben, 0.3, 1);
      const puls = 1 + 0.06 * Math.sin(tid * 1.9 + k * 1.7);
      const blink = Math.sin(Math.PI * klem((åben - 0.3) / 0.7));
      skær[k].position.set(x + bx, y + 0.72, z + 0.16);
      skær[k].scale.setScalar(1.25 + 0.7 * blink);
      skær[k].material.opacity = (0.42 * puls + 0.4 * blink) * ud;
      lys += ud;
    });
    skat.position.set(0, 1.6, 2.4); // (langt nok væk til, at den nye lås bliver ved med at være grøn)
    skat.intensity = 0.5 * lys;

    // Årene går: lampen går ned og kommer op igen som dag og nat, og skyggerne flytter sig
    const f = fase === 'år' ? (u * DØGN) % 1 : 0;
    const dag = fase === 'år' ? 0.5 + 0.5 * Math.cos(2 * Math.PI * u * DØGN) : 1;
    lampe.lys.color.copy(NATTEN).lerp(LAMPE.farve, dag);
    rumLys(mellem(0.42, 1, dag));
    lampe.lys.position.x = ROLIG ? LAMPE.x : f < 0.5 ? mellem(LAMPE.x, 5.5, f * 2) : mellem(-9, LAMPE.x, f * 2 - 1);
  }

  return {
    byg,
    stil,
    nulstil() {
      fase = 'gammel';
      u = 0;
      D.hylde.visible = kopier.visible = D.nylås.visible = false;
      lampe.lys.color.copy(LAMPE.farve);
      lampe.lys.position.x = LAMPE.x;
      rumLys(1);
    },
    // Giver sand, når noget har flyttet sig (skyggen regnes igen)
    opdater(dt) {
      tid += dt;
      if (!kør()) return false;
      const før = åbne;
      u += dt / TID[fase];
      if (u >= 1) sætFase(EFTER[fase]);
      stil();
      if (åbne > før) lyd.streng(1 + 0.25 * åbne);
      return true;
    },
    skridt() { const n = { gammel: 'skifter', skiftet: 'sender' }[fase]; if (n) sætFase(n); return Boolean(n); },
    kører: kør,
    fase: () => fase,
    åbne: () => åbne,
    sætSmal(ja) { smal = ja; },
    udsnit: () => (nr[fase] < 3 ? (smal ? { mål: [0.12, 0.84, 0.3], kasse: [1.92, 1.64] } : { mål: [0, 1.0, 0.2], kasse: [2.5, 1.4] }) : { mål: [0, 1.5, -0.3], kasse: [2.3, 1.72] }),
    // Stedet for et mærke
    sted(navn, v) {
      if (navn === 'gammel') return v.set(D.lås.position.x, D.lås.position.y - 0.52 * D.lås.scale.x, D.lås.position.z + 0.2);
      if (navn === 'ny') return v.set(D.nylås.position.x, 0, D.nylås.position.z + 1.05);
      return v.set(0, 0, HYLDE_Z + 0.9); // kopien: under hylden
    },
    testAdgang: () => ({ fase, u, åbne, hylde: D.hylde.visible, kopier: dele.length, lys: skat.intensity, farve: lampe.lys.color.getHex() }),
  };
}
