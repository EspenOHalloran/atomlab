// Låsens scene (Kvantefysik, forløb 5 "Låsen, alle kan smække"): bordet, kassen, hængelåsen, nøglen, de to blokke og primtalshjulet, og
// hvordan de flytter sig. Formerne er fra Blender (laas-blender.js), eller enkle klodser, hvis filen mangler (?simpel). Tallene, tegningen,
// lyspunkterne på vejen og gløden er i koden, for de skifter. Styringen, turen og teksterne står i js/kvante-laas.js og js/data/laas.js.
// Scenen har fem måder: kassen (trin 1), blokkene (trin 2), hjulet (trin 3), rytmen (trin 4, kransen er i js/kvante/laas-krans.js) og skiftet
// (trin 5, den nye lås og hylden er i js/kvante/laas-hylde.js). Laboratoriets egen lås (måden 'egen') er i js/kvante/laas-egen.js.
// På rejsen står kassen og kameraet stille, og bordet og lyspunkterne glider forbi. Det er den samme bevægelse, set fra kassen.
import * as THREE from 'three';
import { verden, ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { glød } from '../kosmos/faelles.js';
import { lavHentModel } from '../blender/hent.js';
import { lavLampe } from './lampe.js';
import { lavKrans, KRANS } from './laas-krans.js';
import { lavSkift } from './laas-hylde.js';
import { lavEgen } from './laas-egen.js';
import { HJUL, FANG, RYTME } from '../data/laas.js';

// Målene fra lav_laas.py
const KASSE = { y: 0.12, z: -0.2, h: 1.25, d: 1.6 };
const ØSKEN = new THREE.Vector3(0, 1.16, 0.73);
const TOP = 0.93; // fra låsens midte op til det sted, øskenen rører bøjlen
const BEN = 0.29, KROP = 0.46;
const LØFT = 0.2; // så meget løftes bøjlen, når låsen er åben
const ÅBEN = -1.75; // lågets vinkel
const PÅ = 0.62; // låsens størrelse på kassen
const HJUL_Y = 1.06, RADIUS = 0.66, VIP = (22 * Math.PI) / 180, FLADE = (2 * Math.PI) / HJUL.length;
const VEJ = 26; // så langt glider bordet på rejsen (halvdelen ud, halvdelen ind)
const TID = ROLIG
  ? { lægger: 0.6, smækker: 0.3, trækker: 0.6, fast: 0.6, rejse: 1.6, nøgle: 0.8, åbner: 0.4 }
  : { lægger: 2.2, smækker: 0.45, trækker: 1.3, fast: 0.9, rejse: 5.2, nøgle: 2.3, åbner: 1.1 };
const EFTER = { lægger: 'lukket', smækker: 'smækket', trækker: 'fast', fast: 'rejse', rejse: 'nøgle', nøgle: 'åbner', åbner: 'åbnet' };
const blød = (u) => u * u * (3 - 2 * u);
const klem = (u) => Math.max(0, Math.min(1, u));
const del = (u, a, b) => blød(klem((u - a) / (b - a)));
const mellem = (a, b, u) => a + (b - a) * u;
const SIMPEL = new URLSearchParams(location.search).has('simpel');

// ---------- Tal og tegning på et lærred ----------
function lavSkrift(b, h, farve, px = 256) {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round((px * h) / b);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: farve, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  net.userData.skrift = true;
  let før = null;
  return {
    net,
    skriv(tekst) {
      if (tekst === før) return;
      før = tekst;
      const x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.textBaseline = 'alphabetic';
      let str = c.height * 1.12;
      x.font = `700 ${str}px system-ui, sans-serif`;
      str *= Math.min(1, (c.width * 0.94) / x.measureText(tekst).width);
      x.font = `700 ${str}px system-ui, sans-serif`;
      x.fillText(tekst, c.width / 2, c.height / 2 + str * 0.36);
      t.needsUpdate = true;
    },
    tekst: () => før,
  };
}
// En børnetegning: en raket på vej mod en planet med ring
function lavTegning() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 288;
  const x = c.getContext('2d');
  x.fillStyle = '#f4ecd8';
  x.fillRect(0, 0, 384, 288);
  x.lineWidth = 9;
  x.lineJoin = x.lineCap = 'round';
  const streg = (farve, fyld, ...p) => {
    x.beginPath();
    p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
    if (fyld) { x.closePath(); x.fillStyle = fyld; x.fill(); }
    x.strokeStyle = farve;
    x.stroke();
  };
  x.save();
  x.translate(140, 160);
  x.rotate(0.6);
  streg('#d8562b', '#f7b733', [-20, 72], [0, 118], [20, 72]);
  streg('#22344f', '#d9483b', [-30, 40], [-56, 76], [-30, 70]);
  streg('#22344f', '#d9483b', [30, 40], [56, 76], [30, 70]);
  streg('#22344f', '#ffffff', [-30, 70], [-30, -30], [0, -88], [30, -30], [30, 70]);
  x.beginPath(); x.arc(0, -8, 15, 0, 7); x.fillStyle = '#5fc3ea'; x.fill(); x.stroke();
  x.restore();
  x.beginPath(); x.arc(302, 76, 36, 0, 7); x.fillStyle = '#7b5bd6'; x.fill(); x.strokeStyle = '#22344f'; x.stroke();
  x.beginPath(); x.ellipse(302, 76, 66, 15, -0.3, 0, 7); x.strokeStyle = '#e39a2d'; x.stroke();
  for (const [a, b] of [[52, 60], [222, 40], [330, 200], [250, 246], [44, 236]]) streg('#e0a526', '#ffd84d', ...Array.from({ length: 10 }, (_, i) => [a + (i % 2 ? 6 : 15) * Math.sin((i * Math.PI) / 5), b - (i % 2 ? 6 : 15) * Math.cos((i * Math.PI) / 5)]));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const net = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ map: t, color: 0x77736c, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.05 }));
  net.castShadow = true;
  return net;
}

