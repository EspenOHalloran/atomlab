// Gåden "Hvor stopper det periodiske system?" i 3D (gåde 6, docs/fakta-gaader-grundstof119.md). Teksterne står i
// js/data/gaader.js (scene), kernerne af kugler i js/gaader/kerne.js og de stabile kerner i js/data/isotoper.js.
// Trin 1: "Skyd" (knappen eller et tryk i billedet). Calcium-48 skydes mod californium-249. Det første skud går forbi, det
// andet preller af, og det tredje smelter sammen til oganesson-294, som falder fra hinanden trin for trin (118, 116, 114,
// 112) og til sidst deler sig. Vises svaret, før det er lykkedes, kommer det tredje skud af sig selv.
// Banerne regnes ud: Plus skubber til plus med en kraft, der vokser som 1/afstand², og skuddene har samme fart. Kun sigtet
// er forskelligt.
// Trin 2: kortet over kerner (neutroner hen ad, protoner opad) med de stabile kerner og kæden fra 118. Efter svaret zoomer
// kortet ind på hjørnet: stemplet GÆT, øen som en stiplet ring og 119 som en stiplet streg, der toner ud.
// Trin 3 og det sidste billede: cyklotronen set oppefra, strålen og pladen, og bag pladen en stiplet kerne med "119?".

