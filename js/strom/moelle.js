// Vindmøllen (turens trin 5, docs/drejebog-strom.md): Tre vinger på en aksel, og bagest på akslen en magnet, der drejer mellem to spoler.
// Hatten er skåret op, så man kan se ind. Man stryger hen over vingerne, og når møllen har drejet halvanden omgang, tager vinden over.
// Fysikken (spændingen og farten) står i js/data/strom.js. 1 i scenen er 1 cm. Akslen ligger langs x, og vinden blæser mod +x.
// Vinklen v går fra op (+y) mod kameraet (+z), så + er med uret set forfra, som en rigtig vindmølle.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { MØLLE, drejMagnet, mølleFart } from '../data/strom.js';
import { mat, net, vej, lavKreds, lavRejsning } from './faelles.js';
import { lavMagnet } from './magnet.js';
import { lavStrømLampe } from './lampe.js';

export const NAV = new THREE.Vector3(-3.4, 5.8, 0); // navet, som vingerne sidder på
export const VINGE = 4.4; // fra navets midte til spidsen
export const GEN_X = 3.3; // magneten og spolerne
export const MØLLELAMPE = [8.3, 0, 1.4];
const TÅRN_X = 0.5;
const SKALA = 0.54; // magneten er den samme som i trin 4, bare mindre
const SPOLE_IND = 1.62; // fra akslens midte til spolernes inderste ring
const SPOLE_UD = 2.5;
const SPOLE_R = 0.86;
const RINGE = 4;
const MEST = ROLIG ? 0.6 * 2 * Math.PI : MØLLE.mest;
const VIND = ROLIG ? 0.45 * 2 * Math.PI : MØLLE.vind;
const EFTERLYS = ROLIG ? 0.7 : 0.075; // sekunder. Med "reducer bevægelse" slukker lampen aldrig helt, mens møllen kører
const HALVANDEN = 3 * Math.PI; // så meget skal man selv have drejet
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Et stykke af en vinge fra r0 til r1: bredest nær navet, smal ved spidsen, tynd og snoet
function vingestykke(r0, r1, n) {
  const rundt = 14;
  const p = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const r = r0 + ((r1 - r0) * i) / n;
    const u = THREE.MathUtils.clamp((r - 0.9) / (VINGE - 0.9), 0, 1);
    const rod = THREE.MathUtils.smoothstep(r, 0.35, 1.15);
    const b = THREE.MathUtils.lerp(0.17, 0.52 - 0.36 * u, rod) * Math.sqrt(Math.max(0.02, Math.min(1, (VINGE - r) / 0.22))); // halv bredde
    const t = THREE.MathUtils.lerp(0.17, 0.09 - 0.055 * u, rod);
    const sno = 0.42 * (1 - u);
    for (let j = 0; j < rundt; j++) {
      const a = (j / rundt) * 2 * Math.PI;
      const [z, x] = [Math.cos(a) * b - 0.18 * rod * (1 - u), Math.sin(a) * t];
      p.push(x * Math.cos(sno) - z * Math.sin(sno), r, z * Math.cos(sno) + x * Math.sin(sno));
      if (i < n) {
        const [k, l] = [i * rundt + j, i * rundt + ((j + 1) % rundt)];
        idx.push(k, k + rundt, l, l, k + rundt, l + rundt);
      }
    }
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Hatten: en skal om akslen, skåret op ud mod kameraet. Profilen er [radius, plads langs akslen], og snitfladerne lukkes for sig
function lavHat(gruppe) {
  const blød = (p) => new THREE.SplineCurve(p.map(([r, x]) => new THREE.Vector2(r, x))).getPoints(26);
  const yde = blød([[1.3, -2.3], [1.62, -2.12], [2.42, 0], [2.86, 1.9], [2.9, 4.2], [2.5, 5.2], [1.3, 5.72], [0.001, 5.85]]);
  const inde = blød([[0.001, 5.69], [1.24, 5.56], [2.37, 5.08], [2.74, 4.16], [2.7, 1.9], [2.27, 0], [1.5, -2.04], [1.24, -2.16]]);
  const punkter = [new THREE.Vector2(0.5, -2.3), ...yde, ...inde, new THREE.Vector2(0.5, -2.16), new THREE.Vector2(0.5, -2.3)];
  const [fra, bue] = [(66 * Math.PI) / 180, (190 * Math.PI) / 180];
  const hvid = mat(0x66738a, 0.55, 0.05, { side: THREE.DoubleSide });
  const skal = net(new THREE.LatheGeometry(punkter, LAV_KVALITET ? 28 : 48, fra, bue).rotateZ(-Math.PI / 2), hvid, gruppe, 0, NAV.y, 0);
  skal.receiveShadow = true;
  const snit = mat(0x59c8ff, 0.5, 0, { side: THREE.DoubleSide, emissive: 0x2a8cff, emissiveIntensity: 0.35 });
  for (const v of [fra, fra + bue]) {
    const g = new THREE.ShapeGeometry(new THREE.Shape(punkter));
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const [r, x] = [a.getX(i), a.getY(i)];
      a.setXYZ(i, x, -r * Math.sin(v), r * Math.cos(v));
    }
    g.computeVertexNormals();
    net(g, snit, gruppe, 0, NAV.y, 0, false);
  }
}

