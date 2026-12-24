// Bordet i Ild (docs/drejebog-ild.md, afsnit 2): et stearinlys på et underlag, der ikke kan brænde, en gasbrænder med
// en luftring, værktøjerne (tændstik og ske) og det, man slukker med (glas, lysslukker og en sky af CO₂), og røgen.
// Kun tegningen og bevægelserne står her. Hvad der sker (tænd, sluk, dug og sod), styrer js/ild.js.
// Flammerne er den fælles flamme fra js/flamme.js. Alt bevæger sig med dt, så det står stille under pause.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, verden, lavPrikTekstur } from '../scene3d.js';
import { lavFlamme } from '../flamme.js';
import { lavHentebjælke } from '../hentning.js';

export const BORD_Y = -3.4; // bordpladen
export const LYS_TOP = 0.2; // stearinlysets top
export const VÆGE = new THREE.Vector3(0, 0.62, 0); // vægens spids
export const FOD = 0.42; // flammens fod (vægen står inde i den mørke kegle)
export const LYS_FLAMME = { bredde: 0.48, højde: 2.5 }; // ca. 3 cm høj, når lyset er ca. 2 cm bredt
export const BRÆNDER_TOP = 0.6; // gasbrænderens rør
export const BRÆNDER_FLAMME = { bredde: 0.34, højde: 3.0 };
export const HVILE = { tændstik: new THREE.Vector3(2.7, 1.4, 0.4), ske: new THREE.Vector3(2.8, 3.9, 0.4) }; // værktøjernes plads, når de tages frem
// Ild 3: glasset med vand ved siden af lyset (trin 3 og laboratoriet med tændstikken fremme). Det står i værktøjernes plan
// (z = 0,4), så tændstikkens hoved kan komme ned i vandet. VAND_Y er vandets overflade. Tændstikken ligger klar ved
// HVILE_VAND, så pinden ikke stikker ned i glasset
export const VAND_X = 3.0;
export const VAND_Y = 0.25;
export const VAND_R = 0.72;
export const HVILE_VAND = new THREE.Vector3(1.6, 2.6, 0.4);
// Ild 3, trin 1: glasset står på bordet ved siden af lyset og løftes over det (GLAS_LØFT, så glassets kant går fri af
// flammen, der er ca. 2,9 høj). GLAS_TID: sekunder om turen derover
const GLAS_VED_X = 3.3;
const GLAS_LØFT = 6.6;
const GLAS_TID = ROLIG ? 0.4 : 1.6;
const SKE_HÆLD = -0.55; // skeen hælder mod kameraet (radianer om x), så undersiden med dugget kan ses
const DRÅBER = LAV_KVALITET ? 36 : 60; // dugdråber under skeen
const RØG_MAX = LAV_KVALITET ? 70 : 120;
const LUFT_N = LAV_KVALITET ? 20 : 30; // luftens prikker (Ild 2, trin 3 og 4), halvdelen på hver side af flammen
const CO2_MAX = LAV_KVALITET ? 50 : 90;
const DAMP_MAX = LAV_KVALITET ? 30 : 50; // Ild 3, trin 3: dampen, når tændstikken dyppes

// ---------- Partikler (røg og CO₂, og gryden i js/ild/gryde.js): punkter med en størrelse i verdensenheder og en alfa pr. punkt ----------
export function lavPartikler(max, farve, blanding = THREE.NormalBlending) {
  const pos = new Float32Array(max * 3);
  const alfa = new Float32Array(max);
  const str = new Float32Array(max);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aAlfa', new THREE.BufferAttribute(alfa, 1));
  geo.setAttribute('aStr', new THREE.BufferAttribute(str, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uFarve: { value: new THREE.Color(farve) }, uH: { value: 800 } },
    vertexShader: /* glsl */ `
      uniform float uH;
      attribute float aAlfa;
      attribute float aStr;
      varying float vAlfa;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aStr * projectionMatrix[1][1] * uH * 0.5 / max(-mv.z, 0.1);
        vAlfa = aAlfa;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFarve;
      varying float vAlfa;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = 1.0 - smoothstep(0.2, 1.0, d);
        gl_FragColor = vec4(uFarve, a * a * vAlfa);
      }`,
    transparent: true,
    depthWrite: false,
    blending: blanding,
  });
  const punkter = new THREE.Points(geo, mat);
  punkter.frustumCulled = false;
  punkter.renderOrder = 6;
  // Hver partikel: plads, fart, alder, liv, størrelse fra og til, og et tal til svajet
  const ps = Array.from({ length: max }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), alder: 0, liv: 0, fra: 0, til: 0, frø: 0, lys: 0 }));
  let næste = 0;
  return {
    punkter,
    ps,
    ny(p, v, liv, fra, til, lys) {
      const x = ps[næste];
      næste = (næste + 1) % max;
      x.p.copy(p);
      x.v.copy(v);
      x.alder = 0;
      x.liv = liv;
      x.fra = fra;
      x.til = til;
      x.lys = lys;
      x.frø = Math.random() * 6.28;
    },
    // flyt(x, dt): partiklens egen bevægelse
    opdater(dt, flyt) {
      for (let i = 0; i < max; i++) {
        const x = ps[i];
        if (x.alder < x.liv) {
          x.alder += dt;
          flyt(x, dt);
        }
        const t = Math.min(1, x.alder / Math.max(x.liv, 1e-3));
        const levende = x.alder < x.liv;
        alfa[i] = levende ? x.lys * (1 - t) * Math.min(1, x.alder / 0.18) : 0;
        str[i] = x.fra + (x.til - x.fra) * Math.sqrt(t);
        pos[i * 3] = x.p.x;
        pos[i * 3 + 1] = x.p.y;
        pos[i * 3 + 2] = x.p.z;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aAlfa.needsUpdate = true;
      geo.attributes.aStr.needsUpdate = true;
      mat.uniforms.uH.value = verden.renderer.getDrawingBufferSize(tPx).y;
    },
    ryd() {
      for (const x of ps) x.alder = x.liv = 0;
    },
    levende: () => ps.filter((x) => x.alder < x.liv).length,
    frigiv() {
      geo.dispose();
      mat.dispose();
    },
  };
}
const tPx = new THREE.Vector2();

