// To qubits i Kvantefysik (turen "Pilen på kuglen", trin 4, og laboratoriet): to kugler med hver sin pil. Bindes de sammen, bliver
// pilene kortere og kortere, til de er væk, og et lysende bånd kommer frem imellem dem. Det er ikke pynt: Sammenfiltrede qubits har ingen
// pil hver for sig, og både pilenes længde og båndets styrke kommer fra regnestykket (js/data/kvantecomputer.js). Svarene lægges i et
// stativ med ti pladser: Er de to i et par ens, lyser pladsen bag dem.
// Lavet i koden og ikke i Blender, fordi pilene og båndet ændrer sig hele tiden (docs/kode/kvante-4.md).
import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { lyd } from '../lyd.js';
import { glød, blødTekstur } from '../kosmos/faelles.js';
import { lavKugle, R, MIDT_Y, SVAR_FARVE } from './kugle.js';
import { nyTilstand, kvartOmgang, bindDelvist, sammenfiltring, chanceEns, chanceFor0, pil, målAlle, erVandret, MÅL_PAR, PAR } from '../data/kvantecomputer.js';

const S = 0.8; // kuglernes størrelse i forhold til den ene kugle
const X = 1.72;
const Y = 1.62; // kuglernes midte
const BIND_TID = ROLIG ? 0.6 : 3.4; // s (stilguiden B10)
const DREJ_TID = ROLIG ? 0.35 : 0.95;
const FALD_TID = 0.6;
const RAD_Y = [-0.12, -0.52]; // stativets to rækker: venstre qubit øverst
const PLADS_X = (i) => (i - (MÅL_PAR - 1) / 2) * 0.42;
const blød = (u) => u * u * (3 - 2 * u);
const mellemrum = (nr) => Math.max(0.42, 1.0 * 0.86 ** nr);

const BAAND_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// Fire tynde bølger, der snor sig om hinanden fra midten af den ene kugle til midten af den anden. uVis er styrken (0-1), og de vokser ud fra enderne.
const BAAND_FRAG = `
uniform float uVis;
uniform float uTid;
uniform float uPuls;
uniform vec3 uSvar;
varying vec2 vUv;
void main() {
  float x = vUv.x;
  float y = (vUv.y - 0.5) * 2.0;
  float bred = pow(sin(3.14159 * x), 0.7);
  float naaet = smoothstep(0.0, 0.12, uVis * 0.62 - min(x, 1.0 - x));
  vec3 f = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float b = bred * (0.3 + 0.1 * k) * sin(x * (11.0 + 2.2 * k) + uTid * (1.5 + 0.35 * k) * (mod(k, 2.0) * 2.0 - 1.0) + k * 1.7);
    float d = abs(y - b);
    vec3 c = mix(vec3(0.35, 0.95, 1.35), vec3(1.2, 0.5, 1.35), k / 3.0);
    f += c * (0.011 / (d + 0.016) - 0.012) * 0.62;
  }
  f += vec3(0.3, 0.5, 0.9) * exp(-y * y * 9.0) * 0.16;
  f = max(f, 0.0) + uSvar * uPuls * exp(-y * y * 26.0) * 0.8;
  gl_FragColor = vec4(f * naaet * uVis * smoothstep(1.0, 0.75, abs(y)), 1.0);
}`;

