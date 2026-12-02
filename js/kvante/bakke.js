// Scenen "Bakken" i Kvantefysik (forløb 3 "Gennem bakken", docs/plan-kvante-forloeb-2-3.md afsnit 2): skinnen set fra
// siden med en glat bakke af glas på midten, affyreren og fangeren "Tilbage" til venstre og fangeren "Igennem" til højre,
// den stiplede linje (så højt kan det, der sendes af sted, nå), kuglerne, der triller, og bølgepakken for protoner og
// elektroner. Modellen og målene står i js/data/kvante-bakke.js. Alt står i scenens egne enheder i gruppen, og
// js/kvante-bakke.js stiller kameraet.
// Bølgen tegnes efter formlen (faktagrundlaget afsnit 8), ikke regnet med Schrödingers ligning: et bånd, der løber mod
// bakken, bliver svagere inde i den (e^-θ) og deler sig i en pakke tilbage og en pakke igennem. Når begge er inde i
// fangerne, lyser fangernes skærme lige så stærkt, som chancen er, og så tændes én prik i den ene (det gør delen).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { glød, prikTekstur, blødTekstur } from '../kosmos/faelles.js';
import { KANT_X, ENERGI, BREDDE, KUGLE_R, TYNGDE, PAKKE, STANDARD, bakkeHøjde, hældning, vendepunkt, svækkelse, chance, startFart, pakkeTider } from '../data/kvante-bakke.js';

export const PRIKKER_HØJST = LAV_KVALITET ? 3000 : 6000;
export const DYBDE = 1.4; // skinnens bredde (z)
export const FANGER = { bredde: 1.0, højde: 1.15, dybde: 1.5 };
const BORD_TOP = -0.14; // skinnen ligger oven på bordet, og dens top er y = 0
const KUGLER_HØJST = 24;
const N = LAV_KVALITET ? 240 : 360; // punkter langs bølgebåndet
const BÅND = 0.022; // halv tykkelse af bølgens linje
const UDTONING = 0.3; // s, bølgen toner ud, når prikken tændes
const SKÆRM = { bredde: FANGER.bredde - 0.2, højde: FANGER.højde - 0.32, y: BORD_TOP + FANGER.højde / 2 + 0.04 };

// Normalfordelingens andel til venstre for x (til, hvor meget af en pakke der er nået ind i en fanger)
function andel(x) {
  // Abramowitz og Stegun 7.1.26 (fejl under 1,5 · 10⁻⁷)
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2);
  return x >= 0 ? 0.5 * (1 + e) : 0.5 * (1 - e);
}

