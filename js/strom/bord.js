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
import { vej, lavRejsning, lavGulRing } from './faelles.js';
import { lavKilde, BATTERI, KONTAKT } from './kilde.js';

const Z = -1; // ledningens og kompassets plads på bordet
export const NÅL = new THREE.Vector3(0, 1.25, Z); // nålens midte i kompasset
const NÅL_L = 2.6; // nålens halve længde
const STATIV_X = 7;
export const FRI_HØJDE = 5; // ledningens højde, når nålen er taget ud af kompasset (så er der plads til ringene under den)
// Ledningen på tværs (et tryk på stativet): Stativerne løftes og drejer en kvart omgang om kompasset, det højre frem mod kameraet. Så står
// de lidt andre steder, så det forreste står foran batteriet og afbryderen, og det bageste stadig er på bordet.
const TVÆRS = 88; // grader (næsten en kvart omgang: Præcis på tværs ville nålen kunne stå og balancere den forkerte vej)
const TVÆRS_X = { bag: 6.3, for: 9.2 };
const DREJ_TID = ROLIG ? 0.01 : 1.25;
const DREJ_LØFT = 3.2;
const KÆDE = 0.62; // cm mellem elektronerne
const FART = 1.5; // cm i sekundet pr. ampere (alt for hurtigt, "Ærligt talt")
const LØFT_TID = ROLIG ? 0.01 : 1.1;
const blød = (t) => t * t * (3 - 2 * t);
// Prøven med bordet fra Blender (?bord=blender, js/strom/bord-blender.js). Uden det hentes intet af det
const BLENDER = new URLSearchParams(location.search).get('bord') === 'blender';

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

