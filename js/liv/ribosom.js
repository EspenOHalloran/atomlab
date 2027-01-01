// Ribosomet og budbringerne (tRNA) til Livs "Fra opskrift til protein" (js/liv/protein.js) og det bløde, våde lys, de deler med cellen.
// - Ribosomets to dele kommer fra Blender (billeder/liv/lav_ribosom.py): hoved, næb og platform på den lille, midterknold, to stilke og en
//   tunnel på den store. Det er åbnet foran med et plan (uSnit) for hver del, så man ser RNA'et, budbringerne og kæden i tunnelen.
//   Snitfladen er bagsiden af formen, farvet efter det sted, synslinjen rammer planet. Mangler filen, er de to dele glatte æg (reserven).
// - En budbringer er RNA, der er foldet til et L: to snoede stykker, der mødes i knæet. Nederst sidder tre baser (de passer til ordet),
//   og i den anden ende byggestenen. Snoningen følger de kendte mål for RNA (ca. 11 trin pr. omgang), resten er tegnet.
// Farverne er mørke nok til, at gløden ikke gør dem hvide. Navne i shaderne har kun ASCII-tegn.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { hentBlob } from '../hentning.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { hentStøj, GLSL_STØJ, GLSL_LYS, SLUT } from './vaeske.js';

// Lyset kommer fra øverst til venstre for den, der ser (som i cellen), så her regnes alt set fra kameraet
const LYS = { value: new THREE.Vector3(-0.42, 0.68, 0.60).normalize() };
const SNIT = { lille: -0.75, stor: -1.0 }; // her er de to dele åbnet (z)
const HEL = 6.5; // uden snit
const ÅBN = 1.3; // sekunder om at åbne ribosomet
const VENT = 3; // sekunder, før de glatte æg kommer i stedet for modellen
const TON = 0.5; // sekunder om at tone frem, når modellen kom for sent
const FARVE = {
  lille: [0x1f5f82, 0x47838c, 0x184a64], // RNA, proteiner og snitfladen
  stor: [0x5f4fae, 0x9478b8, 0x3d3278],
};

// ---------- Lyset på kugler, pinde og budbringere ----------
// Samme brug som et almindeligt materiale: uOpacitet toner, og instanceColor eller punkternes farve giver farven. Kanterne er mørkere, så
// kuglerne skiller sig ud fra hinanden
export function vådtMateriale({ punktfarve = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uLys: LYS, uOpacitet: { value: 1 }, uFarve: { value: new THREE.Color(1, 1, 1) }, uDrej: { value: 0 } },
    defines: punktfarve ? { PUNKTFARVE: '' } : {},
    vertexShader: /* glsl */ `
      uniform vec3 uFarve;
      #ifdef PUNKTFARVE
      attribute vec3 farve;
      uniform float uDrej;
      #endif
      varying vec3 vN; varying vec3 vV; varying vec3 vFarve;
      void main() {
        vec4 p = vec4(position, 1.0);
        vec3 n = normal;
        vFarve = uFarve;
        #ifdef PUNKTFARVE
        vFarve *= farve;
        // Budbringeren vrides om sin stilk, så foden følger RNA'et, mens armen peger ind mod det sted, kæden bygges
        float a = uDrej * smoothstep(1.2, 3.0, p.y);
        mat3 vrid = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a));
        p.xyz = vrid * p.xyz;
        n = vrid * n;
        #endif
        #ifdef USE_INSTANCING
        mat3 im = mat3(instanceMatrix);
        n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
        p = instanceMatrix * p;
        #endif
        #ifdef USE_INSTANCING_COLOR
        vFarve *= instanceColor;
        #endif
        vec4 mv = modelViewMatrix * p;
        vN = normalMatrix * n;
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_LYS}
      uniform float uOpacitet;
      varying vec3 vN; varying vec3 vV; varying vec3 vFarve;
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float ind = clamp(dot(n, v), 0.0, 1.0);
        gl_FragColor = vec4(belys(vFarve * 0.5, n, v, 0.55 + 0.45 * ind, 0.25), uOpacitet);
        ${SLUT}
      }`,
    transparent: true,
  });
}

