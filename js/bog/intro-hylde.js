// Introturens scene med bøgerne (docs/drejebog-introtur.md nr. 13, docs/kode/introtur.md): Kameraet glider bagud i tiden langs de
// byggede bøger på en hylde, Huygens' bog glider ud og åbner sig på side 47 fra 1659, og hans egen tegning af Saturn rejser sig fra
// papiret. Den bruges kun i turen (døren er tilIntro i js/opdagelser.js), og hylden i Opdagelserne er stadig HTML.
//
// Delt i tre, så hylden kan skiftes ud (fx med en model fra Blender) uden at røre resten:
// - lavReol(ting): planken, bagvæggen, de gamle bøger bagved og årstallene. Kun noget, der står stille.
//   Målene, den skal passe til, er HØJ, BRED, TYK, AFSTAND og PLANKE (en bogs omslag står frem mod +z, og planken er y = 0).
// - lavBind(ting, b): én bog med omslag (åbn(φ) drejer den forreste halvdel om ryggen).
// - lavSaturn(): tegningen, der rejser sig.
import * as THREE from 'three';
import { verden, LAV_KVALITET, ROLIG, TEST_HURTIG, visRumstøv, lavPrikTekstur } from '../scene3d.js';
import { hentBillede } from '../hentning.js';
import { grafiktrin } from '../grafiktrin.js';
import { byggede } from '../data/opdagelser.js';

export const BRED = 1.54, HØJ = 2.24, TYK = 0.4, AFSTAND = 1.98;
const PLANKE = { tyk: 0.24, dyb: 0.95, afstand: 3.3 }; // planken går fra z = -1.7 til z = dyb, og der er `afstand` op til den næste
const PLADE = 0.055; // omslagets tykkelse
const SIDE = { b: BRED - 0.07, h: HØJ - 0.12 }; // en side i bogen
const MAPPE = 'billeder/biblioteket/';
const ÅBNE_SIDER = [`${MAPPE}huygens-s47.webp`, `${MAPPE}huygens-s16.webp`, `${MAPPE}huygens-s48.webp`];
const TRÆ = `billeder/strom/trae${LAV_KVALITET ? '-lille' : ''}.webp`;
const GRAD = Math.PI / 180;
// Tegningen på side 47, målt i billedet på 1000 × 1414: midten, kuglens radius (dele af sidens bredde) og ringens hældning.
// Ringen er 2,25 gange kuglen (9 til 4, som der står på siden), og hullet er lige så bredt som ringen
const TEGNING = { x: 449 / 1000, y: 1 - 922 / 1414, r: 135 / 1000, hældning: 10.2, skæv: -1 };
const RING_IND = 1.625, RING_UD = 2.25;

// Hele billeder til turens hentning på forhånd
export const introFiler = () => [...byggede().map((b) => b.portræt), ...ÅBNE_SIDER, TRÆ];

