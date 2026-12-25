// De fire kasser i Kvantefysik (turen "Pilen på kuglen", trin 5, og laboratoriet): Man gemmer selv en stjerne i en kasse og trykker "Kig".
// Fire lige høje bølger står over kasserne, kigget vender stjernens bølge på hovedet, og bølgerne mødes, så de tre forkerte bliver helt
// flade og stjernens dobbelt så høj. Højderne er kassetrin() i js/data/kvantecomputer.js (Grovers metode med to qubits), ikke en tegning.
// "Mål for tidligt" (kun i laboratoriet) måler, før bølgerne er mødtes: Så er svaret en tilfældig kasse.
// Kassen er fra Blender (billeder/kvante/lav_kasse.py). Bølgerne, stjernen og lyset er i koden, for de følger regnestykket.
import * as THREE from 'three';
import { verden, ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { glød } from '../kosmos/faelles.js';
import { bagt, lavMappe, rummet, former } from '../blender/bagt.js';
import { lavHentModel } from '../blender/hent.js';
import { kassetrin, kig as findKasse, KASSER } from '../data/kvantecomputer.js';

const AFSTAND = 1.36;
const kasseX = (i) => (i - 1.5) * AFSTAND;
const HØJDE = 0.5; // kassens overkant (uden låg), D: dybden, som i lav_kasse.py
const DYBDE = 0.72;
const ÅBEN = -1.95; // lågets vinkel, når det står åbent
const BØLGE_Y = 1.86; // linjen, bølgerne svinger om
const BØLGE_H = 1.02; // så høj er en bølge med højden 1
const GEM_TID = ROLIG ? 0.25 : 0.8;
const TRIN_TID = ROLIG ? [0.5, 0.6, 0.6] : [1.2, 1.4, 1.7]; // s: de tre trin (stilguiden B10)
const ÅBN_TID = ROLIG ? 0.3 : 0.9;
const LYS = { rumlys: [0.10, 0.12, 0.17], bund: [0.03, 0.04, 0.06], loft: 0.9 };
const NAVN = 'kvante-kasse';
const blød = (u) => u * u * (3 - 2 * u);
const klem = (u) => Math.max(0, Math.min(1, u));
const GAMMEL = new URLSearchParams(location.search).has('simpel');

const VERT = 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// Kurven over de fire kasser: en bue for hver, op (blå) eller ned (lilla). uRip er uroen, mens bølgerne mødes.
const FRAG = `
uniform vec4 uHoejde;
uniform float uVis;
uniform float uRip;
uniform float uTid;
varying vec2 vP;
float kurve(float x) {
  float y = 0.0;
  for (int i = 0; i < 4; i++) {
    float d = (x - (float(i) - 1.5) * ${AFSTAND.toFixed(2)}) / ${(AFSTAND * 0.5).toFixed(3)};
    if (abs(d) < 1.0) { float c = cos(1.5708 * d); y += uHoejde[i] * c * c; }
  }
  y += uRip * 0.13 * (sin(x * 7.0 - uTid * 9.0) + sin(x * 7.0 + uTid * 9.0 + 1.0));
  return y * ${BØLGE_H.toFixed(2)};
}
void main() {
  float y = kurve(vP.x);
  float haeld = (kurve(vP.x + 0.01) - y) / 0.01;
  float d = abs(vP.y - y) / sqrt(1.0 + haeld * haeld);
  float inde = step(0.0, vP.y * sign(y)) * step(abs(vP.y), abs(y));
  vec3 c = mix(vec3(0.30, 0.80, 1.25), vec3(1.15, 0.45, 1.25), smoothstep(0.04, -0.04, y));
  float ende = smoothstep(${(AFSTAND * 2).toFixed(2)}, ${(AFSTAND * 2 - 0.35).toFixed(2)}, abs(vP.x));
  float taendt = 0.1 + 0.9 * smoothstep(0.0, 0.16, abs(y) + abs(haeld) * 0.12); // (en flad bølge er slukket)
  vec3 f = c * (exp(-d * d * 2600.0) * 1.05 + exp(-d * 13.0) * 0.26) * taendt;
  f += c * inde * (0.06 + 0.24 * abs(vP.y) / ${BØLGE_H.toFixed(2)});
  f += vec3(0.25, 0.4, 0.6) * exp(-vP.y * vP.y * 9000.0) * 0.5;
  gl_FragColor = vec4(f * uVis * ende, 1.0);
}`;
const STRÅLE_FRAG = `
uniform float uStyrke;
varying vec2 vP;
void main() {
  float x = exp(-vP.x * vP.x * 9.0);
  gl_FragColor = vec4(vec3(0.35, 0.7, 1.1) * x * uStyrke * smoothstep(0.62, 0.3, abs(vP.y)), 1.0);
}`;

function lavStjerne() {
  const form = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.115 : 0.25;
    const a = (i * Math.PI) / 5;
    form[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a));
  }
  const g = new THREE.ExtrudeGeometry(form, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.045, bevelSegments: 2 }).translate(0, 0, -0.025);
  const gruppe = new THREE.Group();
  gruppe.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffc94a, emissive: 0xff9d1e, emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.35 })));
  const skær = glød(new THREE.Color(1.0, 0.72, 0.25), 1.25, 0.5);
  gruppe.add(skær);
  return { gruppe, skær };
}

