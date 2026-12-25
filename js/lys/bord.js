// Bordet i Lys og farver (docs/drejebog-lys.md afsnit 2): gasbrænderen, skålene med salt, lampen og røret med hydrogen,
// sprækken, prismet, viften af lys og væggen med den jævne skala. Styringen, trækkene og teksterne står i js/lys.js.
// Lyset går fra pladsen foran sprækken (KILDE) langs +x, og prismet bøjer det BØJ grader væk fra kameraet, hen på væggen.
// Violet bøjes mest og lander til venstre, rødt til højre (det gør et rigtigt prisme også, bare meget tættere).
// Viften er lodrette flader, én for hver farve, lagt sammen med additiv blanding: Tæt ved prismet blandes de til hvidt.
// De mørke streger (PR 3b): I laboratoriet kan lampen stå bag flammen (BAG), og så ganges regnbuen ned ved saltets linjer. Solens lys
// kommer oppefra som en stråle, rammer et lille spejl foran sprækken og har sine fem mørke streger med fra starten.
// Navnene i shaderne er kun ASCII (CLAUDE.md).

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, verden } from '../scene3d.js';
import { lavFlamme } from '../flamme.js';
import { glød } from '../kosmos/faelles.js';
import { lavLampe } from '../kvante/lampe.js';
import { lavHentModel } from '../blender/hent.js';
import { lysFarve } from '../data/lysfarve.js';
import { SKALA, påSkala, SALTE, FYRSALTE, ALLE_SALTE, GÅDESALTE, RØR, STREGKODER, FARVE, båndStyrke, mørkKode } from '../data/lys.js';

export const LYS_Y = 1.9; // strålens højde over bordet
export const KILDE = new THREE.Vector3(-4.2, 0, 0); // pladsen foran sprækken
export const BAG = new THREE.Vector3(-6.35, 0, 0); // pladsen bag flammen (kun til lampen, i laboratoriet)
const SPRÆKKE_X = -1.9;
const BØJ = THREE.MathUtils.degToRad(50);
const HALV_IND = 0.604; // det halve af strålens vej inde i prismet (trekantens bredde, hvor strålen går)
const MIDT = new THREE.Vector3(0, 0, -HALV_IND * Math.sin(BØJ / 2));
const UD = new THREE.Vector3(HALV_IND * Math.cos(BØJ / 2), LYS_Y, 2 * MIDT.z); // hvor lyset kommer ud af prismet
export const TIL = new THREE.Vector3(Math.cos(BØJ), 0, -Math.sin(BØJ)); // viftens midte
const LANGS = new THREE.Vector3(Math.sin(BØJ), 0, Math.cos(BØJ)); // langs væggen mod højre (rødt)
const AFSTAND = 6.2;
const HALV_SKALA = 3.5; // skalaens halve bredde på væggen
const HØJ_IND = 0.42; // strålens halve højde ved sprækken …
const HØJ_UD = 0.95; // … og på væggen
const FLADER = LAV_KVALITET ? 36 : 64;
const LINJER = 12; // højst så mange streger på én gang (neon)
const MØRKE = 5; // … og så mange mørke (Solens lys)
const SOL_FRA = new THREE.Vector3(-9.1, 11, 5.9); // herfra kommer solstrålen ned til spejlet
const PARKERING = {
  lampe: new THREE.Vector3(-3.6, 0, -3.0), flamme: new THREE.Vector3(-6.3, 0, 1.9), roer: new THREE.Vector3(-1.7, 0, -3.6),
  helium: new THREE.Vector3(-5.1, 0, -3.7), neon: new THREE.Vector3(-6.6, 0, -3.5),
  solen: new THREE.Vector3(1.6, 0, 2.5),
};
const SKÅL = { natrium: new THREE.Vector3(-7.2, 0, 3.2), lithium: new THREE.Vector3(-6.0, 0, 3.6), kalium: new THREE.Vector3(-4.8, 0, 3.5),
  strontium: new THREE.Vector3(-3.2, 0, 3.6), barium: new THREE.Vector3(-1.9, 0, 3.6), kobber: new THREE.Vector3(-0.6, 0, 3.6),
  blandet: new THREE.Vector3(-4.3, 0, 2.1), lilla: new THREE.Vector3(-4.3, 0, 2.1) }; // (udfordringernes skål står alene foran de andre)
const FLAMME_Y = 1.2; // brænderens top
const FRONT_TID = ROLIG ? 0.01 : 0.9; // sekunder fra prismet til væggen (lyset er bremset, "Ærligt talt")
const REGNBUE_TID = ROLIG ? 0.01 : 1.8; // … lampens regnbue er længere om det, så man når at se den folde sig ud
const GAS_LYS = { hydrogen: [2.6, 0.95, 1.7], helium: [2.5, 1.55, 0.85], neon: [3.4, 0.62, 0.1] }; // gassens lys i røret (lineært)
const SVAGE = ['kalium', 'lilla']; // de lilla flammer lyser svagere
const TÆND = 0.35; // lampen og røret lyser op, før lyset løber ud af prismet (fronten starter så langt under 0)
// Alle får bordet fra Blender (js/lys/bord-blender.js). Formerne herunder er nødløsningen, hvis det ikke kan hentes, og ?lysbord=gammel
// viser dem altid og henter intet (til at sammenligne, tests/vaerktoejer/lys-bord.mjs)
const VIL_HAVE = new URLSearchParams(location.search).get('lysbord') !== 'gammel';
const LAMPE = { pos: [-6, 9, 5.5], mål: [-2.2, 0, -0.4], styrke: 3.4, vinkel: 0.7, almindeligt: 0.42, mørkest: 0.1 };
const STØV = LAV_KVALITET ? 110 : 240; // støvkorn, der lyser op, hvor viften rammer dem

// Farverne fra lysFarve er valgt til skærmen (sRGB). Her regnes lyset lineært, så de laves om, ellers bliver de blege.
const lineær = (c) => c.map((x) => Math.min(1, x) ** 2.5);
const lysLineær = (nm) => lineær(lysFarve(nm));

export const VÆG = UD.clone().addScaledVector(TIL, AFSTAND); // væggens midte
export const vægPunkt = (nm, y = LYS_Y) => VÆG.clone().addScaledVector(LANGS, (påSkala(nm) * 2 - 1) * HALV_SKALA).setY(y);

// De mørke streger: så meget af regnbuen er der tilbage på et sted på skalaen (1 = det hele). Bunden er flad, så stregen kan ses
const MOERK = /* glsl */ `
  uniform int uMoerkAntal;
  uniform float uMoerkNu;
  uniform vec2 uMoerke[${MØRKE}];
  float moerkt(float u, float b) {
    float m = 1.0;
    for (int i = 0; i < uMoerkAntal; i++) {
      float d = (u - uMoerke[i].x) / b;
      m *= 1.0 - 0.94 * uMoerkNu * uMoerke[i].y * exp(-d * d * d * d);
    }
    return m;
  }`;
