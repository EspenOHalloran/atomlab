// Bordet i Volt og ampere (docs/drejebog-volt.md afsnit 4): batterirøret med plads til fire AA-batterier, ledningen i en ring, lampen bagest i
// midten og en messingring, der tæller, på hver side af lampen. Her bor alt, der følger tallene: batteriernes vej, kontakten på skinnen,
// elektronerne, den hvide pil, glødetråden og ringenes blink. De faste former er simple her (nødløsningen) og byttes ud med dem fra
// Blender (js/volt/bord-blender.js). Fysikken står i js/data/volt.js, lyset i js/volt/lys.js. Tryk og træk styres i js/volt.js.
//
// Målene er dem i billeder/volt/lav_bord.py: 1 er 1 cm, x mod højre, y op, z mod kameraet. Plus vender mod højre. Elektronerne løber ud af
// minus (til venstre), gennem ringen "før", lampen og ringen "efter" og ind i plus.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG } from '../scene3d.js';
import { glød } from '../kosmos/faelles.js';
import { vej, bløde } from '../strom/faelles.js';
import { BATTERIER, volt, lampeAmpere, lampeKelvin, lampeSkær, ohmsLov, SMELTER, glødFarve, lysFarve, kuglerISekundet } from '../data/volt.js';
import { TRÅD, U, sætLys, lavMateriale, medTone } from './lys.js';
import { lavTråd, LÆNGDE } from './traad.js';
import { lavFirkant } from './firkant.js';

const AA = 5.05; // et AA-batteris længde
export const RØR = { y: 1.75, z: 5 }; // rørets akse
export const PLADS = Array.from({ length: BATTERIER }, (_, i) => -7.575 + AA * i); // midten af hver plads i røret
const LØS = [[11.6, 10.4, 0.10], [-5.8, 10.0, -0.13], [0, 10.5, 0.07], [5.8, 10.1, -0.06]]; // batteriernes pladser på bordet: x, z og drejning
const RADIUS = 0.725;
export const HØJDE = 3.4; // ledningens højde bagest
export const RING = { x: 6.2, z: -4.5, tråd: 10.5 }; // (tråd: ringenes x, når varmetråden står på bordet)
const TYK = 0.17; // ledningens radius
const AFSTAND = 1.25; // cm mellem kuglerne: Så kan de tælles, når de går gennem ringen
const FLYV = ROLIG ? 0.05 : 0.7; // sekunder, et batteri er om turen
const PIL = { y: 4.45, z: 5, x: -10.1 };
const SKIFT = 1.8; // sekunder, lampen og varmetråden er om at bytte plads
const OPPE = 18; // cm: så højt løftes det, der ikke er i brug
const LUK = 9; // cm/s: kontaktens fart hen til batteriet

