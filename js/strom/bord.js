// Ørsteds bord i Strøm og magneter (docs/drejebog-strom.md afsnit 2): træbordet, stativerne af messing med kobberledningen,
// kompasset, batteriet og afbryderen, elektronerne i ledningen og de små nåle, der viser ledningens magnetfelt (js/strom/felt.js).
// Styringen, trækkene og teksterne står i js/strom.js, fysikken i js/data/strom.js.
// 1 i scenen er 1 cm. +x er mod nord (til højre), +z er mod øst (hen mod kameraet). Ledningen løber langs x lige over nålen.
// Strøm med fortegn: + er den aftalte retning fra højre mod venstre i ledningen, så elektronerne løber fra venstre mod højre.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { lavLampe } from '../kvante/lampe.js';
import { AFSTAND, AFSTANDE, STRØM, feltVedNål, svingNål, iRo } from '../data/strom.js';
import { lavSmåNåle, RING } from './felt.js';

const Z = -1; // ledningens og kompassets plads på bordet
export const NÅL = new THREE.Vector3(0, 1.25, Z); // nålens midte i kompasset
const NÅL_L = 2.6; // nålens halve længde
const STATIV_X = 7;
export const FRI_HØJDE = 5; // ledningens højde, når nålen er taget ud af kompasset (så er der plads til ringene under den)
const BATTERI = new THREE.Vector3(-3.6, 1.15, 4.7);
const KONTAKT = [new THREE.Vector3(2.7, 0.75, 4.7), new THREE.Vector3(5.3, 0.75, 4.7)]; // afbryderens to ender: hængslet og den frie
const ÅBEN = 0.72; // radianer: armens vinkel, når der er slukket
const KÆDE = 0.62; // cm mellem elektronerne
const FART = 1.5; // cm i sekundet pr. ampere (alt for hurtigt, "Ærligt talt")
const LUK_TID = ROLIG ? 0.01 : 0.17;
const VEND_TID = ROLIG ? 0.01 : 0.85;
const LØFT_TID = ROLIG ? 0.01 : 1.1;
const blød = (t) => t * t * (3 - 2 * t);

