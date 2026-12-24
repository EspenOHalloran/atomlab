// Gryden med brændende olie (Ild 3, trin 4, docs/plan-ild-3.md afsnit 3b): en kogeplade på bordet, en gryde, hvis
// forreste halvdel er gennemsigtig (så man kan se vandet synke, B14), olien, tre flammer på olien, låget ved siden af og
// vandets tre dele, som scenen viser én gang efter gættet: (1) vandet synker ned under olien, (2) det koger på et øjeblik
// og bliver til damp, (3) dampen kaster brændende olie op (en lille ildkugle, der toner væk). Roligt (fakta-ild.md afsnit
// 13): ingen lyd, ingen rystelse, og ildkuglen er mindre og langsommere end i virkeligheden ("Ærligt talt"). Med
// "reducer bevægelse" (ROLIG) står de tre dele som stillbilleder, og ildkuglen vokser ikke. Alt bevæger sig med dt, så det
// står stille under pause. Gryden findes kun i turen, ikke i laboratoriet (planens spørgsmål 3).
// Tegnet i bordets koordinater (js/ild/bord.js): Gryden står midt på bordet, hvor lyset og gasbrænderen ellers står.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { lavFlamme } from '../flamme.js';
import { lavPartikler, BORD_Y } from './bord.js';

const R = 1.25; // grydens radius
const H = 1.35; // grydens højde
const PLADE_H = 0.28; // kogepladen
export const GRYDE_BUND = BORD_Y + PLADE_H + 0.05;
export const GRYDE_KANT = GRYDE_BUND + H;
export const OLIE_Y = GRYDE_BUND + 0.72; // oliens overflade
const LÅG_VED = new THREE.Vector3(3.15, BORD_Y + R * 0.72 + 0.1, -0.45); // låget står på kant ved siden af gryden og hælder bagud
const LÅG_OVER = new THREE.Vector3(0, GRYDE_KANT + 1.5, 0);
const LÅG_PÅ = new THREE.Vector3(0, GRYDE_KANT + 0.05, 0);
const LÅG_TID = ROLIG ? 0.3 : 1.15; // sekunder om at lægge låget på
// Vandets tidslinje i sekunder (ca. 4,4 s i alt, B10). ROLIG: tre stillbilleder på 1,6 s hver
const DEL_2 = ROLIG ? 1.6 : 1.6;
const DEL_3 = ROLIG ? 3.2 : 2.5;
const VAND_SLUT = ROLIG ? 4.8 : 4.4;
const DRÅBER = 7;
const BOBLER = LAV_KVALITET ? 50 : 90;
const KUGLE = LAV_KVALITET ? 55 : 100; // prikker i ildkuglen (og halvt så mange i dens lyse kerne)
const RØG = LAV_KVALITET ? 40 : 70;