export function lavPar({ rng }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  const kugler = [-1, 1].map((s) => {
    const k = lavKugle({ rør: false });
    k.gruppe.scale.setScalar(S);
    k.gruppe.position.set(s * X, Y - MIDT_Y * S, 0);
    gruppe.add(k.gruppe);
    return k;
  });

  // Båndet, og en blød glød, hvor pilene blev af
  const uBånd = { uVis: { value: 0 }, uTid: { value: 0 }, uPuls: { value: 0 }, uSvar: { value: new THREE.Color(0, 0, 0) } };
  const bånd = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 1.35), new THREE.ShaderMaterial({ uniforms: uBånd, vertexShader: BAAND_VERT, fragmentShader: BAAND_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  bånd.position.set(0, Y, 0);
  bånd.renderOrder = 4;
  gruppe.add(bånd);
  const kerner = [-1, 1].map((s) => {
    const g = glød(new THREE.Color(0.6, 0.75, 1.3), 1.1, 0);
    g.position.set(s * X, Y, 0);
    gruppe.add(g);
    return g;
  });

  // Stativet: en mørk plade med to rækker huller og en lysende plads bag hvert par, der er ens
  const mørk = new THREE.MeshStandardMaterial({ color: 0x141b2c, metalness: 0.55, roughness: 0.42 });
  const plade = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.96, 0.1), mørk);
  plade.position.set(0, (RAD_Y[0] + RAD_Y[1]) / 2, -0.08);
  const kant = new THREE.LineSegments(new THREE.EdgesGeometry(plade.geometry), new THREE.LineBasicMaterial({ color: new THREE.Color(0.1, 0.3, 0.5) }));
  kant.position.copy(plade.position);
  gruppe.add(plade, kant);
  const m4 = new THREE.Matrix4();
  const hul = new THREE.InstancedMesh(new THREE.TorusGeometry(0.135, 0.012, 8, 32), new THREE.MeshBasicMaterial({ color: 0x3b5478 }), MÅL_PAR * 2);
  for (let i = 0; i < MÅL_PAR * 2; i++) hul.setMatrixAt(i, m4.makeTranslation(PLADS_X(i >> 1), RAD_Y[i & 1], 0));
  gruppe.add(hul);
  const ensLys = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 1.15), new THREE.MeshBasicMaterial({ map: blødTekstur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), MÅL_PAR);
  const kugleNet = new THREE.InstancedMesh(new THREE.SphereGeometry(0.115, 20, 14), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.05 }), MÅL_PAR * 2);
  for (const n of [ensLys, kugleNet]) {
    n.setColorAt(0, new THREE.Color(1, 1, 1));
    n.count = 0;
    n.frustumCulled = false;
    gruppe.add(n);
  }

  let tilstand = nyTilstand(2);
  let klar = tilstand; // sådan stilles hvert par, før det måles
  let kø = []; // 'kvart', 'bind' eller { mål: n }
  let nu = null;
  let serie = null;
  let svarene = []; // [venstre, højre] for hvert par
  let kugle = []; // { t, sat } i samme rækkefølge som kugleNet
  let vis = 0; // båndets styrke, som den ses
  const farve = new THREE.Color();
  const p1 = new THREE.Vector3();

  const visPile = (medSpor = false) => kugler.forEach((k, q) => k.sætPil(pil(tilstand, q), { medSpor }));
  function ryd() {
    svarene = [];
    kugle = [];
    kugleNet.count = 0;
    ensLys.count = 0;
  }
  function forfra() {
    kø = [];
    nu = serie = null;
    ryd();
    tilstand = klar = nyTilstand(2);
    visPile();
  }
  function målPar() {
    const m = målAlle(klar, rng());
    tilstand = m.tilstand;
    visPile();
    m.svar.forEach((s, q) => { kugler[q].svar(s); kugle.push({ t: 0, sat: false, s }); });
    kugleNet.count = kugle.length;
    svarene.push(m.svar);
    uBånd.uPuls.value = sammenfiltring(klar);
    uBånd.uSvar.value.setRGB(...SVAR_FARVE[m.svar[0]]);
    lyd.streng(m.svar[0] ? 2 : 3);
  }
  function skridt(dt) {
    if (!nu && !serie) {
      const hvad = kø.shift();
      if (hvad?.mål) {
        ryd();
        serie = { mangler: hvad.mål, nr: 0, tid: 0.25 };
      } else if (hvad) {
        ryd();
        if (hvad === 'bind') tilstand = nyTilstand(2); // (de bindes sammen fra begge pile op)
        nu = { hvad, t: 0, fra: tilstand };
        lyd.spring(true);
      }
    }
    if (nu) {
      nu.t = Math.min(1, nu.t + dt / (nu.hvad === 'bind' ? BIND_TID : DREJ_TID));
      const u = blød(nu.t);
      tilstand = nu.hvad === 'bind' ? bindDelvist(u) : kvartDel(nu.fra, u);
      visPile(true);
      if (nu.t < 1) return;
      klar = tilstand;
      nu = null;
      return;
    }
    if (!serie) return;
    serie.tid -= dt;
    // Et nyt par stilles som det første, før der måles igen
    if (serie.nr && tilstand !== klar && serie.tid < mellemrum(serie.nr - 1) * 0.4) { tilstand = klar; visPile(); }
    if (serie.tid > 0) return;
    if (!serie.mangler) { serie = null; return; }
    målPar();
    serie.mangler--;
    serie.tid = serie.mangler ? mellemrum(serie.nr) : 0.9;
    serie.nr++;
  }
  // En del af en kvart omgang for dem begge
  const kvartDel = (t, u) => [0, 1].reduce((a, q) => kvartOmgang(a, q, u), t);

  function tegnKugler(dt) {
    let ændret = false;
    kugle.forEach((k, i) => {
      if (k.sat) return;
      ændret = true;
      k.t = Math.min(1, k.t + dt / FALD_TID);
      const q = i & 1;
      const u = blød(k.t);
      p1.set((q ? 1 : -1) * X, Y + (k.s ? -R : R) * S, 0.2);
      const x = PLADS_X(i >> 1);
      kugleNet.setMatrixAt(i, m4.makeTranslation(p1.x + (x - p1.x) * u, p1.y + (RAD_Y[q] - p1.y) * u * u, 0.05 + 1.3 * u * (1 - u)));
      kugleNet.setColorAt(i, farve.setRGB(...SVAR_FARVE[k.s]).multiplyScalar(k.t < 1 ? 1.15 : 0.55));
      if (k.t < 1) return;
      k.sat = true;
      if (!q) return;
      const nr = i >> 1;
      const [a, b] = svarene[nr];
      ensLys.setMatrixAt(nr, m4.makeTranslation(x, (RAD_Y[0] + RAD_Y[1]) / 2, -0.02));
      ensLys.setColorAt(nr, farve.setRGB(...SVAR_FARVE[a]).multiplyScalar(a === b ? 0.6 : 0));
      ensLys.count = nr + 1;
      ensLys.instanceMatrix.needsUpdate = ensLys.instanceColor.needsUpdate = true;
    });
    if (ændret) kugleNet.instanceMatrix.needsUpdate = kugleNet.instanceColor.needsUpdate = true;
  }

  const iGang = () => Boolean(nu || serie || kø.length || kugle.some((k) => !k.sat));
  const bundet = () => sammenfiltring(klar) > 0.99;
  const ens = () => svarene.filter(([a, b]) => a === b).length;

  return {
    gruppe,
    forfra,
    iGang,
    bundet,
    gør(hvad) { if (kø.length < 3) kø.push(hvad); },
    opdater(dt, tid, kamera) {
      for (let rest = dt; rest > 1e-6; rest -= 0.05) skridt(Math.min(0.05, rest));
      tegnKugler(dt);
      for (const k of kugler) k.opdater(dt, tid, kamera);
      const mål = sammenfiltring(tilstand);
      vis += nu ? mål - vis : (mål - vis) * (1 - Math.exp(-dt * 7));
      uBånd.uVis.value = vis;
      if (!ROLIG) uBånd.uTid.value = tid;
      uBånd.uPuls.value *= Math.exp(-dt * 5);
      bånd.visible = vis > 0.01;
      kerner.forEach((g) => { g.material.opacity = 0.55 * vis; });
    },
    skilt: () => ({ titel: PAR.skilt, tal: PAR.tal(svarene.length, ens()) }),
    panel() {
      const p = bundet() ? 'bundet' : erVandret(pil(klar)) ? 'løse' : pil(klar)[2] > 0 ? 'op' : 'ned';
      const pct = (x) => `${Math.round(x * 100)} %`;
      return { ...PAR.panel[p], tal: [[PAR.chance.ens, pct(chanceEns(klar))], [PAR.chance.nul, pct(chanceFor0(klar, 0))]] };
    },
    // Mærkerne i scenen: [navn, tekst, plads, hvor det står i forhold til pladsen]
    mærker(ud) {
      const [a, b] = [-X, X].map((x) => ud(x, Y + R * S + 0.04, 0));
      const [c, d] = [-X, X].map((x) => ud(x, Y - R * S - 0.04, 0));
      return [['nul', '0', a, 'over'], ['en', '1', c, 'under'], ['nul b', '0', b, 'over'], ['en b', '1', d, 'under'],
        ['rad', PAR.mærker.venstre, ud(-2.3, RAD_Y[0], 0), 'venstre'], ['rad b', PAR.mærker.højre, ud(-2.3, RAD_Y[1], 0), 'venstre']];
    },
    kasse: () => new THREE.Box3(new THREE.Vector3(-3.05, -1.02, -0.6), new THREE.Vector3(3.05, Y + R * S + 0.3, 0.6)),
    svarene: () => svarene.map((s) => s.join('')),
    pile: () => [0, 1].map((q) => pil(tilstand, q)),
    bånd: () => vis,
  };
}
