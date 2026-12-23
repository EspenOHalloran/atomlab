// Gåden "Hvad var der før Big Bang?" i 3D (docs/drejebog-gaade-foer-big-bang.md). Teksterne står i js/data/gaader.js (scene),
// stoppene og tallene i js/data/foerbigbang.js, himlen (væggen og tågen) i vaeg.js og teleskopet (trin 3) i teleskop.js.
// Håndtaget: en tidslinje øverst. Man trækker hvor som helst i billedet (kun vandret tæller), og pladsen s går fra 0 (i dag,
// til højre) til VÆG (4), SEKUNDET (6) og KANT (7), hvor det stopper. Alt i billedet følger s, så man kan spole begge veje.
// Trin 1: Fra i dag til væggen. Kameraet står stille midt i det hele. Efter svaret kan man se sig omkring.
// Trin 2: Gennem væggen til det første sekund. Efter svaret: håndtaget stopper, og tiden ses fra siden som en tragt af ringe
// med et tomt hul til venstre. Knappen viser tre bud i hullet, ét ad gangen, lige store og lige længe om at komme frem.

import * as THREE from 'three';
import { verden, LAV_KVALITET } from '../scene3d.js';
import { skilt as lavSkilt } from '../kosmos/faelles.js';
import { lyd } from '../lyd.js';
import { gådeMed, læsetid } from '../data/gaader.js';
import { VÆG, SEKUNDET, KANT, STOP, tidVed, afstand, temperatur } from '../data/foerbigbang.js';
import { fuld, stiplet, stempel } from './streg.js';
import { lavGalakser, lavTal } from './galakser.js';
import { lavHimmel, vægKort, GLOED } from './vaeg.js';

const HB = 9; // den halve bredde og højde af det, kameraet skal se (planet z = 0)
const HH = 6;
const lille = () => verden.hul.width < 520 || verden.hul.height < 420;
const skilt = (tekst, farve, størrelse) => lavSkilt(tekst, farve, størrelse * (lille() ? 1.7 : 1));
const blød = (x) => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };
const op = (s, a, b) => blød((s - a) / (b - a)); // 0 før a, 1 efter b

// Tidslinjen
const X1 = 7.4; // i dag
const Y = 5.55;
const DX = { væg: 3.68, sekund: 2.42, kant: 1.38 }; // enheder mellem to stop: på hvert trin kan det hele ses
const x = (s, dx) => X1 - s * dx;
// "Spol baglæns": sekunder om hvert stykke, så linjerne kan nå at blive læst
const TID = [2.6, 2.8, 3.0, 3.6, 3.0, 3.4, 1.1];
const SNAP = 0.24; // så tæt på et stop glider håndtaget selv på plads
const GUMMI = 0.22; // så langt kan man trække forbi grænsen, før det holder igen

