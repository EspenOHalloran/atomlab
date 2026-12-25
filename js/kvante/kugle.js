// Tegningen af qubitten i Kvantefysik (forløb 4, js/kvante-kugle.js): en glaskugle med en pil, 0 i toppen og 1 i bunden,
// ringen hele vejen rundt på midten og to glasrør, som svarene falder ned i. Kuglen er et kort over qubitten, ikke en ting.
// Alt er lavet i koden (docs/drejebog-kvantecomputer.md afsnit 6): Pilen drejer hele tiden, og glas alene egner sig ikke til
// Blender. Kuglens akser (x, y, z i js/data/kvantecomputer.js) er her (x, z, -y) i gruppen "rum": op er stadig op.
import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { glød, blødTekstur } from '../kosmos/faelles.js';
import { RØR_PLADS } from '../data/kvantecomputer.js';

export const R = 1.2; // kuglens radius
export const MIDT_Y = 1.86;
const RØR_X = 2.12;
const RØR_R = 0.21;
const RØR_BUND = 0.14;
const RØR_TOP = 2.05;
const SVAR_R = 0.092;
const SPOR = LAV_KVALITET ? 40 : 72; // prikker i sporet efter pilens spids
const SPOR_TID = 1.1; // s, før sporet er væk
const FALD_TID = 0.75; // s fra kuglens pol og ned i røret
export const SVAR_FARVE = [[0.35, 0.95, 1.35], [1.2, 0.5, 1.35]]; // 0: turkis, 1: lilla (gul er spørgsmål, rød er fare)

const GLAS_VERT = `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-p.xyz);
  gl_Position = projectionMatrix * p;
}`;
// Glasset: kanten lyser (man ser mest glas dér), og et højlys oppe til venstre. uPuls er skæret fra en måling.
const GLAS_FRAG = `
uniform vec3 uFarve;
uniform vec3 uSvar;
uniform float uPuls;
uniform float uStyrke;
uniform float uHoejlys;
varying vec3 vN;
varying vec3 vV;
void main() {
  float kant = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float rand = pow(kant, 3.2);
  float hoej = pow(max(0.0, dot(normalize(vN), normalize(vec3(-0.5, 0.72, 0.5)))), 60.0) * uHoejlys;
  vec3 f = uFarve * (rand * 0.55 + 0.012) * uStyrke + vec3(0.75, 0.9, 1.0) * hoej + uSvar * uPuls * (rand * 0.6 + 0.035);
  gl_FragColor = vec4(f, 1.0);
}`;
const lavGlas = (styrke, højlys = 0) => new THREE.ShaderMaterial({
  vertexShader: GLAS_VERT, fragmentShader: GLAS_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uFarve: { value: new THREE.Color(0.35, 0.68, 1.0) }, uSvar: { value: new THREE.Color(0, 0, 0) }, uPuls: { value: 0 }, uStyrke: { value: styrke }, uHoejlys: { value: højlys } },
});

