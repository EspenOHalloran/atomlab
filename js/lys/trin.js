// "Elektronens trin" i Lys og farver (docs/drejebog-lys.md afsnit 6): ét hydrogenatom med trappen fra Kvantefysik (js/kvante/trappe.js)
// foran væggen med hydrogens fire streger. fald(nr) løfter elektronen til det trin, stregen kommer fra. Så falder den til trin 2, et glimt
// i stregens farve flyver fra atomet hen til stregen på væggen, og til sidst falder den helt ned (ultraviolet, kan ikke ses).
// Atomet er tegnet STØRRE end i Kvantefysik og står for sig, foran trappen. På vej ind suser andre atomer forbi (js/lys/svaerm.js).
// Modulet ved intet om skærmen: js/lys.js bestemmer, hvornår man dykker ind, og hvor kameraet står.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { lavTrappe, ATOM_Y, TRAPPE } from '../kvante/trappe.js';
import { glød } from '../kosmos/faelles.js';
import { lysFarve } from '../data/lysfarve.js';
import { FALD, UV_FALD } from '../data/lys.js';
import { VÆG, TIL, vægPunkt, LYS_Y } from './bord.js';
import { lavSværm } from './svaerm.js';

const LANGS = new THREE.Vector3(-TIL.z, 0, TIL.x); // langs væggen mod højre
const OPPE = 1.7; // s fra løftet, til elektronen falder
const FLUGT = ROLIG ? 0.05 : 0.95; // s fra atomet til væggen (lyset er bremset, "Ærligt talt")
const NED = 2.3; // s på trin 2, før den falder helt ned
const SVAG = 0.16; // stregerne på væggen, før man har set deres fald
const STØRRE = 1.55; // så meget større er skyen, kernen og ringene end i Kvantefysik
const SKY_MAX = 1.02 * STØRRE; // den største skys radius (trin 6)
export const DYK_TID = 2.1; // s gennem sværmen hen til atomet
export const PAUSE_EFTER = 1.6; // s fra landingen, til det næste fald kan starte af sig selv

