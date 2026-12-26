// Laboratoriet "Byg din egen lås" i Låsens scene (Kvantefysik, forløb 5): Låsen står i kransen (uden lamper), primtallene på de to blokke, og
// beskeden på otte brikker foran. Låsen smækker, og brikkerne vender én efter én fra bogstav til tal. Nøglen vender dem tilbage. Uden nøglen
// løber lyset rundt i kransen, mens rytmen tælles, og så springer låsen op, og primtallene kommer frem. Mens låsen er lukket, står der "?" på
// blokkene. Stativet og brikken er fra lav_laas.py. Bogstaverne, tallene og lyset er i koden, for de skifter. Regnestykkerne er i js/data/laas-egen.js.
import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { KRANS } from './laas-krans.js';
import { HØJST, START, bygLås, låsBesked, findNøgle } from '../data/laas-egen.js';

// Målene fra lav_laas.py
const BRIK_Y = 0.42, BRIK_DX = 0.41, FLADE = 0.043;
const LÅS = 0.86; // låsens størrelse, som i trin 4
const FELT = 128; // px for hvert tegn på det fælles lærred
const LANGSOM = ROLIG ? 0.35 : 1;
// Sekunder ind i fasen: låsen (smækker eller springer op), den første brik og nøglen
const HVOR = { låser: { lås: 0, brik: 0.4 }, nøgle: { lås: 1.9, brik: 2.4 }, fundet: { lås: 1.1, brik: 2.5 } };
const MELLEM = 0.17, VEND = 0.42; // fra brik til brik, og hvor længe den vender
const FORKERT = 2.6; // så længe skiltet siger, at starttallet ikke dur
const EFTER = { låser: 'låst', nøgle: 'åbnet', fundet: 'åbnet' };
const blød = (u) => u * u * (3 - 2 * u);
const klem = (u) => Math.max(0, Math.min(1, u));
const del = (u, a, b) => blød(klem((u - a) / (b - a)));
const mellem = (a, b, u) => a + (b - a) * u;

