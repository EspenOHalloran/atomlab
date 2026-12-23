// Elektromagneten i laboratoriet (docs/drejebog-strom.md afsnit 4): et søm af jern med en spole om, der hænger i et stativ over en bunke clips.
// Tændes afbryderen, springer clipsene op og hænger i kæder under sømmet, og de falder ned igen, når der slukkes. Luppen viser jernets små
// magnetiske områder, der retter sig ind. Hvor mange clips den løfter, står i js/data/strom.js (løfter), og batteriet og afbryderen er
// js/strom/kilde.js. 1 i scenen er 1 cm. Sømmet står lodret i (0, y, Z).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { STRØM, CLIPS, løfter, rettetInd } from '../data/strom.js';
import { mat, net, vej, lavKreds, lavRejsning, lavGulRing } from './faelles.js';
import { lavKilde, BATTERI, KONTAKT } from './kilde.js';
import { lilleNål } from './felt.js';

const Z = -1;
const SPIDS = 6.4; // sømmets spids over bordet
const TOP = 11.9; // spolens øverste ring …
const BUND = 8.3; // … og den nederste
const STANG = [3.7, -2.0]; // stativets plads (x, z)
export const LUP = new THREE.Vector3(-5.1, 9.2, Z); // luppens midte
const LUP_R = 2.15;
const FART = 1.5; // elektronernes cm i sekundet pr. ampere (som på Ørsteds bord)
const LAG = 10; // ringe i hvert lag af spolen
const FALD = 520; // cm/s²: clipsene falder lidt langsommere end i virkeligheden, så man kan følge dem
const FLYV = ROLIG ? 0.01 : 0.36; // sekunder fra bordet op til sømmet
const MELLEM = 0.075; // sekunder mellem to clips, der springer op
const HOLDER = 0.8; // sekunder: jernet mister næsten al magnetismen, men den sidste clips hænger lidt endnu

// ---------- Clipsene ----------
const CL = 1.8; // en clips' længde
const LED = CL - 0.13; // så langt er der fra den ene clips til den næste i en kæde
const FARVER = [0xd7dde8, 0xff5a4d, 0xffc93c, 0x3fa9ff, 0x4fd67a, 0xd7dde8];
function clipsGeometri() {
  const p = [];
  const bue = (x, y, r, a, b) => { for (let i = 0; i <= 6; i++) { const v = a + ((b - a) * i) / 6; p.push(new THREE.Vector3(x + r * Math.cos(v), y + r * Math.sin(v), 0)); } };
  p.push(new THREE.Vector3(-0.27, 0.4, 0));
  bue(0, -0.62, 0.27, Math.PI, 2 * Math.PI);
  bue(0.05, 0.67, 0.22, 0, Math.PI);
  bue(0, -0.36, 0.17, Math.PI, 2 * Math.PI);
  p.push(new THREE.Vector3(0.17, 0.36, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), LAV_KVALITET ? 44 : 64, 0.052, LAV_KVALITET ? 5 : 6, false);
}
// Kæderne under sømmet: hvor den øverste clips sidder på spidsen (x, y, z fra sømmets midte), og hvor meget kæden læner sig ud
const KÆDER = Array.from({ length: 9 }, (_, i) => {
  if (!i) return { rod: new THREE.Vector3(0, SPIDS, 0), ud: new THREE.Vector3() };
  const v = i * 2.4 + 0.6;
  const y = [0.22, 0.75, 0.4, 1.0][i % 4];
  const r = 0.36 * Math.min(1, (y + 0.1) / 0.9);
  return { rod: new THREE.Vector3(r * Math.cos(v), SPIDS + y, r * Math.sin(v)), ud: new THREE.Vector3(Math.cos(v), 0, Math.sin(v)).multiplyScalar(0.34 + 0.3 * y) };
});
// Pladserne i den rækkefølge, de bliver fyldt: Kæderne vokser nedad, mens der kommer nye til
const PLADSER = KÆDER.flatMap((_, kæde) => [0, 1, 2].map((led) => ({ kæde, led, w: led * 2.1 + kæde }))).sort((a, b) => a.w - b.w);
for (const p of PLADSER) p.over = p.led ? PLADSER.findIndex((q) => q.kæde === p.kæde && q.led === p.led - 1) : -1;

