// Trin 3 og det sidste billede i gåden om tyngdekraften (js/gaader/tyngdekraft.js): natten i Wien. Laves første gang, man
// kommer til trinet. En kælder med et vindue oppe ved gaden. En stang med to guldkugler hænger i en tynd tråd, og en tredje
// guldkugle kører frem og tilbage ved den ene. En lysstråle rammer et lille spejl på stangen og laver en lysplet på væggen.
// Dag: byen ryster forsøget, og pletten hopper. "Vent til natten": gaden er tom, sneen falder, og pletten følger guldkuglen.
// "Diamanterne": to små, stiplede krystaller med to stiplede veje hver (et forslag, ikke bygget).
// Noget, man selv finder: Man kan selv trække i den tredje guldkugle.
//
// Rummet er bygget i scenens enheder og vippet lidt mod os (VIP), så man ser ned på bordet. Gaden er rigtige ting bag et
// hul i væggen. Snyd: Alt er tegnet. I forsøget var kuglerne 2 mm, og svingningen blev regnet frem af 350 timers måling.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { blødTekstur, prikTekstur, glød, skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { læsetid, gådeMed } from '../data/gaader.js';
import { stiplet } from './streg.js';
import { lavToning } from './tyngdekraft-sandkorn.js';

const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };
const bland = (a, b, f) => a + (b - a) * f;
const VIP = 0.3;
const VÆG_Z = -4.6;
const VINDUE = { x: 5.0, y: 3.7, b: 6.4, h: 2.7 }; // midten og målene på væggen
const SKALA = { x0: -8.2, x1: 0.2, y: 4.1 }; // skalaen på væggen, hvor pletten er
const BORD_Y = -3.5;
const STANG_Y = -0.75, STANG_L = 2.7, KUGLE = 0.56; // stangens højde, halve længde og kuglernes radius
const TÆT = 1.42, FJERN = 3.3; // afstanden mellem midten af de to guldkugler
const OMGANG = 6.4; // sekunder for den tredje kugle frem og tilbage
const NAT_TID = 2.6;
const SPORVOGN = { hver: 17, først: 5.5, varer: 6 }; // sekunder

const mat = (farve, ru = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color: farve, roughness: ru, metalness: metal });
const kasse = (b, h, d, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, d), m); k.position.set(x, y, z); return k; };