const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const glat = (a, b, x) => { const u = klem((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const pusterum = () => new Promise((r) => setTimeout(r, 0));
function slump(frø) { let s = frø; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function lærred(b, h) { const c = document.createElement('canvas'); c.width = b; c.height = h; return [c, c.getContext('2d')]; }

// Alt, der skal frigives, når scenen er slut
function lavEjer() {
  const alt = new Set();
  return {
    tag: (x) => { alt.add(x); return x; },
    farve: (kilde) => { const t = new THREE.Texture(kilde); t.flipY = !kilde.vendt; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LAV_KVALITET ? 4 : 16; t.needsUpdate = true; alt.add(t); return t; },
    tal: (kilde) => { const t = new THREE.Texture(kilde); t.anisotropy = LAV_KVALITET ? 2 : 8; t.needsUpdate = true; alt.add(t); return t; },
    billeder: () => [...alt].filter((x) => x.isTexture),
    frigiv: () => { for (const x of alt) { x.dispose(); if (x.isTexture) x.image?.close?.(); } alt.clear(); }, // (et ImageBitmap lukkes)
  };
}

// Alle faste ting har de samme fire billeder i deres materiale, så de deler én shader (13 blev til 8, og det er dem, turen venter på).
// tal er omslagets tre tal (se nedenfor). Uden dem bruges et tomt billede, og så er ruhed det eneste, der tæller
function materiale({ ejer, rum, tomt }, { map, tal = null, ruhed = 1, spejl = 0.4, bump = 1, ...mere }) {
  return ejer.tag(new THREE.MeshStandardMaterial({ map: map ?? tomt, bumpMap: tal ?? tomt, roughnessMap: tal ?? tomt, metalnessMap: tal ?? tomt, bumpScale: bump, roughness: tal ? 1 : ruhed, metalness: tal ? 1 : 0, envMap: rum, envMapIntensity: spejl, ...mere }));
}
function tomtBillede(ejer) { const [c, g] = lærred(4, 4); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); return ejer.farve(c); }

// ---------- Læder og guld ----------
// Hvert omslag har to billeder: farven, og ét med tre tal: højden (rød, til bump), ruheden (grøn) og metal (blå). Guldet er metal
function læderflise() {
  const [c, g] = lærred(256, 256);
  const b = g.createImageData(256, 256), r = slump(11);
  const h = new Float32Array(256 * 256);
  // Læderets narv: små buler i to størrelser, der går rundt i kanterne
  for (const [n, rad, dybde] of [[1500, 7, 0.5], [5200, 3.4, 0.34]]) {
    for (let k = 0; k < n; k++) {
      const x0 = r() * 256, y0 = r() * 256, q = rad * (0.6 + r() * 0.7), d = dybde * (0.5 + r() * 0.5);
      for (let y = Math.floor(y0 - q); y <= y0 + q; y++) for (let x = Math.floor(x0 - q); x <= x0 + q; x++) {
        const a = 1 - ((x - x0) ** 2 + (y - y0) ** 2) / (q * q);
        if (a > 0) { const i = ((y + 256) % 256) * 256 + ((x + 256) % 256); h[i] = Math.max(h[i], a * d); }
      }
    }
  }
  for (let i = 0; i < h.length; i++) {
    b.data[i * 4] = 70 + h[i] * 190;
    b.data[i * 4 + 1] = 175 - h[i] * 60;
    b.data[i * 4 + 2] = 0;
    b.data[i * 4 + 3] = 255;
  }
  g.putImageData(b, 0, 0);
  return c;
}
// (kun halvt metal: rent metal er sort, når det ikke har noget at spejle, og så kan titlerne ikke læses)
const GULD = 'rgb(150, 80, 150)', GULDSKRIFT = 'rgb(150, 92, 95)';

// Omslaget, tegnet som det i Opdagelserne: portrættet, titlen og navnet. Rammen og ornamenterne er præget i guld (stil.rygKant)
function tegnOmslag(b, portræt, narv, W) {
  const H = Math.round((W * HØJ) / BRED);
  const [cf, f] = lærred(W, H), [ct, t] = lærred(W, H);
  const s = b.stil, k = W / 1000, r = slump(b.år);
  f.fillStyle = s.ryg;
  f.fillRect(0, 0, W, H);
  // Slidt læder: pletter, og lysere mod kanterne, hvor hænderne har holdt
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H, q = (40 + r() * 190) * k, lys = r() > 0.5;
    const g = f.createRadialGradient(x, y, 0, x, y, q);
    g.addColorStop(0, lys ? 'rgba(255, 226, 190, 0.05)' : 'rgba(0, 0, 0, 0.1)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    f.fillStyle = g;
    f.fillRect(x - q, y - q, 2 * q, 2 * q);
  }
  f.strokeStyle = 'rgba(255, 224, 180, 0.16)';
  for (let i = 0; i < 5; i++) { f.lineWidth = (5 - i) * 5 * k; f.strokeRect(0, 0, W, H); }
  const flise = t.createPattern(narv, 'repeat');
  flise.setTransform(new DOMMatrix().scale(1.15 * k));
  t.fillStyle = flise;
  t.fillRect(0, 0, W, H);

  // Begge billeder tegnes med de samme streger
  const begge = (tegn) => { for (const [g, farve] of [[f, s.rygKant], [t, GULD]]) { g.save(); g.fillStyle = g.strokeStyle = farve; tegn(g); g.restore(); } };
  const ramme = (g, m, tyk) => { g.lineWidth = tyk * k; g.strokeRect(m * k, m * k, W - 2 * m * k, H - 2 * m * k); };
  // Hængslet ved ryggen: en fure
  for (const [g, a, z] of [[f, 'rgba(0, 0, 0, 0.42)', 'rgba(0, 0, 0, 0)'], [t, 'rgb(6, 190, 0)', 'rgba(60, 190, 0, 0)']]) {
    const q = g.createLinearGradient(16 * k, 0, 62 * k, 0);
    q.addColorStop(0, z); q.addColorStop(0.5, a); q.addColorStop(1, z);
    g.fillStyle = q;
    g.fillRect(16 * k, 0, 46 * k, H);
  }
  const ox = W / 2 + 14 * k, oy = 560 * k, ob = 296 * k, oh = 370 * k; // portrættets oval
  begge((g) => {
    g.translate(28 * k, 0); g.scale((W - 28 * k) / W, 1); // (rammen står til højre for hængslet)
    ramme(g, 46, 9); ramme(g, 64, 3); ramme(g, 92, 3);
    // Hjørnerne: tre blade og en prik
    for (const [x, y, dx, dy] of [[92, 92, 1, 1], [908, 92, -1, 1], [92, H / k - 92, 1, -1], [908, H / k - 92, -1, -1]]) {
      g.save();
      g.translate(x * k, y * k);
      g.scale(dx * k, dy * k);
      for (const v of [12, 45, 78]) {
        const l = v === 45 ? 118 : 88;
        g.save();
        g.rotate(v * GRAD);
        g.beginPath();
        g.moveTo(16, 0);
        g.bezierCurveTo(l * 0.45, -24, l * 0.8, -15, l, 0);
        g.bezierCurveTo(l * 0.8, 15, l * 0.45, 24, 16, 0);
        g.fill();
        g.restore();
      }
      g.beginPath(); g.arc(104, 104, 8, 0, 7); g.fill();
      g.restore();
    }
  });
  // Portrættet i en oval med en guldkant og en perlerække
  f.save();
  f.beginPath();
  f.ellipse(ox, oy, ob, oh, 0, 0, 7);
  f.clip();
  const pb = ob * 2.1, ph = pb * 1.25;
  f.drawImage(portræt, ox - pb / 2, oy - ph / 2, pb, ph);
  const skygge = f.createRadialGradient(ox, oy, ob * 0.6, ox, oy, oh * 1.02);
  skygge.addColorStop(0, 'rgba(40, 24, 10, 0)'); skygge.addColorStop(1, 'rgba(40, 24, 10, 0.5)');
  f.fillStyle = skygge;
  f.fillRect(ox - ob, oy - oh, 2 * ob, 2 * oh);
  f.restore();
  t.fillStyle = 'rgb(60, 150, 0)';
  t.beginPath(); t.ellipse(ox, oy, ob, oh, 0, 0, 7); t.fill();
  begge((g) => {
    g.lineWidth = 15 * k;
    g.beginPath(); g.ellipse(ox, oy, ob + 6 * k, oh + 6 * k, 0, 0, 7); g.stroke();
    for (let i = 0; i < 72; i++) { const v = (i / 72) * 2 * Math.PI; g.beginPath(); g.arc(ox + Math.cos(v) * (ob + 27 * k), oy + Math.sin(v) * (oh + 27 * k), 4.6 * k, 0, 7); g.fill(); }
  });
  // Titlen på en eller flere linjer og navnet med luft mellem bogstaverne
  const skrift = s.rygSkrift ?? s.skrift;
  const linjer = (g, størrelse) => {
    g.font = `${størrelse * k}px ${skrift}`;
    const ud = [''];
    for (const ord of b.titel.split(' ')) { const ny = `${ud.at(-1)} ${ord}`.trim(); if (g.measureText(ny).width < 700 * k || !ud.at(-1)) ud[ud.length - 1] = ny; else ud.push(ord); }
    return ud;
  };
  let størrelse = 108, l = linjer(f, størrelse);
  while (l.length > 2 && størrelse > 70) l = linjer(f, (størrelse -= 6));
  const midt = 1158 * k, linje = størrelse * 1.04 * k;
  for (const [g, farve] of [[f, s.rygTekst ?? '#f4e2b3'], [t, GULDSKRIFT]]) {
    g.fillStyle = farve;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    linjer(g, størrelse);
    l.forEach((x, i) => g.fillText(x, ox, midt + (i - (l.length - 1) / 2) * linje));
    g.font = `${50 * k}px ${skrift}`;
    g.letterSpacing = `${11 * k}px`;
    g.fillText(b.kort.toUpperCase(), ox + 5 * k, 1318 * k);
    g.letterSpacing = '0px';
  }
  return [cf, ct];
}

// Tegner et afrundet rektangel med kanter og giver flader et billede fra hjørne til hjørne
function plade(ejer, b, h, tyk, rund = 0.035, kant = 0.012) {
  const s = new THREE.Shape(), x = b / 2 - kant, y = h / 2 - kant, r = rund;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = ejer.tag(new THREE.ExtrudeGeometry(s, { depth: tyk - 2 * kant, bevelThickness: kant, bevelSize: kant, bevelSegments: 3, curveSegments: 6 }));
  g.translate(0, 0, -(tyk - 2 * kant) / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, klem(p.getX(i) / b + 0.5, 0.004, 0.996), klem(p.getY(i) / h + 0.5, 0.004, 0.996));
  return g;
}

// Siderne set fra kanten: fine linjer
function tegnSnit(ejer) {
  const [c, g] = lærred(128, 128), r = slump(5);
  g.fillStyle = '#d9c49a';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i++) { g.fillStyle = r() > 0.45 ? `rgba(70, 44, 18, ${0.1 + r() * 0.34})` : `rgba(255, 240, 205, ${r() * 0.4})`; g.fillRect(i, 0, 1, 128); }
  const t = ejer.farve(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------- Én bog ----------
// To halvdele, der mødes i midten (z = 0). Den forreste drejer om ryggen, så bogen åbner sig midt i. ryggen følger med halvt så meget
function lavBind(ting, b, [farve, tal]) {
  const { former, snit } = ting, gruppe = new THREE.Group();
  const omslag = materiale(ting, { map: farve, tal, bump: 1.6, spejl: 1 });
  const glat1 = materiale(ting, { color: b.stil.ryg, ruhed: 0.62, spejl: 0.6 });
  const kant = materiale(ting, { map: snit, ruhed: 0.8 });
  const halv = (foran) => {
    const g = new THREE.Group(), side = foran ? 1 : -1;
    const låg = new THREE.Mesh(former.plade, foran ? omslag : glat1);
    låg.position.set(BRED / 2, 0, side * (TYK / 2 - PLADE / 2));
    const blok = new THREE.Mesh(former.blok, kant);
    blok.position.set(0, 0, foran ? 0 : -(TYK / 2 - PLADE));
    for (const m of [låg, blok]) m.castShadow = m.receiveShadow = true;
    g.add(låg, blok);
    g.position.x = -BRED / 2;
    return g;
  };
  const bag = halv(false), for1 = halv(true), ryg = new THREE.Mesh(former.ryg, glat1);
  ryg.position.x = -BRED / 2;
  ryg.castShadow = true;
  gruppe.add(bag, for1, ryg);
  return { gruppe, bag, for1, åbn(φ) { for1.rotation.y = -φ; ryg.rotation.y = -φ / 2; ryg.visible = φ < 2.2; } };
}

function lavFormer(ejer) {
  const blok = ejer.tag(new THREE.BoxGeometry(SIDE.b, SIDE.h, TYK / 2 - PLADE));
  blok.translate(SIDE.b / 2 + 0.004, 0, (TYK / 2 - PLADE) / 2);
  { // linjerne i snittet følger siderne hele vejen rundt
    const p = blok.attributes.position, n = blok.attributes.normal, uv = blok.attributes.uv;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / 0.34; if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, z, p.getY(i)); else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, z, p.getX(i)); else uv.setXY(i, 0.5, 0.5); }
  }
  const ryg = ejer.tag(new THREE.CylinderGeometry(TYK / 2, TYK / 2, HØJ, 14, 1, true, Math.PI, Math.PI));
  ryg.scale(0.45, 1, 1);
  return { plade: plade(ejer, BRED, HØJ, PLADE), blok, ryg };
}

// ---------- Reolen ----------
// Planker, bagvæg, rækker af gamle bøger bagved og et skilt med året under hver bog
function lavReol(ting, bøger) {
  const { ejer, narv, træ } = ting;
  const g = new THREE.Group();
  g.renderOrder = 1; // efter bøgerne: så springes det over, der står skjult bag dem. Billedet er helt ens, men ca. en tredjedel billigere at tegne
  const fra = -11, til = AFSTAND * bøger.length + 9, L = til - fra, midt = (fra + til) / 2;
  træ.wrapS = træ.wrapT = THREE.RepeatWrapping;
  const trætone = (farve, b, h, ru = 0.5) => {
    const t = ejer.tag(træ.clone()); t.repeat.set(b, h); t.needsUpdate = true;
    return materiale(ting, { map: t, bumpMap: t, bump: 1.2, color: farve, ruhed: ru, spejl: 0.55 });
  };
  const top = trætone(0x8a5a38, L / 7, 0.5, 0.42), front = trætone(0x9a6640, L / 7, 0.09), mørk = trætone(0x4a3020, L / 9, 1, 0.8);
  const planke = ejer.tag(new THREE.BoxGeometry(L, PLANKE.tyk, PLANKE.dyb + 1.7));
  const liste = ejer.tag(new THREE.CylinderGeometry(0.045, 0.045, L, 10));
  liste.rotateZ(Math.PI / 2);
  for (const n of [-1, 0, 1, 2]) {
    const p = new THREE.Mesh(planke, [front, front, top, mørk, front, mørk]);
    p.position.set(midt, n * PLANKE.afstand - PLANKE.tyk / 2, (PLANKE.dyb - 1.7) / 2);
    const l = new THREE.Mesh(liste, front); // en rund liste langs kanten fanger lyset
    l.position.set(midt, n * PLANKE.afstand - 0.045, PLANKE.dyb);
    for (const m of [p, l]) m.castShadow = m.receiveShadow = true;
    g.add(p, l);
  }
  const væg = new THREE.Mesh(ejer.tag(new THREE.PlaneGeometry(L, 14)), mørk);
  væg.position.set(midt, 2, -1.7);
  g.add(væg);

  // De gamle bøger: ryggen fremad, i fire slags, hver ét InstancedMesh
  const snit = new THREE.Shape();
  snit.moveTo(-0.5, -1); snit.lineTo(-0.5, 0); snit.quadraticCurveTo(-0.46, 0.14, 0, 0.15); snit.quadraticCurveTo(0.46, 0.14, 0.5, 0); snit.lineTo(0.5, -1);
  const form = ejer.tag(new THREE.ExtrudeGeometry(snit, { depth: 1, bevelEnabled: false, curveSegments: 5 }));
  form.rotateX(-Math.PI / 2); // (dybden er nu op ad y, og ryggen vender mod -z)
  form.rotateY(Math.PI);
  { const p = form.attributes.position, uv = form.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i)); }
  const r = slump(1656), pladser = [[], [], [], []];
  for (const n of [-1, 0, 1]) {
    for (let x = fra; x < til;) {
      const b = 0.2 + r() * 0.24, h = 2.35 + r() * 0.55, hul = r() > 0.94 ? 0.3 : 0;
      pladser[Math.floor(r() * 4)].push([x + b / 2, n * PLANKE.afstand, b, h, r() > 0.93 ? (r() - 0.5) * 0.1 : 0, r()]);
      x += b + 0.008 + hul;
    }
  }
  const TONER = ['#6b3a24', '#4d2a1c', '#33402f', '#2b3344', '#70522c', '#5a2027', '#3c332c', '#7d6040'];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), farve = new THREE.Color();
  pladser.forEach((liste1, nr) => {
    const [c, f] = lærred(128, 1024), [c2, t] = lærred(128, 1024);
    f.fillStyle = '#d8d0c8'; f.fillRect(0, 0, 128, 1024);
    t.fillStyle = t.createPattern(narv, 'repeat'); t.fillRect(0, 0, 128, 1024);
    const bånd = [[4, 5, 7], [6, 3, 5], [5, 6, 6], [3, 8, 4]][nr], guld = '#ffdf98';
    for (let i = 0; i <= bånd[0]; i++) {
      const y = 60 + (i * 900) / bånd[0];
      f.fillStyle = 'rgba(0, 0, 0, 0.35)'; f.fillRect(0, y + 12, 128, 7);
      f.fillStyle = 'rgba(255, 245, 225, 0.5)'; f.fillRect(0, y - 12, 128, 24);
      t.fillStyle = 'rgb(240, 120, 0)'; t.fillRect(0, y - 12, 128, 24);
      f.fillStyle = guld; t.fillStyle = GULD;
      for (const u of [f, t]) { u.fillRect(0, y - 20, 128, bånd[1] - 1); u.fillRect(0, y + 17, 128, bånd[1] - 1); }
    }
    const y0 = 60 + 900 / bånd[0]; // en etiket i et af felterne, uden navn
    f.fillStyle = 'rgba(40, 8, 6, 0.6)'; f.fillRect(14, y0 + 34, 100, 900 / bånd[0] - 68);
    f.fillStyle = guld; t.fillStyle = GULD;
    for (const u of [f, t]) for (let i = 0; i < 3; i++) u.fillRect(30 + (i % 2) * 8, y0 + 56 + i * 26, 68 - (i % 2) * 16, 7);
    const F = ejer.farve(c), T = ejer.tal(c2);
    const net = new THREE.InstancedMesh(form, materiale(ting, { map: F, tal: T, bump: 1.4, spejl: 0.7 }), liste1.length);
    ejer.tag(net);
    liste1.forEach(([x, y, b, h, skrå, tone], i) => {
      q.setFromEuler(e.set(0, 0, skrå));
      m4.compose(new THREE.Vector3(x, y, -0.52 - tone * 0.12), q, new THREE.Vector3(b, h, 0.8));
      net.setMatrixAt(i, m4);
      net.setColorAt(i, farve.set(TONER[Math.floor(tone * 7.99)]).multiplyScalar(1.15));
    });
    net.receiveShadow = true;
    net.frustumCulled = false;
    g.add(net);
  });

  // Årstallene på små messingskilte
  const skilt = plade(ejer, 0.62, 0.17, 0.022, 0.03, 0.005);
  bøger.forEach((b, i) => {
    const [c, f] = lærred(512, 140), [c2, t] = lærred(512, 140);
    f.fillStyle = '#c79b4c'; f.fillRect(0, 0, 512, 140);
    t.fillStyle = 'rgb(200, 92, 150)'; t.fillRect(0, 0, 512, 140);
    for (const [u, a] of [[f, '#241505'], [t, 'rgb(20, 190, 60)']]) {
      u.strokeStyle = u.fillStyle = a; u.lineWidth = 4; u.strokeRect(14, 14, 484, 112);
      u.font = "88px 'AtomLab Fell', Georgia, serif"; u.textAlign = 'center'; u.textBaseline = 'middle'; u.letterSpacing = '10px';
      u.fillText(String(b.år), 261, 74);
    }
    const F = ejer.farve(c), T = ejer.tal(c2);
    const m = new THREE.Mesh(skilt, materiale(ting, { map: F, tal: T, bump: 1.5, spejl: 1.2 }));
    m.position.set(pladsFor(i), -PLANKE.tyk / 2 - 0.012, PLANKE.dyb + 0.012);
    m.receiveShadow = true;
    g.add(m);
  });
  return g;
}
const HOVED = 'huygens'; // bogen, der åbner sig, står i x = 0
const pladsFor = (i) => (i - byggede().findIndex((b) => b.id === HOVED)) * AFSTAND;

