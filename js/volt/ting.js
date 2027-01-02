// De ting, man kan sætte på bordet "Derhjemme" i laboratoriet ud over elkedlen: spilcomputeren og telefonen med sin oplader. Formerne er fra
// Blender (billeder/volt/lav_ting.py, hentes i js/volt/hjem-blender.js) eller de simple her. Det, der følger strømmen, laves i koden: spillet på
// skærmen, blæserne med deres lys og telefonens batteri. Hvad hver ting bruger, står i HJEMME i js/data/volt.js.
// Et tryk på skærmen får figuren i spillet til at hoppe (det står ingen steder, stilguiden C3).

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lavMateriale, medTone } from './lys.js';

const FOD = 1.35;
// Stykkerne: [x, y, z, drejet, lænet], som PLADS i lav_ting.py
const PLADS = {
  spil: { taarn: [-3.45, FOD, -0.5, 0.16, 0], skaerm: [2.95, FOD, -1.5, -0.12, 0], taster: [2.5, FOD, 3.1, -0.06, 0] },
  oplader: { daase: [-3.6, FOD, 0.2, 0.1, 0], mobil: [2.5, FOD + 0.55, 0.9, -0.14, -0.2], staa: [2.5, FOD, 0.9, -0.14, 0] },
};
const [BLÆSERE, BLÆSER_Z] = [[2.35, 5.75, 9.15], 3.98];
// Knappens hængsel (den røde knap er den samme på alle tingene), og hvor mærket og den gule ring står
export const KNAP = { elkedel: [-6.1, 14.28, 0], spil: [-2.1, FOD + 11.22, 1.6], oplader: [-2.35, FOD + 1.46, 2.95] };
// Tingens skygge på cyklisterne: en keglestub (radius forneden, foroven og højden)
export const SKYGGE = { elkedel: [6.9, 5.2, 13], spil: [6.4, 6.0, 12], oplader: [4.6, 3.6, 10.5] };

// ---------- Spillet på skærmen: en lille figur løber og hopper over kasser (96 × 60 punkter) ----------
function lavSpil() {
  const c = Object.assign(document.createElement('canvas'), { width: 96, height: 60 });
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  const JORD = 49, X = 20;
  let ur = 0, vej = 0, y = 0, vy = 0, point = 0;
  let kasser = [70, 118, 158];
  const hop = () => { if (y === 0) vy = 74; };
  function tegn() {
    g.fillStyle = '#14265c'; g.fillRect(0, 0, 96, 60);
    g.fillStyle = '#dfe9ff'; for (let i = 0; i < 14; i++) g.fillRect((i * 37 + 96 * 9 - Math.floor(vej * 0.05)) % 96, (i * 17) % 26, 1, 1);
    g.fillStyle = '#ffd34d'; g.fillRect(74, 7, 8, 8);
    for (const [fart, farve, høj, n] of [[0.18, '#24418c', 20, 40], [0.4, '#2f62b0', 12, 28]]) {
      g.fillStyle = farve;
      for (let x = 0; x < 96; x++) { const h = høj * (0.55 + 0.45 * Math.sin(((x + vej * fart) * 6.283) / n)); g.fillRect(x, JORD - h, 1, h); }
    }
    g.fillStyle = '#3fbf5a'; g.fillRect(0, JORD, 96, 3);
    g.fillStyle = '#7a4a24'; g.fillRect(0, JORD + 3, 96, 8);
    g.fillStyle = '#5b3517'; for (let x = -(Math.floor(vej) % 12); x < 96; x += 12) g.fillRect(x, JORD + 5, 5, 2);
    g.fillStyle = '#ff8a3c'; for (const k of kasser) { g.fillRect(Math.round(k), JORD - 7, 7, 7); g.fillStyle = '#b3541a'; g.fillRect(Math.round(k) + 2, JORD - 5, 3, 3); g.fillStyle = '#ff8a3c'; }
    const fy = Math.round(JORD - 10 - y), ben = y > 0 ? 1 : Math.floor(ur * 9) % 2;
    g.fillStyle = '#ffffff'; g.fillRect(X, fy, 6, 7);
    g.fillStyle = '#5fe3ff'; g.fillRect(X + 2, fy + 1, 4, 3);
    g.fillStyle = '#ff5050'; g.fillRect(X - 2, fy + 3, 2, 3);
    g.fillStyle = '#ffffff'; g.fillRect(X + (ben ? 0 : 1), fy + 7, 2, 3); g.fillRect(X + (ben ? 4 : 3), fy + 7, 2, 3);
    g.fillStyle = '#ffffff'; for (let i = 0; i < Math.min(10, point % 11); i++) g.fillRect(4 + i * 4, 4, 2, 3);
    t.needsUpdate = true;
  }
  tegn();
  let ventet = 0;
  return {
    t, hop,
    point: () => point,
    opdater(dt) {
      const d = Math.min(dt, 0.05);
      ur += d;
      vej += 34 * d;
      kasser = kasser.map((k) => k - 34 * d);
      if (kasser[0] < -8) { kasser = [...kasser.slice(1), kasser[2] + 36 + ((point * 13) % 26)]; point++; }
      if (kasser.some((k) => k > X + 2 && k < X + 15)) hop();
      vy -= 190 * d;
      y = Math.max(0, y + vy * d);
      if (y === 0) vy = Math.max(0, vy);
      if ((ventet += d) < (ROLIG ? 0.25 : 0.06)) return;
      ventet = 0;
      tegn();
    },
  };
}