// ---------- Vejen: et net af lyspunkter, der tændes, når kassen kommer forbi ----------
function lavNet() {
  const tal = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const p = Array.from({ length: 110 }, (_, i) => [mellem(-VEJ * 0.5, VEJ * 0.5, (i + tal(i)) / 110), mellem(-2.2, 4.6, tal(i + 200)), mellem(-8, -2.6, tal(i + 400))]);
  const streger = [];
  p.forEach((a, i) => p.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j]).filter(([, j]) => j > i).sort((m, n) => m[0] - n[0]).slice(0, 2).forEach(([, j]) => streger.push(...a, ...p[j])));
  const uniforms = { uVis: { value: 0 }, uPx: { value: 1 } };
  const lav = (frag, prik) => new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vNaer; uniform float uPx; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vNaer = exp(-w.x * w.x / 5.0); vec4 q = viewMatrix * w; ${prik ? 'gl_PointSize = uPx * (0.5 + 1.0 * vNaer) / -q.z;' : ''} gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying float vNaer; uniform float uVis; void main() { ${frag} }`,
  });
  const g = (tal_) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tal_, 3));
  const gruppe = new THREE.Group();
  const punkter = new THREE.Points(g(p.flat()), lav('float d = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-d * d * 14.0) + 0.35 * exp(-d * 4.0) * smoothstep(1.0, 0.6, d); gl_FragColor = vec4(mix(vec3(0.16, 0.3, 0.55), vec3(0.55, 1.0, 1.35), vNaer) * k * uVis, 1.0);', true));
  const linjer = new THREE.LineSegments(g(streger), lav('gl_FragColor = vec4(vec3(0.16, 0.36, 0.6) * (0.16 + 0.8 * vNaer) * uVis, 1.0);', false));
  punkter.frustumCulled = linjer.frustumCulled = false;
  gruppe.add(linjer, punkter);
  gruppe.visible = false;
  return { gruppe, sæt(vis, x) { gruppe.visible = vis > 0.001; uniforms.uVis.value = vis; uniforms.uPx.value = verden.renderer.domElement.height * 0.5; gruppe.position.x = x; } };
}

// De enkle klodser, hvis filen fra Blender ikke kan hentes: [bredde, højde, dybde, x, y, z] og farven
const BLÅ = 0x23508a, GULD = 0xd9a441, STÅL = 0xaab4c4, LYS_FLADE = 0xe8dcbc;
const KLODSER = {
  bord: [[9.1, 0.2, 5.6, 0, -0.1, 0, 0x5a3520]],
  kasse: [[2.4, 1.25, 0.09, 0, 0.62, 0.75, BLÅ], [2.4, 1.25, 0.09, 0, 0.62, -0.75, BLÅ], [0.09, 1.25, 1.5, 1.15, 0.62, 0, BLÅ], [0.09, 1.25, 1.5, -1.15, 0.62, 0, BLÅ], [2.3, 0.08, 1.5, 0, 0.1, 0, 0x7a1c22], [0.3, 0.3, 0.12, 0, 1.0, 0.86, GULD]],
  låg: [[2.44, 0.4, 1.66, 0, 0.2, 0.8, BLÅ], [0.3, 0.16, 0.05, 0, 0.06, 1.66, GULD]],
  lås: [[1, 0.92, 0.38, 0, 0, 0, GULD], [0.72, 0.32, 0.02, 0, 0.155, 0.185, 0x10141c]],
  nylås: [[1.08, 0.94, 0.38, 0, 0, 0, 0x1c8f7c], [0.7, 0.6, 0.02, 0, 0.03, 0.2, 0x10141c]],
  hylde: [[4.2, 0.13, 1.0, 0, 0.065, 0, 0x5a3520], [4.25, 0.12, 1.07, 0, 2.91, 0, 0x5a3520], [3.95, 0.09, 0.92, 0, 0.175, 0, 0x5a3520], [3.95, 0.09, 0.92, 0, 1.475, 0, 0x5a3520], [0.09, 2.86, 0.95, 2.02, 1.43, 0, 0x5a3520], [0.09, 2.86, 0.95, -2.02, 1.43, 0, 0x5a3520], [3.95, 2.86, 0.05, 0, 1.43, -0.445, 0x2c1a10], [1.02, 0.17, 0.04, 0, 2.91, 0.55, 0x10141c]],
  bøjle: [[0.14, 0.6, 0.14, 0, 0.2, 0, STÅL], [0.14, 0.5, 0.14, 0.58, 0.25, 0, STÅL], [0.72, 0.14, 0.14, 0.29, 0.52, 0, STÅL]],
  nøgle: [[0.08, 0.08, 0.86, 0, 0, 0.43, GULD], [0.4, 0.06, 0.34, 0, 0, 1, GULD], [0.04, 0.2, 0.14, 0, -0.1, 0.1, GULD]],
  blokA: [[0.9, 0.9, 0.5, 0, 0.45, 0, BLÅ], [0.7, 0.64, 0.02, 0, 0.45, 0.25, LYS_FLADE]],
  blokB: [[0.9, 0.9, 0.5, 0, 0.45, 0, BLÅ], [0.7, 0.64, 0.02, 0, 0.45, 0.25, LYS_FLADE]],
  fod: [[1.75, 0.2, 1.25, 0, 0.1, 0, 0x4a2c18], [0.08, 0.95, 0.3, 0.55, 0.65, 0, GULD], [0.08, 0.95, 0.3, -0.55, 0.65, 0, GULD]],
  stativ: [[3.62, 0.1, 0.52, 0, 0.05, 0, 0x4a2c18], [0.07, 0.4, 0.07, 1.71, 0.3, 0, GULD], [0.07, 0.4, 0.07, -1.71, 0.3, 0, GULD], [3.4, 0.03, 0.03, 0, 0.42, 0, GULD]],
  brik: [[0.36, 0.48, 0.066, 0, 0, 0, LYS_FLADE], [0.33, 0.45, 0.01, 0, 0, -0.034, BLÅ]],
};
KLODSER.nybøjle = KLODSER.bøjle;
const FORMER = {
  bord: ['bord'], kasse: ['kasse_lak', 'kasse_metal'], låg: ['laag_lak', 'laag_metal'], lås: ['laas_lak', 'laas_metal'], bøjle: ['boejle'], nøgle: ['noegle'],
  blokA: ['blok_a_lak', 'blok_a_metal'], blokB: ['blok_b_lak', 'blok_b_metal'], hjul: ['hjul_lak', 'hjul_metal'], fod: ['hjul_fod_lak', 'hjul_fod_metal'],
  nylås: ['nylaas_lak', 'nylaas_metal'], nybøjle: ['boejle'], hylde: ['hylde_lak', 'hylde_metal'],
  stativ: ['stativ_lak', 'stativ_metal'], brik: ['brik_lak', 'brik_metal'],
};

// aktiv(): er scenen fremme? klar(): modellen er kommet. påFase(fase): kassens fase er skiftet. påGanget(): blokkene er klikket sammen
export function lavLås({ aktiv, klar = () => {}, påFase = () => {}, påGanget = () => {} }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  const D = {};
  for (const navn of Object.keys(FORMER)) { D[navn] = new THREE.Group(); gruppe.add(D[navn]); }
  D.lås.add(D.bøjle);
  D.nylås.add(D.nybøjle);
  const lampe = lavLampe(gruppe, { pos: [-4.6, 6.6, 3.4], mål: [0, 0.3, 0], styrke: 7, vinkel: 0.62, almindeligt: 0.4 });
  const skat = new THREE.PointLight(0xffc266, 0, 5, 1.5); // lyset fra kassen, når nøglen har åbnet den
  skat.position.set(0, 1.5, 0);
  const skær = glød(new THREE.Color(1.0, 0.72, 0.3), 4.2, 0);
  skær.position.set(0, 1.9, -0.3);
  const gnist = glød(new THREE.Color(1.0, 0.8, 0.4), 1.6, 0); // når blokkene klikker, og når hjulet finder nøglen
  gruppe.add(skat, skær, gnist);

  const tegning = lavTegning();
  const net = lavNet();
  const krans = lavKrans({ tal: RYTME, lavSkrift });
  gruppe.add(tegning, net.gruppe, krans.gruppe);

  // Tallene: låsens lyser varmt, blokkenes og hjulets er trykt i mørkt
  const VARM = new THREE.Color(0.9, 0.74, 0.44);
  const låsTal = lavSkrift(0.7, 0.3, VARM);
  låsTal.net.position.set(0, 0.155, 0.2);
  D.lås.add(låsTal.net);
  const blokTal = [D.blokA, D.blokB].map((b) => { const s = lavSkrift(0.62, 0.52, 0x10151f); s.net.position.set(0, 0.45, 0.262); b.add(s.net); return s; });
  HJUL.forEach((p, i) => {
    const s = lavSkrift(0.56, 0.3, 0x10151f, 128);
    s.skriv(String(p));
    const holder = new THREE.Group();
    holder.rotation.x = -i * FLADE;
    s.net.position.z = RADIUS + 0.016;
    holder.add(s.net);
    D.hjul.add(holder);
  });

  // De bløde pletter under tingene (bordets bagte lys er uden noget på)
  const plet = document.createElement('canvas');
  plet.width = plet.height = 64;
  { const x = plet.getContext('2d'); const f = x.createRadialGradient(32, 32, 6, 32, 32, 32); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.55, 'rgba(255,255,255,0.55)'); f.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = f; x.fillRect(0, 0, 64, 64); }
  const pletter = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, map: new THREE.CanvasTexture(plet), transparent: true, opacity: 0.62, depthWrite: false }), 6);
  pletter.frustumCulled = false;
  gruppe.add(pletter);
  const m4 = new THREE.Matrix4();
  const sætPlet = (i, x, z, b, d) => { m4.makeScale(b, 1, d).setPosition(x, 0.006, z); pletter.setMatrixAt(i, m4); };

  // ---------- Formerne ----------
  let rumLys = () => {}; // rummets lys på formerne fra Blender (dæmpes i trin 5)
  const klæd = (pynt) => { for (const [navn, former] of Object.entries(FORMER)) for (const f of former) pynt.sæt(f, D[navn]); krans.klæd(pynt); rumLys = pynt.lys; };
  function simple() {
    const mat = new Map();
    const M = (f) => { if (!mat.has(f)) mat.set(f, new THREE.MeshStandardMaterial({ color: f, roughness: 0.45, metalness: f === GULD || f === STÅL ? 0.5 : 0 })); return mat.get(f); };
    const sæt = (navn, g, f) => { const n = new THREE.Mesh(g, M(f)); n.castShadow = navn !== 'bord'; n.receiveShadow = true; D[navn].add(n); };
    for (const [navn, liste] of Object.entries(KLODSER)) for (const [b, h, d, x, y, z, f] of liste) sæt(navn, new THREE.BoxGeometry(b, h, d).translate(x, y, z), f);
    krans.simple((g, form, f) => { const n = new THREE.Mesh(form, M(f)); n.castShadow = n.receiveShadow = true; g.add(n); }, 0x4a2c18, GULD);
    sæt('hjul', new THREE.CylinderGeometry(RADIUS / Math.cos(FLADE / 2), RADIUS / Math.cos(FLADE / 2), 0.62, HJUL.length, 1).rotateY(FLADE / 2).rotateZ(Math.PI / 2), LYS_FLADE);
  }
  let harForm = false;
  const model = lavHentModel({
    hent: () => import('./laas-blender.js').then((m) => m.hentPynt()),
    klæd: (p) => { for (const g of [...Object.values(D), krans.gruppe, ...krans.lamper]) for (const n of [...g.children]) if (n.isMesh && !n.userData.skrift) n.removeFromParent(); klæd(p); skift.byg(); egen.byg(); harForm = true; },
    vis: () => vis(),
    gruppe, aktiv, tekst: 'Henter låsen …', navn: 'Låsen', gammel: SIMPEL,
  });
  function vis() {
    if (!harForm) { simple(); skift.byg(); egen.byg(); harForm = true; }
    gruppe.visible = true;
    lampe.nytSkygge();
    klar();
  }

  // ---------- Tilstanden ----------
  let måde = 'kasse';
  let smal = false; // hjulet, låsen og blokkene tæt sammen (telefonen og tabletten på højkant)
  let fase = 'hent';
  let u = 0; // 0 til 1 gennem fasen
  let tid = 0;
  let blokX = [-1.35, 1.35];
  let ganget = 0; // 0 fra hinanden, op til 1 mens de klikker sammen
  let klikket = false;
  let trin = 0; // hjulets flade (et helt tal, det drejes hen til), vinkel: hvor det er nu
  let vinkel = 0;
  let åbnet = 0; // hjulets lås: 0 lukket, 1 åben
  let skalÅbne = false;
  let puls = 0;
  let rør = true; // noget har flyttet sig (skyggen regnes igen)

  const v1 = new THREE.Vector3();
  // Låsen hænger i pivot (det sted, øskenen rører bøjlen). løft: 0-1. svaj: bøjlen drejet i forhold til kroppen (kroppen drejer, når den hænger)
  function stilLås({ lås = D.lås, bøjle = D.bøjle, pivot, s, ry = 0, rx = 0, rz = 0, løft = 0, svaj = 0 }) {
    bøjle.position.set(-BEN, KROP + LØFT * løft, 0);
    bøjle.rotation.y = svaj;
    lås.rotation.set(rx, ry, rz);
    lås.scale.setScalar(s);
    v1.set(-BEN + BEN * Math.cos(svaj), TOP + LØFT * løft, -BEN * Math.sin(svaj)).multiplyScalar(s).applyEuler(lås.rotation);
    lås.position.copy(pivot).sub(v1);
  }
  const stårPå = (x, z, s, løft = 0) => new THREE.Vector3(x, (KROP + TOP + LØFT * løft) * s, z);

  const skift = lavSkift({ gruppe, D, mål: { KASSE, ØSKEN, PÅ, VEJ }, stilLås, stårPå, net, lampe, skat, lavSkrift, sætPlet, rumLys: (k) => rumLys(k), påFase: (f) => { rør = true; påFase(f); } });
  const egen = lavEgen({ gruppe, D, krans, gnist, stilLås, stårPå, sætPlet, påFase: (f) => { rør = true; if (måde === 'egen') påFase(f); } });

  function sætFase(ny) {
    fase = ny;
    u = 0;
    rør = true;
    if (ny === 'smækker') lyd.klik();
    if (ny === 'rejse' && !ROLIG) lyd.sus(TID.rejse * 0.8, 0.1);
    if (ny === 'åbner') { lyd.klik(); lyd.opdaget(); }
    påFase(ny);
  }

  function stilKasse() {
    const efter = (f) => ['hent', 'lægger', 'lukket', 'smækker', 'smækket', 'trækker', 'fast', 'rejse', 'nøgle', 'åbner', 'åbnet'].indexOf(fase) > ['hent', 'lægger', 'lukket', 'smækker', 'smækket', 'trækker', 'fast', 'rejse', 'nøgle', 'åbner', 'åbnet'].indexOf(f);
    const i = (f, a = 0, b = 1) => (fase === f ? del(u, a, b) : efter(f) ? 1 : 0);
    const ned = i('lægger', 0, 0.42), luk = i('lægger', 0.4, 0.66), hæng = i('lægger', 0.55, 1), smæk = i('smækker'), op = i('åbner', 0.15, 0.75);
    // Kassen løftes lidt fra bordet på rejsen
    const r = fase === 'rejse' ? u : 0;
    const svæv = fase === 'rejse' ? del(u, 0, 0.16) * (1 - del(u, 0.84, 1)) : 0;
    const dy = svæv * (0.35 + 0.05 * Math.sin(tid * 2.1));
    D.kasse.position.set(0, KASSE.y + dy, KASSE.z);
    const x = r ? VEJ * (blød(klem((r - 0.1) / 0.8))) : 0;
    D.bord.position.x = x < VEJ / 2 ? -x : VEJ - x;
    D.bord.visible = true;
    net.sæt(svæv, mellem(VEJ * 0.5, -VEJ * 0.5, blød(klem((r - 0.1) / 0.8))));
    D.låg.position.set(0, KASSE.y + dy + KASSE.h, KASSE.z - KASSE.d / 2);
    D.låg.rotation.x = ÅBEN * (1 - luk) + ÅBEN * op * (1 + 0.12 * Math.sin(Math.PI * klem((op - 0.6) / 0.4)));
    // Tegningen: på bordet, op i en bue, ned i kassen, og op igen hos vennen
    tegning.visible = luk < 1 || op > 0;
    const hvile = -1.18;
    if (op > 0) {
      const o = i('åbner', 0.35, 1);
      tegning.position.set(0, mellem(0.5, 2.05, o) + (fase === 'åbnet' ? 0.04 * Math.sin(tid * 1.6) : 0), mellem(-0.2, 0.15, o));
      tegning.rotation.set(mellem(hvile, -0.12, o), 0, 0);
      tegning.scale.setScalar(mellem(0.8, 1.1, o));
    } else {
      tegning.position.set(mellem(-1.72, 0, ned), mellem(0.42, 0.42, ned) + 1.9 * Math.sin(Math.PI * Math.min(1, ned)) * (1 - 0.25 * ned), mellem(1.15, -0.2, ned));
      tegning.rotation.set(mellem(-0.32, hvile, ned), mellem(0.3, 0, ned), 0);
      tegning.scale.setScalar(mellem(0.95, 0.8, ned));
    }
    // Låsen: åben på bordet, op i øskenen, smækket, rasler, og åben igen hos vennen
    const løft = 1 - smæk + i('åbner', 0, 0.2);
    const P = stårPå(1.78, 1.0, 0.8, 1).lerp(v2.copy(ØSKEN), hæng);
    P.y += 0.7 * Math.sin(Math.PI * hæng) + dy * hæng;
    const ryk = fase === 'trækker' ? Math.sin(Math.PI * klem(u)) : 0;
    const pendul = fase === 'rejse' ? 0.05 * Math.sin(tid * 3.4) * svæv : 0;
    const drej = fase === 'nøgle' ? del(u, 0.62, 0.95) : 0;
    const svaj = mellem(2.2, 0.75, hæng) * (1 - smæk) + 0.75 * i('åbner', 0, 0.2);
    stilLås({ pivot: P, s: mellem(0.8, PÅ, hæng), ry: mellem(-0.35, -0.6, hæng) * (1 - smæk) - 0.6 * i('åbner', 0, 0.2), rz: ryk * 0.2 * Math.sin(tid * 31) + pendul, rx: -ryk * (0.16 + 0.08 * Math.sin(tid * 23)), løft, svaj });
    // Nøglen kommer først hos vennen: ind i hullet, og en kvart omgang rundt
    const ind = i('nøgle', 0, 0.55);
    D.nøgle.visible = ind > 0;
    v1.set(0, -0.255, 0.19).multiplyScalar(PÅ).applyEuler(D.lås.rotation).add(D.lås.position);
    D.nøgle.scale.setScalar(PÅ);
    const helt = blød(klem((ind - 0.7) / 0.3));
    D.nøgle.position.set(mellem(2.6, v1.x, Math.min(1, ind / 0.7)), mellem(1.6, v1.y, Math.min(1, ind / 0.7)), v1.z + mellem(0.9, 0.22, Math.min(1, ind / 0.7)) - 0.3 * helt);
    D.nøgle.rotation.set(0, D.lås.rotation.y, (Math.PI / 2) * (drej + (efter('nøgle') ? 1 : 0)));
    const lysNu = fase === 'åbnet' ? 0.75 + 0.1 * Math.sin(tid * 2) : op;
    skat.intensity = 3.5 * lysNu;
    skær.material.opacity = 0.24 * lysNu;
    sætPlet(0, D.kasse.position.x, KASSE.z, 3.4 * (1 - svæv), 2.5 * (1 - svæv));
    sætPlet(1, D.lås.position.x, D.lås.position.z, 1.4 * (1 - hæng), 0.9 * (1 - hæng));
    sætPlet(2, tegning.position.x, tegning.position.z, ned > 0 ? 0 : 1.3, ned > 0 ? 0 : 0.7);
    for (const k of [3, 4, 5]) sætPlet(k, 0, 0, 0, 0);
  }
  const v2 = new THREE.Vector3();

  // Blokkene og låsen (trin 2), og hjulet, låsen og blokkene (trin 3)
  const HJUL_PLADS = { bred: { hjul: [-2.05, 0.1], lås: [0.1, -0.3, 1.35], blok: [2.2, 0.5] }, smal: { hjul: [-1.02, -0.25], lås: [1.12, -0.45, 1.12], blok: [0.05, 1.7] } };
  const plads = () => (måde === 'gange' ? { hjul: null, lås: [0, -0.75, 1.35], blok: [0, 0.95] } : HJUL_PLADS[smal ? 'smal' : 'bred']);
  function stilBorde() {
    if (måde === 'rytme') return stilKrans();
    const p = plads();
    D.bord.position.x = 0;
    const [lx, lz, ls] = p.lås;
    const å = måde === 'gange' ? 0 : blød(åbnet);
    stilLås({ pivot: stårPå(lx, lz, ls, å), s: ls, løft: å });
    // Den åbne bøjle drejer om sit lange ben, så kroppen bliver stående
    D.bøjle.rotation.y = 2.2 * å;
    const [bx, bz] = p.blok;
    const sammen = blød(ganget);
    const x = måde === 'gange' ? blokX.map((q, i) => mellem(q, mellem(blokX[0], blokX[1], 0.5) * 0.4 + (i ? 0.452 : -0.452), sammen)) : [bx - 0.56 + 0.108 * å, bx + 0.56 - 0.108 * å];
    [D.blokA, D.blokB].forEach((b, i) => { b.position.set(x[i], 0, bz); sætPlet(3 + i, x[i], bz, 1.5, 1.05); });
    sætPlet(1, lx, lz, 1.7 * ls, 0.95 * ls);
    if (p.hjul) {
      D.hjul.position.set(p.hjul[0], HJUL_Y, p.hjul[1]);
      D.hjul.rotation.x = vinkel * FLADE - VIP;
      D.fod.position.set(p.hjul[0], 0, p.hjul[1]);
      sætPlet(0, p.hjul[0], p.hjul[1], 2.5, 1.9);
    } else sætPlet(0, 0, 0, 0, 0);
    sætPlet(2, 0, 0, 0, 0);
    sætPlet(5, 0, 0, 0, 0);
    if (måde === 'gange') gnist.position.set((x[0] + x[1]) / 2, 0.55, bz + 0.3);
    else gnist.position.set(lx, 1.2 * ls, lz + 0.35);
    gnist.material.opacity = 0.7 * puls;
    gnist.scale.setScalar(1.2 + 2.4 * (1 - puls));
  }

  // Kransen (trin 4): låsen 21 står inde i ringen, og blokkene med nøglen står ved siden af (på en smal skærm mindre og tættere på)
  function stilKrans() {
    D.bord.position.x = 0;
    const å = blød(åbnet);
    const P = stårPå(0, 0, 0.86, å);
    P.y += KRANS.plade;
    stilLås({ pivot: P, s: 0.86, løft: å });
    D.bøjle.rotation.y = 2.2 * å;
    const [x, z, s] = smal ? [1.27, 0.35, 0.66] : [2.15, 0.5, 1];
    [D.blokA, D.blokB].forEach((b, i) => { b.position.set(i ? x : -x, 0, z); b.scale.setScalar(s); sætPlet(3 + i, b.position.x, z, 1.5 * s, 1.05 * s); });
    sætPlet(0, 0, 0, 2.3, 1.6);
    for (const k of [1, 2, 5]) sætPlet(k, 0, 0, 0, 0);
    gnist.position.set(0, KRANS.plade + 0.75, 0.4);
    gnist.material.opacity = 0.7 * puls;
    gnist.scale.setScalar(1.2 + 2.4 * (1 - puls));
  }

  function stil() {
    if (måde === 'kasse') stilKasse();
    else if (måde === 'skift') skift.stil();
    else if (måde === 'egen') { D.bord.position.x = 0; egen.stil(); }
    else stilBorde();
    pletter.instanceMatrix.needsUpdate = true;
  }

  function sætMåde(ny) {
    måde = ny;
    const kasse = ny === 'kasse', hjul = ny === 'hjul', blokke = ['gange', 'hjul', 'rytme', 'egen'].includes(ny);
    krans.gruppe.visible = ny === 'rytme' || ny === 'egen';
    krans.nulstil();
    skift.nulstil();
    egen.nulstil();
    egen.fremme(ny === 'egen');
    skat.position.set(0, 1.5, 0);
    D.lås.visible = true;
    for (const b of [D.blokA, D.blokB]) { b.scale.setScalar(1); b.position.y = 0; }
    for (const [navn, ja] of [['kasse', kasse], ['låg', kasse], ['nøgle', false], ['blokA', blokke], ['blokB', blokke], ['hjul', hjul], ['fod', hjul]]) D[navn].visible = ja;
    tegning.visible = kasse;
    net.sæt(0, 0);
    skat.intensity = skær.material.opacity = gnist.material.opacity = 0;
    fase = 'hent';
    u = 0;
    blokX = [-1.35, 1.35];
    ganget = 0;
    klikket = false;
    trin = vinkel = 0;
    åbnet = 0;
    skalÅbne = false;
    puls = 0;
    rør = true;
    stil();
  }

  const kør = () => Boolean(EFTER[fase]);
  // Hjulets eller kransens lås springer op
  function åbnNu(dt) {
    if (åbnet === 1) return;
    if (!åbnet) { puls = 1; lyd.opdaget(); }
    åbnet = Math.min(1, åbnet + dt / (ROLIG ? 0.2 : 0.7));
    rør = true;
  }
  return {
    gruppe,
    sætMåde,
    start() { lampe.tænd(); if (model.åbn()) vis(); },
    stop() { model.luk(); lampe.sluk(); gruppe.visible = false; },
    klar: () => model.klar(),
    skriv(låsen, a, b) { låsTal.skriv(låsen); blokTal[0].skriv(a); blokTal[1].skriv(b); låsTal.net.visible = Boolean(låsen); },
    opdater(dt) {
      if (!model.klar()) return;
      tid += dt;
      lampe.opdater(dt, måde === 'kasse' && fase === 'rejse' && u > 0.08 && u < 0.86 ? 0.55 : 0);
      if (måde === 'kasse' && kør()) {
        u += dt / TID[fase];
        rør = true;
        if (fase === 'trækker' && Math.floor(u * 7) !== Math.floor((u - dt / TID.trækker) * 7)) lyd.tik();
        if (u >= 1) sætFase(EFTER[fase]);
      }
      if (måde === 'gange' && klikket && ganget < 1) {
        const før = ganget;
        ganget = Math.min(1, ganget + dt / 0.22);
        rør = true;
        if (før < 1 && ganget === 1) { puls = 1; lyd.klik(); lyd.klaret(); påGanget(); }
      }
      if (måde === 'hjul') {
        const mangler = trin - vinkel;
        if (Math.abs(mangler) > 0.001) { vinkel += mangler * (1 - Math.exp(-dt / 0.07)); rør = true; } else vinkel = trin;
        if (skalÅbne && Math.abs(mangler) < 0.06) åbnNu(dt);
      }
      if (måde === 'rytme') {
        if (krans.opdater(dt)) rør = true;
        if (krans.færdig()) åbnNu(dt);
      }
      if (måde === 'skift' && skift.opdater(dt)) rør = true;
      if (måde === 'egen' && egen.opdater(dt)) rør = true;
      if (puls > 0) puls = Math.max(0, puls - dt / 0.9);
      stil();
      if (rør) { lampe.nytSkygge(); rør = false; }
    },
    // Kassen (trin 1): næste skridt ud fra, hvor den er nu
    skridt() { if (måde === 'skift') return skift.skridt(); const n = { hent: 'lægger', lukket: 'smækker', smækket: 'trækker' }[fase]; if (n) sætFase(n); return Boolean(n); },
    fase: () => (måde === 'skift' ? skift.fase() : måde === 'egen' ? egen.fase() : fase),
    egen, // laboratoriets lås: sæt, lås, åbn, find, forfra og nu
    // Blokkene (trin 2): x for den ene. Er de tæt nok, klikker de selv sammen
    blok(i, x) {
      if (klikket) return;
      blokX[i] = i ? Math.max(blokX[0] + 0.96, Math.min(1.5, x)) : Math.min(blokX[1] - 0.96, Math.max(-1.5, x));
      if (blokX[1] - blokX[0] - 0.904 < FANG) klikket = true;
      rør = true;
    },
    saml() { klikket = true; },
    ganget: () => ganget === 1,
    blokke: () => [D.blokA.position.x, D.blokB.position.x],
    // Hjulet (trin 3): drej n flader. åbn(): låsen springer op, når hjulet står stille
    drej(n) { trin += n; lyd.tik(); },
    flade: () => ((trin % HJUL.length) + HJUL.length) % HJUL.length,
    åbn() { skalÅbne = true; },
    erÅben: () => åbnet === 1,
    // Kransen (trin 4): næste tal i rækken, og hvor mange der er kommet (7: 2 er kommet igen)
    næste: () => krans.næste(),
    tal: () => krans.tal(),
    lukket: () => krans.lukket(),
    kører: () => (måde === 'kasse' ? kør() : måde === 'gange' ? klikket && ganget < 1 : måde === 'skift' ? skift.kører() : måde === 'egen' ? egen.kører() : måde === 'rytme' ? krans.kører() || (krans.færdig() && åbnet < 1) : Math.abs(trin - vinkel) > 0.02 || (skalÅbne && åbnet < 1)),
    // Stedet for et mærke, eller det, man trækker i
    sted(navn, v) {
      if (['gammel', 'ny', 'kopi'].includes(navn)) return skift.sted(navn, v);
      if (navn === 'lås') return v.set(D.lås.position.x, D.lås.position.y - 0.46 * D.lås.scale.x, D.lås.position.z + 0.2);
      if (navn === 'låsTop') return v.set(D.lås.position.x, D.lås.position.y + 1.13 * D.lås.scale.x, D.lås.position.z);
      if (navn === 'krans') return v.set(0, 0, smal ? 1.5 : 0.5);
      if (navn === 'tegning') return v.copy(tegning.position).add(v2.set(0, 0.5, 0));
      if (navn === 'kasse') return v.set(0, D.kasse.position.y - 0.1, 0.7);
      if (navn === 'nøgle') return v.copy(D.nøgle.position).add(v2.set(0, -0.12, 0.6));
      if (navn === 'hjul') return v.set(D.hjul.position.x, HJUL_Y + 0.8, D.hjul.position.z);
      const b = navn === 'blokB' ? D.blokB : D.blokA;
      return v.set(b.position.x, 0.45, b.position.z + 0.27);
    },
    sætSmal(ja) { if (ja === smal) return; smal = ja; skift.sætSmal(ja); egen.sætSmal(ja); rør = true; if (måde !== 'kasse') stil(); },
    // Det, kameraet skal vise: midten og den halve bredde og højde, set lidt oppefra
    udsnit() {
      if (måde === 'skift') return skift.udsnit();
      if (måde === 'egen') return egen.udsnit();
      if (måde === 'gange') return { mål: [0, 0.92, 0.1], kasse: [2.05, 1.42] };
      if (måde === 'rytme') return smal ? (åbnet === 1 ? { mål: [0, 1.38, 0], kasse: [1.72, 2.02] } : { mål: [0, 1.56, 0], kasse: [1.72, 1.84] }) : { mål: [0, 1.66, 0], kasse: [2.75, 1.72] };
      if (måde === 'hjul') return smal ? { mål: [0.02, 0.8, 0.5], kasse: [1.98, 1.75] } : { mål: [0.1, 0.95, 0.1], kasse: [3.3, 1.42] };
      if (fase === 'hent' || fase === 'lægger') return { mål: [0, 1.35, 0.2], kasse: [2.7, 1.9] };
      if (fase === 'åbner' || fase === 'åbnet') return { mål: [0, 1.45, 0.1], kasse: [1.65, 1.75] };
      return { mål: [0, 0.95, 0.2], kasse: [1.62, 1.3] };
    },
    testAdgang: () => ({ måde, fase: måde === 'skift' ? skift.fase() : fase, u, skift: skift.testAdgang(), egen: egen.testAdgang(), blokX: [...blokX], ganget, trin, vinkel, åbnet, smal, rytme: krans.tal(), lukket: krans.lukket(), låsTal: låsTal.tekst(), klar: model.klar(), klædt: model.klædt(), lampe: lampe.tilstand(), blokTal: blokTal.map((b) => b.tekst()), bord: D.bord.position.x }),
  };
}
