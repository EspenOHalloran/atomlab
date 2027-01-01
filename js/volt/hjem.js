// "Derhjemme" (Volt og ampere, turens trin 5): et rundt bord med en elkedel, en skinne af messing og cyklister som optrækkeligt legetøj. Før svaret
// står én cyklist stille, og resten er mørkt. Tændes elkedlen, kører han, og de andre kommer frem bag den én ad gangen, til der er 20 og 2.000 watt.
// Viseren går mod 100, så damper den, og låget hopper en anelse (det står ingen steder, stilguiden C3).
// Formerne er fra Blender (js/volt/hjem-blender.js) eller de simple her. De hentes, når turens trin 3 starter, og shaderne laves i trin 4, mens
// scenen er i ro. Bordet i trin 1-4 og det her vises aldrig samtidig: Et mørkt tæppe foran kameraet toner op og ned imellem dem.
// Lyset er egne tal (L) til de samme shadere som bordet (js/volt/lys.js), så intet skal stilles tilbage bagefter.

import * as THREE from 'three';
import { verden, ROLIG } from '../scene3d.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { CYKLIST } from '../data/volt.js';
import { lavMateriale, medTone } from './lys.js';
import { lavHentHjem, uden } from './hent-bord.js';
import { lavCyklister, simpleDele, BANE } from './cyklist.js';
import { lavDamp } from './damp.js';

const ANTAL = CYKLIST.antal;
const MELLEM = (2 * Math.PI) / ANTAL; // vinklen mellem to cyklister
const START = 0.47; // her står den første: forrest til højre (vinklen fra +z mod +x)
const FART = ROLIG ? 3 : 16.2; // cm/s, mens de kommer frem (så passer pladserne med en ny fire gange i sekundet)
const FART_RO = ROLIG ? 3 : 9;
const SKJUL = 0.42; // så langt forbi elkedlens bagside (i vinkel) kan man se dem
const VARME = 0.85; // grader i sekundet for hver cyklist (i virkeligheden tager det ca. 3 minutter)
const LAMPE = new THREE.Vector3(-11, 30, 13); // som LAMPE i billeder/volt/lav_hjem.py
const SKIVE = [0, 7.7, 6], HÆLD = -0.117, HÆNGSEL = [-6.1, 14.28, 0], TUD = { x: 8.05, y: 13.2, z: 0 };
const STRIMMEL = 0.72, [INDE, UDE, AFSTAND] = [7.0, 12.4, 1.35]; // kobberstrimlerne fra skinnen ind til elkedlen, og kuglerne på dem

const drejet = (w) => Math.atan2(Math.sin(w), Math.cos(w)); // vinklen mellem −π og π

