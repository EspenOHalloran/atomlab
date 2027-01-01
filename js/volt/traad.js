// Varmetråden i Volt og ampere (turens trin 3 og 4): 15 cm tynd tråd mellem to messingstolper og en klemme, man trækker i. Strømmen løber fra
// den venstre stolpe gennem tråden til klemmen og videre ad skinnen bagved, så kun stykket til venstre for klemmen bremser og gløder.
// Holderen og klemmen er fra Blender (bord-blender.js), her er de simple former (nødløsningen), tråden og gløden. Målene er dem i
// billeder/volt/lav_bord.py. En varm tråd bliver lidt længere, så den hænger i en bue (det står ingen steder).
// Løber der for mange ampere (SMELTER), bliver tråden hvidglødende og smelter over på midten: et glimt, gnister og to ender, der køler af.
// Kredsen er så åben, til der kommer en ny tråd (ny).

import * as THREE from 'three';
import { glød } from '../kosmos/faelles.js';
import { OHM, SMELTER, trådKelvin, trådSkær, glødFarve, lysFarve } from '../data/volt.js';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';

export const LÆNGDE = 15; // cm
const X0 = -LÆNGDE / 2;
const TYK = 0.055; // den tegnede radius (den rigtige tråd er 0,15 mm tyk)
const LED = LAV_KVALITET ? 20 : 32;
const FART = 7; // cm/s: så hurtigt glider klemmen, når den flytter sig selv
const SMELT = 0.8; // sekunder fra for mange ampere, til tråden går over
const GNISTER = ROLIG ? 0 : LAV_KVALITET ? 16 : 28;

