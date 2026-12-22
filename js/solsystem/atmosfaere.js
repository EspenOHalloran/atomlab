// Titan: en måne gemt i tyk orange dis. I almindeligt lys ser man ikke overfladen, kun disen: en ensartet orange kugle,
// der er større end den faste måne, og som bliver blødt tyndere ud mod kanten. Længst ude ligger et tyndt, blåligt lag
// (det "løse" dislag, som Cassini så ca. 500 km oppe) med en smal stribe med mindre dis indenfor.
// Disen udefra (TITAN_UDE_GLSL) er den samme i flybyen (lavTitan) og i "Stå på månerne" (kloden og himlen i
// js/maaner/maaneklode.js og js/maaner/titanverden.js), så Titan ser ens ud begge steder.

import * as THREE from 'three';

// Højderne i km over jorden (West m.fl. 2018 og Seignovert m.fl. 2021, Cassinis billeder af kanten, se nørd-teksten):
// top: Her er disen så tæt langs synslinjen, at man ikke kan se igennem den (optisk dybde 3). Målt i ultraviolet lys ca.
// 300 km; i synligt lys er disen lidt tyndere, så toppen ligger lidt lavere (skøn). H: skalahøjden over toppen (tegnet).
// lag og lagB: det løse lag (ca. 500 km i 2005-2007 og igen i 2017) og dets halve tykkelse. hul: midten af striben med
// mindre dis under det (målt ca. 400-480 km i 2016).
export const TITAN_DIS_UDE = { top: 250, H: 60, lag: 500, lagB: 18, hul: 455, skal: 700 };

export const TITAN_UDE_GLSL = /* glsl */ `
  const float DU_TOP = ${TITAN_DIS_UDE.top.toFixed(1)};
  const float DU_H = ${TITAN_DIS_UDE.H.toFixed(1)};
  const float DU_LAG = ${TITAN_DIS_UDE.lag.toFixed(1)};
  const float DU_LAGB = ${TITAN_DIS_UDE.lagB.toFixed(1)};
  const float DU_HUL = ${TITAN_DIS_UDE.hul.toFixed(1)};
  // Titans dis set udefra langs strålen fra kameraet c i retningen d (enhed). m: Titans midte, R: radius (jorden),
  // K: km pr. enhed, sol: mod Solen, farve: disens farve i fuldt lys, ir: 0-1 ("Under disen": disen næsten
  // gennemsigtig over jorden). Giver lyset ganget med dækningen (rgb) og dækningen (a).
  vec4 titanUde(vec3 c, vec3 d, vec3 m, float R, float K, vec3 sol, vec3 farve, float ir) {
    float tc = dot(m - c, d);                 // hvor langt fremme strålen er tættest på midten
    vec3 ud = c + d * tc - m;
    float lu = max(length(ud), 1e-6);
    vec3 nq = ud / lu;
    float p = lu * K, Rk = R * K;             // (km)
    float ht = p - Rk;
    // Hvor meget af disen langs strålen der ligger foran kameraet (1 set langt væk, ca. 0,5 inde ved tangentpunktet)
    // (clamp: langt væk er tallet over 1.000, og så giver tanh NaN på nogle grafikkort, som gløden breder ud til et sort billede)
    float foran = 0.5 + 0.5 * tanh(clamp(1.2 * tc * K / sqrt(2.0 * max(p, Rk) * DU_H), -10.0, 10.0));
    // Hovedisen: optisk dybde langs strålen (3 ved toppen, tyndere opad) og en smal stribe med mindre dis
    float x = (ht - DU_HUL) / 30.0;           // (x * x og ikke pow: pow af et negativt tal er ikke defineret)
    float hul = 1.0 - 0.8 * exp(-x * x);
    float tau = 3.0 * exp((DU_TOP - max(ht, -150.0)) / DU_H) * hul;
    // "Under disen" (infrarødt): igennem disen ned til jorden er den kun lidt dækkende
    float ej = sqrt(max(1.0 - (p * p) / (Rk * Rk), 0.0));
    float tauIR = p < Rk ? 0.15 / max(ej, 0.04) : tau * 0.02;
    tau = exp(mix(log(max(tau, 1e-6)), log(max(tauIR, 1e-6)), ir)) * foran; // (i logaritmer, så overgangen er jævn)
    float a = 1.0 - exp(-tau);
    // Lyset: normalen der, hvor strålen rammer toppen af disen (forbi den: ved tangentpunktet), og Titans skygge på
    // disen højere oppe (den når længere ind på natsiden)
    float R0 = Rk + DU_TOP;
    float ind = sqrt(max(R0 * R0 - p * p, 0.0));
    vec3 n = normalize(nq * p - d * ind);
    float e = ind / R0;                       // (1 midt på, 0 ved kanten af toppen)
    float over = sqrt(max(1.0 - (R0 * R0) / (p * p), 0.0));
    float lys = smoothstep(-0.25, 0.6, dot(n, sol) + over);
    // Disen spreder lyset mest fremad, så kanten lyser som en ring i modlys
    float mod = max(dot(d, sol), 0.0);
    float fremad = 0.75 + 6.0 * pow(mod, 4.0) * (1.0 - 0.5 * a);
    vec3 blaa = vec3(0.45, 0.6, 1.0) * farve.r;
    vec3 f = mix(farve, blaa, 0.45 * smoothstep(320.0, 470.0, ht)); // (den tynde dis øverst er blålig)
    vec3 c0 = f * lys * fremad * (0.88 + 0.12 * sqrt(e)) * a;
    // Det løse lag: en tynd skal. Lyset følger, hvor lang vejen gennem skallen er (mest ved dens yderkant)
    float r1 = Rk + DU_LAG - DU_LAGB, r2 = Rk + DU_LAG + DU_LAGB;
    float vej = (sqrt(max(r2 * r2 - p * p, 0.0)) - sqrt(max(r1 * r1 - p * p, 0.0))) / sqrt(r2 * r2 - r1 * r1);
    vej *= p < R0 ? 0.5 : 1.0;                // (foran disen ses kun den forreste halvdel)
    float lagLys = smoothstep(-0.25, 0.6, dot(nq, sol) + sqrt(max(1.0 - (R0 * R0) / (p * p), 0.0)));
    c0 += blaa * 0.12 * vej * lagLys * (0.75 + 3.0 * pow(mod, 4.0)) * foran * (1.0 - 0.6 * ir);
    return vec4(c0, a);
  }`;

