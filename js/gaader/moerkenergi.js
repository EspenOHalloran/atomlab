// Gåden "Hvorfor udvider Universet sig hurtigere og hurtigere?" i 3D (mørk energi, docs/drejebog-gaade-moerk-energi.md).
// Teksterne står i js/data/gaader.js (scene), kurverne i js/data/moerkenergi.js og galakserne (shaderen) i galakser.js.
// Trin 1: Galakserne om Mælkevejen. "Slip dem løs" kører hvide prikker, som kun tyngdekraften virker på (det, alle ventede).
// Efter svaret kører de rigtige galakser i farve med. Et ophold ved "i dag", og så fremtiden: Galakserne bliver hvide (ikke
// målt), suser forbi kameraet, og der bliver tomt om os. Sporet bag hver er så langt, som den er kommet på SPOR_TID.
// Galaksernes størrelse er fast. Det er afstanden, der vokser.
// Trin 2: Tiden som en tragt af ringe (radius = afstanden). Efter svaret fremtidens ringe, stiplede, og to knapper: "Altid
// lige stærk" og "Bliver svagere".
// Trin 3 og det sidste billede: DESI. Et kort over galakser i to vifter, der vokser ud fra os, og pladen med 5.000 robotter.

import * as THREE from 'three';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { glød, skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { gådeMed } from '../data/gaader.js';
import { I_DAG, målt, kunTyngde, svagere, fartAf } from '../data/moerkenergi.js';
import { fuld, stiplet, stempel } from './streg.js';
import { lavGalakser, lavTal } from './galakser.js';

const HB = 9; // den halve bredde og højde af det, kameraet skal se (planet z = 0)
const HH = 6;
// På telefonen er scenen lille: skiltene er større i forhold til den, og ringenes streger tyndere, så de ikke løber sammen
const lille = () => verden.hul.width < 520 || verden.hul.height < 420;
const skilt = (tekst, farve, størrelse) => lavSkilt(tekst, farve, størrelse * (lille() ? 1.7 : 1));
const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };

export function lavNær(ctx) {
  const { gruppe, linje, knapper, passer, ROLIG } = ctx;
  const gåde = gådeMed('moerkenergi');
  const T = gåde.scene;
  const rum = lavRum(gruppe, T, ROLIG, linje, knapper);
  let tragt = null;
  let desi = null;
  let tilstand = null; // 'rum' | 'tragt' | 'desi'
  let tid0 = 0;

  function trin(n, valgt) {
    const ny = n === 0 ? 'rum' : n === 1 ? 'tragt' : 'desi';
    if (ny !== tilstand) {
      tilstand = ny;
      verden.styring.enabled = false;
      verden.styring.autoRotate = false;
      passer(HB, HH);
    }
    rum.g.visible = ny === 'rum';
    if (tragt) tragt.g.visible = ny === 'tragt';
    if (desi) desi.g.visible = ny === 'desi';
    if (ny === 'rum') rum.vis(valgt !== null);
    else if (ny === 'tragt') {
      tragt ??= lavTragt(gruppe, T, ROLIG, linje, knapper);
      tragt.g.visible = true;
      tragt.vis(valgt !== null);
    } else {
      desi ??= lavDesi(gruppe, T, ROLIG);
      desi.g.visible = true;
      linje(n >= 3 ? `Sig det til en ven: ${gåde.ven}` : T.desi);
      knapper([]);
    }
  }

  function opdater(dt, tid) {
    tid0 = tid;
    if (tilstand === 'rum') rum.opdater(dt);
    else if (tilstand === 'tragt') tragt.opdater(dt);
    else if (tilstand) desi.opdater(dt);
  }

  return {
    drejer: false,
    egetKamera: false,
    trin,
    opdater,
    tryk: () => { if (tilstand === 'rum') rum.spring(); },
    spol: (s) => { for (let i = 0; i < s * 30; i++) opdater(1 / 30, tid0 + 1 / 30); },
    test: () => ({ tilstand, rum: rum.test(), tragt: tragt?.test() ?? null, desi: desi?.test() ?? null }),
    fjern: () => { verden.styring.enabled = true; },
  };
}