export function lavElektromagnet(alt) {
  const gruppe = new THREE.Group();
  alt.add(gruppe);
  const rejsning = lavRejsning(gruppe);
  const messing = mat(0xd2a24c, 0.27, 0.9);
  const jern = mat(0x9aa3b2, 0.36, 0.75);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- Stativet og sømmet (byttes ud med dem fra Blender, bord-blender.js) ----------
  const faste = [];
  const fast = (...a) => { const m = net(...a); faste.push(m); return m; };
  fast(new THREE.CylinderGeometry(1.05, 1.2, 0.35, 40), messing, gruppe, STANG[0], 0.175, STANG[1]);
  fast(new THREE.CylinderGeometry(0.17, 0.17, 13.2, 20), messing, gruppe, STANG[0], 6.7, STANG[1]);
  fast(new THREE.SphereGeometry(0.3, 24, 16), messing, gruppe, STANG[0], 13.4, STANG[1]);
  const arm = fast(new THREE.CylinderGeometry(0.14, 0.14, Math.hypot(STANG[0], STANG[1] - Z), 16).rotateZ(Math.PI / 2), messing, gruppe, STANG[0] / 2, 13, (STANG[1] + Z) / 2);
  arm.rotation.y = Math.atan2(Z - STANG[1], STANG[0]);
  fast(new THREE.CylinderGeometry(0.5, 0.5, 0.55, 28), messing, gruppe, 0, 12.95, Z);
  fast(new THREE.CylinderGeometry(0.82, 0.74, 0.26, 36), jern, gruppe, 0, 12.55, Z);
  fast(new THREE.CylinderGeometry(0.36, 0.36, 12.5 - SPIDS - 0.95, 28), jern, gruppe, 0, (12.5 + SPIDS + 0.95) / 2, Z);
  fast(new THREE.CylinderGeometry(0.36, 0.06, 0.95, 28), jern, gruppe, 0, SPIDS + 0.475, Z);
  const kilde = lavKilde(gruppe);

  // ---------- Kredsen med spolen: 10 ringe i ét lag, 20 i to og 40 i fire. Alle lag snor sig samme vej, så de hjælper hinanden ----------
  const tæt = (v) => v.getSpacedPoints(Math.ceil(v.getLength() / 0.1));
  const A0 = -0.55; // vinklen, hvor ledningen kommer ind (hen mod stativet)
  const kredse = new Map();
  function lavSpolen(ringe) {
    const spolen = [];
    const pr = 40;
    for (let i = 0; i <= ringe * pr; i++) {
      const t = i / pr;
      const lag = Math.min(ringe / LAG - 1, Math.floor(t / LAG));
      const s = t / LAG - lag;
      const y = lag % 2 ? BUND + s * (TOP - BUND) : TOP - s * (TOP - BUND);
      const r = 0.52 + 0.26 * (lag - (lag ? 1 - Math.min(1, (t - lag * LAG) * 3) : 0));
      const a = A0 + t * 2 * Math.PI;
      spolen.push(V(r * Math.cos(a), y, Z + r * Math.sin(a)));
    }
    const slut = spolen.at(-1);
    const hen = tæt(vej([V(BATTERI.x - 2.95, 0.95, BATTERI.z), V(-8, 0.24, BATTERI.z), V(-8, 0.24, -3.6), V(3.1, 0.24, -3.6), V(3.1, 0.6, -2.6), V(3.1, TOP + 0.45, -2.5), V(1.3, TOP + 0.4, Z - 0.7), spolen[0]]));
    const væk = tæt(vej([slut, V(slut.x + 1.2, slut.y, slut.z - 0.4), V(4.3, slut.y - 0.1, -2.1), V(4.3, 0.24, -1.9), V(8, 0.24, -0.9), V(8, 0.24, KONTAKT[1].z + 0.2), KONTAKT[1].clone().setX(KONTAKT[1].x + 0.2).setY(0.62)]));
    const bro = [KONTAKT[1].clone().setY(1.07), KONTAKT[0].clone().setY(1.07)];
    const hjem = tæt(vej([KONTAKT[0].clone().setX(KONTAKT[0].x - 0.2).setY(0.62), V(1.2, 0.24, KONTAKT[0].z), V(BATTERI.x + 2.95, 0.95, BATTERI.z)]));
    const punkter = [...hen, ...spolen.slice(1, -1), ...væk, ...bro, ...hjem];
    const til = hen.length + spolen.length - 2 + væk.length;
    const g = new THREE.Group();
    gruppe.add(g);
    const kreds = lavKreds(g, punkter, { tyk: 0.14, afstand: 0.62, kugle: 0.1, hul: [til - 1, til + 2] });
    return { g, kreds };
  }
  let ringe = 20;
  function vælgRinge(antal) {
    ringe = antal;
    if (!kredse.has(antal)) kredse.set(antal, lavSpolen(antal));
    for (const [n, k] of kredse) k.g.visible = n === antal;
  }

  // ---------- Luppen: jernets små magnetiske områder ----------
  const lup = new THREE.Group();
  lup.position.copy(LUP);
  gruppe.add(lup);
  net(new THREE.TorusGeometry(LUP_R, 0.17, 14, 64), mat(0x8a6a34, 0.55, 0.5), lup);
  const skive = new THREE.Mesh(new THREE.CircleGeometry(LUP_R, 64), new THREE.MeshBasicMaterial({ color: 0x1c2636 }));
  skive.position.z = -0.12;
  lup.add(skive);
  const felter = [];
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
    const p = [(x + (y & 1 ? 0.5 : 0)) * 0.62, y * 0.54];
    if (Math.hypot(...p) < LUP_R - 0.36) felter.push({ x: p[0], y: p[1], a0: 0, a: 0, fart: 0 });
  }
  let frø = 11;
  const tal = () => (frø = (frø * 16807) % 2147483647) / 2147483647;
  felter.forEach((f, i) => { f.a0 = f.a = ((i * 2.399 + tal() * 1.2) % (2 * Math.PI)) - Math.PI; }); // (jævnt fordelt, så de ophæver hinanden)
  const områder = new THREE.InstancedMesh(lilleNål(0.27, 0.1), new THREE.MeshBasicMaterial({ vertexColors: true }), felter.length);
  områder.frustumCulled = false;
  lup.add(områder);
  // En svag kegle fra luppen hen til sømmet: Det er dér, man kigger ind
  const kegle = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  kegle.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 7.75, Z - 0.3, LUP.x + 0.75, LUP.y + LUP_R - 0.12, Z - 0.6, LUP.x + 0.95, LUP.y - LUP_R + 0.2, Z - 0.6], 3));
  gruppe.add(kegle);

  // ---------- Skæret om sømmet ----------
  const skær = glød(0x6fc8ff, 7, 0);
  skær.position.set(0, SPIDS + 0.4, Z);
  skær.renderOrder = 3;
  gruppe.add(skær);
  const ring = lavGulRing(gruppe);

  // ---------- Clipsene på bordet ----------
  const net0 = new THREE.InstancedMesh(clipsGeometri(), mat(0xffffff, 0.32, 0.25, { emissive: 0x20242c }), CLIPS.ialt);
  net0.castShadow = net0.receiveShadow = true;
  net0.frustumCulled = false;
  gruppe.add(net0);
  const Y = V(0, 1, 0);
  const NED = V(0, -1, 0);
  const clips = Array.from({ length: CLIPS.ialt }, (_, i) => {
    const r = 0.35 + 2.5 * Math.sqrt((i + 0.5) / CLIPS.ialt);
    const v = i * 2.4;
    const p = V(r * Math.cos(v), 0.07 + 0.26 * tal() * (1 - r / 3.2), Z + 0.15 + r * Math.sin(v));
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (tal() - 0.5) * 0.22, (tal() - 0.5) * 0.16, tal() * 6.28, 'YXZ'));
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, tal() * 6.28));
    net0.setColorAt(i, new THREE.Color(FARVER[i % FARVER.length]));
    return { hjem: { p, q }, p: p.clone(), q: q.clone(), slags: 'bord', t: 0, T: 0, vent: 0, fra: { p: V(0, 0, 0), q: new THREE.Quaternion() }, plads: -1, sno: tal() * 6.28 };
  });
  // Hver plads i kæderne har sit eget lille sving, og det trækker i den næste
  const sving = PLADSER.map(() => ({ x: 0, z: 0, fx: 0, fz: 0, top: V(0, 0, 0), bund: V(0, 0, 0), ret: V(0, -1, 0) }));
  const fyldt = []; // clipsene på pladserne, i rækkefølge

  // ---------- Tilstanden ----------
  let ampere = STRØM;
  let strøm = 0;
  let ur = 0;
  let næste = 0;
  let hold = 0; // så længe hænger den sidste clips endnu
  let magnetisk = 0; // 0-1, og fortegnet i retning
  let retning = 1;
  let ringVed = null;
  let vedClips = null;
  let lydUr = 0;
  const M = new THREE.Matrix4();
  const S = V(1, 1, 1);
  const q1 = new THREE.Quaternion();
  const vT = V(0, 0, 0);
  const hænger = () => fyldt.reduce((s, c) => s + (c.slags === 'hænger'), 0);

  function slipSidste(straks) {
    const c = fyldt.pop();
    c.fra.p.copy(c.p);
    c.fra.q.copy(c.q);
    c.slags = 'ned';
    c.t = 0;
    c.vent = straks ? 0.11 * Math.random() : 0;
    c.T = Math.sqrt((2 * Math.max(0.1, c.p.y - c.hjem.p.y)) / FALD);
    c.plads = -1;
  }

  function flytClips(dt) {
    let rørt = false;
    const mål = løfter(strøm, ringe);
    if (mål) hold = HOLDER;
    else hold = Math.max(0, hold - dt);
    while (fyldt.length > Math.max(mål, hold > 0 && fyldt.length ? 1 : 0)) slipSidste(!mål);
    næste -= dt;
    if (fyldt.length < mål && næste <= 0) {
      let bedst = null;
      for (const c of clips) if (c.slags === 'bord' && (!bedst || Math.hypot(c.p.x, c.p.z - Z) < Math.hypot(bedst.p.x, bedst.p.z - Z))) bedst = c;
      if (bedst) {
        Object.assign(bedst, { slags: 'op', t: 0, T: FLYV * (0.85 + 0.3 * Math.random()), plads: fyldt.length });
        bedst.fra.p.copy(bedst.p);
        bedst.fra.q.copy(bedst.q);
        fyldt.push(bedst);
        næste = MELLEM;
      }
    }
    // Kæderne: hver clips hænger fra den over, og et sving går nedad
    PLADSER.forEach((p, i) => {
      const s = sving[i];
      const over = p.over < 0 ? null : sving[p.over];
      for (const [a, f] of [['x', 'fx'], ['z', 'fz']]) {
        s[f] += (-81 * (s[a] - (over ? over[a] * 0.8 : 0)) - 3 * s[f]) * dt;
        s[a] += s[f] * dt;
      }
      s.top.copy(over ? over.bund : vT.copy(KÆDER[p.kæde].rod).setZ(KÆDER[p.kæde].rod.z + Z));
      s.ret.copy(NED).addScaledVector(KÆDER[p.kæde].ud, [1, 0.5, 0.15][p.led]);
      s.ret.x += s.x;
      s.ret.z += s.z;
      s.ret.normalize();
      s.bund.copy(s.top).addScaledVector(s.ret, LED);
      if (Math.abs(s.fx) + Math.abs(s.fz) > 0.02) rørt = true;
    });
    lydUr -= dt;
    clips.forEach((c, i) => {
      if (c.slags === 'op' || c.slags === 'hænger') {
        const s = sving[c.plads];
        q1.setFromUnitVectors(NED, s.ret);
        q1.multiply(M0.setFromAxisAngle(Y, c.sno));
        vT.copy(s.top).addScaledVector(s.ret, CL / 2 - 0.06);
        if (c.slags === 'op') {
          rørt = true;
          c.t += dt / c.T;
          const k = Math.min(1, c.t) ** 2.1; // jo tættere på, jo hurtigere
          c.p.lerpVectors(c.fra.p, vT, k);
          c.q.slerpQuaternions(c.fra.q, q1, Math.min(1, c.t * 1.3));
          if (c.t >= 1) {
            c.slags = 'hænger';
            if (!ROLIG) {
              s.fx += (Math.random() - 0.5) * 3.2;
              s.fz += (Math.random() - 0.5) * 3.2;
            }
            if (lydUr <= 0) {
              lydUr = 0.05;
              vedClips?.();
            }
          }
        } else {
          c.p.copy(vT);
          c.q.copy(q1);
        }
      } else if (c.slags === 'ned') {
        rørt = true;
        if ((c.vent -= dt) <= 0) {
          c.t += dt;
          const k = Math.min(1, c.t / c.T);
          c.p.lerpVectors(c.fra.p, c.hjem.p, k);
          c.p.y = c.fra.p.y + (c.hjem.p.y - c.fra.p.y) * k * k;
          c.q.slerpQuaternions(c.fra.q, c.hjem.q, Math.min(1, k * k * 1.15));
          if (k >= 1) {
            const hop = Math.min(1, (c.t - c.T) / 0.17); // et lille hop, når den rammer bordet
            c.p.y += 0.42 * 4 * hop * (1 - hop);
            if (hop >= 1) c.slags = 'bord';
          }
        }
      }
      net0.setMatrixAt(i, M.compose(c.p, c.q, S));
    });
    net0.instanceMatrix.needsUpdate = true;
    return rørt;
  }
  const M0 = new THREE.Quaternion();

  function flytOmråder(dt) {
    const op = (retning * Math.PI) / 2; // den røde ende (nord) opad ved +: Elektronerne løber med uret om sømmet, set oppefra, og strømmen den anden vej
    felter.forEach((f, i) => {
      const d = Math.atan2(Math.sin(op - f.a0), Math.cos(op - f.a0));
      const mål = f.a0 + d * magnetisk;
      const w = 7 + 5 * ((i * 0.618) % 1);
      const h = dt / 2;
      for (let j = 0; j < 2; j++) {
        f.fart += (w * w * (mål - f.a) - 1.1 * w * f.fart) * h;
        f.a += f.fart * h;
      }
      områder.setMatrixAt(i, M.makeRotationZ(f.a).setPosition(f.x, f.y, 0.05));
    });
    områder.instanceMatrix.needsUpdate = true;
  }

  // Giver sand, mens noget bevæger sig, så skyggen skal regnes igen
  function opdater(dt, kamera) {
    let rørt = rejsning.opdater(dt);
    if (!gruppe.visible) return rørt;
    ur += dt;
    if (kilde.opdater(dt)) rørt = true;
    const mål = kilde.retning() * ampere;
    strøm += (mål - strøm) * (1 - Math.exp(-dt / 0.05));
    if (Math.abs(mål - strøm) < 0.002) strøm = mål;
    if (Math.abs(strøm) > 0.05) retning = Math.sign(strøm);
    const styrke = rettetInd(strøm, ringe);
    magnetisk += ((strøm ? styrke : 0.05) - magnetisk) * (1 - Math.exp(-dt / 0.12)); // (lidt bliver tilbage i jernet)
    const { kreds } = kredse.get(ringe);
    kreds.åben(!kilde.lukket());
    if (strøm) kreds.skub(strøm * FART * dt);
    kreds.skær(0.5 * Math.min(1, Math.abs(strøm) / STRØM));
    skær.material.opacity = styrke * (0.3 + 0.04 * Math.sin(ur * 5));
    if (flytClips(dt)) rørt = true;
    flytOmråder(dt);
    lup.quaternion.copy(kamera.quaternion);
    ring.opdater(dt, ringVed && { r: ringVed === 'batteri' ? 3.5 : 2.75, sted: vT.set(ringVed === 'batteri' ? BATTERI.x : 4.4, 1.1, BATTERI.z) });
    return rørt;
  }

  return {
    opdater,
    dele: { gruppe, faste, kilde: kilde.dele }, // (til bordet fra Blender, bord-blender.js)
    vis(til, straks) {
      if (til) vælgRinge(ringe);
      rejsning.sæt(til, straks);
      if (!til) kilde.tænd(false);
    },
    synlig: () => gruppe.visible,
    vedKlik: kilde.vedKlik,
    vedClips(f) { vedClips = f; },
    tænd: kilde.tænd,
    tændt: kilde.tændt,
    vendBatteri: kilde.vend,
    vender: kilde.vender,
    ampere(a) { ampere = a; },
    ringe: vælgRinge,
    ring(ved) { ringVed = ved; },
    hænger,
    // Alle clips på bordet, 20 ringe, 1,7 A og slukket
    opstil() {
      kilde.opstil();
      ampere = STRØM;
      strøm = magnetisk = hold = 0;
      retning = 1;
      vælgRinge(20);
      fyldt.length = 0;
      for (const c of clips) {
        c.p.copy(c.hjem.p);
        c.q.copy(c.hjem.q);
        Object.assign(c, { slags: 'bord', plads: -1 });
      }
      for (const s of sving) s.x = s.z = s.fx = s.fz = 0;
    },
    punkt: kilde.punkt,
    tilstand: () => {
      const r = felter.reduce((s, f) => s + Math.sin(f.a), 0) / felter.length;
      return { tændt: kilde.tændt(), vendt: kilde.vendt(), ampere, strøm, ringe, clips: hænger(), rettet: r, kæde: kredse.get(ringe)?.kreds.kæde() ?? 0, på: clips.map((c) => ({ y: c.p.y, slags: c.slags })) };
    },
  };
}