export function lavNær(ctx) {
  const { gruppe, linje, knapper, passer, ROLIG } = ctx;
  const gåde = gådeMed('foerbigbang');
  const T = gåde.scene;
  const tid = lavTidslinje(gruppe, T);
  const rejse = lavRejse(gruppe, T);
  let tragt = null;
  let teleskop = null;
  let hentes = false;
  let trin = -1; // 0, 1 eller 2 (2 er også det sidste billede)
  let svaret = false;
  let tid0 = 0;

  // Håndtaget
  let s = 0;
  let over = 0; // trukket forbi grænsen (gummi)
  let dx = DX.væg;
  let auto = null; // { til, gange, ur }: den spoler selv
  let greb = null; // { x0, s0, flyttet, mode, ramt }
  let rørt = false; // har trukket eller trykket (så går pilen væk)
  let toner = 1; // "Reducer bevægelse": et stop toner over i det næste
  let ved = -1; // stoppet, linjen handler om
  let vedTid = 0;
  let mod = 0; // så mange gange er der trukket mod stoppet
  let bud = -1; // 0-2: buddet i hullet, -1: hullet er tomt
  let budSet = false;
  let sidstMod = false;
  const drej = { v: 0, h: 0 };

  const iTragt = () => trin === 1 && svaret && Boolean(tragt?.g.visible);
  const grænse = () => (trin === 0 ? VÆG : svaret ? KANT : SEKUNDET);

  function spolTil(til, gange = 1) {
    auto = { til, gange, ur: 0 };
  }

  // ---------- Linjen og knapperne ----------
  function vedStop() {
    if (iTragt()) return KANT;
    if (s < 0.6) return 0;
    if (s < 1.55) return 1;
    if (s < 2.65) return 2;
    if (s < 3.72) return 3;
    return s < 4.5 ? 4 : s < 5.55 ? 5 : 6;
  }
  function sigDet() {
    if (trin === 2) return;
    if (iTragt()) {
      linje(sidstMod ? T.alle : bud >= 0 ? T.bud[bud] : budSet ? T.ingen : T.stop[KANT]);
      return;
    }
    if (trin === 1 && ved === VÆG) linje(T.videre);
    else if (trin === 1 && ved === SEKUNDET && (over > 0.1 || vedTid > læsetid(T.stop[ved]) + 1)) linje(T.gætFørst);
    else if (trin === 0 && svaret && ved === VÆG && vedTid > læsetid(T.stop[ved]) + 1) linje(T.rundt);
    else linje(T.stop[ved]);
  }
  function visKnapper() {
    if (trin === 2) return;
    if (iTragt()) {
      knapper([{ tekst: bud < 0 ? T.knapVis : T.knapNæste, id: 'bud', gør: næsteBud }]);
      return;
    }
    const slut = s >= grænse() - 0.05 && !auto;
    knapper([{ tekst: slut ? T.knapIgen : T.knapSpol, id: 'spol', gør: () => {
      lyd.klik();
      rørt = true;
      if (s >= grænse() - 0.05) s = trin === 0 ? 0 : VÆG;
      spolTil(grænse());
      if (ROLIG) toner = 0;
      visKnapper();
    } }]);
  }
  function næsteBud() {
    lyd.klik();
    sidstMod = false;
    bud = bud >= 2 ? -1 : bud + 1;
    budSet = true;
    tragt.visBud(bud, ROLIG);
    visKnapper();
    sigDet();
  }
  function klonk() {
    lyd.tyngdebølge([210, 120, 80, 62, 52, 46], [1, 0.75, 0.42, 0.2, 0.07, 0], 0.42);
    tragt?.ryst(ROLIG);
  }

  // ---------- Trinene ----------
  function sætTrin(n, valgt) {
    const nyt = Math.min(2, n);
    const efter = valgt !== null;
    const skift = nyt !== trin;
    if (skift) {
      if (trin < 0 || trin === 2 || nyt === 2) {
        verden.styring.enabled = false;
        verden.styring.autoRotate = false;
        passer(HB, HH);
      }
      auto = null;
      greb = null;
      over = 0;
      drej.v = drej.h = 0;
      if (trin < 0) dx = nyt === 0 ? DX.væg : DX.sekund;
    }
    const nytSvar = efter && (skift || !svaret);
    trin = nyt;
    svaret = efter;
    const rejsen = trin < 2;
    tid.g.visible = rejsen;
    rejse.vis(rejsen);
    if (tragt) tragt.g.visible = trin === 1 && svaret;
    if (teleskop) teleskop.g.visible = trin === 2;
    if (trin === 2) {
      hentTeleskop(n >= 3);
      return;
    }
    if (trin === 0) {
      s = Math.min(s, VÆG);
      if (nytSvar && s < VÆG) spolTil(VÆG, 2.2);
      if (!svaret && skift) s = 0;
    } else {
      if (!svaret) {
        if (skift && s < VÆG) s = VÆG;
        s = Math.min(s, SEKUNDET);
        tragt?.skjul();
      } else if (nytSvar) {
        tragt ??= lavTragt(gruppe, T);
        bud = -1;
        budSet = sidstMod = false;
        mod = 0;
        s = Math.max(s, VÆG);
        tragt.start(ROLIG);
        spolTil(KANT, 2.2);
      }
    }
    ved = vedStop();
    vedTid = 0;
    visKnapper();
    sigDet();
  }

  function hentTeleskop(sidste) {
    knapper([]);
    linje(sidste ? `Sig det til en ven: ${gåde.ven}` : T.støv);
    if (teleskop) { teleskop.vis(sidste); return; }
    ventSidste = sidste;
    if (hentes) return;
    hentes = true;
    import('./teleskop.js').then((m) => {
      if (fjernet) return;
      teleskop = m.lavTeleskop(gruppe, T, { ROLIG, linje, knapper, skilt });
      teleskop.g.visible = trin === 2;
      if (trin === 2) teleskop.vis(ventSidste);
    });
  }
  let ventSidste = false;
  let fjernet = false;

  // ---------- Fingeren ----------
  // Rundt på væggen, når trin 1 er besvaret (undtagen oppe ved tidslinjen), ellers trækkes håndtaget
  function ned(p) {
    if (trin === 2) return false;
    const mode = trin === 0 && svaret && !auto && s > VÆG - 0.3 && p.y < Y - 1.9 ? 'rundt' : 'spol';
    greb = { x0: p.x, y0: p.y, s0: s + over, v0: drej.v, h0: drej.h, flyttet: 0, mode, ramt: false, auto: Boolean(auto) };
    return true;
  }
  function træk(p) {
    if (!greb) return;
    greb.flyttet = Math.max(greb.flyttet, Math.hypot(p.x - greb.x0, p.y - greb.y0));
    if (greb.flyttet < 0.25) return;
    if (greb.mode === 'rundt') {
      drej.v = greb.v0 - (p.x - greb.x0) * 0.075;
      drej.h = Math.min(0.9, Math.max(-0.9, greb.h0 + (p.y - greb.y0) * 0.06));
      return;
    }
    rørt = true;
    if (iTragt() && !tragt.klar()) return; // tragten er på vej ud
    if (greb.auto) { greb.auto = false; greb.s0 = s; greb.x0 = p.x; }
    auto = null;
    const ny = greb.s0 - (p.x - greb.x0) / dx;
    const g = grænse();
    s = Math.min(g, Math.max(0, ny));
    over = ny > g ? GUMMI * (1 - Math.exp(-(ny - g) * 1.4)) : 0;
    if (iTragt() && over > 0.06 && !greb.ramt) {
      greb.ramt = true;
      mod++;
      klonk();
      if (mod >= 3) { sidstMod = true; sigDet(); }
    }
  }
  function slip(p) {
    const g = greb;
    greb = null;
    if (!g || g.mode === 'rundt') return;
    if (g.flyttet < 0.25) {
      // Et tryk: på tidslinjen går håndtaget hen til stoppet, og ellers springer man over, mens den spoler selv
      if (p.y > Y - 1.6 && !(iTragt() && !tragt.klar())) {
        const til = Math.min(grænse(), Math.max(0, Math.round((X1 - p.x) / dx)));
        rørt = true;
        spolTil(til, Math.max(1.5, Math.abs(til - s) * 1.6));
      } else if (auto && !iTragt()) s = auto.til;
      return;
    }
    const n = Math.round(s);
    if (!auto && Math.abs(s - n) < SNAP && n <= grænse()) spolTil(n, 1.4);
  }

  // ---------- Hvert billede ----------
  function opdater(dt, t) {
    tid0 = t;
    if (trin === 2) { teleskop?.opdater(dt); return; }
    const førS = s;
    if (auto) {
      const { til } = auto;
      if (ROLIG) {
        // Fra stop til stop med en toning i stedet for en tur
        auto.ur += dt;
        if (auto.ur > (iTragt() ? 0 : 2.4 / Math.max(1, auto.gange)) || Math.abs(til - s) <= 0.3) {
          auto.ur = 0;
          s = Math.abs(til - s) <= 1 || iTragt() ? til : Math.round(s) + Math.sign(til - s);
          toner = 0;
        }
      } else {
        const d = Math.sign(til - s);
        const stykke = TID[Math.min(TID.length - 1, Math.max(0, d > 0 ? Math.floor(s + 1e-6) : Math.ceil(s - 1e-6) - 1))];
        s += (d * dt * auto.gange) / stykke;
        if ((til - s) * d <= 0) s = til;
      }
      if (s === til) {
        auto = null;
        if (iTragt() && til === KANT && tragt.nyt()) klonk();
        visKnapper();
      }
    }
    if (!greb) over *= Math.exp(-dt * 9);
    if (førS < 3.4 && s >= 3.4 && !iTragt()) lyd.sus(2.6); // skæret kommer
    toner = Math.min(1, toner + dt / 0.6);
    const mål = trin === 0 ? DX.væg : svaret ? DX.kant : DX.sekund;
    dx = ROLIG ? mål : dx + (mål - dx) * (1 - Math.exp(-dt * 3.2));
    const nu = vedStop();
    vedTid += dt;
    if (nu !== ved) { ved = nu; vedTid = 0; }
    if (!iTragt() || ved !== KANT) visKnapper();
    sigDet();
    rejse.opdater(dt, s, blød(toner), drej, iTragt() ? tragt.farve() : 1);
    if (iTragt()) tragt.opdater(dt, s + over, dx);
    tid.stil(dt, t, { s: s + over, dx, trin, tragt: iTragt(), pil: !rørt && !auto && !svaret && trin === 0, lyst: rejse.lyst() * (iTragt() ? tragt.farve() : 1), ROLIG });
  }

  return {
    drejer: false,
    egetKamera: false,
    trin: sætTrin,
    opdater,
    ned,
    træk,
    op: slip,
    spol: (sek) => { for (let i = 0; i < sek * 30; i++) opdater(1 / 30, tid0 + 1 / 30); },
    test: () => ({
      trin, svaret, s, over, dx, auto: Boolean(auto), ved: STOP[ved]?.id ?? null, tid: tidVed(s), grænse: grænse(), mod, bud, drej: { ...drej },
      rejse: rejse.test(), tragt: tragt ? tragt.test() : null, teleskop: teleskop?.test() ?? null, tidslinje: tid.test(),
    }),
    // Til tests: et træk i billedet (fra og til er punkter på planet z = 0)
    træk3: (fra, til) => { ned(new THREE.Vector3(...fra)); træk(new THREE.Vector3(...til)); slip(new THREE.Vector3(...til)); },
    fjern: () => { fjernet = true; verden.styring.enabled = true; },
  };
}