// bord: bordet fra js/lys/bord.js. landet(nr) kaldes, når glimtet rammer sin streg
export function lavElektronTrin(bord, { landet }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  gruppe.userData.bliver = true; // (bord.ryd lader den stå)
  const trappe = lavTrappe({ prikker: LAV_KVALITET ? 2800 : 3600 }); // (den større sky skal have nok prikker til at kunne ses)
  const model = new THREE.Group(); // atomet og trappen, vendt mod kameraet
  model.add(trappe.gruppe);
  // Rummet er mørkere her end i Kvantefysik, så trinenes kanter og markøren skal lyse mindre, ellers bliver de en hvid klat
  const dæmpet = new Set();
  trappe.trappeDel.traverse(({ material: m }) => {
    if (!m || dæmpet.has(m) || !(m.isMeshBasicMaterial || m.isSpriteMaterial)) return;
    dæmpet.add(m);
    if (m.isSpriteMaterial) m.opacity *= 0.5;
    else m.color.multiplyScalar(0.42);
  });
  // Den hvide streg fra et løft (og den grå fra det ultraviolette fald) giver ellers en stor, hvid klat af glød
  const dæmpStreg = () => trappe.trappeDel.children.at(-1).material.color.multiplyScalar(0.5);
  gruppe.add(model);
  trappe.sætAtomSkala(STØRRE);
  if (LAV_KVALITET) trappe.atomDel.children.find((x) => x.isPoints).material.size *= 1.25;
  trappe.atomDel.traverse((x) => { if (x.isPoints || x.isSprite) x.renderOrder = 9; }); // (skal ses foran gassen i sværmen)
  const midte = new THREE.Vector3(); // atomets midte i modellen (stil)
  const sværm = lavSværm();
  gruppe.add(sværm.gruppe);

  // Glimtet: en kugle af lys med en hale, og et blink ved stregen, når det lander
  const glimt = glød(0xffffff, 0.75);
  const kerne = glød(0xffffff, 0.3);
  const hale = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.004, 1, 10, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const blink = glød(0xffffff, 1);
  blink.scale.set(0.8, 3, 1);
  for (const x of [glimt, kerne, hale, blink]) { x.material.depthTest = false; x.visible = false; x.renderOrder = 6; gruppe.add(x); }

  const styrke = FALD.map(() => 1); // hver stregs lys på væggen (af 1), i FALD's rækkefølge
  const mål = FALD.map(() => 1);
  let nu = null; // faldet, der vises: { nr, fase: 'løft' | 'flugt' | 'landet' | 'ned', ur }
  const fra = new THREE.Vector3();
  const til = new THREE.Vector3();
  const tV = new THREE.Vector3();
  const atomMidte = (v) => model.localToWorld(v.copy(midte));

  function sætFarve(nm) {
    const c = new THREE.Color().setRGB(...lysFarve(nm).map((x) => x ** 2.2));
    for (const x of [glimt, hale, blink]) x.material.color.copy(c).multiplyScalar(x === hale ? 1.6 : 1.3);
  }

  function opdater(dt) {
    if (!gruppe.visible) return;
    trappe.opdater(dt);
    if (nu) {
      nu.ur += dt;
      const f = FALD[nu.nr];
      if (nu.fase === 'løft' && nu.ur >= OPPE) {
        trappe.fald(2, f.nm);
        sætFarve(f.nm);
        gruppe.worldToLocal(atomMidte(fra));
        til.copy(vægPunkt(f.nm, LYS_Y));
        Object.assign(nu, { fase: 'flugt', ur: 0 });
      } else if (nu.fase === 'flugt' && nu.ur >= FLUGT) {
        Object.assign(nu, { fase: 'landet', ur: 0 });
        mål[nu.nr] = 1;
        styrke[nu.nr] = 2.6;
        blink.position.copy(til).addScaledVector(TIL, -0.08);
        blink.material.opacity = 1;
        landet(nu.nr);
      } else if (nu.fase === 'landet' && nu.ur >= NED) {
        if (trappe.fald(1, UV_FALD)) dæmpStreg();
        Object.assign(nu, { fase: 'ned', ur: 0 });
      } else if (nu.fase === 'ned' && nu.ur >= 2.6) nu = null;
    }
    const flyver = nu?.fase === 'flugt';
    glimt.visible = kerne.visible = hale.visible = flyver;
    if (flyver) {
      const t = (nu.ur / FLUGT) ** 1.25;
      glimt.position.lerpVectors(fra, til, t);
      kerne.position.copy(glimt.position);
      tV.subVectors(til, fra);
      const lang = Math.min(1.5, tV.length() * t);
      hale.scale.set(1, 1, Math.max(0.01, lang));
      hale.lookAt(gruppe.localToWorld(tV.copy(til)));
      hale.position.copy(glimt.position).addScaledVector(tV.subVectors(til, fra).normalize(), -lang / 2);
    }
    blink.material.opacity = Math.max(0, blink.material.opacity - dt * 1.7);
    blink.visible = blink.material.opacity > 0;
    FALD.forEach((f, i) => {
      styrke[i] += (mål[i] - styrke[i]) * (1 - Math.exp(-dt * 3.2));
      bord.stregStyrke(f.streg, styrke[i]);
    });
  }

  return {
    gruppe,
    trappe,
    sværm,
    // Frem: de fire streger dæmpes, så hver først lyser op, når dens glimt lander. Væk: alt som før
    vis(til2) {
      gruppe.visible = til2;
      nu = null;
      trappe.nulstil();
      this.sværmFremme(false);
      blink.material.opacity = 0;
      for (const x of [glimt, kerne, hale, blink]) x.visible = false;
      FALD.forEach((f, i) => { styrke[i] = mål[i] = til2 ? SVAG : 1; bord.stregStyrke(f.streg, styrke[i]); });
    },
    // Sværmen frem: Gassen dækker alt, så bordet og trappen tegnes ikke imens. Væk: Den toner ud, og de er der igen
    sværmFremme(til, ton = false) {
      if (ton) sværm.væk();
      else sværm.vis(til);
      trappe.trappeDel.visible = !til;
      if (gruppe.visible) bord.flader(!til);
    },
    fald(nr) {
      if (trappe.trin() !== 1) trappe.nulstil();
      if (trappe.løft(FALD[nr].fra)) dæmpStreg();
      nu = { nr, fase: 'løft', ur: 0 };
    },
    nu: () => nu,
    opdater,
    // Ved siden af væggen (brede billeder) eller foran og under den (høje). Kameraet ser lige på væggen, så modellen vender samme vej.
    // luft: 0-1, hvor meget tomt gulv der er under trappen. Så rykker atomet frem mod kameraet og fylder mere
    stil(ved, luft = 0) {
      const [x, d] = ved ? [-9, 3.2] : [-1.65, 4.7];
      model.position.copy(VÆG).setY(0).addScaledVector(TIL, -d).addScaledVector(LANGS, x);
      model.rotation.y = -Math.atan2(TIL.x, -TIL.z);
      if (ved) midte.set(-0.35, 1.6, 0);
      else midte.set(0.1, 1.6, 0.5 + 2.3 * luft);
      trappe.atomDel.position.copy(midte).setY(midte.y - ATOM_Y * STØRRE);
      model.updateMatrixWorld();
    },
    // Punkter i verden, der skal være i billedet: den største sky og trappens kanter
    kanter: () => [[-SKY_MAX, 0], [0, SKY_MAX], [0, -SKY_MAX]].map(([x, y]) => model.localToWorld(new THREE.Vector3(midte.x + x, midte.y + y, midte.z)))
      .concat([[TRAPPE.x1 + 0.95, 0], [TRAPPE.x1 + 0.95, 2.8]].map(([x, y]) => model.localToWorld(new THREE.Vector3(x, y, 0)))),
    punkt(hvad, v) {
      if (hvad === 'kerne') return atomMidte(v);
      if (hvad === 'atom') return model.localToWorld(v.copy(midte).setY(midte.y - Math.max(0.42 * STØRRE, trappe.skyRadius() * 1.3)));
      return model.localToWorld(trappe.punkt(hvad, v));
    },
    tilstand: () => ({ synlig: gruppe.visible, trin: trappe.trin(), nr: nu?.nr ?? null, fald: nu?.fase ?? null, styrke: styrke.map((x) => Math.round(x * 100) / 100), ringe: trappe.ringe(), sky: trappe.skyRadius(), sværm: sværm.tilstand() }),
  };
}
