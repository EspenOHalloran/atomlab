// Gåden "Hvordan virker tyngdekraften i det allermindste?" i 3D (docs/drejebog-gaade-tyngdekraft.md). Teksterne står i
// js/data/gaader.js (scene), tallene i js/data/tyngdekraft.js og tingene på bordet i bord.js.
// Trin 1: En clips på et skrivebord. Kameraet suser baglæns, til hele Jorden kan ses med tråde ind til clipsen, og ned igen.
// Så trækker man en lille magnet ned til clipsen, og den vinder. Efter svaret kan man tage Jorden væk: Bordet toner ud, og
// tingene falder mod hinanden (Newtons lov, regnet på forhånd af faldSammen), mens et ur går.
// Trin 2, trin 3 og det sidste billede har lampen fra lys.js, til de får deres egne scener (næste PR).
//
// Bordets rum er i cm (bord.js). Kameraet står stille og ser lige ind på z = 0. I stedet flyttes bordet: udsnit = { s: enheder
// pr. cm, h: hvor meget bordet er vippet mod os, x, y: hvor (mx, my, mz) i bordets rum står på skærmen }.
// Alt i flyvningen følger ét tal, z (0 = ved bordet, 1 = hele Jorden), så den kan gå begge veje og springes over.

import * as THREE from 'three';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { glød, skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { gådeMed, læsetid } from '../data/gaader.js';
import { BORD, faldSammen, pladsVed, magnetTræk } from '../data/tyngdekraft.js';
import { lavRytme, sætLevende, fastTal } from '../data/levende-tal.js';
import { lavBord, lavMagnet, CLIPS_L, NUL } from './bord.js';
import { lavLys } from './lys.js';
import { lavSandkorn } from './tyngdekraft-sandkorn.js';

const HB = 9; // den halve bredde og højde af det, kameraet skal se (planet z = 0)
const HH = 6;
const lille = () => verden.hul.width < 520 || verden.hul.height < 420;
const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };
const bland = (a, b, f) => a + (b - a) * f;

const TÆT = { s: 2.5, h: 0.62, x: 0, y: -0.3, mx: 0, my: 0, mz: 0 };
const VED = { s: 1.42, h: 0.4, x: 0, y: -2.7, mx: 0, my: 0, mz: 0 };
const TÆT_TID = 2; // kun clipsen (stilguiden A6)
const UD = 2.4, HOLD = 2.1, IND = 1.5; // flyvningen ud, hele Jorden og ned igen
const DEKADER = 7.5; // så mange gange 10 er der fra bordet til hele Jorden
const JORD_R = 5;
const PIL = 1.5; // Jordens pil i cm (altid lige lang)
const TIME = 1.5; // sekunder pr. time, når Jorden er væk
const VÆK_TID = 2.5;
const TILBAGE_TID = 1.7;
const TONING = 0.45; // "Reducer bevægelse": billedet toner i stedet for at flyve
const GREB = 26; // (hvor hurtigt magneten følger fingeren)