import * as THREE from 'three';
import { verden } from '../scene3d.js';
import { glød, skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { gådeMed, læsetid } from '../data/gaader.js';
import { stabileKerner } from '../data/isotoper.js';
import { fuld, stiplet, tonUd, stempel } from './streg.js';
import { lavKugler, radiusFor } from './kerne.js';

const HB = 6.6; // den halve bredde og højde af det, kameraet skal se (planet z = 0)
const HH = 4.4;
// På en smal skærm (telefon på højkant) er scenen lille, så skiltene er større i forhold til den
const skilt = (tekst, farve, størrelse) => lavSkilt(tekst, farve, størrelse * (verden.hul.width < 520 ? 1.3 : 1));
const blød = (f) => f * f * (3 - 2 * f);
const andel = (t, fra, varighed) => Math.min(1, Math.max(0, (t - fra) / varighed));

export function lavNær(ctx) {
  const { gruppe, linje, knapper, passer, ROLIG } = ctx;
  const gåde = gådeMed('grundstof119');
  const T = gåde.scene;
  const skud = lavSkud(gruppe, T, ctx);
  let kort = null;
  let maskine = null;
  let tilstand = null; // 'skud' | 'kort' | 'svar' | 'maskine'
  let tid0 = 0;
  passer(HB, HH);
  verden.styring.enabled = false;
  verden.styring.autoRotate = false;

  function trin(n, valgt) {
    skud.g.visible = n === 0;
    if (n === 0) {
      kort?.skjul();
      maskine?.skjul();
      if (tilstand !== 'skud') { tilstand = 'skud'; skud.forfra(true); }
      if (valgt !== null) skud.selv(); // svaret vises: er det ikke lykkedes endnu, kommer det tredje skud nu
      return;
    }
    if (n === 1) {
      maskine?.skjul();
      kort ??= lavKort(gruppe, T, ROLIG);
      const ny = valgt === null ? 'kort' : 'svar';
      if (ny !== tilstand) { tilstand = ny; kort.vis(ny === 'svar'); linje(ny === 'svar' ? T.kortSvar : T.kort); }
      knapper([]);
      return;
    }
    kort?.skjul();
    maskine ??= lavMaskine(gruppe, T, ROLIG);
    maskine.vis();
    tilstand = 'maskine';
    linje(n >= 3 ? `Sig det til en ven: ${gåde.ven}` : T.maskine);
    knapper(n >= 3 ? [{ tekst: `${T.byg} ›`, gaa: 'vaerksted:118' }] : []);
  }

  function opdater(dt, tid) {
    tid0 = tid;
    if (tilstand === 'skud') skud.opdater(dt, tid);
    else if (tilstand === 'maskine') maskine.opdater(dt);
    else if (tilstand) kort.opdater(dt);
  }

  return {
    drejer: false,
    egetKamera: false,
    trin,
    opdater,
    tryk: () => { if (tilstand === 'skud') skud.tryk(); },
    spol: (s) => { for (let i = 0; i < s * 30; i++) opdater(1 / 30, tid0 + 1 / 30); },
    test: () => ({ tilstand, skud: skud.test(), kort: kort?.test() ?? null, maskine: maskine?.test() ?? null }),
    fjern: () => { verden.styring.enabled = true; },
  };
}

// ---------- Trin 1: skuddet og kæden ----------
const R = 0.21; // kuglernes radius
const CA = { p: 20, n: 28 }; // calcium-48
const CF = { p: 98, n: 151 }; // californium-249
const P = CA.p + CF.p; // 118
const N = CA.n + CF.n; // 179 (tre af dem ryger ud, så 176 er tilbage i oganesson-294)
const START_X = -5;
const MÅL_X = 0.3;
const FART = 7;
const PLUS = 25; // hvor hårdt plus skubber til plus (enheder³/s²)
// Skuddene: hvor kernen starter (y), og hvor langt fra midten den sigter (b, over midten er plus)
const SKUD = [{ y: 1.1, b: 2.9, slags: 'forbi' }, { y: -0.8, b: -1.9, slags: 'preller' }, { y: 0, b: 0.12, slags: 'smelter' }];
const RØR = radiusFor(48, R) + radiusFor(249, R); // så tæt er midterne, når kernerne rører hinanden
// Klumperne: 0 calcium, 1 målet og den store kerne, 2-4 neutroner, 5-7 alfapartikler, 8 den anden halvdel, når kernen deler sig
const ALFA_VEJ = [0.7, 2.45, -0.75]; // retningen, alfapartiklerne flyver (radianer)
const NEUTRON_VEJ = [1.25, -2.2, -0.35];

function lavSkud(gruppe, T, { linje, knapper, ROLIG }) {
  const g = new THREE.Group();
  gruppe.add(g);
  const k = lavKugler({ protoner: P, neutroner: N, klumper: 9, r: R });
  g.add(k.gruppe);
  const { midt, klump, pos, fart, synlig } = k;
  const erCa = (i) => (i < P ? i < CA.p : i - P < CA.n);
  // De to kerner pakkes én gang, og pladserne gemmes, så en ny calciumkerne ikke skal pakkes igen
  for (let i = 0; i < k.N; i++) klump[i] = erCa(i) ? 0 : 1;
  midt[0].x = START_X;
  midt[1].x = MÅL_X;
  k.pak();
  const hvile = pos.slice();
  for (let i = 0; i < k.N; i++) hvile[i * 3] -= erCa(i) ? START_X : MÅL_X;

  // Skiltene
  const NV = T.navne;
  const sæt = (s, x, y) => { s.position.set(x, y, 2.2); s.visible = false; g.add(s); return s; };
  const caSkilte = [sæt(skilt(NV.ca, '#cdd8ee', 0.72), 0, 0), sæt(skilt(NV.caP, '#ff9d94', 0.72), 0, 0)];
  const cfSkilte = [sæt(skilt(NV.cf, '#cdd8ee', 0.72), MÅL_X, -2.25), sæt(skilt(NV.cfP, '#ff9d94', 0.72), MÅL_X, -2.9)];
  const kerneSkilte = NV.kerner.map(([z, navn]) => sæt(skilt(`${z} ${navn}`, '#cdd8ee', 1), 0, -2.6));
  const deltSkilt = sæt(skilt(NV.delt, '#cdd8ee', 0.9), 0, -2.6);
  const alfaSkilt = sæt(skilt(NV.alfa, '#ffcf8a', 0.72), 0, 0);
  const neutronSkilt = sæt(skilt(NV.neutroner, '#b9cbf2', 0.72), 0, 0);
  // Kæden øverst: 118, 116, 114, 112 og "delt" kommer frem ét ad gangen og bliver stående
  const kædeSkilte = [...NV.kerner.map(([z]) => String(z)), NV.to].map((t, i) => sæt(skilt(i ? `› ${t}` : t, i === 4 ? '#ffcf8a' : '#ff9d94', 0.78), -3 + i * 1.5, HH - 0.55));

  // Lyset: glimtet, bølgen og et skær om det, der flyver ud
  const glimt = glød(new THREE.Color(2.2, 1.8, 1.3), 7, 0);
  glimt.position.z = 1;
  const bølge = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 72), new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 1.1, 0.7), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  const skær = glød(new THREE.Color(1.2, 0.35, 0.3), 10, 0); // den store kerne lyser svagt, mens den er ustabil
  skær.position.z = -2;
  const hale = [2, 3, 4, 5, 6, 7].map((c) => {
    const s = glød(c < 5 ? new THREE.Color(0.5, 0.75, 1.5) : new THREE.Color(1.5, 0.8, 0.3), c < 5 ? 1.1 : 1.9, 0);
    g.add(s);
    return { c, s };
  });
  g.add(glimt, bølge, skær);

  let fase = 'klar'; // 'klar' | 'flyver' | 'smelter' | 'kæde' | 'deler' | 'slut'
  let nr = 0; // det næste skud i SKUD
  let t = 0; // tiden i fasen
  let led = 0; // hvor i kæden (0 = 118)
  let glimtTid = 9;
  let lykkedes = false;
  let udfald = null; // 'forbi' | 'preller', når skuddets linje er vist
  let knap = null;
  let før = 9; // afstanden mellem kernerne i sidste billede
  let skudt = 0;
  const v = midt.map(() => ({ x: 0, y: 0 })); // klumpernes fart

  function visKnap(tekst) {
    if (knap === tekst) return;
    knap = tekst;
    knapper([{ tekst, gør: tryk, id: 'skyd' }]);
  }
  const lyn = (x, y, størrelse) => { glimtTid = 0; glimt.position.set(x, y, 1); glimt.scale.setScalar(størrelse); bølge.position.set(x, y, 0.5); };

  // En ny calciumkerne på sin plads
  function lad() {
    const s = SKUD[nr];
    midt[0].x = midt[0].fx = START_X;
    midt[0].y = midt[0].fy = s.y;
    midt[0].størrelse = 0;
    v[0].x = v[0].y = 0;
    for (let i = 0; i < k.N; i++) {
      if (!erCa(i)) continue;
      const a = i * 3;
      klump[i] = 0;
      synlig[i] = 1;
      pos[a] = hvile[a] + START_X; pos[a + 1] = hvile[a + 1] + s.y; pos[a + 2] = hvile[a + 2];
      fart[a] = fart[a + 1] = fart[a + 2] = 0;
    }
    k.tæl();
    fase = 'klar';
    t = 0;
    udfald = null;
    før = 9;
    for (const q of caSkilte) q.visible = true;
    caSkilte[0].position.set(START_X + 0.25, s.y - 1.45, 2.2);
    caSkilte[1].position.set(START_X + 0.25, s.y - 2.1, 2.2);
  }

  // Forfra: begge kerner på plads
  function forfra(først = false) {
    for (const m of midt) Object.assign(m, { stræk: 1, ryst: 0, størrelse: 1, z: 0, fz: 0 });
    for (const q of v) q.x = q.y = 0;
    midt[1].x = midt[1].fx = MÅL_X;
    midt[1].y = midt[1].fy = 0;
    for (let i = 0; i < k.N; i++) {
      if (erCa(i)) continue;
      const a = i * 3;
      klump[i] = 1;
      synlig[i] = 1;
      pos[a] = hvile[a] + MÅL_X; pos[a + 1] = hvile[a + 1]; pos[a + 2] = hvile[a + 2];
      fart[a] = fart[a + 1] = fart[a + 2] = 0;
    }
    nr = 0;
    led = 0;
    lad();
    if (først) { midt[0].størrelse = 1; lykkedes = false; skudt = 0; }
    glimtTid = 9;
    for (const q of [...kerneSkilte, ...kædeSkilte, deltSkilt, alfaSkilt, neutronSkilt]) q.visible = false;
    for (const q of cfSkilte) q.visible = true;
    for (const h of hale) h.s.material.opacity = 0;
    skær.material.opacity = 0;
    linje(T.start);
    knap = null;
    visKnap(T.skyd);
    k.tegn(0);
  }

  function skyd() {
    const s = SKUD[nr];
    const dx = midt[1].x - midt[0].x, dy = midt[1].y - midt[0].y;
    const l = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx) + Math.asin(s.b / l);
    v[0].x = Math.cos(a) * FART;
    v[0].y = Math.sin(a) * FART;
    midt[0].størrelse = 1;
    fase = 'flyver';
    t = 0;
    skudt++;
    for (const q of caSkilte) q.visible = false;
    lyd.neutron();
  }

  function smelt() {
    // De to kerner bliver til én. Den fortsætter med den fart, der er tilbage (48 af 297 dele), og calciumkuglerne pløjer sig ind
    const vx = (v[0].x * 48 + v[1].x * 249) / 297, vy = (v[0].y * 48 + v[1].y * 249) / 297;
    for (let i = 0; i < k.N; i++) {
      if (klump[i] !== 0) continue;
      klump[i] = 1;
      fart[i * 3] = v[0].x - vx;
      fart[i * 3 + 1] = v[0].y - vy;
    }
    // Glimtet er dér, hvor kernerne rører hinanden
    lyn(midt[1].x + ((midt[0].x - midt[1].x) * radiusFor(249, R)) / RØR, midt[1].y + ((midt[0].y - midt[1].y) * radiusFor(249, R)) / RØR, 8);
    v[1].x = vx; v[1].y = vy;
    k.tæl();
    fase = 'smelter';
    t = 0;
    lykkedes = true;
    for (const q of cfSkilte) q.visible = false;
    linje(T.smelter);
    lyd.fusion(2);
    visKnap(T.igen);
  }

  // Tager antalP protoner og antalN neutroner yderst i retningen vej ud af kernen og lader dem flyve som klump c
  function skydUd(c, vej, antalP, antalN, hastighed) {
    const cx = Math.cos(vej), cy = Math.sin(vej);
    const m = midt[c];
    m.x = m.y = m.z = 0;
    for (let q = 0; q < antalP + antalN; q++) {
      let bedst = -1, bedstL = -1e9;
      const [fra, til] = q < antalP ? [0, P] : [P, k.N];
      for (let i = fra; i < til; i++) {
        if (klump[i] !== 1 || !synlig[i]) continue;
        const l = (pos[i * 3] - midt[1].x) * cx + (pos[i * 3 + 1] - midt[1].y) * cy - Math.abs(pos[i * 3 + 2]) * 0.4;
        if (l > bedstL) { bedstL = l; bedst = i; }
      }
      klump[bedst] = c;
      fart[bedst * 3] = fart[bedst * 3 + 1] = fart[bedst * 3 + 2] = 0;
      m.x += pos[bedst * 3]; m.y += pos[bedst * 3 + 1]; m.z += pos[bedst * 3 + 2];
    }
    m.x /= antalP + antalN; m.y /= antalP + antalN; m.z /= antalP + antalN;
    m.fx = m.x; m.fy = m.y; m.fz = m.z;
    m.størrelse = 1; m.ryst = 0; m.stræk = 1;
    v[c].x = cx * hastighed; v[c].y = cy * hastighed;
    k.tæl();
    const h = hale.find((q) => q.c === c);
    if (h) h.s.material.opacity = c < 5 ? 0.5 : 0.65;
  }

  function visLed(n) {
    led = n;
    kerneSkilte.forEach((q, i) => { q.visible = i === n; q.position.x = midt[1].x; });
    kædeSkilte.forEach((q, i) => { q.visible = i <= n; });
    linje(T.kæde[n]);
  }

  function næsteLed() {
    if (led < 3) {
      const c = 5 + led;
      skydUd(c, ALFA_VEJ[led], 2, 2, 3.4);
      lyn(midt[c].x, midt[c].y, 3.4);
      lyd.henfald('alfa');
      visLed(led + 1);
      t = 0;
    } else {
      fase = 'deler';
      t = 0;
    }
  }

  function del() {
    // Kuglerne til højre for midten bliver til den ene kerne og resten til den anden
    const m = midt[8];
    Object.assign(m, { x: midt[1].x, y: midt[1].y, z: 0, stræk: 1, ryst: 0, størrelse: 1 });
    for (let i = 0; i < k.N; i++) if (klump[i] === 1 && pos[i * 3] > midt[1].x) klump[i] = 8;
    m.fx = m.x; m.fy = m.y; m.fz = 0;
    midt[1].stræk = 1;
    k.tæl();
    lyn(m.x, m.y, 6.5);
    lyd.spaltning();
    fase = 'slut';
    t = 0;
    v[1].x = m.x; // (midten mellem de to, de glider ud fra)
    for (const q of kerneSkilte) q.visible = false;
    deltSkilt.position.x = m.x;
    deltSkilt.visible = kædeSkilte[4].visible = true;
    linje(T.deler);
  }

  // Et tryk: skyd, eller spring videre i kæden, eller begynd forfra
  function tryk() {
    if (fase === 'klar') skyd();
    else if (fase === 'smelter' && t > 0.4) t = 99;
    else if (fase === 'kæde') t = 99;
    else if (fase === 'slut' && t > 0.6) forfra();
  }

  const SLOW = { til: 0.45, fart: 0.3 }; // de første øjeblikke, kernerne smelter sammen, vises i slowmotion
  const DT = 1 / 40; // højst så lange skridt, så hurtige kerner ikke springer ind i hinanden
  function skridt(dt) {
    t += dt;
    const [ca, mål] = midt;
    if (fase === 'klar') {
      ca.størrelse = Math.min(1, ca.størrelse + dt * 3);
      const uro = Math.hypot(mål.x - MÅL_X, mål.y) + Math.hypot(v[1].x, v[1].y);
      if (uro < 0.005) return; // alt står stille, så kuglerne skal ikke regnes
    }
    // Plus skubber til plus, og målet glider tilbage på sin plads bagefter
    if (fase === 'klar' || fase === 'flyver') {
      if (fase === 'flyver') {
        const dx = ca.x - mål.x, dy = ca.y - mål.y;
        const l = Math.max(1.2, Math.hypot(dx, dy));
        const a = (PLUS / (l * l * l)) * dt;
        v[0].x += dx * a; v[0].y += dy * a;
        v[1].x -= dx * a * (48 / 249); v[1].y -= dy * a * (48 / 249);
        ca.x += v[0].x * dt; ca.y += v[0].y * dt;
        const nu = Math.hypot(ca.x - mål.x, ca.y - mål.y);
        const s = SKUD[nr];
        if (s.slags === 'smelter' && nu < RØR * 0.9) { smelt(); return; }
        if (!udfald && nu > før) {
          udfald = s.slags;
          linje(T[udfald]);
          if (udfald === 'preller') { lyn((ca.x + mål.x) / 2, (ca.y + mål.y) / 2, 2.6); lyd.nej(); }
        }
        før = nu;
        if (Math.abs(ca.x) > HB + 3 || Math.abs(ca.y) > HH + 3.5) { nr = (nr + 1) % SKUD.length; lad(); }
      }
      v[1].x += (MÅL_X - mål.x) * 9 * dt; v[1].y -= mål.y * 9 * dt;
      const d = Math.exp(-dt * 4);
      v[1].x *= d; v[1].y *= d;
      mål.x += v[1].x * dt; mål.y += v[1].y * dt;
    } else if (fase === 'smelter') {
      const d = Math.exp(-dt * 1.6);
      v[1].x *= d; v[1].y *= d;
      mål.x += v[1].x * dt; mål.y += v[1].y * dt;
      // Den store kerne svinger som en dråbe og ryster
      mål.ryst = ROLIG ? 0 : 0.13;
      mål.stræk = ROLIG ? 1 : 1 + 0.4 * Math.exp(-t * 0.9) * Math.max(0, Math.cos(t * 6 + 0.6));
      if (t > 1.1 && !neutronSkilt.visible) {
        NEUTRON_VEJ.forEach((vej, i) => skydUd(2 + i, vej, 0, 1, 4.6));
        neutronSkilt.visible = true;
      }
      if (t > 1.1 + læsetid(T.smelter)) { fase = 'kæde'; t = 0; mål.stræk = 1; visLed(0); }
    } else if (fase === 'kæde') {
      mål.ryst = ROLIG ? 0 : 0.06 + 0.12 * andel(t, læsetid(T.kæde[led]) - 0.6, 1); // ryster mest, lige før den falder fra hinanden
      if (t > læsetid(T.kæde[led]) + 0.4) næsteLed();
    } else if (fase === 'deler') {
      mål.ryst = ROLIG ? 0 : 0.14;
      mål.stræk = 1 + 1.3 * blød(andel(t, 0, 1.1));
      if (t > 1.2) del();
    } else if (fase === 'slut') {
      const ud = 1.5 + 1.75 * (1 - Math.exp(-t * 2.2));
      mål.x = v[1].x - ud;
      midt[8].x = v[1].x + ud;
      mål.ryst = midt[8].ryst = ROLIG ? 0 : 0.05 * Math.exp(-t);
    }
    // Det, der er fløjet ud
    if (fase !== 'klar' && fase !== 'flyver') {
      for (const h of hale) {
        if (h.s.material.opacity <= 0) continue;
        const m = midt[h.c];
        m.x += v[h.c].x * dt; m.y += v[h.c].y * dt;
        if (Math.abs(m.x) > HB + 4 || Math.abs(m.y) > HH + 4) {
          h.s.material.opacity = 0;
          for (let i = 0; i < k.N; i++) if (klump[i] === h.c) synlig[i] = 0;
        }
      }
    }
    if (fase === 'slut' && t > 4) return; // de to kerner står stille
    k.fysik(dt);
  }

  function opdater(dt, tid) {
    let rest = Math.min(dt, 0.1);
    while (rest > 0) {
      const d = Math.min(DT, rest);
      const langsom = fase === 'smelter' && t < SLOW.til && !ROLIG;
      skridt(langsom ? d * SLOW.fart : d);
      if (langsom) glimtTid -= d * (1 - SLOW.fart) * 0.7; // glimtet bliver også stående lidt længere
      rest -= d;
    }
    k.tegn(tid);
    // Lyset
    glimtTid += dt;
    const f = Math.min(1, Math.max(0, glimtTid) / 0.6);
    glimt.material.opacity = (ROLIG ? 0.35 : 1) * (1 - f) ** 2;
    bølge.material.opacity = ROLIG || f >= 1 ? 0 : 0.7 * (1 - f);
    bølge.scale.setScalar(0.5 + glimt.scale.x * 0.55 * Math.sqrt(f));
    const ustabil = fase === 'smelter' || fase === 'kæde' || fase === 'deler';
    skær.position.set(midt[1].x, midt[1].y, -2);
    skær.material.opacity += ((ustabil ? 0.13 : 0) - skær.material.opacity) * Math.min(1, dt * 4);
    for (const h of hale) h.s.position.set(midt[h.c].x, midt[h.c].y, midt[h.c].z);
    // Skiltene følger den første alfapartikel og en neutron et stykke
    const a = midt[5 + Math.max(0, led - 1)];
    alfaSkilt.visible = fase === 'kæde' && led > 0 && t < 1.6;
    if (alfaSkilt.visible) alfaSkilt.position.set(Math.max(-HB + 2, Math.min(HB - 2, a.x)), Math.max(-HH + 0.4, Math.min(HH - 1.3, a.y + 0.75)), 2.2);
    if (neutronSkilt.visible) {
      if (fase !== 'smelter') neutronSkilt.visible = false;
      neutronSkilt.position.set(midt[1].x + 2.3, 3, 2.2);
    }
  }

  return {
    g,
    forfra,
    tryk,
    // Svaret vises med "Næste ›": Er det ikke lykkedes endnu, kommer det skud, der lykkes, af sig selv
    selv() {
      if (lykkedes || (fase === 'flyver' && SKUD[nr].slags === 'smelter')) return;
      nr = 2;
      lad();
      midt[0].størrelse = 1;
      skyd();
    },
    opdater,
    test() {
      const tæl = (c, fra, til) => { let n = 0; for (let i = fra; i < til; i++) if (klump[i] === c && synlig[i]) n++; return n; };
      return {
        fase, nr, skudt, lykkedes, led, udfald, z: tæl(1, 0, P), n: tæl(1, P, k.N), delt: tæl(8, 0, P), kugler: k.N, plads: P + N,
        // Er kernen samlet? Den kugle, der er længst fra midten, i forhold til kernens radius
        spredt: Number((() => { let m = 0; for (let i = 0; i < k.N; i++) if (klump[i] === 1) m = Math.max(m, Math.hypot(pos[i * 3] - midt[1].x, pos[i * 3 + 1] - midt[1].y, pos[i * 3 + 2])); return m / midt[1].radius; })().toFixed(2)),
        skilt: NV.kerner[kerneSkilte.findIndex((q) => q.visible)]?.[0] ?? null, knap,
      };
    },
  };
}

