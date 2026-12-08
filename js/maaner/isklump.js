// Isklumpen på Titan (spor Måner L4, docs/drejebog-maaner-landing.md afsnit 6, trin 6): Et tryk på søen kaster en klump
// vandis (20 cm) i en langsom bue (tyngden er ca. 1/7 af Jordens, og luften er ca. 4 gange så tæt, så den bremser),
// den plasker (dråberne flyver højt og falder langsomt, og ringene på søen breder sig langsomt), og den synker. En lille
// rund lup viser et snit ned i søen, så man ser klumpen synke mod bunden (som lupen i "Under isen", js/maaner/snit.js).
// Tallene står i js/data/maaner/titan.js (KLUMP: synkefarten regnet af opdriften og modstanden). Kastet regnes i meter
// og vises i verden (1 enhed = 1 km).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { TITAN, KLUMP } from '../data/maaner/titan.js';
import { LUFT_GLSL } from './titanverden.js';

const KM = 0.001;
const DRÅBER = LAV_KVALITET ? 40 : 70;
const VINKEL = 38 * Math.PI / 180; // kastets vinkel over vandret

// Klumpen: lys, lidt blålig is i disens lys, og under overfladen svagere og brunere jo dybere (metan er klar, men lidt brun)
const KLUMP_VERTEX = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 v = modelMatrix * vec4(position, 1.0);
    vV = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;
