// Dykket ind i asteroidebæltet (docs/drejebog-asteroidebaeltet.md, byggetrin A2: afsnit 6 trin 1, 7 og 10).
//
// Fra hele bæltet ned til én klippe på 3 km: fra ca. 2,5 mia. km til 12 km på ca. 11 sekunder.
// - Den flydende midte: Alt regnes i JS med 64-bit tal (AU for bæltet, km for de nære klipper), og det, der tegnes, står
//   i forhold til kameraets mål F: scenens koordinater er (AU - F) · k. Skalaen k (enheder pr. AU) følger afstanden w
//   fra kameraet til målet, så kameraet højst står D_KAM enheder fra midten, og 32-bit tal i shaderne aldrig skal holde
//   både AU og meter. Det, der er længere væk end HIMMEL, tegnes på en kugle med den radius i samme retning (bæltets
//   prikker i shaderen, Solen, Mars og Jupiter i asteroider.js med tilVerden), så det står på himlen inden for
//   kameraets fjerneste grænse. Stjernehimlen (700-1300 enheder ude) står så altid som uendelig langt væk.
// - Vejen: van Wijk og Nuijs glatte zoom (glatVej) fra blikket over bæltet til 40 km fra klippen, med en tidsplan (PLAN),
//   så man er inde i bæltet efter ca. 1,5 s, flyver mellem prikkerne i ca. 3,5 s og venter på klippen i ca. 2 s.
//   Imens drejer blikket, så Solen står lige over klippen. Så flyver kameraet i en bue rundt om klippen (forbi) og ender
//   10-24 km fra den, så den næste klippes retning er i billedet (alt efter skærmens form).
// - De nære klipper (js/data/asteroider/klipper.js): ca. 11.450 klipper over 1 km i en kugle på 45 mio. km om målet med den
//   rigtige tæthed og fast frø. Feltet er drejet fast, så den næste klippe ligger ude langs bæltet (feltet er tilfældigt
//   og ens i alle retninger, så det ændrer ikke tallene). Prikker langt væk (samme regel som bæltet: DYK_GLSL) og en
//   kantet klippe tæt på: lavIsmåne med klump og her flader, hvor stykker er slået af, kratere og en grå tekstur.
// - Tælleren "Nærmeste klippe" øverst i midten regnes af de samme tal, som tegnes: bæltets prikker (Kepler i JS for
//   dagen, hvor man dykkede) og de nære klipper. Ved klippen: mærket for den næste klippe ("kan ikke ses").
// - "Som øjet ser" (uOeje i bæltets shader og her): kun det, der er lyst nok til øjet.
// - En klode som mål (A3b, js/asteroider/klode.js): flyv(vej, besøg) kører en anden vej med den samme flydende midte.
//   Så er de nære klipper, tælleren og mærket væk, systemet kan være drejet (Q: ved et sted er "op" væk fra jorden),
//   og besøg siger, hvor tæt og langt væk man må zoome, og holder kameraet over jorden. Uden et besøg er alt som før.
// - ROLIG: en toning (0,45 s) i stedet for flyvningerne. Detaljerne står i docs/kode/asteroider.md.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG, drejHimmel } from '../scene3d.js';
import { glatVej } from '../solsystem/rejse.js';
import { lavIsmåne } from '../solsystem/maane.js';
import { DYK_GLSL, dykUniforms } from './baelte.js';
import { pladsAf, dagFraEpoke } from '../data/asteroider/baner.js';
import { lavNærfelt, nærmeste as nærmesteIFelt, AU_KM, afstandTekst, afstandDele, tilfældig, dFraH } from '../data/asteroider/klipper.js';
import { lavRytme, sætLevende } from '../data/levende-tal.js';
import { lyd } from '../lyd.js';

const GRAD = Math.PI / 180;
export const HIMMEL = 1500; // scenens enheder: længere væk tegnes på en kugle med denne radius
const D_KAM = 4; // kameraets afstand til målet i scenens enheder, når skalaen er større end 1 AU pr. enhed
const W_FREM = 40 / AU_KM; // AU: zoomet ender 40 km fra klippens midte
const W_MIN = 2.8 / AU_KM, W_MAKS = 3000 / AU_KM; // AU: hvor tæt på og langt væk man selv kan zoome ved klippen
const T_FORBI = 3.2; // s: det sidste stykke ind (fra 40 km) og buen rundt om klippen
const W_BUE = 2500 / AU_KM; // AU: her begynder buen rundt om klippen (klippen er ca. en halv pixel)
const T_RO = 0.45; // s: toningen med ROLIG
export const MAKS_PX = LAV_KVALITET ? 5 : 6; // de største prikker under dykket (dem, kameraet flyver tæt forbi)
const RING_AU = 2.8; // målet ligger 2,8 AU fra Solen tæt ved Jordens baneplan, hvor bæltet er tættest
const FRI_KM = 3.5e6; // ingen af bæltets prikker er nærmere målet end det (så tallet ved klippen kommer fra feltet)
// Tidsplanen for zoomet: [sekunder, afstanden til målet i AU]. Starten er ca. 17 AU (blikket over bæltet).
const PLAN = [[0, 17], [1.5, 1.2], [3.3, 0.15], [5.2, 0.02], [6.8, 2000 / AU_KM], [8.0, W_FREM]];
// Slutbilledet (i målets retninger: ud fra Solen, nord, med banen): blikket ud langs bæltet, lidt mod Solen og lidt ned,
// så klippen er lidt under halvt belyst (fasevinklen ca. 100°). Den næste klippe står 12° over klippen (mod nord), så
// mærket ikke står oven i klippen.
const BLIK_SLUT = new THREE.Vector3(-0.2, -0.17, 0.97).normalize();
const NÆSTE_VINKEL = 12 * GRAD;
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const glat = (t) => t * t * (3 - 2 * t);
const Y = new THREE.Vector3(0, 1, 0);