// ---------- Trin 1: galakserne ----------
const ANTAL = LAV_KVALITET ? 42 : 74;
const FORBI = LAV_KVALITET ? 5 : 8; // så mange af dem ligger næsten i retning af kameraet, så de suser forbi det
const START = 1; // milliarder år efter Big Bang
const TOMT = 40;
const HAST = 2.4; // milliarder år i sekundet
const OPHOLD = 4; // sekunder ved "i dag"
const SPOR_TID = 1.45; // milliarder år: sporet er så langt, som galaksen er kommet på den tid med farten nu

function lavRum(gruppe, T, ROLIG, linje, knapper) {
  const N = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const tal = lavTal(41);
  const pladser = [];
  for (let i = 0; i < ANTAL; i++) {
    const z = i < FORBI ? 0.93 + 0.06 * tal() : 1 - (2 * (i - FORBI + 0.5)) / (ANTAL - FORBI); // jævnt fordelt på en kugle
    const v = i * 2.39996 + tal() * 0.5;
    const r = 2.7 + 5.6 * tal() ** 0.75;
    const s = Math.sqrt(1 - z * z);
    pladser.push([Math.cos(v) * s * r, Math.sin(v) * s * r * 0.64, z * r]);
  }
  const hvide = lavGalakser(pladser, { størrelse: 0.36, hvid: true, spor: true, bred: 0.08 });
  const rigtige = lavGalakser(pladser, { størrelse: 0.85, spor: true, bred: 0.13 });
  const os = lavGalakser([[0, 0, 0]], { størrelse: 0.85, frø: 3 });
  const osNavn = skilt(N.os, '#ffe2a8', 0.5);
  osNavn.position.set(0, lille() ? -0.9 : -0.72, 0.2);
  g.add(hvide.g, rigtige.g, os.g, osNavn);

  // Tiden som en linje øverst: fuld til i dag (målt) og stiplet bagefter. Kun mærket flytter sig, så teksten står stille
  const X0 = -7.4, X1 = 7.4, Y = 5.6;
  const x = (tT) => X0 + ((X1 - X0) * tT) / TOMT;
  const tidslinje = new THREE.Group();
  const fremtid = new THREE.Group();
  const FARVE = new THREE.Color(0.35, 0.75, 1.0);
  tidslinje.add(fuld([[X0, Y, 0], [x(I_DAG), Y, 0]], FARVE, { bredde: 2.4 }));
  const bagefter = stiplet([[x(I_DAG), Y, 0], [X1, Y, 0]], { bredde: 1.8, streg: 0.2, mellem: 0.16 });
  bagefter.material.opacity = 0.6; // under grænsen for gløden
  fremtid.add(bagefter);
  for (const [tT, tekst, i] of [[0, N.bigbang, tidslinje], [I_DAG, N.iDag, tidslinje], [I_DAG + 10, N.om10, fremtid], [I_DAG + 20, N.om20, fremtid]]) {
    i.add(fuld([[x(tT), Y - 0.14, 0], [x(tT), Y + 0.14, 0]], FARVE, { bredde: 2 }));
    const s = skilt(tekst, '#c9d8f5', 0.46);
    s.position.set(x(tT) + (tT === 0 ? 0.35 : 0), Y - 0.5, 0.2);
    i.add(s);
  }
  const mærke = glød(new THREE.Color(1.3, 1.25, 1.0), 0.75, 1);
  g.add(tidslinje, fremtid, mærke);

  let svaret = false;
  let fase = 'klar'; // klar | hvid | hvidSlut | begge | iDag | fremtid | tomt
  let t = START;
  let ur = 0; // sekunder i fasen
  const løber = () => fase === 'hvid' || fase === 'begge' || fase === 'fremtid';

  function stil() {
    const frem = blød((t - I_DAG) / 5);
    // Helt tæt i begyndelsen ligger galakserne oven i hinanden: skru ned, så det ikke bliver en hvid klat
    const tæt = 0.4 + 0.6 * blød((målt(t) - 0.12) / 0.4);
    const toner = ROLIG && ur < 0.5 ? ur / 0.5 : 1; // "Reducer bevægelse": tonen i stedet for turen
    const spor = SPOR_TID / 14.507;
    hvide.sæt(kunTyngde(t), (1 - frem) * tæt * toner * (svaret ? 0.75 : 1), 0, spor * fartAf(kunTyngde, t));
    rigtige.sæt(målt(t), svaret ? tæt * toner : 0, frem, spor * fartAf(målt, t));
    os.sæt(1);
    fremtid.visible = svaret;
    mærke.position.set(x(t), Y, 0.1);
  }
  function skift(ny) {
    fase = ny;
    ur = 0;
    if (ny === 'klar' || ny === 'hvid' || ny === 'begge') t = START;
    if (ny === 'hvidSlut' || ny === 'iDag' || ny === 'fremtid') t = I_DAG;
    if (ny === 'tomt') t = TOMT;
    linje({ klar: T.start, hvid: T.hvide, hvidSlut: T.hvideSlut, begge: T.rigtige, iDag: T.iDag, fremtid: T.fremtid, tomt: T.tomt }[ny]);
    knapper([{ tekst: ny === 'klar' ? T.slip : T.igen, id: 'slip', gør: () => { lyd.klik(); start(); } }]);
    if (ny === 'iDag') lyd.opdaget();
    stil();
  }
  // Med "Reducer bevægelse" springer den til næste ophold
  const start = () => skift(svaret ? (ROLIG ? 'iDag' : 'begge') : ROLIG ? 'hvidSlut' : 'hvid');
  const videre = () => {
    if (fase === 'hvid') skift('hvidSlut');
    else if (fase === 'begge') skift('iDag');
    else if (fase === 'iDag') skift(ROLIG ? 'tomt' : 'fremtid');
    else if (fase === 'fremtid') skift('tomt');
  };

  return {
    g,
    vis(efter) {
      if (efter && !svaret) { svaret = true; start(); return; }
      svaret = efter;
      if (!efter) skift('klar');
      else skift(fase);
    },
    // Et tryk i billedet: slip dem løs, eller spring til det næste ophold
    spring() { if (fase === 'klar') start(); else videre(); },
    opdater(dt) {
      ur += dt;
      if (løber()) {
        t += dt * HAST;
        if (t >= (fase === 'fremtid' ? TOMT : I_DAG)) videre();
      } else if (fase === 'iDag' && ur > OPHOLD) videre();
      stil();
    },
    test: () => ({ fase, t, antal: ANTAL, hvide: hvide.test(), rigtige: rigtige.test(), synlige: { hvide: hvide.g.visible, rigtige: rigtige.g.visible, fremtid: fremtid.visible } }),
  };
}

