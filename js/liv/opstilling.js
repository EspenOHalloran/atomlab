// Millers forsøg som hel opstilling (scenen "Forsøget" i Begyndelsen, drejebogen i docs/drejebog-miller.md, PR 1): en lille kolbe med vand,
// der koger, et rør med damp op og ind i en stor kolbe med gnisten, køleren under den, bøjningen (U-røret) og tilbage til vandet.
// Alt er i centimeter i sin egen gruppe (S gør dem til enheder), med midten af den store kolbe som (0, 0): målt på Millers tegning fra 1954
// (Lazcano og Bada 2003, figur 1a) og kuglerne efter rumfanget (5 liter og 500 ml). Artiklen fra 1953 tegner gnisten i et kammer under
// kolben (Ærligt talt siger det). Glasset er en lille shader (kanten og et vindue, der spejler sig), så intet skal hentes.
// Rækkefølgen følger fysikken: Først stiger dampen (fronten), så drypper det fra køleren, og med gnisten følger de nye stoffer med ned.
// Alt bruger dt fra opdater (står stille under pause). Navnene i shaderkoden er ASCII.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAV_KVALITET, ROLIG, lavPrikTekstur } from '../scene3d.js';
import { VAND_FARVER, UGE_DAGE, ugeFarve } from '../data/liv/begyndelsen.js';

const R = 10.6; // den store kolbe: 5 liter er 21,2 cm bred
const r = 4.92; // den lille: 500 ml er 9,8 cm bred
export const S = 3 / R; // enheder pr. cm (den store kolbe får radius 3 som i scenen Kolben)
export const LILLE = [-18, -32.5];
const VAND_Y = -0.25; // 200 ml vand (Miller 1953) i en kugle med indre radius 4,7 cm: 4,45 cm højt
const RØR = 0.8; // rørenes ydre radius
export const BUND = -43; // bordpladens overside
export const GNIST = [0, 2.5]; // midt mellem spidserne
const GAB = 0.9; // halv afstand mellem spidserne (tegnet lidt større end i virkeligheden)
const MIDTE = [-7, -13.6]; // midt i opstillingen: den står midt i billedet

export const UGE_TID = 10; // sekunder for en hel uge
const RUNDE = 9; // sekunder for dampen fra vandet til køleren
const FORSPRING = 12; // sekunder, kredsløbet har kørt, når turens indgang begynder (dampen når køleren efter RUNDE)
const HURTIG = 3; // så meget hurtigere løber det hele, mens ugen spoles
const DAMP = LAV_KVALITET ? 80 : 150;
const DRÅBER = LAV_KVALITET ? 14 : 20;
const NYE = LAV_KVALITET ? 10 : 16; // nye stoffer på vej ned fra gnisten
const PRIKKER = LAV_KVALITET ? 18 : 30; // aminosyrerne i den lille kolbe
const BOBLER = 14;

const tV = new THREE.Vector3();
const tM = new THREE.Matrix4();
const tQ = new THREE.Quaternion();
const tS = new THREE.Vector3();
const tF = new THREE.Color();
const tF2 = new THREE.Color();
const NUL = new THREE.Matrix4().makeScale(0, 0, 0);
const klem = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const blød = (t) => { const k = klem(t); return k * k * (3 - 2 * k); };