// En blød, voksende kurve gennem punkterne (Fritsch og Carlson), vandret i begge ender
export function blødKurve(xs, ys) {
  const n = xs.length, h = [], δ = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); δ.push((ys[i + 1] - ys[i]) / h[i]); }
  for (let i = 1; i < n - 1; i++) {
    if (δ[i - 1] * δ[i] <= 0) continue;
    const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
    m[i] = (a + b) / (a / δ[i - 1] + b / δ[i]);
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

// Drejer enhedsvektoren a mod b med vinklen v (langs storcirklen), ud = resultatet (ud må ikke være a)
export function drejMod(a, b, v, ud) {
  const p = ud.copy(b).addScaledVector(a, -a.dot(b));
  if (p.lengthSq() < 1e-12) return ud.copy(a);
  p.normalize();
  return ud.multiplyScalar(Math.sin(v)).addScaledVector(a, Math.cos(v));
}

// ---------- Klippens form og tekstur ----------
// En hurtig støj i 3D (værdistøj, -1 til 1) og nogle lag af den
function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) & 0xffff) / 32767.5 - 1;
}
function støj3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const fx = x - xi, fy = y - yi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
}
const lag = (x, y, z, n = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < n; i++) { s += a * støj3(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s; };

// Kraterne og fladerne for form nr. (fast frø): kratere { c (retning), ρ (vinkelradius), dybde, kant, frisk } og flader
// { n (retning), h (afstand i radier) }
function formTal(nr) {
  const r = tilfældig(101 + nr * 37);
  const retning = () => { const z = r() * 2 - 1, v = r() * 2 * Math.PI, s = Math.sqrt(1 - z * z); return new THREE.Vector3(s * Math.cos(v), z, s * Math.sin(v)); };
  const flader = Array.from({ length: 3 + Math.floor(r() * 3) }, () => ({ n: retning(), h: 0.6 + r() * 0.25 }));
  const kratere = Array.from({ length: 44 }, () => {
    const ρ = 0.05 + 0.42 * r() ** 2.6; // mange små, få store
    // De store er gamle og slidte (flade), de små er friske (dybe, med en skarp kant)
    const gammel = THREE.MathUtils.smoothstep(ρ, 0.12, 0.3);
    return { c: retning(), ρ, dybde: (0.25 - 0.13 * gammel) * ρ, kant: (0.07 - 0.035 * gammel) * ρ, frisk: r() < 0.3, o: r() * 50 };
  });
  return { flader, kratere };
}
// Højden (i radier) af kraterne i retningen n
function kraterHøjde(n, kratere) {
  let h = 0;
  for (const k of kratere) {
    const θ = Math.acos(klem(n.dot(k.c), -1, 1));
    if (θ > k.ρ * 2.6) continue;
    // Kanten er lidt uregelmæssig (ingen kratere er helt runde)
    const x = (θ / k.ρ) * (1 + 0.16 * støj3(n.x * 7 + k.o, n.y * 7, n.z * 7));
    if (x < 1) h += -k.dybde + (k.dybde + k.kant) * x * x;
    else if (x < 2.2) h += k.kant * Math.exp(-(((x - 1) / 0.35) ** 2));
  }
  return h;
}
// Former geometrien (lavet af lavIsmåne med klump): flader, kratere og lidt ujævnhed. Alt afhænger kun af retningen, så
// punkterne i sømmen og ved polerne flytter sig ens, og deres normaler lægges sammen bagefter (som klumpet i maane.js).
function formKlippe(geo, R, nr) {
  const { flader, kratere } = formTal(nr);
  const pos = geo.attributes.position, p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    let r = p.length() / R;
    n.copy(p).normalize();
    for (const f of flader) { const c = n.dot(f.n); if (c > 0 && r * c > f.h) r = f.h / c; }
    r += kraterHøjde(n, kratere);
    r *= 1 + 0.03 * lag(n.x * 4, n.y * 4, n.z * 4, 3) + 0.008 * lag(n.x * 22, n.y * 22, n.z * 22, 2);
    pos.setXYZ(i, n.x * r * R, n.y * r * R, n.z * r * R);
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal, samlet = new Map();
  const nøgle = (i) => `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`;
  for (let i = 0; i < pos.count; i++) {
    const k = nøgle(i), v = samlet.get(k) ?? new THREE.Vector3();
    samlet.set(k, v.add(p.fromBufferAttribute(nrm, i)));
  }
  for (let i = 0; i < pos.count; i++) { const v = samlet.get(nøgle(i)).clone().normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
  geo.computeBoundingSphere();
}
// En grå tekstur (støj og lysere kanter om de friske kratere), regnet i retningen for hvert punkt, så der ingen søm er
function klippeTekstur(nr, B = TEST_HURTIG ? 64 : LAV_KVALITET ? 256 : 512) {
  const H = B / 2, c = document.createElement('canvas');
  c.width = B; c.height = H;
  const g = c.getContext('2d'), billede = g.createImageData(B, H);
  const { kratere } = formTal(nr), n = new THREE.Vector3();
  for (let y = 0; y < H; y++) {
    const θ = ((y + 0.5) / H) * Math.PI;
    for (let x = 0; x < B; x++) {
      const φ = ((x + 0.5) / B) * 2 * Math.PI;
      n.set(-Math.cos(φ) * Math.sin(θ), Math.cos(θ), Math.sin(φ) * Math.sin(θ));
      let a = 0.74 + 0.16 * lag(n.x * 3 + 7, n.y * 3, n.z * 3) + 0.08 * lag(n.x * 18, n.y * 18, n.z * 18, 3);
      for (const k of kratere) {
        if (!k.frisk) continue;
        const d = Math.acos(klem(n.dot(k.c), -1, 1)) / k.ρ;
        if (d < 2.4) a += 0.12 * Math.exp(-(((d - 1.1) / 0.5) ** 2));
      }
      const v = Math.round(klem(a, 0, 1) * 255), i = (y * B + x) * 4;
      billede.data[i] = billede.data[i + 1] = billede.data[i + 2] = v;
      billede.data[i + 3] = 255;
    }
  }
  g.putImageData(billede, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

// ---------- Prikkerne for de nære klipper (samme regel som bæltets, DYK_GLSL) ----------
// Mens kameraet flyver, trækkes hver prik ud til en stribe (som på et foto med lukkertiden LUKKER). Der kommer ikke flere prikker
const LUKKER = 0.05; // s
const MAKS_STRIBE = LAV_KVALITET ? 40 : 90; // px
const PRIK_V = /* glsl */ `
attribute float aH; attribute float aMaal;
uniform float uPx, uMaksPx, uLys, uFelt, uMaalLys, uR, uMaalR;
uniform vec3 uSolV; uniform vec3 uFart; uniform vec2 uSkaerm; uniform float uMaksStribe;
varying vec3 vFarve; varying float vStr; varying vec2 vStribe;
${DYK_GLSL}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec4 mvFoer = vec4(mv.xyz + uFart, 1.0); // where the dot was, one exposure ago
  float d = length(mv.xyz);
  // the target's dot in front of the rock's own (tiny, dark) shape, so the shape does not hide it
  if (aMaal > 0.5) mv.xyz *= max(0.0, 1.0 - uMaalR / max(d, 1e-12));
  gl_Position = projectionMatrix * himmel(mv);
  vec2 sl = dykPrik(mix(2.8, 1.0, smoothstep(4.0, 12.0, aH)), mix(1.0, 0.3, smoothstep(5.0, 13.5, aH)), 1.0, aH, uR, d, mv.xyz, uSolV);
  float s = sl.x, lys = sl.y;
  if (aMaal > 0.5) { s = max(s, 2.6 * (1.0 - uOeje)); lys *= uMaalLys; } else lys *= uFelt;
  vStr = clamp(s, 1.0, uMaksPx) * uPx;
  vFarve = mix(vec3(0.95, 0.86, 0.74), vec3(1.0), 0.5 * uOeje) * lys * uLys;
  // Motion streak: the sprite grows to hold the way the dot moved on the screen, and the light is spread along it
  vStribe = vec2(0.0);
  vec4 foer = projectionMatrix * himmel(mvFoer);
  if (aMaal < 0.5 && dot(uFart, uFart) > 0.0 && gl_Position.w > 0.0 && foer.w > 0.0) {
    vec2 vej = (foer.xy / foer.w - gl_Position.xy / gl_Position.w) * 0.5 * uSkaerm;
    float l = length(vej);
    if (l > 0.6 * vStr) {
      vStribe = vej * min(1.0, uMaksStribe / l);
      gl_Position.xy += vStribe / uSkaerm * gl_Position.w;
      vFarve *= mix(1.0, 0.62, smoothstep(0.0, 12.0 * uPx, l));
    }
  }
  gl_PointSize = vStr + length(vStribe);
}`;
const PRIK_F = /* glsl */ `
varying vec3 vFarve; varying float vStr; varying vec2 vStribe;
void main() {
  float a = 1.0;
  float l = length(vStribe);
  if (l > 0.0) {
    // a capsule from the dot (bright) back to where it was (dark). gl_PointCoord has y down
    vec2 c = (gl_PointCoord - 0.5) * vec2(1.0, -1.0) * (vStr + l) + 0.5 * vStribe;
    float t = clamp(dot(c, vStribe) / (l * l), 0.0, 1.0);
    float r = length(c - vStribe * t) / max(0.5 * vStr, 0.9);
    if (r > 1.0) discard;
    a = (1.0 - 0.7 * r * r) * (1.0 - 0.85 * t);
  } else if (vStr > 2.2) { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; a = 1.0 - d * 2.8; }
  gl_FragColor = vec4(vFarve * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---------- Dykket ----------
// verden: fra scene3d.js. system: gruppen med alt i AU (bæltet, banerne). gruppe: fænomenets gruppe. vindue: 3D-billedets
// element. tekst: TEKST fra js/data/sider/asteroider.js. ringAU: punktet med den gule ring (AU). kanDykke(): om ringen
// må vises. vedTryk(): ringen er trykket.
export function lavDyk({ verden, system, gruppe, vindue, tekst, ringAU, kanDykke, vedTryk }) {
  const { kamera } = verden;
  const orbit = verden.styring;
  const u = dykUniforms(); // deles med bæltets shader (asteroider.js sætter dem ind i bæltets materiale)
  const F = new THREE.Vector3(); // kameraets mål (AU, programmets retninger), 64 bit
  let k = 1; // scenens enheder pr. AU
  let wNu = 1; // kameraets afstand til målet (AU)
  let tilstand = 'ude'; // 'ude' (bæltet), 'ned' (dykket), 'inde' (ved klippen), 'op' (ud igen)
  let dykLys = 0, øjeLys = 0, øje = false;
  let ned = null, op = null, toning = null, sidsteVej = null;
  let tInde = 0;
  let frossen = false; // (testene: dykket står stille, til sætTid flytter det)
  let baner = null, dato = 0; // sættes af start()
  const hv = new THREE.Vector3(), hv2 = new THREE.Vector3(), hq = new THREE.Quaternion(), hv4 = new THREE.Quaternion();
  const ID = new THREE.Quaternion();
  let besøg = null; // ved en klode: { grænser(), hold(p), fokus(ud) } (klode.js), ellers null
  const Q = new THREE.Quaternion(), Qi = new THREE.Quaternion(); // systemets drejning og den modsatte (kun ved en klode)
  const sætQ = (q) => { Q.copy(q); Qi.copy(q).invert(); drejHimmel(besøg ? Q : null); };

  // ---------- De nære klipper ----------
  const felt = lavNærfelt();
  const målT = new THREE.Vector3(); // målet (AU)
  const feltQ = new THREE.Quaternion(); // fra feltets retninger (km) til programmets
  const feltAU = new Float64Array(felt.antal * 3); // klippernes plads (AU), regnet ved starten
  const kamFørAU = new THREE.Vector3(); // kameraets plads i sidste billede (striberne)
  let kamFør = false;
  const nær = new THREE.Group();
  nær.visible = false;
  gruppe.add(nær);
  const prikMat = new THREE.ShaderMaterial({
    uniforms: {
      ...u, uPx: { value: verden.renderer.getPixelRatio() }, uMaksPx: { value: MAKS_PX }, uLys: { value: 0.55 },
      uFelt: { value: 0 }, uMaalLys: { value: 0 }, uR: { value: RING_AU }, uMaalR: { value: 0 }, uSolV: { value: new THREE.Vector3() },
      uFart: { value: new THREE.Vector3() }, uSkaerm: { value: new THREE.Vector2(1, 1) }, uMaksStribe: { value: 0 },
    },
    vertexShader: PRIK_V, fragmentShader: PRIK_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  {
    const pos = new Float32Array(felt.antal * 3), h = new Float32Array(felt.antal), m = new Float32Array(felt.antal);
    for (let i = 0; i < felt.antal; i++) { pos.set([felt.x[i], felt.y[i], felt.z[i]], i * 3); h[i] = felt.H[i]; m[i] = i === 0 ? 1 : 0; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aH', new THREE.BufferAttribute(h, 1));
    geo.setAttribute('aMaal', new THREE.BufferAttribute(m, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const prikker = new THREE.Points(geo, prikMat);
    prikker.frustumCulled = false;
    prikker.renderOrder = 1;
    prikker.onBeforeRender = (r, s, kam) => { prikMat.uniforms.uSolV.value.copy(F).multiplyScalar(-k).applyMatrix4(kam.matrixWorldInverse); };
    nær.add(prikker);
  }
  // Klippen, man dykker ned til (bygges ved første dyk). Shaderen laves nu (en lille kugle), så den er klar.
  const SEG = TEST_HURTIG ? 40 : LAV_KVALITET ? 128 : 192;
  let klippe = null; // { m (lavIsmåne), R (km, den største radius), tekstur }
  const forvarm = lavIsmåne(1, { segmenter: 6 });
  forvarm.gruppe.visible = false;
  gruppe.add(forvarm.gruppe);
  // Klippen bygges, mens man ser på bæltet (ca. 0,1 s på en pc), så det ikke hakker, når man trykker på ringen
  const bygTid = setTimeout(() => bygKlippe(), TEST_HURTIG ? 50 : 2500);
  function bygKlippe() {
    if (klippe) return;
    const R = felt.D[0] / 2, nr = felt.form[0];
    const m = lavIsmåne(R, { farve: [0.62, 0.58, 0.54], lys: 1.25, segmenter: SEG, klump: { frø: 5 + nr * 11, styrke: 0.2 } });
    formKlippe(m.gruppe.children[0].geometry, R, nr);
    const t = klippeTekstur(nr);
    m.sætKort(t);
    m.gruppe.visible = false;
    nær.add(m.gruppe);
    let største = 0;
    const pos = m.gruppe.children[0].geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) største = Math.max(største, hv.fromBufferAttribute(pos, i).length());
    klippe = { m, R: største, tekstur: t };
  }

  // Bæltets prikker (Kepler i JS for dagen, hvor man dykkede): til tælleren og til at vælge målet
  let ægte = new Float64Array(0), ægteN = 0, ægteR = new Float32Array(0);
  function regnÆgte() {
    ægteN = baner?.antal ?? 0;
    ægte = new Float64Array(ægteN * 3);
    ægteR = new Float32Array(ægteN);
    const X = [0, 0, 0], dag = dagFraEpoke(dato);
    for (let i = 0; i < ægteN; i++) {
      pladsAf(baner, i, dag, X);
      ægte[i * 3] = X[1]; ægte[i * 3 + 1] = X[2]; ægte[i * 3 + 2] = X[0];
      ægteR[i] = dFraH(baner.H[i]) / 2; // radius (km)
    }
  }
  // Den nærmeste af bæltets prikker til p (AU): { i, km }
  function nærmesteÆgte(p) {
    let best = Infinity, hvem = -1;
    for (let i = 0; i < ægteN; i++) {
      const dx = ægte[i * 3] - p.x, dy = ægte[i * 3 + 1] - p.y, dz = ægte[i * 3 + 2] - p.z;
      const q = dx * dx + dy * dy + dz * dz;
      if (q < best) { best = q; hvem = i; }
    }
    return { i: hvem, km: Math.sqrt(best) * AU_KM };
  }
  // Den nærmeste klippe til p (AU) blandt alt, der tegnes: { km, felt: nr eller -1, ægte: nr eller -1, fri (km fra p
  // til overfladen af den klippe, der er tættest på) }
  function nærmesteKlippe(p, udenMål = false) {
    const a = nærmesteÆgte(p);
    let best = a.km, hvem = { felt: -1, ægte: a.i };
    let fri = a.i >= 0 ? a.km - ægteR[a.i] : Infinity;
    for (let i = udenMål ? 1 : 0; i < felt.antal; i++) {
      const dx = (feltAU[i * 3] - p.x) * AU_KM, dy = (feltAU[i * 3 + 1] - p.y) * AU_KM, dz = (feltAU[i * 3 + 2] - p.z) * AU_KM;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const r = i === 0 && klippe ? klippe.R : felt.D[i] / 2;
      fri = Math.min(fri, d - r);
      if (d < best) { best = d; hvem = { felt: i, ægte: -1 }; }
    }
    return { km: best, ...hvem, fri };
  }

  // Målet: punktet ved ringen (eller tæt ved), hvor ingen af bæltets prikker er nærmere end FRI_KM. Feltet drejes, så den
  // næste klippe ligger ude langs bæltet (BLIK_SLUT og NÆSTE_VINKEL).
  const eR = new THREE.Vector3(), eN = new THREE.Vector3(), eT = new THREE.Vector3();
  let næste = null; // { km, felt, ægte, au }
  // En retning i målets retninger (ud fra Solen, nord, med banen) i programmets
  const iMålet = (v, ud) => ud.set(0, 0, 0).addScaledVector(eR, v.x).addScaledVector(eN, v.y).addScaledVector(eT, v.z);
  function vælgMål() {
    const r = tilfældig(5);
    målT.copy(ringAU);
    for (let i = 0; i < 60; i++) {
      if (i > 0) målT.copy(ringAU).add(hv.set((r() * 2 - 1) * 0.04, (r() * 2 - 1) * 0.01, (r() * 2 - 1) * 0.04));
      if (nærmesteÆgte(målT).km > FRI_KM) break;
    }
    // Målets retninger: ud fra Solen, nord og med banen (mod uret set fra nord)
    eR.copy(målT).setY(0).normalize();
    eN.copy(Y);
    eT.crossVectors(eN, eR);
    const qBasis = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(eR, eN, hv.crossVectors(eR, eN)));
    const nn = nærmesteIFelt(felt, 0);
    const fra = new THREE.Vector3(felt.x[nn.j], felt.y[nn.j], felt.z[nn.j]).normalize().applyQuaternion(qBasis);
    const blik = iMålet(BLIK_SLUT, new THREE.Vector3());
    const op = eN.clone().addScaledVector(blik, -eN.dot(blik)).normalize(); // mod nord, vinkelret på blikket
    const til = blik.multiplyScalar(Math.cos(NÆSTE_VINKEL)).addScaledVector(op, Math.sin(NÆSTE_VINKEL));
    feltQ.setFromUnitVectors(fra, til).multiply(qBasis);
    for (let i = 0; i < felt.antal; i++) {
      hv.set(felt.x[i], felt.y[i], felt.z[i]).applyQuaternion(feltQ).divideScalar(AU_KM).add(målT);
      feltAU.set([hv.x, hv.y, hv.z], i * 3);
    }
    const n = nærmesteKlippe(målT, true);
    const au = n.felt >= 0 ? new THREE.Vector3().fromArray(feltAU, n.felt * 3) : new THREE.Vector3().fromArray(ægte, n.ægte * 3);
    næste = { km: n.km, felt: n.felt, ægte: n.ægte, au };
  }

  // ---------- Skalaen og pladserne i scenen ----------
  function sætKamera(w, r) {
    wNu = w;
    k = w > D_KAM ? 1 : D_KAM / w;
    kamera.position.copy(r).multiplyScalar(w * k);
    orbit.target.set(0, 0, 0);
  }
  function sætSystem() {
    system.position.copy(F).multiplyScalar(-k).applyQuaternion(Q);
    system.quaternion.copy(Q);
    system.scale.setScalar(k);
    nær.position.copy(målT).sub(F).multiplyScalar(k);
    nær.scale.setScalar(k / AU_KM);
    nær.quaternion.copy(feltQ);
  }
  // Et punkt (AU) i scenens koordinater. Er det længere end HIMMEL fra kameraet, lægges det ind på kuglen i samme retning.
  // Giver afstanden fra kameraet (efter flytningen). faktor: hvor meget det blev flyttet ind (1 = ikke flyttet).
  let faktor = 1;
  function tilVerden(au, ud) {
    ud.copy(au).sub(F).multiplyScalar(k).applyQuaternion(Q);
    const d = ud.distanceTo(kamera.position);
    faktor = 1;
    if (d > HIMMEL) {
      faktor = HIMMEL / d;
      ud.sub(kamera.position).multiplyScalar(faktor).add(kamera.position);
      return HIMMEL;
    }
    return d;
  }
  // Kameraets plads (AU)
  const kamAU = (ud) => ud.copy(kamera.position).applyQuaternion(Qi).divideScalar(k).add(F);

  // ---------- Tælleren, mærket for den næste klippe og ringen (HTML oven på 3D-billedet) ----------
  const tæller = document.createElement('div');
  tæller.className = 'ab-afstand lt-hoejre';
  tæller.hidden = true;
  // Levende tal (stilguiden A10): den faste tekst og enheden står stille, kun tallet skifter, højst 4 gange i sekundet
  const tællerRytme = lavRytme();
  let tællerTrin = -1;
  const mærke = document.createElement('div');
  mærke.className = 'ob-navn med-ring ab-naeste';
  mærke.hidden = true;
  mærke.innerHTML = '<span class="ob-ring"></span><span class="ob-tekst"><span></span><small></small></span><span class="ab-pil" aria-hidden="true">➜</span>';
  const [mærkeLinje, mærkeLille] = mærke.querySelectorAll('.ob-tekst > *');
  mærkeLille.textContent = tekst.kanIkkeSes;
  const pil = mærke.querySelector('.ab-pil');
  const mærkeTekst = mærke.querySelector('.ob-tekst');
  // Den gule ring i bæltet (en knap, så den kan bruges med tastaturet)
  const ring = document.createElement('button');
  ring.type = 'button';
  ring.className = 'ab-dyk';
  ring.hidden = true;
  ring.setAttribute('aria-label', tekst.dykRing);
  ring.innerHTML = '<span class="ab-dyk-ring" aria-hidden="true"></span><span class="ab-dyk-navn"></span>';
  ring.lastChild.textContent = tekst.dykRing;
  ring.addEventListener('click', () => vedTryk());
  const mørke = document.createElement('div');
  mørke.className = 'ob-mørke';
  vindue.append(tæller, mærke, ring, mørke);
  const styrBoks = document.getElementById('solsystemStyr') ?? vindue;
  let mærkeVist = '';
  const vr = { left: 0, top: 0 };
  const sp = new THREE.Vector3();
  // Et punkt i scenen på skærmen (side-pixel). foran: foran kameraet.
  function påSkærm(p, ud) {
    sp.copy(p).applyMatrix4(kamera.matrixWorldInverse);
    ud.foran = sp.z < 0;
    sp.applyMatrix4(kamera.projectionMatrix);
    ud.x = ((sp.x + 1) / 2) * innerWidth;
    ud.y = ((1 - sp.y) / 2) * innerHeight;
    return ud;
  }
  const mp = { x: 0, y: 0, foran: false };
  const mærkeTest = { x: 0, y: 0, inde: false };

  // ---------- Start, vejen ned og vejen op ----------
  // Vinklen fra midten af billedet til kanten af hullet mellem panelerne (lodret og vandret, radianer). Vinduets højde
  // svarer til 40° (se centrerVindue i scene3d.js).
  function halvVinkler() {
    const { hul } = verden, t = Math.tan(20 * GRAD) / innerHeight;
    return { v: Math.atan(t * hul.height), h: Math.atan(t * hul.width) };
  }
  // Vejen ned: zoomet (glatVej med tidsplanen) og buen rundt om klippen. stilling(t, ud) giver { w, F, r } til tiden t.
  function lavVejNed() {
    const F0 = F.clone();
    const r0 = kamera.position.clone().normalize();
    const w0 = wNu;
    const d = F0.distanceTo(målT);
    const vej = glatVej(d, w0, W_FREM);
    // Toppen af w (kameraet trækker sig først tilbage, hvis målet er langt til siden)
    let sTop = 0, wTop = w0;
    for (let i = 1; i <= 200; i++) { const s = (vej.S * i) / 200, w = vej.w(s); if (w > wTop) { wTop = w; sTop = s; } }
    const sVed = (w) => { let a = sTop, b = vej.S; for (let i = 0; i < 64; i++) { const m = (a + b) / 2; if (vej.w(m) > w) a = m; else b = m; } return (a + b) / 2; };
    // Tidsplanen fra der, hvor w0 står i planen (er man allerede tæt på, starter man længere fremme)
    const lw = Math.log(w0);
    let t0 = 0;
    for (let i = 0; i < PLAN.length - 1; i++) {
      const [ta, wa] = PLAN[i], [tb, wb] = PLAN[i + 1];
      if (lw <= Math.log(wa) && lw >= Math.log(wb)) { t0 = ta + ((Math.log(wa) - lw) / (Math.log(wa) - Math.log(wb))) * (tb - ta); break; }
      if (lw < Math.log(wb)) t0 = tb;
    }
    t0 = Math.min(t0, PLAN[PLAN.length - 1][0] - 1.5);
    const ts = [0], ss = [0];
    for (const [t, w] of PLAN) {
      if (t <= t0 + 0.4 || w >= wTop * 0.9) continue;
      ts.push(t - t0);
      ss.push(w <= W_FREM ? vej.S : sVed(w));
    }
    if (ss[ss.length - 1] !== vej.S) { ts.push(Math.max(ts[ts.length - 1] + 1, PLAN[PLAN.length - 1][0] - t0)); ss.push(vej.S); }
    const sAf = blødKurve(ts, ss);
    const TZ = ts[ts.length - 1];
    // Blikket under zoomet: Solen kommer til at stå lige over klippen (0,6 af den lodrette halve vinkel)
    const { v: av, h: ah } = halvVinkler();
    const S = målT.clone().negate().normalize(); // mod Solen fra målet
    const v0 = r0.clone().negate();
    const β1 = Math.max(6 * GRAD, 0.6 * av);
    const v1 = S.angleTo(v0) > β1 ? drejMod(S, v0, β1, new THREE.Vector3()) : v0.clone();
    const r1 = v1.clone().negate();
    // Slutbilledet: den næste klippe står γ over midten, og klippen fylder ca. 0,36 af den mindste halve vinkel
    const γ = klem(0.62 * Math.min(av, ah), 7 * GRAD, 13 * GRAD);
    const nn = næste.au.clone().sub(målT).normalize();
    const ned = Y.clone().negate().addScaledVector(nn, nn.y).normalize();
    const vSlut = nn.clone().multiplyScalar(Math.cos(γ)).addScaledVector(ned, Math.sin(γ)).normalize();
    const r2 = vSlut.clone().negate();
    const w2 = klem(klippe.R / Math.tan(0.36 * Math.min(av, ah)), 10, 24) / AU_KM;
    const qA = new THREE.Quaternion().setFromUnitVectors(r0, r1);
    const qB = new THREE.Quaternion().setFromUnitVectors(r1, r2);
    const T = TZ + T_FORBI;
    // Buen rundt om klippen begynder, når klippen er ca. en halv pixel (W_BUE): Den vokser frem fra en tynd lysende kant
    // i modlys (Solen over den) til en klippe, der er lidt under halvt belyst
    let tBue = 0;
    for (let a = 0, b = TZ; b - a > 1e-3;) { const m = (a + b) / 2; if (vej.w(sAf(m)) > W_BUE) a = m; else b = m; tBue = m; }
    tBue = Math.max(tBue, TZ * 0.8);
    const qT = new THREE.Quaternion();
    function stilling(t, ud) {
      if (t < TZ) {
        const s = sAf(t);
        ud.w = vej.w(s);
        ud.F.lerpVectors(F0, målT, d > 1e-12 ? Math.min(1, vej.u(s) / d) : 1);
      } else {
        const e = glat(klem((t - TZ) / T_FORBI));
        ud.w = Math.exp(Math.log(W_FREM) + (Math.log(w2) - Math.log(W_FREM)) * e);
        ud.F.copy(målT);
      }
      hq.slerpQuaternions(ID, qA, glat(klem(t / (TZ * 0.8))));
      qT.slerpQuaternions(ID, qB, glat(klem((t - tBue) / (T - tBue)))).multiply(hq);
      ud.r.copy(r0).applyQuaternion(qT);
      return ud;
    }
    return { T, TZ, stilling, w2, r2 };
  }
  const st = { w: 0, F: new THREE.Vector3(), r: new THREE.Vector3(), Q: new THREE.Quaternion() };

  // Går over til den flydende midte fra der, hvor kameraet er nu
  function flydende() {
    if (tilstand === 'ude') {
      // Fra bæltets blik: scenen står i AU, så F og w kommer fra kameraet nu
      F.copy(orbit.target);
      kamera.position.sub(orbit.target);
      orbit.target.set(0, 0, 0);
      k = 1;
      wNu = kamera.position.length();
    } else {
      // (midt på vejen op: videre derfra)
      wNu = kamAU(hv).distanceTo(F);
    }
  }
  // Flyv til en klode eller et sted på den (klode.js). lavVej(fra) får { w, F, r, Q } nu og giver { T, stilling(t, ud) }.
  function flyv(lavVej, nytBesøg) {
    flydende();
    besøg = nytBesøg;
    op = null;
    ned = { ...lavVej({ w: wNu, F: F.clone(), r: kamera.position.clone().normalize(), Q: Q.clone() }), t: 0 };
    tilstand = 'ned';
    tInde = 0;
    orbit.enabled = false;
    nær.visible = false;
    if (ROLIG) tonTil(() => { ned.t = ned.T; kørNed(0); });
  }
  // Ved en klode: kameraet holdes over jorden
  function holdOver() {
    if (!besøg?.hold(kamAU(hv))) return;
    kamera.position.copy(hv).sub(F).multiplyScalar(k).applyQuaternion(Q);
    wNu = kamera.position.length() / k;
  }

  // Dyk ned fra der, hvor kameraet er nu. b: banerne (bæltets prikker), d: datoen (ms), som bæltet står stille på.
  function start(b, d) {
    if (tilstand === 'ned' || tilstand === 'inde') return;
    baner = b;
    dato = d;
    flydende();
    besøg = null;
    st.Q.identity();
    sætQ(ID);
    regnÆgte();
    bygKlippe();
    vælgMål();
    op = null;
    ned = { ...lavVejNed(), t: 0 };
    sidsteVej = ned;
    tilstand = 'ned';
    tInde = 0;
    orbit.enabled = false;
    nær.visible = true;
    tællerRytme.nulstil(); tællerTrin = -1;
    if (ROLIG) tonTil(() => { ned.t = ned.T; kørNed(0); });
    else lyd.sus(ned.T * 0.6, 0.09); // et svagt sus, der stiger, mens prikkerne fejer forbi
  }
  function kørNed(dt) {
    ned.t = Math.min(ned.T, ned.t + dt);
    ned.stilling(ned.t, st);
    F.copy(st.F);
    if (besøg) sætQ(st.Q);
    sætKamera(st.w, st.r);
    holdOver();
    if (ned.t >= ned.T) {
      tilstand = 'inde';
      tInde = 0;
      orbit.enabled = true;
      ned = null;
    }
  }
  // Ud igen til blikket b ({ mål (AU), retning, afstand (AU) }). færdig() kaldes, når man er ude.
  function ud(b, færdig) {
    if (tilstand === 'ude') { færdig?.(); return; }
    const F0 = F.clone(), w0 = wNu, r0 = kamera.position.clone().normalize();
    const d = F0.distanceTo(b.mål);
    const vej = glatVej(d, w0, b.afstand);
    op = { F0, F1: b.mål.clone(), r0, r1: b.retning.clone().normalize(), vej, d, t: 0, T: klem(vej.S * 0.28, 3, 4.5), færdig };
    op.q = new THREE.Quaternion().setFromUnitVectors(op.r0, op.r1);
    op.Q0 = Q.clone();
    ned = null;
    tilstand = 'op';
    orbit.enabled = false;
    if (ROLIG) tonTil(() => { op.t = op.T; kørOp(0); });
  }
  function kørOp(dt) {
    op.t = Math.min(op.T, op.t + dt);
    const e = glat(op.t / op.T);
    const s = e * op.vej.S;
    F.lerpVectors(op.F0, op.F1, op.d > 1e-12 ? Math.min(1, op.vej.u(s) / op.d) : 1);
    hq.slerpQuaternions(ID, op.q, glat(klem((op.t / op.T - 0.2) / 0.8)));
    if (besøg) sætQ(hv4.slerpQuaternions(op.Q0, ID, glat(klem((op.t / op.T - 0.2) / 0.8))));
    sætKamera(op.vej.w(s), hv.copy(op.r0).applyQuaternion(hq));
    if (op.t >= op.T) {
      // Ude: scenen står i AU igen med Solen i midten (som i A1)
      kamera.position.add(hv.copy(F).multiplyScalar(k));
      orbit.target.copy(F).multiplyScalar(k);
      F.set(0, 0, 0);
      k = 1;
      tilstand = 'ude';
      besøg = null;
      sætQ(ID);
      nær.visible = false;
      orbit.enabled = true;
      dykLys = 0;
      const f = op.færdig;
      op = null;
      f?.();
    }
  }
  // ROLIG: mod sort på halvdelen af tiden, skift, og frem igen
  function tonTil(skift) { toning = { t: 0, skift, skiftet: false }; }
  function kørToning(dt) {
    toning.t += dt;
    if (!toning.skiftet && toning.t >= T_RO / 2) { toning.skiftet = true; toning.skift(); }
    mørke.style.opacity = String(toning.t < T_RO / 2 ? toning.t / (T_RO / 2) : Math.max(0, 1 - (toning.t - T_RO / 2) / (T_RO / 2)));
    if (toning.t >= T_RO) { toning = null; mørke.style.opacity = '0'; }
  }

  // Ved klippen: Styringen drejer og zoomer. Bagefter sættes skalaen, så kameraet står D_KAM fra midten igen.
  function følgInde() {
    const D = kamera.position.length();
    if (D < 1e-12) return;
    const [min, maks] = besøg ? besøg.grænser() : [W_MIN, W_MAKS];
    wNu = klem(D / k, min, maks);
    if (besøg) {
      kamera.position.setLength(wNu * k);
      besøg.fokus(F); // (stedet på jorden, når højderne er hentet)
      holdOver();
    }
    k = D_KAM / wNu;
    kamera.position.setLength(D_KAM);
  }

  // Et skilt øverst i midten af hullet, men til venstre for Styr-boksen, hvis de ellers rører hinanden
  function øverst(e) {
    const { hul } = verden, b = e.offsetWidth;
    let x = hul.left + hul.width / 2, y = hul.top + 10;
    const styr = styrBoks.getBoundingClientRect();
    if (styr.width > 0 && styr.top < hul.top + 60 && x + b / 2 > styr.left - 10) {
      // Er der ikke plads til venstre for Styr-boksen (telefonen på langs), står skiltet under den
      if (styr.left - 10 - (hul.left + 8) >= b) x = styr.left - 10 - b / 2;
      else y = styr.bottom + 8;
    }
    e.style.transform = `translate(${(x - b / 2 - vr.left).toFixed(1)}px, ${(y - vr.top).toFixed(1)}px)`;
  }

  // ---------- Hvert billede (også i pause) ----------
  const ringP = new THREE.Vector3(), mål3 = new THREE.Vector3();
  const rp = { x: 0, y: 0, foran: false };
  function opdater(dt) {
    if (frossen) dt = 0;
    const rect = vindue.getBoundingClientRect();
    vr.left = rect.left; vr.top = rect.top;
    const venter = toning && !toning.skiftet; // (ROLIG: kameraet står, til billedet er sort)
    if (toning) kørToning(dt);
    if (tilstand === 'ned' && !venter) kørNed(dt);
    else if (tilstand === 'op' && !venter) kørOp(dt);
    else if (tilstand === 'inde') { følgInde(); tInde += dt; }
    const aktiv = tilstand !== 'ude';
    // Prikkerne følger dykket ind (og ud igen), "Som øjet ser" glider
    dykLys = aktiv ? Math.min(1, dykLys + dt * 3) : 0;
    øjeLys = klem(øjeLys + (øje && tilstand === 'inde' ? dt : -dt) * 2.5);
    if (aktiv) sætSystem();
    else { system.position.set(0, 0, 0); system.quaternion.identity(); system.scale.setScalar(1); }
    u.uDyk.value = aktiv ? dykLys : 0;
    u.uOeje.value = øjeLys;
    u.uK.value = k;
    u.uDref.value = wNu * k;
    u.uHimmel.value = aktiv ? HIMMEL : 0;
    // De nære klipper toner ind, når kameraet er inde i feltet (under ca. 0,3 AU fra målet)
    const ind = aktiv && !besøg ? 1 - THREE.MathUtils.smoothstep(wNu, 0.2, 0.32) : 0;
    prikMat.uniforms.uFelt.value = ind;
    // Striberne: hvor langt kameraet er fløjet i lukkertiden (LUKKER s), i kameraets retninger og scenens enheder
    const fart = prikMat.uniforms.uFart.value;
    kamAU(hv);
    if (ind > 0 && dt > 0 && kamFør && !ROLIG) {
      fart.copy(hv).sub(kamFørAU).multiplyScalar((k * LUKKER) / dt).applyQuaternion(Q).applyQuaternion(hv4.copy(kamera.quaternion).invert());
      verden.renderer.getDrawingBufferSize(prikMat.uniforms.uSkaerm.value);
      prikMat.uniforms.uMaksStribe.value = MAKS_STRIBE * verden.renderer.getPixelRatio();
    } else fart.set(0, 0, 0);
    kamFørAU.copy(hv);
    kamFør = ind > 0;
    // Klippen: en form, når den er over ca. 0,6 pixel i radius, og prikken toner væk, når formen er over 2 pixel
    let rPx = 0;
    if (aktiv && klippe && !besøg) {
      const dKm = kamAU(hv).distanceTo(målT) * AU_KM;
      rPx = ((klippe.R / Math.max(dKm, 1e-6)) * innerHeight) / (2 * Math.tan(20 * GRAD));
      klippe.m.gruppe.visible = rPx > 0.6;
      klippe.m.sæt(hv2.copy(målT).negate().normalize());
    } else if (klippe) klippe.m.gruppe.visible = false;
    prikMat.uniforms.uMaalLys.value = ind * (1 - THREE.MathUtils.smoothstep(rPx, 0.8, 2.2)) * 3.2;
    prikMat.uniforms.uMaalR.value = klippe ? (klippe.R * 1.1 * k) / AU_KM : 0;

    // Skiltene regnes med kameraet, som det står i dette billede (asteroider.js gør det samme bagefter)
    kamera.lookAt(orbit.target);
    kamera.updateMatrixWorld();
    // Tælleren: under dykket og 3 s ved klippen (så går den væk, og mærket kommer)
    const visTæller = besøg ? false : tilstand === 'ned' || (tilstand === 'inde' && tInde < 3.4);
    if (visTæller && baner) {
      if (tællerRytme(dt)) {
        const d = afstandDele(nærmesteKlippe(kamAU(hv)).km, tællerTrin);
        tællerTrin = d.trin;
        sætLevende(tæller, tekst.nærmeste, d.tal, d.enhed);
      }
      øverst(tæller);
      tæller.style.opacity = String(tilstand === 'inde' ? klem((3.4 - tInde) / 0.6) : 1);
    }
    tæller.hidden = !visTæller;

    // Mærket for den næste klippe: ved klippen efter 0,6 s, i klippens retning eller ved kanten af hullet med en pil
    const visMærke = Boolean(tilstand === 'inde' && tInde > 0.6 && næste && !besøg);
    mærke.hidden = !visMærke;
    if (visMærke) {
      const t = tekst.næste(afstandTekst(næste.km));
      if (t !== mærkeVist) { mærkeVist = t; mærkeLinje.textContent = t; }
      tilVerden(næste.au, mål3);
      påSkærm(mål3, mp);
      const { hul } = verden;
      const m = 28, cx = hul.left + hul.width / 2, cy = hul.top + hul.height / 2;
      const inde = mp.foran && mp.x > hul.left + m && mp.x < hul.left + hul.width - m && mp.y > hul.top + m && mp.y < hul.top + hul.height - m;
      let x = mp.x, y = mp.y;
      if (!inde) {
        // Retningen fra midten (bagved: spejlet), og så ud til kanten
        let dx = mp.x - cx, dy = mp.y - cy;
        if (!mp.foran) { dx = -dx; dy = -dy; }
        const l = Math.hypot(dx, dy) || 1;
        dx /= l; dy /= l;
        const s = Math.min((hul.width / 2 - m) / Math.max(1e-6, Math.abs(dx)), (hul.height / 2 - m) / Math.max(1e-6, Math.abs(dy)));
        x = cx + dx * s; y = cy + dy * s;
        pil.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
      }
      mærke.classList.toggle('kant', !inde);
      mærke.style.transform = `translate(${(x - vr.left).toFixed(1)}px, ${(y - vr.top).toFixed(1)}px)`;
      // Teksten over ringen i den øverste halvdel (ellers under), og altid inden for hullet
      const tb = mærkeTekst.offsetWidth, th = mærkeTekst.offsetHeight;
      const over = y > hul.top + th + 40 && y < cy;
      const tx = klem(-tb / 2, hul.left + 8 - x, hul.left + hul.width - 8 - tb - x);
      mærkeTekst.style.transform = `translate(${tx.toFixed(1)}px, ${(over ? -th - 16 : 16).toFixed(1)}px)`;
      mærke.style.opacity = String(klem((tInde - 0.6) / 0.5));
      Object.assign(mærkeTest, { x, y, inde });
    }

    // Den gule ring i bæltet (kun ude, ved hele bæltet, når intet andet sker)
    let visRing = tilstand === 'ude' && kanDykke();
    if (visRing) {
      tilVerden(ringAU, ringP);
      påSkærm(ringP, rp);
      const { hul } = verden;
      visRing = rp.foran && rp.x > hul.left + 22 && rp.x < hul.left + hul.width - 22 && rp.y > hul.top + 22 && rp.y < hul.top + hul.height - 22;
      if (visRing) ring.style.transform = `translate(${(rp.x - vr.left).toFixed(1)}px, ${(rp.y - vr.top).toFixed(1)}px)`;
    }
    ring.hidden = !visRing;
  }

  // Klippen drejer langsomt (spiltiden, står stille i pause)
  function drej(tid) {
    if (!klippe || tilstand === 'ude') return;
    hv.fromArray(felt.akse, 0);
    klippe.m.gruppe.quaternion.setFromAxisAngle(hv, felt.fase[0] + felt.fart[0] * tid);
  }

  return {
    u,
    tilVerden,
    get faktor() { return faktor; },
    get k() { return k; },
    get w() { return wNu; },
    get tilstand() { return tilstand; },
    aktiv: () => tilstand !== 'ude',
    flyver: () => tilstand === 'ned' || tilstand === 'op',
    // Hvor meget Solen, Mars og Jupiter er tegnet større (1 ved bæltet, 0 inde ved klippen)
    overdriv: () => (tilstand === 'ude' ? 1 : THREE.MathUtils.smoothstep(Math.log(wNu), Math.log(0.03), Math.log(1.5))),
    start,
    flyv,
    ud,
    opdater,
    øverst,
    kamAU,
    Q, // systemets drejning (ved et sted på en klode)
    fremdrift: () => (op ? op.t / op.T : ned ? ned.t / ned.T : 1), // hvor langt flyvningen er (0-1)
    drej,
    somØjet: (til) => { øje = til; },
    get øje() { return øjeLys; },
    stop() {
      clearTimeout(bygTid);
      drejHimmel(null);
      tæller.remove(); mærke.remove(); ring.remove(); mørke.remove();
      klippe?.tekstur.dispose();
    },
    test: {
      tilstand: () => tilstand,
      hop: () => {
        if (toning) { if (!toning.skiftet) { toning.skiftet = true; toning.skift(); } toning = null; mørke.style.opacity = '0'; }
        if (tilstand === 'ned') { ned.t = ned.T; kørNed(0); }
        else if (tilstand === 'op') { op.t = op.T; kørOp(0); }
      },
      // Målet og den næste klippe (km fra målet, og om det er en af de nære klipper eller en af bæltets prikker)
      mål: () => ({ au: målT.toArray(), fraSolen: målT.length(), næste: næste && { km: næste.km, felt: næste.felt, ægte: næste.ægte }, felt: felt.antal, ægte: ægteN }),
      nærmesteKm: () => nærmesteKlippe(kamAU(hv)).km,
      tæller: () => (tæller.hidden ? null : tæller.textContent),
      mærke: () => (mærke.hidden ? null : { tekst: mærke.textContent, ...mærkeTest }),
      kamera: () => ({ wKm: wNu * AU_KM, k, F: F.toArray(), verden: kamera.position.toArray(), fraMål: kamAU(hv).distanceTo(målT) * AU_KM }),
      klippe: () => (klippe ? { synlig: klippe.m.gruppe.visible, R: klippe.R, verdenR: (klippe.R * k) / AU_KM, punkter: klippe.m.gruppe.children[0].geometry.attributes.position.count } : null),
      // Vejen ned prøvet i n punkter: hvor tæt kameraet kommer på overfladen af en klippe (km, mindst)
      bane: (n = 400) => {
        const vej = sidsteVej;
        if (!vej) return null;
        let fri = Infinity, ved = 0;
        const s = { w: 0, F: new THREE.Vector3(), r: new THREE.Vector3() };
        for (let i = 0; i <= n; i++) {
          const t = (vej.T * i) / n;
          vej.stilling(t, s);
          const x = nærmesteKlippe(s.F.clone().addScaledVector(s.r, s.w)).fri;
          if (x < fri) { fri = x; ved = t; }
        }
        return { fri, ved, T: vej.T, TZ: vej.TZ };
      },
      fri: () => nærmesteKlippe(kamAU(hv)).fri,
      // Til optagelser: dykket står stille (frys), og sætTid(t) stiller det på tiden t (s) fra starten
      frys: (til) => { frossen = til; },
      sætTid: (t) => {
        dykLys = 1;
        tællerRytme.nulstil();
        if (tilstand === 'ned' && t < ned.T) { ned.t = t; kørNed(0); }
        else if (tilstand === 'ned') { const T = ned.T; ned.t = T; kørNed(0); tInde = t - T; }
        else if (tilstand === 'inde' && sidsteVej) tInde = t - sidsteVej.T;
      },
      ring: () => (ring.hidden ? null : { x: rp.x, y: rp.y }),
      målSkærm: () => { const p = new THREE.Vector3(); tilVerden(målT, p); const ud = påSkærm(p, {}); return { ...ud, maalLys: prikMat.uniforms.uMaalLys.value, felt: prikMat.uniforms.uFelt.value, synlig: nær.visible }; },
      uniforms: () => ({ uDyk: u.uDyk.value, uOeje: u.uOeje.value, uK: u.uK.value, uHimmel: u.uHimmel.value, uDref: u.uDref.value }),
      u,
      // Hvor mange af de nære klipper står i billedet, og hvor store (q = afstand til målet / afstand til klippen)
      feltISyn: () => {
        const ud = { ind: prikMat.uniforms.uFelt.value, iBilledet: 0, q1: 0, q05: 0 };
        const p = new THREE.Vector3(), c = kamAU(new THREE.Vector3()), fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse));
        for (let i = 0; i < felt.antal; i++) {
          p.fromArray(feltAU, i * 3);
          const q = wNu / p.distanceTo(c);
          tilVerden(p, p);
          if (!fr.containsPoint(p)) continue;
          ud.iBilledet++; if (q > 1) ud.q1++; if (q > 0.5) ud.q05++;
        }
        return ud;
      },
    },
  };
}