const KLUMP_FRAGMENT = /* glsl */ `
  ${LUFT_GLSL}
  uniform float uDyb;   // m under overfladen (0 i luften)
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec3 n = normalize(vN);
    vec3 V = normalize(cameraPosition - vV);
    vec3 op = vec3(0.0, 1.0, 0.0);
    float lys = dagslys(op) * uLys * (0.62 * (0.55 + 0.45 * n.y) + 0.42 * max(dot(n, normalize(uSol + vec3(0.0, 1.3, 0.0))), 0.0));
    vec3 c = vec3(0.62, 0.6, 0.58) * lys;
    float F = 0.04 + 0.5 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
    c += disLys(reflect(-V, n), op, 0.0) * F;
    float T = exp(-uDyb * 0.9);
    c = c * T + vec3(0.012, 0.0075, 0.0035) * uLys * (1.0 - T);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
// Dråberne fra plasket: små lyse prikker, der spejler disen
const DRÅBE_VERTEX = /* glsl */ `
  attribute float liv;
  uniform float uPx;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(0.0025 / max(-mv.z, 1e-5) * uPx, 1.0, 4.0);
    vA = liv;
    gl_Position = projectionMatrix * mv;
  }`;
const DRÅBE_FRAGMENT = /* glsl */ `
  ${LUFT_GLSL}
  varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = (1.0 - smoothstep(0.4, 1.0, r)) * vA * 0.8;
    // (dråber af metan: klare, så de spejler disen og er kun lidt lysere end den)
    vec3 c = vec3(0.30, 0.15, 0.055) * uLys * dagslys(vec3(0.0, 1.0, 0.0)) * (1.0 + 0.6 * (1.0 - r));
    gl_FragColor = vec4(c * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// Banen for et kast (m): fra start (x, y, z) mod målet på søen (y = vandets højde) med farten v under VINKEL, med
// tyngden og luftens modstand. Giver punkterne hver 1/60 s, indtil klumpen rammer søen.
function bane(start, mål, v) {
  const dx = mål.x - start.x, dz = mål.z - start.z;
  const L = Math.hypot(dx, dz) || 1;
  const ux = dx / L, uz = dz / L;
  let x = 0, y = start.y, vx = v * Math.cos(VINKEL), vy = v * Math.sin(VINKEL);
  const ud = [];
  const dt = 1 / 60;
  for (let i = 0; i < 60 * 30; i++) {
    ud.push([start.x + ux * x, y, start.z + uz * x]);
    const fart = Math.hypot(vx, vy);
    vx -= KLUMP.luft * fart * vx * dt;
    vy -= (TITAN.g + KLUMP.luft * fart * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    if (y <= mål.y && vy < 0) { ud.push([start.x + ux * x, mål.y, start.z + uz * x]); break; }
  }
  return { punkter: ud, længde: x };
}
// Farten, der rammer målet (halvering)
function farten(start, mål) {
  const L = Math.hypot(mål.x - start.x, mål.z - start.z);
  let lo = 0.5, hi = 40;
  for (let i = 0; i < 24; i++) {
    const v = (lo + hi) / 2;
    if (bane(start, mål, v).længde < L) lo = v; else hi = v;
  }
  return (lo + hi) / 2;
}

// forælder: elementet over 3D-billedet (lupen lægges i det). lu: disens fælles uniforms (titanverden.luft). tekst:
// TEKST_TITAN (lupens overskrift, "Isen synker" og dybden). vedPlask(x, z) og vedBund(): kaldes, når klumpen rammer søen
// og når den ligger på bunden.
export function lavIsklump({ forælder, lu, tekst, vedPlask, vedBund }) {
  const gruppe = new THREE.Group();
  // Klumpen: en lidt skæv, kantet sten af is (20 cm)
  const geo = new THREE.IcosahedronGeometry(KLUMP.r * KM, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const f = 0.82 + 0.3 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
    pos.setXYZ(i, pos.getX(i) * f * 1.15, pos.getY(i) * f * 0.85, pos.getZ(i) * f);
  }
  geo.computeVertexNormals();
  const ku = { uSol: lu.uSol, uLys: lu.uLys, uDyb: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: ku, vertexShader: KLUMP_VERTEX, fragmentShader: KLUMP_FRAGMENT });
  const klump = new THREE.Mesh(geo, mat);
  klump.visible = false;
  klump.frustumCulled = false;
  gruppe.add(klump);
  // Dråberne
  const dGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(DRÅBER * 3);
  const dLiv = new Float32Array(DRÅBER);
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('liv', new THREE.BufferAttribute(dLiv, 1));
  const du = { uSol: lu.uSol, uLys: lu.uLys, uPx: { value: 800 } };
  const dMat = new THREE.ShaderMaterial({
    uniforms: du, vertexShader: DRÅBE_VERTEX, fragmentShader: DRÅBE_FRAGMENT, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const dråber = new THREE.Points(dGeo, dMat);
  dråber.frustumCulled = false;
  dråber.visible = false;
  gruppe.add(dråber);
  const dV = new Float32Array(DRÅBER * 3); // m/s

  // ---------- Lupen ----------
  const lupe = document.createElement('figure');
  lupe.className = 'maane-lupe';
  lupe.hidden = true;
  lupe.setAttribute('role', 'img');
  const lærred = document.createElement('canvas');
  const navn = document.createElement('figcaption');
  navn.textContent = tekst.lupe;
  lupe.append(lærred, navn);
  forælder.append(lupe);
  // (størrelsen står også her, så lupen aldrig bliver kæmpestor med et gammelt style.css, rodårsagen 7. december 2026)
  lupe.style.cssText = 'position:absolute;max-width:170px';
  lærred.style.width = '100%';

  let fase = 'klar'; // 'klar', 'luft' (i buen), 'synker', 'bund'
  let t = 0;
  let sti = null, i = 0;
  let dybde = 2; // m, der hvor klumpen rammer
  let under = 0; // m under overfladen
  let bundT = 0;
  let plaskT = -1;
  let start = null;
  const mål = new THREE.Vector3();
  const bobler = [];
  let drej = new THREE.Vector3();

  function kast(fra, til, dyb) {
    // fra og til: verden (km). dyb: søens dybde ved målet (m)
    start = { x: fra.x / KM, y: fra.y / KM, z: fra.z / KM };
    mål.set(til.x / KM, til.y / KM, til.z / KM);
    dybde = Math.max(0.6, dyb);
    sti = bane(start, mål, farten(start, mål)).punkter;
    i = 0;
    t = 0;
    under = 0;
    fase = ROLIG ? 'synker' : 'luft';
    klump.visible = true;
    drej.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize();
    lupe.hidden = true;
    if (ROLIG) plask();
  }
  function plask() {
    fase = 'synker';
    plaskT = 0;
    under = 0;
    lupe.hidden = false;
    lupe.setAttribute('aria-label', `${tekst.lupe}: isklumpen synker ${tekst.dybde(dybde)} ned til bunden`);
    // Dråberne: op og ud fra plasket (2-3,5 m/s op, ud til siden), de falder langsomt (tyngden og luften)
    for (let k = 0; k < DRÅBER; k++) {
      // (en krone: de fleste dråber flyver skråt ud til siden, nogle få lige op)
      const a = Math.random() * Math.PI * 2, op = Math.random() < 0.2, ud = op ? Math.random() * 0.3 : 0.5 + Math.random() * 1.1;
      dV[k * 3] = Math.cos(a) * ud;
      dV[k * 3 + 1] = op ? 2.2 + Math.random() * 1.2 : 1.0 + Math.random() * 1.4;
      dV[k * 3 + 2] = Math.sin(a) * ud;
      dPos[k * 3] = mål.x * KM;
      dPos[k * 3 + 1] = mål.y * KM;
      dPos[k * 3 + 2] = mål.z * KM;
      dLiv[k] = 1;
    }
    dGeo.attributes.position.needsUpdate = true;
    dGeo.attributes.liv.needsUpdate = true;
    dråber.visible = !ROLIG;
    vedPlask?.(mål.x, mål.z);
  }

  function opdater(dt, kamera, renderer) {
    t += dt;
    du.uPx.value = renderer.domElement.height / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * kamera.zoom;
    if (plaskT >= 0) plaskT += dt;
    if (fase === 'luft') {
      i = Math.min(sti.length - 1, Math.floor(t * 60));
      const [x, y, z] = sti[i];
      klump.position.set(x * KM, y * KM, z * KM);
      klump.rotateOnAxis(drej, dt * 2.4);
      ku.uDyb.value = 0;
      if (i >= sti.length - 1) plask();
    } else if (fase === 'synker') {
      // Klumpen synker med en jævn fart og tumler lidt (opdrift og modstand i metanen, KLUMP.synk)
      under = Math.min(dybde - KLUMP.r * 0.8, under + KLUMP.synk * dt * Math.min(1, plaskT * 2.5));
      klump.position.set(mål.x * KM, (mål.y - under) * KM, mål.z * KM);
      klump.rotateOnAxis(drej, dt * 0.7);
      ku.uDyb.value = under;
      if (Math.random() < dt * 3) bobler.push({ x: (Math.random() - 0.5) * 0.12, y: under, t: 0 });
      if (under >= dybde - KLUMP.r * 0.8 - 1e-3) { fase = 'bund'; bundT = 0; vedBund?.(); }
    } else if (fase === 'bund') {
      bundT += dt;
    }
    // Dråberne (m/s, tyngden og luftens modstand: små dråber falder højst ca. 1,5 m/s)
    if (dråber.visible) {
      let nogen = false;
      for (let k = 0; k < DRÅBER; k++) {
        if (dLiv[k] <= 0) continue;
        const vy = dV[k * 3 + 1];
        dV[k * 3 + 1] = vy - (TITAN.g + 0.9 * vy * Math.abs(vy) * 0.5) * dt;
        dV[k * 3] *= 1 - 0.45 * dt;
        dV[k * 3 + 2] *= 1 - 0.45 * dt;
        dPos[k * 3] += dV[k * 3] * dt * KM;
        dPos[k * 3 + 1] += dV[k * 3 + 1] * dt * KM;
        dPos[k * 3 + 2] += dV[k * 3 + 2] * dt * KM;
        if (dPos[k * 3 + 1] <= mål.y * KM && dV[k * 3 + 1] < 0) dLiv[k] = 0;
        else nogen = true;
      }
      dGeo.attributes.position.needsUpdate = true;
      dGeo.attributes.liv.needsUpdate = true;
      if (!nogen) dråber.visible = false;
    }
    if (!lupe.hidden) tegnLupe(dt);
  }

  // ---------- Lupen: et snit ned i søen ved plasket ----------
  function tegnLupe(dt) {
    const W = lupe.clientWidth || 150;
    const pr = Math.min(2, devicePixelRatio || 1);
    if (lærred.width !== Math.round(W * pr)) { lærred.width = lærred.height = Math.round(W * pr); }
    const c = lærred.getContext('2d');
    const S = lærred.width;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, S, S);
    c.save();
    c.beginPath();
    c.arc(S / 2, S / 2, S / 2 - 1, 0, Math.PI * 2);
    c.clip();
    // Højden i lupen: fra 0,5 m over overfladen til lidt under bunden
    const top = -0.55, bund = dybde + 0.35;
    const yAf = (m) => ((m - top) / (bund - top)) * S;
    const yo = yAf(0), yb = yAf(dybde);
    // Luften (disen) og søen (mørkere nedad) og bunden
    let g = c.createLinearGradient(0, 0, 0, yo);
    g.addColorStop(0, '#c98a4c');
    g.addColorStop(1, '#e0a462');
    c.fillStyle = g;
    c.fillRect(0, 0, S, yo);
    g = c.createLinearGradient(0, yo, 0, yb);
    g.addColorStop(0, '#5a3a20');
    g.addColorStop(1, '#2a1a0e');
    c.fillStyle = g;
    c.fillRect(0, yo, S, yb - yo);
    c.fillStyle = '#4a3220';
    c.fillRect(0, yb, S, S - yb);
    // Små sten på bunden
    c.fillStyle = '#7a5a3c';
    for (let k = 0; k < 9; k++) {
      const x = ((k * 37) % 100) / 100 * S, r = S * (0.012 + ((k * 13) % 7) * 0.003);
      c.beginPath(); c.ellipse(x, yb + r * 0.4, r * 1.4, r, 0, 0, Math.PI * 2); c.fill();
    }
    // Overfladen med ringe fra plasket
    c.strokeStyle = 'rgba(255, 220, 170, 0.85)';
    c.lineWidth = Math.max(1, S * 0.012);
    c.beginPath();
    for (let x = 0; x <= S; x += 2) {
      const r = Math.abs(x - S / 2) / S * 3;
      const bølge = Math.sin(r * 12 - plaskT * 6) * Math.exp(-plaskT * 0.6) * Math.exp(-r * 0.8) * S * 0.02;
      if (x === 0) c.moveTo(x, yo + bølge); else c.lineTo(x, yo + bølge);
    }
    c.stroke();
    // Boblerne stiger op fra klumpen
    c.fillStyle = 'rgba(255, 235, 200, 0.7)';
    for (let k = bobler.length - 1; k >= 0; k--) {
      const b = bobler[k];
      b.t += dt;
      b.y -= dt * 0.35;
      if (b.y <= 0) { bobler.splice(k, 1); continue; }
      c.beginPath(); c.arc(S / 2 + b.x / (bund - top) * S + Math.sin(b.t * 5) * S * 0.01, yAf(b.y), S * 0.012, 0, Math.PI * 2); c.fill();
    }
    // Klumpen (skæv og kantet, lys og lidt blålig)
    const ky = yAf(fase === 'luft' ? 0 : under);
    const kr = Math.max(S * 0.06, (KLUMP.r / (bund - top)) * S);
    c.save();
    c.translate(S / 2, ky);
    c.rotate(t * 0.6);
    c.fillStyle = '#dfe9f2';
    c.strokeStyle = '#8fa9c2';
    c.lineWidth = Math.max(1, S * 0.01);
    c.beginPath();
    const kanter = [1, 0.8, 1.1, 0.9, 1.05, 0.85, 1];
    kanter.forEach((f, k) => {
      const a = (k / (kanter.length - 1)) * Math.PI * 2;
      const x = Math.cos(a) * kr * f * 1.15, y = Math.sin(a) * kr * f * 0.85;
      if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
    });
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
    // Dybden ved siden af (en lille målestok fra overfladen til bunden)
    c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = Math.max(1, S * 0.008);
    c.beginPath(); c.moveTo(S * 0.82, yo); c.lineTo(S * 0.82, yb); c.stroke();
    c.fillStyle = '#ffffff';
    c.font = `${Math.round(S * 0.085)}px system-ui, sans-serif`;
    c.textAlign = 'right';
    c.fillText(tekst.dybde(dybde), S * 0.79, (yo + yb) / 2 + S * 0.03);
    if (fase === 'bund') {
      c.font = `700 ${Math.round(S * 0.1)}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.fillStyle = 'rgba(8, 12, 28, 0.75)';
      const tw = c.measureText(tekst.synker).width;
      c.fillRect(S / 2 - tw / 2 - S * 0.04, yo + (yb - yo) * 0.22 - S * 0.08, tw + S * 0.08, S * 0.12);
      c.fillStyle = '#ffe9a8';
      c.fillText(tekst.synker, S / 2, yo + (yb - yo) * 0.22 + S * 0.01);
    }
    c.restore();
  }

  return {
    gruppe,
    lupe,
    kast,
    opdater,
    get fase() { return fase; },
    // Plaskets sted (m, verdens retninger: øst og syd fra stedet, som landskabets vRel)
    get x() { return mål.x; },
    get z() { return mål.z; },
    get plaskT() { return plaskT; },
    get under() { return under; },
    get dybde() { return dybde; },
    get bundT() { return bundT; },
    nulstil() {
      fase = 'klar';
      klump.visible = false;
      dråber.visible = false;
      lupe.hidden = true;
      plaskT = -1;
      bobler.length = 0;
    },
    test: () => ({ fase, under, dybde, plaskT, lupe: !lupe.hidden, synk: KLUMP.synk, klump: klump.visible, buen: sti ? sti.length / 60 : 0 }),
    stop() {
      lupe.remove();
      geo.dispose();
      mat.dispose();
      dGeo.dispose();
      dMat.dispose();
    },
  };
}