// net, cyl og farver kommer fra bord.js. H er højden, tråden er spændt ud i, og z dens dybde
export function lavTråd({ net, cyl, MESSING, TRÆ, SORT, H, z }) {
  const gruppe = new THREE.Group();
  gruppe.name = 'varmetraad';
  const PORCELÆN = 0xcfcabc;
  const faste = [net(new THREE.BoxGeometry(18.6, 0.55, 5), TRÆ, gruppe, 0, 0.28, z - 0.1), net(cyl(0.15, 15.4, 'x'), MESSING, gruppe, 0.4, 2.2, z - 1.15)];
  for (const s of [-1, 1]) faste.push(net(cyl(0.7, 0.6), PORCELÆN, gruppe, s * 7.92, 0.85, z), net(cyl(0.2, H - 1.1), MESSING, gruppe, s * 7.92, (H + 1.1) / 2, z), net(new THREE.BoxGeometry(0.78, 0.66, 0.7), MESSING, gruppe, s * 7.92, H, z));
  const klemme = new THREE.Group();
  net(new THREE.BoxGeometry(1, 0.66, 0.66), MESSING, klemme, 0, 2.2 - H, -1.15);
  net(new THREE.BoxGeometry(0.62, 1.4, 0.13), MESSING, klemme, 0, -0.45, -0.95);
  net(new THREE.BoxGeometry(0.5, 0.5, 1.2), MESSING, klemme, 0, 0, -0.3);
  net(cyl(0.62, 1), SORT, klemme, 0, 1.15);
  klemme.position.set(0, H, z);
  gruppe.add(klemme);

  // Tråden i to stykker: det, strømmen løber gennem, og resten. Punkterne flyttes, når klemmen gør
  const stykke = () => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 6, LED, true);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x222222 }));
    m.frustumCulled = false;
    m.userData.form = g.attributes.position.array.slice();
    gruppe.add(m);
    return m;
  };
  const [brugt, rest, stump] = [stykke(), stykke(), stykke()]; // (stump: den højre ende, når tråden er smeltet over)
  stump.visible = false;
  rest.material.color.setRGB(0.05, 0.048, 0.05);
  // hæng: buen på midten. fa og fb: så langt hænger enden a eller b ned (når tråden er smeltet over)
  function form(m, a, b, hæng, fa = 0, fb = 0) {
    const p = m.geometry.attributes.position;
    const f = m.userData.form;
    for (let i = 0; i < f.length; i += 3) {
      const u = f[i + 1] + 0.5;
      p.array[i] = a + (b - a) * u;
      p.array[i + 1] = H - hæng * 4 * u * (1 - u) - fa * (1 - u) ** 2 - fb * u * u + TYK * f[i];
      p.array[i + 2] = z + TYK * f[i + 2];
    }
    p.needsUpdate = true;
    m.visible = b - a > 0.05;
  }
  const kerner = [0, 1, 2].map(() => glød(0xffffff, 1, 0));
  const [skær, sky] = [glød(0xffffff, 1, 0), glød(0xffffff, 1, 0)];
  for (const [i, s] of [...kerner, skær, sky].entries()) {
    s.renderOrder = 8 + i;
    gruppe.add(s);
  }

  // Gnisterne har elektronernes slags materiale, så de ikke giver en ny shader
  const gnister = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), Math.max(1, GNISTER));
  gnister.frustumCulled = false;
  gnister.visible = false;
  gruppe.add(gnister);
  const gnist = Array.from({ length: GNISTER }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), liv: 0 }));
  const M4 = new THREE.Matrix4();
  function flyvGnister(dt, x, tid) {
    gnister.visible = GNISTER > 0 && tid < 1.5;
    if (!gnister.visible) return;
    if (tid === 0) {
      for (const g of gnist) {
        const v = Math.random() * Math.PI * 2, s = 3 + Math.random() * 9;
        g.p.set(x, H, z);
        g.v.set(Math.cos(v) * s, 4 + Math.random() * 13, Math.sin(v) * s * 0.7 + 2);
        g.liv = 0.6 + Math.random() * 0.8;
      }
    }
    for (const [i, g] of gnist.entries()) {
      g.v.y -= 42 * dt;
      g.p.addScaledVector(g.v, dt);
      const bund = Math.abs(g.p.z - z) < 2.5 ? 0.62 : 0.08; // (brættet eller bordet)
      if (g.p.y < bund) { g.p.y = bund; g.v.set(g.v.x * 0.5, Math.abs(g.v.y) * 0.35, g.v.z * 0.5); }
      const k = Math.max(0, 1 - tid / g.liv);
      gnister.setMatrixAt(i, M4.makeScale(k, k, k).setPosition(g.p));
    }
    gnister.instanceMatrix.needsUpdate = true;
    const k = Math.max(0, 1 - tid / 1.4);
    gnister.material.color.setRGB(0.6 + 5 * k, 0.15 + 3 * k * k, 0.03 + 1.3 * k ** 3);
  }

  let ohm = OHM.start;
  let mindst = OHM.mindst;
  let brud = null; // { tid, over, x }: sekunder siden der løb for mange ampere, og sekunder siden tråden gik over (null, til den gør)
  let venter = false; // en ny tråd er sat i, og klemmen er på vej hen til sin plads. Først da løber der strøm
  let mål = null; // klemmen glider selv hen til så mange ohm
  let kelvin = 293;
  let vist = 0;
  let formet = '';
  const klem = (x) => Math.min(OHM.fuld, Math.max(mindst, x));
  const klemmeX = () => X0 + (ohm / OHM.fuld) * LÆNGDE;

  return {
    gruppe, klemme, faste,
    ohm: () => ohm,
    // Med volt stopper klemmen dér, hvor tråden lige netop smelter (en hurtig finger ville ellers give alt for store tal)
    sætOhm(x, volt = 0) { if (brud) return; ohm = klem(Math.max(x, volt / (SMELTER + 0.2))); mål = null; },
    lås(iTur) { mindst = iTur ? OHM.tur : OHM.mindst; },
    smelt() { if (brud) return false; brud = { tid: 0, over: null, x: 0 }; mål = null; return true; },
    smelter: () => Boolean(brud) && brud.over === null,
    brudt: () => Boolean(brud) && brud.over !== null,
    klarTilNy: () => (brud?.over ?? 0) > 1.3, // (glimtet og gnisterne skal kunne ses først)
    åben: () => venter || (Boolean(brud) && brud.over !== null),
    brudX: () => (X0 + klemmeX()) / 2,
    // En ny tråd. glid: klemmen glider selv hen til starten, før strømmen løber igen
    ny({ glid = false } = {}) {
      brud = null;
      formet = '';
      stump.visible = gnister.visible = false;
      venter = glid;
      if (glid) mål = OHM.start;
    },
    glidTil(x) { mål = klem(x); },
    glider: () => mål !== null,
    ohmVed: (x) => klem(((x - X0) / LÆNGDE) * OHM.fuld),
    xVed: (o) => X0 + (o / OHM.fuld) * LÆNGDE,
    klemmeX,
    kelvin: () => kelvin,
    vist: () => vist,
    farve: () => lysFarve(Math.max(1000, kelvin)),
    straks(ampere) { kelvin = trådKelvin(ampere * ampere * ohm / (klemmeX() - X0)); vist = trådSkær(kelvin); },
    opdater(dt, ampere) {
      if (mål !== null) {
        const d = mål - ohm, skridt = (FART / LÆNGDE) * OHM.fuld * dt;
        ohm = Math.abs(d) <= skridt || ROLIG ? mål : ohm + Math.sign(d) * skridt;
        if (ohm === mål) mål = null;
      }
      if (mål === null) venter = false;
      let går = false; // (tråden går over i dette billede)
      if (brud) {
        brud.tid += dt;
        if (brud.over !== null) brud.over += dt;
        else if (brud.tid >= SMELT) { brud.over = 0; brud.x = (X0 + klemmeX()) / 2; går = true; }
      }
      const over = brud?.over ?? null;
      const glimt = over === null || ROLIG ? 0 : Math.exp(-over / 0.13);
      const x = klemmeX();
      klemme.position.x = x;
      // Gløden følger watt pr. centimeter tråd
      const til = over !== null ? 293 : brud ? 1850 : trådKelvin((ampere * ampere * ohm) / (x - X0));
      kelvin += (til - kelvin) * (1 - Math.exp(-dt / (over !== null ? 0.95 : brud ? 0.24 : til > kelvin ? 0.55 : 0.4)));
      vist = trådSkær(kelvin) * (over === null ? 1 : 0.45) + 1.5 * glimt;
      const hæng = 0.34 * THREE.MathUtils.smoothstep(kelvin, 400, 1300) * ((x - X0) / 7.5);
      const hul = Math.min(1.5, (x - X0) * 0.3), fald = over === null ? 0 : Math.min(0.7, (x - X0) * 0.16) * (1 - Math.exp(-over / 0.16));
      const nøgle = `${x.toFixed(3)} ${hæng.toFixed(3)} ${fald.toFixed(3)}`;
      if (nøgle !== formet) {
        formet = nøgle;
        if (over === null) form(brugt, X0, x, hæng);
        else {
          form(brugt, X0, brud.x - hul / 2, 0, 0, fald);
          form(stump, brud.x + hul / 2, x, 0, fald, 0);
        }
        form(rest, x, -X0, 0);
      }
      const rå = glødFarve(kelvin);
      const varm = THREE.MathUtils.smoothstep(kelvin, 690, 980);
      brugt.material.color.setRGB(0.05 + varm * (1.15 + 3.2 * vist), 0.048 + varm * (0.05 + 3.6 * vist) * (rå[1] + 0.1), 0.05 * (1 - varm) + varm * 3 * vist * (rå[2] + 0.03));
      // Tæt på at smelte ser den hvid ud (øjet blændes)
      const hvid = THREE.MathUtils.smoothstep(kelvin, 1400, 1800);
      brugt.material.color.g += 2.4 * hvid;
      brugt.material.color.b += 3 * hvid;
      stump.material.color.copy(brugt.material.color);
      const b = x - X0, midt = (x + X0) / 2, y = H - hæng * 0.6;
      for (const [i, s] of kerner.entries()) {
        s.position.set(X0 + (b * (i + 0.5)) / 3, y, z);
        s.scale.set(b * 0.85, 1.5, 1);
        s.material.color.setRGB(1, 0.16 + rå[1] * 0.7 + 0.3 * hvid, 0.03 + rå[2] * 0.6 + 0.4 * hvid);
        s.material.opacity = varm * (0.2 + 0.55 * Math.min(1.2, vist));
        if (over === null) continue;
        // Smeltet over: en glødende dråbe på hver ende og glimtet imellem dem
        s.position.set(brud.x + (i - 1) * (hul / 2), H - (i === 1 ? 0 : fald), z);
        s.scale.setScalar(i === 1 ? 3 + 9 * glimt : 1.3);
        if (i === 1) s.material.opacity = glimt;
      }
      flyvGnister(dt, brud?.x ?? 0, går ? 0 : over ?? 9);
      skær.position.set(midt, y, z);
      skær.scale.set(b * 1.7 + 2, 6.5, 1);
      skær.material.color.copy(kerner[0].material.color);
      skær.material.opacity = Math.min(1, varm * (0.13 + 0.4 * vist));
      sky.position.copy(skær.position);
      sky.scale.set(b * 2.4 + 12, 22, 1);
      sky.material.color.copy(kerner[0].material.color);
      sky.material.opacity = varm * (0.035 + 0.12 * vist);
      return går;
    },
  };
}
