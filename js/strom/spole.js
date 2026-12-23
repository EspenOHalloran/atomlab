// Spolen, magneten og lampen (turens trin 4, docs/drejebog-strom.md): Magneten ligger på en skinne gennem spolen, og man trækker den frem og
// tilbage med fingeren. Lampen og elektronerne følger magnetens egen fart, billede for billede (flytMagnet i js/data/strom.js), uden
// forsinkelse. Slipper man i fart, glider magneten lidt videre. 1 i scenen er 1 cm. Spolens akse er x, og dens midte er (0, AKSE, 0).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { MAGNET, SPOLE, flytMagnet } from '../data/strom.js';
import { mat, net, vej, lavKreds, lavRejsning, bløde } from './faelles.js';
import { lavStrømLampe } from './lampe.js';

export const AKSE = 2.35; // aksens højde over bordet
export const START_X = 2; // magneten ligger halvt inde i spolen
export const YDERST = 5.3; // så langt til hver side kan magneten trækkes
const LAMPE = [-0.6, 0, -5.2];
const GNID = 62; // cm/s²: så hurtigt bremser skinnen magneten, når man slipper
const EFTERLYS = 0.075; // sekunder: lampen tænder med det samme og slukker blødt
// "Vis mig": ud, ind, ud og ind igen. [sekund, plads]
const VIS = [[0, START_X], [0.5, YDERST], [0.95, YDERST], [1.5, 0.2], [2, 0.2], [2.55, YDERST], [2.95, YDERST], [3.5, START_X]];

// Magnetens ene halvdel, med N eller S på siden og oven på
function bogstav(tekst, farve) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = farve;
  g.font = '700 104px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(tekst, 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function stang(længde) {
  const [b, h, r] = [0.62, 0.42, 0.13]; // halv bredde, halv højde og runde kanter
  const s = new THREE.Shape();
  s.moveTo(-b + r, -h).lineTo(b - r, -h).quadraticCurveTo(b, -h, b, -h + r).lineTo(b, h - r).quadraticCurveTo(b, h, b - r, h);
  s.lineTo(-b + r, h).quadraticCurveTo(-b, h, -b, h - r).lineTo(-b, -h + r).quadraticCurveTo(-b, -h, -b + r, -h);
  return new THREE.ExtrudeGeometry(s, { depth: længde - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 5 }).translate(0, 0, 0.06 - længde / 2).rotateY(Math.PI / 2);
}

// Magnetens felt som linjer fra den røde ende til den hvide, i otte flader rundt om magneten (to poler)
function feltlinjer() {
  const p = MAGNET.pol;
  const ud = [];
  for (const start of [38, 58, 78]) {
    let [x, r] = [-p + 0.12 * Math.cos((start * Math.PI) / 180), 0.12 * Math.sin((start * Math.PI) / 180)];
    const linje = [[x, r]];
    for (let i = 0; i < 900 && Math.hypot(x - p, r) > 0.13; i++) {
      const [a, b] = [Math.hypot(x + p, r) ** 3, Math.hypot(x - p, r) ** 3];
      const [fx, fr] = [(x + p) / a - (x - p) / b, r / a - r / b];
      const l = Math.hypot(fx, fr);
      x += (fx / l) * 0.03;
      r += (fr / l) * 0.03;
      if (i % 6 === 5) linje.push([x, r]);
    }
    for (let k = 0; k < 8; k++) {
      const v = ((k + 0.5) * Math.PI) / 4;
      for (let i = 1; i < linje.length; i++) for (const [q, s] of [linje[i - 1], linje[i]]) ud.push(q, s * Math.cos(v), s * Math.sin(v));
    }
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ud, 3));
}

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
  const magnet = new THREE.Group();
  gruppe.add(magnet);
  const del = MAGNET.længde / 2;
  for (const [s, farve, skin, tekst, blæk] of [[-1, 0xe23025, 0x5a0a06, 'N', '#ffe9e4'], [1, 0xeef2fa, 0x1f2530, 'S', '#24304a']]) {
    net(stang(del), mat(farve, 0.32, 0.2, { emissive: skin, emissiveIntensity: 0.6 }), magnet, (s * del) / 2, 0, 0);
    const bm = new THREE.MeshBasicMaterial({ map: bogstav(tekst, blæk), transparent: true, depthWrite: false });
    for (const op of [false, true]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), bm);
      if (op) b.rotation.x = -Math.PI / 2;
      b.position.set(s * (del - 0.62), op ? 0.485 : 0, op ? 0 : 0.685);
      b.renderOrder = 1;
      magnet.add(b);
    }
  }
  const linjer = new THREE.LineSegments(feltlinjer(), new THREE.LineBasicMaterial({ color: 0x4fb4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  linjer.renderOrder = 3;
  magnet.add(linjer);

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
    const ned = Math.exp(-dt / EFTERLYS);
    rød = Math.max(ny.rød, rød * ned);
    grøn = Math.max(ny.grøn, grøn * ned);
    if (rød > 0.3) set.rød = true;
    if (grøn > 0.3) set.grøn = true;
    sidst = ny.strøm;
    if (ny.strøm) kreds.skub(RETNING * ny.strøm * dt);
    lampe.vis(rød, grøn);
    kreds.skær(0.55 * Math.max(rød, grøn));
    magnet.position.set(x, AKSE, 0);
    felt += ((rørt ? (x === før ? 0.2 : 0.6) : 0) - felt) * (1 - Math.exp(-dt / 0.18));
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
      fart = rød = grøn = sidst = felt = 0;
      mål = auto = null;
      rørt = false;
      set.rød = set.grøn = false;
      lampe.vis(0, 0);
    },
    hold(plads) { auto = null; rørt = true; mål = THREE.MathUtils.clamp(plads, -YDERST, YDERST); },
    slip() { if (mål !== null) { mål = null; if (ROLIG) fart = 0; } },
    visMig() { rørt = true; mål = null; fart = 0; auto = 0; },
    viser: () => auto !== null,
    vink(til) { vink = til; },
    x: () => x,
    set,
    punkt(id, v) {
      if (id === 'lampe') return lampe.top(v);
      if (id === 'spole') return v.set(0, AKSE - 1.9, 1.7);
      return v.set(x, AKSE, 0);
    },
    tilstand: () => ({ x, fart, rød, grøn, strøm: sidst, kæde: kreds.kæde(), holdt: mål !== null, lys: lampe.lys(), set: { ...set } }),
  };
}