// Spektret som farve på et sted på skalaen (u 0-1): lampens regnbue eller fyrværkerisaltenes brede bånd fra en tekstur og de skarpe
// streger med en blød glød. uAntal er antallet af streger, så løkken ikke er længere end nødvendigt.
// b er stregens halve bredde: På væggen er den mindst ca. 3 pixel bred (fwidth), så den også ses på en telefon.
const SPEKTRUM = /* glsl */ `
  uniform sampler2D uRegnbue;
  uniform float uHel;
  uniform int uAntal;
  uniform vec2 uLinjer[${LINJER}];
  uniform vec3 uFarver[${LINJER}];
  ${MOERK}
  vec3 spektrum(float u, float b) {
    vec3 c = uHel * texture2D(uRegnbue, vec2(clamp(u, 0.0, 1.0), 0.5)).rgb * moerkt(u, 1.15 * b);
    for (int i = 0; i < uAntal; i++) {
      float d = abs(u - uLinjer[i].x) / b;
      c += uFarver[i] * uLinjer[i].y * (1.35 * exp(-d * d) + 0.08 * exp(-d * 0.25));
    }
    return c;
  }`;
const SLUT = /* glsl */ `
    #include <tonemapping_fragment>
    #include <colorspace_fragment>`;

// Øjet ser svagere og svagere ud mod begge ender af regnbuen
const lampeStyrke = (nm) => THREE.MathUtils.smoothstep(nm, 382, 425) * (1 - THREE.MathUtils.smoothstep(nm, 665, 745));
// Sollyset er stærkere i begge ender end lyset fra en glødetråd, mest i det violette
const solStyrke = (nm) => THREE.MathUtils.smoothstep(nm, 380, 405) * (1 - THREE.MathUtils.smoothstep(nm, 680, 752));
const HELE = { lampe: lampeStyrke, solen: solStyrke }; // de to kilder med alle farver
function spektrumTekstur(styrke) {
  const N = 512;
  const data = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) {
    const nm = SKALA[0] + ((i + 0.5) / N) * (SKALA[1] - SKALA[0]);
    const s = styrke(nm);
    const c = lysLineær(nm);
    for (let j = 0; j < 3; j++) data[i * 4 + j] = Math.round(255 * c[j] * s);
    data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, 1);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function lavLysbord() {
  const gruppe = new THREE.Group();
  const mat = (farve, ru = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ color: farve, roughness: ru, metalness: metal });
  const metal = mat(0x9aa4b5, 0.35, 0.85);
  const mørk = mat(0x1b1f2a, 0.7, 0.2);
  function net(geo, materiale, forælder, x = 0, y = 0, z = 0, skygge = true) {
    const m = new THREE.Mesh(geo, materiale);
    m.position.set(x, y, z);
    m.castShadow = skygge;
    m.receiveShadow = true;
    forælder.add(m);
    return m;
  }
  // De former, bordet fra Blender bytter ud (klæd i js/lys/bord-blender.js), efter hvor de hører til
  const skift = {};
  const byt = (navn, ...n) => (skift[navn] ??= []).push(...n);
  const lampeOver = lavLampe(gruppe, LAMPE);

  // ---------- Bordet, sprækken, prismet og væggen ----------
  const bordplade = net(new THREE.BoxGeometry(16.6, 0.3, 12.6), mat(0x241f2b, 0.82), gruppe, -0.5, -0.15, -2, false);
  const plade = new THREE.Shape([[-0.85, 0.35], [0.85, 0.35], [0.85, 3.1], [-0.85, 3.1]].map(([a, b]) => new THREE.Vector2(a, b)));
  plade.holes.push(new THREE.Path([[-0.04, LYS_Y - HØJ_IND], [-0.04, LYS_Y + HØJ_IND], [0.04, LYS_Y + HØJ_IND], [0.04, LYS_Y - HØJ_IND]].map(([a, b]) => new THREE.Vector2(a, b))));
  const pladeNet = net(new THREE.ExtrudeGeometry(plade, { depth: 0.07, bevelEnabled: false }), mørk, gruppe, SPRÆKKE_X, 0, 0);
  pladeNet.rotation.y = -Math.PI / 2;
  byt('sprække', pladeNet, net(new THREE.BoxGeometry(0.5, 0.35, 1.2), metal, gruppe, SPRÆKKE_X, 0.175, 0));

  const prisme = new THREE.Group();
  prisme.position.copy(MIDT);
  prisme.rotation.y = BØJ / 2; // strålen løber langs grundfladen inde i glasset
  const side = 1.6;
  const trekant = new THREE.Shape([[-side / 2, 0.34], [side / 2, 0.34], [0, 0.34 - side * 0.866]].map(([a, b]) => new THREE.Vector2(a, -b)));
  const glasGeo = new THREE.ExtrudeGeometry(trekant, { depth: 2.1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.8, 0);
  // Grundfladen vender væk fra kameraet (−z), dér bøjes lyset hen
  glasGeo.rotateY(Math.PI);
  const glas = new THREE.Mesh(glasGeo, new THREE.MeshPhysicalMaterial({ color: 0x16243c, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0, envMapIntensity: 2.6, side: THREE.DoubleSide, depthWrite: false }));
  glas.renderOrder = 3;
  const kanter = new THREE.LineSegments(new THREE.EdgesGeometry(glasGeo), new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.6 }));
  prisme.add(glas, kanter);
  byt('prisme', net(new THREE.CylinderGeometry(0.75, 0.85, 0.8, 40), mørk, prisme, 0, 0.4, 0));
  gruppe.add(prisme);

  const væg = new THREE.Group();
  væg.position.copy(VÆG).setY(0);
  væg.rotation.y = Math.atan2(-TIL.x, -TIL.z); // fladen (+z) vender mod prismet
  gruppe.add(væg);
  // (set forfra peger væggens lokale +x mod højre, altså mod rødt)
  // To halvdele, der glider fra hinanden, når væggen åbner sig til Solens kant (trin 4, js/lys/solkant.js)
  const vægMat = mat(0x232632, 0.9);
  const halvdele = [-1, 1].map((s) => {
    const h = new THREE.Group();
    net(new THREE.BoxGeometry(4.05, 3.9, 0.16), vægMat, h, s * 2.025, 2.05, -0.1);
    byt('væg', net(new THREE.BoxGeometry(4.15, 0.12, 0.5), metal, h, s * 2.075, 0.06, -0.1));
    væg.add(h);
    return h;
  });

  // Den jævne skala: en lille streg for hver 10 nm og en lang for hver 50
  const lærred = document.createElement('canvas');
  lærred.width = 1024;
  lærred.height = 48;
  const g = lærred.getContext('2d');
  g.fillStyle = '#c9d6f2';
  for (let nm = SKALA[0]; nm <= SKALA[1]; nm += 10) {
    const lang = nm % 50 === 0;
    g.fillRect(påSkala(nm) * 1021, 0, 3, lang ? 44 : 20);
  }
  const skalaTekstur = new THREE.CanvasTexture(lærred);
  const skala = new THREE.Mesh(new THREE.PlaneGeometry(HALV_SKALA * 2, 0.3), new THREE.MeshBasicMaterial({ map: skalaTekstur, transparent: true, opacity: 0.55, depthWrite: false }));
  skala.position.set(0, LYS_Y - HØJ_UD - 0.35, 0.02);
  væg.add(skala);

  // ---------- Lyset ----------
  const teksturer = { lampe: spektrumTekstur(lampeStyrke), solen: spektrumTekstur(solStyrke), ...Object.fromEntries(FYRSALTE.map((id) => [id, spektrumTekstur((nm) => båndStyrke(STREGKODER[id].bånd, nm))])) };
  const fælles = {
    uRegnbue: { value: teksturer.lampe }, uHel: { value: 0 }, uAntal: { value: 0 },
    uLinjer: { value: Array.from({ length: LINJER }, () => new THREE.Vector2(-1, 0)) },
    uFarver: { value: Array.from({ length: LINJER }, () => new THREE.Vector3()) },
    uFront: { value: 0 }, uVaeg: { value: 0 }, uTid: { value: 0 }, uFarve: { value: new THREE.Vector3(1, 1, 1) },
    uMoerkAntal: { value: 0 }, uMoerkNu: { value: 0 }, uMoerke: { value: Array.from({ length: MØRKE }, () => new THREE.Vector2(-1, 0)) },
    uH: { value: 400 }, // det halve af billedets højde i pixel (til støvkornenes størrelse)
  };
  const lysMat = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: fælles, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });

  // Spektret på væggen
  const spektrum = new THREE.Mesh(new THREE.PlaneGeometry(HALV_SKALA * 2, HØJ_UD * 2.3), lysMat(`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, `
    varying vec2 vUv;
    uniform float uVaeg;
    ${SPEKTRUM}
    void main() {
      float t = abs(vUv.y - 0.5) * 2.3;
      float m = 1.0 - smoothstep(0.82, 1.12, t);
      gl_FragColor = vec4(spektrum(vUv.x, max(0.0032, 1.8 * fwidth(vUv.x))) * m * uVaeg, 1.0);
      ${SLUT}
    }`));
  spektrum.position.set(0, LYS_Y, 0.03);
  spektrum.renderOrder = 2;
  væg.add(spektrum);

  // Viften: FLADER lodrette flader fra prismet til væggen. aU: plads på skalaen, aFarve: farven med styrken ganget på
  const antal = FLADER;
  const aU = new Float32Array(antal * 4);
  const aFarve = new Float32Array(antal * 12);
  const aST = new Float32Array(antal * 8);
  const index = [];
  for (let i = 0; i < antal; i++) {
    aST.set([0, -1, 1, -1, 1, 1, 0, 1], i * 8);
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const vifteGeo = new THREE.BufferGeometry();
  vifteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(antal * 12), 3));
  vifteGeo.setAttribute('aU', new THREE.BufferAttribute(aU, 1));
  vifteGeo.setAttribute('aFarve', new THREE.BufferAttribute(aFarve, 3));
  vifteGeo.setAttribute('aST', new THREE.BufferAttribute(aST, 2));
  vifteGeo.setIndex(index);
  const v3 = (v) => `vec3(${v.x.toFixed(4)}, ${v.y.toFixed(4)}, ${v.z.toFixed(4)})`;
  const PLADS = `
    vec3 plads(float u, float s) {
      vec3 fra = ${v3(UD)} + ${v3(LANGS)} * (u * 2.0 - 1.0) * 0.07;
      vec3 til = ${v3(VÆG)} + ${v3(LANGS)} * (u * 2.0 - 1.0) * ${HALV_SKALA.toFixed(3)};
      return mix(fra, til, s);
    }`;
  const vifte = new THREE.Mesh(vifteGeo, lysMat(`
    attribute float aU;
    attribute vec3 aFarve;
    attribute vec2 aST;
    varying vec3 vFarve;
    varying vec2 vST;
    varying vec3 vP;
    varying float vSkraa;
    ${PLADS}
    ${MOERK}
    void main() {
      vFarve = aFarve * moerkt(aU, 0.0105);
      vST = aST;
      vec3 p = plads(aU, aST.x);
      p.y += aST.y * mix(${HØJ_IND.toFixed(2)}, ${HØJ_UD.toFixed(2)}, aST.x);
      vP = p;
      // Flader, man ser næsten fra kanten, ligger tæt oven i hinanden på skærmen. De tones ned, så viften ikke bliver hvid på midten
      vec3 langs = plads(aU, 1.0) - plads(aU, 0.0);
      vec3 ud = normalize(vec3(langs.z, 0.0, -langs.x));
      vSkraa = abs(dot(ud, normalize(cameraPosition - p)));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`, `
    varying float vSkraa;
    varying vec3 vFarve;
    varying vec2 vST;
    varying vec3 vP;
    uniform float uFront;
    uniform float uTid;
    void main() {
      float s = vST.x;
      float front = 1.0 - smoothstep(uFront * 1.15 - 0.15, uFront * 1.15, s);
      float hojde = 1.0 - smoothstep(0.55, 1.0, abs(vST.y));
      // Støv i luften: lyset ses kun, fordi det rammer noget
      float stov = 0.86 + 0.14 * sin(vP.x * 2.1 + vP.y * 3.0 + uTid * 0.35) * sin(vP.z * 1.7 - vP.y * 2.2 + uTid * 0.22);
      gl_FragColor = vec4(vFarve * front * hojde * stov * mix(0.22, 1.7, vSkraa) * mix(1.0, 0.14, smoothstep(0.35, 0.95, s)), 1.0);
      ${SLUT}
    }`));
  vifte.frustumCulled = false;
  vifte.renderOrder = 4;
  gruppe.add(vifte);

  // Støvkorn i viften: De svæver langsomt og har farven dér, hvor de er. position: plads på skalaen, afstanden og højden (0-1).
  // Pladsen på skalaen og farven (aFarve) skifter med spektret (farvStøv), så alle korn altid er i lyset.
  const støvPlads = new Float32Array(STØV * 3);
  const støvTal = new Float32Array(STØV * 2);
  for (let i = 0; i < STØV; i++) {
    støvPlads.set([Math.random(), 0.08 + 0.88 * Math.random(), Math.random()], i * 3);
    støvTal.set([Math.random(), Math.random()], i * 2);
  }
  const støvGeo = new THREE.BufferGeometry();
  støvGeo.setAttribute('position', new THREE.BufferAttribute(støvPlads, 3));
  støvGeo.setAttribute('aTal', new THREE.BufferAttribute(støvTal, 2));
  støvGeo.setAttribute('aFarve', new THREE.BufferAttribute(new Float32Array(STØV * 3), 3));
  const støvU = Float32Array.from({ length: STØV }, (_, i) => støvPlads[i * 3]);
  function farvStøv(id) {
    const { linjer = [], bånd = [] } = STREGKODER[id] ?? {};
    const bredde = bånd.reduce((s, [a, b]) => s + b - a, 0);
    const farve = støvGeo.attributes.aFarve;
    for (let i = 0; i < STØV; i++) {
      const r = støvU[i], valg = støvTal[i * 2];
      let nm = SKALA[0] + r * (SKALA[1] - SKALA[0]), styrke = HELE[id]?.(nm) ?? 0;
      if (bånd.length && (valg > 0.15 || !linjer.length)) {
        let rest = r * bredde;
        const b = bånd.find(([fra, til]) => (rest -= til - fra) <= 0) ?? bånd[0];
        nm = b[1] + rest;
        styrke = b[2];
      } else if (linjer.length) {
        const l = linjer[Math.floor(valg * (bånd.length ? 1 / 0.15 : 1) * linjer.length) % linjer.length];
        nm = l[0] + (r - 0.5) * 3.2;
        styrke = l[1];
      }
      støvPlads[i * 3] = påSkala(nm);
      farve.setXYZ(i, ...lysLineær(nm).map((x) => x * styrke));
    }
    støvGeo.attributes.position.needsUpdate = farve.needsUpdate = true;
  }
  const støv = new THREE.Points(støvGeo, lysMat(`
    attribute vec2 aTal;
    attribute vec3 aFarve;
    varying vec3 vFarve;
    uniform float uFront, uTid, uH;
    ${PLADS}
    ${MOERK}
    void main() {
      float s = position.y + 0.03 * sin(uTid * 0.13 + aTal.y * 40.0);
      vec3 p = plads(position.x, s);
      p.y += (position.z * 1.7 - 0.85) * mix(${HØJ_IND.toFixed(2)}, ${HØJ_UD.toFixed(2)}, s) + 0.09 * sin(uTid * 0.21 + aTal.x * 50.0);
      float front = 1.0 - smoothstep(uFront * 1.15 - 0.15, uFront * 1.15, s);
      vFarve = aFarve * moerkt(position.x, 0.0105) * front * (0.45 + 0.55 * sin(uTid * (0.5 + aTal.y) + aTal.x * 30.0)) * 2.2;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1.5, (0.018 + 0.03 * aTal.y * aTal.y) * projectionMatrix[1][1] * uH / -mv.z);
    }`, `
    varying vec3 vFarve;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(max(vFarve, 0.0) * (1.0 - smoothstep(0.3, 1.0, d)), 1.0);
      ${SLUT}
    }`));
  støv.frustumCulled = false;
  støv.renderOrder = 5;
  gruppe.add(støv);

  // Skæret på bordet under viften (samme spektrum, svagt), så farverne også ligger på bordet
  const skærGeo = new THREE.PlaneGeometry(1, 1, 24, 1);
  const skær = new THREE.Mesh(skærGeo, lysMat(`
    varying vec2 vUv;
    ${PLADS}
    void main() { vUv = uv; vec3 p = plads(uv.x, uv.y); p.y = 0.05; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`, `
    varying vec2 vUv;
    uniform float uFront;
    ${SPEKTRUM}
    void main() {
      float s = vUv.y;
      float front = 1.0 - smoothstep(uFront * 1.15 - 0.15, uFront * 1.15, s);
      gl_FragColor = vec4(spektrum(vUv.x, 0.006) * front * smoothstep(0.12, 0.5, s) * 0.2, 1.0);
      ${SLUT}
    }`));
  skær.frustumCulled = false;
  skær.renderOrder = 1;
  gruppe.add(skær);

  // Strålen før prismet: fra kilden til sprækken (blød), fra sprækken til prismet og inde i glasset (smal)
  function stråle(fra, til, h0, h1, styrke, tænd = 'smoothstep(0.0, 0.06, uFront)') {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([fra.x, LYS_Y - h0, fra.z, til.x, LYS_Y - h1, til.z, til.x, LYS_Y + h1, til.z, fra.x, LYS_Y + h0, fra.z], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, -1, 1, -1, 1, 1, 0, 1], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(geo, lysMat(`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, `
      varying vec2 vUv;
      uniform vec3 uFarve;
      uniform float uFront;
      void main() {
        float m = 1.0 - smoothstep(0.4, 1.0, abs(vUv.y));
        gl_FragColor = vec4(uFarve * m * ${styrke.toFixed(2)} * ${tænd}, 1.0);
        ${SLUT}
      }`));
    m.renderOrder = 4;
    gruppe.add(m);
    return m;
  }
  const IND = new THREE.Vector3(-UD.x, 0, 0);
  stråle(new THREE.Vector3(KILDE.x + 0.35, 0, 0), new THREE.Vector3(SPRÆKKE_X - 0.08, 0, 0), 0.25, 0.8, 0.12);
  const bagStråle = stråle(new THREE.Vector3(BAG.x + 0.35, 0, 0), new THREE.Vector3(KILDE.x, 0, 0), 0.22, 0.42, 0.2);
  bagStråle.visible = false;
  stråle(new THREE.Vector3(SPRÆKKE_X, 0, 0), IND, HØJ_IND, HØJ_IND, 0.75);
  stråle(IND, new THREE.Vector3(UD.x, 0, UD.z), HØJ_IND, HØJ_IND, 0.6);
  const sprækkeGlød = glød(0xffffff, 1.5, 0);
  sprækkeGlød.position.set(SPRÆKKE_X - 0.1, LYS_Y, 0);
  gruppe.add(sprækkeGlød);

  // ---------- Kilderne ----------
  const kilder = {};
  for (const id of Object.keys(PARKERING)) {
    const gr = new THREE.Group();
    gr.position.copy(PARKERING[id]);
    gruppe.add(gr);
    kilder[id] = { id, gruppe: gr, mål: PARKERING[id].clone(), trukket: false };
  }
  // Gasbrænderen
  const b = kilder.flamme.gruppe;
  byt('kilder', net(new THREE.CylinderGeometry(0.42, 0.52, 0.16, 32), mørk, b, 0, 0.08, 0),
    net(new THREE.CylinderGeometry(0.12, 0.12, 0.95, 20), metal, b, 0, 0.62, 0),
    net(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 20), metal, b, 0, 0.42, 0),
    net(new THREE.CylinderGeometry(0.15, 0.13, 0.12, 20), metal, b, 0, FLAMME_Y - 0.08, 0));
  const flamme = lavFlamme({ bredde: 0.36, højde: 1.55 });
  flamme.gruppe.position.y = FLAMME_Y;
  b.add(flamme.gruppe);
  // Lampen med glødetråden
  const l = kilder.lampe.gruppe;
  byt('kilder', net(new THREE.CylinderGeometry(0.4, 0.5, 0.2, 32), mørk, l, 0, 0.1, 0),
    net(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 16), metal, l, 0, 0.7, 0),
    net(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 24), metal, l, 0, 1.38, 0));
  const kolbe = net(new THREE.SphereGeometry(0.42, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0x141b28, transparent: true, opacity: 0.35, roughness: 0.05, envMapIntensity: 2.4, depthWrite: false }), l, 0, LYS_Y, 0, false);
  kolbe.renderOrder = 3;
  const trådMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  net(new THREE.TorusGeometry(0.13, 0.022, 8, 24, Math.PI), trådMat, l, 0, LYS_Y - 0.02, 0, false);
  // To glød oven i hinanden: en lille og en stor, svag. (Én stor alene får en kant, man kan se.)
  const lampeGlød = glød(0xffe6bd, 1.9, 0);
  const lampeSkær = glød(0xffd9a0, 4.6, 0);
  for (const x of [lampeGlød, lampeSkær]) {
    x.position.y = LYS_Y;
    l.add(x);
  }
  // Rørene med gas (hydrogen, helium og neon)
  const rør = Object.entries(RØR).map(([id, gas]) => {
    const r = kilder[id].gruppe;
    byt('kilder', net(new THREE.BoxGeometry(0.8, 0.2, 0.8), mørk, r, 0, 0.1, 0), net(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 12), metal, r, 0, 1.6, -0.3));
    for (const y of [0.75, 3.05]) byt('kilder', net(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 20), metal, r, 0, y, 0), net(new THREE.BoxGeometry(0.08, 0.08, 0.34), metal, r, 0, y, -0.16));
    const rørGlas = net(new THREE.CylinderGeometry(0.13, 0.13, 2.1, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x1b2536, transparent: true, opacity: 0.35, roughness: 0.05, envMapIntensity: 2.4, depthWrite: false }), r, 0, LYS_Y, 0, false);
    rørGlas.renderOrder = 6;
    const gasMat = new THREE.MeshBasicMaterial({ color: 0x000000, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    net(new THREE.CylinderGeometry(0.075, 0.075, 2.05, 16), gasMat, r, 0, LYS_Y, 0, false);
    const rørGlød = glød(new THREE.Color(...FARVE[gas]), 1, 0);
    rørGlød.scale.set(1.3, 3.4, 1);
    rørGlød.position.y = LYS_Y;
    r.add(rørGlød);
    return { gas, gasMat, rørGlød };
  });

  // Spejlet, der sender Solens lys ind gennem sprækken, og strålen ned til det
  const spejl = kilder.solen.gruppe;
  byt('kilder', net(new THREE.CylinderGeometry(0.38, 0.48, 0.16, 32), mørk, spejl, 0, 0.08, 0), net(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 16), metal, spejl, 0, 0.75, 0));
  const plads0 = new THREE.Vector3(KILDE.x, LYS_Y, 0);
  const ned = plads0.clone().sub(SOL_FRA).normalize();
  const skive = new THREE.Group();
  skive.position.y = LYS_Y;
  // Spejlets flade peger midt imellem vejen tilbage til Solen og vejen hen til sprækken
  skive.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0).sub(ned).normalize());
  spejl.add(skive);
  byt('kilder', net(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 40), metal, skive, 0, -0.045, 0));
  const spejlMat = new THREE.MeshStandardMaterial({ color: 0x8ea4c4, roughness: 0.85, emissive: 0xffe9c4, emissiveIntensity: 0 }); // (mat, ellers blænder bordlampen i det)
  net(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 40), spejlMat, skive, 0, 0, 0, false);
  const spejlGlød = glød(0xfff0d2, 2.6, 0);
  spejlGlød.position.y = LYS_Y;
  spejl.add(spejlGlød);
  // Strålen er et rør, der er klarest på midten (hvor man ser lige på fladen) og toner ud mod toppen
  const solLængde = plads0.distanceTo(SOL_FRA);
  const uSol = { value: 0 };
  const solStråle = new THREE.Group();
  solStråle.position.copy(plads0);
  solStråle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ned.clone().negate());
  solStråle.visible = false;
  const solRør = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.44, solLængde, 40, 1, true).translate(0, solLængde / 2, 0), new THREE.ShaderMaterial({
    uniforms: { uSol, uTid: fælles.uTid }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vN, vV;
      varying vec2 vUv;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal;
        vV = -mv.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vN, vV;
      varying vec2 vUv;
      uniform float uSol, uTid;
      void main() {
        float midt = abs(dot(normalize(vN), normalize(vV)));
        float ned = (0.35 + 0.65 * smoothstep(0.7, 0.05, vUv.y)) * smoothstep(0.97, 0.5, vUv.y); // klarest ved spejlet, og ingen kant i toppen
        float stov = 0.88 + 0.12 * sin(vUv.y * 21.0 + uTid * 0.4) * sin(vUv.x * 19.0 - uTid * 0.23);
        // Lyset løber ned gennem luften, når det tændes
        float front = smoothstep(1.0 - uSol * 1.25, 1.25 - uSol * 1.25, vUv.y);
        gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * midt * midt * ned * stov * front * 0.95, 1.0);
        ${SLUT}
      }`,
  }));
  solRør.renderOrder = 5;
  solStråle.add(solRør);
  gruppe.add(solStråle);

  // Skålene og skeerne (en tråd med en løkke, som man holder salt i flammen med)
  const profil = [[0.0, 0.03], [0.26, 0.03], [0.4, 0.16], [0.5, 0.36], [0.46, 0.36], [0.37, 0.2], [0.24, 0.1], [0.0, 0.09]].map(([x, y]) => new THREE.Vector2(x, y));
  const skålGeo = new THREE.LatheGeometry(profil, 40);
  const porcelæn = mat(0xc9cedb, 0.4);
  const hvidt = mat(0xffffff, 0.95);
  const kobbersalt = mat(0x4fb8a6, 0.95); // kobberchlorid er blågrønt, de andre salte er hvide
  const ekstra = [kilder.helium.gruppe, kilder.neon.gruppe, kilder.solen.gruppe]; // det, der kun står på bordet i laboratoriet
  const skeer = {};
  const skåle = {};
  const gåder = {}; // udfordringernes salte: skålen, bunken og skeen
  const saltTing = {}; // … og de samme tre for alle salte
  const HVILE = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.45, 0.75, 0.3).normalize());
  const I_FLAMMEN = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.35, 0.18, 0.9).normalize());
  for (const id of [...ALLE_SALTE, ...GÅDESALTE]) {
    const saltMat = id === 'kobber' ? kobbersalt : hvidt;
    const skål = net(skålGeo, porcelæn, gruppe, SKÅL[id].x, 0, SKÅL[id].z);
    const bunke = net(new THREE.SphereGeometry(0.37, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), saltMat, gruppe, SKÅL[id].x, 0.17, SKÅL[id].z);
    bunke.scale.y = 0.55;
    const ske = new THREE.Group();
    net(new THREE.IcosahedronGeometry(0.075, 1), saltMat, ske);
    byt('skeer', net(new THREE.TorusGeometry(0.09, 0.016, 8, 20), metal, ske), net(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), metal, ske, 0, 0.53, 0),
      net(new THREE.CylinderGeometry(0.05, 0.045, 0.55, 12), mat(0x6b4a34, 0.7), ske, 0, 1.2, 0));
    skåle[id] = skål;
    const hjem = SKÅL[id].clone().setY(0.4);
    ske.position.copy(hjem);
    ske.quaternion.copy(HVILE);
    gruppe.add(ske);
    saltTing[id] = [skål, bunke, ske];
    if (FYRSALTE.includes(id)) ekstra.push(skål, bunke, ske);
    if (GÅDESALTE.includes(id)) {
      gåder[id] = [skål, bunke, ske];
      for (const x of gåder[id]) x.visible = false;
    }
    skeer[id] = { id, gruppe: ske, hjem, trukket: false };
  }

  // Ringen på bordet: pladsen foran sprækken
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.74, 48).rotateX(-Math.PI / 2), ringMat);
  ring.position.copy(KILDE).setY(0.02);
  gruppe.add(ring);

  // To lamper følger lyset: én ved kilden (flammens farve på bordet) og én foran væggen
  const kildeLys = new THREE.PointLight(0xffffff, 0, 9, 1.6);
  const vægLys = new THREE.PointLight(0xffffff, 0, 9, 1.6);
  vægLys.position.copy(VÆG).addScaledVector(TIL, -1.6).setY(1.4);
  gruppe.add(kildeLys, vægLys);

  // ---------- Tilstanden ----------
  let salt = null; // saltet, der skal være i flammen …
  let iFlammen = null; // … og det, der er nået derhen
  let plads = null; // kilden, der hører til foran sprækken
  let vist = null; // det lys, der går gennem prismet nu ('lampe', et grundstof eller null)
  let front = 0;
  let ventLys = 0; // sekunder, til lyset tændes (så kameraet når frem først)
  let frontTid = FRONT_TID; // introturen har et langsommere lys (film)
  let vægNu = 0;
  let visRing = false;
  let bagved = false; // lampen hører til bag flammen, så lyset går gennem den
  let mørkId = null; // stregkoden med de mørke streger, der tegnes nu
  let mørkNu = 0;
  let åben = 0; // væggen: 0 lukket, 1 helt åben
  let tid = 0;
  const tV = new THREE.Vector3();
  const farveNu = new THREE.Color();

  const påPlads = (id, p = KILDE) => !kilder[id].trukket && kilder[id].gruppe.position.distanceTo(p) < 0.12;
  const bagfra = () => bagved && plads === 'flamme' && påPlads('lampe', BAG); // lampen lyser gennem flammen
  const lysetNu = () => (plads && påPlads(plads) ? { lampe: 'lampe', solen: 'solen', flamme: bagfra() ? 'lampe' : bagved ? null : iFlammen, ...RØR }[plads] : null);
  // De mørke streger, der skal være på væggen: Solens er der fra starten, flammens kommer, når regnbuen er fremme
  const mørkMål = () => (vist === 'solen' ? 'solen' : vist === 'lampe' && bagfra() && vægNu > 0.9 ? mørkKode(iFlammen) : null);
  function sætMørke(id) {
    mørkId = id;
    const mørke = STREGKODER[id]?.mørke ?? [];
    fælles.uMoerkAntal.value = mørke.length;
    mørke.forEach(([nm, dybde], i) => fælles.uMoerke.value[i].set(påSkala(nm), dybde));
  }
  // Det, der står på væggen, som en stregkode
  const kode = () => (vist === 'lampe' && mørkId && mørkNu > 0.9 ? mørkId : vist);

  // Skriver et nyt spektrum i shaderne og viften
  function sætSpektrum(id) {
    vist = id;
    front = HELE[id] || Object.values(RØR).includes(id) ? -TÆND : 0;
    sætMørke(id === 'solen' ? id : null);
    mørkNu = id === 'solen' ? 1 : 0;
    vægNu = 0;
    const { linjer = [], bånd = [] } = STREGKODER[id] ?? {};
    fælles.uHel.value = HELE[id] ? 0.8 : bånd.length ? 0.85 : 0;
    if (teksturer[id]) fælles.uRegnbue.value = teksturer[id];
    fælles.uAntal.value = linjer.length;
    farvStøv(id);
    for (let i = 0; i < LINJER; i++) {
      const [nm, styrke] = linjer[i] ?? [0, 0];
      fælles.uLinjer.value[i].set(nm ? påSkala(nm) : -1, styrke);
      if (nm) fælles.uFarver.value[i].fromArray(lysLineær(nm));
    }
    if (id) fælles.uFarve.value.fromArray(lineær(FARVE[id]));
    let n = 0;
    const flade = (nm, styrke, forskyd = 0) => {
      const c = lysLineær(nm).map((x) => x * styrke);
      for (let k = 0; k < 4; k++) {
        aU[n * 4 + k] = påSkala(nm + forskyd);
        aFarve.set(c, (n * 4 + k) * 3);
      }
      n++;
    };
    if (HELE[id]) {
      for (let i = 0; i < antal; i++) {
        const nm = 395 + (i / (antal - 1)) * 325;
        flade(nm, (3 / antal) * HELE[id](nm));
      }
    } else {
      // Mange streger (neon) deles om lyset, ellers bliver viften hvid ved prismet
      const del = 0.27 * Math.min(1, 2.7 / linjer.reduce((s, l) => s + l[1], 0.01));
      for (const [nm, styrke] of linjer) for (const f of [-1.3, 0, 1.3]) flade(nm, del * styrke, f);
      // Et bånd får flader efter sin bredde, og lyset fordeles på dem
      const bredde = bånd.reduce((s, [a, b]) => s + b - a, 0);
      const fri = antal - n - bånd.length;
      for (const [a, b, styrke] of bånd) {
        const m = 1 + Math.floor((fri * (b - a)) / bredde);
        for (let i = 0; i < m; i++) flade(a + ((i + 0.5) / m) * (b - a), (styrke * 2.6 * (b - a)) / bredde / m);
      }
    }
    vifteGeo.setDrawRange(0, n * 6);
    vifteGeo.attributes.aU.needsUpdate = true;
    vifteGeo.attributes.aFarve.needsUpdate = true;
  }
  sætSpektrum(null);

  // Lampens skygger regnes kun igen, når en kilde eller en ske har flyttet sig siden sidst
  const flytbare = [...Object.values(kilder), ...Object.values(skeer)].map((s) => ({ gruppe: s.gruppe, sted: new THREE.Vector3(Infinity), drejning: new THREE.Quaternion() }));
  function harFlyttetSig() {
    let flyttet = false;
    for (const f of flytbare) {
      if (f.sted.distanceToSquared(f.gruppe.position) < 1e-6 && f.drejning.angleTo(f.gruppe.quaternion) < 0.002) continue;
      f.sted.copy(f.gruppe.position);
      f.drejning.copy(f.gruppe.quaternion);
      flyttet = true;
    }
    return flyttet;
  }

  function opdater(dt, kamera) {
    tid += dt;
    const k = 1 - Math.exp(-dt * 7);
    for (const s of Object.values(kilder)) if (!s.trukket) s.gruppe.position.lerp(s.mål, k);
    // Skeerne: hjem i skålen eller ind i flammen (som følger brænderen)
    tV.copy(kilder.flamme.gruppe.position).add({ x: 0, y: FLAMME_Y + 0.42, z: 0.04 });
    for (const s of Object.values(skeer)) {
      if (s.trukket) continue;
      const ind = s.id === salt;
      s.gruppe.position.lerp(ind ? tV : s.hjem, k);
      s.gruppe.quaternion.slerp(ind ? I_FLAMMEN : HVILE, k);
      if (ind && iFlammen !== s.id && s.gruppe.position.distanceTo(tV) < 0.25) iFlammen = s.id;
    }
    if (iFlammen && (iFlammen !== salt || skeer[iFlammen].trukket)) iFlammen = null;
    if (iFlammen !== flammeSalt) {
      flammeSalt = iFlammen;
      flamme.sæt({ salt: iFlammen ? farveNu.setRGB(...lineær(FARVE[iFlammen])).multiplyScalar(SVAGE.includes(iFlammen) ? 2.4 : 4).clone() : null });
    }
    flamme.opdater(dt, kamera);

    // Lyset: slukker, når kilden skifter, og løber så fra prismet til væggen
    ventLys = Math.max(0, ventLys - dt);
    const mål = ventLys > 0 ? null : lysetNu();
    if (mål !== vist) {
      front -= dt * 6;
      vægNu = Math.min(vægNu, Math.max(0, front));
      if (front <= 0) sætSpektrum(mål);
    } else if (vist) {
      front = Math.min(1, front + dt / (front < 0 ? 1 : HELE[vist] ? REGNBUE_TID : frontTid));
      if (front >= 1) vægNu += (1 - vægNu) * (1 - Math.exp(-dt * 5));
    }
    // De mørke streger brænder sig ind i regnbuen (og ud igen, når saltet skifter)
    const mørkSkal = mørkMål();
    if (mørkSkal !== mørkId) {
      mørkNu = Math.max(0, mørkNu - dt * 4);
      if (mørkNu <= 0 || !mørkId) sætMørke(mørkSkal);
    } else if (mørkId) mørkNu = ROLIG ? 1 : Math.min(1, mørkNu + dt / 1.4);
    fælles.uMoerkNu.value = mørkNu * mørkNu * (3 - 2 * mørkNu);
    bagStråle.visible = bagfra() && vist === 'lampe';
    fælles.uFront.value = Math.max(0, front);
    fælles.uVaeg.value = vægNu;
    if (!ROLIG) fælles.uTid.value = tid;
    fælles.uH.value = verden.renderer.domElement.height / 2;

    // Lampen og røret lyser kun foran sprækken
    const lampeOn = vist === 'lampe' ? THREE.MathUtils.clamp((front + TÆND) * 4, 0, 1) : 0;
    trådMat.color.setRGB(6 * lampeOn, 4.6 * lampeOn, 2.8 * lampeOn);
    lampeGlød.material.opacity = 0.3 * lampeOn;
    lampeSkær.material.opacity = 0.07 * lampeOn;
    for (const { gas, gasMat, rørGlød } of rør) {
      const rørOn = (vist === gas ? THREE.MathUtils.clamp((front + TÆND) * 4, 0, 1) : 0) * (ROLIG ? 1 : 0.95 + 0.05 * Math.sin(tid * 31));
      gasMat.color.setRGB(...GAS_LYS[gas]).multiplyScalar(rørOn);
      rørGlød.material.opacity = 0.55 * rørOn;
    }
    uSol.value = vist === 'solen' ? THREE.MathUtils.clamp((front + TÆND) * 2, 0, 1) : 0;
    solStråle.visible = uSol.value > 0;
    spejlGlød.material.opacity = 0.2 * uSol.value;
    spejlMat.emissiveIntensity = 1.1 * uSol.value;
    const f = vist ? lineær(FARVE[vist]) : null;
    sprækkeGlød.material.opacity = f ? 0.28 * Math.max(0, front) : 0;
    if (f) sprækkeGlød.material.color.setRGB(...f);

    // Lampernes farve: flammens, når der er salt i den, ellers det, der står foran sprækken
    const sted = f && vist !== iFlammen && !bagved ? plads : 'flamme';
    const sk = sted !== 'flamme' ? f : iFlammen ? lineær(FARVE[iFlammen]) : [0.15, 0.28, 1];
    kildeLys.position.copy(kilder[sted].gruppe.position).setY(LYS_Y);
    kildeLys.color.setRGB(...sk);
    const ks = sted === 'flamme' ? (iFlammen ? (SVAGE.includes(iFlammen) ? 3.4 : 5) : 1.4) * flamme.nu.lys : 3.6 * Math.max(0, front);
    kildeLys.intensity += (ks - kildeLys.intensity) * (1 - Math.exp(-dt * 6));
    if (f) vægLys.color.setRGB(...f);
    vægLys.intensity = 4.5 * vægNu * (HELE[vist] ? 1 : 0.7);

    ringMat.opacity += ((visRing ? 0.75 + (ROLIG ? 0 : 0.2 * Math.sin(tid * 3.4)) : 0) - ringMat.opacity) * (1 - Math.exp(-dt * 8));
    lampeOver.opdater(dt, åben > 0 ? 1 : ryddet ? 0.5 : vist || ventLys > 0 ? 0.92 : 0.35);
    if (harFlyttetSig() || nySkygge) {
      lampeOver.nytSkygge();
      ny?.flyttet();
    }
    nySkygge = false;
    ny?.opdater({ lampe: lampeOver.lys.intensity / LAMPE.styrke, midt: ryddet ? 0 : 1, væg: 1 - åben });
  }
  let flammeSalt = null;
  let nySkygge = false; // noget er kommet frem eller væk på bordet
  let ryddet = null; // det, der er skjult, mens man ser på ét atom (js/lys/trin.js)

  // Bordet fra Blender (ikke med ?lysbord=gammel): hentes, når delen åbnes første gang. Imens er bordet skjult, og tiden på det står stille,
  // og kommer det ikke i tide, vises det gamle (js/blender/hent.js)
  let ny = null;
  let henter = null;
  let fremme = false;
  const frem = () => { gruppe.visible = nySkygge = true; };
  const hentModel = () => lavHentModel({
    gammel: !VIL_HAVE, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()),
    gruppe, aktiv: () => fremme, vis: frem,
    klæd(p) {
      p.klæd({ gruppe, skift, bordplade, prisme, halvdele, kilder, skive, skåle, skeer });
      ny = p;
      ny.opdater({ lampe: lampeOver.lys.intensity / LAMPE.styrke, midt: 1, væg: 1 });
      nySkygge = true;
    },
  });

  return {
    gruppe,
    // Bordet kommer frem eller skjules, og lampen over det med
    vis(ja) {
      fremme = ja;
      if (!ja) {
        henter?.luk();
        gruppe.visible = false;
        lampeOver.sluk();
        return;
      }
      lampeOver.tænd();
      henter ??= hentModel();
      if (henter.åbn()) frem();
    },
    klar: () => gruppe.visible, // falsk, mens bordet hentes
    blender: () => (VIL_HAVE ? { på: Boolean(ny), ...ny?.tilstand() } : null), // (til testen og målingen)
    lampe: lampeOver,
    kilder,
    skeer,
    opdater,
    // Stiller scenen op uden at glide (ved start af et trin)
    // vent: sekunder i mørke, før lyset tændes
    opstil({ salt: s = null, kilde = null, vent = 0 } = {}) {
      ventLys = ROLIG ? 0 : vent;
      salt = s;
      plads = kilde;
      bagved = false;
      for (const x of Object.values(kilder)) {
        x.trukket = false;
        x.mål.copy(x.id === kilde ? KILDE : PARKERING[x.id]);
        x.gruppe.position.copy(x.mål);
      }
      for (const x of Object.values(skeer)) {
        x.trukket = false;
        if (x.id === s) continue;
        x.gruppe.position.copy(x.hjem);
        x.gruppe.quaternion.copy(HVILE);
      }
      flamme.sæt({ lys: 1, sod: 0 });
      if (ventLys > 0 || lysetNu() !== vist) sætSpektrum(null);
    },
    holdSalt(id) { salt = id; },
    // bag: lampen skal stå bag flammen, så dens lys går gennem den (kun med et salt, der giver en mørk streg)
    stil(id, bag = false) {
      plads = id;
      bagved = bag && id === 'flamme' && Boolean(mørkKode(salt));
      ventLys = 0;
      for (const x of Object.values(kilder)) x.mål.copy(x.id === id ? KILDE : bagved && x.id === 'lampe' ? BAG : PARKERING[x.id]);
    },
    ring(til, sted = KILDE) { visRing = til; if (til) ring.position.set(sted.x, 0.02, sted.z); },
    bag: () => bagved,
    // Laboratoriet har også fyrværkeriets salte og rørene med helium og neon. I turen er de væk
    heleBordet(til) {
      if (ekstra[0].visible !== til) nySkygge = true;
      for (const x of ekstra) x.visible = til;
    },
    // Udfordringens salt står kun på bordet, mens den er i gang (null: væk igen, også fra flammen)
    gådesalt(id) {
      nySkygge = true;
      for (const [navn, dele] of Object.entries(gåder)) {
        for (const x of dele) x.visible = navn === id;
        if (navn === id) continue;
        if (salt === navn) salt = null;
        if (iFlammen === navn) iFlammen = null;
        skeer[navn].gruppe.position.copy(skeer[navn].hjem);
        skeer[navn].gruppe.quaternion.copy(HVILE);
      }
    },
    // "Elektronens trin": Kun bordpladen og væggen står tilbage, så der er plads til atomet og trappen
    ryd(til) {
      if (til === Boolean(ryddet)) return;
      bordplade.visible = væg.visible = true;
      if (til) ryddet = gruppe.children.filter((x) => x.visible && !x.isLight && x !== bordplade && x !== væg && !x.userData.bliver);
      for (const x of ryddet) x.visible = !til;
      if (!til) ryddet = null;
      nySkygge = true;
    },
    // Introturen (js/lys.js): kun røret, sprækken, prismet og væggen, og lyset er sek sekunder om vejen fra prismet til væggen (null: som før)
    film(sek) {
      frontTid = sek && !ROLIG ? sek : FRONT_TID;
      if (sek) for (const id of ['hydrogen', null]) sætSpektrum(id); // (regnet én gang på forhånd, så det første billede med lys ikke hakker)
      for (const x of [kilder.flamme.gruppe, kilder.lampe.gruppe, ...SALTE.flatMap((id) => saltTing[id])]) x.visible = !sek;
      kanter.material.opacity = sek ? 0.3 : 0.6; // (tæt på ligner stregerne en tegning og ikke glas)
      glas.material.roughness = sek ? 0.35 : 0.04; // (ellers spejler glasset røret som en lysende kugle)
      flamme.sæt({ lys: sek ? 0 : 1 }); // (ellers lyser den blåt på bordet, selv om den er skjult)
      nySkygge = true;
    },
    // Mens sværmens gas dækker det hele, tegnes bordpladen og væggen ikke (ryd viser dem igen)
    flader(til) { bordplade.visible = væg.visible = til; },
    // Hvor klart streg nr. i på væggen lyser (1 er dens egen styrke)
    stregStyrke(i, k) { fælles.uLinjer.value[i].y = (STREGKODER[vist]?.linjer[i]?.[1] ?? 0) * k; },
    // Væggens halvdele glider ud til siderne (k: 0-1), og skalaen toner væk
    åbnVæg(k) {
      if (k > 0 !== åben > 0) flamme.gruppe.visible = k <= 0; // (gassen er slukket, mens væggen er åben)
      åben = k;
      halvdele.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 7.5 * k; h.visible = k < 1; });
      skala.material.opacity = 0.55 * (1 - k);
    },
    salt: () => salt,
    iFlammen: () => iFlammen,
    plads: () => plads,
    lyset: kode,
    // Spektret står på væggen, og de mørke streger er også nået frem
    fremme: () => vist !== null && vist === lysetNu() && vægNu > 0.9 && (!mørkMål() || (mørkId === mørkMål() && mørkNu > 0.9)),
    flammePunkt: (v) => v.copy(kilder.flamme.gruppe.position).setY(FLAMME_Y + 0.6),
    tilstand: () => ({ åben, salt, iFlammen, plads, vist, bag: bagved, mørk: mørkId, mørkNu, solstråle: uSol.value, front, væg: vægNu, flamme: flamme.tilstand(), flader: vifteGeo.drawRange.count / 6, skygger: lampeOver.tilstand().regnet }),
  };
}
