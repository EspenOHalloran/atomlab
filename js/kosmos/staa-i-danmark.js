// "Stå i Danmark" (Årstiderne, B1): et stykke dansk have under en glaskuppel, med lys og skygger, der følger datoen.
// Formerne kommer fra Blender (billeder/aarstider/lav_have.py). Græs, blade, tagsten, himmel, lys og skygger laves her.
// Tallene (Solens plads, og hvornår løvet falder) står i js/data/staa-i-danmark.js, buerne i staa-i-danmark-bane.js.
// Årstiden glider: Hvert blad har sin egen grænse (iF), og shaderen gør det gult, lader det falde og lader det ligge (AARSTID).
// - sæt(dag) er billig og kan kaldes hvert billede. tegnLys(dt) laver det dyre: skyggekortet (hvert billede på pc, hvert andet på
//   touch) og himlens lys (højst for hver MILJØ_DAGE dage, og når datoen står stille).
// - Kan modellen ikke hentes, bygges enkle former (enkleFormer), så solbuen og skyggen stadig virker.
// - frigiv() rydder det hele, også det, der ikke ligger i gruppen (himlens lys, skyggekortet og billederne).

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { hentBlob, hentBillede } from '../hentning.js';
import { solRetning, solHøjde, løvPå, gulPå, faldPå, liggerPå, blomstPå, hækBrun, bedPå, bellisPå, flagPå, sommertøj, kransPå, rimPå, sommerlys } from '../data/staa-i-danmark.js';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';

const RAD = Math.PI / 180, RADIUS = 11.6, MIDT = 3, KUPPEL = 12.6; // haven og kuplen har midten 3 m øst for barnet
const FOD = 0.065; // barnet står så langt syd for målebåndets nulpunkt: ansigtet og brystet rager frem foran issen
const HUS = { x: 7.9, z: 0.6, retning: 232, L: 8.4, W: 6.4, rem: 3.0, vinkel: 48, udhæng: 0.34, gavl: 0.13 }; // som i lav_have.py
const MAPPE = new URL('../../billeder/aarstider/', import.meta.url).href;
const MILJØ_DAGE = 3, MILJØ_RO = 0.25; // himlens lys regnes igen efter så mange dage, eller når datoen har stået stille (sekunder)

function tilfældig(frø) { // (det samme hver gang)
  let a = frø;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const STØJ = /* glsl */`
float hak(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float st(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hak(i), hak(i + vec2(1, 0)), f.x), mix(hak(i + vec2(0, 1)), hak(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return st(p) * 0.5 + st(p * 2.03 + 7.1) * 0.27 + st(p * 4.1 + 3.7) * 0.15 + st(p * 8.3) * 0.08; }`;
const HIMMEL = /* glsl */`
uniform vec3 uSol, uHor, uZen, uSkær; uniform float uSky, uSkyLav;
float gKant = 1.0;
vec3 himmel(vec3 d) {
  float h = max(d.y, 0.0), s = max(dot(d, uSol), 0.0);
  vec3 c = mix(uHor, uZen, pow(h, 0.55));
  c += uSkær * (0.42 * pow(s, 5.0) * (1.0 - 0.6 * h) + 0.35 * pow(s, 60.0));
  vec2 q = d.xz / (d.y + 0.22) * vec2(1.6, 1.1);
  float n = smoothstep(0.50, 0.80, fbm(q + 11.3)) * smoothstep(0.03, 0.16, h) * smoothstep(0.75, 0.35, h);
  return mix(c, mix(vec3(1.0), uSkær * 0.55 + 0.42, uSkyLav) * 1.05, n * uSky * gKant);
}`.replaceAll('uSkær', 'uSkaer');

// Bladene følger datoen. iF = [hvornår det kommer og falder, hvornår det bliver gult] (0-1). uVaekst: hvor mange der sidder på træet,
// uFald: de andre er faldet (0-1), uLigger: hvor mange faldne der stadig ligger, uGul: hvor mange der er gule, uBlomst: æbleblomster.
// Bruges både til farven og til skyggen, så skyggen under træet bliver tyndere samtidig.
const AARSTID = {
  hoved: /* glsl */`
attribute vec2 iF; uniform float uVaekst, uGul, uFald, uLigger, uBlomst; uniform vec3 uHoest1, uHoest2;
float gFald = 0.0;`,
  form: /* glsl */`
  float v0 = uVaekst * 1.12 - iF.x, blomst = uBlomst * step(0.74, iF.y);
  float paa = max(smoothstep(0.0, 0.12, v0), blomst);
  gFald = uFald * clamp(1.0 - v0 / 0.12, 0.0, 1.0);
  mat3 mI = mat3(instanceMatrix); vec3 o = instanceMatrix[3].xyz;
  vec3 q = mI * position * mix(paa, mix(1.0, step(iF.y, uLigger), smoothstep(0.6, 1.0, gFald)), uFald);
  q.y *= 1.0 - 0.85 * gFald * gFald;
  vec2 ud = vec2(iF.y - 0.2, fract(iF.x * 17.0) - 0.5) * 2.6 * gFald + sin(vec2(9.0, 7.0) * gFald + iF.y * 40.0) * gFald * (1.0 - gFald);
  vec2 hen = o.xz + ud - vec2(${MIDT.toFixed(1)}, 0.0); ud -= hen * max(0.0, 1.0 - ${(RADIUS - 0.4).toFixed(1)} / max(0.01, length(hen))) * gFald;
  q += vec3(ud.x, (0.07 - o.y) * gFald * gFald, ud.y);
  vec3 transformed = q * mI / max(1e-6, dot(mI[0], mI[0]));`,
  farve: /* glsl */`
  vColor.rgb = mix(vColor.rgb, mix(uHoest1, uHoest2, iF.x) * (0.75 + 0.5 * fract(iF.y * 7.0)), smoothstep(iF.y * 0.8, iF.y * 0.8 + 0.2, uGul));
  vColor.rgb = mix(vColor.rgb, vec3(0.82, 0.62, 0.64), blomst);`,
};

// Bladene: et lille billede med en kvist (tegnes i browseren, intet hentes)
function bladBillede(tegn, b = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = b;
  tegn(c.getContext('2d'), b);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function kvist(g, b) {
  const r = tilfældig(3);
  for (let i = 0; i < 15; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * b * 0.33, l = b * (0.15 + r() * 0.06), lys = 175 + r() * 80;
    g.save();
    g.translate(b / 2 + Math.cos(a) * d, b / 2 + Math.sin(a) * d);
    g.rotate(a + (r() - 0.5) * 1.6);
    g.fillStyle = `rgb(${lys},${lys},${lys * 0.94})`;
    g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.85, l, 0); g.quadraticCurveTo(0, l * 0.85, -l, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,230,0.55)'; g.lineWidth = b / 110;
    g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * 0.8, 0); g.stroke();
    g.restore();
  }
}
function stue(g, b) { // stuen bag ruden: gardiner, en lampe og en potteplante
  const f = g.createLinearGradient(0, 0, 0, b);
  f.addColorStop(0, '#6b4a2c'); f.addColorStop(0.5, '#a3713f'); f.addColorStop(1, '#4a3220');
  g.fillStyle = f; g.fillRect(0, 0, b, b);
  const l = g.createRadialGradient(b * 0.5, b * 0.34, 2, b * 0.5, b * 0.34, b * 0.42);
  l.addColorStop(0, '#ffe9b8'); l.addColorStop(0.25, '#f0b865'); l.addColorStop(1, 'rgba(160,100,50,0)');
  g.fillStyle = l; g.fillRect(0, 0, b, b);
  g.fillStyle = '#fff3d6'; g.beginPath(); g.moveTo(b * 0.38, b * 0.36); g.lineTo(b * 0.45, b * 0.22); g.lineTo(b * 0.55, b * 0.22); g.lineTo(b * 0.62, b * 0.36); g.fill();
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) {
    g.fillStyle = i % 2 ? '#e9dfcb' : '#cfc3aa';
    g.fillRect(s ? b - (i + 1) * b * 0.034 : i * b * 0.034, 0, b * 0.036, b);
  }
  g.fillStyle = '#e9dfcb'; g.fillRect(0, 0, b, b * 0.07);
  g.fillStyle = '#8a4326'; g.fillRect(b * 0.62, b * 0.84, b * 0.13, b * 0.16);
  g.fillStyle = '#31552a';
  for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(b * (0.685 + 0.05 * Math.sin(i * 2.1)), b * (0.72 + 0.05 * Math.cos(i * 1.7)), b * 0.022, b * 0.085, (i - 4) * 0.3, 0, 7); g.fill(); }
}
function dannebrog(g, b) { // 28 × 37: 12 + 4 + 12 og 12 + 4 + 21
  g.fillStyle = '#c8102e'; g.fillRect(0, 0, b, b);
  g.fillStyle = '#ffffff'; g.fillRect((b * 12) / 37, 0, (b * 4) / 37, b); g.fillRect(0, (b * 12) / 28, b, (b * 4) / 28);
}

