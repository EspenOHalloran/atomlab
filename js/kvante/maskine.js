// Kvantecomputeren fra Blender ("den gyldne lysekrone") i Kvantefysiks tur "Pilen på kuglen", trin 1 (docs/kode/kvante-4.md). Formerne og
// pladserne ligger i billeder/kvante/maskine.glb (billeder/kvante/lav_maskine.py), og det, der gentages (stænger, ledninger, skruer), er én form
// tegnet mange gange. Det er vores egen form af den slags maskine, der skal være iskold, uden et firmas mærke.
//
// Lyset: Guldet spejler et lille studie med store, bløde lamper, der laves her (de samme lamper som i studie() i scriptet). Ingen af scenens
// lamper rammer det. Hvor mørkt der er nede mellem ledningerne, er bagt: i et billede på pladerne og i hvert punkt og hver plads på resten.
import * as THREE from 'three';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { bagt, lavMappe, tekstur, ende } from '../blender/bagt.js';
import { hentBlob } from '../hentning.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MAPPE = lavMappe('kvante');
const NAVN = 'maskine-blender';
export const SKALA = 3; // kameraet kan ikke komme tættere på end 4, så maskinen er gjort stor nok til, at chippen kan fylde billedet
const LYS = { rumlys: [0, 0, 0], bund: [0, 0, 0], loft: 0.92 };

// Studiet: [bredde, højde, plads, farve, styrke], og hver flade vender mod maskinens midte
const LAMPER = [
  [9, 9, [0, 13.5, 3], [1.0, 0.90, 0.76], 4.5],
  [4, 13, [-9, 0.5, 6], [1.0, 0.88, 0.70], 5.0],
  [2.4, 13, [9.5, 0.5, 3], [0.62, 0.78, 1.0], 4.0],
  [7, 5, [0, -9.5, 5], [1.0, 0.72, 0.46], 0.7],
  [15, 14, [5, 2, 22], [1.0, 0.86, 0.68], 1.5],
  [9, 10, [3, 1.5, -11], [0.45, 0.60, 1.0], 0.8],
];
// Pladerne ligger mellem hinanden og ser mest guld og kobber, når man ser på dem fra siden. Den varme væg hele vejen rundt er det, de spejler
// (de kan ikke spejle selve maskinen).
const VARM_VÆG = [[15, 6, [-3, 3.6, -16], [1.0, 0.64, 0.32], 0.8], [16, 5, [-17, 2.5, -4], [1.0, 0.66, 0.34], 0.6]];
function studie(ekstra = []) {
  const scene = new THREE.Scene();
  scene.background = ekstra.length ? new THREE.Color(0.15, 0.09, 0.045) : new THREE.Color(0.016, 0.018, 0.030);
  const net = [...LAMPER, ...ekstra].map(([b, h, plads, farve, styrke]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...farve).multiplyScalar(styrke), side: THREE.DoubleSide }));
    m.position.set(...plads);
    m.lookAt(0, 0, 0);
    scene.add(m);
    return m;
  });
  const p = new THREE.PMREMGenerator(verden.renderer);
  const mål = p.fromScene(scene, 0.015, 0.1, 100);
  p.dispose();
  for (const m of net) { m.geometry.dispose(); m.material.dispose(); }
  return mål.texture;
}

export async function hentMaskine() {
  const [gltf, lys] = await Promise.all([
    hentBlob(new URL(`maskine${ende}.glb`, MAPPE).href).then((b) => b.arrayBuffer()).then((b) => new GLTFLoader().parseAsync(b, '')),
    tekstur(MAPPE, 'maskine-lys', true),
  ]);
  const { mat, pladser, plader, chipY } = gltf.asset.extras;
  const rum = studie();
  const rumPlader = studie(VARM_VÆG);
  const uLampe = { value: 1 };
  const uniforms = () => ({ uLampe, uSelv: { value: 0 }, uBlod: { value: 0 }, uRumMat: { value: 1.6 }, uRumGlans: { value: 1 } });
  const lav = (p, slags = 'metal') => bagt(new THREE.MeshStandardMaterial({ envMap: rum, ...p }), slags, uniforms(), { navn: NAVN, lys: LYS });
  const M = {
    guld: lav({ metalness: 1, roughness: 0.2 }),
    blank: lav({ metalness: 1, roughness: 0.24 }),
    plade_guld: lav({ metalness: 1, roughness: 0.24, map: lys, envMap: rumPlader }),
    plade_blank: lav({ metalness: 1, roughness: 0.36, map: lys }),
    chip: lav({ metalness: 0, roughness: 0.22 }, 'lak'),
    lys: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.30, 0.46, 0.62) }),
    qubit: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), // (farven er i hver plads)
  };

  const gruppe = new THREE.Group();
  gruppe.scale.setScalar(SKALA);
  const m = new THREE.Matrix4();
  const drej = new THREE.Quaternion();
  const vendt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
  const OP = new THREE.Vector3(0, 1, 0);
  const farve = new THREE.Color();
  let qubits = null;
  for (const [navn, slags] of Object.entries(mat)) {
    const form = gltf.scene.getObjectByName(navn);
    const g = form.geometry;
    const materiale = navn === 'qubit' ? M.qubit : navn.startsWith('plade_') ? M[`plade_${slags}`] : M[slags];
    const liste = pladser[navn];
    let net;
    if (liste) {
      net = new THREE.InstancedMesh(g, materiale, liste.length);
      // Formen er pakket (KHR_mesh_quantization), så dens egen plads og størrelse ganges på hver plads
      form.updateMatrix();
      liste.forEach(([x, y, z, v, a, b, c, vend, r, gr, bl], i) => {
        drej.setFromAxisAngle(OP, v);
        if (vend) drej.multiply(vendt);
        m.compose(new THREE.Vector3(x, y, z), drej, new THREE.Vector3(a, b, c)).multiply(form.matrix);
        net.setMatrixAt(i, m);
        net.setColorAt(i, farve.setRGB(r / 255, gr / 255, bl / 255));
      });
      net.computeBoundingSphere();
    } else {
      net = new THREE.Mesh(g, materiale);
      net.position.copy(form.position);
      net.scale.copy(form.scale);
    }
    if (navn === 'qubit') qubits = net;
    net.name = navn;
    gruppe.add(net);
  }

  // Qubitterne lyser svagt, og den midterste (som turen går ind i) stærkere: styrke 0-1
  function sætQubits(styrke = 0) {
    for (let i = 0; i < qubits.count; i++) qubits.setColorAt(i, farve.setRGB(0.42, 0.68, 0.92).multiplyScalar(i === 4 ? 0.75 + 1.1 * styrke : 0.75 - 0.4 * styrke));
    qubits.instanceColor.needsUpdate = true;
  }
  sætQubits(0);

  return {
    gruppe,
    plader, // [navn, y, radius] oppefra
    chipY,
    sætQubits,
    // Lyset på maskinen, 0-1 (når den toner ud)
    sætLys(x) { uLampe.value = x; },
    teksturer: () => [lys, rum, rumPlader],
    LAV: LAV_KVALITET,
  };
}