export function lavBord() {
  const rod = new THREE.Group();
  rod.name = 'volt-bord';
  const V = new THREE.Vector3();

  // ---------- De simple former (nødløsningen, til bordet fra Blender er hentet) ----------
  const simpelt = lavMateriale({ roughness: 0.45 }, 'lak', { mat: 0.5, glans: 0.6 });
  const net = (geo, farve, forælder, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(medTone(geo.translate(x, y, z), farve), simpelt.clone());
    Object.assign(m.material, { onBeforeCompile: simpelt.onBeforeCompile, customProgramCacheKey: simpelt.customProgramCacheKey });
    m.userData.simpel = true;
    forælder.add(m);
    return m;
  };
  const [MESSING, TRÆ, SORT, STÅL] = [0xb98a3c, 0x4a2616, 0x17171a, 0x9aa0a8];
  const cyl = (r, h, akse = 'y', r2 = r) => { const g = new THREE.CylinderGeometry(r, r2, h, 36); return akse === 'x' ? g.rotateZ(-Math.PI / 2) : g; };
  // Lampen og varmetråden står på den samme plads. Den, der ikke er i brug, er løftet væk (skift)
  const lampe = new THREE.Group();
  rod.add(lampe);
  const faste = [
    net(new THREE.BoxGeometry(36, 1, 24), 0x3a2012, rod, 0, -0.5, 2),
    net(new THREE.BoxGeometry(25.4, 0.56, 3.6), TRÆ, rod, 0.45, 0.28, RØR.z),
    net(new THREE.BoxGeometry(0.42, 2.7, 2.4), MESSING, rod, -10.62, 1.7, RØR.z),
    net(new THREE.BoxGeometry(0.42, 2.7, 2.4), MESSING, rod, 11.75, 1.7, RØR.z),
    net(cyl(0.15, 22.6, 'x'), MESSING, rod, 0.5, 3.05, 3.85),
    net(cyl(2.8, 0.97), TRÆ, lampe, TRÅD.x, 0.48, TRÅD.z),
    net(cyl(1.35, 3.5), MESSING, lampe, TRÅD.x, 2.7, TRÅD.z),
    ...[-1, 1].map((s) => net(cyl(0.16, HØJDE), MESSING, lampe, s * 10.3, HØJDE / 2 - 0.2, RING.z)),
  ];
  const kugle = new THREE.Mesh(new THREE.SphereGeometry(3.05, 32, 20), new THREE.MeshBasicMaterial({ color: 0x9fb4d0, transparent: true, opacity: 0.05, depthWrite: false }));
  kugle.position.copy(TRÅD);
  lampe.add(kugle);
  const varm = lavTråd({ net, cyl, MESSING, TRÆ, SORT, H: HØJDE, z: RING.z });
  rod.add(varm.gruppe);
  faste.push(kugle, ...varm.faste);
  const firkant = lavFirkant();
  rod.add(firkant.gruppe);

  // ---------- Batterierne og kontakten ----------
  const batterier = LØS.map(([x, z, v], i) => {
    const g = new THREE.Group();
    net(cyl(RADIUS, 4.7, 'x'), i % 2 ? 0x0d525c : 0x0e5660, g, -0.12);
    net(cyl(RADIUS + 0.004, 1.2, 'x'), 0xd9ab4a, g, 1.65);
    net(cyl(0.27, 0.36, 'x'), STÅL, g, 2.34);
    rod.add(g);
    return { g, hjem: new THREE.Vector3(x, RADIUS, z), drej: v, sted: 'bord', plads: -1, fra: new THREE.Vector3(), fraDrej: 0, t: 1 };
  });
  const kontakt = new THREE.Group();
  net(new THREE.BoxGeometry(0.7, 0.6, 0.6), MESSING, kontakt, 0.42, 1.3, -1.15);
  net(new THREE.BoxGeometry(0.12, 1.5, 0.42), MESSING, kontakt, 0.3, 0.7, 0);
  net(cyl(0.42, 0.5), SORT, kontakt, 0.42, 1.85, -1.15);
  kontakt.position.set(PLADS[0] + AA / 2, RØR.y, RØR.z);
  rod.add(kontakt);

  // ---------- Ringene ----------
  const ringe = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * RING.x, 0, RING.z);
    net(cyl(0.9, 0.25), MESSING, g, 0, 0.12);
    net(cyl(0.15, HØJDE - 1.1), MESSING, g, 0, (HØJDE - 1.1) / 2);
    net(new THREE.TorusGeometry(1.05, 0.24, 12, 40).rotateY(Math.PI / 2), MESSING, g, 0, HØJDE);
    // Blinket: en tynd, lysende ring inde i messingringen og et skær
    const lys = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.055, 8, 48).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    lys.position.y = HØJDE;
    const skær = glød(0x86ecff, 4.2, 0);
    skær.position.y = HØJDE;
    skær.renderOrder = 7;
    g.add(lys, skær);
    rod.add(g);
    return { g, lys, skær, tændt: true, blink: 0, talt: 0 };
  });

  // ---------- Ledningen med elektronerne: et stykke fra minus til lampen og et fra lampen til plus ----------
  const P = (...p) => p.map((q) => new THREE.Vector3(...q));
  const bagest = (s, ind) => P([s * (s > 0 ? 12.1 : 10.95), RØR.y, RØR.z], [s * 12.9, RØR.y, RØR.z], [s * 12.9, HØJDE, RING.z], [s * ind, HØJDE, RING.z]);
  const kobber = lavMateriale({ roughness: 0.34, metalness: 0.35, transparent: true, opacity: 0.42, depthWrite: false }, 'lak', { mat: 0.8, glans: 0.7, selv: 0.05 });
  const lavStykker = (ind, ringX) => [bagest(-1, ind), bagest(1, ind).reverse()].map((p, nr) => {
    const kurve = vej(p, 1.7);
    const længde = kurve.getLength();
    const mat = kobber.clone();
    Object.assign(mat, { onBeforeCompile: kobber.onBeforeCompile, customProgramCacheKey: kobber.customProgramCacheKey });
    const rør = new THREE.Mesh(medTone(new THREE.TubeGeometry(kurve, LAV_KVALITET ? 70 : 130, TYK, LAV_KVALITET ? 8 : 12, false), 0xe58a4a), mat);
    rør.renderOrder = 3;
    // Vævet omkring ledningen, når elektronerne er skjult (efter lampen i turens trin 2, så svaret ikke kan ses, før man har trykket)
    const væv = new THREE.Mesh(medTone(new THREE.TubeGeometry(kurve, LAV_KVALITET ? 70 : 130, TYK * 1.18, 8, false), 0x4c1712), lavMateriale({ roughness: 0.75, transparent: true, opacity: 0 }, 'lak', { mat: 0.7, glans: 0.25 }));
    væv.visible = false;
    const antal = Math.round(længde / AFSTAND);
    const kugler = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0x86ecff }), antal);
    kugler.frustumCulled = false;
    rod.add(rør, væv, kugler);
    // Stederne på ledningen slås op i en tabel (hvert stykke er lige langt)
    const tabel = kurve.getSpacedPoints(Math.ceil(længde / 0.1));
    const ringSted = tabel.reduce((b, q, i) => (Math.abs(q.x - (nr ? 1 : -1) * ringX) + Math.abs(q.z - RING.z) < b.d ? { d: Math.abs(q.x - (nr ? 1 : -1) * ringX) + Math.abs(q.z - RING.z), s: (i / (tabel.length - 1)) * længde } : b), { d: Infinity, s: 0 }).s;
    return { rør, væv, kugler, antal, længde, tabel, ringSted, skjult: false, dæk: 0, lagt: null };
  });
  const ledninger = { lampe: lavStykker(1.75, RING.x), tråd: lavStykker(8.3, RING.tråd) };
  let stykker = ledninger.lampe; // dem, der er i brug
  const M4 = new THREE.Matrix4();
  let kæde = 0; // cm, rækken har flyttet sig
  function lægKugler() {
    for (const s of stykker) {
      if (s.lagt === kæde || !s.kugler.visible) continue;
      s.lagt = kæde;
      const skridt = s.længde / s.antal;
      const rest = kæde % skridt;
      for (let i = 0; i < s.antal; i++) {
        const k = ((i * skridt + rest) / s.længde) * (s.tabel.length - 1);
        const j = Math.min(s.tabel.length - 2, Math.floor(k));
        V.lerpVectors(s.tabel[j], s.tabel[j + 1], k - j);
        s.kugler.setMatrixAt(i, M4.makeTranslation(V.x, V.y, V.z));
      }
      s.kugler.instanceMatrix.needsUpdate = true;
    }
  }

  // ---------- Glødetråden: en spiral mellem de to bærere, og skæret om den ----------
  class Spiral extends THREE.Curve {
    getPoint(t, v = new THREE.Vector3()) {
      const a = t * Math.PI * 2 * 24;
      const r = 0.13 * Math.min(1, t * 24, (1 - t) * 24);
      return v.set(TRÅD.x - 1.3 + 2.6 * t, TRÅD.y - 0.22 * Math.sin(Math.PI * t) + r * Math.cos(a), TRÅD.z + r * Math.sin(a));
    }
  }
  const tråd = new THREE.Mesh(new THREE.TubeGeometry(new Spiral(), LAV_KVALITET ? 260 : 420, 0.036, 5, false), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  const [kerne, skær, sky] = [glød(0xffffff, 3.4, 0), glød(0xffffff, 10, 0), glød(0xffffff, 32, 0)];
  for (const [i, s] of [kerne, skær, sky].entries()) {
    s.position.copy(TRÅD);
    s.renderOrder = 8 + i;
    lampe.add(s);
  }
  lampe.add(tråd);

  // ---------- Pilen: et stykke for hvert batteri, og spidsen ved minus ----------
  const pil = new THREE.Group();
  pil.position.set(PIL.x, PIL.y, PIL.z);
  pil.rotation.x = -0.32;
  // (hvid nok til at læses som hvid, men så mørk, at gløden ikke tager fat i den)
  const hvid = new THREE.MeshBasicMaterial({ color: 0xc3cadb, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const flade = (p) => new THREE.ShapeGeometry(new THREE.Shape(p.map((q) => new THREE.Vector2(...q))));
  const spids = new THREE.Mesh(flade([[-0.9, 0], [0.75, 0.86], [0.75, -0.86]]), hvid);
  pil.add(spids);
  const led = PLADS.map((_, i) => {
    const m = new THREE.Mesh(flade([[0, 0.34], [AA - 0.16 - (i ? 0 : 0.75), 0.34], [AA - 0.16 - (i ? 0 : 0.75), -0.34], [0, -0.34]]), hvid);
    m.position.x = i * AA + (i ? 0 : 0.75);
    m.scale.x = 0;
    pil.add(m);
    return m;
  });
  rod.add(pil);

  // ---------- Den gule ring og feltet, batteriet skal ligge i ----------
  const gul = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false });
  const gulRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), gul);
  gulRing.renderOrder = 12;
  // Om et batteri, som er langt og smalt, er ringen en oval, så den ikke går hen over naboerne og navnet
  const oval = (b, h) => { const f = new THREE.Shape(); f.moveTo(-b + h, -h).lineTo(b - h, -h).absarc(b - h, 0, h, -Math.PI / 2, Math.PI / 2).lineTo(-b + h, h).absarc(-b + h, 0, h, Math.PI / 2, Math.PI * 1.5); return f; };
  const [OVAL, KANT] = [[3.25, 1.3], 0.15];
  const gulOval = new THREE.Mesh(new THREE.ShapeGeometry(Object.assign(oval(...OVAL), { holes: [oval(OVAL[0] - KANT, OVAL[1] - KANT)] }), 24), gul);
  gulOval.renderOrder = 12;
  const felt = new THREE.Group(); // en gul ramme i røret, dér hvor det næste batteri skal ligge
  const ramme = new THREE.Mesh(new THREE.BufferGeometry(), gul.clone());
  {
    const f = new THREE.Shape([[-AA / 2, -0.95], [AA / 2, -0.95], [AA / 2, 0.95], [-AA / 2, 0.95]].map((q) => new THREE.Vector2(...q)));
    f.holes.push(new THREE.Path([[-AA / 2 + 0.13, -0.82], [-AA / 2 + 0.13, 0.82], [AA / 2 - 0.13, 0.82], [AA / 2 - 0.13, -0.82]].map((q) => new THREE.Vector2(...q))));
    ramme.geometry = new THREE.ShapeGeometry(f);
  }
  ramme.renderOrder = 12;
  felt.rotation.x = -0.7;
  felt.add(ramme);
  // Mærket for enden af tråden, som klemmen skal trækkes hen til: en stiplet gul ring
  const mærket = new THREE.Mesh(new THREE.BufferGeometry(), gul.clone());
  {
    const buer = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; const f = new THREE.Shape(); f.absarc(0, 0, 1.3, a, a + 0.44, false); f.absarc(0, 0, 1.12, a + 0.44, a, true); return f; });
    mærket.geometry = new THREE.ShapeGeometry(buer, 4);
  }
  mærket.position.set(LÆNGDE / 2, HØJDE + 1.1, RING.z);
  mærket.renderOrder = 12;
  rod.add(gulRing, gulOval, felt, mærket);

  // ---------- Tilstanden ----------
  let pynt = null;
  let rør = []; // batterierne i røret (numrene), fra minus
  let lukket = false; // kontakten rører det sidste batteri
  let kelvin = 293;
  let vist = 0; // lampens skær på bordet (0-1), lidt langsommere end tråden, så lyset vokser frem
  let ampere = 0;
  let ur = 0;
  let rystet = 0; // et tryk på pæren får tråden til at dirre (det står ingen steder, stilguiden C3)
  let nær = 0; // 1: tæt på ringene. Pilen er væk, og sløret om pæren er mindre, så ringene og kuglerne står skarpt
  let nærMål = 0;
  let hændelse = () => {};
  let element = 'lampe'; // det, der sidder i kredsen: 'lampe' eller 'tråd'
  let skift = 1; // 0-1: så langt er de nået med at bytte plads. Imens er kredsen åben
  const strøm = () => (lukket && skift >= 1 && !(element === 'tråd' && varm.åben()) ? (element === 'lampe' ? lampeAmpere(volt(rør.length)) : ohmsLov(volt(rør.length), varm.ohm())) : 0);
  // Lampen og stolperne løftes væk, ringene glider til side, og varmetråden sænkes ned (eller omvendt)
  function stilSkift() {
    const t = skift * SKIFT;
    const glid = (fra, til) => bløde(THREE.MathUtils.clamp((t - fra) / (til - fra), 0, 1));
    const [ud, ind] = element === 'tråd' ? [lampe, varm.gruppe] : [varm.gruppe, lampe];
    ud.position.y = OPPE * glid(0, 0.8);
    ind.position.y = OPPE * (1 - glid(0.65, 1.5));
    ud.visible = ud.position.y < OPPE - 0.01;
    ind.visible = ind.position.y < OPPE - 0.01;
    const k = element === 'tråd' ? glid(0.4, 1.3) : 1 - glid(0.3, 1.2);
    for (const [i, r] of ringe.entries()) r.g.position.x = (i ? 1 : -1) * THREE.MathUtils.lerp(RING.x, RING.tråd, k);
    U.uTraad.value = k;
    // Den gamle ledning toner ud først, og den nye kommer til sidst
    for (const [navn, l] of Object.entries(ledninger)) {
      const syn = navn === element ? glid(1.35, SKIFT) : 1 - glid(0, 0.3);
      for (const s of l) { s.syn = syn; s.rør.material.opacity = 0.42 * syn; }
    }
  }
  const flyver = () => batterier.some((b) => b.sted === 'finger' || b.t < 1);
  const kontaktX = () => PLADS[0] + AA / 2 + AA * (rør.length - 1);

  const pladsFor = (b, v) => (b.plads >= 0 ? v.set(PLADS[b.plads], RØR.y, RØR.z) : v.copy(b.hjem));
  function send(b) {
    b.fra.copy(b.g.position);
    b.fraDrej = b.g.rotation.y;
    b.sted = 'vej';
    b.t = 0;
  }
  function stil(b) {
    b.t = 1;
    b.sted = b.plads >= 0 ? 'rør' : 'bord';
    pladsFor(b, b.g.position);
    b.g.rotation.y = b.plads >= 0 ? 0 : b.drej;
  }

  return {
    gruppe: rod,
    klæd(p) {
      pynt = p;
      pynt.klæd({ rod, faste, ringe: ringe.map((r) => r.g), batterier: batterier.map((b) => b.g), kontakt, lampe, holder: varm.gruppe, klemme: varm.klemme });
    },
    blender: () => (pynt ? { teksturer: pynt.teksturer() } : null),
    vedHændelse(f) { hændelse = f; },
    // Batterier i røret fra start (uden at de flyver derhen)
    opstil(antal, { som = element, ohm = null } = {}) {
      element = som;
      stykker = ledninger[element];
      skift = 1;
      stilSkift();
      varm.ny();
      if (ohm !== null) varm.sætOhm(ohm);
      rør = [];
      for (const [i, b] of batterier.entries()) {
        b.plads = i < antal ? i : -1;
        if (i < antal) rør.push(i);
        stil(b);
      }
      kontakt.position.x = antal ? kontaktX() : PLADS[0] + 1;
      lukket = antal > 0;
      kelvin = lampeKelvin(lukket ? volt(antal) : 0);
      vist = element === 'lampe' ? lampeSkær(kelvin) : 0;
      varm.straks(element === 'tråd' ? strøm() : 0);
      for (const [i, m] of led.entries()) m.scale.x = i < antal ? 1 : 0;
    },
    // Lampen og varmetråden bytter plads
    byt(til) {
      if (til === element) return;
      if (til === 'tråd') varm.ny();
      element = til;
      stykker = ledninger[element];
      skift = ROLIG ? 1 : 0;
      stilSkift();
    },
    element: () => element,
    bytter: () => skift < 1,
    tråd: varm,
    firkant,
    antal: () => rør.length,
    næste: () => batterier.findIndex((b) => b.plads < 0 && b.sted === 'bord'), // det næste batteri på bordet, eller −1
    // Batteriet lægger sig på den næste ledige plads i røret
    lægI(i) {
      const b = batterier[i];
      if (!b || b.plads >= 0 || rør.length >= BATTERIER) return false;
      b.plads = rør.length;
      rør.push(i);
      send(b);
      return true;
    },
    // Det sidste batteri i røret (det ved plus) lægger sig ud på bordet igen
    tagUd() {
      const b = batterier[rør.pop()];
      if (!b) return false;
      b.plads = -1;
      send(b);
      return true;
    },
    sidste: () => rør.at(-1) ?? -1,
    // Fingeren holder batteriet (x og z i vandret plan). slip(true) lægger det i røret, slip(false) på bordet
    hold(i, x, y, z) {
      const b = batterier[i];
      if (b.plads >= 0) {
        if (i !== rør.at(-1)) return;
        rør.pop();
        b.plads = -1;
      }
      b.sted = 'finger';
      b.t = 1;
      b.g.position.set(x, y, z);
      b.g.rotation.y *= 0.8;
    },
    slip(i, iRøret) {
      const b = batterier[i];
      if (b.sted !== 'finger') return;
      if (iRøret && rør.length < BATTERIER) {
        b.plads = rør.length;
        rør.push(i);
      }
      send(b);
    },
    holdt: () => batterier.findIndex((b) => b.sted === 'finger'),
    // Ringene (0: før lampen, 1: efter). Er en ring slukket, tæller den ikke
    tændRing(nr, til) { ringe[nr].tændt = til; },
    ringTændt: (nr) => ringe[nr].tændt,
    // Skjuler elektronerne efter lampen bag et væv, til man har trykket på ringen
    dæk(til) { stykker[1].skjult = til; },
    ryst() { rystet = 1; },
    tætPå(til, straks = false) { nærMål = til ? 1 : 0; if (straks) nær = nærMål; },
    punkt(id, v = new THREE.Vector3()) {
      if (id.startsWith('batteri')) return batterier[Number(id.slice(7))].g.getWorldPosition(v);
      if (id === 'før' || id === 'efter') return v.copy(ringe[id === 'før' ? 0 : 1].g.position).setY(HØJDE);
      if (id === 'klemme') return v.set(varm.klemmeX(), HØJDE + 1.1, RING.z);
      if (id === 'ny') return v.set(varm.brudX(), HØJDE, RING.z); // (hullet i tråden, når den er smeltet over)
      if (id === 'mærket') return v.set(LÆNGDE / 2, HØJDE + 1.1, RING.z); // (hvor klemmen skal hen i turens trin 3)
      if (id === 'lampe') return v.copy(TRÅD);
      if (id === 'pil') return v.set(PIL.x + (AA * Math.max(1, rør.length)) / 2 - 0.4, PIL.y, PIL.z);
      return v.set(PLADS[Math.min(BATTERIER - 1, rør.length)], RØR.y, RØR.z); // 'plads': den næste ledige plads i røret
    },
    // Den gule ring om det, man skal trykke på (id eller null), og rammen om den plads, batteriet skal hen til
    vink(id, tilPlads, kamera, tilMærket = false) {
      const puls = 0.72 + 0.28 * Math.sin(ur * 4.2);
      const til = (m, x) => { m.opacity += (x - m.opacity) * 0.15; };
      til(gul, id ? puls : 0);
      const lang = id ? id.startsWith('batteri') : gulOval.visible;
      gulRing.visible = !lang && gul.opacity > 0.01;
      gulOval.visible = lang && gul.opacity > 0.01;
      if (id) {
        const m = lang ? gulOval : gulRing;
        this.punkt(id, m.position);
        m.quaternion.copy(kamera.quaternion);
        if (lang) m.rotateZ(batterier[Number(id.slice(7))].g.rotation.y);
        m.scale.setScalar((lang ? 1 : 1.75) * (1 + 0.03 * puls));
      }
      mærket.material.opacity += ((tilMærket ? puls : 0) - mærket.material.opacity) * 0.15;
      mærket.visible = mærket.material.opacity > 0.01;
      mærket.quaternion.copy(kamera.quaternion);
      til(ramme.material, tilPlads ? puls : 0);
      felt.visible = ramme.material.opacity > 0.01;
      if (tilPlads) this.punkt('plads', felt.position);
    },
    // (et batteri i luften skubber ikke endnu)
    tilstand: () => ({ antal: rør.length, lukket, volt: volt(rør.filter((i) => batterier[i].t >= 1).length), ampere: strøm(), watt: volt(rør.length) * strøm(), element, bytter: skift < 1, ohm: varm.ohm(), trådKelvin: varm.kelvin(), trådSkær: varm.vist(), smelter: varm.smelter(), brudt: varm.brudt(), firkant: firkant.mål(), kelvin, skær: vist, kæde, flyver: flyver(), talt: ringe.map((r) => r.talt), tændt: ringe.map((r) => r.tændt), skjult: stykker[1].skjult, dæk: stykker[1].dæk, pil: led.map((m) => m.scale.x), sted: batterier.map((b) => b.sted) }),
    opdater(dt) {
      ur += dt;
      // Batterierne på vej
      for (const b of batterier) {
        if (b.t >= 1) continue;
        b.t = Math.min(1, b.t + dt / FLYV);
        const k = bløde(b.t);
        pladsFor(b, V);
        b.g.position.lerpVectors(b.fra, V, k);
        b.g.position.y += Math.sin(Math.PI * k) * (b.plads >= 0 ? 2.6 : 2.2);
        b.g.rotation.y = THREE.MathUtils.lerp(b.fraDrej, b.plads >= 0 ? 0 : b.drej, k);
        if (b.t >= 1) {
          stil(b);
          hændelse(b.sted === 'rør' ? 'landet' : 'lagt');
        }
      }
      // Kontakten viger for batteriet og lukker kredsen, når det ligger der
      const klar = rør.length > 0 && rør.every((i) => batterier[i].t >= 1);
      const mål = kontaktX() + (klar ? 0 : 1.1);
      const x = kontakt.position.x;
      kontakt.position.x = Math.abs(mål - x) < LUK * dt * 1.6 || ROLIG ? mål : x + Math.sign(mål - x) * dt * (klar ? LUK : 26);
      const nu = klar && Math.abs(kontakt.position.x - mål) < 0.001;
      if (nu !== lukket) {
        lukket = nu;
        hændelse(nu ? 'lukket' : 'åben');
      }
      if (skift < 1) {
        skift = Math.min(1, skift + dt / SKIFT);
        stilSkift();
      }
      const erLampe = element === 'lampe';
      if (!erLampe && strøm() > SMELTER && varm.smelt()) hændelse('smelter');
      if (varm.opdater(dt, erLampe ? 0 : strøm())) hændelse('smeltet');
      // Lampen: Tråden er lidt om at blive varm og lidt længere om at blive kold
      const u = lukket && erLampe && skift >= 1 ? volt(rør.length) : 0;
      ampere = strøm();
      firkant.opdater(dt, lukket ? volt(rør.length) : 0, ampere);
      const til = lampeKelvin(u);
      kelvin += (til - kelvin) * (1 - Math.exp(-dt / (til > kelvin ? 0.16 : 0.22)));
      rystet = Math.max(0, rystet - dt * 1.1);
      const k = lampeSkær(kelvin) * (1 - 0.16 * rystet * (0.5 + 0.5 * Math.sin(ur * 17)));
      vist += (k - vist) * (1 - Math.exp(-dt / (ROLIG ? 0.9 : k > vist ? 0.42 : 0.12)));
      const farve = lysFarve(kelvin);
      // Lyset kommer fra pæren eller fra den glødende tråd. Med tråden er der mørkt, så øjet vænner sig til natten (nat)
      const k2 = U.uTraad.value;
      if (k2 > 0.5) {
        U.uStreg.value.set(-LÆNGDE / 2, varm.klemmeX(), HØJDE + varm.gruppe.position.y, RING.z);
        sætLys(varm.vist(), varm.farve(), { nat: 1 + 1.5 * k2, nær: 0.3 });
      } else {
        U.uStreg.value.set(TRÅD.x, TRÅD.x, TRÅD.y, TRÅD.z);
        sætLys(vist, farve, { nat: 1 + 1.5 * k2 });
      }
      const rå = glødFarve(kelvin);
      const varmt = THREE.MathUtils.smoothstep(kelvin, 700, 1500);
      tråd.position.y = rystet * 0.05 * Math.sin(ur * 60);
      nær += (nærMål - nær) * (ROLIG ? 1 : 1 - Math.exp(-dt / 0.45));
      hvid.opacity = 0.94 * (1 - nær);
      pil.visible = hvid.opacity > 0.01;
      const blænd = 1 - 0.62 * nær; // (øjet vænner sig til lyset, når man går tæt på)
      const s = k * (1 - 0.55 * nær);
      tråd.material.color.setRGB(0.012 + varmt * (0.8 + 6 * s) * rå[0], 0.012 + varmt * (0.25 + 5.2 * s) * (rå[1] + 0.35 * k), 0.013 + varmt * 4.4 * s * (rå[2] + 0.42 * k));
      kerne.material.color.setRGB(farve[0], farve[1] * 0.92, farve[2] * 0.8);
      kerne.material.opacity = (0.16 * varmt + 0.7 * k) * blænd;
      skær.material.color.setRGB(farve[0], farve[1] * 0.85, farve[2] * 0.7);
      skær.material.opacity = (0.05 * varmt + 0.34 * k) * blænd;
      sky.material.color.copy(skær.material.color);
      sky.material.opacity = 0.11 * k * blænd * blænd;
      // Elektronerne: Hver gang en kugle går gennem en ring, blinker den
      const skridt = kuglerISekundet(ampere) * dt * AFSTAND;
      for (const [nr, r] of ringe.entries()) {
        const s = stykker[nr];
        const a = (s.ringSted - kæde) / (s.længde / s.antal);
        const b = (s.ringSted - kæde - skridt) / (s.længde / s.antal);
        if (r.tændt && Math.floor(a) !== Math.floor(b)) {
          r.blink = 1;
          r.talt++;
        }
        r.blink = Math.max(0, r.blink - dt * 5);
        const l = r.tændt ? 0.12 + 0.88 * r.blink * r.blink : 0;
        r.lys.material.color.setRGB(0.012 + 0.75 * l, 0.012 + 1.5 * l, 0.014 + 1.8 * l);
        r.skær.material.opacity = 0.5 * l * r.blink;
      }
      kæde += skridt;
      for (const s of stykker) {
        if (s.dæk !== (s.skjult ? 1 : 0)) s.dæk = THREE.MathUtils.clamp(s.dæk + (s.skjult ? dt : -dt) / (ROLIG ? 0.01 : 0.6), 0, 1);
        s.væv.visible = s.dæk > 0;
        s.væv.material.opacity = s.dæk;
        s.rør.visible = s.dæk < 1 && s.syn > 0;
        s.kugler.visible = s.dæk < 1 && s.syn > 0.5;
      }
      for (const s of ledninger[erLampe ? 'tråd' : 'lampe']) {
        s.rør.visible = s.syn > 0;
        s.kugler.visible = s.væv.visible = false;
      }
      lægKugler();
      // Pilen vokser et stykke for hvert batteri, der ligger på plads
      const påPlads = rør.filter((i) => batterier[i].t >= 1).length;
      for (const [i, m] of led.entries()) {
        m.scale.x += ((i < påPlads ? 1 : 0) - m.scale.x) * (ROLIG ? 1 : 1 - Math.exp(-dt / 0.12));
        m.visible = m.scale.x > 0.005;
      }
      spids.visible = led[0].visible;
      // Batteriernes skygger på bordet toner væk, når de løfter sig
      const liggerDer = (b, q) => 1 - THREE.MathUtils.smoothstep(b.g.position.distanceTo(q), 0.15, 1.6);
      pynt?.skygger(batterier.map((b) => liggerDer(b, b.hjem)), PLADS.map((px) => Math.max(...batterier.map((b) => liggerDer(b, V.set(px, RØR.y, RØR.z))))));
    },
  };
}