// Punkterne ligger i filen som hele tal fra -1 til 1 (KHR_mesh_quantization). Her får de deres rigtige mål i meter
function pakUd(g, m) {
  for (const navn of ['position', 'normal']) {
    const a = g.attributes[navn], f = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); }
    g.setAttribute(navn, new THREE.BufferAttribute(f, 3));
  }
  g.applyMatrix4(m);
  g.computeBoundingBox();
  return g;
}

// Henter modellen og billederne (0,29 MB). Giver filerne til lavDanmark
export async function hentHaven() {
  const billede = async (navn, farve) => { const t = new THREE.Texture(await hentBillede(MAPPE + navn)); if (farve) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const [glb, træTal, mur, murN, jordkort] = await Promise.all([
    hentBlob(`${MAPPE}have.glb`).then((f) => f.arrayBuffer()).then((f) => new GLTFLoader().parseAsync(f, '')), hentBlob(`${MAPPE}trae.bin`).then((f) => f.arrayBuffer()).then((f) => new Int16Array(f)),
    billede('mur.webp', true), billede('mur-n.webp'), billede('jord.webp')]);
  return { glb, træTal, mur, murN, jordkort };
}

// Nødløsningen: et hus, et barn på 1,6 m og en krone af blade, så solbuen og skyggen virker uden filerne
function enkleFormer(husM) {
  const male = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([...f.map(Math.sqrt), 1], i * 4); g.setAttribute('color', new THREE.BufferAttribute(a, 4)); return g; };
  const saml = (dele) => { // (én form af flere)
    const ud = new THREE.BufferGeometry(), alle = dele.map((g) => (g.index ? g.toNonIndexed() : g));
    for (const [navn, k] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4]]) ud.setAttribute(navn, new THREE.Float32BufferAttribute(alle.flatMap((g) => [...g.attributes[navn].array]), k));
    return ud;
  };
  const W = HUS.W / 2, top = HUS.rem + W * Math.tan(HUS.vinkel * RAD), gavl = new THREE.Shape([new THREE.Vector2(-W, 0), new THREE.Vector2(W, 0), new THREE.Vector2(0, top - HUS.rem)]);
  const tag = new THREE.ExtrudeGeometry(gavl, { depth: HUS.L, bevelEnabled: false }).translate(0, HUS.rem, -HUS.L / 2).rotateY(Math.PI / 2);
  const barn = (trøje, bukser, hue) => saml([male(new THREE.CapsuleGeometry(0.17, 0.42, 6, 16).translate(0, 1.05, 0), trøje), male(new THREE.CylinderGeometry(0.13, 0.1, 0.75, 12).translate(0, 0.375, 0), bukser), male(new THREE.SphereGeometry(0.13, 20, 14).translate(0, 1.47, 0), hue)]);
  return { mur: saml([male(new THREE.BoxGeometry(HUS.L, HUS.rem, HUS.W).translate(0, HUS.rem / 2, 0), [0.32, 0.10, 0.07])]).applyMatrix4(husM), hus: saml([male(tag, [0.40, 0.12, 0.06])]).applyMatrix4(husM), sommer: barn([0.9, 0.6, 0.02], [0.02, 0.08, 0.35], [0.45, 0.28, 0.18]), vinter: barn([0.6, 0.05, 0.03], [0.02, 0.02, 0.04], [0.25, 0.30, 0.45]) };
}