// Murstenene: ét lærred på 512 × 512
function murTekstur() {
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  let f = 19;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#4a4038';
  g.fillRect(0, 0, S, S);
  const H = 32, B = 85.33;
  for (let r = 0; r < 16; r++) for (let i = -1; i < 7; i++) {
    const x = i * B + (r % 2 ? B / 2 : 0), l = 96 + tal() * 34;
    g.fillStyle = `rgb(${l + 14 + tal() * 12},${l * 0.86},${l * 0.74})`;
    g.beginPath();
    g.roundRect(x + 2, r * H + 2, B - 4, H - 4, 4);
    g.fill();
    for (let n = 0; n < 7; n++) { g.fillStyle = `rgba(${tal() < 0.5 ? '20,14,10' : '210,190,170'},${tal() * 0.13})`; g.fillRect(x + 4 + tal() * (B - 26), r * H + 4 + tal() * (H - 12), 4 + tal() * 18, 2 + tal() * 5); }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function lavWien(gruppe, { T, linje, knapper, ROLIG, lille }) {
  const g = new THREE.Group();
  gruppe.add(g);
  const rum = new THREE.Group();
  rum.rotation.x = VIP;
  rum.position.y = -0.4;
  g.add(rum);
  const k = lille ? 1.3 : 0.8;

  // ---------- Lyset: om dagen fra vinduet, om natten fra en lampe på bordet ----------
  const dagslys = new THREE.PointLight(0xbcd4ff, 0, 0, 0);
  dagslys.position.set(4.5, 5, 1);
  const lampe = new THREE.PointLight(0xffb45e, 0, 0, 0);
  lampe.position.set(-6.4, 0.6, 1.6);
  rum.add(dagslys, lampe);

  // ---------- Væggen med hullet til vinduet ----------
  const form = new THREE.Shape();
  form.moveTo(-40, -30).lineTo(40, -30).lineTo(40, 30).lineTo(-40, 30).closePath();
  const hul = new THREE.Path();
  const [vx0, vx1, vy0, vy1] = [VINDUE.x - VINDUE.b / 2, VINDUE.x + VINDUE.b / 2, VINDUE.y - VINDUE.h / 2, VINDUE.y + VINDUE.h / 2];
  hul.moveTo(vx0, vy0).lineTo(vx0, vy1 - 0.7).quadraticCurveTo(VINDUE.x, vy1 + 0.7, vx1, vy1 - 0.7).lineTo(vx1, vy0).closePath();
  form.holes.push(hul);
  // Lyset på væggen regnes i shaderen (lampen, vinduet og mørket i hjørnerne), så det er blødt og koster ingen lamper
  const vægU = { uNat: { value: 0 }, uMur: { value: murTekstur() }, uPlet: { value: 0 } };
  const væg = new THREE.Mesh(new THREE.ShapeGeometry(form, 24), new THREE.ShaderMaterial({
    uniforms: vægU,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uNat, uPlet; uniform sampler2D uMur; varying vec2 vP;
      void main() {
        vec3 mur = texture2D(uMur, vP / 9.0).rgb;
        float vin = exp(-dot((vP - vec2(${VINDUE.x.toFixed(1)}, 2.6)) / vec2(7.0, 5.0), (vP - vec2(${VINDUE.x.toFixed(1)}, 2.6)) / vec2(7.0, 5.0)));
        float lam = exp(-dot((vP - vec2(-6.4, -0.6)) / vec2(5.6, 4.4), (vP - vec2(-6.4, -0.6)) / vec2(5.6, 4.4)));
        vec3 dag = vec3(0.30, 0.34, 0.42) * (0.34 + 0.8 * vin) + vec3(0.30, 0.17, 0.07) * lam * 0.7;
        vec3 nat = vec3(0.045, 0.06, 0.11) * (0.6 + 1.6 * vin) + vec3(0.46, 0.23, 0.08) * lam;
        vec3 c = mur * mix(dag, nat, uNat);
        c += mur * vec3(0.12, 0.55, 0.28) * exp(-dot((vP - vec2(uPlet, ${SKALA.y.toFixed(1)})) * 0.8, (vP - vec2(uPlet, ${SKALA.y.toFixed(1)})) * 0.8)) * mix(0.35, 0.6, uNat);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  væg.position.z = VÆG_Z;
  rum.add(væg);
  // Karmen, sprossen og sålbænken
  const træ = mat(0x5b5348, 0.8);
  const karm = new THREE.Group();
  karm.add(kasse(0.12, VINDUE.h + 0.1, 0.14, træ, VINDUE.x, VINDUE.y, VÆG_Z), kasse(VINDUE.b, 0.12, 0.14, træ, VINDUE.x, VINDUE.y + 0.25, VÆG_Z), kasse(VINDUE.b + 0.7, 0.24, 0.8, mat(0x7b746a, 0.9), VINDUE.x, vy0 - 0.12, VÆG_Z + 0.3));
  rum.add(karm);

  const gade = lavGade(rum, ROLIG);

  // ---------- Skalaen på væggen og lyspletten ----------
  const sk = [];
  for (let i = 0; i <= 20; i++) sk.push(kasse(i % 5 ? 0.04 : 0.08, i % 5 ? 0.3 : 0.55, 0.03, null, bland(SKALA.x0, SKALA.x1, i / 20), SKALA.y - 0.62 + (i % 5 ? 0.15 : 0.27), VÆG_Z + 0.08));
  const papir = kasse(SKALA.x1 - SKALA.x0 + 0.8, 1.5, 0.05, new THREE.MeshBasicMaterial({ color: 0x4e4a40 }), (SKALA.x0 + SKALA.x1) / 2, SKALA.y - 0.02, VÆG_Z + 0.03);
  const strek = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x15130f }), sk.length);
  const m4 = new THREE.Matrix4();
  sk.forEach((s, i) => { const p = s.geometry.parameters; strek.setMatrixAt(i, m4.makeScale(p.width, p.height, p.depth).setPosition(s.position)); s.geometry.dispose(); });
  rum.add(papir, strek);
  const LYS = new THREE.Color(0.35, 1.35, 0.62);
  const plet = glød(LYS, 1.0, 1), kerne = glød(new THREE.Color(1.1, 1.5, 1.15), 0.42, 1);
  plet.renderOrder = kerne.renderOrder = 6;
  rum.add(plet, kerne);

  // ---------- Bordet ----------
  const plade = kasse(19, 0.7, 7.2, mat(0x4d525c, 0.55, 0.3), 0, BORD_Y - 0.35, -0.4);
  const fod = [-7.6, 7.6].map((x) => kasse(1.4, 8, 3.6, mat(0x14161b, 0.95), x, BORD_Y - 4.6, -0.8));
  const gulv = new THREE.Mesh(new THREE.PlaneGeometry(80, 40).rotateX(-Math.PI / 2), mat(0x1b1d22, 0.95));
  gulv.position.set(0, -11, 6);
  rum.add(plade, ...fod, gulv);
  const skyggeMat = new THREE.MeshBasicMaterial({ map: blødTekstur(), color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false });
  const skygge = (b, d, x, z) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(b, d).rotateX(-Math.PI / 2), skyggeMat); s.position.set(x, BORD_Y + 0.02, z); s.renderOrder = 2; rum.add(s); return s; };

  // ---------- Stangen i tråden ----------
  const stål = mat(0x8a93a2, 0.35, 0.85), guld = new THREE.MeshStandardMaterial({ color: 0xb8842c, metalness: 0.92, roughness: 0.3, envMapIntensity: 1.2 });
  const forsøg = new THREE.Group();
  rum.add(forsøg);
  const X0 = 0.6, Z0 = -0.6; // tråden
  const stativ = [kasse(0.22, 7.6, 0.22, stål, X0 - 4.4, BORD_Y + 3.8, Z0 - 1.4), kasse(4.9, 0.18, 0.18, stål, X0 - 2.0, BORD_Y + 7.5, Z0 - 0.7), kasse(1.5, 0.2, 1.2, stål, X0 - 4.4, BORD_Y + 0.1, Z0 - 1.4)];
  stativ[1].rotation.y = -0.28;
  const tråd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, BORD_Y + 7.5 - STANG_Y, 6), new THREE.MeshBasicMaterial({ color: 0x8f98a8 }));
  tråd.position.set(X0, (BORD_Y + 7.5 + STANG_Y) / 2, Z0);
  forsøg.add(...stativ, tråd);
  const stang = new THREE.Group();
  stang.position.set(X0, STANG_Y, Z0);
  const rør = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, STANG_L * 2, 12).rotateZ(Math.PI / 2), stål);
  const N = LAV_KVALITET ? 28 : 44;
  const kugleGeo = new THREE.SphereGeometry(KUGLE, N, N);
  const k1 = new THREE.Mesh(kugleGeo, guld), k2 = new THREE.Mesh(kugleGeo, guld);
  k1.position.x = STANG_L; k2.position.x = -STANG_L;
  const spejl = kasse(0.62, 0.62, 0.08, new THREE.MeshStandardMaterial({ color: 0xaebccc, metalness: 1, roughness: 0.05, envMapIntensity: 1.6 }), 0, 0.02, 0.09);
  stang.add(rør, k1, k2, spejl);
  forsøg.add(stang);
  // Den tredje guldkugle på en arm, der kører frem og tilbage foran den højre kugle
  const vogn = new THREE.Group();
  const k3 = new THREE.Mesh(kugleGeo, guld);
  const arm = kasse(0.14, STANG_Y - BORD_Y - 0.2, 0.14, stål, 0, (BORD_Y - STANG_Y) / 2, 0);
  vogn.add(k3, arm, kasse(0.9, 0.24, 0.7, mat(0x3a4050, 0.5, 0.4), 0, BORD_Y - STANG_Y + 0.17, 0));
  forsøg.add(vogn, kasse(0.3, 0.06, 4.4, stål, X0 + STANG_L, BORD_Y + 0.03, Z0 + 2.4));
  const skygger = [skygge(2.2, 1.6, X0 + STANG_L, Z0), skygge(2.2, 1.6, X0 - STANG_L, Z0), skygge(2.4, 1.8, X0 + STANG_L, Z0 + 2)];
  // Laseren og de to stråler
  const LAS = new THREE.Vector3(-6.2, BORD_Y + 0.75, 1.9), SPE = new THREE.Vector3(X0, STANG_Y + 0.02, Z0 + 0.14);
  const laser = new THREE.Group();
  laser.position.copy(LAS);
  laser.add(kasse(0.6, 0.6, 1.8, mat(0x2b3140, 0.5, 0.3), 0, 0, 0.9), kasse(0.3, 0.45, 0.3, stål, 0, -0.5, 0.9));
  laser.lookAt(new THREE.Vector3());
  const stråle = () => { const s = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.85, 0.36), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 5; rum.add(s); return s; };
  const s1 = stråle(), s2 = stråle();
  const OP = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), pletP = new THREE.Vector3();
  const læg = (s, a, b) => { d.copy(b).sub(a); const l = d.length(); s.position.copy(a).addScaledVector(d, 0.5); s.scale.set(0.035, l, 0.035); s.quaternion.setFromUnitVectors(OP, d.divideScalar(l)); };
  læg(s1, LAS, SPE);
  {
    d.copy(LAS).sub(SPE).normalize(); // laseren peger mod spejlet (den lange side ligger bag strålens start)
    laser.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
    rum.add(laser);
  }
  // Lampen på bordet
  const skærm = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.8, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x3d5a4a, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x6b3a10, emissiveIntensity: 0.8 }));
  skærm.position.set(-7.6, BORD_Y + 2.6, -1.6);
  const pære = glød(new THREE.Color(1.0, 0.68, 0.32), 3.4, 0.6);
  pære.position.set(-7.6, BORD_Y + 2.2, -1.4);
  rum.add(skærm, pære, kasse(0.1, 2.5, 0.1, stål, -7.6, BORD_Y + 1.25, -1.6), kasse(1.0, 0.12, 1.0, stål, -7.6, BORD_Y + 0.06, -1.6));
  // Navnene
  const navnG = lavSkilt(T.navne.guldkugle, '#f0cf8a', k), navnP = lavSkilt(T.navne.plet, '#a9e8bf', k);
  for (const n of [navnG, navnP]) { n.renderOrder = 9; n.material.depthTest = false; g.add(n); }

  const diamanter = lavDiamanter(g, T, k);

  // ---------- Det, der sker ----------
  let nat = 0, natMål = 0; // 0 = dag, 1 = nat
  let visning = 'guld'; // guld eller diamant
  let dia = 0;
  let t = 0; // sekunder i trinet
  let slut = false;
  let nu = null; // linjen, der venter
  let ur = 0; // den tredje kugles tid
  let afst = FJERN;
  let hånd = null; // { til, slip } når man selv trækker
  let uro = 0, signal = 0; // rystelserne og guldkuglens træk (0-1)
  let vinkel = 0;
  let nævnt = false; // sporvognens linje
  const næsteLinje = (tekst, om) => { nu = { tekst, om }; };

  function visKnapper() {
    if (slut) knapper([]);
    else if (!natMål) knapper([{ tekst: T.knapNat, id: 'nat', gør: tilNat }]);
    else knapper([{ tekst: T.knapGuld, id: 'guld', aktiv: visning === 'guld', gør: () => vælg('guld') }, { tekst: T.knapDiamant, id: 'diamant', aktiv: visning === 'diamant', gør: () => vælg('diamant') }]);
  }
  function tilNat() {
    lyd.klik();
    natMål = 1;
    if (ROLIG) nat = 1;
    nu = null;
    linje(T.nat);
    visKnapper();
  }
  function vælg(v) {
    if (v === visning) return;
    lyd.klik();
    visning = v;
    nu = null;
    linje(v === 'guld' ? T.nat : T.diamanter);
    visKnapper();
  }
  function trin(sidste, skifter) {
    slut = sidste;
    if (sidste) { // det sidste billede: natten med lyspletten, der svinger
      visning = 'guld';
      natMål = 1;
      if (skifter && ROLIG) nat = 1;
      nu = null;
      linje(`Sig det til en ven: ${gådeMed('tyngdekraft').ven}`);
    } else if (skifter) {
      t = 0;
      nævnt = false;
      linje(natMål ? (visning === 'guld' ? T.nat : T.diamanter) : T.dag);
    }
    visKnapper();
  }

  function opdater(dt, tid) {
    t += dt;
    if (nu && (nu.om -= dt) <= 0) { const { tekst } = nu; nu = null; linje(tekst); }
    nat = natMål > nat ? Math.min(1, nat + dt / NAT_TID) : nat;
    const n = blød(nat);
    // Sporvognen: første gang, når man har læst linjen, og så med mellemrum
    const s = t - SPORVOGN.først, vogntid = s < 0 ? -1 : s % SPORVOGN.hver;
    const forbi = !natMål && vogntid >= 0 && vogntid < SPORVOGN.varer ? vogntid / SPORVOGN.varer : -1;
    if (forbi > 0.25 && !nævnt && !nu) { nævnt = true; linje(T.sporvogn); }
    gade.opdater(dt, tid, { nat: n, forbi });

    // Den tredje kugle kører selv, eller man trækker i den
    if (hånd) {
      afst += (hånd.til - afst) * (1 - Math.exp(-dt * 12));
      if (hånd.slip != null && (hånd.slip -= dt) <= 0) { ur = (OMGANG / (Math.PI * 2)) * Math.acos(THREE.MathUtils.clamp((2 * (afst - TÆT)) / (FJERN - TÆT) - 1, -1, 1)); hånd = null; }
    } else {
      ur += dt;
      afst = TÆT + (FJERN - TÆT) * (0.5 + 0.5 * Math.cos((ur / OMGANG) * Math.PI * 2));
    }
    // Trækket vokser, når kuglen kommer tæt på (afstanden i anden), og stangen følger blødt efter
    const F = (1 / afst ** 2 - 1 / FJERN ** 2) / (1 / TÆT ** 2 - 1 / FJERN ** 2);
    signal += (F - signal) * (1 - Math.exp(-dt * 3.2));
    // Rystelserne: gaden om dagen, næsten intet om natten. Med "Reducer bevægelse" flytter pletten sig langsomt
    const st = forbi >= 0 ? Math.sin(Math.PI * forbi) : 0;
    const v = ROLIG ? 0.12 : 1;
    uro = (Math.sin(tid * 7.3 * v) * 0.5 + Math.sin(tid * 11.9 * v + 1.3) * 0.36 + Math.sin(tid * 3.1 * v + 0.4) * 0.62 + Math.sin(tid * 19.7 * v) * 0.18) * (0.62 + 0.5 * st) * (1 - n * 0.985) + st * 0.35 * (1 - n);
    vinkel = signal * 0.42 + uro * 0.5;
    const px = bland(SKALA.x0 + 1.2, SKALA.x1 - 1.0, THREE.MathUtils.clamp(0.16 + vinkel * 1.55, 0.02, 0.98));

    stang.rotation.y = -(signal * 0.13 + uro * 0.09); // (den højre kugle går mod den tredje, som er foran)
    if (!ROLIG) { const ryst = (1 - n) * (0.35 + st) * 0.012; rum.position.x = Math.sin(tid * 41) * ryst; rum.position.y = -0.4 + Math.sin(tid * 37) * ryst; }
    vogn.position.set(X0 + STANG_L, STANG_Y, Z0 + afst);
    skygger[2].position.z = Z0 + afst;
    pletP.set(px, SKALA.y, VÆG_Z + 0.12);
    plet.position.copy(pletP);
    kerne.position.copy(pletP);
    vægU.uPlet.value = px;
    læg(s2, SPE, pletP);
    vægU.uNat.value = n;
    dagslys.intensity = bland(1.5, 0.12, n);
    lampe.intensity = bland(0.5, 1.7, n);
    pære.material.opacity = bland(0.35, 0.6, n);

    // Diamanterne kommer frem foran rummet, som toner ned
    dia = visning === 'diamant' ? Math.min(1, dia + dt / (ROLIG ? 0.4 : 0.7)) : Math.max(0, dia - dt / 0.5);
    diamanter.opdater(tid, blød(dia), ROLIG);
    rum.localToWorld(d.copy(vogn.position)); // (skiltene står i billedets plan)
    navnG.position.set(d.x + 0.2, d.y - KUGLE - k * 0.75, 3.2);
    navnP.position.set(-3.5, 5.55, 0);
    navnG.material.opacity = navnP.material.opacity = 1 - blød(dia * 2);
  }

  return {
    g, trin, opdater,
    // Man kan selv føre den tredje kugle frem og tilbage
    ned: (p) => { if (visning !== 'guld') return false; hånd = { til: afst, y: p.y, fra: afst, slip: null }; return true; },
    træk: (p) => { if (hånd) hånd.til = THREE.MathUtils.clamp(hånd.fra - (p.y - hånd.y) / Math.sin(VIP) * 0.55, TÆT, FJERN); },
    op: () => { if (hånd) hånd.slip = 2.5; },
    test: () => ({ nat, visning, slut, plet: pletP.x, træk: signal, afstand: afst, uro, sporvogn: gade.sporvogn(), diamanter: diamanter.test(), hånd: Boolean(hånd) }),
    fjern: () => vægU.uMur.value.dispose(),
  };
}

