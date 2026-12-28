// Liv L4: tegningen af pladen med bakterierne (turen "Fejlen, der hjalp" og "Leg frit: pladen"). Modellen står i
// js/data/liv/plade.js, og delen, der styrer den, i js/liv-fejlen.js.
// Pladen er set fra oven: feltet uden medicin til venstre og fire bånd med mere og mere antibiotika (et lærred).
// Bakterierne er prikker i én InstancedMesh, én pr. felt i gitteret (færre med LAV_KVALITET). Prikker med en fejl har en
// anden farve, også i feltet uden medicin (på den rigtige plade kunne man ikke se dem, "Ærligt talt" siger det).
// Over pladen står et skilt (et lærred): båndenes styrke eller tiden og antallet af bakterier.
// Skålen, geleen, bordet og bakteriernes våde måtte er fra Blender (js/liv/plade-blender.js). Så ligger pladen på et bord og er vippet lidt. Den
// gamle, flade plade med cirkler tegnes her og er reserven, hvis filerne ikke kommer (og med ?plade=gammel). Resten er det samme for begge:
// modellen, skiltet, ringene, stregen og trykket.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, TEST_HURTIG } from '../scene3d.js';
import { lavHentModel } from '../blender/hent.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { BÅND, OMRÅDER, LAG } from '../data/liv/plade.js';

const VIL_HAVE = new URLSearchParams(location.search).get('plade') !== 'gammel';
const HÆLD = THREE.MathUtils.degToRad(26); // så meget er pladen fra Blender vippet (også i lav_plade.py)
const TON_IND = 0.6; // sekunder om at tone frem, når den er hentet
const SKÅL = [11.3, -11.3 - 1.375]; // skålens yderside: halv bredde og bunden (y)
const SKILT = [9.9, 1.2]; // skiltets underkant på den vippede plade (y og z): lige bag skålens kant. Det står op og vender mod kameraet

export const PLADE_KOL = LAV_KVALITET ? 70 : 100; // søjler og rækker i gitteret
const SIDE = 20; // pladens side (enheder)
const STRIBE = 2.4; // skiltets højde over pladen
const MELLEM = 0.35;
const HØJDE = SIDE + MELLEM + STRIBE;
const PLADE_Y = -HØJDE / 2 + SIDE / 2; // pladens midte, så det hele står midt i billedet
const HALV = [SIDE / 2 + 0.5, HØJDE / 2 + 0.4]; // kassen, kameraet skal se
const SKILT_Y = HØJDE / 2 - STRIBE / 2;
const VOKS_TID = ROLIG ? 0.01 : 0.35; // sekunder om at vokse frem
// Bakteriernes farver efter antal fejl (0-4), lysere uden at blive hvide af gløden
export const PRIK_FARVE = ['#9fbde3', '#ffd23c', '#ff8a3d', '#ff4f7b', '#c582ff'];
const FELT_FARVE = ['#33476e', '#262243', '#1f1a37', '#19132c', '#140e22']; // feltet uden medicin er lysest
const TEKST_PX = 1024;

const tV = new THREE.Vector3();
const tM = new THREE.Matrix4();
const tQ = new THREE.Quaternion();
const tS = new THREE.Vector3();
const tF = new THREE.Color();
const plan = new THREE.Plane();