// ---------- Ribosomet ----------
function delMateriale([rna, protein, snit], start) {
  const lin = (f) => ({ value: new THREE.Color(f) });
  return new THREE.ShaderMaterial({
    uniforms: {
      uLys: LYS, uStoj: { value: hentStøj() }, uOpacitet: { value: 1 }, uSnit: { value: start },
      uRna: lin(rna), uProtein: lin(protein), uSnitfarve: lin(snit),
    },
    vertexShader: /* glsl */ `
      attribute vec4 color;
      varying vec3 vN; varying vec3 vV; varying vec3 vLok; varying vec2 vTal; varying vec3 vKam;
      void main() {
        vLok = position;
        vTal = color.rg;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal;
        vV = -mv.xyz;
        vKam = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_STØJ}
      ${GLSL_LYS.replace('* 0.55 +', '* 0.10 +').replace('* 0.10;', '* 0.04;') /* mat: ellers blinker de mange knolde */}
      uniform float uOpacitet; uniform float uSnit;
      uniform vec3 uRna; uniform vec3 uProtein; uniform vec3 uSnitfarve;
      varying vec3 vN; varying vec3 vV; varying vec3 vLok; varying vec2 vTal; varying vec3 vKam;
      void main() {
        if (vLok.z > uSnit) discard;
        vec3 c;
        float over = uSnit - vLok.z;
        if (gl_FrontFacing) {
          vec3 n = normalize(vN), v = normalize(vV);
          float ao = vTal.x * vTal.x;
          vec3 farve = mix(uRna, uProtein, vTal.y * 0.8) * (0.72 + 0.5 * stoj(vLok * 1.9));
          c = belys(farve * 0.5, n, v, 0.12 + 0.88 * ao, 0.3);
          c += uProtein * 0.35 * smoothstep(0.16, 0.0, over); // kanten af snittet
        } else {
          // Formen er skåret over: Farven slås op der, hvor synslinjen rammer planet, så fladen ligger stille, når man drejer
          vec3 ret = vLok - vKam;
          vec3 p = vKam + ret * ((uSnit - vKam.z) / (abs(ret.z) < 0.001 ? 0.001 : ret.z));
          float s = stoj(p * 1.15) * 0.65 + stoj(p * 2.6 + 7.0) * 0.35;
          float klump = smoothstep(0.46, 0.56, s);
          c = uSnitfarve * (0.34 + 0.40 * klump) + uRna * 0.10 * smoothstep(0.09, 0.0, abs(s - 0.5));
        }
        gl_FragColor = vec4(c, uOpacitet);
        ${SLUT}
      }`,
    transparent: true,
    side: THREE.DoubleSide,
  });
}

function æg(rx, ry, rz, y, z) {
  const geo = new THREE.SphereGeometry(1, 40, 28);
  geo.scale(rx, ry, rz);
  geo.translate(0, y, z);
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 4).fill(1), 4));
  return geo;
}