// ---------- Gaden uden for vinduet ----------
// Vi ser den nede fra kælderen: ben, hjul og den nederste del af en sporvogn. Husene overfor med lys i vinduerne og en
// snor med lys (juleferien), og om natten falder sneen
function lavGade(rum, ROLIG) {
  const g = new THREE.Group();
  g.position.set(VINDUE.x, VINDUE.y - VINDUE.h / 2, VÆG_Z - 1.5); // fortovet er lige ved kanten af vinduet
  rum.add(g);
  const u = { uNat: { value: 0 } };
  const bag = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uNat; varying vec2 vP;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      void main() {
        vec2 p = vP + vec2(0.0, 5.0);
        vec3 dag = mix(vec3(0.42, 0.46, 0.50), vec3(0.52, 0.60, 0.72), smoothstep(0.0, 6.0, p.y)), nat = vec3(0.012, 0.020, 0.052);
        // Huset overfor med vinduer
        vec2 c = floor(p / vec2(1.5, 2.2)), f = fract(p / vec2(1.5, 2.2));
        float rude = smoothstep(0.22, 0.26, f.x) * smoothstep(0.78, 0.74, f.x) * smoothstep(0.24, 0.28, f.y) * smoothstep(0.86, 0.82, f.y) * step(1.6, p.y);
        float taendt = step(0.52, h(c));
        dag *= 1.0 - 0.45 * rude;
        nat = mix(nat, taendt > 0.5 ? vec3(0.62, 0.36, 0.13) : vec3(0.02, 0.03, 0.06), rude);
        // Vejen og fortovet
        float vej = 1.0 - smoothstep(0.55, 0.65, p.y);
        dag = mix(dag, vec3(0.20, 0.21, 0.23), vej); nat = mix(nat, vec3(0.075, 0.10, 0.17), vej); // (sne på vejen)
        nat += vec3(0.30, 0.19, 0.08) * vej * exp(-pow((vP.x - 2.6) / 2.6, 2.0)); // (lygtens lys på sneen)
        gl_FragColor = vec4(mix(dag, nat, uNat), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  bag.position.set(0, 4.6, -5);
  g.add(bag);
  // Det, der bevæger sig, er mørkt mod lyset
  const grå = new THREE.MeshBasicMaterial({ color: 0x20242e }), sort = new THREE.MeshBasicMaterial({ color: 0x0c0e13 }), rude = new THREE.MeshBasicMaterial({ color: 0x5d7288 });
  const hjulGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.3, 20).rotateX(Math.PI / 2);
  const hjul = (x, y, z, s = 1) => { const h = new THREE.Mesh(hjulGeo, sort); h.position.set(x, y, z); h.scale.setScalar(s); return h; };
  const bil = (farve) => { const b = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: farve }); b.add(kasse(4.6, 0.95, 1.2, m, 0, 0.95, 0), kasse(2.6, 0.9, 1.1, rude, -0.2, 1.8, 0), hjul(-1.4, 0.46, 0.6), hjul(1.4, 0.46, 0.6)); return b; };
  const biler = [bil(0x33506e), bil(0x55585f)];
  biler.forEach((b, i) => { b.position.z = -1.9 - i * 0.2; g.add(b); });
  // Sporvognen: rød og hvid som i Wien
  const tog = new THREE.Group();
  tog.add(kasse(13, 1.5, 1.4, new THREE.MeshBasicMaterial({ color: 0x651c1c }), 0, 1.25, 0), kasse(13, 0.18, 1.42, new THREE.MeshBasicMaterial({ color: 0xa9a49a }), 0, 2.05, 0), kasse(13, 1.9, 1.3, new THREE.MeshBasicMaterial({ color: 0x8e8a80 }), 0, 3.0, 0));
  for (let i = -4; i <= 4; i++) tog.add(kasse(1.05, 1.3, 1.36, rude, i * 1.4, 3.05, 0));
  for (const x of [-5, -3.6, 3.6, 5]) tog.add(hjul(x, 0.4, 0.62, 0.85));
  tog.position.z = -3.2;
  g.add(tog);
  // Folk på fortovet: kun benene kan ses
  const benGeo = new THREE.BoxGeometry(0.26, 2.0, 0.24).translate(0, -1.0, 0), skoGeo = new THREE.BoxGeometry(0.5, 0.18, 0.26).translate(0.1, -2.02, 0);
  const folk = [[0x2b3246, 1.0, 1.25, 0], [0x4a3b33, -1.0, 1.0, 0.45], [0x27333a, 1.0, 1.5, 0.75]].map(([farve, vej, fart, start]) => {
    const p = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: farve });
    const ben = [0, 1].map((i) => { const b = new THREE.Group(); b.add(new THREE.Mesh(benGeo, m), new THREE.Mesh(skoGeo, sort)); b.position.set(0, 2.12, i * 0.2); p.add(b); return b; });
    p.add(kasse(0.95, 2.4, 0.5, m, 0, 3.1, 0.1));
    p.scale.x = vej;
    p.position.z = -0.5;
    g.add(p);
    return { p, ben, vej, fart, x: start * 14 - 7 };
  });
  // Snoren med lys og gadelygten
  const snor = [];
  for (let i = 0; i < 11; i++) { const x = -5 + i, s = glød(new THREE.Color(1.0, 0.7, 0.3), 0.7, 0); s.position.set(x, 2.25 - 0.4 * Math.sin(((i + 0.5) / 11) * Math.PI * 3) ** 2, -1.4); g.add(s); snor.push(s); }
  const lygte = glød(new THREE.Color(1.0, 0.72, 0.4), 5, 0);
  lygte.position.set(2.6, 3.2, -4);
  g.add(lygte);
  // Sneen
  const A = LAV_KVALITET ? 80 : 220;
  const pos = new Float32Array(A * 3), fald = new Float32Array(A);
  let f = 7;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < A; i++) { pos.set([tal() * 11 - 5.5, tal() * 5, -0.2 - tal() * 4], i * 3); fald[i] = 0.35 + tal() * 0.45; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sne = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.2, map: prikTekstur(), color: 0xb9c6dc, transparent: true, opacity: 0, depthWrite: false }));
  sne.frustumCulled = false;
  g.add(sne);
  // Sne på gaden lige uden for ruden
  const drive = kasse(VINDUE.b + 1, 0.34, 0.7, new THREE.MeshBasicMaterial({ color: 0x4a5876, transparent: true, opacity: 0 }), 0, 0.05, 0.6);
  g.add(drive);

  let vis = -1;
  return {
    opdater(dt, tid, { nat, forbi }) {
      vis = forbi;
      u.uNat.value = nat;
      const dag = nat < 0.6;
      const v = ROLIG ? 0 : 1;
      biler.forEach((b, i) => { b.visible = dag && !ROLIG; const s = ((tid * (0.13 + i * 0.05) + i * 0.5) % 1) * 30 - 15; b.position.x = i ? -s : s; });
      tog.visible = dag && forbi >= 0;
      if (tog.visible) tog.position.x = ROLIG ? 0 : bland(-13, 13, forbi); // (med "Reducer bevægelse" holder den bare for vinduet)
      for (const p of folk) {
        p.p.visible = dag;
        p.x += dt * p.fart * p.vej * v;
        if (Math.abs(p.x) > 8) p.x = -Math.sign(p.vej) * 8;
        p.p.position.x = p.x;
        p.ben.forEach((b, i) => { b.rotation.z = v ? Math.sin(tid * 4.2 * p.fart + i * Math.PI) * 0.42 : (i ? 0.15 : -0.15); });
      }
      const lys = blød((nat - 0.4) / 0.6);
      sne.visible = drive.visible = lys > 0.01;
      sne.material.opacity = 0.9 * lys;
      drive.material.opacity = lys;
      snor.forEach((s, i) => { s.material.opacity = lys * (ROLIG ? 0.7 : 0.6 + 0.3 * Math.sin(tid * 1.7 + i * 2.1)); s.visible = lys > 0.01; });
      lygte.material.opacity = 0.3 * lys;
      if (sne.visible && !ROLIG) {
        for (let i = 0; i < A; i++) { pos[i * 3 + 1] -= fald[i] * dt; pos[i * 3] += Math.sin(tid * 0.8 + i) * 0.12 * dt; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] += 5; }
        geo.attributes.position.needsUpdate = true;
      }
    },
    sporvogn: () => vis >= 0,
  };
}

