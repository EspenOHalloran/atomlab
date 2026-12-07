// Fontænerne og sneen på Enceladus (spor Måner L3, docs/drejebog-maaner-landing.md afsnit 6, trin 3-4, og afsnit 11):
// punkter, der flyver i vertex-shaderen (startpladsen, retningen, farten og tiden er attributter), så JS ikke rører dem
// hvert billede.
//
// - Nær (stående og under landingen): fra kilderne langs bunden af Damascus Sulcus (billeder/solsystem/lav_enceladus.py,
//   hver 100 m) stiger gardiner af iskorn og damp op langs revnen og nogle smalle stråler (fontænerne). Cassini fandt
//   over 100 fontæner langs de fire revner (Porco m.fl. 2014), ca. én for hver 5 km, og meget af sprøjtet kommer som
//   gardiner langs revnerne (Spitale m.fl. 2015). Tabellen over kildernes plads kunne ikke læses (robotkontrol hos
//   iopscience), så strålerne står jævnt langs revnen, ikke præcis dér, hvor Cassini fandt dem ("Ærligt talt").
// - Fjern (fra kredsløb): søjler op til ca. 300 km fra alle fire revner (tegnet, med fart og tid sat op, så de bevæger
//   sig synligt).
// - Sneen: langsomme korn i en kasse om kameraet (tegnet større og tættere, end den er).
//
// Lyset: Iskornene er små og spreder lyset fremad (Henyey-Greensteins formel, g = 0,6), så fontænerne lyser stærkest i
// modlys. Kornene i revnen ligger i skygge, når Solen står lavere end revnens kant, og efter solnedgang lyser kun
// toppen af fontænerne (Enceladus' skygge: et punkt h km oppe er i sol, til Solen står acos(R / (R + h)) under
// horisonten). Styrken (0,25-1) følger banen (js/data/maaner/staamaaner.js, fontæneStyrke).
// Med ROLIG flimrer intet: kornene bevæger sig stadig (det er dem, man skal se), men glimtene er slået fra.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG } from '../scene3d.js';
import { lokalt } from '../data/maaner/staamaaner.js';

const GRAD = Math.PI / 180;
// Antal punkter (drejebogens afsnit 11: højst ca. 12.000 på tablet)
export const ANTAL = TEST_HURTIG ? { nær: 2000, fjern: 400, sne: 300 } : LAV_KVALITET ? { nær: 9000, fjern: 2500, sne: 1000 } : { nær: 32000, fjern: 7000, sne: 3500 };
const MAKS_PX = LAV_KVALITET ? 24 : 40; // så store må punkterne højst være på skærmen (fyld koster tid)