// filer: fra hentHaven(), eller null (nødløsningen). pust(): giver browseren et billede mellem de store dele, og siger falsk, hvis haven
// ikke skal bruges mere (så gives null). let: færre blade og totter og et mindre skyggekort
export async function lavDanmark(renderer, filer, { let: letUdgave = LAV_KVALITET, pust = async () => true } = {}) {
  const { glb, træTal, mur, murN, jordkort } = filer ?? {};
  const r = HUS.retning * RAD, nx = Math.sin(r), nz = -Math.cos(r);
  const husM = new THREE.Matrix4().makeBasis(new THREE.Vector3(nz, 0, -nx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)).setPosition(HUS.x, 0, HUS.z);
  const form = glb ? {} : enkleFormer(husM);
  glb?.scene.traverse((o) => { if (o.isMesh) { form[o.name] = pakUd(o.geometry, new THREE.Matrix4().compose(o.position, o.quaternion, o.scale)); } });
  const billeder = [mur, murN, jordkort].filter(Boolean); // (frigives til sidst)
  const huskBillede = (t) => { billeder.push(t); return t; };
  const gruppe = new THREE.Group();
  const rnd = tilfældig(9);
  const u = {
    uSol: { value: new THREE.Vector3(0, 1, 0) }, uHor: { value: new THREE.Color() }, uZen: { value: new THREE.Color() }, uSkaer: { value: new THREE.Color() }, uSky: { value: 0 }, uSkyLav: { value: 0 },
    uJord: { value: jordkort ?? huskBillede(Object.assign(new THREE.DataTexture(new Uint8Array([255, 255, 0, 255]), 1, 1), { needsUpdate: true })) }, uRim: { value: 0 }, uSommer: { value: 1 }, uTydelig: { value: 0.2 },
    uLoev: { value: 1 }, uGul: { value: 0 }, uFald: { value: 0 }, uLigger: { value: 0 }, uBlomst: { value: 0 }, uBrun: { value: 0 }, uBed: { value: 1 }, uBellis: { value: 1 },
  };

  // ---- Materialerne: farven i punkterne er gemt som kvadratroden, og alfa er udsynet til himlen
  const punktfarve = (m) => {
    m.vertexColors = true;
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb * vColor.rgb;')
        .replace('#include <aomap_fragment>', 'float udsyn = mix(0.25, 1.0, vColor.a); reflectedLight.indirectDiffuse *= udsyn; reflectedLight.indirectSpecular *= udsyn;');
    };
    return m;
  };
  const mesh = (geo, mat, til = gruppe, kaster = true) => {
    const o = new THREE.Mesh(geo, mat);
    o.castShadow = kaster; o.receiveShadow = true;
    til.add(o);
    return o;
  };
  if (mur) for (const t of [mur, murN]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16 / 0.96, 16 / 0.5336); t.flipY = true; t.anisotropy = 8; t.needsUpdate = true; }
  const murMat = punktfarve(new THREE.MeshStandardMaterial(mur ? { map: mur, normalMap: murN, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.92 } : { roughness: 0.92 }));
  const før = murMat.onBeforeCompile;
  if (mur) murMat.onBeforeCompile = (s) => { før(s); s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb *= vColor.rgb * vColor.rgb;', 'diffuseColor.rgb *= 1.12;'); };
  mesh(form.mur, murMat);
  const fast = punktfarve(new THREE.MeshStandardMaterial({ roughness: 0.72 }));
  mesh(form.hus, fast); if (form.have) mesh(form.have, fast);
  const stof = punktfarve(new THREE.MeshStandardMaterial({ roughness: 0.86 }));
  const stofFør = stof.onBeforeCompile; // barnet lyser en anelse selv, når det hele ses langt fra (uTydelig), så det er til at få øje på
  stof.onBeforeCompile = (s) => { stofFør(s); s.uniforms.uTydelig = u.uTydelig; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTydelig;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uTydelig;'); };
  const barnS = mesh(form.sommer, stof), barnV = mesh(form.vinter, stof);
  for (const b of [barnS, barnV]) b.geometry.translate(0, 0, FOD); // (så skyggens spids passer med højden på 1,6 m)
  const krans = form.krans ? mesh(form.krans, fast) : null;

  // ---- Huset: tagsten, vinduer, ruder og terrassens fliser
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), F = new THREE.Color();
  const mange = (geo, mat, antal, sæt, til = gruppe, kaster = true) => {
    const o = new THREE.InstancedMesh(geo, mat, antal);
    let n = 0;
    for (let i = 0; i < antal; i++) if (sæt(i, o, n) !== false) n++;
    o.count = n;
    o.castShadow = kaster; o.receiveShadow = true; o.frustumCulled = false;
    til.add(o);
    return o;
  };
  const W2 = HUS.W / 2;
  const teglMat = new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide });
  teglMat.onBeforeCompile = (s) => {
    s.uniforms.uRim = u.uRim;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iRim; uniform float uRim;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix(vColor.rgb, vec3(0.50, 0.55, 0.62), iRim * uRim);');
  };
  if (glb) {
  form.tegl.deleteAttribute('color');
  const kol = 42, ræk = 17, v = HUS.vinkel * RAD, bredde = (HUS.L + 2 * HUS.gavl) / kol, skrå = (W2 + HUS.udhæng) / Math.cos(v);
  const teglRim = new Float32Array(kol * ræk * 2);
  mange(form.tegl, teglMat, kol * ræk * 2, (i, o) => {
    const s = i < kol * ræk ? 1 : -1, k = i % kol, j = Math.floor(i / kol) % ræk;
    const a = (skrå * j) / ræk + 0.0; // meter ned fra rygningen
    const y = HUS.rem + 0.035 + W2 * Math.tan(v) - a * Math.sin(v), z = a * Math.cos(v);
    M.makeRotationFromEuler(new THREE.Euler(v + (rnd() - 0.5) * 0.012, s > 0 ? 0 : Math.PI, 0, 'YXZ')).setPosition((k + 0.5) * bredde - HUS.L / 2 - HUS.gavl, y, z * s);
    o.setMatrixAt(i, M.premultiply(husM));
    const l = 0.72 + rnd() * 0.42, m = rnd() < 0.12 ? 0.68 : 1;
    o.setColorAt(i, F.setRGB(0.40 * l * m, (0.118 + rnd() * 0.02) * l * m, 0.058 * l * m));
    teglRim[i] = s < 0 ? 0.55 + rnd() * 0.2 : 0.05 * rnd();
  });
  form.tegl.setAttribute('iRim', new THREE.InstancedBufferAttribute(teglRim, 1));
  }
  let rudeMat = null;
  if (glb) {
  const rude = form.ruder.attributes.position, ruv = form.ruder.attributes.uv, hj = {};
  const pladser = []; // (glTF har billedets top i v = 0)
  for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 4; k++) hj[`${Math.round(ruv.getX(i * 4 + k))}${Math.round(ruv.getY(i * 4 + k))}`] = new THREE.Vector3().fromBufferAttribute(rude, i * 4 + k);
    const x = hj['11'].clone().sub(hj['01']).normalize(), y = new THREE.Vector3(0, 1, 0), z = x.clone().cross(y);
    pladser.push(new THREE.Matrix4().makeBasis(x, y, z).setPosition(hj['01'].clone().addScaledVector(z, 0.10)));
  }
  mange(form.vindue, fast, 12, (i, o) => o.setMatrixAt(i, pladser[i]));
  rudeMat = new THREE.MeshStandardMaterial({ map: huskBillede(bladBillede(stue, 256)), roughness: 0.06, metalness: 0, envMapIntensity: 1.6, emissive: 0xffffff });
  rudeMat.emissiveMap = rudeMat.map; rudeMat.map.flipY = false;
  form.ruder.deleteAttribute('color');
  mesh(form.ruder, rudeMat, gruppe, false);
  }
  const flise = new THREE.BoxGeometry(0.6, 0.09, 0.6);
  mange(flise, new THREE.MeshStandardMaterial({ roughness: 0.9 }), 15, (i, o) => {
    M.makeTranslation(-2.0 + (i % 5) * 0.62, -0.006 + rnd() * 0.008, W2 + 0.92 + Math.floor(i / 5) * 0.62).premultiply(husM);
    o.setMatrixAt(i, M);
    o.setColorAt(i, F.setRGB(0.31, 0.30, 0.285).multiplyScalar(0.85 + rnd() * 0.25));
  }, gruppe, false);

  if (!(await pust())) return null;
  // ---- Træet: barken lægges om skelettet, og bladene sidder på de tynde grene
  const TRÆ = new THREE.Vector3(3.6, 0, 8.3), kviste = [];
  if (!træTal) { mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.6, 10).translate(3.6, 1.3, 8.3), new THREE.MeshStandardMaterial({ color: 0x6e6052, roughness: 0.95 })); for (let i = 0; i < 900; i++) kviste.push(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(2 * Math.cbrt(rnd())).add(V.set(3.6, 3.9, 8.3))); } else {
    const pos = [], nor = [], idx = [], n = træTal.length / 5, SIDER = letUdgave ? [7, 5, 4, 3, 3] : [10, 8, 6, 4, 3];
    const p = (i) => new THREE.Vector3(træTal[i * 5], træTal[i * 5 + 1], træTal[i * 5 + 2]).multiplyScalar(0.001).add(TRÆ);
    const side = new THREE.Vector3(), bi = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const ny = træTal[i * 5 + 4] < 0, niv = ny ? -1 - træTal[i * 5 + 4] : træTal[i * 5 + 4], sidst = i === n - 1 || træTal[i * 5 + 9] < 0;
      const q = p(i), tyk = Math.max(0.008, træTal[i * 5 + 3] / 10000);
      d.copy(p(sidst ? i : i + 1)).sub(p(ny ? i : i - 1)).normalize();
      if (ny) side.set(d.z, 0.01, -d.x);
      side.addScaledVector(d, -side.dot(d)).normalize(); bi.crossVectors(d, side);
      const s = SIDER[niv], i0 = pos.length / 3;
      for (let k = 0; k < s; k++) {
        const a = (k / s) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
        V.copy(side).multiplyScalar(x).addScaledVector(bi, y);
        nor.push(V.x, V.y, V.z); V.multiplyScalar(tyk).add(q); pos.push(V.x, V.y, V.z);
        if (!ny) { const k2 = (k + 1) % s; idx.push(i0 - s + k, i0 - s + k2, i0 + k2, i0 - s + k, i0 + k2, i0 + k); }
      }
      if (niv >= 3 && !(ny && niv === 3)) kviste.push(q);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    mesh(g, new THREE.MeshStandardMaterial({ color: 0x6e6052, roughness: 0.95, side: THREE.DoubleSide }));
  }
  // Blade: små plader med en kvist. Normalen peger væk fra kronens midte, så kronen får form
  const bladTex = huskBillede(bladBillede(kvist));
  const uniform = (over) => ({ uVaekst: { value: 1 }, uGul: { value: 0 }, uFald: { value: 0 }, uLigger: { value: 0 }, uBlomst: { value: 0 }, uHoest1: { value: new THREE.Color(0.52, 0.34, 0.035) }, uHoest2: { value: new THREE.Color(0.34, 0.125, 0.025) }, ...over });
  const bladMat = (over) => { // over: de uniforms, der følger datoen for netop de blade
    const uu = uniform(over);
    const m = new THREE.MeshStandardMaterial({ map: bladTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uu, { uSol: u.uSol });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 iN; attribute float iU; varying float vU;${AARSTID.hoved}`).replace('void main() {', `void main() {${AARSTID.form}`).replace('#include <begin_vertex>', '')
        .replace('#include <color_vertex>', `#include <color_vertex>${AARSTID.farve}`).replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * normalize(mix(iN, vec3(0.0, 1.0, 0.0), gFald)); vU = mix(iU, 0.8, gFald);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vU; uniform vec3 uSol;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= vU; reflectedLight.indirectSpecular *= vU * 0.5; reflectedLight.directDiffuse *= mix(0.65, 1.0, vU);
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.2, 0.35) * 0.16 * vU * max(0.0, dot(normalize((viewMatrix * vec4(uSol, 0.0)).xyz), -normalize(vViewPosition)));`);
    };
    m.userData.skygge = new THREE.MeshDepthMaterial(); // (skyggen formes af det samme)
    m.userData.skygge.onBeforeCompile = (s) => { Object.assign(s.uniforms, uu); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${AARSTID.hoved}`).replace('void main() {', `void main() {${AARSTID.form}`).replace('#include <begin_vertex>', ''); };
    return m;
  };
  const E = new THREE.Euler();
  function blade(steder, str, mat) { // steder: [{ p, n, u, f }]
    const geo = new THREE.PlaneGeometry(1, 1), iN = new Float32Array(steder.length * 3), iU = new Float32Array(steder.length), iF = new Float32Array(steder.length * 2);
    const o = mange(geo, mat, steder.length, (i, o) => {
      const q = steder[i];
      Q.setFromEuler(E.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3));
      o.setMatrixAt(i, M.compose(q.p, Q, S.setScalar(str * (0.75 + rnd() * 0.5)))); o.setColorAt(i, q.f);
      q.n.toArray(iN, i * 3); iU[i] = q.u; iF[i * 2] = rnd(); iF[i * 2 + 1] = rnd();
    });
    o.customDepthMaterial = mat.userData.skygge;
    S.setScalar(1);
    geo.setAttribute('iN', new THREE.InstancedBufferAttribute(iN, 3)); geo.setAttribute('iU', new THREE.InstancedBufferAttribute(iU, 1)); geo.setAttribute('iF', new THREE.InstancedBufferAttribute(iF, 2));
    return o;
  }
  const midt = new THREE.Vector3(3.6, 3.9, 8.3), løv = [], pr = letUdgave ? 1.5 : 2.4;
  for (const q of kviste) for (let k = 0; k < pr; k++) {
    if (k + 1 > pr && rnd() > pr % 1) continue;
    const p = q.clone().add(V.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.34)), n = p.clone().sub(midt), a = n.length();
    n.normalize(); n.y += 0.35; n.x += (rnd() - 0.5) * 0.7; n.z += (rnd() - 0.5) * 0.7;
    const l = 0.75 + rnd() * 0.5;
    løv.push({ p, n: n.normalize(), u: Math.min(1, 0.30 + 0.32 * a), f: new THREE.Color(0.135 * l + rnd() * 0.03, 0.255 * l, 0.032 * l) });
  }
  blade(løv, letUdgave ? 0.40 : 0.33, bladMat({ uVaekst: u.uLoev, uGul: u.uGul, uFald: u.uFald, uLigger: u.uLigger, uBlomst: u.uBlomst }));
  if (!(await pust())) return null;

  // Bøgehækken i buen bag haven: grøn om sommeren, og om vinteren beholder den sine brune blade
  const hæk = [], R1 = 10.55, R2 = 11.2, HH = 1.6, a0 = -78 * RAD, a1 = 47 * RAD, tæt = letUdgave ? 1700 : 3200;
  const støj = (a) => 0.05 * Math.sin(a * 31) + 0.04 * Math.sin(a * 73 + 1);
  for (let i = 0; i < tæt; i++) {
    const ende = i % 24 === 0, a = ende ? (i % 48 ? a0 : a1) : a0 + (a1 - a0) * rnd(), q = rnd() * 4.0, n = new THREE.Vector3();
    let rr, y;
    if (q < 1.65) { rr = R1; y = q; n.set(-Math.cos(a), 0.25, -Math.sin(a)); } else if (q < 2.35) { rr = R1 + q - 1.65; y = HH; n.set(0, 1, 0); } else { rr = R2; y = q - 2.35; n.set(Math.cos(a), 0.25, Math.sin(a)); }
    if (ende) { rr = R1 + rnd() * (R2 - R1); y = rnd() * HH; }
    n.x += (rnd() - 0.5) * 0.7; n.z += (rnd() - 0.5) * 0.7;
    const p = new THREE.Vector3(MIDT + Math.cos(a) * rr, y + støj(a) * (y / HH) + (rnd() - 0.5) * 0.06, Math.sin(a) * rr), l = 0.7 + rnd() * 0.55, ud = 0.35 + 0.65 * Math.min(1, y / 1.2);
    hæk.push({ p, n: n.normalize(), u: ud, f: new THREE.Color(0.075 * l, 0.175 * l, 0.025 * l) });
  }
  blade(hæk, letUdgave ? 0.38 : 0.29, bladMat({ uGul: u.uBrun, uHoest1: { value: new THREE.Color(0.34, 0.165, 0.06) }, uHoest2: { value: new THREE.Color(0.26, 0.115, 0.045) } }));
  const kerne = new THREE.CylinderGeometry(R2 - 0.1, R2 - 0.1, HH - 0.1, 60, 1, true, Math.PI / 2 - a1, a1 - a0), kerne2 = new THREE.CylinderGeometry(R1 + 0.1, R1 + 0.1, HH - 0.1, 60, 1, true, Math.PI / 2 - a1, a1 - a0);
  const mørk = new THREE.MeshStandardMaterial({ color: 0x1a140c, roughness: 1, side: THREE.DoubleSide });
  for (const g of [kerne, kerne2]) mesh(g, mørk).position.set(MIDT, HH / 2 - 0.05, 0);
  const låg = new THREE.RingGeometry(R1 + 0.1, R2 - 0.1, 60, 1, -a1, a1 - a0); låg.rotateX(-Math.PI / 2);
  mesh(låg, mørk).position.set(MIDT, HH - 0.1, 0);

  // Blomsterbedene ved gavlen og facaden (kun sommer), og bellis i græsset
  const bed = [], hoveder = [], BLOMST = [[0.75, 0.10, 0.22], [0.80, 0.32, 0.45], [0.85, 0.80, 0.72], [0.34, 0.16, 0.62], [0.42, 0.22, 0.70], [0.85, 0.45, 0.05]];
  const iBed = (x, z, h, art) => {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(husM), l = 0.8 + rnd() * 0.4;
    for (let k = 0; k < 1 + h * 5; k++) bed.push({ p: p.clone().add(V.set((rnd() - 0.5) * 0.25, 0.08 + rnd() * h * 0.8, (rnd() - 0.5) * 0.25)), n: new THREE.Vector3((rnd() - 0.5) * 0.8 - 0.4, 0.8, (rnd() - 0.5) * 0.8 + 0.3).normalize(), u: 0.55 + rnd() * 0.45, f: new THREE.Color(0.09 * l, 0.20 * l, 0.045 * l) });
    for (let k = 0; k < (h > 1 ? 9 : 5); k++) hoveder.push([p.clone().add(V.set((rnd() - 0.5) * (h > 1 ? 0.13 : 0.32), h > 1 ? h * (0.4 + (0.62 * k) / 9) : h * (0.75 + rnd() * 0.45), (rnd() - 0.5) * (h > 1 ? 0.13 : 0.32))), h > 1 ? 0.055 : 0.032 + rnd() * 0.02, art]);
  };
  for (let i = 0; i < 7; i++) iBed(-HUS.L / 2 - 0.32 - rnd() * 0.12, 1.3 + i * 0.3, 1.25 + rnd() * 0.5, i % 3); // stokroser ved gavlen
  for (let i = 0; i < 26; i++) iBed(-HUS.L / 2 - 0.62 - rnd() * 0.3, 1.15 + rnd() * 2.1, 0.32 + rnd() * 0.15, 3 + (i % 2));
  for (let i = 0; i < 34; i++) iBed(1.95 + rnd() * 2.3, W2 + 0.3 + rnd() * 0.5, 0.35 + rnd() * 0.25, i % 6);
  blade(bed, 0.24, bladMat({ uVaekst: u.uBed }));
  // Blomsterne vokser frem og visner hver for sig (uden skygge, de er små)
  const vokser = (mat, på) => { mat.onBeforeCompile = (s) => { s.uniforms.uPaa = på; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iF; uniform float uPaa;').replace('#include <begin_vertex>', 'vec3 transformed = position * smoothstep(iF, iF + 0.15, uPaa * 1.15);'); }; return mat; };
  const medF = (geo, n) => geo.setAttribute('iF', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, rnd), 1));
  const hovedMat = vokser(new THREE.MeshStandardMaterial({ roughness: 0.8 }), u.uBed);
  mange(medF(new THREE.IcosahedronGeometry(1, 0), hoveder.length), hovedMat, hoveder.length, (i, o) => { const [p, s, a] = hoveder[i]; o.setMatrixAt(i, M.makeScale(s, s * 0.8, s).setPosition(p)); o.setColorAt(i, F.setRGB(...BLOMST[a]).multiplyScalar(0.8 + rnd() * 0.4)); }, gruppe, false);
  if (!(await pust())) return null;

  // ---- Græsset: en plade med farven fra en shader og tusindvis af totter med den samme farve
  const GRÆS = /* glsl */`${STØJ}
uniform sampler2D uJord; uniform float uRim, uSommer;
vec4 graes(vec2 p) { // rgb = farven, a = udsynet
  vec2 k = texture2D(uJord, vec2(p.x - ${MIDT.toFixed(1)}, -p.y) / ${(2 * RADIUS).toFixed(1)} + 0.5).rg;
  float a = fbm(p * 0.55 + 3.0), b = fbm(p * 3.1), f = st(p * 38.0) * 0.5 + st(p * 83.0) * 0.5;
  vec3 s = mix(vec3(0.060, 0.150, 0.018), vec3(0.135, 0.235, 0.040), a * 0.75 + b * 0.35);
  s = mix(s, vec3(0.19, 0.22, 0.075), smoothstep(0.58, 0.80, a) * 0.45);
  vec3 w = mix(vec3(0.095, 0.155, 0.036), vec3(0.165, 0.215, 0.062), a * 0.7 + b * 0.4);
  vec3 c = mix(w, s, uSommer) * mix(0.88 + 0.24 * f, 0.62 + 0.76 * f, uSommer);
  float rim = uRim * (1.0 - smoothstep(0.10, 0.75, k.g + (b - 0.5) * 0.30));
  c = mix(c, vec3(0.50, 0.56, 0.62) * (0.70 + 0.5 * f), rim * 0.82 + uRim * 0.15 * (0.6 + 0.8 * a));
  return vec4(c, mix(0.35, 1.0, k.r));
}`;
  const græsMat = (tot) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.95, side: tot ? THREE.DoubleSide : THREE.FrontSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uJord: u.uJord, uRim: u.uRim, uSommer: u.uSommer, uSol: u.uSol });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vP; varying float vH; ${tot ? 'attribute vec3 iN;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${tot ? 'vP = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz; vH = position.y;' : 'vP = position.xz; vH = 0.35;'}`);
      if (tot) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSommer; uniform vec3 uSol;').replace('#include <defaultnormal_vertex>', 'float kn = mix(0.18, 1.0, uSommer); vec3 transformedNormal = normalMatrix * normalize(vec3(iN.x * kn, iN.y, iN.z * kn) + vec3(uSol.x, 0.0, uSol.z) * 0.10 * (1.0 - uSommer));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP; varying float vH; ${GRÆS}`)
        .replace('#include <color_fragment>', 'vec4 gr = graes(vP); diffuseColor.rgb = gr.rgb * mix(0.80 + 0.40 * vH, 0.62 + 0.75 * vH, uSommer);')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gr.a; reflectedLight.indirectSpecular *= gr.a * 0.4;');
      if (tot) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    return m;
  };
  const plade = new THREE.CircleGeometry(RADIUS, 96); plade.rotateX(-Math.PI / 2); plade.translate(MIDT, 0, 0);
  mesh(plade, græsMat(false), gruppe, false);
  const tot = new THREE.BufferGeometry(), tp = [], ANTAL = TEST_HURTIG ? 2500 : letUdgave ? 12000 : 30000;
  for (let k = 0; k < 4; k++) { const a = k * 1.7, x = Math.cos(a), z = Math.sin(a), o = 0.35 * (k % 2 ? 1 : -1); tp.push(x * -0.13 + z * o * 0.4, 0, z * -0.13 - x * o * 0.4, x * 0.13 + z * o * 0.4, 0, z * 0.13 - x * o * 0.4, x * 0.2 + z * o, 0.8 + 0.2 * (k % 3), z * 0.2 - x * o); }
  tot.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tot.computeVertexNormals();
  const tN = new Float32Array(ANTAL * 3), ind = husM.clone().invert();
  const sti = []; { const a = new THREE.Vector3(1.16, 0, W2 + 1.7).applyMatrix4(husM); for (let i = 0; i < 14; i++) { const t = i / 13, m = (p0, p1, p2) => (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t * t * p2; sti.push([m(a.x, 0.2, -6.4), m(a.z, 4.4, 6.0)]); } }
  mange(tot, græsMat(true), ANTAL, (i, o, n) => {
    const a = rnd() * 6.2832, q = Math.sqrt(rnd()) * (RADIUS - 0.03), x = MIDT + Math.cos(a) * q, z = Math.sin(a) * q;
    V.set(x, 0, z).applyMatrix4(ind);
    if (Math.abs(V.x) < HUS.L / 2 + 0.05 && Math.abs(V.z) < W2 + 0.05) return false;
    if (V.x > -2.35 && V.x < 0.85 && V.z > W2 && V.z < W2 + 2.5) return false;
    if (V.x > 0.4 && V.x < 2 && V.z > W2 && V.z < W2 + 1.4) return false;
    for (const s of sti) if ((x - s[0]) ** 2 + (z - s[1]) ** 2 < 0.075) return false;
    const h = 0.055 + rnd() * 0.05;
    o.setMatrixAt(n, M.compose(V.set(x, -0.004, z), Q.setFromEuler(E.set(0, rnd() * 6.3, 0)), S.set(0.085, h, 0.085)));
    V.set((rnd() - 0.5) * 0.36, 1, (rnd() - 0.5) * 0.36).normalize().toArray(tN, n * 3);
    return true;
  }, gruppe, false);
  S.setScalar(1);
  tot.setAttribute('iN', new THREE.InstancedBufferAttribute(tN, 3));
  mange(medF(new THREE.CircleGeometry(0.024, 6).rotateX(-1.2), 420), vokser(new THREE.MeshStandardMaterial({ color: 0xa9a89c, roughness: 0.9, side: THREE.DoubleSide }), u.uBellis), 420, (i, o) => {
    const a = rnd() * 6.3, q = 1.5 + rnd() * 6.5, c = Math.floor(i / 30) * 0.45;
    o.setMatrixAt(i, M.makeRotationY(rnd() * 6).setPosition(Math.cos(c * 2.6 + a * 0.12) * q * (0.6 + 0.4 * rnd()), 0.075, Math.sin(c * 2.6 + a * 0.12) * q));
    V.setFromMatrixPosition(M).applyMatrix4(ind);
    if (Math.abs(V.x) < HUS.L / 2 + 0.7 && V.z > -W2 - 0.2 && V.z < W2 + 3.2) o.setMatrixAt(i, M.makeScale(0, 0, 0));
  }, gruppe, false);

  // Dannebrog i vinden fra syd: hejses i maj og tages ned i september
  const flag = new THREE.PlaneGeometry(1.96, 1.48, 22, 8), fp = flag.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 0.98, y = fp.getY(i), b = x * 0.55; fp.setXYZ(i, x * 0.965, y - 0.06 * x * x * 0.5, Math.sin(x * 4.6 - y * 0.9) * 0.13 * Math.min(1, b)); }
  flag.computeVertexNormals();
  const fane = mesh(flag, new THREE.MeshStandardMaterial({ map: huskBillede(bladBillede(dannebrog, 256)), side: THREE.DoubleSide, roughness: 0.85 }));
  fane.position.set(9.4, 6.55, -6.23); fane.rotation.y = 68 * RAD;

  // ---- Himlen inde i glaskuplen, og glasset
  const skal = new THREE.SphereGeometry(KUPPEL, 72, 28, 0, Math.PI * 2, 0, Math.PI / 2);
  const himmelMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { ...u, uHel: { value: 0 } },
    vertexShader: 'varying vec3 vD, vS; void main() { vD = position; vec4 w = modelMatrix * vec4(position, 1.0); vS = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vD, vS; uniform float uHel; ${STØJ} ${HIMMEL}
