// Spolen, magneten og lampen (turens trin 4, docs/drejebog-strom.md): Magneten ligger på en skinne gennem spolen, og man trækker den frem og
// tilbage med fingeren. Lampen og elektronerne følger magnetens egen fart, billede for billede (flytMagnet i js/data/strom.js), uden
// forsinkelse. Slipper man i fart, glider magneten lidt videre. 1 i scenen er 1 cm. Spolens akse er x, og dens midte er (0, AKSE, 0).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { SPOLE, flytMagnet, spænding } from '../data/strom.js';
import { mat, net, vej, lavKreds, lavRejsning, bløde } from './faelles.js';
import { lavMagnet } from './magnet.js';
import { lavStrømLampe } from './lampe.js';

export const AKSE = 2.35; // aksens højde over bordet
export const START_X = 2; // magneten ligger halvt inde i spolen
export const YDERST = 5.3; // så langt til hver side kan magneten trækkes
const LAMPE = [-0.6, 0, -5.2];
const GNID = 62; // cm/s²: så hurtigt bremser skinnen magneten, når man slipper
const EFTERLYS = 0.075; // sekunder: lampen tænder med det samme og slukker blødt
// Rystes magneten hurtigt, slukker lampen langsomt, så den ikke blinker mere end tre gange i sekundet (hurtige blink kan give anfald ved epilepsi)
const RO = 0.7;
const HVIL = 0.35; // sekunder: har magneten ligget stille så længe, er det næste et nyt træk
// "Vis mig": ud, ind, ud og ind igen. [sekund, plads]
const VIS = [[0, START_X], [0.5, YDERST], [0.95, YDERST], [1.5, 0.2], [2, 0.2], [2.55, YDERST], [2.95, YDERST], [3.5, START_X]];