const VERTEX = /* glsl */ `
  attribute vec3 aKilde;    // startpladsen (km, stedets retninger)
  attribute vec3 aRet;      // retningen (enhedsvektor)
  attribute vec4 aData;     // fart (km/s), livet (s), fasen (0-1) og et tilfældigt tal (0-1)
  attribute vec2 aStr;      // størrelsen (km ved starten) og lysstyrken
  uniform float uTid, uG, uStyrke, uPx, uMaksPx, uR, uSolH, uSkyggeH, uLys, uVis, uVaekst, uStr;
  uniform vec3 uSol;
  varying vec3 vFarve;
  float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); }
  void main() {
    float liv = aData.y;
    float alder = fract(uTid / liv + aData.z) * liv;
    float a = alder / liv;
    // Svagere fontæner: færre korn (dem med det højeste tilfældige tal slukkes) og mindre lys
    float taendt = step(aData.w, uStyrke);
    vec3 op = normalize(aKilde + vec3(0.0, uR, 0.0)); // lodret op ved kilden (månens midte står uR under stedet)
    vec3 p = aKilde + aRet * aData.x * alder - op * (0.5 * uG * alder * alder);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float afst = max(-mv.z, 1e-4);
    gl_Position = projectionMatrix * mv;
    // Størrelsen vokser, mens kornene breder sig ud (uVaekst gange start), og lyset bliver svagere
    float str = aStr.x * (1.0 + uVaekst * a) * uStr;
    float px = str * uPx / afst;
    float pxK = clamp(px, 1.5, uMaksPx);
    gl_PointSize = pxK;
    // Lyset: fremadspredning, skygge i revnen og Enceladus' skygge efter solnedgang
    vec3 V = normalize(p - cameraPosition);
    float c = dot(V, uSol);
    float fase = 0.85 * hg(c, 0.62) + 0.15;
    float hoejde = length(p + vec3(0.0, uR, 0.0)) - uR; // km over kuglen
    float sol = smoothstep(-0.02, 0.02, uSolH + acos(clamp(uR / (uR + max(hoejde, 0.0)), 0.0, 1.0)));
    sol *= smoothstep(uSkyggeH - 0.06, uSkyggeH + 0.06, p.y);
    float ind = smoothstep(0.0, 0.06, a), ud = 1.0 - smoothstep(0.55, 1.0, a);
    // Lysstyrken pr. punkt: den samme samlede mængde lys, når punktet tegnes større end det er (px < 1,5)
    float daek = (px * px) / (pxK * pxK);
    float b = aStr.y * ind * ud * (1.0 - 0.6 * a) * daek * taendt * uVis * (0.35 + 0.65 * uStyrke);
    vFarve = vec3(0.92, 0.96, 1.0) * uLys * (fase * sol + 0.04) * b;
    if (b <= 0.0005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;
const FRAGMENT = /* glsl */ `
  varying vec3 vFarve;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r2 = dot(d, d) * 4.0;
    if (r2 > 1.0) discard;
    float k = exp(-3.5 * r2) - 0.03;
    gl_FragColor = vec4(vFarve * k, 1.0);
  }`;

// Sneen: korn i en kasse (uKasse m) om kameraet, der falder langsomt og driver lidt. Positionen regnes i meter og
// gøres til km i shaderen.
const SNE_VERTEX = /* glsl */ `
  attribute vec3 aPos;      // 0-1 i kassen
  attribute vec4 aData;     // faldfart (m/s), drift øst og syd (m/s) og størrelsen (m)
  uniform float uTid, uKasse, uPx, uMaksPx, uLys, uVis, uSolH;
  uniform vec3 uKam;        // kameraet (m, stedets retninger)
  uniform vec3 uSol;
  varying vec3 vFarve;
  float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); }
  void main() {
    vec3 v = vec3(aData.y, -aData.x, aData.z) * uTid;
    vec3 p = mod(aPos * uKasse + v - uKam, uKasse) - 0.5 * uKasse + uKam; // m
    vec4 mv = modelViewMatrix * vec4(p * 0.001, 1.0);
    float afst = max(-mv.z * 1000.0, 1e-3); // m
    gl_Position = projectionMatrix * mv;
    float px = aData.w * uPx / afst;
    float pxK = clamp(px, 1.2, uMaksPx);
    gl_PointSize = pxK;
    vec3 V = normalize(p - uKam);
    float fase = 0.8 * hg(dot(V, uSol), 0.55) + 0.2;
    float sol = smoothstep(-0.02, 0.03, uSolH);
    // Toner ud ved kassens kant (ingen kant at se) og helt tæt på (ingen store klatter foran kameraet)
    float kant = 1.0 - smoothstep(0.3, 0.5, length(p - uKam) / uKasse);
    float naer = smoothstep(0.6, 2.0, afst);
    float b = min(1.0, (px * px) / (pxK * pxK)) * kant * naer * uVis;
    vFarve = vec3(0.95, 0.97, 1.0) * uLys * (fase * sol + 0.06) * b;
    if (b <= 0.0005) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;

function lavPunkter(n, attr, vertexShader, uniforms) {
  const geo = new THREE.BufferGeometry();
  for (const [navn, [størrelse, data]] of Object.entries(attr)) geo.setAttribute(navn, new THREE.BufferAttribute(data, størrelse));
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); // (bruges ikke, men skal findes)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader: FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = 12;
  return p;
}

