// Solens baner, Solen, strålen over barnets hoved og målebåndet langs skyggen til "Stå i Danmark" (staa-i-danmark.js).
// Midten er barnets hoved, så strålen fra Solen over hovedet rammer skyggens spids. En dags bane er en cirkel om den akse, himlen
// drejer om. Derfor formes buen i shaderen af Solens deklination (uD) og den halve dag (uH), og intet laves om, når datoen skifter.

import * as THREE from 'three';
import { lavSkilt } from './aarstider-dele.js';
import { deklination } from '../data/solbane.js';
import { solRetning, solHøjde, skyggeLængde, halvDag, sommerlys, BREDDE, HØJDE } from '../data/staa-i-danmark.js';

const RAD = Math.PI / 180;
const tal = (x) => x.toFixed(1).replace('.', ',');
const VERTEX = (prik) => /* glsl */`
uniform float uD, uH, uR, uTyk; varying float vA; ${prik ? 'attribute float iT;' : ''}
const vec3 POL = vec3(0.0, ${Math.sin(BREDDE * RAD).toFixed(6)}, ${(-Math.cos(BREDDE * RAD)).toFixed(6)}), SYD = vec3(0.0, ${Math.cos(BREDDE * RAD).toFixed(6)}, ${Math.sin(BREDDE * RAD).toFixed(6)});
void main() {
  float h = ${prik ? 'iT' : 'position.x * uH'};
  vec3 ud = cos(h) * SYD - sin(h) * vec3(1.0, 0.0, 0.0), p = uR * (cos(uD) * ud + sin(uD) * POL);
  p += ${prik ? 'position * uTyk * 2.6 * step(abs(h), uH)' : '(ud * position.y + POL * position.z) * uTyk'};
  vA = ${prik ? '1.0' : '1.0 - 0.86 * pow(abs(position.x), 1.2)'}; // (stærkest omkring middag)
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAGMENT = /* glsl */`
uniform vec3 uFarve; uniform float uStyrke; varying float vA;
void main() { gl_FragColor = vec4(uFarve, uStyrke * vA);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function lavBane(R = 13.4) {
  const gruppe = new THREE.Group(), buer = new THREE.Group(), midt = new THREE.Vector3(0, HØJDE, 0), v = new THREE.Vector3(), GULD = new THREE.Color(1.0, 0.72, 0.26);
  buer.position.copy(midt);
  // Røret (x: fra solopgang -1 til solnedgang 1, y og z: rundt om det) og prikkerne (én for hver hele time fra middag)
  const rør = new THREE.BufferGeometry(), p = [], idx = [], N = 120, K = 6;
  for (let i = 0; i <= N; i++) for (let k = 0; k < K; k++) {
    p.push((2 * i) / N - 1, Math.cos((k / K) * Math.PI * 2), Math.sin((k / K) * Math.PI * 2));
    if (i < N) { const a = i * K + k, b = i * K + ((k + 1) % K); idx.push(a, a + K, b, b, a + K, b + K); }
  }
  rør.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rør.setIndex(idx);
  const kugle8 = new THREE.SphereGeometry(1, 10, 8), prikker = new THREE.InstancedBufferGeometry();
  prikker.index = kugle8.index; prikker.setAttribute('position', kugle8.attributes.position);
  prikker.setAttribute('iT', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 19 }, (_, i) => (i - 9) * 15 * RAD), 1)); prikker.instanceCount = 19;
  function lavBue(tyk, styrke) {
    const fælles = { uD: { value: 0 }, uH: { value: 1 }, uR: { value: R }, uTyk: { value: tyk }, uFarve: { value: GULD } };
    for (const [geo, prik, s] of [[rør, false, styrke], [prikker, true, Math.min(1, styrke * 1.4)]]) {
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: VERTEX(prik), fragmentShader: FRAGMENT, uniforms: { ...fælles, uStyrke: { value: s } }, transparent: true, depthWrite: false }));
      m.frustumCulled = false;
      buer.add(m);
    }
    return (dag) => { fælles.uD.value = deklination(dag) * RAD; fælles.uH.value = halvDag(dag) * RAD; };
  }
  lavBue(0.022, 0.38)(172); lavBue(0.022, 0.38)(355); // årets højeste og laveste bane står der hele tiden
  const flytBue = lavBue(0.05, 0.95);

  const kugle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), f = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.25, 'rgba(255,255,255,0.35)'); f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f; g.fillRect(0, 0, 128, 128);
  const skær = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const stråle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), new THREE.MeshBasicMaterial({ color: GULD, transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }));
  const skilte = { højde: lavSkilt([], 0.5, 0), skygge: lavSkilt([], 0.5, 1), dig: lavSkilt([{ tekst: 'dig: 1,6 m', farve: '#ffffff' }], 1, 0), nord: lavSkilt([{ tekst: 'nord', farve: '#cfe0ff', stor: 0.9 }]), syd: lavSkilt([{ tekst: 'syd', farve: '#cfe0ff', stor: 0.9 }]) };
  skilte.nord.sprite.position.set(0, 0.5, -R - 0.2); skilte.syd.sprite.position.set(0, 0.5, R + 0.2); skilte.dig.sprite.position.set(0, HØJDE + 0.15, -0.35);
  for (const s of Object.values(skilte)) { s.sprite.renderOrder = 10; s.sprite.material.color.setScalar(0.72); gruppe.add(s.sprite); }
  // Målebåndet ligger i græsset ved siden af skyggen: skiftevis hvidt og gult, 1 meter ad gangen
  const hvid = new THREE.MeshStandardMaterial({ color: 0xb4b0a4, roughness: 0.8, emissive: 0xf4efe0, emissiveIntensity: 0.12 }), gul = new THREE.MeshStandardMaterial({ color: 0xf2b01e, roughness: 0.7, emissive: 0xf2b01e, emissiveIntensity: 0.3 });
  const stykke = new THREE.BoxGeometry(0.08, 0.03, 1), bånd = Array.from({ length: 9 }, (_, m) => { const b = new THREE.Mesh(stykke, m % 2 ? gul : hvid); b.position.set(-0.95, 0.10, 0); return b; });
  // To biler på 4,3 m som lysende omrids bag skyggen (så ser man, at den næsten er så lang som to biler). Set fra siden, for man ser
  // ind fra vest. De er tegninger og ikke en del af haven
  const BIL = 4.3, HØJ = 1.5, M = 120, k2 = document.createElement('canvas'), kr = k2.getContext('2d'); // M: px pr. meter
  k2.width = BIL * M; k2.height = HØJ * M; kr.scale(M, M);
  Object.assign(kr, { strokeStyle: '#fff', fillStyle: 'rgba(255,255,255,0.2)', lineWidth: 0.075, lineJoin: 'round' });
  const krop = new Path2D('M0.1 1.18 L0.08 0.72 Q0.1 0.6 0.3 0.56 L0.62 0.2 Q0.7 0.08 0.95 0.07 L2.1 0.07 Q2.35 0.08 2.5 0.2 L3.05 0.58 L3.95 0.72 Q4.2 0.78 4.21 0.95 L4.21 1.18 Z');
  kr.fill(krop); kr.stroke(krop);
  for (const rude of ['M0.62 0.56 L0.86 0.25 L1.5 0.25 L1.5 0.56 Z', 'M1.64 0.56 L1.64 0.25 L2.15 0.25 Q2.3 0.27 2.38 0.34 L2.7 0.56 Z']) kr.stroke(new Path2D(rude));
  for (const x of [0.88, 3.36]) for (const [r, sammen] of [[0.35, 'destination-out'], [0.28, 'source-over']]) { kr.globalCompositeOperation = sammen; kr.beginPath(); kr.arc(x, 1.18, r, 0, 7); kr.fillStyle = sammen === 'source-over' ? 'rgba(255,255,255,0.2)' : '#000'; kr.fill(); if (sammen === 'source-over') kr.stroke(); }
  const bilMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k2), color: 0xcdeaff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const bilGeo = new THREE.PlaneGeometry(BIL, HØJ).rotateY(-Math.PI / 2);
  const biler = [0, 1].map((n) => { const b = new THREE.Mesh(bilGeo, bilMat); b.position.set(0.7, HØJ / 2 + 0.04, -BIL * (n + 0.5)); b.visible = false; return b; });
  gruppe.add(buer, kugle, skær, stråle, ...bånd, ...biler);

  const spids = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  // Solens plads kl. middag på en dag (også til kameraet, som skal have plads til den i juni og december)
  const solPlads = (dag, ud = new THREE.Vector3()) => ud.fromArray(solRetning(dag)).multiplyScalar(R).add(midt);
  function sæt(dag) {
    const h = solHøjde(dag), L = skyggeLængde(dag), j = sommerlys(dag);
    flytBue(dag);
    solPlads(dag, kugle.position); skær.position.copy(kugle.position); spids.set(0, 0.02, -L);
    kugle.material.color.setRGB(1.35, 1.0 + 0.3 * j, 0.55 + 0.65 * j); skær.material.color.setRGB(1, 0.62 + 0.25 * j, 0.28 + 0.4 * j); skær.scale.setScalar(3.4 + 0.6 * j); skær.material.opacity = 0.55 + 0.3 * j;
    stråle.position.copy(kugle.position).add(spids).multiplyScalar(0.5); stråle.scale.y = kugle.position.distanceTo(spids);
    stråle.quaternion.setFromUnitVectors(Y, v.copy(kugle.position).sub(spids).normalize());
    bånd.forEach((b, m) => { const l = Math.min(1, L - m); b.visible = l > 0.01; b.scale.z = Math.max(0.01, l); b.position.z = -m - l / 2; });
    skilte.skygge.sæt([{ tekst: `skyggen: ${tal(L)} m`, farve: '#ffffff' }]); skilte.skygge.sprite.position.y = -0.05;
    skilte.højde.sæt([{ tekst: `Solen ${Math.round(h)}° oppe`, farve: '#ffe2a0' }]); skilte.højde.sprite.position.copy(kugle.position).add(v.set(0, 0.95 + 0.35 * (1 - j), 0));
  }
  // Bogstaverne er px høje på skærmen. tæt: tæt på barnet er buerne, Solens skilt og verdenshjørnerne væk, og skyggens skilt står nær barnet
  function skilteTil(px, tæt = false) {
    skilte.skygge.sprite.position.z = tæt ? Math.max(spids.z / 2, -1.4) : spids.z / 2 + (spids.z > -2 ? -0.2 : 0);
    skilte.skygge.sprite.position.x = tæt ? -1.35 : -1.9;
    buer.visible = kugle.visible = skær.visible = !tæt;
    for (const n of ['højde', 'nord', 'syd']) skilte[n].sprite.visible = !tæt;
    for (const s of Object.values(skilte)) s.følgPx(px);
  }
  function frigiv() {
    for (const s of [...Object.values(skilte).map((x) => x.sprite), skær]) { s.material.map?.dispose(); s.material.dispose(); }
    gruppe.traverse((o) => { if (!o.isSprite) { o.geometry?.dispose(); o.material?.dispose(); } });
    kugle8.dispose(); bilMat.map.dispose();
  }
  // x: 0 (væk) til 1. Den bageste bil kommer lidt efter den første
  const visBiler = (x, tæt) => { bilMat.opacity = (tæt ? 0.45 : 0.85) * x; biler.forEach((b, n) => { b.visible = x > n * 0.5; }); };
  return { gruppe, sæt, skilteTil, biler: visBiler, solPlads, skilte, frigiv };
}