// Vinden: tynde, lyse striber, der blæser gennem vingerne. Hver stribe er et smalt bånd langs x, vendt mod kameraet i shaderen
function lavVind(gruppe) {
  const antal = LAV_KVALITET ? 38 : 60;
  const [sted, om, idx] = [[], [], []];
  let frø = 11;
  const tal = () => (frø = (frø * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < antal; i++) {
    const [v, r, start, l, lys] = [tal() * 2 * Math.PI, 0.6 + Math.sqrt(tal()) * 4.6, tal(), 2.2 + tal() * 2.6, 0.6 + 0.4 * tal()]; // lys: også lidt forskellig fart
    for (let k = 0; k <= 8; k++) for (const s of [-1, 1]) {
      sted.push(k / 8, s, start);
      om.push(NAV.y + r * Math.cos(v), r * Math.sin(v), l, lys);
      if (k < 8 && s > 0) { const n = i * 18 + k * 2; idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(sted, 3));
  g.setAttribute('aOm', new THREE.Float32BufferAttribute(om, 4));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uTid: { value: 0 }, uStyrke: { value: 0 }, uNavX: { value: NAV.x } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec4 aOm;
      uniform float uTid;
      uniform float uNavX;
      varying float vLangs;
      varying float vTvaers;
      varying float vLys;
      void main() {
        float hoved = mix(-15.0, 15.0, fract(position.z + uTid * 0.4 * aOm.w));
        float x = hoved - aOm.z * (1.0 - position.x);
        float bag = smoothstep(uNavX, uNavX + 5.0, x);
        float sving = bag * 0.5 * sin(x * 1.1 + position.z * 20.0);
        vec3 p = vec3(x, aOm.x + sving + 0.12 * sin(x * 0.6 + position.z * 9.0), aOm.y + 0.6 * sving);
        vec4 q = modelViewMatrix * vec4(p, 1.0);
        vec3 langs = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
        vec3 ud = normalize(cross(langs, normalize(-q.xyz)));
        q.xyz += ud * position.y * 0.05;
        vLangs = position.x;
        vTvaers = position.y;
        vLys = aOm.w * smoothstep(-14.0, -9.0, x) * (1.0 - smoothstep(2.0, 11.0, x)) * mix(1.0, 0.45, bag);
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: `
      uniform float uStyrke;
      varying float vLangs;
      varying float vTvaers;
      varying float vLys;
      void main() {
        float a = vLangs * vLangs * (1.0 - smoothstep(0.94, 1.0, vLangs)) * (1.0 - abs(vTvaers));
        gl_FragColor = vec4(vec3(0.62, 0.86, 1.0) * a * vLys * uStyrke, 1.0);
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 4;
  m.visible = false;
  gruppe.add(m);
  return m;
}

export function lavMoelle(alt) {
  const gruppe = new THREE.Group();
  alt.add(gruppe);
  const rejsning = lavRejsning(gruppe);
  const messing = mat(0xd2a24c, 0.27, 0.9);
  const mørk = mat(0x2a1a12, 0.55, 0.05);
  const stål = mat(0xcfd5df, 0.25, 0.9);
  const hvid = mat(0x98a3b6, 0.5, 0.05);
  const rødMat = mat(0xb3261e, 0.45, 0.05);

  // ---------- Tårnet, hatten og akslen ----------
  net(new THREE.CylinderGeometry(1.75, 1.9, 0.34, 48), mørk, gruppe, TÅRN_X, 0.17, 0);
  net(new THREE.CylinderGeometry(0.5, 0.74, NAV.y - 2.7, 36), hvid, gruppe, TÅRN_X, (NAV.y - 2.7) / 2 + 0.2, 0);
  lavHat(gruppe);
  for (const x of [-1.5, 1.2]) { // lejerne, akslen hviler i
    net(new THREE.TorusGeometry(0.3, 0.11, 12, 32).rotateY(Math.PI / 2), messing, gruppe, x, NAV.y, 0);
    const h = x < 0 ? 1.35 : 2.05;
    net(new THREE.BoxGeometry(0.2, h, 0.34), mørk, gruppe, x, NAV.y - 0.36 - h / 2, 0);
  }

  // ---------- Det, der drejer: vingerne, akslen og magneten ----------
  const rotor = new THREE.Group();
  rotor.position.set(0, NAV.y, 0);
  gruppe.add(rotor);
  net(new THREE.CylinderGeometry(0.17, 0.17, GEN_X - NAV.x + 0.9, 20).rotateZ(Math.PI / 2), stål, rotor, (GEN_X + NAV.x) / 2 + 0.45, 0, 0);
  net(new THREE.LatheGeometry([[0.001, -0.85], [0.26, -0.76], [0.46, -0.5], [0.56, -0.12], [0.56, 0.34], [0.001, 0.4]].map(([r, x]) => new THREE.Vector2(r, x)), 36).rotateZ(-Math.PI / 2), hvid, rotor, NAV.x, 0, 0);
  const dele = [[vingestykke(0.3, 3.35, 14), hvid], [vingestykke(3.35, 3.8, 3), rødMat], [vingestykke(3.8, VINGE, 7), hvid]];
  const vinger = [0, 1, 2].map((i) => {
    const arm = new THREE.Group();
    arm.position.x = NAV.x;
    arm.rotation.x = (i * 2 * Math.PI) / 3 + 0.47; // så en vinge står i den gule ring fra start
    const blad = new THREE.Group(); // drejer om sin egen akse, så vinden skubber den rigtige vej (det gør rigtige møllers vinger også)
    arm.add(blad);
    for (const [g, m] of dele) net(g, m, blad);
    rotor.add(arm);
    return blad;
  });
  const { gruppe: magnet, linjer } = lavMagnet();
  magnet.scale.setScalar(SKALA);
  magnet.rotation.z = -Math.PI / 2; // den røde ende op
  magnet.position.x = GEN_X;
  rotor.add(magnet);

  // ---------- Spolerne, lampen og kredsen ----------
  for (const s of [-1, 1]) {
    const y = (a) => NAV.y + s * a;
    net(new THREE.CylinderGeometry(0.56, 0.56, SPOLE_UD - SPOLE_IND + 0.24, 28), mat(0x5d6470, 0.4, 0.7), gruppe, GEN_X, y((SPOLE_IND + SPOLE_UD) / 2), 0);
    for (const a of [SPOLE_IND - 0.16, SPOLE_UD + 0.14]) net(new THREE.CylinderGeometry(1.0, 1.0, 0.09, 40), mørk, gruppe, GEN_X, y(a), 0);
  }
  const lampe = lavStrømLampe(alt, gruppe);
  lampe.gruppe.position.set(...MØLLELAMPE);
  const [lx, , lz] = MØLLELAMPE;
  const tæt = (v) => v.getSpacedPoints(Math.ceil(v.getLength() / 0.1));
  // Ringene løber fra +z mod +x (højreskruet om +y). Når den røde ende nærmer sig den øverste spole (og den hvide den nederste), løber
  // elektronerne med punkternes retning, for den aftalte strøm modarbejder ændringen (Lenz)
  const spole = (fra, til) => {
    const pr = 40;
    return Array.from({ length: RINGE * pr + 1 }, (_, i) => V(GEN_X + SPOLE_R * Math.sin((i / pr) * 2 * Math.PI), NAV.y + fra + ((til - fra) * i) / (RINGE * pr), SPOLE_R * Math.cos((i / pr) * 2 * Math.PI)));
  };
  const nede = spole(-SPOLE_UD, -SPOLE_IND);
  const oppe = spole(SPOLE_IND, SPOLE_UD);
  const bund = NAV.y - 2.3;
  const punkter = [
    ...tæt(vej([V(lx - 0.6, 0.22, lz + 0.35), V(TÅRN_X + 0.3, 0.22, 2.3), V(TÅRN_X + 0.12, 0.55, 0.86), V(TÅRN_X + 0.12, bund, 0.66), V(GEN_X - 1.3, bund - 0.12, 0.66), nede[0]])),
    ...nede,
    ...tæt(vej([nede.at(-1), V(GEN_X, NAV.y - SPOLE_IND, 1.25), V(GEN_X + 1.7, NAV.y - 0.9, 0.3), V(GEN_X + 1.7, NAV.y + 0.9, 0.3), V(GEN_X, NAV.y + SPOLE_IND, 1.25), oppe[0]])),
    ...oppe,
    ...tæt(vej([oppe.at(-1), V(GEN_X - 1.4, NAV.y + 2.2, 0.3), V(GEN_X - 1.5, NAV.y + 0.4, -1.5), V(TÅRN_X + 0.9, bund + 0.2, -0.5), V(TÅRN_X - 0.36, bund, 0.5), V(TÅRN_X - 0.4, 0.55, 0.78), V(TÅRN_X - 0.5, 0.22, 3.1), V(lx + 0.6, 0.22, lz + 1.1), V(lx + 0.6, 0.22, lz)])),
  ].filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > 1e-3);
  const kreds = lavKreds(gruppe, punkter, { tyk: 0.1, afstand: 0.46, kugle: 0.085 });

  const vind = lavVind(gruppe);

  // ---------- Vinket: en gul ring, hvor man sætter fingeren, og en buet pil den vej, vingerne drejer ----------
  const gul = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.86, 48), gul);
  const pil = new THREE.Group();
  pil.position.copy(NAV);
  const [PIL_R, fraV, tilV] = [3.1, -0.42, 0.75];
  const bue = [];
  const fladt = (r, v) => [r * Math.sin(v), r * Math.cos(v)]; // x i formen er scenens z
  for (let i = 0; i <= 24; i++) bue.push(fladt(PIL_R + 0.13, fraV + ((tilV - fraV) * i) / 24));
  bue.push(fladt(PIL_R + 0.44, tilV), fladt(PIL_R, tilV + 0.27), fladt(PIL_R - 0.44, tilV));
  for (let i = 24; i >= 0; i--) bue.push(fladt(PIL_R - 0.13, fraV + ((tilV - fraV) * i) / 24));
  pil.add(new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bue.map(([a, b]) => new THREE.Vector2(a, b)))).rotateY(-Math.PI / 2), gul));
  for (const m of [ring, ...pil.children]) m.renderOrder = 8;
  gruppe.add(ring, pil);

  // ---------- Tilstanden ----------
  let v = 0; // akslens vinkel (den røde ende: 0 er op mod den øverste spole)
  let fart = 0; // radianer i sekundet
  let retning = 1; // den vej, vingerne sidst drejede
  let hældning = 1;
  let holdt = null; // fingerens sidste vinkel om navet
  let skub = 0; // så langt er fingeren gået rundt siden sidste billede
  let finger = 0; // fingerens fart, udjævnet
  let auto = false; // "Vis mig"
  let blæser = false;
  let drejet = 0; // radianer i alt, begge veje
  let rød = 0;
  let grøn = 0;
  let sidst = 0;
  let felt = 0;
  let vink = false;
  let ur = 0;
  const set = { rød: false, grøn: false };
  const START_V = 0.9; // den røde ende er lidt på vej væk fra den øverste spole, så begge farver kommer med det første strøg

  function opdater(dt, kamera) {
    const rejser = rejsning.opdater(dt);
    if (!gruppe.visible) return rejser;
    ur += dt;
    if (holdt !== null && dt > 0) finger += (skub / dt - finger) * (1 - Math.exp(-dt / 0.03));
    skub = 0;
    const styrer = auto ? VIND * 1.1 : holdt !== null ? finger : null;
    fart = mølleFart(fart, dt, { finger: styrer, vind: blæser ? retning * VIND * (1 + (ROLIG ? 0 : 0.1 * Math.sin(ur * 0.9))) : 0, mest: MEST });
    if (Math.abs(fart) > 0.6) retning = Math.sign(fart);
    const før = v;
    v += fart * dt;
    drejet += Math.abs(v - før);
    if (auto && drejet >= HALVANDEN && set.rød && set.grøn) auto = false;
    const ny = drejMagnet(før, v, dt);
    const ned = Math.exp(-dt / EFTERLYS);
    rød = Math.max(ny.rød, rød * ned);
    grøn = Math.max(ny.grøn, grøn * ned);
    if (rød > 0.2) set.rød = true;
    if (grøn > 0.2) set.grøn = true;
    sidst = ny.strøm;
    if (ny.strøm) kreds.skub(ny.strøm * dt * 0.6);
    if (v > 60 || v < -60) v %= 2 * Math.PI;
    lampe.vis(rød, grøn);
    kreds.skær(0.6 * Math.max(rød, grøn));
    rotor.rotation.x = v;
    hældning += (retning - hældning) * (1 - Math.exp(-dt / 0.25));
    for (const b of vinger) b.rotation.y = -0.3 * hældning;
    felt += (Math.min(0.5, Math.abs(fart) * 0.16) - felt) * (1 - Math.exp(-dt / 0.25));
    linjer.material.opacity = felt;
    linjer.visible = felt > 0.01;
    const s = vind.material.uniforms.uStyrke;
    s.value += ((blæser ? 0.85 : 0) - s.value) * (1 - Math.exp(-dt / (blæser ? 0.5 : 0.2)));
    vind.visible = s.value > 0.01;
    vind.material.uniforms.uTid.value += dt * (ROLIG ? 0.3 : 1);
    // Vinket
    const pulse = Math.sin(ur * 4.2);
    gul.opacity += ((vink ? 0.72 + 0.28 * pulse : 0) - gul.opacity) * (1 - Math.exp(-dt / 0.12));
    ring.visible = pil.visible = gul.opacity > 0.01;
    ring.position.set(NAV.x, NAV.y + PIL_R * Math.cos(fraV - 0.3), PIL_R * Math.sin(fraV - 0.3));
    ring.quaternion.copy(kamera.quaternion);
    pil.rotation.x = ROLIG ? 0 : 0.09 * (1 + pulse);
    return rejser || v !== før;
  }

  function nulstil() {
    fart = skub = finger = rød = grøn = sidst = 0;
    holdt = null;
    auto = blæser = false;
    lampe.vis(0, 0);
  }

  return {
    opdater,
    vis(til, straks) { rejsning.sæt(til, straks); if (!til) nulstil(); },
    synlig: () => gruppe.visible,
    opstil() {
      nulstil();
      v = START_V;
      retning = hældning = 1;
      drejet = felt = 0;
      set.rød = set.grøn = false;
    },
    // Fingeren på vingerne: vinklen om navet (radianer) og afstanden til det. Helt inde ved navet springer vinklen, så dér tæller den ikke
    hold(vinkel, r) {
      auto = false;
      if (holdt !== null && r > 0.8) skub += Math.atan2(Math.sin(vinkel - holdt), Math.cos(vinkel - holdt));
      holdt = vinkel;
    },
    slip() { holdt = null; skub = finger = 0; },
    puf() { fart = THREE.MathUtils.clamp(fart + retning * 2.4, -MEST, MEST); },
    visMig() { auto = true; },
    viser: () => auto,
    blæs(til) { blæser = til; auto = false; },
    blæser: () => blæser,
    klar: () => drejet >= HALVANDEN && set.rød && set.grøn,
    vink(til) { vink = til; },
    fart: () => fart,
    punkt(id, p) {
      if (id === 'lampe') return lampe.top(p);
      return p.copy(NAV);
    },
    tilstand: () => ({ v, fart, drejet, rød, grøn, strøm: sidst, kæde: kreds.kæde(), holdt: holdt !== null, blæser, lys: lampe.lys(), set: { ...set } }),
  };
}