// ---------- Trin 2: kortet over kerner ----------
const E = 0.066; // så meget fylder én neutron eller proton på kortet
const NUL = { x: -5.7, y: -3.7 }; // 0 neutroner og 0 protoner
const kx = (n) => NUL.x + n * E;
const ky = (z) => NUL.y + z * E;
const ZOOM = 3.4;
const FOKUS = { n: 167, z: 108 }; // midt i billedet, når kortet er zoomet ind
const Ø = { n: 184, z: 113 }; // midten af øen (ca. 112-114 protoner og ca. 184 neutroner)
const KÆDE = [[176, 118], [174, 116], [172, 114], [170, 112]]; // neutroner og protoner i Og-294, Lv-290, Fl-286 og Cn-282
const NÅET = 177; // flest neutroner i en kerne, man har lavet (Lv-293 og Ts-294)

function lavKort(gruppe, T, ROLIG) {
  const NV = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const kort = new THREE.Group(); // skaleres og flyttes, når der zoomes
  g.add(kort);
  const kerner = stabileKerner();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const felter = new THREE.InstancedMesh(new THREE.PlaneGeometry(E * 0.84, E * 0.84), mat, kerner.length + KÆDE.length);
  felter.frustumCulled = false;
  const m4 = new THREE.Matrix4();
  const stabil = new THREE.Color(0.3, 0.78, 1.0), næsten = new THREE.Color(0.22, 0.45, 0.85), rød = new THREE.Color(1.0, 0.16, 0.12);
  kerner.forEach((q, i) => {
    felter.setMatrixAt(i, m4.makeTranslation(kx(q.n), ky(q.z), 0));
    felter.setColorAt(i, q.næsten ? næsten : stabil);
  });
  KÆDE.forEach(([n, z], i) => {
    felter.setMatrixAt(kerner.length + i, m4.makeScale(1.5, 1.5, 1).setPosition(kx(n), ky(z), 0.02));
    felter.setColorAt(kerner.length + i, rød);
  });
  kort.add(felter);
  const lysKæde = glød(new THREE.Color(1.4, 0.3, 0.2), 1.1, 0.5);
  lysKæde.position.set(kx(173), ky(115), -0.1);
  kort.add(lysKæde);
  // Akserne
  const grå = new THREE.Color(0.42, 0.5, 0.66);
  kort.add(fuld([[kx(-3), ky(-3), 0], [kx(188), ky(-3), 0]], grå, { bredde: 1.6 }), fuld([[kx(-3), ky(-3), 0], [kx(-3), ky(124), 0]], grå, { bredde: 1.6 }));

  // Skiltene på hele kortet (væk, når der er zoomet ind)
  const hele = new THREE.Group();
  const tilføj = (gr, tekst, farve, størrelse, x, y, z = 0.2) => { const s = skilt(tekst, farve, størrelse); s.position.set(x, y, z); gr.add(s); return s; };
  tilføj(hele, `${NV.neutronAkse} ›`, '#aebfe0', 0.7, kx(158), ky(6));
  tilføj(hele, NV.protoner, '#aebfe0', 0.7, kx(38), ky(121));
  tilføj(hele, NV.stabile, '#8fdcff', 0.78, kx(50), ky(72));
  tilføj(hele, NV.nr118, '#ff9d94', 0.78, kx(142), ky(118));
  g.add(hele);

  // Hjørnet efter svaret. Det ligger i kortet, så skiltene er delt med ZOOM
  const ude = new THREE.Group();
  kort.add(ude);
  const ring = [];
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; ring.push([kx(Ø.n) + Math.cos(a) * 4.6 * E, ky(Ø.z) + Math.sin(a) * 3.6 * E, 0.05]); }
  ude.add(stiplet(ring, { bredde: 2.6, streg: 0.06, mellem: 0.045 }));
  const skær = glød(new THREE.Color(0.8, 0.9, 1.2), 1.0, 0.16);
  skær.position.set(kx(Ø.n), ky(Ø.z), -0.05);
  ude.add(skær);
  ude.add(fuld([[kx(NÅET + 0.6), ky(95), 0], [kx(NÅET + 0.6), ky(120.5), 0]], new THREE.Color(1.0, 0.5, 0.4), { bredde: 1.8 }));
  ude.add(stiplet([[kx(Ø.n), ky(95), 0], [kx(Ø.n), ky(109), 0]], { bredde: 1.6, streg: 0.05, mellem: 0.045 }));
  const op = tonUd(kx(176), ky(119), ky(127), 0.05, { fra: 0.35 });
  ude.add(stiplet(op.punkter, { bredde: 2.4, streg: 0.06, mellem: 0.045, lys: op.lys }));
  const lille = (tekst, farve, størrelse, n, z) => tilføj(ude, tekst, farve, størrelse / ZOOM, kx(n), ky(z));
  KÆDE.forEach(([n, z], i) => lille(String(T.navne.kerner[i][0]), '#ff9d94', 0.72, n - 3.4, z));
  lille(NV.øen, '#cdd8ee', 0.74, Ø.n, 118.4);
  lille(NV.nr119, '#cdd8ee', 0.8, 172, 122);
  lille(NV.lavet, '#ff9d94', 0.66, 168.6, 97);
  lille(NV.ø184, '#cdd8ee', 0.66, 190.6, 100);
  lille(`${NV.neutronAkse} ›`, '#aebfe0', 0.66, 181, 93);
  lille(NV.stabile, '#8fdcff', 0.72, 149, 101);
  const st = stempel('GÆT', 0.95);
  st.sprite.position.set((Ø.n - FOKUS.n) * E * ZOOM + 0.3, (Ø.z - FOKUS.z) * E * ZOOM + 2.4, 1);
  g.add(st.sprite);

  let svar = false;
  let t = 0;
  let zoom = 0;
  function stil() {
    const e = blød(zoom);
    const s = Math.exp(Math.log(ZOOM) * e);
    // Fokus flyttes til midten, mens der zoomes ind
    const f = (s - 1) / (ZOOM - 1);
    kort.scale.set(s, s, 1);
    kort.position.set(-kx(FOKUS.n) * s * f, -ky(FOKUS.z) * s * f, 0);
    lysKæde.material.opacity = 0.5 * (1 - e); // (skæret viser, hvor man skal se, men ville fylde hele hjørnet)
    hele.visible = zoom < 0.05;
    ude.visible = zoom > 0.92;
  }
  return {
    vis(efter) {
      g.visible = true;
      svar = efter;
      t = 0;
      zoom = efter && ROLIG ? 1 : 0;
      st.skjul();
      if (efter) lyd.sus(0.8);
      stil();
    },
    skjul() { g.visible = false; },
    opdater(dt) {
      if (!g.visible || !svar) return;
      const før = t;
      t += dt;
      if (zoom < 1) { zoom = Math.min(1, t / 1.5); stil(); }
      const slå = ROLIG ? 0.1 : 1.9;
      if (før < slå && t >= slå) st.slå(ROLIG);
      st.opdater(dt);
    },
    test: () => ({
      vist: g.visible, svar, zoom, ø: ude.visible, stempel: st.landet(), felter: felter.count, kæde: KÆDE.length,
      mangler: Ø.n - NÅET, // så mange neutroner længere ude ligger øen
    }),
  };
}

