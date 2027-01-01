// Turen ind i ledningen (Volt og ampere, turens trin 3): Kameraet flyver ind i kobberet, hvor atomerne står i snorlige rækker, og elektronerne
// glider forbi, og videre ind i varmetråden, hvor forskellige atomer ligger i uorden, ryster og gløder, og elektronerne støder ind i dem hele
// tiden. Bordet og ledningen vises aldrig samtidig: Et tæppe foran kameraet tones op og ned imellem dem. Med "reducer bevægelse" flyver
// kameraet ikke, men står først i kobberet og så i tråden.
// Atomerne og elektronerne er små, runde skiver, der altid vender mod kameraet og får lys som kugler i shaderen (én shader til det hele).
// Ledningen løber langs x: kobber til venstre for 0 og varmetråd til højre. Én enhed er afstanden mellem to rækker.

import * as THREE from 'three';
import { verden, LAV_KVALITET, ROLIG } from '../scene3d.js';
import { lavShadereFørst } from '../solsystem/shadere.js';

export const IND = 1.05, KOBBER = 2.7, TRÅD = 3.5, UD = 0.5; // sekunder: dykket, kobberet, varmetråden og toningen tilbage
const SLUT = IND + KOBBER + TRÅD;
const BRED = LAV_KVALITET ? 4.6 : 7; // så langt ud fra kameraet er der atomer
const [START, ENDE] = [-20, 32];
const ANTAL = LAV_KVALITET ? 30 : 52; // elektroner
const HALE = 7; // prikker i hver elektrons hale
const KANAL = 0.5; // kameraet flyver midt mellem fire rækker