// Det, guldet spejler: et mørkt rum med en stor, varm lampe over og et smalt vindue i siden
function lavRum(ejer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x0a0604);
  const lys = (farve, styrke, b, h, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(farve).multiplyScalar(styrke), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
  };
  lys(0xffc98a, 9, 7, 2.6, [2, 5.5, 5]);
  lys(0xffb46a, 5, 1.6, 6, [-7, 1, 4]);
  lys(0x7f9cff, 1.6, 2, 5, [8, 1, 2]);
  lys(0x6b3a1c, 1.2, 14, 8, [0, -6, 4]);
  const p = new THREE.PMREMGenerator(verden.renderer);
  const mål = p.fromScene(s, 0.03);
  p.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  ejer.tag(mål);
  return mål.texture;
}

// ---------- Saturn, der rejser sig fra siden ----------
// Kuglen og ringen er rigtige former med stregerne fra et kobberstik: Hver streg er et sted med samme vinkel til lyset, og den er tykkere,
// hvor der er mørkt. uFlad = 1 er tegningen på papiret (kun blækket ses), og uFarve = 1 er Saturn, som vi kender den
const STIK = /* glsl */ `
  uniform float uSynlig, uFlad, uFarve;
  uniform vec3 uPapir, uLys, uAkse;
  const vec3 BLAEK = vec3( 0.035, 0.022, 0.014 );
  float streg( float x, float bredde ) {
    float a = max( fwidth( x ), 1e-4 );
    float d = abs( fract( x ) - 0.5 );
    float s = smoothstep( bredde * 0.5 + a * 0.75, bredde * 0.5 - a * 0.75, d );
    return mix( s, bredde, smoothstep( 0.35, 0.8, a ) );
  }
`;
const SLUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
function lavSaturn(ejer) {
  const uniforms = {
    uSynlig: { value: 0 }, uFlad: { value: 1 }, uFarve: { value: 0 }, uPapir: { value: new THREE.Color(0.44, 0.215, 0.082) },
    uLys: { value: new THREE.Vector3(0.62, 0.42, 0.66).normalize() }, uAkse: { value: new THREE.Vector3(0.5, 0.36, 0.79).normalize() }, uPol: { value: new THREE.Vector3(0, 1, 0) },
  };
  const kugle = ejer.tag(new THREE.ShaderMaterial({
    uniforms, transparent: true,
    vertexShader: 'varying vec3 vN, vS; void main() { vS = position; vN = normalize( mat3( modelMatrix ) * normal ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `${STIK}
      varying vec3 vN, vS;
      uniform vec3 uPol;
      void main() {
        vec3 S = normalize( vS ); // stedet på kuglen (også når den er trykt flad)
        vec3 V = normalize( vN );
        vec3 N = normalize( mix( V, vec3( S.x, S.y, abs( S.z ) ), uFlad ) );
        float lys = clamp( dot( N, uLys ), -1.0, 1.0 );
        // Ringens skygge på kuglen: langs lyset til ringens plan
        float skygge = 0.0;
        float hoejde = dot( N, uPol ), ned = dot( uLys, uPol );
        float s = -hoejde / ( abs( ned ) < 0.02 ? 0.02 : ned );
        if ( s > 0.0 ) { float q = length( N + uLys * s ); skygge = smoothstep( ${RING_IND.toFixed(3)}, 1.68, q ) * smoothstep( ${RING_UD.toFixed(3)}, 2.2, q ); }
        float moerke = clamp( 0.98 - 1.02 * lys, 0.0, 1.0 );
        moerke = max( moerke, skygge * 0.6 );
        float vinkel = acos( clamp( dot( N, uAkse ), -1.0, 1.0 ) );
        float blaek = streg( vinkel * 15.0, clamp( moerke * 0.95, 0.0, 0.82 ) );
        blaek = max( blaek, streg( ( N.y * 0.8 + N.x * 0.6 ) * 21.0, clamp( ( moerke - 0.5 ) * 0.95, 0.0, 0.5 ) ) );
        float kant = 1.0 - smoothstep( 0.0, 0.26, N.z );
        blaek = max( blaek, kant );
        // Farverne: bånd efter bredden på kuglen
        float br = dot( N, uPol );
        float b = 0.5 + 0.5 * sin( br * 21.0 + 1.6 * sin( br * 7.0 ) );
        vec3 farve = mix( vec3( 0.34, 0.165, 0.05 ), vec3( 0.52, 0.31, 0.12 ), b );
        farve = mix( farve, vec3( 0.24, 0.145, 0.07 ), smoothstep( 0.72, 0.98, abs( br ) ) );
        farve *= ( 0.05 + 0.95 * smoothstep( -0.12, 0.95, lys ) ) * ( 1.0 - 0.75 * skygge );
        vec3 papir = uPapir * ( 0.72 + 0.28 * smoothstep( -0.6, 0.7, lys ) );
        vec3 c = mix( papir, farve, uFarve );
        c = mix( c, BLAEK, blaek * mix( 0.92, 0.2, uFarve ) );
        gl_FragColor = vec4( c, uSynlig * mix( 1.0, blaek * 0.92, uFlad ) );
        ${SLUT}
      }`,
  }));
  const ring = ejer.tag(new THREE.ShaderMaterial({
    uniforms, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vP, vH; varying float vSide; void main() { vP = position; vH = mat3( modelMatrix ) * position; vSide = abs( normal.y ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `${STIK}
      varying vec3 vP, vH;
      varying float vSide;
      void main() {
        float q = length( vP.xz ), v = atan( vP.z, vP.x );
        float blaek = 0.0;
        if ( vSide < 0.5 ) blaek = max( 0.35, streg( v * 38.0, 0.55 ) ); // kanten har små, lodrette streger som i 1659
        else {
          float a = fwidth( q );
          blaek = max( 1.0 - smoothstep( 0.02, 0.02 + a * 1.5, q - ${RING_IND.toFixed(3)} ), 1.0 - smoothstep( 0.02, 0.02 + a * 1.5, ${RING_UD.toFixed(3)} - q ) );
        }
        // Kuglens skygge på ringen
        vec3 P = normalize( vH ) * q;
        float langs = dot( P, uLys );
        float skygge = langs < 0.0 ? 1.0 - smoothstep( 0.95, 1.02, length( P - uLys * langs ) ) : 0.0;
        if ( vSide > 0.5 ) blaek = max( blaek, streg( q * 16.0, 0.75 * skygge * ( 1.0 - uFlad ) ) );
        // Farverne: ringens lyse og mørke bånd, og Cassinis deling, som Huygens ikke kunne se
        float u = ( q - ${RING_IND.toFixed(3)} ) / ${(RING_UD - RING_IND).toFixed(3)};
        float baand = 0.62 + 0.2 * sin( u * 34.0 ) * sin( u * 11.0 ) + 0.16 * smoothstep( 0.1, 0.35, u );
        baand *= 1.0 - 0.92 * smoothstep( 0.60, 0.62, u ) * smoothstep( 0.70, 0.68, u );
        vec3 farve = vec3( 0.45, 0.26, 0.11 ) * baand * ( 1.0 - 0.93 * skygge );
        vec3 c = mix( uPapir * 1.06, farve, uFarve );
        c = mix( c, BLAEK, blaek * mix( 0.92, 0.2, uFarve ) );
        gl_FragColor = vec4( c, uSynlig ); // (papiret er med, så ringen ligger foran kuglen, også når tegningen er flad)
        ${SLUT}
      }`,
  }));
  const fin = LAV_KVALITET ? 64 : 128;
  const h = 0.03;
  const profil = [[RING_IND, -h], [RING_UD, -h], [RING_UD, -h], [RING_UD, h], [RING_UD, h], [RING_IND, h], [RING_IND, h], [RING_IND, -h]].map(([x, y]) => new THREE.Vector2(x, y));
  const ringform = ejer.tag(new THREE.LatheGeometry(profil, fin * 2));
  { const n = ringform.attributes.normal; for (let i = 0; i < n.count; i++) { const j = i % 8; if (j < 2) n.setXYZ(i, 0, -1, 0); else if (j === 4 || j === 5) n.setXYZ(i, 0, 1, 0); else n.setXYZ(i, 1, 0, 0); } }
  const flad = new THREE.Group(), drejet = new THREE.Group(); // flad: trykkes sammen mod siden. drejet: ringens hældning
  const net = new THREE.Mesh(ringform, ring);
  const kerne = new THREE.Mesh(ejer.tag(new THREE.SphereGeometry(1, fin, fin / 2)), kugle);
  kerne.renderOrder = 3;
  net.renderOrder = 4;
  drejet.add(net);
  flad.add(kerne, drejet);
  const op = new THREE.Vector3();
  return {
    gruppe: flad, u: uniforms,
    vip(hældning, skæv) { drejet.rotation.set(hældning * GRAD, 0, skæv * GRAD, 'ZXY'); uniforms.uPol.value.copy(op.set(0, 1, 0)).applyEuler(drejet.rotation); },
  };
}

// Et stykke af side 47 uden tegningen: papirets egne farver lagt hen over stregerne, med en blød kant
function udenTegning(ejer, side47) {
  const B = 720, H = 330, x0 = 90, y0 = 757;
  const [c, g] = lærred(B, H), r = slump(3);
  g.drawImage(side47, x0, y0, B, H, 0, 0, B, H);
  const d = g.getImageData(0, 0, B, H), felt = 48;
  // Papirets farve i hvert felt: gennemsnittet af de lyse punkter (ikke de allerlyseste, så feltet ikke kan ses)
  const nb = Math.ceil(B / felt) + 1, nh = Math.ceil(H / felt) + 1, net = new Float32Array(nb * nh * 3);
  for (let j = 0; j < nh; j++) for (let i = 0; i < nb; i++) {
    const punkter = [];
    for (let y = Math.max(0, (j - 1) * felt); y < Math.min(H, (j + 1) * felt); y += 3) for (let x = Math.max(0, (i - 1) * felt); x < Math.min(B, (i + 1) * felt); x += 3) { const k = (y * B + x) * 4; punkter.push([d.data[k] + d.data[k + 1] + d.data[k + 2], k]); }
    punkter.sort((a, b) => b[0] - a[0]);
    const papir = punkter.slice(Math.floor(punkter.length * 0.14), Math.ceil(punkter.length * 0.34)), n = papir.length;
    for (const [, k] of papir) for (let q = 0; q < 3; q++) net[(j * nb + i) * 3 + q] += d.data[k + q] / n;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const fx = x / felt, fy = y / felt, i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, k = (y * B + x) * 4, korn = (r() - 0.5) * 7;
    for (let q = 0; q < 3; q++) {
      const v = (m, n) => net[(Math.min(nh - 1, n) * nb + Math.min(nb - 1, m)) * 3 + q];
      d.data[k + q] = (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b + korn;
    }
    const kant = Math.min(x, B - x, y, H - y);
    d.data[k + 3] = 255 * glat(2, 20, kant);
  }
  g.putImageData(d, 0, 0);
  return { billede: ejer.farve(c), b: (B / 1000) * SIDE.b, h: (H / 1414) * SIDE.h, x: ((x0 + B / 2) / 1000) * SIDE.b, y: (0.5 - (y0 + H / 2) / 1414) * SIDE.h };
}

// ---------- Bladene, der blader ----------
const BØJ = 14;
function lavBlad(ting, forside, bagside) {
  const { ejer } = ting;
  const form = ejer.tag(new THREE.PlaneGeometry(SIDE.b, SIDE.h, BØJ, 1));
  const g = new THREE.Group();
  // Bagsiden deler punkterne, men har trekanterne den anden vej rundt og sine egne normaler (BackSide ville koste en shader mere)
  const bagform = ejer.tag(new THREE.BufferGeometry()), bagnormal = new THREE.BufferAttribute(new Float32Array((BØJ + 1) * 6), 3);
  bagform.setAttribute('position', form.attributes.position);
  bagform.setAttribute('uv', form.attributes.uv);
  bagform.setAttribute('normal', bagnormal);
  bagform.setIndex([...form.index.array].reverse());
  const m = (geo, map) => new THREE.Mesh(geo, materiale(ting, { map, ruhed: 0.85, spejl: 0.3 }));
  const f = m(form, forside), b = m(bagform, bagside);
  f.frustumCulled = b.frustumCulled = false;
  for (const x of [f, b]) { x.receiveShadow = true; g.add(x); }
  f.castShadow = true;
  // u: 0 ligger til højre, 1 ligger til venstre. Bladet bøjer mest midt i sving
  let sidst = -1;
  return {
    gruppe: g,
    sæt(u, ende, z) {
      g.position.z = z;
      if (u === sidst) return;
      sidst = u;
      const p = form.attributes.position, bøj = Math.sin(u * Math.PI) * 1.15, d = SIDE.b / BØJ;
      let x = 0.004, y = 0;
      for (let i = 0; i <= BØJ; i++) {
        for (const j of [i, i + BØJ + 1]) { p.setX(j, x); p.setZ(j, y); }
        const v = u * ende + bøj * (0.5 - (i + 0.5) / BØJ);
        x += Math.cos(v) * d; y += Math.sin(v) * d;
      }
      p.needsUpdate = true;
      form.computeVertexNormals();
      form.attributes.normal.array.forEach((v, i) => { bagnormal.array[i] = -v; });
      bagnormal.needsUpdate = true;
    },
  };
}
// En side, der ligger i bogen: buet ned mod ryggen
function lavSide(ting, map, spejlet = false) {
  const { ejer } = ting;
  const form = ejer.tag(new THREE.PlaneGeometry(SIDE.b, SIDE.h, 24, 1)), p = form.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + SIDE.b / 2, fra = spejlet ? SIDE.b - x : x; p.setXYZ(i, (spejlet ? -fra : fra) + (spejlet ? -0.004 : 0.004), p.getY(i), 0.022 * (1 - Math.exp(-fra / 0.09)) + 0.004); }
  form.computeVertexNormals();
  const m = new THREE.Mesh(form, materiale(ting, { map, ruhed: 0.86, spejl: 0.3 }));
  m.receiveShadow = true;
  return m;
}

// ---------- Scenen ----------
// Tiderne (sekunder), når scenen varer 17 s. Følger kameraets nøgler i js/data/introtur.js
const UD = [6.6, 8.9], ÅBN = [7.7, 10.6], BLADE = [[8.7, 10.6], [9.15, 11.0], [9.6, 11.4]], BLÆK = [11.0, 11.5], REJS = [11.5, 14.4], FARVE = [13.0, 15.6];
const φÅBEN = 166 * GRAD;

export function lavIntroHylde() {
  const ejer = lavEjer(), gruppe = new THREE.Group();
  gruppe.name = 'introHylde'; // (til testen)
  gruppe.visible = false;
  let væk = false, hoved = null, blade = [], saturn = null, lap = null, støv = null, skygge = null, lampe = null, ur = 0;
  const { scene, renderer } = verden;
  const før = { lamper: scene.children.filter((o) => o.isLight).map((o) => [o, o.intensity]), miljø: scene.environmentIntensity, skygger: renderer.shadowMap.enabled };
  for (const [o, s] of før.lamper) o.intensity = s * 0.05;
  scene.environmentIntensity = 0.05;
  renderer.shadowMap.enabled = true;
  visRumstøv(false);
  scene.add(gruppe);

  async function byg() {
    const bøger = byggede(), W = TEST_HURTIG ? 256 : LAV_KVALITET ? 640 : 1024;
    // (vendt: pakkes ud uden for hovedtråden. Et almindeligt billede pakkes ud igen, når det lægges i grafikkortet. Portrætterne og side 47 tegnes på et lærred)
    const vendt = { vendt: true };
    const [træ, sider, portrætter, side47] = await Promise.all([
      hentBillede(TRÆ, vendt), Promise.all(ÅBNE_SIDER.map((x) => hentBillede(x, vendt))), Promise.all(bøger.map((b) => hentBillede(b.portræt))), hentBillede(ÅBNE_SIDER[0]),
      ...["40px 'AtomLab Fell'", "40px 'AtomLab Old Standard'"].map((x) => document.fonts.load(x).catch(() => null)),
    ]);
    if (væk) return;
    const narv = læderflise(), rum = lavRum(ejer);
    const ting = { ejer, rum, narv, former: lavFormer(ejer), snit: tegnSnit(ejer), træ: ejer.farve(træ), tomt: tomtBillede(ejer) };
    gruppe.add(lavReol(ting, bøger));
    for (const [i, b] of bøger.entries()) {
      await pusterum(); // (et omslag ad gangen, så siden ikke fryser)
      if (væk) return;
      const [f, t] = tegnOmslag(b, portrætter[i], narv, W);
      const bind = lavBind(ting, b, [ejer.farve(f), ejer.tal(t)]);
      const r = slump(b.år + 3);
      bind.x = pladsFor(i);
      bind.gruppe.position.set(bind.x, HØJ / 2, 0.02);
      bind.gruppe.rotation.set(-0.075, (r() - 0.5) * 0.09, 0);
      gruppe.add(bind.gruppe);
      gruppe.userData.bøger = i + 1;
      if (b.id === HOVED) hoved = bind;
    }
    // Huygens' bog: side 47 til højre, en side til venstre og tre blade, der blader
    const kort = sider.map((x) => { const t = ejer.farve(x); t.wrapS = THREE.RepeatWrapping; return t; });
    const spejl = (x) => { const t = ejer.tag(x.clone()); t.repeat.x = -1; t.needsUpdate = true; return t; }; // (bagsiden ses fra den anden side. Alt andet er ens, så de to deler ét billede i grafikkortet)
    const bagsider = [spejl(kort[2]), spejl(kort[1])];
    const højre = lavSide(ting, kort[0]), venstre = lavSide(ting, kort[1], true);
    hoved.bag.add(højre);
    venstre.rotation.y = Math.PI;
    venstre.position.z = 0;
    hoved.for1.add(venstre);
    blade = BLADE.map((_, i) => lavBlad(ting, kort[2], bagsider[i === BLADE.length - 1 ? 1 : 0]));
    for (const b of blade) hoved.bag.add(b.gruppe);
    const uden = udenTegning(ejer, side47);
    lap = new THREE.Mesh(ejer.tag(new THREE.PlaneGeometry(uden.b, uden.h)), materiale(ting, { map: uden.billede, transparent: true, opacity: 0, depthWrite: false, ruhed: 0.86, spejl: 0.3 }));
    lap.position.set(uden.x + 0.004, uden.y, 0.0275);
    lap.renderOrder = 1;
    lap.receiveShadow = true;
    // Saturns skygge på siden
    const [sc, sg] = lærred(128, 128), rund = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
    rund.addColorStop(0, 'rgba(20, 9, 2, 0.75)'); rund.addColorStop(0.45, 'rgba(20, 9, 2, 0.42)'); rund.addColorStop(1, 'rgba(20, 9, 2, 0)');
    sg.fillStyle = rund; sg.fillRect(0, 0, 128, 128);
    skygge = new THREE.Mesh(ejer.tag(new THREE.PlaneGeometry(1, 1)), ejer.tag(new THREE.MeshBasicMaterial({ map: ejer.farve(sc), transparent: true, opacity: 0, depthWrite: false })));
    skygge.renderOrder = 2;
    saturn = lavSaturn(ejer);
    hoved.bag.add(lap, skygge, saturn.gruppe);

    // Lampen: en varm lampe, der følger kameraet og giver skygger, og et svagt lys fra den anden side
    lampe = new THREE.SpotLight(0xffc98c, 60, 0, 0.5, 0.95, 2);
    lampe.castShadow = true;
    lampe.shadow.mapSize.setScalar(LAV_KVALITET ? 1024 : grafiktrin() === 'hoej' ? 4096 : 2048);
    lampe.shadow.camera.near = 2; lampe.shadow.camera.far = 14;
    lampe.shadow.bias = -0.0006; lampe.shadow.normalBias = 0.012; lampe.shadow.radius = 5;
    const skær = new THREE.PointLight(0xff8f4a, 2.2, 0, 2);
    skær.position.set(-3.4, 1.4, 3.2);
    lampe.userData.skær = skær;
    gruppe.add(lampe, lampe.target, skær);
    // Støv i lampens lys
    const n = LAV_KVALITET ? 90 : 220, pos = new Float32Array(n * 3), r = slump(9);
    for (let i = 0; i < n; i++) pos.set([(r() - 0.5) * 7, r() * 3.4 - 0.2, 0.9 + r() * 3], i * 3);
    const form = ejer.tag(new THREE.BufferGeometry());
    form.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    støv = new THREE.Points(form, ejer.tag(new THREE.PointsMaterial({ size: 0.022, map: ejer.tag(lavPrikTekstur()), color: 0xffc890, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })));
    støv.frustumCulled = false;
    støv.renderOrder = 6;
    gruppe.add(støv);
    opdater(0, 0);
    gruppe.visible = true;
    // Shaderne laves her (egneShadere), én gang for hver slags: De ca. 30 materialer deler otte, og turen venter ellers på hvert materiale.
    // Lamperne må kun tælles én gang: compile finder dem både i scenen og i det, den får, så med gruppen selv blev det shadere til to af
    // hver lampe, som aldrig blev brugt, og de rigtige blev lavet midt i scenen (fire hak på 70-80 ms på Iris Xe, 24. december 2026)
    const { komponist, kamera } = verden;
    renderer.setRenderTarget(TEST_HURTIG ? null : komponist.readBuffer);
    const udenLamper = { traverse: (f) => gruppe.traverse(f), traverseVisible: () => {} };
    const slags = new Set([...renderer.compile(udenLamper, kamera, scene)].map((m) => renderer.properties.get(m).currentProgram).filter(Boolean));
    renderer.setRenderTarget(null);
    gruppe.visible = false; // (så billederne imens ikke venter på dem)
    // Mens de laves, lægges alle billeder i grafikkortet. Ellers kom de først, når bøgerne kom ind i billedet (14 midt i scenen, bl.a. to
    // omslag). Uden pauser: hver pause er et helt billede at tegne, og ventetiden blev længere
    for (const t of ejer.billeder()) renderer.initTexture(t);
    for (const p of slags) { while (!væk && !p.isReady()) await new Promise((r2) => setTimeout(r2, 16)); if (væk) return; p.getUniforms(); await pusterum(); }
    gruppe.visible = true;
  }

  function opdater(dt, t) {
    if (!lampe) return;
    ur += dt;
    const nu = ROLIG ? 99 : t; // med "reducer bevægelse" er bogen åben fra begyndelsen, og tegningen står over siden
    // Bogen glider ud mod os og åbner sig. Den går til højre imens, så den højre side bliver midt i billedet
    const ud = glat(...UD, nu), åben = glat(...ÅBN, nu);
    hoved.gruppe.position.set(ud * 0.06, HØJ / 2 + ud * 0.14, 0.02 + ud * 1.75);
    hoved.gruppe.rotation.set(-0.075 * (1 - ud) - 0.05 * ud, 0.05 * ud - åben * 0.05, 0);
    hoved.åbn(åben * φÅBEN);
    // (det første blad ligger øverst til højre, og det sidste øverst til venstre)
    blade.forEach((b, i) => { const u = glat(...BLADE[i], nu); b.sæt(u, φÅBEN - 0.02 - i * 0.006, 0.026 + 0.003 * ((1 - u) * (blade.length - i) + u * (i + 1))); });
    // Tegningen: blækket løsner sig, rejser sig fra siden og får farver
    const blæk = glat(...BLÆK, nu), op = glat(...REJS, nu), farve = glat(...FARVE, nu), u = saturn.u;
    lap.material.opacity = blæk;
    u.uSynlig.value = blæk;
    u.uFlad.value = 1 - glat(0, 0.22, op);
    u.uFarve.value = farve;
    const r = TEGNING.r * SIDE.b * (1 + op * 0.42);
    saturn.gruppe.scale.set(r, r, r * Math.max(0.01, glat(0, 0.45, op)));
    saturn.gruppe.position.set(TEGNING.x * SIDE.b + 0.004, (TEGNING.y - 0.5) * SIDE.h + op * 0.2 + (op > 0 ? Math.sin(ur * 0.9) * 0.008 * op : 0), 0.036 + op * 0.62);
    saturn.vip(TEGNING.hældning + op * 11 + farve * 5 * Math.sin((nu > 90 ? 0 : nu - REJS[1]) * 0.35), TEGNING.skæv - op * 9);
    skygge.position.set(saturn.gruppe.position.x - op * 0.2, (TEGNING.y - 0.5) * SIDE.h - op * 0.1, 0.0285);
    skygge.scale.set(r * (4 + op * 2), r * (1.5 + op * 1.6), 1);
    skygge.material.opacity = 0.85 * glat(0, 0.3, op) * (1 - 0.3 * op);
    // Lampen følger det, man ser på, og samler sig om den åbne bog
    const x = verden.styring.target.x;
    lampe.position.set(x + 2.0 - ud * 0.9, 4.9, 5.2 + ud * 1.2);
    lampe.target.position.set(x - 0.2 + ud * 0.1, 0.95 + ud * 0.1, ud * 1.4);
    lampe.angle = 0.52 - ud * 0.2;
    const blaf = ROLIG ? 1 : 1 + 0.02 * Math.sin(ur * 7.3) + 0.015 * Math.sin(ur * 12.7 + 1);
    lampe.intensity = 78 * blaf;
    lampe.userData.skær.position.x = x - 3.2;
    lampe.userData.skær.intensity = 2.4 * blaf * (1 - ud * 0.55);
    støv.position.x = x;
    const p = støv.geometry.attributes.position;
    if (dt > 0 && !ROLIG) {
      for (let i = 0; i < p.count; i++) { p.setY(i, (p.getY(i) + dt * (0.02 + (i % 7) * 0.004) + 0.2) % 3.6 - 0.2); p.setX(i, p.getX(i) + Math.sin(ur * 0.5 + i) * dt * 0.03); }
      p.needsUpdate = true;
    }
  }

  const klar = byg();
  return {
    klar: () => klar,
    opdater,
    slut() {
      væk = true;
      gruppe.removeFromParent();
      lampe?.shadow.dispose();
      ejer.frigiv();
      for (const [o, s] of før.lamper) o.intensity = s;
      scene.environmentIntensity = før.miljø;
      renderer.shadowMap.enabled = før.skygger;
      visRumstøv(true);
    },
  };
}