// ---------- Selve bordet ----------
export function lavBord() {
  const gruppe = new THREE.Group();
  const geoer = [];
  const mater = [];
  const net = (geo, mat) => {
    geoer.push(geo);
    if (!mater.includes(mat)) mater.push(mat);
    return new THREE.Mesh(geo, mat);
  };

  // (De former, bordet fra Blender bytter ud, står i dele nederst, js/ild/bord-blender.js)
  // Bordpladen: mørkt træ
  const træ = new THREE.MeshStandardMaterial({ color: 0x24170f, roughness: 0.85, metalness: 0 });
  const plade = net(new THREE.BoxGeometry(26, 0.6, 12), træ);
  plade.position.set(0, BORD_Y - 0.3, -1.5);
  gruppe.add(plade);

  // Stearinlyset på et underlag af metal (et underlag, der ikke kan brænde)
  const lys = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x6f727a, roughness: 0.45, metalness: 0.8, envMapIntensity: 0.5 });
  const underlag = net(new THREE.CylinderGeometry(1.25, 1.35, 0.14, LAV_KVALITET ? 32 : 48), metal);
  underlag.position.y = BORD_Y + 0.07;
  const stearin = new THREE.MeshStandardMaterial({ color: 0x9c9480, roughness: 0.55, metalness: 0, emissive: 0x2a1404, emissiveIntensity: 0 });
  const H = LYS_TOP - (BORD_Y + 0.14);
  const krop = net(new THREE.CylinderGeometry(0.85, 0.85, H, LAV_KVALITET ? 32 : 48), stearin);
  krop.position.y = BORD_Y + 0.14 + H / 2;
  // Den smeltede stearin øverst: en lidt blankere skive
  const sø = net(new THREE.CircleGeometry(0.7, 32), new THREE.MeshStandardMaterial({ color: 0xb9ae94, roughness: 0.15, metalness: 0, transparent: true, opacity: 0 }));
  sø.rotation.x = -Math.PI / 2;
  sø.position.y = LYS_TOP + 0.005;
  // Vægen: en tynd, mørk tråd med en spids, der gløder
  const vægeMat = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.9 });
  const væge = net(new THREE.CylinderGeometry(0.035, 0.045, VÆGE.y - LYS_TOP, 8), vægeMat);
  væge.position.y = (VÆGE.y + LYS_TOP) / 2;
  væge.rotation.z = -0.06;
  const glødMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.7, 0.15), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const glød = net(new THREE.SphereGeometry(0.06, 10, 8), glødMat);
  glød.position.copy(VÆGE).add(new THREE.Vector3(0.012, -0.02, 0));
  lys.add(underlag, krop, sø, væge, glød);
  const lysFlamme = lavFlamme({ ...LYS_FLAMME, lys: true });
  lysFlamme.gruppe.position.set(0, FOD, 0);
  lys.add(lysFlamme.gruppe);
  gruppe.add(lys);

  // Gasbrænderen: fod, rør, en luftring med to huller og en slange
  const brænder = new THREE.Group();
  const stål = new THREE.MeshStandardMaterial({ color: 0x6f747b, roughness: 0.45, metalness: 0.8, envMapIntensity: 0.5 });
  const fod = net(new THREE.CylinderGeometry(0.85, 1.05, 0.32, 40), stål);
  fod.position.y = BORD_Y + 0.16;
  const rørL = BRÆNDER_TOP - (BORD_Y + 0.32);
  const rør = net(new THREE.CylinderGeometry(0.3, 0.3, rørL, 28, 1, true), stål);
  rør.position.y = BORD_Y + 0.32 + rørL / 2;
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xb08a3a, roughness: 0.35, metalness: 0.9 });
  const luftring = new THREE.Group();
  const ring = net(new THREE.CylinderGeometry(0.36, 0.36, 0.55, 28), ringMat);
  luftring.add(ring);
  const hulMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const huller = [];
  for (const v of [0, Math.PI]) {
    const hul = net(new THREE.BoxGeometry(0.2, 0.3, 0.02), hulMat);
    hul.position.set(Math.sin(v) * 0.365, 0, Math.cos(v) * 0.365);
    hul.rotation.y = v;
    luftring.add(hul);
    huller.push(hul);
  }
  luftring.position.y = BORD_Y + 0.85;
  const slange = net(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.7, BORD_Y + 0.18, 0), new THREE.Vector3(-2.2, BORD_Y + 0.2, -0.4), new THREE.Vector3(-5, BORD_Y + 0.2, -1.6), new THREE.Vector3(-9, BORD_Y + 0.2, -3),
  ]), 30, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xb4471f, roughness: 0.6 }));
  // Gashanen på slangen (Ild 3, trin 2): et lille hus af messing og et gult håndtag, der drejer en kvart omgang. Åben:
  // håndtaget ligger langs slangen. Lukket: på tværs (som en kuglehane). t.hane glider med dt (står stille under pause)
  const hane = new THREE.Group();
  const haneHus = net(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 20), ringMat);
  haneHus.rotation.z = Math.PI / 2;
  const haneTap = net(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10), ringMat);
  haneTap.position.y = 0.26;
  const håndtag = new THREE.Group();
  const greb = net(new THREE.BoxGeometry(1.0, 0.1, 0.18), new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.5 }));
  greb.position.x = -0.38;
  håndtag.add(greb);
  håndtag.position.y = 0.38;
  hane.add(haneHus, haneTap, håndtag);
  hane.scale.setScalar(1.5); // (stor nok til at ses og rammes i trinets fokus)
  hane.position.set(-1.7, BORD_Y + 0.2, -0.25);
  hane.rotation.y = -0.26; // langs slangen (mod −x og −z)
  brænder.add(fod, rør, luftring, slange, hane);
  const brænderFlamme = lavFlamme({ ...BRÆNDER_FLAMME, lys: true });
  brænderFlamme.gruppe.position.set(0, BRÆNDER_TOP + 0.02, 0);
  brænder.add(brænderFlamme.gruppe);
  gruppe.add(brænder);

  // Tændstikken: hovedet står i gruppens (0, 0, 0), pinden går ned mod højre. Flammen er den fælles flamme.
  const tændstik = new THREE.Group();
  const pind = net(new THREE.BoxGeometry(0.09, 2.3, 0.09), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.8 }));
  pind.position.set(0, -1.15, 0);
  const hovedMat = new THREE.MeshStandardMaterial({ color: 0x8a1a10, roughness: 0.7 });
  const hoved = net(new THREE.SphereGeometry(0.1, 12, 10), hovedMat);
  hoved.scale.set(1, 1.4, 1);
  const pindGruppe = new THREE.Group();
  pindGruppe.add(pind, hoved);
  pindGruppe.rotation.z = 0.42;
  tændstik.add(pindGruppe);
  const tændstikFlamme = lavFlamme({ bredde: 0.15, højde: 0.65 });
  tændstikFlamme.gruppe.position.set(0, -0.05, 0);
  tændstik.add(tændstikFlamme.gruppe);
  tændstik.visible = false;
  gruppe.add(tændstik);

  // Skeen: skålen står i gruppens (0, 0, 0) med bunden nedad, skaftet går op mod højre. Den hælder lidt mod kameraet,
  // så man kan se undersiden, hvor dugget kommer (prøven 28. november 2026: dugget kunne ikke ses).
  const ske = new THREE.Group();
  const skeMat = new THREE.MeshStandardMaterial({ color: 0xa9adb4, roughness: 0.42, metalness: 0.75, envMapIntensity: 0.35 });
  const skål = net(new THREE.SphereGeometry(0.5, 24, 12), skeMat);
  skål.scale.set(1, 0.24, 0.72);
  // Skaftet er mat (børstet stål), så det ikke blænder
  const skaftMat = new THREE.MeshStandardMaterial({ color: 0x7d8189, roughness: 0.85, metalness: 0.35, envMapIntensity: 0.15 });
  const skaft = net(new THREE.BoxGeometry(2.6, 0.07, 0.16), skaftMat);
  skaft.position.set(1.65, 0.32, 0);
  skaft.rotation.z = 0.25;
  ske.add(skål, skaft);
  ske.rotation.x = SKE_HÆLD;
  // Dugget: en hvid, mat belægning på undersiden og små dråber, der kommer én efter én, mens t.dug vokser
  const dugMat = new THREE.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.95, metalness: 0, emissive: 0xc8d4e0, emissiveIntensity: 0, transparent: true, opacity: 0, depthWrite: false });
  const belægning = net(new THREE.SphereGeometry(0.5, 24, 6, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), dugMat);
  belægning.scale.set(1.025, 0.255, 0.74);
  belægning.renderOrder = 2;
  ske.add(belægning);
  const dråbeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, emissive: 0xdfe8f2, emissiveIntensity: 0.28 });
  const dråbeGeo = new THREE.SphereGeometry(1, 8, 6);
  const dråber = new THREE.InstancedMesh(dråbeGeo, dråbeMat, DRÅBER);
  geoer.push(dråbeGeo);
  mater.push(dråbeMat);
  dråber.frustumCulled = false;
  ske.add(dråber);
  // Hver dråbe: en plads på undersiden, en størrelse og hvornår (dug 0-1) den kommer
  const dråbeData = Array.from({ length: DRÅBER }, (_, i) => {
    const θ = Math.PI * (0.62 + 0.36 * Math.sqrt(Math.random()));
    const φ = Math.random() * Math.PI * 2;
    const p = new THREE.Vector3(Math.sin(θ) * Math.cos(φ) * 0.5 * 1.03, Math.cos(θ) * 0.5 * 0.26, Math.sin(θ) * Math.sin(φ) * 0.5 * 0.75);
    return { p, r: 0.022 + Math.random() * 0.026, når: (i / DRÅBER) * 0.85 };
  });
  const dråbeM = new THREE.Matrix4();
  const dråbeQ = new THREE.Quaternion();
  const dråbeS = new THREE.Vector3();
  let dugTegnet = -1;
  function tegnDug() {
    const d = t.dug * (1 - t.sod);
    if (Math.abs(d - dugTegnet) < 0.004) return;
    dugTegnet = d;
    dugMat.opacity = Math.min(1, d * 1.3) * 0.62;
    dugMat.emissiveIntensity = 0.06 * d;
    belægning.visible = d > 0.01;
    for (let i = 0; i < DRÅBER; i++) {
      const x = dråbeData[i];
      const v = THREE.MathUtils.smoothstep(d, x.når, x.når + 0.15);
      dråbeS.set(x.r * v, x.r * v * 0.7, x.r * v);
      dråbeM.compose(x.p, dråbeQ, dråbeS);
      dråber.setMatrixAt(i, dråbeM);
    }
    dråber.instanceMatrix.needsUpdate = true;
    dråber.visible = d > 0.01;
  }
  ske.visible = false;
  gruppe.add(ske);
  const SKE_REN = new THREE.Color(0xa9adb4);
  const SKE_DUG = new THREE.Color(0xc4cad1);
  const SKE_SOD = new THREE.Color(0x0b0b0c);

  // Glasset (vendt på hovedet over lyset)
  const glasMat = new THREE.MeshStandardMaterial({ color: 0x9fc4ee, roughness: 0.35, metalness: 0, envMapIntensity: 0.25, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const glasH = 5.2;
  const glas = new THREE.Group();
  glas.add(net(new THREE.CylinderGeometry(1.32, 1.22, glasH, 40, 1, true), glasMat));
  const bund = net(new THREE.CircleGeometry(1.32, 40), glasMat);
  bund.rotation.x = -Math.PI / 2;
  bund.position.y = glasH / 2;
  glas.add(bund);
  glas.visible = false;
  gruppe.add(glas);
  const GLAS_NEDE = BORD_Y + 0.14 + glasH / 2;
  const GLAS_OPPE = GLAS_NEDE + 6.5;

  // Lysslukkeren: en lille kegle på et langt skaft
  const slukker = new THREE.Group();
  const kegle = net(new THREE.ConeGeometry(0.5, 0.85, 24, 1, true), metal);
  const skaft2 = net(new THREE.BoxGeometry(3.2, 0.07, 0.07), metal);
  skaft2.position.set(1.7, 0.05, 0);
  skaft2.rotation.z = 0.12;
  slukker.add(kegle, skaft2);
  slukker.visible = false;
  gruppe.add(slukker);
  const SLUKKER_NEDE = new THREE.Vector3(0, FOD + 0.55, 0);
  const SLUKKER_OPPE = new THREE.Vector3(1.2, FOD + 4.2, 0.3);

  // Glasset med vand (Ild 3, trin 3): et lille glas med blåt vand ved siden af lyset
  const vandglas = new THREE.Group();
  const vgH = VAND_Y - BORD_Y + 0.85;
  const vgMat = new THREE.MeshStandardMaterial({ color: 0xbfd8f2, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const vgVæg = net(new THREE.CylinderGeometry(VAND_R, VAND_R * 0.9, vgH, 32, 1, true), vgMat);
  vgVæg.position.y = BORD_Y + vgH / 2;
  const vandH = VAND_Y - BORD_Y - 0.06;
  const vandMat = new THREE.MeshStandardMaterial({ color: 0x2f78d0, roughness: 0.2, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false });
  const vand = net(new THREE.CylinderGeometry(VAND_R * 0.97, VAND_R * 0.88, vandH, 32), vandMat);
  vand.position.y = BORD_Y + 0.06 + vandH / 2;
  const kant = net(new THREE.TorusGeometry(VAND_R, 0.025, 6, 40), vgMat);
  kant.rotation.x = Math.PI / 2;
  kant.position.y = BORD_Y + vgH;
  vandglas.add(vand, vgVæg, kant);
  vandglas.position.set(VAND_X, 0, 0.4);
  vandglas.visible = false;
  gruppe.add(vandglas);

  // Røgen og skyen af CO₂
  const røg = lavPartikler(RØG_MAX, 0xd8dde4);
  const co2 = lavPartikler(CO2_MAX, 0xdfe9ff);
  const damp = lavPartikler(DAMP_MAX, 0xf4f8ff);
  gruppe.add(røg.punkter, co2.punkter, damp.punkter);

  // Kredsløbet i flammen (turens trin 4): varme ned fra flammen (orange), stearinen smelter og kravler op i vægen (lys),
  // og øverst fordamper den ind i flammen (blå). Prikker, der løber rundt på begge sider af vægen.
  const KREDS = [
    [0.32, FOD + 1.0, 'v'], [0.62, LYS_TOP + 0.35, 'v'], [0.42, LYS_TOP + 0.03, 's'], [0.06, LYS_TOP + 0.03, 's'],
    [0.05, VÆGE.y - 0.04, 'd'], [0.12, FOD + 0.55, 'd'],
  ];
  const KREDS_FARVE = { v: new THREE.Color(2.2, 0.9, 0.25), s: new THREE.Color(1.5, 1.4, 1.1), d: new THREE.Color(0.5, 0.9, 2.2) };
  const kredsLængder = KREDS.map((p, i) => { const q = KREDS[(i + 1) % KREDS.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const kredsIalt = kredsLængder.reduce((a, b) => a + b, 0);
  const KREDS_N = 14; // prikker pr. side
  const kredsGeo = new THREE.BufferGeometry();
  kredsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(KREDS_N * 2 * 3), 3));
  kredsGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(KREDS_N * 2 * 3), 3));
  const kredsMat = new THREE.PointsMaterial({ size: 0.16, map: lavPrikTekstur(true), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const kreds = new THREE.Points(kredsGeo, kredsMat);
  kreds.frustumCulled = false;
  kreds.renderOrder = 8;
  kreds.visible = false;
  geoer.push(kredsGeo);
  mater.push(kredsMat);
  lys.add(kreds);
  let kredsTid = 0;
  function tegnKreds(dt) {
    kredsTid += dt * (ROLIG ? 0.08 : 0.18);
    const pos = kredsGeo.attributes.position;
    const farve = kredsGeo.attributes.color;
    for (let i = 0; i < KREDS_N; i++) {
      let s = (((i / KREDS_N + kredsTid) % 1) + 1) % 1 * kredsIalt;
      let k = 0;
      while (s > kredsLængder[k]) { s -= kredsLængder[k]; k = (k + 1) % KREDS.length; }
      const a = KREDS[k], b = KREDS[(k + 1) % KREDS.length];
      const u = s / kredsLængder[k];
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      const f = KREDS_FARVE[a[2]];
      for (const [j, side] of [[i, 1], [i + KREDS_N, -1]]) {
        pos.setXYZ(j, x * side, y, 0.05);
        farve.setXYZ(j, f.r, f.g, f.b);
      }
    }
    pos.needsUpdate = true;
    farve.needsUpdate = true;
  }

  // Luftens prikker (Ild 2, trin 3 og 4, docs/plan-ild-2.md afsnit 4): Kold luft (hvid) strømmer ind forneden og fra
  // siderne, bliver varm (orange) ved flammens fod og stiger op langs flammen og over spidsen. Hver prik følger sin bane
  // (en kurve gennem LUFT_BANE) på sin side af flammen. Farten ganges med flammens tyngde (lysFlamme.nu.tyngde), så
  // prikkerne står næsten stille i vægtløshed: Uden op og ned stiger den varme gas ikke (det er hele pointen). Prik nr. 0
  // har en ring, så man kan følge den, og fulgt tæller, hvor mange gange den er nået helt op. Kun dt, så pause står stille.
  // Banerne ligger uden for flammen (bredden fra flammeBredde i js/data/ild.js), så prikkerne ses mod den mørke luft.
  // Flyttes de, så flyt også skiltene "Kold luft" og "Varm gas" (vedKoldLuft og vedVarmGas i js/ild.js).
  const LUFT_BANE = (s, q) => [
    [s * (1.75 - 0.3 * q), -0.75 + 0.45 * q], // ude ved siden af lyset
    [s * (1.1 + 0.1 * q), LYS_TOP + 0.1 + 0.06 * q], // over lysets kant
    [s * (0.46 + 0.05 * q), FOD + 0.06 + 0.1 * q], // flammens fod: her bliver luften varm
    [s * (0.54 + 0.05 * q), FOD + 0.9],
    [s * (0.3 + 0.06 * q), FOD + 1.95],
    [s * (0.1 + 0.06 * q), FOD + 2.75], // lige over spidsen
    [s * (0.08 + 0.35 * q), FOD + 3.5 + 0.35 * q], // og videre op, hvor prikken toner væk
  ];
  const LUFT_KOLD = new THREE.Color(0xf2f6ff); // hvid: kold luft (lyseblå betyder "det, du kan gøre", stilguiden A7)
  const LUFT_VARM = new THREE.Color(0xff8a2a); // orange: varme (A7)
  const LUFT_STR = 0.2; // prikkens bredde i verdensenheder (ca. 15 px på tablet i fokus "luft")
  const LUFT_FART_KOLD = 0.55; // enheder pr. sekund på Jorden (tegnet langsomt, så den kan følges)
  const LUFT_FART_VARM = 1.6;
  const luftPrikker = Array.from({ length: LUFT_N }, (_, i) => {
    const s = i % 2 ? 1 : -1; // nr. 0 (med ringen) starter til venstre
    const q = i === 0 ? 0.35 : ((i * 0.618) % 1);
    const z = i === 0 ? 0.1 : (((i * 0.37) % 1) - 0.5) * 0.5;
    const kurve = new THREE.CatmullRomCurve3(LUFT_BANE(s, q).map(([x, y]) => new THREE.Vector3(x, y, z)));
    const længde = kurve.getLength();
    // Hvor langt (0-1) prikken er nået, når den kommer til flammens fod (tredje punkt)
    const varm = new THREE.CatmullRomCurve3(LUFT_BANE(s, q).slice(0, 3).map(([x, y]) => new THREE.Vector3(x, y, z))).getLength() / længde;
    return { kurve, længde, varm, u: i / LUFT_N };
  });
  // Fyldte prikker med en mørk kant, så de også ses ved den lyse flamme. Størrelsen er i verdensenheder (som røgen)
  const luftGeo = new THREE.BufferGeometry();
  luftGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LUFT_N * 3), 3));
  luftGeo.setAttribute('aFarve', new THREE.BufferAttribute(new Float32Array(LUFT_N * 3), 3));
  luftGeo.setAttribute('aAlfa', new THREE.BufferAttribute(new Float32Array(LUFT_N), 1));
  const luftMat = new THREE.ShaderMaterial({
    uniforms: { uH: { value: 800 }, uStr: { value: LUFT_STR } },
    vertexShader: /* glsl */ `
      uniform float uH;
      uniform float uStr;
      attribute vec3 aFarve;
      attribute float aAlfa;
      varying vec3 vFarve;
      varying float vAlfa;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uStr * projectionMatrix[1][1] * uH * 0.5 / max(-mv.z, 0.1);
        vFarve = aFarve;
        vAlfa = aAlfa;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vFarve;
      varying float vAlfa;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float kerne = 1.0 - smoothstep(0.58, 0.72, d);
        float a = 1.0 - smoothstep(0.86, 1.0, d);
        gl_FragColor = vec4(mix(vec3(0.02, 0.02, 0.04), vFarve, kerne), a * vAlfa);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const luft = new THREE.Points(luftGeo, luftMat);
  luft.frustumCulled = false;
  luft.renderOrder = 8;
  luft.visible = false;
  const luftRingGeo = new THREE.RingGeometry(0.15, 0.19, 40);
  const luftRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false });
  const luftRing = new THREE.Mesh(luftRingGeo, luftRingMat);
  luftRing.renderOrder = 9;
  luftRing.visible = false;
  geoer.push(luftGeo, luftRingGeo);
  mater.push(luftMat, luftRingMat);
  lys.add(luft, luftRing);
  let luftLys = 0; // toner ind, når prikkerne kommer frem
  let luftFulgt = 0;
  const tFarve = new THREE.Color();
  function nulstilLuft() {
    luftPrikker.forEach((p, i) => { p.u = i / LUFT_N; });
    luftLys = 0;
    luftFulgt = 0;
  }
  function tegnLuft(dt, kamera) {
    luftLys = Math.min(1, luftLys + dt / 0.5);
    const fart = 0.03 + 0.97 * Math.min(1, Math.max(0, lysFlamme.nu.tyngde));
    const pos = luftGeo.attributes.position;
    const farve = luftGeo.attributes.aFarve;
    const alfa = luftGeo.attributes.aAlfa;
    luftPrikker.forEach((p, i) => {
      const v = LUFT_FART_KOLD + (LUFT_FART_VARM - LUFT_FART_KOLD) * THREE.MathUtils.smoothstep(p.u, p.varm, p.varm + 0.3);
      p.u += (dt * v * fart) / p.længde;
      if (p.u >= 1) {
        p.u -= 1;
        if (i === 0) luftFulgt++;
      }
      p.kurve.getPointAt(p.u, tV);
      pos.setXYZ(i, tV.x, tV.y, tV.z);
      // Hvid ude i den kolde luft, orange fra flammens fod. Toner ind i starten og ud foroven
      const lysnu = luftLys * THREE.MathUtils.smoothstep(p.u, 0, 0.08) * (1 - THREE.MathUtils.smoothstep(p.u, 0.82, 1));
      tFarve.copy(LUFT_KOLD).lerp(LUFT_VARM, THREE.MathUtils.smoothstep(p.u, p.varm - 0.02, p.varm + 0.07));
      farve.setXYZ(i, tFarve.r, tFarve.g, tFarve.b);
      alfa.setX(i, lysnu);
      if (i === 0) {
        luftRing.position.copy(tV);
        luftRingMat.opacity = 0.85 * lysnu;
      }
    });
    pos.needsUpdate = true;
    farve.needsUpdate = true;
    alfa.needsUpdate = true;
    luftMat.uniforms.uH.value = verden.renderer.getDrawingBufferSize(tPx).y;
    luftRing.lookAt(kamera.position);
  }

  // ---------- Tilstanden for tegningen (sættes af js/ild.js) ----------
  const t = {
    flamme: 'lys', // 'lys' eller 'brænder'
    luft: 0, // luftringen: 0 lukket … 1 åben
    tyngde: 1,
    gløder: 0, // vægens spids gløder lidt, efter at lyset er slukket
    glas: 0, glasMål: 0, // 0 oppe … 1 nede
    glasVed: false, // Ild 3, trin 1: glasset står ved siden af lyset (0) og løftes over det (1)
    hane: 0, haneMål: 0, // gashanen: 0 åben … 1 lukket
    vandglas: false, // glasset med vand (Ild 3, trin 3, og laboratoriet med tændstikken fremme)
    dampKilde: 0, dampX: 0, // sekunder, dampen stadig stiger fra vandet, og hvor
    slukker: 0, slukkerMål: 0,
    røgKilde: 0, // sekunder, røgen stadig stiger fra vægen
    co2Kilde: 0,
    dug: 0, sod: 0, // skeens skål
    kredsløb: false, // prikkerne, der viser kredsløbet (turens trin 4)
    luftstrøm: false, // luftens prikker (Ild 2, trin 3 og 4)
  };
  const tV = new THREE.Vector3();
  const tV2 = new THREE.Vector3();
  let røgTæller = 0;
  let co2Tæller = 0;
  let dampTæller = 0;

  function visFlamme(hvilken) {
    t.flamme = hvilken;
    lys.visible = hvilken === 'lys';
    brænder.visible = hvilken === 'brænder';
  }
  visFlamme('lys');

  function opdater(dt, kamera) {
    kreds.visible = t.kredsløb && t.flamme === 'lys';
    if (kreds.visible) tegnKreds(dt);
    luft.visible = luftRing.visible = t.luftstrøm && t.flamme === 'lys';
    if (luft.visible) tegnLuft(dt, kamera);
    else if (luftLys > 0) nulstilLuft();
    // Flammerne
    lysFlamme.opdater(dt, kamera);
    brænderFlamme.opdater(dt, kamera);
    tændstikFlamme.opdater(dt, kamera);
    // Den smeltede stearin og vægens spids
    const brænderNu = lysFlamme.nu.lys;
    sø.material.opacity = Math.min(1, brænderNu * 1.4) * 0.85;
    stearin.emissiveIntensity = brænderNu * 0.9;
    t.gløder = Math.max(0, t.gløder - dt * 0.4);
    glødMat.opacity = Math.max(brænderNu * 0.9, t.gløder);
    // Luftringen drejer, så hullerne åbner sig
    luftring.rotation.y = t.luft * Math.PI * 0.5;
    for (const h of huller) h.scale.x = 0.15 + 0.85 * t.luft;
    // Glasset og lysslukkeren glider op og ned
    const glid = (nu, mål, fart) => nu + (mål - nu) * (1 - Math.exp(-dt * fart));
    if (t.glasVed) {
      // Ild 3: op fra bordet, over til lyset og ned over det (med en jævn fart, så det kan følges)
      const s = (t.glas = t.glasMål > t.glas ? Math.min(t.glasMål, t.glas + dt / GLAS_TID) : Math.max(t.glasMål, t.glas - dt / GLAS_TID));
      const op = THREE.MathUtils.smoothstep(Math.min(s, 1 - s), 0, 0.3);
      glas.position.set(GLAS_VED_X * (1 - THREE.MathUtils.smoothstep(s, 0.25, 0.75)), GLAS_NEDE + GLAS_LØFT * op, 0);
      glas.visible = true;
      glasMat.opacity = 0.2;
    } else {
      t.glas = glid(t.glas, t.glasMål, ROLIG ? 20 : 4.5);
      glas.visible = t.glas > 0.01 || t.glasMål > 0;
      glas.position.set(0, GLAS_OPPE + (GLAS_NEDE - GLAS_OPPE) * t.glas, 0);
      glasMat.opacity = 0.14 * Math.min(1, t.glas * 3);
    }
    // Gashanen drejer en kvart omgang
    t.hane = glid(t.hane, t.haneMål, ROLIG ? 20 : 4);
    håndtag.rotation.y = t.hane * Math.PI / 2;
    vandglas.visible = t.vandglas;
    t.slukker = glid(t.slukker, t.slukkerMål, ROLIG ? 20 : 5);
    slukker.visible = t.slukker > 0.01 || t.slukkerMål > 0;
    slukker.position.lerpVectors(SLUKKER_OPPE, SLUKKER_NEDE, t.slukker);
    // Skeen: dug (lys og mat) og sod (sort)
    skeMat.color.copy(SKE_REN).lerp(SKE_DUG, t.dug * (1 - t.sod)).lerp(SKE_SOD, t.sod);
    skeMat.roughness = 0.42 + 0.5 * Math.max(t.dug, t.sod);
    skeMat.metalness = 0.75 * (1 - 0.75 * Math.max(t.dug * 0.8, t.sod));
    tegnDug();

    // Røgen stiger fra vægen (i vægtløshed bliver den hængende om vægen)
    if (t.røgKilde > 0) {
      const tæt = t.røgKilde > 2.6 ? 34 : 34 * (t.røgKilde / 2.6);
      røgTæller += dt * tæt * (LAV_KVALITET ? 0.7 : 1);
      t.røgKilde = Math.max(0, t.røgKilde - dt);
      while (røgTæller > 1) {
        røgTæller -= 1;
        tV.copy(VÆGE).add(tV2.set((Math.random() - 0.5) * 0.05, 0.02, (Math.random() - 0.5) * 0.05));
        if (t.tyngde > 0.5) røg.ny(tV, tV2.set((Math.random() - 0.5) * 0.08, 1.25 + Math.random() * 0.3, (Math.random() - 0.5) * 0.08), 3.2, 0.12, 0.85, 0.42);
        else røg.ny(tV, tV2.randomDirection().multiplyScalar(0.06 + Math.random() * 0.1), 7, 0.15, 0.9, 0.28);
      }
    }
    røg.opdater(dt, (x, d) => {
      x.p.addScaledVector(x.v, d);
      // Røgen svajer lidt, og jo højere den kommer, jo mere (på Jorden)
      if (t.tyngde > 0.5) x.p.x += Math.sin(x.alder * 2.2 + x.frø) * 0.12 * d * (0.4 + x.alder);
      x.v.multiplyScalar(1 - d * 0.15);
      // Under glasset bliver røgen inde i glasset
      if (t.glas > 0.9) {
        const loft = GLAS_NEDE + glasH / 2 - 0.35;
        if (x.p.y > loft) { x.p.y = loft; x.v.y = 0; x.v.x += (Math.random() - 0.5) * d * 2; }
        x.p.x = THREE.MathUtils.clamp(x.p.x, -1.05, 1.05);
        x.alder = Math.min(x.alder, x.liv * 0.6); // den bliver hængende
      }
    });
    // CO₂ strømmer ind fra venstre og synker ned over lyset
    if (t.co2Kilde > 0) {
      co2Tæller += dt * 55 * (LAV_KVALITET ? 0.7 : 1);
      t.co2Kilde = Math.max(0, t.co2Kilde - dt);
      while (co2Tæller > 1) {
        co2Tæller -= 1;
        tV.set(-4.6, 2.6 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.6);
        co2.ny(tV, tV2.set(2.6 + Math.random() * 0.6, -0.9 - Math.random() * 0.4, (Math.random() - 0.5) * 0.3), 2.8, 0.4, 1.5, 0.2);
      }
    }
    co2.opdater(dt, (x, d) => {
      x.p.addScaledVector(x.v, d);
      // Tungere end luft: den bremser og synker, og den breder sig langs bordet
      x.v.x *= 1 - d * 0.5;
      if (x.p.y < BORD_Y + 0.4) { x.p.y = BORD_Y + 0.4; x.v.y = 0; x.v.x += (Math.random() - 0.3) * d; }
    });
    // Dampen stiger fra vandet, hvor tændstikken blev dyppet (kort og hvid)
    if (t.dampKilde > 0) {
      dampTæller += dt * 30 * (LAV_KVALITET ? 0.7 : 1);
      t.dampKilde = Math.max(0, t.dampKilde - dt);
      while (dampTæller > 1) {
        dampTæller -= 1;
        tV.set(t.dampX + (Math.random() - 0.5) * 0.35, VAND_Y + 0.08, 0.4 + (Math.random() - 0.5) * 0.3);
        damp.ny(tV, tV2.set((Math.random() - 0.5) * 0.25, 0.9 + Math.random() * 0.5, (Math.random() - 0.5) * 0.15), 1.1, 0.12, 0.6, 0.6);
      }
    }
    damp.opdater(dt, (x, d) => {
      x.p.addScaledVector(x.v, d);
      x.v.multiplyScalar(1 - d * 0.8);
    });
  }

  // Hvor mange røgpartikler (fra et lys, der lige er slukket) der er tæt på punktet p
  function røgVed(p, r = 0.5) {
    let n = 0;
    for (const x of røg.ps) if (x.alder < x.liv && x.alder < 2.4 && x.p.distanceTo(p) < r + x.fra + (x.til - x.fra) * 0.5 * Math.min(1, x.alder)) n++;
    return n;
  }

  return {
    gruppe,
    t,
    lysFlamme,
    brænderFlamme,
    tændstik,
    tændstikFlamme,
    ske,
    // Det, bordet fra Blender bytter ud (klæd i js/ild/bord-blender.js). væk: former, der fjernes. Resten beholdes og får en ny form
    dele: {
      gruppe, bordY: BORD_Y, bordplade: plade, lys, krop, stearin, brænder, luftring, hane, håndtag, pindGruppe, ske, skål, skeMat, slukker,
      væk: [underlag, fod, rør, ring, ...huller, slange, haneHus, haneTap, greb, pind, skaft, kegle, skaft2],
    },
    luftring, // gasbrænderens luftring (Ild 2, trin 2: et tryk på den lukker mere luft ind)
    // Luftens prikker (Ild 2): fulgt er antal gange, prikken med ringen er nået helt op, ringPrik(v) dens plads i verden
    luft: {
      fulgt: () => luftFulgt,
      ringU: () => luftPrikker[0].u,
      ringPrik: (v) => lys.localToWorld(luftPrikker[0].kurve.getPointAt(luftPrikker[0].u, v)),
      nulstil: nulstilLuft,
    },
    visFlamme,
    røg,
    co2,
    damp,
    hane, // gashanen (Ild 3, trin 2: et tryk på den lukker for gassen)
    glas, // glasset (Ild 3, trin 1: et tryk på det sætter det over lyset)
    vandglas,
    røgVed,
    opdater,
    // Røg fra vægen i sek sekunder (lyset er lige slukket)
    røgFra(sek = 3.4) {
      t.røgKilde = Math.max(t.røgKilde, sek);
      t.gløder = 1;
    },
    co2Sky(sek = 1.1) { t.co2Kilde = sek; },
    // Damp fra vandet ved x i sek sekunder (Ild 3: tændstikken dyppes)
    dampFra(x, sek = 1.4) { t.dampX = x; t.dampKilde = sek; },
    nulstil() {
      røg.ryd();
      co2.ryd();
      damp.ryd();
      Object.assign(t, { gløder: 0, glas: 0, glasMål: 0, glasVed: false, slukker: 0, slukkerMål: 0, røgKilde: 0, co2Kilde: 0, dampKilde: 0, dug: 0, sod: 0, kredsløb: false, luftstrøm: false });
      nulstilLuft();
      glas.visible = false;
      slukker.visible = false;
    },
    frigiv() {
      for (const g of geoer) g.dispose();
      for (const m of mater) m.dispose();
      lysFlamme.frigiv();
      brænderFlamme.frigiv();
      tændstikFlamme.frigiv();
      røg.frigiv();
      co2.frigiv();
      damp.frigiv();
      gruppe.removeFromParent();
    },
  };
}

// ---------- Bordet fra Blender (kun med ?ildbord=blender) ----------
const VIL_HAVE = new URLSearchParams(location.search).get('ildbord') === 'blender';
const MODUL_S = 5; // så længe må modulet til bordet højst være om at komme (sekunder)
// Viser og skjuler bordet. Med adressen hentes modellen, når bordet vises første gang. Imens er bordet skjult, tiden på det står stille, og
// turens skilte er væk (.henter-bord i style.css). Kommer modulet eller modellen ikke i tide, vises det gamle bord, og det bliver stående, til
// delen åbnes igen. Ventetiden i js/blender/hent.js begynder først, når modulet er kommet, så modulet har sin egen grænse (MODUL_S)
export function lavVisning(bord, gryde) {
  let ny = null;
  let henter = null;
  let import_ = null;
  let fejlet = false;
  let fremme = false; // bordet skal vises (den gamle eller den nye)
  let gammel = false; // det gamle bord er kommet frem, fordi modulet var for længe undervejs
  let ur = null;
  const bjælke = VIL_HAVE ? lavHentebjælke() : null; // (mens modulet er undervejs. Bagefter har hent.js sin egen)
  const opdater = () => {
    if (!ny) return;
    const flamme = gryde.gruppe.visible ? 'gryde' : bord.t.flamme === 'brænder' ? 'brænder' : 'lys';
    const { lys, tyngde } = bord.lysFlamme.nu;
    // (i vægtløshed er stearinlysets flamme blå og svag, så den lyser kun lidt på tingene)
    ny.opdater({ flamme, sod: { gryde: 1, brænder: bord.brænderFlamme.nu.sod, lys: tyngde }[flamme], glød: lys * (0.12 + 0.88 * tyngde), låg: gryde.t.låg, vandglas: bord.vandglas.visible, skeSod: bord.t.sod });
  };
  const venter = (til) => document.getElementById('ild').classList.toggle('henter-bord', til);
  const slutUr = () => {
    clearTimeout(ur);
    bjælke?.færdig();
  };
  const frem = () => {
    slutUr();
    venter(false);
    opdater();
    bord.gruppe.visible = true;
  };
  function hentModel({ lavHentBord }) {
    slutUr();
    henter = lavHentBord({
      gruppe: bord.gruppe, aktiv: () => fremme && !gammel, vis: frem,
      klæd(p) {
        p.klæd({ ...bord.dele, gryde: gryde.gruppe, låg: gryde.låg, lampe: gryde.lampe, væk: [...bord.dele.væk, ...gryde.væk] });
        ny = p;
        opdater();
      },
    });
    if (fremme && !gammel && henter.åbn()) frem();
  }
  return {
    vis(ja) {
      if (ja === fremme) return;
      fremme = ja;
      if (!ja) {
        slutUr();
        henter?.luk();
        venter(false);
        gammel = false;
        bord.gruppe.visible = false;
        return;
      }
      if (!VIL_HAVE || fejlet || henter?.åbn()) return frem();
      venter(true);
      if (!henter) {
        bjælke.vent('Henter bordet …', () => fremme);
        ur = setTimeout(() => { gammel = true; frem(); }, MODUL_S * 1000);
      }
      import_ ??= import('./bord-blender.js').then(hentModel, (fejl) => {
        console.warn('Bordet fra Blender kunne ikke hentes:', fejl);
        fejlet = true;
        if (fremme) frem();
      });
    },
    klar: () => bord.gruppe.visible, // falsk, mens modellen hentes
    opdater,
    blender: () => (VIL_HAVE ? { på: Boolean(ny), ...ny?.tilstand() } : null), // (til testen og målingen)
  };
}