// ---------- Telefonens skærm: batteriet, der fyldes ----------
function lavTelefon() {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 256 });
  const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  let vist = -1;
  return {
    t,
    vis(procent, lader) {
      const nøgle = Math.floor(procent) * 2 + (lader ? 1 : 0);
      if (nøgle === vist) return;
      vist = nøgle;
      const bag = g.createLinearGradient(0, 0, 0, 256);
      bag.addColorStop(0, '#12305e'); bag.addColorStop(1, '#0a5a50');
      g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256);
      g.fillStyle = bag; g.beginPath(); g.roundRect(1, 1, 126, 254, 12); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(34, 62, 60, 106, 10); g.stroke();
      g.fillStyle = '#fff'; g.fillRect(52, 50, 24, 9);
      const h = (92 * Math.floor(procent)) / 100;
      g.fillStyle = lader ? '#4fe07a' : '#9fb4c8'; g.fillRect(41, 161 - h, 46, h);
      if (lader) { g.fillStyle = '#fff'; g.beginPath(); for (const [x, y] of [[70, 84], [48, 120], [62, 120], [57, 148], [80, 110], [66, 110]]) g.lineTo(x, y); g.fill(); }
      g.fillStyle = '#fff'; g.font = '700 34px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(`${Math.floor(procent)} %`, 64, 216);
      t.needsUpdate = true;
    },
  };
}

