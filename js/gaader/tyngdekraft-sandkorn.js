// Trin 2 i gåden om tyngdekraften (js/gaader/tyngdekraft.js): sandkornene. Laves første gang, man kommer til trinet.
// Før gættet: to fine sandkorn, set gennem en lup. Ingen pile, og intet om, hvad der er målt.
// Efter gættet (par): stemplet GÆT og de fire par fra TRÆKKER (js/data/tyngdekraft.js): blykugler, guldkugler og plader med
// pile i fuld farve (målt) og sandkornene med stiplede pile (regnet ud).
// "Dyk ned i sandkornet" (dyk): kornet vokser, til man er inde mellem atomerne (kvarts, med de rigtige pladser), ét atom
// bliver taget ud, og dets bølge går ad to veje (vej). Så kommer de tre bud på, hvor atomet trækker fra (bud), lige store,
// stiplede og på én gang.

import * as THREE from 'three';
import { LAV_KVALITET } from '../scene3d.js';
import { glød, skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { læsetid } from '../data/gaader.js';
import { TRÆKKER, KVARTS, kvartsCelle, kvartsPlads } from '../data/tyngdekraft.js';
import { fuld, stiplet, stempel } from './streg.js';

const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };
const bland = (a, b, f) => a + (b - a) * f;
const MÅLT = new THREE.Color(0.12, 0.42, 0.95);
const KOL = [-6.65, -2.25, 2.15, 6.75]; // de fire par (midten af hver søjle)
const PAR_Y = 0.55; // midten af parrene
const AFST = 2.45; // fra midten til hver ting i et par
const PAR_TID = 1.5; // kornene glider på plads
const LUP_R = 8.4; // luppens radius på fladen bag kornene
const DYK = { ind: 1.1, flyv: 3.0, ud: 4.2 }; // sekunder: inde i kornet, atomerne står stille, ét atom er taget ud

// En pil af streger (fuld eller stiplet) fra a til b i planet
export function stregPil([ax, ay], [bx, by], { målt, bredde = 4, z = 0.6, hoved = 0.34 } = {}) {
  const g = new THREE.Group();
  const l = Math.hypot(bx - ax, by - ay), x = (bx - ax) / l, y = (by - ay) / l;
  const v = (s) => [bx - (x * 0.87 - s * y * 0.5) * hoved, by - (y * 0.87 + s * x * 0.5) * hoved, z];
  const lav = (p, valg) => (målt ? fuld(p, MÅLT, { bredde, ...valg }) : stiplet(p, { bredde, streg: 0.17, mellem: 0.13, ...valg }));
  g.add(lav([[ax, ay, z], [bx, by, z]]), lav([v(1), [bx, by, z], v(-1)], målt ? {} : { streg: 0.3, mellem: 0.03 }));
  g.traverse((o) => { o.renderOrder = 7; });
  g.userData.stiplet = !målt;
  return g;
}
// Alle materialer i en gruppe får opaciteten f gange deres egen
export function lavToning(g) {
  g.traverse((o) => { if (o.isLine2 && o.renderOrder < 3) o.renderOrder = 3; }); // (efter baggrunden)
  const m = new Map();
  g.traverse((o) => { if (o.material && !m.has(o.material)) m.set(o.material, o.material.opacity); });
  return (f) => {
    g.visible = f > 0.004;
    if (g.visible) for (const [x, op] of m) x.opacity = op * f;
  };
}