// Disens skal i flybyen: dækker hele Titan (også kuglen) i almindeligt lys. Udefra tegnes kun forsiden, indefra (tæt
// på) bagsiden uden dybdetest.
const DIS_FRAGMENT = /* glsl */ `
  ${TITAN_UDE_GLSL}
  uniform vec3 uMidt, uSol;
  uniform float uR, uK, uIR, uInde;
  varying vec3 vPos;
  void main() {
    if (uInde < 0.5 && !gl_FrontFacing) discard;
    vec3 d = normalize(vPos - cameraPosition);
    gl_FragColor = titanUde(cameraPosition, d, uMidt, uR, uK, uSol, vec3(0.74, 0.46, 0.19), uIR);
  }`;

const TITAN_FRAGMENT = /* glsl */ `
  uniform vec3 uSol;
  uniform sampler2D tKort;
  uniform float uHarKort, uIR;
  varying vec3 vLokal; varying vec3 vNormal; varying vec3 vVerden; varying vec2 vUv;
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float stoej(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 p = normalize(vLokal);
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vVerden);
    float i = dot(N, uSol);
    float e = max(dot(N, V), 0.0);
    // Toppen af disen: orange, lidt mørkere mod nord (disen skifter med årstiden) og næsten uden detaljer
    float s = 0.6 * stoej(p * 4.0) + 0.4 * stoej(p * 11.0);
    vec3 farve = mix(vec3(0.78, 0.5, 0.22), vec3(0.62, 0.38, 0.17), smoothstep(0.2, 0.9, p.y)) * (0.94 + 0.06 * s);
    // Lyset spredes i disen, så skyggegrænsen er blød, og kanten er lidt lysere (ikke mørkere som på en klippe)
    float lys = smoothstep(-0.25, 0.6, i) * (0.75 + 0.35 * (1.0 - e));
    vec3 c = farve * lys * 0.92;
    // "Under disen": Cassinis kort i nær-infrarødt lys, hvor man kan se overfladen (mørke klitter, lyse højland)
    if (uHarKort > 0.5) {
      vec3 ir = vec3(texture2D(tKort, vUv).r) * vec3(1.05, 0.95, 0.82) * 0.9 * smoothstep(-0.1, 0.5, i);
      c = mix(c, ir, uIR);
    }
    gl_FragColor = vec4(c, 1.0);
  }`;

