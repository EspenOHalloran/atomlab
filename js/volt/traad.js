// Varmetråden i Volt og ampere (turens trin 3 og 4): 15 cm tynd tråd mellem to messingstolper og en klemme, man trækker i. Strømmen løber fra
// den venstre stolpe gennem tråden til klemmen og videre ad skinnen bagved, så kun stykket til venstre for klemmen bremser og gløder.
// Holderen og klemmen er fra Blender (bord-blender.js), her er de simple former (nødløsningen), tråden og gløden. Målene er dem i
// billeder/volt/lav_bord.py. En varm tråd bliver lidt længere, så den hænger i en bue (det står ingen steder).

import * as THREE from 'three';
import { glød } from '../kosmos/faelles.js';
import { OHM, trådKelvin, trådSkær, glødFarve, lysFarve } from '../data/volt.js';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';

export const LÆNGDE = 15; // cm
const X0 = -LÆNGDE / 2;
const TYK = 0.055; // den tegnede radius (den rigtige tråd er 0,15 mm tyk)
const LED = LAV_KVALITET ? 20 : 32;
const FART = 7; // cm/s: så hurtigt glider klemmen, når den flytter sig selv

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
  const [brugt, rest] = [stykke(), stykke()];
  rest.material.color.setRGB(0.05, 0.048, 0.05);
  function form(m, a, b, hæng) {
    const p = m.geometry.attributes.position;
    const f = m.userData.form;
    for (let i = 0; i < f.length; i += 3) {
      const u = f[i + 1] + 0.5;
      p.array[i] = a + (b - a) * u;
      p.array[i + 1] = H - hæng * 4 * u * (1 - u) + TYK * f[i];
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

  let ohm = OHM.start;
  let mål = null; // klemmen glider selv hen til så mange ohm
  let kelvin = 293;
  let vist = 0;
  let formet = '';
  const klem = (x) => Math.min(OHM.fuld, Math.max(OHM.mindst, x));
  const klemmeX = () => X0 + (ohm / OHM.fuld) * LÆNGDE;

  return {
    gruppe, klemme, faste,
    ohm: () => ohm,
    sætOhm(x) { ohm = klem(x); mål = null; },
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
      const x = klemmeX();
      klemme.position.x = x;
      // Gløden følger watt pr. centimeter tråd
      const til = trådKelvin((ampere * ampere * ohm) / (x - X0));
      kelvin += (til - kelvin) * (1 - Math.exp(-dt / (til > kelvin ? 0.55 : 0.4)));
      vist = trådSkær(kelvin);
      const hæng = 0.34 * THREE.MathUtils.smoothstep(kelvin, 400, 1300) * ((x - X0) / 7.5);
      const nøgle = `${x.toFixed(3)} ${hæng.toFixed(3)}`;
      if (nøgle !== formet) {
        formet = nøgle;
        form(brugt, X0, x, hæng);
        form(rest, x, -X0, 0);
      }
      const rå = glødFarve(kelvin);
      const varm = THREE.MathUtils.smoothstep(kelvin, 690, 980);
      brugt.material.color.setRGB(0.05 + varm * (1.15 + 3.2 * vist), 0.048 + varm * (0.05 + 3.6 * vist) * (rå[1] + 0.1), 0.05 * (1 - varm) + varm * 3 * vist * (rå[2] + 0.03));
      const b = x - X0, midt = (x + X0) / 2, y = H - hæng * 0.6;
      for (const [i, s] of kerner.entries()) {
        s.position.set(X0 + (b * (i + 0.5)) / 3, y, z);
        s.scale.set(b * 0.85, 1.5, 1);
        s.material.color.setRGB(1, 0.16 + rå[1] * 0.7, 0.03 + rå[2] * 0.6);
        s.material.opacity = varm * (0.2 + 0.55 * vist);
      }
      skær.position.set(midt, y, z);
      skær.scale.set(b * 1.7 + 2, 6.5, 1);
      skær.material.color.copy(kerner[0].material.color);
      skær.material.opacity = varm * (0.13 + 0.4 * vist);
      sky.position.copy(skær.position);
      sky.scale.set(b * 2.4 + 12, 22, 1);
      sky.material.color.copy(kerner[0].material.color);
      sky.material.opacity = varm * (0.035 + 0.12 * vist);
    },
  };
}