// ---------- Et sandkorn af kvarts ----------
// En kugle, der er skåret flad af nogle bløde planer (som et slidt korn), med små ujævnheder
function lavKorn(frø) {
  let f = frø;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  const N = LAV_KVALITET ? 56 : 96;
  const geo = new THREE.SphereGeometry(1, N, Math.round(N * 0.7));
  const planer = Array.from({ length: 15 }, () => { const z = tal() * 2 - 1, a = tal() * 6.283, k = Math.sqrt(1 - z * z); return [Math.cos(a) * k, z, Math.sin(a) * k, 0.74 + tal() * 0.22]; });
  const bølger = Array.from({ length: 9 }, () => [(tal() - 0.5) * 11, (tal() - 0.5) * 11, (tal() - 0.5) * 11, tal() * 6.283]);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let s = 0;
    for (const [a, b, c, d] of planer) { const h = a * x + b * y + c * z; if (h > 0.05) s += (h / d) ** 14; } // (blød kant mellem planerne)
    let r = 1 / (1 + s) ** (1 / 14);
    for (const [a, b, c, d] of bølger) r += Math.sin(a * x + b * y + c * z + d) * 0.006;
    p.setXYZ(i, x * r * 1.12, y * r * 0.94, z * r);
  }
  geo.computeVertexNormals();
  // Lyset kommer ind ovenfra til venstre og samler sig i den modsatte side, som i et stykke glas
  const mat = new THREE.ShaderMaterial({
    transparent: true, uniforms: { uA: { value: 1 }, uF: { value: frø % 17 } },
    vertexShader: `varying vec3 vN, vV, vP; void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz); vP = position;
      gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uA, uF; varying vec3 vN, vV, vP;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(17.1, 113.5, 71.7))) * 43758.5453); }
      float st(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main() {
        vec3 L = normalize(vec3(-0.55, 0.75, 0.55));
        vec3 q = vP * 9.0 + uF;
        vec3 ru = vec3(st(q), st(q + 9.7), st(q + 21.3)) - 0.5;
        vec3 n = normalize(vN + ru * 0.35);
        float nv = max(dot(n, vV), 0.0);
        float lys = max(dot(n, L), 0.0);
        // Lyset, der er gået igennem: brydes i overfladen og er stærkest på den anden side
        vec3 b = refract(-vV, n, 0.65);
        float inde = pow(max(dot(b, L) * 0.5 + 0.5, 0.0), 2.2);
        float slor = st(vP * 3.1 + b * 1.4 + uF) * 0.6 + st(vP * 7.3 + b * 2.0) * 0.4;
        vec3 klar = mix(vec3(0.46, 0.25, 0.09), vec3(0.86, 0.66, 0.40), inde) * (0.45 + 0.85 * slor);
        float kant = pow(1.0 - nv, 2.6);
        vec3 c = klar * (0.42 + 0.35 * lys) + vec3(0.62, 0.66, 0.72) * kant * 0.45;
        vec3 H = normalize(L + vV);
        c += vec3(1.0, 0.95, 0.85) * (pow(max(dot(n, H), 0.0), 60.0) * 0.5 + pow(max(dot(normalize(vN + ru * 0.9), H), 0.0), 220.0) * 0.55);
        gl_FragColor = vec4(min(c, vec3(0.78)), uA);
        #include <colorspace_fragment>
      }`,
  });
  const korn = new THREE.Mesh(geo, mat);
  korn.renderOrder = 4;
  return korn;
}