export function lavNær(ctx) {
  const { gruppe, linje, knapper, passer, ROLIG } = ctx;
  const T = gådeMed('tyngdekraft').scene;
  const fald = faldSammen(); // (regnes, mens billedet er sort)
  const trin1 = new THREE.Group();
  gruppe.add(trin1);
  const rum = lavRum(trin1);
  const jord = lavJord(trin1);
  const bord = lavBord();
  trin1.add(bord.g);
  const magnet = lavMagnet();
  bord.g.add(magnet);
  const pile = lavPile(bord.g, T);
  const lampe = new THREE.PointLight(0xffb65c, 0, 0, 0);
  bord.g.add(lampe);
  lampe.position.set(-6, 9, 5);
  const ur = lavUr(T);
  const mørke = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: 0x02030a, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  mørke.position.z = 7;
  mørke.renderOrder = 50;
  mørke.visible = false;
  trin1.add(mørke);
  let stor = null; // lampen i trin 2 og 3
  let sandkorn = null; // trin 2 (laves første gang, man kommer til det)

  let fase = 'start'; // start, ud, hold, ind (flyvningen), bord, væk, tomt, klump, tilbage
  let t = 0; // sekunder i fasen
  let nu = -1; // trinet
  let svaret = false;
  let tid0 = 0;
  let toning = null; // { t, gør }
  let linjeKø = null; // { om, tekst }
  const udsnit = { ...TÆT };

  // ---------- Magneten og clipsene ----------
  // Kæden: led[0] er magnetens underside, og led[i] er den nederste ende af clips nr. i. Leddene falder og svinger (Verlet), og
  // stykket mellem to led er altid en clips langt.
  const clips = ['clips', 'clips2', 'clips3'].map((id) => bord.ting.find((x) => x.id === id));
  const m = { x: 2.6, y: 5.2, til: { x: 2.6, y: 5.2 }, synlig: 0, rørt: false, greb: null, selv: null };
  const led = [new THREE.Vector3()];
  const før = [new THREE.Vector3()];
  let hænger = []; // clipsene på magneten i rækkefølge
  let suger = 0; // sekunder tilbage, mens den nærmeste ende springer op
  const ende = new THREE.Vector3(), anden = new THREE.Vector3(), akse = new THREE.Vector3(), v1 = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), q1 = new THREE.Quaternion();
  let træk = 0; // magnetens træk i den første clips (1 = Jordens)

  // En lagt clips' to ender: den, der er nærmest p, i ende, og den anden i anden
  function ender(c, p) {
    akse.copy(X).applyQuaternion(c.drejet).multiplyScalar(CLIPS_L / 2);
    ende.copy(c.hvile).add(akse);
    anden.copy(c.hvile).sub(akse);
    c.vendt = anden.distanceToSquared(p) < ende.distanceToSquared(p);
    if (c.vendt) { v1.copy(ende); ende.copy(anden); anden.copy(v1); }
  }
  // Clipsens mesh mellem to punkter (a er den ende, magneten tog fat i), drejet mindst muligt fra, som den lå på bordet
  function lægMesh(c, a, b) {
    c.mesh.position.copy(a).add(b).multiplyScalar(0.5);
    v1.copy(b).sub(a).normalize().multiplyScalar(c.vendt ? 1 : -1);
    akse.copy(X).applyQuaternion(c.drejet);
    c.mesh.quaternion.copy(q1.setFromUnitVectors(akse, v1)).multiply(c.drejet);
  }
  function snup(c, p) { // clipsen springer op til det nederste led
    ender(c, p);
    led.push(anden.clone());
    før.push(anden.clone());
    hænger.push({ c, fra: ende.clone(), f: 0 });
    lyd.tik();
    lyd.klik();
    suger = 0.1;
    if (hænger.length === 1) {
      if (nu === 0 && fase === 'bord') { linje(T.klik); linjeKø = svaret ? { om: læsetid(T.klik) + 0.6, tekst: T.alt } : null; }
      pile.klik();
    }
  }
  function slipAlt() {
    for (const h of hænger) { h.c.fald = { t: 0, p: h.c.mesh.position.clone(), q: h.c.mesh.quaternion.clone() }; }
    hænger = [];
    led.length = før.length = 1;
  }

  function opdaterMagnet(dt, tid) {
    if (m.selv) { // "Næste ›" gør det selv: ned til clipsen og op igen
      m.selv.t += dt;
      const s = m.selv.t;
      if (!hænger.length) { const f = blød(s / 0.9); m.til.x = bland(m.selv.x, 1.3, f); m.til.y = bland(m.selv.y, 0.5, f); m.selv.op = s; }
      else { const f = blød((s - m.selv.op - 0.25) / 1.3); m.til.x = bland(1.3, 0.5, f); m.til.y = bland(m.til.y, 4.5, f); if (f >= 1) m.selv = null; }
    }
    const følg = 1 - Math.exp(-dt * GREB);
    m.x += (m.til.x - m.x) * følg;
    m.y += (m.til.y - m.y) * følg;
    magnet.position.set(m.x, m.y, 0);
    magnet.rotation.z = THREE.MathUtils.clamp((m.til.x - m.x) * -0.25, -0.3, 0.3);
    led[0].set(m.x, m.y, 0);

    // Den nærmeste clips på bordet: trækket i den, og om den springer op til det nederste led
    const nederst = led[led.length - 1];
    træk = hænger.length ? 1.5 : 0;
    for (const c of clips) {
      if (c.fald) continue;
      if (hænger.some((h) => h.c === c)) continue;
      ender(c, nederst);
      const d = ende.distanceTo(nederst);
      // En clips på en clips trækker svagere end magneten selv
      const f = magnetTræk(d * (1 + 0.1 * hænger.length));
      if (c === clips[0] && !hænger.length) træk = f;
      if (f >= 1 && fase === 'bord' && suger <= 0) { snup(c, nederst); break; }
      // Den ryster og vipper op i den ende, der er nærmest
      const løft = f > 0.06 ? Math.min(0.85, f) : 0;
      v1.copy(ende);
      v1.y += løft * 0.85 + (ROLIG || løft < 0.12 ? 0 : Math.sin(tid * 71) * 0.035 * løft);
      v1.z += ROLIG || løft < 0.12 ? 0 : Math.sin(tid * 53) * 0.03 * løft;
      if (løft) { ende.copy(v1); lægMesh(c, ende, anden); }
      else { c.mesh.position.copy(c.hvile); c.mesh.quaternion.copy(c.drejet); }
    }
    suger -= dt;

    // Kæden svinger
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let k = 0; k < n && hænger.length; k++) {
      for (let i = 1; i < led.length; i++) {
        const p = led[i], f = før[i];
        const luft = Math.exp(-h * 1.6);
        const x = (p.x - f.x) * luft, y = (p.y - f.y) * luft, z = (p.z - f.z) * luft;
        f.copy(p);
        p.x += x; p.y += y - 210 * h * h; p.z += z; // (tyngden er skruet ned, så man kan følge svinget)
      }
      for (let r = 0; r < 6; r++) {
        for (let i = 1; i < led.length; i++) {
          v1.copy(led[i]).sub(led[i - 1]);
          const fejl = (v1.length() - CLIPS_L * 0.94) / v1.length();
          if (i === 1) led[i].addScaledVector(v1, -fejl);
          else { led[i].addScaledVector(v1, -fejl / 2); led[i - 1].addScaledVector(v1, fejl / 2); }
        }
        for (let i = 1; i < led.length; i++) if (led[i].y < 0.07) { led[i].y = 0.07; før[i].x = bland(før[i].x, led[i].x, 0.2); }
      }
    }
    hænger.forEach((h2, i) => {
      h2.f = Math.min(1, h2.f + dt / 0.09);
      ende.lerpVectors(h2.fra, led[i], h2.f * h2.f);
      lægMesh(h2.c, ende, led[i + 1]);
    });
  }
  // Slupne clips falder ned på deres pladser
  function opdaterFald(dt) {
    for (const c of clips) {
      if (!c.fald) continue;
      c.fald.t += dt;
      const f = Math.min(1, c.fald.t / 0.4);
      c.mesh.position.lerpVectors(c.fald.p, c.hvile, f);
      c.mesh.position.y = bland(c.fald.p.y, c.hvile.y, f * f);
      c.mesh.quaternion.slerpQuaternions(c.fald.q, c.drejet, f);
      if (f >= 1) c.fald = null;
    }
  }

  // ---------- Jorden væk: tingene falder sammen ----------
  const pladser = new Float32Array(BORD.length * 3);
  const [MX, MY, MZ] = fald.midt;
  const start = bord.ting.map((x) => ({ p: x.hvile.clone(), q: x.drejet.clone() })); // (tilbage: hvorfra de falder)
  let timer = 0;
  let mødt = 0;
  const rytme = lavRytme();
  const blink = glød(new THREE.Color(1.0, 0.86, 0.55), 1, 0);
  blink.renderOrder = 6;
  bord.g.add(blink);
  function sætPladser(f) { // f: 0 = som på bordet, 1 = som i regnestykket
    pladsVed(fald, timer, pladser);
    bord.ting.forEach((x, i) => {
      v1.set(pladser[i * 3] - NUL.x, pladser[i * 3 + 2], pladser[i * 3 + 1] - NUL.y);
      x.mesh.position.x = v1.x;
      x.mesh.position.z = v1.z;
      x.mesh.position.y = bland(x.hvile.y, v1.y, f);
    });
  }
  // Udsnittet følger det yderste af tingene ind
  function udsnitRum(ud) {
    let r = 0;
    for (let i = 0; i < BORD.length; i++) r = Math.max(r, Math.hypot(pladser[i * 3] - MX, pladser[i * 3 + 1] - MY) + (i === 1 ? 2.4 : 1));
    ud.s = Math.min(1.15, 5.6 / r);
    ud.h = 1.12;
    ud.x = 0; ud.y = 0.2;
    ud.mx = MX - NUL.x; ud.my = MZ; ud.mz = MY - NUL.y;
    return ud;
  }
  const rumU = { ...VED };

  function visTimer(tving) {
    if (tving) rytme.nulstil();
    if (rytme(tving ? 1 : 0.0)) ur.sæt(timer);
  }

  function skift(ny) { fase = ny; t = 0; }
  // Med "Reducer bevægelse" toner billedet ned, skifter og toner op
  function ton(gør) { toning = { t: 0, gør }; }

  function tagVæk() {
    lyd.klik();
    linjeKø = null;
    linje(T.væk);
    m.selv = m.greb = null;
    slipAlt();
    knapper([]);
    timer = 0;
    mødt = 0;
    pladsVed(fald, 0, pladser);
    if (ROLIG) ton(() => { skift('tomt'); ur.vis(true); visTimer(true); tomtKnap(); });
    else { skift('væk'); lyd.sus(2.2); }
  }
  const tomtKnap = () => knapper([{ tekst: T.knapTilbage, id: 'tilbage', gør: sætTilbage }]);
  function sætTilbage() {
    lyd.klik();
    verden.styring.enabled = verden.styring.autoRotate = false;
    linjeKø = null;
    ur.vis(false);
    bord.ting.forEach((x, i) => { start[i].p.copy(x.mesh.position); start[i].p.y += 5; start[i].q.copy(x.mesh.quaternion); });
    timer = 0;
    linje(T.tilbage);
    linjeKø = { om: læsetid(T.tilbage) + 1, tekst: T.alt };
    knapper([]);
    if (ROLIG) ton(() => { retKamera(1); liggende(); skift('bord'); bordKnap(); });
    else { skift('tilbage'); lyd.opbygning(); }
  }
  function liggende() {
    for (const x of bord.ting) { x.mesh.position.copy(x.hvile); x.mesh.quaternion.copy(x.drejet); }
    m.x = m.til.x = 2.6;
    m.y = 9;
    m.til.y = 4.4;
  }
  const bordKnap = () => knapper(svaret && fase === 'bord' ? [{ tekst: T.knapVæk, id: 'vaek', gør: tagVæk }] : []);

  // Flyvningen er slut: magneten kommer ind, og man kan begynde
  function tilBord() {
    skift('bord');
    m.synlig = 1;
    if (svaret && !hænger.length) selv();
    else linje(svaret ? T.alt : T.pile);
    bordKnap();
  }
  // "Næste ›" uden at have trukket: magneten gør det selv
  function selv() {
    m.selv = { t: 0, x: m.til.x, y: m.til.y, op: 0 };
    m.greb = null;
  }

  function trin(n, valgt) {
    const skifter = n !== nu;
    const nytSvar = n === 0 && valgt !== null && (skifter || !svaret);
    nu = n;
    trin1.visible = n === 0;
    if (skifter) { verden.styring.enabled = false; verden.styring.autoRotate = false; }
    if (sandkorn) sandkorn.g.visible = n === 1;
    if (n === 1) {
      ur.vis(false);
      if (stor) stor.gruppe.visible = false;
      if (!sandkorn) {
        sandkorn = lavSandkorn(gruppe, { T, linje, knapper, ROLIG, lille: lille() });
        sandkorn.sætHøjde(() => verden.renderer.domElement.height);
      }
      if (skifter) passer(HB, HH);
      sandkorn.trin(valgt, skifter);
      return;
    }
    if (n > 0) {
      ur.vis(false);
      if (!stor) { stor = lavLys('tyngdekraft'); if (stor) gruppe.add(stor.gruppe); }
      if (stor) stor.gruppe.visible = true;
      if (skifter) passer(3.4, 2.8);
      linje(n >= 3 ? `Sig det til en ven: ${gådeMed('tyngdekraft').ven}` : '');
      knapper([]);
      return;
    }
    if (stor) stor.gruppe.visible = false;
    svaret = valgt !== null;
    if (skifter) {
      passer(HB, HH);
      if (['væk', 'tomt', 'klump', 'tilbage'].includes(fase)) { slipAlt(); liggende(); skift('bord'); }
      if (fase === 'start') linje(T.start);
      else if (fase === 'bord') linje(svaret ? T.alt : hænger.length ? T.klik : T.pile);
    }
    if (nytSvar && !hænger.length) {
      if (fase !== 'bord') spring();
      else selv();
    } else if (nytSvar) linjeKø = { om: 1.2, tekst: T.alt };
    bordKnap();
  }

  // Et tryk under flyvningen springer til bordet, og mens tingene falder, en time frem
  function spring() {
    if (['start', 'ud', 'hold', 'ind'].includes(fase)) { toning = null; mørke.visible = false; tilBord(); }
    else if (fase === 'tomt') timer = Math.min(fald.færdig, timer + 0.5);
  }

  // Kameraet tilbage til lige forfra, når man har drejet det om klumpen (så fingeren og magneten passer sammen igen)
  const forfra = new THREE.Vector3();
  function retKamera(f) {
    const { kamera, styring } = verden;
    v1.copy(kamera.position).sub(styring.target);
    const d = v1.length();
    v1.lerp(forfra.set(0, 0, d), f).setLength(d);
    kamera.position.copy(styring.target).add(v1);
  }

  let z = 0; // flyvningen
  let alfa = 1; // bordet og rummet
  function opdater(dt, tid) {
    tid0 = tid;
    if (nu === 1) { sandkorn.opdater(dt, tid); return; }
    if (nu > 0) { stor?.opdater(dt, tid); return; }
    t += dt;
    if (linjeKø && (linjeKø.om -= dt) <= 0) { const { tekst } = linjeKø; linjeKø = null; linje(tekst); }
    if (toning) {
      toning.t += dt;
      if (toning.gør && toning.t >= TONING) { toning.gør(); toning.gør = null; }
      mørke.material.opacity = toning.gør ? Math.min(1, toning.t / TONING) : Math.max(0, 2 - toning.t / TONING);
      mørke.visible = mørke.material.opacity > 0.002;
      if (toning.t > TONING * 2) toning = null;
    }
    // Faserne
    if (fase === 'start') {
      z = 0;
      if (t >= TÆT_TID && !toning) {
        if (ROLIG) ton(() => { skift('hold'); linje(T.jorden); });
        else { skift('ud'); linje(T.jorden); lyd.sus(UD); }
      }
    } else if (fase === 'ud') {
      z = blød(t / UD);
      if (t >= UD) skift('hold');
    } else if (fase === 'hold') {
      z = 1;
      if (t >= (ROLIG ? 3.5 : HOLD) && !toning) {
        if (ROLIG) ton(tilBord);
        else { skift('ind'); lyd.sus(IND); }
      }
    } else if (fase === 'ind') {
      z = 1 - blød(t / IND);
      if (t >= IND) tilBord();
    } else z = 0;

    let mod = VED, glid = 1 - Math.exp(-dt * 5);
    alfa = 1;
    let væk = 0; // Jorden falder væk
    if (fase === 'start') mod = TÆT;
    else if (fase === 'væk') {
      væk = Math.min(1, t / VÆK_TID);
      alfa = 1 - blød((væk - 0.15) / 0.6);
      sætPladser(blød(væk));
      mod = udsnitRum(rumU);
      glid = 1 - Math.exp(-dt * 2.4);
      m.til.y = 14;
      if (væk >= 1) { skift('tomt'); ur.vis(true); visTimer(true); tomtKnap(); }
    } else if (fase === 'tomt' || fase === 'klump') {
      alfa = 0;
      if (fase === 'tomt') {
        // Med "Reducer bevægelse" springer uret til 3, 5 og 7 timer med en toning
        if (!ROLIG) timer = Math.min(fald.færdig, timer + dt / TIME);
        else if (t > 3 && !toning) { const næste = [3, 5, fald.færdig].find((x) => x > timer + 0.01); if (næste) ton(() => { timer = næste; t = 0; }); }
        if (rytme(dt)) ur.sæt(timer);
        if (timer > 2.4 && !linjeKø && mødt === 0) linje(T.falder);
        while (mødt < fald.møder.length && fald.møder[mødt].time <= timer) {
          const { b } = fald.møder[mødt++];
          const x = bord.ting[b[0]].mesh.position;
          blink.position.copy(x);
          blink.material.opacity = ROLIG ? 0 : 0.9;
          blink.scale.setScalar(1.6);
          lyd.tik();
        }
        if (timer >= fald.færdig) { skift('klump'); verden.styring.enabled = true; verden.styring.autoRotate = !ROLIG; verden.styring.autoRotateSpeed = 1.6; ur.sæt(timer); lyd.klaret(); linje(T.klump); }
      }
      sætPladser(1);
      mod = udsnitRum(rumU);
      glid = 1 - Math.exp(-dt * 1.6);
    } else if (fase === 'tilbage') {
      alfa = blød(t / 0.7);
      retKamera(1 - Math.exp(-dt * 7));
      let færdig = true;
      bord.ting.forEach((x, i) => {
        const f = Math.max(0, (t - 0.35 - (i % 4) * 0.05) / 1.1);
        if (f < 1) færdig = false;
        const s = Math.min(1, f);
        x.mesh.position.lerpVectors(start[i].p, x.hvile, blød(s * 1.15));
        x.mesh.position.y = x.hvile.y + (start[i].p.y - x.hvile.y) * hop(s);
        x.mesh.quaternion.slerpQuaternions(start[i].q, x.drejet, blød(s * 1.4));
      });
      if (færdig && t > TILBAGE_TID) { retKamera(1); liggende(); skift('bord'); lyd.tik(); bordKnap(); }
    }
    blink.material.opacity = Math.max(0, blink.material.opacity - dt * 1.8);
    blink.visible = blink.material.opacity > 0.01;
    if (ROLIG) glid = 1;
    for (const k in udsnit) udsnit[k] = bland(udsnit[k], mod[k], glid);

    // Bordets plads: skaleret ned i flyvningen
    const g = bord.g;
    const ned = 10 ** (-DEKADER * z);
    const s = udsnit.s * ned;
    // Midten af skærmen glider op til toppen af Jorden, mens man flyver ud
    const zj = blød((z - 0.45) / 0.55);
    const px = udsnit.x * (1 - zj), py = bland(udsnit.y, JORD_R * Math.cos(udsnit.h) - 0.7, zj), pz = JORD_R * Math.sin(udsnit.h) * zj;
    g.visible = s > 2e-4;
    g.scale.setScalar(Math.max(1e-4, s));
    g.rotation.x = udsnit.h;
    v1.set(udsnit.mx, udsnit.my, udsnit.mz).applyAxisAngle(X, udsnit.h).multiplyScalar(s);
    g.position.set(px - v1.x, py - v1.y, pz - v1.z);
    if (g.visible) bord.tegn(alfa);
    lampe.intensity = 1.5 * alfa * (1 - blød(z * 4));
    rum.opdater({ z, alfa, px, py, pz, h: udsnit.h });
    jord.opdater(dt, { z, væk: fase === 'væk' ? væk : 0, px, py, pz, h: udsnit.h, ROLIG });

    // Magneten og pilene
    const kanTages = fase === 'bord';
    magnet.visible = m.synlig > 0 && (kanTages || (fase === 'væk' && væk < 0.5));
    opdaterFald(dt);
    if (kanTages) opdaterMagnet(dt, tid);
    else if (fase === 'væk') { m.y += dt * 26; magnet.position.y = m.y; }
    pile.opdater(dt, tid, { vis: kanTages && t > 0.3, træk, clips: clips[0].mesh.position, magnet: m, hint: kanTages && !m.rørt && !hænger.length && !m.selv, hænger: hænger.length > 0, ROLIG });
  }

  const tilBordRum = (p) => ({ x: (p.x - udsnit.x) / udsnit.s, y: (p.y - udsnit.y) / (udsnit.s * Math.cos(udsnit.h)) });
  function flytMagnet(p) {
    const b = tilBordRum(p);
    const bred = (HB * 1.1) / udsnit.s;
    m.til.x = THREE.MathUtils.clamp(b.x + m.greb.dx, -bred, bred);
    m.til.y = THREE.MathUtils.clamp(b.y + m.greb.dy, 0.32, 6.4);
  }

  return {
    get drejer() { return fase === 'klump'; }, // (man kan dreje om den færdige klump)
    egetKamera: false,
    trin,
    opdater,
    // Man kan trække fra hele billedet: Magneten følger fingeren, så den ikke er skjult under den
    ned: (p) => {
      if (nu !== 0 || fase !== 'bord') return false;
      const b = tilBordRum(p);
      m.selv = null;
      m.rørt = true;
      m.greb = { dx: m.til.x - b.x, dy: m.til.y - b.y };
      return true;
    },
    træk: (p) => { if (m.greb) flytMagnet(p); },
    op: () => { m.greb = null; },
    tryk: () => { if (nu === 0) spring(); else if (nu === 1) sandkorn.tryk(); },
    greb: (x, y) => { m.selv = null; m.rørt = true; m.til.x = x; m.til.y = y; }, // (tests: magneten hen til en plads i cm)
    spol: (s) => { for (let i = 0; i < s * 30; i++) opdater(1 / 30, tid0 + 1 / 30); },
    test: () => ({
      fase, z, timer, træk, hænger: hænger.length, magnet: [m.x, m.y], clips: clips[0].mesh.position.toArray(), alfa, mødt,
      pile: pile.test(), ur: ur.test(), lampe: Boolean(stor?.gruppe.visible), sandkorn: sandkorn?.test() ?? null, punkt: (x, y) => [udsnit.x + x * udsnit.s, udsnit.y + y * udsnit.s * Math.cos(udsnit.h)],
    }),
    fjern: () => { ur.fjern(); stor?.fjern?.(); verden.styring.enabled = true; verden.styring.autoRotate = false; },
  };
}