// Alt i scenen tegnes efter himlen (den dækker stjernehimlen bagved)
const frem = (g) => g.traverse((o) => { o.renderOrder = Math.max(1, o.renderOrder); });

// ---------- Tidslinjen med håndtaget ----------
function lavTidslinje(gruppe, T) {
  const g = new THREE.Group();
  gruppe.add(g);
  // Et mørkt bånd bagved, så linjen kan læses, når himlen gløder
  const bånd = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying float vY; void main() { vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA; varying float vY; void main() { gl_FragColor = vec4(0.012, 0.012, 0.03, uA * smoothstep(-10.0, -5.6, vY)); }',
  }));
  bånd.position.set(0, Y + 5.7, -0.5);
  g.add(bånd);
  const FARVE = new THREE.Color(0.35, 0.75, 1.0);
  const streg = fuld([[0, 0, 0], [-1, 0, 0]], FARVE, { bredde: 2.4 });
  streg.position.set(X1, Y, 0);
  g.add(streg);
  const hak = STOP.map((_, i) => {
    const h = i === KANT ? stiplet([[0, -0.3, 0], [0, 0.3, 0]], { bredde: 2.2, streg: 0.12, mellem: 0.08 }) : fuld([[0, -0.14, 0], [0, 0.14, 0]], FARVE, { bredde: 2 });
    g.add(h);
    return h;
  });
  const bud = stiplet([[0, 0, 0], [-DX.kant, 0, 0]], { bredde: 2, streg: 0.16, mellem: 0.12 });
  bud.material.opacity = 0.7;
  g.add(bud);
  const navne = T.navne.stop.map(([navn, hvornår], i) => {
    const n = skilt(navn, '#cdd8ee', 0.64);
    const h = hvornår ? skilt(hvornår, '#b4c2e0', 0.5) : null;
    g.add(n);
    if (h) g.add(h);
    return { n, h, bred: Math.max(n.scale.x, h?.scale.x ?? 0) * 0.5, i, lys: 0 };
  });
  // Mærket: en rund knap med en blå kant (det, man kan trække i)
  const cv = document.createElement('canvas');
  cv.width = cv.height = 96;
  const c = cv.getContext('2d');
  c.fillStyle = '#cdd8ee';
  c.strokeStyle = '#2f8fd8';
  c.lineWidth = 11;
  c.beginPath();
  c.arc(48, 48, 36, 0, 7);
  c.fill();
  c.stroke();
  const tekstur = new THREE.CanvasTexture(cv);
  tekstur.colorSpace = THREE.SRGBColorSpace;
  const mærke = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur, transparent: true, depthWrite: false, depthTest: false }));
  const M = lille() ? 0.95 : 0.62;
  mærke.scale.setScalar(M);
  mærke.renderOrder = 3;
  g.add(mærke);
  // Pilen til venstre, til man har trukket første gang
  const pil = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const v = fuld([[0.22, 0.26, 0], [0, 0, 0], [0.22, -0.26, 0]], new THREE.Color(0.5, 0.85, 1.0), { bredde: 3.2 });
    v.position.x = -i * 0.42;
    pil.add(v);
  }
  g.add(pil);
  frem(g);
  return {
    g,
    stil(dt, t, o) {
      const ende = o.trin === 0 ? VÆG : SEKUNDET;
      streg.scale.x = o.dx * ende;
      hak.forEach((h, i) => {
        h.position.set(x(i, o.dx), Y, 0);
        h.visible = i <= ende || o.tragt;
      });
      bud.visible = o.tragt;
      bud.position.set(x(SEKUNDET, o.dx), Y, 0);
      mærke.position.set(x(o.s, o.dx), Y, 0.1);
      const afstandY = lille() ? 0.95 : 0.62;
      for (const n of navne) {
        const mål = blød(1.6 - Math.abs(o.s - n.i) * 2.6);
        n.lys += (mål - n.lys) * Math.min(1, dt * 10);
        const plads = x(n.i, o.dx);
        const px = Math.min(HB - 0.2 - n.bred, Math.max(-HB + 0.2 + n.bred, plads));
        n.n.position.set(px, Y - afstandY, 0.2);
        n.n.material.opacity = n.lys;
        n.n.visible = n.lys > 0.01;
        if (n.h) {
          n.h.position.set(px, Y - afstandY - n.n.scale.y * 0.85, 0.2);
          n.h.material.opacity = n.lys;
          n.h.visible = n.lys > 0.01;
        }
      }
      bånd.material.uniforms.uA.value = 0.72 * o.lyst;
      pil.visible = o.pil;
      if (o.pil) {
        pil.position.set(mærke.position.x - M * 0.5 - 0.35, Y, 0.1);
        pil.children.forEach((v, i) => { v.material.opacity = o.ROLIG ? 0.8 : 0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - i * 0.9)); });
      }
    },
    test: () => ({ pil: pil.visible, stiplet: bud.visible, navn: navne.reduce((a, b) => (b.lys > a.lys ? b : a)).i }),
  };
}