// { gruppe, hent(aktiv), opdater(dt, fremme, åben), sæt(alfa, fra hinanden), slags(), test() }
export function lavRibosom() {
  const gruppe = new THREE.Group();
  const dele = {};
  for (const navn of ['lille', 'stor']) {
    dele[navn] = new THREE.Mesh(new THREE.BufferGeometry(), delMateriale(FARVE[navn], HEL));
    dele[navn].frustumCulled = false;
    gruppe.add(dele[navn]);
  }
  gruppe.visible = false;
  let hentet = null; // løftet om modellen
  let slags = null; // 'blender' eller 'æg', når formerne er der
  let ventet = 0;
  let frem = 1;
  let åbnet = 0; // 0 = helt, 1 = åbnet

  function klæd(ny, former) {
    for (const navn of ['lille', 'stor']) {
      dele[navn].geometry.dispose();
      dele[navn].geometry = former[navn];
    }
    slags = ny;
  }
  return {
    gruppe,
    // Hentes, når man begynder at se genet blive læst. aktiv(): er delen stadig fremme (til shaderne)?
    hent(aktiv) {
      hentet ??= hentBlob(`billeder/liv/ribosom${LAV_KVALITET ? '-lille' : ''}.glb`).then((b) => b.arrayBuffer())
        .then((b) => new GLTFLoader().parseAsync(b, 'billeder/liv/')).then((glb) => {
          const former = {};
          glb.scene.updateMatrixWorld(true);
          glb.scene.traverse((o) => { if (o.isMesh) former[o.name] = stil(o); });
          const byt = () => klæd('blender', former);
          if (slags === 'æg' && gruppe.visible) this.ventende = byt; // ikke under fingrene: byttes, når ribosomet er væk igen
          else byt();
          lavShadereFørst(gruppe, aktiv, { hovedtråd: false, alle: true });
        }).catch((fejl) => console.warn('Ribosomet fra Blender kunne ikke hentes:', fejl));
    },
    // alfa 0-1, og hvor langt de to dele er fra hinanden
    sæt(alfa, fra) {
      const a = alfa * frem;
      gruppe.visible = slags !== null && a > 0.01;
      dele.lille.position.y = -fra;
      dele.stor.position.y = fra;
      for (const d of Object.values(dele)) {
        d.material.uniforms.uOpacitet.value = a;
        d.material.depthWrite = a > 0.5;
      }
      if (!gruppe.visible && this.ventende) { this.ventende(); this.ventende = null; }
    },
    // fremme: ribosomet skal kunne ses nu. åben: det skal være åbnet (ellers er det helt)
    opdater(dt, fremme, åben) {
      if (fremme && !slags) {
        ventet += dt;
        frem = 0;
        if (ventet > VENT) klæd('æg', { lille: æg(4.6, 1.9, 3.8, -1.7, -0.6), stor: æg(6, 3.6, 4.8, 4.9, -1.6) });
      } else if (slags) frem = Math.min(1, frem + dt / TON);
      åbnet = åben ? (ROLIG ? 1 : Math.min(1, åbnet + dt / ÅBN)) : 0;
      const b = åbnet * åbnet * (3 - 2 * åbnet);
      for (const navn of ['lille', 'stor']) dele[navn].material.uniforms.uSnit.value = HEL + (SNIT[navn] - HEL) * b;
    },
    slags: () => slags,
    test: () => ({ slags, synlig: gruppe.visible, åbnet, snit: ['lille', 'stor'].map((n) => dele[n].material.uniforms.uSnit.value) }),
  };
}

// Modellens punkter med dens egen placering lagt ind, så shaderens vLok er i scenens retninger
function stil(o) {
  const fra = o.geometry;
  const n = fra.attributes.position.count;
  const geo = new THREE.BufferGeometry();
  const P = new Float32Array(3 * n), N = new Float32Array(3 * n), C = new Float32Array(4 * n);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(fra.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(P, 3 * i);
    v.fromBufferAttribute(fra.attributes.normal, i).applyMatrix3(nm).normalize().toArray(N, 3 * i);
    C[4 * i] = fra.attributes.color.getX(i);
    C[4 * i + 1] = fra.attributes.color.getY(i);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(C, 4));
  geo.setIndex(fra.index);
  return geo;
}

// ---------- Budbringerne ----------
// Budbringerens egne koordinater: y op fra RNA'et, x = 0 midt over ordet, knæet fremme (z > 0) og armen bagud mod det sted, kæden bygges
export const KNÆ = new THREE.Vector3(0, 3.75, 0.85);
export const TOP = new THREE.Vector3(0, 4.9, -2.01); // byggestenen
const TRÅD = new THREE.Color('#9d86d8').multiplyScalar(0.85); // den ene side af snoningen
const TRÅD2 = new THREE.Color('#6f7fd0').multiplyScalar(0.85); // den anden
const TRIN_FARVE = new THREE.Color('#5a5294').multiplyScalar(0.8);
const OP = new THREE.Vector3(0, 1, 0);
let budForm = null;

// Et snoet stykke fra a til b: to tråde om aksen. Giver punkterne på de to sider
function snoet(a, b, trin, start, radius = 0.42) {
  const akse = new THREE.Vector3().subVectors(b, a);
  const ret = akse.clone().normalize();
  const u = new THREE.Vector3(1, 0, 0).cross(ret).normalize();
  const w = new THREE.Vector3().crossVectors(ret, u);
  const sider = [[], []];
  for (let i = 0; i <= trin; i++) {
    for (const s of [0, 1]) {
      // Højresnoet, ca. 11 trin pr. omgang, og de to sider er ikke helt over for hinanden (som i RNA)
      const v = start + (i / 11) * 2 * Math.PI + s * 2.6;
      sider[s].push(a.clone().addScaledVector(akse, i / trin).addScaledVector(u, radius * Math.cos(v)).addScaledVector(w, radius * Math.sin(v)));
    }
  }
  return sider;
}