// Fast tilfældighed (så scenen ser ens ud hver gang)
function lavTilfældig(frø) {
  let s = frø >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// En vej af lige stykker med runde hjørner: punkter [[x, y, radius i hjørnet]]
function lavVej(punkter) {
  const vej = new THREE.CurvePath();
  let fra = new THREE.Vector3(punkter[0][0], punkter[0][1], 0);
  for (let i = 1; i < punkter.length; i++) {
    const p = new THREE.Vector3(punkter[i][0], punkter[i][1], 0);
    const rund = punkter[i][2] ?? 0;
    if (i === punkter.length - 1 || !rund) {
      vej.add(new THREE.LineCurve3(fra, p));
      fra = p;
      continue;
    }
    const næste = new THREE.Vector3(punkter[i + 1][0], punkter[i + 1][1], 0);
    const ind = p.clone().add(fra.clone().sub(p).setLength(rund));
    const ud = p.clone().add(næste.sub(p).setLength(rund));
    vej.add(new THREE.LineCurve3(fra, ind));
    vej.add(new THREE.QuadraticBezierCurve3(ind, p, ud));
    fra = ud;
  }
  return vej;
}
// Vejens punkter i en tabel, så partiklerne kan slå op uden at regne (x og y, lige langt imellem)
const TABEL = 240;
function lavTabel(vej) {
  const t = new Float32Array((TABEL + 1) * 2);
  vej.getSpacedPoints(TABEL).forEach((p, i) => { t[i * 2] = p.x; t[i * 2 + 1] = p.y; });
  return (s, ud) => {
    const f = klem(s) * TABEL;
    const i = Math.min(TABEL - 1, Math.floor(f));
    const k = f - i;
    return ud.set(t[i * 2] + (t[i * 2 + 2] - t[i * 2]) * k, t[i * 2 + 1] + (t[i * 2 + 3] - t[i * 2 + 1]) * k, 0);
  };
}

// ---------- Glasset ----------
// Mørkt og klart i midten, lyst i kanten, og et vindue spejler sig. Gnisten og varmen lyser glasset op, der hvor de er
// rum: rummet, metallet også spejler (rummet() i js/blender/bagt.js), når bordet er fra Blender. Uden det er glasset som før
export function lavGlasMateriale(uniforms, rum = null) {
  const m = new THREE.ShaderMaterial({
    uniforms: rum ? { ...uniforms, envMap: { value: rum } } : uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      void main() {
        vec4 p = modelViewMatrix * vec4( position, 1.0 );
        vN = normalMatrix * normal;
        vV = - p.xyz;
        vP = position;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGnist;
      uniform float uVarme;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      ${rum ? 'uniform sampler2D envMap;\n#include <common>\n#include <cube_uv_reflection_fragment>' : ''}
      void main() {
        vec3 n = normalize( vN );
        vec3 v = normalize( vV );
        float kant = 1.0 - clamp( abs( dot( n, v ) ), 0.0, 1.0 );
        float skarp = pow( kant, 3.0 );
        vec3 s = reflect( - v, n );
        vec2 q = s.xy / ( 1.0 + max( s.z, 0.0 ) ) - vec2( - 0.4, 0.42 );
        float rude = smoothstep( 0.15, 0.12, abs( q.x ) ) * smoothstep( 0.2, 0.17, abs( q.y ) );
        rude *= smoothstep( 0.004, 0.018, abs( q.x ) ) * smoothstep( 0.004, 0.018, abs( q.y + 0.03 ) );
        vec2 g = vP.xy - vec2( ${GNIST[0].toFixed(1)}, ${GNIST[1].toFixed(1)} );
        float naer = uGnist / ( 1.0 + dot( g, g ) / 70.0 );
        float varm = uVarme * smoothstep( - 31.0, - 37.4, vP.y ) * smoothstep( - 11.0, - 14.0, vP.x );
        vec3 farve = vec3( 0.52, 0.66, 0.92 ) * ( 0.02 + 0.78 * skarp ) + vec3( 0.34, 0.4, 0.5 ) * rude;
        farve += vec3( 0.45, 0.6, 1.0 ) * naer * ( 0.05 + 0.55 * skarp ) + vec3( 1.0, 0.38, 0.1 ) * varm * ( 0.05 + 0.5 * kant );
        ${rum ? /* glsl */ `
        vec3 spejl = textureCubeUV( envMap, inverseTransformDirection( s, viewMatrix ), 0.06 ).rgb;
        farve += min( spejl, vec3( 1.2 ) ) * vec3( 0.80, 0.92, 1.10 ) * ( 0.035 + 0.30 * kant * kant );` : ''}
        gl_FragColor = vec4( farve, 0.03 + 0.4 * skarp + 0.12 * rude );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });  if (rum) m.envMap = rum; // (så shaderen får målene på rummets billede)
  return m;
}

// Omridset af en kolbe med hals foroven og forneden, drejet rundt (kun de halse, der har en radius)
function kolbeForm(radius, { top, topY, bund = 0, bundY = 0 }) {
  const p = [];
  const a0 = bund ? Math.asin(bund / radius) : 0;
  const a1 = Math.PI - Math.asin(top / radius);
  if (bund) p.push(new THREE.Vector2(bund, bundY));
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    p.push(new THREE.Vector2(Math.max(0.001, radius * Math.sin(a)), -radius * Math.cos(a)));
  }
  p.push(new THREE.Vector2(top, topY));
  return new THREE.LatheGeometry(p, LAV_KVALITET ? 40 : 56);
}
const rørForm = (vej, led, radius = RØR) => new THREE.TubeGeometry(vej, led, radius, LAV_KVALITET ? 10 : 14, false);
const ret = (x0, y0, x1, y1) => new THREE.LineCurve3(new THREE.Vector3(x0, y0, 0), new THREE.Vector3(x1, y1, 0));

function lavGlas(uniforms) {
  const f = [
    kolbeForm(R, { top: RØR + 0.1, topY: 11.8, bund: 1.5, bundY: -13.2 }),
    kolbeForm(r, { top: RØR + 0.1, topY: 6.2 }).translate(LILLE[0], LILLE[1], 0),
    // Dampens rør: op fra den lille kolbe, hen over og ned i den store
    rørForm(lavVej([[LILLE[0], LILLE[1] + 5.4], [LILLE[0], 14.4, 1.7], [0, 14.4, 1.7], [0, 10.6]]), LAV_KVALITET ? 110 : 160),
    // Køleren: røret, der går igennem, og kappen med to studser
    rørForm(lavVej([[0, -12.6], [0, -28, 2.6], [-4, -31.6, 1.4], [-4, -37.5, 1.3], [-10.5, -37.5, 1.3], [-10.5, -31, 1.3], [LILLE[0] + 4.6, -31]]), LAV_KVALITET ? 110 : 160),
    new THREE.LatheGeometry([[RØR, -24.6], [1.7, -24.4], [2.1, -23.9], [2.1, -15.1], [1.7, -14.6], [RØR, -14.4]].map(([x, y]) => new THREE.Vector2(x, y)), 28),
    rørForm(ret(2, -16.4, 4.6, -16.4), 2, 0.5),
    rørForm(ret(2, -22.6, 4.6, -22.6), 2, 0.5),
    // Hanen på røret til venstre og den lukkede stuts på den lille kolbe (Miller fyldte vandet i og smeltede den til)
    rørForm(lavVej([[LILLE[0] - 0.6, -9.4], [-20.8, -7.6, 1], [-25.6, -7.6]]), 24, 0.55),
    rørForm(ret(-21.4, -29, -24.8, -24.9), 4, 0.7),
    new THREE.SphereGeometry(0.7, 12, 8).translate(-24.8, -24.9, 0),
  ];
  // Muffer om elektroderne på kolbens skuldre
  for (const s of [-1, 1]) f.push(rørForm(ret(s * 5.7, 8.5, s * 7.4, 10.4), 2, 0.95));
  const samlet = mergeGeometries(f.map((g) => { g.deleteAttribute('uv'); return g; }));
  for (const g of f) g.dispose();
  const net = new THREE.Mesh(samlet, lavGlasMateriale(uniforms));
  net.renderOrder = 5;
  return net;
}

// ---------- Det, der bæres: pladen, varmen, stangen og elektroderne ----------
// Enkelt med vilje: Det er reserven for bordet, stativet og apparaterne fra Blender (js/liv/opstilling-blender.js, vises med ?miller=blender)
function lavHolder() {
  const holder = new THREE.Group();
  holder.name = 'holder';
  const net = (geo, mat, x, y, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    holder.add(m);
    return m;
  };
  const plade = new THREE.MeshStandardMaterial({ color: '#232c44', roughness: 0.55, metalness: 0.1 });
  const stål = new THREE.MeshStandardMaterial({ color: '#59637d', roughness: 0.6, metalness: 0.35 });
  net(new THREE.BoxGeometry(50, 1.4, 20), plade, -7, BUND - 0.7);
  const stang = net(new THREE.CylinderGeometry(0.45, 0.45, 58, 12), stål, -12.6, BUND + 29, -6);
  net(new THREE.CylinderGeometry(3.4, 3.8, 1, 24), stål, -12.6, BUND + 0.5, -6);
  // To arme fra stangen med en ring om glasset
  for (const [x, y, ring] of [[0, -12.2, 1.75], [LILLE[0], 5, 1.05]]) {
    const længde = Math.hypot(x - stang.position.x, 6) - ring;
    const arm = net(new THREE.CylinderGeometry(0.28, 0.28, længde, 8), stål, 0, 0);
    const retning = tV.set(x - stang.position.x, 0, 6).normalize();
    arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), retning);
    arm.position.set(stang.position.x, y, -6).addScaledVector(retning, længde / 2);
    net(new THREE.TorusGeometry(ring, 0.25, 8, 24), stål, x, y).rotation.x = Math.PI / 2;
  }
  // Varmen under den lille kolbe: en skål, der gløder i kanten
  const skål = new THREE.MeshStandardMaterial({ color: '#2c3246', roughness: 0.7 });
  const glødeMat = new THREE.MeshStandardMaterial({ color: '#3a3338', roughness: 0.6, emissive: '#ff5a1f', emissiveIntensity: 0 });
  net(new THREE.LatheGeometry([[0.001, 0], [4.6, 0], [5, 0.6], [5, 6], [4.7, 6.3]].map(([x, y]) => new THREE.Vector2(x, y)), 40), skål, LILLE[0], BUND);
  net(new THREE.TorusGeometry(4.45, 0.35, 10, 40), glødeMat, LILLE[0], BUND + 6.3).rotation.x = Math.PI / 2;
  // Hanen: en lille prop med et greb
  net(new THREE.CylinderGeometry(0.95, 0.7, 2.6, 14), stål, -23, -7.6);
  net(new THREE.CapsuleGeometry(0.35, 2.4, 4, 8), stål, -23, -5.9).rotation.z = Math.PI / 2;
  return { holder, glødeMat };
}