export function lavGryde() {
  const gruppe = new THREE.Group();
  const geoer = [];
  const mater = [];
  const net = (geo, mat) => {
    geoer.push(geo);
    if (!mater.includes(mat)) mater.push(mat);
    return new THREE.Mesh(geo, mat);
  };

  // Kogepladen: sort glas med en kogezone, der gløder rødt (og toner væk, når den slukkes) og en lille rød lampe foran
  const pladeMat = new THREE.MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.18, metalness: 0.2 });
  const plade = net(new THREE.BoxGeometry(3.4, PLADE_H, 2.8), pladeMat);
  plade.position.set(0, BORD_Y + PLADE_H / 2, -0.2);
  const zoneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.18, 0.05), transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
  const zone = net(new THREE.TorusGeometry(R + 0.12, 0.06, 6, 56), zoneMat);
  zone.rotation.x = Math.PI / 2;
  zone.position.y = BORD_Y + PLADE_H + 0.01;
  const skærMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.08, 0.02), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const skær = net(new THREE.RingGeometry(R - 0.1, R + 0.45, 56), skærMat);
  skær.rotation.x = -Math.PI / 2;
  skær.position.y = BORD_Y + PLADE_H + 0.006;
  const lampeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.25, 0.08) });
  const lampe = net(new THREE.SphereGeometry(0.06, 10, 8), lampeMat);
  lampe.position.set(1.35, BORD_Y + PLADE_H / 2, 1.21);
  const knapMat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.5, metalness: 0.4 });
  const knap = net(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 20), knapMat);
  knap.rotation.x = Math.PI / 2;
  knap.position.set(0.95, BORD_Y + PLADE_H / 2, 1.23);
  gruppe.add(plade, zone, skær, lampe, knap);

  // Gryden: den bageste halvdel af stål (begge sider tegnes, så man ser indersiden), den forreste halvdel gennemsigtig,
  // en kant hele vejen rundt og to håndtag. Så passer låget, og man kan stadig se ind
  const stål = new THREE.MeshStandardMaterial({ color: 0x8d939c, roughness: 0.38, metalness: 0.85, envMapIntensity: 0.6, side: THREE.DoubleSide });
  const bag = net(new THREE.CylinderGeometry(R, R * 0.97, H, 56, 1, true, Math.PI / 2, Math.PI), stål);
  bag.position.y = GRYDE_BUND + H / 2;
  const forMat = new THREE.MeshStandardMaterial({ color: 0xb8c4d2, roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  const forside = net(new THREE.CylinderGeometry(R, R * 0.97, H, 56, 1, true, -Math.PI / 2, Math.PI), forMat);
  forside.position.y = bag.position.y;
  forside.renderOrder = 7;
  const bund = net(new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.06, 56), stål);
  bund.position.y = GRYDE_BUND + 0.03;
  const kant = net(new THREE.TorusGeometry(R, 0.05, 8, 64), stål);
  kant.rotation.x = Math.PI / 2;
  kant.position.y = GRYDE_KANT;
  const hankMat = new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.6 });
  const hanke = [];
  for (const s of [-1, 1]) {
    const hank = net(new THREE.BoxGeometry(0.55, 0.14, 0.42), hankMat);
    hank.position.set(s * (R + 0.25), GRYDE_KANT - 0.22, 0);
    gruppe.add(hank);
    hanke.push(hank);
  }
  gruppe.add(bag, forside, bund, kant);

  // Olien: en gul-brun væske, der lyser lidt orange af ilden over den
  const olieH = OLIE_Y - GRYDE_BUND - 0.06;
  const olieMat = new THREE.MeshStandardMaterial({ color: 0xc98a1c, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.78, depthWrite: false, emissive: 0xff7a1a, emissiveIntensity: 0.35 });
  const olie = net(new THREE.CylinderGeometry(R * 0.955, R * 0.94, olieH, 56), olieMat);
  olie.position.y = GRYDE_BUND + 0.06 + olieH / 2;
  olie.renderOrder = 3;
  gruppe.add(olie);

  // Tre flammer på olien (bred og uregelmæssig, gul af sod). Kun den midterste lyser bordet op
  const flammer = [
    { f: lavFlamme({ bredde: 0.6, højde: 2.4, lys: true }), x: 0, z: 0 },
    { f: lavFlamme({ bredde: 0.45, højde: 1.75 }), x: -0.6, z: -0.25 },
    { f: lavFlamme({ bredde: 0.45, højde: 1.95 }), x: 0.58, z: -0.15 },
  ];
  for (const { f, x, z } of flammer) {
    f.gruppe.position.set(x, OLIE_Y, z);
    gruppe.add(f.gruppe);
  }
  // Ildkuglens eget lys (kun et kort øjeblik)
  const kugleLys = new THREE.PointLight(0xffa04a, 0, 18, 1.6);
  kugleLys.position.set(0, OLIE_Y + 2.2, 0.5);
  gruppe.add(kugleLys);

  // Røgen fra ilden (mørk og svag) og den lille smule røg, der siver ud under låget, når ilden er gået ud
  const røg = lavPartikler(RØG, 0x15110e);
  gruppe.add(røg.punkter);
  // Dampens bobler i olien (hvide) og ildkuglen (gul-orange og lysende)
  const bobler = lavPartikler(BOBLER, 0xf2f6fa);
  bobler.punkter.renderOrder = 8;
  gruppe.add(bobler.punkter);
  const kugle = lavPartikler(KUGLE, new THREE.Color(1.9, 0.6, 0.13), THREE.AdditiveBlending);
  kugle.punkter.renderOrder = 9;
  const kerne = lavPartikler(Math.round(KUGLE / 2), new THREE.Color(2.0, 1.55, 0.75), THREE.AdditiveBlending);
  kerne.punkter.renderOrder = 10;
  gruppe.add(kugle.punkter, kerne.punkter);

  // Koppen, vandet hældes fra (kun under vandets tre dele), og vanddråberne
  const kop = new THREE.Group();
  const kopMat = new THREE.MeshStandardMaterial({ color: 0xdcecff, roughness: 0.15, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const kopVæg = net(new THREE.CylinderGeometry(0.42, 0.36, 0.95, 28, 1, true), kopMat);
  const kopVandMat = new THREE.MeshStandardMaterial({ color: 0x2f78d0, roughness: 0.2, transparent: true, opacity: 0.7, depthWrite: false });
  const kopVand = net(new THREE.CylinderGeometry(0.39, 0.35, 0.5, 24), kopVandMat);
  kopVand.position.y = -0.2;
  kop.add(kopVæg, kopVand);
  const kopPivot = new THREE.Group(); // koppen vipper om sin højre kant (der, hvor vandet løber ud)
  kopPivot.position.set(-0.55, GRYDE_KANT + 1.9, 0.3);
  kop.position.set(-0.42, -0.47, 0);
  kopPivot.add(kop);
  kopPivot.visible = false;
  gruppe.add(kopPivot);
  const dråbeMat = new THREE.MeshStandardMaterial({ color: 0x3d8fe6, roughness: 0.15, emissive: 0x1b4f9a, emissiveIntensity: 0.6 });
  const dråbeGeo = new THREE.SphereGeometry(0.12, 12, 10);
  geoer.push(dråbeGeo);
  mater.push(dråbeMat);
  const dråber = Array.from({ length: DRÅBER }, (_, i) => {
    const m = new THREE.Mesh(dråbeGeo, dråbeMat);
    m.visible = false;
    gruppe.add(m);
    // Hvor dråben lander i olien (x) og ligger på bunden, og hvornår den slipper koppen
    return { m, x: -0.7 + i * 0.23 + (Math.random() - 0.5) * 0.1, z: 0.2 + Math.random() * 0.45, slip: 0.35 + i * 0.09, y: 0, v: 0 };
  });

  // Låget: en skive af stål med en lille hvælving og en sort knop. Det står op ved siden af gryden og kan lægges på
  const låg = new THREE.Group();
  const lågMat = new THREE.MeshStandardMaterial({ color: 0x737a84, roughness: 0.4, metalness: 0.7, envMapIntensity: 0.2 });
  const skive = net(new THREE.CylinderGeometry(R + 0.07, R + 0.07, 0.05, 56), lågMat);
  const HR = (R + 0.05) / Math.sin(0.47); // hvælvingen går helt ud til kanten
  const hvælv = net(new THREE.SphereGeometry(HR, 48, 6, 0, Math.PI * 2, 0, 0.47), lågMat);
  hvælv.position.y = -HR * Math.cos(0.47) + 0.02;
  const lågKnop = net(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 16), hankMat);
  lågKnop.position.y = HR * (1 - Math.cos(0.47)) + 0.12;
  låg.add(skive, hvælv, lågKnop);
  gruppe.add(låg);

  // ---------- Tilstanden ----------
  const t = {
    plade: 1, pladeMål: 1, // kogepladen: 1 tændt … 0 slukket (gløden toner væk)
    låg: 0, lågMål: 0, // 0 ved siden af … 1 på gryden
    vand: -1, // sekunder inde i vandets tre dele (-1: ikke vist endnu)
    vandSet: false, // vandets tre dele er vist (eller sprunget over)
    flamme: 1, // flammernes størrelse (bliver større et øjeblik, når olien kastes op)
    røgUd: 0, // sekunder, røgen stadig siver ud under låget
  };
  let brænder = true;
  let røgTæller = 0;
  let kugleSendt = false;
  let boblerSendt = false;
  const tV = new THREE.Vector3();
  const tV2 = new THREE.Vector3();
  const qVed = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.8, 0, 0)); // står på kant og hælder bagud, så det ses som et låg
  const qPå = new THREE.Quaternion();
  const glid = (nu, mål, fart, dt) => nu + (mål - nu) * (1 - Math.exp(-dt * fart));

  function nulstil() {
    Object.assign(t, { plade: 1, pladeMål: 1, låg: 0, lågMål: 0, vand: -1, vandSet: false, flamme: 1, røgUd: 0 });
    brænder = true;
    kugleSendt = boblerSendt = false;
    for (const { f } of flammer) f.straks({ lys: 1, sod: 1, tyngde: 1, bøj: 0 });
    røg.ryd();
    bobler.ryd();
    kugle.ryd();
    kerne.ryd();
    kopPivot.visible = false;
    for (const d of dråber) d.m.visible = false;
    stilLåg();
  }

  // Låget langs sin vej: op fra pladen ved siden af, over gryden og ned på kanten (jævnt, så det kan følges)
  function stilLåg() {
    const s = t.låg;
    if (s < 0.62) {
      const u = THREE.MathUtils.smoothstep(s / 0.62, 0, 1);
      låg.position.lerpVectors(LÅG_VED, LÅG_OVER, u);
      låg.position.y += Math.sin(u * Math.PI) * 0.8;
      låg.quaternion.slerpQuaternions(qVed, qPå, u);
    } else {
      const u = THREE.MathUtils.smoothstep((s - 0.62) / 0.38, 0, 1);
      låg.position.lerpVectors(LÅG_OVER, LÅG_PÅ, u);
      låg.quaternion.copy(qPå);
    }
  }

  // Vandets tre dele: koppen vipper, dråberne falder og synker (1), de bliver til bobler af damp (2), og dampen kaster
  // brændende olie op som en lille ildkugle, der toner væk (3)
  function vandet(dt) {
    const v = t.vand;
    // Koppen: kommer frem og vipper (ROLIG: vippet med det samme), og toner væk i del 3
    kopPivot.visible = v < DEL_3 + 0.3;
    kopPivot.rotation.z = -2.0 * (ROLIG ? 1 : THREE.MathUtils.smoothstep(v, 0, 0.45));
    kopMat.opacity = 0.18 * (v < DEL_3 ? 1 : Math.max(0, 1 - (v - DEL_3) / 0.3));
    kopVandMat.opacity = 0.7 * Math.max(0, 1 - Math.max(0, v - 0.3) / 0.6);
    // Dråberne: ud af koppen, ned gennem luften og olien (de er tungere), og så ligger de på bunden
    const lip = tV.copy(kopPivot.position).add(tV2.set(0.05, -0.08, 0));
    for (const d of dråber) {
      if (v < DEL_2) {
        if (ROLIG) {
          d.m.visible = true;
          d.m.position.set(d.x, GRYDE_BUND + 0.18, d.z);
          d.m.scale.setScalar(1);
          continue;
        }
        if (v < d.slip) { d.m.visible = false; d.y = lip.y; d.v = 0; continue; }
        d.m.visible = true;
        const iOlie = d.y < OLIE_Y;
        d.v = iOlie ? Math.max(d.v * (1 - dt * 6), -0.9) : d.v - 9.8 * dt * 0.55;
        d.y = Math.max(GRYDE_BUND + 0.18, d.y + d.v * dt);
        const u = Math.min(1, (v - d.slip) / 0.35);
        d.m.position.set(lip.x + (d.x - lip.x) * u, d.y, lip.z + (d.z - lip.z) * u);
        d.m.scale.set(1, iOlie ? 1 : 1.25, 1);
      } else {
        // Del 2: Dråberne bliver til damp (de krymper, og bobler stiger op)
        const k = ROLIG ? 0 : Math.max(0, 1 - (v - DEL_2) / 0.45);
        d.m.visible = k > 0.02;
        d.m.scale.setScalar(k);
      }
    }
    if (v >= DEL_2 && v < DEL_3 + 0.4) {
      if (ROLIG) {
        if (!boblerSendt) {
          boblerSendt = true;
          for (let i = 0; i < 26; i++) {
            const d = dråber[i % DRÅBER];
            tV.set(d.x + (Math.random() - 0.5) * 0.5, GRYDE_BUND + 0.2 + Math.random() * (OLIE_Y - GRYDE_BUND - 0.3), d.z + (Math.random() - 0.5) * 0.3);
            bobler.ny(tV, tV2.set(0, 0, 0), DEL_3 - DEL_2, 0.2, 0.24, 0.95);
          }
        }
      } else {
        // Mange bobler fra bunden, der stiger hurtigt op (det koger på et øjeblik)
        const n = Math.round(dt * (LAV_KVALITET ? 70 : 120));
        for (let i = 0; i < n; i++) {
          const d = dråber[Math.floor(Math.random() * DRÅBER)];
          tV.set(d.x + (Math.random() - 0.5) * 0.35, GRYDE_BUND + 0.2, d.z + (Math.random() - 0.5) * 0.3);
          bobler.ny(tV, tV2.set((Math.random() - 0.5) * 0.4, 1.8 + Math.random() * 1.4, 0), 0.4, 0.12, 0.34, 1);
        }
      }
    }
    // Del 3: Dampen kaster olien op. En lille ildkugle af gule prikker, der stiger, breder sig og toner væk
    if (v >= DEL_3 && !kugleSendt) {
      kugleSendt = true;
      const n = ROLIG ? 14 : KUGLE;
      for (let i = 0; i < n; i++) {
        tV.set((Math.random() - 0.5) * 1.4, OLIE_Y + 0.1, (Math.random() - 0.5) * 0.8);
        if (ROLIG) {
          // Et stillbillede: små dråber, der står lidt over gryden, og som ikke vokser
          tV.y += 0.4 + Math.random() * 1.4;
          kugle.ny(tV, tV2.set(0, 0, 0), VAND_SLUT - DEL_3 + 0.4, 0.32, 0.32, 0.9);
        } else {
          const vink = Math.random() * Math.PI * 2;
          const ud = 0.4 + Math.random() * 1.0;
          kugle.ny(tV, tV2.set(Math.cos(vink) * ud, 2.4 + Math.random() * 2.0, Math.sin(vink) * ud * 0.5), 1.3 + Math.random() * 0.6, 0.3, 1.25, 0.75);
          if (i % 2) kerne.ny(tV, tV2.multiplyScalar(0.8), 0.8 + Math.random() * 0.4, 0.22, 0.75, 0.9);
        }
      }
    }
    // Flammerne blusser op et øjeblik og falder til ro igen (ikke med ROLIG)
    const blus = ROLIG ? 0 : Math.max(0, Math.sin(Math.PI * THREE.MathUtils.clamp((v - DEL_3) / 1.3, 0, 1)));
    t.flamme = 1 + 0.55 * blus;
    kugleLys.intensity = ROLIG ? 0 : 26 * blus;
    if (v >= VAND_SLUT) slutVand();
  }

  function slutVand() {
    t.vand = VAND_SLUT;
    t.vandSet = true;
    t.flamme = 1;
    kugleLys.intensity = 0;
    kopPivot.visible = false;
    for (const d of dråber) d.m.visible = false;
    bobler.ryd();
  }

  function opdater(dt, kamera) {
    if (!gruppe.visible) return;
    // Kogepladen
    t.plade = glid(t.plade, t.pladeMål, ROLIG ? 20 : 1.4, dt);
    if (t.pladeMål === 0 && t.plade < 0.01) t.plade = 0;
    zoneMat.opacity = t.plade;
    skærMat.opacity = 0.5 * t.plade;
    lampe.visible = t.pladeMål > 0;
    // Vandet
    if (t.vand >= 0 && !t.vandSet) {
      t.vand += dt;
      vandet(dt);
    }
    // Låget
    if (t.låg !== t.lågMål) {
      t.låg = t.lågMål > t.låg ? Math.min(t.lågMål, t.låg + dt / LÅG_TID) : Math.max(t.lågMål, t.låg - dt / LÅG_TID);
      stilLåg();
    }
    // Under låget går ilden ud (ingen ny luft), og flammerne trykkes ned, mens låget kommer
    if (brænder && t.låg > 0.86) {
      brænder = false;
      for (const { f } of flammer) f.sæt({ lys: 0 }, { lys: ROLIG ? 12 : 3.2 });
      t.røgUd = ROLIG ? 0 : 2.4;
    }
    const tryk = 1 - 0.75 * THREE.MathUtils.smoothstep(t.låg, 0.55, 0.95);
    for (const { f } of flammer) {
      f.opdater(dt, kamera);
      f.gruppe.scale.set(1, t.flamme * tryk, 1);
    }
    const ild = flammer[0].f.nu.lys;
    olieMat.emissiveIntensity = 0.12 + 0.35 * ild + 0.25 * (t.flamme - 1);
    // Røgen: mørk og svag fra flammernes spids, og bagefter lidt lys røg, der siver ud ved lågets kant
    if (ild > 0.3 || t.røgUd > 0) {
      røgTæller += dt * (t.røgUd > 0 ? 8 : 9) * (LAV_KVALITET ? 0.7 : 1);
      t.røgUd = Math.max(0, t.røgUd - dt);
      while (røgTæller > 1) {
        røgTæller -= 1;
        if (t.røgUd > 0 && ild < 0.3) {
          const vink = Math.random() < 0.5 ? 0.15 : Math.PI - 0.15;
          tV.set(Math.cos(vink) * (R + 0.05), GRYDE_KANT + 0.08, 0.3);
          røg.ny(tV, tV2.set(Math.cos(vink) * 0.25, 0.5 + Math.random() * 0.3, 0), 2.2, 0.15, 0.6, 0.18);
        } else {
          tV.set((Math.random() - 0.5) * 1.0, OLIE_Y + 2.2 * t.flamme, (Math.random() - 0.5) * 0.5);
          røg.ny(tV, tV2.set((Math.random() - 0.5) * 0.2, 1.0 + Math.random() * 0.4, 0), 2.6, 0.3, 1.3, 0.3);
        }
      }
    }
    røg.opdater(dt, (x, d) => {
      x.p.addScaledVector(x.v, d);
      x.p.x += Math.sin(x.alder * 1.8 + x.frø) * 0.1 * d;
    });
    bobler.opdater(dt, (x, d) => {
      x.p.addScaledVector(x.v, d);
      if (x.p.y > OLIE_Y) x.alder = x.liv; // boblen brister i overfladen
    });
    const kugleFlyt = (x, d) => {
      x.p.addScaledVector(x.v, d);
      x.v.multiplyScalar(1 - d * 1.6); // bremses af luften og stiger langsommere
      x.v.y += 0.6 * d;
    };
    kugle.opdater(dt, kugleFlyt);
    kerne.opdater(dt, kugleFlyt);
  }

  nulstil();

  return {
    gruppe,
    t,
    væk: [plade, knap, bag, bund, kant, ...hanke, skive, hvælv, lågKnop], // de former, bordet fra Blender bytter ud (js/ild/bord-blender.js)
    lampe,
    låg, // et tryk på låget lægger det på (js/ild.js)
    nulstil,
    opdater,
    // Vandets tre dele (én gang, efter gættet)
    startVand() {
      if (t.vand >= 0 || t.vandSet) return;
      t.vand = 0;
    },
    // "Næste ›" under vandet: Vandet er set, og gryden brænder som før
    springVand() {
      if (t.vandSet) return;
      kugle.ryd();
      kerne.ryd();
      slutVand();
    },
    // Hvilken af vandets tre dele scenen viser (0: ikke startet, 1-3, 4: færdig)
    vandDel: () => (t.vandSet ? 4 : t.vand < 0 ? 0 : t.vand < DEL_2 ? 1 : t.vand < DEL_3 ? 2 : 3),
    lægLåg() {
      t.lågMål = 1;
    },
    brænder: () => flammer.some(({ f }) => f.brænder()),
    // Til tests
    tilstand: () => ({ plade: t.plade, låg: t.låg, vand: t.vand, vandSet: t.vandSet, flamme: flammer[0].f.nu.lys, kugle: kugle.levende(), bobler: bobler.levende(), dråber: dråber.filter((d) => d.m.visible).length, størst: t.flamme }),
    frigiv() {
      for (const g of geoer) g.dispose();
      for (const m of mater) m.dispose();
      for (const { f } of flammer) f.frigiv();
      røg.frigiv();
      bobler.frigiv();
      kugle.frigiv();
      kerne.frigiv();
      kugleLys.dispose();
      gruppe.removeFromParent();
    },
  };
}