function lavBudForm(D) {
  const bund = new THREE.Vector3(0, 1.75, 0.16);
  const arm = new THREE.Vector3(0, 4.62, -1.35);
  const [n1, n2] = snoet(bund, KNÆ.clone().addScaledVector(new THREE.Vector3(0, -0.2, 0), 1), 12, 0.4);
  const [a1, a2] = snoet(KNÆ.clone().add(new THREE.Vector3(0, 0.12, -0.25)), arm, 12, 1.2);
  const k = (x, y, z) => new THREE.Vector3(x, y, z);
  // Hele tråden i ét stykke: fra enden med byggestenen ned gennem armen, ned i foden, rundt om de tre baser og op igen
  const ene = [...a1].reverse();
  const loop = [k(-D * 1.05, 1.3, 0.05), k(-D * 0.5, 1.12, 0), k(0, 1.08, 0), k(D * 0.5, 1.12, 0), k(D * 1.05, 1.3, 0.05)];
  const ned = [...n1].reverse();
  if (ned.at(-1).x > n2[0].x) loop.reverse();
  const hale = [k(0.05, 4.75, -1.65), TOP.clone()];
  const dele = [
    [[...ene, k(0.35, 3.95, 0.95), ...ned, ...loop, ...n2, k(-0.3, 4.1, 1.05), ...a2, ...hale], 0.15],
  ];
  const P = [], N = [], F = [], I = [];
  const læg = (geo, farve) => {
    const fra = P.length / 3;
    P.push(...geo.attributes.position.array);
    N.push(...geo.attributes.normal.array);
    const c = new THREE.Color();
    for (let i = 0; i < geo.attributes.position.count; i++) {
      farve(geo.attributes.uv.getX(i), c);
      F.push(c.r, c.g, c.b);
    }
    for (const i of geo.index.array) I.push(fra + i);
    geo.dispose();
  };
  for (const [pkt, r] of dele) {
    const kurve = new THREE.CatmullRomCurve3(pkt, false, 'centripetal');
    læg(new THREE.TubeGeometry(kurve, LAV_KVALITET ? 110 : 190, r, LAV_KVALITET ? 5 : 7), (u, c) => c.lerpColors(TRÅD, TRÅD2, THREE.MathUtils.smoothstep(u, 0.42, 0.58)));
  }
  // Trinene mellem de to sider
  const q = new THREE.Quaternion(), m = new THREE.Matrix4(), d = new THREE.Vector3();
  for (const [x, y] of [[n1, n2], [a1, a2]]) {
    for (let i = 0; i < x.length; i++) {
      d.subVectors(y[i], x[i]);
      const geo = new THREE.CylinderGeometry(0.085, 0.085, d.length(), 5, 1, true);
      m.compose(x[i].clone().add(y[i]).multiplyScalar(0.5), q.setFromUnitVectors(OP, d.normalize()), new THREE.Vector3(1, 1, 1));
      læg(geo.applyMatrix4(m), (u, c) => c.copy(TRIN_FARVE));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('farve', new THREE.Float32BufferAttribute(F, 3));
  geo.setIndex(I);
  return geo;
}

// D: afstanden mellem to baser, rBase og rPerle: deres størrelse. Giver { gruppe, krop (drejes), mats, baseMats, perle, perleMat }
export function lavBudbringer(D, rBase, rPerle) {
  budForm ??= lavBudForm(D);
  const gruppe = new THREE.Group();
  const krop = new THREE.Group();
  const mat = vådtMateriale({ punktfarve: true });
  krop.add(new THREE.Mesh(budForm, mat));
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
  const baseMats = [0, 1, 2].map((i) => {
    const bm = vådtMateriale();
    const b = new THREE.Mesh(cyl, bm);
    b.scale.set(rBase, 0.66, rBase);
    b.position.set((i - 1) * D, 0.74, 0);
    gruppe.add(b);
    return bm;
  });
  const perleMat = vådtMateriale();
  const perle = new THREE.Mesh(new THREE.SphereGeometry(rPerle, 18, 14), perleMat);
  perle.position.copy(TOP);
  krop.add(perle);
  gruppe.add(krop);
  gruppe.visible = false;
  // vinkel: hvor meget armen er drejet om stilken
  const drej = (vinkel) => {
    mat.uniforms.uDrej.value = vinkel;
    perle.position.copy(TOP).applyAxisAngle(OP, vinkel);
  };
  return { gruppe, krop, drej, mats: [mat, perleMat, ...baseMats], baseMats, perle, perleMat };
}