// ---------- Atomerne i kornet ----------
// Kvarts set langs aksen, hvor der er sekskantede gange. Alle atomer er ét kald (punkter, hvor shaderen tegner en kugle), og
// bindingerne er ét kald. Mønstret gentager sig for hver KVARTS.c, så man kan flyve gennem række efter række.
const AR = 0.95; // enheder pr. ångstrøm
function lavGitter() {
  const g = new THREE.Group();
  const celle = kvartsCelle();
  const R = LAV_KVALITET ? 13 : 19, LAG = LAV_KVALITET ? 6 : 9;
  // Midten af en gang ligger i cellens hjørne (0, 0)
  const pos = [], slags = [], bind = [];
  const si = [], o = [];
  for (let k = 0; k < LAG; k++) for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) for (const a of celle) {
    const [x, y, z] = kvartsPlads(a, i, j, k).map((v) => v * AR);
    if (Math.hypot(x, y) > R) continue;
    (a[0] ? si : o).push([x, y, z]);
    pos.push(x, y, z);
    slags.push(a[0] ? 1 : 0);
  }
  const net = new Map(); // oxygenatomerne i rum på 2 Å, så naboerne findes hurtigt
  const nøgle = (x, y, z) => `${Math.floor(x / 2)},${Math.floor(y / 2)},${Math.floor(z / 2)}`;
  for (const p of o) { const n = nøgle(...p); if (!net.has(n)) net.set(n, []); net.get(n).push(p); }
  for (const [x, y, z] of si) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    for (const p of net.get(nøgle(x + a * 2, y + b * 2, z + c * 2)) ?? []) if (Math.hypot(p[0] - x, p[1] - y, p[2] - z) < 1.75 * AR) bind.push(x, y, z, ...p);
  }
  const L = LAG * KVARTS.c * AR;
  const u = { uZ: { value: 0 }, uL: { value: L }, uA: { value: 0 }, uPx: { value: 1 } };
  const dybde = `float dz = mod(position.z + uZ, uL) - uL + 9.0; vec3 p = vec3(position.xy, dz);
    float tone = smoothstep(9.0 - uL, 4.0 - uL * 0.2, dz), naer = 1.0 - smoothstep(7.0, 8.6, dz); tone *= mix(0.3, 1.0, smoothstep(-22.0, 5.0, dz));`;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSi', new THREE.Float32BufferAttribute(slags, 1));
  const atomer = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, uniforms: u,
    vertexShader: `uniform float uZ, uL, uPx; attribute float aSi; varying vec3 vF; varying float vT, vK; void main() { ${dybde}
      vK = naer;
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vT = tone;
      gl_PointSize = uPx * mix(0.62, 0.44, aSi) * projectionMatrix[1][1] / max(0.5, -mv.z) * 2.0;
      vF = mix(vec3(0.62, 0.17, 0.13), vec3(0.62, 0.55, 0.42), aSi); }`,
    fragmentShader: `uniform float uA; varying vec3 vF; varying float vT, vK; void main() {
      if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) >= vK * uA) discard; // (toner i et fint net, så intet skygger for det bagved)
      vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; float r = dot(q, q); if (r > 1.0) discard;
      vec3 n = vec3(q, sqrt(1.0 - r)); float l = max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0);
      vec3 c = vF * (0.16 + 0.8 * l) + vec3(0.35) * pow(max(dot(n, normalize(vec3(-0.3, 0.45, 0.85))), 0.0), 40.0);
      gl_FragColor = vec4(c * vT * uA, 1.0);
      #include <colorspace_fragment>
    }`,
  }));
  const bgeo = new THREE.BufferGeometry();
  // Begge ender af en binding skal flyttes lige langt, så de får siliciumatomets z med
  const bp = new Float32Array(bind);
  const bz = new Float32Array(bind.length / 3);
  for (let i = 0; i < bz.length; i += 2) { bz[i] = bp[i * 3 + 2]; bz[i + 1] = bp[i * 3 + 2]; }
  bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bgeo.setAttribute('aZ', new THREE.BufferAttribute(bz, 1));
  const streger = new THREE.LineSegments(bgeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `uniform float uZ, uL; attribute float aZ; varying float vT; void main() { ${dybde.replace('position.z + uZ', 'aZ + uZ')} p.z += position.z - aZ;
      vT = tone * naer; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform float uA; varying float vT; void main() { gl_FragColor = vec4(vec3(0.30, 0.36, 0.46) * vT, uA * 0.8 * vT); }',
  }));
  atomer.frustumCulled = streger.frustumCulled = false;
  atomer.renderOrder = 2;
  streger.renderOrder = 1;
  g.add(streger, atomer);
  g.visible = false;
  return { g, u, antal: slags.length };
}

// ---------- Bølgen ad to veje ----------
const VEJ = { x: 7.4, y: 1.35, midt: 3.0 }; // halv længde, hvor langt vejene er fra hinanden, og højden i billedet
const vejY = (x) => VEJ.y * blød((5.2 - Math.abs(x)) / 2.6);
function lavBølge() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uX: { value: 0 }, uT: { value: 0 }, uA: { value: 0 }, uB: { value: 1.25 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uX, uT, uA, uB; varying vec2 vP;
      void main() {
        float s = smoothstep(0.0, 1.0, (5.2 - abs(vP.x)) / 2.6) * ${VEJ.y.toFixed(2)};
        float d = (vP.x - uX) / uB;
        float op = exp(-pow((vP.y - s) / 0.5, 2.0)), ned = exp(-pow((vP.y + s) / 0.5, 2.0));
        float to = clamp(s / 0.5, 0.0, 1.0);
        float sky = exp(-d * d) * mix(max(op, ned), (op + ned) * 0.85, to);
        float ryk = 0.8 + 0.2 * cos(vP.x * 9.0 - uT * 7.0);
        vec3 c = mix(vec3(0.10, 0.36, 0.95), vec3(0.45, 0.80, 1.0), sky);
        gl_FragColor = vec4(c * sky * ryk * uA * 0.95, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(VEJ.x * 2 + 2, 5), mat);
  m.position.set(0, VEJ.midt, 0.2);
  m.renderOrder = 5;
  return m;
}
const vejPunkter = (s) => Array.from({ length: 49 }, (_, i) => { const x = -VEJ.x + (i / 48) * VEJ.x * 2; return [x, VEJ.midt + s * vejY(x), 0.1]; });

export function lavSandkorn(gruppe, { T, linje, knapper, ROLIG, lille }) {
  const g = new THREE.Group();
  gruppe.add(g);
  const k = lille ? 1.3 : 0.85; // skiltenes størrelse
  const navn = (tekst, farve, x, y, s = k) => { const n = lavSkilt(tekst, farve, s); n.position.set(x, y, 1); n.renderOrder = 9; n.material.depthTest = false; return n; };

  // Luppen: et rundt, svagt lys bag kornene og en mørk kant
  const lup = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: 1 }, uR: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA, uR; varying vec2 vP; void main() {
      float r = length(vP) / (${LUP_R.toFixed(1)} * uR);
      float ned = 1.0 / (1.0 + 0.45 * (uR - 1.0));
      vec3 felt = mix(vec3(0.050, 0.075, 0.105) * ned, vec3(0.012, 0.018, 0.032) * ned, smoothstep(0.0, mix(0.35, 1.0, ned), r));
      float ring = exp(-pow((r - 1.0) / 0.012, 2.0));
      vec3 c = mix(felt, vec3(0.003, 0.004, 0.010), smoothstep(0.985, 1.0, r)) + vec3(0.16, 0.20, 0.26) * ring;
      gl_FragColor = vec4(c, uA);
      #include <colorspace_fragment>
    }`,
  }));
  lup.position.z = -9; // (regnet om, så ringen er LUP_R på skærmen i planet z = 0)
  lup.renderOrder = 0.6;
  g.add(lup);

  // Kornene
  const korn = [lavKorn(8113), lavKorn(3301)];
  korn[0].rotation.set(0.3, 0.4, 0.2);
  korn[1].rotation.set(-0.4, 2.1, -0.5);
  g.add(...korn);
  const FØR = [[-2.5, 0.35, 2.1], [2.55, -0.25, 1.95]]; // x, y og størrelse under luppen
  const EFTER = [[KOL[3], PAR_Y + AFST, 0.95], [KOL[3], PAR_Y - AFST, 0.9]];

  // De tre par, nogen har målt på
  const metal = (farve, ru) => new THREE.MeshStandardMaterial({ color: farve, metalness: 0.9, roughness: ru, transparent: true, envMapIntensity: 1.1 });
  const N = LAV_KVALITET ? 28 : 44;
  const kugle = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, N, N), m);
  const TING = {
    bly: () => { const m = metal(0x737a88, 0.5); return [kugle(1.25, m), kugle(0.62, m)]; },
    guld: () => { const m = metal(0xb27f2a, 0.36); return [kugle(0.95, m), kugle(0.95, m)]; },
    plade: () => { const m = metal(0x7f8ca6, 0.2); const p = () => { const x = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 2.1), m); x.rotation.set(0.42, 0.5, 0, 'XYZ'); return x; }; return [p(), p()]; },
  };
  const par = TRÆKKER.map((x, i) => {
    const pg = new THREE.Group();
    const ting = TING[x.id]?.() ?? [];
    ting.forEach((t, n) => { t.position.set(KOL[i], PAR_Y + (n ? -AFST : AFST), 0); t.renderOrder = 4; pg.add(t); });
    // De to pile er lige lange: De trækker lige hårdt i hinanden
    const pile = new THREE.Group();
    pile.add(stregPil([KOL[i], PAR_Y + 1.12], [KOL[i], PAR_Y + 0.2], { målt: x.målt }), stregPil([KOL[i], PAR_Y - 1.12], [KOL[i], PAR_Y - 0.2], { målt: x.målt }));
    pg.add(pile, navn(x.navn, x.målt ? '#cfe0f5' : '#cdd8ee', KOL[i], PAR_Y - 4.1, k * 0.86), navn(x.målt ? `${T.navne.målt} ${x.år}` : T.navne.regnet, x.målt ? '#6fb9ff' : '#c4cbdc', KOL[i], PAR_Y - 4.1 - k * 0.72, k * 0.74));
    g.add(pg);
    return { x, pg, pile, sæt: lavToning(pg), sætPile: null };
  });
  // Mærket mellem pladerne og sandkornene
  const mærke = new THREE.Group();
  const MX = (KOL[2] + KOL[3]) / 2;
  mærke.add(fuld([[MX, 4.7, -0.2], [MX, -4.4, -0.2]], new THREE.Color(0.95, 0.72, 0.25), { bredde: 2.4 }), navn(T.navne.stop, '#ffd257', lille ? 3.6 : MX, 5.7, k * 0.9));
  g.add(mærke);
  const sætMærke = lavToning(mærke);
  const st = stempel('GÆT', 1.5);
  g.add(st.sprite);

  // Under dykket
  const gitter = lavGitter();
  g.add(gitter.g);
  const atom = kugle(0.55, new THREE.MeshStandardMaterial({ color: 0xa8956e, roughness: 0.45, transparent: true, depthTest: false }));
  atom.renderOrder = 6;
  atom.visible = false;
  const skær = glød(new THREE.Color(0.3, 0.6, 1.0), 3.4, 0);
  skær.renderOrder = 5;
  g.add(atom, skær);
  const vej = new THREE.Group();
  vej.add(fuld(vejPunkter(1), new THREE.Color(0.10, 0.24, 0.5), { bredde: 1.6 }), fuld(vejPunkter(-1), new THREE.Color(0.10, 0.24, 0.5), { bredde: 1.6 }));
  g.add(vej);
  const sætVej = lavToning(vej);
  const bølge = lavBølge();
  g.add(bølge);
  const bud = lavBud(T, k, navn);
  g.add(bud.g);

  let fase = 'før'; // før, par, dyk, bølge
  let t = 0; // sekunder i fasen
  let nu = null; // linjen, der venter: { om, tekst }
  let toning = 0; // "Reducer bevægelse": sekunder tilbage af toningen
  const skift = (ny) => { fase = ny; t = 0; };
  const knapDyk = () => knapper([{ tekst: T.knapDyk, id: 'dyk', gør: dyk }]);

  function dyk() {
    lyd.klik();
    st.skjul();
    linje('');
    nu = null;
    knapper([]);
    if (ROLIG) { iBølgen(); return; }
    skift('dyk');
    lyd.sus(DYK.flyv);
  }
  function iBølgen() {
    skift('bølge');
    linje(T.vej);
    nu = { om: læsetid(T.vej), tekst: T.bud };
    knapper([{ tekst: T.knapOp, id: 'op', gør: op }]);
  }
  function op() {
    lyd.klik();
    skift('par');
    t = PAR_TID + 1; // (parrene står der med det samme)
    toning = 0.4;
    nu = null;
    linje(T.par);
    knapDyk();
  }

  function trin(valgt, skifter) {
    if (valgt === null) { // før gættet
      if (fase !== 'før' || skifter) { skift('før'); st.skjul(); nu = null; }
      linje(T.korn);
      knapper([]);
      return;
    }
    if (fase === 'før') {
      skift('par');
      st.sprite.position.set(0, 1.0, 3);
      st.slå(ROLIG);
      linje(T.par);
    } else if (skifter) linje(fase === 'bølge' ? T.vej : T.par);
    if (fase === 'par') knapDyk();
  }

  const L = KVARTS.c * AR;
  function opdater(dt, tid) {
    t += dt;
    toning = Math.max(0, toning - dt);
    if (nu && (nu.om -= dt) <= 0) { const { tekst } = nu; nu = null; linje(tekst); }
    st.opdater(dt);
    const f = fase === 'før' ? 0 : fase === 'par' ? (ROLIG ? 1 : blød((t - 0.55) / PAR_TID)) : 1; // kornene på plads
    const inde = fase === 'dyk' ? blød(t / DYK.ind) : fase === 'bølge' ? 1 : 0;
    const ind = 1 - toning / 0.4;

    // Kornene: under luppen, i rækken, eller så store, at man er inde i det øverste
    korn.forEach((x, i) => {
      const [ax, ay, as] = FØR[i], [bx, by, bs] = EFTER[i];
      const vokser = i === 0 && fase === 'dyk' ? 10 ** (1.55 * (t / DYK.ind) ** 2) : 1;
      const til = i === 0 ? blød(t / DYK.ind) * (fase === 'dyk') : 0;
      x.position.set(bland(bland(ax, bx, f), 0, til), bland(bland(ay, by, f), 0, til), i === 0 && fase === 'dyk' ? -8 * til : 0);
      x.scale.setScalar(bland(as, bs, f) * vokser);
      if (!ROLIG) x.rotation.y += dt * (i ? -0.1 : 0.12);
      const a = fase === 'bølge' ? 0 : i === 0 ? 1 - blød((t / DYK.ind - 0.72) / 0.28) * (fase === 'dyk') : 1 - inde * 2;
      x.visible = a > 0.005;
      x.material.uniforms.uA.value = Math.max(0, a) * ind;
    });
    lup.material.uniforms.uA.value = 1;
    lup.material.uniforms.uR.value = 1 + 5 * f; // (luppens kant glider ud af billedet)

    // Parrene kommer ét efter ét fra venstre, og sandkornenes stiplede pile til sidst
    par.forEach((p, i) => {
      const a = fase === 'par' ? (ROLIG ? 1 : blød((t - 0.9 - i * 0.45) / 0.5)) : fase === 'dyk' ? 1 - inde * 1.6 : 0;
      p.sæt(Math.max(0, a) * ind);
      if (!ROLIG && p.x.id !== 'sand' && p.pg.visible) p.pg.children[0].rotation.y = p.pg.children[1].rotation.y = 0.5 + Math.sin(tid * 0.4 + i) * 0.15;
    });
    sætMærke(fase === 'par' ? (ROLIG ? 1 : blød((t - 2.9) / 0.5)) * ind : 0);
    // Stemplet lander midt i billedet og glider op over sandkornene, når parrene kommer
    if (fase === 'par' && !ROLIG) { const s = blød((t - 0.75) / 0.8); st.sprite.position.set(bland(0, KOL[3], s), bland(1.0, 4.4, s), 3); if (t > 0.8) st.sprite.scale.set(bland(1.5, 0.75, s) * (256 / 112), bland(1.5, 0.75, s), 1); }
    else if (fase === 'par') { st.sprite.position.set(KOL[3], 4.4, 3); st.sprite.scale.set(0.75 * (256 / 112), 0.75, 1); }
    if (fase === 'par') st.sprite.material.opacity *= bland(1, 0.7, ROLIG ? 1 : blød((t - 0.75) / 0.8)); // (lille og hvid: ellers gløder den, så ordet ikke kan læses)
    st.sprite.visible = fase === 'par' && ind > 0.5;

    // Atomerne: række efter række, og så står de stille
    if (fase === 'dyk') {
      const s = Math.max(0, t - DYK.ind * 0.7);
      const fart = Math.min(1, s / (DYK.flyv - DYK.ind * 0.7));
      gitter.u.uZ.value = L * 7 * (fart * (2 - fart)); // (bremser ned og stopper helt på en gentagelse)
      gitter.u.uA.value = blød((t - DYK.ind * 0.7) / 0.35) * (1 - blød((t - DYK.flyv - 0.4) / 0.45));
      gitter.g.visible = gitter.u.uA.value > 0.003;
      gitter.u.uPx.value = pxHøjde() * 0.5;
      const ud = blød((t - DYK.flyv) / (DYK.ud - DYK.flyv));
      atom.visible = t > DYK.flyv - 0.1;
      atom.material.opacity = blød((t - DYK.flyv + 0.1) / 0.3);
      atom.position.set(bland(1.9, -VEJ.x + 0.8, ud), bland(-0.6, VEJ.midt, ud), bland(3, 0.4, ud));
      atom.scale.setScalar(bland(0.8, 1, ud));
      if (t >= DYK.ud) { iBølgen(); lyd.opdaget(); }
    } else gitter.g.visible = false;
    if (fase === 'bølge') {
      // Atomet bliver til sin bølge, der går ad begge veje og samles igen. En runde er 6,5 s
      const s = ROLIG ? 3.2 : t % 6.5;
      const først = t < 6.5 && !ROLIG;
      const x = bland(-VEJ.x + 0.8, VEJ.x - 0.6, Math.min(1, Math.max(0, (s - 0.7) / 5)));
      const u = bølge.material.uniforms;
      u.uX.value = x;
      u.uT.value = ROLIG ? 0 : tid;
      u.uB.value = ROLIG ? 2.6 : 1.25;
      u.uA.value = blød((s - 0.2) / 0.6) * (1 - blød((s - 5.7) / 0.7)) * (ROLIG ? blød(t / 0.4) : 1);
      atom.visible = !ROLIG && (først ? s < 0.9 : s < 0.9 || s > 5.7);
      atom.position.set(s > 3 ? VEJ.x - 0.6 : -VEJ.x + 0.8, VEJ.midt, 0.4);
      atom.scale.setScalar(1);
      atom.material.opacity = s > 3 ? blød((s - 5.7) / 0.5) * (1 - blød((s - 6.2) / 0.3)) : (først ? 1 : blød(s / 0.2)) * (1 - blød((s - 0.3) / 0.6));
    } else if (fase !== 'dyk') atom.visible = false;
    skær.visible = atom.visible;
    skær.position.copy(atom.position);
    skær.material.opacity = 0.3 * atom.material.opacity;
    bølge.visible = fase === 'bølge';
    sætVej(fase === 'bølge' ? blød(t / 0.6) : 0);
    bud.opdater(dt, tid, fase === 'bølge' ? blød((t - (ROLIG ? 0.2 : læsetid(T.vej) - 0.4)) / 0.6) : 0, ROLIG);
  }
  let hent = () => 800;
  const pxHøjde = () => hent();

  return {
    g,
    trin,
    opdater,
    sætHøjde: (f) => { hent = f; }, // (lærredets højde i pixel, til atomernes størrelse)
    // Et tryk under dykket springer til bølgen
    tryk: () => { if (fase === 'dyk') iBølgen(); },
    test: () => ({
      fase, stempel: st.sprite.visible && st.landet(), mærke: mærke.visible, atomer: gitter.antal,
      pile: par.filter((p) => p.pg.visible).map((p) => ({ id: p.x.id, stiplet: p.pile.children.map((x) => x.userData.stiplet) })),
      bud: bud.test(),
    }),
  };
}

