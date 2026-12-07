// Isverdenen (spor Måner L1, docs/drejebog-maaner-landing.md afsnit 6 og 10): at stå på isen på en måne. Landskabet
// er den fælles motor (js/solsystem/landskab-kerne.js: nettet i ringe, lagene, skyggerne i strimler og AO), og her er
// det, der er nyt: isens overflade, himlen uden luft (sort, stjernerne, Solen som en lille prik) og Jupiter på himlen i
// den rigtige størrelse, plads og fase (lavGasplanet fra js/solsystem/planet.js med Jupiters kort). Tallene og himlens
// retninger står i js/data/maaner/staamaaner.js (testes i Node).
//
// Lyset: Solen (skyggekortene), Jupiters skær (lyset fra Jupiter, varmt og svagt, ca. 0,6 % af sollyset, når Jupiter er
// fuld) og lyset fra den solbeskinnede is omkring (det, der gør skyggerne grå i stedet for sorte). Ingen dis. Tæt på
// tegnes isklumper og rimfrost, for Galileos billeder viser kun ting over ca. 20 m.
// Landskabet regnes i meter omkring stedet (1 enhed = 1 km i verden), som Stå på Mars.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { ØJE, LAG_GLSL, LAG_LÆS_GLSL, netVertex, lavKerne } from '../solsystem/landskab-kerne.js';
import { lavGasplanet } from '../solsystem/planet.js';
import { EUROPA, JUPITER, DØGN, SOL_BREDDE, solRetning, jupiterSet, dækket, jupiterFase } from '../data/maaner/staamaaner.js';

export { ØJE };
const R = EUROPA.r * 1000; // m (som lav_isverden.py)
const MAKS = 90000; // m: så langt ud går nettet (fra 1,2 km oppe er horisonten ca. 60 km væk, de højeste flager ses fra ca. 25 km)
const SOL_RADIUS = THREE.MathUtils.degToRad(SOL_BREDDE / 2);
const SOL_TAN = Math.tan(THREE.MathUtils.degToRad(SOL_BREDDE)).toFixed(5); // Solens bredde i tangens (skyggernes kant)
// Lyset (linært, før eksponeringen). Eksponeringen tilpasser sig lyset på isen, som et kamera eller øjet (som ved Mars):
// EKSPONERING gælder ved Solen 15° over horisonten (som i Galileos billede). Om natten vænner øjet sig til mørket (op til
// ca. 11 gange), så isen i Jupiters skær kan ses, og ved middag er den lidt lysere end om morgenen.
const SOLLYS = 3.2;
const EKSPONERING = 0.55;
// Jupiters lys på en flade, der vender lige mod en fuld Jupiter: Jupiters geometriske albedo (ca. 0,54) gange (Jupiters
// radius / afstanden)² ≈ 0,0061 af sollyset (regnet, L1)
const JUPITER_SKÆR = 0.538 * (JUPITER.r / EUROPA.afstand) ** 2;
const JUPITER_FARVE = new THREE.Vector3(1.0, 0.86, 0.68); // Jupiters gennemsnitlige farve (varm, beige)
const AFSTAND_J = 300; // enheder: så langt væk står Jupiter i tegningen (skaleret, så den har den rigtige vinkelstørrelse)
const JUPITER_EKS = 2.4; // Jupiters lysstyrke (kortets farver gange Solens lys), ved EKSPONERING
// Isklumperne tæt på (efter mønstret fra Mars' sten): på tablet uden det mindste lag
const KLUMPER_FULD = !LAV_KVALITET;

const lysPåIsen = (solY, solSynlig, fase) => SOLLYS * Math.max(solY, 0) * THREE.MathUtils.smoothstep(solY, -0.01, 0.02) * solSynlig + SOLLYS * JUPITER_SKÆR * fase * 0.12 + 0.004;
const LYS_REF = lysPåIsen(Math.sin(THREE.MathUtils.degToRad(15)), 1, 1);
export function eksponering(solY, solSynlig = 1, fase = 1) {
  return THREE.MathUtils.clamp(EKSPONERING * (LYS_REF / lysPåIsen(solY, solSynlig, fase)) ** 0.55, 0.3, 6);
}