// Et fald med to små hop: 1 øverst, 0 på bordet
function hop(f) {
  if (f < 0.55) return 1 - (f / 0.55) ** 2;
  if (f < 0.82) { const x = (f - 0.685) / 0.135; return 0.12 * (1 - x * x); }
  const x = (f - 0.91) / 0.09;
  return Math.max(0, 0.03 * (1 - x * x));
}

// ---------- Rummet bag bordet, og byens lys og skyerne, man flyver op igennem ----------
function lavRum(gruppe) {
  const bag = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, // (med dybdetest: Tingene på bordet er ikke gennemsigtige og tegnes først)
    uniforms: { uA: { value: 1 }, uZ: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uA, uZ; varying vec2 vP;
      void main() {
        float d = length((vP - vec2(-6.0, 4.0)) / vec2(34.0, 22.0));
        vec3 stue = mix(vec3(0.075, 0.042, 0.022), vec3(0.006, 0.005, 0.010), smoothstep(0.0, 1.0, d));
        vec3 himmel = mix(vec3(0.010, 0.020, 0.055), vec3(0.002, 0.004, 0.012), smoothstep(-20.0, 20.0, vP.y));
        gl_FragColor = vec4(mix(stue, himmel, smoothstep(0.0, 0.25, uZ)), uA);
        #include <colorspace_fragment>
      }`,
  }));
  bag.position.z = -30;
  bag.renderOrder = 0.5; // efter stjernehimlen, som den dækker, og før scenens egne ting
  gruppe.add(bag);

  // Prikker i bordets plan med afstande jævnt fordelt over DEKADER: Når alt skrumper lige hurtigt, suser de ind mod midten
  const A = LAV_KVALITET ? 420 : 900;
  const l = new Float32Array(A * 3); // log10 af afstanden, vinklen og størrelsen
  let f = 77;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < A; i++) l.set([tal(), tal() * Math.PI * 2, 0.4 + tal() * tal() * 1.8], i * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(l, 3));
  const lysMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uZ: { value: 0 }, uH: { value: 0.4 }, uP: { value: new THREE.Vector3() }, uPx: { value: 1 } },
    vertexShader: `uniform float uZ, uH, uPx; uniform vec3 uP; varying vec3 vF;
      void main() {
        float d = fract(position.x - uZ * 2.6) * 3.2 - 1.3;
        float r = pow(10.0, d);
        vec3 p = vec3(cos(position.y) * r, 0.0, sin(position.y) * r);
        p = vec3(p.x, -p.z * sin(uH), p.z * cos(uH)) + uP;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float sky = smoothstep(0.46, 0.60, uZ), hvid = smoothstep(0.36, 0.46, uZ);
        gl_PointSize = min(260.0, uPx * position.z * r * mix(0.035, 0.42, sky) * projectionMatrix[1][1] / max(1.0, -mv.z) + 1.2);
        float vis = smoothstep(0.03, 0.16, uZ) * (1.0 - smoothstep(0.80, 0.93, uZ)) * smoothstep(-1.3, -0.7, d) * (1.0 - smoothstep(1.4, 1.9, d));
        vF = mix(vec3(1.0, 0.62, 0.26), vec3(0.50, 0.62, 0.80) * mix(0.5, 0.15, sky), hvid) * vis;
      }`,
    fragmentShader: `varying vec3 vF;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vF * pow(max(0.0, 1.0 - d), 1.6), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const prikker = new THREE.Points(geo, lysMat);
  prikker.frustumCulled = false;
  prikker.renderOrder = 1;
  gruppe.add(prikker);
  return {
    opdater({ z, alfa, px, py, pz, h }) {
      const a = alfa * (1 - blød((z - 0.62) / 0.25));
      bag.visible = a > 0.003;
      bag.material.uniforms.uA.value = a;
      bag.material.uniforms.uZ.value = z;
      prikker.visible = z > 0.02 && z < 0.95;
      const u = lysMat.uniforms;
      u.uZ.value = z;
      u.uH.value = h;
      u.uP.value.set(px, py, pz);
      u.uPx.value = verden.renderer.domElement.height * 0.5;
    },
  };
}

// ---------- Jorden med trådene ind til clipsen ----------
// Danmark ligger øverst, hvor bordet står. Billedet: jorden-1k (tablet) eller NASA's Blue Marble i 2k (pc), som resten af
// Solsystemet bruger
function lavJord(gruppe) {
  const g = new THREE.Group();
  const kort = new THREE.TextureLoader().load(new URL(`../../billeder/solsystem/${LAV_KVALITET ? 'jorden-1k' : 'jorden-dag-07-2k'}.jpg`, import.meta.url).href);
  kort.colorSpace = THREE.SRGBColorSpace;
  kort.anisotropy = 4;
  const kugle = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: kort, color: 0xc4c8cc, roughness: 0.9, metalness: 0, emissive: 0xffffff, emissiveMap: kort, emissiveIntensity: 0.12 }));
  // Danmark (56° N, 10° Ø) op på y-aksen
  const B = 56 * (Math.PI / 180), L = 10 * (Math.PI / 180);
  const dk = new THREE.Vector3(Math.cos(B) * Math.cos(L), Math.sin(B), -Math.cos(B) * Math.sin(L));
  const drej = new THREE.Quaternion().setFromUnitVectors(dk, new THREE.Vector3(0, 1, 0));
  // og nordpolen væk fra os, så vi ser ned over Europa og Afrika
  const nord = new THREE.Vector3(0, 1, 0).applyQuaternion(drej);
  kugle.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(nord.x, -nord.z)).multiply(drej);
  kugle.renderOrder = 1;
  // Luften: et blåt skær i kanten
  const luft = new THREE.Mesh(new THREE.SphereGeometry(1.035, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec3 vN, vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uA; varying vec3 vN, vV;
      void main() { float k = clamp(-dot(vN, vV), 0.0, 1.0); gl_FragColor = vec4(vec3(0.25, 0.55, 1.0) * pow(k * 3.2, 2.0) * uA, 1.0); }`,
  }));
  luft.renderOrder = 1;
  g.add(kugle, luft);

  // Trådene: fra tilfældige steder i hele kloden til toppen. Lyset løber mod clipsen
  const A = LAV_KVALITET ? 120 : 300;
  const DELE = 2;
  const pos = new Float32Array(A * 6), data = new Float32Array(A * 4);
  let f = 41;
  const tal = () => (f = (f * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < A; i++) {
    const zz = tal() * 2 - 1, v = tal() * Math.PI * 2, r = 0.99 * Math.cbrt(tal()), k = Math.sqrt(1 - zz * zz), tilf = tal();
    pos.set([Math.cos(v) * k * r, zz * r, Math.sin(v) * k * r, 0, 1, 0], i * 6);
    data.set([0, tilf, 1, tilf], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aF', new THREE.BufferAttribute(data, DELE));
  const trådMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'attribute vec2 aF; varying vec2 vF; void main() { vF = aF; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uA; varying vec2 vF;
      void main() {
        float p = fract(vF.x * 0.9 - uT * 0.55 + vF.y);
        float puls = smoothstep(0.72, 0.98, p) * (1.0 - smoothstep(0.98, 1.0, p));
        gl_FragColor = vec4(vec3(0.30, 0.70, 1.0) * (0.13 + 0.75 * puls) * uA * smoothstep(0.0, 0.12, vF.x) * (1.0 - 0.8 * smoothstep(0.55, 1.0, vF.x)), 1.0);
      }`,
  });
  const tråde = new THREE.LineSegments(geo, trådMat);
  tråde.renderOrder = 5;
  tråde.frustumCulled = false;
  g.add(tråde);
  gruppe.add(g);
  const punkt = glød(new THREE.Color(1, 0.75, 0.4), 1.5, 0); // lampen på bordet, set helt herudefra
  punkt.material.depthTest = false;
  punkt.renderOrder = 6;
  gruppe.add(punkt);
  g.visible = false;
  const op = new THREE.Vector3();
  let tid = 0;
  return {
    opdater(dt, { z, væk, px, py, pz, h, ROLIG }) {
      punkt.visible = z > 0.12;
      punkt.position.set(px, py, pz);
      punkt.material.opacity = blød((z - 0.12) / 0.2) * 0.95;
      punkt.scale.setScalar(bland(3.2, 0.9, blød(z * 1.4)));
      op.set(0, Math.cos(h), Math.sin(h));
      if (væk > 0) {
        // Jorden falder ned fra bordet og ind i mørket, til den er en prik
        const r = 30, d = 1.5 + 900 * væk ** 4;
        g.visible = væk < 0.995;
        g.scale.setScalar(r);
        g.position.set(0, -6.5 - r - 0.1 * d, -r * 0.45 - d * 0.55);
        g.rotation.x = 0.4;
        trådMat.uniforms.uA.value = 0;
        luft.material.uniforms.uA.value = 1;
        return;
      }
      const R = JORD_R * 10 ** (DEKADER * 0.72 * (1 - z));
      g.visible = z > 0.6 && R < 260;
      if (!g.visible) return;
      tid += ROLIG ? 0 : dt;
      g.scale.setScalar(R);
      g.position.set(px - op.x * R, py - op.y * R, pz - op.z * R);
      g.rotation.x = h;
      trådMat.uniforms.uT.value = tid;
      trådMat.uniforms.uA.value = blød((z - 0.93) / 0.07);
    },
  };
}