// ---------- Turen baglæns: galakserne, stjernerne, mørket, væggen, tågen, kernerne og neutrinoerne ----------
const GALAKSER = LAV_KVALITET ? 90 : 230;
const STJERNER = LAV_KVALITET ? 36 : 60;
const NEUTRINOER = LAV_KVALITET ? 34 : 64;
const HELIUM = 4; // 4 kerner af 4 og 48 protoner: 16 ud af 64 er 25 % (af vægten), som i Kosmos
const PROTONER = 48;
function lavRejse(gruppe, T) {
  const N = T.navne;
  const himmel = lavHimmel();
  const alt = new THREE.Group(); // følger kameraet: man står midt i det
  const kugle = new THREE.Group();
  kugle.rotation.order = 'XYZ';
  kugle.add(himmel.m);
  gruppe.add(kugle, alt);
  const tal = lavTal(29);

  // Så bredt og højt, som kameraet ser (lidt mere, for hullet er ikke midt i billedet), også på en telefon på højkant
  const højt = Math.tan((verden.kamera.fov * Math.PI) / 360) * 1.35;
  const bredt = Math.max(0.4, højt * verden.kamera.aspect);
  // Galakserne ligger i rummet foran kameraet, også langt ude, så flere og flere kommer tæt nok på til at ses
  const pladser = [];
  for (let i = 0; i < GALAKSER; i++) {
    const r = 8 + 162 * ((i + tal()) / GALAKSER) ** (LAV_KVALITET ? 1.2 : 1);
    const u = (tal() * 2 - 1) * bredt, v = (tal() * 2 - 1) * højt;
    const l = Math.hypot(u, v, 1);
    pladser.push([(u / l) * r, (v / l) * r, -r / l]);
  }
  const galakser = lavGalakser(pladser, { størrelse: 1.5, frø: 7 });
  alt.add(galakser.g);

  // De første stjerner: få, store og blåhvide
  const sPos = new Float32Array(STJERNER * 3);
  const sTal = new Float32Array(STJERNER * 3);
  for (let i = 0; i < STJERNER; i++) {
    const r = 9 + 34 * tal();
    sPos.set([(tal() * 2 - 1) * bredt * r, (tal() * 2 - 1) * højt * r, -r], i * 3);
    sTal.set([tal(), tal(), tal()], i * 3);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('tal', new THREE.BufferAttribute(sTal, 3));
  const sU = { uS: { value: 0 }, uTid: { value: 0 }, uPx: { value: 400 }, uLys: { value: 1 } };
  const stjerner = new THREE.Points(sGeo, new THREE.ShaderMaterial({
    uniforms: sU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 tal; uniform float uS, uTid, uPx, uLys; varying vec3 vFarve;
      void main() {
        // Hver stjerne har sin egen tid, hvor den taendes (og slukkes, naar man spoler baglaens)
        float til = smoothstep(1.35 + tal.x * 0.35, 1.6 + tal.x * 0.35, uS) * (1.0 - smoothstep(2.1 + tal.y * 0.5, 2.2 + tal.y * 0.5, uS));
        float blaf = 0.85 + 0.15 * sin(uTid * (1.0 + 2.0 * tal.z) + tal.x * 40.0);
        vFarve = mix(vec3(0.5, 0.7, 1.25), vec3(0.95, 1.0, 1.15), tal.z) * til * blaf * uLys;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (0.7 + 1.5 * tal.x * tal.x) / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vFarve;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.0;
        float d = length(p);
        float straaler = max(0.0, 1.0 - 22.0 * min(abs(p.x), abs(p.y))) * (1.0 - d) * 0.45;
        float l = exp(-d * d * 60.0) * 1.5 + 0.35 * exp(-d * d * 9.0) + straaler;
        gl_FragColor = vec4(vFarve * l * smoothstep(1.0, 0.7, d), 1.0);
      }`,
  }));
  stjerner.frustumCulled = false;
  alt.add(stjerner);

  // Kernerne i de første minutter: 16 protoner og neutroner i fire heliumkerner og 48 frie protoner. Baglæns går de i stykker
  const antal = HELIUM * 4 + PROTONER;
  const fri = new Float32Array(antal * 3), samlet = new Float32Array(antal * 3), slags = new Float32Array(antal * 3);
  const TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const RK = 0.3;
  const midter = [[-4.6, -0.6, 0.5], [3.9, -2.6, 0], [1.1, 1.0, -1.5], [6.2, 1.2, -1]];
  for (let i = 0; i < antal; i++) {
    const h = i < HELIUM * 4;
    const m = midter[Math.floor(i / 4)];
    const f = h ? [m[0] + (tal() * 2 - 1) * 2.1, m[1] + (tal() * 2 - 1) * 1.7, m[2] + (tal() * 2 - 1)] : [(tal() * 2 - 1) * 9.5, -5.2 + tal() * 8.2, -5 + tal() * 5];
    fri.set(f, i * 3);
    samlet.set(h ? TETRA[i % 4].map((q, k) => m[k] + q * RK * 0.6) : f, i * 3);
    slags.set([h && i % 4 > 1 ? 1 : 0, h ? 1 : 0, tal()], i * 3); // neutron?, bliver til helium?, tilfældigt
  }
  const kugleGeo = new THREE.SphereGeometry(RK, 20, 14);
  const kGeo = new THREE.InstancedBufferGeometry();
  kGeo.index = kugleGeo.index;
  kGeo.setAttribute('position', kugleGeo.attributes.position);
  kGeo.setAttribute('normal', kugleGeo.attributes.normal);
  kGeo.setAttribute('fri', new THREE.InstancedBufferAttribute(fri, 3));
  kGeo.setAttribute('samlet', new THREE.InstancedBufferAttribute(samlet, 3));
  kGeo.setAttribute('slags', new THREE.InstancedBufferAttribute(slags, 3));
  kGeo.instanceCount = antal;
  const kU = { uSaml: { value: 1 }, uVis: { value: 0 }, uTid: { value: 0 } };
  const kerner = new THREE.Mesh(kGeo, new THREE.ShaderMaterial({
    uniforms: kU, transparent: true, // (tegnes efter himlen)
    vertexShader: /* glsl */ `
      attribute vec3 fri, samlet, slags; uniform float uSaml, uVis, uTid; varying vec3 vN, vFarve;
      void main() {
        float f = slags.y * smoothstep(0.0, 1.0, uSaml);
        vec3 driv = 0.16 * vec3(sin(uTid * 0.9 + slags.z * 50.0), sin(uTid * 0.8 + slags.z * 90.0), sin(uTid * 0.7 + slags.z * 70.0));
        vec3 p = mix(fri + driv, samlet, f);
        vN = normalize(normalMatrix * normal);
        vec3 raa = mix(vec3(0.85, 0.1, 0.07), vec3(0.72, 0.76, 0.86), slags.x);
        vFarve = mix(raa, vec3(0.12, 0.36, 0.95), smoothstep(0.75, 1.0, f));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position * uVis + p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN, vFarve;
      void main() {
        vec3 n = normalize(vN);
        float l = 0.42 + 0.58 * max(0.0, dot(n, normalize(vec3(-0.4, 0.7, 0.6))));
        float glans = pow(max(0.0, dot(n, normalize(vec3(-0.35, 0.55, 0.85)))), 28.0);
        gl_FragColor = vec4(vFarve * l * mix(0.45, 1.0, smoothstep(0.0, 0.6, n.z)) + 0.16 * glans, 1.0);
      }`,
  }));
  kerner.frustumCulled = false;
  gruppe.add(kerner);
  const mærke = (tekst, farve, i, bund) => {
    const s = skilt(tekst, farve, 0.6);
    const f = bund ? samlet : fri;
    s.position.set(f[i * 3], f[i * 3 + 1] - (bund ? 0.95 : 0.6), 1.2);
    gruppe.add(s);
    return s;
  };
  const heliumNavn = mærke(N.helium, '#a9ccff', 0, true);
  const protonNavn = mærke(N.proton, '#ffb3a8', HELIUM * 4 - 7, false);
  const neutronNavn = mærke(N.neutron, '#dfe6f5', HELIUM * 4 - 10, false);

  // Neutrinoerne: tynde streger, der suser gennem det hele i alle retninger (ikke ud fra et sted)
  const nStart = new Float32Array(NEUTRINOER * 3), nVej = new Float32Array(NEUTRINOER * 4);
  for (let i = 0; i < NEUTRINOER; i++) {
    nStart.set([(tal() * 2 - 1) * 9, (tal() * 2 - 1) * 6.5 - 1, -7 + tal() * 8], i * 3);
    const z = (tal() * 2 - 1) * 0.7, v = tal() * Math.PI * 2, q = Math.sqrt(1 - z * z);
    nVej.set([Math.cos(v) * q, Math.sin(v) * q, z, tal()], i * 4);
  }
  const plan = new THREE.PlaneGeometry(1, 1);
  const nGeo = new THREE.InstancedBufferGeometry();
  nGeo.index = plan.index;
  nGeo.setAttribute('position', plan.attributes.position);
  nGeo.setAttribute('start', new THREE.InstancedBufferAttribute(nStart, 3));
  nGeo.setAttribute('vej', new THREE.InstancedBufferAttribute(nVej, 4));
  nGeo.instanceCount = NEUTRINOER;
  const nU = { uTid: { value: 0 }, uLys: { value: 0 } };
  const neutrinoer = new THREE.Mesh(nGeo, new THREE.ShaderMaterial({
    uniforms: nU, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 start; attribute vec4 vej; uniform float uTid, uLys; varying vec2 vP; varying float vL;
      void main() {
        float f = fract(uTid * (0.22 + 0.16 * vej.w) + vej.w * 7.0);
        vec3 h = start + vej.xyz * (f - 0.5) * 26.0;
        vec4 a = modelViewMatrix * vec4(h, 1.0), b = modelViewMatrix * vec4(h - vej.xyz * 3.4, 1.0);
        vec2 d = a.xy / min(-0.3, a.z) - b.xy / min(-0.3, b.z);
        vec2 n = normalize(vec2(-d.y, d.x) + 1e-6);
        float t = position.x + 0.5;
        vec4 mv = mix(b, a, t);
        mv.xy += n * position.y * 0.15;
        vP = vec2(t, position.y * 2.0);
        vL = uLys * smoothstep(0.0, 0.15, f) * smoothstep(1.0, 0.85, f);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'varying vec2 vP; varying float vL; void main() { gl_FragColor = vec4(0.5, 0.9, 1.05, min(1.0, vL * vP.x * vP.x * (1.0 - abs(vP.y)) * 1.7)); }',
  }));
  neutrinoer.frustumCulled = false;
  gruppe.add(neutrinoer);
  const neutrinoNavn = skilt(N.neutrinoer, '#bff0ff', 0.6);
  neutrinoNavn.position.set(-4.2, 1.7, 1.2);
  gruppe.add(neutrinoNavn);

  for (const o of [alt, kerner, neutrinoer, heliumNavn, protonNavn, neutronNavn, neutrinoNavn]) frem(o);
  let ur = 0;
  let synlig = true;
  let lyst = 0;
  const vist = (o, a) => { o.material.opacity = a; o.visible = synlig && a > 0.01; };
  return {
    vis(til) {
      synlig = til;
      kugle.visible = alt.visible = til;
      if (!til) kerner.visible = neutrinoer.visible = heliumNavn.visible = protonNavn.visible = neutronNavn.visible = neutrinoNavn.visible = false;
    },
    lyst: () => lyst,
    // s: pladsen på tidslinjen, lys: toningen (0-1), farve: 1 = i fuld farve, 0 = farven er løbet ud, og himlen er væk
    opdater(dt, s, lys, drej, farve) {
      ur += dt;
      const { kamera, renderer } = verden;
      kugle.position.copy(kamera.position);
      alt.position.copy(kamera.position);
      kugle.rotation.set(drej.h, drej.v, 0);
      const u = himmel.u;
      const T0 = temperatur(tidVed(Math.min(s, VÆG))) / 1000;
      const inde = op(s, 4.06, 4.7);
      u.uT.value = T0 + 0.6 * inde;
      u.uGas.value = op(s, 1.2, 1.9) * (1 - op(s, 2.5, 3.15));
      u.uTaage.value = inde;
      u.uHvid.value = op(s, 4.5, 6);
      u.uTid.value = ur;
      u.uLys.value = lys * (0.25 + 0.75 * blød(farve * 2));
      u.uFarve.value = blød(farve * 2 - 1);
      u.uAlfa.value = blød(farve * 2.4);
      himmel.m.visible = farve > 0.001;
      lyst = op(s, 3.4, 4) * lys;
      galakser.sæt(afstand(tidVed(Math.min(s, 2.4))), (1 - op(s, 1.15, 1.75)) * lys * farve * (0.85 - 0.53 * op(s, 0.15, 0.9)), 0, 0, 1.5 - 0.95 * op(s, 0.2, 1));
      sU.uS.value = s;
      sU.uTid.value = ur;
      sU.uLys.value = lys;
      sU.uPx.value = renderer.domElement.height * 0.9;
      stjerner.visible = s > 1.3 && s < 2.8;
      kU.uVis.value = op(s, 4.45, 4.85) * blød(farve * 2 - 1);
      kU.uSaml.value = 1 - op(s, 5.2, 5.75);
      kU.uTid.value = ur;
      kerner.visible = synlig && kU.uVis.value > 0.01;
      nU.uTid.value = ur;
      nU.uLys.value = op(s, 5.5, 5.95) * blød(farve * 2 - 1) * lys;
      neutrinoer.visible = synlig && nU.uLys.value > 0.01;
      const n = blød(farve * 2 - 1) * lys;
      vist(heliumNavn, op(s, 4.8, 4.95) * (1 - op(s, 5.15, 5.3)) * n);
      vist(protonNavn, op(s, 5.7, 5.9) * n);
      vist(neutronNavn, op(s, 5.7, 5.9) * n);
      vist(neutrinoNavn, op(s, 5.8, 5.97) * n);
    },
    test: () => ({ a: galakser.test().a, galakser: galakser.g.visible, kelvin: himmel.u.uT.value * 1000, tåge: himmel.u.uTaage.value, himmel: himmel.m.visible && synlig, helium: kerner.visible, neutrinoer: neutrinoer.visible }),
  };
}

// ---------- Efter svaret i trin 2: tiden som en tragt af ringe, der stopper, og de tre bud i hullet ----------
const EL = 0.3; // ringene set fra siden er ellipser
const TY = -0.85; // tragtens midte
const R0 = 1.35; // radius dér, hvor teorierne slipper op (aldrig et punkt)
const R1 = 2.75; // radius i dag
const radius = (s) => R0 + (R1 - R0) * ((KANT - Math.min(KANT, Math.max(0, s))) / KANT) ** 1.5;
export const BUD_B = 5.3; // buddenes bredde og halve højde: ens for alle tre
export const BUD_H = 2.45;
export const BUD_TID = 1.8; // sekunder om at blive tegnet, ens for alle tre
const RINGFARVER = [[0.4, 0.55, 1.0], [0.6, 0.5, 0.95], [0.35, 0.5, 0.95], [0.1, 0.12, 0.26], [1.0, 0.42, 0.1], [1.0, 0.7, 0.34], [1.0, 0.86, 0.62]];
function lavTragt(gruppe, T) {
  const N = T.navne;
  const g = new THREE.Group();
  gruppe.add(g);
  const krop = new THREE.Group();
  krop.position.y = TY;
  g.add(krop);
  const tynd = lille() ? 0.6 : 1;
  const cirkel = [];
  for (let k = 0; k <= 72; k++) { const v = (k / 72) * Math.PI * 2; cirkel.push([Math.cos(v) * EL, Math.sin(v), 0]); }
  const c = new THREE.Color();
  const farveVed = (s) => {
    const i = Math.min(5, Math.floor(s));
    const f = s - i;
    return c.setRGB(...RINGFARVER[i].map((v, k) => v + (RINGFARVER[i + 1][k] - v) * f));
  };

  const ringe = [];
  const trinIRinge = lille() ? 0.5 : 0.25;
  for (let s = 0; s <= SEKUNDET + 1e-6; s += trinIRinge) {
    const stor = s === VÆG || s === 0 || s === SEKUNDET;
    const r = fuld(cirkel, farveVed(s).multiplyScalar(stor ? 0.85 : 0.4), { bredde: (stor ? 2.8 : 1.6) * tynd });
    r.scale.setScalar(radius(s));
    krop.add(r);
    ringe.push({ r, s, o: 1 });
  }
  for (let i = 1; i <= 4; i++) {
    const s = SEKUNDET + i * 0.25;
    const r = stiplet(cirkel, { bredde: 2 * tynd, streg: 0.13, mellem: 0.1 });
    r.scale.setScalar(radius(s));
    krop.add(r);
    ringe.push({ r, s, o: 0.8 - 0.13 * i });
  }
  // Kroppen som et svagt, farvet skær mellem ringene
  const M = 48;
  const p = new Float32Array((M + 1) * 6), f = new Float32Array((M + 1) * 6), index = [];
  for (let k = 0; k <= M; k++) {
    const s = (k / M) * SEKUNDET;
    p.set([x(s, DX.kant), radius(s), -0.1, x(s, DX.kant), -radius(s), -0.1], k * 6);
    const q = farveVed(s).multiplyScalar(0.16);
    f.set([q.r, q.g, q.b, q.r, q.g, q.b], k * 6);
    if (k < M) index.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  }
  const kGeo = new THREE.BufferGeometry();
  kGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  kGeo.setAttribute('color', new THREE.BufferAttribute(f, 3));
  kGeo.setIndex(index);
  const skær = new THREE.Mesh(kGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  krop.add(skær);
  for (const t of [1, -1]) {
    const linje = [];
    for (let k = 0; k <= 40; k++) { const s = (k / 40) * SEKUNDET; linje.push([x(s, DX.kant), t * radius(s), 0]); }
    const l = fuld(linje, new THREE.Color(0.3, 0.36, 0.5), { bredde: 2 * tynd });
    skær.add(l);
    const bagved = [];
    for (let k = 0; k <= 8; k++) { const s = SEKUNDET + (k / 8) * (KANT - SEKUNDET); bagved.push([x(s, DX.kant), t * radius(s), 0]); }
    skær.add(stiplet(bagved, { bredde: 2 * tynd, streg: 0.16, mellem: 0.12, lys: bagved.map((_, k) => 0.75 - 0.5 * (k / 8)) }));
  }
  // Væggen: en glødende skive i tragten
  const væg = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({
    uniforms: { uKort: { value: vægKort() }, uO: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uKort; uniform float uO; varying vec2 vP; ${GLOED}
      void main() { float k = texture2D(uKort, vP * vec2(0.09, 0.22) + 0.4).r - 0.5; gl_FragColor = vec4(gloed(2.93 * (1.0 + 0.4 * k)) * 0.75, uO * 0.8 * smoothstep(1.0, 0.96, length(vP))); }`,
  }));
  krop.add(væg);
  // Små galakser og de første stjerner i den del, man kan se
  const tal = lavTal(17);
  const små = [];
  for (let i = 0; i < 26; i++) {
    const s = 0.1 + 1.5 * tal(), v = tal() * Math.PI * 2, r = radius(s) * 0.85 * Math.sqrt(tal());
    små.push([x(s, DX.kant) + Math.cos(v) * r * EL, Math.sin(v) * r, 0]);
  }
  const galakser = lavGalakser(små, { størrelse: 0.42, frø: 13 });
  krop.add(galakser.g);

  const navn = (tekst, s, farve, ned = 0) => {
    const q = skilt(tekst, farve, 0.52);
    q.position.set(x(s, DX.kant), TY - radius(s) - 0.5 - ned, 0.2);
    g.add(q);
    return q;
  };
  const navne = [navn(N.stop[0][0], 0, '#bfd2ff'), navn(N.stop[VÆG][0], VÆG, '#ffc79a'), navn(N.sekund, SEKUNDET, '#ffe6bd', lille() ? 0.9 : 0)];
  // Ringen, der følger håndtaget
  const her = fuld(cirkel, new THREE.Color(0.55, 0.85, 1.0), { bredde: 3 * tynd });
  krop.add(her);
  const st = stempel('GÆT', 0.95);
  st.sprite.position.set(-5.2, 3.1, 1);
  g.add(st.sprite);

  // ---------- De tre bud ----------
  // Hvert bud er stiplede streger med en plads u (0 ved tragten, 1 længst til venstre). De tegnes i den rækkefølge
  const XK = x(KANT, DX.kant);
  const bud = [0, 1, 2].map(() => ({ g: new THREE.Group(), dele: [] }));
  const del = (b, linje, u) => { b.g.add(linje); b.dele.push({ linje, u }); return linje; };
  const ring = (b, u, r, px, py = 0) => {
    const l = del(b, stiplet(cirkel, { bredde: 2 * tynd, streg: 0.13, mellem: 0.1 }), u);
    l.position.set(px, py, 0);
    l.scale.setScalar(r);
  };
  const profil = (b, form, bred) => {
    for (const t of [1, -1]) for (let k = 0; k < 6; k++) { // i seks stykker, så den kan vokse
      const punkter = [];
      for (let j = 0; j <= 6; j++) { const u = (k + j / 6) / 6; punkter.push([XK - u * bred, t * form(u), 0]); }
      del(b, stiplet(punkter, { bredde: 2.2 * tynd, streg: 0.2, mellem: 0.15 }), (k + 0.5) / 6);
    }
    for (let k = 1; k <= 8; k++) { const u = k / 8; if (form(u) > 0.12) ring(b, u, form(u), XK - u * bred); }
  };
  const skål = (u) => R0 * Math.sqrt(Math.max(0, 1 - u * u));
  const spejlet = (u) => R0 + (BUD_H - R0) * u ** 1.5;
  profil(bud[0], skål, BUD_B);
  profil(bud[1], spejlet, BUD_B - BUD_H * EL); // (den sidste ring rager ud)
  for (const [px, py, r] of [[1.2, 1.3, 1.0], [1.5, -1.25, 1.15], [3.0, 0.55, 0.95], [3.7, -1.55, 0.9], [4.4, 1.5, 0.9]]) {
    const u = px / BUD_B;
    const l = del(bud[2], stiplet(cirkel.map(([a, b]) => [(a / EL) * r, b * r, 0]), { bredde: 2.2 * tynd, streg: 0.2, mellem: 0.15 }), u);
    l.position.set(XK - px, py, 0);
    // Hver boble har sin egen lille tragt
    const q = (k) => r * (0.22 + 0.36 * (k / 3) ** 1.3);
    for (let k = 0; k <= 3; k++) ring(bud[2], u + 0.05 + k * 0.02, q(k), XK - px + r * (k / 3 - 0.5) * 1.1, py);
    for (const t of [1, -1]) {
      const kant = [0, 1, 2, 3].map((k) => [r * (k / 3 - 0.5) * 1.1, t * q(k), 0]);
      del(bud[2], stiplet(kant, { bredde: 1.8 * tynd, streg: 0.13, mellem: 0.1 }), u + 0.08).position.set(XK - px, py, 0);
    }
  }
  for (const b of bud) { b.g.visible = false; krop.add(b.g); }
  const budNavn = skilt(N.bud, '#dfe6f8', 0.52);
  budNavn.position.set(XK - BUD_B / 2, TY - BUD_H - 0.65, 0.2);
  budNavn.visible = false;
  g.add(budNavn);
  frem(g);
  st.sprite.renderOrder = 10;

  let ud = 0; // 0: man står inde i tragten, 1: den ses fra siden
  let farve = 1; // himlens farve løber ud
  let nyt = false; // håndtaget er ikke nået hen til stoppet første gang
  let valgt = -1;
  let budUr = 0;
  let ryster = 0;
  function stil(s, dx) {
    const f = blød(ud);
    const ind = 1 + 2.4 * (1 - f); // tæt på i begyndelsen
    krop.scale.setScalar(ind);
    krop.position.x = ryster > 0 ? Math.sin(ryster * 70) * 0.09 * ryster : 0;
    const o = blød((ud - 0.08) / 0.5);
    const rund = 1 / EL + (1 - 1 / EL) * f; // set forfra er ringene cirkler
    for (const q of ringe) {
      q.r.position.x = x(q.s, dx) * f;
      q.r.scale.x = radius(q.s) * rund;
      q.r.material.opacity = q.o * o;
    }
    const sen = blød((ud - 0.75) / 0.25);
    skær.material.opacity = sen;
    for (const l of skær.children) l.material.opacity = sen;
    skær.visible = sen > 0.01;
    væg.position.x = x(VÆG, dx) * f;
    væg.scale.set(radius(VÆG) * rund * EL, radius(VÆG), 1);
    væg.material.uniforms.uO.value = o;
    galakser.sæt(1, sen * 0.8);
    navne.forEach((q) => { q.material.opacity = sen; });
    her.position.x = x(s, dx) * f;
    her.scale.setScalar(radius(s));
    her.material.opacity = 0.75 * sen * (1 - op(s, SEKUNDET, SEKUNDET + 0.3)); // (længere tilbage er intet målt)
    if (valgt >= 0) for (const d of bud[valgt].dele) d.linje.material.opacity = 0.8 * blød((budUr / BUD_TID) * 1.2 * 4 - d.u * 3.8);
    budNavn.material.opacity = blød(budUr / 0.5);
  }
  return {
    g,
    start(rolig) {
      g.visible = true;
      ud = rolig ? 1 : 0;
      farve = 1;
      nyt = true;
      ryster = 0;
      this.visBud(-1);
      st.skjul();
      st.slå(rolig);
    },
    skjul() { g.visible = false; st.skjul(); farve = 1; ud = 0; },
    klar: () => ud >= 1 && !nyt,
    nyt: () => { const v = nyt; nyt = false; return v; },
    farve: () => farve,
    ryst(rolig) { ryster = rolig ? 0 : 0.45; },
    visBud(n, rolig = false) {
      valgt = n;
      budUr = rolig ? BUD_TID : 0;
      bud.forEach((b, i) => { b.g.visible = i === n; });
      budNavn.visible = n >= 0;
    },
    opdater(dt, s, dx) {
      st.opdater(dt);
      farve = Math.max(0, farve - dt / 2.2);
      if (farve < 0.55) ud = Math.min(1, ud + dt / 2.6);
      ryster = Math.max(0, ryster - dt);
      budUr += dt;
      stil(s, dx);
    },
    test: () => {
      const kasse = bud.map((b) => {
        const k = new THREE.Box3();
        for (const d of b.dele) { d.linje.geometry.computeBoundingBox(); k.union(d.linje.geometry.boundingBox.clone().applyMatrix4(d.linje.updateMatrix() ?? d.linje.matrix)); }
        return [k.max.x - k.min.x, k.max.y - k.min.y].map((v) => Math.round(v * 100) / 100);
      });
      return {
        vist: g.visible, ud, farve, stempel: st.landet() && g.visible, stiplede: g.visible, bud: valgt, budVist: bud.map((b) => b.g.visible && g.visible), kasse, tid: BUD_TID,
        mindst: radius(KANT), drejer: ryster > 0,
      };
    },
  };
}