// ---------- Trin 2: tragten af ringe ----------
const R_IDAG = 1.12; // ringens radius i dag
const X_PR_ÅR = 0.41; // enheder langs tiden pr. milliard år
function lavTragt(gruppe, T, ROLIG, linje, knapper) {
  const N = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const skrå = new THREE.Group(); // set lidt fra siden, så ringene er ellipser
  skrå.rotation.y = -0.5;
  skrå.position.set(-0.3, 0.2, 0);
  g.add(skrå);
  const xT = (tT) => (tT - 20) * X_PR_ÅR;
  const tynd = lille() ? 0.6 : 1;
  const cirkel = [];
  for (let k = 0; k <= 72; k++) { const v = (k / 72) * Math.PI * 2; cirkel.push([0, Math.cos(v), Math.sin(v)]); }
  const profil = (kurve, fra, til, tegn) => {
    const p = [];
    for (let k = 0; k <= 48; k++) { const tT = fra + ((til - fra) * k) / 48; p.push([xT(tT), tegn * R_IDAG * kurve(tT), 0]); }
    return p;
  };

  // Målt: en ring for hver milliard år og en i dag, med små galakser på
  const farve = new THREE.Color();
  const pladser = [];
  const tal = lavTal(17);
  for (let i = 1; i <= 14; i++) {
    const tT = Math.min(i, I_DAG);
    const idag = i === 14;
    farve.setRGB(0.95 - 0.055 * i, 0.4 + 0.03 * i, 0.55 + 0.05 * i).multiplyScalar(idag ? 0.95 : 0.42);
    const r = fuld(cirkel, farve, { bredde: (idag ? 3 : 1.7) * tynd });
    r.position.x = xT(tT);
    r.scale.setScalar(R_IDAG * målt(tT));
    skrå.add(r);
    if (i % 2 === 0) for (let k = 0; k < 5; k++) {
      const v = k * 1.2566 + i * 0.35 + tal() * 0.4;
      pladser.push([xT(tT), R_IDAG * målt(tT) * Math.cos(v) * 0.8, R_IDAG * målt(tT) * Math.sin(v) * 0.8]);
    }
  }
  const FARVE = new THREE.Color(0.2, 0.42, 0.65);
  for (const s of [1, -1]) skrå.add(fuld(profil(målt, 0.05, I_DAG, s), FARVE, { bredde: 2 * tynd }));
  const små = lavGalakser(pladser, { størrelse: 0.36, frø: 13 });
  små.sæt(1, 0.7);
  skrå.add(små.g);
  const bang = glød(new THREE.Color(1.3, 1.0, 0.65), 0.9, 0.9);
  bang.position.x = xT(0);
  skrå.add(bang);
  const navn = (tekst, tT, y, farveN) => { const s = skilt(tekst, farveN, 0.52); s.position.set(xT(tT), y, 0); skrå.add(s); return s; };
  navn(N.bigbang, 0.4, -1.0, '#ffe2a8');
  navn(N.iDag, I_DAG, -R_IDAG - 0.55, '#bfe6ff');

  // Fremtiden: et bud, stiplet. Ringene er to milliarder år fra hinanden og toner lidt ud
  const bud = new THREE.Group();
  skrå.add(bud);
  const ringe = [];
  for (let tT = 16; tT <= TOMT; tT += 2) {
    const r = stiplet(cirkel, { bredde: 2, streg: 0.13, mellem: 0.1 });
    r.position.x = xT(tT);
    bud.add(r);
    ringe.push({ r, tT, a: målt(tT), b: svagere(tT) });
  }
  // Omridset for de to kurver: det ene toner over i det andet, mens ringene glider
  const kanter = [målt, svagere].map((kurve) => [1, -1].map((s) => {
    const l = stiplet(profil(kurve, I_DAG, TOMT, s), { bredde: 2.2, streg: 0.24, mellem: 0.18 });
    bud.add(l);
    return l;
  }));
  const budNavn = skilt(N.fremtid, '#e8eeff', 0.52);
  budNavn.position.set(3.4, -5.1, 0.2);
  g.add(budNavn);
  const st = stempel('GÆT', 0.95);
  st.sprite.position.set(-1.2, 4.0, 1);
  g.add(st.sprite);

  let svaret = null;
  let mål = 0; // 0 = altid lige stærk, 1 = bliver svagere
  let nu = 0;
  let ude = 0; // 0-1: ringene kommer frem én efter én
  let tæt = 1; // 1: før svaret fylder det målte hele billedet, 0: der er gjort plads til fremtiden
  const TÆT = 2.1; // så meget større er tragten før svaret
  const midt = xT(8) * Math.cos(skrå.rotation.y);
  function stil() {
    const f = blød(nu);
    const z = blød(tæt);
    skrå.scale.setScalar(1 + (TÆT - 1) * z);
    skrå.position.x = -0.3 * (1 - z) - midt * TÆT * z;
    for (const o of ringe) {
      o.r.scale.setScalar(R_IDAG * (o.a + (o.b - o.a) * f));
      const k = (o.tT - 14) / (TOMT - 14);
      o.r.material.opacity = blød((ude * 1.3 - k) / 0.3) * (0.8 - 0.35 * k);
    }
    kanter[0].forEach((l) => { l.material.opacity = 0.7 * (1 - f) * ude; });
    kanter[1].forEach((l) => { l.material.opacity = 0.7 * f * ude; });
  }
  function visKnapper() {
    knapper([[T.knapStærk, 'staerk', 0], [T.knapSvagere, 'svagere', 1]].map(([tekst, id, m]) => ({ tekst, id, aktiv: mål === m, gør: () => vælg(m) })));
    linje(mål ? T.svagere : T.stærk);
  }
  function vælg(m) {
    mål = m;
    if (ROLIG) nu = m;
    lyd.klik();
    visKnapper();
    stil();
  }
  return {
    g,
    vis(efter) {
      if (efter !== svaret) {
        svaret = efter;
        mål = nu = 0;
        ude = ROLIG && efter ? 1 : 0;
        tæt = efter && ROLIG ? 0 : 1;
        if (efter) st.slå(ROLIG); else st.skjul();
        stil();
      }
      bud.visible = budNavn.visible = efter;
      if (efter) visKnapper();
      else { knapper([]); linje(T.kant); }
    },
    opdater(dt) {
      if (!svaret) return;
      st.opdater(dt);
      tæt = Math.max(0, tæt - dt / 1.3);
      if (tæt < 0.4) ude = Math.min(1, ude + dt / 2.2);
      nu += Math.sign(mål - nu) * Math.min(Math.abs(mål - nu), dt / 1.4);
      stil();
    },
    test: () => ({ svaret, bud: bud.visible, ringe: ringe.length, stempel: st.landet(), mål, sidste: ringe.at(-1).r.scale.x / R_IDAG, ude, tæt }),
  };
}