// Et bord af planker: mørkt træ med årer
function træTekstur() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  const g = c.getContext('2d');
  const planker = 6;
  const h = c.height / planker;
  let frø = 7;
  const tal = () => (frø = (frø * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < planker; i++) {
    const l = 23 + tal() * 6;
    g.fillStyle = `hsl(${23 + tal() * 5}, 42%, ${l}%)`;
    g.fillRect(0, i * h, c.width, h);
    for (let j = 0; j < 46; j++) {
      const y = i * h + tal() * h;
      const a = 1 + tal() * 5;
      const f = tal() * 6;
      g.strokeStyle = `hsla(${18 + tal() * 8}, 45%, ${tal() < 0.6 ? l * 0.55 : l * 1.35}%, ${0.1 + tal() * 0.25})`;
      g.lineWidth = 0.6 + tal() * 1.8;
      g.beginPath();
      for (let x = 0; x <= c.width; x += 32) g.lineTo(x, Math.min((i + 1) * h - 2, Math.max(i * h + 2, y + a * Math.sin(x / 170 + f))));
      g.stroke();
    }
    g.fillStyle = 'rgba(8, 4, 2, 0.75)';
    g.fillRect(0, (i + 1) * h - 2.5, c.width, 2.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Kompassets skive er mørk, så den røde og hvide nål er det lyseste på den: N til højre (mod nord), Ø nederst, S og V, og en streg for hver 10 grader
function skiveTekstur() {
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const g = c.getContext('2d');
  const m = 384;
  const grad = g.createRadialGradient(m, m, 60, m, m, m);
  grad.addColorStop(0, '#1d2b40');
  grad.addColorStop(1, '#0d1523');
  g.fillStyle = grad;
  g.fillRect(0, 0, 768, 768);
  g.translate(m, m);
  g.strokeStyle = '#c9b88c';
  for (let v = 0; v < 360; v += 5) {
    const a = (v * Math.PI) / 180;
    const [ind, tyk] = v % 90 === 0 ? [292, 7] : v % 45 === 0 ? [306, 6] : v % 10 === 0 ? [328, 3.5] : [340, 2];
    g.lineWidth = tyk;
    g.beginPath();
    g.moveTo(Math.cos(a) * ind, Math.sin(a) * ind);
    g.lineTo(Math.cos(a) * 358, Math.sin(a) * 358);
    g.stroke();
  }
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 358, 0, 7);
  g.stroke();
  // En rose med fire takker
  for (let i = 0; i < 8; i++) {
    g.save();
    g.rotate((i * Math.PI) / 4);
    const l = i % 2 ? 118 : 196;
    for (const s of [-1, 1]) {
      g.fillStyle = s > 0 ? 'rgba(196, 164, 98, 0.3)' : 'rgba(196, 164, 98, 0.16)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(34, 30 * s);
      g.lineTo(l, 0);
      g.fill();
    }
    g.restore();
  }
  g.font = '700 82px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const [b, x, y] of [['N', 244, 4], ['S', -244, 4], ['V', 0, -240], ['Ø', 0, 246]]) {
    g.fillStyle = b === 'N' ? '#ff6a5c' : '#d9cba6';
    g.fillText(b, x, y);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Batteriets side med + og − tre steder rundt (v = 1 er plus-enden)
function batteriTekstur() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1f4f58';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#d9b04a';
  g.fillRect(0, 0, 512, 150);
  g.fillStyle = 'rgba(255, 255, 255, 0.5)';
  g.fillRect(0, 150, 512, 7);
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 128;
    g.fillStyle = '#2a1c08';
    g.fillRect(x - 32, 68, 64, 17);
    g.fillRect(x - 8.5, 40, 17, 73);
    g.fillStyle = '#f2f6ff';
    g.fillRect(x - 8, 398, 16, 66);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// En vej af lige stykker med runde hjørner
function vej(punkter, runding = 0.55) {
  const v = new THREE.CurvePath();
  let fra = punkter[0];
  for (let i = 1; i < punkter.length; i++) {
    const p = punkter[i];
    if (i === punkter.length - 1) v.add(new THREE.LineCurve3(fra, p));
    else {
      const ind = fra.clone().sub(p);
      const ud = punkter[i + 1].clone().sub(p);
      const r = Math.min(runding, punkter[i - 1].distanceTo(p) * 0.45, ud.length() * 0.45);
      const a = p.clone().addScaledVector(ind.normalize(), r);
      const b = p.clone().addScaledVector(ud.normalize(), r);
      v.add(new THREE.LineCurve3(fra, a));
      v.add(new THREE.QuadraticBezierCurve3(a, p, b));
      fra = b;
    }
  }
  return v;
}

export function lavNålebord() {
  const gruppe = new THREE.Group();
  const mat = (color, roughness = 0.6, metalness = 0, ekstra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...ekstra });
  const messing = mat(0xd2a24c, 0.27, 0.9);
  const mørk = mat(0x2a1a12, 0.55, 0.05);
  const stål = mat(0xcfd5df, 0.25, 0.9);
  const kobber = mat(0xd0703a, 0.3, 0.85);
  function net(geo, materiale, forælder, x = 0, y = 0, z = 0, skygge = true) {
    const m = new THREE.Mesh(geo, materiale);
    m.position.set(x, y, z);
    m.castShadow = skygge;
    m.receiveShadow = true;
    forælder.add(m);
    return m;
  }
  const lampe = lavLampe(gruppe, { pos: [-8, 17, 9], mål: [0.4, 0, 0.8], styrke: 3.3, vinkel: 0.62, almindeligt: 0.38, mørkest: 0.3 });

  // ---------- Bordet og stativerne ----------
  const plade = net(new THREE.BoxGeometry(27, 0.7, 19), mat(0xffffff, 0.62, 0, { map: træTekstur() }), gruppe, 0, -0.35, 1, false);
  plade.name = 'bord';
  const klemmer = [];
  for (const s of [-1, 1]) {
    net(new THREE.CylinderGeometry(1.0, 1.15, 0.35, 40), messing, gruppe, s * STATIV_X, 0.175, Z);
    net(new THREE.CylinderGeometry(0.17, 0.17, 6.7, 20), messing, gruppe, s * STATIV_X, 3.4, Z - 0.42);
    net(new THREE.SphereGeometry(0.3, 24, 16), messing, gruppe, s * STATIV_X, 6.85, Z - 0.42);
    const k = new THREE.Group();
    k.position.set(s * STATIV_X, 0, Z);
    net(new THREE.BoxGeometry(0.5, 0.5, 0.95), messing, k, 0, 0, -0.2);
    net(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 20).rotateX(Math.PI / 2), stål, k, 0, 0, -1.05); // skruen, der holder klemmen
    gruppe.add(k);
    klemmer.push(k);
  }

  // ---------- Kompasset ----------
  const kompas = new THREE.Group();
  kompas.position.set(0, 0, Z);
  gruppe.add(kompas);
  const profil = [[0, 0], [3.42, 0], [3.5, 0.14], [3.34, 0.3], [3.28, 1.12], [3.18, 1.26], [3.04, 1.22], [3.0, 0.7]].map(([x, y]) => new THREE.Vector2(x, y));
  net(new THREE.LatheGeometry(profil, 72), mat(0xd2a24c, 0.27, 0.9, { side: THREE.DoubleSide }), kompas);
  net(new THREE.CircleGeometry(3.02, 72).rotateX(-Math.PI / 2), mat(0xffffff, 0.75, 0, { map: skiveTekstur() }), kompas, 0, 0.7, 0, false);
  net(new THREE.ConeGeometry(0.13, 0.5, 20), messing, kompas, 0, 0.95, 0);
  const glas = new THREE.Mesh(new THREE.CircleGeometry(3.06, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false }));
  glas.position.y = 1.46;
  glas.renderOrder = 4;
  kompas.add(glas);

  // Nålen: to flade spidser, den røde mod nord. nål.rotation.y = −v (v fra nord mod øst)
  const nål = new THREE.Group();
  const halvdel = (farve, s, glødende) => {
    const geo = new THREE.ConeGeometry(0.46, NÅL_L, 4).rotateY(Math.PI / 4).translate(0, NÅL_L / 2, 0).rotateZ((-s * Math.PI) / 2).scale(1, 0.34, 1).toNonIndexed();
    geo.computeVertexNormals();
    return net(geo, mat(farve, 0.3, 0.35, { emissive: glødende, emissiveIntensity: 0.55 }), nål);
  };
  halvdel(0xe23025, 1, 0x7a0d08);
  halvdel(0xeef2fa, -1, 0x2c3440);
  net(new THREE.CylinderGeometry(0.24, 0.3, 0.26, 24), messing, nål, 0, 0.08, 0);
  nål.position.copy(NÅL);
  gruppe.add(nål);
  // En blød glød om nålen, mens feltet har fat i den
  const nålSkær = glød(0x6fc8ff, 7.5, 0);
  nålSkær.renderOrder = 3;
  gruppe.add(nålSkær);

  // ---------- Batteriet ----------
  net(new THREE.BoxGeometry(6.2, 0.3, 2.2), mørk, gruppe, BATTERI.x, 0.15, BATTERI.z);
  for (const s of [-1, 1]) net(new THREE.BoxGeometry(0.14, 1.75, 1.0), kobber, gruppe, BATTERI.x + s * 2.95, 0.95, BATTERI.z);
  const batteri = new THREE.Group();
  batteri.position.copy(BATTERI);
  gruppe.add(batteri);
  net(new THREE.CylinderGeometry(0.85, 0.85, 5.1, 48, 1, true).rotateZ(-Math.PI / 2), mat(0xffffff, 0.52, 0.12, { map: batteriTekstur() }), batteri, -0.1);
  net(new THREE.CylinderGeometry(0.83, 0.83, 5.08, 48).rotateZ(Math.PI / 2), stål, batteri, -0.1);
  net(new THREE.CylinderGeometry(0.3, 0.3, 0.36, 24).rotateZ(Math.PI / 2), stål, batteri, 2.62);

  // ---------- Afbryderen ----------
  net(new THREE.BoxGeometry(4.6, 0.36, 2.2), mørk, gruppe, 4, 0.18, KONTAKT[0].z);
  for (const [i, k] of KONTAKT.entries()) {
    for (const s of [-1, 1]) net(new THREE.BoxGeometry(0.42, 0.75, 0.1), kobber, gruppe, k.x, 0.7, k.z + s * 0.2);
    if (i === 0) net(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 16).rotateX(Math.PI / 2), stål, gruppe, k.x, k.y + 0.1, k.z);
  }
  const arm = new THREE.Group();
  arm.position.copy(KONTAKT[0]).setY(KONTAKT[0].y + 0.1);
  net(new THREE.BoxGeometry(3.1, 0.3, 0.14).translate(1.45, 0, 0), kobber, arm);
  net(new THREE.CylinderGeometry(0.24, 0.3, 1.2, 24).rotateZ(Math.PI / 2), mat(0xb3261e, 0.35, 0.05), arm, 3.5);
  net(new THREE.SphereGeometry(0.3, 24, 16), mat(0xb3261e, 0.35, 0.05), arm, 4.1);
  arm.rotation.z = ÅBEN;
  gruppe.add(arm);
  const gnist = glød(0xbfe4ff, 2.6, 0);
  gnist.position.copy(KONTAKT[1]).setY(KONTAKT[1].y + 0.25);
  gnist.renderOrder = 6;
  gruppe.add(gnist);

  // ---------- Ledningen og elektronerne (udseendet er Batteriets halvgennemsigtige ledning) ----------
  const ledningMat = new THREE.MeshStandardMaterial({ color: 0xe0803c, metalness: 0.45, roughness: 0.35, transparent: true, opacity: 0.42, depthWrite: false });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // Skæret om ledningen, mens der løber strøm: et rør, der er klarest på midten og toner helt ud mod kanten
  const skæreMat = new THREE.ShaderMaterial({
    uniforms: { uStyrke: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      varying float vMod;
      varying float vLangs;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vMod = dot(normalize(normalMatrix * normal), normalize(-p.xyz));
        vLangs = uv.y;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying float vMod;
      varying float vLangs;
      uniform float uStyrke;
      void main() {
        float k = pow(clamp(vMod, 0.0, 1.0), 3.5) * smoothstep(0.0, 0.08, vLangs) * smoothstep(1.0, 0.92, vLangs);
        gl_FragColor = vec4(vec3(0.16, 0.5, 1.0) * k * uStyrke, 1.0);
      }`,
  });
  const skær = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, STATIV_X * 2, 32, 1, true).rotateZ(Math.PI / 2), skæreMat);
  skær.renderOrder = 5;
  gruppe.add(skær);
  const veje = [null, null]; // fra batteriets venstre ende op gennem ledningen til afbryderen, og fra afbryderen til batteriets højre ende
  const rør = [null, null];
  let højde = NÅL.y + AFSTAND;
  function læg(nr, punkter, stykker) {
    veje[nr] = vej(punkter);
    const geo = new THREE.TubeGeometry(veje[nr], stykker, 0.2, 10, false);
    if (rør[nr]) {
      rør[nr].geometry.dispose();
      rør[nr].geometry = geo;
    } else {
      rør[nr] = net(geo, ledningMat, gruppe);
      rør[nr].renderOrder = 2;
    }
  }
  function lægLedning() {
    const h = højde;
    const op = (s) => [V(s * 8.7, 0.24, 1.6), V(s * 8.1, 0.24, Z + 0.35), V(s * 7.85, h, Z + 0.1), V(s * 7.2, h, Z)];
    const [a, b] = [op(-1), op(1).reverse()];
    læg(0, [V(BATTERI.x - 2.95, 0.95, BATTERI.z), V(-8.0, 0.24, BATTERI.z), ...a, ...b, V(8.0, 0.24, KONTAKT[1].z + 0.2), KONTAKT[1].clone().setX(KONTAKT[1].x + 0.2).setY(0.62)], LAV_KVALITET ? 180 : 260);
    for (const k of klemmer) k.position.y = h;
    skær.position.set(0, h, Z);
  }
  lægLedning();
  læg(1, [KONTAKT[0].clone().setX(KONTAKT[0].x - 0.2).setY(0.62), V(1.2, 0.24, KONTAKT[0].z), V(BATTERI.x + 2.95, 0.95, BATTERI.z)], 40);

  const antal = Math.ceil(64 / KÆDE);
  const elektroner = new THREE.InstancedMesh(new THREE.SphereGeometry(0.125, 12, 8), new THREE.MeshBasicMaterial({ color: 0x86ecff }), antal);
  elektroner.frustumCulled = false;
  gruppe.add(elektroner);
  const mE = new THREE.Matrix4();
  const pE = new THREE.Vector3();
  let kæde = 0;
  function stilElektroner(lukket) {
    const [a, b] = [veje[0].getLength(), veje[1].getLength()];
    const bro = KONTAKT[0].distanceTo(KONTAKT[1]);
    const hel = a + bro + b;
    const n = Math.min(antal, Math.round(hel / KÆDE));
    const d = hel / n;
    for (let i = 0; i < antal; i++) {
      const s = ((((i + kæde / KÆDE) % n) + n) % n) * d;
      let k = i < n ? 1 : 0;
      if (s < a) veje[0].getPointAt(s / a, pE);
      else if (s < a + bro) {
        pE.lerpVectors(KONTAKT[1], KONTAKT[0], (s - a) / bro).setY(KONTAKT[0].y + 0.32);
        if (!lukket) k = 0; // der er ingen elektroner i luften i en åben afbryder
      } else veje[1].getPointAt(Math.min(1, (s - a - bro) / b), pE);
      mE.makeScale(k, k, k).setPosition(pE);
      elektroner.setMatrixAt(i, mE);
    }
    elektroner.instanceMatrix.needsUpdate = true;
  }

  // ---------- Den gule ring (hvor man skal trykke eller tage fat) og de små nåle ----------
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  ring.renderOrder = 7;
  gruppe.add(ring);
  const felt = lavSmåNåle(gruppe, Z);

  // ---------- Tilstanden ----------
  const n = { v: 0, fart: 0 }; // nålen i kompasset
  const fri = { til: false, løft: 0, vinkel: -Math.PI / 2, a: 0, fart: 0 }; // nålen uden for kompasset: pladsen på ringen (vinklen) og dens egen retning a
  let tændt = false;
  let luk = 0; // 0 åben, 1 lukket
  let vendt = false; // plus til højre, når den er falsk
  let vend = 1; // 0-1 mens batteriet vender
  let vendFra = 0;
  let ampere = STRØM;
  let strømNu = 0;
  let ur = 0;
  let glimt = 0;
  let højdeMål = højde;
  let ringVed = null;
  let vedKlik = null;
  let stod = false; // skyggen er regnet, siden noget sidst flyttede sig
  const q1 = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const vT = new THREE.Vector3();
  const vU = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);

  const fortegn = () => (vendt ? -1 : 1);
  const strømMål = () => (tændt && luk >= 1 && vend >= 1 ? fortegn() * ampere : 0);
  const cm = () => højde - NÅL.y;
  const feltNu = () => feltVedNål({ strøm: strømNu, cm: cm() });

  function opdater(dt, kamera) {
    ur += dt;
    let rørt = false;
    // Afbryderen og batteriet
    const lukFør = luk;
    luk = THREE.MathUtils.clamp(luk + (tændt ? 1 : -1) * (dt / LUK_TID), 0, 1);
    if (luk !== lukFør) {
      arm.rotation.z = ÅBEN * (1 - luk * luk);
      rørt = true;
      if (luk === 1) {
        glimt = 1;
        vedKlik?.();
      }
    }
    glimt = Math.max(0, glimt - dt * 3.2);
    gnist.material.opacity = glimt * glimt * 0.95;
    if (vend < 1) {
      vend = Math.min(1, vend + dt / VEND_TID);
      batteri.rotation.y = vendFra + Math.PI * blød(vend);
      batteri.position.y = BATTERI.y + 2.1 * Math.sin(Math.PI * blød(vend));
      rørt = true;
      if (vend === 1 && tændt) glimt = 0.7;
    }
    // Strømmen er der næsten med det samme. Elektronerne skubbes frem som én lang række
    strømNu += (strømMål() - strømNu) * (1 - Math.exp(-dt / 0.05));
    if (Math.abs(strømMål() - strømNu) < 0.002) strømNu = strømMål();
    kæde += strømNu * FART * dt;
    stilElektroner(luk >= 1);
    const styrke = Math.min(1, Math.abs(strømNu) / STRØM);
    skæreMat.uniforms.uStyrke.value = 0.5 * styrke * (0.92 + 0.08 * Math.sin(ur * 5));
    // Ledningen glider op og ned i klemmerne
    if (Math.abs(højdeMål - højde) > 0.004) {
      højde += (højdeMål - højde) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(højdeMål - højde) <= 0.004) højde = højdeMål;
      lægLedning();
      rørt = true;
    }
    // Nålen
    const felt0 = feltNu();
    const stille = !fri.til && fri.løft === 0 && iRo(n, felt0);
    if (!stille) rørt = true;
    svingNål(n, felt0, dt);
    fri.løft = THREE.MathUtils.clamp(fri.løft + (fri.til ? 1 : -1) * (dt / LØFT_TID), 0, 1);
    q1.setFromAxisAngle(vT.set(0, 1, 0), -n.v);
    if (fri.løft > 0) {
      const mål = felt.retning(fri.vinkel, strømNu);
      if (mål !== null) {
        const w = 13;
        const s = Math.max(1, Math.ceil(dt / 0.01));
        for (let i = 0; i < s; i++) {
          fri.fart += (-w * w * Math.sin(fri.a - mål) - 2 * 5.2 * fri.fart) * (dt / s);
          fri.a += fri.fart * (dt / s);
        }
      }
      q2.setFromUnitVectors(X, vU.set(0, Math.sin(fri.a), Math.cos(fri.a)));
      const k = blød(fri.løft);
      nål.quaternion.slerpQuaternions(q1, q2, k);
      felt.plads(0, RING, fri.vinkel, højde, vT);
      nål.position.lerpVectors(NÅL, vT, k);
      nål.position.y += Math.sin(Math.PI * k) * 0.5;
      nål.scale.setScalar(1 - 0.42 * k);
    } else {
      nål.quaternion.copy(q1);
      nål.position.copy(NÅL);
      nål.scale.setScalar(1);
    }
    nålSkær.position.copy(nål.position);
    nålSkær.material.opacity = 0.13 * styrke;
    felt.opdater(dt, { strøm: strømNu, højde });
    // Ringen: ligger vandret om midten af det, man skal trykke på (lå den på bordet, så den ud til at stå under tingen), eller vender mod
    // kameraet om nålen
    const mat0 = ring.material;
    mat0.opacity += ((ringVed ? 0.7 + 0.3 * Math.sin(ur * 4.2) : 0) - mat0.opacity) * (1 - Math.exp(-dt / 0.12));
    if (ringVed) {
      const r = { afbryder: 2.75, batteri: 3.5, naal: 1.45 }[ringVed];
      ring.scale.setScalar(r * (1 + 0.04 * Math.sin(ur * 4.2)));
      if (ringVed === 'naal') {
        ring.position.copy(nål.position);
        ring.quaternion.copy(kamera.quaternion);
      } else {
        ring.position.set(ringVed === 'batteri' ? BATTERI.x : 4.4, 1.1, BATTERI.z);
        ring.rotation.set(-Math.PI / 2, 0, 0);
      }
    }
    if (rørt || !stod) lampe.nytSkygge();
    stod = !rørt;
    lampe.opdater(dt, 0);
  }

  return {
    gruppe, lampe, felt, opdater,
    vedKlik(f) { vedKlik = f; },
    tænd(til) { tændt = Boolean(til); },
    tændt: () => tændt,
    vendBatteri() {
      if (vend < 1) return;
      vendt = !vendt;
      vendFra = batteri.rotation.y;
      vend = 0;
    },
    vendt: () => vendt,
    vender: () => vend < 1,
    ampere(a) { ampere = a; },
    højde(cmOver, straks = false) {
      højdeMål = NÅL.y + THREE.MathUtils.clamp(cmOver, ...AFSTANDE);
      if (straks) {
        højde = højdeMål;
        lægLedning();
      }
    },
    cm,
    ring(ved) { ringVed = ved; },
    puf() { n.fart += (n.v > 0 ? -1 : 1) * 5.5; },
    // Nålen op af kompasset og hen på ringen om ledningen (trin 3) og tilbage igen
    frigør(til) {
      if (til && !fri.til) Object.assign(fri, { vinkel: -Math.PI / 2, a: felt.retning(-Math.PI / 2, fortegn()) ?? 0, fart: 0 });
      fri.til = til;
      glas.visible = !til;
      højdeMål = til ? FRI_HØJDE : NÅL.y + AFSTAND;
    },
    fri: () => fri.til,
    klar: () => fri.løft >= 1 && Math.abs(højdeMål - højde) < 0.01,
    flytNål(vinkel) { fri.vinkel = vinkel; },
    vinkel: () => fri.vinkel,
    ringPlads: (vinkel, v) => felt.plads(0, RING, vinkel, højde, v),
    // Stiller alt op uden at glide
    opstil({ til = false, omvendt = false } = {}) {
      tændt = til;
      luk = til ? 1 : 0;
      arm.rotation.z = til ? 0 : ÅBEN;
      vendt = omvendt;
      vend = 1;
      batteri.rotation.y = omvendt ? Math.PI : 0;
      batteri.position.y = BATTERI.y;
      ampere = STRØM;
      strømNu = strømMål();
      højdeMål = højde = NÅL.y + AFSTAND;
      lægLedning();
      Object.assign(fri, { til: false, løft: 0 });
      glas.visible = true;
      n.v = Math.atan2(feltNu().øst, feltNu().nord);
      n.fart = 0;
      felt.ryd();
      glimt = 0;
      stod = false;
    },
    punkt(id, v) {
      if (id === 'afbryder') return v.set(4.4, 1.0, KONTAKT[0].z);
      if (id === 'batteri') return v.copy(BATTERI);
      if (id === 'ledning') return v.set(4.2, højde, Z);
      if (id === 'nord') return v.set(3.2, 1.5, Z);
      return v.copy(nål.position);
    },
    spids: (v) => v.set(NÅL_L * nål.scale.x, 0, 0).applyQuaternion(nål.quaternion).add(nål.position),
    tilstand: () => ({ tændt, vendt, strøm: strømNu, ampere, cm: cm(), grader: (n.v * 180) / Math.PI, iRo: iRo(n, feltNu()), fri: fri.til, vinkel: fri.vinkel, kæde, små: felt.antal() }),
  };
}