// ---------- De tre bud ----------
// Tre lige store billeder på én gang: bølgens to steder (blå) og en lille kugle, der bliver trukket. Alt om tyngdekraften er
// stiplet. Alle tre bruger den samme tid.
function lavBud(T, k, navn) {
  const g = new THREE.Group();
  const B = 5.5, H = 4.0, MY = -2.55;
  const Y = 0.95, SX = -1.55, KX = 1.7; // bølgens to steder og kuglens plads i billedet
  const kuglegeo = new THREE.SphereGeometry(0.27, 24, 18);
  const alle = [];
  const BUD = [
    { id: 'begge', navn: T.navne.begge, til: [[SX, Y], [SX, -Y]], lys: [1, 1] },
    { id: 'midten', navn: T.navne.midten, til: [[SX, 0]], lys: [1, 1] },
    { id: 'ene', navn: T.navne.ene, til: [[SX, Y]], lys: [1, 0] },
  ];
  BUD.forEach((b, i) => {
    const bg = new THREE.Group();
    bg.position.set((i - 1) * 6, MY, 0);
    const x = B / 2, y = H / 2;
    bg.add(stiplet([[-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0], [-x, -y, 0]], { bredde: 1.4, streg: 0.26, mellem: 0.2 }));
    bg.children[0].material.opacity = 0.55;
    const sky = [Y, -Y].map((sy, n) => { const s = glød(new THREE.Color(0.25, 0.6, 1.1), 1.7, 0.85); s.position.set(SX, sy, 0.1); s.renderOrder = 5; s.userData.lys = b.lys[n]; bg.add(s); return s; });
    if (b.id === 'midten') { // stedet midt imellem, hvor der ikke er noget
      const p = Array.from({ length: 25 }, (_, n) => [SX + Math.cos((n / 24) * 6.2832) * 0.28, Math.sin((n / 24) * 6.2832) * 0.28, 0.2]);
      bg.add(stiplet(p, { bredde: 2, streg: 0.12, mellem: 0.09 }));
    }
    // Pilen fra kuglen mod det, der trækker
    for (const [tx, ty] of b.til) {
      const l = Math.hypot(tx - KX, ty), ux = (tx - KX) / l, uy = ty / l;
      bg.add(stregPil([KX + ux * 0.55, uy * 0.55], [KX + ux * (l - 0.75), uy * (l - 0.75)], { målt: false, bredde: 3.4, z: 0.3, hoved: 0.32 }));
    }
    const kugler = b.til.map(() => { const m = new THREE.Mesh(kuglegeo, new THREE.MeshStandardMaterial({ color: 0xa9b0bd, roughness: 0.4, transparent: true, opacity: b.til.length > 1 ? 0.6 : 1 })); m.renderOrder = 6; bg.add(m); return m; });
    const n = navn(b.navn, '#cdd8ee', 0, -y - k * 0.55, k * 0.86);
    bg.add(n);
    g.add(bg);
    alle.push({ ...b, bg, sky, kugler, sæt: lavToning(bg) });
  });
  g.visible = false;
  let alfa = 0;
  return {
    g,
    opdater(dt, tid, a, ROLIG) {
      alfa = a;
      g.visible = a > 0.004;
      if (!g.visible) return;
      const s = ROLIG ? 0.45 : blød(((tid % 4.5) - 0.8) / 2.4) * (1 - blød(((tid % 4.5) - 4.0) / 0.5)); // kuglen bliver trukket
      for (const b of alle) {
        b.sæt(a);
        // I det sidste bud er bølgen faldet sammen til den ene vej
        for (const x of b.sky) x.material.opacity = 0.85 * a * (x.userData.lys || 0.1);
        b.kugler.forEach((m, n) => { const [tx, ty] = b.til[n]; m.position.set(bland(KX, tx, s * 0.3), bland(0, ty, s * 0.3), 0.5); });
      }
    },
    test: () => ({ alfa, antal: alle.length, mål: alle.map((b) => [B, H, b.bg.scale.x]), vist: alle.map((b) => b.bg.visible), pile: alle.map((b) => b.til.length) }),
  };
}