// ---------- Trin 3: cyklotronen ----------
const C = { x: -2.7, y: 0.75 }; // midten
const RC = 2.6; // den yderste bane
const PLADE = 3.1;
const OMGANGE = 5;
const LIGE = (PLADE - C.x) / (Math.PI * 2 * OMGANGE * RC); // tiden fra maskinen til pladen, når turen i maskinen er 1
const OMLØB = 9; // sekunder fra midten til den yderste bane
const BUNKER = 20;
const HALE = 7;

function lavMaskine(gruppe, T, ROLIG) {
  const NV = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const stål = new THREE.Color(0.45, 0.6, 0.85);
  const y1 = C.y - RC; // strålen går vandret ud forneden (kernerne går mod uret)
  // De to halvdele ("D'er") med et mellemrum, hvor kernerne får fart på
  for (const side of [-1, 1]) {
    const D = [];
    const r = RC + 0.3;
    for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + (i / 40) * Math.PI; D.push([C.x + side * (0.14 + Math.cos(a) * r), C.y + Math.sin(a) * r, 0]); }
    D.push(D[0]);
    g.add(fuld(D, stål, { bredde: 2.4 }));
  }
  g.add(fuld([[PLADE, y1 - 0.85, 0], [PLADE, y1 + 0.85, 0]], new THREE.Color(1.0, 0.72, 0.35), { bredde: 5 }));
  const kerne = [];
  const x9 = PLADE + 1.75;
  for (let i = 0; i <= 44; i++) { const a = (i / 44) * Math.PI * 2; kerne.push([x9 + Math.cos(a) * 1.02, y1 + Math.sin(a) * 1.02, 0]); }
  g.add(stiplet(kerne, { bredde: 2.6, streg: 0.2, mellem: 0.15 }));
  for (const [tekst, farve, størrelse, x, y] of [[NV.cyklotron, '#bcd0f5', 0.8, C.x, C.y + RC + 0.62], [NV.plade, '#ffcf8a', 0.76, PLADE, y1 + 1.35], [NV.nr119, '#cdd8ee', 1, x9, y1]]) {
    const s = skilt(tekst, farve, størrelse);
    s.position.set(x, y, 0.3);
    g.add(s);
  }
  const slag = glød(new THREE.Color(1.6, 1.2, 0.7), 1.5, 0.4);
  slag.position.set(PLADE, y1, 0.2);
  g.add(slag);

  // Bunkerne af kerner: hver har en kort hale. De drejer lige hurtigt rundt hele vejen, så banen bliver større, jo mere fart de har
  const antal = BUNKER * HALE;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(antal * 3), farver = new Float32Array(antal * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(farver, 3));
  const prik = glød(new THREE.Color(1, 1, 1), 1, 1);
  const stråle = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.5, map: prik.material.map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  stråle.frustumCulled = false;
  g.add(stråle);
  let t = 0;
  let ramt = 0;
  function stil() {
    let nyligt = 1;
    for (let b = 0; b < BUNKER; b++) {
      const s0 = ((t / OMLØB + b / BUNKER) % 1) * (1 + LIGE);
      nyligt = Math.min(nyligt, ((t / OMLØB + b / BUNKER) % 1));
      for (let h = 0; h < HALE; h++) {
        const s = s0 - h * 0.0045;
        const i = (b * HALE + h) * 3;
        let lys = s <= 0 ? 0 : (1 - h / HALE) ** 1.5 * Math.min(1, s * 12);
        if (s <= 1) {
          const q = Math.max(0, s);
          const a = -Math.PI / 2 - Math.PI * 2 * OMGANGE * (1 - q);
          const r = RC * Math.sqrt(q);
          pos[i] = C.x + Math.cos(a) * r; pos[i + 1] = C.y + Math.sin(a) * r;
        } else {
          pos[i] = C.x + (s - 1) * Math.PI * 2 * OMGANGE * RC; pos[i + 1] = y1;
          lys *= 1.3;
        }
        farver[i] = 2.2 * lys; farver[i + 1] = 1.1 * lys; farver[i + 2] = 0.7 * lys;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    // Et glimt i pladen, hver gang en bunke rammer
    slag.material.opacity = ROLIG ? 0.35 : 0.15 + 0.6 * Math.max(0, 1 - nyligt * BUNKER * 2.2);
    if (nyligt < 0.004) ramt++;
  }
  stil();
  return {
    vis() { g.visible = true; },
    skjul() { g.visible = false; },
    opdater(dt) {
      if (!g.visible || ROLIG) return;
      t += dt;
      stil();
    },
    test() {
      // Går kernerne mod uret, og bliver banen større? Afstanden fra midten for den forreste prik i hver bunke
      const afst = [];
      for (let b = 0; b < BUNKER; b++) afst.push(Number(Math.hypot(pos[b * HALE * 3] - C.x, pos[b * HALE * 3 + 1] - C.y).toFixed(2)));
      return { vist: g.visible, bunker: BUNKER, størst: Math.max(...afst), mindst: Math.min(...afst), ramt };
    },
  };
}