// rør: false er kun kuglen med pilen (de to qubits i js/kvante/par.js, der har deres eget brede stativ til svarene)
export function lavKugle({ rør: medRør = true } = {}) {
  const gruppe = new THREE.Group();
  const rum = new THREE.Group(); // kuglens eget rum: x peger mod højre og lidt mod den, der ser, så den vandrette pil kan ses
  rum.position.y = MIDT_Y;
  rum.rotation.y = -0.5;
  gruppe.add(rum);

  // Foden: en mørk plade med en tynd, lysende kant, og en lille ring, kuglen svæver over
  const mørk = new THREE.MeshStandardMaterial({ color: 0x141b2c, metalness: 0.55, roughness: 0.42 });
  const plade = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.72, 0.1, 72), mørk);
  plade.scale.z = 0.52;
  plade.position.y = 0.05;
  const kant = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.3, 0.5) }));
  kant.rotation.x = Math.PI / 2;
  kant.scale.y = 0.52;
  kant.position.y = 0.105;
  const lysPlet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), new THREE.MeshBasicMaterial({ map: blødTekstur(), color: new THREE.Color(0.04, 0.13, 0.24), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lysPlet.rotation.x = -Math.PI / 2;
  lysPlet.position.y = 0.112;
  if (medRør) gruppe.add(plade, kant, lysPlet);

  // Glaskuglen med et tyndt net, og de to poler
  const glas = lavGlas(1, 0.32);
  const kugle = new THREE.Mesh(new THREE.SphereGeometry(R, LAV_KVALITET ? 40 : 64, LAV_KVALITET ? 24 : 40), glas);
  kugle.renderOrder = 3;
  rum.add(kugle);
  const net = [];
  const linje = (f, n = 64) => { for (let i = 0; i < n; i++) net.push(...f(i / n), ...f((i + 1) / n)); };
  for (let m = 0; m < 4; m++) {
    const φ = (m * Math.PI) / 4;
    linje((u) => { const a = u * 2 * Math.PI; return [R * Math.sin(a) * Math.cos(φ), R * Math.cos(a), R * Math.sin(a) * Math.sin(φ)]; });
  }
  for (const g of [45, 135]) {
    const θ = (g * Math.PI) / 180;
    linje((u) => { const a = u * 2 * Math.PI; return [R * Math.sin(θ) * Math.cos(a), R * Math.cos(θ), R * Math.sin(θ) * Math.sin(a)]; });
  }
  const netGeo = new THREE.BufferGeometry();
  netGeo.setAttribute('position', new THREE.Float32BufferAttribute(net, 3));
  rum.add(new THREE.LineSegments(netGeo, new THREE.LineBasicMaterial({ color: 0x6fa8e6, transparent: true, opacity: 0.17, depthWrite: false })));
  const midtring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.009, 6, 96), new THREE.MeshBasicMaterial({ color: 0x7fb4e8, transparent: true, opacity: 0.6 }));
  midtring.rotation.x = Math.PI / 2;
  rum.add(midtring);
  const polGlød = [0, 1].map((s) => {
    const y = s ? -R : R;
    const c = new THREE.Color(...SVAR_FARVE[s]);
    const prik = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(0.8) }));
    prik.position.y = y;
    const g = glød(c, 0.45, 0.35);
    g.position.y = y;
    rum.add(prik, g);
    return g;
  });

  // Den gule ring, man lægger pilen ved (turens trin 2), og grebet om pilens spids
  const gul = new THREE.Color(1.0, 0.72, 0.16);
  const målRing = new THREE.Mesh(new THREE.TorusGeometry(R, 0.024, 8, 96), new THREE.MeshBasicMaterial({ color: gul, transparent: true, opacity: 0.95 }));
  målRing.rotation.x = Math.PI / 2;
  målRing.visible = false;
  rum.add(målRing);
  const greb = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.205, 40), new THREE.MeshBasicMaterial({ color: gul, transparent: true, depthTest: false, side: THREE.DoubleSide }));
  greb.renderOrder = 6;
  greb.visible = false;
  gruppe.add(greb);

  // Pilen (længden følger regnestykket: Er qubitten sammenfiltret, er den kortere, K3)
  const pil = new THREE.Group();
  const pilMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0x9cc8ff, emissiveIntensity: 0.3, metalness: 0.15, roughness: 0.4 });
  const HOVED = 0.36;
  const skaft = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1, 16).translate(0, 0.5, 0), pilMat);
  const hoved = new THREE.Mesh(new THREE.ConeGeometry(0.135, HOVED, 28).translate(0, HOVED / 2, 0), pilMat);
  const nav = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), pilMat);
  pil.add(skaft, hoved, nav);
  rum.add(pil);
  const spidsGlød = glød(new THREE.Color(0.35, 0.65, 1.1), 0.5, 0.3);
  rum.add(spidsGlød);

  // Sporet efter spidsen, når pilen drejer
  const sporGeo = new THREE.BufferGeometry();
  const sporPos = new Float32Array(SPOR * 3);
  const sporFarve = new Float32Array(SPOR * 3);
  const sporLiv = new Float32Array(SPOR);
  let sporNr = 0;
  sporGeo.setAttribute('position', new THREE.BufferAttribute(sporPos, 3));
  sporGeo.setAttribute('color', new THREE.BufferAttribute(sporFarve, 3));
  const spor = new THREE.Points(sporGeo, new THREE.PointsMaterial({ size: 0.17, map: blødTekstur(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  spor.frustumCulled = false;
  rum.add(spor);

  // Rørene: 0 til venstre og 1 til højre
  const rørGlas = (medRør ? [0, 1] : []).map((s) => {
    const m = lavGlas(0.6);
    m.uniforms.uFarve.value.setRGB(...SVAR_FARVE[s]);
    const rør = new THREE.Mesh(new THREE.CylinderGeometry(RØR_R, RØR_R, RØR_TOP - RØR_BUND, 32, 1, true), m);
    rør.position.set(s ? RØR_X : -RØR_X, (RØR_TOP + RØR_BUND) / 2, 0);
    rør.renderOrder = 3;
    const fatning = new THREE.Mesh(new THREE.CylinderGeometry(RØR_R + 0.04, RØR_R + 0.07, 0.09, 32), mørk);
    fatning.position.set(rør.position.x, 0.13, 0);
    const mund = new THREE.Mesh(new THREE.TorusGeometry(RØR_R, 0.014, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(...SVAR_FARVE[s]).multiplyScalar(0.5) }));
    mund.rotation.x = Math.PI / 2;
    mund.position.set(rør.position.x, RØR_TOP, 0);
    gruppe.add(rør, fatning, mund);
    return m;
  });

  // Svarene: små kugler, der flyver fra polen og falder ned i deres rør (to i hvert lag)
  const svarMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(SVAR_R, 20, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.05 }), RØR_PLADS * 2);
  svarMesh.frustumCulled = false;
  svarMesh.setColorAt(0, new THREE.Color(1, 1, 1)); // (farverne findes fra starten, så shaderen kun laves én gang)
  svarMesh.count = 0;
  if (medRør) gruppe.add(svarMesh);
  let svarene = []; // { svar, plads, t }
  const antal = [0, 0];

  // Glimtet ved en måling: en ring, der breder sig fra polen
  const glimt = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  glimt.renderOrder = 5;
  gruppe.add(glimt);
  const stjerne = glød(0xffffff, 1, 0);
  gruppe.add(stjerne);
  let glimtTid = 1;

  const OP = new THREE.Vector3(0, 1, 0);
  const retning = new THREE.Vector3(0, 1, 0);
  const tV = new THREE.Vector3();
  const fra = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const farve = new THREE.Color();
  let pilLængde = 1;
  let pop = 0; // pilen er lige sprunget til et svar

  // [x, y, z] fra regnestykket
  function sætPil([x, y, z], { medSpor = false } = {}) {
    const l = Math.hypot(x, y, z);
    pilLængde = l;
    if (l > 1e-4) retning.set(x / l, z / l, -y / l);
    pil.quaternion.setFromUnitVectors(OP, retning);
    const lang = Math.max(0.001, R * l - HOVED);
    skaft.scale.y = lang;
    hoved.position.y = lang;
    pil.visible = l > 0.02;
    spidsGlød.position.copy(retning).multiplyScalar(R * l);
    if (medSpor) {
      const i = sporNr++ % SPOR;
      sporLiv[i] = 1;
      spidsGlød.position.toArray(sporPos, i * 3);
      sporGeo.attributes.position.needsUpdate = true;
    }
  }

  const slot = (plads, ud) => {
    const lag = Math.floor(plads / 2);
    const side = plads % 2 ? 1 : -1;
    const φ = lag % 2 ? Math.PI / 2 : 0;
    return ud.set(Math.cos(φ) * side * 0.1, RØR_BUND + 0.14 + lag * 0.163, Math.sin(φ) * side * 0.1);
  };

  // Et svar: pilen er sprunget til polen, den lyser, og en kugle flyver ned i røret. straks: ligger der med det samme
  function svar(s, straks = false) {
    if (medRør) {
      if (antal[s] >= RØR_PLADS) return;
      svarene.push({ svar: s, plads: antal[s]++, t: straks ? 1 : 0, sat: false });
      svarMesh.count = svarene.length;
    }
    if (straks) return;
    glimtTid = 0;
    pop = 1;
    for (const m of medRør ? [glas, rørGlas[s]] : [glas]) m.uniforms.uSvar.value.setRGB(...SVAR_FARVE[s]);
    glas.uniforms.uPuls.value = ROLIG ? 0.5 : 1;
    glimt.material.color.setRGB(...SVAR_FARVE[s]);
    stjerne.material.color.setRGB(...SVAR_FARVE[s]);
    rum.localToWorld(tV.set(0, s ? -R : R, 0));
    gruppe.worldToLocal(tV);
    glimt.position.copy(tV);
    stjerne.position.copy(tV);
  }

  function tegnSvar(dt) {
    let ændret = false;
    svarene.forEach((k, i) => {
      if (k.sat) return;
      ændret = true;
      k.t = Math.min(1, k.t + dt / FALD_TID);
      const x = k.svar ? RØR_X : -RØR_X;
      slot(k.plads, tV);
      const bund = tV.y;
      tV.x += x;
      if (k.t < 0.6) {
        // Buen fra polen op over rørets munding
        const u = k.t / 0.6;
        fra.set(0, MIDT_Y + (k.svar ? -R : R), 0);
        const v = 1 - u;
        const topY = RØR_TOP + 0.95;
        tV.set(v * v * fra.x + 2 * v * u * x * 0.85 + u * u * x, v * v * fra.y + 2 * v * u * topY + u * u * (RØR_TOP + 0.12), v * u * 1.5);
      } else {
        const u = (k.t - 0.6) / 0.4;
        tV.y = RØR_TOP + 0.12 + (bund - RØR_TOP - 0.12) * u * u;
      }
      svarMesh.setMatrixAt(i, m4.makeTranslation(tV.x, tV.y, tV.z));
      const lys = k.t < 1 ? 1.15 : 0.5; // de lyser i luften og ligger roligt i røret
      svarMesh.setColorAt(i, farve.setRGB(...SVAR_FARVE[k.svar]).multiplyScalar(lys));
      if (k.t >= 1) {
        k.sat = true;
        rørGlas[k.svar].uniforms.uSvar.value.setRGB(...SVAR_FARVE[k.svar]);
        rørGlas[k.svar].uniforms.uPuls.value = 0.8;
      }
    });
    if (!ændret) return;
    svarMesh.instanceMatrix.needsUpdate = true;
    svarMesh.instanceColor.needsUpdate = true;
  }

  function opdater(dt, tid, kamera) {
    tegnSvar(dt);
    // Sporet falmer
    let lever = false;
    for (let i = 0; i < SPOR; i++) {
      if (sporLiv[i] <= 0 && sporFarve[i * 3 + 2] === 0) continue;
      lever = true;
      sporLiv[i] = Math.max(0, sporLiv[i] - dt / SPOR_TID);
      const k = sporLiv[i] * sporLiv[i];
      sporFarve[i * 3] = 0.16 * k;
      sporFarve[i * 3 + 1] = 0.62 * k;
      sporFarve[i * 3 + 2] = k;
    }
    if (lever) sporGeo.attributes.color.needsUpdate = true;
    // Glimtet og skæret efter en måling
    glimtTid = Math.min(1, glimtTid + dt / 0.55);
    const væk = (1 - glimtTid) ** 2;
    glimt.scale.setScalar(ROLIG ? 0.3 : 0.12 + 0.75 * (1 - (1 - glimtTid) ** 3));
    glimt.material.opacity = 0.9 * væk;
    stjerne.material.opacity = (ROLIG ? 0.5 : 1) * væk;
    stjerne.scale.setScalar(1.5 - 0.6 * glimtTid);
    const falm = Math.exp(-dt * 4.2);
    for (const m of [glas, ...rørGlas]) m.uniforms.uPuls.value *= falm;
    pop = Math.max(0, pop - dt / 0.25);
    pilMat.emissiveIntensity = 0.3 + (ROLIG ? 0.25 : 0.9) * pop;
    spidsGlød.scale.setScalar(0.5 + 0.5 * pop);
    spidsGlød.material.opacity = (0.3 + 0.5 * pop) * Math.min(1, pilLængde * 2);
    polGlød.forEach((g) => { g.material.opacity = 0.32 + (ROLIG ? 0 : 0.08 * Math.sin(tid * 1.7)); });
    // Ringene, man skal trække ved
    const puls = ROLIG ? 0 : 0.5 + 0.5 * Math.sin(tid * 4);
    målRing.material.opacity = 0.7 + 0.3 * puls;
    if (kamera) {
      glimt.quaternion.copy(kamera.quaternion);
      greb.quaternion.copy(kamera.quaternion);
    }
    rum.localToWorld(greb.position.copy(retning).multiplyScalar(R * pilLængde));
    gruppe.worldToLocal(greb.position);
    greb.scale.setScalar(1 + 0.16 * puls);
  }

  // Fingerens stråle (i verdenen) til en retning på kuglen: punktet på den side, der vender mod os (eller bag, hvis pilen
  // er dér). Rammer den ved siden af, bruges det nærmeste sted på kanten.
  const lok = new THREE.Ray();
  const inv = new THREE.Matrix4();
  function retningFra(ray, bag = false) {
    lok.copy(ray).applyMatrix4(inv.copy(rum.matrixWorld).invert());
    const b = lok.origin.dot(lok.direction);
    const d = b * b - lok.origin.lengthSq() + R * R;
    if (d > 0) lok.at(-b + (bag ? 1 : -1) * Math.sqrt(d), tV);
    else lok.at(-b, tV);
    tV.normalize();
    return [tV.x, -tV.z, tV.y];
  }

  return {
    gruppe,
    sætPil,
    svar,
    opdater,
    retningFra,
    ryd() {
      svarene = [];
      antal[0] = antal[1] = 0;
      svarMesh.count = 0;
    },
    fuldt: () => Math.max(...antal) >= RØR_PLADS,
    falder: () => svarene.some((k) => !k.sat),
    visMål(på) { målRing.visible = på; midtring.visible = !på; },
    visGreb(på) { greb.visible = på; },
    ringe: () => ({ mål: målRing.visible, greb: greb.visible }),
    // Pladserne i verdenen: 'nul', 'en', 'spids', 'vandret', 'rør0' og 'rør1'
    punkt(hvad, ud) {
      if (hvad === 'rør0' || hvad === 'rør1') return gruppe.localToWorld(ud.set(hvad === 'rør1' ? RØR_X : -RØR_X, 0.02, 0.12));
      if (hvad === 'nul') ud.set(0, R + 0.05, 0);
      else if (hvad === 'en') ud.set(0, -R - 0.05, 0);
      else if (hvad === 'vandret') ud.set(-R * 0.62, 0, R * 0.78);
      else ud.copy(retning).multiplyScalar(R * pilLængde);
      return rum.localToWorld(ud);
    },
    kasse: () => new THREE.Box3(new THREE.Vector3(-2.7, -0.12, -1.2), new THREE.Vector3(2.7, MIDT_Y + R + 0.35, 1.2)),
  };
}