// ---------- De to pile ved clipsen ----------
function lavPil(farve) {
  const g = new THREE.Group();
  const lag = [[0x05070f, 0.09, 6], [farve, 0, 7]].map(([f, k, o]) => {
    const m = new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false });
    const krop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), m);
    const s = new THREE.Shape();
    s.moveTo(-0.42 - k * 1.6, -k).lineTo(0.42 + k * 1.6, -k).lineTo(0, 0.62 + k * 1.7).closePath();
    const spids = new THREE.Mesh(new THREE.ShapeGeometry(s), m);
    krop.renderOrder = spids.renderOrder = o;
    g.add(krop, spids);
    return { krop, spids, m, k };
  });
  return {
    g,
    sæt(L, alfa) { // hele længden med spids
      const l = Math.max(0.02, L - 0.62), sk = Math.min(1, L / 0.62);
      for (const { krop, spids, m, k } of lag) {
        krop.scale.set(0.3 + k * 2, l + k, 1);
        krop.position.y = -k;
        spids.position.y = l;
        spids.scale.setScalar(sk);
        m.opacity = 0.95 * alfa;
      }
      g.visible = alfa > 0.01 && L > 0.08;
    },
  };
}
function lavPile(g, T) {
  const k = lille() ? 1.35 : 0.85;
  const jordPil = lavPil(0x5fb4ff), magnetPil = lavPil(0xffc928), vink = lavPil(0xffc928);
  const navnJ = lavSkilt(T.navne.jorden, '#9fd2ff', k), navnM = lavSkilt(T.navne.magnet, '#ffdf7a', k);
  for (const n of [navnJ, navnM]) { n.renderOrder = 8; n.material.depthTest = false; }
  g.add(jordPil.g, magnetPil.g, vink.g, navnJ, navnM);
  jordPil.g.rotation.z = Math.PI;
  let alfa = 0, L = 0, stød = 0;
  return {
    klik() { stød = 1; },
    opdater(dt, tid, { vis, træk, clips, magnet, hint, hænger, ROLIG }) {
      alfa = Math.max(0, Math.min(1, alfa + (vis ? dt * 3 : -dt * 5)));
      stød = Math.max(0, stød - dt * 2.2);
      const mål = Math.min(2.5, træk * PIL);
      L += (mål - L) * (1 - Math.exp(-dt * 18));
      const z = 0.5;
      const under = clips.y - 0.25 - (hænger ? CLIPS_L * 0.42 : 0); // (hænger clipsen, står pilen under den)
      jordPil.g.position.set(clips.x, under, z);
      jordPil.sæt(PIL, alfa);
      navnJ.position.set(clips.x + 1.6 * k, under - PIL * 0.62, z);
      navnJ.material.opacity = alfa;
      // Magnetens pil peger lige op, så de to pile kan sammenlignes
      magnetPil.g.position.set(clips.x + (hænger ? -1.0 : 0), clips.y + 0.2, z);
      magnetPil.g.scale.setScalar(1 + 0.35 * stød);
      magnetPil.sæt(L, alfa * blød((L - 0.1) / 0.25));
      navnM.position.set(clips.x - 1.6 * k - (hænger ? 1.3 : 0.2), clips.y + 0.5 + Math.min(L, 1.6) * 0.6, z);
      navnM.material.opacity = alfa * blød((L - 0.25) / 0.4);
      navnM.visible = navnM.material.opacity > 0.02;
      // Vinket: en gul pil fra magneten ned mod clipsen, til man har taget fat
      const hv = Math.atan2(-(clips.x - magnet.x), clips.y - magnet.y);
      const f = ROLIG ? 0.5 : (tid * 0.8) % 1;
      vink.g.position.set(magnet.x + Math.sin(-hv) * (0.7 + f * 0.8), magnet.y + Math.cos(hv) * (0.7 + f * 0.8), z);
      vink.g.rotation.z = hv;
      vink.sæt(1.5, hint ? alfa * Math.sin(Math.PI * f) : 0);
    },
    test: () => ({ alfa, jorden: PIL, magnet: L }),
  };
}

// ---------- Uret (levende tal, stilguiden A10) ----------
function lavUr(T) {
  const el = document.createElement('p');
  el.className = 'gaade-ur';
  el.hidden = true;
  document.getElementById('gaaderVindue').append(el);
  return {
    vis(til) { el.hidden = !til; },
    sæt(timer) { sætLevende(el, '', fastTal(timer, 1), T.navne.timer); },
    test: () => (el.hidden ? null : el.textContent),
    fjern: () => el.remove(),
  };
}