const VERTEX = /* glsl */ `
  varying vec3 vLokal; varying vec3 vNormal; varying vec3 vVerden; varying vec2 vUv;
  void main() {
    vUv = uv;
    vLokal = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 v = modelMatrix * vec4(position, 1.0);
    vVerden = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;

// radius: Titans radius i scene-enheder (den faste måne, disen ligger uden på). km: km pr. scene-enhed (til disens højder).
// Kuglen ses kun med "Under disen" (i almindeligt lys dækker disen den helt), men tegnes altid, så dens shader er klar.
export function lavTitan(radius, km) {
  const gruppe = new THREE.Group();
  const kugle = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uSol: { value: new THREE.Vector3(1, 0, 0) }, tKort: { value: null }, uHarKort: { value: 0 }, uIR: { value: 0 } },
      vertexShader: VERTEX,
      fragmentShader: TITAN_FRAGMENT,
    }),
  );
  const disMat = new THREE.ShaderMaterial({
    uniforms: {
      uMidt: { value: new THREE.Vector3() },
      uSol: { value: new THREE.Vector3(1, 0, 0) },
      uR: { value: radius },
      uK: { value: km },
      uIR: { value: 0 },
      uInde: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() { vec4 p = modelMatrix * vec4(position, 1.0); vPos = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: DIS_FRAGMENT,
    transparent: true,
    depthWrite: false,
    premultipliedAlpha: true, // (lyset er allerede ganget med dækningen)
    side: THREE.DoubleSide,
  });
  const dis = new THREE.Mesh(new THREE.SphereGeometry(radius + TITAN_DIS_UDE.skal / km, 96, 64), disMat);
  dis.renderOrder = 1; // (efter kuglen)
  gruppe.add(kugle, dis);
  const midt = new THREE.Vector3();
  const skala = new THREE.Vector3();
  // Står kameraet inde i skallen (tæt på Titan), tegnes bagsiden uden dybdetest, så disen også dækker kuglen
  const kamP = new THREE.Vector3();
  dis.onBeforeRender = (r, sc, kam) => {
    kamP.setFromMatrixPosition(kam.matrixWorld);
    const inde = kamP.distanceTo(disMat.uniforms.uMidt.value) < (radius + TITAN_DIS_UDE.skal / km) * gruppe.getWorldScale(skala).x * 1.02;
    disMat.uniforms.uInde.value = inde ? 1 : 0;
    disMat.depthTest = !inde;
  };
  let ir = 0; // 0 = almindeligt lys, 1 = infrarødt (glider blødt imellem)
  let irMål = 0;
  return {
    gruppe,
    sætKort(t) { kugle.material.uniforms.tKort.value = t; kugle.material.uniforms.uHarKort.value = t ? 1 : 0; },
    sætIR(til) { irMål = til ? 1 : 0; },
    sæt(solRetning, dt = 0) {
      ir += (irMål - ir) * Math.min(1, dt * 3);
      if (Math.abs(irMål - ir) < 0.002) ir = irMål;
      kugle.material.uniforms.uIR.value = ir;
      disMat.uniforms.uIR.value = ir;
      kugle.material.uniforms.uSol.value.copy(solRetning);
      disMat.uniforms.uSol.value.copy(solRetning);
      gruppe.getWorldPosition(midt);
      disMat.uniforms.uMidt.value.copy(midt);
      // Disen regnes i verdens enheder (Saturn-systemet kan være skaleret)
      const s = gruppe.getWorldScale(skala).x;
      disMat.uniforms.uR.value = radius * s;
      disMat.uniforms.uK.value = km / s;
    },
  };
}

// En tynd, støvet luft om en klippeplanet (først Mars), bygget som Jordens luft i js/kosmos/jorden.js: For hvert punkt
// regnes, hvor tæt strålen fra kameraet kommer på planeten, og luften bliver tyndere opad med skalahøjden H.
// Alt regnes i skallens egne retninger, hvor den fladtrykte planet er en kugle, så luften følger polerne.
// Højt oppe er støvet stadig i sollys lidt ind over natsiden (tusmørket), og tæt ved Solen spreder det fine støv
// mest blåt lys (som i Curiositys blå solnedgang).
const LUFT_FRAGMENT = /* glsl */ `
  uniform vec3 kam;      // kameraet i skallens retninger
  uniform vec3 sol;      // retningen mod Solen i skallens retninger
  uniform float R;       // planetens radius (nulpunktet for højderne)
  uniform float H;       // skalahøjden
  uniform float hMin;    // den laveste højde på planeten (under nulpunktet)
  uniform float tusSin;  // hvor langt ind i natten støvet er belyst
  uniform float styrke;
  uniform vec3 farve;    // støvets farve i dagslys
  uniform vec3 blaa;     // farven tæt ved Solen
  varying vec3 vPos;
  void main() {
    vec3 d = normalize(vPos - kam);
    vec3 q = kam + d * max(dot(-kam, d), 0.0); // stedet, hvor strålen er tættest på planeten (ikke bag kameraet)
    float p = length(q);
    float taethed = exp(-max(p - R, hMin) / H);
    float vinkel = dot(q / p, sol);
    float belyst = smoothstep(-tusSin, 0.12, vinkel);
    // Støvet spreder mest lys fremad, så luften lyser som en ring, når Solen står bag planeten
    float mod = max(dot(d, sol), 0.0);
    float fremad = 0.55 + 10.0 * pow(mod, 8.0);
    vec3 c = mix(farve, blaa, smoothstep(0.97, 0.997, mod)); // blå kun ca. 5-10° fra Solen
    gl_FragColor = vec4(c * taethed * belyst * fremad * styrke, 1.0);
  }`;

// radius og polRadius i km, skala i km pr. enhed. H (skalahøjden), top og hMin i km.
export function lavLuft({ skala, radius, polRadius = radius, H, top = 12 * H, hMin = 0, tusmørke = 0, styrke = 1, farve = [0.85, 0.6, 0.42], blaa = [0.45, 0.62, 1.0] }) {
  const ydre = (radius + top) / radius; // skallens radius (planetens radius = 1)
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      kam: { value: new THREE.Vector3() },
      sol: { value: new THREE.Vector3(1, 0, 0) },
      R: { value: 1 / ydre },
      H: { value: H / radius / ydre },
      hMin: { value: hMin / radius / ydre },
      tusSin: { value: Math.sin(THREE.MathUtils.degToRad(tusmørke)) },
      styrke: { value: styrke },
      farve: { value: new THREE.Vector3(...farve) },
      blaa: { value: new THREE.Vector3(...blaa) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: LUFT_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });
  const u = mat.uniforms;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), mat);
  const R = radius / skala;
  mesh.scale.set(R * ydre, polRadius / skala * ydre, R * ydre);
  mesh.renderOrder = 2;
  const omvendt = new THREE.Matrix4();
  const solVerden = new THREE.Vector3(1, 0, 0);
  mesh.onBeforeRender = (renderer, scene, camera) => {
    omvendt.copy(mesh.matrixWorld).invert();
    u.kam.value.copy(camera.position).applyMatrix4(omvendt);
    u.sol.value.copy(solVerden).transformDirection(omvendt);
  };
  return {
    mesh,
    sæt(solRetning) { solVerden.copy(solRetning); },
    stop() { mesh.geometry.dispose(); mat.dispose(); },
  };
}