void main() { vec3 d = normalize(vD); gKant = smoothstep(0.12, 0.55, abs(dot(d, normalize(vS)))); float a = mix(1.0, 0.30, smoothstep(0.42, 1.0, d.y));
  vec3 c = d.y < 0.0 ? mix(uHor * 0.35, vec3(0.06, 0.09, 0.03) * dot(uHor, vec3(0.6)), smoothstep(0.0, -0.2, d.y)) : himmel(d);
  gl_FragColor = vec4(c, max(a, uHel));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const himmelKuppel = new THREE.Mesh(skal, himmelMat); himmelKuppel.renderOrder = -2; himmelKuppel.position.x = MIDT; gruppe.add(himmelKuppel);
  const glas = new THREE.Mesh(skal, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vV, vD; void main() { vD = normalize(position); vec4 q = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * vD; vV = -q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec3 vN, vV, vD;
void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float k = pow(f, 5.0) * 0.34 + pow(f, 1.8) * 0.03;
  float s = smoothstep(0.030, 0.0, abs(dot(vD, normalize(vec3(-0.42, 0.30, 0.86))) - 0.50)) * smoothstep(0.30, 0.55, vD.y) * smoothstep(0.90, 0.6, vD.y) * step(vD.x, 0.0);
  gl_FragColor = vec4(vec3(0.62, 0.80, 1.0) * (k + s * 0.10), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  }));
  glas.renderOrder = 6; glas.position.x = MIDT; gruppe.add(glas);
  // Foden: et drejet stykke mørkt træ med en messingring om glasset
  const drej = (profil, mat) => { const o = new THREE.Mesh(new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), 128), mat); o.position.x = MIDT; o.receiveShadow = true; gruppe.add(o); return o; };
  drej([[KUPPEL + 0.12, -0.1], [KUPPEL + 0.17, -0.02], [KUPPEL + 0.12, 0.07], [KUPPEL + 0.02, 0.09], [KUPPEL - 0.06, 0.05], [KUPPEL - 0.08, -0.1]].reverse(), new THREE.MeshStandardMaterial({ color: 0xc9963f, metalness: 1, roughness: 0.32 }));
  drej([[9, -1.5], [KUPPEL + 0.1, -1.5], [KUPPEL + 0.42, -1.36], [KUPPEL + 0.45, -1.15], [KUPPEL + 0.12, -0.92], [KUPPEL + 0.10, -0.45], [KUPPEL + 0.34, -0.30], [KUPPEL + 0.34, -0.14], [KUPPEL + 0.2, -0.07], [RADIUS - 0.05, -0.07]], new THREE.MeshStandardMaterial({ color: 0x3a2114, roughness: 0.42, side: THREE.DoubleSide }));

  // ---- Lyset: Solen med skygger (tegnes kun igen, når datoen ændrer sig) og himlens lys fra den samme himmel
  const sol = new THREE.DirectionalLight(0xffffff, 1), K = sol.shadow.camera;
  sol.castShadow = true; sol.shadow.mapSize.setScalar(TEST_HURTIG ? 1024 : letUdgave ? 2048 : 4096); sol.shadow.radius = 2.2; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.012; sol.shadow.autoUpdate = false;
  Object.assign(K, { left: -12.8, right: 12.8, top: 12.8, bottom: -12.8, near: 1, far: 62 });
  gruppe.add(sol, sol.target);
  const pmrem = new THREE.PMREMGenerator(renderer), miljøScene = new THREE.Scene();
  const heleMat = himmelMat.clone(); heleMat.uniforms = { ...u, uHel: { value: 1 } }; heleMat.transparent = false;
  miljøScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), heleMat));
  let miljø = null, miljøDag = -99, dagNu = 172, ro = 0, skyggeVenter = false, billedNr = 0;
  const regnet = { skygger: 0, himmel: 0 }; // hvor mange gange det dyre er lavet (til testen)

  // Alt det billige følger datoen med det samme (også brøkdele af en dag)
  function sæt(dag) {
    if (dag === dagNu && miljø) return;
    dagNu = dag; ro = 0; skyggeVenter = true;
    const j = sommerlys(dag), brun = hækBrun(dag); // j = 1 midt på sommeren, 0 midt på vinteren
    u.uSol.value.fromArray(solRetning(dag));
    sol.position.copy(u.uSol.value).multiplyScalar(32); sol.target.position.set(MIDT, 0, 0); sol.position.x += MIDT;
    sol.color.setRGB(1, 0.70 + 0.25 * j, 0.39 + 0.45 * j); sol.intensity = 8.8 - 4.9 * j;
    u.uHor.value.setRGB(0.46 - 0.02 * j, 0.50 + 0.12 * j, 0.56 + 0.34 * j); u.uZen.value.setRGB(0.050 - 0.010 * j, 0.125 + 0.025 * j, 0.30 + 0.16 * j); u.uSkaer.value.setRGB(1.0 - 0.45 * j, 0.56 - 0.04 * j, 0.23 + 0.25 * j);
    u.uSky.value = 0.45 + 0.40 * j; u.uSkyLav.value = 1 - j; u.uRim.value = rimPå(dag); u.uSommer.value = Math.max(løvPå(dag), j * 0.7);
    u.uLoev.value = løvPå(dag); u.uGul.value = gulPå(dag); u.uFald.value = faldPå(dag); u.uLigger.value = liggerPå(dag); u.uBlomst.value = blomstPå(dag);
    u.uBrun.value = brun; u.uBed.value = bedPå(dag); u.uBellis.value = bellisPå(dag);
    if (rudeMat) { rudeMat.emissiveIntensity = 0.05 + 0.62 * (1 - j); rudeMat.color.setScalar(0.35 - 0.17 * j); }
    mørk.color.setHex(0x1a140c).lerp(MØRKBRUN, brun);
    barnS.visible = sommertøj(dag); barnV.visible = !barnS.visible;
    if (krans) krans.visible = kransPå(dag);
    fane.visible = flagPå(dag) > 0.02; fane.position.y = 1.4 + 5.15 * flagPå(dag);
  }
  const MØRKBRUN = new THREE.Color(0x40260f);
  // Det dyre. Kaldes hvert billede, mens haven ses. straks: lav det hele nu (når haven åbnes). Giver himlens lys til scene.environment
  function tegnLys(dt, straks = false) {
    ro += dt; billedNr++;
    if (skyggeVenter && (straks || !letUdgave || ro > 0.1 || billedNr % 2 === 0)) { sol.shadow.needsUpdate = true; skyggeVenter = false; regnet.skygger++; }
    const flyttet = Math.abs(dagNu - miljøDag);
    if (straks || flyttet >= MILJØ_DAGE || (flyttet > 0.3 && ro > MILJØ_RO)) {
      const ny = pmrem.fromScene(miljøScene, 0.02, 0.1, 50, { size: 64 }); // (himlen er blød, så 64 punkter er nok)
      miljø?.dispose(); miljø = ny; miljøDag = dagNu; regnet.himmel++;
    }
    return miljø.texture;
  }

  // Skyggens spids regnet af barnets egne punkter (til kontrol): meter nord for fødderne
  function måltSkygge(dag) {
    const p = (sommertøj(dag) ? barnS : barnV).geometry.attributes.position, t = Math.tan(solHøjde(dag) * RAD);
    let l = 0, top = 0;
    for (let i = 0; i < p.count; i++) { l = Math.max(l, -p.getZ(i) + p.getY(i) / t); top = Math.max(top, p.getY(i)); }
    return { længde: l, højde: top };
  }

  function frigiv() {
    for (const rod of [gruppe, miljøScene]) rod.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); o.customDepthMaterial?.dispose(); if (o.isInstancedMesh) o.dispose(); });
    for (const t of billeder) t.dispose();
    miljø?.dispose(); pmrem.dispose();
    sol.shadow.dispose(); sol.shadow.map = null;
    gruppe.clear(); gruppe.removeFromParent();
  }
  sæt(172);
  // tydelig(x): hvor meget barnet lyser selv
  return { gruppe, sæt, tegnLys, måltSkygge, frigiv, regnet, tydelig: (x) => { u.uTydelig.value = x; }, nød: !glb, uniforms: u, KUPPEL, RADIUS, MIDT };
}