export function lavEgen({ gruppe, D, krans, gnist, stilLås, stårPå, sætPlet, påFase }) {
  // ---------- Tegnene: ét lærred og ét net til alle brikker (forrest bogstavet, bagest tallet på hovedet, så det vender rigtigt) ----------
  const lærred = document.createElement('canvas');
  lærred.width = FELT * HØJST;
  lærred.height = FELT * 2;
  const billede = new THREE.CanvasTexture(lærred);
  billede.colorSpace = THREE.SRGBColorSpace;
  billede.anisotropy = 4;
  const N = HØJST * 2;
  const plads = new Float32Array(N * 12), uv = new Float32Array(N * 8), led = [];
  for (let k = 0; k < N; k++) {
    const [i, r] = [k % HØJST, k < HØJST ? 0 : 1];
    const [a, b, c, d] = [i / HØJST, (i + 1) / HØJST, 1 - (r + 1) / 2, 1 - r / 2];
    uv.set([a, c, b, c, b, d, a, d], k * 8);
    led.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  }
  const tegnForm = new THREE.BufferGeometry();
  tegnForm.setAttribute('position', new THREE.BufferAttribute(plads, 3).setUsage(THREE.DynamicDrawUsage));
  tegnForm.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  tegnForm.setIndex(led);
  const tegn = new THREE.Mesh(tegnForm, new THREE.MeshBasicMaterial({ map: billede, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  tegn.frustumCulled = false;
  const brikker = new THREE.Group();
  brikker.add(tegn);
  gruppe.add(brikker);
  function skrivTegn() {
    const x = lærred.getContext('2d');
    x.clearRect(0, 0, lærred.width, lærred.height);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    const skriv = (tekst, i, r, farve, str) => {
      x.font = `700 ${str}px system-ui, sans-serif`;
      const s = str * Math.min(1, (FELT * 0.92) / x.measureText(tekst).width);
      x.font = `700 ${s}px system-ui, sans-serif`;
      x.fillStyle = farve;
      x.fillText(tekst, (i + 0.5) * FELT, (r + 0.5) * FELT + s * 0.36);
    };
    [...besked].forEach((b, i) => { skriv(b, i, 0, '#141a26', FELT * 0.98); skriv(String(tal[i]), i, 1, '#ffe0a3', FELT * 0.68); });
    billede.needsUpdate = true;
  }

  // Brikkerne: brikkens former fra scenen (Blender eller ?simpel) som InstancedMesh
  let net = [];
  function byg() {
    for (const n of net) { n.removeFromParent(); n.dispose(); }
    net = D.brik.children.filter((m) => m.isMesh).map((m) => {
      const mat = m.material.clone(); // (sit eget materiale, så det ikke skifter shader frem og tilbage)
      mat.onBeforeCompile = m.material.onBeforeCompile;
      mat.customProgramCacheKey = m.material.customProgramCacheKey;
      const n = new THREE.InstancedMesh(m.geometry, mat, HØJST);
      n.castShadow = n.receiveShadow = true;
      n.frustumCulled = false;
      m.updateMatrix(); // (filens former har deres egen skala)
      n.userData.lokal = m.matrix.clone();
      brikker.add(n);
      return n;
    });
  }

  // ---------- Tilstanden ----------
  let { p, q, besked } = START;
  let l, tal, forsøg; // låsen, beskeden som tal og alle forsøg med rytmen
  let fase = 'åben';
  let s = 0; // sekunder ind i fasen
  let tid = 0;
  let nr = 0; // forsøget med rytmen
  let måde = null; // 'nøgle' eller 'rytme': sådan blev den åbnet
  let smal = false;
  let slag = 0; // det sidste lydslag

  const længde = () => mellem(1.5, 4.8, Math.sqrt(klem(forsøg[nr].rytme / 396))) * LANGSOM; // en lang rytme tager længere tid
  const varer = () => (fase === 'tæller' ? længde() : fase === 'forkert' ? FORKERT : HVOR[fase] ? (HVOR[fase].brik + MELLEM * Math.max(0, besked.length - 1) + VEND) * (fase === 'låser' ? LANGSOM : ROLIG ? 0.5 : 1) : 0);
  const t = () => s / (fase === 'låser' ? LANGSOM : ROLIG ? 0.5 : 1); // tiden i fasens egne sekunder (hurtigere med rolig bevægelse)
  const lukket = () => (fase === 'låser' ? klem(t() / 0.25) : fase === 'nøgle' || fase === 'fundet' ? 1 - del(t(), HVOR[fase].lås, HVOR[fase].lås + 0.65) : ['låst', 'tæller', 'forkert'].includes(fase) ? 1 : 0);
  const vendt = (i) => (HVOR[fase] ? (fase === 'låser' ? 0 : 1) + (fase === 'låser' ? 1 : -1) * del(t(), HVOR[fase].brik + MELLEM * i, HVOR[fase].brik + MELLEM * i + VEND) : ['låst', 'tæller', 'forkert'].includes(fase) ? 1 : 0);
  const talt = () => (fase === 'tæller' ? Math.max(1, Math.round(forsøg[nr].rytme * blød(klem(s / længde())))) : forsøg[nr].rytme);
  // Må primtallene ses? Ikke, fra låsen smækker, til nøglen eller rytmen har åbnet den
  const vis = () => fase === 'åben' || fase === 'åbnet' || ((fase === 'nøgle' || fase === 'fundet') && t() > HVOR[fase].lås + 0.45);

  function sætFase(ny) {
    fase = ny;
    s = 0;
    slag = 0;
    if (ny === 'låser') lyd.klik();
    if (ny === 'nøgle') måde = 'nøgle';
    if (ny === 'fundet') { måde = 'rytme'; lyd.klaret(); }
    if (ny === 'åben') måde = null;
    påFase(ny);
  }
  function regn() {
    l = bygLås(p, q);
    tal = låsBesked(besked, l.lås);
    forsøg = findNøgle(l.lås.n);
    nr = 0;
    skrivTegn();
  }
  regn();

  const o = new THREE.Object3D();
  const m4 = new THREE.Matrix4();
  const hjørner = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const v = new THREE.Vector3();
  function stil() {
    const å = blød(1 - lukket());
    const P = stårPå(0, 0, LÅS, å);
    P.y += KRANS.plade;
    stilLås({ pivot: P, s: LÅS, løft: å });
    D.bøjle.rotation.y = 2.2 * å;

    // Blokkene hopper lidt, når primtallene kommer frem igen
    const [x, z, st] = smal ? [1.27, 0.2, 0.66] : [2.3, 0.5, 1];
    const frem = fase === 'nøgle' || fase === 'fundet' ? klem((t() - HVOR[fase].lås - 0.45) / 0.6) : 0;
    [D.blokA, D.blokB].forEach((b, i) => {
      b.position.set(i ? x : -x, 0.28 * Math.sin(Math.PI * frem) * (1 - 0.4 * frem), z);
      b.scale.setScalar(st * (1 + 0.1 * Math.sin(Math.PI * frem)));
      sætPlet(3 + i, b.position.x, z, 1.5 * st, 1.05 * st);
    });
    const sz = smal ? 2.05 : 1.35;
    D.stativ.position.set(0, 0, sz);
    sætPlet(0, 0, 0, 2.3, 1.6);
    sætPlet(1, 0, sz, 4.6, 1.15);
    for (const k of [2, 5]) sætPlet(k, 0, 0, 0, 0);

    // Brikkerne: midt på stativet, også når beskeden er kort
    const antal = besked.length;
    for (let i = 0; i < antal; i++) {
      const u = vendt(i);
      o.position.set((i - (antal - 1) / 2) * BRIK_DX, BRIK_Y, sz);
      o.rotation.x = -Math.PI * u;
      o.updateMatrix();
      for (const n of net) n.setMatrixAt(i, m4.multiplyMatrices(o.matrix, n.userData.lokal));
      for (const [bag, k] of [[0, i], [1, i + HØJST]]) hjørner.forEach(([a, b], h) => {
        v.set(a * 0.16, (bag ? -b : b) * 0.16, bag ? -FLADE : FLADE).applyMatrix4(o.matrix);
        plads.set([v.x, v.y, v.z], (k * 4 + h) * 3);
      });
    }
    for (let k = 0; k < N; k++) if (k % HØJST >= antal) plads.fill(0, k * 12, k * 12 + 12);
    tegnForm.attributes.position.needsUpdate = true;
    for (const n of net) { n.count = antal; n.instanceMatrix.needsUpdate = true; }

    // Nøglen: ind i hullet og en kvart omgang rundt. Den bliver siddende, til man begynder forfra
    const ind = fase === 'nøgle' ? del(t(), 0, 1.3) : fase === 'åbnet' && måde === 'nøgle' ? 1 : 0;
    D.nøgle.visible = ind > 0;
    const a = klem(ind / 0.7), helt = blød(klem((ind - 0.7) / 0.3));
    v.set(0, -0.255, 0.19).multiplyScalar(LÅS).add(D.lås.position);
    D.nøgle.scale.setScalar(0.72);
    D.nøgle.position.set(mellem(2.6, v.x, a), mellem(2.3, v.y, a), v.z + mellem(1.0, 0.26, a) - 0.34 * helt);
    D.nøgle.rotation.set(0, 0, (Math.PI / 2) * (fase === 'nøgle' ? del(t(), 1.4, 1.85) : ind));

    // Lyset i rillen: løber rundt, slukker, når starttallet ikke dur, og blinker, når det gør
    const rundt = fase === 'tæller' ? blød(klem(s / længde())) : fase === 'forkert' || fase === 'fundet' || (fase === 'åbnet' && måde === 'rytme') ? 1 : 0;
    const styrke = fase === 'forkert' ? 1 - del(s, 0.2, 1.1) : fase === 'fundet' && !ROLIG ? 0.75 + 0.65 * Math.abs(Math.cos(t() * 5.6)) * (1 - del(t(), 1.1, 1.8)) - 0.25 * del(t(), 1.1, 2.4) : fase === 'åbnet' ? 0.5 : 0.8;
    krans.egen(rundt, styrke);
    // Gnisten: først i spidsen af lyset, så ved låsen, når den springer op
    if (fase === 'tæller') {
      const w = rundt * 2 * Math.PI;
      gnist.position.set(KRANS.r * Math.sin(w), KRANS.y + KRANS.r * Math.cos(w), 0.12);
      gnist.scale.setScalar(0.75);
      gnist.material.opacity = 0.8;
    } else {
      const g = fase === 'nøgle' || fase === 'fundet' ? klem((t() - HVOR[fase].lås) / 0.9) : 0;
      gnist.position.set(0, KRANS.plade + 0.75, 0.4);
      gnist.scale.setScalar(1.2 + 3 * g);
      gnist.material.opacity = g > 0 && g < 1 ? 0.75 * (1 - g) : 0;
    }
  }

  // Lydene følger bevægelsen: ét slag for hver brik og for hver ottendedel af kransen
  function lyde() {
    if (fase === 'tæller') {
      const n = Math.floor(8 * blød(klem(s / længde())));
      if (n > slag && n < 8) lyd.streng(1 + 0.18 * n);
      slag = Math.max(slag, n);
    } else if (HVOR[fase]) {
      const h = HVOR[fase];
      const n = (fase !== 'låser' && t() > h.lås ? 1 : 0) + Math.max(0, Math.min(besked.length, Math.floor((t() - h.brik) / MELLEM) + 1));
      if (n > slag) { if (fase !== 'låser' && !slag) lyd.opdaget(); else lyd.tik(); }
      slag = Math.max(slag, n);
    }
  }

  return {
    byg,
    stil,
    fremme(ja) { D.stativ.visible = brikker.visible = ja; D.brik.visible = false; },
    nulstil() { fase = 'åben'; s = 0; nr = 0; måde = null; },
    // Nye primtal eller en ny besked stiller låsen åben igen
    sæt(ny) {
      p = ny.p ?? p;
      q = ny.q ?? q;
      besked = ny.besked ?? besked;
      regn();
      sætFase('åben');
    },
    lås() { if (fase === 'åben' && besked) sætFase('låser'); },
    åbn() { if (fase === 'låst') sætFase('nøgle'); },
    find() { if (fase === 'låst') { nr = 0; sætFase('tæller'); } },
    forfra() { nr = 0; sætFase('åben'); },
    // Giver sand, når noget har flyttet sig (skyggen regnes igen)
    opdater(dt) {
      tid += dt;
      const vare = varer();
      if (!vare) return false;
      s += dt;
      lyde();
      if (s >= vare) {
        if (fase === 'tæller') sætFase(forsøg[nr].svar ? 'fundet' : 'forkert');
        else if (fase === 'forkert') { nr++; sætFase('tæller'); } else sætFase(EFTER[fase]);
      }
      return true;
    },
    sætSmal(ja) { smal = ja; },
    fase: () => fase,
    kører: () => varer() > 0,
    // Det, skiltet og panelet viser
    nu: () => ({ p, q, n: l.lås.n, besked, fase, måde, vis: vis(), forsøg: forsøg[nr], næste: forsøg[nr + 1]?.start ?? null, talt: talt() }),
    udsnit: () => (smal ? { mål: [0, 1.32, 0.6], kasse: [1.95, 2.08] } : { mål: [0, 1.45, 0.3], kasse: [2.85, 1.88] }),
    testAdgang: () => ({ fase, p, q, n: l.lås.n, besked, tal: [...tal], måde, vis: vis(), nr, start: forsøg[nr].start, talt: talt(), vendt: [...besked].map((_, i) => vendt(i)), lukket: lukket(), nøgle: D.nøgle.visible, stativ: D.stativ.visible }),
  };
}