export function lavNålebord() {
  const alt = new THREE.Group(); // pladen og lampen over bordet er der altid. Resten (gruppe) ryddes væk i turens trin 4 og 5
  const gruppe = new THREE.Group();
  alt.add(gruppe);
  const rejsning = lavRejsning(gruppe, true);
  const mat = (color, roughness = 0.6, metalness = 0, ekstra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...ekstra });
  const messing = mat(0xd2a24c, 0.27, 0.9);
  const stål = mat(0xcfd5df, 0.25, 0.9);
  function net(geo, materiale, forælder, x = 0, y = 0, z = 0, skygge = true) {
    const m = new THREE.Mesh(geo, materiale);
    m.position.set(x, y, z);
    m.castShadow = skygge;
    m.receiveShadow = true;
    forælder.add(m);
    return m;
  }
  const lampe = lavLampe(alt, { pos: [-8, 17, 9], mål: [0.4, 0, 0.8], styrke: 3.3, vinkel: 0.62, almindeligt: 0.38, mørkest: 0.3 });

  // ---------- Bordet og stativerne ----------
  const plade = net(new THREE.BoxGeometry(27, 0.7, 19), mat(0xffffff, 0.62, 0, { map: træTekstur() }), alt, 0, -0.35, 1, false);
  plade.name = 'bord';
  // Stativerne, ledningens skær og de små nåle drejer sammen om kompasset (rig), når ledningen lægges på tværs
  const rig = new THREE.Group();
  rig.position.z = Z;
  gruppe.add(rig);
  const indre = new THREE.Group();
  indre.position.z = -Z;
  rig.add(indre);
  const klemmer = [];
  const stativer = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * STATIV_X, 0, Z);
    indre.add(g);
    net(new THREE.CylinderGeometry(1.0, 1.15, 0.35, 40), messing, g, 0, 0.175, 0);
    net(new THREE.CylinderGeometry(0.17, 0.17, 6.7, 20), messing, g, 0, 3.4, -0.42);
    net(new THREE.SphereGeometry(0.3, 24, 16), messing, g, 0, 6.85, -0.42);
    const k = new THREE.Group();
    net(new THREE.BoxGeometry(0.5, 0.5, 0.95), messing, k, 0, 0, -0.2);
    net(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 20).rotateX(Math.PI / 2), stål, k, 0, 0, -1.05); // skruen, der holder klemmen
    g.add(k);
    klemmer.push(k);
    return g;
  });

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

  const førKilden = new Set(gruppe.children);
  const kilde = lavKilde(gruppe); // batteriet og afbryderen
  const kildensFaste = gruppe.children.filter((o) => o.isMesh && !førKilden.has(o)); // soklerne og kontakterne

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
  indre.add(skær);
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
  let drejK = 0; // 0: langs nålen, 1: på tværs
  let drejMål = 0;
  const L = THREE.MathUtils.lerp;
  const drejRad = () => (blød(drejK) * TVÆRS * Math.PI) / 180;
  // Et punkt på ledningen: x langs den fra kompassets midte og y over bordet
  const påLedning = (x, y, v = new THREE.Vector3()) => v.set(x * Math.cos(drejRad()), y + rig.position.y, Z + x * Math.sin(drejRad()));
  function lægLedning() {
    const h = højde;
    const k = blød(drejK);
    const [bag, frem] = [L(STATIV_X, TVÆRS_X.bag, k), L(STATIV_X, TVÆRS_X.for, k)];
    rig.position.y = DREJ_LØFT * Math.sin(Math.PI * k);
    rig.rotation.y = -drejRad();
    stativer[0].position.x = -bag;
    stativer[1].position.x = frem;
    const T = (a, b) => V(L(a[0], b[0], k), 0.24, L(a[1], b[1], k)); // et punkt på bordet, langs og på tværs
    læg(0, [
      V(BATTERI.x - 2.95, 0.95, BATTERI.z), V(-8.0, 0.24, BATTERI.z), T([-8.7, 1.6], [-8.4, -6.8]), T([-8.1, Z + 0.35], [-0.6, -8.1]),
      påLedning(-bag - 0.85, h), påLedning(-bag - 0.2, h), påLedning(frem + 0.2, h), påLedning(frem + 0.85, h),
      T([8.1, Z + 0.35], [0.7, 9.1]), T([8.7, 1.6], [6.6, 9.1]), T([8.0, KONTAKT[1].z + 0.2], [8.0, 6.4]), KONTAKT[1].clone().setX(KONTAKT[1].x + 0.2).setY(0.62),
    ], LAV_KVALITET ? 180 : 260);
    for (const m of klemmer) m.position.y = h;
    skær.position.set((frem - bag) / 2, h, Z);
    skær.scale.x = (frem + bag) / (2 * STATIV_X);
  }
  lægLedning();
  læg(1, [KONTAKT[0].clone().setX(KONTAKT[0].x - 0.2).setY(0.62), V(1.2, 0.24, KONTAKT[0].z), V(BATTERI.x + 2.95, 0.95, BATTERI.z)], 40);

  const antal = Math.ceil(76 / KÆDE);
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
  const ring = lavGulRing(gruppe);
  const felt = lavSmåNåle(indre, Z);

  // ---------- Tilstanden ----------
  const n = { v: 0, fart: 0 }; // nålen i kompasset
  const fri = { til: false, løft: 0, vinkel: -Math.PI / 2, a: 0, fart: 0 }; // nålen uden for kompasset: pladsen på ringen (vinklen) og dens egen retning a
  let ampere = STRØM;
  let strømNu = 0;
  let ur = 0;
  let højdeMål = højde;
  let ringVed = null;
  let stod = false; // skyggen er regnet, siden noget sidst flyttede sig
  const q1 = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const vT = new THREE.Vector3();
  const vU = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);

  const strømMål = () => kilde.retning() * ampere;
  const cm = () => højde - NÅL.y;
  const drejet = () => blød(drejK) * TVÆRS;
  const feltNu = () => feltVedNål({ strøm: strømNu, cm: cm(), drejet: drejet() });

  // Bordet fra Blender: De gamle former er skjult, mens det nye hentes, og kommer frem igen, hvis det ikke lykkes
  let pynt = null;
  if (BLENDER) {
    const { batteri, arm } = kilde.dele;
    const gamle = [plade, ...kildensFaste, ...[kompas, batteri, arm, nål, ...stativer, ...klemmer].flatMap((o) => o.children.filter((m) => m.isMesh))];
    for (const m of gamle) m.visible = false;
    import('./bord-blender.js')
      .then((m) => m.lavPynt({ gruppe, plade, kompas, glas, stativer, klemmer, batteri, arm, nål, ledning: ledningMat, faste: kildensFaste, lampe }))
      .then((p) => { pynt = p; glas.visible = !fri.til; }, (fejl) => {
        console.warn('Bordet fra Blender kunne ikke hentes:', fejl);
        for (const m of gamle) m.visible = true;
        glas.visible = !fri.til;
      })
      .finally(() => { stod = false; });
  }

  // flyttet: noget andet på bordet har flyttet sig (spolens magnet), så skyggen skal regnes igen
  function opdater(dt, kamera, flyttet = false) {
    ur += dt;
    let rørt = rejsning.opdater(dt) || flyttet;
    pynt?.opdater(dt, drejK);
    if (!gruppe.visible) {
      if (rørt || !stod) lampe.nytSkygge();
      stod = !rørt;
      lampe.opdater(dt, 0);
      return;
    }
    if (kilde.opdater(dt)) rørt = true;
    // Strømmen er der næsten med det samme. Elektronerne skubbes frem som én lang række
    strømNu += (strømMål() - strømNu) * (1 - Math.exp(-dt / 0.05));
    if (Math.abs(strømMål() - strømNu) < 0.002) strømNu = strømMål();
    kæde += strømNu * FART * dt;
    stilElektroner(kilde.lukket());
    const styrke = Math.min(1, Math.abs(strømNu) / STRØM);
    skæreMat.uniforms.uStyrke.value = 0.5 * styrke * (0.92 + 0.08 * Math.sin(ur * 5));
    // Ledningen glider op og ned i klemmerne, og stativerne løftes og drejer den på tværs
    const glider = Math.abs(højdeMål - højde) > 0.004;
    if (glider || drejK !== drejMål) {
      if (glider) højde += (højdeMål - højde) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(højdeMål - højde) <= 0.004) højde = højdeMål;
      drejK = THREE.MathUtils.clamp(drejK + Math.sign(drejMål - drejK) * (dt / DREJ_TID), Math.min(drejK, drejMål), Math.max(drejK, drejMål));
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
    ring.opdater(dt, ringVed && {
      r: { afbryder: 2.75, batteri: 3.5, naal: 1.45 }[ringVed],
      sted: ringVed === 'naal' ? nål.position : vU.set(ringVed === 'batteri' ? BATTERI.x : 4.4, 1.1, BATTERI.z),
      mod: ringVed === 'naal' ? kamera : null,
    });
    if (rørt || !stod) lampe.nytSkygge();
    stod = !rørt;
    lampe.opdater(dt, 0);
  }

  return {
    gruppe: alt, lampe, felt, opdater,
    vis(til, straks = false) { rejsning.sæt(til, straks); },
    vedKlik: kilde.vedKlik,
    tænd: kilde.tænd,
    tændt: kilde.tændt,
    vendBatteri: kilde.vend,
    vendt: kilde.vendt,
    vender: kilde.vender,
    // Ledningen på tværs af nålen, og langs den igen
    drejLedning() { if (drejK === drejMål) drejMål = 1 - drejMål; },
    påTværs: () => drejMål === 1,
    drejer: () => drejK !== drejMål,
    drejet,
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
      if (til && !fri.til) Object.assign(fri, { vinkel: -Math.PI / 2, a: felt.retning(-Math.PI / 2, kilde.fortegn()) ?? 0, fart: 0 });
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
      kilde.opstil({ til, omvendt });
      drejK = drejMål = 0;
      ampere = STRØM;
      strømNu = strømMål();
      højdeMål = højde = NÅL.y + AFSTAND;
      lægLedning();
      Object.assign(fri, { til: false, løft: 0 });
      glas.visible = true;
      n.v = Math.atan2(feltNu().øst, feltNu().nord);
      n.fart = 0;
      felt.ryd();
      stod = false;
    },
    punkt(id, v, bagest = false) {
      if (id === 'afbryder' || id === 'batteri') return kilde.punkt(id, v);
      if (id === 'ledning') return påLedning(bagest ? -5 : 4.2, højde, v);
      if (id === 'stativ') return påLedning(stativer[1].position.x, 1.2, v);
      if (id === 'nord') return v.set(3.2, 1.5, Z);
      return v.copy(nål.position);
    },
    blender: () => (pynt ? { lag: pynt.lag(), teksturer: pynt.teksturer } : null), // (til testen)
    spids: (v) => v.set(NÅL_L * nål.scale.x, 0, 0).applyQuaternion(nål.quaternion).add(nål.position),
    langs: (v) => v.set(Math.cos(drejRad()), 0, Math.sin(drejRad())), // ledningens retning
    tilstand: () => ({ tændt: kilde.tændt(), vendt: kilde.vendt(), drejet: drejet(), strøm: strømNu, ampere, cm: cm(), grader: (n.v * 180) / Math.PI, iRo: iRo(n, feltNu()), fri: fri.til, vinkel: fri.vinkel, kæde, små: felt.antal() }),
  };
}