// ---------- Isens shadere ----------
const VERTEX = netVertex({ R });

const FRAGMENT = /* glsl */ `
  uniform sampler2D tF0, tF1, tF2, tF3;   // isens lysstyrke (grå, 0,5 = lagets middel, uden skyggerne)
  uniform sampler2D tS0, tS1, tS2, tS3;   // skyggekort (1 = i sol)
  uniform sampler2D tA0, tA1, tA2, tA3;   // hvor meget af himlen der ses (ambient occlusion)
  uniform float uAO, uSkygger;
  uniform vec3 uSol;                       // mod Solen (verden: øst, op, syd)
  uniform float uSolLys;                   // sollyset på en flade vinkelret på Solen (0, når Solen er bag Jupiter)
  uniform vec4 uJup;                       // mod Jupiters midte (xyz) og Jupiters lys på en flade vinkelret på den (w)
  uniform vec3 uJupFarve;
  uniform float uNaer;                     // 1: isklumper og rimfrost tæt på (0 kun til målinger)
  uniform vec2 uSted;                      // stedet (m, i lagenes retninger)
  uniform vec3 uKam;                       // kameraet (m fra stedet: øst, op, syd), fra landskab-kerne.js
  varying vec2 vEN;
  varying vec3 vRel;
  varying vec3 vN;
  ${LAG_GLSL}
  ${LAG_LÆS_GLSL}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  vec4 hash4(vec2 p) {
    return fract(sin(vec4(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)), dot(p, vec2(97.3, 53.1)))) * 43758.5453);
  }
  // En klumps omrids (som stenene på Mars): et uregelmæssigt ottekantet felt. Giver afstanden (1 ved kanten for r = 1) og
  // retningen ud gennem den side, der danner kanten (så klumpen får facetter).
  vec3 kant(vec2 v, vec4 b) {
    vec4 wp = 0.75 + 0.6 * fract(b * 7.31 + b.yzwx * 3.7);
    vec4 wm = 0.75 + 0.6 * fract(b * 5.17 + b.wxyz * 2.3);
    float w = v.x > 0.0 ? wp.x : wm.x;
    vec3 m = vec3(abs(v.x) * w, sign(v.x) * w, 0.0);
    w = v.y > 0.0 ? wp.y : wm.y;
    float s = abs(v.y) * w;
    if (s > m.x) m = vec3(s, 0.0, sign(v.y) * w);
    float e = dot(v, vec2(0.7071, 0.7071));
    w = e > 0.0 ? wp.z : wm.z;
    if (abs(e) * w > m.x) m = vec3(abs(e) * w, sign(e) * w * vec2(0.7071, 0.7071));
    e = dot(v, vec2(0.7071, -0.7071));
    w = e > 0.0 ? wp.w : wm.w;
    if (abs(e) * w > m.x) m = vec3(abs(e) * w, sign(e) * w * vec2(0.7071, -0.7071));
    return m;
  }
  void main() {
    vec2 en = vEN;
    float fod = max(length(fwidth(en)), 0.002); // m pr. skærmpixel
    vec2 u0 = lagUV(bH0, en), u1 = lagUV(bH1, en), u2 = lagUV(bH2, en), u3 = lagUV(bH3, en);
    vec3 w = vec3(kantV(u0), kantV(u1), kantV(u2));
    vec3 n = normalize(vN);
    float rel = 2.0 * lagLaes(tF0, tF1, tF2, tF3, u0, u1, u2, u3, w);
    // Isklumper tæt på (tegnet, Galileo ser kun ting over ca. 20 m): to lag af celler med højst én klump hver, store
    // (1,4 m celler) og små (0,45 m). Kantede og lyse, flest i det mørke, rodede felt mellem flagerne. Skyggen falder
    // væk fra Solen og kan kun komme fra cellen og de tre naboer mod Solen (som stenene på Mars).
    float klAlb = 1.0, klSk = 1.0, klBlaa = 0.0;
    vec2 klN = vec2(0.0);
    float naer = 1.0 - smoothstep(0.015, 0.1, fod);
    if (uNaer > 0.5 && fod < 0.2) {
      float felt = smoothstep(1.25, 0.7, rel); // det mørke felt
      float klynge = smoothstep(0.25, 0.85, stoej(en * 0.06) * 0.7 + stoej(en * 0.23 + 4.0) * 0.3 + felt * 0.35);
      vec2 solV = vec2(uSol.x, -uSol.z);
      float cotSol = length(solV) / max(uSol.y, 0.06);
      vec2 vaek = -solV / max(length(solV), 1e-4);
      vec2 mot = vec2(solV.x >= 0.0 ? 1.0 : -1.0, solV.y >= 0.0 ? 1.0 : -1.0);
      float klH = 0.0, skygge = 0.0;
      for (int lag = 0; lag < ${KLUMPER_FULD ? 2 : 1}; lag++) {
        float str = lag == 0 ? 1.4 : 0.45;
        float vis = 1.0 - smoothstep(0.05, 0.14, fod / str);
        if (vis <= 0.0) continue;
        vec2 q = en / str + float(lag) * 23.7;
        vec2 ci = floor(q);
        for (int k = 0; k < 4; k++) {
          vec2 c = ci + (k == 1 ? vec2(mot.x, 0.0) : k == 2 ? vec2(0.0, mot.y) : k == 3 ? mot : vec2(0.0));
          vec4 a = hash4(c);
          if (a.z > mix(0.01, lag == 0 ? 0.22 : 0.4, klynge)) continue;
          vec4 b = fract(a.wxyz * 7.31 + a.yzwx * 3.17);
          vec2 p = c + 0.3 + 0.4 * a.xy;
          if (length(p * str - uSted) < 1.5) continue; // ingen klump, hvor man står
          float r = 0.08 + 0.22 * b.x * b.x;
          vec2 d = q - p;
          float hM = r * str * (0.35 + 0.4 * a.w); // højden (m): flade, kantede klumper
          if (k == 0) {
            vec2 rv = normalize(b.zw - 0.5 + 1e-3);
            mat2 Rm = mat2(rv.x, -rv.y, rv.y, rv.x);
            vec3 m = kant(Rm * d, b);
            float t = 1.0 - m.x / r;
            if (t > 0.0 && t * hM > klH) {
              float k2 = pow(t, 0.35); // flad top, stejle sider
              klH = max(k2 * hM, 1e-4);
              vec2 g = (m.yz * Rm) * (0.35 * pow(max(t, 0.04), -0.65)) * hM / (r * str);
              klN = clamp(g, -3.0, 3.0) * vis;
              klAlb = mix(1.0, 0.95 + 0.15 * a.w, vis); // lidt lysere eller mørkere end isen omkring
              klBlaa = vis * 0.25;
            }
          }
          float L = min(hM * cotSol / str, 1.0);
          float sa = clamp(dot(d, vaek) / max(L, 1e-4), 0.0, 1.0);
          float ds = length(d - vaek * L * sa) / (r * (0.95 - 0.35 * sa));
          skygge = max(skygge, vis * (1.0 - smoothstep(0.85, 1.05, ds)));
        }
      }
      if (klH <= 0.0) klSk = 1.0 - 0.95 * skygge * smoothstep(0.0, 0.06, uSol.y);
      n = normalize(n + vec3(klN.x, 0.0, -klN.y));
    }
    // Mellemskalaen (L2, landingen fra 1,2 km): Lagenes billeder er 8-64 m pr. punkt og ser bløde ud fra ca. 50 m til
    // 2 km væk. Her tegnes svag uro i isen i to størrelser (ca. 25 og 8 m, drejet i forhold til hinanden og tegnet som
    // klumperne), hver kun så længe den er større end ca. 4 skærmpixel (ellers flimrer den). Mest i det mørke, rodede felt.
    float m1 = 1.0 - smoothstep(4.0, 7.0, fod), m2 = 1.0 - smoothstep(1.4, 2.4, fod);
    float mellem = (1.0 - naer) * (0.5 + 0.5 * smoothstep(1.3, 0.8, rel));
    if (m1 > 0.0 && mellem > 0.0) {
      vec2 q1 = mat2(0.8, -0.6, 0.6, 0.8) * en * 0.04, q2 = mat2(0.36, 0.93, -0.93, 0.36) * en * 0.125;
      float d = (stoej(q1) * 0.65 + stoej(q1 * 2.03 + 5.0) * 0.35 - 0.5) * m1 + (stoej(q2 + 7.0) - 0.5) * 0.5 * m2;
      rel *= 1.0 + 0.32 * mellem * d;
      vec2 hd = vec2(stoej(q1 + 1.7) - 0.5, stoej(q1 + 9.3) - 0.5) * m1;
      n = normalize(n + 0.18 * mellem * vec3(hd.x, 0.0, hd.y));
    }
    // Rimfrost og korn: fin uro i lysstyrken og hældningen helt tæt på
    float korn = stoej(en * 37.0) * 0.6 + stoej(en * 121.0) * 0.4;
    rel *= mix(1.0, 0.86 + 0.28 * korn, naer);
    n = normalize(n + naer * 0.1 * vec3(korn - 0.5, 0.0, stoej(en * 37.0 + 5.0) - 0.5));
    // Farven: lys is er hvid med et strejf af blå, det mørke felt er brunligt (efter Galileos billeder i naturlige farver)
    float A = clamp(0.6 * rel, 0.1, 0.92) * klAlb;
    vec3 tone = mix(vec3(0.80, 0.64, 0.49), vec3(0.95, 0.96, 1.0), smoothstep(0.6, 1.25, rel));
    tone = mix(tone, vec3(0.9, 0.95, 1.0), klBlaa);
    vec3 c = A * tone;
    // Skygger fra flagerne og klumperne, og hvor meget af himlen og den lyse is omkring der ses
    float sk = mix(1.0, lagLaes(tS0, tS1, tS2, tS3, u0, u1, u2, u3, w), uSkygger) * klSk;
    float ao = uAO > 0.0 ? lagLaes(tA0, tA1, tA2, tA3, u0, u1, u2, u3, w) : 1.0;
    ao = mix(1.0, ao * ao, uAO);
    // Lyset: Solen (is uden luft spreder som Lambert og Lommel-Seeliger), Jupiters skær og lyset fra isen omkring (den
    // solbeskinnede jord lyser op på skrænter, der vender væk fra Solen)
    float i = max(dot(n, uSol), 0.0);
    vec3 V = normalize(uKam - vRel); // (mod kameraet, også når det er højt oppe eller flyttet, L2)
    float ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3);
    float jord = uSolLys * max(uSol.y, 0.0) * 0.55; // den solbeskinnede is
    float omkring = jord * (0.32 * (1.0 - n.y) + 0.2) * ao;
    float jup = uJup.w * max(dot(n, uJup.xyz) + 0.08, 0.0) / 1.08 * mix(0.6, 1.0, ao);
    vec3 ud = c * (uSolLys * lys * sk + omkring + uJupFarve * jup);
    // Glimt i rimfrosten: små krystaller, der spejler Solen (kun helt tæt på, hvor de er store nok på skærmen)
    if (naer > 0.0 && sk > 0.5) {
      vec2 g = en * 22.0;
      vec2 gi = floor(g);
      vec4 h = hash4(gi + 7.0);
      if (h.x > 0.965) {
        vec3 nf = normalize(vec3(h.y - 0.5, 1.2, h.z - 0.5));
        float sp = pow(max(dot(reflect(-uSol, nf), V), 0.0), 900.0);
        float pr = 1.0 - smoothstep(0.08, 0.2, length(fract(g) - 0.5 - (h.yz - 0.5) * 0.4));
        ud += vec3(1.0, 0.98, 0.95) * uSolLys * sp * pr * naer * sk * 6.0 * (1.0 - smoothstep(0.004, 0.012, fod));
      }
    }
    gl_FragColor = vec4(ud, 1.0);
  }`;