// ---------- Trin 3: DESI ----------
// Kortet er tegnet (ikke DESI's data): punkter i tråde mellem knuder i to vifter, med os i midten. Pladen har 5.000 prikker,
// én for hver robot, og de flytter sig, hver gang der peges på nye galakser.
const PUNKTER = LAV_KVALITET ? 4000 : 9000;
const ROBOTTER = 5000;
const VIFTE = 0.6; // viftens halve vinkel
const R_KORT = 8.6;
const HOLD = 1.3; // sekunder mellem hver gang robotterne peger på nye galakser
function lavDesi(gruppe, T, ROLIG) {
  const N = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const tal = lavTal(77);
  const knuder = [];
  for (let i = 0; i < 230; i++) {
    const side = i % 2;
    const v = side * Math.PI + (tal() * 2 - 1) * VIFTE;
    const r = 0.5 + (R_KORT - 0.5) * Math.sqrt(tal());
    knuder.push([Math.cos(v) * r, Math.sin(v) * r]);
  }
  // Tråde: hver knude til sine tre nærmeste
  const tråde = [];
  knuder.forEach((a, i) => {
    knuder.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(([, j]) => j !== i).sort((p, q) => p[0] - q[0]).slice(0, 3)
      .forEach(([d, j]) => { if (d < 2.2) tråde.push([a, knuder[j], d]); });
  });
  const pos = new Float32Array(PUNKTER * 3);
  const f = new Float32Array(PUNKTER * 3);
  const c = new THREE.Color();
  const FJERN = new THREE.Color(0.3, 0.5, 1.1);
  const normal = () => (tal() + tal() + tal() - 1.5) * 0.9;
  for (let i = 0; i < PUNKTER; i++) {
    let x, y;
    const slags = tal();
    if (slags < 0.72) {
      const [a, b] = tråde[Math.floor(tal() * tråde.length)];
      const u = tal();
      x = a[0] + (b[0] - a[0]) * u + normal() * 0.09;
      y = a[1] + (b[1] - a[1]) * u + normal() * 0.09;
    } else if (slags < 0.88) {
      const a = knuder[Math.floor(tal() * knuder.length)];
      x = a[0] + normal() * 0.17;
      y = a[1] + normal() * 0.17;
    } else {
      const v = Math.floor(tal() * 2) * Math.PI + (tal() * 2 - 1) * VIFTE;
      const r = R_KORT * Math.sqrt(tal());
      x = Math.cos(v) * r;
      y = Math.sin(v) * r;
    }
    pos.set([x, y, 0], i * 3);
    const r = Math.hypot(x, y) / R_KORT;
    c.setRGB(1.0, 0.7, 0.34).lerp(FJERN, r); // farven viser, hvor langt væk de er
    f.set([c.r, c.g, c.b], i * 3);
  }
  const lavPunkter = (p, farver, uniforms, vertexShader) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    geo.setAttribute('farve', new THREE.BufferAttribute(farver, 3));
    const m = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms, vertexShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      fragmentShader: 'varying vec3 vFarve; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vFarve * smoothstep(0.5, 0.1, d), 1.0); }',
    }));
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  // uTaet: skærmpunkter pr. enhed, så prikkerne er lige store i forhold til kortet på alle skærme
  const tæt = { value: 40 };
  const kortU = { uR: { value: 0 }, uTaet: tæt };
  lavPunkter(pos, f, kortU, /* glsl */ `
    attribute vec3 farve; uniform float uR, uTaet; varying vec3 vFarve;
    void main() {
      float r = length(position.xy);
      float ny = smoothstep(uR - 0.9, uR, r); // de nyeste lyser op
      vFarve = farve * step(r, uR) * (0.6 + 0.5 * ny);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = max(1.6, uTaet * (0.075 + 0.06 * ny));
    }`);
  // Pladen: 5.000 robotter i en solsikkespiral
  const RP = 1.45;
  const PY = -4.1;
  const pp = new Float32Array(ROBOTTER * 3);
  const pf = new Float32Array(ROBOTTER * 3);
  for (let i = 0; i < ROBOTTER; i++) {
    const r = RP * Math.sqrt((i + 0.5) / ROBOTTER);
    const v = i * 2.39996;
    pp.set([Math.cos(v) * r, Math.sin(v) * r + PY, 0.1], i * 3);
    pf.set([tal(), tal(), tal()], i * 3); // tilfældige tal: hvornår og hvorhen den flytter sig
  }
  const pladeU = { uHold: { value: 0 }, uF: { value: 1 }, uTaet: tæt };
  lavPunkter(pp, pf, pladeU, /* glsl */ `
    attribute vec3 farve; uniform float uHold, uF, uTaet; varying vec3 vFarve;
    void main() {
      float s0 = fract(farve.x * 57.0 + uHold * 0.618), s1 = fract(s0 + 0.618);
      float f = smoothstep(farve.y * 0.5, farve.y * 0.5 + 0.3, uF);
      float v = 6.283 * mix(s0, s1, f);
      vec3 p = position + vec3(cos(v), sin(v), 0.0) * 0.02;
      float lys = 0.25 + 0.75 * smoothstep(0.75, 0.9, uF) * (0.4 + 0.6 * farve.z);
      vFarve = vec3(0.45, 0.85, 1.1) * lys * 1.1;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = max(1.2, uTaet * 0.035);
    }`);
  const ring = [];
  for (let k = 0; k <= 64; k++) { const v = (k / 64) * Math.PI * 2; ring.push([Math.cos(v) * (RP + 0.1), Math.sin(v) * (RP + 0.1) + PY, 0]); }
  g.add(fuld(ring, new THREE.Color(0.5, 0.62, 0.75), { bredde: 2 }));
  const os = glød(new THREE.Color(1.5, 1.25, 0.8), 0.8, 1);
  g.add(os);
  const navn = (tekst, x, y, farve) => { const s = skilt(tekst, farve, 0.5); s.position.set(x, y, 0.3); g.add(s); };
  navn(N.os, 0, 0.62, '#ffe2a8');
  navn(N.robotter, 3.6, PY - 0.9, '#bfe6ff');
  navn(N.kort, 0, 3.4, '#d6deef');

  let t = 0;
  const RUNDE = 16; // sekunder om at vise hele kortet, og så står det
  const stil = () => {
    const h = t / HOLD;
    // Kortet vokser et stykke, hver gang robotterne står rigtigt
    const f = h - Math.floor(h);
    kortU.uR.value = ROLIG ? R_KORT + 1 : Math.min(R_KORT + 1, 0.4 + ((Math.floor(h) + blød((f - 0.75) / 0.25)) * HOLD * (R_KORT + 1)) / RUNDE);
    pladeU.uHold.value = ROLIG ? 0 : Math.floor(h);
    pladeU.uF.value = ROLIG ? 1 : f;
    const { kamera, renderer } = verden;
    tæt.value = (renderer.domElement.height / 2) / (Math.tan((kamera.fov * Math.PI) / 360) * Math.max(1, kamera.position.z));
  };
  stil();
  return {
    g,
    opdater(dt) { t += dt; stil(); },
    test: () => ({ punkter: PUNKTER, robotter: ROBOTTER, ude: kortU.uR.value, helt: kortU.uR.value >= R_KORT + 1 }),
  };
}