export function lavOpstilling() {
  const gruppe = new THREE.Group();
  const cm = new THREE.Group();
  cm.scale.setScalar(S);
  cm.position.set(-MIDTE[0] * S, -MIDTE[1] * S, 0);
  gruppe.add(cm);
  const tilf = lavTilfældig(1953);
  const uniforms = { uGnist: { value: 0 }, uVarme: { value: 0 } };
  const { holder, glødeMat } = lavHolder();
  const glas = lavGlas(uniforms);
  cm.add(holder, glas);

  // Elektroderne af wolfram: skråt ned gennem skuldrene
  const metal = new THREE.MeshStandardMaterial({ color: '#8e97ad', metalness: 0.35, roughness: 0.55 });
  for (const s of [-1, 1]) {
    const a = new THREE.Vector3(s * 9.2, 12.4, 0);
    const b = new THREE.Vector3(s * GAB, GNIST[1], 0);
    const stang = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, a.distanceTo(b), 10), metal);
    stang.position.copy(a).add(b).multiplyScalar(0.5);
    stang.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
    const kugle = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), metal);
    kugle.position.copy(b);
    cm.add(stang, kugle);
  }

  // Vandet i den lille kolbe (en kalot og en flade), i bøjningen og det kolde vand i kølerens kappe
  const vr = r - 0.2;
  const θ0 = Math.acos(VAND_Y / vr);
  const vandMat = new THREE.MeshStandardMaterial({ color: VAND_FARVER.miller[0], transparent: true, opacity: 0.72, roughness: 0.5, depthWrite: false });
  const vand = new THREE.Mesh(new THREE.SphereGeometry(vr, 36, 14, 0, Math.PI * 2, θ0, Math.PI - θ0), vandMat);
  const flade = new THREE.Mesh(new THREE.CircleGeometry(vr * Math.sin(θ0), 36), vandMat);
  flade.rotation.x = -Math.PI / 2;
  vand.position.set(LILLE[0], LILLE[1], 0);
  flade.position.set(LILLE[0], LILLE[1] + VAND_Y, 0);
  const koldtMat = new THREE.MeshStandardMaterial({ color: '#4f86dd', transparent: true, opacity: 0.42, roughness: 0.3, depthWrite: false });
  const bøjning = new THREE.Mesh(rørForm(lavVej([[-4, -32.4], [-4, -37.5, 1.3], [-10.5, -37.5, 1.3], [-10.5, -31.2, 1.3], [-13.6, -31.2]]), 60, RØR * 0.72), koldtMat);
  const kølevand = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 8.8, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#3f7be0', transparent: true, opacity: 0.26, roughness: 0.4, depthWrite: false }));
  kølevand.position.set(0, -19.5, 0);
  for (const m of [vand, flade, bøjning, kølevand]) m.renderOrder = 1;
  cm.add(vand, flade, bøjning, kølevand);

  // Bobler i det kogende vand
  const bobler = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: '#cfdcf6', transparent: true, opacity: 0.4, depthWrite: false }), BOBLER);
  const bobleData = Array.from({ length: BOBLER }, () => ({ x: (tilf() - 0.5) * 5.6, z: (tilf() - 0.5) * 4.6, t: tilf(), fart: 0.8 + tilf() * 0.9 }));
  bobler.renderOrder = 2;
  // Aminosyrerne: små prikker i vandet, flere jo mere farvet det er (som i scenen Kolben)
  const prikker = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8a95a', transparent: true, depthWrite: false }), PRIKKER);
  for (let i = 0; i < PRIKKER; i++) {
    do tV.set((tilf() - 0.5) * 2 * vr, -tilf() * vr, tilf() * vr);
    while (tV.length() > vr - 0.4 || tV.y > VAND_Y - 0.5);
    prikker.setMatrixAt(i, tM.makeTranslation(LILLE[0] + tV.x, LILLE[1] + tV.y, tV.z));
  }
  prikker.count = 0;
  prikker.renderOrder = 2;
  cm.add(bobler, prikker);

  // ---------- Dampen ----------
  // Turen fra vandet til køleren er 0-1: op gennem røret (til A), rundt i den store kolbe (til B) og ned i køleren
  const A = 0.52;
  const B = 0.88;
  const op = lavTabel(lavVej([[LILLE[0], LILLE[1] + 0.4], [LILLE[0], 14.4, 1.7], [0, 14.4, 1.7], [0, 9.8]]));
  const dampGeo = new THREE.BufferGeometry();
  const dampSted = new Float32Array(DAMP * 3);
  const dampLys = new Float32Array(DAMP * 3);
  dampGeo.setAttribute('position', new THREE.BufferAttribute(dampSted, 3));
  dampGeo.setAttribute('color', new THREE.BufferAttribute(dampLys, 3));
  dampGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(-9, -9, 0), 60);
  const damp = new THREE.Points(dampGeo, new THREE.PointsMaterial({ size: 1.25, map: lavPrikTekstur(true), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  damp.renderOrder = 3;
  cm.add(damp);
  const dampData = Array.from({ length: DAMP }, (_, i) => ({ t: (i + tilf()) / DAMP, x: tilf() * 2 - 1, z: tilf() * 2 - 1, sving: tilf() * 6, dyb: tilf() }));
  function tegnDamp(tid) {
    for (let i = 0; i < DAMP; i++) {
      const d = dampData[i];
      let lys = 0;
      if (d.t <= front && dampen > 0.01) {
        if (d.t < A) {
          op(d.t / A, tV);
          tV.x += d.x * 0.35;
          tV.y += d.z * 0.35;
          lys = klem(d.t / 0.03) * 0.3;
        } else if (d.t < B) {
          // I kolben breder den sig ud og driver ned mod halsen
          const u = (d.t - A) / (B - A);
          const bred = Math.sin(Math.PI * Math.min(1, u * 1.02)) * 7.2;
          tV.set((d.x + 0.25 * Math.sin(tid * 0.8 + d.sving)) * bred * 0.8, 9.8 - 21 * blød(u), d.z * bred * 0.7);
          lys = 0.24;
        } else {
          const u = (d.t - B) / (1 - B);
          tV.set(d.x * 0.35, -11.2 - u * (5 + d.dyb * 6), 0);
          lys = 0.4 * (1 - u);
        }
      }
      lys *= dampen;
      dampSted.set([tV.x, tV.y, tV.z], i * 3);
      dampLys[i * 3] = 0.5 * lys;
      dampLys[i * 3 + 1] = 0.58 * lys;
      dampLys[i * 3 + 2] = 0.72 * lys;
    }
    dampGeo.attributes.position.needsUpdate = dampGeo.attributes.color.needsUpdate = true;
  }

  // ---------- Dråberne ----------
  // De vokser på det kolde rør, løber ned til bøjningen og videre til den lille kolbe. Med gnisten er nogle af dem gyldne (nye stoffer)
  const ned = lavTabel(lavVej([[0, -16.5], [0, -28, 2.6], [-4, -31.6, 1.4], [-4, -37.5, 1.3], [-10.5, -37.5, 1.3], [-10.5, -31, 1.3], [-14.4, -31, 0.8], [-14.8, LILLE[1] - 0.2]]));
  const dråber = new THREE.InstancedMesh(new THREE.SphereGeometry(0.52, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, emissive: '#2b4f86', emissiveIntensity: 0.5 }), DRÅBER);
  const dråbeData = Array.from({ length: DRÅBER }, (_, i) => ({ t: -(i + tilf()) / DRÅBER, start: tilf() * 0.12, side: tilf() * 2 - 1, gylden: false }));
  const KLAR = new THREE.Color('#8fb9f5');
  const GYLDEN = new THREE.Color('#ffc861');
  for (let i = 0; i < DRÅBER; i++) dråber.setColorAt(i, KLAR);
  dråber.frustumCulled = bobler.frustumCulled = false;
  cm.add(dråber);
  // De nye stoffer på vej fra gnisten ned i køleren
  const nye = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd98a' }), NYE);
  const nyeData = Array.from({ length: NYE }, (_, i) => ({ t: -(i + tilf()) / NYE, x: tilf() * 2 - 1, z: tilf() * 2 - 1, sving: tilf() * 6 }));
  nye.frustumCulled = false;
  cm.add(nye);

  // ---------- Gnisten ----------
  // Et bånd i zigzag (linjer er kun 1 pixel brede) og et blødt lys om det
  const LED = 9;
  const båndGeo = new THREE.BufferGeometry();
  const båndSted = new Float32Array(LED * 2 * 3);
  båndGeo.setAttribute('position', new THREE.BufferAttribute(båndSted, 3));
  båndGeo.setIndex(Array.from({ length: LED - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const bånd = new THREE.Mesh(båndGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.5, 3.4), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  bånd.frustumCulled = false;
  const lysMat = new THREE.SpriteMaterial({ map: lavPrikTekstur(true), color: '#9cc0ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lys = new THREE.Sprite(lysMat);
  lys.position.set(GNIST[0], GNIST[1], 0.5);
  lys.scale.setScalar(13);
  bånd.renderOrder = lys.renderOrder = 4;
  cm.add(bånd, lys);
  // Varmens skær under den lille kolbe
  const varmLys = new THREE.Sprite(new THREE.SpriteMaterial({ map: lavPrikTekstur(true), color: '#ff7a35', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  varmLys.position.set(LILLE[0], BUND + 5.2, 5.5);
  varmLys.scale.set(17, 8, 1);
  varmLys.renderOrder = 4;
  cm.add(varmLys);
  function zigzag() {
    for (let i = 0; i < LED; i++) {
      const s = i / (LED - 1);
      const ro = i === 0 || i === LED - 1 ? 0 : 1;
      const x = -GAB + s * GAB * 2;
      const y = GNIST[1] + ro * ((Math.random() - 0.5) * 1.1 + 0.35 * Math.sin(Math.PI * s));
      båndSted.set([x, y + 0.13, 0.3, x, y - 0.13, 0.3], i * 6);
    }
    båndGeo.attributes.position.needsUpdate = true;
  }
  zigzag();

  // ---------- Tilstanden ----------
  let varme = false;
  let gnist = false;
  let skjulNye = false; // turens indgang: de nye stoffer ses ikke, for de er svaret på gættet i trin 1
  let dag = 0; // 0-7
  let gnistDage = 0; // så mange af dagene var gnisten tændt
  let spoler = false;
  let tempo = 1;
  let dampen = 0; // 0-1: så meget damp er der
  let front = 0; // så langt er dampen nået på sin første tur (1: køleren)
  let glød = 0; // varmens glød
  let farve = 0; // den viste farve (0-1)
  let blink = 0; // sekunder, gnisten lyser endnu
  let pause = 0; // sekunder til den næste gnist
  let lysstyrke = 0;
  let ur = 0;
  let nåetNed = 0; // dråber, der er nået tilbage i den lille kolbe

  function tegnVand() {
    const [a, b, c] = VAND_FARVER.miller;
    if (farve < 0.5) tF.set(a).lerp(tF2.set(b), farve * 2);
    else tF.set(b).lerp(tF2.set(c), (farve - 0.5) * 2);
    vandMat.color.copy(tF).multiplyScalar(1 - 0.5 * klem((farve - 0.5) * 2)); // (mørkere end i Kolben: her er vandet uklart)
    vandMat.opacity = 0.66 + farve * 0.26; // (uklart efter en uge: "deep red and turbid")
    prikker.count = Math.round(PRIKKER * klem((farve - 0.3) / 0.7));
  }

  function opdater(dt, tid) {
    ur += dt;
    if (spoler) {
      const skridt = Math.min(UGE_DAGE - dag, (dt * UGE_DAGE) / UGE_TID);
      dag += skridt;
      if (gnist) gnistDage += skridt;
      if (dag >= UGE_DAGE - 1e-6) {
        dag = UGE_DAGE;
        if (gnistDage > UGE_DAGE - 1e-3) gnistDage = UGE_DAGE;
        spoler = false;
      }
    }
    tempo += ((spoler ? HURTIG : 1) - tempo) * Math.min(1, dt * 3);
    const d = dt * tempo;

    // Varmen, boblerne og dampen
    glød += ((varme ? 1 : 0) - glød) * Math.min(1, dt * 2.5);
    glødeMat.emissiveIntensity = glød * 1.1;
    varmLys.material.opacity = glød * 0.3;
    uniforms.uVarme.value = glød;
    if (varme) {
      front = Math.min(2, front + d / RUNDE);
      dampen += (1 - dampen) * Math.min(1, dt * 2.5);
    } else {
      dampen += (0 - dampen) * Math.min(1, dt * 1.6);
      if (dampen < 0.02) front = dampen = 0;
    }
    for (const x of dampData) x.t = (x.t + d / RUNDE) % 1;
    tegnDamp(tid);
    for (let i = 0; i < BOBLER; i++) {
      const b = bobleData[i];
      b.t = (b.t + dt * b.fart) % 1;
      const bund = -Math.sqrt(Math.max(0, (vr - 0.5) ** 2 - b.x * b.x - b.z * b.z));
      const str = glød < 0.3 ? 0 : (0.5 + 0.6 * b.t) * blød((glød - 0.3) / 0.6);
      bobler.setMatrixAt(i, tM.compose(tV.set(LILLE[0] + b.x + Math.sin(tid * 3 + b.t * 9) * 0.15, LILLE[1] + bund + (VAND_Y - bund) * b.t, b.z), tQ, tS.setScalar(Math.max(str, 1e-4))));
    }
    bobler.instanceMatrix.needsUpdate = true;

    // Dråberne kommer, når dampen har nået køleren
    const regner = front >= 1 && dampen > 0.05;
    for (let i = 0; i < DRÅBER; i++) {
      const x = dråbeData[i];
      if (!regner) {
        if (x.t >= 0) x.t = -(i + 0.5) / DRÅBER;
        dråber.setMatrixAt(i, NUL);
        continue;
      }
      const før = x.t;
      x.t += d / 6.5;
      if (x.t < 0) { dråber.setMatrixAt(i, NUL); continue; }
      if (før < 0) {
        x.gylden = gnist && !skjulNye && i % 2 === 0;
        dråber.setColorAt(i, x.gylden ? GYLDEN : KLAR);
        dråber.instanceColor.needsUpdate = true;
      }
      if (x.t >= 1) {
        nåetNed++;
        x.t -= 1.0001;
        dråber.setMatrixAt(i, NUL);
        continue;
      }
      // Hænger og vokser først, og løber så ned
      const vokser = klem(x.t / 0.1);
      const s = x.start + (1 - x.start) * (x.t < 0.1 ? 0 : (x.t - 0.1) / 0.9);
      ned(s, tV);
      if (s < 0.3) tV.x += x.side * 0.3 * (1 - s / 0.3);
      dråber.setMatrixAt(i, tM.compose(tV, tQ, tS.setScalar(Math.max(1e-4, vokser * dampen))));
    }
    dråber.instanceMatrix.needsUpdate = true;

    // De nye stoffer drysser fra gnisten ned mod køleren
    for (let i = 0; i < NYE; i++) {
      const x = nyeData[i];
      if (x.t < 0 && !(gnist && !skjulNye && dampen > 0.5 && front > A)) { nye.setMatrixAt(i, NUL); continue; }
      x.t += d / 5;
      if (x.t >= 1) x.t = -0.05 - 0.3 * ((i * 7) % 5) / 5;
      if (x.t < 0) { nye.setMatrixAt(i, NUL); continue; }
      const u = x.t;
      const bred = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 4.2 * (u > 0.87 ? 0 : 1);
      tV.set((x.x + 0.3 * Math.sin(ur * 1.1 + x.sving)) * bred, GNIST[1] - 0.4 - 18.5 * u * (0.55 + 0.45 * u), x.z * bred);
      if (tV.y < -10) tV.x *= 0.12;
      nye.setMatrixAt(i, tM.compose(tV, tQ, tS.setScalar(Math.max(1e-4, blød(u / 0.12) * blød((1 - u) / 0.1)))));
    }
    nye.instanceMatrix.needsUpdate = true;

    // Gnisten: korte spring igen og igen. Med "reducer bevægelse" et roligt lys uden blink
    if (gnist && ROLIG) lysstyrke += (0.55 - lysstyrke) * Math.min(1, dt * 4);
    else {
      if (gnist) {
        pause -= dt;
        if (pause <= 0) {
          blink = 0.16;
          pause = 0.38 + Math.random() * 0.45;
          zigzag();
        }
      }
      if (blink > 0) {
        blink -= dt;
        if (Math.random() < 0.4) zigzag();
      }
      const til = blink > 0 ? 1 : gnist ? 0.16 : 0;
      lysstyrke += (til - lysstyrke) * Math.min(1, dt * (til > lysstyrke ? 40 : 9));
    }
    bånd.visible = lysstyrke > 0.25;
    bånd.material.opacity = klem(lysstyrke * 1.4);
    lys.visible = lysstyrke > 0.01;
    lysMat.opacity = lysstyrke * 0.75;
    uniforms.uGnist.value = lysstyrke;

    // Vandets farve følger dagene med gnist
    const mål = ugeFarve(gnistDage);
    if (Math.abs(mål - farve) > 0.0005) {
      farve += (mål - farve) * Math.min(1, dt * (ROLIG ? 20 : 4));
      if (Math.abs(mål - farve) < 0.002) farve = mål;
      tegnVand();
    }
  }

  function forfra() {
    dag = gnistDage = farve = 0;
    spoler = false;
    nåetNed = 0;
    tegnVand();
  }
  tegnVand();

  // Steder i scenen (cm): hvor skiltene peger hen, og hvilken side teksten står på (1: til højre for punktet)
  const SKILTE = { lyn: [9.4, 12.2, 1], luft: [10.4, -2.5, 1], regn: [5.2, -19.5, 1], hav: [-23.4, -33, -1] };

  return {
    gruppe,
    opdater,
    // Til js/liv/opstilling-blender.js, som bytter holder ud med bordet, stativet og apparaterne fra Blender
    dele: { gruppe, cm, holder, glas, varmLys, uniforms },
    // Mens modellen hentes, står der ingenting
    vis(til) { cm.visible = til; },
    synlig: () => gruppe.visible && cm.visible,
    kasse: [6.4, 8.3],
    // Lave skærme: glasset fylder højden, og pladen må gå lidt ud over kanten
    kasseLav: [6.2, 7.8],
    sætVarme(til) { varme = Boolean(til); },
    sætGnist(til) { gnist = Boolean(til); },
    // Spoler en uge frem. Er ugen gået, begynder den forfra med klart vand. Varmen tændes, hvis den er slukket
    spolUge() {
      if (spoler) return;
      if (dag > 0) forfra();
      varme = true;
      spoler = true;
    },
    forfra,
    nulstil() {
      forfra();
      varme = gnist = skjulNye = false;
      dampen = front = glød = lysstyrke = blink = 0;
      nyeData.forEach((x, i) => { x.t = -(i + 0.5) / NYE; });
      dråbeData.forEach((x, i) => { x.t = -(i + 0.5) / DRÅBER; x.gylden = false; });
    },
    // Indgangen i turens trin 1 (js/begyndelsen.js): Varmen og gnisten er tændt, og kredsløbet har allerede kørt et stykke tid, så dampen og
    // de første dråber er på vej rundt, når man ser det. Vandet er klart, for der er ikke gået nogen dage, og de nye stoffer ses ikke (skjulNye)
    iGang() {
      this.nulstil();
      varme = gnist = skjulNye = true;
      for (let t = 0; t < FORSPRING; t += 0.05) opdater(0.05, t);
    },
    // Midten af den store kolbe i scenens koordinater (gruppen står i midten af scenen)
    kolbeMidte: [-MIDTE[0] * S, -MIDTE[1] * S, 0],
    tilstand: () => ({ varme, gnist, dag, gnistDage, spoler, farve, front, dampen, nåetNed, nye: nyeData.filter((x) => x.t >= 0).length, gyldne: dråbeData.filter((x) => x.t >= 0 && x.gylden).length, prikker: prikker.count, lysstyrke, tempo,
      dråber: dråbeData.filter((x) => x.t >= 0).length, dampVist: dampData.filter((x) => x.t <= front && dampen > 0.05).length }),
    spoler: () => spoler,
    dag: () => dag,
    skilte: Object.keys(SKILTE),
    side: (id) => SKILTE[id][2],
    punkt: (id, ud) => cm.localToWorld(ud.set(SKILTE[id][0], SKILTE[id][1], 0)),
    sted: (x, y, z) => cm.localToWorld(tV.set(x, y, z)).toArray(),
    // Den glasdel, strålen rammer: 'hav', 'luft', 'lyn', 'regn' eller null. Alt glas står i planen z = 0
    delVed(stråle) {
      const k = -stråle.origin.z / stråle.direction.z;
      if (!(k > 0)) return null;
      tV.copy(stråle.direction).multiplyScalar(k).add(stråle.origin);
      cm.worldToLocal(tV);
      const { x, y } = tV;
      if (Math.hypot(x - GNIST[0], y - GNIST[1]) < 2.6) return 'lyn';
      if (y > GNIST[1] && y < 13.5 && Math.abs(Math.abs(x) - (GAB + ((y - GNIST[1]) / 9.9) * (9.2 - GAB))) < 1.6) return 'lyn';
      if (Math.hypot(x, y) < R + 0.6) return 'luft';
      if (Math.hypot(x - LILLE[0], y - LILLE[1]) < r + 1.4 || (Math.abs(x - LILLE[0]) < 2.2 && y > LILLE[1] && y < 16) || (y > 12.4 && y < 16.4 && x > LILLE[0] && x < 2)) return 'hav';
      if (Math.abs(x) < 4.8 && y < -R && y > -28) return 'regn';
      if (x > -13.5 && x < 2 && y <= -28 && y > -40) return 'regn';
      return null;
    },
  };
}
