// Kransen i Låsens trin 4 "rytme" (Kvantefysik, forløb 5): en ring på højkant med låsen 21 i midten. For hvert nyt tal løber lyset videre i
// rillen, og en lampe med tallet kommer på. Kommer 2 igen, lukker ringen sig, og lamperne blinker i takt, ét blink rundt for hver rytme.
// Fra starten er kun 2 fremme, så antallet ikke er røbet. Formerne (krans_*, lampe_*) er fra lav_laas.py. Lyset og tallene er i koden, for de
// skifter. Låsen og blokkene stilles af js/kvante/laas.js.
import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';

// Målene fra lav_laas.py
export const KRANS = { r: 1.2, y: 1.88, plade: 1.08 };
const LED = 144; // lysets ring i rillen: så mange stykker
const STYK = ROLIG ? 0.2 : 0.42; // sekunder fra lampe til lampe
const BLINK = ROLIG ? 0.6 : 2.6; // sekunder: to gange rundt
const HALV = 2; // den tredje lampe (halvdelen af rytmen) er den, der åbner låsen
const klem = (u) => Math.max(0, Math.min(1, u));

// tal: rækken, fx [2, 4, 8, 16, 11, 1]. lavSkrift: tallene på et lærred (laas.js)
export function lavKrans({ tal, lavSkrift }) {
  const n = tal.length;
  const gruppe = new THREE.Group();
  const lys = new THREE.Mesh(new THREE.RingGeometry(KRANS.r - 0.04, KRANS.r + 0.04, LED, 1, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.05, 0.3), side: THREE.DoubleSide }));
  lys.scale.x = -1; // (med uret)
  lys.position.set(0, KRANS.y, 0.034);
  lys.userData.skrift = true; // (hører til koden, så det bliver, når formerne skiftes)
  gruppe.add(lys);
  const lamper = tal.map((t, i) => {
    const g = new THREE.Group();
    const a = (i / n) * 2 * Math.PI;
    g.position.set(KRANS.r * Math.sin(a), KRANS.y + KRANS.r * Math.cos(a), 0.045);
    const glas = new THREE.MeshStandardMaterial({ color: 0x8c7a5c, roughness: 0.35, emissive: 0xffa040, emissiveIntensity: 0 });
    const skrift = lavSkrift(0.47, 0.36, 0x140a03, 128);
    skrift.skriv(String(t));
    skrift.net.position.z = 0.19;
    g.add(skrift.net);
    gruppe.add(g);
    return { g, glas };
  });

  let mål = 1; // så mange tal er trykket frem (n + 1: 2 er kommet igen)
  let frem = 0; // så langt er lyset løbet, i lamper
  let blink = 0; // 0 til 1, når ringen er lukket
  let tid = 0;

  const FARVE = lys.material.color.clone();
  function stil() {
    lys.material.color.copy(FARVE);
    lys.visible = frem > 0;
    lys.geometry.setDrawRange(0, 6 * Math.round((LED * Math.min(n, frem)) / n));
    const færdig = blink >= 1;
    lamper.forEach(({ g, glas }, i) => {
      const op = klem((frem - i) * 3 + 1); // (den vokser det sidste stykke, lyset løber)
      g.visible = op > 0;
      g.scale.setScalar(op < 1 ? Math.max(0.01, op * (1 + 0.5 * Math.sin(Math.PI * op))) : 1);
      let k = 0.62;
      if (blink > 0 && !færdig) k = ROLIG ? 0.9 : 0.25 + 0.7 * Math.exp(-1.1 * ((blink * 2 * n - i + n) % n)); // lyset løber rundt
      else if (færdig) k = i === HALV ? 0.86 + 0.1 * Math.sin(tid * 2.4) : 0.26;
      glas.emissiveIntensity = k;
    });
  }

  return {
    gruppe,
    lamper: lamper.map((l) => l.g),
    klæd(pynt) {
      pynt.sæt('krans_lak', gruppe);
      pynt.sæt('krans_metal', gruppe);
      for (const { g, glas } of lamper) { pynt.sæt('lampe_metal', g); pynt.sæt('lampe_glas', g).material = glas; }
    },
    // De enkle klodser (?simpel). sæt(gruppe, form, farve)
    simple(sæt, træ, guld) {
      sæt(gruppe, new THREE.BoxGeometry(1.55, 0.2, 0.95).translate(0, 0.1, 0), træ);
      sæt(gruppe, new THREE.BoxGeometry(0.12, 0.9, 0.08).translate(0, 0.62, -0.06), guld);
      sæt(gruppe, new THREE.BoxGeometry(1.02, 0.05, 0.46).translate(0, KRANS.plade - 0.025, 0), guld);
      sæt(gruppe, new THREE.TorusGeometry(KRANS.r, 0.07, 6, 48).scale(1, 1, 0.4).translate(0, KRANS.y, 0), guld);
      for (const { g, glas } of lamper) {
        sæt(g, new THREE.CylinderGeometry(0.31, 0.31, 0.14, 24).rotateX(Math.PI / 2).translate(0, 0, 0.07), guld);
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.17, 24).rotateX(Math.PI / 2).translate(0, 0, 0.085), glas));
      }
    },
    nulstil() { mål = 1; frem = blink = 0; stil(); },
    // Laboratoriet (laas-egen.js): ingen lamper, for rytmen kan være 396 lang. k er, hvor langt lyset er nået (0-1), og styrke dets lys
    egen(k, styrke) {
      for (const { g } of lamper) g.visible = false;
      lys.visible = k > 0 && styrke > 0.01;
      lys.geometry.setDrawRange(0, 6 * Math.round(LED * k));
      lys.material.color.copy(FARVE).multiplyScalar(styrke);
    },
    næste() { if (mål <= n) mål++; },
    // Giver sand, når noget har flyttet sig (skyggen regnes igen)
    opdater(dt) {
      tid += dt;
      const før = frem;
      if (frem < mål - 1) {
        frem = Math.min(mål - 1, frem + (dt / STYK) * Math.max(1, mål - 1 - frem));
        if (Math.floor(frem + 1e-6) > Math.floor(før + 1e-6)) { if (frem >= n) lyd.klaret(); else lyd.streng(1 + 0.25 * Math.floor(frem + 1e-6)); }
      } else if (frem >= n && blink < 1) blink = Math.min(1, blink + dt / BLINK);
      stil();
      return frem !== før;
    },
    tal: () => mål,
    kører: () => frem < mål - 1 || (frem >= n && blink < 1),
    lukket: () => frem >= n,
    færdig: () => blink >= 1,
  };
}