export function lavBakke() {
  const gruppe = new THREE.Group();
  let valg = { ...STANDARD };

  // Bordet og skinnen
  const bordMat = new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: 0.85, metalness: 0.1 });
  const bordB = 2 * (KANT_X + FANGER.bredde) + 0.5;
  const bord = new THREE.Mesh(new THREE.BoxGeometry(bordB, 0.16, FANGER.dybde + 0.7), bordMat);
  bord.position.set(0, BORD_TOP - 0.08, 0);
  const bordKant = new THREE.LineSegments(new THREE.EdgesGeometry(bord.geometry), new THREE.LineBasicMaterial({ color: 0x4f6aa8, transparent: true, opacity: 0.5 }));
  bordKant.position.copy(bord.position);
  const skinne = new THREE.Mesh(new THREE.BoxGeometry(2 * KANT_X, -BORD_TOP, DYBDE), new THREE.MeshStandardMaterial({ color: 0x2b3866, roughness: 0.7, metalness: 0.2 }));
  skinne.position.set(0, BORD_TOP / 2, 0);
  gruppe.add(bord, bordKant, skinne);

  // Bakken af glas (bygges igen, når tykkelsen eller højden ændres) og skinnens to kanter, der følger den
  const glas = new THREE.MeshStandardMaterial({ color: 0x86a2e6, emissive: 0x101a38, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const bakke = new THREE.Mesh(new THREE.BufferGeometry(), glas);
  bakke.renderOrder = 1;
  const kantMat = new THREE.LineBasicMaterial({ color: 0xa9c4ff, transparent: true, opacity: 0.9 });
  const kanter = [-1, 1].map(() => new THREE.Line(new THREE.BufferGeometry(), kantMat));
  gruppe.add(bakke, ...kanter);
  let bygget = '';
  function bygBakke() {
    const nøgle = `${valg.tykkelse}|${valg.højde}`;
    if (nøgle === bygget) return;
    bygget = nøgle;
    const xMaks = Math.min(KANT_X, BREDDE * valg.tykkelse);
    const M = 140;
    const pos = [];
    const idx = [];
    const z = DYBDE / 2;
    // Forside og bagside (fra skinnen op til bakken) og oversiden
    for (const [side, start] of [[z, 0], [-z, (M + 1) * 2]]) {
      for (let i = 0; i <= M; i++) {
        const x = -xMaks + (2 * xMaks * i) / M;
        pos.push(x, 0.002, side, x, bakkeHøjde(x, valg) + 0.002, side);
        if (i < M) {
          const a = start + i * 2;
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
    }
    const top = (M + 1) * 4;
    for (let i = 0; i <= M; i++) {
      const x = -xMaks + (2 * xMaks * i) / M;
      const y = bakkeHøjde(x, valg) + 0.002;
      pos.push(x, y, z, x, y, -z);
      if (i < M) {
        const a = top + i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    bakke.geometry.dispose();
    bakke.geometry = geo;
    // Skinnens kanter langs hele skinnen
    for (const [i, side] of [[0, -1], [1, 1]]) {
      const p = [];
      for (let j = 0; j <= 240; j++) {
        const x = -KANT_X + (2 * KANT_X * j) / 240;
        p.push(x, bakkeHøjde(x, valg) + 0.004, side * (DYBDE / 2 + 0.002));
      }
      kanter[i].geometry.dispose();
      kanter[i].geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    }
  }

  // Den stiplede linje: så højt kan det, der sendes af sted, nå (streger af små kasser, så den kan ses på en telefon)
  const STREG = 0.16;
  const MELLEM = 0.11;
  const antalStreger = Math.floor((2 * KANT_X) / (STREG + MELLEM));
  const streger = new THREE.InstancedMesh(new THREE.BoxGeometry(STREG, 0.028, 0.028), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.97, 1.05), transparent: true, opacity: 0.85 }), antalStreger);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < antalStreger; i++) {
    m4.makeTranslation(-KANT_X + (STREG + MELLEM) * i + STREG / 2 + MELLEM / 2, ENERGI, 0);
    streger.setMatrixAt(i, m4);
  }
  streger.renderOrder = 2;
  gruppe.add(streger);

  // Fangerne: en kasse i hver ende med en mørk skærm på forsiden, hvor prikkerne tændes. Den venstre er også affyreren
  // (en sprække i siden mod bakken, hvor det hele sendes ud fra, og et lys, der blinker).
  const metal = new THREE.MeshStandardMaterial({ color: 0x5a6789, roughness: 0.6, metalness: 0.25 });
  const skærmMat = new THREE.MeshBasicMaterial({ color: 0x0a0f22 });
  const mørk = new THREE.MeshBasicMaterial({ color: 0x04060d });
  const fangerX = (side) => side * (KANT_X + FANGER.bredde / 2);
  const skærmLys = [];
  for (const side of [-1, 1]) {
    const kasse = new THREE.Mesh(new THREE.BoxGeometry(FANGER.bredde, FANGER.højde, FANGER.dybde), metal);
    kasse.position.set(fangerX(side), BORD_TOP + FANGER.højde / 2, 0);
    const skærm = new THREE.Mesh(new THREE.PlaneGeometry(SKÆRM.bredde, SKÆRM.højde), skærmMat);
    skærm.position.set(fangerX(side), SKÆRM.y, FANGER.dybde / 2 + 0.004);
    // Lyset på skærmen, når en bølgepakke er nået ind i fangeren (lige så stærkt, som chancen for at finde den dér er)
    const lys = new THREE.Mesh(new THREE.PlaneGeometry(SKÆRM.bredde * 1.35, SKÆRM.højde * 1.5), new THREE.MeshBasicMaterial({
      map: blødTekstur(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    lys.position.set(fangerX(side), SKÆRM.y, FANGER.dybde / 2 + 0.01);
    lys.renderOrder = 3;
    skærmLys.push(lys);
    // Åbningen i siden mod skinnen
    const hul = new THREE.Mesh(new THREE.PlaneGeometry(DYBDE - 0.2, 0.34), mørk);
    hul.rotation.y = -side * Math.PI / 2;
    hul.position.set(side * (KANT_X - 0.004), 0.17, 0);
    gruppe.add(kasse, skærm, lys, hul);
  }
  const blinkLys = glød(0x9fe8ff, 0.9, 0);
  blinkLys.position.set(-KANT_X + 0.05, 0.2, 0);
  gruppe.add(blinkLys);

  // Prikkerne på fangernes skærme
  const prikGeo = new THREE.BufferGeometry();
  const prikPos = new Float32Array(PRIKKER_HØJST * 3);
  const prikFarve = new Float32Array(PRIKKER_HØJST * 3);
  prikGeo.setAttribute('position', new THREE.BufferAttribute(prikPos, 3).setUsage(THREE.DynamicDrawUsage));
  prikGeo.setAttribute('color', new THREE.BufferAttribute(prikFarve, 3).setUsage(THREE.DynamicDrawUsage));
  prikGeo.setDrawRange(0, 0);
  const prikMat = new THREE.PointsMaterial({ size: 0.07, map: prikTekstur(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const prikker = new THREE.Points(prikGeo, prikMat);
  prikker.frustumCulled = false;
  prikker.renderOrder = 4;
  gruppe.add(prikker);
  let antal = 0;
  let ændret = false;
  const sidste = new THREE.Vector3();
  // side: -1 (Tilbage) eller 1 (Igennem). r: to tilfældige tal fra 0 til 1 (stedet på skærmen)
  function prik(side, farve, [rx, ry]) {
    const i = antal % PRIKKER_HØJST;
    sidste.set(fangerX(side) + (rx - 0.5) * (SKÆRM.bredde - 0.12), SKÆRM.y + (ry - 0.5) * (SKÆRM.højde - 0.12), FANGER.dybde / 2 + 0.02);
    prikPos.set([sidste.x, sidste.y, sidste.z], i * 3);
    prikFarve.set(farve, i * 3);
    antal++;
    prikGeo.setDrawRange(0, Math.min(antal, PRIKKER_HØJST));
    ændret = true;
  }

  // Et glimt, hvor prikken fra den tegnede bølge tændes (så man ser, at den findes ét sted)
  const glimt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glimt.renderOrder = 5;
  glimt.visible = false;
  gruppe.add(glimt);

  // ---------- Kuglerne: de triller på skinnen (uden gnidning) og vender, hvor skinnen er lige så høj som linjen ----------
  const kugleMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(KUGLE_R, 18, 12), new THREE.MeshStandardMaterial({ color: 0xd8dde8, roughness: 0.35, metalness: 0.7 }), KUGLER_HØJST);
  kugleMesh.count = 0;
  kugleMesh.frustumCulled = false;
  gruppe.add(kugleMesh);
  const kugler = Array.from({ length: KUGLER_HØJST }, () => ({ levende: false, x: 0, vx: 0, z: 0, drej: 0, landet: null }));
  const q = new THREE.Quaternion();
  const akse = new THREE.Vector3(0, 0, 1);
  const tP = new THREE.Vector3();
  const én = new THREE.Vector3(1, 1, 1);
  // Starter en kugle ved z (inde i affyreren). landet(side) kaldes, når den er nået ind i en fanger.
  function kugle(z, landet) {
    const k = kugler.find((x) => !x.levende);
    if (!k) return false;
    Object.assign(k, { levende: true, x: -KANT_X - 0.2, vx: startFart(), z, drej: 0, landet });
    t.blink = 1;
    return true;
  }
  function flytKugler(dt) {
    // Små trin (en perle på en snor): x'' = -(g·f' + f'·f''·x'²) / (1 + f'²)
    const trin = Math.max(1, Math.ceil(dt * 240));
    const h = dt / trin;
    let n = 0;
    for (const k of kugler) {
      if (!k.levende) continue;
      for (let s = 0; s < trin; s++) {
        const f1 = hældning(k.x, valg);
        const f2 = (hældning(k.x + 0.002, valg) - hældning(k.x - 0.002, valg)) / 0.004;
        const a = -(TYNGDE * f1 + f1 * f2 * k.vx * k.vx) / (1 + f1 * f1);
        k.vx += a * h;
        const før = k.x;
        k.x += k.vx * h;
        k.drej -= ((k.x - før) * Math.sqrt(1 + f1 * f1)) / KUGLE_R;
      }
      if (k.x < -KANT_X - 0.3 || k.x > KANT_X + 0.3) {
        k.levende = false;
        k.landet?.(k.x < 0 ? -1 : 1);
        continue;
      }
      const f1 = hældning(k.x, valg);
      const l = Math.sqrt(1 + f1 * f1);
      tP.set(k.x - (KUGLE_R * f1) / l, bakkeHøjde(k.x, valg) + KUGLE_R / l, k.z);
      q.setFromAxisAngle(akse, k.drej);
      m4.compose(tP, q, én);
      kugleMesh.setMatrixAt(n++, m4);
    }
    kugleMesh.count = n;
    kugleMesh.instanceMatrix.needsUpdate = true;
  }

  // ---------- Bølgepakken ----------
  // Båndet er en linje (bølgens top og dal) og et blødt skær om den (hvor stor bølgen er). x står fast, y og farverne skiftes.
  const xs = Float32Array.from({ length: N + 1 }, (_, i) => -KANT_X + (2 * KANT_X * i) / N);
  const linjeGeo = new THREE.BufferGeometry();
  const linjePos = new Float32Array((N + 1) * 2 * 3);
  const linjeFarve = new Float32Array((N + 1) * 2 * 3);
  const skærGeo = new THREE.BufferGeometry();
  const skærPos = new Float32Array((N + 1) * 3 * 3);
  const skærFarve = new Float32Array((N + 1) * 3 * 3);
  const linjeIdx = [];
  const skærIdx = [];
  for (let i = 0; i < N; i++) {
    const a = i * 2;
    linjeIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    const b = i * 3;
    skærIdx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5);
  }
  for (const [geo, pos, farve, idx] of [[linjeGeo, linjePos, linjeFarve, linjeIdx], [skærGeo, skærPos, skærFarve, skærIdx]]) {
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(farve, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setIndex(idx);
  }
  const bølgeMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const bølgeLinje = new THREE.Mesh(linjeGeo, bølgeMat);
  const bølgeSkær = new THREE.Mesh(skærGeo, bølgeMat);
  for (const m of [bølgeLinje, bølgeSkær]) {
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 3;
    m.position.z = 0.02;
    gruppe.add(m);
  }
  const amp = new Float32Array(N + 1); // bølgens størrelse lige nu (til testen)
  // p: { t, farve, x1, x2, R, T, θ (pr. x), tider, styrke, slut }
  let p = null;
  function pakke(farve, slags) {
    const x1 = vendepunkt(valg);
    const c = chance(slags, valg);
    p = {
      t: 0, farve, x1, x2: x1 == null ? null : -x1, R: 1 - c, T: c, tider: pakkeTider(valg), styrke: 1,
      θ: Float32Array.from(xs, (x) => (x1 == null ? 0 : svækkelse(x, valg, slags))),
    };
    bølgeLinje.visible = bølgeSkær.visible = true;
  }
  const k = (2 * Math.PI) / PAKKE.λ;
  const ω = (k * PAKKE.fart) / 2; // toppene løber halvt så hurtigt som pakken (sådan er det for en partikel med masse)
  const env = (d) => Math.exp(-(d * d) / (2 * PAKKE.bredde * PAKKE.bredde));
  function tegnPakke(dt) {
    p.t += dt;
    if (p.t >= p.tider.prik) p.styrke = Math.max(0, p.styrke - dt / UDTONING);
    const c = PAKKE.start + PAKKE.fart * p.t;
    const { x1, x2, R, T, θ, farve, styrke } = p;
    const rR = Math.sqrt(R);
    const rT = Math.sqrt(T);
    const ϕ = ω * p.t;
    for (let i = 0; i <= N; i++) {
      const x = xs[i];
      let re, a;
      if (x1 == null) {
        // Over toppen: Pakken løber bare videre (at en lille del også kan prelle af, er udeladt)
        a = env(x - c);
        re = a * Math.cos(k * x - ϕ);
      } else if (x < x1) {
        const ind = env(x - c);
        const ud = rR * env(2 * x1 - x - c);
        a = ind + ud;
        re = ind * Math.cos(k * x - ϕ) + ud * Math.cos(k * (2 * x1 - x) - ϕ);
      } else if (x <= x2) {
        // Inde i bakken: ingen bølgetoppe, kun et skær, der bliver svagere (e^-θ)
        a = env(x - c) * Math.exp(-θ[i]);
        re = 0;
      } else {
        a = rT * env(x - c);
        re = a * Math.cos(k * x - ϕ);
      }
      a = Math.min(1.3, a) * styrke;
      re *= styrke;
      amp[i] = a;
      const y = ENERGI + PAKKE.højde * re;
      // Inde i bakken er der ingen toppe, så skæret er kraftigere, og man kan se det tone ud
      const inde = x1 != null && x > x1 && x <= x2;
      const lys = Math.min(1.6, inde ? 1.5 * a : 0.35 * a + 1.1 * Math.abs(re));
      linjePos.set([x, y - BÅND, 0, x, y + BÅND, 0], i * 6);
      const lf = [farve[0] * lys, farve[1] * lys, farve[2] * lys];
      linjeFarve.set([...lf, ...lf], i * 6);
      const g = 0.08 + (inde ? 0.45 : 0.32) * a;
      skærPos.set([x, ENERGI - g, -0.01, x, y, -0.01, x, ENERGI + g, -0.01], i * 9);
      const s = (inde ? 0.6 : 0.32) * a;
      skærFarve.set([0, 0, 0, farve[0] * s, farve[1] * s, farve[2] * s, 0, 0, 0], i * 9);
    }
    for (const geo of [linjeGeo, skærGeo]) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    }
    // Fangernes skærme lyser, når en pakke er nået ind (så stærkt, som pakken er stor)
    const σ = PAKKE.bredde;
    const venstre = x1 == null ? 0 : rR * andel((-KANT_X - (2 * x1 - c)) / σ);
    const højre = (x1 == null ? 1 : rT) * andel((c - KANT_X) / σ);
    for (const [lys, styrkeNu] of [[skærmLys[0], venstre], [skærmLys[1], højre]]) {
      lys.material.opacity = Math.min(1, 0.85 * styrkeNu) * styrke;
      lys.material.color.setRGB(...farve.map((f) => Math.min(1, f * 0.8)));
    }
    if (styrke <= 0) pakkeStop();
  }
  function pakkeStop() {
    p = null;
    bølgeLinje.visible = bølgeSkær.visible = false;
    amp.fill(0);
    for (const lys of skærmLys) lys.material.opacity = 0;
  }

  const t = { blink: 0, glimt: 0 };
  function opdater(dt) {
    flytKugler(dt);
    if (p) tegnPakke(dt);
    t.blink = Math.max(0, t.blink - dt * (ROLIG ? 3 : 7));
    blinkLys.material.opacity = t.blink;
    t.glimt = Math.max(0, t.glimt - dt * 0.9);
    glimt.visible = t.glimt > 0.01;
    glimt.material.opacity = Math.min(1, t.glimt * 1.6);
    glimt.scale.setScalar(0.35 + 0.7 * t.glimt);
    if (ændret) {
      ændret = false;
      prikGeo.attributes.position.needsUpdate = true;
      prikGeo.attributes.color.needsUpdate = true;
    }
  }

  function ryd() {
    antal = 0;
    prikGeo.setDrawRange(0, 0);
    for (const kk of kugler) kk.levende = false;
    kugleMesh.count = 0;
    pakkeStop();
    t.glimt = 0;
  }

  bygBakke();
  return {
    gruppe,
    t,
    opdater,
    ryd,
    // Bakkens tykkelse og højde (fra delen)
    sæt(nyt) {
      valg = { tykkelse: nyt.tykkelse, højde: nyt.højde };
      bygBakke();
    },
    kugle,
    iLuften: () => kugler.filter((kk) => kk.levende).length,
    kugleX: () => kugler.filter((kk) => kk.levende).map((kk) => kk.x),
    pakke,
    pakkeStop,
    pakkeKører: () => p != null,
    // Er bølgen ved eller inde i bakken lige nu? (mærket "Inde i bakken: bølgen bliver svagere")
    pakkeIBakken() {
      if (!p || p.x1 == null || p.styrke < 1) return false;
      const c = PAKKE.start + PAKKE.fart * p.t;
      return c > p.x1 - 2 * PAKKE.bredde && c < p.x2 + 3 * PAKKE.bredde;
    },
    // Bølgens størrelse lige nu ved x (til testen: efter bakken er den √chancen af det, den var før)
    bølgeVed: (x) => amp[Math.round(((x + KANT_X) / (2 * KANT_X)) * N)] ?? 0,
    pakkeTid: () => p?.t ?? null,
    skærmLys: () => skærmLys.map((l) => l.material.opacity),
    prik,
    antal: () => antal,
    blink: () => { t.blink = 1; },
    glimt() {
      glimt.position.copy(sidste);
      glimt.position.z += 0.01;
      t.glimt = 1;
    },
    // Punkter til mærkerne (i gruppens koordinater): fangerens overkant, under linjen (under bølgens dale), bakkens top og
    // vejen (bordets forkant)
    punkt(hvad, v) {
      if (hvad === 'tilbage' || hvad === 'igennem') return v.set(fangerX(hvad === 'tilbage' ? -1 : 1), BORD_TOP + FANGER.højde + 0.04, FANGER.dybde / 2);
      if (hvad === 'linje') return v.set(-KANT_X + 1.25, ENERGI - PAKKE.højde - 0.06, 0);
      if (hvad === 'bakke') return v.set(0, Math.max(valg.højde, ENERGI) + 0.08, 0);
      return v.set(-KANT_X + 1.4, BORD_TOP - 0.16, DYBDE / 2 + 0.35);
    },
    // Til kameraet: hele scenen i gruppens koordinater (bakken højst ved den højeste højde)
    kasse: () => new THREE.Box3(new THREE.Vector3(-KANT_X - FANGER.bredde - 0.1, BORD_TOP - 0.16, -FANGER.dybde / 2 - 0.2), new THREE.Vector3(KANT_X + FANGER.bredde + 0.1, Math.max(FANGER.højde + BORD_TOP, valg.højde) + 0.1, FANGER.dybde / 2 + 0.2)),
  };
}