export function lavSpole(alt) {
  const gruppe = new THREE.Group();
  alt.add(gruppe);
  const rejsning = lavRejsning(gruppe);
  const messing = mat(0xd2a24c, 0.27, 0.9);
  const mørk = mat(0x2a1a12, 0.55, 0.05);

  // ---------- Spolens ramme og skinnen ----------
  const halv = SPOLE.længde / 2;
  net(new THREE.BoxGeometry(SPOLE.længde + 1.3, 0.36, 3.1), mørk, gruppe, 0, 0.18, 0);
  const flange = [[1.12, -0.12], [1.72, -0.12], [1.78, -0.06], [1.78, 0.06], [1.72, 0.12], [1.12, 0.12], [1.12, -0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const s of [-1, 1]) {
    net(new THREE.LatheGeometry(flange, 56).rotateZ(Math.PI / 2), mørk, gruppe, s * (halv + 0.2), AKSE, 0);
    net(new THREE.BoxGeometry(0.24, 0.6, 1.9), mørk, gruppe, s * (halv + 0.2), 0.62, 0);
    for (const z of [-0.36, 0.36]) net(new THREE.CylinderGeometry(0.09, 0.09, AKSE - 0.5, 14), messing, gruppe, s * 8.1, (AKSE - 0.5) / 2, z);
    net(new THREE.BoxGeometry(0.5, 0.16, 1.5), mørk, gruppe, s * 8.1, 0.08, 0);
    net(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 24).rotateZ(Math.PI / 2), mørk, gruppe, s * 8.25, AKSE - 0.1, 0); // stoppet
  }
  for (const z of [-0.36, 0.36]) net(new THREE.CylinderGeometry(0.07, 0.07, 16.6, 12).rotateZ(Math.PI / 2), messing, gruppe, 0, AKSE - 0.5, z);

  // ---------- Lampen og kredsen: fra lampens fod hen til spolens ene ende, ti ringe og tilbage igen ----------
  const lampe = lavStrømLampe(alt, gruppe);
  lampe.gruppe.position.set(...LAMPE);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tæt = (v) => v.getSpacedPoints(Math.ceil(v.getLength() / 0.1));
  const bund = AKSE - SPOLE.radius;
  const [lx, , lz] = LAMPE;
  const hen = tæt(vej([V(lx - 0.6, 0.22, lz), V(-3.6, 0.22, lz), V(-3.6, 0.22, -1.2), V(-halv - 0.55, 0.62, -0.4), V(-halv + 0.05, bund, 0)]));
  const ringe = [];
  const pr = 48;
  for (let i = 1; i < SPOLE.ringe * pr; i++) {
    const v = Math.PI + (i / pr) * 2 * Math.PI; // højreskruet om +x: (0, cos v, sin v)
    ringe.push(V(-halv + 0.05 + (i / (SPOLE.ringe * pr)) * (SPOLE.længde - 0.1), AKSE + SPOLE.radius * Math.cos(v), SPOLE.radius * Math.sin(v)));
  }
  const tilbage = tæt(vej([V(halv - 0.05, bund, 0), V(halv + 0.55, 0.62, -0.4), V(3.6, 0.22, -1.2), V(3.6, 0.22, lz), V(lx + 0.6, 0.22, lz)]));
  const kreds = lavKreds(gruppe, [...hen, ...ringe, ...tilbage]);
  // Den røde (nord) ende vender mod venstre, så magnetens felt i spolen peger mod −x. Når magneten går ind, løber den aftalte strøm rundt
  // den vej, der modarbejder det (feltet mod +x: højreskruet om +x), og elektronerne løber modsat, altså mod punkternes retning
  const RETNING = -1;

  // ---------- Magneten ----------
  const { gruppe: magnet, linjer } = lavMagnet();
  gruppe.add(magnet);

  // ---------- Vinket: en gul ring om enden, man tager fat i, og en pil til hver side ----------
  const gul = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 56), gul);
  const pile = new THREE.Group();
  for (const s of [-1, 1]) {
    const f = new THREE.Shape();
    f.moveTo(0, -0.13).lineTo(0.85, -0.13).lineTo(0.85, -0.42).lineTo(1.55, 0).lineTo(0.85, 0.42).lineTo(0.85, 0.13).lineTo(0, 0.13);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(f).rotateZ(s < 0 ? Math.PI : 0), gul);
    m.position.x = s * 0.2;
    m.userData.s = s;
    pile.add(m);
  }
  for (const m of [ring, ...pile.children]) m.renderOrder = 8;
  gruppe.add(ring, pile);

  // ---------- Tilstanden ----------
  let x = START_X;
  let fart = 0;
  let mål = null; // fingerens plads, mens den holder magneten
  let auto = null; // sekunder inde i "Vis mig"
  let rød = 0;
  let grøn = 0;
  let sidst = 0; // spændingens fortegn og størrelse lige nu (til tests)
  let vink = false;
  let felt = 0;
  let rørt = false; // man har taget fat i magneten: så kommer dens feltlinjer frem
  let ur = 0;
  const set = { rød: false, grøn: false }; // de farver, lampen har lyst tydeligt i
  let vistFelt = false; // kontakten "Magnetfelt": feltlinjerne er fremme hele tiden
  const top = { fart: 0, u: 0 }; // det hurtigste og den højeste spænding i det sidste træk (panelets tal)
  let hvil = 0;
  let blink = []; // hvornår lampen er tændt det sidste sekund
  let tændt = false;

  function opdater(dt, kamera) {
    const rejser = rejsning.opdater(dt);
    if (!gruppe.visible) return rejser;
    ur += dt;
    const før = x;
    if (mål !== null) {
      x += (mål - x) * (1 - Math.exp(-dt / 0.016)); // kun så blødt, at skærmens takt ikke får lampen til at flimre
      fart = THREE.MathUtils.lerp(fart, (x - før) / dt, 1 - Math.exp(-dt / 0.03));
    } else if (auto !== null) {
      auto += dt;
      const i = VIS.findIndex(([t]) => t > auto);
      if (i < 0) { x = VIS.at(-1)[1]; auto = null; }
      else {
        const [[a, p], [b, q]] = [VIS[i - 1], VIS[i]];
        x = THREE.MathUtils.lerp(p, q, bløde((auto - a) / (b - a)));
      }
    } else if (fart) {
      x += fart * dt;
      fart = Math.sign(fart) * Math.max(0, Math.abs(fart) - GNID * dt);
      if (Math.abs(x) > YDERST) {
        x = Math.sign(x) * YDERST;
        fart *= -0.22;
        if (Math.abs(fart) < 2) fart = 0;
      }
    }
    if (Math.abs(x - før) < 1e-4) x = før;
    const ny = flytMagnet(før, x, dt);
    if (x === før) hvil += dt;
    else {
      if (hvil > HVIL) top.fart = top.u = 0;
      hvil = 0;
      if (auto === null) {
        top.fart = Math.max(top.fart, Math.abs(fart));
        top.u = Math.max(top.u, Math.abs(spænding(x, fart)));
      }
    }
    // Et blink er hver gang, lampen tænder eller skifter farve
    blink = blink.filter((t) => ur - t < 1);
    const lyser = Math.max(ny.rød, ny.grøn) > 0.1 && (ny.rød > ny.grøn ? 'rød' : 'grøn');
    if (lyser && lyser !== tændt) blink.push(ur);
    if (lyser || Math.max(rød, grøn) < 0.1) tændt = lyser;
    const ned = Math.exp(-dt / (blink.length > 3 ? RO : EFTERLYS));
    rød = Math.max(ny.rød, rød * ned);
    grøn = Math.max(ny.grøn, grøn * ned);
    if (rød > 0.3) set.rød = true;
    if (grøn > 0.3) set.grøn = true;
    sidst = ny.strøm;
    if (ny.strøm) kreds.skub(RETNING * ny.strøm * dt);
    lampe.vis(rød, grøn);
    kreds.skær(0.55 * Math.max(rød, grøn));
    magnet.position.set(x, AKSE, 0);
    felt += ((vistFelt ? 0.6 : rørt ? (x === før ? 0.2 : 0.6) : 0) - felt) * (1 - Math.exp(-dt / 0.18));
    linjer.material.opacity = felt;
    linjer.visible = felt > 0.01;
    // Vinket
    const pulse = Math.sin(ur * 4.2);
    gul.opacity += ((vink ? 0.72 + 0.28 * pulse : 0) - gul.opacity) * (1 - Math.exp(-dt / 0.12));
    ring.visible = pile.visible = gul.opacity > 0.01;
    ring.position.set(x + 1.55, AKSE, 0);
    ring.quaternion.copy(kamera.quaternion);
    pile.position.set(x + 1.55, AKSE + 2, 0);
    for (const m of pile.children) m.position.x = m.userData.s * (0.25 + (ROLIG ? 0 : 0.14 * (1 + pulse)));
    return rejser || x !== før;
  }

  return {
    opdater,
    vis(til, straks) { rejsning.sæt(til, straks); if (!til) { mål = null; auto = null; fart = 0; rød = grøn = 0; lampe.vis(0, 0); } },
    synlig: () => gruppe.visible,
    opstil() {
      x = START_X;
      fart = rød = grøn = sidst = felt = top.fart = top.u = 0;
      blink = [];
      mål = auto = null;
      rørt = false;
      set.rød = set.grøn = false;
      lampe.vis(0, 0);
    },
    hold(plads) { auto = null; rørt = true; mål = THREE.MathUtils.clamp(plads, -YDERST, YDERST); },
    slip() { if (mål !== null) { mål = null; if (ROLIG) fart = 0; } },
    visMig() { rørt = true; mål = null; fart = 0; auto = 0; },
    viser: () => auto !== null,
    visFelt(til) { vistFelt = til; },
    top,
    vink(til) { vink = til; },
    x: () => x,
    set,
    punkt(id, v) {
      if (id === 'lampe') return lampe.top(v);
      if (id === 'spole') return v.set(0, AKSE - 1.9, 1.7);
      return v.set(x, AKSE, 0);
    },
    tilstand: () => ({ x, fart, rød, grøn, strøm: sidst, kæde: kreds.kæde(), holdt: mål !== null, felt, top: { ...top }, blink: blink.length, lys: lampe.lys(), set: { ...set } }),
  };
}