// ---------- Diamanterne (et forslag) ----------
// To små, stiplede krystaller, der hver har to stiplede veje, og en stiplet linje mellem dem
function lavDiamanter(gruppe, T, k) {
  const g = new THREE.Group();
  gruppe.add(g);
  const mørke = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ color: 0x03050c, transparent: true, opacity: 0.86, depthTest: false, depthWrite: false }));
  mørke.renderOrder = 20;
  mørke.position.z = 3;
  g.add(mørke);
  const VX = [-3.3, 3.3], Y0 = 4.6, Y1 = -4.0, UD = 1.75;
  const x = (y) => UD * blød((Math.min(Y0 - y, y - Y1) - 0.8) / 2.2); // hvor langt de to veje er fra midten
  const over = (o, n = 21) => { o.renderOrder = n; o.traverse?.((q) => { q.renderOrder = n; }); return o; };
  const krystaller = [];
  for (const vx of VX) {
    for (const s of [-1, 1]) g.add(over(stiplet(Array.from({ length: 41 }, (_, i) => { const y = bland(Y0, Y1, i / 40); return [vx + s * x(y), y, 3.1]; }), { bredde: 1.3, streg: 0.22, mellem: 0.2 })));
    for (const s of [-1, 1]) {
      const b = 0.62, top = 0.42, d = new THREE.Group();
      const omrids = [[-b, 0.12], [-b * 0.55, top], [b * 0.55, top], [b, 0.12], [0, -0.72], [-b, 0.12]].map(([a, c]) => [a, c, 0]);
      const ind = [[-b, 0.12], [b, 0.12]].map(([a, c]) => [a, c, 0]), v = [[-b * 0.28, 0.12], [0, -0.72], [b * 0.28, 0.12]].map(([a, c]) => [a, c, 0]);
      for (const p of [omrids, ind, v]) d.add(stiplet(p, { bredde: 1.6, streg: 0.13, mellem: 0.08 }));
      over(d, 22);
      g.add(d);
      krystaller.push({ d, vx, s });
    }
  }
  // Tyngdekraften imellem dem
  const mellem = over(stiplet([[-0.95, 0, 3.1], [0.95, 0, 3.1]], { bredde: 2.4, streg: 0.2, mellem: 0.16 }));
  g.add(mellem);
  const navn = lavSkilt(T.navne.tyngde, '#cdd8ee', k);
  navn.position.set(0, 0.35 + k * 0.45, 3.2);
  navn.renderOrder = 23;
  navn.material.depthTest = false;
  g.add(navn);
  g.traverse((o) => { if (o.material) o.material.depthTest = false; });
  g.traverse((o) => { if (o.isLine2) o.material.opacity = 0.7; }); // (hvidt, der ligger tæt, gløder)
  const sæt = lavToning(g);
  let alfa = 0;
  return {
    opdater(tid, a, ROLIG) {
      alfa = a;
      sæt(a);
      if (!g.visible) return;
      const f = ROLIG ? 0.5 : (tid % 9) / 9; // de falder ad de to veje og samles igen
      const y = bland(Y0 - 0.2, Y1 + 0.4, f), t = ROLIG ? 1 : blød(f / 0.08) * (1 - blød((f - 0.92) / 0.08));
      for (const c of krystaller) {
        c.d.position.set(c.vx + c.s * x(y), y, 3.2);
        for (const l of c.d.children) l.material.opacity = a * t * 0.65;
      }
      const nær = blød((x(y) - UD * 0.6) / (UD * 0.4));
      mellem.material.opacity = a * nær;
      mellem.position.y = y;
      navn.position.y = y + 0.35 + k * 0.45;
      navn.material.opacity = a * nær;
    },
    test: () => ({ alfa, stiplet: krystaller.every((c) => c.d.children.every((l) => l.material.dashed)) && mellem.material.dashed, antal: krystaller.length }),
  };
}