// Samme tilfældige tal hver gang, så turen altid ser ens ud
function lavTal(frø) {
  let s = frø;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const VERTEX = /* glsl */ `
  attribute vec3 iSted;
  attribute vec4 iData; // radius, fase, rysten, slags (0-3: atomer, 4: elektron)
  attribute float iSlag; // 1 lige efter et sammenstød
  uniform float uTid;
  varying vec2 vP;
  varying vec3 vFarve;
  varying float vDyb, vGloed, vSlags;
  void main() {
    float f = iData.y;
    vec3 ryst = vec3( sin( uTid * 31.0 + f ), sin( uTid * 37.0 + f * 1.7 ), sin( uTid * 27.0 + f * 2.3 ) );
    vec4 mv = modelViewMatrix * vec4( iSted + ryst * iData.z * ( 1.0 + 1.6 * iSlag ), 1.0 );
    mv.xy += position.xy * iData.x;
    vP = position.xy;
    vDyb = length( mv.xyz );
    vSlags = iData.w;
    vFarve = iData.w < 0.5 ? vec3( 0.62, 0.17, 0.05 ) : iData.w < 1.5 ? vec3( 0.11, 0.10, 0.10 ) : iData.w < 2.5 ? vec3( 0.07, 0.11, 0.18 ) : vec3( 0.26, 0.25, 0.23 );
    vGloed = iData.w < 0.5 ? 0.0 : 0.34 + 0.1 * sin( uTid * 3.0 + f * 5.0 ) + 1.05 * iSlag;
    gl_Position = projectionMatrix * mv;
  }`;
const FRAGMENT = /* glsl */ `
  uniform vec3 uDis;
  varying vec2 vP;
  varying vec3 vFarve;
  varying float vDyb, vGloed, vSlags;
  void main() {
    float r2 = dot( vP, vP );
    if ( r2 > 1.0 ) discard;
    vec3 n = vec3( vP, sqrt( 1.0 - r2 ) );
    vec3 c;
    if ( vSlags > 3.5 ) c = mix( vec3( 0.02, 0.30, 0.55 ), vec3( 0.9, 2.3, 2.7 ), n.z * n.z * n.z );
    else {
      vec3 l = normalize( vec3( -0.45, 0.72, 0.55 ) );
      float d = max( 0.0, dot( n, l ) );
      float s = pow( max( 0.0, dot( reflect( - l, n ), vec3( 0.0, 0.0, 1.0 ) ) ), 26.0 );
      c = vFarve * ( 0.05 + 0.85 * d ) + mix( vFarve, vec3( 1.0, 0.86, 0.7 ), 0.35 ) * s * 0.5;
      c += vec3( 1.0, 0.17, 0.025 ) * vGloed * ( 0.12 + 0.88 * n.z * n.z ) + vec3( 0.7, 0.34, 0.08 ) * max( 0.0, vGloed - 0.7 );
    }
    float dis = 1.0 - exp( - pow( vDyb / 10.5, 2.0 ) );
    gl_FragColor = vec4( mix( c, uDis, dis ), 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// bord: gruppen med bordet (skjules imens). tilbage(): stiller kameraet ved bordet igen
export function lavInde({ bord, tilbage }) {
  const gruppe = new THREE.Group();
  gruppe.name = 'inde-i-ledningen';
  gruppe.visible = false;
  const tal = lavTal(7);
  const U = { uTid: { value: 0 }, uDis: { value: new THREE.Color() } };
  const materiale = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERTEX, fragmentShader: FRAGMENT });
  const skiver = (antal) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.instanceCount = antal;
    const f = { sted: new Float32Array(antal * 3), data: new Float32Array(antal * 4), slag: new Float32Array(antal) };
    g.setAttribute('iSted', new THREE.InstancedBufferAttribute(f.sted, 3));
    g.setAttribute('iData', new THREE.InstancedBufferAttribute(f.data, 4));
    g.setAttribute('iSlag', new THREE.InstancedBufferAttribute(f.slag, 1));
    const m = new THREE.Mesh(g, materiale);
    m.frustumCulled = false;
    gruppe.add(m);
    return { ...f, m, ny: (...navne) => { for (const n of navne) g.attributes[n].needsUpdate = true; } };
  };

  // Atomerne: I kobberet ligger de tæt i hver række, og naborækken er forskudt en halv (som kobbers gitter set langs de tætte rækker)
  const liste = [];
  for (let y = -8; y <= 8; y++) {
    for (let z = -8; z <= 8; z++) {
      const fra = Math.hypot(y - KANAL, z - KANAL);
      if (fra > BRED) continue;
      for (let x = START + 0.5 * ((y + z) & 1); x < -0.4; x++) liste.push([x, y, z, 0.24, 0.01, 0]);
      for (let x = (y + z) & 1; x < ENDE; x += 2) {
        {
          // Varmetråden: jern, chrom og lidt aluminium blandet, skubbet ud af rækkerne. Der er fri bane, lige hvor kameraet flyver
          const q = tal();
          const p = [x + (tal() - 0.5) * 1.1, y + (tal() - 0.5) * 0.8, z + (tal() - 0.5) * 0.8];
          const d = Math.hypot(p[1] - KANAL, p[2] - KANAL);
          if (d < 0.72) for (const i of [1, 2]) p[i] = KANAL + ((p[i] - KANAL) / Math.max(0.05, d)) * 0.72;
          liste.push([...p, q < 0.72 ? 0.25 : q < 0.95 ? 0.28 : 0.33, 0.06, q < 0.72 ? 1 : q < 0.95 ? 2 : 3]);
        }
      }
    }
  }
  const atomer = skiver(liste.length);
  const spande = new Map(); // varmetrådens atomer efter x, så en elektron hurtigt finder det næste at støde ind i
  liste.forEach(([x, y, z, r, ryst, slags], i) => {
    atomer.sted.set([x, y, z], i * 3);
    atomer.data.set([r, tal() * 6.28, ryst * (ROLIG ? 0.5 : 1), slags], i * 4);
    if (slags) spande.set(Math.floor(x), [...(spande.get(Math.floor(x)) ?? []), i]);
  });
  const prikker = skiver(ANTAL * HALE);
  for (let i = 0; i < ANTAL * HALE; i++) prikker.data.set([0.11 * (1 - 0.11 * (i % HALE)), 0, 0, 4], i * 4);

  // Baggrunden i samme farve som disen, og tæppet, der tones op foran kameraet
  const flad = (farve) => new THREE.MeshBasicMaterial({ color: farve, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false });
  const bag = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 10), flad(0x000000));
  bag.renderOrder = -5;
  gruppe.add(bag);
  const tæppe = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), Object.assign(flad(0x1a0803), { depthTest: false }));
  tæppe.renderOrder = 60;
  tæppe.visible = false;
  tæppe.frustumCulled = false;
  verden.scene.add(tæppe, gruppe);

  const elektroner = Array.from({ length: ANTAL }, () => ({ p: new THREE.Vector3(), m: new THREE.Vector3(), atom: -1, hale: Array.from({ length: HALE - 1 }, () => new THREE.Vector3()) }));
  const [V, fraSted, fraMål] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const kol = [new THREE.Color(0.035, 0.012, 0.005), new THREE.Color(0.075, 0.012, 0.003)];
  let tid = -1; // turens ur, -1: kører ikke
  let inde = false;
  let haleUr = 0;
  let sammenstød = 0;
  let shadere = 'mangler'; // 'mangler', 'laves' eller 'klar'

  // Nyt mål i varmetråden: overfladen af et atom lidt længere fremme (en gang imellem tilbage)
  function sigt(e) {
    const bag_ = tal() < 0.28;
    let bedst = -1, bd = Infinity;
    for (let k = 0; k < 14; k++) {
      const s = spande.get(Math.floor(e.p.x + (bag_ ? -1.4 * tal() : 0.5 + 1.9 * tal())));
      if (!s) continue;
      const i = s[Math.floor(tal() * s.length)];
      if (i === e.atom) continue;
      const d = Math.abs(V.fromArray(atomer.sted, i * 3).distanceTo(e.p) - 1.5);
      if (d < bd) { bd = d; bedst = i; }
    }
    e.atom = bedst;
    if (bedst < 0) { e.m.copy(e.p).setX(e.p.x + 2); return; }
    V.fromArray(atomer.sted, bedst * 3);
    e.m.copy(e.p).sub(V).setLength(atomer.data[bedst * 4] + 0.1).add(V);
  }
  function nyElektron(e, x) {
    const r = BRED * 0.62 * Math.sqrt(tal()), a = tal() * 6.28;
    e.p.set(x, Math.floor(r * Math.cos(a)) + 0.5, Math.floor(r * Math.sin(a)) + 0.5);
    if (Math.abs(e.p.y - KANAL) + Math.abs(e.p.z - KANAL) < 0.5) e.p.y += 1; // (ikke lige ind i kameraet)
    e.atom = -1;
    if (x > 0) sigt(e);
    for (const h of e.hale) h.copy(e.p);
  }
  function flytElektroner(dt, kx) {
    haleUr += dt;
    const hale = haleUr > 0.03;
    if (hale) haleUr = 0;
    for (const e of elektroner) {
      if (hale) { const sidst = e.hale.pop(); sidst.copy(e.p); e.hale.unshift(sidst); }
      if (e.p.x < 0) {
        e.p.x += dt * (ROLIG ? 3.4 : 8.2);
        if (e.p.x >= 0) sigt(e);
      } else {
        let rest = dt * 7.5;
        for (let k = 0; k < 4 && rest > 0; k++) {
          const d = e.p.distanceTo(e.m);
          if (d > rest) { e.p.lerp(e.m, rest / d); break; }
          rest -= d;
          e.p.copy(e.m);
          if (e.atom >= 0) { atomer.slag[e.atom] = 1; sammenstød++; }
          sigt(e);
        }
      }
      if (e.p.x < kx - 3) nyElektron(e, kx + (kx > -8 ? 5 + 16 * tal() : 3 + 14 * tal()));
      else if (e.p.x > Math.min(kx + 24, ENDE - 3)) nyElektron(e, kx - 2);
    }
    for (const [i, e] of elektroner.entries()) {
      prikker.sted.set([e.p.x, e.p.y, e.p.z], i * HALE * 3);
      for (const [j, h] of e.hale.entries()) prikker.sted.set([h.x, h.y, h.z], (i * HALE + j + 1) * 3);
    }
    prikker.ny('iSted');
    let ændret = false;
    for (let i = 0; i < atomer.slag.length; i++) if (atomer.slag[i] > 0) { atomer.slag[i] = Math.max(0, atomer.slag[i] - dt * 3.2); ændret = true; }
    if (ændret) atomer.ny('iSlag');
  }

  function kameraVed(x, lodret = 0) {
    const { kamera, styring } = verden;
    kamera.position.set(x, KANAL + lodret, KANAL);
    styring.target.set(x + 6, KANAL + lodret * 0.4, KANAL + lodret);
    kamera.lookAt(styring.target);
  }
  const blød = THREE.MathUtils.smoothstep;
  function skiftInde(til) {
    inde = til;
    gruppe.visible = til;
    bord.visible = !til;
    const { styring } = verden;
    Object.assign(styring, { minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, minPolarAngle: 0, maxPolarAngle: Math.PI, minDistance: til ? 0.5 : 4 });
    if (til) {
      const x = ROLIG ? -12 : -17;
      for (const e of elektroner) nyElektron(e, x - 2 + 20 * tal() * 0.9);
      atomer.slag.fill(0);
      sammenstød = 0;
    } else tilbage();
  }
  return {
    kører: () => tid >= 0,
    inde: () => inde,
    // 0: på vej, 1: i kobberet, 2: i varmetråden
    hvor: () => (!inde ? 0 : tid < IND + KOBBER ? 1 : 2),
    tilstand: () => ({ tid, inde, sammenstød, shadere, tæppe: tæppe.visible ? tæppe.material.opacity : 0, atomer: liste.length }),
    // Shaderen laves, mens scenen er i ro, så det ikke hakker under dykket
    forbered(aktiv) {
      if (shadere !== 'mangler') return;
      shadere = 'laves';
      const nu = () => aktiv() || void (shadere = 'mangler');
      lavShadereFørst(gruppe, nu, { alle: true, færdig: () => { shadere = 'klar'; } });
    },
    klar: () => shadere === 'klar',
    start(mod) {
      if (tid >= 0) return;
      tid = 0;
      fraSted.copy(verden.kamera.position);
      fraMål.copy(verden.styring.target);
      this.mod = mod; // det sted på ledningen, kameraet dykker mod
      verden.styring.enabled = false;
    },
    // Ud igen med det samme (et tryk i scenen, en knap eller et skærmskift)
    stop({ stille = false } = {}) {
      if (tid < 0) return;
      if (inde && !stille) { tid = Math.max(tid, SLUT - 0.35); return; }
      tid = -1;
      if (inde) skiftInde(false);
      else if (!stille) tilbage();
      verden.styring.minDistance = 4;
      verden.styring.enabled = true;
      tæppe.visible = false;
      bord.visible = !stille;
    },
    opdater(dt) {
      if (tid < 0) return;
      tid += dt;
      U.uTid.value = tid * (ROLIG ? 0.5 : 1);
      const { kamera, styring } = verden;
      if (!inde && tid < IND) {
        // Dykket: først langsomt og så hurtigere ind mod ledningen
        if (!ROLIG) {
          styring.minDistance = 0.5;
          const k = (tid / IND) ** 2.4;
          styring.target.lerpVectors(fraMål, this.mod, Math.min(1, blød(tid / IND, 0, 0.75)));
          kamera.position.lerpVectors(fraSted, V.copy(this.mod).add({ x: -2.2, y: 1, z: 2.4 }), k);
        }
      } else if (!inde && tid < SLUT) skiftInde(true);
      if (inde) {
        const t = tid - IND;
        const x = ROLIG ? (t < KOBBER ? -12 : 5) : t < KOBBER ? -17 + (17.5 * t) / KOBBER : 0.5 + 3.4 * (t - KOBBER) + 1.1 * (1 - Math.exp(-(t - KOBBER) * 2));
        kameraVed(x, ROLIG ? 0 : 0.1 * Math.sin(t * 1.3));
        const varm = blød(x, -5, 2);
        U.uDis.value.lerpColors(kol[0], kol[1], varm);
        bag.material.color.copy(U.uDis.value);
        bag.position.copy(kamera.position);
        flytElektroner(dt, x);
        if (tid >= SLUT) skiftInde(false);
      }
      // Tæppet: op før skiftet og ned igen efter
      const skift = (ved, op, ned) => Math.min(blød(tid, ved - op, ved - 0.04), 1 - blød(tid, ved + 0.06, ved + ned));
      const o = Math.max(skift(IND, 0.4, 0.55), skift(SLUT, 0.35, UD), ROLIG ? skift(IND + KOBBER, 0.35, 0.4) : 0);
      tæppe.visible = o > 0.005;
      tæppe.material.opacity = o;
      kamera.updateMatrixWorld();
      tæppe.position.copy(kamera.position).add(kamera.getWorldDirection(V).multiplyScalar(1.5));
      tæppe.quaternion.copy(kamera.quaternion);
      if (tid > SLUT + UD) {
        tid = -1;
        styring.enabled = true;
        tæppe.visible = false;
      }
    },
  };
}