// Himlen uden luft: en kuppel om kameraet, sort, med Solen som en lille, hvid prik og et skær, som et kamera ser det. Den
// lægges over stjernerne (scene3d.js) og gør dem svagere, når Solen er oppe (øjet vænner sig til den lyse is).
const HIMMEL_VERTEX = /* glsl */ `
  varying vec3 vRet;
  void main() {
    vRet = position;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;
const HIMMEL_FRAGMENT = /* glsl */ `
  uniform vec3 uSol;
  uniform float uSolSynlig;   // 1 - den del af Solen, Jupiter dækker
  uniform float uMoerk;       // hvor meget stjernerne dæmpes (0 om natten)
  varying vec3 vRet;
  void main() {
    vec3 v = normalize(vRet);
    float vinkel = acos(clamp(dot(v, uSol), -1.0, 1.0));
    float bred = max(fwidth(vinkel), 1e-6);
    float r = max(${SOL_RADIUS.toFixed(6)}, bred * 1.2); // mindst ca. 2 pixel bred
    float skive = 1.0 - smoothstep(r - bred, r + bred, vinkel);
    vec3 solFarve = vec3(1.0, 0.98, 0.95);
    vec3 c = solFarve * (skive * 30.0 + 0.9 * exp(-vinkel * 160.0) + 0.05 * exp(-vinkel * 20.0)) * uSolSynlig;
    gl_FragColor = vec4(c, max(uMoerk, skive * uSolSynlig));
  }`;

// data: stedets JSON fra lav_isverden.py. hent(navn, færdig, valg) fra js/solsystem/hent.js. st: stedet fra STEDER.
export function lavIsverden({ renderer, data, hent, st }) {
  const gruppe = new THREE.Group(); // landskabet (i stedets retninger, 1 enhed = 1 km)
  // Himlen og Jupiter følger kameraet og står i verden (L2: landskabet og kloden kan være skaleret, når man er højt oppe,
  // se js/maaner/staamaaner.js, men himlen må ikke)
  const himmelGruppe = new THREE.Group();
  const anisotropi = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const kerne = lavKerne({ renderer, R, bred: SOL_TAN, maks: MAKS, hMaks: () => data.hMaks });
  const u = {
    ...kerne.u,
    uSolLys: { value: SOLLYS },
    uJup: { value: new THREE.Vector4() },
    uJupFarve: { value: JUPITER_FARVE },
    uNaer: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  mat.extensions = { derivatives: true };
  kerne.lavNet(mat, gruppe);

  // Himlen
  const hu = { uSol: u.uSol, uSolSynlig: { value: 1 }, uMoerk: { value: 0.8 } };
  const himmelMat = new THREE.ShaderMaterial({
    uniforms: hu, vertexShader: HIMMEL_VERTEX, fragmentShader: HIMMEL_FRAGMENT,
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  himmelMat.extensions = { derivatives: true };
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(500, 96, 48), himmelMat);
  himmel.renderOrder = 10; // efter stjernerne
  himmel.frustumCulled = false;
  himmelGruppe.add(himmel);

  // Jupiter: lavGasplanet med Jupiters kort, i en gruppe, der står i retningen mod Jupiter og har Jupiters akse som y.
  // Den er skaleret ned (AFSTAND_J), så den har den rigtige vinkelstørrelse. Europas skygge på Jupiter (månens skygge i
  // planet.js) regnes i den samme skala.
  const jupiter = lavGasplanet({ skala: 1, radius: 1, polRadius: JUPITER.pol / JUPITER.r, segmenter: TEST_HURTIG ? 48 : LAV_KVALITET ? 64 : 128, måner: 1 });
  const jupG = new THREE.Group();
  jupG.add(jupiter.mesh);
  himmelGruppe.add(jupG);
  const lokal = (v, ud = new THREE.Vector3()) => ud.set(v[0], v[2], -v[1]); // fra [øst, nord, op] til verden
  const js = jupiterSet(st);
  const tilJ = lokal(js.retning);
  jupG.position.copy(tilJ).multiplyScalar(AFSTAND_J);
  jupG.scale.setScalar(AFSTAND_J * Math.sin(js.halv));
  jupG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lokal(js.akse).normalize());
  const skala = AFSTAND_J / js.afstand; // enheder pr. km for Jupiter og Europas skygge
  const europaSkygge = { midt: new THREE.Vector3(0, -EUROPA.r * skala, 0), r: EUROPA.r * skala };
  u.uJup.value.set(tilJ.x, tilJ.y, tilJ.z, 0);

  // ---------- Lagene ----------
  const { sætLag, højdeVedSted } = kerne;
  const fotoNavn = (navn) => (TEST_HURTIG ? navn.replace('.jpg', '-lille.jpg') : navn);
  const højdeNavn = (navn) => (TEST_HURTIG ? navn.replace('.png', '-lille.png') : navn);
  const JUPITER_KORT = `jupiter-${TEST_HURTIG ? '1k' : LAV_KVALITET ? '2k' : '4k'}.jpg`;
  let hentId = 0;
  let klar = false;
  // Hent lagene og Jupiters kort, og kald færdig, når alle er hentet og lagt i grafikkortet (læg, som ved Mars)
  function gåTil(færdig, læg = (teksturer, videre) => videre()) {
    const mit = ++hentId;
    const lag = [0, 1, 2, 3].map((k) => data.lag[k]);
    const ny = {};
    let mangler = 1;
    const ét = () => {
      if (--mangler > 0 || mit !== hentId) return;
      læg(Object.values(ny).filter((t) => t?.isTexture), () => { if (mit === hentId) skift(); });
    };
    const skift = () => {
      u.uSted.value.set(st.øst ?? 0, st.nord ?? 0); // (m fra midten af lagene)
      lag.forEach((L, k) => sætLag(k, { ...L, px: TEST_HURTIG ? 256 : L.px }));
      for (const [n, t] of Object.entries(ny)) if (t && u[n]) u[n].value = t;
      if (ny.jupiter) jupiter.sætKort(ny.jupiter);
      kerne.hentet.h0 = ny.h0Billede;
      u.uH0.value = højdeVedSted();
      klar = true;
      opdaterHimmel();
      kerne.nytSted();
      færdig?.();
    };
    lag.forEach((L, k) => {
      mangler += 2;
      hent(`maaner-landskab/${højdeNavn(L.højde)}`, (t) => {
        ny[`tH${k}`] = t;
        if (k === 0) ny.h0Billede = t.image;
        ét();
      }, { farve: false, kanaler: 2, rundt: false, fejl: ét, vendt: true });
      hent(`maaner-landskab/${fotoNavn(L.foto)}`, (t) => { ny[`tF${k}`] = t; ét(); }, { farve: false, kanaler: 1, anisotropi, rundt: false, fejl: ét, vendt: true });
    });
    mangler++;
    hent(JUPITER_KORT, (t) => { ny.jupiter = t; ét(); }, { anisotropi: LAV_KVALITET ? 2 : 4, fejl: ét });
    ét();
  }

  // ---------- Tiden, Solen og Jupiter ----------
  let klokke = st.klokke; // Europas klokke (kl. 12 er middag)
  let dag = 0; // hele døgn siden start (Jupiter drejer videre fra døgn til døgn)
  let solSynlig = 1;
  let fase = 1;
  function opdaterHimmel() {
    lokal(solRetning(st, klokke), u.uSol.value).normalize();
    solSynlig = 1 - dækket(st, klokke);
    fase = jupiterFase(st, klokke);
    u.uSolLys.value = SOLLYS * solSynlig;
    hu.uSolSynlig.value = solSynlig;
    // Stjernerne dæmpes, når Solen lyser på isen (øjet vænner sig til den lyse is), og står klart om natten
    hu.uMoerk.value = 0.82 * THREE.MathUtils.smoothstep(u.uSol.value.y, -0.04, 0.12) * solSynlig;
    // Jupiters skær på isen: den del af Jupiter, Solen lyser på (en kugle, der spreder som Lambert)
    const α = Math.acos(THREE.MathUtils.clamp(1 - 2 * (1 - fase), -1, 1)); // fasevinklen
    const lamb = (Math.sin(α) + (Math.PI - α) * Math.cos(α)) / Math.PI;
    u.uJup.value.w = SOLLYS * JUPITER_SKÆR * lamb;
    // Jupiter drejer én gang på 9,925 timer (i takt med klokken)
    const timer = (dag + klokke / 24) * DØGN * 24;
    jupiter.mesh.rotation.y = ((timer / JUPITER.døgn) % 1) * Math.PI * 2;
    kerne.følgSol(klar);
  }
  opdaterHimmel();

  const hjælp = new THREE.Vector3();
  return {
    gruppe,
    himmelGruppe,
    gåTil,
    get klar() { return klar; },
    get tid() { return klokke; },
    // Over 24 tæller et nyt døgn. Under 24 er det klokken i samme døgn (skyderen).
    set tid(t) { dag += Math.floor(t / 24); klokke = ((t % 24) + 24) % 24; opdaterHimmel(); },
    sol: u.uSol.value,
    get solSynlig() { return solSynlig; },
    get fase() { return fase; },
    // Eksponeringen nu (kameraet tilpasser sig lyset på isen)
    eksponering: () => eksponering(u.uSol.value.y, solSynlig, fase),
    // Hvert billede: himlen og Jupiter følger kameraet, ét skyggekort ad gangen. kamM: kameraet i stedets retninger (km fra
    // stedet, standard: kameraet selv), og midtM: Europas midte set fra kameraet (km, til Europas skygge på Jupiter).
    opdater(kamera, eks = 1, kamM = kamera, midtM = null) {
      himmel.position.copy(kamera.position);
      jupG.position.copy(kamera.position).addScaledVector(tilJ, AFSTAND_J);
      // Jupiter i samme lys som isen, men lidt mindre lys om natten, når eksponeringen er høj (ellers er en fuld Jupiter
      // helt hvid)
      jupiter.sætEksponering(JUPITER_EKS * Math.pow(EKSPONERING / eks, 0.8));
      if (midtM) europaSkygge.midt.copy(kamera.position).addScaledVector(midtM, skala);
      else europaSkygge.midt.copy(kamera.position).y -= EUROPA.r * skala;
      jupiter.sætMåner([europaSkygge]);
      jupiter.sæt(u.uSol.value, 0);
      kerne.opdater(kamM);
    },
    // Lyset til kloden (js/maaner/maaneklode.js): Solens retning og styrke og Jupiters retning og lys
    get solLys() { return u.uSolLys.value; },
    get jupLys() { return u.uJup.value; },
    forbered: kerne.forbered,
    get højde() { return u.uH0.value; },
    højdeVed: kerne.højdeVed,
    // Kun til målinger (?maal): klumperne og rimfrosten tæt på til og fra
    nærTest(til) { u.uNaer.value = til ? 1 : 0; },
    test: () => {
      const k = kerne.test();
      const sol = hjælp.copy(u.uSol.value);
      return {
        klokke, højde: u.uH0.value, net: k.net, stykker: k.stykker, skygger: k.skygger, ao: k.ao, regner: k.regner,
        solHøjde: THREE.MathUtils.radToDeg(Math.asin(sol.y)), solKompas: (THREE.MathUtils.radToDeg(Math.atan2(sol.x, -sol.z)) + 360) % 360,
        solSynlig, fase, jupiterKort: Boolean(jupiter.mesh.material.uniforms.tKort.value),
        jupiterHøjde: THREE.MathUtils.radToDeg(Math.asin(tilJ.y)), jupiterKompas: (THREE.MathUtils.radToDeg(Math.atan2(tilJ.x, -tilJ.z)) + 360) % 360,
        jupiterBredde: THREE.MathUtils.radToDeg(2 * js.halv),
      };
    },
    // Billederne bruges ikke mere: slip dem (nettet og shaderne bliver)
    frigiv() {
      hentId++;
      klar = false;
      kerne.frigiv();
      jupiter.sætKort(null);
    },
    stop() {
      mat.dispose();
      himmel.geometry.dispose();
      himmelMat.dispose();
      jupiter.mesh.geometry.dispose();
      jupiter.mesh.material.dispose();
      kerne.stop();
    },
  };
}