// Lidt uro i prikkernes pladser (altid den samme for et felt)
const uro = (i, a) => {
  const x = Math.sin(i * 12.9898 + a * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
};

const tal = (x) => x.toLocaleString('da-DK');

export function lavPladeTegning() {
  const gruppe = new THREE.Group();
  const indhold = new THREE.Group(); // flyttes op og ned af sætLuft
  gruppe.add(indhold);
  const vippet = new THREE.Group(); // pladen og alt på den. Den fra Blender ligger på et bord, så den er vippet
  indhold.add(vippet);
  const kol = PLADE_KOL;
  const n = kol * kol;
  const c = SIDE / kol; // et felts side

  // Pladen (båndene) på et lærred
  const bånd = document.createElement('canvas');
  bånd.width = bånd.height = LAV_KVALITET ? 512 : 1024;
  const båndTekstur = new THREE.CanvasTexture(bånd);
  båndTekstur.colorSpace = THREE.SRGBColorSpace;
  const pladeMat = new THREE.MeshBasicMaterial({ map: båndTekstur, transparent: true });
  const plade = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, SIDE), pladeMat);
  plade.position.y = PLADE_Y;
  // Kanten af skålen
  const kantMat = new THREE.LineBasicMaterial({ color: '#6c7fae', transparent: true });
  const kant = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(SIDE + 0.3, SIDE + 0.3)), kantMat);
  kant.position.set(0, PLADE_Y, 0.01);

  // Bakterierne
  const prikMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true });
  const prikker = new THREE.InstancedMesh(new THREE.CircleGeometry(c * 0.74, LAV_KVALITET ? 7 : 9), prikMat, n);
  prikker.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  prikker.position.set(0, PLADE_Y, 0.03);
  prikker.frustumCulled = false;
  for (let i = 0; i < n; i++) {
    prikker.setMatrixAt(i, tM.makeScale(0, 0, 0));
    prikker.setColorAt(i, tF.set(PRIK_FARVE[0]));
  }

  // Ringe om det, man har fundet
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(0.72, 1, 48);
  const ringe = Array.from({ length: 6 }, () => {
    const r = new THREE.Mesh(ringGeo, ringMat);
    r.visible = false;
    r.position.z = 0.06;
    return r;
  });
  const ringGruppe = new THREE.Group();
  ringGruppe.position.y = PLADE_Y;
  ringGruppe.add(...ringe);

  // Skiltet over pladen
  const skilt = document.createElement('canvas');
  skilt.width = TEKST_PX;
  skilt.height = Math.round((TEKST_PX * STRIBE) / SIDE);
  const skiltTekstur = new THREE.CanvasTexture(skilt);
  skiltTekstur.colorSpace = THREE.SRGBColorSpace;
  const skiltMat = new THREE.MeshBasicMaterial({ map: skiltTekstur, transparent: true, depthWrite: false });
  const skiltFlade = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, STRIBE), skiltMat);
  skiltFlade.position.y = SKILT_Y;

  // Kanten mellem feltet uden medicin og det første bånd: en hvid streg, der blinker blødt (turens trin 2, stilguiden B20).
  // Den står lige inde i det mørke bånd (ved siden af de lyse prikker kunne den ikke ses) og er ikke helt hvid (ellers
  // gløder den på tablet og pc, som skiltets tal).
  const stregMat = new THREE.MeshBasicMaterial({ color: '#d6deef', transparent: true, depthWrite: false });
  const streg = new THREE.Mesh(new THREE.PlaneGeometry(0.32, SIDE), stregMat);
  streg.position.set(-SIDE / 2 + SIDE / OMRÅDER + 0.28, PLADE_Y, 0.05);
  streg.visible = false;

  vippet.add(plade, kant, prikker, ringGruppe, skiltFlade, streg);
  const mats = [pladeMat, kantMat, prikMat, ringMat, skiltMat];

  let model = null;
  let lag = null;
  let vokser = []; // [i, alder]
  let skiltNøgle = '';
  let synlighed = 0;
  let tid = 0;
  let puls = false; // trin 4: prikkerne med en fejl i feltet uden medicin pulserer
  let pulsere = []; // de felter, der pulserer
  let ringListe = []; // [{ k, j, r }]
  let ny = null; // skålen, geleen og bakterierne fra Blender, når de er på
  let henter = null;
  let startet = false; // hentningen er i gang, eller pladen er fremme
  let klar = !VIL_HAVE; // en af de to plader står der
  let ind = 1; // 0-1: toner frem, når den er hentet
  let nårRo = null; // kaldes, når overgangen til pladen er slut (iRo)
  let nårFremme = () => {}; // kaldes, når pladen er hentet (den har en anden form end den gamle, så kameraet skal stilles)

  // Pladen: et felt uden medicin og bånd, der bliver mørkere, med en tynd streg mellem dem
  function tegnBånd(navn) {
    lag = navn;
    const niv = LAG[navn] ?? LAG.normal;
    const g = bånd.getContext('2d');
    const W = bånd.width;
    g.clearRect(0, 0, W, W);
    for (let o = 0; o < OMRÅDER; o++) {
      g.fillStyle = FELT_FARVE[niv[o]];
      g.fillRect((o * W) / OMRÅDER, 0, W / OMRÅDER + 1, W);
    }
    g.fillStyle = 'rgba(255, 255, 255, 0.10)';
    for (let o = 1; o < OMRÅDER; o++) if (niv[o] !== niv[o - 1]) g.fillRect((o * W) / OMRÅDER - 1, 0, 2, W);
    båndTekstur.needsUpdate = true;
    ny?.sætBånd(niv.map((x) => FELT_FARVE[x]));
  }

  // Skiltet: { bånd: true } giver båndenes styrke, { tekst } en linje midt over pladen
  function sætSkilt(info) {
    const nøgle = info?.bånd ? `bånd|${lag}` : info?.tekst ?? '';
    if (nøgle === skiltNøgle) return;
    skiltNøgle = nøgle;
    const g = skilt.getContext('2d');
    const W = skilt.width;
    const H = skilt.height;
    g.clearRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#c4cee6'; // ikke hvid, ellers gløder skiltet
    if (info?.bånd) {
      const niv = LAG[lag] ?? LAG.normal;
      // Områder med samme niveau ved siden af hinanden får ét navn
      for (let o = 0; o < OMRÅDER;) {
        let slut = o;
        while (slut + 1 < OMRÅDER && niv[slut + 1] === niv[o]) slut++;
        const x = (((o + slut + 1) / 2) * W) / OMRÅDER;
        if (niv[o] === 0) {
          g.font = `700 ${Math.round(H * 0.3)}px system-ui, sans-serif`;
          g.fillText('Ingen', x, H * 0.33);
          g.fillText('medicin', x, H * 0.7);
        } else {
          const t = `×${tal(BÅND[niv[o]])}`;
          g.font = `800 ${Math.round(H * (t.length > 4 ? 0.4 : 0.48))}px system-ui, sans-serif`;
          g.fillText(t, x, H * 0.52);
        }
        o = slut + 1;
      }
    } else if (info?.tekst) {
      g.font = `700 ${Math.round(H * 0.42)}px system-ui, sans-serif`;
      g.fillText(info.tekst, W / 2, H * 0.52);
    }
    skiltTekstur.needsUpdate = true;
  }

  function sted(i, skala) {
    const k = i % kol;
    const j = (i - k) / kol;
    tV.set(-SIDE / 2 + (k + 0.5 + uro(i, 1) * 0.35) * c, SIDE / 2 - (j + 0.5 + uro(i, 2) * 0.35) * c, 0);
    tS.setScalar(skala);
    return tM.compose(tV, tQ, tS);
  }

  const farve = (i) => tF.set(PRIK_FARVE[Math.max(0, model.r[i])]);

  // Prikken i felt i får en skala (0 er væk). fødes: den er ny, så farven skal også sættes
  function sætPrik(i, skala, fødes = false) {
    if (ny) ny.sæt(i, model ? Math.max(0, model.r[i]) : 0, skala, 0.5 + uro(i, 1) * 0.6, 0.5 + uro(i, 2) * 0.6, puls && model.niveau[i] === 0 && model.r[i] > 0);
    else {
      prikker.setMatrixAt(i, skala > 0 ? sted(i, skala) : tM.makeScale(0, 0, 0));
      if (fødes) prikker.setColorAt(i, farve(i));
    }
  }
  function sendPrikker(farver = false) {
    if (ny) return ny.send();
    prikker.instanceMatrix.needsUpdate = true;
    if (farver) prikker.instanceColor.needsUpdate = true;
  }

  // Viser en ny model (eller den samme igen, fx efter et spring i turen): alt, der allerede er vokset, står fremme
  function vis(m) {
    model = m;
    if (lag !== m.lag) tegnBånd(m.lag);
    for (let i = 0; i < n; i++) {
      const levende = m.r[i] >= 0;
      sætPrik(i, levende ? 1 : 0, levende);
    }
    m.tag();
    vokser = [];
    pulsere = [];
    sendPrikker(true);
  }

  function tøm() {
    model = null;
    vokser = [];
    pulsere = [];
    puls = false;
    streg.visible = false;
    sætRinge([]);
    for (let i = 0; i < n; i++) sætPrik(i, 0);
    sendPrikker();
    sætSkilt(null);
  }

  // Ringe om felter: [{ k, j, r }] (r: radius i felter)
  function sætRinge(liste) {
    ringListe = liste.slice(0, ringe.length);
    ringe.forEach((ring, x) => {
      const info = ringListe[x];
      ring.visible = Boolean(info);
      if (!info) return;
      ring.position.set(-SIDE / 2 + (info.k + 0.5) * c, SIDE / 2 - (info.j + 0.5) * c, 0.06);
      ring.scale.setScalar((info.r ?? 3) * c);
    });
  }

  function sætPuls(til) {
    puls = til && !ROLIG;
    pulsere = [];
    if (puls && model) for (let i = 0; i < n; i++) if (model.niveau[i] === 0 && model.r[i] > 0) pulsere.push(i);
    if (!puls && model) {
      for (let i = 0; i < n; i++) if (model.niveau[i] === 0 && model.r[i] > 0) sætPrik(i, 1);
      sendPrikker();
    }
  }

  function opdater(dt) {
    if (!klar) return;
    tid += dt;
    if (ind < 1) {
      ind = Math.min(1, ind + dt / TON_IND);
      ton();
    }
    if (streg.visible) stregMat.opacity = fremme() * (ROLIG ? 0.85 : 0.6 + 0.3 * Math.sin(tid * 4));
    if (!model) return;
    let ændret = false;
    // Nye bakterier vokser frem
    const nye = model.tag();
    if (nye.length) {
      for (const i of nye) {
        sætPrik(i, 0, true);
        vokser.push([i, 0]);
      }
      sendPrikker(true);
    }
    if (vokser.length) {
      for (const v of vokser) {
        v[1] = Math.min(VOKS_TID, v[1] + dt);
        const t = v[1] / VOKS_TID;
        sætPrik(v[0], t * (2 - t));
      }
      vokser = vokser.filter((v) => v[1] < VOKS_TID);
      ændret = true;
    }
    if (puls && pulsere.length) {
      const s = 1.15 + 0.3 * Math.sin(tid * 6);
      for (const i of pulsere) sætPrik(i, s);
      ny?.sætPuls(0.12 + 0.12 * Math.sin(tid * 6));
      ændret = true;
    }
    if (ændret) sendPrikker();
    // Ringene blinker blødt
    if (ringListe.length) ringMat.opacity = fremme() * (ROLIG ? 0.9 : 0.65 + 0.3 * Math.sin(tid * 4));
  }

  // Så meget ses pladen: overgangen mellem trinene gange toningen, når den er hentet
  const fremme = () => synlighed * ind * ind * (3 - 2 * ind);
  function ton() {
    for (const m of mats) m.opacity = fremme();
    ny?.sætSynlighed(fremme());
  }
  function sætSynlighed(a) {
    synlighed = a;
    const ses = a > 0.005;
    gruppe.visible = ses;
    if (VIL_HAVE && ses && !startet) start();
    if (a === 1) nårRo?.();
    if (VIL_HAVE && !ses) {
      henter?.luk();
      startet = klar = false;
    }
    vippet.visible = klar;
    ton();
  }

  // ---------- Pladen fra Blender ----------
  // Den hentes, første gang pladen åbnes. Imens står der ingenting, og bakterierne venter (klar)
  function start() {
    startet = true;
    henter ??= lavHentModel({
      hent: () => Promise.all([import('./plade-blender.js').then((m) => m.hentPlade()), iRo()]).then(([lavNy]) => forbered(lavNy)), navn: 'Pladen', tekst: 'Henter pladen …',
      gruppe, aktiv: () => synlighed > 0.005, vis: () => frem(true), klæd,
    });
    if (henter.åbn()) frem(false);
  }
  // Pladens shadere blev før lavet i ét billede, så snart filerne var hentet (et stop på 218 ms på Tab A11), og det kunne være midt i overgangen.
  // Nu venter de, til den er slut og kun væsken ses, og så laves de én ad gangen
  const iRo = () => new Promise((f) => { if (synlighed === 1) f(); else nårRo = f; });
  async function forbered(lavNy) {
    const færdig = lavNy({ kol, prikFarve: PRIK_FARVE });
    if (!TEST_HURTIG) for (const net of [...færdig.net, skiltFlade, streg]) await new Promise((f) => { lavShadereFørst(net, () => true, { alle: true, færdig: f }); });
    return færdig;
  }
  function frem(medTon) {
    klar = vippet.visible = true;
    ind = medTon && !ROLIG ? 0 : 1;
    ton();
    if (medTon) nårFremme();
  }
  function klæd(færdig) {
    ny = færdig;
    ny.gruppe.position.y = PLADE_Y;
    vippet.add(ny.gruppe);
    vippet.rotation.x = -HÆLD;
    // Den gamle plade er kun et mål for strålen (feltVed), og dens tegning frigives
    for (const x of [plade, kant, prikker]) {
      x.visible = false;
      x.geometry.dispose();
      x.material.dispose();
    }
    prikker.dispose();
    båndTekstur.dispose();
    skiltFlade.rotation.x = HÆLD;
    skiltFlade.position.set(0, SKILT[0] + (STRIBE / 2) * Math.cos(HÆLD), SKILT[1] + (STRIBE / 2) * Math.sin(HÆLD));
    for (const x of [streg, skiltFlade, ...ringe]) x.renderOrder = 2; // efter pladen (den nye er også gennemsigtig, så den kan tone)
    ny.sætBånd((LAG[lag] ?? LAG.normal).map((x) => FELT_FARVE[x]));
    if (model) vis(model);
    ton();
  }
  const skiltTop = [SKILT[0] + STRIBE * Math.cos(HÆLD), SKILT[1] + STRIBE * Math.sin(HÆLD)];
  // Pladens halve bredde og højde, som kameraet ser den fra afstanden d, og hvor langt dens midte er fra billedets midte. Det nederste er
  // tættest på kameraet og ser større ud
  function halvMål(d) {
    if (!ny) return [...HALV, 0];
    const set = (y, z) => { const k = d / (d + y * Math.sin(HÆLD) - z * Math.cos(HÆLD)); return [k, (y * Math.cos(HÆLD) + z * Math.sin(HÆLD)) * k]; };
    const [k, ned] = set(SKÅL[1], 0);
    const op = set(...skiltTop)[1];
    return [SKÅL[0] * k + 0.5, (op - ned) / 2 + 0.3, (op + ned) / 2];
  }

  // Det felt (k, j som kommatal), en stråle rammer på pladen, eller null udenfor
  function feltVed(stråle) {
    if (!klar) return null;
    plade.updateWorldMatrix(true, false);
    plan.setFromNormalAndCoplanarPoint(tV.set(0, 0, 1).transformDirection(plade.matrixWorld), plade.getWorldPosition(new THREE.Vector3()));
    const p = stråle.intersectPlane(plan, new THREE.Vector3());
    if (!p) return null;
    plade.worldToLocal(p);
    const k = (p.x + SIDE / 2) / c - 0.5;
    const j = (SIDE / 2 - p.y) / c - 0.5;
    if (k < -1 || j < -1 || k > kol || j > kol) return null;
    return { k, j };
  }

  // Et punkt i verden midt på felt (k, j)
  function punkt(k, j, ud = new THREE.Vector3()) {
    ud.set(-SIDE / 2 + (k + 0.5) * c, SIDE / 2 - (j + 0.5) * c, 0);
    return plade.localToWorld(ud);
  }

  tegnBånd('normal');
  sætSynlighed(0);
  return {
    gruppe,
    radius: HØJDE / 2,
    kol,
    halvMål,
    // Så stor en del af vinduets højde er dækket øverst ("Næste skridt") og nederst (farverne). Pladen står
    // imellem. synlig: vinduets halve højde i enheder. midt: pladens midte (halvMål)
    sætLuft(op, ned, synlig, midt = 0) { indhold.position.y = (ned - op) * synlig - midt; },
    nårFremme: (f) => { nårFremme = f; },
    klar: () => klar, // falsk, mens den fra Blender hentes
    dækker: () => klar && Boolean(ny) && synlighed === 1 && ind === 1, // bordet fylder billedet, så væsken kan tegnes til sidst
    blender: () => (VIL_HAVE ? { på: klar && Boolean(ny), klar, prik: ny?.prik, model, hjørner: () => [[-SKÅL[0], SKÅL[1], 0], [SKÅL[0], SKÅL[1], 0], [-SIDE / 2, ...skiltTop], [SIDE / 2, ...skiltTop]].map((q) => vippet.localToWorld(new THREE.Vector3(...q))) } : null), // (til testen og billederne)
    sætSynlighed,
    opdater,
    vis,
    tøm,
    sætSkilt,
    sætRinge,
    sætPuls,
    sætStreg: (til) => { streg.visible = til; },
    streg: () => streg.visible,
    feltVed,
    punkt,
    model: () => model,
    skilt: () => skiltNøgle,
  };
}