// st: stedet (STEDER.enceladus), R: månens radius (km), kilder: [øst, nord, højde (m), dybde 0-1] fra JSON'en.
export function lavFontæner({ st, R, kilder }) {
  const rnd = (() => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const gruppe = new THREE.Group(); // i stedets retninger (km), som landskabet (skaleres med månen)
  let h0 = 0; // højden ved stedet (m), sat, når landskabet er hentet
  const fælles = {
    uTid: { value: 0 }, uG: { value: 0.1135e-3 }, uStyrke: { value: 1 }, uPx: { value: 800 }, uMaksPx: { value: MAKS_PX },
    uR: { value: R }, uSolH: { value: 0.3 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uLys: { value: 1 },
  };

  // ---------- Nær: kilderne langs revnen ----------
  const n = ANTAL.nær;
  const kilde = new Float32Array(n * 3), ret = new Float32Array(n * 3), data = new Float32Array(n * 4), str = new Float32Array(n * 2);
  // Revnens retning ved hver kilde (fra nabokilden) og strålernes pladser: ca. én for hver 1,2 km i tegningen (tættere
  // end i virkeligheden, så der står nogle i billedet)
  const K = kilder.length;
  const retning = (i) => {
    const a = kilder[Math.max(0, i - 1)], b = kilder[Math.min(K - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  const stråler = [];
  for (let i = 3; i < K; i += 9 + Math.floor(rnd() * 8)) stråler.push(i);
  const kildeVed = (i, spred) => {
    const k = kilder[i];
    const [rx, ry] = retning(i);
    const langs = (rnd() - 0.5) * spred; // m langs revnen
    return [k[0] + rx * langs, k[1] + ry * langs, k[2], k[3], rx, ry];
  };
  const op = new THREE.Vector3(), tværs = new THREE.Vector3(), langsV = new THREE.Vector3(), v = new THREE.Vector3();
  for (let j = 0; j < n; j++) {
    const stråle = rnd() < 0.42 && stråler.length;
    const i = stråle ? stråler[Math.floor(rnd() * stråler.length)] : Math.floor(rnd() * K);
    const [ø, no, h, dyb, rx, ry] = kildeVed(i, stråle ? 60 : 100);
    if (dyb < 0.25 && rnd() > dyb * 2) { data[j * 4 + 1] = 1; data[j * 4 + 3] = 2; continue; } // (næsten intet ved enden)
    // Pladsen (km) med krumningen trukket fra, og lodret op dér (månens midte står R under stedet)
    const x = ø / 1000, z = -no / 1000;
    const y = (h - h0) / 1000 - (x * x + z * z) / (2 * R);
    kilde.set([x, y, z], j * 3);
    op.set(x, y + R, z).normalize();
    langsV.set(rx, 0, -ry);
    tværs.crossVectors(op, langsV).normalize();
    // Retningen: strålerne i en smal kegle (ca. ±6°), gardinerne breder sig langs revnen (ca. ±25°) og lidt på tværs
    const a1 = (rnd() - 0.5) * 2, a2 = (rnd() - 0.5) * 2;
    const spredL = stråle ? 0.1 : 0.45, spredT = stråle ? 0.1 : 0.12;
    v.copy(op).addScaledVector(langsV, a1 * spredL).addScaledVector(tværs, a2 * spredT).normalize();
    ret.set([v.x, v.y, v.z], j * 3);
    // Fart (km/s) og liv (s): kornene er langsomme nok til at kunne ses stige (de fleste 0,05-0,25 km/s), og de toner ud
    // efter 15-45 s (fontænerne er mange km høje, men tyndere og tyndere)
    const fart = stråle ? 0.09 + 0.16 * rnd() : 0.04 + 0.1 * rnd();
    const liv = stråle ? 22 + 24 * rnd() : 14 + 18 * rnd();
    data.set([fart, liv, rnd(), rnd() * 0.999], j * 4);
    str.set([stråle ? 0.035 + 0.03 * rnd() : 0.06 + 0.06 * rnd(), (stråle ? 0.055 : 0.03) * (0.4 + 0.6 * Math.min(1, dyb * 1.3))], j * 2);
  }
  const uNær = { ...fælles, uSkyggeH: { value: -0.5 }, uVis: { value: 1 }, uVaekst: { value: 5 }, uStr: { value: 1 } };
  const nær = lavPunkter(n, { aKilde: [3, kilde], aRet: [3, ret], aData: [4, data], aStr: [2, str] }, VERTEX, uNær);
  gruppe.add(nær);
  // Kildernes højde passer først, når landskabets højde ved stedet kendes (h0): flyttes med gruppen
  const sætH0 = (h) => { nær.position.y = -(h - h0) / 1000; };

  // ---------- Fjern: søjler fra alle fire revner (fra kredsløb) ----------
  // Revnerne som lige linjer i et polart kort om sydpolen (km): Damascus fra enden ved ca. 72,6° S, 21° Ø til ca. 77° S,
  // 114° Ø, og de tre andre (Baghdad, Cairo og Alexandria) parallelt med ca. 35 km imellem mod den anden side af polen
  // (tegnet, Porco m.fl. 2006: i gennemsnit 130 km lange og ca. 35 km imellem).
  const pk = (φ, λ) => { const ρ = (90 + φ) * GRAD * R; return [ρ * Math.sin(λ * GRAD), ρ * Math.cos(λ * GRAD)]; };
  const fraPk = ([x, y]) => [-90 + Math.hypot(x, y) / R / GRAD, Math.atan2(x, y) / GRAD];
  const A = pk(-72.6, 21), B = pk(-77, 114);
  const dL = [B[0] - A[0], B[1] - A[1]], lD = Math.hypot(...dL);
  const uL = [dL[0] / lD, dL[1] / lD];
  const nP = [-uL[1], uL[0]]; // på tværs (mod polen)
  const mod = (A[0] * nP[0] + A[1] * nP[1]) < 0 ? 1 : -1;
  const fn = ANTAL.fjern;
  const fK = new Float32Array(fn * 3), fR = new Float32Array(fn * 3), fD = new Float32Array(fn * 4), fS = new Float32Array(fn * 2);
  const iStedet = (φ, λ, h) => {
    const φr = φ * GRAD, λr = λ * GRAD;
    const [ø, no, o] = lokalt(st, [Math.cos(φr) * Math.cos(λr), Math.cos(φr) * Math.sin(λr), Math.sin(φr)]);
    return [ø * (R + h), o * (R + h) - R, -no * (R + h)];
  };
  for (let j = 0; j < fn; j++) {
    const k = Math.floor(rnd() * 4);
    const t = k === 0 ? rnd() * lD : (rnd() - 0.5) * 130 + lD / 2;
    const p = [A[0] + uL[0] * t + nP[0] * mod * k * 35, A[1] + uL[1] * t + nP[1] * mod * k * 35];
    const [φ, λ] = fraPk(p);
    const s = iStedet(φ, λ, 0);
    fK.set(s, j * 3);
    op.set(s[0], s[1] + R, s[2]).normalize();
    v.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.35).add(op).normalize();
    fR.set([v.x, v.y, v.z], j * 3);
    // (sat op: ca. 4-10 km/s i tegningen, så søjlerne bevæger sig synligt fra kredsløb)
    fD.set([4 + 6 * rnd(), 25 + 20 * rnd(), rnd(), rnd() * 0.999], j * 4);
    fS.set([4 + 6 * rnd(), 0.05], j * 2);
  }
  const uFjern = { ...fælles, uSkyggeH: { value: -1e6 }, uVis: { value: 0 }, uVaekst: { value: 4 }, uStr: { value: 1 } };
  const fjern = lavPunkter(fn, { aKilde: [3, fK], aRet: [3, fR], aData: [4, fD], aStr: [2, fS] }, VERTEX, uFjern);
  gruppe.add(fjern);

  // ---------- Sneen ----------
  const sn = ANTAL.sne;
  const sP = new Float32Array(sn * 3), sD = new Float32Array(sn * 4);
  for (let j = 0; j < sn; j++) {
    sP.set([rnd(), rnd(), rnd()], j * 3);
    sD.set([0.25 + 0.6 * rnd(), (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.25, 0.012 + 0.02 * rnd()], j * 4);
  }
  const uSne = {
    uTid: fælles.uTid, uKasse: { value: 40 }, uPx: fælles.uPx, uMaksPx: { value: 6 }, uLys: { value: 1 }, uVis: { value: 1 },
    uSolH: fælles.uSolH, uKam: { value: new THREE.Vector3() }, uSol: fælles.uSol,
  };
  const sne = lavPunkter(sn, { aPos: [3, sP], aData: [4, sD] }, SNE_VERTEX, uSne);
  gruppe.add(sne);

  let vis = true;
  return {
    gruppe,
    sætH0(h) { h0 = h; sætH0(h); },
    // Hvert billede: tiden (s), kameraet, Solens retning (verden) og højde (radianer), lyset (ganges på), styrken (0-1),
    // hvor højt kameraet er (km) og hvor mange pixel en enhed fylder 1 enhed væk
    opdater({ tid, kamera, sol, solH, lys, styrke, højde, px, kamM, k }) {
      fælles.uTid.value = tid;
      fælles.uSol.value.copy(sol);
      fælles.uSolH.value = solH;
      fælles.uLys.value = lys;
      fælles.uStyrke.value = styrke;
      fælles.uPx.value = px;
      // Skyggen i revnen: I lav sol ligger revnen i skygge op til kanten (stedets højde, 0). Står Solen højere end ca. 27°
      // (tan = 0,5 km / 1 km), er bunden i sol
      uNær.uSkyggeH.value = -0.5 * Math.min(1, Math.tan(Math.max(solH, 0)) * 2) - nær.position.y;
      // Nær ses under ca. 120 km, fjern over ca. 40 km (de glider over i hinanden), sneen kun helt nede
      const vN = vis ? 1 - THREE.MathUtils.smoothstep(højde, 40, 120) : 0;
      const vF = vis ? THREE.MathUtils.smoothstep(højde, 40, 160) : 0;
      uNær.uVis.value = vN;
      uFjern.uVis.value = vF;
      nær.visible = vN > 0.001;
      fjern.visible = vF > 0.001;
      // Højt oppe er punkterne små på skærmen: gør dem større, så fontænerne ses (de er mange km brede)
      uNær.uStr.value = 1 + Math.min(8, højde / 3);
      uSne.uVis.value = vis ? 1 - THREE.MathUtils.smoothstep(højde, 0.05, 0.2) : 0;
      sne.visible = uSne.uVis.value > 0.001 && k > 0.999;
      uSne.uKam.value.set(kamM.x * 1000, kamM.y * 1000, kamM.z * 1000);
      uSne.uLys.value = lys * (ROLIG ? 0.8 : 1);
    },
    get vis() { return vis; },
    set vis(v) { vis = v; },
    test: () => ({ nær: n, fjern: fn, sne: sn, stråler: stråler.length, synlig: { nær: nær.visible, fjern: fjern.visible, sne: sne.visible }, styrke: fælles.uStyrke.value }),
    stop() {
      for (const p of [nær, fjern, sne]) { p.geometry.dispose(); p.material.dispose(); }
    },
  };
}