// rng(): svarenes tilfældige tal. påGem(i): stjernen er lagt i en kasse. aktiv(): er kasserne scenen?
export function lavKasser({ vindue, rng, aktiv, påGem }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  const lys = new THREE.PointLight(0xffb84d, 0, 5, 1.6); // stjernens lys, når kassen springer op
  gruppe.add(lys);
  const kasser = [0, 1, 2, 3].map((i) => {
    const krop = new THREE.Group();
    krop.position.x = kasseX(i);
    const låg = new THREE.Group();
    låg.position.set(0, HØJDE, -DYBDE / 2);
    krop.add(låg);
    gruppe.add(krop);
    const tryk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1), new THREE.MeshBasicMaterial({ visible: false }));
    tryk.position.y = 0.45;
    krop.add(tryk);
    return { krop, låg, tryk, åben: 1 };
  });
  const gulv = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.15, 0.1, 80).scale(1, 1, 0.3), new THREE.MeshStandardMaterial({ color: 0x141b2c, metalness: 0.55, roughness: 0.42 }));
  gulv.position.y = -0.1;
  gruppe.add(gulv);

  // Formerne hentes, første gang kasserne skal bruges. Mangler filen, kommer simple kasser i stedet (js/blender/hent.js)
  let hentning = null;
  const klæd = ({ form, M }) => {
    for (const { krop, låg } of kasser) {
      for (const [navn, hvor] of [['krop', krop], ['krop_beslag', krop], ['laag', låg], ['laag_beslag', låg]]) {
        const f = form(navn);
        const m = new THREE.Mesh(f.geometry, navn.endsWith('beslag') ? M.metal : M.lak);
        m.position.copy(f.position);
        m.scale.copy(f.scale);
        hvor.add(m);
      }
    }
  };
  async function hent() {
    const [form, rum] = await Promise.all([former(lavMappe('kvante'), 'kasse'), rummet()]);
    const lav = (p, slags, glans = 1) => bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, { uLampe: { value: 1 }, uSelv: { value: 0.25 }, uBlod: { value: 0 }, uRumMat: { value: 1.6 }, uRumGlans: { value: glans } }, { navn: NAVN, lys: LYS });
    return { form, M: { lak: lav({ metalness: 0, roughness: 0.28 }, 'lak'), metal: lav({ metalness: 1, roughness: 0.3, color: new THREE.Color(1.0, 1.12, 1.25) }, 'metal', 1.3) } };
  }
  function simple() {
    const lak = new THREE.MeshStandardMaterial({ color: 0x23508a, roughness: 0.4 });
    const guld = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.5, roughness: 0.4 });
    for (const { krop, låg } of kasser) {
      for (const [b, h, d, x, y, z] of [[1, 0.5, 0.05, 0, 0.25, 0.335], [1, 0.5, 0.05, 0, 0.25, -0.335], [0.05, 0.5, 0.62, 0.475, 0.25, 0], [0.05, 0.5, 0.62, -0.475, 0.25, 0], [0.9, 0.04, 0.62, 0, 0.03, 0]]) krop.add(new THREE.Mesh(new THREE.BoxGeometry(b, h, d).translate(x, y, z), lak));
      låg.add(new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.74).translate(0, 0.07, 0.36), lak), new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.04).translate(0, 0.04, 0.75), guld));
    }
  }
  let simpel = false;
  const visNu = () => {
    if (!hentning.klædt() && !simpel) { simpel = true; simple(); }
    if (aktiv()) { gruppe.visible = true; visKnapper(); }
  };
  function åbn() {
    hentning ??= lavHentModel({
      hent, vis: visNu, gruppe, aktiv, tekst: 'Henter kasserne …', navn: 'Kasserne', gammel: GAMMEL,
      klæd: (p) => { if (simpel) for (const { krop, låg } of kasser) { krop.children.filter((m) => m.isMesh && m.material.visible).forEach((m) => m.removeFromParent()); låg.clear(); } simpel = false; klæd(p); },
    });
    if (hentning.åbn()) visNu();
  }

  const uBølge = { uHoejde: { value: new THREE.Vector4(0, 0, 0, 0) }, uVis: { value: 0 }, uRip: { value: 0 }, uTid: { value: 0 } };
  const lavPlan = (b, h, uniforms, fragmentShader) => new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  const bølge = lavPlan(4 * AFSTAND, 2.7, uBølge, FRAG);
  bølge.position.y = BØLGE_Y;
  bølge.renderOrder = 4;
  gruppe.add(bølge);
  // Kigget: Bølgen rammer alle fire kasser samtidig (ikke én ad gangen)
  const uStråle = { uStyrke: { value: 0 } };
  const stråler = kasser.map((_, i) => {
    const s = lavPlan(0.95, 1.25, uStråle, STRÅLE_FRAG);
    s.position.set(kasseX(i), 1.2, 0.1);
    gruppe.add(s);
    return s;
  });
  const stjerne = lavStjerne();
  gruppe.add(stjerne.gruppe);

  let i0 = null; // kassen med stjernen
  let fase = 'tom'; // tom, gemmer, gemt, kigger, åbner, vist
  let t = 0;
  let tidligt = false;
  let fundet = null; // kassen, svaret gav
  let antal = [0, 0]; // kig og rigtige
  const fra = new THREE.Vector3();
  const til = new THREE.Vector3();
  const HVILE = new THREE.Vector3(0, 1.75, 0.35);

  function forfra() {
    i0 = fundet = null;
    fase = 'tom';
    t = 0;
    antal = [0, 0];
    uBølge.uVis.value = uBølge.uRip.value = uStråle.uStyrke.value = 0;
    lys.intensity = 0;
    stjerne.gruppe.position.copy(HVILE);
    stjerne.gruppe.scale.setScalar(1.5);
    kasser.forEach((k) => { k.åben = 1; });
    visKnapper();
  }
  const iGang = () => fase === 'gemmer' || fase === 'kigger' || fase === 'åbner';
  function gem(i) {
    if (iGang() || !gruppe.visible || (fase === 'gemt' && i === i0)) return false;
    fra.copy(stjerne.gruppe.position);
    if (i0 != null && fase !== 'vist') fra.set(kasseX(i0), 0.25, 0);
    i0 = i;
    fundet = null;
    fase = 'gemmer';
    t = 0;
    lyd.spring(true);
    visKnapper();
    påGem(i);
    return true;
  }
  function kig({ forTidligt = false } = {}) {
    if (i0 == null || iGang()) return false;
    tidligt = forTidligt;
    fundet = null;
    fase = 'kigger';
    t = 0;
    return true;
  }

  // Bølgernes højder t sekunder inde i kigget
  const [TRIN1, TRIN2, TRIN3] = [TRIN_TID[0], TRIN_TID[0] + TRIN_TID[1], TRIN_TID[0] + TRIN_TID[1] + TRIN_TID[2]];
  function højder() {
    const [a, b, c] = kassetrin(i0);
    const [x, y, z] = [blød(klem((t / TRIN1) * 1.3)), blød(klem(((t - TRIN1) / TRIN_TID[1] - 0.25) / 0.6)), blød(klem((t - TRIN2) / (TRIN_TID[2] * 0.8)))];
    a.forEach((h, i) => uBølge.uHoejde.value.setComponent(i, h * x + (b[i] - h) * y + (tidligt ? 0 : (c[i] - b[i]) * z)));
    uBølge.uVis.value = Math.min(1, t * 2.5);
    uBølge.uRip.value = ROLIG || tidligt ? 0 : Math.sin(Math.PI * klem((t - TRIN2) / (TRIN_TID[2] * 0.85)));
    uStråle.uStyrke.value = 0.75 * Math.sin(Math.PI * klem((t - TRIN1) / (TRIN_TID[1] * 0.7)));
  }

  function skridt(dt) {
    t += dt;
    const s = stjerne.gruppe;
    if (fase === 'gemmer') {
      const u = blød(klem(t / GEM_TID));
      til.set(kasseX(i0), 0.25, 0);
      s.position.lerpVectors(fra, til, u);
      s.position.y += Math.sin(Math.PI * u) * 0.9;
      s.scale.setScalar(1.5 - 0.6 * u);
      if (t >= GEM_TID) { kasser.forEach((k) => { k.mål = 0; }); }
      if (t >= GEM_TID + 0.45) { fase = 'gemt'; lyd.klik(); }
    } else if (fase === 'kigger') {
      højder();
      if (t < (tidligt ? TRIN2 : TRIN3)) return;
      fundet = findKasse(i0, rng(), { forTidligt: tidligt });
      antal[0]++;
      if (fundet === i0) antal[1]++;
      kasser[fundet].mål = 1;
      fase = 'åbner';
      t = 0;
      lyd.streng(fundet === i0 ? 4 : 1);
    } else if (fase === 'åbner') {
      const u = blød(klem((t - 0.2) / ÅBN_TID));
      if (tidligt) uBølge.uVis.value = 1 - blød(klem(t / 0.7)); // (målingen er sket, så bølgerne er væk)
      if (fundet === i0) {
        s.position.set(kasseX(i0), 0.25 + 1.0 * u, 0.1 + 0.35 * u);
        s.scale.setScalar(0.9 + 0.7 * u);
        lys.position.set(kasseX(i0), 1.0, 0.5);
        lys.intensity = 1.8 * u;
      }
      if (t >= ÅBN_TID + 0.5) { fase = 'vist'; visKnapper(); }
    }
  }

  // ---------- Knapperne under kasserne (også til tastaturet), og et tryk på selve kassen ----------
  const knapper = kasser.map((_, i) => {
    const b = document.createElement('button');
    b.className = 'kvk-kasse';
    b.type = 'button';
    b.hidden = true;
    b.innerHTML = `<b>${i + 1}</b><small>${KASSER.svar[i]}</small>`;
    b.setAttribute('aria-label', KASSER.knap(i));
    b.addEventListener('click', () => gem(i));
    vindue.append(b);
    return b;
  });
  function visKnapper() {
    knapper.forEach((b, i) => {
      b.hidden = !gruppe.visible;
      b.classList.toggle('valgt', i === i0);
      b.classList.toggle('peg', i0 == null);
    });
  }
  const stråle = new THREE.Raycaster();
  let ned = null;
  const lærred = verden.renderer.domElement;
  lærred.addEventListener('pointerdown', (h) => { ned = aktiv() && h.button <= 0 ? { x: h.clientX, y: h.clientY, id: h.pointerId } : null; });
  lærred.addEventListener('pointerup', (h) => {
    if (!ned || h.pointerId !== ned.id || Math.hypot(h.clientX - ned.x, h.clientY - ned.y) > 9 || !aktiv() || !gruppe.visible) return;
    const c = lærred.getBoundingClientRect();
    stråle.setFromCamera({ x: ((h.clientX - c.left) / c.width) * 2 - 1, y: -((h.clientY - c.top) / c.height) * 2 + 1 }, verden.kamera);
    const ramt = stråle.intersectObjects(kasser.map((k) => k.tryk))[0];
    if (ramt) gem(kasser.findIndex((k) => k.tryk === ramt.object));
  });

  const trinNr = () => (fase !== 'kigger' ? (fase === 'åbner' && !tidligt ? 2 : -1) : t < TRIN1 ? 0 : t < TRIN2 ? 1 : 2);
  forfra();
  return {
    gruppe,
    åbn,
    luk() {
      hentning?.luk();
      gruppe.visible = false;
      visKnapper();
    },
    forfra,
    gem,
    kig,
    iGang,
    fase: () => fase,
    gemt: () => i0,
    fundet: () => fundet,
    klar: () => gruppe.visible,
    opdater(dt, tid) {
      for (let rest = dt; rest > 1e-6; rest -= 0.05) skridt(Math.min(0.05, rest));
      if (fase === 'tom' && !ROLIG) stjerne.gruppe.position.y = HVILE.y + 0.06 * Math.sin(tid * 1.8);
      if (!ROLIG) stjerne.gruppe.rotation.y = 0.35 * Math.sin(tid * 1.2);
      stjerne.skær.material.opacity = fase === 'gemt' || fase === 'kigger' ? 0.15 : 0.5;
      uBølge.uTid.value = tid;
      bølge.visible = uBølge.uVis.value > 0.01;
      for (const s of stråler) s.visible = uStråle.uStyrke.value > 0.01;
      kasser.forEach((k, i) => {
        if (fase === 'tom' || (fase === 'gemmer' && t < GEM_TID)) k.mål = 1;
        k.åben += ((k.mål ?? 1) - k.åben) * (1 - Math.exp(-dt * (ROLIG ? 60 : 9)));
        k.låg.rotation.x = ÅBEN * k.åben;
      });
      if (fase !== 'åbner' && fase !== 'vist') lys.intensity *= Math.exp(-dt * 6);
      if (fase === 'gemmer') uBølge.uVis.value *= Math.exp(-dt * 6);
    },
    skilt: () => ({ titel: KASSER.skilt, ekstra: KASSER.trin[trinNr()] ?? '', tal: KASSER.tal(...antal), stille: true }),
    panel: () => KASSER.panel[fase === 'tom' ? 'tom' : fase !== 'vist' ? 'gemt' : !tidligt ? 'fundet' : fundet === i0 ? 'held' : 'tidligt'],
    mærker(ud) {
      const slukkede = !tidligt && (fase === 'åbner' || fase === 'vist');
      return slukkede ? [0, 1, 2, 3].filter((i) => i !== i0).map((i) => [`sluk ${i}`, KASSER.slukket, ud(kasseX(i), BØLGE_Y + 0.05, 0), 'over']) : [];
    },
    // Knapperne følger kasserne på skærmen: stil(i, x, y) i vinduets px
    stilKnapper(px) {
      knapper.forEach((b, i) => {
        if (b.hidden) return;
        const p = px(kasseX(i), -0.16, 0.5);
        b.style.left = `${p.x}px`;
        b.style.top = `${p.y}px`;
      });
    },
    kasse: () => new THREE.Box3(new THREE.Vector3(-3.0, -0.75, -0.6), new THREE.Vector3(3.0, BØLGE_Y + BØLGE_H + 0.1, 0.6)),
    testAdgang: () => ({ fase: () => fase, gemt: () => i0, fundet: () => fundet, antal: () => [...antal], højder: () => uBølge.uHoejde.value.toArray(), klædt: () => Boolean(hentning?.klædt()), gem, kig, trin: trinNr }),
  };
}