// bord: gruppen med bordet fra trin 1-4. aktiv(): er delen åben? fremme(): stiller kameraet, når elkedlen vises
export function lavHjem({ bord, aktiv, fremme }) {
  const rod = new THREE.Group();
  rod.name = 'derhjemme';
  rod.visible = false;
  const vektor = () => ({ value: new THREE.Vector3() });
  const streg = { value: new THREE.Vector4(LAMPE.x, LAMPE.x, LAMPE.y, LAMPE.z) };
  const nat = { value: new THREE.Vector3(0.5, 0.78, 1.45).multiplyScalar(5) };
  const L = {
    kedel: { uPaere: vektor(), uLampe: vektor(), uNat: nat, uStreg: streg },
    cyklist: { uPaere: vektor(), uLampe: vektor(), uNat: nat, uStreg: streg },
    bord: { uPaere: vektor(), uLampe: vektor(), uNat: nat, uStreg: streg, uTaend: { value: 0 }, uPlet: { value: new THREE.Vector4(BANE * Math.sin(START), BANE * Math.cos(START), 4.2, 0.95) } },
    rum: vektor(),
  };
  const uSelv = { value: 0 }; // den røde knap lyser, når elkedlen er tændt

  // ---------- Formerne (de simple, til dem fra Blender er hentet) ----------
  const gruppe = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); rod.add(g); return g; };
  const viser = gruppe(...SKIVE), laag = gruppe(0, 0, 0), knap = gruppe(...HÆNGSEL);
  viser.rotation.x = HÆLD;
  const faste = [];
  const net = (geo, farve, forælder, lys, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(medTone(geo.translate(x, y, z), farve), lavMateriale({ roughness: 0.45 }, 'lak', { mat: 0.5, glans: 0.6, ekstra: lys }));
    forælder.add(m);
    faste.push(m);
  };
  const cyl = (r, h, r2 = r) => new THREE.CylinderGeometry(r, r2, h, 48);
  net(cyl(17.5, 1.2), 0x4a2616, rod, L.kedel, 0, -0.6, 0);
  net(new THREE.RingGeometry(BANE - 0.55, BANE + 0.55, 96).rotateX(-Math.PI / 2), 0xb98a3c, rod, L.kedel, 0, 0.07, 0);
  for (const s of [-1, 1]) net(new THREE.BoxGeometry(0.55, 0.1, UDE - INDE).translate(0, 0.05, (UDE + INDE) / 2).rotateY(s * STRIMMEL), 0xa85a32, rod, L.kedel);
  net(cyl(7.15, 1.3), 0x17171a, rod, L.kedel, 0, 0.65, 0);
  net(cyl(4.9, 12, 6.6), 0x9aa0a8, rod, L.kedel, 0, 7.3, 0);
  net(new THREE.CylinderGeometry(0.66, 1.3, 5, 20).rotateZ(-0.75), 0x9aa0a8, rod, L.kedel, 6.4, 11.6, 0);
  net(new THREE.TorusGeometry(4.2, 0.55, 10, 30, Math.PI), 0x17171a, rod, L.kedel);
  faste.at(-1).geometry.rotateZ(Math.PI / 2).translate(-5.9, 9.3, 0);
  net(new THREE.CylinderGeometry(1.9, 1.9, 0.3, 40).rotateX(Math.PI / 2 + HÆLD), 0xe8dcc4, rod, L.kedel, SKIVE[0], SKIVE[1], SKIVE[2]);
  net(new THREE.BoxGeometry(0.1, 1.5, 0.06), 0xa01008, viser, L.kedel, 0, 0.6, 0.3);
  net(cyl(4.2, 0.7), 0x17171a, laag, L.kedel, 0, 13.5, 0);
  net(new THREE.SphereGeometry(0.9, 16, 10), 0x17171a, laag, L.kedel, 0, 14.6, 0);
  net(new THREE.BoxGeometry(1.9, 0.42, 1.15), 0xa02414, knap, { ...L.kedel, uSelv }, -0.95, 0.2, 0);

  const cyklister = lavCyklister({ antal: ANTAL, lys: L.cyklist, lampe: LAMPE });
  cyklister.klæd(simpleDele());
  const damp = lavDamp(TUD);
  // Elektronerne på strimlerne: ind til elkedlen ad den ene og ud ad den anden
  const prStrimmel = Math.floor((UDE - INDE) / AFSTAND);
  const kugler = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 12, 8), new THREE.MeshBasicMaterial({ color: 0x86ecff }), prStrimmel * 2);
  kugler.frustumCulled = false;
  kugler.name = 'elektroner';
  const gul = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  gul.renderOrder = 12;
  rod.add(cyklister.gruppe, damp.net, kugler, gul);
  const tæppe = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x040201, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  tæppe.renderOrder = 60;
  tæppe.visible = false;
  tæppe.frustumCulled = false;
  verden.scene.add(rod, tæppe);

  // Værelset bagved er det samme som ved bordet i trin 1-4, men med sit eget lys
  function lavRum() {
    const v = bord.getObjectByName('vaerelse');
    if (!v || rod.getObjectByName('rum')) return;
    const { uniforms, vertexShader, fragmentShader, side } = v.material;
    const m = new THREE.Mesh(v.geometry, new THREE.ShaderMaterial({ side, vertexShader, fragmentShader, uniforms: { ...uniforms, uPaere: L.rum, uNat: nat } }));
    m.position.copy(v.position);
    m.name = 'rum';
    rod.add(m);
  }

  // ---------- Hentningen ----------
  let model = null;
  let hentet = false; // filerne er her (eller kunne ikke hentes)
  let klædt = false; // formerne fra Blender er på
  let shadere = 'mangler'; // 'mangler', 'laves' eller 'klar'
  let vises = false; // der er noget at vise
  function hent() {
    model ??= lavHentHjem({
      gruppe: rod,
      aktiv: () => aktiv() && tilst !== 'lukket',
      hentet: () => { hentet = true; },
      klæd: (pynt) => { pynt.klæd({ rod, faste, viser, laag, knap, cyklister, lys: L.kedel, lysBord: L.bord, uSelv }); klædt = true; stil(); },
      vis: () => { vises = true; },
    });
    if (uden) hentet = true;
  }

  // ---------- Tilstanden ----------
  let tilst = 'lukket'; // 'lukket', 'ind' (tæppet går op), 'venter' (på filerne) eller 'åben'
  let tæt = 0; // tæppet (0-1)
  let tændt = false;
  let snart = false; // trykket på, før elkedlen var fremme: Den tændes, så snart den er
  let ur = 0; // sekunder, siden elkedlen blev tændt
  let puls = 0;
  let vej = 0, fart = 0, grader = 20, dampen = 0, lys = 0, løb = 0;
  let pladser = [0]; // de cyklister, der er fremme, i den rækkefølge de kom (nummeret på pladsen i ringen)
  const toner = new Float32Array(ANTAL).fill(0);
  const set = new Set([0]); // dem, man har kunnet se (tælleren)
  const [M, V] = [new THREE.Matrix4(), new THREE.Vector3()];
  const vinkel = (j) => START + vej / BANE + j * MELLEM;

  function forfra() {
    tændt = snart = false;
    ur = vej = fart = dampen = lys = løb = 0;
    grader = 20;
    pladser = [0];
    toner.fill(0);
    toner[0] = 1;
    set.clear();
    set.add(0);
    stil();
  }
  function stil() {
    cyklister.stil(pladser.map(vinkel), pladser.map((j) => toner[j]), vej, 0.62);
    viser.rotation.z = -THREE.MathUtils.degToRad(-135 + (270 * (grader - 20)) / 80);
    knap.rotation.z = tændt ? 0.13 : 0;
    uSelv.value = tændt ? 2.2 : 0;
    const k = THREE.MathUtils.smoothstep(lys, 0, 1);
    L.kedel.uPaere.value.set(13, 10.4, 7.3).multiplyScalar(0.035 + 0.965 * k);
    L.kedel.uLampe.value.set(0.62, 0.54, 0.44).multiplyScalar(0.16 + 0.84 * k);
    for (const q of [L.cyklist, L.bord]) {
      q.uPaere.value.set(13, 10.4, 7.3);
      q.uLampe.value.set(0.62, 0.54, 0.44);
    }
    L.bord.uTaend.value = k;
    L.rum.value.set(0.5, 0.42, 0.31).multiplyScalar(0.12 + 0.88 * k);
    for (let i = 0; i < prStrimmel * 2; i++) {
      const ud = i >= prStrimmel;
      const s = (i % prStrimmel) * AFSTAND + (løb % AFSTAND);
      const r = ud ? INDE + s : UDE - s;
      const w = ud ? STRIMMEL : -STRIMMEL;
      M.makeTranslation(r * Math.sin(w), 0.3, r * Math.cos(w));
      kugler.setMatrixAt(i, M);
    }
    kugler.instanceMatrix.needsUpdate = true;
    kugler.visible = tændt;
  }
  function kør(dt) {
    if (tændt) {
      ur += dt;
      lys = Math.min(1, lys + dt / 1.3);
      fart += ((set.size < ANTAL ? FART : FART_RO) - fart) * Math.min(1, dt * 4);
      vej += fart * dt;
      const bag = Math.atan2(verden.kamera.position.x, verden.kamera.position.z) + Math.PI; // elkedlens bagside, set fra kameraet
      for (let j = 1; j < ANTAL; j++) {
        if (toner[j] > 0) {
          toner[j] = ROLIG ? Math.min(1, toner[j] + dt * 2) : 1;
          if (!set.has(j) && (ROLIG ? toner[j] > 0.5 : Math.abs(drejet(vinkel(j) - bag)) > SKJUL)) set.add(j);
          continue;
        }
        const nu = ROLIG ? ur > 0.7 + j * 0.25 : Math.abs(drejet(vinkel(j) - bag) - 0.14) < 0.16;
        if (nu) { toner[j] = ROLIG ? 0.01 : 1; pladser.push(j); }
      }
      grader = Math.min(100, grader + VARME * set.size * dt);
      løb += (dt * 6 * set.size) / ANTAL;
      const mål = THREE.MathUtils.smoothstep(grader, 86, 100);
      dampen += (mål - dampen) * Math.min(1, dt * 1.5);
      const hop = grader > 99 && !ROLIG;
      laag.position.y = hop ? 0.13 * Math.max(0, Math.sin(ur * 23) * Math.sin(ur * 7.3)) : 0;
      laag.rotation.z = hop ? 0.012 * Math.sin(ur * 19) : 0;
    } else laag.position.y = laag.rotation.z = 0;
    stil();
    damp.opdater(dt * (ROLIG ? 0.5 : 1), dampen, verden.kamera);
  }
  forfra();

  return {
    hent,
    // Kaldes i hvert billede, mens trin 4 er i ro: formerne på og shaderne lavet, før tæppet går
    forbered() {
      if (!model || !hentet || shadere !== 'mangler') return;
      if (!model.åbn()) return;
      vises = true;
      lavRum();
      shadere = 'laves';
      lavShadereFørst(rod, () => aktiv() || void (shadere = 'mangler'), { alle: true, færdig: () => { shadere = 'klar'; } });
    },
    åbn() {
      hent();
      if (tilst !== 'lukket') { forfra(); return; }
      tilst = 'ind';
      vises = model.åbn();
      lavRum();
      forfra();
    },
    // stille: uden at tone (et skærmskift)
    luk({ stille = false } = {}) {
      if (tilst === 'lukket') { if (stille) tæt = 0; } else {
        tæt = stille || !rod.visible ? 0 : 1;
        tilst = 'lukket';
        rod.visible = false;
        if (!vises) model.luk();
      }
      tæppe.visible = tæt > 0;
    },
    åben: () => tilst !== 'lukket',
    klar: () => tilst === 'åben', // elkedlen er fremme
    tændt: () => tændt || snart,
    tænd() {
      if (tændt || snart || tilst === 'lukket') return false;
      if (tilst === 'åben') tændt = true;
      else snart = true;
      return true;
    },
    færdig: () => grader >= 100 && dampen > 0.6,
    tilstand: () => ({ tilst, tændt, cyklister: set.size, watt: set.size * CYKLIST.watt, grader, damp: dampen, fart, vej, hentet, blender: klædt, shadere, tæppe: tæt, vist: rod.visible }),
    // Hvor noget står: 'taend' (knappen), 'cyklist' (over den første)
    punkt(id, v) {
      if (id === 'taend') return v.set(HÆNGSEL[0] - 0.95, HÆNGSEL[1] + 0.3, 0);
      const w = vinkel(0);
      return v.set(BANE * Math.sin(w), 3.9, BANE * Math.cos(w));
    },
    vink(til) {
      puls += 0.07;
      const p = 0.72 + 0.28 * Math.sin(puls);
      gul.material.opacity += ((til ? p : 0) - gul.material.opacity) * 0.15;
      gul.visible = gul.material.opacity > 0.01;
      this.punkt('taend', gul.position);
      gul.quaternion.copy(verden.kamera.quaternion);
      gul.scale.setScalar(2 * (1 + 0.03 * p));
    },
    opdater(dt) {
      if (tilst === 'lukket' && tæt <= 0) return;
      if (tilst === 'ind') {
        tæt = Math.min(1, tæt + dt / 0.35);
        if (tæt >= 1) { tilst = 'venter'; bord.visible = false; }
      } else if (tilst === 'venter') {
        if (vises) {
          lavRum();
          tilst = 'åben';
          rod.visible = true;
          fremme();
        }
      } else tæt = Math.max(0, tæt - dt / 0.6);
      if (snart && tilst === 'åben' && tæt < 0.3) { tændt = true; snart = false; }
      if (tilst === 'åben') kør(dt);
      tæppe.visible = tæt > 0;
      tæppe.material.opacity = THREE.MathUtils.smoothstep(tæt, 0, 1);
      const { kamera } = verden;
      kamera.updateMatrixWorld();
      tæppe.position.copy(kamera.position).add(kamera.getWorldDirection(V).multiplyScalar(1.5));
      tæppe.quaternion.copy(kamera.quaternion);
    },
  };
}