// lys: de samme uniforms som elkedlen
export function lavTing({ lys }) {
  const grupper = { spil: new THREE.Group(), oplader: new THREE.Group() };
  const stykke = {}; // taarn, skaerm …: hver sin gruppe på sin plads
  for (const [id, g] of Object.entries(grupper)) {
    g.name = id;
    g.visible = false;
    stykke[`${id}Fod`] = g;
    for (const [navn, [x, y, z, w, a]] of Object.entries(PLADS[id])) {
      const s = new THREE.Group();
      s.position.set(x, y, z);
      s.rotation.set(a, w, 0, 'YXZ');
      g.add(s);
      stykke[navn] = s;
    }
  }
  // De simple former
  const faste = [];
  const net = (geo, farve, forælder, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(medTone(geo.translate(x, y, z), farve), lavMateriale({ roughness: 0.45 }, 'lak', { mat: 0.5, glans: 0.6, ekstra: lys }));
    forælder.add(m);
    faste.push(m);
  };
  const kasse = (b, h, d) => new THREE.BoxGeometry(b, h, d);
  for (const g of Object.values(grupper)) net(new THREE.CylinderGeometry(7.15, 7.15, 1.3, 48), 0x17171a, g, 0, 0.65, 0);
  net(kasse(4.7, 11, 7.6), 0x17171a, stykke.taarn, 0, 5.7, 0);
  net(kasse(7.7, 5.1, 0.42), 0x17171a, stykke.skaerm, 0, 6.85, 0);
  net(new THREE.CylinderGeometry(0.3, 1.6, 4.4, 20), 0xb98a3c, stykke.skaerm, 0, 2.2, -0.6);
  net(kasse(5, 0.3, 1.9), 0x2a2a30, stykke.taster, 0, 0.15, 0);
  net(kasse(3.5, 1.5, 7.4), 0xe6e4de, stykke.daase, 0, 0.75, 0);
  net(kasse(2.2, 2.9, 2.2), 0xeeeeea, stykke.daase, 0, 3, -1.9);
  net(kasse(4.7, 9.5, 0.5), 0x101014, stykke.mobil, 0, 4.75, 0);
  net(kasse(4, 0.3, 3.4), 0xb98a3c, stykke.staa, 0, 0.15, -0.9);

  // Det, der følger strømmen
  const flade = (b, h, kort, forælder, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: kort, color: 0x000000 }));
    m.position.set(0, y, z);
    forælder.add(m);
    return m;
  };
  const spil = lavSpil(), telefon = lavTelefon();
  const skærm = flade(7.2, 4.5, spil.t, stykke.skaerm, 6.85, 0.215);
  const mobil = flade(4.3, 9.1, telefon.t, stykke.mobil, 4.75, 0.256);
  const ringe = BLÆSERE.map((y) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.085, 8, 48), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    m.position.set(0, y, 4.08);
    stykke.taarn.add(m);
    return m;
  });
  const vifter = BLÆSERE.map((y) => {
    const g = new THREE.Group();
    g.position.set(0, y, BLÆSER_Z);
    stykke.taarn.add(g);
    return g;
  });
  const V = new THREE.Vector3(), farve = new THREE.Color();
  let valgt = 'elkedel', tændt = false, lyser = 0, ur = 0, drej = 0, procent = 36;

  return {
    grupper, stykke, faste, vifter,
    // id: 'elkedel' (ingen af dem), 'spil' eller 'oplader'
    vis(id) {
      valgt = id;
      for (const [n, g] of Object.entries(grupper)) g.visible = n === id;
      tændt = false;
      lyser = drej = 0;
      procent = 36;
      this.opdater(0, false);
    },
    hop: () => { if (valgt === 'spil' && tændt) spil.hop(); return valgt === 'spil' && tændt; },
    skærmPunkt: (v) => stykke.skaerm.localToWorld(v.set(0, 6.85, 0.2)),
    procent: () => procent,
    opdater(dt, til) {
      tændt = til;
      if (valgt === 'elkedel') return;
      ur += dt;
      lyser += ((til ? 1 : 0) - lyser) * Math.min(1, dt * 5);
      if (valgt === 'spil') {
        if (til) spil.opdater(dt);
        skærm.material.color.setScalar(0.004 + 0.72 * lyser);
        drej += dt * (ROLIG ? 1.2 : 11) * lyser;
        vifter.forEach((v, i) => { v.rotation.z = -drej - i; });
        ringe.forEach((r, i) => r.material.color.copy(farve.setHSL((0.52 + i * 0.13 + (ROLIG ? 0 : ur * 0.07)) % 1, 1, 0.55)).multiplyScalar(0.012 + 0.95 * lyser));
      } else {
        if (til) procent = Math.min(100, procent + dt * 0.9);
        telefon.vis(procent, til);
        mobil.material.color.setScalar(0.004 + 0.5 * lyser);
      }
    },
  };
}
